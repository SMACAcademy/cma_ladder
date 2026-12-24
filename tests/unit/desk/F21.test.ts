import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F21';
import type { DeskSheet } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const n = (x: string | undefined) => Number((x ?? '').replace(/,/g, ''));
const printedTable = (s: DeskSheet, i = 0) => s.prompt.tables![i]!.rows.map((r) => r.join(' | '));

describe('answers hold together over many seeds', () => {
  it('rivals: the higher rate and the higher value fall on different sides, and the crossover lies between', () => {
    sweep(unit(1), (s) => {
      const v = values(s);
      const [k, k2] = [/cost of capital is (\d+)%/, /cost of capital were (\d+)%/].map((re) => Number(re.exec(s.prompt.text)![1])) as [number, number];
      expect(v.large!).toBeGreaterThan(v.small!);
      expect(k).toBeLessThan(v.cross!);
      expect(k2).toBeGreaterThan(v.cross!);
      expect(v.irr!).toBeGreaterThan(v.cross!);
      // The rate of the large one lies between the crossover rate and that of the small one.
      const [low, high] = /between (\d+)% and (\d+)%/.exec(all(s))!.slice(1).map(Number) as [number, number];
      expect(low).toBeGreaterThanOrEqual(v.cross!);
      expect(high).toBeLessThanOrEqual(v.irr!);
    });
  });

  it('budget: splitting beats whole projects, and both stay below the total without a limit', () => {
    sweep(unit(2), (s) => {
      const v = values(s);
      const budget = n(/has ₹ ([\d,]+)/.exec(s.prompt.text)![1]);
      expect(v.split!).toBeGreaterThan(v.whole!);
      expect(v.all!).toBeGreaterThan(v.split!);
      const sets = s.answer.flatMap((a) => a.tables ?? []).find((t) => t.head[0] === 'Set')!.rows;
      expect(n(sets[0]![2])).toBe(v.whole);
      expect(sets.every((r) => n(r[1]) <= budget)).toBe(true);
      expect(sets.some((r) => r[0]!.includes('order of the index') && n(r[2]) < v.whole!) || sets.length === 4).toBe(true);
    });
  });

  it('lives: both methods name the same make, and either may win', () => {
    const won = { X: 0, Y: 0 };
    sweep(unit(3), (s) => {
      const v = values(s);
      const best = v.yearX! < v.yearY! ? 'X' : 'Y';
      won[best] += 1;
      expect(v.chain! < v.pvY! ? 'X' : 'Y').toBe(best);
      expect(all(s)).toContain(`**make ${best}**`);
    });
    expect(Math.min(won.X, won.Y)).toBeGreaterThan(5);
  });

  it('group: the average of the divisions’ rates is that of the group, and both verdicts turn round', () => {
    sweep(unit(4), (s) => {
      const v = values(s);
      const [w, group, low] = [/makes up (\d+)%/, /of the group is (\d+)%/, /trade have a cost of capital of (\d+)%/].map((re) => Number(re.exec(s.prompt.text)![1])) as [number, number, number];
      expect((w * low + (100 - w) * v.rate!) / 100).toBeCloseTo(group, 8);
      expect(v.gain! + v.loss!).toBeCloseTo(v.cost!, 6);
      expect(low).toBeLessThan(group);
    });
  });
});

describe('the whole exam question on timing', () => {
  it('is set for 14 marks, and the other units for 7', () => {
    expect(units.map((u) => u.marks)).toEqual([7, 7, 7, 7, 14]);
  });

  it('the two measures disagree, and the crossover lies between the cost of capital and both rates of return', () => {
    sweep(unit(5), (s) => {
      const v = values(s);
      const k = Number(/cost of capital is (\d+)%/.exec(s.prompt.text)![1]);
      const [e, l, cross] = [...all(s).matchAll(/× \d+ = \*\*(\d+\.\d\d)%/g)].map((m) => Number(m[1])) as [number, number, number];
      expect(v.l1!).toBeGreaterThan(v.e1!);
      expect(e).toBeGreaterThan(l);
      expect(cross).toBeGreaterThan(k);
      expect(cross).toBeLessThan(l);
      // Exact rates, by halving, rank the two in the same way as the interpolated ones.
      const outlay = n(/costs ₹ ([\d,]+) now/.exec(s.prompt.text)![1]);
      const exact = (c: number) => {
        let [a, b] = [0, 60];
        for (let i = 0; i < 60; i += 1) {
          const m = (a + b) / 2;
          if (s.prompt.tables![0]!.rows.reduce((pv, r, y) => pv + n(r[c]) / (1 + m / 100) ** (y + 1), 0) > outlay) a = m;
          else b = m;
        }
        return a;
      };
      expect(exact(1)).toBeGreaterThan(exact(2));
      expect(Math.abs(exact(1) - e)).toBeLessThan(1);
      expect(Math.abs(exact(2) - l)).toBeLessThan(1);
    });
  });
});

describe('worked by hand from the printed figures', () => {
  it('rivals', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/costs ₹ 2,42,100 and brings in ₹ 90,000.*costs ₹ 7,28,020 and brings in ₹ 2,50,000.*capital is 10%.*were 14%/s);
    expect(printedTable(s)).toEqual(['10% | 3.170', '12% | 3.037', '14% | 2.914', '16% | 2.798', '18% | 2.690', '20% | 2.589']);
    // 2,85,300 − 2,42,100; 7,92,500 − 7,28,020; 2,42,100 ÷ 90,000 = 2.69; 4,85,920 ÷ 1,60,000 = 3.037.
    expect(values(s)).toEqual({ small: 43_200, large: 64_480, extra: 21_280, irr: 18, cross: 12, ahead: 19_680 });
    // At 14%: 2,62,260 − 2,42,100 = 20,160 against 7,28,500 − 7,28,020 = 480.
    expect(all(s)).toContain('ahead by ₹ 19,680');
  });

  it('budget', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toMatch(/₹ 9,50,000.*factor is 3\.889/s);
    expect(printedTable(s)).toEqual(['A | 5,00,000 | 1,10,000', 'B | 2,00,000 | 70,000', 'C | 6,00,000 | 1,85,000', 'D | 5,00,000 | 1,50,000', 'E | 3,00,000 | 1,10,000']);
    // B 72,230, C 1,19,465, D 83,350, E 1,27,790. E and B in full, then 4,50,000 of C: ¾ × 1,19,465 = 89,599. Whole: C and E.
    expect(values(s)).toEqual({ top: 127_790, all: 402_835, split: 289_619, whole: 247_255, lost: 42_364, limit: 155_580 });
  });

  it('lives', () => {
    const s = deskSheet(unit(3), 11);
    expect(printedTable(s)).toEqual(['Price, paid now | 2,00,000 | 3,00,000', 'Running cost at the end of each year | 95,000 | 40,000', 'Sale price at the end of its life | 10,000 | 50,000']);
    expect(printedTable(s, 1)).toEqual(['3 | 0.751', '6 | 0.564']);
    // X: 2,00,000 + 2,36,265 − 7,510. Y: 3,00,000 + 1,74,200 − 28,200. ÷ 2.487 and ÷ 4.355. 4,28,755 × 1.751 = 7,50,750.
    expect(values(s)).toEqual({ pvX: 428_755, pvY: 446_000, yearX: 172_398, yearY: 102_411, chain: 750_750 });
  });

  it('group', () => {
    const s = deskSheet(unit(4), 11);
    expect(s.prompt.text).toMatch(/makes up 25%.*is 14%.*of 8%.*₹ 7,10,000 and brings in ₹ 1,90,000 a year for 5.*₹ 10,20,000 and brings in ₹ 3,60,000 a year for 4/s);
    expect(printedTable(s).slice(0, 3)).toEqual(['8% | 3.993 | 3.312', '14% | 3.433 | 2.914', '16% | 3.274 | 2.798']);
    // (14 − 2) ÷ 0.75 = 16. 7,58,670 − 7,10,000; 7,10,000 − 6,52,270; 10,20,000 − 10,07,280.
    expect(values(s)).toEqual({ rate: 16, gain: 48_670, out: 57_730, loss: 12_720, cost: 61_390 });
  });

  it('timing', () => {
    const s = deskSheet(unit(5), 11);
    expect(s.prompt.text).toMatch(/costs ₹ 10,00,000 now.*is 8%.*Use 8% and 18%/s);
    expect(printedTable(s)).toEqual(['1 | 5,60,000 | 90,000 | 0.926 | 0.847', '2 | 3,70,000 | 1,90,000 | 0.857 | 0.718', '3 | 1,70,000 | 2,30,000 | 0.794 | 0.609', '4 | 1,20,000 | 4,10,000 | 0.735 | 0.516', '5 | 90,000 | 6,20,000 | 0.681 | 0.437']);
    // At 8%: 11,20,120 and 11,52,360. At 18%: 9,44,760 and 8,35,220.
    expect(values(s)).toEqual({ e1: 120_120, l1: 152_360, e2: 55_240, l2: 164_780, gapLow: 32_240, gapHigh: 109_540 });
    // 8 + 10 × 1,20,120 ÷ 1,75,360; 1,52,360 ÷ 3,17,140; 32,240 ÷ 1,41,780.
    for (const x of ['14.85%', '12.80%', '10.27%']) expect(all(s)).toContain(`**${x}**`);
  });
});
