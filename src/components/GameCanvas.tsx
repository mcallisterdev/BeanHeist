import { useEffect, useRef } from 'react';
import { playCollectStinger, playCombatStinger, playHitStinger } from '../audio/procedural';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../game/constants';
import { runFixedUpdate } from '../game/loop';
import { renderWorld } from '../game/render/renderWorld';
import { attachInputListeners, createInputState } from '../game/systems/input';
import type { World } from '../game/types';
import { useGameStore } from '../store/gameStore';

type Props = {
  world: World;
};

export function GameCanvas({ world }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef(createInputState());
  const accumulatorRef = useRef(0);
  const lastCombatRef = useRef(false);
  const lastEggsRef = useRef(0);
  const syncFromWorld = useGameStore((s) => s.syncFromWorld);

  useEffect(() => {
    return attachInputListeners(inputRef.current);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const frameDt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      accumulatorRef.current = runFixedUpdate(world, inputRef.current, accumulatorRef.current + frameDt);

      if (world.rory.state === 'combat' && !lastCombatRef.current) playCombatStinger();
      lastCombatRef.current = world.rory.state === 'combat';

      if (world.player.eggsCollected > lastEggsRef.current) playCollectStinger();
      lastEggsRef.current = world.player.eggsCollected;

      if (world.prompt.includes('Hit for')) playHitStinger();
      if (world.prompt.includes('Golden egg incoming')) {
        /* catch handled separately */
      }

      const camX = world.player.pos.x;
      const camY = world.player.pos.y;
      renderWorld(ctx, world, camX, camY, CANVAS_WIDTH, CANVAS_HEIGHT);
      syncFromWorld(world);

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [world, syncFromWorld]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="game-canvas"
      tabIndex={0}
    />
  );
}
