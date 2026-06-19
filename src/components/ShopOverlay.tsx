import { SHOP_CATALOG } from '../game/constants';
import type { ShopItemId } from '../game/types';
import { useGameStore } from '../store/gameStore';

type Props = {
  onBuy: (itemId: ShopItemId) => void;
  onSell: () => void;
  onClose: () => void;
};

export function ShopOverlay({ onBuy, onSell, onClose }: Props) {
  const hud = useGameStore((s) => s.hud);
  if (!hud.shopOpen) return null;

  return (
    <div className="shop-overlay">
      <div className="shop-panel">
        <h2>Ben&apos;s Workshop</h2>
        <p className="coins">Coins: {hud.coins}</p>
        <div className="shop-items">
          {hud.shopItems.map((itemId) => (
            <button
              key={itemId}
              type="button"
              className="shop-item"
              onClick={() => onBuy(itemId)}
              disabled={hud.coins < SHOP_CATALOG[itemId]}
            >
              <span>{formatItemName(itemId)}</span>
              <span>{SHOP_CATALOG[itemId]}c</span>
            </button>
          ))}
        </div>
        <div className="shop-actions">
          <button type="button" onClick={onSell}>
            Sell All Loot
          </button>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function formatItemName(id: ShopItemId): string {
  return id.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
}
