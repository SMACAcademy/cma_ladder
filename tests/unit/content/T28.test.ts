import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T28.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T28';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const col = (q: McqQuestion, c: number) => q.prompt.tables![0]!.rows.map((r) => n(r[c]));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
const word = (q: McqQuestion, re: RegExp) => WORDS.indexOf(re.exec(q.prompt.text)![1]!);
const least = (xs: number[]) => {
  const low = Math.min(...xs);
  const sorted = [...xs].sort((a, b) => a - b);
  // No second plan within a hair of the best one.
  expect((sorted[1]! - low) / low).toBeGreaterThan(0.004);
  return xs.indexOf(low);
};
/** Average for each length of life: all money out, less the sale, spread over the years. */
const averages = (price: number, run: number[], sale: (i: number) => number) => run.map((_, i) => (price + add(run.slice(0, i + 1)) - sale(i)) / (i + 1));

/**
 * Failures of each month by following generations: g[t] items start at the end of month t, and p[k] of them end k + 1 months later.
 */
function deaths(count: number, pct: number[], months: number): number[] {
  const out = Array.from({ length: months + 1 }, () => 0);
  const born = Array.from({ length: months + 1 }, () => 0);
  born[0] = count;
  for (let t = 0; t <= months; t++) {
    if (t > 0) born[t] = out[t]!;
    pct.forEach((p, k) => { if (t + k + 1 <= months) out[t + k + 1]! += (born[t]! * p) / 100; });
  }
  return out.slice(1);
}

describe('T28 replacement: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'T28.average-yearly-cost': (q) => averages(rs(q)[0]!, col(q, 1), () => rs(q)[1]!).at(-1)!,
      'T28.cost-of-one-year-alone': (q) => {
        const y = ['', 'first', 'second', 'third', 'fourth', 'fifth'].indexOf(/\*\*(\w+) year\*\*/.exec(q.prompt.text)![1]!);
        return col(q, 1)[y - 1]! + col(q, 2)[y - 2]! - col(q, 2)[y - 1]!;
      },
      'T28.average-after-one-more-year': (q) => {
        const [avg, run, from, to] = rs(q) as [number, number, number, number];
        const y = word(q, /after (\w+) years/);
        return (y * avg + run + from - to) / (y + 1);
      },
      'T28.best-year-to-replace': (q) => `At the end of year ${least(averages(rs(q)[0]!, col(q, 1), (i) => col(q, 2)[i]!)) + 1}`,
      'T28.lowest-average-cost': (q) => {
        const a = averages(rs(q)[0]!, col(q, 1), () => rs(q)[1]!);
        return a[least(a)]!;
      },
      'T28.change-to-a-better-kind': (q) => {
        const totals = col(q, 1);
        const age = word(q, /is (\w+) years? old/);
        const k = [0, 1, 2, 3].find((i) => totals[age + i]! - totals[age + i - 1]! > rs(q)[0]!)!;
        return ['At once', 'After one more year', 'After two more years', 'After three more years'][k]!;
      },
      'T28.present-value-of-costs': (q) => {
        const [price, sale] = rs(q) as [number, number];
        const [run, f] = [col(q, 1), col(q, 2)];
        const pct = cap(q, /Interest is (\d+)%/);
        f.forEach((x, i) => expect(x).toBeCloseTo(1 / (1 + pct / 100) ** (i + 1), 3));
        return price + add(run.map((r, i) => r * f[i]!)) - sale * f.at(-1)!;
      },
      'T28.equal-yearly-cost-with-interest': (q) => {
        const [run, f] = [col(q, 1), [1, ...col(q, 2)]];
        return (rs(q)[0]! + add(run.map((r, i) => r * f[i]!))) / add(f.slice(0, 3));
      },
      'T28.best-year-with-interest': (q) => `At the end of year ${least(col(q, 1).map((x, i) => x / col(q, 2)[i]!)) + 1}`,
      'T28.average-life': (q) => add(col(q, 1).map((p, i) => (p * (i + 1)) / 100)),
      'T28.chance-from-survivors': (q) => {
        const k = cap(q, /in month (\d)/);
        const alive = [n(q.prompt.text), ...col(q, 1).map((x) => x || 0)];
        return (100 * (alive[k - 1]! - alive[k]!)) / alive[0]!;
      },
      'T28.cost-of-replacing-one-by-one': (q) => {
        expect(add(col(q, 1))).toBe(100);
        return (cap(q, /need ([\d,]+)/) * rs(q)[0]!) / add(col(q, 1).map((p, i) => (p * (i + 1)) / 100));
      },
      'T28.failures-in-the-second-month': (q) => deaths(cap(q, /get ([\d,]+) new/), col(q, 1), 2)[1]!,
      'T28.failures-in-the-third-month': (q) => deaths(cap(q, /get ([\d,]+) new/), col(q, 1), 3)[2]!,
      'T28.monthly-cost-of-a-group-plan': (q) => {
        const m = word(q, /every \*\*(\w+) months/);
        return (cap(q, /hold ([\d,]+)/) * rs(q)[0]! + add(col(q, 1).slice(0, m)) * rs(q)[1]!) / m;
      },
      'T28.best-group-interval': (q) => {
        const [group, each] = rs(q) as [number, number];
        const total = col(q, 2);
        expect(total).toEqual(col(q, 1).map((_, i) => add(col(q, 1).slice(0, i + 1))));
        const m = least(total.map((x, i) => (cap(q, /hold ([\d,]+)/) * group + x * each) / (i + 1))) + 1;
        return m === 1 ? 'Every month' : `Every ${WORDS[m]} months`;
      },
      'T28.saving-by-group-replacement': (q) => {
        const [each, group] = rs(q) as [number, number];
        const count = cap(q, /hold ([\d,]+)/);
        const m = word(q, /every (\w+) months/);
        return (count / cap(q, /life of ([\d.]+)/)) * each - (count * group + cap(q, /each\. ([\d,]+) would/) * each) / m;
      },
      'T28.highest-price-for-the-group': (q) => {
        const [each, now] = rs(q) as [number, number];
        const m = word(q, /every (\w+) months/);
        return (now * m - cap(q, /months\. ([\d,]+) would/) * each) / cap(q, /hold ([\d,]+)/);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('answers in words fall on different years, intervals and dates', () => {
    const spread = (id: string) => {
      const seen = new Map<string, number>();
      for (let s = 1; s <= 200; s++) {
        const q = build<McqQuestion>(templates, id, s);
        const a = q.options.find((o) => o.id === q.answer)!.text;
        seen.set(a, (seen.get(a) ?? 0) + 1);
      }
      return [...seen.values()];
    };
    expect(spread('T28.best-year-to-replace').length).toBeGreaterThanOrEqual(3);
    for (const id of ['T28.change-to-a-better-kind', 'T28.best-group-interval']) {
      const v = spread(id);
      expect(v.length, id).toBe(4);
      expect(Math.min(...v), id).toBeGreaterThan(14);
    }
    expect(Math.max(...spread('T28.best-year-with-interest'))).toBeLessThan(150);
  });
});
