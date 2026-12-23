/** C15.d3: three control accounts completed backwards from sales to purchases. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { account, agrees, clean, figure, inr, num, pickFirm, pickMonth, step, unitsFor } from './kit';

const D = { stores: 'Stores', wip: 'Work in progress', finished: 'Finished goods' } as const;
const F = {
  sales: 'Sales',
  margin: 'Profit on goods sold, as a percentage of sales',
  direct: 'Direct wages',
  rate: 'Overheads absorbed, as a percentage of direct wages',
  indirect: 'Indirect material issued to the factory',
  back: 'Material returned to the store from jobs',
} as const;

function build(rng: Rng): DeskSheet | null {
  const open = { stores: rng.step(12_000, 40_000, 500), wip: rng.step(10_000, 36_000, 500), finished: rng.step(12_000, 48_000, 500) };
  const close = { stores: rng.step(12_000, 44_000, 500), wip: rng.step(10_000, 40_000, 500), finished: rng.step(12_000, 50_000, 500) };
  const margin = rng.pick([10, 15, 20, 25]);
  const sales = rng.step(2_40_000, 4_80_000, 10_000);
  const pct = rng.pick([50, 60, 75, 80, 125]);
  const direct = rng.step(36_000, 64_000, 2000);
  const [indirect, back] = [rng.step(3000, 9000, 500), rng.step(1500, 6000, 500)];
  const absorbed = (direct * pct) / 100;
  const cost = (sales * (100 - margin)) / 100;
  const done = cost + close.finished - open.finished;
  const material = done + close.wip + back - open.wip - direct - absorbed;
  const bought = close.stores + material + indirect - open.stores - back;
  if (!clean(cost, done, material, bought, absorbed) || material < 50_000 || bought < 40_000 || Object.keys(open).some((k) => open[k as 'wip'] === close[k as 'wip'])) return null;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];

  const checkpoints: Checkpoint[] = [
    { id: 'cost', label: 'Cost of finished goods sold', unit: 'rupees', value: cost, tolerance: 0, look: `Profit is ${margin}% of sales, so cost is ${100 - margin}% of sales.` },
    { id: 'done', label: 'Cost of jobs completed', unit: 'rupees', value: done, tolerance: 0, look: 'In the finished goods account: goods sold and closing balance, less opening balance.', fromOwn: (o) => (o.cost ?? 0) + close.finished - open.finished },
    { id: 'absorbed', label: 'Overheads absorbed', unit: 'rupees', value: absorbed, tolerance: 0, look: `${pct}% of direct wages.` },
    { id: 'material', label: 'Material issued to jobs', unit: 'rupees', value: material, tolerance: 0, look: 'In work in progress: jobs completed, material returned and closing balance, less opening balance, wages and overheads.', fromOwn: (o) => (o.done ?? 0) + close.wip + back - open.wip - direct - (o.absorbed ?? 0) },
    { id: 'bought', label: 'Material purchased', unit: 'rupees', value: bought, tolerance: 0, look: 'In the stores account: both kinds of issue and closing balance, less opening balance and material returned from jobs.', fromOwn: (o) => close.stores + (o.material ?? 0) + indirect - open.stores - back },
  ];

  return {
    prompt: {
      text: `A part of the cost records of ${firm} for ${month} was lost. What is left is given below. Prepare the following control accounts with their missing figures:\n(a) Finished Goods Control Account,\n(b) Work-in-Progress Control Account, and\n(c) Stores Ledger Control Account.`,
      tables: [
        { caption: 'Balances (₹)', head: ['Control account', 'Opening', 'Closing'], rows: (['stores', 'wip', 'finished'] as const).map((k) => [D[k], num(open[k]), num(close[k])]) },
        {
          caption: 'Other figures',
          head: ['Particulars', 'Details'],
          rows: [
            [F.sales, inr(sales)],
            [F.margin, `${margin}%`],
            [F.direct, inr(direct)],
            [F.rate, `${pct}%`],
            [F.indirect, inr(indirect)],
            [F.back, inr(back)],
          ],
        },
      ],
    },
    conventions: [
      'Cost books are kept apart from the financial books.',
      'Profit here means sales less the cost of the finished goods sold, before selling expenses.',
      'No material was returned to suppliers, and there was no shortage.',
    ],
    checkpoints,
    answer: [
      {
        text: '**(a) Finished goods**',
        tables: [account('Finished Goods Control Account', ['₹'], [['To Balance b/d', open.finished], ['To Work-in-Progress Control A/c (balancing figure)', done]], [['By Cost of Sales A/c', cost], ['By Balance c/d', close.finished]])],
      },
      {
        text: '**(b) Work in progress**',
        tables: [
          account(
            'Work-in-Progress Control Account',
            ['₹'],
            [['To Balance b/d', open.wip], ['To Wages Control A/c', direct], ['To Production Overhead Control A/c', absorbed], ['To Stores Ledger Control A/c (balancing figure)', material]],
            [['By Stores Ledger Control A/c (returned)', back], ['By Finished Goods Control A/c', done], ['By Balance c/d', close.wip]],
          ),
        ],
      },
      {
        text: '**(c) Stores**',
        tables: [
          account(
            'Stores Ledger Control Account',
            ['₹'],
            [['To Balance b/d', open.stores], ['To Work-in-Progress Control A/c (returned)', back], ['To General Ledger Adjustment A/c (balancing figure)', bought]],
            [['By Work-in-Progress Control A/c', material], ['By Production Overhead Control A/c', indirect], ['By Balance c/d', close.stores]],
          ),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Cost of goods sold: ${inr(sales)} × ${100 - margin}% = ${inr(cost)}.`,
          `2. Jobs completed: ${num(cost)} + ${num(close.finished)} − ${num(open.finished)} = ${inr(done)}.`,
          `3. Overheads absorbed: ${inr(direct)} × ${pct}% = ${inr(absorbed)}.`,
          `4. Material issued to jobs: ${num(back)} + ${num(done)} + ${num(close.wip)} − ${num(open.wip)} − ${num(direct)} − ${num(absorbed)} = ${inr(material)}.`,
          `5. Material purchased: ${num(material)} + ${num(indirect)} + ${num(close.stores)} − ${num(open.stores)} − ${num(back)} = ${inr(bought)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Cost of goods sold of ${inr(cost)}, from the percentage on sales`),
      step(1, `Finished goods account completed, with ${inr(done)} from work in progress`),
      step(0.5, `Overheads absorbed of ${inr(absorbed)}`),
      step(1, 'Work-in-progress account: opening balance, wages and overheads on the debit side'),
      step(0.5, 'Work-in-progress account: material returned to the store on the credit side'),
      step(1, `Material issued of ${inr(material)} as the balancing figure`),
      step(1, 'Stores account: indirect material credited and material returned debited'),
      step(1, `Purchases of ${inr(bought)} as the balancing figure, from the General Ledger Adjustment Account`),
    ],
    watch: [
      'Start with the account in which only one figure is missing. Here that is finished goods.',
      'The percentage is on sales. Do not add it to cost.',
      'Material returned from jobs appears in two accounts, on opposite sides.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rise = (k: keyof typeof D) => figure(s, D[k], 2) - figure(s, D[k]);
  const cost = figure(s, F.sales) * (1 - figure(s, F.margin) / 100);
  const absorbed = (figure(s, F.direct) * figure(s, F.rate)) / 100;
  const done = cost + rise('finished');
  // Net material used by jobs, then the gross issue, then purchases for everything that left or stayed.
  const net = done + rise('wip') - figure(s, F.direct) - absorbed;
  return agrees(s, { cost, done, absorbed, material: net + figure(s, F.back), bought: net + figure(s, F.indirect) + rise('stores') });
}

export const missingUnit = unitsFor('C15')(3, 'Control accounts from incomplete records', 'Three control accounts with their balancing figures', { build, verify });
