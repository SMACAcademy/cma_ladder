import { describe, expect, it } from 'vitest';
import { pack } from '@/content/D/D05.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/D/D05';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { dataChecks, rowsOf, total } from './D01.kit';

describe('D05 presenting data: templates', () => {
  const figures = {
    'D05.target-reached-so-far': (q: McqQuestion) => {
      const [year, months, done] = [cap(q, /is ([\d,]+) /), cap(q, /After (\d+) months/), cap(q, /months, ([\d,]+) have/)];
      return (100 * (done / months)) / (year / 12);
    },
    'D05.points-or-per-cent': (q: McqQuestion) => {
      const [old, now] = [cap(q, /from ([\d.]+)%/), cap(q, /to ([\d.]+)%/)];
      expect(/went up/.test(q.prompt.text)).toBe(now > old);
      return (100 * Math.abs(now - old)) / old;
    },
    'D05.pace-needed-to-reach-the-goal': (q: McqQuestion) => {
      const [goal, months, done] = [cap(q, /win ([\d,]+) customers/), cap(q, /After (\d+) months/), cap(q, /has won ([\d,]+)\./)];
      let x = 0;
      while (done + ((12 - months) * x) / 10 < goal - 1e-9) x += 1;
      return x / 10;
    },
    'D05.weighted-score-with-a-cap': (q: McqQuestion) => {
      const rows = rowsOf(q).map((r) => r.slice(1).map((x) => n(x)) as [number, number, number]);
      expect(total(rows.map((r) => r[0]))).toBe(100);
      return total(rows.map(([w, t, a]) => w * (a > 1.2 * t ? 1.2 : a / t)));
    },
  };
  templateSuite(templates, { atLeast: 20, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'], figures });
  dataChecks(templates, pack, Object.keys(figures));

  it('one figure alone is red, one is amber and two are green', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D05.which-figure-turns-red', seed);
      const miss = rowsOf(q).map((r) => ({ name: r[0], by: (/least/.test(r[1]!) ? 1 : -1) * (n(/\d+/.exec(r[1]!)![0]) - n(/\d+/.exec(r[3]!)![0])), limit: n(r[2]) }));
      expect(miss.filter((m) => m.by > m.limit).map((m) => m.name)).toEqual([answerOf(q)]);
      expect([miss.filter((m) => m.by > 0 && m.by <= m.limit).length, miss.filter((m) => m.by <= 0).length]).toEqual([1, 2]);
    }
  });

  it('asks for every question of the architect, every step and every dashboard', () => {
    for (const [id, many] of [['D05.which-question-of-the-architect', 6], ['D05.which-step-of-the-work', 6], ['D05.which-dashboard', 4], ['D05.which-aim-of-presentation', 4]] as const) {
      expect(new Set(Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)))).size, id).toBe(many);
    }
  });
});
