import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import en from './locales/en.json';
import { byCode } from './languages';
import { loadScriptFont } from './fonts';
import { useStore } from '../store/store';

export type Pack = typeof en;
type Vars = Record<string, string | number>;

const files = import.meta.glob<{ default: Pack }>(['./locales/*.json', '!./locales/en.json']);
const cache: Record<string, Pack> = { en };

async function loadPack(code: string): Promise<Pack> {
  if (cache[code]) return cache[code];
  const f = files[`./locales/${code}.json`];
  if (!f) return en;
  try { cache[code] = (await f()).default; } catch { return en; }
  return cache[code];
}

function lookup(pack: Pack, key: string): unknown {
  let cur: unknown = pack;
  for (const k of key.split('.')) {
    if (cur && typeof cur === 'object' && k in (cur as object)) cur = (cur as Record<string, unknown>)[k];
    else return undefined;
  }
  return cur;
}

export function fill(s: string, vars?: Vars) {
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`)) : s;
}

function makeT(pack: Pack) {
  const t = (key: string, vars?: Vars): string => {
    const v = lookup(pack, key) ?? lookup(en, key);
    return typeof v === 'string' ? fill(v, vars) : key;
  };
  const list = (key: string): string[] => {
    const v = lookup(pack, key) ?? lookup(en, key);
    return Array.isArray(v) ? (v as string[]) : [];
  };
  const pick = (key: string) => { const l = list(key); return l[Math.floor(Math.random() * l.length)] ?? ''; };
  const has = (key: string) => typeof (lookup(pack, key) ?? lookup(en, key)) === 'string';
  return { t, list, pick, has };
}
export type Translator = ReturnType<typeof makeT>;

interface Ctx extends Translator {
  /** translator in the VOICE language (used for narration) */
  v: Translator;
  textLang: string;
  voiceLang: string;
  dir: 'ltr' | 'rtl';
  ready: boolean;
}

const I18nCtx = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const { settings } = useStore();
  const [packs, setPacks] = useState<{ text: Pack; voice: Pack; ready: boolean }>({ text: en, voice: en, ready: false });

  useEffect(() => {
    let alive = true;
    Promise.all([loadPack(settings.textLang), loadPack(settings.voiceLang), loadScriptFont(byCode(settings.textLang).font)]).then(([text, voice]) => {
      if (alive) setPacks({ text, voice, ready: true });
    });
    return () => { alive = false; };
  }, [settings.textLang, settings.voiceLang]);

  const lang = byCode(settings.textLang);
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang.locale;
    html.dir = lang.dir;
    html.dataset.font = lang.font;
  }, [lang]);

  const value = useMemo<Ctx>(() => ({
    ...makeT(packs.text),
    v: makeT(packs.voice),
    textLang: settings.textLang,
    voiceLang: settings.voiceLang,
    dir: lang.dir,
    ready: packs.ready,
  }), [packs, settings.textLang, settings.voiceLang, lang.dir]);

  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n() {
  const c = useContext(I18nCtx);
  if (!c) throw new Error('useI18n outside provider');
  return c;
}

/** Format a number in the text language, with native digits alongside when the language has them. */
export function nativeDigits(n: number, code: string) {
  const l = byCode(code);
  if (!l.numbering) return null;
  try { return new Intl.NumberFormat(`${l.locale}-u-nu-${l.numbering}`, { useGrouping: false }).format(n); } catch { return null; }
}
