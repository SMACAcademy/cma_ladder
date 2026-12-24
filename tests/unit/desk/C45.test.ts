import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C45';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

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

  it('steps are taken on the base, and part (b) speaks of the level that is chosen', () => {
    sweep(unit(1), (s) => {
      expect(s.conventions).toContain('Both percentages for semi-variable costs are taken on the costs at 50%.');
      const text = s.answer[2]!.text!;
      expect(text.includes('return to the old price')).toBe(text.includes('95% should be the budget'));
    });
  });

  it('a chain never prints 1 hours', () => {
    sweep(unit(3), (s) => expect(cells(s).join(' ')).not.toMatch(/\b1 hours/));
  });

  it('a master budget: a slip in the units made is followed into the closing cash', () => {
    sweep(unit(4), (s) => {
      const [, material, labour, variable] = /material ₹ ([\d,]+), labour ₹ ([\d,]+), variable overheads ₹ ([\d,]+)/.exec(s.prompt.text)!.map((x) => Number(x.replace(/,/g, '')));
      const v = values(s);
      const own = { ...v, made: v.made! + 100 };
      expect(s.checkpoints.find((c) => c.id === 'cash')!.fromOwn!(own)).toBe(v.cash! - 100 * (material! + labour! + variable!));
    });
  });

  it('worked by hand: a cash budget from the other budgets', () => {
    const s = deskSheet(unit(6), 1);
    expect(s.prompt.text).toMatch(/price is ₹ 140 a unit\.\n\nCustomers pay 40% .* for 20% of the next .* Material costs ₹ 60 .* Wages of ₹ 40 .* are ₹ 41,000 a month, .* depreciation of ₹ 10,000/s);
    expect(s.prompt.text).toMatch(/machine for ₹ 1,50,000 .* in April, and tax of ₹ 15,000 in June\. .* cash of ₹ 65,000, debtors of ₹ 2,18,400 and .* of ₹ 1,62,000\. .* at least ₹ 30,000/);
    expect(cells(s)).toEqual(['3,100', '4,000', '3,500', '4,000']);
    // Made: 3,100 + 800 − 620 = 3,280; 4,000 + 700 − 800 = 3,900; 3,500 + 800 − 700 = 3,600.
    const april = 65_000 + (173_600 + 218_400) - (162_000 + 131_200 + 31_000 + 150_000);
    const may = april + (224_000 + 260_400) - (196_800 + 156_000 + 31_000);
    const june = may + (196_000 + 336_000) - (234_000 + 144_000 + 31_000 + 15_000);
    expect([april, may, june]).toEqual([-17_200, 83_400, 191_400]);
    expect(values(s)).toEqual({ made: 3900, received: 484_400, paid: 234_000, need: 47_200, last: 191_400 });
  });

  it('a cash budget: every column adds up, balances are carried forward, and the loan can be repaid', () => {
    const lowest = new Set<number>();
    sweep(unit(6), (s) => {
      const f = (label: RegExp, col: number) => line(s, /Cash budget/, label, col);
      const least = Number(/at least ₹ ([\d,]+)/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const ends = [1, 2, 3].map((c) => {
        const paid = [/suppliers/, /wages/, /fixed/, /machine/, /tax/].reduce((a, l) => a + f(l, c), 0);
        expect(f(/Total payments/, c)).toBe(paid);
        expect(f(/Total receipts/, c)).toBe(f(/sales of the month$/, c) + f(/month before$/, c));
        expect(f(/Closing/, c)).toBe(f(/Opening/, c) + f(/Total receipts/, c) - paid);
        if (c > 1) expect(f(/Opening/, c)).toBe(f(/Closing/, c - 1));
        return f(/Closing/, c);
      });
      const low = Math.min(...ends);
      expect(values(s).need).toBe(least - low);
      expect(ends[2]).toBeGreaterThan(least);
      lowest.add(ends.indexOf(low));
    });
    expect([...lowest].sort()).toEqual([0, 1]);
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
      expect(names.filter((x) => title.includes(x))).toEqual([]);
      longs.add(title);
    });
    expect([cases.size, longs.size]).toEqual([7, 4]);
  });
});
