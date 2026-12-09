import type { FontKey } from './languages';
import '@fontsource/baloo-2/500.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';

// Script fonts load only when that language is chosen (cached by the service worker afterwards).
const loaders: Partial<Record<FontKey, () => Promise<unknown>>> = {
  bengali: () => Promise.all([import('@fontsource/baloo-da-2/500.css'), import('@fontsource/baloo-da-2/700.css')]),
  telugu: () => Promise.all([import('@fontsource/baloo-tammudu-2/500.css'), import('@fontsource/baloo-tammudu-2/700.css')]),
  tamil: () => Promise.all([import('@fontsource/baloo-thambi-2/500.css'), import('@fontsource/baloo-thambi-2/700.css')]),
  kannada: () => Promise.all([import('@fontsource/baloo-tamma-2/500.css'), import('@fontsource/baloo-tamma-2/700.css')]),
  malayalam: () => Promise.all([import('@fontsource/baloo-chettan-2/500.css'), import('@fontsource/baloo-chettan-2/700.css')]),
  gujarati: () => Promise.all([import('@fontsource/baloo-bhai-2/500.css'), import('@fontsource/baloo-bhai-2/700.css')]),
  gurmukhi: () => Promise.all([import('@fontsource/baloo-paaji-2/500.css'), import('@fontsource/baloo-paaji-2/700.css')]),
  odia: () => Promise.all([import('@fontsource/baloo-bhaina-2/500.css'), import('@fontsource/baloo-bhaina-2/700.css')]),
  arabic: () => Promise.all([import('@fontsource/baloo-bhaijaan-2/500.css'), import('@fontsource/baloo-bhaijaan-2/700.css')]),
  cyrillic: () => Promise.all([import('@fontsource/nunito/600.css'), import('@fontsource/nunito/800.css')]),
  thai: () => import('@fontsource/itim/400.css'),
  japanese: () => Promise.all([import('@fontsource/m-plus-rounded-1c/500.css'), import('@fontsource/m-plus-rounded-1c/800.css')]),
  korean: () => import('@fontsource/jua/400.css'),
};

export function loadScriptFont(key: FontKey) {
  return loaders[key]?.().catch(() => undefined);
}
