import { UNIT_SCALE } from '../constants';
import { worldToScreen } from './primitives';

function drawCharacterBody(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: number,
  bodyColor: string,
  headColor: string,
  radius: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(facing);
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, 0, radius, radius * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = headColor;
  ctx.beginPath();
  ctx.arc(radius * 0.5, 0, radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTommy(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  facing: number,
  camX: number,
  camY: number,
  cw: number,
  ch: number,
  ducking: boolean,
): void {
  const { x, y } = worldToScreen(wx, wy, camX, camY, cw, ch);
  const r = (ducking ? 0.9 : 1.2) * UNIT_SCALE;
  drawCharacterBody(ctx, x, y, facing, '#4a5568', '#d4a574', r);
  ctx.fillStyle = '#2d3748';
  ctx.fillRect(x - r * 0.4, y - r * 0.2, r * 0.8, r * 0.5);
}

export function drawRory(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  facing: number,
  camX: number,
  camY: number,
  cw: number,
  ch: number,
): void {
  const { x, y } = worldToScreen(wx, wy, camX, camY, cw, ch);
  const r = 1.3 * UNIT_SCALE;
  drawCharacterBody(ctx, x, y, facing, '#e67e22', '#f5cba7', r);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 4, y - 6, 8, 4);
  ctx.fillStyle = '#4a3728';
  ctx.fillRect(x - 5, y + 2, 10, 2);
}

export function drawBen(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  facing: number,
  camX: number,
  camY: number,
  cw: number,
  ch: number,
): void {
  const { x, y } = worldToScreen(wx, wy, camX, camY, cw, ch);
  const r = 1.2 * UNIT_SCALE;
  drawCharacterBody(ctx, x, y, facing, '#5d6d7e', '#c9a66b', r);
  ctx.fillStyle = '#2c1810';
  ctx.fillRect(x - 6, y + 1, 12, 3);
}

export function drawMatt(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  facing: number,
  camX: number,
  camY: number,
  cw: number,
  ch: number,
): void {
  const { x, y } = worldToScreen(wx, wy, camX, camY, cw, ch);
  const r = 1.35 * UNIT_SCALE;
  drawCharacterBody(ctx, x, y, facing, '#3498db', '#e8c4a0', r);
  ctx.strokeStyle = '#555';
  ctx.beginPath();
  ctx.arc(x - 3, y - 4, 3, 0, Math.PI * 2);
  ctx.arc(x + 3, y - 4, 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#5c4033';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(x + i * 3, y - r * 0.6, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
