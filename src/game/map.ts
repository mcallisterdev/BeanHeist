import type { BeanNode, Door, LootType, MapData, Prop, Rect, Room, RoomId } from './types';

const WALL = 0.8;

function room(id: RoomId, name: string, x: number, y: number, w: number, h: number, floorColor: string): Room {
  return { id, name, bounds: { x, y, w, h }, floorColor };
}

function prop(
  id: string,
  type: Prop['type'],
  roomId: RoomId,
  x: number,
  y: number,
  w: number,
  h: number,
  blocksVision = true,
): Prop {
  return {
    id,
    type,
    roomId,
    bounds: { x, y, w, h },
    blocksVision,
    searched: false,
    hasEgg: false,
    eggCollected: false,
  };
}

function door(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  connects: [RoomId, RoomId],
): Door {
  return {
    id,
    bounds: { x, y, w, h },
    state: 'open',
    lockTimer: 0,
    connects,
    roryTrappedTimer: 0,
    tommyTrappedTimer: 0,
  };
}

function beanNode(id: string, roomId: RoomId, x: number, y: number): BeanNode {
  return { id, pos: { x, y }, roomId, available: true, respawnTimer: 0 };
}

export function buildMap(): {
  map: MapData;
  props: Prop[];
  doors: Door[];
  beans: BeanNode[];
  spawnPoints: { player: { x: number; y: number }; rory: { x: number; y: number }; ben: { x: number; y: number }; matt: { x: number; y: number } };
} {
  const rooms: Room[] = [
    room('hall', 'Hall', 20, 15, 25, 20, '#c4b59a'),
    room('library', 'Library', 5, 5, 14, 12, '#8b7355'),
    room('study', 'Study', 5, 18, 14, 12, '#a08060'),
    room('bedroom', 'Bedroom', 46, 5, 14, 12, '#b8a0c0'),
    room('kitchen', 'Kitchen', 46, 18, 14, 12, '#d4c4a8'),
    room('storage', 'Storage', 62, 5, 12, 12, '#9a8a70'),
    room('courtyard', 'Courtyard', 62, 18, 12, 12, '#7a9a6a'),
    room('well', 'Well', 76, 10, 10, 10, '#6a8a9a'),
    room('bensWorkshop', "Ben's Workshop", 5, 32, 16, 12, '#708090'),
    room('mattsBedroom', "Matt's Bedroom", 24, 36, 14, 10, '#a0a8b8'),
  ];

  const walls: Rect[] = [
    // Outer compound
    { x: 0, y: 0, w: 88, h: WALL },
    { x: 0, y: 47.2, w: 88, h: WALL },
    { x: 0, y: 0, w: WALL, h: 48 },
    { x: 87.2, y: 0, w: WALL, h: 48 },
    // Hall | library/study (doors at y=10, y=22)
    { x: 19.2, y: 5, w: WALL, h: 5 },
    { x: 19.2, y: 13, w: WALL, h: 9 },
    { x: 19.2, y: 25, w: WALL, h: 5 },
    // Hall | bedroom/kitchen (doors at y=10, y=22)
    { x: 45.2, y: 5, w: WALL, h: 5 },
    { x: 45.2, y: 13, w: WALL, h: 9 },
    { x: 45.2, y: 25, w: WALL, h: 5 },
    // Hall | storage/courtyard (doors at y=10, y=22)
    { x: 61.2, y: 5, w: WALL, h: 5 },
    { x: 61.2, y: 13, w: WALL, h: 9 },
    { x: 61.2, y: 25, w: WALL, h: 5 },
    // Courtyard | well (door at y=14)
    { x: 75.2, y: 10, w: WALL, h: 4 },
    { x: 75.2, y: 17, w: WALL, h: 3 },
    // Ben's workshop north (door at x=12)
    { x: 5, y: 31.2, w: 7, h: WALL },
    { x: 15, y: 31.2, w: 6, h: WALL },
    // Matt's bedroom north (door at x=31 — gap fills when Matt locks it)
    { x: 24, y: 35.2, w: 7, h: WALL },
    { x: 34, y: 35.2, w: 4, h: WALL },
  ];

  const props: Prop[] = [
    prop('chest1', 'chest', 'library', 8, 8, 2, 1.5),
    prop('chest2', 'chest', 'storage', 65, 8, 2, 1.5),
    prop('wardrobe1', 'wardrobe', 'bedroom', 50, 8, 2, 1.5),
    prop('wardrobe2', 'wardrobe', 'mattsBedroom', 27, 39, 2, 1.5),
    prop('bookcase1', 'bookcase', 'library', 12, 6, 3, 1),
    prop('bookcase2', 'bookcase', 'study', 10, 20, 3, 1),
    prop('well1', 'well', 'well', 79, 13, 3, 3, true),
    prop('barrel1', 'barrel', 'storage', 68, 12, 1.2, 1.2, false),
    prop('barrel2', 'barrel', 'courtyard', 66, 22, 1.2, 1.2, false),
    prop('counter1', 'counter', 'kitchen', 50, 22, 4, 1, false),
    prop('counter2', 'counter', 'kitchen', 54, 22, 3, 1, false),
    prop('bed1', 'bed', 'bedroom', 55, 12, 3, 2, true),
    prop('bed2', 'bed', 'mattsBedroom', 32, 40, 3, 2, true),
    prop('desk1', 'desk', 'study', 8, 26, 2.5, 1.5, true),
    prop('desk2', 'desk', 'mattsBedroom', 26, 42, 2, 1.2, true),
  ];

  const doors: Door[] = [
    door('door_hall_library', 19, 10, WALL, 3, ['hall', 'library']),
    door('door_hall_study', 19, 22, WALL, 3, ['hall', 'study']),
    door('door_hall_bedroom', 45, 10, WALL, 3, ['hall', 'bedroom']),
    door('door_hall_kitchen', 45, 22, WALL, 3, ['hall', 'kitchen']),
    door('door_hall_storage', 61, 10, WALL, 3, ['hall', 'storage']),
    door('door_hall_courtyard', 61, 22, WALL, 3, ['hall', 'courtyard']),
    door('door_hall_well', 75, 14, WALL, 3, ['courtyard', 'well']),
    door('door_hall_ben', 12, 31, 3, WALL, ['hall', 'bensWorkshop']),
    door('door_matt_bedroom', 31, 35, 3, WALL, ['hall', 'mattsBedroom']),
  ];

  const beans: BeanNode[] = [
    beanNode('bean_k1', 'kitchen', 52, 24),
    beanNode('bean_k2', 'kitchen', 56, 26),
    beanNode('bean_g1', 'courtyard', 68, 24),
    beanNode('bean_s1', 'storage', 66, 10),
    beanNode('bean_s2', 'storage', 70, 14),
    beanNode('bean_c1', 'kitchen', 50, 20),
    beanNode('bean_b1', 'courtyard', 72, 22),
  ];

  const bensSafeZone: Rect = { x: 5, y: 32, w: 16, h: 12 };

  const map: MapData = {
    rooms,
    walls,
    safeZones: [bensSafeZone],
  };

  return {
    map,
    props,
    doors,
    beans,
    spawnPoints: {
      player: { x: 30, y: 25 },
      rory: { x: 40, y: 20 },
      ben: { x: 12, y: 38 },
      matt: { x: 28, y: 40 },
    },
  };
}

export const LOOT_TYPES: LootType[] = [
  'shoes',
  'chocolate',
  'hat',
  'watch',
  'bicycleWheel',
  'scarf',
  'guitar',
  'mug',
  'lamp',
];

export const PATROL_WAYPOINTS: Record<RoomId, { x: number; y: number }[]> = {
  library: [{ x: 10, y: 10 }, { x: 14, y: 8 }],
  hall: [{ x: 28, y: 22 }, { x: 35, y: 18 }, { x: 32, y: 28 }],
  study: [{ x: 10, y: 22 }, { x: 14, y: 26 }],
  bedroom: [{ x: 52, y: 10 }, { x: 56, y: 14 }],
  kitchen: [{ x: 52, y: 22 }, { x: 56, y: 26 }],
  storage: [{ x: 66, y: 10 }, { x: 70, y: 14 }],
  courtyard: [{ x: 68, y: 22 }, { x: 72, y: 26 }],
  well: [{ x: 80, y: 14 }],
  bensWorkshop: [{ x: 12, y: 38 }],
  mattsBedroom: [{ x: 30, y: 40 }, { x: 34, y: 42 }],
};
