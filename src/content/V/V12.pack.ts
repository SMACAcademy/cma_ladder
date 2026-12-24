/**
 * V12 Monte Carlo simulation of a project: the topic pack. Number ranges for several factors, the NPV of a run, what many
 * runs say together, linked factors, the discount rate, and how a board should read the result.
 */
import { annuityFactor } from '@/engine/finance/investment';
import { levelRun, picture } from '@/engine/investment/projectRuns';
import { roundTo, toDecimals } from '@/engine/math/round';
import { drawn, expectedValue } from '@/engine/operations/simulation';
import { standardDeviation } from '@/engine/stats/dispersion';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { resultBars, type Result } from './V12.drawing';

const T = 'V12';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'From chances to number ranges', oneLiner: 'Each value of a factor gets as many random numbers as its chance has per cents.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'A run with several factors', oneLiner: 'One number for each uncertain factor. Everything else follows or is fixed.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'The NPV of a run', oneLiner: 'The figures drawn give one full plan, with its own life, outlay and NPV.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'What many runs say together', oneLiner: 'Average, standard deviation, risk for each rupee, and share of losses.', links: ['c3', 'c6', 'c7'] },
  { id: 'c5', title: 'Factors that hang together', oneLiner: 'If one factor moves another, its table must depend on the first draw.', links: ['c2', 'c7'] },
  { id: 'c6', title: 'Which discount rate?', oneLiner: 'If the spread shows the risk, the rate must not charge for it again.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Reading the result, and its limits', oneLiner: 'How often do we lose, how badly, and can we bear it? No run is better than its inputs.', links: ['c4', 'c6'] },
];

/** The ice plant: ₹ lakh, 5 years, risk-free rate of 7%. */
export const OUTLAY = { values: [100, 120], chances: [60, 40], numbers: [27, 84, 51, 9, 70] };
export const CASH = { values: [20, 30, 40], chances: [25, 50, 25], numbers: [61, 12, 88, 40, 90] };
export const FACTOR = annuityFactor(7, 5, 3);
export const DEAR = annuityFactor(14, 5, 3);
const outs = drawn(OUTLAY.values, OUTLAY.chances, OUTLAY.numbers);
const flows = drawn(CASH.values, CASH.chances, CASH.numbers);
const npvOf = (o: number, c: number, ratePct = 7) => roundTo(levelRun(o, c, 5, ratePct), 6);
export const RUNS = outs.map((o, i) => npvOf(o, flows[i] as number));
export const FIVE = picture(RUNS);
/** All six results with their chances, from the lowest NPV to the highest. */
export const ALL: Result[] = OUTLAY.values.flatMap((o, i) => CASH.values.map((c, j) => ({ npv: npvOf(o, c), chance: ((OUTLAY.chances[i] as number) * (CASH.chances[j] as number)) / 100 }))).sort((a, b) => a.npv - b.npv);
export const LONG_RUN = roundTo(expectedValue(ALL.map((r) => r.npv), ALL.map((r) => r.chance)), 6);
export const CHARGED = roundTo(expectedValue(CASH.values, CASH.chances) * DEAR - expectedValue(OUTLAY.values, OUTLAY.chances), 6);
/** Two years that bring 20 or 40 each: drawn apart, and with one fate for both. */
export const APART = standardDeviation([40, 60, 60, 80]);
export const TOGETHER = standardDeviation([40, 80]);

const two = (n: number) => String(n).padStart(2, '0');
const d2 = (x: number) => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), 2)}`;
const whole = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(x)}`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Run 6 of the ice plant has the random number 60 for the outlay and 24 for the yearly cash flow. What is the NPV of this run?',
    conventions: ['Outlay: 00–59 for ₹ 100 lakh, 60–99 for ₹ 120 lakh. Cash flow: 00–24 for ₹ 20 lakh, 25–74 for ₹ 30 lakh, 75–99 for ₹ 40 lakh. Annuity factor 4.100.'],
    hints: ['Look closely at the ends of the ranges.'],
    working: '60 is the first number for ₹ 120 lakh. 24 is the last one for ₹ 20 lakh. 20 × 4.1 − 120 = −38.',
    explanation: '−₹ 38 lakh. This is the worst mixture: a dear plant and poor years.',
    choices: [
      ['−₹ 18 lakh', 'Gave 60 to the cheaper outlay.', 'The numbers 00 to 59 are sixty numbers. 60 is already the next range.', 'key'],
      ['₹ 3 lakh', 'Gave 24 to the middle cash flow.', 'The numbers 00 to 24 are twenty-five numbers, so 24 still belongs to ₹ 20 lakh.'],
      '−₹ 38 lakh',
      ['−₹ 20 lakh', 'Did not discount.', 'Multiply by the annuity factor of 4.100, not by five years.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The runs of the ice plant were discounted at the risk-free rate, and their long-run average is ₹ 15 lakh. A director says: “An NPV above nil, so we accept.” What is the best reply?',
    hints: ['Has anything been charged for risk so far?'],
    working: 'The rate of 7% pays only for waiting. The risk is still to be judged: a loss in 25% of the runs, of up to ₹ 38 lakh.',
    explanation: 'The average has not been charged for risk. The board must still ask whether ₹ 15 lakh is a fair reward for the spread and for one loss in four runs.',
    choices: [
      ['Right, since an average NPV above nil always means a gain in value', 'Used the NPV rule for an NPV without a charge for risk.', 'The rule fits a rate that contains a reward for risk.', 'key'],
      'Not yet, since this average has not been charged for risk',
      ['Not at all, since a project with losses in some runs is refused', 'Asked for certainty.', 'Nearly every project has such runs.'],
      ['Right, since the risk is already in the rate of 7%', 'Took the risk-free rate for a risky one.', 'It pays only for the time that passes.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A thousand lives of one project**',
      'A cricket team plays one final. If it could play the same final a thousand times, with other weather, other tosses and other catches, you would know how good it is. A project is also played only once. But on paper it can be played as often as you like.',
      '',
      '**Monte Carlo simulation** does this. A computer draws a value for each uncertain factor, works out the NPV, writes it down, and begins again. After thousands of runs you see not one NPV but the whole range, and how often each result comes up.',
      '',
      '1. Name the uncertain factors, and the formula that leads from them to the NPV.',
      '2. Give each value of a factor a chance, and as many random numbers as the chance has per cents.',
      '3. Draw one random number for each factor. Look up the values.',
      '4. Work out the NPV of this run.',
      '5. Repeat many times. Then study average, spread and losses.',
      '',
      'The topic “Sensitivity and scenario analysis” moved one factor, or told three stories. Here all factors move at once.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: an ice plant',
    md: [
      `Sheetala Ice plans a plant for 5 years. The **outlay** is ₹ 100 lakh with a chance of 60%, or ₹ 120 lakh with 40%. The **yearly cash flow** is ₹ 20 lakh (25%), ₹ 30 lakh (50%) or ₹ 40 lakh (25%). At the risk-free rate of 7%, ₹ 1 a year for 5 years is worth ₹ ${toDecimals(FACTOR, 3)}.`,
      '',
      '**Ranges for the outlay:** 00–59 for ₹ 100 lakh, 60–99 for ₹ 120 lakh.',
      '**Ranges for the cash flow:** 00–24, 25–74 and 75–99.',
      `**Run 1:** the numbers are 27 and 61. Outlay ₹ 100 lakh, cash flow ₹ 30 lakh. NPV = 30 × ${toDecimals(FACTOR, 3)} − 100 = **₹ 23 lakh**.`,
      '**Run 2:** the numbers are 84 and 12. Outlay ₹ 120 lakh, cash flow ₹ 20 lakh. NPV = 82 − 120 = **−₹ 38 lakh**.',
      '',
      'Each factor has a random number of its own. A dear plant can meet good years, and a cheap one poor years.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Five runs of the ice plant (₹ lakh)',
      head: ['Run', 'Number', 'Outlay', 'Number', 'Cash flow', 'NPV'],
      rows: RUNS.map((v, i) => [String(i + 1), two(OUTLAY.numbers[i] as number), String(outs[i]), two(CASH.numbers[i] as number), String(flows[i]), whole(v)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**What do the runs say together?**',
      `- **Average:** (23 − 38 + 64 + 23 + 44) ÷ 5 = ₹ ${d2(FIVE.mean)} lakh.`,
      `- **Standard deviation**, with 5 as divisor: ₹ ${d2(FIVE.spread)} lakh. So far do the runs typically lie from the average.`,
      `- **Risk for each rupee** (coefficient of variation): ${d2(FIVE.spread)} ÷ ${d2(FIVE.mean)} = ${d2(FIVE.relative)}.`,
      '- **Losses:** 1 run of 5, or 20%.',
      '',
      `Five runs are far too few. This plan is so small that we can check the long run by hand: 30 × ${toDecimals(FACTOR, 3)} − 108 = **₹ ${whole(LONG_RUN)} lakh** on average, and a loss in 25% of all cases. The five runs were lucky. Thousands of runs come close to the picture below.`,
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: resultBars(ALL, LONG_RUN),
    alt: `Six bars show the possible NPVs of the ice plant in lakh rupees with their chances: ${ALL.map((r) => `${r.npv < 0 ? 'minus ' : ''}${Math.abs(r.npv)} with ${r.chance}%`).join(', ')}. The first two are losses, with 25% together.`,
  },
  {
    type: 'why',
    md: [
      '**Why discount at the risk-free rate?**',
      `A cost of capital usually holds two rewards: one for waiting and one for risk. If a rate of 14% is used, the average NPV of the ice plant is 30 × ${toDecimals(DEAR, 3)} − 108 = −₹ ${d2(-CHARGED)} lakh. The charge for risk is already inside this figure. If the board now looks at the wide spread and marks the project down again, the **same risk is counted twice**.`,
      '',
      'So choose one way. Either the rate charges for risk, and the average NPV is read like any NPV. Or the runs are discounted at the risk-free rate, and the board itself judges the spread. The second way is usual for simulations. But then an average above nil is **not enough** to accept.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'From a toy model to one that a board can trust',
    steps: [
      { title: 'Link what hangs together', md: `A project brings ₹ 20 or 40 lakh in each of two years, each with 50%. If the years are drawn apart, a poor one is often made good by the other: the total has a standard deviation of ₹ ${d2(APART)} lakh. If one fate rules both years, it is ₹ ${d2(TOGETHER)} lakh. Draw the second factor from a table that depends on the first.` },
      { title: 'Let figures follow', md: 'Depreciation follows the outlay drawn, tax follows the profit, the annuity factor follows the life. Work them out anew in every run.' },
      { title: 'Do what the firm would do', md: 'Would the plant be sold after two bad years? Then put this rule into the model. Otherwise the losses look too deep.' },
      { title: 'Compare plans on the same numbers', md: 'Give both plans the same random numbers. Then neither has better luck, and the difference comes from the plans.' },
      { title: 'Ask four questions of the result', md: 'What do we earn on average? How often do we lose? How badly, when we lose? Can the firm bear this loss?' },
      { title: 'Keep the limits in mind', md: 'The chances are mostly judgements, links are hard to measure, and an event that nobody put in never shows up. More runs make the average steadier, but neither the inputs truer nor the project safer. And the method gives **no rule** for yes or no.' },
    ],
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Monte Carlo simulation', 'Draw all uncertain factors at random, find the NPV, repeat thousands of times, and study the spread.', '10,000 possible lives of one ice plant.', 'Taking one run for a forecast.'),
  card('c1', 'Range of random numbers', 'As many numbers as the chance has per cents, one range after the other, from 00.', '25%, 50%, 25%: 00–24, 25–74, 75–99.', 'Beginning with 01, or ending the first range at 25.'),
  card('c1', 'What must be known before the first run?', 'The uncertain factors, their chances and links, and the formula for the NPV.', 'NPV = cash flow × annuity factor − outlay.', 'Hoping that the runs will find the chances.'),
  card('c2', 'How many random numbers for a run?', 'One for each uncertain factor, or one for each factor and year.', 'Outlay and cash flow: two numbers.', 'Using one number for all factors.'),
  card('c2', 'What is not drawn?', 'What is fixed or decided, and what follows from other figures.', 'Rent in a lease; contribution; tax.', 'Drawing depreciation from a table of its own.'),
  card('c2', 'Tax in a run', 'Tax on cash flow less depreciation, with the outlay **of this run**.', '(33 − 68 ÷ 4) × 20% = 3.2.', 'Keeping the depreciation on the planned outlay.'),
  card('c3', 'NPV of a run with level cash', 'Cash flow drawn × annuity factor − outlay drawn.', '30 × 4.1 − 100 = 23.', 'Multiplying by the number of years.'),
  card('c3', 'Run with an uncertain life', 'Look up the life first. Then use the annuity factor of this life.', '4 years: 3.387. 6 years: 4.767.', 'One average factor for all runs.'),
  card('c3', 'One draw for all years, or one for each?', 'One for each year if the years do not hang together. One for all if they share one fate.', 'Rainfall: each year. Success of a product: once.', 'Choosing the way that is quicker to work out.'),
  card('c4', 'Average NPV', 'Sum of the NPVs of all runs ÷ number of runs. Losses count with their minus sign.', '116 ÷ 5 = 23.2.', 'Leaving out the bad runs.'),
  card('c4', 'Standard deviation of the runs', 'Square the distances from the average, take their mean, then the root.', '√1,168.56 = 34.18.', 'Mixing the divisors n and n − 1. The question says which one.'),
  card('c4', 'Coefficient of variation of the NPV', 'Standard deviation ÷ average: the risk for each rupee.', '40 ÷ 50 = 0.8 is better than 20 ÷ 20 = 1.', 'Comparing plans of unlike size by standard deviation alone.'),
  card('c4', 'Chance of a loss from the normal curve', 'Average ÷ standard deviation = z. The area left of −z is the chance.', 'Average 30, spread 20: z = 1.5, chance 6.68%.', 'Giving the area between nil and the average.'),
  card('c5', 'Linked factors', 'The chances of the second factor depend on the value drawn for the first.', 'Strong demand: high price in 85% of cases.', 'Two separate tables for things that hang together.'),
  card('c5', 'What does a missing link do?', 'If good meets good, the spread comes out too small. If one makes up for the other, too large.', 'Units and price: too small. Fuel and fare: too large.', 'Thinking that links never matter for the risk.'),
  card('c6', 'Rate for the runs', 'Risk-free, if the board judges the risk from the spread.', '7% and not 14%.', 'Charging for risk in the rate and again in the spread.'),
  card('c6', 'Average NPV above nil at the risk-free rate', 'Not yet a reason to accept. The reward must be worth the spread.', 'Average 15, but one loss in four runs.', 'Using the NPV rule as if risk had been charged.'),
  card('c7', 'Four questions for the result', 'Average? How often a loss? How deep? Can we bear it?', 'Loss in 4% of runs, but each would end the firm.', 'Looking at the average only.'),
  card('c7', 'What most runs reach', 'Put the runs in order. The NPV with 10% of the runs below it is reached in 90% of them.', '20 runs: the third lowest.', 'Taking 90% of the average.'),
  card('c7', 'What do more runs bring?', 'A steadier average and share of losses. Not better inputs and not a safer project.', '100 runs: 12%. 10,000 runs: 17%.', 'Believing that a million runs make guesses true.'),
  card('c7', 'Limits of the method', 'Chances and links are judged, forgotten dangers stay out, and there is no rule for yes or no.', 'A new bridge nearby that nobody put in.', 'Reading 9.37% as an exact chance.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The life of a drilling machine is 4 years with a chance of 20%, 5 years with 45% and 6 years with 35%. Two-digit random numbers are given to the lives in this order, from 00. The number drawn is 65. What is the life in this run?',
    hints: ['Which numbers belong to 5 years?'],
    working: '4 years: 00–19. 5 years: 45 numbers, 20–64. 6 years: 65–99.',
    explanation: '6 years. The first two lives use up 65 numbers, and these are 00 to 64.',
    choices: [
      ['5 years', 'Let the second range end at 65.', '20% + 45% are 65 numbers. As 00 counts as well, the last of them is 64.', 'key'],
      ['5.15 years', 'Gave the average life.', 'A run uses the value that its number stands for.'],
      '6 years',
      ['Between 5 and 6 years', 'Took 65 for a border between two values.', 'Each number belongs to exactly one value.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In one run, a bakery van costs ₹ 60 lakh in total, brings ₹ 16 lakh a year for 6 years, and its fleet is sold for ₹ 10 lakh at the end of year 6. At 8%, ₹ 1 a year for 6 years is worth ₹ 4.623, and ₹ 1 in year 6 is worth ₹ 0.630. What is the NPV of this run?',
    hints: ['Which of the two factors fits the sale?'],
    working: '16 × 4.623 + 10 × 0.630 − 60 = 73.97 + 6.30 − 60 = 20.27.',
    explanation: '₹ 20.27 lakh. The sale comes once, at the end, so it has the factor of year 6.',
    choices: [
      ['₹ 23.97 lakh', 'Did not discount the sale.', 'Money of year 6 is worth 63 paise a rupee today.', 'key'],
      ['₹ 60.20 lakh', 'Counted the sale in every year.', 'The vans are sold once.'],
      ['₹ 13.97 lakh', 'Left out the sale.', 'It belongs to the cash flows of the run.'],
      '₹ 20.27 lakh',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Five runs of a simulation have an average NPV of ₹ 12 lakh. The sixth run gives −₹ 18 lakh. What is the average of all six runs?',
    hints: ['What is the sum of the first five runs?'],
    working: '5 × 12 = 60. 60 − 18 = 42. 42 ÷ 6 = 7.',
    explanation: '₹ 7 lakh. The first five runs count five times as much as the sixth.',
    choices: [
      ['−₹ 3 lakh', 'Took the middle between 12 and −18.', 'Five runs stand behind the 12, and only one behind the −18.', 'key'],
      '₹ 7 lakh',
      ['₹ 13 lakh', 'Dropped the minus sign.', 'The sixth run is a loss and lowers the average.'],
      ['₹ 8.40 lakh', 'Divided by five.', 'There are now six runs.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Year 1 of a project is good or poor, each with a chance of 50%. Year 2 is like year 1 with a chance of 80%. A model draws both years from separate tables with 50% each. In which share of the runs **should** both years be poor, and what does the model show?',
    hints: ['Follow the poor first year: how often is it followed by another one?'],
    working: 'In truth: 0.5 × 0.8 = 40%. In the model: 0.5 × 0.5 = 25%.',
    explanation: '40%, but the model shows 25%. Without the link, the model hides much of the danger, and much of the chance of two good years as well.',
    choices: [
      ['80%, but the model shows 25%', 'Forgot that the first year is poor only half of the time.', 'The 80% hold only after a poor first year.', 'key'],
      ['25%, and the model shows this', 'Overlooked the link.', 'A poor year is followed by another poor one in 80% of cases.'],
      '40%, but the model shows 25%',
      ['10%, but the model shows 25%', 'Took the chance that year 2 is different.', 'After a poor year 1, year 2 is poor with 80% and good with 20%.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'All runs of a project cost ₹ 90 lakh. On average they bring ₹ 52 lakh in each of two years. The two-year annuity factor is 1.833 at the risk-free rate and 1.646 at a rate with a reward for risk. The board will judge the risk from the spread of the runs. Which average NPV belongs in the report?',
    hints: ['Where does the board meet the risk?'],
    working: '52 × 1.833 − 90 = 95.32 − 90 = 5.32.',
    explanation: '₹ 5.32 lakh, before any charge for risk. The board must now ask whether this is a fair reward for the spread.',
    choices: [
      ['−₹ 4.41 lakh, after a charge for risk', 'Would let the board count the risk twice.', 'The rate has already charged for it, and the spread would do so again.', 'key'],
      ['₹ 14 lakh, without any discount', 'Did not discount.', 'Even sure money is worth less if it comes later.'],
      ['₹ 0.45 lakh, midway between the two rates', 'Mixed two ways of judging.', 'One rate fits the way in which the board will decide.'],
      '₹ 5.32 lakh, before any charge for risk',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'In 1,000 runs, a harbour project has an average NPV of ₹ 30 lakh. In 200 runs it loses, by ₹ 45 lakh on average. A cover would pay ₹ 35 lakh in each run with a loss and would cost ₹ 6 lakh in every run. All sums are present values. What does the average become?',
    hints: ['How often is the cover paid, and how often does it pay out?'],
    working: 'It pays out in 200 of 1,000 runs: 0.2 × 35 = 7. It costs 6. 30 + 7 − 6 = 31.',
    explanation: '₹ 31 lakh. At the same time, the average loss in a bad run falls from ₹ 45 lakh to 45 − 35 + 6 = ₹ 16 lakh. The cover helps in both ways.',
    choices: [
      ['₹ 24 lakh', 'Left out what the cover pays.', 'In one run of five it pays ₹ 35 lakh.', 'key'],
      ['₹ 59 lakh', 'Let the cover pay in every run.', 'It pays only in the 200 runs with a loss.'],
      '₹ 31 lakh',
      ['₹ 35.80 lakh', 'Charged for the cover only in the bad runs.', 'It has to be paid for in every run.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a thousand lives of one project'),
  cardsLevel(T, 2, 'Cards: draws, runs, results'),
  questionLevel(T, 3, 'recognition', 'Know the parts of a model', 10, 0.8, { templateIds: ['V12.place-of-a-figure-in-the-model', 'V12.true-of-setting-up-the-runs', 'V12.match-question-and-figure', 'V12.cash-of-three-drawn-years'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First runs', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'The NPV of a run', 8, 0.7, { templateIds: ['V12.npv-of-one-run', 'V12.npv-of-a-run-with-its-own-life', 'V12.npv-of-a-run-year-by-year'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What the runs say together', 10, 0.7, { templateIds: ['V12.spread-of-five-runs', 'V12.average-loss-when-the-project-loses', 'V12.chance-read-from-1000-runs', 'V12.npv-that-most-runs-reach'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Links and the discount rate', 8, 0.7, { templateIds: ['V12.contribution-when-price-follows-demand', 'V12.average-npv-when-the-spread-shows-the-risk', 'V12.tf-rate-and-risk'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Tax, linked years, two plans, advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Monte Carlo simulation', definition: 'Drawing all uncertain factors of a model at random, again and again, to see the spread of the results.' },
  { term: 'Run', definition: 'One full set of draws with the NPV that follows from it. Also called a trial.' },
  { term: 'Random number', definition: 'A number for which each possible digit is equally likely and does not depend on the one before.' },
  { term: 'Number range', definition: 'The random numbers that stand for one value of a factor. Their share equals the chance of the value.' },
  { term: 'Fixed input', definition: 'A figure that is known or decided and is the same in every run.' },
  { term: 'Linked factors', definition: 'Factors that move together, so that the value of one changes the chances of the other.' },
  { term: 'Standard deviation of the NPV', definition: 'The typical distance of the runs from their average, in rupees.' },
  { term: 'Coefficient of variation', definition: 'Standard deviation ÷ average: the risk for each rupee of the average NPV.' },
  { term: 'Chance of a loss', definition: 'The share of the runs with an NPV below nil.' },
  { term: 'Risk-free rate', definition: 'The rate for money that is sure to come. It pays for waiting, not for risk.' },
  { term: 'Counting risk twice', definition: 'Charging for the same risk in the discount rate and again when the spread is judged.' },
  { term: 'Histogram', definition: 'Bars that show how many runs fall into each range of NPVs.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M2',
    unitTitle: 'Evaluation of risky proposals',
    title: 'Monte Carlo simulation of a project',
    summary: 'Number ranges for several uncertain factors; the cash flow and the NPV of one run, with its own outlay, life and tax; average, standard deviation, risk for each rupee and share of losses over many runs; factors that hang together; the right discount rate; two plans on the same numbers; how a board should read the result; and the limits of the method.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
