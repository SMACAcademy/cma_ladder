/**
 * A63 AS 16, borrowing costs: the topic pack. Qualifying assets, specific and general loans, the capitalisation
 * rate and the limit, start, pause and stop, the exchange loss treated as borrowing cost, and Ind AS 23.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A63';

const concepts: Concept[] = [
  { id: 'c1', title: 'Borrowing costs and qualifying assets', oneLiner: 'Interest joins the cost of an asset only if the asset takes a substantial period to get ready.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'A loan taken for one asset', oneLiner: 'Actual cost of that loan, less income from money lying idle.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'General loans and the rate', oneLiner: 'Weighted average rate on the spending, but never more than the interest incurred.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'When to start, pause and stop', oneLiner: 'Three conditions to start, a long idle break to pause, substantial completion to stop.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Exchange loss as borrowing cost', oneLiner: 'It counts only up to the interest saved by borrowing abroad. The rest goes by AS 11.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Disclosure, and Ind AS 23', oneLiner: 'Policy and amount under AS 16. Ind AS 23 asks for the rate as well.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Shankara Ltd's hotel, begun on 1 April 2026. */
export const HOTEL = { loan: 60_00_000, rate: 10, paid: [50_00_000, 40_00_000], idleRate: 6, general: [[40_00_000, 9], [20_00_000, 12]] } as const;
export const idleIncome = ((HOTEL.loan - HOTEL.paid[0]) * HOTEL.idleRate) / 200;
export const specificCost = (HOTEL.loan * HOTEL.rate) / 100 - idleIncome;
export const generalInterest = HOTEL.general.reduce((s, [x, i]) => s + (x * i) / 100, 0);
export const capRate = (generalInterest / HOTEL.general.reduce((s, [x]) => s + x, 0)) * 100;
const fromGeneral = HOTEL.paid[0] + HOTEL.paid[1] - HOTEL.loan;
export const generalCost = (fromGeneral * capRate) / 200;
export const capitalised = specificCost + generalCost;
const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Shankara Ltd also borrowed ₹ 30,00,000 to buy a bus that was delivered on the next day. The accountant adds the interest of the first year to the cost of the bus. What is wrong?',
    hints: ['How long did the bus take to get ready?'],
    working: 'The bus was ready for its intended use when it was acquired, so it is not a qualifying asset.',
    explanation: 'The interest is an expense. A loan taken for one asset is not enough: the asset itself must need a substantial period to get ready.',
    choices: [
      ['Nothing, as the loan was taken for the bus alone', 'Looked only at the purpose of the loan.', 'The asset has to be a qualifying asset as well.', 'key'],
      'The bus was ready for use when it was acquired',
      ['Interest is added only to buildings, never to vehicles', 'Looked at the class of asset.', 'The time that is needed decides, and not the class.'],
      ['The interest should be added to the cost of the hotel', 'Moved the cost to another asset.', 'This loan did not finance the hotel.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In 2027-28 the hotel has used ₹ 80,00,000 of general funds all through the year, and the capitalisation rate is 10%. The general loans have fallen to ₹ 50,00,000 in all, on which ₹ 5,00,000 of interest was borne. How much of this interest can be capitalised?',
    hints: ['Can an asset take in more interest than there was?'],
    working: 'By the rate: ₹ 80,00,000 × 10% = ₹ 8,00,000. Interest incurred: ₹ 5,00,000. The lower amount is taken.',
    explanation: '₹ 5,00,000. The rest of the money came from the owners, and AS 16 does not deal with the cost of owners’ equity.',
    choices: [
      ['₹ 8,00,000', 'Forgot the limit.', 'The amount capitalised in a period cannot exceed the borrowing costs incurred in it.', 'key'],
      ['₹ 3,00,000', 'Took the difference between the two amounts.', 'The lower of the two amounts is capitalised.'],
      '₹ 5,00,000',
      ['₹ 13,00,000', 'Added the two amounts.', 'One is a working figure and the other is its limit.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Interest is usually an expense. When is it part of an asset?**',
      '**Borrowing costs** are interest and the other costs of having borrowed money: commitment charges, discount or premium and arranging fees as they are amortised, finance charges on a finance lease, and some exchange differences. The cost of owners’ equity is not among them.',
      '',
      'They are added to the cost of an asset if they are **directly attributable** to a **qualifying asset**. That is one that needs a **substantial period** to get ready for use or sale. Twelve months is the ordinary measure, but the facts may justify less or more.',
      '- **Qualify:** a power station, a plant, a building to be let, whisky that has to mature.',
      '- **Do not qualify:** things ready for use when bought, goods made again and again in a short time, and shares or deposits.',
      '',
      'If the tests are met, capitalising is not a choice. All other borrowing costs are an expense.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one loan for the hotel, others for the business',
    md: [
      `On 1 April 2026 Shankara Ltd begins a hotel that will take two years. It takes a loan of ${r(HOTEL.loan)} at 10% for the hotel alone. It pays the builder ${r(HOTEL.paid[0])} on 1 April and ${r(HOTEL.paid[1])} on 1 October. The idle ₹ 10,00,000 earns 6% a year for six months.`,
      '',
      `Its general loans are ₹ 40,00,000 at 9% and ₹ 20,00,000 at 12%. The **capitalisation rate** is ${r(generalInterest)} ÷ ₹ 60,00,000 = **${capRate}%**.`,
      '',
      `Of the payment in October, ₹ 10,00,000 comes from the hotel loan. The other ${r(fromGeneral)} comes from general funds, for six months. The cost of the hotel on 31 March 2027 is ₹ 90,00,000 + ${r(capitalised)} = ${r(90_00_000 + capitalised)}.`,
    ].join('\n'),
    table: {
      caption: 'Interest of 2026-27',
      head: ['Item', 'Working', 'Capitalised (₹)'],
      rows: [
        ['Hotel loan', '₹ 60,00,000 × 10%', n((HOTEL.loan * HOTEL.rate) / 100)],
        ['Less: income from idle money', '₹ 10,00,000 × 6% × 6/12', `−${n(idleIncome)}`],
        ['General loans', '₹ 30,00,000 × 10% × 6/12', n(generalCost)],
        ['Total', '—', n(capitalised)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'How to work any question on AS 16',
    steps: [
      { title: 'Is it a qualifying asset?', md: 'If not, stop. All the interest is an expense.' },
      { title: 'Find the months', md: 'Start when **three** things are present: spending, borrowing costs, and activity. Work on plans and permits counts as activity. Merely holding land does not. **Pause** when active work is broken off for long, as in a dispute. Do not pause for a delay that is a necessary part of the work, such as high water that is usual in the region, or while engineers are at work. **Stop** when substantially all the work is complete, even if no one has moved in.' },
      { title: 'Look at the parts', md: 'If each building of a park can be used alone, stop for each as it is ready. If a mill works only as a whole, stop when the whole is ready.' },
      { title: 'Take the loan made for the asset', md: 'Actual cost of the period, less income from investing it for a time.' },
      { title: 'Take the rest from general loans', md: 'Spending above the specific loan × capitalisation rate, for the time it was outstanding. Leave out bills on which nothing has been paid and no interest runs. Interest capitalised in earlier years is part of the cost, so it counts. Take off progress payments and grants received.' },
      { title: 'Apply the limit', md: 'No more than the borrowing costs incurred in the period. If the cost with interest is more than can be recovered from the asset, write the asset down under the other standards.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**A loan in dollars: the exchange loss**',
      'Foreign loans carry low interest, but the rupee may fall. So a part of the exchange loss is really interest in another form. AS 16 draws the line:',
      '- **Interest saved** = interest on a like loan at home − interest on the foreign loan.',
      '- The exchange loss on the principal is a borrowing cost **up to the interest saved**.',
      '- What is above that is an exchange difference under AS 11.',
      '',
      'Take US$ 50,000 at 4%, when the rate moves from ₹ 90 to ₹ 95. A loan at home would cost 10%.',
      '- Interest paid: 50,000 × 4% × ₹ 95 = ₹ 1,90,000.',
      '- Interest at home: 50,000 × ₹ 90 × 10% = ₹ 4,50,000. Saved: ₹ 2,60,000.',
      '- Exchange loss: 50,000 × ₹ 5 = ₹ 2,50,000. It is within the limit, so all of it is borrowing cost.',
      '- Total borrowing cost: ₹ 4,40,000.',
      '',
      'Had the rate gone to ₹ 96, the loss would be ₹ 3,00,000, the interest ₹ 1,92,000 and the saving ₹ 2,58,000. The other ₹ 42,000 would go by AS 11.',
      '',
      'AS 11 gives an option for long-term foreign loans. A company that applies it adds the whole difference on a loan for a depreciable asset to the cost of that asset. The Ministry of Corporate Affairs has clarified, by a circular of 9 August 2012, that this limit of AS 16 does not then apply.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'AS 16 and Ind AS 23',
      head: ['Point', 'AS 16', 'Ind AS 23'],
      rows: [
        ['Main rule', 'Capitalise on a qualifying asset; expense the rest', 'The same'],
        ['Substantial period', 'Ordinarily twelve months', 'No number of months is named'],
        ['Interest', 'Interest, discounts, premiums and ancillary costs, listed one by one', 'Effective interest method of Ind AS 109'],
        ['Assets at fair value, and inventories made in large quantities again and again', 'No exemption for assets at fair value; only quickly made goods are left out', 'The standard need not be applied to them'],
        ['Specific loan after its asset is ready', 'No rule stated', 'Joins the general loans'],
        ['Disclosure', 'Policy, and amount capitalised', 'Amount capitalised, and the capitalisation rate'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why put interest into the cost of an asset at all?**',
      'Suppose you could buy a finished hotel. The seller had to pay for the money tied up while it was being built, and the price would cover it. If you build it yourself, you bear that cost directly. Adding it to the hotel makes the two cases alike.',
      '**Then why stop when the hotel is ready?** From that day it can earn. Interest after that is the price of holding and using it, and it belongs beside the income. For the same reason the interest of a long idle break is an expense: the money was tied up, but it did not bring the hotel any nearer to its opening.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Qualifying asset', 'An asset that necessarily takes a substantial period to get ready for use or sale. Ordinarily twelve months.', 'A power station, or whisky that has to mature.', 'Including any asset bought with a loan.'),
  card('c1', 'What borrowing costs include', 'Interest, commitment charges, amortised discount, premium and arranging fees, finance charges on finance leases, some exchange differences.', 'A fee of ₹ 1,00,000 for a five-year loan: ₹ 20,000 a year.', 'Including dividend on equity shares.'),
  card('c1', 'Two kinds of asset that do not qualify', 'Those ready for use or sale when acquired, and goods made routinely in a short time.', 'A finished flat. Biscuits baked each day.', 'Looking at the price and not at the time.'),
  card('c2', 'Specific loan: amount to capitalise', 'Actual borrowing cost of the period − income from investing the loan for a time.', '₹ 6,00,000 − ₹ 30,000 = ₹ 5,70,000.', 'Showing that income as other income.'),
  card('c2', 'One loan, several uses', 'Interest is capitalised only on the part used for a qualifying asset.', 'Shed ₹ 40,00,000, ready machine ₹ 10,00,000: interest on the shed alone.', 'Capitalising the interest of the whole loan.'),
  card('c3', 'Capitalisation rate', 'Interest on general loans ÷ general loans. Leave out loans taken for one particular qualifying asset.', '₹ 6,00,000 ÷ ₹ 60,00,000 = 10%.', 'Taking the plain average of the rates.'),
  card('c3', 'General loans: amount to capitalise', 'Spending from general funds × capitalisation rate × time.', '₹ 30,00,000 × 10% × 6/12 = ₹ 1,50,000.', 'Taking a full year on every payment.'),
  card('c3', 'Upper limit on interest capitalised', 'The borrowing costs incurred in the period.', 'By the rate ₹ 8,00,000, incurred ₹ 5,00,000: capitalise ₹ 5,00,000.', 'Capitalising a notional cost of the owners’ money.'),
  card('c3', 'What counts as expenditure on the asset', 'Cash paid, assets handed over, or liabilities that bear interest, with interest capitalised earlier. Less progress payments and grants received.', 'A bill unpaid and free of interest does not count yet.', 'Counting work done but not paid for.'),
  card('c4', 'Three conditions to begin capitalising', 'Expenditure is being incurred, borrowing costs are being incurred, and activities to prepare the asset are in progress.', 'Loan in April, land in June, plans in August: from August.', 'Beginning on the day of the loan.'),
  card('c4', 'When capitalising is suspended', 'While active work on the asset is broken off for a long time.', 'Seven months of dispute: the interest is an expense.', 'Suspending it for high water that is usual in the region.'),
  card('c4', 'When capitalising ceases', 'When substantially all activities to prepare the asset are complete. For parts that can be used alone, part by part.', 'Only the tenant’s choice of colour is left: cease.', 'Waiting until the asset is in use.'),
  card('c5', 'Exchange loss on a foreign loan as borrowing cost', 'Only up to local interest − foreign interest. The rest goes by AS 11.', 'Loss ₹ 3,00,000, saved ₹ 2,58,000: ₹ 42,000 goes by AS 11.', 'Adding the whole loss to the asset.'),
  card('c5', 'Local interest for the test of exchange loss', 'Principal at the rate on the day of borrowing × the interest rate at which the company could have borrowed in India.', '50,000 × ₹ 90 × 10% = ₹ 4,50,000.', 'Using the closing rate for the principal.'),
  card('c6', 'Disclosure under AS 16', 'The accounting policy, and how much was capitalised in the period.', '“Borrowing costs of ₹ 7,20,000 were capitalised.”', 'Leaving out the amount.'),
  card('c6', 'Extra disclosure under Ind AS 23', 'The capitalisation rate used.', '“The rate was 10%.”', 'Thinking that AS 16 asks for it too.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A cheese maker ripens a special cheese for eighteen months before it can be sold. The cheese is inventory. Can interest be part of its cost?',
    hints: ['Does “qualifying asset” mean a fixed asset only?'],
    working: 'The cheese necessarily takes a substantial period to get ready for sale.',
    explanation: 'It is a qualifying asset. Inventory qualifies if it needs a substantial period to come to a saleable condition.',
    choices: [
      ['No, as interest is never a part of the cost of inventory', 'Took a general habit as a rule.', 'It is left out for goods made in a short time, and not for these.', 'key'],
      'Yes, as it needs a substantial period to be ready for sale',
      ['No, as nothing is done to the cheese while it ripens', 'Took waiting as idleness.', 'Ripening is a necessary part of getting it ready.'],
      ['Yes, but only if the maker has a loan for this cheese alone', 'Added a condition.', 'General loans count as well, through the capitalisation rate.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A builder stopped work on a tower for six months for want of money. The interest of that time was ₹ 9,00,000. The company says that the tower would not exist without the loan, so the interest should be added. What is the best reply?',
    hints: ['Was the tower being made ready in those months?'],
    working: 'Active development was interrupted for an extended period, and no technical or administrative work went on.',
    explanation: 'It is the cost of holding a half-built tower. Capitalising is suspended, and the interest is an expense.',
    choices: [
      ['Add it, as the loan was taken for the tower', 'Looked only at the purpose of the loan.', 'Activity has to be in progress as well.', 'key'],
      ['Carry it forward, and add it when work starts again', 'Deferred the cost.', 'Interest of the break never enters the cost of the tower.'],
      'Charge it to profit and loss, as work had stopped for long',
      ['Add half of it, as six months is half a year', 'Shared it by the calendar.', 'The question is whether work was going on, month by month.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A company has general loans of ₹ 80,00,000 at 9% and ₹ 40,00,000 at 12%. It also has ₹ 50,00,000 at 8%, taken for a dam that is under construction. It spends ₹ 30,00,000 from general funds on a mill for the whole year. How much interest is capitalised on the **mill**?',
    hints: ['Which loans enter the rate?'],
    working: '(₹ 7,20,000 + ₹ 4,80,000) ÷ ₹ 1,20,00,000 = 10%. ₹ 30,00,000 × 10% = ₹ 3,00,000.',
    explanation: 'The loan for the dam is left out of the rate. The result is below the general interest of ₹ 12,00,000.',
    choices: [
      '₹ 3,00,000',
      ['₹ 2,82,353', 'Included the loan for the dam in the rate.', 'A loan made for a particular qualifying asset is left out.', 'key'],
      ['₹ 3,15,000', 'Took the plain average of 9% and 12%.', 'The rates are weighted by the loans.'],
      ['₹ 12,00,000', 'Capitalised all the general interest.', 'Only the money spent on the mill attracts interest.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A dollar loan for a plant bore interest of ₹ 2,00,000 this year. The exchange loss on its principal was ₹ 3,50,000. A like loan in India would have cost ₹ 4,80,000. The option of AS 11 for long-term items is not taken. How is the exchange loss treated?',
    hints: ['How much interest was saved by borrowing abroad?'],
    working: 'Saved: ₹ 4,80,000 − ₹ 2,00,000 = ₹ 2,80,000. Rest: ₹ 3,50,000 − ₹ 2,80,000 = ₹ 70,000.',
    explanation: '₹ 2,80,000 is borrowing cost under AS 16, and ₹ 70,000 is an exchange difference charged under AS 11.',
    choices: [
      ['₹ 3,50,000 as borrowing cost', 'Forgot the limit.', 'It counts only up to the interest saved.', 'key'],
      ['₹ 70,000 as borrowing cost, ₹ 2,80,000 under AS 11', 'Exchanged the two parts.', 'The part up to the interest saved is the borrowing cost.'],
      ['₹ 3,50,000 under AS 11', 'Left AS 16 out.', 'A part of the loss is an adjustment to interest.'],
      '₹ 2,80,000 as borrowing cost, ₹ 70,000 under AS 11',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A company that follows AS 16 writes in its notes: “Borrowing costs on qualifying assets are capitalised.” Nothing more is said. What is missing?',
    hints: ['AS 16 asks for two things.'],
    working: 'AS 16 asks for the accounting policy and for the amount capitalised.',
    explanation: 'The policy is there, but the amount capitalised is not. The rate would be needed only under Ind AS 23.',
    choices: [
      ['The capitalisation rate that was used in the year', 'Used the rule of Ind AS 23.', 'AS 16 does not ask for the rate.', 'key'],
      ['The names of the banks that gave the loans', 'Asked for detail that no standard wants.', 'AS 16 asks for the policy and the amount.'],
      'The amount of borrowing costs capitalised in the period',
      ['Nothing, as the policy has been stated clearly', 'Stopped at the policy.', 'The amount has to be disclosed as well.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: when interest joins the asset'),
  cardsLevel(T, 2, 'Cards: AS 16 point by point'),
  questionLevel(T, 3, 'recognition', 'Does it qualify?', 10, 0.8, { templateIds: ['A63.qualifying-or-not', 'A63.true-borrowing-costs', 'A63.match-terms', 'A63.tf-ind-as'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Loans and rates step by step', 8, 0.7, { templateIds: ['A63.specific-loan-less-income', 'A63.one-loan-for-several-uses', 'A63.capitalisation-rate', 'A63.general-loans-by-dates'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Start, pause and stop', 10, 0.7, {
    templateIds: ['A63.start-pause-stop', 'A63.a-pause-in-the-work', 'A63.a-park-completed-in-parts', 'A63.expensed-after-the-asset-is-ready', 'A63.pick-by-kind'],
    handwrittenIds: hwIds(T, 2, 5),
  }),
  questionLevel(T, 7, 'medium', 'How much to capitalise', 10, 0.7, {
    templateIds: ['A63.true-amounts', 'A63.general-loans-by-dates', 'A63.specific-and-general-with-the-limit', 'A63.second-year-with-a-progress-payment', 'A63.true-exchange-differences', 'A63.borrowing-cost-of-a-dollar-loan'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Borrowing costs', definition: 'Interest and the other costs of having borrowed funds.' },
  { term: 'Qualifying asset', definition: 'An asset that necessarily takes a substantial period to get ready for its intended use or sale.' },
  { term: 'Capitalise', definition: 'To add a cost to an asset in place of charging it to profit at once.' },
  { term: 'Specific borrowing', definition: 'A loan taken for one particular qualifying asset.' },
  { term: 'General borrowings', definition: 'Loans taken for the business as a whole, from which money may be drawn for an asset.' },
  { term: 'Capitalisation rate', definition: 'The weighted average cost of the general borrowings outstanding in the period.' },
  { term: 'Commitment charges', definition: 'What a bank charges for keeping a sanctioned loan at the borrower’s call.' },
  { term: 'Ancillary costs', definition: 'Costs of arranging a loan, such as fees, spread over its term.' },
  { term: 'Suspension of capitalisation', definition: 'Charging interest to expense during a long break in active work.' },
  { term: 'Interest saved', definition: 'Interest on a like loan at home less interest on the foreign loan: the limit for the exchange loss.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M9',
    unitTitle: 'Accounting standards',
    title: 'AS 16: borrowing costs',
    summary:
      'What borrowing costs are and which assets qualify, loans taken for one asset and income from idle money, general loans with the capitalisation rate and its limit, when capitalising starts, pauses and stops, the exchange loss that counts as borrowing cost, disclosure, and the comparison with Ind AS 23.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
