import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, RotateCcw, BookOpen, Map as MapIcon } from 'lucide-react';
import { Scene } from '../components/Scene';
import { TopBar } from '../components/TopBar';
import { Btn } from '../components/Btn';
import { Img } from '../components/Img';
import { Mascot } from '../components/Mascot';
import { ListenBar } from '../components/ListenBar';
import { Confetti } from '../components/Celebrate';
import { Stars } from '../components/StatusPill';
import { ShapeSvg } from '../components/ShapeSvg';
import { Costume } from '../components/Costume';
import { useI18n, nativeDigits, type Translator } from '../i18n/I18nProvider';
import { useStore } from '../store/store';
import { WORLDS, HABITAT_LOOK, colorHex, pic, STICKERS, ANIMALS, FOODS, shuffle, type WorldId } from '../content/data';
import { freshQuestion, sig, TEST_LENGTH, type Question, type Choice, type Txt, type Val, type Hint } from '../content/questions';
import { evalBadges, pushRecent, unlockedCostumes } from '../content/progress';
import { useNarrator } from '../audio/useNarrator';
import { sfx } from '../audio/sfx';

const resolve = (tr: Translator, x: Txt) => tr.t(x.key, Object.fromEntries(Object.entries(x.vars ?? {}).map(([k, v]) => [k, typeof v === 'object' ? tr.t((v as { k: string }).k) : v])));
const val = (tr: Translator, v: Val) => (typeof v === 'object' ? tr.t(v.k) : String(v));

export default function TestScreen() {
  const { world = '' } = useParams();
  const w = WORLDS.find((x) => x.id === world);
  const nav = useNavigate();
  const i18n = useI18n();
  const { t, v } = i18n;
  const { progress, update } = useStore();
  const n = useNarrator();

  const [level, setLevel] = useState(() => progress.level[world] ?? 1);
  const [qs, setQs] = useState<Question[]>(() => (w ? [freshQuestion(w.id, level, n.available, [])] : []));
  const [idx, setIdx] = useState(0);
  const [wrong, setWrong] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const firstTry = useRef<boolean[]>([]);
  const streak = useRef({ good: 0, bad: 0 });
  const thinker = useRef(false);
  const [result, setResult] = useState<null | { score: number; stars: number; gained: number; sticker?: string; badges: string[]; costumes: string[]; levelUp: boolean; struggled: boolean }>(null);

  const q = qs[idx];
  const speech = useMemo(() => (q ? [{ text: resolve(v, q.prompt) }, ...(q.say ?? []).map((s) => ({ text: val(v, s.text), lang: s.lang }))] : []), [q, v]);
  useEffect(() => { if (q && !result) { const h = setTimeout(() => n.say(speech, { auto: !q.say }), 400); return () => clearTimeout(h); } }, [q?.uid]); // eslint-disable-line

  if (!w) return <Navigate to="/map" replace />;

  const onCorrect = () => {
    sfx.correct();
    const ft = wrong.size === 0;
    firstTry.current[idx] = ft;
    if (hintsUsed > 0) thinker.current = true;
    const text = v.pick('feedback.correct');
    setFeedback({ ok: true, text: t('feedback.correct.' + v.list('feedback.correct').indexOf(text)) });
    n.say(text);
    setSolved(true);
    // adaptive difficulty: two first-try answers in a row -> harder; two struggles -> easier
    if (ft && hintsUsed === 0) { streak.current = { good: streak.current.good + 1, bad: 0 }; } else { streak.current = { good: 0, bad: streak.current.bad + 1 }; }
    let lv = level;
    if (streak.current.good >= 2 && lv < 3) { lv++; streak.current.good = 0; }
    if (streak.current.bad >= 2 && lv > 1) { lv--; streak.current.bad = 0; }
    setLevel(lv);
  };
  const onWrong = (id: string) => {
    sfx.soft();
    setWrong(new Set([...wrong, id]));
    const list = v.list(wrong.size >= 1 ? 'feedback.effort' : 'feedback.tryAgain');
    const i = Math.floor(Math.random() * list.length);
    setFeedback({ ok: false, text: t(`${wrong.size >= 1 ? 'feedback.effort' : 'feedback.tryAgain'}.${i}`) });
    n.say(list[i]);
  };
  const choose = (c: Choice) => { if (solved || wrong.has(c.id) || hidden.has(c.id)) return; (c.id === q.answer ? onCorrect : () => onWrong(c.id))(); };

  const showHint = () => {
    const h = q.hints[Math.min(hintsUsed, q.hints.length - 1)];
    setHintsUsed(hintsUsed + 1);
    if (h.removeOne) {
      const pool = q.choices.filter((c) => c.id !== q.answer && !wrong.has(c.id) && !hidden.has(c.id));
      if (pool.length > 1) setHidden(new Set([...hidden, shuffle(pool)[0].id]));
    }
    n.say(resolve(v, h.text));
  };
  const currentHint: Hint | null = hintsUsed > 0 ? q.hints[Math.min(hintsUsed - 1, q.hints.length - 1)] : null;

  const next = () => {
    setFeedback(null); setWrong(new Set()); setHidden(new Set()); setHintsUsed(0); setSolved(false);
    if (idx + 1 >= TEST_LENGTH) return finish();
    const nq = freshQuestion(w.id, level, n.available, qs.map(sig));
    setQs([...qs, nq]); setIdx(idx + 1);
  };

  const finish = () => {
    const score = firstTry.current.filter(Boolean).length;
    const stars = score >= 5 ? 3 : score >= 3 ? 2 : 1; // finishing always earns at least one star
    const prev = progress.tests[w.id]?.stars ?? 0;
    const gained = Math.max(0, stars - prev) + 1; // +1 for finishing a test; better results add more
    const related = w.id === 'animals' ? ANIMALS.map((a) => a.id) : w.id === 'food' ? FOODS.map((f) => f.id) : STICKERS;
    const sticker = shuffle(related.filter((s) => !progress.stickers.includes(s)))[0] ?? shuffle(STICKERS.filter((s) => !progress.stickers.includes(s)))[0];
    const struggled = score <= 2;
    let res = { score, stars, gained, sticker, badges: [] as string[], costumes: [] as string[], levelUp: level > (progress.level[w.id] ?? 1), struggled };
    update((p) => {
      const before = unlockedCostumes(p.stars);
      const q2 = {
        ...p,
        stars: p.stars + gained,
        tests: { ...p.tests, [w.id]: { stars: Math.max(prev, stars), best: Math.max(p.tests[w.id]?.best ?? 0, score), count: (p.tests[w.id]?.count ?? 0) + 1 } },
        level: { ...p.level, [w.id]: level },
        stickers: sticker ? [...p.stickers, sticker] : p.stickers,
        recent: pushRecent(p, 'test', w.id),
      };
      const b = evalBadges(q2, { thinker: thinker.current });
      res = { ...res, badges: b.fresh, costumes: unlockedCostumes(q2.stars).filter((c) => !before.includes(c)) };
      return { ...q2, badges: b.list };
    });
    setTimeout(() => setResult(res), 0);
    sfx.fanfare();
    n.say(v.t('ui.youEarned', { n: gained }));
  };

  const retry = () => {
    firstTry.current = []; streak.current = { good: 0, bad: 0 }; thinker.current = false;
    const lv = progress.level[w.id] ?? 1;
    setLevel(lv); setQs([freshQuestion(w.id, lv, n.available, [])]); setIdx(0); setResult(null);
  };

  if (result) return <ResultView w={w.id} r={result} onRetry={retry} onMap={() => nav('/map')} onLearn={() => nav(`/world/${w.id}`)} />;

  return (
    <Scene bg={w.bg} tint="linear-gradient(rgba(255,250,241,0.55), rgba(255,250,241,0.8))">
      <TopBar back={`/world/${w.id}`} title={`${t(`worlds.${w.id}.name`)} · ${t('ui.test')}`} />
      <div className="px-4 max-w-3xl w-full mx-auto flex items-center gap-3">
        <span className="text-2xl" aria-hidden>⭐</span>
        <div className="flex-1 h-4 rounded-full bg-ink/15 overflow-hidden border-2 border-ink/10">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-sun to-[#ffa040]" animate={{ width: `${((idx + (solved ? 1 : 0)) / TEST_LENGTH) * 100}%` }} />
        </div>
        <span className="font-display font-semibold text-lg whitespace-nowrap">{t('ui.questionOf', { n: idx + 1, total: TEST_LENGTH })}</span>
        <span className="hidden sm:inline font-display text-sm bg-white/80 rounded-full px-2 py-0.5">{t('ui.levelN', { n: level })}</span>
      </div>

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 py-4 flex flex-col gap-4">
        <AnimatePresence mode="wait">
          <motion.section key={q.uid} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} className="card p-4 sm:p-6 flex flex-col items-center gap-4 relative">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-center leading-tight">{resolve(i18n, q.prompt)}</h2>
            {q.visual && <VisualView q={q} onListen={() => n.say(speech)} />}
            {q.kind === 'choice' ? (
              <div className={`grid gap-3 sm:gap-4 w-full ${q.choices.length === 2 ? 'grid-cols-2 max-w-md' : q.choices.length === 3 ? 'grid-cols-3 max-w-2xl' : 'grid-cols-2 sm:grid-cols-4 max-w-3xl'}`}>
                {q.choices.map((c, ci) => (
                  <ChoiceBtn key={c.id} c={c} i={ci} state={hidden.has(c.id) ? 'hidden' : wrong.has(c.id) ? 'wrong' : solved && c.id === q.answer ? 'right' : 'idle'} onTap={() => choose(c)} onHear={(s) => n.say(s)} />
                ))}
              </div>
            ) : (
              <MatchView q={q} onDone={(mistakes) => { if (mistakes) setWrong(new Set(['x'])); setTimeout(onCorrect, 50); }} onMiss={() => onWrong('m' + Math.random())} />
            )}
          </motion.section>
        </AnimatePresence>

        <AnimatePresence>
          {currentHint && !solved && (
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="card p-3 flex items-center gap-3 bg-[#fff6d6]" role="status">
              <Mascot pose="think" className="w-20 shrink-0" float={false} />
              <div className="flex-1 flex items-center gap-3">
                {currentHint.pic && <Img src={pic(currentHint.pic)} alt="" className="size-20 object-contain" />}
                {currentHint.color && <span className="size-14 rounded-full border-3 border-ink/50 shrink-0" style={{ background: colorHex(currentHint.color) }} />}
                <p className="text-xl leading-snug">{resolve(i18n, currentHint.text)}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-wrap items-center justify-center gap-3 safe-pb">
          {!solved && <Btn variant="sun" icon={<Lightbulb className="size-6" />} onClick={showHint}>{hintsUsed ? t('ui.anotherHint') : t('ui.hint')}</Btn>}
          <ListenBar n={n} parts={speech} />
          {solved && <Btn variant="teal" size="lg" onClick={next}>{t('ui.continue')}</Btn>}
        </div>
        <AnimatePresence>
          {feedback && (
            <motion.p key={feedback.text + idx} initial={{ y: 10, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className={`mx-auto font-display font-bold text-2xl px-6 py-2 rounded-full border-3 ${feedback.ok ? 'bg-leaf text-white border-leaf-dark' : 'bg-peach text-ink border-ink/20'}`} role="status">
              {feedback.ok ? '🎉 ' : '💪 '}{feedback.text}
            </motion.p>
          )}
        </AnimatePresence>
      </main>
      {solved && <Mascot pose="cheer" className="fixed bottom-2 end-2 w-24 sm:w-32 pointer-events-none" />}
    </Scene>
  );
}

function NumLabel({ n }: { n: number }) {
  const { textLang } = useI18n();
  const nd = nativeDigits(n, textLang);
  return <span className="flex flex-col items-center leading-none"><span>{n}</span>{nd && nd !== String(n) && <span className="text-base opacity-70 mt-1">{nd}</span>}</span>;
}

function ChoiceBtn({ c, i, state, onTap, onHear }: { c: Choice; i: number; state: 'idle' | 'wrong' | 'right' | 'hidden'; onTap: () => void; onHear: (s: string) => void }) {
  const { t, v } = useI18n();
  const COL = ['#ffd27a', '#8fd3f4', '#c8b2f0', '#ffb3a8'];
  const bg = c.kind === 'color' ? colorHex(c.color) : c.kind === 'habitat' ? undefined : COL[i % 4];
  let label: string | null = null, body: React.ReactNode = null;
  switch (c.kind) {
    case 'pic': body = <Img src={pic(c.item)} alt={t(`items.${c.item}.name`)} className="w-full aspect-square object-contain" />; label = null; break;
    case 'letter': body = <span className="font-display font-bold text-6xl sm:text-7xl" dir="ltr">{c.letter}</span>; break;
    case 'number': body = <span className="font-display font-bold text-5xl sm:text-6xl"><NumLabel n={c.n} /></span>; break;
    case 'color': body = <span className="block w-full aspect-[4/3]" />; label = t(`colors.${c.color}`); break;
    case 'shape': body = <ShapeSvg id={c.shape} color="#fffaf1" face={false} className="w-full aspect-square" />; break;
    case 'habitat': body = <span className="text-5xl sm:text-6xl py-2">{HABITAT_LOOK[c.habitat].emoji}</span>; label = t(`habitats.${c.habitat}.name`); break;
    case 'text': body = <span className="font-display font-bold text-2xl sm:text-3xl py-4">{t(c.text.key)}</span>; break;
  }
  const hear = c.kind === 'color' ? v.t(`colors.${c.color}`) : c.kind === 'habitat' ? v.t(`habitats.${c.habitat}.name`) : null;
  return (
    <motion.button onClick={() => { onTap(); if (hear && state === 'idle') onHear(hear); }} disabled={state === 'hidden'}
      animate={state === 'wrong' ? { x: [0, -10, 10, -6, 6, 0] } : state === 'right' ? { scale: [1, 1.12, 1.05] } : {}}
      whileTap={{ scale: 0.94 }} transition={{ duration: 0.45 }}
      className={`tile relative flex flex-col items-center justify-center gap-1 p-2 sm:p-3 min-h-28 ${state === 'hidden' ? 'opacity-0 pointer-events-none' : ''} ${state === 'wrong' ? 'opacity-45 grayscale' : ''} ${state === 'right' ? 'ring-6 ring-leaf' : ''}`}
      style={{ background: c.kind === 'habitat' ? HABITAT_LOOK[c.habitat].bg : bg }}>
      {body}
      {label && <span className={`font-display font-semibold text-lg sm:text-xl leading-tight rounded-full px-2 ${c.kind === 'color' ? 'bg-white/85' : ''}`}>{label}</span>}
      {state === 'right' && <span className="absolute -top-3 -end-3 size-10 rounded-full bg-leaf text-white grid place-items-center text-2xl border-3 border-white">✓</span>}
    </motion.button>
  );
}

function VisualView({ q, onListen }: { q: Question; onListen: () => void }) {
  const vz = q.visual!;
  switch (vz.type) {
    case 'pic': return <Img src={pic(vz.item)} alt="" className="size-40 sm:size-52 object-contain anim-float" />;
    case 'letter': return <span className="font-display font-bold text-8xl">{vz.letter}</span>;
    case 'listen': return <button onClick={onListen} className="btn3d bg-teal text-white [--btn-shadow:#1f6c76] size-28 rounded-full text-6xl grid place-items-center" aria-label="listen">🔊</button>;
    case 'count': return <CountView item={vz.item} n={vz.n} />;
    case 'math': return (
      <div className="flex flex-wrap items-center justify-center gap-1 max-w-2xl" dir="ltr">
        {Array.from({ length: vz.a }, (_, i) => <Img key={'a' + i} src={pic(vz.item)} alt="" className={`size-12 sm:size-16 object-contain ${vz.op === '-' && i >= vz.a - vz.b ? 'opacity-35 grayscale' : ''}`} />)}
        {vz.op === '+' && <span className="font-display font-bold text-4xl mx-2">+</span>}
        {vz.op === '+' && Array.from({ length: vz.b }, (_, i) => <Img key={'b' + i} src={pic(vz.item)} alt="" className="size-12 sm:size-16 object-contain" />)}
      </div>
    );
    case 'seq': return (
      <div className="flex gap-2 sm:gap-3" dir="ltr">
        {vz.seq.map((x, i) => <span key={i} className={`size-16 sm:size-20 rounded-full border-4 border-ink/50 grid place-items-center font-display font-bold text-3xl ${i === vz.seq.length - 1 ? 'bg-sun animate-pulse' : 'bg-white'}`}>{i === vz.seq.length - 1 ? '?' : x}</span>)}
      </div>
    );
    case 'shape': return <ShapeSvg id={vz.shape} color="#8fd3f4" className="size-40 sm:size-52" />;
    case 'mix': return (
      <div className="flex items-center gap-3 font-display font-bold text-5xl">
        <span className="size-20 rounded-full border-4 border-ink/60" style={{ background: colorHex(vz.a) }} />+<span className="size-20 rounded-full border-4 border-ink/60" style={{ background: colorHex(vz.b) }} />=<span className="size-20 rounded-full border-4 border-dashed border-ink/60 grid place-items-center bg-white">?</span>
      </div>
    );
  }
}

function CountView({ item, n }: { item: string; n: number }) {
  const [tap, setTap] = useState<number[]>([]);
  useEffect(() => setTap([]), [item, n]);
  return (
    <div className="flex flex-wrap justify-center gap-2 max-w-xl">
      {Array.from({ length: n }, (_, i) => {
        const k = tap.indexOf(i);
        return (
          <button key={i} onClick={() => { if (k < 0) { sfx.count(tap.length + 1); setTap([...tap, i]); } }} className={`relative size-16 sm:size-20 rounded-2xl ${k >= 0 ? 'bg-sun/40' : ''}`}>
            <Img src={pic(item)} alt="" className="size-full object-contain" />
            {k >= 0 && <span className="absolute -top-1 -end-1 size-7 rounded-full bg-teal text-white text-sm font-bold grid place-items-center">{k + 1}</span>}
          </button>
        );
      })}
    </div>
  );
}

function MatchView({ q, onDone, onMiss }: { q: Question; onDone: (mistakes: boolean) => void; onMiss: () => void }) {
  const { t, v } = useI18n();
  const pairs = q.pairs!;
  const right = useMemo(() => shuffle(pairs.map((p) => p.right)), [q.uid]); // eslint-disable-line
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [miss, setMiss] = useState(false);
  const [shake, setShake] = useState<string | null>(null);
  const tapRight = (hid: string) => {
    if (!sel) return;
    const p = pairs.find((x) => x.left.id === sel)!;
    if (p.right.id === hid) {
      sfx.correct();
      const nd = [...done, sel]; setDone(nd); setSel(null);
      if (nd.length === pairs.length) onDone(miss);
    } else { setMiss(true); setShake(hid); onMiss(); setTimeout(() => setShake(null), 500); }
  };
  return (
    <div className="grid grid-cols-2 gap-6 sm:gap-16 w-full max-w-xl">
      <div className="flex flex-col gap-3">
        {pairs.map((p) => {
          const id = p.left.kind === 'pic' ? p.left.item : '';
          const isDone = done.includes(p.left.id);
          return (
            <button key={p.left.id} disabled={isDone} onClick={() => { sfx.tap(); setSel(p.left.id); }}
              className={`tile p-2 flex items-center gap-2 bg-white ${sel === p.left.id ? 'ring-6 ring-sun -translate-y-1' : ''} ${isDone ? 'bg-leaf/40 opacity-70' : ''}`}>
              <Img src={pic(id)} alt={t(`items.${id}.name`)} className="size-16 sm:size-20 object-contain" />
              <span className="font-display font-semibold text-lg">{t(`items.${id}.name`)}</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-3">
        {right.map((r) => {
          const h = r.kind === 'habitat' ? r.habitat : 'farm';
          const isDone = pairs.some((p) => p.right.id === r.id && done.includes(p.left.id));
          return (
            <motion.button key={r.id} animate={shake === r.id ? { x: [0, -8, 8, 0] } : {}} disabled={isDone} onClick={() => { tapRight(r.id); }} onMouseEnter={() => {}}
              className={`tile p-2 min-h-24 flex flex-col items-center justify-center ${isDone ? 'opacity-70 ring-4 ring-leaf' : ''}`} style={{ background: HABITAT_LOOK[h].bg }} aria-label={v.t(`habitats.${h}.name`)}>
              <span className="text-4xl">{HABITAT_LOOK[h].emoji}</span>
              <span className="font-display font-semibold text-lg">{t(`habitats.${h}.name`)}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function ResultView({ w, r, onRetry, onMap, onLearn }: { w: WorldId; r: { score: number; stars: number; gained: number; sticker?: string; badges: string[]; costumes: string[]; levelUp: boolean; struggled: boolean }; onRetry: () => void; onMap: () => void; onLearn: () => void }) {
  const { t } = useI18n();
  return (
    <Scene bg="backgrounds/reward" tint="rgba(70,52,120,0.35)" className="bg-[#5a4a9a]">
      <Confetti count={60} />
      <main className="flex-1 grid place-items-center p-4">
        <motion.div className="card p-6 sm:p-8 max-w-lg w-full flex flex-col items-center gap-4 text-center" initial={{ scale: 0.5, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
          <div className="relative">
            <Img src={`${import.meta.env.BASE_URL}assets/rewards/medal.webp`} alt="" className="w-32 sticker anim-wobble" fallback="🏅" />
          </div>
          <h2 className="font-display font-bold text-4xl">{t('ui.testComplete')}</h2>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4, type: 'spring' }}><Stars n={r.stars} size="size-14" /></motion.div>
          <p className="font-display text-2xl font-semibold">{t('ui.youEarned', { n: r.gained })}</p>
          {r.levelUp && <p className="bg-leaf/30 rounded-full px-4 py-1 text-lg">🚀 {t('ui.levelUp')}</p>}
          {r.struggled && <p className="bg-sky/30 rounded-2xl px-4 py-2 text-lg">💙 {t('ui.easierQuestions')}</p>}
          <div className="flex flex-wrap justify-center gap-3">
            {r.sticker && (
              <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }} className="flex flex-col items-center bg-paper rounded-3xl p-2 border-3 border-sun">
                <Img src={pic(r.sticker)} alt="" className="size-20 object-contain sticker" />
                <span className="text-sm font-display font-semibold">{t('ui.newSticker')}</span>
              </motion.div>
            )}
            {r.badges.map((b) => (
              <motion.div key={b} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9 }} className="flex flex-col items-center bg-paper rounded-3xl p-2 border-3 border-grape max-w-32">
                <Img src={`${import.meta.env.BASE_URL}assets/rewards/trophy.webp`} alt="" className="size-20 object-contain sticker" fallback="🏆" />
                <span className="text-sm font-display font-semibold">{t('ui.newBadge')}<br />{t(`badges.${b}`)}</span>
              </motion.div>
            ))}
            {r.costumes.map((c) => (
              <motion.div key={c} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.1 }} className="flex flex-col items-center bg-paper rounded-3xl p-2 border-3 border-coral max-w-32">
                <div className="size-20"><Costume id={c} standalone /></div>
                <span className="text-sm font-display font-semibold">{t('ui.newCostume')}<br />{t(`costumes.${c}`)}</span>
              </motion.div>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full mt-2">
            <Btn variant="sun" icon={<RotateCcw className="size-5" />} onClick={onRetry}>{t('ui.playAgain')}</Btn>
            <Btn variant="leaf" icon={<BookOpen className="size-5" />} onClick={onLearn}>{r.struggled ? t('ui.learnAgain') : t('ui.backToWorld')}</Btn>
            <Btn variant="teal" icon={<MapIcon className="size-5" />} onClick={onMap}>{t('ui.backToMap')}</Btn>
          </div>
        </motion.div>
      </main>
      <Mascot pose="happy" className="fixed bottom-2 start-2 w-28 sm:w-40 pointer-events-none" />
      <span className="sr-only">{w}</span>
    </Scene>
  );
}
