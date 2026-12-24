import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C34';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const text = (s: ReturnType<typeof deskSheet>) => s.answer.map((a) => a.text).join('\n');
const inr = (x: number) => `₹ ${x.toLocaleString('en-IN')}`;

describe('tables hold together', () => {
  it('order price: the budget and the proof add up, and the order stays below the usual price', () => sweep(unit(1), (s) => {
    const [b, p] = [/^Budget for/, /^Proof/];
    expect(line(s, b, /^Sales/) - line(s, b, /^Less: Var/) - line(s, b, /^Less: Fix/)).toBe(line(s, b, /^Profit/));
    for (const l of [/^Sales/, /^Less: Var/, /^Contribution/]) expect(line(s, p, l, 1) + line(s, p, l, 2)).toBe(line(s, p, l, 3));
    expect(line(s, p, /^Contribution/, 3) - line(s, p, /^Less: Fixed/, 3)).toBe(line(s, p, /^Profit/, 3));
    const v = values(s) as Record<string, number>;
    const usual = Number(cells(s)[0]!.replace(/[^\d]/g, ''));
    expect(v.answer!).toBeLessThan(usual);
    expect(v.answer!).toBeGreaterThan(v.floor!);
  }));

  it('big order: each column adds up, the advice follows, and both kinds of advice come up', () => {
    const seen = new Map<number, number>();
    sweep(unit(2), (s) => {
      const c = /^Change in the profit/;
      const best: number[] = [];
      for (const k of [1, 2, 3]) {
        expect(line(s, c, /^Gain at/, k) - line(s, c, /^Less: Usual/, k) - line(s, c, /^Less: Overtime/, k) - line(s, c, /^Less: Super/, k)).toBe(line(s, c, /^Rise/, k));
        best.push(line(s, c, /^Rise/, k));
      }
      const top = best.indexOf(Math.max(...best));
      seen.set(top, (seen.get(top) ?? 0) + 1);
      expect(text(s)).toContain(['never', '**Advice:** supply the whole order with overtime', '**Advice:** offer'][top]!);
      expect(text(s)).toContain(`Profit rises by ${inr(best[top]!)}`);
      if (top === 2) expect(text(s)).toContain(`which still adds ${inr(Math.max(best[0]!, best[1]!))}`);
    });
    expect([...seen.keys()].sort()).toEqual([1, 2]);
    expect(Math.min(...seen.values())).toBeGreaterThanOrEqual(30);
  });

  it('quotations: job A is dearer on machine hours and job B on labour hours', () => sweep(unit(3), (s) => {
    const v = values(s) as Record<string, number>;
    expect(v.am!).toBeGreaterThan(v.al!);
    expect(v.bl!).toBeGreaterThan(v.bm!);
    expect(text(s)).toContain(`quoted ${inr(v.am! - v.al!)} too low`);
    expect(text(s)).toContain(`quoted ${inr(v.bl! - v.bm!)} too high`);
    for (const t of [/^Job A/, /^Job B/]) for (const k of [1, 2]) {
      expect(line(s, t, /^Materials/, k) + line(s, t, /^Wages/, k) + line(s, t, /^Overhead/, k)).toBe(line(s, t, /^Total cost/, k));
      expect(line(s, t, /^Total cost/, k) + line(s, t, /^Profit/, k)).toBe(line(s, t, /^Quotation/, k));
    }
  }));
});

describe('worked by hand from the printed figures', () => {
  it('order price', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 560 a unit', '₹ 200 a unit', '₹ 120 a unit', '₹ 30 a unit', '₹ 8,63,000 a year']);
    for (const x of ['10,000 units a year and works at 60%', 'materials will cost 10% more and wages 5% more', 'rise by ₹ 58,000', 'which is ₹ 4 a unit', 'profit to ₹ 2,35,000']) expect(s.prompt.text).toContain(x);
    // 220 + 126 + 30 = 376; 6,000 x 184 = 11,04,000 less 9,21,000; 52,000 more on 4,000 units.
    expect(values(s)).toEqual({ v: 376, profit: 183_000, floor: 372, answer: 385 });
  });

  it('big order', () => {
    const s = deskSheet(unit(2), 11);
    for (const x of ['30,000 units a year', 'sells 23,000 units at ₹ 325', 'cost of ₹ 195', 'offers ₹ 239 a unit for 10,000', 'packing at ₹ 3', 'adds ₹ 11', '₹ 15,000 in all']) expect(s.prompt.text).toContain(x);
    // 41 a unit: 4,10,000 less 3,000 x 130, or less 33,000 and 15,000; 7,000 x 41. 198 + 3,90,000 / 10,000.
    expect(values(s)).toEqual({ gain: 41, lost: 20_000, over: 362_000, part: 287_000, least: 237 });
  });

  it('quotations', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 1,900 | ₹ 2,400', '4 | 25', '19 | 3']);
    // A: 1,900 + 480 + 560 or 2,090, plus 20%. B: 2,400 + 3,000 + 3,500 or 330, plus 20%.
    expect(values(s)).toEqual({ rl: 140, rm: 110, al: 3528, am: 5364, bl: 10_680, bm: 6876 });
  });

  it('big order: the offer really is below full cost, as the manager says', () => sweep(unit(2), (s) => {
    const g = (re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
    const full = g(/variable cost of ₹ ([\d,]+)/) + g(/fixed cost of ₹ ([\d,]+)/) / g(/now sells ([\d,]+)/);
    expect(g(/offers ₹ ([\d,]+)/)).toBeLessThan(full - 1);
  }));
});
