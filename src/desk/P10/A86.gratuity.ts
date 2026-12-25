/** A86.d1: a year of a funded gratuity plan under Ind AS 19: both sides of the plan, profit or loss, other comprehensive income, and the net liability. */
import { planYear, type PlanYear } from '@/engine/accounting/employeeBenefits';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const P = {
  dbo: 'Present value of the obligation on 1 April 2026', fund: 'Fair value of the plan assets on 1 April 2026', service: 'Current service cost of 2026-27',
  in: 'Contribution of the company, paid on 31 March 2027', out: 'Gratuity paid out of the plan on 31 March 2027',
  dbo2: 'Present value of the obligation on 31 March 2027', fund2: 'Fair value of the plan assets on 31 March 2027',
} as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const rate = rng.pick([6, 7, 8, 9]);
  const open = 100_000 * rng.int(50, 150);
  const fund = 100_000 * Math.round((open * rng.pick([0.6, 0.7, 0.8])) / 100_000);
  const service = 10_000 * rng.int(50, 120);
  const paid = 10_000 * rng.int(20, 60);
  const contributed = 10_000 * rng.int(50, 120);
  const loss = 10_000 * rng.int(12, 40);
  const extra = 10_000 * rng.int(4, 10) * (rng.bool() ? 1 : -1);
  const plan: PlanYear = {
    rate,
    obligation: { opening: open, service, paid, closing: open + (open * rate) / 100 + service - paid + loss },
    assets: { opening: fund, contributed, paid, closing: fund + (fund * rate) / 100 + contributed - paid + extra },
  };
  const y = planYear(plan);
  if (!clean(y.interestCost, y.interestIncome) || y.closingLiability < 200_000) return null;
  const up = extra > 0;
  return {
    prompt: {
      text: `${who} follows Ind AS and has a gratuity plan with a separate fund. The discount rate on 1 April 2026 is ${rate}%. These are the figures of the plan:\n\n(a) Show how the obligation and the plan assets moved in 2026-27, and find the remeasurements.\n(b) What goes into profit or loss, and what into other comprehensive income?\n(c) Prove the net liability on 31 March 2027.`,
      tables: [given([[P.dbo, open], [P.fund, fund], [P.service, service], [P.in, contributed], [P.out, paid], [P.dbo2, plan.obligation.closing], [P.fund2, plan.assets.closing]])],
    },
    conventions: ['Current service cost is measured on the last day of the year.', 'Leave out tax. The asset ceiling plays no part here.'],
    checkpoints: [
      money('net', 'Net interest of 2026-27', y.netInterest, 'One rate is used, on the opening obligation and on the opening plan assets.'),
      money('cost', 'Cost in profit or loss', y.profitOrLoss, 'Service cost and net interest.', (o) => (o.net ?? 0) + service),
      money('loss', 'Actuarial loss on the obligation', loss, 'Compare the closing obligation with the one that was to be expected.'),
      money('oci', 'Loss in other comprehensive income', y.oci, 'Set the result on the plan assets against the actuarial loss.', (o) => (o.loss ?? 0) - extra),
      money('liability', 'Net liability on 31 March 2027', y.closingLiability, 'It can be found in two ways, which have to agree.'),
    ],
    answer: [
      {
        text: `**(a) The obligation and the plan assets**\nInterest at ${rate}%: ${inr(y.interestCost)} on the obligation and ${inr(y.interestIncome)} on the plan assets.`,
        tables: [
          statement('The plan in 2026-27', [
            ['On 1 April 2026', open, fund],
            ['Interest', y.interestCost, y.interestIncome],
            ['Current service cost', service, 0],
            ['Contribution', 0, contributed],
            ['Gratuity paid', -paid, -paid],
            ['**Expected on 31 March 2027**', plan.obligation.closing - loss, plan.assets.closing - extra],
            ['Remeasurement: the difference', loss, extra],
            ['**On 31 March 2027**', plan.obligation.closing, plan.assets.closing],
          ], ['Obligation ₹', 'Plan assets ₹']),
        ],
      },
      { text: `The obligation is higher than expected, which is an actuarial loss of **${inr(loss)}**. The plan assets are ${up ? 'higher' : 'lower'} than expected, which is a ${up ? 'gain' : 'loss'} of ${inr(Math.abs(extra))}.` },
      {
        text: '**(b) Where the sums go**',
        tables: [
          statement('Cost of the plan in 2026-27', [
            ['Current service cost', service],
            ['Net interest', y.netInterest],
            ['**Profit or loss**', y.profitOrLoss],
            ['Actuarial loss on the obligation', loss],
            [`${up ? 'Less: return' : 'Return'} on plan assets ${up ? 'above' : 'below'} the interest`, -extra],
            ['**Loss in other comprehensive income**', y.oci],
          ]),
        ],
      },
      {
        text: '**(c) Proof of the net liability**',
        tables: [
          statement('Net liability', [
            ['On 1 April 2026', y.openingLiability],
            ['Add: cost in profit or loss', y.profitOrLoss],
            ['Add: loss in other comprehensive income', y.oci],
            ['Less: contribution', -contributed],
            ['**On 31 March 2027**', y.closingLiability],
          ]),
        ],
      },
      { text: `This agrees with ${num(plan.obligation.closing)} − ${num(plan.assets.closing)} = **${inr(y.closingLiability)}**.` },
    ],
    guide: [
      step(1, `Interest on both sides at ${rate}%, on the opening figures`),
      step(1, 'Expected closing obligation, with service cost and gratuity paid'),
      step(1, 'Expected closing plan assets, with the contribution and gratuity paid'),
      step(1, `Actuarial loss of ${inr(loss)}, and the ${up ? 'gain' : 'loss'} on plan assets`),
      step(1, `Cost in profit or loss: ${inr(y.profitOrLoss)}`),
      step(1, `Loss in other comprehensive income: ${inr(y.oci)}`),
      step(1, 'Net liability proved from the opening one'),
    ],
    watch: [
      'The contribution is no cost. It moves money from the company into the plan.',
      'Gratuity paid lowers the obligation and the plan assets by the same sum, so the net liability stays as it is.',
      'Use the discount rate for the plan assets as well, and not what they really earned.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const r = grab(s, /1 April 2026 is (\d+)%/) / 100;
  const grown = (f(P.dbo) - f(P.fund)) * (1 + r);
  const net = f(P.dbo2) - f(P.fund2);
  return agrees(s, {
    net: grown - (f(P.dbo) - f(P.fund)),
    cost: (f(P.dbo) - f(P.fund)) * r + f(P.service),
    loss: f(P.dbo2) + f(P.out) - f(P.service) - f(P.dbo) * (1 + r),
    oci: net - (grown + f(P.service) - f(P.in)),
    liability: net,
  });
}

export const gratuityUnit = unitsFor('A86')(1, 'A gratuity plan for one year', 'Movement of the plan, profit or loss, other comprehensive income, and proof', { build, verify });
