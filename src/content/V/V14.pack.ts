/**
 * V14 Break-even rent, implicit rate and rent plans: the topic pack. The lessee’s ceiling and the lessor’s floor, the room
 * between them, the rate hidden in rents, plans of many shapes with one value, rents in advance, and leveraged leases.
 */
import { annuityFactor, pvFactors } from '@/engine/finance/investment';
import { balloon, each, firstOfPattern, hiddenRate, rentFor, rentInAdvance } from '@/engine/investment/leasing';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { plansPicture } from './V14.drawing';

const T = 'V14';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'The lessee’s highest rent', oneLiner: 'The rent at which leasing costs just as much as owning.', links: ['c3'] },
  { id: 'c2', title: 'The lessor’s lowest rent', oneLiner: 'Rents, tax savings and sale together have to bring back the price with the wanted return.', links: ['c3', 'c5'] },
  { id: 'c3', title: 'The room to bargain', oneLiner: 'Ceiling of the lessee above floor of the lessor: then both can gain.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'The implicit rate', oneLiner: 'The rate at which rents and value at the end are worth the price.', links: ['c5'] },
  { id: 'c5', title: 'Rent plans of many shapes', oneLiner: 'Level, stepped, ballooned or deferred: the value today is the same.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Rents in advance, fees and new tax rates', oneLiner: 'Give each flow the factor of its own day and the tax rate of its own year.', links: ['c2', 'c5'] },
  { id: 'c7', title: 'Leveraged leases', oneLiner: 'A lender pays most of the price and is served first. The lessor gets the rest.', links: ['c2', 'c4'] },
];

/** The lesson's bottling line: price, years, both sides. */
export const PRICE = 10_00_000;
const YEARS = 4;
const DEP = PRICE / YEARS;
export const USER = { tax: 25, loan: 16, k: 12 };
export const OWNER = { tax: 40, k: 9 };
export const [AU, AO] = [annuityFactor(USER.k, YEARS, 4), annuityFactor(OWNER.k, YEARS, 4)];
export const OWNING = Math.round(PRICE - ((DEP * USER.tax) / 100) * AU);
export const HIGH = Math.round(rentFor(OWNING, AU, USER.tax));
export const COVER = Math.round(PRICE - ((DEP * OWNER.tax) / 100) * AO);
export const LOW = Math.round(rentFor(COVER, AO, OWNER.tax));
export const AGREED = 3_50_000;
export const HIDDEN = hiddenRate(PRICE, each(AGREED, YEARS));
export const F15 = pvFactors(15, YEARS, 4);
const all = F15.reduce((a, b) => a + b, 0);
const first = firstOfPattern(PRICE, [1, 1.1, 1.21, 1.331], F15);
export const PLANS = {
  level: each(Math.round(PRICE / all), YEARS),
  stepped: [1, 1.1, 1.21, 1.331].map((x) => Math.round(first * x)),
  ballooned: [...each(2_00_000, 3), Math.round(balloon(PRICE, each(2_00_000, 3), F15))],
  deferred: [0, ...each(Math.round(PRICE / (all - (F15[0] as number))), 3)],
};
export const ADVANCE = Math.round(rentInAdvance(PRICE, F15));
const num = (x: number) => x.toLocaleString('en-IN');
const r = (x: number) => `₹ ${num(x)}`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: `Rohini Beverages loses its tax advantage: large losses mean that it pays no tax for four years. Its loan then costs the full 16%, with an annuity factor of 2.7982. What happens to its highest rent of ${r(HIGH)}, and to the deal with the lessor, whose lowest rent is ${r(LOW)}?`,
    hints: ['Without tax, what does owning cost, and what does one rent cost?'],
    working: '10,00,000 ÷ 2.7982 = 3,57,373.',
    explanation: 'The highest rent becomes ₹ 3,57,373. Without tax, neither depreciation nor rents nor interest save anything. The room even grows a little, since the lessor can still use the depreciation.',
    choices: [
      ['It falls to ₹ 3,29,240, and there is no deal any more', 'Kept the rate of 12%.', 'Without tax, interest saves nothing. The loan costs the full 16%.', 'key'],
      ['It falls to ₹ 2,68,030, and there is no deal any more', 'Took tax off a rent that saves none.', 'No tax is paid, so the rent is not divided or multiplied by anything.'],
      ['It stays as it is, since the lessor’s tax has not changed', 'Used the tax of the other side.', 'The lessee’s limit depends on the lessee’s own tax and loans.'],
      'It rises to ₹ 3,57,373, and there is still room for a deal',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `The lessor would also accept two free years, followed by two equal rents. It still wants 15% before tax. The factors are ${F15.join(', ')}. How high is each of the two rents?`,
    hints: ['Which two factors belong to the rents?'],
    working: '0.6575 + 0.5718 = 1.2293. 10,00,000 ÷ 1.2293 = 8,13,471.',
    explanation: '₹ 8,13,471 in years 3 and 4. The two free years have to be paid for with interest: together the rents come to ₹ 16.3 lakh, against ₹ 14 lakh in the level plan.',
    choices: [
      ['₹ 6,15,120', 'Took the factors of years 1 and 2.', 'The rents fall in years 3 and 4, so they are worth less.', 'key'],
      '₹ 8,13,471',
      ['₹ 7,00,526', 'Put four level rents into two years.', 'The later rents have to hold interest for the free years.'],
      ['₹ 5,00,000', 'Shared out the price without interest.', 'The lessor waits up to four years for its money.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A ceiling and a floor**',
      'The **lessee** asks: up to which rent is leasing no dearer than owning? This is its break-even rent, a **ceiling**. The **lessor** asks: from which rent on do I earn the return that I want? This is its break-even rent, a **floor**.',
      '',
      'If the ceiling lies above the floor, every rent between them helps both sides. This is the **room to bargain**. It needs a difference between the two: in tax, in the cost of money, in the price, in upkeep, or in what the asset is worth to each at the end.',
      '',
      'Each side reckons with its **own** tax rate and its **own** discount rate.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a bottling line for four years',
    md: [
      `A bottling line costs ${r(PRICE)}, lasts four years and is then worth nothing. It is written off by ${r(DEP)} a year. Rents fall at the end of each year, and tax is settled on the same day.`,
      `- **Rohini Beverages** pays ${USER.tax}% tax and borrows at ${USER.loan}%, so at ${USER.k}% after tax. Annuity factor: ${String(AU)}.`,
      `- **Hemant Leasing** pays ${OWNER.tax}% tax and wants ${OWNER.k}% after tax. Annuity factor: ${String(AO)}.`,
      '',
      `**Ceiling.** Owning costs 10,00,000 − 62,500 × ${String(AU)} = ${r(OWNING)}. Rent: ${num(OWNING)} ÷ ${String(AU)} ÷ 0.75 = **${r(HIGH)}**.`,
      `**Floor.** The rents have to cover 10,00,000 − 1,00,000 × ${String(AO)} = ${r(COVER)}. Rent: ${num(COVER)} ÷ ${String(AO)} ÷ 0.60 = **${r(LOW)}**.`,
      `**Room:** ${r(HIGH - LOW)} a year. Say they agree on ${r(AGREED)}.`,
      `**Implicit rate** of this rent, before tax: 10,00,000 ÷ 3,50,000 = 2.8571. In the table for four years, 15% has 2.8550. So the lease costs about **15%**, against 16% at the bank.`,
      '',
      '**If the rate lies between two trials,** or if a value at the end comes in: find the present value of rents and end value at a lower and at a higher rate, one above the price and one below it. Then: lower rate + gap between the rates × (value at the lower rate − price) ÷ (value at the lower rate − value at the higher rate). Here, 14% gives 3,50,000 × 2.9137 = ₹ 10,19,795 and 16% gives 3,50,000 × 2.7982 = ₹ 9,79,370. So 14 + 2 × 19,795 ÷ 40,425 = **14.98%**.',
    ].join('\n'),
    table: {
      head: ['Annuity factor', '9%', '12%', '15%', '16%'],
      rows: [['4 years', ...[9, 12, 15, 16].map((x) => toDecimals(annuityFactor(x, 4, 4), 4))]],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'diagram', svg: plansPicture([['Level', PLANS.level], ['Stepped up by 10%', PLANS.stepped], ['Ballooned', PLANS.ballooned], ['Deferred by a year', PLANS.deferred]]), alt: `Rents in lakhs of rupees for years 1 to 4 under four plans that are all worth ₹ 10,00,000 at 15%. Level: ${num(PLANS.level[0] as number)} each year. Stepped: from ${num(PLANS.stepped[0] as number)} to ${num(PLANS.stepped[3] as number)}. Ballooned: 2,00,000 three times, then ${num(PLANS.ballooned[3] as number)}. Deferred: nothing, then ${num(PLANS.deferred[1] as number)} three times.` },
  {
    type: 'steps',
    title: 'Any plan, one method',
    steps: [
      { title: 'What must the rents be worth today?', md: 'Price, less what the lessor gets in other ways: the sale at the end, and the tax saved by depreciation if you work after tax.' },
      { title: 'Write the plan with one unknown', md: 'Rising by 10%: 1, 1.1, 1.21, 1.331. In the ratio 4 : 3 : 2 : 1: just these numbers. Deferred: 0, 1, 1, 1. A balloon: the last payment is the unknown.' },
      { title: 'Give each its factor and add up', md: `Rising by 10% at 15%: 0.8696 + 1.1 × 0.7561 + 1.21 × 0.6575 + 1.331 × 0.5718 = 3.2580. First rent: 10,00,000 ÷ 3.2580 = ${r(PLANS.stepped[0] as number)}.` },
      { title: 'Rents in advance', md: `The first rent needs no factor: 1 + 0.8696 + 0.7561 + 0.6575 = 3.2832. Rent: ${r(ADVANCE)}. If tax is settled at the end of the year, the tax on the rents keeps the factors of the ends.` },
      { title: 'Changes in mid-lease', md: 'A new tax rate, or blocks of years with unlike rents: work block by block, then add up.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Leveraged leases**',
      'For a costly asset, the lessor pays only a part of the price itself, perhaps a quarter. A lender gives the rest. The rents go first to the lender, often through a trustee or an escrow account. What is left goes to the lessor, who also has the depreciation on the whole price and the value at the end.',
      '',
      'Say an engine costs ₹ 1 crore. A bank lends ₹ 75 lakh at 10% for four years: 75,00,000 ÷ 3.1699 = ₹ 23,66,005 a year. The lessor wants 18% on its ₹ 25 lakh: 25,00,000 ÷ 2.6901 = ₹ 9,29,334. The rent is ₹ 32,95,339, before tax.',
      '',
      '**If the lessee stops paying,** the lender takes the asset and the rents, but as a rule not the other property of the lessor. The lessor’s small share is lost first. The high return pays for this risk.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why are all plans “equal”, and still not the same?**',
      'All plans have the same value **at the lessor’s rate**. A lessee with another rate sees them differently. If its money costs less than the implicit rate, it should pay early. If its money costs more, a deferred or ballooned plan is worth more to it than it costs.',
      '',
      'And they differ in **risk**. A balloon leaves nearly the whole price open until the last day. A plan with falling rents brings the lessor’s money back while the asset is still worth something.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Lessee’s break-even rent', 'Cost of owning ÷ annuity factor ÷ (1 − tax rate).', '8,10,169 ÷ 3.0373 ÷ 0.75 = 3,55,653.', 'Stopping at the rent after tax.'),
  card('c1', 'Upkeep paid by the lessor', 'The ceiling rises by the full yearly cost that the lessee is spared.', '₹ 23,000 of upkeep: ceiling up by ₹ 23,000.', 'Adding it after tax.'),
  card('c1', 'Lessee without tax', 'Price ÷ annuity factor at the full loan rate, if nothing is left at the end.', '10,00,000 ÷ 2.7982 = 3,57,373.', 'Keeping the lower rate after tax.'),
  card('c2', 'Lessor’s break-even rent', '(Price − tax saved by depreciation − sale) ÷ annuity factor ÷ (1 − tax rate).', '6,76,030 ÷ 3.2397 ÷ 0.60 = 3,47,784.', 'Using the lessee’s tax rate.'),
  card('c2', 'Rent for a wanted return, before tax', '(Price − sale in money of today) ÷ annuity factor.', '15 lakh, sale 3 lakh, 15%, 5 years: 4,02,971.', 'Not discounting the sale.'),
  card('c2', 'Costs of the lessor', 'Repairs and fees raise the floor by their full yearly sum, if paid on the day of the rent.', 'Repairs of ₹ 1,00,000: floor up by ₹ 1,00,000.', 'Dividing them by one less the tax rate.'),
  card('c3', 'Room to bargain', 'From the lessor’s floor to the lessee’s ceiling.', '3,47,784 to 3,55,653.', 'Taking the middle for the only fair rent.'),
  card('c3', 'Where a common gain comes from', 'Differences in tax, cost of money, price, upkeep, or value at the end.', 'Lessor at 40% tax, lessee at none.', 'Expecting a gain between two equal sides.'),
  card('c4', 'Implicit rate', 'Rate at which rents and value at the end are worth the price.', '10,00,000 ÷ 3,50,000 = 2.8571: about 15%.', 'Rent ÷ price.'),
  card('c4', 'Implicit rate from a table', 'Price ÷ level rent = annuity factor. Look it up in the row of the years.', '2.8571 lies near 2.8550.', 'Reading the row of another number of years.'),
  card('c4', 'Implicit rate between two trials', 'Lower rate + gap of the rates × (value at lower rate − price) ÷ (value at lower − value at higher rate).', '14 + 2 × 19,795 ÷ 40,425 = 14.98%.', 'Counting from the wrong end.'),
  card('c4', 'Flat rate', 'Extra ÷ years ÷ full price. It lies far below the implicit rate.', '8% flat for five years: about 12.4%.', 'Setting it beside a bank’s rate.'),
  card('c5', 'Stepped rents', 'Write them as multiples of the first rent and discount the multiples.', '1, 1.1, 1.21, 1.331.', 'Adding the same sum each year for a rise in per cent.'),
  card('c5', 'Ballooned rents', '(Price − small rents in money of today) ÷ factor of the last year.', '5,43,360 ÷ 0.5718 = 9,50,262.', 'Not carrying the gap to the last year.'),
  card('c5', 'Deferred rents', 'Price ÷ sum of the factors of the years with rent.', '10,00,000 ÷ 1.9854 = 5,03,677.', 'Using the factors of the first years.'),
  card('c5', 'Rents in a ratio', 'Price ÷ sum of (ratio × factor) gives one part.', '4 : 3 : 2 : 1.', 'Sharing out the price without interest.'),
  card('c6', 'Factor for rents in advance', '1 + factors of years 1 to n − 1. Or: annuity factor × (1 + rate).', '2.8550 × 1.15 = 3.283.', 'Counting n + 1 rents.'),
  card('c6', 'Late tax on early rents', 'Rents at the starts, tax at the ends of the years: two sums of factors.', '3.4868 for rents, 3.1699 for tax at 10%.', 'One factor times one less the tax rate.'),
  card('c6', 'New tax rate in mid-lease', 'Use the rate of each year for rents and for depreciation.', '40% for two years, then 30%.', 'Changing the rate for the rents only.'),
  card('c7', 'Leveraged lease', 'Lessor and lender share the price. The lender is paid first out of the rents.', '25% own money, 75% loan.', 'Thinking that the lender owns a part of the asset.'),
  card('c7', 'Rent of a leveraged lease', 'Loan ÷ annuity factor at the lender’s rate + own money ÷ annuity factor at the lessor’s rate.', '23,66,005 + 9,29,334 = 32,95,339.', 'One rate for the whole price.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A lessor who pays 30% tax asks 9% after tax. It would let a baler for ₹ 2,50,000 a year for five years at least. A maker now offers it the baler ₹ 90,000 cheaper. Depreciation is even, down to nil, over the same five years. The annuity factor is 3.8897. To which rent can the lessor go down?',
    hints: ['A lower price also means less depreciation.'],
    working: 'Lower price 90,000, less tax saving lost 18,000 × 30% × 3.8897 = 21,004: 68,996. ÷ 3.8897 ÷ 0.70 = 25,340. 2,50,000 − 25,340 = 2,24,660.',
    explanation: '₹ 2,24,660. The discount is not worth ₹ 90,000 in full, since the lessor writes off less and saves less tax.',
    choices: [
      ['₹ 2,16,946', 'Left out the lost depreciation.', 'A lower price brings less tax saving, worth ₹ 21,004 today.', 'key'],
      ['₹ 2,32,262', 'Stopped at a change in rent after tax.', 'Divide by 0.70: the lessor pays tax on the rents.'],
      '₹ 2,24,660',
      ['₹ 2,32,000', 'Spread the discount over five years without interest or tax.', 'The price is paid today and the rents come later.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A trader can pay ₹ 6,00,000 for a van today, or three rents of ₹ 2,00,000 at the start of each year and ₹ 1,20,000 at the end of year 3 to keep the van. Which rate is hidden in the offer? Try 11%, with factors of 0.9009, 0.8116 and 0.7312, and 13%, with 0.8850, 0.7831 and 0.6931.',
    hints: ['The first rent is paid today. What is really lent?'],
    working: 'At 11%: 2,00,000 × 2.7125 + 1,20,000 × 0.7312 = 6,30,244. At 13%: 2,00,000 × 2.6681 + 83,172 = 6,16,792. Both lie above 6,00,000.',
    explanation: 'The rate is higher than 13%, about 15.7%. At a rate where the payments are still worth more than the price, one has to go on to a higher rate. Only ₹ 4,00,000 is really lent, since the first rent goes back at once.',
    choices: [
      ['About 11%, as this is nearest to 6,00,000', 'Picked the wrong end.', 'At 11% the payments are worth ₹ 6,30,244, which is farther off than at 13%.', 'key'],
      ['About 12%, as it lies between both trials', 'Expected the answer between the trials.', 'Both values lie above the price, so the rate lies outside.'],
      'Above 13%, as the payments are still worth more than the price',
      ['Below 11%, as the payments are worth more than the price', 'Went the wrong way.', 'A lower rate makes them worth even more.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A lessor pays 20% of a ship itself and borrows 80%. Before tax, the lease as a whole earns 9% a year, and the loan costs 11%. What is true of the lessor’s own money?',
    hints: ['Who gets the 11% first?'],
    working: 'Roughly, for one year: 9 = 0.8 × 11 + 0.2 × x, so x = 1%.',
    explanation: 'It earns far less than 9%, only about 1%. A loan raises the return on own money only if the whole earns more than the loan costs. Here it works the other way, and strongly, as the own part is small.',
    choices: [
      ['It earns more than 9%, as borrowing raises the return', 'Took the lever for one that only lifts.', 'It lifts only if the whole earns more than the loan costs.', 'key'],
      ['It earns 9% as well, as the ship is the same', 'Shared the return equally.', 'The lender has a fixed 11%, whatever the ship earns.'],
      ['It earns 11%, as both parties have the same risk', 'Gave the lessor the lender’s rate.', 'The lender is served first. The lessor takes what is left.'],
      'It earns far less than 9%, as the lender takes more than the average',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A lessor needs a rent of ₹ 4,60,000 a year, paid at the end of each year, to earn 15% before tax. Nothing is left at the end. The lessee would rather pay at the start of each half-year, with 7% interest for half a year. How does one find the new rent for the same length of lease?',
    hints: ['How many rents are there now, and which of them needs no factor?'],
    working: 'For n years: 2n rents, today and at the ends of half-years 1 to 2n − 1. Factor: 1 + annuity factor for 2n − 1 periods at 7%.',
    explanation: 'Count in half-years: twice as many rents, a rate for the half-year, and one rent today. Half of ₹ 4,60,000 would be too much, since the lessor has its money much earlier.',
    choices: [
      ['Take half of ₹ 4,60,000, as there are twice as many rents', 'Left out that money comes earlier.', 'Each half-rent comes six months or a year sooner, so less is enough.', 'key'],
      'Divide the price by 1 plus the factor for one period less than there are rents, at 7%',
      ['Divide the price by the annuity factor for all rents at 15%', 'Used a yearly rate for half-years.', 'The periods are half-years, so the rate must be for half a year.'],
      ['Divide the price by the annuity factor for all rents at 7%', 'Put the rents at the end of each half-year.', 'They fall at the start. The first one is paid today.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A lessor offers a level plan and a ballooned plan, both at an implicit rate of 14%. Lessee M can borrow at 11% and has spare cash. Lessee N pays 18% for its loans. Tax is left out. Which plan suits whom?',
    hints: ['Value both plans at the lessee’s own rate.'],
    working: 'At 14% both plans are worth the same. At 11% later payments weigh more than at 14%, at 18% less.',
    explanation: 'M should take the level plan, N the ballooned one. For N, delay at 14% is cheap, as its own money costs 18%. For M, delay at 14% is dear. In fact, M should ask itself whether it needs the lease at all, with loans at 11%.',
    choices: [
      ['The ballooned plan suits both, as late payments weigh less', 'Left out that the last payment holds 14% interest.', 'For M, whose money costs 11%, interest of 14% is a bad bargain.', 'key'],
      ['Both plans suit both, as they are worth the same', 'Used the lessor’s rate for everybody.', 'They are worth the same at 14% only.'],
      'M the level plan, N the ballooned plan',
      ['M the ballooned plan, N the level plan', 'Exchanged the two.', 'The one with dear money gains by paying late.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a bottling line for four years'),
  cardsLevel(T, 2, 'Cards: limits, rates and plans'),
  questionLevel(T, 3, 'recognition', 'Plans, terms and limits', 10, 0.8, { templateIds: ['V14.which-rent-plan', 'V14.match-rent-words', 'V14.true-of-the-room-to-bargain'] }),
  questionLevel(T, 4, 'practice', 'First limits and rates', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Four shapes of one plan', 8, 0.7, { templateIds: ['V14.first-of-the-rising-rents', 'V14.rents-in-a-fixed-ratio', 'V14.large-payment-at-the-end', 'V14.rents-that-start-late'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Ceiling, floor and room', 10, 0.7, { templateIds: ['V14.lessees-highest-rent-from-the-facts', 'V14.lessors-lowest-rent-after-tax', 'V14.room-between-two-rents', 'V14.three-statements-on-the-implicit-rate'] }),
  questionLevel(T, 7, 'medium', 'Early rents and borrowed money', 10, 0.7, { templateIds: ['V14.rent-at-the-start-of-each-year', 'V14.rent-of-a-leveraged-lease', 'V14.tf-leveraged-lease', 'V14.rents-in-a-fixed-ratio'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Break-even lease rent (BELR)', definition: 'The rent at which a side is neither better nor worse off by the lease.' },
  { term: 'Room to bargain', definition: 'All rents between the lessor’s lowest and the lessee’s highest rent.' },
  { term: 'Implicit rate of a lease', definition: 'The rate at which rents and residual value are together worth the price.' },
  { term: 'Flat rate', definition: 'Interest taken on the full price for all years, though the debt falls.' },
  { term: 'Stepped rents', definition: 'Rents that rise or fall in agreed steps.' },
  { term: 'Ballooned rents', definition: 'Small rents followed by one large payment at the end.' },
  { term: 'Deferred rents', definition: 'Rents that begin only after a time free of rent.' },
  { term: 'Rents in advance', definition: 'Rents paid at the start of each period.' },
  { term: 'Leveraged lease', definition: 'A lease in which the lessor pays a part of the price itself and borrows the rest against the rents and the asset.' },
  { term: 'Equity participant', definition: 'The lessor in a leveraged lease, who pays a part of the price with its own money.' },
  { term: 'Loan participant', definition: 'The lender in a leveraged lease, who has the first claim on rents and asset.' },
  { term: 'Escrow account', definition: 'An account held by a neutral third party, who passes the rents on in the agreed order.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M3',
    unitTitle: 'Leasing decisions',
    title: 'Break-even rent, implicit rate and rent plans',
    summary: 'The highest rent for the lessee and the lowest for the lessor, and the room to bargain between them; the implicit rate of a set of rents; level, stepped, ballooned and deferred rents and rents in advance; fees and changing tax rates; the rent and the returns of a leveraged lease.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
