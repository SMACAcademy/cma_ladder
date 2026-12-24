import { describe, expect, it } from 'vitest';
import { pack } from '@/content/D/D04.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/D/D04';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { dataChecks, numbers, rowsOf, total } from './D01.kit';

describe('D04 cleaning and validation: templates', () => {
  const figures = {
    'D04.mean-without-double-entries': (q: McqQuestion) => {
      const [entries, sum, bill, times] = [cap(q, /has (\d+) entries/), cap(q, /total of ₹ ([\d,]+)/), cap(q, /bill of ₹ ([\d,]+)/), cap(q, /entered (\d) times/)];
      // Take the bill out altogether, then put it back once.
      return (sum - times * bill + bill) / (entries - times + 1);
    },
    'D04.total-after-cleaning': (q: McqQuestion) => {
      const odd = /come to light: (\w+) reported/.exec(q.prompt.text)![1];
      return total(rowsOf(q).map((r) => n(r[1]) * (r[0] === odd ? 1000 : 1))) - cap(q, /sale of ₹ ([\d,]+)/);
    },
    'D04.how-many-deviations-away': (q: McqQuestion) => {
      const [mean, sd, x] = numbers(q) as [number, number, number];
      let z = 0;
      while (mean + (z * sd) / 10 < x - 1e-9) z += 1;
      return z / 10;
    },
    'D04.upper-limit-by-quartiles': (q: McqQuestion) => {
      const xs = q.prompt.text.split('\n')[1]!.replace('.', '').split(', ').map(Number).sort((a, b) => a - b);
      expect(xs).toHaveLength(11);
      return xs[8]! + 1.5 * (xs[8]! - xs[2]!);
    },
    'D04.share-of-complete-records': (q: McqQuestion) => {
      const [all, a, b, both] = numbers(q) as [number, number, number, number];
      return ((all - (a - both) - (b - both) - both) / all) * 100;
    },
    'D04.total-with-gaps-filled': (q: McqQuestion) => total(rowsOf(q).map((r) => (n(r[3]) / n(r[2])) * n(r[1]))),
  };
  templateSuite(templates, { atLeast: 22, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'], figures });
  dataChecks(templates, pack, Object.keys(figures));

  it('asks for every fault and every check', () => {
    for (const [id, many] of [['D04.which-fault-in-the-data', 5], ['D04.which-validation-check', 6]] as const) {
      expect(new Set(Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)))).size, id).toBe(many);
    }
  });

  it('the scenes on mean, median and spread hold when worked out', () => {
    const mean = (x: number[]) => total(x) / x.length;
    const mid = (x: number[]) => [...x].sort((a, b) => a - b)[(x.length - 1) / 2]!;
    const sd = (x: number[]) => Math.sqrt(mean(x.map((v) => (v - mean(x)) ** 2)));
    const [bad, good] = [[10, 12, 14, 16, 148], [10, 12, 14, 16, 14.8]];
    expect([mean(bad), mid(bad), mid(good)]).toEqual([40, 14, 14]);
    expect(mean(good)).toBeCloseTo(13.36, 6);
    const got = Array.from({ length: 80 }, (_, i) => 20 + ((i * 7) % 31));
    const full = [...got, ...Array.from({ length: 20 }, () => mean(got))];
    expect(mean(full)).toBeCloseTo(mean(got), 9);
    expect(sd(full)).toBeLessThan(sd(got));
  });

  it('answers are entered before the averages, and the averages before the gaps are filled', () => {
    const chain = [/^Ask the customers/, /^Enter the answers/, /^Work out the average income/, /^Put the average/, /^Mark the incomes/];
    let seen = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D04.order-of-cleaning', seed);
      if (!/fill gaps in the incomes/.test(q.prompt.text)) continue;
      seen++;
      const line = Object.fromEntries([...q.prompt.text.matchAll(/^([PQRS])\. (.+)$/gm)].map((m) => [m[1], m[2]!]));
      const places = answerOf(q).split(', ').map((l) => chain.findIndex((r) => r.test(line[l]!)));
      expect(places).not.toContain(-1);
      expect(places).toEqual([...places].sort((a, b) => a - b));
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('no entry hides its fault in a letter that looks like a digit', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D04.which-entry-is-refused', seed);
      if (!/PIN code/.test(q.prompt.text)) continue;
      for (const o of q.options) expect(o.text).not.toMatch(/[lIO]/);
    }
  });
});
