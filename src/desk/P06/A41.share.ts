/** A41.d3: a shop whose takings were partly spent before they were banked, and whose closing stock was never counted. */
import { costOfSales } from '@/engine/accounting/incompleteRecords';
import type { Table } from '@/content/types';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, noteFigures, notePercents, pickPerson, read, twoSided } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const B = { stock: 'Stock', debtors: 'Due from customers', van: 'Van', bank: 'Bank', creditors: 'Due to suppliers' } as const;
const M = { banked: 'Takings from cash sales, paid in', cheques: 'Cheques from customers', loan: 'Loan from a bank, 1 October 2025', paid: 'Paid to suppliers', rent: 'Rent paid', oven: 'Oven bought, 1 October 2025' } as const;
type Bal = keyof typeof B;
type Move = keyof typeof M;
const SHARES = { 'One-fourth': [1, 4], 'One-fifth': [1, 5], 'One-third': [1, 3], 'Two-fifths': [2, 5] } as const;
type Share = keyof typeof SHARES;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const share = rng.pick(Object.keys(SHARES) as Share[]);
  const [x, y] = SHARES[share];
  const [pct, dep, rate] = [rng.pick([20, 25, 30]), rng.pick([10, 20]), rng.pick([10, 12])];
  const cash = 60 * k(3000, 5000, 100);
  const spent = (cash * x) / y;
  const [month, wages] = [k(2000, 5000), k(18_000, 36_000)];
  const a: Record<Bal, number> = { stock: k(50_000, 1_00_000), debtors: k(24_000, 60_000), van: k(60_000, 1_20_000, 4000), bank: k(10_000, 30_000), creditors: k(24_000, 60_000) };
  const z = { debtors: k(24_000, 60_000), creditors: k(24_000, 60_000) };
  const m: Record<Move, number> = { banked: cash - spent - wages - 12 * month, cheques: k(1_20_000, 2_20_000, 1000), loan: k(40_000, 80_000, 2000), paid: k(1_40_000, 2_60_000, 1000), rent: k(14_000, 30_000), oven: k(30_000, 70_000, 2000) };
  const credit = m.cheques + z.debtors - a.debtors;
  const onCredit = m.paid + z.creditors - a.creditors;
  const bought = onCredit + spent;
  const sales = cash + credit;
  const cost = costOfSales(sales, pct, 'sales');
  const stock = a.stock + bought - cost;
  const gross = sales - cost;
  const [wornVan, wornOven, interest] = [(a.van * dep) / 100, (m.oven * dep) / 200, (m.loan * rate) / 200];
  const worn = wornVan + wornOven;
  const profit = gross - wages - m.rent - worn - interest;
  const bank = a.bank + m.banked + m.cheques + m.loan - m.paid - m.rent - m.oven;
  const opening = a.stock + a.debtors + a.van + a.bank - a.creditors;
  const total = opening + profit - 12 * month + m.loan + interest + z.creditors;
  if (!clean(spent, cost, wornVan, wornOven, interest) || m.banked < 40_000 || stock < 30_000 || stock > 1_30_000 || bank < 6000 || profit < 20_000) return null;
  const who = pickPerson(rng);
  const balances: Table = { caption: 'Balances (₹)', head: ['Particulars', '1 April 2025', '31 March 2026'], rows: (Object.keys(B) as Bal[]).map((l) => [B[l], num(a[l]), l in z ? num(z[l as keyof typeof z]) : 'To be found']) };

  return {
    prompt: {
      text: `${who} runs a bakery. Takings were partly spent before they reached the bank, and nobody counted the stock on 31 March 2026. Find the cash sales, the purchases and the closing stock, and prepare the final accounts for the year ended 31 March 2026.`,
      tables: [balances, listOf('Bank statement of the year', (Object.keys(M) as Move[]).map((l) => [M[l], m[l]]), ['₹'])],
    },
    conventions: [
      `${share} of all cash sales was spent at once on goods for the bakery. No other goods were bought for cash.`,
      `Wages of ${inr(wages)} for the year, and ${inr(month)} a month for the household, were also taken out of the takings. The rest was banked, so no cash was in hand on either date.`,
      `The gross profit is ${pct}% on sales.`,
      `The van and the oven are depreciated by ${dep}% a year. The oven is counted from the day it was bought.`,
      `The loan carries interest at ${rate}% a year. No interest has been paid.`,
    ],
    checkpoints: [
      check('cash', 'Cash sales', cash, `Add up what was left after the goods were bought. That is ${y - x === 1 ? 'one part' : `${y - x} parts`} out of ${y} of the cash sales.`),
      check('bought', 'Total purchases', bought, 'Credit purchases from the Total Creditors Account, and the goods bought out of the takings.', (o) => onCredit + ((o.cash ?? 0) * x) / y),
      check('stock', 'Stock on 31 March 2026', stock, 'Opening stock and purchases, less the cost of the goods sold. The rate is on sales.', (o) => a.stock + (o.bought ?? 0) - (((o.cash ?? 0) + credit) * (100 - pct)) / 100),
      check('profit', 'Net profit', profit, 'Gross profit less wages, rent, depreciation and the loan interest of six months.', (o) => (((o.cash ?? 0) + credit) * pct) / 100 - wages - m.rent - worn - interest),
      check('total', 'Total of the balance sheet', total, 'Opening capital, your net profit less the household money, the loan with its interest, and the suppliers.', (o) => opening + (o.profit ?? 0) - 12 * month + m.loan + interest + z.creditors),
    ],
    answer: [
      {
        text: [
          '**Cash sales**',
          `Left after the goods were bought: banked ${num(m.banked)} + wages ${num(wages)} + household 12 × ${num(month)} = ${inr(cash - spent)}.`,
          `This is ${y - x}/${y} of the cash sales, so they were ${inr(cash)}. Goods bought out of them: ${inr(spent)}.`,
        ].join('\n'),
        tables: [
          account('Cash Account', ['₹'], [['To Cash sales', cash]], [['By Purchases', spent], ['By Wages', wages], ['By Drawings', 12 * month], ['By Bank', m.banked]]),
          account('Total Debtors Account', ['₹'], [['To Balance b/d', a.debtors], ['To Credit sales (balancing figure)', credit]], [['By Bank', m.cheques], ['By Balance c/d', z.debtors]]),
          account('Total Creditors Account', ['₹'], [['To Bank', m.paid], ['To Balance c/d', z.creditors]], [['By Balance b/d', a.creditors], ['By Credit purchases (balancing figure)', onCredit]]),
        ],
      },
      {
        text: `**Trading and Profit and Loss Account of ${who} for the year ended 31 March 2026**`,
        tables: [
          account('Trading Account', ['₹'], [['To Opening stock', a.stock], [`To Purchases, ${num(onCredit)} + ${num(spent)}`, bought], [`To Gross profit c/d, ${pct}% of ${num(sales)}`, gross]], [[`By Sales, ${num(cash)} + ${num(credit)}`, sales], ['By Closing stock (balancing figure)', stock]]),
          account('Profit and Loss Account', ['₹'], [['To Wages', wages], ['To Rent', m.rent], [`To Depreciation, ${num(wornVan)} + ${num(wornOven)}`, worn], ['To Interest on the loan, six months', interest], ['To Net profit', profit]], [['By Gross profit b/d', gross]]),
        ],
      },
      {
        text: '**Bank and balance sheet**',
        tables: [
          account('Bank Account', ['₹'], [['To Balance b/d', a.bank], ['To Cash', m.banked], ['To Total Debtors', m.cheques], ['To Loan', m.loan]], [['By Total Creditors', m.paid], ['By Rent', m.rent], ['By Oven', m.oven], ['By Balance c/d', bank]]),
          twoSided('Balance sheet at 31 March 2026',
            [['Capital, 1 April 2025', opening], ['Add: Net profit', profit], ['Less: Drawings', 12 * month], ['Loan from a bank', m.loan], ['Interest due on the loan', interest], ['Creditors', z.creditors]],
            [[`Van, ${num(a.van)} − ${num(wornVan)}`, a.van - wornVan], [`Oven, ${num(m.oven)} − ${num(wornOven)}`, m.oven - wornOven], ['Stock', stock], ['Debtors', z.debtors], ['Bank', bank]]),
        ],
      },
      { text: `**Working note.** Opening capital: ${num(a.stock)} + ${num(a.debtors)} + ${num(a.van)} + ${num(a.bank)} − ${num(a.creditors)} = ${inr(opening)}.` },
    ],
    guide: [
      step(1, `Cash sales of ${inr(cash)}, from the part that was left after buying goods`),
      step(0.5, `Credit sales of ${inr(credit)}`),
      step(1, `Purchases of ${inr(bought)}, with ${inr(spent)} paid out of the takings`),
      step(1, `Closing stock of ${inr(stock)} from the rate of gross profit`),
      step(1, `Depreciation of ${inr(worn)} and interest of ${inr(interest)}, both by time`),
      step(0.5, `Net profit of ${inr(profit)}`),
      step(0.5, `Bank balance of ${inr(bank)}`),
      step(0.5, `Opening capital of ${inr(opening)}`),
      step(1, `Both sides agreeing at ${inr(total)}`),
    ],
    watch: [
      `The share is taken of all cash sales. ${share} of the money that was left would be too little.`,
      'Money spent before it was banked is still a sale. It appears once as a sale, and once as a purchase, a wage or a drawing.',
      'The unpaid interest is an expense of six months and a debt on the last day.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, z] = [(l: Bal) => read(s, B[l], 1), (l: Bal) => read(s, B[l], 2)];
  const m = (l: Move) => read(s, M[l]);
  const [wages = NaN, month = NaN] = noteFigures(s);
  const [pct = NaN, dep = NaN, rate = NaN] = notePercents(s);
  const [x, y] = SHARES[(s.conventions[0]?.split(' ')[0] ?? '') as Share];
  const cash = ((m('banked') + wages + 12 * month) * y) / (y - x);
  const bought = m('paid') + z('creditors') - a('creditors') + (cash * x) / y;
  const sales = cash + m('cheques') + z('debtors') - a('debtors');
  const stock = a('stock') + bought - sales + (sales * pct) / 100;
  const bank = a('bank') + m('banked') + m('cheques') + m('loan') - m('paid') - m('rent') - m('oven');
  const total = (a('van') * (100 - dep)) / 100 + (m('oven') * (200 - dep)) / 200 + stock + z('debtors') + bank;
  const closing = total - m('loan') - (m('loan') * rate) / 200 - z('creditors');
  const profit = closing + 12 * month - (a('stock') + a('debtors') + a('van') + a('bank') - a('creditors'));
  return agrees(s, { cash, bought, stock, profit, total });
}

export const shareUnit = unitsFor('A41')(3, 'Takings spent before they were banked', 'Cash sales, a stock that was not counted, and final accounts', { build, verify });
