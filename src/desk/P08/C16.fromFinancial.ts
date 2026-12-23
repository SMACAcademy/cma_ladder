/** C16.d4: from the profit and loss account and the cost records to the costing profit, with a proof. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { agrees, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const YEAR = 'the year ended 31 March 2026';

/** Lines of the profit and loss account: charges stand in column 1, incomes in column 2. */
const P = {
  opening: 'Opening stock', material: 'Direct material bought and used', wages: 'Direct wages', factory: 'Factory overheads', office: 'Office expenses', selling: 'Selling expenses',
  interest: 'Interest on a bank loan', loss: 'Loss on the sale of a machine', profit: 'Net profit', sales: 'Sales', closing: 'Closing stock', dividend: 'Dividend received',
} as const;
const C = {
  factory: 'Factory overheads absorbed, as a percentage of direct wages',
  office: 'Office overheads absorbed, as a percentage of sales',
  selling: 'Selling overheads absorbed, as a percentage of sales',
  closing: 'Closing stock in the cost books',
} as const;

function build(rng: Rng): DeskSheet | null {
  const gap = () => (rng.bool() ? 1 : -1) * 500 * rng.int(2, 11);
  const sales = rng.step(6_00_000, 9_00_000, 10_000);
  const wages = rng.step(70_000, 1_20_000, 2000);
  const [pct, officePct, sellingPct] = [rng.pick([60, 75, 80, 90, 110]), rng.int(4, 8), rng.int(3, 6)];
  const absorbed = { factory: (wages * pct) / 100, office: (sales * officePct) / 100, selling: (sales * sellingPct) / 100 };
  // Positive: over-absorbed.
  const over = { factory: gap(), office: gap(), selling: gap() };
  const closing = rng.step(30_000, 70_000, 500);
  const stock = gap();
  const v = {
    opening: rng.step(24_000, 60_000, 500), factory: absorbed.factory - over.factory, office: absorbed.office - over.office, selling: absorbed.selling - over.selling,
    interest: rng.step(6000, 18_000, 500), loss: rng.step(2000, 9000, 500), dividend: rng.step(3000, 12_000, 500), profit: rng.step(40_000, 95_000, 500),
  };
  const income = sales + closing + v.dividend;
  const material = income - v.opening - wages - v.factory - v.office - v.selling - v.interest - v.loss - v.profit;
  const costClosing = closing + stock;
  if (Object.values(absorbed).some((x) => !Number.isInteger(x)) || material < wages) return null;

  const word = (x: number) => (x > 0 ? 'over' : 'under');
  // From the financial profit: what only that profit has borne is added.
  const lines: [string, number][] = [
    [`Factory overheads ${word(over.factory)}-absorbed`, -over.factory],
    [`Office overheads ${word(over.office)}-absorbed`, -over.office],
    [`Selling overheads ${word(over.selling)}-absorbed`, -over.selling],
    [`Closing stock valued ${stock > 0 ? 'higher' : 'lower'} in the cost books`, stock],
    [P.interest, v.interest],
    [P.loss, v.loss],
    [P.dividend, -v.dividend],
  ];
  const plus = lines.filter((x) => x[1] > 0);
  const minus = lines.filter((x) => x[1] < 0);
  const total = (xs: typeof lines) => xs.reduce((s, x) => s + Math.abs(x[1]), 0);
  const costing = v.profit + total(plus) - total(minus);
  const used = v.opening + material + wages + absorbed.factory;
  const soldCost = used - costClosing;
  const costOfSales = soldCost + absorbed.office + absorbed.selling;
  if (costing < 15_000 || Math.abs(costing - v.profit) < 1000) return null;
  const size = Math.abs;
  const [f, o, s] = [Math.sign(over.factory), Math.sign(over.office), Math.sign(over.selling)];

  const checkpoints: Checkpoint[] = [
    { id: 'factory', label: `Factory overheads ${word(over.factory)}-absorbed`, unit: 'rupees', value: size(over.factory), tolerance: 0, look: `Absorbed: ${pct}% of direct wages. Incurred: the amount in the profit and loss account.` },
    { id: 'office', label: `Office overheads ${word(over.office)}-absorbed`, unit: 'rupees', value: size(over.office), tolerance: 0, look: `Absorbed: ${officePct}% of sales.` },
    { id: 'selling', label: `Selling overheads ${word(over.selling)}-absorbed`, unit: 'rupees', value: size(over.selling), tolerance: 0, look: `Absorbed: ${sellingPct}% of sales.` },
    { id: 'costing', label: 'Profit in the cost books', unit: 'rupees', value: costing, tolerance: 0, look: 'Starting from the financial profit, add what only that profit has borne, and deduct what only it has gained.', fromOwn: (x) => v.profit - f * (x.factory ?? 0) - o * (x.office ?? 0) - s * (x.selling ?? 0) + stock + v.interest + v.loss - v.dividend },
    { id: 'sold', label: 'Works cost of the goods sold, in the cost books', unit: 'rupees', value: soldCost, tolerance: 0, look: 'Opening stock, material, wages and factory overheads **absorbed**, less the closing stock of the cost books.' },
    { id: 'cost', label: 'Cost of sales in the cost books', unit: 'rupees', value: costOfSales, tolerance: 0, look: 'Add the office and selling overheads absorbed.', fromOwn: (x) => (x.sold ?? 0) + absorbed.office + absorbed.selling },
  ];

  const debit = (k: 'opening' | 'factory' | 'office' | 'selling' | 'interest' | 'loss' | 'profit') => [P[k], num(v[k]), '—'];
  return {
    prompt: {
      text: `The profit and loss account of ${pickFirm(rng)} for ${YEAR} and the particulars of its cost books are given below.\n\n(a) Starting from the **financial** profit, prepare a statement that finds the profit in the cost books. (5 marks)\n(b) Prove your result with a statement of cost and profit. (2 marks)`,
      tables: [
        {
          caption: 'Profit and loss account of the financial books (₹)',
          head: ['Particulars', 'Debit', 'Credit'],
          rows: [debit('opening'), [P.material, num(material), '—'], [P.wages, num(wages), '—'], debit('factory'), debit('office'), debit('selling'), debit('interest'), debit('loss'), debit('profit'), [P.sales, '—', num(sales)], [P.closing, '—', num(closing)], [P.dividend, '—', num(v.dividend)], ['Total', num(income), num(income)]],
        },
        { caption: 'Particulars of the cost books', head: ['Particulars', 'Details'], rows: [[C.factory, `${pct}%`], [C.office, `${officePct}%`], [C.selling, `${sellingPct}%`], [C.closing, inr(costClosing)]] },
      ],
    },
    conventions: [
      'The cost books leave out purely financial items. Opening stock, material, wages and sales are the same in both sets of books.',
      'Overhead differences have not been transferred to the Costing Profit and Loss Account.',
      'Office and selling overheads are charged to the goods sold, and both closing stocks are at works cost.',
    ],
    checkpoints,
    answer: [
      {
        text: `**(a) Reconciliation statement for ${YEAR}**`,
        tables: [
          {
            head: ['Particulars', '₹', '₹'],
            rows: [
              ['Profit in the financial books', '', num(v.profit)],
              ...plus.map(([l, x], i) => [`${i === 0 ? 'Add: ' : ''}${l}`, num(x), '']),
              ['Total of the additions', '', num(total(plus))],
              ['', '', num(v.profit + total(plus))],
              ...minus.map(([l, x], i) => [`${i === 0 ? 'Less: ' : ''}${l}`, num(-x), '']),
              ['Total of the deductions', '', num(total(minus))],
              ['**Profit in the cost books**', '', `**${num(costing)}**`],
            ],
          },
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Factory overheads: absorbed ${inr(wages)} × ${pct}% = ${inr(absorbed.factory)}, incurred ${inr(v.factory)}. Difference: ${inr(size(over.factory))}.`,
          `2. Office overheads: absorbed ${inr(sales)} × ${officePct}% = ${inr(absorbed.office)}, incurred ${inr(v.office)}. Difference: ${inr(size(over.office))}.`,
          `3. Selling overheads: absorbed ${inr(sales)} × ${sellingPct}% = ${inr(absorbed.selling)}, incurred ${inr(v.selling)}. Difference: ${inr(size(over.selling))}.`,
          `4. Closing stock: ${inr(costClosing)} in the cost books, ${inr(closing)} in the financial books. Difference: ${inr(size(stock))}.`,
        ].join('\n'),
      },
      {
        text: '**(b) Proof**',
        tables: [
          {
            caption: 'Statement of cost and profit',
            head: ['Particulars', '₹'],
            rows: [
              ['Opening stock', num(v.opening)],
              ['Direct material', num(material)],
              ['Direct wages', num(wages)],
              [`Factory overheads absorbed, ${pct}% of direct wages`, num(absorbed.factory)],
              ['Total', num(used)],
              ['Less: Closing stock', num(costClosing)],
              ['Works cost of the goods sold', num(soldCost)],
              ['Office overheads absorbed', num(absorbed.office)],
              ['Selling overheads absorbed', num(absorbed.selling)],
              ['Cost of sales', num(costOfSales)],
              ['Sales', num(sales)],
              ['**Profit**', `**${num(costing)}**`],
            ],
          },
        ],
      },
    ],
    guide: [
      step(0.5, `Statement headed and started with the financial profit, ${inr(v.profit)}`),
      step(1, `Factory overheads: ${inr(size(over.factory))} ${word(over.factory)}-absorbed, on the right side`),
      step(1, `Office overheads: ${inr(size(over.office))} ${word(over.office)}-absorbed, on the right side`),
      step(0.5, `Selling overheads: ${inr(size(over.selling))} ${word(over.selling)}-absorbed, on the right side`),
      step(0.5, 'Closing stock difference on the right side'),
      step(1, 'Interest and the loss on the machine added; dividend deducted'),
      step(0.5, `Profit in the cost books of ${inr(costing)}`),
      step(1, `Part (b): works cost of the goods sold of ${inr(soldCost)}, with overheads absorbed and the closing stock of the cost books`),
      step(1, 'Part (b): office and selling overheads absorbed, and the same profit as in (a)'),
    ],
    watch: [
      'You start from the financial profit. An under-absorption is added here, and an over-absorption deducted.',
      'Take overheads absorbed, not incurred, in the statement of part (b).',
      'If the two parts differ by twice an item, that item is on the wrong side in (a).',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const dr = (k: keyof typeof P) => figure(s, P[k]);
  const cr = (k: keyof typeof P) => figure(s, P[k], 2);
  const c = (k: keyof typeof C) => figure(s, C[k]);
  const absorbed = { factory: (dr('wages') * c('factory')) / 100, office: (cr('sales') * c('office')) / 100, selling: (cr('sales') * c('selling')) / 100 };
  const charges = dr('opening') + dr('material') + dr('wages') + dr('factory') + dr('office') + dr('selling') + dr('interest') + dr('loss') + dr('profit');
  // The costing profit is worked from the cost side only, never from the financial profit.
  const sold = dr('opening') + dr('material') + dr('wages') + absorbed.factory - c('closing');
  const costing = cr('sales') - sold - absorbed.office - absorbed.selling;
  const named = (['factory', 'office', 'selling'] as const).every((k, i) => s.checkpoints[i]?.label.includes(absorbed[k] > dr(k) ? 'over-absorbed' : 'under-absorbed'));
  return (
    named &&
    charges === cr('sales') + cr('closing') + cr('dividend') &&
    agrees(s, { factory: Math.abs(absorbed.factory - dr('factory')), office: Math.abs(absorbed.office - dr('office')), selling: Math.abs(absorbed.selling - dr('selling')), costing, sold, cost: cr('sales') - costing })
  );
}

export const fromFinancialUnit = unitsFor('C16')(4, 'From the financial profit to the costing profit', 'A reconciliation from a profit and loss account, and its proof', { build, verify });
