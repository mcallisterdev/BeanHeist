import type { World } from '../types';
import { drawBen, drawMatt, drawRory, drawTommy } from './drawCharacters';
import {
  drawBeans,
  drawDecoys,
  drawDoors,
  drawGlueTraps,
  drawLoot,
  drawLooseEggs,
  drawProjectiles,
  drawProps,
  drawRadar,
  drawRooms,
  drawSafeZones,
  drawSmoke,
  drawSpeechBubbles,
  drawVisionCone,
  drawWalls,
} from './drawLayers';

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  world: World,
  camX: number,
  camY: number,
  cw: number,
  ch: number,
): void {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, cw, ch);

  drawRooms(ctx, world, camX, camY, cw, ch);
  drawWalls(ctx, world, camX, camY, cw, ch);
  drawSafeZones(ctx, world, camX, camY, cw, ch);
  drawProps(ctx, world, camX, camY, cw, ch);
  drawDoors(ctx, world, camX, camY, cw, ch);
  drawBeans(ctx, world, camX, camY, cw, ch);
  drawLoot(ctx, world, camX, camY, cw, ch);
  drawLooseEggs(ctx, world, camX, camY, cw, ch);
  drawGlueTraps(ctx, world, camX, camY, cw, ch);
  drawDecoys(ctx, world, camX, camY, cw, ch);
  drawProjectiles(ctx, world, camX, camY, cw, ch);
  drawSmoke(ctx, world, camX, camY, cw, ch);
  drawVisionCone(ctx, world, camX, camY, cw, ch);
  drawRadar(ctx, world, camX, camY, cw, ch);

  drawBen(ctx, world.ben.pos.x, world.ben.pos.y, world.ben.facing, camX, camY, cw, ch);
  drawMatt(ctx, world.matt.pos.x, world.matt.pos.y, world.matt.facing, camX, camY, cw, ch);
  drawRory(ctx, world.rory.pos.x, world.rory.pos.y, world.rory.facing, camX, camY, cw, ch);
  drawTommy(
    ctx,
    world.player.pos.x,
    world.player.pos.y,
    world.player.facing,
    camX,
    camY,
    cw,
    ch,
    world.player.isDucking,
  );

  drawSpeechBubbles(ctx, world, camX, camY, cw, ch);
}
