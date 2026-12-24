/** A36.d2 and A36.d3: two kinds of loss without a del credere commission, and the ledger of a consignee who bears the bad debts. */
import { unitCostInGodown } from '@/engine/accounting/consignment';
import { LOOSE } from '@/generators/A/A36.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, ledger, money, pickPair, rowsOf, whole } from './A36.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A36');

// ---------------------------------------------------------------- d2: leakage and theft, risk with the consignor

const Q = {
  units: 'Quantity sent', cost: 'Cost of one unit of quantity (₹)', freight: 'Freight paid by the consignor (₹)', inward: 'Unloading and carriage to the godown, paid by the consignee (₹)', rent: 'Godown rent and advertising, paid by the consignee (₹)',
  dry: 'Lost naturally in the godown (quantity)', stolen: 'Stolen from the godown afterwards (quantity)', cash: 'Sold for cash (quantity)', cashPrice: 'Cash price for one unit of quantity (₹)', credit: 'Sold on credit (quantity)', creditPrice: 'Credit price for one unit of quantity (₹)', bad: 'Bad debts (₹)', due: 'Still owed by good customers (₹)',
} as const;

function buildTheft(rng: Rng): DeskSheet | null {
  const { F, A } = pickPair(rng);
  const g = rng.pick(LOOSE);
  const units = rng.pick([1000, 1500, 2000, 2500]);
  const dry = units * rng.pick([0.02, 0.04]);
  const good = units - dry;
  const cost = rng.step(g.low, g.high, 5);
  const rate = cost + rng.int(12, 20);
  const spent = good * rate - units * cost;
  const freight = Math.round((spent * 0.6) / 100) * 100;
  const stolen = rng.step(40, 100, 10);
  const left = rng.step(150, 400, 50);
  const credit = Math.round(((good - stolen - left) * 0.45) / 10) * 10;
  const cashPrice = Math.round((rate * (1.22 + 0.16 * rng.next())) / 5) * 5;
  const v = { units, cost, freight, inward: spent - freight, rent: rng.step(2000, 6000, 100), dry, stolen, cash: good - stolen - left - credit, cashPrice, credit, creditPrice: cashPrice + 5, bad: rng.step(1500, 5000, 100), due: rng.step(5000, 15_000, 500) };
  if (spent < 5000 || v.inward < 1500 || Math.abs(unitCostInGodown({ units, unitCost: cost, consignorExpenses: freight, consigneeInward: v.inward, normalLoss: dry }) - rate) > 1e-9) return null;
  const [cashSales, creditSales] = [v.cash * cashPrice, credit * v.creditPrice];
  const pct = rng.pick([4, 5, 6]);
  const fee = ((cashSales + creditSales) * pct) / 100;
  const [theft, stock] = [stolen * rate, left * rate];
  const got = creditSales - v.bad - v.due;
  const profit = cashSales + creditSales + theft + stock - (units * cost + spent + v.rent + fee + v.bad);
  const draft = cashSales + got - v.inward - v.rent - fee;
  if (!whole(fee) || profit < 5000 || draft < 20_000) return null;

  return {
    prompt: {
      text: `${F} sent ${num(units)} ${g.unit} of ${g.name} to ${A} on consignment at cost. Quantities below are in ${g.unit}. Prepare in the books of ${F}:\n(a) the Consignment Account,\n(b) the Consignment Debtors Account, and\n(c) the account of ${A}, who sends all that is due by bank draft.`,
      tables: [{ head: ['Particulars', 'Figure'], rows: rowsOf(Q, v) }],
    },
    conventions: [
      'The natural loss is normal and came before the theft. The stolen goods bear their share of it. They were not insured.',
      `${A} earns ${pct}% of total sales and no del credere commission. Bad debts are borne by the consignment.`,
      `${A} passes on what the customers have paid. Whatever is neither lost nor sold is in the godown.`,
    ],
    checkpoints: [
      money('rate', `Cost of a good ${g.one} in the godown`, rate, 'Goods, freight, unloading and carriage, divided by the quantity left after the natural loss.'),
      money('theft', 'Value of the goods stolen', theft, 'Quantity stolen × cost of a good unit.', (o) => stolen * (o.rate ?? 0)),
      money('stock', 'Value of the unsold stock', stock, 'Find the quantity left first. The natural loss reduces it too.', (o) => left * (o.rate ?? 0)),
      money('profit', 'Profit on consignment', profit, 'Sales, theft and stock, less goods, all expenses, commission and bad debts.', (o) => cashSales + creditSales + (o.theft ?? 0) + (o.stock ?? 0) - (units * cost + spent + v.rent + fee + v.bad)),
      money('got', 'Collected from credit customers', got, 'Credit sales less bad debts and what is still owed.'),
      money('draft', 'Bank draft', draft, 'Cash sales and collections, less expenses and commission.', (o) => cashSales + (o.got ?? 0) - v.inward - v.rent - fee),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Cost up to the godown: ${num(units)} × ${inr(cost)} + ${inr(freight)} + ${inr(v.inward)} = ${inr(good * rate)}.`,
          `2. Good quantity: ${num(units)} − ${num(dry)} = ${num(good)} ${g.unit}. Cost of one: ${inr(good * rate)} ÷ ${num(good)} = ${inr(rate)}.`,
          `3. Stolen: ${stolen} × ${inr(rate)} = ${inr(theft)}.`,
          `4. Unsold: ${num(good)} − ${stolen} − ${num(v.cash + credit)} = ${left} ${g.unit}; ${left} × ${inr(rate)} = ${inr(stock)}.`,
          `5. Sales: cash ${inr(cashSales)}, credit ${inr(creditSales)}, together ${inr(cashSales + creditSales)}. Commission at ${pct}%: ${inr(fee)}.`,
          `6. Collected from customers: ${inr(creditSales)} − ${inr(v.bad)} − ${inr(v.due)} = ${inr(got)}.`,
        ].join('\n'),
      },
      {
        text: '**(a)**',
        tables: [
          ledger(
            `Consignment to ${A} Account`,
            [['To Goods Sent on Consignment A/c', units * cost], ['To Bank A/c (freight)', freight], [`To ${A} A/c (unloading and carriage)`, v.inward], [`To ${A} A/c (rent and advertising)`, v.rent], [`To ${A} A/c (commission)`, fee], ['To Consignment Debtors A/c (bad debts)', v.bad], ['To Profit and Loss A/c (profit)', profit]],
            [[`By ${A} A/c (cash sales)`, cashSales], ['By Consignment Debtors A/c (credit sales)', creditSales], ['By Abnormal Loss A/c (theft)', theft], ['By Consignment Stock A/c', stock]],
          ),
        ],
      },
      { text: '**(b)**', tables: [ledger('Consignment Debtors Account', [['To Consignment A/c (credit sales)', creditSales]], [[`By ${A} A/c (collected)`, got], ['By Consignment A/c (bad debts)', v.bad], ['By Balance c/d', v.due]])] },
      { text: '**(c)**', tables: [ledger(`${A}’s Account`, [['To Consignment A/c (cash sales)', cashSales], ['To Consignment Debtors A/c (collected)', got]], [['By Consignment A/c (expenses)', v.inward + v.rent], ['By Consignment A/c (commission)', fee], ['By Bank A/c (draft)', draft]])] },
      { text: `The loss by theft of ${inr(theft)} goes from the Abnormal Loss Account to the Profit and Loss Account. The debtors of ${inr(v.due)} and the stock of ${inr(stock)} are assets of ${F}.` },
    ],
    guide: [
      step(1, `Cost of a good ${g.one}: ${inr(rate)}, divided by the quantity after the natural loss`),
      step(0.5, `Theft of ${inr(theft)} credited`),
      step(1, `Unsold stock of ${inr(stock)}, without rent and advertising`),
      step(1, `Expenses and commission of ${inr(fee)} on the debit side`),
      step(0.5, `Bad debts of ${inr(v.bad)} charged to the consignment`),
      step(0.5, `Profit of ${inr(profit)}`),
      step(1, 'Consignment Debtors: credit sales, collections, bad debts and the balance'),
      step(1, `Account of ${A}: debited with cash sales and collections only`),
      step(0.5, `Draft of ${inr(draft)}`),
    ],
    watch: [
      'Without a del credere commission the credit customers are debtors of the consignor. Do not debit the consignee with credit sales.',
      'No entry is made for the natural loss. It only lowers the quantity by which you divide.',
      'Rent and advertising are costs of the consignment, but not a part of the value of stock or of the theft.',
    ],
  };
}

function verifyTheft(s: DeskSheet): boolean {
  const f = (k: keyof typeof Q) => figure(s, Q[k]);
  const good = f('units') - f('dry');
  const rate = (f('units') * f('cost') + f('freight') + f('inward')) / good;
  const sold = f('cash') + f('credit');
  const [cash, credit] = [f('cash') * f('cashPrice'), f('credit') * f('creditPrice')];
  const fee = ((cash + credit) * grab(s, /earns (\d+)%/)) / 100;
  const got = credit - f('bad') - f('due');
  // Only the quantity sold is matched with the sales.
  const profit = cash + credit - sold * rate - f('rent') - fee - f('bad');
  return agrees(s, { rate, theft: f('stolen') * rate, stock: (good - f('stolen') - sold) * rate, profit, got, draft: cash + got - f('inward') - f('rent') - fee });
}

export const theftUnit = unitOf(2, 'Natural loss, theft and bad debts', 'The Consignment Account, Consignment Debtors and the consignee’s account', { build: buildTheft, verify: verifyTheft });

// ---------------------------------------------------------------- d3: the consignee's ledger

const E = {
  invoice: 'Invoice price of the goods received', left: 'Invoice price of the goods still unsold', cash: 'Cash sales', credit: 'Credit sales', got: 'Received from credit customers', off: 'Discount allowed to them for early payment', bad: 'Owed by a customer who has become insolvent, nothing to be received', paid: 'Expenses paid for the consignor',
} as const;

function buildAgent(rng: Rng): DeskSheet | null {
  const { F, A } = pickPair(rng);
  const share = rng.pick([20, 25, 30, 40]);
  const [ord, del] = [rng.pick([5, 6, 8]), rng.pick([2, 3, 4])];
  const v = { invoice: rng.step(2_00_000, 3_60_000, 10_000), left: rng.step(30_000, 80_000, 10_000), cash: 0, credit: 0, got: 0, off: rng.step(400, 1500, 100), bad: rng.step(1500, 5000, 100), paid: rng.step(3000, 9000, 100) };
  const sales = Math.round(((v.invoice - v.left) * (1.04 + 0.1 * rng.next())) / 1000) * 1000;
  v.credit = Math.round((sales * rng.pick([0.4, 0.5, 0.6])) / 1000) * 1000;
  v.cash = sales - v.credit;
  const due = rng.step(8000, 24_000, 1000);
  v.got = v.credit - v.off - v.bad - due;
  const [o, d] = [(sales * ord) / 100, (sales * del) / 100];
  const fee = o + d;
  const [deposit, keep] = [(v.invoice * share) / 100, (v.left * share) / 100];
  const draft = sales + keep - deposit - v.paid - fee;
  const net = fee - v.off - v.bad;
  if (!whole(o, d, deposit, keep) || net < 3000 || draft < 30_000) return null;

  return {
    prompt: {
      text: `${A} sells goods on consignment for ${F}. Prepare in the ledger of ${A}, for the year ended 31 March 2026:\n(a) the account of ${F},\n(b) the Consignment Debtors Account, and\n(c) the Commission Account.\n(d) What entry does ${A} make for the goods still unsold? Give the reason. (1 mark)`,
      tables: [{ head: ['Particulars', '₹'], rows: rowsOf(E, v) }],
    },
    conventions: [
      `When the goods came, ${A} accepted a bill for ${share}% of their invoice price as a security deposit. The bill was met during the year. The deposit for unsold goods is carried forward to next year.`,
      `${A} earns ${ord}% ordinary and ${del}% del credere commission, both on total sales. Bad debts and discounts allowed are set against the commission.`,
      `${A} settles the rest by bank draft on 31 March 2026.`,
    ],
    checkpoints: [
      money('fee', 'Total commission earned', fee, 'Both rates are on cash sales and credit sales together.'),
      money('due', 'Closing balance of Consignment Debtors', due, 'Credit sales less money received, discount and the bad debt.'),
      money('net', 'Net commission taken to profit and loss', net, 'The consignee bears the losses on credit customers.', (x) => (x.fee ?? 0) - v.off - v.bad),
      money('keep', 'Security deposit carried forward', keep, 'The same percentage of the invoice price of the goods still unsold.'),
      money('draft', 'Bank draft', draft, 'Total sales, less the deposit used, expenses and commission.', (x) => sales - (deposit - (x.keep ?? 0)) - v.paid - (x.fee ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Total sales: ${inr(v.cash)} + ${inr(v.credit)} = ${inr(sales)}.`,
          `2. Commission: ${inr(sales)} × ${ord}% = ${inr(o)}, and ${inr(sales)} × ${del}% = ${inr(d)}. Together ${inr(fee)}.`,
          `3. Deposit: ${inr(v.invoice)} × ${share}% = ${inr(deposit)}. For unsold goods: ${inr(v.left)} × ${share}% = ${inr(keep)}.`,
        ].join('\n'),
      },
      { text: '**(a)**', tables: [ledger(`${F} Account`, [['To Bills Payable A/c (deposit)', deposit], ['To Bank A/c (expenses)', v.paid], ['To Commission A/c', fee], ['To Bank A/c (draft)', draft]], [['By Bank A/c (cash sales)', v.cash], ['By Consignment Debtors A/c (credit sales)', v.credit], ['By Balance c/d (deposit for unsold goods)', keep]])] },
      { text: '**(b)**', tables: [ledger('Consignment Debtors Account', [[`To ${F} A/c`, v.credit]], [['By Bank A/c', v.got], ['By Commission A/c (discount allowed)', v.off], ['By Commission A/c (bad debt)', v.bad], ['By Balance c/d', due]])] },
      { text: '**(c)**', tables: [ledger('Commission Account', [['To Consignment Debtors A/c (discount allowed)', v.off], ['To Consignment Debtors A/c (bad debt)', v.bad], ['To Profit and Loss A/c', net]], [[`By ${F} A/c (ordinary)`, o], [`By ${F} A/c (del credere)`, d]])] },
      { text: `**(d)** None. The goods belong to ${F} until they are sold, so they are neither a purchase nor a stock of ${A}. A note of the quantity is enough.` },
    ],
    guide: [
      step(1, `Account of ${F}: the deposit of ${inr(deposit)}, expenses and commission on the debit side`),
      step(1, 'Cash sales and credit sales both credited to the consignor'),
      step(1, `Deposit of ${inr(keep)} carried forward for the unsold goods`),
      step(0.5, `Draft of ${inr(draft)}`),
      step(1, `Consignment Debtors with a balance of ${inr(due)}`),
      step(0.5, `Commission of ${inr(fee)}, both kinds on total sales`),
      step(1, `Discount and bad debt set against it, leaving ${inr(net)}`),
      step(0.5, 'Part (d): no entry'),
      step(0.5, 'Part (d): the goods belong to the consignor'),
    ],
    watch: [
      'The consignor is credited with credit sales at once, because the consignee answers for them.',
      'Do not debit the consignor with the bad debt or the discount. The del credere commission covers them.',
      'Set off only the part of the deposit that belongs to goods already sold.',
    ],
  };
}

function verifyAgent(s: DeskSheet): boolean {
  const f = (k: keyof typeof E) => figure(s, E[k]);
  const share = grab(s, /for (\d+)% of their invoice/) / 100;
  const sales = f('cash') + f('credit');
  const fee = (sales * (grab(s, /earns (\d+)% ordinary/) + grab(s, /and (\d+)% del credere/))) / 100;
  const used = (f('invoice') - f('left')) * share;
  return agrees(s, { fee, due: f('credit') - f('got') - f('off') - f('bad'), net: fee - f('off') - f('bad'), keep: f('left') * share, draft: sales - used - f('paid') - fee });
}

export const agentUnit = unitOf(3, 'The ledger of a del credere consignee', 'The consignor’s account, Consignment Debtors and the Commission Account', { build: buildAgent, verify: verifyAgent });
