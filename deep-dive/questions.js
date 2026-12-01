// Question generation. Every question is { text, choices[4 or fewer], answer (index) }.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[r(0, arr.length - 1)];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = r(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Build a question from a correct answer and wrong answers, shuffling the order. */
function build(text, correct, wrong) {
  const choices = shuffle([correct, ...wrong].map(String));
  return { text, choices, answer: choices.indexOf(String(correct)) };
}

// ---- Maths: ordered easy to hard; depth picks a sliding window ----
const MATHS = [
  () => { const a = r(2, 12), b = r(2, 12); return [`${a} + ${b}`, a + b]; },
  () => { const a = r(8, 20), b = r(2, 8); return [`${a} − ${b}`, a - b]; },
  () => { const a = r(2, 6), b = r(2, 10); return [`${a} × ${b}`, a * b]; },
  () => { const a = r(15, 60), b = r(12, 40); return [`${a} + ${b}`, a + b]; },
  () => { const a = r(40, 99), b = r(11, 39); return [`${a} − ${b}`, a - b]; },
  () => { const a = r(6, 12), b = r(6, 12); return [`${a} × ${b}`, a * b]; },
  () => { const b = r(3, 12), q = r(3, 12); return [`${b * q} ÷ ${b}`, q]; },
  () => { const a = r(12, 30), b = r(3, 9); return [`${a} × ${b}`, a * b]; },
  () => { const a = r(2, 9), b = r(2, 9), c = r(2, 20); return [`${a} × ${b} + ${c}`, a * b + c]; },
  () => { const a = r(11, 20); return [`${a}²`, a * a]; },
  () => { const p = pick([10, 20, 25, 50, 75]), n = r(2, 20) * 20; return [`${p}% of ${n}`, (p * n) / 100]; },
  () => { const a = r(100, 400), b = r(100, 400); return [`${a} + ${b}`, a + b]; },
];

function maths(level) {
  const lo = Math.max(0, Math.min(level * 2 - 2, MATHS.length - 4));
  const hi = Math.min(MATHS.length - 1, level * 2 + 2);
  const [expr, ans] = MATHS[r(lo, hi)]();
  const wrong = new Set();
  const offsets = shuffle([-10, -3, -2, -1, 1, 2, 3, 10]);
  for (const o of offsets) {
    if (wrong.size === 3) break;
    if (ans + o >= 0) wrong.add(ans + o);
  }
  return build(`What is ${expr}?`, ans, [...wrong]);
}

// ---- Trivia: [question, correct, wrong, wrong, wrong] ----
const TRIVIA = [
  ['Which planet is known as the Red Planet?', 'Mars', 'Venus', 'Jupiter', 'Mercury'],
  ['How many legs does a spider have?', '8', '6', '10', '12'],
  ['What is the largest ocean on Earth?', 'Pacific', 'Atlantic', 'Indian', 'Arctic'],
  ['What is the capital of France?', 'Paris', 'Lyon', 'Marseille', 'Nice'],
  ['Which animal is the largest on Earth?', 'Blue whale', 'African elephant', 'Giraffe', 'Great white shark'],
  ['How many continents are there?', '7', '5', '6', '8'],
  ['What gas do plants take in from the air?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'],
  ['How many hearts does an octopus have?', '3', '1', '2', '8'],
  ['What is the capital of Japan?', 'Tokyo', 'Kyoto', 'Osaka', 'Seoul'],
  ['Which is the longest river in Africa?', 'Nile', 'Congo', 'Niger', 'Zambezi'],
  ['What is the chemical symbol for water?', 'H₂O', 'CO₂', 'O₂', 'NaCl'],
  ['How many sides does a hexagon have?', '6', '5', '7', '8'],
  ['Which planet is closest to the Sun?', 'Mercury', 'Venus', 'Earth', 'Mars'],
  ['What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
  ['What is the hardest natural substance?', 'Diamond', 'Gold', 'Iron', 'Quartz'],
  ['Who painted the Mona Lisa?', 'Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Picasso'],
  ['Which is the largest planet in the Solar System?', 'Jupiter', 'Saturn', 'Neptune', 'Earth'],
  ['What is the capital of Canada?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal'],
  ['How many players are on the pitch for one football (soccer) team?', '11', '9', '10', '12'],
  ['Which is the deepest ocean trench?', 'Mariana Trench', 'Tonga Trench', 'Java Trench', 'Puerto Rico Trench'],
  ['What do bees collect from flowers?', 'Nectar', 'Honey', 'Wax', 'Sap'],
  ['Which is the smallest prime number?', '2', '0', '1', '3'],
  ['What is the capital of Italy?', 'Rome', 'Milan', 'Venice', 'Naples'],
  ['What is the freezing point of water in Celsius?', '0', '32', '100', '-10'],
  ['Which sea creature has eight arms?', 'Octopus', 'Squid', 'Starfish', 'Crab'],
  ['What is the tallest mountain above sea level?', 'Everest', 'K2', 'Kilimanjaro', 'Mont Blanc'],
  ['How many minutes are in two hours?', '120', '90', '100', '200'],
  ['Which country is home to the kangaroo?', 'Australia', 'South Africa', 'Brazil', 'India'],
  ['What is the capital of Spain?', 'Madrid', 'Barcelona', 'Seville', 'Lisbon'],
  ['Which metal is liquid at room temperature?', 'Mercury', 'Lead', 'Tin', 'Silver'],
  ['How many strings does a standard guitar have?', '6', '4', '5', '7'],
  ['What is the largest desert in the world?', 'Antarctica', 'Sahara', 'Gobi', 'Kalahari'],
  ['Which organ pumps blood around the body?', 'Heart', 'Lungs', 'Liver', 'Kidneys'],
  ['What is the capital of Egypt?', 'Cairo', 'Alexandria', 'Luxor', 'Giza'],
  ['How many bones are in the adult human body?', '206', '186', '226', '306'],
  ['What is the main ingredient in guacamole?', 'Avocado', 'Tomato', 'Pea', 'Lime'],
  ['Which fish is known for its glowing lure in the deep sea?', 'Anglerfish', 'Swordfish', 'Clownfish', 'Tuna'],
  ['What is the square root of 144?', '12', '11', '13', '14'],
  ['Which language has the most native speakers?', 'Mandarin Chinese', 'English', 'Spanish', 'Hindi'],
  ['What is the capital of Germany?', 'Berlin', 'Munich', 'Hamburg', 'Frankfurt'],
  ['Roughly how much of Earth\'s surface is covered by water?', '71%', '51%', '61%', '91%'],
  ['What colour do you get by mixing blue and yellow?', 'Green', 'Purple', 'Orange', 'Brown'],
  ['Which planet has the most prominent rings?', 'Saturn', 'Jupiter', 'Uranus', 'Mars'],
  ['What is the capital of Brazil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'],
  ['How many days are in a leap year?', '366', '364', '365', '367'],
  ['A group of fish swimming together is called a…', 'School', 'Herd', 'Flock', 'Pack'],
];

function trivia(used) {
  let fresh = TRIVIA.map((_, i) => i).filter((i) => !used.has('t' + i));
  if (!fresh.length) {
    for (const k of [...used]) if (k.startsWith('t')) used.delete(k);
    fresh = TRIVIA.map((_, i) => i);
  }
  const i = pick(fresh);
  used.add('t' + i);
  const [q, correct, ...wrong] = TRIVIA[i];
  return build(q, correct, wrong);
}

// ---- French pack: built from the flashcards of the French practice app in this repo ----
function loadFrench() {
  const dir = path.join(here, '..', 'content', 'units');
  const units = [];
  try {
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.json')) continue;
      const u = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      const cards = (u.items || []).filter(
        (i) => i.type === 'flashcard' && i.fr && i.en && i.register !== 'vulgar' && i.fr.length <= 60,
      );
      if (cards.length >= 4) units.push(cards);
    }
  } catch {
    /* content folder not present: the pack is simply unavailable */
  }
  return units;
}
const FRENCH = loadFrench();
export const hasFrench = FRENCH.length > 0;

function french() {
  const unit = pick(FRENCH);
  const card = pick(unit);
  const wrong = new Set();
  for (let tries = 0; wrong.size < 3 && tries < 50; tries++) {
    const other = pick(unit);
    if (other.fr !== card.fr && other.en !== card.en) wrong.add(other.fr);
  }
  return build(`In French: “${card.en}”`, card.fr, [...wrong]);
}

export const PACKS = ['rarity', 'mixed', 'maths', 'trivia', ...(hasFrench ? ['french'] : [])];

/**
 * @param pack  one of PACKS
 * @param level difficulty, rises with depth (only maths scales)
 * @param used  per-room Set, so trivia does not repeat until the bank runs out
 */
export function makeQuestion(pack, level, used) {
  if (pack === 'rarity') return rarity(used);
  if (pack === 'french' && hasFrench) return french();
  if (pack === 'maths') return maths(level);
  if (pack === 'trivia') return trivia(used);
  return Math.random() < 0.55 ? maths(level) : trivia(used);
}

// ---- Rare answers: open prompts where any listed answer counts and rarer answers dive deeper ----
// Each row: prompt, then 'Answer:seed|alias|alias'. The seed is our starting guess at how many
// players in a hundred would say it; every accepted answer in a real game adds one to its count,
// so rarity drifts towards what players actually say. Crowd counts are saved in data/rarity.json.
const RARITY_BANK = [
  ['Name a planet in our Solar System', 'Mars:30', 'Earth:22', 'Jupiter:18', 'Saturn:14', 'Venus:9', 'Mercury:6', 'Neptune:5', 'Uranus:4'],
  ['Name a colour of the rainbow', 'Red:30', 'Blue:22', 'Green:14', 'Yellow:12', 'Orange:9', 'Violet:5|purple', 'Indigo:4'],
  ['Name a capital city in Europe', 'Paris:30', 'London:28', 'Rome:18', 'Berlin:16', 'Madrid:14', 'Amsterdam:8', 'Lisbon:6', 'Vienna:6', 'Athens:6', 'Dublin:6', 'Brussels:5', 'Oslo:4', 'Stockholm:4', 'Prague:4', 'Moscow:4', 'Copenhagen:3', 'Warsaw:3', 'Budapest:3', 'Helsinki:2', 'Reykjavik:2', 'Kyiv:2|kiev', 'Bern:1|berne', 'Zagreb:1', 'Bucharest:1', 'Sofia:1', 'Belgrade:1', 'Tallinn:1', 'Riga:1', 'Vilnius:1', 'Valletta:1', 'Luxembourg:1|luxembourg city', 'Bratislava:1', 'Ljubljana:1', 'Minsk:1', 'Monaco:1', 'Tirana:1', 'Sarajevo:1', 'Skopje:1', 'Podgorica:1', 'Chisinau:1', 'Andorra la Vella:1', 'San Marino:1', 'Vaduz:1', 'Nicosia:1'],
  ['Name a chess piece', 'Queen:28', 'King:24', 'Knight:18|horse', 'Pawn:16', 'Rook:10|castle', 'Bishop:9'],
  ['Name an ocean', 'Pacific:34', 'Atlantic:30', 'Indian:14', 'Arctic:12', 'Southern:4|antarctic'],
  ['Name a continent', 'Africa:22', 'Europe:22', 'Asia:20', 'North America:14', 'South America:10', 'Australia:8|oceania|australasia', 'Antarctica:6'],
  ['Name a string instrument', 'Guitar:34', 'Violin:26|fiddle', 'Cello:12', 'Harp:8', 'Double bass:7|bass|bass guitar', 'Ukulele:6', 'Banjo:5', 'Viola:4', 'Mandolin:3', 'Sitar:2', 'Lute:1', 'Zither:1', 'Balalaika:1'],
  ['Name a Shakespeare play', 'Romeo and Juliet:32|romeo & juliet', 'Hamlet:28', 'Macbeth:24', "A Midsummer Night's Dream:9|midsummer nights dream", 'Othello:8', 'King Lear:8', 'The Tempest:6', 'Julius Caesar:5', 'Twelfth Night:4', 'Much Ado About Nothing:4', 'The Merchant of Venice:4', 'The Taming of the Shrew:3', 'As You Like It:2', 'Richard III:2|richard 3|richard the third', 'Henry V:2|henry 5|henry the fifth', 'Antony and Cleopatra:1', "The Winter's Tale:1", 'Coriolanus:1', 'Measure for Measure:1', 'The Comedy of Errors:1', 'Titus Andronicus:1', 'Cymbeline:1', 'Richard II:1|richard 2'],
  ['Name a sign of the zodiac', 'Leo:16', 'Scorpio:12', 'Aries:10', 'Gemini:10', 'Taurus:9', 'Cancer:9', 'Virgo:9', 'Pisces:9', 'Libra:8', 'Capricorn:8', 'Aquarius:8', 'Sagittarius:7'],
  ['Name a noble gas', 'Helium:34', 'Neon:30', 'Argon:14', 'Krypton:10', 'Xenon:8', 'Radon:5', 'Oganesson:1'],
  ['Name a month with 31 days', 'December:22', 'January:20', 'July:14', 'August:14', 'October:12', 'March:10', 'May:10'],
  ['Name a bone in the human body', 'Femur:22|thigh bone', 'Skull:20|cranium', 'Rib:14|ribs', 'Spine:10|vertebra|vertebrae|backbone', 'Tibia:8|shin bone', 'Humerus:8', 'Pelvis:6|hip bone', 'Fibula:5', 'Clavicle:5|collarbone|collar bone', 'Radius:4', 'Ulna:4', 'Patella:4|kneecap|knee cap', 'Jaw:4|mandible|jawbone', 'Scapula:3|shoulder blade', 'Sternum:3|breastbone', 'Coccyx:2|tailbone', 'Sacrum:1', 'Stapes:1|stirrup'],
  ['Name a country in South America', 'Brazil:34', 'Argentina:26', 'Chile:12', 'Peru:12', 'Colombia:12', 'Venezuela:6', 'Ecuador:4', 'Bolivia:4', 'Uruguay:4', 'Paraguay:3', 'Guyana:1', 'Suriname:1'],
  ['Name one of the Great Lakes', 'Superior:28', 'Michigan:26', 'Erie:18', 'Ontario:14', 'Huron:12'],
  ['Name a member of the Beatles', 'John Lennon:32|john|lennon', 'Paul McCartney:30|paul|mccartney', 'Ringo Starr:22|ringo|starr', 'George Harrison:14|george|harrison'],
  ['Name a suit in a deck of cards', 'Hearts:34|heart', 'Spades:28|spade', 'Diamonds:22|diamond', 'Clubs:14|club'],
  ['Name an official language of the United Nations', 'English:34', 'French:20', 'Spanish:20', 'Chinese:10|mandarin', 'Russian:8', 'Arabic:8'],
  ["Name a layer of Earth's atmosphere", 'Stratosphere:30', 'Troposphere:20', 'Mesosphere:10', 'Thermosphere:8', 'Exosphere:6'],
  ['Name a country that borders France', 'Spain:26', 'Germany:24', 'Italy:20', 'Belgium:12', 'Switzerland:12', 'Luxembourg:4', 'Monaco:3', 'Andorra:2', 'Brazil:1', 'Suriname:1', 'Netherlands:1'],
  ['Name one of the five basic tastes', 'Sweet:30', 'Sour:20', 'Salty:20|salt', 'Bitter:18', 'Umami:10|savoury|savory'],
  ['Name an element whose symbol is a single letter', 'Oxygen:28', 'Hydrogen:26', 'Carbon:20', 'Nitrogen:12', 'Potassium:6', 'Sulfur:5|sulphur', 'Fluorine:4', 'Iodine:3', 'Uranium:3', 'Phosphorus:3', 'Boron:3', 'Tungsten:2', 'Vanadium:1', 'Yttrium:1'],
  ['Name a city that has hosted the Summer Olympics', 'London:28', 'Paris:24', 'Tokyo:18', 'Los Angeles:16|la', 'Rio de Janeiro:14|rio', 'Beijing:12', 'Sydney:10', 'Athens:9', 'Barcelona:8', 'Atlanta:5', 'Rome:5', 'Berlin:4', 'Moscow:4', 'Seoul:3', 'Munich:3', 'Montreal:3', 'Mexico City:3', 'Melbourne:2', 'Helsinki:1', 'Amsterdam:1', 'Stockholm:1', 'Antwerp:1', 'St. Louis:1|saint louis'],
  ['Name a Roman numeral letter', 'X:26', 'V:22', 'I:20', 'M:12', 'C:10', 'L:6', 'D:4'],
  ['Name a mammal that lives in the sea', 'Whale:30|blue whale|humpback whale|sperm whale|humpback', 'Dolphin:28', 'Seal:12', 'Orca:8|killer whale', 'Walrus:5', 'Sea lion:4|sealion', 'Manatee:4|sea cow', 'Sea otter:3|otter', 'Narwhal:3', 'Porpoise:2', 'Beluga:2|beluga whale', 'Dugong:1'],
  ['Name a US state', 'California:30', 'Texas:28', 'New York:26', 'Florida:22', 'Hawaii:10', 'Alaska:10', 'Washington:6', 'Nevada:5', 'Colorado:5', 'Arizona:5', 'Ohio:5', 'Illinois:4', 'Georgia:4', 'Michigan:4', 'Oregon:4', 'Utah:3', 'Kansas:3', 'Montana:3', 'Virginia:3', 'Massachusetts:3', 'New Jersey:3', 'Pennsylvania:3', 'Tennessee:3', 'Louisiana:3', 'Kentucky:2', 'Alabama:2', 'Mississippi:2', 'Minnesota:2', 'Wisconsin:2', 'Iowa:2', 'Idaho:2', 'Maine:2', 'Oklahoma:2', 'New Mexico:2', 'North Carolina:2', 'South Carolina:2', 'Wyoming:2', 'Missouri:1', 'Indiana:1', 'Arkansas:1', 'Nebraska:1', 'North Dakota:1', 'South Dakota:1', 'Vermont:1', 'New Hampshire:1', 'Connecticut:1', 'Rhode Island:1', 'Delaware:1', 'Maryland:1', 'West Virginia:1'],
];

/** Lower-case, strip accents, punctuation and a leading article, so "The  Tempest!" matches "tempest". */
export function normalize(text) {
  return String(text ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, 'and').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim().replace(/^(the|a|an|lake) /, '');
}

const DATA_FILE = path.join(here, 'data', 'rarity.json');
let crowd = { picks: {}, suggestions: {} };
try {
  crowd = { ...crowd, ...JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) };
} catch { /* first run: no crowd data yet */ }

const PROMPTS = RARITY_BANK.map(([text, ...rows]) => ({
  text,
  entries: rows.map((row) => {
    const [head, ...aliases] = row.split('|');
    const cut = head.lastIndexOf(':');
    const label = head.slice(0, cut);
    return {
      label,
      norms: [label, ...aliases].map(normalize),
      count: Number(head.slice(cut + 1)) + (crowd.picks[text]?.[label] || 0),
    };
  }),
}));

let saveTimer = null;
function saveCrowd() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    fs.mkdir(path.dirname(DATA_FILE), { recursive: true }, () =>
      fs.writeFile(DATA_FILE, JSON.stringify(crowd, null, 1), () => {}));
  }, 2000);
}

function editDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

const TIERS = [
  { name: 'LEGENDARY', gain: 22 },
  { name: 'RARE', gain: 15 },
  { name: 'UNCOMMON', gain: 10 },
  { name: 'COMMON', gain: 6 },
];

/**
 * Judge a typed answer. Returns null when it is not on the list, otherwise the matched entry with
 * its rarity: pct is the share of all picks, and the tier compares it with the most popular answer.
 * Small typos are forgiven (one slip in 5+ letters, two in 9+) when they point at a single answer.
 */
export function judge(q, text) {
  const n = normalize(text);
  if (!n) return null;
  let entry = q.entries.find((e) => e.norms.includes(n));
  if (!entry && n.length >= 5) {
    const close = q.entries.filter((e) => e.norms.some((m) => Math.abs(m.length - n.length) <= 2 && editDistance(m, n) <= (n.length >= 9 ? 2 : 1)));
    if (close.length === 1) entry = close[0];
  }
  if (!entry) return null;
  const total = q.entries.reduce((s, e) => s + e.count, 0);
  const top = Math.max(...q.entries.map((e) => e.count));
  const ratio = entry.count / top;
  const tier = TIERS[ratio > 0.6 ? 3 : ratio > 0.3 ? 2 : ratio > 0.12 ? 1 : 0];
  return { entry, tier: tier.name, gain: tier.gain, pct: Math.max(1, Math.round((entry.count / total) * 100)) };
}

/** Count an accepted answer towards the crowd totals. */
export function recordPick(q, entry) {
  entry.count++;
  const picks = (crowd.picks[q.text] ??= {});
  picks[entry.label] = (picks[entry.label] || 0) + 1;
  saveCrowd();
}

/** Keep answers that were not on the list, so the host can review data/rarity.json and add the good ones. */
export function recordSuggestion(q, text) {
  const n = normalize(text).slice(0, 40);
  if (n.length < 2) return;
  const s = (crowd.suggestions[q.text] ??= {});
  if (n in s || Object.keys(s).length < 200) s[n] = (s[n] || 0) + 1;
  saveCrowd();
}

/** The rarest listed answer, shown when a question times out. */
export function rarest(q) {
  return q.entries.reduce((a, b) => (b.count < a.count ? b : a)).label;
}

function rarity(used) {
  let fresh = PROMPTS.filter((p) => !used.has('r' + p.text));
  if (!fresh.length) {
    for (const k of [...used]) if (k.startsWith('r')) used.delete(k);
    fresh = PROMPTS;
  }
  const p = pick(fresh);
  used.add('r' + p.text);
  return { kind: 'text', text: p.text, entries: p.entries };
}
