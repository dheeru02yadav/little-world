// All learning content is data: ids here, words in src/i18n/locales/*.json.
export type WorldId = 'alphabet' | 'numbers' | 'animals' | 'food' | 'colors' | 'shapes';
export type ColorId = 'red' | 'blue' | 'yellow' | 'green' | 'orange' | 'purple' | 'pink' | 'brown' | 'black' | 'white';
export type ShapeId = 'circle' | 'square' | 'triangle' | 'rectangle' | 'oval' | 'star' | 'heart' | 'diamond';
export type Habitat = 'farm' | 'home' | 'forest' | 'grassland' | 'water' | 'ice';
export type Group = 'mammals' | 'birds' | 'fish' | 'reptiles' | 'amphibians' | 'insects';

export const img = (id: string) => `${import.meta.env.BASE_URL}assets/${id}.webp`;

export interface Animal { id: string; habitat: Habitat; group: Group; farm: boolean; color: ColorId; clearSound: boolean }
export const ANIMALS: Animal[] = [
  { id: 'dog', habitat: 'home', group: 'mammals', farm: true, color: 'brown', clearSound: true },
  { id: 'cat', habitat: 'home', group: 'mammals', farm: true, color: 'orange', clearSound: true },
  { id: 'rabbit', habitat: 'home', group: 'mammals', farm: true, color: 'white', clearSound: false },
  { id: 'cow', habitat: 'farm', group: 'mammals', farm: true, color: 'white', clearSound: true },
  { id: 'horse', habitat: 'farm', group: 'mammals', farm: true, color: 'brown', clearSound: true },
  { id: 'sheep', habitat: 'farm', group: 'mammals', farm: true, color: 'white', clearSound: true },
  { id: 'pig', habitat: 'farm', group: 'mammals', farm: true, color: 'pink', clearSound: true },
  { id: 'hen', habitat: 'farm', group: 'birds', farm: true, color: 'white', clearSound: true },
  { id: 'duck', habitat: 'farm', group: 'birds', farm: true, color: 'yellow', clearSound: true },
  { id: 'lion', habitat: 'grassland', group: 'mammals', farm: false, color: 'orange', clearSound: true },
  { id: 'elephant', habitat: 'grassland', group: 'mammals', farm: false, color: 'black', clearSound: false },
  { id: 'zebra', habitat: 'grassland', group: 'mammals', farm: false, color: 'black', clearSound: false },
  { id: 'giraffe', habitat: 'grassland', group: 'mammals', farm: false, color: 'yellow', clearSound: false },
  { id: 'monkey', habitat: 'forest', group: 'mammals', farm: false, color: 'brown', clearSound: true },
  { id: 'tiger', habitat: 'forest', group: 'mammals', farm: false, color: 'orange', clearSound: false },
  { id: 'bear', habitat: 'forest', group: 'mammals', farm: false, color: 'brown', clearSound: false },
  { id: 'owl', habitat: 'forest', group: 'birds', farm: false, color: 'brown', clearSound: true },
  { id: 'parrot', habitat: 'forest', group: 'birds', farm: false, color: 'red', clearSound: false },
  { id: 'butterfly', habitat: 'forest', group: 'insects', farm: false, color: 'pink', clearSound: false },
  { id: 'frog', habitat: 'water', group: 'amphibians', farm: false, color: 'green', clearSound: true },
  { id: 'fish', habitat: 'water', group: 'fish', farm: false, color: 'orange', clearSound: false },
  { id: 'dolphin', habitat: 'water', group: 'mammals', farm: false, color: 'blue', clearSound: false },
  { id: 'turtle', habitat: 'water', group: 'reptiles', farm: false, color: 'green', clearSound: false },
  { id: 'penguin', habitat: 'ice', group: 'birds', farm: false, color: 'black', clearSound: false },
];
export const HABITATS: Habitat[] = ['farm', 'home', 'forest', 'grassland', 'water', 'ice'];
export const HABITAT_LOOK: Record<Habitat, { bg: string; emoji: string }> = {
  farm: { bg: 'linear-gradient(#bfe6a1,#f5d58f)', emoji: '🚜' },
  home: { bg: 'linear-gradient(#ffd9c2,#f8b8a8)', emoji: '🏠' },
  forest: { bg: 'linear-gradient(#a8dca0,#4f9b5e)', emoji: '🌳' },
  grassland: { bg: 'linear-gradient(#ffe9a6,#e9c46a)', emoji: '🌾' },
  water: { bg: 'linear-gradient(#a7e3f5,#4fa9d8)', emoji: '🌊' },
  ice: { bg: 'linear-gradient(#eef8ff,#b8dcf2)', emoji: '❄️' },
};
export const GROUPS: Group[] = ['mammals', 'birds', 'fish', 'reptiles', 'amphibians', 'insects'];

export interface Food { id: string; kind: 'fruit' | 'vegetable'; color: ColorId; sortable: boolean }
export const FOODS: Food[] = [
  { id: 'apple', kind: 'fruit', color: 'red', sortable: true },
  { id: 'banana', kind: 'fruit', color: 'yellow', sortable: true },
  { id: 'orange', kind: 'fruit', color: 'orange', sortable: true },
  { id: 'grapes', kind: 'fruit', color: 'purple', sortable: true },
  { id: 'strawberry', kind: 'fruit', color: 'red', sortable: true },
  { id: 'watermelon', kind: 'fruit', color: 'red', sortable: true },
  { id: 'mango', kind: 'fruit', color: 'yellow', sortable: true },
  { id: 'carrot', kind: 'vegetable', color: 'orange', sortable: true },
  { id: 'broccoli', kind: 'vegetable', color: 'green', sortable: true },
  { id: 'tomato', kind: 'vegetable', color: 'red', sortable: false },
  { id: 'corn', kind: 'vegetable', color: 'yellow', sortable: true },
  { id: 'potato', kind: 'vegetable', color: 'brown', sortable: true },
  { id: 'peas', kind: 'vegetable', color: 'green', sortable: true },
  { id: 'eggplant', kind: 'vegetable', color: 'purple', sortable: true },
  { id: 'pumpkin', kind: 'vegetable', color: 'orange', sortable: true },
  { id: 'cucumber', kind: 'vegetable', color: 'green', sortable: true },
];

/** where each item id's picture lives */
export const PICTURE: Record<string, string> = {
  ...Object.fromEntries(ANIMALS.map((a) => [a.id, `animals/${a.id}`])),
  ...Object.fromEntries(FOODS.map((f) => [f.id, `food/${f.id}`])),
  ...Object.fromEntries(['ice-cream', 'jellyfish', 'kite', 'nest', 'queen', 'umbrella', 'van', 'xylophone', 'yoyo', 'ball', 'sun', 'house'].map((o) => [o, `alphabet/${o}`])),
  ...Object.fromEntries(['clock', 'gift', 'pizza', 'egg', 'door', 'starfish'].map((o) => [o, `shapes/${o}`])),
};
export const pic = (itemId: string) => img(PICTURE[itemId] ?? itemId);

/** English A–Z with the English example word and the item that pictures it */
export const LETTERS: { letter: string; word: string; item: string }[] = [
  ['A', 'Apple', 'apple'], ['B', 'Ball', 'ball'], ['C', 'Cat', 'cat'], ['D', 'Dog', 'dog'], ['E', 'Elephant', 'elephant'],
  ['F', 'Fish', 'fish'], ['G', 'Grapes', 'grapes'], ['H', 'Horse', 'horse'], ['I', 'Ice cream', 'ice-cream'],
  ['J', 'Jellyfish', 'jellyfish'], ['K', 'Kite', 'kite'], ['L', 'Lion', 'lion'], ['M', 'Monkey', 'monkey'], ['N', 'Nest', 'nest'],
  ['O', 'Orange', 'orange'], ['P', 'Pig', 'pig'], ['Q', 'Queen', 'queen'], ['R', 'Rabbit', 'rabbit'], ['S', 'Sun', 'sun'],
  ['T', 'Tiger', 'tiger'], ['U', 'Umbrella', 'umbrella'], ['V', 'Van', 'van'], ['W', 'Watermelon', 'watermelon'],
  ['X', 'Xylophone', 'xylophone'], ['Y', 'Yo-yo', 'yoyo'], ['Z', 'Zebra', 'zebra'],
].map(([letter, word, item]) => ({ letter, word, item }));

export const COLORS: { id: ColorId; hex: string; items: string[] }[] = [
  { id: 'red', hex: '#ef5350', items: ['apple', 'strawberry', 'tomato', 'watermelon'] },
  { id: 'blue', hex: '#42a5f5', items: ['dolphin'] },
  { id: 'yellow', hex: '#ffd54f', items: ['banana', 'corn', 'duck', 'sun'] },
  { id: 'green', hex: '#66bb6a', items: ['frog', 'broccoli', 'peas', 'cucumber', 'turtle'] },
  { id: 'orange', hex: '#ffa040', items: ['orange', 'carrot', 'pumpkin', 'fish'] },
  { id: 'purple', hex: '#ab7ae0', items: ['grapes', 'eggplant'] },
  { id: 'pink', hex: '#f48fb1', items: ['pig', 'jellyfish'] },
  { id: 'brown', hex: '#a1724e', items: ['bear', 'potato', 'nest', 'horse'] },
  { id: 'black', hex: '#3d3434', items: ['penguin'] },
  { id: 'white', hex: '#ffffff', items: ['sheep', 'egg', 'hen'] },
];
export const colorHex = (id: ColorId) => COLORS.find((c) => c.id === id)!.hex;
export const MIXES: { a: ColorId; b: ColorId; c: ColorId }[] = [
  { a: 'red', b: 'yellow', c: 'orange' },
  { a: 'blue', b: 'yellow', c: 'green' },
  { a: 'red', b: 'blue', c: 'purple' },
  { a: 'red', b: 'white', c: 'pink' },
];

export const SHAPES: { id: ShapeId; sides: number; corners: number; color: string; things: string[] }[] = [
  { id: 'circle', sides: 0, corners: 0, color: '#ff8a80', things: ['clock', 'ball', 'sun', 'orange'] },
  { id: 'square', sides: 4, corners: 4, color: '#8fd3f4', things: ['gift'] },
  { id: 'triangle', sides: 3, corners: 3, color: '#ffcf4a', things: ['pizza'] },
  { id: 'rectangle', sides: 4, corners: 4, color: '#7cc68a', things: ['door'] },
  { id: 'oval', sides: 0, corners: 0, color: '#b48ce8', things: ['egg'] },
  { id: 'star', sides: 10, corners: 10, color: '#ffb74d', things: ['starfish'] },
  { id: 'heart', sides: 0, corners: 0, color: '#f48fb1', things: [] },
  { id: 'diamond', sides: 4, corners: 4, color: '#4dd0e1', things: ['kite'] },
];

export const NUTRITION = ['rainbow', 'energy', 'strong', 'water', 'wash'] as const;
export const NUTRITION_PICS: Record<(typeof NUTRITION)[number], string[]> = {
  rainbow: ['strawberry', 'orange', 'banana', 'broccoli', 'grapes'],
  energy: ['banana', 'apple', 'mango'],
  strong: ['carrot', 'broccoli', 'peas'],
  water: ['watermelon', 'cucumber'],
  wash: [],
};

// ---------- lessons ----------
export type LessonKind =
  | { type: 'letters'; from: number; to: number }
  | { type: 'letterTree' }
  | { type: 'count' }
  | { type: 'tens' }
  | { type: 'add' }
  | { type: 'sub' }
  | { type: 'pattern' }
  | { type: 'animals'; ids: string[] }
  | { type: 'habitats' }
  | { type: 'groups' }
  | { type: 'foods'; kind: 'fruit' | 'vegetable' }
  | { type: 'foodColors' }
  | { type: 'nutrition' }
  | { type: 'colors' }
  | { type: 'colorHunt' }
  | { type: 'mix' }
  | { type: 'shapes' }
  | { type: 'shapeThings' }
  | { type: 'sides' };

export interface Lesson { id: string; world: WorldId; kind: LessonKind }

export interface World {
  id: WorldId;
  bg: string;
  color: string;       // main accent
  dark: string;
  soft: string;        // pale tint
  hero: string;        // featured picture
  lessons: Lesson[];
}

const L = (world: WorldId, id: string, kind: LessonKind): Lesson => ({ id, world, kind });

export const WORLDS: World[] = [
  {
    id: 'alphabet', bg: 'backgrounds/alphabet-forest', color: '#7cc68a', dark: '#4f9b5e', soft: '#e3f5df', hero: 'animals/bear',
    lessons: [
      L('alphabet', 'alpha-1', { type: 'letters', from: 0, to: 9 }),
      L('alphabet', 'alpha-2', { type: 'letters', from: 9, to: 18 }),
      L('alphabet', 'alpha-3', { type: 'letters', from: 18, to: 26 }),
      L('alphabet', 'alpha-4', { type: 'letterTree' }),
    ],
  },
  {
    id: 'numbers', bg: 'backgrounds/number-island', color: '#3fb0c0', dark: '#2a8794', soft: '#dcf3f6', hero: 'animals/dolphin',
    lessons: [
      L('numbers', 'num-1', { type: 'count' }),
      L('numbers', 'num-2', { type: 'tens' }),
      L('numbers', 'num-3', { type: 'add' }),
      L('numbers', 'num-4', { type: 'sub' }),
      L('numbers', 'num-5', { type: 'pattern' }),
    ],
  },
  {
    id: 'animals', bg: 'backgrounds/animal-kingdom', color: '#ffb74d', dark: '#d98a1f', soft: '#fff0d9', hero: 'animals/lion',
    lessons: [
      L('animals', 'ani-1', { type: 'animals', ids: ['dog', 'cat', 'cow', 'horse', 'sheep', 'pig', 'hen', 'duck', 'rabbit'] }),
      L('animals', 'ani-2', { type: 'animals', ids: ['lion', 'elephant', 'tiger', 'monkey', 'bear', 'zebra', 'giraffe', 'owl', 'frog', 'dolphin', 'penguin', 'parrot'] }),
      L('animals', 'ani-3', { type: 'habitats' }),
      L('animals', 'ani-4', { type: 'groups' }),
    ],
  },
  {
    id: 'food', bg: 'backgrounds/food-garden', color: '#ff8a80', dark: '#d9625a', soft: '#ffe5e2', hero: 'food/strawberry',
    lessons: [
      L('food', 'food-1', { type: 'foods', kind: 'fruit' }),
      L('food', 'food-2', { type: 'foods', kind: 'vegetable' }),
      L('food', 'food-3', { type: 'foodColors' }),
      L('food', 'food-4', { type: 'nutrition' }),
    ],
  },
  {
    id: 'colors', bg: 'backgrounds/color-town', color: '#b48ce8', dark: '#8a63c4', soft: '#efe4fb', hero: 'animals/parrot',
    lessons: [
      L('colors', 'col-1', { type: 'colors' }),
      L('colors', 'col-2', { type: 'colorHunt' }),
      L('colors', 'col-3', { type: 'mix' }),
    ],
  },
  {
    id: 'shapes', bg: 'backgrounds/shape-playground', color: '#ffcf4a', dark: '#d9a520', soft: '#fff5d1', hero: 'shapes/starfish',
    lessons: [
      L('shapes', 'shp-1', { type: 'shapes' }),
      L('shapes', 'shp-2', { type: 'shapeThings' }),
      L('shapes', 'shp-3', { type: 'sides' }),
    ],
  },
];
export const worldById = (id: string) => WORLDS.find((w) => w.id === id)!;
export const lessonById = (id: string) => WORLDS.flatMap((w) => w.lessons).find((l) => l.id === id);

export const STICKERS = [...ANIMALS.map((a) => a.id), ...FOODS.map((f) => f.id)];

export const COSTUMES: { id: string; stars: number }[] = [
  { id: 'party', stars: 5 },
  { id: 'glasses', stars: 12 },
  { id: 'bow', stars: 20 },
  { id: 'scarf', stars: 30 },
  { id: 'cap', stars: 42 },
  { id: 'crown', stars: 56 },
  { id: 'cape', stars: 72 },
];

export const GAMES = ['memory', 'sounds', 'letters', 'apples', 'sort', 'balloons', 'shapes', 'puzzle'] as const;
export type GameId = (typeof GAMES)[number];
export const GAME_LOOK: Record<GameId, { pic: string; color: string; world: WorldId }> = {
  memory: { pic: 'animals/cat', color: '#b48ce8', world: 'animals' },
  sounds: { pic: 'animals/cow', color: '#ffb74d', world: 'animals' },
  letters: { pic: 'alphabet/kite', color: '#7cc68a', world: 'alphabet' },
  apples: { pic: 'food/apple', color: '#3fb0c0', world: 'numbers' },
  sort: { pic: 'food/carrot', color: '#ff8a80', world: 'food' },
  balloons: { pic: 'alphabet/umbrella', color: '#f48fb1', world: 'colors' },
  shapes: { pic: 'shapes/gift', color: '#ffcf4a', world: 'shapes' },
  puzzle: { pic: 'animals/lion', color: '#8fd3f4', world: 'animals' },
};

export const shuffle = <T,>(a: readonly T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const sample = <T,>(a: readonly T[], n: number) => shuffle(a).slice(0, n);
export const rand = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
