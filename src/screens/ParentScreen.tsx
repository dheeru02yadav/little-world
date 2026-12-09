import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Languages, Mic, Volume2, Music, Gauge, BookOpenCheck, Trash2, WifiOff, ShieldCheck, Download, LogOut } from 'lucide-react';
import { Scene } from '../components/Scene';
import { TopBar } from '../components/TopBar';
import { Btn } from '../components/Btn';
import { ParentGate } from '../components/ParentGate';
import { LanguagePicker } from '../components/LanguagePicker';
import { ProgressBody } from './ProgressScreen';
import { useI18n } from '../i18n/I18nProvider';
import { useStore } from '../store/store';
import { byCode } from '../i18n/languages';
import { findVoice, speak, speechSupported, useVoices } from '../audio/speech';

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative w-16 h-9 rounded-full border-3 border-ink/50 transition-colors shrink-0 ${on ? 'bg-leaf' : 'bg-coral/70'}`}>
      <span className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition-all ${on ? 'start-[calc(100%-1.75rem)]' : 'start-0.5'}`} />
    </button>
  );
}
function Row({ icon, title, help, children }: { icon: ReactNode; title: string; help?: string; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="text-teal-dark">{icon}</span>
      <div className="flex-1"><p className="font-display font-semibold text-lg leading-tight">{title}</p>{help && <p className="text-sm text-ink-soft leading-tight">{help}</p>}</div>
      {children}
    </div>
  );
}

type BIPEvent = Event & { prompt: () => Promise<void> };

export default function ParentScreen() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { t, voiceLang } = useI18n();
  const { settings, setSettings, reset } = useStore();
  useVoices();
  const [pass, setPass] = useState(() => sessionStorage.getItem('lw.gate') === '1');
  const [confirm, setConfirm] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [offline, setOffline] = useState<'ready' | 'pending' | 'unsupported'>('pending');
  const [install, setInstall] = useState<BIPEvent | null>(null);
  const langRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) { setOffline('unsupported'); return; }
    navigator.serviceWorker.getRegistration().then((r) => { if (!r) { setOffline(import.meta.env.DEV ? 'unsupported' : 'pending'); return; } navigator.serviceWorker.ready.then(() => setOffline('ready')); });
    const h = (e: Event) => { e.preventDefault(); setInstall(e as BIPEvent); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  useEffect(() => { if (pass && params.get('to') === 'lang') setTimeout(() => langRef.current?.scrollIntoView({ behavior: 'smooth' }), 200); }, [pass, params]);

  if (!pass) return (
    <Scene bg="backgrounds/home" tint="rgba(251,243,228,0.75)">
      <TopBar back="/" title={t('ui.parentsOnly')} />
      <main className="flex-1 grid place-items-center p-4"><ParentGate onPass={() => { sessionStorage.setItem('lw.gate', '1'); setPass(true); }} /></main>
    </Scene>
  );

  const hasVoice = !!findVoice(settings.voiceLang);
  return (
    <Scene tint="">
      <TopBar back={() => { sessionStorage.removeItem('lw.gate'); nav('/'); }} title={t('parent.title')} />
      <main className="flex-1 w-full max-w-4xl mx-auto px-3 pb-10 flex flex-col gap-4">
        <section ref={langRef} className="card p-4 flex flex-col gap-2">
          <h2 className="font-display font-bold text-2xl flex items-center gap-2"><Languages className="text-grape-dark" />{t('parent.textLanguage')}</h2>
          <p className="text-ink-soft">{t('parent.textLanguageHelp')}</p>
          <LanguagePicker value={settings.textLang} onChange={(c) => setSettings({ textLang: c })} accent="#8a63c4" />
        </section>

        <section className="card p-4 flex flex-col gap-2">
          <h2 className="font-display font-bold text-2xl flex items-center gap-2"><Mic className="text-teal-dark" />{t('parent.voiceLanguage')}</h2>
          <p className="text-ink-soft">{t('parent.voiceLanguageHelp')}</p>
          {settings.detectedLang && <p className="text-sm bg-sky/30 rounded-xl px-3 py-1.5">{t('parent.detected', { lang: byCode(settings.detectedLang).native })} — {t('parent.detectNote')}</p>}
          <LanguagePicker value={settings.voiceLang} onChange={(c) => setSettings({ voiceLang: c })} showVoice />
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <span className={`rounded-full px-3 py-1 text-sm ${hasVoice ? 'bg-leaf/30' : 'bg-sun/40'}`}>{hasVoice ? `✓ ${t('parent.voiceAvailable')}: ${findVoice(settings.voiceLang)?.name}` : `🔇 ${speechSupported ? t('parent.voiceMissing') : t('ui.speechUnsupported')}`}</span>
            <Btn size="sm" variant="teal" icon={<Volume2 className="size-5" />} disabled={!hasVoice} onClick={() => speak(byCode(voiceLang).native, voiceLang, { rate: settings.rate })}>{t('parent.testVoice')}</Btn>
          </div>
        </section>

        <section className="card p-4 divide-y-2 divide-ink/5">
          <Row icon={<Volume2 />} title={t('parent.narration')} help={t('parent.narrationHelp')}><Toggle label={t('parent.narration')} on={settings.narration} onChange={(v) => setSettings({ narration: v })} /></Row>
          <Row icon={<BookOpenCheck />} title={t('parent.autoRead')} help={t('parent.autoReadHelp')}><Toggle label={t('parent.autoRead')} on={settings.autoRead} onChange={(v) => setSettings({ autoRead: v })} /></Row>
          <Row icon={<Gauge />} title={t('parent.speechRate')}>
            <div className="flex gap-2">
              <Btn size="sm" variant={settings.rate < 0.85 ? 'teal' : 'cream'} onClick={() => setSettings({ rate: 0.7 })}>{t('parent.slow')}</Btn>
              <Btn size="sm" variant={settings.rate >= 0.85 ? 'teal' : 'cream'} onClick={() => setSettings({ rate: 0.9 })}>{t('parent.normal')}</Btn>
            </div>
          </Row>
          <Row icon={<Music />} title={t('parent.soundEffects')}><Toggle label={t('parent.soundEffects')} on={settings.sfx} onChange={(v) => setSettings({ sfx: v })} /></Row>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-display font-bold text-2xl px-1">{t('parent.progressTitle')}</h2>
          <ProgressBody />
          <div className="card p-4 flex flex-wrap items-center gap-3">
            {!confirm ? <Btn variant="coral" icon={<Trash2 className="size-5" />} onClick={() => { setConfirm(true); setResetDone(false); }}>{t('parent.resetProgress')}</Btn> : (
              <div className="flex flex-col gap-2">
                <p className="font-semibold">{t('parent.resetConfirm')}</p>
                <div className="flex gap-2">
                  <Btn variant="coral" onClick={() => { reset(); setConfirm(false); setResetDone(true); }}>{t('parent.resetYes')}</Btn>
                  <Btn variant="cream" onClick={() => setConfirm(false)}>{t('parent.resetNo')}</Btn>
                </div>
              </div>
            )}
            {resetDone && <p role="status" className="text-leaf-dark font-semibold">✓ {t('parent.resetDone')}</p>}
          </div>
        </section>

        <section className="card p-4 flex flex-col gap-2">
          <h2 className="font-display font-bold text-2xl flex items-center gap-2"><WifiOff className="text-teal-dark" />{t('parent.offlineTitle')}</h2>
          <p>{offline === 'ready' ? `✓ ${t('parent.offlineReady')}` : offline === 'pending' ? t('parent.offlinePending') : t('parent.offlineUnsupported')}</p>
          <p className="text-sm text-ink-soft">{t('parent.offlineVoiceNote')}</p>
          {install && <div className="flex items-center gap-3"><Btn variant="leaf" icon={<Download className="size-5" />} onClick={() => install.prompt()}>{t('parent.install')}</Btn><span className="text-sm text-ink-soft">{t('parent.installHelp')}</span></div>}
        </section>

        <section className="card p-4 flex flex-col gap-2">
          <h2 className="font-display font-bold text-2xl flex items-center gap-2"><ShieldCheck className="text-leaf-dark" />{t('parent.privacyTitle')}</h2>
          <p>{t('parent.privacy')}</p>
        </section>

        <Btn variant="sun" size="lg" className="self-center" icon={<LogOut className="size-6" />} onClick={() => { sessionStorage.removeItem('lw.gate'); nav('/'); }}>{t('parent.exit')}</Btn>
      </main>
    </Scene>
  );
}
