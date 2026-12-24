/**
 * V03 Unequal lives, replacement and abandonment: the topic pack. Whether the work goes on, equal yearly values after
 * tax, chains of machines, the best cycle, the old machine, and the best year to give a project up.
 */
import { pvFactors } from '@/engine/finance/investment';
import { cycleCost, cycleYearly, level, valueWithExit } from '@/engine/investment/lives';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cyclePicture } from './V03.drawing';

const T = 'V03';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Does the work go on?', oneLiner: 'What happens after the shorter life decides which comparison is fair.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'The equal yearly value, after tax', oneLiner: 'Net present value ÷ annuity factor: what a project is worth for each of its years.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Chains of replacement', oneLiner: 'Like follows like without end, or each purchase is set out with its own price.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'How often to replace', oneLiner: 'The best cycle has the lowest yearly cost, not the lowest total.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'The old machine: this year or later?', oneLiner: 'Its cost starts with the price it could be sold for today.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'The value of giving up', oneLiner: 'Sell when the price beats the worth of all that is still to come.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'The best year to give up', oneLiner: 'Work out one net present value for each possible last year.', links: ['c6', 'c1'] },
];

// ---------------------------------------------------------------- the worked examples, in thousands of rupees

export const F = pvFactors(10, 4, 3);
export const VAN = { price: 600, running: [60, 90, 150, 230], sale: [400, 290, 220, 110] };
export const CYCLES = [1, 2, 3, 4].map((n) => ({ years: n, cost: cycleCost(VAN.price, VAN.running, VAN.sale, F, n), yearly: cycleYearly(VAN.price, VAN.running, VAN.sale, F, n) }));
const runningOf = (n: number) => VAN.running.slice(0, n).reduce((s, x, i) => s + x * (F[i] as number), 0);
export const BARS = CYCLES.map((c) => ({ years: c.years, running: runningOf(c.years) / level(F, c.years), value: c.yearly - runningOf(c.years) / level(F, c.years) }));
export const KIOSK = { outlay: 500, flows: [240, 200, 120, 60], exits: [330, 210, 130, 0] };
export const STAYS = [1, 2, 3, 4].map((y) => valueWithExit(KIOSK.outlay, KIOSK.flows, KIOSK.exits, F, y));
const one = (x: number | undefined) => toDecimals(x ?? 0, 1);
const inr = (x: number | undefined) => `₹ ${Math.round((x ?? 0) * 1000).toLocaleString('en-IN')}`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Ramdhara Florists hears that it has to close in exactly two years. It needs a new van today. Which plan is best now, with the figures of the example?',
    hints: ['No van follows after two years.'],
    working: `One van for two years: ${one(CYCLES[1]?.cost)} in all. Two vans for one year each: ${one(CYCLES[0]?.yearly)} for each year, or ${one((CYCLES[0]?.yearly ?? 0) * level(F, 2))} in all (in thousands).`,
    explanation: 'With a fixed end, only plans of two years can be compared. The cycle of three years was the best one for work without end.',
    choices: [
      ['A van kept for three years, as its yearly cost is the lowest', 'Used the answer for work without end.', 'The third year serves nobody. The shop is closed by then.', 'key'],
      'One van, sold after two years',
      ['Two vans one after the other, each sold after one year', 'Looked at low running costs alone.', 'The fall in the price of a new van would be paid twice.'],
      ['Any of them, as the shop closes in any case', 'Took a fixed end for no difference.', 'One van for two years costs about ₹ 66,000 less than two vans in a row.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In the example of the flower kiosk, the landlord now promises to pay ₹ 1,00,000 for the fittings at the end of year 4. All else stays the same. When should the kiosk be given up?',
    hints: ['Only one of the four net present values changes.'],
    working: `Year 4: ${one(STAYS[3])} + 100 × 0.683 = ${one((STAYS[3] ?? 0) + 68.3)}; year 3 stays at ${one(STAYS[2])} (in thousands).`,
    explanation: 'Now year 4 is the best. A look at the end of year 3 agrees: 130 today against (60 + 100) ÷ 1.10 = 145.5.',
    choices: [
      ['At the end of year 3, as before', 'Left the later price out.', 'The promise raises the worth of staying. The test has to be made again.', 'key'],
      ['At the end of year 1, when the price is highest', 'Went by the highest price.', 'A sale then gives up good flows as well.'],
      'At the end of year 4',
      ['At the end of year 2, as the flow falls after that', 'Stopped when the flow fell.', 'Smaller flows can still be worth more than the price given up.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**First ask: what happens afterwards?**',
      'Two machines with lives of three and five years cannot be compared by their costs alone. The answer depends on what follows:',
      '- **Nothing follows:** compare the plain net present values.',
      '- **Like follows like, without end:** compare the values **for each year**.',
      '- **The next one will differ** in price or kind: set out the chain, purchase by purchase.',
      '- **The work ends on a fixed day:** compare over exactly those years, with sale prices on the last day.',
      '',
      'The equal yearly value is known from “Choosing projects: conflicts, rationing, lives and hurdle rates”. Here come tax, rising prices, the best cycle, and the question of when to stop.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: how long to keep a van',
    md: [
      'Ramdhara Florists always needs one van. A new one costs ₹ 6,00,000. Money costs 10%, with factors of 0.909, 0.826, 0.751 and 0.683.',
      '',
      `**Cycle of 3 years:** 600 + 60 × 0.909 + 90 × 0.826 + 150 × 0.751 − 220 × 0.751 = ${one(CYCLES[2]?.cost)}. Divide by 0.909 + 0.826 + 0.751 = 2.486: **${inr(CYCLES[2]?.yearly)} a year**. A printed annuity table shows 2.487. The gap of 0.001 comes from rounding, so use the factors that the question gives.`,
      `**The others:** ${[0, 1, 3].map((i) => `${inr(CYCLES[i]?.yearly)} for ${CYCLES[i]?.years} ${i === 0 ? 'year' : 'years'}`).join(', ')}.`,
      '**Advice:** buy a new van every three years. One cycle of one year costs least in total, but it would have to be paid again and again.',
      `**The van in use today** could be sold for ₹ 1,80,000. For next year it needs ₹ 1,90,000, and it would then bring ₹ 1,00,000. This year alone costs 180 × 1.10 + 190 − 100 = 288, or ₹ 2,88,000. That is more than ${inr(CYCLES[2]?.yearly)}, so replace it now, unless later years of the old van are much cheaper.`,
    ].join('\n'),
    table: {
      caption: 'One van, in thousands of rupees',
      head: ['Year', 'Running cost', 'Sale price at the end', 'Yearly cost of this cycle'],
      rows: [0, 1, 2, 3].map((i) => [String(i + 1), String(VAN.running[i]), String(VAN.sale[i]), one(CYCLES[i]?.yearly)]),
    },
  },
  { type: 'diagram', svg: cyclePicture(BARS), alt: `Four bars with the yearly cost of a van for cycles of one to four years: ${CYCLES.map((c) => Math.round(c.yearly)).join(', ')} thousand rupees. The share for price less sale falls with longer cycles, the share for running costs rises. The sum is lowest at three years.` },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Tax, chains and rising prices',
    steps: [
      { title: 'Yearly cost after tax', md: 'Price ÷ annuity factor, plus running cost × (1 − tax rate), less yearly depreciation × tax rate. A sale above or below the value for tax has its own tax.' },
      { title: 'Endless chain', md: 'Yearly value ÷ cost of capital. A value of ₹ 50,000 for each year is worth ₹ 5,00,000 at 10%.' },
      { title: 'The second one is dearer', md: 'A ₹ 2,00,000 machine lasts 3 years, and prices rise by 5% a year. The next one costs 2,00,000 × 1.05³ = ₹ 2,31,525, and × 0.751 this is ₹ 1,73,875 today.' },
      { title: 'All later ones are dearer', md: 'Each link of the chain is the last one × ((1 + price rise) ÷ (1 + rate))^years. The chain is worth the first link ÷ (1 − this figure).' },
      { title: 'The old machine', md: 'Cost of the next year, at its end: sale price today × (1 + rate) + running cost − sale price then. If a dear year is followed by cheap ones, compare whole plans and not one year.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: when to give a kiosk up',
    md: [
      'The florist opens a kiosk for ₹ 5,00,000. It can run for four years. At the end of each year it could also be sold, after that year’s cash has come in. Money costs 10%.',
      '',
      `**Sale after year 3:** 240 × 0.909 + 200 × 0.826 + 120 × 0.751 + 130 × 0.751 − 500 = **${one(STAYS[2])}**.`,
      `**Other years:** ${one(STAYS[0])} for year 1, ${one(STAYS[1])} for year 2 and ${one(STAYS[3])} for year 4. So the best plan is to leave after year 3, with ${inr(STAYS[2])}.`,
      '**The same from the end backwards:** at the end of year 3, the last year is worth only 60 ÷ 1.10 = 54.5, against a price of 130: sell. At the end of year 2, staying is worth (120 + 130) ÷ 1.10 = 227.3, against 210: stay.',
    ].join('\n'),
    table: {
      caption: 'Kiosk, in thousands of rupees',
      head: ['Year', 'Cash flow', 'Sale price at the end', 'NPV if sold then'],
      rows: [0, 1, 2, 3].map((i) => [String(i + 1), String(KIOSK.flows[i]), String(KIOSK.exits[i]), one(STAYS[i])]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the money already spent not count?**',
      'At the end of year 3 the florist holds one thing: a kiosk. It can be turned into ₹ 1,30,000 today or into ₹ 60,000 in a year. What it cost three years ago is the same in both cases. Whoever waits “until the money is back” pays for the first mistake a second time.',
      '',
      'The same holds for the old van. Its true price is what a buyer would pay today, and not the sum in the books.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The value of the choice**',
      'The right to leave is worth something even on the first day, since nobody knows how the trade will go. Suppose that after one year a shop is worth ₹ 9,00,000 in good times and ₹ 2,00,000 in bad ones, each with a chance of one half, and that it can always be sold for ₹ 5,00,000.',
      '- **Good times:** run on. The right to sell is not used.',
      '- **Bad times:** sell, and be ₹ 3,00,000 better off.',
      '- **Worth of the right today at 10%:** 3,00,000 × 0.5 ÷ 1.10 = **₹ 1,36,364**.',
      '',
      'Add this to the plain net present value. **A plan that fails if it has to run to its end may pass if it can be sold in time.** What is received counts after tax, with stock and debts turned into cash, and less any payments to workers, landlords or for clearing the site.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Nothing follows', 'Compare plain net present values, even if the lives differ.', 'One patent, used in a toy or in a tool.', 'Working out yearly values here.'),
  card('c1', 'Work with a fixed end', 'Compare over exactly these years, and count what the machines bring on the last day.', 'A crane for a dam: six years.', 'Spreading the price over years that nobody needs.'),
  card('c1', 'Like follows like', 'Compare the values for each year.', 'A lift that is always needed.', 'Using it if the next machine will differ.'),
  card('c2', 'Equivalent annual value', 'Net present value ÷ annuity factor for the life.', '6,60,000 ÷ 3.037 = ₹ 2,17,320.', 'Multiplying by the annuity factor, or dividing by the years.'),
  card('c2', 'Yearly cost after tax', 'Price ÷ annuity factor + running cost × (1 − t) − depreciation × t.', 'With t = 25%, a cost of 100 burdens the firm with 75.', 'Leaving out the tax saved by depreciation.'),
  card('c2', 'Higher cost of money and long lives', 'A dearer, longer-lasting machine loses ground when the rate rises.', 'More money is tied up for longer.', 'Taking the ranking as fixed.'),
  card('c3', 'Endless chain', 'Value for each year ÷ cost of capital.', '₹ 50,000 a year at 10%: ₹ 5,00,000.', 'Dividing the NPV of one machine by the rate.'),
  card('c3', 'Chain with rising prices', 'First link ÷ (1 − ((1 + g) ÷ (1 + k))^n).', 'g = 6%, k = 14%, n = 5: divide by 0.305.', 'Raising the price by one year for each link.'),
  card('c3', 'Common life', 'Repeat both machines until they end on the same day.', 'Lives of 4 and 6 years: 12 years.', 'Adding the lives.'),
  card('c4', 'Best cycle', 'The number of years with the lowest yearly cost, sale price included.', 'Van: three years at ₹ 2,72,047.', 'Choosing the cycle with the lowest total.'),
  card('c4', 'Two forces in a cycle', 'With longer cycles, the share of the price falls and the running costs rise.', 'The sum first falls, then rises.', 'Looking at one of the two.'),
  card('c4', 'Once, or again and again', 'For a single project take the highest NPV, for a chain the highest value for each year.', 'Teak: cut later if planted once, sooner if planted again.', 'Using one answer for both cases.'),
  card('c5', 'Cost of one more year', 'Sale price today × (1 + k) + running cost − sale price in a year.', '180 × 1.10 + 190 − 100 = 288.', 'Leaving out the sale price given up.'),
  card('c5', 'A dear year, then cheap ones', 'Compare whole plans: replace today, after one year, after two years.', 'A new engine serves for several years.', 'Stopping at the first dear year.'),
  card('c5', 'A better model next year', 'Set out both plans over the same years. Waiting may pay even if the old machine is dearer this year.', 'Buying today binds the firm for a whole cycle.', 'Comparing only the next year.'),
  card('c6', 'When to give a project up', 'When its sale price is above the worth of all that is still to come.', '₹ 95 lakh offered, ₹ 80 lakh from running on: sell.', 'Comparing the price with the first outlay.'),
  card('c6', 'What leaving brings', 'Sale after tax + working capital set free − payments for leaving.', '8 + 3 − 1.5 − 0.5 = 9 lakh.', 'Forgetting the notice pay of workers.'),
  card('c6', 'Lowest price before tax', 'Worth of running on ÷ (1 − t), if the whole price is a taxed gain.', '20,00,000 ÷ 0.80 = ₹ 25,00,000.', 'Adding t% to the value.'),
  card('c7', 'Best year to give up', 'For each year: worth of the flows up to it + worth of the sale − outlay. Take the highest.', 'Kiosk: year 3.', 'Selling as soon as a sale beats running to the end.'),
  card('c7', 'Worth of the right to sell', 'Chance of bad times × (price − worth of staying), brought to today.', '3,00,000 × 0.5 ÷ 1.10 = ₹ 1,36,364.', 'Counting the whole price.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A water works needs a control unit for four years. Unit J costs ₹ 3,00,000 and lasts two years. Unit K costs ₹ 5,00,000 and lasts four. Such units become cheaper: in two years, J will cost ₹ 2,00,000. Money costs 10%, and the factor for year 2 is 0.826. Which one is cheaper, and by how much in money of today?',
    hints: ['Set out both purchases of J.'],
    working: 'J twice: 3,00,000 + 2,00,000 × 0.826 = 4,65,200. K: 5,00,000.',
    explanation: 'J, by ₹ 34,800. With an unchanged price, two units of J would cost ₹ 5,47,800, and K would win. The fall in price makes the short life an advantage.',
    choices: [
      ['K, by ₹ 47,800', 'Took the price of today for the second purchase.', 'The second unit costs only ₹ 2,00,000.', 'key'],
      'J, by ₹ 34,800',
      ['Neither: both cost ₹ 5,00,000', 'Did not discount the second purchase.', 'It is paid only in two years.'],
      ['J, by ₹ 2,00,000', 'Left out the second purchase.', 'One unit of J serves for two of the four years.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A cycle of three years costs a firm ₹ 2,72,000 for each year. To keep the machine for a fourth year costs ₹ 3,60,000 for that year alone, at its end. The factors at 10% are 0.909, 0.826, 0.751 and 0.683. What does a cycle of four years cost for each year?',
    hints: ['Bring all four yearly sums to today, then spread them again.'],
    working: '(2,72,000 × 2.486 + 3,60,000 × 0.683) ÷ 3.169 = (6,76,192 + 2,45,880) ÷ 3.169 = 2,90,966.',
    explanation: '₹ 2,90,966. A further year that costs more than the yearly cost so far pulls the yearly cost up. So the cycle should end before its next year costs more than the yearly cost up to then.',
    choices: [
      ['₹ 2,94,000', 'Took the plain average of four sums.', 'The fourth year comes last and weighs less in money of today.', 'key'],
      ['₹ 3,60,000', 'Gave the cost of the fourth year alone.', 'The first three years belong to the cycle as well.'],
      ['₹ 3,16,000', 'Took the middle of the two figures.', 'One stands for three years, the other for one.'],
      '₹ 2,90,966',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'An old van costs ₹ 2,60,000 in its next year, sale prices included. A new van costs ₹ 2,40,000 a year and is then kept for three years. In one year a better model comes out. It will cost ₹ 2,10,000 a year, for ever. The factors at 10% are 0.909, 0.826 and 0.751. What should the firm do?',
    hints: ['Which costs fall into years 1 to 3 with each plan?'],
    working: 'New van today: 2,40,000 × 2.486 = 5,96,640. Wait: 2,60,000 × 0.909 + 2,10,000 × (0.826 + 0.751) = 2,36,340 + 3,31,170 = 5,67,510.',
    explanation: 'Waiting costs ₹ 20,000 more in year 1 and saves ₹ 30,000 in each of years 2 and 3. From year 4 on, both plans use the better model.',
    choices: [
      ['Replace today, as ₹ 2,40,000 is less than ₹ 2,60,000', 'Compared the next year alone.', 'A purchase today shuts out the better model for three years.', 'key'],
      ['Wait one year, as this costs ₹ 40,000 less in money of today', 'Did not discount.', '7,20,000 − 6,80,000 leaves out that the savings come later.'],
      'Wait one year, as this costs ₹ 29,130 less in money of today',
      ['Replace today, and count on making the difference up from year 4 on', 'Looked for savings where there are none.', 'From year 4 on, both plans cost the same.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A shop cost ₹ 20,00,000 to open. If it closes now, its fittings bring ₹ 8,00,000 after tax and its stock ₹ 3,00,000. The staff must be paid ₹ 1,50,000 and the landlord ₹ 50,000 for the early end. If it stays open, all later flows are worth ₹ 9,60,000 today, stock at the end included. What is right?',
    hints: ['What is left of the money from closing?'],
    working: '8,00,000 + 3,00,000 − 1,50,000 − 50,000 = 9,00,000, against 9,60,000.',
    explanation: 'Stay open: closing brings ₹ 9,00,000, and that is ₹ 60,000 less than the later flows. The first outlay plays no part.',
    choices: [
      ['Close: it brings ₹ 11,00,000', 'Left out the payments for closing.', 'Staff and landlord have to be paid only if the shop closes.', 'key'],
      ['Stay open: closing brings only ₹ 6,00,000', 'Left out the stock.', 'It turns into cash as well. The right figure is ₹ 9,00,000.'],
      'Stay open: closing brings only ₹ 9,00,000',
      ['Stay open, until the ₹ 20,00,000 have been earned back', 'Let money already spent decide.', 'If closing brought ₹ 10,00,000, it would be the better way at once.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A workshop costs ₹ 10,00,000 and brings ₹ 4,00,000 at the end of year 1. At that time the later flows are worth ₹ 11,00,000 with a chance of one half, and ₹ 2,00,000 otherwise. The workshop could then also be sold for ₹ 7,00,000. Money costs 25%. What is the net present value if the owner may sell?',
    hints: ['Which way would the owner go in each case?'],
    working: 'Good: 11,00,000 (run on). Bad: 7,00,000 (sell). (4,00,000 + 0.5 × 11,00,000 + 0.5 × 7,00,000) ÷ 1.25 = 10,40,000. Less 10,00,000.',
    explanation: '+ ₹ 40,000. Without the sale it would be −₹ 1,60,000. The right to sell is worth ₹ 2,00,000 and turns the plan from a loss into a gain.',
    choices: [
      ['−₹ 1,60,000', 'Let the workshop run on in the bad case.', 'The owner would sell for ₹ 7,00,000 and not stay for ₹ 2,00,000.', 'key'],
      ['−₹ 1,20,000', 'Sold in both cases.', 'In the good case, running on is worth more than the price.'],
      '+ ₹ 40,000',
      ['+ ₹ 3,00,000', 'Did not discount.', 'All these sums belong to the end of year 1.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Pump S costs ₹ 4,00,000 and lasts 4 years. Pump L costs ₹ 6,60,000 and lasts 8 years. Running costs are the same, and the work goes on for ever. The annuity factors are 3.312 and 5.747 at 8%, and 2.914 and 4.639 at 14%. Which pump costs less a year?',
    hints: ['Find four yearly costs.'],
    working: 'At 8%: S 1,20,773 and L 1,14,843. At 14%: S 1,37,268 and L 1,42,272.',
    explanation: 'The longer-lasting pump ties up more money for longer. The dearer money is, the more this counts.',
    choices: [
      ['L at both rates, as it lasts twice as long for less than twice the price', 'Left out interest.', 'At 14%, L costs ₹ 1,42,272 a year and S ₹ 1,37,268.', 'key'],
      ['S at both rates, as its price is lower', 'Compared prices for unlike lives.', 'At 8%, S costs ₹ 1,20,773 a year and L ₹ 1,14,843.'],
      ['S at 8%, and L at 14%', 'Turned the effect of the rate round.', 'A high rate harms the pump that ties up more money.'],
      'L at 8%, and S at 14%',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a van and a kiosk'),
  cardsLevel(T, 2, 'Cards: lives, cycles and exits'),
  questionLevel(T, 3, 'recognition', 'Which comparison fits?', 10, 0.8, { templateIds: ['V03.which-comparison-fits', 'V03.match-life-terms', 'V03.true-of-leaving-a-project'] }),
  questionLevel(T, 4, 'practice', 'Chains and simple exits', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Yearly cost and the best cycle', 8, 0.7, { templateIds: ['V03.yearly-cost-after-tax', 'V03.yearly-cost-of-a-cycle', 'V03.once-or-again-and-again', 'V03.value-of-an-endless-chain'], handwrittenIds: hwIds(T, 1, 6) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Chains and old machines', 10, 0.7, { templateIds: ['V03.one-machine-or-two-in-a-row', 'V03.three-statements-on-chains', 'V03.next-year-of-the-old-machine-after-tax', 'V03.tf-old-machine'] }),
  questionLevel(T, 7, 'medium', 'Selling and leaving', 10, 0.7, { templateIds: ['V03.lowest-offer-to-accept', 'V03.best-year-to-give-up', 'V03.sell-today-or-run-one-more-year', 'V03.true-of-leaving-a-project'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Equivalent annual value (EAV)', definition: 'The equal yearly sum that is worth as much today as the whole project: net present value ÷ annuity factor.' },
  { term: 'Equivalent annual cost (EAC)', definition: 'The same for costs: all costs of a machine in money of today ÷ annuity factor.' },
  { term: 'Capital recovery factor', definition: 'One divided by the annuity factor. It turns a sum of today into equal yearly payments.' },
  { term: 'Replacement chain', definition: 'Machines or projects that follow one another to serve the same work.' },
  { term: 'Common life', definition: 'The shortest span of years after which both chains end on the same day.' },
  { term: 'Study period', definition: 'A fixed number of years over which all plans are compared.' },
  { term: 'Economic life', definition: 'The number of years of use at which the yearly cost is lowest.' },
  { term: 'Replacement cycle', definition: 'The time from one purchase of a machine to the next.' },
  { term: 'Abandonment value', definition: 'The cash that a project brings if it is given up at a certain time.' },
  { term: 'Abandonment option', definition: 'The right, but not the duty, to give a project up before its end.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M1',
    unitTitle: 'Investment decisions, project planning and control',
    title: 'Unequal lives, replacement and abandonment',
    summary: 'Which comparison is fair when lives differ; the equal yearly value after tax; endless chains and chains with rising prices; how often to replace a machine; whether the old machine should stay one more year or longer; and the best year in which to sell a project before its end.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
