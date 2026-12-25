/**
 * D04 Data cleaning and validation: the topic pack, a theory topic with some figures. Cleaning against transforming, five
 * kinds of faults, double entries and units, outliers by two rules, missing values, six checks at entry, and quality.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'D04';

const concepts: Concept[] = [
  { id: 'c1', title: 'Cleaning and transforming', oneLiner: 'Cleaning puts faults right. Transforming gives correct data another form.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Five kinds of faults', oneLiner: 'Double, irrelevant, written in two ways, far off, or missing.', links: ['c1', 'c3', 'c4', 'c5'] },
  { id: 'c3', title: 'Double entries and mixed units', oneLiner: 'Take out the second entry only, and bring all figures to one unit.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Outliers', oneLiner: 'Measure how far off a value is, then look before you delete.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Missing values', oneLiner: 'Ask for the true value, leave it out, or estimate it and say so.', links: ['c2', 'c7'] },
  { id: 'c6', title: 'Six validation checks', oneLiner: 'Type, code, range, format, consistency and uniqueness.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Quality and the order of work', oneLiner: 'Valid, accurate, complete and consistent, by steps that build on each other.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Eight entries of a week, as they were typed, in rupees. */
export const TYPED = [4200, 3900, 4100, 4100, 41_000, 4400, 4.3, 3800] as const;
/** After cleaning: 41,000 is a wrong copy of a bill already in the list, and 4.3 was typed in thousands. */
export const CLEANED = [4200, 3900, 4100, 4100, 4400, 4300, 3800] as const;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
export const averages = { typed: add(TYPED) / TYPED.length, cleaned: Math.round(add(CLEANED) / CLEANED.length) };

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The bills of a shop have a mean of ₹ 500 and a standard deviation of ₹ 40. A bill of ₹ 640 turns up. By the rule of 3 standard deviations, what should be done?',
    hints: ['How many standard deviations does it lie above the mean?'],
    working: '(640 − 500) ÷ 40 = 3.5, which is more than 3.',
    explanation: 'It lies 3.5 standard deviations above the mean, so it should be looked into. That does not yet mean that it is wrong.',
    choices: [
      ['Delete it, since it is more than 3 away', 'Went from unusual to wrong.', 'The customer may really have bought for ₹ 640.', 'key'],
      ['Let it pass, since 640 ÷ 500 is only 1.28', 'Compared the bill with the mean only.', 'The rule measures the distance in standard deviations: 3.5.'],
      'Look at the paper, since it is more than 3 away',
      ['Change it to ₹ 500, the mean', 'Put an invented value in its place.', 'Nothing shows that the bill was ₹ 500.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'A stock system refuses an issue of 80 units when the balance is only 50. Which validation check is this?',
    hints: ['With what is the entry compared?'],
    working: 'The issue is compared with another field, the balance. The two do not make sense together.',
    explanation: 'It is a consistency check, since the issue and the balance have to agree with each other.',
    choices: [
      ['Range check', 'Looked for fixed limits.', 'The limit here is not fixed. It is another field that changes all the time.', 'key'],
      'Consistency check',
      ['Data type check', 'Looked at the kind of entry.', '80 is a number, as it should be.'],
      ['Uniqueness check', 'Looked for a repeated value.', 'The same quantity may be issued many times.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Cleaning is not transforming**',
      'A good method gives a wrong result from wrong data: “garbage in, garbage out”. **Data cleaning** finds faults and puts them right. **Data transformation** gives correct data another form, for example daily sales as monthly totals. It is also called **wrangling** or **munging**.',
      '',
      'Keep a copy of the raw data. Write down what you changed and why. And if the same fault returns every month, go to the counter where it arises.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Five kinds of faults',
      head: ['Fault', 'Example', 'What to do'],
      rows: [
        ['Duplicate entry', 'Bill 4471 stands twice', 'Take out the second entry, not both'],
        ['Irrelevant entry', 'Pensioners in a study of young customers', 'Leave it out of this study'],
        ['Structural error', '“Tamil Nadu”, “TN”; rupees and thousands', 'One name, one unit'],
        ['Outlier', '₹ 9,00,000 among days of ₹ 40,000', 'Look at the paper. Remove it only if it is wrong or does not belong'],
        ['Missing value', 'No phone number', 'Ask for it, leave it out, or estimate it and say so'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: eight entries, two faults',
    md: [
      `The bills of a week are typed as ${TYPED.map((x) => (x < 10 ? String(x) : n(x))).join('; ')}. The usual bill is about ₹ 4,000. The average as typed is ${n(add(TYPED))} ÷ 8 = **${n(averages.typed)}**, which no bill comes near.`,
      '',
      '- **4,100 twice**: the papers show two bills with different numbers. Both are real and stay.',
      '- **41,000**: an outlier. The paper says 4,100, and it is one of the two bills already in the list. So it is a wrong copy and goes out.',
      '- **4.3**: typed in thousands. It becomes 4,300.',
      '',
      `The cleaned list has ${CLEANED.length} bills with a total of ${n(add(CLEANED))} and an average of **${n(averages.cleaned)}** (to the nearest rupee).`,
      '',
      'The two equal bills looked like a fault and were none. The papers decided each case, not the look of the figures.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**How far off is too far?**',
      '- **Standard deviations**: z = (value − mean) ÷ standard deviation. Many people look into values more than 3 away.',
      '- **Quartiles**: look into values above Q3 + 1.5 × (Q3 − Q1), or below Q1 − 1.5 × (Q3 − Q1). An odd value cannot stretch this limit much, while it does raise the standard deviation.',
      '',
      'Both are rules of thumb. A far value may be a slip, or it may be a festival. In a search for fraud or bad loans, the far values are the very ones that matter.',
      '',
      '**Gaps**',
      'A blank is not a zero. First ask for the true value, and ask why it is missing. Deleting all records with gaps can leave a one-sided rest. Filling gaps with the average keeps the mean, but makes the values look more alike than they are. Use the average of the same group, and mark the value as an estimate.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Validation: checks at the door**',
      '- **Data type**: is it a number where a number is wanted?',
      '- **Code**: does it stand in the list of allowed values, such as PIN codes or currencies?',
      '- **Range**: does it lie between the limits, such as marks from 0 to 100?',
      '- **Format**: does it follow the pattern, such as DD-MM-YYYY?',
      '- **Consistency**: do two fields agree, such as dispatch before delivery?',
      '- **Uniqueness**: has this value, such as a tax number, been entered before?',
      '',
      'These checks show that an entry is **possible**. They cannot show that it is **true**: 54 in place of 45 passes them all.',
      '',
      '**Good data** are **valid** (they follow the rules), **accurate** (they agree with the facts), **complete** and **consistent** (no source contradicts another). In what order should you clean? A usual list has **five steps**:',
      '- Take out duplicate and irrelevant entries.',
      '- Put structural errors right.',
      '- Look into outliers.',
      '- Deal with missing values.',
      '- Check the result: does it make sense, does it obey the rules of its field, and does it agree with another source?',
      '',
      'The order may change with the case. Let each step prepare the next: one spelling before joining, joining before looking for doubles, and averages last.',
      '',
      '**What clean data bring**: fewer mistakes when sources are joined, fewer complaints from customers and staff, quicker and sounder decisions, and a view of where errors arise.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply delete whatever looks odd?**',
      'Because odd and wrong are not the same. Suppose a firm deletes every delivery above 10 days, “to clean the data”. The average looks fine, and the customers go on waiting. The file is now smooth and false.',
      '',
      'So each change needs a reason that you could tell an auditor: a paper, a rule, a unit. If there is none, keep the value and mark it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Data cleaning', 'Finding faults in data and removing them or putting them right.', 'A bill entered twice loses one entry.', 'Deleting whatever looks odd.'),
  card('c1', 'Data transformation', 'Giving correct data another form or layout. Also called wrangling or munging.', 'Daily sales become monthly totals.', 'Calling it cleaning, although nothing was wrong.'),
  card('c1', 'What must be kept while cleaning?', 'A copy of the raw data, and a note of each change with its reason.', '“4.3 changed to 4,300: typed in thousands.”', 'Working on the only copy.'),
  card('c2', 'Structural error', 'One thing written in two ways: spelling, capitals, names or units.', '“N/A” and “Not applicable”.', 'Counting one state as three.'),
  card('c2', 'Irrelevant entry', 'An entry that may be right but does not belong to the question.', 'Pensioners in a study of the young.', 'Deleting it from the master file as well.'),
  card('c3', 'How many entries go if a bill stands 4 times?', 'Three. One of them is the real bill.', 'Both the total and the number of bills change.', 'Taking out all four, or correcting the total only.'),
  card('c3', 'Two equal rows: always a duplicate?', 'No. Different bill numbers may mean two real bills.', 'Two bills of ₹ 4,100 on one day.', 'Deleting before looking at the papers.'),
  card('c4', 'z-score', '(value − mean) ÷ standard deviation: how many deviations a value lies from the mean.', '(640 − 500) ÷ 40 = 3.5.', 'Dividing the value itself by the deviation.'),
  card('c4', 'Limits from quartiles', 'Q1 − 1.5 × (Q3 − Q1) and Q3 + 1.5 × (Q3 − Q1).', 'Q1 = 34, Q3 = 48: upper limit 69.', 'Starting from the median or the mean.'),
  card('c4', 'What does an outlier do to mean and median?', 'It pulls the mean and raises the standard deviation. The median hardly moves.', '4, 5, 6, 7, 78: mean 20, median 6.', 'Judging “the usual value” by the mean alone.'),
  card('c5', 'Blank or zero?', 'A blank means that the value is not known. Zero is a value.', 'A shop that sent no figure may have sold much.', 'Letting a blank enter a total as zero in silence.'),
  card('c5', 'Filling gaps with the mean', 'The mean stays, and the spread shrinks.', '20 of 100 values filled: the data look more alike.', 'Using the overall mean where groups differ widely.'),
  card('c5', 'When may a record with a gap stay as it is?', 'When the question does not need the missing fact.', 'No age, in a study of spending by city.', 'Deleting all records that are not complete.'),
  card('c6', 'Range check or code check?', 'Range: between two limits. Code: in a list of allowed values.', 'Marks 0 to 100; a PIN code in the list.', 'Calling a drop-down list a range check.'),
  card('c6', 'Format check or data type check?', 'Type: the right kind of entry. Format: the right pattern.', '“abc” for an amount; 2026/3/5 for DD-MM-YYYY.', 'Using the two for the same thing.'),
  card('c6', 'Consistency check', 'A test whether two or more fields make sense together.', 'Delivery not before dispatch.', 'Expecting it from one field alone.'),
  card('c6', 'What can validation not find?', 'An entry that is possible but false.', '54 typed for 45.', 'Taking “passed all checks” for “true”.'),
  card('c7', 'Five steps of cleaning', 'Take out duplicates and irrelevant entries; put structural errors right; look into outliers; deal with missing values; check the result.', 'The clean total is compared with the ledger.', 'Stopping before the last check.'),
  card('c7', 'What do clean data bring?', 'Fewer mistakes when sources are joined, fewer complaints, sounder and quicker decisions, and a view of where errors arise.', 'Bills go to the right address at once.', 'Seeing only the cost of the work.'),
  card('c7', 'Four marks of good data', 'Valid, accurate, complete, consistent.', 'An age of 34 is valid. It is accurate only if the person is 34.', 'Taking valid for accurate.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A clerk turns the correct weights of 300 parcels from grams into kilograms, because the report needs kilograms. What is this?',
    hints: ['Was anything wrong before?'],
    working: 'The weights were correct in grams. They are given another unit for the report.',
    explanation: 'It is transformation: the data were right, and only their form changes.',
    choices: [
      ['Data cleaning, since a unit is changed', 'Took every change for cleaning.', 'It would be cleaning if some weights had been in the wrong unit by mistake.', 'key'],
      ['Data validation, since every weight is touched', 'Took handling for checking.', 'No rule is tested here.'],
      'Data transformation, since nothing was wrong',
      ['Removal of outliers, since weights get smaller', 'Looked at the size of the figures.', 'No value stands far from the others because of this.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A file has 21 bills with a total of ₹ 1,26,000. One bill of ₹ 10,000 was entered twice. What is the right average?',
    hints: ['Correct both the total and the number.'],
    working: '(1,26,000 − 10,000) ÷ (21 − 1) = 1,16,000 ÷ 20 = 5,800.',
    explanation: 'One entry goes: ₹ 1,16,000 for 20 bills is ₹ 5,800 a bill.',
    choices: [
      ['₹ 6,000', 'Averaged the file as it was.', 'It has one entry too many: 1,26,000 ÷ 21.', 'key'],
      '₹ 5,800',
      ['₹ 5,524', 'Corrected the total only.', '1,16,000 has to be divided by 20 bills, not 21.'],
      ['₹ 5,579', 'Removed both entries.', 'One of them is a real bill.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'In a loan file the income is missing for 8% of the customers. Of the customers with an income on file, 3% did not repay. Of those without, 19% did not. An analyst wants to delete the records without an income. What is the best advice?',
    hints: ['Is the gap itself telling something?'],
    working: 'The rate of failure is more than six times as high where the income is missing: 19% against 3%. The gap is linked with risk.',
    explanation: 'Keep them and mark them as a group. The missing income itself is a sign of risk.',
    choices: [
      ['Delete them, since 8% is a small part', 'Went by the size of the group.', 'It holds a large part of the bad loans, so the rest would look too safe.', 'key'],
      ['Fill in the average income, and mention nothing', 'Hid the sign of risk.', 'These customers would then look like all the others.'],
      ['Fill in zero, since nothing was stated', 'Took a blank for zero.', 'Nobody said that they earn nothing.'],
      'Keep them, and mark “income not stated” as a group',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A pay clerk types 62 hours of overtime in place of 26. The field accepts numbers from 0 to 80. Which check has the best chance of finding the error?',
    hints: ['With what could the 62 be compared?'],
    working: '62 is a number, lies within 0 to 80, and may occur twice. Only another source, such as the gate record, contradicts it.',
    explanation: 'A consistency check against the hours recorded at the gate, since 62 is possible in itself.',
    choices: [
      ['A range check from 0 to 80', 'Relied on the limits.', '62 lies between them.', 'key'],
      ['A data type check', 'Relied on the kind of entry.', '62 is a number, as it should be.'],
      'A consistency check with the gate record',
      ['A uniqueness check on the hours', 'Took hours for a unique field.', 'Two workers may have the same overtime.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A hospital’s two systems both show the blood group of a patient as B+. The true group is O+. A third field, the date of the test, is empty. Which words describe the blood group in these data?',
    hints: ['Take the words one by one: consistent, valid, accurate.'],
    working: 'Both systems agree: consistent. B+ is an allowed value: valid. It is not the true group: not accurate.',
    explanation: 'It is consistent and valid, but not accurate.',
    choices: [
      ['Accurate, since both systems show it', 'Took agreement for truth.', 'Both can have copied the same error.', 'key'],
      ['Not valid, since it is false', 'Mixed up valid and accurate.', 'B+ stands in the list of blood groups, so it passes the rules.'],
      'Consistent and valid, but not accurate',
      ['Not consistent, since the date is empty', 'Took a gap for a contradiction.', 'An empty date makes the record incomplete. The two blood groups agree.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: clean, but look before you delete'),
  cardsLevel(T, 2, 'Cards: faults, limits and checks'),
  questionLevel(T, 3, 'recognition', 'Know the faults', 10, 0.8, {
    templateIds: ['D04.which-fault-in-the-data', 'D04.cleaning-or-transforming', 'D04.true-of-cleaning', 'D04.tf-cleaning', 'D04.tf-quality'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Refuse, count and complete', 10, 0.7, { templateIds: ['D04.which-entry-is-refused', 'D04.share-of-complete-records', 'D04.which-fault-in-the-data', 'D04.true-of-clean-data'] }),
  questionLevel(T, 5, 'guided', 'What to do with a fault', 10, 0.7, { templateIds: ['D04.what-to-do-with-it', 'D04.which-validation-check'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Averages and outliers', 10, 0.7, {
    templateIds: ['D04.mean-without-double-entries', 'D04.how-many-deviations-away', 'D04.true-of-outliers'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Gaps and checks', 10, 0.7, {
    templateIds: ['D04.true-of-missing-values', 'D04.true-of-validation', 'D04.which-validation-check'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Data cleaning', definition: 'Finding faults in data and removing them or putting them right.' },
  { term: 'Data transformation', definition: 'Giving correct data another form or layout; also called wrangling or munging.' },
  { term: 'Duplicate', definition: 'The same fact recorded more than once.' },
  { term: 'Structural error', definition: 'A fault in names, spelling, capitals or units that makes one thing look like two.' },
  { term: 'Outlier', definition: 'A value far away from the others, which may be wrong or only rare.' },
  { term: 'z-score', definition: 'The distance of a value from the mean, measured in standard deviations.' },
  { term: 'Quartiles', definition: 'The three values that divide data arranged by size into four equal parts.' },
  { term: 'Missing value', definition: 'A field that is empty although it should hold something.' },
  { term: 'Imputation', definition: 'Filling a gap with an estimate, such as the average of the same group.' },
  { term: 'Data validation', definition: 'Testing entries against rules before they are accepted or used.' },
  { term: 'Range check', definition: 'A test whether a number lies between two limits.' },
  { term: 'Code check', definition: 'A test whether an entry stands in a list of allowed values.' },
  { term: 'Consistency check', definition: 'A test whether two or more fields make sense together.' },
  { term: 'Uniqueness check', definition: 'A test whether the same value has been entered before.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M9',
    unitTitle: 'Data processing, organisation, cleaning and validation',
    title: 'Data cleaning and validation',
    summary:
      'Cleaning against transforming, duplicate and irrelevant entries, structural errors, outliers by standard deviations and by quartiles, missing values and how to treat them, six validation checks, and the marks of good data.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
