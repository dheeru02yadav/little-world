import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Languages, Mic } from 'lucide-react';
import { Scene } from '../components/Scene';
import { Mascot } from '../components/Mascot';
import { Btn } from '../components/Btn';
import { LanguagePicker } from '../components/LanguagePicker';
import { useStore } from '../store/store';
import { useI18n } from '../i18n/I18nProvider';
import { byCode } from '../i18n/languages';
import { speak, findVoice } from '../audio/speech';

/** Optional first-launch setup for a grown-up. Defaults: English text, device-language voice. */
export default function SetupScreen() {
  const nav = useNavigate();
  const { settings, setSettings } = useStore();
  const { t } = useI18n();
  const [voice, setVoice] = useState(settings.voiceLang);
  const finish = (save: boolean) => {
    setSettings(save ? { voiceLang: voice, setupDone: true } : { setupDone: true });
    nav('/', { replace: true });
  };
  return (
    <Scene bg="backgrounds/home" tint="rgba(251,243,228,0.7)">
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-6 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Mascot pose="read" className="w-24 sm:w-32 shrink-0" />
          <div>
            <h1 className="font-display font-bold text-3xl">{t('parent.setupTitle')}</h1>
            <p className="text-lg text-ink-soft leading-snug">{t('parent.setupText')}</p>
          </div>
        </div>

        <section className="card p-4 flex flex-col gap-2">
          <h2 className="font-display font-semibold text-xl flex items-center gap-2"><Languages className="size-6 text-grape-dark" />{t('parent.textLanguage')}</h2>
          <p className="text-sm text-ink-soft">{t('parent.textLanguageHelp')}</p>
          <LanguagePicker value={settings.textLang} onChange={(c) => setSettings({ textLang: c })} accent="#8a63c4" />
        </section>

        <section className="card p-4 flex flex-col gap-2">
          <h2 className="font-display font-semibold text-xl flex items-center gap-2"><Mic className="size-6 text-teal-dark" />{t('parent.voiceLanguage')}</h2>
          <p className="text-sm text-ink-soft">{t('parent.voiceLanguageHelp')}</p>
          {settings.detectedLang && (
            <p className="text-sm bg-sky/30 rounded-xl px-3 py-1.5">{t('parent.detected', { lang: byCode(settings.detectedLang).native })} — {t('parent.detectNote')}</p>
          )}
          <LanguagePicker value={voice} onChange={(c) => { setVoice(c); speak(byCode(c).native, c); }} showVoice />
          {!findVoice(voice) && <p className="text-sm bg-sun/30 rounded-xl px-3 py-1.5">🔇 {t('parent.voiceMissing')}</p>}
        </section>

        <div className="flex justify-end gap-3 pb-4">
          <Btn variant="cream" onClick={() => finish(false)}>{t('parent.skip')}</Btn>
          <Btn variant="teal" size="lg" onClick={() => finish(true)}>{t('parent.save')}</Btn>
        </div>
      </main>
    </Scene>
  );
}
