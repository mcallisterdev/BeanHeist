import { FIXED_DT } from './constants';
import { updateCombat } from './systems/combat';
import { updateEconomy } from './systems/economy';
import { clearPressedFlags } from './systems/input';
import { updateMatt } from './systems/matt';
import { updatePlayer } from './systems/player';
import { updateRory } from './systems/rory';
import type { InputState, World } from './types';

export function updateWorld(world: World, input: InputState, dt: number): void {
  if (world.phase !== 'playing') return;

  world.elapsed += dt;

  updatePlayer(world, input, dt);
  updateRory(world, dt);
  updateCombat(world, input, dt);
  updateMatt(world, input, dt);
  updateEconomy(world);

  for (const bubble of world.speechBubbles) bubble.timer -= dt;
  world.speechBubbles = world.speechBubbles.filter((b) => b.timer > 0);

  for (const entry of world.intelLog) entry.timer -= dt;
  world.intelLog = world.intelLog.filter((e) => e.timer > 0);

  if (world.winEscapeTimer > 0) {
    world.winEscapeTimer -= dt;
  }

  clearPressedFlags(input);
}

export function runFixedUpdate(world: World, input: InputState, accumulator: number): number {
  let acc = accumulator;
  while (acc >= FIXED_DT) {
    updateWorld(world, input, FIXED_DT);
    acc -= FIXED_DT;
  }
  return acc;
}
