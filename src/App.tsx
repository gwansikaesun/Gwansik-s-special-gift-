import { Component, Suspense, lazy, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ProgressProvider, useProgress } from './context/ProgressContext';
import { AudioProvider } from './context/AudioContext';
import { MusicProvider } from './context/MusicContext';
import { FullPlayer, MiniPlayer } from './components/music/MusicPlayer';
import { personalConfig } from './config/personal';
import SiteLayout from './components/layout/SiteLayout';
import { FloatingKrishna } from './components/layout/FloatingKrishna';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { Glyph } from './components/illustrations/Glyphs';

const Opening = lazy(() => import('./pages/Opening'));
const Village = lazy(() => import('./pages/Village'));
const GardenGamePage = lazy(() => import('./pages/GardenGamePage'));
const FoodieGamePage = lazy(() => import('./pages/FoodieGamePage'));
const RoyalCafePage = lazy(() => import('./pages/RoyalCafePage'));
const PerfectMatchPage = lazy(() => import('./pages/PerfectMatchPage'));
const TreePage = lazy(() => import('./pages/TreePage'));
const LettersPage = lazy(() => import('./pages/LettersPage'));
const StepsPage = lazy(() => import('./pages/StepsPage'));
const SoundtrackPage = lazy(() => import('./pages/SoundtrackPage'));
const KothamalliPage = lazy(() => import('./pages/KothamalliPage'));
const MemoryLanePage = lazy(() => import('./pages/MemoryLanePage'));
const SeasonsPage = lazy(() => import('./pages/SeasonsPage'));
const SnowyDaysPage = lazy(() => import('./pages/SnowyDaysPage'));
const RewardsPage = lazy(() => import('./pages/RewardsPage'));
const NotesPage = lazy(() => import('./pages/NotesPage'));
const NotFound = lazy(() => import('./pages/NotFound'));

/** First visit (or an explicit replay) shows the opening film; returning
    visitors go straight to the village. */
function OpeningGate() {
  const { state } = useProgress();
  const [searchParams] = useSearchParams();
  const replay = searchParams.get('replay') === '1';
  if (state.introComplete && !replay) {
    return <Navigate to="/village" replace />;
  }
  return <Opening />;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/** Friendly fallback if something unexpected goes wrong while rendering. */
class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Kept in the console only. Nothing is sent anywhere.
    console.error('Our Tangerine Days hit a snag:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    const people = personalConfig.people;
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-[#FFF5E4] px-4 py-10">
        <div className="paper-card w-full max-w-md rounded-[1.8rem] p-6 text-center shadow-lift">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-brown/15 bg-[#FCE3C0]" aria-hidden="true">
            <Glyph name="tangerine" className="h-10 w-10" />
          </div>
          <p className="mt-3 font-hand text-2xl text-burnt">Aiyo, konjam snag, {people.nicknames.pavii}.</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold">Something in our little world tripped for a second.</h1>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-brown">
            Your progress is still saved in this browser. Tap below to open the village again. If it still looks odd, a
            refresh should fix it.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <a href="/village" className="btn-primary w-full">
              Back to our village
            </a>
            <button type="button" onClick={() => window.location.reload()} className="btn-secondary w-full">
              Refresh the page
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <AppErrorBoundary>
        <ToastProvider>
          <ProgressProvider>
            <AudioProvider>
              <MusicProvider>
              <Suspense
                fallback={
                  <div className="min-h-[100svh] bg-[#FFF5E4]">
                    <LoadingScreen />
                  </div>
                }
              >
                <Routes>
                  <Route path="/" element={<OpeningGate />} />
                  <Route path="/opening" element={<OpeningGate />} />
                  <Route element={<SiteLayout />}>
                    <Route path="/village" element={<Village />} />
                    <Route path="/games/tangerine-garden" element={<GardenGamePage />} />
                    <Route path="/games/foodie-adventure" element={<FoodieGamePage />} />
                    <Route path="/games/royal-cafe" element={<RoyalCafePage />} />
                    <Route path="/games/perfect-match" element={<PerfectMatchPage />} />
                    <Route path="/tree" element={<TreePage />} />
                    <Route path="/letters" element={<LettersPage />} />
                    <Route path="/steps" element={<StepsPage />} />
                    <Route path="/soundtrack" element={<SoundtrackPage />} />
                    <Route path="/kothamalli" element={<KothamalliPage />} />
                    <Route path="/memories" element={<MemoryLanePage />} />
                    <Route path="/seasons" element={<SeasonsPage />} />
                    <Route path="/games/snowy-days" element={<SnowyDaysPage />} />
                    <Route path="/rewards" element={<RewardsPage />} />
                    <Route path="/notes" element={<NotesPage />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </Suspense>
              <FloatingKrishna />
              <MiniPlayer />
              <FullPlayer />
              </MusicProvider>
            </AudioProvider>
          </ProgressProvider>
        </ToastProvider>
      </AppErrorBoundary>
    </BrowserRouter>
  );
}
