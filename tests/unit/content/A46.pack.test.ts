import { describe, expect, it } from 'vitest';
import { LOSS, SETTLED, pack } from '@/content/A/A46.pack';
import { templates } from '@/generators/A/A46';
import { packSuite } from './C01.suite';

describe('A46 topic pack', () => {
  packSuite(pack, templates, 14);

  it('names both cases of section 41, as clause (a) is still in force', () => {
    const lesson = JSON.stringify(pack.lesson);
    expect(lesson).toMatch(/business becomes unlawful, or when all partners, or all but one, are declared insolvent \(section 41\)/);
    expect(pack.cards.some((c) => /section 41/.test(JSON.stringify(c)) && /all but one/.test(JSON.stringify(c)))).toBe(true);
  });

  it('the worked example agrees with a hand working', () => {
    // 2,55,000 + 57,000 + 3,000 - 5,000 - 60,000 - 1,55,000 - 30,000.
    expect(LOSS).toBe(65_000);
    expect(SETTLED.lossShares).toEqual([26_000, 26_000, 13_000]);
    expect(SETTLED.borne).toEqual([1500, 1000, 0]);
    expect(SETTLED.final).toEqual([88_500, 79_000, 0]);
    expect(20_000 + 1_55_000 + 52_000 + 500).toBe(57_000 + 3000 + 88_500 + 79_000);
  });
});
