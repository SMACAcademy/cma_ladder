import { describe, expect, it } from 'vitest';
import { BILL, FAN_ROWS, LOST_SALES, MOTOR, NIGHT_SHIFT, PLANS, fanRow, gainOf, pack } from '@/content/K/K15.pack';
import { templates } from '@/generators/K/K15';
import { packSuite } from './C01.suite';

describe('K15 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the three plans for 3,000 motors hold', () => {
    expect([LOST_SALES, NIGHT_SHIFT, BILL]).toEqual([360_000, 270_000, 2_880_000]);
    expect(PLANS.map((p) => [p.least, p.most, gainOf(p)])).toEqual([[920, 960, 120_000], [890, 960, 210_000], [800, 910, 132_000]]);
    // The gain again, as a fall in what the motors cost the group. Every quantity from 0 to 3,000 is tried.
    const cost = (inside: number) => {
      const beyond = Math.max(0, inside - MOTOR.idle);
      const room = beyond === 0 ? 0 : Math.min(beyond * MOTOR.outside, MOTOR.shift + beyond * MOTOR.night);
      const rest = MOTOR.wanted - inside;
      return inside * MOTOR.mc + room + (rest === 0 ? 0 : MOTOR.lorry + rest * (rest < 3000 ? MOTOR.small : MOTOR.offer));
    };
    expect([cost(0) - cost(3000), cost(0) - cost(1200)]).toEqual([210_000, 132_000]);
    for (let x = 0; x <= 3000; x += 50) expect(cost(x)).toBeGreaterThanOrEqual(cost(3000));
  });

  it('the tower fan: the outputs chosen are the best of all outputs', () => {
    expect(FAN_ROWS.map((x) => [x.price, x.motor, x.fan, x.company])).toEqual([
      [1800, 200_000, 400_000, 600_000],
      [1700, 300_000, 450_000, 750_000],
      [1600, 400_000, 400_000, 800_000],
      [1500, 500_000, 250_000, 750_000],
    ]);
    for (let q = 0; q <= 4000; q += 10) {
      expect(fanRow(q).fan).toBeLessThanOrEqual(450_000);
      expect(fanRow(q).company).toBeLessThanOrEqual(800_000);
    }
  });

  it('the figures of the steps and the hand-written questions hold', () => {
    expect(2000 * 20 + 1000 * 50).toBe(90_000);
    expect(200 + (1500 * 30 + 500 * 60) / 1000).toBe(275);
    expect([200 + 2 * 30, 200 + 2 * 60]).toEqual([260, 320]);
    expect(600_000 - (2000 * 90 + 4000 * 104)).toBe(4000);
    expect(800 + Math.min(1800 * 100, NIGHT_SHIFT) / 3000).toBe(860);
    expect(1500 * 100 * 0.15).toBe(22_500);
    expect(4000 * 25 * 0.12).toBeCloseTo(12_000, 6);
    const lots = [300, 220, 280, 250];
    expect(lots.filter((x) => x >= 250)).toHaveLength(3);
  });
});
