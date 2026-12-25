/** F03 Risk, return and the capital asset pricing model: the topic pack. */
import { toDecimals } from '@/engine/math/round';
import { alpha, covarianceOf, expected, leastRiskWeight, pairRisk, requiredReturn, varianceOf } from '@/engine/finance/riskReturn';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F03';

const concepts: Concept[] = [
  { id: 'c1', title: 'The return of a period', oneLiner: 'Dividend and change in price together, on the price at the start.', links: ['c2'] },
  { id: 'c2', title: 'Expected return and spread', oneLiner: 'Weigh results by probability. The standard deviation measures how far they scatter.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Two securities together', oneLiner: 'Returns average out. Risks do so only if both move in perfect step.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The mix with the least risk', oneLiner: 'Weights found from both variances and the covariance.', links: ['c3', 'c8'] },
  { id: 'c5', title: 'Two kinds of risk', oneLiner: 'Own risk can be spread away. Market risk stays.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Beta', oneLiner: 'Covariance with the market ÷ variance of the market.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'The return that risk calls for', oneLiner: 'Risk-free rate + beta × market premium. Compare it with the return expected.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Efficient portfolios and two lines', oneLiner: 'One line uses total risk, for efficient portfolios. The other uses beta, for any security.', links: ['c4', 'c7'] },
];

// ---------------------------------------------------------------- the worked figures

/** Two shares over three states of the coming year. */
export const CASE = { p: [0.3, 0.4, 0.3], solar: [30, 12, -6], tea: [4, 10, 16], free: 6, market: 13 };
const [es, et] = [expected(CASE.solar, CASE.p), expected(CASE.tea, CASE.p)];
const [vs, vt, cov] = [varianceOf(CASE.solar, CASE.p), varianceOf(CASE.tea, CASE.p), covarianceOf(CASE.solar, CASE.tea, CASE.p)];
const [ss, st] = [Math.sqrt(vs), Math.sqrt(vt)];
const r = cov / (ss * st);
const w = leastRiskWeight(ss, st, r);
/** A second pair, which does not move in perfect opposition. */
export const PAIR = { a: 20, b: 10, r: 0.2, ra: 16, rb: 10 };
const pw = leastRiskWeight(PAIR.a, PAIR.b, PAIR.r);
export const FIGURES = { es, et, vs, vt, cov, r, w, pw, half: pairRisk(0.5, PAIR.a, PAIR.b, PAIR.r), least: pairRisk(pw, PAIR.a, PAIR.b, PAIR.r), need: requiredReturn(CASE.free, 1.4, CASE.market), extra: alpha(17, CASE.free, 1.4, CASE.market) };
const F = FIGURES;
const p1 = (x: number) => Number(toDecimals(x, 1));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Half of the money goes into a share with a standard deviation of 20%, and half into another with 20%. The two returns are not related at all. What can you say about the risk of the mix?',
    hints: ['Some good years of one will meet bad years of the other.'],
    working: 'Variance: (0.5 × 20)² + (0.5 × 20)² = 200. Standard deviation: √200 = 14.14%.',
    explanation: 'It is about 14%. With a correlation of nil the joint term drops out, and part of the movements cancel.',
    choices: [
      ['It is 20%, as both shares have that risk', 'Averaged the two risks.', 'That holds only for a correlation of +1.', 'key'],
      ['It is nil, as the shares are not related', 'Took no relation for perfect opposition.', 'Risk can vanish only at a correlation of −1.'],
      'It is about 14%, as some movements cancel out',
      ['It is 10%, as each share is held only by half', 'Counted one half alone.', 'The other half swings too.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: `The risk-free rate is ${CASE.free}% and the market is expected to return ${CASE.market}%. A share with a beta of 1.4 is expected to return 17%. Under the capital asset pricing model, what follows?`,
    hints: ['Find the return that a beta of 1.4 calls for.'],
    working: `Required: 6% + 1.4 × (13% − 6%) = ${p1(F.need)}%. Expected: 17%, which is ${p1(F.extra)} points more.`,
    explanation: 'The share offers more than its market risk calls for. Its price is low, and it lies above the security market line.',
    choices: [
      'It is underpriced, as 15.8% would be enough',
      ['It is overpriced, as 17% is above the 13% of the market', 'Compared it with the market and turned price and return round.', 'A beta of 1.4 has its own yardstick, and a high return means a low price.', 'key'],
      ['It is overpriced, as 18.2% would be required', 'Multiplied the whole market return by beta.', 'Beta belongs to the premium over the risk-free rate.'],
      ['It is fairly priced, as a high beta explains 17%', 'Did not work out how much the beta explains.', 'A beta of 1.4 explains 15.8%.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const pc = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(x)}%`;
const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Return.** What you gain in a period is the dividend and the change in price. Set both against the price at the **start**. A past return is called ex post, and a return you expect is called ex ante.',
      '',
      '**Risk.** Nobody knows next year’s return. List the states that may come, with their probabilities:',
      '- **Expected return:** each return × its probability, added up.',
      '- **Variance:** each distance from the expected return, squared, × its probability.',
      '- **Standard deviation:** the square root of the variance. It is in percent again.',
      '- **Coefficient of variation:** standard deviation ÷ expected return. Use it when expected returns differ.',
      '',
      'If you have **past years** and no probabilities, average the squares over the number of years (whole population) or over one less (sample). A question should say which. If it does not, state your choice.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: solar panels and tea',
    md: [
      'A share of a maker of solar panels does well in a dry year. A share of a tea company does well in a wet one.',
      '',
      `**Solar:** expected return 0.3 × 30 + 0.4 × 12 + 0.3 × (−6) = **${F.es}%**. Variance 0.3 × 18² + 0 + 0.3 × 18² = ${p1(F.vs)}, so the standard deviation is **${toDecimals(ss, 2)}%**.`,
      `**Tea:** expected return **${F.et}%**. Variance 0.3 × 6² + 0 + 0.3 × 6² = ${p1(F.vt)}, so the standard deviation is **${toDecimals(st, 2)}%**.`,
      `**Covariance:** 0.3 × 18 × (−6) + 0 + 0.3 × (−18) × 6 = **−${p1(-F.cov)}**. The correlation is −${p1(-F.cov)} ÷ (${toDecimals(ss, 2)} × ${toDecimals(st, 2)}) = **−1**. They move in perfect opposition.`,
      '',
      `So one mix has no risk at all. Put **${p1(F.w * 100)}%** in solar and ${p1(100 - F.w * 100)}% in tea. Every state then gives ${p1(F.w * 30 + (1 - F.w) * 4)}%.`,
      'In real life a correlation of −1 is hardly ever seen. But any figure below +1 helps a little.',
    ].join('\n'),
    table: {
      caption: 'Returns in three states',
      head: ['State', 'Probability', 'Solar', 'Tea', 'One part solar, three parts tea'],
      rows: ['Dry year', 'Normal year', 'Wet year'].map((s, i) => {
        const [a, b] = [CASE.solar[i] as number, CASE.tea[i] as number];
        return [s, String(CASE.p[i]), pc(a), pc(b), pc((a + 3 * b) / 4)];
      }),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Two securities, any correlation**',
      '- Return of the mix = the weighted average of the returns.',
      '- Variance of the mix = (share of P × risk of P)² + (share of Q × risk of Q)² + 2 × share of P × share of Q × covariance.',
      '- Covariance = correlation × both standard deviations.',
      '',
      '**The mix with the least risk.** Share of P = (variance of Q − covariance) ÷ (variance of P + variance of Q − 2 × covariance).',
      `Take risks of ${PAIR.a}% and ${PAIR.b}% and a correlation of ${PAIR.r}. The covariance is ${PAIR.r * PAIR.a * PAIR.b}. The share of P is (100 − 40) ÷ (400 + 100 − 80) = **${p1(F.pw * 100)}%**. The risk is then ${toDecimals(F.least, 2)}%, which is **below the risk of either security**. Half and half would give ${toDecimals(F.half, 2)}%.`,
      'If the formula gives a share below nil or above 100%, the safer security alone has the least risk, unless short selling is allowed.',
      '',
      '**Which mixes are worth a look?** A portfolio is **efficient** if no other gives more return for the same risk, or less risk for the same return. Together these make the **efficient frontier**. Which point suits you depends on how much risk you can bear.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Two kinds of risk',
      head: ['Point', 'Own risk', 'Market risk'],
      rows: [
        ['Other names', 'Unsystematic, specific or diversifiable risk', 'Systematic or non-diversifiable risk'],
        ['Examples', 'Business risk, financial risk, the risk that a borrower does not pay', 'Market risk, interest rate risk, purchasing power (inflation) risk'],
        ['Comes from', 'A strike, a lost customer, a new rival, heavy debt of one firm', 'Interest rates, inflation, war, a slump'],
        ['Hits', 'One firm or one trade', 'Nearly all securities'],
        ['Holding many shares', 'Removes most of it', 'Cannot remove it'],
        ['Measured by', 'Total variance less the market part', 'Beta'],
        ['Paid for by the market?', 'No', 'Yes, by the market premium'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Beta** tells how strongly a security follows the market. Beta = covariance with the market ÷ variance of the market. This equals correlation × risk of the security ÷ risk of the market.',
      '- Beta of 1: moves with the market. Above 1: moves more (often called aggressive). Between 0 and 1: moves less (defensive).',
      '- Beta of nil: no market risk. Below nil: tends to move against the market.',
      '- The beta of a portfolio is the average of the betas, weighted by market value.',
      '',
      '**The capital asset pricing model.** Required return = risk-free rate + beta × (market return − risk-free rate). The bracket is the **premium of the market**. If a question gives the premium itself, do not take the risk-free rate off again.',
      'Draw this for every beta and you get the **security market line**. A share above the line offers more than its risk calls for: its price is low. A share below it is priced too high. The difference is called **alpha**.',
      '',
      '**The other line.** The **capital market line** shows mixes of the market portfolio with lending or borrowing at the risk-free rate. It measures risk by standard deviation, so it fits efficient portfolios only.',
      '',
      '**What the model assumes:** investors dislike risk and share the same expectations for one period, all may lend and borrow at the risk-free rate, there are no taxes or dealing costs, and nobody is large enough to move prices. Real markets differ, and a beta from past years is only an estimate.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the market pay nothing for own risk?**',
      'Suppose a share with a high own risk did offer a reward for it. Investors who hold many shares would hardly feel that risk. For them the reward would be a gift, so they would buy.',
      'Their buying would push the price up until the reward was gone. What stays is the reward for the risk that even they cannot avoid: the risk of the market.',
      'So someone who holds a single share bears own risk without being paid for it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Return for one year of holding a share', '(Dividend + price at the end − price at the start) ÷ price at the start.', '₹ 200 to ₹ 208 with a dividend of ₹ 12: 20 ÷ 200 = 10%.', 'Dividing by the price at the end.'),
  card('c1', 'Ex post and ex ante', 'Ex post: what a security did return. Ex ante: what it is expected to return.', '“The share gave 14% last year” is ex post.', 'Using last year’s return as next year’s expected return.'),
  card('c2', 'Expected return', 'Each possible return × its probability, added up.', '0.5 × 20% + 0.5 × (−4%) = 8%.', 'Taking a plain average when the states are not equally likely.'),
  card('c2', 'Variance and standard deviation', 'Variance: probability × squared distance, added up. Standard deviation: its square root.', 'Returns of 20% and −4%, equally likely: variance 144, standard deviation 12%.', 'Giving the variance as the risk in percent.'),
  card('c2', 'Past returns: population or sample?', 'Divide the squares by the number of years for a population, and by one less for a sample.', 'Squares of 612 over 4 years: 153, or 204 as a sample.', 'Not saying which one you used.'),
  card('c2', 'Coefficient of variation', 'Standard deviation ÷ expected return. The lower, the less risk per point of return.', '12% ÷ 8% = 1.5.', 'Turning the ratio round.'),
  card('c3', 'Covariance and correlation', 'Covariance = correlation × both standard deviations.', '0.5 × 20 × 10 = 100.', 'Using the bare correlation in the formula for the variance.'),
  card('c3', 'Variance of a mix of two securities', '(Share × risk)² of each, + 2 × both shares × covariance.', 'Half each, risks 20% and 10%, covariance 40: 100 + 25 + 20 = 145.', 'Forgetting the 2, or the shares, in the last term.'),
  card('c4', 'Share of P in the mix with the least risk', '(Variance of Q − covariance) ÷ (both variances − 2 × covariance).', '(100 − 40) ÷ (400 + 100 − 80) = 14.3%.', 'Putting the variance of P on top.'),
  card('c4', 'Correlation of −1', 'One mix has no risk. Each share of the money is in proportion to the risk of the other security.', 'Risks of 9% and 21%: 70% and 30% of the money.', 'Putting more money into the riskier security.'),
  card('c5', 'Two kinds of risk', 'Own risk can be spread away. Market risk stays.', 'A fire in one plant is own risk. A rise in interest rates is market risk.', 'Believing that enough shares remove all risk.'),
  card('c5', 'Variance split into two parts', 'Market part: beta² × variance of the market. Own part: the rest.', 'Beta 0.6, risks 28% and 19%: 130 of 784 comes from the market.', 'Forgetting to square beta.'),
  card('c6', 'Beta', 'Covariance with the market ÷ variance of the market, or correlation × own risk ÷ risk of the market.', '0.5 × 24 ÷ 10 = 1.2.', 'Dividing by both standard deviations, which gives the correlation.'),
  card('c6', 'Beta of a portfolio', 'Average of the betas, weighted by market value. Risk-free holdings count with nil.', 'Half in shares with a beta of 1.2, half in treasury bills: 0.6.', 'Leaving the treasury bills out of the weights.'),
  card('c7', 'Required return under the model', 'Risk-free rate + beta × (market return − risk-free rate).', '6% + 1.4 × 7% = 15.8%.', 'Multiplying the whole market return by beta.'),
  card('c7', 'Alpha', 'Expected return less required return. Above nil: priced too low. Below nil: priced too high.', '17% expected, 15.8% required: +1.2 points.', 'Calling a share with a high return overpriced.'),
  card('c8', 'Efficient portfolio', 'No other portfolio gives more return for the same risk, or less risk for the same return.', '14% at a risk of 10% beats 13% at a risk of 12%.', 'Taking the portfolio with the highest return as the only good one.'),
  card('c8', 'Two market lines', 'Security market line: beta, for any security. Capital market line: standard deviation, for efficient portfolios.', 'A single share lies on the first line if fairly priced, and mostly below the second.', 'Taking both lines for the same.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Share X is expected to return 8% with a standard deviation of 6%. Share Y is expected to return 20% with a standard deviation of 12%. Which has more risk for each point of return?',
    hints: ['Compare the coefficients of variation.'],
    working: 'X: 6 ÷ 8 = 0.75. Y: 12 ÷ 20 = 0.60.',
    explanation: 'Share X, at 0.75 against 0.60. Share Y has the larger spread in points, but it also offers far more return.',
    choices: [
      ['Share Y, as its standard deviation is higher', 'Compared the spreads without the returns.', 'The expected returns differ widely, so set each spread against its return.', 'key'],
      ['Share Y, as 20 ÷ 12 is more than 8 ÷ 6', 'Turned the ratio round.', 'Return for each point of risk is higher for Y, which makes Y the better one here.'],
      ['Both alike, as risk grows with return', 'Expected risk and return to stay in proportion.', 'From X to Y the risk doubles, while the return rises to two and a half times.'],
      'Share X, at 0.75 against 0.60',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'Which event is own risk, which a holder of many different shares hardly feels?',
    hints: ['Which event hits one company only?'],
    working: 'A court ban on one medicine touches the company that makes it. The other three events touch nearly all firms.',
    explanation: 'The ban on one medicine. The loss is one company’s own, and rivals may even gain.',
    choices: [
      ['The Reserve Bank raises its policy rate', 'Took a change for the whole market as own risk.', 'Borrowing costs and share prices change nearly everywhere.', 'key'],
      ['Prices of fuel double in a month', 'Took a cost that nearly all firms bear as own risk.', 'Transport and power touch almost every trade.'],
      'A court bans one company’s main medicine',
      ['Consumers in the whole country buy less', 'Took a slump as own risk.', 'A slump hits most firms together.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Share A has a standard deviation of 30% and a correlation of 0.2 with the market. Share B has 18% and 0.8. The market has 15%. Which is true?',
    hints: ['Beta = correlation × own risk ÷ risk of the market.'],
    working: 'A: 0.2 × 30 ÷ 15 = 0.40. B: 0.8 × 18 ÷ 15 = 0.96.',
    explanation: 'A has more total risk but less market risk. In the model B needs the higher return, with a beta of 0.96 against 0.40.',
    choices: [
      ['A has more total risk and needs the higher return', 'Took total risk as the risk that is paid for.', 'Most of the risk of A is its own and can be spread away.', 'key'],
      ['B has more total risk and needs the higher return', 'Mixed up total risk and market risk.', 'The total risk of B is 18%, against 30% for A.'],
      'A has more total risk, but B needs the higher return',
      ['Both need the same return, as both are above the market', 'Compared total risks with that of the market.', 'What is required depends on beta: 0.40 and 0.96.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'P has a standard deviation of 10% and Q of 20%. Their correlation is 0.8. For the lowest risk without short selling, how much should go into P?',
    hints: ['Try the formula, and then look at whether its answer is possible.'],
    working: 'Covariance: 0.8 × 10 × 20 = 160. Share of P: (400 − 160) ÷ (100 + 400 − 320) = 240 ÷ 180 = 133%.',
    explanation: 'All of it. The formula asks for 133% in P, paid for by selling Q short. Without short selling, P alone has the least risk.',
    choices: [
      ['80%, as Q has four times the variance of P', 'Left out the covariance.', 'The two move closely together, so Q adds more risk than it removes.', 'key'],
      ['Two thirds, as Q has twice the risk of P', 'Used the rule for a correlation of −1.', 'Here the correlation is +0.8.'],
      ['133%, as the formula gives this figure', 'Took a figure that cannot be reached.', 'More than 100% in P needs a short sale of Q, which is ruled out.'],
      'All of it, as adding any Q raises the risk',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A share is fairly priced under the capital asset pricing model, yet it lies below the capital market line. How can this be?',
    hints: ['Which measure of risk does each line use?'],
    working: 'The capital market line sets return against total risk. A single share has own risk, for which nothing is paid.',
    explanation: 'Part of its total risk is own risk, and the market pays nothing for it. So its return looks low beside its standard deviation.',
    choices: [
      ['It cannot be, as a fair share lies on both lines', 'Took both lines for one.', 'They use different measures of risk.', 'key'],
      'Its total risk contains own risk, which earns nothing',
      ['Its beta must be below nil', 'Looked for the cause in beta.', 'The capital market line does not use beta at all.'],
      ['The share must be overpriced after all', 'Used the wrong line to judge a price.', 'For single securities the security market line is the yardstick.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: return, risk and what the market pays for'),
  cardsLevel(T, 2, 'Cards: risk and return'),
  questionLevel(T, 3, 'recognition', 'Which risk, which measure?', 10, 0.8, {
    templateIds: ['F03.which-risk-is-at-work', 'F03.match-measures-with-meanings', 'F03.true-of-efficient-portfolios', 'F03.move-of-a-share-for-a-move-of-the-market'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 4, 'practice', 'Return and spread', 10, 0.7, {
    templateIds: ['F03.return-of-one-year-on-a-share', 'F03.expected-return-over-three-states', 'F03.risk-for-each-point-of-return', 'F03.standard-deviation-of-a-return', 'F03.risk-from-the-returns-of-past-years'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 5, 'guided', 'Two securities together', 8, 0.7, {
    templateIds: ['F03.expected-return-of-three-holdings', 'F03.covariance-from-a-correlation', 'F03.risk-of-a-mix-of-two-securities', 'F03.risk-of-a-mix-in-a-special-case'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Mixes and spreading', 10, 0.7, {
    templateIds: ['F03.share-of-money-for-a-wanted-return', 'F03.mix-that-removes-all-risk', 'F03.which-of-four-mixes-is-dominated', 'F03.market-part-of-the-risk', 'F03.three-statements-on-spreading', 'F03.tf-spreading-money'],
  }),
  questionLevel(T, 7, 'medium', 'Beta and the required return', 10, 0.7, {
    templateIds: ['F03.beta-from-a-covariance', 'F03.beta-from-a-correlation', 'F03.beta-of-a-whole-portfolio', 'F03.required-return-with-the-premium-given', 'F03.priced-too-high-or-too-low', 'F03.true-of-the-pricing-model', 'F03.return-on-the-capital-market-line'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Total return', definition: 'Dividend or interest together with the change in price, on the price at the start.' },
  { term: 'Expected return', definition: 'The average of the possible returns, weighted by their probabilities.' },
  { term: 'Standard deviation', definition: 'The usual measure of total risk: the root of the average squared distance from the expected return.' },
  { term: 'Coefficient of variation', definition: 'Standard deviation divided by expected return.' },
  { term: 'Covariance', definition: 'A measure of how two returns move together; above nil if they tend to move the same way.' },
  { term: 'Diversification', definition: 'Holding different securities so that own risks cancel out.' },
  { term: 'Systematic risk', definition: 'Risk that touches nearly all securities and stays in any spread; also called market risk.' },
  { term: 'Unsystematic risk', definition: 'Risk that is special to one firm or trade and can be spread away.' },
  { term: 'Beta', definition: 'The strength with which a security follows the market.' },
  { term: 'Market risk premium', definition: 'Expected return of the market less the risk-free rate.' },
  { term: 'Alpha', definition: 'Expected return less the return required under the pricing model.' },
  { term: 'Security market line', definition: 'The line of required returns for each beta.' },
  { term: 'Capital market line', definition: 'The line of best returns for each standard deviation, from mixes of the market portfolio with the risk-free rate.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M1',
    unitTitle: 'Fundamentals of financial management',
    title: 'Risk, return and the capital asset pricing model',
    summary:
      'Return for a period, expected return, variance and standard deviation for states or past years, the coefficient of variation, two-security portfolios with correlation, the mix of least risk, own and market risk, beta, the required return, alpha, and the two market lines.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
