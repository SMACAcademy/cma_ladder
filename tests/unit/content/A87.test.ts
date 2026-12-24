import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A87.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A87';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const LEFT: Record<string, number> = { July: 9, August: 8, October: 6, December: 4, January: 3, February: 2 };
/** Months left in the year at each date printed after 1 April. */
const months = (q: McqQuestion) => [...q.prompt.text.matchAll(/On 1 (\w+) 20|on 1 (\w+) 20/g)].map((m) => LEFT[(m[1] ?? m[2])!]).filter((x) => x !== undefined) as number[];
const bonus = (q: McqQuestion) => 1 + cap(q, /gave (\d+) bonus/) / (/for every (\d+) shares/.test(q.prompt.text) ? cap(q, /for every (\d+) shares/) : 1);
/** Theoretical price, by adding up one holding. */
const ex = (q: McqQuestion, market: number, price: number) => {
  const [o, h] = [cap(q, /(\d+) new shares? for/), cap(q, /for every (\d+) held/)];
  return (h * market + o * price) / (h + o);
};
const had = (q: McqQuestion) => cap(q, /ha[ds] ([\d,]+) (?:fully paid )?equity/);

describe('A87 earnings per share: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A87.basic-earnings-per-share': (q) => rs(q)[1]! / had(q) - (rs(q)[0]! * pc(q)[0]!) / 100 / had(q),
      'A87.earnings-for-equity-holders': (q) => at(q, 'Profit before tax') * 0.75 - at(q, 'Dividend of this year on cumulative preference shares, not yet declared'),
      'A87.average-shares-after-an-issue': (q) => had(q) + cap(q, /issued ([\d,]+)/) * (months(q)[0]! / 12),
      'A87.average-shares-after-a-buy-back': (q) => had(q) + cap(q, /issued ([\d,]+)/) * (months(q)[0]! / 12) - cap(q, /bought back ([\d,]+)/) * (months(q)[1]! / 12),
      'A87.partly-paid-shares': (q) => had(q) + cap(q, /issued ([\d,]+)/) * (cap(q, /with ₹ (\d+) paid/) / 10) * (months(q)[0]! / 12),
      'A87.earnings-per-share-after-a-bonus': (q) => rs(q)[0]! / (had(q) * bonus(q)),
      'A87.last-year-after-a-bonus-or-a-split': (q) => rs(q)[0]! / (q.prompt.text.includes('split') ? cap(q, /into (\d+) shares/) : bonus(q)),
      'A87.an-issue-and-then-a-bonus': (q) => rs(q)[0]! / bonus(q) / (had(q) + (cap(q, /issued ([\d,]+)/) * months(q)[0]!) / 12),
      'A87.price-after-a-rights-issue': (q) => ex(q, rs(q)[1]!, rs(q)[0]!),
      'A87.last-year-after-a-rights-issue': (q) => rs(q)[0]! * (ex(q, rs(q)[2]!, rs(q)[1]!) / rs(q)[2]!),
      'A87.this-year-with-a-rights-issue': (q) => {
        const [price, market, profit] = rs(q) as [number, number, number];
        const m = months(q)[0]!;
        const all = had(q) + (had(q) * cap(q, /(\d+) new shares? for/)) / cap(q, /for every (\d+) held/);
        return profit / (((had(q) * market) / ex(q, market, price)) * ((12 - m) / 12) + (all * m) / 12);
      },
      'A87.shares-for-no-consideration': (q) => cap(q, /options on ([\d,]+)/) - (cap(q, /options on ([\d,]+)/) * rs(q)[0]!) / rs(q)[1]!,
      'A87.diluted-with-options': (q) => {
        const k = cap(q, /Options on ([\d,]+)/);
        return rs(q)[0]! / (had(q) + k - (k * rs(q)[1]!) / rs(q)[2]!);
      },
      'A87.employee-options-with-service-to-come': (q) => (cap(q, /options on ([\d,]+)/) * (rs(q)[2]! - rs(q)[0]! - rs(q)[1]!)) / rs(q)[2]!,
      'A87.diluted-with-convertible-debentures': (q) => {
        const c = cap(q, /and ([\d,]+) convertible/);
        return (rs(q)[1]! + c * pc(q)[0]! * (1 - pc(q)[1]! / 100)) / (had(q) + c * cap(q, /into (\d+)/));
      },
      'A87.diluted-with-convertible-preference-shares': (q) => rs(q)[1]! / (had(q) + cap(q, /and ([\d,]+) preference/) * cap(q, /into (\d+)/)),
      'A87.debentures-converted-in-the-year': (q) => {
        const c = cap(q, /and ([\d,]+) convertible/);
        return (rs(q)[1]! + c * pc(q)[0]! * 0.75 * (1 - months(q)[0]! / 12)) / (had(q) + c * cap(q, /into (\d+)/));
      },
      'A87.diluted-with-three-kinds': (q) => {
        let [e, s] = [rs(q)[0]!, had(q)];
        const rows = q.prompt.tables![0]!.rows.map((r) => [n(r[1]), n(r[2])] as [number, number]).sort((a, b) => a[0] / a[1] - b[0] / b[1]);
        for (const [x, y] of rows) if (x / y < e / s) [e, s] = [e + x, s + y];
        return e / s;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('every outcome of the tests of dilution is asked', () => {
    const tally = (id: string, f: (q: McqQuestion) => string) => {
      const out: Record<string, number> = {};
      for (let s = 1; s <= 200; s++) {
        const k = f(build<McqQuestion>(templates, id, s));
        out[k] = (out[k] ?? 0) + 1;
      }
      return out;
    };
    const which = tally('A87.which-kinds-are-taken-in', answerOf);
    expect(Object.keys(which)).toHaveLength(4);
    expect(Math.min(...Object.values(which))).toBeGreaterThan(20);
    const three = tally('A87.diluted-with-three-kinds', (q) => (q.working.at(-1)!.text.includes('left out') ? 'out' : 'in'));
    expect(three.out).toBeGreaterThan(40);
    expect(three.in).toBeGreaterThan(40);
  });

  it('no equity dividend of a year is paid before the cumulative dividend of that year', () => {
    const q = build<McqQuestion>(templates, 'A87.basic-earnings-per-share', 1);
    expect(q.prompt.text).toContain('for last year was paid');
    expect(q.prompt.text).not.toContain('No preference dividend was declared');
  });

  it('has twelve cases or more to judge', () => {
    for (const id of ['A87.judge-the-case']) {
      const seen = new Set(Array.from({ length: 300 }, (_, s) => build<McqQuestion>(templates, id, s + 1).prompt.text));
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
