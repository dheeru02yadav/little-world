import { motion } from 'framer-motion';
import { Img } from './Img';
import { pic } from '../content/data';
import { useI18n } from '../i18n/I18nProvider';

/** Tappable picture of an item with its localized name. */
export function PicCard({ item, onTap, label = true, size = 'w-28 sm:w-36', bg = '#fffaf1', active = false }: { item: string; onTap?: () => void; label?: boolean; size?: string; bg?: string; active?: boolean }) {
  const { t } = useI18n();
  const name = t(`items.${item}.name`);
  return (
    <motion.button whileTap={{ scale: 0.92 }} whileHover={{ y: -3 }} onClick={onTap} aria-label={name}
      className={`tile p-2 flex flex-col items-center gap-1 ${size} ${active ? 'ring-4 ring-sun' : ''}`} style={{ background: bg }}>
      <Img src={pic(item)} alt={name} className="w-full aspect-square object-contain" />
      {label && <span className="font-display font-semibold text-lg leading-tight text-center">{name}</span>}
    </motion.button>
  );
}
