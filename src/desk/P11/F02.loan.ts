/** F02.d1: one loan repaid in two ways, with both schedules, the balance part of the way, and the interest compared. */
import { equalPrincipalSchedule, loanSchedule } from '@/engine/finance/timeValue';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, grab, pickCompany, rupeeCheck, statement, sum } from './F02.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F02');

/** Loans whose equal instalments come out in whole rupees: rate, years, loan and instalment for one unit of size, factor. */
const LOANS = [
  { rate: 10, years: 3, loan: 9930, pay: 3993, factor: '2.486852' },
  { rate: 10, years: 4, loan: 92_820, pay: 29_282, factor: '3.169865' },
  { rate: 10, years: 5, loan: 610_510, pay: 161_051, factor: '3.790787' },
  { rate: 8, years: 3, loan: 152_175, pay: 59_049, factor: '2.577097' },
  { rate: 12, years: 3, loan: 52_725, pay: 21_952, factor: '2.401831' },
] as const;
const THINGS = ['a printing press', 'a cold store', 'two delivery trucks', 'a solar plant', 'a packing line', 'a set of looms'] as const;
const PAID = 2;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const c = rng.pick(LOANS);
  const size = c.loan === 9930 ? rng.step(50, 400, 10) : Math.max(1, Math.round((rng.int(5, 40) * 100_000) / c.loan));
  const [loan, pay, n, rate] = [c.loan * size, c.pay * size, c.years, c.rate];
  const [a, b] = [loanSchedule(loan, rate, n), equalPrincipalSchedule(loan, rate, n)];
  if (a.some((x) => x.payment !== pay) || !clean(...b.flatMap((x) => [x.interest, x.principal]))) return null;
  const [ia, ib] = [sum(a.map((x) => x.interest)), sum(b.map((x) => x.interest))];
  const balance = at(a.map((x) => x.closing), PAID - 1);
  const lines = (xs: typeof a) => xs.map((x, i) => [`Year ${i + 1}`, x.opening, x.interest, x.principal, x.payment, x.closing] as const);
  const heads = ['Loan at the start', 'Interest', 'Loan repaid', 'Total payment', 'Loan at the end'];
  return {
    prompt: {
      text: `${firm} borrows ${inr(loan)} at ${rate}% a year to buy ${rng.pick(THINGS)}. The loan runs for ${n} years, and all payments are made at the end of the year. The bank offers two plans:\n- **Plan A:** ${n} equal instalments that cover both interest and loan.\n- **Plan B:** ${n} equal parts of the loan, and with each part the interest on the loan still owed.\n\n(a) Work out the instalment under Plan A, and prepare its repayment schedule.\n(b) Prepare the repayment schedule under Plan B.\n(c) The company chooses Plan A and wants to clear the loan just after paying instalment number ${PAID}. How much must it pay then? Check the figure of your schedule with present values, or explain in words why it is right.\n(d) Which plan has the lower total interest? Does this make it the cheaper loan? Explain in two or three sentences.`,
    },
    conventions: [`Take ${c.factor} as the present value of ₹ 1 a year for ${n} years at ${rate}%.`, 'Interest is compounded once a year. Round to the nearest rupee.', 'The bank makes no charge for early repayment. Ignore income tax.'],
    checkpoints: [
      rupeeCheck('pay', 'Equal instalment under Plan A', pay, 'Divide the loan by the annuity factor.', undefined, 2),
      rupeeCheck('second', 'Interest in the second instalment of Plan A', at(a.map((x) => x.interest), 1), 'Find the balance after year 1 first.', (o) => ((loan - ((o.pay ?? 0) - (loan * rate) / 100)) * rate) / 100, 2),
      rupeeCheck('left', `Loan still owed under Plan A after instalment ${PAID}`, balance, 'Take the repaid part of each instalment, and not the whole of it, off the loan.', (o) => (loan * (100 + rate) ** 2) / 10_000 - (o.pay ?? 0) * (2 + rate / 100), 5),
      rupeeCheck('ia', 'Total interest under Plan A', ia, 'All the instalments less the loan.', (o) => n * (o.pay ?? 0) - loan, 8),
      rupeeCheck('ib', 'Total interest under Plan B', ib, 'Interest runs on a loan that falls by the same sum each year.', undefined, 2),
    ].filter((x) => n > PAID || x.id !== 'left'),
    answer: [
      {
        text: `**(a) Plan A: equal instalments**\nInstalment = ${inr(loan)} ÷ ${c.factor} = **${inr(pay)}**.`,
        tables: [statement('Repayment schedule, Plan A (₹)', heads, [...lines(a), ['**Total**', null, ia, loan, pay * n, null]])],
      },
      {
        text: `**(b) Plan B: equal parts of the loan**\nPart of the loan each year = ${inr(loan)} ÷ ${n} = ${inr(loan / n)}.`,
        tables: [statement('Repayment schedule, Plan B (₹)', heads, [...lines(b), ['**Total**', null, ib, loan, loan + ib, null]])],
      },
      {
        text: `**(c) Clearing the loan after instalment ${PAID}**\nThe schedule shows **${inr(balance)}** still owed. This equals the present value, at ${rate}%, of the ${n - PAID === 1 ? 'one instalment' : `${n - PAID} instalments`} of ${inr(pay)} still to come. The interest inside ${n - PAID === 1 ? 'it' : 'them'} is for later time and is not owed yet, so adding up the instalments left would be too much.`,
      },
      {
        text: `**(d) Which plan is cheaper?**\nPlan B has the lower total interest: ${inr(ib)} against ${inr(ia)}, a difference of ${inr(ia - ib)}.\nThat does not make it a cheaper loan. Both plans cost ${rate}% a year on the money owed. Plan B has less interest because the company gives the money back sooner, and so has the use of less money.\nPlan B needs a larger payment in the first year, ${inr(at(b.map((x) => x.payment), 0))} against ${inr(pay)}. The company should choose by the cash it will have in each year.`,
      },
    ],
    guide: [
      step(1, `Instalment under Plan A: ${inr(pay)}`),
      step(1, 'Plan A: interest on the opening balance each year, and the rest of the instalment taken off the loan'),
      step(1, `Plan A: the loan ends at nil, and total interest is ${inr(ia)}`),
      step(1, `Plan B: ${inr(loan / n)} of the loan repaid each year, with interest on the balance`),
      step(1, `Plan B: total interest of ${inr(ib)}`),
      step(1, `Sum that clears the loan: ${inr(balance)}, with present values or a reason as a check`),
      step(1, 'Both plans cost the same rate; Plan B has less interest because the money is given back sooner'),
    ],
    watch: [
      'Interest runs on the balance at the **start** of the year, and not on the first loan every year.',
      'The last line must bring the loan to nil. If it does not, look for the slip before you go on.',
      'Lower total interest is not the same thing as a lower rate.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [loan, rate, n] = [grab(s, /borrows ₹ ([\d,]+) at/), grab(s, /at (\d+)% a year to buy/) / 100, grab(s, /runs for (\d+) years/)];
  const v = (1 + rate) ** -1;
  const pay = Math.round(loan / Number(/Take ([\d.]+) as/.exec(s.conventions[0] ?? '')?.[1]));
  const worth = (left: number) => Array.from({ length: left }, (_, i) => pay * v ** (i + 1)).reduce((a, b) => a + b, 0);
  const near = (x: number) => Math.round(x);
  return agrees(s, { pay, second: near(worth(n - 1) * rate), left: near(worth(n - PAID)), ia: pay * n - loan, ib: near((loan * rate * (n + 1)) / 2) });
}

export const loanUnit = unitOf(1, 'One loan, two ways to repay it', 'Two repayment schedules, the sum that clears the loan early, and a comparison of the interest', { build, verify });
