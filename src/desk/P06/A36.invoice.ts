/** A36.d1 and A36.d4: the consignor's books at invoice price, with a loss on the way, and in a second year with opening stock and returns. */
import { consignmentResult } from '@/engine/accounting/consignment';
import { LOADS, PIECES, invoiceOf, printedShare } from '@/generators/A/A36.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, ledger, money, pickPair, rowsOf, whole } from './A36.kit';
import { agrees, figure, inr, num, step, unitsFor, type Entry } from './kit';

const unitOf = unitsFor('A36');

// ---------------------------------------------------------------- d1: goods lost on the way

const L = {
  sent: 'Pieces sent', invoice: 'Invoice price of a piece (₹)', freight: 'Freight and insurance paid by the consignor (₹)', lost: 'Pieces destroyed on the way', claim: 'Claim received from the insurer by the consignor (₹)',
  inward: 'Unloading and carriage inward paid by the consignee (₹)', rent: 'Godown rent and selling expenses paid by the consignee (₹)', cash: 'Pieces sold for cash', cashPrice: 'Cash price of a piece (₹)', credit: 'Pieces sold on credit', creditPrice: 'Credit price of a piece (₹)', bill: 'Bill accepted by the consignee as an advance (₹)',
} as const;

function buildLoss(rng: Rng): DeskSheet | null {
  const { F, A } = pickPair(rng);
  const g = rng.pick(PIECES);
  const l = rng.pick(LOADS);
  const cost = rng.step(g.low, g.high, g.by);
  const invoice = invoiceOf(cost, l);
  const load = invoice - cost;
  const [each, in1] = [rng.pick([10, 15, 20, 25]), rng.pick([4, 5, 6, 8])];
  const [ord, del] = [rng.pick([4, 5, 6]), rng.pick([1, 2, 3])];
  const sent = rng.pick([200, 240, 250, 300]);
  const lost = rng.pick([8, 10, 12, 15]);
  const left = rng.pick([30, 35, 40, 45, 50]);
  const credit = rng.pick([40, 50, 60]);
  const v = { sent, invoice, freight: sent * each, lost, claim: 0, inward: (sent - lost) * in1, rent: rng.step(1200, 4800, 100), cash: sent - lost - left - credit, cashPrice: 0, credit, creditPrice: 0, bill: rng.step(40_000, 80_000, 5000) };
  v.cashPrice = Math.round((invoice * (1 + 0.1 * rng.next())) / 10) * 10;
  v.creditPrice = v.cashPrice + rng.pick([20, 30, 40]);
  const sales = v.cash * v.cashPrice + credit * v.creditPrice;
  const [o, d] = [(sales * ord) / 100, (sales * del) / 100];
  const fee = o + d;
  const res = consignmentResult({ units: sent, unitCost: cost, consignorExpenses: v.freight, consigneeInward: v.inward, lostInTransit: lost, unitsSold: v.cash + credit, sales, consigneeSelling: v.rent, commission: fee });
  v.claim = Math.round((res.transitLoss * rng.pick([0.5, 0.6, 0.7])) / 100) * 100;
  const [lossAt, stockAt] = [res.transitLoss + lost * load, res.stock + left * load];
  const bad = rng.step(500, 3000, 100);
  const draft = sales - v.inward - v.rent - fee - v.bill;
  const net = res.transitLoss - v.claim;
  if (!whole(invoice, o, d, res.stock) || res.profit < 5000 || draft < 20_000 || net < 500) return null;

  const debit: Entry[] = [
    ['To Goods Sent on Consignment A/c', sent * invoice], ['To Bank A/c (freight and insurance)', v.freight], [`To ${A} A/c (unloading and carriage)`, v.inward], [`To ${A} A/c (rent and selling)`, v.rent],
    [`To ${A} A/c (ordinary commission)`, o], [`To ${A} A/c (del credere commission)`, d], ['To Abnormal Loss A/c (loading)', lost * load], ['To Stock Reserve A/c (loading)', left * load], ['To Profit and Loss A/c (profit)', res.profit],
  ];
  const creditSide: Entry[] = [[`By ${A} A/c (sales)`, sales], ['By Goods Sent on Consignment A/c (loading)', sent * load], ['By Abnormal Loss A/c', lossAt], ['By Consignment Stock A/c', stockAt]];

  return {
    prompt: {
      text: `${F} sent ${g.many} to ${A} on consignment, at an invoice price that includes a loading of ${l.text}. Prepare in the books of ${F}:\n(a) the Consignment Account,\n(b) the Abnormal Loss Account, and\n(c) the account of ${A}, who settles by bank draft.`,
      tables: [{ head: ['Particulars', 'Figure'], rows: rowsOf(L, v) }],
    },
    conventions: [
      'Goods sent, goods lost and unsold stock are first entered at invoice price with their share of expenses. The loading is taken out by separate entries.',
      `${A} earns ${ord}% ordinary and ${del}% del credere commission, both on total sales. A credit customer has failed to pay ${inr(bad)}; the others have paid.`,
      'All pieces that are neither sold nor destroyed are in the godown. The net abnormal loss goes to the Profit and Loss Account.',
    ],
    checkpoints: [
      money('fee', 'Total commission', fee, 'Both rates are on all sales, for cash and on credit.'),
      money('loss', 'Goods destroyed, at invoice price with expenses', lossAt, 'Only the expenses of the consignor had been met on these pieces.'),
      money('stock', 'Unsold stock, at invoice price with expenses', stockAt, 'Pieces left × (invoice price + freight + unloading for one piece). Unloading was paid for the pieces that arrived.'),
      money('profit', 'Profit on consignment', res.profit, 'Balance of the Consignment Account, after four entries for goods and four for loading.', (x) => sales + sent * load + (x.loss ?? 0) + (x.stock ?? 0) - (sent * invoice + v.freight + v.inward + v.rent + (x.fee ?? 0) + (lost + left) * load)),
      money('net', 'Net abnormal loss charged to profit and loss', net, 'Loss at cost with freight, less the claim.', (x) => (x.loss ?? 0) - lost * load - v.claim),
      money('draft', 'Bank draft', draft, 'Sales less what the consignee has paid, earned and advanced.', (x) => sales - v.inward - v.rent - (x.fee ?? 0) - v.bill),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Loading in one piece: ${inr(invoice)} − ${inr(cost)} = ${inr(load)}.`,
          `2. Sales: ${v.cash} × ${inr(v.cashPrice)} + ${credit} × ${inr(v.creditPrice)} = ${inr(sales)}. Commission: ${inr(o)} + ${inr(d)} = ${inr(fee)}.`,
          `3. Goods destroyed: ${lost} × (${inr(invoice)} + ${inr(each)} freight) = ${inr(lossAt)}. Loading: ${lost} × ${inr(load)} = ${inr(lost * load)}.`,
          `4. Unsold pieces: ${sent} − ${lost} − ${v.cash + credit} = ${left}. Unloading for one piece: ${inr(v.inward)} ÷ ${sent - lost} = ${inr(in1)}.`,
          `5. Stock: ${left} × (${inr(invoice)} + ${inr(each)} + ${inr(in1)}) = ${inr(stockAt)}. Loading: ${left} × ${inr(load)} = ${inr(left * load)}.`,
          `6. The bad debt of ${inr(bad)} is borne by ${A}, who earns a del credere commission. ${F} makes no entry for it.`,
        ].join('\n'),
      },
      { text: '**(a)**', tables: [ledger(`Consignment to ${A} Account`, debit, creditSide)] },
      { text: '**(b)**', tables: [ledger('Abnormal Loss Account', [['To Consignment A/c', lossAt]], [['By Consignment A/c (loading)', lost * load], ['By Bank A/c (insurance claim)', v.claim], ['By Profit and Loss A/c', net]])] },
      { text: '**(c)**', tables: [ledger(`${A}’s Account`, [['To Consignment A/c (sales)', sales]], [['By Bills Receivable A/c', v.bill], ['By Consignment A/c (expenses)', v.inward + v.rent], ['By Consignment A/c (commission)', fee], ['By Bank A/c (draft)', draft]])] },
    ],
    guide: [
      step(1, 'Consignment Account: goods at invoice price, freight, and the expenses of the consignee on the debit side'),
      step(0.5, `Commission of ${inr(fee)}, with del credere on total sales`),
      step(1, `Goods destroyed at ${inr(lossAt)}, with no share of the unloading`),
      step(1, `Unsold stock at ${inr(stockAt)}, with freight and unloading but no rent`),
      step(1, 'Loading: goods sent on the credit side; loss and stock on the debit side'),
      step(0.5, `Profit of ${inr(res.profit)}`),
      step(1, `Abnormal Loss Account: loading and claim credited, ${inr(net)} to profit and loss`),
      step(0.5, `Account of ${A}: the bill, expenses and commission on the credit side`),
      step(0.5, `Draft of ${inr(draft)}`),
    ],
    watch: [
      'Loading comes out on the side opposite to the goods. A debit for the loading in unsold stock is easy to forget.',
      'Unloading is divided by the pieces that arrived, freight by the pieces that were sent.',
      'Do not enter the bad debt: a del credere commission is paid.',
    ],
  };
}

function verifyLoss(s: DeskSheet): boolean {
  const f = (k: keyof typeof L) => figure(s, L[k]);
  const share = printedShare({ prompt: s.prompt, conventions: [] });
  const sales = f('cash') * f('cashPrice') + f('credit') * f('creditPrice');
  const fee = (sales * (grab(s, /earns (\d+)% ordinary/) + grab(s, /and (\d+)% del credere/))) / 100;
  const way = f('invoice') + f('freight') / f('sent');
  const godown = way + f('inward') / (f('sent') - f('lost'));
  const left = f('sent') - f('lost') - f('cash') - f('credit');
  const loading = f('invoice') * share;
  // The profit is taken at cost here, from the pieces sold alone.
  const profit = sales - fee - f('rent') - (f('cash') + f('credit')) * (godown - loading);
  return agrees(s, { fee, loss: f('lost') * way, stock: left * godown, profit, net: f('lost') * (way - loading) - f('claim'), draft: sales - fee - f('inward') - f('rent') - f('bill') });
}

export const invoiceUnit = unitOf(1, 'Consignment at invoice price with a loss on the way', 'The Consignment Account, the Abnormal Loss Account and the consignee’s account', { build: buildLoss, verify: verifyLoss });

// ---------------------------------------------------------------- d4: a second year

const Y = {
  open: 'Pieces unsold on 1 April 2025', openCost: 'Freight and unloading included in that stock (₹)', sent: 'Pieces sent in the year', freight: 'Freight paid by the consignor on them (₹)', inward: 'Unloading paid by the consignee on them (₹)',
  back: 'Pieces returned by the consignee', carriage: 'Carriage on the return, paid by the consignee (₹)', low: 'Pieces sold at invoice price', high: 'Pieces sold above invoice price', price: 'Price of a piece sold above invoice price (₹)', selling: 'Selling expenses of the consignee (₹)',
} as const;

function buildYear(rng: Rng): DeskSheet | null {
  const { F, A } = pickPair(rng);
  const g = rng.pick(PIECES);
  const l = rng.pick(LOADS);
  const cost = rng.step(g.low, g.high, g.by);
  const invoice = invoiceOf(cost, l);
  const load = invoice - cost;
  const [each, in1, old] = [rng.pick([12, 15, 20]), rng.pick([4, 5, 8]), rng.pick([18, 20, 22])];
  const [pct, extra] = [rng.pick([5, 6, 8]), rng.pick([20, 25, 30, 40])];
  const open = rng.pick([20, 25, 30, 40]);
  const sent = rng.pick([200, 250, 300]);
  const back = rng.pick([5, 8, 10]);
  const left = rng.pick([25, 30, 35, 45]);
  if (left === open) return null;
  const high = rng.pick([60, 80, 100]);
  const v = { open, openCost: open * old, sent, freight: sent * each, inward: sent * in1, back, carriage: back * rng.pick([15, 18, 20]), low: open + sent - back - left - high, high, price: Math.round((invoice * (1.06 + 0.12 * rng.next())) / 10) * 10, selling: rng.step(1500, 5000, 100) };
  const over = v.price - invoice;
  const sales = v.low * invoice + high * v.price;
  const [o, x] = [(sales * pct) / 100, (high * over * extra) / 100];
  const fee = o + x;
  const openAt = open * invoice + v.openCost;
  const stockAt = left * (invoice + each + in1);
  const [loadIn, loadOut] = [(open + sent - back) * load, left * load];
  const paid = v.inward + v.carriage + v.selling;
  const profit = sales + stockAt + back * invoice + loadIn - (openAt + sent * invoice + v.freight + paid + fee + loadOut);
  const draft = sales - paid - fee;
  if (!whole(invoice, o, x) || over < 40 || profit < 5000) return null;

  return {
    prompt: {
      text: `${F} sells ${g.many} through ${A}, a consignee. The invoice price of a piece is ${inr(invoice)} in both years and includes a loading of ${l.text}. For the year ended 31 March 2026 prepare in the books of ${F}:\n(a) the Consignment Account, and\n(b) the account of ${A}, who settles by bank draft.`,
      tables: [{ head: ['Particulars', 'Figure'], rows: rowsOf(Y, v) }],
    },
    conventions: [
      'Goods are entered at invoice price, unsold stock with its freight and unloading. Loading is taken out by separate entries.',
      'The pieces unsold at the end, and those returned, are from the goods sent this year.',
      `${A} earns ${pct}% of all sales, and ${extra}% of whatever is obtained above the invoice price. There are no bad debts and no losses of goods.`,
      'Goods returned are credited at invoice price. Freight, unloading and carriage on them stay a cost of the consignment.',
    ],
    checkpoints: [
      money('fee', 'Total commission', fee, 'The first rate is on all sales. The second is on the surplus over the invoice price only.'),
      money('loading', 'Loading credited, on opening stock and on goods sent less returns', loadIn, 'Loading of one piece × pieces brought in, less those returned.'),
      money('stock', 'Closing stock, at invoice price with expenses', stockAt, 'Use the freight and unloading of this year for one piece.'),
      money('profit', 'Profit on consignment', profit, 'Balance of the account. The loading in closing stock is a debit.', (y) => sales + (y.stock ?? 0) + back * invoice + (y.loading ?? 0) - (openAt + sent * invoice + v.freight + paid + (y.fee ?? 0) + loadOut)),
      money('draft', 'Bank draft', draft, 'Sales less expenses and commission. Goods returned do not enter this account.', (y) => sales - paid - (y.fee ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Loading in one piece: ${inr(invoice)} − ${inr(cost)} = ${inr(load)}.`,
          `2. Sales: ${v.low} × ${inr(invoice)} + ${high} × ${inr(v.price)} = ${inr(sales)}.`,
          `3. Commission: ${inr(sales)} × ${pct}% = ${inr(o)}; ${high} × ${inr(over)} × ${extra}% = ${inr(x)}. Total ${inr(fee)}.`,
          `4. Opening stock: ${open} × ${inr(invoice)} + ${inr(v.openCost)} = ${inr(openAt)}. Loading: ${open} × ${inr(load)} = ${inr(open * load)}.`,
          `5. Loading in goods sent less returns: (${sent} − ${back}) × ${inr(load)} = ${inr((sent - back) * load)}. With the opening stock: ${inr(loadIn)}.`,
          `6. Closing stock: ${open} + ${sent} − ${back} − ${v.low + high} = ${left} pieces × (${inr(invoice)} + ${inr(each)} + ${inr(in1)}) = ${inr(stockAt)}. Loading: ${inr(loadOut)}.`,
          `7. Paid by ${A}: ${num(v.inward)} + ${num(v.carriage)} + ${num(v.selling)} = ${inr(paid)}.`,
        ].join('\n'),
      },
      {
        text: '**(a)**',
        tables: [
          ledger(
            `Consignment to ${A} Account, 2025-26`,
            [['To Consignment Stock A/c (opening)', openAt], ['To Goods Sent on Consignment A/c', sent * invoice], ['To Bank A/c (freight)', v.freight], [`To ${A} A/c (expenses)`, paid], [`To ${A} A/c (commission)`, fee], ['To Stock Reserve A/c (loading in closing stock)', loadOut], ['To Profit and Loss A/c (profit)', profit]],
            [['By Stock Reserve A/c (loading in opening stock)', open * load], [`By ${A} A/c (sales)`, sales], ['By Goods Sent on Consignment A/c (returns)', back * invoice], ['By Goods Sent on Consignment A/c (loading)', (sent - back) * load], ['By Consignment Stock A/c (closing)', stockAt]],
          ),
        ],
      },
      { text: '**(b)**', tables: [ledger(`${A}’s Account`, [['To Consignment A/c (sales)', sales]], [['By Consignment A/c (expenses)', paid], ['By Consignment A/c (commission)', fee], ['By Bank A/c (draft)', draft]])] },
    ],
    guide: [
      step(1, `Opening stock debited at ${inr(openAt)}, and its reserve of ${inr(open * load)} credited`),
      step(1, 'Goods sent debited and returns credited, both at invoice price'),
      step(0.5, 'Loading credited on the goods sent, less that on the returns'),
      step(1, `Commission of ${inr(fee)}, the second part on the surplus only`),
      step(1, `Closing stock at ${inr(stockAt)}`),
      step(0.5, `Reserve of ${inr(loadOut)} for the closing stock on the debit side`),
      step(0.5, 'All expenses of the consignee charged, with the carriage on the return'),
      step(0.5, `Profit of ${inr(profit)}`),
      step(1, `Account of ${A}, with a draft of ${inr(draft)}`),
    ],
    watch: [
      'The reserve on the opening stock is released on the credit side. Forgetting it lowers the profit of this year.',
      'Goods returned carry the loading out with them, so the loading credited is for the net quantity.',
      `Returned goods never appear in the account of ${A}, who did not owe anything for them.`,
    ],
  };
}

function verifyYear(s: DeskSheet): boolean {
  const f = (k: keyof typeof Y) => figure(s, Y[k]);
  const invoice = grab(s, /price of a piece is ₹ ([\d,]+)/);
  const load = invoice * printedShare({ prompt: s.prompt, conventions: [] });
  const sales = f('low') * invoice + f('high') * f('price');
  const fee = (sales * grab(s, /earns (\d+)% of all/) + f('high') * (f('price') - invoice) * grab(s, /and (\d+)% of whatever/)) / 100;
  const each = (f('freight') + f('inward')) / f('sent');
  const left = f('open') + f('sent') - f('back') - f('low') - f('high');
  const paid = f('inward') + f('carriage') + f('selling');
  // At cost: the pieces sold, the expenses on the pieces sold or returned, and the costs of selling.
  const profit = sales - fee - f('selling') - f('carriage') - (f('low') + f('high')) * (invoice - load) - f('openCost') - (f('sent') - left) * each;
  return agrees(s, { fee, loading: (f('open') + f('sent') - f('back')) * load, stock: left * (invoice + each), profit, draft: sales - paid - fee });
}

export const secondYearUnit = unitOf(4, 'A second year: opening stock, returns and a share of the surplus', 'The Consignment Account at invoice price and the consignee’s account', { build: buildYear, verify: verifyYear });
