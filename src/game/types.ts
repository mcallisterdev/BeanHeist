export type Vec2 = { x: number; y: number };

export type GamePhase = 'menu' | 'playing' | 'won' | 'lost';

export type RoryState = 'patrol' | 'suspicious' | 'pursuit' | 'combat';

export type DoorState = 'open' | 'closing' | 'locked' | 'unlocking';

export type EggLocationType = 'chest' | 'wardrobe' | 'bookcase' | 'well' | 'loose';

export type PropType =
  | 'chest'
  | 'wardrobe'
  | 'bookcase'
  | 'well'
  | 'barrel'
  | 'counter'
  | 'bed'
  | 'desk';

export type RoomId =
  | 'library'
  | 'hall'
  | 'study'
  | 'bedroom'
  | 'kitchen'
  | 'storage'
  | 'courtyard'
  | 'well'
  | 'bensWorkshop'
  | 'mattsBedroom';

export type ShopItemId = keyof typeof import('./constants').SHOP_CATALOG;

export type LootType =
  | 'shoes'
  | 'chocolate'
  | 'hat'
  | 'watch'
  | 'bicycleWheel'
  | 'scarf'
  | 'guitar'
  | 'mug'
  | 'lamp';

export type InventoryItem =
  | { kind: 'loot'; lootType: LootType; id: string }
  | { kind: 'consumable'; item: ShopItemId; id: string }
  | { kind: 'equipped'; item: 'metalHelmet' | 'speedyShoes' | 'invisibilityCloak' | 'backpack'; id: string };

export type Rect = { x: number; y: number; w: number; h: number };

export type Room = {
  id: RoomId;
  name: string;
  bounds: Rect;
  floorColor: string;
};

export type Wall = Rect;

export type Prop = {
  id: string;
  type: PropType;
  bounds: Rect;
  roomId: RoomId;
  blocksVision: boolean;
  searched: boolean;
  hasEgg: boolean;
  eggCollected: boolean;
};

export type Door = {
  id: string;
  bounds: Rect;
  state: DoorState;
  lockTimer: number;
  connects: [RoomId, RoomId];
  roryTrappedTimer: number;
  tommyTrappedTimer: number;
};

export type BeanNode = {
  id: string;
  pos: Vec2;
  roomId: RoomId;
  available: boolean;
  respawnTimer: number;
};

export type LootDrop = {
  id: string;
  lootType: LootType;
  pos: Vec2;
  roomId: RoomId;
  despawnTimer: number;
};

export type LooseEgg = {
  id: string;
  pos: Vec2;
  roomId: RoomId;
  collected: boolean;
};

export type GlueTrap = {
  id: string;
  pos: Vec2;
  active: boolean;
  timer: number;
};

export type Decoy = {
  id: string;
  pos: Vec2;
  timer: number;
  isGolden: boolean;
};

export type Projectile = {
  id: string;
  pos: Vec2;
  vel: Vec2;
  isGolden: boolean;
  isFake: boolean;
  catchable: boolean;
  catchTimer: number;
  damage: number;
};

export type SpeechBubble = {
  speaker: 'rory' | 'ben' | 'matt' | 'tommy';
  text: string;
  timer: number;
};

export type IntelEntry = {
  text: string;
  timer: number;
};

export type Player = {
  pos: Vec2;
  vel: Vec2;
  facing: number;
  hp: number;
  sustenance: number;
  eggsCollected: number;
  isSprinting: boolean;
  isDucking: boolean;
  sidestepTimer: number;
  sidestepDir: Vec2;
  inBenZone: boolean;
  hasShield: boolean;
  shieldActive: boolean;
  hasHelmet: boolean;
  hasSpeedyShoes: boolean;
  hasInvisibilityCloak: boolean;
  cloakActive: boolean;
  speedBoostTimer: number;
  speedBoostAmount: number;
  beanMagnetTimer: number;
  eggRadarTimer: number;
  smokeTimer: number;
  coins: number;
  inventorySlots: number;
  inventory: InventoryItem[];
  glueCount: number;
  beanMagnetCount: number;
  smokeCount: number;
  eggRadarCount: number;
  decoyCount: number;
  shieldCount: number;
  fakeEggCount: number;
  thermosCount: number;
};

export type Rory = {
  pos: Vec2;
  vel: Vec2;
  facing: number;
  state: RoryState;
  patrolTarget: Vec2;
  patrolWaitTimer: number;
  sightLossTimer: number;
  combatCooldown: number;
  throwPattern: 'single' | 'double' | 'fake';
  throwCount: number;
  glueSlowTimer: number;
  distractedBy: string | null;
  distractTimer: number;
  endgameChaos: boolean;
  stuckTimer: number;
};

export type Matt = {
  pos: Vec2;
  vel: Vec2;
  facing: number;
  patrolTarget: Vec2;
  patrolWaitTimer: number;
  inBedroom: boolean;
  bedroomTimer: number;
};

export type Ben = {
  pos: Vec2;
  facing: number;
};

export type MapData = {
  rooms: Room[];
  walls: Wall[];
  safeZones: Rect[];
};

export type World = {
  phase: GamePhase;
  elapsed: number;
  player: Player;
  rory: Rory;
  matt: Matt;
  ben: Ben;
  map: MapData;
  props: Prop[];
  doors: Door[];
  beans: BeanNode[];
  loot: LootDrop[];
  looseEggs: LooseEgg[];
  glueTraps: GlueTrap[];
  decoys: Decoy[];
  projectiles: Projectile[];
  shopItems: ShopItemId[];
  shopOpen: boolean;
  speechBubbles: SpeechBubble[];
  intelLog: IntelEntry[];
  prompt: string;
  loseReason: string;
  winEscapeTimer: number;
  rngSeed: number;
};

export type InputState = {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  interact: boolean;
  interactPressed: boolean;
  duck: boolean;
  sidestep: boolean;
  sidestepPressed: boolean;
  catchEgg: boolean;
  catchEggPressed: boolean;
  talk: boolean;
  talkPressed: boolean;
  radar: boolean;
  radarPressed: boolean;
  glue: boolean;
  gluePressed: boolean;
  beanMagnet: boolean;
  beanMagnetPressed: boolean;
  shield: boolean;
  shieldPressed: boolean;
};

export type HudSnapshot = {
  phase: GamePhase;
  hp: number;
  maxHp: number;
  sustenance: number;
  maxSustenance: number;
  eggsCollected: number;
  eggsToWin: number;
  coins: number;
  inventory: InventoryItem[];
  inventorySlots: number;
  prompt: string;
  shopOpen: boolean;
  shopItems: ShopItemId[];
  roryState: RoryState;
  inBenZone: boolean;
  intelLog: IntelEntry[];
  speechBubbles: SpeechBubble[];
  loseReason: string;
  hasShield: boolean;
  shieldActive: boolean;
  eggRadarActive: boolean;
  beanMagnetActive: boolean;
  smokeActive: boolean;
  endgameChaos: boolean;
};
