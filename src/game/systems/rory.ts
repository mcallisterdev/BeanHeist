import {
  RORY_COMBAT_RANGE,
  RORY_RADIUS,
  RORY_SIGHT_LOSS_TIME,
  RORY_VISION_ANGLE,
  RORY_VISION_RANGE,
} from '../constants';
import { addSpeechBubble, pickRandomLine, RORY_DIALOGUE } from '../dialogue';
import {
  angleBetween,
  canSeeTarget,
  distance,
  findRoomAt,
  getCollisionRects,
  getVisionBlockers,
  len,
  normalize,
  pointInRect,
  resolveCircleMovement,
  rorySpeed,
  scale,
  sub,
  vec2,
} from '../math';
import { PATROL_WAYPOINTS } from '../map';
import { getRng } from '../world';
import type { RoomId, World } from '../types';

function isInBenZone(pos: { x: number; y: number }, world: World): boolean {
  return world.map.safeZones.some((z) => pointInRect(pos, z));
}

function getRorySpeed(world: World): number {
  let speed = rorySpeed(world.player.eggsCollected);
  if (world.rory.glueSlowTimer > 0) speed *= 0.5;
  if (world.rory.endgameChaos) speed *= 1.2;
  return speed;
}

function getRoryObstacles(world: World) {
  const obstacles = getCollisionRects(world.map.walls, world.props, world.doors);
  obstacles.push({ x: world.matt.pos.x - 1.2, y: world.matt.pos.y - 1.2, w: 2.4, h: 2.4 });
  obstacles.push({ x: world.player.pos.x - 1.2, y: world.player.pos.y - 1.2, w: 2.4, h: 2.4 });
  for (const zone of world.map.safeZones) obstacles.push(zone);
  return obstacles;
}

function pickPatrolTarget(world: World): void {
  const rng = getRng(world);
  const currentRoom = (findRoomAt(world.rory.pos, world.map.rooms) as RoomId | null) ?? 'hall';
  const rooms = Object.keys(PATROL_WAYPOINTS) as RoomId[];
  const room = rng() < 0.8 ? currentRoom : rooms[Math.floor(rng() * rooms.length)];
  const waypoints = PATROL_WAYPOINTS[room];
  world.rory.patrolTarget = { ...waypoints[Math.floor(rng() * waypoints.length)] };
  world.rory.stuckTimer = 0;
}

function recoverFromStuck(world: World): void {
  const { rory } = world;
  rory.stuckTimer = 0;

  if (rory.state === 'patrol' || rory.state === 'suspicious') {
    pickPatrolTarget(world);
    return;
  }

  if (rory.state !== 'pursuit') return;

  const rng = getRng(world);
  const toPlayer = sub(world.player.pos, rory.pos);
  const perp = normalize(vec2(-toPlayer.y, toPlayer.x));
  if (rng() < 0.5) {
    rory.vel = scale(perp, -getRorySpeed(world));
  } else {
    rory.vel = scale(perp, getRorySpeed(world));
  }
}

function trackStuck(world: World, dt: number, prevPos: { x: number; y: number }): void {
  const { rory } = world;
  const moved = distance(prevPos, rory.pos);
  const tryingToMove = len(rory.vel) > 0.05;

  if (tryingToMove && moved < 0.008) {
    rory.stuckTimer += dt;
  } else if (moved > 0.02) {
    rory.stuckTimer = 0;
  }

  if (rory.stuckTimer >= 1) recoverFromStuck(world);
}

function moveRory(world: World, dt: number): void {
  const { rory } = world;
  if (isInBenZone(rory.pos, world)) {
    rory.vel = vec2(0, 0);
    return;
  }

  const prevPos = { ...rory.pos };
  rory.pos = resolveCircleMovement(rory.pos, rory.vel, dt, RORY_RADIUS, getRoryObstacles(world));
  trackStuck(world, dt, prevPos);
  if (rory.glueSlowTimer > 0) rory.glueSlowTimer -= dt;
}

function updatePatrol(world: World, dt: number): void {
  const { rory } = world;
  const rng = getRng(world);

  if (rory.patrolWaitTimer > 0) {
    rory.patrolWaitTimer -= dt;
    rory.vel = vec2(0, 0);
    return;
  }

  if (distance(rory.pos, rory.patrolTarget) < 1) {
    pickPatrolTarget(world);
    rory.patrolWaitTimer = 1 + rng() * 2;
    if (rng() < 0.01) {
      addSpeechBubble(world.speechBubbles, 'rory', pickRandomLine(RORY_DIALOGUE.patrol, rng));
    }
    return;
  }

  const dir = normalize(sub(rory.patrolTarget, rory.pos));
  rory.vel = scale(dir, 1.8);
  rory.facing = angleBetween(rory.pos, rory.patrolTarget);
  moveRory(world, dt);
}

function canRorySeePlayer(world: World): boolean {
  const { rory, player } = world;
  if (player.inBenZone || player.cloakActive || player.smokeTimer > 0) return false;
  const blockers = getVisionBlockers(world.map.walls, world.props, world.doors);
  return canSeeTarget(rory.pos, rory.facing, player.pos, RORY_VISION_RANGE, RORY_VISION_ANGLE, blockers);
}

function updateVision(world: World, dt: number): void {
  const { rory } = world;
  const rng = getRng(world);

  if (rory.distractTimer > 0) {
    rory.distractTimer -= dt;
    if (rory.distractTimer <= 0) rory.distractedBy = null;
    return;
  }

  if (canRorySeePlayer(world)) {
    rory.sightLossTimer = RORY_SIGHT_LOSS_TIME;
    if (rory.state === 'patrol' || rory.state === 'suspicious') {
      rory.state = 'pursuit';
      addSpeechBubble(world.speechBubbles, 'rory', pickRandomLine(RORY_DIALOGUE.pursuit, rng));
    }
  } else if (rory.state === 'pursuit') {
    rory.sightLossTimer -= dt;
    if (rory.sightLossTimer <= 0) rory.state = 'patrol';
  }

  if (distance(rory.pos, world.matt.pos) < 3 && rng() < 0.005) {
    addSpeechBubble(world.speechBubbles, 'rory', pickRandomLine(RORY_DIALOGUE.againstMatt, rng));
  }
}

function updatePursuit(world: World, dt: number): void {
  const { rory, player } = world;
  const dir = normalize(sub(player.pos, rory.pos));
  rory.vel = scale(dir, getRorySpeed(world));
  rory.facing = angleBetween(rory.pos, player.pos);
  moveRory(world, dt);

  if (distance(rory.pos, player.pos) <= RORY_COMBAT_RANGE) {
    rory.state = 'combat';
    addSpeechBubble(world.speechBubbles, 'rory', pickRandomLine(RORY_DIALOGUE.combat, getRng(world)));
  }
}

function updateCombatState(world: World): void {
  const { rory, player } = world;
  if (distance(rory.pos, player.pos) > RORY_COMBAT_RANGE * 1.5) {
    rory.state = canRorySeePlayer(world) ? 'pursuit' : 'patrol';
    return;
  }
  rory.facing = angleBetween(rory.pos, player.pos);
  rory.vel = vec2(0, 0);
  if (player.inBenZone) rory.state = 'patrol';
}

function updateDistraction(world: World, dt: number): void {
  const { rory } = world;
  const decoy = world.decoys.find((d) => d.id === rory.distractedBy);
  if (!decoy) return;

  decoy.timer -= dt;
  const dir = normalize(sub(decoy.pos, rory.pos));
  rory.vel = scale(dir, getRorySpeed(world) * 0.8);
  rory.facing = angleBetween(rory.pos, decoy.pos);
  moveRory(world, dt);

  if (decoy.timer <= 0) {
    rory.distractedBy = null;
    world.decoys = world.decoys.filter((d) => d.id !== decoy.id);
  }
}

export function updateRory(world: World, dt: number): void {
  if (world.phase !== 'playing' || isInBenZone(world.rory.pos, world)) {
    if (isInBenZone(world.rory.pos, world)) world.rory.state = 'patrol';
    return;
  }

  updateVision(world, dt);
  if (world.rory.distractedBy) {
    updateDistraction(world, dt);
    return;
  }

  switch (world.rory.state) {
    case 'patrol':
    case 'suspicious':
      updatePatrol(world, dt);
      break;
    case 'pursuit':
      updatePursuit(world, dt);
      break;
    case 'combat':
      updateCombatState(world);
      break;
  }
}
