import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

/** Full-screen illustrated background with soft overlay */
export function Scene({ bg, children, tint = 'rgba(251,243,228,0.25)', className = '' }: { bg?: string; children: ReactNode; tint?: string; className?: string }) {
  return (
    <motion.div className={`relative min-h-full w-full overflow-hidden flex flex-col ${className}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      {bg && (
        <div className="absolute inset-0 -z-10">
          <img src={`${import.meta.env.BASE_URL}assets/${bg}.webp`} alt="" className="size-full object-cover" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
          <div className="absolute inset-0" style={{ background: tint }} />
        </div>
      )}
      {!bg && <div className="absolute inset-0 -z-10 bg-cream" />}
      {children}
    </motion.div>
  );
}
