import { describe, expect, it } from 'vitest';
import { bedaux, emersonAbove, gantt, halsey, labourTurnover, merrick, rowan, taylor } from '@/engine/costing/wages';

describe('wages and incentive schemes', () => {
  it('Halsey and Rowan: 30 hours allowed, 24 taken, 100 an hour', () => {
    expect(halsey(30, 24, 100)).toBe(2700); // 2,400 + half of 600
    expect(halsey(30, 24, 100, 1 / 3)).toBeCloseTo(2600, 9);
    expect(rowan(30, 24, 100)).toBeCloseTo(2880, 9); // 2,400 + 6/30 of 2,400
  });
  it('the two agree when half the time is saved, and pay time wages when none is', () => {
    expect(rowan(40, 20, 90)).toBeCloseTo(halsey(40, 20, 90), 9);
    expect(rowan(40, 25, 90)).toBeGreaterThan(halsey(40, 25, 90));
    expect(rowan(40, 15, 90)).toBeLessThan(halsey(40, 15, 90));
    expect([halsey(20, 25, 90), rowan(20, 25, 90)]).toEqual([2250, 2250]);
  });
  it('Rowan pay for a job never passes the rate for the time allowed, and its bonus is largest at half the time', () => {
    const bonus = Array.from({ length: 39 }, (_, i) => rowan(40, i + 1, 1) - (i + 1));
    expect(bonus.indexOf(Math.max(...bonus)) + 1).toBe(20);
    expect(rowan(40, 1, 1)).toBeLessThan(2);
  });
  it('piece-rate schemes at a standard of 100 and a piece rate of 5', () => {
    expect([90, 100, 110].map((n) => Math.round(taylor(n, 100, 5)))).toEqual([360, 600, 660]);
    expect([80, 90, 100, 110].map((n) => Math.round(merrick(n, 100, 5)))).toEqual([400, 495, 550, 660]);
    // 10 hours at 50: 500 guaranteed; 6 a piece from the standard on.
    expect([90, 100, 110].map((n) => Math.round(gantt(n, 100, 10, 50)))).toEqual([500, 600, 660]);
  });
  it('Emerson and Bedaux', () => {
    expect(emersonAbove(100, 1000)).toBeCloseTo(1200, 9);
    expect(emersonAbove(115, 1000)).toBeCloseTo(1350, 9);
    expect(() => emersonAbove(90, 1000)).toThrow(RangeError);
    // 600 points in 8 hours: 120 minutes saved, worth 2 hours; 75% of 2 x 80 = 120.
    expect(bedaux(600, 8, 80)).toBe(760);
    expect(bedaux(400, 8, 80)).toBe(640);
  });
  it('labour turnover', () => {
    const t = labourTurnover({ opening: 480, closing: 520, left: 30, joined: 70, replaced: 25 });
    expect(t.average).toBe(500);
    expect([t.separation, t.replacement, t.additions, t.flux]).toEqual([6, 5, 14, 10]);
  });
});
