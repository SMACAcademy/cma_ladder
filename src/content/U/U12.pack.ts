/**
 * U12 Cost audit: the topic pack. Section 148 and the Companies (Cost Records and Audit) Rules, 2014 as in force in
 * December 2026. The limits are dated wherever they appear, and questions print them.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U12';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a cost audit is for', oneLiner: 'It examines cost records and the cost of single products, on top of the audit of the accounts.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Who has to keep cost records', oneLiner: 'Companies with listed products and an overall turnover from ₹ 35 crore on.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'When the audit is due', oneLiner: 'Two limits together, lower in regulated sectors. Exports, zones and captive power are freed.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Who may be cost auditor', oneLiner: 'A cost accountant in practice, who is not the auditor of the accounts and has no tie.', links: ['c5', 'c7'] },
  { id: 'c5', title: 'Appointment, fee and removal', oneLiner: 'The board appoints each year. The members ratify the fee.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'The report and its dates', oneLiner: 'CRA-3 to the board in 180 days, CRA-4 to the Central Government in 30.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Rights, frauds and fines', oneLiner: 'Most rules on company auditors hold for the cost auditor too.', links: ['c4', 'c6'] },
];

/** The worked example: a year of cost audit. */
export const CASE = { start: '2025-04-01', met: '2025-05-20', noticeBy: '2025-06-19', appointBy: '2025-09-28', end: '2026-03-31', reportBy: '2026-09-27', got: '2026-09-10', fileBy: '2026-10-10' };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Vaigai Pharma Ltd. makes medicines and is no small enterprise. Last year its overall turnover was ₹ 60 crore, of which ₹ 20 crore came from medicines. What does it need this year?',
    conventions: ['Limits as in December 2026 for regulated sectors. Records: ₹ 35 crore overall. Audit: ₹ 50 crore overall and ₹ 25 crore from the listed products, or more.'],
    hints: ['Are both limits for the audit reached?'],
    working: 'The overall turnover of ₹ 60 crore reaches ₹ 35 crore, so cost records are needed. For the audit it reaches ₹ 50 crore, but medicines bring only ₹ 20 crore and not ₹ 25 crore. Both limits are needed together, so there is no audit.',
    explanation: 'Records are needed, and an audit is not.',
    choices: [
      ['Cost records and a cost audit', 'Looked at the overall turnover only.', 'Medicines bring less than ₹ 25 crore.', 'key'],
      'Cost records, but no cost audit',
      ['Neither cost records nor a cost audit', 'Overlooked the duty to keep records.', 'The overall turnover reaches ₹ 35 crore.'],
      ['A cost audit, but no cost records', 'Separated the audit from the records.', 'An audit examines records.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'Who appoints the cost auditor of a company?',
    hints: ['It is not the same body as for the auditor of the accounts.'],
    working: 'Section 148(3) gives the appointment to the board. Where there is an audit committee, the committee recommends. The members ratify the fee.',
    explanation: 'The board of directors.',
    choices: [
      'The board of directors',
      ['The members in general meeting', 'Took the rule for the auditor of the accounts.', 'For the cost auditor it is the board.', 'key'],
      ['The Registrar of Companies', 'Named an office that receives papers.', 'The Registrar appoints no auditor.'],
      ['The auditor of the accounts', 'Let one auditor choose the other.', 'The board appoints the cost auditor.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What a cost audit looks at**',
      'The yearly accounts of a company can show a good profit while one of its products loses money. Only the **cost records** show this: material, labour, power and overheads for each product or service. A **cost audit** examines these records and gives an opinion on them.',
      '',
      '- For the **company** it points to waste, idle capacity and wrong prices.',
      '- For the **State** it gives dependable figures on tariffs, prices and protection.',
      '- It is made **in addition** to the audit of the accounts, and never in its place (section 148(4)).',
      '',
      '**Step 1: who has to keep cost records?**',
      'The rules of 2014 have two lists of goods and services.',
      '- **Regulated sectors** (six): telecom, electricity, petroleum products, drugs, fertilisers, sugar with industrial alcohol.',
      '- **Non-regulated sectors** (more than thirty): among them cement, steel, tyres, paper, edible oil, construction, health and education services.',
      '',
      'A company with a listed product keeps cost records if its **overall turnover** of the year before was **₹ 35 crore or more** (as in December 2026). **Micro and small enterprises** are left out. The records are kept regularly, for all units and branches, in the way shown by Form **CRA-1**.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Step 2: when must the records be audited? (limits as in December 2026, year before)',
      head: ['Sector', 'Overall turnover', 'and turnover of the listed products'],
      rows: [
        ['Regulated', '₹ 50 crore or more', '₹ 25 crore or more'],
        ['Non-regulated', '₹ 100 crore or more', '₹ 35 crore or more'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      'Both limits have to be reached **together**. Three kinds of companies are freed from the **audit**, but still keep the **records**:',
      '- exports in foreign exchange bring **more than 75%** of the total revenue',
      '- the company operates from a **special economic zone**',
      '- it makes electricity for its **own use** in a captive plant',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Who may be cost auditor?**',
      'A **cost accountant with a valid certificate of practice**, or a firm of them. The **auditor of the accounts** of the same company is barred, even if this person holds both qualifications. The internal auditor is barred too, and so is anyone with a tie that section 141 names, such as shares or a large debt.',
      '',
      '**Who does what?**',
      '1. The person or firm gives a written **consent** and a **certificate** on eligibility, limits and pending proceedings.',
      '2. The **audit committee**, where there is one, recommends the cost auditor and the fee.',
      '3. The **board** appoints, within **180 days** of the start of the financial year, and for this year only.',
      '4. The company gives notice in Form **CRA-2**: within 30 days of the board meeting or 180 days of the start of the year, whichever is **earlier**.',
      '5. The **shareholders ratify** the fee.',
      '',
      'A vacancy is filled by the board within 30 days, and the notice follows within 30 days. For a removal the board needs a hearing, reasons in writing and its own resolution. No approval of the Central Government is needed.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: a year of cost audit',
    md: [
      'Vaigai Cement Ltd. needs a cost audit for 2025-26. The board appoints the cost auditor on 20 May 2025 and receives the report on 10 September 2026. The day from which a time runs is not counted.',
      '',
      '- **Appointment**: 180 days from 1 April 2025 end on 28 September 2025. It was in time.',
      '- **Notice, CRA-2**: 30 days from 20 May end on **19 June 2025**. This is earlier than 28 September, so it counts.',
      '- **Report, CRA-3**: 180 days from 31 March 2026 end on **27 September 2026**. The report came in time.',
      '- **Filing, CRA-4**: 30 days from the receipt on 10 September end on **10 October 2026**.',
      '',
      'If the annual general meeting is lawfully extended, the date for CRA-4 moves with it.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The report**',
      'In **CRA-3** the cost auditor says, among other things, whether all information was obtained, whether proper cost records and proper returns from branches were there, whether the internal audit of the cost records fits the company, and whether the statements give a true and fair view of cost and margin.',
      '',
      'The report goes to the **board**. The company files it in **CRA-4** with a full explanation of **every** qualification. The Central Government may ask for more.',
      '',
      '**Rights, frauds and fines**',
      'The rights and duties of company auditors hold for the cost auditor as far as they fit. That covers access to records, the cost auditing standards, and the duty to report **frauds**. Whoever breaks section 148 is punished as under section **147**: the company and its officers as under section 147(1), and the cost auditor as under section 147(2) to (4).',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the board appoint this auditor, and not the members?**',
      'Members own the company and want to know if they can trust the yearly accounts. So they choose the person who judges these accounts, and the report is addressed to them.',
      '',
      'A cost audit has other readers. The managers need it to run the plants, and the State needs it to judge prices. Its figures are also a treasure for rivals, so the report is not handed to every member. It goes to the board and on to the Central Government. That is why the board appoints, while the members keep a say on the **fee**.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Cost audit', 'An examination of cost records, with an opinion on them.', 'What did a bag of cement cost, and is the figure right?', 'Thinking that it replaces the audit of the accounts.'),
  card('c1', 'Three users of a cost audit', 'Managers, the State, and the company’s own cost control.', 'Two mills compare their cost per kilogram.', 'Seeing it as a paper for the State only.'),
  card('c2', 'Regulated sectors (six)', 'Telecom, electricity, petroleum, drugs, fertilisers, sugar and industrial alcohol.', 'A maker of medicines.', 'Putting cement or steel here.'),
  card('c2', 'Non-regulated sectors: examples', 'Cement, steel, tyres, paper, edible oil, construction, health, education.', 'A chain of hospitals.', 'Thinking that they need no records.'),
  card('c2', 'Limit for cost records', 'Overall turnover of ₹ 35 crore or more in the year before, as in December 2026.', 'Cement ₹ 20 crore, hotels ₹ 60 crore: records for cement.', 'Comparing the listed product with ₹ 35 crore.'),
  card('c2', 'Who is left out of the rules?', 'Micro and small enterprises, and companies without a listed product.', 'A small maker of medicines.', 'Looking at the product only.'),
  card('c3', 'Limits for the audit: regulated', '₹ 50 crore overall and ₹ 25 crore from listed products.', 'Sugar mill: 60 and 30. Audit.', 'Stopping at one of the two limits.'),
  card('c3', 'Limits for the audit: other sectors', '₹ 100 crore overall and ₹ 35 crore from listed products.', 'Tyre maker: 90 and 40. No audit.', 'Using the limits for regulated sectors.'),
  card('c3', 'Freed from the audit', 'Exports in foreign exchange above 75%, a special economic zone, captive power.', 'Exports of exactly 75%: not freed.', 'Dropping the records as well.'),
  card('c4', 'Who may be cost auditor?', 'A cost accountant with a certificate of practice, or a firm of them.', 'A firm of three cost accountants.', 'Taking a chartered accountant.'),
  card('c4', 'Two auditors, one person?', 'No. The auditor under section 139 cannot be the cost auditor of the same company.', 'Somebody with both qualifications has to choose.', 'Allowing it because other partners do the work.'),
  card('c5', 'Who appoints, who ratifies?', 'The board appoints. The shareholders ratify the fee.', 'The audit committee recommends both.', 'Letting the members appoint.'),
  card('c5', 'CRA-2 for the first appointment', '30 days from the meeting or 180 days from the start of the year, whichever is earlier.', 'Meeting on 20 May: by 19 June.', 'Taking the later date.'),
  card('c5', 'Vacancy of the cost auditor', 'The board fills it within 30 days, and gives notice within 30 days.', 'The cost auditor resigns in October.', 'Waiting for a general meeting.'),
  card('c5', 'Removing the cost auditor', 'Hearing, reasons in writing, board resolution.', 'No approval of the Central Government.', 'Using the rule of section 140.'),
  card('c6', 'CRA-1 to CRA-4', 'Records, notice, report, filing.', 'The number follows the order of the work.', 'Mixing up CRA-3 and CRA-4.'),
  card('c6', '180 and 30', '180 days for the report to the board, then 30 days for the filing.', 'Year end 31 March: report by 27 September.', 'Counting the 30 days from 27 September.'),
  card('c7', 'Frauds and the cost auditor', 'The duty of section 143(12) holds for the cost auditor too.', 'The stores head steals ₹ 1.8 crore.', 'Leaving it to the other auditor.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'The cost auditor of Tapi Tyres Ltd. has signed the report. Who gets it from the cost auditor?',
    hints: ['Who files it with the Central Government?'],
    working: 'Section 148(5) says that the report on the audit of cost records goes to the board. The company then files it with the Central Government.',
    explanation: 'The board of directors of the company.',
    choices: [
      ['The members of the company', 'Took the rule for the auditor of the accounts.', 'The cost audit report goes to the board.', 'key'],
      ['The auditor of the accounts', 'Sent it to a colleague.', 'Each auditor writes a separate report.'],
      'The board of the company',
      ['The Central Government only', 'Skipped the company.', 'The company files the report after receiving it.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A company makes paper (turnover ₹ 25 crore) and runs a travel agency (turnover ₹ 45 crore). It is no small enterprise. For which business does it need cost records this year?',
    conventions: ['Cost records are needed from an overall turnover of ₹ 35 crore in the year before, as in December 2026.'],
    hints: ['Which turnover counts for the limit?', 'Which business is on a list?'],
    working: 'The overall turnover is 25 + 45 = ₹ 70 crore, which reaches ₹ 35 crore. Paper is on the list of non-regulated sectors, and a travel agency is on neither list. So records are needed for paper.',
    explanation: 'For paper only.',
    choices: [
      ['For neither, as paper is below ₹ 35 crore', 'Compared the wrong turnover.', 'The overall turnover counts for the records.', 'key'],
      ['For both, as they are ₹ 70 crore together', 'Extended the duty to all products.', 'Only listed products are covered.'],
      ['For the travel agency, as it is above ₹ 35 crore', 'Took the larger business.', 'A travel agency is on neither list.'],
      'For paper only, as the overall turnover counts',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'The board of Tapi Tyres Ltd. appoints the cost auditor for 2026-27 on 15 September 2026. Until which day is the notice in Form CRA-2 due?',
    conventions: ['The financial year begins on 1 April. The day of the meeting and 1 April are not counted.', 'The law is taken as in December 2026.'],
    hints: ['30 days from the meeting, or 180 days from the start?', 'Whichever is earlier.'],
    working: '30 days from 15 September 2026 end on 15 October 2026. 180 days from 1 April 2026 end on 28 September 2026. The earlier date counts.',
    explanation: 'The notice is due by 28 September 2026.',
    choices: [
      ['15 October 2026', 'Counted 30 days from the meeting only.', 'The 180 days end earlier.', 'key'],
      '28 September 2026',
      ['30 September 2026', 'Counted 15 days from the meeting.', '15 days are for the auditor of the accounts.'],
      ['14 November 2026', 'Counted 60 days from the meeting.', 'The rule names 30 days.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Meera holds a certificate of practice as a cost accountant and is also a chartered accountant. Company X has appointed Meera as the auditor of its accounts. Which office can Meera take in addition?',
    hints: ['Which bar is tied to the same company?'],
    working: 'Section 148(3) bars the auditor under section 139 from the cost audit of the same company. The bar does not touch another company to which Meera has no tie. Internal audit and the keeping of records for Company X are barred services under section 144.',
    explanation: 'Meera can be cost auditor of another company, if no other bar exists.',
    choices: [
      ['Cost auditor of Company X, as Meera is qualified', 'Looked at the qualification only.', 'The auditor of the accounts is barred in the same company.', 'key'],
      ['Internal auditor of Company X, as this is no audit by law', 'Overlooked section 144.', 'Internal audit is a barred service.'],
      'Cost auditor of Company Y, to which Meera has no tie',
      ['Keeper of the cost records of Company X, for a fee', 'Let the auditor keep the client’s records.', 'Keeping books and records is a barred service.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A sugar mill with an overall turnover of ₹ 90 crore, all from sugar, exports 76% of it and is paid in foreign exchange. What is right for this year?',
    conventions: ['Limits as in December 2026 for regulated sectors. Audit: ₹ 50 crore overall and ₹ 25 crore from the listed products, or more.'],
    hints: ['Are the limits reached?', 'Is there a ground that frees the mill?'],
    working: 'The limits are reached. But exports in foreign exchange exceed 75% of the revenue, so rule 4(3) frees the mill from the audit. The duty to keep cost records remains.',
    explanation: 'It keeps cost records, and the audit is not due.',
    choices: [
      'It keeps cost records, and no audit is due',
      ['It keeps cost records, and the audit is due', 'Overlooked the share of exports.', 'Above 75% the audit is not due.', 'key'],
      ['It keeps no cost records, and no audit is due', 'Dropped the records as well.', 'The rule frees from the audit only.'],
      ['It keeps cost records for the 24% sold at home', 'Divided the records.', 'The records cover the whole product.'],
    ],
  },
];

const glossary = [
  { term: 'Cost records', definition: 'Books on the use of material, labour and other items of cost for a product or service.' },
  { term: 'Cost audit', definition: 'An independent examination of cost records, with an opinion on them.' },
  { term: 'Cost auditor', definition: 'A cost accountant in practice who is appointed by the board to audit the cost records.' },
  { term: 'Cost auditing standards', definition: 'Rules of the profession on how a cost audit is made. Every cost auditor has to follow them.' },
  { term: 'Regulated sector', definition: 'In the cost records rules, one of the six groups on the first list, such as electricity or drugs.' },
  { term: 'Overall turnover', definition: 'The turnover of a company from all its products and services.' },
  { term: 'Micro or small enterprise', definition: 'An enterprise within the lower limits of investment and turnover of the law on such enterprises.' },
  { term: 'Special economic zone', definition: 'An area with rules of its own that is meant to promote exports.' },
  { term: 'Captive power plant', definition: 'A plant that makes electricity mainly for the use of its owner.' },
  { term: 'Certificate of practice', definition: 'The permission of an Institute to a member to offer services to the public.' },
  { term: 'Ratify', definition: 'To approve something afterwards.' },
  { term: 'Margin', definition: 'Selling price less cost.' },
  { term: 'XBRL', definition: 'An electronic language for business reports that computers can read.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Cost audit',
    summary: 'Which companies keep cost records and which need a cost audit, who may be cost auditor, how the board appoints and removes one, and the forms and dates of notice, report and filing.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: records first, then the audit',
    cards: 'Cards: lists, limits, forms',
    know: ['Name the audit, the list, the form', ['which-audit-asks-this', 'which-list', 'which-form'], [1]],
    practise: ['Who does what?', ['who-does-what', 'true-of-cost-audit', 'tf-office-and-report']],
    guided: ['Records, exports and persons', ['cost-record-cases', 'share-of-exports', 'may-this-person-be-cost-auditor'], [5]],
    medium: ['Dates, fee and removal', ['last-day-of-the-step', 'vacancy-fee-and-removal', 'uses-of-a-cost-audit'], [2]],
    more: ['Rights and duties at work', ['rights-and-duties-at-work', 'share-of-exports', 'last-day-of-the-step', 'may-this-person-be-cost-auditor']],
    complexWritten: [3, 4],
  }),
  glossary,
});
