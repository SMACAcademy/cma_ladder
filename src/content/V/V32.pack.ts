/**
 * V32 Capital asset pricing model in depth: the topic pack. What the model assumes, its two lines, alpha and prices, the line
 * behind fairly priced shares, beta from past returns, a portfolio moved to a wanted beta, and what tests have found.
 */
import { alpha, requiredReturn } from '@/engine/finance/riskReturn';
import { borrowedForBeta, characteristicLine, lineThrough, movedForBeta, soldForBeta } from '@/engine/investment/capm';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { marketLine } from './V32.drawing';

const T = 'V32';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'What the model assumes', oneLiner: 'Same beliefs, one rate for loans, no costs, small investors: then all hold the market portfolio.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Two lines: beta or total risk', oneLiner: 'The security market line prices any holding by beta. The capital market line holds efficient mixes only.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Alpha and the price of a share', oneLiner: 'Above the line: the price is too low. Below it: too high.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The line behind two shares', oneLiner: 'Two fairly priced shares show the risk-free rate and the market return.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Beta from past returns', oneLiner: 'The slope of the characteristic line, by covariance or by least squares.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Moving a portfolio to a wanted beta', oneLiner: 'Sell and hold bills, borrow and buy, or exchange aggressive for defensive shares.', links: ['c5', 'c2'] },
  { id: 'c7', title: 'What tests have found', oneLiner: 'Beta is rewarded, but by less than the model says. Size and value count too.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked figures

const mid = (xs: readonly [number, number]) => (xs[0] + xs[1]) / 2;
/** Returns in a strong and in a weak year, both equally likely. */
export const CASE = { free: 6, market: [26, 2], toofan: [38, -4], namak: [17, 5] } as const;
const share = (r: readonly [number, number]) => {
  const beta = (r[0] - r[1]) / (CASE.market[0] - CASE.market[1]);
  return { beta, mean: mid(r), need: requiredReturn(CASE.free, beta, mid(CASE.market)), alpha: alpha(mid(r), CASE.free, beta, mid(CASE.market)) };
};
export const SHARES = { toofan: share(CASE.toofan), namak: share(CASE.namak) };
/** Yearly returns above the risk-free rate. */
export const PAST = { market: [4, 10, -6, 12, 0], share: [-8, 17, -2, 20, 3] };
export const FITTED = characteristicLine(PAST.market, PAST.share);
export const BEHIND = lineThrough({ beta: 0.8, ret: 11 }, { beta: 1.4, ret: 14.6 });
export const MOVES = { sell: soldForBeta(50, 1.5, 1.2), borrow: borrowedForBeta(50, 1.5, 1.8), move: movedForBeta(50, 1.5, 1.2, 1.75, 0.5) };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A share of a small shipping firm is fairly priced. On a graph with **standard deviation** across and expected return upwards, where does its point lie?',
    hints: ['Which part of its risk is paid for?'],
    working: 'The capital market line pays for total risk that is all market risk. A single share also carries own risk, and earns nothing for it.',
    explanation: 'Below the capital market line. An efficient portfolio with the same total risk is expected to return more.',
    choices: [
      ['On the capital market line, as the share is fairly priced', 'Took one line for the other.', 'Fair pricing puts the share on the security market line, with beta across.', 'key'],
      'Below the capital market line, as its own risk earns nothing',
      ['Above the capital market line, as a single share is riskier', 'Expected a reward for every kind of risk.', 'No portfolio and no share lies above this line in the model.'],
      ['Nowhere, as a single share has no standard deviation', 'Mixed up the two measures.', 'Each share has a standard deviation. It is only not the measure that is rewarded.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A line of best fit is drawn through returns **above the risk-free rate**. It is: share = 1 + 1.25 × market. In a year the market beats the risk-free rate by 8 points. How far should the share beat that rate, if its alpha comes to an end?',
    hints: ['Without alpha, only beta is left.'],
    working: '1.25 × 8 = 10.',
    explanation: '10 points. The intercept of 1 point was the alpha of the past. The model expects none for the future.',
    choices: [
      ['11 points', 'Kept the past alpha.', 'The question says that alpha comes to an end.', 'key'],
      ['8 points', 'Took a beta of 1.', 'The slope of the line is 1.25.'],
      ['9 points', 'Added the past alpha to the lead of the market.', 'Alpha drops out, and the lead is multiplied by 1.25.'],
      '10 points',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know, and what is new**',
      'From “Risk, return and the capital asset pricing model” you know the rule: required return = risk-free rate + beta × (market return − risk-free rate). Here we ask where the rule comes from, how to read it backwards, how to estimate beta, and how far it can be trusted.',
      '',
      '**The assumptions.** Investors dislike risk and look at expected return and variance over one common period. All see the **same** expected returns and risks. All can lend and borrow at **one risk-free rate**. There are **no taxes and no dealing costs**, assets can be split, and **no investor is large enough** to move a price.',
      'The result: all hold risky assets in the same proportions, that is the **market portfolio**. They differ only in how much they lend or borrow beside it. In such a portfolio a share adds market risk only, so only **beta** is paid for.',
      '',
      '**Two lines.** The **capital market line** has the standard deviation across. It shows mixes of the market portfolio with lending or borrowing, and its slope is the market price of risk. The **security market line** has beta across. Every fairly priced share and portfolio lies on it, and its slope is the market premium.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: two shares, a strong and a weak year',
    md: [
      'A strong and a weak year are equally likely. The risk-free rate is 6%. The average return of the market is (26 + 2) ÷ 2 = 14%.',
      '',
      '**1. Beta** is the change of the share for one point of the market. Toofan Cycles: (38 + 4) ÷ (26 − 2) = **1.75**, an **aggressive** share. Namak Foods: (17 − 5) ÷ 24 = **0.5**, a **defensive** one.',
      '**2. Required return.** Toofan: 6 + 1.75 × 8 = 20%. Namak: 6 + 0.5 × 8 = 10%.',
      '**3. Alpha** = expected less required. Toofan: 17 − 20 = **−3 points**. Namak: 11 − 10 = **+1 point**.',
      '**4. Meaning.** Toofan has the higher return, yet it is **too dear**: its risk calls for 20%. Namak is **cheap**.',
      '**5. From alpha to price.** Say Namak stands at ₹ 100 and ₹ 111 is expected in a year, with the dividend. The fair price is 111 ÷ 1.10 = **₹ 100.91**. Buyers push the price up to this level, and alpha is gone.',
      '**6. A mix.** With 40% in Toofan and 60% in Namak, beta is 0.7 + 0.3 = 1. The expected return is 6.8 + 6.6 = 13.4%. The market gives 14% for the same beta, as Toofan pulls the mix down.',
    ].join('\n'),
    table: {
      caption: 'Returns in each year',
      head: ['', 'Market', 'Toofan Cycles', 'Namak Foods'],
      rows: [
        ['Strong year', '26%', '38%', '17%'],
        ['Weak year', '2%', '−4%', '5%'],
        ['Expected return', '14%', '17%', '11%'],
        ['Beta', '1', '1.75', '0.5'],
        ['Required return', '14%', '20%', '10%'],
        ['**Alpha**', '**nil**', '**−3 points**', '**+1 point**'],
      ],
    },
  },
  { type: 'diagram', svg: marketLine, alt: 'Graph with beta across and expected return upwards. The security market line starts at 6% for a beta of 0 and passes the market at a beta of 1 and 14%. Namak Foods with a beta of 0.5 lies 1 point above the line. Toofan Cycles with a beta of 1.75 lies 3 points below it.' },
  {
    type: 'text',
    md: [
      '**Reading the line backwards**',
      'Sometimes neither the risk-free rate nor the market return is given, but two shares that are **fairly priced**. Say one has a beta of 0.8 and returns 11%, the other a beta of 1.4 and returns 14.6%.',
      '- Return for one point of beta (the market premium): (14.6 − 11) ÷ (1.4 − 0.8) = **6%**',
      '- Risk-free rate: 11 − 0.8 × 6 = **6.2%**',
      '- Market return, at a beta of 1: 6.2 + 6 = **12.2%**',
      'With this line any third share can be judged. If a share is **not** fairly priced, it must not be used to find the line.',
      '',
      '**When the line moves.** More expected inflation lifts the whole line. More fear makes it steeper, and this hits aggressive shares most. A higher required return means a lower price today.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Beta from past returns: the characteristic line',
    steps: [
      { title: 'Take the risk-free rate off', md: 'Five years, returns above that rate. Market: 4, 10, −6, 12, 0, average 4. Share: −8, 17, −2, 20, 3, average 6.' },
      { title: 'Multiply the deviations', md: 'Deviations from the averages, share × market, added up: 0 + 66 + 80 + 112 + 12 = **270**. Those of the market squared: 0 + 36 + 100 + 64 + 16 = **216**.' },
      { title: 'Slope', md: 'Beta = 270 ÷ 216 = **1.25**. Covariance ÷ variance gives the same figure, as both would be divided by the same number of years.' },
      { title: 'Intercept', md: 'Alpha = 6 − 1.25 × 4 = **+1 point** a year. If **whole** returns are used, the intercept also holds risk-free rate × (1 − beta). Take this off first.' },
      { title: 'How good is the fit?', md: 'The squares of the share add up to 586. The market explains 270² ÷ (216 × 586) = **58%** of the variance. The other 42% is own risk. The fit says how sure beta is, and not how high it is.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Moving a portfolio to a wanted beta**',
      'The beta of the whole is the average of its parts, weighted by value. Shares of ₹ 50 lakh have a beta of 1.5.',
      '- **Down to 1.2 with treasury bills:** keep 1.2 ÷ 1.5 = 80% in shares. Sell **₹ 10 lakh**, the same part of each share.',
      '- **Up to 1.8 with a loan** at the risk-free rate: buy 1.8 ÷ 1.5 − 1 = 20% more. Borrow **₹ 10 lakh**.',
      '- **Down to 1.2 and stay in shares:** sell shares with a beta of 1.75 and buy others with 0.5. Each rupee moved takes 1.25 away. Move 50 × 0.3 ÷ 1.25 = **₹ 12 lakh**.',
      '',
      'A rule that is often met says “value × change in beta”, here 50 × 0.3 = ₹ 15 lakh. For a sale into bills this is right only if the shares have a beta of 1. Selling ₹ 15 lakh of these shares would bring the beta down to 1.05.',
      '**Do not mix this up with a hedge.** There the shares stay, and futures on the index are sold beside them. The index has a beta of 1, so there the rule is right: futures worth ₹ 15 lakh. See “Hedging with futures”.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**If tests go against the model, why is it still used?**',
      'The usual test has two steps. First estimate the betas, then see whether average returns rise with them. Over long periods the line was **flatter** than it should be and cut the axis **above** the risk-free rate. Shares of small firms, and shares that are cheap beside their book value, gave more than their betas explained.',
      'But the verdict is not simple. The true market portfolio holds every risky asset, also land and private firms. Nobody can observe it, so each test also tests the **index** that stands for it. Estimated betas hold errors, and these alone make the line look flatter. And past averages are not what investors had expected.',
      'So the model is kept as a clear and cheap first answer: spread your money, and ask a higher return for more market risk. Later models add further factors. They are the subject of “Single index, multifactor and arbitrage pricing models”.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Main assumptions of the capital asset pricing model', 'Investors dislike risk, share one period and the same expectations, lend and borrow at one risk-free rate, pay no taxes or dealing costs, and cannot move prices.', 'All see the same market line.', 'Adding “all hold equal amounts of the risk-free security”.'),
  card('c1', 'Which risky assets does each investor hold in the model?', 'The market portfolio: all risky assets in proportion to their value.', 'A careful investor adds bills, a bold one a loan.', 'Giving bold investors other shares.'),
  card('c1', 'What if loans cost more than bills earn?', 'The capital market line gets a bend. Beyond the market portfolio it climbs more slowly.', 'Lend at 6%, borrow at 11%.', 'Drawing one straight line all the same.'),
  card('c2', 'Capital market line', 'Expected return = risk-free rate + (market premium ÷ risk of the market) × standard deviation. For efficient mixes only.', '6 + (8 ÷ 20) × 15 = 12%.', 'Reading a single share off this line.'),
  card('c2', 'Security market line', 'Required return = risk-free rate + beta × market premium. For any fairly priced holding.', '6 + 0.5 × 8 = 10%.', 'Calling beta the slope of this line.'),
  card('c2', 'A share with standard deviation 30% and correlation 0.5: what part of the premium of an efficient mix with 30% does it earn?', 'Half. The part equals the correlation with the market.', 'Mix 12 points, share 6 points.', 'Squaring the correlation.'),
  card('c2', 'More fear, or more inflation: how does the security market line move?', 'More fear: steeper. More expected inflation: the whole line moves up.', 'Premium from 7 to 9 points: a beta of 1.5 needs 3 points more.', 'Moving the line up by one distance in both cases.'),
  card('c3', 'Alpha', 'Expected return less the return that beta calls for.', '17 − 20 = −3 points.', 'Taking the market return as the yardstick.'),
  card('c3', 'Share above the security market line', 'Offers more than its risk calls for, so its price is too low. Buy.', 'Alpha +1: price rises until alpha is nil.', '“Above the line, so too dear.”'),
  card('c3', 'Fair price if the value in a year is known', '(Expected price + dividend) ÷ (1 + required return).', '111 ÷ 1.10 = 100.91.', 'Discounting at the expected return.'),
  card('c4', 'Market premium behind two fairly priced shares', 'Difference of returns ÷ difference of betas.', '(14.6 − 11) ÷ (1.4 − 0.8) = 6.', 'Dividing one return by its beta.'),
  card('c4', 'Risk-free rate behind a fairly priced share', 'Its return − beta × market premium.', '11 − 0.8 × 6 = 6.2%.', 'Forgetting to test that the share is fairly priced.'),
  card('c5', 'Characteristic line', 'Line of best fit through returns of a share against those of the market over time. Slope: beta.', 'Share = 1 + 1.25 × market.', 'Mixing it up with the security market line across many shares.'),
  card('c5', 'Beta by least squares', '(nΣMS − ΣM × ΣS) ÷ (nΣM² − (ΣM)²).', 'n is the number of periods.', 'Putting the squares of the share at the bottom.'),
  card('c5', 'Alpha from a line through whole returns', 'Intercept − risk-free rate × (1 − beta).', '3 − 6 × (1 − 0.5) = 0.', 'Taking the intercept itself.'),
  card('c5', 'Does a high beta mean a good fit?', 'No. Beta is the slope. The square of the correlation is the fit.', 'Beta 1.2 with a correlation of 0.4: fit 16%.', 'Reading beta as “part explained”.'),
  card('c6', 'Aggressive and defensive shares', 'Beta above 1: moves farther than the market, both ways. Beta from 0 to 1: moves less.', 'Racing cycles 1.75, salt 0.5.', 'Thinking that aggressive shares only gain more.'),
  card('c6', 'Shares to sell for a lower beta, with the money in bills', 'Value × (1 − wanted beta ÷ present beta).', '50 × (1 − 1.2 ÷ 1.5) = 10.', 'Value × fall in beta.'),
  card('c6', 'Loan for a higher beta', 'Value × (wanted beta ÷ present beta − 1), put into the same shares.', '50 × (1.8 ÷ 1.5 − 1) = 10.', 'Forgetting that the loan also adds to losses.'),
  card('c6', 'Money to move from share P to share Q', 'Value × fall in beta ÷ (beta of P − beta of Q).', '50 × 0.3 ÷ 1.25 = 12.', 'Dividing by the beta of P alone.'),
  card('c7', 'How does the line found in tests differ from the model?', 'It is flatter and starts above the risk-free rate.', 'Low betas gave more than required, high betas less.', '“Beta earns nothing.” The line still climbs.'),
  card('c7', 'Why can the model hardly be tested for good?', 'The true market portfolio cannot be observed. A test also tests the index used.', 'Land and private firms are missing in an index.', 'Taking one share index for the market itself.'),
  card('c7', 'Size effect and value effect', 'Small firms, and shares with a high book value for their price, gave more over long periods than beta explained.', 'Both became factors in later models.', 'Taking them for a sure gain each year.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Two fairly priced shares have betas of 0.5 and 1.5 and expected returns of 9% and 17%. What is the expected return of the market?',
    hints: ['The market has a beta of 1.'],
    working: 'Premium: (17 − 9) ÷ (1.5 − 0.5) = 8. Risk-free rate: 9 − 4 = 5. Market: 5 + 8 = 13%.',
    explanation: '13%. A beta of 1 lies half way between the two, and so does the return on a straight line.',
    choices: [
      ['8%', 'Gave the market premium.', 'The risk-free rate has to be added.', 'key'],
      ['18%', 'Divided 9% by its beta.', 'The risk-free part does not grow with beta.'],
      '13%',
      ['5%', 'Gave the risk-free rate.', 'That is the return at a beta of nil.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Share X is expected to return 16% with a beta of 1.5, share Y 11% with a beta of 0.6. The risk-free rate is 6% and the market return 13%. Which statement is right?',
    hints: ['Find the required return of each share.'],
    working: 'X: 6 + 1.5 × 7 = 16.5, alpha −0.5. Y: 6 + 0.6 × 7 = 10.2, alpha +0.8.',
    explanation: 'Y is priced too low and X a little too high, although X returns more.',
    choices: [
      ['X is the bargain, as it returns 3 points more than the market', 'Used the market as the yardstick.', 'X carries one and a half times the market risk.', 'key'],
      'Y is the bargain, as it returns 0.8 points more than required',
      ['Both are bargains, as both return more than 6%', 'Compared them with the risk-free rate.', 'Risk has to be paid for too.'],
      ['Neither is, as Y returns less than the market', 'Asked a defensive share for the market return.', 'With a beta of 0.6 it needs 10.2% only.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Two analysts study one share. Returns are taken above the risk-free rate. One divides the sums of products by n, the other by n − 1, for the covariance and for the variance of the market alike. What differs in their results?',
    hints: ['Beta is a ratio.'],
    working: 'Beta = (sum of products ÷ d) ÷ (sum of squares ÷ d). The divisor d cancels out.',
    explanation: 'Covariance and variance differ, but beta, alpha and the fit are the same.',
    choices: [
      ['Beta is a little higher with n − 1', 'Changed the top only.', 'The bottom grows by the same factor.', 'key'],
      ['Alpha is a little higher with n − 1', 'Let the averages change.', 'The averages are divided by n in both cases.'],
      ['The fit is a little better with n − 1', 'Took the divisor for more knowledge.', 'The fit is a ratio too.'],
      'Covariance and variance differ, but beta is the same',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A portfolio of ₹ 80 lakh has a beta of 0.9. The owner wants 1.2 and may borrow at the risk-free rate. The loan buys an **index fund** with a beta of 1. How large must the loan be?',
    hints: ['Each borrowed rupee brings a beta of 1, set against the owner’s ₹ 80 lakh.'],
    working: 'Needed: 80 × 1.2 = 96. Present: 80 × 0.9 = 72. Missing: 24, at 1 for each rupee: ₹ 24 lakh.',
    explanation: '₹ 24 lakh. Here “value × change in beta” is right, as the fund that is bought has a beta of 1.',
    choices: [
      ['₹ 26.67 lakh', 'Used the rule for buying more of the same shares.', 'That holds if the loan buys shares with a beta of 0.9.', 'key'],
      ['₹ 20 lakh', 'Divided by the wanted beta.', 'The fund that is bought has a beta of 1.'],
      '₹ 24 lakh',
      ['₹ 96 lakh', 'Gave value × wanted beta.', 'The portfolio brings 72 of the 96 already.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A test over many years finds: average return above the risk-free rate = 3 + 4 × beta, in points. The market beat the risk-free rate by 7 points on average. What does the finding say about the model?',
    hints: ['Which figures should stand in place of 3 and 4?'],
    working: 'The model says 0 + 7 × beta. Found: a start at 3 and a slope of 4. At a beta of 1 both give 7.',
    explanation: 'Shares with a beta below 1 gave more than the model asks for, and shares with a beta above 1 gave less.',
    choices: [
      ['Every share gave 3 points more than the model asks for', 'Looked at the intercept only.', 'The slope is lower by 3 as well.', 'key'],
      ['The model holds, as the line climbs with beta', 'Asked only for the direction.', 'The model fixes the start at nil and the slope at 7.'],
      'Low betas gave more than the model asks for, high betas less',
      ['Beta is of no use, as the slope is not equal to 7', 'Threw the measure out.', 'A slope of 4 still shows a clear reward for beta.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: the model behind the rule'),
  cardsLevel(T, 2, 'Cards: lines, alpha, beta and tests'),
  questionLevel(T, 3, 'recognition', 'Assumptions, terms and kinds of shares', 10, 0.8, { templateIds: ['V32.which-assumption-is-broken', 'V32.match-terms-of-the-model', 'V32.how-does-it-follow-the-market', 'V32.true-of-the-two-lines'] }),
  questionLevel(T, 4, 'practice', 'Along the lines and back to beta', 10, 0.7, { templateIds: ['V32.another-point-on-the-capital-line', 'V32.beta-behind-a-fair-return', 'V32.beta-from-two-market-states'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Two shares, one line, and alpha', 8, 0.7, { templateIds: ['V32.fair-return-of-a-third-share', 'V32.alpha-from-price-and-dividend', 'V32.gap-between-the-two-lines'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Beta from past returns', 10, 0.7, { templateIds: ['V32.beta-from-the-sums-of-five-years', 'V32.three-statements-on-estimating-beta', 'V32.true-of-the-tests', 'V32.tf-assumptions-and-tests'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Prices, portfolios and a wanted beta', 10, 0.7, { templateIds: ['V32.shares-to-sell-for-a-lower-beta', 'V32.alpha-from-price-and-dividend', 'V32.fair-return-of-a-third-share', 'V32.gap-between-the-two-lines'] }),
  questionLevel(T, 8, 'complex', 'Hidden alpha, new prices and advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Capital asset pricing model (CAPM)', definition: 'A model in which the required return is the risk-free rate plus beta × the market premium.' },
  { term: 'Market portfolio', definition: 'All risky assets together, each with its share in their total value. In practice a broad index stands for it.' },
  { term: 'Security market line', definition: 'The straight line that gives the required return for each beta.' },
  { term: 'Capital market line', definition: 'The straight line of efficient portfolios: mixes of the market portfolio with lending or borrowing at the risk-free rate.' },
  { term: 'Market price of risk', definition: 'Market premium ÷ standard deviation of the market. It is the slope of the capital market line.' },
  { term: 'Alpha', definition: 'Expected (or past average) return less the return that the model calls for.' },
  { term: 'Characteristic line', definition: 'The line of best fit through the returns of one share against those of the market. Its slope is beta.' },
  { term: 'Aggressive share', definition: 'A share with a beta above 1. It tends to move farther than the market, up and down.' },
  { term: 'Defensive share', definition: 'A share with a beta between nil and 1. It tends to follow the market, but by less.' },
  { term: 'Coefficient of determination', definition: 'The square of the correlation: the part of the variance of a share that the market explains.' },
  { term: 'Zero-beta portfolio', definition: 'A risky portfolio whose return does not move with the market. It can take the place of the risk-free security in the model.' },
  { term: 'Size effect', definition: 'The finding that shares of small firms gave more over long periods than their betas explained.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M9',
    unitTitle: 'Asset pricing theories',
    title: 'Capital asset pricing model in depth',
    summary: 'What the model assumes, the security market line beside the capital market line, alpha and the price of a share, the risk-free rate and market return behind two shares, beta from past returns, a portfolio moved to a wanted beta, and what tests of the model have found.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
