import { describe, expect, it } from 'vitest';
import { meetingAtTheEnd } from '@/content/R/R02.drawing';
import { DAYS, FAIR, TRADES, pack } from '@/content/R/R02.pack';
import { templates } from '@/generators/R/R02';
import { packSuite } from './C01.suite';
import { crossings } from './V32.kit';

describe('R02 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the fair prices of the lesson', () => {
    expect(FAIR).toBeCloseTo(510, 9);
    expect(500 * Math.exp(0.02)).toBeCloseTo(510.1, 1);
    expect(Math.exp(0.02).toFixed(4)).toBe('1.0202');
    expect(((0.09 - 0.03) * 4) / 12).toBeCloseTo(0.02, 9);
    expect(20_000 * 1.0202).toBeCloseTo(20_404, 6);
    expect(TRADES.dear).toMatchObject({ way: 'cash and carry', gain: expect.closeTo(8, 9) });
    expect(TRADES.cheap).toMatchObject({ way: 'reverse', gain: expect.closeTo(5, 9) });
  });

  it('the margin account of the lesson', () => {
    expect(DAYS.map((d) => [d.change, d.before, d.call, d.after])).toEqual([[-2400, 12_600, 0, 12_600], [-2600, 10_000, 5000, 15_000], [1400, 16_400, 0, 16_400]]);
  });

  it('figures of the cards and hand-written questions', () => {
    expect((518 / 500 - 1) * 400).toBeCloseTo(14.4, 9);
    expect(510 - 4000 / 200).toBe(490);
    expect(400 * 1.05 - 10).toBe(410);
    expect(1_00_000 / 8_00_000).toBe(0.125);
    expect(1_00_000 - 0.12 * 8_00_000).toBe(4000);
    expect((70_000 - 72_040) / 1.02).toBeCloseTo(-2000, 6);
  });

  it('no line of the drawing touches a word, no words overlap, and none is cut off', () => {
    expect(crossings(meetingAtTheEnd)).toEqual([]);
  });
});
