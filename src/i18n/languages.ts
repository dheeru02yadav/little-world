// Registry of supported languages. To add a language: add an entry here and a
// matching src/i18n/locales/<code>.json (run `node scripts/check-i18n.mjs`).
export type FontKey =
  | 'latin' | 'devanagari' | 'bengali' | 'telugu' | 'tamil' | 'kannada' | 'malayalam'
  | 'gujarati' | 'gurmukhi' | 'odia' | 'arabic' | 'cyrillic' | 'thai' | 'japanese' | 'korean' | 'chinese';

export interface Language {
  code: string;          // file name / internal id
  name: string;          // English name
  native: string;        // name in its own language
  locale: string;        // BCP-47 tag used for Intl + speech
  voice: string[];       // speech-synthesis language tags to try, in order
  dir: 'ltr' | 'rtl';
  font: FontKey;
  numbering?: string;    // native digits (Intl numberingSystem), shown next to 0-9
}

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', native: 'English', locale: 'en-US', voice: ['en-US', 'en-GB', 'en-IN', 'en'], dir: 'ltr', font: 'latin' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', locale: 'hi-IN', voice: ['hi-IN', 'hi'], dir: 'ltr', font: 'devanagari', numbering: 'deva' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', locale: 'bn-IN', voice: ['bn-IN', 'bn-BD', 'bn'], dir: 'ltr', font: 'bengali', numbering: 'beng' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', locale: 'te-IN', voice: ['te-IN', 'te'], dir: 'ltr', font: 'telugu', numbering: 'telu' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', locale: 'mr-IN', voice: ['mr-IN', 'mr'], dir: 'ltr', font: 'devanagari', numbering: 'deva' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', locale: 'ta-IN', voice: ['ta-IN', 'ta-LK', 'ta'], dir: 'ltr', font: 'tamil' },
  { code: 'ur', name: 'Urdu', native: 'اردو', locale: 'ur-PK', voice: ['ur-PK', 'ur-IN', 'ur'], dir: 'rtl', font: 'arabic', numbering: 'arabext' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', locale: 'gu-IN', voice: ['gu-IN', 'gu'], dir: 'ltr', font: 'gujarati', numbering: 'gujr' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', locale: 'kn-IN', voice: ['kn-IN', 'kn'], dir: 'ltr', font: 'kannada', numbering: 'knda' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', locale: 'ml-IN', voice: ['ml-IN', 'ml'], dir: 'ltr', font: 'malayalam' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', locale: 'pa-IN', voice: ['pa-IN', 'pa-Guru-IN', 'pa'], dir: 'ltr', font: 'gurmukhi', numbering: 'guru' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', locale: 'or-IN', voice: ['or-IN', 'or'], dir: 'ltr', font: 'odia', numbering: 'orya' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া', locale: 'as-IN', voice: ['as-IN', 'as', 'bn-IN'], dir: 'ltr', font: 'bengali', numbering: 'beng' },
  { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', locale: 'sa-IN', voice: ['sa-IN', 'sa', 'hi-IN'], dir: 'ltr', font: 'devanagari', numbering: 'deva' },
  { code: 'es', name: 'Spanish', native: 'Español', locale: 'es-ES', voice: ['es-ES', 'es-MX', 'es-US', 'es'], dir: 'ltr', font: 'latin' },
  { code: 'fr', name: 'French', native: 'Français', locale: 'fr-FR', voice: ['fr-FR', 'fr-CA', 'fr'], dir: 'ltr', font: 'latin' },
  { code: 'de', name: 'German', native: 'Deutsch', locale: 'de-DE', voice: ['de-DE', 'de'], dir: 'ltr', font: 'latin' },
  { code: 'pt', name: 'Portuguese', native: 'Português', locale: 'pt-BR', voice: ['pt-BR', 'pt-PT', 'pt'], dir: 'ltr', font: 'latin' },
  { code: 'it', name: 'Italian', native: 'Italiano', locale: 'it-IT', voice: ['it-IT', 'it'], dir: 'ltr', font: 'latin' },
  { code: 'nl', name: 'Dutch', native: 'Nederlands', locale: 'nl-NL', voice: ['nl-NL', 'nl-BE', 'nl'], dir: 'ltr', font: 'latin' },
  { code: 'ru', name: 'Russian', native: 'Русский', locale: 'ru-RU', voice: ['ru-RU', 'ru'], dir: 'ltr', font: 'cyrillic' },
  { code: 'ar', name: 'Arabic', native: 'العربية', locale: 'ar', voice: ['ar-SA', 'ar-EG', 'ar-XA', 'ar'], dir: 'rtl', font: 'arabic', numbering: 'arab' },
  { code: 'zh', name: 'Chinese (Simplified)', native: '简体中文', locale: 'zh-CN', voice: ['zh-CN', 'cmn-Hans-CN', 'zh'], dir: 'ltr', font: 'chinese' },
  { code: 'ja', name: 'Japanese', native: '日本語', locale: 'ja-JP', voice: ['ja-JP', 'ja'], dir: 'ltr', font: 'japanese' },
  { code: 'ko', name: 'Korean', native: '한국어', locale: 'ko-KR', voice: ['ko-KR', 'ko'], dir: 'ltr', font: 'korean' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia', locale: 'id-ID', voice: ['id-ID', 'in-ID', 'id'], dir: 'ltr', font: 'latin' },
  { code: 'ms', name: 'Malay', native: 'Bahasa Melayu', locale: 'ms-MY', voice: ['ms-MY', 'ms'], dir: 'ltr', font: 'latin' },
  { code: 'th', name: 'Thai', native: 'ไทย', locale: 'th-TH', voice: ['th-TH', 'th'], dir: 'ltr', font: 'thai', numbering: 'thai' },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt', locale: 'vi-VN', voice: ['vi-VN', 'vi'], dir: 'ltr', font: 'cyrillic' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe', locale: 'tr-TR', voice: ['tr-TR', 'tr'], dir: 'ltr', font: 'latin' },
];

export const DEFAULT_LANG = 'en';
export const byCode = (code: string) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];

/** Match the device's preferred languages against the supported list (a guess, not detection of speech). */
export function detectDeviceLanguage(prefs: readonly string[] = navigator.languages ?? [navigator.language]): string | null {
  for (const p of prefs) {
    const tag = p.toLowerCase();
    const base = tag.split('-')[0];
    const hit = LANGUAGES.find((l) => l.locale.toLowerCase() === tag) ?? LANGUAGES.find((l) => l.code === base);
    if (hit) return hit.code;
  }
  return null;
}
