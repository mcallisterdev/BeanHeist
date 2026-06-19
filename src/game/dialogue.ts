import type { RoryState } from './types';

export const RORY_DIALOGUE: Record<RoryState | 'goldenEggLoss' | 'againstMatt', string[]> = {
  patrol: ['Beans for me.', 'Need more beans…', 'BEAN. BOY. BEAN. BOY.', 'Bean boy…'],
  suspicious: ['Hmm…', 'Where did Bean Boy go?', 'Suspicious…'],
  pursuit: ['BEAN BOY.', 'COME HERE.', 'I SEE YOU.', 'THIEF.'],
  combat: ['Steel egg!', 'Catch this.', 'Duck that!'],
  goldenEggLoss: ['NO!', 'Goddamn, I lost my bestest boy!', 'You absolute Belbin boy!'],
  againstMatt: ['MOVE, MATT.', 'NOT NOW, MATT.', 'WHY ARE YOU HERE?'],
};

export const BEN_DIALOGUE = [
  'Rory still guarding eggs?',
  'Classic Rory.',
  'Got anything weird to trade?',
  'I can build something out of that.',
];

export const MATT_DIALOGUE = [
  'Got any good dates lined up?',
  "I'm absolutely knackered today.",
  "How's work going?",
  "I'm hoping I'm going to get a pay rise soon.",
  'You seen Rory?',
  'Been busy?',
  'Long week.',
  'Fancy a pint later?',
];

export const MATT_GOSSIP = [
  'Saw Rory near the library.',
  "Ben's got new stock.",
  "Think there's something shiny in the well.",
  'Rory was muttering about beans in the hall.',
  'Kitchen has fresh beans, if you need them.',
];

export const MATT_RARE_HINTS = [
  'There might be an egg behind the study desk.',
  'Check the wardrobe in the bedroom — Rory hides things there.',
  'The storage chest sometimes has golden surprises.',
  'Rory slows down when he steps in something sticky.',
];

export const TOMMY_TO_MATT = [
  'Matt, please move.',
  'Not now, Matt.',
  'Bit busy, mate.',
];

export const RORY_DOOR_BREAK = ['MATT!', 'OPEN THIS DOOR!'];

export const ENDGAME_CHAOS_LINE = 'BEAN BOY HAS GONE TOO FAR.';

export function pickRandomLine(lines: string[], rng: () => number): string {
  return lines[Math.floor(rng() * lines.length)];
}

export function addSpeechBubble(
  bubbles: { speaker: 'rory' | 'ben' | 'matt' | 'tommy'; text: string; timer: number }[],
  speaker: 'rory' | 'ben' | 'matt' | 'tommy',
  text: string,
  duration = 3,
): void {
  bubbles.push({ speaker, text, timer: duration });
}

export function addIntelLog(
  log: { text: string; timer: number }[],
  text: string,
  duration = 8,
): void {
  log.unshift({ text, timer: duration });
  if (log.length > 5) log.pop();
}
