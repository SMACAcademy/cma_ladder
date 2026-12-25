/** V30.d3: deposits and loans at different rates: the right fund for a careful and for a bold client, a third fund without a loan, and a bad year. */
import { table } from '@/content/rich';
import { geared, slope } from '@/engine/investment/portfolio';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, answerTextOf, at, cells, grab, inr, near, patient, pickPerson, plain, rate, step, unitsFor, whole } from './V28.kit';

const LAKH = 1_00_000;
const FUNDS = [['Aarohan Fund', 'Vatika Fund', 'Dhruva Fund'], ['Nakshatra Fund', 'Sarovar Fund', 'Ujjwal Fund'], ['Pragati Fund', 'Samriddhi Fund', 'Aarohan Fund']] as const;

function build(rng: Rng): DeskSheet | null {
  const lending = rng.pick([5, 6]);
  const loan = lending + rng.int(4, 8) / 2;
  const [e1, s1] = [rng.int(20, 26) / 2, rng.int(10, 16)];
  const [e2, s2] = [e1 + rng.int(3, 9) / 2, s1 + rng.int(4, 10)];
  if (slope(e1, lending, s1) <= slope(e2, lending, s2) + 0.02 || slope(e2, loan, s2) <= slope(e1, loan, s1) + 0.02 || e2 > 17) return null;
  const [y1, y2] = [rng.pick([0.4, 0.5, 0.6, 0.75, 0.8]), rng.pick([1.2, 1.25, 1.4, 1.5, 1.6])];
  const [risk1, risk2] = [y1 * s1, y2 * s2];
  const [g1, g2] = [geared(y1, e1, lending), geared(y2, e2, loan)];
  // The third fund has the risk that the bold client wants, a little better or worse than the loan.
  const e3 = Math.round((g2 + rng.pick([-1, 1]) * rng.int(3, 9) / 10) * 10) / 10;
  if (Math.abs(e3 - g2) < 0.2 || e3 <= e2) return null;
  const [own1, own2] = [rng.int(5, 40) * LAKH, rng.int(5, 40) * LAKH];
  const [fund1, debt] = [near(own1 * y1), near(own2 * (y2 - 1))];
  const [inc1, inc2] = [(own1 * g1) / 100, (own2 * g2) / 100];
  const fall = rng.int(10, 22);
  const loss = ((own2 + debt) * fall) / 100 + (debt * loan) / 100;
  if (!whole(risk1, risk2, inc1, inc2, loss, own1 * y1, own2 * y2) || own1 === own2) return null;
  const [p, q, z] = rng.pick(FUNDS);
  const [one, two] = [pickPerson(rng), pickPerson(rng)];
  if (one === two) return null;
  const borrow = g2 > e3;
  const limit = (y2 * e2 - e3) / (y2 - 1);
  const slopes = (r: number) => [[p, e1, s1], [q, e2, s2]].map(([, e, s]) => plain(slope(e as number, r, s as number), 3));
  return {
    prompt: {
      text: `A bank pays ${lending}% on deposits and asks ${rate(loan)} for loans. ${one} has ${inr(own1)} and accepts a standard deviation of ${plain(risk1)}%. ${two} has ${inr(own2)} and accepts ${plain(risk2)}%. Each of them will hold **one** of the funds, with a deposit or a loan beside it if this is useful.\n\n(a) Which of the first two funds, ${p} or ${q}, is the better partner for a deposit, and which for a loan?\n(b) How much does ${one} put into the fund, and which income is expected in a year?\n(c) How much must ${two} borrow with the better fund of (a), and which income is expected after interest?\n(d) What does ${two} lose in a year in which this fund falls by ${fall}%?\n(e) ${z} has just the risk that ${two} accepts. Is it better than the fund with a loan? Up to which rate would the loan be the better way? Advise ${two}.`,
      tables: [table(['Fund', 'Expected return', 'Standard deviation'], [[p, rate(e1), `${s1}%`], [q, rate(e2), `${s2}%`], [z, rate(e3), `${plain(risk2)}%`]])],
    },
    conventions: ['Interest is paid at the end of the year.', 'Ignore tax and dealing costs.'],
    checkpoints: [
      amount('fund', `Money of ${one} in the fund`, fund1, 'Accepted risk ÷ risk of the fund gives the part.'),
      amount('income1', `Expected income of ${one}`, near(inc1), 'The fund and the deposit both earn.', (o) => near(((o.fund ?? 0) * e1 + (own1 - (o.fund ?? 0)) * lending) / 100)),
      amount('loan', `Loan of ${two}`, debt, 'The part in the fund is above 1. What is above 1 is borrowed.'),
      amount('income2', `Expected income of ${two} after interest`, near(inc2), 'The fund earns on own and borrowed money. Take the interest off.', (o) => near(((own2 + (o.loan ?? 0)) * e2 - (o.loan ?? 0) * loan) / 100)),
      amount('loss', `Loss of ${two} in the bad year`, near(loss), 'Fall on all the money in the fund, and interest on top.', (o) => near(((own2 + (o.loan ?? 0)) * fall + (o.loan ?? 0) * loan) / 100)),
    ],
    answer: [
      {
        text: `**(a) Two rates, two partners**\n**${p}** is the better partner for a deposit, and **${q}** for a loan.`,
        tables: [table(['Extra return for each point of risk', p, q], [[`Over the deposit at ${lending}%`, ...slopes(lending)], [`Over the loan at ${rate(loan)}`, ...slopes(loan)]])],
      },
      { text: `**(b) ${one}**\nThe accepted ${plain(risk1)}% is below the risk of both funds, so a deposit is needed. Part in ${p}: ${plain(risk1)} ÷ ${s1} = ${plain(y1)}.\n- ${p}: **${inr(fund1)}**\n- Deposit: ${inr(own1 - fund1)}\n- Expected income: ${rate(e1)} of ${inr(fund1)} + ${lending}% of ${inr(own1 - fund1)} = **${inr(near(inc1))}**, or ${rate(g1)}` },
      { text: `**(c) ${two}**\nPart in ${q}: ${plain(risk2)} ÷ ${s2} = ${plain(y2)}.\n- Loan: ${plain(y2 - 1)} × ${inr(own2)} = **${inr(debt)}**\n- Expected income: ${rate(e2)} of ${inr(own2 + debt)} − ${rate(loan)} of ${inr(debt)} = **${inr(near(inc2))}**, or ${rate(g2)} of the own money` },
      { text: `**(d) The bad year**\n${fall}% of ${inr(own2 + debt)} + ${rate(loan)} of ${inr(debt)} = **${inr(near(loss))}**, or ${rate((loss / own2) * 100)} of the own money.` },
      {
        text: `**(e) ${z} or the loan**\nAt the same risk of ${plain(risk2)}%, ${z} promises ${rate(e3)} and ${q} with a loan ${rate(g2)}. Both ways are equal at a rate of (${plain(y2)} × ${plain(e2)} − ${plain(e3)}) ÷ ${plain(y2 - 1)} = **${rate(limit)}** for the loan.\n**Advice: ${borrow ? `${q} with a loan` : `${z} without a loan`}.** ${borrow ? `It promises ${plain(g2 - e3, 2)} points more. But the lead is lost if the rate rises above ${rate(limit)}, and a lender may ask for the money back after a fall. Someone who fears this can take ${z}.` : `It promises ${plain(e3 - g2, 2)} points more. It also has no lender who may ask for the money back after a fall, and no rate that may rise.`}`,
      },
    ],
    guide: [
      step(1, 'Four figures of extra return for each point of risk'),
      step(0.5, 'Right partner for the deposit and for the loan'),
      step(0.5, `${inr(fund1)} in the fund for the careful client`),
      step(1, `Expected income of ${inr(near(inc1))} from fund and deposit`),
      step(0.5, `Loan of ${inr(debt)}`),
      step(1, `Expected income of ${inr(near(inc2))} after interest`),
      step(1, `Loss of ${inr(near(loss))} in the bad year`),
      step(0.5, `Limit of ${rate(limit)} for the loan`),
      step(1, 'Advice on the third fund, by a comparison at the same risk'),
    ],
    watch: [
      'Use the rate of the deposit for lenders and the rate of the loan for borrowers.',
      'The interest is paid on the loan only, but the fund falls on all the money.',
      'Compare the last two ways at the same risk.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [lending, loan, own1, risk1, own2, risk2, fall] = [/pays (\d+)% on/, /asks ([\d.]+)% for/, /has ₹ ([\d,]+) and accepts a/, /accepts a standard deviation of (\d+)%/, /has ₹ ([\d,]+) and accepts \d/, /and accepts (\d+)%/, /falls by (\d+)%/].map((x) => grab(s, x)) as [number, number, number, number, number, number, number];
  const [e, d] = [cells(s, 1), cells(s, 2)];
  const back = (i: number, risk: number) => geared(risk / at(d, i), at(e, i), lending, loan);
  // The first fund wins for the careful client, the second one for the bold client.
  if (back(0, risk1) <= back(1, risk1) || back(1, risk2) <= back(0, risk2) || at(d, 2) !== risk2) return false;
  const fund = near((own1 * risk1) / at(d, 0));
  const debt = near((own2 * risk2) / at(d, 1) - own2);
  const income2 = (own2 * back(1, risk2)) / 100;
  return answerTextOf(s).includes(back(1, risk2) > at(e, 2) ? 'with a loan.** It promises' : 'without a loan.** It promises')
    && agrees(s, { fund, income1: near((own1 * back(0, risk1)) / 100), loan: debt, income2: near(income2), loss: near(((own2 + debt) * fall + debt * loan) / 100) });
}

export const ratesUnit = unitsFor('V30')(3, 'Loans that cost more than deposits pay', 'The right fund for a deposit and for a loan, incomes of two clients, a bad year, and a fund without a loan', { build: patient(build, 4000), verify });
