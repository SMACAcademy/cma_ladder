/**
 * U07 Technology in audit, and the audit trail: the topic pack, a theory topic. What changes when the books are in
 * a computer, which controls and tools count, and what law and auditor say about the audit trail.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U07';

const concepts: Concept[] = [
  { id: 'c1', title: 'Books kept by computer', oneLiner: 'The aim of the audit stays, and the way of working changes.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'General and application controls', oneLiner: 'Controls over the whole system, and controls over one task.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'Checks on input', oneLiner: 'Range, compatibility, validity, sequence, control total and check digit.', links: ['c2'] },
  { id: 'c4', title: 'Computer tools of the auditor', oneLiner: 'Test data, audit software, parallel simulation, built-in modules.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Testing the controls', oneLiner: 'Ask, look on, inspect, or do it again.', links: ['c2', 'c4'] },
  { id: 'c6', title: 'The audit trail', oneLiner: 'Each transaction and each change recorded, with its date, and no way to stop it.', links: ['c7', 'c2'] },
  { id: 'c7', title: 'The auditor’s report on the trail', oneLiner: 'Was it there, did it run all year, was it left alone, has it been kept?', links: ['c6', 'c5'] },
];

/** The check digit of the example: 7 3 1 4 with the weights 5, 4, 3 and 2. */
export const CODE = { digits: [7, 3, 1, 4], weights: [5, 4, 3, 2], check: 8 };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A clerk keys in a weekly pay entry of 400 hours. The system refuses it, as the highest allowed is 72. Which check is at work?',
    hints: ['With what is the entry compared?'],
    working: 'The entry is compared with a highest limit. A check against limits is a range check.',
    explanation: 'A range check: the amount lies outside the set limits.',
    choices: [
      ['A check digit', 'Thought of a proof inside a number.', 'It guards codes and account numbers.', 'key'],
      'A range check',
      ['A sequence check', 'Thought of a run of numbers.', 'It looks for gaps and repeats.'],
      ['A control total', 'Thought of a sum made beforehand.', 'It guards a whole bundle of papers.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The software of a company logs every change with date and user. The accountant can switch the log off in the settings, but has never done so. Is the rule on the audit trail met?',
    hints: ['What does the rule say about disabling the trail?'],
    working: 'The rule asks for software whose audit trail cannot be disabled. Here it can be. That it was never done does not change what the software allows.',
    explanation: 'No, because the trail can be disabled.',
    choices: [
      ['Yes, because the log was never switched off in fact', 'Looked at use and not at the feature.', 'The rule asks that the trail cannot be disabled.', 'key'],
      ['Yes, because the accountant is a trusted person', 'Put trust in place of a control.', 'The rule makes no exception for persons.'],
      'No, because the software allows the trail to be disabled',
      ['No, because a log must not show the name of the user', 'Invented a ban.', 'The user is useful in a log.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The clerk who never sleeps**',
      'Imagine a clerk who adds up a million lines without a slip, never grows tired, and does exactly what the instructions say. That is a computer. Now imagine that one instruction is wrong. The clerk will make the same error a million times, and will never ask, “Can this be right?”',
      '',
      'So the **aim** of the audit stays the same, but the **questions** change. Slips of adding up are rare. In their place the auditor asks: Who can change the program? Who can change the data? Does the system do what it should? And would a change leave a trace?',
      '',
      '**Two levels of control**',
      '- **General controls** protect all programs and data: passwords and rights, approval of changes to programs, back-up, a locked server room.',
      '- **Application controls** belong to one task, such as billing. They cover **input**, **processing**, **output** and **master files** (standing data, such as the price list).',
      '',
      'The first level carries the second. If anybody can change the billing program, the best check on its screen is worth little.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Checks on what is keyed in',
      head: ['Check', 'What it asks', 'Example'],
      rows: [
        ['Range', 'Is the amount within the limits?', '400 hours in a week are refused'],
        ['Compatibility', 'Do two fields fit each other?', 'Delivery dated before the order'],
        ['Validity', 'Is the code on the list?', 'Branch “KX” does not exist'],
        ['Sequence', 'Is a number missing or used twice?', 'Voucher 311 after 309'],
        ['Control total', 'Does the system reach the total made by hand?', '38 vouchers on the slip, 37 keyed in'],
        ['Check digit', 'Does the last figure fit the others?', 'Two figures of a number exchanged'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: how a check digit catches a slip',
    md: [
      'A bank gives a customer the number 7314 and adds a check digit. Its rule: multiply the figures by 5, 4, 3 and 2, add the products, and choose the last figure so that the whole sum is a multiple of 11.',
      '',
      '**Step 1.** 7 × 5 + 3 × 4 + 1 × 3 + 4 × 2 = 35 + 12 + 3 + 8 = **58**.',
      '',
      '**Step 2.** The next multiple of 11 is 66. 66 − 58 = **8**. The full number is **73148**.',
      '',
      '**Step 3.** A clerk keys in 37148, with the first two figures exchanged. The system works it out: 3 × 5 + 7 × 4 + 1 × 3 + 4 × 2 + 8 = 15 + 28 + 3 + 8 + 8 = **62**. This is not a multiple of 11, so the number is refused at once.',
      '',
      'Different banks and firms use different rules. The idea is the same: the number carries its own proof. But note the limit: if the clerk picks the correct number of the **wrong customer**, the check digit says nothing.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'How the auditor tests, and with which tools',
      head: ['Way or tool', 'What is done', 'Remember'],
      rows: [
        ['Inquiry', 'People are asked', 'Quick, but never enough by itself'],
        ['Observation', 'The auditor looks on', 'Shows one moment'],
        ['Inspection', 'Settings, lists and logs are read', 'Shows what is set'],
        ['Reperformance', 'The control is carried out again', 'Strong, but takes time'],
        ['Test data', 'Made-up entries go through the client’s program', 'Tests the program, not the real entries'],
        ['Audit software', 'Real data are searched, sorted, added up, sampled', 'First check that the file is complete'],
        ['Parallel simulation', 'Real data go through the auditor’s program too', 'Two results are compared'],
        ['Built-in audit module', 'The live system picks out entries as they happen', 'Works all year'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**The audit trail**',
      'An audit trail is the history of an entry: who made it, when, and what was changed later. On paper, a crossed-out figure can still be read. In a computer, the old figure is simply gone, unless a log keeps it. This log is called the **edit log**.',
      '',
      '**The rule for companies.** Under Rule 3(1) of the Companies (Accounts) Rules, 2014, a company that keeps its books in accounting software may use only software that',
      '- records an audit trail of **each and every transaction**,',
      '- makes an edit log of **each change**, with the **date** of the change, and',
      '- does not allow the audit trail to be **disabled**.',
      '',
      'It applies to financial years that begin on or after **1 April 2023**. It had been planned for earlier years and was put off twice, so older notes may show another date. It covers small companies too. Books kept by hand are not touched by it.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**What the auditor reports**',
      'Rule 11(g) of the Companies (Audit and Auditors) Rules, 2014, asks the auditor of a company four questions:',
      '1. Did the software **have** the feature of an audit trail (edit log)?',
      '2. Did it **run all year for all transactions**?',
      '3. Was it **left alone**, that is, not tampered with?',
      '4. Has it been **kept** for as long as the law asks? Books of account are kept for eight financial years (section 128(5)).',
      '',
      'A gap in the trail has to be reported even if the accounts are right. And the opinion on the accounts can still be clean, if other evidence supports them. These are two questions with two answers.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the law care about a log?**',
      'Think of an entry that was changed on 9 April to make last year’s profit look better. Without a log, the books show only the new figure, neat and clean. Nobody knows that there is something to ask about.',
      '',
      'A log does not make people honest, and it does not prove that an entry is true. But it takes away the easiest hiding place: the **silent change**. Whoever knows that each change is recorded thinks twice.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'What changes in the audit when books are kept by computer?', 'The way of working. The aim and the responsibility stay the same.', 'The auditor tests rights and programs, not only sums.', 'Thinking that the aim changes.'),
  card('c1', 'Error in a program', 'It is repeated in each entry of that kind.', 'A wrong tax rate makes all bills of the item wrong.', 'Looking for single slips only.'),
  card('c1', 'Parts of an automated environment', 'Application software, databases, operating systems, networks, hardware and storage, and the physical surroundings.', 'Billing program, customer tables, router, server room.', 'Naming the accounting program alone.'),
  card('c1', 'Gains and new risks of a computer system', 'Gains: speed, right sums, controls that never tire. Risks: one wrong rule repeated in each entry, and changes that nobody sees.', 'A wrong tax rate in 4,000 bills.', 'Thinking that a computer makes the accounts right.'),
  card('c2', 'General controls', 'They protect all programs and data.', 'Passwords, rights, approval of changes, back-up.', 'Taking a check on one screen for a general control.'),
  card('c2', 'Application controls', 'They belong to one task: input, processing, output, master files.', 'A limit for discounts in the billing program.', 'Relying on them while anybody can change the program.'),
  card('c2', 'Master file', 'Standing data that are used again and again.', 'Price list, pay rates, list of suppliers.', 'Forgetting that one error there is repeated each time.'),
  card('c3', 'Range or validity check?', 'Range: is the amount within limits? Validity: is the code on the list?', '400 hours refused; branch “KX” unknown.', 'Mixing up amounts with codes.'),
  card('c3', 'Compatibility check', 'Two or more fields are compared with each other.', 'The GST has to fit the value and the rate.', 'Taking it for a check against a fixed limit.'),
  card('c3', 'Sequence check', 'It looks for gaps and repeats in a run of numbers.', '4,516 and then 4,518: where is 4,517?', 'Forgetting that repeats can hide gaps in the total.'),
  card('c3', 'Check digit', 'A figure worked out from the other figures of the number.', '73148: 58 + 8 = 66, a multiple of 11.', 'Thinking that it shows the wrong customer.'),
  card('c4', 'Test data', 'Made-up entries that are put through the client’s program.', 'An invoice for a customer who does not exist.', 'Thinking that it shows the real entries to be true.'),
  card('c4', 'Audit software', 'A program that reads the client’s real data, searches, adds up and samples.', 'Finding two payments with equal supplier, date and amount.', 'Not checking first that the file is complete.'),
  card('c4', 'Parallel simulation', 'Real data are run again through the auditor’s program, and results are compared.', 'Interest on all deposits worked out again.', 'Mixing it up with test data, which are made up.'),
  card('c5', 'Four ways to test a control', 'Inquiry, observation, inspection, reperformance.', 'Ask, look on, read, do it again.', 'Stopping after inquiry.'),
  card('c6', 'Audit trail (edit log)', 'The history of each entry, with every change and its date.', 'Freight voucher deleted on 16 April.', 'Taking it for proof that the entries are true.'),
  card('c6', 'Since when must companies have it?', 'Financial years that begin on or after 1 April 2023.', 'The year 2023-24 was the first.', 'Using the earlier dates, which were put off.'),
  card('c6', 'Where must the back-up be kept?', 'On a server in India, with a copy made each day.', 'Rule 3(5), Companies (Accounts) Rules, 2014.', 'Thinking that a yearly copy will do.'),
  card('c7', 'Four points of Rule 11(g)', 'Feature there; ran all year for all transactions; not tampered with; kept as the law asks.', 'A log switched on in July fails the second point.', 'Reporting only whether the feature exists.'),
  card('c7', 'Gap in the trail, but true accounts?', 'The gap is reported. The opinion can still be clean.', 'Log off for five weeks, entries tested by other means.', 'Tying the opinion to the log.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'The auditor wants to find out whether any supplier bill among 2,00,000 was paid twice. Which tool fits best?',
    hints: ['Are real or invented entries needed?'],
    working: 'The search is for real payments in the client’s file. Audit software can read all of them and list equal ones.',
    explanation: 'Audit software, since it reads all the real payments.',
    choices: [
      ['Test data put through the payment program', 'Used invented entries.', 'They show how the program reacts, not what was really paid.', 'key'],
      'Audit software that reads the payment file',
      ['A question put to the head of accounts', 'Relied on words.', 'The head may not know of a double payment.'],
      ['A visit to the server room on one day', 'Chose a test of the surroundings.', 'It shows nothing about payments.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Which of these is a general control, and not an application control?',
    hints: ['Which one protects each and every program?'],
    working: 'Approval of changes covers all programs of the company. The other three belong to pay, billing or stock.',
    explanation: 'Approval of all changes to programs, since it covers the whole system.',
    choices: [
      ['A limit of 72 hours in the weekly pay entry', 'Chose an input control.', 'It belongs to the pay program alone.', 'key'],
      ['A comparison of the price list with signed offers', 'Chose a master file control.', 'It belongs to billing alone.'],
      ['A list of unusual stock entries after the monthly run', 'Chose an output control.', 'It belongs to the stock program alone.'],
      'A rule that all changes to programs need approval',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'In the year 2025-26 the edit log of a company ran for all entries, but only from 1 August. Nobody interfered with it, and it has been kept. Other tests show that the accounts are true and fair. What does the auditor do?',
    hints: ['Take the four questions one by one. Then think of the opinion by itself.'],
    working: 'The feature was there, it was not tampered with, and it was kept. But it did not run from April to July. This is reported under Rule 11(g). The opinion rests on all the evidence, and that supports the accounts.',
    explanation: 'The auditor reports that the trail did not run all year, and can still give a clean opinion.',
    choices: [
      ['Reports nothing, as the log ran on the last day of the year', 'Looked at the end of the year only.', 'The rule asks about the whole year.', 'key'],
      ['Reports the gap, and must then give an adverse opinion', 'Tied the opinion to the log.', 'The accounts are true and fair.'],
      'Reports the gap, and can still give a clean opinion',
      ['Reports that the log was tampered with from April to July', 'Mixed up two of the points.', 'It had not been switched on. Nobody interfered with it.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'An edit log shows that on 11 April 2026 the date of a sale of ₹ 9 lakh was changed from 4 April 2026 to 29 March 2026. What should the auditor do first?',
    hints: ['Which year gets the sale? Which paper shows when the goods left?'],
    working: 'The change moves the sale into the year that ended on 31 March 2026. Whether that is right depends on when the goods left. The delivery papers show it.',
    explanation: 'Look at the delivery papers, as the change moves the sale into the earlier year.',
    choices: [
      'Look at the delivery papers of this sale',
      ['Report a fraud by the person named in the log', 'Took a trace for a proof.', 'The first date may have been a slip.', 'key'],
      ['Change the date back in the books', 'Took over the work of the company.', 'The auditor does not write the books.'],
      ['Leave it, as the amount is the same as before', 'Looked at the amount only.', 'The date decides on the year, and so on the profit.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The manager says that nobody can enter a payment above ₹ 5 lakh alone. Which step gives the strongest evidence?',
    hints: ['Which step shows directly what the system does?'],
    working: 'On a test copy, one user tries to enter a payment above the limit. If the system refuses, the control has been seen at work.',
    explanation: 'Trying it on a test copy shows directly what the system does.',
    choices: [
      ['Asking a second manager the same question', 'Added words to words.', 'Inquiry alone is weak.', 'key'],
      ['Reading the company’s brochure on its software', 'Relied on a description.', 'The settings of the company may differ.'],
      ['Counting the payments above ₹ 5 lakh in the year', 'Counted payments and did not test the control.', 'The number does not show who approved them.'],
      'Trying it with a single user on a test copy',
    ],
  },
];

const glossary = [
  { term: 'Automated environment', definition: 'Surroundings in which processes, operations and accounting are carried out by computer systems.' },
  { term: 'General controls', definition: 'Controls that protect all programs and data of a system, such as rights, changes and back-up.' },
  { term: 'Application controls', definition: 'Controls within one task of a system, over input, processing, output and master files.' },
  { term: 'Master file', definition: 'A file of standing data that are used again and again, such as prices or pay rates.' },
  { term: 'Check digit', definition: 'An extra figure worked out from the other figures of a number, so that slips come to light.' },
  { term: 'Control total', definition: 'A sum or count made before keying and compared with that of the system.' },
  { term: 'Computer-assisted audit techniques', definition: 'Ways of using a computer to carry out audit procedures.' },
  { term: 'Test data', definition: 'Made-up entries that are put through a program to test it.' },
  { term: 'Parallel simulation', definition: 'Running real data again through a program of the auditor and comparing the results.' },
  { term: 'Reperformance', definition: 'Carrying out again a control or procedure that the client has carried out.' },
  { term: 'Audit trail', definition: 'The record by which a transaction and its changes can be followed step by step.' },
  { term: 'Edit log', definition: 'The list, made by the software, of changes in the books, with their dates.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M6',
    unitTitle: 'Basic concepts of auditing',
    title: 'Technology in audit, and the audit trail',
    summary: 'Auditing books kept by computer: general and application controls, checks on input, computer tools and tests of controls, and the audit trail that companies must have in their accounting software, with the auditor’s report on it.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: the clerk who never sleeps',
    cards: 'Cards: controls, tools, audit trail',
    know: ['System, checks and tests', ['which-part-of-the-system', 'which-input-check', 'tf-computer-tools'], [1]],
    practise: ['Computer books and their trail', ['true-of-automated-books', 'which-test-of-control', 'true-of-the-audit-trail']],
    guided: ['Which control, which tool?', ['which-kind-of-control', 'which-computer-tool', 'how-to-test-the-control'], [2]],
    medium: ['The audit trail and its report', ['does-the-software-comply', 'what-is-reported', 'match-rule-and-duty']],
    more: ['Gaps, rights and tests', ['numbers-missing-in-the-file', 'which-kind-of-control', 'what-is-reported'], [5]],
    complexWritten: [3, 4],
  }),
  glossary,
});
