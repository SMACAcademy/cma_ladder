/**
 * D01 Data: nature, kinds, digitisation and use in decisions: the topic pack, a theory topic. Data, information and
 * knowledge; kinds of data and scales; qualities and scope; data in finance; six phases of digitisation; six steps
 * from data to a decision, and how to pass information on.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'D01';

const concepts: Concept[] = [
  { id: 'c1', title: 'Data, information and knowledge', oneLiner: 'Recorded facts; facts worked up to answer a question; and the understanding that comes from them.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Kinds of data', oneLiner: 'Numbers, words or pictures; counted or measured; in fixed rows and columns, or free in form.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Scales of measurement', oneLiner: 'Names, ranks, equal steps, and equal steps with a true zero. The scale decides what sums make sense.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Good data, and their scope', oneLiner: 'Accurate, complete, consistent, relevant, in time, within reach and valid; and wide enough for the question.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Data in finance and costing', oneLiner: 'Financial statements, markets, costs, budgets, customers: figures, and words that explain them.', links: ['c2', 'c4'] },
  { id: 'c6', title: 'Digitising records', oneLiner: 'From paper to files that computers can use, in six phases from the reason why to the review.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'From data to a decision', oneLiner: 'Collect, organise, process, integrate, report and use.', links: ['c1', 'c8'] },
  { id: 'c8', title: 'Passing information on', oneLiner: 'To those who can act, in time, in their words, with a yardstick and with its limits.', links: ['c7', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Jhelum Stores: one week of bills in three shops. `twice` is the value of bills entered two times. */
export const SHOPS = [
  { name: 'Park Road', billed: 4_60_000, twice: 20_000, visitors: 1100 },
  { name: 'Station', billed: 3_84_000, twice: 0, visitors: 1600 },
  { name: 'Lake View', billed: 2_55_000, twice: 15_000, visitors: 500 },
];
export const clean = SHOPS.map((s) => s.billed - s.twice);
export const each = SHOPS.map((s, i) => (clean[i] as number) / s.visitors);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'In the case of Jhelum Stores, which of these is information, and not data or knowledge?',
    hints: ['Look for something that has been worked out, but gives no reason.'],
    working: '“₹ 240 a visitor at Station” comes from adding and dividing, and it answers a question. The bills are data. The reason why travellers buy little is knowledge.',
    explanation: 'Sales for each visitor have been worked out from the bills and the counts, so they are information.',
    choices: [
      ['The 3,000 bills in the order in which they were made', 'Took the raw records for information.', 'Nobody has yet added or arranged them.', 'key'],
      ['Travellers in a hurry buy one or two small things', 'Took the reason for the figure.', 'This explains the figure. It is knowledge.'],
      'Station sells for ₹ 240 a visitor, the least of the three',
      ['Place a rack of snacks near the till at Station', 'Took the action for the information.', 'It is a decision.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Jhelum Stores asks buyers to rate each shop from 1 (poor) to 5 (very good). Park Road gets 4 and Station gets 2. What may be said for certain?',
    hints: ['Ratings have an order. Do they have equal steps and a true zero?'],
    working: 'Ratings are on an ordinal scale. They show the order. The steps need not be equal and there is no zero, so “twice as good” has no meaning.',
    explanation: 'Only the order is certain: Park Road was rated higher.',
    choices: [
      ['Park Road is twice as good as Station', 'Divided one rank by another.', 'A ratio needs a true zero, which ratings do not have.', 'key'],
      ['Park Road is better by exactly two equal steps', 'Took the steps between ratings to be equal.', 'The step from 2 to 3 may mean more to buyers than that from 3 to 4.'],
      ['Nothing, as ratings are only names', 'Took an ordinal scale for a nominal one.', 'Ratings do have an order.'],
      'Park Road was rated higher than Station',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From a heap of bills to a choice**',
      '**Data** are facts as they were recorded: bills, readings, replies, photos. Worked up so that they answer a question, they become **information**. **Knowledge** is the understanding that comes from information and experience: why something happens, and what is likely. On that rests the **decision**.',
      '',
      'The same thing may be information to one person and data to another. The total of the day tells a shop manager how the day went. To head office it is one entry in a long list.',
      '',
      '**Kinds of data**',
      '- **Numerical** data are figures. **Descriptive** data are words. **Graphic** data are pictures, charts and maps.',
      '- **Quantitative** data are amounts. They are **discrete** when counted (12 invoices) and **continuous** when measured (412.7 kg).',
      '- **Qualitative** data name a quality or a group: a colour, a grade, an opinion. Data that sort things into groups are also called **categorical**.',
      '- **Structured** data stand in fixed rows and columns, as in a database. **Unstructured** data have no fixed layout: letters, photos, calls, posts. **Semi-structured** data lie between the two: an e-mail has fields for sender and date and a free text, and an XML file has tags that name each item.',
      '',
      'Digits do not always make a quantity. A PIN code or an account number is only a name written in digits.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three shops in one week',
    md: [
      `Jhelum Stores has the bills of one week and a count of visitors. Some bills of Park Road (${r(20_000)}) and Lake View (${r(15_000)}) were entered twice.`,
      '',
      `**Clean first.** Park Road: ${r(4_60_000)} − ${r(20_000)} = ${r(clean[0] as number)}. Lake View: ${r(2_55_000)} − ${r(15_000)} = ${r(clean[2] as number)}.`,
      '',
      '**Then compare on a fair basis.** Sales are divided by visitors, because the shops differ in size.',
      '',
      'Lake View has the lowest sales and yet the highest sales for each visitor. Station has the most visitors, and each buys little. That is **information**. The manager knows that travellers are in a hurry and buy small things: that is **knowledge**. The **decision** is to put a rack of snacks near the till at Station.',
    ].join('\n'),
    table: {
      caption: 'Sales of one week',
      head: ['Shop', 'Sales after cleaning (₹)', 'Visitors', 'Sales for each visitor (₹)'],
      rows: SHOPS.map((s, i) => [s.name, r(clean[i] as number).replace('₹ ', ''), s.visitors.toLocaleString('en-IN'), String(each[i])]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Four scales of measurement',
      head: ['Scale', 'What it has', 'Example', 'What makes sense'],
      rows: [
        ['Nominal', 'Names', 'Type of payment', 'Count, mode'],
        ['Ordinal', 'Names in order', 'Low, medium, high risk', 'Rank, median'],
        ['Interval', 'Equal steps, zero only agreed', 'Degrees Celsius, clock time', 'Differences, mean'],
        ['Ratio', 'Equal steps and a true zero', 'Rupees, kg, hours worked', 'All of these, and “twice as much”'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Seven qualities of good data',
      head: ['Quality', 'It asks', 'A failure'],
      rows: [
        ['Accuracy', 'Does the value agree with the facts?', '₹ 5,400 typed for ₹ 4,500'],
        ['Completeness', 'Are all the values that are needed there?', 'Six days of sales missing'],
        ['Consistency', 'Is one fact recorded in one way everywhere?', '“TN” in one file, “Tamil Nadu” in another'],
        ['Relevance', 'Does it bear on the question?', 'Shoe sizes in a study of sites'],
        ['Timeliness', 'Is it up to date, and in time?', 'Waste reported five weeks late'],
        ['Accessibility', 'Can those who need it get it?', 'One person has the only password'],
        ['Validity', 'Does the value obey the rule of its field?', '31 February'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      'A value may be **valid and still wrong**: an age of 35 is possible, but the person may be 53.',
      '',
      '**Scope** is the reach of the data: their sources, variety, volume, level of detail and the period they cover. It sets the limit of what may be concluded. Figures from one town cannot speak for a whole country.',
      '',
      '**Data in finance and costing**',
      '- **Financial statements**: balance sheet, statement of profit and loss, cash flow statement.',
      '- **Market data**: share prices, interest rates, signs of the state of the economy.',
      '- **Cost data**: material, labour and overheads.',
      '- **Budget data**: plans, with the actual figures beside them.',
      '- **Customer and sales data**: what is sold, to whom, and how buyers behave.',
      '',
      'Words matter too. The directors’ discussion of the year, or an interview with a chief executive, may explain what the figures only show.',
      '',
      '**Digitising records**',
      'To digitise is to turn records on paper, film or tape into a form that computers can store and use. It has two main aims: to give many people **access**, and to **preserve** the records. It brings more:',
      '- quicker search, if the records are indexed',
      '- use by several people at once, from several places',
      '- back-up copies against fire and flood, and less storage space',
      '- links with the other systems of the business, and more output from the same staff',
      '',
      'A scan is only a picture. Optical character recognition (**OCR**) turns it into text that can be searched. The best-known large project in India is Aadhaar, the identity number for residents.',
      '',
      'A project runs through **six phases**:',
      '- **Justification**: is it worth doing? Value, cost, means and risk are weighed.',
      '- **Assessment**: which records are worth it, and which machines, software and people will they need?',
      '- **Planning**: own staff or an agency, technical standard, dates and risks are settled.',
      '- **Digitisation activities**: scan, check, edit, label, check again, store.',
      '- **Care of the records**: rights of access, classification and upkeep.',
      '- **Evaluation**: was the aim met, and what should be done better next time?',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Six steps from data to a decision**',
      '- **Collect**: record the facts with standard systems and trained staff.',
      '- **Organise**: group and arrange them to suit those who will use them.',
      '- **Process**: clean them. Remove what is not needed, and deal with gaps.',
      '- **Integrate**: join data from several sources into one store that all users share.',
      '- **Report**: put the results into a form that the user can read, such as revenue and net profit on one page.',
      '- **Use**: act on them. Only here do data earn their cost.',
      '',
      'Texts differ on where cleaning belongs. In the sense of the work, it comes before anything is added up.',
      '',
      '**What good information makes possible**',
      'It gives sounder plans and forecasts, shows chances and gaps while they arise, and helps to serve customers better. Signs of fraud come to light. By **simulation** a firm can also try out shocks that may never come, such as a sudden fall of the market.',
      '',
      '**How to pass it on**',
      '- Send it to those who can act, and in time.',
      '- Put the main point first, in the words of the reader.',
      '- Set a yardstick beside each figure: the plan, the past or another unit.',
      '- State the limits. Two things that rise together need not be cause and effect.',
      '- Show both sides, also when a manager would rather see only one.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is more data not enough?**',
      'A firm can store every click and every bill and still know nothing. Data cost money to collect, keep and protect. They bring value only in the last step, when somebody acts. So work backwards: begin with the decision, ask what information it needs, and then ask which data give that information.',
      '',
      'This is also why finance staff move away from copying figures. Machines gather and add. People ask the right question, judge what the answer is worth and explain it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Data, information, knowledge', 'Recorded facts; facts worked up to answer a question; understanding of why, or of what is likely.', 'Bills; sales by shop; “sales rise before a festival”.', 'Calling any stored figure information.'),
  card('c1', 'Can one thing be both data and information?', 'Yes. It depends on who uses it and for what.', 'A day’s total answers the shop manager and is one entry for head office.', 'Thinking that the difference lies in the figure itself.'),
  card('c2', 'Structured and unstructured data', 'Structured data stand in fixed rows and columns. Unstructured data have no fixed layout. Semi-structured data have some fields or tags, but no fixed table.', 'Stores ledger in a database; recorded calls; e-mails and XML files.', 'Thinking that unstructured data are of no use.'),
  card('c2', 'Discrete and continuous data', 'Discrete data are counted in whole steps. Continuous data are measured and can take any value in a range.', '12 invoices; 412.7 kg.', 'Treating a code written in digits as a quantity.'),
  card('c2', 'Quantitative and qualitative data', 'Quantitative data are amounts. Qualitative data describe a quality or name a group.', 'Profit of ₹ 6 lakh; the directors’ discussion of the year.', 'Leaving words out of a study of a company.'),
  card('c3', 'Nominal and ordinal scales', 'Nominal values are names. Ordinal values are names in an order, with steps of unknown size.', 'Cash, card, UPI; low, medium, high.', 'Averaging codes that stand for names.'),
  card('c3', 'Interval and ratio scales', 'Both have equal steps. Only a ratio scale has a true zero, so only there does “twice as much” make sense.', '20 °C and 40 °C; ₹ 20 and ₹ 40.', 'Saying that 40 °C is twice as hot as 20 °C.'),
  card('c4', 'Seven qualities of good data', 'Accuracy, completeness, consistency, relevance, timeliness, accessibility and validity.', '“TN” and “Tamil Nadu” in one file: not consistent.', 'Checking accuracy alone.'),
  card('c4', 'Valid or accurate?', 'Valid: the value obeys the rule of its field. Accurate: it agrees with the facts.', '31 February is not valid. ₹ 5,400 for ₹ 4,500 is valid but not accurate.', 'Taking a possible value for a true one.'),
  card('c4', 'Scope of data', 'Sources, variety, volume, level of detail and period covered. It limits what may be concluded.', 'One town cannot speak for the country.', 'Counting records and forgetting where they come from.'),
  card('c5', 'Classes of data in finance and costing', 'Financial statements, market data, cost data, budget data, customer and sales data.', 'Cash flow statement; bond yield; wages of a job; target; age of buyers.', 'Looking only at the accounts.'),
  card('c6', 'Digitisation', 'Turning records on paper, film or tape into a form that computers can store and use.', 'Old claim files scanned and indexed.', 'Thinking that a scan can be searched before OCR.'),
  card('c6', 'Two main aims of digitisation', 'Wide access for many users at once, and preservation of the records.', 'Two offices open one file on the same day.', 'Naming only the saving of space.'),
  card('c6', 'Six phases of a digitisation project', 'Justification, assessment, planning, digitisation activities, care of the records, evaluation.', 'Choosing the files: assessment. Rights of access: care.', 'Stopping when the last page is scanned.'),
  card('c7', 'Six steps from data to a decision', 'Collect, organise, process, integrate, report, use.', 'Bills recorded, grouped, cleaned, joined, shown, acted on.', 'Ending with the report.'),
  card('c7', 'What does integrating data mean?', 'Joining data from several sources into one store that all users share.', 'Shop, website and warehouse in one view.', 'Each department keeping its own version.'),
  card('c8', 'What makes information fit for a decision?', 'It reaches those who can act, in time, in plain words, with a yardstick and with its limits stated.', '“40 kg more steel than planned, mostly on Press 2.”', 'Sending every figure to everybody.'),
  card('c8', 'Simulation', 'Trying out on a model what might happen, many times over, to get ready for uncertain events.', '5,000 made-up years with changing fuel prices.', 'Taking the result for a forecast of what will happen.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Sixty temperature readings of a cold store lie in a file. Which work on them turns the data into information for the store manager?',
    hints: ['Which result would answer a question that the manager has?'],
    working: 'The manager wants to know whether the goods were safe. A list of the hours above the limit answers this.',
    explanation: 'Listing the hours above the safe limit answers a question that the manager has.',
    choices: [
      ['Copying the readings to a second computer', 'Took storage for processing.', 'A copy holds the same raw facts.', 'key'],
      'Listing the hours in which the limit was passed',
      ['Taking 60 more readings in the next store', 'Collected more data.', 'More raw readings do not answer the question.'],
      ['Printing the file in larger letters', 'Changed the look.', 'The readings are still not compared with anything.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A file of customers has these fields: PIN code, number of orders last year, average weight of an order, and satisfaction (low, medium, high). Which field is continuous?',
    hints: ['Which one is measured and can take any value in a range?'],
    working: 'A PIN code is a name in digits. Orders are counted, so they are discrete. Satisfaction is ranked words. Weight is measured.',
    explanation: 'The average weight can take any value within a range, so it is continuous.',
    choices: [
      ['PIN code', 'Went by the digits.', 'A PIN code names an area. It measures nothing.'],
      ['Number of orders last year', 'Took a count for a measurement.', 'Orders come in whole numbers, so the field is discrete.', 'key'],
      ['Satisfaction', 'Took ranked words for a measured quantity.', 'Low, medium and high are qualitative, with an order.'],
      'Average weight of an order',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A retailer has clean, exact sales data for its 12 shops in large cities. On this basis it plans the stock for 40 new shops in small towns. What is the main weakness?',
    hints: ['Is anything wrong with the figures themselves, or with what they cover?'],
    working: 'The data are accurate and complete for the 12 shops. They cover no small town, and buyers there may want other goods.',
    explanation: 'The scope is too narrow: city data cannot speak for small towns.',
    choices: [
      ['The figures are not accurate', 'Blamed the quality that is stated to be good.', 'The data are said to be clean and exact.'],
      'Their scope does not cover small towns',
      ['There are too few figures for each shop', 'Asked for more of the same.', 'More city figures would still say nothing about towns.', 'key'],
      ['Sales in rupees are not valid data', 'Misused the word valid.', 'A sales amount obeys the rule of its field.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A temple trust wants to scan 300-year-old palm leaves that crumble at a touch. Money is short. The trust also has 80,000 pages of recent minutes in good condition. What should come first, and why?',
    hints: ['What is lost if the trust waits, in each case?'],
    working: 'Digitisation serves access and preservation. The minutes will still be there in ten years. The leaves may not.',
    explanation: 'The leaves, since they may be lost for ever if the trust waits.',
    choices: [
      ['The minutes, as there are more of them', 'Went by quantity.', 'The number of pages says nothing about the danger of loss.', 'key'],
      ['The minutes, as they are easier to scan', 'Chose the easy work.', 'Ease does not matter if something cannot be replaced.'],
      'The palm leaves, as they may soon be lost',
      ['Neither, until all can be done together', 'Waited while records decay.', 'With little money, records have to be ranked by need.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company collects good data, cleans them, joins them and sends handsome reports each week. Nothing in the company has changed in two years because of them. At which step does the work fail?',
    hints: ['Which of the six steps never happens?'],
    working: 'Collecting, processing, integrating and reporting are done. Using the information is missing.',
    explanation: 'The last step is missing. The reports are read, or not read, and nobody acts.',
    choices: [
      ['Collecting: more data are needed', 'Looked for the fault at the start.', 'The data are good. More of them would only make longer reports.'],
      ['Reporting: the reports should be sent daily', 'Took more reports for more use.', 'Seven reports that nobody acts on are no better than one.', 'key'],
      ['Integrating: the sources should be kept apart', 'Undid a step that works.', 'Joined data give the fuller view.'],
      'Using: nobody turns the reports into action',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from a heap of bills to a choice'),
  cardsLevel(T, 2, 'Cards: kinds, qualities, phases and steps'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['D01.data-information-or-knowledge', 'D01.tf-data-and-information', 'D01.quantity-or-quality', 'D01.pick-structured-or-unstructured'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Good data, and where they come from', 10, 0.7, {
    templateIds: ['D01.true-of-good-data', 'D01.which-class-of-business-data', 'D01.true-of-digitisation', 'D01.true-of-kinds-of-data'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'Scales and qualities', 8, 0.7, { templateIds: ['D01.which-scale', 'D01.which-quality-is-missing'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Phases, steps and time', 10, 0.7, {
    templateIds: ['D01.which-phase-of-a-digitisation-project', 'D01.which-step-towards-a-decision', 'D01.days-to-scan-the-records', 'D01.true-of-the-path-to-a-decision'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Data for the question in hand', 10, 0.7, {
    templateIds: ['D01.which-data-to-look-for', 'D01.what-good-information-makes-possible', 'D01.which-quality-is-missing'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Data', definition: 'Facts as they were recorded, in figures, words, pictures or sound.' },
  { term: 'Information', definition: 'Data worked up so that they answer a question.' },
  { term: 'Knowledge', definition: 'Understanding of why something happens or what is likely, drawn from information and experience.' },
  { term: 'Structured data', definition: 'Data in fixed rows and columns, such as a table in a database.' },
  { term: 'Unstructured data', definition: 'Data without a fixed layout, such as letters, photos, calls and posts.' },
  { term: 'Semi-structured data', definition: 'Data with some fields or tags but no fixed table, such as e-mails and XML files.' },
  { term: 'Categorical data', definition: 'Data that place things in groups, such as the way of payment.' },
  { term: 'Ordinal scale', definition: 'A scale of values that have an order but no known distance between them.' },
  { term: 'Ratio scale', definition: 'A scale with equal steps and a zero that means none at all.' },
  { term: 'Scope of data', definition: 'The sources, variety, volume, detail and period that a set of data covers.' },
  { term: 'Digitisation', definition: 'Turning records on paper, film or tape into a form that computers can store and use.' },
  { term: 'Optical character recognition (OCR)', definition: 'Software that turns a picture of letters into text that can be searched.' },
  { term: 'Metadata', definition: 'Data about a record, such as its title, date and owner, that help to find it.' },
  { term: 'Data integration', definition: 'Joining data from several sources into one store.' },
  { term: 'Simulation', definition: 'Trying out possible events on a model, usually many times over.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M8',
    unitTitle: 'Introduction to data science for business decision-making',
    title: 'Data: nature, kinds, digitisation and use in decisions',
    summary:
      'Data, information and knowledge; kinds of data and scales of measurement; seven qualities of good data and their scope; data used in finance and costing; why and how records are digitised; six steps from data to a decision; and how to pass information on.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
