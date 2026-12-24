/**
 * U03 Engagement, audit programme, documents and evidence: the topic pack, a theory topic. From the letter of
 * engagement through the programme and the files to the evidence: how much, how good, how got, and for which claim.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U03';

const concepts: Concept[] = [
  { id: 'c1', title: 'Engagement and its letter', oneLiner: 'Duties, access, limits and the form of the report are agreed before the work begins.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Audit strategy and programme', oneLiner: 'The strategy gives the direction, the programme the steps, the persons and the dates.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Note book, working papers and files', oneLiner: 'What an experienced auditor from outside needs in order to follow the work.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Owner, secrecy and keeping of papers', oneLiner: 'The papers are the auditor’s, stay confidential, and are kept for at least seven years.', links: ['c3', 'c1'] },
  { id: 'c5', title: 'Enough evidence, and good evidence', oneLiner: 'Sufficient is quantity. Appropriate is quality: relevant and reliable.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Ways to get evidence', oneLiner: 'Inspect, observe, ask, write to outsiders, recalculate, do it again, compare.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Assertions: what evidence must support', oneLiner: 'Existence, completeness, rights, valuation, cut-off, occurrence, classification.', links: ['c5', 'c6'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Himgiri Clocks Ltd. has paid the audit fee and now asks for the auditor’s working papers. Who owns them?',
    hints: ['What did the fee pay for?'],
    working: 'The auditor made the papers to support the opinion. The fee pays for the audit and its report. So the papers belong to the auditor, who may give extracts but need not.',
    explanation: 'The auditor owns the working papers.',
    choices: [
      ['The company, as it has paid the fee', 'Let the fee decide.', 'The fee paid for the audit and not for the papers.', 'key'],
      ['The company and the auditor together', 'Invented joint ownership.', 'The papers are made by and for the auditor.'],
      'The auditor, who prepared them',
      ['The body that issues the audit standards', 'Named an outsider.', 'The body sets rules on papers but does not own them.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The auditor of Himgiri Clocks Ltd. wants evidence on 200 clocks said to lie at a dealer’s shop. Which evidence is best?',
    hints: ['Who has the clocks? Through whose hands does the evidence go?'],
    working: 'The dealer is outside the company and holds the clocks. A reply sent straight to the auditor does not pass through the company’s hands. If the amount is large, the auditor may also count the clocks at the shop.',
    explanation: 'A written reply that the dealer sends straight to the auditor.',
    choices: [
      ['A list of the 200 clocks typed by the company’s storekeeper', 'Chose the client’s own paper.', 'It comes from the side whose figure is being tested.', 'key'],
      'A written reply sent by the dealer straight to the auditor',
      ['A promise by the sales head that the dealer can be trusted', 'Chose a statement by an interested person.', 'It does not deal with the clocks at all.'],
      ['The purchase invoices for the clocks from two years ago', 'Chose evidence on another point.', 'The clocks may have been sold since then.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Before the work: agree and plan**',
      'Imagine a painter who starts on your house without asking which rooms, which colour and what price. Quarrels are certain. An audit starts with the same questions, and the answers go into the **engagement letter** (SA 210). It states:',
      '- the aim and the scope of the audit, and the accounting rules to be used;',
      '- the duties of the auditor;',
      '- the duties of the **management**: accounts, internal control, and access to all that is needed;',
      '- the limits of an audit, and the expected form of the report.',
      '',
      'Fees, dates and lists of papers are often added. For a yearly audit, a new letter is needed only when something has changed, such as the owners. If the client limits the work so much that no opinion is possible, the auditor declines, unless the law demands the audit.',
      '',
      'Then comes the planning (SA 300). The **overall strategy** sets scope, timing and direction. From it follows the **audit programme**: a list of steps, with the person, the date and a signature for each. It shares out the work, shows what is still open and proves later what was done. Its danger is **mechanical work**. So it is changed when facts change, it varies from year to year, and it is not shown to the client.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Which paper, and where does it live?',
      head: ['Paper', 'What it holds', 'File'],
      rows: [
        ['Engagement letter', 'Terms agreed with the client', 'Permanent; current for a new one'],
        ['Notes on the business, articles, long contracts', 'What stays useful year after year', 'Permanent'],
        ['Ratios of many years', 'One line added each year', 'Permanent'],
        ['Programme of this year', 'Steps, persons, dates, signatures', 'Current'],
        ['Confirmations, count notes, test papers', 'Evidence on this year’s figures', 'Current'],
        ['Audit note book', 'Queries, answers, totals at the end of a visit', 'Current'],
        ['Books and vouchers', 'The client’s own records', 'None: they stay with the client'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Working papers**',
      'SA 230 gives a simple test. Could an **experienced auditor with no earlier link to the audit** see from the file what was done, what was found and why the auditor drew this conclusion? Then the papers are good enough. So each paper shows the items tested, who did the work and when, and who reviewed it. Talking about the work does not replace the record.',
      '',
      '- **Owner:** the auditor. The client may be given extracts, but cannot demand the file.',
      '- **Secrecy:** the contents are confidential, during the audit and after it, unless the law asks for them.',
      '- **Time:** the final file is put together within about 60 days after the date of the report, and is kept ordinarily for **at least seven years** from that date (SQC 1).',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: 500 wall clocks',
    md: [
      'The accounts of Himgiri Clocks Ltd. show “Wall clocks, 500 at ₹ 800: ₹ 4,00,000”. In this one line the management claims several things. Each claim needs its own evidence.',
      '',
      '- **They exist.** The auditor counts them: 500 are there.',
      '- **None has been left out.** The auditor looks around the store for clocks that are not on the list, and finds none.',
      '- **They belong to the company.** The papers show that 60 clocks are only stored for a trader. So the company owns 500 − 60 = 440.',
      '- **The amount is right.** Of the 440, 40 are broken and can be sold for ₹ 100 each. The other 400 are sound. The stock is worth 400 × ₹ 800 + 40 × ₹ 100 = ₹ 3,20,000 + ₹ 4,000 = **₹ 3,24,000**.',
      '',
      'The count was exact, and yet the figure in the accounts was ₹ 76,000 too high. **Evidence on one claim is no evidence on another.**',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Seven assertions, and evidence that bears on them',
      head: ['Assertion', 'Question', 'Evidence for stock or sales'],
      rows: [
        ['Occurrence', 'Did the transaction take place?', 'From the sales book to the signed delivery note'],
        ['Existence', 'Is the asset there?', 'From the list to the goods in the store'],
        ['Completeness', 'Has anything been left out?', 'From the goods, or the delivery notes, to the books'],
        ['Rights and obligations', 'Does it belong to the entity?', 'Invoices, contracts, questions on goods of others'],
        ['Valuation', 'Is the amount right?', 'Cost on invoices, later selling prices'],
        ['Cut-off', 'Is it in the right year?', 'The last delivery notes of March, the first of April'],
        ['Classification', 'Is it in the right account?', 'Reading what was bought or sold'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Enough, and good enough**',
      'Evidence must be **sufficient** (quantity) and **appropriate** (quality). Appropriate has two sides: it is **relevant** to the point, and it is **reliable**. As a rule, evidence is more reliable when it',
      '- comes from **outside** and not from the client;',
      '- comes from inside a business with **good controls**, compared with one with weak controls;',
      '- was obtained by the auditor **directly**, not through others;',
      '- is **written**, not oral;',
      '- is an **original**, not a copy.',
      '',
      'High risk calls for more, or better, evidence. But a heap of poor evidence does not become good by its size.',
      '',
      '**Seven ways to get it:** inspection, observation, inquiry, external confirmation, recalculation, reperformance and analytical procedures. By purpose, they serve as **risk assessment procedures** (to learn where misstatements may arise), as **tests of controls** (does the control work?), or as **substantive procedures** (is the figure right?). Substantive procedures are tests of details and analytical procedures.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the direction of a test matter?**',
      'Suppose that a shop made 100 sales and wrote down 97. You take the 97 entries and find a delivery note for each. Everything agrees, and you have noticed nothing. The three missing sales were never in your hands.',
      '',
      'Now start from the 100 delivery notes and look for the entries. Three notes have none.',
      '',
      'So **start from the books to find what is false, and start from outside the books to find what is missing**. Before each test, ask which mistake you fear.',
    ].join('\n'),
  },
];

/** Figures of the worked example, checked in the tests. */
export const CLOCKS = { listed: 500, cost: 800, stored: 60, broken: 40, brokenPrice: 100, right: 324_000 };

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Engagement letter', 'The written terms of an audit: aim, scope, duties of both sides, accounting rules, limits, form of the report.', 'Sent and signed before the first visit.', 'Writing it after the audit, or as a promise to find all errors.'),
  card('c1', 'Preconditions for an audit', 'Acceptable accounting rules, and a management that accepts its duty for accounts, controls and access.', 'A client who keeps its receipts from the auditor does not meet them.', 'Accepting for a higher fee.'),
  card('c1', 'When is a new letter needed?', 'When something has changed or been misunderstood: new owners, new top management, special terms, new law.', 'The company was sold to another group.', 'Thinking that a new letter is needed every year in any case.'),
  card('c2', 'Strategy or programme?', 'The strategy sets scope, timing and direction. The programme lists the detailed steps.', '“Visit six branches” against “trace 40 receipts to the bank”.', 'Writing the steps before the direction is clear.'),
  card('c2', 'Merits of an audit programme', 'It shares out the work, shows progress, guides new staff, and gives proof of the work done.', 'Someone new sees at once which steps are open.', 'Thinking that a signed step is proof of good work.'),
  card('c2', 'Dangers of an audit programme', 'Work may become mechanical, unusual things may be passed over, and the client may learn the pattern.', 'Cheques below ₹ 5,000 are never tested, and the staff know it.', 'Using one printed programme for all clients.'),
  card('c3', 'Test for good working papers', 'An experienced auditor with no earlier link to the audit can follow what was done, found and concluded.', 'The paper names the 40 invoices tested, the date and the person.', 'Writing only “checked, all right”.'),
  card('c3', 'Permanent and current file', 'Permanent: useful year after year. Current: for the audit of this year.', 'Articles of association against this year’s confirmations.', 'Putting the clients’ own books into either file.'),
  card('c3', 'Audit note book', 'It collects queries, explanations, missing vouchers and totals at the end of each visit.', 'A July total is lower in October: an entry has been changed.', 'Mixing it up with the programme, which lists steps.'),
  card('c4', 'Who owns the working papers?', 'The auditor. Extracts may be given to the client, as the auditor thinks fit.', 'A client who has paid still cannot demand the file.', 'Thinking that ownership allows the auditor to show them to others.'),
  card('c4', 'How long are audit files kept?', 'Ordinarily at least seven years from the date of the auditor’s report (SQC 1).', 'Report of 20 August 2026: until August 2033 at least.', 'Mixing up seven years with the 60 days for putting the file together.'),
  card('c5', 'Sufficient and appropriate', 'Sufficient is about quantity. Appropriate is about quality: relevant and reliable.', 'Forty notes typed by one clerk on one day: many, but weak.', 'Making up for poor quality by numbers.'),
  card('c5', 'What makes evidence more reliable?', 'An outside source, good controls, direct access by the auditor, writing, originals.', 'A bank’s letter to the auditor beats a printout by the cashier.', 'Forgetting to ask first whether it is relevant.'),
  card('c6', 'Recalculation or reperformance?', 'Recalculation checks arithmetic. Reperformance carries out a whole control again.', 'Adding up a stock sheet; making the bank reconciliation afresh.', 'Using the two words for one thing.'),
  card('c6', 'Inspection or observation?', 'Inspection examines papers and things. Observation watches people at work.', 'Reading a lease; watching a stock count.', 'Calling a look at a machine an observation.'),
  card('c6', 'Tests of controls and substantive procedures', 'The first ask whether a control works. The second look for misstatements in the figures.', 'Was the voucher approved? Is the amount right?', 'Thinking that good controls make all other tests needless.'),
  card('c7', 'Existence and rights', 'Existence: the asset is there. Rights: it belongs to the entity.', 'Goods of a trader in your store exist, but are not yours.', 'Taking a count for proof of ownership.'),
  card('c7', 'Which way does a test go?', 'From the books to the goods: is it real? From the goods to the books: is anything missing?', 'Delivery notes to sales book finds sales left out.', 'Looking for missing items by starting from the list.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which sentence has no place in an engagement letter?',
    hints: ['What can be known before the work begins?'],
    working: 'Scope, duties and access can be agreed in advance. The opinion cannot: it depends on the evidence.',
    explanation: 'The opinion cannot be promised before the evidence has been seen.',
    choices: [
      ['“The management is responsible for preparing the accounts.”', 'Struck out a duty that belongs in the letter.', 'The duties of both sides are its core.', 'key'],
      '“We shall give a clean opinion on your accounts.”',
      ['“You will give us access to all records that we need.”', 'Struck out a needed term.', 'Without access there can be no audit.'],
      ['“Some misstatements may not be found by our audit.”', 'Struck out the limits of the audit.', 'They protect both sides from false hopes.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Order these from the most to the least reliable on a debt of ₹ 9 lakh: (P) the sales head’s word, (Q) the customer’s reply sent to the auditor, (R) the client’s copy of the invoice.',
    hints: ['Outside before inside, written before oral.'],
    working: 'Q comes from outside, in writing, straight to the auditor. R is written, but it is the client’s own paper. P is oral and comes from an interested person.',
    explanation: 'Q, then R, then P.',
    choices: [
      ['R, Q, P', 'Put the client’s own paper first.', 'The customer has no reason to admit a debt that does not exist.', 'key'],
      ['Q, P, R', 'Put a spoken word above a paper.', 'Written evidence is as a rule more reliable than oral evidence.'],
      ['P, R, Q', 'Turned the order round.', 'The sales head gains from high sales.'],
      'Q, R, P',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'An auditor fears that a dealer has hidden sales in order to save tax. The dealer has (P) a sales book, (Q) numbered gate passes for all goods that leave, and (R) invoices filed behind each entry of the sales book. Which test is best?',
    hints: ['Which record would still show a hidden sale?'],
    working: 'A hidden sale is missing in the sales book, and so there is no invoice behind an entry. The gate pass was written when the goods left. Starting from the gate passes shows deliveries without an entry, and gaps in their numbers.',
    explanation: 'From the gate passes to the sales book, with a check for missing numbers.',
    choices: [
      ['From the sales book to the invoices, for every entry of the year', 'Started from what is recorded.', 'The hidden sales are not among the entries.', 'key'],
      ['From the invoices to the sales book, for a sample of each month', 'Used a record that leaves out the same sales.', 'The invoices are filed only behind entries.'],
      'From the gate passes to the sales book, with a check for missing numbers',
      ['Adding up the sales book again, month by month', 'Tested only the arithmetic.', 'The total can be right and sales can still be missing.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The auditor of a cable company retires. The new auditor asks for the old working papers, the client asks for them too, and a rival of the client offers to buy them. What may the retiring auditor do?',
    hints: ['Take ownership and secrecy one after the other.'],
    working: 'The papers belong to the retiring auditor. No one can demand them without a legal right. Extracts may be given to the client, or to the new auditor when the client agrees, as the auditor thinks fit. A sale to a rival would break confidentiality in any case.',
    explanation: 'Keep the papers, give extracts to the client if thought fit, and refuse the rival.',
    choices: [
      ['Give all papers to the client, as a retiring auditor loses the right to them', 'Let ownership end with the appointment.', 'The papers stay the auditor’s.', 'key'],
      ['Sell copies to the rival, as an owner may sell what belongs to the owner', 'Forgot confidentiality.', 'The information was given in confidence.'],
      ['Destroy the papers, so that nobody can quarrel about them', 'Forgot the period of seven years.', 'They support the reports already given.'],
      'Keep the papers, give extracts to the client if thought fit, and refuse the rival',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'An assistant signs the step “Count cash on 31 March” although the count was made by the client’s cashier and only the sheet was seen. What is the most serious point?',
    hints: ['What does a signature on the programme say?'],
    working: 'The signature says that the audit team counted the cash. It did not. The partner will rely on evidence that does not exist, and the person who holds the cash was left to check it.',
    explanation: 'The programme now shows work that was not done.',
    choices: [
      'The programme now shows work that was not done',
      ['The step should have been signed by the cashier', 'Gave the audit step to the client.', 'The person who holds the cash cannot audit it.', 'key'],
      ['The sheet should have been typed and not written', 'Looked at the form.', 'What counts is who counted.'],
      ['Cash need not be counted if there is a sheet', 'Took the client’s paper for the audit step.', 'The step asks for a count by the team.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const glossary = [
  { term: 'Engagement letter', definition: 'The written agreement between auditor and client on the terms of an audit.' },
  { term: 'Overall audit strategy', definition: 'The broad plan of an audit: scope, timing and direction.' },
  { term: 'Audit programme', definition: 'The list of audit steps, with the persons and dates, which is signed as the work is done.' },
  { term: 'Audit note book', definition: 'A running record of queries, explanations and points noticed during the audit.' },
  { term: 'Working papers', definition: 'The record of audit work, evidence and conclusions; also called audit documentation.' },
  { term: 'Permanent file', definition: 'The auditor’s file of papers that are useful year after year.' },
  { term: 'Current file', definition: 'The auditor’s file for the audit of one year.' },
  { term: 'Sufficiency', definition: 'The measure of the quantity of audit evidence.' },
  { term: 'Appropriateness', definition: 'The measure of the quality of audit evidence: its relevance and its reliability.' },
  { term: 'External confirmation', definition: 'A written reply sent by an outsider straight to the auditor.' },
  { term: 'Reperformance', definition: 'Carrying out again a control or procedure that the client has already carried out.' },
  { term: 'Assertion', definition: 'A claim that the management makes when it puts an item into the accounts, for instance that it exists.' },
  { term: 'Cut-off', definition: 'The placing of transactions in the right accounting period.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M6',
    unitTitle: 'Basic concepts of auditing',
    title: 'Engagement, audit programme, documents and evidence',
    summary: 'The letter that opens an audit, its strategy and programme, working papers with their owner and the time they are kept, what makes evidence sufficient and reliable, the ways to get it, and the assertions that it supports.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: theoryLadder(T, {
    lesson: 'Lesson: from the first letter to the last voucher',
    cards: 'Cards: papers, evidence, assertions',
    know: ['The papers of an audit', ['true-of-the-letter', 'which-paper', 'permanent-or-current', 'tf-owner-and-keeper'], [1]],
    practise: ['Know good evidence', ['true-of-evidence', 'which-procedure', 'match-claim-and-question']],
    guided: ['Running an audit in good order', ['accept-refuse-or-write-again', 'programme-at-work', 'is-the-file-in-order'], [5]],
    medium: ['Which evidence, which claim?', ['most-reliable', 'which-claim-is-wrong', 'whose-papers'], [2]],
    more: ['Procedures: purpose and weak points', ['what-is-the-test-for', 'match-procedure-and-limit', 'which-claim-is-wrong']],
    complexWritten: [3, 4],
  }),
  glossary,
});
