// Eight short learning mini-games. Each receives onWin() and a narrator.
import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Img } from '../components/Img';
import { ShapeSvg } from '../components/ShapeSvg';
import { useI18n } from '../i18n/I18nProvider';
import { ANIMALS, FOODS, LETTERS, COLORS, SHAPES, pic, img, sample, shuffle, rand, colorHex, type ColorId, type ShapeId } from '../content/data';
import { sfx } from '../audio/sfx';
import type { useNarrator } from '../audio/useNarrator';

export interface GameProps { onWin: () => void; n: ReturnType<typeof useNarrator> }
const Prompt = ({ children }: { children: React.ReactNode }) => <p className="font-display font-bold text-2xl sm:text-3xl text-center">{children}</p>;
const Round = ({ i, total }: { i: number; total: number }) => (
  <div className="flex gap-1.5 justify-center">{Array.from({ length: total }, (_, k) => <span key={k} className={`size-3.5 rounded-full border-2 border-ink/30 ${k < i ? 'bg-sun' : 'bg-white'}`} />)}</div>
);

// ---------------------------------------------------------------- Memory Match
export function Memory({ onWin, n }: GameProps) {
  const { v } = useI18n();
  const cards = useMemo(() => shuffle(sample([...ANIMALS.map((a) => a.id), ...FOODS.slice(0, 6).map((f) => f.id)], 6).flatMap((id) => [{ id, k: id + 'a' }, { id, k: id + 'b' }])), []);
  const [open, setOpen] = useState<string[]>([]);
  const [found, setFound] = useState<string[]>([]);
  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open.map((k) => cards.find((c) => c.k === k)!);
    const h = setTimeout(() => {
      if (a.id === b.id) { sfx.correct(); n.say(v.t(`items.${a.id}.name`)); const f = [...found, a.id]; setFound(f); if (f.length === 6) setTimeout(onWin, 600); }
      else sfx.soft();
      setOpen([]);
    }, 750);
    return () => clearTimeout(h);
  }, [open]); // eslint-disable-line
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3 w-full max-w-2xl">
      {cards.map((c) => {
        const up = open.includes(c.k) || found.includes(c.id);
        return (
          <motion.button key={c.k} onClick={() => { if (!up && open.length < 2) { sfx.tap(); setOpen([...open, c.k]); } }} animate={{ rotateY: up ? 0 : 180 }} transition={{ duration: 0.35 }}
            className={`tile aspect-square p-2 ${found.includes(c.id) ? 'bg-leaf/40' : up ? 'bg-white' : 'bg-grape'}`} style={{ transformStyle: 'preserve-3d' }}>
            {up ? <Img src={pic(c.id)} alt="" className="size-full object-contain" /> : <span className="text-4xl text-white font-display font-bold">?</span>}
          </motion.button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- Who makes this sound?
export function Sounds({ onWin, n }: GameProps) {
  const { t, v } = useI18n();
  const rounds = useMemo(() => sample(ANIMALS.filter((a) => a.clearSound), 5).map((a) => ({ a: a.id, opts: shuffle([a.id, ...sample(ANIMALS.filter((x) => x.id !== a.id).map((x) => x.id), 2)]) })), []);
  const [i, setI] = useState(0);
  const [bad, setBad] = useState<string[]>([]);
  const r = rounds[i];
  useEffect(() => { if (r) n.say(v.t(`items.${r.a}.sound`)); }, [i]); // eslint-disable-line
  if (!r) return null;
  return (
    <div className="flex flex-col items-center gap-4">
      <Round i={i} total={5} />
      <button onClick={() => n.say(v.t(`items.${r.a}.sound`))} className="btn3d bg-sun [--btn-shadow:#b88a12] px-6 py-3 font-display font-bold text-3xl">🔊 {t(`items.${r.a}.sound`)}</button>
      <div className="grid grid-cols-3 gap-3 w-full max-w-xl">
        {r.opts.map((o) => (
          <motion.button key={o + i} animate={bad.includes(o) ? { x: [0, -8, 8, 0], opacity: 0.4 } : {}} onClick={() => {
            if (o === r.a) { sfx.correct(); n.say(v.t(`items.${o}.name`)); setBad([]); if (i === 4) setTimeout(onWin, 500); else setTimeout(() => setI(i + 1), 700); }
            else { sfx.soft(); setBad([...bad, o]); }
          }} className="tile bg-white p-2"><Img src={pic(o)} alt={t(`items.${o}.name`)} className="w-full aspect-square object-contain" /></motion.button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Letter Hunt
export function Letters({ onWin, n }: GameProps) {
  const { t } = useI18n();
  const [round, setRound] = useState(0);
  const { target, grid } = useMemo(() => {
    const target = LETTERS[rand(0, 25)].letter;
    const others = LETTERS.map((l) => l.letter).filter((l) => l !== target);
    const g = shuffle([...Array(4).fill(target), ...Array.from({ length: 12 }, () => others[rand(0, others.length - 1)])]);
    return { target, grid: g.map((l, i) => ({ l, i })) };
  }, [round]);
  const [hit, setHit] = useState<number[]>([]);
  useEffect(() => { setHit([]); n.word(target, 'en'); }, [target]); // eslint-disable-line
  return (
    <div className="flex flex-col items-center gap-4">
      <Round i={round} total={3} />
      <Prompt>{t('games.huntLetter', { letter: target })}</Prompt>
      <div className="grid grid-cols-4 gap-2 sm:gap-3" dir="ltr">
        {grid.map(({ l, i }) => {
          const on = hit.includes(i);
          return (
            <motion.button key={round + '-' + i} whileTap={{ scale: 0.85 }} animate={on ? { scale: [1, 1.2, 1], rotate: [0, 10, 0] } : {}} onClick={() => {
              if (on) return;
              if (l === target) { sfx.pop(); const h = [...hit, i]; setHit(h); if (h.length === 4) { sfx.correct(); if (round === 2) setTimeout(onWin, 500); else setTimeout(() => setRound(round + 1), 700); } }
              else { sfx.soft(); n.word(l, 'en'); }
            }} className={`size-16 sm:size-20 rounded-2xl border-3 border-ink/60 font-display font-bold text-4xl shadow-[0_4px_0_rgba(91,58,41,0.5)] ${on ? 'bg-leaf text-white' : 'bg-white'}`}>{l}</motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Count the Apples
export function Apples({ onWin, n }: GameProps) {
  const { t, v } = useI18n();
  const counts = useMemo(() => [rand(2, 4), rand(4, 6), rand(5, 8), rand(7, 10)], []);
  const [i, setI] = useState(0);
  const [bad, setBad] = useState<number[]>([]);
  const c = counts[i];
  const opts = useMemo(() => shuffle([c, c + 1, Math.max(1, c - 1) === c ? c + 2 : Math.max(1, c - 1)]), [c]);
  const spots = useMemo(() => Array.from({ length: c }, (_, k) => ({ x: 22 + ((k * 37) % 56), y: 18 + ((k * 23) % 40) })), [c]);
  useEffect(() => { n.say(v.t('q.count'), { auto: true }); setBad([]); }, [i]); // eslint-disable-line
  return (
    <div className="flex flex-col items-center gap-3">
      <Round i={i} total={4} />
      <div className="relative w-72 sm:w-96 aspect-square">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-1/3 bg-[#a1724e] rounded-t-lg border-3 border-ink/60" />
        <div className="absolute inset-x-2 top-0 h-3/4 rounded-full bg-[#7cc68a] border-4 border-ink/60" />
        {spots.map((s, k) => <Img key={k + '-' + i} src={pic('apple')} alt="" className="absolute size-12 sm:size-16 object-contain" style={{ left: `${s.x}%`, top: `${s.y}%` }} />)}
      </div>
      <Prompt>{t('q.count')}</Prompt>
      <div className="flex gap-3">
        {opts.map((o) => (
          <button key={o} disabled={bad.includes(o)} onClick={() => {
            if (o === c) { sfx.correct(); n.say(String(o)); if (i === 3) setTimeout(onWin, 500); else setTimeout(() => setI(i + 1), 600); } else { sfx.soft(); setBad([...bad, o]); }
          }} className={`btn3d bg-white [--btn-shadow:#c9b49a] size-20 font-display font-bold text-4xl ${bad.includes(o) ? 'opacity-30' : ''}`}>{o}</button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Fruit or Vegetable?
export function Sort({ onWin, n }: GameProps) {
  const { t, v } = useI18n();
  const items = useMemo(() => sample(FOODS.filter((f) => f.sortable), 8), []);
  const [i, setI] = useState(0);
  const [shake, setShake] = useState<string | null>(null);
  const [bins, setBins] = useState<{ fruit: string[]; vegetable: string[] }>({ fruit: [], vegetable: [] });
  const cur = items[i];
  useEffect(() => { if (cur) n.say(v.t(`items.${cur.id}.name`)); }, [i]); // eslint-disable-line
  const drop = (k: 'fruit' | 'vegetable') => {
    if (!cur) return;
    if (cur.kind === k) { sfx.correct(); setBins({ ...bins, [k]: [...bins[k], cur.id] }); if (i === items.length - 1) setTimeout(onWin, 500); setI(i + 1); }
    else { sfx.soft(); setShake(k); n.say(v.t('hints.fruitVeg')); setTimeout(() => setShake(null), 500); }
  };
  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <Round i={i} total={items.length} />
      <AnimatePresence mode="wait">
        {cur && <motion.div key={cur.id} initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }} className="flex flex-col items-center">
          <Img src={pic(cur.id)} alt="" className="size-36 sm:size-44 object-contain anim-float" />
          <span className="font-display font-bold text-2xl">{t(`items.${cur.id}.name`)}</span>
        </motion.div>}
      </AnimatePresence>
      <p className="text-ink-soft font-display">{t('games.putIn')}</p>
      <div className="grid grid-cols-2 gap-4 w-full max-w-xl">
        {(['fruit', 'vegetable'] as const).map((k) => (
          <motion.button key={k} onClick={() => drop(k)} animate={shake === k ? { x: [0, -10, 10, 0] } : {}} className={`tile p-3 min-h-40 flex flex-col items-center gap-2 ${k === 'fruit' ? 'bg-[#ffd6d0]' : 'bg-[#d6f0d0]'}`}>
            <span className="font-display font-bold text-2xl">🧺 {t(k === 'fruit' ? 'ui.fruits' : 'ui.vegetables')}</span>
            <div className="flex flex-wrap justify-center gap-1">{bins[k].map((id) => <Img key={id} src={pic(id)} alt="" className="size-10 object-contain" />)}</div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Color Balloons
export function Balloons({ onWin, n }: GameProps) {
  const { t, v } = useI18n();
  const palette: ColorId[] = ['red', 'blue', 'yellow', 'green', 'purple', 'orange'];
  const target = useMemo(() => palette[rand(0, palette.length - 1)], []); // eslint-disable-line
  const balloons = useMemo(() => shuffle([...Array(5).fill(target), ...Array.from({ length: 9 }, () => sample(palette.filter((p) => p !== target), 1)[0])])
    .map((c, i) => ({ c: c as ColorId, i, x: 4 + ((i * 41) % 86), d: 7 + (i % 5) * 1.3, delay: (i % 7) * 0.8 })), [target]); // eslint-disable-line
  const [popped, setPopped] = useState<number[]>([]);
  const got = popped.filter((i) => balloons[i].c === target).length;
  useEffect(() => { n.say(v.t('games.popColor', { color: v.t(`colors.${target}`) })); }, []); // eslint-disable-line
  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <Prompt><span className="inline-flex items-center gap-2">{t('games.popColor', { color: t(`colors.${target}`) })}<span className="size-8 rounded-full border-3 border-ink/50" style={{ background: colorHex(target) }} /></span></Prompt>
      <Round i={got} total={5} />
      <div className="relative w-full max-w-3xl h-[52vh] rounded-[2rem] bg-gradient-to-b from-[#bfe8fb] to-[#eaf7ff] border-3 border-ink/15 overflow-hidden">
        {balloons.map((b) => !popped.includes(b.i) && (
          <motion.button key={b.i} initial={{ y: '60vh' }} animate={{ y: '-20vh' }} transition={{ duration: b.d, delay: b.delay, repeat: Infinity, ease: 'linear' }}
            onClick={() => {
              if (b.c === target) { sfx.pop(); const p = [...popped, b.i]; setPopped(p); if (p.filter((i) => balloons[i].c === target).length === 5) setTimeout(onWin, 400); }
              else { sfx.soft(); n.say(v.t(`colors.${b.c}`)); }
            }} className="absolute top-0" style={{ left: `${b.x}%` }} aria-label={t(`colors.${b.c}`)}>
            <svg viewBox="0 0 60 90" className="w-14 sm:w-16"><ellipse cx="30" cy="30" rx="24" ry="28" fill={colorHex(b.c)} stroke="#5b3a29" strokeWidth="3" /><ellipse cx="21" cy="20" rx="6" ry="9" fill="#fff" opacity="0.45" /><path d="M27 57 l3 5 3-5z" fill={colorHex(b.c)} stroke="#5b3a29" strokeWidth="2" /><path d="M30 62 q-6 12 2 26" fill="none" stroke="#5b3a29" strokeWidth="2" /></svg>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Shape Puzzle
export function Shapes({ onWin, n }: GameProps) {
  const { t, v } = useI18n();
  const set = useMemo(() => sample(SHAPES.map((s) => s.id), 4) as ShapeId[], []);
  const slots = useMemo(() => shuffle(set), [set]);
  const [sel, setSel] = useState<ShapeId | null>(null);
  const [placed, setPlaced] = useState<ShapeId[]>([]);
  const [shake, setShake] = useState<ShapeId | null>(null);
  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="grid grid-cols-4 gap-3 p-4 rounded-[2rem] bg-[#fff5d1] border-3 border-ink/20">
        {slots.map((s) => (
          <motion.button key={s} animate={shake === s ? { x: [0, -8, 8, 0] } : {}} onClick={() => {
            if (!sel) return;
            if (sel === s) { sfx.correct(); n.say(v.t(`shapes.${s}.name`)); const p = [...placed, s]; setPlaced(p); setSel(null); if (p.length === 4) setTimeout(onWin, 500); }
            else { sfx.soft(); setShake(s); setTimeout(() => setShake(null), 400); }
          }} className="size-20 sm:size-28 rounded-2xl bg-white/70 border-2 border-ink/10 p-1" aria-label={t(`shapes.${s}.name`)}>
            {placed.includes(s) ? <ShapeSvg id={s} color={SHAPES.find((x) => x.id === s)!.color} className="size-full" /> : <ShapeSvg id={s} outline className="size-full opacity-60" />}
          </motion.button>
        ))}
      </div>
      <div className="flex gap-3 flex-wrap justify-center">
        {set.filter((s) => !placed.includes(s)).map((s) => (
          <motion.button key={s} whileTap={{ scale: 0.9 }} animate={sel === s ? { y: -10, scale: 1.1 } : { y: 0, scale: 1 }} onClick={() => { sfx.tap(); setSel(s); n.say(v.t(`shapes.${s}.name`)); }}
            className={`size-20 sm:size-24 rounded-2xl p-1 ${sel === s ? 'ring-6 ring-sun bg-white' : ''}`}>
            <ShapeSvg id={s} color={SHAPES.find((x) => x.id === s)!.color} className="size-full" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Picture Puzzle (3x3 swap)
export function Puzzle({ onWin }: GameProps) {
  const picture = useMemo(() => sample(['animals/lion', 'animals/elephant', 'animals/giraffe', 'animals/owl', 'mascot/ellie-wave'], 1)[0], []);
  const [tiles, setTiles] = useState(() => { let s = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]); while (s.every((x, i) => x === i)) s = shuffle(s); return s; });
  const [sel, setSel] = useState<number | null>(null);
  const solved = tiles.every((x, i) => x === i);
  useEffect(() => { if (solved) { sfx.correct(); setTimeout(onWin, 700); } }, [solved]); // eslint-disable-line
  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-ink/60 w-72 sm:w-96 aspect-square">
        {tiles.map((tile, pos) => (
          <motion.button layout key={tile} onClick={() => {
            if (solved) return;
            if (sel === null) { sfx.tap(); setSel(pos); return; }
            const nt = [...tiles]; [nt[sel], nt[pos]] = [nt[pos], nt[sel]]; setTiles(nt); setSel(null); sfx.pop();
          }} className={`rounded-lg bg-white overflow-hidden ${sel === pos ? 'ring-4 ring-sun z-10 scale-95' : ''}`}
            style={{ backgroundImage: `url(${img(picture)})`, backgroundSize: '300% 300%', backgroundPosition: `${(tile % 3) * 50}% ${Math.floor(tile / 3) * 50}%` }} />
        ))}
      </div>
      <div className="w-28 sm:w-36 opacity-80"><Img src={img(picture)} alt="" className="w-full rounded-2xl bg-white border-3 border-ink/20" /></div>
    </div>
  );
}

export const GAME_COMPONENTS = { memory: Memory, sounds: Sounds, letters: Letters, apples: Apples, sort: Sort, balloons: Balloons, shapes: Shapes, puzzle: Puzzle };
export const _c = COLORS;
