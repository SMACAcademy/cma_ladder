import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C47.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C47';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rowsOf = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(String));

describe('C47 economic value added and scorecards: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C47.capital-behind-an-eva': (q) => (100 * (rs(q)[0] ?? NaN)) / ((pc(q)[0] ?? NaN) - (pc(q)[1] ?? NaN)),
      'C47.cost-of-equity-from-beta': (q) => (pc(q)[0] ?? NaN) + cap(q, /beta of ([\d.]+)/) * ((pc(q)[1] ?? NaN) - (pc(q)[0] ?? NaN)),
      'C47.weighted-average-cost': (q) => {
        const [ke = NaN, i = NaN, t = NaN] = pc(q);
        const [e, d] = [at(q, 'Shareholders’ funds'), at(q, 'Loans')];
        return ke + (d / (e + d)) * (i - (i * t) / 100 - ke);
      },
      'C47.eva-of-a-year': (q) => (rs(q)[0] ?? NaN) * (1 - (pc(q)[0] ?? NaN) / 100) - ((rs(q)[1] ?? NaN) * (pc(q)[1] ?? NaN)) / 100,
      'C47.eva-from-net-profit': (q) => {
        const [net = NaN, i = NaN] = rs(q);
        const [t = NaN, k = NaN] = pc(q);
        return net + i - (i * t) / 100 - (k / 100) * (at(q, 'Shareholders’ funds') + at(q, 'Loans'));
      },
      'C47.eva-from-total-assets': (q) => {
        const [a = NaN, c = NaN, p = NaN] = rs(q);
        return p - ((pc(q)[0] ?? NaN) / 100) * (a - c);
      },
      'C47.eva-from-financial-leverage': (q) => {
        const [d = NaN, e = NaN] = rs(q);
        const [r = NaN, t = NaN, k = NaN] = pc(q);
        const l = cap(q, /is ([\d.]+) times/);
        const pbit = (l * d * r) / 100 / (l - 1);
        return pbit * (1 - t / 100) - (k / 100) * (d + e);
      },
      'C47.eva-from-first-figures': (q) => {
        const [rf = NaN, m = NaN, t = NaN] = pc(q);
        const [[, p], [, e], [name, d]] = rowsOf(q) as [string[], string[], string[]];
        const ke = rf + m * cap(q, /its shares is ([\d.]+)\./);
        return (1 - t / 100) * (n(p) - (n(d) * n(name)) / 100) - (n(e) * ke) / 100;
      },
      'C47.eva-with-research-as-investment': (q) => {
        const [r = NaN, p = NaN, c = NaN] = rs(q);
        const [y, k] = [cap(q, /over (\d+) years/), (pc(q)[0] ?? NaN) / 100];
        return p + (r * (y - 1)) / y - k * (c + r);
      },
      'C47.operating-profit-for-an-eva-target': (q) => (100 * ((rs(q)[0] ?? NaN) + ((rs(q)[1] ?? NaN) * (pc(q)[0] ?? NaN)) / 100)) / (100 - (pc(q)[1] ?? NaN)),
      'C47.which-plan-adds-most-value': (q) => {
        const k = (pc(q)[0] ?? NaN) / 100;
        return `Plan ${rowsOf(q).map((r) => [r[0]!, n(r[2]) - k * n(r[1])] as const).reduce((a, b) => (b[1] > a[1] ? b : a))[0]}`;
      },
      'C47.score-from-four-perspectives': (q) => rowsOf(q).reduce((a, r) => a + (n(r[1]) / 100) * n(r[2]), 0),
      'C47.bonus-between-threshold-and-target': (q) => {
        const s = cap(q, /scored (\d+) points/);
        const p = rowsOf(q).map((r) => [n(r[1]), n(r[2])] as [number, number]);
        const hi = p.findIndex((x) => x[0] > s);
        const [a, b] = [p[hi - 1]!, p[hi]!];
        return a[1] + ((s - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
      },
      'C47.bonus-bank-of-a-manager': (q) => {
        const part = /one-third/.test(q.prompt.text) ? 3 : 4;
        const s = (pc(q)[0] ?? NaN) / 100;
        let balance = s * (rs(q)[0] ?? NaN);
        balance -= balance / part;
        return (balance - s * (rs(q)[1] ?? NaN)) / part;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('research raises the figure only while the write-offs lag behind the spending', () => {
    // 4 lakh a year over 4 years: in the first year 1 lakh is written off, from the fourth 4 × 1 lakh.
    const addedBack = (year: number) => 4 - Math.min(year, 4);
    expect([1, 2, 3, 4, 5].map(addedBack)).toEqual([3, 2, 1, 0, 0]);
    const text = JSON.stringify(pack);
    expect(text).toContain('the write-offs in time equal the spending');
    expect(text).not.toContain('As long as research goes on');
  });

  it('the reason after a wrong choice does not claim that the label fits here', () => {
    for (let seed = 1; seed <= 60; seed++) for (const e of build<McqQuestion>(templates, 'C47.how-does-it-raise-value-added', seed).errors) expect(e.why).toMatch(/^That is so when/);
  });

  it('the best plan is neither the one with the most profit nor the one with the highest rate', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'C47.which-plan-adds-most-value', seed);
      const rows = rowsOf(q).map((r) => ({ id: `Plan ${r[0]}`, p: n(r[2]), r: n(r[2]) / n(r[1]) }));
      const top = (f: (x: (typeof rows)[number]) => number) => rows.reduce((a, b) => (f(b) > f(a) ? b : a)).id;
      expect([top((x) => x.p), top((x) => x.r)]).not.toContain(answerOf(q));
    }
  });
});
