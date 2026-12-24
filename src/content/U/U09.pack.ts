/**
 * U09 Appointing, rotating, paying and removing the auditor: the topic pack. Sections 139, 140 and 142 with rules
 * 3 to 8, as in force in December 2026: who acts, in how many days, and what a removal takes.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U09';

const concepts: Concept[] = [
  { id: 'c1', title: 'The first auditor', oneLiner: 'The board in 30 days, else the members. In a Government company the CAG in 60 days.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Appointment by the members', oneLiner: 'For five years, from one annual general meeting to the sixth.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Rotation of auditors', oneLiner: 'One term for an individual, two for a firm, then five years’ break.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Vacancy and resignation', oneLiner: 'The board fills a gap in 30 days. After a resignation the members approve.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Removal and special notice', oneLiner: 'Before the end of the term: approval first, then a special resolution.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Government companies', oneLiner: 'The CAG appoints for each financial year, within 180 days of its start.', links: ['c1', 'c4'] },
  { id: 'c7', title: 'Pay, and change by the Tribunal', oneLiner: 'Members fix the pay. After a fraud the Tribunal can order a change.', links: ['c5', 'c2'] },
];

/** The worked example: a company from its registration to the end of its second auditor’s term. */
export const STORY = { registered: '2026-06-08', boardUntil: '2026-07-08', firstMeeting: 2027, termUntil: 2032, firmUntil: 2037, back: 2042 };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Vaigai Foods Pvt. Ltd. was registered on 3 August. No government holds shares in it. Who appoints its first auditor, and in what time?',
    hints: ['Can the members meet so soon?'],
    working: 'In a company without government control the board appoints the first auditor within 30 days of the registration. Only if the board fails do the members act.',
    explanation: 'The board, within 30 days of the registration.',
    choices: [
      ['The members, within 90 days', 'Took the second step for the first.', 'The members act only if the board has failed.', 'key'],
      ['The CAG, within 60 days', 'Took the rule for Government companies.', 'No government holds shares here.'],
      'The board, within 30 days',
      ['The Registrar, within 15 days', 'Named an authority without this power.', 'The Registrar appoints no auditor.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The auditor of Vaigai Foods Ltd. resigns on 4 May. The board recommends another firm on 20 May and appoints it. What is still needed?',
    conventions: ['No government holds shares in the company.', 'The law is taken as in December 2026.'],
    hints: ['Why did the office fall empty?'],
    working: 'The board may fill a casual vacancy within 30 days, and it did. But this vacancy comes from a resignation. So a general meeting has to approve the appointment within three months of the board’s recommendation, that is by 20 August.',
    explanation: 'The members have to approve it by 20 August.',
    choices: [
      ['Nothing, as the board acted in 30 days', 'Overlooked what is special about a resignation.', 'After a resignation the members have to approve.', 'key'],
      ['The approval of the Central Government', 'Took a step from the removal.', 'An auditor who has resigned was not removed.'],
      ['The approval of the auditor who resigned', 'Gave the old auditor a say.', 'The Act gives none.'],
      'The approval of the members by 20 August',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Whose watchdog?**',
      'The auditor watches over the directors for the members. So the **members** choose the auditor, at the annual general meeting (AGM). The board acts only when the members cannot: right after the registration, and when a gap opens between two meetings.',
      '',
      '**The first auditor.** The **board** appoints within **30 days** of the registration. If it fails, it tells the members, who appoint at an extraordinary general meeting within **90 days**. The first auditor serves until the end of the first AGM.',
      '',
      '**The usual appointment.** The members appoint at the first AGM, and the auditor serves until the end of the **sixth** AGM. The meeting that appoints is counted as the first, so the term is **five years**. Before the appointment the auditor gives a **written consent** and a **certificate** of eligibility. After it, the company tells the Registrar in Form **ADT-1** within **15 days**. Members need not ratify the choice each year. That rule ended on 7 May 2018.',
      '',
      'If a company must have an **audit committee**, its advice is considered first. The board can differ, but it sends the matter back once with its reasons, and then puts its own recommendation to the members with recorded reasons.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Rotation: which companies, and how long (as in December 2026)',
      head: ['Question', 'Rule'],
      rows: [
        ['Listed company', 'Always'],
        ['Unlisted public company', 'Paid-up capital of ₹ 10 crore or more'],
        ['Private company', 'Paid-up capital of ₹ 50 crore or more'],
        ['Either, below these limits', 'Bank borrowings or public deposits of ₹ 50 crore or more'],
        ['Left out', 'One person companies and small companies'],
        ['Individual auditor', 'One term of five years, then five years’ break'],
        ['Audit firm', 'Two terms of five years, then five years’ break'],
        ['Cannot follow the old firm for five years', 'A firm with a common partner, of the same network, or joined by the partner in charge'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: the life of an audit',
    md: [
      'Vaigai Foods Ltd., which will list its shares in its first year, is registered on 8 June 2026.',
      '',
      '- **First auditor:** the board has 30 days, so until **8 July 2026**. The first auditor serves until the end of the first AGM, in 2027.',
      '- **First term:** the AGM of 2027 appoints the firm Rao and Sen. The AGM of 2027 is the first of six, so the term ends with the AGM of **2032**.',
      '- **Second term:** a firm may have two terms. The AGM of 2032 can appoint it again, until the AGM of **2037**.',
      '- **Break:** then the firm must pause for five years. It can come back at the AGM of **2042**.',
      '',
      'If the members had chosen an **individual** in 2027, the service would have ended in 2032, and a return would be possible in 2037.',
    ].join('\n'),
    table: { caption: 'The years', head: ['Event', 'Year'], rows: [['First appointment by the members', '2027'], ['End of the first term', '2032'], ['End of the second term', '2037'], ['Earliest return', '2042']] },
  },
  {
    type: 'text',
    md: [
      '**Three ways in which an office ends early**',
      '- **Gap (casual vacancy)** by death or disqualification: the board fills it within **30 days**. The new auditor serves until the end of the next AGM.',
      '- **Resignation**: the auditor states the reasons in Form **ADT-3** to the company and the Registrar within **30 days**. The board fills the gap, but a **general meeting must approve** within **three months** of the board’s recommendation.',
      '- **Removal** before the end of the term is hard, and it is meant to be. The board resolves and applies to the Central Government in Form **ADT-2** within **30 days**. The auditor is heard. After the **approval**, the members meet within **60 days** and pass a **special resolution**.',
      '',
      '**Special notice** is something else. The term **has run out**, the auditor could serve again, and a member proposes somebody else. Then special notice is needed, and the auditor may answer in writing to all members. After five years (individual) or ten years (firm) no special notice is needed, for then the change is a duty.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Government companies**',
      'If governments hold **51% or more**, or own or control the company, the **CAG** appoints:',
      '- first auditor: CAG in **60 days**, then the board in the next **30**, then the members in **60**',
      '- each later year: CAG within **180 days** from the start of the financial year',
      '- casual vacancy: CAG in **30 days**, then the board in the next **30**',
      '',
      '**Pay.** The members fix it, or lay down how it is to be fixed. The board may fix the pay of a first auditor whom it has appointed. Expenses and facilities for the audit are included. Fees for other services are not.',
      '',
      '**The Tribunal.** If an auditor took part in a **fraud**, the Tribunal can order the company to change the auditor. After a final order the auditor cannot audit **any** company for **five years**.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Easy to choose, hard to send away: why?**',
      'Imagine an auditor who finds that profits were made up. If the directors could dismiss this auditor on the same day, few would speak. So for a removal the law asks for a hearing, an approval from outside and a large majority of the members.',
      '',
      'But an auditor who stays for ever is a danger as well. After many years people become friends, and nobody looks with fresh eyes. That is why larger companies must **rotate**. The two rules belong together: safe for five years, but not for life.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'First auditor, usual company', 'The board, within 30 days of the registration. If it fails, the members within 90 days.', 'Registered on 1 June: by 1 July.', 'Waiting for the first annual general meeting.'),
  card('c1', 'How long does a first auditor serve?', 'Until the end of the first annual general meeting.', 'Appointed in June 2026, serves until the meeting of 2027.', 'Giving a first auditor a term of five years.'),
  card('c2', 'Usual term', 'From the end of one annual general meeting to the end of the sixth, the first one counted.', 'Appointed in 2026: until 2031.', 'Starting the count with the next meeting.'),
  card('c2', 'Papers before the appointment', 'Written consent and a certificate of eligibility from the auditor.', 'The certificate also lists pending cases on conduct.', 'Asking for them after the meeting.'),
  card('c2', 'Form ADT-1', 'The company’s notice of an appointment to the Registrar, within 15 days of the meeting.', 'Meeting on 10 September: by 25 September.', 'Leaving it to the auditor.'),
  card('c2', 'Ratification each year', 'No longer needed since 7 May 2018.', 'The auditor chosen in 2024 goes on in 2025.', 'Putting it on every agenda as a duty.'),
  card('c3', 'Who must rotate?', 'Listed companies; public ones from ₹ 10 crore, private ones from ₹ 50 crore of paid-up capital; others with loans or deposits from ₹ 50 crore.', 'A private company with ₹ 30 crore and no loans need not.', 'Taking ₹ 10 crore for private companies too.'),
  card('c3', 'How long may an auditor stay?', 'Individual: one term of five years. Firm: two terms. Then a break of five years.', 'A firm from 2016 to 2026 is back in 2031.', 'Taking a short break for enough.'),
  card('c3', 'Who cannot follow the old firm?', 'A firm with a common partner, one of the same network, and one that the partner in charge has joined.', 'Two firms under one brand name.', 'Looking only at the name of the firm.'),
  card('c4', 'Casual vacancy', 'The board fills it within 30 days. The new auditor serves until the end of the next annual general meeting.', 'The auditor dies in March.', 'Letting the new auditor serve the rest of the old term.'),
  card('c4', 'Vacancy by resignation', 'The board fills it, and a general meeting approves within three months.', 'Board’s advice on 20 May: by 20 August.', 'Treating it like a death.'),
  card('c4', 'Form ADT-3', 'The statement of reasons of an auditor who resigns, within 30 days.', 'Goes to the company and the Registrar; in a Government company to the CAG too.', 'Leaving it to the company.'),
  card('c5', 'Removal before the end of the term', 'Hearing, approval of the Central Government, then a special resolution.', 'The board applies in ADT-2 within 30 days; the meeting follows within 60 days of the approval.', 'Voting first and asking for approval later.'),
  card('c5', 'Special notice', 'Needed to replace a retiring auditor whose longest service is not over.', 'A firm after its first term of five years.', 'Mixing it up with a special resolution.'),
  card('c6', 'Government company, each year', 'The CAG appoints within 180 days from the start of the financial year.', 'Year from 1 April, a day that is not counted: by 28 September.', 'Letting the members appoint for five years.'),
  card('c6', 'Government company, first auditor', 'CAG 60 days, then the board 30 days, then the members 60 days.', 'Registered on 1 June: CAG until 31 July.', 'Giving the CAG 180 days here.'),
  card('c7', 'Who fixes the pay?', 'The general meeting, or as it lays down. The board, for a first auditor it has appointed.', 'Travel for the audit is part of the pay.', 'Adding fees for a tax opinion.'),
  card('c7', 'Order of the Tribunal', 'For fraud: the company has to change its auditor, who cannot audit any company for five years.', 'Order in March 2026: barred until March 2031.', 'Limiting the bar to one company.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'What does a company need to remove its auditor in the third year of a term of five years?',
    hints: ['Two things from outside and inside the company, in the right order.'],
    working: 'Section 140(1) asks for the previous approval of the Central Government and then for a special resolution of the members. The auditor has to be heard before any step is taken.',
    explanation: 'Approval of the Central Government first, then a special resolution.',
    choices: [
      'Approval of the Central Government, then a special resolution',
      ['An ordinary resolution of the members after special notice', 'Took the rule for the end of a term.', 'Special notice is for a retiring auditor.', 'key'],
      ['A resolution of the board, then a letter to the Registrar', 'Gave the board the power to remove.', 'The board can only start the matter.'],
      ['A report of the audit committee, then an order of the CAG', 'Named bodies without this power.', 'The committee advises, and the CAG appoints in Government companies.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Tapi Mills Pvt. Ltd. has paid-up capital of ₹ 24 crore and bank loans of ₹ 62 crore. Its individual auditor has served for five years. May the members appoint this auditor again now?',
    conventions: ['The company is not a small company.', 'The law is taken as in December 2026.'],
    hints: ['Does the company come under rotation at all?', 'Check capital, and then loans.'],
    working: 'The capital of ₹ 24 crore is below ₹ 50 crore. But the borrowings from banks of ₹ 62 crore reach the limit of ₹ 50 crore. So the company has to rotate. An individual may serve one term only.',
    explanation: 'No. The loans bring the company under rotation, and an individual has one term.',
    choices: [
      ['Yes, as the capital is below ₹ 50 crore', 'Looked at the capital only.', 'Borrowings of ₹ 50 crore or more are enough.', 'key'],
      ['Yes, for a second and last term of five years', 'Gave an individual the terms of a firm.', 'An individual has one term.'],
      'No, as the loans bring it under rotation',
      ['No, as a private company has to rotate each year', 'Invented a rule.', 'The term is five years.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The Central Government holds 26% and three State Governments hold 27% of Tapi Power Ltd., registered on 2 March. On 20 May no first auditor is in office. Who has to act now?',
    conventions: ['The day of the registration is not counted.', 'The law is taken as in December 2026.'],
    hints: ['Add up the holdings.', 'How many days have passed since 2 March?'],
    working: 'Together the governments hold 53%, so it is a Government company. The CAG had 60 days, until 1 May. The board has the next 30 days, until 31 May. On 20 May it is the turn of the board.',
    explanation: 'The board, whose 30 days began when the 60 days of the CAG ended.',
    choices: [
      ['The CAG, who has 180 days for the appointment', 'Took the time for later financial years.', 'For a first auditor the CAG has 60 days.', 'key'],
      'The board, as the 60 days of the CAG are over',
      ['The members, as both others have let their time go by', 'Went one step too far.', 'The 30 days of the board run until 31 May.'],
      ['The board, as no government holds 51% by itself', 'Reached the right end by a wrong road.', 'The holdings are added up, so the CAG came first.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The auditor of an unlisted company resigns on 1 June. The board appoints Firm X on 25 June, and a general meeting approves it on 10 August. The next annual general meeting is on 15 September. Until when does Firm X hold office?',
    conventions: ['No government holds shares in the company.', 'The board made its recommendation on 25 June.'],
    hints: ['Was the appointment valid?', 'What does the Act say about the term of somebody who fills a gap?'],
    working: 'The board acted within 30 days and the members approved within three months, so the appointment is valid. An auditor who fills a casual vacancy holds office until the end of the next annual general meeting, on 15 September.',
    explanation: 'Until the end of the annual general meeting on 15 September.',
    choices: [
      ['Until the general meeting on 10 August', 'Took the approval for the end.', 'This meeting confirmed the appointment.'],
      ['Until the end of the term of the old auditor', 'Let the new auditor step into the old term.', 'The members choose anew at the next annual general meeting.', 'key'],
      ['Until the sixth annual general meeting from now', 'Took it for a usual appointment.', 'That can follow on 15 September.'],
      'Until the end of the meeting on 15 September',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The members of a company fix the audit fee at ₹ 4 lakh. The auditor also gets the hotel bills of the audit paid, and ₹ 60,000 for a course that the company’s staff asked for. What belongs to the audit remuneration?',
    hints: ['Is the item connected with the audit?'],
    working: 'Under section 142 the remuneration includes the expenses of the audit and facilities for it. What is paid for another service at the request of the company is left out. So fee and hotel bills count, the course does not.',
    explanation: 'The fee and the hotel bills, but not the course.',
    choices: [
      'The fee and the hotel bills',
      ['The fee, the hotel bills and the course', 'Added another service.', 'A service that the company asked for besides the audit is left out.', 'key'],
      ['Only the fee of ₹ 4 lakh', 'Left out the expenses of the audit.', 'They are included.'],
      ['The fee and the course', 'Exchanged the two items.', 'The hotel bills are connected with the audit, the course is not.'],
    ],
  },
];

const glossary = [
  { term: 'First auditor', definition: 'The auditor who serves from soon after the registration to the end of the first annual general meeting.' },
  { term: 'Annual general meeting (AGM)', definition: 'The yearly meeting of the members, where the accounts are laid and the auditor is appointed.' },
  { term: 'Extraordinary general meeting', definition: 'A general meeting of the members that is not the annual one.' },
  { term: 'Form ADT-1', definition: 'The company’s notice to the Registrar that an auditor has been appointed.' },
  { term: 'Form ADT-2', definition: 'The company’s application for approval to remove an auditor before the end of the term.' },
  { term: 'Form ADT-3', definition: 'The statement of an auditor who has resigned, with the reasons.' },
  { term: 'Rotation', definition: 'The duty of larger companies to change their auditor after one or two terms.' },
  { term: 'Cooling-off period', definition: 'The break of five years before the same auditor may be appointed again.' },
  { term: 'Network of firms', definition: 'Audit firms that work under one brand name, trade name or common control.' },
  { term: 'Special resolution', definition: 'A resolution for which at least three votes are cast for each vote against it.' },
  { term: 'Special notice', definition: 'Notice of a resolution that members give to the company well before the meeting.' },
  { term: 'CAG', definition: 'The Comptroller and Auditor-General of India, who appoints the auditors of Government companies.' },
  { term: 'Government company', definition: 'A company in which governments hold 51% or more of the paid-up capital, and its subsidiaries.' },
  { term: 'Tribunal', definition: 'The National Company Law Tribunal, the court for company matters.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M7',
    unitTitle: 'Audit under the Companies Act, 2013',
    title: 'Appointing, rotating, paying and removing the auditor',
    summary: 'The first auditor and the usual term of five years, rotation and the break that follows, vacancies and resignation, removal and special notice, Government companies, the auditor’s pay, and the forms and days for each step.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: the life of an audit',
    cards: 'Cards: who, when, how long',
    know: ['Who appoints, and how', ['who-appoints', 'true-of-appointment', 'is-it-for-the-cag'], [1]],
    practise: ['Forms, resolutions and pay', ['which-form', 'what-does-it-take', 'true-of-pay', 'tf-in-and-out']],
    guided: ['Counting days and meetings', ['last-day-for-the-first-auditor', 'when-the-term-ends', 'last-day-to-act'], [5]],
    medium: ['Appointment and vacancy', ['appointment-cases', 'vacancy-and-resignation', 'earliest-return'], [2]],
    more: ['Pay, times and the Tribunal', ['pay-and-the-tribunal', 'match-step-and-time', 'last-day-to-act', 'earliest-return']],
    complexWritten: [3, 4],
  }),
  glossary,
});
