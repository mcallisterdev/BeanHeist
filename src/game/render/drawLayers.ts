import type { World } from '../types';
import { drawCircle, drawLabel, drawRect, worldToScreen } from './primitives';

export function drawRooms(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  for (const room of world.map.rooms) {
    drawRect(ctx, room.bounds, camX, camY, cw, ch, room.floorColor, '#5a4a3a');
    drawLabel(ctx, room.bounds.x + room.bounds.w / 2, room.bounds.y + 1, room.name, camX, camY, cw, ch, '#333');
  }
}

export function drawWalls(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  for (const wall of world.map.walls) {
    drawRect(ctx, wall, camX, camY, cw, ch, '#3d3228');
  }
}

export function drawProps(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  const colors: Record<string, string> = {
    chest: '#8b6914',
    wardrobe: '#6b4423',
    bookcase: '#4a3728',
    well: '#4a6a7a',
    barrel: '#5c4033',
    counter: '#a08060',
    bed: '#7080a0',
    desk: '#7a6040',
  };

  for (const prop of world.props) {
    drawRect(ctx, prop.bounds, camX, camY, cw, ch, colors[prop.type] ?? '#888', '#222');
    if (prop.hasEgg && !prop.eggCollected) {
      const cx = prop.bounds.x + prop.bounds.w / 2;
      const cy = prop.bounds.y + prop.bounds.h / 2;
      drawCircle(ctx, cx, cy, 0.3, camX, camY, cw, ch, '#ffd700');
    }
  }
}

export function drawDoors(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  for (const door of world.doors) {
    if (door.state === 'open') continue;
    const color = door.state === 'locked' ? '#8b0000' : '#a0522d';
    drawRect(ctx, door.bounds, camX, camY, cw, ch, color, '#000');
  }
}

export function drawBeans(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  for (const bean of world.beans) {
    if (!bean.available) continue;
    drawCircle(ctx, bean.pos.x, bean.pos.y, 0.35, camX, camY, cw, ch, '#6b8e23');
  }
}

export function drawLoot(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  for (const loot of world.loot) {
    drawCircle(ctx, loot.pos.x, loot.pos.y, 0.4, camX, camY, cw, ch, '#c0a0ff');
    drawLabel(ctx, loot.pos.x, loot.pos.y - 0.8, loot.lootType.slice(0, 4), camX, camY, cw, ch, '#fff');
  }
}

export function drawLooseEggs(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  for (const egg of world.looseEggs) {
    if (egg.collected) continue;
    drawCircle(ctx, egg.pos.x, egg.pos.y, 0.35, camX, camY, cw, ch, '#ffd700');
  }
}

export function drawGlueTraps(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  for (const trap of world.glueTraps) {
    if (!trap.active) continue;
    drawCircle(ctx, trap.pos.x, trap.pos.y, 0.6, camX, camY, cw, ch, 'rgba(255,200,0,0.5)');
  }
}

export function drawDecoys(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  for (const decoy of world.decoys) {
    const color = decoy.isGolden ? '#ffd700' : '#8b4513';
    drawCircle(ctx, decoy.pos.x, decoy.pos.y, 0.5, camX, camY, cw, ch, color);
  }
}

export function drawProjectiles(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  for (const proj of world.projectiles) {
    const color = proj.isGolden ? '#ffd700' : proj.isFake ? '#aaa' : '#888';
    drawCircle(ctx, proj.pos.x, proj.pos.y, 0.25, camX, camY, cw, ch, color);
  }
}

export function drawSafeZones(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  for (const zone of world.map.safeZones) {
    drawRect(ctx, zone, camX, camY, cw, ch, 'rgba(100,149,237,0.15)', '#4682b4');
  }
}

export function drawRadar(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  if (world.player.eggRadarTimer <= 0) return;

  let nearest: { x: number; y: number } | null = null;
  let nearestDist = Infinity;

  for (const prop of world.props) {
    if (!prop.hasEgg || prop.eggCollected) continue;
    const cx = prop.bounds.x + prop.bounds.w / 2;
    const cy = prop.bounds.y + prop.bounds.h / 2;
    const d = Math.hypot(cx - world.player.pos.x, cy - world.player.pos.y);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = { x: cx, y: cy };
    }
  }

  for (const egg of world.looseEggs) {
    if (egg.collected) continue;
    const d = Math.hypot(egg.pos.x - world.player.pos.x, egg.pos.y - world.player.pos.y);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = egg.pos;
    }
  }

  if (!nearest) return;
  const from = worldToScreen(world.player.pos.x, world.player.pos.y, camX, camY, cw, ch);
  const to = worldToScreen(nearest.x, nearest.y, camX, camY, cw, ch);
  ctx.strokeStyle = 'rgba(255,215,0,0.6)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawSmoke(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  if (world.player.smokeTimer <= 0) return;
  drawCircle(ctx, world.player.pos.x, world.player.pos.y, 6, camX, camY, cw, ch, 'rgba(128,128,128,0.3)');
}

export function drawSpeechBubbles(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  const positions = {
    rory: world.rory.pos,
    ben: world.ben.pos,
    matt: world.matt.pos,
    tommy: world.player.pos,
  };

  let offset = 0;
  for (const bubble of world.speechBubbles) {
    const pos = positions[bubble.speaker];
    const { x, y } = worldToScreen(pos.x, pos.y - 2 - offset, camX, camY, cw, ch);
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    const w = Math.min(200, bubble.text.length * 6 + 16);
    ctx.fillRect(x - w / 2, y - 20, w, 22);
    ctx.fillStyle = '#fff';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(bubble.text, x, y - 5);
    offset += 1.5;
  }
}

export function drawVisionCone(ctx: CanvasRenderingContext2D, world: World, camX: number, camY: number, cw: number, ch: number): void {
  if (world.rory.state !== 'pursuit' && world.rory.state !== 'patrol') return;
  const { x, y } = worldToScreen(world.rory.pos.x, world.rory.pos.y, camX, camY, cw, ch);
  const range = 18 * 10;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(world.rory.facing);
  ctx.fillStyle = 'rgba(255,100,0,0.08)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, range, -Math.PI * 0.375, Math.PI * 0.375);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
