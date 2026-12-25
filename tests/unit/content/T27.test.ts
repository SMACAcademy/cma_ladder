import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T27.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T27';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const col = (q: McqQuestion, c: number) => q.prompt.tables![0]!.rows.map((r) => n(r[c]));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const word = (q: McqQuestion, re: RegExp) => WORDS.indexOf(re.exec(q.prompt.text)![1]!.toLowerCase());
/** Expected breakdowns in a month: probabilities first, then the weighted sum. */
const mean = (q: McqQuestion) => {
  const f = col(q, 1);
  return add(f.map((x, i) => (x / add(f)) * i));
};

describe('T27 maintenance: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T27.expected-breakdowns': mean,
      'T27.monthly-cost-of-breakdowns': (q) => mean(q) * (rs(q)[0]! + cap(q, /still for (\d+) hours/) * rs(q)[1]!),
      'T27.saving-by-a-contract': (q) => {
        const [each, fee] = rs(q) as [number, number];
        const [now, left] = [...q.prompt.text.matchAll(/([\d.]+) breakdowns/g)].map((m) => Number(m[1]));
        return (now! - left!) * each - fee;
      },
      'T27.highest-fee-for-a-contract': (q) => {
        const left = /down to one/.test(q.prompt.text) ? 1 : cap(q, /down to ([\d.]+)/);
        return mean(q) * rs(q)[0]! - left * rs(q)[0]!;
      },
      'T27.mean-time-between-failures': (q) => (cap(q, /ready for ([\d,]+)/) - cap(q, /repairs took (\d+)/)) / cap(q, /broke down (\d+)/),
      'T27.availability': (q) => {
        const [run, repair] = [cap(q, /runs for (\d+)/), cap(q, /takes (\d+)/)];
        const up = 100 / (1 + repair / run);
        return /not\*\* available/.test(q.prompt.text) ? 100 - up : up;
      },
      'T27.yearly-cost-of-repairs': (q) => {
        expect(add(col(q, 1))).toBe(100);
        const life = add(col(q, 1).map((p, i) => (p / 100) * (i + 1)));
        return (12 / life) * cap(q, /has (\d+)/) * rs(q)[0]!;
      },
      'T27.failures-expected-from-a-test': (q) => {
        const [tested, hours, sold, day] = [cap(q, /tested (\d+)/), cap(q, /for ([\d,]+) hours each/), cap(q, /([\d,]+) pieces have/), cap(q, /used for (\d+)/)];
        const k = word(q, /each\. (\w+) failed/);
        const full = (tested - k) * hours + (k * hours) / 2;
        return Math.round((k / full) * sold * day * 365);
      },
      'T27.gain-from-faster-repairs': (q) => {
        const [year, run, slow, fast] = [cap(q, /needed for ([\d,]+)/), cap(q, /runs for (\d+)/), cap(q, /repair takes (\d+)/), cap(q, /take only (\d+)/)];
        return (year / (1 + fast / run) - year / (1 + slow / run)) * rs(q)[0]!;
      },
      'T27.breakdowns-between-services': (q) => {
        const [m, p] = [cap(q, /has (\d+)/), col(q, 1)];
        const first = (m * p[0]!) / 100;
        return first + (m * p[1]!) / 100 + (first * p[0]!) / 100;
      },
      'T27.monthly-cost-of-a-service-plan': (q) => {
        const m = word(q, /every (\w+) months/);
        return (cap(q, /its (\d+)/) * rs(q)[0]!) / m + (cap(q, /([\d]+) breakdowns/) * rs(q)[1]!) / m;
      },
      'T27.best-service-interval': (q) => {
        const cost = col(q, 1).map((f, i) => (cap(q, /has (\d+)/) * rs(q)[0]! + f * rs(q)[1]!) / (i + 1));
        const low = Math.min(...cost);
        expect(cost.filter((c) => c < 1.01 * low)).toHaveLength(1);
        return ['Every month', 'Every two months', 'Every three months', 'Every four months'][cost.indexOf(low)]!;
      },
      'T27.downtime-rate': (q) => (100 * cap(q, /repair for ([\d,]+)/)) / (cap(q, /has (\d+)/) * cap(q, /with (\d+) working/) * cap(q, /days of (\d+)/)),
      'T27.share-of-planned-work': (q) => {
        const [a, b, c] = [...q.prompt.text.matchAll(/(\d+) hours/g)].map((m) => Number(m[1])) as [number, number, number];
        return (100 * (a + b)) / (a + b + c);
      },
      'T27.frequency-of-breakdowns': (q) => {
        const ran = cap(q, /has (\d+)/) * cap(q, /with (\d+) working/) * cap(q, /days of (\d+)/) - cap(q, /(\d+) machine hours/);
        return cap(q, /(\d+) breakdowns/) / (ran / 1000);
      },
      'T27.does-a-standby-pay': (q) => {
        const [lost, price, care] = rs(q) as [number, number, number];
        const gain = cap(q, /fails (\d+)/) * cap(q, /for (\d+) hours each/) * lost;
        return gain - (price / cap(q, /lasts (\d+)/) + price * (cap(q, /Interest is (\d+)/) / 100) + care);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each service interval is the best one often enough', () => {
    const seen = new Map<string, number>();
    for (let s = 1; s <= 200; s++) {
      const q = build<McqQuestion>(templates, 'T27.best-service-interval', s);
      const a = q.options.find((o) => o.id === q.answer)!.text;
      seen.set(a, (seen.get(a) ?? 0) + 1);
    }
    expect(seen.size).toBe(4);
    expect(Math.min(...seen.values())).toBeGreaterThan(14);
  });
});
