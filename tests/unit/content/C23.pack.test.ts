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

describe('C23 lesson charts', () => {
  const drawn = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b] : []));
  const svg = drawn[0]?.svg ?? '';
  /** Lines as [x1, y1, x2, y2], heavy ones only: sales, total cost, or profit. */
  const heavy = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="currentColor" stroke-width="2.5"/g)].map((m) => m.slice(1, 5).map(Number) as [number, number, number, number]);
  const dots = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => m.slice(1, 3).map(Number) as [number, number]);
  const yAt = ([x1, y1, x2, y2]: [number, number, number, number], x: number) => y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);

  it('draws both, in the colour of the text, with a description', () => {
    expect(drawn).toHaveLength(1);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('currentColor');
    expect(svg).not.toMatch(/href|<script|<image|NaN/);
    expect(drawn[0]?.alt.match(/12,00,000/g)).toHaveLength(2);
    expect([heavy.length, dots.length]).toEqual([3, 2]);
  });

  it('marks break-even where the sales and total cost lines cross, three fifths of the way along', () => {
    const [sales, cost] = heavy;
    const [x, y] = dots[0]!;
    expect((x - sales![0]) / (sales![2] - sales![0])).toBeCloseTo(3000 / 5000, 2);
    expect(yAt(sales!, x)).toBeCloseTo(y, 0);
    expect(yAt(cost!, x)).toBeCloseTo(y, 0);
  });

  it('marks break-even where the profit line meets the axis', () => {
    const line = heavy[2];
    const [x, y] = dots[1]!;
    expect((x - line![0]) / (line![2] - line![0])).toBeCloseTo(12 / 20, 2);
    expect(yAt(line!, x)).toBeCloseTo(y, 0);
    // The loss at nil sales and the profit at 20 lakh are in the ratio 4.8 to 3.2.
    expect((line![1] - y) / (y - line![3])).toBeCloseTo(1.5, 1);
  });
});
