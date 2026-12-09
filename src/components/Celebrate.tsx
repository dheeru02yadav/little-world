import { motion } from 'framer-motion';
import { useMemo } from 'react';

const C = ['#ff8a80', '#ffcf4a', '#7cc68a', '#8fd3f4', '#b48ce8', '#f48fb1'];
/** Lightweight confetti burst (pure CSS/Framer, ~40 pieces). */
export function Confetti({ count = 40 }: { count?: number }) {
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: Math.random() * 100, d: Math.random() * 0.6, r: Math.random() * 540 - 270, c: C[i % C.length], s: 8 + Math.random() * 10, star: i % 5 === 0,
  })), [count]);
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {bits.map((b, i) => (
        <motion.div key={i} className="absolute top-0" style={{ left: `${b.x}%` }}
          initial={{ y: -40, rotate: 0, opacity: 1 }} animate={{ y: '105vh', rotate: b.r, opacity: [1, 1, 0.7] }} transition={{ duration: 2.4 + Math.random(), delay: b.d, ease: 'easeIn' }}>
          {b.star
            ? <svg width={b.s * 1.6} height={b.s * 1.6} viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill={b.c} /></svg>
            : <div style={{ width: b.s, height: b.s * 0.5, background: b.c, borderRadius: 3 }} />}
        </motion.div>
      ))}
    </div>
  );
}
