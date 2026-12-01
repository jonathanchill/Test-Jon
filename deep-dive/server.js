// Deep Dive: party quiz diving game. One Node process serves the client and
// runs every party (room) over WebSockets. The server is authoritative: clients
// never receive the correct answer until a question is resolved.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { makeQuestion, PACKS, judge, recordPick, recordSuggestion, rarest } from './questions.js';

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');

// ---- Game rules ----
const MAX_PLAYERS = 5;
const SOLO_MS = 6000; // the owner has the question to themselves for this long
const QUESTION_MS = 13000; // total life of a question; after SOLO_MS anyone can steal it
const TYPED_SOLO_MS = 10000; // typed (rare answers) questions get longer: time alone...
const TYPED_QUESTION_MS = 20000; // ...and in total
const WRONG_OPEN_MS = 5000; // an owner's wrong answer opens it for stealing for this long
const BASE_GAIN = 10; // metres for a correct answer
const STREAK_GAIN = 2; // extra metres per streak step...
const STREAK_CAP = 5; // ...up to this many steps
const STEAL_GAIN = 10; // metres for a successful steal
const BAD_STEAL_LOSS = 5; // metres lost for a wrong steal attempt
const CHEST_GAIN = 5; // metres for tapping a treasure chest...
const GOLD_CHEST_GAIN = 10; // ...a golden one...
const LOST_TREASURE_GAIN = 20; // ...and the Lost Treasure landmark at 280 m
const CHEST_REACH = 75; // a chest can be opened when it is within this many metres of the diver
const LEVEL_EVERY = 50; // difficulty rises every this many metres
const COLORS = ['#ff5d5d', '#ffd23f', '#6dff8f', '#ff8be0', '#ff9a3c'];
const ROUND_MINUTES = [2, 3, 5];
const MAX_BOTS = 3;
const BOT_NAMES = ['Coral', 'Finn', 'Squidge'];
const BOT_WS = { readyState: 0, send() {} }; // bots have no socket; send() skips them

const rooms = new Map();

function makeCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  for (;;) {
    let code = '';
    for (let i = 0; i < 4; i++) code += letters[Math.floor(Math.random() * letters.length)];
    if (!rooms.has(code)) return code;
  }
}

function cleanName(raw) {
  const name = String(raw ?? '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 10);
  return name || 'Diver';
}

function send(ws, msg) {
  if (ws.readyState === 1) ws.send(JSON.stringify(msg));
}

function broadcast(room, msg) {
  for (const p of room.players) send(p.ws, msg);
}

function snapshot(room, viewer) {
  const now = Date.now();
  return {
    t: 'state',
    now,
    code: room.code,
    phase: room.phase,
    host: room.players[0]?.id,
    pack: room.pack,
    mins: room.mins,
    bots: room.bots,
    maxBots: MAX_BOTS,
    packs: PACKS,
    minuteOptions: ROUND_MINUTES,
    endAt: room.endAt,
    chests: room.chests.filter((c) => Math.abs(c.d - viewer.depth) < 220), // only the ones near enough to see
    got: viewer.got || [],
    you: viewer.id,
    players: room.players.map((p) => {
      const q = p.q;
      const visible = q && (p === viewer || now >= q.stealAt);
      return {
        id: p.id,
        bot: !!p.bot,
        name: p.name,
        color: p.color,
        depth: p.depth,
        streak: p.streak,
        stats: p.stats,
        q: q && {
          id: q.id,
          bornAt: q.bornAt,
          stealAt: q.stealAt,
          expireAt: q.expireAt,
          kind: q.kind || 'choice',
          locked: q.locked.has(viewer.id),
          ...(visible ? { text: q.text, choices: q.choices } : {}),
        },
      };
    }),
  };
}

function sync(room) {
  for (const p of room.players) if (!p.bot) send(p.ws, snapshot(room, p));
}

/** Keep the requested number of bot rivals in the party, never pushing it past the player limit. */
function syncBots(room) {
  const humans = room.players.filter((p) => !p.bot);
  const bots = room.players.filter((p) => p.bot);
  const want = Math.min(room.bots, MAX_PLAYERS - humans.length);
  bots.length = Math.min(bots.length, want);
  while (bots.length < want) {
    const taken = [...humans, ...bots];
    bots.push({
      id: 'b' + nextId++, bot: true, ws: BOT_WS, room,
      name: BOT_NAMES.find((n) => !taken.some((p) => p.name === n)),
      color: COLORS.find((c) => !taken.some((p) => p.color === c)),
      depth: 0, streak: 0, stats: { correct: 0, steals: 0, stolen: 0, chests: 0 }, q: null,
    });
  }
  room.players = [...humans, ...bots];
}

function botAnswer(ownerId, q) {
  if (q.kind !== 'text') return { owner: ownerId, qid: q.id, choice: q.answer };
  // Bots answer like the crowd: popular answers most of the time, the odd rare one
  let r = Math.random() * q.entries.reduce((sum, e) => sum + e.count, 0);
  const entry = q.entries.find((e) => (r -= e.count) < 0) || q.entries[0];
  return { owner: ownerId, qid: q.id, text: entry.label };
}

/** One decision step for a bot: maybe answer its own question, maybe steal an open one from a human. */
function botAct(room, bot, now) {
  const q = bot.q;
  if (q) {
    // Decided once per question: when it answers, or whether it dithers and leaves it open to steal
    q.plan ??= { at: q.bornAt + 2500 + Math.random() * (q.expireAt - q.bornAt - 2500), hit: Math.random() < 0.75 };
    if (q.plan.hit && now >= q.plan.at) return handleAnswer(room, bot, botAnswer(bot.id, q));
  }
  for (const owner of room.players) {
    const oq = owner.q;
    if (owner.bot || !oq || now < oq.stealAt || oq.locked.has(bot.id)) continue;
    const plan = ((oq.botPlans ??= {})[bot.id] ??= { at: now + 2000 + Math.random() * 5000, go: Math.random() < 0.25 });
    if (plan.go && now >= plan.at) return handleAnswer(room, bot, botAnswer(owner.id, oq));
  }
}

function newQuestion(room, p) {
  const now = Date.now();
  const solo = room.players.length < 2;
  const q = makeQuestion(room.pack, Math.floor(p.depth / LEVEL_EVERY), room.used);
  const typed = q.kind === 'text';
  const life = typed ? TYPED_QUESTION_MS : QUESTION_MS;
  p.q = {
    ...q,
    id: ++room.qseq,
    bornAt: now,
    stealAt: now + (solo ? life : typed ? TYPED_SOLO_MS : SOLO_MS),
    expireAt: now + life,
    locked: new Set(),
  };
}

function startGame(room) {
  room.phase = 'play';
  room.endAt = Date.now() + room.mins * 60000;
  room.used = new Set();
  // Chests are scattered down the shaft; every player can open each one once. Id 0 is the Lost Treasure landmark.
  room.chests = [{ id: 0, d: 280, big: true }];
  for (let d = 22, id = 1; d < 4000; d += 26 + Math.random() * 22, id++)
    if (Math.abs(d - 280) > 14) room.chests.push({ id, d: Math.round(d), x: Math.random(), gold: id % 4 === 0 });
  for (const p of room.players) {
    p.got = [];
    p.depth = 0;
    p.streak = 0;
    p.stats = { correct: 0, steals: 0, stolen: 0, chests: 0 };
    newQuestion(room, p);
  }
  sync(room);
}

function handleAnswer(room, player, msg) {
  if (room.phase !== 'play') return;
  const owner = room.players.find((p) => p.id === msg.owner);
  const q = owner?.q;
  if (!q || q.id !== msg.qid || q.locked.has(player.id)) return;
  const now = Date.now();
  if (q.kind === 'text') {
    handleTyped(room, player, owner, q, String(msg.text ?? '').slice(0, 60), now);
    return sync(room);
  }
  const right = msg.choice === q.answer;
  const answer = q.choices[q.answer];

  if (player === owner) {
    if (right) {
      const gain = BASE_GAIN + STREAK_GAIN * Math.min(owner.streak, STREAK_CAP);
      owner.depth += gain;
      owner.streak++;
      owner.stats.correct++;
      broadcast(room, { t: 'fx', kind: 'correct', by: owner.id, gain });
      newQuestion(room, owner);
    } else {
      owner.streak = 0;
      if (room.players.length < 2) {
        broadcast(room, { t: 'fx', kind: 'miss', owner: owner.id, answer, reason: 'wrong' });
        newQuestion(room, owner);
      } else {
        // The owner is out; the question is now up for grabs for a short while.
        q.locked.add(owner.id);
        q.stealAt = Math.min(q.stealAt, now);
        q.expireAt = Math.min(q.expireAt, now + WRONG_OPEN_MS);
        broadcast(room, { t: 'fx', kind: 'wrong', owner: owner.id });
      }
    }
  } else {
    if (now < q.stealAt) return;
    if (right) {
      player.depth += STEAL_GAIN;
      player.stats.steals++;
      owner.stats.stolen++;
      owner.streak = 0;
      broadcast(room, { t: 'fx', kind: 'steal', by: player.id, owner: owner.id, gain: STEAL_GAIN, answer });
      newQuestion(room, owner);
    } else {
      player.depth = Math.max(0, player.depth - BAD_STEAL_LOSS);
      q.locked.add(player.id);
      broadcast(room, { t: 'fx', kind: 'badsteal', by: player.id, owner: owner.id, loss: BAD_STEAL_LOSS });
    }
  }
  sync(room);
}

/** Rare-answers questions: any listed answer counts, and rarer ones are worth more depth. */
function handleTyped(room, player, owner, q, text, now) {
  const mine = player === owner;
  if (!mine && now < q.stealAt) return;
  const hit = judge(q, text);
  if (!hit) {
    if (!player.bot) recordSuggestion(q, text);
    if (mine) {
      // Typing is error-prone, so the owner may keep trying; it only costs the streak and time.
      owner.streak = 0;
      send(player.ws, { t: 'fx', kind: 'nope', text });
    } else {
      player.depth = Math.max(0, player.depth - BAD_STEAL_LOSS);
      q.locked.add(player.id);
      broadcast(room, { t: 'fx', kind: 'badsteal', by: player.id, owner: owner.id, loss: BAD_STEAL_LOSS });
    }
    return;
  }
  const rarity = { tier: hit.tier, pct: hit.pct, label: hit.entry.label };
  if (!player.bot) recordPick(q, hit.entry); // only real players shape the crowd counts
  if (mine) {
    const gain = hit.gain + Math.min(owner.streak, STREAK_CAP);
    owner.depth += gain;
    owner.streak++;
    owner.stats.correct++;
    broadcast(room, { t: 'fx', kind: 'correct', by: owner.id, gain, ...rarity });
  } else {
    player.depth += hit.gain;
    player.stats.steals++;
    owner.stats.stolen++;
    owner.streak = 0;
    broadcast(room, { t: 'fx', kind: 'steal', by: player.id, owner: owner.id, gain: hit.gain, answer: hit.entry.label, ...rarity });
  }
  newQuestion(room, owner);
}

function handleGrab(room, player, id) {
  if (room.phase !== 'play') return;
  const chest = room.chests.find((c) => c.id === id);
  if (!chest || player.got.includes(id) || Math.abs(player.depth - chest.d) > CHEST_REACH) return;
  const gain = chest.big ? LOST_TREASURE_GAIN : chest.gold ? GOLD_CHEST_GAIN : CHEST_GAIN;
  player.got.push(id);
  player.depth += gain;
  player.stats.chests++;
  broadcast(room, { t: 'fx', kind: 'treasure', by: player.id, gain, big: !!chest.big });
  sync(room);
}

function tick() {
  const now = Date.now();
  for (const room of rooms.values()) {
    if (room.phase !== 'play') continue;
    if (now >= room.endAt) {
      room.phase = 'over';
      for (const p of room.players) p.q = null;
      sync(room);
      continue;
    }
    for (const p of room.players) if (p.bot) botAct(room, p, now);
    for (const p of room.players) {
      if (p.q && now >= p.q.expireAt) {
        p.streak = 0;
        broadcast(room, {
          t: 'fx', kind: 'miss', owner: p.id,
          answer: p.q.kind === 'text' ? rarest(p.q) : p.q.choices[p.q.answer],
          typed: p.q.kind === 'text',
          reason: p.q.locked.has(p.id) ? 'wrong' : 'timeout',
        });
        newQuestion(room, p);
      }
    }
    sync(room);
  }
}
setInterval(tick, 250);

function leave(player) {
  const room = player.room;
  if (!room) return;
  player.room = null;
  room.players = room.players.filter((p) => p !== player);
  if (!room.players.some((p) => !p.bot)) return void rooms.delete(room.code);
  if (room.phase !== 'play') syncBots(room);
  sync(room);
}

let nextId = 1;

function onMessage(player, msg) {
  const room = player.room;
  switch (msg.t) {
    case 'create':
    case 'join': {
      if (room) return;
      let target;
      if (msg.t === 'create') {
        target = { code: makeCode(), phase: 'lobby', players: [], pack: 'rarity', mins: 3, bots: 1, chests: [], qseq: 0, used: new Set(), endAt: 0 };
        rooms.set(target.code, target);
      } else {
        target = rooms.get(String(msg.code ?? '').toUpperCase().trim());
        if (!target) return send(player.ws, { t: 'error', msg: 'No party with that code.' });
        if (target.phase === 'play') return send(player.ws, { t: 'error', msg: 'That party is mid-dive. Join when the round ends.' });
        if (target.players.filter((p) => !p.bot).length >= MAX_PLAYERS) return send(player.ws, { t: 'error', msg: `That party is full (${MAX_PLAYERS} max).` });
      }
      target.players = target.players.filter((p) => !p.bot); // bots step aside, then refill the free slots
      player.name = cleanName(msg.name);
      player.color = COLORS.find((c) => !target.players.some((p) => p.color === c));
      player.depth = 0;
      player.streak = 0;
      player.stats = { correct: 0, steals: 0, stolen: 0, chests: 0 };
      player.q = null;
      player.room = target;
      target.players.push(player);
      syncBots(target);
      sync(target);
      return;
    }
    case 'config':
      if (!room || room.players[0] !== player || room.phase === 'play') return;
      if (PACKS.includes(msg.pack)) room.pack = msg.pack;
      if (ROUND_MINUTES.includes(msg.mins)) room.mins = msg.mins;
      if (Number.isInteger(msg.bots) && msg.bots >= 0 && msg.bots <= MAX_BOTS) room.bots = msg.bots;
      syncBots(room);
      return sync(room);
    case 'start':
      if (!room || room.players[0] !== player || room.phase === 'play') return;
      return startGame(room);
    case 'lobby':
      if (!room || room.players[0] !== player || room.phase !== 'over') return;
      room.phase = 'lobby';
      return sync(room);
    case 'grab':
      if (room) handleGrab(room, player, msg.id);
      return;
    case 'answer':
      if (room) handleAnswer(room, player, msg);
      return;
    case 'leave':
      return leave(player);
  }
}

// ---- HTTP: static files ----
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(PUBLIC, urlPath === '/' ? 'index.html' : urlPath);
  if (!file.startsWith(PUBLIC + path.sep)) {
    res.writeHead(403).end();
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 4096 });
wss.on('connection', (ws) => {
  const player = { id: 'p' + nextId++, ws, room: null };
  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (msg && typeof msg === 'object') onMessage(player, msg);
  });
  ws.on('close', () => leave(player));
  ws.on('error', () => {});
});

server.listen(PORT, () => console.log(`Deep Dive running on http://localhost:${PORT}`));
