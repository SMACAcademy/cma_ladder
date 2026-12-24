/** U19 Reporting on internal financial controls, and the NFRA: the topic pack, a theory topic built on sections 132 and 143(3)(i) and the ICAI guidance. */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U19';

const concepts: Concept[] = [
  { id: 'c1', title: 'The report on controls', oneLiner: 'Adequate, and working, as at the balance sheet date: section 143(3)(i).', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Design and operation', oneLiner: 'Could the control work? Did it work, and for how long?', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Deficiency and material weakness', oneLiner: 'Large enough, likely enough, and found by nothing else.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Which opinion on controls', oneLiner: 'Unmodified, qualified, adverse or disclaimer, apart from the opinion on the accounts.', links: ['c3', 'c1'] },
  { id: 'c5', title: 'What the NFRA is', oneLiner: 'An independent authority that watches standards and auditors: section 132.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Whom the NFRA covers', oneLiner: 'Listed companies, large unlisted public ones, banks, insurers, power and more.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Investigation, penalty, appeal', oneLiner: 'One case only, fines tied to fees, debarment, and an appeal to the tribunal.', links: ['c5', 'c6'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The auditor found a material error, and the company corrected it before the accounts were approved. The company’s own controls had missed it, and they are still weak on 31 March. Which opinions are likely?',
    hints: ['Judge the accounts after the correction. Then judge the controls.'],
    working: 'After the correction the accounts are true and fair. The controls failed to find a material error, which points to a material weakness on 31 March.',
    explanation: 'Accounts: unmodified. Controls: modified.',
    choices: [
      ['Accounts: unmodified. Controls: unmodified', 'Let the corrected accounts heal the controls.', 'The auditor found the error, not the company.', 'key'],
      ['Accounts: modified. Controls: unmodified', 'Exchanged the two.', 'The error in the accounts is gone.'],
      ['Accounts: modified. Controls: modified', 'Let one opinion decide the other.', 'The accounts were corrected.'],
      'Accounts: unmodified. Controls: modified',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Which of these companies does NOT bring its auditor under the NFRA, if the Central Government has made no reference?',
    hints: ['Look for the class that rule 3 does not name.'],
    working: 'Rule 3 names listed companies, large unlisted public companies, and insurance, banking and electricity companies. A small unlisted private trading company is in none of these classes.',
    explanation: 'A small unlisted private trading company.',
    choices: [
      ['A company listed on an exchange', 'Named the first class of rule 3.', 'All listed companies are covered.'],
      'A small unlisted private trading company',
      ['An insurance company that is not listed', 'Thought of listed companies only.', 'Insurance companies are covered at any size.', 'key'],
      ['A company that supplies electricity', 'Overlooked a class of rule 3.', 'Companies that make or supply electricity are covered.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A second opinion in the same report**',
      'Section 143(3)(i) asks the auditor about **internal financial controls** with reference to financial statements: are they **adequate**, and do they **work**? This is an opinion beside the one on the accounts.',
      '- It speaks **as at the balance sheet date**.',
      '- It belongs to the yearly accounts, also to the consolidated ones. Quarterly results do not need it.',
      '- It may stand in an annexure to the audit report.',
      '- **Exempt** are a one person company, a small company, and a private company with a turnover below ₹ 50 crore by the latest audited accounts **and** borrowings from banks, financial institutions or other companies below ₹ 25 crore all through the year. For all three, a default in filing the accounts or the annual return takes the exemption away.',
      '',
      '**Two tests.** First the **design**: could this control prevent or find a material error? A walk-through of one transaction shows it. Then the **operation**: was it really followed, by the right person, long enough? A sample shows it.',
      '',
      'A control that was put right in good time before 31 March can support an unmodified opinion on the controls. For the accounts, the months before that need more tests, as the accounts cover the whole year.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'From a gap to an opinion',
      head: ['Finding', 'What it means', 'Opinion on the controls'],
      rows: [
        ['Deficiency', 'A control is missing or does not find errors in time', 'Unmodified, if no material weakness results'],
        ['Significant deficiency', 'Important enough to tell those charged with governance (SA 265)', 'Unmodified'],
        ['Material weakness in one area', 'A reasonable possibility that a material misstatement passes unnoticed', 'Qualified'],
        ['Material weaknesses all through', 'No part of the accounts is protected', 'Adverse'],
        ['No evidence, or no system that could be judged', 'The auditor cannot form an opinion', 'Disclaimer, with the weaknesses that are known'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: four gaps, one weakness',
    md: [
      'Materiality for Suvarna Fabrics Ltd. is ₹ 30 lakh. Four controls failed. The gaps have nothing to do with one another.',
      '',
      '- **Petty cash** is not checked. The largest possible error is ₹ 1 lakh: a deficiency only.',
      '- **Prices** can be changed by clerks. An error of ₹ 50 lakh is possible, but a monthly review finds wrong prices, and the auditor has tested it: a **compensating control**.',
      '- **Land records** are kept by one person. An error of ₹ 2 crore can be imagined, but no land was bought or sold and the title deeds were seen: the chance is remote.',
      '- **Credit notes** need no approval. ₹ 45 lakh could be hidden, this is reasonably possible, and nothing else would find it: a **material weakness**.',
      '',
      'The guidance asks for a **qualified or adverse** opinion if there is a material weakness. The line between the two is the one that SA 705 draws for the accounts: confined, or pervasive. Here the weakness is confined to one area, and the opinion on the controls is **qualified**. If tests of all large credit notes show that the accounts are right, the opinion on the accounts stays **unmodified**.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The NFRA (section 132)**',
      'The **National Financial Reporting Authority** started on 1 October 2018. It is independent of the accounting profession. It has a chairperson and up to fifteen members, appointed by the Central Government.',
      '- It **recommends** accounting and auditing standards. The Central Government prescribes them.',
      '- It **monitors and enforces** the standards.',
      '- It **oversees the quality** of the work of auditors.',
      '- It **investigates** misconduct of chartered accountants and their firms.',
      '',
      '**Whom it covers (rule 3 of the NFRA Rules, 2018).** The auditors of:',
      '- companies with securities **listed** in India or abroad;',
      '- unlisted **public** companies with paid-up capital of ₹ 500 crore or more, **or** turnover of ₹ 1,000 crore or more, **or** loans, debentures and deposits of ₹ 500 crore or more together, on 31 March of the year before;',
      '- insurance, banking and electricity companies, and companies under a special Act;',
      '- any others that the Central Government **refers** in the public interest;',
      '- foreign subsidiaries and associates of these, with **more than 20%** of the consolidated income or net worth.',
      '',
      'A company stays covered for **three years** after it has left the class.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Investigation, penalty and appeal: section 132(4) and (5)',
      head: ['Point', 'Rule'],
      rows: [
        ['Start', 'By itself, or on a reference of the Central Government'],
        ['Other bodies', 'None may start or continue a case on the same misconduct'],
        ['Powers', 'Those of a civil court: ask for books, summon persons, hear them on oath, inspect'],
        ['Penalty, individual', 'At least ₹ 1 lakh, at most 5 times the fees received'],
        ['Penalty, firm', 'At least ₹ 5 lakh, at most 10 times the fees received'],
        ['Debarment', '6 months to 10 years: no audits, internal audits or valuations under section 247'],
        ['Appeal', 'To the Appellate Tribunal (NCLAT)'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why can controls fail an audit that the accounts pass?**',
      'Think of a driver who reaches home safely with broken brakes. The journey went well, and a report on the journey is good. A report on the car has to be bad, for the next journey may end otherwise. Lenders and members want to know both.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Section 143(3)(i)', 'The auditor states whether internal financial controls with reference to financial statements are adequate and work.', 'An annexure to the audit report, as at 31 March.', 'Taking it for a report on all operations.'),
  card('c1', 'Date of the opinion on controls', 'The balance sheet date.', 'Put right in December, tested until March: unmodified is possible.', 'Judging by the worst month of the year.'),
  card('c1', 'Who is exempt?', 'One person and small companies; private companies with turnover below ₹ 50 crore and borrowings below ₹ 25 crore; filings in order.', 'Turnover ₹ 20 crore, highest loan ₹ 5 crore: exempt.', 'Exempting a small public company.'),
  card('c2', 'Test of design', 'Could the control prevent or find a material error? Tool: a walk-through.', 'One purchase is followed from order to payment.', 'Stopping after the manual.'),
  card('c2', 'Test of operation', 'Was the control followed by the right person, long enough? Tools: sample, doing it again.', '40 payments, 9 without a second signature: failed.', 'Watching it once.'),
  card('c3', 'Material weakness', 'Deficiency, or combination, with a reasonable possibility that a material misstatement is not prevented or found in time.', 'Credit notes of ₹ 45 lakh could be hidden, materiality ₹ 30 lakh.', 'Waiting until an error has happened.'),
  card('c3', 'Compensating control', 'Another control that finds the error in time. It has to be tested.', 'A monthly review finds wrong prices.', 'Relying on it without a test.'),
  card('c3', 'Signs of a material weakness', 'Fraud by senior managers, a material error found only by the auditor, weak oversight by the audit committee.', 'A director took ₹ 2 lakh.', 'Looking only at the amount.'),
  card('c3', 'Significant deficiency (SA 265)', 'Told in writing to those charged with governance and to the management. The opinion stays unmodified.', 'Passwords are changed too rarely.', 'Modifying the opinion for it.'),
  card('c4', 'Qualified or adverse on controls?', 'Confined to one area: qualified. All through: adverse.', 'No credit checks: qualified. No working control anywhere: adverse.', 'Giving a clean opinion as no error was found.'),
  card('c4', 'Disclaimer on controls', 'No evidence, or no system that could be judged. Known weaknesses are still disclosed.', 'All records of the controls were burnt.', 'Hiding what is known.'),
  card('c4', 'Two opinions', 'The accounts and the controls are judged apart.', 'Accounts unmodified, controls adverse.', 'Letting one decide the other.'),
  card('c5', 'NFRA', 'National Financial Reporting Authority, section 132, since 1 October 2018. Chairperson and up to 15 members.', 'Head office in New Delhi, audited by the Comptroller and Auditor General.', 'Taking it for a part of the Institute.'),
  card('c5', 'Tasks of the NFRA', 'Recommends standards, monitors and enforces them, oversees the quality of audits, investigates misconduct.', 'Inspecting the audit files of a large firm.', 'Saying that it prescribes the standards.'),
  card('c6', 'Unlisted public companies under the NFRA', 'Capital ₹ 500 crore, or turnover ₹ 1,000 crore, or loans, debentures and deposits ₹ 500 crore, on 31 March of the year before.', 'Turnover ₹ 1,050 crore: covered.', 'Asking for all three together.'),
  card('c6', 'Covered at any size', 'Listed companies; insurance, banking and electricity companies; companies under a special Act.', 'A small unlisted insurer.', 'Using the limits for a listed company.'),
  card('c6', 'Leaving the class', 'The company stays covered for three years.', 'Off the exchange in 2025: still covered in 2026.', 'Ending it at once.'),
  card('c7', 'Penalties of the NFRA', 'Individual: ₹ 1 lakh up to 5 times the fees. Firm: ₹ 5 lakh up to 10 times the fees.', 'Firm with fees of ₹ 20 lakh: at most ₹ 2 crore.', 'Exchanging the two.'),
  card('c7', 'Debarment', '6 months to 10 years: no audits, internal audits or valuations under section 247.', 'A partner barred for five years.', 'Taking it for the loss of membership.'),
  card('c7', 'Appeal against the NFRA', 'To the National Company Law Appellate Tribunal, section 132(5).', 'A firm appeals against a fine.', 'Going to the Institute.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The manual says that the finance head approves every write-off of a debt. In a sample of 30 write-offs, 12 were approved by the cashier. What kind of finding is this?',
    hints: ['Is the rule bad, or was it not followed?'],
    working: 'The rule is sound: someone who does not handle receipts has to approve. It was not followed in 12 of 30 cases.',
    explanation: 'The operation of the control failed.',
    choices: [
      ['The design of the control is weak', 'Blamed the rule.', 'The rule would work, if it were followed.', 'key'],
      ['There is no deficiency, as 18 were in order', 'Counted a majority.', '12 failures in 30 are far too many.'],
      'The operation of the control failed',
      ['It is outside the report on controls', 'Drew the line too narrowly.', 'Write-offs touch the debts and the profit.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Misconduct is proved against a firm that received fees of ₹ 36 lakh for the audit of a listed company. Between which amounts must the penalty for the firm lie under section 132(4)?',
    hints: ['Which lowest amount and which multiple are for firms?'],
    working: 'For a firm: at least ₹ 5 lakh, at most 10 × ₹ 36 lakh = ₹ 3.60 crore.',
    explanation: 'From ₹ 5 lakh to ₹ 3.60 crore.',
    choices: [
      'From ₹ 5 lakh to ₹ 3.60 crore',
      ['From ₹ 1 lakh to ₹ 1.80 crore', 'Used the limits for individuals.', 'A firm can be fined up to ten times its fees.', 'key'],
      ['From ₹ 5 lakh to ₹ 1.80 crore', 'Used the multiple for individuals.', 'For a firm it is ten times the fees.'],
      ['From ₹ 10 lakh to ₹ 3.60 crore', 'Used the lowest amount of the old law.', 'It was lowered to ₹ 5 lakh by the Amendment Act of 2017.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'As at which date does the auditor give the opinion on internal financial controls?',
    hints: ['It is a part of the report on the yearly accounts.'],
    working: 'The opinion speaks of the controls as at the balance sheet date.',
    explanation: 'The balance sheet date.',
    choices: [
      ['The first day of the financial year', 'Took the start for the end.', 'What counts is the state at the end of the year.'],
      ['The date of the audit report', 'Took the date of signing.', 'The opinion looks back to 31 March.', 'key'],
      ['The date of the annual general meeting', 'Took the date of the reading.', 'The report is signed before the meeting.'],
      'The balance sheet date',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'On 31 March 2026 an unlisted public company has paid-up capital of ₹ 480 crore, turnover of ₹ 990 crore, loans of ₹ 350 crore, debentures of ₹ 100 crore and deposits of ₹ 60 crore. Is its auditor under the NFRA for 2026-27?',
    hints: ['Which of these figures are added?'],
    working: 'Capital and turnover are below ₹ 500 crore and ₹ 1,000 crore. But ₹ 350 crore + ₹ 100 crore + ₹ 60 crore = ₹ 510 crore, which reaches ₹ 500 crore.',
    explanation: 'Yes: loans, debentures and deposits are ₹ 510 crore together.',
    choices: [
      ['No: no single figure reaches its limit', 'Tested loans, debentures and deposits one by one.', 'The rule adds the three.', 'key'],
      'Yes: loans, debentures and deposits are ₹ 510 crore together',
      ['No: the company is not listed', 'Thought of listed companies only.', 'Large unlisted public companies are covered too.'],
      ['Yes: capital and turnover are close to the limits', 'Took “close” for “reached”.', 'Both are below their limits.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'What does a material weakness in controls mean?',
    hints: ['Has something happened, or could it happen?'],
    working: 'It is about a reasonable possibility. An error need not have happened.',
    explanation: 'A material error could reasonably pass unnoticed.',
    choices: [
      ['A material error has been proved in the accounts', 'Took the possibility for the fact.', 'The accounts may be right all the same.', 'key'],
      ['A manager of the company has stolen a large sum', 'Took one sign for the meaning.', 'Such a fraud is a sign, but not the definition.'],
      'A material error could reasonably pass unnoticed',
      ['A control is not written down in the manual', 'Took a small gap for a weakness.', 'An unwritten control can work well.'],
    ],
  },
];

const glossary = [
  { term: 'IFC', definition: 'Internal financial controls: the policies and steps by which a company keeps its business, its assets and its records in order.' },
  { term: 'Walk-through', definition: 'Following one transaction through the whole process, in order to understand its controls.' },
  { term: 'Deficiency', definition: 'A control that is missing, badly designed or not followed.' },
  { term: 'Significant deficiency', definition: 'A deficiency that is less serious than a material weakness but has to be told to those in charge.' },
  { term: 'Material weakness', definition: 'A deficiency, or several together, through which a material error could reasonably pass unnoticed.' },
  { term: 'Compensating control', definition: 'Another control that finds the errors which a weak control lets pass.' },
  { term: 'Override', definition: 'Managers pushing aside a control that they themselves have laid down.' },
  { term: 'NFRA', definition: 'National Financial Reporting Authority: the independent supervisor of standards and auditors under section 132.' },
  { term: 'Debarment', definition: 'An order by which a person or firm may not do certain work for a time.' },
  { term: 'NCLAT', definition: 'National Company Law Appellate Tribunal, which hears appeals against orders of the NFRA.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Reporting on internal financial controls, and the NFRA',
    summary: 'What the auditor says about internal financial controls under section 143(3)(i) and as at which date, how design and operation are tested, when a gap is a material weakness, which opinion follows, and what the National Financial Reporting Authority does: its tasks, the companies it covers, its penalties and appeals.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: a second opinion, and a supervisor',
    cards: 'Cards: controls and the NFRA',
    know: ['Know the report and the terms', ['true-of-the-report-on-controls', 'tf-report-on-controls', 'match-words-on-controls', 'true-of-the-nfra'], [3]],
    practise: ['Controls, tasks and figures', ['design-or-operation', 'who-does-this', 'match-nfra-figures']],
    guided: ['Which opinion? Covered or not?', ['which-opinion-on-controls', 'does-the-nfra-cover-it'], [1]],
    medium: ['Testing and judging controls', ['testing-controls', 'how-serious-is-it'], [5]],
    more: ['The NFRA in practice', ['whom-the-nfra-covers', 'powers-of-the-nfra', 'which-opinion-on-controls']],
    complexWritten: [2, 4],
  }),
  glossary,
});
