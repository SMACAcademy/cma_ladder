/**
 * V29 Diversification: naive and Markowitz: the topic pack. Equal spreads and the risk that stays, correlations from +1
 * to −1, the safest mixture and when it exists, short sales, three securities, and what the Markowitz model needs.
 */
import { equalSpreadVariance } from '@/engine/investment/portfolio';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { fallingRisk } from './V29.drawing';

const T = 'V29';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Naive spreading: equal weights', oneLiner: 'Average variance ÷ n, plus average covariance × (1 − 1/n).', links: ['c2', 'c7'] },
  { id: 'c2', title: 'The risk that stays', oneLiner: 'Own risk fades with more holdings. The average covariance does not.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Correlation: +1, nil, −1 and between', oneLiner: 'The return is an average in any case. The risk depends on the correlation.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The safest mixture of two', oneLiner: 'It beats the calmer share only if the correlation is below lower risk ÷ higher risk.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Short sales', oneLiner: 'A weight below nil: borrowed shares are sold, and the money is used elsewhere.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Least risk with three and more', oneLiner: 'At least risk, every share has the same covariance with the portfolio.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'The Markowitz model and its limits', oneLiner: 'Good weights need good estimates, and there are very many of them.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Every share: 30%. Every pair: a correlation of 0.25. */
export const SEA = { risk: 30, r: 0.25 };
export const fundRisk = (n: number): number => Math.sqrt(equalSpreadVariance(n, SEA.risk ** 2, SEA.r * SEA.risk ** 2));
export const FLOOR = SEA.risk * Math.sqrt(SEA.r);
/** Two shares, 12% and 20%. */
export const TWO = { a: 12, b: 20, ea: 9, eb: 14 };
export const safest = (r: number): { w: number; risk: number } => {
  const c = r * TWO.a * TWO.b;
  const w = (TWO.b ** 2 - c) / (TWO.a ** 2 + TWO.b ** 2 - 2 * c);
  return { w, risk: Math.sqrt((w * TWO.a) ** 2 + ((1 - w) * TWO.b) ** 2 + 2 * w * (1 - w) * c) };
};
const d1 = (x: number) => toDecimals(x, 1);
const RS = [1, 0.6, 0.2, 0, -0.5, -1] as const;
const text = (r: number) => (r < 0 ? `−${-r}` : r > 0 ? (r === 1 ? '+1' : String(r)) : 'Nil');
const half = (r: number) => Math.sqrt(6 ** 2 + 10 ** 2 + 2 * 6 * 10 * r);
/** Without short sales a weight above one means: all in the calmer share. */
export const held = (r: number) => { if (r === 1) return { w: 1, risk: TWO.a }; const s = safest(r); return s.w >= 1 ? { w: 1, risk: TWO.a } : s; };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'In the example, the fund goes from 10 to 30 holdings. Its variance was 292.5. What is its standard deviation now?',
    hints: ['Variance = 225 + 675 ÷ n.'],
    working: '225 + 675 ÷ 30 = 247.5. √247.5 = 15.7%. Before: √292.5 = 17.1%.',
    explanation: 'About 15.7%. Three times as many holdings remove little more than one point.',
    choices: [
      ['5.7%, as the risk is divided by three', 'Let the whole risk fade with the number.', 'The covariances stay.', 'key'],
      ['9.9%, as √30 is 5.5 and √10 is 3.2', 'Took the shares to be unrelated.', 'The rule 1 ÷ √n holds for a correlation of nil only.'],
      'About 15.7%, not far from the floor',
      ['Exactly 15%, as 30 holdings reach the floor', 'Took the floor to be reached.', '675 ÷ 30 = 22.5 of own variance is still there.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Shares A (12%) and B (20%) of the example have a correlation of 0.7. Short sales are not allowed. What is the safest choice?',
    hints: ['Compare 0.7 with 12 ÷ 20.'],
    working: '12 ÷ 20 = 0.6. As 0.7 is higher, each rupee moved from A to B raises the risk.',
    explanation: 'All money in A. The formula gives a weight of about 112% for A, which would mean a short sale of B.',
    choices: [
      ['Half in each', 'Took spreading to help in any case.', 'Halves have a risk of 14.8%, above the 12% of A.', 'key'],
      'All money in A',
      ['62.5% in A and 37.5% in B', 'Used the weights for a correlation of −1.', 'They offset the swings only if the two move in opposite steps.'],
      ['All money in B', 'Chose the riskier share.', 'B alone has 20%.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'Do not put all your eggs into one basket: everybody knows this rule. But how many baskets are needed, and how much goes into each?',
      '',
      '**Naive spreading** uses a simple rule, such as the same sum for each of n holdings. In the matrix of the last topic, each cell then counts with 1/n × 1/n. There are n cells with variances and n × (n − 1) with covariances:',
      '- **Variance of the fund = average variance ÷ n + average covariance × (1 − 1/n)**',
      '- The same in other words: average covariance + (average variance − average covariance) ÷ n',
      '',
      'With more and more holdings, the second part fades to nothing. The **average covariance stays**. This is the floor, and it is what all shares have in common: market risk.',
      '',
      '**Markowitz spreading** looks at how the holdings move together, and works out the weights. For each expected return it looks for the mixture with the least variance.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: baskets on one sea',
    md: [
      'Sudha buys shares of firms along one coast. Each has a standard deviation of 30%, so a variance of 900. Any two have a correlation of 0.25, so a covariance of 0.25 × 900 = 225.',
      `- **One share:** risk 30%`,
      `- **5 shares:** 900 ÷ 5 + 225 × 0.8 = 360, so ${d1(fundRisk(5))}%`,
      `- **10 shares:** 900 ÷ 10 + 225 × 0.9 = 292.5, so ${d1(fundRisk(10))}%`,
      `- **Without end:** √225 = **${toDecimals(FLOOR, 0)}%**`,
      '',
      '**How many for a risk of at most 16%?** 225 + 675 ÷ n must be at most 256. So n is at least 675 ÷ 31 = 21.8: **22 shares**.',
      'Many baskets protect against a broken basket. They do not help if one storm sinks all ships on this sea.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: fallingRisk(fundRisk, FLOOR),
    alt: 'A curve of the risk of a fund against the number of equal holdings. It starts at 30% with one holding, falls steeply to about 19% with 5 and 17% with 10, and then flattens. A broken line at 15% marks the floor, which the curve never reaches.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Two shares at every correlation',
    md: [
      `Share A returns ${TWO.ea}% with a risk of ${TWO.a}%, Share B ${TWO.eb}% with ${TWO.b}%. Halves always return 11.5%. The table shows what the correlation does to the risk.`,
      '',
      '**Weight of A with the least risk** = (variance of B − covariance) ÷ (both variances − 2 × covariance).',
      '- **At −1** it becomes risk of B ÷ sum of both risks = 20 ÷ 32 = 62.5%. The two swings then cancel out, and a sure return is left.',
      '- **At nil** it becomes variance of B ÷ sum of both variances = 400 ÷ 544 = 73.5%.',
      '- **At +1** nothing is offset. The safest choice is A alone.',
      '',
      '**When does mixing beat the calmer share?** Only if the correlation is below **lower risk ÷ higher risk**, here 12 ÷ 20 = 0.6. The correlation need not be below nil.',
    ].join('\n'),
    table: {
      caption: 'A mixture of A and B, without short sales',
      head: ['Correlation', 'Risk of halves', 'Safest weight of A', 'Lowest risk'],
      rows: RS.map((r) => [text(r), `${d1(half(r))}%`, `${d1(held(r).w * 100)}%`, `${d1(held(r).risk)}%`]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Beyond two shares, and below nil',
    steps: [
      { title: 'Short sale', md: 'Borrow shares, sell them, and buy them back later. The weight is below nil. With 130% in P and −30% in Q, own money of ₹ 10 lakh buys P for ₹ 13 lakh.' },
      { title: 'Its return', md: '1.3 × return of P − 0.3 × return of Q. It may lie above the return of the best share.' },
      { title: 'Its risk', md: 'The squares stay above nil. The joint term changes its sign. A short sale of a share that moves with P can lower the risk.' },
      { title: 'Its danger', md: 'The price of Q may rise without end. The simple model also leaves out the deposit that lenders ask for.' },
      { title: 'Least risk with three shares', md: 'Multiply each row of the matrix by the weights. **At least risk all rows give the same figure**, and this is the variance. If one row is lower, move a little money to that share.' },
      { title: 'No correlations at all', md: 'Then weight × variance must be equal: the weights follow 1 ÷ variance.' },
      { title: 'All other returns', md: 'If short sales are allowed, the least-risk weights for all returns lie on one straight line. Two such portfolios are enough to mix all the others.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'What the Markowitz model takes for granted, and where it is weak',
      head: ['Assumption', 'In real life'],
      rows: [
        ['Only expected return and variance count', 'Rare heavy losses frighten more than a variance shows'],
        ['People dislike risk and want more return for it', 'Mostly true, but the wish changes with the mood of the market'],
        ['One period, the same for everybody', 'Money is needed at many dates'],
        ['No tax, no dealing costs, any fraction can be bought', 'Many small trades eat up the gain'],
        ['Returns, variances and covariances are known', 'They are estimated, and errors move the weights greatly'],
        ['n(n − 1) ÷ 2 covariances can be found', '100 securities need 4,950, besides 100 returns and 100 variances'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why may a simple rule beat a clever model?**',
      'The model picks the shares that look best on paper: a high return, a calm record, a loose tie to the rest. Some of them really are good. Others only look good because the estimate was too kind.',
      'The model cannot tell the two apart. It puts most money just where the errors are largest. Equal weights make no use of estimates, so they cannot be led astray by them.',
      'This does not make the model wrong. It teaches what to look for: loose ties, and no blind trust in one figure. Funds often set limits for each weight or use fewer estimates, as “Single index, multifactor and arbitrage pricing models” shows.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Naive diversification', 'Many holdings by a simple rule, such as equal sums, without a look at how they move together.', '₹ 10,000 in each of 25 shares.', 'Taking it to be useless. It removes most own risk.'),
  card('c1', 'Variance of an equal spread', 'Average variance ÷ n + average covariance × (1 − 1/n).', '900 ÷ 10 + 225 × 0.9 = 292.5.', 'Dividing the covariance by n as well.'),
  card('c1', 'Cells of the matrix', 'n cells with variances, n × (n − 1) with covariances.', '20 shares: 20 against 380.', 'Taking the variances to be the main part.'),
  card('c2', 'The floor of the risk', '√ of the average covariance. With equal risks: risk × √correlation.', '30% × √0.25 = 15%.', 'Risk × correlation.'),
  card('c2', 'How many holdings?', 'n = (variance − covariance) ÷ (goal² − covariance), rounded up.', '675 ÷ 31 = 21.8: 22 shares.', 'Rounding to the nearest number.'),
  card('c2', 'Many holdings of one trade', 'Their own risks move together, so little is removed.', 'Thirty builders in one city.', 'Counting names instead of dangers.'),
  card('c3', 'Correlation of +1', 'Risk of the mixture = average of the risks by weight. Nothing is offset.', 'Halves of 12% and 20%: 16%.', 'Expecting a gain from spreading.'),
  card('c3', 'Correlation of −1', 'Weight of A = risk of B ÷ sum of both risks. The risk is nil.', '20 ÷ 32 = 62.5%.', 'Using these weights at another correlation.'),
  card('c3', 'Correlation of nil', 'The squares alone add up. Weight of A = variance of B ÷ sum of both variances.', '400 ÷ 544 = 73.5%.', 'Taking nil to mean no gain from spreading.'),
  card('c3', 'Correlation and return', 'The expected return is the average by weight, whatever the correlation.', 'Halves of 9% and 14%: 11.5%.', 'Adjusting the return for the correlation.'),
  card('c4', 'Weight of A with the least risk', '(Variance of B − covariance) ÷ (sum of both variances − 2 × covariance).', '(400 − 48) ÷ (544 − 96) = 78.6%.', 'Putting the variance of A on top.'),
  card('c4', 'When mixing beats the calmer share', 'If the correlation is below lower risk ÷ higher risk.', 'Risks of 12% and 20%: below 0.6.', 'Asking for a correlation below nil.'),
  card('c4', 'Two shares with equal risks', 'Halves give the least risk at any correlation below 1.', 'Both at 20%, correlation 0.4: 16.7%.', 'Working out weights again for each correlation.'),
  card('c5', 'Short sale', 'Borrowed shares are sold and later bought back. The weight is below nil.', '−30%: ₹ 3 lakh sold short on ₹ 10 lakh of own money.', 'Reading −30% as a loss.'),
  card('c5', 'Return with a short sale', 'Weights still add up to 1: 1.3 × P − 0.3 × Q.', '1.3 × 15 − 0.3 × 8 = 17.1%.', 'Adding the return of the share sold short.'),
  card('c5', 'Joint term with a short sale', 'It has the opposite sign of the covariance.', '2 × 1.4 × (−0.4) × covariance.', 'Taking the square of the short sale off.'),
  card('c6', 'Test for least risk', 'Each row of the matrix × the weights gives the same figure.', 'Rows of 100, 100, 100: found. Variance 100.', 'Testing whether the parts of the risk are equal.'),
  card('c6', 'Unrelated shares', 'Weights follow 1 ÷ variance.', 'Risks of 10%, 20%, 20%: 4 : 1 : 1.', 'Using 1 ÷ standard deviation.'),
  card('c6', 'Two portfolios are enough', 'With short sales allowed, all least-risk weights lie on one line. Mix two of them for any return.', '11% and 16%, goal 13%: 60% and 40%.', 'Solving the whole problem again.'),
  card('c7', 'Estimates for n securities', 'n returns, n variances, n(n − 1) ÷ 2 covariances.', '50 securities: 1,325 in all.', 'Counting each pair twice.'),
  card('c7', 'Assumptions of the Markowitz model', 'One period, dislike of risk, mean and variance only, no tax or costs, any fraction, known estimates.', 'A weight of 13.7% must be possible.', 'Adding a risk-free rate. The basic model has none.'),
  card('c7', 'Main weakness', 'Errors in the estimates are gathered, as the best-looking figures get the largest weights.', '45% in one firm with a calm record of 24 months.', 'Trusting weights to a tenth of a percent.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A fund with equal holdings has a variance of 325 with 8 shares and of 265 with 20 shares of the same kind. To which variance would it fall with endless spreading?',
    hints: ['Variance = floor + own part ÷ n. You have two such lines.'],
    working: '325 − 265 = own part × (1/8 − 1/20) = own part × 0.075, so the own part is 800. 325 − 800 ÷ 8 = 225.',
    explanation: '225, or a standard deviation of 15%. Check: 225 + 800 ÷ 20 = 265.',
    choices: [
      ['205, as 60 is lost again each time', 'Took the fall to go on at the same step.', 'Each further share removes less than the one before.', 'key'],
      ['0, as endless spreading removes all risk', 'Took the shares to be unrelated.', 'With unrelated shares, 325 would have fallen to 130.'],
      '225',
      ['165, as the fall of 60 comes from 12 shares', 'Guessed a further fall.', 'Set up two equations: floor + own part ÷ 8, and floor + own part ÷ 20.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Share P (return 8%, risk 10%) and Share Q (return 13%, risk 15%) have a correlation of −1. A bank lends and borrows at 7%. What can a clever trader do, before costs?',
    hints: ['Which sure return does the mixture of P and Q give?'],
    working: 'Weight of P: 15 ÷ 25 = 60%. Sure return: 0.6 × 8 + 0.4 × 13 = 10%. Borrowed at 7%: 3% are left.',
    explanation: 'Borrow at 7% and buy 60% P and 40% Q. This earns a sure 3% on each borrowed rupee. Such a gap would close fast, as many would do the same.',
    choices: [
      ['Lend at 7%, as every mixture of shares has some risk', 'Did not see the sure mixture.', 'At −1, the weights 60% and 40% remove all risk.', 'key'],
      ['Borrow, and put 40% into P and 60% into Q for 11%', 'Exchanged the weights.', 'These weights leave a risk of 5%.'],
      ['Buy Q alone, as 13% is the highest return', 'Looked at the return only.', 'Q has a risk of 15%.'],
      'Borrow at 7% and buy the mixture that pays a sure 10%',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Two shares each have a standard deviation of 20%, and their correlation is 0.4. What is the lowest risk that a mixture of them can have?',
    hints: ['What do equal risks tell about the weights?'],
    working: 'Halves: ¼ × 400 + ¼ × 400 + 2 × ¼ × 0.4 × 400 = 100 + 100 + 80 = 280. √280 = 16.7%.',
    explanation: 'About 16.7%, with halves. With equal risks, halves are best at any correlation below 1.',
    choices: [
      'About 16.7%',
      ['14.1%', 'Left the covariance out.', '100 + 100 = 200 would fit a correlation of nil.', 'key'],
      ['8%', 'Multiplied the risk by the correlation.', 'The correlation belongs to the joint term of the variance.'],
      ['20%, as both shares have this risk', 'Averaged the risks.', 'This holds only at +1.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Shares P (12%) and Q (24%) move in perfect step: a correlation of +1. Which weights remove all risk, if short sales are allowed?',
    hints: ['The two swings have to be equal and to work against each other.'],
    working: 'Weight of P × 12 + (1 − weight of P) × 24 = 0, so weight of P = 24 ÷ 12 = 2 and weight of Q = −1.',
    explanation: '200% in P and −100% in Q: 2 × 12 − 1 × 24 = 0. What P gains, the short sale of Q loses, and the other way round.',
    choices: [
      ['67% in P and 33% in Q', 'Used the weights for a correlation of −1.', 'At +1 they give a risk of 16%.', 'key'],
      ['−100% in P and 200% in Q', 'Exchanged the weights.', 'This has a risk of 36%.'],
      '200% in P and −100% in Q',
      ['None: at +1 the risk can never be removed', 'Forgot the short sales.', 'This is right only as long as no weight may be below nil.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'For a portfolio of three shares, the rows of the matrix × the weights give 140 for P, 180 for Q and 110 for R. The variance is 150. How can the risk be lowered, with the smallest trade?',
    hints: ['Each figure is the covariance of a share with the portfolio.'],
    working: 'Moving a little money from Q to R changes the variance by about 2 × (110 − 180) × the part moved, which is below nil.',
    explanation: 'Sell some of Q and buy R. The gap between their covariances with the portfolio is the largest. At least risk all three figures would be equal.',
    choices: [
      ['Sell some of R and buy Q', 'Turned the test round.', 'R has the lowest covariance with the portfolio, so more of it helps.', 'key'],
      'Sell some of Q and buy R',
      ['Sell some of P and buy Q', 'Moved money to the share with the highest covariance.', 'This raises the risk.'],
      ['Nothing can be done, as 150 lies between 110 and 180', 'Took the average for a sign of least risk.', 'The variance is always the average of the rows, weighted by the holdings.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'An analyst can make 500 estimates a month. How many securities can the full method of Markowitz cover with them?',
    hints: ['For n securities: 2n + n(n − 1) ÷ 2 estimates.'],
    working: 'n = 30: 60 + 435 = 495. n = 31: 62 + 465 = 527.',
    explanation: '30 securities. With betas in place of covariances, each security needs only a few figures, and the same work covers far more of them.',
    choices: [
      ['250, as each needs a return and a variance', 'Forgot the covariances.', 'With 250 securities there are 31,125 pairs.', 'key'],
      ['22, as 22 × 22 = 484', 'Counted the whole square table.', 'Each pair is estimated once, so the table holds everything twice.'],
      ['32, as 32 × 31 ÷ 2 = 496', 'Counted the covariances alone.', 'Returns and variances have to be estimated too.'],
      '30',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: baskets on one sea'),
  cardsLevel(T, 2, 'Cards: spreading the money'),
  questionLevel(T, 3, 'recognition', 'Which way, which rule?', 10, 0.8, { templateIds: ['V29.which-way-of-spreading', 'V29.true-of-the-markowitz-model', 'V29.tf-short-sales', 'V29.covariances-to-be-estimated'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 5, 'guided', 'Equal weights', 8, 0.7, { templateIds: ['V29.variance-of-an-equal-spread', 'V29.risk-that-no-spreading-removes', 'V29.risk-of-a-fund-of-equal-holdings', 'V29.fall-of-the-variance-from-more-holdings'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Two shares and short sales', 10, 0.7, { templateIds: ['V29.sure-gain-over-the-bank-in-rupees', 'V29.risk-of-the-safest-mixture', 'V29.year-of-a-portfolio-with-a-short-sale', 'V29.three-statements-on-correlation-and-spreading'] }),
  questionLevel(T, 7, 'medium', 'Three shares and the model', 10, 0.7, { templateIds: ['V29.least-risk-of-three-unrelated-shares', 'V29.weight-on-the-line-between-two-portfolios', 'V29.extra-estimates-for-a-wider-list', 'V29.true-of-the-markowitz-model'], handwrittenIds: hwIds(T, 5, 6) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Diversification', definition: 'Spreading money over several holdings so that their bad days do not all come together.' },
  { term: 'Naive diversification', definition: 'Spreading by a simple rule, such as equal sums, without using covariances.' },
  { term: 'Markowitz diversification', definition: 'Choosing weights from expected returns, variances and covariances so that risk is least for each return.' },
  { term: 'Diversifiable risk', definition: 'The part of the risk that fades as more holdings are added; also called own or unsystematic risk.' },
  { term: 'Minimum variance portfolio', definition: 'The mixture with the lowest variance of all that can be built from the given securities.' },
  { term: 'Minimum variance set', definition: 'For each expected return, the mixture with the least variance.' },
  { term: 'Short sale', definition: 'The sale of borrowed securities, which must be bought back and returned later.' },
  { term: 'Mean–variance analysis', definition: 'Judging portfolios by expected return and variance alone, as in the Markowitz model.' },
  { term: 'Estimation error', definition: 'The gap between an estimate from past figures and the true but unknown figure.' },
  { term: 'Superfluous diversification', definition: 'More holdings than the small remaining gain in safety is worth, after the cost of following them.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M8',
    unitTitle: 'Portfolio theory and practice',
    title: 'Diversification: naive and Markowitz',
    summary: 'Equal weights over many securities and the risk that no spreading removes; the number of holdings for a goal; correlations of +1, nil, −1 and between; the safest mixture, and when it beats the calmer share; short sales; least risk with three securities; and the assumptions, limits and estimates of the Markowitz model.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
