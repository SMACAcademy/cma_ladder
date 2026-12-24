import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F20';
import type { DeskSheet } from '@/desk/types';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const said = (s: DeskSheet, re: RegExp) => Number(re.exec(all(s))?.[1]!.replace(/,/g, ''));

describe('answers hold together over many seeds', () => {
  it('appraisal: at the printed IRR what is owed is nearly cleared, and the payback ends in the last two years', () => {
    sweep(unit(1), (s) => {
      const outlay = Number(/cost ₹ ([\d,]+) now/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const flows = s.prompt.tables![0]!.rows.map((r) => Number(r[1]!.replace(/,/g, '')));
      const irr = said(s, /= \*\*(\d+\.\d\d)%\*\*/);
      const left = flows.reduce((owed, f) => owed * (1 + irr / 100) - f, outlay);
      expect(Math.abs(left) / outlay).toBeLessThan(0.03);
      const years = said(s, /= \*\*(\d\.\d\d) years/);
      expect(years).toBeGreaterThan(3);
      expect(years).toBeLessThan(5);
      expect(said(s, /Index = .* = \*\*(\d\.\d\d)/)).toBeGreaterThanOrEqual(1);
    });
  });

  it('stages: with the least cash, outlays and inflows are equal', () => {
    sweep(unit(2), (s) => {
      const p = (l: RegExp) => line(s, /^Present values/, l, 3);
      const v = values(s);
      expect(p(/^First/) + p(/^Second/)).toBe(v.outs);
      expect(p(/^Yearly/) + p(/^Sale/)).toBe(v.ins);
      const factor = line(s, /^Present values/, /^Yearly/, 2);
      expect(Math.abs(v.least! * factor + p(/^Sale/) - v.outs!)).toBeLessThan(5);
    });
  });

  it('reinvestment: the outlay grows to the terminal value at the modified IRR', () => {
    sweep(unit(3), (s) => {
      const outlay = Number(/put ₹ ([\d,]+) into/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const rate = said(s, /modified IRR is \*\*(\d+\.\d\d)%/);
      const v = values(s);
      expect(Math.abs((outlay * (1 + rate / 100) ** 4) / v.end! - 1)).toBeLessThan(0.0005);
      expect(v.mnpv).toBeLessThan(v.npv!);
      expect(line(s, /^Present values/, /^Present value/, 3)).toBe(v.pv);
    });
  });
});

describe('the whole exam question', () => {
  it('is set for 14 marks, and the other units for 7', () => {
    expect(units.map((u) => u.marks)).toEqual([7, 7, 7, 14]);
  });

  it('verdict follows NPV, and may go against a good-looking accounting rate', () => {
    let [buy, leave] = [0, 0];
    sweep(unit(4), (s) => {
      const v = values(s);
      const outlay = Number(/for ₹ ([\d,]+)\. It will/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const [k, low, high] = [/capital is (\d+)%/, /Use (\d+)% and/, /Use \d+% and (\d+)%/].map((re) => Number(re.exec(s.prompt.text)![1])) as [number, number, number];
      expect([low, high]).toContain(k);
      const sound = (k === low ? v.low! : v.high!) > outlay;
      expect(sound).toBe(k === low);
      if (sound) buy += 1;
      else leave += 1;
      expect(all(s)).toContain(sound ? '\nBuy it.' : '\nDo not buy it.');
      const irr = said(s, /× \d+ = \*\*(\d+\.\d\d)%/);
      expect(irr > k).toBe(sound);
      const rate = said(s, /Accounting rate of return = .* = \*\*(\d+\.\d\d)%/);
      expect(rate).toBeCloseTo((v.mean! / outlay) * 200, 1);
      if (!sound) expect(rate).toBeGreaterThan(k);
      // The payback again, from the cash profits as printed.
      const tax = Number(/tax rate is (\d+)%/.exec(s.prompt.text)![1]) / 100;
      let [left, years] = [outlay, 0];
      for (const r of s.prompt.tables![0]!.rows) {
        const flow = Number(r[1]!.replace(/,/g, '')) * (1 - tax) + v.dep! * tax;
        years += Math.min(1, left / flow);
        left = Math.max(0, left - flow);
      }
      expect(said(s, /Payback = .* = \*\*(\d\.\d\d) years/)).toBeCloseTo(years, 1);
    });
    expect(Math.min(buy, leave)).toBeGreaterThan(20);
  });
});

describe('worked by hand from the printed figures', () => {
  it('appraisal', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['1,80,000 | 0.877 | 0.847', '2,30,000 | 0.769 | 0.718', '2,55,000 | 0.675 | 0.609', '3,00,000 | 0.592 | 0.516', '2,90,000 | 0.519 | 0.437']);
    expect(s.prompt.text).toMatch(/cost ₹ 8,00,000 now.*capital is 14%/s);
    // 1,57,860 + 1,76,870 + 1,72,125 + 1,77,600 = 6,84,455, and 1,50,510 in year 5. At 18%: 1,52,460 + 1,65,140 + 1,55,295 + 1,54,800 + 1,26,730.
    expect(values(s)).toEqual({ pv: 834_965, npv: 34_965, before: 684_455, pvHigh: 754_425, short: 45_575 });
    // 1,15,545 ÷ 1,50,510 = 0.7677. 34,965 ÷ 80,540 × 4 = 1.7365.
    expect(all(s)).toContain('**4.77 years**');
    expect(all(s)).toContain('**15.74%**');
  });

  it('stages', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['0.909', '0.564', '4.355']);
    expect(s.prompt.text).toMatch(/₹ 8,40,000 now and ₹ 2,20,000 at the end of year 1.*₹ 2,80,000 at the end of each year from year 2 to year 6.*sold for ₹ 4,00,000/s);
    // Five years of cash: 2,80,000 × 3.446 = 9,64,880; sale 2,25,600. Outlays 8,40,000 + 1,99,980. (10,39,980 − 2,25,600) ÷ 3.446 = 2,36,326.2.
    expect(values(s)).toEqual({ outs: 1_039_980, ins: 1_190_480, npv: 150_500, least: 236_326 });
    expect(all(s)).toContain('**1.14**');
    expect(all(s)).toContain('**15.60%**');
  });

  it('reinvestment', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['1,45,000 | 0.877', '2,05,000 | 0.769', '1,25,000 | 0.675', '95,000 | 0.592']);
    expect(s.prompt.text).toMatch(/put ₹ 3,70,000 into.*capital is 14%.*only 10% a year/s);
    // 1,92,995 + 2,48,050 + 1,37,500 + 95,000 = 6,73,545, × 0.592 = 3,98,738.6.
    expect(values(s)).toEqual({ pv: 425_425, npv: 55_425, end: 673_545, today: 398_739, mnpv: 28_739 });
    expect(all(s)).toContain('**16.16%**');
  });

  it('whole question', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s)).toEqual(['3,70,000 | 0.877 | 0.847', '3,90,000 | 0.769 | 0.718', '2,60,000 | 0.675 | 0.609', '3,00,000 | 0.592 | 0.516', '3,20,000 | 0.519 | 0.437']);
    expect(s.prompt.text).toMatch(/₹ 9,50,000.*rate is 25% .* is 18%.*Use 14% and 18%/s);
    // Flows: ¾ of the cash profit + 47,500: 3,25,000; 3,40,000; 2,42,500; 2,72,500; 2,87,500. Together 14,67,500, so profit 5,17,500.
    expect(values(s)).toEqual({ dep: 190_000, flow1: 325_000, mean: 103_500, low: 1_020_705, high: 933_325, size: 16_675 });
    // Back after 3 years: 9,07,500. 42,500 ÷ 2,72,500; 1,03,500 ÷ 4,75,000; 14 + 70,705 ÷ 87,380 × 4.
    for (const x of ['3.16 years', '21.79%', '17.24%', '0.98', '−₹ 16,675']) expect(all(s)).toContain(`**${x}**`);
  });
});
