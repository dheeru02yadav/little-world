import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Scene } from '../components/Scene';
import { TopBar } from '../components/TopBar';
import { Img } from '../components/Img';
import { StatusPill, Stars } from '../components/StatusPill';
import { useI18n } from '../i18n/I18nProvider';
import { useStore } from '../store/store';
import { WORLDS, img } from '../content/data';
import { worldInfo } from '../content/progress';
import { sfx } from '../audio/sfx';
import { useEffect } from 'react';
import { useNarrator } from '../audio/useNarrator';

// position of each world on the illustrated map (percent), matching the map art layout
const SPOTS: Record<string, { x: number; y: number }> = {
  alphabet: { x: 20, y: 22 }, numbers: { x: 78, y: 22 }, animals: { x: 22, y: 52 },
  food: { x: 78, y: 52 }, colors: { x: 22, y: 82 }, shapes: { x: 78, y: 82 },
};

export default function MapScreen() {
  const nav = useNavigate();
  const { t, v } = useI18n();
  const { progress } = useStore();
  const n = useNarrator();
  useEffect(() => { n.say(v.t('ui.adventureMap'), { auto: true }); }, [v]); // eslint-disable-line
  return (
    <Scene bg="backgrounds/map" tint="rgba(143,211,244,0.18)" className="bg-[#9fd8ef]">
      <TopBar back="/" title={t('ui.adventureMap')} light />
      <main className="relative flex-1 w-full max-w-5xl mx-auto px-3 pb-6">
        {/* dotted path between the worlds */}
        <svg className="absolute inset-0 size-full pointer-events-none hidden" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path d="M20 22 C50 10 50 34 78 22 S 50 52 22 52 S 50 66 78 52 S 50 94 22 82 S 60 70 78 82" fill="none" stroke="#fff6dc" strokeWidth="1.2" strokeDasharray="1.5 2" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 8 }} />
        </svg>
        <div className="relative grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-x-10 h-full content-center">
          {WORLDS.map((w, i) => {
            const info = worldInfo(w, progress);
            return (
              <motion.button key={w.id} onClick={() => { sfx.pop(); nav(`/world/${w.id}`); }}
                initial={{ y: 40, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ delay: 0.08 * i, type: 'spring', stiffness: 200, damping: 15 }}
                whileHover={{ y: -4 }} whileTap={{ scale: 0.96 }}
                className="tile bg-paper overflow-hidden text-start flex flex-col" data-spot={JSON.stringify(SPOTS[w.id])}>
                <div className="relative aspect-[16/9] overflow-hidden" style={{ background: w.soft }}>
                  <Img src={img(w.bg)} alt="" className="size-full object-cover" fallback=" " />
                  <Img src={img(w.hero)} alt="" className="absolute bottom-1 end-2 w-[34%] sticker anim-float" style={{ animationDelay: `${i * 0.3}s` }} />
                  <StatusPill status={info.status} className="absolute top-2 start-2" />
                </div>
                <div className="px-3 py-2 flex flex-col gap-0.5" style={{ borderTop: `5px solid ${w.color}` }}>
                  <span className="font-display font-bold text-lg sm:text-2xl leading-tight">{t(`worlds.${w.id}.name`)}</span>
                  <span className="hidden sm:block text-sm text-ink-soft leading-tight">{t(`worlds.${w.id}.tagline`)}</span>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <Stars n={info.stars} />
                    <span className="text-xs sm:text-sm font-semibold text-ink-soft">{t('ui.lessonsDone', { n: info.done, total: info.total })}</span>
                  </div>
                  <div className="h-2 rounded-full bg-ink/10 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${(info.done / info.total) * 100}%`, background: w.color }} /></div>
                </div>
              </motion.button>
            );
          })}
        </div>
        
      </main>
    </Scene>
  );
}
