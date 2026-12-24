import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V08';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const cell = (x: string) => (/^[(−]/.test(x.replace(/\*/g, '')) ? -1 : 1) * Number(x.replace(/[^\d.]/g, ''));
const last = (s: DeskSheet) => s.answer.at(-1)!.text;
const share = (s: string, re: RegExp) => Number(re.exec(s)![1]);

describe('worked by hand from the printed figures', () => {
  it('eight paths: chances add up to 1, the average of year sums agrees, both verdicts come up', () => {
    const [seen, split] = [new Set<boolean>(), new Set<boolean>()];
    sweep(unit(1), (s) => {
      const c = values(s);
      const rows = s.answer[0]!.tables![0]!.rows.slice(0, 8);
      expect(rows.reduce((a, r) => a + Number(r[1]), 0)).toBeCloseTo(1, 9);
      // The expected NPV once more, year by year, with the chance of a high year seen from today.
      const t = s.prompt.text;
      const [p, h, l] = [/Year 1 is high with a chance of (0\.\d)/, /next one is high with a chance of (0\.\d)/, /chance is only (0\.\d)/].map((r) => share(t, r)) as [number, number, number];
      let [high, npv] = [p, -cell(/₹ [\d,]+/.exec(t)![0])];
      for (const r of s.prompt.tables![0]!.rows) {
        npv += (high * cell(r[1]!) + (1 - high) * cell(r[2]!)) * Number(r[3]);
        high = high * h + (1 - high) * l;
      }
      expect(Math.abs(npv - c.mean!)).toBeLessThanOrEqual(0.6);
      expect(rows.filter((r) => cell(r[2]!) < 0).reduce((a, r) => a + Number(r[1]), 0)).toBeCloseTo(c.lose! / 1000, 9);
      seen.add(last(s).includes('**Accept the plan.**'));
      split.add(last(s).includes('leads to the same verdict'));
    });
    expect(seen.size).toBe(2);
    expect(split.size).toBe(2);
  });

  it('open years: the highest outlay just meets the wish of the board', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      expect(Math.abs((c.pv! - c.top!) / c.sd! - 1.28)).toBeLessThan(0.0001);
      expect(c.neg!).toBeLessThan(5000);
      const outlay = cell(/₹ [\d,]+/.exec(s.prompt.text)![0]);
      expect(c.neg! <= 1000 || c.top! < outlay).toBe(true);
      seen.add(/\*\*(Agree|Refuse)/.exec(last(s))![1]! + String(c.top! > outlay));
    });
    expect(seen.size).toBe(3);
  });

  it('rivals: the linked plan promises more and wins only within the rule', () => {
    const wins = { A: 0, B: 0 };
    sweep(unit(3), (s) => {
      const c = values(s);
      const [a, b] = [share(s.answer[2]!.text, /A: .*= \*\*([\d.]+)%/), share(s.answer[2]!.text, /B: .*= \*\*([\d.]+)%/)];
      expect(b).toBeLessThanOrEqual(5);
      const w = /\*\*Choose Plan ([AB])/.exec(last(s))![1] as 'A' | 'B';
      expect(w === 'A').toBe(a <= 5);
      expect(c.ma!).toBeGreaterThan(c.mb!);
      expect(c.sa! / c.ma!).toBeGreaterThan(c.sb! / c.mb!);
      wins[w]++;
    });
    expect(Math.min(wins.A, wins.B)).toBeGreaterThan(40);
  });

  it('guarantee: taken, not needed and not enough all come up', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => {
      const c = values(s);
      expect(Math.hypot(c.open!, c.fixed!)).toBeCloseTo(c.sd!, -1);
      expect(c.after!).toBeLessThan(c.mean!);
      seen.add(/\*\*(Carry out the plan with |Carry out the plan without |Do not)/.exec(last(s))![1]!);
    });
    expect(seen.size).toBe(3);
  });
});
