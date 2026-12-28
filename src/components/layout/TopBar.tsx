import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { personalConfig } from '../../config/personal';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { villageLocations } from '../../config/village';
import { Glyph } from '../illustrations/Glyphs';
import { SettingsModal } from './SettingsModal';

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5H8L13 5.5V18.5L8 14.5H4Z" fill="currentColor" stroke="none" />
      {muted ? (
        <path d="M16.5 9.5L21 14.5M21 9.5L16.5 14.5" />
      ) : (
        <>
          <path d="M16.2 9C17.6 10.6 17.6 13.4 16.2 15" />
          <path d="M19 6.5C21.8 9.4 21.8 14.6 19 17.5" />
        </>
      )}
    </svg>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8V5M12 19V21.2M2.8 12H5M19 12H21.2M5.5 5.5L7.1 7.1M16.9 16.9L18.5 18.5M18.5 5.5L16.9 7.1M7.1 16.9L5.5 18.5" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7H20M4 12H20M4 17H16" />
    </svg>
  );
}

export function TopBar() {
  const { state, updateAudio } = useProgress();
  const { playSfx } = useAudio();
  const location = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const muted = state.audio.muted;

  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const toggleMute = () => {
    updateAudio({ muted: !muted });
    if (muted) playSfx('soft');
  };

  // Close the mobile menu on route change.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Accessible drawer behaviour: Escape closes, background scroll locks.
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu();
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen, closeMenu]);

  const iconButton =
    'inline-flex h-11 w-11 items-center justify-center rounded-full border border-brown/15 bg-cream/80 text-brown transition hover:-translate-y-0.5 hover:border-burnt/40 hover:bg-cream active:scale-95';

  return (
    <>
      <header className="safe-top sticky top-0 z-50 border-b border-brown/10 bg-cream/85 backdrop-blur-md">
        <div className="section-shell flex h-14 items-center justify-between gap-2 sm:h-16">
          <Link
            to="/village"
            className="flex min-w-0 items-center gap-2 rounded-full pr-2 font-display text-[15px] font-extrabold tracking-tight text-ink transition hover:text-burnt sm:text-xl"
            aria-label={`${personalConfig.meta.shortTitle} — back to our village`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FCE3C0] shadow-inner" aria-hidden="true">
              <Glyph name="tangerine" className="h-7 w-7" />
            </span>
            <span className="truncate">{personalConfig.meta.shortTitle}</span>
          </Link>

          <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2" aria-label="Quick links">
            <Link
              to="/village"
              className={`btn-ghost hidden md:inline-flex ${location.pathname === '/village' ? 'bg-brown/10' : ''}`}
            >
              Village
            </Link>
            <Link
              to="/rewards"
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-extrabold transition hover:bg-brown/10 ${location.pathname === '/rewards' ? 'bg-brown/10 text-ink' : 'text-brown'}`}
              aria-label="Love Points, achievements and rewards"
            >
              <Glyph name="heart" className="h-5 w-5" />
              <span className="hidden sm:inline">Rewards</span>
              <span className="rounded-full bg-tangerine/25 px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-brown">
                {state.lovePoints}
              </span>
            </Link>
            <button type="button" onClick={toggleMute} className={iconButton} aria-label={muted ? 'Unmute sound' : 'Mute sound'} aria-pressed={muted} title={muted ? 'Sound is off — tap to turn it on' : 'Sound is on — tap to mute'}>
              <SpeakerIcon muted={muted} />
            </button>
            <button type="button" onClick={() => setSettingsOpen(true)} className={iconButton} aria-label="Open settings" title="Settings">
              <GearIcon />
            </button>
            <button type="button" onClick={() => setMenuOpen(true)} className={`${iconButton} md:hidden`} aria-label="Open places menu" aria-expanded={menuOpen}>
              <MenuIcon />
            </button>
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[95] flex justify-end bg-night/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeMenu();
            }}
            role="presentation"
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Places in our little world"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.22, 0.8, 0.3, 1] }}
              className="paper-card flex h-full w-[min(88vw,22rem)] flex-col overflow-y-auto rounded-l-[2rem] p-5 pb-24 shadow-lift"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-hand text-xl text-burnt">Where shall we go?</p>
                  <h2 className="text-2xl font-extrabold">Our little world</h2>
                </div>
                <button type="button" onClick={closeMenu} autoFocus className="flex h-11 w-11 items-center justify-center rounded-full border border-brown/20 bg-cream text-xl font-bold text-brown" aria-label="Close menu">
                  ×
                </button>
              </div>

              <nav className="mt-5 flex flex-col gap-1" aria-label="All places and keepsakes">
                {villageLocations.map((location) => (
                  <Link
                    key={location.id}
                    to={location.route}
                    onClick={closeMenu}
                    className="flex min-h-[48px] items-center gap-3 rounded-2xl px-3 py-2 text-[15px] font-bold text-ink transition hover:bg-cream/90"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream/90" aria-hidden="true">
                      <Glyph name={location.icon} className="h-6 w-6" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate">{location.title}</span>
                    </span>
                  </Link>
                ))}
                <div className="my-2 h-px bg-brown/15" />
                <Link to="/notes" onClick={closeMenu} className="flex min-h-[48px] items-center gap-3 rounded-2xl px-3 py-2 text-[15px] font-bold text-ink transition hover:bg-cream/90">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream/90" aria-hidden="true">
                    <Glyph name="heart" className="h-5 w-5" />
                  </span>
                  Today’s Love Note
                </Link>
                <Link to="/rewards" onClick={closeMenu} className="flex min-h-[48px] items-center gap-3 rounded-2xl px-3 py-2 text-[15px] font-bold text-ink transition hover:bg-cream/90">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream/90" aria-hidden="true">
                    <Glyph name="star" className="h-6 w-6" />
                  </span>
                  Love Points &amp; Rewards
                </Link>
              </nav>

              <p className="mt-auto pt-7 text-center font-hand text-xl text-brown">
                {personalConfig.greeting.footerSignature}
              </p>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {settingsOpen && <SettingsModal onClose={closeSettings} />}
    </>
  );
}
