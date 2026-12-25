/**
 * V28 Return and risk of a portfolio: the topic pack. Returns over several years, covariance and correlation, the matrix
 * of three and more securities, what each holding adds to the risk, and the split between market risk and own risk.
 */
import { correlationMatrix, covarianceMatrix, partsOfVariance, portfolioReturn, portfolioVariance } from '@/engine/investment/portfolio';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { moneyAndRisk } from './V28.drawing';

const T = 'V28';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Return of a whole portfolio', oneLiner: 'All gains on all the money at the start. Over several years, growth factors are multiplied.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Covariance and correlation', oneLiner: 'Do two returns lie above their averages at the same time?', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The matrix of three and more', oneLiner: 'Every cell counts with two weights, and each pair fills two cells.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'What one holding adds to the risk', oneLiner: 'Its weight × its covariance with the whole portfolio.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Market risk and own risk of a share', oneLiner: 'The two parts add up as variances, never as standard deviations.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Beta and own risk of a portfolio', oneLiner: 'Betas are averaged. Unrelated own risks count with squared weights.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Which risk counts for whom?', oneLiner: 'Total risk for a single holding, beta for a small part of a wide spread.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

export const TRIO = { names: ['Vanaja Tea', 'Suvarna Pumps', 'Tarangini Boats'], w: [0.5, 0.3, 0.2], sd: [10, 20, 30], r: [0.5, 0, -0.2], e: [8, 12, 20], betas: [0.4, 0.9, 0.3], market: 15 };
export const MATRIX = covarianceMatrix(TRIO.sd, correlationMatrix(3, TRIO.r));
export const VARIANCE = portfolioVariance(TRIO.w, MATRIX);
export const PARTS = partsOfVariance(TRIO.w, MATRIX);
export const BETA = TRIO.w.reduce((s, x, i) => s + x * (TRIO.betas[i] as number), 0);
export const MARKET_PART = (BETA * TRIO.market) ** 2;
const d1 = (x: number | undefined) => toDecimals(x ?? 0, 1);
const d2 = (x: number | undefined) => toDecimals(x ?? 0, 2);
const risk = Math.sqrt(VARIANCE);
const share = (i: number) => ((PARTS[i] as number) / VARIANCE) * 100;
const signed = (x: number) => (x < 0 ? `−${-x}` : String(x));

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In the example, pumps and boats have a correlation of −0.2. New figures show +0.2 instead. All else stays. What is the risk of the portfolio now?',
    hints: ['Only one pair of cells changes. By how much?'],
    working: `Covariance +120 in place of −120. Change: 2 × 0.3 × 0.2 × 240 = 28.8. Variance: ${d1(VARIANCE)} + 28.8 = ${d1(VARIANCE + 28.8)}. Root: ${d2(Math.sqrt(VARIANCE + 28.8))}%.`,
    explanation: 'About 11.9%, up from 10.6%. The return stays at 11.6%, as it does not depend on any correlation.',
    choices: [
      ['11.3%, as one cell goes from −120 to +120', 'Changed one cell of the pair.', 'The pair fills two cells, so the change counts twice.', 'key'],
      ['10.6%, as the weights and the risks are the same', 'Left the correlation out.', 'The joint term has changed its sign.'],
      'About 11.9%, as the variance rises by 28.8',
      ['17.0%, as this is the average of the three risks', 'Averaged the standard deviations.', 'This would need a correlation of +1 for every pair.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The portfolio of the example has a variance of 112.6, of which about 63.2 comes from the market. What is its own risk as a standard deviation?',
    hints: ['Subtract first, take the root afterwards.'],
    working: '112.6 − 63.2 = 49.4. √49.4 = 7.03%.',
    explanation: 'About 7.0%. The market risk is √63.2 = 7.95%. The two standard deviations add up to more than 10.61%, but their squares add up to 112.6.',
    choices: [
      ['2.7%, as 10.61% − 7.95% is what is left', 'Subtracted standard deviations.', 'The parts of a risk add up as variances.', 'key'],
      'About 7.0%',
      ['49.4%, as this is what the market leaves', 'Gave a variance as a risk in percent.', 'The root is still to be taken.'],
      ['44%, as the market explains 56% of the risk', 'Gave the own part of the variance.', 'The question asks for the size of the own risk.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '“Risk, return and the capital asset pricing model” showed one share and two shares together. Here come whole portfolios.',
      '',
      '**Return of a portfolio**',
      '- **One year that has passed:** all dividends and changes in price ÷ value of all holdings at the start. Or average the returns, weighted by the values **at the start**.',
      '- **Several years:** multiply the growth factors. The **geometric mean** is the steady yearly rate that leads to the same end. The **arithmetic mean** is higher as soon as returns swing.',
      '- **The coming year:** weigh the expected returns. For this the arithmetic average over the states, with their probabilities, is right.',
      '',
      'A dividend rate such as 40% belongs to the **face value**, not to the market price.',
      'If nobody trades, the weights drift. A share that has doubled is a larger part of the portfolio next year.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: tea, pumps and boats',
    md: [
      `A teachers’ fund holds three shares. Their expected returns are 8%, 12% and 20%, so the fund expects 0.5 × 8 + 0.3 × 12 + 0.2 × 20 = **${d1(portfolioReturn(TRIO.w, TRIO.e))}%**.`,
      'The correlations are 0.5 (tea and pumps), nil (tea and boats) and −0.2 (pumps and boats). Multiply each by both standard deviations to get the covariances in the table. For pumps and boats: −0.2 × 20 × 30 = −120.',
      '',
      '**Variance:** multiply each cell by the weight of its row and the weight of its column, and add up.',
      '- Three squares: 0.5² × 100 + 0.3² × 400 + 0.2² × 900 = 25 + 36 + 36 = 97',
      '- Three pairs, twice each: 2 × 0.5 × 0.3 × 100 + 0 + 2 × 0.3 × 0.2 × (−120) = 30 − 14.4 = 15.6',
      `- Together **${d1(VARIANCE)}**, so the standard deviation is **${d2(risk)}%**. The average of the three risks would be 17%.`,
      '',
      `**What does each holding add?** Go along its row. Boats: 0.2 × (0.5 × 0 + 0.3 × (−120) + 0.2 × 900) = 0.2 × 144 = ${d1(PARTS[2])}. That is ${Math.round(share(2))}% of the variance. Tea adds ${d1(PARTS[0])} and pumps ${d1(PARTS[1])}. The three figures add up to ${d1(VARIANCE)}.`,
    ].join('\n'),
    table: {
      caption: 'Weights, variances and covariances',
      head: ['Share', 'Weight', 'With tea', 'With pumps', 'With boats'],
      rows: TRIO.names.map((x, i) => [x, `${(TRIO.w[i] as number) * 100}%`, ...(MATRIX[i] as number[]).map(signed)]),
    },
  },
  {
    type: 'diagram',
    svg: moneyAndRisk(['Tea', 'Pumps', 'Boats'].map((name, i) => ({ name, money: (TRIO.w[i] as number) * 100, risk: share(i) }))),
    alt: `Two bars of equal length. The money is split into 50% tea, 30% pumps and 20% boats. The risk is split into ${Math.round(share(0))}% tea, ${Math.round(share(1))}% pumps and ${Math.round(share(2))}% boats. Pumps bring the most risk, though boats swing more widely by themselves.`,
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'From past years to the risk of a portfolio',
    steps: [
      { title: 'Averages', md: 'Average return of each share over the years.' },
      { title: 'Distances', md: 'Return of each year − average, with its sign.' },
      { title: 'Variances and covariances', md: 'Average the squares, and the products of two shares. Divide by n for a whole population, by n − 1 for a sample. Do the same throughout. If the question is silent, say which one you use.' },
      { title: 'Correlation', md: 'Covariance ÷ both standard deviations. The divisor cancels out. A result outside −1 to +1 shows a slip.' },
      { title: 'Portfolio', md: 'Put the figures into the matrix. A short way is to find the return of the whole portfolio in each year or state, and to work out one standard deviation from that.' },
      { title: 'Beta from ready sums', md: '(Sum of products − n × both averages) ÷ (sum of the squares of the market − n × its average²).' },
    ],
  },
  {
    type: 'example',
    title: 'Market risk and own risk',
    md: [
      `The market has a standard deviation of 15%. The betas are 0.4 (tea), 0.9 (pumps) and 0.3 (boats).`,
      `**Beta of the fund:** 0.5 × 0.4 + 0.3 × 0.9 + 0.2 × 0.3 = **${d2(BETA)}**.`,
      `**Market part of its variance** (systematic risk): ${d2(BETA)}² × 15² = **${d1(MARKET_PART)}**. **Own part** (unsystematic risk): ${d1(VARIANCE)} − ${d1(MARKET_PART)} = **${d1(VARIANCE - MARKET_PART)}**.`,
      `**The other way:** the correlation of the fund with the market is ${d2(BETA)} × 15 ÷ ${d2(risk)} = ${d2((BETA * 15) / risk)}. Its square, ${Math.round((MARKET_PART / VARIANCE) * 100)}%, is the part of the variance that the market explains. It is called the **coefficient of determination**.`,
      '',
      'So there are two routes to the same split. For a single share: market part = beta² × variance of the market = correlation² × variance of the share.',
      '**If the own risks of the shares are unrelated**, the own part of a portfolio is the sum of (weight × own risk)². “Single index, multifactor and arbitrage pricing models” builds on this.',
      '',
      '**Mind the unit.** Give the parts as variances. Some exam answers split the standard deviation itself, into correlation × risk and (1 − correlation) × risk. The first figure is the market risk. The second is only a remainder, not the standard deviation of the own risk. If a question asks for it, name the method.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Which risk counts?',
      head: ['Case', 'Measure', 'Reason'],
      rows: [
        ['All savings in one share', 'Standard deviation of the share', 'Nothing offsets its own risk'],
        ['A few shares', 'Standard deviation of the portfolio', 'Own risks are only partly spread'],
        ['A small addition to a portfolio', 'Covariance with the portfolio', 'Below the variance of the portfolio, it lowers the risk'],
        ['A small addition to a very wide fund', 'Beta', 'Own risk fades, market risk stays'],
        ['A safe bond sold before its end', 'Interest rate risk', 'Its price falls when rates rise'],
        ['A safe bond held to its end', 'Reinvestment and purchasing power risk', 'Coupons may earn less, and rupees may buy less'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why can a wild share calm a portfolio?**',
      'Boats swing three times as widely as tea. Yet they often do well when pumps do badly. In such a year the gain on boats covers a part of the loss on pumps, and the fund as a whole moves less.',
      'What the fund feels is not how far a share swings, but how far it swings **at the same time as the rest**. That is what the covariance with the portfolio measures.',
      'With a much larger holding of boats, the fund would swing with them. A dose that calms can become too large.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Return of a portfolio over one past year', '(All dividends + all changes in price) ÷ value of all holdings at the start.', '₹ 13,000 on ₹ 3,52,000: 3.69%.', 'Averaging the returns without weights, or weighting by the values at the end.'),
  card('c1', 'Dividend rate', 'It is a percentage of the face value.', '60% on a share of ₹ 10 is ₹ 6, whatever the market price.', 'Taking 60% of the market price.'),
  card('c1', 'Geometric mean return', 'Multiply the growth factors, take the root for the number of years, subtract 1.', '+50% and −40%: √(1.50 × 0.60) − 1 = −5.1%.', 'Reporting the arithmetic mean of +5% as the growth of the money.'),
  card('c1', 'Weights that drift', 'Without trading, the weights of the second year are the values at the end of the first.', '₹ 50 and ₹ 50 become ₹ 70 and ₹ 45: 61% and 39%.', 'Using the first weights for every year.'),
  card('c2', 'Covariance over past years', 'Average of (distance of P × distance of Q). Divide by n, or by n − 1 for a sample.', 'Products 132, 135, −252, −99, −4 over 5 years: −17.6.', 'Dropping the minus signs.'),
  card('c2', 'Covariance over states', 'Probability × distance of P × distance of Q, added up.', '0.5 × 6 × (−4) + 0.5 × (−6) × 4 = −24.', 'Dividing by the number of states.'),
  card('c2', 'Correlation', 'Covariance ÷ (standard deviation of P × standard deviation of Q). It lies from −1 to +1.', '−120 ÷ (20 × 30) = −0.2.', 'Dividing by the variances.'),
  card('c2', 'Test of a covariance', 'Its size cannot exceed the product of the two standard deviations.', 'Risks of 15% and 24%: at most 360.', 'Using an impossible figure without a second look.'),
  card('c3', 'Variance of three securities', 'Three squares (weight × risk)², plus 2 × both weights × covariance for each of the three pairs.', '97 + 15.6 = 112.6.', 'Counting each pair once.'),
  card('c3', 'Covariance matrix', 'Variances on the diagonal, covariances beside it. The table is the same above and below the diagonal.', 'Three securities: 3 variances and 6 cells with covariances.', 'Putting correlations where covariances belong.'),
  card('c3', 'Correlations that cannot hold together', 'Not every set of correlations is possible. A variance below nil shows a fault in the data or in the working.', 'P, Q and R cannot each be at −1 with the other two.', 'Taking the root of the figure without its sign.'),
  card('c4', 'Part of a holding in the risk', 'Weight × covariance of the holding with the portfolio. The parts add up to the variance.', 'Boats: 0.2 × 144 = 28.8 of 112.6.', 'Taking the part of the money as the part of the risk.'),
  card('c4', 'Does a small addition lower the risk?', 'Yes, if correlation with the portfolio × risk of the new share is below the risk of the portfolio.', '0.1 × 45 = 4.5, below 18: the risk falls.', 'Asking for a correlation below nil.'),
  card('c5', 'Market part of a variance', 'Beta² × variance of the market, or correlation² × variance of the share.', 'Beta 0.53, market 15%: 63.2.', 'Forgetting to square beta or the correlation.'),
  card('c5', 'Own part of a variance', 'Total variance − market part. Its root is the own risk as a standard deviation.', '√(20² − 12²) = 16%.', 'Subtracting 12% from 20%.'),
  card('c5', 'Coefficient of determination', 'Correlation with the market, squared: the part of the variance that the market explains.', '0.75² = 56%.', 'Reading the correlation itself as this part.'),
  card('c5', 'Beta from sums', '(Σ market × share − n × both averages) ÷ (Σ market² − n × average²).', '(2,757 − 1,875) ÷ (1,765 − 1,125) = 1.38.', 'Dividing the raw sums.'),
  card('c6', 'Beta of a portfolio', 'Average of the betas, weighted by value. Cash and treasury bills have a beta of nil.', '40% in shares with 1.5, rest in bills: 0.6.', 'Leaving out the holding of cash.'),
  card('c6', 'Own risk of a portfolio', 'If own risks are unrelated: sum of (weight × own risk)².', '16 equal holdings at 28% each: 28 ÷ √16 = 7%.', 'Averaging the own risks.'),
  card('c7', 'Risk of a single holding', 'Standard deviation, as own risk stays with the holder.', 'All savings in the employer’s shares.', 'Judging by a low beta.'),
  card('c7', 'Interest rate risk and reinvestment risk', 'Rates up: prices of bonds fall. Rates down: coupons and repaid money earn less.', 'A seller fears the first, a long-term saver the second.', 'Taking a government bond as free of every risk.'),
  card('c7', 'Purchasing power risk', 'The payments come, but they buy less than expected.', '6% interest in a year with 9% inflation.', 'Calling it default risk.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'Imran puts ₹ 1,00,000 into each of two funds and leaves them alone. In year 1, Fund P gains 40% and Fund Q loses 10%. In year 2, Fund P loses 20% and Fund Q gains 30%. What is the return of the portfolio in **year 2**?',
    hints: ['How much money is in each fund at the start of year 2?'],
    working: 'Start of year 2: 1,40,000 and 90,000, together 2,30,000. Gain: −28,000 + 27,000 = −1,000. −1,000 ÷ 2,30,000 = −0.43%.',
    explanation: 'A small loss of 0.43%. The weights have drifted to 61% and 39%, so the loss of Fund P counts for more.',
    choices: [
      ['A gain of 5%', 'Kept the weights of the first day.', 'At the start of year 2, Fund P holds much more of the money.', 'key'],
      'A loss of about 0.4%',
      ['A gain of about 10%', 'Took a plain sum of the two returns.', 'Each return belongs to its own part of the money.'],
      ['A gain of about 14%', 'Gave the return of both years together.', 'From ₹ 2,00,000 to ₹ 2,29,000 is the growth over two years, 14.5%.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The covariance of Share X is 100 with Share A and −50 with Share B. A fund holds 60% in A and 40% in B. What is the covariance of X with the fund?',
    hints: ['Covariances with one and the same share may be averaged by weight.'],
    working: '0.6 × 100 + 0.4 × (−50) = 60 − 20 = 40.',
    explanation: '40. This is how the rows of the matrix are used: weight each cell, and add up.',
    choices: [
      ['25, the average of 100 and −50', 'Left the weights out.', 'The fund holds more of A than of B.', 'key'],
      ['80, as 60 and 20 are added', 'Dropped the minus sign.', 'B moves against X and offsets a part.'],
      ['28, as the weights have to be squared', 'Squared the weights: 36 − 8.', 'Squares belong to a variance. Here each weight enters once.'],
      '40',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Every share of a trade has a standard deviation of 20%, and every pair has a correlation of 0.5. A holder of two of them, half each, adds a third, so that each has one third. How does the standard deviation change?',
    hints: ['Two shares: two variances and two covariances, each × ¼. Three shares: three and six, each × one ninth.'],
    working: 'Covariance 0.5 × 400 = 200. Two: (2 × 400 + 2 × 200) ÷ 4 = 300, root 17.3%. Three: (3 × 400 + 6 × 200) ÷ 9 = 266.7, root 16.3%.',
    explanation: 'It falls from 17.3% to 16.3%. More shares of the same trade help, but less and less: they all share half of their movements.',
    choices: [
      ['From 14.1% to 11.5%', 'Left out the covariances.', 'These figures hold for unrelated shares. Here each pair has a covariance of 200.', 'key'],
      'From 17.3% to 16.3%',
      ['It stays at 20%, as all shares have this risk', 'Averaged the risks.', 'This needs a correlation of +1.'],
      ['From 17.3% to 14.1%', 'Counted each pair once with three shares.', 'Three pairs fill six cells: (1,200 + 1,200) ÷ 9, and not (1,200 + 600) ÷ 9.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The variance of a portfolio is 200. Holding A adds 90 to it, B adds −10 and C adds 120, each as weight × covariance with the portfolio. What does the −10 of B tell?',
    hints: ['What is the sign of the covariance of B with the portfolio?'],
    working: 'The weight of B is above nil, so its covariance with the portfolio is below nil. This is far below the variance of 200.',
    explanation: 'B moves against the rest and takes risk away. A little more of B, paid for by an even sale of everything, would lower the risk further.',
    choices: [
      ['B has a variance below nil', 'Confused a part with a variance.', 'No variance is below nil. The part contains covariances with A and C.', 'key'],
      ['B has a return below nil', 'Read a risk as a return.', 'The figure says nothing on returns.'],
      ['B is sold short', 'Took the sign for that of the weight.', 'A long holding can have a covariance below nil with the portfolio.'],
      'B moves against the rest and lowers the risk',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The market has a standard deviation of 18%. Shares P and Q both have a beta of 1. P has a standard deviation of 30%, Q of 20%. For whom are the two equally risky?',
    hints: ['Split each variance: 900 and 400, with 324 from the market in both.'],
    working: 'Own part of P: 900 − 324 = 576, or 24%. Own part of Q: 400 − 324 = 76, or 8.7%.',
    explanation: 'For someone who adds a little of either to a very wide spread. There the own risks fade, and both bring the same market risk.',
    choices: [
      ['For everyone, as the betas are the same', 'Took beta for the whole risk.', 'Someone who holds P alone bears a far larger own risk.', 'key'],
      ['For someone who puts all savings into one of them', 'Turned the two cases round.', 'Such a holder feels 30% with P and only 20% with Q.'],
      'For someone with a very wide spread of shares',
      ['For nobody, as 30% is always more than 20%', 'Took the standard deviation for the only risk that counts.', 'In a wide spread the own part of P is offset by others.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A fund holds 16 shares in equal parts. Each has an own risk of 28% (standard deviation), and these own risks are unrelated. The beta of the fund is 1, and the market has a risk of 24%. What is the risk of the fund?',
    hints: ['Own part of the variance: 16 × (28 ÷ 16)².'],
    working: 'Own part: 16 × 1.75² = 49, or 7%. Market part: 576. √(576 + 49) = √625 = 25%.',
    explanation: '25%. The own risk has shrunk from 28% to 7%, and it adds only one point to the market risk of 24%.',
    choices: [
      ['31%, as 24% and 7% are added', 'Added standard deviations.', 'Unrelated risks add up by their squares.', 'key'],
      ['24%, as 16 shares remove all own risk', 'Took the own risk as gone.', 'A sixteenth of the average own variance is left.'],
      ['36.9%, as each share still has 28% of its own', 'Left the own risk at its full size.', 'With 16 unrelated risks, most of it is offset.'],
      '25%',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a fund of three shares'),
  cardsLevel(T, 2, 'Cards: portfolio return and risk'),
  questionLevel(T, 3, 'recognition', 'Which risk, which figure?', 10, 0.8, { templateIds: ['V28.which-risk-hits-this-lender', 'V28.match-figures-with-what-they-tell', 'V28.which-share-is-riskier-for-this-holder', 'V28.true-of-the-matrix'] }),
  questionLevel(T, 4, 'practice', 'Returns and simple risks', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 5, 'guided', 'Covariance and correlation', 8, 0.7, { templateIds: ['V28.steady-rate-behind-two-uneven-years', 'V28.covariance-from-past-years', 'V28.correlation-over-past-years', 'V28.tf-moving-together'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Three securities', 10, 0.7, { templateIds: ['V28.variance-of-three-equal-holdings', 'V28.risk-of-three-securities', 'V28.addition-that-lowers-the-risk', 'V28.true-of-the-matrix'] }),
  questionLevel(T, 7, 'medium', 'Market risk and own risk', 10, 0.7, { templateIds: ['V28.own-risk-as-a-standard-deviation', 'V28.beta-from-ready-sums', 'V28.beta-after-one-share-is-exchanged', 'V28.market-part-of-the-variance-of-a-portfolio', 'V28.three-statements-on-market-and-own-risk'], handwrittenIds: hwIds(T, 5, 6) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Portfolio', definition: 'All securities and cash that belong to one holder, looked at as a whole.' },
  { term: 'Holding period return', definition: 'Income and change in price over the time of holding, on the value at its start.' },
  { term: 'Geometric mean return', definition: 'The steady yearly rate that turns the first sum into the last one.' },
  { term: 'Covariance matrix', definition: 'A square table with the variances of all securities on its diagonal and their covariances beside it.' },
  { term: 'Correlation coefficient', definition: 'Covariance ÷ the product of both standard deviations: movement together on a scale from −1 to +1.' },
  { term: 'Contribution to risk', definition: 'Weight of a holding × its covariance with the portfolio: its part of the variance.' },
  { term: 'Systematic risk', definition: 'The part of a variance that comes from the market: beta² × variance of the market.' },
  { term: 'Unsystematic risk', definition: 'The part of a variance that the market does not explain; also called residual, specific or idiosyncratic risk.' },
  { term: 'Coefficient of determination', definition: 'The square of the correlation with the market: the explained part of the variance.' },
  { term: 'Interest rate risk', definition: 'The danger that the price of a bond falls because rates in the market rise.' },
  { term: 'Reinvestment risk', definition: 'The danger that coupons or repaid money can only be lent again at a lower rate.' },
  { term: 'Purchasing power risk', definition: 'The danger that rupees buy less than was expected when they were lent.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M8',
    unitTitle: 'Portfolio theory and practice',
    title: 'Return and risk of a portfolio',
    summary: 'Returns of a whole portfolio over one year and several years; covariance and correlation from past years and from states; the covariance matrix of three and more securities; what each holding adds to the risk; market risk and own risk, split by beta and by correlation; and which risk counts for whom.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
