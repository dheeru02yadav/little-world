import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useStore } from './store/store';
import { setSfxEnabled } from './audio/sfx';
import { stopSpeech } from './audio/speech';
import Home from './screens/Home';

const MapScreen = lazy(() => import('./screens/MapScreen'));
const WorldScreen = lazy(() => import('./screens/WorldScreen'));
const LessonScreen = lazy(() => import('./screens/LessonScreen'));
const TestScreen = lazy(() => import('./screens/TestScreen'));
const RewardsScreen = lazy(() => import('./screens/RewardsScreen'));
const ProgressScreen = lazy(() => import('./screens/ProgressScreen'));
const ParentScreen = lazy(() => import('./screens/ParentScreen'));
const GamesScreen = lazy(() => import('./screens/GamesScreen'));
const GameScreen = lazy(() => import('./screens/GameScreen'));
const SetupScreen = lazy(() => import('./screens/SetupScreen'));

export default function App() {
  const loc = useLocation();
  const { settings } = useStore();
  useEffect(() => setSfxEnabled(settings.sfx), [settings.sfx]);
  useEffect(() => { stopSpeech(); window.scrollTo(0, 0); }, [loc.pathname]);
  if (!settings.setupDone && loc.pathname !== '/setup' && !loc.pathname.startsWith('/parent')) return <Navigate to="/setup" replace />;
  return (
    <Suspense fallback={<div className="min-h-full grid place-items-center text-4xl anim-float">🐘</div>}>
      <AnimatePresence mode="wait">
        <Routes location={loc} key={loc.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/setup" element={<SetupScreen />} />
          <Route path="/map" element={<MapScreen />} />
          <Route path="/world/:id" element={<WorldScreen />} />
          <Route path="/lesson/:id" element={<LessonScreen />} />
          <Route path="/test/:world" element={<TestScreen />} />
          <Route path="/rewards" element={<RewardsScreen />} />
          <Route path="/progress" element={<ProgressScreen />} />
          <Route path="/parent" element={<ParentScreen />} />
          <Route path="/games" element={<GamesScreen />} />
          <Route path="/game/:id" element={<GameScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}
