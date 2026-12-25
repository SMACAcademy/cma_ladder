/** V30 figure templates on the capital market line: the price of risk, lending and borrowing at one rate and at two. */
import { table } from '@/content/rich';
import { geared, slope } from '@/engine/investment/portfolio';
import type { Template } from '../api';
import { LAKH, NO_COSTS, PERCENT, RUPEES, at, columnOf, err, figureTemplate, grab, keyed, patiently, percents, pickFunds, pickPerson, plain, rate, rupees, twoMarks } from './V28.shared';

const SAFE = [5, 5.5, 6, 6.5, 7] as const;
const LINE = 'The market portfolio is the best risky mixture, and money can be lent and borrowed at the risk-free rate.';

const riskFor = figureTemplate({
  id: 'V30.risk-for-a-wanted-return',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const rf = rng.pick(SAFE);
    const m = rng.int(11, 16);
    const s = rng.int(14, 24);
    const goal = rf + rng.int(4, 26) / 2;
    const k = slope(m, rf, s);
    const answer = (goal - rf) / k;
    if (Math.abs(goal - m) < 1) return null;
    return {
      text: `The risk-free rate is ${rate(rf)}. The market portfolio promises ${m}% with a standard deviation of ${s}%. Which standard deviation has an efficient portfolio with an expected return of ${rate(goal)}?`,
      conventions: [LINE],
      hints: ['How much extra return does the market give for each point of risk?', 'Efficient portfolios lie on the capital market line.'],
      working: [
        { title: 'Price of risk', text: `(${m} − ${plain(rf)}) ÷ ${s} = ${plain(k)}` },
        { title: 'Risk', text: `(${plain(goal)} − ${plain(rf)}) ÷ ${plain(k)} = ${rate(answer)}` },
      ],
      explanation: `${rate(answer)}. ${goal > m ? 'The investor borrows and holds more than the own money in the market.' : 'A part of the money is lent at the risk-free rate.'}`,
      answer,
      errors: keyed(rng, [
        err((goal / m) * s, 'Scaled the risk with the whole return.', 'Only the return above the risk-free rate is paid for risk.'),
        err(goal / k, 'Did not take the risk-free rate off the goal.', 'The first points of return come without any risk.'),
        err((goal - rf) * k, 'Multiplied by the price of risk.', 'Extra return ÷ price of one point gives the number of points.'),
        err(((m - rf) / (goal - rf)) * s, 'Turned the proportion round.', 'A higher goal needs more risk.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [rf, m, s, goal] = percents(q) as [number, number, number, number];
    return (s * (goal - rf)) / (m - rf);
  },
});

const hiddenRate = figureTemplate({
  id: 'V30.safe-rate-behind-two-efficient-portfolios',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const rf = rng.int(16, 32) / 4;
    const k = rng.int(20, 60) / 100;
    const [s1, s2] = [rng.int(4, 16), rng.int(14, 34)];
    if (s2 - s1 < 5) return null;
    const [e1, e2] = [rf + k * s1, rf + k * s2];
    const [p, q] = pickFunds(rng, 2) as [string, string];
    return {
      text: `Two portfolios lie on the capital market line. ${p} promises ${rate(e1)} with a standard deviation of ${s1}%, ${q} ${rate(e2)} with ${s2}%. What is the risk-free rate?`,
      conventions: [LINE],
      hints: ['Two points fix a straight line.', 'Find the slope, and walk back to a risk of nil.'],
      working: [
        { title: 'Price of risk', text: `(${plain(e2)} − ${plain(e1)}) ÷ (${s2} − ${s1}) = ${plain(k)}` },
        { title: 'Risk-free rate', text: `${plain(e1)} − ${plain(k)} × ${s1} = ${rate(rf)}` },
      ],
      explanation: `The line starts at ${rate(rf)}. Each point of risk brings ${plain(k)} ${plain(k) === '1' ? 'point' : 'points'} of return.`,
      answer: rf,
      errors: keyed(rng, [
        err(e1 - (e2 / s2) * s1, `Took ${q} ÷ its risk as the slope.`, 'The slope is the gap in return ÷ the gap in risk.'),
        err(e1 - (e2 - e1) / 2, 'Went back by half of the gap in return.', `The way back to a risk of nil is ${s1} points of risk long.`),
        err(e1 - k, 'Went back by one point of risk only.', `${p} has ${s1} points of risk.`),
        err((e1 * s2 + e2 * s1) / (s1 + s2), 'Added in place of subtracting.', 'From the two lines, the risk-free rate is (return 1 × risk 2 − return 2 × risk 1) ÷ (risk 2 − risk 1).'),
        err(e2 - k * (s2 - s1), `Walked back from ${q} to ${p} only.`, 'The line starts at a risk of nil.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [e1, s1, e2, s2] = percents(q) as [number, number, number, number];
    return (e1 * s2 - e2 * s1) / (s2 - s1);
  },
});

const gapToLine = figureTemplate({
  id: 'V30.points-below-the-capital-market-line',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const rf = rng.pick(SAFE);
    const m = rng.int(11, 16);
    const s = rng.int(14, 24);
    const [sp, ep] = [rng.int(10, 34), rng.int(8, 18)];
    const line = rf + ((m - rf) * sp) / s;
    const answer = line - ep;
    if (answer < 0.6 || answer > 7 || ep <= rf || Math.abs(sp - s) < 3) return null;
    const p = pickFunds(rng, 1)[0] as string;
    return {
      text: `The risk-free rate is ${rate(rf)}. The market portfolio promises ${m}% with a standard deviation of ${s}%. ${p} promises ${ep}% with ${sp}%. By how many percentage points does its return lie **below** the capital market line?`,
      conventions: [LINE],
      hints: ['What does the line promise at the risk of this fund?', 'Compare the two returns.'],
      working: [
        { title: 'Price of risk', text: `(${m} − ${plain(rf)}) ÷ ${s} = ${plain(slope(m, rf, s))}` },
        { title: `Line at ${sp}%`, text: `${plain(rf)} + ${plain(slope(m, rf, s))} × ${sp} = ${rate(line)}` },
        { title: 'Gap', text: `${rate(line)} − ${ep}% = ${rate(answer)}` },
      ],
      explanation: `The fund promises ${plain(answer, 2)} percentage ${plain(answer, 2) === '1' ? 'point' : 'points'} less than the market and ${sp > s ? 'a loan' : 'a deposit'} would promise at the same risk. It is not efficient. Yet it may be fairly priced: a part of its risk can be spread away and earns no reward.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(m - ep), 'Compared it with the market portfolio.', `The market has a risk of ${s}%, and the fund ${sp}%.`),
        err(Math.abs((m * sp) / s - ep), 'Scaled the whole return of the market.', 'The line starts at the risk-free rate, and not at nil.'),
        err(Math.abs(((m - rf) * sp) / s - ep), 'Left out the risk-free rate.', 'The line is risk-free rate + price of risk × risk.'),
        err(Math.abs(rf + ((m - rf) * s) / sp - ep), 'Turned the two risks round.', 'Extra return × risk of the fund ÷ risk of the market.'),
        err(((m - rf) / s) * Math.abs(sp - s), 'Gave the distance between the fund and the market along the line.', 'The question compares two returns at the same risk.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [rf, m, s, e, sp] = percents(q) as [number, number, number, number, number];
    return geared(sp / s, m, rf) - e;
  },
});

const lend = figureTemplate({
  id: 'V30.money-to-lend-for-a-wanted-risk',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const s = rng.pick([15, 16, 18, 20, 24, 25]);
    const goal = rng.int(5, s - 2);
    const money = rng.int(4, 60) * LAKH;
    const answer = money * (1 - goal / s);
    if (Math.abs(answer - Math.round(answer)) > 1e-6 || goal * 2 === s) return null;
    const rf = rng.pick([5, 6, 7]);
    const m = rng.int(11, 16);
    return {
      text: `${pickPerson(rng)} has ${rupees(money)} for a market fund (expected return ${m}%, standard deviation ${s}%) and treasury bills at ${rf}%. The risk of the whole is to be ${goal}%. How much goes into **treasury bills**?`,
      hints: ['Risk of the whole = part in the fund × risk of the fund.', 'The rest goes into treasury bills.'],
      working: [
        { title: 'Part in the fund', text: `${goal} ÷ ${s} = ${plain(goal / s)}` },
        { title: 'Money in the fund', text: rupees(money - answer) },
        { title: 'Treasury bills', text: `${rupees(money)} − ${rupees(money - answer)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} are lent to the government. The expected return of the whole is ${rate(geared(goal / s, m, rf))}.`,
      answer,
      errors: keyed(rng, [
        err(money - answer, 'Gave the money in the fund.', 'The question asks for treasury bills.'),
        err(money * (1 - (goal / s) ** 2), 'Compared variances.', 'With a safe partner, the standard deviation itself grows evenly with the part in the fund.'),
        err((money * goal) / 100, 'Took the wanted risk as the part of the money.', 'The part in the fund is wanted risk ÷ risk of the fund.'),
        err(money * (1 - goal / (goal + s)), 'Divided by the sum of both risks.', 'The part in the fund is wanted risk ÷ risk of the fund.'),
      ], 2),
    };
  }),
  check: (q) => {
    const money = grab(q, /₹ ([\d,]+)/);
    const [, s, , goal] = percents(q) as [number, number, number, number];
    return Math.round((money * (s - goal)) / s);
  },
});

const borrow = figureTemplate({
  id: 'V30.loan-for-a-wanted-return',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const rf = rng.pick([5, 6, 7]);
    const m = rf + rng.pick([4, 5, 6, 8, 10]);
    const y = rng.pick([1.2, 1.25, 1.3, 1.4, 1.5, 1.6, 1.75]);
    const goal = geared(y, m, rf);
    const money = rng.int(4, 60) * LAKH;
    const answer = money * (y - 1);
    const s = rng.int(15, 24);
    return {
      text: `${pickPerson(rng)} has ${rupees(money)} and wants an expected return of ${rate(goal)} on this own money. A market fund promises ${m}% with a standard deviation of ${s}%. Money can be borrowed at ${rf}%. How large must the loan be?`,
      conventions: [NO_COSTS],
      hints: [`Each rupee that is borrowed adds ${m}% − ${rf}%.`, 'Part in the fund = (goal − rate of the loan) ÷ (return of the fund − rate of the loan).'],
      working: [
        { title: 'Part in the fund', text: `(${plain(goal)} − ${rf}) ÷ (${m} − ${rf}) = ${plain(y)}` },
        { title: 'Loan', text: `${plain(y - 1)} × ${rupees(money)} = ${rupees(answer)}` },
      ],
      explanation: `With a loan of ${rupees(answer)}, the fund holds ${rupees(money + answer)}. The risk on the own money rises to ${plain(y)} × ${s}% = ${rate(y * s)}.`,
      answer,
      errors: keyed(rng, [
        err(money * (goal / m - 1), 'Divided the goal by the return of the fund.', `The loan costs ${rf}%, so each borrowed rupee adds only ${m - rf}%.`),
        err(money * y, 'Gave all the money in the fund.', 'The own money is a part of it.'),
        err((money * (goal - m)) / rf, 'Divided the missing return by the rate of the loan.', `Each borrowed rupee adds ${m}% − ${rf}%.`),
        err((money * (goal - rf)) / m, 'Divided by the whole return of the fund.', 'The interest on the loan has to be taken off below too.'),
      ], 2),
    };
  }),
  check: (q) => {
    const money = grab(q, /₹ ([\d,]+)/);
    const [goal, m, , rf] = percents(q) as [number, number, number, number];
    return Math.round((money * (goal - m)) / (m - rf));
  },
});

const badYear = figureTemplate({
  id: 'V30.bad-year-with-a-loan',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const own = rng.pick([5, 8, 10, 12, 15, 20]) * LAKH;
    const part = rng.pick([0.25, 0.4, 0.5, 0.6, 0.75]);
    const loan = own * part;
    const fall = rng.int(8, 30);
    const i = rng.int(6, 10);
    const answer = (1 + part) * fall + part * i;
    return {
      text: `${pickPerson(rng)} puts ${rupees(own)} of own money and a loan of ${rupees(loan)} at ${i}% into a market fund. In the year that follows, the fund loses ${fall}%. Which percentage of the own money is lost?`,
      conventions: [NO_COSTS, 'The interest is paid at the end of the year.'],
      hints: ['The fund loses on all the money in it.', 'The interest has to be paid in any case.'],
      working: [
        { title: 'Loss of the fund', text: `${fall}% of ${rupees(own + loan)} = ${rupees(((own + loan) * fall) / 100)}` },
        { title: 'Interest', text: `${i}% of ${rupees(loan)} = ${rupees((loan * i) / 100)}` },
        { title: 'On the own money', text: `${rupees((own * answer) / 100)} ÷ ${rupees(own)} = ${rate(answer)}` },
      ],
      explanation: `${rate(answer)} of the own money is gone, though the fund lost only ${fall}%. A loan works in both directions, and it also costs interest.`,
      answer,
      errors: keyed(rng, [
        ...rng.shuffle([
          err((1 + part) * (fall + i), 'Charged interest on all the money in the fund.', 'Only the loan costs interest.'),
          err((1 + part) * fall + i, 'Charged interest on the whole own money.', `The loan is only ${plain(part * 100)}% of the own money.`),
        ]).slice(0, rng.int(0, 2)),
        err((1 + part) * fall, 'Forgot the interest.', 'The lender is paid, whatever the fund does.'),
        err((1 + part) * fall - part * i, 'Took the interest off the loss.', 'Interest on a loan makes the loss larger.'),
        err(fall + part * i, 'Let the loss fall on the own money alone.', 'The borrowed money in the fund loses as well.'),
        err(answer / (1 + part), 'Divided by all the money in the fund.', 'The question asks for the part of the own money.'),
        err(fall + i, 'Added the two rates.', 'They belong to different sums.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [own, loan] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number];
    const [i, fall] = percents(q) as [number, number];
    return 100 - (((own + loan) * (100 - fall)) / 100 - loan * (1 + i / 100)) / (own / 100);
  },
});

const dearLoan = figureTemplate({
  id: 'V30.return-with-a-dearer-loan',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const lending = rng.pick([5, 5.5, 6]);
    const loan = lending + rng.int(4, 9) / 2;
    const [e, s] = [rng.int(12, 18), rng.int(14, 22)];
    const y = rng.pick([1.2, 1.25, 1.4, 1.5, 1.6]);
    const goal = y * s;
    const answer = geared(y, e, lending, loan);
    if (Math.abs(goal - Math.round(goal)) > 1e-9 || e - loan < 1.5) return null;
    const p = pickFunds(rng, 1)[0] as string;
    return {
      text: `Deposits pay ${rate(lending)}, but loans cost ${rate(loan)}. ${p} is the best risky fund for borrowers. It promises ${e}% with a standard deviation of ${s}%. Which expected return does an investor reach at a risk of ${plain(goal)}%?`,
      conventions: [NO_COSTS],
      hints: [`Is ${plain(goal)}% more or less than the risk of the fund? This decides which rate counts.`, 'Part in the fund = wanted risk ÷ risk of the fund.'],
      working: [
        { title: 'Part in the fund', text: `${plain(goal)} ÷ ${s} = ${plain(y)}, so ${plain((y - 1) * 100)}% of the own money is borrowed` },
        { title: 'Expected return', text: `${plain(y)} × ${e} − ${plain(y - 1)} × ${plain(loan)} = ${rate(answer)}` },
      ],
      explanation: `${rate(answer)}. Beyond the risk of the fund, each further point of risk brings only (${e} − ${plain(loan)}) ÷ ${s} = ${plain(slope(e, loan, s), 2)} ${plain(slope(e, loan, s), 2) === '1' ? 'point' : 'points'}. On the way there it was (${e} − ${plain(lending)}) ÷ ${s} = ${plain(slope(e, lending, s), 2)}.`,
      answer,
      errors: keyed(rng, [
        err(geared(y, e, lending), 'Took the rate of deposits for the loan.', 'A borrower pays the higher rate.'),
        err(y * e, 'Left the interest out.', 'The borrowed money has its price.'),
        err(e - (y - 1) * loan, 'Took the interest off the return of the own money alone.', 'The borrowed money earns the return of the fund as well.'),
        err(y * e - loan, 'Charged the interest on the whole own money.', `Only ${plain((y - 1) * 100)}% of the own money is borrowed.`),
      ], 2),
    };
  }),
  check: (q) => {
    const [, loan, e, s, goal] = percents(q) as [number, number, number, number, number];
    return loan + ((e - loan) * goal) / s;
  },
});

const twoLines = figureTemplate({
  id: 'V30.best-return-with-two-rates',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const lending = rng.pick([5, 6]);
    const loan = lending + rng.int(4, 8) / 2;
    const [e1, s1] = [rng.int(11, 13), rng.int(12, 16)];
    const [e2, s2] = [e1 + rng.int(2, 4), s1 + rng.int(5, 10)];
    // The first fund is best beside a deposit, the second beside a loan, and the curve between them is bent.
    if (slope(e1, lending, s1) <= slope(e2, lending, s2) + 0.02 || slope(e2, loan, s2) <= slope(e1, loan, s1) + 0.02) return null;
    const low = rng.bool();
    const goal = low ? rng.int(5, s1 - 2) : rng.int(s2 + 3, s2 + 14);
    const answer = low ? lending + slope(e1, lending, s1) * goal : loan + slope(e2, loan, s2) * goal;
    const [p, q] = pickFunds(rng, 2) as [string, string];
    return {
      text: `Deposits pay ${lending}%, loans cost ${rate(loan)}. An investor may hold **one** of two funds, with a deposit or a loan beside it. What is the highest expected return that can be had at a risk of ${goal}%?`,
      tables: [table(['Fund', 'Expected return', 'Standard deviation'], [[p, `${e1}%`, `${s1}%`], [q, `${e2}%`, `${s2}%`]])],
      conventions: [NO_COSTS],
      hints: [`Does a risk of ${goal}% call for a deposit or for a loan?`, 'Compare the slopes of both funds, each with the rate that counts here.'],
      working: [
        { title: 'Rate that counts', text: low ? `${goal}% is below the risk of both funds: a deposit at ${lending}%` : `${goal}% is above the risk of both funds: a loan at ${rate(loan)}` },
        { title: 'Slopes', text: [[p, e1, s1], [q, e2, s2]].map(([n, e, s]) => `${n}: (${e} − ${plain(low ? lending : loan)}) ÷ ${s} = ${plain(slope(e as number, low ? lending : loan, s as number))}`).join('; ') },
        { title: 'Highest return', text: `${plain(low ? lending : loan)} + ${plain(low ? slope(e1, lending, s1) : slope(e2, loan, s2))} × ${goal} = ${rate(answer)}` },
      ],
      explanation: `${low ? p : q} is the better partner here, and ${rate(answer)} can be reached. With two rates there is no single best fund: careful investors hold ${p} with a deposit, bold ones ${q} with a loan.`,
      answer,
      errors: keyed(rng, [
        err(low ? lending + slope(e2, lending, s2) * goal : loan + slope(e1, loan, s1) * goal, 'Took the other fund.', 'Its line is less steep with the rate that counts here.'),
        err(low ? loan + slope(e1, loan, s1) * goal : lending + slope(e2, lending, s2) * goal, `Took the rate of ${low ? 'loans' : 'deposits'}.`, low ? 'At this risk nothing is borrowed.' : 'At this risk money has to be borrowed.'),
        err(low ? (e1 * goal) / s1 : (e2 * goal) / s2, 'Scaled the whole return with the risk.', 'The rate of the deposit or of the loan has to be counted as well.'),
        err(low ? lending + slope(e2, loan, s2) * goal : loan + slope(e1, lending, s1) * goal, 'Mixed the two lines.', 'Start and slope of a line belong to the same rate and the same fund.'),
      ], 2),
    };
  }, 40),
  check: (q) => {
    const [lending, loan, goal] = percents(q) as [number, number, number];
    const [e, s] = [columnOf(q, 1), columnOf(q, 2)];
    return Math.max(...e.map((x, i) => geared(goal / at(s, i), x, lending, loan)));
  },
});

const highestRate = figureTemplate({
  id: 'V30.highest-loan-rate-that-still-pays',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const s1 = rng.pick([10, 12, 15, 16, 20]);
    const y = rng.pick([1.25, 1.4, 1.5, 1.6, 1.75, 2]);
    const s2 = s1 * y;
    const e1 = rng.int(11, 15);
    const e2 = e1 + rng.int(3, 12) / 2;
    const answer = (y * e1 - e2) / (y - 1);
    if (Math.abs(s2 - Math.round(s2)) > 1e-9 || answer < 5 || answer > e1 - 1) return null;
    const [p, q] = pickFunds(rng, 2) as [string, string];
    return {
      text: `An investor wants a risk of ${plain(s2)}%. ${q} has just this standard deviation and promises ${rate(e2)}. ${p} promises ${e1}% with ${s1}%, and its risk can be raised with a loan. Up to which rate of interest is ${p} with a loan at least as good as ${q}?`,
      conventions: [NO_COSTS],
      hints: [`How much of the own money has to be borrowed to bring ${p} to ${plain(s2)}%?`, 'At the highest rate, both ways promise the same return.'],
      working: [
        { title: `Part in ${p}`, text: `${plain(s2)} ÷ ${s1} = ${plain(y)}, so ${plain((y - 1) * 100)}% of the own money is borrowed` },
        { title: 'Return before interest', text: `${plain(y)} × ${e1} = ${rate(y * e1)}` },
        { title: 'Highest rate', text: `(${plain(y * e1)} − ${plain(e2)}) ÷ ${plain(y - 1)} = ${rate(answer)}` },
      ],
      explanation: `Up to ${rate(answer)}. If the loan costs less, ${p} with a loan promises more than ${q} at the same risk. If it costs more, ${q} is the better choice.`,
      answer,
      errors: keyed(rng, [
        err(y * e1 - e2, 'Did not divide by the part that is borrowed.', `The interest is paid on ${plain((y - 1) * 100)}% of the own money only.`),
        err((y * e1 - e2) / y, 'Divided by all the money in the fund.', 'Interest is paid on the loan only.'),
        err(e1, `Took the return of ${p} as the limit.`, `At this rate a loan would add risk and no return, while ${q} promises more.`),
        err(e2 - e1, 'Gave the gap between the two returns.', 'This is what a loan has to add, and not what it may cost.'),
        err((e1 + e2) / (2 * y), 'Averaged the returns and divided by the part.', 'Set the returns of both ways equal at the same risk.'),
      ], 2),
    };
  }, 40),
  check: (q) => {
    const [s2, e2, e1, s1] = percents(q) as [number, number, number, number];
    // At the limit, the line from the loan rate runs through both funds.
    return (e1 * s2 - e2 * s1) / (s2 - s1);
  },
});

export const lineTemplates: Template[] = [riskFor, hiddenRate, gapToLine, lend, borrow, badYear, dearLoan, twoLines, highestRate].map((t) => twoMarks(t as Template));
