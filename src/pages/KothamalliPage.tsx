import { useRef, useState } from 'react';
import type { CornerKey } from '../types';
import type { SfxName } from '../utils/audioEngine';
import { personalConfig } from '../config/personal';
import { kothamalliMessages } from '../config/messages';
import { useAudio } from '../context/AudioContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';

type Reaction = 'idle' | 'wiggle' | 'smile' | 'water' | 'pat' | 'hug' | 'kiss' | 'blush' | 'heart';

interface MoodButton {
  key: CornerKey;
  label: string;
  emoji: string;
  accent: string;
  sfx: SfxName;
  reaction: Reaction;
}

const MOODS: MoodButton[] = [
  { key: 'miss', label: 'I miss you', emoji: '🫂', accent: '#E99A40', sfx: 'soft', reaction: 'heart' },
  { key: 'hug', label: 'I need a hug', emoji: '🤗', accent: '#D6A19A', sfx: 'hug', reaction: 'hug' },
  { key: 'hungry', label: "I'm hungry", emoji: '🍛', accent: '#C97835', sfx: 'serve', reaction: 'smile' },
  { key: 'smile', label: 'Make me smile', emoji: '😊', accent: '#E9B94F', sfx: 'page', reaction: 'wiggle' },
  { key: 'cute', label: 'Tell me something cute', emoji: '🌼', accent: '#82946A', sfx: 'heart', reaction: 'blush' },
  { key: 'kiss', label: 'Give me a kiss', emoji: '😚', accent: '#D97F72', sfx: 'kiss', reaction: 'kiss' },
  { key: 'here', label: 'I just want you here', emoji: '🤍', accent: '#45634A', sfx: 'soft', reaction: 'heart' },
];

const LEAF_CLUSTERS: [number, number, number, number, string][] = [
  [80, 76, -26, 1.05, '#7FA36A'],
  [126, 72, 24, 1, '#6F9560'],
  [100, 58, 0, 1.12, '#8DB676'],
  [52, 102, -70, 0.86, '#6F9560'],
  [150, 100, 68, 0.86, '#7FA36A'],
  [112, 112, 42, 0.58, '#A7CB8C'],
];

const REACTION_CLASS: Record<Reaction, string> = {
  idle: '',
  wiggle: 'koth-wiggle',
  smile: 'animate-gentle-bounce',
  water: 'koth-grow',
  pat: 'koth-squish',
  hug: 'koth-squish',
  kiss: 'koth-kiss',
  blush: 'koth-wiggle',
  heart: 'animate-gentle-bounce',
};

/* Kothamalli: a little potted coriander plant with a soft face.
   The face changes with how you play with her. Original illustration. */
function KothamalliMascot({ reaction, pat }: { reaction: Reaction; pat: boolean }) {
  const smiling = reaction === 'smile' || reaction === 'wiggle' || reaction === 'water' || reaction === 'kiss' || pat;
  const blushing = reaction === 'blush' || reaction === 'kiss' || reaction === 'hug';
  const eyesClosed = reaction === 'hug' || reaction === 'kiss';
  return (
    <svg viewBox="0 0 200 200" className="h-44 w-44 drop-shadow-sm sm:h-56 sm:w-56" role="img" aria-label="Kothamalli, a cute little coriander plant in a terracotta pot" focusable="false">
      <defs>
        <radialGradient id="koth-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="98" r="88" fill="url(#koth-glow)" />
      <ellipse cx="100" cy="183" rx="56" ry="9" fill="#795139" opacity="0.16" />

      {/* Stems */}
      <g fill="none" stroke="#4E7E4A" strokeWidth="4.6" strokeLinecap="round" style={{ transition: 'transform 400ms ease', transformOrigin: '100px 130px', transform: reaction === 'water' || reaction === 'wiggle' ? 'scale(1.08) rotate(2deg)' : undefined }}>
        <path d="M100 128 C98 108 92 92 80 76" />
        <path d="M102 128 C106 106 114 88 126 72" />
        <path d="M100 128 C100 100 100 78 100 58" />
        <path d="M94 128 C82 116 66 108 52 102" />
        <path d="M106 128 C120 114 136 106 150 100" />
      </g>

      {/* Coriander leaves */}
      {LEAF_CLUSTERS.map(([x, y, rot, scale, color], index) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
          <path d="M0 0 C-12 -10 -26 -6 -30 -20 C-20 -22 -14 -18 -8 -22 C-4 -14 -2 -8 0 0 Z" fill={color} stroke="#45634A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M0 0 C12 -10 26 -6 30 -20 C20 -22 14 -18 8 -22 C4 -14 2 -8 0 0 Z" fill={color} stroke="#45634A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M0 0 C-3 -14 0 -26 0 -34 C5 -24 5 -12 0 0 Z" fill={color} stroke="#45634A" strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      ))}

      {/* Stem curl in the water reaction */}
      <g transform={reaction === 'water' ? 'translate(0 -6)' : undefined} style={{ transition: 'transform 500ms ease' }}>
        <path d="M112 128 C116 116 122 108 130 102" fill="none" stroke="#4E7E4A" strokeWidth="4" strokeLinecap="round" />
        <circle cx="132" cy="100" r="4.6" fill="#8DB676" stroke="#45634A" strokeWidth="1.6" />
      </g>

      {/* Terracotta pot */}
      <path d="M64 128 H136 L127 178 Q100 185 73 178 Z" fill="#D98F4D" stroke="#8A5228" strokeWidth="3" strokeLinejoin="round" />
      <rect x="57" y="118" width="86" height="16" rx="7" fill="#E99A40" stroke="#8A5228" strokeWidth="3" />
      <path d="M74 170 Q100 177 126 170" fill="none" stroke="#F6C98A" strokeWidth="3" strokeLinecap="round" opacity="0.65" />

      {/* Face */}
      {eyesClosed ? (
        <>
          <path d="M80 148 Q86 152 92 148" fill="none" stroke="#3B2A20" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M108 148 Q114 152 120 148" fill="none" stroke="#3B2A20" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="86" cy="148" r={reaction === 'blush' ? '3.8' : '3.2'} fill="#3B2A20" />
          <circle cx="114" cy="148" r={reaction === 'blush' ? '3.8' : '3.2'} fill="#3B2A20" />
          <circle cx="85" cy="147" r="1" fill="#FFF5E4" />
          <circle cx="113" cy="147" r="1" fill="#FFF5E4" />
        </>
      )}
      {smiling ? (
        <path d="M90 155 Q100 167 110 155 Z" fill="#8F4A40" opacity="0.85" />
      ) : (
        <path d="M92 156 Q100 163 108 156" fill="none" stroke="#3B2A20" strokeWidth="2.8" strokeLinecap="round" />
      )}
      <ellipse cx="78" cy="155" rx="6.5" ry="3.4" fill="#D6A19A" opacity={blushing ? 0.95 : 0.55} style={{ transition: 'opacity 300ms ease' }} />
      <ellipse cx="122" cy="155" rx="6.5" ry="3.4" fill="#D6A19A" opacity={blushing ? 0.95 : 0.55} style={{ transition: 'opacity 300ms ease' }} />

      {/* A tiny heart held in the pot when she is happy */}
      {reaction === 'heart' && (
        <g className="animate-gentle-bounce">
          <path d="M100 116 C94 108 82 112 86 122 C89 129 100 136 100 136 C100 136 111 129 114 122 C118 112 106 108 100 116 Z" fill="#FFF8EA" stroke="#C97835" strokeWidth="2.2" />
        </g>
      )}
    </svg>
  );
}

function Floaters({ items, nonce }: { items: string[]; nonce: number }) {
  const spots = [
    { left: '12%', top: '18%' },
    { left: '76%', top: '14%' },
    { left: '16%', top: '60%' },
    { left: '78%', top: '56%' },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
      {items.map((emoji, index) => (
        <span
          key={`${nonce}-${index}`}
          className="cafe-heart-pop absolute text-2xl sm:text-3xl"
          style={{ left: spots[index % spots.length].left, top: spots[index % spots.length].top, animationDelay: `${index * 0.16}s` }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
}

export default function KothamalliPage() {
  const { playSfx } = useAudio();
  const [reaction, setReaction] = useState<Reaction>('idle');
  const [nonce, setNonce] = useState(0);
  const [floaters, setFloaters] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [mode, setMode] = useState<'idle' | 'note' | 'hug' | 'food' | 'kiss' | 'quiet'>('idle');
  const [patNonce, setPatNonce] = useState(0);
  const turnsRef = useRef<Record<CornerKey, number>>({ miss: -1, hug: -1, hungry: -1, smile: -1, cute: -1, kiss: -1, here: -1 });

  const location = personalConfig.locations.kothamalli;

  const react = (next: Reaction, sfx: SfxName, emojis: string[], nextMessage: string | null, nextMode: typeof mode) => {
    setReaction(next);
    setNonce((value) => value + 1);
    setFloaters(emojis);
    setMessage(nextMessage);
    setMode(nextMode);
    playSfx(sfx);
  };

  const nextLine = (key: CornerKey): string => {
    const list = kothamalliMessages[key] ?? [];
    if (list.length === 0) return '🤍';
    const index = (turnsRef.current[key] + 1) % list.length;
    turnsRef.current[key] = index;
    return list[index];
  };

  const handleMood = (mood: MoodButton) => {
    const line = nextLine(mood.key);
    if (mood.key === 'miss') {
      react('heart', mood.sfx, ['💌', '🤍', '✨'], line, 'note');
    } else if (mood.key === 'hug') {
      react('hug', 'hug', ['🫂', '🤍'], 'Inga vaa... oru periya tight hug. 🤗🤍', 'hug');
    } else if (mood.key === 'hungry') {
      react('smile', mood.sfx, ['🍛', '🥟', '🥟', '✨'], line, 'food');
    } else if (mood.key === 'smile') {
      react('wiggle', mood.sfx, ['😄', '🌼', '✨'], line, 'idle');
    } else if (mood.key === 'cute') {
      react('blush', mood.sfx, ['🌼', '🤍'], line, 'note');
    } else if (mood.key === 'kiss') {
      react('kiss', mood.sfx, ['😚', '💋', '🤍'], 'One flying kiss for my Pavii. 😚🤍', 'kiss');
    } else {
      react('heart', mood.sfx, [], null, 'quiet');
    }
  };

  const handlePlantTap = () => {
    react('wiggle', 'soft', ['🌿', '😊'], nextLine('smile'), 'idle');
  };

  const handlePat = () => {
    setPatNonce((value) => value + 1);
    react('pat', 'soft', ['🖐️', '🤍'], nextLine('cute'), 'note');
  };

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="A soft little corner for every mood"
        title={location.title}
        subtitle="Tap her, water her, or tell her what you need. She is always happy to see you."
        glyph={<Glyph name="flower" className="h-10 w-10" />}
        accent="olive"
      >
        <span className="chip px-3 py-2 text-sm">Always here for you 🤍</span>
      </PageHeader>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* Comfort stage */}
        <section className="paper-card rounded-[1.75rem] p-3.5 shadow-card sm:p-4" aria-label="Kothamalli's comfort corner">
          <div
            className={`relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-[1.4rem] border border-olive/25 px-3 pb-4 pt-5 transition-colors duration-500 sm:min-h-[390px] ${
              mode === 'quiet' ? 'bg-[#F4F1E4]' : ''
            }`}
            style={{
              background:
                mode === 'quiet'
                  ? 'radial-gradient(circle at 50% 30%, #FFFBF0 0%, #F0EBD9 60%, #E3DFCB 100%)'
                  : 'radial-gradient(circle at 50% 26%, #FFF8EA 0%, #F2EDDC 55%, #E6E2CE 100%)',
            }}
          >
            <span className="pointer-events-none absolute -left-5 top-5 text-6xl opacity-20" aria-hidden="true">
              🌿
            </span>
            <span className="pointer-events-none absolute -right-4 bottom-16 rotate-12 text-6xl opacity-20" aria-hidden="true">
              🌼
            </span>

            {floaters.length > 0 && mode !== 'quiet' && <Floaters items={floaters} nonce={nonce} />}

            {/* Cute food surprise for "I'm hungry" */}
            {mode === 'food' && (
              <div className="relative z-10 mb-2 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-tangerine/35 bg-cream/90 px-3 py-1.5 text-sm font-extrabold text-ink shadow-soft">
                <span aria-hidden="true">🍛</span> Biryani
                <span aria-hidden="true">🥟</span> Momos
                <span aria-hidden="true">🥟</span> Samosa
                <span className="text-burnt">— edhu venum madam?</span>
              </div>
            )}

            {/* Kiss flying toward the screen */}
            {mode === 'kiss' && (
              <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
                <span className="cafe-heart-pop absolute left-[20%] top-[30%] text-3xl">😘</span>
                <span className="cafe-heart-pop absolute left-[62%] top-[22%] text-3xl" style={{ animationDelay: '0.25s' }}>💋</span>
                <span className="cafe-heart-pop absolute left-[42%] top-[48%] text-2xl" style={{ animationDelay: '0.5s' }}>🤍</span>
              </div>
            )}

            {/* Hug wrap */}
            {mode === 'hug' && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center" aria-hidden="true">
                <span className="koth-hug-ring absolute h-60 w-60 rounded-full border-4 border-rose/40 sm:h-72 sm:w-72" />
              </div>
            )}

            {/* Mascot: tap to wiggle or smile */}
            <button
              type="button"
              onClick={handlePlantTap}
              className={`relative z-10 rounded-full focus-visible:outline-offset-4 ${REACTION_CLASS[reaction]}`}
              key={reaction === 'water' || reaction === 'wiggle' || reaction === 'kiss' ? `${reaction}-${nonce}` : 'plant'}
              aria-label="Kothamalli the coriander plant. Tap her to make her wiggle and smile."
              title="Tap Kothamalli"
            >
              <KothamalliMascot reaction={reaction} pat={patNonce > 0 && reaction === 'pat'} />
            </button>

            <p className="relative z-10 mt-1 text-center text-[11px] font-extrabold uppercase tracking-[0.16em] text-olive">
              {mode === 'quiet' ? 'Just sitting here with you' : 'Tap her anytime'}
            </p>

            {mode === 'quiet' && (
              <div className="relative z-10 mt-2 flex items-center gap-1.5 text-2xl" aria-hidden="true">
                <span className="animate-soft-pulse">🤍</span>
              </div>
            )}
          </div>

          {/* Reaction strip */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => react('water', 'pour', ['💧', '🌿', '🌱'], nextLine('cute'), 'idle')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-olive/30 bg-[#F3F5EA] px-3.5 py-2 text-xs font-extrabold text-forest transition hover:bg-[#e9eedc] active:scale-[0.97]"
            >
              <span aria-hidden="true">💧</span> Water her
            </button>
            <button
              type="button"
              onClick={handlePat}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-rose/40 bg-[#FBEAE8] px-3.5 py-2 text-xs font-extrabold text-brown transition hover:bg-[#f6ddd9] active:scale-[0.97]"
            >
              <span aria-hidden="true">🖐️</span> Pat her
            </button>
            <button
              type="button"
              onClick={() => react('heart', 'hug', ['🤍', '✨'], nextLine('here'), 'note')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-tangerine/40 bg-[#FFF0D4] px-3.5 py-2 text-xs font-extrabold text-ink transition hover:bg-[#ffe6c2] active:scale-[0.97]"
            >
              <span aria-hidden="true">🤍</span> Hold a heart
            </button>
            <button
              type="button"
              onClick={() => react('kiss', 'kiss', ['😚', '💋', '🤍'], 'One flying kiss for my Pavii. 😚🤍', 'kiss')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-rose/40 bg-[#FBEAE8] px-3.5 py-2 text-xs font-extrabold text-brown transition hover:bg-[#f6ddd9] active:scale-[0.97]"
            >
              <span aria-hidden="true">😘</span> Flying kiss
            </button>
          </div>

          {/* Message card */}
          {mode !== 'quiet' && (
            <div className="mt-3 rounded-[1.35rem] border-2 border-olive/25 bg-[#FFFDF6] px-4 py-4 shadow-soft" role="status" aria-live="polite">
              {message ? (
                <p className="font-hand text-[1.65rem] leading-[1.22] text-ink sm:text-[1.85rem]">{message}</p>
              ) : (
                <p className="font-hand text-[1.65rem] leading-[1.22] text-ink sm:text-[1.85rem]">
                  Hi Pavii. Pick whatever you are feeling today. I am right here. 🤍
                </p>
              )}
            </div>
          )}
        </section>

        {/* Mood buttons */}
        <section className="paper-card rounded-[1.75rem] p-4 sm:p-5" aria-labelledby="kothamalli-moods-title">
          <h2 id="kothamalli-moods-title" className="font-display text-xl font-extrabold sm:text-2xl">
            What do you need right now?
          </h2>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-brown">
            Press anything, as many times as you like. Nothing here runs out and there is nothing to finish.
          </p>

          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            {MOODS.map((mood) => {
              return (
                <button
                  key={mood.key}
                  type="button"
                  onClick={() => handleMood(mood)}
                  className={`group flex min-h-[64px] items-center gap-2.5 rounded-2xl border-2 border-brown/15 bg-cream/80 px-3 py-2.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-tangerine/50 hover:bg-cream active:scale-[0.98] ${
                    mood.key === 'here' ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl shadow-soft transition group-hover:scale-105"
                    style={{ backgroundColor: `${mood.accent}2e`, boxShadow: `inset 0 0 0 1.5px ${mood.accent}66` }}
                    aria-hidden="true"
                  >
                    {mood.emoji}
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] font-extrabold leading-tight text-ink sm:text-sm">{mood.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-2xl border border-brown/12 bg-cream/70 px-4 py-3">
            <p className="text-[11px] font-semibold leading-relaxed text-brown/85">
              This corner is for whenever you are bored, sad, happy, tired or missing me. Come back as often as you like. 🤍
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
