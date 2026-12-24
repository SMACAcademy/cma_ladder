import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C42';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('C42 written units', () => {
  it('belong to Paper 12, and every box of a variance names the direction that the answer gives', () => {
    for (const u of units) {
      expect(u.paperId).toBe('P12');
      const seen = new Set<string>();
      sweep(u, (s) => {
        const text = JSON.stringify(s.answer);
        for (const c of s.checkpoints.filter((x) => /variance/i.test(x.label))) {
          const way = /, (adverse|favourable)$/.exec(c.label)?.[1];
          expect(way, c.label).toBeDefined();
          expect(text, c.label).toContain(`${c.value.toLocaleString('en-IN')} ${way}`);
          seen.add(way!);
        }
      });
      expect(seen.size, u.id).toBe(2);
    }
  });

  it('worked by hand: three products by value', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['480 | ₹ 160 | 460 | ₹ 154', '240 | ₹ 190 | 230 | ₹ 187', '240 | ₹ 180 | 310 | ₹ 176']);
    // The average budgeted price is 1,65,600 / 960 = 172.50, and 40 units more were sold.
    expect(values(s)).toEqual({ standard: 73_600 + 43_700 + 55_800, price: 2760 + 690 + 1240, volume: 7500, quantity: 40 * 172.5, mix: 7500 - 6900, total: 168_410 - 165_600 });
  });

  it('worked by hand: two products by margin', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['900 | ₹ 150 | ₹ 75 | 910 | ₹ 145', '300 | ₹ 90 | ₹ 55 | 330 | ₹ 86']);
    expect(s.prompt.text).toContain('mix variance is ₹ 1,200 adverse');
    // The average margin is 78,000 / 1,200 = 65, and 40 units more were sold. 20 diaries took the place of 20 pens.
    expect(values(s)).toEqual({ budget: 78_000, price: 4550 + 1320, mix: 20 * (75 - 35), quantity: 40 * 65, volume: 1800, profit: 910 * 70 + 330 * 31 });
  });

  it('worked by hand: the market behind the volume', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['3,600 | 3,870', '₹ 300 | ₹ 310', '₹ 210 | ₹ 210', '₹ 20 | A fixed sum']);
    expect(s.prompt.text).toMatch(/market of 24,000 units and planned to hold 15% .* at 27,000 units/);
    expect(values(s)).toEqual({ planned: 3600 * 90, price: 38_700, volume: 270 * 90, steady: 4050, size: 450 * 90, share: 180 * 90 });
  });

  it('follows a slip in the standard sales, even if the volume variance turns round', () => {
    sweep(unit(1), (s) => {
      const rows = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => Number(x.replace(/[₹ ,]/g, '')))) as [number, number, number, number][];
      const [budget, actual] = [rows.reduce((t, r) => t + r[0] * r[1], 0), rows.reduce((t, r) => t + r[2] * r[3], 0)];
      for (const factor of [0.7, 1.3]) {
        const own: Record<string, number> = { ...values(s), standard: values(s).standard! * factor };
        for (const id of ['price', 'volume', 'total']) own[id] = s.checkpoints.find((c) => c.id === id)!.fromOwn!(own);
        expect(own.total).toBeCloseTo(Math.abs(actual - budget), 4);
      }
    });
  });
});
