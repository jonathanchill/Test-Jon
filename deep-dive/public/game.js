'use strict';
// Deep Dive client: lobby and question UI in the DOM, the sea on a 320x180 pixel canvas.

const $ = (id) => document.getElementById(id);
const screens = ['home', 'lobby', 'game', 'over'];
const FLOOR = 260; // the sea floor; below it the dive continues through caves
const ZONES = [
  [0, 'Sunlit Shallows'],
  [80, 'Twilight Reef'],
  [180, 'Midnight Waters'],
  [FLOOR, 'Sea Caves'],
  [400, 'Crystal Depths'],
  [560, 'The Endless Deep'],
];
// Things to find on the way down: [depth in metres, name]
const LANDMARKS = [
  [40, 'Coral Garden'], [90, 'The Shipwreck'], [150, 'Whale Song'], [180, 'Research Sub'], [210, 'Sunken Ruins'],
  [245, 'Drowned Castle'], [252, 'The Sunken City'], [280, 'Lost Treasure'], [320, 'Giant Octopus'], [350, 'Ancient Bones'],
  [390, 'Crystal Cavern'], [430, 'Lava Vents'], [480, 'Crashed Saucer'], [520, 'The Leviathan'],
];
const PACK_NAMES = { rarity: 'Rare answers', mixed: 'Maths + trivia', maths: 'Maths', trivia: 'Trivia', french: 'French' };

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
$('code').onkeydown = (e) => { if (e.key === 'Enter') enter('join'); };
$('name').onkeydown = (e) => { if (e.key === 'Enter') enter($('code').value ? 'join' : 'create'); };

// ---------- Lobby / results ----------
$('start').onclick = () => sendMsg({ t: 'start' });
$('again').onclick = () => sendMsg({ t: 'start' });
$('toLobby').onclick = () => sendMsg({ t: 'lobby' });
$('leave').onclick = () => { S = null; ws.close(); };
$('pack').onchange = () => sendMsg({ t: 'config', pack: $('pack').value });
$('mins').onchange = () => sendMsg({ t: 'config', mins: Number($('mins').value) });
$('bots').onchange = () => sendMsg({ t: 'config', bots: Number($('bots').value) });
if (document.documentElement.requestFullscreen) {
  $('fs').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}));
} else $('fs').hidden = true;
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
      const tags = [p.bot && 'bot', p.id === S.host && 'host', p.id === S.you && 'you'].filter(Boolean).join(' · ');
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
  fill($('bots'), Array.from({ length: S.maxBots + 1 }, (_, i) => i), S.bots, (o) => (o ? `${o} bot${o > 1 ? 's' : ''}` : 'None'));
  $('start').hidden = !host;
  $('waiting').hidden = host;
}

function renderOver() {
  const ranked = S.players.slice().sort((a, b) => b.depth - a.depth);
  $('results').replaceChildren(
    ...ranked.map((p, i) => {
      const li = el('li');
      li.append(el('span', '', `${i + 1}.`), swatch(p.color), el('span', '', p.name), el('span', 'depth', `${p.depth} m`));
      li.append(el('span', 'sub', `${p.stats.correct} right · ${p.stats.steals} stolen · robbed ${p.stats.stolen}× · ${p.stats.chests} chests`));
      return li;
    }),
  );
  const mine = me();
  const key = `dd-best-${S.pack}-${S.mins}`;
  const best = Number(localStorage.getItem(key)) || 0;
  const lines = [];
  if (mine) {
    if (mine.depth > best) {
      localStorage.setItem(key, mine.depth);
      lines.push(best ? `New personal best! ${mine.depth} m (was ${best} m)` : `Personal best set: ${mine.depth} m`);
    } else lines.push(`Your best: ${best} m`);
    lines.push(`Discoveries: ${found.size} of ${LANDMARKS.length}` + (found.size ? ` (${[...found].join(', ')})` : ''));
  }
  $('overExtra').textContent = lines.join('\n');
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
      dispX.clear();
      floaters.length = 0;
      uiSig = '';
      selected = null;
      found.clear();
      lastZone = '';
      cam = 0;
      bestDepth = Number(localStorage.getItem(`dd-best-${S.pack}-${S.mins}`)) || 0;
      toast('Dive! Dive! Dive!', 'good');
    }
    if (S.phase === 'over') beep(523, 0.12), setTimeout(() => beep(784, 0.25), 130);
    lastPhase = S.phase;
  }
  if (S.phase === 'lobby') renderLobby();
  else if (S.phase === 'over') { if (lastOverFor !== S.endAt) { lastOverFor = S.endAt; renderOver(); } }
  else renderQuestions();
}

let lastOverFor = 0; // results are rendered once per round, so the personal best is not overwritten on re-sync
const found = new Set(); // landmark names discovered this dive
let bestDepth = 0;
let uiSig = '';
// Phones get one question panel plus a row of tabs (you + each rival) instead of a card per rival.
const compactMq = matchMedia('(max-width: 720px)');
compactMq.addEventListener('change', () => {
  uiSig = '';
  if (S && S.phase === 'play') renderQuestions();
});
let selected = null; // phones: id of the rival whose question fills the panel (null = my own)
let selectedQ = 0;
let guardUntil = 0; // ignore taps briefly after the panel swaps by itself, so a steal tap can't hit my own answers

function select(pid) {
  const p = S.players.find((x) => x.id === pid);
  selected = p && p.id !== S.you ? p.id : null;
  selectedQ = selected ? p.q.id : 0;
  renderQuestions();
}

/** Rebuild the question panels only when something structural changes, so taps are never swallowed. */
function renderQuestions() {
  const now = serverNow();
  if (selected) {
    const p = S.players.find((x) => x.id === selected);
    if (!p?.q?.text || p.q.locked || p.q.id !== selectedQ) {
      selected = null;
      guardUntil = performance.now() + 400;
    }
  }
  const sig = selected + S.players
    .map((p) => (p.q ? `${p.id}:${p.depth}:${p.q.id}:${p.q.locked ? 1 : 0}:${p.q.text ? 1 : 0}:${now >= p.q.stealAt ? 1 : 0}` : p.id))
    .join('|');
  if (sig === uiSig) return;
  uiSig = sig;

  const mine = me();
  const multi = S.players.length > 1;
  const target = selected ? S.players.find((x) => x.id === selected) : mine;
  const box = $('mine');
  const body = $('mineBody');
  body.replaceChildren();
  const typing = !!target?.q && target.q.kind === 'text' && !target.q.locked;
  $('typeForm').hidden = !typing;
  if (typing && document.activeElement !== $('typed') && !compactMq.matches) $('typed').focus();
  if (target && target.q) {
    const q = target.q;
    const head = el('div', 'qhead');
    if (target === mine) {
      const open = now >= q.stealAt && multi;
      box.className = 'box qbox' + (open ? ' open' : '') + (q.locked ? ' lockedout' : '');
      head.append(
        el('span', '', mine.streak > 1 ? `Your question · streak ×${mine.streak}` : 'Your question'),
        el('span', 'status', q.locked ? 'Wrong! Up for grabs' : open ? 'Open to steal!' : ''),
      );
    } else {
      box.className = 'box qbox open';
      head.append(el('span', 'status', `Stealing from ${target.name}`), el('span', '', q.kind === 'text' ? 'wrong −5 m' : '+10 m · wrong −5 m'));
    }
    body.append(head, timerEl(target.id), el('p', 'qtext', q.text));
    if (q.choices) body.append(answersEl(target, target === mine));
  }

  const lane = $('steals');
  lane.replaceChildren();
  lane.hidden = !multi;
  for (const p of S.players) {
    if (!p.q) continue;
    const q = p.q;
    const isMe = p.id === S.you;
    const open = !isMe && !!q.text && !q.locked;
    const tab = el('button', 'tab' + (open ? ' open' : '') + ((selected || S.you) === p.id ? ' on' : ''));
    const who = el('span', 'who');
    who.append(swatch(p.color), el('span', 'nm', isMe ? 'You' : p.name));
    tab.append(who, el('span', 'sub', isMe ? 'mine' : q.locked ? 'missed' : open ? 'steal!' : `${p.depth} m`), timerEl(p.id));
    tab.disabled = !isMe && !open;
    tab.onpointerdown = (e) => {
      e.preventDefault();
      if (!tab.disabled) select(p.id);
    };
    tab.onclick = () => select(p.id);
    if (isMe) lane.prepend(tab);
    else lane.append(tab);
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
  if (sent.has(key) || owner.q.locked || performance.now() < guardUntil) return;
  sent.add(key);
  sendMsg({ t: 'answer', owner: owner.id, qid: owner.q.id, choice });
}
addEventListener('keydown', (e) => {
  const mine = me();
  if (!S || S.phase !== 'play' || !mine?.q?.choices || e.target.tagName === 'INPUT') return;
  const i = '1234'.indexOf(e.key);
  if (i >= 0 && i < mine.q.choices.length) answer(mine, i);
});

$('typeForm').onsubmit = (e) => {
  e.preventDefault();
  const input = $('typed');
  const text = input.value.trim();
  const target = selected ? S?.players.find((x) => x.id === selected) : me();
  input.focus();
  if (!text || !target?.q || target.q.kind !== 'text' || performance.now() < guardUntil) return;
  sendMsg({ t: 'answer', owner: target.id, qid: target.q.id, text });
  input.value = '';
};

// Phones: when the keyboard opens, shrink the game to the visible area so the question stays on screen.
if (window.visualViewport) {
  const fit = () => {
    document.documentElement.style.setProperty('--vvh', `${visualViewport.height}px`);
    if (S && S.phase === 'play' && compactMq.matches) scrollTo(0, 0);
  };
  visualViewport.addEventListener('resize', fit);
  visualViewport.addEventListener('scroll', fit);
  fit();
}

const TIER_COLORS = { COMMON: '#bcd9f5', UNCOMMON: '#6dff8f', RARE: '#5db8ff', LEGENDARY: '#ffd23f' };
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
      floater(fx.by, fx.tier ? `+${fx.gain} ${fx.tier}` : `+${fx.gain}`, TIER_COLORS[fx.tier] || '#6dff8f');
      if (fx.by === mine) {
        toast(fx.tier ? `${fx.tier}! ${fx.label}: ${fx.pct}% say this. +${fx.gain} m` : `Correct! +${fx.gain} m`, 'good');
        beep(660, 0.07);
        setTimeout(() => beep(fx.tier === 'LEGENDARY' ? 1480 : fx.tier === 'RARE' ? 1175 : 990, 0.1), 70);
      }
      break;
    case 'wrong':
      if (fx.owner === mine) toast('Wrong! Your question is up for grabs…', 'bad'), beep(160, 0.2);
      break;
    case 'nope': {
      toast(`“${fx.text}” is not on the list. Try another!`, 'bad');
      beep(160, 0.12);
      const f = $('typeForm');
      f.classList.remove('shake');
      void f.offsetWidth;
      f.classList.add('shake');
      break;
    }
    case 'miss':
      if (fx.owner === mine) {
        toast(fx.typed ? `Time's up! The rarest answer was ${fx.answer}.` : `${fx.reason === 'timeout' ? 'Too slow!' : 'Wrong!'} It was ${fx.answer}.`, 'bad');
        if (fx.reason === 'timeout') beep(160, 0.2);
      }
      break;
    case 'steal':
      floater(fx.by, `+${fx.gain} STEAL`, '#ff9a3c');
      floater(fx.owner, 'STOLEN!', '#ff5d5d');
      if (fx.by === mine) toast(fx.tier ? `Stolen from ${name(fx.owner)}! ${fx.tier}: ${fx.pct}% say ${fx.label}. +${fx.gain} m` : `Stolen from ${name(fx.owner)}! +${fx.gain} m`, 'steal'), beep(880, 0.06), setTimeout(() => beep(1320, 0.12), 60);
      else if (fx.owner === mine) toast(fx.tier ? `${name(fx.by)} stole your question with ${fx.answer}!` : `${name(fx.by)} stole your question! It was ${fx.answer}.`, 'bad'), beep(200, 0.25);
      else toast(`${name(fx.by)} stole from ${name(fx.owner)}!`, 'steal');
      break;
    case 'treasure':
      floater(fx.by, `+${fx.gain} TREASURE`, '#ffd23f');
      if (fx.by === mine) {
        toast(fx.big ? `The Lost Treasure! +${fx.gain} m` : `Treasure! +${fx.gain} m`, 'good');
        [988, 1319, 1568].forEach((f, i) => setTimeout(() => beep(f, 0.09), i * 70));
      }
      break;
    case 'badsteal':
      floater(fx.by, `-${fx.loss}`, '#ff5d5d');
      if (fx.by === mine) toast(`Bad steal! −${fx.loss} m`, 'bad'), beep(160, 0.2);
      break;
  }
}

// ---------- Sound: square-wave beeps and a chiptune theme, all synthesised in the browser ----------
let actx = null;
let master = null; // everything passes through here, so one gain mutes the lot
let muted = localStorage.getItem('dd-muted') === '1';
function audio() {
  try {
    if (!actx) {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(actx.destination);
    }
    if (actx.state === 'suspended') actx.resume();
    startMusic();
  } catch { /* no audio: play silently */ }
  return actx;
}
function tone(type, freq, at, dur, vol, slideTo) {
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  o.connect(g).connect(master);
  o.start(at);
  o.stop(at + dur + 0.02);
}
function beep(freq, dur) {
  if (actx) tone('square', freq, actx.currentTime, dur, 0.05);
}

function setMuted(m) {
  muted = m;
  localStorage.setItem('dd-muted', m ? '1' : '0');
  if (master) master.gain.setTargetAtTime(m ? 0 : 1, actx.currentTime, 0.02);
  const b = $('mute');
  b.classList.toggle('off', m);
  b.setAttribute('aria-pressed', String(m));
  b.title = m ? 'Sound off (M)' : 'Sound on (M)';
}
$('mute').onclick = () => { audio(); setMuted(!muted); };
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'm' && e.target.tagName !== 'INPUT' && !e.metaKey && !e.ctrlKey) setMuted(!muted);
});
setMuted(muted);

// The theme: 16 bars in C major, eight notes to the bar ('-' holds the previous note).
// Part A bounces up through C, G, Am and F; part B drops to Am for the deeper water and climbs back out.
const BPM = 132;
const CHORDS = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G'];
const CHORD_NOTES = { C: ['C', 'E', 'G'], G: ['G', 'B', 'D'], Am: ['A', 'C', 'E'], F: ['F', 'A', 'C'] };
const LEAD = [
  'E5 G5 C6 G5 E5 G5 A5 G5', 'D5 G5 B5 G5 D5 G5 A5 B5', 'C6 - B5 A5 E5 - A5 B5', 'C6 A5 F5 A5 G5 - - -',
  'E5 G5 C6 E6 D6 C6 G5 E5', 'D5 G5 B5 D6 C6 B5 G5 D5', 'F5 A5 C6 F6 E6 - C6 A5', 'G5 B5 D6 G6 - D6 B5 G5',
  'A5 - E5 A5 C6 - B5 A5', 'F5 - C5 F5 A5 - G5 F5', 'E5 - C5 E5 G5 - E5 C5', 'D5 - B4 D5 G5 A5 B5 D6',
  'A5 C6 E6 C6 A5 C6 E6 A6', 'F5 A5 C6 A5 F5 A5 C6 F6', 'E6 - D6 C6 G5 - C6 D6', 'E6 D6 B5 G5 D6 - - -',
].map((bar) => bar.split(' '));
const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (note) => 440 * 2 ** ((SEMITONE[note[0]] + 12 * (Number(note.slice(-1)) + 1) - 69) / 12);

let noiseBuf = null;
function drum(kind, at) {
  if (kind === 'kick') return tone('sine', 150, at, 0.12, 0.22, 45);
  if (!noiseBuf) {
    noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.2, actx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = actx.createBufferSource();
  const g = actx.createGain();
  const f = actx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = kind === 'hat' ? 7000 : 1800;
  const dur = kind === 'hat' ? 0.03 : 0.11;
  src.buffer = noiseBuf;
  g.gain.setValueAtTime(kind === 'hat' ? 0.035 : 0.09, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  src.connect(f).connect(g).connect(master);
  src.start(at);
  src.stop(at + dur + 0.02);
}

function scheduleBar(bar, at) {
  const step = 60 / BPM / 4; // a sixteenth note
  const chord = CHORD_NOTES[CHORDS[bar]];
  const lead = LEAD[bar];
  for (let i = 0; i < 8; i++) { // lead, with held notes joined into one longer tone
    if (lead[i] === '-') continue;
    let len = 1;
    while (i + len < 8 && lead[i + len] === '-') len++;
    tone('square', hz(lead[i]), at + i * 2 * step, len * 2 * step * 0.9, 0.035);
  }
  for (let i = 0; i < 16; i++) {
    const t = at + i * step;
    tone('square', hz(chord[i % 3] + (i % 6 > 2 ? 5 : 4)), t, step * 0.8, 0.012); // bubbling arpeggio
    if (i % 2 === 0) tone('triangle', hz(chord[0] + (i % 8 === 4 ? 3 : 2)), t, step * 1.7, 0.11); // bass
    if (i % 8 === 0) drum('kick', t);
    if (i % 8 === 4) drum('snare', t);
    if (i % 2 === 1 || (bar % 4 === 3 && i > 11)) drum('hat', t); // a little fill before each new phrase
  }
}

let musicOn = false;
function startMusic() {
  if (musicOn) return;
  musicOn = true;
  let bar = 0;
  let next = actx.currentTime + 0.1;
  const barLen = (60 / BPM) * 4;
  setInterval(() => {
    if (actx.state !== 'running') return;
    if (next < actx.currentTime) next = actx.currentTime + 0.05; // tab was asleep: pick the beat back up
    while (next < actx.currentTime + 0.4) {
      scheduleBar(bar, next);
      bar = (bar + 1) % LEAD.length;
      next += barLen;
    }
  }, 100);
}

// ---------- Pixel renderer ----------
const cv = $('sea');
const ctx = cv.getContext('2d');
const dark = document.createElement('canvas'); // darkness layer, with holes cut for the divers' lamps
const dctx = dark.getContext('2d');
let W = 320, H = 180; // size of the view in game pixels; follows the window
const PPM = 2; // pixels per metre
let DIVER_Y = 74; // where my diver sits on screen (kept clear of the question dock)
const disp = new Map(); // player id -> smoothed depth
const dispX = new Map(); // player id -> smoothed screen x (divers drift to stay inside the cave)
const floaters = [];
let cam = 0;
let lastZone = '';
let banner = null; // { text, sub, born }
let hot = []; // chests on screen that can be tapped this frame: { id, x, y }
let glow = []; // draw calls deferred until after the darkness layer, so they shine in the deep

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
function textWidth(str, scale = 1) { return (String(str).length * 4 - 1) * scale; }
function drawText(str, x, y, color, scale = 1) {
  str = String(str).toUpperCase();
  // A dark plate keeps the tiny glyphs readable over the sea and other labels
  ctx.fillStyle = 'rgba(2,9,29,0.6)';
  ctx.fillRect(x - scale, y - scale, textWidth(str, scale) + 2 * scale, 7 * scale);
  ctx.fillStyle = color;
  let cx = x;
  for (const ch of str) {
    const g = FONT[ch];
    if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(cx + (i % 3) * scale, y + ((i / 3) | 0) * scale, scale, scale);
    cx += 4 * scale;
  }
}
function drawTextC(str, cx, y, color, scale = 1) {
  drawText(str, Math.round(cx - textWidth(str, scale) / 2), y, color, scale);
}
function px(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function sprite(rows, x, y, palette, scale = 1, flip = false) {
  x = Math.round(x);
  y = Math.round(y);
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const col = palette[row[flip ? row.length - 1 - c : c]];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
      }
    }
  }
}

// Sprites face left unless noted; '.' is transparent
const DIVER = [ // faces right
  ['....tttt....', '...ttttt.kk.', 'f.sssssskkmm', 'ffssssssskmm', 'f.dssssd.kk.', '....d..d....'],
  ['....tttt....', 'f..ttttt.kk.', 'ffsssssskkmm', 'f.ssssssskmm', '..dssssd.kk.', '...d....d...'],
];
const FISH = ['.xxx..x', 'xoxxxxx', '.xxx..x'];
const JELLY = ['.xxx.', 'xxxxx', 'xxxxx', 'x.x.x', '.x.x.', 'x.x.x'];
const ANGLER = ['....l....', '.....l...', 'x...xxxx.', 'xxxxxxxox', 'x..xxxwwx', '....xxxx.'].map((r) => [...r].reverse().join(''));
const TURTLE = ['....ggggg.....', '..ggsgsgsgg...', 'hhgsgsgsgsgg..', 'hhggggggggggt.', '..ff.gggg.ff..', '.ff.......ff..'];
const SHARK = ['..........x.......', '.........xx.......', '..xxxxxxxxxxxx...x', 'xxxoxxxxxxxxxxxxxx', '.xxwwwwwxxxxxx...x', '....xx............'];
const SQUID = ['..xxxxx.....', '.xxxxxxxtttt', 'xxoxxxxxt.t.', '.xxxxxxxtttt', '..xxxxx.....'];

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
/** Smooth 1D noise in 0..1, the same for every player so the cave walls match. */
function noise(x) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const STOPS = [
  [0, [63, 182, 232]], [80, [27, 111, 181]], [180, [13, 58, 120]], [300, [7, 26, 68]], [450, [3, 9, 30]], [800, [1, 3, 12]],
];
function seaColor(depth, f = 1) {
  for (let i = 1; i < STOPS.length; i++) {
    if (depth <= STOPS[i][0]) {
      const [d0, a] = STOPS[i - 1], [d1, b] = STOPS[i];
      // Quantise the blend so the gradient shows as pixel-art bands
      const t = Math.round(((Math.max(depth, 0) - d0) / (d1 - d0)) * 8) / 8;
      return `rgb(${a.map((v, k) => Math.round((v + (b[k] - v) * t) * f)).join(',')})`;
    }
  }
  return 'rgb(1,3,12)';
}
function zoneName(depth) {
  let name = ZONES[0][1];
  for (const [d, n] of ZONES) if (depth >= d) name = n;
  return name;
}
/** Rock wall thickness in game pixels at a depth; side 0 = left, 1 = right. The shaft opens up at the surface. */
function wallAt(depth, side) {
  if (depth < 6) return 0;
  if (depth < FLOOR) {
    const taper = Math.min(1, (depth - 6) / 30);
    return Math.round(taper * (W * 0.035 + W * 0.07 * noise(depth / 13 + side * 77) + 4 * noise(depth / 4 + side * 31)));
  }
  // Below the sea floor: a winding cave shaft that widens into chambers and narrows again, for ever
  const d = depth - FLOOR;
  const half = W * ((W < 300 ? 0.27 : 0.2) + 0.1 * noise(d / 37 + 3));
  const mid = W * (0.5 + 0.24 * (noise(d / 53 + 9) - 0.5) * Math.min(1, d / 40));
  return Math.max(4, Math.round((side ? W - mid - half : mid - half) + 3 * noise(depth / 4 + side * 31)));
}
function rockColor(depth, f = 1) {
  const t = clamp(depth / 400, 0, 1);
  const c = [118 - 88 * t, 94 - 66 * t, 74 - 28 * t];
  return `rgb(${c.map((v) => Math.round(v * f)).join(',')})`;
}

function floater(pid, text, color) {
  floaters.push({ pid, text, color, born: performance.now() });
}

/** Back the canvas with whole device pixels per game pixel so everything stays sharp at any window size. */
function fitCanvas() {
  const cw = cv.clientWidth, ch = cv.clientHeight;
  if (!cw || !ch) return false;
  const dpr = window.devicePixelRatio || 1;
  const k = Math.max(1, Math.round(dpr * (cw < 560 ? cw / 190 : cw < 1000 ? 2.5 : 3)));
  W = Math.round((cw * dpr) / k);
  H = Math.round((ch * dpr) / k);
  if (cv.width !== W * k || cv.height !== H * k) {
    cv.width = W * k;
    cv.height = H * k;
    dark.width = W;
    dark.height = H;
  }
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.imageSmoothingEnabled = false;
  // Keep my diver in the middle of the sea that is not covered by the question dock
  const clear = (($('dock').getBoundingClientRect().top - cv.getBoundingClientRect().top) * dpr) / k;
  DIVER_Y += (clamp(clear * 0.5, 30, Math.max(30, clear - 26)) - DIVER_Y) * 0.15;
  return true;
}

function coral(x, y, col, size) {
  px(x, y - size, 2, size, col);
  px(x - 2, y - size + 2, 2, 2, col);
  px(x - 3, y - size, 1, 3, col);
  px(x + 2, y - size - 1, 2, 2, col);
  px(x + 4, y - size - 3, 1, 3, col);
  px(x, y - size - 2, 1, 2, col);
}
function kelp(x, y, len, t, seed) {
  for (let j = 0; j < len; j++) px(x + Math.sin(t * 1.4 + j * 0.45 + seed) * (1 + j * 0.12), y - j, j % 4 === 3 ? 2 : 1, 1, j % 2 ? '#2f9a55' : '#3fbf6a');
}
function crystal(x, y, col, t, seed) {
  glow.push(() => {
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 2 + seed);
    px(x, y - 5, 1, 5, col);
    px(x - 1, y - 3, 3, 3, col);
    px(x + 2, y - 2, 1, 2, col);
    ctx.globalAlpha = 1;
  });
}
function whale(headX, y, col, belly) {
  const L = 84;
  for (let i = 0; i < L; i++) {
    const u = i / L;
    const h = Math.round(12 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.12 + 0.04)), 0.7) * (1 - u * 0.3));
    if (h > 0) {
      px(headX + i, y - h, 1, h * 2, col);
      if (u < 0.6) px(headX + i, y + h - 2, 1, 2, belly);
    }
  }
  for (let j = 0; j < 9; j++) {
    px(headX + L - 4 + j, y - 2 - j, 2, 3, col);
    px(headX + L - 4 + j, y + j - 1, 2, 3, col);
  }
  px(headX + 12, y - 3, 2, 2, '#06122b');
  px(headX + 34, y + 8, 12, 3, col);
}

/** A treasure chest centred on x, sitting on y. Open ones are dull and empty. */
function chest(x, y, gold, open) {
  const wood = gold ? '#c98a12' : '#7a4a1f', lid = gold ? '#ffd23f' : '#96602a', band = gold ? '#fff38a' : '#ffd23f';
  px(x - 6, y - 7, 12, 7, open ? shade('#7a4a1f', 0.6) : wood);
  if (open) {
    px(x - 6, y - 11, 12, 2, shade('#96602a', 0.6));
    px(x - 5, y - 7, 10, 2, '#120c0a');
  } else {
    px(x - 6, y - 10, 12, 3, lid);
    px(x - 6, y - 6, 12, 1, band);
    px(x - 1, y - 7, 2, 3, band);
  }
}

cv.addEventListener('pointerdown', (e) => {
  if (!S || S.phase !== 'play') return;
  const r = cv.getBoundingClientRect();
  const gx = ((e.clientX - r.left) / r.width) * W, gy = ((e.clientY - r.top) / r.height) * H;
  // Generous hit area: chests are small and thumbs are not
  const target = hot.find((c) => Math.abs(c.x - gx) < 16 && Math.abs(c.y - 5 - gy) < 16);
  if (target) sendMsg({ t: 'grab', id: target.id });
});

/** Distant scenery on a slower parallax layer: mountain ranges topped with towers and little castles. */
function drawRidges(t, DY) {
  const PAR = 0.55;
  for (let k = 0; ; k++) {
    const far = 40 + k * 48;
    const y = Math.round(DY + (far - cam * PAR) * PPM);
    if (y > H + 50 || far / PAR > FLOOR - 30) break; // the far scenery belongs to the open ocean
    if (y < -50) continue;
    const col = seaColor(far / PAR, 0.8), lit = seaColor(far / PAR, 0.95);
    const top = (x) => Math.round(10 + 24 * noise(x / 31 + k * 17) + 7 * noise(x / 9 + k * 5));
    for (let x = 0; x < W; x += 2) {
      const h = top(x);
      px(x, y - h, 2, h + 12, col);
      px(x, y - h, 2, 1, lit);
      for (let r = 0; r < 4; r++) if (((x >> 1) + r) % 2) px(x, y + 12 + r * 2, 2, 2, col); // dissolve into the haze
    }
    for (let j = 0; j < 4; j++) {
      const hsh = hash(k * 7 + j * 3 + 2);
      if (hsh > 0.7) continue;
      const tx = Math.round(hash(k * 3 + j + 1) * (W - 20)) + 6, by = y - top(tx);
      if (hsh < 0.3) { // a little castle: keep, two towers, flag
        px(tx - 6, by - 7, 14, 8, col);
        px(tx - 8, by - 14, 5, 15, col);
        px(tx + 5, by - 16, 5, 17, col);
        for (const cx of [tx - 8, tx - 5, tx + 5, tx + 8]) px(cx, by - (cx > tx ? 18 : 16), 2, 2, col);
        px(tx + 7, by - 23, 1, 6, col);
        px(tx + 8, by - 23, 3, 2, lit);
        glow.push(() => { ctx.globalAlpha = 0.55; px(tx - 6, by - 10, 1, 2, '#ffe89a'); px(tx + 7, by - 11, 1, 2, '#ffe89a'); px(tx, by - 3, 2, 3, '#ffe89a'); ctx.globalAlpha = 1; });
      } else { // a lone spire
        px(tx, by - 12, 4, 13, col);
        px(tx + 1, by - 16, 2, 4, col);
        glow.push(() => { ctx.globalAlpha = 0.5; px(tx + 1, by - 8, 1, 2, '#9be8ff'); ctx.globalAlpha = 1; });
      }
    }
  }
}

function drawLandmarks(t, yOf, mineX) {
  const near = (d) => { const y = yOf(d); return y > -70 && y < H + 70 ? y : null; };
  let y;
  const L = (d) => wallAt(d, 0), R = (d) => W - wallAt(d, 1);
  const ledge = (x, yy, w, d) => { px(x, yy, w, 5, rockColor(d, 0.85)); px(x, yy, w, 1, rockColor(d, 1.25)); };

  if ((y = near(40)) !== null) { // Coral Garden
    const cols = ['#ff7fa8', '#ffa64d', '#c58bff', '#ff5d7a', '#ffd23f'];
    for (let i = 0; i < 6; i++) {
      coral(L(40) + 2 + i * 5, y + 8 - (i % 3) * 3, cols[i % 5], 6 + (i % 3) * 2);
      coral(R(40) - 4 - i * 5, y + 10 - (i % 2) * 4, cols[(i + 2) % 5], 5 + ((i + 1) % 3) * 2);
    }
    for (let i = 0; i < 3; i++) kelp(L(40) + 4 + i * 7, y + 10, 16 + i * 4, t, i), kelp(R(40) - 6 - i * 6, y + 12, 14 + i * 5, t, i + 5);
  }
  if ((y = near(90)) !== null) { // The Shipwreck
    const x0 = R(90) - 54;
    ledge(x0 - 4, y + 10, 62, 90);
    px(x0, y, 50, 10, '#5b3a26');
    px(x0 - 4, y + 1, 4, 6, '#5b3a26');
    px(x0 - 7, y + 2, 3, 3, '#5b3a26');
    px(x0 - 4, y, 54, 2, '#7a5236');
    for (let i = 0; i < 4; i++) px(x0 + 6 + i * 11, y + 4, 3, 3, '#1a1210');
    px(x0 + 20, y + 6, 9, 4, '#120c0a'); // hole in the hull
    px(x0 + 16, y - 26, 2, 26, '#4a3020');
    px(x0 + 8, y - 20, 18, 2, '#4a3020');
    px(x0 + 9, y - 18, 7, 9, '#cdbfa0');
    px(x0 + 10, y - 9, 3, 3, '#cdbfa0');
    px(x0 + 36, y - 12, 2, 12, '#4a3020');
    kelp(x0 + 30, y, 9, t, 3);
  }
  if ((y = near(FLOOR - 5)) !== null) { // Drowned Castle, standing on the sea floor beside the cave mouth
    const x0 = Math.max(-4, L(FLOOR + 1) - 62), stone = '#7d8598', dim = '#59607a', gy = y;
    px(x0 + 12, y - 12, 34, 22, stone); // curtain wall
    for (let i = 0; i < 6; i++) px(x0 + 12 + i * 6, y - 15, 3, 3, stone);
    px(x0 + 24, y - 1, 10, 11, '#1a1f33'); // gate
    px(x0 + 26, y - 3, 6, 2, '#1a1f33');
    for (const [dx, h] of [[4, 40], [44, 46]]) { // towers
      px(x0 + dx, y + 10 - h, 11, h, stone);
      px(x0 + dx + 8, y + 10 - h, 3, h, dim);
      for (let i = 0; i < 3; i++) px(x0 + dx - 1 + i * 5, y + 7 - h, 3, 3, stone);
    }
    px(x0 + 49, y - 48, 1, 12, dim);
    px(x0 + 50, y - 48 + Math.round(Math.sin(t * 3)), 6, 4, '#d94f3d'); // flag
    kelp(x0 + 20, y + 10, 10, t, 2);
    glow.push(() => {
      for (const [dx, dy] of [[8, -22], [8, -10], [48, -26], [48, -12], [18, -6], [38, -6]])
        if (Math.sin(t * 1.3 + dx + dy) > -0.7) px(x0 + dx, gy + dy, 2, 3, '#ffe89a');
    });
  }
  if ((y = near(180)) !== null) { // Research Sub, sweeping its searchlight across the shaft
    const span = W + 140, sx = ((t * 9) % span) - 70, sy = y + Math.sin(t * 0.8) * 5;
    px(sx, sy - 5, 34, 11, '#f08a24');
    px(sx + 2, sy - 7, 30, 2, '#f08a24');
    px(sx + 2, sy + 6, 30, 2, '#c66a14');
    px(sx + 34, sy - 3, 3, 7, '#f08a24');
    px(sx + 12, sy - 12, 9, 5, '#c66a14'); // conning tower
    px(sx + 16, sy - 16, 1, 4, '#c66a14');
    px(sx - 4, sy - 1 + (Math.floor(t * 12) % 2 ? -4 : 0), 2, 7, '#5b6475'); // propeller
    px(sx - 2, sy, 2, 2, '#5b6475');
    glow.push(() => {
      px(sx + 24, sy - 2, 5, 5, '#9be8ff');
      px(sx + 8, sy - 1, 3, 3, '#9be8ff');
      ctx.fillStyle = 'rgba(255,250,200,0.13)';
      for (let i = 0; i < 46; i += 2) ctx.fillRect(Math.round(sx + 37 + i), Math.round(sy - 1 - i * 0.28), 2, Math.round(3 + i * 0.56));
      px(sx + 36, sy, 2, 2, '#fff6c0');
    });
  }
  if ((y = near(FLOOR - 7)) !== null) { // The Sunken City: a lit skyline along the sea floor
    const base = y + 14, cy0 = y;
    const hull = '#16365f', hull2 = '#1f4a7a';
    const blocks = [];
    for (let x = 0, i = 0; x < W; i++) {
      const w = 7 + Math.round(hash(i + 60) * 9), h = 12 + Math.round(hash(i + 90) * 40 * (0.5 + 0.5 * Math.sin((x / W) * Math.PI)));
      const kind = hash(i + 120);
      px(x, base - h, w, h, i % 2 ? hull : hull2);
      if (kind < 0.25) { px(x + 1, base - h - 3, w - 2, 3, hull2); px(x + 2, base - h - 5, w - 4, 2, hull2); } // dome
      else if (kind < 0.45) { px(x + (w >> 1), base - h - 9, 1, 9, hull2); px(x + (w >> 1) - 1, base - h - 4, 3, 4, hull2); } // spire
      else if (kind < 0.6) for (let c = 0; c < w; c += 3) px(x + c, base - h - 2, 2, 2, hull); // battlements
      blocks.push([x, w, h, i]);
      x += w + (hash(i + 150) < 0.2 ? 3 : 0);
    }
    // The great dome
    const mx = Math.round(W * 0.8);
    for (let dy = 0; dy < 22; dy++) { const half = Math.round(30 * Math.sqrt(1 - (dy / 22) ** 2)); px(mx - half, base - 22 + (21 - dy) - 0, half * 2, 1, dy % 7 === 0 ? '#2f6aa0' : '#1c4474'); }
    glow.push(() => {
      for (const [x, w, h, i] of blocks)
        for (let wy = 3; wy < h - 2; wy += 5)
          for (let wx = 1; wx < w - 2; wx += 3)
            if (hash(i * 13 + wy * 7 + wx) < 0.55 && Math.sin(t * 0.7 + i + wy) > -0.85) px(x + wx, base - h + wy, 1, 2, hash(i + wx) < 0.3 ? '#6dfff0' : '#ffe89a');
      ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 2);
      for (let dy = 0; dy < 22; dy += 1) { const half = Math.round(30 * Math.sqrt(1 - (dy / 22) ** 2)); px(mx - half, cy0 + 14 - 1 - dy, 1, 1, '#6dfff0'); px(mx + half - 1, cy0 + 14 - 1 - dy, 1, 1, '#6dfff0'); }
      ctx.globalAlpha = 1;
      px(mx - 1, cy0 - 16, 2, 8, '#fff38a');
    });
  }
  if ((y = near(320)) !== null) { // Giant Octopus clinging to the wall
    const x0 = R(320), oy = y, body = '#8a3f9e', dk = '#5e2670';
    for (let a = 0; a < 5; a++)
      for (let i = 0; i < 44; i++) {
        const tx = x0 - 10 - i, ty = y + 2 + a * 5 + Math.sin(t * 1.2 + i * 0.17 + a * 1.3) * (2 + i * 0.16) + i * (a - 2) * 0.22;
        px(tx, ty, 2, Math.max(1, 4 - i * 0.07), i % 6 < 2 ? dk : body);
      }
    for (let dy = -16; dy <= 6; dy++) { const half = Math.round(15 * Math.sqrt(Math.max(0, 1 - ((dy + 5) / 12) ** 2))); if (half) px(x0 - 14 - half, y + dy, half * 2, 1, dy < -10 ? dk : body); }
    glow.push(() => {
      const blink = (t % 5) < 0.2;
      if (!blink) { px(x0 - 24, oy - 4, 4, 4, '#fff38a'); px(x0 - 12, oy - 4, 4, 4, '#fff38a'); px(x0 - 23, oy - 3, 2, 3, '#120c0a'); px(x0 - 11, oy - 3, 2, 3, '#120c0a'); }
    });
  }
  const caverns = [390];
  for (let k = Math.max(0, Math.floor((cam - 700) / 110)); k < Math.max(0, Math.floor((cam - 700) / 110)) + 4; k++) caverns.push(600 + k * 110);
  for (const cd of caverns) if ((y = near(cd)) !== null) { // Crystal Cavern (and more of them, deeper)
    const cols = ['#6dfff0', '#b07bff', '#ff7bf0', '#7b9dff'];
    const gy = y;
    for (const [x0, dir] of [[L(cd), 1], [R(cd), -1]])
      for (let c = 0; c < 6; c++) {
        const cx = x0 + dir * (3 + c * 6), h = 10 + Math.round(hash(c + (dir > 0 ? 0 : 20)) * 22), col = cols[(c + (dir > 0 ? 0 : 2)) % 4];
        glow.push(() => {
          ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 1.6 + c);
          px(cx - 1, gy + 10 - h, 3, h, col);
          px(cx, gy + 7 - h, 1, 3, '#ffffff');
          px(cx - 2, gy + 14 - h, 1, h - 6, shade(col, 0.6));
          ctx.globalAlpha = 0.12;
          px(cx - 6, gy + 4 - h, 13, h + 8, col);
          ctx.globalAlpha = 1;
        });
      }
  }
  if ((y = near(480)) !== null) { // Crashed Saucer
    const x0 = L(480), gy = y;
    ledge(x0 - 2, y + 10, 64, 480);
    for (let i = 0; i < 48; i++) { const h = Math.round(5 * Math.sqrt(1 - ((i - 24) / 24) ** 2)); if (h) px(x0 + 8 + i, y + 2 - h + Math.round(i * 0.12), 1, h * 2, i % 8 < 1 ? '#6f7890' : '#9aa3b8'); }
    glow.push(() => {
      for (let dy = 0; dy < 8; dy++) { const half = Math.round(9 * Math.sqrt(1 - (dy / 8) ** 2)); px(x0 + 30 - half, gy - 3 - dy + 2, half * 2, 1, '#7dffd8'); }
      for (let i = 0; i < 6; i++) px(x0 + 13 + i * 8, gy + 3 + Math.round(i * 0.9), 2, 2, Math.floor(t * 4 + i) % 3 ? ['#ff5d5d', '#ffd23f', '#6dff8f'][i % 3] : '#2a2f40');
      px(x0 + 28, gy - 6, 2, 3, '#06040c'); px(x0 + 33, gy - 6, 2, 3, '#06040c'); // somebody is still inside
    });
  }
  if ((y = near(150)) !== null) { // Whale Song: a whale cruising through the background
    const span = W + 260;
    whale(W + 20 - ((t * 7) % span), y + Math.sin(t * 0.6) * 4, '#1d4f8f', '#3f78b8');
  }
  if ((y = near(210)) !== null) { // Sunken Ruins
    const x0 = L(210);
    ledge(x0 - 2, y + 10, 52, 210);
    const stone = '#8d93a8', dim = '#646b82';
    for (const [dx, h] of [[6, 28], [20, 12], [34, 28]]) {
      px(x0 + dx, y + 10 - h, 6, h, stone);
      px(x0 + dx + 4, y + 10 - h, 2, h, dim);
      px(x0 + dx - 1, y + 8, 8, 2, dim);
      if (h > 20) px(x0 + dx - 1, y + 8 - h, 8, 2, stone);
    }
    px(x0 + 4, y - 23, 38, 3, stone);
    px(x0 + 4, y - 20, 38, 1, dim);
    px(x0 + 26, y + 6, 5, 3, dim); // fallen drum
  }
  if ((y = near(280)) !== null) { // Lost Treasure: a big chest worth tapping
    const x0 = R(280) - 26, ty = y, taken = S.got.includes(0);
    ledge(x0 - 4, y + 10, 34, 280);
    px(x0 + 16, y + 8, 3, 2, '#ffd23f');
    px(x0 - 3, y + 9, 2, 1, '#ffd23f');
    if (!taken) hot.push({ id: 0, x: x0 + 7, y: y + 10 });
    glow.push(() => {
      chest(x0 + 7, ty + 10, true, taken);
      if (taken) return;
      chest(x0 + 7, ty + 3, true, false); // stacked: it is a big haul
      for (let i = 0; i < 6; i++) if (Math.sin(t * 4 + i * 1.9) > 0.3) px(x0 - 4 + hash(i + 3) * 24, ty - 14 + hash(i + 9) * 16, 1, 1, '#fff38a');
      if (Math.sin(t * 6) > -0.3) drawTextC('TAP!', x0 + 7, ty - 20, '#ffd23f');
    });
  }
  if ((y = near(350)) !== null) { // Ancient Bones
    const x0 = L(350), bone = '#d8d8c8';
    ledge(x0 - 2, y + 10, 60, 350);
    px(x0 + 6, y + 6, 38, 2, bone);
    for (let r = 0; r < 6; r++) {
      px(x0 + 9 + r * 6, y - 4 - (r % 2), 1, 10 + (r % 2), bone);
      px(x0 + 10 + r * 6, y - 5 - (r % 2), 2, 1, bone);
    }
    px(x0 + 44, y + 1, 10, 8, bone);
    px(x0 + 47, y + 3, 2, 2, '#06122b');
    px(x0 + 52, y + 6, 4, 2, bone);
    const by = y;
    glow.push(() => {
      ctx.globalAlpha = 0.35;
      px(x0 + 6, by + 6, 38, 2, bone);
      for (let r = 0; r < 6; r++) px(x0 + 9 + r * 6, by - 4 - (r % 2), 1, 10 + (r % 2), bone);
      px(x0 + 44, by + 1, 10, 8, bone);
      ctx.globalAlpha = 1;
    });
  }
  if ((y = near(430)) !== null) { // Lava Vents
    for (const [x0, dir] of [[L(430), 1], [R(430), -1]]) {
      for (let c = 0; c < 2; c++) {
        const cx = x0 + dir * (3 + c * 9) - (dir < 0 ? 5 : 0), h = 14 + c * 8;
        px(cx, y + 10 - h, 5, h, '#17171f');
        px(cx + 1, y + 10 - h, 1, h, '#2a2a36');
        for (let j = 0; j < 6; j++) {
          const life = (t * 0.45 + j / 6 + c * 0.3) % 1;
          ctx.globalAlpha = 0.85 * (1 - life);
          px(cx + 1 + Math.sin(life * 7 + j) * (2 + life * 5), y + 8 - h - life * 46, 3 + Math.round(life * 3), 3 + Math.round(life * 2), '#3a3a48');
        }
        ctx.globalAlpha = 1;
        const gy = y + 9 - h;
        glow.push(() => { px(cx + 1, gy, 3, 2, Math.sin(t * 9 + c) > 0 ? '#ff7a2a' : '#ff3d1a'); px(cx, gy + 2, 1, 6, '#7a2a1a'); });
      }
    }
  }
  if ((y = near(520)) !== null) { // The Leviathan: something huge watches from the dark
    const cx = W >> 1, ey = y;
    for (const dir of [1, -1]) {
      for (let i = 0; i < W * 0.3; i++) {
        const edge = dir > 0 ? L(520) + i : R(520) - i;
        px(edge, ey + 34 + Math.sin(t * 0.9 + i * 0.16 + dir) * (4 + i * 0.12), 2, Math.max(1, 5 - i * 0.04), '#170d26');
      }
    }
    glow.push(() => {
      const open = (t % 7) < 0.25 ? 0.15 : 1; // slow blink
      for (let dy = -8; dy <= 8; dy++) {
        const half = Math.round(26 * Math.sqrt(1 - (dy / 9) ** 2) * (Math.abs(dy) <= 8 * open ? 1 : 0));
        if (half) px(cx - half, ey + dy, half * 2, 1, Math.abs(dy) > 5 ? '#b89a2e' : '#ffe36b');
      }
      if (open === 1) {
        const look = clamp((mineX - cx) / 6, -14, 14);
        px(cx + look - 2, ey - 7, 4, 15, '#06040c');
        px(cx + look - 3, ey - 4, 6, 9, '#06040c');
      }
    });
  }
}

function drawCreatures(t, yOf, firstDepth) {
  const BAND = 22;
  for (let k = Math.max(0, Math.floor(firstDepth / BAND)); ; k++) {
    const depth = k * BAND + 8 + hash(k) * 12;
    const y = yOf(depth);
    if (y > H + 20) break;
    if (y < -20 || depth < 8) continue;
    const dir = hash(k + 7) > 0.5 ? 1 : -1; // +1 swims right
    const speed = 5 + hash(k + 3) * 9;
    const span = W + 80;
    const x = ((((hash(k + 11) * 500 + t * speed * dir) % span) + span) % span) - 40;
    const flip = dir > 0;
    if (depth >= FLOOR - 12 && (x < wallAt(depth, 0) + 2 || x > W - wallAt(depth, 1) - 30)) continue; // in the caves, stay inside the rock
    const h = hash(k * 3.7 + 1);
    const type = depth < 80 ? (h < 0.22 ? 'turtle' : 'school')
      : depth < 180 ? (h < 0.25 ? 'shark' : h < 0.6 ? 'jelly' : 'school')
      : depth < 300 ? (h < 0.35 ? 'glowjelly' : h < 0.65 ? 'squid' : 'lantern')
      : depth < 450 ? (h < 0.4 ? 'angler' : h < 0.7 ? 'lantern' : 'glowjelly')
      : (h < 0.4 ? 'ghost' : h < 0.7 ? 'angler' : 'lantern');
    const bobY = y + Math.sin(t * 1.5 + k) * 3;
    if (type === 'school') {
      const col = ['#ffb347', '#ff7f6e', '#b6f27c', '#f2e86d', '#ffffff'][k % 5];
      for (let j = 0; j < 3 + (k % 5); j++)
        sprite(FISH, x + (j % 3) * 11 - (j > 2 ? 5 : 0), y + ((j * 7) % 13) + Math.sin(t * 3 + j) * 1, { x: depth > 120 ? shade(col, 0.65) : col, o: '#02091d' }, 1, flip);
    } else if (type === 'turtle') sprite(TURTLE, x, bobY, { g: '#3f8f4f', s: '#7fcf6f', h: '#9ad47a', f: '#2f6f3f', t: '#2f6f3f' }, 2, flip);
    else if (type === 'shark') sprite(SHARK, x, y, { x: '#56657a', w: '#aab4c2', o: '#02091d' }, 2, flip);
    else if (type === 'jelly') sprite(JELLY, x, bobY, { x: ['#ff8be0', '#9ad7ff', '#c8a2ff'][k % 3] }, 2);
    else if (type === 'squid') sprite(SQUID, x, bobY, { x: '#c8587a', t: '#e58aa6', o: '#02091d' }, 2, flip);
    else if (type === 'glowjelly') glow.push(() => {
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 2 + k);
      sprite(JELLY, x, bobY, { x: ['#6dfff0', '#ff7bf0', '#9dff7b'][k % 3] }, 2);
      ctx.globalAlpha = 1;
    });
    else if (type === 'lantern') glow.push(() => {
      for (let j = 0; j < 6; j++) if (Math.sin(t * 3 + j * 2 + k) > -0.5) px(x + ((j * 9) % 26), y + ((j * 5) % 11), 2, 1, j % 2 ? '#6dfff0' : '#b8fff8');
    });
    else if (type === 'angler') {
      sprite(ANGLER, x, y, { x: '#3b2a55', o: '#ffffff', w: '#e9f6ff' }, 2, flip);
      glow.push(() => sprite(ANGLER, x, y, { l: Math.sin(t * 5 + k) > -0.3 ? '#fff38a' : '#b39b2e', o: '#ffffff', w: '#e9f6ff' }, 2, flip));
    } else glow.push(() => { // ghost fish
      ctx.globalAlpha = 0.45;
      sprite(SHARK, x, y, { x: '#dfe9ff', w: '#ffffff', o: '#06040c' }, 1, flip);
      ctx.globalAlpha = 1;
    });
  }
}

function draw(tms) {
  requestAnimationFrame(draw);
  if (!S || S.phase !== 'play' || !fitCanvas()) return;
  const t = tms / 1000;
  const mine = me();
  glow = [];
  hot = [];

  // Smooth depths and camera
  for (const p of S.players) {
    const d = disp.get(p.id) ?? p.depth;
    disp.set(p.id, Math.abs(p.depth - d) < 0.05 ? p.depth : d + (p.depth - d) * 0.08);
  }
  cam += ((mine ? disp.get(mine.id) : 0) - cam) * 0.15;
  const DY = Math.round(DIVER_Y);
  const yOf = (depth) => Math.round(DY + (depth - cam) * PPM);
  const topDepth = cam - DY / PPM;
  const surfaceY = yOf(0);
  const n = S.players.length;
  const xs = S.players.map((p, i) => {
    const d = disp.get(p.id), wl = wallAt(d + 2, 0), wr = wallAt(d + 2, 1);
    const want = wl + 16 + ((i + 0.5) * (W - wl - wr - 32)) / n;
    const x = dispX.has(p.id) ? dispX.get(p.id) + (want - dispX.get(p.id)) * 0.08 : want;
    dispX.set(p.id, x);
    return Math.round(x);
  });
  const xOf = (i) => xs[i];
  const mineX = mine ? xOf(S.players.indexOf(mine)) : W / 2;

  // Sky and sea
  for (let y = 0; y < H; y += 2) {
    const depth = cam + (y - DY) / PPM;
    px(0, y, W, 2, depth < 0 ? (depth < -34 ? '#ff9e6b' : depth < -22 ? '#ffb86b' : depth < -10 ? '#ffd08a' : '#ffe6b0') : seaColor(depth));
  }
  if (surfaceY > -40) {
    px(W - 70, surfaceY - 36, 14, 14, '#fff6d0');
    px(W - 72, surfaceY - 34, 18, 10, '#fff6d0');
    for (let c = 0; c < 3; c++) { // clouds
      const cx = ((c * 137 + t * (2 + c)) % (W + 60)) - 40, cy = surfaceY - 50 - c * 9;
      px(cx, cy, 26, 4, '#fff3e0');
      px(cx + 5, cy - 3, 14, 3, '#fff3e0');
    }
    const bob = Math.round(Math.sin(t * 2));
    const bx = (W >> 1) - 30;
    px(bx, surfaceY - 6 + bob, 60, 6, '#7a3b1d');
    px(bx + 4, surfaceY + bob, 52, 2, '#7a3b1d');
    px(bx + 20, surfaceY - 14 + bob, 22, 8, '#f4f1e6');
    px(bx + 20, surfaceY - 16 + bob, 22, 2, '#d94f3d');
    for (let x = 0; x < W; x += 4) if (Math.sin(x * 0.3 + t * 3) > 0) px(x, surfaceY, 3, 1, '#e9f6ff');
  }
  drawRidges(t, DY);
  // Light shafts near the surface
  if (cam < 110) {
    ctx.fillStyle = `rgba(255,255,220,${0.07 * (1 - cam / 110)})`;
    for (let i = 0; i < 5; i++) {
      const x0 = W * (0.1 + i * 0.2) + Math.sin(t * 0.4 + i) * 6;
      for (let y = Math.max(surfaceY + 1, 0); y < H; y += 2) ctx.fillRect(Math.round(x0 - (y - surfaceY) * 0.25), y, 10, 2);
    }
  }
  // Marine snow (parallax); brighter and thicker in the deep
  const flakes = cam > 180 ? 70 : 40;
  ctx.fillStyle = cam > 180 ? 'rgba(200,225,255,0.5)' : 'rgba(220,240,255,0.35)';
  for (let i = 0; i < flakes; i++) {
    const x = (hash(i) * W + Math.sin(t * 0.5 + i) * 4) | 0;
    const y = (((hash(i + 50) * H * 2 - cam * PPM * 0.6 + t * 3) % H) + H) % H | 0;
    if (cam + (y - DY) / PPM > 2) ctx.fillRect(x, y, 1, 1);
  }

  drawLandmarks(t, yOf, mineX);
  drawCreatures(t, yOf, topDepth);

  // Rock walls with growth that changes on the way down
  for (let y = Math.max(0, surfaceY) & ~1; y < H; y += 2) {
    const depth = cam + (y - DY) / PPM;
    const wl = wallAt(depth, 0), wr = wallAt(depth, 1);
    const sand = depth >= FLOOR && depth < FLOOR + 3 ? (depth < FLOOR + 1 ? '#8f8a6a' : '#5f6052') : null;
    if (wl) { px(0, y, wl, 2, sand || rockColor(depth, 0.8 + 0.3 * hash(Math.floor(depth * 0.5)))); px(wl - 1, y, 1, 2, rockColor(depth, 1.35)); }
    if (wr) { px(W - wr, y, wr, 2, sand || rockColor(depth, 0.8 + 0.3 * hash(Math.floor(depth * 0.5) + 9))); px(W - wr, y, 1, 2, rockColor(depth, 1.35)); }
  }
  for (let k = Math.max(1, Math.floor(topDepth / 9)); ; k++) {
    const depth = k * 9 + hash(k + 40) * 5;
    const y = yOf(depth);
    if (y > H + 12) break;
    if (depth < 14) continue;
    const side = k % 2;
    const edge = side ? W - wallAt(depth, 1) - 1 : wallAt(depth, 0);
    const inward = side ? -1 : 1;
    const h = hash(k * 1.3 + 5);
    if (depth < 170) {
      if (h < 0.5) coral(edge + inward * 2, y, ['#ff7fa8', '#ffa64d', '#c58bff', '#ff5d7a'][k % 4], 4 + (k % 3) * 2);
      else if (depth < 120 && h < 0.8) kelp(edge + inward * 3, y, 8 + (k % 4) * 4, t, k);
    } else if (h < 0.6) crystal(edge + inward * 3, y, depth > 380 ? ['#ff5df0', '#ff7a5d'][k % 2] : ['#6dfff0', '#7b9dff', '#b07bff'][k % 3], t, k);
  }


  // Treasure chests: tap one for bonus depth
  const reach = (H / PPM) + 20;
  for (const c of S.chests || []) {
    if (c.big || Math.abs(c.d - cam) > reach) continue;
    const wl = wallAt(c.d, 0), wr = wallAt(c.d, 1);
    const cx = Math.round(wl + 12 + c.x * (W - wl - wr - 24));
    const cy = yOf(c.d) + Math.round(Math.sin(t * 2 + c.id) * 2);
    const taken = S.got.includes(c.id);
    if (!taken) hot.push({ id: c.id, x: cx, y: cy });
    glow.push(() => {
      if (taken) ctx.globalAlpha = 0.45;
      chest(cx, cy, c.gold, taken);
      ctx.globalAlpha = 1;
      if (taken) return;
      for (let i = 0; i < 3; i++) if (Math.sin(t * 5 + i * 2.3 + c.id) > 0.2) px(cx - 8 + hash(i + c.id) * 16, cy - 16 + hash(i + c.id + 5) * 10, 1, 1, '#fff38a');
      if (c.id <= 2 && Math.sin(t * 6) > -0.3) drawTextC('TAP!', cx, cy - 20, '#ffd23f'); // teach it on the first couple
    });
  }

  // Depth ruler and personal best
  for (let d = Math.max(0, Math.ceil(topDepth / 25) * 25); yOf(d) < H; d += 25) {
    const y = yOf(d), x0 = wallAt(d, 0);
    px(x0, y, d % 50 ? 4 : 8, 1, 'rgba(233,246,255,0.5)');
    if (d % 50 === 0) drawText(`${d}M`, x0 + 10, y - 2, '#bcd9f5');
  }
  if (bestDepth > 0) {
    const y = yOf(bestDepth);
    if (y > 0 && y < H) {
      for (let x = wallAt(bestDepth, 0); x < W - wallAt(bestDepth, 1); x += 6) px(x, y, 3, 1, '#ffd23f');
      glow.push(() => drawText(`YOUR BEST ${bestDepth}M`, W - wallAt(bestDepth, 1) - textWidth(`YOUR BEST ${bestDepth}M`) - 3, y - 8, '#ffd23f'));
    }
  }

  // Divers
  const labels = [];
  S.players.forEach((p, i) => {
    const x = xOf(i);
    const y = yOf(disp.get(p.id)) + Math.round(Math.sin(t * 2.2 + i * 1.7) * 1.5);
    const top = Math.max(surfaceY, 0);
    ctx.fillStyle = 'rgba(233,246,255,0.18)'; // air line back to the boat
    if (y > top && disp.get(p.id) < FLOOR) for (let yy = top; yy < y - 2; yy += 3) ctx.fillRect(x - 4, yy, 1, 2);
    if (y < -20 || y > H + 20) {
      const up = y < 0;
      labels.push(() => {
        drawTextC(`${p.name} ${p.depth}M`, clamp(x, 30, W - 30), up ? 26 : Math.round(DIVER_Y * 2) - 2, p.color);
      });
      return;
    }
    const pal = { s: p.color, d: shade(p.color, 0.6), k: '#ffd9b0', m: '#9be8ff', t: '#c9d3df', f: '#1b2440' };
    sprite(DIVER[Math.floor(t * 4 + i) % 2], x - 12, y - 6, pal, 2);
    for (let b = 0; b < 3; b++) { // bubbles
      const life = (t * 0.9 + b / 3 + i * 0.37) % 1;
      const by = y - 8 - life * 26;
      if (by > surfaceY) px(x + 12 + Math.sin(life * 9 + b) * 2, by, b === 1 ? 2 : 1, b === 1 ? 2 : 1, `rgba(233,246,255,${0.8 - life * 0.7})`);
    }
    if (p.streak >= 3) glow.push(() => { // hot streak sparkles
      for (let j = 0; j < 5; j++) if (Math.sin(t * 8 + j * 2.1) > 0) px(x - 16 + hash(j + i) * 32, y - 9 + hash(j + 4 + i) * 18, 1, 1, '#ffd23f');
    });
    labels.push(() => {
      const label = p.id === S.you ? `${p.name} ${Math.round(disp.get(p.id))}M` : p.name;
      const lx = clamp(x, textWidth(label) / 2 + 1, W - textWidth(label) / 2 - 1);
      drawTextC(label, lx, y - 15 - (W < 300 && i % 2 ? 7 : 0), p.id === S.you ? '#ffffff' : p.color);
      if (p.q && p.id !== S.you && p.q.text && !p.q.locked && Math.sin(t * 10) > 0) drawTextC('!', x + 16, y - 4, '#ff9a3c');
    });
  });

  // Darkness closes in with depth; each diver carries a lamp
  const darkness = clamp((cam - 130) / 320, 0, 0.62);
  if (darkness > 0.01) {
    dctx.globalCompositeOperation = 'source-over';
    dctx.clearRect(0, 0, W, H);
    dctx.fillStyle = `rgba(1,3,12,${darkness})`;
    dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'destination-out';
    S.players.forEach((p, i) => {
      const x = xOf(i), y = yOf(disp.get(p.id));
      for (const [r, a] of [[46, 0.35], [32, 0.5], [20, 1]]) {
        dctx.fillStyle = `rgba(0,0,0,${a})`;
        dctx.beginPath();
        dctx.ellipse(x + 8, y, r * 1.25, r, 0, 0, Math.PI * 2);
        dctx.fill();
      }
    });
    ctx.drawImage(dark, 0, 0, W, H);
  }
  for (const g of glow) g();
  for (const l of labels) l();

  // Floating score text
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    const age = (tms - f.born) / 1400;
    const idx = S.players.findIndex((p) => p.id === f.pid);
    if (age > 1 || idx < 0) { floaters.splice(i, 1); continue; }
    const fx = clamp(xOf(idx), textWidth(f.text) / 2 + 2, W - textWidth(f.text) / 2 - 2);
    drawTextC(f.text, fx, clamp(yOf(disp.get(f.pid)), 30, H) - 26 - Math.round(age * 18), f.color);
  }

  // Zone changes and discoveries
  if (mine) {
    const zone = zoneName(mine.depth);
    if (zone !== lastZone) {
      if (lastZone) banner = { text: zone, sub: 'NOW ENTERING', born: tms }, beep(392, 0.15);
      lastZone = zone;
    }
    for (const [d, name] of LANDMARKS) {
      if (mine.depth >= d - 6 && !found.has(name)) {
        found.add(name);
        banner = { text: name, sub: `DISCOVERY ${found.size} OF ${LANDMARKS.length}`, born: tms };
        beep(784, 0.08);
        setTimeout(() => beep(1047, 0.14), 90);
      }
    }
  }
  if (banner) {
    const age = (tms - banner.born) / 1000;
    if (age > 3) banner = null;
    else if (age < 2.6 || Math.sin(age * 40) > 0) {
      const scale = textWidth(banner.text, 2) < W - 12 ? 2 : 1;
      const by = Math.max(30, DY - 46);
      drawTextC(banner.sub, W / 2, by - 9, '#bcd9f5');
      drawTextC(banner.text, W / 2, by, '#ffd23f', scale);
    }
  }

  // HUD and timers (cheap DOM writes each frame)
  const now = serverNow();
  if (mine) {
    $('hudDepth').textContent = `${mine.depth} m`;
    $('hudZone').textContent = `${zoneName(mine.depth)} · ★${found.size}/${LANDMARKS.length}`;
  }
  const left = Math.max(0, Math.ceil((S.endAt - now) / 1000));
  $('hudTime').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  $('hudTime').style.color = left <= 10 ? 'var(--bad)' : '';
  for (const p of S.players) {
    if (!p.q) continue;
    const total = p.q.expireAt - p.q.bornAt;
    const pct = (v) => `${clamp((v / total) * 100, 0, 100)}%`;
    for (const bar of document.querySelectorAll(`[data-timer="${p.id}"]`)) bar.style.width = pct(p.q.expireAt - now);
    for (const mark of document.querySelectorAll(`[data-mark="${p.id}"]`)) {
      mark.hidden = S.players.length < 2;
      mark.style.left = pct(p.q.expireAt - p.q.stealAt);
    }
  }
}
requestAnimationFrame(draw);
