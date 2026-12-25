/**
 * V35 Measures of portfolio performance: the topic pack. Sharpe, Treynor, Jensen, M squared, Sortino and information ratio,
 * which of them fits which holder, Fama's split of the extra return, and money weighted against time weighted return.
 */
import { averageMoneyReturn, downside, informationRatio, jensen, mSquared, sharpe, sortino, split, spread, treynor, yearsOfProof } from '@/engine/investment/performance';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { marketLine, splitPicture } from './V35.drawing';

const T = 'V35';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const d2 = (x: number) => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), 2)}`;
const d3 = (x: number) => toDecimals(x, 3);

const concepts: Concept[] = [
  { id: 'c1', title: 'Sharpe ratio: pay for total risk', oneLiner: '(Return − risk-free rate) ÷ standard deviation.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Treynor ratio and Jensen’s alpha', oneLiner: 'Both measure pay for beta: one as a ratio, the other in points of return.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'M squared: the lead at equal risk', oneLiner: 'Risk-free rate + Sharpe ratio × risk of the market.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Sortino ratio: only shortfalls count', oneLiner: 'A jump upwards is no risk. Only returns below a target are.', links: ['c1', 'c6'] },
  { id: 'c5', title: 'Information ratio and proof of skill', oneLiner: 'Average lead ÷ tracking error. A small ratio needs a long record.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Which measure for which holder?', oneLiner: 'Ask what else the holder owns. Then it is clear which risk counts.', links: ['c1', 'c2'] },
  { id: 'c7', title: 'Fama’s split of the extra return', oneLiner: 'Pay for beta, pay for a narrow spread, and what is left for the choice of shares.', links: ['c2', 'c6'] },
  { id: 'c8', title: 'Money weighted or time weighted', oneLiner: 'The client’s result depends on when money came. The manager’s must not.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

export const FREE = 6;
export const MARKET = { r: 13, sd: 16 } as const;
export const FUNDS = [{ name: 'Fund A', r: 16, sd: 25, beta: 0.9 }, { name: 'Fund B', r: 14, sd: 17, beta: 1 }] as const;
const marks = (f: { r: number; sd: number; beta: number }) => ({ sharpe: sharpe(f.r, FREE, f.sd), treynor: treynor(f.r, FREE, f.beta), alpha: jensen(f.r, FREE, f.beta, MARKET.r), m2: mSquared(f.r, FREE, f.sd, MARKET.sd) });
export const A = marks(FUNDS[0]);
export const B = marks(FUNDS[1]);
export const M = marks({ ...MARKET, beta: 1 });
const splitOf = (f: { r: number; sd: number; beta: number }) => split({ r: f.r, free: FREE, beta: f.beta, sd: f.sd, market: MARKET.r, sdMarket: MARKET.sd });
export const SPLIT_A = splitOf(FUNDS[0]);
export const SPLIT_B = splitOf(FUNDS[1]);

export const YEARS = [22, -4, 15, 9, 18] as const;
export const INDEX = [18, -2, 12, 11, 16] as const;
export const LEADS = YEARS.map((x, i) => x - (INDEX[i] as number));
export const TARGET = 8;
export const DOWN = downside(YEARS, TARGET);
export const SORTINO = sortino(YEARS, TARGET);
export const TE = spread(LEADS);
export const IR = informationRatio(LEADS);
export const PROOF = yearsOfProof(1, TE);
export const CLIENT = averageMoneyReturn(10, 18, 6, 27);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Fund X has a higher Treynor ratio than fund Y, but a lower Sharpe ratio. Both beat the index by both measures. Which holder should prefer X?',
    hints: ['X has more own risk for each unit of beta. Who does not feel own risk?'],
    working: 'Treynor counts beta only. Sharpe counts own risk too, and X has more of it.',
    explanation: 'A holder with a wide spread of other shares. There the own risk of X is lost among the rest, and X pays more for its beta.',
    choices: [
      'A trust that adds it to three hundred other shares',
      ['A pensioner who owns nothing else', 'Matched the ratios the wrong way round.', 'This holder bears own risk, so the Sharpe ratio decides, and Y is ahead.', 'key'],
      ['Every holder, as X earns more for its beta', 'Took beta for the whole risk.', 'For a holder of X alone own risk counts as well.'],
      ['No holder, as the two ratios disagree', 'Took the contradiction for a fault.', 'They answer the questions of two holders.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A manager doubled one rupee in three years. The trust that hired the manager has lost money in the same three years. How can both be true?',
    hints: ['When was most of the money at work?'],
    working: 'Time weighted: growth of one rupee that stayed. Money weighted: large sums count more.',
    explanation: 'The trust paid in most of its money shortly before a fall. The good years worked on a small sum, the bad stretch on a large one.',
    choices: [
      ['The manager must have used another index', 'Looked at the benchmark.', 'Neither figure is measured against an index.'],
      ['One of the two figures must be wrong', 'Expected one return for both.', 'They are equal only if no money comes or goes.', 'key'],
      'Most of the money came in just before a fall',
      ['The trust has paid too much tax', 'Looked for a cost.', 'No tax is mentioned, and it could not eat up a doubling.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A return says nothing until you know its risk.**',
      'You know from “Return and risk of a portfolio” that total risk has two parts: market risk, measured by beta, and own risk. Each measure sets the **extra return** over the risk-free rate against one kind of risk.',
      '',
      '- **Sharpe ratio** = (return − risk-free rate) ÷ standard deviation. All risk counts.',
      '- **Treynor ratio** = (return − risk-free rate) ÷ beta. Only market risk counts. The market itself scores its extra return.',
      '- **Jensen’s alpha** = return − [risk-free rate + beta × (market − risk-free rate)]. The same idea in points of return.',
      '- **M squared** = risk-free rate + Sharpe ratio × standard deviation of the market. The fund is mixed with bills, or bought with a loan, until it has the risk of the market. The result can be set beside the market return.',
      '- **Sortino ratio** = (average return − target) ÷ downside deviation. Only years below the target count as risk.',
      '- **Information ratio** = average lead over the benchmark ÷ tracking error.',
      '',
      '**Which one?** Ask what else the holder owns.',
      '- **Nothing else:** Sharpe or M squared.',
      '- **A wide spread of other shares:** Treynor or alpha.',
      '- **A manager may leave a benchmark:** information ratio.',
      '- **A minimum has been promised:** Sortino.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two winners',
    md: [
      `Bills bring ${FREE}%. Fund A holds a few shares, fund B a great many.`,
      '',
      `**Sharpe:** A (16 − 6) ÷ 25 = ${d3(A.sharpe)}; B (14 − 6) ÷ 17 = **${d3(B.sharpe)}**; market ${d3(M.sharpe)}.`,
      `**M squared:** A 6 + 0.400 × 16 = ${d2(A.m2)}%; B **${d2(B.m2)}%**; market 13.00%. At equal risk A was behind the market.`,
      `**Treynor:** A 10 ÷ 0.9 = **${d2(A.treynor)}** points; B ${d2(B.treynor)}; market ${d2(M.treynor)}.`,
      `**Alpha:** A 16 − (6 + 0.9 × 7) = **${d2(A.alpha)}%**; B 14 − 13 = ${d2(B.alpha)}%.`,
      '**Verdict:** B is the better single fund. A is the better addition to a wide spread. The ranks differ since A has much own risk: beta does not see it, the standard deviation does.',
    ].join('\n'),
    table: {
      caption: 'A year on average',
      head: ['Holding', 'Return', 'Standard deviation', 'Beta'],
      rows: [...FUNDS.map((f) => [f.name, `${f.r}%`, `${f.sd}%`, toDecimals(f.beta, 1)]), ['Market', `${MARKET.r}%`, `${MARKET.sd}%`, '1.0']],
    },
  },
  { type: 'diagram', svg: marketLine(FREE, MARKET, [{ name: 'Fund A', r: 16, sd: 25, dx: 8, dy: 14 }, { name: 'Fund B', r: 14, sd: 17, dx: -30, dy: -22 }]), alt: 'Return against standard deviation. A line runs from the risk-free rate of 6% through the market at 16% risk and 13% return. Fund B lies above the line, fund A below it.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Fama’s split** asks where the extra return came from.',
      '1. **Pay for market risk:** beta × (market − risk-free rate).',
      '2. **Pay for a narrow spread:** (standard deviation ÷ that of the market − beta) × (market − risk-free rate).',
      '3. **Net gain from the choice of shares:** what is left.',
      'Parts 2 and 3 together are Jensen’s alpha. For fund A: 6.30 + 4.64 − 0.94 = 10 points. Its alpha of 3.70 does not pay for the risk that was not spread away.',
      '',
      '**Three traps**',
      '- **Negative ratios.** In a year in which funds earn less than bills, more risk brings a Sharpe or Treynor ratio closer to nil. The riskier loser looks better. Compare return and risk one by one, or take a longer time.',
      '- **The wrong index.** Alpha, Treynor ratio and information ratio hang on the index. A fund of small firms needs an index of small firms.',
      '- **Short records.** An average lead is convincing only if it is about twice its standard error, tracking error ÷ √years.',
      '',
      '**Whose return?**',
      '- **Time weighted:** value the portfolio whenever money moves, and multiply the growth factors. It judges the **manager**.',
      '- **Money weighted:** the internal rate of return of all payments. It shows the result of the **client**. Quick approximation: gain ÷ average money at work.',
      'Both were worked out in “Net asset value, loads and returns”.',
    ].join('\n'),
  },
  { type: 'diagram', svg: splitPicture(SPLIT_A), alt: 'Fund A in Fama’s split. It earned 10.00 points above bills. It had to earn 6.30 points for market risk and 4.64 points for the risk that was not spread away. So 0.94 points are missing.' },
  {
    type: 'example',
    title: 'Worked example: five years of a manager, and a client',
    md: [
      '**Leads:** 4, −2, 3, −2, 2, on average 1 point. Squared deviations: 32. Tracking error: √(32 ÷ 4) = 2.83%.',
      `**Information ratio:** 1 ÷ 2.83 = **${d3(IR)}**.`,
      `**Proof?** The lead has to be twice 2.83 ÷ √years. This takes (2 × 2.83)² = **${Math.round(PROOF)} years**. Five years prove nothing.`,
      `**Sortino ratio for a target of ${TARGET}%:** only year 2 fell short, by 12 points. Downside deviation: √(144 ÷ 5) = ${d2(DOWN)}%. Average return 12%: (12 − 8) ÷ ${d2(DOWN)} = **${d3(SORTINO)}**.`,
      '',
      '**A client in another fund:** ₹ 10 lakh grew by 20% in six months. Then ₹ 18 lakh came in, and the fund lost 10%.',
      '- **Manager:** 1.20 × 0.90 − 1 = **+8%**, time weighted.',
      `- **Client:** 10 → 12, then 30 → 27. Paid in 28, so the loss is ₹ 1 lakh on 10 + 18 × 6 ÷ 12 = 19 lakh: about **${d2(CLIENT)}%**.`,
    ].join('\n'),
    table: {
      caption: 'Yearly returns',
      head: ['Year', 'Fund', 'Benchmark'],
      rows: YEARS.map((x, i) => [String(i + 1), `${x < 0 ? '−' : ''}${Math.abs(x)}%`, `${(INDEX[i] as number) < 0 ? '−' : ''}${Math.abs(INDEX[i] as number)}%`]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why are there so many measures?**',
      'Because “risk” is not one thing. A family with a single fund fears every swing. A trust with three hundred firms hardly notices the troubles of one of them. A school that needs its scholarships in June fears only the bad year.',
      '',
      'So a ranking without a holder has no meaning. In a written answer, first name the holder, then the risk that counts, and only then the ratio. If two measures disagree, do not call one of them wrong. **Say what the difference tells:** a high Treynor beside a low Sharpe ratio means much own risk.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Sharpe ratio', '(Return − risk-free rate) ÷ standard deviation.', '(14 − 6) ÷ 17 = 0.471.', 'Leaving the risk-free rate in.'),
  card('c1', 'Sharpe ratio and bills', 'Mixing a fund with bills does not change the ratio: extra return and risk shrink alike.', 'Half in B: 4 ÷ 8.5 = 0.471.', 'Thinking that bills improve the ratio.'),
  card('c1', 'From months to a year', 'Yearly ratio = monthly ratio × √12, for independent months.', '0.12 × 3.46 = 0.42.', 'Multiplying by 12.'),
  card('c2', 'Treynor ratio', '(Return − risk-free rate) ÷ beta, in points for one unit of beta.', '10 ÷ 0.9 = 11.11 points. The market scores 7.', 'Comparing it with a Sharpe ratio.'),
  card('c2', 'Jensen’s alpha', 'Return − [risk-free rate + beta × (market − risk-free rate)].', '16 − 12.3 = 3.7%.', 'Multiplying beta by the whole return of the market.'),
  card('c2', 'Alpha and Treynor ratio', 'Alpha = beta × (Treynor ratio of the fund − that of the market).', '0.9 × (11.11 − 7) = 3.7.', 'Expecting the same ranking: alpha grows with beta.'),
  card('c3', 'M squared', 'Risk-free rate + Sharpe ratio × risk of the market.', '6 + 0.4 × 16 = 12.4%.', 'Scaling the whole return instead of the extra return.'),
  card('c3', 'Lead by M squared', 'M squared − return of the market = (Sharpe of the fund − Sharpe of the market) × risk of the market.', '12.4 − 13 = −0.6 points.', 'Using the risk of the fund.'),
  card('c4', 'Downside deviation', '√(sum of squared shortfalls ÷ number of all periods).', '√(144 ÷ 5) = 5.37%.', 'Dividing by the weak years only.'),
  card('c4', 'Sortino ratio', '(Average return − target) ÷ downside deviation.', '(12 − 8) ÷ 5.37 = 0.745.', 'Comparing ratios with different targets.'),
  card('c5', 'Information ratio', 'Average lead ÷ standard deviation of the leads.', '1 ÷ 2.83 = 0.354.', 'Taking the rate on bills off.'),
  card('c5', 'Years of proof', '(2 × tracking error ÷ lead)² years.', '(2 × 2.83 ÷ 1)² = 32 years.', 'Calling three good years proof.'),
  card('c5', 'Appraisal ratio', 'Alpha ÷ own risk. Own variance = total variance − beta² × variance of the market.', '3.7 ÷ √(625 − 207.4) = 0.181.', 'Subtracting standard deviations.'),
  card('c6', 'Holder of one fund', 'Total risk counts: Sharpe ratio or M squared.', 'A pensioner with a single fund.', 'Judging by alpha.'),
  card('c6', 'Holder of a wide spread', 'Beta counts: Treynor ratio or alpha.', 'A trust with three hundred firms.', 'Rejecting a fund for its own risk.'),
  card('c6', 'Why ranks differ', 'Funds with much own risk rank higher by Treynor than by Sharpe.', 'Fund A in the example.', 'Calling one of the two ratios wrong.'),
  card('c6', 'Negative ratios', 'With a negative extra return more risk brings the ratio closer to nil. Do not rank by it.', '−12 ÷ 30 = −0.40 “beats” −10 ÷ 12 = −0.83.', 'Preferring the riskier loser.'),
  card('c7', 'Fama: pay for market risk', 'Beta × (market − risk-free rate).', '0.9 × 7 = 6.3 points.', 'Calling it skill.'),
  card('c7', 'Fama: pay for a narrow spread', '(Risk of the fund ÷ risk of the market − beta) × (market − risk-free rate).', '(25 ÷ 16 − 0.9) × 7 = 4.64.', 'Leaving beta out.'),
  card('c7', 'Fama: net selectivity', 'Alpha − pay for the narrow spread.', '3.70 − 4.64 = −0.94.', 'Stopping at alpha for a holder of one fund.'),
  card('c8', 'Time weighted return', 'Multiply the growth factors between the payments. It judges the manager.', '1.20 × 0.90 − 1 = 8%.', 'Adding the returns.'),
  card('c8', 'Money weighted return', 'Internal rate of return of the client’s payments; roughly gain ÷ average money at work.', '−1 ÷ 19 = −5.3%.', 'Blaming the manager for it.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Fund D has a Sharpe ratio of 0.50, the index one of 0.40. The index has a standard deviation of 18%, and bills bring 6%. A saver wants the risk of the index, no more and no less, and may mix the fund with bills or a loan at 6%. How much more a year than with the index can the saver expect, if the past goes on?',
    hints: ['This is the lead by M squared.'],
    working: '(0.50 − 0.40) × 18 = 1.8 points.',
    explanation: '1.8 points a year. The rate on bills cancels out, since both sides earn it.',
    choices: [
      ['0.1 points', 'Gave the gap between the ratios.', 'Each of the 18 points of risk earns 0.1 more.'],
      '1.8 points',
      ['7.8 points', 'Added the risk-free rate.', 'The saver would earn it with the index as well.', 'key'],
      ['9.0 points', 'Gave the extra return of the fund over bills.', 'The index brings 7.2 of these points.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A fund manager has held 70% in an index fund and 30% in bills for years. In a slump the index lost 20%, while bills brought 6%. The fund lost 12.2%, and an advertisement says: “We saved you 7.8 points. This is skill.” What is the alpha of that year?',
    hints: ['Beta of the mix: 0.7. What should such a portfolio have earned?'],
    working: '6 + 0.7 × (−20 − 6) = 6 − 18.2 = −12.2%. Alpha = −12.2 − (−12.2) = 0.',
    explanation: 'Alpha is nil. A lower beta saves money in every slump and costs money in every boom. It takes no skill.',
    choices: [
      ['7.8%', 'Took the plain lead over the index.', 'With a beta of 0.7 the fund had to fall by less.', 'key'],
      ['1.8%', 'Took 0.7 × the fall of the index as the return to be expected.', 'That leaves out what the bills earned: 0.7 × (−20) + 0.3 × 6 = −12.2%.'],
      ['−18.2%', 'Gave the pay for market risk.', 'This is what beta cost in that year.'],
      'Nil',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In a bad year bills brought 6%. Fund R lost 4% with a standard deviation of 25%, fund S lost 4% with one of 10%. By the Sharpe ratio R stands at −0.40 and S at −1.00. Which statement is right?',
    hints: ['Both lost the same. Which one swung more?'],
    working: '(−4 − 6) ÷ 25 = −0.40 and (−4 − 6) ÷ 10 = −1.00.',
    explanation: 'S was better: the same loss with less risk. Dividing a negative figure by a large risk hides the risk instead of showing it.',
    choices: [
      ['R was better, since −0.40 is above −1.00', 'Trusted the order of negative ratios.', 'R had the same loss and two and a half times the risk.', 'key'],
      'S was better: the same loss with less risk',
      ['Both were equally good, as both lost 4%', 'Looked at the return only.', 'The risk differs a great deal.'],
      ['S was better, since −1.00 is above −0.40', 'Turned the order of negative numbers round.', 'The verdict fits, but not the reason: −1.00 is the lower figure.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The market made 6 points more than bills at a risk of 15%. A fund with a beta of 1.0 and a standard deviation of 20% made 8.5 points more than bills. A family has all its savings in this fund. Was the family paid for its risk?',
    hints: ['How much would a risk of 20% earn on the capital market line?'],
    working: 'Pay for total risk: 20 ÷ 15 × 6 = 8.0. Earned: 8.5. Net gain: +0.5.',
    explanation: 'Yes, with 0.5 points to spare. Of the alpha of 2.5 points, 2.0 pay for the risk that was not spread away.',
    choices: [
      ['Yes, with 2.5 points to spare', 'Stopped at alpha.', 'The family bears the own risk too, and it asks for 2.0 points.', 'key'],
      ['No, 2.0 points were missing', 'Gave the pay for the narrow spread as a gap.', 'The alpha of 2.5 covers it.'],
      'Yes, with 0.5 points to spare',
      ['No, 11.5 points short, as 20% of risk needs 20% of return', 'Set return equal to risk.', 'The market paid 0.4 points for each point of risk, not one.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Two managers have the same benchmark. Manager G led by 3 points a year with a tracking error of 6%. Manager H led by 1.2 points with 2%. The trust allows a tracking error of 2% for the whole sum, and the rest may lie in an index fund. Who can bring the larger lead within this limit?',
    hints: ['With a third of the money, G has a tracking error of 2% on the whole.'],
    working: 'G: 2 ÷ 6 = one third of the sum, lead 3 ÷ 3 = 1.0 points. H: the whole sum, 1.2 points.',
    explanation: 'H, with 1.2 against 1.0 points. The information ratios say the same: 0.60 against 0.50.',
    choices: [
      ['G, with 3 points against 1.2', 'Forgot the limit.', 'With the whole sum G would have a tracking error of 6%.', 'key'],
      'H, with 1.2 points against 1.0',
      ['Both the same, as each may use 2%', 'Overlooked what each point of tracking error earns.', 'G earns 0.50 for it, H 0.60.'],
      ['G, with 1.5 points against 1.2', 'Gave G half of the money.', 'Half of it would bring a tracking error of 3%.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: return, and the risk behind it'),
  cardsLevel(T, 2, 'Cards: seven measures and two returns'),
  questionLevel(T, 3, 'recognition', 'Which measure tells what?', 10, 0.8, { templateIds: ['V35.match-measures-with-what-they-tell', 'V35.which-measure-fits-this-case', 'V35.true-of-the-ratios', 'V35.true-of-money-and-time-weighted-returns'] }),
  questionLevel(T, 4, 'practice', 'First sums with each measure', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'From yearly returns to a ratio', 8, 0.7, { templateIds: ['V35.sharpe-ratio-from-five-years', 'V35.information-ratio-from-yearly-leads', 'V35.scatter-below-a-target', 'V35.treynor-ratio-with-beta-from-a-correlation'], handwrittenIds: hwIds(T, 1) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Equal risk, skill and ranks', 10, 0.7, { templateIds: ['V35.lead-over-the-market-at-equal-risk', 'V35.rupees-more-than-the-index-at-its-risk', 'V35.rupees-that-skill-has-added', 'V35.three-statements-on-ranks', 'V35.tf-ranks-and-alpha'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Fama’s split and whose return', 10, 0.7, { templateIds: ['V35.return-asked-for-a-narrow-spread', 'V35.gain-on-the-average-money-at-work', 'V35.scatter-below-a-target', 'V35.information-ratio-from-yearly-leads'] }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Extra return', definition: 'The return of a holding less the risk-free rate of the same time, also called excess return. For the market it is the market premium.' },
  { term: 'Sharpe ratio', definition: 'The extra return divided by the standard deviation of the holding.' },
  { term: 'Treynor ratio', definition: 'The extra return divided by the beta of the holding.' },
  { term: 'Jensen’s alpha', definition: 'The return less the one that the capital asset pricing model asks for the beta of the holding.' },
  { term: 'M squared', definition: 'The return that a portfolio would have had if it had been brought to the risk of the market with bills or a loan.' },
  { term: 'Downside deviation', definition: 'The root of the mean squared shortfall below a target, taken over all periods.' },
  { term: 'Sortino ratio', definition: 'The average return above a target, divided by the downside deviation from this target.' },
  { term: 'Information ratio', definition: 'The average lead over a benchmark, divided by the standard deviation of the leads.' },
  { term: 'Appraisal ratio', definition: 'Alpha divided by the own risk that the market does not explain.' },
  { term: 'Net selectivity', definition: 'In Fama’s split: the extra return that is left after pay for the total risk of the portfolio.' },
  { term: 'Time weighted return', definition: 'The linked growth of the stretches between payments. It does not depend on when money came or went.' },
  { term: 'Money weighted return', definition: 'The internal rate of return of all payments of an investor and the final worth.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M10',
    unitTitle: 'Portfolio performance evaluation and revision',
    title: 'Measures of portfolio performance',
    summary: 'Sharpe ratio, Treynor ratio and Jensen’s alpha; M squared; downside deviation and Sortino ratio; information ratio, appraisal ratio and how long a record must be; which measure fits which holder and why ranks differ; negative ratios; Fama’s split of the extra return; and money weighted against time weighted return.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
