/** A41.d2: cash stolen by a cashier, found through a fixed rate of gross profit, and the profit after it. */
import { salesFromCost } from '@/engine/accounting/incompleteRecords';
import type { Table } from '@/content/types';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, noteFigures, notePercents, pickPerson, read } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const B = { stock: 'Stock, at cost', debtors: 'Due from customers', fittings: 'Shop fittings', till: 'Cash in the till', creditors: 'Due to suppliers' } as const;
const M = { cheques: 'Cheques from customers', banked: 'Cash paid in from the till', paid: 'Paid to suppliers', rent: 'Rent and electricity', drawn: 'Drawings of the owner' } as const;
type Bal = keyof typeof B;
type Move = keyof typeof M;
const COVER = 75;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const [pct, dep] = [rng.pick([20, 25, 50]), rng.pick([10, 15])];
  const a: Record<Bal, number> = { stock: k(40_000, 90_000), debtors: k(24_000, 60_000), fittings: k(40_000, 1_00_000, 2000), till: k(1000, 5000), creditors: k(24_000, 60_000) };
  const z = { stock: k(40_000, 90_000), debtors: k(24_000, 60_000), creditors: k(24_000, 60_000) };
  const cost = k(2_40_000, 4_00_000, 2000);
  const sales = salesFromCost(cost, pct, 'cost');
  const bought = cost + z.stock - a.stock;
  const cheques = k(1_10_000, 1_90_000, 1000);
  const credit = cheques + z.debtors - a.debtors;
  const cash = sales - credit;
  const stolen = k(8000, 32_000, 2000);
  const wages = k(18_000, 36_000);
  const m: Record<Move, number> = { cheques, banked: a.till + cash - wages - stolen, paid: bought + a.creditors - z.creditors, rent: k(10_000, 20_000), drawn: k(12_000, 40_000) };
  const claim = (stolen * COVER) / 100;
  const loss = stolen - claim;
  const worn = (a.fittings * dep) / 100;
  const gross = sales - cost;
  const profit = gross - wages - m.rent - worn - loss;
  if (!clean(sales, worn, claim) || m.banked < 60_000 || profit < 12_000) return null;
  const who = pickPerson(rng);
  const last: Record<Bal, string> = { stock: num(z.stock), debtors: num(z.debtors), fittings: 'To be found', till: 'Nil', creditors: num(z.creditors) };
  const balances: Table = { caption: 'Balances (₹)', head: ['Particulars', '1 April 2025', '31 March 2026'], rows: (Object.keys(B) as Bal[]).map((x) => [B[x], num(a[x]), last[x]]) };

  return {
    prompt: {
      text: `On 31 March 2026 the cashier of ${who} disappeared, and the till was found empty. The cash book is missing too. From the lists, the bank statement and the notes, find the cash that was stolen, and prepare the Trading Account and the Profit and Loss Account for the year ended 31 March 2026.`,
      tables: [balances, listOf('Bank statement of the year', (Object.keys(M) as Move[]).map((x) => [M[x], m[x]]), ['₹'])],
    },
    conventions: [
      `All goods are sold at a gross profit of ${pct}% on cost. No goods are missing.`,
      `Wages of ${inr(wages)} were paid out of the till during the year. Nothing else was paid from it.`,
      `An insurer has agreed to pay ${COVER}% of the stolen cash. The money has not come in yet.`,
      `Shop fittings are depreciated by ${dep}%. All purchases are on credit.`,
    ],
    checkpoints: [
      check('bought', 'Purchases', bought, 'The balancing figure of the Total Creditors Account.'),
      check('sales', 'Total sales', sales, 'First the cost of the goods sold, from the stocks and your purchases. The rate is on cost.', (o) => ((a.stock + (o.bought ?? 0) - z.stock) * (100 + pct)) / 100),
      check('cash', 'Cash sales', cash, 'Your total sales, less the credit sales that the Total Debtors Account gives.', (o) => (o.sales ?? 0) - credit),
      check('stolen', 'Cash stolen', stolen, 'What should be in the till after wages and bankings? It was found empty.', (o) => a.till + (o.cash ?? 0) - wages - m.banked),
      check('profit', 'Net profit', profit, 'Gross profit less wages, rent, depreciation and the part of the theft that no insurer pays.', (o) => ((o.sales ?? 0) * pct) / (100 + pct) - wages - m.rent - worn - ((o.stolen ?? 0) * (100 - COVER)) / 100),
    ],
    answer: [
      {
        text: '**Purchases and sales**',
        tables: [
          account('Total Creditors Account', ['₹'], [['To Bank', m.paid], ['To Balance c/d', z.creditors]], [['By Balance b/d', a.creditors], ['By Purchases (balancing figure)', bought]]),
          account('Trading Account for the year ended 31 March 2026', ['₹'], [['To Opening stock', a.stock], ['To Purchases', bought], [`To Gross profit c/d, ${pct}% of ${num(cost)}`, gross]], [['By Sales (balancing figure)', sales], ['By Closing stock', z.stock]]),
          account('Total Debtors Account', ['₹'], [['To Balance b/d', a.debtors], ['To Credit sales (balancing figure)', credit]], [['By Bank', cheques], ['By Balance c/d', z.debtors]]),
        ],
      },
      {
        text: `**The till.** Cash sales are ${num(sales)} − ${num(credit)} = ${inr(cash)}.`,
        tables: [
          account('Cash Account', ['₹'], [['To Balance b/d', a.till], ['To Cash sales', cash]], [['By Wages', wages], ['By Bank', m.banked], ['By Cash stolen (balancing figure)', stolen]]),
        ],
      },
      {
        text: '**Profit and Loss Account**',
        tables: [
          account('Profit and Loss Account for the year ended 31 March 2026', ['₹'], [['To Wages', wages], ['To Rent and electricity', m.rent], ['To Depreciation of fittings', worn], [`To Loss by theft, ${num(stolen)} − ${num(claim)}`, loss], ['To Net profit', profit]], [['By Gross profit b/d', gross]]),
        ],
      },
      { text: `**Working note.** Claim on the insurer: ${inr(stolen)} × ${COVER}% = ${inr(claim)}. It is an asset in the balance sheet, and only the other ${inr(loss)} is a loss.` },
    ],
    guide: [
      step(1, `Purchases of ${inr(bought)} from the Total Creditors Account`),
      step(1, `Cost of goods sold of ${inr(cost)} turned into sales of ${inr(sales)}`),
      step(1, `Credit sales of ${inr(credit)} from the Total Debtors Account`),
      step(0.5, `Cash sales of ${inr(cash)}`),
      step(1, `Cash stolen of ${inr(stolen)}, as the balancing figure of the Cash Account`),
      step(1, `Only ${inr(loss)} charged as a loss, after the claim of ${inr(claim)}`),
      step(0.5, `Gross profit of ${inr(gross)}`),
      step(1, `Net profit of ${inr(profit)}, after depreciation of ${inr(worn)}`),
    ],
    watch: [
      `The rate of ${pct}% is on cost. Added to the cost it gives the sales. Taken off the sales it would give a wrong cost.`,
      'Credit sales come from the customers’ account. Cheques received are not the sales of the year.',
      'The theft is a loss of the business, and not a drawing of the owner.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, z] = [(x: Bal) => read(s, B[x], 1), (x: Bal) => read(s, B[x], 2)];
  const m = (x: Move) => read(s, M[x]);
  const [wages = NaN] = noteFigures(s);
  const [pct = NaN, cover = NaN, dep = NaN] = notePercents(s);
  const bought = m('paid') + z('creditors') - a('creditors');
  const cost = a('stock') + bought - z('stock');
  const sales = cost + (cost * pct) / 100;
  const cash = sales - (m('cheques') + z('debtors') - a('debtors'));
  const stolen = a('till') + cash - wages - m('banked');
  const loss = (stolen * (100 - cover)) / 100;
  const profit = sales + z('stock') - a('stock') - bought - wages - m('rent') - (a('fittings') * dep) / 100 - loss;
  return agrees(s, { bought, sales, cash, stolen, profit });
}

export const theftUnit = unitsFor('A41')(2, 'Cash stolen by a cashier', 'Sales from a rate of gross profit, the cash that is missing, and the profit after it', { build, verify });
