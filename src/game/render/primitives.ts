import { UNIT_SCALE } from '../constants';
import type { Rect } from '../types';

export function worldToScreen(
  wx: number,
  wy: number,
  cameraX: number,
  cameraY: number,
  canvasW: number,
  canvasH: number,
): { x: number; y: number } {
  const sx = (wx - cameraX) * UNIT_SCALE + canvasW / 2;
  const sy = (wy - cameraY) * UNIT_SCALE + canvasH / 2;
  return { x: sx, y: sy };
}

export function drawRect(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  cameraX: number,
  cameraY: number,
  canvasW: number,
  canvasH: number,
  fill: string,
  stroke?: string,
): void {
  const tl = worldToScreen(rect.x, rect.y, cameraX, cameraY, canvasW, canvasH);
  const w = rect.w * UNIT_SCALE;
  const h = rect.h * UNIT_SCALE;
  ctx.fillStyle = fill;
  ctx.fillRect(tl.x, tl.y, w, h);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(tl.x, tl.y, w, h);
  }
}

export function drawCircle(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  radius: number,
  cameraX: number,
  cameraY: number,
  canvasW: number,
  canvasH: number,
  fill: string,
): void {
  const { x, y } = worldToScreen(wx, wy, cameraX, cameraY, canvasW, canvasH);
  ctx.beginPath();
  ctx.arc(x, y, radius * UNIT_SCALE, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawLabel(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  text: string,
  cameraX: number,
  cameraY: number,
  canvasW: number,
  canvasH: number,
  color = '#fff',
): void {
  const { x, y } = worldToScreen(wx, wy, cameraX, cameraY, canvasW, canvasH);
  ctx.fillStyle = color;
  ctx.font = '10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
}
