// Reusable quiz engine: typed questions generated per world at difficulty level 1-3.
import type { WorldId, ColorId, ShapeId, Habitat } from './data';
import { LETTERS, ANIMALS, FOODS, COLORS, MIXES, SHAPES, HABITATS, sample, shuffle, rand } from './data';

/** a translatable value: plain text/number, or {k: 'translation.key'} resolved at render time */
export type Val = string | number | { k: string };
export interface Txt { key: string; vars?: Record<string, Val> }

export type Choice =
  | { id: string; kind: 'pic'; item: string }
  | { id: string; kind: 'letter'; letter: string }
  | { id: string; kind: 'number'; n: number }
  | { id: string; kind: 'color'; color: ColorId }
  | { id: string; kind: 'shape'; shape: ShapeId }
  | { id: string; kind: 'habitat'; habitat: Habitat }
  | { id: string; kind: 'text'; text: Txt };

export type Visual =
  | { type: 'pic'; item: string }
  | { type: 'letter'; letter: string }
  | { type: 'count'; item: string; n: number }
  | { type: 'math'; a: number; b: number; op: '+' | '-'; item: string }
  | { type: 'seq'; seq: number[] }
  | { type: 'shape'; shape: ShapeId; outline?: boolean }
  | { type: 'mix'; a: ColorId; b: ColorId }
  | { type: 'listen' };

export interface Hint { text: Txt; pic?: string; color?: ColorId; removeOne?: boolean }

export interface Question {
  uid: string;
  kind: 'choice' | 'match';
  prompt: Txt;
  /** extra words to speak after the prompt (e.g. the word in "listen and choose"), in voice language or English */
  say?: { text: Val; lang?: 'en' }[];
  visual?: Visual;
  choices: Choice[];
  answer: string;
  hints: Hint[];
  /** for match questions: pairs of left id -> right id */
  pairs?: { left: Choice; right: Choice }[];
  level: number;
}

const k = (key: string): Val => ({ k: key });
const nm = (item: string) => k(`items.${item}.name`);
let seq = 0;
const uid = () => `q${++seq}`;
const picChoices = (items: string[]) => items.map((item) => ({ id: item, kind: 'pic' as const, item }));
const count = (level: number) => (level === 1 ? 3 : 4);

/** pick n distractors from pool that are not the answer */
const others = <T,>(pool: readonly T[], ans: T, n: number) => sample(pool.filter((x) => x !== ans), n);

function numberChoices(ans: number, n: number, lo = 0, hi = 100): Choice[] {
  const set = new Set([ans]);
  let guard = 0;
  while (set.size < n && guard++ < 100) {
    const d = ans + rand(-3, 3);
    if (d >= lo && d <= hi && d !== ans) set.add(d);
  }
  while (set.size < n) set.add(set.size + ans + 1);
  return shuffle([...set]).map((x) => ({ id: String(x), kind: 'number', n: x }));
}

// ---------------------------------------------------------------- alphabet
function alphabet(level: number, canSpeak: boolean): Question {
  const L = LETTERS[rand(0, 25)];
  const letters = LETTERS.map((x) => x.letter);
  const opts = (n: number) => shuffle([L.letter, ...others(letters, L.letter, n - 1)]).map((l) => ({ id: l, kind: 'letter' as const, letter: l }));
  const letterHints: Hint[] = [{ text: { key: 'hints.letterIsFor', vars: { letter: L.letter, word: L.word } }, pic: L.item }, { text: { key: 'hints.removeOne' }, removeOne: true }];
  const r = level === 1 ? rand(0, 1) : level === 2 ? rand(1, 2) : rand(2, 3);
  if (r === 0) return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.findLetter', vars: { letter: L.letter } }, choices: opts(count(level)), answer: L.letter, hints: letterHints };
  if (r === 1) {
    const pool = LETTERS.filter((x) => x.letter !== L.letter).map((x) => x.item);
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.wordFor', vars: { letter: L.letter } }, choices: picChoices(shuffle([L.item, ...sample(pool, count(level) - 1)])), answer: L.item,
      hints: [{ text: { key: 'hints.sayWord', vars: { word: L.word } } }, { text: { key: 'hints.removeOne' }, removeOne: true }] };
  }
  if (r === 3 && canSpeak)
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.listenChoose' }, say: [{ text: L.letter, lang: 'en' }], visual: { type: 'listen' }, choices: opts(4), answer: L.letter, hints: [{ text: { key: 'hints.listenAgain' } }, ...letterHints] };
  return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.startsWith', vars: { word: L.word } }, visual: { type: 'pic', item: L.item }, choices: opts(count(level)), answer: L.letter,
    hints: [{ text: { key: 'hints.sayWord', vars: { word: L.word } } }, { text: { key: 'hints.removeOne' }, removeOne: true }] };
}

// ---------------------------------------------------------------- numbers
const COUNTABLES = ['apple', 'duck', 'fish', 'strawberry', 'starfish', 'butterfly', 'orange', 'ball'];
function numbers(level: number): Question {
  const remove: Hint = { text: { key: 'hints.removeOne' }, removeOne: true };
  const r = level === 1 ? rand(0, 1) : level === 2 ? rand(0, 2) : rand(1, 4);
  if (r === 0) {
    const n = level === 1 ? rand(1, 5) : rand(4, 10);
    const item = COUNTABLES[rand(0, COUNTABLES.length - 1)];
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.count' }, visual: { type: 'count', item, n }, choices: numberChoices(n, count(level), 1, 12), answer: String(n),
      hints: [{ text: { key: 'hints.countTouch' } }, { text: { key: 'hints.countAgain' } }, remove] };
  }
  if (r === 1) {
    const n = level === 1 ? rand(1, 10) : level === 2 ? rand(10, 20) : rand(20, 100);
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.findNumber', vars: { n } }, choices: numberChoices(n, count(level), 0, 100), answer: String(n),
      hints: [{ text: { key: 'hints.numberLook', vars: { n } } }, remove] };
  }
  if (r === 2 || (r === 3 && level < 3)) {
    const a = rand(1, level === 2 ? 3 : 5), b = rand(1, level === 2 ? 2 : 5);
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.add', vars: { a, b } }, visual: { type: 'math', a, b, op: '+', item: 'apple' }, choices: numberChoices(a + b, count(level), 0, 20), answer: String(a + b),
      hints: [{ text: { key: 'hints.add' } }, remove] };
  }
  if (r === 3) {
    const a = rand(3, 9), b = rand(1, a - 1);
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.sub', vars: { a, b } }, visual: { type: 'math', a, b, op: '-', item: 'strawberry' }, choices: numberChoices(a - b, 4, 0, 20), answer: String(a - b),
      hints: [{ text: { key: 'hints.sub', vars: { a, b } } }, remove] };
  }
  const step = [1, 2, 5, 10][rand(0, 3)], start = step * rand(0, 3) + (step === 1 ? rand(1, 5) : 0);
  const s = Array.from({ length: 5 }, (_, i) => start + i * step);
  return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.nextNumber' }, visual: { type: 'seq', seq: s }, choices: numberChoices(s[4], 4, 0, 120), answer: String(s[4]),
    hints: [{ text: { key: 'hints.pattern' } }, { text: { key: 'hints.patternStep', vars: { n: step } } }, remove] };
}

// ---------------------------------------------------------------- animals
function animals(level: number, canSpeak: boolean): Question {
  const pool = level === 1 ? ANIMALS.filter((a) => a.farm || ['lion', 'elephant', 'monkey', 'fish'].includes(a.id)) : ANIMALS;
  const A = pool[rand(0, pool.length - 1)];
  const itemHints = (id: string): Hint[] => [{ text: { key: `items.${id}.hint1` } }, { text: { key: `items.${id}.hint2` } }, { text: { key: 'hints.removeOne' }, removeOne: true }];
  const r = level === 1 ? rand(0, 1) : level === 2 ? rand(1, 3) : rand(2, 5);
  if (r === 1) {
    const S = ANIMALS.filter((a) => a.clearSound)[rand(0, ANIMALS.filter((a) => a.clearSound).length - 1)];
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.whoSays', vars: { sound: k(`items.${S.id}.sound`) } }, choices: picChoices(shuffle([S.id, ...others(ANIMALS.map((a) => a.id), S.id, count(level) - 1)])), answer: S.id, hints: itemHints(S.id) };
  }
  if (r === 2) {
    const wrong = sample(HABITATS.filter((h) => h !== A.habitat), count(level) - 1);
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.habitat', vars: { name: nm(A.id) } }, visual: { type: 'pic', item: A.id },
      choices: shuffle([A.habitat, ...wrong]).map((h) => ({ id: h, kind: 'habitat' as const, habitat: h })), answer: A.habitat,
      hints: [{ text: { key: 'hints.habitat' } }, { text: { key: `items.${A.id}.fact` } }, { text: { key: 'hints.removeOne' }, removeOne: true }] };
  }
  if (r === 3) {
    const grp = (['birds', 'mammals', 'insects', 'fish'] as const)[rand(0, level === 2 ? 1 : 3)];
    const key = { birds: 'q.isBird', mammals: 'q.isMammal', insects: 'q.isInsect', fish: 'q.isFish' }[grp];
    const yes = sample(ANIMALS.filter((a) => (grp === 'fish' ? a.habitat === 'water' && a.group === 'fish' : a.group === grp)), 1)[0];
    const no = sample(ANIMALS.filter((a) => a.group !== grp && !(grp === 'fish' && a.habitat === 'water')), count(level) - 1);
    return { uid: uid(), kind: 'choice', level, prompt: { key }, choices: picChoices(shuffle([yes.id, ...no.map((a) => a.id)])), answer: yes.id,
      hints: [{ text: { key: 'hints.group' } }, { text: { key: `groups.${grp}.desc` } }, { text: { key: 'hints.removeOne' }, removeOne: true }] };
  }
  if (r === 4) {
    const habs = sample(['farm', 'water', 'grassland', 'forest', 'ice'] as const, 3);
    const pairs = habs.map((h) => { const a = sample(ANIMALS.filter((x) => x.habitat === h), 1)[0]; return { left: { id: a.id, kind: 'pic' as const, item: a.id }, right: { id: h, kind: 'habitat' as const, habitat: h } }; });
    return { uid: uid(), kind: 'match', level, prompt: { key: 'q.matchHomes' }, choices: [], answer: '', pairs, hints: [{ text: { key: 'hints.habitat' } }] };
  }
  if (r === 5 && canSpeak)
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.listenChoose' }, say: [{ text: nm(A.id) }], visual: { type: 'listen' }, choices: picChoices(shuffle([A.id, ...others(ANIMALS.map((a) => a.id), A.id, 3)])), answer: A.id, hints: [{ text: { key: 'hints.listenAgain' } }, ...itemHints(A.id)] };
  return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.whereIs', vars: { name: nm(A.id) } }, choices: picChoices(shuffle([A.id, ...others(pool.map((a) => a.id), A.id, count(level) - 1)])), answer: A.id, hints: itemHints(A.id) };
}

// ---------------------------------------------------------------- food
function food(level: number, canSpeak: boolean): Question {
  const F = FOODS[rand(0, FOODS.length - 1)];
  const ids = FOODS.map((f) => f.id);
  const itemHints = (id: string): Hint[] => [{ text: { key: `items.${id}.hint1` } }, { text: { key: `items.${id}.hint2` } }, { text: { key: 'hints.removeOne' }, removeOne: true }];
  const fv: Hint[] = [{ text: { key: 'hints.fruitVeg' } }, { text: { key: 'hints.removeOne' }, removeOne: true }];
  const r = level === 1 ? rand(0, 1) : level === 2 ? rand(1, 3) : rand(1, 4);
  if (r === 1) {
    const kind = Math.random() < 0.5 ? 'fruit' : 'vegetable';
    const yes = sample(FOODS.filter((f) => f.kind === kind && f.sortable), 1)[0];
    const no = sample(FOODS.filter((f) => f.kind !== kind && f.sortable), count(level) - 1);
    return { uid: uid(), kind: 'choice', level, prompt: { key: kind === 'fruit' ? 'q.whichFruit' : 'q.whichVeg' }, choices: picChoices(shuffle([yes.id, ...no.map((f) => f.id)])), answer: yes.id, hints: fv };
  }
  if (r === 2) {
    const S = sample(FOODS.filter((f) => f.sortable), 1)[0];
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.fruitOrVeg' }, visual: { type: 'pic', item: S.id },
      choices: [{ id: 'fruit', kind: 'text', text: { key: 'ui.fruit' } }, { id: 'vegetable', kind: 'text', text: { key: 'ui.vegetable' } }], answer: S.kind, hints: [{ text: { key: 'hints.fruitVeg' } }, { text: { key: `items.${S.id}.fact` } }] };
  }
  if (r === 3) {
    const wrong = sample(COLORS.map((c) => c.id).filter((c) => c !== F.color && c !== 'white' && c !== 'black'), count(level) - 1);
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.foodColor', vars: { name: nm(F.id) } }, visual: { type: 'pic', item: F.id }, choices: shuffle([F.color, ...wrong]).map((c) => ({ id: c, kind: 'color' as const, color: c })), answer: F.color,
      hints: [{ text: { key: 'hints.colorThink', vars: { color: k(`colors.${F.color}`) } }, color: F.color, removeOne: false }, { text: { key: 'hints.removeOne' }, removeOne: true }] };
  }
  if (r === 4 && canSpeak)
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.listenChoose' }, say: [{ text: nm(F.id) }], visual: { type: 'listen' }, choices: picChoices(shuffle([F.id, ...others(ids, F.id, 3)])), answer: F.id, hints: [{ text: { key: 'hints.listenAgain' } }, ...itemHints(F.id)] };
  return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.whereIs', vars: { name: nm(F.id) } }, choices: picChoices(shuffle([F.id, ...others(ids, F.id, count(level) - 1)])), answer: F.id, hints: itemHints(F.id) };
}

// ---------------------------------------------------------------- colors
function colors(level: number): Question {
  const basic: ColorId[] = level === 1 ? ['red', 'blue', 'yellow', 'green'] : COLORS.map((c) => c.id).filter((c) => c !== 'white' && c !== 'black');
  const C = COLORS.find((c) => c.id === basic[rand(0, basic.length - 1)])!;
  const r = level === 1 ? rand(0, 1) : level === 2 ? rand(0, 2) : rand(1, 3);
  const item = C.items[rand(0, C.items.length - 1)];
  const remove: Hint = { text: { key: 'hints.removeOne' }, removeOne: true };
  if (r === 0) {
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.whatColor' }, visual: { type: 'pic', item }, choices: shuffle([C.id, ...others(basic, C.id, count(level) - 1)]).map((c) => ({ id: c, kind: 'color' as const, color: c })), answer: C.id,
      hints: [{ text: { key: 'hints.colorThink', vars: { color: k(`colors.${C.id}`) } }, color: C.id }, remove] };
  }
  if (r === 1 || r === 2) {
    const wrongItems = sample(COLORS.filter((c) => c.id !== C.id).flatMap((c) => c.items.slice(0, 2)), count(level) - 1);
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.colorOf', vars: { color: k(`colors.${C.id}`) } }, choices: picChoices(shuffle([item, ...wrongItems])), answer: item,
      hints: [{ text: { key: 'hints.colorThink', vars: { color: k(`colors.${C.id}`) } }, color: C.id }, remove] };
  }
  const m = MIXES[rand(0, MIXES.length - 1)];
  return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.mix', vars: { a: k(`colors.${m.a}`), b: k(`colors.${m.b}`) } }, visual: { type: 'mix', a: m.a, b: m.b },
    choices: shuffle([m.c, ...others(['orange', 'green', 'purple', 'pink', 'brown'] as ColorId[], m.c, 3)]).map((c) => ({ id: c, kind: 'color' as const, color: c })), answer: m.c,
    hints: [{ text: { key: 'hints.mix' } }, remove] };
}

// ---------------------------------------------------------------- shapes
function shapes(level: number): Question {
  const basic: ShapeId[] = level === 1 ? ['circle', 'square', 'triangle', 'star'] : SHAPES.map((s) => s.id);
  const S = SHAPES.find((s) => s.id === basic[rand(0, basic.length - 1)])!;
  const remove: Hint = { text: { key: 'hints.removeOne' }, removeOne: true };
  const opts = (n: number, ans: ShapeId) => shuffle([ans, ...others(basic, ans, n - 1)]).map((s) => ({ id: s, kind: 'shape' as const, shape: s }));
  const r = level === 1 ? rand(0, 1) : level === 2 ? rand(0, 2) : rand(1, 3);
  if (r === 0) return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.findShape', vars: { shape: k(`shapes.${S.id}.name`) } }, choices: opts(count(level), S.id), answer: S.id, hints: [{ text: { key: `shapes.${S.id}.hint` } }, remove] };
  if (r === 1) {
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.whatShape' }, visual: { type: 'shape', shape: S.id },
      choices: shuffle([S.id, ...others(basic, S.id, count(level) - 1)]).map((s) => ({ id: s, kind: 'text' as const, text: { key: `shapes.${s}.name` } })), answer: S.id, hints: [{ text: { key: `shapes.${S.id}.hint` } }, remove] };
  }
  if (r === 2) {
    const withThings = SHAPES.filter((s) => s.things.length && basic.includes(s.id));
    const T = withThings[rand(0, withThings.length - 1)];
    const thing = T.things[rand(0, T.things.length - 1)];
    return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.shapeOfThing' }, visual: { type: 'pic', item: thing }, choices: opts(count(level), T.id), answer: T.id, hints: [{ text: { key: 'hints.shapeThing' } }, { text: { key: `shapes.${T.id}.hint` } }, remove] };
  }
  const P = SHAPES.filter((s) => ['triangle', 'square', 'rectangle', 'diamond'].includes(s.id))[rand(0, 3)];
  return { uid: uid(), kind: 'choice', level, prompt: { key: 'q.countSides' }, visual: { type: 'shape', shape: P.id }, choices: numberChoices(P.sides, 4, 2, 8), answer: String(P.sides), hints: [{ text: { key: 'hints.sides' } }, { text: { key: `shapes.${P.id}.hint` } }, remove] };
}

export function makeQuestion(world: WorldId, level: number, canSpeak: boolean): Question {
  const lv = Math.max(1, Math.min(3, level));
  switch (world) {
    case 'alphabet': return alphabet(lv, canSpeak);
    case 'numbers': return numbers(lv);
    case 'animals': return animals(lv, canSpeak);
    case 'food': return food(lv, canSpeak);
    case 'colors': return colors(lv);
    case 'shapes': return shapes(lv);
  }
}

/** Generate a question that is not a repeat of a recent prompt/answer */
export function freshQuestion(world: WorldId, level: number, canSpeak: boolean, recent: string[]): Question {
  let q = makeQuestion(world, level, canSpeak);
  for (let i = 0; i < 12 && recent.includes(sig(q)); i++) q = makeQuestion(world, level, canSpeak);
  return q;
}
export const sig = (q: Question) => `${q.prompt.key}|${q.answer}|${q.pairs?.map((p) => p.left.id).join(',') ?? ''}`;
export const TEST_LENGTH = 6;
