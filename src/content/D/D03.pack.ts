/**
 * D03 Data processing and organisation: the topic pack, a theory topic with some figures. Ways of processing, its
 * functions, the classification of data for safety, organising data, uses in finance, and ten distributions.
 */
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'D03';

const concepts: Concept[] = [
  { id: 'c1', title: 'Ways of processing data', oneLiner: 'By hand, by simple machines, by computer in batches, or by computer at once.', links: ['c2'] },
  { id: 'c2', title: 'What processing does', oneLiner: 'Validate, sort, classify, aggregate, summarise, analyse, report.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Classifying data for safety', oneLiner: 'By content, by context or by user, so that each level gets the right lock.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Organising data', oneLiner: 'An order that makes data easy to find, and a pattern that shows how values spread.', links: ['c2', 'c6'] },
  { id: 'c5', title: 'Uses in finance', oneLiner: 'Risk, fraud, segments, personal service, trading by program, and estimates.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Distributions of counts', oneLiner: 'Binomial, Poisson, hypergeometric and geometric: the question decides.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Distributions of measures', oneLiner: 'Normal, lognormal, exponential, and t, chi-square and F for tests.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Five loans to people who do not know one another, each failing with a chance of 0.1. */
export const LOANS = { n: 5, p: 0.1 };
export const none = (1 - LOANS.p) ** LOANS.n;
export const one = LOANS.n * LOANS.p * (1 - LOANS.p) ** (LOANS.n - 1);
export const twoOrMore = 1 - none - one;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A head office receives sales files from 20 branches, puts them together in one file, and then prepares five lines for the board. Which two functions are these, in this order?',
    hints: ['One step joins, and the other shortens.'],
    working: 'Bringing 20 files together is aggregation. Reducing the whole to five lines is summarisation.',
    explanation: 'Joining the files is aggregation, and shortening them to five lines is summarisation.',
    choices: [
      ['Summarisation, then aggregation', 'Exchanged the two.', 'The files are joined first and shortened afterwards.', 'key'],
      'Aggregation, then summarisation',
      ['Sorting, then validation', 'Named two other functions.', 'Nothing is put in order, and nothing is checked.'],
      ['Validation, then classification', 'Named two other functions.', 'Nothing is checked, and no groups are formed.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'An auditor draws 4 bills from a small file of 12, of which 3 are wrong, and does not put them back. Which distribution gives the chance that exactly 1 of the 4 is wrong?',
    hints: ['Is the chance the same at every draw?'],
    working: 'After a wrong bill has been drawn, 2 wrong ones remain among 11. The chance has changed from 3/12 to 2/11.',
    explanation: 'The chance changes with every draw, so the hypergeometric distribution fits.',
    choices: [
      ['Binomial', 'Took the chance as the same at every draw.', 'That holds only if each bill is put back, or nearly so if the file is very large.', 'key'],
      ['Geometric', 'Took it for a wait.', 'The number of draws is fixed at 4. Nobody waits for the first wrong bill.'],
      ['Poisson', 'Took it for events over time.', 'Here a fixed number of bills is drawn from a small file.'],
      'Hypergeometric',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From raw data to use**',
      '**Data processing** takes in data, works on them and gives out a result that people can use. It was done by hand for ages. **Mechanical** help came next: in 1890 a census was counted by machines that sensed holes in cards. **Electronic** processing by computer followed. It works in one of two ways:',
      '- In **batches**: entries wait and are worked through together at a set time. This suits a monthly payroll.',
      '- In **real time**: each entry is dealt with at once. This suits a cash machine or the booking of seats, where an old figure would do harm.',
      '',
      '**What processing does**',
      '- **Validation** makes sure that data are correct before they are used.',
      '- **Sorting** puts them in an order. The values stay the same.',
      '- **Classification** puts items of the same kind into groups.',
      '- **Aggregation** brings data from several places together.',
      '- **Summarisation** reduces many entries to a few figures.',
      '- **Analysis** looks for patterns and causes.',
      '- **Reporting** sets the result before those who need it.',
      '',
      'The order depends on the task. One rule comes from the sense: check the data before you add them up.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Classifying data for safety**',
      'Not all data need the strongest lock. A firm finds out what data it holds, where they lie and which laws apply. It then writes a policy with a few levels, puts the data under them, protects each level, and checks from time to time whether this still fits. Common levels are **low risk** (public), **moderate risk** (for use inside) and **high risk** (confidential: a leak would do grave harm). A file can be classified',
      '- by **content**: a program reads it, for example to find card numbers,',
      '- by **context**: where, when or by which program it was made,',
      '- by **user**: a person who knows the file marks it.',
      '',
      '**What finance does with processed data**',
      'It measures risk (**risk analytics**), catches fraud and odd entries (**anomaly detection**), divides customers into **segments**, fits a service to one person, estimates future figures (**predictive analytics**), acts while a payment is still under way (**real-time analytics**), and trades by program (**algorithmic trading**). A trading program follows its rule fast, also when the rule is wrong. So it can lose money fast as well.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Which distribution? Ask what is counted or measured',
      head: ['Distribution', 'Fits when', 'Example'],
      rows: [
        ['Binomial', 'Fixed number of independent trials, same chance each time', 'Defaults among 5 unrelated loans'],
        ['Hypergeometric', 'Sample from a small group, nothing put back', 'Wrong bills among 4 drawn from 12'],
        ['Geometric', 'Trials until the first success', 'Calls until the first sale'],
        ['Poisson', 'Independent events over time or space, steady average rate', 'Calls in an hour'],
        ['Exponential', 'Wait until the next such event', 'Minutes until the next call'],
        ['Normal', 'Symmetrical bell around the mean', 'Weights of filled packs'],
        ['Lognormal', 'Above zero, long tail to the right, normal logarithms', 'Share prices in many models'],
        ['Student’s t', 'Mean of a small sample, spread only estimated', 'Mean of 9 bills'],
        ['Chi-square', 'Counts observed against counts expected; never below zero', 'Is a die fair?'],
        ['F', 'Ratio of two variances', 'Analysis of variance'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: five loans',
    md: [
      'A lender has five loans to people who do not know one another. Each fails with a chance of 0.1. What is the chance that two or more fail?',
      '',
      'The number of loans is fixed, the chance is the same, and one loan does not affect another. So the **binomial** fits: P(x) = nCx × p^x × (1 − p)^(n − x).',
      '',
      `**None fails:** 0.9^5 = ${toDecimals(none, 4)}. **Exactly one fails:** 5 × 0.1 × 0.9^4 = ${toDecimals(one, 4)}. The 5 stands for the five loans that may be the one.`,
      '',
      `**Two or more:** 1 − ${toDecimals(none, 4)} − ${toDecimals(one, 4)} = **${toDecimals(twoOrMore, 4)}**, or about 8%.`,
      '',
      'If all five borrowers worked in one factory, they might fail together. Then the trials are not independent, and the true chance of several failures is higher.',
    ].join('\n'),
    table: {
      caption: 'Other chances with the same care',
      head: ['Question', 'Working', 'Result'],
      rows: [
        ['Calls succeed with a chance of 0.2. First sale at call 3?', '0.8 × 0.8 × 0.2', toDecimals(0.8 * 0.8 * 0.2, 3)],
        ['2 calls an hour on average, e^(−2) = 0.1353. No call in an hour?', 'e^(−2)', '0.135'],
        ['2 wrong bills in 10. None among 3 drawn, none put back?', '8/10 × 7/9 × 6/8', toDecimals((8 * 7 * 6) / 720, 3)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Organising data**',
      'Raw data are hard to read. Organising puts them into an order in which facts can be found and compared: by classes, in a frequency table, or in a chart.',
      '',
      '**Reading a distribution**',
      'A **distribution** shows how often each value comes up: where the centre lies, how far the values spread, and whether one side has a long tail. A count is **discrete**, since it takes whole values only. A time or a weight is **continuous**.',
      '',
      '- **Binomial**: mean np, variance np(1 − p). For 100 loans at 10%, the mean is 10 and the standard deviation √9 = 3.',
      '- **Poisson**: the mean and the variance are equal.',
      '- **Normal**: about 68% of the values lie within one standard deviation of the mean, about 95% within two and 99.7% within three. Work out z = (value − mean) ÷ standard deviation, and read the area from a table.',
      '- **Long tail to the right**, as with incomes: the mean usually lies above the median.',
      '',
      'Compare the data with the distribution before you rely on it. Returns on shares often have more extreme values than the normal bell allows.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does putting back matter?**',
      'Draw a card and put it back, and the pack is the same as before. The next chance is the same, which is what the binomial needs. Keep the card, and the pack has changed, so the hypergeometric is needed.',
      '',
      'With a very large file the difference hardly matters. Take 1 bill out of 50,000, and the chance for the next is almost the same. That is why auditors often use the binomial, or the Poisson, for large files.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Data processing', 'Taking in data, working on them and giving out a result that people can use.', 'Hours and rates go in, pay slips come out.', 'Taking storage alone for processing.'),
  card('c1', 'Batch or real time?', 'Batch: entries wait and are worked through together. Real time: each is dealt with at once.', 'Payroll in a batch; cash machine in real time.', 'Paying for real time where a day’s wait does no harm.'),
  card('c2', 'Validation', 'Making sure that data are correct and fit for use, before they are used.', 'A bill dated 31 June is refused.', 'Leaving the check until the report has gone out.'),
  card('c2', 'Aggregation or summarisation?', 'Aggregation brings data from several places together. Summarisation reduces many entries to a few figures.', 'Join 20 branch files; then give one total.', 'Using the two words for the same thing.'),
  card('c2', 'Sorting or classification?', 'Sorting puts items in order. Classification puts them into groups.', 'Bills by due date; bills by kind of expense.', 'Thinking that sorting changes the values.'),
  card('c3', 'Three bases of classification', 'Content: what is in the file. Context: where, when or how it was made. User: a person marks it.', 'Card numbers found; payroll folder; author’s mark.', 'Calling a rule about the folder “by content”.'),
  card('c3', 'Levels of risk', 'Low: open to the public. Moderate: for use inside. High: a leak would do grave harm.', 'Price list; office phone list; customers’ PINs.', 'So many levels that nobody can tell them apart.'),
  card('c3', 'Can the class of data change?', 'Yes. It is reviewed from time to time.', 'Results are secret until announced.', 'Locking for ever what is long public.'),
  card('c3', 'Steps in classifying data', 'Find out what is held, where, and under which laws; write a policy with levels; put the data under them; protect each level; review.', 'A bank lists its files before it writes a rule.', 'Writing rules for data that nobody has listed.'),
  card('c4', 'Ways to organise data', 'By classes, in a frequency table, or in a chart.', 'Bills by kind of expense; a table of ages; a histogram.', 'Expecting new facts from it. It only makes facts easy to see.'),
  card('c4', 'Distribution', 'The pattern that shows how often each value, or group of values, comes up.', 'Most incomes modest, a few very high.', 'Looking at the mean alone.'),
  card('c4', 'Discrete or continuous?', 'A count takes whole values: discrete. A time or a weight can take any value in a range: continuous.', '3 defaults; a wait of 3.62 minutes.', 'Using the normal for a count without a thought.'),
  card('c5', 'Segmentation or personal service?', 'Segmentation forms groups that behave alike. A personal service fits one customer.', 'Five types of savers; a message to Meena.', 'Calling every message to customers personal.'),
  card('c5', 'Algorithmic trading', 'A program places buy and sell orders by fixed rules.', 'Buy when the price passes its 50-day average.', 'Thinking that it cannot lose money.'),
  card('c6', 'Binomial distribution', 'Successes in n independent trials with the same chance p. P(x) = nCx × p^x × (1 − p)^(n − x).', 'Mean np, variance np(1 − p).', 'Leaving out the number of ways, nCx.'),
  card('c6', 'Poisson distribution', 'Independent events over time or space at a steady average rate m. P(x) = e^(−m) × m^x ÷ x!', 'Calls in an hour.', 'Thinking that the events come at equal intervals.'),
  card('c6', 'Hypergeometric or binomial?', 'Nothing put back into a small group: hypergeometric. Same chance each time: binomial.', '4 bills drawn from 12; 5 unrelated loans.', 'Using the binomial for a small file.'),
  card('c6', 'Geometric distribution', 'Trials needed until the first success. P(first at k) = (1 − p)^(k − 1) × p.', 'First sale at call 3: 0.8 × 0.8 × 0.2.', 'Multiplying by k: the place is fixed.'),
  card('c7', 'Normal distribution: three shares', 'Within 1, 2 and 3 standard deviations of the mean: about 68%, 95% and 99.7%.', 'z = (value − mean) ÷ standard deviation.', 'Forgetting that the area runs to both sides.'),
  card('c7', 'Lognormal distribution', 'A variable above zero whose logarithm is normal. It has a long tail to the right.', 'Share prices in many models.', 'Using the normal for a price that cannot fall below zero.'),
  card('c7', 't, chi-square and F', 't: mean of a small sample. Chi-square: counts observed against expected. F: ratio of two variances.', 'Nine bills; a fair die; analysis of variance.', 'Drawing the chi-square as a symmetrical bell.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'For which of these tasks is real-time processing really needed?',
    hints: ['Where would a figure from last night do harm?'],
    working: 'If the hotel showed last night’s rooms, one room could be sold twice. The other three can wait for a run at a set time.',
    explanation: 'It is needed for the sale of hotel rooms, since an old figure could sell one room twice.',
    choices: [
      'Selling the last rooms of a hotel on three websites',
      ['Printing yearly tax statements for all employees', 'Chose a task done once a year.', 'It can be done in one run after the year has ended.', 'key'],
      ['Working out depreciation for the month', 'Chose a task at the end of the month.', 'Nobody needs the figure by the minute.'],
      ['Sending monthly statements to credit customers', 'Chose a monthly task.', 'The statements can be prepared together.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A design firm marks as secret every file that is saved in the folder “New models”. One day a price list for customers is saved there by mistake and gets locked. Which basis of classification is used, and what is its weak side?',
    hints: ['Did anybody, or any program, read the file?'],
    working: 'The place of the file decides, so the basis is context. As nobody reads the file, one that lies in the wrong place gets the wrong level.',
    explanation: 'It is classification by context, and it goes wrong when a file lies in the wrong place.',
    choices: [
      ['Content: a program may misread the words of a file', 'Thought that the file was read.', 'Only its place was looked at.', 'key'],
      ['User: staff may choose the wrong level', 'Thought that a person marked the file.', 'The rule for the folder did it, without anybody’s judgement.'],
      'Context: a file in the wrong place gets the wrong level',
      ['Context: each file has to be read, which takes long', 'Named the right basis with the wrong weakness.', 'By context, no file needs to be read. That is why it is quick.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A dealer has 6 cars, and the chance of selling any one car in a week is 0.3. A nephew works out the chance of selling all 6 as 6 × 0.3 = 1.8. What is wrong, if sales do not affect one another?',
    hints: ['Can a chance be more than 1?'],
    working: 'Independent chances are multiplied: 0.3^6 = 0.0007. The sum 6 × 0.3 = 1.8 is the number of cars expected to be sold.',
    explanation: 'The figure 1.8 is the expected number of sales. The chance that all 6 are sold is 0.3^6, less than 0.1%.',
    choices: [
      ['It should be 1 − 0.3^6', 'Worked out another chance.', 'This is the chance that at least one car stays unsold.', 'key'],
      ['It should be 0.3 ÷ 6 = 0.05', 'Divided the chance.', 'Chances of independent events are multiplied with each other.'],
      ['Nothing is wrong, as more than one car may be sold', 'Accepted a chance above 1.', 'No chance is greater than 1.'],
      'It is the expected number; the chance is 0.3^6',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The yearly return on a fund is taken as normal, with a mean of 12% and a standard deviation of 8%. How often should it lose money, if 43.32% of the area lies between the mean and z = 1.5?',
    hints: ['How many standard deviations below 12% is a return of zero?'],
    working: 'z = (0 − 12) ÷ 8 = −1.5. Area below: 50% − 43.32% = 6.68%.',
    explanation: 'A return below zero lies more than 1.5 standard deviations under the mean. That happens in 6.68% of years, or about 1 year in 15.',
    choices: [
      ['43.32% of the years', 'Gave the area between zero and the mean.', 'Those are years with a gain of up to 12%.', 'key'],
      'In 6.68% of the years',
      ['13.36% of the years', 'Counted both tails.', 'The upper tail holds the best years.'],
      ['93.32% of the years', 'Gave the share of years without a loss.', 'The question asks for years with a loss.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A risk model takes the losses on 100 home loans as independent. All the houses stand in one river valley. What is the main danger?',
    hints: ['What could hit all the borrowers in one night?'],
    working: 'The binomial needs independent trials. A flood would hit many borrowers together, so very bad years are far more frequent than the model says.',
    explanation: 'One flood may hit many loans together, so the model makes very large losses look much rarer than they are.',
    choices: [
      ['The expected loss is certain to be wrong', 'Pointed at the mean.', 'The mean can be right although the loans fail together. The spread is what goes wrong.', 'key'],
      ['The number of loans is too small for any model', 'Blamed the number.', 'A larger number in the same valley would have the same fault.'],
      'The chance of a very large loss is understated',
      ['The chance of no loss at all is overstated', 'Turned the effect round.', 'Loans that move together also have more years without any loss.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: process, protect, and see the pattern'),
  cardsLevel(T, 2, 'Cards: functions, levels and distributions'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['D03.which-way-of-processing', 'D03.which-function-of-processing', 'D03.true-of-processing', 'D03.tf-processing', 'D03.level-of-risk'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Sort, group and total', 10, 0.7, { templateIds: ['D03.total-of-one-head', 'D03.which-function-of-processing', 'D03.level-of-risk', 'D03.basis-of-classification'] }),
  questionLevel(T, 5, 'guided', 'Which distribution fits?', 10, 0.7, { templateIds: ['D03.which-distribution-of-counts', 'D03.which-distribution-of-measures'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Chances of counts', 10, 0.7, {
    templateIds: ['D03.binomial-chance', 'D03.spread-of-a-count', 'D03.first-success-at-the-kth-trial', 'D03.share-beyond-a-value'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Classification and uses in finance', 10, 0.7, {
    templateIds: ['D03.basis-of-classification', 'D03.true-of-classification', 'D03.true-of-organising-data', 'D03.which-use-in-finance'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Data processing', definition: 'Working on raw data so that people can use the result.' },
  { term: 'Batch processing', definition: 'Processing in which entries wait and are worked through together at a set time.' },
  { term: 'Real-time processing', definition: 'Processing in which each entry is dealt with at once, so that figures are up to date.' },
  { term: 'Aggregation', definition: 'Bringing data from several places together in one.' },
  { term: 'Summarisation', definition: 'Reducing many entries to a few main figures.' },
  { term: 'Data classification', definition: 'Putting data into groups, often by the harm that a leak would do.' },
  { term: 'Customer segmentation', definition: 'Dividing customers into groups that behave alike.' },
  { term: 'Algorithmic trading', definition: 'Trading in which a program places orders by fixed rules.' },
  { term: 'Binomial distribution', definition: 'The distribution of the number of successes in a fixed number of independent trials with the same chance.' },
  { term: 'Poisson distribution', definition: 'The distribution of the number of independent events in a stretch of time or space at a steady average rate.' },
  { term: 'Hypergeometric distribution', definition: 'The distribution of the number of successes in a sample drawn from a small group without putting items back.' },
  { term: 'Geometric distribution', definition: 'The distribution of the number of trials needed until the first success.' },
  { term: 'Normal distribution', definition: 'A symmetrical, bell-shaped distribution fixed by its mean and standard deviation.' },
  { term: 'Lognormal distribution', definition: 'The distribution of a variable above zero whose logarithm is normal.' },
  { term: 'Exponential distribution', definition: 'The distribution of the wait until the next event, when events come at a steady average rate.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M9',
    unitTitle: 'Data processing, organisation, cleaning and validation',
    title: 'Data processing and organisation',
    summary:
      'Processing by hand, by machine and by computer, its seven functions, the classification of data by content, context and user, uses in finance, and how to choose and use the common distributions of counts and of measures.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
