/**
 * U02 Standards on Auditing: the topic pack, a theory topic. Who makes the standards and what force they have, the
 * family of pronouncements, how a standard is made, and what each standard asks. The list is in `U02.standards.ts`.
 */
import { STANDARDS, type Standard } from '@/generators/U/U02.standards';
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U02';

const concepts: Concept[] = [
  { id: 'c1', title: 'Who issues them, and their force', oneLiner: 'ICAI issues them, and the Companies Act, 2013 orders every company auditor to follow them.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'The family of pronouncements', oneLiner: 'SA for audits, SRE for reviews, SAE for other assurance, SRS for related services, SQC for the firm.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'How and why a standard is made', oneLiner: 'Subject, study group, exposure draft, comments, final draft, Council.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Duties, risk and planning: SA 200 to 450', oneLiner: 'Agree the terms, plan, find the risks and answer them, and keep a record.', links: ['c5', 'c2'] },
  { id: 'c5', title: 'Evidence: SA 500 to 580', oneLiner: 'Counts, confirmations, samples, comparisons, estimates, later events and going concern.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Work of others and reports: SA 600 to 810', oneLiner: 'Relying on others without sharing the opinion, and then writing the report.', links: ['c5', 'c1'] },
];

// ---------------------------------------------------------------- lesson

const table = (caption: string, part: Standard['part'], from: number, to: number): LessonBlock => ({
  type: 'table',
  table: { caption, head: ['SA', 'Short title', 'What it asks'], rows: STANDARDS.filter((s) => s.part === part && s.no >= from && s.no <= to).map((s) => [String(s.no), s.title, s.asks]) },
});

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The government has not notified an auditing standard on some subject. What does the auditor of a company follow?',
    hints: ['The Act does not leave a gap.'],
    working: 'The proviso to section 143(10) of the Companies Act, 2013 says that until auditing standards are notified, those specified by ICAI are taken as the auditing standards.',
    explanation: 'The standard specified by ICAI counts as the auditing standard until then.',
    choices: [
      'The standard on that subject that ICAI has specified',
      ['No standard at all, until the government has acted', 'Overlooked the proviso to the section.', 'The duty to follow standards already holds.', 'key'],
      ['A standard that the client’s board has approved', 'Let the client set the rules for its auditor.', 'The auditor must be independent of the board.'],
      ['The accounting standard on the same subject', 'Mixed up two kinds of standard.', 'Accounting standards guide those who prepare the accounts.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Godavari Tools Ltd. has its audit done by a new firm this year. Which standard is needed because the audit is new to the firm?',
    hints: ['Which figures of this year were settled before the new firm came?'],
    working: 'The balances of 1 April were audited by somebody else. If they are wrong, this year’s profit is wrong too. The standard on opening balances deals with this.',
    explanation: 'SA 510, which deals with opening balances in a first audit.',
    choices: [
      ['SA 560, on events after the date of the accounts', 'Looked at the wrong end of the year.', 'SA 560 is needed in every audit, new or old.', 'key'],
      'SA 510, on opening balances in a first audit',
      ['SA 299, on an audit by two or more auditors together', 'Took a change of auditors for a joint audit.', 'Only one firm is in office this year.'],
      ['SA 710, on last year’s figures shown beside this year’s', 'Chose a neighbour.', 'SA 710 applies each year to the comparative figures.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What a standard is for**',
      'Two auditors examine two companies. A bank reads both reports. It cannot watch the auditors at work, and yet it has to rely on both. This is possible only if both have worked to the same minimum. A **Standard on Auditing (SA)** lays down that minimum.',
      '',
      '**Who makes them**',
      '- The **Auditing and Assurance Standards Board (AASB)** of ICAI drafts them.',
      '- The **Council of ICAI** considers and issues them.',
      '- The **Central Government** may prescribe them, as section 143(10) of the Companies Act says. ICAI recommends them, and the **National Financial Reporting Authority (NFRA)** gives its advice first.',
      '- **Until** such a notification comes, the standards specified by ICAI count as the auditing standards.',
      '',
      '**What force they have**',
      'Section 143(9) of the Companies Act, 2013 orders **every auditor** of a company to comply with them. If a single step would not work in a rare case, the auditor reaches the same aim in another way, and records the reason in the file.',
      '',
      'Do not mix them up with **accounting** standards. Those tell the company how to prepare its accounts. Auditing standards tell the auditor how to examine them.',
      '',
      '**How a standard is made**',
      '1. The Board finds the subjects in which a standard is needed, and a **study group** makes the first draft.',
      '2. The Board sends out an **exposure draft**. Members and others comment on it.',
      '3. The Board weighs the comments and settles the final draft.',
      '4. The **Council** may change it together with the Board, and issues it.',
      '',
      'A **General Clarification** of ICAI settles a doubt about a standard. A **Guidance Note** helps with the work, for instance in one industry, and has less force than a standard.',
      '',
      '**What the Board is for.** The AASB finds the subjects that need a standard, drafts it, compares it with the international one, and reviews older standards. It also prepares guidance notes and answers to questions on how the standards are used.',
      '',
      '**What is about to change.** Two standards on quality, **SQM 1** and **SQM 2**, have been issued and are to take the place of SQC 1. Their start has been put off until further notice, so SQC 1 still applies. A new SA 600 on the audit of groups, a new SA 220 and a wider set of revised standards have been recommended by the NFRA. By December 2026 no notification of them was found. Until one comes, the numbers and names in this topic hold. If a question names a revised standard or gives a later date, answer by the revised text.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The family of pronouncements of ICAI',
      head: ['Group', 'Numbers', 'Used for', 'Assurance'],
      rows: [
        ['SA, Standards on Auditing', '100 to 999', 'Audit of past financial information', 'High'],
        ['SRE, Review Engagements', '2000 to 2699', 'Review of past financial information', 'Moderate'],
        ['SAE, Assurance Engagements', '3000 to 3699', 'Other matters: forecasts, controls at a provider', 'High or moderate'],
        ['SRS, Related Services', '4000 to 4699', 'Agreed procedures, compiling of accounts', 'None'],
        ['SQC 1, Quality Control', '1', 'The system of the firm for all these services', 'Not an engagement'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: one audit, standard by standard',
    md: [
      'Firm R takes over the audit of Godavari Tools Ltd. for the year to 31 March. Follow the numbers through the year.',
      '',
      '1. It sends the engagement letter (**SA 210**) and settles the strategy (**SA 300**).',
      '2. It learns how the company works. New cash sales look risky (**SA 315**).',
      '3. It sets the amount that would matter (**SA 320**), and adds a surprise count of cash in answer to the risk (**SA 330**).',
      '4. It tests the opening balances, as the audit is new (**SA 510**).',
      '5. It watches the count of stock (**SA 501**) and writes to customers (**SA 505**), choosing them by sample (**SA 530**).',
      '6. In May a customer is declared insolvent (**SA 560**). Can the company still carry on (**SA 570**)?',
      '7. It adds up the misstatements found (**SA 450**) and gets the letter of the management (**SA 580**).',
      '8. It forms the opinion (**SA 700**). One misstatement is not corrected, so the opinion is qualified (**SA 705**).',
      '',
      'All along, the work is written down (**SA 230**). So the numbers follow the course of the audit.',
    ].join('\n'),
  },
  table('Duties, risk and planning: SA 200 to 450', 'plan', 200, 450),
  table('Evidence: SA 500 to 580', 'evidence', 500, 580),
  { type: 'check', question: lessonQs[1] as Question },
  table('Work of others and reports: SA 600 to 810', 'report', 600, 810),
  {
    type: 'why',
    md: [
      '**Why do the numbers run in hundreds?**',
      'The numbers are a map. The **200s** hold the duties that are there all the time. The **300s and 400s** find the risks and answer them. The **500s** gather evidence. The **600s** deal with other people’s work. The **700s** end in the report, and the **800s** deal with special cases.',
      '',
      'So you need not learn 38 numbers like a telephone list. First ask, “At which point of the audit am I?” That gives you the hundred. Then learn the ones that are easily mixed up in pairs: 315 finds risks and 330 answers them; 320 sets the amount before the tests and 450 uses it after them; 705 changes the opinion and 706 does not.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Who issues the Standards on Auditing?', 'ICAI. Its Auditing and Assurance Standards Board drafts them, and its Council issues them.', 'SA 500 on audit evidence was issued by ICAI.', 'Naming the NFRA or SEBI as the body that issues them.'),
  card('c1', 'Section 143(9) and (10)', 'Every company auditor must comply with auditing standards. The government may prescribe them. Until then, those of ICAI count.', 'A small private company is audited by the same standards.', 'Thinking that nothing binds the auditor until there is a notification.'),
  card('c1', 'Role of the NFRA in auditing standards', 'It examines them and sends recommendations to the government, which may then prescribe them.', 'Advice sent, but not yet notified, does not bind auditors.', 'Taking its advice for law.'),
  card('c2', 'SA, SRE, SAE, SRS', 'Audit; review; other assurance; related services without assurance.', 'A report on a forecast falls under the SAEs.', 'Putting a review of a quarter under the SAs.'),
  card('c1', 'What does the AASB do?', 'It finds subjects, drafts standards, keeps them in line with the international ones, reviews old ones and prepares guidance notes.', 'A study group writes the first draft for it.', 'Saying that the Board issues the standards. The Council does.'),
  card('c2', 'SQM 1 and SQM 2', 'Issued to take the place of SQC 1, but put off until further notice. As at December 2026, SQC 1 applies.', 'A firm’s system of quality is still judged by SQC 1.', 'Treating a standard that is issued but put off as being in force.'),
  card('c2', 'SQC 1 and SA 220', 'SQC 1 is about the quality of all work of a firm. SA 220 is about the quality of one audit.', 'Rules for training staff: SQC 1. The partner reviews the file: SA 220.', 'Using the two for the same thing.'),
  card('c2', 'Standard or Guidance Note?', 'A standard sets requirements. A Guidance Note helps in applying them.', 'A note on the audit of banks.', 'Giving both the same force.'),
  card('c3', 'Five steps to a standard', 'Subject, first draft by a study group, exposure draft with comments, final draft, issue by the Council.', 'Members write that a paragraph will not work in practice.', 'Placing the comments after the issue.'),
  card('c3', 'Why have standards?', 'A common minimum makes reports comparable, guides the auditor, lowers audit risk and helps in answering a charge of negligence.', 'A bank relies on two reports by different firms.', 'Claiming that they remove audit risk.'),
  card('c4', 'SA 210 and SA 230', 'SA 210: agree the terms in writing. SA 230: keep a record of work, evidence and conclusions.', 'The engagement letter; the audit file.', 'Mixing up the letter to the client with the auditor’s own papers.'),
  card('c4', 'SA 240 and SA 250', 'SA 240 is about the risk of fraud, SA 250 about breaches of laws and regulations.', 'False sales: 240. A breach of pollution law: 250.', 'Putting every wrong act under fraud.'),
  card('c4', 'SA 315 and SA 330', 'SA 315 finds and assesses the risks. SA 330 answers them with tests.', 'Cash sales are risky (315), so a surprise count is made (330).', 'Reversing the two.'),
  card('c4', 'SA 320 and SA 450', 'SA 320 sets the amount that matters, before the tests. SA 450 judges what was found, after them.', '₹ 8 lakh is set. Later five misstatements are added up.', 'Judging each misstatement only by itself.'),
  card('c5', 'SA 501 and SA 505', 'SA 501: attending the count of inventory, lawsuits and segments. SA 505: replies straight from outsiders.', 'A count on 31 March; a letter from the bank.', 'Letting the client collect the replies.'),
  card('c5', 'SA 520 and SA 530', 'SA 520 compares figures with what can be expected. SA 530 tests a part so as to judge the whole.', 'Rent against the number of flats; 90 out of 7,000 invoices.', 'Calling every comparison a sample.'),
  card('c5', 'SA 560 and SA 570', 'SA 560: events after the date of the accounts. SA 570: whether the entity can carry on.', 'A fire in May; loans that nobody will renew.', 'Taking every bad event for the end of the business.'),
  card('c6', 'SA 600, SA 610 and SA 620', 'Work of another auditor, of internal auditors, and of an expert in another field.', 'A branch auditor; the client’s audit staff; a valuer.', 'Thinking that the help shares the responsibility for the opinion.'),
  card('c6', 'SA 705 and SA 706', 'SA 705 modifies the opinion. SA 706 points to a matter and leaves the opinion clean.', 'Stock overstated: 705. A lawsuit well described in a note: 706.', 'Qualifying the opinion because the news is bad.'),
  card('c6', 'SA 700, SA 701 and SA 720', 'Forming the opinion and the report; key audit matters; the rest of the annual report.', 'The chairperson’s letter speaks of a profit and the accounts show a loss: 720.', 'Using a key audit matter in place of a qualified opinion.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A dealer asks a chartered accountant to put together yearly accounts from the dealer’s ledgers, without any opinion. Which standards apply to the engagement?',
    hints: ['How much assurance does the reader get?'],
    working: 'The accountant uses accounting skill to compile the accounts and gives no assurance. This is a related service.',
    explanation: 'The Standards on Related Services, because no assurance is given.',
    choices: [
      ['Standards on Auditing, because accounts are concerned', 'Looked at the paper and not at the task.', 'Nothing is being audited.', 'key'],
      ['Standards on Review Engagements, because the work is small', 'Took a small task for a review.', 'A review gives moderate assurance.'],
      'Standards on Related Services, because no assurance is given',
      ['Standards on Assurance Engagements, because a dealer is no company', 'Decided by the kind of client.', 'The kind of engagement decides.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'An audit team notes: “(1) Sales are recorded by one untrained clerk, so there may be errors. (2) We shall test 120 invoices in place of 60.” Which standards guide notes 1 and 2, in this order?',
    hints: ['Which note finds a risk, and which one answers it?'],
    working: 'Note 1 names a risk found by getting to know the client, which is the field of SA 315. Note 2 answers this risk with more testing, which is the field of SA 330.',
    explanation: 'SA 315 for finding the risk and SA 330 for the answer to it.',
    choices: [
      ['SA 330 and then SA 315', 'Turned the two round.', 'The risk has to be known before it can be answered.', 'key'],
      ['SA 320 and then SA 450', 'Chose the pair on materiality.', 'Neither note sets an amount or adds up misstatements.'],
      ['SA 210 and then SA 230', 'Chose the letter and the file.', 'The notes stand in the file, but they are about risk.'],
      'SA 315 and then SA 330',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'The only support for a loan of ₹ 2 crore to a director’s relative is a letter in which the management says that the loan is good. Which pair of standards shows best what is missing?',
    hints: ['Who is the borrower? What is the letter worth by itself?'],
    working: 'The borrower is closely tied to the company, so SA 550 asks the auditor to look into the deal and its disclosure. The letter is a written representation. Under SA 580 it supports other evidence and is not enough by itself.',
    explanation: 'SA 550, as the borrower is a related party, and SA 580, as the letter alone is not enough.',
    choices: [
      ['SA 505 and SA 530, as a letter was received and one loan was chosen', 'Took the letter for an outside confirmation.', 'It comes from the client’s own management.', 'key'],
      'SA 550 and SA 580, as the borrower is close and the letter alone is weak',
      ['SA 510 and SA 560, as the loan runs over the end of the year', 'Looked only at the dates.', 'Nothing points to opening balances or later events.'],
      ['SA 610 and SA 620, as the relative and the director know each other', 'Chose standards on the work of others.', 'No internal auditor or expert is concerned.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company values its stock ₹ 5 crore too high and refuses to correct it. The amount is material but touches stock and profit only. A note to the accounts describes the method. What should the report contain?',
    hints: ['Does a note make a wrong figure right?'],
    working: 'The accounts contain a material misstatement. It is limited to a few items, so the rest can still be relied on. SA 705 leads to a qualified opinion. A note does not cure a wrong figure, so an emphasis of matter under SA 706 is not enough.',
    explanation: 'A qualified opinion under SA 705, because a note does not cure a wrong figure.',
    choices: [
      ['A clean opinion with an emphasis of matter that points to the note', 'Used SA 706 where the figure itself is wrong.', 'That paragraph is for matters that are shown correctly.', 'key'],
      ['A disclaimer of opinion, since the board refuses to correct it', 'Took a refusal for missing evidence.', 'The auditor knows that the figure is wrong.'],
      'A qualified opinion, because a note does not cure a wrong figure',
      ['A clean opinion with a key audit matter on the value of stock', 'Used SA 701 in place of SA 705.', 'A key audit matter does not replace a modified opinion.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A client says, “You may follow the auditing standards or not. They are only the rules of your professional body.” The client is a company. What is the best reply?',
    hints: ['Which Act speaks of the duty to comply?'],
    working: 'For the audit of a company, section 143(9) of the Companies Act, 2013 orders the auditor to comply with the auditing standards. The duty comes from law, and a client cannot waive it.',
    explanation: 'The Companies Act itself orders the auditor to follow them.',
    choices: [
      'The Companies Act itself orders the auditor to follow them',
      ['The client is right, but good auditors follow them anyway', 'Made a legal duty a matter of taste.', 'The Act says that the auditor shall comply.', 'key'],
      ['The client is right if the board has passed a resolution', 'Let the client waive a legal duty.', 'A resolution cannot set the Act aside.'],
      ['They bind only when the client is a listed company', 'Narrowed the duty.', 'The section speaks of every auditor.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const glossary = [
  { term: 'Standard on Auditing (SA)', definition: 'A statement of what an auditor must do in the audit of historical financial information.' },
  { term: 'ICAI', definition: 'The body of chartered accountants of India, whose Council issues the Standards on Auditing.' },
  { term: 'Auditing and Assurance Standards Board', definition: 'The body within ICAI that drafts the Standards on Auditing.' },
  { term: 'NFRA', definition: 'National Financial Reporting Authority, which advises the government on accounting and auditing standards and oversees their use.' },
  { term: 'Exposure draft', definition: 'The proposed text of a standard, sent out for comments.' },
  { term: 'Engagement Standards', definition: 'The common name for SAs, SREs, SAEs and SRSs.' },
  { term: 'SQC 1', definition: 'The standard on the system of quality control of a firm for all its audits, reviews and other services.' },
  { term: 'Guidance Note', definition: 'A paper of ICAI that helps members to apply standards or to deal with a special field.' },
  { term: 'Written representation', definition: 'A signed statement by the management that supports other audit evidence.' },
  { term: 'Key audit matters', definition: 'The matters of most significance in the audit of the year, described in the auditor’s report.' },
  { term: 'Emphasis of matter', definition: 'A paragraph that points to something properly shown in the accounts, without changing the opinion.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M6',
    unitTitle: 'Basic concepts of auditing',
    title: 'Standards on Auditing',
    summary: 'Who issues the Standards on Auditing and why every company auditor must follow them, how they are made, how SAs differ from standards on reviews and other services, and what each standard asks.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: theoryLadder(T, {
    lesson: 'Lesson: a common minimum for every audit',
    cards: 'Cards: numbers in pairs',
    know: ['Who issues them, and for what', ['true-of-their-force', 'tf-force-of-standards', 'which-family', 'who-takes-this-step'], [1]],
    practise: ['What each standard is about', ['subject-of-a-planning-standard', 'subject-of-an-evidence-standard', 'subject-of-a-reporting-standard']],
    guided: ['Force, purpose and family', ['must-it-be-followed', 'why-and-how-made', 'match-pronouncement']],
    medium: ['Which standard guides you here?', ['which-planning-standard', 'which-evidence-standard', 'which-reporting-standard'], [2]],
    more: ['Match numbers and duties', ['match-planning-standards', 'match-evidence-standards', 'match-reporting-standards'], [5]],
    complexWritten: [3, 4],
  }),
  glossary,
});
