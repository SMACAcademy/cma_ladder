import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T04.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T04';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const col = (q: McqQuestion, c: number, t = 0) => rows(q, t).map((r) => n(r[c]));
const dot = (a: number[], b: number[]) => a.reduce((t, x, i) => t + x * b[i]!, 0);
const total = (a: number[]) => a.reduce((x, y) => x + y, 0);
const gap = (q: McqQuestion) => n(/the next it is (\d+) m/.exec(q.conventions!.join(' '))![1]);
const metres = (q: McqQuestion, order: string[]) => rows(q).reduce((t, r) => {
  const [a, b] = r[0]!.split(' – ');
  return t + n(r[1]) * gap(q) * Math.abs(order.indexOf(a!) - order.indexOf(b!));
}, 0);
const orders = (xs: string[]): string[][] => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));

describe('T04 facility location and layout: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T04.weighted-score': (q) => dot(col(q, 1), col(q, 2)) / total(col(q, 1)),
      'T04.ranking-of-sites': (q) => ['P', 'Q', 'R'].map((s, i) => ({ s, x: dot(col(q, 1), col(q, i + 2)) })).sort((a, b) => b.x - a.x).map((x) => x.s).join(', then '),
      'T04.score-to-draw-level': (q) => {
        const k = rows(q).findIndex((r) => q.prompt.text.includes(`**${r[0]!.toLowerCase()}**`));
        const [w, p, r] = [col(q, 1), col(q, 2), col(q, 3)];
        return r[k]! + (dot(w, p) - dot(w, r)) / w[k]!;
      },
      'T04.centre-of-gravity': (q) => dot(col(q, q.prompt.text.includes('**x-') ? 1 : 2), col(q, 3)) / total(col(q, 3)),
      'T04.centre-moves-with-a-new-town': (q) => {
        const [x, load] = [cap(q, /loads, at x = (\d+)/), cap(q, /add up to ([\d,]+)/)];
        const [nx, nload] = [cap(q, /town of .+? at x = (\d+)/), cap(q, /will take ([\d,]+)/)];
        return (x * load + nx * nload) / (load + nload);
      },
      'T04.plot-nearest-to-the-centre': (q) => {
        const w = col(q, 3);
        const [x, y] = [dot(col(q, 1), w) / total(w), dot(col(q, 2), w) / total(w)];
        const best = rows(q, 1).map((r) => ({ r, d: (n(r[1]) - x) ** 2 + (n(r[2]) - y) ** 2 })).sort((a, b) => a.d - b.d)[0]!.r;
        return `${best[0]}, at (${best[1]}, ${best[2]})`;
      },
      'T04.cost-at-the-cheapest-site': (q) => Math.min(...rows(q).map((r) => n(r[1]) + n(r[2]) * cap(q, /make ([\d,]+)/))),
      'T04.volume-where-two-sites-cost-the-same': (q) => {
        const [f, v] = [col(q, 1), col(q, 2)];
        const u = (f[0]! - f[1]!) / (v[1]! - v[0]!);
        expect(f[0]! + v[0]! * u).toBeCloseTo(f[1]! + v[1]! * u, 4);
        return u;
      },
      'T04.range-of-the-middle-site': (q) => {
        // Walk through the volumes in steps of 50 and see where the site is the cheapest.
        const k = 'PQR'.indexOf(/is site (.) the/.exec(q.prompt.text)![1]!);
        const wins = Array.from({ length: 8000 }, (_, i) => i * 50).filter((u) => {
          const c = rows(q).map((r) => n(r[1]) + n(r[2]) * u);
          return c[k] === Math.min(...c);
        });
        return `From ${wins[0]!.toLocaleString('en-IN')} to ${wins.at(-1)!.toLocaleString('en-IN')} units`;
      },
      'T04.metres-a-day': (q) => metres(q, /right are: (.+?)\. How/.exec(q.prompt.text)![1]!.split(', ')),
      'T04.saving-by-an-exchange': (q) => {
        const now = /right are: (.+?)\. \*\*/.exec(q.prompt.text)![1]!;
        const [, a, b] = /\*\*(\w+) and (\w+) change/.exec(q.prompt.text)!;
        const then = now.replace(a!, '#').replace(b!, a!).replace('#', b!);
        return ((metres(q, now.split(', ')) - metres(q, then.split(', '))) * rs(q)[0]! * cap(q, /on (\d+) days/)) / 1000;
      },
      'T04.best-order-of-rooms': (q) => {
        const all = orders([...new Set(rows(q).flatMap((r) => r[0]!.split(' – ')))]).map((o) => ({ o: o.join(', '), m: metres(q, o) }));
        const least = Math.min(...all.map((x) => x.m));
        const best = all.filter((x) => x.m === least).map((x) => x.o);
        expect(all).toHaveLength(24);
        const among = q.options.filter((o) => best.includes(o.text));
        expect(among).toHaveLength(1);
        return among[0]!.text;
      },
    },
  });

  it('offers no score above 100 where scores run up to 100', () => {
    for (let seed = 1; seed <= 200; seed++) for (const o of build<McqQuestion>(templates, 'T04.score-to-draw-level', seed).options) expect(Number(o.text)).toBeLessThanOrEqual(100);
  });

  it('the middle site is printed in every place, and the two cheapest traps both occur', () => {
    const seen = new Set(Array.from({ length: 60 }, (_, i) => /is site (.) the/.exec(build<McqQuestion>(templates, 'T04.range-of-the-middle-site', i + 1).prompt.text)![1]));
    expect(seen.size).toBe(3);
    const traps = new Set(Array.from({ length: 60 }, (_, i) => build<McqQuestion>(templates, 'T04.cost-at-the-cheapest-site', i + 1).errors!.find((e) => e.key)!.mistake));
    expect(traps.size).toBe(2);
  });

  intermediateChecks(templates, pack);
});
