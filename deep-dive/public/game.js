'use strict';
// Deep Dive client: lobby and question UI in the DOM, the sea on a 320x180 pixel canvas.

const $ = (id) => document.getElementById(id);
const screens = ['home', 'lobby', 'game', 'over'];
const ZONES = [
  [0, 'Sunlit Shallows'],
  [100, 'Twilight Reef'],
  [250, 'Midnight Waters'],
  [450, 'The Abyss'],
  [700, 'Hadal Trench'],
];
const PACK_NAMES = { mixed: 'Maths + trivia', maths: 'Maths', trivia: 'Trivia', french: 'French' };

let ws = null;
let S = null; // latest server state
let clockSkew = 0; // server time minus local time
let lastPhase = null;
const serverNow = () => Date.now() + clockSkew;
const me = () => S && S.players.find((p) => p.id === S.you);

// ---------- Networking ----------
function connect(first) {
  $('error').textContent = '';
  const url = new URL('ws', location.href);
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  url.search = '';
  ws = new WebSocket(url);
  ws.onopen = () => sendMsg(first);
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.t === 'state') onState(msg);
    else if (msg.t === 'fx') onFx(msg);
    else if (msg.t === 'error') {
      $('error').textContent = msg.msg;
      ws.close();
    }
  };
  ws.onclose = () => {
    if (S) $('error').textContent = 'Connection lost. Rejoin with the party code.';
    S = null;
    lastPhase = null;
    show('home');
  };
}
function sendMsg(msg) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
}

function show(name) {
  for (const s of screens) $(s).hidden = s !== name;
}

// ---------- Home ----------
const savedName = localStorage.getItem('dd-name');
if (savedName) $('name').value = savedName;
const urlCode = new URLSearchParams(location.search).get('code');
if (urlCode) $('code').value = urlCode.toUpperCase().slice(0, 4);

function enter(kind) {
  const name = $('name').value.trim() || 'Diver';
  localStorage.setItem('dd-name', name);
  audio(); // unlock sound on a user gesture
  if (kind === 'join') {
    const code = $('code').value.trim().toUpperCase();
    if (code.length !== 4) return void ($('error').textContent = 'Enter the 4-letter party code.');
    connect({ t: 'join', code, name });
  } else connect({ t: 'create', name });
}
$('create').onclick = () => enter('create');
$('join').onclick = () => enter('join');
$('code').onkeydown = (e) => e.key === 'Enter' && enter('join');
$('name').onkeydown = (e) => e.key === 'Enter' && enter($('code').value ? 'join' : 'create');

// ---------- Lobby / results ----------
$('start').onclick = () => sendMsg({ t: 'start' });
$('again').onclick = () => sendMsg({ t: 'start' });
$('toLobby').onclick = () => sendMsg({ t: 'lobby' });
$('leave').onclick = () => { S = null; ws.close(); };
$('pack').onchange = () => sendMsg({ t: 'config', pack: $('pack').value });
$('mins').onchange = () => sendMsg({ t: 'config', mins: Number($('mins').value) });
$('copy').onclick = async () => {
  const link = `${location.origin}${location.pathname}?code=${S.code}`;
  try {
    await navigator.clipboard.writeText(link);
    $('copy').textContent = 'Copied!';
  } catch {
    prompt('Invite link', link);
  }
  setTimeout(() => ($('copy').textContent = 'Copy invite link'), 1500);
};

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function swatch(color) {
  const s = el('span', 'swatch');
  s.style.background = color;
  return s;
}

function renderLobby() {
  $('lobbyCode').textContent = S.code;
  const list = $('lobbyPlayers');
  list.replaceChildren();
  for (let i = 0; i < 5; i++) {
    const p = S.players[i];
    const li = el('li', p ? '' : 'empty');
    if (p) {
      li.append(swatch(p.color), el('span', '', p.name));
      const tags = [p.id === S.host && 'host', p.id === S.you && 'you'].filter(Boolean).join(' · ');
      if (tags) li.append(el('span', 'badge', tags));
    } else li.textContent = 'Open slot';
    list.append(li);
  }
  const host = S.host === S.you;
  const fill = (sel, options, value, label) => {
    sel.replaceChildren(...options.map((o) => new Option(label(o), o)));
    sel.value = value;
    sel.disabled = !host;
  };
  fill($('pack'), S.packs, S.pack, (o) => PACK_NAMES[o] || o);
  fill($('mins'), S.minuteOptions, S.mins, (o) => `${o} minutes`);
  $('start').hidden = !host;
  $('waiting').hidden = host;
}

function renderOver() {
  const ranked = S.players.slice().sort((a, b) => b.depth - a.depth);
  $('results').replaceChildren(
    ...ranked.map((p, i) => {
      const li = el('li');
      li.append(el('span', '', `${i + 1}.`), swatch(p.color), el('span', '', p.name), el('span', 'depth', `${p.depth} m`));
      li.append(el('span', 'sub', `${p.stats.correct} right · ${p.stats.steals} stolen · robbed ${p.stats.stolen}×`));
      return li;
    }),
  );
  const host = S.host === S.you;
  $('again').hidden = $('toLobby').hidden = !host;
  $('overWait').hidden = host;
}

// ---------- Game UI ----------
function onState(msg) {
  clockSkew = msg.now - Date.now();
  S = msg;
  if (S.phase !== lastPhase) {
    show(S.phase === 'play' ? 'game' : S.phase);
    if (S.phase === 'play') {
      disp.clear();
      floaters.length = 0;
      uiSig = '';
      toast('Dive! Dive! Dive!', 'good');
    }
    if (S.phase === 'over') beep(523, 0.12), setTimeout(() => beep(784, 0.25), 130);
    lastPhase = S.phase;
  }
  if (S.phase === 'lobby') renderLobby();
  else if (S.phase === 'over') renderOver();
  else renderQuestions();
}

let uiSig = '';
/** Rebuild the question panels only when something structural changes, so taps are never swallowed. */
function renderQuestions() {
  const now = serverNow();
  const sig = S.players
    .map((p) => (p.q ? `${p.id}:${p.q.id}:${p.q.locked ? 1 : 0}:${p.q.text ? 1 : 0}:${now >= p.q.stealAt ? 1 : 0}` : p.id))
    .join('|');
  if (sig === uiSig) return;
  uiSig = sig;

  const mine = me();
  const box = $('mine');
  box.replaceChildren();
  if (mine && mine.q) {
    const q = mine.q;
    const open = now >= q.stealAt && S.players.length > 1;
    box.className = 'box qbox' + (open ? ' open' : '') + (q.locked ? ' lockedout' : '');
    const head = el('div', 'qhead');
    head.append(
      el('span', '', mine.streak > 1 ? `Your question · streak ×${mine.streak}` : 'Your question'),
      el('span', 'status', q.locked ? 'Wrong! Up for grabs' : open ? 'Open to steal!' : ''),
    );
    box.append(head, timerEl(mine.id), el('p', 'qtext', q.text), answersEl(mine, true));
  }

  const lane = $('steals');
  lane.replaceChildren();
  for (const p of S.players) {
    if (p.id === S.you || !p.q) continue;
    const q = p.q;
    const open = !!q.text && !q.locked;
    const card = el('div', 'box steal' + (open ? ' open' : ''));
    const who = el('div', 'who');
    who.append(swatch(p.color), el('span', '', p.name), el('span', 'badge', q.locked ? 'missed' : open ? 'steal it!' : 'answering'));
    card.append(who, timerEl(p.id));
    if (open) card.append(el('p', 'qtext', q.text), answersEl(p, false));
    else card.append(el('p', 'wait', q.locked ? 'You got this one wrong (−5 m).' : 'Opens for stealing if they hesitate…'));
    lane.append(card);
  }
}

function timerEl(pid) {
  const t = el('div', 'timer');
  const bar = el('div', 'bar');
  const mark = el('div', 'mark');
  bar.dataset.timer = pid;
  mark.dataset.mark = pid;
  t.append(bar, mark);
  return t;
}

function answersEl(owner, own) {
  const wrap = el('div', 'answers');
  owner.q.choices.forEach((choice, i) => {
    const b = el('button', 'btn');
    if (own) b.append(el('kbd', '', String(i + 1)));
    b.append(choice);
    b.disabled = owner.q.locked;
    b.onpointerdown = (e) => {
      e.preventDefault();
      answer(owner, i);
    };
    b.onclick = () => answer(owner, i); // keyboard activation
    wrap.append(b);
  });
  return wrap;
}

const sent = new Set();
function answer(owner, choice) {
  const key = owner.q.id;
  if (sent.has(key) || owner.q.locked) return;
  sent.add(key);
  sendMsg({ t: 'answer', owner: owner.id, qid: owner.q.id, choice });
}
addEventListener('keydown', (e) => {
  const mine = me();
  if (!S || S.phase !== 'play' || !mine?.q || e.target.tagName === 'INPUT') return;
  const i = '1234'.indexOf(e.key);
  if (i >= 0 && i < mine.q.choices.length) answer(mine, i);
});

let toastTimer = 0;
function toast(text, kind) {
  const t = $('toast');
  t.textContent = text;
  t.className = 'toast ' + (kind || '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.textContent = ''), 2600);
}

function onFx(fx) {
  if (!S) return;
  const name = (id) => S.players.find((p) => p.id === id)?.name ?? '?';
  const mine = S.you;
  switch (fx.kind) {
    case 'correct':
      floater(fx.by, `+${fx.gain}`, '#6dff8f');
      if (fx.by === mine) toast(`Correct! +${fx.gain} m`, 'good'), beep(660, 0.07), setTimeout(() => beep(990, 0.1), 70);
      break;
    case 'wrong':
      if (fx.owner === mine) toast('Wrong! Your question is up for grabs…', 'bad'), beep(160, 0.2);
      break;
    case 'miss':
      if (fx.owner === mine) {
        toast(`${fx.reason === 'timeout' ? 'Too slow!' : 'Wrong!'} It was ${fx.answer}.`, 'bad');
        if (fx.reason === 'timeout') beep(160, 0.2);
      }
      break;
    case 'steal':
      floater(fx.by, `+${fx.gain} STEAL`, '#ff9a3c');
      floater(fx.owner, 'STOLEN!', '#ff5d5d');
      if (fx.by === mine) toast(`Stolen from ${name(fx.owner)}! +${fx.gain} m`, 'steal'), beep(880, 0.06), setTimeout(() => beep(1320, 0.12), 60);
      else if (fx.owner === mine) toast(`${name(fx.by)} stole your question! It was ${fx.answer}.`, 'bad'), beep(200, 0.25);
      else toast(`${name(fx.by)} stole from ${name(fx.owner)}!`, 'steal');
      break;
    case 'badsteal':
      floater(fx.by, `-${fx.loss}`, '#ff5d5d');
      if (fx.by === mine) toast(`Bad steal! −${fx.loss} m`, 'bad'), beep(160, 0.2);
      break;
  }
}

// ---------- Sound: tiny square-wave beeps ----------
let actx = null;
function audio() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch { /* no audio: play silently */ }
  return actx;
}
function beep(freq, dur) {
  if (!actx) return;
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = 'square';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.05, actx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
  o.connect(g).connect(actx.destination);
  o.start();
  o.stop(actx.currentTime + dur);
}

// ---------- Pixel renderer ----------
const cv = $('sea');
const ctx = cv.getContext('2d');
const W = 320, H = 180;
const PPM = 2; // pixels per metre
const DIVER_Y = 74; // where my diver sits on screen
const disp = new Map(); // player id -> smoothed depth
const floaters = [];
let cam = 0;

// 3x5 pixel font, 15 bits per glyph, top-left first
const FONT = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111',
  9: '111101111001110', '+': '000010111010000', '-': '000000111000000', '!': '010010010000010', '.': '000000000000010',
};
function textWidth(str) { return str.length * 4 - 1; }
function drawText(str, x, y, color, shadow = true) {
  str = String(str).toUpperCase();
  for (let pass = shadow ? 0 : 1; pass < 2; pass++) {
    ctx.fillStyle = pass ? color : '#02091d';
    const off = pass ? 0 : 1;
    let cx = x;
    for (const ch of str) {
      const g = FONT[ch];
      if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(cx + (i % 3) + off, y + ((i / 3) | 0) + off, 1, 1);
      cx += 4;
    }
  }
}
function drawTextC(str, cx, y, color) {
  drawText(str, Math.round(cx - textWidth(String(str)) / 2), y, color);
}

function sprite(rows, x, y, palette, scale = 1) {
  for (let r = 0; r < rows.length; r++)
    for (let c = 0; c < rows[r].length; c++) {
      const col = palette[rows[r][c]];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
      }
    }
}

const DIVER = [
  ['....tttt....', '...ttttt.kk.', 'f.sssssskkmm', 'ffssssssskmm', 'f.dssssd.kk.', '....d..d....'],
  ['....tttt....', 'f..ttttt.kk.', 'ffsssssskkmm', 'f.ssssssskmm', '..dssssd.kk.', '...d....d...'],
];
const FISH = ['..xxx..x', '.xxoxxxx', '..xxx..x'];
const JELLY = ['.xxx.', 'xxxxx', 'xxxxx', 'x.x.x', '.x.x.', 'x.x.x'];
const ANGLER = ['....l....', '...l.....', '.xxxx...x', 'xoxxxxxxx', 'xwwxxx..x', '.xxxx....'];

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const STOPS = [
  [0, [63, 182, 232]], [100, [27, 111, 181]], [250, [13, 58, 120]], [450, [7, 26, 68]], [700, [3, 9, 30]], [1200, [1, 3, 12]],
];
function seaColor(depth) {
  for (let i = 1; i < STOPS.length; i++) {
    if (depth <= STOPS[i][0]) {
      const [d0, a] = STOPS[i - 1], [d1, b] = STOPS[i];
      // Quantise the blend so the gradient shows as pixel-art bands
      const t = Math.round(((depth - d0) / (d1 - d0)) * 8) / 8;
      return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',')})`;
    }
  }
  return 'rgb(1,3,12)';
}
function zoneName(depth) {
  let name = ZONES[0][1];
  for (const [d, n] of ZONES) if (depth >= d) name = n;
  return name;
}

function floater(pid, text, color) {
  floaters.push({ pid, text, color, born: performance.now() });
}

/** Back the canvas with a whole-number multiple of 320x180 so every game pixel stays square and sharp. */
function fitCanvas() {
  const k = Math.max(1, Math.round((cv.clientWidth * (window.devicePixelRatio || 1)) / W));
  if (cv.width !== W * k) {
    cv.width = W * k;
    cv.height = H * k;
  }
  ctx.setTransform(k, 0, 0, k, 0, 0);
}

function draw(tms) {
  requestAnimationFrame(draw);
  if (!S || S.phase !== 'play') return;
  fitCanvas();
  const t = tms / 1000;
  const mine = me();

  // Smooth depths and camera
  for (const p of S.players) {
    const d = disp.get(p.id) ?? p.depth;
    disp.set(p.id, Math.abs(p.depth - d) < 0.05 ? p.depth : d + (p.depth - d) * 0.08);
  }
  const target = mine ? disp.get(mine.id) : 0;
  cam += (target - cam) * 0.15;
  const yOf = (depth) => Math.round(DIVER_Y + (depth - cam) * PPM);
  const surfaceY = yOf(0);

  // Sea and sky
  for (let y = 0; y < H; y += 2) {
    const depth = cam + (y - DIVER_Y) / PPM;
    ctx.fillStyle = depth < 0 ? (depth < -22 ? '#ffb86b' : depth < -10 ? '#ffd08a' : '#ffe6b0') : seaColor(depth);
    ctx.fillRect(0, y, W, 2);
  }
  if (surfaceY > -30) {
    // Sun, boat and the waterline
    ctx.fillStyle = '#fff6d0';
    ctx.fillRect(250, surfaceY - 34, 14, 14);
    ctx.fillRect(248, surfaceY - 32, 18, 10);
    const bob = Math.round(Math.sin(t * 2) * 1);
    ctx.fillStyle = '#7a3b1d';
    ctx.fillRect(130, surfaceY - 6 + bob, 60, 6);
    ctx.fillRect(134, surfaceY + bob, 52, 2);
    ctx.fillStyle = '#f4f1e6';
    ctx.fillRect(150, surfaceY - 14 + bob, 22, 8);
    ctx.fillStyle = '#d94f3d';
    ctx.fillRect(150, surfaceY - 16 + bob, 22, 2);
    ctx.fillStyle = '#e9f6ff';
    for (let x = 0; x < W; x += 4) if (Math.sin(x * 0.3 + t * 3) > 0) ctx.fillRect(x, surfaceY, 3, 1);
  }
  // Light shafts near the surface
  if (cam < 120) {
    ctx.fillStyle = `rgba(255,255,220,${0.07 * (1 - cam / 120)})`;
    for (let i = 0; i < 5; i++) {
      const x0 = 30 + i * 62 + Math.sin(t * 0.4 + i) * 6;
      for (let y = Math.max(surfaceY + 1, 0); y < H; y += 2) ctx.fillRect(Math.round(x0 - (y - surfaceY) * 0.25), y, 10, 2);
    }
  }
  // Drifting specks (parallax)
  for (let i = 0; i < 36; i++) {
    const x = (hash(i) * W + Math.sin(t * 0.5 + i) * 4) | 0;
    const y = (((hash(i + 50) * H * 2 - cam * PPM * 0.6) % H) + H) % H | 0;
    if (cam + (y - DIVER_Y) / PPM > 2) {
      ctx.fillStyle = 'rgba(220,240,255,0.35)';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Sea life, one creature per 35 m band, placed by hash so everyone sees the same sea
  const firstBand = Math.max(0, Math.floor((cam - DIVER_Y / PPM) / 35));
  for (let k = firstBand; k <= firstBand + 4; k++) {
    const depth = k * 35 + 12 + hash(k) * 20;
    const y = yOf(depth);
    if (y < -12 || y > H + 4 || depth < 6) continue;
    const dir = hash(k + 7) > 0.5 ? 1 : -1;
    const speed = 6 + hash(k + 3) * 10;
    const x = Math.round(((((hash(k + 11) * 400 + t * speed * dir) % 380) + 380) % 380) - 30);
    if (depth > 450 && k % 2 === 0) {
      const rows = dir > 0 ? ANGLER : ANGLER.map((r) => [...r].reverse().join(''));
      sprite(rows, x, y, { x: '#3b2a55', o: '#ffffff', w: '#e9f6ff', l: Math.sin(t * 5 + k) > -0.3 ? '#fff38a' : '#b39b2e' }, 2);
    } else if (depth > 180 && k % 3 === 0) {
      const col = ['#ff8be0', '#9ad7ff', '#c8a2ff'][k % 3];
      sprite(JELLY, x, y + Math.round(Math.sin(t * 2 + k) * 3), { x: col }, 2);
    } else {
      const col = ['#ffb347', '#ff7f6e', '#b6f27c', '#f2e86d'][k % 4];
      const rows = dir > 0 ? FISH.map((r) => [...r].reverse().join('')) : FISH;
      for (let j = 0; j < 1 + (k % 3); j++) sprite(rows, x + j * 13, y + ((j * 5) % 9), { x: depth > 250 ? shade(col, 0.6) : col, o: '#02091d' }, 1);
    }
  }
  // Depth ruler
  const from = Math.max(0, Math.ceil((cam - DIVER_Y / PPM) / 25) * 25);
  for (let d = from; yOf(d) < H; d += 25) {
    const y = yOf(d);
    ctx.fillStyle = 'rgba(233,246,255,0.5)';
    ctx.fillRect(0, y, d % 50 ? 4 : 8, 1);
    if (d % 50 === 0) drawText(`${d}M`, 10, y - 2, '#bcd9f5');
  }
  // Divers
  const n = S.players.length;
  S.players.forEach((p, i) => {
    const x = Math.round(((i + 1) * W) / (n + 1));
    const y = yOf(disp.get(p.id)) + Math.round(Math.sin(t * 2.2 + i * 1.7) * 1.5);
    // Air line back to the boat
    ctx.fillStyle = 'rgba(233,246,255,0.18)';
    const top = Math.max(surfaceY, 0);
    if (y > top) for (let yy = top; yy < y - 2; yy += 3) ctx.fillRect(x - 4, yy, 1, 2);
    if (y < -20 || y > H + 20) {
      // Off screen: arrow at the edge with name
      const up = y < 0;
      drawTextC(p.name, Math.max(24, Math.min(W - 24, x)), up ? 9 : H - 14, p.color);
      ctx.fillStyle = p.color;
      const ay = up ? 2 : H - 4;
      ctx.fillRect(x - 2, ay + (up ? 2 : 0), 5, 1);
      ctx.fillRect(x - 1, ay + 1, 3, 1);
      ctx.fillRect(x, ay + (up ? 0 : 2), 1, 1);
      return;
    }
    const pal = { s: p.color, d: shade(p.color, 0.6), k: '#ffd9b0', m: '#9be8ff', t: '#c9d3df', f: '#1b2440' };
    sprite(DIVER[Math.floor(t * 4 + i) % 2], x - 12, y - 6, pal, 2);
    // Bubbles
    for (let b = 0; b < 3; b++) {
      const life = (t * 0.9 + b / 3 + i * 0.37) % 1;
      const by = y - 8 - life * 26;
      if (by > surfaceY) {
        ctx.fillStyle = `rgba(233,246,255,${0.8 - life * 0.7})`;
        ctx.fillRect(x + 12 + Math.round(Math.sin(life * 9 + b) * 2), Math.round(by), b === 1 ? 2 : 1, b === 1 ? 2 : 1);
      }
    }
    drawTextC(p.id === S.you ? `${p.name} ${Math.round(disp.get(p.id))}M` : p.name, x, y - 15, p.id === S.you ? '#ffffff' : p.color);
    // Steal marker over divers whose question is open
    if (p.q && p.id !== S.you && p.q.text && !p.q.locked && Math.sin(t * 10) > 0) drawTextC('!', x, y - 23, '#ff9a3c');
  });
  // Floating score text
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    const age = (tms - f.born) / 1200;
    const idx = S.players.findIndex((p) => p.id === f.pid);
    if (age > 1 || idx < 0) { floaters.splice(i, 1); continue; }
    drawTextC(f.text, ((idx + 1) * W) / (n + 1), yOf(disp.get(f.pid)) - 24 - Math.round(age * 16), f.color);
  }

  // HUD and timers (cheap DOM writes each frame)
  const now = serverNow();
  if (mine) {
    $('hudDepth').textContent = `${mine.depth} m`;
    $('hudZone').textContent = zoneName(mine.depth);
  }
  const left = Math.max(0, Math.ceil((S.endAt - now) / 1000));
  $('hudTime').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  $('hudTime').style.color = left <= 10 ? 'var(--bad)' : '';
  for (const p of S.players) {
    if (!p.q) continue;
    const total = p.q.expireAt - p.q.bornAt;
    const bar = document.querySelector(`[data-timer="${p.id}"]`);
    const mark = document.querySelector(`[data-mark="${p.id}"]`);
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, ((p.q.expireAt - now) / total) * 100))}%`;
    if (mark) {
      mark.hidden = S.players.length < 2;
      mark.style.left = `${Math.max(0, Math.min(100, ((p.q.expireAt - p.q.stealAt) / total) * 100))}%`;
    }
  }
}
requestAnimationFrame(draw);
