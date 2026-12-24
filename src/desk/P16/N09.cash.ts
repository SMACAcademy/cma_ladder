/** N09.d4: a cash budget by simulation. Drawn sales that are paid late, drawn payments, a loan with interest, and the bank limit. */
import { cashAtFloor, collections } from '@/engine/operations/trials';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { INDEPENDENT, SHARING, add, at, bothRuns, chanceTable, drawEvent, drawUntil, grab, numbersTable, rangesOf, rupeeCheck, steps } from './N09.kit';

const FIRMS = [
  { firm: 'Meghdoot Umbrellas', months: ['April', 'May', 'June', 'July'], before: ['February', 'March'] },
  { firm: 'Ujjwal School Bags', months: ['March', 'April', 'May', 'June'], before: ['January', 'February'] },
  { firm: 'Sharad Woollens', months: ['August', 'September', 'October', 'November'], before: ['June', 'July'] },
  { firm: 'Deepmala Crackers', months: ['July', 'August', 'September', 'October'], before: ['May', 'June'] },
  { firm: 'Harit Garden Tools', months: ['May', 'June', 'July', 'August'], before: ['March', 'April'] },
] as const;

interface Month { start: number; interest: number; borrowed: number; repaid: number; end: number; loan: number }
/** Interest in whole rupees, on the loan at the start of the month. */
function play(open: number, receipts: readonly number[], paid: readonly number[], floor: number, rate: number): Month[] {
  let [cash, loan] = [open, 0];
  return receipts.map((r, i) => {
    const start = cash;
    const interest = Math.round((loan * rate) / 100);
    const reached = start + r - at(paid, i) - interest;
    const move = reached < floor ? floor - reached : -Math.min(loan, reached - floor);
    loan += move;
    cash = reached + move;
    return { start, interest, borrowed: Math.max(0, move), repaid: Math.max(0, -move), end: cash, loan };
  });
}

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(FIRMS);
  const base = rng.step(200, 320, 20);
  const sales = drawEvent(rng, 'Sales of a month (₹ thousand)', steps(base, 40, 4), 4, 'sales');
  const paid = drawEvent(rng, 'Payments of a month (₹ thousand)', steps(base + rng.pick([0, 20]), 40, 3), 4, 'payments');
  if (!sales || !paid) return null;
  const parts = rng.pick([[40, 40, 20], [30, 50, 20], [50, 30, 20], [40, 50, 10], [30, 40, 30]] as const);
  const before = [base - rng.step(60, 120, 20), base - rng.step(20, 80, 20)];
  const receipts = collections(sales.run, parts, before).map((x) => x * 1000);
  const out = paid.run.map((x) => x * 1000);
  const floor = rng.step(20, 60, 10) * 1000;
  const open = floor + rng.step(0, 40, 10) * 1000;
  const rate = rng.pick([1, 2]);
  const m = play(open, receipts, out, floor, rate);
  const [cash, spent, interest] = [add(receipts), add(out), add(m.map((x) => x.interest))];
  const peak = Math.max(...m.map((x) => x.loan));
  const end = at(m, 3).loan;
  const sold = add(sales.run) * 1000;
  if (end < 10000 || end === peak || m.every((x) => x.repaid === 0) || interest < 500 || sold <= spent) return null;
  // The engine without rounding must stay within a rupee or two.
  const exact = cashAtFloor(open, receipts.map((r, i) => r - at(out, i)), floor, rate);
  if (exact.some((x, i) => Math.abs(x.loan - at(m, i).loan) > 2)) return null;
  const limit = Math.round(peak * 1.2);
  const due = Math.round((at(sales.run, 3) * (100 - parts[0]) + at(sales.run, 2) * parts[2]) * 10);
  const table = (rows: string[][]) => ({ head: ['₹', ...k.months], rows });
  const line = (label: string, f: (x: Month, i: number) => number) => [label, ...m.map((x, i) => { const v = f(x, i); return v === 0 ? '—' : num(v); })];
  return {
    prompt: {
      text: `${k.firm} plans its cash for four months, ${at(k.months, 0)} to ${at(k.months, 3)}. Sales and payments depend on chance. The first two tables show their chances, and the third the random numbers of one run.\n\nCustomers pay ${parts[0]}% of the sales in the same month, ${parts[1]}% in the next month and ${parts[2]}% in the month after that. Sales were ₹ ${num(at(before, 0) * 1000)} in ${k.before[0]} and ₹ ${num(at(before, 1) * 1000)} in ${k.before[1]}.\n\nThe firm starts with ${inr(open)} and keeps at least ${inr(floor)} at the end of each month. It borrows from its bank what is missing, and pays back as soon as more is left. Interest is ${rate}% a month on the loan at the **start** of the month and is paid in that month. There is no loan at the start.\n\n(a) Share out the random numbers, and find the sales and payments of the four months.\n(b) Find the cash that customers pay in each month.\n(c) Draw up the cash budget with interest, loan and repayment.\n(d) The firm asks its bank for a limit of the highest loan of the run plus 20%. How large is it?\n(e) In the four months, the firm sells for more than it pays out. Why does it need a loan at all? And is one run enough to fix the limit?`,
      tables: [chanceTable(sales), chanceTable(paid), numbersTable('Month', [sales, paid])],
    },
    conventions: [SHARING, INDEPENDENT, `Month 1 is ${at(k.months, 0)}. Interest and the limit are rounded to whole rupees.`],
    checkpoints: [
      rupeeCheck('cash', 'Cash from customers in the four months together', cash, 'Each month brings money from three months of sales.'),
      rupeeCheck('interest', 'Interest of the four months together', interest, 'The first month has none, as there is no loan at the start.'),
      rupeeCheck('peak', 'Highest loan at the end of a month', peak, 'Look along the line of the loan.'),
      rupeeCheck('limit', 'Limit to ask for', limit, 'The highest loan and a fifth of it.', (own) => Math.round((own.peak ?? 0) * 1.2)),
      rupeeCheck('end', `Loan at the end of ${at(k.months, 3)}`, end, `At the end, ${inr(floor)} are in the bank. What is missing for this is the loan.`, (own) => floor - (open + (own.cash ?? 0) - spent - (own.interest ?? 0))),
    ],
    answer: [
      { text: `**(a) Sales and payments**`, tables: [rangesOf(sales), rangesOf(paid), table([['Sales', ...sales.run.map((x) => num(x * 1000))], ['Payments', ...out.map(num)]])] },
      {
        text: '**(b) Cash from customers**',
        tables: [table([
          [`${parts[0]}% of the same month`, ...sales.run.map((x) => num(x * parts[0] * 10))],
          [`${parts[1]}% of the month before`, ...sales.run.map((_, i) => num((i > 0 ? at(sales.run, i - 1) : at(before, 1)) * parts[1] * 10))],
          [`${parts[2]}% of two months before`, ...sales.run.map((_, i) => num((i > 1 ? at(sales.run, i - 2) : at(before, i)) * parts[2] * 10))],
          ['**Receipts**', ...receipts.map((x) => `**${num(x)}**`)],
        ])],
      },
      { text: `In all: **${inr(cash)}**` },
      { text: '**(c) Cash budget**', tables: [table([line('Cash at the start', (x) => x.start), line('Receipts', (_, i) => at(receipts, i)), line('Payments', (_, i) => at(out, i)), line('Interest', (x) => x.interest), line('New loan', (x) => x.borrowed), line('Loan paid back', (x) => x.repaid), line('Cash at the end', (x) => x.end), ['**Loan at the end**', ...m.map((x) => (x.loan === 0 ? '—' : `**${num(x.loan)}**`))]])] },
      { text: `Interest in all: **${inr(interest)}**. Loan at the end of ${at(k.months, 3)}: **${inr(end)}**.\nTest: ${inr(open)} + ${inr(cash)} − ${inr(spent)} − ${inr(interest)} + ${inr(end)} = ${inr(open + cash - spent - interest + end)}, the cash at the end.` },
      { text: `**(d) Limit**\nHighest loan ${inr(peak)}, at the end of ${at(k.months, m.findIndex((x) => x.loan === peak))}. ${inr(peak)} × 1.2 = **${inr(limit)}**` },
      { text: `**(e) Why a loan, and is one run enough?**\nSales of the four months are ${inr(sold)}, and payments ${inr(spent)}. But customers pay late. At the end of ${at(k.months, 3)}, they still owe ${inr(due)}. The first months also live on the lower sales of ${k.before[0]} and ${k.before[1]}. The loan pays for the credit that the firm gives its customers.\nOne run shows one possible future. The highest loan would be different with other random numbers. The firm should make some hundred runs, sort the highest loans by size, and choose a limit that is enough in, say, 95% of them. A cushion of 20% on a single run is only a guess.` },
    ],
    guide: [
      step(0.5, 'Ranges of the random numbers'),
      step(0.5, 'Sales and payments of the four months'),
      step(1, `Receipts with the right shares of three months, ${inr(cash)} in all`),
      step(1, 'Loan taken when cash falls below the lowest amount, and paid back when more is left'),
      step(1, `Interest on the loan at the start of each month, ${inr(interest)} in all`),
      step(0.5, `Loan of ${inr(end)} at the end`),
      step(0.5, `Limit of ${inr(limit)}`),
      step(1, 'Reason for the loan: customers pay later than the firm does'),
      step(1, 'One run is not enough; many runs and a chosen level of safety'),
    ],
    watch: [
      'Do not enter the drawn sales as receipts.',
      'Interest is due on the loan at the start of the month and not on the new loan.',
      'The loan is not income. Keep it apart from the cash of the customers.',
      'The limit follows from the highest loan and not from the loan at the end.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [sales, paid] = bothRuns(s).map((r) => r.map((x) => x * 1000)) as [number[], number[]];
  const [, p0, p1, p2] = /pay (\d+)% of the sales .+? (\d+)% in the next month and (\d+)%/.exec(s.prompt.text) as unknown as string[];
  const [b2, b1] = [grab(s, /Sales were ₹ ([\d,]+)/), grab(s, /and ₹ ([\d,]+) in \w+\.\n/)];
  const [open, floor, rate] = [grab(s, /starts with ₹ ([\d,]+)/), grab(s, /at least ₹ ([\d,]+)/), grab(s, /Interest is (\d+)%/)];
  const all = [b2, b1, ...sales];
  const got = sales.map((_, i) => (at(all, i + 2) * Number(p0) + at(all, i + 1) * Number(p1) + at(all, i) * Number(p2)) / 100);
  // Cash less loan, month by month: the loan is whatever is missing to the floor.
  let [pure, loan, interest, peak] = [open, 0, 0, 0];
  got.forEach((r, i) => {
    const due = Math.round((loan * rate) / 100);
    pure += r - at(paid, i) - due;
    interest += due;
    loan = Math.max(0, floor - pure);
    peak = Math.max(peak, loan);
  });
  return agrees(s, { cash: add(got), interest, peak, limit: Math.round(peak * 1.2), end: loan });
}
export const cashUnit = unitsFor('N09')(4, 'A cash budget with late payers and a loan', 'Drawn sales and payments, receipts over three months, loan and interest, and the limit to ask for', { build: drawUntil(build, 1000), verify });
