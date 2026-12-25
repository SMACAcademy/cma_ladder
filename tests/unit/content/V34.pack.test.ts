import { describe, expect, it } from 'vitest';
import { LINE, gearedLine, shareBeta } from '@/content/V/V34.drawing';
import { AVERAGE_RATE, BUY_BACK, EQUITY_RATE, GROUP, PROJECT, TRADE, pack } from '@/content/V/V34.pack';
import { templates } from '@/generators/V/V34';
import { packSuite } from './C01.suite';
import { crossings } from './V32.kit';

describe('V34 topic pack', () => {
  it('worked example: with the debt beta that the rate for debt would imply, the rate is 13% and the decision stands', () => {
    const debtBeta = (8 - 6) / 8;
    const asset = (1.35 * 60 + debtBeta * 40 * 0.75) / (60 + 40 * 0.75);
    const equity = asset + ((asset - debtBeta) * 0.75) / 3;
    expect(0.75 * (6 + equity * 8) + 0.25 * 8 * 0.75).toBeCloseTo(13, 9);
    expect(pack.lesson.some((b) => 'md' in b && b.md.includes('average rate would be 13%'))).toBe(true);
  });

  packSuite(pack, templates, 20);

  it('the worked example: peer, project, rates and the decision', () => {
    expect(TRADE).toBeCloseTo(0.9, 9);
    expect(PROJECT).toBeCloseTo(1.125, 9);
    expect(EQUITY_RATE).toBeCloseTo(15, 9);
    expect(AVERAGE_RATE).toBeCloseTo(12.75, 9);
    expect(6 + 0.9 * 8).toBeCloseTo(13.2, 9);
    expect(6 + 1.35 * 8).toBeCloseTo(16.8, 9);
  });

  it('the buy-back, the group and the cash', () => {
    expect(BUY_BACK).toEqual({ value: 130, equity: 90, beta: 1.2 });
    expect(GROUP).toBeCloseTo(1, 9);
    expect((1 - 0.6 * 0.8) / 0.4).toBeCloseTo(1.3, 9);
    expect((1.35 / 0.9 - 1) / 0.75).toBeCloseTo(0.667, 3);
  });

  it('hand-written figures hold', () => {
    expect(0.8 * (1 + 0.75)).toBeCloseTo(1.4, 9);
    expect(0.9 / 0.75).toBeCloseTo(1.2, 9);
    expect([6 + 0.6 * 8 < 11.5, 6 + 1.5 * 8 < 16.5, 14 < 11.5, 14 < 16.5]).toEqual([true, false, false, true]);
    expect((1.3 * 100 + 0.2 * 75) / 175 - 130 / 175).toBeCloseTo(0.086, 3);
  });

  it('the drawing: points as in the lesson, and no word is touched or cut off', () => {
    expect(shareBeta(0)).toBe(0.9);
    expect(LINE.points.map((p) => [p.name.split(' ')[1], shareBeta(p.x).toFixed(3)])).toEqual([['1.125', '1.125'], ['1.35', '1.350']]);
    expect(shareBeta(1)).toBeCloseTo(1.575, 9);
    expect(crossings(gearedLine)).toEqual([]);
  });
});
