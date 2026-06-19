/** World scale: 1 game unit = UNIT_SCALE pixels */
export const UNIT_SCALE = 10;

/** Fixed update rate */
export const TICK_RATE = 60;
export const FIXED_DT = 1 / TICK_RATE;

/** Canvas / camera */
export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 640;

/** Player */
export const PLAYER_MAX_HP = 100;
export const PLAYER_MAX_SUSTENANCE = 100;
export const PLAYER_WALK_SPEED = 4.5;
export const PLAYER_SPRINT_SPEED = 6.0;
export const PLAYER_RADIUS = 1.2;
export const SUSTENANCE_DRAIN_NORMAL = 1;
export const SUSTENANCE_DRAIN_SPRINT = 2;
export const SUSTENANCE_STARVATION_HP_DRAIN = 2;
export const HUNGER_CRITICAL_THRESHOLD = 25;

/** Hunger speed curve (sustenance -> speed multiplier) */
export const HUNGER_SPEED_TABLE: ReadonlyArray<{ sustenance: number; speed: number }> = [
  { sustenance: 25, speed: 1.0 },
  { sustenance: 20, speed: 0.91 },
  { sustenance: 15, speed: 0.82 },
  { sustenance: 10, speed: 0.73 },
  { sustenance: 5, speed: 0.64 },
  { sustenance: 0, speed: 0.55 },
];

/** Rory */
export const RORY_PATROL_SPEED = 1.8;
export const RORY_SPEED_PER_EGG = 0.142;
export const RORY_VISION_RANGE = 18;
export const RORY_VISION_ANGLE = Math.PI * 0.75;
export const RORY_SIGHT_LOSS_TIME = 2;
export const RORY_COMBAT_RANGE = 5;
export const RORY_RADIUS = 1.3;

/** Combat */
export const STEEL_EGG_CHANCE = 0.85;
export const GOLDEN_EGG_THROW_CHANCE = 0.15;
export const STEEL_EGG_DAMAGE = 15;
export const CATCH_WINDOW = 0.25;
export const HELMET_DAMAGE_REDUCTION = 0.5;

/** Eggs */
export const EGGS_TO_WIN = 20;
export const EGG_SPAWN_WEIGHTS = {
  chest: 30,
  wardrobe: 20,
  bookcase: 15,
  well: 15,
  loose: 20,
} as const;

/** Beans */
export const BEAN_SUSTENANCE_GAIN = 15;
export const BEAN_RESPAWN_TIME = 12;

/** Loot */
export const LOOT_DESPAWN_MIN = 90;
export const LOOT_DESPAWN_MAX = 180;

/** Inventory */
export const BASE_INVENTORY_SLOTS = 6;
export const BACKPACK_EXTRA_SLOTS = 4;

/** Shop prices */
export const SHOP_CATALOG = {
  glue: 5,
  beanMagnet: 6,
  beanThermos: 7,
  smokeBomb: 8,
  eggRadar: 12,
  decoyBeanSack: 12,
  shield: 14,
  metalHelmet: 16,
  backpack: 18,
  fakeGoldenEgg: 22,
  speedyShoes: 30,
  invisibilityCloak: 45,
} as const;

export const SHOP_MIN_ITEMS = 4;
export const SHOP_MAX_ITEMS = 6;

/** Tool durations */
export const GLUE_SLOW_MULTIPLIER = 0.5;
export const GLUE_DURATION = 90;
export const BEAN_MAGNET_DURATION = 10;
export const BEAN_MAGNET_RANGE = 8;
export const SMOKE_BOMB_DURATION = 8;
export const EGG_RADAR_DURATION = 15;
export const DECOY_DURATION = 6;
export const SPEEDY_SHOES_BOOST = 0.15;
export const FLAT_WHITE_SUSTENANCE = 40;
export const FLAT_WHITE_SPEED_BOOST = 0.1;
export const FLAT_WHITE_DURATION = 20;
export const BEAN_THERMOS_GAIN = 30;

/** Matt */
export const MATT_SPEED = 2.2;
export const MATT_RADIUS = 1.2;
export const MATT_TALK_RANGE = 4;
export const MATT_DOOR_LOCK_MIN = 8;
export const MATT_DOOR_LOCK_MAX = 25;

/** Anti-frustration */
export const RORY_DOOR_BREAK_TIME = 12;
export const TOMMY_BARGE_TIME = 5;
export const TOMMY_BARGE_SUSTENANCE_COST = 10;
export const TOMMY_BARGE_HP_COST = 5;
export const EGG_RELOCATION_TIME = 30;

/** Sidestep */
export const SIDESTEP_DURATION = 0.3;
export const SIDESTEP_DISTANCE = 3;

/** Duck */
export const DUCK_SPEED_MULTIPLIER = 0.5;

/** Ben safe zone */
export const BEN_SAFE_NO_DRAIN = true;

/** Loot sell value range */
export const LOOT_SELL_MIN = 1;
export const LOOT_SELL_MAX = 3;

/** Endgame */
export const ENDGAME_EGG_THRESHOLD = 19;
