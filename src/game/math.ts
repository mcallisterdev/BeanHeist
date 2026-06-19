import {
  HUNGER_CRITICAL_THRESHOLD,
  HUNGER_SPEED_TABLE,
  RORY_PATROL_SPEED,
  RORY_SPEED_PER_EGG,
} from './constants';
import type { Rect, Vec2 } from './types';

export function vec2(x: number, y: number): Vec2 {
  return { x, y };
}

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scale(v: Vec2, s: number): Vec2 {
  return { x: v.x * s, y: v.y * s };
}

export function len(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function normalize(v: Vec2): Vec2 {
  const l = len(v);
  if (l < 0.0001) return { x: 0, y: 0 };
  return { x: v.x / l, y: v.y / l };
}

export function distance(a: Vec2, b: Vec2): number {
  return len(sub(a, b));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function angleBetween(from: Vec2, to: Vec2): number {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

export function angleDiff(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

/** Seeded RNG (mulberry32) */
export function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickWeighted<T extends string>(
  rng: () => number,
  weights: Record<T, number>,
): T {
  const entries = Object.entries(weights) as [T, number][];
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng() * total;
  for (const [key, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return key;
  }
  return entries[entries.length - 1][0];
}

export function randomRange(rng: () => number, min: number, max: number): number {
  return min + rng() * (max - min);
}

export function randomInt(rng: () => number, min: number, max: number): number {
  return Math.floor(randomRange(rng, min, max + 1));
}

export function pointInRect(p: Vec2, r: Rect): boolean {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function circleRectCollision(
  center: Vec2,
  radius: number,
  rect: Rect,
): { hit: boolean; normal: Vec2; depth: number } {
  const closestX = clamp(center.x, rect.x, rect.x + rect.w);
  const closestY = clamp(center.y, rect.y, rect.y + rect.h);
  const dx = center.x - closestX;
  const dy = center.y - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq >= radius * radius) {
    return { hit: false, normal: vec2(0, 0), depth: 0 };
  }
  const dist = Math.sqrt(distSq) || 0.001;
  return { hit: true, normal: vec2(dx / dist, dy / dist), depth: radius - dist };
}

export function resolveCircleCollisions(
  center: Vec2,
  radius: number,
  obstacles: Rect[],
): Vec2 {
  let pos = { ...center };
  for (let i = 0; i < 4; i++) {
    for (const rect of obstacles) {
      const col = circleRectCollision(pos, radius, rect);
      if (col.hit) {
        pos = add(pos, scale(col.normal, col.depth + 0.01));
      }
    }
  }
  return pos;
}

export function resolveCircleMovement(
  pos: Vec2,
  vel: Vec2,
  dt: number,
  radius: number,
  obstacles: Rect[],
): Vec2 {
  const attempted = add(pos, scale(vel, dt));
  const resolved = resolveCircleCollisions(attempted, radius, obstacles);
  if (distance(resolved, pos) > 0.02) return resolved;

  const slideX = resolveCircleCollisions({ x: attempted.x, y: pos.y }, radius, obstacles);
  if (distance(slideX, pos) > 0.02) return slideX;

  const slideY = resolveCircleCollisions({ x: pos.x, y: attempted.y }, radius, obstacles);
  if (distance(slideY, pos) > 0.02) return slideY;

  return pos;
}

function segmentIntersect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
): boolean {
  const denom = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
  if (Math.abs(denom) < 1e-10) return false;
  const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / denom;
  const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / denom;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

export function hasLineOfSight(
  from: Vec2,
  to: Vec2,
  blockers: Rect[],
): boolean {
  for (const rect of blockers) {
    const corners = [
      [rect.x, rect.y],
      [rect.x + rect.w, rect.y],
      [rect.x + rect.w, rect.y + rect.h],
      [rect.x, rect.y + rect.h],
    ];
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = corners[i];
      const [x2, y2] = corners[(i + 1) % 4];
      if (segmentIntersect(from.x, from.y, to.x, to.y, x1, y1, x2, y2)) {
        return false;
      }
    }
  }
  return true;
}

export function canSeeTarget(
  observerPos: Vec2,
  observerFacing: number,
  targetPos: Vec2,
  visionRange: number,
  visionAngle: number,
  blockers: Rect[],
): boolean {
  const dist = distance(observerPos, targetPos);
  if (dist > visionRange) return false;
  const angleToTarget = angleBetween(observerPos, targetPos);
  if (angleDiff(angleToTarget, observerFacing) > visionAngle / 2) return false;
  return hasLineOfSight(observerPos, targetPos, blockers);
}

export function hungerSpeedMultiplier(sustenance: number): number {
  if (sustenance >= HUNGER_CRITICAL_THRESHOLD) return 1;
  for (let i = 0; i < HUNGER_SPEED_TABLE.length - 1; i++) {
    const hi = HUNGER_SPEED_TABLE[i];
    const lo = HUNGER_SPEED_TABLE[i + 1];
    if (sustenance <= hi.sustenance && sustenance >= lo.sustenance) {
      const t = (sustenance - lo.sustenance) / (hi.sustenance - lo.sustenance);
      return lerp(lo.speed, hi.speed, t);
    }
  }
  return HUNGER_SPEED_TABLE[HUNGER_SPEED_TABLE.length - 1].speed;
}

export function rorySpeed(eggsCollected: number): number {
  return RORY_PATROL_SPEED + eggsCollected * RORY_SPEED_PER_EGG;
}

export function getCollisionRects(
  walls: Rect[],
  props: { bounds: Rect; blocksVision: boolean }[],
  doors: { bounds: Rect; state: string }[],
): Rect[] {
  const rects = [...walls];
  for (const prop of props) {
    rects.push(prop.bounds);
  }
  for (const door of doors) {
    if (door.state === 'locked' || door.state === 'closing') {
      rects.push(door.bounds);
    }
  }
  return rects;
}

export function getVisionBlockers(
  walls: Rect[],
  props: { bounds: Rect; blocksVision: boolean }[],
  doors: { bounds: Rect; state: string }[],
): Rect[] {
  const rects = [...walls];
  for (const prop of props) {
    if (prop.blocksVision) rects.push(prop.bounds);
  }
  for (const door of doors) {
    if (door.state !== 'open') rects.push(door.bounds);
  }
  return rects;
}

export function findRoomAt(pos: Vec2, rooms: { bounds: Rect; id: string }[]): string | null {
  for (const room of rooms) {
    if (pointInRect(pos, room.bounds)) return room.id;
  }
  return null;
}

export function randomPointInRect(rng: () => number, rect: Rect): Vec2 {
  return {
    x: rect.x + rng() * rect.w,
    y: rect.y + rng() * rect.h,
  };
}
