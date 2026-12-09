import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { PencilLine, Gamepad2, Lock } from 'lucide-react';
import { Scene } from '../components/Scene';
import { TopBar } from '../components/TopBar';
import { Img } from '../components/Img';
import { Btn } from '../components/Btn';
import { Mascot } from '../components/Mascot';
import { StatusPill, Stars } from '../components/StatusPill';
import { useI18n } from '../i18n/I18nProvider';
import { useStore } from '../store/store';
import { WORLDS, GAMES, GAME_LOOK, img } from '../content/data';
import { worldInfo, lessonStatus, evalBadges } from '../content/progress';
import { useNarrator } from '../audio/useNarrator';
import { LessonIcon } from '../lessons/LessonIcon';

export default function WorldScreen() {
  const { id } = useParams();
  const nav = useNavigate();
  const { t, v } = useI18n();
  const { progress, update } = useStore();
  const n = useNarrator();
  const w = WORLDS.find((x) => x.id === id);
  useEffect(() => {
    if (!w) return;
    update((p) => { if (p.visited.includes(w.id)) return p; const q = { ...p, visited: [...p.visited, w.id] }; return { ...q, badges: evalBadges(q).list }; });
    n.say(`${v.t(`worlds.${w.id}.name`)}. ${v.t(`worlds.${w.id}.tagline`)}`, { auto: true });
  }, [w?.id, v]); // eslint-disable-line
  if (!w) return <Navigate to="/map" replace />;
  const info = worldInfo(w, progress);
  const games = GAMES.filter((g) => GAME_LOOK[g].world === w.id);

  return (
    <Scene bg={w.bg} tint="linear-gradient(rgba(255,250,241,0.1), rgba(255,250,241,0.5))">
      <TopBar back="/map" title={t(`worlds.${w.id}.name`)} light />
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pb-8 flex flex-col gap-4">
        <div className="card p-3 sm:p-4 flex items-center gap-3">
          <Mascot pose="read" className="w-20 sm:w-28 shrink-0" />
          <div className="flex-1">
            <p className="font-display text-xl sm:text-2xl font-semibold leading-tight">{t(`worlds.${w.id}.tagline`)}</p>
            <p className="text-ink-soft">{t('ui.chooseLesson')} · {t('ui.levelN', { n: info.level })}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {w.lessons.map((l, i) => {
            const st = lessonStatus(l.id, progress);
            return (
              <motion.button key={l.id} onClick={() => nav(`/lesson/${l.id}`)} initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}
                whileTap={{ scale: 0.97 }} className="tile bg-paper p-3 flex items-center gap-3 text-start">
                <div className="size-20 sm:size-24 shrink-0 rounded-2xl grid place-items-center overflow-hidden" style={{ background: w.soft }}>
                  <LessonIcon lesson={l} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="block text-sm font-bold" style={{ color: w.dark }}>{i + 1}</span>
                  <span className="block font-display font-bold text-xl leading-tight">{t(`lessons.${l.id}.title`)}</span>
                  <StatusPill status={st} className="mt-1" />
                </div>
              </motion.button>
            );
          })}
        </div>
        <div className="card p-4 flex flex-col sm:flex-row items-center gap-4" style={{ background: w.soft }}>
          <Img src={img('rewards/medal')} alt="" className="w-20 sticker anim-wobble" fallback="🏅" />
          <div className="flex-1 text-center sm:text-start">
            <p className="font-display font-bold text-2xl">{t('ui.test')}</p>
            <Stars n={info.stars} size="size-7" />
            {!info.testOpen && <p className="text-ink-soft flex items-center gap-1 justify-center sm:justify-start"><Lock className="size-4" />{t('ui.testLocked')}</p>}
          </div>
          <Btn size="lg" variant="sun" disabled={!info.testOpen} icon={<PencilLine className="size-7" />} onClick={() => nav(`/test/${w.id}`)}>{t('ui.takeTest')}</Btn>
        </div>
        {games.length > 0 && (
          <div className="flex flex-wrap gap-3 justify-center">
            {games.map((g) => (
              <Btn key={g} variant="grape" icon={<Gamepad2 className="size-6" />} onClick={() => nav(`/game/${g}`)}>{t(`games.${g}.title`)}</Btn>
            ))}
          </div>
        )}
      </main>
    </Scene>
  );
}
