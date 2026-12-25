import { describe, expect, it } from 'vitest';
import { bestWay, crossProduct, crossQuotient, overlaps, twoPointGain, viaDirect, viaThird } from '@/engine/markets/crossRates';
import { turned } from '@/engine/markets/quotations';

const RS_USD = { bid: 90, ask: 91 };
const USD_GBP = { bid: 1.3, ask: 1.32 };

describe('cross rates', () => {
  it('dividing is multiplying by the quotation turned round', () => {
    const [a, b] = [crossQuotient(RS_USD, USD_GBP), crossProduct(RS_USD, turned(USD_GBP))];
    expect(a.bid).toBeCloseTo(b.bid, 12);
    expect(a.ask).toBeCloseTo(b.ask, 12);
    expect(crossQuotient(RS_USD, { bid: 150, ask: 151 }, 100).bid).toBeCloseTo(9000 / 151, 10);
  });
  it('a cross quotation is wider than both of its parts', () => {
    const x = crossProduct(RS_USD, USD_GBP);
    expect([x.bid, x.ask]).toEqual([117, 91 * 1.32]);
    expect(1 - x.bid / x.ask).toBeGreaterThan(1 - 1.3 / 1.32);
  });
  it('a gain exists exactly when direct and cross quotation do not overlap', () => {
    for (const bid of [110, 114, 116.5, 118, 120.2, 121, 125]) {
      const direct = { bid, ask: bid + 0.5 };
      const t = { qPerV: RS_USD, vPerB: USD_GBP, qPerB: direct };
      expect(bestWay(t) === 'none').toBe(overlaps(direct, crossProduct(RS_USD, USD_GBP)));
      expect(viaThird(t) > 1 && viaDirect(t) > 1).toBe(false);
    }
  });
  it('plays a round through, step by step', () => {
    const t = { qPerV: RS_USD, vPerB: USD_GBP, qPerB: { bid: 125, ask: 126 } };
    expect(((12_012 / 91) / 1.32) * 125).toBeCloseTo(12_012 * viaThird(t), 8);
    expect(bestWay(t)).toBe('third');
    expect(twoPointGain({ bid: 90, ask: 91 }, { bid: 91.5, ask: 92 })).toBeCloseTo(0.5, 12);
  });
});
