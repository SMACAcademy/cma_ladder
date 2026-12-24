/**
 * V02 NPV against IRR, and the modified IRR: the topic pack. Why rate and value disagree, the extra outlay, the
 * crossover rate, several rates or none, cash that comes back early, the modified IRR and the modified NPV.
 */
import { pvFactors } from '@/engine/finance/investment';
import { crossovers, finalSum, modifiedRate, npvAt, ratesOfReturn } from '@/engine/investment/rates';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { profilePicture } from './V02.drawing';

const T = 'V02';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Why rate and value disagree', oneLiner: 'A rate does not show how much money earns it, or for how long.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'The extra outlay, step by step', oneLiner: 'A larger plan is the smaller one plus one more investment. Test that one.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The crossover rate', oneLiner: 'Here two rivals are worth the same. On each side of it, another one wins.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Several rates, or none', oneLiner: 'Each further change of sign in the flows allows one more IRR.', links: ['c6'] },
  { id: 'c5', title: 'What happens to early cash', oneLiner: 'The IRR is earned only on money that is still in the project.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'The modified IRR', oneLiner: 'One sum today, one sum at the end, and the yearly growth between them.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'The modified NPV', oneLiner: 'The final sum at the true rates for free cash, brought back at the cost of capital.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example, in thousands of rupees

export const QUICK = [-1000, 800, 400, 200];
export const SLOW = [-1000, 100, 400, 1200];
export const FACTORS = pvFactors(10, 3, 3);
const npv = (f: readonly number[]) => f.slice(1).reduce((s, x, i) => s + x * (FACTORS[i] as number), f[0] as number);
export const NPVS = [QUICK, SLOW].map((f) => Math.round(npv(f) * 10) / 10);
export const IRRS = [QUICK, SLOW].map((f) => ratesOfReturn(f)[0] as number);
export const CROSS = crossovers(QUICK, SLOW)[0] as number;
export const MIRRS = [QUICK, SLOW].map((f) => modifiedRate(f, 10, 10));
export const ENDS = [10, 25].map((r) => [QUICK, SLOW].map((f) => finalSum(f, r)));
export const MODIFIED = (ENDS[1] as number[]).map((x) => Math.round((x * (FACTORS[2] as number) - 1000) * 10) / 10);
const p1 = (x: number | undefined) => `${toDecimals(x ?? 0, 1)}%`;
const k = (x: number | undefined) => `₹ ${Math.round((x ?? 0) * 1000).toLocaleString('en-IN')}`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: `Bageshri Cafes finds that its cost of capital is not 10% but 21%. What changes in the choice between Plan Quick and Plan Slow, whose crossover rate is ${p1(CROSS)}?`,
    hints: ['On which side of the crossover does 21% lie?'],
    working: `At 21%: Plan Quick 800 ÷ 1.21 + 400 ÷ 1.4641 + 200 ÷ 1.7716 − 1,000 = ${toDecimals(npvAt(QUICK, 21), 1)}; Plan Slow ${toDecimals(npvAt(SLOW, 21), 1)}, in thousands.`,
    explanation: 'Above the crossover rate Plan Quick is worth more. Both still pay, since both IRRs lie above 21%, but only one can be carried out.',
    choices: [
      ['Nothing: Plan Slow stays ahead, as it brings more cash in total', 'Added up cash without its date.', 'At 21% the late cash of Plan Slow loses more of its value.', 'key'],
      'Plan Quick is now worth more, and both plans still pay',
      ['Plan Quick is now worth more, and Plan Slow no longer pays', 'Took the crossover for the IRR of Plan Slow.', `Its IRR is ${p1(IRRS[1])}, so it still pays at 21%.`],
      ['Neither plan pays, as 21% lies above the crossover rate', 'Took the crossover for the end of all gain.', 'At the crossover both plans are worth the same, and here that is more than nil.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A gravel pit costs ₹ 10,00,000 today and brings ₹ 23,00,000 in one year. In two years, ₹ 13,20,000 must be paid to restore the land. At which rates is the net present value nil?',
    hints: ['Try 10% and 20%.'],
    working: 'At 10%: 23,00,000 ÷ 1.1 − 13,20,000 ÷ 1.21 = 20,90,909 − 10,90,909 = 10,00,000. At 20%: 19,16,667 − 9,16,667 = 10,00,000.',
    explanation: 'Both 10% and 20% are internal rates of return. Between them the net present value is above nil, though only just. At 0% it is −₹ 20,000.',
    choices: [
      ['Only at 10%', 'Stopped at the first rate found.', 'The flows change sign twice, so a second rate is possible. Try 20% as well.', 'key'],
      ['Only at 20%', 'Stopped at the first rate found.', 'The flows change sign twice, so a second rate is possible. Try 10% as well.'],
      ['At 15%', 'Took the middle of both rates.', 'At 15% the net present value is about ₹ 1,890 and not nil.'],
      'At 10% and at 20%',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two questions, two answers**',
      'NPV asks: how much richer do the owners become? IRR asks: how fast does money grow while it is in the project? For one plain project, both say the same yes or no. For **rivals**, the faster one need not make the owners richer. There are three causes:',
      '- **Scale:** 40% on ₹ 2 lakh is less than 25% on ₹ 10 lakh.',
      '- **Timing:** early cash looks good at a high rate, late and larger cash at a low one.',
      '- **Life:** a short plan at a high rate says nothing about the years after it.',
      '',
      'You met the first cases in the topics “NPV, IRR, profitability index and discounted payback” and “Choosing projects: conflicts, rationing, lives and hurdle rates”. Here we look at the reasons, and at two measures that repair a part of the damage.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a terrace in two ways',
    md: [
      'Bageshri Cafes can use its terrace in one of two ways. Each costs ₹ 10,00,000 and lasts three years. Money costs 10%. The factors are 0.909, 0.826 and 0.751.',
      '',
      `**NPV:** Plan Quick 800 × 0.909 + 400 × 0.826 + 200 × 0.751 − 1,000 = ${toDecimals(NPVS[0] ?? 0, 1)}. Plan Slow, worked in the same way, has ${toDecimals(NPVS[1] ?? 0, 1)}. In rupees: **${k(NPVS[0])}** and **${k(NPVS[1])}**.`,
      `**IRR:** ${p1(IRRS[0])} for Plan Quick and ${p1(IRRS[1])} for Plan Slow. The ranking turns round.`,
      `**Crossover:** Plan Slow less Plan Quick is −700 in year 1 and + 1,000 in year 3. The two years between grow 700 into 1,000: √(1,000 ÷ 700) = 1.195, so the rate is **${p1(CROSS)}**.`,
      `**Advice:** 10% lies far below ${p1(CROSS)}. Plan Slow is worth more, and even a cost of capital of 15% would not change this.`,
    ].join('\n'),
    table: {
      caption: 'Flows in thousands of rupees',
      head: ['Year', 'Plan Quick', 'Plan Slow', 'Slow less Quick'],
      rows: QUICK.map((x, i) => [i === 0 ? 'Today' : String(i), ...[x, SLOW[i] as number, (SLOW[i] as number) - x].map((v) => (v < 0 ? `(${(-v).toLocaleString('en-IN')})` : v.toLocaleString('en-IN')))]),
    },
  },
  { type: 'diagram', svg: profilePicture(QUICK, SLOW), alt: `Net present value of both plans at rates from 0% to 30%. Plan Slow starts higher and falls faster. The curves cross at ${p1(CROSS)}. Plan Slow reaches nil at ${p1(IRRS[1])}, Plan Quick at ${p1(IRRS[0])}.` },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'The extra outlay, and its limits',
    steps: [
      { title: 'Sort the rivals by outlay', md: 'Start with the smallest. Check that its own IRR lies above the cost of capital. If not, drop it and start with the next one.' },
      { title: 'Subtract, year by year', md: 'Larger plan less smaller plan. A small plan of ₹ 2 lakh brings ₹ 2.8 lakh after a year, a large one of ₹ 10 lakh brings ₹ 12.5 lakh. The step is − 8 and + 9.7.' },
      { title: 'Find the IRR of the step', md: '9.7 ÷ 8 = 1.2125, so the extra outlay earns **21.25%**. At a cost of capital of 10%, take the step, though the IRR falls from 40% to 25%.' },
      { title: 'Go on from the winner', md: 'Compare the next larger plan with the best one so far, and not with the one that lost.' },
      { title: 'Count the changes of sign', md: 'The step may turn from plus to minus more than once, even if both plans are plain. Then it can have several rates, and only NPV is safe.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Several rates, or none**',
      'Go through the flows from today on and count how often plus turns to minus or back. There can be **no more** rates of return than changes, though there may be fewer, even none.',
      '- **Outlay, receipts, closing cost** (− + −): with two rates, the project pays **between** them. At a low rate the closing cost weighs too much, at a high rate the outlay does.',
      '- **Receipt, payment, receipt** (+ − +): with two rates, it pays **below the lower and above the higher** one. With no rate at all, it pays always.',
      '- **Receipt first, payment later** (+ −): one rate, but it is the price of a loan. Accept if it lies **below** the cost of capital.',
      '',
      'In each case one test is enough: work out NPV at the cost of capital.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does early cash matter so much?**',
      `Plan Quick returns ₹ 8,00,000 after one year. From then on, this money no longer earns ${p1(IRRS[0])}. It earns whatever the firm can find. To say that the owners earn ${p1(IRRS[0])} a year on ₹ 10,00,000 over three years, you must assume a new use at that same rate.`,
      '',
      'Discounting at the cost of capital assumes that free cash earns the cost of capital. For most firms that is nearer to the truth: with free cash they can always pay back money that costs that much.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The two modified measures**',
      '**Modified IRR:** bring all payments to today at the rate at which the firm raises money. Take all receipts to the last year at the rate that free cash earns. The yearly growth between the two sums is the modified IRR:',
      '',
      '(final sum ÷ outlay in money of today)^(1 ÷ years) − 1',
      '',
      `At 10%, Plan Quick ends with ${k(ENDS[0]?.[0])} and a modified IRR of ${p1(MIRRS[0])}, Plan Slow with ${k(ENDS[0]?.[1])} and ${p1(MIRRS[1])}. Now the ranking agrees with NPV. It always does if outlay and life are the same and free cash earns the cost of capital. **If the outlays differ, it can still mislead**, since it is a rate.`,
      '',
      '**Modified NPV:** take the receipts to the last year at the rates that free cash will really earn, a different one for each year if need be. Bring the final sum back at the cost of capital and take the outlay off.',
      `If the cafe could open snack carts that earn 25%, the final sums would be ${k(ENDS[1]?.[0])} and ${k(ENDS[1]?.[1])}. The modified NPVs are then ${k(MODIFIED[0])} and ${k(MODIFIED[1])}: Plan Quick wins, as its early cash has a better use.`,
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Conflict of scale', 'A high rate on a small sum against a lower rate on a large one. NPV decides.', '40% of 2 lakh = 0.8 lakh; 25% of 10 lakh = 2.5 lakh.', 'Ranking by the rate alone.'),
  card('c1', 'Conflict of timing', 'Same outlay, but one plan pays early and the other late. The choice turns at the crossover rate.', 'Papaya against walnut.', 'Adding up cash without its date.'),
  card('c1', 'Conflict of life', 'A short plan at a high rate against a long one. Ask what follows the short plan.', '25% for one year, or 17% for seven.', 'Assuming that the high rate can be had again.'),
  card('c1', 'When NPV and IRR agree', 'One plain project: NPV is above nil exactly when IRR is above the cost of capital.', 'Outlay first, then only receipts.', 'Carrying this over to rivals.'),
  card('c2', 'Incremental IRR', 'IRR of larger plan less smaller plan. Take the step if it lies above the cost of capital.', '−8 and +9.7 lakh: 21.25%.', 'Subtracting one IRR from the other.'),
  card('c2', 'Three rivals', 'Sort by outlay. Compare each next plan with the best so far.', 'Small, then Medium, then Large.', 'Testing each plan only against the cost of capital.'),
  card('c3', 'Crossover rate', 'Rate at which two rivals have the same NPV: the IRR of the difference between their flows.', '−700 and +1,000 two years later: 19.5%.', 'Taking it for the IRR of one of the plans.'),
  card('c3', 'Reading the crossover', 'Below it, the plan with later or larger cash wins. Above it, the plan with the higher IRR.', 'Cost 10%, crossover 19.5%: Plan Slow.', 'Forgetting that some rivals never cross.'),
  card('c4', 'Number of IRRs', 'At most as many as the flows have changes of sign.', '− + + −: two changes, at most two rates.', 'Saying that there must be two.'),
  card('c4', '− + − with two rates', 'The project pays between the two rates.', 'Gravel pit with rates of 10% and 20%.', 'Demanding that both rates beat the cost of capital.'),
  card('c4', 'Receipt first, payment later', 'The IRR is the price of a loan. Accept if it is below the cost of capital.', '+50, −58: 16%. At a cost of 13%, reject.', 'Using the usual rule.'),
  card('c4', 'No IRR at all', 'NPV has the same sign at every rate. That sign decides.', '+10, −20, +15: always above nil.', 'Looking for a mistake in the sums.'),
  card('c5', 'What the IRR assumes', 'Growth at the IRR over the whole life needs a new use at the IRR for all early cash.', '38% machine, 7% deposit: far less than 38% in all.', 'Promising the IRR on the whole outlay for all years.'),
  card('c5', 'What NPV assumes', 'Free cash earns the cost of capital.', 'It can always replace money that costs as much.', 'Saying that NPV assumes nothing.'),
  card('c6', 'Modified IRR', '(Final sum ÷ outlay today)^(1 ÷ n) − 1.', '1,608 ÷ 1,000 over 3 years: 17.2%.', 'Dividing the growth by n.'),
  card('c6', 'Later payments in the modified IRR', 'Bring them to today at the rate at which money is raised, and add them to the outlay.', 'A closing cost in year 4 at 14%.', 'Taking them off the final sum without saying so.'),
  card('c6', 'What the modified IRR cures', 'Several rates and the use of early cash. It does not cure a difference in size.', '16% on 80 lakh beats 19% on 5 lakh.', 'Ranking plans of unlike size by it.'),
  card('c6', 'NPV from the modified IRR', 'Outlay × ((1 + modified IRR)^n × factor of year n) − outlay, if cash is put to work at the cost of capital.', '10 lakh, 15%, 3 years, 0.751: 1.42 lakh.', 'Forgetting to discount the final sum.'),
  card('c7', 'Modified NPV', 'Final sum at the rates that free cash earns, × factor of the last year, less the outlay.', '1,950 × 0.751 − 1,000 = 464.', 'Bringing the sum back at the rate for free cash.'),
  card('c7', 'Cash of year 1 with own rates', 'It goes through each later year at the rate of that year.', '100 × 1.08 × 1.06 for years 2 and 3.', 'Using the rate of year 1.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'Three machines exclude each other. Each brings the same cash every year without end. P costs ₹ 10 lakh and brings ₹ 3 lakh, Q costs ₹ 16 lakh and brings ₹ 3.6 lakh, and R costs ₹ 25 lakh and brings ₹ 5.4 lakh. Money costs 12%. Which one should be bought?',
    hints: ['Q against P first. Then compare R with the better one of the two.'],
    working: 'P: 30%. P to Q: 0.6 ÷ 6 = 10%, so stay with P. P to R: 2.4 ÷ 15 = 16%, so go to R. NPVs in lakh: 15, 14 and 20.',
    explanation: 'R. The step from P to Q fails, but R must then be compared with P, the best so far. The step from Q to R earns 20%, but nobody would own Q.',
    choices: [
      ['P, as the step from P to Q earns only 10%', 'Stopped at the first step that fails.', 'R still has to be compared with P. That step earns 16%.', 'key'],
      ['Q, as its cost lies in the middle and its IRR is 22.5%', 'Tested Q as a whole.', 'Its extra ₹ 6 lakh over P earn only 10%.'],
      'R, as the step from P to R earns 16%',
      ['P, as its IRR of 30% is the highest', 'Ranked by the rate.', 'P leaves ₹ 15 lakh unused that could earn 16%.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A project costs ₹ 5,00,000 today and ₹ 2,24,000 in one year. It brings ₹ 5,00,000 in year 2 and ₹ 5,24,480 in year 3. The firm raises money at 12% and can put free cash to work at 8%. What is the modified IRR?',
    hints: ['2,24,000 ÷ 1.12 is a round sum.'],
    working: 'Payments today: 5,00,000 + 2,00,000 = 7,00,000. Receipts at the end: 5,00,000 × 1.08 + 5,24,480 = 10,64,480. 10,64,480 ÷ 7,00,000 = 1.5207 = 1.15³.',
    explanation: '15.0%. Each rate has its own work: 12% brings payments back to today, and 8% takes receipts forward to year 3.',
    choices: [
      ['13.7%', 'Did not discount the second payment.', 'It falls due in a year and is worth ₹ 2,00,000 today.', 'key'],
      ['17.4%', 'Took the plain growth of 52.1% and divided it by three.', 'Interest earns interest, so the third root is needed.'],
      ['15.7%', 'Took receipts forward at 12%.', 'Free cash earns only 8%.'],
      '15.0%',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Two rivals have the same outlay and the same life of five years. Free cash earns the cost of capital. Plan V has the higher IRR, plan W the higher NPV. Which plan has the higher **modified** IRR?',
    hints: ['Same outlay, same life: what decides the modified IRR?'],
    working: 'Modified IRR = (final sum ÷ outlay)^(1 ÷ 5) − 1. NPV = final sum × factor of year 5 − outlay. Both rise with the final sum alone.',
    explanation: 'Plan W. With the same outlay and life, the plan with the larger final sum has the higher modified IRR. At the cost of capital, the larger final sum is also the higher NPV.',
    choices: [
      ['Plan V, as a higher IRR leads to a higher modified IRR', 'Carried the ranking of one rate over to the other.', 'The modified IRR puts early cash to work at the cost of capital, not at the IRR.', 'key'],
      'Plan W, as it must have the larger final sum',
      ['Both have the same, as outlay and life are the same', 'Left out the receipts.', 'The final sums differ, or the NPVs would be equal.'],
      ['It cannot be said without the cash flows', 'Overlooked the link.', 'NPV = final sum × factor − outlay. Factor and outlay are the same for both.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A stall costs ₹ 4,00,000 and brings ₹ 3,00,000 at the end of year 1 and ₹ 2,00,000 at the end of year 2. The cost of capital is 12%, with factors of 0.893 and 0.797. Free cash can only be lent at 5%. What is the modified net present value?',
    hints: ['How much is there at the end of year 2?'],
    working: '3,00,000 × 1.05 + 2,00,000 = 5,15,000. × 0.797 = 4,10,455. Less 4,00,000.',
    explanation: '₹ 10,455. The plain NPV of ₹ 27,300 counts the ₹ 3,00,000 as if it earned 12% in year 2.',
    choices: [
      ['₹ 27,300', 'Gave the plain NPV.', 'It assumes 12% on free cash, and the stall owner gets only 5%.', 'key'],
      ['₹ 67,120', 'Brought the final sum back at 5%.', 'The rate for free cash takes money forward. The cost of capital brings it back.'],
      '₹ 10,455',
      ['−₹ 1,500', 'Let the cash of year 1 lie idle.', 'It earns 5% during year 2.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'An oil firm has a pump that will bring ₹ 44 lakh in two years and nothing before. For ₹ 2 lakh today it can buy a stronger pump that brings the same oil in one year instead, for ₹ 40 lakh. What does the step look like, and how should it be judged at 10%?',
    hints: ['New pump less old pump, for today, year 1 and year 2.'],
    working: 'Step: −2, +40, −44. NPV at 10%: −2 + 36.36 − 36.36 = −2 lakh.',
    explanation: 'The flows change sign twice, so the IRR may mislead. At 10%, ₹ 40 lakh in one year is worth just as much as ₹ 44 lakh in two, so the ₹ 2 lakh is lost.',
    choices: [
      ['−2, +40, −44: accept, since one of its rates is far above 10%', 'Trusted a single rate.', 'There is a very high rate as well as one near 17%. At 10% the NPV is below nil.', 'key'],
      ['−2, +40, +44: accept, as NPV is about ₹ 70.7 lakh', 'Added the old flow.', 'The oil can be pumped only once. The ₹ 44 lakh is given up.'],
      '−2, +40, −44: reject, as NPV is −₹ 2 lakh',
      ['−2, −4: reject, as the oil brings ₹ 4 lakh less', 'Left out the dates.', 'The money comes a year earlier. This has a value too.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a terrace in two ways'),
  cardsLevel(T, 2, 'Cards: conflicts, crossover, modified rates'),
  questionLevel(T, 3, 'recognition', 'Which cause is at work?', 10, 0.8, { templateIds: ['V02.why-the-rate-misleads', 'V02.match-rate-terms', 'V02.which-project-can-have-two-rates', 'V02.true-of-cash-that-comes-back'] }),
  questionLevel(T, 4, 'practice', 'Reading profiles and sums', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'The step and the crossover', 8, 0.7, { templateIds: ['V02.where-two-profiles-cross', 'V02.crossover-of-uneven-flows', 'V02.what-the-extra-outlay-earns', 'V02.final-sum-behind-a-modified-rate'], handwrittenIds: hwIds(T, 3) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Loans in disguise and early cash', 10, 0.7, { templateIds: ['V02.money-first-and-costs-later', 'V02.three-statements-on-several-rates', 'V02.what-the-owner-really-earns', 'V02.tf-crossover'] }),
  questionLevel(T, 7, 'medium', 'Modified IRR and modified NPV', 10, 0.7, { templateIds: ['V02.npv-from-a-modified-rate', 'V02.modified-npv-with-a-rate-for-each-year', 'V02.final-sum-behind-a-modified-rate', 'V02.what-the-owner-really-earns'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Mutually exclusive projects', definition: 'Projects of which only one can be carried out.' },
  { term: 'Incremental IRR', definition: 'The internal rate of return of the extra outlay for the larger of two rivals.' },
  { term: 'Crossover rate', definition: 'The discount rate at which two projects have the same net present value.' },
  { term: 'NPV profile', definition: 'The curve of a project’s net present value at different discount rates.' },
  { term: 'Multiple IRR', definition: 'More than one rate at which the net present value of the same project is nil.' },
  { term: 'Non-conventional cash flows', definition: 'Flows that change sign more than once, or that start with a receipt.' },
  { term: 'Reinvestment rate', definition: 'The rate that cash earns between the day on which it is received and the end of the project.' },
  { term: 'Finance rate', definition: 'The rate at which a firm raises money. In the modified IRR it brings later payments to today.' },
  { term: 'Terminal value (final sum)', definition: 'All receipts of a project with what they have earned up to its last year.' },
  { term: 'Modified internal rate of return (MIRR)', definition: 'The yearly rate at which the outlay in money of today grows into the terminal value.' },
  { term: 'Modified net present value (MNPV)', definition: 'The terminal value at stated reinvestment rates, discounted at the cost of capital, less the outlay.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M1',
    unitTitle: 'Investment decisions, project planning and control',
    title: 'NPV against IRR, and the modified IRR',
    summary: 'Why the net present value and the internal rate of return rank rivals differently: scale, timing and life; the extra outlay step by step; the crossover rate; projects with several rates or none; what early cash really earns; the modified IRR with one or two rates, and the modified NPV.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
