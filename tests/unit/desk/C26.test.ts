import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C26';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C26.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const signed = (x = '') => (/^Nil$/.test(x.replace(/\*/g, '')) ? 0 : (/adverse/.test(x) ? -1 : 1) * Number(/[\d,]+/.exec(x)![0].replace(/,/g, '')));
const variances = (s: DeskSheet, caption: string, from: number) => s.answer.flatMap((a) => a.tables ?? []).find((t) => t.caption?.startsWith(caption))!.rows.map((r) => r.slice(from).map(signed));

describe('answers hold together over many seeds', () => {
  it('workshop: the three parts make the cost variance, and both kinds of pace come up', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const [[rate = NaN], [idle = NaN], [eff = NaN], [cost = NaN]] = variances(s, 'Labour variances', 2) as [number[], number[], number[], number[]];
      expect(rate + idle + eff).toBe(cost);
      expect(idle).toBeLessThan(0);
      expect(Math.abs(idle + eff)).toBe(values(s).mixed);
      seen.add(eff > 0);
    });
    expect(seen.size).toBe(2);
  });

  it('gang: grades add up to the totals, and the totals to the cost variance', () => {
    sweep(unit(2), (s) => {
      const t = variances(s, 'Labour variances', 1);
      for (const l of t) expect(l[0]! + l[1]! + l[2]!).toBe(l[3]);
      expect(Math.abs(t.reduce((a, l) => a + l[3]!, 0))).toBe(values(s).cost);
      // The gang keeps its size, so the hours worked and the standard mix have the same total.
      expect(line(s, /^Hours of/, /^Worked: /, 4)).toBe(line(s, /^Hours of/, /^Worked, in/, 4));
    });
  });

  it('statement: standard cost, plus adverse, less favourable, gives the actual cost', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const f = (l: RegExp, c: number) => line(s, /^Statement/, l, c);
      const names = [/^Material price/, /^Material usage/, /^Labour rate/, /^Idle/, /^Labour efficiency/];
      const net = names.reduce((a, l) => a + f(l, 1) - f(l, 2), 0);
      expect(f(/^Standard cost/, 3) + net).toBe(f(/^Actual cost/, 3));
      expect(Math.abs(net)).toBe(values(s).total);
      const paid = /\*\*paid\*\*/.test(s.answer.map((a) => a.text).join('\n'));
      const [p, u, e] = [names[0]!, names[1]!, names[4]!].map((l) => f(l, 2) - f(l, 1)) as [number, number, number];
      expect(paid).toBe(p + u + e > 0);
      seen.add(paid);
    });
    expect(seen.size).toBe(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('workshop with two products', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['400 | 220', '3 hours | 5 hours', '₹ 113 an hour | ₹ 113 an hour']);
    expect(s.prompt.text).toMatch(/paid ₹ 2,55,960 for 2,370 hours\. Of these, 110 hours/);
    // At 113: hours paid 2,67,810; hours worked 2,55,380; output 2,59,900.
    expect(values(s)).toEqual({ hours: 2300, rate: 267_810 - 255_960, idle: 267_810 - 255_380, efficiency: 259_900 - 255_380, cost: 259_900 - 255_960, mixed: 267_810 - 259_900 });
  });

  it('gang', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['10 | 8 | ₹ 145 | ₹ 146', '11 | 12 | ₹ 103 | ₹ 105', '6 | 7 | ₹ 74 | ₹ 77']);
    expect(s.prompt.text).toMatch(/finish 25 metres .* paid for 48 hours, but no work could be done for 4 .* finished 1,050/);
    // A gang hour: planned 3,027; sent 2,914 at standard and 2,967 as paid.
    expect(values(s)).toEqual({
      rate: 48 * (2967 - 2914), idle: 4 * 2914, mix: 44 * (3027 - 2914), yield: 2 * 3027,
      efficiency: 44 * 2914 - 42 * 3027, cost: 48 * 2967 - 42 * 3027,
    });
  });

  it('material and labour together', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['6 kg at ₹ 70 a kg | 4,460 kg, cost ₹ 3,38,960', '5 hours at ₹ 99 an hour | 3,785 hours paid, wages ₹ 3,78,500']);
    expect(s.prompt.text).toMatch(/made 760\. .* took 10 of the hours/);
    // 4,460 kg at 76 and 3,785 h at 100. Standard 760 x 915 = 6,95,400; actual 7,17,460.
    expect(values(s)).toEqual({ price: 4460 * 6, usage: 100 * 70, rate: 3785, efficiency: 25 * 99, total: 717_460 - 695_400, net: 26_760 - 7000 - 2475 });
  });
});

describe('directions', () => {
  it('every box for a variance names the direction that the answer gives, so a wrong one cannot pass unseen', () => {
    const seen = new Set<string>();
    for (const n of [1, 2, 3])
      sweep(unit(n), (s) => {
        const text = JSON.stringify(s.answer);
        for (const c of s.checkpoints.filter((x) => /variance|variances|^Net effect/i.test(x.label) && !/^Difference/.test(x.label))) {
          const way = /, (adverse|favourable)$/.exec(c.label)?.[1];
          expect(way, c.label).toBeDefined();
          // The statement names the total as a net variance, beside its amount.
          if (c.id === 'total') expect(text).toContain(`Net ${way} variance","","","${c.value.toLocaleString('en-IN')}`);
          else expect(text, c.label).toContain(`${c.value.toLocaleString('en-IN')} ${way}`);
          seen.add(way!);
        }
      });
    expect(seen.size).toBe(2);
  });
});
