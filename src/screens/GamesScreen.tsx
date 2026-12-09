import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Scene } from '../components/Scene';
import { TopBar } from '../components/TopBar';
import { Img } from '../components/Img';
import { useI18n } from '../i18n/I18nProvider';
import { useStore } from '../store/store';
import { GAMES, GAME_LOOK, img } from '../content/data';

export default function GamesScreen() {
  const nav = useNavigate();
  const { t } = useI18n();
  const { progress } = useStore();
  return (
    <Scene bg="backgrounds/shape-playground" tint="rgba(255,250,241,0.45)">
      <TopBar back="/" title={t('ui.games')} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 pb-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 content-start">
        {GAMES.map((g, i) => (
          <motion.button key={g} onClick={() => nav(`/game/${g}`)} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.05, type: 'spring' }} whileTap={{ scale: 0.95 }}
            className="tile p-3 flex flex-col items-center gap-2 text-center" style={{ background: GAME_LOOK[g].color }}>
            <div className="relative w-full aspect-square bg-white/70 rounded-3xl grid place-items-center">
              <Img src={img(GAME_LOOK[g].pic)} alt="" className="size-[78%] object-contain sticker anim-float" style={{ animationDelay: `${i * 0.2}s` }} />
              {progress.games.includes(g) && <span className="absolute top-1 end-1 text-2xl">⭐</span>}
            </div>
            <span className="font-display font-bold text-xl leading-tight text-ink">{t(`games.${g}.title`)}</span>
          </motion.button>
        ))}
      </main>
    </Scene>
  );
}
