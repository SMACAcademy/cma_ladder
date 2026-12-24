/** A37.d2 and A37.d4: own dealings only, with a memorandum account: bills, customers and interest, and a venture over two years. */
import { settle } from '@/engine/accounting/jointVenture';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { firstShare, RATIOS, sharing } from './A37.books';
import { agents, grab, ledger, money, rowsOf, sum, whole } from './A36.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A37');

// ---------------------------------------------------------------- d2: one venture, both books

const L = {
  goods: 'Furniture bought by the first party on 1 April 2025', carriage: 'Carriage and insurance paid by the first party', bill: 'Bill drawn by the first party on the second, and accepted', off: 'Discount on this bill, borne by the venture', rent: 'Showroom rent paid by the second party', cash: 'Cash sales by the second party', credit: 'Credit sales by the second party', bad: 'Bad debts on these sales', keep: 'Unsold furniture taken over by the first party, at the agreed value',
} as const;

function buildBoth(rng: Rng): DeskSheet | null {
  const [A, B] = agents(rng, 2) as [string, string];
  const ratio = rng.pick(RATIOS);
  const [rate, pct, months] = [rng.pick([6, 8, 9, 10, 12]), rng.pick([3, 4, 5]), rng.pick([6, 8, 9])];
  const v = { goods: rng.step(1_20_000, 2_40_000, 10_000), carriage: rng.step(3000, 9000, 500), bill: 0, off: rng.step(1000, 2400, 100), rent: rng.step(4000, 12_000, 500), cash: 0, credit: 0, bad: rng.step(1500, 4500, 500), keep: rng.step(6000, 15_000, 1000) };
  v.bill = Math.round((v.goods * rng.pick([0.3, 0.4, 0.5])) / 10_000) * 10_000;
  const sales = Math.round((v.goods * (1.25 + 0.2 * rng.next())) / 5000) * 5000;
  v.credit = Math.round((sales * rng.pick([0.2, 0.25, 0.3])) / 5000) * 5000;
  v.cash = sales - v.credit;
  const interest = (v.goods * rate * months) / 1200;
  const fee = (sales * pct) / 100;
  const outA = v.goods + v.carriage + v.off;
  const { profit, shares, balances } = settle([{ paid: outA, received: v.bill, takenOver: v.keep, earned: interest }, { paid: v.rent + v.bad + v.bill, received: sales, earned: fee }], ratio);
  const [pA = 0, pB = 0] = shares;
  const due = balances[0] ?? 0;
  if (!whole(interest, fee, pA, pB) || profit < 10_000 || due < 25_000) return null;
  const end = { 6: '30 September 2025', 8: '30 November 2025', 9: '31 December 2025' }[months as 6 | 8 | 9];
  const share = (p: number, i: 0 | 1) => (p * ratio[i]) / sum(ratio);

  return {
    prompt: {
      text: `${A} and ${B} bought and sold furniture as a joint venture, sharing profit ${sharing(ratio)}. ${A} is the first party. Each records only their own dealings. The venture closed on ${end}. Prepare:\n(a) the Memorandum Joint Venture Account,\n(b) “Joint Venture with ${B}” in the books of ${A}, and\n(c) “Joint Venture with ${A}” in the books of ${B}.`,
      tables: [{ head: ['Particulars', '₹'], rows: rowsOf(L, v) }],
    },
    conventions: [
      `The venture allows ${A} interest at ${rate}% a year on the cost of the furniture for ${months} months, and allows ${B} a commission of ${pct}% on all sales.`,
      `All other customers have paid. ${B} will meet the bill, and settles the rest by cheque.`,
      'Bad debts are a loss of the venture. Credit sales are credited when made.',
    ],
    checkpoints: [
      money('interest', `Interest allowed to ${A}`, interest, 'Cost of the furniture × rate × months ÷ 12.'),
      money('fee', `Commission of ${B}`, fee, 'The rate is on cash and credit sales together.'),
      money('profit', 'Profit on the venture', profit, 'Sales and goods taken over, less the costs of both, interest, commission, discount and bad debts.', (o) => sales + v.keep - outA - v.rent - v.bad - (o.interest ?? 0) - (o.fee ?? 0)),
      money('share', `Share of ${A} in the profit`, pA, 'Use the profit ratio.', (o) => share(o.profit ?? 0, 0)),
      money('due', `Cheque from ${B} to ${A}`, due, 'Balance of the account in the books of the first party. The bill counts in full.', (o) => outA + (o.interest ?? 0) + (o.share ?? 0) - v.bill - v.keep),
    ],
    answer: [
      {
        text: ['**Working notes**', `1. Interest: ${inr(v.goods)} × ${rate}% × ${months} ÷ 12 = ${inr(interest)}.`, `2. Commission: ${inr(sales)} × ${pct}% = ${inr(fee)}.`, `3. Profit ${inr(profit)}: ${A} ${inr(pA)}, ${B} ${inr(pB)}.`].join('\n'),
      },
      {
        text: '**(a)**',
        tables: [
          ledger(
            'Memorandum Joint Venture Account',
            [[`To ${A} (furniture)`, v.goods], [`To ${A} (carriage and insurance)`, v.carriage], [`To ${A} (discount on bill)`, v.off], [`To ${A} (interest)`, interest], [`To ${B} (rent)`, v.rent], [`To ${B} (bad debts)`, v.bad], [`To ${B} (commission)`, fee], [`To Profit: ${A}`, pA], [`To Profit: ${B}`, pB]],
            [[`By ${B} (cash sales)`, v.cash], [`By ${B} (credit sales)`, v.credit], [`By ${A} (furniture taken over)`, v.keep]],
          ),
        ],
      },
      {
        text: `**(b)** In the books of ${A}`,
        tables: [ledger(`Joint Venture with ${B} Account`, [['To Bank A/c (furniture)', v.goods], ['To Bank A/c (carriage and insurance)', v.carriage], ['To Discount on Bills A/c', v.off], ['To Interest A/c', interest], ['To Profit and Loss A/c (share of profit)', pA]], [['By Bills Receivable A/c', v.bill], ['By Purchases A/c (furniture taken over)', v.keep], ['By Bank A/c (settlement)', due]])],
      },
      {
        text: `**(c)** In the books of ${B}`,
        tables: [ledger(`Joint Venture with ${A} Account`, [['To Bank A/c (rent)', v.rent], ['To Venture Debtors A/c (bad debts)', v.bad], ['To Commission A/c', fee], ['To Bills Payable A/c', v.bill], ['To Profit and Loss A/c (share of profit)', pB], ['To Bank A/c (settlement)', due]], [['By Bank A/c (cash sales)', v.cash], ['By Venture Debtors A/c (credit sales)', v.credit]])],
      },
    ],
    guide: [
      step(1, `Interest of ${inr(interest)} and commission of ${inr(fee)}`),
      step(1, 'Memorandum Account: the costs of both parties, with the name of the one who paid'),
      step(0.5, 'Discount and bad debts charged to the venture'),
      step(1, `Sales and goods taken over credited; profit of ${inr(profit)}`),
      step(1, `Books of ${A}: own costs, interest and profit of ${inr(pA)} on the debit side`),
      step(0.5, 'The full bill and the goods taken over on the credit side'),
      step(1, `Books of ${B}: all sales credited; own costs, commission, bill and profit debited`),
      step(1, `The same settlement of ${inr(due)} in both accounts`),
    ],
    watch: [
      `Do not enter the rent of ${B} in the books of ${A}. It arrives through the smaller profit.`,
      'The bill is credited at its full amount, and the discount is a separate debit.',
      'If the two settlements differ, an item is missing on one side of the Memorandum Account.',
    ],
  };
}

function verifyBoth(s: DeskSheet): boolean {
  const f = (k: keyof typeof L) => figure(s, L[k]);
  const sales = f('cash') + f('credit');
  const interest = ((f('goods') * grab(s, /interest at (\d+)%/)) / 100) * (grab(s, /for (\d+) months/) / 12);
  const fee = (sales * grab(s, /commission of (\d+)%/)) / 100;
  const profit = sales + f('keep') - f('goods') - f('carriage') - f('off') - f('rent') - f('bad') - interest - fee;
  // The cheque is found in the books of the second party.
  return agrees(s, { interest, fee, profit, share: profit * firstShare(s), due: sales - f('rent') - f('bad') - fee - f('bill') - profit * (1 - firstShare(s)) });
}

export const bothUnit = unitOf(2, 'Own dealings only: a bill, interest and commission', 'The memorandum account and the venture account in both sets of books', { build: buildBoth, verify: verifyBoth });

// ---------------------------------------------------------------- d4: two years

const Y = {
  units: 'Chairs bought by the first party in January 2025', cost: 'Cost of a chair (₹)', freight: 'Freight on all chairs, paid by the first party (₹)', first: 'Chairs sold by the second party up to 31 March 2025', price1: 'Price of a chair in that time (₹)', cost1: 'Selling expenses of the second party up to 31 March 2025 (₹)', price2: 'Price of a chair sold after 31 March 2025 (₹)', cost2: 'Selling expenses of the second party after 31 March 2025 (₹)',
} as const;

function buildYears(rng: Rng): DeskSheet | null {
  const [A, B] = agents(rng, 2) as [string, string];
  const ratio = rng.pick(RATIOS);
  const units = rng.pick([200, 250, 300, 400]);
  const [cost, each] = [rng.step(400, 900, 20), rng.pick([10, 12, 15, 20])];
  const left = rng.pick([50, 60, 80]);
  const v = { units, cost, freight: units * each, first: units - left, price1: Math.round((cost * (1.25 + 0.15 * rng.next())) / 10) * 10, cost1: rng.step(3000, 8000, 500), price2: 0, cost2: rng.step(1000, 3000, 500) };
  v.price2 = Math.round((v.price1 * rng.pick([0.95, 1.05, 1.1])) / 10) * 10;
  const [sales1, sales2] = [v.first * v.price1, left * v.price2];
  const spent = units * cost + v.freight;
  const stock = left * (cost + each);
  const [p1, p2] = [sales1 + stock - spent - v.cost1, sales2 - stock - v.cost2];
  const of = (x: number, i: 0 | 1) => (x * ratio[i]) / sum(ratio);
  const [a1, b1, a2, b2, kA, kB] = [of(p1, 0), of(p1, 1), of(p2, 0), of(p2, 1), of(stock, 0), of(stock, 1)];
  const pay1 = spent + a1 - kA;
  const pay2 = kA + a2;
  if (!whole(a1, a2, kA) || p1 < 8000 || p2 < 3000 || sales1 - v.cost1 < pay1 - kB) return null;

  return {
    prompt: {
      text: `${A} and ${B} deal in chairs as a joint venture that runs over two accounting years, sharing profit ${sharing(ratio)}. ${A} is the first party. Each records only their own dealings, and accounts are closed on 31 March. All chairs unsold on 31 March 2025 were sold later. Prepare:\n(a) the Memorandum Joint Venture Account for each year, and\n(b) “Joint Venture with ${B}” in the books of ${A} for both years.`,
      tables: [{ head: ['Particulars', 'Figure'], rows: rowsOf(Y, v) }],
    },
    conventions: [
      'Unsold chairs are valued at cost with their share of the freight. Selling expenses are charged to the year in which they are paid.',
      `The parties settle at the end of each year. On 31 March 2025 each takes credit for the profit of the year and is charged with a share of the unsold chairs in the profit ratio. That share is carried down.`,
    ],
    checkpoints: [
      money('stock', 'Value of the unsold chairs', stock, 'Chairs left × (cost + freight of one chair).'),
      money('p1', 'Profit up to 31 March 2025', p1, 'Sales and unsold chairs, less chairs, freight and selling expenses.', (o) => sales1 + (o.stock ?? 0) - spent - v.cost1),
      money('down', `Share of ${A} in the unsold chairs, carried down`, kA, 'Value of the unsold chairs in the profit ratio.', (o) => of(o.stock ?? 0, 0)),
      money('p2', 'Profit after 31 March 2025', p2, 'The unsold chairs are now the first cost.', (o) => sales2 - (o.stock ?? 0) - v.cost2),
      money('pay2', `Second payment of ${B} to ${A}`, pay2, 'The share of the chairs carried down, with the share of the second profit.', (o) => (o.down ?? 0) + of(o.p2 ?? 0, 0)),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Freight of one chair: ${inr(v.freight)} ÷ ${units} = ${inr(each)}. Unsold: ${units} − ${v.first} = ${left} chairs × ${inr(cost + each)} = ${inr(stock)}.`,
          `2. Sales: ${v.first} × ${inr(v.price1)} = ${inr(sales1)}; ${left} × ${inr(v.price2)} = ${inr(sales2)}.`,
          `3. Profit of the first year ${inr(p1)}: ${A} ${inr(a1)}, ${B} ${inr(b1)}. Second year ${inr(p2)}: ${A} ${inr(a2)}, ${B} ${inr(b2)}.`,
          `4. Share of the unsold chairs: ${A} ${inr(kA)}, ${B} ${inr(kB)}.`,
          `5. Check on the second payment: ${B} holds ${inr(sales2)}, and keeps ${num(v.cost2)} + ${num(kB)} + ${num(b2)}. The rest is ${inr(pay2)}.`,
        ].join('\n'),
      },
      {
        text: '**(a)**',
        tables: [
          ledger('Memorandum Joint Venture Account, to 31 March 2025', [[`To ${A} (chairs)`, units * cost], [`To ${A} (freight)`, v.freight], [`To ${B} (selling expenses)`, v.cost1], [`To Profit: ${A}`, a1], [`To Profit: ${B}`, b1]], [[`By ${B} (sales)`, sales1], ['By Unsold chairs c/d', stock]]),
          ledger('Memorandum Joint Venture Account, from 1 April 2025', [['To Unsold chairs b/d', stock], [`To ${B} (selling expenses)`, v.cost2], [`To Profit: ${A}`, a2], [`To Profit: ${B}`, b2]], [[`By ${B} (sales)`, sales2]]),
        ],
      },
      {
        text: '**(b)**',
        tables: [
          ledger(`Joint Venture with ${B} Account, to 31 March 2025`, [['To Bank A/c (chairs)', units * cost], ['To Bank A/c (freight)', v.freight], ['To Profit and Loss A/c (share of profit)', a1]], [['By Bank A/c (settlement)', pay1], ['By Balance c/d (share of unsold chairs)', kA]]),
          ledger(`Joint Venture with ${B} Account, from 1 April 2025`, [['To Balance b/d (share of unsold chairs)', kA], ['To Profit and Loss A/c (share of profit)', a2]], [['By Bank A/c (settlement)', pay2]]),
        ],
      },
    ],
    guide: [
      step(1, `Unsold chairs at ${inr(stock)}, with freight but no selling expenses`),
      step(1, `First year: unsold chairs credited, profit of ${inr(p1)}`),
      step(1, `Second year: unsold chairs debited, profit of ${inr(p2)}`),
      step(0.5, 'Selling expenses in the year in which they were paid'),
      step(1, `Account of ${A}, first year: own payments and share of profit`),
      step(1, `Share of ${inr(kA)} in the unsold chairs carried down`),
      step(0.5, `First payment of ${inr(pay1)}`),
      step(1, `Second payment of ${inr(pay2)}`),
    ],
    watch: [
      'Without the unsold chairs the first year would show too small a profit, or a loss.',
      `${A} is not paid for chairs that are still unsold. The share waits as a debit balance.`,
      'All the freight belongs to the purchase, so a part of it moves into the second year with the chairs.',
    ],
  };
}

function verifyYears(s: DeskSheet): boolean {
  const f = (k: keyof typeof Y) => figure(s, Y[k]);
  const one = f('cost') + f('freight') / f('units');
  const left = f('units') - f('first');
  // Profit from the margin on each chair sold.
  const p1 = f('first') * (f('price1') - one) - f('cost1');
  const p2 = left * (f('price2') - one) - f('cost2');
  const other = 1 - firstShare(s);
  // The second payment is what the second party holds, less own costs, own share of the chairs and own share of the profit.
  const pay2 = left * f('price2') - f('cost2') - p2 * other - left * one * other;
  return agrees(s, { stock: left * one, p1, p2, down: left * one * (1 - other), pay2 });
}

export const yearsUnit = unitOf(4, 'A venture over two years, with an interim settlement', 'Two memorandum accounts and the venture account of one party', { build: buildYears, verify: verifyYears });
