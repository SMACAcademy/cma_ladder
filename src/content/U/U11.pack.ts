/**
 * U11 Branch audit, joint audit and the audit committee: the topic pack. Sections 143(8) and 177 as in force in
 * December 2026, and SA 299 (Revised), which has replaced the older text that many books still follow.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U11';

const concepts: Concept[] = [
  { id: 'c1', title: 'Who may audit a branch', oneLiner: 'The company’s auditor, or another qualified person. Abroad, the law of that country counts.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Branch report and company’s auditor', oneLiner: 'The branch auditor reports to the company’s auditor, who deals with it.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Joint audit: planning together', oneLiner: 'One audit by several auditors, with one plan and a signed division of work.', links: ['c4', 'c1'] },
  { id: 'c4', title: 'Who answers, and separate opinions', oneLiner: 'Alone for one’s own part, together for the rest. No majority binds an auditor.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Which companies need a committee', oneLiner: 'Listed public companies, and unlisted ones that reach one of three limits.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Members of the audit committee', oneLiner: 'Three directors or more, most of them independent, with a chairperson who can read accounts.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Work of the audit committee', oneLiner: 'It recommends, reviews, approves deals with related parties and may investigate.', links: ['c6', 'c4'] },
];

/** The worked example: losses in a joint audit, in lakhs of rupees. */
export const CASE = { alone: { A: 12, B: 20 }, joint: 15, claim: { A: 27, B: 35 }, total: 47 };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'The auditor of the Madurai branch of Vaigai Foods Ltd. has finished the work. To whom does the branch report go?',
    hints: ['Who writes the report for the members?'],
    working: 'Under section 143(8) the branch auditor sends the report to the company’s auditor, who deals with it in the report to the members.',
    explanation: 'It goes to the company’s auditor.',
    choices: [
      ['To the members of the company', 'Skipped a step.', 'The members receive the report of the company’s auditor.', 'key'],
      ['To the manager of the branch', 'Sent it to the person who was audited.', 'The report is for the company’s auditor.'],
      'To the auditor of the company',
      ['To the Registrar of Companies', 'Named an office that has no part in it.', 'The report is for the company’s auditor.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Three firms are joint auditors. Two of them find the accounts true and fair, the third does not. How do they report?',
    hints: ['Does a majority decide on an opinion?'],
    working: 'Under SA 299 (Revised) nobody has to follow the majority. The third firm gives a separate report. Each report refers to the other one.',
    explanation: 'The third firm reports separately, and the reports refer to each other.',
    choices: [
      'The third firm reports separately, with a cross reference',
      ['All three sign the view of the two firms', 'Let the majority decide.', 'An opinion cannot be voted on.', 'key'],
      ['The board picks the report that it prefers', 'Let the client choose.', 'The members get the opinions of the auditors.'],
      ['The third firm resigns, and nobody mentions why', 'Hid the disagreement.', 'The members have to learn of it.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The audit of a branch**',
      'A bank in Chennai has an office in Guwahati and one in London. Their figures are a part of the bank’s accounts, so they have to be audited too. The Act leaves two ways open.',
      '',
      '1. **The company’s auditor** audits the branch as well.',
      '2. **Another person** does it. In India this must be somebody who is qualified as a company auditor under the Act and is appointed under section 139. For a **branch abroad**, a person who is qualified under **the law of that country** will do.',
      '',
      'For the branch, the branch auditor has the same rights and duties as the company’s auditor under section 143(1) to (4). The duty to report frauds also holds, as far as the branch is concerned.',
      '',
      'The **branch report goes to the company’s auditor**. The company’s auditor decides how to deal with it, and tells the members how it was dealt with. For branches that were not visited, the report says whether proper **returns** were received.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**A joint audit**',
      'Here two or more auditors are appointed for **one** audit of **one** company. The members may ask for this under section 139(3). It is common in large companies, because more hands and more knowledge are at work. It has a price: more fees, friction, and the danger that something falls between two chairs.',
      '',
      '**SA 299 (Revised)** holds for periods from 1 April 2018. The steps are:',
      '- **Before the start**: one strategy and one plan, a common engagement letter, and common written representations from the management.',
      '- **Division**: by units, by items of the accounts or by periods. The paper on it is **signed by all** and sent to those in charge of the company.',
      '- **During the work**: whoever finds something that matters for another part tells the others **in writing**, before the audit is completed.',
      '- **At the end**: they discuss their conclusions and give a **common report**. If they disagree, there are separate reports that refer to each other.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Who answers for what in a joint audit?',
      head: ['Matter', 'Who answers'],
      rows: [
        ['Work that was allotted to one auditor, and its carrying out', 'This auditor alone'],
        ['Work that was not divided', 'All, jointly and severally'],
        ['Planning decisions on common areas, taken together', 'All, jointly and severally'],
        ['A matter that one auditor put to all, and on which they agreed', 'All, jointly and severally'],
        ['Presentation and disclosure, and what the statute asks of the accounts and of the report', 'All, jointly and severally'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: three faults and two firms',
    md: [
      'Firm A audits income and expenses, Firm B assets and liabilities. The paper is signed. Through lack of care three faults remain, and a court fixes the losses.',
      '',
      '- False sales, loss ₹ 12 lakh. Sales belong to Firm A. **Firm A alone.**',
      '- Stock at too high a value, loss ₹ 20 lakh. Stock belongs to Firm B. **Firm B alone.**',
      '- A note that the law demands is missing, loss ₹ 15 lakh. Disclosure is a common matter. **Both, jointly and severally.**',
      '',
      'Jointly and severally means that the company can ask either firm for the whole ₹ 15 lakh. So it can claim up to 12 + 15 = **₹ 27 lakh** from Firm A, or up to 20 + 15 = **₹ 35 lakh** from Firm B. In all it gets no more than 12 + 20 + 15 = **₹ 47 lakh**. The firm that pays the joint loss can ask the other for a share.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The audit committee**',
      'An auditor needs a partner inside the company who does not depend on the managers. That is the audit committee of the board (section 177).',
      '',
      '**Who needs one?** Every **listed public company**. Among the other **public** companies, those that reach one of these limits, as in December 2026:',
      '- paid-up capital of ₹ 10 crore or more',
      '- turnover of ₹ 100 crore or more',
      '- loans, debentures and deposits together above ₹ 50 crore',
      '',
      'Private companies are outside. So are unlisted public companies that are joint ventures, wholly owned subsidiaries or dormant.',
      '',
      '**Who sits in it?** At least **three directors**, and **more than half** of them independent. Most members, and the chairperson, must be able to read financial statements. For listed companies SEBI adds stricter rules: at least **two thirds** of the members are independent, the chairperson is one of them, and the committee meets at least four times a year, with no more than 120 days between two meetings.',
      '',
      '**What does it do?** It **recommends** the auditor and the fee. It reviews the auditor’s independence, the accounts, the internal financial controls and the use of money from public offers. It approves deals with **related parties**. It may investigate, look at all records and take outside advice. The auditor has a right to be **heard** there when the audit report is considered, but no vote.',
      '',
      'If the board does not follow the committee, the **board’s report** says so, with the reasons.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why must the independent directors be in the majority?**',
      'Think of an auditor who finds that the finance head has shown profits too early. If the auditor could speak only to the finance head, the matter would end there. If the committee were made up of managers, it would end one floor higher.',
      '',
      'An independent director has no salary from the company and no department to defend. With a majority of such people, a bad message cannot be voted away by those who caused it. The same thought stands behind the **vigil mechanism**. An employee who has seen something wrong can report it without going through the boss, and is protected against revenge.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Who may audit a branch in India?', 'The company’s auditor, or another person qualified under the Act and appointed under section 139.', 'A local firm of chartered accountants.', 'Taking somebody with experience only.'),
  card('c1', 'Branch abroad', 'The company’s auditor, or a person qualified under the law of that country.', 'An accountant in Singapore for the Singapore office.', 'Asking for an Indian qualification.'),
  card('c1', 'Must a branch have its own auditor?', 'No. The company’s auditor may do it.', 'One firm audits all nine branches.', 'Thinking that each branch needs one.'),
  card('c2', 'Path of the branch report', 'Branch auditor, then company’s auditor, then the report to the members.', 'The main report says how the branch report was dealt with.', 'Sending it to the members.'),
  card('c2', 'Rights of a branch auditor', 'The same as those of the company’s auditor under section 143(1) to (4), as far as the branch goes.', 'Access to the vouchers of the branch.', 'Treating the branch auditor as a mere helper.'),
  card('c3', 'Joint audit', 'One audit of one company by two or more auditors.', 'Four firms audit a large bank.', 'Mixing it up with a branch audit.'),
  card('c3', 'Paper on the division of work', 'Signed by all joint auditors and sent to those in charge of the company.', 'Firm A: income. Firm B: assets.', 'Dividing the work by word of mouth.'),
  card('c3', 'News for another joint auditor', 'In writing, before the audit is completed.', 'A contract found in sales changes the stock.', 'Keeping quiet, as it is “not our part”.'),
  card('c4', 'Divided work', 'Each joint auditor answers alone for the allotted part.', 'Stock count missed: Firm B alone.', 'Making all of them pay for everything.'),
  card('c4', 'Common matters', 'Undivided work, planning decisions taken together, matters agreed on, disclosure, the report.', 'A missing note: both firms.', 'Leaving disclosure to one firm.'),
  card('c4', 'Disagreement among joint auditors', 'Separate reports that refer to each other. No majority rule.', 'Two for a clean opinion, one against.', 'Signing the view of the majority.'),
  card('c5', 'Three limits for an audit committee', 'Unlisted public company: capital ₹ 10 crore, turnover ₹ 100 crore, or borrowings above ₹ 50 crore.', 'Capital ₹ 3 crore, turnover ₹ 120 crore: yes.', 'Asking for all three.'),
  card('c5', 'Who is outside section 177(1)?', 'Private companies, and unlisted public ones that are joint ventures, wholly owned subsidiaries or dormant.', 'A private company with a turnover of ₹ 300 crore.', 'Looking at the size first.'),
  card('c6', 'Members under the Act', 'At least three directors, with a majority of independent ones.', 'Four of six.', 'Taking one half for a majority.'),
  card('c6', 'Quorum in a listed company', 'Two members or one third, whichever is greater, with two independent directors.', '9 members: 3.', 'Taking the smaller number.'),
  card('c7', 'Appointing an auditor: who does what?', 'The committee recommends, the board proposes, the members appoint.', 'The board disagrees: back to the committee, with reasons.', 'Letting the committee appoint.'),
  card('c7', 'Auditor before the committee', 'Heard when the audit report is considered. No vote.', 'The auditor explains a qualification.', 'Giving the auditor a vote.'),
  card('c7', 'Vigil mechanism', 'A protected way for directors and employees to report genuine concerns.', 'A clerk reports a bribe.', 'Thinking that only listed companies need it.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Tapi Mills Ltd. has a branch in Mauritius. Whom can it NOT take as auditor of this branch?',
    hints: ['Two laws can give the qualification.'],
    working: 'The branch may be audited by the company’s auditor, or by a person who is qualified under the law of Mauritius. The branch manager is an employee and has no such place.',
    explanation: 'The manager of the branch cannot audit it.',
    choices: [
      ['The auditor of Tapi Mills Ltd.', 'Overlooked the first way.', 'The company’s auditor may audit every branch.'],
      ['An auditor qualified under the law of Mauritius', 'Asked for an Indian qualification.', 'For a branch abroad, the law of that country counts.', 'key'],
      ['A firm that is appointed for this branch only', 'Thought that one firm has to audit all branches.', 'A qualified firm may be appointed for one branch.'],
      'The experienced manager of this branch',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'An unlisted public company, neither a joint venture nor a wholly owned subsidiary nor dormant, has a paid-up capital of ₹ 6 crore, a turnover of ₹ 80 crore, bank loans of ₹ 35 crore and public deposits of ₹ 22 crore. Does it need an audit committee?',
    conventions: ['Limits as in December 2026: capital of ₹ 10 crore or more; turnover of ₹ 100 crore or more; loans, debentures and deposits together above ₹ 50 crore.'],
    hints: ['Which figures have to be added?'],
    working: 'Capital and turnover are below their limits. Loans and deposits together are 35 + 22 = ₹ 57 crore, which is above ₹ 50 crore. One limit is enough.',
    explanation: 'Yes, as loans and deposits are ₹ 57 crore together.',
    choices: [
      ['No, as loans of ₹ 35 crore are below ₹ 50 crore', 'Left out the deposits.', 'Loans, debentures and deposits are added up.', 'key'],
      'Yes, as loans and deposits together exceed ₹ 50 crore',
      ['No, as only listed companies need an audit committee', 'Overlooked the three limits.', 'Larger unlisted public companies need one too.'],
      ['Yes, as every public company needs an audit committee', 'Dropped the limits.', 'An unlisted public company below all limits needs none.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Firm A (income) and Firm B (assets) agreed in the plan to count stock in 10 of 40 stores, a number that was clearly too small. Firm B counted the 10 stores with care. Stock was missing in the other 30. Who answers under SA 299 (Revised)?',
    hints: ['What was wrong: the decision, or its carrying out?', 'Who took the decision?'],
    working: 'Firm B carried out the agreed tests with care, so its own work is without fault. The fault lies in the decision on the extent, which both firms took together in planning. For such decisions all joint auditors answer jointly and severally.',
    explanation: 'Both answer, as the number was fixed together.',
    choices: [
      ['Firm B alone, as stock belongs to its part', 'Looked at the division only.', 'Firm B did what was agreed. The common decision was at fault.', 'key'],
      ['Firm A alone, as it should have checked Firm B', 'Gave Firm A a duty of review.', 'Joint auditors need not review the work of each other.'],
      'Both firms, as the number was decided together',
      ['Neither firm, as every audit works with samples', 'Took any sample for enough.', 'The number was clearly too small.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'The branch auditor reports that debts of ₹ 4 lakh at the branch are doubtful. The company has debts of ₹ 90 crore in all. The company’s auditor decides not to qualify the report on the company for this. Is this open to the auditor?',
    hints: ['Who decides how to deal with a branch report?', 'What matters for the company as a whole?'],
    working: 'The company’s auditor deals with the branch report as the auditor finds necessary, and says in the report on the company how it was dealt with. ₹ 4 lakh is tiny beside ₹ 90 crore, so it need not change the opinion on the company.',
    explanation: 'Yes, as the amount is small for the company as a whole.',
    choices: [
      'Yes, if the report says how it was dealt with',
      ['No, as each remark of a branch auditor must be repeated', 'Left the auditor no judgement.', 'The auditor decides how to deal with it.', 'key'],
      ['No, as the branch auditor ranks above the main auditor', 'Turned the order round.', 'The branch auditor reports to the company’s auditor.'],
      ['Yes, and the branch report need not even be mentioned', 'Went too far.', 'The report says how branch reports were dealt with.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The audit committee of an unlisted public company consists of four directors, and two of them are independent. All can read financial statements. What is right under section 177?',
    conventions: ['The law is taken as in December 2026.'],
    hints: ['What is a majority of four?'],
    working: 'Independent directors have to form a majority. More than half of four is three. Two are only one half, so at least one more independent director is needed. A fifth member who is independent would give three of five, and that is a majority.',
    explanation: 'Two of four are no majority.',
    choices: [
      ['It is in order, as one half is independent', 'Took one half for a majority.', 'A majority is more than half.', 'key'],
      ['It is too large, as three members are the limit', 'Took the minimum for a maximum.', 'Three is the smallest number.'],
      ['It is in order, as all can read the accounts', 'Checked one of two conditions.', 'The majority of independent directors is needed as well.'],
      'It is not in order, as a majority is missing',
    ],
  },
];

const glossary = [
  { term: 'Branch office', definition: 'A place of business of a company apart from its head office.' },
  { term: 'Branch auditor', definition: 'The person who audits the accounts of a branch and reports to the company’s auditor.' },
  { term: 'Branch return', definition: 'A summary that a branch sends to the head office at regular times.' },
  { term: 'Joint audit', definition: 'One audit of one entity by two or more auditors.' },
  { term: 'Allocation of work', definition: 'The written division of the audit among joint auditors.' },
  { term: 'Jointly and severally', definition: 'Together and each for the whole, so that the claim can be made against any of them.' },
  { term: 'Those charged with governance', definition: 'The persons who oversee the direction of a company, such as its board or audit committee.' },
  { term: 'Other Matter paragraph', definition: 'A paragraph of the audit report on something outside the accounts that helps the reader to understand the audit.' },
  { term: 'Audit committee', definition: 'A committee of the board that watches over accounts, controls and audit.' },
  { term: 'Independent director', definition: 'A director without ties to the company or its owners that could bend the judgement.' },
  { term: 'Related party', definition: 'A person or company close to the company, such as a director, a relative of a director or a sister company.' },
  { term: 'Omnibus approval', definition: 'One approval in advance for many deals of the same kind.' },
  { term: 'Vigil mechanism', definition: 'A protected way to report genuine concerns inside a company.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Branch audit, joint audit and the audit committee',
    summary: 'Who may audit a branch and where the branch report goes, how joint auditors plan, divide and answer for their work under SA 299 (Revised), and which companies need an audit committee, who sits in it and what it does.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: branches, joint auditors, the committee',
    cards: 'Cards: who reports, who answers',
    know: ['Name the auditor and the task', ['may-this-person-audit-the-branch', 'true-of-branch-audit', 'whose-task'], [1]],
    practise: ['Joint audits and members', ['for-or-against-joint-audit', 'tf-several-auditors', 'true-of-the-members']],
    guided: ['Several auditors at work', ['planning-together', 'who-answers', 'branch-cases'], [5]],
    medium: ['Which company needs a committee?', ['why-a-committee', 'quorum-of-a-listed-company', 'committee-at-work'], [2]],
    more: ['Dates, duties and cases', ['last-day-to-ratify', 'who-answers', 'committee-at-work', 'branch-cases']],
    complexWritten: [3, 4],
  }),
  glossary,
});
