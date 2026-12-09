import { motion } from 'framer-motion';
import { Img } from './Img';
import { useStore } from '../store/store';
import { Costume } from './Costume';

export type Pose = 'wave' | 'happy' | 'think' | 'cheer' | 'read';

/** Ellie the elephant. Outfits are only drawn on the waving pose (the one they are fitted to). */
export function Mascot({ pose = 'wave', className = '', float = true, costume }: { pose?: Pose; className?: string; float?: boolean; costume?: string | null }) {
  const { progress } = useStore();
  const wear = costume === undefined ? progress.wearing : costume;
  return (
    <motion.div className={`relative ${float ? 'anim-float' : ''} ${className}`} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
      <Img src={`${import.meta.env.BASE_URL}assets/mascot/ellie-${pose}.webp`} alt="Ellie" className="w-full h-auto sticker" fallback="🐘" />
      {wear && pose === 'wave' && <Costume id={wear} />}
    </motion.div>
  );
}
