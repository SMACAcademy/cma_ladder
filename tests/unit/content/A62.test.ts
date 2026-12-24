import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A62.pack';
import { templates } from '@/generators/A/A62';
import { build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** What is left of a sum after some years of a reducing balance. */
const reduce = (x: number, rate: number, years: number): number => (years === 0 ? x : reduce(x - (x * rate) / 100, rate, years - 1));

describe('A62 government grants: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      // The deduction method gives the full charge less the share of the grant.
      'A62.depreciation-with-the-grant-deducted': (q) => {
        const [cost, grant, residual] = rs(q) as [number, number, number];
        const years = cap(q, /life of (\d+) years/);
        return (cost - residual) / years - grant / years;
      },
      'A62.book-value-after-two-years': (q) => {
        const [cost, grant] = rs(q) as [number, number];
        return reduce(cost, pc(q)[0] as number, 2) - reduce(grant, pc(q)[0] as number, 2);
      },
      'A62.grant-released-in-the-first-year': (q) => {
        const start = new Date(`${/use on (1 \w+ 2026)/.exec(q.prompt.text)?.[1]} UTC`).getUTCMonth();
        return ((rs(q)[0] as number) / (cap(q, /life of (\d+) years/) * 12)) * (15 - start);
      },
      'A62.deferred-grant-with-reducing-balance': (q) => {
        const [grant, rate] = [rs(q)[1] as number, pc(q)[0] as number];
        return reduce(grant, rate, 1) - reduce(grant, rate, 2);
      },
      'A62.grant-matched-with-training-cost': (q) => {
        const costs = (q.prompt.tables?.[0]?.rows ?? []).map((x) => n(x[1])) as [number, number, number];
        return ((rs(q)[0] as number) / (costs[0] + costs[1] + costs[2])) * costs[1];
      },
      'A62.credited-to-capital-reserve': (q) => {
        const rows = (q.prompt.tables?.[0]?.rows ?? []).map((x) => n(x[1])) as [number, number];
        return rows[0] + rows[1];
      },
      'A62.land-with-a-duty-to-build': (q) => (rs(q)[0] as number) / cap(q, /life of (\d+) years/),
      'A62.refund-of-a-grant-for-expenses': (q) => {
        const [grant, refund] = rs(q) as [number, number];
        const [years, used] = [cap(q, /for (\d) years\./), cap(q, /After (\d) year/)];
        return refund - (grant - (grant / years) * used);
      },
      'A62.depreciation-after-a-refund': (q) => {
        const [cost, grant] = rs(q) as [number, number];
        const [years, used] = [cap(q, /life of (\d+) years/), cap(q, /After (\d+) years/)];
        const written = ((cost - grant) / years) * used;
        return (cost - written) / (years - used);
      },
      // The full refund, and not only what is left of it, goes back to the net book value.
      'A62.book-value-after-a-refund': (q) => {
        const [cost, grant] = rs(q) as [number, number];
        const rate = pc(q)[0] as number;
        return reduce(cost, rate, 2) + (grant - reduce(grant, rate, 2));
      },
      'A62.refund-under-the-deferred-method': (q) => {
        const [grant, rate] = [rs(q)[1] as number, pc(q)[0] as number];
        return grant - reduce(grant, rate, 2);
      },
      'A62.refund-under-ind-as': (q) => {
        const [cost, grant] = rs(q) as [number, number];
        const [years, used] = [cap(q, /life of (\d+) years/), cap(q, /After (\d+) years/)];
        return (cost / years) * used - ((cost - grant) / years) * used;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('does not name tax holidays as an exclusion of AS 12, which is silent on them', () => {
    expect(JSON.stringify([pack, ...Array.from({ length: 60 }, (_, i) => build(templates, 'A62.true-recognition', i + 1))])).not.toMatch(/tax holiday/i);
  });
});

