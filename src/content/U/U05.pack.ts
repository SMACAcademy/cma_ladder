/**
 * U05 Internal audit, and internal financial controls: the topic pack, a theory topic with limits from company law.
 * The limits stand in `U05.law.ts`, with their sources; lesson, cards and templates read them from there.
 */
import { EXEMPT, LIMITS } from '@/generators/U/U05.law';
import { fact } from '../facts';
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U05';

const concepts: Concept[] = [
  { id: 'c1', title: 'What internal audit is', oneLiner: 'A review from within, of operations, risks, compliance and accounts, all through the year.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Companies that must have it', oneLiner: 'Listed companies always; others by capital, turnover, bank borrowings or deposits.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Who does it, and who directs it', oneLiner: 'An accountant or other professional, employed or not. The board or audit committee fixes the scope.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Beside the statutory auditor', oneLiner: 'Different aim, appointment and report. The work can be used after it has been judged.', links: ['c3', 'c1'] },
  { id: 'c5', title: 'Internal financial controls', oneLiner: 'Orderly work, policies, safe assets, no fraud, correct books, timely reports.', links: ['c6', 'c1'] },
  { id: 'c6', title: 'Who reports on the controls', oneLiner: 'Directors under section 134, the auditor under section 143, with some private companies exempt.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'Risk-based internal audit', oneLiner: 'Time goes where loss is likely and large: plan, test, report, follow up.', links: ['c1', 'c5'] },
];

/** The limits of a small company in force in December 2026, in ₹ crore. */
export const SMALL = { capital: fact('smallCompanyPaidUpMaxCrore', '2026-12-24'), turnover: fact('smallCompanyTurnoverMaxCrore', '2026-12-24') };

/** The worked example, in ₹ crore, for the preceding financial year. */
export const EXAMPLE = {
  P: { kind: 'private', capital: 80, turnover: 150, borrowings: 60, deposits: 0 },
  Q: { kind: 'public', capital: 20, turnover: 90, borrowings: 40, deposits: 30 },
  R: { kind: 'private', capital: 5, turnover: 60, borrowings: 130, deposits: 0 },
  S: { kind: 'listed', capital: 12, turnover: 30, borrowings: 5, deposits: 0 },
} as const;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A listed company has a turnover of ₹ 15 crore, a small capital, and no loans or deposits. Must it have an internal auditor?',
    hints: ['For which kind of company is there no limit at all?'],
    working: 'Rule 13 names every listed company, without any limit. The figures matter only for unlisted companies.',
    explanation: 'Every listed company must have an internal auditor.',
    choices: [
      ['No, since its turnover is far below ₹ 200 crore', 'Used a limit that is meant for unlisted companies.', 'A listed company needs one whatever its size.', 'key'],
      'Yes, since every listed company must have one',
      ['No, since it has neither loans nor deposits', 'Looked for limits where none are needed.', 'Being listed is enough.'],
      ['Yes, since every company of any kind must have one', 'Went too far.', 'Many unlisted companies need not have one.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Who lays down the internal financial controls of a listed company, and who reports on them to the members as an outsider?',
    hints: ['One side governs, the other gives an opinion.'],
    working: 'Section 134(5) makes the directors state that they laid down the controls. Section 143(3)(i) makes the auditor report whether they are adequate and work.',
    explanation: 'The directors lay them down, and the statutory auditor reports on them.',
    choices: [
      ['The statutory auditor lays them down, and the directors report', 'Turned the two round.', 'The auditor would then judge work done by the auditor.', 'key'],
      ['The members lay them down, and the audit committee reports', 'Named two bodies with other tasks.', 'Members do not run the company.'],
      ['The internal auditor lays them down, and the Registrar reports', 'Named the wrong pair.', 'The internal auditor reviews them. The Registrar has no part in it.'],
      'The directors lay them down, and the statutory auditor reports',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The board’s own eyes**',
      'A board meets a few times a year. It cannot walk through forty branches. An **internal auditor** can, and tells the board what is really going on. Internal audit is an independent review **from within**. It gives assurance and advice on operations, risks, compliance and accounts, and it goes on **through the year**.',
      '',
      'Independent here means: free from the **activities that are reviewed**. So an internal auditor approves no payments, keeps no stock, and reports to the board or the audit committee, not to the head of the department under review.',
      '',
      '**Who does it?** Section 138 of the Companies Act, 2013 names a chartered accountant, a cost accountant, or another professional chosen by the board. It may be a person, a firm or a body corporate, employed by the company or not. The audit committee or the board fixes scope, timing and method together with the internal auditor. One person is barred: the **statutory auditor** may not also be the internal auditor (section 144).',
      '',
      '**How is it planned?** Modern internal audit is **risk-based**. Risk has two sides: how likely is an event, and how much harm would it do? Areas are rated, and time goes to the highest ones. Then come the field work, the report with the findings in order of weight, and the **follow-up**: has the weak point really been put right? The older kind of internal audit goes round by a fixed calendar and looks for breaches of rules. An area with a new and large risk may then have to wait for years.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Which companies must have an internal auditor? (preceding financial year)',
      head: ['Ground', 'Listed', 'Unlisted public', 'Private'],
      rows: [
        ['By its kind alone', 'Always', 'No', 'No'],
        ['Paid-up share capital', 'Not needed', `₹ ${LIMITS.capital} crore or more`, 'Does not count'],
        ['Turnover', 'Not needed', `₹ ${LIMITS.turnover} crore or more`, `₹ ${LIMITS.turnover} crore or more`],
        ['Loans from banks or public financial institutions, at any time', 'Not needed', `More than ₹ ${LIMITS.borrowings} crore`, `More than ₹ ${LIMITS.borrowings} crore`],
        ['Deposits, at any time', 'Not needed', `₹ ${LIMITS.deposits} crore or more`, 'Does not count'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: four companies',
    md: [
      'Which of these companies must appoint an internal auditor? The figures are those of the preceding financial year.',
      '',
      '- **P**: a private company. Its capital is large, but capital does not count for a private company. Turnover (150) and bank loans (60) are below the limits. **Not required.**',
      '- **Q**: an unlisted public company. Capital, turnover and loans are low, but deposits of 30 are above 25. One ground is enough. **Required.**',
      '- **R**: a private company with bank loans of 130 in August, repaid by March. The highest amount in the year counts. **Required.**',
      '- **S**: a small company, but listed. **Required.**',
    ].join('\n'),
    table: {
      caption: 'Preceding financial year (₹ crore)',
      head: ['Company', 'Kind', 'Capital', 'Turnover', 'Highest bank loans', 'Highest deposits'],
      rows: Object.entries(EXAMPLE).map(([name, f]) => [name, { private: 'Private', public: 'Unlisted public', listed: 'Listed' }[f.kind], String(f.capital), String(f.turnover), String(f.borrowings), String(f.deposits)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Internal auditor and statutory auditor',
      head: ['Point', 'Internal auditor', 'Statutory auditor'],
      rows: [
        ['Main aim', 'Better controls and operations', 'An opinion on the accounts'],
        ['Appointed by', 'The company, through its board', 'The members, as a rule'],
        ['Who may be one', 'Accountant or other professional, employed or not', 'Chartered accountant in practice, from outside'],
        ['Scope', 'Fixed by the audit committee or the board', 'Fixed by law'],
        ['Reports to', 'Audit committee, board, management', 'Members'],
        ['Time', 'Through the year', 'Mostly around the year end'],
        ['Link', 'The work may be used by the other', 'Judges objectivity, skill and method first (SA 610), and answers alone for the opinion'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Internal financial controls**',
      'Section 134 of the Act explains the term. Internal financial controls are policies and procedures for',
      '- the orderly and efficient conduct of the business, with its policies being followed;',
      '- the safeguarding of assets;',
      '- the prevention and detection of frauds and errors;',
      '- accurate and complete accounting records;',
      '- reliable financial information, ready in time.',
      '',
      'This is **wider** than control over financial reporting alone. A rule against waste of power belongs to the first group, but not to the second.',
      '',
      '**Who has to do what?**',
      '- **Directors of a listed company** state that they laid down such controls, and that these are adequate and work (section 134(5)).',
      '- The **audit committee** evaluates them (section 177). **Independent directors** satisfy themselves that they are robust (Schedule IV).',
      '- The **statutory auditor** reports on the controls **with reference to financial statements**: are they adequate, and do they work (section 143(3)(i))? So both design and operation are tested.',
      '',
      `**Who is exempt from the auditor’s report?** A one person company, a small company, and any other private company whose turnover is below ₹ ${EXEMPT.turnover} crore **and** whose borrowings stayed below ₹ ${EXEMPT.borrowings} crore all through the year. A private company that has not filed its accounts or its annual return loses the exemption.`,
      '',
      `A **small company** is, as a rule, a private company with a paid-up capital of up to ₹ ${SMALL.capital} crore and a turnover of up to ₹ ${SMALL.turnover} crore, if it is neither a holding nor a subsidiary company. These limits were raised in December 2025, so many private companies are now exempt as small ones. The other two limits matter for the rest. Questions here say so when a company is not small.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why can the accounts be right and the controls be wrong?**',
      'Suppose that nobody in a shop checks the bills, and the auditor finds and corrects forty errors in April. The accounts are now right. But next year the errors will come back, and perhaps nobody will find them.',
      '',
      'An opinion on the accounts looks **back**: is this figure right? An opinion on the controls looks at the **machine** that makes the figures. That is why the Act asks for both, and why one can be clean while the other is not.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Internal audit', 'An independent review from within that gives assurance and advice on operations, risks, compliance and accounts.', 'A team visits eight branches and suggests a better way to handle returns.', 'Taking it for a second audit of the yearly accounts.'),
  card('c1', 'Independent, although employed?', 'Yes: free from the activities that are reviewed, and reporting to the board or audit committee.', 'The auditor of the stores does not run the stores.', 'Letting the internal auditor approve payments.'),
  card('c2', 'Section 138: listed companies', 'Every listed company must have an internal auditor, whatever its size.', 'Turnover ₹ 15 crore, but listed: required.', 'Looking for a limit.'),
  card('c2', 'Section 138: unlisted public companies', `Capital ₹ ${LIMITS.capital} crore, turnover ₹ ${LIMITS.turnover} crore, bank loans above ₹ ${LIMITS.borrowings} crore, or deposits ₹ ${LIMITS.deposits} crore. One is enough.`, 'Deposits of ₹ 30 crore in May are enough.', 'Asking for all four at once.'),
  card('c2', 'Section 138: private companies', `Only turnover (₹ ${LIMITS.turnover} crore) and bank loans (above ₹ ${LIMITS.borrowings} crore) count.`, 'Capital of ₹ 80 crore alone does not matter.', 'Using the limits on capital and deposits as well.'),
  card('c2', 'Which year counts for section 138?', 'The preceding financial year. For loans and deposits, the highest amount at any time in it.', 'A loan of ₹ 130 crore in August, repaid by March, counts.', 'Looking only at 31 March.'),
  card('c3', 'Who may be the internal auditor?', 'A chartered accountant, a cost accountant or another professional chosen by the board; a person, a firm or a body corporate; an employee or not.', 'A cost accountant on the staff.', 'Thinking that only an outsider can do it.'),
  card('c3', 'Who fixes the scope of internal audit?', 'The audit committee or the board, after talking it over with the internal auditor.', 'Areas and dates are agreed in April.', 'Naming the statutory auditor.'),
  card('c4', 'Can one person hold both offices?', 'No. Section 144 forbids the statutory auditor to do the internal audit.', 'A low fee does not change this.', 'Thinking that the audit committee can allow it.'),
  card('c4', 'SA 610: three questions', 'Is the internal audit objective? Is it skilled? Does it work in a disciplined way?', 'Two reports were withdrawn on request: not objective.', 'Using the work unread.'),
  card('c5', 'Internal financial controls', 'Policies and procedures for orderly work, following policies, safe assets, no fraud or error, correct books and timely information.', 'Section 134 explains the term.', 'Reading “financial” as “the cash book only”.'),
  card('c5', 'Two halves of a control', 'Design: is it suitable? Operation: was it used all through?', 'An excellent manual that nobody follows fails the second test.', 'Testing only the manual.'),
  card('c5', 'Material weakness', 'A gap in control through which a material misstatement may not be prevented or found in time.', 'One person enters, approves and pays.', 'Waiting for a proved loss.'),
  card('c6', 'Section 134 and section 143', 'Directors of a listed company state that controls were laid down, are adequate and work. The auditor reports on those with reference to financial statements.', 'Directors make the statement, the auditor tests it.', 'Letting the auditor lay down the controls.'),
  card('c6', 'Exempt from the auditor’s report on controls', `One person and small companies; other private companies with turnover below ₹ ${EXEMPT.turnover} crore and borrowings below ₹ ${EXEMPT.borrowings} crore. Filings must be in order.`, 'Turnover ₹ 38 crore, highest loan ₹ 9 crore: exempt.', 'Taking one of the two limits as enough.'),
  card('c7', 'Older or risk-based internal audit?', 'Older: a fixed calendar and a search for broken rules. Risk-based: the rated risks fix the order, and the board is told how they are managed.', 'A new warehouse with a flood risk is visited first.', 'Thinking that a risk-based audit tests no transactions.'),
  card('c7', 'Risk-based internal audit', 'Areas are rated by the chance and the effect of what may go wrong, and time goes to the highest.', 'The only furnace comes before the canteen.', 'Giving every area the same number of days.'),
  card('c7', 'Four stages of an internal audit', 'Planning, field work, reporting, follow-up.', 'Six months later: was the lock fitted?', 'Stopping at the report.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'An unlisted public company had these figures in the preceding year: capital ₹ 49 crore, turnover ₹ 199 crore, bank loans ₹ 40 crore on 31 March after ₹ 112 crore in July, deposits ₹ 24 crore. Must it appoint an internal auditor?',
    hints: ['For which grounds does “at any time” matter?'],
    working: 'Capital, turnover and deposits are all just below their limits. Bank loans were above ₹ 100 crore in July. The rule looks at any point of time in the preceding year.',
    explanation: 'Yes, because bank loans were above ₹ 100 crore at one time in the year.',
    choices: [
      ['No, since bank loans were only ₹ 40 crore on 31 March', 'Looked at the last day only.', 'For loans the highest amount in the year counts.', 'key'],
      ['No, since every figure is below its limit', 'Overlooked the figure of July.', '₹ 112 crore is above the limit.'],
      ['Yes, since three figures are very close to their limits', 'Took close for reached.', 'A limit is reached or it is not.'],
      'Yes, since bank loans were above ₹ 100 crore at one time',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The statutory auditor of Meghna Dyes Ltd. repeats ten of the tests made by the internal auditors, finds all of them sound, and uses the rest. Which statement is right?',
    hints: ['What may be shared, and what may not?'],
    working: 'SA 610 lets the statutory auditor use such work after judging objectivity, skill and method, and after testing some of it. The responsibility for the opinion is not shared.',
    explanation: 'This is allowed, and the statutory auditor still answers alone for the opinion.',
    choices: [
      ['This is allowed, and both auditors now answer for the opinion', 'Shared what cannot be shared.', 'The opinion is signed by the statutory auditor alone.', 'key'],
      'This is allowed, and the statutory auditor answers alone for the opinion',
      ['This is forbidden, as all the tests must be repeated', 'Asked for too much.', 'Testing some of the work is enough to judge it.'],
      ['This is forbidden, as internal auditors are paid by the company', 'Took pay for the test of objectivity.', 'What matters is to whom they report and how free they are.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'Which aim of internal financial controls does a vault with two keys serve most directly?',
    hints: ['What is the vault for?'],
    working: 'The vault protects gold or cash from theft. Two keys mean that nobody can open it alone.',
    explanation: 'Safeguarding of assets.',
    choices: [
      'Safeguarding of assets',
      ['Complete accounting records', 'Took a lock for an entry in the books.', 'The vault writes nothing down.', 'key'],
      ['Timely financial information', 'Chose the aim on reports.', 'The vault has no effect on their date.'],
      ['Orderly closing of the accounts', 'Chose a task of the accounts office.', 'The vault protects things.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A private company, neither small nor a one person company, has a turnover of ₹ 44 crore and borrowings that never passed ₹ 21 crore. It did not file its accounts with the Registrar. Must its auditor report on internal financial controls?',
    hints: ['The figures are one condition. What is the other?'],
    working: `Turnover is below ₹ ${EXEMPT.turnover} crore and borrowings stayed below ₹ ${EXEMPT.borrowings} crore. But the exemption is only for a company that has not defaulted in filing its accounts or its annual return.`,
    explanation: 'Yes, because the default in filing takes the exemption away.',
    choices: [
      ['No, because both figures are below their limits', 'Left out the condition on filing.', 'The exemption is lost by the default.', 'key'],
      ['No, because a private company is exempt in every case', 'Went too far.', 'Limits and filings both matter.'],
      'Yes, because the default in filing takes the exemption away',
      ['Yes, because its borrowings are above their limit', 'Misread the limit.', '₹ 21 crore is below ₹ 25 crore.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'An internal auditor can visit one of two branches. In the first, a loss of ₹ 2 lakh is almost certain. In the second, there is one chance in ten of a loss of ₹ 90 lakh. Which comes first, if risk is taken as chance × loss?',
    hints: ['Multiply for each branch.'],
    working: 'First branch: nearly 1 × ₹ 2 lakh = about ₹ 2 lakh. Second branch: 0.1 × ₹ 90 lakh = ₹ 9 lakh.',
    explanation: 'The second, with about ₹ 9 lakh against ₹ 2 lakh.',
    choices: [
      ['The first, since its loss is almost certain', 'Looked at the chance alone.', 'The size of the loss counts as well.', 'key'],
      'The second, with about ₹ 9 lakh against ₹ 2 lakh',
      ['Either of them, since both have some risk', 'Did not compare.', 'The two products are far apart.'],
      ['Neither, since no loss has happened yet', 'Waited for the damage.', 'Internal audit looks ahead.'],
    ],
  },
];

const glossary = [
  { term: 'Internal audit', definition: 'An independent review from within a business that gives assurance and advice.' },
  { term: 'Internal auditor', definition: 'The person, firm or body corporate appointed to make the internal audit.' },
  { term: 'Audit committee', definition: 'A committee of the board that deals with the accounts, the auditors, controls and risks.' },
  { term: 'Internal financial controls', definition: 'Policies and procedures for orderly work, safe assets, prevention of fraud and error, correct records and timely reliable information.' },
  { term: 'Operating effectiveness', definition: 'Whether a control was really applied, by the right person, all through the period.' },
  { term: 'Material weakness', definition: 'A weakness of control through which a material misstatement may not be prevented or found in time.' },
  { term: 'Risk-based internal audit', definition: 'An internal audit planned by the likelihood and the effect of the risks to the goals of the business.' },
  { term: 'Follow-up', definition: 'A later check whether agreed steps were carried out.' },
  { term: 'Small company', definition: 'A private company within limits of capital and turnover set under the Companies Act.' },
  { term: 'One person company', definition: 'A private company with a single member.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M6',
    unitTitle: 'Basic concepts of auditing',
    title: 'Internal audit, and internal financial controls',
    summary: 'What internal audit is, which companies must have it and who may do it, how it differs from the statutory audit and serves it, what internal financial controls are, who reports on them and who is exempt, and how a risk-based audit is run.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: the board’s own eyes',
    cards: 'Cards: limits, offices, controls',
    know: ['Know internal audit', ['true-of-internal-audit', 'tf-internal-audit', 'match-limits', 'who-does-it']],
    practise: ['Controls, duties and stages', ['true-of-ifc', 'whose-duty-on-ifc', 'which-stage'], [3]],
    guided: ['People, places and risks', ['may-this-person-do-it', 'internal-or-statutory', 'risk-based-plan'], [5]],
    medium: ['The limits of the law', ['must-it-have-an-internal-auditor', 'must-the-auditor-report-on-ifc', 'which-aim-of-ifc']],
    more: ['Two auditors and the controls', ['internal-or-statutory', 'which-aim-of-ifc', 'may-this-person-do-it'], [2]],
    complexWritten: [1, 4],
  }),
  glossary,
});
