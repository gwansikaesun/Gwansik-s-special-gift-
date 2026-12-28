/* Canvas rendering for Pavii's Foodie Adventure. All artwork is drawn with
   canvas primitives or loaded original SVG sprites; no external images. */

import type { FoodId } from '../../types';
import {
  FOODIE_LANES,
  PLAYER_COLLISION_OFFSET,
  laneCenter,
  type FoodieItem,
  type FoodieRuntime,
} from './engine';

export type FoodieSprites = Partial<Record<FoodId, HTMLImageElement>>;

const TAU = Math.PI * 2;

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = Number.parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function heartPath(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.95);
  ctx.bezierCurveTo(x - s * 1.35, y + s * 0.05, x - s * 1.05, y - s * 0.95, x, y - s * 0.28);
  ctx.bezierCurveTo(x + s * 1.05, y - s * 0.95, x + s * 1.35, y + s * 0.05, x, y + s * 0.95);
  ctx.closePath();
}

function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let index = 0; index < 8; index += 1) {
    const radius = index % 2 === 0 ? size : size * 0.3;
    const angle = (index * Math.PI) / 4 - Math.PI / 2;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, color: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-28, 6, 16, 0, TAU);
  ctx.arc(-8, -4, 22, 0, TAU);
  ctx.arc(18, 0, 19, 0, TAU);
  ctx.arc(36, 8, 13, 0, TAU);
  ctx.rect(-28, 6, 64, 15);
  ctx.fill();
  ctx.restore();
}

function drawTinyFlower(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, size: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * TAU;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * size, Math.sin(angle) * size, size * 0.72, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#F6D474';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/* ───────────────────────────── Scene backgrounds ───────────────────────────── */

function drawTangerineLane(ctx: CanvasRenderingContext2D, W: number, H: number, time: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#FFF4DE');
  sky.addColorStop(0.5, '#FCE3BE');
  sky.addColorStop(1, '#F2D3A3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Morning sun
  const sunX = W * 0.76;
  const sunY = H * 0.16;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, Math.max(W, H) * 0.34);
  glow.addColorStop(0, 'rgba(255, 238, 186, 0.9)');
  glow.addColorStop(0.45, 'rgba(255, 224, 160, 0.35)');
  glow.addColorStop(1, 'rgba(255, 224, 160, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#FFE9A8';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, TAU);
  ctx.fill();

  for (let index = 0; index < 4; index += 1) {
    const cloudX = ((index * 0.31 * W + time * (6 + index * 2)) % (W + 170)) - 80;
    const cloudY = H * 0.13 + ((index * 47) % Math.max(1, H * 0.16));
    drawCloud(ctx, cloudX, cloudY, 0.62 + (index % 3) * 0.12, 'rgba(255, 251, 242, 0.86)');
  }

  // Far hills
  ctx.fillStyle = '#C8D3AC';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.5);
  ctx.quadraticCurveTo(W * 0.18, H * 0.36, W * 0.38, H * 0.47);
  ctx.quadraticCurveTo(W * 0.6, H * 0.33, W * 0.82, H * 0.46);
  ctx.quadraticCurveTo(W * 0.94, H * 0.41, W, H * 0.45);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ADBF8D';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.62);
  ctx.quadraticCurveTo(W * 0.24, H * 0.53, W * 0.48, H * 0.6);
  ctx.quadraticCurveTo(W * 0.72, H * 0.5, W, H * 0.61);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  const ground = ctx.createLinearGradient(0, H * 0.66, 0, H);
  ground.addColorStop(0, '#93AE7C');
  ground.addColorStop(1, '#7D9968');
  ctx.fillStyle = ground;
  ctx.fillRect(0, H * 0.7, W, H * 0.3);

  // Orchard trees on the edges
  const trees: { x: number; y: number; s: number }[] = [
    { x: W * 0.05, y: H * 0.58, s: 1.05 },
    { x: W * 0.95, y: H * 0.56, s: 1.0 },
    { x: W * 0.1, y: H * 0.84, s: 1.28 },
    { x: W * 0.91, y: H * 0.86, s: 1.22 },
  ];
  trees.forEach((tree, index) => {
    const sway = Math.sin(time * 1.25 + index * 1.3) * 3;
    const { x, y, s } = tree;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#8B623F';
    roundRectPath(ctx, -5, -8, 10, 46, 4);
    ctx.fill();
    ctx.fillStyle = '#638B58';
    ctx.beginPath();
    ctx.arc(-18 + sway * 0.4, -14, 21, 0, TAU);
    ctx.arc(16 + sway * 0.6, -18, 22, 0, TAU);
    ctx.arc(sway, -38, 24, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7FA56C';
    ctx.beginPath();
    ctx.arc(-8 + sway, -32, 15, 0, TAU);
    ctx.arc(14 + sway * 0.6, -26, 12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#E99A40';
    [
      [-16, -22],
      [10, -40],
      [22, -10],
      [-2, -18],
      [-8, -46],
    ].forEach(([fx, fy]) => {
      ctx.beginPath();
      ctx.arc(fx + sway * 0.4, fy + Math.sin(time * 2 + fx) * 0.8, 3.4, 0, TAU);
      ctx.fill();
    });
    ctx.restore();
  });

  // Grass tufts and tiny blossoms in the lower corners
  for (let index = 0; index < 7; index += 1) {
    const gx = index % 2 === 0 ? W * (0.03 + (index % 3) * 0.025) : W * (0.88 + (index % 3) * 0.03);
    const gy = H * (0.68 + ((index * 37) % 60) / 220);
    ctx.strokeStyle = '#5F8254';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx - 4, gy - 8, gx - 6, gy - 13);
    ctx.moveTo(gx + 3, gy);
    ctx.quadraticCurveTo(gx + 6, gy - 7, gx + 9, gy - 11);
    ctx.stroke();
  }
  drawTinyFlower(ctx, W * 0.065, H * 0.73, '#F6E3D8', 3.4);
  drawTinyFlower(ctx, W * 0.94, H * 0.69, '#E9B0A8', 3.2);
}

function drawCafeLane(ctx: CanvasRenderingContext2D, W: number, H: number, time: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#FFEBD2');
  sky.addColorStop(0.45, '#F8D3AC');
  sky.addColorStop(1, '#E9BE93');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Soft afternoon glow
  const glow = ctx.createRadialGradient(W * 0.22, H * 0.1, 6, W * 0.22, H * 0.1, W * 0.7);
  glow.addColorStop(0, 'rgba(255, 241, 205, 0.85)');
  glow.addColorStop(1, 'rgba(255, 241, 205, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Café storefronts along the street
  const buildings = [
    { x: 0.04, w: 0.27, top: 0.22, color: '#D8A38C', roof: '#B37562', awning: ['#C97835', '#FFF1DC'], sign: 'café' },
    { x: 0.3, w: 0.24, top: 0.29, color: '#F1DCBE', roof: '#B98552', awning: ['#82946A', '#FFF1DC'], sign: 'tea' },
    { x: 0.54, w: 0.27, top: 0.24, color: '#C7A07D', roof: '#8B5E3C', awning: ['#D6A19A', '#FFF1DC'], sign: 'coffee' },
    { x: 0.8, w: 0.22, top: 0.31, color: '#E7C49C', roof: '#A66C45', awning: ['#C97835', '#FFF1DC'], sign: 'bakes' },
  ];

  buildings.forEach((building, index) => {
    const bx = building.x * W;
    const bw = building.w * W;
    const top = building.top * H;
    const bottom = H * 0.67;
    const bh = bottom - top;

    // Wall
    ctx.fillStyle = building.color;
    roundRectPath(ctx, bx, top, bw, bh, 8);
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#795139', 0.35);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Roof trim
    ctx.fillStyle = building.roof;
    roundRectPath(ctx, bx - 4, top - 8, bw + 8, 14, 6);
    ctx.fill();

    // Roof awning / upper windows
    const cols = 3;
    for (let c = 0; c < cols; c += 1) {
      const wx = bx + bw * (0.14 + c * 0.3);
      const wy = top + bh * 0.13;
      const ww = bw * 0.17;
      const wh = bh * 0.17;
      ctx.fillStyle = '#F7D89F';
      roundRectPath(ctx, wx, wy, ww, wh, 4);
      ctx.fill();
      ctx.strokeStyle = hexToRgba('#795139', 0.45);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + ww / 2, wy);
      ctx.lineTo(wx + ww / 2, wy + wh);
      ctx.moveTo(wx, wy + wh / 2);
      ctx.lineTo(wx + ww, wy + wh / 2);
      ctx.stroke();

      if (index % 2 === 0 && c !== 1) {
        // Rising steam curl
        const steamX = wx + ww / 2 + Math.sin(time * 1.4 + c + index) * 3;
        ctx.strokeStyle = 'rgba(255, 250, 240, 0.6)';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(steamX, wy - 5);
        ctx.bezierCurveTo(steamX + 6, wy - 14, steamX - 6, wy - 22, steamX + 2, wy - 31);
        ctx.stroke();
      }
    }

    // Little hanging sign
    const signY = top + bh * 0.42;
    ctx.fillStyle = '#FFF6E6';
    roundRectPath(ctx, bx + bw * 0.3, signY, bw * 0.4, bh * 0.14, 7);
    ctx.fill();
    ctx.strokeStyle = building.roof;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#795139';
    ctx.font = `700 ${Math.max(9, Math.round(bh * 0.075))}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(building.sign, bx + bw * 0.5, signY + bh * 0.075);

    // Striped awning
    const awningY = top + bh * 0.58;
    const awningH = bh * 0.13;
    const stripes = 7;
    for (let s = 0; s < stripes; s += 1) {
      ctx.fillStyle = building.awning[s % 2];
      const sx = bx + (bw / stripes) * s;
      ctx.beginPath();
      ctx.moveTo(sx, awningY);
      ctx.lineTo(sx + bw / stripes, awningY);
      ctx.lineTo(sx + bw / stripes + 2, awningY + awningH);
      ctx.lineTo(sx + 2, awningY + awningH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = hexToRgba('#795139', 0.25);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, awningY, bw, awningH);
    // Scalloped edge
    for (let s = 0; s < stripes; s += 1) {
      ctx.fillStyle = building.awning[s % 2];
      ctx.beginPath();
      ctx.arc(bx + (bw / stripes) * (s + 0.5), awningY + awningH, bw / stripes / 2, 0, Math.PI);
      ctx.fill();
    }

    // Warm shop window under the awning
    const winY = awningY + awningH + 4;
    const winH = bottom - winY - bh * 0.05;
    ctx.fillStyle = '#F2C886';
    roundRectPath(ctx, bx + bw * 0.16, winY, bw * 0.68, winH, 6);
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#795139', 0.5);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 246, 225, 0.45)';
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.2, winY + winH);
    ctx.lineTo(bx + bw * 0.42, winY + 2);
    ctx.lineTo(bx + bw * 0.52, winY + 2);
    ctx.lineTo(bx + bw * 0.3, winY + winH);
    ctx.closePath();
    ctx.fill();
  });

  // String lights across the street
  ctx.strokeStyle = 'rgba(121, 81, 57, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.13);
  ctx.quadraticCurveTo(W * 0.5, H * 0.23, W, H * 0.12);
  ctx.stroke();
  const bulbColors = ['#F6C968', '#F2A08F', '#F6E3B0', '#A9C08A'];
  for (let index = 0; index < 9; index += 1) {
    const t = (index + 0.5) / 9;
    const bx = W * t;
    const by =
      (1 - t) * (1 - t) * H * 0.13 + 2 * (1 - t) * t * H * 0.23 + t * t * H * 0.12 + 6;
    const flicker = 0.75 + Math.sin(time * 2.2 + index) * 0.2;
    ctx.fillStyle = hexToRgba(bulbColors[index % bulbColors.length], 0.3 * flicker);
    ctx.beginPath();
    ctx.arc(bx, by + 4, 10, 0, TAU);
    ctx.fill();
    ctx.fillStyle = bulbColors[index % bulbColors.length];
    ctx.beginPath();
    ctx.ellipse(bx, by + 4, 4.2, 5.6, 0, 0, TAU);
    ctx.fill();
  }

  // Ground
  const ground = ctx.createLinearGradient(0, H * 0.64, 0, H);
  ground.addColorStop(0, '#C99D75');
  ground.addColorStop(1, '#B4825C');
  ctx.fillStyle = ground;
  ctx.fillRect(0, H * 0.66, W, H * 0.34);
  ctx.fillStyle = 'rgba(255, 238, 210, 0.16)';
  for (let index = 0; index < 22; index += 1) {
    const px = ((index * 97) % 100) / 100 * W;
    const py = H * 0.7 + (((index * 43) % 100) / 100) * H * 0.28;
    ctx.beginPath();
    ctx.ellipse(px, py, 12, 3.2, -0.1, 0, TAU);
    ctx.fill();
  }

  // Little café table silhouettes in the corners
  const drawTable = (tx: number, ty: number, scale: number) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(90, 58, 38, 0.65)';
    roundRectPath(ctx, -24, -13, 48, 7, 4);
    ctx.fill();
    roundRectPath(ctx, -3, -7, 6, 25, 2);
    ctx.fill();
    roundRectPath(ctx, -14, 15, 28, 4, 2);
    ctx.fill();
    // cup
    ctx.fillStyle = '#FFF4E2';
    roundRectPath(ctx, 6, -22, 11, 9, 3);
    ctx.fill();
    // steam
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(11, -25);
    ctx.quadraticCurveTo(15, -31 + Math.sin(time * 1.7) * 2, 10, -37);
    ctx.stroke();
    ctx.restore();
  };
  drawTable(W * 0.085, H * 0.84, 1.15);
  drawTable(W * 0.915, H * 0.85, 1.1);
}

function drawSunsetSteps(ctx: CanvasRenderingContext2D, W: number, H: number, time: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#F5B78E');
  sky.addColorStop(0.45, '#F8D3AF');
  sky.addColorStop(1, '#EFC59A');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Big low sun
  const sunX = W * 0.7;
  const sunY = H * 0.38;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, W * 0.62);
  glow.addColorStop(0, 'rgba(255, 238, 186, 0.85)');
  glow.addColorStop(0.4, 'rgba(255, 214, 158, 0.32)');
  glow.addColorStop(1, 'rgba(255, 214, 158, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#FFE4A6';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 38, 0, TAU);
  ctx.fill();

  // Soft cloud ribbons
  for (let index = 0; index < 3; index += 1) {
    const cx = ((index * 0.36 * W + time * 5) % (W + 160)) - 60;
    const cy = H * 0.18 + index * H * 0.065;
    drawCloud(ctx, cx, cy, 0.7 + index * 0.1, 'rgba(255, 235, 214, 0.62)');
  }

  // Flying birds
  ctx.strokeStyle = 'rgba(110, 70, 60, 0.55)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let index = 0; index < 3; index += 1) {
    const bx = W * 0.18 + ((time * 14 + index * 47) % (W * 0.6));
    const by = H * 0.22 + index * H * 0.055 + Math.sin(time * 1.6 + index) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by - 3);
    ctx.quadraticCurveTo(bx - 3, by - 6, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 6, bx + 8, by - 3);
    ctx.stroke();
  }

  // Distant rose hills
  ctx.fillStyle = '#D59A80';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.55);
  ctx.quadraticCurveTo(W * 0.2, H * 0.46, W * 0.42, H * 0.54);
  ctx.quadraticCurveTo(W * 0.68, H * 0.44, W, H * 0.56);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // College building silhouette with a clock tower
  const baseY = H * 0.63;
  ctx.fillStyle = '#A96C5B';
  roundRectPath(ctx, W * 0.04, baseY - H * 0.2, W * 0.36, H * 0.2, 4);
  ctx.fill();
  roundRectPath(ctx, W * 0.21, baseY - H * 0.32, W * 0.085, H * 0.13, 3);
  ctx.fill();
  // Tower roof
  ctx.beginPath();
  ctx.moveTo(W * 0.198, baseY - H * 0.315);
  ctx.lineTo(W * 0.2525, baseY - H * 0.385);
  ctx.lineTo(W * 0.307, baseY - H * 0.315);
  ctx.closePath();
  ctx.fill();
  // Clock face
  ctx.fillStyle = '#FCE7C2';
  ctx.beginPath();
  ctx.arc(W * 0.2525, baseY - H * 0.275, Math.min(11, W * 0.022), 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#8B5347';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W * 0.2525, baseY - H * 0.275);
  ctx.lineTo(W * 0.2525, baseY - H * 0.29);
  ctx.moveTo(W * 0.2525, baseY - H * 0.275);
  ctx.lineTo(W * 0.265, baseY - H * 0.27);
  ctx.stroke();
  // Windows
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      if (col === 2 || col === 3) continue;
      const wx = W * 0.07 + col * W * 0.052;
      const wy = baseY - H * 0.17 + row * H * 0.075;
      ctx.fillStyle = `rgba(252, 220, 160, ${0.55 + Math.sin(time * 1.3 + col + row) * 0.12})`;
      roundRectPath(ctx, wx, wy, W * 0.028, H * 0.045, 2);
      ctx.fill();
    }
  }

  // The steps sweeping down beside the building
  ctx.fillStyle = '#B9836A';
  for (let step = 0; step < 7; step += 1) {
    const sy = baseY - H * 0.02 + step * H * 0.028;
    const sx = W * 0.4 + step * W * 0.012;
    roundRectPath(ctx, sx, sy, W * 0.5, H * 0.024, 2);
    ctx.fill();
    ctx.fillStyle = step % 2 === 0 ? 'rgba(255, 226, 190, 0.22)' : 'rgba(120, 76, 58, 0.12)';
    roundRectPath(ctx, sx, sy, W * 0.5, H * 0.008, 2);
    ctx.fill();
    ctx.fillStyle = '#B9836A';
  }

  // Ground
  const ground = ctx.createLinearGradient(0, H * 0.64, 0, H);
  ground.addColorStop(0, '#B37E63');
  ground.addColorStop(1, '#96664F');
  ctx.fillStyle = ground;
  ctx.fillRect(0, H * 0.76, W, H * 0.24);

  // Lamp posts on the edges with warm halos
  const drawLamp = (lx: number, ly: number, scale: number) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.scale(scale, scale);
    const halo = ctx.createRadialGradient(0, -58, 2, 0, -58, 34);
    halo.addColorStop(0, 'rgba(255, 232, 170, 0.8)');
    halo.addColorStop(1, 'rgba(255, 232, 170, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -58, 34, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#6F4A3C';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -54);
    ctx.stroke();
    ctx.fillStyle = '#FFE7A8';
    ctx.beginPath();
    ctx.arc(0, -58, 6.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#6F4A3C';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  };
  drawLamp(W * 0.07, H * 0.87, 1.05);
  drawLamp(W * 0.93, H * 0.86, 1.05);
}

function drawCozyNightLane(ctx: CanvasRenderingContext2D, W: number, H: number, time: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1E2B40');
  sky.addColorStop(0.5, '#2A3B55');
  sky.addColorStop(1, '#3D5069');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars
  for (let index = 0; index < 46; index += 1) {
    const sx = ((index * 73 + 17) % 100) / 100 * W;
    const sy = ((index * 37 + 11) % 58) / 100 * H;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * (0.8 + (index % 5) * 0.22) + index));
    const radius = index % 7 === 0 ? 2 : 1.2;
    ctx.fillStyle = `rgba(255, 240, 208, ${twinkle * 0.85})`;
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, TAU);
    ctx.fill();
  }

  // Crescent moon
  const moonX = W * 0.79;
  const moonY = H * 0.15;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 60);
  moonGlow.addColorStop(0, 'rgba(255, 240, 200, 0.5)');
  moonGlow.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 60, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#FFEFC2';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 20, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#24344C';
  ctx.beginPath();
  ctx.arc(moonX + 9, moonY - 5, 17, 0, TAU);
  ctx.fill();

  // Snowy hills
  ctx.fillStyle = '#445977';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.54);
  ctx.quadraticCurveTo(W * 0.24, H * 0.42, W * 0.5, H * 0.52);
  ctx.quadraticCurveTo(W * 0.76, H * 0.4, W, H * 0.53);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#55698A';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.67);
  ctx.quadraticCurveTo(W * 0.3, H * 0.58, W * 0.56, H * 0.66);
  ctx.quadraticCurveTo(W * 0.8, H * 0.58, W, H * 0.65);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Pine trees with snow caps on the edges
  const drawPine = (px: number, py: number, scale: number) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#2C4057';
    ctx.fillRect(-3, 0, 6, 26);
    ctx.fillStyle = '#2F4A5C';
    for (let tier = 0; tier < 3; tier += 1) {
      const ty = -tier * 18;
      const half = 22 - tier * 5;
      ctx.beginPath();
      ctx.moveTo(0, ty - 34);
      ctx.lineTo(half, ty + 2);
      ctx.lineTo(-half, ty + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = `rgba(235, 243, 250, ${0.5 + tier * 0.08})`;
      ctx.beginPath();
      ctx.moveTo(0, ty - 34);
      ctx.lineTo(half * 0.55, ty - 14);
      ctx.quadraticCurveTo(0, ty - 9, -half * 0.55, ty - 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2F4A5C';
    }
    ctx.restore();
  };
  drawPine(W * 0.06, H * 0.86, 1.25);
  drawPine(W * 0.94, H * 0.85, 1.2);
  drawPine(W * 0.13, H * 0.7, 0.9);
  drawPine(W * 0.88, H * 0.68, 0.85);

  // Cozy cottages with glowing windows
  const drawCottage = (cx: number, cy: number, w: number, h: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#5A4A54';
    roundRectPath(ctx, -w / 2, -h, w, h, 3);
    ctx.fill();
    // Snowy roof
    ctx.fillStyle = '#E8EEF4';
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 6, -h);
    ctx.lineTo(0, -h - h * 0.55);
    ctx.lineTo(w / 2 + 6, -h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6B5861';
    ctx.fillRect(w * 0.2, -h - h * 0.5, w * 0.12, h * 0.34);
    ctx.fillStyle = '#E8EEF4';
    ctx.fillRect(w * 0.18, -h - h * 0.54, w * 0.16, h * 0.07);
    // Warm window
    const flicker = 0.86 + Math.sin(time * 2 + cx) * 0.08;
    const winGrad = ctx.createRadialGradient(0, -h * 0.55, 2, 0, -h * 0.55, w * 0.5);
    winGrad.addColorStop(0, `rgba(255, 214, 140, ${0.5 * flicker})`);
    winGrad.addColorStop(1, 'rgba(255, 214, 140, 0)');
    ctx.fillStyle = winGrad;
    ctx.beginPath();
    ctx.arc(0, -h * 0.55, w * 0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#F6CD86';
    roundRectPath(ctx, -w * 0.16, -h * 0.72, w * 0.32, h * 0.36, 3);
    ctx.fill();
    ctx.strokeStyle = '#6B4A3A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.72);
    ctx.lineTo(0, -h * 0.36);
    ctx.moveTo(-w * 0.16, -h * 0.54);
    ctx.lineTo(w * 0.16, -h * 0.54);
    ctx.stroke();
    ctx.restore();
  };
  drawCottage(W * 0.26, H * 0.66, W * 0.17, H * 0.14);
  drawCottage(W * 0.74, H * 0.67, W * 0.18, H * 0.15);

  // Snowy ground
  const ground = ctx.createLinearGradient(0, H * 0.72, 0, H);
  ground.addColorStop(0, '#556A88');
  ground.addColorStop(1, '#475B78');
  ctx.fillStyle = ground;
  ctx.fillRect(0, H * 0.76, W, H * 0.24);

  // Falling snow
  for (let index = 0; index < 26; index += 1) {
    const fx = ((index * 61 + time * (10 + (index % 4) * 4)) % (W + 20)) - 10;
    const fy = ((index * 43 + time * (18 + (index % 5) * 5)) % (H + 20)) - 10;
    const radius = 1.4 + (index % 3) * 0.8;
    ctx.fillStyle = `rgba(238, 244, 250, ${0.35 + (index % 4) * 0.12})`;
    ctx.beginPath();
    ctx.arc(fx, fy, radius, 0, TAU);
    ctx.fill();
  }
}

function drawSceneBackground(ctx: CanvasRenderingContext2D, scene: number, W: number, H: number, time: number): void {
  switch (scene) {
    case 1:
      drawCafeLane(ctx, W, H, time);
      break;
    case 2:
      drawSunsetSteps(ctx, W, H, time);
      break;
    case 3:
      drawCozyNightLane(ctx, W, H, time);
      break;
    case 0:
    default:
      drawTangerineLane(ctx, W, H, time);
      break;
  }
}

/* ───────────────────────────── Lane and decorations ───────────────────────────── */

const BAND_COLORS: { base: string; edge: string; dash: string }[] = [
  { base: '#F8E7C6', edge: '#D8B787', dash: 'rgba(255, 251, 240, 0.75)' },
  { base: '#EFD8B9', edge: '#C39B72', dash: 'rgba(255, 250, 238, 0.72)' },
  { base: '#F3CFA8', edge: '#C38F66', dash: 'rgba(255, 247, 232, 0.7)' },
  { base: '#3A4C66', edge: '#8296AF', dash: 'rgba(232, 220, 200, 0.55)' },
];

function drawLane(ctx: CanvasRenderingContext2D, rt: FoodieRuntime, W: number, H: number): void {
  const palette = BAND_COLORS[rt.sceneIndex] ?? BAND_COLORS[0];
  const left = W * 0.03;
  const right = W * 0.97;

  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, hexToRgba(palette.base, rt.sceneIndex === 3 ? 0.4 : 0.28));
  gradient.addColorStop(0.45, hexToRgba(palette.base, rt.sceneIndex === 3 ? 0.7 : 0.6));
  gradient.addColorStop(1, hexToRgba(palette.base, rt.sceneIndex === 3 ? 0.88 : 0.85));
  ctx.fillStyle = gradient;
  roundRectPath(ctx, left, -30, right - left, H + 60, 30);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(palette.edge, 0.6);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Dashed lane dividers
  ctx.strokeStyle = palette.dash;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const offset = rt.scroll % 48;
  for (let divider = 1; divider < FOODIE_LANES; divider += 1) {
    const x = (W * divider) / FOODIE_LANES;
    for (let y = -48 + offset; y < H + 30; y += 48) {
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 22);
    }
  }
  ctx.stroke();

  // Little sprigs along the edges that scroll with the path
  for (let index = 0; index < 6; index += 1) {
    const y = ((index * 133 + rt.scroll * 0.62) % (H + 150)) - 60;
    const isLeft = index % 2 === 0;
    const x = isLeft ? left - 3 : right + 3;
    const green = rt.sceneIndex === 3 ? '#7D98A0' : '#6E9463';
    ctx.strokeStyle = green;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (isLeft ? -9 : 9), y - 5, x + (isLeft ? -13 : 13), y - 12);
    ctx.moveTo(x, y + 6);
    ctx.quadraticCurveTo(x + (isLeft ? -7 : 7), y + 4, x + (isLeft ? -11 : 11), y - 2);
    ctx.stroke();
    if (index % 3 === 0) {
      drawTinyFlower(ctx, x + (isLeft ? -8 : 8), y - 15, rt.sceneIndex === 3 ? '#DCE8F2' : '#F5DFD0', 2.8);
    }
  }
}

/* ───────────────────────────── Items ───────────────────────────── */

function drawFallbackFood(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = '#F4C66E';
  ctx.strokeStyle = '#A9642C';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x, y, 21, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4A2E1F';
  ctx.beginPath();
  ctx.arc(x - 7, y - 2, 2.3, 0, TAU);
  ctx.arc(x + 7, y - 2, 2.3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#4A2E1F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y + 4, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawFoodItem(
  ctx: CanvasRenderingContext2D,
  item: FoodieItem,
  x: number,
  y: number,
  time: number,
  sprites: FoodieSprites,
): void {
  const bob = Math.sin(time * 5 + item.phase) * 3;
  const sprite = item.foodId ? sprites[item.foodId] : undefined;
  ctx.save();
  ctx.translate(x, y + bob);

  // Small soft glow so snacks stay visible on every background
  const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 32);
  glow.addColorStop(0, 'rgba(255, 246, 224, 0.55)');
  glow.addColorStop(1, 'rgba(255, 246, 224, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, TAU);
  ctx.fill();

  ctx.rotate(Math.sin(time * 4 + item.phase) * 0.08);
  if (sprite) {
    ctx.drawImage(sprite, -25, -25, 50, 50);
  } else {
    drawFallbackFood(ctx, 0, 0);
  }
  ctx.restore();
}

function drawKrishnaLove(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const pulse = 1 + Math.sin(time * 5.5) * 0.07;
  ctx.save();
  ctx.translate(x, y);

  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
  glow.addColorStop(0, 'rgba(244, 170, 150, 0.72)');
  glow.addColorStop(0.55, 'rgba(244, 180, 150, 0.28)');
  glow.addColorStop(1, 'rgba(244, 180, 150, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, TAU);
  ctx.fill();

  // Orbiting little hearts
  for (let index = 0; index < 3; index += 1) {
    const angle = time * 2.2 + (index / 3) * TAU;
    const ox = Math.cos(angle) * 27;
    const oy = Math.sin(angle) * 20;
    ctx.save();
    ctx.globalAlpha = 0.7;
    heartPath(ctx, ox, oy, 3.6);
    ctx.fillStyle = '#F4B8AE';
    ctx.fill();
    ctx.restore();
  }

  ctx.scale(pulse, pulse);
  heartPath(ctx, 0, 1, 19);
  ctx.fillStyle = '#E4776F';
  ctx.fill();
  ctx.strokeStyle = '#FFF3E4';
  ctx.lineWidth = 3;
  ctx.stroke();
  heartPath(ctx, -4, -8, 6);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fill();
  // Cute face
  ctx.fillStyle = '#FFF8EE';
  ctx.beginPath();
  ctx.arc(-6, 2, 2.3, 0, TAU);
  ctx.arc(6, 2, 2.3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#FFF8EE';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 4, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  drawSparkle(ctx, 14, -16, 4.5, '#FFF1C7');
  ctx.restore();
}

function drawPowerupGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  radius = 32,
): void {
  const glow = ctx.createRadialGradient(x, y, 3, x, y, radius);
  glow.addColorStop(0, hexToRgba(color, 0.65));
  glow.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

function drawChillItem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  sprites: FoodieSprites,
): void {
  const bob = Math.sin(time * 4.5) * 2.5;
  drawPowerupGlow(ctx, x, y, '#8FB7C9');
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 3.2) * 0.08);
  const sprite = sprites.icecream;
  if (sprite) {
    ctx.drawImage(sprite, -22, -22, 44, 44);
  } else {
    drawFallbackFood(ctx, 0, 0);
  }
  ctx.restore();
  // Snowflakes
  drawSparkle(ctx, x - 20, y - 16, 4, '#F2FBFF');
  drawSparkle(ctx, x + 19, y + 13, 3.4, '#F2FBFF');
}

function drawMagnetItem(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.sin(time * 4.5 + 1.3) * 2.5;
  drawPowerupGlow(ctx, x, y, '#F4C35B', 34);
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 3.4) * 0.1);
  // Horseshoe magnet, opening downward
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#D9584A';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, -2, 13, Math.PI, 0);
  ctx.lineTo(13, 12);
  ctx.moveTo(-13, -2);
  ctx.lineTo(-13, 12);
  ctx.stroke();
  ctx.fillStyle = '#DDE3EA';
  roundRectPath(ctx, -17.5, 11, 9, 8, 2);
  ctx.fill();
  roundRectPath(ctx, 8.5, 11, 9, 8, 2);
  ctx.fill();
  ctx.strokeStyle = '#8A96A4';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, -17.5, 11, 9, 8, 2);
  ctx.stroke();
  roundRectPath(ctx, 8.5, 11, 9, 8, 2);
  ctx.stroke();
  // Shine
  ctx.strokeStyle = 'rgba(255, 240, 220, 0.65)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -2, 13, Math.PI * 1.15, Math.PI * 1.45);
  ctx.stroke();
  drawSparkle(ctx, 17, -15, 4, '#FFF3C4');
  ctx.restore();
}

function drawObstacleBadge(ctx: CanvasRenderingContext2D, y: number): void {
  ctx.save();
  ctx.translate(0, y);
  ctx.fillStyle = 'rgba(255, 246, 224, 0.95)';
  ctx.strokeStyle = '#B85D54';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#B85D54';
  ctx.font = '800 13px "Nunito", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, 0.5);
  ctx.restore();
}

function drawPuddle(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x, y + 2);
  // Soft warning halo so puddles are easy to spot early.
  const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 34);
  halo.addColorStop(0, 'rgba(255, 240, 214, 0.5)');
  halo.addColorStop(1, 'rgba(255, 240, 214, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, TAU);
  ctx.fill();
  const grad = ctx.createLinearGradient(0, -14, 0, 14);
  grad.addColorStop(0, '#B7D3DD');
  grad.addColorStop(1, '#7FA5B5');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 12, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70, 104, 120, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Ripples
  ctx.strokeStyle = 'rgba(236, 248, 252, 0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(Math.sin(time * 2.6) * 2, 1, 12, 5, 0, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-8, -2, 4, 2, 0, 0, TAU);
  ctx.stroke();
  // Tiny warning glint
  drawSparkle(ctx, 16, -8, 4.5, 'rgba(255, 250, 235, 0.9)');
  drawObstacleBadge(ctx, -34);
  ctx.restore();
}

function drawCrate(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  // Soft warning halo so crates are easy to spot early.
  const halo = ctx.createRadialGradient(0, 0, 10, 0, 0, 42);
  halo.addColorStop(0, 'rgba(255, 240, 214, 0.55)');
  halo.addColorStop(1, 'rgba(255, 240, 214, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#B98253';
  ctx.strokeStyle = '#7A4E2B';
  ctx.lineWidth = 2.8;
  roundRectPath(ctx, -23, -21, 46, 44, 6);
  ctx.fill();
  ctx.stroke();
  // Planks
  ctx.strokeStyle = 'rgba(122, 78, 43, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.lineTo(20, -8);
  ctx.moveTo(-20, 6);
  ctx.lineTo(20, 6);
  ctx.stroke();
  // Corner nails
  ctx.fillStyle = '#E8C694';
  [
    [-17, -15],
    [17, -15],
    [-17, 16],
    [17, 16],
  ].forEach(([nx, ny]) => {
    ctx.beginPath();
    ctx.arc(nx, ny, 2, 0, TAU);
    ctx.fill();
  });
  // Painted tangerine mark
  ctx.fillStyle = '#F4B45E';
  ctx.strokeStyle = '#8A5630';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -1, 10, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5F8254';
  ctx.beginPath();
  ctx.ellipse(5, -12, 5, 2.6, -0.5, 0, TAU);
  ctx.fill();
  drawSparkle(ctx, 17, -15, 4, 'rgba(255, 248, 230, 0.85)');
  drawObstacleBadge(ctx, -36);
  ctx.restore();
}

/* ───────────────────────────── Pavii runner ───────────────────────────── */

function drawRunner(
  ctx: CanvasRenderingContext2D,
  rt: FoodieRuntime,
  W: number,
  H: number,
  accessory: string | null,
): void {
  const x = laneCenter(rt.player.lanePos, W);
  const feetY = H - 24;
  const time = rt.time;

  ctx.save();

  // Ground shadow
  ctx.fillStyle = 'rgba(50, 34, 22, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x, feetY + 4, 28, 8, 0, 0, TAU);
  ctx.fill();

  // Auras are drawn behind the character
  if (rt.loveTime > 0) {
    const aura = ctx.createRadialGradient(x, feetY - 52, 8, x, feetY - 52, 72);
    aura.addColorStop(0, 'rgba(247, 170, 150, 0.45)');
    aura.addColorStop(0.6, 'rgba(247, 190, 160, 0.18)');
    aura.addColorStop(1, 'rgba(247, 190, 160, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, feetY - 52, 72, 0, TAU);
    ctx.fill();
  }
  if (rt.magnetTime > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 195, 91, 0.8)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 7]);
    ctx.lineDashOffset = -time * 34;
    ctx.beginPath();
    ctx.ellipse(x, feetY - 46, 44, 54, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  const blink = rt.invincible > 0 && !rt.relaxed && Math.floor(time * 18) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.42;

  const run = Math.sin(time * 13);
  const legSwing = run * 8;
  const bob = Math.abs(Math.sin(time * 13)) * 2.2;
  const y = feetY - bob;

  // Legs
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#6B4A3A';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 38);
  ctx.lineTo(x - 10 - legSwing, y - 4);
  ctx.moveTo(x + 7, y - 38);
  ctx.lineTo(x + 9 + legSwing, y - 4);
  ctx.stroke();
  // Shoes
  ctx.fillStyle = '#FFF1DC';
  ctx.strokeStyle = '#B25C4F';
  ctx.lineWidth = 2;
  [
    [x - 11 - legSwing, y - 2],
    [x + 10 + legSwing, y - 2],
  ].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 8, 5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  });

  // Hoodie body
  ctx.fillStyle = '#E99A40';
  ctx.strokeStyle = '#A9642C';
  ctx.lineWidth = 2.6;
  roundRectPath(ctx, x - 17, y - 84, 34, 48, 15);
  ctx.fill();
  ctx.stroke();
  // Cream hem
  ctx.fillStyle = '#FFF1DC';
  roundRectPath(ctx, x - 17, y - 44, 34, 8, 5);
  ctx.fill();
  ctx.strokeStyle = '#A9642C';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Tiny heart on the hoodie
  heartPath(ctx, x, y - 62, 6.5);
  ctx.fillStyle = '#FFF3E2';
  ctx.fill();

  // Arms swing while running
  const armSwing = run * 7;
  ctx.lineCap = 'round';
  // Back arm
  ctx.strokeStyle = '#D98A38';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 76);
  ctx.lineTo(x - 22 - armSwing, y - 58);
  ctx.stroke();
  ctx.fillStyle = '#F6D2B2';
  ctx.beginPath();
  ctx.arc(x - 23 - armSwing, y - 56, 5, 0, TAU);
  ctx.fill();
  // Front arm
  ctx.strokeStyle = '#E99A40';
  ctx.beginPath();
  ctx.moveTo(x + 13, y - 76);
  ctx.lineTo(x + 23 + armSwing, y - 60);
  ctx.stroke();
  ctx.fillStyle = '#F6D2B2';
  ctx.beginPath();
  ctx.arc(x + 24 + armSwing, y - 58, 5, 0, TAU);
  ctx.fill();

  // Head
  const headY = y - 100;
  // Ponytail behind head
  const tailSway = Math.sin(time * 13 + 0.6) * 4;
  ctx.fillStyle = '#5B3B2C';
  ctx.beginPath();
  ctx.ellipse(x + 24, headY + 4 + tailSway * 0.3, 9, 14, 0.35 + tailSway * 0.03, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 29, headY + 20 + tailSway * 0.5, 7, 11, 0.5, 0, TAU);
  ctx.fill();

  // Face
  ctx.fillStyle = '#F6D2B2';
  ctx.strokeStyle = '#A9642C';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x, headY, 20, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Hair cap with side-swept fringe
  ctx.fillStyle = '#5B3B2C';
  ctx.beginPath();
  ctx.arc(x, headY - 2, 20.5, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(x + 16, headY - 4, x + 8, headY - 9);
  ctx.quadraticCurveTo(x - 4, headY - 1, x - 16, headY - 6);
  ctx.closePath();
  ctx.fill();
  // Hair tie
  ctx.fillStyle = '#D6A19A';
  ctx.beginPath();
  ctx.arc(x + 20, headY - 1, 4, 0, TAU);
  ctx.fill();

  // Eyes (closed and happy while Krishna's Love is active)
  const nextBlink = time % 3.4 < 0.11;
  ctx.strokeStyle = '#4A2E1F';
  ctx.fillStyle = '#4A2E1F';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  if (rt.loveTime > 0) {
    ctx.beginPath();
    ctx.arc(x - 7, headY + 1, 4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 8, headY + 1, 4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (nextBlink) {
    ctx.beginPath();
    ctx.moveTo(x - 11, headY + 1);
    ctx.lineTo(x - 4, headY + 1);
    ctx.moveTo(x + 4, headY + 1);
    ctx.lineTo(x + 11, headY + 1);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x - 7, headY, 2.4, 0, TAU);
    ctx.arc(x + 8, headY, 2.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#FFF8EE';
    ctx.beginPath();
    ctx.arc(x - 6, headY - 1, 0.9, 0, TAU);
    ctx.arc(x + 9, headY - 1, 0.9, 0, TAU);
    ctx.fill();
  }
  // Smile and blush
  ctx.strokeStyle = '#8A4A3A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 1, headY + 6, 5, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(217, 149, 130, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x - 13, headY + 7, 4.4, 2.6, 0, 0, TAU);
  ctx.ellipse(x + 14, headY + 7, 4.4, 2.6, 0, 0, TAU);
  ctx.fill();

  // Accessories unlocked through Love Points
  if (accessory === 'acc-strawhat') {
    ctx.fillStyle = '#EBC66E';
    ctx.strokeStyle = '#A87932';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x, headY - 17, 31, 8.5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F2D489';
    roundRectPath(ctx, x - 16, headY - 35, 32, 19, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#D6A19A';
    roundRectPath(ctx, x - 16, headY - 24, 32, 6, 3);
    ctx.fill();
  } else if (accessory === 'acc-flowercrown') {
    const colors = ['#F6D7DA', '#FFF1DC', '#F4C66E', '#E9B0A8', '#F6D7DA'];
    for (let index = 0; index < 5; index += 1) {
      const angle = -0.85 + index * 0.42;
      const fx = x + Math.sin(angle) * 19;
      const fy = headY - 17 + Math.cos(angle) * 5;
      drawTinyFlower(ctx, fx, fy, colors[index], 3.6);
    }
  } else if (accessory === 'acc-ribbon') {
    ctx.fillStyle = '#E99A40';
    ctx.strokeStyle = '#A9642C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 22, headY - 4);
    ctx.lineTo(x + 36, headY - 13);
    ctx.lineTo(x + 35, headY + 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 22, headY - 2);
    ctx.lineTo(x + 34, headY + 9);
    ctx.lineTo(x + 24, headY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 22, headY - 3, 4.2, 0, TAU);
    ctx.fillStyle = '#F4C66E';
    ctx.fill();
    ctx.stroke();
  }

  // Snowflake marks when Chill Mode is active
  if (rt.slowTime > 0) {
    drawSparkle(ctx, x - 28, y - 96, 4.5, '#E8F6FC');
    drawSparkle(ctx, x + 30, y - 76, 3.6, '#E8F6FC');
  }

  ctx.restore();
}

/* ───────────────────────────── Main render ───────────────────────────── */

export function renderFoodie(
  ctx: CanvasRenderingContext2D,
  rt: FoodieRuntime,
  W: number,
  H: number,
  sprites: FoodieSprites,
  accessory: string | null,
): void {
  const time = rt.time;

  ctx.save();
  if (rt.shake > 0) {
    const amount = rt.shake * 12;
    ctx.translate((Math.random() * 2 - 1) * amount, (Math.random() * 2 - 1) * amount);
  }

  // Background with a soft crossfade between scenes
  if (rt.sceneFade < 1 && rt.prevScene !== rt.sceneIndex) {
    drawSceneBackground(ctx, rt.prevScene, W, H, time);
    ctx.save();
    ctx.globalAlpha = clamp01(rt.sceneFade);
    drawSceneBackground(ctx, rt.sceneIndex, W, H, time);
    ctx.restore();
  } else {
    drawSceneBackground(ctx, rt.sceneIndex, W, H, time);
  }

  drawLane(ctx, rt, W, H);

  // Items
  for (const item of rt.items) {
    const x = laneCenter(item.lane, W) + item.pullX;
    if (item.kind === 'food') {
      drawFoodItem(ctx, item, x, item.y, time, sprites);
    } else if (item.kind === 'krishna') {
      drawKrishnaLove(ctx, x, item.y + Math.sin(time * 5.5 + item.phase) * 2.5, time);
    } else if (item.kind === 'chill') {
      drawChillItem(ctx, x, item.y, time, sprites);
    } else if (item.kind === 'magnet') {
      drawMagnetItem(ctx, x, item.y, time);
    } else if (item.kind === 'puddle') {
      drawPuddle(ctx, x, item.y, time);
    } else {
      drawCrate(ctx, x, item.y);
    }
  }

  // Pavii
  drawRunner(ctx, rt, W, H, accessory);

  // Particles
  for (const particle of rt.particles) {
    const alpha = clamp01(particle.life / particle.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(particle.x, particle.y);
    if (particle.shape === 'star') {
      drawSparkle(ctx, 0, 0, particle.size * 1.4, particle.color);
    } else if (particle.shape === 'square') {
      ctx.rotate(particle.rot);
      ctx.fillStyle = particle.color;
      ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
    } else {
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(0, 0, particle.size * 0.7, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // Floating points and bonus words
  for (const text of rt.texts) {
    const alpha = clamp01(text.life / text.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '800 15px "Nunito", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 248, 236, 0.92)';
    ctx.strokeText(text.text, text.x, text.y);
    ctx.fillStyle = text.color;
    ctx.fillText(text.text, text.x, text.y);
    ctx.restore();
  }

  // Subtle vignette for a cinematic, cozy feel
  const vignette = ctx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.34, W / 2, H * 0.45, Math.max(W, H) * 0.74);
  vignette.addColorStop(0, 'rgba(40, 26, 16, 0)');
  vignette.addColorStop(1, 'rgba(40, 26, 16, 0.16)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  ctx.restore();
}

/** Small helper for UI cards that want a score / multiplier preview. */
export const describeMultiplier = (combo: number): string => {
  const multiplier = 1 + Math.min(4, Math.floor(combo / 4));
  return multiplier > 1 ? `x${multiplier} points` : 'x1 points';
};

/** Kept for potential future debug overlays: lane hit-testing helper. */
export const laneAtX = (x: number, width: number): number =>
  Math.max(0, Math.min(FOODIE_LANES - 1, Math.floor((x / Math.max(1, width)) * FOODIE_LANES)));

/** Collision row helper shared with tests or future modes. */
export const collisionRowForHeight = (height: number): number => height - PLAYER_COLLISION_OFFSET;
