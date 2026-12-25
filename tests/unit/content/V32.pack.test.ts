import { describe, expect, it } from 'vitest';
import { LINE, SPOTS, marketLine } from '@/content/V/V32.drawing';
import { BEHIND, CASE, FITTED, MOVES, PAST, SHARES, pack } from '@/content/V/V32.pack';
import { templates } from '@/generators/V/V32';
import { packSuite } from './C01.suite';
import { crossings } from './V32.kit';

const textOf = (i: number) => { const b = pack.lesson[i]!; return 'md' in b ? b.md : b.type === 'steps' ? b.steps.map((x) => x.md).join('\n') : ''; };

describe('V32 topic pack', () => {
  it('keeps a sale of shares apart from a hedge with futures', () => {
    const text = pack.lesson.map((b) => ('md' in b ? b.md : '')).join('\n');
    expect(text).toContain('Do not mix this up with a hedge');
    // Shares of ₹ 50 lakh with a beta of 1.5: ₹ 15 lakh sold leaves 35 of 50 in shares. Futures of ₹ 15 lakh take 0.3 away.
    expect((35 / 50) * 1.5).toBeCloseTo(1.05, 9);
    expect((50 * 1.5 - 15 * 1) / 50).toBeCloseTo(1.2, 9);
  });

  packSuite(pack, templates, 20);

  it('the worked example: betas, required returns, alphas, a fair price and the mix', () => {
    expect(SHARES.toofan).toMatchObject({ beta: 1.75, mean: 17, need: 20, alpha: -3 });
    expect(SHARES.namak).toMatchObject({ beta: 0.5, mean: 11, need: 10, alpha: 1 });
    expect(111 / 1.1).toBeCloseTo(100.91, 2);
    expect(0.4 * 1.75 + 0.6 * 0.5).toBeCloseTo(1, 9);
    expect(0.4 * 17 + 0.6 * 11).toBeCloseTo(13.4, 9);
    expect(CASE.free).toBe(LINE.free);
    expect([SPOTS.hot, SPOTS.calm]).toEqual([{ beta: 1.75, ret: 17 }, { beta: 0.5, ret: 11 }]);
  });

  it('the line behind two shares, the characteristic line and the three moves', () => {
    expect(BEHIND).toEqual({ riskFree: 6.2, premium: 6 });
    expect(FITTED).toMatchObject({ beta: 1.25, intercept: 1 });
    expect(Math.round(FITTED.fit * 100)).toBe(58);
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / 5;
    const [m, y] = [PAST.market.map((x) => x - mean(PAST.market)), PAST.share.map((x) => x - mean(PAST.share))];
    expect(m.map((x, i) => x * y[i]! + 0)).toEqual([0, 66, 80, 112, 12].map((x) => x));
    expect(m.reduce((a, x) => a + x * x, 0)).toBe(216);
    expect(y.reduce((a, x) => a + x * x, 0)).toBe(586);
    expect(MOVES).toEqual({ sell: 10, borrow: 10, move: 12 });
    expect(textOf(5)).toContain('**1.25**');
    expect(3 - 6 * 0.5).toBe(0);
  });

  it('hand-written figures hold', () => {
    expect(9 / 0.5).toBe(18);
    expect(80 * (1.2 / 0.9 - 1)).toBeCloseTo(26.67, 2);
    expect(80 * 0.9 + 24).toBeCloseTo(80 * 1.2, 9);
    expect(6 + 1.5 * 7 - 16).toBeCloseTo(0.5, 9);
    expect(11 - 6 - 0.6 * 7).toBeCloseTo(0.8, 9);
    expect(6 + (8 / 20) * 15).toBe(12);
  });

  it('no line of the drawing touches a word, no words overlap, and none is cut off', () => {
    expect(crossings(marketLine)).toEqual([]);
  });
});
