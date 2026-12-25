import { describe, expect, it } from 'vitest';
import { contractsFor, evenWith, futuresGain, isUsed, premiumLater, rateWithOption, swapSaving, swapWorth, withFutures } from '@/engine/markets/currencyHedge';

const call = { strike: 93, premium: 1.2, ratePct: 8, t: 0.25 };

describe('cover with currency futures', () => {
  it('number of contracts and gain', () => {
    expect([contractsFor(86_400, 1000), contractsFor(86_500, 1000), contractsFor(85_499, 1000)]).toEqual([86, 87, 85]);
    expect(futuresGain(true, 50_000, 92.5, 94)).toBeCloseTo(75_000, 6);
    expect(futuresGain(false, 50_000, 92.5, 94)).toBeCloseTo(-75_000, 6);
  });

  it('a payer and a receiver end at first futures price less last basis', () => {
    // Spot 93.80 and futures 94.00 at the end: basis 0.20.
    expect(withFutures('pay', 50_000, 50_000, 93.8, 92.5, 94)).toBeCloseTo(50_000 * 92.3, 6);
    expect(withFutures('receive', 50_000, 50_000, 93.8, 92.5, 94)).toBeCloseTo(50_000 * 92.3, 6);
    // Without a futures position there is only the spot rate.
    expect(withFutures('pay', 50_000, 0, 93.8, 92.5, 94)).toBeCloseTo(50_000 * 93.8, 6);
  });
});

describe('cover with a currency option', () => {
  it('premium with interest, use and rate', () => {
    expect(premiumLater(call)).toBeCloseTo(1.224, 10);
    expect([isUsed('pay', call, 95), isUsed('pay', call, 91), isUsed('receive', call, 91)]).toEqual([true, false, true]);
    expect(rateWithOption('pay', call, 95)).toBeCloseTo(94.224, 10);
    expect(rateWithOption('pay', call, 91)).toBeCloseTo(92.224, 10);
    expect(rateWithOption('receive', call, 91)).toBeCloseTo(91.776, 10);
    expect(rateWithOption('receive', call, 95)).toBeCloseTo(93.776, 10);
  });

  it('at the even point option and contract cost the same', () => {
    const s = evenWith('pay', call, 92.8);
    expect(s).toBeCloseTo(91.576, 10);
    expect(rateWithOption('pay', call, s)).toBeCloseTo(92.8, 10);
    const p = evenWith('receive', call, 93.5);
    expect(rateWithOption('receive', call, p)).toBeCloseTo(93.5, 10);
  });
});

describe('currency swaps', () => {
  it('saving from relative cost', () => {
    // A: rupees 9, dollars 6.5; B: rupees 11, dollars 6. Together 6.5 + 11 without the swap, 9 + 6 with it.
    expect(swapSaving({ home: 9, foreign: 6.5 }, { home: 11, foreign: 6 })).toBeCloseTo(2.5, 10);
    expect(swapSaving({ home: 9, foreign: 6 }, { home: 9, foreign: 6 })).toBe(0);
  });

  it('value: nil at the start at market rates, and moved by the rate of exchange', () => {
    const p = { foreign: 100, home: 9000, spot: 90, foreignCoupon: 5, homeCoupon: 9, foreignYield: 5, homeYield: 9, years: 3 };
    expect(swapWorth(p).worth).toBeCloseTo(0, 8);
    expect(swapWorth({ ...p, spot: 95 }).worth).toBeCloseTo(500, 8);
    // One year left: 105 ÷ 1.04 × 95 against 9,810 ÷ 1.08.
    const one = swapWorth({ ...p, spot: 95, years: 1, foreignYield: 4, homeYield: 8 });
    expect([one.foreignLeg, one.homeLeg].map((x) => Math.round(x * 100) / 100)).toEqual([9591.35, 9083.33]);
  });
});
