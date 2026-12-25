/**
 * V33 Single index, multifactor and arbitrage pricing models: the topic pack. One index and the risk of a portfolio, the best
 * portfolio by a cut-off rate, several factors and their prices, surprises, a worked arbitrage, and models with named factors.
 */
import { bestByCutOff, estimatesByPairs, estimatesWithIndex, factorReturn, indexCovariance, portfolioInIndexModel, returnAfterSurprises, type Candidate } from '@/engine/investment/factorModels';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { splitBars } from './V33.drawing';

const T = 'V33';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'One index in place of many pairs', oneLiner: 'Return = alpha + beta × index + an own part. This saves most of the estimates.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Total risk in two parts', oneLiner: 'Beta² × variance of the index, plus the own variance.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Covariance and portfolio risk', oneLiner: 'Two shares are linked only through the index. Own parts fade in a portfolio.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The best portfolio by a cut-off rate', oneLiner: 'Rank by excess return ÷ beta. Take shares while their ratio beats the cut-off rate.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Arbitrage pricing theory', oneLiner: 'Risk-free rate + each sensitivity × the price of its factor.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Surprises, copies and arbitrage', oneLiner: 'Only surprises move returns. Two holdings with equal sensitivities must return the same.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Models with named factors', oneLiner: 'Factors from the economy, from traits of firms, or from the returns: market, size and value.', links: ['c5', 'c1'] },
];

// ---------------------------------------------------------------- the worked figures

export const FREE = 6;
export const INDEX_VARIANCE = 400;
/** Malabar Tea, Girnar Cement, Lohit Paper. */
export const SHARES: Candidate[] = [
  { excess: 6, beta: 0.5, own: 100 },
  { excess: 15, beta: 1.5, own: 150 },
  { excess: 8, beta: 1, own: 200 },
];
export const BEST = bestByCutOff(SHARES, INDEX_VARIANCE);
export const MIX = portfolioInIndexModel([{ weight: 0.6, beta: 0.5, own: 100 }, { weight: 0.4, beta: 1.5, own: 150 }], INDEX_VARIANCE);
export const LINK = indexCovariance(0.5, 1.5, INDEX_VARIANCE);
export const COUNTS = { index: estimatesWithIndex(100), pairs: estimatesByPairs(100) };
/** Output and inflation, with prices of 5 and 3 points. */
export const FUND = { need: factorReturn(FREE, [1.2, 0.5], [5, 3]), offers: 14.5, x: factorReturn(FREE, [1, 0], [5, 3]), y: factorReturn(FREE, [0, 1], [5, 3]) };
export const YEAR = returnAfterSurprises(14.5, [1.2, 0.5], [-1, 2]);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A share has a beta of 2 and an own variance of 200. The variance of the index is 100, all in percent squared. Which part of the variance of the share does the index explain?',
    hints: ['The market part is beta squared × 100.'],
    working: 'Market part: 4 × 100 = 400. Total: 600. 400 ÷ 600 = 66.7%.',
    explanation: 'Two thirds. The other third is own risk, which fades in a wide portfolio.',
    choices: [
      ['One half', 'Did not square beta.', '2 × 100 = 200 would be half of 400. In a variance, beta counts squared.', 'key'],
      ['One third', 'Gave the own part.', 'The own part is 200 of 600.'],
      'Two thirds',
      ['All of it, as beta is above 1', 'Took beta for the part explained.', 'Beta says how strongly a share follows, and not how closely.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The fund of the example has sensitivities of 1.2 to output and 0.5 to inflation. Inflation comes out at 5%, just as everyone had expected. What does this do to the return of the fund?',
    hints: ['Was there a surprise?'],
    working: 'Surprise = 5% − 5% = 0. Effect = 0.5 × 0 = 0.',
    explanation: 'Nothing. What is expected stands in the price and in the expected return already.',
    choices: [
      ['It adds 2.5 points, as 0.5 × 5% = 2.5%', 'Used the full rate of inflation.', 'The sensitivity belongs to the surprise.', 'key'],
      'It changes nothing, as only surprises move returns',
      ['It adds 1.5 points, as the factor price is 3%', 'Took the price of the factor for its surprise.', 'The reward for the risk is part of the expected return.'],
      ['It takes away 2.5 points, as inflation harms shares', 'Used a rule of thumb.', 'The sensitivity of this fund is above nil, and there was no surprise.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One index in place of many pairs**',
      'To find the risk of a portfolio, you need a covariance for each pair of shares. With 100 shares this makes 5,150 estimates in all. The **single index model** of William Sharpe needs 302. It says:',
      '**return of a share = alpha + beta × return of the index + own part**',
      'The own part (residual) is news of the firm alone. It is nil on average and not related to the index. The model adds one bold assumption: the own parts of two shares are **not related to each other**. So shares move together only because all of them follow the index.',
      '',
      '- **Variance of a share** = beta² × variance of the index + own variance',
      '- **Covariance of two shares** = beta of one × beta of the other × variance of the index',
      '- **Variance of a portfolio** = (its beta)² × variance of the index + sum of (weight² × own variance)',
      '',
      'This model **describes** movements. It does not say which return is fair. That is the task of the capital asset pricing model, or of the theory further below.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the best portfolio from three shares',
    md: [
      'The risk-free rate is 6%, the variance of the index 400 (a standard deviation of 20%). Shares are not sold short.',
      '',
      '**1. Rank** the shares by excess return ÷ beta: Malabar Tea 6 ÷ 0.5 = 12, Girnar Cement 15 ÷ 1.5 = 10, Lohit Paper 8 ÷ 1 = 8.',
      '**2. Add up two columns** in this order: excess return × beta ÷ own variance, and beta² ÷ own variance.',
      '**3. After each share** work out C = 400 × first sum ÷ (1 + 400 × second sum).',
      '- Malabar: 400 × 0.03 ÷ (1 + 1) = 6. Its ratio of 12 is higher, so it stays in.',
      '- Girnar: 400 × 0.18 ÷ (1 + 7) = 9. Its ratio of 10 is higher, so it stays in.',
      '- Lohit: 400 × 0.22 ÷ (1 + 9) = 8.8. Its ratio of 8 is lower, so it **stays out**.',
      'The **cut-off rate** is the C of the last share that stays in: **9**.',
      '**4. Weights.** Z = beta ÷ own variance × (ratio − cut-off rate). Malabar: 0.005 × 3 = 0.015. Girnar: 0.01 × 1 = 0.010. So **60%** goes into Malabar and **40%** into Girnar.',
      '**5. Result.** Beta 0.9. Variance: 0.81 × 400 + 0.36 × 100 + 0.16 × 150 = 324 + 60 = 384, a standard deviation of 19.6%. Expected return: 6 + 0.6 × 6 + 0.4 × 15 = 15.6%.',
    ].join('\n'),
    table: {
      caption: 'Shares in the order of excess return to beta',
      head: ['Share', 'Expected return', 'Beta', 'Own variance', 'Ratio', 'C', 'In?'],
      rows: [
        ['Malabar Tea', '12%', '0.5', '100', '12', '6', 'Yes'],
        ['Girnar Cement', '21%', '1.5', '150', '10', '**9**', 'Yes'],
        ['Lohit Paper', '14%', '1', '200', '8', '8.8', 'No'],
      ],
    },
  },
  { type: 'diagram', svg: splitBars, alt: 'Four bars show variances. Malabar Tea: 200, half of it market part. Girnar Cement: 1,050, of which 900 are market part. The best mix of 60 to 40: 384, of which 324 are market part. The index: 400, all market part.' },
  {
    type: 'text',
    md: [
      '**Several factors: arbitrage pricing theory**',
      'Shares follow more than one common force: output, inflation, interest rates, the oil price. The **arbitrage pricing theory** of Stephen Ross gives each force its own **sensitivity** (b) and its own **price**:',
      '**expected return = risk-free rate + b₁ × price₁ + b₂ × price₂ + …**',
      'A factor price is the extra return for a sensitivity of 1. The theory needs no market portfolio, and no investors who all hold the same. It needs widely spread portfolios, and alert traders who use every gain without risk. It does **not** say how many factors there are, or which.',
      '',
      '**What happens in a year:** return = expected return + b₁ × surprise₁ + b₂ × surprise₂ + own part. A surprise is what came out less what was expected.',
      '',
      '**Named factors.** Some models take surprises in figures of the **economy**. Others take **traits of firms**. The best-known one, by Eugene Fama and Kenneth French, has three factors: the **market** less the risk-free rate, **small** firms less large ones, and **high** less low book-to-price (value less growth). A fourth is often added: past winners less past losers. A third kind finds its factors in the returns by statistics, without names.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'A worked arbitrage with two factors',
    steps: [
      { title: 'What should the fund return?', md: 'The risk-free rate is 6%. The price of output risk is 5 points, that of inflation risk 3 points. Fund Z has sensitivities of 1.2 and 0.5: 6 + 1.2 × 5 + 0.5 × 3 = **13.5%**. At its price it is expected to return **14.5%**.' },
      { title: 'Copy it', md: 'Fund X follows output only (sensitivity 1) and returns 11%. Fund Y follows inflation only and returns 9%. For ₹ 10 lakh of Z, take ₹ 12 lakh of X and ₹ 5 lakh of Y, and borrow ₹ 7 lakh at 6%. This copy has the same sensitivities.' },
      { title: 'Trade', md: 'Z returns more than its copy, so it is cheap. **Buy ₹ 10 lakh of Z and sell the copy**: sell X for ₹ 12 lakh and Y for ₹ 5 lakh, and lend ₹ 7 lakh. No own money is needed.' },
      { title: 'Count the gain', md: 'Z brings ₹ 1,45,000. The copy costs 1,32,000 + 45,000 − 42,000 = ₹ 1,35,000. The gain is **₹ 10,000**, whatever output and inflation do: the sensitivities of the two sides cancel out.' },
      { title: 'What ends it', md: 'Buying lifts the price of Z, until its expected return is 13.5%. In practice, dealing costs, limits on short sales and own risk that is left over keep small gaps open.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply add factors until everything is explained?**',
      'Because past returns hold a good deal of chance. Someone who tries sixty traits of firms will find some that “worked”. In new years they fail. A factor earns its place if there is a **reason** why investors should be paid for it, and if it holds in other periods and other markets.',
      'More factors also mean more sensitivities and more prices to estimate, each with its own error. So the choice depends on the task. For the risk of a portfolio of one industry, a second factor for that industry helps much. To judge a fund, the three factors show whether a lead is skill or just a taste for small, cheap firms. For the cost of equity of one firm, the capital asset pricing model is often enough.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Single index model', 'Return = alpha + beta × return of the index + own part. Own parts are not related to the index or to each other.', 'Each share follows the index at its own strength.', 'Reading it as a rule for the required return.'),
  card('c1', 'Estimates for n shares: index model against pairs', '3n + 2 against n(n + 3) ÷ 2.', '100 shares: 302 against 5,150.', 'Counting each covariance twice.'),
  card('c1', 'Index model or capital asset pricing model?', 'The first describes how returns move together. The second says which return is required.', 'The first can use any broad index.', 'Taking the two for the same, as both use beta.'),
  card('c2', 'Variance of a share in the index model', 'Beta² × variance of the index + own variance.', '1.5² × 400 + 150 = 1,050.', 'Forgetting to square beta.'),
  card('c2', 'Part explained by the index', 'Market part ÷ total variance. It is the square of the correlation.', '900 ÷ 1,050 = 86%.', 'Reading beta as this part.'),
  card('c3', 'Covariance of two shares in the index model', 'Beta × beta × variance of the index.', '0.5 × 1.5 × 400 = 300.', 'Using the standard deviation of the index.'),
  card('c3', 'Variance of a portfolio in the index model', '(Beta of portfolio)² × variance of the index + sum of (weight² × own variance).', '324 + 60 = 384.', 'Weighing own variances without squaring the weights.'),
  card('c3', 'Own variance of n equal holdings', 'Average own variance ÷ n.', 'Average 400, 20 shares: 20.', 'Dividing the market part as well.'),
  card('c3', 'When does the index model give a risk that is too low?', 'If the own parts are related, as in shares of one industry.', 'Six steel makers and the price of ore.', 'Trusting it for a portfolio of one trade.'),
  card('c4', 'Order for the best portfolio', 'Excess return ÷ beta, highest first.', '6 ÷ 0.5 = 12 before 15 ÷ 1.5 = 10.', 'Ranking by excess return ÷ standard deviation.'),
  card('c4', 'Cut-off rate after some shares', 'Variance of index × sum of (excess × beta ÷ own variance) ÷ [1 + variance of index × sum of (beta² ÷ own variance)].', '400 × 0.18 ÷ (1 + 400 × 0.0175) = 9.', 'Forgetting the 1.'),
  card('c4', 'Weight of a share in the best portfolio', 'Z = beta ÷ own variance × (ratio − cut-off rate); then Z ÷ sum of Z.', '0.015 against 0.010: 60% and 40%.', 'Giving weight to a share below the cut-off rate.'),
  card('c5', 'Arbitrage pricing theory', 'Expected return = risk-free rate + sum of (sensitivity × factor price).', '6 + 1.2 × 5 + 0.5 × 3 = 13.5%.', 'Using the whole return of a factor portfolio as its price.'),
  card('c5', 'How many factors does the theory name?', 'None. Number and choice are left to the user.', 'Often output, inflation, interest rates, yield gaps.', '“It has exactly four factors.”'),
  card('c5', 'Finding two factor prices', 'Two fairly priced funds give two lines: excess return = b₁ × price₁ + b₂ × price₂. Solve them.', '7.5 = 1.2p + 0.5q, with a second line.', 'Putting the whole excess return down to one factor.'),
  card('c5', 'Is a share cheap in a model with several factors?', 'Find the return called for, with the sign of each sensitivity. If more is expected, the price is too low.', '15.4% called for, 16.9% expected: buy.', 'Calling a share with a high expected return dear.'),
  card('c6', 'Return of a year in a factor model', 'Expected return + sum of (sensitivity × surprise) + own part.', '14.5 + 1.2 × (−1) + 0.5 × 2 = 14.3%.', 'Using the full rate and not the surprise.'),
  card('c6', 'Copy of a fund with two factors', 'As much of each pure factor fund as the sensitivity says; the rest is lent or borrowed.', '1.2 and 0.5: borrow 0.7 of the sum.', 'Forgetting the risk-free part.'),
  card('c6', 'Arbitrage', 'A gain without risk and without own money: buy the cheap side and sell the dear one, with equal sensitivities.', '1 point on ₹ 10 lakh = ₹ 10,000.', 'Calling a trade in single shares free of risk.'),
  card('c6', 'Testing an arbitrage state by state', 'Sell short and buy for the same sum. Work out the result in each state. It must be a gain, or at least no loss, in every one.', 'Sell X and Y, buy Z: ₹ 3,600, ₹ 1,800 or ₹ 8,400.', 'Asking for the chances of the states. They are not needed.'),
  card('c7', 'Three-factor model', 'Market less risk-free rate; small less large firms; high less low book-to-price.', 'Extra return: 1.1 × 6 + 0.5 × 2 + 0.4 × 3 = 8.8 points.', 'Taking dividends for the third factor.'),
  card('c7', 'What does a sensitivity of −0.4 to the value factor say?', 'The fund moves like growth shares, with a low book value for their price.', 'It lowers the return called for.', 'Dropping the sign.'),
  card('c7', 'Three kinds of factor models', 'Figures of the economy; traits of firms; factors found in returns by statistics.', 'Inflation; size; a nameless first factor.', 'Taking all factors for figures of the economy.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In the single index model, two shares have the same beta of 1.2 and the same own variance. A portfolio holds half of each. Compared with one share alone, how does its variance change?',
    hints: ['What is the beta of the portfolio?'],
    working: 'Beta stays 1.2, so the market part stays. Own part: 0.25 × v + 0.25 × v = 0.5v.',
    explanation: 'The market part stays the same and the own part is halved.',
    choices: [
      ['Both parts are halved', 'Spread the market part as well.', 'Both shares follow the same index at the same strength.', 'key'],
      'The market part stays and the own part is halved',
      ['The market part is halved and the own part stays', 'Exchanged the two parts.', 'Spreading works on own risk.'],
      ['Nothing changes, as both shares are alike', 'Took equal figures for equal movements.', 'Their own news differs, so it cancels out in part.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the worked example, the own variance of Malabar Tea falls from 100 to 50. All else stays. What happens to its place in the ranking and to its weight?',
    hints: ['Does the own variance stand in the ratio? In Z?'],
    working: 'Ratio: still 12. Sums: 0.06 + 0.15 = 0.21 and 0.005 + 0.015 = 0.02. C = 400 × 0.21 ÷ 9 = 9.33. Z: 0.01 × 2.67 = 0.0267 and 0.01 × 0.67 = 0.0067.',
    explanation: 'It stays first, and its weight rises from 60% to 80%. Less own risk means that more can be held.',
    choices: [
      ['It stays first, and its weight stays at 60%', 'Took the ratio for the weight.', 'The own variance stands below the line in Z.', 'key'],
      ['It moves up in the ranking, and its weight rises', 'Put the own variance into the ratio.', 'The ratio is excess return ÷ beta. The share was first before.'],
      'It stays first, and its weight rises to 80%',
      ['It stays first, and its weight falls to 40%', 'Turned the effect round.', 'A share with less own risk is worth more in a portfolio.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The price of an inflation factor is −2%. What does this mean for a share with a sensitivity of −0.5 to it?',
    hints: ['Multiply the two figures.'],
    working: '−0.5 × (−2%) = +1%.',
    explanation: 'It is required to return 1 point more. It loses when inflation surprises upwards, and holders want to be paid for that.',
    choices: [
      'It is required to return 1 point more than without this factor',
      ['It is required to return 1 point less than without this factor', 'Dropped one of the signs.', 'Minus × minus is plus.', 'key'],
      ['The factor cannot be used, as a price below nil has no meaning', 'Took a sign for an error.', 'Investors may pay for shares that gain when inflation rises. This gives a price below nil.'],
      ['The share returns 2 points less in a year with high inflation', 'Mixed up the price and the surprise.', 'The effect in a year is sensitivity × surprise.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'One common factor. Fund P: sensitivity 1, expected return 12%. Fund Q: sensitivity 2, expected return 17%. The risk-free rate is 6%. P is fairly priced. Which trade gains without risk, and how much on ₹ 10 lakh of Q?',
    hints: ['What does a holding with a sensitivity of 2 return, if it is made of P and a loan?'],
    working: 'Copy of Q: ₹ 20 lakh of P with a loan of ₹ 10 lakh: 2 × 12 − 6 = 18%. Q gives 17%. Gap: 1 point.',
    explanation: 'Sell Q, buy twice as much of P, and borrow the rest: ₹ 10,000 a year without risk.',
    choices: [
      ['Buy Q and sell P: ₹ 50,000', 'Compared the two returns as they stand.', 'Q bears twice the factor risk. The trade would not be free of risk.', 'key'],
      ['Buy Q, sell twice as much of P and lend: ₹ 10,000', 'Turned the trade round.', 'Q returns less than its copy. This trade loses ₹ 10,000.'],
      ['No trade gains, as Q returns more than P for more risk', 'Did not test how much more is due.', 'A sensitivity of 2 calls for 18%.'],
      'Sell Q, buy twice as much of P with a loan: ₹ 10,000',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A fund returned 9 points above the risk-free rate. In a three-factor model, its sensitivities are 1.0 (market), 0.6 (size) and 0.5 (value). The premiums that year were 6, 3 and 4 points. What was its alpha in the pricing model with the market alone, and in the three-factor model?',
    conventions: ['Take 1.0 as the market beta in both models.'],
    hints: ['Find the return that each model calls for.'],
    working: 'Market alone: 6, alpha 9 − 6 = +3. Three factors: 6 + 1.8 + 2 = 9.8, alpha 9 − 9.8 = −0.8.',
    explanation: '+3 points and −0.8 points. The lead over the market came from small, cheap firms, and a simple copy would have done a little better.',
    choices: [
      ['+3 points in both models', 'Used one yardstick twice.', 'The three-factor model also calls for pay for size and value.', 'key'],
      '+3 points and −0.8 points',
      ['+3 points and +0.8 points', 'Lost the sign.', '9 is less than 9.8.'],
      ['+9 points and −0.8 points', 'Forgot the market premium in the first model.', 'With a beta of 1, 6 points are due.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: one index, several factors'),
  cardsLevel(T, 2, 'Cards: parts of risk and prices of factors'),
  questionLevel(T, 3, 'recognition', 'Which model, which term?', 10, 0.8, { templateIds: ['V33.which-model-speaks', 'V33.match-terms-of-factor-models', 'V33.how-many-estimates'] }),
  questionLevel(T, 4, 'practice', 'Two parts, one link, two prices', 10, 0.7, { templateIds: ['V33.total-risk-from-its-two-parts', 'V33.covariance-from-two-betas', 'V33.return-from-two-factor-prices'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Spreading and ranking', 8, 0.7, { templateIds: ['V33.part-that-the-index-explains', 'V33.risk-after-spreading-over-many-shares', 'V33.first-in-the-ranking'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What the models say', 10, 0.7, { templateIds: ['V33.three-statements-on-the-index-model', 'V33.true-of-arbitrage-pricing', 'V33.tf-kinds-of-factors', 'V33.first-in-the-ranking'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Surprises and three factors', 10, 0.7, { templateIds: ['V33.return-after-two-surprises', 'V33.extra-return-with-three-factors', 'V33.risk-after-spreading-over-many-shares', 'V33.part-that-the-index-explains'] }),
  questionLevel(T, 8, 'complex', 'Cut-off rate, arbitrage and advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Single index model', definition: 'A model in which the return of each share is alpha + beta × return of an index + an own part.' },
  { term: 'Residual (own part)', definition: 'The part of a return that the index or the factors do not explain.' },
  { term: 'Own variance', definition: 'The variance of the residual. Also called residual or unsystematic variance.' },
  { term: 'Excess return to beta', definition: 'Expected return less the risk-free rate, divided by beta. It ranks shares for the best portfolio in the single index model.' },
  { term: 'Cut-off rate', definition: 'The ratio that a share has to beat to enter the best portfolio.' },
  { term: 'Arbitrage', definition: 'A gain without risk and without own money, from two prices for the same thing.' },
  { term: 'Arbitrage pricing theory (APT)', definition: 'The theory that the expected return is the risk-free rate plus each factor sensitivity × the price of that factor.' },
  { term: 'Factor sensitivity', definition: 'How far a return moves for a surprise of one point in a factor. Also called factor beta or loading.' },
  { term: 'Factor price', definition: 'The extra expected return for a sensitivity of 1 to a factor. Also called factor risk premium.' },
  { term: 'Surprise', definition: 'What a factor turned out to be, less what had been expected.' },
  { term: 'Pure factor portfolio', definition: 'A widely spread portfolio with a sensitivity of 1 to one factor and of 0 to all others.' },
  { term: 'Three-factor model', definition: 'A model with the factors market, size of firms, and book value against price.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M9',
    unitTitle: 'Asset pricing theories',
    title: 'Single index, multifactor and arbitrage pricing models',
    summary: 'The single index model: total risk in two parts, covariance from betas, the risk of a portfolio, and the best portfolio by a cut-off rate. Then arbitrage pricing theory with factor prices, surprises and a worked arbitrage, and models with market, size and value as factors.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
