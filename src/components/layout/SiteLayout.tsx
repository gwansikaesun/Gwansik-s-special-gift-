import { Suspense, useEffect } from 'react';
import { Outlet, useLocation, useOutlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useProgress } from '../../context/ProgressContext';
import { SeasonAmbience } from './SeasonAmbience';
import { TopBar } from './TopBar';
import { Footer } from './Footer';
import { LoadingScreen } from '../ui/LoadingScreen';

export default function SiteLayout() {
  const { state } = useProgress();
  const location = useLocation();
  const outlet = useOutlet();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div data-season={state.season} className="relative min-h-[100svh] overflow-x-hidden bg-[var(--season-bg)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[130] focus:rounded-full focus:bg-cream focus:px-4 focus:py-2 focus:text-sm focus:font-extrabold focus:text-ink focus:shadow-lift"
      >
        Skip to main content
      </a>

      <SeasonAmbience />

      <div className="relative z-10 flex min-h-[100svh] flex-col">
        <TopBar />
        <main id="main-content" className="flex-1">
          <Suspense fallback={<LoadingScreen />}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
              className="pb-10"
            >
              {outlet ?? <Outlet />}
            </motion.div>
          </Suspense>
        </main>
        <Footer />
      </div>
    </div>
  );
}
