import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { useState } from 'react';
import { Scene } from '../components/Scene';
import { TopBar } from '../components/TopBar';
import { Img } from '../components/Img';
import { Mascot } from '../components/Mascot';
import { Costume } from '../components/Costume';
import { Btn } from '../components/Btn';
import { useI18n } from '../i18n/I18nProvider';
import { useStore } from '../store/store';
import { STICKERS, COSTUMES, WORLDS, pic, img } from '../content/data';
import { BADGE_IDS } from '../content/progress';
import { useNarrator } from '../audio/useNarrator';

const BADGE_PIC: Record<string, string> = { alphabet: 'alphabet/kite', numbers: 'animals/dolphin', animals: 'animals/lion', food: 'food/strawberry', colors: 'animals/parrot', shapes: 'shapes/starfish', firstLesson: 'rewards/star', stars25: 'rewards/chest', thinker: 'mascot/ellie-think', gamer: 'alphabet/ball', explorer: 'rewards/trophy' };

export default function RewardsScreen() {
  const { t, v } = useI18n();
  const { progress, update } = useStore();
  const n = useNarrator();
  const [tab, setTab] = useState<'stickers' | 'badges' | 'costumes'>('stickers');
  const howTo = (b: string) => (WORLDS.some((w) => w.id === b) ? t('badgeHow.world', { world: t(`worlds.${b}.name`) }) : t(`badgeHow.${b}`));
  return (
    <Scene bg="backgrounds/reward" tint="rgba(90,74,154,0.35)" className="bg-[#5a4a9a]">
      <TopBar back="/" title={t('ui.myRewards')} light />
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 pb-8 flex flex-col gap-4">
        <div className="flex justify-center gap-2 flex-wrap">
          {(['stickers', 'badges', 'costumes'] as const).map((k) => (
            <Btn key={k} variant={tab === k ? 'sun' : 'cream'} onClick={() => setTab(k)}>{t(`ui.${k}`)}</Btn>
          ))}
        </div>
        {tab === 'stickers' && (
          <section className="card p-4">
            <p className="font-display text-xl mb-3">{t('ui.stickers')}: {progress.stickers.length} / {STICKERS.length}</p>
            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3">
              {STICKERS.map((s, i) => {
                const have = progress.stickers.includes(s);
                return (
                  <motion.button key={s} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.015 }} disabled={!have} onClick={() => n.say(v.t(`items.${s}.name`))}
                    className={`aspect-square rounded-3xl grid place-items-center p-1.5 border-3 ${have ? 'bg-white border-sun' : 'bg-ink/5 border-dashed border-ink/20'}`} aria-label={have ? t(`items.${s}.name`) : '?'}>
                    {have ? <Img src={pic(s)} alt="" className="size-full object-contain sticker" /> : <Img src={pic(s)} alt="" className="size-full object-contain brightness-0 opacity-15" fallback="?" />}
                  </motion.button>
                );
              })}
            </div>
          </section>
        )}
        {tab === 'badges' && (
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {BADGE_IDS.map((b) => {
              const have = progress.badges.includes(b);
              return (
                <div key={b} className={`card p-3 flex flex-col items-center text-center gap-1 ${have ? '' : 'opacity-70'}`}>
                  <div className={`relative size-24 rounded-full grid place-items-center border-4 ${have ? 'bg-sun/40 border-sun-dark' : 'bg-ink/5 border-ink/15'}`}>
                    <Img src={img(BADGE_PIC[b])} alt="" className={`size-[78%] object-contain ${have ? 'sticker' : 'grayscale opacity-40'}`} />
                    {!have && <Lock className="absolute bottom-0 end-0 size-7 bg-paper rounded-full p-1" />}
                  </div>
                  <span className="font-display font-bold text-lg leading-tight">{t(`badges.${b}`)}</span>
                  <span className="text-sm text-ink-soft leading-tight">{howTo(b)}</span>
                </div>
              );
            })}
          </section>
        )}
        {tab === 'costumes' && (
          <section className="card p-4 flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-56 shrink-0"><Mascot pose="wave" /></div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 flex-1">
              {COSTUMES.map((c) => {
                const have = progress.stars >= c.stars;
                const on = progress.wearing === c.id;
                return (
                  <button key={c.id} disabled={!have} onClick={() => update((p) => ({ ...p, wearing: on ? null : c.id }))}
                    className={`tile p-2 flex flex-col items-center gap-1 ${on ? 'bg-sun' : have ? 'bg-white' : 'bg-ink/5 opacity-60'}`}>
                    <div className="size-20">{have ? <Costume id={c.id} standalone /> : <Lock className="size-10 m-5 text-ink/40" />}</div>
                    <span className="font-display font-semibold leading-tight">{t(`costumes.${c.id}`)}</span>
                    <span className="text-sm">{have ? (on ? t('ui.wearing') : t('ui.wear')) : `⭐ ${t('ui.unlockAt', { n: c.stars })}`}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </Scene>
  );
}
