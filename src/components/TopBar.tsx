import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { IconBtn } from './Btn';
import { useStore } from '../store/store';
import { useI18n } from '../i18n/I18nProvider';

export function TopBar({ title, back, right, light = false }: { title?: ReactNode; back?: string | (() => void); right?: ReactNode; light?: boolean }) {
  const nav = useNavigate();
  const { progress } = useStore();
  const { t, dir } = useI18n();
  const Arrow = dir === 'rtl' ? ArrowRight : ArrowLeft;
  return (
    <header className="relative z-20 flex items-center gap-3 px-3 sm:px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
      {back !== undefined && (
        <IconBtn label={t('ui.back')} onClick={() => (typeof back === 'function' ? back() : nav(back))}>
          <Arrow className="size-7" strokeWidth={3} />
        </IconBtn>
      )}
      <h1 className={`flex-1 min-w-0 truncate font-display font-bold text-2xl sm:text-3xl ${light ? 'text-white drop-shadow-[0_2px_0_rgba(91,58,41,0.6)]' : 'text-ink'}`}>{title}</h1>
      {right}
      <div className="flex items-center gap-1.5 bg-paper/95 rounded-full ps-2 pe-4 py-1.5 border-3 border-ink/15 shadow-sm" aria-label={`${t('ui.stars')}: ${progress.stars}`}>
        <Star className="size-7 fill-sun text-sun-dark" strokeWidth={2.2} />
        <span className="font-display font-bold text-xl tabular-nums">{progress.stars}</span>
      </div>
    </header>
  );
}
