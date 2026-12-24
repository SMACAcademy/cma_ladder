import { describe, expect, it } from 'vitest';
import { PERIOD, YEAR, claim, closeAtCost, gross, netBought, netSales, pack, rate, stock } from '@/content/A/A55.pack';
import { templates } from '@/generators/A/A55';
import { packSuite } from './C01.suite';

describe('A55 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example holds by hand', () => {
    expect(closeAtCost).toBe(80_000);
    expect(gross).toBe(640_000 - 90_000 - 462_000 - 8000 + 80_000);
    expect(rate).toBe(25);
    expect([netBought, netSales]).toEqual([226_000, 260_000]);
    expect(stock).toBe(115_000);
    expect(claim).toBe((115_000 - 15_000) * 0.8);
    expect(PERIOD.insured / stock).toBe(0.8);
    expect(1 - (YEAR.open + YEAR.bought + YEAR.freight - YEAR.closeShown) / YEAR.sales).toBeCloseTo(0.2375);
    expect((120 - 82.5) / 120).toBeCloseTo(0.3125);
  });

  it('the accounts printed in the lesson balance', () => {
    const read = (s: string | undefined) => Number((s ?? '').replace(/[*,—]/g, '') || 0);
    const tables = pack.lesson.flatMap((b) => (b.type === 'example' || b.type === 'table') && b.table?.head[0]?.startsWith('Dr') ? [b.table] : []);
    expect(tables).toHaveLength(2);
    for (const t of tables) for (const c of [1, 3]) expect(t.rows.slice(0, -1).reduce((s, r) => s + read(r[c]), 0)).toBe(read(t.rows.at(-1)?.[c]));
  });
});
