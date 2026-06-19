import { HUNGER_CRITICAL_THRESHOLD } from '../game/constants';
import { useGameStore } from '../store/gameStore';

export function HUD() {
  const hud = useGameStore((s) => s.hud);

  if (hud.phase === 'menu') return null;

  const hungerLow = hud.sustenance < HUNGER_CRITICAL_THRESHOLD;

  return (
    <div className="hud">
      <header className="hud-top">
        <Bar label="HP" value={hud.hp} max={hud.maxHp} color="#e74c3c" />
        <Bar
          label="Beans"
          value={hud.sustenance}
          max={hud.maxSustenance}
          color={hungerLow ? '#e67e22' : '#27ae60'}
          warning={hungerLow}
        />
        <div className="stat-block eggs">
          <span className="label">Eggs</span>
          <span className="value">
            {hud.eggsCollected}/{hud.eggsToWin}
          </span>
        </div>
        <div className="stat-block coins">
          <span className="label">Coins</span>
          <span className="value">{hud.coins}</span>
        </div>
      </header>

      <div className="hud-body">
        {hud.prompt && <div className="prompt">{hud.prompt}</div>}
        {hud.intelLog.length > 0 && (
          <aside className="intel-log">
            {hud.intelLog.map((entry, i) => (
              <div key={i} className="intel-entry">
                {entry.text}
              </div>
            ))}
          </aside>
        )}
      </div>

      <footer className="hud-bottom">
        <div className="hud-bottom-row">
          <div className="inventory">
            <span className="label">Inventory ({hud.inventory.length}/{hud.inventorySlots})</span>
            <div className="slots">
              {Array.from({ length: hud.inventorySlots }).map((_, i) => {
                const item = hud.inventory[i];
                return (
                  <div key={i} className={`slot ${item ? 'filled' : ''}`}>
                    {item ? (item.kind === 'loot' ? item.lootType.slice(0, 3) : item.item.slice(0, 3)) : ''}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="status-icons">
            {hud.shieldActive && <span className="icon">SHIELD</span>}
            {hud.eggRadarActive && <span className="icon">RADAR</span>}
            {hud.beanMagnetActive && <span className="icon">MAGNET</span>}
            {hud.smokeActive && <span className="icon">SMOKE</span>}
            {hud.endgameChaos && <span className="icon chaos">CHAOS</span>}
            {hud.inBenZone && <span className="icon safe">SAFE</span>}
          </div>
        </div>
        <div className="controls-hint">
          WASD move · Shift sprint · E interact · Space duck · Q sidestep · C catch · T talk · R radar · G glue · B
          magnet · F shield
        </div>
      </footer>
    </div>
  );
}

function Bar({
  label,
  value,
  max,
  color,
  warning,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  warning?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={`bar-group ${warning ? 'warning' : ''}`}>
      <span className="label">{label}</span>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <span className="bar-value">{Math.round(value)}</span>
    </div>
  );
}
