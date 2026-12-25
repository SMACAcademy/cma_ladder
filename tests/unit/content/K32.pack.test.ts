import { describe, expect, it } from 'vitest';
import { INPUT_PRICES, LOOMS, USAGE, pack } from '@/content/K/K32.pack';
import { templates } from '@/generators/K/K32';
import { packSuite } from './C01.suite';

describe('K32 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the two years, worked by hand', () => {
    expect(6_600_000 / 1.1 / 5_000_000).toBeCloseTo(1.2, 12);
    expect([LOOMS.sales.price, LOOMS.volumeEffect].map(Math.round)).toEqual([600_000, 300_000]);
    expect(LOOMS.variable.map((l) => Math.round(l.price))).toEqual([2_350_000 - 2_467_500, 1_275_000 - 1_377_000, 0]);
    expect(LOOMS.variable.map((l) => Math.round(l.usage))).toEqual([50_000, -75_000, -10_000]);
    expect([INPUT_PRICES, USAGE, Math.round(LOOMS.fixed[0]!.spending)]).toEqual([-311_500, -35_000, -20_000]);
    expect([LOOMS.profitLast, LOOMS.profitNow]).toEqual([600_000, 1_133_500]);
    expect(600_000 + 600_000 + 300_000 - 311_500 - 35_000 - 20_000).toBe(1_133_500);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['11,33,500', '3,11,500 adverse', '35,000 adverse', '20,000 adverse', '3,00,000 favourable']) expect(text).toContain(s);
  });

  it('the three columns add up', () => {
    const t = pack.lesson.find((b) => b.type === 'example' && b.table?.head[1] === 'Budget, 1,000 units');
    const rows = t?.type === 'example' ? t.table!.rows : [];
    const n = (x: string | undefined) => Number((x ?? '').replace(/[^\d]/g, ''));
    for (const c of [1, 2, 3]) expect(n(rows[0]![c]) - [1, 2, 3, 4].reduce((s, r) => s + n(rows[r]![c]), 0)).toBe(n(rows[5]![c]));
    expect(rows.slice(0, 5).reduce((s, r) => s + n(r[4]) * (r[4]!.includes('favourable') ? 1 : -1), 0)).toBe(-5000);
    expect([900 * 500, 900 * 200, 900 * 100, 900 * 40, 900 * 60, 900 * 510]).toEqual([450_000, 180_000, 90_000, 36_000, 54_000, 459_000]);
  });

  it('the lost records and the questions', () => {
    expect((212_000 - 12_000 - 10_000) / 50 / 4).toBe(950);
    expect((200_000 + 10_000) / 200).toBe(1050);
    expect([950 * 3 + 3000 / 20, 6400 / 2, 1000 - 5000 / 100]).toEqual([3000, 3200, 950]);
    expect(2_240_000 - 2_310_000 / 1.05).toBeCloseTo(40_000, 6);
    expect((406_000 - 6000 + 16_000) / 80).toBe(5200);
    expect(120_000 + (5000 - 4200) * 2).toBe(121_600);
  });
});
