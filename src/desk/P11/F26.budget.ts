/** F26.d3: a cash budget for three months, with a loan in multiples, a minimum balance, and repayment with interest. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, grab, inr, noted, pickCompany, rupeeCheck, statement, step, unitsFor } from './F23.kit';

const LOT = 10_000;
const MONTHS = ['April', 'May', 'June'] as const;
type Three = [number, number, number];

/** Largest multiple that the spare cash can repay after `n` months, with interest on the part repaid. */
const canRepay = (spare: number, owed: number, pct: number, n: number) => Math.min(owed, Math.max(0, Math.floor(spare / (1 + (pct * n) / 1200) / LOT + 1e-9) * LOT));

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const sales = [rng.step(3, 5, 0.5), rng.step(3, 5, 0.5), rng.step(4, 7, 0.5), rng.step(5, 8, 0.5)].map((x) => x * 1_00_000);
  const buys = [rng.step(1.5, 2.5, 0.25), rng.step(2, 3, 0.25), rng.step(2, 3.5, 0.25)].map((x) => x * 1_00_000);
  const cashPct = rng.pick([30, 40, 50, 60]);
  const wages = [rng.step(60_000, 90_000, 5000), 0, 0];
  wages[1] = wages[0]! + rng.pick([5000, 10_000]);
  wages[2] = wages[1]! + rng.pick([5000, 10_000]);
  const other = rng.step(30_000, 60_000, 5000);
  const dep = rng.pick([5000, 8000, 10_000]);
  const machine = rng.step(1_20_000, 2_60_000, 20_000);
  const min = rng.step(30_000, 60_000, 10_000);
  const open = min + rng.step(4000, 18_000, 1000);
  const pct = 12;
  const rec = [0, 1, 2].map((i) => (sales[i + 1]! * cashPct) / 100 + (sales[i]! * (100 - cashPct)) / 100) as Three;
  const pay = [0, 1, 2].map((i) => buys[i]! + wages[i]! + other - dep + (i === 0 ? machine : 0)) as Three;
  const gap = min - (open + rec[0] - pay[0]);
  if (gap < 40_000 || gap % LOT === 0) return null;
  const loan = Math.ceil(gap / LOT) * LOT;
  const c1 = open + rec[0] - pay[0] + loan;
  const b2 = c1 + rec[1] - pay[1];
  const r2 = canRepay(b2 - min, loan, pct, 2);
  const i2 = (r2 * pct * 2) / 1200;
  const c2 = b2 - r2 - i2;
  const b3 = c2 + rec[2] - pay[2];
  const r3 = loan - r2;
  const i3 = (r3 * pct * 3) / 1200;
  const c3 = b3 - r3 - i3;
  if (r2 < LOT || r2 >= loan || c3 < min + 5000 || c3 > 6 * min || !clean(...rec, i2, i3, c1, c2, c3)) return null;
  const dash = (x: number) => (x === 0 ? null : x);

  return {
    prompt: {
      text: `${firm} wants a cash budget for April to June, with its finance. ${cashPct}% of sales are for cash, and the rest is received in the next month. Suppliers are paid in the month after purchase. Wages and other expenses are paid in the same month. Other expenses are ${inr(other)} a month, with ${inr(dep)} of depreciation in them. A machine costing ${inr(machine)} will be paid for in April. Cash on 1 April is ${inr(open)}.\n\nPrepare the budget, with loans and repayments, and state how much spare cash there will be on 30 June above the minimum.`,
      tables: [{ head: ['Month', 'Sales', 'Purchases', 'Wages'], rows: [['March', inr(sales[0]!), inr(buys[0]!), '—'], ['April', inr(sales[1]!), inr(buys[1]!), inr(wages[0]!)], ['May', inr(sales[2]!), inr(buys[2]!), inr(wages[1]!)], ['June', inr(sales[3]!), '—', inr(wages[2]!)]] }],
    },
    conventions: [`The balance at the end of a month must not be below ${inr(min)}.`, `A loan is taken at the start of a month, in multiples of ${inr(LOT)}, at ${pct}% a year.`, `It is repaid at the end of a month, in multiples of ${inr(LOT)}, as early and as far as the cash allows. Interest is paid along with each repayment, on the part repaid, from the day the loan was taken.`],
    checkpoints: [
      rupeeCheck('loan', 'Loan taken in April', loan, 'The gap against the minimum, rounded up to a multiple.'),
      rupeeCheck('repaid', 'Part of the loan repaid at the end of May', r2, 'Spare cash has to cover the part repaid and two months of interest on it.'),
      rupeeCheck('may', 'Closing balance of May', c2, 'After the repayment and its interest.', (x) => b2 - loan + (x.loan ?? 0) - ((x.repaid ?? 0) * (1200 + 2 * pct)) / 1200),
      rupeeCheck('june', 'Closing balance of June', c3, 'The rest of the loan goes, with three months of interest.', (x) => (x.may ?? 0) + rec[2] - pay[2] - (((x.loan ?? 0) - (x.repaid ?? 0)) * (1200 + 3 * pct)) / 1200),
      rupeeCheck('interest', 'Interest paid in the three months', i2 + i3, 'Two months on one part and three months on the other.', (x) => ((x.repaid ?? 0) * 2 * pct + ((x.loan ?? 0) - (x.repaid ?? 0)) * 3 * pct) / 1200),
    ],
    answer: [
      { text: `**Working notes**\n1. Receipts from sales: ${cashPct}% of the month’s sales and ${100 - cashPct}% of the month before. For April: ${inr((sales[1]! * cashPct) / 100)} + ${inr((sales[0]! * (100 - cashPct)) / 100)} = ${inr(rec[0])}.\n2. Other expenses paid: ${inr(other)} − ${inr(dep)} of depreciation = ${inr(other - dep)}.\n3. April without a loan would end with ${open + rec[0] - pay[0] < 0 ? '−' : ''}${inr(Math.abs(open + rec[0] - pay[0]))}, which is ${inr(gap)} below the minimum. The next multiple is ${inr(loan)}.\n4. End of May: ${inr(b2)} − ${inr(min)} = ${inr(b2 - min)} can be spared. ${inr(r2)} with interest at 1% for 2 months takes ${inr(r2 + i2)}.\n5. End of June: the other ${inr(r3)} with interest for 3 months takes ${inr(r3 + i3)}.` },
      {
        text: '',
        tables: [
          statement(`Cash budget of ${firm} for April to June (₹)`, MONTHS, [
            ['Opening balance', open, c1, c2], ['Receipts from sales', ...rec], ['**Cash available (A)**', open + rec[0], c1 + rec[1], c2 + rec[2]],
            ['Suppliers', ...buys], ['Wages', ...wages], ['Other expenses', other - dep, other - dep, other - dep], ['Machine', machine, null, null], ['**Payments (B)**', ...pay],
            ['**Balance before finance (A − B)**', ...[open + rec[0] - pay[0], b2, b3].map((x) => (x < 0 ? `(${inr(-x).replace('₹ ', '')})` : x))],
            ['Add: Loan', loan, null, null], ['Less: Loan repaid', null, r2, r3], ['Less: Interest', null, dash(i2), i3], ['**Closing balance**', c1, c2, c3],
          ]),
        ],
      },
      { text: `**Spare cash**\nOn 30 June the company has ${inr(c3)} − ${inr(min)} = ${inr(c3 - min)} above its minimum. It can go into a safe short-term holding until it is needed. The interest for the three months is ${inr(i2)} + ${inr(i3)} = ${inr(i2 + i3)}.` },
    ],
    guide: [
      step(1, `Receipts split between two months: ${inr(rec[0])}, ${inr(rec[1])} and ${inr(rec[2])}`),
      step(1, 'Suppliers paid a month later, and depreciation left out'),
      step(1, `Gap of April found with the minimum balance, and a loan of ${inr(loan)}`),
      step(1, `Repayment of ${inr(r2)} in May, in a multiple that leaves room for interest`),
      step(1, `Interest for two months on that part, and a closing balance of ${inr(c2)}`),
      step(1, `Rest of the loan repaid in June, with three months’ interest of ${inr(i3)}`),
      step(1, `Closing balance of ${inr(c3)}, with the spare cash named`),
    ],
    watch: ['Round a loan up and a repayment down.', 'Interest is paid on the part repaid, for the whole time since April began.', 'Depreciation is never a payment.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [share, other, dep, machine, open] = [grab(s, /(\d+)% of sales are/) / 100, grab(s, /expenses are ₹ ([\d,]+)/), grab(s, /with ₹ ([\d,]+) of depreciation/), grab(s, /machine costing ₹ ([\d,]+)/), grab(s, /1 April is ₹ ([\d,]+)/)];
  const [min, lot, pct] = [noted(s, /below ₹ ([\d,]+)/), noted(s, /multiples of ₹ ([\d,]+)/), noted(s, /at (\d+)% a year/)];
  const all = ['March', ...MONTHS];
  let [cash, owed, interest] = [open, 0, 0];
  const seen: Record<string, number> = {};
  MONTHS.forEach((m, i) => {
    const before = all[i]!;
    cash += figure(s, m) * share + figure(s, before) * (1 - share) - figure(s, before, 2) - figure(s, m, 3) - (other - dep) - (i === 0 ? machine : 0);
    if (cash < min - 1e-6) {
      const loan = Math.ceil((min - cash) / lot) * lot;
      [cash, owed] = [cash + loan, owed + loan];
      seen.loan = loan;
    } else {
      let part = 0;
      const due = (x: number) => x * (1 + (pct * (i + 1)) / 1200);
      while (part + lot <= owed && cash - due(part + lot) >= min - 1e-6) part += lot;
      [cash, owed, interest] = [cash - due(part), owed - part, interest + due(part) - part];
      seen[`part${m}`] = part;
    }
    seen[m] = cash;
  });
  return owed === 0 && agrees(s, { loan: seen.loan!, repaid: seen.partMay!, may: seen.May!, june: seen.June!, interest });
}

export const budget = unitsFor('F26')(3, 'A cash budget with its finance', 'Three months, a minimum balance, a loan in multiples, and repayment with interest', { build, verify });
