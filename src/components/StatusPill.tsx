import { useI18n } from '../i18n/I18nProvider';
import type { Status } from '../content/progress';

const LOOK: Record<Status, string> = {
  notStarted: 'bg-white/90 text-ink-soft',
  inProgress: 'bg-sky text-ink',
  readyForTest: 'bg-sun text-ink animate-pulse',
  completed: 'bg-leaf text-white',
};
const ICON: Record<Status, string> = { notStarted: '✨', inProgress: '📖', readyForTest: '📝', completed: '✅' };

export function StatusPill({ status, className = '' }: { status: Status; className?: string }) {
  const { t } = useI18n();
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-display font-semibold border-2 border-ink/20 ${LOOK[status]} ${className}`}><span aria-hidden>{ICON[status]}</span>{t(`ui.${status}`)}</span>;
}

export function Stars({ n, max = 3, size = 'size-5' }: { n: number; max?: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n}/${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className={size}><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill={i < n ? '#ffcf4a' : '#e8dccb'} stroke={i < n ? '#b88a12' : '#c9b49a'} strokeWidth="1.6" strokeLinejoin="round" /></svg>
      ))}
    </span>
  );
}
