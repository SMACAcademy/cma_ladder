/**
 * C18 Job and batch costing: the topic pack. Work done to order, the job cost sheet and its papers,
 * estimates and quotations, spoilage and rework, the cost of a batch, set-up and carrying cost, the
 * economic batch quantity, and what happens when a job is finished.
 */
import { batchPlan, economicBatch } from '@/engine/costing/batch';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C18';

const concepts: Concept[] = [
  { id: 'c1', title: 'Work done to order', oneLiner: 'When every order is different, cost is collected for each order: a job, a batch or a contract.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'The job cost sheet', oneLiner: 'Material by requisition, wages by time ticket, direct expenses by bill, overheads by a rate fixed in advance.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Estimates and quotations', oneLiner: 'Past rates turn an estimate of material and time into a cost, and the profit wanted turns cost into a price.', links: ['c2', 'c8'] },
  { id: 'c4', title: 'Spoilage and rework on jobs', oneLiner: 'The job bears what its own needs cause; all jobs share what is common; avoidable loss is written off.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'The cost of a batch', oneLiner: 'Collect the cost of the lot, then divide it by the good units.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Set-up cost and carrying cost', oneLiner: 'Big batches save set-ups but fill the store; small ones do the opposite.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Economic batch quantity', oneLiner: 'The batch size at which set-up and carrying cost together are lowest.', links: ['c6'] },
  { id: 'c8', title: 'Finished jobs and reports', oneLiner: 'A finished job moves to finished goods; open cost sheets are work in progress; reports compare actual with estimate.', links: ['c2', 'c3'] },
];

// ---------------------------------------------------------------- the worked examples

/** Job 318: forty gate frames made to a customer's drawing. */
export const JOB = {
  units: 40, issued: 62_000, returned: 2000, hire: 3000,
  welding: { hours: 120, wage: 150, rate: 90 }, painting: { hours: 40, wage: 100, rate: 30 },
  officePct: 20, profitPct: 20,
} as const;
export const MATERIAL = JOB.issued - JOB.returned;
export const WAGES = JOB.welding.hours * JOB.welding.wage + JOB.painting.hours * JOB.painting.wage;
export const PRIME = MATERIAL + WAGES + JOB.hire;
export const WORKS_OH = JOB.welding.hours * JOB.welding.rate + JOB.painting.hours * JOB.painting.rate;
export const WORKS = PRIME + WORKS_OH;
export const OFFICE = (WORKS * JOB.officePct) / 100;
export const TOTAL = WORKS + OFFICE;
export const PRICE = (TOTAL * 100) / (100 - JOB.profitPct);

/** Brass caps: the year's need, one set-up, and holding one cap for a year. */
export const CAPS = { demand: 20_000, setUp: 400, carrying: 4 } as const;
export const BEST = economicBatch(CAPS.demand, CAPS.setUp, CAPS.carrying);
export const plan = (size: number) => batchPlan(CAPS.demand, CAPS.setUp, CAPS.carrying, size);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const n = (x: number) => r(x).replace('₹ ', '');

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: `Suppose the firm wanted a profit of ${JOB.profitPct}% of total cost on Job 318, not of the price. What would the price be?`,
    hints: ['Now the cost is 100.'],
    working: `${r(TOTAL)} + 20% of ${r(TOTAL)} = ${r(TOTAL * 1.2)}.`,
    explanation: `${r(TOTAL * 1.2)}. Read the words after “profit of 20%” before you work out a price.`,
    choices: [
      [r(PRICE), 'Used the profit on the price.', '20% of the price is 25% of the cost. Here the 20% is on cost.', 'key'],
      r(TOTAL * 1.2),
      [r(WORKS * 1.2), 'Added the profit to works cost.', 'Total cost includes office and selling overheads.'],
      [r(TOTAL + WORKS * 0.2), 'Took 20% of works cost as profit.', 'The profit is on total cost.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The firm finds a way to cut the cost of a set-up to one-fourth. What happens to the economic batch quantity?',
    hints: ['Set-up cost stands under the square root.'],
    working: 'The quantity moves with the square root of the set-up cost: √(1/4) = 1/2.',
    explanation: `It falls to half: here from ${n(BEST)} to ${n(BEST / 2)} caps. With cheap set-ups it pays to make small lots and hold less stock.`,
    choices: [
      ['It falls to one-fourth', 'Forgot the square root.', 'The quantity changes with the square root of the cost.', 'key'],
      ['It doubles', 'Turned the effect round.', 'Cheaper set-ups make more of them worthwhile, so batches get smaller.'],
      ['It does not change', 'Thought only demand matters.', 'Demand, set-up cost and carrying cost all enter the formula.'],
      'It falls to one-half',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A workshop where no two orders are alike**',
      'One customer wants forty gate frames, the next a single iron staircase. An average cost per kilogram would tell the owner nothing useful. So the workshop gives each order a number and collects its cost by itself. This is **job costing**.',
      '',
      'It has two relatives. In **batch costing** the order is a lot of equal items, such as 2,000 brass caps, and the cost of the lot is divided among them. In **contract costing** the order is a large work at a site. All three are called **specific order costing**.',
      '',
      'Job costing gives a cost, and so a profit, for every order. It helps to price the next one. It also takes more paperwork, and its figures come after the money has been spent.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'How each cost reaches the job cost sheet',
      head: ['Cost', 'Record', 'Watch for'],
      rows: [
        ['Direct material', 'Material requisition with the job number', 'Returns to the store and transfers to other jobs'],
        ['Direct wages', 'Job time ticket: hours × rate', 'Idle time and general work are overheads'],
        ['Direct expenses', 'Supplier’s bill marked with the job number', 'Hire, design or testing for one job only'],
        ['Works overheads', 'Rate fixed in advance for each department', 'Use the hours or wages that the rate is based on'],
        ['Office and selling overheads', 'Usually a percentage of works cost', 'Not of prime cost, unless the question says so'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: Job 318, forty gate frames',
    md: [
      `Material of ${r(JOB.issued)} was issued and ${r(JOB.returned)} came back. Welding took ${JOB.welding.hours} hours at ${r(JOB.welding.wage)}, and painting ${JOB.painting.hours} hours at ${r(JOB.painting.wage)}. A bending machine was hired for ${r(JOB.hire)}. Works overheads are ${r(JOB.welding.rate)} an hour in welding and ${r(JOB.painting.rate)} in painting. Office and selling overheads are ${JOB.officePct}% of works cost.`,
      '',
      `The firm wants a profit of ${JOB.profitPct}% **of the price**. Then total cost is 80% of the price, which is ${r(TOTAL)} ÷ 80% = **${r(PRICE)}**. Each frame costs ${r(TOTAL)} ÷ ${JOB.units} = ${r(TOTAL / JOB.units)}.`,
    ].join('\n'),
    table: {
      caption: 'Job cost sheet, Job 318',
      head: ['Particulars', 'Working', '₹'],
      rows: [
        ['Direct material', `${n(JOB.issued)} − ${n(JOB.returned)}`, n(MATERIAL)],
        ['Direct wages', '120 × 150 + 40 × 100', n(WAGES)],
        ['Direct expenses', 'hire', n(JOB.hire)],
        ['Prime cost', '—', n(PRIME)],
        ['Works overheads', '120 × 90 + 40 × 30', n(WORKS_OH)],
        ['Works cost', '—', n(WORKS)],
        ['Office and selling overheads', `${JOB.officePct}% of ${n(WORKS)}`, n(OFFICE)],
        ['Total cost', '—', n(TOTAL)],
        ['Profit', `${JOB.profitPct}% of the price`, n(PRICE - TOTAL)],
        ['Price', `${n(TOTAL)} ÷ 80%`, n(PRICE)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why one rate for the whole factory can mislead**',
      'Suppose one department is full of costly machines and another needs only hands. A single overhead rate charges both alike. A job that spends its time at the machines is then priced too low, and a hand-made job too high. The firm wins the orders that lose money and loses the ones that pay. A rate for each department puts the cost where the work is done.',
      'A **quotation** uses the same sheet before the work starts: estimated material and hours, last year’s overhead rates, changed for anything that is known to have moved, and then the profit. If a rate “goes up by 15%”, ask if it is 15% of the old rate or 15 points more, and state what you took.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Spoilage (cannot be put right) and rework (can be put right)',
      head: ['Why it happened', 'Who bears the net cost', 'Example'],
      rows: [
        ['Normal, caused by this job', 'This job; sale of spoiled units is credited to it', 'A very thin design that is bound to crack'],
        ['Normal, common to all work', 'Works overheads, so all jobs share it', 'About 1% spoiled every month on any job'],
        ['Abnormal', 'Costing Profit and Loss Account', 'Wrong drawing, power failure, careless handling'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why not make one huge batch?**',
      'Before a batch starts, the machine is cleaned, set and tested. This **set-up cost** is the same for ten units or ten thousand. Big batches spread it thin. But the units then wait in the store and tie up money, space and insurance. This is the **carrying cost**.',
      '',
      `A maker of brass caps needs ${n(CAPS.demand)} a year. A set-up costs ${r(CAPS.setUp)}, and holding one cap for a year costs ${r(CAPS.carrying)}. The table shows the two costs pulling against each other.`,
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Yearly cost at different batch sizes',
      head: ['Batch size', 'Set-ups', 'Set-up cost ₹', 'Average stock', 'Carrying cost ₹', 'Together ₹'],
      rows: [500, 1000, 2000, 4000, 5000].map((s) => {
        const p = plan(s);
        return [n(s), n(p.batches), n(p.setUp), n(s / 2), n(p.carrying), n(p.total)];
      }),
    },
  },
  {
    type: 'steps',
    title: 'Economic batch quantity, step by step',
    steps: [
      { title: 'Put everything on a yearly basis', md: `Demand for a year, and the cost of holding one unit for a **year**. If it is given for a month, multiply by 12. If it is a percentage, take it on the cost of a unit.` },
      { title: 'Use the formula', md: `√(2 × yearly demand × cost of one set-up ÷ carrying cost of a unit for a year) = √(2 × ${n(CAPS.demand)} × ${CAPS.setUp} ÷ ${CAPS.carrying}) = **${n(BEST)} caps**.` },
      { title: 'Check it', md: `At ${n(BEST)} the two yearly costs are equal: ${r(plan(BEST).setUp)} each. If yours differ, look for a slip.` },
      { title: 'Compare with the present size', md: `At 5,000 caps the year costs ${r(plan(5000).total)}, so the firm pays ${r(plan(5000).total - plan(BEST).total)} too much. Add **both** costs at each size before you compare.` },
      { title: 'If the set-ups are not a whole number', md: 'Say the best size gives 6.67 set-ups in a year. You may use 6.67 as a yearly average or round up to 7 real set-ups. The totals differ a little. Follow the question, and if it is silent, write one line on what you did.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why the formula needs judgement**',
      'It takes demand as even, set-up cost as the same each time and the whole batch as arriving at once. It also ignores storage space and the life of the product. A bakery cannot hold a month of bread, whatever the root says.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why the cost sheet still matters after the job is done**',
      'A completion report closes the cost sheet, and its total moves from Work in Progress to Finished Goods. Sheets still open at the year end add up to closing **work in progress**. They carry on next year with the cost already on them.',
      '',
      'Two reports follow. One lists the **profit on each finished job**. The other sets **actual cost against the estimate** for each element, so that the next estimate is better. Overheads charged at a set rate will not match actual overheads exactly. The difference is under- or over-absorption, and it is dealt with for the period and not by reopening every sheet.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'What is job costing?', 'Collecting cost separately for each order made to a customer’s wish.', 'A garage, a printer or a tool workshop.', 'Using one average cost for orders that differ.'),
  card('c1', 'The three forms of specific order costing', 'Job costing for a single order, batch costing for a lot of equal items, contract costing for large work at a site.', 'One staircase; 2,000 caps; a flyover.', 'Putting process costing in this group.'),
  card('c1', 'Limits of job costing', 'Much clerical work, more room for error, and figures that come after the event.', 'A separate sheet for each of 300 small jobs.', 'Thinking that a detailed record is free.'),
  card('c2', 'Which records feed the job cost sheet?', 'Material requisitions, job time tickets, bills marked with the job number, and overhead rates fixed in advance.', 'Six welding hours on Job 402: from the time ticket.', 'Tracing factory rent to one job.'),
  card('c2', 'Material returned or moved between jobs', 'Credit the job it leaves. A transfer note debits the other job; a shop credit slip records a return to the store.', `${r(JOB.issued)} issued, ${r(JOB.returned)} returned: charge ${r(MATERIAL)}.`, 'Leaving returned material in the cost of the job.'),
  card('c2', 'Works overheads on a job', 'Hours (or wages) of the job in each department × the rate of that department.', `120 × ₹ 90 + 40 × ₹ 30 = ${r(WORKS_OH)}.`, 'Using machine-hour rates on labour hours.'),
  card('c3', 'Price when profit is a percentage of the price', 'Total cost ÷ (100% − profit %).', `${r(TOTAL)} ÷ 80% = ${r(PRICE)}.`, 'Adding the percentage to cost.'),
  card('c3', 'Price when profit is a percentage of cost', 'Total cost × (100% + profit %).', `${r(TOTAL)} × 120% = ${r(TOTAL * 1.2)}.`, 'Dividing by 80%.'),
  card('c3', 'How is a quotation built?', 'Estimated material and time, overheads at past rates changed for known shifts, and then the profit wanted.', 'Works overheads 60% of wages last year: charge 60% on the new job.', 'Taking last year’s overhead amount in place of the rate.'),
  card('c4', 'Spoilage caused by the needs of one job', 'The job bears the net cost: the sale money of spoiled units is credited to it, and the good units carry the rest.', '100 started for ₹ 9,900, 10 spoiled and sold at ₹ 9: ₹ 9,810 ÷ 90 = ₹ 109.', 'Dividing by the units started.'),
  card('c4', 'Normal spoilage common to all jobs', 'Charge it to works overheads, so that every job bears a share.', 'About 1% spoiled each month on any job.', 'Charging the job that happened to be on the machine.'),
  card('c4', 'Abnormal spoilage or rework on a job', 'Write the net cost off to the Costing Profit and Loss Account.', 'Pieces cut from the wrong drawing.', 'Passing it on to the customer.'),
  card('c4', 'Spoiled unit and defective unit', 'A spoiled unit cannot be put right and is sold or thrown away. A defective unit can be reworked into a good one.', 'A cracked casting against a badly painted one.', 'Adding rework cost to units that are scrapped.'),
  card('c5', 'Cost of one unit in a batch', 'All the cost of the batch, set-up included, ÷ good units.', 'Batch cost ₹ 94,500, 900 good units: ₹ 105.', 'Dividing by units that were rejected as well.'),
  card('c6', 'Set-up cost against carrying cost', 'Set-up cost depends on the number of batches. Carrying cost depends on the average stock, half a batch.', `Batch of 5,000 caps: 4 set-ups, average stock 2,500.`, 'Taking the full batch as average stock.'),
  card('c7', 'Formula for the economic batch quantity', '√(2 × yearly demand × cost of one set-up ÷ yearly carrying cost of a unit).', `√(2 × ${n(CAPS.demand)} × ${CAPS.setUp} ÷ ${CAPS.carrying}) = ${n(BEST)}.`, 'Using a monthly carrying cost with yearly demand.'),
  card('c7', 'What is lowest at the economic batch?', 'The total of set-up and carrying cost. Neither is lowest by itself; the two are equal there.', `${r(plan(BEST).setUp)} and ${r(plan(BEST).carrying)} at ${n(BEST)} caps.`, 'Saying that both costs are at their lowest.'),
  card('c8', 'What happens when a job is finished?', 'Its cost sheet is closed; Finished Goods is debited and Work in Progress credited with the total.', 'Open sheets at the year end are work in progress.', 'Leaving finished jobs in work in progress.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A firm charges all jobs works overheads at 100% of direct wages. Really the overheads are 50% of wages in the finishing shop and 200% in the machine shop. Which jobs does the firm price too low?',
    hints: ['Where does a job need more overheads than it is charged?'],
    working: 'A job with most of its wages in the machine shop causes overheads near 200% of wages but is charged only 100%.',
    explanation: 'Jobs done mostly in the machine shop. Their overheads are twice what the single rate charges.',
    choices: [
      ['Jobs done mostly in the finishing shop', 'Turned the effect round.', 'These are charged 100% but cause only 50%, so they are priced too high.', 'key'],
      'Jobs done mostly in the machine shop',
      ['Jobs that use both shops equally', 'Took the middle case.', 'Half at 50% and half at 200% makes 125%, a smaller gap than for machine work.'],
      ['Jobs with the most direct material', 'Looked at a cost that the rate does not touch.', 'The rate is based on wages, not on material.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A job costs ₹ 48,000 in all. The customer always asks for a discount of 10% on the quoted price, and the firm allows it. The firm still wants a profit of 20% of the money it receives. What price should it quote?',
    hints: ['Find first what the firm must receive.', 'What share of the quoted price is that?'],
    working: 'To receive: ₹ 48,000 ÷ 80% = ₹ 60,000. Quoted price: ₹ 60,000 ÷ 90% = ₹ 66,667 to the nearest rupee.',
    explanation: '₹ 66,667. After the discount the firm receives ₹ 60,000, and 20% of that is the profit of ₹ 12,000.',
    choices: [
      ['₹ 66,000', 'Added 10% to the price needed.', 'A discount of 10% on ₹ 66,000 leaves only ₹ 59,400.', 'key'],
      ['₹ 60,000', 'Stopped before the discount.', 'The customer will take 10% off this price.'],
      ['₹ 64,000', 'Took the profit on cost.', '₹ 57,600 ÷ 90% gives a profit of 20% of cost, not of the money received.'],
      '₹ 66,667',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In one month a workshop spoils 40 pieces while working on Job 77. Pieces are spoiled at about this rate on every job. What should Job 77 bear?',
    hints: ['Is Job 77 the cause of the loss?'],
    working: 'The spoilage is normal and common to all work, so it goes to works overheads. Job 77 meets it only through its overhead rate.',
    explanation: 'Only the share that comes through the works overhead rate.',
    choices: [
      ['The net cost of the 40 pieces', 'Charged the job that was in hand.', 'The loss could have struck any job, so all jobs share it.', 'key'],
      ['Nothing at all, as spoilage is a loss', 'Treated normal spoilage as abnormal.', 'Normal spoilage is a cost of production.'],
      'Its share through the works overhead rate',
      ['The full cost of the 40 pieces, before any sale value', 'Charged the job and forgot the scrap value.', 'The loss is common to all jobs, and any sale value would lower it.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A firm makes parts in batches of 3,000. In a year, set-up costs come to ₹ 9,000 and carrying costs to ₹ 25,000. What does this tell about the batch size?',
    hints: ['How do the two costs compare at the best size?', 'Which way must the size move to bring them together?'],
    working: 'At the economic batch the two costs are equal. Here carrying cost is higher, so batches are too big. √(9,000 ÷ 25,000) = 0.6, so the best size is 1,800.',
    explanation: 'The batches are too big. Smaller ones raise set-up cost a little and cut carrying cost a lot.',
    choices: [
      ['It is too small', 'Turned the effect round.', 'Smaller batches would lower the carrying cost, which is the high one here.', 'key'],
      'It is too big',
      ['It is the best size, as ₹ 34,000 is the lowest total', 'Assumed the present size is the best.', 'At the best size the two costs would be equal.'],
      ['Nothing can be said without the demand', 'Thought the formula is the only test.', 'Comparing the two yearly costs is enough to see the direction.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A batch of 500 toys cost ₹ 38,000, set-up included. On inspection 25 toys were rejected, as is normal, and thrown away. What does one good toy cost, to the nearest rupee?',
    hints: ['How many toys can be sold?'],
    working: '₹ 38,000 ÷ (500 − 25) = ₹ 38,000 ÷ 475 = ₹ 80.',
    explanation: '₹ 80. The 475 good toys bear the whole cost of the batch.',
    choices: [
      ['₹ 76', 'Divided by all the toys made.', 'The rejected toys bring in nothing, so they cannot carry any cost.', 'key'],
      ['₹ 72', 'Divided by 525.', 'Rejected toys are taken off, not added.'],
      ['₹ 84', 'Added 5% twice.', 'Leaving out the rejected toys once is enough.'],
      '₹ 80',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: forty gate frames and a batch of caps'),
  cardsLevel(T, 2, 'Cards: jobs, batches and prices'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C18.true-job-costing', 'C18.method-for-the-work', 'C18.source-of-a-job-cost', 'C18.set-up-carrying-or-neither', 'C18.tf-jobs-and-batches'],
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 5, 'guided', 'Job costs and prices, step by step', 8, 0.7, {
    templateIds: ['C18.job-cost-by-department', 'C18.works-cost-with-machine-hours', 'C18.price-with-profit-on-price', 'C18.prime-cost-from-price', 'C18.true-finished-jobs-and-reports'],
    handwrittenIds: hwIds(T, 1),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Spoilage and rework', 10, 0.7, {
    templateIds: ['C18.treatment-of-spoilage-and-rework', 'C18.unit-cost-with-normal-spoilage', 'C18.job-cost-with-rework'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Batches and their size', 10, 0.7, {
    templateIds: ['C18.unit-cost-in-a-batch', 'C18.unit-cost-in-a-bigger-batch', 'C18.set-up-cost-of-a-year', 'C18.set-up-and-carrying-cost', 'C18.economic-batch-quantity', 'C18.true-economic-batch'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Specific order costing', definition: 'Collecting cost by order: job, batch and contract costing.' },
  { term: 'Job costing', definition: 'Costing each order by itself when every order is made to a customer’s wish.' },
  { term: 'Job cost sheet', definition: 'The record on which all the costs of one job are collected.' },
  { term: 'Job time ticket', definition: 'A record of when a worker started and finished work on a job.' },
  { term: 'Material transfer note', definition: 'A record of material moved from one job to another.' },
  { term: 'Shop credit slip', definition: 'A record of material returned from a job to the store.' },
  { term: 'Quotation', definition: 'The price offered to a customer before the work begins.' },
  { term: 'Rework', definition: 'Extra work that brings a defective unit up to the standard.' },
  { term: 'Batch costing', definition: 'Costing a lot of equal items together and dividing the cost among the good ones.' },
  { term: 'Set-up cost', definition: 'The cost of making a machine ready for a batch, the same whatever the size of the batch.' },
  { term: 'Carrying cost', definition: 'The cost of holding stock: interest, space, insurance and decay.' },
  { term: 'Economic batch quantity', definition: 'The batch size at which set-up and carrying cost together are lowest.' },
  { term: 'Completion report', definition: 'The note that a job is finished, after which its cost sheet is closed.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M5',
    unitTitle: 'Methods of costing',
    title: 'Job and batch costing',
    summary:
      'Costing work done to order: the job cost sheet and the records behind it; overhead rates by department; estimates, quotations and the two ways of adding profit; spoilage and rework on jobs; the cost of a batch; set-up and carrying cost; the economic batch quantity; and work in progress, finished jobs and reports.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
