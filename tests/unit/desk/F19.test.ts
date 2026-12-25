import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F19';
import type { DeskSheet } from '@/desk/types';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');

describe('answers hold together over many seeds', () => {
  it('one project: the cash after payback is the total profit, and the verdict follows the two tests', () => {
    const verdicts = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s);
      expect(v.after).toBeCloseTo(5 * v.mean!, 6);
      const years = Number(/= \*\*(\d\.\d\d) years/.exec(all(s))![1]);
      const [limit, target] = [Number(/within (\d) years/.exec(s.prompt.text)![1]), Number(/least (\d+)%/.exec(s.prompt.text)![1])];
      const passes = [years <= limit, (v.mean! / v.base!) * 100 >= target].filter(Boolean).length;
      const said = /So the project (passes both|passes only|fails both)/.exec(all(s))![1]!;
      verdicts.add(said);
      expect(said).toBe(['fails both', 'passes only', 'passes both'][passes]);
    });
    expect(verdicts.size).toBe(3);
  });

  it('rivals: the advice follows net present value, and either machine may win', () => {
    let [a, b] = [0, 0];
    sweep(unit(2), (s) => {
      const v = values(s);
      const best = v.npvB! > v.npvA! ? 'B' : 'A';
      if (best === 'A') a += 1;
      else b += 1;
      expect(all(s)).toContain(`**machine ${best}**`);
    });
    expect(Math.min(a, b)).toBeGreaterThan(5);
  });

  it('targets: the proof gives a cash flow and a profit that meet both rules', () => {
    const deciding = new Set<string>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const flow = line(s, /^Proof/, /^Cash flow after tax/, 1);
      const profit = line(s, /^Proof/, /^Profit after tax/, 1);
      const target = Number(/least (\d+)%/.exec(s.prompt.text)![1]);
      expect(flow).toBeGreaterThanOrEqual(v.flow! - 0.01);
      expect((profit / v.base!) * 100).toBeGreaterThanOrEqual(target - 1e-9);
      deciding.add(/rule on (payback|return) asks for more/.exec(all(s))![1]!);
    });
    expect(deciding.size).toBe(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('one project', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['5,60,000', '4,40,000', '2,60,000', '3,40,000', '3,80,000']);
    expect(s.prompt.text).toMatch(/for ₹ 9,50,000.*₹ 1,40,000 is also.*sold for ₹ 1,00,000.*rate is 40%.*within 3 years.*least 25%/s);
    // 60% of cash profit plus 40% of 1,70,000: 4,04,000 + 3,32,000 + 2,24,000 = 9,60,000. Total cash profit 19,80,000 less 8,50,000 written off, × 0.6 = 6,78,000.
    expect(values(s)).toEqual({ dep: 170_000, flow1: 404_000, before: 960_000, after: 678_000, mean: 135_600, base: 665_000 });
    // 130 ÷ 272 = 0.478; 1,356 ÷ 6,650 = 20.39%; 1,356 ÷ 10,900 = 12.44%.
    for (const x of ['**3.48 years**', '**20.39%**', '**12.44%**', 'fails both']) expect(all(s)).toContain(x);
  });

  it('rivals', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['1,90,000 | 0.893', '2,60,000 | 0.797', '3,30,000 | 0.712', '4,00,000 | 0.636', '3,60,000 | 0.567', '3,80,000 | 0.507']);
    expect(s.prompt.text).toMatch(/costs ₹ 9,00,000.*₹ 3,60,000 a year.*is 3\.605/s);
    // 9 ÷ 3.6 = 2.5 years. A: 12,97,800 − 9,00,000. B: 19,20,000 − 9,00,000 over 6; 1,69,670 + 2,07,220 + 2,34,960 + 2,54,400 + 2,04,120 + 1,92,660.
    expect(values(s)).toEqual({ months: 30, meanB: 170_000, npvA: 397_800, pvB: 1_263_030, npvB: 363_030, extra: 34_770 });
    expect(all(s)).toContain('**3.30 years**');
  });

  it('targets', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toMatch(/₹ 12,00,000 to make.*last 8 years.*₹ 2,40,000.*₹ 20\. .*₹ 1,00,000 a year.*rate is 20%.*within 5 years.*least 12%/s);
    // Profit after tax 2,40,000 − 1,20,000 = 1,20,000; before tax 1,50,000; cash 2,70,000. Return: 86,400 ÷ 0.8 + 1,20,000.
    expect(values(s)).toEqual({ flow: 240_000, byPayback: 270_000, base: 720_000, byReturn: 228_000, units: 18_500 });
  });
});
