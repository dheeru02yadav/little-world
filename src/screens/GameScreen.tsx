import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Gamepad2 } from 'lucide-react';
import { Scene } from '../components/Scene';
import { TopBar } from '../components/TopBar';
import { Btn } from '../components/Btn';
import { Mascot } from '../components/Mascot';
import { ListenBar } from '../components/ListenBar';
import { Confetti } from '../components/Celebrate';
import { useI18n } from '../i18n/I18nProvider';
import { useStore } from '../store/store';
import { GAMES, GAME_LOOK, worldById, type GameId } from '../content/data';
import { GAME_COMPONENTS } from '../games/games';
import { evalBadges, pushRecent } from '../content/progress';
import { useNarrator } from '../audio/useNarrator';
import { sfx } from '../audio/sfx';

export default function GameScreen() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const { t, v } = useI18n();
  const { update } = useStore();
  const n = useNarrator();
  const [round, setRound] = useState(0);
  const [won, setWon] = useState<null | { star: boolean }>(null);
  const valid = (GAMES as readonly string[]).includes(id);
  useEffect(() => { if (valid) n.say(v.t(`games.${id}.how`), { auto: true }); }, [id, round]); // eslint-disable-line
  if (!valid) return <Navigate to="/games" replace />;
  const gid = id as GameId;
  const Game = GAME_COMPONENTS[gid];
  const w = worldById(GAME_LOOK[gid].world);
  const win = () => {
    sfx.fanfare();
    n.say(v.pick('feedback.correct'));
    let star = false;
    update((p) => {
      star = !p.games.includes(gid); // one star the first time each game is finished
      const q = { ...p, stars: p.stars + (star ? 1 : 0), games: star ? [...p.games, gid] : p.games, recent: pushRecent(p, 'game', gid) };
      return { ...q, badges: evalBadges(q).list };
    });
    setTimeout(() => setWon({ star }), 0);
  };
  return (
    <Scene bg={w.bg} tint="linear-gradient(rgba(255,250,241,0.6), rgba(255,250,241,0.8))">
      <TopBar back="/games" title={t(`games.${gid}.title`)} />
      <main className="flex-1 w-full max-w-4xl mx-auto px-3 pb-6 flex flex-col items-center gap-3">
        <div className="flex items-center gap-3 flex-wrap justify-center">
          <p className="text-xl bg-white/80 rounded-full px-4 py-1">{t(`games.${gid}.how`)}</p>
          <ListenBar n={n} parts={v.t(`games.${gid}.how`)} compact />
        </div>
        <div className="card w-full flex-1 p-3 sm:p-5 flex items-center justify-center">
          <Game key={round} onWin={win} n={n} />
        </div>
      </main>
      {won && (
        <motion.div className="fixed inset-0 z-40 grid place-items-center bg-ink/40 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Confetti />
          <motion.div className="card p-6 max-w-sm w-full flex flex-col items-center gap-3 text-center" initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
            <Mascot pose="happy" className="w-36" />
            <h2 className="font-display font-bold text-4xl">{t('ui.gameComplete')}</h2>
            {won.star && <p className="text-2xl">⭐ +1</p>}
            <Btn variant="sun" className="w-full" icon={<RotateCcw className="size-5" />} onClick={() => { setWon(null); setRound(round + 1); }}>{t('ui.playAgain')}</Btn>
            <Btn variant="grape" className="w-full" icon={<Gamepad2 className="size-5" />} onClick={() => nav('/games')}>{t('ui.games')}</Btn>
          </motion.div>
        </motion.div>
      )}
    </Scene>
  );
}
