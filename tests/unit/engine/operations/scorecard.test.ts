import { describe, expect, it } from 'vitest';
import { neededPace, progress } from '@/engine/operations/scorecard';

describe('scorecard lines', () => {
  it('reads progress for measures that should rise and for those that should fall', () => {
    expect(progress({ start: 60, now: 68, target: 80 })).toBe(40);
    expect(progress({ start: 20, now: 8, target: 4 })).toBe(75);
  });
  it('shows a step back as a figure below nil and an overshoot above 100', () => {
    expect(progress({ start: 50, now: 45, target: 70 })).toBe(-25);
    expect(progress({ start: 50, now: 75, target: 70 })).toBe(125);
  });
  it('spreads the rest of the way evenly, in either direction', () => {
    expect(neededPace({ now: 17, target: 5, periodsLeft: 4 })).toBe(3);
    expect(neededPace({ now: 5, target: 17, periodsLeft: 4 })).toBe(3);
    expect(neededPace({ now: 5, target: 5, periodsLeft: 1 })).toBe(0);
  });
  it('refuses a target equal to the start, broken numbers and no time left', () => {
    expect(() => progress({ start: 5, now: 6, target: 5 })).toThrow(RangeError);
    expect(() => progress({ start: 5, now: NaN, target: 9 })).toThrow(RangeError);
    expect(() => neededPace({ now: 5, target: 9, periodsLeft: 0 })).toThrow(RangeError);
    expect(() => neededPace({ now: 5, target: 9, periodsLeft: 1.5 })).toThrow(RangeError);
  });
});
