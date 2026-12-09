import { Scene } from '../components/Scene';
import { TopBar } from '../components/TopBar';
import { Mascot } from '../components/Mascot';
import { Stars } from '../components/StatusPill';
import { Img } from '../components/Img';
import { useI18n } from '../i18n/I18nProvider';
import { useStore } from '../store/store';
import { WORLDS, img } from '../content/data';
import { worldInfo, overallLevel } from '../content/progress';
import type { ReactNode } from 'react';

export function ProgressBody() {
  const { t } = useI18n();
  const { progress } = useStore();
  const lessonsDone = Object.values(progress.lessons).filter((l) => l.done).length;
  const total = WORLDS.reduce((a, w) => a + w.lessons.length, 0);
  const Stat = ({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) => (
    <div className="card p-3 flex items-center gap-3"><span className="text-4xl" aria-hidden>{icon}</span><div><p className="font-display font-bold text-3xl leading-none">{value}</p><p className="text-ink-soft leading-tight">{label}</p></div></div>
  );
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <Stat icon="📚" label={t('ui.lessonsCompleted')} value={`${lessonsDone}/${total}`} />
        <Stat icon="📝" label={t('ui.testsCompleted')} value={Object.keys(progress.tests).length} />
        <Stat icon="⭐" label={t('ui.totalStars')} value={progress.stars} />
        <Stat icon="🗺️" label={t('ui.worldsExplored')} value={`${progress.visited.length}/6`} />
        <Stat icon="🏅" label={t('ui.badgesCollected')} value={progress.badges.length} />
        <Stat icon="🚀" label={t('ui.currentLevel')} value={overallLevel(progress)} />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {WORLDS.map((w) => {
          const info = worldInfo(w, progress);
          return (
            <div key={w.id} className="card p-3 flex items-center gap-3">
              <Img src={img(w.hero)} alt="" className="size-14 object-contain" />
              <div className="flex-1">
                <p className="font-display font-bold text-lg leading-tight">{t(`worlds.${w.id}.name`)}</p>
                <div className="h-3 rounded-full bg-ink/10 overflow-hidden my-1"><div className="h-full rounded-full" style={{ width: `${(info.done / info.total) * 100}%`, background: w.color }} /></div>
                <p className="text-sm text-ink-soft">{t('ui.lessonsDone', { n: info.done, total: info.total })} · {t('ui.levelN', { n: info.level })}</p>
              </div>
              <Stars n={info.stars} />
            </div>
          );
        })}
      </div>
      <div className="card p-4">
        <p className="font-display font-bold text-xl mb-2">{t('ui.recent')}</p>
        {progress.recent.length === 0 ? <p className="text-ink-soft">{t('ui.nothingYet')}</p> : (
          <ul className="flex flex-col gap-1.5">
            {progress.recent.map((r) => (
              <li key={r.kind + r.id} className="flex items-center gap-2 text-lg">
                <span aria-hidden>{r.kind === 'lesson' ? '📖' : r.kind === 'test' ? '📝' : '🎮'}</span>
                <span>{r.kind === 'lesson' ? t(`lessons.${r.id}.title`) : r.kind === 'test' ? `${t(`worlds.${r.id}.name`)} · ${t('ui.test')}` : t(`games.${r.id}.title`)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function ProgressScreen() {
  const { t } = useI18n();
  return (
    <Scene bg="backgrounds/home" tint="rgba(251,243,228,0.75)">
      <TopBar back="/" title={t('ui.progress')} />
      <main className="flex-1 w-full max-w-4xl mx-auto px-3 pb-8 flex flex-col gap-3">
        <div className="flex items-center gap-3"><Mascot pose="cheer" className="w-24" /><p className="font-display text-2xl">{t('ui.tagline')}</p></div>
        <ProgressBody />
      </main>
    </Scene>
  );
}
