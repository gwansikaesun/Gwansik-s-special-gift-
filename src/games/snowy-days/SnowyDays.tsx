import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { SavedSnowman } from '../../types';
import {
  LARGE_SNOWMAN_RADIUS,
  ROUND_SNOWMEN,
  SNOWBALL_MAX_RADIUS,
  SNOWBALL_START_RADIUS,
  SNOWY_CHALLENGE_SECONDS,
  SNOWY_TOGETHER_LINES,
  SNOWMAN_SLOTS,
} from '../../config/snowy';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { useCanvasSurface } from '../../hooks/useCanvasSurface';
import { ConfettiBurst } from '../../components/ui/ConfettiBurst';

type SnowMode = 'cozy' | 'challenge';
type SnowPhase = 'ready' | 'playing' | 'paused' | 'done';
type SnowmanName = 'Ae-sun' | 'Gwan-sik' | null;

interface SnowBall {
  id: number;
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  onGround: boolean;
  held: boolean;
  lifted: boolean;
  rollAngle: number;
}

interface Snowman {
  id: string;
  xf: number;
  baseR: number;
  headR: number;
  name: SnowmanName;
  style: number;
  bornAt: number;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
}

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
  char?: string;
}

interface SnowBin {
  snow: number;
}

interface SnowRuntime {
  balls: SnowBall[];
  snowmen: Snowman[];
  flakes: Flake[];
  puffs: Puff[];
  bins: SnowBin[];
  supply: number;
  W: number;
  H: number;
  worldW: number;
  worldH: number;
  scale: number;
  groundLine: number;
  time: number;
  serial: number;
  count: number;
  timer: number;
  supplyFlash: number;
  restored: boolean;
}

const BIN_COUNT = 48;
const GRAVITY = 1500;
const GROW_PER_PX = 4.2;
const CONSUME_PER_PX = 0.0045;

const createRuntime = (): SnowRuntime => ({
  balls: [],
  snowmen: [],
  flakes: [],
  puffs: [],
  bins: Array.from({ length: BIN_COUNT }, () => ({ snow: 0.95 })),
  supply: 0,
  W: 0,
  H: 0,
  worldW: 470,
  worldH: 650,
  scale: 1,
  groundLine: 481,
  time: 0,
  serial: 1,
  count: 0,
  timer: SNOWY_CHALLENGE_SECONDS,
  supplyFlash: 0,
  restored: false,
});

const createFlakes = (worldW: number): Flake[] =>
  Array.from({ length: 95 }, () => ({
    x: Math.random() * worldW,
    y: Math.random() * 600,
    r: 1.1 + Math.random() * 2.2,
    speed: 26 + Math.random() * 46,
    drift: -10 + Math.random() * 20,
    phase: Math.random() * Math.PI * 2,
  }));

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

export default function SnowyDays() {
  const { state, recordSnowman, recordSnowyChallenge } = useProgress();
  const { playSfx } = useAudio();
  const { canvasRef, sizeRef } = useCanvasSurface();
  const rtRef = useRef<SnowRuntime>(createRuntime());
  const progressRef = useRef(state);
  progressRef.current = state;

  const [mode, setMode] = useState<SnowMode>('cozy');
  const modeRef = useRef<SnowMode>('cozy');
  const [phase, setPhase] = useState<SnowPhase>('ready');
  const phaseRef = useRef<SnowPhase>('ready');
  const [timer, setTimer] = useState(SNOWY_CHALLENGE_SECONDS);
  const [roundCount, setRoundCount] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const [celebration, setCelebration] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [roundResult, setRoundResult] = useState<{ count: number; best: number; newBest: boolean; mode: SnowMode } | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    ballId: number | null;
    offsetX: number;
    offsetY: number;
    pointerX: number;
    pointerY: number;
  } | null>(null);
  const finishSnowmanRef = useRef<((base: SnowBall, head: SnowBall) => void) | null>(null);

  const showHint = useCallback((text: string) => {
    setHint(text);
    if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setHint(null), 2600);
  }, []);

  const setPhaseBoth = useCallback((next: SnowPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  useEffect(
    () => () => {
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    },
    [],
  );

  /* ───────────── Main canvas loop: physics + drawing ───────────── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rt = rtRef.current;

    const binAt = (x: number): SnowBin => {
      const index = Math.max(0, Math.min(BIN_COUNT - 1, Math.floor((x / Math.max(1, rt.worldW)) * BIN_COUNT)));
      return rt.bins[index];
    };
    const surfaceY = (x: number): number => rt.groundLine - (4 + Math.min(1.25, binAt(x).snow) * 9);

    const nextFreeSlot = (desiredXf: number): number => {
      // Place each snowman in a free, evenly spaced spot so they never pile up.
      const used = new Set<number>();
      for (const man of rt.snowmen) {
        const slot = SNOWMAN_SLOTS.findIndex((s) => Math.abs(s - man.xf) < 0.075);
        if (slot >= 0) used.add(slot);
      }
      let best = -1;
      let bestDistance = Infinity;
      SNOWMAN_SLOTS.forEach((slotX, index) => {
        if (used.has(index)) return;
        const distance = Math.abs(slotX - desiredXf);
        if (distance < bestDistance) {
          best = index;
          bestDistance = distance;
        }
      });
      if (best < 0) best = rt.snowmen.length % SNOWMAN_SLOTS.length;
      return SNOWMAN_SLOTS[best];
    };

    const finishSnowman = (base: SnowBall, head: SnowBall) => {
      if (rt.count >= ROUND_SNOWMEN) return;
      const desiredXf = clamp(base.x / Math.max(1, rt.worldW), 0.05, 0.95);
      const placedXf = nextFreeSlot(desiredXf);
      const builtThisRound = rt.count;
      const created: Snowman = {
        id: `snowman-${Date.now()}-${rt.serial++}`,
        xf: placedXf,
        baseR: clamp(base.r, 12, 60),
        headR: clamp(head.r, 8, 34),
        name: builtThisRound === 0 ? 'Ae-sun' : builtThisRound === 1 ? 'Gwan-sik' : null,
        style: Math.floor(Math.random() * 4),
        bornAt: rt.time,
      };
      // Snow puff and sparkles at the meeting point.
      for (let i = 0; i < 14; i += 1) {
        const angle = (Math.PI * 2 * i) / 14 + Math.random();
        rt.puffs.push({
          x: base.x,
          y: base.y - base.r,
          vx: Math.cos(angle) * (30 + Math.random() * 60),
          vy: Math.sin(angle) * (30 + Math.random() * 70) - 30,
          life: 0.7,
          max: 0.7,
          r: 2 + Math.random() * 3.5,
        });
      }
      rt.puffs.push({ x: base.x, y: base.y - base.r * 2.1, vx: 0, vy: -26, life: 1.5, max: 1.5, r: 12, char: '✨' });

      const saved: SavedSnowman = {
        id: created.id,
        x: created.xf,
        baseR: created.baseR,
        headR: created.headR,
        name: created.name,
        style: created.style,
      };
      rt.snowmen.push(created);
      rt.balls = rt.balls.filter((item) => item.id !== base.id && item.id !== head.id);
      rt.count += 1;
      setRoundCount(rt.count);

      recordSnowman({
        snowman: saved,
        large: created.baseR >= LARGE_SNOWMAN_RADIUS,
      });

      playSfx('success');
      if (rt.count === 2) {
        // Ae-sun and Gwan-sik are together. One gentle little celebration.
        setCelebration(true);
        setCelebrationKey((key) => key + 1);
        setBurstKey((key) => key + 1);
        playSfx('magic');
        for (let i = 0; i < 5; i += 1) {
          rt.puffs.push({
            x: base.x + (Math.random() - 0.5) * 50,
            y: surfaceY(base.x) - base.r * 2.4,
            vx: (Math.random() - 0.5) * 20,
            vy: -30 - Math.random() * 20,
            life: 2.2,
            max: 2.2,
            r: 12,
            char: '🤍',
          });
        }
      } else if (rt.count < ROUND_SNOWMEN) {
        showHint(`${created.name ? `${created.name} is ready! ` : ''}${rt.count} of ${ROUND_SNOWMEN} snowmen built. ⛄`);
      }

      if (rt.count >= ROUND_SNOWMEN) {
        // Round complete: five snowmen are built.
        phaseRef.current = 'done';
        setPhase('done');
        let best = progressRef.current.snowyDays.bestChallenge;
        let newBest = false;
        if (modeRef.current === 'challenge') {
          const result = recordSnowyChallenge(rt.count);
          best = result.best;
          newBest = result.newBest;
        }
        setRoundResult({ count: rt.count, best, newBest, mode: modeRef.current });
        setCelebration(false);
        playSfx('success');
      }
    };

    finishSnowmanRef.current = finishSnowman;

    const updateBalls = (dt: number) => {
      for (const ball of rt.balls) {
        if (ball.held) continue;
        if (!ball.onGround) {
          ball.vy += GRAVITY * dt;
          ball.x = clamp(ball.x + ball.vx * dt, 6 + ball.r, Math.max(6 + ball.r, rt.worldW - 6 - ball.r));
          ball.y += ball.vy * dt;
          const groundY = surfaceY(ball.x) - ball.r * 0.9;
          if (ball.y >= groundY) {
            ball.y = groundY;
            ball.vy = 0;
            ball.vx = 0;
            ball.onGround = true;
            playSfx('soft');
            for (let i = 0; i < 5; i += 1) {
              rt.puffs.push({
                x: ball.x + (Math.random() - 0.5) * ball.r,
                y: ball.y + ball.r * 0.8,
                vx: (Math.random() - 0.5) * 40,
                vy: -10 - Math.random() * 20,
                life: 0.4,
                max: 0.4,
                r: 1.5 + Math.random() * 2,
              });
            }
          }
        } else {
          ball.y = surfaceY(ball.x) - ball.r * 0.9;
        }
      }

      // Gentle collisions between snowballs resting on the snow.
      for (let i = 0; i < rt.balls.length; i += 1) {
        for (let j = i + 1; j < rt.balls.length; j += 1) {
          const a = rt.balls[i];
          const b = rt.balls[j];
          if (a.held || b.held || !a.onGround || !b.onGround) continue;
          const dx = b.x - a.x;
          const minDist = a.r + b.r;
          if (Math.abs(dx) < minDist) {
            const push = (minDist - Math.abs(dx)) / 2;
            const dir = dx >= 0 ? 1 : -1;
            a.x = clamp(a.x - dir * push, 6 + a.r, rt.worldW - 6 - a.r);
            b.x = clamp(b.x + dir * push, 6 + b.r, rt.worldW - 6 - b.r);
            a.y = surfaceY(a.x) - a.r * 0.9;
            b.y = surfaceY(b.x) - b.r * 0.9;
          }
        }
      }
    };

    const updateAmbient = (dt: number) => {
      // Soft snowfall.
      for (const flake of rt.flakes) {
        flake.y += flake.speed * dt;
        flake.x += (flake.drift + Math.sin(rt.time * 1.3 + flake.phase) * 12) * dt;
        if (flake.x < -8) flake.x = rt.worldW + 8;
        if (flake.x > rt.worldW + 8) flake.x = -8;
        const landAt = surfaceY(clamp(flake.x, 2, rt.worldW - 2)) + 2;
        if (flake.y >= landAt) {
          const bin = binAt(flake.x);
          bin.snow = Math.min(1.6, bin.snow + 0.07);
          flake.y = -10 - Math.random() * 40;
          flake.x = Math.random() * rt.worldW;
          flake.speed = 26 + Math.random() * 46;
        }
      }
      // Steady snow supply so rolling never runs dry.
      rt.supply += dt * 5;
      while (rt.supply >= 1) {
        rt.supply -= 1;
        const bin = rt.bins[Math.floor(Math.random() * BIN_COUNT)];
        bin.snow = Math.min(1.6, bin.snow + 0.24);
      }
      rt.supplyFlash = Math.max(0, rt.supplyFlash - dt);
    };

    const updatePuffs = (dt: number) => {
      for (const puff of rt.puffs) {
        puff.life -= dt;
        puff.x += puff.vx * dt;
        puff.y += puff.vy * dt;
        puff.vy += 26 * dt;
      }
      rt.puffs = rt.puffs.filter((puff) => puff.life > 0);
    };

    const drawScene = () => {
      const { worldW, worldH, groundLine, time } = rt;
      // Night sky
      const sky = ctx.createLinearGradient(0, 0, 0, worldH);
      sky.addColorStop(0, '#0c1c30');
      sky.addColorStop(0.45, '#1d3b5c');
      sky.addColorStop(0.76, '#4f7398');
      sky.addColorStop(1, '#9fb9d1');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, worldW, worldH);

      // Stars
      ctx.fillStyle = 'rgba(255,248,225,0.85)';
      for (let i = 0; i < 42; i += 1) {
        const sx = ((i * 197.3) % worldW + worldW) % worldW;
        const sy = ((i * 83.7) % (groundLine * 0.62));
        const tw = 0.5 + 0.5 * Math.sin(time * 1.4 + i);
        ctx.globalAlpha = 0.25 + tw * 0.55;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 5 === 0 ? 1.6 : 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Moon with a soft halo
      const moonX = worldW * 0.8;
      const moonY = worldH * 0.15;
      const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 120);
      halo.addColorStop(0, 'rgba(255,243,205,0.42)');
      halo.addColorStop(1, 'rgba(255,243,205,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(moonX - 130, moonY - 130, 260, 260);
      ctx.fillStyle = '#FFF3CD';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(230,214,172,0.5)';
      ctx.beginPath();
      ctx.arc(moonX - 9, moonY - 6, 6, 0, Math.PI * 2);
      ctx.arc(moonX + 10, moonY + 8, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Distant hills
      ctx.fillStyle = '#22405f';
      ctx.beginPath();
      ctx.moveTo(0, groundLine);
      ctx.quadraticCurveTo(worldW * 0.18, groundLine - 120, worldW * 0.38, groundLine - 55);
      ctx.quadraticCurveTo(worldW * 0.6, groundLine - 145, worldW * 0.82, groundLine - 70);
      ctx.quadraticCurveTo(worldW * 0.94, groundLine - 95, worldW, groundLine - 60);
      ctx.lineTo(worldW, groundLine + 10);
      ctx.lineTo(0, groundLine + 10);
      ctx.closePath();
      ctx.fill();

      // Snow caps on hills
      ctx.fillStyle = 'rgba(226,239,250,0.72)';
      ctx.beginPath();
      ctx.moveTo(worldW * 0.29, groundLine - 57);
      ctx.quadraticCurveTo(worldW * 0.38, groundLine - 80, worldW * 0.46, groundLine - 68);
      ctx.quadraticCurveTo(worldW * 0.38, groundLine - 60, worldW * 0.29, groundLine - 57);
      ctx.fill();

      // Pine trees in the distance
      const drawPine = (px: number, py: number, size: number) => {
        ctx.fillStyle = '#17334b';
        ctx.fillRect(px - size * 0.07, py - size * 0.2, size * 0.14, size * 0.28);
        for (let tier = 0; tier < 3; tier += 1) {
          const ty = py - size * (0.15 + tier * 0.26);
          const tw = size * (0.42 - tier * 0.09);
          ctx.beginPath();
          ctx.moveTo(px, ty - size * 0.36);
          ctx.lineTo(px + tw, ty);
          ctx.lineTo(px - tw, ty);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(226,239,250,0.82)';
          ctx.beginPath();
          ctx.moveTo(px, ty - size * 0.36);
          ctx.lineTo(px + tw * 0.55, ty - size * 0.07);
          ctx.lineTo(px - tw * 0.55, ty - size * 0.07);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#17334b';
        }
      };
      drawPine(worldW * 0.08, groundLine, 110);
      drawPine(worldW * 0.19, groundLine - 4, 76);
      drawPine(worldW * 0.9, groundLine - 2, 96);
      drawPine(worldW * 0.98, groundLine + 2, 70);

      // Snowfield base
      ctx.fillStyle = '#E9F2FB';
      ctx.beginPath();
      ctx.moveTo(0, groundLine + 30);
      ctx.quadraticCurveTo(worldW * 0.5, groundLine - 12, worldW, groundLine + 24);
      ctx.lineTo(worldW, worldH);
      ctx.lineTo(0, worldH);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#CFE0F0';
      ctx.beginPath();
      ctx.moveTo(0, groundLine + 92);
      ctx.quadraticCurveTo(worldW * 0.5, groundLine + 58, worldW, groundLine + 100);
      ctx.lineTo(worldW, worldH);
      ctx.lineTo(0, worldH);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#B9CFE3';
      ctx.beginPath();
      ctx.moveTo(0, worldH - 46);
      ctx.quadraticCurveTo(worldW * 0.5, worldH - 76, worldW, worldH - 40);
      ctx.lineTo(worldW, worldH);
      ctx.lineTo(0, worldH);
      ctx.closePath();
      ctx.fill();

      // Snow bank built from the bin values
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(0, worldH);
      for (let i = 0; i < BIN_COUNT; i += 1) {
        const x0 = (i / BIN_COUNT) * worldW;
        const x1 = ((i + 1) / BIN_COUNT) * worldW;
        const top = groundLine - (4 + Math.min(1.25, rt.bins[i].snow) * 9);
        ctx.lineTo(x0, top);
        ctx.lineTo(x1, top);
      }
      ctx.lineTo(worldW, worldH);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(122,158,192,0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < BIN_COUNT; i += 1) {
        const x0 = (i / BIN_COUNT) * worldW;
        const top = groundLine - (4 + Math.min(1.25, rt.bins[i].snow) * 9);
        if (i === 0) ctx.moveTo(x0, top);
        else ctx.lineTo(x0, top);
      }
      ctx.stroke();

      // Overflowing snow sparkles on the ground
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 20; i += 1) {
        const sx = ((i * 149.7 + time * 3) % worldW + worldW) % worldW;
        const sy = groundLine + 34 + ((i * 47) % Math.max(40, worldH - groundLine - 50));
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time * 1.8 + i);
        ctx.beginPath();
        ctx.arc(sx, sy, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Snowmen (persist in the scene)
      for (const man of rt.snowmen) {
        const x = man.xf * worldW;
        const baseY = surfaceY(x) - man.baseR * 0.92;
        const headY = baseY - man.baseR - man.headR * 0.5;
        const pop = Math.min(1, 0.4 + (time - man.bornAt) * 3.2);
        const baseR = man.baseR * pop;
        const headR = man.headR * pop;
        // Shadow
        ctx.fillStyle = 'rgba(80,110,140,0.22)';
        ctx.beginPath();
        ctx.ellipse(x, baseY + baseR * 0.9, baseR * 1.05, baseR * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();

        // Base snowball
        const baseShade = ctx.createRadialGradient(x - baseR * 0.35, baseY - baseR * 0.4, baseR * 0.15, x, baseY, baseR);
        baseShade.addColorStop(0, '#FFFFFF');
        baseShade.addColorStop(0.72, '#F2F8FF');
        baseShade.addColorStop(1, '#C9DCEE');
        ctx.fillStyle = baseShade;
        ctx.strokeStyle = '#9DBAD4';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(x, baseY, baseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Head snowball
        const headShade = ctx.createRadialGradient(x - headR * 0.35, headY - headR * 0.4, headR * 0.15, x, headY, headR);
        headShade.addColorStop(0, '#FFFFFF');
        headShade.addColorStop(0.72, '#F2F8FF');
        headShade.addColorStop(1, '#C9DCEE');
        ctx.fillStyle = headShade;
        ctx.strokeStyle = '#9DBAD4';
        ctx.beginPath();
        ctx.arc(x, headY, headR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Twig arms
        ctx.strokeStyle = '#6B4A32';
        ctx.lineWidth = Math.max(2, baseR * 0.045);
        ctx.lineCap = 'round';
        const armY = baseY - baseR * 0.25;
        ctx.beginPath();
        ctx.moveTo(x - baseR * 0.85, armY);
        ctx.lineTo(x - baseR * 1.7, armY - baseR * 0.42);
        ctx.moveTo(x - baseR * 1.46, armY - baseR * 0.3);
        ctx.lineTo(x - baseR * 1.62, armY - baseR * 0.14);
        ctx.moveTo(x + baseR * 0.85, armY);
        ctx.lineTo(x + baseR * 1.7, armY - baseR * 0.42);
        ctx.moveTo(x + baseR * 1.46, armY - baseR * 0.3);
        ctx.lineTo(x + baseR * 1.62, armY - baseR * 0.14);
        ctx.stroke();

        // Buttons
        ctx.fillStyle = '#2B3A4A';
        for (let b = 0; b < 3; b += 1) {
          ctx.beginPath();
          ctx.arc(x, baseY - baseR * 0.15 + b * baseR * 0.34, Math.max(1.8, baseR * 0.075), 0, Math.PI * 2);
          ctx.fill();
        }

        // Scarf (optional, depends on style)
        const scarfColors = ['#D9786A', '#E99A40', '#5F9E8F', '#B58BC9'];
        if (man.style !== 3) {
          ctx.strokeStyle = scarfColors[man.style % scarfColors.length];
          ctx.lineWidth = Math.max(4, headR * 0.28);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x - headR * 0.72, headY + headR * 0.78);
          ctx.quadraticCurveTo(x, headY + headR * 1.02, x + headR * 0.72, headY + headR * 0.78);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + headR * 0.55, headY + headR * 0.86);
          ctx.lineTo(x + headR * 0.78, headY + headR * 1.5);
          ctx.stroke();
        }

        // Eyes
        ctx.fillStyle = '#243447';
        const eyeOffsetX = headR * 0.34;
        const eyeY = headY - headR * 0.12;
        ctx.beginPath();
        ctx.arc(x - eyeOffsetX, eyeY, Math.max(1.8, headR * 0.09), 0, Math.PI * 2);
        ctx.arc(x + eyeOffsetX, eyeY, Math.max(1.8, headR * 0.09), 0, Math.PI * 2);
        ctx.fill();
        // Twinkle
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(x - eyeOffsetX + headR * 0.03, eyeY - headR * 0.03, Math.max(0.6, headR * 0.03), 0, Math.PI * 2);
        ctx.arc(x + eyeOffsetX + headR * 0.03, eyeY - headR * 0.03, Math.max(0.6, headR * 0.03), 0, Math.PI * 2);
        ctx.fill();

        // Carrot nose
        ctx.fillStyle = '#EF8B2C';
        ctx.strokeStyle = '#C46A18';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, headY + headR * 0.06);
        ctx.lineTo(x + headR * 0.62, headY + headR * 0.22);
        ctx.lineTo(x, headY + headR * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Smile
        ctx.strokeStyle = '#243447';
        ctx.lineWidth = Math.max(1.5, headR * 0.07);
        ctx.beginPath();
        ctx.arc(x, headY + headR * 0.36, headR * 0.36, 0.22 * Math.PI, 0.78 * Math.PI);
        ctx.stroke();

        // Rosy cheeks
        ctx.fillStyle = 'rgba(226,138,138,0.42)';
        ctx.beginPath();
        ctx.ellipse(x - headR * 0.56, headY + headR * 0.28, headR * 0.16, headR * 0.1, 0, 0, Math.PI * 2);
        ctx.ellipse(x + headR * 0.56, headY + headR * 0.28, headR * 0.16, headR * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();

        // Hat (optional, depends on style)
        if (man.style === 1 || man.style === 2) {
          ctx.fillStyle = man.style === 1 ? '#2B3A4A' : '#45634A';
          ctx.fillRect(x - headR * 0.72, headY - headR * 1.28, headR * 1.44, headR * 0.78);
          ctx.fillStyle = man.style === 1 ? '#D9786A' : '#E99A40';
          ctx.fillRect(x - headR * 0.78, headY - headR * 0.62, headR * 1.56, headR * 0.2);
        }

        // Name tag
        if (man.name) {
          ctx.font = '700 13px Caveat, cursive';
          const label = man.name;
          const tw = ctx.measureText(label).width + 16;
          const ty = headY - headR - 16;
          ctx.fillStyle = 'rgba(255,248,236,0.92)';
          ctx.beginPath();
          ctx.roundRect(x - tw / 2, ty - 12, tw, 20, 10);
          ctx.fill();
          ctx.fillStyle = '#795139';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, x, ty - 1);
        }
      }

      // Snowballs on the ground or lifted
      for (const ball of rt.balls) {
        const shade = ctx.createRadialGradient(ball.x - ball.r * 0.35, ball.y - ball.r * 0.4, ball.r * 0.15, ball.x, ball.y, ball.r);
        shade.addColorStop(0, '#FFFFFF');
        shade.addColorStop(0.74, '#F5FAFF');
        shade.addColorStop(1, '#C5D9EC');
        ctx.fillStyle = shade;
        ctx.strokeStyle = ball.held ? '#E99A40' : '#9DBAD4';
        ctx.lineWidth = ball.held ? 2.6 : 1.6;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Rolled snow texture marks
        ctx.save();
        ctx.translate(ball.x, ball.y);
        ctx.rotate(ball.rollAngle);
        ctx.fillStyle = 'rgba(160,190,215,0.45)';
        const markR = Math.max(1.2, ball.r * 0.1);
        ctx.beginPath();
        ctx.arc(ball.r * 0.42, -ball.r * 0.1, markR, 0, Math.PI * 2);
        ctx.arc(-ball.r * 0.34, ball.r * 0.3, markR * 0.85, 0, Math.PI * 2);
        ctx.arc(-ball.r * 0.1, -ball.r * 0.46, markR * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // Soft highlight
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.ellipse(ball.x - ball.r * 0.34, ball.y - ball.r * 0.38, ball.r * 0.26, ball.r * 0.16, -0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drop target highlight while a ball is lifted over a bigger one
      const drag = dragRef.current;
      if (drag && drag.ballId !== null) {
        const held = rt.balls.find((ball) => ball.id === drag.ballId);
        if (held && held.lifted) {
          const base = rt.balls.find(
            (other) =>
              other !== held &&
              other.r >= held.r * 1.12 &&
              Math.abs(other.x - held.x) <= other.r * 0.8 &&
              held.y <= other.y - other.r * 0.3,
          );
          if (base) {
            ctx.strokeStyle = 'rgba(255,208,120,0.95)';
            ctx.lineWidth = 3;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.arc(base.x, base.y, base.r + 8 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.font = '700 14px "Nunito", sans-serif';
            ctx.fillStyle = '#FFF6E0';
            ctx.textAlign = 'center';
            ctx.fillText('Drop to stack!', base.x, base.y - base.r - 18);
          }
        }
      }

      // Puffs and floating hearts
      for (const puff of rt.puffs) {
        const alpha = clamp(puff.life / puff.max, 0, 1);
        if (puff.char) {
          ctx.globalAlpha = alpha;
          ctx.font = `${Math.round(puff.r * 2)}px "Nunito", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(puff.char, puff.x, puff.y);
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = `rgba(255,255,255,${alpha * 0.9})`;
          ctx.beginPath();
          ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Falling snowflakes
      ctx.fillStyle = '#FFFFFF';
      for (const flake of rt.flakes) {
        ctx.globalAlpha = 0.55 + 0.35 * Math.sin(time * 2 + flake.phase);
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let lastTime = performance.now();
    let lastHud = 0;
    let lastTimerSecond = SNOWY_CHALLENGE_SECONDS;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const { width: cssW, height: cssH, dpr } = sizeRef.current;
      if (cssW < 2 || cssH < 2) return;
      const scale = clamp(Math.min(cssW / 470, cssH / 650), 0.45, 1.7);
      const worldW = cssW / scale;
      const worldH = cssH / scale;
      if (rt.W < 2) {
        rt.W = cssW;
        rt.H = cssH;
        rt.scale = scale;
        rt.worldW = worldW;
        rt.worldH = worldH;
        rt.groundLine = worldH * 0.74;
        rt.flakes = createFlakes(worldW);
      } else {
        rt.W = cssW;
        rt.H = cssH;
        if (Math.abs(scale - rt.scale) > 0.001 || rt.worldW !== worldW) {
          const ratio = worldW / Math.max(1, rt.worldW);
          for (const ball of rt.balls) {
            ball.x *= ratio;
            ball.y = ball.y;
          }
          for (const flake of rt.flakes) flake.x *= ratio;
          rt.scale = scale;
          rt.worldW = worldW;
          rt.worldH = worldH;
        }
        rt.groundLine = rt.worldH * 0.74;
      }

      if (!rt.restored && phaseRef.current !== undefined) {
        rt.restored = true;
        rt.snowmen = progressRef.current.snowyDays.snowmen.map((item) => ({
          id: item.id,
          xf: item.x,
          baseR: item.baseR,
          headR: item.headR,
          name: item.name,
          style: item.style,
          bornAt: -100,
        }));
      }

      const active = phaseRef.current === 'playing';
      const ambient = phaseRef.current === 'ready' || phaseRef.current === 'done';
      if (active || ambient) rt.time += dt;

      if (active) {
        updateAmbient(dt);
        updateBalls(dt);
        updatePuffs(dt);
        if (modeRef.current === 'challenge') {
          rt.timer = Math.max(0, rt.timer - dt);
          const sec = Math.ceil(rt.timer);
          if (sec !== lastTimerSecond || now - lastHud > 150) {
            lastTimerSecond = sec;
            lastHud = now;
            setTimer(sec);
          }
          if (rt.timer <= 0) {
            phaseRef.current = 'done';
            setPhase('done');
            const result = recordSnowyChallenge(rt.count);
            setRoundResult({ count: rt.count, best: result.best, newBest: result.newBest, mode: 'challenge' });
            playSfx(rt.count > 0 ? 'success' : 'soft');
          }
        }
      } else if (ambient) {
        updateAmbient(dt);
        updatePuffs(dt);
        // Let any balls settle visually when paused/over is not needed.
      }

      ctx.setTransform(dpr * rt.scale, 0, 0, dpr * rt.scale, 0, 0);
      ctx.clearRect(0, 0, rt.worldW, rt.worldH);
      drawScene();
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      finishSnowmanRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasRef, sizeRef, playSfx, recordSnowman, recordSnowyChallenge, showHint]);

  /* ───────────── Pointer helpers ───────────── */
  const toWorld = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const rt = rtRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) / rt.scale, y: (event.clientY - rect.top) / rt.scale };
  };

  const surfaceYAt = (x: number): number => {
    const rt = rtRef.current;
    const index = Math.max(0, Math.min(BIN_COUNT - 1, Math.floor((x / Math.max(1, rt.worldW)) * BIN_COUNT)));
    return rt.groundLine - (4 + Math.min(1.25, rt.bins[index].snow) * 9);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'playing') return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    const rt = rtRef.current;
    const point = toWorld(event);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture may be unavailable on older browsers.
    }

    // Grab an existing snowball first (top-most).
    const balls = [...rt.balls].sort((a, b) => b.r - a.r);
    const grabbed = balls.find((ball) => Math.hypot(ball.x - point.x, ball.y - point.y) <= Math.max(ball.r, 22));
    if (grabbed) {
      grabbed.held = true;
      grabbed.lifted = false;
      grabbed.onGround = false;
      grabbed.vx = 0;
      grabbed.vy = 0;
      dragRef.current = {
        pointerId: event.pointerId,
        ballId: grabbed.id,
        offsetX: clamp(point.x - grabbed.x, -grabbed.r * 0.6, grabbed.r * 0.6),
        offsetY: clamp(point.y - grabbed.y, -grabbed.r * 0.6, grabbed.r * 0.6),
        pointerX: point.x,
        pointerY: point.y,
      };
      playSfx('click');
      return;
    }

    // Otherwise gather snow at the pointer to start a new snowball.
    if (point.y < rt.groundLine - 46) {
      showHint('Drag on the snowy ground to gather a snowball.');
      return;
    }
    const index = Math.max(0, Math.min(BIN_COUNT - 1, Math.floor((point.x / Math.max(1, rt.worldW)) * BIN_COUNT)));
    const bin = rt.bins[index];
    if (bin.snow < 0.22) {
      showHint('Waiting for a little more snow here...');
      return;
    }
    bin.snow = Math.max(0, bin.snow - 0.1);
    const x = clamp(point.x, 10, rt.worldW - 10);
    const ball: SnowBall = {
      id: rt.serial++,
      x,
      y: surfaceYAt(x) - SNOWBALL_START_RADIUS * 0.9,
      r: SNOWBALL_START_RADIUS,
      vx: 0,
      vy: 0,
      onGround: true,
      held: true,
      lifted: false,
      rollAngle: Math.random() * Math.PI * 2,
    };
    rt.balls.push(ball);
    dragRef.current = {
      pointerId: event.pointerId,
      ballId: ball.id,
      offsetX: 0,
      offsetY: 0,
      pointerX: point.x,
      pointerY: point.y,
    };
    playSfx('soft');
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const rt = rtRef.current;
    const point = toWorld(event);
    drag.pointerX = point.x;
    drag.pointerY = point.y;
    const ball = rt.balls.find((item) => item.id === drag.ballId);
    if (!ball) return;

    const targetX = clamp(point.x - drag.offsetX, 8 + ball.r, Math.max(8 + ball.r, rt.worldW - 8 - ball.r));
    const surface = surfaceYAt(targetX);
    const restingY = surface - ball.r * 0.9;
    const wantsLift = point.y - drag.offsetY < restingY - 20;
    ball.lifted = wantsLift;
    ball.held = true;
    ball.onGround = false;

    if (wantsLift) {
      ball.x = targetX;
      ball.y = clamp(point.y - drag.offsetY, ball.r + 8, rt.worldH);
      ball.vx = 0;
      ball.vy = 0;
      return;
    }

    // Rolling on the snow: grow while collecting snow.
    const previousX = ball.x;
    const dx = targetX - previousX;
    ball.x = targetX;
    ball.y = restingY;
    if (Math.abs(dx) > 0.02) {
      ball.rollAngle += dx / Math.max(6, ball.r);
      const steps = Math.max(1, Math.ceil(Math.abs(dx) / 5));
      const stepDx = dx / steps;
      for (let s = 0; s < steps; s += 1) {
        const sx = previousX + stepDx * (s + 0.5);
        const index = Math.max(0, Math.min(BIN_COUNT - 1, Math.floor((sx / Math.max(1, rt.worldW)) * BIN_COUNT)));
        const bin = rt.bins[index];
        const snowFactor = clamp(bin.snow / 0.3, 0, 1.15);
        if (snowFactor <= 0.02 || ball.r >= SNOWBALL_MAX_RADIUS) continue;
        const areaGain = Math.abs(stepDx) * GROW_PER_PX * snowFactor;
        const nextR = Math.min(SNOWBALL_MAX_RADIUS, Math.sqrt(ball.r * ball.r + areaGain));
        ball.r = nextR;
        bin.snow = Math.max(0, bin.snow - Math.abs(stepDx) * CONSUME_PER_PX * snowFactor);
      }
      ball.y = surfaceYAt(ball.x) - ball.r * 0.9;
    }
  };

  const endDrag = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    const rt = rtRef.current;
    const ball = rt.balls.find((item) => item.id === drag.ballId);
    if (!ball) return;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore when capture was not set.
    }
    ball.held = false;

    // Try to stack onto a bigger snowball when dropped from above.
    const candidates = rt.balls
      .filter(
        (other) =>
          other !== ball &&
          !other.held &&
          other.onGround &&
          other.r >= ball.r * 1.12 &&
          Math.abs(other.x - ball.x) <= other.r * 0.8,
      )
      .sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
    const base = candidates.length > 0 && ball.lifted ? candidates[0] : null;
    if (base) {
      finishSnowmanRef.current?.(base, ball);
      return;
    }

    if (ball.lifted || !ball.onGround) {
      ball.onGround = false;
      ball.vy = 0;
    } else {
      ball.onGround = true;
      ball.y = surfaceYAt(ball.x) - ball.r * 0.9;
    }
  };

  /* ───────────── Game controls ───────────── */
  const resetRoundState = (nextMode: SnowMode) => {
    const rt = rtRef.current;
    rt.balls = [];
    rt.puffs = [];
    rt.snowmen = [];
    rt.count = 0;
    rt.timer = nextMode === 'challenge' ? SNOWY_CHALLENGE_SECONDS : 0;
    rt.supplyFlash = 0;
    rt.bins = Array.from({ length: BIN_COUNT }, () => ({ snow: 0.95 }));
    dragRef.current = null;
    setRoundCount(0);
    setTimer(SNOWY_CHALLENGE_SECONDS);
    setRoundResult(null);
    setCelebration(false);
    setHint(null);
    setBurstKey(0);
  };

  const startGame = (nextMode: SnowMode) => {
    modeRef.current = nextMode;
    setMode(nextMode);
    resetRoundState(nextMode);
    setPhaseBoth('playing');
    playSfx('click');
    showHint('Drag on the snow to roll a snowball. Roll it to make it bigger!');
  };

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'playing') {
      setPhaseBoth('paused');
      dragRef.current = null;
      playSfx('soft');
    } else if (phaseRef.current === 'paused') {
      setPhaseBoth('playing');
      playSfx('click');
    }
  }, [playSfx, setPhaseBoth]);

  const restart = () => {
    resetRoundState(modeRef.current);
    setPhaseBoth('playing');
    playSfx('click');
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === 'p' || event.key === 'P') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'paused') togglePause();
      }
      if (event.key === 'Escape') {
        if (celebration) {
          setCelebration(false);
          return;
        }
        if (phaseRef.current === 'playing' || phaseRef.current === 'paused') togglePause();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePause, celebration]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && phaseRef.current === 'playing') {
        setPhaseBoth('paused');
        dragRef.current = null;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [setPhaseBoth]);

  // Lock page scrolling only while gameplay is active.
  useEffect(() => {
    if (phase === 'ready') return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  const active = phase !== 'ready';
  const timerText = `${Math.floor(timer / 60)}:${String(timer % 60).padStart(2, '0')}`;
  const stayOnPage = phase === 'done' || phase === 'paused';

  return (
    <div>
      <div
        className={
          stayOnPage
            ? 'fixed inset-0 z-[80] flex flex-col bg-[#0f2238]'
            : active
              ? 'fixed inset-0 z-[80] flex flex-col bg-[#0f2238]'
              : 'game-shell'
        }
      >
        {/* HUD while playing */}
        {active && (
          <div className="safe-top flex shrink-0 items-center justify-between gap-1.5 border-b border-white/10 bg-[#0f2238]/95 px-2 pb-2 text-cream">
            <Link
              to="/village"
              className="inline-flex h-10 min-w-[44px] items-center justify-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 text-xs font-extrabold transition hover:bg-white/20 active:scale-95"
              aria-label="Exit to the village"
              onClick={() => playSfx('click')}
            >
              ← <span className="hidden min-[380px]:inline">Exit</span>
            </Link>
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-extrabold whitespace-nowrap">
                {mode === 'cozy' ? '🌙 Cozy' : `⏱ ${timerText}`}
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-extrabold whitespace-nowrap" aria-live="polite">
                ⛄ {roundCount}/{ROUND_SNOWMEN}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={togglePause}
                disabled={phase === 'done'}
                className="inline-flex h-10 min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-white/10 px-2.5 text-sm font-extrabold transition hover:bg-white/20 active:scale-95 disabled:opacity-40"
                aria-label={phase === 'paused' ? 'Resume game' : 'Pause game (P)'}
              >
                {phase === 'paused' ? '▶' : '❚❚'}
              </button>
              <button
                type="button"
                onClick={restart}
                className="inline-flex h-10 min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-white/10 px-2.5 text-sm font-extrabold transition hover:bg-white/20 active:scale-95"
                aria-label="Restart"
              >
                ↺
              </button>
            </div>
          </div>
        )}

        <div className={active ? 'relative min-h-0 flex-1' : 'relative h-[clamp(420px,66dvh,620px)] w-full'}>
          <canvas
            ref={canvasRef}
            className="block h-full w-full touch-none select-none"
            aria-label="Snowy Days With You. Drag on the snow to roll a snowball, roll it to grow, and drop a smaller snowball onto a larger one to build a snowman."
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onLostPointerCapture={endDrag}
            onContextMenu={(event) => event.preventDefault()}
          />
          <ConfettiBurst burstKey={burstKey} className="z-20" />

          {/* Transient hint banner */}
          <AnimatePresence>
            {hint && phase === 'playing' && !celebration && (
              <motion.div
                key="snow-hint"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="pointer-events-none absolute left-1/2 top-3 z-20 w-[92%] max-w-sm -translate-x-1/2 rounded-2xl border border-white/25 bg-[#1b3450]/85 px-3 py-2 text-center text-xs font-extrabold text-cream shadow-lift backdrop-blur-sm"
                role="status"
                aria-live="polite"
              >
                {hint}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom bar while active */}
          {active && phase !== 'done' && (
            <div className="safe-bottom pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 px-2 pb-1.5">
              <p className="pointer-events-auto max-w-[74%] rounded-xl bg-[#0f2238]/70 px-2.5 py-1.5 text-[10px] font-bold leading-snug text-cream/90 backdrop-blur-sm sm:text-[11px]">
                {mode === 'cozy'
                  ? `Cozy mode: build ${ROUND_SNOWMEN} snowmen at your own pace. Drag to roll, roll to grow, stack a small ball on a big one.`
                  : `Challenge: build ${ROUND_SNOWMEN} snowmen before the 120 seconds end.`}
              </p>
              <span className="pointer-events-auto inline-flex h-10 shrink-0 items-center gap-1 rounded-full border border-white/20 bg-[#1b3450]/85 px-3 text-[11px] font-extrabold text-cream shadow-soft backdrop-blur-sm">
                ⛄ {roundCount}/{ROUND_SNOWMEN}
              </span>
            </div>
          )}

          {/* Ready / start overlay */}
          {phase === 'ready' && (
            <div className="absolute inset-0 z-30 overflow-y-auto bg-[#0c1c30]/45 p-3 backdrop-blur-[2px] [touch-action:pan-y]">
              <div className="flex min-h-full items-center justify-center py-1">
                <div className="paper-card w-full max-w-sm rounded-[1.6rem] p-4 text-center shadow-lift sm:p-5">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#9DBAD4]/50 bg-[#E9F2FB] text-2xl" aria-hidden="true">
                    ⛄
                  </div>
                  <p className="mt-2 font-hand text-2xl leading-none text-burnt">Even the coldest days feel warm with you.</p>
                  <h2 className="mt-1 font-display text-[1.6rem] font-extrabold leading-tight sm:text-2xl">Snowy Days With You</h2>
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed text-brown sm:text-sm">
                    Build {ROUND_SNOWMEN} snowmen in one cozy round. Drag on the snow to roll a snowball, roll it to grow, then drop a
                    smaller ball onto a bigger one. The first two are Ae-sun and Gwan-sik.
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Choose a snow mode">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={mode === 'cozy'}
                      onClick={() => {
                        modeRef.current = 'cozy';
                        setMode('cozy');
                        playSfx('click');
                      }}
                      className={`rounded-2xl border-2 px-3 py-2 text-left transition active:scale-[0.98] ${
                        mode === 'cozy'
                          ? 'border-tangerine bg-[#FCE7CA] text-ink shadow-soft'
                          : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50'
                      }`}
                    >
                      <span className="block text-sm font-extrabold">Cozy mode</span>
                      <span className="block text-[11px] font-bold opacity-80">No timer. Build 5 snowmen and relax.</span>
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={mode === 'challenge'}
                      onClick={() => {
                        modeRef.current = 'challenge';
                        setMode('challenge');
                        playSfx('click');
                      }}
                      className={`rounded-2xl border-2 px-3 py-2 text-left transition active:scale-[0.98] ${
                        mode === 'challenge'
                          ? 'border-tangerine bg-[#FCE7CA] text-ink shadow-soft'
                          : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50'
                      }`}
                    >
                      <span className="block text-sm font-extrabold">Challenge</span>
                      <span className="block text-[11px] font-bold opacity-80">120 seconds. Build 5 snowmen!</span>
                    </button>
                  </div>

                  <button type="button" onClick={() => startGame(mode)} className="btn-primary mt-3.5 w-full" autoFocus>
                    Start building ⛄
                  </button>
                  {state.snowyDays.bestChallenge > 0 && (
                    <p className="mt-2 text-[11px] font-extrabold text-brown/85">Best challenge: {state.snowyDays.bestChallenge} of {ROUND_SNOWMEN} snowmen</p>
                  )}
                  {state.snowyDays.snowmen.length > 0 && (
                    <p className="mt-1.5 text-[11px] font-bold text-brown/80">
                      ⛄ {state.snowyDays.snowmen.length} snowmen from your last round are waiting in the snow.
                    </p>
                  )}
                  <p className="mt-2 text-[11px] font-semibold leading-relaxed text-brown/75">
                    Pause or restart whenever you like. Touch, mouse and pen all work.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Paused overlay */}
          {phase === 'paused' && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#0c1c30]/70 p-4 backdrop-blur-[2px]">
              <div className="paper-card w-full max-w-xs rounded-[1.6rem] p-5 text-center shadow-lift">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F2FB] text-2xl" aria-hidden="true">
                  ⛄
                </div>
                <h2 className="mt-2 font-display text-2xl font-extrabold">Paused for a moment</h2>
                <p className="mt-1 text-sm font-semibold text-brown">The snow can wait. Your snowmen will stay right here.</p>
                <div className="mt-4 flex flex-col gap-2">
                  <button type="button" onClick={togglePause} className="btn-primary w-full" autoFocus>
                    Resume playing
                  </button>
                  <button type="button" onClick={restart} className="btn-secondary w-full">
                    Restart
                  </button>
                  <Link to="/village" onClick={() => playSfx('click')} className="btn-ghost w-full">
                    Exit to the village
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Round finished overlay: warm snowy ending scene */}
          {phase === 'done' && roundResult && (
            <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#0c1c30]/55 p-4 backdrop-blur-[1px]">
              <div className="relative w-full max-w-sm overflow-hidden rounded-[1.8rem] border-2 border-white/50 p-5 text-center shadow-lift" style={{ background: 'radial-gradient(circle at 50% 0%, #FFFFFF 0%, #EAF3FC 45%, #CFE1F2 100%)' }}>
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((heart) => (
                    <span key={heart} className="intro-heart is-on absolute bottom-20 text-xl" style={{ left: `${10 + heart * 20}%`, animationDelay: `${heart * 0.5}s` }}>
                      🤍
                    </span>
                  ))}
                </div>
                <p className="relative font-hand text-2xl leading-none text-burnt">
                  {roundResult.mode === 'challenge'
                    ? roundResult.count >= ROUND_SNOWMEN
                      ? 'You did it in time! ⏱'
                      : "Time's up!"
                    : 'Our little winter scene'}
                </p>
                <h2 className="relative mt-1 font-display text-2xl font-extrabold leading-tight text-ink">
                  {roundResult.count >= ROUND_SNOWMEN
                    ? 'Five snowmen, one warm winter. 🤍'
                    : `You built ${roundResult.count} ${roundResult.count === 1 ? 'snowman' : 'snowmen'}!`}
                </h2>
                <div className="relative mt-3 flex items-end justify-center gap-1 text-3xl" aria-hidden="true">
                  {Array.from({ length: Math.max(1, roundResult.count) }).map((_, index) => (
                    <span key={index} className={index === 1 ? 'text-4xl' : ''}>⛄</span>
                  ))}
                </div>
                <p className="relative mt-3 font-hand text-[1.5rem] leading-snug text-ink">
                  {roundResult.count >= ROUND_SNOWMEN
                    ? 'Evlo kulira irunthalum, un kooda iruntha pothum, yen Pavii. 🤍'
                    : 'Paravala Pavii. Konjam neram rest eduthuko, aprom innoru try pannalaam. 🤍'}
                </p>
                {roundResult.mode === 'challenge' && (
                  <p className="relative mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#FCE7CA] px-3.5 py-1.5 text-xs font-extrabold text-ink">
                    Best: {roundResult.best} of {ROUND_SNOWMEN} snowmen
                    {roundResult.newBest && <span className="ml-1 text-burnt">· New best!</span>}
                  </p>
                )}
                <div className="relative mt-4 flex flex-col gap-2">
                  <button type="button" onClick={() => startGame(modeRef.current)} className="btn-primary w-full" autoFocus>
                    Play again ↺
                  </button>
                  <Link to="/village" onClick={() => playSfx('click')} className="btn-secondary w-full">
                    Return to Village
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Together celebration */}
          <AnimatePresence>
            {celebration && phase !== 'done' && (
              <motion.div
                key={`together-${celebrationKey}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 flex items-center justify-center bg-[#0c1c30]/70 p-4 backdrop-blur-[2px]"
                role="dialog"
                aria-modal="true"
                aria-label="Together, even in the snow"
              >
                <motion.div
                  initial={{ y: 20, scale: 0.94 }}
                  animate={{ y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 22 }}
                  className="relative w-full max-w-sm overflow-hidden rounded-[1.8rem] border-2 border-[#E9C46A]/70 p-5 text-center shadow-lift"
                  style={{ background: 'radial-gradient(circle at 50% 0%, #FFFFFF 0%, #EAF3FC 45%, #CFE1F2 100%)' }}
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((heart) => (
                      <span
                        key={heart}
                        className="intro-heart is-on absolute bottom-16 text-2xl"
                        style={{ left: `${12 + heart * 19}%`, animationDelay: `${heart * 0.4}s` }}
                      >
                        🤍
                      </span>
                    ))}
                  </div>
                  <div className="relative mx-auto flex h-20 w-20 items-center justify-center gap-1 text-4xl" aria-hidden="true">
                    <span>⛄</span>
                    <span className="text-2xl">🤍</span>
                    <span>⛄</span>
                  </div>
                  <p className="relative mt-2 font-hand text-2xl leading-none text-burnt">Ae-sun &amp; Gwan-sik</p>
                  <h2 className="relative mt-1 font-display text-2xl font-extrabold leading-tight text-ink">
                    {SNOWY_TOGETHER_LINES.title}
                  </h2>
                  <p className="relative mt-2 font-hand text-[1.5rem] leading-snug text-ink">{SNOWY_TOGETHER_LINES.tamil}</p>
                  <div className="relative mt-4 flex flex-col gap-2">
                    <button type="button" onClick={() => setCelebration(false)} className="btn-primary w-full" autoFocus>
                      Keep building ⛄
                    </button>
                    <Link to="/village" onClick={() => playSfx('click')} className="btn-secondary w-full">
                      Back to the village
                    </Link>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Cozy info below the ready game (normal page flow) */}
      {phase === 'ready' && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <section className="paper-card rounded-[1.5rem] p-4" aria-label="How to play">
            <h2 className="font-display text-lg font-extrabold">How to play</h2>
            <ul className="mt-2 space-y-1.5 text-xs font-bold leading-relaxed text-brown">
              <li>
                <span className="text-ink">Gather:</span> touch or drag on the snowy ground to roll up a snowball.
              </li>
              <li>
                <span className="text-ink">Roll:</span> drag a snowball across the snow. It grows as it collects snow.
              </li>
              <li>
                <span className="text-ink">Stack:</span> lift a smaller snowball and drop it on a bigger one to make a snowman.
              </li>
              <li>
                <span className="text-ink">Finish:</span> build {ROUND_SNOWMEN} snowmen to complete the round. The first two are Ae-sun and Gwan-sik. 🤍
              </li>
            </ul>
          </section>
          <section className="paper-card rounded-[1.5rem] p-4" aria-label="Two little ways to play">
            <h2 className="font-display text-lg font-extrabold">Two little ways to play</h2>
            <p className="mt-2 text-xs font-bold leading-relaxed text-brown">
              <span className="text-ink">Cozy:</span> no timer. Take your time and build all five snowmen.
            </p>
            <p className="mt-1.5 text-xs font-bold leading-relaxed text-brown">
              <span className="text-ink">Challenge:</span> build all five snowmen before 120 seconds end. Pausing stops the timer.
            </p>
            <p className="mt-2 font-hand text-xl leading-snug text-brown">Summa oru winter evening. 🤍</p>
          </section>
        </div>
      )}
    </div>
  );
}
