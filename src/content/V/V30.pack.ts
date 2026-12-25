/**
 * V30 Efficient frontier and capital market line: the topic pack. What can be had and what a person likes, the best risky
 * mixture beside a risk-free rate, the capital market line, and lending and borrowing at one rate and at two.
 */
import { bestRiskyWeights, bestShare, covarianceMatrix, geared, leastRiskWeights, portfolioReturn, portfolioRisk, slope, utility } from '@/engine/investment/portfolio';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { touchingLine } from './V30.drawing';

const T = 'V30';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'What can be had: feasible and efficient', oneLiner: 'Efficient: no other portfolio is better on one count and as good on the other.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'What a person likes: indifference curves', oneLiner: 'Utility figure = expected return − variance ÷ risk tolerance.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'The risk-free rate and the steepest line', oneLiner: 'Slope = (return − risk-free rate) ÷ risk. The steepest line beats all others.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'The best risky mixture', oneLiner: 'Extra return ÷ covariance with the mixture is the same for every share in it.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'The capital market line', oneLiner: 'Return = risk-free rate + price of risk × standard deviation, for efficient portfolios only.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Lending and borrowing', oneLiner: 'Risk of the whole = part in the market portfolio × its risk.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Two different rates', oneLiner: 'If loans cost more than deposits pay, there are two lines and two best mixtures.', links: ['c6', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** Two unrelated shares and a risk-free rate of 6%. */
export const DUO = { e: [9, 14], s: [15, 30], r: 0, safe: 6, loan: 8 };
export const MATRIX = covarianceMatrix(DUO.s, [[1, DUO.r], [DUO.r, 1]]);
const spot = (w: readonly number[]) => ({ risk: portfolioRisk(w, MATRIX), ret: portfolioReturn(w, DUO.e) });
export const bestAt = (rate: number) => { const w = bestRiskyWeights(DUO.e, rate, MATRIX); return { w: w[0] as number, ...spot(w) }; };
export const M = bestAt(DUO.safe);
/** The best mixture for borrowers when loans cost more. */
export const B = bestAt(DUO.loan);
const lowest = leastRiskWeights(MATRIX);
export const L = { w: lowest[0] as number, ...spot(lowest) };
export const K = slope(M.ret, DUO.safe, M.risk);
/** A careful and a bold person on the line. */
export const PEOPLE = [54, 126].map((t) => {
  const y = bestShare(M.ret, DUO.safe, M.risk ** 2, t);
  const e = geared(y, M.ret, DUO.safe);
  return { t, y, e, risk: y * M.risk, u: utility(e, (y * M.risk) ** 2, t) };
});
const d = (x: number, k = 1) => toDecimals(x, k);
const curve = Array.from({ length: 21 }, (_, i) => spot([1 - i / 20, i / 20]));

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the example, someone wants an expected return of 10% with as little risk as possible. Which way is best?',
    hints: ['Mixture L also promises 10%. What does the line offer?'],
    working: 'On the line: (10 − 6) ÷ (11 − 6) = 80% in M. Risk: 0.8 × 15% = 12%. Mixture L has 13.4%.',
    explanation: '80% in M and 20% in the deposit, with a risk of 12%. Once a risk-free rate exists, even the calmest risky mixture is beaten.',
    choices: [
      ['Mixture L, as no risky mixture has less risk', 'Forgot the deposit.', 'L has a risk of 13.4%. The line needs only 12% for the same return.', 'key'],
      '80% in M and 20% in the deposit',
      ['80% in P and 20% in Q, as these are safer than M', 'Named mixture L in other words.', 'These are the weights of L, with a risk of 13.4%.'],
      ['50% in Q and 50% in the deposit', 'Put the deposit beside the wrong mixture.', 'This promises 10% too, but with a risk of 15%.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Loans now cost 8%. A bold person holds 150% of the own money in mixture B (12%, risk 19%). What is the expected return?',
    hints: ['Half of the own money is borrowed.'],
    working: '1.5 × 12 − 0.5 × 8 = 14%. The risk is 1.5 × 19 = 28.5%.',
    explanation: '14%, at a risk of about 28.5%. Mixture M with a larger loan would promise only 13.7% at this risk.',
    choices: [
      ['18%', 'Left out the interest.', 'The lender wants 8% on half of the own money.', 'key'],
      ['15%', 'Charged the rate of the deposit.', 'A borrower pays 8%, and not 6%.'],
      ['10%', 'Took the whole 8% off.', 'Only half of the own money is borrowed: 0.5 × 8 = 4%.'],
      '14%',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'Two questions are often mixed up: what **can** be had, and what does a person **like**? Keep them apart.',
      '',
      '**What can be had.** Put every portfolio into a diagram, with the risk across and the expected return upwards. All points together are the **feasible set**. A portfolio is beaten if another one has at least as much return and no more risk, and is better on one count. Those that nobody beats form the **efficient frontier**.',
      '',
      '**What a person likes.** An **indifference curve** joins points that one person likes equally well. It slopes upwards, as more risk must be paid for with more return. A common rule turns this into a figure:',
      '- **Utility figure = expected return − variance ÷ risk tolerance**, with returns in percent',
      '',
      'Many texts use a **risk aversion** A in its place: utility = expected return − ½ × A × variance, with returns as decimals (12% is 0.12). It is the same rule, with tolerance = 200 ÷ A. A tolerance of 50 is an A of 4. A careful person has a **low** tolerance and a **high** A.',
      '',
      'Think of a menu and a taste. The securities write the menu, and the person orders. The best choice lies where the highest indifference curve just touches the frontier.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two shares and a bank',
    md: [
      `Share P promises 9% with a risk of 15%, Share Q 14% with 30%. Their correlation is nil. A bank takes deposits and gives loans at ${DUO.safe}%.`,
      '',
      '**Best risky mixture M.** Take the risk-free rate off: 3% and 8% are left. This is the **extra return**, also called excess return. The covariance is nil here, so:',
      '- P: 3 × 900 = 2,700',
      '- Q: 8 × 225 = 1,800',
      `- Weights: 2,700 ÷ 4,500 = **${d(M.w * 100, 0)}% in P** and 40% in Q`,
      `- Return: 0.6 × 9 + 0.4 × 14 = **${d(M.ret, 0)}%**. Risk: √(81 + 144) = **${d(M.risk, 0)}%**`,
      '',
      `**The line.** Slope = (11 − 6) ÷ 15 = **0.33** points of return for each point of risk. P alone gives 0.20, and Q alone 0.27.`,
      'M has the same risk as P, and two points more return. All investors with these estimates hold M. The only question left is how much of it.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: touchingLine(curve, DUO.safe, M, L),
    alt: 'A diagram with risk across and expected return upwards. A curve runs from Share P (15%, 9%) to the left to mixture L with the least risk (13.4%, 10%), then up through mixture M (15%, 11%) to Share Q (30%, 14%). A broken straight line starts at 6% on the upward axis, touches the curve at M and goes on above it. The part left of M is marked lending, the part right of M borrowing.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'From the best mixture to your own portfolio',
    steps: [
      { title: 'Weights of the best mixture', md: 'Figure for A = extra return of A × variance of B − extra return of B × covariance. Do the same for B, and divide each by the sum. With a correlation of 0.25 in the example, P would get 1,800 ÷ 3,262.5 = 55.2%.' },
      { title: 'Test', md: 'Extra return ÷ covariance with the mixture must be equal for all shares. In M: P 3 ÷ 135 and Q 8 ÷ 360, both 0.0222.' },
      { title: 'If all agree', md: 'When everybody uses the same estimates, everybody holds the same risky mixture. It must then be the **market portfolio**: every risky asset, by its market value.' },
      { title: 'Capital market line', md: '**Return = risk-free rate + (return of the market − risk-free rate) ÷ risk of the market × risk of the portfolio.** It holds for efficient portfolios only.' },
      { title: 'Lend', md: 'Risk wanted: 9%. Put 9 ÷ 15 = 60% into M and 40% into the bank. Return: 6 + 0.6 × 5 = 9%.' },
      { title: 'Borrow', md: 'Risk wanted: 21%. Put 21 ÷ 15 = 140% into M, with a loan of 40% of the own money. Return: 1.4 × 11 − 0.4 × 6 = 13%.' },
      { title: 'How much is right for you?', md: 'Best part in M = tolerance × extra return ÷ (2 × variance). The next table shows two people.' },
    ],
  },
  {
    type: 'example',
    title: 'One mixture, two people, and a dearer loan',
    md: [
      'A careful person has a risk tolerance of 54, a bold one of 126. Both hold M, but in different amounts.',
      '',
      `**Now loans cost ${DUO.loan}%**, while the deposit still pays 6%. Nothing changes for the careful person. The bold one has to start again with ${DUO.loan}%:`,
      '- P: (9 − 8) × 900 = 900. Q: (14 − 8) × 225 = 1,350',
      `- Mixture B: **40% in P, 60% in Q**. Return ${d(B.ret, 0)}%, risk √360 = ${d(B.risk, 1)}%`,
      '',
      '**Two rates, three groups:**',
      '- Careful people hold M with a deposit.',
      '- Bold people hold B with a loan.',
      '- People in between hold a mixture between M and B, without bank.',
    ].join('\n'),
    table: {
      caption: 'Both at one rate of 6%',
      head: ['Tolerance', 'Part in M', 'Expected return', 'Risk', 'Utility figure'],
      rows: PEOPLE.map((p) => [d(p.t, 0), `${d(p.y * 100, 0)}%`, `${d(p.e, 0)}%`, `${d(p.risk, 0)}%`, d(p.u, 1)]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'What each investor should hold',
      head: ['Situation', 'Edge of what can be had', 'Best risky holding'],
      rows: [
        ['No risk-free rate at all', 'The curve from the least-risk point upwards', 'Depends on the person'],
        ['Lending and borrowing at one rate', 'One straight line', 'The same mixture for all'],
        ['Lending only', 'The line up to M, then the curve', 'M for careful people, points above it for bold ones'],
        ['Loans dearer than deposits', 'Line, piece of the curve, flatter line', 'M, or B, or a mixture between them'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why do a careful aunt and a bold nephew buy the same shares?**',
      'It seems natural to give calm shares to the careful and lively ones to the bold. But calm shares alone are a poor way to be safe.',
      'Each share has a price in risk: what does it add to the whole, and what does it bring? The best mixture makes this trade as good as it can be. Nobody has a reason to accept a worse one.',
      'The level of risk is then set with the bank. The aunt lends a large part, the nephew borrows. The two decisions are separate: **first the mixture, then the amount**.',
      'In real life loans are dearer, estimates differ, and some people must hold certain shares. So the rule is a guide and not a law.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Feasible set', 'All portfolios that can be built from the given securities.', 'Every mixture of P and Q, from 100% P to 100% Q.', 'Taking it for the good ones only.'),
  card('c1', 'Efficient portfolio', 'No other one has more return with no more risk, or less risk with no less return.', '11% at 15% beats 9% at 15%.', 'Taking the highest return ÷ risk.'),
  card('c1', 'Where the frontier starts', 'At the portfolio with the least risk. The part below it is not efficient.', 'L: 80% P, 20% Q, risk 13.4%.', 'Letting it start at the calmest single share.'),
  card('c2', 'Indifference curve', 'Points of risk and return that one person likes equally well. It slopes upwards.', '7.5% for sure, or 9% with a risk of 9%, at a tolerance of 54.', 'Letting two curves of one person cross.'),
  card('c2', 'Utility figure', 'Expected return − variance ÷ risk tolerance, with returns in percent.', '9 − 81 ÷ 54 = 7.5.', 'Using the standard deviation.'),
  card('c2', 'Utility with a risk aversion A', 'Expected return − ½ × A × variance, with returns as decimals. Tolerance in percent terms = 200 ÷ A. Best part in a risky fund = extra return ÷ (A × variance).', 'A = 4, 12% and 20%: 0.12 − 2 × 0.04 = 0.04, or 4%.', 'Putting percent figures into this form.'),
  card('c2', 'Steep or flat curves?', 'Careful people have steep curves: each point of risk must bring much return.', 'Tolerance 54: steeper than at 126.', 'Taking steep curves for a love of risk.'),
  card('c2', 'Best part in a risky fund', 'Tolerance × extra return ÷ (2 × variance).', '54 × 5 ÷ 450 = 60%.', 'Leaving out the 2.'),
  card('c3', 'Safe asset in the diagram', 'A point on the upward axis. Mixtures with it lie on a straight line.', '60% in M, 40% at 6%: 9% at a risk of 9%.', 'Drawing a curve to it.'),
  card('c3', 'Slope of a line from the risk-free rate', '(Expected return − risk-free rate) ÷ standard deviation.', '(11 − 6) ÷ 15 = 0.33.', 'Dividing the whole return by the risk.'),
  card('c3', 'Best single partner for a deposit', 'The fund with the steepest line, whatever risk is wanted.', '0.27 for Q beats 0.20 for P.', 'Choosing a calm fund for a careful person.'),
  card('c4', 'Weights of the best risky mixture', 'A: extra return of A × variance of B − extra return of B × covariance. The same for B. Divide by the sum.', '2,700 : 1,800 gives 60% and 40%.', 'Using returns before the risk-free rate is taken off.'),
  card('c4', 'Test of the best mixture', 'Extra return ÷ covariance with the mixture is equal for all shares.', '3 ÷ 135 = 8 ÷ 360.', 'Testing for equal covariances. That is the least-risk mixture.'),
  card('c4', 'A higher risk-free rate', 'The point of touch moves up the curve, to more return and more risk.', 'From 6% to 8%: 60% in P becomes 40%.', 'Keeping the old weights.'),
  card('c5', 'Capital market line', 'Risk-free rate + (market return − risk-free rate) ÷ market risk × risk of the portfolio.', '6 + 0.33 × 21 = 13%.', 'Using it for a single share.'),
  card('c5', 'Price of risk', 'Slope of the capital market line.', '0.33 points of return for each point of risk.', 'Mixing it up with market return − risk-free rate.'),
  card('c5', 'Market portfolio', 'Every risky asset with a weight by its market value. All investors would hold it if they agreed.', 'A firm with 3% of all value has a weight of 3%.', 'Giving each share the same weight.'),
  card('c6', 'Lending', 'A part of the money earns the risk-free rate. Risk = part in the market × its risk.', '60% in M: risk 9%.', 'Averaging two risks with a covariance.'),
  card('c6', 'Borrowing', 'More than the own money is in the market. Return = part × return − loan × rate.', '1.4 × 11 − 0.4 × 6 = 13%.', 'Forgetting the interest.'),
  card('c6', 'Separation', 'First the best risky mixture, the same for all. Then how much of it, for each person.', 'Aunt 60%, nephew 140%.', 'Letting the person’s taste choose the shares.'),
  card('c7', 'Loans dearer than deposits', 'Two lines, two points of touch, and a piece of the curve between them.', 'M for 6%, B for 8%.', 'Drawing one line through both rates.'),
  card('c7', 'When does a loan pay?', 'Only if the fund promises more than the loan costs.', '12% against 8%.', 'Comparing the loan with the deposit.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Share P (9%, risk 15%) and Share Q (14%, risk 30%) have a correlation of nil. There is no risk-free rate, and short sales are not allowed. Which portfolio is **not** efficient?',
    hints: ['Where does the mixture with the least risk lie?'],
    working: 'Least risk: weight of P = 900 ÷ 1,125 = 80%. A mixture with more of P has less return and more risk.',
    explanation: '90% in P: return 9.5%, risk √(182.25 + 9) = 13.8%. With 80% in P it is 10% at 13.4%.',
    choices: [
      ['100% in Q', 'Dropped it for its high risk.', 'Nothing else promises 14%.', 'key'],
      ['80% in P and 20% in Q', 'Dropped the start of the frontier.', 'It has the least risk of all.'],
      '90% in P and 10% in Q',
      ['50% in P and 50% in Q', 'Looked for the best and not for the beaten.', 'It promises 11.5% at a risk of 16.8%. No other mixture is better on both counts.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'Someone likes a sure 7% just as much as a fund with 10% expected and a standard deviation of 12%. Would the same person swap the sure 7% for a fund with 13% and 18%? (Utility figure = return − variance ÷ tolerance.)',
    hints: ['The first sentence tells the tolerance.'],
    working: '10 − 144 ÷ t = 7, so t = 48. Second fund: 13 − 324 ÷ 48 = 6.25.',
    explanation: 'No. The second fund is worth a sure 6.25% to this person. Its risk is only half as high again, but the charge for it grows with the square.',
    choices: [
      ['Yes, as 3 points more return pay for 6 points more risk', 'Went on in a straight line: 3 points of return for 12 points of risk.', 'The charge rises from 3 to 6.75 points, as it follows the variance.', 'key'],
      ['Yes, as its utility figure is 11.5', 'Divided the standard deviation by 12.', 'The variance is divided by the tolerance of 48.'],
      ['It makes no difference, as both funds are efficient', 'Mixed up the menu and the taste.', 'Efficient funds can be worth very different amounts to one person.'],
      'No, as it is worth only 6.25% to this person',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Shares P (9%, risk 15%) and Q (14%, risk 30%) are unrelated, and the risk-free rate is 6%. Someone holds half in each. How can the reward for risk be raised?',
    hints: ['Extra return ÷ covariance with the mixture, for each share.'],
    working: 'Covariance with the mixture: P 0.5 × 225 = 112.5, Q 0.5 × 900 = 450. P: 3 ÷ 112.5 = 0.0267. Q: 8 ÷ 450 = 0.0178.',
    explanation: 'More of P. It brings more extra return for each unit of risk that it adds. At 60% in P both figures are equal.',
    choices: [
      ['More of Q, as its slope of 0.27 is higher than 0.20', 'Judged each share alone.', 'Within a mixture, the covariance with the whole counts.', 'key'],
      'More of P, up to 60%',
      ['More of P, up to 80%', 'Went on to the least-risk mixture.', 'There the slope is 4 ÷ 13.4 = 0.30, below 0.33.'],
      ['Not at all, as halves are best for unrelated shares', 'Took a rule for equal risks and returns.', 'The two shares differ in both.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The risk-free rate is 6%. The market portfolio promises 12% with a risk of 20%. A fund keeps 60% in an exact copy of the market and 40% in treasury bills, and promises 9%. What is the best explanation?',
    hints: ['What does the line promise at the risk of this fund?'],
    working: 'Risk: 0.6 × 20 = 12%. Line: 6 + 0.3 × 12 = 9.6%. Missing: 0.6 points.',
    explanation: 'The fund charges about 0.6% a year. Before charges it lies on the line, as it is made of the market and the safe asset only.',
    choices: [
      ['It holds own risk that has not been spread away', 'Used the usual reason for points below the line.', 'It holds nothing but the market and treasury bills.', 'key'],
      ['Its beta is lower than that of the market', 'Mixed up two lines.', 'The lower beta is already in the lower risk of 12%.'],
      'It charges about 0.6% a year for its work',
      ['Nothing is missing, as 0.6 × 12% + 0.4 × 6% is 9%', 'Made a slip.', '7.2 + 2.4 = 9.6%.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'An investor puts ₹ 10 lakh of own money and a loan of ₹ 5 lakh at 8% into a market fund. At which fall of the fund within one year is 40% of the own money gone?',
    hints: ['The loss of ₹ 4 lakh has two parts.'],
    working: 'Interest: ₹ 40,000. Loss in the fund: ₹ 4,00,000 − ₹ 40,000 = ₹ 3,60,000. ₹ 3,60,000 ÷ ₹ 15,00,000 = 24%.',
    explanation: 'At a fall of 24%. A lender may ask for more security long before that, and the fund then has to be sold at a bad time.',
    choices: [
      ['26.7%', 'Forgot the interest.', '₹ 40,000 of the loss come from the loan.', 'key'],
      ['40%', 'Forgot the loan.', 'The fund holds ₹ 15 lakh, so a fall of 40% costs ₹ 6 lakh.'],
      ['36%', 'Set the loss against the own money only.', 'The fund holds ₹ 15 lakh, and all of it falls.'],
      '24%',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Deposits pay 6%, loans cost 8%. For 6%, the best mixture of P and Q has 60% in P and a risk of 15%. For 8%, it has 40% in P and a risk of 19%. What should someone hold who wants a risk of 17%?',
    hints: ['Is a deposit or a loan of any use between 15% and 19%?'],
    working: 'A deposit only helps below 15%, a loan only above 19%. Between them the curve itself is the edge.',
    explanation: 'A mixture with between 40% and 60% in P, without deposit or loan. Both straight lines lie outside the reach of this person.',
    choices: [
      'A mixture with between 40% and 60% in P, and no bank',
      ['The first mixture, with a loan at 8%', 'Joined the wrong rate and mixture.', 'The first mixture is best for a rate of 6%.', 'key'],
      ['The second mixture, with a deposit at 6%', 'Joined the wrong rate and mixture.', 'The second mixture is best for a rate of 8%.'],
      ['Half in P and half in the deposit', 'Took a single share for a good partner.', 'Its risk is 7.5%, and its return 7.5%.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: the menu and the taste'),
  cardsLevel(T, 2, 'Cards: frontier and line'),
  questionLevel(T, 3, 'recognition', 'Where does it lie?', 10, 0.8, { templateIds: ['V30.where-does-it-lie', 'V30.match-terms-of-the-diagram', 'V30.efficient-ones-of-six', 'V30.tf-feasible-and-efficient'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Along the line', 8, 0.7, { templateIds: ['V30.risk-for-a-wanted-return', 'V30.more-return-at-the-same-risk', 'V30.money-to-lend-for-a-wanted-risk', 'V30.points-below-the-capital-market-line'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Loans and tastes', 10, 0.7, { templateIds: ['V30.loan-for-a-wanted-return', 'V30.bad-year-with-a-loan', 'V30.tolerance-at-which-two-funds-are-equal', 'V30.three-statements-on-indifference-curves'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Mixtures and the line', 10, 0.7, { templateIds: ['V30.best-mixture-of-unrelated-shares', 'V30.reward-for-risk-of-a-mixture', 'V30.return-with-a-dearer-loan', 'V30.true-of-the-capital-market-line'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Feasible set', definition: 'All portfolios that can be built from the given securities.' },
  { term: 'Efficient frontier', definition: 'The portfolios that no other one beats: the highest expected return for each level of risk.' },
  { term: 'Dominance', definition: 'One portfolio beats another if it is better on return or on risk and no worse on the other.' },
  { term: 'Indifference curve', definition: 'A line through all points of risk and return that one person likes equally well.' },
  { term: 'Risk tolerance', definition: 'How much variance a person accepts for one more point of expected return, in the rule return − variance ÷ tolerance.' },
  { term: 'Tangency portfolio', definition: 'The risky mixture with the highest extra return for each point of risk. The line from the risk-free rate touches the frontier there.' },
  { term: 'Market portfolio', definition: 'All risky assets together, each with a weight by its market value.' },
  { term: 'Capital market line', definition: 'The straight line of all efficient mixtures of the safe asset and the market portfolio.' },
  { term: 'Market price of risk', definition: 'The slope of the capital market line: extra return of the market ÷ its standard deviation.' },
  { term: 'Separation theorem', definition: 'The best risky mixture does not depend on a person’s taste. Only the amount lent or borrowed does.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M8',
    unitTitle: 'Portfolio theory and practice',
    title: 'Efficient frontier and capital market line',
    summary: 'Portfolios that can be had and those that nobody beats; indifference curves and utility figures; the risk-free rate and the steepest line; the best risky mixture of two securities; the capital market line and the price of risk; and lending and borrowing at one rate and at two.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
