/**
 * U13 Secretarial audit: the topic pack. Section 204 with rule 9, and regulation 24A of the SEBI regulations on listed
 * companies as it stands since the changes of December 2024, all as in force in December 2026.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U13';

const concepts: Concept[] = [
  { id: 'c1', title: 'An audit of compliance', oneLiner: 'It asks whether the company has followed company law and other laws that apply.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Which companies need it', oneLiner: 'Listed companies, large public ones, and every company with large bank loans.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Who may do it', oneLiner: 'A company secretary in practice, and for listed companies one with a peer review and no tie.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Appointment and terms', oneLiner: 'The board appoints. In listed companies the members approve, for one or two terms.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'The report in Form MR-3', oneLiner: 'Laws, board, systems and major events of the year.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'After the report', oneLiner: 'Annex it, explain each remark, and answer for a breach.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'More rules for listed companies', oneLiner: 'Subsidiaries, a compliance report in 60 days, and excluded services.', links: ['c4', 'c6'] },
];

/** The worked example: four companies, in crore of rupees. */
export const CASES = [
  { name: 'A', isPublic: true, capital: 42, turnover: 260, loans: 0, needed: true },
  { name: 'B', isPublic: false, capital: 70, turnover: 500, loans: 90, needed: false },
  { name: 'C', isPublic: false, capital: 8, turnover: 120, loans: 105, needed: true },
] as const;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Vaigai Foods is a private company with a paid-up capital of ₹ 55 crore, a turnover of ₹ 300 crore and bank loans of ₹ 40 crore. Does section 204 ask for a secretarial audit?',
    conventions: ['Limits as in December 2026: public company with capital of ₹ 50 crore or turnover of ₹ 250 crore, or more; every company with bank loans of ₹ 100 crore or more.'],
    hints: ['Which of the three limits holds for a private company?'],
    working: 'The limits for capital and turnover are for public companies. A private company is covered only through loans from banks and public financial institutions of ₹ 100 crore or more. ₹ 40 crore are below this.',
    explanation: 'No, as the bank loans are below ₹ 100 crore.',
    choices: [
      ['Yes, as the capital reaches ₹ 50 crore', 'Used a limit for public companies.', 'It does not hold for a private company.', 'key'],
      ['Yes, as the turnover reaches ₹ 250 crore', 'Used a limit for public companies.', 'It does not hold for a private company.'],
      'No, as its bank loans are below ₹ 100 crore',
      ['No, as private companies are never covered', 'Went too far.', 'Large bank loans bring the duty for private companies too.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'The secretarial audit report has a remark on late board meetings. What does the board have to do?',
    hints: ['Whose opinion is it, and who answers it?'],
    working: 'Section 204(3) asks the board to explain in full every qualification, observation or other remark in its own report. It cannot change the remark.',
    explanation: 'Explain it in full in the board’s report.',
    choices: [
      ['Remove the remark before the printing', 'Changed the opinion of another person.', 'The board may explain, and not remove.', 'key'],
      'Explain the remark fully in its own report',
      ['Hold all the meetings again at the right dates', 'Tried to undo the past.', 'The section asks for an explanation.'],
      ['Ask the stock exchange to judge the remark', 'Named a body with no part in it.', 'The board explains it to the members.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Rules, not figures**',
      'The auditor of the accounts asks, “Are the figures true and fair?” The cost auditor asks, “What did a unit cost?” The **secretarial auditor** asks a third question: **“Has the company followed the law?”** Were meetings called in time? Are registers and returns in order? Was the board made up as the law asks? Did nobody trade on secret information?',
      '',
      '**Which companies need it? (section 204, as in December 2026)**',
      '- every **listed** company',
      '- a **public** company with a paid-up capital of **₹ 50 crore** or more',
      '- a **public** company with a turnover of **₹ 250 crore** or more',
      '- **every** company, also a private one, with loans of **₹ 100 crore** or more from banks or public financial institutions',
      '',
      'The figures come from the latest audited accounts. One ground is enough.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three companies that are not listed',
    md: [
      '- **A** is public: capital ₹ 42 crore, turnover ₹ 260 crore, no loans. The turnover reaches ₹ 250 crore. **Needed.**',
      '- **B** is private: capital ₹ 70 crore, turnover ₹ 500 crore, bank loans ₹ 90 crore. The limits for capital and turnover are for public companies, and the loans are below ₹ 100 crore. **Not needed.**',
      '- **C** is private: capital ₹ 8 crore, turnover ₹ 120 crore, bank loans ₹ 105 crore. The limit for loans holds for every company. **Needed.**',
      '',
      'B is much larger than C, and still only C needs the audit. The kind of company comes first, and the figure second.',
    ].join('\n'),
    table: { caption: 'Which limit holds for whom?', head: ['Ground', 'Public company', 'Private company'], rows: [['Paid-up capital from ₹ 50 crore', 'Yes', 'No'], ['Turnover from ₹ 250 crore', 'Yes', 'No'], ['Bank loans from ₹ 100 crore', 'Yes', 'Yes']] },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Who may do it?**',
      'A **company secretary in practice**. The company secretary whom the company employs is not in practice, and would be the judge of work done under the same roof.',
      '',
      'In an **unlisted** company the **board** appoints this person by a resolution at a meeting.',
      '',
      '**Listed companies: more rules since 1 April 2025**',
      'Regulation 24A of the SEBI regulations now looks much like the law on auditors of the accounts:',
      '- The person needs a valid certificate of **peer review**.',
      '- The board recommends, and the **members approve** at the annual general meeting.',
      '- An individual serves **one** term of five years, a firm **two**. Then a break of five years follows. Service before 31 March 2025 is not counted.',
      '- A vacancy is filled by the board within **three months**, until the next annual general meeting. A removal needs the approval of the members.',
      '- There are **bars** like those of section 141: an office in the company, a relative as director, shares with a face value above ₹ 1 lakh, a debt above ₹ 5 lakh. Whoever already audits 15 or more companies cannot be appointed.',
      '- Some **services are excluded**, such as internal audit, compliance systems, record keeping, management and investment advice.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The report: Form MR-3**',
      'The report says whether the company has complied with',
      '- the **Companies Act** and the **secretarial standards**',
      '- the laws on **securities** and depositories, and the **regulations of SEBI**',
      '- the law on **foreign exchange**, for investments and loans from abroad',
      '- **other laws** that apply specifically to the company',
      '',
      'It also speaks of the **board** (composition, notice, agenda, recorded dissent), of the **systems** that watch over compliance, and of **major events** such as a merger or a buy-back.',
      '',
      '**What happens next?**',
      'The report is **annexed to the board’s report**. The board **explains every remark in full**. The company has to give all assistance during the audit. Whoever is in default is liable to a penalty of **₹ 2 lakh**: the company, its officers, and also the company secretary in practice. The duty to report **frauds** under section 143(12) holds for the secretarial auditor as well.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'A listed company needs two reports',
      head: ['Point', 'Secretarial audit report', 'Secretarial compliance report'],
      rows: [
        ['Extent', 'All laws that apply', 'Regulations and circulars of SEBI'],
        ['Reader', 'Members, with the yearly report', 'Stock exchanges'],
        ['Time', 'With the yearly report', 'Within 60 days of the year end'],
        ['Also for others?', 'Yes: large unlisted companies, and material unlisted Indian subsidiaries of listed ones', 'No'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why do large bank loans bring the duty even for a private company?**',
      'A private company has few members, and they often run the business themselves. They know what happens. So the law mostly leaves them alone.',
      '',
      'A bank that has lent ₹ 100 crore is in another position. It does not sit in the board meetings. If the loan was taken without a proper resolution, or if a charge was not registered, the bank may lose its security. The money of the bank is the money of its **depositors**. So from this size on, somebody independent has to look at the papers, whatever kind of company it is.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Question of a secretarial audit', 'Has the company followed company law and the other laws that apply?', 'Was the annual return filed in time?', 'Looking for errors in the figures.'),
  card('c1', 'Three audits, three questions', 'Accounts: true and fair? Cost: what did a unit cost? Secretarial: was the law followed?', 'One company can need all three.', 'Letting one replace another.'),
  card('c2', 'Limits for public companies', 'Paid-up capital ₹ 50 crore or turnover ₹ 250 crore, or more, as in December 2026.', 'Capital 42, turnover 260: needed.', 'Using them for private companies.'),
  card('c2', 'Limit for every company', 'Loans of ₹ 100 crore or more from banks or public financial institutions.', 'A private company with bank loans of ₹ 105 crore.', 'Counting loans from directors.'),
  card('c2', 'Listed companies', 'Always need a secretarial audit.', 'A listed company with a capital of ₹ 6 crore.', 'Looking at the size.'),
  card('c3', 'Who may be secretarial auditor?', 'A company secretary in practice.', 'A partner of a firm of company secretaries.', 'Taking the employed company secretary.'),
  card('c3', 'Extra condition for listed companies', 'A valid certificate of peer review.', 'The certificate ran out: no appointment.', 'Reading this condition into section 204.'),
  card('c3', 'Ceiling for listed companies', 'Nobody who already audits 15 or more companies.', 'Secretarial auditor of 15 companies: barred.', 'Taking 20, as for auditors of the accounts.'),
  card('c4', 'Who appoints?', 'Unlisted: the board. Listed: the members, on the board’s recommendation.', 'A resolution at a board meeting.', 'Forgetting the members in a listed company.'),
  card('c4', 'Terms in a listed company', 'Individual: one term of five years. Firm: two. Then a break of five years.', 'Firm approved in 2025: until 2035.', 'Counting the years before 31 March 2025.'),
  card('c4', 'Vacancy in a listed company', 'The board fills it within three months, until the next annual general meeting.', 'Resigned on 9 May: by 9 August.', 'Taking 30 days.'),
  card('c5', 'Form MR-3', 'The form of the secretarial audit report.', 'Laws, board, systems, major events.', 'Mixing it up with CRA-3.'),
  card('c5', 'The board in Form MR-3', 'Composition, notice and agenda in time, recorded dissent.', 'One director voted against a loan.', 'Judging whether the decision was wise.'),
  card('c6', 'Where does the report go?', 'It is annexed to the board’s report.', 'Members read it with the yearly report.', 'Keeping it in a drawer.'),
  card('c6', 'Remarks in the report', 'The board explains each of them in full.', 'Late filing of the annual return.', 'Explaining only the serious ones.'),
  card('c6', 'Breach of section 204', '₹ 2 lakh for the company and for each person in default.', 'Company and two officers: ₹ 6 lakh.', 'Leaving out the company secretary in practice.'),
  card('c7', 'Secretarial compliance report', 'On SEBI rules, to the stock exchanges, within 60 days of the year end.', 'Year end 31 March: by 30 May.', 'Taking it for a copy of Form MR-3.'),
  card('c7', 'Subsidiaries of a listed company', 'Material unlisted subsidiaries in India need a secretarial audit as well.', 'A wholly owned material company without loans.', 'Checking only the limits of section 204.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which question does the secretarial auditor of Tapi Mills Ltd. answer?',
    hints: ['Rules or figures?'],
    working: 'A secretarial audit looks at compliance with company law and other laws. Values, costs and prices belong to other persons.',
    explanation: 'Whether board meetings were called with proper notice.',
    choices: [
      ['Is the stock shown at the right value?', 'Took the audit of the accounts.', 'Values are examined under section 143.', 'key'],
      ['What did one metre of cloth cost?', 'Took the cost audit.', 'Costs are examined under section 148.'],
      'Were board meetings called with proper notice?',
      ['Should the mill buy new looms next year?', 'Took a decision of the management.', 'No auditor decides on purchases.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Tapi Mills Ltd. is listed. Whom can it appoint as secretarial auditor in 2026?',
    conventions: ['The law is taken as in December 2026.'],
    hints: ['Three tests: in practice, peer-reviewed, no tie.'],
    working: 'The person has to be a company secretary in practice with a valid certificate of peer review, and must not be barred. An employee is not in practice. A sister of a director is a relative. Without a peer review there is no appointment.',
    explanation: 'The partner of a peer-reviewed firm without ties.',
    choices: [
      ['Its own company secretary, with twenty years of service', 'Took an employee.', 'An employee is not in practice.', 'key'],
      ['A secretary in practice who waits for a first peer review', 'Overlooked the peer review.', 'A valid certificate is needed.'],
      ['A peer-reviewed secretary, who is a sister of a director', 'Overlooked the relative.', 'A relative who is a director is a bar.'],
      'A peer-reviewed firm without any ties to the company',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A firm of company secretaries has audited a listed company since 2020. The members approved it under the new rules at the annual general meeting of 2025. Until which annual general meeting can it serve at the longest?',
    conventions: ['The law is taken as in December 2026.'],
    hints: ['Do the years from 2020 on count?', 'How many terms does a firm have?'],
    working: 'Service before 31 March 2025 is not counted. A firm may serve two terms of five years, so 2025 + 10 = 2035.',
    explanation: 'Until the annual general meeting of 2035.',
    choices: [
      ['2030', 'Counted the years from 2020 on, or gave the firm one term.', 'The count begins in 2025, and a firm has two terms.', 'key'],
      '2035',
      ['2040', 'Gave the firm three terms.', 'A firm has two terms of five years.'],
      ['2028', 'Took a term of three years.', 'A term has five years.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A listed company has an unlisted Indian subsidiary, which is material under the SEBI regulations. The subsidiary is private, with a turnover of ₹ 90 crore and no loans. Which of the two companies needs a secretarial audit?',
    conventions: ['The law is taken as in December 2026.'],
    hints: ['Test each company by the Act, and then by regulation 24A.'],
    working: 'The parent needs it as a listed company. The subsidiary reaches no limit of section 204, but regulation 24A covers the material unlisted Indian subsidiaries of listed companies.',
    explanation: 'Both companies need it.',
    choices: [
      'Both, the subsidiary because of the SEBI regulations',
      ['The parent only, as the subsidiary reaches no limit', 'Stopped at section 204.', 'Regulation 24A adds material subsidiaries.', 'key'],
      ['The subsidiary only, as the parent has a stock exchange', 'Thought that a listing replaces the audit.', 'Every listed company needs it.'],
      ['Neither, as a group needs one cost audit instead', 'Mixed up two audits.', 'A cost audit has another object.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A company breaks section 204. The company, its managing director and the company secretary in practice are in default. How much are the penalties in all?',
    conventions: ['Section 204(4), as in December 2026: ₹ 2 lakh for the company and for each person in default.'],
    hints: ['Count the heads.'],
    working: 'Three are in default: the company, the managing director and the company secretary in practice. 3 × ₹ 2 lakh = ₹ 6 lakh.',
    explanation: '₹ 6 lakh.',
    choices: [
      ['₹ 2 lakh', 'Took one penalty for all.', 'Each of the three is liable.', 'key'],
      ['₹ 4 lakh', 'Left out one of the three.', 'The company secretary in practice is liable too.'],
      '₹ 6 lakh',
      ['₹ 15 lakh', 'Took ₹ 5 lakh for each.', 'That is the penalty for silence on a fraud in a listed company.'],
    ],
  },
];

const glossary = [
  { term: 'Secretarial audit', definition: 'An audit that asks whether a company has followed company law and other laws that apply.' },
  { term: 'Compliance', definition: 'Acting as laws and rules ask.' },
  { term: 'Company secretary in practice', definition: 'A professional who belongs to the Institute of Company Secretaries of India, serves the public and is no employee of a company.' },
  { term: 'Peer review', definition: 'An examination of the quality of a professional’s work by another professional.' },
  { term: 'Form MR-3', definition: 'The form of the secretarial audit report.' },
  { term: 'Secretarial standards', definition: 'Rules on board meetings and general meetings, issued by the Institute of Company Secretaries of India.' },
  { term: 'Secretarial compliance report', definition: 'A yearly report of a listed company to the stock exchanges on compliance with the rules of SEBI.' },
  { term: 'Listed company', definition: 'A company whose shares or other securities are traded on a recognised stock exchange.' },
  { term: 'Material subsidiary', definition: 'A subsidiary that is large in its group, as measured by the SEBI regulations.' },
  { term: 'Insider trading', definition: 'Dealing in shares with the help of important information that the public does not have.' },
  { term: 'Charge', definition: 'A right of a lender over property of a company, given as security.' },
  { term: 'Dissent', definition: 'A view against the decision of the majority.' },
  { term: 'Board’s report', definition: 'The yearly report of the directors to the members.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Secretarial audit',
    summary: 'What an audit of compliance looks at, which companies need it, who may do it and for how long, the report in Form MR-3 and what the board has to do with it, and the added SEBI rules for listed companies.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: has the law been followed?',
    cards: 'Cards: limits, persons, reports',
    know: ['Name the rule and the report', ['which-rules', 'true-of-secretarial-audit', 'true-of-form-mr-3'], [1]],
    practise: ['Who acts, and which report?', ['who-acts', 'audit-report-or-compliance-report', 'tf-duties-around-the-audit']],
    guided: ['Companies and persons', ['which-company-needs-it', 'may-this-person-audit', 'what-goes-into-the-report'], [5]],
    medium: ['After the report', ['after-the-report', 'sum-of-the-penalties', 'last-day-in-a-listed-company'], [2]],
    more: ['More cases to decide', ['which-company-needs-it', 'may-this-person-audit', 'after-the-report', 'what-goes-into-the-report']],
    complexWritten: [3, 4],
  }),
  glossary,
});
