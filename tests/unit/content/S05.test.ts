import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S05.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S05';
import { CENTRE, FAIR, RENT, STEER } from '@/generators/S/S05.words';
import { answerOf, at, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

const nums = (q: McqQuestion, re: RegExp) => [...q.prompt.text.replaceAll(',', '').matchAll(re)].map((m) => Number(m[1]));
const money = (q: McqQuestion) => nums(q, /₹ (\d+)/g);
const rates = (q: McqQuestion) => nums(q, /(\d+)%/g).map((x) => x / 100);

/** The best set by trying each plan in or out, away from the engine. */
function bestSet(q: McqQuestion): string {
  const [budget] = money(q) as [number];
  const [k] = rates(q) as [number];
  const plans = q.prompt.tables![0]!.rows.map((r) => ({ name: r[0]!, c: Number(r[1]), v: Number(r[2]) - k * Number(r[1]) }));
  let best = { names: [] as string[], v: -Infinity };
  const go = (i: number, names: string[], left: number, v: number) => {
    if (i === plans.length) {
      if (names.length > 0 && v > best.v) best = { names, v };
      return;
    }
    const p = plans[i]!;
    go(i + 1, names, left, v);
    if (p.c <= left) go(i + 1, [...names, p.name], left - p.c, v + p.v);
  };
  go(0, [], budget, 0);
  return best.names.length === 1 ? `Plan ${best.names[0]} only` : `Plans ${best.names.slice(0, -1).join(', ')} and ${best.names.at(-1)}`;
}

describe('S05 responsibility accounting driven by EVA: templates', () => {
  templateSuite(templates, {
    atLeast: 19,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'S05.economic-profit-of-a-firm': (q) => {
        const [capital, profit] = money(q) as [number, number];
        return profit - rates(q)[0]! * capital;
      },
      'S05.normal-return-behind-two-profits': (q) => {
        const [profit, pure, capital] = money(q) as [number, number, number];
        return (profit / capital - pure / capital) * 100;
      },
      'S05.eva-that-the-manager-controls': (q) => {
        const [k, t] = rates(q) as [number, number];
        const f = (l: string) => at(q, l);
        const before = f('Contribution of the division') - f('Fixed costs decided in the division');
        return before - before * t - k * f('Machines and stocks of the division');
      },
      'S05.from-the-centres-to-the-firm': (q) => {
        const [cost, capital] = money(q) as [number, number];
        return ['Paper', 'Ink', 'Pens'].reduce((a, n) => a + at(q, n), -cost) - rates(q)[0]! * capital;
      },
      'S05.centre-with-a-shared-warehouse': (q) => {
        const [store, own, nopat] = money(q) as [number, number, number];
        const tea = nums(q, /uses (\d+) square/g)[0]!;
        const coffee = nums(q, /Coffee (\d+)\./g)[0]!;
        return nopat - rates(q)[0]! * own - rates(q)[0]! * store * (1 - coffee / (tea + coffee));
      },
      'S05.one-effect-in-the-change': (q) => {
        const [c0, c1, k0, k1] = [at(q, 'Capital employed', 1), at(q, 'Capital employed', 2), at(q, 'Cost of capital', 1), at(q, 'Cost of capital', 2)];
        const both = (c1 * k1 - c0 * k0) / 100;
        const byRate = ((k1 - k0) * c1) / 100;
        return q.prompt.text.includes('**higher cost of capital**') ? byRate : both - byRate;
      },
      'S05.centre-that-gained-most': (q) => {
        const k = rates(q)[0]!;
        const rows = q.prompt.tables![0]!.rows.map((r) => ({ n: r[0]!, up: Number(r[2]) - Number(r[1]) + k * (Number(r[3]) - Number(r[4])) }));
        return rows.reduce((a, b) => (b.up > a.up ? b : a)).n;
      },
      'S05.value-of-fewer-days-of-stock': (q) => {
        const [daily, cost = 0] = money(q);
        const [from, to] = nums(q, /(\d+) days/g) as [number, number];
        return rates(q)[0]! * daily! * from - rates(q)[0]! * daily! * to - cost;
      },
      'S05.capital-for-the-best-plans': bestSet,
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { RENT, CENTRE }, scenes: { FAIR, STEER } });

  it('the reward goes neither to the largest rise of profit nor to the highest EVA', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S05.centre-that-gained-most', seed);
      const k = rates(q)[0]!;
      const rows = q.prompt.tables![0]!.rows.map((r) => ({ n: r[0]!, x: r.slice(1).map(Number) as [number, number, number, number] }));
      const top = (f: (x: [number, number, number, number]) => number) => rows.reduce((a, b) => (f(b.x) > f(a.x) ? b : a)).n;
      expect(top(([a, b]) => b - a)).not.toBe(answerOf(q));
      expect(top(([, b, , d]) => b - k * d)).not.toBe(answerOf(q));
    }
  });
});
