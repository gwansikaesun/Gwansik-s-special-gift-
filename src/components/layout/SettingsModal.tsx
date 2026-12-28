import { useCallback, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AmbienceId } from '../../types';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { Modal } from '../ui/Modal';
import { Glyph } from '../illustrations/Glyphs';

interface SettingsModalProps {
  onClose: () => void;
}

function Switch({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <p className="text-sm font-extrabold text-ink">{label}</p>
        {hint && <p className="text-xs leading-snug text-brown">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full border transition duration-200 ${checked ? 'border-burnt/40 bg-tangerine' : 'border-brown/25 bg-[#E6D5BC]'}`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-cream shadow-soft transition duration-200 ${checked ? 'left-[1.65rem]' : 'left-0.5'}`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}

function VolumeSlider({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  disabled?: boolean;
}) {
  return (
    <label className={`block py-2 ${disabled ? 'opacity-55' : ''}`}>
      <span className="mb-1 flex items-center justify-between text-xs font-extrabold text-brown">
        <span>{label}</span>
        <span>{Math.round(value * 100)}%</span>
      </span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#E6D5BC] accent-[#C97835]"
        aria-label={`${label} volume`}
      />
    </label>
  );
}

function SectionCard({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-[1.4rem] border border-brown/15 bg-cream/70 p-4">
      <h3 className="flex items-center gap-2 text-base font-extrabold text-ink">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream" aria-hidden="true">
          {icon}
        </span>
        {title}
      </h3>
      <div className="mt-2">{children}</div>
    </section>
  );
}

const AMBIENCE_OPTIONS: { id: AmbienceId; label: string }[] = [
  { id: 'countryside', label: 'Countryside birds' },
  { id: 'rain', label: 'Gentle rain' },
  { id: 'cafe', label: 'Café clinks' },
  { id: 'wind', label: 'Soft wind' },
];

export function SettingsModal({ onClose }: SettingsModalProps) {
  const navigate = useNavigate();
  const { state, updateAudio, exportProgress, importProgress, resetProgress } = useProgress();
  const { playSfx } = useAudio();
  const audio = state.audio;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [progressMessage, setProgressMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const handleReplay = () => {
    playSfx('click');
    onClose();
    navigate('/opening?replay=1');
  };

  const handleExport = () => {
    try {
      const json = exportProgress();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'our-tangerine-days-progress.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setProgressMessage({ tone: 'ok', text: 'Saved! Keep that file somewhere safe. 🤍' });
    } catch {
      setProgressMessage({ tone: 'error', text: 'Aiyo, the save file could not be created. Please try again.' });
    }
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 2_000_000) {
      setProgressMessage({ tone: 'error', text: 'That file is a little too big to be a progress save.' });
      return;
    }
    try {
      const text = await file.text();
      const result = importProgress(text);
      if (result.ok) {
        setProgressMessage({ tone: 'ok', text: 'Welcome back — your little world was restored. 🤍' });
      } else {
        setProgressMessage({ tone: 'error', text: result.error ?? 'That file did not open. Please try another save.' });
      }
    } catch {
      setProgressMessage({ tone: 'error', text: 'That file did not open. Please try another save.' });
    }
  };

  const handleReset = () => {
    resetProgress();
    onClose();
    navigate('/opening?replay=1');
  };

  const closeRef = useCallback(() => onClose(), [onClose]);

  return (
    <Modal title="Settings & little controls" eyebrow="Make yourself comfortable" onClose={closeRef} maxWidthClass="max-w-2xl">
      <div className="space-y-4">
        <SectionCard title="Sound" icon={<span className="text-base">🎧</span>}>
          <p className="mb-2 text-xs leading-relaxed text-brown">
            Sound is off by default. Nothing plays until you turn it on. Sound effects and ambience are original and gentle. Our songs play only when you choose a song.
          </p>
          <div className="rounded-2xl border border-brown/10 bg-cream/70 px-4 py-1">
            <Switch
              checked={!audio.muted}
              onChange={(next) => {
                updateAudio({ muted: !next });
                if (next) playSfx('soft');
              }}
              label="Sound on"
              hint={audio.muted ? 'Currently muted. Tap the switch or the speaker button up top.' : 'Sound is on for this browser.'}
            />
          </div>
          <div className="mt-3 grid gap-x-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-brown/10 bg-cream/70 px-4 py-1">
              <Switch checked={audio.musicOn} onChange={(next) => updateAudio({ musicOn: next })} label="Soundtrack music" hint="Our six songs. Play them from Our Soundtrack or the music player." />
              <Switch checked={audio.sfxOn} onChange={(next) => updateAudio({ sfxOn: next })} label="Game sounds" hint="Catch, combo and café sounds." />
              <Switch checked={audio.ambienceOn} onChange={(next) => updateAudio({ ambienceOn: next })} label="Ambient background" hint="Soft atmosphere for our world." />
            </div>
            <div className="rounded-2xl border border-brown/10 bg-cream/70 px-4 py-1">
              <VolumeSlider label="Soundtrack volume" value={audio.musicVolume} onChange={(value) => updateAudio({ musicVolume: value })} disabled={audio.muted || !audio.musicOn} />
              <VolumeSlider label="Game sound volume" value={audio.sfxVolume} onChange={(value) => updateAudio({ sfxVolume: value })} disabled={audio.muted || !audio.sfxOn} />
              <VolumeSlider label="Ambience volume" value={audio.ambienceVolume} onChange={(value) => updateAudio({ ambienceVolume: value })} disabled={audio.muted || !audio.ambienceOn} />
            </div>
          </div>
          <div className="mt-3">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-brown">Ambient background</p>
            <div className="flex flex-wrap gap-2">
              {AMBIENCE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => updateAudio({ ambience: option.id, ambienceOn: true })}
                  aria-pressed={audio.ambience === option.id}
                  className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-extrabold transition active:scale-[0.98] ${
                    audio.ambience === option.id
                      ? 'border-burnt/60 bg-tangerine text-ink shadow-soft'
                      : 'border-brown/20 bg-cream text-brown hover:bg-[#f4e4ca]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </SectionCard>

        <SectionCard title="The opening film" icon={<Glyph name="tangerine" className="h-5 w-5" />}>
          <p className="text-sm leading-relaxed text-brown">
            Watch the black-and-white world turn colourful again, whenever you like.
          </p>
          <button type="button" onClick={handleReplay} className="btn-secondary mt-3 w-full sm:w-auto">
            Replay the opening ♡
          </button>
        </SectionCard>

        <SectionCard title="Your progress" icon={<span className="text-base">📦</span>}>
          <p className="text-sm leading-relaxed text-brown">
            Scores, Love Points, letters, your tree and favourites live in this browser only. Export a copy before changing devices or clearing browser data.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={handleExport} className="btn-secondary">
              Export my progress
            </button>
            <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-secondary">
              Import a progress file
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={handleImportFile}
              aria-label="Choose a progress JSON file to import"
            />
          </div>
          {progressMessage && (
            <p
              role={progressMessage.tone === 'error' ? 'alert' : 'status'}
              className={`mt-3 rounded-2xl border px-4 py-3 text-sm font-bold ${
                progressMessage.tone === 'ok'
                  ? 'border-forest/25 bg-[#E9F0E4] text-forest'
                  : 'border-burnt/35 bg-[#FBE7D5] text-[#8a4d20]'
              }`}
            >
              {progressMessage.text}
            </p>
          )}
        </SectionCard>

        <SectionCard title="Start fresh" icon={<span className="text-base">🌱</span>}>
          {!confirmingReset ? (
            <>
              <p className="text-sm leading-relaxed text-brown">
                This clears your scores, Love Points, letters, tree, favourites and discovered secrets. It cannot be undone.
              </p>
              <button type="button" onClick={() => setConfirmingReset(true)} className="btn-ghost mt-2 border border-burnt/25 text-burnt">
                Reset all progress
              </button>
            </>
          ) : (
            <div className="rounded-2xl border border-burnt/30 bg-[#FBE7D5] p-4" role="alertdialog" aria-label="Confirm progress reset">
              <p className="text-sm font-extrabold text-ink">Are you sure, yen Pavii?</p>
              <p className="mt-1 text-sm leading-relaxed text-brown">
                Every score, saved note, letter and bit of tree growth will start over. Your little world will still be here.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={handleReset} className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-burnt px-5 py-2.5 text-sm font-extrabold text-cream shadow-soft transition hover:-translate-y-0.5 active:scale-[0.98]">
                  Yes, start fresh
                </button>
                <button type="button" onClick={() => setConfirmingReset(false)} className="btn-secondary min-h-[46px]">
                  Keep my progress
                </button>
              </div>
            </div>
          )}
        </SectionCard>

        <p className="px-1 pb-1 text-center text-xs leading-relaxed text-brown">
          No accounts, no analytics, no tracking. Nothing you do here is sent anywhere. A private corner made with love. 🤍
        </p>
      </div>
    </Modal>
  );
}
