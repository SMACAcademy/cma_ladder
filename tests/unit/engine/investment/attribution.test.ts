import { describe, expect, it } from 'vitest';
import { activeShare, effects, effectsOf, forecastScore, returnToSwitch, timingGain, twoBetaReturn, wholeReturn, type Sector } from '@/engine/investment/attribution';

const two: Sector[] = [{ own: 70, got: 15, norm: 50, index: 12 }, { own: 30, got: 5, norm: 50, index: 6 }];

describe('attribution', () => {
  it('three effects add up to the lead', () => {
    const w = wholeReturn(two);
    expect([w.own, w.norm]).toEqual([12, 9]);
    const e = effects(two);
    // Allocation 0.2 × 3 + (−0.2) × (−3); selection 0.5 × 3 + 0.5 × (−1); both 0.2 × 3 + (−0.2) × (−1).
    expect(e.allocation).toBeCloseTo(1.2, 12);
    expect(e.selection).toBeCloseTo(1, 12);
    expect(e.interaction).toBeCloseTo(0.8, 12);
    expect(e.allocation + e.selection + e.interaction).toBeCloseTo(w.own - w.norm, 12);
    expect(effectsOf(two[1]!, 9).allocation).toBeCloseTo(0.6, 12);
    expect(activeShare(two)).toBe(20);
  });
  it('timing: beta moved, two betas, and a score of forecasts', () => {
    expect(timingGain(1.2, 0.9, -4, 6)).toBeCloseTo(-3, 12);
    expect(twoBetaReturn({ free: 6, alpha: 1, beta: 0.6, extra: 0.5, market: 16 })).toBeCloseTo(18, 12);
    expect(twoBetaReturn({ free: 6, alpha: 1, beta: 0.6, extra: 0.5, market: -4 })).toBeCloseTo(1, 12);
    expect(forecastScore(10, 10, 5, 0)).toBe(0);
    expect(forecastScore(10, 8, 5, 3)).toBeCloseTo(40, 12);
  });
  it('a switch without costs and tax needs the same return; costs lift it', () => {
    expect(returnToSwitch({ worth: 100, paid: 60, tax: 0, sell: 0, buy: 0, keep: 10 })).toBeCloseTo(10, 12);
    // 100 sold, tax 10% on 40 leaves 96. 110 ÷ 96.
    expect(returnToSwitch({ worth: 100, paid: 60, tax: 10, sell: 0, buy: 0, keep: 10 })).toBeCloseTo(14.5833, 3);
    // A loss is not taxed.
    expect(returnToSwitch({ worth: 100, paid: 160, tax: 10, sell: 0, buy: 0, keep: 10 })).toBeCloseTo(10, 12);
  });
});
