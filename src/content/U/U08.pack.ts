/**
 * U08 Who may be an auditor: eligibility and disqualification: the topic pack. Section 141 with rule 10, and section
 * 144, as in force in December 2026: one clause after another, each tested on short cases.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U08';

const concepts: Concept[] = [
  { id: 'c1', title: 'Who is qualified, and who signs', oneLiner: 'A chartered accountant in practice, or a firm or LLP where such people are the majority.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Ties of person', oneLiner: 'Officers, employees, their partners, and relatives who are directors or key managerial persons.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Ties of money', oneLiner: 'Securities, debts and guarantees, each with its own limit.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Business ties and barred services', oneLiner: 'No business dealings, and none of the services named in section 144.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'The ceiling on audits', oneLiner: 'Twenty companies for each person, with four kinds of company left out.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Job elsewhere and conviction', oneLiner: 'Full-time employment elsewhere is a bar. So is a conviction for fraud, for ten years.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'A bar that arises later', oneLiner: 'The auditor vacates the office, and a casual vacancy arises.', links: ['c3', 'c4'] },
];

/** The worked example: a firm of three partners, with the audits that each of them holds. */
export const FIRM = { ceiling: 20, held: [18, 12, 9], left: 21 };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The father of the auditor Leela holds shares of Kosi Mills Ltd. with a face value of ₹ 80,000 and a market value of ₹ 3,20,000. Is Leela barred from the audit of Kosi Mills Ltd.?',
    conventions: ['No other bar applies.', 'The law is taken as in December 2026.'],
    hints: ['Who holds the shares?', 'Which value counts?'],
    working: 'A father is a relative. For a relative the rules allow securities with a face value of up to ₹ 1 lakh. The face value here is ₹ 80,000. The market value is not looked at.',
    explanation: 'Leela is not barred, since the face value is within ₹ 1 lakh.',
    choices: [
      ['Yes, since the market value is above ₹ 1 lakh', 'Took the market value.', 'The rule names the face value.', 'key'],
      ['Yes, since a relative may hold no share at all', 'Applied the rule for the auditor to a relative.', 'A relative may hold securities up to the limit.'],
      ['No, since the holdings of relatives are not looked at', 'Left relatives out.', 'They are looked at, but they have a limit.'],
      'No, since the face value is not above ₹ 1 lakh',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Omkar practises alone and audits 14 public companies, 9 one person companies and 6 private companies with paid-up capital of ₹ 5 crore each. How many more public companies can Omkar accept?',
    conventions: ['The private companies have filed their accounts and returns on time.', 'The law is taken as in December 2026.'],
    hints: ['Which of the three groups count towards the ceiling of 20?'],
    working: 'One person companies are left out. Private companies with paid-up capital below ₹ 100 crore are left out too. Only the 14 public companies count. 20 − 14 = 6.',
    explanation: '20 − 14 = 6 more.',
    choices: [
      ['None, as 29 audits are more than 20', 'Counted every company.', 'One person companies and the smaller private companies are left out.', 'key'],
      'Six, as only 14 audits count',
      ['Eleven, as only 9 audits count', 'Counted the wrong group.', 'One person companies are left out, and public companies count.'],
      ['Any number, as the ceiling is for firms only', 'Took the ceiling for a rule on firms.', 'It holds for each person.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two questions, in this order**',
      'Suppose the members of a company want a certain auditor. Ask first: **is this person qualified?** Then ask: **is there a tie that stands in the way?** One tie is enough to stop the appointment, however good the auditor is.',
      '',
      '**Qualified** is only a **chartered accountant** with a valid certificate of practice. A firm can be appointed by its name if **most of the partners who practise in India** are such people. The others may stay partners, but only the chartered accountants may act and **sign**. A company cannot be an auditor. A limited liability partnership (LLP) can.',
      '',
      '**Ties of person.** An officer or employee of the company cannot audit it. Neither can a partner of such a person, or somebody who works for one. A **relative** is a bar only in a high post: as **director** or **key managerial person** (KMP), such as the company secretary or the chief financial officer. A relative who works at a machine does no harm.',
      '',
      'Who is a relative? The law has a list: members of the same Hindu undivided family, husband and wife, father, mother, son and son’s wife, daughter and daughter’s husband, brother, sister. Step-relations are included, except a step-daughter. Cousins, uncles and grandparents are not on the list.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Ties of money (limits as in December 2026)',
      head: ['Tie', 'Auditor or partner', 'Relative'],
      rows: [
        ['Securities of the company or its group', 'None at all', 'In the company: face value up to ₹ 1 lakh'],
        ['Debt owed to the company or its group', 'Up to ₹ 5 lakh', 'Up to ₹ 5 lakh'],
        ['Guarantee or security for a third person’s debt', 'Up to ₹ 1 lakh', 'Up to ₹ 1 lakh'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Business and services**',
      'The auditor may have no **business relationship** with the company or its group. Two things are left out: professional work that is open to an auditor, and ordinary purchases **as a customer at the usual price**, such as an airline ticket or a telephone line.',
      '',
      'Section 144 names services that the auditor may **never** give to the company, its holding company or its subsidiary, directly or through others:',
      '- accounting and book keeping, and **internal audit**',
      '- design and set-up of a financial information system',
      '- actuarial services',
      '- investment advice and investment banking',
      '- outsourced financial services, and **management** services',
      '',
      'Other services, such as a tax audit, are possible if the **board or the audit committee approves** them.',
      '',
      '**Job, number and conviction**',
      '- **Full-time employment** elsewhere is a bar.',
      '- One person may hold at most **20** company audits at a time. Four kinds are **not counted**: small companies, dormant companies, one person companies, and private companies with paid-up capital **below ₹ 100 crore**. A private company that has not filed its accounts or annual return loses this advantage.',
      '- A **conviction for an offence involving fraud** is a bar until **ten years** have passed since the conviction.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: may this firm take the audit?',
    md: [
      'The firm Rao and Sen has three partners, all chartered accountants in practice in India. Betwa Mills Ltd., a public company, wants to appoint it. The facts are:',
      '',
      '- Asha’s brother is a storekeeper in the company.',
      '- Peter owes the company ₹ 4 lakh.',
      '- Jaya’s spouse bought shares of the company with a face value of ₹ 90,000.',
      '- The three hold 18, 12 and 9 audits of public companies.',
      '',
      '**Step 1, qualified?** Yes, all three are.',
      '**Step 2, person?** A storekeeper is neither a director nor a KMP. No bar.',
      '**Step 3, money?** ₹ 4 lakh is not above ₹ 5 lakh. ₹ 90,000 at face value is not above ₹ 1 lakh. No bar.',
      '**Step 4, number?** The firm can hold 3 × 20 = 60 audits. 18 + 12 + 9 = 39 are taken, so **21** are left.',
      '',
      '**Result:** the firm can be appointed. Now change one fact: **Jaya** buys the shares. Then the firm is barred, for a partner may hold **none**.',
    ].join('\n'),
    table: { caption: 'Room under the ceiling', head: ['Partner', 'Audits that count', 'Still possible'], rows: [['Asha', '18', '2'], ['Peter', '12', '8'], ['Jaya', '9', '11'], ['Firm', '39', '21']] },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**When the bar arises later**',
      'An auditor can be eligible in July and disqualified in October: by a job, a debt, a marriage, a new partner. Then the auditor **vacates the office**, and the law treats this as a **casual vacancy**. No vote is needed.',
      '',
      'There is one case with extra time. If a **relative** acquires securities above the limit, the auditor has **60 days** to put this right. The 60 days do not help if the auditor or a partner buys shares, and they do not apply to debts.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why so many bars, when most auditors are honest?**',
      'The members of a company cannot see into the auditor’s mind. They can only see the auditor’s ties. If the auditor’s own money, job or family depends on the company, even an honest report looks doubtful. And a report that nobody trusts is worth nothing.',
      '',
      'So the law does not ask whether the auditor **was** influenced. It asks whether there is a tie that **could** influence. This also explains the limits. A brother at a machine or a small holding of an aunt tells nobody anything about the audit. A brother who signs the accounts does.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Who may audit a company?', 'A chartered accountant in practice, or a firm in which such people are the majority of partners practising in India.', 'Five accountants and two lawyers: eligible.', 'Taking one half for a majority.'),
  card('c1', 'Can a company be an auditor?', 'No. A body corporate is barred. Only a limited liability partnership is excepted.', 'Audit Works Pvt. Ltd. cannot be appointed.', 'Barring LLPs as well.'),
  card('c1', 'Who signs for a firm?', 'Only a partner who is a chartered accountant.', 'A lawyer in the firm cannot sign the report.', 'Letting an experienced manager sign.'),
  card('c2', 'Officer or employee', 'Neither can audit the company, and nor can their partners and employees.', 'The partner of an unpaid director is barred.', 'Looking only at the auditor in person.'),
  card('c2', 'Relative in the company', 'A bar only if the relative is a director or a key managerial person.', 'A sister as finance head: barred. A sister as clerk: not barred.', 'Barring the auditor for any job of a relative.'),
  card('c2', 'Who is a relative?', 'Spouse, parents, children and their spouses, brothers, sisters, and members of one Hindu undivided family.', 'A son’s wife is on the list, a cousin is not.', 'Counting every member of a large family.'),
  card('c3', 'Shares of the audited company', 'Auditor and partners: none. Relative: face value up to ₹ 1 lakh.', 'One share of a partner is a bar.', 'Using market value, or using the ₹ 1 lakh for the auditor.'),
  card('c3', 'Debt of the auditor', 'More than ₹ 5 lakh owed by the auditor, a relative or a partner is a bar.', '₹ 5,40,000 owed by the spouse: barred.', 'Taking exactly ₹ 5 lakh for a bar.'),
  card('c3', 'Guarantee by the auditor', 'More than ₹ 1 lakh for a third person’s debt is a bar.', 'A guarantee of ₹ 2 lakh for a dealer: barred.', 'Using the ₹ 5 lakh of the rule on debts.'),
  card('c4', 'Business relationship', 'Barred, except professional work open to an auditor and ordinary purchases at the usual price.', 'A joint warehouse is a bar, a normal air ticket is not.', 'Forgetting that a special price is no ordinary purchase.'),
  card('c4', 'Services barred by section 144', 'Book keeping, internal audit, financial systems, actuarial work, investment advice and banking, outsourced financial services, management.', 'The auditor cannot be the internal auditor too.', 'Thinking that the board can approve them.'),
  card('c4', 'Other services', 'Possible with the approval of the board or the audit committee.', 'A tax audit or a certificate.', 'Taking “not barred” for “needs no approval”.'),
  card('c5', 'Ceiling on company audits', 'Twenty for each person, as an individual and as a partner together.', 'Three partners: 60.', 'Giving a firm one ceiling of 20.'),
  card('c5', 'Which companies are not counted?', 'One person, dormant and small companies, and private companies with paid-up capital below ₹ 100 crore.', 'A private company with ₹ 35 crore is left out.', 'Leaving out small public companies.'),
  card('c6', 'Full-time employment elsewhere', 'A bar, even for a single audit.', 'A finance manager cannot audit at weekends.', 'Barring a person who teaches four hours a week.'),
  card('c6', 'Conviction', 'An offence involving fraud: ten years from the conviction.', 'Convicted in March 2020: free in March 2030.', 'Counting from the offence or from the release.'),
  card('c7', 'Disqualified after the appointment', 'The auditor vacates the office. It is a casual vacancy.', 'The auditor’s brother becomes a director.', 'Letting the auditor finish the year.'),
  card('c7', 'The 60 days', 'Time to put things right when a relative acquires too many securities.', 'Bought on 1 June: put right by 31 July.', 'Giving the auditor 60 days for the auditor’s own shares.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'The chartered accountant Bimal is asked to audit Vaigai Foods Ltd. Which of these facts keeps Bimal from doing so?',
    conventions: ['The law is taken as in December 2026.'],
    hints: ['For relatives, look at the post they hold.'],
    working: 'A sister is a relative, and a company secretary is a key managerial person. That is a bar. A nephew is not on the list of relatives. A daughter who sells sweets holds no high post. An old school friend is no relative.',
    explanation: 'Bimal’s sister is its company secretary, and that is a key managerial post.',
    choices: [
      'Bimal’s sister is the company secretary',
      ['Bimal’s daughter sells sweets in one of its shops', 'Took any job of a relative for a bar.', 'Only a director or a key managerial person counts.', 'key'],
      ['Bimal’s nephew is a trainee in its laboratory', 'Took a nephew for a relative under the Act.', 'A nephew is not on the list, and a trainee holds no high post.'],
      ['Bimal’s friend from school is its sales manager', 'Took friendship for a bar of the Act.', 'The Act names relatives, partners and employees.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The auditor of a hotel company stays in one of its hotels during a holiday and pays the price printed on the web page. A month later the auditor lets a flat to the company for its manager. What is right?',
    conventions: ['The law is taken as in December 2026.'],
    hints: ['In which of the two dealings is the auditor an ordinary customer?'],
    working: 'The stay is a purchase as a customer at the usual price, which the rules leave out. Letting the flat is a commercial dealing in which the auditor earns from the company. No exception covers it.',
    explanation: 'The stay does no harm, but the letting of the flat is a business relationship.',
    choices: [
      ['Both are allowed, as the prices are fair', 'Looked at the price only.', 'The exception is for the auditor as a customer.', 'key'],
      ['Both are barred, as money changes hands', 'Overlooked the exception for customers.', 'An ordinary purchase at the usual price is left out.'],
      'Only the letting of the flat is a bar',
      ['Only the stay in the hotel is a bar', 'Turned the two round.', 'The stay is the ordinary purchase.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A firm has two partners in practice. Asha holds 17 company audits that count, and Imran holds 15. The firm is offered the audits of 6 listed companies and 7 private companies with paid-up capital of ₹ 12 crore each. How many of the 13 can it accept?',
    conventions: ['All the private companies have filed their accounts and returns on time.', 'The law is taken as in December 2026.'],
    hints: ['Work out the room of each partner.', 'Do the private companies need room?'],
    working: 'Asha has room for 3 and Imran for 5, together 8. The 6 listed companies fit into this room. The 7 private companies have paid-up capital below ₹ 100 crore and are not counted. So all 13 can be accepted.',
    explanation: 'All 13: six fit into the room of eight, and seven are not counted.',
    choices: [
      ['Eight, as the room of the firm is 40 − 32', 'Counted the private companies.', 'Private companies below ₹ 100 crore need no room.', 'key'],
      ['Seven, as listed companies are full at once', 'Took listed companies for a barred group.', 'They count, and there is room for eight.'],
      ['None, as the firm already holds 32 audits', 'Gave the firm one ceiling of 20.', 'Each partner has a ceiling of 20.'],
      'All 13, as only the listed companies need room',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'On 1 June the auditor’s son buys shares of the audited company with a face value of ₹ 2 lakh. On 10 June a partner of the auditor buys shares of it with a face value of ₹ 500. The firm sells both holdings on 20 July. What is right?',
    conventions: ['The law is taken as in December 2026.'],
    hints: ['For whom are the 60 days meant?', 'Take the two purchases one by one.'],
    working: 'The son is a relative. The holding is above ₹ 1 lakh, but it is put right within 60 days. The partner may hold no share, and no time is given. So the firm became disqualified on 10 June and had to vacate the office.',
    explanation: 'The son’s holding was put right in time. The partner’s ₹ 500 cost the firm the office.',
    choices: [
      ['Both are cured, as 20 July lies within 60 days', 'Gave the 60 days to a partner.', 'They are meant for a relative’s securities.', 'key'],
      'The partner’s shares end the office, the son’s do not',
      ['The son’s shares end the office, the partner’s do not', 'Went by the size of the holding.', 'A partner may hold none, a relative up to the limit.'],
      ['Neither matters, as both holdings were sold in the end', 'Took the sale for a general cure.', 'It helps only where the rules give time.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Nandini, a chartered accountant in practice, was convicted of forging a bill in April 2019 and paid a fine. When does this stop being a bar to the audit of companies?',
    conventions: ['Forging the bill was an offence involving fraud.', 'The law is taken as in December 2026.'],
    hints: ['How many years, and from which event?'],
    working: 'Section 141(3)(h) bars a person convicted of an offence involving fraud until ten years have elapsed from the date of the conviction. April 2019 plus ten years is April 2029. Paying the fine changes nothing.',
    explanation: 'In April 2029, ten years after the conviction.',
    choices: [
      ['In April 2024, five years after the conviction', 'Took five years.', 'Five years belong to other rules, such as rotation.'],
      ['In April 2019, as the fine has been paid', 'Took the fine for the end of the matter.', 'The bar is separate from the punishment.', 'key'],
      ['Never, as the offence involved fraud', 'Made the bar endless.', 'It ends when ten years have passed.'],
      'In April 2029, ten years after the conviction',
    ],
  },
];

const glossary = [
  { term: 'Certificate of practice', definition: 'The paper that allows a chartered accountant to work for the public, and so to audit companies.' },
  { term: 'Limited liability partnership (LLP)', definition: 'A partnership with a legal life of its own. It is the only body corporate that can be an auditor.' },
  { term: 'Officer', definition: 'A director, manager or key managerial person, or someone on whose orders the board acts.' },
  { term: 'Key managerial person (KMP)', definition: 'The chief executive or managing director, company secretary, whole-time director or chief financial officer.' },
  { term: 'Relative', definition: 'A person on the list of the Act: spouse, parents, children and their spouses, brothers, sisters, and members of one Hindu undivided family.' },
  { term: 'Security', definition: 'A share, debenture or similar paper issued by a company.' },
  { term: 'Face value', definition: 'The value printed on a share, which does not move with its price in the market.' },
  { term: 'Guarantee', definition: 'A promise to pay another person’s debt if that person does not.' },
  { term: 'Business relationship', definition: 'A dealing for a commercial purpose between the auditor and the company or its group.' },
  { term: 'Section 144 services', definition: 'Services, such as book keeping and internal audit, that an auditor may not give to the audited company.' },
  { term: 'Ceiling on audits', definition: 'The largest number of company audits that one person may hold at a time: twenty, some companies not counted.' },
  { term: 'Dormant company', definition: 'A company without significant business that has been given this status by the Registrar.' },
  { term: 'Casual vacancy', definition: 'A gap in the office of auditor that opens before the term is over.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Who may be an auditor: eligibility and disqualification',
    summary: 'Who is qualified to audit a company, the ties of person, money and business that stand in the way, the services an auditor may not give, the ceiling of twenty audits, and what happens when a bar arises later.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: qualified, and free of ties',
    cards: 'Cards: bars and limits',
    know: ['Name the bar', ['can-it-be-appointed', 'which-personal-tie', 'true-of-money-ties'], [1]],
    practise: ['Services, jobs and relatives', ['barred-or-allowed-service', 'job-or-conviction', 'tf-people', 'what-follows-now']],
    guided: ['Limits in rupees and in audits', ['shares-of-relative-or-partner', 'debt-or-guarantee', 'how-many-more-audits'], [5]],
    medium: ['Business ties and later bars', ['which-business-tie', 'bar-that-arises-later', 'sixty-days-to-correct', 'end-of-the-ten-years'], [2]],
    more: ['Firms and the ceiling', ['firm-and-signature', 'which-company-counts', 'match-tie-and-limit', 'how-many-more-audits']],
    complexWritten: [3, 4],
  }),
  glossary,
});
