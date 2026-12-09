import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Flag, PencilLine } from 'lucide-react';
import { Scene } from '../components/Scene';
import { TopBar } from '../components/TopBar';
import { Btn } from '../components/Btn';
import { Mascot } from '../components/Mascot';
import { ListenBar } from '../components/ListenBar';
import { Confetti } from '../components/Celebrate';
import { useI18n } from '../i18n/I18nProvider';
import { useStore } from '../store/store';
import { lessonById, worldById } from '../content/data';
import { buildPages } from '../lessons/pages';
import { evalBadges, pushRecent } from '../content/progress';
import { useNarrator } from '../audio/useNarrator';
import { sfx } from '../audio/sfx';

export default function LessonScreen() {
  const { id = '' } = useParams();
  const lesson = lessonById(id);
  const nav = useNavigate();
  const { t, v, dir } = useI18n();
  const { progress, update } = useStore();
  const n = useNarrator();
  const pages = useMemo(() => (lesson ? buildPages(lesson) : []), [lesson]);
  const saved = progress.lessons[id];
  // page -1 = intro
  const [page, setPage] = useState(() => (saved && !saved.done && saved.step > 0 ? Math.min(saved.step, pages.length - 1) : -1));
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!lesson) return;
    update((p) => ({ ...p, last: `/lesson/${id}`, lessons: { ...p.lessons, [id]: { done: p.lessons[id]?.done ?? false, step: Math.max(page, 0) } } }));
  }, [page, id]); // eslint-disable-line

  const speech = useMemo(() => {
    if (!lesson) return [];
    if (page < 0) return [{ text: v.t(`lessons.${id}.title`) }, { text: v.t(`lessons.${id}.intro`) }];
    return pages[page]?.speech(v) ?? [];
  }, [page, v, lesson, pages, id]);
  useEffect(() => { if (!finished) { const h = setTimeout(() => n.say(speech, { auto: true }), 350); return () => clearTimeout(h); } }, [speech]); // eslint-disable-line

  if (!lesson) return <Navigate to="/map" replace />;
  const w = worldById(lesson.world);
  const last = page === pages.length - 1;
  const ctx = { say: (p: Parameters<typeof n.say>[0]) => n.say(p), word: n.word };

  const finish = () => {
    sfx.fanfare();
    setFinished(true);
    n.say(v.pick('feedback.finished'));
    update((p) => {
      const first = !p.lessons[id]?.done;
      const q = { ...p, stars: p.stars + (first ? 1 : 0), lessons: { ...p.lessons, [id]: { done: true, step: 0 } }, recent: pushRecent(p, 'lesson', id), last: null };
      return { ...q, badges: evalBadges(q).list };
    });
  };
  const nextLesson = w.lessons[w.lessons.indexOf(lesson) + 1];
  const Prev = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const Next = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <Scene bg={w.bg} tint="linear-gradient(rgba(255,250,241,0.35), rgba(255,250,241,0.65))">
      <TopBar back={`/world/${w.id}`} title={t(`lessons.${id}.title`)} />
      {/* progress dots */}
      <div className="flex justify-center gap-1.5 px-4 flex-wrap" aria-label={t('ui.questionOf', { n: page + 2, total: pages.length + 1 })}>
        {[-1, ...pages.map((_, i) => i)].map((i) => (
          <span key={i} className="h-3 rounded-full transition-all border-2 border-ink/20" style={{ width: i === page ? 28 : 12, background: i <= page ? w.color : '#fff' }} />
        ))}
      </div>

      <main className="flex-1 w-full min-w-0 max-w-5xl mx-auto px-3 py-4 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.section key={page} className="card flex-1 min-w-0 overflow-hidden p-3 sm:p-6 flex flex-col items-center justify-center gap-4 min-h-[55vh]"
            initial={{ x: dir === 'rtl' ? -60 : 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: dir === 'rtl' ? 60 : -60, opacity: 0 }} transition={{ duration: 0.25 }}>
            {page < 0 ? (
              <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-start">
                <Mascot pose="read" className="w-40 sm:w-56" />
                <div className="flex flex-col gap-3 max-w-lg">
                  <h2 className="font-display font-bold text-4xl sm:text-5xl" style={{ color: w.dark }}>{t(`lessons.${id}.title`)}</h2>
                  <p className="text-2xl leading-snug">{t(`lessons.${id}.intro`)}</p>
                </div>
              </div>
            ) : pages[page].render(ctx)}
          </motion.section>
        </AnimatePresence>

        <div className="mt-4 flex items-center justify-between gap-3 safe-pb">
          <Btn variant="cream" disabled={page < 0} aria-label={t('ui.previous')} icon={<Prev className="size-6" strokeWidth={3} />} onClick={() => setPage(page - 1)} className="!px-3 sm:!px-6"><span className="hidden sm:inline">{t('ui.previous')}</span></Btn>
          <ListenBar n={n} parts={speech} compact={typeof window !== "undefined" && window.innerWidth < 640} />
          {last
            ? <Btn variant="leaf" size="lg" icon={<Flag className="size-6" />} onClick={finish}>{t('ui.finishLearning')}</Btn>
            : <Btn variant="sun" size="lg" onClick={() => setPage(page + 1)}><span className="inline-flex items-center gap-2">{t('ui.next')}<Next className="size-6" strokeWidth={3} /></span></Btn>}
        </div>
      </main>

      <AnimatePresence>
        {finished && (
          <motion.div className="fixed inset-0 z-40 grid place-items-center bg-ink/40 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Confetti />
            <motion.div className="card p-6 sm:p-8 max-w-md w-full flex flex-col items-center gap-4 text-center" initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
              <Mascot pose="happy" className="w-40" />
              <h2 className="font-display font-bold text-4xl">{t('ui.lessonComplete')}</h2>
              <p className="text-xl">⭐ +1</p>
              <Btn size="lg" variant="sun" className="w-full" icon={<PencilLine className="size-7" />} onClick={() => nav(`/test/${w.id}`)}>{t('ui.takeTest')}</Btn>
              {nextLesson && <Btn variant="teal" className="w-full" onClick={() => nav(`/lesson/${nextLesson.id}`)}>{t('ui.next')}: {t(`lessons.${nextLesson.id}.title`)}</Btn>}
              <Btn variant="cream" className="w-full" onClick={() => nav(`/world/${w.id}`)}>{t('ui.backToWorld')}</Btn>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Scene>
  );
}
