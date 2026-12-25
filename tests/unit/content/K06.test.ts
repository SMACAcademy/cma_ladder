import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K06.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K06';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const POOR = /^(Scrap|Rework|Second test|Line stopped|Free repairs|Handling of complaints|Freight for|Damages)/;
const GOOD = /^(Training|Planning|Help|Review|Tests of|Pay of inspectors|Upkeep)/;

describe('K06 cost of quality: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K06.share-of-good-or-poor-quality': (q) => {
        const lines = rows(q);
        expect(lines.every((r) => POOR.test(r[0]!) !== GOOD.test(r[0]!))).toBe(true);
        const re = q.prompt.text.includes('poor quality') ? POOR : GOOD;
        return add(lines.filter((r) => re.test(r[0]!)).map((r) => n(r[1]))) / (rs(q)[0]! / 100);
      },
      'K06.fall-of-the-failure-ratio': (q) => {
        const ratio = (c: number) => ((at(q, 'Internal failure', c) + at(q, 'External failure', c)) / at(q, 'Sales', c)) * 100;
        return ratio(1) - ratio(2);
      },
      'K06.saving-against-last-years-ratio': (q) => {
        const [s0, c0, c1] = rs(q) as [number, number, number];
        const s1 = s0 + (s0 * pc(q)[0]!) / 100;
        // Difference of the two shares, on the sales of this year.
        return (c0 / s0 - c1 / s1) * s1;
      },
      'K06.contribution-of-lost-buyers': (q) => {
        const [price, c] = rs(q) as [number, number];
        expect(price).toBeGreaterThan(c);
        const [back, gone] = pc(q) as [number, number];
        return cap(q, /sold ([\d,]+)/) * (back / 100) * (gone / 100) * cap(q, /bought (\d)/) * c;
      },
      'K06.full-cost-of-external-failure': (q) => {
        const [p, fr, mend] = rs(q) as [number, number, number];
        const [share, back] = pc(q) as [number, number];
        const pieces = (cap(q, /sold ([\d,]+)/) * back) / 100;
        const lost = (pieces / 10) * cap(q, /back, (\d+) sales/);
        return pieces * fr + pieces * mend + lost * (p - (p * (100 - share)) / 100);
      },
      'K06.rework-on-the-scarce-machine': (q) => {
        const [c, extra] = rs(q) as [number, number];
        const bad = (cap(q, /March, ([\d,]+)/) * pc(q)[0]!) / 100;
        const perMinute = c / cap(q, /needs (\d+) minutes/);
        return bad * cap(q, /another (\d+) minutes/) * perMinute + bad * extra;
      },
      'K06.level-with-the-lowest-total': (q) => {
        const t = rows(q).map((r) => [r[0]!, Number(r[1]) + Number(r[2])] as const);
        return [...t].sort((a, b) => a[1] - b[1])[0]![0];
      },
      'K06.gain-of-the-best-programme': (q) => {
        const units = cap(q, /makes ([\d,]+)/);
        const f0 = pc(q)[0]!;
        // Yearly cost of each choice, faults included; the gain is the fall from the present cost.
        const now = (units * f0 * rs(q)[0]!) / 100;
        const costs = rows(q).map((r, i) => add(rows(q).slice(0, i + 1).map((x) => n(x[1]))) + (units * n(r[2]) * rs(q)[0]!) / 100);
        return now - Math.min(now, ...costs);
      },
      'K06.fault-rate-from-which-tests-pay': (q) => {
        const x = n(answerOf(q));
        const [harm, test] = [rs(q)[0]!, rs(q)[1]!];
        // At this share, 100 tests cost what they save.
        expect(x * harm * (pc(q)[0]! / 100)).toBeCloseTo(100 * test, 6);
        return (100 * test) / (harm * (pc(q)[0]! / 100));
      },
      'K06.which-supplier-with-or-without-a-test': (q) => {
        const found = pc(q)[0]! / 100;
        const [harm, test] = rs(q) as [number, number];
        const need = cap(q, /needs ([\d,]+)/);
        const plans = rows(q).flatMap((r) => {
          const bad = (need * n(r[2])) / 100;
          return [[`Supplier ${r[0]}, without a test`, need * n(r[1]) + bad * harm], [`Supplier ${r[0]}, with a test`, need * (n(r[1]) + test) + bad * (1 - found) * harm]] as [string, number][];
        });
        return plans.sort((a, b) => a[1] - b[1])[0]![0];
      },
      'K06.worth-of-a-quality-programme': (q) => {
        const [fail, price, run] = rs(q) as [number, number, number];
        const cuts = pc(q);
        const rate = Number(/at (\d+)%/.exec(q.prompt.tables![0]!.head[1]!)![1]);
        const v = rows(q).reduce((a, r, i) => {
          expect(Number(r[1])).toBeCloseTo((1 + rate / 100) ** -(i + 1), 3);
          return a + Number(r[1]) * (fail * (cuts[Math.min(i, 2)]! / 100) - run);
        }, -price);
        return `${v > 0 ? 'Rises' : 'Falls'} by ₹ ${Math.round(Math.abs(v)).toLocaleString('en-IN')}`;
      },
      'K06.fewer-faults-that-pay-for-the-programme': (q) => {
        const x = n(answerOf(q));
        const [each, price, run] = rs(q) as [number, number, number];
        const s = cap(q, /years is ([\d.]+\d)/);
        // One fault fewer would not be enough.
        expect((x * each - run) * s).toBeGreaterThanOrEqual(price);
        expect(((x - 1) * each - run) * s).toBeLessThan(price);
        return x;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the machine that runs day and night has work for nearly all minutes of March, and never for more', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'K06.rework-on-the-scarce-machine', seed);
      const made = cap(q, /March, ([\d,]+)/);
      const minutes = made * cap(q, /needs (\d+) minutes/) + ((made * pc(q)[0]!) / 100) * cap(q, /another (\d+) minutes/);
      expect(minutes).toBeLessThanOrEqual(31 * 24 * 60);
      expect(minutes).toBeGreaterThan(0.8 * 31 * 24 * 60);
    }
  });

  it('no right answer that is always the same', () => {
    const seen = (id: string, cut = (s: string) => s) => new Set(Array.from({ length: 150 }, (_, i) => cut(answerOf(build<McqQuestion>(templates, id, i + 1)))));
    expect(seen('K06.level-with-the-lowest-total').size).toBe(3);
    expect(seen('K06.which-supplier-with-or-without-a-test').size).toBe(4);
    expect(seen('K06.worth-of-a-quality-programme', (s) => s.slice(0, 5)).size).toBe(2);
  });

  it('the best programme stops after A, after B or takes all', () => {
    const ends = new Set<string>();
    for (let seed = 1; seed <= 100; seed++) ends.add(/stop at ([AB and]+)\.|(All three)/.exec(build<McqQuestion>(templates, 'K06.gain-of-the-best-programme', seed).explanation)!.slice(1).find(Boolean)!);
    expect(ends.size).toBe(3);
  });
});
