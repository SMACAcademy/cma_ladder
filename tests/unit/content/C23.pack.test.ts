import { describe, expect, it } from 'vitest';
import { CASH_EVEN, CUT, EVEN, MIX, PROFIT, RATIO, TARGET_UNITS, pack } from '@/content/C/C23.pack';
import { templates } from '@/generators/C/C23';
import { packSuite } from './C01.suite';

describe('C23 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // 400 - 240 = 160 a fan; 160/400 = 40%. 3,000 x 160 = 4,80,000. 5,000 x 160 - 4,80,000 = 3,20,000.
    expect([RATIO, EVEN, PROFIT, TARGET_UNITS, CASH_EVEN]).toEqual([40, 3000, 320_000, 4500, 2500]);
    // At 360 a fan gives 120: 4,000 x 120 = 4,80,000; 8,00,000 / 120 = 6,666.7.
    expect(CUT).toEqual({ price: 360, even: 4000, same: 6667 });
    // 15,00,000 x 32% = 16,00,000 x 30% = 4,80,000.
    expect(MIX).toEqual({ before: 1_500_000, after: 1_600_000 });
    const text = JSON.stringify(pack.lesson);
    expect(text).toContain('or 40% of sales');
    expect(text).toContain('= 5,000 fans.'); // (4,80,000 + 3,20,000) / 160
  });

  it('the chart points lie on straight lines and meet at break-even', () => {
    const rows = pack.lesson.flatMap((b) => (b.type === 'example' && b.table?.caption?.startsWith('Points') ? b.table.rows : []));
    const v = rows.map((r) => r.map((c) => (c.startsWith('(') ? -1 : 1) * Number(c.replace(/[(),]/g, ''))));
    for (const [units, sales, fixed, total, profit] of v as [number, number, number, number, number][]) {
      expect([sales, fixed, total, profit]).toEqual([units * 400, 480_000, 480_000 + units * 240, units * 400 - 480_000 - units * 240]);
    }
    expect(v[2]).toEqual([3000, 1_200_000, 480_000, 1_200_000, 0]);
  });
});
