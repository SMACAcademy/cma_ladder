import { describe, expect, it } from 'vitest';
import { pack } from '@/content/D/D06.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/D/D06';
import { answerOf, at, build, cap, n, templateSuite } from './C01.suite';
import { dataChecks, rowsOf, total } from './D01.kit';

describe('D06 charts, tables and tools: templates', () => {
  const figures = {
    // The calendar is walked day by day.
    'D06.last-day-of-a-plan': (q: McqQuestion) => {
      const left = rowsOf(q).map((r) => n(r[1]));
      let day = 0;
      while (left.some((x) => x > 0)) {
        day += 1;
        if (left[0]! > 0 || left[1]! > 0) { left[0]! -= 1; left[1]! -= 1; } else if (left[2]! > 0) left[2]! -= 1; else left[3]! -= 1;
      }
      return day;
    },
    // Areas per lakh of profit have to be equal.
    'D06.radius-of-a-fair-bubble': (q: McqQuestion) => {
      const [small, r, big] = [cap(q, /A profit of ₹ ([\d,]+) lakh/), cap(q, /radius of (\d+) mm/), cap(q, /for a profit of ₹ ([\d,]+) lakh/)];
      return Math.sqrt((big * ((Math.PI * r ** 2) / small)) / Math.PI);
    },
    'D06.part-of-a-stacked-bar': (q: McqQuestion) => {
      const name = /the part “(.+?)”/.exec(q.prompt.text)![1]!;
      return (100 * at(q, name)) / total(rowsOf(q).map((r) => n(r[1])));
    },
    'D06.share-read-from-a-crosstab': (q: McqQuestion) => {
      const [, row, way] = /bills of (\w+) was paid (?:in|by|on) (\w+)/.exec(q.prompt.text)!;
      const c = 1 + ['cash', 'card', 'credit'].indexOf(way!);
      const rows = rowsOf(q);
      for (const r of rows) expect(n(r[1]) + n(r[2]) + n(r[3])).toBe(n(r[4]));
      for (const k of [1, 2, 3, 4]) expect(total(rows.slice(0, 3).map((r) => n(r[k])))).toBe(n(rows[3]![k]));
      return (100 * at(q, row!, c)) / at(q, row!, 4);
    },
    'D06.how-many-times-as-long': (q: McqQuestion) => {
      const [a, b, s] = [cap(q, /were ₹ (\d+) lakh last/), cap(q, /and ₹ (\d+) lakh this/), cap(q, /begins at ₹ (\d+) lakh/)];
      return (b - s) / (a - s);
    },
    'D06.lines-that-start-at-100': (q: McqQuestion) => {
      const row = rowsOf(q).find((r) => r[0]!.toLowerCase() === /line of the (\w+) division/.exec(q.prompt.text)![1])!;
      return (100 * n(row[2])) / n(row[1]);
    },
  };
  templateSuite(templates, { atLeast: 20, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'], figures });
  dataChecks(templates, pack, Object.keys(figures));

  it('the direction of the dots follows from the pairs, by counting pairs of cases', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D06.what-a-scatter-plot-shows', seed);
      const pts = rowsOf(q).map((r) => [n(r[1]), n(r[2])] as const).sort((a, b) => a[0] - b[0]);
      const tau = (ps: typeof pts) => { let t = 0; let m = 0; ps.forEach((a, i) => ps.slice(i + 1).forEach((b) => { t += Math.sign(b[1] - a[1]); m += 1; })); return t / m; };
      const all = tau(pts);
      const got = answerOf(q);
      seen.add(got);
      if (/rise to the right/.test(got)) expect(all).toBeGreaterThan(0.75);
      else if (/fall to the right/.test(got)) expect(all).toBeLessThan(-0.75);
      else if (/rise at first/.test(got)) { expect(tau(pts.slice(0, 4))).toBe(1); expect(tau(pts.slice(3))).toBe(-1); } else expect(Math.abs(all)).toBeLessThan(0.45);
    }
    expect(seen.size).toBe(4);
  });

  it('the highest rate is not where the largest number is', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D06.which-row-has-the-highest-rate', seed);
      const rows = rowsOf(q).map((r) => ({ name: r[0]!, rate: n(r[2]) / n(r[1]), many: n(r[2]) }));
      expect(rows.sort((a, b) => b.rate - a.rate)[0]!.name).toBe(answerOf(q));
      expect(rows.sort((a, b) => b.many - a.many)[0]!.name).not.toBe(answerOf(q));
    }
  });

  it('asks for every chart', () => {
    for (const id of ['D06.which-chart-suits', 'D06.which-special-chart']) expect(new Set(Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)))).size, id).toBe(5);
  });
});
