import { Volume2, RotateCcw, Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import type { useNarrator, Part } from '../audio/useNarrator';
import { speechSupported } from '../audio/speech';

type N = ReturnType<typeof useNarrator>;

/** Listen / Repeat / Pause controls with an honest notice when no voice exists. */
export function ListenBar({ n, parts, compact = false }: { n: N; parts: Part[] | string; compact?: boolean }) {
  const { t } = useI18n();
  const [notice, setNotice] = useState(false);
  if (!n.enabled) return null;
  const listen = () => { const ok = n.say(parts); if (!ok) setNotice(true); };
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        <button onClick={listen} className="btn3d bg-teal text-white [--btn-shadow:#1f6c76] inline-flex items-center gap-2 px-5 py-2 text-xl font-display font-semibold">
          <Volume2 className="size-6" />{!compact && <span>{t('ui.listen')}</span>}
        </button>
        {n.state === 'speaking' && (
          <button onClick={n.pause} aria-label={t('ui.pause')} title={t('ui.pause')} className="btn3d bg-paper [--btn-shadow:#c9b49a] grid place-items-center size-12"><Pause className="size-6" /></button>
        )}
        {n.state === 'paused' && (
          <button onClick={n.resume} aria-label={t('ui.resume')} title={t('ui.resume')} className="btn3d bg-paper [--btn-shadow:#c9b49a] grid place-items-center size-12"><Play className="size-6" /></button>
        )}
        {n.state === 'idle' && !compact && (
          <button onClick={() => { if (!n.repeat()) setNotice(true); }} aria-label={t('ui.repeat')} title={t('ui.repeat')} className="btn3d bg-paper [--btn-shadow:#c9b49a] grid place-items-center size-12"><RotateCcw className="size-6" /></button>
        )}
      </div>
      {notice && (!n.available) && (
        <p role="status" className="max-w-xs text-center text-sm bg-sun/30 rounded-2xl px-3 py-1.5 text-ink">
          🔇 {speechSupported ? t('ui.noVoice') : t('ui.speechUnsupported')}
        </p>
      )}
    </div>
  );
}
