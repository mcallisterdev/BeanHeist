import {
  BACKPACK_EXTRA_SLOTS,
  BASE_INVENTORY_SLOTS,
  LOOT_SELL_MAX,
  LOOT_SELL_MIN,
  SHOP_CATALOG,
} from '../constants';
import { addSpeechBubble, BEN_DIALOGUE, pickRandomLine } from '../dialogue';
import { getRng } from '../world';
import type { ShopItemId, World } from '../types';

export function sellAllLoot(world: World): void {
  const { player } = world;
  const rng = getRng(world);
  let earned = 0;
  const remaining = player.inventory.filter((item) => {
    if (item.kind !== 'loot') return true;
    earned += LOOT_SELL_MIN + Math.floor(rng() * (LOOT_SELL_MAX - LOOT_SELL_MIN + 1));
    return false;
  });
  player.inventory = remaining;
  player.coins += earned;
  world.prompt = earned > 0 ? `Sold loot for ${earned} coins.` : 'Nothing to sell.';
}

export function buyItem(world: World, itemId: ShopItemId): boolean {
  const price = SHOP_CATALOG[itemId];
  const { player } = world;
  if (player.coins < price) {
    world.prompt = 'Not enough coins.';
    return false;
  }

  player.coins -= price;
  applyPurchase(world, itemId);
  addSpeechBubble(world.speechBubbles, 'ben', pickRandomLine(BEN_DIALOGUE, getRng(world)));
  return true;
}

function applyPurchase(world: World, itemId: ShopItemId): void {
  const { player } = world;
  world.prompt = `Bought ${itemId}.`;

  switch (itemId) {
    case 'glue':
      player.glueCount++;
      break;
    case 'beanMagnet':
      player.beanMagnetCount++;
      break;
    case 'beanThermos':
      player.thermosCount++;
      break;
    case 'smokeBomb':
      player.smokeCount++;
      break;
    case 'eggRadar':
      player.eggRadarCount++;
      break;
    case 'decoyBeanSack':
      player.decoyCount++;
      break;
    case 'shield':
      player.shieldCount++;
      break;
    case 'metalHelmet':
      player.hasHelmet = true;
      break;
    case 'backpack':
      player.inventorySlots = BASE_INVENTORY_SLOTS + BACKPACK_EXTRA_SLOTS;
      break;
    case 'fakeGoldenEgg':
      player.fakeEggCount++;
      break;
    case 'speedyShoes':
      player.hasSpeedyShoes = true;
      break;
    case 'invisibilityCloak':
      player.hasInvisibilityCloak = true;
      player.cloakActive = true;
      break;
  }
}

export function updateEconomy(world: World): void {
  if (world.player.inBenZone && world.shopOpen) {
    world.prompt = "Ben's Workshop — press items in shop to buy.";
  }
}
