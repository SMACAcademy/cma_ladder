/** A81.d3: a whole question: Revenue Accounts for fire and marine side by side, and the Profit and Loss Account with its appropriation. */
import { pickInsurer } from '@/generators/A/A81.shared';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { count, given, grab } from './company.kit';
import { lakh, lines } from './A78.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A81');
const R = { net: 'Net premium', res: 'Reserve for unexpired risk on 1 April 2025', paid: 'Net claims paid', oc: 'Claims outstanding on 1 April 2025', cc: 'Claims outstanding on 31 March 2026', com: 'Net commission', exp: 'Operating expenses', int: 'Interest on the policyholders’ funds' } as const;
const G = { inv: 'Interest and dividends on the shareholders’ funds', gain: 'Profit on sale of investments of the shareholders’ funds', cost: 'Expenses not related to the insurance business', bf: 'Balance of profit on 1 April 2025', div: 'Interim dividend paid' } as const;
type K = keyof typeof R;
const KEYS = Object.keys(R) as K[];

function dept(rng: Rng, lo: number, hi: number, pct: number) {
  const net = 20 * rng.int(lo, hi);
  const p = (a: number, b: number) => 2 * Math.round((net * (a + (b - a) * rng.next())) / 2);
  const x: Record<K, number> = { net, res: p(pct / 100 - 0.12, pct / 100 + 0.08), paid: p(0.36, 0.48), oc: p(0.04, 0.08), cc: p(0.05, 0.1), com: p(0.07, 0.12), exp: p(0.09, 0.15), int: p(0.04, 0.09) };
  const closing = (net * pct) / 100;
  const earned = net + x.res - closing;
  const claims = x.paid + x.cc - x.oc;
  return { x, closing, earned, claims, profit: earned + x.int - claims - x.com - x.exp };
}

function build(rng: Rng): DeskSheet | null {
  const f = dept(rng, 40, 110, 50);
  const m = dept(rng, 15, 45, 100);
  const t = (a: number, b: number) => 2 * rng.int(a, b);
  const g = { inv: t(20, 70), gain: t(3, 15), cost: t(3, 12), bf: t(10, 60), div: t(10, 40) };
  const before = f.profit + m.profit + g.inv + g.gain - g.cost;
  const tax = before / 4;
  const net = before - tax;
  const carried = net + g.bf - g.div;
  if (!clean(f.profit, m.profit, tax, carried) || f.profit < 40 || m.profit < 20 || f.x.res === f.closing || m.x.res === m.closing || g.div > net / 2 || f.x.oc === f.x.cc || m.x.oc === m.x.cc) return null;
  const name = pickInsurer(rng);
  const two = (k: K) => [f.x[k], m.x[k]] as const;
  return {
    prompt: {
      text: `${name} carries on fire and marine business. These are its figures for the year ended 31 March 2026, in ₹ lakh. The reserve for unexpired risk is 50% of the net premium for fire and 100% for marine.\n\nPrepare the Revenue Accounts of both classes in columns, and the Profit and Loss Account with its appropriation. Provide for tax at 25% of the profit before tax.`,
      tables: [{ head: ['Insurance business', 'Fire', 'Marine'], rows: KEYS.map((k) => [R[k], num(f.x[k]), num(m.x[k])]) }, given((Object.keys(G) as (keyof typeof G)[]).map((k) => [G[k], g[k]] as const), ['Company as a whole', '₹ lakh'])],
    },
    conventions: ['Premium, claims and commission are given after reinsurance. No transfer to reserves is made.'],
    checkpoints: [
      count('fe', 'Premium earned, fire, in ₹ lakh', f.earned, 'Half of the net premium is kept back, and the old reserve comes in.'),
      count('fp', 'Operating profit, fire, in ₹ lakh', f.profit, 'Claims incurred, not claims paid.', (own) => (own.fe ?? 0) + f.x.int - f.claims - f.x.com - f.x.exp),
      count('mp', 'Operating profit, marine, in ₹ lakh', m.profit, 'The reserve for marine is 100% of the net premium.'),
      count('pbt', 'Profit before tax, in ₹ lakh', before, 'Add what belongs to the shareholders’ funds.', (own) => (own.fp ?? 0) + (own.mp ?? 0) + g.inv + g.gain - g.cost),
      count('pat', 'Profit after tax, in ₹ lakh', net, 'Tax is 25%.', (own) => (own.pbt ?? 0) * 0.75),
      count('carried', 'Balance carried to the Balance Sheet, in ₹ lakh', carried, 'The old balance comes in, the dividend goes out.', (own) => (own.pat ?? 0) + g.bf - g.div),
    ],
    answer: [
      {
        text: '**Workings**',
        tables: [
          lines('Premium earned', [['Net premium', ...two('net')], ['Add: reserve on 1 April 2025', ...two('res')], ['Less: reserve on 31 March 2026', -f.closing, -m.closing], ['**Premium earned**', f.earned, m.earned]], ['Fire', 'Marine']),
          lines('Claims incurred', [['Net claims paid', ...two('paid')], ['Add: outstanding on 31 March 2026', ...two('cc')], ['Less: outstanding on 1 April 2025', -f.x.oc, -m.x.oc], ['**Claims incurred**', f.claims, m.claims]], ['Fire', 'Marine']),
        ],
      },
      {
        text: `**Revenue Accounts of ${name} for the year ended 31 March 2026**`,
        tables: [
          lines('Revenue Accounts (₹ lakh)', [
            ['Premium earned (net)', f.earned, m.earned], ['Interest, dividend and rent (gross)', ...two('int')], ['**Total (A)**', f.earned + f.x.int, m.earned + m.x.int],
            ['Claims incurred (net)', f.claims, m.claims], ['Commission (net)', ...two('com')], ['Operating expenses of the insurance business', ...two('exp')], ['**Total (B)**', f.claims + f.x.com + f.x.exp, m.claims + m.x.com + m.x.exp],
            ['**Operating profit (A − B)**', f.profit, m.profit],
          ], ['Fire', 'Marine']),
        ],
      },
      {
        text: `**Profit and Loss Account of ${name} for the year ended 31 March 2026**`,
        tables: [
          lines('Profit and Loss Account', [
            ['Operating profit, fire', f.profit], ['Operating profit, marine', m.profit], ['Interest and dividends on the shareholders’ funds', g.inv], ['Profit on sale of investments', g.gain], ['Less: expenses not related to the insurance business', -g.cost],
            ['**Profit before tax**', before], ['Less: provision for tax, 25%', -tax], ['**Profit after tax**', net], ['Balance brought forward', g.bf], ['Less: interim dividend', -g.div], ['**Balance carried to the Balance Sheet**', carried],
          ]),
        ],
      },
    ],
    guide: [
      step(0.5, 'Reserves of 50% for fire and 100% for marine'),
      step(1, `Premium earned: fire ${lakh(f.earned)}, marine ${lakh(m.earned)}`),
      step(1, `Claims incurred: fire ${lakh(f.claims)}, marine ${lakh(m.claims)}`),
      step(1, `Operating profit of fire business, ${lakh(f.profit)}`),
      step(1, `Operating profit of marine business, ${lakh(m.profit)}`),
      step(0.5, 'Income of the shareholders’ funds in the Profit and Loss Account only'),
      step(1, `Profit before tax of ${lakh(before)}`),
      step(0.5, `Tax of ${lakh(tax)}`),
      step(0.5, `Balance of ${lakh(carried)} carried to the Balance Sheet`),
    ],
    watch: ['With a reserve of 100% the premium earned in marine business equals the old reserve.', 'Interest on the two kinds of funds goes to two different accounts.', 'The interim dividend is an appropriation. It does not lower the profit.'],
  };
}

export const companyUnit = wholeQuestion(
  unitOf(3, 'Two Revenue Accounts and the Profit and Loss Account', 'Fire and marine in columns, then profit, tax and appropriation', {
    build,
    verify(s) {
      const col = (l: string, i: 1 | 2) => Number((s.prompt.tables?.[0]?.rows.find((r) => r[0] === l)?.[i] ?? 'NaN').replace(/,/g, ''));
      const run = (i: 1 | 2, kept: number) => col(R.net, i) * (1 - kept) + col(R.res, i) + col(R.int, i) - col(R.paid, i) + col(R.oc, i) - col(R.cc, i) - col(R.com, i) - col(R.exp, i);
      const fp = run(1, grab(s, /is (\d+)% of the net premium for fire/) / 100);
      const mp = run(2, grab(s, /and (\d+)% for marine/) / 100);
      const pbt = fp + mp + figure(s, G.inv) + figure(s, G.gain) - figure(s, G.cost);
      return agrees(s, { fe: col(R.net, 1) / 2 + col(R.res, 1), fp, mp, pbt, pat: pbt * 0.75, carried: pbt * 0.75 + figure(s, G.bf) - figure(s, G.div) });
    },
  }),
);
