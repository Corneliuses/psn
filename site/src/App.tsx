import { AnimatePresence } from 'motion/react';
import { Route, Routes, useLocation } from 'react-router';

import { AppShell } from './components/AppShell';
import { RouteTransition } from './components/RouteTransition';
import { players } from './config/players';
import { CompanionPage } from './pages/CompanionPage';
import { CompareHubPage } from './pages/CompareHubPage';
import { ComparePage } from './pages/ComparePage';
import { DiscoverPage } from './pages/DiscoverPage';
import { HelpPage } from './pages/HelpPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PickPage } from './pages/PickPage';
import { PlayerPage } from './pages/PlayerPage';
import { SplashPage } from './pages/SplashPage';
import { TogetherPage } from './pages/TogetherPage';
import { COMPARE_PATH, DISCOVER_PATH, HELP_PATH, PICK_PATH, TOGETHER_PATH, playerPath } from './routes';

export function App() {
  // Freeze the location so the outgoing route keeps rendering its old element
  // during the exit animation; `AnimatePresence mode="wait"` serializes
  // exit → enter (one routed <main> at a time). `initial={false}` skips the
  // route-level enter on first paint so each page's own entrance isn't doubled.
  const location = useLocation();

  return (
    <AppShell>
      <AnimatePresence mode="wait" initial={false}>
        <RouteTransition key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<SplashPage />} />
            {players.map((player) => (
              <Route key={player.key} path={playerPath(player.key)} element={<PlayerPage playerKey={player.key} />} />
            ))}
            <Route path={COMPARE_PATH} element={<CompareHubPage />} />
            <Route path={`${COMPARE_PATH}/:a/:b`} element={<ComparePage />} />
            <Route path={DISCOVER_PATH} element={<DiscoverPage />} />
            <Route path={TOGETHER_PATH} element={<TogetherPage />} />
            <Route path={PICK_PATH} element={<PickPage />} />
            <Route path={`${TOGETHER_PATH}/:slug`} element={<CompanionPage />} />
            <Route path={HELP_PATH} element={<HelpPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </RouteTransition>
      </AnimatePresence>
    </AppShell>
  );
}
