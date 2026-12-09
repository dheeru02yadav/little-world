import type { ReactElement } from "react";
// Outfit overlays drawn in SVG, positioned for the "ellie-wave" pose (percent of the image box).
export function Costume({ id, standalone = false }: { id: string; standalone?: boolean }) {
  const box = standalone ? 'relative w-full h-full' : 'absolute inset-0 pointer-events-none';
  const art: Record<string, ReactElement> = {
    party: (
      <g transform="translate(50 12) scale(1.15)">
        <path d="M-9 13 L0 -12 L9 13 Z" fill="#ff8a80" stroke="#5b3a29" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M-6 5 L6 5 M-4 -1 L4 -1" stroke="#ffcf4a" strokeWidth="2.4" />
        <circle cx="0" cy="-13" r="3.2" fill="#ffcf4a" stroke="#5b3a29" strokeWidth="1.4" />
      </g>
    ),
    crown: (
      <g transform="translate(50 13.5)">
        <path d="M-13 8 L-13 -6 L-6 1 L0 -9 L6 1 L13 -6 L13 8 Z" fill="#ffcf4a" stroke="#5b3a29" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="0" cy="3" r="2.4" fill="#ef5350" /><circle cx="-7" cy="4" r="1.8" fill="#42a5f5" /><circle cx="7" cy="4" r="1.8" fill="#66bb6a" />
      </g>
    ),
    glasses: (
      <g transform="translate(50 33)" stroke="#5b3a29" strokeWidth="1.6">
        <rect x="-15" y="-5" width="12" height="9" rx="4" fill="#3d3434" opacity="0.88" />
        <rect x="3" y="-5" width="12" height="9" rx="4" fill="#3d3434" opacity="0.88" />
        <path d="M-3 -1 Q0 -3 3 -1" fill="none" />
        <path d="M-12 -3 l3 0" stroke="#fff" strokeWidth="1.2" /><path d="M6 -3 l3 0" stroke="#fff" strokeWidth="1.2" />
      </g>
    ),
    bow: (
      <g transform="translate(37 12) rotate(-15)">
        <path d="M0 0 L-10 -6 L-10 6 Z M0 0 L10 -6 L10 6 Z" fill="#f48fb1" stroke="#5b3a29" strokeWidth="1.5" strokeLinejoin="round" />
        <circle r="3" fill="#ff8fb8" stroke="#5b3a29" strokeWidth="1.4" />
      </g>
    ),
    scarf: (
      <g transform="translate(50 51)">
        <path d="M-17 -3 Q0 6 17 -3 L17 3 Q0 12 -17 3 Z" fill="#ef5350" stroke="#5b3a29" strokeWidth="1.5" />
        <path d="M8 3 L12 18 L6 18 L4 5 Z" fill="#ef5350" stroke="#5b3a29" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M-12 1 l0 4 M-4 4 l0 4 M4 4 l0 4" stroke="#fff" strokeWidth="1.6" />
      </g>
    ),
    cap: (
      <g transform="translate(50 14)">
        <path d="M-13 5 Q-13 -9 0 -9 Q13 -9 13 5 Z" fill="#7cc68a" stroke="#5b3a29" strokeWidth="1.6" />
        <path d="M5 5 Q16 4 22 7 Q14 9 5 8 Z" fill="#4f9b5e" stroke="#5b3a29" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="0" cy="-9" r="2" fill="#ffcf4a" stroke="#5b3a29" strokeWidth="1.2" />
      </g>
    ),
    cape: (
      <g transform="translate(50 52)">
        <path d="M-16 -4 Q-28 22 -22 38 L22 38 Q28 22 16 -4 Z" fill="#b48ce8" stroke="#5b3a29" strokeWidth="1.5" opacity="0.92" strokeLinejoin="round" />
        <path d="M0 14 l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#ffcf4a" stroke="#5b3a29" strokeWidth="1" />
      </g>
    ),
  };
  const back = id === 'cape';
  return (
    <svg viewBox="0 0 100 100" className={box} style={back && !standalone ? { zIndex: -1 } : undefined} aria-hidden>
      {art[id]}
    </svg>
  );
}
