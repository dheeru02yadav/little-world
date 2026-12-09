import { Check, Volume2, VolumeX } from 'lucide-react';
import { LANGUAGES } from '../i18n/languages';
import { findVoice, useVoices } from '../audio/speech';
import { sfx } from '../audio/sfx';

/** Grid of all languages; optionally shows whether the device has a voice for each. */
export function LanguagePicker({ value, onChange, showVoice = false, accent = '#3fb0c0' }: { value: string; onChange: (code: string) => void; showVoice?: boolean; accent?: string }) {
  useVoices();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-72 overflow-y-auto scroll-soft p-1" role="radiogroup">
      {LANGUAGES.map((l) => {
        const on = l.code === value;
        const voice = showVoice ? !!findVoice(l.code) : null;
        return (
          <button key={l.code} role="radio" aria-checked={on} onClick={() => { sfx.tap(); onChange(l.code); }}
            className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-start border-3 transition-colors ${on ? 'text-white' : 'bg-paper border-ink/10 hover:border-ink/30'}`}
            style={on ? { background: accent, borderColor: 'rgba(91,58,41,0.6)' } : undefined}>
            <span className="flex-1 min-w-0">
              <span className="block font-display font-semibold text-lg leading-tight truncate" lang={l.locale} dir={l.dir}>{l.native}</span>
              <span className={`block text-xs leading-tight ${on ? 'text-white/90' : 'text-ink-soft'}`}>{l.name}</span>
            </span>
            {voice !== null && (voice ? <Volume2 className="size-4 shrink-0 opacity-80" aria-label="voice available" /> : <VolumeX className="size-4 shrink-0 opacity-40" aria-label="no voice" />)}
            {on && <Check className="size-5 shrink-0" strokeWidth={3} />}
          </button>
        );
      })}
    </div>
  );
}
