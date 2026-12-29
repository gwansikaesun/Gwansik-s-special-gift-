/* Original, procedurally generated sound effects only.
   No ambient sounds, no background nature layers and no music-box loop.
   The only music is the soundtrack player (one shared audio element). */

import type { AudioPrefs } from '../types';

export type SfxName =
  | 'click'
  | 'catch'
  | 'golden'
  | 'heart'
  | 'hurt'
  | 'combo'
  | 'levelup'
  | 'success'
  | 'hug'
  | 'kiss'
  | 'page'
  | 'pour'
  | 'serve'
  | 'magic'
  | 'soft';

interface Tone {
  freq: number;
  duration: number;
  type: OscillatorType;
  gain: number;
  delay?: number;
  slideTo?: number;
}

const SFX: Record<SfxName, Tone[]> = {
  click: [{ freq: 520, duration: 0.06, type: 'triangle', gain: 0.5 }],
  soft: [{ freq: 440, duration: 0.12, type: 'sine', gain: 0.4 }],
  catch: [{ freq: 660, duration: 0.09, type: 'triangle', gain: 0.55, slideTo: 880 }],
  golden: [
    { freq: 784, duration: 0.1, type: 'triangle', gain: 0.55 },
    { freq: 988, duration: 0.14, type: 'triangle', gain: 0.5, delay: 0.08 },
  ],
  heart: [
    { freq: 659, duration: 0.1, type: 'sine', gain: 0.5 },
    { freq: 880, duration: 0.16, type: 'sine', gain: 0.45, delay: 0.09 },
  ],
  hurt: [{ freq: 240, duration: 0.18, type: 'sawtooth', gain: 0.35, slideTo: 140 }],
  combo: [
    { freq: 587, duration: 0.08, type: 'triangle', gain: 0.5 },
    { freq: 740, duration: 0.08, type: 'triangle', gain: 0.5, delay: 0.07 },
    { freq: 880, duration: 0.12, type: 'triangle', gain: 0.5, delay: 0.14 },
  ],
  levelup: [
    { freq: 523, duration: 0.1, type: 'triangle', gain: 0.5 },
    { freq: 659, duration: 0.1, type: 'triangle', gain: 0.5, delay: 0.09 },
    { freq: 784, duration: 0.18, type: 'triangle', gain: 0.5, delay: 0.18 },
  ],
  success: [
    { freq: 659, duration: 0.1, type: 'sine', gain: 0.5 },
    { freq: 784, duration: 0.1, type: 'sine', gain: 0.5, delay: 0.09 },
    { freq: 1047, duration: 0.2, type: 'sine', gain: 0.45, delay: 0.18 },
  ],
  hug: [
    { freq: 392, duration: 0.2, type: 'sine', gain: 0.45, slideTo: 523 },
    { freq: 523, duration: 0.25, type: 'sine', gain: 0.4, delay: 0.16 },
  ],
  kiss: [{ freq: 880, duration: 0.12, type: 'sine', gain: 0.45, slideTo: 1175 }],
  page: [{ freq: 330, duration: 0.14, type: 'triangle', gain: 0.35, slideTo: 392 }],
  pour: [{ freq: 300, duration: 0.22, type: 'sine', gain: 0.35, slideTo: 420 }],
  serve: [
    { freq: 523, duration: 0.09, type: 'triangle', gain: 0.5 },
    { freq: 698, duration: 0.14, type: 'triangle', gain: 0.45, delay: 0.08 },
  ],
  magic: [
    { freq: 740, duration: 0.09, type: 'sine', gain: 0.45 },
    { freq: 988, duration: 0.09, type: 'sine', gain: 0.45, delay: 0.07 },
    { freq: 1175, duration: 0.18, type: 'sine', gain: 0.4, delay: 0.14 },
  ],
};

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private prefs: AudioPrefs;

  constructor(prefs: AudioPrefs) {
    this.prefs = prefs;
  }

  unlock(): void {
    if (typeof window === 'undefined') return;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!this.ctx) {
      try {
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.sfxBus = this.ctx.createGain();
        this.sfxBus.connect(this.master);
        this.master.connect(this.ctx.destination);
        this.applyPrefs(this.prefs);
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
  }

  applyPrefs(next: AudioPrefs): void {
    this.prefs = next;
    if (!this.ctx || !this.master || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(next.muted ? 0 : 1, now, 0.04);
    this.sfxBus.gain.setTargetAtTime(next.sfxOn ? next.sfxVolume * 0.9 : 0, now, 0.04);
  }

  playSfx(name: SfxName): void {
    const tones = SFX[name];
    if (!tones || !this.ctx || !this.sfxBus) return;
    if (this.prefs.muted || !this.prefs.sfxOn) return;
    const now = this.ctx.currentTime;
    for (const tone of tones) {
      const start = now + (tone.delay ?? 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = tone.type;
      osc.frequency.setValueAtTime(tone.freq, start);
      if (tone.slideTo) osc.frequency.linearRampToValueAtTime(tone.slideTo, start + tone.duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, tone.gain), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.duration);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(start);
      osc.stop(start + tone.duration + 0.03);
    }
  }

  dispose(): void {
    try {
      if (this.ctx) void this.ctx.close();
    } catch {
      // Ignore close errors.
    }
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
  }
}
