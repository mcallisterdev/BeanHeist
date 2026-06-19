type Props = {
  won: boolean;
  eggs: number;
  reason?: string;
  onRestart: () => void;
  onMenu: () => void;
};

export function EndScreen({ won, eggs, reason, onRestart, onMenu }: Props) {
  return (
    <div className="end-screen">
      <div className="end-content">
        {won ? (
          <>
            <h1>Heist Complete!</h1>
            <p>You stole all {eggs} golden eggs and escaped the compound.</p>
            <p className="flavor">Rory screams into the void: &quot;BEAN BOY HAS GONE TOO FAR.&quot;</p>
          </>
        ) : (
          <>
            <h1>Heist Failed</h1>
            <p>{reason ?? 'Tommy G did not make it.'}</p>
            <p className="flavor">Eggs collected: {eggs}</p>
          </>
        )}
        <div className="end-actions">
          <button type="button" onClick={onRestart}>
            Try Again
          </button>
          <button type="button" onClick={onMenu}>
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
