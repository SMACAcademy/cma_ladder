/** U17 The audit report, and modified opinions: the topic pack, a theory topic built on SA 700, 701, 705, 706, 710, 720 and 570. */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U17';

const concepts: Concept[] = [
  { id: 'c1', title: 'Report and certificate', oneLiner: 'A report gives an opinion. A certificate confirms facts that can be checked exactly.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'The parts of the report', oneLiner: 'Opinion first, its basis next, then duties, and the answers under the Act at the end.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Choosing the opinion', oneLiner: 'Wrong or not proved? Narrow or wide? Two questions lead to four opinions.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'Writing a modified report', oneLiner: 'Changed headings, the reason, the effect in money, and “except for”.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Emphasis, other matter, key audit matters', oneLiner: 'Added paragraphs draw attention and never replace a modified opinion.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Going concern, last year, annual report', oneLiner: 'SA 570, SA 710 and SA 720 each have their own effect on the report.', links: ['c5', 'c3'] },
  { id: 'c7', title: 'Signature, place, date and UDIN', oneLiner: 'Signed in person, never dated before the evidence is complete.', links: ['c2', 'c1'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The auditor of Revathi Mills Ltd. finds that one debt was not written off. The amount is material, the rest of the accounts is right, and the directors refuse to correct it. Which opinion fits?',
    hints: ['Is something wrong or not proved?', 'Does it reach beyond one item?'],
    working: 'The accounts are misstated, and the auditor knows by how much. The error is material, but it is confined to one item.',
    explanation: 'A qualified opinion: true and fair, except for this matter.',
    choices: [
      ['A disclaimer of opinion', 'Took a known error for missing evidence.', 'The auditor knows the facts and can give an opinion.'],
      'A qualified opinion',
      ['An adverse opinion', 'Overlooked that one item only is wrong.', 'An adverse opinion is for harm that runs through the accounts.', 'key'],
      ['An unmodified opinion', 'Overlooked that the amount is material.', 'Readers would be misled by a clean report.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'An unlisted company has left a certain loss out of its accounts. The directors suggest: “Give a clean opinion and mention the loss in an emphasis of matter paragraph.” What is right?',
    hints: ['To what may an emphasis of matter refer?'],
    working: 'An emphasis points to something that is properly shown in the accounts. Here the accounts are misstated, so SA 705 applies.',
    explanation: 'The opinion must be modified, since the accounts are misstated.',
    choices: [
      ['The suggestion is good, since readers would learn of the loss', 'Let a paragraph replace the opinion.', 'The opinion would still call misstated accounts true and fair.', 'key'],
      ['The loss belongs in an other matter paragraph', 'Took a fault of the accounts for a point about the audit.', 'An other matter paragraph is not about items of the accounts.'],
      ['The loss needs no mention, as the company is not listed', 'Tied the duty to a listing.', 'Every audit report has to be right.'],
      'The opinion must be modified, since the accounts are misstated',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One page that people read**',
      'Months of audit work end in a few pages. Banks, investors and workers read them to learn one thing: can the accounts be trusted? So the **audit report** has a fixed form, and every unusual word in it is a signal.',
      '',
      '**Report or certificate?** A report gives an **opinion** on accounts that contain many estimates. A **certificate** confirms **facts** that can be verified exactly, such as the exports booked in a quarter. A report gives reasonable assurance and no guarantee. A certificate that turns out to be wrong can make the auditor liable, as the reader was told that the facts had been checked.',
      '',
      '**The rules** are in the Standards on Auditing: SA 700 (the report), 701 (key audit matters), 705 (modified opinions), 706 (emphasis of matter and other matter), 710 (last year’s figures), 720 (the rest of the annual report) and 570 (going concern).',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The report on the accounts of a company, in the order of SA 700',
      head: ['Part', 'What it holds'],
      rows: [
        ['Title and addressee', '“Independent Auditor’s Report”, to the members'],
        ['Opinion', 'Which accounts were audited, and whether they are true and fair'],
        ['Basis for Opinion', 'Standards followed, auditor independent, evidence enough'],
        ['Material Uncertainty Related to Going Concern', 'Only if there is one, and it is disclosed'],
        ['Key Audit Matters', 'Listed entities: what needed most attention in the audit'],
        ['Other Information', 'The rest of the annual report: read, but no opinion on it'],
        ['Responsibilities of Management', 'Preparing the accounts, controls, going concern'],
        ['Auditor’s Responsibilities', 'Reasonable assurance, and how an audit is made'],
        ['Report on Other Legal and Regulatory Requirements', 'Answers under the Companies Act and the orders made under it'],
        ['Signature, place, date', 'The partner’s own name and the firm, membership and registration numbers, UDIN'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Two questions, four opinions',
    steps: [
      { title: 'Is it material?', md: 'Add up the errors that were not corrected. If they are too small to influence readers, the opinion is **unmodified** (clean).' },
      { title: 'Wrong, or not proved?', md: 'Does the evidence show a **misstatement**? Or is the **evidence missing**?' },
      { title: 'Narrow or wide?', md: 'Is the harm confined to one or a few items? Or is it **pervasive**: spread over much of the accounts, or basic to understanding them?' },
      { title: 'Read the answer', md: 'Narrow: a **qualified** opinion in both cases. Wide and wrong: **adverse**. Wide and not proved: a **disclaimer**.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: the same stock, four reports',
    md: [
      'Sharada Stores Ltd. shows a stock of ₹ 90 lakh. Materiality is ₹ 10 lakh.',
      '',
      '- Stock worth ₹ 2 lakh is damaged and still shown at cost. This is below materiality. **Unmodified opinion.**',
      '- The damaged stock is ₹ 25 lakh, and the directors refuse to write it down. Material, but one item. **Qualified opinion**: “except for the effects of ...”',
      '- One depot with stock of ₹ 25 lakh was closed to the auditor, and no other test worked. Material, one item, not proved. **Qualified opinion**: “except for the **possible** effects of ...”',
      '- The fire that damaged the stock also destroyed all books of the year. Hardly anything can be proved. **Disclaimer of opinion.**',
      '',
      'And adverse? Suppose that the stock, the sales, the debtors and the tax are all proved to be badly wrong. The auditor then **knows** that the accounts mislead, and says so.',
    ].join('\n'),
    table: {
      caption: 'The table of SA 705',
      head: ['What is the matter?', 'Material, not pervasive', 'Material and pervasive'],
      rows: [
        ['The accounts are misstated', 'Qualified opinion', 'Adverse opinion'],
        ['Evidence cannot be obtained', 'Qualified opinion', 'Disclaimer of opinion'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Added parts that leave the opinion as it is',
      head: ['Part', 'What it is about', 'Example'],
      rows: [
        ['Emphasis of matter (SA 706)', 'Something properly shown in the accounts, and fundamental', 'A flood after the year end, described in a note'],
        ['Other matter (SA 706)', 'The audit or the report, not an item of the accounts', 'Last year was audited by another firm'],
        ['Key audit matters (SA 701)', 'What needed most attention in the audit; a must for listed entities', 'Forecasts behind the value of goodwill'],
        ['Material uncertainty (SA 570)', 'Serious doubt about survival, properly disclosed', 'The main lender has left'],
        ['Other information (SA 720)', 'A wrong statement in the rest of the annual report', 'The chairperson’s letter overstates the growth'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**How is a modified report written?**',
      '- The heading changes: “Qualified Opinion”, “Adverse Opinion” or “Disclaimer of Opinion”, and “Basis for ...” with it.',
      '- The basis describes the matter and states its **effect in money**, or says that it cannot be measured.',
      '- An adverse opinion says that the accounts **do not** give a true and fair view.',
      '- In a disclaimer the auditor “was engaged to audit” and expresses **no opinion**. Key audit matters are left out, unless a law asks for them.',
      '- Those charged with governance hear about the reason and the wording **before** the report is issued.',
      '',
      '**What if the management blocks a test?** Ask for the limit to be lifted. If that fails, inform those charged with governance and try other tests. If the evidence is still missing, qualify the opinion. If the gap could be pervasive, withdraw where the law allows it, or disclaim.',
      '',
      '**Going concern has three outcomes (SA 570)**',
      '- The basis is right, and the doubt is disclosed: a **clean** opinion with a separate section on the uncertainty.',
      '- The basis is right, but the doubt is **not** disclosed properly: a **qualified or adverse** opinion.',
      '- The basis is wrong, as the company cannot go on: an **adverse** opinion, even if a note explains it.',
      '',
      '**Last year’s figures (SA 710).** If they were not audited, or were audited by somebody else and the auditor refers to it, an other matter paragraph says so. A problem of last year that is still open leads to a modified opinion again.',
      '',
      '**Signature and date.** The partner signs in person and for the firm. The date may not be earlier than the day on which the evidence is complete, and that includes the approval of the accounts by the directors. A **UDIN** lets anyone check on the portal of the Institute that a real member has signed.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not simply write “qualified” whenever something is wrong?**',
      '“Except for” tells readers: ignore this one point and trust the rest. That is useful when the rest is good. If the harm runs through everything, there is no rest to trust, and “except for” would be a false comfort. So the strength of the words must fit the spread of the harm.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Audit report', 'A written opinion on whether financial statements give a true and fair view, with reasonable assurance.', 'The yearly report to the members of a company.', 'Reading it as a guarantee of every figure.'),
  card('c1', 'Auditor’s certificate', 'A written confirmation of facts that were verified exactly, for a stated purpose.', 'The value of exports booked from April to June.', 'Certifying a forecast.'),
  card('c2', 'First two sections of an audit report', 'Opinion, and directly after it the Basis for Opinion.', 'SA 700 fixes these two places.', 'Keeping the opinion for the end.'),
  card('c2', 'Basis for Opinion', 'It says that the Standards on Auditing were followed, that the auditor is independent, and that the evidence is enough.', '“We believe that the evidence is sufficient and appropriate.”', 'Describing the duties of management here.'),
  card('c2', 'Report on Other Legal and Regulatory Requirements', 'The part after the audit of the accounts, with the answers that the Companies Act and its orders ask for.', 'Books kept, directors not disqualified, audit trail used.', 'Mixing these answers with the opinion.'),
  card('c3', 'Qualified opinion', 'True and fair except for a matter, wrong or not proved, that is material but not pervasive.', 'One bad debt of ₹ 20 lakh not written off.', 'Using it when the harm runs through all the accounts.'),
  card('c3', 'Adverse opinion', 'The accounts do not give a true and fair view: a proved misstatement is material and pervasive.', 'Three large subsidiaries left out of the group accounts.', 'Giving it when evidence is only missing.'),
  card('c3', 'Disclaimer of opinion', 'No opinion, because evidence is missing and the possible effects are material and pervasive.', 'All records burnt, no other source.', 'Using it as a mild form of an adverse opinion.'),
  card('c3', 'Pervasive', 'Not confined to particular items; or covering a large part of the accounts; or concerning a disclosure basic to understanding them.', 'The wrong basis of accounting touches every figure.', 'Taking every large amount for pervasive.'),
  card('c4', '“Effects” and “possible effects”', '“Except for the effects” stands for a known misstatement, “except for the possible effects” for missing evidence.', 'Stock too high by ₹ 14 lakh: effects.', 'Using the two phrases as equals.'),
  card('c4', 'What the basis of a modified opinion states', 'The matter, the reason, and the effect in money, or that it cannot be measured.', 'Profit would have been ₹ 86 lakh instead of ₹ 1 crore.', 'Hinting at a problem without a figure.'),
  card('c4', 'The management limits the audit', 'Ask to lift the limit, inform those charged with governance, try other tests; then qualify, or withdraw or disclaim.', 'Letters to customers are forbidden.', 'Disclaiming at once.'),
  card('c5', 'Emphasis of matter', 'Points to a matter that is properly shown in the accounts and fundamental to understanding them. The opinion is not modified.', 'A note on a flood after the year end.', 'Using it for something the accounts leave out.'),
  card('c5', 'Other matter', 'A point that is not in the accounts but matters for understanding the audit, the auditor’s duties or the report.', 'Last year’s figures were not audited.', 'Using it for a misstatement.'),
  card('c5', 'Key audit matters', 'What was of most significance in the audit of the year, why, and how it was dealt with. A must for listed entities.', 'The forecasts behind goodwill.', 'Taking it for a separate opinion on goodwill.'),
  card('c6', 'Going concern doubt, well disclosed', 'A clean opinion with a section “Material Uncertainty Related to Going Concern” (SA 570).', 'The main lender left; the note says so.', 'Qualifying the opinion because of the doubt.'),
  card('c6', 'Going concern basis used wrongly', 'An adverse opinion, whether or not a note explains the matter.', 'Closing down is certain, accounts drawn up as usual.', 'Thinking that a note cures it.'),
  card('c6', 'Other information (SA 720)', 'The auditor reads the rest of the annual report, gives no opinion on it, and reports a material misstatement that is not corrected.', 'Sales up 30% in the letter, 3% in the accounts.', 'Ignoring it, because it is not audited.'),
  card('c7', 'Date of the audit report', 'Not before the evidence is complete, which includes the directors’ approval of the accounts.', 'Approval on 20 May: the report is dated 20 May or later.', 'Dating it at the balance sheet date.'),
  card('c7', 'UDIN', 'A unique document identification number that a chartered accountant generates for each report or certificate, so that readers can check who signed it.', 'It is entered on the portal of the Institute.', 'Taking it for the membership number.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'An auditor could not attend the stock count at two depots. The stock there is material. Lorry records, sales after the year end and a later count, worked back, all prove the quantity. Which opinion fits, if all else is in order?',
    hints: ['Is evidence still missing at the end of the audit?'],
    working: 'A test that failed is no reason for a modified opinion if other tests give enough evidence. Here three sources agree.',
    explanation: 'An unmodified opinion, as other tests have proved the stock.',
    choices: [
      ['A qualified opinion, as the count was not attended', 'Stopped at the test that failed.', 'What counts is the evidence at the end of the audit.', 'key'],
      ['A disclaimer of opinion, as evidence was missing', 'Overlooked the other tests, and the spread.', 'Nothing is missing any more, and two depots are not the whole.'],
      'An unmodified opinion, as other tests have proved the stock',
      ['An adverse opinion, as the client’s controls failed', 'Took weak controls for wrong accounts.', 'The stock has been proved to be right.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A report says: “Except for the possible effects of the matter described below, the accounts give a true and fair view.” What has happened?',
    hints: ['Which word is unusual?'],
    working: '“Possible” shows that the auditor does not know the effect. Evidence on a material matter is missing, and the harm is not pervasive.',
    explanation: 'Evidence on one material matter could not be obtained.',
    choices: [
      'Evidence on one material matter could not be obtained',
      ['One material misstatement was found and not corrected', 'Overlooked the word “possible”.', 'For a known error the report says “except for the effects”.', 'key'],
      ['Evidence on most of the accounts could not be obtained', 'Overlooked that the rest is accepted.', 'Then the report would be a disclaimer.'],
      ['The accounts were found to be misleading as a whole', 'Took a qualification for an adverse opinion.', 'The report still says “true and fair” for the rest.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The note of a company describes serious doubt about its survival in full. The use of the going concern basis is right. The auditor also finds a material error in stock, which the directors refuse to correct. What should the report contain?',
    hints: ['Deal with the two matters one after the other.'],
    working: 'The doubt is disclosed, so it gets the separate section of SA 570. The stock is misstated in one item, so SA 705 asks for a qualified opinion.',
    explanation: 'A qualified opinion for the stock, and a section on the uncertainty.',
    choices: [
      ['An adverse opinion, as two problems make the harm pervasive', 'Added two matters that are different in kind.', 'The doubt is disclosed and is no misstatement.', 'key'],
      ['A clean opinion, with one section on both matters', 'Let the error slip under the doubt.', 'The error in stock has to change the opinion.'],
      ['A qualified opinion for both, as each of them is material', 'Qualified for a doubt that is disclosed.', 'Only the stock is misstated.'],
      'A qualified opinion for the stock, and a section on the uncertainty',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Where in an audit report does a reader find the auditor’s view on whether the accounts are true and fair?',
    hints: ['SA 700 puts first what readers want most.'],
    working: 'The opinion is the first section of the report, and its basis follows directly.',
    explanation: 'In the first section, under the heading “Opinion”.',
    choices: [
      ['In the last section, just above the signature', 'Expected the result at the end.', 'The last section holds the answers under the Act.', 'key'],
      'In the first section, under the heading “Opinion”',
      ['In the section on the responsibilities of management', 'Looked in the wrong place.', 'That section tells what the directors have to do.'],
      ['In a letter that goes to the audit committee only', 'Took the view for a secret.', 'The members receive it in the report.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The auditor of a listed bank tested the estimate of loan losses with great effort and is satisfied with it. Where is this described?',
    hints: ['The opinion is clean. What needed most attention?'],
    working: 'SA 701 asks for the matters of most significance in the audit of a listed entity, with the reason and the way they were tested.',
    explanation: 'Under “Key Audit Matters”.',
    choices: [
      ['Under “Basis for Qualified Opinion”', 'Took a hard area for a wrong one.', 'The auditor is satisfied with the estimate.'],
      ['Under “Other Matter”', 'Chose the paragraph for points outside the accounts.', 'Loan losses are an item of the accounts.'],
      'Under “Key Audit Matters”',
      ['Under “Emphasis of Matter”', 'Took the audit effort for a point on understanding the accounts.', 'What was most significant in the audit is a key audit matter, and is not repeated as an emphasis.', 'key'],
    ],
  },
];

const glossary = [
  { term: 'Audit report', definition: 'The auditor’s written opinion on financial statements, in the form laid down by the Standards on Auditing.' },
  { term: 'Auditor’s certificate', definition: 'A written confirmation of facts that the auditor has verified.' },
  { term: 'Unmodified opinion', definition: 'A clean opinion: the accounts give a true and fair view in all material respects.' },
  { term: 'Modified opinion', definition: 'A qualified opinion, an adverse opinion or a disclaimer of opinion.' },
  { term: 'Material', definition: 'Able to influence the decisions that readers take on the basis of the accounts.' },
  { term: 'Pervasive', definition: 'Not confined to particular items, or covering a large part of the accounts, or basic to understanding them.' },
  { term: 'Emphasis of matter', definition: 'A paragraph that points to a matter properly shown in the accounts and fundamental to understanding them.' },
  { term: 'Other matter', definition: 'A paragraph on a point outside the accounts that helps readers to understand the audit or the report.' },
  { term: 'Key audit matters', definition: 'The matters of most significance in the audit of the year, reported for listed entities.' },
  { term: 'Those charged with governance', definition: 'The persons who oversee the direction of an entity, such as its board or audit committee.' },
  { term: 'UDIN', definition: 'Unique document identification number, which shows that a member of the Institute has issued a document.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'The audit report, and modified opinions',
    summary: 'How an audit report differs from a certificate, what its parts hold and in what order, how to choose between a clean, a qualified, an adverse and a disclaimed opinion, how a modified report is worded, and what emphasis of matter, other matter, key audit matters and going concern do to the report.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: one page that people read',
    cards: 'Cards: opinions, paragraphs, signature',
    know: ['Know the report', ['true-of-report-and-certificate', 'tf-report-and-certificate', 'match-parts-of-the-report', 'true-of-signature-and-date'], [4]],
    practise: ['Sections and terms', ['which-part-holds-this', 'match-opinions', 'report-or-certificate']],
    guided: ['Which opinion?', ['which-opinion', 'read-the-wording'], [2]],
    medium: ['Added paragraphs and going concern', ['true-of-added-paragraphs', 'which-paragraph', 'going-concern-and-more'], [5]],
    more: ['Opinions, wording and dates', ['which-opinion', 'read-the-wording', 'sign-place-and-date']],
    complexWritten: [1, 3],
  }),
  glossary,
});
