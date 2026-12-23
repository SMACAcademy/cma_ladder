/** C12.d3: under-absorbed overheads: how much, why, and how they are closed, with the Production Overhead Control Account. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { RATE_SLACK, account, agrees, clean, figure, inr, num, pickFirm, slack, step, unitsFor, type Entry } from './kit';

const D = {
  budget: 'Budgeted production overheads',
  hours: 'Budgeted machine hours',
  worked: 'Machine hours worked',
  incurred: 'Production overheads booked in the year',
  strike: 'Wages paid for a strike period, included above',
  stores: 'Obsolete stores written off, included above',
  planning: 'Part of the rest that is due to bad planning',
  sold: 'Units made and sold',
  finished: 'Units in finished stock',
  wip: 'Units in progress, half complete',
} as const;

function build(rng: Rng): DeskSheet | null {
  const rate = rng.step(20, 60, 5);
  const hours = rng.step(12_000, 30_000, 1000);
  const worked = hours - 100 * rng.int(8, 40);
  const [sold, finished, wip] = [rng.step(6000, 18_000, 500), rng.step(1000, 5000, 500), rng.step(1000, 6000, 1000)];
  const complete = sold + finished + wip / 2;
  const extra = rng.int(2, 6);
  const pct = rng.pick([20, 25, 40, 50, 60]);
  const normal = complete * extra;
  const under = (normal * 100) / (100 - pct);
  const planning = under - normal;
  const [strike, stores] = [rng.step(6000, 24_000, 500), rng.step(4000, 16_000, 500)];
  const absorbed = worked * rate;
  const net = absorbed + under;
  const booked = net + strike + stores;
  if (!clean(under, planning, net) || under > absorbed * 0.3 || under < absorbed * 0.05) return null;
  const firm = pickFirm(rng);
  const toProfit = strike + stores + planning;

  const checkpoints: Checkpoint[] = [
    { id: 'absorbed', label: 'Overheads absorbed', unit: 'rupees', value: absorbed, tolerance: 0, look: 'Budgeted overheads ÷ budgeted hours gives the rate. Multiply it by the hours worked.' },
    { id: 'net', label: 'Overheads incurred, without the abnormal items', unit: 'rupees', value: net, tolerance: 0, look: 'Take the wages of the strike period and the obsolete stores off the amount booked.' },
    { id: 'under', label: 'Overheads under-absorbed', unit: 'rupees', value: under, tolerance: 0, look: 'Overheads incurred, without the abnormal items, less overheads absorbed.', fromOwn: (o) => (o.net ?? 0) - (o.absorbed ?? 0) },
    { id: 'rate', label: 'Supplementary rate for a complete unit', unit: 'rupees', value: extra, tolerance: RATE_SLACK / 2, look: 'Only the part not due to bad planning is shared. Two units half complete count as one.', fromOwn: (o) => ((o.under ?? 0) * (100 - pct)) / 100 / complete },
    { id: 'sales', label: 'Under-absorbed overheads charged to cost of sales', unit: 'rupees', value: sold * extra, tolerance: slack(sold), look: 'Units sold × supplementary rate.', fromOwn: (o) => sold * (o.rate ?? 0) },
    { id: 'profit', label: 'Total charged to the Costing Profit and Loss Account', unit: 'rupees', value: toProfit, tolerance: 2, look: 'Strike wages, obsolete stores and the part due to bad planning.', fromOwn: (o) => strike + stores + ((o.under ?? 0) * pct) / 100 },
  ];

  const debit: Entry[] = [['To Overheads booked', booked]];
  const credit: Entry[] = [
    ['By Work-in-Progress Control A/c (absorbed)', absorbed],
    ['By Costing Profit and Loss A/c (strike wages)', strike],
    ['By Costing Profit and Loss A/c (obsolete stores)', stores],
    ['By Costing Profit and Loss A/c (bad planning)', planning],
    ['By Cost of Sales A/c', sold * extra],
    ['By Finished Goods Control A/c', finished * extra],
    ['By Work-in-Progress Control A/c', (wip / 2) * extra],
  ];

  return {
    prompt: {
      text: `${firm} absorbs production overheads at a predetermined rate per machine hour. The figures for the year ended 31 March 2027 are given below.\n\n(a) Find the overheads under-absorbed. (2 marks)\n(b) Show how the difference is treated in the cost accounts. (3 marks)\n(c) Prepare the Production Overhead Control Account. (2 marks)`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            [D.budget, inr(hours * rate)],
            [D.hours, num(hours)],
            [D.worked, num(worked)],
            [D.incurred, inr(booked)],
            [D.strike, inr(strike)],
            [D.stores, inr(stores)],
            [D.planning, `${pct}%`],
            [D.sold, num(sold)],
            [D.finished, num(finished)],
            [D.wip, num(wip)],
          ],
        },
      ],
    },
    conventions: [
      'The strike and the loss of stores are abnormal. “The rest” means the under-absorption that remains when these two items are taken out.',
      'What is not due to bad planning comes from a rise in normal costs, and a supplementary rate is used for it.',
      'There was no opening stock of any kind.',
    ],
    checkpoints,
    answer: [
      {
        text: '**(a) Overheads under-absorbed**',
        tables: [
          {
            head: ['Particulars', '₹', '₹'],
            rows: [
              ['Overheads booked', '', num(booked)],
              ['Less: Wages of the strike period', num(strike), ''],
              ['Less: Obsolete stores written off', num(stores), num(strike + stores)],
              ['**Overheads that count**', '', `**${num(net)}**`],
              [`Less: Absorbed, ${num(worked)} hours × ${inr(rate)}`, '', num(absorbed)],
              ['**Under-absorbed**', '', `**${num(under)}**`],
            ],
          },
        ],
      },
      {
        text: [
          '**(b) Treatment**',
          `1. Rate: ${inr(hours * rate)} ÷ ${num(hours)} = ${inr(rate)} an hour.`,
          `2. Strike wages and obsolete stores, ${inr(strike + stores)}, are abnormal. They go to the Costing Profit and Loss Account.`,
          `3. Bad planning: ${pct}% of ${inr(under)} = ${inr(planning)}. It could have been avoided, so it goes to the Costing Profit and Loss Account too. Total: ${inr(toProfit)}.`,
          `4. Normal part: ${inr(under)} − ${inr(planning)} = ${inr(normal)}.`,
          `5. Complete units: ${num(sold)} + ${num(finished)} + ${num(wip)} × ½ = ${num(complete)}.`,
          `6. Supplementary rate: ${inr(normal)} ÷ ${num(complete)} = ${inr(extra)} a unit.`,
        ].join('\n'),
        tables: [
          {
            caption: 'The normal part shared (₹)',
            head: ['Account', 'Complete units', 'Amount'],
            rows: [
              ['Cost of Sales', num(sold), num(sold * extra)],
              ['Finished Goods Control', num(finished), num(finished * extra)],
              ['Work-in-Progress Control', num(wip / 2), num((wip / 2) * extra)],
              ['**Total**', `**${num(complete)}**`, `**${num(normal)}**`],
            ],
          },
        ],
      },
      { text: '**(c) Ledger account**', tables: [account('Production Overhead Control Account', ['₹'], debit, credit)] },
    ],
    guide: [
      step(0.5, `Rate of ${inr(rate)} and overheads absorbed of ${inr(absorbed)}, on the hours worked`),
      step(1, `Strike wages and obsolete stores taken out, leaving ${inr(net)}`),
      step(0.5, `Under-absorption of ${inr(under)}`),
      step(1, `Bad planning, ${inr(planning)}, sent to the Costing Profit and Loss Account, with the reason`),
      step(1, `Supplementary rate of ${inr(extra)}, on ${num(complete)} complete units`),
      step(1, `The normal part shared: cost of sales ${inr(sold * extra)}, finished goods ${inr(finished * extra)}, units in progress ${inr((wip / 2) * extra)}`),
      step(1, 'Control account: overheads booked on the debit side, overheads absorbed on the credit side'),
      step(0.5, 'Control account: abnormal items credited, with the Costing Profit and Loss Account named'),
      step(0.5, 'Control account closed, with both sides agreeing'),
    ],
    watch: [
      'Take the abnormal items out **before** you compare with the overheads absorbed.',
      'Units in progress count by their stage of completion.',
      'Absorbed overheads go with the hours worked, never with the budgeted hours.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (k: keyof typeof D) => figure(s, D[k]);
  const absorbed = (f('budget') * f('worked')) / f('hours');
  const [abnormal, bad] = [f('strike') + f('stores'), f('planning') / 100];
  const net = f('incurred') - abnormal;
  const under = net - absorbed;
  const rate = (under * (1 - bad)) / (f('sold') + f('finished') + 0.5 * f('wip'));
  return agrees(s, { absorbed, net, under, rate, sales: rate * f('sold'), profit: abnormal + under * bad });
}

export const underAbsorbedUnit = unitsFor('C12')(3, 'Under-absorbed overheads and their treatment', 'The difference, its treatment by cause, and the Production Overhead Control Account', { build, verify });
