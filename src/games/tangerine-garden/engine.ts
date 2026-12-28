/* Pure game logic for Gwan-sik's Tangerine Garden.
   No React here: the component passes hooks for sounds, whispers and rewards. */

export type GardenItemType = 'normal' | 'golden' | 'heart' | 'rare' | 'butterfly' | 'leaf' | 'rotten';

export type GardenPhase = 'ready' | 'running' | 'paused' | 'over';

export interface GardenItem {
  id: number;
  type: GardenItemType;
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  sway: number;
  phase: number;
  rot: number;
  rotSpeed: number;
}

export interface GardenParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  shape: 'circle' | 'leaf' | 'star' | 'square';
  rot: number;
  rotSpeed: number;
}

export interface GardenFloatText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface GardenRuntime {
  time: number;
  elapsed: number;
  score: number;
  lives: number;
  level: number;
  combo: number;
  comboMilestone: number;
  bonusTime: number;
  spawnTimer: number;
  lastSpawnX: number;
  player: { x: number; targetX: number | null };
  keys: { left: boolean; right: boolean };
  items: GardenItem[];
  particles: GardenParticle[];
  texts: GardenFloatText[];
  nextId: number;
  shake: number;
  notes: string[];
  caught: number;
  golden: number;
  hearts: number;
  rare: number;
  bestCombo: number;
  heartsCaught: number;
  heartOrder: number[];
  heartIndex: number;
}

export interface GardenHooks {
  onCatch: (type: GardenItemType, points: number, combo: number) => void;
  onRotten: () => void;
  onLevelUp: (level: number) => void;
  onGameOver: () => void;
}

export const PLAYER_MARGIN = 54;
export const BASKET_OFFSET = 72;
export const BASKET_HALF = 46;
export const START_LIVES = 3;
export const LEVEL_THRESHOLDS = [0, 100, 240, 420, 650, 930, 1260, 1650];

export const MAX_LEVEL = LEVEL_THRESHOLDS.length;
export const BUTTERFLY_BONUS_SECONDS = 8;

const GOOD_TYPES: GardenItemType[] = ['normal', 'golden', 'heart', 'rare'];

export const isGoodItem = (type: GardenItemType): boolean => GOOD_TYPES.includes(type);

export const getMultiplier = (combo: number): number => Math.min(5, 1 + Math.floor(combo / 5));

export const getLevelForScore = (score: number): number => {
  let level = 1;
  for (let index = 0; index < LEVEL_THRESHOLDS.length; index += 1) {
    if (score >= LEVEL_THRESHOLDS[index]) level = index + 1;
  }
  return level;
};

export const levelProgress = (score: number): { current: number; next: number | null } => {
  const level = getLevelForScore(score);
  const next = level < LEVEL_THRESHOLDS.length ? LEVEL_THRESHOLDS[level] : null;
  return { current: LEVEL_THRESHOLDS[level - 1], next };
};

const shuffle = (length: number): number[] => {
  const order = Array.from({ length }, (_, index) => index);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
};

export function createRuntime(): GardenRuntime {
  return {
    time: 0,
    elapsed: 0,
    score: 0,
    lives: START_LIVES,
    level: 1,
    combo: 0,
    comboMilestone: 5,
    bonusTime: 0,
    spawnTimer: 0.6,
    lastSpawnX: -999,
    player: { x: 180, targetX: null },
    keys: { left: false, right: false },
    items: [],
    particles: [],
    texts: [],
    nextId: 1,
    shake: 0,
    notes: [],
    caught: 0,
    golden: 0,
    hearts: 0,
    rare: 0,
    bestCombo: 0,
    heartsCaught: 0,
    heartOrder: [],
    heartIndex: 0,
  };
}

export function resetRuntime(rt: GardenRuntime, width: number, heartMessageCount: number): void {
  rt.time = 0;
  rt.elapsed = 0;
  rt.score = 0;
  rt.lives = START_LIVES;
  rt.level = 1;
  rt.combo = 0;
  rt.comboMilestone = 5;
  rt.bonusTime = 0;
  rt.spawnTimer = 0.55;
  rt.lastSpawnX = -999;
  rt.player.x = width / 2;
  rt.player.targetX = null;
  rt.keys.left = false;
  rt.keys.right = false;
  rt.items = [];
  rt.particles = [];
  rt.texts = [];
  rt.nextId = 1;
  rt.shake = 0;
  rt.notes = [];
  rt.caught = 0;
  rt.golden = 0;
  rt.hearts = 0;
  rt.rare = 0;
  rt.bestCombo = 0;
  rt.heartsCaught = 0;
  rt.heartOrder = shuffle(Math.max(1, heartMessageCount));
  rt.heartIndex = 0;
}

const randomRange = (min: number, max: number): number => min + Math.random() * (max - min);

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

const ITEM_RADIUS: Record<GardenItemType, number> = {
  normal: 16,
  golden: 18,
  heart: 20,
  rare: 18,
  butterfly: 17,
  leaf: 14,
  rotten: 17,
};

const ITEM_SPEED_MULT: Record<GardenItemType, number> = {
  normal: 1,
  golden: 1.13,
  heart: 1.0,
  rare: 0.92,
  butterfly: 0.62,
  leaf: 0.82,
  rotten: 1.05,
};

const POINTS: Partial<Record<GardenItemType, number>> = {
  normal: 10,
  golden: 50,
  heart: 25,
  rare: 40,
};

export const difficultyFor = (level: number, elapsed: number): { speed: number; spawnEvery: number; rottenWeight: number } => {
  const ramp = Math.min(1, elapsed / 150);
  const diff = level - 1;
  return {
    speed: 98 + diff * 15 + ramp * 14,
    spawnEvery: Math.max(0.46, 0.9 - diff * 0.05 - ramp * 0.05),
    rottenWeight: 6 + Math.min(10, diff * 1.5 + ramp * 2),
  };
};

export function spawnParticles(
  rt: GardenRuntime,
  x: number,
  y: number,
  color: string,
  count: number,
  shape: GardenParticle['shape'] = 'circle',
  power = 1,
): void {
  for (let index = 0; index < count; index += 1) {
    const angle = randomRange(0, Math.PI * 2);
    const speed = randomRange(50, 190) * power;
    const maxLife = randomRange(0.4, 0.85);
    rt.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60 * power,
      gravity: shape === 'leaf' ? 70 : 260,
      life: maxLife,
      maxLife,
      size: randomRange(3, 7) * (shape === 'leaf' ? 1.3 : 1),
      color,
      shape,
      rot: randomRange(0, Math.PI * 2),
      rotSpeed: randomRange(-6, 6),
    });
    if (rt.particles.length > 200) rt.particles.shift();
  }
}

const addFloatText = (rt: GardenRuntime, x: number, y: number, text: string, color: string): void => {
  rt.texts.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  if (rt.texts.length > 16) rt.texts.shift();
};

function chooseType(rt: GardenRuntime, rottenWeight: number): GardenItemType {
  const weights: [GardenItemType, number][] = [
    ['normal', 43],
    ['golden', 8.5],
    ['heart', 5.5],
    ['rare', 3.2],
    ['butterfly', 6],
    ['leaf', 12],
    ['rotten', rottenWeight],
  ];
  const total = weights.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = Math.random() * total;
  let chosen: GardenItemType = 'normal';
  for (const [type, weight] of weights) {
    roll -= weight;
    if (roll <= 0) {
      chosen = type;
      break;
    }
  }

  // Early seconds are always friendly.
  if (rt.elapsed < 2.2 && chosen === 'rotten') return 'normal';

  // Keep rotten tangerines fair: only a few on screen at once.
  if (chosen === 'rotten') {
    const activeRotten = rt.items.filter((item) => item.type === 'rotten').length;
    const allowed = 2 + Math.min(2, Math.floor((rt.level - 1) / 2));
    if (activeRotten >= allowed) return Math.random() < 0.5 ? 'normal' : 'leaf';
  }
  return chosen;
}

function spawnItem(rt: GardenRuntime, width: number, height: number): void {
  const { speed, rottenWeight } = difficultyFor(rt.level, rt.elapsed);
  const type = chooseType(rt, rottenWeight);
  const r = ITEM_RADIUS[type];

  let x = randomRange(r + 14, Math.max(r + 15, width - r - 14));
  if (Math.abs(x - rt.lastSpawnX) < 70) {
    const direction = x >= rt.lastSpawnX ? 1 : -1;
    x = clamp(rt.lastSpawnX + direction * randomRange(70, 118), r + 14, Math.max(r + 15, width - r - 14));
  }
  rt.lastSpawnX = x;

  const heightFactor = Math.max(0.8, Math.min(1.12, height / 580));
  const vy = speed * ITEM_SPEED_MULT[type] * heightFactor;

  const isDrifter = type === 'leaf' || type === 'butterfly';
  rt.items.push({
    id: rt.nextId++,
    type,
    x,
    y: -r - 12,
    r,
    vy,
    vx: isDrifter ? randomRange(-26, 26) : 0,
    sway: isDrifter ? (type === 'butterfly' ? 26 : 34) : 0,
    phase: randomRange(0, Math.PI * 2),
    rot: randomRange(-0.3, 0.3),
    rotSpeed: type === 'leaf' ? randomRange(-1.8, 1.8) : type === 'rotten' ? randomRange(-0.3, 0.3) : 0,
  });
}

const ITEM_COLOR: Record<GardenItemType, string> = {
  normal: '#E99A40',
  golden: '#F5C35B',
  heart: '#E58B82',
  rare: '#FFF0BE',
  butterfly: '#D6A19A',
  leaf: '#82946A',
  rotten: '#6E6352',
};

export function updateGarden(rt: GardenRuntime, dt: number, width: number, height: number, hooks: GardenHooks): void {
  rt.time += dt;
  rt.elapsed += dt;

  // Timed bonus
  if (rt.bonusTime > 0) rt.bonusTime = Math.max(0, rt.bonusTime - dt);
  if (rt.shake > 0) rt.shake = Math.max(0, rt.shake - dt);

  // Player movement
  const player = rt.player;
  const minX = PLAYER_MARGIN;
  const maxX = Math.max(PLAYER_MARGIN + 1, width - PLAYER_MARGIN);
  const direction = (rt.keys.right ? 1 : 0) - (rt.keys.left ? 1 : 0);
  if (direction !== 0) {
    player.targetX = null;
    player.x = clamp(player.x + direction * 640 * dt, minX, maxX);
  } else if (player.targetX !== null) {
    const follow = 1 - Math.exp(-26 * dt);
    player.x += (clamp(player.targetX, minX, maxX) - player.x) * follow;
    if (Math.abs(player.targetX - player.x) < 0.3) player.x = clamp(player.targetX, minX, maxX);
  }
  player.x = clamp(player.x, minX, maxX);

  // Spawn
  rt.spawnTimer -= dt;
  if (rt.spawnTimer <= 0) {
    spawnItem(rt, width, height);
    const { spawnEvery } = difficultyFor(rt.level, rt.elapsed);
    rt.spawnTimer = spawnEvery + randomRange(-0.03, 0.06);
  }

  // Items
  const basketTop = height - BASKET_OFFSET;
  for (let index = rt.items.length - 1; index >= 0; index -= 1) {
    const item = rt.items[index];
    item.y += item.vy * dt;
    if (item.sway > 0) {
      item.x += item.vx * dt + Math.sin(rt.time * 1.9 + item.phase) * item.sway * dt;
      if (item.x < item.r + 8) {
        item.x = item.r + 8;
        item.vx = Math.abs(item.vx);
      } else if (item.x > width - item.r - 8) {
        item.x = width - item.r - 8;
        item.vx = -Math.abs(item.vx);
      }
    }
    if (item.rotSpeed !== 0) item.rot += item.rotSpeed * dt;

    const inBasketBand =
      item.y + item.r * 0.55 >= basketTop &&
      item.y - item.r * 0.25 <= basketTop + 34 &&
      Math.abs(item.x - player.x) <= BASKET_HALF + item.r * 0.25;

    if (inBasketBand) {
      rt.items.splice(index, 1);
      const color = ITEM_COLOR[item.type];

      if (item.type === 'leaf') {
        spawnParticles(rt, item.x, basketTop, color, 5, 'leaf', 0.7);
        hooks.onCatch('leaf', 0, rt.combo);
        continue;
      }

      if (item.type === 'butterfly') {
        rt.bonusTime = Math.max(rt.bonusTime, BUTTERFLY_BONUS_SECONDS);
        spawnParticles(rt, item.x, item.y, '#F5C35B', 14, 'star', 1.1);
        spawnParticles(rt, item.x, item.y, '#D6A19A', 8, 'circle', 0.9);
        addFloatText(rt, item.x, item.y - 10, 'x2!', '#C97835');
        hooks.onCatch('butterfly', 0, rt.combo);
        continue;
      }

      if (item.type === 'rotten') {
        rt.lives = Math.max(0, rt.lives - 1);
        rt.combo = 0;
        rt.shake = 0.36;
        spawnParticles(rt, item.x, item.y, '#6E6352', 12, 'circle', 1);
        spawnParticles(rt, item.x, item.y, '#8A9A6A', 5, 'leaf', 0.8);
        addFloatText(rt, item.x, item.y - 12, 'Eww!', '#6E6352');
        hooks.onRotten();
        if (rt.lives <= 0) {
          hooks.onGameOver();
          return;
        }
        continue;
      }

      // Good tangerines
      rt.combo += 1;
      rt.bestCombo = Math.max(rt.bestCombo, rt.combo);
      const multiplier = getMultiplier(rt.combo);
      const bonus = rt.bonusTime > 0 ? 2 : 1;
      const base = POINTS[item.type] ?? 10;
      const points = Math.round(base * multiplier * bonus);
      rt.score += points;
      rt.caught += 1;

      if (item.type === 'normal') {
        spawnParticles(rt, item.x, item.y, '#F4B35C', 8, 'star', 0.9);
      } else if (item.type === 'golden') {
        rt.golden += 1;
        spawnParticles(rt, item.x, item.y, '#F7D074', 16, 'star', 1.15);
        spawnParticles(rt, item.x, item.y, '#FFF1C7', 8, 'circle', 0.8);
      } else if (item.type === 'heart') {
        rt.hearts += 1;
        spawnParticles(rt, item.x, item.y, '#E58B82', 14, 'star', 1.05);
      } else if (item.type === 'rare') {
        rt.rare += 1;
        spawnParticles(rt, item.x, item.y, '#FFF0BE', 20, 'star', 1.3);
        spawnParticles(rt, item.x, item.y, '#E99A40', 10, 'circle', 1);
      }
      addFloatText(rt, item.x, item.y - 14, `+${points}`, item.type === 'golden' || item.type === 'rare' ? '#C97835' : '#795139');
      hooks.onCatch(item.type, points, rt.combo);

      const newLevel = getLevelForScore(rt.score);
      if (newLevel > rt.level) {
        rt.level = newLevel;
        spawnParticles(rt, width / 2, height * 0.4, '#F5C35B', 28, 'star', 1.4);
        hooks.onLevelUp(newLevel);
      }
      continue;
    }

    // Missed items that fall below the ground
    if (item.y - item.r > height + 24) {
      rt.items.splice(index, 1);
      if (isGoodItem(item.type)) {
        rt.combo = 0;
      }
    }
  }

  // Particles
  for (let index = rt.particles.length - 1; index >= 0; index -= 1) {
    const particle = rt.particles[index];
    particle.life -= dt;
    if (particle.life <= 0) {
      rt.particles.splice(index, 1);
      continue;
    }
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += particle.gravity * dt;
    particle.rot += particle.rotSpeed * dt;
  }

  // Floating score texts
  for (let index = rt.texts.length - 1; index >= 0; index -= 1) {
    const text = rt.texts[index];
    text.life -= dt;
    text.y -= 38 * dt;
    if (text.life <= 0) rt.texts.splice(index, 1);
  }
}
