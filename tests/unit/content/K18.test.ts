import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K18.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K18';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** The printed factors are those of the rate, and their sums add up. */
function factors(q: McqQuestion, t = 0): number[] {
  const head = q.prompt.tables![t]!.head[1]!;
  const rate = Number(/(\d+)%/.exec(head)![1]);
  let total = 0;
  return rows(q, t).map((r, i) => {
    const f = Number(r[1]);
    expect(f).toBeCloseTo((1 + rate / 100) ** -(i + 1), 3);
    total += f;
    expect(Number(r[2])).toBeCloseTo(total, 9);
    return f;
  });
}
const last = (q: McqQuestion) => [cap(q, /for year \d+ is ([\d.]+\d)/), cap(q, /years is ([\d.]+\d)/)] as [number, number];

describe('K18 asset life cycle costing: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K18.life-cost-in-money-of-today': (q) => {
        const [p, c, e] = rs(q) as [number, number, number];
        const f = factors(q);
        // Year by year: the sale lowers the payment of the last year.
        return p + add(f.map((x, i) => x * (c - (i === f.length - 1 ? e : 0))));
      },
      'K18.life-cost-without-counting-twice': (q) => {
        const years = cap(q, /for (\d) years/);
        const get = (re: RegExp) => n(rows(q).find((r) => re.test(r[0]!))![1]);
        const dep = get(/^Depreciation/);
        // The price and fitting are the depreciation of all years.
        return years * (dep + get(/^Power/) + get(/^Upkeep/)) + get(/^Overhaul/) + get(/^Taking/);
      },
      'K18.share-of-the-price-in-the-life-cost': (q) => {
        const [p, c, g] = rs(q) as [number, number, number];
        const [f, s] = last(q);
        return 100 - (100 * (c * s + g * f)) / (p + c * s + g * f);
      },
      'K18.life-cost-with-an-overhaul': (q) => {
        const [p, c1, c2, big, e] = rs(q) as [number, number, number, number, number];
        const y = cap(q, /end of year (\d) and/);
        const f = factors(q);
        return p + add(f.map((x, i) => x * ((i < y ? c1 : c2) + (i === y - 1 ? big : 0) - (i === f.length - 1 ? e : 0))));
      },
      'K18.highest-price-for-the-better-machine': (q) => {
        const top = n(answerOf(q));
        const [p, c1, e1, c2, e2] = rs(q) as [number, number, number, number, number];
        const [f, s] = last(q);
        // At this price both life costs are equal.
        expect(top + c2 * s - e2 * f).toBeCloseTo(p + c1 * s - e1 * f, 3);
        return top;
      },
      'K18.full-cost-of-one-hour': (q) => {
        const hour = n(answerOf(q));
        const [p, c] = rs(q) as [number, number];
        const s = cap(q, /years is ([\d.]+\d)/);
        const h = cap(q, /works ([\d,]+)/);
        // The hours earn the price back in money of today, to the rounding of a paisa.
        expect(Math.abs((hour * h - c) * s - p)).toBeLessThan(0.006 * h * s);
        return (p / s + c) / h;
      },
      'K18.machine-that-costs-less-a-year': (q) => {
        const f = factors(q, 1);
        const cost = [1, 2].map((c) => {
          const v = (i: number) => n(rows(q)[i]![c]);
          const years = v(3);
          const s = add(f.slice(0, years));
          // Price as a yearly sum, running cost, less the sale as a yearly sum.
          return Math.round(v(0) / s + v(1) - (v(2) * f[years - 1]!) / s);
        });
        return `${cost[0]! < cost[1]! ? 'Model X' : 'Model Y'}, by ₹ ${Math.abs(cost[0]! - cost[1]!).toLocaleString('en-IN')} a year`;
      },
      'K18.yearly-sum-for-the-last-bill': (q) => {
        const x = n(answerOf(q));
        const [f, s] = last(q);
        expect(Math.abs(x * s - rs(q)[0]! * f)).toBeLessThan(s);
        return Math.round((rs(q)[0]! * f) / s);
      },
      'K18.cost-of-keeping-it-one-more-year': (q) => {
        const [now, care, later] = rs(q) as [number, number, number];
        return now - later + care + (now * pc(q)[0]!) / 100;
      },
      'K18.when-to-replace-the-old-machine': (q) => {
        const [p, c] = rs(q) as [number, number];
        const year = p / cap(q, /years is ([\d.]+\d)/) + c;
        const v = rows(q).map((r) => [r[1] === '—' ? 0 : n(r[1]), n(r[2])] as const);
        // Cost of each plan at the end of year 3, with the new machine in the years left.
        const i = 1 + pc(q)[0]! / 100;
        const plans = [0, 1, 2, 3].map((k) => {
          let sum = 0;
          for (let y = 1; y <= 3; y++) sum += (y <= k ? v[y]![0] : year) * i ** (3 - y);
          return sum - v[k]![1] * i ** (3 - k);
        });
        const k = plans.indexOf(Math.min(...plans));
        return k === 0 ? 'Replace it now' : `Keep it for ${k} more year${k === 1 ? '' : 's'}`;
      },
      'K18.value-of-a-machine-with-an-uncertain-life': (q) => {
        const [p, y] = rs(q) as [number, number];
        const f = factors(q, 1);
        const lives = rows(q).map((r) => [Number(r[0]!.split(' ')[0]), n(r[1])] as const);
        const all = add(lives.map((l) => l[1]));
        // Chance that the machine still works in each year.
        const alive = f.map((_, i) => add(lives.filter((l) => l[0] > i).map((l) => l[1])) / all);
        return Math.round(add(f.map((x, i) => x * alive[i]! * y)) - p);
      },
      'K18.what-a-longer-life-is-worth': (q) => {
        const [y, e1, e2] = rs(q) as [number, number, number];
        const [a, b] = [cap(q, /it lasts (\d)/), cap(q, /would last (\d)/)];
        const f = factors(q);
        return Math.round((add(f.slice(a, b)) * y - e1 * f[a - 1]! + e2 * f[b - 1]!) / add(f));
      },
      'K18.hours-at-which-both-cost-the-same': (q) => {
        const [p1, h1, p2, h2] = rs(q) as [number, number, number, number];
        const s = [...q.prompt.text.matchAll(/(\d\.\d{3})/g)].map((m) => Number(m[1]));
        const hours = (p2 / (s[1] ?? s[0]!) - p1 / s[0]!) / (h1 - h2);
        expect(p1 / s[0]! + hours * h1).toBeCloseTo(p2 / (s[1] ?? s[0]!) + hours * h2, 4);
        return Math.round(hours);
      },
      'K18.power-price-at-which-the-choice-turns': (q) => {
        const [p1, p2, care] = rs(q) as [number, number, number];
        const s = cap(q, /years is ([\d.]+\d)/);
        const [u1, u2, h] = [cap(q, /uses (\d+) units of/), cap(q, /uses (\d+) units an/), cap(q, /run ([\d,]+)/)];
        const x = ((p2 - p1) / s + care) / ((u1 - u2) * h);
        expect(p1 + u1 * h * x * s).toBeCloseTo(p2 + (u2 * h * x + care) * s, 2);
        return x;
      },
      'K18.life-cost-if-power-gets-dearer': (q) => {
        const [life, p, power, other] = rs(q) as [number, number, number, number];
        const s = cap(q, /% is ([\d.]+\d)/);
        expect(p + (power + other) * s).toBeCloseTo(life, 3);
        return life + ((power * pc(q)[1]!) / 100) * s;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('a longer life: the case says what follows the shorter one', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const text = build<McqQuestion>(templates, 'K18.what-a-longer-life-is-worth', seed).prompt.text;
      expect(text).toContain('not replaced when its life ends');
    }
  });

  it('all four dates of replacement and both models come up', () => {
    const [when, model] = [new Set<string>(), new Set<string>()];
    for (let seed = 1; seed <= 100; seed++) {
      when.add(answerOf(build<McqQuestion>(templates, 'K18.when-to-replace-the-old-machine', seed)));
      model.add(answerOf(build<McqQuestion>(templates, 'K18.machine-that-costs-less-a-year', seed)).slice(0, 7));
    }
    expect(when.size).toBe(4);
    expect(model.size).toBe(2);
  });
});
