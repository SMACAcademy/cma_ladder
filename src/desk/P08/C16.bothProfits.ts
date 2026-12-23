/** C16.d3: neither profit is given. A profit and loss account, a cost statement and the reconciliation. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { account, agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

/** Clears the dust of decimal fractions from a sum of money. */
const tidy = (x: number) => Math.round(x * 1e6) / 1e6;

const D = {
  made: 'Units made',
  sold: 'Units sold',
  price: 'Selling price for a unit',
  material: 'Direct material used',
  wages: 'Direct wages',
  factory: 'Factory overheads incurred',
  office: 'Office and selling expenses incurred',
  interest: 'Interest on a bank loan',
  rent: 'Rent received for a part of the building',
} as const;

function build(rng: Rng): DeskSheet | null {
  const made = rng.step(2000, 5000, 200);
  const left = made / rng.pick([5, 8, 10]);
  const sold = made - left;
  const [mat, wage] = [rng.int(20, 45), rng.int(12, 30)];
  const pct = rng.pick([50, 60, 75, 80, 100]);
  const charge = rng.int(5, 14);
  const works = mat + wage + (wage * pct) / 100;
  const price = Math.ceil((works + charge) * (1.12 + 0.14 * rng.next()));
  const v = { material: made * mat, wages: made * wage, factory: 0, office: 0, interest: rng.step(3000, 12_000, 500), rent: rng.step(2000, 9000, 500) };
  const absorbed = tidy((v.wages * pct) / 100);
  v.factory = absorbed + (rng.bool() ? 1 : -1) * 500 * rng.int(4, 16);
  const charged = sold * charge;
  v.office = charged + (rng.bool() ? 1 : -1) * 500 * rng.int(3, 12);
  const finStock = tidy(((v.material + v.wages + v.factory) * left) / made);
  const costStock = tidy(left * works);
  const sales = sold * price;
  const costing = tidy(sales - sold * works - charged);
  const financial = sales + finStock + v.rent - v.material - v.wages - v.factory - v.office - v.interest;
  const [gapFactory, gapOffice, gapStock] = [absorbed - v.factory, charged - v.office, finStock - costStock];
  if (!Number.isInteger(left) || left % 10 !== 0 || !clean(finStock, costStock, absorbed) || costing < 10_000 || financial < 8000 || v.office < 5000 || Math.abs(costing - financial) < 1000 || gapStock === 0) return null;
  const firm = pickFirm(rng);
  const lines: [string, number][] = [
    [`Factory overheads ${gapFactory > 0 ? 'over' : 'under'}-absorbed`, gapFactory],
    [`Office and selling overheads ${gapOffice > 0 ? 'over' : 'under'}-absorbed`, gapOffice],
    [`Closing stock ${gapStock > 0 ? 'higher' : 'lower'} in the financial books`, gapStock],
    ['Interest on a bank loan', -v.interest],
    ['Rent received', v.rent],
  ];
  const order = [...lines.filter((x) => x[1] > 0), ...lines.filter((x) => x[1] < 0)];
  const grossed = sales + finStock + v.rent;

  const checkpoints: Checkpoint[] = [
    { id: 'finStock', label: 'Closing stock in the financial books', unit: 'rupees', value: finStock, tolerance: 0, look: `Material, wages and factory overheads **incurred**, for ${num(left)} of the ${num(made)} units.` },
    { id: 'financial', label: 'Profit in the financial books', unit: 'rupees', value: financial, tolerance: 0, look: 'Sales, closing stock and rent received, less all the expenses incurred.', fromOwn: (o) => sales + (o.finStock ?? 0) + v.rent - v.material - v.wages - v.factory - v.office - v.interest },
    { id: 'costStock', label: 'Closing stock in the cost books', unit: 'rupees', value: costStock, tolerance: 0, look: 'The same units, but with factory overheads **absorbed**.' },
    { id: 'costing', label: 'Profit in the cost books', unit: 'rupees', value: costing, tolerance: 0, look: 'Sales less the works cost of the units sold and the office and selling overheads absorbed. Interest and rent received are not in the cost books.', fromOwn: (o) => sales - (v.material + v.wages + absorbed - (o.costStock ?? 0)) - charged },
    { id: 'gapStock', label: 'Adjustment for closing stock', unit: 'rupees', value: Math.abs(gapStock), tolerance: 0, look: 'The difference between the two values.', fromOwn: (o) => Math.abs((o.finStock ?? 0) - (o.costStock ?? 0)) },
  ];

  return {
    prompt: {
      text: `${firm} began to make one product on 1 April 2025. From the particulars for the year ended 31 March 2026 prepare:\n(a) the profit and loss account in the financial books,\n(b) a statement of the profit in the cost books, and\n(c) a statement that reconciles the two, starting from the costing profit.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            [D.made, num(made)],
            [D.sold, num(sold)],
            [D.price, inr(price)],
            ...(['material', 'wages', 'factory', 'office', 'interest', 'rent'] as const).map((k) => [D[k], inr(v[k])]),
          ],
        },
      ],
    },
    conventions: [
      `The cost books absorb factory overheads at ${pct}% of direct wages, and office and selling overheads at ${inr(charge)} for each unit sold.`,
      'Both sets of books value closing stock at works cost: the financial books with the overheads incurred, the cost books with those absorbed.',
      'There was no opening stock and no work in progress. Overhead differences are left in the overhead accounts of the cost books.',
    ],
    checkpoints,
    answer: [
      {
        text: '**(a) Financial books**',
        tables: [
          account(
            'Profit and Loss Account, 2025-26',
            ['₹'],
            [['To Direct material', v.material], ['To Direct wages', v.wages], ['To Factory overheads', v.factory], ['To Office and selling expenses', v.office], ['To Interest on a bank loan', v.interest], ['To Profit', financial]],
            [['By Sales', sales], ['By Closing stock', finStock], ['By Rent received', v.rent]],
          ),
        ],
      },
      {
        text: '**(b) Cost books**',
        tables: [
          {
            caption: 'Statement of cost and profit',
            head: ['Particulars', '₹'],
            rows: [
              ['Direct material', num(v.material)],
              ['Direct wages', num(v.wages)],
              [`Factory overheads absorbed, ${pct}% of direct wages`, num(absorbed)],
              ['Works cost', num(made * works)],
              ['Less: Closing stock', num(costStock)],
              ['Works cost of the units sold', num(sold * works)],
              ['Office and selling overheads absorbed', num(charged)],
              ['Cost of sales', num(sold * works + charged)],
              ['Sales', num(sales)],
              ['**Profit**', `**${num(costing)}**`],
            ],
          },
        ],
      },
      {
        text: '**(c) Reconciliation**',
        tables: [
          {
            caption: 'Reconciliation statement',
            head: ['Particulars', '₹'],
            rows: [['Profit in the cost books', num(costing)], ...order.map(([l, x]) => [`${x > 0 ? 'Add' : 'Less'}: ${l}`, num(Math.abs(x))]), ['**Profit in the financial books**', `**${num(financial)}**`]],
          },
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Sales: ${num(sold)} units × ${inr(price)} = ${inr(sales)}. Total of the credit side in (a): ${inr(grossed)}.`,
          `2. Closing stock, ${num(made)} − ${num(sold)} = ${num(left)} units. Financial books: ${inr(made * works - absorbed + v.factory)} × ${num(left)} ÷ ${num(made)} = ${inr(finStock)}. Cost books: ${inr(made * works)} × ${num(left)} ÷ ${num(made)} = ${inr(costStock)}. Difference: ${inr(Math.abs(gapStock))}.`,
          `3. Factory overheads: absorbed ${inr(absorbed)}, incurred ${inr(v.factory)}.`,
          `4. Office and selling overheads: absorbed ${num(sold)} × ${inr(charge)} = ${inr(charged)}, incurred ${inr(v.office)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Closing stock of the financial books, ${inr(finStock)}, with overheads incurred`),
      step(1, `Profit and loss account with a profit of ${inr(financial)}`),
      step(0.5, `Factory overheads absorbed of ${inr(absorbed)} in the cost statement`),
      step(1, `Closing stock of the cost books, ${inr(costStock)}, and works cost of the units sold`),
      step(1, `Office and selling overheads on units sold, and costing profit of ${inr(costing)}`),
      step(1, 'Both overhead differences on their right sides'),
      step(0.5, `Closing stock difference of ${inr(Math.abs(gapStock))}`),
      step(1, 'Interest deducted and rent received added, ending with the financial profit'),
    ],
    watch: [
      'The closing stock has two values here, because the overheads in it differ. Many answers miss this line.',
      'Absorb office and selling overheads on units sold, not on units made.',
      'The last line of (c) must be the profit of (a). If it is not, look for a missing line.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (k: keyof typeof D) => figure(s, D[k]);
  const [, pct, charge] = /at (\d+)% of direct wages, and office and selling overheads at ₹ ([\d.]+)/.exec(s.conventions[0] ?? '')?.map(Number) ?? [];
  const share = 1 - f('sold') / f('made');
  const sales = f('sold') * f('price');
  // By the unit sold, and by the year; the reconciliation has to close the gap between the two.
  const costUnit = (f('material') + f('wages') * (1 + (pct ?? NaN) / 100)) / f('made');
  const costing = f('sold') * (f('price') - costUnit - (charge ?? NaN));
  const spent = f('material') + f('wages') + f('factory');
  const financial = sales - spent * (1 - share) - f('office') - f('interest') + f('rent');
  const rows = s.answer[2]?.tables?.[0]?.rows ?? [];
  const read = (x: string | undefined) => Number((x ?? '').replace(/[*,]/g, ''));
  const walked = rows.slice(1, -1).reduce((a, r) => a + (r[0]?.startsWith('Add') ? 1 : -1) * read(r[1]), costing);
  const round = (x: number) => Math.round(x * 1e6) / 1e6;
  const [finStock, costStock] = [round(spent * share), round(costUnit * f('made') * share)];
  return Math.abs(walked - financial) < 0.01 && agrees(s, { finStock, financial: round(financial), costStock, costing: round(costing), gapStock: Math.abs(finStock - costStock) });
}

export const bothProfitsUnit = unitsFor('C16')(3, 'Two profits drawn up and reconciled', 'A profit and loss account, a cost statement and a reconciliation', { build, verify });
