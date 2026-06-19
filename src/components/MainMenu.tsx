type Props = {
  onStart: () => void;
};

export function MainMenu({ onStart }: Props) {
  return (
    <div className="menu-screen">
      <div className="menu-content">
        <h1>Bean Heist</h1>
        <h2>The Golden Egg Compound</h2>
        <p className="tagline">Steal 20 golden eggs. Avoid Rory. Survive on beans.</p>
        <div className="menu-characters">
          <CharacterCard name="Tommy G" role="You" desc="Short, bald, determined bean boy." color="#4a5568" />
          <CharacterCard name="Rory" role="Antagonist" desc="Egg-hoarding menace in orange fleece." color="#e67e22" />
          <CharacterCard name="Ben" role="Merchant" desc="Safe workshop. Sells upgrades." color="#5d6d7e" />
          <CharacterCard name="Flat Matt" role="Chaos" desc="Blocks corridors. Might help. Might not." color="#3498db" />
        </div>
        <button type="button" className="start-btn" onClick={onStart}>
          Start Heist
        </button>
      </div>
    </div>
  );
}

function CharacterCard({
  name,
  role,
  desc,
  color,
}: {
  name: string;
  role: string;
  desc: string;
  color: string;
}) {
  return (
    <div className="char-card">
      <div className="char-dot" style={{ backgroundColor: color }} />
      <strong>{name}</strong>
      <em>{role}</em>
      <span>{desc}</span>
    </div>
  );
}
