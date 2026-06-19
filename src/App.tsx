import { useCallback, useEffect, useRef } from 'react';
import { playLoseStinger, playWinStinger } from './audio/procedural';
import { EndScreen } from './components/EndScreen';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { MainMenu } from './components/MainMenu';
import { ShopOverlay } from './components/ShopOverlay';
import { buyItem, sellAllLoot } from './game/systems/economy';
import type { ShopItemId } from './game/types';
import { createWorld, startGame } from './game/world';
import { useGameStore } from './store/gameStore';

export default function App() {
  const worldRef = useRef(createWorld());
  const hud = useGameStore((s) => s.hud);
  const syncFromWorld = useGameStore((s) => s.syncFromWorld);

  const handleStart = useCallback(() => {
    startGame(worldRef.current);
    syncFromWorld(worldRef.current);
  }, [syncFromWorld]);

  const handleRestart = useCallback(() => {
    startGame(worldRef.current);
    syncFromWorld(worldRef.current);
  }, [syncFromWorld]);

  const handleMenu = useCallback(() => {
    worldRef.current.phase = 'menu';
    syncFromWorld(worldRef.current);
  }, [syncFromWorld]);

  const handleBuy = useCallback((itemId: ShopItemId) => {
    buyItem(worldRef.current, itemId);
    syncFromWorld(worldRef.current);
  }, [syncFromWorld]);

  const handleSell = useCallback(() => {
    sellAllLoot(worldRef.current);
    syncFromWorld(worldRef.current);
  }, [syncFromWorld]);

  const handleCloseShop = useCallback(() => {
    worldRef.current.shopOpen = false;
    syncFromWorld(worldRef.current);
  }, [syncFromWorld]);

  const showEnd = hud.phase === 'won' || hud.phase === 'lost';
  const endAudioPlayed = useRef(false);

  useEffect(() => {
    if (!showEnd) {
      endAudioPlayed.current = false;
      return;
    }
    if (endAudioPlayed.current) return;
    endAudioPlayed.current = true;
    if (hud.phase === 'won') playWinStinger();
    if (hud.phase === 'lost') playLoseStinger();
  }, [showEnd, hud.phase]);

  const world = worldRef.current;

  return (
    <div className="app">
      {hud.phase === 'menu' && <MainMenu onStart={handleStart} />}
      {hud.phase === 'playing' && (
        <div className="game-shell">
          <GameCanvas world={world} />
          <HUD />
          <ShopOverlay onBuy={handleBuy} onSell={handleSell} onClose={handleCloseShop} />
        </div>
      )}
      {showEnd && (
        <EndScreen
          won={hud.phase === 'won'}
          eggs={hud.eggsCollected}
          reason={hud.loseReason}
          onRestart={handleRestart}
          onMenu={handleMenu}
        />
      )}
    </div>
  );
}
