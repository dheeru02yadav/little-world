import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../store/store';
import { useI18n } from '../i18n/I18nProvider';
import { findVoice, speak, speakSequence, stopSpeech, pauseSpeech, resumeSpeech, speechSupported, useVoices } from './speech';

export type Part = { text: string; lang?: string };

/** Narration in the chosen VOICE language, respecting parent settings. */
export function useNarrator() {
  const { settings } = useStore();
  const { voiceLang } = useI18n();
  useVoices();
  const [state, setState] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const last = useRef<Part[]>([]);
  const available = speechSupported && !!findVoice(voiceLang);

  const say = useCallback((parts: Part[] | string, opts: { auto?: boolean } = {}) => {
    const list = typeof parts === 'string' ? [{ text: parts }] : parts;
    last.current = list;
    if (!settings.narration) return false;
    if (opts.auto && !settings.autoRead) return false;
    const ok = speakSequence(list.map((p) => ({ text: p.text, lang: p.lang ?? voiceLang })), {
      rate: settings.rate,
      onStart: () => setState('speaking'),
      onEnd: () => setState('idle'),
    });
    return ok;
  }, [settings.narration, settings.autoRead, settings.rate, voiceLang]);

  const repeat = useCallback(() => say(last.current), [say]);
  const pause = useCallback(() => { pauseSpeech(); setState('paused'); }, []);
  const resume = useCallback(() => { resumeSpeech(); setState('speaking'); }, []);
  const stop = useCallback(() => { stopSpeech(); setState('idle'); }, []);
  useEffect(() => () => stopSpeech(), []);
  /** speak one word in a specific language, e.g. an English letter name */
  const word = useCallback((text: string, lang: string) => settings.narration && speak(text, lang, { rate: settings.rate }), [settings.narration, settings.rate]);
  return { say, repeat, pause, resume, stop, word, state, available, enabled: settings.narration };
}
