/** A year of a trader who keeps no ledger. A41.d1 finds the sales, the purchases and the profit, and A41.d4 the capital, the bank balance and the balance sheet. */
import type { Table } from '@/content/types';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, noteFigures, notePercents, pickPerson, read, twoSided } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const B = { stock: 'Stock', debtors: 'Due from customers', furniture: 'Furniture', bank: 'Bank', creditors: 'Due to suppliers', owing: 'Salaries unpaid' } as const;
const M = { cash: 'Cash sales, banked daily', got: 'Received from customers', paid: 'Paid to suppliers', salaries: 'Salaries paid', rent: 'Rent and electricity paid', chairs: 'New furniture, 1 October 2025', drawn: 'Drawn for the household' } as const;
type Bal = keyof typeof B;
type Move = keyof typeof M;

function drawYear(rng: Rng) {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const dep = rng.pick([10, 20]);
  const a: Record<Bal, number> = { stock: k(40_000, 90_000), debtors: k(30_000, 70_000), furniture: k(40_000, 90_000, 2000), bank: k(10_000, 30_000), creditors: k(24_000, 60_000), owing: k(2000, 7000) };
  const z = { stock: k(40_000, 1_00_000), debtors: k(30_000, 80_000), creditors: k(24_000, 60_000), owing: k(2000, 7000) };
  const m: Record<Move, number> = { cash: k(80_000, 1_60_000, 1000), got: k(2_20_000, 3_60_000, 1000), paid: 0, salaries: k(36_000, 60_000), rent: k(14_000, 30_000), chairs: k(10_000, 30_000, 2000), drawn: k(36_000, 72_000) };
  const [allowed, bad, back, earned, home] = [k(2000, 7000), k(1000, 5000), k(2000, 8000), k(1500, 6000), k(2000, 8000)];

  const credit = m.got + allowed + bad + back + z.debtors - a.debtors;
  const sales = m.cash + credit - back;
  // The payments are set so that the shop earns a likely rate of gross profit.
  const cost = (sales * rng.int(62, 76)) / 100;
  m.paid = Math.round((cost + home + z.stock - a.stock - earned - z.creditors + a.creditors) / 1000) * 1000;
  const bought = m.paid + earned + z.creditors - a.creditors;
  const gross = sales + z.stock - a.stock - (bought - home);
  const [wornOld, wornNew] = [(a.furniture * dep) / 100, (m.chairs * dep) / 200];
  const worn = wornOld + wornNew;
  const salaries = m.salaries + z.owing - a.owing;
  const profit = gross + earned - salaries - m.rent - allowed - bad - worn;
  const received = m.cash + m.got;
  const bank = a.bank + received - m.paid - m.salaries - m.rent - m.chairs - m.drawn;
  const opening = a.stock + a.debtors + a.furniture + a.bank - a.creditors - a.owing;
  const total = opening + profit - m.drawn - home + z.creditors + z.owing;
  const share = (gross * 100) / sales;
  if (!clean(wornOld, wornNew) || profit < 30_000 || bank < 6000 || share < 20 || share > 42 || z.owing === a.owing || credit === bought) return null;
  return { a, z, m, dep, allowed, bad, back, earned, home, credit, bought, sales, gross, wornOld, wornNew, worn, salaries, profit, bank, opening, total, who: pickPerson(rng) };
}

type Year = NonNullable<ReturnType<typeof drawYear>>;
const balancesOf = ({ a, z }: Year, keys: readonly Bal[]): Table => ({
  caption: 'Balances (₹)',
  head: ['Particulars', '1 April 2025', '31 March 2026'],
  rows: keys.map((x) => [B[x], num(a[x]), x in z ? num(z[x as keyof typeof z]) : 'To be found']),
});
const bankBook = ({ m }: Year) => listOf('Bank book of the year', (Object.keys(M) as Move[]).map((x) => [M[x], m[x]]), ['₹']);

// ---------------------------------------------------------------- d1: sales, purchases and profit

function build(rng: Rng): DeskSheet | null {
  const y = drawYear(rng);
  if (!y) return null;
  const { a, z, m, dep, allowed, bad, back, earned, home, credit, bought, sales, gross, wornOld, wornNew, worn, salaries, profit, who } = y;

  return {
    prompt: {
      text: `${who} keeps lists of customers and suppliers and a bank book, but no ledger. Find the credit sales and the credit purchases of the year ended 31 March 2026. Then prepare the Trading Account and the Profit and Loss Account of the year.`,
      tables: [balancesOf(y, ['stock', 'debtors', 'furniture', 'creditors', 'owing']), bankBook(y)],
    },
    conventions: [
      `Customers were allowed discount of ${inr(allowed)}, sent back goods charged at ${inr(back)}, and debts of ${inr(bad)} were written off.`,
      `Suppliers allowed discount of ${inr(earned)}. All purchases are on credit.`,
      `Goods costing ${inr(home)} were taken home.`,
      `Furniture is depreciated by ${dep}% a year. New furniture is counted from the day it was bought.`,
    ],
    checkpoints: [
      check('credit', 'Credit sales, before returns', credit, 'The balancing figure of the Total Debtors Account. Four things settled debts, and the money is only one of them.'),
      check('bought', 'Credit purchases', bought, 'The balancing figure of the Total Creditors Account.'),
      check('gross', 'Gross profit', gross, 'Net sales of both kinds and the closing stock, less the opening stock and the purchases without the goods taken home.', (o) => m.cash + (o.credit ?? 0) - back + z.stock - a.stock - (o.bought ?? 0) + home),
      check('worn', 'Depreciation of furniture', worn, 'Twelve months for the old furniture, and six for the new.'),
      check('profit', 'Net profit', profit, 'Gross profit and the discount received, less salaries of this year, rent, discount allowed, bad debts and depreciation.', (o) => (o.gross ?? 0) + earned - salaries - m.rent - allowed - bad - (o.worn ?? 0)),
    ],
    answer: [
      {
        text: '**Finding the missing figures**',
        tables: [
          account('Total Debtors Account', ['₹'], [['To Balance b/d', a.debtors], ['To Credit sales (balancing figure)', credit]], [['By Bank', m.got], ['By Discount allowed', allowed], ['By Returns inwards', back], ['By Bad debts', bad], ['By Balance c/d', z.debtors]]),
          account('Total Creditors Account', ['₹'], [['To Bank', m.paid], ['To Discount received', earned], ['To Balance c/d', z.creditors]], [['By Balance b/d', a.creditors], ['By Credit purchases (balancing figure)', bought]]),
        ],
      },
      {
        text: `**Trading and Profit and Loss Account of ${who} for the year ended 31 March 2026**`,
        tables: [
          account('Trading Account', ['₹'], [['To Opening stock', a.stock], [`To Purchases, ${num(bought)} − ${num(home)}`, bought - home], ['To Gross profit c/d', gross]], [[`By Sales, ${num(m.cash)} + ${num(credit)} − ${num(back)}`, sales], ['By Closing stock', z.stock]]),
          account('Profit and Loss Account', ['₹'],
            [[`To Salaries, ${num(m.salaries)} + ${num(z.owing)} − ${num(a.owing)}`, salaries], ['To Rent and electricity', m.rent], ['To Discount allowed', allowed], ['To Bad debts', bad], [`To Depreciation, ${num(wornOld)} + ${num(wornNew)}`, worn], ['To Net profit', profit]],
            [['By Gross profit b/d', gross], ['By Discount received', earned]]),
        ],
      },
    ],
    guide: [
      step(1, `Credit sales of ${inr(credit)} from the Total Debtors Account`),
      step(1, `Credit purchases of ${inr(bought)} from the Total Creditors Account`),
      step(0.5, 'Returns deducted from the sales'),
      step(0.5, 'Goods taken home deducted from purchases'),
      step(1, `Gross profit of ${inr(gross)}`),
      step(0.5, `Salaries of this year, ${inr(salaries)}`),
      step(1, 'Both kinds of discount and the bad debts entered a second time, in the Profit and Loss Account'),
      step(0.5, `Depreciation of ${inr(worn)}`),
      step(1, `Net profit of ${inr(profit)}`),
    ],
    watch: [
      'Discount, returns and bad debts stand twice in the answer: in a total account, and in the final accounts.',
      'The new furniture is used for six months only.',
      'Salaries unpaid at the start were paid this year, but belong to last year.',
      'Money drawn for the household is no expense. It belongs to the balance sheet, like the goods taken home.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, z] = [(x: Bal) => read(s, B[x], 1), (x: Bal) => read(s, B[x], 2)];
  const m = (x: Move) => read(s, M[x]);
  const [allowed = NaN, back = NaN, bad = NaN, earned = NaN, home = NaN] = noteFigures(s);
  const [dep = NaN] = notePercents(s);
  const credit = z('debtors') - a('debtors') + m('got') + allowed + back + bad;
  const bought = z('creditors') - a('creditors') + m('paid') + earned;
  const gross = m('cash') + credit - back - (a('stock') + bought - home - z('stock'));
  const worn = ((2 * a('furniture') + m('chairs')) * dep) / 200;
  // The profit by the other road: what every balance gained, with the money and goods drawn added back.
  const money = m('cash') + m('got') - m('paid') - m('salaries') - m('rent') - m('chairs') - m('drawn');
  const grown = money + (m('chairs') - worn) + (z('stock') - a('stock')) + (z('debtors') - a('debtors')) - (z('creditors') - a('creditors')) - (z('owing') - a('owing'));
  return agrees(s, { credit, bought, gross, worn, profit: grown + m('drawn') + home });
}

const unitOf = unitsFor('A41');
export const totalsUnit = unitOf(1, 'Sales, purchases and profit from the total accounts', 'Total Debtors, Total Creditors, a Trading Account and a Profit and Loss Account', { build, verify });

// ---------------------------------------------------------------- d4: capital, bank and balance sheet

function buildSheet(rng: Rng): DeskSheet | null {
  const y = drawYear(rng);
  if (!y) return null;
  const { a, z, m, dep, home, wornOld, wornNew, worn, profit, bank, opening, total, who } = y;
  const closing = opening + profit - m.drawn - home;

  return {
    prompt: {
      text: `${who} keeps no ledger. The Profit and Loss Account for the year ended 31 March 2026 has been worked out from the lists and the bank book below, and shows a net profit of ${inr(profit)}. Find the capital on 1 April 2025, write up the Bank Account, and prepare the balance sheet at 31 March 2026.`,
      tables: [balancesOf(y, Object.keys(B) as Bal[]), bankBook(y)],
    },
    conventions: [
      `Goods costing ${inr(home)} were taken home. They have been deducted from purchases, and nothing else has been done.`,
      `Depreciation of furniture at ${dep}% a year has been charged to profit. New furniture is counted from the day it was bought.`,
      'Discounts, returns, bad debts and unpaid salaries have been dealt with in finding the profit.',
    ],
    checkpoints: [
      check('opening', 'Capital on 1 April 2025', opening, 'All assets of the first day, the bank included, less two debts of that day.'),
      check('bank', 'Bank balance on 31 March 2026', bank, 'The opening balance, the two receipts and the five payments.'),
      check('furniture', 'Furniture in the balance sheet', a.furniture + m.chairs - worn, 'Old and new furniture, less a full year on the old and six months on the new.'),
      check('closing', 'Capital on 31 March 2026', closing, 'Your opening capital and the net profit, less both kinds of drawings.', (o) => (o.opening ?? 0) + profit - m.drawn - home),
      check('total', 'Total of the balance sheet', total, 'Your closing capital and the two debts of the last day. The assets must agree.', (o) => (o.closing ?? 0) + z.creditors + z.owing),
    ],
    answer: [
      {
        text: '**Capital on 1 April 2025**',
        tables: [twoSided('Statement of affairs on 1 April 2025', [[B.creditors, a.creditors], [B.owing, a.owing], ['Capital (balancing figure)', opening]], (['stock', 'debtors', 'furniture', 'bank'] as const).map((x) => [B[x], a[x]] as const), ['Liabilities', 'Assets'])],
      },
      {
        text: '**Bank**',
        tables: [account('Bank Account', ['₹'], [['To Balance b/d', a.bank], ['To Cash sales', m.cash], ['To Total Debtors', m.got]], [['By Total Creditors', m.paid], ['By Salaries', m.salaries], ['By Rent and electricity', m.rent], ['By Furniture', m.chairs], ['By Drawings', m.drawn], ['By Balance c/d', bank]])],
      },
      {
        text: '**Balance sheet**',
        tables: [
          twoSided('Balance sheet at 31 March 2026',
            [['Capital, 1 April 2025', opening], ['Add: Net profit', profit], [`Less: Drawings, ${num(m.drawn)} + ${num(home)}`, m.drawn + home], ['Creditors', z.creditors], ['Outstanding salaries', z.owing]],
            [[`Furniture, ${num(a.furniture)} + ${num(m.chairs)} − ${num(worn)}`, a.furniture + m.chairs - worn], ['Stock', z.stock], ['Debtors', z.debtors], ['Bank', bank]]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Depreciation: ${inr(a.furniture)} × ${dep}% = ${inr(wornOld)}, and ${inr(m.chairs)} × ${dep}% × 6/12 = ${inr(wornNew)}, together ${inr(worn)}.`,
          `2. Capital on 31 March 2026: ${num(opening)} + ${num(profit)} − ${num(m.drawn)} − ${num(home)} = ${inr(closing)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Opening capital of ${inr(opening)} from a statement of affairs`),
      step(0.5, 'Salaries unpaid on 1 April counted among the debts of that day'),
      step(1, `Bank balance of ${inr(bank)}`),
      step(0.5, 'New furniture and drawings entered among the payments of the bank'),
      step(1, `Furniture of ${inr(a.furniture + m.chairs - worn)}, with the new furniture depreciated for six months`),
      step(1, 'Money and goods both deducted from the capital as drawings'),
      step(0.5, `Closing capital of ${inr(closing)}`),
      step(0.5, 'Creditors and unpaid salaries of the last day shown as liabilities'),
      step(1, `Both sides agreeing at ${inr(total)}`),
    ],
    watch: [
      'The goods taken home are the second half of an entry. If they are not deducted from the capital, the liabilities side is too large by their cost.',
      'New furniture was paid out of the bank, but is no expense. Only its depreciation reached the profit.',
      'Do not make the bank balance fit the balance sheet. Found on its own, it proves the work.',
    ],
  };
}

function verifySheet(s: DeskSheet): boolean {
  const [a, z] = [(x: Bal) => read(s, B[x], 1), (x: Bal) => read(s, B[x], 2)];
  const m = (x: Move) => read(s, M[x]);
  const home = noteFigures(s)[0] ?? NaN;
  const dep = notePercents(s)[0] ?? NaN;
  const profit = Number((/net profit of ₹ ([\d,]*\d)/.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const opening = a('stock') + a('debtors') + a('furniture') + a('bank') - a('creditors') - a('owing');
  const bank = a('bank') + m('cash') + m('got') - m('paid') - m('salaries') - m('rent') - m('chairs') - m('drawn');
  const furniture = (a('furniture') * (100 - dep)) / 100 + (m('chairs') * (200 - dep)) / 200;
  const total = furniture + z('stock') + z('debtors') + bank;
  // The capital from the assets, which must be the one that the profit and the drawings give.
  const closing = total - z('creditors') - z('owing');
  return closing === opening + profit - m('drawn') - home && agrees(s, { opening, bank, furniture, closing, total });
}

export const sheetUnit = unitOf(4, 'Capital, bank and balance sheet from incomplete records', 'A statement of affairs, a Bank Account and a balance sheet', { build: buildSheet, verify: verifySheet });
