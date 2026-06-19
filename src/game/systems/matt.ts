import {
  EGG_RELOCATION_TIME,
  MATT_DOOR_LOCK_MAX,
  MATT_DOOR_LOCK_MIN,
  MATT_RADIUS,
  MATT_SPEED,
  MATT_TALK_RANGE,
  RORY_DOOR_BREAK_TIME,
  TOMMY_BARGE_HP_COST,
  TOMMY_BARGE_SUSTENANCE_COST,
  TOMMY_BARGE_TIME,
} from '../constants';
import {
  addIntelLog,
  addSpeechBubble,
  MATT_DIALOGUE,
  MATT_GOSSIP,
  MATT_RARE_HINTS,
  pickRandomLine,
  RORY_DOOR_BREAK,
  TOMMY_TO_MATT,
} from '../dialogue';
import {
  angleBetween,
  distance,
  getCollisionRects,
  normalize,
  pointInRect,
  randomRange,
  resolveCircleCollisions,
  scale,
  sub,
  vec2,
} from '../math';
import { PATROL_WAYPOINTS } from '../map';
import { getRng } from '../world';
import { giveFlatWhite } from './player';
import type { InputState, Prop, World } from '../types';

const MATT_BEDROOM_DOOR = 'door_matt_bedroom';

type PropWithTimer = Prop & { _relocTimer?: number };

function moveMatt(world: World, dt: number): void {
  const { matt } = world;
  const nextPos = { x: matt.pos.x + matt.vel.x * dt, y: matt.pos.y + matt.vel.y * dt };
  const obstacles = getCollisionRects(world.map.walls, world.props, world.doors);
  obstacles.push({ x: world.player.pos.x - 1.2, y: world.player.pos.y - 1.2, w: 2.4, h: 2.4 });
  obstacles.push({ x: world.rory.pos.x - 1.3, y: world.rory.pos.y - 1.3, w: 2.6, h: 2.6 });
  matt.pos = resolveCircleCollisions(nextPos, MATT_RADIUS, obstacles);
}

function updateMattWander(world: World, dt: number): void {
  const { matt } = world;
  const rng = getRng(world);

  if (matt.patrolWaitTimer > 0) {
    matt.patrolWaitTimer -= dt;
    matt.vel = vec2(0, 0);
    return;
  }

  if (distance(matt.pos, matt.patrolTarget) < 1) {
    const waypoints = [...PATROL_WAYPOINTS.mattsBedroom, ...PATROL_WAYPOINTS.hall];
    matt.patrolTarget = { ...waypoints[Math.floor(rng() * waypoints.length)] };
    matt.patrolWaitTimer = 2 + rng() * 4;
    return;
  }

  const dir = normalize(sub(matt.patrolTarget, matt.pos));
  matt.vel = scale(dir, MATT_SPEED);
  matt.facing = angleBetween(matt.pos, matt.patrolTarget);
  moveMatt(world, dt);
}

function updateMattBedroomDoor(world: World, dt: number): void {
  const door = world.doors.find((d) => d.id === MATT_BEDROOM_DOOR);
  if (!door) return;

  const bedroom = world.map.rooms.find((r) => r.id === 'mattsBedroom')!;
  const mattInBedroom = pointInRect(world.matt.pos, bedroom.bounds);

  if (!mattInBedroom && door.state === 'open') {
    door.state = 'locked';
    door.lockTimer = randomRange(getRng(world), MATT_DOOR_LOCK_MIN, MATT_DOOR_LOCK_MAX);
  }

  if (door.state === 'locked') {
    door.lockTimer -= dt;
    if (door.lockTimer <= 0) door.state = 'open';
  }
}

function talkToMatt(world: World, input: InputState): void {
  if (!input.talkPressed) return;
  if (distance(world.player.pos, world.matt.pos) > MATT_TALK_RANGE) return;

  const rng = getRng(world);
  const roll = rng();

  addSpeechBubble(world.speechBubbles, 'tommy', pickRandomLine(TOMMY_TO_MATT, rng));
  addSpeechBubble(world.speechBubbles, 'matt', pickRandomLine(MATT_DIALOGUE, rng));

  if (roll < 0.03) {
    giveFlatWhite(world);
    addSpeechBubble(world.speechBubbles, 'matt', 'Thought you looked tired.');
  } else if (roll < 0.13) {
    const hint = pickRandomLine(MATT_RARE_HINTS, rng);
    addIntelLog(world.intelLog, hint);
    addSpeechBubble(world.speechBubbles, 'matt', hint);
  } else if (roll < 0.33) {
    const gossip = pickRandomLine(MATT_GOSSIP, rng);
    addIntelLog(world.intelLog, gossip);
    addSpeechBubble(world.speechBubbles, 'matt', gossip);
  }
}

function updateAntiFrustration(world: World, input: InputState, dt: number): void {
  const rng = getRng(world);
  const mattDoor = world.doors.find((d) => d.id === MATT_BEDROOM_DOOR);

  for (const door of world.doors) {
    const roryTrapped =
      pointInRect(world.rory.pos, door.bounds) &&
      (door.state === 'locked' || door.state === 'closing');
    const tommyTrapped =
      pointInRect(world.player.pos, door.bounds) &&
      distance(world.player.pos, world.rory.pos) < 6;

    if (roryTrapped) {
      door.roryTrappedTimer += dt;
      if (door.roryTrappedTimer >= RORY_DOOR_BREAK_TIME) {
        door.state = 'open';
        door.roryTrappedTimer = 0;
        addSpeechBubble(world.speechBubbles, 'rory', pickRandomLine(RORY_DOOR_BREAK, rng));
      }
    } else {
      door.roryTrappedTimer = 0;
    }

    if (tommyTrapped && door.state !== 'open') {
      door.tommyTrappedTimer += dt;
      world.prompt = door.tommyTrappedTimer >= TOMMY_BARGE_TIME ? 'PRESS E TO BARGE DOOR' : world.prompt;
      if (door.tommyTrappedTimer >= TOMMY_BARGE_TIME && input.interactPressed) {
        door.state = 'open';
        door.tommyTrappedTimer = 0;
        world.player.sustenance -= TOMMY_BARGE_SUSTENANCE_COST;
        world.player.hp -= TOMMY_BARGE_HP_COST;
        world.prompt = 'Barged through the door!';
      }
    } else {
      door.tommyTrappedTimer = 0;
    }
  }

  if (mattDoor?.state === 'locked') {
    for (const prop of world.props as PropWithTimer[]) {
      if (prop.roomId !== 'mattsBedroom' || !prop.hasEgg || prop.eggCollected) continue;
      prop._relocTimer = (prop._relocTimer ?? 0) + dt;
      if (prop._relocTimer >= EGG_RELOCATION_TIME) {
        prop.hasEgg = false;
        prop.eggCollected = true;
        const fallback = world.props.find((p) => p.roomId === 'hall' && !p.hasEgg);
        if (fallback) {
          fallback.hasEgg = true;
          fallback.eggCollected = false;
        }
        addIntelLog(world.intelLog, "An egg relocated from Matt's room.");
      }
    }
  }
}

export function updateMatt(world: World, input: InputState, dt: number): void {
  if (world.phase !== 'playing') return;
  updateMattWander(world, dt);
  updateMattBedroomDoor(world, dt);
  talkToMatt(world, input);
  updateAntiFrustration(world, input, dt);
}
