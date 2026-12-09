import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { detectDeviceLanguage, DEFAULT_LANG } from '../i18n/languages';

export interface Settings {
  textLang: string;
  voiceLang: string;
  detectedLang: string | null;
  setupDone: boolean;
  narration: boolean;
  autoRead: boolean;
  rate: number;
  sfx: boolean;
}

export interface Progress {
  lessons: Record<string, { done: boolean; step: number }>;
  tests: Record<string, { stars: number; best: number; count: number }>;
  level: Record<string, number>;
  stars: number;
  stickers: string[];
  badges: string[];
  wearing: string | null;
  visited: string[];
  games: string[];
  recent: { kind: 'lesson' | 'test' | 'game'; id: string; at: number }[];
  last: string | null;
}

const KEY_S = 'lw.settings.v1';
const KEY_P = 'lw.progress.v1';

const freshProgress = (): Progress => ({ lessons: {}, tests: {}, level: {}, stars: 0, stickers: [], badges: [], wearing: null, visited: [], games: [], recent: [], last: null });

function initialSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY_S);
    if (raw) return { ...defaults(), ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return defaults();
}
function defaults(): Settings {
  // First launch: written UI stays English; voice follows the device locale if we support it.
  const detected = typeof navigator !== 'undefined' ? detectDeviceLanguage() : null;
  return { textLang: DEFAULT_LANG, voiceLang: detected ?? DEFAULT_LANG, detectedLang: detected, setupDone: false, narration: true, autoRead: true, rate: 0.9, sfx: true };
}
function initialProgress(): Progress {
  try { const raw = localStorage.getItem(KEY_P); if (raw) return { ...freshProgress(), ...JSON.parse(raw) }; } catch { /* ignore */ }
  return freshProgress();
}

interface StoreCtx {
  settings: Settings;
  progress: Progress;
  setSettings: (patch: Partial<Settings>) => void;
  update: (fn: (p: Progress) => Progress) => void;
  reset: () => void;
}
const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [settings, setS] = useState<Settings>(initialSettings);
  const [progress, setP] = useState<Progress>(initialProgress);
  useEffect(() => { localStorage.setItem(KEY_S, JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem(KEY_P, JSON.stringify(progress)); }, [progress]);
  const setSettings = useCallback((patch: Partial<Settings>) => setS((s) => ({ ...s, ...patch })), []);
  const update = useCallback((fn: (p: Progress) => Progress) => setP(fn), []);
  const reset = useCallback(() => setP(freshProgress()), []);
  const value = useMemo(() => ({ settings, progress, setSettings, update, reset }), [settings, progress, setSettings, update, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}
