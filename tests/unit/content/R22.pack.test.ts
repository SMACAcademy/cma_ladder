import { describe, expect, it } from 'vitest';
import { FALL, INCOME, REST, TAX, TDS, pack } from '@/content/R/R22.pack';
import { templates } from '@/generators/R/R22';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('R22 topic pack', () => {
  packSuite(pack, templates, 15);

  it('worked examples', () => {
    expect([INCOME, TDS]).toEqual([1_20_000, 4_200]);
    expect(TAX).toBeCloseTo(1_20_000 * 0.312, 9);
    expect([FALL, REST]).toEqual([40, 80]);
    const md = JSON.stringify(pack.lesson);
    for (const x of ['₹ 37,440', '₹ 4,200', '₹ 33,240', '₹ 26,560', '58.5%', '**40%**', '**80 cents**']) expect(md).toContain(x);
    expect(80_000 * 0.312).toBeCloseTo(24_960, 9);
  });

  it('states the law in force and gives no advice', () => {
    const text = JSON.stringify(pack.lesson);
    for (const x of ['1 April 2026', '7 March 2023', 'no legal tender', 'no general law', '₹ 50,000', '₹ 10,000', 'no advice to buy', 'can lose all the money put in']) expect(text).toContain(x);
    expect(JSON.stringify(pack)).not.toMatch(/115BBH|194S|Tether|Binance|a good investment|worth buying/);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
