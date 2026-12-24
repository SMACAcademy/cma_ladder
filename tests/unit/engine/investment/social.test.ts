import { describe, expect, it } from 'vitest';
import { atBorderPrices, incomeWeight, roadGain, shadowWage, socialRate, valueOfSaving, weightAdjustment } from '@/engine/investment/social';

describe('social cost benefit analysis', () => {
  it('social rate: preference plus elasticity times growth', () => {
    expect(socialRate(2, 1.5, 4)).toBe(8);
    expect(socialRate(3, 0, 5)).toBe(3);
  });

  it('value of a rupee saved: equals the sum of its consumption year by year', () => {
    const [r, a, k] = [0.15, 0.4, 0.1];
    let [capital, value] = [1, 0];
    for (let t = 1; t <= 2000; t++) {
      value += (capital * r * (1 - a)) / (1 + k) ** t;
      capital *= 1 + a * r;
    }
    expect(value).toBeCloseTo(2.25, 6);
    expect(valueOfSaving(15, 0.4, 10)).toBeCloseTo(value, 6);
    expect(valueOfSaving(10, 0.3, 10)).toBeCloseTo(1, 9);
    expect(valueOfSaving(20, 0.5, 10)).toBeNaN();
  });

  it('weights and the adjustment for who gains', () => {
    expect(incomeWeight(60, 40)).toBeCloseTo(1.5, 9);
    expect(incomeWeight(60, 120, 2)).toBeCloseTo(0.25, 9);
    expect(weightAdjustment([{ gain: 100, weight: 1.5 }, { gain: 40, weight: 0.5 }])).toBeCloseTo(30, 9);
    expect(weightAdjustment([{ gain: -20, weight: 2 }, { gain: 50, weight: 1 }])).toBeCloseTo(-20, 9);
  });

  it('shadow wage and home goods', () => {
    expect(shadowWage([{ part: 0.6, forgone: 200 }, { part: 0.4, forgone: 0 }], 30)).toBeCloseTo(150, 9);
    expect(atBorderPrices([{ cost: 50, factor: 0.8 }, { cost: 30, factor: 0.5 }, { cost: 20, factor: 0 }])).toBeCloseTo(55, 9);
  });

  it('road: old trips in full, new trips by half, as the area under a straight demand line', () => {
    // Demand falls in a straight line from 1,400 trips at a cost of 80 to 1,000 trips at 120.
    let area = 0;
    for (let c = 80.5; c < 120; c++) area += 1400 - (c - 80) * 10;
    expect(roadGain(120, 80, 1000, 400)).toBeCloseTo(area, 6);
  });
});
