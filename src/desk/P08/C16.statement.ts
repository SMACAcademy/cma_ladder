/** C16.d1 and C16.d2: a reconciliation statement from the costing profit, and a memorandum account from a costing loss. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { account, agrees, figure, inr, num, pickFirm, step, unitsFor, type Entry } from './kit';

const unitOf = unitsFor('C16');
const YEAR = 'the year ended 31 March 2026';

// ---------------------------------------------------------------- d1: statement from the costing profit

const D = { production: 'Production overheads', office: 'Office overheads', selling: 'Selling overheads', depreciation: 'Depreciation', opening: 'Opening stock', closing: 'Closing stock' } as const;
const O = { interest: 'Interest on debentures', loss: 'Loss on the sale of investments', tax: 'Income tax', dividend: 'Dividend received', rent: 'Notional rent of the firm’s own building' } as const;
type Row = keyof typeof D;

function buildStatement(rng: Rng): DeskSheet | null {
  const step500 = (a: number, b: number) => rng.step(a, b, 500);
  const gap = () => 500 * rng.int(2, 11);
  const fin: Record<Row, number> = { production: step500(70_000, 1_40_000), office: step500(30_000, 60_000), selling: step500(24_000, 50_000), depreciation: step500(16_000, 36_000), opening: step500(24_000, 60_000), closing: step500(24_000, 60_000) };
  // Production is under-absorbed and office over-absorbed; the others go either way.
  const cost: Record<Row, number> = { ...fin, production: fin.production - gap(), office: fin.office + gap() };
  for (const k of ['selling', 'depreciation', 'opening', 'closing'] as const) cost[k] = fin[k] + (rng.bool() ? 1 : -1) * gap();
  const one = { interest: step500(6000, 18_000), loss: step500(2000, 9000), tax: step500(16_000, 44_000), dividend: step500(3000, 12_000), rent: step500(8000, 24_000) };
  const start = step500(1_10_000, 2_20_000);

  const items: [label: string, effect: number][] = [
    ...(['production', 'office', 'selling'] as const).map((k): [string, number] => [`${D[k]} ${cost[k] > fin[k] ? 'over' : 'under'}-absorbed`, cost[k] - fin[k]]),
    [`Depreciation charged ${cost.depreciation > fin.depreciation ? 'more' : 'less'} in the cost books`, cost.depreciation - fin.depreciation],
    [`Opening stock valued ${cost.opening > fin.opening ? 'higher' : 'lower'} in the cost books`, cost.opening - fin.opening],
    [`Closing stock valued ${cost.closing > fin.closing ? 'higher' : 'lower'} in the cost books`, fin.closing - cost.closing],
    [O.interest, -one.interest],
    [O.loss, -one.loss],
    [O.tax, -one.tax],
    [O.dividend, one.dividend],
    [O.rent, one.rent],
  ];
  const plus = items.filter((x) => x[1] > 0);
  const minus = items.filter((x) => x[1] < 0);
  const add = (xs: typeof items) => xs.reduce((s, x) => s + Math.abs(x[1]), 0);
  const overheads = cost.production + cost.office + cost.selling - fin.production - fin.office - fin.selling;
  const stock = cost.opening - fin.opening + fin.closing - cost.closing;
  const own = one.dividend - one.interest - one.loss - one.tax;
  const end = start + add(plus) - add(minus);
  if (Math.abs(overheads) < 1000 || Math.abs(stock) < 1000 || Math.abs(end - start) < 1000 || end < 30_000) return null;
  const firm = pickFirm(rng);
  const size = (x: number) => Math.abs(x);

  const checkpoints: Checkpoint[] = [
    { id: 'overheads', label: `Net ${overheads > 0 ? 'over' : 'under'}-absorption of the three overheads`, unit: 'rupees', value: size(overheads), tolerance: 0, look: 'Compare the total absorbed with the total incurred. Depreciation has a line of its own.' },
    { id: 'stock', label: `Net effect of the stock values, to be ${stock > 0 ? 'added' : 'deducted'}`, unit: 'rupees', value: size(stock), tolerance: 0, look: 'A higher opening stock lowers a profit. A higher closing stock raises it.' },
    { id: 'plus', label: 'Total of the additions', unit: 'rupees', value: add(plus), tolerance: 0, look: 'Everything that made the costing profit lower than the financial profit.' },
    { id: 'minus', label: 'Total of the deductions', unit: 'rupees', value: add(minus), tolerance: 0, look: 'Everything that made the costing profit higher than the financial profit.' },
    { id: 'end', label: 'Profit in the financial books', unit: 'rupees', value: end, tolerance: 0, look: 'Costing profit, plus additions, less deductions.', fromOwn: (o) => start + (o.plus ?? 0) - (o.minus ?? 0) },
    { id: 'gap', label: 'Difference between the two profits', unit: 'rupees', value: size(end - start), tolerance: 0, look: 'The larger profit less the smaller one.', fromOwn: (o) => size((o.end ?? 0) - start) },
  ];

  return {
    prompt: {
      text: `The cost books of ${firm} show a profit of ${inr(start)} for ${YEAR}. The two sets of books differ in the items below.\n\n(a) Prepare a statement that reconciles the costing profit with the profit in the financial books. (6 marks)\n(b) State the difference between the two profits, and what it would mean if the accountant’s profit were ₹ 500 lower than yours. (1 mark)`,
      tables: [
        { caption: 'Items in both sets of books (₹)', head: ['Particulars', 'Cost books', 'Financial books'], rows: (Object.keys(D) as Row[]).map((k) => [D[k], num(cost[k]), num(fin[k])]) },
        { caption: 'Items in one set of books only (₹)', head: ['Particulars', 'Cost books', 'Financial books'], rows: (Object.keys(O) as (keyof typeof O)[]).map((k) => [O[k], k === 'rent' ? num(one[k]) : '—', k === 'rent' ? '—' : num(one[k])]) },
      ],
    },
    conventions: [
      'The overheads of the cost books are those absorbed. The differences have not been transferred to the Costing Profit and Loss Account.',
      'Depreciation is not included in the three overheads.',
      'The profit in the financial books is after income tax.',
    ],
    checkpoints,
    answer: [
      {
        text: `**(a) Reconciliation statement for ${YEAR}**`,
        tables: [
          {
            head: ['Particulars', '₹', '₹'],
            rows: [
              ['Profit in the cost books', '', num(start)],
              ...plus.map(([l, x], i) => [`${i === 0 ? 'Add: ' : ''}${l}`, num(x), '']),
              ['Total of the additions', '', num(add(plus))],
              ['', '', num(start + add(plus))],
              ...minus.map(([l, x], i) => [`${i === 0 ? 'Less: ' : ''}${l}`, num(-x), '']),
              ['Total of the deductions', '', num(add(minus))],
              ['**Profit in the financial books**', '', `**${num(end)}**`],
            ],
          },
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Overheads: absorbed ${num(cost.production)} + ${num(cost.office)} + ${num(cost.selling)} = ${inr(cost.production + cost.office + cost.selling)}; incurred ${num(fin.production)} + ${num(fin.office)} + ${num(fin.selling)} = ${inr(fin.production + fin.office + fin.selling)}. Net ${overheads > 0 ? 'over' : 'under'}-absorption: ${inr(size(overheads))}.`,
          `2. Stock: opening difference ${inr(size(cost.opening - fin.opening))}, ${cost.opening > fin.opening ? 'added' : 'deducted'}; closing difference ${inr(size(cost.closing - fin.closing))}, ${fin.closing > cost.closing ? 'added' : 'deducted'}. Net effect: ${inr(size(stock))} ${stock > 0 ? 'added' : 'deducted'}.`,
          `3. Interest, loss and tax less dividend, found only in the financial books: ${inr(size(own))} deducted on the whole.`,
        ].join('\n'),
      },
      {
        text: `**(b) The difference**\nThe two profits differ by **${inr(size(end - start))}**. If the accountant’s profit were ₹ 500 lower than this, one more cause of difference, or an error in one set of books, would still have to be found.`,
      },
    ],
    guide: [
      step(0.5, `Statement headed and started with the costing profit, ${inr(start)}`),
      step(1, 'Production and office overheads, each with its difference and on the right side'),
      step(0.5, 'Selling overheads on the right side'),
      step(0.5, 'Depreciation: the difference only, on the right side'),
      step(1, 'Opening and closing stock on their right sides'),
      step(1, 'Interest, loss on investments and income tax deducted; dividend added'),
      step(0.5, 'Notional rent added back'),
      step(1, `Profit in the financial books of ${inr(end)}`),
      step(0.5, `Part (b): difference of ${inr(size(end - start))}`),
      step(0.5, 'Part (b): a remaining gap means a cause or an error not yet found'),
    ],
    watch: [
      'Show each overhead on its own line. A net figure hides that one is under-absorbed and another over-absorbed.',
      'Opening and closing stock follow opposite rules.',
      'Write at the top which profit you start from. All the signs depend on it.',
    ],
  };
}

function verifyStatement(s: DeskSheet): boolean {
  const start = Number(/profit of ₹ ([\d,]+)/.exec(s.prompt.text)?.[1]?.replace(/,/g, ''));
  const [c, f] = [(k: Row) => figure(s, D[k]), (k: Row) => figure(s, D[k], 2)];
  // Cost of the year in each set of books; the profits differ by the difference of these costs.
  const charge = (g: typeof c) => g('production') + g('office') + g('selling') + g('depreciation') + g('opening') - g('closing');
  const end = start + charge(c) + figure(s, O.rent) - (charge(f) + figure(s, O.interest, 2) + figure(s, O.loss, 2) + figure(s, O.tax, 2) - figure(s, O.dividend, 2));
  const parts = [c('production') - f('production'), c('office') - f('office'), c('selling') - f('selling'), c('depreciation') - f('depreciation'), c('opening') - f('opening'), f('closing') - c('closing'), figure(s, O.rent), figure(s, O.dividend, 2)];
  const plus = parts.reduce((a, x) => a + Math.max(x, 0), 0);
  return agrees(s, {
    overheads: Math.abs((parts[0] ?? 0) + (parts[1] ?? 0) + (parts[2] ?? 0)),
    stock: Math.abs((parts[4] ?? 0) + (parts[5] ?? 0)),
    plus,
    minus: start + plus - end,
    end,
    gap: Math.abs(end - start),
  });
}

export const statementUnit = unitOf(1, 'Reconciliation statement from the costing profit', 'A statement with eleven causes of difference', { build: buildStatement, verify: verifyStatement });

// ---------------------------------------------------------------- d2: memorandum account from a loss

const M = {
  incurred: 'Production overheads incurred',
  rate: 'Production overheads absorbed, as a percentage of direct wages',
  wages: 'Direct wages',
  officeIn: 'Office overheads incurred',
  officeAb: 'Office overheads absorbed',
  interest: 'Interest on own capital, charged in the cost books only',
  received: 'Interest received on deposits',
  sale: 'Profit on the sale of an old machine',
  fine: 'Fine paid for late filing of a return',
  bad: 'Loan to a former supplier written off',
} as const;

function buildMemo(rng: Rng): DeskSheet | null {
  const pct = rng.pick([60, 75, 80, 90, 120, 125]);
  const wages = rng.step(40_000, 90_000, 2000);
  const absorbed = (wages * pct) / 100;
  const short = 500 * rng.int(5, 18);
  const incurred = absorbed + short;
  const officeIn = rng.step(20_000, 44_000, 500);
  const over = 500 * rng.int(3, 12);
  const v = { interest: rng.step(6000, 20_000, 500), received: rng.step(2000, 9000, 500), sale: rng.step(2000, 12_000, 500), fine: rng.step(500, 3000, 500), bad: rng.step(2000, 9000, 500) };
  const loss = rng.step(4000, 26_000, 500);
  const plus = over + v.interest + v.received + v.sale;
  const minus = short + v.fine + v.bad;
  const end = plus - minus - loss;
  if (!Number.isInteger(absorbed) || Math.abs(end) < 2000) return null;
  const word = end > 0 ? 'profit' : 'loss';
  const firm = pickFirm(rng);

  const debit: Entry[] = [['To Loss in the cost books', loss], ['To Production overheads under-absorbed', short], ['To Fine for late filing', v.fine], ['To Loan written off', v.bad]];
  const credit: Entry[] = [['By Office overheads over-absorbed', over], ['By Interest on own capital', v.interest], ['By Interest received', v.received], ['By Profit on the sale of a machine', v.sale]];
  if (end > 0) debit.push(['To Profit in the financial books', end]);
  else credit.push(['By Loss in the financial books', -end]);

  const checkpoints: Checkpoint[] = [
    { id: 'short', label: 'Production overheads under-absorbed', unit: 'rupees', value: short, tolerance: 0, look: `Absorbed: ${pct}% of direct wages. Compare with the amount incurred.` },
    { id: 'over', label: 'Office overheads over-absorbed', unit: 'rupees', value: over, tolerance: 0, look: 'Absorbed less incurred.' },
    { id: 'plus', label: 'Total of the items that improve the result', unit: 'rupees', value: plus, tolerance: 0, look: 'Over-absorption, interest on own capital, and the two incomes of the financial books.', fromOwn: (o) => (o.over ?? 0) + v.interest + v.received + v.sale },
    { id: 'minus', label: 'Total of the items that worsen the result', unit: 'rupees', value: minus, tolerance: 0, look: 'Under-absorption, the fine and the loan written off. The costing loss itself is not included here.', fromOwn: (o) => (o.short ?? 0) + v.fine + v.bad },
    { id: 'end', label: `${end > 0 ? 'Profit' : 'Loss'} in the financial books`, unit: 'rupees', value: Math.abs(end), tolerance: 0, look: 'Start below zero with the costing loss, then add and deduct.', fromOwn: (o) => Math.abs((o.plus ?? 0) - (o.minus ?? 0) - loss) },
  ];

  return {
    prompt: {
      text: `The cost books of ${firm} show a **loss** of ${inr(loss)} for ${YEAR}. Use the particulars below.\n\n(a) Prepare a Memorandum Reconciliation Account and find the result shown by the financial books. (6 marks)\n(b) Is this account a part of the double entry? Give the reason. (1 mark)`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            [M.incurred, inr(incurred)],
            [M.rate, `${pct}%`],
            [M.wages, inr(wages)],
            [M.officeIn, inr(officeIn)],
            [M.officeAb, inr(officeIn + over)],
            ...(['interest', 'received', 'sale', 'fine', 'bad'] as const).map((k) => [M[k], inr(v[k])]),
          ],
        },
      ],
    },
    conventions: [
      'The last four items are in the financial books only.',
      'Under- and over-absorbed overheads have not been transferred to the Costing Profit and Loss Account.',
      'Everything else is the same in both sets of books.',
    ],
    checkpoints,
    answer: [
      { text: `**(a) Result for ${YEAR}**`, tables: [account('Memorandum Reconciliation Account', ['₹'], debit, credit)] },
      {
        text: [
          '**Working notes**',
          `1. Production overheads absorbed: ${inr(wages)} × ${pct}% = ${inr(absorbed)}. Under-absorbed: ${num(incurred)} − ${num(absorbed)} = ${inr(short)}.`,
          `2. Office overheads over-absorbed: ${num(officeIn + over)} − ${num(officeIn)} = ${inr(over)}.`,
          `3. Items that improve the result: ${num(over)} + ${num(v.interest)} + ${num(v.received)} + ${num(v.sale)} = ${inr(plus)}.`,
          `4. Items that worsen it: ${num(short)} + ${num(v.fine)} + ${num(v.bad)} = ${inr(minus)}.`,
          `5. Result: ${num(plus)} − ${num(minus)} − ${num(loss)}, which is a ${word} of ${inr(Math.abs(end))}.`,
          '',
          `The financial books show a **${word} of ${inr(Math.abs(end))}**.`,
        ].join('\n'),
      },
      { text: '**(b) Its place in the books**\nNo. It only explains why two results differ. No other account receives an entry from it, so nothing in either set of books changes.' },
    ],
    guide: [
      step(1, 'Account opened with the costing loss on the debit side'),
      step(1, `Production overheads under-absorbed, ${inr(short)}, debited`),
      step(1, `Office overheads over-absorbed, ${inr(over)}, credited`),
      step(0.5, 'Interest on own capital credited'),
      step(1, 'Interest received and profit on the machine credited'),
      step(0.5, 'Fine and loan written off debited'),
      step(1, `Balancing figure of ${inr(Math.abs(end))}, named as a ${word} of the financial books`),
      step(1, 'Part (b): not part of the double entry, with the reason'),
    ],
    watch: [
      'A costing loss goes on the debit side. The other items keep the sides they would have with a profit.',
      'Name the balancing figure: profit or loss, and of which books.',
      'Interest on own capital was never paid. Do not mix it up with the interest received.',
    ],
  };
}

function verifyMemo(s: DeskSheet): boolean {
  const f = (k: keyof typeof M) => figure(s, M[k]);
  const loss = Number(/\*\*loss\*\* of ₹ ([\d,]+)/.exec(s.prompt.text)?.[1]?.replace(/,/g, ''));
  const short = f('incurred') - (f('wages') * f('rate')) / 100;
  const over = f('officeAb') - f('officeIn');
  // First what the cost books bear and the financial books do not, then the other way round.
  const result = -loss + (over - short) + f('interest') + (f('received') + f('sale')) - (f('fine') + f('bad'));
  const named = s.checkpoints.at(-1)?.label.startsWith('Profit') ?? false;
  return named === result > 0 && agrees(s, { short, over, plus: over + f('interest') + f('received') + f('sale'), minus: short + f('fine') + f('bad'), end: Math.abs(result) });
}

export const memoUnit = unitOf(2, 'Memorandum account from a costing loss', 'A Memorandum Reconciliation Account and a short reason', { build: buildMemo, verify: verifyMemo });
