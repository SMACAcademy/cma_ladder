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
});
