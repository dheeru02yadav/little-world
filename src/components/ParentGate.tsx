import { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { rand, shuffle } from '../content/data';
import { sfx } from '../audio/sfx';

/** Simple grown-up check: a multiplication young children are unlikely to solve. */
export function ParentGate({ onPass }: { onPass: () => void }) {
  const { t } = useI18n();
  const [seed, setSeed] = useState(0);
  const { a, b, opts } = useMemo(() => {
    const a = rand(6, 9), b = rand(6, 9), ans = a * b;
    return { a, b, opts: shuffle([ans, ans + rand(1, 5), ans - rand(1, 5), ans + 10]) };
  }, [seed]);
  const [err, setErr] = useState(false);
  return (
    <div className="card p-6 max-w-md w-full mx-auto flex flex-col items-center gap-4 text-center">
      <div className="size-20 rounded-full bg-sun grid place-items-center border-4 border-ink/60"><Lock className="size-10" /></div>
      <h1 className="font-display font-bold text-3xl">{t('parent.gateTitle')}</h1>
      <p className="text-ink-soft">{t('parent.gateText')}</p>
      <p className="font-display font-bold text-4xl" dir="ltr">{t('parent.gateQuestion', { a, b })}</p>
      <div className="grid grid-cols-2 gap-3 w-full">
        {opts.map((o) => (
          <button key={o} onClick={() => { if (o === a * b) { sfx.correct(); onPass(); } else { sfx.soft(); setErr(true); setSeed(seed + 1); } }}
            className="btn3d bg-paper [--btn-shadow:#c9b49a] py-3 font-display font-bold text-3xl">{o}</button>
        ))}
      </div>
      {err && <p role="status" className="text-coral-dark">{t('parent.gateWrong')}</p>}
    </div>
  );
}
