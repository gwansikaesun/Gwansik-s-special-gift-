/* Pure game logic for Pavii's Foodie Adventure: a three-lane endless runner.
   No React here. Sounds, whispers and rewards are delivered through hooks. */

import type { FoodId } from '../../types';
import { FOOD_IDS_LIST } from './foodSprites';

export type FoodiePhase = 'ready' | 'running' | 'paused' | 'over';

export type FoodieKind = 'food' | 'krishna' | 'chill' | 'magnet' | 'puddle' | 'crate';

export type FoodieCollectKind = 'food' | 'krishna' | 'chill' | 'magnet';

export interface FoodieItem {
  id: number;
  kind: FoodieKind;
  foodId?: FoodId;
  lane: number;
  y: number;
  r: number;
  phase: number;
  pullX: number;
}

export interface FoodieParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  shape: 'circle' | 'star' | 'square';
  rot: number;
  rotSpeed: number;
}

export interface FoodieFloatText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface FoodieRuntime {
  time: number;
  elapsed: number;
  score: number;
  lives: number;
  combo: number;
  comboTimer: number;
  comboMilestone: number;
  nextId: number;
  relaxed: boolean;
  spawnTimer: number;
  scroll: number;
  currentSpeed: number;
  items: FoodieItem[];
  particles: FoodieParticle[];
  texts: FoodieFloatText[];
  notes: string[];
  shake: number;
  invincible: number;
  loveTime: number;
  slowTime: number;
  magnetTime: number;
  krishnaCooldown: number;
  chillCooldown: number;
  magnetCooldown: number;
  prevObstacleLane: number;
  sceneIndex: number;
  prevScene: number;
  sceneFade: number;
  foods: number;
  krishnaLove: number;
  maxCombo: number;
  foodCounts: Partial<Record<FoodId, number>>;
  player: { lanePos: number; targetLane: number };
}

export interface FoodieHooks {
  onCollect: (kind: FoodieCollectKind, points: number, combo: number, foodId?: FoodId) => void;
  onHit: (outcome: 'shield' | 'relaxed' | 'hurt', kind: 'puddle' | 'crate') => void;
  onGameOver: () => void;
  onSceneChange: (sceneIndex: number) => void;
}

export const FOODIE_LANES = 3;
export const PLAYER_COLLISION_OFFSET = 106;
export const SCENE_SECONDS = 16;
export const SCENE_NAMES = ['Tangerine Lane', 'Royal Café Lane', 'Sunset Steps', 'Cozy Night Lane'];
export const LOVE_SECONDS = 10;
export const SHIELD_SECONDS = 10;
export const SLOW_SECONDS = 7;
export const MAGNET_SECONDS = 7;
export const COMBO_WINDOW_SECONDS = 4;

export const laneCenter = (lane: number, width: number): number => (width * (lane + 0.5)) / FOODIE_LANES;

export const getFoodieMultiplier = (combo: number): number => 1 + Math.min(4, Math.floor(combo / 4));

export const shuffleLanes = (): number[] => {
  const lanes = [0, 1, 2];
  for (let i = lanes.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
  }
  return lanes;
};

export function createFoodieRuntime(): FoodieRuntime {
  return {
    time: 0,
    elapsed: 0,
    score: 0,
    lives: 3,
    combo: 0,
    comboTimer: 0,
    comboMilestone: 8,
    nextId: 1,
    relaxed: false,
    spawnTimer: 0.7,
    scroll: 0,
    currentSpeed: 230,
    items: [],
    particles: [],
    texts: [],
    notes: [],
    shake: 0,
    invincible: 0,
    loveTime: 0,
    slowTime: 0,
    magnetTime: 0,
    krishnaCooldown: 5.5,
    chillCooldown: 9,
    magnetCooldown: 12,
    prevObstacleLane: -1,
    sceneIndex: 0,
    prevScene: 0,
    sceneFade: 1,
    foods: 0,
    krishnaLove: 0,
    maxCombo: 0,
    foodCounts: {},
    player: { lanePos: 1, targetLane: 1 },
  };
}

export function resetFoodieRuntime(rt: FoodieRuntime, relaxed: boolean): void {
  rt.time = 0;
  rt.elapsed = 0;
  rt.score = 0;
  rt.lives = 3;
  rt.combo = 0;
  rt.comboTimer = 0;
  rt.comboMilestone = 8;
  rt.nextId = 1;
  rt.relaxed = relaxed;
  rt.spawnTimer = 0.75;
  rt.scroll = 0;
  rt.currentSpeed = relaxed ? 150 : 230;
  rt.items = [];
  rt.particles = [];
  rt.texts = [];
  rt.notes = [];
  rt.shake = 0;
  rt.invincible = 0;
  rt.loveTime = 0;
  rt.slowTime = 0;
  rt.magnetTime = 0;
  rt.krishnaCooldown = 5;
  rt.chillCooldown = 10;
  rt.magnetCooldown = 13;
  rt.prevObstacleLane = -1;
  rt.sceneIndex = 0;
  rt.prevScene = 0;
  rt.sceneFade = 1;
  rt.foods = 0;
  rt.krishnaLove = 0;
  rt.maxCombo = 0;
  rt.foodCounts = {};
  rt.player.lanePos = 1;
  rt.player.targetLane = 1;
}

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));
const randomRange = (min: number, max: number): number => min + Math.random() * (max - min);

const baseSpeed = (relaxed: boolean): number => (relaxed ? 150 : 232);

export const foodieSpeed = (relaxed: boolean, elapsed: number, slowTime: number): number => {
  const growth = 1 + Math.min(relaxed ? 0.72 : 1.12, elapsed / (relaxed ? 165 : 125));
  const factor = slowTime > 0 ? 0.62 : 1;
  return baseSpeed(relaxed) * growth * factor;
};

const spawnInterval = (relaxed: boolean, elapsed: number): number => {
  const base = relaxed ? 1.13 : 0.93;
  const min = relaxed ? 0.84 : 0.57;
  return Math.max(min, base - elapsed * (relaxed ? 0.0011 : 0.003));
};

export function spawnFoodieParticles(
  rt: FoodieRuntime,
  x: number,
  y: number,
  color: string,
  count: number,
  shape: FoodieParticle['shape'] = 'circle',
  power = 1,
): void {
  for (let index = 0; index < count; index += 1) {
    const angle = randomRange(0, Math.PI * 2);
    const speed = randomRange(45, 180) * power;
    const maxLife = randomRange(0.35, 0.8);
    rt.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 70 * power,
      gravity: 260,
      life: maxLife,
      maxLife,
      size: randomRange(3, 6.5),
      color,
      shape,
      rot: randomRange(0, Math.PI * 2),
      rotSpeed: randomRange(-7, 7),
    });
    if (rt.particles.length > 200) rt.particles.shift();
  }
}

const addFloatText = (rt: FoodieRuntime, x: number, y: number, text: string, color: string): void => {
  rt.texts.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  if (rt.texts.length > 16) rt.texts.shift();
};

function pickFood(rt: FoodieRuntime): FoodId {
  let chosen = FOOD_IDS_LIST[Math.floor(Math.random() * FOOD_IDS_LIST.length)];
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (rt.foodCounts[chosen] === undefined || Math.random() < 0.35) break;
    chosen = FOOD_IDS_LIST[Math.floor(Math.random() * FOOD_IDS_LIST.length)];
  }
  return chosen;
}

function pushCollectible(rt: FoodieRuntime, lane: number): void {
  const roll = Math.random();
  if (rt.krishnaCooldown <= 0 && roll < (rt.relaxed ? 0.095 : 0.075)) {
    rt.krishnaCooldown = randomRange(14, 20);
    rt.items.push({ id: rt.nextId++, kind: 'krishna', lane, y: -34, r: 21, phase: randomRange(0, Math.PI * 2), pullX: 0 });
    return;
  }
  if (rt.chillCooldown <= 0 && roll < 0.12) {
    rt.chillCooldown = randomRange(15, 22);
    rt.items.push({ id: rt.nextId++, kind: 'chill', lane, y: -34, r: 19, phase: randomRange(0, Math.PI * 2), pullX: 0 });
    return;
  }
  if (rt.magnetCooldown <= 0 && roll < 0.16) {
    rt.magnetCooldown = randomRange(15, 22);
    rt.items.push({ id: rt.nextId++, kind: 'magnet', lane, y: -34, r: 19, phase: randomRange(0, Math.PI * 2), pullX: 0 });
    return;
  }
  rt.items.push({
    id: rt.nextId++,
    kind: 'food',
    foodId: pickFood(rt),
    lane,
    y: -32,
    r: 20,
    phase: randomRange(0, Math.PI * 2),
    pullX: 0,
  });
}

function spawnRow(rt: FoodieRuntime): void {
  const lanes = shuffleLanes();
  const early = rt.elapsed < 1.4;
  const secondChance = rt.relaxed ? 0.42 : 0.34 + Math.min(0.28, rt.elapsed / 240);
  const count = early ? 1 : Math.random() < secondChance ? 2 : 1;
  const chosenLanes = lanes.slice(0, count);

  const obstacleChance = rt.relaxed ? 0.085 : Math.min(0.26, 0.155 + rt.elapsed * 0.00045);
  let obstaclePlaced = false;

  for (const lane of chosenLanes) {
    if (
      !obstaclePlaced &&
      !early &&
      Math.random() < obstacleChance &&
      lane !== rt.prevObstacleLane
    ) {
      const kind = Math.random() < 0.5 ? 'puddle' : 'crate';
      obstaclePlaced = true;
      rt.prevObstacleLane = lane;
      rt.items.push({
        id: rt.nextId++,
        kind,
        lane,
        y: -34,
        r: 22,
        phase: randomRange(0, Math.PI * 2),
        pullX: 0,
      });
    } else {
      pushCollectible(rt, lane);
    }
  }
}

function updateParticlesAndTexts(rt: FoodieRuntime, dt: number): void {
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
  for (let index = rt.texts.length - 1; index >= 0; index -= 1) {
    const text = rt.texts[index];
    text.life -= dt;
    text.y -= 40 * dt;
    if (text.life <= 0) rt.texts.splice(index, 1);
  }
}

export function updateFoodie(
  rt: FoodieRuntime,
  dt: number,
  W: number,
  H: number,
  hooks: FoodieHooks,
): void {
  rt.time += dt;
  rt.elapsed += dt;

  // Timers
  if (rt.shake > 0) rt.shake = Math.max(0, rt.shake - dt);
  if (rt.invincible > 0) rt.invincible = Math.max(0, rt.invincible - dt);
  if (rt.loveTime > 0) rt.loveTime = Math.max(0, rt.loveTime - dt);
  if (rt.slowTime > 0) rt.slowTime = Math.max(0, rt.slowTime - dt);
  if (rt.magnetTime > 0) rt.magnetTime = Math.max(0, rt.magnetTime - dt);
  rt.krishnaCooldown = Math.max(0, rt.krishnaCooldown - dt);
  rt.chillCooldown = Math.max(0, rt.chillCooldown - dt);
  rt.magnetCooldown = Math.max(0, rt.magnetCooldown - dt);

  if (rt.comboTimer > 0) {
    rt.comboTimer = Math.max(0, rt.comboTimer - dt);
    if (rt.comboTimer === 0) rt.combo = 0;
  }

  // Background scene cycle
  const nextScene = Math.floor(rt.elapsed / SCENE_SECONDS) % 4;
  if (nextScene !== rt.sceneIndex) {
    rt.prevScene = rt.sceneIndex;
    rt.sceneIndex = nextScene;
    rt.sceneFade = 0;
    hooks.onSceneChange(nextScene);
  }
  rt.sceneFade = Math.min(1, rt.sceneFade + dt / 1.1);

  // Speed and scroll
  const speed = foodieSpeed(rt.relaxed, rt.elapsed, rt.slowTime);
  rt.currentSpeed = speed;
  rt.scroll += speed * dt;

  // Player lane glide
  const player = rt.player;
  player.targetLane = clamp(player.targetLane, 0, FOODIE_LANES - 1);
  const follow = 1 - Math.exp(-16 * dt);
  player.lanePos += (player.targetLane - player.lanePos) * follow;
  if (Math.abs(player.targetLane - player.lanePos) < 0.002) player.lanePos = player.targetLane;

  const playerX = laneCenter(player.lanePos, W);
  const collisionRow = H - PLAYER_COLLISION_OFFSET;

  // Spawning
  rt.spawnTimer -= dt;
  if (rt.spawnTimer <= 0) {
    spawnRow(rt);
    rt.spawnTimer = spawnInterval(rt.relaxed, rt.elapsed) + randomRange(-0.02, 0.05);
  }

  // Items
  for (let index = rt.items.length - 1; index >= 0; index -= 1) {
    const item = rt.items[index];
    const isCollectible = item.kind !== 'puddle' && item.kind !== 'crate';

    // Magnet pulls food toward Pavii while close.
    if (
      rt.magnetTime > 0 &&
      item.kind === 'food' &&
      item.y > collisionRow - 190 &&
      item.y < collisionRow + 16
    ) {
      const baseX = laneCenter(item.lane, W);
      const targetPull = playerX - baseX;
      item.pullX += (targetPull - item.pullX) * (1 - Math.exp(-9 * dt));
    }

    item.y += speed * dt;
    const itemX = laneCenter(item.lane, W) + item.pullX;
    const dx = Math.abs(itemX - playerX);
    const dy = Math.abs(item.y - collisionRow);

    if (isCollectible) {
      const catchHalf = item.kind === 'food' ? 40 : 43;
      const caught = dx <= catchHalf && dy <= 29;

      if (caught) {
        rt.items.splice(index, 1);

        if (item.kind === 'food') {
          const foodId = item.foodId ?? 'samosa';
          rt.combo += 1;
          rt.comboTimer = COMBO_WINDOW_SECONDS;
          rt.maxCombo = Math.max(rt.maxCombo, rt.combo);
          const mult = getFoodieMultiplier(rt.combo);
          const love = rt.loveTime > 0 ? 2 : 1;
          const points = 10 * mult * love;
          rt.score += points;
          rt.foods += 1;
          rt.foodCounts[foodId] = (rt.foodCounts[foodId] ?? 0) + 1;
          spawnFoodieParticles(rt, itemX, item.y, '#F4B35C', 8, 'star', 0.95);
          spawnFoodieParticles(rt, itemX, item.y, '#FFF1D0', 4, 'circle', 0.8);
          addFloatText(rt, itemX, item.y - 18, `+${points}`, rt.loveTime > 0 ? '#C97835' : '#795139');
          hooks.onCollect('food', points, rt.combo, foodId);
        } else if (item.kind === 'krishna') {
          rt.krishnaLove += 1;
          rt.loveTime = LOVE_SECONDS;
          rt.score += 50;
          spawnFoodieParticles(rt, itemX, item.y, '#E58B82', 18, 'star', 1.25);
          spawnFoodieParticles(rt, itemX, item.y, '#FFF0BE', 10, 'circle', 1);
          addFloatText(rt, itemX, item.y - 18, "Krishna's Love!", '#B85D54');
          hooks.onCollect('krishna', 50, rt.combo);
        } else if (item.kind === 'chill') {
          rt.slowTime = SLOW_SECONDS;
          rt.score += 15;
          spawnFoodieParticles(rt, itemX, item.y, '#8FB7C9', 14, 'star', 1);
          addFloatText(rt, itemX, item.y - 18, 'Chill mode!', '#4C7C92');
          hooks.onCollect('chill', 15, rt.combo);
        } else if (item.kind === 'magnet') {
          rt.magnetTime = MAGNET_SECONDS;
          rt.score += 15;
          spawnFoodieParticles(rt, itemX, item.y, '#F4C35B', 14, 'star', 1);
          addFloatText(rt, itemX, item.y - 18, 'Foodie magnet!', '#C97835');
          hooks.onCollect('magnet', 15, rt.combo);
        }
        continue;
      }

      if (item.y - item.r > H + 30) rt.items.splice(index, 1);
      continue;
    }

    // Obstacles
    const hit = dx <= 32 && dy <= 28;
    if (hit) {
      const kind = item.kind === 'crate' ? 'crate' : 'puddle';

      if (rt.loveTime > 0) {
        rt.items.splice(index, 1);
        spawnFoodieParticles(rt, itemX, item.y, '#FFF0BE', 16, 'star', 1.2);
        addFloatText(rt, playerX, collisionRow - 46, 'Love shield!', '#B85D54');
        hooks.onHit('shield', kind);
        continue;
      }

      if (rt.relaxed) {
        rt.items.splice(index, 1);
        rt.combo = 0;
        rt.comboTimer = 0;
        rt.invincible = 0.8;
        spawnFoodieParticles(rt, itemX, item.y, kind === 'puddle' ? '#9FBFC9' : '#C99A63', 10, 'circle', 0.9);
        addFloatText(rt, playerX, collisionRow - 44, 'Oops! No rush', '#6D5744');
        hooks.onHit('relaxed', kind);
        continue;
      }

      if (rt.invincible > 0) {
        // Still blinking from the last bump; let the obstacle pass through.
        if (item.y - item.r > H + 30) rt.items.splice(index, 1);
        continue;
      }

      rt.items.splice(index, 1);
      rt.lives = Math.max(0, rt.lives - 1);
      rt.combo = 0;
      rt.comboTimer = 0;
      rt.invincible = 1.5;
      rt.shake = 0.34;
      spawnFoodieParticles(rt, itemX, item.y, kind === 'puddle' ? '#9FBFC9' : '#B98552', 12, 'circle', 1);
      addFloatText(rt, playerX, collisionRow - 44, 'Oof!', '#6D5744');
      hooks.onHit('hurt', kind);
      if (rt.lives <= 0) {
        updateParticlesAndTexts(rt, dt);
        hooks.onGameOver();
        return;
      }
      continue;
    }

    if (item.y - item.r > H + 34) rt.items.splice(index, 1);
  }

  updateParticlesAndTexts(rt, dt);
}
