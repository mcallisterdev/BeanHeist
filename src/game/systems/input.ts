import type { InputState } from '../types';

export function createInputState(): InputState {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    sprint: false,
    interact: false,
    interactPressed: false,
    duck: false,
    sidestep: false,
    sidestepPressed: false,
    catchEgg: false,
    catchEggPressed: false,
    talk: false,
    talkPressed: false,
    radar: false,
    radarPressed: false,
    glue: false,
    gluePressed: false,
    beanMagnet: false,
    beanMagnetPressed: false,
    shield: false,
    shieldPressed: false,
  };
}

const KEY_MAP: Record<string, keyof InputState> = {
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
  ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
  KeyE: 'interact',
  Space: 'duck',
  KeyQ: 'sidestep',
  KeyC: 'catchEgg',
  KeyT: 'talk',
  KeyR: 'radar',
  KeyG: 'glue',
  KeyB: 'beanMagnet',
  KeyF: 'shield',
};

export function attachInputListeners(input: InputState): () => void {
  const onKeyDown = (e: KeyboardEvent) => {
    const key = KEY_MAP[e.code];
    if (!key) return;
    e.preventDefault();
    if (key === 'interact' && !input.interact) input.interactPressed = true;
    if (key === 'sidestep' && !input.sidestep) input.sidestepPressed = true;
    if (key === 'catchEgg' && !input.catchEgg) input.catchEggPressed = true;
    if (key === 'talk' && !input.talk) input.talkPressed = true;
    if (key === 'radar' && !input.radar) input.radarPressed = true;
    if (key === 'glue' && !input.glue) input.gluePressed = true;
    if (key === 'beanMagnet' && !input.beanMagnet) input.beanMagnetPressed = true;
    if (key === 'shield' && !input.shield) input.shieldPressed = true;
    (input[key] as boolean) = true;
  };

  const onKeyUp = (e: KeyboardEvent) => {
    const key = KEY_MAP[e.code];
    if (!key) return;
    (input[key] as boolean) = false;
  };

  const onBlur = () => {
    input.up = false;
    input.down = false;
    input.left = false;
    input.right = false;
    input.sprint = false;
    input.interact = false;
    input.duck = false;
    input.sidestep = false;
    input.catchEgg = false;
    input.talk = false;
    input.radar = false;
    input.glue = false;
    input.beanMagnet = false;
    input.shield = false;
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
  };
}

export function clearPressedFlags(input: InputState): void {
  input.interactPressed = false;
  input.sidestepPressed = false;
  input.catchEggPressed = false;
  input.talkPressed = false;
  input.radarPressed = false;
  input.gluePressed = false;
  input.beanMagnetPressed = false;
  input.shieldPressed = false;
}
