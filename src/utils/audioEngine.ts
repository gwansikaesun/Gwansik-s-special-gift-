/* Original, procedurally generated audio. No copyrighted recordings.
   Browsers only allow audio after a user gesture. Everything starts muted, and
   the engine waits for a pointer/key interaction before making sound. */

import type { AmbienceId, AudioPrefs } from '../types';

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

type TimerId = number;

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/** A small original music-box melody that loops gently. */
const MUSIC_MELODY: (number | null)[] = [
  0, 2, 4, 2, 3, 5, 4, null, 2, 4, 5, 7, 6, 4, 2, null,
  0, 2, 4, 7, 6, 5, 4, 2, 3, 4, 2, 0, null, 2, null, null,
];

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private ambienceBus: GainNode | null = null;

  private ambienceNodes: AudioNode[] = [];
  private ambienceTimers: TimerId[] = [];
  private currentAmbience: AmbienceId | null = null;

  private musicTimer: TimerId | null = null;
  private musicStep = 0;
  private musicRunning = false;

  private prefs: AudioPrefs;

  constructor(prefs: AudioPrefs) {
    this.prefs = prefs;
  }

  /** Must be called from (or after) a user gesture. */
  unlock(): void {
    if (typeof window === 'undefined') return;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!this.ctx) {
      try {
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.sfxBus = this.ctx.createGain();
        this.musicBus = this.ctx.createGain();
        this.ambienceBus = this.ctx.createGain();
        this.sfxBus.connect(this.master);
        this.musicBus.connect(this.master);
        this.ambienceBus.connect(this.master);
        this.master.connect(this.ctx.destination);
        this.applyPrefs(this.prefs, true);
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
  }

  applyPrefs(next: AudioPrefs, force = false): void {
    this.prefs = next;
    if (!this.ctx || !this.master || !this.sfxBus || !this.musicBus || !this.ambienceBus) return;

    const now = this.ctx.currentTime;
    const audible = next.muted ? 0 : 1;
    this.master.gain.setTargetAtTime(audible, now, 0.04);
    this.sfxBus.gain.setTargetAtTime(next.sfxOn ? next.sfxVolume * 0.9 : 0, now, 0.04);
    this.musicBus.gain.setTargetAtTime(next.musicOn ? next.musicVolume * 0.55 : 0, now, 0.08);
    this.ambienceBus.gain.setTargetAtTime(
      next.ambienceOn ? next.ambienceVolume * 0.6 : 0,
      now,
      0.08,
    );

    if (next.muted) {
      this.stopMusic();
      this.stopAmbience();
      this.currentAmbience = null;
      return;
    }

    // Music
    const wantMusic = next.musicOn;
    if (wantMusic && !this.musicRunning) this.startMusic();
    if (!wantMusic && this.musicRunning) this.stopMusic();

    // Ambience
    const wantAmbience = next.ambienceOn ? next.ambience : null;
    if (force || wantAmbience !== this.currentAmbience) {
      this.stopAmbience();
      this.currentAmbience = null;
      if (wantAmbience) {
        this.currentAmbience = wantAmbience;
        this.startAmbience(wantAmbience);
      }
    }
  }

  private createNoiseBuffer(seconds = 2): AudioBuffer | null {
    if (!this.ctx) return null;
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      // Brown-ish noise is softer for wind, rain and café murmur.
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    return buffer;
  }

  private startAmbience(kind: AmbienceId): void {
    if (!this.ctx || !this.ambienceBus) return;
    const ctx = this.ctx;
    const buffer = this.createNoiseBuffer(3);
    if (!buffer) return;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    if (kind === 'rain') {
      filter.type = 'highpass';
      filter.frequency.value = 900;
      gain.gain.value = 0.5;
      noise.connect(filter).connect(gain).connect(this.ambienceBus);
    } else if (kind === 'wind') {
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      gain.gain.value = 0.65;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.09;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.22;
      lfo.connect(lfoGain).connect(gain.gain);
      noise.connect(filter).connect(gain).connect(this.ambienceBus);
      lfo.start();
      this.ambienceNodes.push(noise, filter, gain, lfo, lfoGain);
    } else if (kind === 'cafe') {
      filter.type = 'bandpass';
      filter.frequency.value = 380;
      filter.Q.value = 0.6;
      gain.gain.value = 0.32;
      noise.connect(filter).connect(gain).connect(this.ambienceBus);
    } else {
      // Countryside: soft wind plus occasional tiny bird chirps.
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      gain.gain.value = 0.28;
      noise.connect(filter).connect(gain).connect(this.ambienceBus);
    }

    noise.start();
    if (kind === 'wind') {
      // nodes already pushed above
    } else {
      this.ambienceNodes.push(noise, filter, gain);
    }

    // Gentle detail sounds for café clinks and countryside birds.
    if (kind === 'cafe' || kind === 'countryside') {
      const timer = window.setInterval(() => {
        if (!this.ctx || this.prefs.muted || !this.prefs.ambienceOn || this.currentAmbience !== kind) return;
        if (Math.random() < 0.55) {
          if (kind === 'countryside') this.chirp();
          else this.clink();
        }
      }, 4200);
      this.ambienceTimers.push(timer);
    }
  }

  private chirp(): void {
    if (!this.ctx || !this.ambienceBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const base = 1900 + Math.random() * 900;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(base * 0.95, now + 0.16);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(gain).connect(this.ambienceBus);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  private clink(): void {
    if (!this.ctx || !this.ambienceBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400 + Math.random() * 700, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain).connect(this.ambienceBus);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  private stopAmbience(): void {
    this.ambienceTimers.forEach((timer) => window.clearInterval(timer));
    this.ambienceTimers = [];
    this.ambienceNodes.forEach((node) => {
      try {
        if (node instanceof AudioBufferSourceNode || node instanceof OscillatorNode) node.stop();
        node.disconnect();
      } catch {
        // The node may already be stopped.
      }
    });
    this.ambienceNodes = [];
  }

  private startMusic(): void {
    if (!this.ctx || !this.musicBus || this.musicRunning) return;
    this.musicRunning = true;
    const tick = () => {
      if (!this.musicRunning || !this.ctx || !this.musicBus) return;
      if (this.prefs.muted || !this.prefs.musicOn) return;
      const note = MUSIC_MELODY[this.musicStep % MUSIC_MELODY.length];
      this.musicStep += 1;
      if (note !== null) this.pluck(PENTATONIC[note % PENTATONIC.length], 0.9, 0.09);
      if (note !== null && this.musicStep % 4 === 0) this.pluck(PENTATONIC[(note + 2) % PENTATONIC.length] / 2, 1.4, 0.045);
    };
    tick();
    this.musicTimer = window.setInterval(tick, 520);
  }

  private stopMusic(): void {
    this.musicRunning = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private pluck(frequency: number, duration: number, volume: number): void {
    if (!this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(this.musicBus);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playSfx(name: SfxName): void {
    if (!this.ctx || !this.sfxBus) return;
    if (this.prefs.muted || !this.prefs.sfxOn) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const blip = (frequency: number, start: number, duration: number, type: OscillatorType, volume: number, endFrequency?: number) => {
      if (!this.sfxBus) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, now + start);
      if (endFrequency) osc.frequency.exponentialRampToValueAtTime(endFrequency, now + start + duration);
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(volume, now + start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);
      osc.connect(gain).connect(this.sfxBus);
      osc.start(now + start);
      osc.stop(now + start + duration + 0.03);
    };

    switch (name) {
      case 'click':
        blip(620, 0, 0.07, 'sine', 0.12, 520);
        break;
      case 'catch':
        blip(520, 0, 0.09, 'triangle', 0.16, 780);
        break;
      case 'golden':
        blip(660, 0, 0.1, 'triangle', 0.16);
        blip(880, 0.07, 0.12, 'triangle', 0.15);
        blip(1320, 0.14, 0.18, 'sine', 0.13);
        break;
      case 'heart':
        blip(784, 0, 0.12, 'sine', 0.14);
        blip(1046, 0.09, 0.2, 'sine', 0.12);
        break;
      case 'hurt':
        blip(180, 0, 0.2, 'sawtooth', 0.07, 110);
        break;
      case 'combo':
        blip(587, 0, 0.1, 'triangle', 0.13);
        blip(740, 0.08, 0.1, 'triangle', 0.13);
        blip(932, 0.16, 0.16, 'triangle', 0.12);
        break;
      case 'levelup':
        [523, 659, 784, 1047].forEach((freq, index) => blip(freq, index * 0.09, 0.22, 'triangle', 0.13));
        break;
      case 'success':
        [392, 523, 659, 784].forEach((freq, index) => blip(freq, index * 0.1, 0.32, 'sine', 0.12));
        break;
      case 'hug':
        blip(330, 0, 0.35, 'sine', 0.1, 494);
        blip(494, 0.18, 0.4, 'sine', 0.08, 392);
        break;
      case 'kiss':
        blip(900, 0, 0.08, 'sine', 0.12, 1350);
        blip(1080, 0.1, 0.16, 'sine', 0.1, 1480);
        break;
      case 'page':
        blip(1400, 0, 0.06, 'triangle', 0.035, 700);
        break;
      case 'pour':
        blip(260, 0, 0.45, 'sine', 0.06, 420);
        break;
      case 'serve':
        blip(659, 0, 0.12, 'triangle', 0.12);
        blip(880, 0.1, 0.2, 'triangle', 0.12);
        break;
      case 'magic':
        [784, 988, 1175, 1568].forEach((freq, index) => blip(freq, index * 0.05, 0.25, 'sine', 0.07));
        break;
      case 'soft':
      default:
        blip(440, 0, 0.12, 'sine', 0.07, 480);
        break;
    }
  }

  dispose(): void {
    this.stopMusic();
    this.stopAmbience();
    this.currentAmbience = null;
    try {
      if (this.ctx) void this.ctx.close();
    } catch {
      // ignore
    }
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.ambienceBus = null;
  }
}
