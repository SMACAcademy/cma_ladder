/** A30.d2: from the opening entry through journal and ledger to the trial balance of one month. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, line, listed, money, pickPeople, pickTrader } from './A29.kit';
import { account, agrees, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [customer, supplier] = pickPeople(rng, 2) as [string, string];
  const [bank0, stock, desk, due0, owe0] = [rng.step(20_000, 50_000, 500), rng.step(30_000, 70_000, 1000), rng.step(25_000, 60_000, 1000), rng.step(8000, 20_000, 500), rng.step(9000, 22_000, 500)];
  const [sold, bought, cashSales, wages, own] = [rng.step(20_000, 45_000, 500), rng.step(18_000, 40_000, 500), rng.step(15_000, 35_000, 500), rng.step(6000, 14_000, 500), rng.step(3000, 9000, 500)];
  const [got, given, paid, taken] = [rng.step(12_000, 26_000, 500), rng.step(200, 700, 50), rng.step(12_000, 26_000, 500), rng.step(200, 700, 50)];
  const capital = bank0 + stock + desk + due0 - owe0;
  const bank = bank0 + got + cashSales - paid - wages - own;
  const [due, owe] = [due0 + sold - got - given, owe0 + bought - paid - taken];
  const debits = bank + stock + desk + due + bought + given + wages + own;
  if (debits !== owe + capital + sold + cashSales + taken || Math.min(due, owe, bank) < 5000 || given === taken || new Set([capital, bank, due, owe, debits]).size < 5) return null;
  const firm = pickTrader(rng);
  return {
    prompt: {
      text: `On 1 March 2026 ${firm} opens a new ledger. The transactions of March are listed below, and all money passes through the bank.\n\nPass the opening entry and the journal entries of March. Prepare the Bank Account and the accounts of ${customer} and ${supplier}. Draw up the trial balance on 31 March 2026 by the balance method.`,
      tables: [
        listed(['Opening balance', 'Amount'], [['Cash at bank', inr(bank0)], ['Stock', inr(stock)], ['Furniture', inr(desk)], [`Due from ${customer}`, inr(due0)], [`Owed to ${supplier}`, inr(owe0)]]),
        listed(['Date', 'Transaction'], [
          ['4 March', `Sold goods on credit to ${customer} for ${inr(sold)}.`],
          ['7 March', `Bought goods on credit from ${supplier} for ${inr(bought)}.`],
          ['12 March', `Received ${inr(got)} from ${customer} and allowed a discount of ${inr(given)}.`],
          ['18 March', `Paid ${inr(paid)} to ${supplier} and received a discount of ${inr(taken)}.`],
          ['24 March', `Sold goods for ${inr(cashSales)}. The money was banked the same day.`],
          ['28 March', `Paid wages of ${inr(wages)}.`],
          ['30 March', `The owner withdrew ${inr(own)} for private use.`],
        ]),
      ],
    },
    conventions: ['The stock on 31 March is not needed for this question.'],
    checkpoints: [
      money('capital', 'Capital in the opening entry', capital, 'Assets less debts on 1 March.'),
      money('bank', 'Balance of the Bank Account on 31 March', bank, 'Two receipts and three payments follow the opening balance.'),
      money('due', `Balance due from ${customer}`, due, 'The discount reduces the debt like a payment.'),
      money('owe', `Balance owed to ${supplier}`, owe, 'The same pattern, on the other side.'),
      money('claims', 'Credit balances of the trial balance, without Sales', capital + owe + taken, 'Capital, the supplier and one small income.', (o) => (o.capital ?? 0) + (o.owe ?? 0) + taken),
      money('total', 'Total of the trial balance', debits, 'Eight debit balances, and four credit balances.', (o) => (o.bank ?? 0) + (o.due ?? 0) + stock + desk + bought + given + wages + own),
    ],
    answer: [
      {
        text: '**1. Journal**',
        tables: [
          journal(`Journal of ${firm}, March 2026`, [
            { on: '1 March', dr: [['Bank', bank0], ['Stock', stock], ['Furniture', desk], [customer, due0]], cr: [[supplier, owe0], ['Capital', capital]], being: 'balances brought into the new books' },
            { on: '4 March', dr: [[customer, sold]], cr: [['Sales', sold]], being: 'goods sold on credit' },
            { on: '7 March', dr: [['Purchases', bought]], cr: [[supplier, bought]], being: 'goods bought on credit' },
            { on: '12 March', dr: [['Bank', got], ['Discount Allowed', given]], cr: [[customer, got + given]], being: 'money received and discount allowed' },
            { on: '18 March', dr: [[supplier, paid + taken]], cr: [['Bank', paid], ['Discount Received', taken]], being: 'payment made and discount received' },
            { on: '24 March', dr: [['Bank', cashSales]], cr: [['Sales', cashSales]], being: 'goods sold for cash and money banked' },
            { on: '28 March', dr: [['Wages', wages]], cr: [['Bank', wages]], being: 'wages paid' },
            { on: '30 March', dr: [['Drawings', own]], cr: [['Bank', own]], being: 'money withdrawn for private use' },
          ]),
        ],
      },
      {
        text: `**2. Ledger**\n\nOn 1 April the balances are brought down on the other side: Bank ${inr(bank)} and ${customer} ${inr(due)} as debits, ${supplier} ${inr(owe)} as a credit.`,
        tables: [
          account('Bank Account', ['₹'], [['1 March To Balance b/d', bank0], [`12 March To ${customer} A/c`, got], ['24 March To Sales A/c', cashSales]], [[`18 March By ${supplier} A/c`, paid], ['28 March By Wages A/c', wages], ['30 March By Drawings A/c', own], ['31 March By Balance c/d', bank]]),
          account(`${customer} Account`, ['₹'], [['1 March To Balance b/d', due0], ['4 March To Sales A/c', sold]], [['12 March By Bank A/c', got], ['12 March By Discount Allowed A/c', given], ['31 March By Balance c/d', due]]),
          account(`${supplier} Account`, ['₹'], [['18 March To Bank A/c', paid], ['18 March To Discount Received A/c', taken], ['31 March To Balance c/d', owe]], [['1 March By Balance b/d', owe0], ['7 March By Purchases A/c', bought]]),
        ],
      },
      {
        text: `**3. Trial balance**\n\nCheck of the credit side: ${inr(capital)} + ${inr(owe)} + ${inr(taken)} = ${inr(capital + owe + taken)}. Sales of ${inr(sold + cashSales)} bring it to ${inr(debits)}.`,
        tables: [
          {
            caption: `Trial balance of ${firm} on 31 March 2026`,
            head: ['Account', 'Dr. ₹', 'Cr. ₹'],
            rows: [
              ...([['Bank', bank], ['Stock, 1 March', stock], ['Furniture', desk], [customer, due], ['Purchases', bought], ['Discount Allowed', given], ['Wages', wages], ['Drawings', own]] as const).map(([l, x]) => [l, num(x), '']),
              ...([[supplier, owe], ['Capital', capital], ['Sales', sold + cashSales], ['Discount Received', taken]] as const).map(([l, x]) => [l, '', num(x)]),
              ['**Total**', `**${num(debits)}**`, `**${num(debits)}**`],
            ],
          },
        ],
      },
    ],
    guide: [
      step(1, `Opening entry with a capital of ${inr(capital)}`),
      step(1, 'Entries for the credit sale, the credit purchase and the cash sale'),
      step(1, `Compound entries for the receipt of ${inr(got)} and the payment of ${inr(paid)}, with the discounts`),
      step(1, 'Entries for wages and drawings, and a narration for each entry'),
      step(1, `Bank Account with a balance of ${inr(bank)}`),
      step(1, `Personal accounts with balances of ${inr(due)} and ${inr(owe)}`),
      step(1, `Trial balance with a total of ${inr(debits)}`),
    ],
    watch: ['The opening entry comes first. Its last line is the capital.', 'Use one compound entry for a payment with a discount.', 'The two discounts have separate accounts and stand in different columns.'],
  };
}

function verify(s: DeskSheet): boolean {
  const all = (d: string) => line(s, d) as [number, number];
  const open = (l: string) => (s.prompt.tables?.[0]?.rows ?? []).filter((r) => (r[0] ?? '').startsWith(l)).map((r) => Number((r[1] ?? '').replace(/[^\d]/g, '')))[0] as number;
  const [bank0, stock, desk, due0, owe0] = ['Cash at bank', 'Stock', 'Furniture', 'Due from', 'Owed to'].map(open) as [number, number, number, number, number];
  const capital = bank0 + stock + desk + due0 - owe0;
  const [due, owe] = [due0 + all('4 March')[0] - all('12 March')[0] - all('12 March')[1], owe0 + all('7 March')[0] - all('18 March')[0] - all('18 March')[1]];
  const bank = bank0 + all('12 March')[0] - all('18 March')[0] + all('24 March')[0] - all('28 March')[0] - all('30 March')[0];
  // The total from the credit side.
  const total = capital + owe + all('4 March')[0] + all('24 March')[0] + all('18 March')[1];
  return !Number.isNaN(grab(s, /for ₹ ([\d,]+)/)) && agrees(s, { capital, bank, due, owe, claims: total - all('4 March')[0] - all('24 March')[0], total });
}

export const monthUnit = unitsFor('A30')(2, 'From the opening entry to the trial balance', 'Journal, three ledger accounts and the trial balance of a month', { build, verify });
