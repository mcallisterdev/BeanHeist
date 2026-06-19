import { describe, expect, it } from 'vitest';
import { HUNGER_SPEED_TABLE } from './constants';
import { hungerSpeedMultiplier, rorySpeed } from './math';

describe('hungerSpeedMultiplier', () => {
  it('returns full speed above critical threshold', () => {
    expect(hungerSpeedMultiplier(100)).toBe(1);
    expect(hungerSpeedMultiplier(25)).toBe(1);
  });

  it('interpolates between table values', () => {
    expect(hungerSpeedMultiplier(20)).toBeCloseTo(0.91, 2);
    expect(hungerSpeedMultiplier(0)).toBeCloseTo(0.55, 2);
  });

  it('covers all table breakpoints', () => {
    for (const row of HUNGER_SPEED_TABLE) {
      expect(hungerSpeedMultiplier(row.sustenance)).toBeCloseTo(row.speed, 2);
    }
  });
});

describe('rorySpeed', () => {
  it('matches patrol speed at 0 eggs', () => {
    expect(rorySpeed(0)).toBeCloseTo(1.8, 2);
  });

  it('scales with eggs collected', () => {
    expect(rorySpeed(5)).toBeCloseTo(2.51, 2);
    expect(rorySpeed(10)).toBeCloseTo(3.22, 2);
    expect(rorySpeed(15)).toBeCloseTo(3.93, 2);
    expect(rorySpeed(19)).toBeCloseTo(4.5, 2);
  });
});
