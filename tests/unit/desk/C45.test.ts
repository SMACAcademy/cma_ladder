import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C45';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C45.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('C45 written units', () => {
  it('worked by hand: a flexible budget with steps', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/makes 20,000 garden pumps a year, which are sold at ₹ 150/);
    expect(s.prompt.text).toMatch(/to 85% they are 20% above .* beyond 85% they are 30% above/);
    expect(s.prompt.text).toMatch(/cut by 4%/);
    expect(cells(s).map((x) => x.replace(/^.*₹ /, ''))).toEqual(['10,40,000', '8,40,000', '3,20,000', '2,20,000', '2,60,000', '2,80,000', '2,80,000']);
    // Variable 110 a unit; semi-variable 4,80,000 and its steps; fixed 5,60,000.
    const cost = (n: number, up: number) => n * 110 + 480_000 * up + 560_000;
    expect(values(s)).toEqual({
      low: cost(24_000, 1), mid: cost(32_000, 1.2), top: cost(38_000, 1.3),
      loss: cost(24_000, 1) - 24_000 * 150, midProfit: 32_000 * 150 - cost(32_000, 1.2), topProfit: 38_000 * 144 - cost(38_000, 1.3),
    });
  });

  it('a flexible budget with steps: either of the two higher levels may be the best', () => {
    const best = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s);
      const level = v.topProfit! > v.midProfit! ? '95%' : '80%';
      expect(s.answer[2]!.text).toContain(`${level} should be the budget`);
      best.add(level);
    });
    expect(best.size).toBe(2);
  });

  it('worked by hand: a report in three columns', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toMatch(/drawn up for 5,000 steel racks\. In fact 4,700/);
    expect(cells(s)).toEqual(['₹ 8,00,000 | ₹ 7,47,800', '₹ 2,50,000 | ₹ 2,39,700', '₹ 2,50,000 | ₹ 2,41,100', '₹ 75,000 | ₹ 71,100', '₹ 1,13,000 | ₹ 1,10,400', '₹ 1,12,000 | ₹ 85,500']);
    // Contribution 45 a unit: 4,700 × 45 − 1,13,000 = 98,500.
    expect(values(s)).toEqual({ flexSales: 4700 * 160, flex: 98_500, activity: 300 * 45, rest: 98_500 - 85_500 });
    // 4,200, 4,700, 6,100 and 600 as parts of 7,52,000, 2,35,000, 2,35,000 and 70,500.
    expect(s.answer[2]!.text).toContain('Labour should be looked into first: ₹ 6,100 adverse is 2.6%');
  });

  it('worked by hand: two products down the chain', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['5,800 | 3,600', '800 | 700', '900 | 600', '3 kg | 2 kg', '3 hours | 3 hours']);
    expect(s.prompt.text).toMatch(/5% of the material .* holds 5,800 kg .* hold 4,400 kg .* costs ₹ 12\./);
    expect(s.prompt.text).toMatch(/has 49 workers, .* 480 hours .* ₹ 70 an hour/);
    // 5,900 × 3 + 3,500 × 2 = 24,700 kg, or 26,000 before the loss. 28,200 hours, of which 23,520 are normal.
    expect(values(s)).toEqual({ first: 5900, second: 3500, use: 26_000, buy: 24_600 * 12, hours: 28_200, wages: 23_520 * 70 + 4680 * 105 });
  });

  it('worked by hand: a master budget', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s)).toEqual(['₹ 12,50,000', '₹ 1,27,500', '₹ 1,70,000', '₹ 2,30,000', '₹ 16,00,000', '₹ 1,17,500', '₹ 60,000']);
    expect(s.prompt.text).toMatch(/Sales: 3,000 units at ₹ 340\. Closing stock: 700 .* material ₹ 130, labour ₹ 40, variable overheads ₹ 30\. Fixed works overheads: ₹ 1,76,000, .* depreciation of ₹ 45,000\. Selling and office costs: ₹ 1,55,000/);
    expect(s.prompt.text).toMatch(/machine for ₹ 2,60,000 .* dividend of ₹ 20,000 .* debtors will be ₹ 2,00,000 and creditors for material ₹ 1,00,000/);
    const cash = 230_000 + (170_000 + 1_020_000 - 200_000) - (60_000 + 3200 * 130 - 100_000) - 3200 * 70 - 131_000 - 155_000 - 280_000;
    expect(values(s)).toEqual({ made: 3200, cost: 255, profit: 3000 * 85 - 155_000, cash, total: 1_465_000 + 700 * 255 + 200_000 + cash });
  });

  it('a master budget: both sides agree at every seed', () => {
    sweep(unit(4), (s) => {
      const rows = s.answer[2]!.tables![0]!.rows;
      const total = (label: string) => rows.find((r) => r[0]!.includes(label))!.at(-1);
      expect(total('Total assets')).toBe(total('Total capital and liabilities'));
    });
  });

  it('theory: every case and long question turns up, and no long question repeats a case', () => {
    const cases = new Set<string>();
    const longs = new Set<string>();
    sweep(unit(5), (s) => {
      const names = [...s.answer[0]!.text!.matchAll(/^\d\. \*\*(?:An? )?([^*]+)\.\*\*/gm)].map((m) => m[1]!.toLowerCase());
      expect(names).toHaveLength(3);
      names.forEach((x) => cases.add(x));
      const title = /\*\*\(b\) ([^*]+)\*\*/.exec(s.answer[1]!.text!)![1]!.toLowerCase();
      expect(names).not.toContain(title);
      longs.add(title);
    });
    expect([cases.size, longs.size]).toEqual([6, 3]);
  });
});
