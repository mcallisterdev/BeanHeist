import {
  CATCH_WINDOW,
  HELMET_DAMAGE_REDUCTION,
  STEEL_EGG_CHANCE,
  STEEL_EGG_DAMAGE,
} from '../constants';
import { addSpeechBubble, pickRandomLine, RORY_DIALOGUE } from '../dialogue';
import { distance, normalize, scale, sub } from '../math';
import { getRng } from '../world';
import { collectEgg } from './player';
import type { InputState, Projectile, World } from '../types';

function throwEgg(world: World, isGolden: boolean, isFake: boolean): void {
  const { rory, player } = world;
  const dir = normalize(sub(player.pos, rory.pos));
  const proj: Projectile = {
    id: `proj_${Date.now()}_${Math.random()}`,
    pos: { ...rory.pos },
    vel: scale(dir, 12),
    isGolden,
    isFake,
    catchable: isGolden,
    catchTimer: isGolden ? CATCH_WINDOW : 0,
    damage: isGolden ? 0 : STEEL_EGG_DAMAGE,
  };
  world.projectiles.push(proj);
}

function executeThrow(world: World): void {
  const rng = getRng(world);
  const isGolden = rng() > STEEL_EGG_CHANCE;
  const { throwPattern } = world.rory;

  if (throwPattern === 'fake') {
    throwEgg(world, false, true);
    return;
  }

  throwEgg(world, isGolden, false);
  if (throwPattern === 'double') throwEgg(world, rng() > STEEL_EGG_CHANCE, false);
  if (isGolden) world.prompt = 'Golden egg incoming! Press C!';
}

function updateProjectiles(world: World, input: InputState, dt: number): void {
  const { player } = world;
  const remaining: Projectile[] = [];

  for (const proj of world.projectiles) {
    proj.pos.x += proj.vel.x * dt;
    proj.pos.y += proj.vel.y * dt;

    if (proj.catchable && proj.catchTimer > 0) {
      proj.catchTimer -= dt;
      if (input.catchEggPressed && distance(player.pos, proj.pos) < 3) {
        collectEgg(world);
        addSpeechBubble(world.speechBubbles, 'rory', pickRandomLine(RORY_DIALOGUE.goldenEggLoss, getRng(world)));
        continue;
      }
      if (proj.catchTimer <= 0) {
        world.prompt = 'Golden egg shattered!';
        continue;
      }
    }

    if (distance(player.pos, proj.pos) < 1.5 && !proj.isFake && !proj.isGolden) {
      let damage = proj.damage;
      if (player.shieldActive) {
        player.shieldActive = false;
        damage = 0;
        world.prompt = 'Shield blocked the egg!';
      } else if (player.hasHelmet) {
        damage *= 1 - HELMET_DAMAGE_REDUCTION;
      }
      player.hp -= damage;
      if (damage > 0) world.prompt = `Hit for ${Math.round(damage)} HP!`;
      continue;
    }

    if (proj.pos.x >= 0 && proj.pos.x <= 88 && proj.pos.y >= 0 && proj.pos.y <= 48) {
      if (!proj.catchable || proj.catchTimer > 0) remaining.push(proj);
    }
  }

  world.projectiles = remaining;
}

export function updateCombat(world: World, input: InputState, dt: number): void {
  if (world.phase !== 'playing') return;

  const { rory } = world;
  if (rory.state === 'combat') {
    rory.combatCooldown -= dt;
    if (rory.combatCooldown <= 0) {
      const rng = getRng(world);
      const roll = rng();
      rory.throwPattern = roll < 0.3 ? 'fake' : roll < 0.6 ? 'double' : 'single';
      executeThrow(world);
      rory.combatCooldown = 1.2 + rng() * 0.8;
    }
  }

  updateProjectiles(world, input, dt);
}
