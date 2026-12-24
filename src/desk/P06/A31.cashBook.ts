/** A31.d3: a cash book with discount, cash and bank columns for a month, with contra entries and a cheque returned unpaid. */
import type { Rng } from '@/generators/rng';
import type { Table } from '@/content/types';
import type { DeskSheet } from '../types';
import { line, listed, money, pickPeople, pickTrader } from './A29.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

type Row = readonly [string, number | null, number | null, number | null];
function side(caption: string, rows: readonly Row[], closing: readonly Row[]): Table {
  const total = (k: 1 | 2 | 3) => [...rows, ...closing].reduce((s, r) => s + (r[k] ?? 0), 0);
  const cells = (r: Row) => [r[0], ...r.slice(1).map((x) => (x === null ? '' : num(x as number)))];
  return { caption, head: ['Date and particulars', 'Discount ₹', 'Cash ₹', 'Bank ₹'], rows: [...rows.map(cells), ...closing.map(cells), ['**Total**', ...([1, 2, 3] as const).map((k) => `**${num(total(k))}**`)]] };
}

function build(rng: Rng): DeskSheet | null {
  const [customer, supplier, other] = pickPeople(rng, 3) as [string, string, string];
  const [cash0, bank0] = [rng.step(6000, 16_000, 500), rng.step(24_000, 60_000, 500)];
  const sales = rng.step(24_000, 60_000, 500);
  const [due, disc] = [rng.step(10_000, 24_000, 500), rng.step(200, 800, 50)];
  const cheque = due - disc;
  const [owed, got] = [rng.step(12_000, 30_000, 500), rng.step(250, 900, 50)];
  const [wages, drawn, later] = [rng.step(6000, 15_000, 500), rng.step(3000, 9000, 500), rng.step(7000, 20_000, 100)];
  const charge = rng.step(100, 400, 50);
  const cash1 = rng.step(4000, 10_000, 500);
  const deposit = cash0 + sales + drawn - wages - cash1;
  if (deposit < 10_000 || disc === got) return null;
  const bankBefore = bank0 + cheque + deposit + later;
  const bankPaid = owed - got + drawn + cheque + charge;
  const bank1 = bankBefore - bankPaid;
  if (!clean(bank1) || bank1 < 12_000 || new Set([cheque, due, deposit, bank1, cash1, later]).size < 6) return null;
  const firm = pickTrader(rng);
  return {
    prompt: {
      text: `Enter the transactions of March 2026 in a cash book of ${firm} with columns for discount, cash and bank. Balance it on 31 March. Then state how the discount columns are posted, and what ${customer} owes at the end of the month.`,
      tables: [
        listed(['Date', 'Transaction'], [
          ['1 March', `Cash in hand ${inr(cash0)}; balance at the bank ${inr(bank0)}.`],
          ['4 March', `Cash sales of ${inr(sales)}.`],
          ['6 March', `${customer}, who owed ${inr(due)}, sent a cheque of ${inr(cheque)} in full settlement. It was paid into the bank the same day.`],
          ['9 March', `Paid ${supplier}, who was owed ${inr(owed)}, by a cheque of ${inr(owed - got)} in full settlement.`],
          ['14 March', `Paid cash of ${inr(deposit)} into the bank.`],
          ['18 March', `The cheque of ${customer} was returned unpaid. The bank charged ${inr(charge)} for this.`],
          ['22 March', `Drew ${inr(drawn)} from the bank for the office.`],
          ['27 March', `A cheque of ${inr(later)} came from ${other}. It was paid into the bank on 30 March.`],
          ['31 March', `Paid wages of ${inr(wages)} in cash.`],
        ]),
      ],
    },
    conventions: [`The charge of the bank is borne by the firm. A cheque is entered in the bank column on the day it is paid in. ${customer} and ${other} are customers.`],
    checkpoints: [
      money('cash', 'Cash in hand on 31 March', cash1, 'Two of the entries move money between cash and bank.'),
      money('returned', 'Amount entered when the cheque came back, without the charge', cheque, 'The bank takes back what it had credited.'),
      money('bank', 'Bank balance on 31 March', bank1, 'The returned cheque is entered once on each side.'),
      money('due', `Amount owed by ${customer} at the end`, due, 'The settlement has failed, and the discount with it.', (o) => (o.returned ?? 0) + disc),
      money('funds', 'Cash and bank together on 31 March', cash1 + bank1, 'Add the two balances.', (o) => (o.cash ?? 0) + (o.bank ?? 0)),
    ],
    answer: [
      {
        text: `**1. Cash book of ${firm}, March 2026** (C marks a contra entry)`,
        tables: [
          side('Debit side: receipts', [
            ['1 March To Balance b/d', null, cash0, bank0],
            ['4 March To Sales A/c', null, sales, null],
            [`6 March To ${customer} A/c`, disc, null, cheque],
            ['14 March To Cash A/c (C)', null, null, deposit],
            ['22 March To Bank A/c (C)', null, drawn, null],
            [`30 March To ${other} A/c`, null, null, later],
          ], []),
          side('Credit side: payments', [
            [`9 March By ${supplier} A/c`, got, null, owed - got],
            ['14 March By Bank A/c (C)', null, deposit, null],
            [`18 March By ${customer} A/c (cheque returned)`, null, null, cheque],
            ['18 March By Bank Charges A/c', null, null, charge],
            ['22 March By Cash A/c (C)', null, null, drawn],
            ['31 March By Wages A/c', null, wages, null],
          ], [['31 March By Balance c/d', null, cash1, bank1]]),
        ],
      },
      {
        text: [
          '**2. Posting and balances**',
          `- The discount column of the debit side, ${inr(disc)}, is debited to Discount Allowed. The column of the credit side, ${inr(got)}, is credited to Discount Received. The two are not set against each other.`,
          `- The discount of ${inr(disc)} is cancelled through the journal: ${customer} Dr. To Discount Allowed. It was allowed for a payment that failed.`,
          `- ${customer} owes ${inr(cheque)} + ${inr(disc)} = ${inr(due)} again.`,
          `- Cash and bank together: ${inr(cash1)} + ${inr(bank1)} = ${inr(cash1 + bank1)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Opening balances and receipts in the correct columns'),
      step(1, 'Both contra entries on both sides, marked C'),
      step(1, `Returned cheque of ${inr(cheque)} and the charge of ${inr(charge)} on the credit side of the bank column`),
      step(1, `Cheque of ${other} entered on 30 March`),
      step(1, `Cash balance of ${inr(cash1)} and bank balance of ${inr(bank1)}`),
      step(1, 'Discount columns totalled and posted to two accounts'),
      step(1, `Discount cancelled, so that ${customer} owes ${inr(due)}`),
    ],
    watch: [
      'Do not balance the discount columns.',
      'Enter the returned cheque as a payment. Do not strike out the receipt.',
      `The journal cancels the discount of ${customer}, as no money moves.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [cash0, bank0] = line(s, '1 March') as [number, number];
  const [due, cheque] = line(s, '6 March') as [number, number];
  const one = (d: string) => line(s, d)[0] as number;
  const cash = cash0 + one('4 March') + one('22 March') - one('14 March') - one('31 March');
  // The cheque that came back leaves the bank as it was, but for the charge.
  const bank = bank0 + one('14 March') + one('27 March') - (line(s, '9 March')[1] as number) - one('18 March') - one('22 March');
  return agrees(s, { cash, returned: cheque, bank, due, funds: cash + bank });
}

export const cashBookUnit = unitsFor('A31')(3, 'Cash book with three columns', 'Discount, cash and bank columns for a month, with a cheque returned unpaid', { build, verify });
