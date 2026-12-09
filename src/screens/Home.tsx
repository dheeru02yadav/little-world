import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Settings, Languages, Gift, Map as MapIcon, Play, BookOpen, Gamepad2, BarChart3 } from 'lucide-react';
import { useEffect } from 'react';
import { Scene } from '../components/Scene';
import { Mascot } from '../components/Mascot';
import { Logo } from '../components/Logo';
import { Btn, IconBtn } from '../components/Btn';
import { useI18n } from '../i18n/I18nProvider';
import { useStore } from '../store/store';
import { useNarrator } from '../audio/useNarrator';
import { WORLDS } from '../content/data';
import { Star } from 'lucide-react';

export default function Home() {
  const nav = useNavigate();
  const { t, v } = useI18n();
  const { progress } = useStore();
  const n = useNarrator();
  useEffect(() => { const id = setTimeout(() => n.say(v.t('ui.hello'), { auto: true }), 700); return () => clearTimeout(id); }, [v]); // eslint-disable-line

  const firstUnfinished = WORLDS.flatMap((w) => w.lessons).find((l) => !progress.lessons[l.id]?.done);
  const start = () => nav(progress.last ?? (firstUnfinished ? `/lesson/${firstUnfinished.id}` : '/map'));
  const totalLessons = WORLDS.reduce((a, w) => a + w.lessons.length, 0);
  const done = Object.values(progress.lessons).filter((l) => l.done).length;
  const pct = Math.round((done / totalLessons) * 100);
  const hasProgress = done > 0 || progress.last;

  return (
    <Scene bg="backgrounds/home" tint="linear-gradient(rgba(251,243,228,0.05) 0%, rgba(251,243,228,0.15) 45%, rgba(251,243,228,0.55) 100%)">
      <header className="flex items-center gap-3 px-4 pt-[max(0.9rem,env(safe-area-inset-top))]">
        <div className="flex-1 flex items-center gap-2 bg-paper/90 rounded-full ps-2 pe-3 py-1.5 max-w-60 border-3 border-ink/15" title={t('ui.progress')}>
          <Star className="size-8 fill-sun text-sun-dark shrink-0" strokeWidth={2.2} />
          <div className="flex-1 h-3.5 rounded-full bg-ink/15 overflow-hidden">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-sun to-[#ffa040]" initial={{ width: 0 }} animate={{ width: `${Math.max(pct, 4)}%` }} transition={{ duration: 1 }} />
          </div>
          <span className="font-display font-bold tabular-nums">{progress.stars}</span>
        </div>
        <IconBtn label={t('ui.languageSettings')} variant="grape" onClick={() => nav('/parent?to=lang')}><Languages className="size-7" /></IconBtn>
        <IconBtn label={t('ui.parentArea')} variant="cream" onClick={() => nav('/parent')}><Settings className="size-7" /></IconBtn>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center gap-2 px-4 pb-6 text-center">
        <motion.p initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display font-bold text-3xl sm:text-4xl text-ink drop-shadow-[0_2px_0_#fff]">{t('ui.welcome')}</motion.p>
        <div className="flex items-end justify-center gap-2 sm:gap-6">
          <Mascot pose="wave" className="w-40 sm:w-56 md:w-64" />
          <Logo className="text-[3.4rem] sm:text-[5.2rem] md:text-[6rem] mb-4" />
        </div>
        <p className="font-display text-xl sm:text-2xl text-ink bg-paper/80 rounded-full px-5 py-1 -mt-1">{t('ui.tagline')}</p>

        <div className="mt-4 flex flex-col items-center gap-4 w-full max-w-md">
          <Btn size="xl" variant="teal" className="w-full" icon={<Play className="size-8 fill-white" />} onClick={() => nav(firstUnfinished ? `/lesson/${firstUnfinished.id}` : '/map')}>{t('ui.startLearning')}</Btn>
          {hasProgress && <Btn size="lg" variant="peach" className="w-full" icon={<BookOpen className="size-7" />} onClick={start}>{t('ui.continueLearning')}</Btn>}
          <div className="grid grid-cols-2 gap-3 w-full">
            <Btn variant="leaf" icon={<MapIcon className="size-6" />} onClick={() => nav('/map')}>{t('ui.exploreWorld')}</Btn>
            <Btn variant="sun" icon={<Gift className="size-6" />} onClick={() => nav('/rewards')}>{t('ui.myRewards')}</Btn>
            <Btn variant="grape" icon={<Gamepad2 className="size-6" />} onClick={() => nav('/games')}>{t('ui.games')}</Btn>
            <Btn variant="coral" icon={<BarChart3 className="size-6" />} onClick={() => nav('/progress')}>{t('ui.progress')}</Btn>
          </div>
        </div>
      </main>
    </Scene>
  );
}
