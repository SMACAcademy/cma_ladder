/**
 * V07 Certainty equivalents and risk-adjusted rates: the topic pack. Sure sums in place of risky flows, layers of a
 * risk-adjusted rate, a project beta, how the two methods hang together, where they part, and counting risk twice.
 */
import { formatRupees } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { netPresentValue, pvFactor } from '@/engine/finance/investment';
import { matchingCoefficient, sureFlows, sureNpv } from '@/engine/investment/riskMethods';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { fallingColumns } from './V07.drawing';

const T = 'V07';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'The certainty equivalent', oneLiner: 'The sure sum that is as welcome as a risky flow; as a share of the expected flow it is the coefficient.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'NPV from sure flows', oneLiner: 'Cut each expected flow by its coefficient, then discount at the risk-free rate.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Building a risk-adjusted rate', oneLiner: 'Risk-free rate + premium for the normal risk of the firm + or − an extra for this project.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'The beta of a project', oneLiner: 'Take beta from listed firms in the trade of the project, not from the firm that pays.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'How the two methods hang together', oneLiner: 'Matching coefficient = factor at the risk-adjusted rate ÷ factor at the risk-free rate. It falls with time.', links: ['c1', 'c3', 'c6'] },
  { id: 'c6', title: 'Where the methods part', oneLiner: 'One rate assumes that risk grows evenly with time and fits badly to sure costs and to doubts that end early.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'Counting risk twice, or not at all', oneLiner: 'One allowance for risk: in the flows or in the rate.', links: ['c2', 'c3'] },
];

/** The lifts: ₹ lakh, three years. */
export const FLOWS = [10, 10, 10];
export const OUTLAY = 20;
export const BOARD = [0.95, 0.85, 0.75];
export const [FREE, RISKY] = [6, 14];
export const SURE = sureNpv(FREE, OUTLAY, FLOWS, BOARD, 3);
export const RATE = netPresentValue(RISKY, OUTLAY, FLOWS, 3);
export const TWICE = netPresentValue(RISKY, OUTLAY, sureFlows(FLOWS, BOARD), 3);
export const MATCH = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => matchingCoefficient(FREE, RISKY, n));
const f3 = (rate: number, n: number) => toDecimals(pvFactor(rate, n, 3), 3);
const r = (lakh: number) => `${lakh < 0 ? '−' : ''}${formatRupees(Math.round(Math.abs(lakh) * 1_00_000))}`;
const m = (n: number) => toDecimals(MATCH[n - 1] ?? 0, 2);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The board of the lift maker gives the flow of year 3 a coefficient of 0.75. What does this mean?',
    hints: ['Expected flow ₹ 10,00,000.'],
    working: '0.75 × ₹ 10,00,000 = ₹ 7,50,000.',
    explanation: 'The board would be just as happy with a sure ₹ 7,50,000 in year 3 as with the risky ₹ 10,00,000.',
    choices: [
      ['The flow will come with a chance of 75%', 'Took the coefficient for a probability.', 'Chances are already inside the expected flow.', 'key'],
      'A sure ₹ 7,50,000 in year 3 would be just as welcome',
      ['₹ 7,50,000 today would be just as welcome', 'Mixed in the waiting.', 'The sure sum is one of the same year. Discounting comes afterwards.'],
      ['The flow must be discounted at 25%', 'Turned the cut into a rate.', 'The rate is the risk-free one.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: `Look at the third sum of the example, which ends at ${r(TWICE)}. Why must the board not go by it?`,
    hints: ['Which allowances for risk does it contain?'],
    working: 'The flows were cut by 0.95, 0.85 and 0.75. The 14% holds a premium of 8 points for the same risk.',
    explanation: 'Risk is counted twice. Each allowance alone leaves the plan with an NPV of about ₹ 3 lakh.',
    choices: [
      ['Because a negative NPV can never be right for a lift maker', 'Judged the sum by its result.', 'Plans can have a negative NPV. The method is what is wrong here.'],
      ['Because the coefficients are too high for a rate of 14%', 'Wanted an even larger cut.', 'With 14% there should be no cut at all.', 'key'],
      'Because it allows for the same risk in the flows and in the rate',
      ['Because the outlay was not multiplied by a coefficient', 'Cut a sure sum.', 'The outlay is paid now and is certain.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A sure sum or a gamble?**',
      'Somebody owes you ₹ 1,000 and often forgets. A friend offers you ₹ 850 for the claim, in cash, on the day it is due. If you are just willing to take it, ₹ 850 is your **certainty equivalent**, and 0.85 is your **coefficient**. You judge the risk by yourself and not by a formula.',
      '',
      'A project has risky flows in every year. There are two ways to allow for the risk:',
      '- **In the flows.** Cut each expected flow to its certainty equivalent. Then discount at the **risk-free rate**, which pays for waiting only.',
      '- **In the rate.** Leave the expected flows as they are. Discount at a **risk-adjusted rate**, which pays for waiting and for risk.',
      '',
      'In both cases the outlay is paid today and is usually certain. It is not cut.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a factory for home lifts',
    md: [
      `Uday Lifts can build the factory for ${r(OUTLAY)}. It expects ${r(10)} a year for three years. The risk-free rate is ${FREE}%. The board gives coefficients of 0.95, 0.85 and 0.75. For plans of this kind the firm asks ${RISKY}%.`,
      '',
      `**1. Certainty equivalents.** Sure flows: ${r(9.5)}, ${r(8.5)} and ${r(7.5)}. At ${FREE}%: ${r(9.5)} × ${f3(6, 1)} + ${r(8.5)} × ${f3(6, 2)} + ${r(7.5)} × ${f3(6, 3)} − ${r(OUTLAY)} = **${r(SURE)}**.`,
      `**2. Risk-adjusted rate.** ${r(10)} × (${f3(14, 1)} + ${f3(14, 2)} + ${f3(14, 3)}) − ${r(OUTLAY)} = **${r(RATE)}**.`,
      `**3. Both at once (wrong).** Sure flows at ${RISKY}%: **${r(TWICE)}**. A sound plan would be turned down.`,
      '',
      'Methods 1 and 2 are both right. Each allows for the risk once. They differ a little, since this board does not see the risk quite as the 14% does.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Building the risk-adjusted rate',
    steps: [
      { title: 'Start with the risk-free rate', md: 'For example 6%, the pay for waiting.' },
      { title: 'Add the premium for normal risk', md: 'Say 5 points. The two together, 11%, are the average cost of capital of the firm. It fits plans that are as risky as the firm itself.' },
      { title: 'Add or take off an extra for this plan', md: 'Say +3 for new goods, or −2 for safe savings. Firms often use **classes of risk** or a scale based on the coefficient of variation.' },
      { title: 'Or use a project beta', md: 'For a plan in another trade, take the beta of listed firms of **that** trade: risk-free rate + beta × market premium. If those firms have debt, their betas must first be freed from it. This is taught in “Levered and unlevered beta”.' },
    ],
  },
  { type: 'diagram', svg: fallingColumns(MATCH, (x) => toDecimals(x, 2)), alt: `Columns for the years 1 to 8. The coefficient that matches a rate of 14% with a risk-free rate of 6% falls from ${m(1)} in year 1 to ${m(3)} in year 3 and ${m(8)} in year 8.` },
  {
    type: 'why',
    md: [
      '**Why does one rate stand for falling coefficients?**',
      'Both methods give the same present value if',
      '**coefficient of year n = ((1 + risk-free rate) ÷ (1 + risk-adjusted rate))ⁿ**,',
      'which is the factor at the high rate ÷ the factor at the risk-free rate.',
      `For the lifts: ${m(1)}, ${m(2)}, ${m(3)}. Each further year takes off the same share again. So one rate says: “The risk grows evenly, year after year.”`,
      '',
      'Often this is not so:',
      '- **The doubt ends early.** After a test year, most is known. One high rate goes on charging for a doubt that is gone.',
      '- **A sure cost comes at the end.** A high rate shrinks it and flatters the plan. It needs the risk-free rate.',
      '- **The board uses one flat coefficient.** Then the yearly rate hidden in it is very high for year 1 and low for year 8.',
      '',
      'In such cases the two methods can give opposite verdicts. Ask which picture of the risk fits the facts.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Which flow goes with which rate?',
      head: ['Flow', 'Rate', 'Fault if mixed'],
      rows: [
        ['Sure flow, or certainty equivalent', 'Risk-free rate', 'With a high rate, risk counts twice'],
        ['Expected flow, risk of the firm', 'Average cost of capital', 'An extra would count normal risk twice'],
        ['Expected flow, other risk', 'Rate for the risk of the plan', 'The firm’s own rate lets in weak risky plans'],
        ['Sure cost at the end', 'Risk-free rate', 'A high rate hides the cost'],
      ],
    },
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Certainty equivalent', 'The sure sum that is as welcome as a risky flow of the same date.', '₹ 7,50,000 for certain instead of an expected ₹ 10,00,000.', 'Taking it for a sum of today. It has still to be discounted.'),
  card('c1', 'Certainty equivalent coefficient', 'Sure sum ÷ expected flow. For risky inflows it lies between 0 and 1.', '₹ 7,50,000 ÷ ₹ 10,00,000 = 0.75.', 'Dividing by the best result, or reading it as a probability.'),
  card('c1', 'Coefficient and risk', 'The higher the risk of an inflow, the lower its coefficient. A sure flow has 1.', 'Year 1: 0.95. Year 3: 0.75.', 'Giving the risky plan the high coefficient.'),
  card('c2', 'NPV by certainty equivalents', 'Sum of (coefficient × expected flow × factor at the risk-free rate) − outlay.', `The lifts: ${r(SURE)}.`, 'Discounting at the cost of capital.'),
  card('c2', 'Which project would get the higher rate?', 'The one with the lower coefficients: the board sees more risk in it.', 'Coefficients 0.8, 0.7, 0.5 against 0.9, 0.8, 0.7: the first one.', 'Taking the project with the lower NPV for the riskier one.'),
  card('c3', 'Layers of a risk-adjusted rate', 'Risk-free rate + premium for the normal risk of the firm + or − an extra for the project.', '6% + 5% + 3% = 14%.', 'Adding the extra to the risk-free rate only.'),
  card('c3', 'Average cost of capital as a discount rate', 'It fits only projects that are as risky as the firm’s usual business.', 'The 41st shop of a chain of 40.', 'Using it for every plan that the firm pays for.'),
  card('c3', 'Rates by coefficient of variation', 'Standard deviation ÷ expected value picks a rate from a scale fixed beforehand.', '0.40: 12%. 0.80: 14%.', 'Turning the ratio round.'),
  card('c4', 'Project beta', 'The beta of listed firms in the trade of the project, cleared of the effect of debt.', 'A salt maker plans cinemas: use the beta of cinemas.', 'Using the beta of the firm that invests.'),
  card('c4', 'Beta of a group without debt', 'Average of the betas of its trades, weighted by value.', '0.6 × 0.9 + 0.4 × 1.9 = 1.3.', 'Using 1.3 for a plan in either trade.'),
  card('c5', 'Matching coefficient', '((1 + risk-free rate) ÷ (1 + risk-adjusted rate))ⁿ, or one factor ÷ the other.', `6% and 14%, year 3: 0.675 ÷ 0.840 = ${m(3)}.`, 'Putting the risk-free factor on top. Then it is above 1.'),
  card('c5', 'Rate hidden in a coefficient', '(1 + risk-free rate) ÷ nth root of the coefficient − 1.', '8%, 0.81 for year 2: 1.08 ÷ 0.9 − 1 = 20%.', 'Forgetting the root for a later year.'),
  card('c5', 'Same coefficient below 1 in every year', 'The yearly rate hidden in it falls from year to year.', '0.80 cuts year 1 hard and year 8 mildly.', 'Calling it a steady premium.'),
  card('c6', 'What one risk-adjusted rate assumes', 'That risk grows evenly with time, as the premium is compounded.', 'A premium of 8 points leaves 0.93 of year 1 and 0.56 of year 8.', 'Using it when the doubt ends after a test year.'),
  card('c6', 'Sure cost at the end of a project', 'Discount it at the risk-free rate.', 'A fixed price to fill a pit in year 8.', 'Using the high rate “to be careful”. It makes the cost look small.'),
  card('c6', 'Risk that falls after some years', 'Discount the later years at the low rate to the turning date, and from there at the high rate.', 'Years 3 to 6 at 10% to year 2, then at 16% to today.', 'Using the low rate for the way through the risky years.'),
  card('c7', 'Counting risk twice', 'Cutting the flows and using a rate with a premium for the same risk.', `The lifts: ${r(TWICE)} instead of ${r(SURE)}.`, 'Thinking that a sum with more caution is a better sum.'),
  card('c7', 'Expected flow or hopeful flow?', 'A rate with a premium goes with expected flows: averages over good and bad results.', '0.6 × ₹ 20 lakh + 0.4 × ₹ 5 lakh = ₹ 14 lakh.', 'Raising the rate to mend a hopeful forecast.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A risky inflow of year 1 and one of year 4 are both expected to be ₹ 5 lakh. The board gives them the coefficients 0.92 and 0.92. A sure sum is due in year 4 as well. Which statement is right?',
    hints: ['What is the coefficient of a sure sum?'],
    working: 'The sure sum has 1. Equal coefficients mean equal cuts, not equal present values.',
    explanation: 'The board cuts both risky flows by 8%, and the sure sum by nothing. The two risky flows still differ in value today, since one comes three years later.',
    choices: [
      'Both risky flows are cut by 8%, and the sure sum has a coefficient of 1',
      ['Both risky flows are worth the same today, as their coefficients are equal', 'Forgot the waiting.', 'The flow of year 4 is discounted for three more years.', 'key'],
      ['The sure sum has a coefficient of nil, since it carries no risk', 'Took the coefficient for a measure of risk.', 'Nothing is cut from a sure sum, so its coefficient is 1.'],
      ['Both risky flows come with a probability of 92%', 'Took the coefficient for a probability.', 'Probabilities are already in the expected flows.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The average cost of capital of a paint maker is 12%, with a risk-free rate of 7%. Its rule: “New goods: 4 points extra. Savings of power: 3 points less.” Which rate goes with a plan to save power, and how much of it is pay for risk?',
    hints: ['12% already holds one premium.'],
    working: '12 − 3 = 9%. 9 − 7 = 2 points.',
    explanation: 'The rate is 9%, and 2 points of it are pay for risk. The premium for this plan is negative only against the normal risk of the firm.',
    choices: [
      ['4%, and nothing of it is pay for risk', 'Took the 3 points off the risk-free rate.', 'They come off the average cost of capital.'],
      '9%, and 2 points of it are pay for risk',
      ['9%, and −3 points of it are pay for risk', 'Took the extra for the whole premium.', 'The normal premium of 5 points is in the rate as well: 5 − 3 = 2.', 'key'],
      ['12%, and 5 points of it are pay for risk', 'Kept to one rate for all.', 'A safe plan of this kind has its own class.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A board uses the coefficient 0.90 for year 1 and 0.90 for year 2, with a risk-free rate of 8%. Which yearly risk-adjusted rates are hidden in these figures?',
    conventions: ['The square root of 0.90 is 0.9487.'],
    hints: ['Year 1: 1.08 ÷ 0.90. For year 2 take the root first.'],
    working: 'Year 1: 1.08 ÷ 0.90 − 1 = 20%. Year 2: 1.08 ÷ 0.9487 − 1 = 13.84%.',
    explanation: '20% for year 1 and about 13.8% a year for year 2. A flat coefficient treats the near flow as the riskier one, which the board hardly meant.',
    choices: [
      ['20% for both years', 'Read a flat coefficient as a flat rate.', 'In year 2 the same cut is spread over two years.', 'key'],
      ['18% for both years', 'Added the cut of 10% to the risk-free rate.', 'The two are combined by division, and the root is needed for year 2.'],
      ['20% for year 1 and about 29.6% for year 2', 'Gave the rate for two years together.', '1.08² ÷ 0.90 is growth over two years. The question asks for yearly rates.'],
      '20% for year 1 and about 13.8% for year 2',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A maker of candles without debt has a beta of 0.6. It wants to open ski lodges. Listed lodges without debt have a beta of 1.5. The risk-free rate is 6% and the market premium 8 points. The lodges have an IRR of 15%. What is right?',
    hints: ['Two rates can be worked out. Which one is the hurdle?'],
    working: 'Candles: 6 + 0.6 × 8 = 10.8%. Lodges: 6 + 1.5 × 8 = 18%.',
    explanation: 'The lodges need 18%, so an IRR of 15% is not enough. The 10.8% would let the plan in.',
    choices: [
      ['Accept: the firm needs only 10.8%', 'Used the beta of the firm.', 'The money goes into lodges, whose risk calls for 18%.', 'key'],
      ['Accept: 15% is above the market’s 14%', 'Used the return of the market.', 'This fits a beta of 1.'],
      'Refuse: lodges need 18%',
      ['Refuse: lodges need 21%', 'Multiplied the whole market return by beta.', '1.5 × 14% = 21% leaves out that beta applies to the premium only.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Plan S has sure flows from a contract in years 1 to 3 and a risky sale in year 4. Plan T has the risky sale in year 1 and sure flows in years 2 to 4. One director wants to use 15% for all flows of both plans, the risk-free rate being 7%. What is the effect?',
    hints: ['In which years does each plan carry sure flows, and what does 15% do to them?'],
    working: 'The surplus of 8 points is charged on sure flows for years 1 to 3 in S, and for years 2 to 4 in T.',
    explanation: 'Both plans look worse than they are. T suffers more, since its sure flows lie later and the premium is compounded.',
    choices: [
      ['Both plans look better than they are, since 15% is a careful rate', 'Took a high rate for a high value.', 'A high rate lowers the present value of receipts.'],
      'Both look worse than they are, and T more so if the sums are alike',
      ['Only S looks worse, since its risk lies in a late year', 'Looked at the risky sale only.', 'It is on the sure flows that 15% is wrong. Both plans have them.', 'key'],
      ['Neither is harmed, since the same rate is used for both', 'Took an equal rate for a fair one.', 'It hits the plan with late sure flows harder.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A plan has expected flows, a risk-free rate of 6%, an average cost of capital of 11%, and a risk equal to that of the firm. Four juniors propose methods. Which one allows for the risk exactly once?',
    hints: ['Count the allowances in each proposal.'],
    working: 'Expected flows at 11%: once. All others: none or two.',
    explanation: 'Expected flows at 11%. Sure flows at 6% would do as well, but nobody proposes this.',
    choices: [
      ['Expected flows at 6%', 'Left the risk out.', 'Neither the flows nor the rate allow for it.'],
      ['Certainty equivalents at 11%', 'Counted the risk twice.', 'The cut and the premium of 5 points stand for the same risk.', 'key'],
      ['Expected flows at 16%, with 5 points extra for risk', 'Added the normal premium again.', 'The 11% already holds it, and the plan has no extra risk.'],
      'Expected flows at 11%',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: cut the flow or raise the rate'),
  cardsLevel(T, 2, 'Cards: coefficients and rates'),
  questionLevel(T, 3, 'recognition', 'Know the two methods', 10, 0.8, { templateIds: ['V07.which-rate-fits-these-flows', 'V07.match-terms-of-risk', 'V07.true-of-the-two-methods', 'V07.coefficient-from-a-sure-sum'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'NPV both ways', 8, 0.7, { templateIds: ['V07.npv-from-sure-flows', 'V07.npv-at-a-rate-set-by-the-spread', 'V07.npv-at-the-rate-of-its-own-trade', 'V07.rate-hidden-in-a-coefficient'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The link between the methods', 10, 0.7, { templateIds: ['V07.coefficient-that-matches-a-rate', 'V07.rate-hidden-in-a-coefficient', 'V07.three-statements-on-the-link', 'V07.which-plan-and-which-is-riskier', 'V07.tf-risk-adjusted-rates'], handwrittenIds: hwIds(T, 4, 6) }),
  questionLevel(T, 7, 'medium', 'Faults in the allowance', 10, 0.7, { templateIds: ['V07.what-is-wrong-with-this-allowance', 'V07.npv-from-sure-flows', 'V07.npv-at-the-rate-of-its-own-trade', 'V07.npv-at-a-rate-set-by-the-spread', 'V07.which-plan-and-which-is-riskier'] }),
  questionLevel(T, 8, 'complex', 'When the methods part', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Certainty equivalent', definition: 'The sure sum that a decision maker finds as good as a risky flow of the same date.' },
  { term: 'Certainty equivalent coefficient', definition: 'Certainty equivalent ÷ expected flow. Between 0 and 1 for a risky inflow.' },
  { term: 'Risk-free rate', definition: 'The return on money that is lent without risk; the pay for waiting.' },
  { term: 'Risk-adjusted discount rate', definition: 'A rate for expected flows that holds a premium for the risk of the project. Often shortened to RADR.' },
  { term: 'Normal risk premium', definition: 'The premium for the usual business of a firm. With the risk-free rate it gives the average cost of capital.' },
  { term: 'Class of risk', definition: 'A group of projects that share one discount rate, such as replacements, new goods or research.' },
  { term: 'Project beta', definition: 'A measure of how strongly the flows of a project move with the market, taken from listed firms of the same trade.' },
  { term: 'Matching coefficient', definition: 'The coefficient that gives a flow the same present value as a chosen risk-adjusted rate.' },
  { term: 'Counting risk twice', definition: 'Cutting flows for risk and also discounting them at a rate that holds a premium for the same risk.' },
  { term: 'Hurdle rate', definition: 'The least return that a project must promise. It should follow the risk of the project.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M2',
    unitTitle: 'Evaluation of risky proposals',
    title: 'Certainty equivalents and risk-adjusted rates',
    summary: 'Sure sums in place of risky flows and NPV at the risk-free rate; the layers of a risk-adjusted rate, classes of risk and a project beta; how a coefficient and a rate hang together and why coefficients fall with time; where the two methods part; and the danger of counting risk twice.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
