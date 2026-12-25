import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F21.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/F/F21';
import { build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { add, financeChecks } from './finance.kit';

interface P { name: string; cost: number; npv: number }
const projects = (q: Question): P[] => q.prompt.tables![0]!.rows.map((r) => ({ name: r[0]!, cost: n(r[1]), npv: r[2]!.includes('−') ? -n(r[2]) : n(r[2]) }));
/** Every set of the projects, by taking or leaving each in turn. */
const subsets = (ps: readonly P[]): P[][] => ps.reduce<P[][]>((all, p) => [...all, ...all.map((x) => [...x, p])], [[]]);
const best = (sets: P[][], budget: number) => sets.filter((x) => add(x.map((p) => p.cost)) <= budget).sort((a, b) => add(b.map((p) => p.npv)) - add(a.map((p) => p.npv)))[0]!;
const row = (q: Question, first: string, c = 1) => n(q.prompt.tables![0]!.rows.find((r) => r[0] === first)![c]);
const signed = (x: number) => `${x < 0 ? '−' : ''}₹ ${Math.abs(Math.round(x)).toLocaleString('en-IN')}`;
const verdict = (x: number) => `${x > 0 ? 'Accept' : 'Reject'}, as NPV is ${signed(x)}`;

describe('F21 choosing projects: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F21.npv-of-the-extra-outlay': (q) => {
        const [S, s, L, l] = rs(q) as [number, number, number, number];
        return Math.round((l - s) * cap(q, /years is (\d\.\d+)/) - (L - S));
      },
      'F21.value-for-each-year': (q) => {
        const x = rs(q)[0]! / row(q, String(cap(q, /lasts (\d+) years/)));
        expect(x).toBeGreaterThan(rs(q)[0]! / cap(q, /lasts (\d+) years/));
        return Math.round(x);
      },
      'F21.rate-of-the-other-division': (q) => {
        const [w, group, a] = pc(q) as [number, number, number];
        // The distances from the group’s rate balance.
        return group + ((group - a) * w) / (100 - w);
      },
      'F21.rate-where-two-npvs-meet': (q) => {
        const [S, s, L, l] = rs(q) as [number, number, number, number];
        const gaps = q.prompt.tables![0]!.rows.map((r) => [r[0]!, Math.abs(s * n(r[1]) - S - (l * n(r[1]) - L))] as const);
        return [...gaps].sort((a, b) => a[1] - b[1])[0]![0];
      },
      'F21.npv-from-a-split-budget': (q) => {
        // Hand out the budget in steps of ₹ 50,000, each to the project with the best return that still has room.
        const ps = projects(q).map((p) => ({ ...p, room: p.cost / 50_000 }));
        let total = 0;
        for (let k = 0; k < rs(q)[0]! / 50_000; k += 1) {
          const p = ps.filter((x) => x.room > 0).sort((a, b) => b.npv / b.cost - a.npv / a.cost)[0]!;
          p.room -= 1;
          total += (p.npv * 50_000) / p.cost;
        }
        return Math.round(total);
      },
      'F21.best-set-of-whole-projects': (q) => {
        const l = best(subsets(projects(q)), rs(q)[0]!).map((p) => p.name);
        return `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
      },
      'F21.best-use-of-a-budget-with-conditions': (q) => {
        const sets = subsets(projects(q)).filter((x) => {
          const has = x.map((p) => p.name).join('');
          return has.includes('E') && !(has.includes('A') && has.includes('B'));
        });
        return add(best(sets, rs(q)[0]!).map((p) => p.npv));
      },
      'F21.which-life-gives-more-a-year': (q) => {
        const [p, qq] = rs(q) as [number, number];
        const d = Math.round(p / cap(q, /factor for \d years is (\d\.\d+)/)) - Math.round(qq / cap(q, /that for \d years is (\d\.\d+)/));
        return `${d > 0 ? 'P' : 'Q'}, by ${signed(Math.abs(d))} a year`;
      },
      'F21.npv-over-a-common-life': (q) => {
        const [life, times] = [cap(q, /lasts (\d+) years and/), cap(q, /bought (\d+) times/)];
        return add(Array.from({ length: times }, (_, i) => rs(q)[0]! * (i === 0 ? 1 : row(q, String(i * life)))));
      },
      'F21.cost-of-six-years-of-service': (q) => {
        const [px, rx, py, ry] = rs(q) as [number, number, number, number];
        const f = (y: number) => cap(q, new RegExp(`(\\d\\.\\d+) for year ${y}`));
        const run = cap(q, /6 years is (\d\.\d+)/);
        const d = Math.round(py + py * f(3) + ry * run) - Math.round(px + px * f(2) + px * f(4) + rx * run);
        expect(Math.abs(d)).toBeGreaterThan(0);
        const exact = Math.round(py + py * f(3) + ry * run - px - px * f(2) - px * f(4) - rx * run);
        return `${d > 0 ? 'X' : 'Y'}, with ${signed(Math.abs(exact))} less`;
      },
      'F21.verdict-at-the-right-rate': (q) => {
        const own = pc(q)[1]!;
        const [cost, cash] = rs(q) as [number, number];
        const f = n(new RegExp(`(\\d\\.\\d+) at ${own}%`).exec(q.prompt.text)![1]);
        return verdict(cash * f - cost);
      },
      'F21.npv-at-a-rate-set-by-payback': (q) => {
        const [cost, cash] = rs(q) as [number, number];
        const years = cap(q, /lasts (\d+) years/);
        const t = pc(q)[0]! / 100;
        const flow = cash * (1 - t) + (cost / years) * t;
        const line = 3 * flow >= cost ? 0 : 4 * flow >= cost ? 1 : 2;
        return verdict(flow * n(q.prompt.tables![0]!.rows[line]![2]) - cost);
      },
      'F21.pv-of-tax-saved-on-a-loan': (q) => {
        const [rate, tax] = pc(q) as [number, number];
        const f = q.prompt.tables![0]!.rows.map((r) => n(r[1]));
        let [owed, total] = [rs(q)[0]!, 0];
        for (const x of f) {
          total += ((owed * rate) / 100) * (tax / 100) * x;
          owed -= rs(q)[0]! / f.length;
        }
        expect(owed).toBeCloseTo(0, 6);
        return Math.round(total);
      },
      'F21.adjusted-present-value': (q) => {
        const [cost, cash, loan] = rs(q) as [number, number, number];
        const [kd, issue, ke, tax] = pc(q) as [number, number, number, number];
        const f = (k: number) => n(new RegExp(`(\\d\\.\\d+) at ${k}%`).exec(q.prompt.text)![1]);
        const raised = ((cost - loan) * 100) / (100 - issue);
        const x = cash * f(ke) - cost - (raised - (cost - loan)) + loan * (kd / 100) * (tax / 100) * f(kd);
        return `${x > 0 ? 'Accept' : 'Reject'}, as it is ${signed(x)}`;
      },
    },
  });
  financeChecks(templates, pack);

  it('the order of the index is never said to leave money idle when it uses the whole budget', () => {
    let seen = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const text = JSON.stringify(build<McqQuestion>(templates, 'F21.best-use-of-a-budget-with-conditions', seed));
      expect(text).not.toContain('leaves money idle');
      if (text.includes('in order of the profitability index')) seen += 1;
    }
    expect(seen).toBeGreaterThan(20);
  });
});
