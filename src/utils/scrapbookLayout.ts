/* Scrapbook spread layout.
   Calculates photo sizes from the real measured container area and the true
   aspect ratio of every photograph. Polaroid padding and caption height are
   part of every cell, so frames always fit inside the measured area without
   cropping, stretching or overflowing. */

export type PhotoSize = { w: number; h: number };

export type SpreadRow = { photo: number; w: number; h: number }[];

export type SpreadLayout = {
  rows: SpreadRow[];
  totalH: number;
  minShort: number;
  minLong: number;
  score: number;
};

/* Polaroid chrome around each photograph: p-1.5 (6px) sides, top 6px,
   bottom 8px, caption line 18px + 6px gap. Small safety margin included. */
export const FRAME_X = 12;
export const FRAME_Y = 38;

const ALL_COMPOSITIONS: Record<number, number[][]> = {
  1: [[1]],
  2: [[2], [1, 1]],
  3: [[3], [1, 2], [2, 1], [1, 1, 1]],
  4: [
    [4],
    [1, 3],
    [2, 2],
    [3, 1],
    [1, 1, 2],
    [1, 2, 1],
    [2, 1, 1],
    [1, 1, 1, 1],
  ],
};

const compositionsFor = (n: number): number[][] => {
  if (ALL_COMPOSITIONS[n]) return ALL_COMPOSITIONS[n];
  // More than four photos: try a single row and stacked single photos.
  return [[n], Array(n).fill(1)];
};

/**
 * Try every row arrangement for a group of photos and return the one that
 * produces the largest total photo area while fitting the measured area.
 */
export const fitSpread = (
  ratios: number[],
  W: number,
  H: number,
  gap: number,
): SpreadLayout | null => {
  const count = ratios.length;
  if (count === 0 || W <= 0 || H <= 0) return null;

  let best: SpreadLayout | null = null;

  for (const parts of compositionsFor(count)) {
    if (parts.length > count) continue;
    const rows: SpreadRow[] = [];
    const rowH: number[] = [];
    let cursor = 0;
    let valid = true;
    let sumRatiosPerRow: number[] = [];

    for (const take of parts) {
      const slice = ratios.slice(cursor, cursor + take);
      if (slice.length !== take) {
        valid = false;
        break;
      }
      const sumRatio = slice.reduce((total, ratio) => total + (ratio > 0 ? ratio : 16 / 9), 0);
      const availW = W - gap * (take - 1) - take * FRAME_X;
      if (availW <= 8) {
        valid = false;
        break;
      }
      const h = availW / sumRatio;
      if (!Number.isFinite(h) || h <= 1) {
        valid = false;
        break;
      }
      rowH.push(h);
      sumRatiosPerRow.push(sumRatio);
      cursor += take;
    }
    if (!valid) continue;

    const rowGapTotal = gap * (parts.length - 1);
    const sumRowH = rowH.reduce((total, h) => total + h, 0);
    // Only the photograph heights scale with the available height. The
    // Polaroid chrome and row gaps keep their fixed size.
    const usableImageH = H - rowGapTotal - FRAME_Y * parts.length;
    if (usableImageH <= 8) continue;
    const scale = sumRowH > usableImageH ? usableImageH / sumRowH : 1;
    if (scale <= 0) continue;

    let minShort = Infinity;
    let minLong = Infinity;
    let score = 0;
    let index = 0;

    for (let r = 0; r < parts.length; r += 1) {
      const take = parts[r];
      const row: SpreadRow = [];
      const h = rowH[r] * scale;
      for (let c = 0; c < take; c += 1) {
        const ratio = ratios[index] > 0 ? ratios[index] : 16 / 9;
        const roundedH = Math.round(h);
        const w = Math.round(roundedH * ratio);
        if (w < 1 || roundedH < 1) {
          valid = false;
          break;
        }
        row.push({ photo: index, w, h: roundedH });
        const shortSide = Math.min(w, roundedH);
        const longSide = Math.max(w, roundedH);
        if (shortSide < minShort) minShort = shortSide;
        if (longSide < minLong) minLong = longSide;
        score += w * roundedH;
        index += 1;
      }
      if (!valid) break;
      rows.push(row);
    }
    if (!valid) continue;

    const totalH =
      rows.reduce((total, row) => total + Math.max(...row.map((item) => item.h)) + FRAME_Y, 0) +
      rowGapTotal;

    if (
      !best ||
      score > best.score + best.score * 0.02 ||
      (Math.abs(score - best.score) <= best.score * 0.02 && minShort > best.minShort)
    ) {
      best = { rows, totalH: Math.min(totalH, H), minShort, minLong, score };
    }
  }

  return best;
};

const isComfortable = (layout: SpreadLayout | null, minShort: number, minLong: number): boolean =>
  Boolean(layout && layout.minShort >= minShort && layout.minLong >= minLong);

const partitionSpreads = (
  ratios: number[],
  W: number,
  H: number,
  gap: number,
  minShort: number,
  minLong: number,
): number[][] => {
  const n = ratios.length;

  // Try every contiguous partition. For n <= 4 there are at most 8.
  let bestPartition: { groups: number[][]; spreads: number; minScore: number } | null = null;

  const walk = (start: number, groups: number[][], minScore: number) => {
    if (start >= n) {
      if (
        !bestPartition ||
        groups.length < bestPartition.spreads ||
        (groups.length === bestPartition.spreads && minScore > bestPartition.minScore)
      ) {
        bestPartition = { groups: groups.map((group) => [...group]), spreads: groups.length, minScore };
      }
      return;
    }
    // Try the largest group first.
    for (let end = n; end > start; end -= 1) {
      const slice = ratios.slice(start, end);
      const layout = fitSpread(slice, W, H, gap);
      if (!isComfortable(layout, minShort, minLong)) continue;
      const indices = Array.from({ length: end - start }, (_, offset) => start + offset);
      groups.push(indices);
      walk(end, groups, Math.min(minScore, layout ? layout.score : 0));
      groups.pop();
    }
  };

  walk(0, [], Infinity);

  if (bestPartition) {
    return (bestPartition as { groups: number[][] }).groups;
  }

  // Nothing reached the comfort threshold: use the largest group that fits
  // at all, falling back to single photos. Never split when all fit.
  const all = fitSpread(ratios, W, H, gap);
  if (all) return [Array.from({ length: n }, (_, i) => i)];

  const spreads: number[][] = [];
  let start = 0;
  while (start < n) {
    let take = 1;
    for (let size = n - start; size >= 1; size -= 1) {
      if (size === 1) {
        take = 1;
        break;
      }
      if (fitSpread(ratios.slice(start, start + size), W, H, gap)) {
        take = size;
        break;
      }
    }
    spreads.push(Array.from({ length: take }, (_, offset) => start + offset));
    start += take;
  }
  return spreads;
};

export const buildScrapbookSpreads = (
  ratios: number[],
  W: number,
  H: number,
  gap: number,
  minShort: number,
  minLong: number,
): number[][] => {
  if (ratios.length === 0) return [[]];
  const result = partitionSpreads(ratios, W, H, gap, minShort, minLong);
  return result.length > 0 ? result : [[]];
};
