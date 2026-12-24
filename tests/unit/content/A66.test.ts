import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A66.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A66';
import { at, build, cap, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];
/** '… two new shares for every five held' as 2 ÷ 5. */
const part = (q: McqQuestion, kind = 'new share') => {
  const m = new RegExp(`(\\w+) ${kind}s? for every (\\w+) held`).exec(q.prompt.text)!;
  return WORDS.indexOf(m[1]!) / WORDS.indexOf(m[2]!);
};
const no = (q: McqQuestion) => [...q.prompt.text.matchAll(/([\d,]+) (?:fully paid |new )?(?:sweat )?(?:equity )?shares/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
const [CRR, SP, GR] = ['Capital Redemption Reserve', 'Securities Premium', 'General Reserve'];

/** Price after: for one old share there are `x` new ones at `p`. */
const after = (m: number, p: number, x: number) => (m + x * p) / (1 + x);

describe('A66 rights issue, bonus issue and sweat equity: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A66.money-raised-by-a-rights-issue': (q) => {
        const [capital, face, premium] = rs(q) as [number, number, number];
        return Math.round((capital / face) * part(q) * (face + premium));
      },
      'A66.price-after-a-rights-issue': (q) => Math.round(after(rs(q)[0]!, rs(q)[1]!, part(q))),
      'A66.rights-sold-by-a-holder': (q) => {
        const [m, p] = rs(q) as [number, number];
        // The same sum as the fall in the value of the shares held.
        return Math.round(no(q)[0]! * (m - after(m, p, part(q))));
      },
      'A66.net-payment-when-some-rights-are-sold': (q) => {
        const [p, m] = rs(q) as [number, number];
        const [mine, taken] = no(q) as [number, number];
        const e = after(m, p, part(q));
        // Value of the holding after, less its value before.
        return Math.round((mine + taken) * e - mine * m);
      },
      'A66.price-after-rights-and-bonus': (q) => Math.round(after(rs(q)[0]!, rs(q)[1]!, part(q)) / (1 + part(q, 'fully paid bonus share'))),
      'A66.sum-capitalised-by-a-bonus': (q) => Math.round(rs(q)[0]! * part(q, 'bonus share')),
      'A66.reserves-open-to-a-bonus': (q) => {
        const full = q.prompt.text.includes('pay up fully paid bonus shares');
        const barred = full ? /Revaluation|Debenture/ : /Revaluation|Debenture|Securities Premium|Capital Redemption/;
        return q.prompt.tables![0]!.rows.filter((r) => !barred.test(r[0]!)).reduce((s, r) => s + Number(r[1]!.replace(/[₹, ]/g, '')), 0);
      },
      'A66.general-reserve-after-a-bonus': (q) => Math.round(at(q, CRR!) + at(q, SP!) + at(q, GR!) - no(q)[0]! * part(q, 'bonus share') * 10),
      'A66.partly-paid-shares-made-full': (q) => {
        const [face, paid, capital] = rs(q) as [number, number, number];
        const all = no(q)[0]!;
        const partly = (all * face - capital) / (face - paid);
        return partly * (face - paid);
      },
      'A66.general-reserve-after-a-call-and-a-bonus': (q) => {
        const [full, partly] = no(q) as [number, number];
        const call = partly * (10 - cap(q, /with ₹ (\d+) paid/));
        const bonus = (full + partly) * part(q, 'bonus share') * 10;
        return Math.round(at(q, GR!) - call - (bonus - at(q, CRR!) - at(q, SP!)));
      },
      'A66.largest-bonus-issue': (q) => {
        const partly = cap(q, /([\d,]+) of these/);
        return (at(q, GR!) + at(q, SP!) + at(q, CRR!) - 2 * partly - cap(q, /keep ₹ ([\d,]+)/)) / 10;
      },
      'A66.sweat-equity-for-services': (q) => no(q)[0]! * rs(q)[2]! - no(q)[0]! * rs(q)[1]!,
      'A66.sweat-equity-allowed-in-a-year': (q) => {
        const [capital, face, price] = rs(q) as [number, number, number];
        return Math.max((capital / face) * 0.15, 50_000_000 / price);
      },
      'A66.sweat-equity-with-an-asset': (q) => {
        const [, price, asset, fair] = rs(q) as [number, number, number, number];
        return no(q)[0]! * fair - no(q)[0]! * price - asset;
      },
      'A66.sweat-equity-and-profit': (q) => {
        const [, price, fair, asset, before] = rs(q) as [number, number, number, number, number];
        const years = cap(q, /over (\d+) years/);
        // Charged now: the gap, less the part of the asset that is still there at the end of the year.
        return before - (no(q)[0]! * (fair - price) - (asset * (years - 1)) / years);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('says that the company is unlisted, as listed ones follow other limits on sweat equity', () => {
    for (let seed = 1; seed <= 30; seed++) expect(build<McqQuestion>(templates, 'A66.sweat-equity-allowed-in-a-year', seed).prompt.text).toContain('an unlisted company');
  });

  it('states the basis whenever a capital profit is among the reserves', () => {
    let seen = 0;
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'A66.reserves-open-to-a-bonus', seed);
      const listed = q.prompt.tables![0]!.rows.some((r) => r[0]!.startsWith('Capital Reserve'));
      expect(q.conventions.some((c) => c.includes('capital profit'))).toBe(listed);
      seen += Number(listed);
    }
    expect(seen).toBeGreaterThan(10);
  });
});
