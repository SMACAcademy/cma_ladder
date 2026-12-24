/** A35.d1 and A35.d3: one bill that is dishonoured, renewed and retired, and the bills of a whole year in three accounts. */
import { addDays, addMonths, day, dueDate, forMonths, renewedBill } from '@/engine/accounting/bills';
import { long } from '@/generators/A/A35.figures';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { journal, journalGap, ledger, money, pickPair, rowsOf, whole, wordsOf } from './A36.kit';
import { agrees, figure, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('A35');

// ---------------------------------------------------------------- d1: dishonour, renewal, retirement

const L = {
  goods: 'Goods sold on credit', bill: 'Bill accepted by the customer on the day of sale', noting: 'Noting charges paid by the bank on dishonour', cash: 'Paid by the customer on the day of dishonour',
} as const;

function buildRenewal(rng: Rng): DeskSheet | null {
  const { F, A } = pickPair(rng);
  const start = day(2025, rng.int(4, 6), rng.int(2, 24));
  const [m1, m2] = [rng.pick([2, 3]), rng.pick([3, 4])];
  const early = rng.pick([1, 2]);
  const [bankRate, rate, off] = [rng.pick([8, 9, 10, 12]), rng.pick([10, 12, 15]), rng.pick([6, 8])];
  const v = { goods: rng.step(60_000, 1_20_000, 4000), bill: 0, noting: rng.step(100, 400, 50), cash: 0 };
  v.bill = v.goods - rng.step(4000, 16_000, 4000);
  const rest = rng.step(20_000, 60_000, 4000);
  v.cash = v.bill + v.noting - rest;
  const discount = forMonths(v.bill, bankRate, m1);
  const fresh = renewedBill(v.bill + v.noting, v.cash, rate, m2);
  const interest = fresh - rest;
  const rebate = forMonths(fresh, off, early);
  const due1 = dueDate(start, { months: m1 });
  const paidOn = addMonths(due1, m2 - early);
  const isBad = (d: Date) => d.getUTCDay() === 0 || ['8-15', '10-2', '1-26'].includes(`${d.getUTCMonth() + 1}-${d.getUTCDate()}`);
  if (!whole(discount, interest, rebate) || rebate < 100 || v.cash < 8000 || [start, addDays(addMonths(start, m1), 3), paidOn].some(isBad)) return null;
  const left = v.goods - v.bill;

  return {
    prompt: {
      text: `On ${long(start)} ${F} sold goods to ${A} and drew a bill at ${m1} months, which ${A} accepted. On the same day ${F} discounted it with the bank at ${bankRate}% a year. ${A} did not meet the bill. On the day of dishonour ${A} paid a part in cash and accepted a new bill at ${m2} months for the rest, with interest at ${rate}% a year included. ${early === 1 ? 'One month' : 'Two months'} before the end of the ${m2} months ${A} retired the new bill under a rebate of ${off}% a year. Prepare in the books of ${F}:\n(a) the journal entries with dates, from the bill of ${long(start)} to the retirement, and\n(b) the account of ${A}.`,
      tables: [{ head: ['Particulars', '₹'], rows: rowsOf(L, v) }],
    },
    conventions: [
      'Discount, interest and rebate are worked by months, without days of grace. Days of grace count for the due date.',
      `The sale is already entered. ${A} is debited with the noting charges, and interest runs on all that is owed on the bill after the cash payment.`,
      'The part of the sale for which no bill was drawn is still unpaid at the end.',
    ],
    checkpoints: [
      money('discount', 'Discount charged by the bank on the first bill', discount, 'Amount of the bill × rate × months ÷ 12.'),
      money('interest', 'Interest included in the new bill', interest, 'First bill with noting charges, less the cash, for the time of the new bill.'),
      money('fresh', 'Amount of the new bill', fresh, 'The rest of the debt on the bill, with interest.', (o) => rest + (o.interest ?? 0)),
      money('rebate', 'Rebate on retirement', rebate, 'It is worked on the new bill, for the months by which it is paid early.', (o) => forMonths(o.fresh ?? 0, off, early)),
      money('got', 'Money received when the new bill is retired', fresh - rebate, 'New bill less rebate.', (o) => (o.fresh ?? 0) - (o.rebate ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Due date of the first bill: ${long(start)} + ${m1} months + 3 days = ${long(due1)}.`,
          `2. Discount: ${inr(v.bill)} × ${bankRate}% × ${m1} ÷ 12 = ${inr(discount)}.`,
          `3. Rest of the debt on the bill: ${inr(v.bill)} + ${inr(v.noting)} − ${inr(v.cash)} = ${inr(rest)}.`,
          `4. Interest: ${inr(rest)} × ${rate}% × ${m2} ÷ 12 = ${inr(interest)}. New bill: ${inr(fresh)}.`,
          `5. Rebate: ${inr(fresh)} × ${off}% × ${early} ÷ 12 = ${inr(rebate)}. Received: ${inr(fresh - rebate)}.`,
        ].join('\n'),
      },
      {
        text: '**(a)**',
        tables: [
          journal(`Journal of ${F}`, [
            { date: long(start), dr: [['Bills Receivable', v.bill]], cr: [[A, v.bill]], why: `Bill at ${m1} months accepted by ${A}` },
            { date: long(start), dr: [['Bank', v.bill - discount], ['Discount on Bills', discount]], cr: [['Bills Receivable', v.bill]], why: 'Bill discounted with the bank' },
            { date: long(due1), dr: [[A, v.bill + v.noting]], cr: [['Bank', v.bill + v.noting]], why: 'Bill dishonoured; the bank takes back its amount and the noting charges' },
            { date: long(due1), dr: [[A, interest]], cr: [['Interest', interest]], why: 'Interest for the longer time' },
            { date: long(due1), dr: [['Cash', v.cash], ['Bills Receivable', fresh]], cr: [[A, v.cash + fresh]], why: 'Part payment, and a new bill for the rest with interest' },
            { date: long(paidOn), dr: [['Bank', fresh - rebate], ['Rebate on Bills', rebate]], cr: [['Bills Receivable', fresh]], why: 'New bill retired before its due date' },
          ]),
        ],
      },
      {
        text: '**(b)**',
        tables: [ledger(`${A}’s Account`, [['To Sales A/c', v.goods], ['To Bank A/c (bill and noting charges)', v.bill + v.noting], ['To Interest A/c', interest]], [['By Bills Receivable A/c (first bill)', v.bill], ['By Cash A/c', v.cash], ['By Bills Receivable A/c (new bill)', fresh], ['By Balance c/d', left]])],
      },
      { text: `${A} still owes ${inr(left)} for the part of the sale that no bill covered. The rebate does not appear in the account of ${A}.` },
    ],
    guide: [
      step(0.5, 'First bill received and credited to the customer'),
      step(1, `Bill discounted, with discount of ${inr(discount)}`),
      step(1, 'Dishonour: Bank credited with the bill and the noting charges'),
      step(1, `Interest of ${inr(interest)} on the rest of the debt`),
      step(1, `Cash and a new bill of ${inr(fresh)}`),
      step(1, `Retirement: ${inr(fresh - rebate)} received and a rebate of ${inr(rebate)}`),
      step(0.5, 'Correct due date and narrations'),
      step(1, `Account of ${A}, with a balance of ${inr(left)}`),
    ],
    watch: [
      'The bill had gone to the bank, so the dishonour is credited to Bank and not to Bills Receivable.',
      'The cash was paid at once. It carries no interest.',
      'The rebate is worked on the new bill, which already includes interest.',
    ],
  };
}

function verifyRenewal(s: DeskSheet): boolean {
  const f = (k: keyof typeof L) => figure(s, L[k]);
  const t = wordsOf(s);
  const g = (re: RegExp) => Number(re.exec(t)?.[1] ?? NaN);
  const rest = f('bill') + f('noting') - f('cash');
  const months = g(/new bill at (\d+) months/);
  const interest = (rest * g(/interest at (\d+)%/) * months) / 1200;
  const fresh = rest + interest;
  const early = t.includes('One month before') ? 1 : 2;
  const got = fresh * (1 - (g(/rebate of (\d+)%/) * early) / 1200);
  const book = s.answer.flatMap((b) => b.tables ?? [])[0];
  return agrees(s, { discount: (f('bill') * g(/at (\d+)% a year\. /) * g(/drew a bill at (\d+) months/)) / 1200, interest, fresh, rebate: fresh - got, got }) && book !== undefined && journalGap(book) === 0;
}

export const renewalUnit = unitOf(1, 'A bill discounted, dishonoured, renewed and retired', 'Journal of the drawer and the customer’s account', { build: buildRenewal, verify: verifyRenewal });

// ---------------------------------------------------------------- d3: the bills of a year

const Y = {
  br: 'Bills receivable in hand on 1 April 2025', debtors: 'Trade debtors on 1 April 2025', sales: 'Credit sales', cheques: 'Cheques received from customers', bills: 'Bills received from customers', dis: 'Bills discounted with the bank', end: 'Bills endorsed to suppliers', sent: 'Bills sent to the bank for collection', met: 'Bills in hand paid by customers on the due date', coll: 'Bills for collection reported as paid by the bank', badDis: 'Discounted bills dishonoured', badEnd: 'Endorsed bills dishonoured', badColl: 'Bills for collection dishonoured', noting: 'Noting charges on all dishonoured bills', okDis: 'Discounted and endorsed bills met by customers up to 31 March 2026',
} as const;

function buildBillsYear(rng: Rng): DeskSheet | null {
  const { F } = pickPair(rng);
  const s = (a: number, b: number, by = 1000) => rng.step(a, b, by);
  const v = { br: s(30_000, 70_000), debtors: s(1_00_000, 1_80_000), sales: s(6_00_000, 9_00_000, 5000), cheques: s(2_00_000, 3_00_000, 5000), bills: s(3_40_000, 4_60_000, 5000), dis: s(1_00_000, 1_50_000), end: s(50_000, 90_000), sent: s(50_000, 90_000), met: s(70_000, 1_10_000), coll: 0, badDis: s(8000, 20_000), badEnd: s(5000, 15_000), badColl: s(4000, 12_000), noting: s(300, 900, 50), okDis: 0 };
  v.coll = v.sent - v.badColl - s(10_000, 25_000);
  const running = s(25_000, 60_000);
  v.okDis = v.dis + v.end - v.badDis - v.badEnd - running;
  const inHand = v.br + v.bills - v.dis - v.end - v.sent - v.met;
  const withBank = v.sent - v.coll - v.badColl;
  const back = v.badDis + v.badEnd + v.badColl + v.noting;
  const owed = v.debtors + v.sales + back - v.cheques - v.bills;
  if (inHand < 20_000 || owed < 80_000 || v.okDis < 50_000 || new Set([v.badDis, v.badEnd, v.badColl]).size < 3) return null;

  return {
    prompt: {
      text: `From the bills books and the ledger of ${F} for the year ended 31 March 2026 prepare:\n(a) the Bills Receivable Account,\n(b) the Bills for Collection Account,\n(c) the Trade Debtors Account, and\n(d) the note on contingent liabilities for bills on 31 March 2026.`,
      tables: [{ head: ['Particulars', '₹'], rows: rowsOf(Y, v) }],
    },
    conventions: [
      'No bill in hand was dishonoured or renewed. On 1 April 2025 there were no bills with the bank, and none that had been discounted or endorsed.',
      'Noting charges were paid by the bank and the suppliers, and are recovered from the customers. They are entered in one sum.',
    ],
    checkpoints: [
      money('inHand', 'Bills receivable in hand on 31 March 2026', inHand, 'Opening bills and bills received, less all that have left: discounted, endorsed, sent and paid.'),
      money('withBank', 'Bills with the bank for collection on 31 March 2026', withBank, 'Bills sent, less those paid and those dishonoured.'),
      money('assets', 'Total of bills shown as assets', inHand + withBank, 'Bills in hand and bills for collection both belong to the firm.', (o) => (o.inHand ?? 0) + (o.withBank ?? 0)),
      money('back', 'Charged back to customers for dishonoured bills', back, 'Three kinds of dishonoured bills, and the noting charges.'),
      money('owed', 'Trade debtors on 31 March 2026', owed, 'Dishonoured bills come back as debts.', (o) => v.debtors + v.sales + (o.back ?? 0) - v.cheques - v.bills),
      money('running', 'Contingent liability for bills', running, 'Discounted and endorsed bills, less those dishonoured and those met.'),
    ],
    answer: [
      { text: '**(a)**', tables: [ledger('Bills Receivable Account', [['To Balance b/d', v.br], ['To Trade Debtors A/c', v.bills]], [['By Bank and Discount A/c (bills discounted)', v.dis], ['By Trade Creditors A/c (bills endorsed)', v.end], ['By Bills for Collection A/c', v.sent], ['By Bank A/c (paid on the due date)', v.met], ['By Balance c/d', inHand]])] },
      { text: '**(b)**', tables: [ledger('Bills for Collection Account', [['To Bills Receivable A/c', v.sent]], [['By Bank A/c (collected)', v.coll], ['By Trade Debtors A/c (dishonoured)', v.badColl], ['By Balance c/d', withBank]])] },
      {
        text: '**(c)**',
        tables: [
          ledger(
            'Trade Debtors Account',
            [['To Balance b/d', v.debtors], ['To Sales A/c', v.sales], ['To Bank A/c (discounted bills dishonoured)', v.badDis], ['To Trade Creditors A/c (endorsed bills dishonoured)', v.badEnd], ['To Bills for Collection A/c (dishonoured)', v.badColl], ['To Bank and Trade Creditors A/c (noting charges)', v.noting]],
            [['By Bank A/c (cheques)', v.cheques], ['By Bills Receivable A/c', v.bills], ['By Balance c/d', owed]],
          ),
        ],
      },
      {
        text: [
          '**(d)**',
          `Bills discounted and endorsed: ${inr(v.dis)} + ${inr(v.end)} = ${inr(v.dis + v.end)}.`,
          `Less dishonoured: ${inr(v.badDis)} + ${inr(v.badEnd)}. Less met: ${inr(v.okDis)}.`,
          `**Contingent liability for bills still running: ${inr(running)}.** It is shown in a note and is not added to the liabilities.`,
          '',
          `Bills shown as assets: ${inr(inHand)} + ${inr(withBank)} = ${inr(inHand + withBank)}. Charged back to customers, with noting charges: ${inr(back)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Bills Receivable: opening balance and bills received'),
      step(1, `Bills discounted, endorsed, sent and paid; balance ${inr(inHand)}`),
      step(1, `Bills for Collection, with a balance of ${inr(withBank)}`),
      step(1, 'Trade Debtors: cheques and bills received on the credit side'),
      step(1, `Three kinds of dishonoured bills and the noting charges debited: ${inr(back)}`),
      step(0.5, `Closing debtors of ${inr(owed)}`),
      step(1, `Contingent liability of ${inr(running)}`),
      step(0.5, 'Shown as a note, not as a liability'),
    ],
    watch: [
      'A discounted bill that is dishonoured does not come back into Bills Receivable. The customer is debited straight away.',
      'Bills sent for collection are still assets. They make no contingent liability.',
      'A bill that has been met can cause no further claim.',
    ],
  };
}

function verifyBillsYear(s: DeskSheet): boolean {
  const f = (k: keyof typeof Y) => figure(s, Y[k]);
  const passedOn = f('dis') + f('end');
  const inHand = f('br') + f('bills') - (passedOn + f('sent') + f('met'));
  const withBank = f('sent') - (f('coll') + f('badColl'));
  const back = f('badDis') + f('badEnd') + f('badColl') + f('noting');
  return agrees(s, { inHand, withBank, assets: inHand + withBank, back, owed: f('debtors') - f('cheques') + f('sales') - f('bills') + back, running: passedOn - (f('okDis') + f('badDis') + f('badEnd')) });
}

export const billsYearUnit = unitOf(3, 'The bills of a whole year', 'Bills Receivable, Bills for Collection, Trade Debtors and the contingent liability', { build: buildBillsYear, verify: verifyBillsYear });
