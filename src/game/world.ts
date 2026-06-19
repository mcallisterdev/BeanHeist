import {
  BASE_INVENTORY_SLOTS,
  EGGS_TO_WIN,
  PLAYER_MAX_HP,
  PLAYER_MAX_SUSTENANCE,
  SHOP_CATALOG,
  SHOP_MAX_ITEMS,
  SHOP_MIN_ITEMS,
} from './constants';
import { createRng, randomInt, randomRange } from './math';
import { buildMap, LOOT_TYPES } from './map';
import type { LooseEgg, LootDrop, Prop, ShopItemId, World } from './types';

function distributeEggs(props: Prop[], looseEggs: LooseEgg[], rng: () => number): void {
  type Slot = { weight: number; apply: () => void };
  const slots: Slot[] = [];

  for (const p of props) {
    if (p.type === 'chest') slots.push({ weight: 30, apply: () => { p.hasEgg = true; } });
    if (p.type === 'wardrobe') slots.push({ weight: 20, apply: () => { p.hasEgg = true; } });
    if (p.type === 'bookcase') slots.push({ weight: 15, apply: () => { p.hasEgg = true; } });
    if (p.type === 'well') slots.push({ weight: 15, apply: () => { p.hasEgg = true; } });
  }

  for (const egg of looseEggs) {
    slots.push({
      weight: 20,
      apply: () => {
        egg.collected = false;
        (egg as LooseEgg & { _hasEgg: boolean })._hasEgg = true;
      },
    });
  }

  let placed = 0;
  while (placed < EGGS_TO_WIN && slots.length > 0) {
    const total = slots.reduce((s, slot) => s + slot.weight, 0);
    let roll = rng() * total;
    let idx = 0;
    for (let i = 0; i < slots.length; i++) {
      roll -= slots[i].weight;
      if (roll <= 0) {
        idx = i;
        break;
      }
    }
    slots[idx].apply();
    slots.splice(idx, 1);
    placed++;
  }

  // Mark loose eggs that weren't selected as not having eggs (collected = true means gone)
  for (const egg of looseEggs) {
    if (!('_hasEgg' in egg)) egg.collected = true;
    else egg.collected = false;
  }
}

function createLooseEggs(rng: () => number): LooseEgg[] {
  const positions: { x: number; y: number; roomId: import('./types').RoomId }[] = [
    { x: 30, y: 20, roomId: 'hall' },
    { x: 35, y: 28, roomId: 'hall' },
    { x: 38, y: 22, roomId: 'hall' },
    { x: 14, y: 24, roomId: 'study' },
    { x: 10, y: 20, roomId: 'study' },
    { x: 70, y: 20, roomId: 'courtyard' },
    { x: 68, y: 26, roomId: 'courtyard' },
    { x: 54, y: 14, roomId: 'bedroom' },
    { x: 12, y: 10, roomId: 'library' },
    { x: 52, y: 26, roomId: 'kitchen' },
    { x: 66, y: 8, roomId: 'storage' },
    { x: 80, y: 16, roomId: 'well' },
    { x: 32, y: 42, roomId: 'mattsBedroom' },
  ];
  return positions.map((p, i) => ({
    id: `loose_egg_${i}`,
    pos: { x: p.x + randomRange(rng, -0.5, 0.5), y: p.y + randomRange(rng, -0.5, 0.5) },
    roomId: p.roomId,
    collected: true,
  }));
}

function rollShopItems(rng: () => number): ShopItemId[] {
  const all = Object.keys(SHOP_CATALOG) as ShopItemId[];
  const count = randomInt(rng, SHOP_MIN_ITEMS, SHOP_MAX_ITEMS);
  const shuffled = [...all].sort(() => rng() - 0.5);
  return shuffled.slice(0, count);
}

function spawnInitialLoot(rng: () => number): LootDrop[] {
  const loot: LootDrop[] = [];
  const positions = [
    { x: 11, y: 12, roomId: 'library' as const },
    { x: 54, y: 24, roomId: 'kitchen' as const },
    { x: 67, y: 12, roomId: 'storage' as const },
    { x: 33, y: 42, roomId: 'mattsBedroom' as const },
  ];
  for (let i = 0; i < positions.length; i++) {
    const p = positions[i];
    loot.push({
      id: `loot_${i}`,
      lootType: LOOT_TYPES[randomInt(rng, 0, LOOT_TYPES.length - 1)],
      pos: { x: p.x, y: p.y },
      roomId: p.roomId,
      despawnTimer: randomRange(rng, 90, 180),
    });
  }
  return loot;
}

export function createWorld(seed?: number): World {
  const rngSeed = seed ?? Date.now();
  const rng = createRng(rngSeed);
  const { map, props, doors, beans, spawnPoints } = buildMap();
  const looseEggs = createLooseEggs(rng);

  const propsCopy = props.map((p) => ({ ...p, bounds: { ...p.bounds } }));
  distributeEggs(propsCopy, looseEggs, rng);

  return {
    phase: 'menu',
    elapsed: 0,
    rngSeed,
    player: {
      pos: { ...spawnPoints.player },
      vel: { x: 0, y: 0 },
      facing: 0,
      hp: PLAYER_MAX_HP,
      sustenance: PLAYER_MAX_SUSTENANCE,
      eggsCollected: 0,
      isSprinting: false,
      isDucking: false,
      sidestepTimer: 0,
      sidestepDir: { x: 0, y: 0 },
      inBenZone: false,
      hasShield: false,
      shieldActive: false,
      hasHelmet: false,
      hasSpeedyShoes: false,
      hasInvisibilityCloak: false,
      cloakActive: false,
      speedBoostTimer: 0,
      speedBoostAmount: 0,
      beanMagnetTimer: 0,
      eggRadarTimer: 0,
      smokeTimer: 0,
      coins: 0,
      inventorySlots: BASE_INVENTORY_SLOTS,
      inventory: [],
      glueCount: 0,
      beanMagnetCount: 0,
      smokeCount: 0,
      eggRadarCount: 0,
      decoyCount: 0,
      shieldCount: 0,
      fakeEggCount: 0,
      thermosCount: 0,
    },
    rory: {
      pos: { ...spawnPoints.rory },
      vel: { x: 0, y: 0 },
      facing: 0,
      state: 'patrol',
      patrolTarget: { x: 35, y: 22 },
      patrolWaitTimer: 0,
      sightLossTimer: 0,
      combatCooldown: 0,
      throwPattern: 'single',
      throwCount: 0,
      glueSlowTimer: 0,
      distractedBy: null,
      distractTimer: 0,
      endgameChaos: false,
      stuckTimer: 0,
    },
    matt: {
      pos: { ...spawnPoints.matt },
      vel: { x: 0, y: 0 },
      facing: 0,
      patrolTarget: { x: 30, y: 40 },
      patrolWaitTimer: 0,
      inBedroom: true,
      bedroomTimer: 0,
    },
    ben: {
      pos: { ...spawnPoints.ben },
      facing: Math.PI,
    },
    map,
    props: propsCopy,
    doors: doors.map((d) => ({ ...d, bounds: { ...d.bounds } })),
    beans: beans.map((b) => ({ ...b, pos: { ...b.pos } })),
    loot: spawnInitialLoot(rng),
    looseEggs,
    glueTraps: [],
    decoys: [],
    projectiles: [],
    shopItems: rollShopItems(rng),
    shopOpen: false,
    speechBubbles: [],
    intelLog: [],
    prompt: '',
    loseReason: '',
    winEscapeTimer: 0,
  };
}

export function startGame(world: World): void {
  const fresh = createWorld(world.rngSeed);
  Object.assign(world, fresh);
  world.phase = 'playing';
}

export function getRng(world: World): () => number {
  return createRng(world.rngSeed + Math.floor(world.elapsed * 1000));
}
