/** U09.d1: four cases on appointment and removal, with one question of theory. */
import { point, type Part } from './U01.kit';
import { caseUnit, kase, type Case } from './U08.kit';

const DRAWERS: readonly (readonly Case[])[] = [
  [
    kase('The company was registered on 1 July. The board appointed its first auditor on 20 July.', 'valid', 'The board appoints the first auditor within 30 days of the registration.', 'first auditor, board, 30 days'),
    kase('The board forgot to appoint a first auditor in the 30 days after the registration. On the 50th day it wants to do so without telling the members.', 'not in order', 'After 30 days the board has to inform the members, who appoint at an extraordinary general meeting within 90 days.', 'after 30 days it is the turn of the members'),
    kase('The first auditor, appointed by the board, claims to stay for five years.', 'claim fails', 'A first auditor holds office until the end of the first annual general meeting.', 'term of the first auditor'),
    kase('The board fixed the fee of the first auditor, whom it had appointed. The members say that only they may do so.', 'fee is valid', 'Section 142 lets the board fix the pay of a first auditor whom it has appointed.', 'pay of the first auditor'),
  ],
  [
    kase('The members appointed an auditor in 2025 for the full term. In 2026 nobody asked them to ratify it. A member says that the office has ended.', 'office goes on', 'Yearly ratification was dropped from 7 May 2018. The term runs until the end of the sixth annual general meeting.', 'no yearly ratification'),
    kase('The annual general meeting broke up in a quarrel, and no auditor was appointed. The old one, a firm after its first term, is willing to stay.', 'old auditor continues', 'If nobody is appointed at the meeting, the existing auditor goes on in office.', 'existing auditor continues'),
    kase('The members appointed a firm that had never been asked. It heard of the appointment a week later.', 'not in order', 'The written consent and a certificate of eligibility are needed before the appointment.', 'consent and certificate first'),
    kase('The members appointed an auditor on 10 September. The company sent Form ADT-1 on 5 October.', 'notice too late', 'The notice to the Registrar is due within 15 days of the meeting.', 'ADT-1 within 15 days'),
  ],
  [
    kase('The auditor resigned in May. The board appointed another one in the same month, and nothing else was done until the annual general meeting in September.', 'not complete', 'After a resignation, a general meeting has to approve the appointment within three months of the board’s recommendation.', 'approval of the members after a resignation'),
    kase('The auditor died in May. The board appointed another one after three weeks. A member asks for a general meeting to approve this.', 'no meeting needed', 'The board fills a casual vacancy within 30 days. The approval of the members is needed only after a resignation.', 'board alone after a death'),
    kase('The auditor resigned and wrote the reasons to the board, but to nobody else.', 'not complete', 'The statement in Form ADT-3 goes to the Registrar as well, within 30 days of the resignation.', 'ADT-3 to the Registrar too'),
    kase('A new auditor filled a casual vacancy in May and claims to stay for the two years left of the old term.', 'claim fails', 'An auditor who fills a casual vacancy serves until the end of the next annual general meeting.', 'term after a casual vacancy'),
  ],
  [
    kase('In the second year of the term the members removed the auditor by a special resolution. Then the company asked the Central Government for approval.', 'not valid', 'The approval of the Central Government has to come before the special resolution.', 'approval before the resolution'),
    kase('The board dismissed the auditor in the third year of the term by a vote of all directors.', 'not valid', 'Only the members can remove an auditor before the end of the term, by a special resolution after approval of the Central Government.', 'the board has no such power'),
    kase('A firm retires after five years in a listed company. A member wants another firm, although a second term is possible, and moves this at the meeting without any earlier notice.', 'not in order', 'Special notice is needed to appoint a person other than the retiring auditor, whose longest service is not yet over.', 'special notice'),
    kase('A firm has served a listed company for ten years. The members want to appoint it again.', 'not possible', 'A firm may serve two terms of five years in a row. Then it has to pause for five years.', 'two terms and a break'),
  ],
];

const THEORY: readonly Part[] = [
  {
    ask: 'Which unlisted companies have to rotate their auditors, how long may an auditor serve, and who cannot follow the outgoing firm?',
    title: 'Rotation',
    points: [
      point('Companies', 'public companies with paid-up capital of ₹ 10 crore or more, private ones with ₹ 50 crore or more, and others with bank borrowings or public deposits of ₹ 50 crore or more. One person and small companies are left out.', 'three limits, and who is left out'),
      point('Time', 'an individual may serve one term of five years, a firm two. Then a break of five years follows.', 'one term, two terms, break of five years'),
      point('Who cannot follow', 'a firm with a common partner, a firm of the same network, and a firm that the partner in charge has joined.', 'two of: common partner, same network, firm joined by the partner in charge'),
    ],
  },
  {
    ask: 'How is the auditor of a Government company appointed? Deal with the first auditor, with later years and with a casual vacancy.',
    title: 'Government companies',
    points: [
      point('First auditor', 'the CAG within 60 days of the registration, then the board in the next 30 days, then the members within 60 days.', 'first auditor: CAG 60 days, board 30, members 60'),
      point('Later years', 'the CAG within 180 days from the start of the financial year. The auditor serves until the end of the annual general meeting.', 'later years: CAG within 180 days'),
      point('Casual vacancy', 'the CAG within 30 days. If the CAG does not act, the board does so in the next 30 days.', 'vacancy: CAG 30 days, then board 30'),
    ],
  },
  {
    ask: 'Special notice was given to replace a retiring auditor. What does the company have to do, what may the auditor do, and when is no special notice needed?',
    title: 'Special notice',
    points: [
      point('Company', 'it sends a copy of the notice to the retiring auditor at once.', 'copy to the auditor at once'),
      point('Auditor', 'the auditor may answer in writing and ask the company to send this to the members. If it is not sent, the auditor may have it read out at the meeting.', 'written answer to the members, or read out'),
      point('Exception', 'no special notice is needed if the auditor has completed the longest time allowed, five years for an individual or ten for a firm.', 'exception after five or ten years'),
    ],
  },
];

export const officeUnit = caseUnit('U09', 1, 'Cases: is this step valid?', 'Four short cases on entry and exit of an auditor, and one question of theory', {
  story: (company) => `The following cases concern ${company}, a listed company in which no government holds shares. Take each case by itself.`,
  ask: 'Decide each case, and give the rule.',
  title: 'The four cases',
  drawers: DRAWERS,
  theory: THEORY,
  watch: ['Ask first **how** the vacancy arose. A resignation needs one step more than a death.', 'Removal cuts a term short. A change at the end of a term is no removal.', 'Name the number of days **and** the event from which they run.'],
});
