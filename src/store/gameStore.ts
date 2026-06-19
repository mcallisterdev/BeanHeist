import { EGGS_TO_WIN, PLAYER_MAX_HP, PLAYER_MAX_SUSTENANCE } from '../game/constants';
import type { HudSnapshot, World } from '../game/types';
import { create } from 'zustand';

type GameStore = {
  hud: HudSnapshot;
  syncFromWorld: (world: World) => void;
};

export const useGameStore = create<GameStore>((set) => ({
  hud: {
    phase: 'menu',
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    sustenance: PLAYER_MAX_SUSTENANCE,
    maxSustenance: PLAYER_MAX_SUSTENANCE,
    eggsCollected: 0,
    eggsToWin: EGGS_TO_WIN,
    coins: 0,
    inventory: [],
    inventorySlots: 6,
    prompt: '',
    shopOpen: false,
    shopItems: [],
    roryState: 'patrol',
    inBenZone: false,
    intelLog: [],
    speechBubbles: [],
    loseReason: '',
    hasShield: false,
    shieldActive: false,
    eggRadarActive: false,
    beanMagnetActive: false,
    smokeActive: false,
    endgameChaos: false,
  },
  syncFromWorld: (world) => {
    set({
      hud: {
        phase: world.phase,
        hp: world.player.hp,
        maxHp: PLAYER_MAX_HP,
        sustenance: world.player.sustenance,
        maxSustenance: PLAYER_MAX_SUSTENANCE,
        eggsCollected: world.player.eggsCollected,
        eggsToWin: EGGS_TO_WIN,
        coins: world.player.coins,
        inventory: [...world.player.inventory],
        inventorySlots: world.player.inventorySlots,
        prompt: world.prompt,
        shopOpen: world.shopOpen,
        shopItems: [...world.shopItems],
        roryState: world.rory.state,
        inBenZone: world.player.inBenZone,
        intelLog: [...world.intelLog],
        speechBubbles: [...world.speechBubbles],
        loseReason: world.loseReason,
        hasShield: world.player.hasShield || world.player.shieldCount > 0,
        shieldActive: world.player.shieldActive,
        eggRadarActive: world.player.eggRadarTimer > 0,
        beanMagnetActive: world.player.beanMagnetTimer > 0,
        smokeActive: world.player.smokeTimer > 0,
        endgameChaos: world.rory.endgameChaos,
      },
    });
  },
}));
