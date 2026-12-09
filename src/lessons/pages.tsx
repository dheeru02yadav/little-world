// Lesson page builders: every lesson kind becomes a list of interactive pages.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Lesson } from '../content/data';
import { LETTERS, ANIMALS, HABITATS, HABITAT_LOOK, GROUPS, FOODS, COLORS, MIXES, SHAPES, NUTRITION, NUTRITION_PICS, colorHex, pic, rand } from '../content/data';
import { Img } from '../components/Img';
import { PicCard } from '../components/PicCard';
import { ShapeSvg, SHAPE_SIDES, SHAPE_PATHS } from '../components/ShapeSvg';
import { useI18n, nativeDigits, type Translator } from '../i18n/I18nProvider';
import type { Part } from '../audio/useNarrator';
import { sfx } from '../audio/sfx';

export interface PageCtx {
  say: (p: Part[] | string) => void;
  word: (text: string, lang: string) => void;
}
export interface Page {
  key: string;
  /** narration (in the voice language) read when the page opens / Listen is pressed */
  speech: (v: Translator) => Part[];
  render: (ctx: PageCtx) => ReactNode;
}

const EN = 'en';
const Big = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <span className={`font-display font-bold text-outline text-white ${className}`} style={{ WebkitTextStroke: '0.05em #5b3a29' }}>{children}</span>
);
const Title = ({ children }: { children: ReactNode }) => <h2 className="font-display font-bold text-3xl sm:text-4xl text-center leading-tight">{children}</h2>;
const Fact = ({ children }: { children: ReactNode }) => <p className="text-xl sm:text-2xl text-center leading-snug max-w-xl bg-white/70 rounded-3xl px-5 py-2">{children}</p>;

function Num({ n, className = '' }: { n: number; className?: string }) {
  const { textLang } = useI18n();
  const nd = nativeDigits(n, textLang);
  return <span className={`inline-flex flex-col items-center leading-none ${className}`}><span>{n}</span>{nd && nd !== String(n) && <span className="text-[0.45em] mt-1 opacity-80 font-body">{nd}</span>}</span>;
}

// ------------------------------------------------------------------ letters
function LetterPage({ i, ctx }: { i: number; ctx: PageCtx }) {
  const { t, textLang } = useI18n();
  const L = LETTERS[i];
  const name = t(`items.${L.item}.name`);
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-10">
      <motion.button whileTap={{ scale: 0.9, rotate: -4 }} onClick={() => { sfx.pop(); ctx.word(L.letter, EN); }}
        className="tile bg-white size-44 sm:size-60 grid place-items-center relative" aria-label={L.letter} dir="ltr">
        <span className="font-display font-bold text-[7rem] sm:text-[9.5rem] leading-none" style={{ color: ['#ef5350', '#42a5f5', '#66bb6a', '#ab7ae0', '#ffa040'][i % 5] }}>{L.letter}</span>
        <span className="absolute bottom-2 end-4 font-display font-bold text-5xl text-ink/70">{L.letter.toLowerCase()}</span>
      </motion.button>
      <div className="flex flex-col items-center gap-2">
        <motion.button whileTap={{ scale: 0.92 }} onClick={() => ctx.say([{ text: `${L.letter}. ${L.word}`, lang: EN }])} className="tile bg-white p-3 w-40 sm:w-52">
          <Img src={pic(L.item)} alt={L.word} className="w-full aspect-square object-contain anim-float" />
        </motion.button>
        <p className="font-display text-4xl font-bold" dir="ltr" lang="en"><span className="text-coral">{L.word[0]}</span>{L.word.slice(1)}</p>
        {textLang !== EN && name !== L.word && <p className="text-2xl text-ink-soft">{name}</p>}
      </div>
    </div>
  );
}
const lettersPages = (from: number, to: number): Page[] =>
  LETTERS.slice(from, to).map((L, k) => ({
    key: L.letter,
    speech: (v) => [{ text: `${L.letter}! ${L.letter} is for ${L.word}.`, lang: EN }, ...(v.t(`items.${L.item}.name`) !== L.word ? [{ text: v.t(`items.${L.item}.name`) }] : [])],
    render: (ctx) => <LetterPage i={from + k} ctx={ctx} />,
  }));

function LetterTree({ ctx }: { ctx: PageCtx }) {
  const { t } = useI18n();
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="relative w-full max-w-2xl rounded-[3rem] p-4 sm:p-6 bg-gradient-to-b from-[#9ed99a] to-[#5fae6b] border-4 border-ink/60" dir="ltr">
        <div className="grid grid-cols-6 sm:grid-cols-9 gap-2 sm:gap-3">
          {LETTERS.map((L, i) => (
            <motion.button key={L.letter} whileTap={{ scale: 0.85 }} animate={sel === i ? { scale: 1.15, rotate: [0, -8, 8, 0] } : { scale: 1 }}
              onClick={() => { sfx.pop(); setSel(i); ctx.say([{ text: `${L.letter}. ${L.letter} is for ${L.word}.`, lang: EN }]); }}
              className="aspect-square rounded-full border-3 border-ink/70 font-display font-bold text-2xl sm:text-3xl shadow-[0_4px_0_rgba(91,58,41,0.6)]"
              style={{ background: ['#ff8a80', '#ffcf4a', '#8fd3f4', '#f48fb1', '#ffb74d', '#b48ce8'][i % 6] }}>{L.letter}</motion.button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        {sel !== null ? (
          <motion.div key={sel} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="card px-5 py-3 flex items-center gap-4">
            <Img src={pic(LETTERS[sel].item)} alt="" className="size-24 object-contain" />
            <div><p className="font-display text-3xl font-bold" dir="ltr">{t('ui.letterIsFor', { letter: LETTERS[sel].letter, word: LETTERS[sel].word })}</p><p className="text-xl text-ink-soft">{t(`items.${LETTERS[sel].item}.name`)}</p></div>
          </motion.div>
        ) : <p className="text-2xl font-display">{t('ui.tapLetter')}</p>}
      </AnimatePresence>
    </div>
  );
}

// ------------------------------------------------------------------ numbers
const COUNT_ITEMS = ['apple', 'duck', 'strawberry', 'fish', 'banana', 'starfish', 'orange', 'butterfly', 'carrot', 'ball'];
function CountPage({ n, ctx }: { n: number; ctx: PageCtx }) {
  const { t } = useI18n();
  const item = COUNT_ITEMS[(n - 1) % COUNT_ITEMS.length];
  const [tapped, setTapped] = useState<number[]>([]);
  const all = tapped.length === n;
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-xl font-display text-ink-soft">{t('ui.tapToCount')}</p>
      <div className="flex flex-wrap justify-center gap-2 sm:gap-3 max-w-2xl">
        {Array.from({ length: n }, (_, i) => {
          const k = tapped.indexOf(i);
          return (
            <motion.button key={i} whileTap={{ scale: 0.85 }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.05 }}
              onClick={() => { if (k >= 0) return; const c = tapped.length + 1; sfx.count(c); setTapped([...tapped, i]); ctx.say(String(c)); }}
              className={`relative size-20 sm:size-24 rounded-3xl border-3 ${k >= 0 ? 'bg-sun/40 border-sun-dark' : 'bg-white border-ink/20'}`}>
              <Img src={pic(item)} alt="" className="size-full object-contain p-1" />
              {k >= 0 && <span className="absolute -top-2 -end-2 size-9 rounded-full bg-teal text-white font-display font-bold text-xl grid place-items-center border-2 border-white">{k + 1}</span>}
            </motion.button>
          );
        })}
      </div>
      <motion.div animate={all ? { scale: [1, 1.25, 1] } : {}} className={`transition-opacity ${all ? 'opacity-100' : 'opacity-30'}`}>
        <Big className="text-[6rem] sm:text-[8rem] leading-none"><Num n={n} /></Big>
      </motion.div>
    </div>
  );
}

function TensPage({ ctx }: { ctx: PageCtx }) {
  const [rows, setRows] = useState(0);
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="grid gap-1 sm:gap-1.5 p-3 rounded-3xl bg-white border-3 border-ink/20" dir="ltr">
        {Array.from({ length: 10 }, (_, r) => (
          <motion.button key={r} onClick={() => { const nr = Math.max(rows, r + 1); setRows(nr); sfx.count(r + 1); ctx.say(String((r + 1) * 10)); }}
            whileTap={{ scale: 0.97 }} className="flex items-center gap-1 sm:gap-1.5">
            {Array.from({ length: 10 }, (_, c) => {
              const n = r * 10 + c + 1;
              return <span key={c} className={`size-7 sm:size-9 rounded-lg grid place-items-center text-[0.65rem] sm:text-sm font-bold transition-colors ${r < rows ? 'text-white' : 'bg-cream text-ink/50'}`} style={r < rows ? { background: ['#ff8a80', '#ffb74d', '#ffcf4a', '#7cc68a', '#4dd0e1', '#42a5f5', '#8a63c4', '#b48ce8', '#f48fb1', '#a1724e'][r] } : undefined}>{n}</span>;
            })}
          </motion.button>
        ))}
      </div>
      <Big className="text-7xl"><Num n={rows * 10} /></Big>
    </div>
  );
}

function MathPage({ a, b, op, ctx }: { a: number; b: number; op: '+' | '-'; ctx: PageCtx }) {
  const { t, v } = useI18n();
  const item = op === '+' ? 'apple' : 'strawberry';
  const [step, setStep] = useState(0); // + : 0 show a, then b tapped in ; - : tap to remove
  const c = op === '+' ? a + b : a - b;
  const done = op === '+' ? step >= b : step >= b;
  useEffect(() => { if (done) ctx.say(v.t(op === '+' ? 'ui.addSay' : 'ui.subSay', { a, b, c })); }, [done]); // eslint-disable-line
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl min-h-28" dir="ltr">
        {op === '+' ? (
          <>
            {Array.from({ length: a }, (_, i) => <Img key={'a' + i} src={pic(item)} alt="" className="size-16 sm:size-20 object-contain" />)}
            <Big className="text-5xl mx-2">+</Big>
            {Array.from({ length: b }, (_, i) => (
              <motion.div key={'b' + i} animate={{ opacity: i < step ? 1 : 0.25, scale: i < step ? 1 : 0.85 }}><Img src={pic(item)} alt="" className="size-16 sm:size-20 object-contain" /></motion.div>
            ))}
          </>
        ) : (
          Array.from({ length: a }, (_, i) => (
            <motion.button key={i} disabled={i < a - b || i >= a - b + b && false}
              animate={i >= a - step ? { y: -80, opacity: 0, rotate: 30 } : { y: 0, opacity: 1 }} transition={{ duration: 0.5 }}
              onClick={() => { if (i >= a - b && step < b) { sfx.pop(); setStep(step + 1); } }}
              className={`size-16 sm:size-20 ${i >= a - b ? 'cursor-pointer' : ''}`}>
              <Img src={pic(item)} alt="" className={`size-full object-contain ${i >= a - b && i < a - step ? 'drop-shadow-[0_0_8px_#ff8a80]' : ''}`} />
            </motion.button>
          ))
        )}
      </div>
      {!done && op === '+' && <button onClick={() => { sfx.pop(); setStep(step + 1); ctx.say(String(a + step + 1)); }} className="btn3d bg-leaf text-white [--btn-shadow:#3d7d4a] px-6 py-2 text-2xl font-display">+1 · {t('ui.tapToAddMore')}</button>}
      {!done && op === '-' && <p className="text-xl font-display text-ink-soft">{t('ui.tapToTakeAway')}</p>}
      <Big className="text-6xl sm:text-7xl" ><span dir="ltr">{a} {op === '+' ? '+' : '−'} {b} = {done ? c : '?'}</span></Big>
    </div>
  );
}

const PATTERNS = [[1, 2, 3, 4, 5], [2, 4, 6, 8, 10], [5, 10, 15, 20, 25], [10, 20, 30, 40, 50]];
function PatternPage({ seq, ctx }: { seq: number[]; ctx: PageCtx }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap justify-center gap-2 sm:gap-3" dir="ltr">
        {seq.map((n, i) => {
          const last = i === seq.length - 1;
          return (
            <motion.button key={i} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.15 }}
              onClick={() => { if (last) { setShown(true); sfx.correct(); } ctx.say(String(n)); }}
              className={`size-20 sm:size-28 rounded-full border-4 border-ink/60 grid place-items-center font-display font-bold text-4xl sm:text-5xl shadow-[0_6px_0_rgba(91,58,41,0.5)] ${last && !shown ? 'bg-sun animate-bounce' : 'bg-white'}`}
              style={!last || shown ? { background: ['#ff8a80', '#ffcf4a', '#7cc68a', '#8fd3f4', '#b48ce8'][i] } : undefined}>
              {last && !shown ? '?' : n}
            </motion.button>
          );
        })}
      </div>
      <p className="text-2xl font-display" dir="ltr">{seq.slice(0, -1).map((n, i) => i ? `+${n - seq[i - 1]}` : '').filter(Boolean).join('  ')}</p>
    </div>
  );
}

// ------------------------------------------------------------------ animals
function AnimalPage({ id, ctx }: { id: string; ctx: PageCtx }) {
  const { t, v } = useI18n();
  const a = ANIMALS.find((x) => x.id === id)!;
  const [boing, setBoing] = useState(0);
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
      <motion.button key={boing} animate={{ rotate: [0, -6, 6, -3, 0], scale: [1, 1.08, 1] }} transition={{ duration: 0.6 }}
        onClick={() => { setBoing(boing + 1); sfx.pop(); ctx.say([{ text: v.t(`items.${id}.name`) }, { text: v.t(`items.${id}.sound`) }]); }}
        className="tile bg-white p-3 w-52 sm:w-72"><Img src={pic(id)} alt={t(`items.${id}.name`)} className="w-full aspect-square object-contain" /></motion.button>
      <div className="flex flex-col items-center sm:items-start gap-3 max-w-md">
        <Title>{t(`items.${id}.name`)}</Title>
        <button onClick={() => { sfx.pop(); setBoing(boing + 1); ctx.say(v.t(`items.${id}.sound`)); }} className="btn3d bg-sun [--btn-shadow:#b88a12] px-5 py-2 text-2xl font-display font-bold">🔊 {t(`items.${id}.sound`)}</button>
        <Fact>{t(`items.${id}.fact`)}</Fact>
        <div className="flex flex-wrap gap-2 text-lg">
          <span className="rounded-full px-3 py-1 border-2 border-ink/20" style={{ background: HABITAT_LOOK[a.habitat].bg }}>{HABITAT_LOOK[a.habitat].emoji} {t('ui.lives')} {t(`habitats.${a.habitat}.name`)}</span>
          <span className="rounded-full px-3 py-1 border-2 border-ink/20 bg-white">{t('ui.group')} {t(`groups.${a.group}.name`)}</span>
        </div>
      </div>
    </div>
  );
}

function GalleryPage({ items, ctx, bg, title, text }: { items: string[]; ctx: PageCtx; bg?: string; title: string; text?: string }) {
  const { v } = useI18n();
  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="rounded-[2.5rem] px-6 py-3 border-3 border-ink/20 text-center" style={{ background: bg ?? '#fffaf1' }}>
        <Title>{title}</Title>
        {text && <p className="text-xl leading-snug max-w-xl">{text}</p>}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {items.map((id) => <PicCard key={id} item={id} onTap={() => ctx.say(v.t(`items.${id}.name`))} />)}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ food
function FoodPage({ id, ctx }: { id: string; ctx: PageCtx }) {
  const { t, v } = useI18n();
  const f = FOODS.find((x) => x.id === id)!;
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
      <motion.button whileTap={{ scale: 0.9, rotate: 6 }} onClick={() => ctx.say(v.t(`items.${id}.name`))} className="tile bg-white p-3 w-52 sm:w-72">
        <Img src={pic(id)} alt={t(`items.${id}.name`)} className="w-full aspect-square object-contain anim-float" />
      </motion.button>
      <div className="flex flex-col items-center sm:items-start gap-3 max-w-md">
        <Title>{t(`items.${id}.name`)}</Title>
        <Fact>{t(`items.${id}.fact`)}</Fact>
        <div className="flex gap-2 text-lg">
          <span className="rounded-full px-3 py-1 border-2 border-ink/20 bg-white">{t(f.kind === 'fruit' ? 'ui.fruit' : 'ui.vegetable')}</span>
          <span className="rounded-full px-3 py-1 border-2 border-ink/30 flex items-center gap-2 bg-white"><span className="size-5 rounded-full border-2 border-ink/50" style={{ background: colorHex(f.color) }} />{t(`colors.${f.color}`)}</span>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ colors
function ColorPage({ id, ctx }: { id: (typeof COLORS)[number]['id']; ctx: PageCtx }) {
  const { t, v } = useI18n();
  const c = COLORS.find((x) => x.id === id)!;
  return (
    <div className="flex flex-col items-center gap-4">
      <motion.button whileTap={{ scale: 0.9 }} onClick={() => { sfx.pop(); ctx.say(v.t(`colors.${id}`)); }} aria-label={t(`colors.${id}`)} className="relative">
        <svg viewBox="0 0 200 160" className="w-64 sm:w-80 drop-shadow-[0_8px_0_rgba(91,58,41,0.2)]"><path d="M100 10c30 0 38 18 60 22s34 30 22 56-6 46-40 54-50-6-74-4S8 128 12 98 4 50 28 34 70 10 100 10z" fill={c.hex} stroke="#5b3a29" strokeWidth="5" /></svg>
        <span className={`absolute inset-0 grid place-items-center font-display font-bold text-4xl ${id === 'white' || id === 'yellow' ? 'text-ink' : 'text-white'}`}>{t(`colors.${id}`)}</span>
      </motion.button>
      <div className="flex flex-wrap justify-center gap-3">{c.items.slice(0, 4).map((it) => <PicCard key={it} item={it} size="w-24 sm:w-32" onTap={() => ctx.say(v.t(`items.${it}.name`))} />)}</div>
    </div>
  );
}

function RevealColorPage({ item, color, ctx }: { item: string; color: (typeof COLORS)[number]['id']; ctx: PageCtx }) {
  const { t, v } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-center gap-4">
      <Title>{t('q.whatColor')}</Title>
      <PicCard item={item} size="w-52 sm:w-64" onTap={() => { setOpen(true); sfx.correct(); ctx.say(`${v.t(`items.${item}.name`)}: ${v.t(`colors.${color}`)}`); }} />
      <motion.div animate={{ scale: open ? 1 : 0.6, opacity: open ? 1 : 0 }} className="flex items-center gap-3 rounded-full px-6 py-2 border-3 border-ink/50 bg-white">
        <span className="size-10 rounded-full border-3 border-ink/50" style={{ background: colorHex(color) }} /><span className="font-display font-bold text-3xl">{t(`colors.${color}`)}</span>
      </motion.div>
    </div>
  );
}

function MixPage({ m, ctx }: { m: (typeof MIXES)[number]; ctx: PageCtx }) {
  const { t, v } = useI18n();
  const [tap, setTap] = useState<Set<string>>(new Set());
  const mixed = tap.size === 2;
  useEffect(() => { if (mixed) { sfx.correct(); ctx.say(v.t('ui.mixSay', { a: v.t(`colors.${m.a}`), b: v.t(`colors.${m.b}`), c: v.t(`colors.${m.c}`) })); } }, [mixed]); // eslint-disable-line
  const Pot = ({ c }: { c: string }) => (
    <motion.button whileTap={{ scale: 0.9 }} animate={tap.has(c) ? { x: c === m.a ? 20 : -20, rotate: c === m.a ? 25 : -25 } : {}} onClick={() => { sfx.pop(); setTap(new Set([...tap, c])); ctx.say(v.t(`colors.${c}`)); }} className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 80 80" className="size-16 sm:size-32"><path d="M14 28h52l-6 44H20z" fill="#fff" stroke="#5b3a29" strokeWidth="4" /><ellipse cx="40" cy="28" rx="26" ry="8" fill={colorHex(c as never)} stroke="#5b3a29" strokeWidth="4" /></svg>
      <span className="font-display font-semibold text-lg sm:text-2xl">{t(`colors.${c}`)}</span>
    </motion.button>
  );
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-xl font-display text-ink-soft">{t('ui.tapToMix')}</p>
      <div className="flex items-center gap-1.5 sm:gap-6" dir="ltr"><Pot c={m.a} /><Big className="text-3xl sm:text-5xl">+</Big><Pot c={m.b} /><Big className="text-3xl sm:text-5xl">=</Big>
        <motion.div animate={{ scale: mixed ? [0.4, 1.2, 1] : 0.6, opacity: mixed ? 1 : 0.25 }} className="flex flex-col items-center gap-1">
          <div className="size-16 sm:size-32 rounded-full border-4 border-ink/70" style={{ background: mixed ? colorHex(m.c) : '#e8dccb' }} />
          <span className="font-display font-bold text-2xl">{mixed ? t(`colors.${m.c}`) : '?'}</span>
        </motion.div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ shapes
function ShapePage({ s, ctx }: { s: (typeof SHAPES)[number]; ctx: PageCtx }) {
  const { t, v } = useI18n();
  const [k, setK] = useState(0);
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
      <motion.button key={k} onClick={() => { setK(k + 1); sfx.pop(); ctx.say(v.t(`shapes.${s.id}.name`)); }} animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.1, 1] }} className="size-56 sm:size-72">
        <svg viewBox="-4 -4 108 108" className="size-full overflow-visible">
          <motion.path d={SHAPE_PATHS[s.id]} fill={s.color} stroke="#5b3a29" strokeWidth="3.5" strokeLinejoin="round" initial={{ pathLength: 0, fillOpacity: 0 }} animate={{ pathLength: 1, fillOpacity: 1 }} transition={{ duration: 1.2 }} />
        </svg>
      </motion.button>
      <div className="flex flex-col items-center sm:items-start gap-3 max-w-md">
        <Title>{t(`shapes.${s.id}.name`)}</Title>
        <Fact>{t(`shapes.${s.id}.desc`)}</Fact>
      </div>
    </div>
  );
}

function ShapeThingPage({ thing, shape, ctx }: { thing: string; shape: (typeof SHAPES)[number]; ctx: PageCtx }) {
  const { t, v } = useI18n();
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col items-center gap-4">
      <Title>{t('q.shapeOfThing')}</Title>
      <div className="flex items-center gap-4 sm:gap-8">
        <motion.button whileTap={{ scale: 0.92 }} onClick={() => { setShow(true); sfx.correct(); ctx.say(`${v.t(`items.${thing}.name`)}: ${v.t(`shapes.${shape.id}.name`)}`); }} className="tile bg-white p-3 w-44 sm:w-60 relative">
          <Img src={pic(thing)} alt={t(`items.${thing}.name`)} className="w-full aspect-square object-contain" />
          {show && <ShapeSvg id={shape.id} outline className="absolute inset-4 size-[calc(100%-2rem)] opacity-80" />}
        </motion.button>
        <motion.div animate={{ opacity: show ? 1 : 0.15, scale: show ? 1 : 0.8 }} className="flex flex-col items-center gap-2">
          <ShapeSvg id={shape.id} color={shape.color} className="size-28 sm:size-40" />
          <span className="font-display font-bold text-3xl">{show ? t(`shapes.${shape.id}.name`) : '?'}</span>
        </motion.div>
      </div>
      <p className="text-2xl font-display">{t(`items.${thing}.name`)}</p>
    </div>
  );
}

function SidesPage({ s, ctx }: { s: (typeof SHAPES)[number]; ctx: PageCtx }) {
  const { t, v } = useI18n();
  const sides = SHAPE_SIDES[s.id] ?? [];
  const [on, setOn] = useState<number[]>([]);
  const all = on.length === sides.length;
  useEffect(() => { if (!sides.length) ctx.say(v.t(`shapes.${s.id}.desc`)); }, []); // eslint-disable-line
  return (
    <div className="flex flex-col items-center gap-3">
      <Title>{t(`shapes.${s.id}.name`)}</Title>
      <svg viewBox="-8 -8 116 116" className="size-64 sm:size-80">
        <path d={SHAPE_PATHS[s.id]} fill={s.color} fillOpacity={0.5} stroke="#5b3a29" strokeWidth="2" />
        {sides.map(([x1, y1, x2, y2], i) => {
          const k = on.indexOf(i);
          return (
            <g key={i} onClick={() => { if (k < 0) { sfx.count(on.length + 1); setOn([...on, i]); ctx.say(String(on.length + 1)); } }} className="cursor-pointer">
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="16" />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={k >= 0 ? '#ef5350' : '#5b3a29'} strokeWidth={k >= 0 ? 6 : 4} strokeLinecap="round" />
              {k >= 0 && <g transform={`translate(${(x1 + x2) / 2} ${(y1 + y2) / 2})`}><circle r="7" fill="#3fb0c0" stroke="#fff" strokeWidth="1.5" /><text textAnchor="middle" dy="3.5" fontSize="10" fill="#fff" fontWeight="bold">{k + 1}</text></g>}
            </g>
          );
        })}
      </svg>
      {sides.length > 0 ? (
        <div className="flex gap-3 text-2xl font-display font-semibold">
          <span className={`rounded-full px-4 py-1 bg-white border-2 border-ink/20 ${all ? '' : 'opacity-40'}`}>{t('ui.sides', { n: sides.length })}</span>
          <span className={`rounded-full px-4 py-1 bg-white border-2 border-ink/20 ${all ? '' : 'opacity-40'}`}>{t('ui.corners', { n: s.corners })}</span>
        </div>
      ) : <Fact>{t(`shapes.${s.id}.desc`)}</Fact>}
      {sides.length > 0 && !all && <p className="text-lg text-ink-soft">{t('hints.sides')}</p>}
    </div>
  );
}

// ------------------------------------------------------------------ builder
export function buildPages(lesson: Lesson): Page[] {
  const k = lesson.kind;
  switch (k.type) {
    case 'letters': return lettersPages(k.from, k.to);
    case 'letterTree': return [{ key: 'tree', speech: (v) => [{ text: v.t('ui.tapLetter') }], render: (ctx) => <LetterTree ctx={ctx} /> }];
    case 'count': return Array.from({ length: 10 }, (_, i) => ({ key: `c${i + 1}`, speech: (v) => [{ text: v.t('ui.tapToCount') }], render: (ctx) => <CountPage n={i + 1} ctx={ctx} /> }));
    case 'tens': return [{ key: 'tens', speech: (v) => [{ text: v.t('lessons.num-2.intro') }], render: (ctx) => <TensPage ctx={ctx} /> }];
    case 'add': return [[1, 1], [2, 3], [4, 2], [3, 5]].map(([a, b]) => ({ key: `${a}+${b}`, speech: (v) => [{ text: v.t('q.add', { a, b }) }], render: (ctx) => <MathPage a={a} b={b} op="+" ctx={ctx} /> }));
    case 'sub': return [[3, 1], [5, 2], [6, 3], [8, 4]].map(([a, b]) => ({ key: `${a}-${b}`, speech: (v) => [{ text: v.t('q.sub', { a, b }) }], render: (ctx) => <MathPage a={a} b={b} op="-" ctx={ctx} /> }));
    case 'pattern': return PATTERNS.map((seq, i) => ({ key: `p${i}`, speech: (v) => [{ text: seq.slice(0, -1).join(', ') }, { text: v.t('q.nextNumber') }], render: (ctx) => <PatternPage seq={seq} ctx={ctx} /> }));
    case 'animals': return k.ids.map((id) => ({ key: id, speech: (v) => [{ text: v.t(`items.${id}.name`) }, { text: v.t(`items.${id}.sound`) }, { text: v.t(`items.${id}.fact`) }], render: (ctx) => <AnimalPage id={id} ctx={ctx} /> }));
    case 'habitats': return HABITATS.map((h) => ({
      key: h, speech: (v) => [{ text: v.t(`habitats.${h}.name`) }, { text: v.t(`habitats.${h}.desc`) }],
      render: (ctx) => <HabitatGallery h={h} ctx={ctx} />,
    }));
    case 'groups': return GROUPS.map((g) => ({
      key: g, speech: (v) => [{ text: v.t(`groups.${g}.name`) }, { text: v.t(`groups.${g}.desc`) }],
      render: (ctx) => <GroupGallery g={g} ctx={ctx} />,
    }));
    case 'foods': return FOODS.filter((f) => f.kind === k.kind).map((f) => ({ key: f.id, speech: (v) => [{ text: v.t(`items.${f.id}.name`) }, { text: v.t(`items.${f.id}.fact`) }], render: (ctx) => <FoodPage id={f.id} ctx={ctx} /> }));
    case 'foodColors': return (['red', 'yellow', 'orange', 'green', 'purple'] as const).map((c) => ({
      key: c, speech: (v) => [{ text: v.t(`colors.${c}`) }],
      render: (ctx) => <ColorFoods c={c} ctx={ctx} />,
    }));
    case 'nutrition': return NUTRITION.map((n) => ({ key: n, speech: (v) => [{ text: v.t(`nutrition.${n}.title`) }, { text: v.t(`nutrition.${n}.text`) }], render: (ctx) => <NutritionPage n={n} ctx={ctx} /> }));
    case 'colors': return COLORS.map((c) => ({ key: c.id, speech: (v) => [{ text: v.t(`colors.${c.id}`) }], render: (ctx) => <ColorPage id={c.id} ctx={ctx} /> }));
    case 'colorHunt': return ([['banana', 'yellow'], ['frog', 'green'], ['strawberry', 'red'], ['grapes', 'purple'], ['pig', 'pink'], ['carrot', 'orange'], ['bear', 'brown'], ['dolphin', 'blue']] as const).map(([it, c]) => ({
      key: it, speech: (v) => [{ text: v.t('q.whatColor') }], render: (ctx) => <RevealColorPage item={it} color={c} ctx={ctx} />,
    }));
    case 'mix': return MIXES.map((m) => ({ key: m.c, speech: (v) => [{ text: v.t('ui.tapToMix') }], render: (ctx) => <MixPage m={m} ctx={ctx} /> }));
    case 'shapes': return SHAPES.map((s) => ({ key: s.id, speech: (v) => [{ text: v.t(`shapes.${s.id}.name`) }, { text: v.t(`shapes.${s.id}.desc`) }], render: (ctx) => <ShapePage s={s} ctx={ctx} /> }));
    case 'shapeThings': return SHAPES.flatMap((s) => s.things.slice(0, 1).map((th) => ({ key: th, speech: (v: Translator) => [{ text: v.t('q.shapeOfThing') }], render: (ctx: PageCtx) => <ShapeThingPage thing={th} shape={s} ctx={ctx} /> })));
    case 'sides': return SHAPES.filter((s) => ['triangle', 'square', 'rectangle', 'diamond', 'circle'].includes(s.id)).map((s) => ({ key: s.id, speech: (v) => [{ text: v.t(`shapes.${s.id}.name`) }, { text: v.t('q.countSides') }], render: (ctx) => <SidesPage s={s} ctx={ctx} /> }));
  }
}

function HabitatGallery({ h, ctx }: { h: (typeof HABITATS)[number]; ctx: PageCtx }) {
  const { t } = useI18n();
  return <GalleryPage items={ANIMALS.filter((a) => a.habitat === h).map((a) => a.id)} ctx={ctx} bg={HABITAT_LOOK[h].bg} title={`${HABITAT_LOOK[h].emoji} ${t(`habitats.${h}.name`)}`} text={t(`habitats.${h}.desc`)} />;
}
function GroupGallery({ g, ctx }: { g: (typeof GROUPS)[number]; ctx: PageCtx }) {
  const { t } = useI18n();
  const items = useMemo(() => ANIMALS.filter((a) => a.group === g).map((a) => a.id).slice(0, 6), [g]);
  return <GalleryPage items={items} ctx={ctx} title={t(`groups.${g}.name`)} text={t(`groups.${g}.desc`)} />;
}
function ColorFoods({ c, ctx }: { c: 'red' | 'yellow' | 'orange' | 'green' | 'purple'; ctx: PageCtx }) {
  const { t } = useI18n();
  return <GalleryPage items={FOODS.filter((f) => f.color === c).map((f) => f.id)} ctx={ctx} bg={colorHex(c) + '55'} title={t(`colors.${c}`)} />;
}
function NutritionPage({ n, ctx }: { n: (typeof NUTRITION)[number]; ctx: PageCtx }) {
  const { t, v } = useI18n();
  const pics = NUTRITION_PICS[n];
  return (
    <div className="flex flex-col items-center gap-4 max-w-2xl">
      <Title>{t(`nutrition.${n}.title`)}</Title>
      {pics.length ? (
        <div className="flex flex-wrap justify-center gap-3">{pics.map((p) => <PicCard key={p} item={p} size="w-24 sm:w-32" onTap={() => ctx.say(v.t(`items.${p}.name`))} />)}</div>
      ) : <div className="text-8xl anim-wobble" aria-hidden>🧼🙌</div>}
      <Fact>{t(`nutrition.${n}.text`)}</Fact>
    </div>
  );
}
export const _rand = rand;
