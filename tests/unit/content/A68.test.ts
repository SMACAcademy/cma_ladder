import { describe } from 'vitest';
import { pack } from '@/content/A/A68.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A68';
import { at, cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const no = (q: McqQuestion) => [...q.prompt.text.matchAll(/([\d,]+) (?:of these fully paid |fully paid )?(?:equity )?shares/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
/** All rows of the table but those that do not count: the revaluation reserve and the debts. */
const base = (q: McqQuestion) => q.prompt.tables![0]!.rows.filter((r) => !/Revaluation|Debts|Redemption/.test(r[0]!)).reduce((s, r) => s + Number(r[1]!.replace(/[₹, ]/g, '')), 0);
const equity = (q: McqQuestion) => at(q, 'Equity Share Capital in fully paid shares of ₹ 10');
/** The largest whole number that passes a test, found by halving. */
const largest = (ok: (n: number) => boolean, top: number) => {
  let [lo, hi] = [0, top];
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (ok(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
};

describe('A68 buy-back of shares: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A68.money-from-allowed-sources': (q) => q.prompt.tables![0]!.rows.filter((r) => !/bank|equity/.test(r[0]!)).reduce((s, r) => s + Number(r[1]!.replace(/[₹, ]/g, '')), 0),
      'A68.limit-on-the-number-of-shares': (q) => rs(q)[0]! / rs(q)[1]! / 4,
      'A68.limit-on-the-money': (q) => base(q) / 4,
      'A68.shares-allowed-by-the-money-limit': (q) => {
        const most = base(q) / (q.prompt.text.includes('special resolution') ? 4 : 10);
        return largest((n) => n * rs(q)[0]! <= most, 5_000_000);
      },
      'A68.largest-debt-after-a-buy-back': (q) => {
        const [capital, face, free, price] = rs(q) as [number, number, number, number];
        const n = no(q)[0]!;
        // Capital left, and free reserves after premium and transfer.
        return 2 * (capital - n * face + (free - n * (price - face) - n * face));
      },
      'A68.shares-allowed-by-the-debt-limit': (q) => {
        const [capital, face, free, debt, price] = rs(q) as [number, number, number, number, number];
        return largest((n) => debt <= 2 * (capital - n * face + free - n * price), 5_000_000);
      },
      'A68.most-shares-under-all-limits': (q) => {
        const price = rs(q)[0]!;
        const debt = at(q, 'Debts, secured and unsecured');
        return largest((n) => n * 10 <= equity(q) / 4 && n * price <= base(q) / 4 && debt <= 2 * (base(q) - n * (price + 10)), 5_000_000);
      },
      'A68.highest-price-allowed': (q) => {
        const [all, n] = no(q) as [number, number];
        const [face, free, debt] = rs(q) as [number, number, number];
        const funds = all * face + free;
        return largest((p) => n * p <= funds / 4 && debt <= 2 * (funds - n * (p + face)), 1000);
      },
      'A68.premium-on-a-buy-back': (q) => cap(q, /back ([\d,]+) of/) * rs(q)[2]! - cap(q, /back ([\d,]+) of/) * rs(q)[0]!,
      'A68.capital-redemption-reserve-needed': (q) => no(q)[0]! * rs(q)[0]! - (q.prompt.text.includes('face value of') ? cap(q, /face value of ₹ ([\d,]+)/) : 0),
      'A68.general-reserve-after-a-buy-back': (q) => {
        const premium = no(q)[0]! * (rs(q)[1]! - 10);
        return at(q, 'General Reserve') - (premium - at(q, 'Securities Premium')) - no(q)[0]! * 10;
      },
      'A68.free-reserves-after-a-buy-back': (q) => {
        const [book, sold, , price] = rs(q) as [number, number, number, number];
        return base(q) + (sold - book) - no(q)[0]! * price;
      },
      'A68.earnings-per-share-afterwards': (q) => {
        const [all, gone] = no(q) as [number, number];
        const [profit, price] = rs(q) as [number, number];
        return (profit - gone * price * (pc(q)[0]! / 100)) / (all - gone);
      },
    },
  });
  intermediateChecks(templates, pack);
});
