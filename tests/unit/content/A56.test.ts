import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A56.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A56';
import { answerOf, at, build, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const note = (q: McqQuestion, re: RegExp) => n(re.exec(q.conventions.join(' '))?.[1]);
const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
/** The factor for 'risen by 10%' or 'fallen by 5%'. */
const factor = (q: McqQuestion) => {
  const m = /(risen|fallen) by (\d+)%/.exec(q.prompt.text);
  return m?.[1] === 'risen' ? 1 + n(m[2]) / 100 : 1 - n(m?.[2]) / 100;
};
/** Three limits: spent, profit on sales saved, insured share. */
const least = (spent: number, saved: number, r: number, net: number, ins: number, un: number) => [spent, saved * r, spent - (spent * un) / (net + ins + un)].sort((a, b) => a - b)[0] as number;

describe('A56 insurance claim for loss of profit: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A56.rate-under-the-policy': (q) => (100 * (at(q, 'Net profit') + at(q, 'Standing charges insured'))) / at(q, 'Turnover'),
      'A56.gross-profit-in-a-year-of-loss': (q) => {
        const [loss, all, insured] = rs(q) as [number, number, number];
        // Every rupee of charges was earned to the same extent.
        return insured * (1 - loss / all);
      },
      'A56.loss-with-agreed-changes': (q) => {
        const up = n(/by (\d+) percentage points/.exec(q.prompt.text)?.[1]);
        const [r, t] = pc(q) as [number, number];
        const [last, actual] = rs(q) as [number, number];
        return ((last + (last * t) / 100) * (r + up)) / 100 - (actual * (r + up)) / 100;
      },
      'A56.short-sales': (q) => {
        const [actual, last] = rs(q) as [number, number];
        return last * factor(q) - actual;
      },
      'A56.profit-lost-on-short-sales': (q) => {
        const [turnover, net, charges, standard, actual] = rows(q).map((r) => n(r[1])) as [number, number, number, number, number];
        return ((standard - actual) * (net + charges)) / turnover;
      },
      'A56.standard-turnover-from-the-trend': (q) => {
        const [a, b] = rows(q) as [string[], string[]];
        return (n(b[1]) * n(a[2])) / n(a[1]);
      },
      'A56.standard-turnover-from-quarters': (q) => {
        const [q2, q3, a, b] = rows(q).map((r) => n(r[1])) as [number, number, number, number];
        return ((q2 - a + (q3 - b)) * (100 + (pc(q)[0] as number))) / 100;
      },
      'A56.short-sales-in-the-indemnity-period': (q) => {
        const policy = { three: 3, four: 4, six: 6 }[/period of (\w+) months/.exec(q.prompt.text)?.[1] as 'three'];
        let sum = 0;
        for (const [i, r] of rows(q).entries()) {
          if (i >= policy || n(r[2]) >= n(r[1])) break;
          sum += n(r[1]) - n(r[2]);
        }
        return sum;
      },
      'A56.profit-lost-in-the-indemnity-period': (q) => {
        const [a, b] = rows(q) as [string[], string[]];
        return ((n(a[1]) + n(b[1]) - n(a[2]) - n(b[2])) * (pc(q)[0] as number)) / 100;
      },
      'A56.profit-on-turnover-saved': (q) => ((rs(q)[2] as number) * (pc(q)[0] as number)) / 100,
      'A56.insured-share-of-the-extra-cost': (q) => least(rs(q)[0] as number, Infinity, 1, ...(rows(q).map((r) => n(r[1])) as [number, number, number])),
      'A56.extra-cost-allowed': (q) => {
        const [spent, saved] = rs(q) as [number, number];
        const [turnover, net, ins, un] = rows(q).map((r) => n(r[1])) as [number, number, number, number];
        return least(spent, saved, (net + ins) / turnover, net, ins, un);
      },
      'A56.claim-before-average': (q) => {
        const [short, , ok, saving] = rows(q).map((r) => n(r[1])) as [number, number, number, number];
        return ok - saving + (short * (pc(q)[0] as number)) / 100;
      },
      'A56.claim-with-tests-and-savings': (q) => {
        const [short, spent, saved, saving] = rs(q) as [number, number, number, number];
        const r = note(q, /profit is (\d+)%/) / 100;
        return short * r - saving + least(spent, saved, r, ...(rows(q).map((x) => n(x[1])) as [number, number, number]));
      },
      'A56.sum-that-should-be-insured': (q) => {
        const [r, t] = pc(q) as [number, number];
        const twelve = n(rows(q)[1]?.[1]);
        return ((twelve + (twelve * t) / 100) * r) / 100;
      },
      'A56.claim-after-average': (q) => {
        const [gross, annual, insured] = rs(q) as [number, number, number];
        const need = (annual * (pc(q)[0] as number)) / 100;
        return insured >= need ? gross : (gross / need) * insured;
      },
      'A56.claim-from-start-to-finish': (q) => {
        const [actual, insured] = rs(q) as [number, number];
        const t = 1 + note(q, /raised by (\d+)%/) / 100;
        const [last, annual] = rows(q).map((r) => n(r[1])) as [number, number];
        // The rate cancels: it stands above and below the line.
        return ((last * t - actual) * insured) / (annual * t);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each of the three tests decides a claim now and then', () => {
    const seen = new Set<number>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'A56.extra-cost-allowed', seed);
      const [spent, saved] = rs(q) as [number, number];
      const [turnover, net, ins] = rows(q).map((r) => n(r[1])) as [number, number, number];
      seen.add(n(answerOf(q)) === spent ? 1 : n(answerOf(q)) === (saved * (net + ins)) / turnover ? 2 : 3);
    }
    // With some charges not insured, the sum spent is always above the insured share.
    expect([...seen].sort()).toEqual([2, 3]);
  });
});
