/** U18 Reporting under the Companies Act, and CARO: the topic pack, a theory topic built on section 143, rule 11 and the Order of 2020. */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U18';

const concepts: Concept[] = [
  { id: 'c1', title: 'What section 143 asks', oneLiner: 'Six inquiries, the opinion, and answers that stand in every report.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'What rule 11 adds', oneLiner: 'Litigations, foreseeable losses, investor fund, funds passed on, dividend, audit trail.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'To whom CARO 2020 applies', oneLiner: 'To every company except those on a short list of exceptions.', links: ['c4', 'c2'] },
  { id: 'c4', title: 'CARO: assets and loans given', oneLiner: 'Title deeds, stock checks, bank statements, loans that go round in circles.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'CARO: dues and money raised', oneLiner: 'Were taxes and loans paid in time, and was money used as promised?', links: ['c4', 'c6'] },
  { id: 'c6', title: 'CARO: conduct and survival', oneLiner: 'Fraud, related parties, cash losses, resignation, ability to pay, group remarks.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'What the answers mean for the report', oneLiner: 'An unfavourable answer needs a reason. It changes the opinion only if the accounts are wrong.', links: ['c6', 'c1'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'To the audit report of which company does CARO 2020 NOT apply?',
    hints: ['Which kinds of company are named in the list of exceptions?'],
    working: 'The Order leaves out banks, insurers, section 8 companies, one person companies, small companies and private companies within three limits.',
    explanation: 'It does not apply to a company licensed under section 8.',
    choices: [
      ['A listed company that makes cement', 'Took a listing for an exception.', 'Listed companies are covered.'],
      ['An unlisted public company that runs hotels', 'Thought that the Order is for listed companies.', 'Unlisted public companies are covered too.', 'key'],
      'A company licensed under section 8 to run schools',
      ['A foreign company with an office in India', 'Thought that the Order stops at the border.', 'It names foreign companies as covered.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The title deed of a company’s land is in the name of a former director. The company controls the land and shows it properly in its accounts. How does this appear in the audit report?',
    hints: ['Does a clause of CARO ask for it? Are the accounts wrong?'],
    working: 'Clause (i)(c) asks for title deeds that are not in the company’s name. No figure and no note is wrong, so the opinion stays.',
    explanation: 'With details under clause (i) of CARO, and a clean opinion.',
    choices: [
      ['With a qualified opinion, but not under CARO', 'Changed the opinion for accounts that are right.', 'The land is shown properly.', 'key'],
      'With details under clause (i) of CARO, and a clean opinion',
      ['With an adverse opinion and a report to the police', 'Went far too far.', 'A deed in an old name is no proof of an offence.'],
      ['Not at all, since the company controls the land', 'Overlooked the clause.', 'The Order asks for the details of such deeds.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**More than an opinion**',
      '“True and fair” is the heart of the audit report. But members, banks and the state want to know more. Is the stock counted? Are taxes paid? Has a director lost the right to sit on the board? So the law gives the auditor a list of questions. There are three layers:',
      '',
      '- **Section 143 of the Companies Act**: for every company.',
      '- **Rule 11** of the Companies (Audit and Auditors) Rules, 2014: also for every company.',
      '- **CARO 2020**, the Companies (Auditor’s Report) Order: for all companies except those on its list of exceptions. The Central Government issued it under section 143(11). It applies to years that begin on or after 1 April 2021.',
      '',
      '**Section 143(1)** is special. The auditor inquires into six matters, such as secured loans, mere book entries, personal expenses charged to revenue, and shares allotted for cash. The report speaks of them **only if there is something to say**. The answers under section 143(3) are given **always**.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Answers that stand in the report of every company',
      head: ['Section 143(3)', 'Rule 11'],
      rows: [
        ['All information and explanations obtained?', 'Effect of pending litigations disclosed?'],
        ['Proper books kept? Returns and audit reports from branches received and dealt with?', 'Material foreseeable losses on long-term contracts provided for?'],
        ['Statements in agreement with the books, and with the accounting standards?', 'Any delay in payments to the Investor Education and Protection Fund?'],
        ['Matters that harm the working of the company? Adverse remarks on the accounts kept?', 'Funds passed on through intermediaries: what does the management state, and does it stand up to tests?'],
        ['Any director disqualified under section 164(2)?', 'Dividend in line with section 123?'],
        ['Internal financial controls in place and working? (some private companies are exempt)', 'Software with an audit trail, on all year, not tampered with, preserved?'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Does CARO 2020 apply?',
    steps: [
      { title: 'Is it named as an exception?', md: 'A bank, an insurer, a section 8 company or a one person company: **no CARO**.' },
      { title: 'Is it a small company?', md: 'A private company that is no holding or subsidiary company, with paid-up capital up to ₹ 10 crore **and** turnover of the year before up to ₹ 100 crore (limits since 1 December 2025): **no CARO**.' },
      { title: 'Is it a private company within three limits?', md: 'A public company must not be its holding company or its subsidiary. Capital with reserves up to ₹ 1 crore on the balance sheet date, bank borrowings up to ₹ 1 crore on **every** day of the year, total revenue up to ₹ 10 crore. All three kept: **no CARO**.' },
      { title: 'All others', md: 'CARO applies. In the report on **consolidated** accounts, only clause (xxi) is used.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'The clauses of CARO 2020 in short',
      head: ['Clause', 'What the auditor states'],
      rows: [
        ['(i) Property, plant, equipment, intangibles', 'Records, physical checks, title deeds, revaluation by a registered valuer, benami proceedings'],
        ['(ii) Inventory', 'Counts and their coverage, differences of 10% or more in a class, quarterly statements to banks if limits are above ₹ 5 crore'],
        ['(iii), (iv) Investments, loans, guarantees', 'Amounts, terms, overdue for more than 90 days, renewed loans, loans on demand; sections 185 and 186'],
        ['(v), (vi) Deposits, cost records', 'Rules on deposits kept? Cost records made?'],
        ['(vii) Statutory dues', 'Regular? Undisputed arrears of more than six months; disputed dues with the forum'],
        ['(viii) Unrecorded income', 'Income admitted in a tax case: now in the books?'],
        ['(ix), (x) Loans taken, money raised', 'Defaults, wilful defaulter, use of term loans, short-term funds used for long-term purposes, public issues, private placement'],
        ['(xi) Fraud', 'Fraud by or on the company, reports in Form ADT-4, whistle-blowers'],
        ['(xii) to (xvi)', 'Nidhi rules, related parties, internal audit, non-cash dealings with directors, registration with the Reserve Bank'],
        ['(xvii) to (xix)', 'Cash losses, resignation of auditors, ability to pay the debts of the next year'],
        ['(xx), (xxi)', 'Unspent money for social responsibility; remarks in the CARO reports of group companies'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: one company, four findings',
    md: [
      'Meenakshi Castings Ltd. is an unlisted public company. The audit for the year to 31 March 2026 brings up four points:',
      '',
      '- **Stock.** Castings of ₹ 50 lakh in the books, ₹ 42 lakh counted: a shortage of 16%. The books were corrected. Clause (ii) mentions the difference and says that it was dealt with. The opinion stays clean.',
      '- **Dues.** Provident fund of ₹ 6 lakh, payable on 15 July 2025, is still unpaid. On 31 March it is more than six months old. Clause (vii)(a) states ₹ 6 lakh.',
      '- **Loan.** A term loan for a furnace paid for a director’s flat, which is now shown as an advance. Clause (ix)(c) states the amount and its use. Clause (xiii) looks at the dealing with a related party.',
      '- **Audit trail.** The edit log was off in April. This is no matter of CARO. It is stated under rule 11(g).',
      '',
      'None of these answers alone makes the accounts wrong. If the stock had **not** been corrected, and the shortage were material, the opinion would have to be qualified as well.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**How the answers are written**',
      '- A negative or qualified answer under section 143 needs its **reasons** (section 143(4)). An unfavourable answer under CARO needs its **basis**.',
      '- If the auditor cannot form an opinion on a clause, the report says so and gives the reasons.',
      '- A CARO answer changes the **opinion** only if the accounts are materially wrong or evidence is missing.',
      '',
      '**Fraud has a second path.** If the auditor has reason to believe that officers or employees have committed a fraud of ₹ 1 crore or more, section 143(12) asks for a report to the Central Government in Form ADT-4. A smaller fraud is reported to the audit committee or the board. Clause (xi) of CARO informs the members in both cases.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does CARO leave out small companies?**',
      'Each answer costs audit time, and the client pays for it. In a small private company the owners often run the business themselves and know whether the stock was counted. In a large company the owners are far away. For them, and for the banks, the answers are worth their price.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Section 143(1)', 'Six matters into which the auditor inquires. The report mentions them only if a comment is needed.', 'Personal expenses charged to revenue.', 'Reporting on them every year although all is well.'),
  card('c1', 'Section 143(3)', 'Answers that stand in every report: information, books, agreement with the books, standards, directors, controls and more.', '“Proper books of account have been kept.”', 'Leaving out an answer because all is well.'),
  card('c1', 'Section 143(4)', 'A negative or qualified answer needs the reasons in the report.', 'Books of one branch lost: the report says why the answer is “no”.', 'Giving the reasons to the board only.'),
  card('c2', 'Rule 11', 'Litigations, foreseeable losses, investor fund, funds through intermediaries, dividend, audit trail.', 'Two court cases with their effect in the notes.', 'Thinking that it is only for listed companies.'),
  card('c2', 'Audit trail in the report', 'Did the software have an edit log, did it run all year for all transactions, was it not tampered with, and is it preserved? The duty to use such software holds for years from 1 April 2023.', 'A log switched off in April is reported.', 'Looking at the last day of the year only.'),
  card('c3', 'CARO 2020', 'The Companies (Auditor’s Report) Order, 2020, issued under section 143(11), for years that begin on or after 1 April 2021.', 'Used in the report for the year to 31 March 2026.', 'Taking it for a Standard on Auditing.'),
  card('c3', 'Companies left out by CARO', 'Banks, insurers, section 8 companies, one person companies, small companies, private companies within three limits.', 'A life insurance company.', 'Leaving out all private companies.'),
  card('c3', 'The three limits for a private company', 'Capital with reserves ₹ 1 crore, bank borrowings ₹ 1 crore on any day, revenue ₹ 10 crore. It must have no public holding or subsidiary company.', 'Overdraft of ₹ 1.4 crore for one week: CARO applies.', 'Testing the borrowings at the year end only.'),
  card('c4', 'Clause (i): title deeds', 'Immovable property not held in the company’s name is listed with holder, period and reason. Properly signed leases are left out.', 'A warehouse in the name of a director.', 'Reporting only disputed deeds.'),
  card('c4', 'Clause (ii): inventory', 'Counts at reasonable intervals, their coverage, and differences of 10% or more in a class.', 'Yarn: 16% less than in the books.', 'Testing the inventory as one sum.'),
  card('c4', 'Quarterly statements to banks', 'With working capital limits above ₹ 5 crore on current assets, the statements are compared with the books.', 'Bank told ₹ 6 crore of debtors, books show ₹ 4 crore.', 'Checking the statement of March only.'),
  card('c4', 'Loans that never come back', 'Clause (iii) asks for loans that fell due and were renewed, extended or settled by fresh loans.', 'A new loan of ₹ 2 crore pays off the old one.', 'Taking such a loan for repaid.'),
  card('c5', 'Clause (vii): statutory dues', 'Undisputed arrears of more than six months are stated in money; disputed dues with amount and forum.', 'Provident fund due on 15 July, unpaid on 31 March.', 'Taking a letter of protest for a dispute.'),
  card('c5', 'Clause (ix): loans taken', 'Defaults, a declaration as wilful defaulter, use of term loans, short-term funds for long-term purposes, funds for group companies.', 'Cash credit used for a building.', 'Leaving out a default that was made good before the year end.'),
  card('c6', 'Clause (xvii): cash losses', 'Cash losses of this year and of the year before, with the amounts. Expenses that need no cash are taken out of the loss.', 'Loss ₹ 57 lakh, depreciation ₹ 26 lakh: cash loss ₹ 31 lakh.', 'Reporting the net loss.'),
  card('c6', 'Clause (xix): ability to pay', 'Does a material uncertainty exist whether liabilities on the balance sheet date can be met within one year?', 'Judged from ratios, ageing, expected receipts and plans of the board.', 'Reading it as a promise.'),
  card('c6', 'Clause (xxi): group accounts', 'Names the companies and the paragraphs with adverse remarks in their CARO reports.', 'The only clause used for consolidated accounts.', 'Answering all the clauses for the group.'),
  card('c7', 'CARO answer and audit opinion', 'An unfavourable answer needs its basis. The opinion changes only if the accounts are materially wrong or evidence is missing.', 'Dues paid late but shown properly: clean opinion.', 'Qualifying the opinion for each unfavourable answer.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Rohini Pvt. Ltd. is a subsidiary of a listed company. Capital with reserves is ₹ 60 lakh, bank borrowings never passed ₹ 40 lakh, and revenue is ₹ 5 crore. Does CARO 2020 apply to its audit report?',
    hints: ['Can a subsidiary be a small company?', 'For which private companies are the three limits meant?'],
    working: 'A subsidiary is never a small company. The exception with three limits is closed to a subsidiary of a public company. So its small size does not help.',
    explanation: 'It applies, since the holding company is a public company.',
    choices: [
      'It applies, since the holding company is a public company',
      ['It does not apply, since all three limits are kept', 'Overlooked the condition on the holding company.', 'The limits are only for private companies without a public holding or subsidiary company.', 'key'],
      ['It does not apply, since this is a small company', 'Went by size alone.', 'The definition leaves out holding and subsidiary companies.'],
      ['It applies, since every private company is covered', 'Reached the answer for a wrong reason.', 'Many private companies are left out.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'GST of ₹ 9 lakh, payable on 20 December 2025, is unpaid on 31 March 2026 and not in dispute. What does the auditor state under clause (vii)(a)?',
    hints: ['Two questions: is the company regular? And how old are the arrears?'],
    working: 'The company is not regular in paying its dues. But the amount is only a little over three months old, and the clause asks for the amount of arrears of more than six months.',
    explanation: 'That dues are not paid regularly, but none of this is older than six months.',
    choices: [
      ['That arrears of ₹ 9 lakh are more than six months old', 'Overlooked the age of the debt.', 'From 20 December to 31 March are a little over three months.', 'key'],
      ['That all dues have been paid regularly in the year', 'Passed over a due that is unpaid.', 'It was payable in December and is still open.'],
      ['That ₹ 9 lakh are disputed, with the name of the forum', 'Took an unpaid due for a dispute.', 'Nobody has appealed.'],
      'That dues are not paid regularly, but none of this is older than six months',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Which of these does the auditor report under rule 11, for every company?',
    hints: ['Think of the software in which the books are kept.'],
    working: 'Rule 11(g) deals with the audit trail. The other three matters stand in clauses of CARO 2020.',
    explanation: 'Whether the audit trail of the accounting software ran all year.',
    choices: [
      ['Whether title deeds are held in the company’s name', 'Took a matter of CARO.', 'It is clause (i) of the Order.', 'key'],
      ['Whether the company is a declared wilful defaulter', 'Took a matter of CARO.', 'It is clause (ix) of the Order.'],
      'Whether the audit trail of the accounting software ran all year',
      ['Whether cash losses were made in the last two years', 'Took a matter of CARO.', 'It is clause (xvii) of the Order.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The count of spares showed ₹ 27 lakh against ₹ 30 lakh in the books. For all inventory together the difference was 3%. The books were corrected. What does clause (ii)(a) ask for?',
    hints: ['Is the share measured for the class or for the whole?'],
    working: 'The shortage in the class “spares” is ₹ 3 lakh of ₹ 30 lakh, or 10%. The clause covers 10% **or more** in each class.',
    explanation: 'A mention of the difference in spares, and that it was dealt with.',
    choices: [
      ['No mention, since the difference is only 3% in all', 'Tested the whole inventory.', 'The test is made for each class.', 'key'],
      'A mention of the difference in spares, and that it was dealt with',
      ['A qualified opinion, since stock was missing', 'Took a corrected error for a misstatement.', 'The accounts now show what was counted.'],
      ['No mention, since the limit is passed only above 10%', 'Read “10% or more” as “more than 10%”.', 'Exactly 10% is included.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In August an accountant of a company took ₹ 1 crore 60 lakh. The auditor found out in the course of the audit. Where does the auditor report it?',
    hints: ['The amount matters for one path. The other path has no lower limit.'],
    working: 'The amount is ₹ 1 crore or more, so section 143(12) asks for a report to the Central Government. Clause (xi) of CARO informs the members about any fraud noticed in the year.',
    explanation: 'To the Central Government in Form ADT-4, and under clause (xi) of CARO.',
    choices: [
      ['Only to the audit committee, as an internal matter', 'Used the path for smaller amounts.', 'Below ₹ 1 crore it goes to the audit committee or the board.'],
      ['Only under clause (xi), since CARO covers fraud', 'Left out section 143(12).', 'CARO does not replace the report to the Government.', 'key'],
      ['Only to the Central Government, to keep it from the members', 'Left out the members.', 'Clause (xi) asks for the nature and the amount.'],
      'To the Central Government in Form ADT-4, and under clause (xi) of CARO',
    ],
  },
];

const glossary = [
  { term: 'CARO 2020', definition: 'The Companies (Auditor’s Report) Order, 2020, which asks the auditors of many companies for statements on named matters.' },
  { term: 'Clause', definition: 'One numbered question of the Order. CARO 2020 has clauses (i) to (xxi).' },
  { term: 'Small company', definition: 'A private company, other than a holding or subsidiary company, within the limits of the Act for paid-up capital and turnover.' },
  { term: 'Title deed', definition: 'The document that proves who owns land or a building.' },
  { term: 'Benami property', definition: 'Property held in the name of one person while another has paid for it and enjoys it.' },
  { term: 'Statutory dues', definition: 'Amounts owed under a law, such as GST, provident fund and income tax.' },
  { term: 'Wilful defaulter', definition: 'A borrower whom a lender has declared to be able to pay but unwilling, or to have misused the loan.' },
  { term: 'Cash loss', definition: 'The net loss before expenses that need no cash, such as depreciation.' },
  { term: 'Whistle-blower', definition: 'A person who reports a wrong inside an organisation.' },
  { term: 'Audit trail', definition: 'The log of accounting software that shows each entry and each change to it.' },
  { term: 'Investor Education and Protection Fund', definition: 'A public fund that receives dividends and other amounts that investors have not claimed for years.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Reporting under the Companies Act, and CARO',
    summary: 'The questions that section 143 and rule 11 put to the auditor of every company, the companies to which CARO 2020 applies, what its clauses ask about assets, dues, loans, conduct and survival, and when such an answer changes the opinion on the accounts.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: more than an opinion',
    cards: 'Cards: section 143, rule 11, CARO',
    know: ['Know the questions', ['true-of-section-143', 'tf-section-143', 'true-of-rule-11', 'outside-the-order'], [3]],
    practise: ['Clauses of the Order', ['which-asset-clause', 'match-later-clauses', 'true-of-the-answers']],
    guided: ['Which rule asks?', ['which-rule-asks', 'scope-of-the-order'], [4]],
    medium: ['Cases under rule 11 and CARO', ['rule-11-cases', 'assets-and-loans-given', 'dues-and-money-raised'], [2]],
    more: ['Conduct, survival, limits', ['conduct-and-survival', 'match-limits', 'which-rule-asks']],
    complexWritten: [1, 5],
  }),
  glossary,
});
