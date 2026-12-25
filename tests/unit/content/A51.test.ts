import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A51.pack';
import { templates } from '@/generators/A/A51';
import { answerOf, at, build, cap, n, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const nums = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => n(m[1]));
const cons = (q: McqQuestion) => q.conventions.join(' ');
const rate = (q: McqQuestion) => Number(/(\d+)%/.exec(cons(q))?.[1] ?? NaN) / 100;
const inText = (q: McqQuestion) => cap(q, /implicit rate is (\d+)%/) / 100;
/** Factors worked again from the rate, to three places. */
const f = (r: number, y: number) => Number(toDecimals(1 / (1 + r) ** y, 3));
const sumOf = (r: number, y: number) => Array.from({ length: y }, (_, i) => f(r, i + 1)).reduce((a, b) => a + b, 0);

describe('A51 leases: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A51.minimum-lease-payments-of-the-lessee': (q) => at(q, 'Lease term (years)') * at(q, 'Rent a year') - at(q, 'Lease term (years)') * at(q, 'Maintenance a year, included in the rent') + at(q, 'Residual value guaranteed by the lessee'),
      'A51.gross-investment-of-the-lessor': (q) => at(q, 'Lease term (years)') * (at(q, 'Rent a year') - at(q, 'Maintenance a year, included in the rent')) + ['the lessee', 'an insurer', 'nobody'].reduce((s, w) => s + at(q, `Residual value guaranteed by ${w}`), 0),
      'A51.recorded-by-the-lessee-at-the-start': (q) => {
        const [rent = NaN, own = NaN, , fair = NaN] = nums(q);
        const years = cap(q, /for (\d+) years/);
        return Math.min(Math.round(rent * sumOf(rate(q), years) + own * f(rate(q), years)), fair);
      },
      'A51.principal-in-the-first-rent': (q) => (nums(q)[1] ?? NaN) - (nums(q)[0] ?? NaN) * inText(q),
      'A51.finance-charge-of-the-second-year': (q) => {
        const [start = NaN, rent = NaN] = nums(q);
        return Math.round((start - (rent - Math.round(start * inText(q)))) * inText(q));
      },
      'A51.charge-when-rent-is-paid-in-advance': (q) => {
        const [start = NaN, rent = NaN] = nums(q);
        const lent = start - rent;
        const one = Math.round(lent * inText(q));
        return one + Math.round((lent - (rent - one)) * inText(q));
      },
      'A51.depreciation-of-the-lessee': (q) => {
        const [asset = NaN, direct = NaN, scrap = 0] = nums(q);
        const life = cap(q, /used for (\d+) years/);
        return q.prompt.text.includes('goes back') ? (asset + direct) / Math.min(life, cap(q, /runs for (\d+) years/)) : (asset + direct - scrap) / life;
      },
      // Rents less present value, with the rent found from the factors.
      'A51.unearned-finance-income': (q) => {
        const [fair = NaN, end = NaN] = nums(q);
        const years = cap(q, /lease for (\d+) years/);
        const rent = Math.round((fair - end * f(rate(q), years)) / sumOf(rate(q), years));
        return rent * years - fair + end;
      },
      'A51.finance-income-of-the-second-year': (q) => {
        const [fair = NaN, rent = NaN] = nums(q);
        return Math.round((fair + Math.round(fair * inText(q)) - rent) * inText(q));
      },
      'A51.rent-spread-over-an-operating-lease': (q) => {
        const [low = NaN, high = NaN] = nums(q);
        const count = (re: RegExp) => ({ one: 1, two: 2 })[re.exec(q.prompt.text)?.[1] ?? ''] ?? Number(re.exec(q.prompt.text)?.[1] ?? NaN);
        return (low * count(/a year for (\w+) year/) + high * count(/for the last (\w+) year/)) / cap(q, /lease for (\d+) years/);
      },
      'A51.right-of-use-asset-at-the-start': (q) => {
        const xs = (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1]));
        return xs.reduce((s, x) => s + x, 0) - 2 * (xs[2] ?? NaN) - (xs[5] ?? NaN);
      },
      'A51.rent-payable-in-the-balance-sheet': (q) => {
        const [first = NaN, step = NaN] = nums(q);
        const [years, end] = [cap(q, /for (\d+) years/), cap(q, /end of year (\d+)/)];
        // Rent of year k is step × (k − 1) above the first; what is owed is step × at × (years − at) ÷ 2.
        return first > 0 ? (step * end * (years - end)) / 2 : NaN;
      },
      'A51.profit-released-on-a-finance-leaseback': (q) => ((nums(q)[1] ?? NaN) - (nums(q)[0] ?? NaN)) / cap(q, /finance lease of (\d+) years/),
      'A51.first-year-cost-under-both-standards': (q) => {
        const rent = nums(q)[0] ?? NaN;
        const years = cap(q, /for (\d+) years/);
        const start = Math.round(rent * sumOf(rate(q), years));
        return start / years + start * rate(q) - rent;
      },
    },
  });
  levelSuite(templates, pack);

  it('the implicit rate makes all receipts worth the fair value', () => {
    for (let seed = 1; seed <= 120; seed += 1) {
      const q = build(templates, 'A51.rate-implicit-in-the-lease', seed) as McqQuestion;
      const [fair = NaN, rent = NaN, own = NaN, open = NaN] = nums(q);
      const years = cap(q, /for (\d+) years/);
      const worth = (r: number) => rent * sumOf(r, years) + (own + open) * f(r, years);
      const right = parseFloat(String(answerOf(q))) / 100;
      expect(Math.abs(worth(right) - fair), `seed ${seed}`).toBeLessThan(1);
      expect(worth(right - 0.02)).toBeGreaterThan(fair);
      expect(worth(right + 0.02)).toBeLessThan(fair);
    }
  });

  it('a sale and operating leaseback: both parts together are the whole difference', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      const q = build(templates, 'A51.result-of-a-sale-and-operating-leaseback', seed) as McqQuestion;
      const [c, fair, price] = [at(q, 'Carrying amount in the books of the seller'), at(q, 'Fair value'), at(q, 'Selling price')];
      const [now = NaN, later = NaN] = String(answerOf(q)).split('; ').map((s) => (s.includes('nothing') ? 0 : n(/₹ ([\d,]+)/.exec(s)?.[1]) * (s.includes('loss') ? -1 : 1)));
      expect(now + later, `seed ${seed}`).toBe(price - c);
      if (price > fair) expect(later).toBe(price - fair);
      else expect(later).toBe(cons(q).includes('to make good the loss') ? price - c : 0);
    }
  });
});
