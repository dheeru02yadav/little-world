import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { sfx } from '../audio/sfx';

const VARIANTS = {
  teal: 'bg-teal text-white [--btn-shadow:#1f6c76]',
  sun: 'bg-sun text-ink [--btn-shadow:#b88a12]',
  leaf: 'bg-leaf text-white [--btn-shadow:#3d7d4a]',
  grape: 'bg-grape text-white [--btn-shadow:#6c49a3]',
  coral: 'bg-coral text-white [--btn-shadow:#b04a43]',
  cream: 'bg-paper text-ink [--btn-shadow:#c9b49a]',
  peach: 'bg-peach text-ink [--btn-shadow:#c99a70]',
} as const;
export type Variant = keyof typeof VARIANTS;

export function Btn({ variant = 'teal', size = 'md', icon, children, className = '', onClick, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' | 'xl'; icon?: ReactNode }) {
  const sz = { sm: 'px-4 py-1.5 text-lg gap-1.5', md: 'px-6 py-2.5 text-xl gap-2', lg: 'px-8 py-3 text-2xl gap-2.5', xl: 'px-10 py-4 text-3xl gap-3' }[size];
  return (
    <button
      {...rest}
      onClick={(e) => { sfx.tap(); onClick?.(e); }}
      className={`btn3d inline-flex items-center justify-center font-display font-semibold leading-tight disabled:opacity-50 disabled:pointer-events-none ${VARIANTS[variant]} ${sz} ${className}`}
    >
      {icon}
      {children != null && children !== false && <span className="empty:hidden contents">{children}</span>}
    </button>
  );
}

/** Round icon button (back, settings, close...) */
export function IconBtn({ children, label, variant = 'sun', className = '', onClick, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { label: string; variant?: Variant }) {
  return (
    <button {...rest} aria-label={label} title={label} onClick={(e) => { sfx.tap(); onClick?.(e); }}
      className={`btn3d grid place-items-center size-14 shrink-0 ${VARIANTS[variant]} ${className}`}>
      {children}
    </button>
  );
}
