import { describe, expect, it } from 'vitest';
import { branchValues, chanceOfLoss, choiceAt, circle, evenProbability, outcomes, square, valueOf } from '@/engine/costing/decisionTree';

describe('decision trees', () => {
  // Trial costs 20. Good (0.6): go on for 100 to 0.7 x 400 + 0.3 x 50 = 295, so 195, or sell for 90. Poor (0.4): go on for -60, or sell for 10.
  const later = square(['go on', circle([0.7, 400], [0.3, 50]), 100], ['sell', 90]);
  const poor = square(['go on', -60], ['sell', 10]);
  const tree = square(['trial', circle([0.6, later], [0.4, poor]), 20], ['stop', 30]);

  it('rolls back from right to left', () => {
    expect(branchValues(later)).toEqual([{ name: 'go on', value: 195 }, { name: 'sell', value: 90 }]);
    expect(valueOf(poor)).toBe(10);
    expect(valueOf(tree)).toBe(0.6 * 195 + 4 - 20);
    expect(choiceAt(tree)).toBe('trial');
    expect(choiceAt(square(['a', 5], ['b', 5]))).toBeUndefined();
  });

  it('lists the ends of the best plan, with every cost paid on the way', () => {
    expect(outcomes(tree)).toEqual([{ p: 0.42, result: 280 }, { p: 0.18, result: -70 }, { p: 0.4, result: -10 }]);
    expect(outcomes(tree).reduce((a, o) => a + o.p * o.result, 0)).toBeCloseTo(valueOf(tree), 9);
    expect(chanceOfLoss(tree)).toBe(0.58);
  });

  it('finds the probability at which two branches are equal', () => {
    // 500p - 200(1 - p) = 150p + 50(1 - p)  =>  600p = 250
    expect(evenProbability([500, -200], [150, 50])).toBeCloseTo(250 / 600, 12);
    expect(() => evenProbability([500, 60], [150, 50])).toThrow(RangeError);
  });

  it('refuses probabilities that do not add up to 1', () => {
    expect(() => circle([0.5, 1], [0.4, 2])).toThrow(RangeError);
    expect(() => square()).toThrow(RangeError);
  });
});
