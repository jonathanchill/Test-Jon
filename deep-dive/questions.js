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

export const PACKS = ['mixed', 'maths', 'trivia', ...(hasFrench ? ['french'] : [])];

/**
 * @param pack  one of PACKS
 * @param level difficulty, rises with depth (only maths scales)
 * @param used  per-room Set, so trivia does not repeat until the bank runs out
 */
export function makeQuestion(pack, level, used) {
  if (pack === 'french' && hasFrench) return french();
  if (pack === 'maths') return maths(level);
  if (pack === 'trivia') return trivia(used);
  return Math.random() < 0.55 ? maths(level) : trivia(used);
}
