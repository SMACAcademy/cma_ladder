import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F29';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const shown = (text: string, re: RegExp) => Number(re.exec(text)![1]);

describe('answers hold together over many seeds', () => {
  it('two approaches: in each one the overall cost is the average of its parts', () => {
    sweep(unit(1), (s) => {
      const k = shown(s.prompt.text, /cost of equity is (\d+)%/);
      const kd = shown(s.prompt.text, /debt at (\d+)%/);
      const rate = (part: number, c: number) => Number(s.answer[part]!.tables![0]!.rows.at(-1)![c]!.replace(/[*%]/g, ''));
      for (const c of [1, 2]) {
        const f = (l: RegExp, cap = /^Net income approach/) => line(s, cap, l, c);
        const [e, d, v] = [f(/^Value of equity/), f(/^Add: Value of debt/), f(/^Value of the company/)];
        expect(e + d).toBe(v);
        expect(Math.abs((e * k + d * kd) / v - rate(1, c))).toBeLessThan(0.0051);
        const noi = /^Net operating/;
        const [e2, d2, v2] = [f(/^Value of equity/, noi), f(/^Less: Value of debt/, noi), f(/^Value of the company/, noi)];
        expect(Math.abs((e2 * rate(3, c) + d2 * kd) / v2 - k)).toBeLessThan(0.0051);
      }
    });
  });

  it('arbitrage: the income is the same before and after, and the cash is the slice of the gap', () => {
    sweep(unit(2), (s) => {
      const v = values(s) as Record<string, number>;
      const y = (l: RegExp, c: number) => line(s, /^Yearly income/, l, c);
      expect(y(/paid out/, 2) - y(/^Less: Interest/, 2)).toBe(y(/^Net income/, 1));
      const total = (c: number) => line(s, /^Present values/, /^Value of the company/, c);
      const part = shown(s.prompt.text, /owns (\d+)% of/);
      expect(v.spare).toBeCloseTo(((total(1) - total(2)) * part) / 100, 6);
      expect(v.spare! > 0 && v.new! > v.income!).toBe(true);
    });
  });

  it('with tax: every level can be the best one, and the statements add up', () => {
    const best = new Set<string>();
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      const f = (l: RegExp, c: number) => line(s, /^Value at three/, l, c);
      for (const c of [1, 2, 3]) expect(f(/^Value without/, c) + f(/^Add/, c) - f(/^Less/, c)).toBe(f(/^Value of the company/, c));
      const p = (l: RegExp) => line(s, /^Profit for equity/, l);
      expect(p(/^Profit before/) - p(/Interest/) - p(/Income tax/)).toBe(v.left);
      best.add(/(Level \d) is best/.exec(s.answer[4]!.text)![1]!);
    });
    expect(best.size).toBe(3);
  });
});

describe('worked by hand from the printed figures', () => {
  it('two approaches', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/cost of equity is 16%.*₹ 25,60,000.*debt at 8%[^]*₹ 35,00,000[^]*₹ 70,00,000/);
    // 160 lakh. Interest at 8% capitalised at 16% takes away half of each rupee of debt.
    expect(values(s)).toEqual({ base: 16_000_000, ea: 14_250_000, va: 17_750_000, vb: 19_500_000, oa: 12_500_000, ob: 9_000_000 });
  });

  it('arbitrage', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 19,50,000 | ₹ 19,50,000', '₹ 60,00,000 | Nil', '₹ 77,00,000 | ₹ 1,30,00,000']);
    expect(s.prompt.text).toMatch(/owns 10% of the shares.*borrow at 10%/);
    expect(values(s)).toEqual({ income: 135_000, cash: 1_370_000, cost: 1_300_000, spare: 70_000, new: 145_500 });
  });

  it('with tax', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 33,00,000 | ₹ 30,000', '₹ 66,00,000 | ₹ 2,90,000', '₹ 99,00,000 | ₹ 14,80,000']);
    expect(s.prompt.text).toMatch(/₹ 41,25,000.*cost of equity is 15%.*tax at 20%.*debt at 9%/);
    expect(values(s)).toEqual({ plain: 22_000_000, value: 23_320_000, equity: 16_720_000, left: 2_824_800, best: 23_030_000 });
  });
});
