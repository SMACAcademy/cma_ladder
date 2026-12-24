import { describe, expect, it } from 'vitest';
import { BACK, CLUB, pack } from '@/content/A/A39.pack';
import { templates } from '@/generators/A/A39';
import { packSuite } from './C01.suite';

describe('A39 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the worked examples agree with a hand working', () => {
    // Income 1,60,000 + 6,000 + 4,000 + 7,000 against 68,000 + 33,000 + 9,000 + 1,000 + 7,500.
    expect([CLUB.fund0, CLUB.surplus, CLUB.due, CLUB.prize, CLUB.fund1]).toEqual([89_000, 58_500, 14_000, 51_000, 1_78_500]);
    expect([CLUB.bank, CLUB.assets, CLUB.liabilities]).toEqual([1_26_000, 2_76_500, 2_76_500]);
    expect([BACK.subs, BACK.salaries, BACK.rent, BACK.furniture, BACK.life, BACK.bank]).toEqual([2_38_000, 87_000, 49_000, 30_000, 12_000, 1_19_000]);
    // From the surplus: 2,40,000 + 5,000 − 90,000 − 48,000 − 2,000 − 14,000 = 91,000, and then every balance that moved.
    expect(25_000 + 91_000 + 14_000 - 5000 + 10_000 + 12_000 - 30_000 - 3000 + 3000 + 3000 - 1000).toBe(BACK.bank);
  });
});
