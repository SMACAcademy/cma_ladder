/**
 * U01 Auditing: nature, scope, aims and kinds: the topic pack, a theory topic and the first on auditing. What an
 * audit is and is not, its aims, the principles behind it, its limits, and its kinds by law, time, scope and subject.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U01';

const concepts: Concept[] = [
  { id: 'c1', title: 'What an audit is', oneLiner: 'An independent examination of evidence that ends in an opinion.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Beside accounting and investigation', oneLiner: 'One prepares the accounts, one gives an opinion on them, and one answers a special question.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Aims of an audit', oneLiner: 'Reasonable assurance that the accounts are free from material misstatement, through fraud or error.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Principles that guide the auditor', oneLiner: 'Integrity, objectivity and independence, competence and care, confidentiality.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Worth and limits of an audit', oneLiner: 'It makes accounts more reliable. Samples, estimates and hidden fraud keep it from being a guarantee.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Kinds by law and by time', oneLiner: 'Statutory or voluntary; final, interim or continuous; and the limited review, which is less than an audit.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Kinds by scope and subject', oneLiner: 'Complete, partial or in depth; cost, tax, management, operational, propriety, forensic and more.', links: ['c6', 'c2'] },
];

// ---------------------------------------------------------------- the worked example

/** Mayura Sarees: an expense left out of the draft accounts. */
export const SAREES = { profit: 60_000, leftOut: 90_000, clerk: 270 };
export const TRUE_RESULT = SAREES.profit - SAREES.leftOut;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which sentence belongs in the opinion of the auditor of Mayura Sarees?',
    hints: ['What does an audit lead to: a promise, an order or an opinion?'],
    working: 'The auditor weighs evidence and gives an opinion on the accounts as a whole. The auditor does not promise that each figure is exact, does not judge the plans and does not run the shop.',
    explanation: 'The opinion is on whether the accounts give a true and fair view.',
    choices: [
      ['We guarantee that no figure in these accounts is wrong', 'Took an opinion for a guarantee.', 'Samples and estimates leave some doubt.', 'key'],
      ['We advise the public to put money into this company', 'Took an opinion on accounts for advice on investing.', 'The report does not recommend the company to anybody.'],
      'In our opinion the accounts give a true and fair view',
      ['We have prepared these accounts from the books', 'Gave the auditor the work of the management.', 'Preparing the accounts is not the auditor’s duty.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Mayura Sarees opens 25 more shops. Mistakes in the cash sales now come to light only a year later. Which change would help most?',
    hints: ['When would you want to know about a mistake made in April?'],
    working: 'With many shops and a great number of small sales, checking all through the year finds a mistake while it can still be explained and put right.',
    explanation: 'A continuous audit, with visits through the year.',
    choices: [
      ['A final audit that starts a month earlier than now', 'Improved the timing by too little.', 'A mistake of April would still wait until the next year.', 'key'],
      'A continuous audit, with visits all through the year',
      ['A limited review in place of the yearly audit', 'Chose less work where more is needed.', 'A company cannot replace its statutory audit by a review.'],
      ['A tax audit of the new shops at the end of the year', 'Mixed up the subject.', 'A tax audit is about taxable income.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why somebody else must look**',
      'The owners of a large company do not run it. They give their money to managers, and once a year the managers tell them in the accounts how it has been used. But the managers write these accounts themselves. How can the owners know that they are honest and complete?',
      '',
      'The answer is an **audit**: an independent person examines the evidence behind the accounts and gives an **opinion** on them. The word comes from the Latin audire, to hear. In early times the accounts were read aloud to the auditor.',
      '',
      'Five points make up the idea:',
      '- **Independent**: the auditor has no stake in the result.',
      '- **Evidence**: vouchers, counts, letters from banks and customers, explanations.',
      '- **A yardstick**: the accounting standards and the law.',
      '- **An opinion**: a judgement, not a guarantee.',
      '- **A report** to those who need it, such as the members of the company.',
      '',
      'An audit is possible for any body, whether it aims at profit or not. It may also deal with things other than accounts, such as cost, compliance or the environment.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Accounting, auditing and investigation',
      head: ['Point', 'Accounting', 'Audit of accounts', 'Investigation'],
      rows: [
        ['What it does', 'Records and prepares statements', 'Examines the finished statements', 'Answers a special question'],
        ['Done for', 'The management', 'Owners, as a rule', 'Whoever asks: a buyer, lender, partner'],
        ['Period', 'Day by day', 'One year, as a rule', 'As long as the question needs'],
        ['Rules', 'Accounting standards', 'Standards on Auditing', 'No fixed set of steps'],
        ['Evidence', 'Vouchers', 'Enough to persuade', 'Often enough to settle the matter'],
        ['Frame of mind', 'Accuracy', 'Questioning, without accusing', 'Often starts from a suspicion'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: two mistakes in one shop',
    md: [
      'The draft accounts of Mayura Sarees Ltd. show a profit of ₹ 60,000 on sales of ₹ 14 crore. The auditor finds two mistakes.',
      '',
      '**First**, a clerk wrote ₹ 270 too much for tea. **Second**, a repair bill of ₹ 90,000 was left out.',
      '',
      'The first changes nothing for a reader. It is put right, and that is all. The second is small beside the sales, too. But with it the result is ₹ 60,000 − ₹ 90,000 = **a loss of ₹ 30,000**. A bank or a shareholder would now decide differently. The mistake is **material**.',
      '',
      'If the management refuses to correct it, the auditor cannot say that the accounts are true and fair. If the bill was hidden on purpose, it is a **fraud**. If it was forgotten, it is an **error**. For the reader the accounts are equally wrong in both cases.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Aims, principles and limits**',
      'The **main aim** is an opinion on whether the accounts give a true and fair view. To give it, the auditor needs **reasonable assurance** that they are free from **material misstatement**, whether through fraud or error. Reporting the findings is part of the aim. Finding fraud and error is the **secondary aim**. Preventing them is first of all the duty of the management.',
      '',
      '**Principles.** The auditor is straightforward and honest (**integrity**), free from ties and interests (**objectivity and independence**), skilled and careful (**competence and due care**) and silent about what the work reveals, unless law or the client allows it to be told (**confidentiality**). The work is planned, supervised, written down and based on enough good evidence. A questioning mind, called **professional scepticism**, goes with all of it.',
      '',
      '**Limits.** Even a good audit leaves some doubt:',
      '- accounts contain **estimates**, such as the life of a machine;',
      '- evidence **persuades** but seldom proves, and papers can be forged;',
      '- only **samples** are tested;',
      '- **controls** fail when people act together or when a manager overrides them;',
      '- the report must come in **reasonable time** and at a reasonable cost.',
      '',
      'So an opinion does not promise that the company will prosper or is well run. Nor does it take away the duty of the management for the accounts.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Kinds of audit by law, time and scope',
      head: ['Kind', 'What marks it', 'Good for'],
      rows: [
        ['Statutory audit', 'Ordered by law, which fixes scope, powers and duties', 'Every company, and other bodies named by law'],
        ['Voluntary (private) audit', 'Rests on an agreement with the client', 'Sole traders, partners, clubs'],
        ['Final (periodical) audit', 'After the books of the year are closed, in one stretch', 'Small and medium businesses'],
        ['Interim audit', 'Up to a date within the year', 'Interim dividend, a new partner, a merger'],
        ['Continuous audit', 'Visits all through the year', 'Many transactions, weak controls'],
        ['Limited review', 'Questions and comparisons, with less assurance than an audit', 'Unaudited results of a quarter of a listed company'],
        ['Complete audit', 'All sides of the business', 'Rare, as it costs much'],
        ['Partial audit', 'Only the area that the client names', 'Voluntary work, such as cash sales only'],
        ['Audit in depth', 'A few transactions followed through every stage', 'Large bodies with many like items'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Kinds of audit by subject',
      head: ['Kind', 'The question it answers'],
      rows: [
        ['Cost audit', 'Are the cost records and the cost of the product right?'],
        ['Tax audit', 'Do taxable income and claims follow the income-tax law?'],
        ['Secretarial audit', 'Have company law and other corporate laws been followed?'],
        ['Operational audit', 'Is the daily work of the departments done well?'],
        ['Management audit', 'Does the top plan, organise and control well?'],
        ['Performance audit', 'Did a programme reach its goals?'],
        ['Propriety audit', 'Was the money spent wisely and for a proper purpose?'],
        ['Forensic audit', 'Was there a fraud, and can it be proved in law?'],
        ['Information systems audit', 'Do computers keep data safe and correct?'],
        ['Social, environmental and human resource audits', 'What does the body do for society, to nature and for its people?'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why is an audit not a hunt for thieves?**',
      'An audit that had to find every small theft would have to look at every voucher, ask every customer and distrust every paper. It would take longer than the year itself, and cost more than all the thefts together.',
      '',
      'Owners need something else: accounts on which they can rely when they decide. So the auditor looks for misstatements that would **matter to them**. The daily guard against theft is the task of the managers, who are there every day.',
      '',
      'This does not make fraud a side issue. An auditor who sees signs of a material fraud and looks away has not done the work.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Audit', 'An independent examination of evidence, against a yardstick, that ends in an opinion and a report.', 'A firm examines a company’s accounts and reports to its members.', 'Calling the opinion a guarantee.'),
  card('c1', 'Who prepares and who gives the opinion?', 'Management prepares the accounts and answers for them. The auditor answers for the opinion.', 'The board approves the accounts before the auditor signs the report.', 'Thinking that the audit moves the duty for the accounts to the auditor.'),
  card('c2', 'Audit against accounting', 'Accounting records transactions and prepares statements. Auditing examines the finished statements.', 'Entering depreciation is accounting; judging whether it is right is auditing.', 'Calling the auditor a second accountant of the firm.'),
  card('c2', 'Audit against investigation', 'An audit gives an opinion on a year’s accounts. An investigation answers a special question, often over several years.', 'A buyer has five years of a mill’s profits studied: an investigation.', 'Thinking that every audit starts from a suspicion.'),
  card('c3', 'Main aim of a financial audit', 'An opinion on whether the accounts give a true and fair view, based on reasonable assurance.', 'Finding fraud and error comes second and serves the first.', 'Putting the finding of fraud first.'),
  card('c3', 'Reasonable assurance', 'A high level of assurance, but not a complete one.', 'Reached when there is enough good evidence to bring audit risk to a low level.', 'Promising that no figure is wrong.'),
  card('c3', 'Material misstatement', 'A wrong or missing item that could influence what users decide. Size, nature and circumstances all count.', '₹ 90,000 left out, which turns a profit into a loss.', 'Judging by size alone.'),
  card('c3', 'Fraud and error', 'A fraud is intended, an error is not. Either can make accounts materially wrong.', 'A false invoice is a fraud. A slip in adding up is an error.', 'Saying that an auditor need not plan for fraud.'),
  card('c4', 'Principles of professional conduct', 'Integrity, objectivity and independence, competence and due care, confidentiality.', 'An auditor who owns shares in the client is not independent.', 'Mixing up a false statement (integrity) with a tie or interest (independence).'),
  card('c4', 'Professional scepticism', 'A questioning mind that looks for support and notices what does not fit.', 'Asking for the delivery note, and not only for the manager’s word.', 'Taking it to mean that everybody is a suspect.'),
  card('c5', 'Limits of an audit', 'Estimates in the accounts, evidence that only persuades, samples, weak points of controls, and limits of time and cost.', 'Two people act together and get round a control.', 'Using these limits as an excuse for too little work.'),
  card('c5', 'What does an audit add?', 'It makes accounts more reliable for lenders, owners, partners and tax officers, and is a moral check on the staff.', 'A bank lends on the strength of audited accounts.', 'Reading a clean report as praise of the management.'),
  card('c6', 'Statutory against voluntary audit', 'Law orders the first and fixes its scope. An agreement decides on the second.', 'Every company must be audited. A sole trader may choose it.', 'Letting directors cut the scope of an audit set by law.'),
  card('c6', 'Continuous audit', 'Checking all through the year. It finds errors early, but costs more, and figures may be changed after the check.', 'Fortnightly visits to a chain of shops.', 'Forgetting to note the totals already checked.'),
  card('c6', 'Final and interim audit', 'A final audit starts after the year’s books are closed. An interim audit runs up to a date within the year.', 'Accounts to 30 September are audited for an interim dividend.', 'Thinking that an interim audit replaces the yearly one.'),
  card('c6', 'Limited review', 'An engagement resting mainly on questions and comparisons, with less assurance than an audit.', 'The unaudited results of a quarter of a listed company.', 'Saying that reviewed results “have been audited”.'),
  card('c7', 'Propriety audit', 'It asks whether spending was wise and for a proper purpose, beyond being lawful and recorded.', 'A costly party paid for by a public body.', 'Thinking that a correct bill ends the matter.'),
  card('c7', 'Operational, management and performance audit', 'The first looks at daily work, the second at the management itself, the third at whether goals were reached.', 'Idle machines; planning at the top; a water scheme for villages.', 'Using the three names for one thing.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A housing society asks its member Leela, a chartered accountant who also keeps its books, to audit them. What is the main objection?',
    hints: ['Whose work would Leela be judging?'],
    working: 'Leela keeps the books. An audit needs somebody who can judge them without being the one who made them.',
    explanation: 'Leela would give an opinion on Leela’s own work, so the audit would not be independent.',
    choices: [
      ['A housing society does not aim at profit, so it cannot be audited', 'Tied the audit to profit.', 'Any body that keeps accounts can be audited.', 'key'],
      ['Leela is qualified, and an audit should be made by a person without training', 'Turned the rule round.', 'Competence is needed as well as independence.'],
      'Leela would be judging Leela’s own work and would not be independent',
      ['An audit is needed only when money is missing from a society', 'Took an audit for an investigation.', 'An audit does not depend on a suspicion.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Eight months after a clean report, a company fails because its only customer went to a rival. Shareholders blame the auditor, who had tested the accounts with care and found them true and fair. Which statement is right?',
    hints: ['What was the opinion about?'],
    working: 'The opinion was on the accounts of a past year. The loss of a customer after the report does not make those accounts wrong. If the danger had been known at the time, the accounts should have said so, but nothing here suggests this.',
    explanation: 'A clean report is an opinion on the accounts, not a promise that the company will survive.',
    choices: [
      ['The auditor is to blame, as a clean report promises that the company will survive', 'Read a promise into the report.', 'The opinion is on the statements of the year.', 'key'],
      ['The auditor is to blame, as an auditor should find customers for the client', 'Gave the auditor the work of the management.', 'Running the business is not the auditor’s duty.'],
      ['The report was worthless, as an opinion can never be relied on', 'Went too far the other way.', 'An opinion based on good evidence is of real use, within its limits.'],
      'The report was on the accounts of the year, and did not promise the future of the company',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company with 90 branches, weak controls and a duty to report by the end of May wants to save fees by ending its continuous audit and having only a final audit. What is the best advice?',
    hints: ['Which features of this company call for work during the year?'],
    working: 'Many branches and weak controls mean many errors, and the report is due soon after the year end. Both speak for checking during the year. The fee saved is small beside these dangers.',
    explanation: 'Keep the continuous audit, since errors must be found early and the time after the year end is short.',
    choices: [
      ['End it, since a final audit always finds the same errors at a lower cost', 'Compared the fees and left out the time.', 'With weak controls and 90 branches, the errors of a year cannot be dealt with in a few weeks.', 'key'],
      'Keep it, since errors must be found early and the time after the year end is short',
      ['End it, since the law does not allow visits during the year', 'Saw a ban that does not exist.', 'An auditor may work at any time of the year.'],
      ['Keep it, since a company with branches may never have a final audit', 'Took the two as excluding each other.', 'The yearly accounts still need work after the close of the books.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A state-owned company paid ₹ 3 crore for a guest house that has stood empty for two years. The board approved it and the papers are complete. An examiner calls the spending improper. What kind of audit is at work?',
    hints: ['Are the papers in doubt, or the good sense of the decision?'],
    working: 'Nobody doubts the bill, the approval or the entry. The doubt is about whether the company should have spent the money.',
    explanation: 'A propriety audit, which goes behind lawful and recorded spending to ask whether it was wise.',
    choices: [
      ['A forensic audit, which looks for fraud', 'Took waste for fraud.', 'Nothing here points to a theft or a forged paper.', 'key'],
      ['A tax audit, which looks at claims', 'Chose the wrong subject.', 'No tax question is raised.'],
      'A propriety audit, which looks at good sense in spending',
      ['An interim audit, which looks at part of a year', 'Named a kind by time.', 'The question is about a decision, not about a period.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'During an audit, Farhan learns that the client will close a factory in a town where Farhan’s cousin is about to buy a shop. Nothing has been announced. Which course respects all principles of conduct?',
    hints: ['Which principle covers what is learnt in the work?', 'Does a good motive change it?'],
    working: 'The news was learnt in the audit and is not public. Passing it on, in plain words or as a hint, would break confidentiality. The wish to help a relative does not give a right to do so.',
    explanation: 'Farhan has to keep silent until the company makes the news public.',
    choices: [
      ['Warn the cousin, since a relative would otherwise lose money', 'Let a good motive outweigh confidentiality.', 'Information of a client is not the auditor’s to give away.', 'key'],
      ['Give the cousin a hint, without naming the company', 'Broke the rule in a quieter way.', 'A hint passes on the same secret.'],
      ['Tell the newspaper, so that everybody learns it at once', 'Took on a decision of the company.', 'It is for the company to announce its plans.'],
      'Say nothing about it until the company itself announces the closure',
    ],
  },
];
const handwritten = writtenOf(T, written);

const glossary = [
  { term: 'Audit', definition: 'An independent examination of evidence that ends in an opinion on whether information, such as accounts, can be relied on.' },
  { term: 'True and fair view', definition: 'A picture of the result and the position that is free from material misstatement and follows the accounting rules.' },
  { term: 'Reasonable assurance', definition: 'A high, but not complete, level of assurance.' },
  { term: 'Misstatement', definition: 'A difference between what the accounts show and what the rules require, including something left out.' },
  { term: 'Material', definition: 'Important enough to influence what users decide on the basis of the accounts.' },
  { term: 'Professional scepticism', definition: 'A questioning mind that is alert to signs of misstatement and weighs evidence critically.' },
  { term: 'Integrity', definition: 'Being straightforward and honest in all professional work.' },
  { term: 'Statutory audit', definition: 'An audit ordered by a law, which also fixes its scope.' },
  { term: 'Interim audit', definition: 'An audit up to a date within the year, between two yearly audits.' },
  { term: 'Continuous audit', definition: 'An audit in which transactions are examined all through the year.' },
  { term: 'Limited review', definition: 'An engagement resting mainly on inquiry and analysis, which gives less assurance than an audit.' },
  { term: 'Investigation', definition: 'An inquiry into a special question for the person who asks for it.' },
  { term: 'Propriety audit', definition: 'An examination of whether spending was wise and proper, and not only lawful and recorded.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M6',
    unitTitle: 'Basic concepts of auditing',
    title: 'Auditing: nature, scope, aims and kinds',
    summary:
      'What an audit is, how it differs from accounting and investigation, its aims, the principles that guide the auditor, what an audit can and cannot do, and the kinds of audit by law, time, scope and subject.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: theoryLadder(T, {
    lesson: 'Lesson: why somebody else must look',
    cards: 'Cards: aims, limits and kinds',
    know: ['Know what an audit is', ['true-of-an-audit', 'tf-nature-of-an-audit', 'whose-work-is-it'], [1]],
    practise: ['Principles, limits and times', ['which-principle-is-broken', 'which-limit-of-an-audit', 'kind-by-time', 'whose-work-is-it']],
    guided: ['Aims and what is material', ['aims-of-an-audit', 'material-or-not', 'worth-and-limits']],
    medium: ['An audit among its neighbours', ['beside-accounting-and-investigation', 'pick-the-breach', 'worth-and-limits'], [2]],
    more: ['Kinds of audit', ['law-and-time', 'match-kind-and-subject', 'kind-by-subject'], [4]],
    complexWritten: [3, 5],
  }),
  glossary,
});
