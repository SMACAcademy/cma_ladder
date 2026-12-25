/**
 * K09 Relevant costs: the topic pack. Tests for a cost that counts, stock and labour with other uses, machines and
 * costs that come in steps, benefits given up, an estimate put right, and the point at which the answer turns.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K09';

const concepts: Concept[] = [
  { id: 'c1', title: 'Three tests for a relevant cost', oneLiner: 'It lies ahead, it differs between the choices, and it changes the money of the firm.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Costs to leave out', oneLiner: 'Sunk, committed, unavoidable and absorbed costs are the same whatever is chosen.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Material in stock', oneLiner: 'Ask what would happen to the stock without the job. That gives the figure.', links: ['c6', 'c7'] },
  { id: 'c4', title: 'Labour: idle, extra or moved', oneLiner: 'Idle hours are free, extra hours cost their pay, and moved hours cost what they would earn.', links: ['c6', 'c7'] },
  { id: 'c5', title: 'Machines and costs in steps', oneLiner: 'Count the fall in sale value, the extra running cost and each whole step that the job brings.', links: ['c2', 'c7'] },
  { id: 'c6', title: 'The best use given up', oneLiner: 'An opportunity cost is the gain from the best other use, and from that one alone.', links: ['c3', 'c4'] },
  { id: 'c7', title: 'Putting an estimate right', oneLiner: 'Go through the sheet line by line and replace each figure by what the job changes.', links: ['c5', 'c8'] },
  { id: 'c8', title: 'Where the answer turns', oneLiner: 'Find how far the least certain figure may move before the advice is reversed.', links: ['c6', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Umiam Boats: the accountant's estimate for a ferry, and the relevant cost of each line. */
export const LINES = [
  ['Teak, 300 planks', 300 * 210, 300 * 240, 'In regular use, and now ₹ 240 a plank'],
  ['Steel plate, 500 kg', 500 * 90, Math.max(500 * 50, 34_000 - 4000), 'Would save ₹ 30,000 on another order'],
  ['Carpenters, 400 hours', 400 * 150, 300 * 260, '100 hours are idle. 300 leave canoe work'],
  ['Casual workers', 40_000, 40_000, 'Paid only for this job'],
  ['Crane', 25_000, 8000 + 5800, 'Fall in sale value, and fuel'],
  ['Supervision', 30_000, 36_000, 'One more supervisor is needed'],
  ['Overhead, 50% of wages', 50_000, 12_000, 'Only the power is extra'],
  ['Design', 15_000, 0, 'Paid last month'],
] as const;
export const ESTIMATE = LINES.reduce((s, l) => s + l[1], 0);
export const RELEVANT = LINES.reduce((s, l) => s + l[2], 0);
export const PRICE = 300_000;
export const GAIN = PRICE - RELEVANT;
/** Hours of canoe work that would eat up the gain. */
export const HOURS_TO_TURN = GAIN / 260;
/** With 160 idle hours in place of 100. */
export const GAIN_MORE_IDLE = GAIN + 60 * 260;
/** With an offer of ₹ 25,000 for the slipway. */
export const WITH_SLIPWAY = GAIN - 25_000;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The canoe trade slows down, and the carpenters of Umiam Boats now have 160 idle hours in place of 100. Nothing else changes. By how much does the ferry now raise profit?',
    hints: ['How many hours still have to leave canoe work?'],
    working: 'Hours moved: 400 − 160 = 240, in place of 300. The cost falls by 60 × ₹ 260 = ₹ 15,600. New gain: ₹ 18,200 + ₹ 15,600 = ₹ 33,800.',
    explanation: 'By ₹ 33,800. Sixty more hours come from idle time, so the canoe work they would have taken is not lost.',
    choices: [
      ['₹ 27,200', 'Valued the 60 hours at the wage of ₹ 150.', 'The wage is paid either way. What is kept is the ₹ 260 that an hour of canoe work earns.', 'key'],
      '₹ 33,800',
      ['₹ 24,800', 'Valued the 60 hours at ₹ 110, the earnings after pay.', 'The pay goes on, so the whole ₹ 260 is saved.'],
      ['₹ 18,200', 'Took idle hours to change nothing.', 'Each idle hour spares an hour of canoe work.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Go back to the first figures, with a gain of ₹ 18,200. A film company now offers ₹ 25,000 to use the slipway in the same weeks. The ferry needs the slipway too, and the estimate says nothing about it. What should Umiam Boats do?',
    hints: ['What does the ferry now take away that it did not take away before?'],
    working: 'The ferry now costs the firm the ₹ 25,000 as well: ₹ 18,200 − ₹ 25,000 = −₹ 6,800.',
    explanation: 'Refuse the ferry, and be ₹ 6,800 better off. No bill comes for the slipway, but its use now has a cost.',
    choices: [
      ['Build the ferry, for a gain of ₹ 18,200', 'Left out the slipway because no bill comes for it.', 'The film money is lost if the ferry is built.', 'key'],
      ['Build the ferry, for a gain of ₹ 43,200', 'Added the film money to the gain.', 'The slipway cannot serve both, so only one of the sums can be had.'],
      'Refuse the ferry, and be ₹ 6,800 better off',
      ['Refuse the ferry, and be ₹ 25,000 better off', 'Compared the film money with nothing.', 'The gain on the ferry is lost, so the difference is smaller.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A cost sheet answers one question. A decision asks another.**',
      'The cost sheet asks: what does this job bear? A decision asks: what will be different for the firm if we say yes?',
      '',
      'You met the idea in “Cost terms, classification and the full cost sheet” and in the topics on short-term choices. Here the resources have several uses, and the estimate you are given is wrong. Put each line through three tests:',
      '- Does it lie **ahead**? What is spent is spent.',
      '- Does it **differ** between the choices? Rent that must be paid either way does not.',
      '- Does it change the firm’s **money**? Depreciation in the books does not. Money that a choice makes you lose does.',
      '',
      'The same tests hold for income. A fixed cost can pass them, and a variable or direct cost can fail them.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Names that a question may use',
      head: ['Name', 'Meaning', 'Counts?'],
      rows: [
        ['Differential cost', 'The gap in total cost between two choices', 'Yes'],
        ['Incremental or marginal cost', 'What more output adds', 'Yes'],
        ['Avoidable cost', 'Ends if an activity is given up', 'Yes'],
        ['Out-of-pocket cost', 'Cash to be paid because of the choice', 'Yes'],
        ['Replacement cost', 'Today’s price of the same thing', 'If it must be bought again'],
        ['Opportunity cost', 'Gain of the best other use', 'Yes'],
        ['Imputed cost', 'A cost that nobody bills, such as interest on own money', 'Yes, if the money has another use'],
        ['Sunk cost', 'Paid already', 'No'],
        ['Committed cost', 'Still to be paid, but the firm is bound', 'No'],
        ['Unavoidable cost', 'Goes on whatever is chosen', 'No'],
        ['Absorbed cost', 'A share of general cost, charged by a rate', 'No, but look for a part that the job adds'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Which figure to use',
      head: ['Resource', 'Without the job', 'Relevant cost'],
      rows: [
        ['Stock in regular use', 'It would serve other orders', 'Today’s buying price'],
        ['Stock with no use', 'It would be sold', 'Sale value, less the cost of selling'],
        ['Stock that can replace another', 'It would save a purchase', 'That saving, if it beats the sale value'],
        ['Stock that must be removed', 'The firm would pay for removal', 'A credit to the job'],
        ['Idle permanent workers', 'They would be paid for nothing', 'Nil'],
        ['Casual workers, overtime', 'They would not be paid', 'Their pay'],
        ['Busy permanent workers', 'They would earn money elsewhere', 'Those earnings before pay, or the cost of substitutes'],
        ['Machine', 'It would keep its value', 'Fall in sale value, and extra running cost'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: Umiam Boats is asked for a ferry',
    md: [
      `A temple trust offers ${r(PRICE)} for a small ferry. The accountant’s estimate comes to ${r(ESTIMATE)}, so the advice is to refuse. The estimate follows the cost sheet. Look at what the ferry would really change.`,
      '',
      '- The steel was left over from an old order. It could be sold for ₹ 25,000. It could also replace plate worth ₹ 34,000 on another order, after cutting for ₹ 4,000. The second use is better, so the ferry gives up **₹ 30,000**.',
      '- An hour of canoe work earns ₹ 260 before pay. The carpenters are paid in any case, so 300 hours moved cost 300 × ₹ 260 = **₹ 78,000**.',
      '- The crane would lose ₹ 8,000 of sale value and burn ₹ 5,800 of fuel. The ₹ 25,000 in the estimate is depreciation.',
      '',
      `The relevant cost is ${r(RELEVANT)}. The ferry **adds ${r(GAIN)}** to profit. The estimate showed a loss of ${r(ESTIMATE - PRICE)}.`,
      '',
      'Notice that some lines go **up**. Teak, carpenters and supervision cost more than the estimate says. Relevant cost is not a way to make a job look cheap.',
    ].join('\n'),
    table: {
      caption: 'The ferry, line by line (₹)',
      head: ['Line', 'Estimate', 'Relevant', 'Reason'],
      rows: [...LINES.map((l) => [l[0], n(l[1]), l[2] === 0 ? 'Nil' : n(l[2]), l[3]]), ['**Total**', `**${n(ESTIMATE)}**`, `**${n(RELEVANT)}**`, 'The price offered is ₹ 3,00,000']],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Where does the answer turn?',
    steps: [
      { title: 'Pick the least certain figure', md: 'For the ferry it is the 400 hours. Nobody at Umiam Boats has built one before.' },
      { title: 'Find what the gain can bear', md: `Each further hour leaves canoe work and costs ₹ 260. The gain bears ${r(GAIN)} ÷ ₹ 260 = **${HOURS_TO_TURN} hours**.` },
      { title: 'Judge it', md: 'That is 470 hours in place of 400, or 17.5% more. For a first boat of its kind, such a slip is quite likely.' },
      { title: 'Turn it into advice', md: 'Take the ferry, but agree on a price for changes and extra hours, or ask for a little more than ₹ 3,00,000. A report that gives only “+ ₹ 18,200” hides the risk.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do managers hold on to money already spent?**',
      'To stop a project is to admit a mistake, so people go on with it to prove that they were right. The cost sheet helps them, because it still shows the old spending.',
      'Ask instead: if we had this half-built thing for nothing, would we pay what it takes to finish it? The past drops out of that question.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not use relevant cost for every price?**',
      'It tells you the lowest price that does no harm **this time**, with the idle hours and old stock of today. If every job were priced so, nobody would pay the rent, the salaries or the next crane.',
      'So use it for one-time choices. Over the years, prices must cover all costs. Then add what the figures miss: the buyer’s credit, the effect on other customers, and whether the job will come again.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Three tests for a relevant cost', 'It lies ahead, it differs between the choices, and it changes the firm’s money.', 'Hire of a crane for one job passes all three.', 'Counting every cost that is still to be paid.'),
  card('c1', 'Differential cost and avoidable cost', 'Differential: the gap in total cost between two choices. Avoidable: a cost that ends when an activity is given up.', 'Own vans ₹ 12 lakh, carrier ₹ 9 lakh: the differential cost is ₹ 3 lakh.', 'Working from cost per unit when the totals behave differently.'),
  card('c1', 'Out-of-pocket cost', 'A cost that calls for cash now or soon because of the choice.', 'Casual wages and power for a job.', 'Taking it for a benefit given up.'),
  card('c2', 'Sunk cost and committed cost', 'Sunk: paid already. Committed: still to be paid, but the firm is bound. Neither changes with the choice.', 'A design paid for. A lease with eight months to run.', 'Counting a committed cost because it has not been paid yet.'),
  card('c2', 'Absorbed overhead in a decision', 'Leave out the share charged by a rate. Put in only what the job adds.', 'Rate ₹ 60 an hour, of which ₹ 15 is power: count ₹ 15.', 'Leaving out all of it, or none of it.'),
  card('c3', 'Stock in regular use', 'Charge it at today’s buying price, as it must be bought again.', 'Bought at ₹ 210, now ₹ 240: charge ₹ 240.', 'Charging the price paid or the sale value.'),
  card('c3', 'Stock with no regular use', 'Charge the better of its sale value and what it would save elsewhere, both after costs.', 'Sale ₹ 25,000, saving ₹ 34,000 − ₹ 4,000: charge ₹ 30,000.', 'Adding the two uses together.'),
  card('c3', 'Stock that costs money to remove', 'If the job uses it up, the removal cost is saved and the job gets a credit.', 'Waste acid that would cost ₹ 14,000 to remove.', 'Entering it at nil.'),
  card('c4', 'Permanent workers moved from other work', 'Hours moved × what an hour of that work earns before their pay. The pay itself goes on and is not added.', '300 hours × ₹ 260 = ₹ 78,000.', 'Using the earnings after pay, or adding the pay on top.'),
  card('c4', 'Labour figures that add pay to lost contribution', 'If the contribution is given after wages, add the wage of the hours. If it is given before wages, do not.', '₹ 110 after a wage of ₹ 150 is the same as ₹ 260 before it.', 'Counting the wage twice, or not at all.'),
  card('c5', 'Machine used on a job', 'Fall in sale value + extra running cost + any hire income lost.', '₹ 8,000 + ₹ 5,800 = ₹ 13,800.', 'Charging depreciation from the books.'),
  card('c5', 'Cost that comes in steps', 'Work out the steps needed with the job, less the steps there now. Charge whole steps.', '59 + 21 workers at 20 each need 4 supervisors. Three are there: charge 1.', 'Charging a part of a step, or forgetting room in the present one.'),
  card('c6', 'Opportunity cost with several other uses', 'The net gain of the best other use, and of that one alone.', 'Rent ₹ 12,000 or storage saved ₹ 15,000: take ₹ 15,000.', 'Adding all the uses, or taking the shortage of the product that is chosen.'),
  card('c6', 'Imputed cost', 'A cost that nobody bills, such as interest on own money. Count it if the money could earn elsewhere.', '₹ 5,00,000 of own money at 10% costs ₹ 50,000 a year.', 'Leaving it out because nothing is paid.'),
  card('c7', 'Lowest price for a one-time job', 'The sum of its relevant costs. At that price the firm is neither better nor worse off.', 'Ferry: ₹ 2,81,800.', 'Taking it as a fair price for regular work.'),
  card('c8', 'The turning point', 'Gain ÷ cost of one more unit of the doubtful item.', '₹ 18,200 ÷ ₹ 260 = 70 hours.', 'Giving the gain without saying what could wipe it out.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A firm must choose between two sites for a fair stall. The stall itself has to be hired at ₹ 40,000 for either site. Site P costs ₹ 25,000 in rent, and site Q costs ₹ 32,000. Which costs matter to the choice?',
    hints: ['Which figure is the same at both sites?'],
    working: 'The hire of the stall is ₹ 40,000 in both cases. The rents differ by ₹ 7,000.',
    explanation: 'Only the two rents. The hire of the stall lies ahead, but it is the same at both sites.',
    choices: [
      ['The hire and the two rents', 'Counted every cost still to be paid.', 'A cost that is the same at both sites cannot help to choose between them.', 'key'],
      ['The hire of the stall alone', 'Picked the largest sum.', 'Size does not matter. A cost must differ between the choices.'],
      'The rents of the two sites alone',
      ['None of them, as all are fixed', 'Left out all fixed costs.', 'The rents are fixed sums, but they differ between the sites.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A job needs 100 kg of a dye. The firm has 100 kg that it bought at ₹ 300 a kg for a cancelled order. A dealer offers ₹ 120 a kg. Another department could use it in place of 80 kg of a dye that costs ₹ 200 a kg. New dye of this kind costs ₹ 340 a kg. What is the relevant cost of the dye?',
    hints: ['What is the best thing to do with the dye if the job is refused?'],
    working: 'Sale: 100 × ₹ 120 = ₹ 12,000. Saving: 80 × ₹ 200 = ₹ 16,000.',
    explanation: '₹ 16,000. Without the job, the other department would use the dye and save that sum.',
    choices: [
      ['₹ 12,000', 'Took the sale value without looking at the other use.', 'The other department would save ₹ 16,000, which is more.', 'key'],
      '₹ 16,000',
      ['₹ 28,000', 'Added the two uses.', 'The dye can be sold or used, but not both.'],
      ['₹ 34,000', 'Took the price of new dye.', 'The firm would not buy this dye again.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A clinic has 4 nurses. Each can care for 10 patients, and 36 patients are there now. A company wants to send 12 more patients for a month. A nurse is paid ₹ 28,000 a month and is engaged for whole months. What does the company’s offer add to the pay of nurses?',
    hints: ['How many patients will there be in all? How many nurses do they need?'],
    working: '36 + 12 = 48 patients need 5 nurses. The clinic has 4, so it engages 1.',
    explanation: '₹ 28,000. Four of the new patients fit into the present step, and the other eight need one more nurse.',
    choices: [
      ['₹ 56,000', 'Found nurses for 12 patients and forgot the four free places.', 'Four nurses can care for 40 patients, and only 36 are there.', 'key'],
      ['₹ 33,600', 'Charged 12 ÷ 10 of a nurse.', 'Pay comes in whole steps.'],
      ['₹ 22,400', 'Charged 8 ÷ 10 of a nurse.', 'The clinic must engage a whole nurse for the month.'],
      '₹ 28,000',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A firm has signed for a machine that costs ₹ 6,00,000, payable next month. The order cannot be cancelled. Before delivery, a newer model appears. The first machine could be sold on delivery for ₹ 4,20,000. In deciding whether to buy the newer model, how should the ₹ 6,00,000 be treated?',
    hints: ['Can any choice made today change this payment?'],
    working: 'The payment is due whether or not the newer model is bought. The sale value of the first machine does depend on the choice.',
    explanation: 'Leave it out, but count the ₹ 4,20,000. The payment is a committed cost, and the sale value is not.',
    choices: [
      ['Count it, as it has not been paid yet', 'Took every future payment for a relevant cost.', 'It is due under both choices.', 'key'],
      'Leave it out, but count the ₹ 4,20,000',
      ['Count the loss of ₹ 1,80,000 as a cost of the newer model', 'Charged the new choice with an old mistake.', 'What matters is the ₹ 4,20,000 that comes in if the first machine is sold.'],
      ['Leave out both sums, as the contract is signed', 'Left out the sale value as well.', 'The firm can still choose to sell the machine.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'An estimate for a job shows: material ₹ 50,000, wages ₹ 30,000 and overhead at 100% of wages, ₹ 30,000. The material is in regular use and now costs 20% more than the ₹ 50,000 paid. The workers are permanent, and half of their hours would be idle. In the other half they would earn ₹ 24,000 before pay on other work. One-fifth of the overhead is power that the job adds. What is the relevant cost of the job?',
    hints: ['Take the three lines one by one.'],
    working: 'Material: ₹ 50,000 × 1.2 = ₹ 60,000. Labour: ₹ 24,000. Overhead: ₹ 30,000 ÷ 5 = ₹ 6,000. In all ₹ 90,000.',
    explanation: '₹ 90,000. The material goes up, and wages and overhead are replaced by what the job really changes.',
    choices: [
      ['₹ 1,05,000', 'Added half of the wages to the earnings lost.', 'The earnings are before pay, so the pay of those hours is in them already.', 'key'],
      ['₹ 80,000', 'Left the material at the price paid.', 'It must be bought again at the higher price.'],
      '₹ 90,000',
      ['₹ 1,20,000', 'Raised the material and left the other lines as they were.', 'Pay and most of the overhead do not change with the job.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what will be different if we say yes?'),
  cardsLevel(T, 2, 'Cards: figures that count'),
  questionLevel(T, 3, 'recognition', 'Which figure, and why', 10, 0.8, {
    templateIds: ['K09.why-the-cost-counts-or-not', 'K09.figure-for-the-stock', 'K09.figure-for-the-workers', 'K09.true-relevant-cost', 'K09.tf-relevant-cost'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Stock and labour with other uses', 8, 0.7, {
    templateIds: ['K09.stock-with-no-other-use', 'K09.stock-that-replaces-another', 'K09.hours-taken-from-other-work', 'K09.best-use-of-old-stock'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Machines, steps and choices given up', 10, 0.7, {
    templateIds: ['K09.machine-used-on-a-job', 'K09.steps-an-order-adds', 'K09.given-up-by-the-choice', 'K09.true-opportunity-and-steps'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 7, 'medium', 'Estimates to put right', 10, 0.7, {
    templateIds: ['K09.correct-the-estimate', 'K09.hours-before-the-gain-is-gone', 'K09.what-the-job-really-adds', 'K09.gain-on-a-contract'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Relevant cost', definition: 'A future cost that differs between the choices and changes the firm’s money.' },
  { term: 'Differential cost', definition: 'The difference in total cost between two choices.' },
  { term: 'Incremental cost', definition: 'What a further lot of output or a further activity adds to total cost.' },
  { term: 'Avoidable cost', definition: 'A cost that ends if an activity is given up.' },
  { term: 'Out-of-pocket cost', definition: 'A cost that needs cash now or soon because of the choice.' },
  { term: 'Opportunity cost', definition: 'The net gain of the best other use that a choice gives up.' },
  { term: 'Imputed cost', definition: 'A cost that is counted although nobody bills it, such as interest on own money.' },
  { term: 'Replacement cost', definition: 'What it costs today to buy the same thing again.' },
  { term: 'Realisable value', definition: 'What a thing would bring if sold now, less the cost of selling it.' },
  { term: 'Sunk cost', definition: 'A cost already paid, which no choice can change.' },
  { term: 'Committed cost', definition: 'A cost still to be paid that the firm is already bound to pay.' },
  { term: 'Unavoidable cost', definition: 'A cost that goes on whichever choice is made.' },
  { term: 'Absorbed cost', definition: 'A share of general overhead charged to a job by a rate.' },
  { term: 'Stepped cost', definition: 'A cost that stays level for a range of output and then jumps by a whole step.' },
  { term: 'Turning point', definition: 'The value of an uncertain figure at which the best choice changes.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Relevant costs',
    summary:
      'Which costs count in a decision and which do not, the right figure for stock and labour that have other uses, machines and costs that come in steps, the best use given up, how to put a wrong estimate right, and how far a figure may move before the advice turns.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
