import { describe, expect, it } from 'vitest';
import { FACTORS, GLASS, STEEL, after, before, pack } from '@/content/C/C46.pack';
import { templates } from '@/generators/C/C46';
import { packSuite } from './C01.suite';

const round = (x: number) => Math.round(x * 100) / 100;

describe('C46 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // Steel: 12/50 = 24%, 14% of 50 lakh is 7 lakh. With the project 13.8/60 = 23%, charge 8.4 lakh.
    expect(before(STEEL)).toEqual({ roi: 24, ri: 5_00_000 });
    expect(after(STEEL)).toEqual({ roi: 23, ri: 5_40_000 });
    // Glass: 8/80 = 10%, charge 11.2 lakh. With the project 9.2/90 = 10.22%, charge 12.6 lakh.
    expect(before(GLASS)).toEqual({ roi: 10, ri: -3_20_000 });
    expect([round(after(GLASS).roi), after(GLASS).ri]).toEqual([10.22, -3_40_000]);
    expect([FACTORS.margin, FACTORS.turnover, FACTORS.multiplier, round(FACTORS.roe)]).toEqual([6, 1.5, 2.5, 22.5]);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['Steel gains ₹ 40,000', 'Glass would lose ₹ 20,000', 'The assets earn only 9%', '"ROI","24%","23%","10%","10.22%"', '"₹ 5,00,000","₹ 5,40,000","−₹ 3,20,000","−₹ 3,40,000"']) expect(text).toContain(s);
  });
});
