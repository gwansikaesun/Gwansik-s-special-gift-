import { useRef, useState } from 'react';
import type { CornerKey } from '../types';
import type { SfxName } from '../utils/audioEngine';
import { personalConfig } from '../config/personal';
import { eggMessages, kothamalliMessages } from '../config/messages';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';

interface CornerButton {
  key: CornerKey;
  label: string;
  emoji: string;
  accent: string;
  sfx: SfxName;
}

const BUTTONS: CornerButton[] = [
  { key: 'miss', label: 'I miss you.', emoji: '🫂', accent: '#E99A40', sfx: 'soft' },
  { key: 'hug', label: 'I need a hug.', emoji: '🤗', accent: '#D6A19A', sfx: 'hug' },
  { key: 'hungry', label: "I'm hungry.", emoji: '🍛', accent: '#C97835', sfx: 'serve' },
  { key: 'smile', label: 'Make me smile.', emoji: '😊', accent: '#E9B94F', sfx: 'page' },
  { key: 'cute', label: 'Tell me something cute.', emoji: '🌼', accent: '#82946A', sfx: 'heart' },
  { key: 'kiss', label: 'Give me a kiss.', emoji: '😚', accent: '#D97F72', sfx: 'kiss' },
  { key: 'here', label: 'I just want you here.', emoji: '🤍', accent: '#45634A', sfx: 'soft' },
];

const FLOATERS: Record<CornerKey, string[]> = {
  miss: ['💌', '🤍', '🫂', '✨'],
  hug: ['🫂', '💗', '🤍', '🫂'],
  hungry: ['🍛', '🥟', '🍕', '🍦'],
  smile: ['😊', '🌼', '✨', '😄'],
  cute: ['🌼', '🍊', '💗', '✨'],
  kiss: ['😚', '💗', '🤍', '😘'],
  here: ['🤍', '🕯️', '💌', '✨'],
};

const FLOAT_SPOTS = [
  { left: '10%', top: '20%' },
  { left: '78%', top: '16%' },
  { left: '14%', top: '62%' },
  { left: '80%', top: '58%' },
];

const LEAF_CLUSTERS: [number, number, number, number, string][] = [
  [80, 76, -26, 1.05, '#7FA36A'],
  [126, 72, 24, 1, '#6F9560'],
  [100, 58, 0, 1.12, '#8DB676'],
  [52, 102, -70, 0.86, '#6F9560'],
  [150, 100, 68, 0.86, '#7FA36A'],
  [112, 112, 42, 0.58, '#A7CB8C'],
];

/* Kothamalli: a little potted coriander plant with a soft face, the mascot
   of this comfort corner. Original illustration. */
function KothamalliMascot() {
  return (
    <svg viewBox="0 0 200 200" className="h-44 w-44 drop-shadow-sm sm:h-56 sm:w-56" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="koth-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="98" r="88" fill="url(#koth-glow)" />
      <ellipse cx="100" cy="183" rx="56" ry="9" fill="#795139" opacity="0.16" />

      {/* Stems */}
      <g fill="none" stroke="#4E7E4A" strokeWidth="4.6" strokeLinecap="round">
        <path d="M100 128 C98 108 92 92 80 76" />
        <path d="M102 128 C106 106 114 88 126 72" />
        <path d="M100 128 C100 100 100 78 100 58" />
        <path d="M94 128 C82 116 66 108 52 102" />
        <path d="M106 128 C120 114 136 106 150 100" />
      </g>

      {/* Coriander leaves */}
      {LEAF_CLUSTERS.map(([x, y, rot, scale, color], index) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
          <path
            d="M0 0 C-12 -10 -26 -6 -30 -20 C-20 -22 -14 -18 -8 -22 C-4 -14 -2 -8 0 0 Z"
            fill={color}
            stroke="#45634A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M0 0 C12 -10 26 -6 30 -20 C20 -22 14 -18 8 -22 C4 -14 2 -8 0 0 Z"
            fill={color}
            stroke="#45634A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M0 0 C-3 -14 0 -26 0 -34 C5 -24 5 -12 0 0 Z"
            fill={color}
            stroke="#45634A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      ))}

      {/* Stem curl */}
      <path d="M112 128 C116 116 122 108 130 102" fill="none" stroke="#4E7E4A" strokeWidth="4" strokeLinecap="round" />
      <circle cx="132" cy="100" r="4.6" fill="#8DB676" stroke="#45634A" strokeWidth="1.6" />

      {/* Terracotta pot */}
      <path d="M64 128 H136 L127 178 Q100 185 73 178 Z" fill="#D98F4D" stroke="#8A5228" strokeWidth="3" strokeLinejoin="round" />
      <rect x="57" y="118" width="86" height="16" rx="7" fill="#E99A40" stroke="#8A5228" strokeWidth="3" />
      <path d="M74 170 Q100 177 126 170" fill="none" stroke="#F6C98A" strokeWidth="3" strokeLinecap="round" opacity="0.65" />

      {/* Face */}
      <circle cx="86" cy="148" r="3.2" fill="#3B2A20" />
      <circle cx="114" cy="148" r="3.2" fill="#3B2A20" />
      <circle cx="85" cy="147" r="1" fill="#FFF5E4" />
      <circle cx="113" cy="147" r="1" fill="#FFF5E4" />
      <path d="M92 156 Q100 164 108 156" fill="none" stroke="#3B2A20" strokeWidth="2.8" strokeLinecap="round" />
      <ellipse cx="78" cy="155" rx="6.5" ry="3.4" fill="#D6A19A" opacity="0.6" />
      <ellipse cx="122" cy="155" rx="6.5" ry="3.4" fill="#D6A19A" opacity="0.6" />
    </svg>
  );
}

export default function KothamalliPage() {
  const { state, recordKothamalliVisit, discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const [active, setActive] = useState<{ key: CornerKey; text: string } | null>(null);
  const [pulse, setPulse] = useState(0);
  const [flowerFound, setFlowerFound] = useState(() => state.eggsFound.includes('kothamalli-flower'));
  const turnsRef = useRef<Record<CornerKey, number>>({
    miss: -1,
    hug: -1,
    hungry: -1,
    smile: -1,
    cute: -1,
    kiss: -1,
    here: -1,
  });

  const location = personalConfig.locations.kothamalli;
  const totalMessages = Object.values(kothamalliMessages).reduce((sum, list) => sum + list.length, 0);
  const activeMeta = active ? BUTTONS.find((button) => button.key === active.key) ?? null : null;

  const handlePress = (button: CornerButton) => {
    const list = kothamalliMessages[button.key] ?? [];
    if (list.length === 0) return;
    // Step through each mood's messages in order, so none repeats until the
    // whole list has been seen.
    const next = (turnsRef.current[button.key] + 1) % list.length;
    turnsRef.current[button.key] = next;
    setActive({ key: button.key, text: list[next] });
    setPulse((value) => value + 1);
    recordKothamalliVisit();
    playSfx(button.sfx);
  };

  const handleFlower = () => {
    discoverEgg('kothamalli-flower');
    setFlowerFound(true);
    playSfx('magic');
  };

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="A soft little corner for every mood"
        title={location.title}
        subtitle={location.description}
        glyph={<Glyph name="flower" className="h-10 w-10" />}
        accent="olive"
      >
        <span className="chip px-3 py-2 text-sm">
          <Glyph name="flower" className="h-4 w-4" /> {totalMessages} little messages
        </span>
        <span className="chip px-3 py-2 text-sm">🤍 {state.stats.kothamalliVisits} moments shared</span>
      </PageHeader>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* Comfort stage */}
        <section className="paper-card rounded-[1.75rem] p-3.5 shadow-card sm:p-4" aria-label="Kothamalli's comfort corner">
          <div
            className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-[1.4rem] border border-olive/25 px-3 pb-4 pt-5 sm:min-h-[390px]"
            style={{
              background:
                'radial-gradient(circle at 50% 26%, #FFF8EA 0%, #F2EDDC 55%, #E6E2CE 100%)',
            }}
          >
            {/* Decorative background leaves */}
            <span className="pointer-events-none absolute -left-5 top-5 text-6xl opacity-20" aria-hidden="true">
              🌿
            </span>
            <span className="pointer-events-none absolute -right-4 bottom-16 rotate-12 text-6xl opacity-20" aria-hidden="true">
              🌼
            </span>
            <span className="pointer-events-none absolute left-6 bottom-6 text-3xl opacity-25" aria-hidden="true">
              ✨
            </span>

            {/* Floating accent emojis for the chosen mood */}
            {active && (
              <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
                {FLOATERS[active.key].slice(0, 4).map((emoji, index) => {
                  const floatsUp = active.key === 'hug' || active.key === 'kiss' || active.key === 'miss' || active.key === 'here';
                  return (
                    <span
                      key={`${active.key}-${pulse}-${index}`}
                      className={`absolute text-2xl sm:text-3xl ${floatsUp ? 'cafe-heart-pop' : 'animate-gentle-bounce'}`}
                      style={{
                        left: FLOAT_SPOTS[index].left,
                        top: FLOAT_SPOTS[index].top,
                        animationDelay: `${index * 0.16}s`,
                      }}
                    >
                      {emoji}
                    </span>
                  );
                })}
              </div>
            )}

            {/* Mascot */}
            <div
              key={`${active?.key ?? 'rest'}-${pulse}`}
              className={`relative z-10 ${active ? 'animate-gentle-bounce' : ''}`}
              style={{ animationDuration: '2.6s' }}
            >
              <KothamalliMascot />
            </div>

            <p className="relative z-10 mt-1 text-center text-[11px] font-extrabold uppercase tracking-[0.16em] text-olive">
              Kothamalli is listening
            </p>

            {/* A little flower tucked in the corner (Easter egg) */}
            <button
              type="button"
              onClick={handleFlower}
              className="scene-button-hotspot animate-soft-pulse absolute bottom-3 right-3 z-20 inline-flex h-12 w-12 items-center justify-center rounded-full border border-olive/45 bg-cream/85 shadow-lift transition hover:bg-cream active:scale-95"
              aria-label="A little kothamalli flower tucked in the corner of this scene. Tap it."
              title="A little something growing in the corner..."
            >
              <Glyph name="flower" className="h-8 w-8" />
              <span className="absolute -right-1 -top-1 text-xs" aria-hidden="true">✨</span>
            </button>
          </div>

          {/* Message card */}
          <div className="mt-3 rounded-[1.35rem] border-2 border-olive/25 bg-[#FFFDF6] px-4 py-4 shadow-soft" role="status" aria-live="polite">
            {active && activeMeta ? (
              <>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-burnt">
                  Because you pressed “{activeMeta.label}”
                </p>
                <p className="mt-1.5 font-hand text-[1.65rem] leading-[1.22] text-ink sm:text-[1.85rem]">
                  {active.text}
                </p>
              </>
            ) : (
              <>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-burnt">Welcome in</p>
                <p className="mt-1.5 font-hand text-[1.65rem] leading-[1.22] text-ink sm:text-[1.85rem]">
                  Pick whatever you are feeling today. I am right here. 🤍
                </p>
              </>
            )}
            {flowerFound && (
              <p className="mt-3 flex items-start gap-2 rounded-2xl border border-olive/35 bg-[#EEF3E7] px-3 py-2 text-xs font-bold leading-relaxed text-forest">
                <span aria-hidden="true">🌿</span>
                <span>{eggMessages['kothamalli-flower']}</span>
              </p>
            )}
          </div>
        </section>

        {/* Mood buttons */}
        <section className="paper-card rounded-[1.75rem] p-4 sm:p-5" aria-labelledby="kothamalli-moods-title">
          <h2 id="kothamalli-moods-title" className="font-display text-xl font-extrabold sm:text-2xl">
            What do you need right now?
          </h2>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-brown">
            Press any button, as many times as you like. Each mood has its own little pile of messages, and none of
            them repeats until you have heard them all.
          </p>

          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            {BUTTONS.map((button) => {
              const selected = active?.key === button.key;
              return (
                <button
                  key={button.key}
                  type="button"
                  onClick={() => handlePress(button)}
                  aria-pressed={selected}
                  className={`group flex min-h-[64px] items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-left transition duration-200 active:scale-[0.98] ${
                    selected
                      ? 'border-tangerine bg-[#FFF0D4] shadow-soft'
                      : 'border-brown/15 bg-cream/80 hover:-translate-y-0.5 hover:border-tangerine/50 hover:bg-cream'
                  } ${button.key === 'here' ? 'col-span-2 sm:col-span-1' : ''}`}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl shadow-soft transition group-hover:scale-105"
                    style={{ backgroundColor: `${button.accent}2e`, boxShadow: `inset 0 0 0 1.5px ${button.accent}66` }}
                    aria-hidden="true"
                  >
                    {button.emoji}
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] font-extrabold leading-tight text-ink sm:text-sm">
                    {button.label}
                  </span>
                  <span className="shrink-0 text-sm text-burnt opacity-60 transition group-hover:opacity-100" aria-hidden="true">
                    →
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-2xl border border-brown/12 bg-cream/70 px-4 py-3">
            <p className="text-[11px] font-semibold leading-relaxed text-brown/85">
              This corner is for whenever you are bored, sad, happy, tired or missing me. There is no wrong reason to
              visit, and nothing here runs out. Come back as often as you like. 🤍
            </p>
            <p className="mt-2 font-hand text-xl leading-snug text-brown">
              Even on your busiest day, a little hug is only one tap away.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
