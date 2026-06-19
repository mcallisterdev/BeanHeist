let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'square', volume = 0.1): void {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Audio unavailable
  }
}

export function playCombatStinger(): void {
  playTone(220, 0.15, 'sawtooth', 0.08);
  setTimeout(() => playTone(330, 0.2, 'sawtooth', 0.06), 80);
}

export function playCatchStinger(): void {
  playTone(523, 0.1, 'sine', 0.12);
  setTimeout(() => playTone(784, 0.15, 'sine', 0.1), 100);
}

export function playCollectStinger(): void {
  playTone(440, 0.08, 'triangle', 0.1);
}

export function playHitStinger(): void {
  playTone(110, 0.2, 'square', 0.12);
}

export function playWinStinger(): void {
  [523, 659, 784, 1047].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.25, 'sine', 0.1), i * 120);
  });
}

export function playLoseStinger(): void {
  playTone(200, 0.3, 'sawtooth', 0.1);
  setTimeout(() => playTone(100, 0.4, 'sawtooth', 0.08), 200);
}
