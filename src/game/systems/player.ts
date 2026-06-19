import {
  BEAN_MAGNET_DURATION,
  BEAN_MAGNET_RANGE,
  BEAN_RESPAWN_TIME,
  BEAN_SUSTENANCE_GAIN,
  BEAN_THERMOS_GAIN,
  DECOY_DURATION,
  DUCK_SPEED_MULTIPLIER,
  EGG_RADAR_DURATION,
  EGGS_TO_WIN,
  ENDGAME_EGG_THRESHOLD,
  FLAT_WHITE_DURATION,
  FLAT_WHITE_SPEED_BOOST,
  FLAT_WHITE_SUSTENANCE,
  GLUE_DURATION,
  LOOT_DESPAWN_MAX,
  LOOT_DESPAWN_MIN,
  PLAYER_MAX_SUSTENANCE,
  PLAYER_RADIUS,
  PLAYER_SPRINT_SPEED,
  PLAYER_WALK_SPEED,
  SIDESTEP_DISTANCE,
  SIDESTEP_DURATION,
  SMOKE_BOMB_DURATION,
  SUSTENANCE_DRAIN_NORMAL,
  SUSTENANCE_DRAIN_SPRINT,
  SUSTENANCE_STARVATION_HP_DRAIN,
} from '../constants';
import { addIntelLog, addSpeechBubble, ENDGAME_CHAOS_LINE } from '../dialogue';
import {
  angleBetween,
  add,
  clamp,
  distance,
  getCollisionRects,
  hungerSpeedMultiplier,
  normalize,
  pointInRect,
  resolveCircleCollisions,
  scale,
  vec2,
} from '../math';
import { getRng } from '../world';
import type { InputState, World } from '../types';

function getPlayerSpeed(world: World): number {
  const { player } = world;
  let speed = player.isSprinting ? PLAYER_SPRINT_SPEED : PLAYER_WALK_SPEED;
  if (player.hasSpeedyShoes) speed *= 1.15;
  if (player.speedBoostTimer > 0) speed *= 1 + player.speedBoostAmount;
  speed *= hungerSpeedMultiplier(player.sustenance);
  if (player.isDucking) speed *= DUCK_SPEED_MULTIPLIER;
  return speed;
}

function applyMovement(world: World, input: InputState, dt: number): void {
  const { player } = world;
  let dir = vec2(0, 0);
  if (input.up) dir.y -= 1;
  if (input.down) dir.y += 1;
  if (input.left) dir.x -= 1;
  if (input.right) dir.x += 1;

  player.isSprinting = input.sprint && player.sustenance > 0;
  player.isDucking = input.duck;

  if (player.sidestepTimer > 0) {
    player.sidestepTimer -= dt;
    const speed = SIDESTEP_DISTANCE / SIDESTEP_DURATION;
    player.vel = scale(player.sidestepDir, speed);
  } else if (dir.x !== 0 || dir.y !== 0) {
    dir = normalize(dir);
    const speed = getPlayerSpeed(world);
    player.vel = scale(dir, speed);
    player.facing = angleBetween(player.pos, add(player.pos, dir));
  } else {
    player.vel = vec2(0, 0);
  }

  if (input.sidestepPressed && player.sidestepTimer <= 0) {
    const perp = vec2(-player.vel.y || -Math.sin(player.facing), player.vel.x || Math.cos(player.facing));
    player.sidestepDir = normalize(perp);
    player.sidestepTimer = SIDESTEP_DURATION;
  }

  const nextPos = add(player.pos, scale(player.vel, dt));
  const obstacles = getCollisionRects(world.map.walls, world.props, world.doors);
  obstacles.push({ x: world.matt.pos.x - 1.2, y: world.matt.pos.y - 1.2, w: 2.4, h: 2.4 });
  obstacles.push({ x: world.rory.pos.x - 1.3, y: world.rory.pos.y - 1.3, w: 2.6, h: 2.6 });
  player.pos = resolveCircleCollisions(nextPos, PLAYER_RADIUS, obstacles);
}

function applySustenanceDrain(world: World, dt: number): void {
  const { player } = world;
  player.inBenZone = world.map.safeZones.some((z) => pointInRect(player.pos, z));

  if (player.inBenZone) return;

  const drain = player.isSprinting ? SUSTENANCE_DRAIN_SPRINT : SUSTENANCE_DRAIN_NORMAL;
  player.sustenance = clamp(player.sustenance - drain * dt, 0, PLAYER_MAX_SUSTENANCE);

  if (player.sustenance <= 0) {
    player.hp = clamp(player.hp - SUSTENANCE_STARVATION_HP_DRAIN * dt, 0, 100);
  }
}

function updateTimers(world: World, dt: number): void {
  const { player } = world;
  if (player.speedBoostTimer > 0) player.speedBoostTimer -= dt;
  if (player.beanMagnetTimer > 0) player.beanMagnetTimer -= dt;
  if (player.eggRadarTimer > 0) player.eggRadarTimer -= dt;
  if (player.smokeTimer > 0) player.smokeTimer -= dt;
}

function collectNearbyBeans(world: World): void {
  const { player } = world;
  const range = player.beanMagnetTimer > 0 ? BEAN_MAGNET_RANGE : 1.5;

  for (const bean of world.beans) {
    if (!bean.available) continue;
    if (distance(player.pos, bean.pos) <= range) {
      bean.available = false;
      bean.respawnTimer = BEAN_RESPAWN_TIME;
      player.sustenance = clamp(player.sustenance + BEAN_SUSTENANCE_GAIN, 0, PLAYER_MAX_SUSTENANCE);
    }
  }
}

function respawnBeans(world: World, dt: number): void {
  for (const bean of world.beans) {
    if (bean.available) continue;
    bean.respawnTimer -= dt;
    if (bean.respawnTimer <= 0) bean.available = true;
  }
}

function interactWithProps(world: World, input: InputState): void {
  if (!input.interactPressed) return;
  const { player } = world;

  for (const prop of world.props) {
    const cx = prop.bounds.x + prop.bounds.w / 2;
    const cy = prop.bounds.y + prop.bounds.h / 2;
    if (distance(player.pos, vec2(cx, cy)) > 2.5) continue;

    if (prop.hasEgg && !prop.eggCollected) {
      prop.eggCollected = true;
      prop.searched = true;
      collectEgg(world);
      return;
    }

    if (!prop.searched) {
      prop.searched = true;
      world.prompt = `Searched ${prop.type} — nothing here.`;
      return;
    }
  }

  for (const egg of world.looseEggs) {
    if (egg.collected) continue;
    if (distance(player.pos, egg.pos) <= 2) {
      egg.collected = true;
      collectEgg(world);
      return;
    }
  }

  for (const loot of world.loot) {
    if (distance(player.pos, loot.pos) <= 2) {
      pickUpLoot(world, loot.id);
      return;
    }
  }

  if (player.inBenZone && distance(player.pos, world.ben.pos) <= 3) {
    world.shopOpen = !world.shopOpen;
    world.prompt = world.shopOpen ? "Ben's shop open." : 'Left the shop.';
    return;
  }

  if (player.smokeCount > 0) {
    player.smokeCount--;
    useSmokeBomb(world);
    return;
  }

  if (player.decoyCount > 0) {
    player.decoyCount--;
    placeDecoy(world, false);
    return;
  }

  if (player.fakeEggCount > 0) {
    player.fakeEggCount--;
    placeDecoy(world, true);
    return;
  }
}

function collectEgg(world: World): void {
  world.player.eggsCollected++;
  world.prompt = `Golden egg! ${world.player.eggsCollected}/${EGGS_TO_WIN}`;

  if (world.player.eggsCollected >= EGGS_TO_WIN) {
    world.winEscapeTimer = 5;
    world.phase = 'won';
  } else if (world.player.eggsCollected >= ENDGAME_EGG_THRESHOLD) {
    world.rory.endgameChaos = true;
    addSpeechBubble(world.speechBubbles, 'rory', ENDGAME_CHAOS_LINE, 5);
  }
}

function pickUpLoot(world: World, lootId: string): void {
  const idx = world.loot.findIndex((l) => l.id === lootId);
  if (idx < 0) return;
  const loot = world.loot[idx];
  if (world.player.inventory.length >= world.player.inventorySlots) {
    world.prompt = 'Inventory full!';
    return;
  }
  world.player.inventory.push({ kind: 'loot', lootType: loot.lootType, id: loot.id });
  world.loot.splice(idx, 1);
  world.prompt = `Picked up ${loot.lootType}.`;
}

function useTools(world: World, input: InputState): void {
  const { player } = world;

  if (input.radarPressed && player.eggRadarCount > 0) {
    player.eggRadarCount--;
    player.eggRadarTimer = EGG_RADAR_DURATION;
    world.prompt = 'Egg radar active!';
  }

  if (input.gluePressed && player.glueCount > 0) {
    player.glueCount--;
    world.glueTraps.push({
      id: `glue_${Date.now()}`,
      pos: { ...player.pos },
      active: true,
      timer: GLUE_DURATION,
    });
    world.prompt = 'Glue placed.';
  }

  if (input.beanMagnetPressed && player.beanMagnetCount > 0) {
    player.beanMagnetCount--;
    player.beanMagnetTimer = BEAN_MAGNET_DURATION;
    world.prompt = 'Bean magnet active!';
  }

  if (input.shieldPressed && player.shieldCount > 0 && !player.shieldActive) {
    player.shieldCount--;
    player.shieldActive = true;
    world.prompt = 'Shield ready!';
  }

  if (input.interactPressed && player.thermosCount > 0) {
    player.thermosCount--;
    player.sustenance = clamp(player.sustenance + BEAN_THERMOS_GAIN, 0, PLAYER_MAX_SUSTENANCE);
    world.prompt = 'Bean thermos — warmth returns.';
  }
}

function updateGlueTraps(world: World, dt: number): void {
  for (const trap of world.glueTraps) {
    trap.timer -= dt;
    if (trap.timer <= 0) trap.active = false;
    if (distance(world.rory.pos, trap.pos) < 1.5 && trap.active) {
      world.rory.glueSlowTimer = Math.max(world.rory.glueSlowTimer, 2);
      trap.active = false;
    }
  }
  world.glueTraps = world.glueTraps.filter((t) => t.active);
}

function updateLootDespawn(world: World, dt: number): void {
  for (const loot of world.loot) {
    loot.despawnTimer -= dt;
  }
  world.loot = world.loot.filter((l) => l.despawnTimer > 0);
}

function spawnPeriodicLoot(world: World): void {
  const rng = getRng(world);
  if (rng() > 0.002) return;
  const rooms = world.map.rooms;
  const room = rooms[Math.floor(rng() * rooms.length)];
  world.loot.push({
    id: `loot_dyn_${Date.now()}`,
    lootType: ['shoes', 'chocolate', 'hat', 'mug'][Math.floor(rng() * 4)] as import('../types').LootType,
    pos: {
      x: room.bounds.x + 2 + rng() * (room.bounds.w - 4),
      y: room.bounds.y + 2 + rng() * (room.bounds.h - 4),
    },
    roomId: room.id,
    despawnTimer: LOOT_DESPAWN_MIN + rng() * (LOOT_DESPAWN_MAX - LOOT_DESPAWN_MIN),
  });
}

function checkDeath(world: World): void {
  if (world.player.hp <= 0) {
    world.phase = 'lost';
    world.loseReason = world.player.sustenance <= 0 ? 'Starved to death.' : 'Defeated by steel eggs.';
  }
}

export function giveFlatWhite(world: World): void {
  const { player } = world;
  player.sustenance = clamp(player.sustenance + FLAT_WHITE_SUSTENANCE, 0, PLAYER_MAX_SUSTENANCE);
  player.speedBoostTimer = FLAT_WHITE_DURATION;
  player.speedBoostAmount = FLAT_WHITE_SPEED_BOOST;
  addIntelLog(world.intelLog, 'Flat White: +40 sustenance, +10% speed for 20s');
}

export function useSmokeBomb(world: World): void {
  world.player.smokeTimer = SMOKE_BOMB_DURATION;
  world.prompt = 'Smoke bomb — Rory loses sight!';
}

export function placeDecoy(world: World, isGolden: boolean): void {
  world.decoys.push({
    id: `decoy_${Date.now()}`,
    pos: { ...world.player.pos },
    timer: DECOY_DURATION,
    isGolden,
  });
  world.rory.distractedBy = `decoy_${Date.now()}`;
  world.rory.distractTimer = DECOY_DURATION;
}

export function updatePlayer(world: World, input: InputState, dt: number): void {
  if (world.phase !== 'playing') return;

  applyMovement(world, input, dt);
  applySustenanceDrain(world, dt);
  updateTimers(world, dt);
  collectNearbyBeans(world);
  respawnBeans(world, dt);
  interactWithProps(world, input);
  useTools(world, input);
  updateGlueTraps(world, dt);
  updateLootDespawn(world, dt);
  spawnPeriodicLoot(world);
  checkDeath(world);
}

export { collectEgg };
