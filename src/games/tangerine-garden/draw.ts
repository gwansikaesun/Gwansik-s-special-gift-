/* Canvas illustrations for Gwan-sik's Tangerine Garden.
   Everything here is original vector-style drawing, no external images. */

import type { Season } from '../../types';
import type { GardenItem, GardenItemType, GardenRuntime } from './engine';
import { BASKET_HALF, BASKET_OFFSET } from './engine';

interface GardenPalette {
  skyTop: string;
  skyBottom: string;
  sun: string;
  hillFar: string;
  hillMid: string;
  grassTop: string;
  grassBottom: string;
  canopyA: string;
  canopyB: string;
  canopyC: string;
  trunk: string;
  fence: string;
  flowerA: string;
  flowerB: string;
  accent: string;
}

const PALETTES: Record<Season, GardenPalette> = {
  spring: {
    skyTop: '#F5DAD2',
    skyBottom: '#FCF1DD',
    sun: '#F8CE84',
    hillFar: '#BACDA8',
    hillMid: '#9BB78D',
    grassTop: '#CDD6A2',
    grassBottom: '#A9BE87',
    canopyA: '#8AA173',
    canopyB: '#769061',
    canopyC: '#9FB685',
    trunk: '#7A5039',
    fence: '#D7B48B',
    flowerA: '#D6A19A',
    flowerB: '#FFF3DF',
    accent: '#E99A40',
  },
  summer: {
    skyTop: '#F7D69E',
    skyBottom: '#FDF1D1',
    sun: '#F6BC56',
    hillFar: '#ABC18F',
    hillMid: '#8FA978',
    grassTop: '#C9D598',
    grassBottom: '#9DB57D',
    canopyA: '#6A8A5C',
    canopyB: '#58764F',
    canopyC: '#7F9B68',
    trunk: '#784D35',
    fence: '#D4AF7C',
    flowerA: '#E99A40',
    flowerB: '#FFF3DF',
    accent: '#C97835',
  },
  autumn: {
    skyTop: '#F1CC99',
    skyBottom: '#FAE7C4',
    sun: '#F2B15A',
    hillFar: '#D3B17D',
    hillMid: '#BD965F',
    grassTop: '#E2C990',
    grassBottom: '#C9AA74',
    canopyA: '#C9823E',
    canopyB: '#B76A34',
    canopyC: '#DD9F52',
    trunk: '#6E4530',
    fence: '#C79D6E',
    flowerA: '#D99A4D',
    flowerB: '#FBECCD',
    accent: '#C97835',
  },
  winter: {
    skyTop: '#C9D8DE',
    skyBottom: '#F4EFE6',
    sun: '#F6E2B5',
    hillFar: '#C2CFCC',
    hillMid: '#AEC0BC',
    grassTop: '#EDF0E8',
    grassBottom: '#D5DFD5',
    canopyA: '#7C9586',
    canopyB: '#6A8577',
    canopyC: '#96ACA0',
    trunk: '#644533',
    fence: '#C8C3B6',
    flowerA: '#F0C7BE',
    flowerB: '#FFFDF8',
    accent: '#C97835',
  },
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#FFF9EE';
  ctx.beginPath();
  ctx.ellipse(x, y, 52 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 24 * scale, y - 7 * scale, 26 * scale, 17 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 12 * scale, y - 13 * scale, 32 * scale, 21 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 40 * scale, y - 4 * scale, 22 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number, time: number, season: Season): void {
  const p = PALETTES[season];
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, p.skyTop);
  sky.addColorStop(0.56, p.skyBottom);
  sky.addColorStop(1, p.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Sun with a soft glow
  const sunX = W * 0.82;
  const sunY = H * 0.16;
  const glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, Math.min(W, H) * 0.34);
  glow.addColorStop(0, 'rgba(255,234,184,0.85)');
  glow.addColorStop(0.45, 'rgba(255,214,140,0.28)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H * 0.7);
  ellipse(ctx, sunX, sunY, Math.min(W, H) * 0.055, Math.min(W, H) * 0.055, p.sun);
  ellipse(ctx, sunX, sunY, Math.min(W, H) * 0.04, Math.min(W, H) * 0.04, 'rgba(255,244,214,0.75)');

  // Clouds drift slowly and wrap around
  const cloudSpan = W + 220;
  const c1x = ((time * 7 + 40) % cloudSpan) - 110;
  const c2x = ((time * 5 + W * 0.55) % cloudSpan) - 110;
  drawCloud(ctx, c1x, H * 0.14, 0.78, 0.86);
  drawCloud(ctx, c2x, H * 0.24, 0.56, 0.6);

  // Birds
  ctx.strokeStyle = 'rgba(94,109,96,0.6)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  const birdShift = (time * 8) % (W + 80);
  for (let index = 0; index < 3; index += 1) {
    const bx = ((birdShift + index * 26 + W * 0.2) % (W + 80)) - 40;
    const by = H * 0.2 + index * 11 + Math.sin(time * 1.3 + index) * 2;
    ctx.beginPath();
    ctx.moveTo(bx - 7, by);
    ctx.quadraticCurveTo(bx - 3, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 5, bx + 7, by);
    ctx.stroke();
  }

  // Distant hills
  const hillBase = H * 0.5;
  ctx.fillStyle = p.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, hillBase);
  ctx.bezierCurveTo(W * 0.18, hillBase - H * 0.14, W * 0.36, hillBase - H * 0.06, W * 0.55, hillBase - H * 0.02);
  ctx.bezierCurveTo(W * 0.72, hillBase - H * 0.15, W * 0.88, hillBase - H * 0.1, W, hillBase - H * 0.04);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.hillMid;
  ctx.beginPath();
  ctx.moveTo(0, hillBase + H * 0.045);
  ctx.bezierCurveTo(W * 0.22, hillBase - H * 0.03, W * 0.4, hillBase + H * 0.03, W * 0.58, hillBase + H * 0.05);
  ctx.bezierCurveTo(W * 0.76, hillBase - H * 0.01, W * 0.9, hillBase + H * 0.02, W, hillBase + H * 0.04);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Distant orchard rows on the hill
  const treeBaseY = H * 0.535;
  const farCount = Math.max(5, Math.round(W / 74));
  for (let index = 0; index < farCount; index += 1) {
    const tx = ((index + 0.4) / farCount) * (W + 30) - 15;
    const scale = 0.6 + ((index * 17) % 5) * 0.05;
    ctx.fillStyle = p.trunk;
    ctx.fillRect(tx - 2 * scale, treeBaseY - 22 * scale, 4 * scale, 24 * scale);
    ellipse(ctx, tx - 8 * scale, treeBaseY - 28 * scale, 13 * scale, 12 * scale, p.canopyB);
    ellipse(ctx, tx + 8 * scale, treeBaseY - 28 * scale, 13 * scale, 12 * scale, p.canopyB);
    ellipse(ctx, tx, treeBaseY - 36 * scale, 15 * scale, 14 * scale, p.canopyA);
    ctx.fillStyle = '#E99A40';
    ctx.beginPath();
    ctx.arc(tx - 4 * scale, treeBaseY - 28 * scale, 2.2 * scale, 0, Math.PI * 2);
    ctx.arc(tx + 7 * scale, treeBaseY - 34 * scale, 2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Meadow
  const grass = ctx.createLinearGradient(0, H * 0.54, 0, H);
  grass.addColorStop(0, p.grassTop);
  grass.addColorStop(1, p.grassBottom);
  ctx.fillStyle = grass;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.565);
  ctx.bezierCurveTo(W * 0.25, H * 0.54, W * 0.62, H * 0.585, W, H * 0.555);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Soft patch of light from the sun
  const light = ctx.createRadialGradient(sunX, sunY + H * 0.25, 10, sunX, sunY + H * 0.25, W * 0.65);
  light.addColorStop(0, 'rgba(255,238,193,0.35)');
  light.addColorStop(1, 'rgba(255,238,193,0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, H * 0.5, W, H * 0.5);

  // Low fence in the middle distance
  ctx.strokeStyle = p.fence;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.65;
  const fenceY = H * 0.585;
  ctx.beginPath();
  ctx.moveTo(0, fenceY);
  ctx.lineTo(W, fenceY - 4);
  ctx.moveTo(0, fenceY + 9);
  ctx.lineTo(W, fenceY + 5);
  ctx.stroke();
  for (let fx = 14; fx < W; fx += 38) {
    ctx.beginPath();
    ctx.moveTo(fx, fenceY - 9);
    ctx.lineTo(fx + 1, fenceY + 16);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Grass tufts and little flowers near the edges
  const tuftBaseY = H - 8;
  ctx.strokeStyle = 'rgba(84,110,74,0.55)';
  ctx.lineWidth = 2;
  for (let index = 0; index < 9; index += 1) {
    const gx = 16 + ((index * 97) % Math.max(40, W - 30));
    ctx.beginPath();
    ctx.moveTo(gx, tuftBaseY);
    ctx.quadraticCurveTo(gx - 3, tuftBaseY - 8, gx - 6, tuftBaseY - 12);
    ctx.moveTo(gx, tuftBaseY);
    ctx.quadraticCurveTo(gx + 2, tuftBaseY - 10, gx + 5, tuftBaseY - 13);
    ctx.stroke();
  }
  const flowerPositions = [0.07, 0.93, 0.17, 0.84];
  flowerPositions.forEach((ratio, index) => {
    const fx = ratio * W;
    const fy = H - 22 - (index % 2) * 14;
    const color = index % 2 === 0 ? p.flowerA : p.flowerB;
    ctx.strokeStyle = 'rgba(84,110,74,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx, fy + 14);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = (petal / 5) * Math.PI * 2 + time * 0.12;
      ellipse(ctx, fx + Math.cos(angle) * 4.2, fy + Math.sin(angle) * 4.2, 3.4, 3.4, color);
    }
    ellipse(ctx, fx, fy, 2.4, 2.4, '#E99A40');
  });

  // Overhanging orchard branches at the top corners
  drawCanopy(ctx, W, H, time, p, false);
}

function drawCanopy(ctx: CanvasRenderingContext2D, W: number, _H: number, time: number, p: GardenPalette, front: boolean): void {
  const sway = Math.sin(time * 1.2) * 3;
  if (front) return;
  ctx.save();
  // Left branch
  ctx.strokeStyle = p.trunk;
  ctx.lineWidth = Math.max(7, W * 0.018);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 16);
  ctx.quadraticCurveTo(W * 0.12, 12 + sway, W * 0.24, 44 + sway);
  ctx.stroke();
  ctx.lineWidth = Math.max(4, W * 0.011);
  ctx.beginPath();
  ctx.moveTo(W * 0.1, 16 + sway);
  ctx.quadraticCurveTo(W * 0.18, 4 + sway, W * 0.29, 10 + sway);
  ctx.stroke();
  // Right branch
  ctx.lineWidth = Math.max(7, W * 0.018);
  ctx.beginPath();
  ctx.moveTo(W + 8, 20);
  ctx.quadraticCurveTo(W * 0.88, 12 - sway, W * 0.77, 46 - sway);
  ctx.stroke();
  ctx.lineWidth = Math.max(4, W * 0.011);
  ctx.beginPath();
  ctx.moveTo(W * 0.9, 14 - sway);
  ctx.quadraticCurveTo(W * 0.82, 4 - sway, W * 0.72, 12 - sway);
  ctx.stroke();

  // Leaf clusters
  const leftLeaves: [number, number, number, number, string][] = [
    [-6, 10, 34, 22, p.canopyB],
    [22, 22, 27, 19, p.canopyA],
    [50, 14, 30, 21, p.canopyB],
    [78, 30, 26, 17, p.canopyC],
    [104, 12, 24, 16, p.canopyA],
    [128, 28, 20, 14, p.canopyB],
    [148, 42, 15, 11, p.canopyC],
  ];
  for (const [lx, ly, rx, ry, color] of leftLeaves) {
    const ratio = lx / Math.max(1, W);
    ellipse(ctx, lx + sway * ratio, ly, Math.min(rx, W * 0.1), ry, color);
  }
  const rightStart = W;
  const rightLeaves: [number, number, number, number, string][] = [
    [4, 12, 34, 22, p.canopyB],
    [-24, 24, 27, 19, p.canopyA],
    [-52, 16, 30, 21, p.canopyB],
    [-80, 32, 26, 17, p.canopyC],
    [-106, 14, 24, 16, p.canopyA],
    [-130, 30, 20, 14, p.canopyB],
    [-150, 44, 15, 11, p.canopyC],
  ];
  for (const [dx, ly, rx, ry, color] of rightLeaves) {
    const lx = rightStart + dx;
    const ratio = (W - lx) / Math.max(1, W);
    ellipse(ctx, lx - sway * ratio, ly, Math.min(rx, W * 0.1), ry, color);
  }

  // Hanging tangerines on both sides
  const fruits: [number, number][] = [
    [40, 40],
    [90, 46],
    [W - 42, 42],
    [W - 94, 48],
  ];
  for (const [fx, fy] of fruits) {
    const swing = fx < W / 2 ? sway * 0.7 : -sway * 0.7;
    ctx.strokeStyle = p.trunk;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 16);
    ctx.quadraticCurveTo(fx + swing * 0.4, fy - 6, fx + swing, fy + 2);
    ctx.stroke();
    ellipse(ctx, fx + swing, fy + 8, 8.5, 8.5, '#E99A40');
    ellipse(ctx, fx + swing - 2.5, fy + 5, 2.8, 1.8, 'rgba(255,213,143,0.85)');
    ctx.fillStyle = '#5F7C52';
    ctx.beginPath();
    ctx.ellipse(fx + swing + 3, fy + 1, 5, 2.4, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.2, y - size * 0.2, x + size, y);
  ctx.quadraticCurveTo(x + size * 0.2, y + size * 0.2, x, y + size);
  ctx.quadraticCurveTo(x - size * 0.2, y + size * 0.2, x - size, y);
  ctx.quadraticCurveTo(x - size * 0.2, y - size * 0.2, x, y - size);
  ctx.fill();
  ctx.restore();
}

function drawTinyFace(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, color = '#3B2A20'): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x - 4.5 * scale, y, 1.5 * scale, 1.9 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 4.5 * scale, y, 1.5 * scale, 1.9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y + 2.5 * scale, 3.3 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(214,130,112,0.5)';
  ctx.beginPath();
  ctx.ellipse(x - 9 * scale, y + 2.6 * scale, 2.3 * scale, 1.3 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 9 * scale, y + 2.6 * scale, 2.3 * scale, 1.3 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTangerine(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  type: 'normal' | 'golden' | 'rare',
  time: number,
): void {
  ctx.save();
  const palette =
    type === 'golden'
      ? { light: '#FFE7A3', mid: '#F5C35B', dark: '#C98432', stroke: '#A5672B', leaf: '#6F8C5E' }
      : type === 'rare'
        ? { light: '#FFF6DA', mid: '#F4D183', dark: '#D89B4E', stroke: '#FFF4D2', leaf: '#7C9C77' }
        : { light: '#FFC978', mid: '#E99A40', dark: '#B9622D', stroke: '#A45529', leaf: '#5F7C52' };

  if (type !== 'normal') {
    const pulse = 0.85 + Math.sin(time * 4 + x * 0.02) * 0.15;
    const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.5);
    glow.addColorStop(0, type === 'golden' ? `rgba(255,226,150,${0.65 * pulse})` : `rgba(255,240,200,${0.8 * pulse})`);
    glow.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const shade = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r * 1.05);
  shade.addColorStop(0, palette.light);
  shade.addColorStop(0.55, palette.mid);
  shade.addColorStop(1, palette.dark);
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = type === 'rare' ? 'rgba(255,247,225,0.9)' : palette.stroke;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Leaf and stem
  ctx.fillStyle = palette.leaf;
  ctx.beginPath();
  ctx.ellipse(x + r * 0.28, y - r * 0.95, r * 0.42, r * 0.19, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.stroke;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.88);
  ctx.lineTo(x + r * 0.06, y - r * 1.12);
  ctx.stroke();

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.24, r * 0.13, -0.5, 0, Math.PI * 2);
  ctx.fill();

  drawTinyFace(ctx, x, y + r * 0.1, r / 16);

  if (type === 'golden') {
    for (let index = 0; index < 3; index += 1) {
      const angle = time * 1.4 + index * 2.1 + x;
      drawSparkle(ctx, x + Math.cos(angle) * r * 1.45, y + Math.sin(angle) * r * 1.25, r * 0.3, '#FFF6D8', 0.9);
    }
  } else if (type === 'rare') {
    const pulse = 0.7 + Math.sin(time * 5) * 0.3;
    for (let index = 0; index < 4; index += 1) {
      const angle = -time * 1.1 + (index * Math.PI) / 2;
      drawSparkle(ctx, x + Math.cos(angle) * r * 1.5, y + Math.sin(angle) * r * 1.35, r * 0.34, '#FFF9E8', pulse);
    }
  }
  ctx.restore();
}

function drawHeartItem(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, time: number): void {
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.2);
  glow.addColorStop(0, 'rgba(255,196,186,0.6)');
  glow.addColorStop(1, 'rgba(255,196,186,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();

  const s = r * 0.95;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 1.02);
  ctx.bezierCurveTo(x - s * 1.62, y - s * 0.1, x - s * 0.94, y - s * 1.34, x, y - s * 0.38);
  ctx.bezierCurveTo(x + s * 0.94, y - s * 1.34, x + s * 1.62, y - s * 0.1, x, y + s * 1.02);
  ctx.closePath();
  const fill = ctx.createLinearGradient(x - s, y - s, x + s, y + s);
  fill.addColorStop(0, '#F6B3A6');
  fill.addColorStop(1, '#DD7D73');
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = '#B85D54';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Leaf
  ctx.fillStyle = '#6F8C5E';
  ctx.beginPath();
  ctx.ellipse(x + s * 0.24, y - s * 0.98, s * 0.34, s * 0.16, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.beginPath();
  ctx.ellipse(x - s * 0.48, y - s * 0.44, s * 0.22, s * 0.13, -0.55, 0, Math.PI * 2);
  ctx.fill();

  drawTinyFace(ctx, x, y + s * 0.06, 0.86, '#5A2D2A');
  drawSparkle(ctx, x + Math.sin(time * 3) * r * 1.2, y - r * 1.1, 3.5, '#FFF1E0', 0.85);
  ctx.restore();
}

function drawButterflyItem(ctx: CanvasRenderingContext2D, item: GardenItem, time: number): void {
  const { x, y, r, phase } = item;
  const flap = 0.55 + 0.45 * Math.abs(Math.cos(time * 11 + phase));
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 4, x, y, r * 2);
  glow.addColorStop(0, 'rgba(255,235,190,0.5)');
  glow.addColorStop(1, 'rgba(255,235,190,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flap, 1);
  ctx.fillStyle = '#D6A19A';
  ctx.strokeStyle = '#795139';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(-r * 0.62, -r * 0.28, r * 0.62, r * 0.5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(r * 0.62, -r * 0.28, r * 0.62, r * 0.5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#E99A40';
  ctx.beginPath();
  ctx.ellipse(-r * 0.44, r * 0.34, r * 0.4, r * 0.32, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(r * 0.44, r * 0.34, r * 0.4, r * 0.32, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,245,228,0.85)';
  ctx.beginPath();
  ctx.arc(-r * 0.7, -r * 0.36, r * 0.15, 0, Math.PI * 2);
  ctx.arc(r * 0.7, -r * 0.36, r * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#5C3B2A';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, r * 0.14, r * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - r * 0.52, r * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5C3B2A';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - 1, y - r * 0.65);
  ctx.quadraticCurveTo(x - r * 0.4, y - r * 1.02, x - r * 0.5, y - r * 0.98);
  ctx.moveTo(x + 1, y - r * 0.65);
  ctx.quadraticCurveTo(x + r * 0.4, y - r * 1.02, x + r * 0.5, y - r * 0.98);
  ctx.stroke();
  ctx.restore();
}

function drawLeafItem(ctx: CanvasRenderingContext2D, item: GardenItem): void {
  const { x, y, r, rot } = item;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#82946A';
  ctx.strokeStyle = '#4E6849';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.9, r * 1.15, 0);
  ctx.quadraticCurveTo(-r * 0.2, r * 0.8, -r, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,245,228,0.45)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-r * 0.8, 0);
  ctx.lineTo(r * 1.0, 0);
  ctx.moveTo(-r * 0.3, 0);
  ctx.lineTo(r * 0.05, -r * 0.32);
  ctx.moveTo(-r * 0.1, 0);
  ctx.lineTo(r * 0.26, r * 0.28);
  ctx.stroke();
  ctx.restore();
}

function drawRottenItem(ctx: CanvasRenderingContext2D, item: GardenItem, time: number): void {
  const { x, y, r, rot } = item;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot * 0.4);
  ctx.fillStyle = '#766B59';
  ctx.strokeStyle = '#4E463B';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Bruises
  ctx.fillStyle = 'rgba(64,55,45,0.45)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, r * 0.24, r * 0.34, r * 0.24, 0.4, 0, Math.PI * 2);
  ctx.ellipse(r * 0.46, -r * 0.16, r * 0.24, r * 0.17, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Droopy leaf
  ctx.fillStyle = '#777A55';
  ctx.beginPath();
  ctx.ellipse(r * 0.32, -r * 0.92, r * 0.42, r * 0.18, 0.7, 0, Math.PI * 2);
  ctx.fill();
  // X eyes
  ctx.strokeStyle = '#33291F';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const ex = side * r * 0.3;
    ctx.beginPath();
    ctx.moveTo(ex - 3, -r * 0.14 - 3);
    ctx.lineTo(ex + 3, -r * 0.14 + 3);
    ctx.moveTo(ex + 3, -r * 0.14 - 3);
    ctx.lineTo(ex - 3, -r * 0.14 + 3);
    ctx.stroke();
  }
  // Wavy mouth
  ctx.beginPath();
  ctx.moveTo(-r * 0.3, r * 0.42);
  ctx.quadraticCurveTo(-r * 0.15, r * 0.28, 0, r * 0.42);
  ctx.quadraticCurveTo(r * 0.15, r * 0.56, r * 0.3, r * 0.42);
  ctx.stroke();
  ctx.restore();

  // Tiny circling flies
  for (let index = 0; index < 2; index += 1) {
    const angle = time * 5 + index * 2.6 + item.phase;
    const fx = x + Math.cos(angle) * (r * 1.15 + 3);
    const fy = y - r * 1.05 + Math.sin(angle * 1.3) * 5;
    ctx.fillStyle = 'rgba(59,42,32,0.78)';
    ctx.beginPath();
    ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(59,42,32,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(fx - 3, fy - 2.5);
    ctx.lineTo(fx + 3, fy - 2.5);
    ctx.stroke();
  }
}

function drawAccessory(ctx: CanvasRenderingContext2D, x: number, headY: number, accessory: string | null): void {
  if (!accessory) return;
  ctx.save();
  if (accessory === 'acc-strawhat') {
    ctx.fillStyle = '#EACB84';
    ctx.strokeStyle = '#9A703F';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(x, headY - 16, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 19, headY - 17);
    ctx.quadraticCurveTo(x - 16, headY - 38, x, headY - 39);
    ctx.quadraticCurveTo(x + 16, headY - 38, x + 19, headY - 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#E99A40';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 18, headY - 21);
    ctx.quadraticCurveTo(x, headY - 16, x + 18, headY - 21);
    ctx.stroke();
  } else if (accessory === 'acc-flowercrown') {
    const flowers = [
      [-17, -18, '#F6D9D2'],
      [-8, -24, '#FFF3DF'],
      [2, -27, '#E99A40'],
      [12, -24, '#F6D9D2'],
      [19, -17, '#FFF3DF'],
    ] as [number, number, string][];
    for (const [dx, dy, color] of flowers) {
      for (let petal = 0; petal < 5; petal += 1) {
        const angle = (petal / 5) * Math.PI * 2;
        ellipse(ctx, x + dx + Math.cos(angle) * 3.6, headY + dy + Math.sin(angle) * 3.6, 2.8, 2.8, color);
      }
      ellipse(ctx, x + dx, headY + dy, 2, 2, '#C97835');
    }
  } else if (accessory === 'acc-ribbon') {
    ctx.fillStyle = '#E99A40';
    ctx.strokeStyle = '#A45529';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 14, headY - 20);
    ctx.quadraticCurveTo(x + 34, headY - 34, x + 33, headY - 18);
    ctx.quadraticCurveTo(x + 32, headY - 8, x + 14, headY - 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 15, headY - 15);
    ctx.quadraticCurveTo(x + 34, headY - 2, x + 25, headY + 6);
    ctx.quadraticCurveTo(x + 17, headY + 3, x + 12, headY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ellipse(ctx, x + 14, headY - 17, 4, 4.5, '#F6C37A');
  }
  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, _W: number, H: number, rt: GardenRuntime, accessory: string | null): void {
  const x = rt.player.x;
  const baseY = H - 20;
  const basketTop = H - BASKET_OFFSET;
  const bob = Math.sin(rt.time * 3) * 1.1;
  const bonus = rt.bonusTime > 0;

  ctx.save();
  // Ground shadow
  ellipse(ctx, x, baseY + 6, 30, 7.5, 'rgba(69,99,74,0.24)');

  if (bonus) {
    const aura = ctx.createRadialGradient(x, baseY - 52, 8, x, baseY - 52, 82);
    aura.addColorStop(0, 'rgba(255,238,190,0.38)');
    aura.addColorStop(1, 'rgba(255,238,190,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, baseY - 52, 82, 0, Math.PI * 2);
    ctx.fill();
  }

  // Long hair behind the body
  ctx.fillStyle = '#4A3028';
  ctx.beginPath();
  ctx.moveTo(x - 20, baseY - 102 + bob);
  ctx.quadraticCurveTo(x - 34, baseY - 78 + bob, x - 24, baseY - 58 + bob);
  ctx.quadraticCurveTo(x - 12, baseY - 66 + bob, x - 8, baseY - 92 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 20, baseY - 102 + bob);
  ctx.quadraticCurveTo(x + 34, baseY - 78 + bob, x + 26, baseY - 56 + bob);
  ctx.quadraticCurveTo(x + 15, baseY - 66 + bob, x + 8, baseY - 92 + bob);
  ctx.closePath();
  ctx.fill();

  // Legs and shoes
  ctx.strokeStyle = '#F0C7A3';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 8, baseY - 28);
  ctx.lineTo(x - 9, baseY - 6);
  ctx.moveTo(x + 8, baseY - 28);
  ctx.lineTo(x + 9, baseY - 6);
  ctx.stroke();
  ellipse(ctx, x - 11, baseY - 2, 10, 5.5, '#5A3B2B');
  ellipse(ctx, x + 11, baseY - 2, 10, 5.5, '#5A3B2B');

  // Skirt / hanbok-like dress
  ctx.fillStyle = '#D6A19A';
  ctx.strokeStyle = '#8A5C40';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 15, baseY - 64 + bob);
  ctx.quadraticCurveTo(x - 34, baseY - 44, x - 30, baseY - 24);
  ctx.quadraticCurveTo(x, baseY - 17, x + 30, baseY - 24);
  ctx.quadraticCurveTo(x + 34, baseY - 44, x + 15, baseY - 64 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Skirt trim and apron
  ctx.strokeStyle = '#E99A40';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x - 29, baseY - 27);
  ctx.quadraticCurveTo(x, baseY - 20, x + 29, baseY - 27);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,245,228,0.82)';
  ctx.beginPath();
  ctx.moveTo(x - 11, baseY - 62 + bob);
  ctx.lineTo(x + 11, baseY - 62 + bob);
  ctx.quadraticCurveTo(x + 17, baseY - 40, x + 14, baseY - 25);
  ctx.quadraticCurveTo(x, baseY - 21, x - 14, baseY - 25);
  ctx.quadraticCurveTo(x - 17, baseY - 40, x - 11, baseY - 62 + bob);
  ctx.closePath();
  ctx.fill();
  // A little tangerine on the apron
  ellipse(ctx, x + 2, baseY - 40, 5.2, 5.2, '#E99A40');
  ellipse(ctx, x + 5, baseY - 44.5, 3.2, 1.5, '#6F8C5E');

  // Blouse
  ctx.fillStyle = '#FFF5E4';
  ctx.strokeStyle = '#8A5C40';
  ctx.lineWidth = 2;
  roundRect(ctx, x - 16, baseY - 84 + bob, 32, 26, 9);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#E99A40';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 8, baseY - 83 + bob);
  ctx.lineTo(x, baseY - 73 + bob);
  ctx.lineTo(x + 8, baseY - 83 + bob);
  ctx.stroke();

  // Head
  const headY = baseY - 100 + bob;
  ellipse(ctx, x, headY, 21, 21.5, '#F5CFAC');
  ctx.strokeStyle = '#8A5C40';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, headY, 21, 0, Math.PI * 2);
  ctx.stroke();
  // Hair cap with soft bangs
  ctx.fillStyle = '#4A3028';
  ctx.beginPath();
  ctx.arc(x, headY, 22, Math.PI * 1.03, Math.PI * 1.97);
  ctx.quadraticCurveTo(x + 8, headY - 8, x - 2, headY - 14);
  ctx.quadraticCurveTo(x - 12, headY - 8, x - 22, headY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,245,228,0.25)';
  ctx.beginPath();
  ctx.ellipse(x - 8, headY - 14, 7, 3, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Braid with a tangerine ribbon
  for (let index = 0; index < 4; index += 1) {
    ellipse(ctx, x + 23 + Math.sin(index * 0.9) * 2, headY + 10 + index * 8, 5.2 - index * 0.4, 5.4, '#4A3028');
  }
  ellipse(ctx, x + 25, headY + 38, 4.6, 2.8, '#E99A40');

  // Face
  ctx.fillStyle = '#3B2A20';
  ctx.beginPath();
  ctx.ellipse(x - 7, headY + 1, 2, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 7, headY + 1, 2, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(x - 7.5, headY, 0.7, 0, Math.PI * 2);
  ctx.arc(x + 6.5, headY, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3B2A20';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, headY + 5, 4.5, 0.16 * Math.PI, 0.84 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(214,130,112,0.48)';
  ctx.beginPath();
  ctx.ellipse(x - 12, headY + 7, 4, 2.2, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 12, headY + 7, 4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tiny bindi / tangerine dot
  ellipse(ctx, x, headY - 6, 1.6, 1.6, '#C97835');

  drawAccessory(ctx, x, headY, accessory);

  // Basket handle (behind rim)
  ctx.strokeStyle = '#8A5A38';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, basketTop + 4, BASKET_HALF - 10, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();

  // Arms holding the basket
  ctx.strokeStyle = '#F5CFAC';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 16, baseY - 78 + bob);
  ctx.quadraticCurveTo(x - 34, baseY - 70, x - BASKET_HALF + 8, basketTop + 3);
  ctx.moveTo(x + 16, baseY - 78 + bob);
  ctx.quadraticCurveTo(x + 34, baseY - 70, x + BASKET_HALF - 8, basketTop + 3);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(138,92,64,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 16, baseY - 80 + bob);
  ctx.quadraticCurveTo(x - 34, baseY - 72, x - BASKET_HALF + 8, basketTop + 1);
  ctx.moveTo(x + 16, baseY - 80 + bob);
  ctx.quadraticCurveTo(x + 34, baseY - 72, x + BASKET_HALF - 8, basketTop + 1);
  ctx.stroke();

  // Basket body
  ctx.fillStyle = '#BC8451';
  ctx.strokeStyle = '#7A4E32';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - BASKET_HALF, basketTop + 2);
  ctx.lineTo(x + BASKET_HALF, basketTop + 2);
  ctx.lineTo(x + BASKET_HALF - 9, basketTop + 28);
  ctx.quadraticCurveTo(x, basketTop + 34, x - BASKET_HALF + 9, basketTop + 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Weave pattern
  ctx.strokeStyle = 'rgba(122,78,50,0.48)';
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 3; row += 1) {
    const wy = basketTop + 8 + row * 7;
    ctx.beginPath();
    ctx.moveTo(x - BASKET_HALF + 5, wy);
    ctx.quadraticCurveTo(x, wy + 4, x + BASKET_HALF - 5, wy);
    ctx.stroke();
  }
  for (let col = -2; col <= 2; col += 1) {
    ctx.beginPath();
    ctx.moveTo(x + col * 15, basketTop + 5);
    ctx.lineTo(x + col * 12, basketTop + 28);
    ctx.stroke();
  }
  // Rim
  ctx.fillStyle = '#DBA66A';
  roundRect(ctx, x - BASKET_HALF - 4, basketTop - 5, BASKET_HALF * 2 + 8, 11, 5.5);
  ctx.fill();
  ctx.strokeStyle = '#7A4E32';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawItem(ctx: CanvasRenderingContext2D, item: GardenItem, time: number): void {
  switch (item.type) {
    case 'normal':
      drawTangerine(ctx, item.x, item.y, item.r, 'normal', time);
      break;
    case 'golden':
      drawTangerine(ctx, item.x, item.y, item.r, 'golden', time);
      break;
    case 'rare':
      drawTangerine(ctx, item.x, item.y, item.r, 'rare', time);
      break;
    case 'heart':
      drawHeartItem(ctx, item.x, item.y, item.r, time);
      break;
    case 'butterfly':
      drawButterflyItem(ctx, item, time);
      break;
    case 'leaf':
      drawLeafItem(ctx, item);
      break;
    case 'rotten':
      drawRottenItem(ctx, item, time);
      break;
  }
}

function drawParticles(ctx: CanvasRenderingContext2D, rt: GardenRuntime): void {
  for (const particle of rt.particles) {
    const alpha = Math.max(0, particle.life / particle.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rot);
    ctx.fillStyle = particle.color;
    if (particle.shape === 'star') {
      drawSparkle(ctx, 0, 0, particle.size * 1.5, particle.color, 1);
    } else if (particle.shape === 'leaf') {
      ctx.beginPath();
      ctx.ellipse(0, 0, particle.size, particle.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (particle.shape === 'square') {
      ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, particle.size * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawFloatTexts(ctx: CanvasRenderingContext2D, rt: GardenRuntime): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const text of rt.texts) {
    const alpha = Math.max(0, Math.min(1, text.life / text.maxLife + 0.15));
    ctx.globalAlpha = alpha;
    ctx.font = '800 19px Nunito, system-ui, sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(255,248,236,0.95)';
    ctx.lineJoin = 'round';
    ctx.strokeText(text.text, text.x, text.y);
    ctx.fillStyle = text.color;
    ctx.fillText(text.text, text.x, text.y);
  }
  ctx.restore();
}

/** Render one frame of the orchard. Coordinates are CSS pixels. */
export function renderGarden(
  ctx: CanvasRenderingContext2D,
  rt: GardenRuntime,
  W: number,
  H: number,
  season: Season,
  accessory: string | null,
  phase: string,
): void {
  ctx.save();
  if (rt.shake > 0 && phase === 'running') {
    const strength = rt.shake * 10;
    ctx.translate((Math.random() - 0.5) * strength, (Math.random() - 0.5) * strength);
  }

  const p = PALETTES[season];
  ctx.clearRect(-20, -20, W + 40, H + 40);
  drawBackground(ctx, W, H, rt.time, season);
  drawPlayer(ctx, W, H, rt, accessory);

  // Items
  for (const item of rt.items) drawItem(ctx, item, rt.time);

  // Particle layer
  drawParticles(ctx, rt);
  drawFloatTexts(ctx, rt);

  // Bonus golden veil
  if (rt.bonusTime > 0 && phase === 'running') {
    const pulse = 0.05 + 0.02 * Math.sin(rt.time * 6);
    ctx.fillStyle = `rgba(255,224,150,${pulse})`;
    ctx.fillRect(-20, -20, W + 40, H + 40);
  }

  // A tiny "bonus" sparkle next to the basket while the butterfly boost is live
  if (rt.bonusTime > 0) {
    const bx = rt.player.x + 44;
    const by = H - 112 + Math.sin(rt.time * 6) * 4;
    drawSparkle(ctx, bx, by, 7, p.sun, 0.95);
  }

  ctx.restore();
}

/** Small helper used by the page legend; keeps item naming in one place. */
export const ITEM_LEGEND: { type: GardenItemType; label: string; note: string }[] = [
  { type: 'normal', label: 'Tangerine', note: '+10' },
  { type: 'golden', label: 'Golden', note: '+50' },
  { type: 'heart', label: 'Heart', note: 'sweet note' },
  { type: 'rare', label: 'Glowing', note: 'collectible letter' },
  { type: 'butterfly', label: 'Butterfly', note: 'double points' },
  { type: 'leaf', label: 'Leaf', note: 'just floating by' },
  { type: 'rotten', label: 'Rotten', note: 'avoid!' },
];

