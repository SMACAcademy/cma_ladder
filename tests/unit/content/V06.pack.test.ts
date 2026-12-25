import { describe, expect, it } from 'vitest';
import { STEPS, TOTAL } from '@/content/V/V06.drawing';
import { FACTORS, FLOWS, GRANT, NPV, RATE, SAVED, WEIGHT, pack } from '@/content/V/V06.pack';
import { templates } from '@/generators/V/V06';
import { packSuite } from './C01.suite';

describe('V06 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the brick plant: both statements add up as printed, and the drawing leads from one to the other', () => {
    const example = pack.lesson.find((b) => b.type === 'example')!;
    const rows = (example.type === 'example' ? example.table!.rows : []).map((r) => r.map((x) => x.replace(/\*/g, '').replace('−', '-').replace('none', '0')));
    const add = (col: number) => rows.slice(0, 7).reduce((s, r) => s + Number(r[col]), 0);
    expect([add(1), add(2)]).toEqual([80, 128]);
    expect([rows[7]![1], rows[7]![2]]).toEqual(['80', '128']);
    expect([FLOWS.firm, FLOWS.society]).toEqual([80, 128]);
    expect([RATE, FACTORS.firm, FACTORS.society]).toEqual([10, 5.216, 6.145]);
    expect(80 * 5.216 - 500).toBeCloseTo(-82.72, 9);
    expect(128 * 6.145 - 460).toBeCloseTo(326.56, 9);
    expect([NPV.firm, NPV.society]).toEqual([-82.7, 326.6]);
    expect(128 * 5.216 - 460).toBeGreaterThan(0);
    expect(82.72 / 5.216).toBeCloseTo(15.86, 2);
    expect(GRANT).toBe(21.1);
    expect((80 + 21.15 * 0.75) * 5.216 - 500).toBeCloseTo(0, 0);
    expect(TOTAL).toBe(128);
    expect(STEPS.map(([, v]) => v)).toEqual([80, 30, 60 - 36, 9, -15]);
  });

  it('small figures of lesson, cards and questions hold', () => {
    expect(SAVED).toBeCloseTo(2.25, 9);
    expect(WEIGHT).toBe(1.5);
    expect(0.6 * 200 + 30).toBe(150);
    expect(60 / 1.09 ** 40).toBeCloseTo(1.9, 1);
    expect(60 / 1.05 ** 40).toBeCloseTo(8.5, 1);
    expect(40 * (1000 + 400 / 2)).toBe(48_000);
    expect(1000 * (48_000 + 3000)).toBe(510 * 1_00_000);
    expect(2_00_000 * 100 - 1_20_00_000).toBe(80_00_000);
    expect(2_00_000 * 80 - 1_20_00_000 * 0.8).toBe(64_00_000);
    expect(2_00_000 * 100 - 1_20_00_000 * 0.8).toBe(1_04_00_000);
    expect([1 + 1.4 * 5, 1 + 1.4 * 2].map((x) => x.toPrecision(2))).toEqual(['8.0', '3.8']);
    expect(50 + 40 * (0.1 - 0.5) * 0.5 + 40 * 0.4 - 40 * (0.8 - 1)).toBeCloseTo(66, 9);
  });
});
