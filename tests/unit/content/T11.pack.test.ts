import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { LAMP, READINGS, SAMPLE, SHIFT_OUTPUT, STANDARD, STUDY, pack } from '@/content/T/T11.pack';
import { templates } from '@/generators/T/T11';
import { packSuite } from './C01.suite';

describe('T11 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the clay lamp works out by hand', () => {
    expect(LAMP[1]!.readings.filter((x) => x !== null)).toEqual([28, 30, 32]);
    expect(STUDY.rows.map((r) => r.normal)).toEqual([11, 36, 10, 3]);
    expect([STUDY.normal, STANDARD, SHIFT_OUTPUT]).toEqual([60, 72, 400]);
    expect(READINGS).toBe(((2 * 6) / (0.05 * 30)) ** 2);
    expect([SAMPLE.error, SAMPLE.finer, SAMPLE.waiting / SAMPLE.looks]).toEqual([4, 1600, 0.2]);
  });

  it('the figures of the hand-written questions hold', () => {
    expect((45 * 80) / 100).toBe(36);
    expect([(480 - 48) / 4.5, 480 / 5]).toEqual([96, 96]);
    expect(480 / 4.95).toBeCloseTo(96.97, 2);
    expect(200 * Math.sqrt((0.2 * 0.8) / 900)).toBeCloseTo(2.67, 2);
    expect((900 * 2.7 ** 2) / 0.9 ** 2).toBeCloseTo(8100, 6);
    const one = (100 * 60 * 0.8) / 2400;
    expect((one * 2 * 1.05 * 1.1) / 3 + one / 3).toBeCloseTo(2.207, 3);
    expect([one * 1.05 * 1.1, (2.5 * 2 * 1.05 * 1.1) / 3 + 2.5 / 3, (one * 2 * 1.1) / 3 + one / 3].map((x) => toDecimals(x, 2))).toEqual(['2.31', '2.76', '2.13']);
    expect(1 / 1.4).toBeCloseTo(0.714, 3);
  });
});
