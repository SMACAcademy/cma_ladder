import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V30';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V30.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const flat = (x: string) => Number(x.replace('−', '-').replace(/[₹%,\s*]/g, ''));
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const rows = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(flat));

describe('worked by hand from the printed figures', () => {
  it('one mixture: at the best weights both shares pay the same for the risk they add', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [[e1, s1], [e2, s2]] = rows(s) as [[number, number], [number, number]];
      const rf = Number(/loans at (\d+)%/.exec(s.prompt.text)![1]);
      const r = flat(/correlation of (−?[\d.]*\d)/.exec(s.prompt.text)![1]!);
      const w = c.weight! / 100;
      const cov = r * s1 * s2;
      const [c1, c2] = [w * s1 * s1 + (1 - w) * cov, w * cov + (1 - w) * s2 * s2];
      expect((e1 - rf) / c1).toBeCloseTo((e2 - rf) / c2, 9);
      expect(w * c1 + (1 - w) * c2).toBeCloseTo(c.variance!, 6);
      const [own1, own2] = [...s.prompt.text.matchAll(/has ₹ ([\d,]+)/g)].map((m) => flat(m[1]!)) as [number, number];
      const e = w * e1 + (1 - w) * e2;
      const goals = [flat(/return of ([\d.]+)%/.exec(s.prompt.text)![1]!), flat(/and wants ([\d.]+)%/.exec(s.prompt.text)![1]!)];
      expect((c.bank! * rf + (own1 - c.bank!) * e) / own1).toBeCloseTo(goals[0]!, 4);
      expect(((own2 + c.loan!) * e - c.loan! * rf) / own2).toBeCloseTo(goals[1]!, 4);
      seen.add(`${e1} ${s1} ${e2} ${s2} ${r}`);
    });
    expect(seen.size).toBeGreaterThan(20);
  });

  it('one mixture: the two weights are mostly different, so that a mix-up shows', () => {
    let half = 0;
    sweep(unit(1), (s) => { if (values(s).weight === 50) half++; });
    expect(half).toBeLessThan(80);
  });

  it('a fund below the line: both verdicts come up', () => {
    let go = 0;
    sweep(unit(2), (s) => {
      const c = values(s);
      const rf = Number(/bills pay (\d+)%/.exec(s.prompt.text)![1]);
      const m = Number(/portfolio promises ([\d.]+)%/.exec(s.prompt.text)![1]);
      const sd = Number(/deviation of (\d+)%/.exec(s.prompt.text)![1]);
      const [own] = rows(s) as [[number, number]];
      const total = c.fund! + c.bills!;
      expect((c.fund! * sd) / total).toBeCloseTo(own[1], 6);
      expect((c.fund! * m + c.bills! * rf - total * own[0]) / 100).toBeCloseTo(c.gain!, 2);
      if (all(s).includes('**Advice: change to')) go++;
    });
    expect(go).toBeGreaterThan(60);
    expect(go).toBeLessThan(240);
  });

  it('two rates: the loan and the third fund each win in some years', () => {
    let loan = 0;
    sweep(unit(3), (s) => {
      const c = values(s);
      const own2 = flat([...s.prompt.text.matchAll(/has ₹ ([\d,]+)/g)][1]![1]!);
      const third = rows(s)[2]![0]!;
      const better = (100 * c.income2!) / own2 > third;
      expect(all(s).includes('with a loan.** It promises')).toBe(better);
      // At the limit rate both ways give the same.
      const limit = Number(/= \*\*([\d.]+)%\*\* for the loan/.exec(all(s))![1]);
      const asked = Number(/asks ([\d.]+)% for/.exec(s.prompt.text)![1]);
      expect(limit > asked).toBe(better);
      if (better) loan++;
    });
    expect(loan).toBeGreaterThan(60);
    expect(loan).toBeLessThan(240);
  });
});
