import { useEffect, useState } from 'react';
import { byCode } from '../i18n/languages';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
export const speechSupported = !!synth && typeof SpeechSynthesisUtterance !== 'undefined';

let voices: SpeechSynthesisVoice[] = [];
const listeners = new Set<() => void>();
function refresh() {
  voices = synth?.getVoices() ?? [];
  listeners.forEach((l) => l());
}
if (synth) {
  refresh();
  synth.addEventListener?.('voiceschanged', refresh);
  // some browsers populate late without firing the event
  setTimeout(refresh, 400);
  setTimeout(refresh, 1500);
}

const norm = (s: string) => s.toLowerCase().replace('_', '-');

/** Best installed voice for one of our language codes, or null when the device has none. */
export function findVoice(code: string): SpeechSynthesisVoice | null {
  const tags = byCode(code).voice.map(norm);
  // never let a fallback tag of a different language (e.g. Sanskrit→Hindi) count unless nothing else exists
  for (const tag of tags) {
    const exact = voices.filter((v) => norm(v.lang) === tag);
    if (exact.length) return exact.find((v) => v.localService) ?? exact[0];
  }
  for (const tag of tags) {
    const base = tag.split('-')[0];
    const near = voices.filter((v) => norm(v.lang).split('-')[0] === base);
    if (near.length) return near.find((v) => v.localService) ?? near[0];
  }
  return null;
}

export function useVoices() {
  const [, setN] = useState(0);
  useEffect(() => { const l = () => setN((n) => n + 1); listeners.add(l); return () => { listeners.delete(l); }; }, []);
  return voices;
}

export interface SpeakOpts { rate?: number; onEnd?: () => void; onStart?: () => void }

let current: SpeechSynthesisUtterance | null = null;

/** Speak text in a language. Returns false if no voice is installed for it (nothing is spoken). */
export function speak(text: string, code: string, opts: SpeakOpts = {}): boolean {
  if (!speechSupported || !text) return false;
  const voice = findVoice(code);
  if (!voice) return false;
  synth!.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = opts.rate ?? 0.9;
  u.pitch = 1.1;
  u.onstart = () => opts.onStart?.();
  u.onend = () => { if (current === u) current = null; opts.onEnd?.(); };
  u.onerror = () => { if (current === u) current = null; opts.onEnd?.(); };
  current = u;
  // Chrome sometimes ignores speak() right after cancel()
  setTimeout(() => synth!.speak(u), 30);
  return true;
}

/** Speak several parts in sequence, each in its own language. */
export function speakSequence(parts: { text: string; lang: string }[], opts: SpeakOpts = {}) {
  const queue = parts.filter((p) => p.text && findVoice(p.lang));
  if (!queue.length) return false;
  let i = 0;
  const next = () => {
    if (i >= queue.length) return opts.onEnd?.();
    const p = queue[i++];
    speak(p.text, p.lang, { rate: opts.rate, onStart: i === 1 ? opts.onStart : undefined, onEnd: next });
  };
  next();
  return true;
}

export const stopSpeech = () => { current = null; synth?.cancel(); };
export const pauseSpeech = () => synth?.pause();
export const resumeSpeech = () => synth?.resume();
export const isSpeaking = () => !!synth?.speaking;
