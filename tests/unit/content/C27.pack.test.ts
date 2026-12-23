import { describe, expect, it } from 'vitest';
import { POWER, RATIOS, TOTAL, pack } from '@/content/C/C27.pack';
import { templates } from '@/generators/C/C27';
import { packSuite } from './C01.suite';

describe('C27 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // Power: 15,000 over 3,000 umbrellas is 5 each; 50,000 - 30,000 = 20,000 fixed.
    expect(POWER).toEqual({ variable: 5, fixed: 20_000 });
    // 10,000: 6,00,000 + 2,50,000 + 70,000 + 1,50,000. 8,000: 4,80,000 + 2,00,000 + 60,000 + 1,50,000.
    expect(TOTAL).toEqual({ fixed: 1_070_000, flexed: 890_000, actual: 496_000 + 204_000 + 58_500 + 151_000 });
    expect([RATIOS.activity, RATIOS.capacity, Math.round(RATIOS.efficiency * 100) / 100]).toEqual([80, 84, 95.24]);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['saving of ₹ 1,60,500', 'overspent by ₹ 19,500', '₹ 1,80,000 of the budget was not needed']) expect(text).toContain(s);
    expect(text).toContain('"Total","10,70,000","8,90,000","9,09,500","19,500 A"');
    expect(text).toContain('"Power","70,000","60,000","58,500","1,500 F"');
  });
});
