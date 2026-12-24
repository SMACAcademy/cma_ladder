/** U09 templates, first half: the first auditor (c1), appointment by the members (c2) and rotation (c3). */
import {
  asTwoMarks, classifyTemplate, computedTextTemplate, day, err, fact, factTemplate, grab, item, plusDays, say, scene, sceneTemplate, tfTemplate,
  AS_IN_FORCE, CLIENTS, DAY_ONE, PEOPLE, type Fact, type Scene,
} from './U08.shared';

/** Days in which each step has to be taken (sections 139 and 140, and rules 7 and 8, as in December 2026). */
export const DAYS = { boardFirst: 30, membersFirst: 90, cagFirst: 60, boardAfterCag: 30, noticeOfAppointment: 15, vacancy: 30, resignation: 30, applyForRemoval: 30, meetingForRemoval: 60 } as const;
/** Limits of rule 5 on rotation, in crores of rupees, as in December 2026. */
export const ROTATE = { publicCapital: 10, privateCapital: 50, borrowings: 50 } as const;

export const dateIn = (text: string, re: RegExp): number => { const m = re.exec(text); return m ? Date.parse(`${m[1]} UTC`) : Number.NaN; };

// ---------------------------------------------------------------- c1

const whoAppoints = classifyTemplate({
  id: 'U09.who-appoints',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    board: { label: 'The board of directors', means: 'The board acts for the first auditor and for a casual vacancy in a company without government control.' },
    members: { label: 'The members in general meeting', means: 'The members appoint for the full term, and they step in when the board has failed.' },
    cag: { label: 'The Comptroller and Auditor-General of India', means: 'The CAG appoints in Government companies and in companies that a government owns or controls.' },
    registrar: { label: 'The Registrar of Companies', means: 'The Registrar receives notices and statements, but appoints no auditor.' },
  },
  ask: 'Who makes this appointment in the first place?',
  hints: ['Is a government the owner?', 'Is it the first auditor, the usual term, or a gap in between?'],
  conventions: ['No company is under government control unless this is said.', AS_IN_FORCE],
  items: [
    item('A private company was registered ten days ago and needs its first auditor.', 'board', 'members', 'The board appoints the first auditor within 30 days of the registration.'),
    item('A new public company was registered last week. Its first auditor is to be chosen.', 'board', 'registrar', 'The board appoints the first auditor within 30 days of the registration.'),
    item('The auditor of a private company died in November, two years before the end of the term.', 'board', 'members', 'A casual vacancy is filled by the board within 30 days.'),
    item('The auditor of a listed company has been disqualified and has vacated the office.', 'board', 'cag', 'It is a casual vacancy, and the board fills it within 30 days.'),
    item('The first annual general meeting of a public company takes place, and an auditor for the next years is needed.', 'members', 'board', 'The members appoint at the first annual general meeting, for a term up to the sixth.'),
    item('The five-year term of a listed company’s auditor ends with this annual general meeting.', 'members', 'board', 'The members appoint the next auditor at the annual general meeting.'),
    item('The board of a new company did not appoint a first auditor in 30 days, and has told the members so.', 'members', 'registrar', 'The members then appoint at an extraordinary general meeting within 90 days.'),
    item('A company was set up last month. The Central Government holds 74% of its shares, and it needs its first auditor.', 'cag', 'board', 'In a Government company the CAG acts first, within 60 days of the registration.'),
    item('A State Government holds 60% of a company’s shares. An auditor for the financial year is needed.', 'cag', 'members', 'The CAG appoints within 180 days from the start of the financial year.'),
    item('The auditor of a Government company has died in the middle of the year.', 'cag', 'board', 'The CAG fills this vacancy within 30 days. The board acts only if the CAG does not.'),
    item('A company is a subsidiary of a Government company and needs an auditor for the year.', 'cag', 'members', 'A subsidiary of a Government company is a Government company too.'),
  ],
});

const REG = [day(2026, 4, 6), day(2026, 5, 12), day(2026, 6, 9), day(2026, 7, 1), day(2026, 8, 17), day(2026, 9, 3), day(2026, 10, 8), day(2026, 11, 2), day(2026, 3, 11), day(2026, 2, 18)] as const;
type Slip = readonly [days: number, mistake: string, why: string];
const FIRST: readonly { co: string; ask: string; n: number; rule: string; slips: readonly [Slip, ...Slip[]] }[] = [
  { co: 'a company in which no government holds shares', ask: 'What is the last day for the board to appoint the first auditor?', n: DAYS.boardFirst, rule: 'The board has 30 days from the registration.', slips: [[60, 'Took the time that the CAG has.', 'The 60 days are for Government companies.'], [90, 'Took the time that the members have.', 'The 90 days are for the members, if the board has failed.'], [15, 'Took the time for the notice to the Registrar.', 'The 15 days follow a meeting that has appointed an auditor.'], [45, 'Named a number that the section does not have.', 'The board has 30 days.']] },
  { co: 'a company in which the Central Government holds 80% of the shares', ask: 'What is the last day for the CAG to appoint the first auditor?', n: DAYS.cagFirst, rule: 'In a Government company the CAG has 60 days from the registration.', slips: [[30, 'Took the time of the board in other companies.', 'The CAG has 60 days.'], [180, 'Took the time for later financial years.', 'The 180 days run from the start of a financial year. The first auditor is due earlier.'], [90, 'Added the 30 days of the board.', 'These follow only if the CAG has not acted.'], [15, 'Took the time for the notice to the Registrar.', 'The CAG has 60 days.']] },
  { co: 'a company in which a State Government holds 65% of the shares, and the CAG lets the time go by without an appointment', ask: 'What is the last day for the board to appoint the first auditor?', n: DAYS.cagFirst + DAYS.boardAfterCag, rule: 'The CAG has 60 days from the registration, and the board has the next 30 days.', slips: [[30, 'Counted the 30 days of the board from the registration.', 'They begin when the 60 days of the CAG are over.'], [60, 'Stopped with the time of the CAG.', 'The board has the next 30 days.'], [120, 'Added the 60 days of the members.', 'The members act only after the board has failed too.'], [150, 'Added the 90 days that members have in other companies.', 'The board has the 30 days that follow the 60.']] },
];
const firstDay = computedTextTemplate({
  id: 'U09.last-day-for-the-first-auditor',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const [f, reg] = [rng.pick(FIRST), rng.pick(REG)];
    const [key, ...rest] = f.slips;
    return {
      text: `${rng.pick(CLIENTS)} Ltd. is ${f.co}. It was registered on ${say(reg)}. ${f.ask}`,
      conventions: [DAY_ONE, AS_IN_FORCE],
      hints: ['Does a government own the company?', 'Whose turn is it, and from which day does the time run?'],
      working: [{ title: 'Rule', text: f.rule }, { title: 'Last day', text: `${say(reg)} + ${f.n} days = ${say(plusDays(reg, f.n))}` }],
      explanation: `${f.rule} The last day is ${say(plusDays(reg, f.n))}.`,
      correct: say(plusDays(reg, f.n)),
      errors: [err(say(plusDays(reg, key[0])), key[1], key[2], true), ...rng.shuffle(rest).slice(0, 2).map((x) => err(say(plusDays(reg, x[0])), x[1], x[2]))],
    };
  },
  check(q) {
    const t = q.prompt.text;
    return say(plusDays(dateIn(t, /registered on (\d+ \w+ \d{4})/), /no government/.test(t) ? 30 : /for the CAG to appoint/.test(t) ? 60 : 90));
  },
});

// ---------------------------------------------------------------- c2

const TERM: Fact[] = [
  fact('Members appoint the auditor at the first annual general meeting, up to the end of the sixth.', 'Members appoint the auditor anew at each annual general meeting, for one year.', 'The term runs for five years, from one meeting to the sixth, with the first one counted.'),
  fact('Written consent of the auditor is needed before the appointment.', 'Written consent of the auditor is asked for in the month after the appointment.', 'The Act wants the consent and a certificate before the appointment.'),
  fact('The company tells the Registrar of the appointment in Form ADT-1.', 'The auditor tells the Registrar of the appointment in Form ADT-3.', 'The company files ADT-1 within 15 days of the meeting. ADT-3 is for a resignation.'),
  fact('Members need not ratify the appointment each year.', 'Members have to ratify the appointment at each annual general meeting.', 'The rule on yearly ratification was dropped on 7 May 2018.'),
  fact('If a meeting appoints nobody, the existing auditor stays in office.', 'If a meeting appoints nobody, the company has no auditor until the next one.', 'Section 139(10) lets the existing auditor go on.'),
  fact('The first auditor stays until the end of the first annual general meeting.', 'The first auditor stays until the end of the sixth annual general meeting.', 'The members then make their own choice at the first annual general meeting.'),
  fact('The certificate says whether the auditor meets the conditions of section 141.', 'The certificate says whether the accounts of the company are true and fair.', 'It is about the person to be appointed. The accounts are the matter of the audit report.'),
];
const trueOf = factTemplate({ id: 'U09.true-of-appointment', conceptId: 'c2', difficulty: 'easy', about: 'the appointment of auditors in companies without government control', facts: TERM, hints: ['How long is the term?', 'Who writes to whom, and when?'] });

const TF: Fact[] = [
  fact('A firm can serve a listed company for two terms of five years in a row.', 'A firm can serve a listed company for as many terms as the members like.', 'Section 139(2) allows a firm two terms of five years. Then a break of five years follows.'),
  fact('An individual can serve a listed company for one term of five years.', 'An individual can serve a listed company for two terms of five years in a row.', 'One term is the limit for an individual, two terms for a firm.'),
  fact('A small company need not rotate its auditors.', 'Every company, whatever its size, has to rotate its auditors.', 'One person companies and small companies are left out, and other unlisted companies have to rotate only above certain limits.'),
  fact('An auditor who resigns has to state the reasons in writing.', 'An auditor who resigns may keep the reasons private.', 'Form ADT-3 goes to the company and to the Registrar with the reasons.'),
  fact('The board alone cannot remove an auditor before the end of the term.', 'The board can remove an auditor before the end of the term by a vote of all directors.', 'A special resolution of the members is needed, with the approval of the Central Government before it.'),
  fact('The board can fix the pay of the first auditor whom it appoints.', 'Only the members can fix the pay of the first auditor whom the board appoints.', 'Section 142 leaves this pay to the board.'),
  fact('The CAG appoints the auditor of a Government company.', 'The members appoint the auditor of a Government company for five years.', 'The CAG does so within 180 days from the start of each financial year.'),
  fact('An auditor has to be heard before a removal.', 'An auditor can be removed without being heard, if all members agree.', 'The Act gives the auditor a reasonable opportunity of being heard.'),
];
const tf = tfTemplate({ id: 'U09.tf-in-and-out', conceptId: 'c2', difficulty: 'easy', facts: TF, hints: ['Whose right is it: the board’s, the members’ or the CAG’s?'] });

const forms = classifyTemplate({
  id: 'U09.which-form',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    adt1: { label: 'Form ADT-1', means: 'ADT-1 is the company’s notice to the Registrar that an auditor has been appointed.' },
    adt2: { label: 'Form ADT-2', means: 'ADT-2 is the company’s application to the Central Government for approval to remove an auditor.' },
    adt3: { label: 'Form ADT-3', means: 'ADT-3 is the statement of an auditor who has resigned.' },
    adt4: { label: 'Form ADT-4', means: 'ADT-4 is the auditor’s report of a fraud to the Central Government.' },
  },
  ask: 'Which form is used?',
  hints: ['Entry, removal, resignation or fraud?', 'Who writes: the company or the auditor?'],
  items: [
    item('The members have appointed a new auditor, and the Registrar has to be told.', 'adt1', 'adt3', 'The company gives notice of the appointment within 15 days of the meeting.'),
    item('A firm was appointed for a second term of five years. The company gives notice of it.', 'adt1', 'adt2', 'Appointment includes reappointment, so notice is due again.'),
    item('Ten days ago the annual general meeting chose an auditor. A paper has to go to the Registrar in the next five days.', 'adt1', 'adt4', 'Notice of the appointment is due within 15 days of the meeting.'),
    item('The board wants to remove the auditor in the third year of the term and asks for approval.', 'adt2', 'adt3', 'The application goes to the Central Government within 30 days of the board’s resolution.'),
    item('Before the members vote on ending an auditor’s term early, the company has to ask for permission.', 'adt2', 'adt1', 'Removal before the end of the term needs approval first.'),
    item('An auditor leaves the office for reasons of health, two years before the end of the term.', 'adt3', 'adt2', 'It is a resignation. The auditor states the reasons within 30 days.'),
    item('An auditor resigns, as the management keeps back papers, and has to say why.', 'adt3', 'adt4', 'It is a resignation. The auditor states the reasons within 30 days.'),
    item('The auditor of a Government company resigns and writes to the company, the Registrar and the CAG.', 'adt3', 'adt1', 'It is a resignation. In such a company the CAG gets a copy too.'),
    item('An auditor finds that an employee has cheated the company of ₹ 3 crore, and has to tell the Central Government.', 'adt4', 'adt3', 'A fraud of ₹ 1 crore or more is reported to the Central Government.'),
    item('The board’s reply on a suspected fraud of ₹ 5 crore has come in. The auditor now forwards it with a report.', 'adt4', 'adt2', 'The report on a large fraud goes to the Central Government with the reply of the board.'),
  ],
});

const termEnds = computedTextTemplate({
  id: 'U09.when-the-term-ends',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const y = rng.int(2019, 2026);
    const n = rng.int(1, 12);
    const nth = (k: number) => `${k}${k % 100 > 10 && k % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] ?? 'th'}`;
    const text = (k: number) => `The ${nth(n + k)} meeting, held in ${y + k}`;
    return {
      text: `The members of ${rng.pick(CLIENTS)} Ltd. appoint an auditor at the company’s ${nth(n)} annual general meeting, in ${y}. The appointment is for the full term of section 139(1). Until the end of which annual general meeting does the auditor hold office?`,
      conventions: ['One annual general meeting is held in each year.', 'The auditor neither resigns nor is removed.'],
      hints: ['The Act counts six meetings.', 'Is the meeting of the appointment one of the six?'],
      working: [{ title: 'Count', text: `The meeting of ${y} is the first of the six. The sixth is five years later.` }, { title: 'Result', text: `${y} + 5 = ${y + 5}, the ${nth(n + 5)} meeting` }],
      explanation: `The auditor holds office until the end of the sixth meeting, with that of ${y} counted as the first. This is the meeting of ${y + 5}.`,
      correct: text(5),
      errors: [
        err(text(6), 'Began to count with the next meeting.', 'The meeting that makes the appointment is the first of the six.', true),
        ...rng.shuffle([err(text(1), 'Let the auditor serve for one year.', 'The term is five years.'), err(text(4), 'Stopped one meeting too early.', 'That would be four years.'), err(text(10), 'Took two terms in one appointment.', 'Each appointment is for one term of five years.')]).slice(0, 2),
      ],
    };
  },
  check(q) {
    const m = /company’s (\d+)\w+ annual general meeting, in (\d{4})/.exec(q.prompt.text);
    const k = Number(m?.[1]) + 5;
    return `The ${k}${k > 10 && k < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] ?? 'th'} meeting, held in ${Number(m?.[2]) + 5}`;
  },
});

const APPOINT: Scene[] = [
  scene('Betwa Steel Ltd. appointed an auditor for five years at its meeting of 2024. In 2025 and 2026 the matter was not put to the members again. A member says that the appointment has ended. What is right?', 'It goes on, as members need not ratify it each year', 'The yearly ratification was dropped with effect from 7 May 2018.', ['It has ended, as the members must ratify it each year', 'Used a rule that is no longer in the Act.', 'The proviso on ratification was left out from 7 May 2018.'], ['It has ended, as an auditor serves for one year at most', 'Used the old law from before 2014.', 'The term is five years.'], ['It goes on, if the board ratifies it in place of members', 'Moved an old duty to the board.', 'Nobody has to ratify the appointment.']),
  scene('At its annual general meeting a company forgets to appoint an auditor, although the term of the old one has ended. The company need not rotate its auditors. What is the position?', 'The existing auditor continues in office', 'Section 139(10) says so for a meeting at which nobody is appointed or reappointed.', ['The company has no auditor for the year', 'Overlooked section 139(10).', 'The law fills the gap with the existing auditor.'], ['The Registrar of Companies names an auditor', 'Gave the Registrar a power that is not there.', 'The Registrar appoints no auditor.'], ['The Central Government names an auditor', 'Remembered the law before 2013.', 'Under the present Act the existing auditor goes on.']),
  scene('The audit committee of a listed company recommends Firm P. The board prefers Firm Q. What must the board do first?', 'Send the matter back to the committee with its reasons', 'The committee can think again. If it keeps to its choice, the board records its reasons and puts its own recommendation to the members.', ['Appoint Firm Q at once, as the board is above it', 'Let the board decide alone.', 'The members appoint, and the committee has to be heard.'], ['Appoint Firm P, as the committee’s word is final', 'Made advice binding.', 'The board can differ, but only with recorded reasons.'], ['Ask the Registrar to choose between the two firms', 'Named an authority that has no part in it.', 'The matter stays in the company.']),
  scene('Kosi Chemicals Ltd. appoints Firm R at its meeting on 10 September. Firm R hears of it from the newspaper and had never been asked. What was missed?', 'The written consent and the certificate of Firm R', 'Both have to be obtained before the appointment is made.', ['The approval of the Central Government', 'Took a step from the removal of an auditor.', 'An appointment needs no such approval.'], ['The signature of all of the members', 'Asked for more than the Act.', 'A resolution at the meeting is enough.'], ['The consent of the stock exchange', 'Invented a step.', 'The Act does not ask for it.']),
  scene('Which papers does a company need from a firm before its members appoint the firm as auditor?', 'A written consent and a certificate of eligibility', 'The certificate covers eligibility, the term, the ceiling, and pending cases on professional conduct.', ['A copy of its last audit reports and a fee list', 'Named papers of use, but not of law.', 'The Act names consent and certificate.'], ['A bank guarantee and a policy of insurance', 'Asked for security.', 'The Act does not ask for it.'], ['A letter from the Registrar and one from ICAI', 'Asked others in place of the firm.', 'Both papers come from the firm itself.']),
  scene('The members of Lohit Timber Ltd. want two audit firms to share the audit of the year. The company is unlisted. Is this possible?', 'Yes, as members may provide for more than one auditor', 'Section 139(3) lets the members decide on a joint audit. It is a choice and not a duty.', ['No, as a company has exactly one auditor', 'Made the wording too narrow.', 'The members may resolve on more than one.'], ['Yes, but only if the company is a listed one', 'Limited the right to listed companies.', 'It is open to every company.'], ['Yes, but only with leave of the Tribunal', 'Added a step.', 'A resolution of the members is enough.']),
  scene('Members like their audit firm but fear that the same partner may grow too close to the management. The firm’s first term still has three years to run. What can they do under section 139(3)?', 'Resolve that the partner and the team are changed at intervals', 'The members can ask for such a change inside the firm. The firm itself stays.', ['Nothing, as the members have no say in the firm', 'Overlooked section 139(3).', 'The members may resolve on a rotation inside the firm.'], ['Remove the partner by a special resolution alone', 'Mixed it with the removal of an auditor.', 'The auditor is the firm. A change of partner is no removal.'], ['Wait until ten years are over and then change the firm', 'Took the longest way.', 'Section 139(3) gives a right that works at once.']),
  scene('A company holds its annual general meeting on 5 September and appoints an auditor. On 25 September it sends notice to the Registrar. What is right?', 'The notice is late, as 15 days were allowed', 'ADT-1 is due within 15 days of the meeting, so by 20 September.', ['The notice is in time, as 30 days were allowed', 'Took the time that an auditor has after a resignation.', 'For the notice of an appointment it is 15 days.'], ['No notice was needed, as only the auditor has to report', 'Placed the duty with the wrong person.', 'The company files ADT-1.'], ['The notice is in time, as 60 days were allowed', 'Took the time for a meeting on a removal.', 'For the notice of an appointment it is 15 days.']),
  scene('A private company was registered on 10 April. On 20 May its board has still not appointed a first auditor. What comes next under section 139(6)?', 'The board tells the members, who appoint in a general meeting', 'The board had 30 days. It informs the members, and they appoint within 90 days at an extraordinary general meeting.', ['The Registrar names an auditor from a list kept for this case', 'Named a body with no part in it.', 'The members act after the board.'], ['The Comptroller and Auditor General appoints within 60 days', 'Used the rule for Government companies.', 'Here the members are next.'], ['The company waits for its first annual general meeting', 'Moved the duty.', 'The first auditor is needed long before this meeting.']),
  scene('The board of a new company appointed the first auditor in May. A director thinks that this auditor will now serve five years. Until when does the first auditor hold office?', 'Until the end of the first annual general meeting', 'The first auditor stays until the conclusion of the first annual general meeting. Then the members appoint for the longer term.', ['Until the end of the sixth annual general meeting', 'Used the term of the auditor appointed by the members.', 'The first auditor has a shorter term.'], ['Until the end of the first financial year', 'Stopped at the year end.', 'The meeting ends the term, and not the year.'], ['Until the board appoints somebody else', 'Gave the board a free hand.', 'The Act sets the end.']),
  scene('Firm R was appointed at the annual general meeting. The company thinks that Firm R has to file the notice of appointment with the Registrar. What is right?', 'The company files it, in Form ADT-1', 'The company informs the auditor and files the notice with the Registrar within 15 days of the meeting.', ['Firm R files it, in Form ADT-1', 'Took the wrong person.', 'The duty rests on the company.'], ['The company files it, in Form ADT-3', 'Took the form for a resignation.', 'The notice of appointment is Form ADT-1.'], ['Nobody files it, as the minutes are enough', 'Overlooked the notice.', 'The Act asks for a notice to the Registrar.']),
  scene('The members of a company without government control want to try out an audit firm and appoint it at the annual general meeting “for one year”. How does section 139(1) see this?', 'The term runs to the sixth meeting, and not for one year', 'The auditor appointed by the members holds office until the conclusion of the sixth annual general meeting, counting the meeting of the appointment as the first.', ['One year is right, as each audit is ordered anew', 'Used the old habit of yearly appointments.', 'The Act fixes a term of five years.'], ['One year is right, if the firm agrees to it in writing', 'Let a contract change the Act.', 'The term follows from section 139(1).'], ['The term is for the members to set, up to ten years', 'Mixed up one term and the limit for a firm.', 'One term runs for five years.']),
];
const appoint = sceneTemplate({ id: 'U09.appointment-cases', conceptId: 'c2', difficulty: 'medium', scenes: APPOINT, hints: ['Which step of the appointment is in doubt?'], conventions: [AS_IN_FORCE] });

// ---------------------------------------------------------------- c3

const CAP = (n: number) => `Yes, as its paid-up capital reaches the limit of ₹ ${n} crore`;
const LOAN = `Yes, as its borrowings reach the limit of ₹ ${ROTATE.borrowings} crore`;
const NEITHER = 'No, as neither its capital nor its borrowings reach a limit';
const LISTED = 'No, as only listed companies have to change their auditors';
const rotationAnswer = (isPublic: boolean, capital: number, loans: number) => (capital >= (isPublic ? ROTATE.publicCapital : ROTATE.privateCapital) ? CAP(isPublic ? ROTATE.publicCapital : ROTATE.privateCapital) : loans >= ROTATE.borrowings ? LOAN : NEITHER);
const mustRotate = computedTextTemplate({
  id: 'U09.must-it-rotate',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const pub = rng.bool();
    const kind = rng.pick(['capital', 'loans', 'none'] as const);
    const own = pub ? ROTATE.publicCapital : ROTATE.privateCapital;
    const capital = kind === 'capital' ? rng.pick(pub ? [10, 12, 16, 25, 40] : [50, 55, 64, 80]) : rng.pick(pub ? [4, 6, 8, 9] : [12, 18, 24, 35, 45]);
    const loans = kind === 'loans' ? rng.pick([50, 56, 70, 95]) : rng.pick([8, 15, 24, 36, 45]);
    const co = `${rng.pick(CLIENTS)} ${pub ? 'Ltd., an unlisted public company,' : 'Pvt. Ltd., a private company,'}`;
    const wrongLimit = err(CAP(pub ? ROTATE.privateCapital : ROTATE.publicCapital), `Used the limit for ${pub ? 'private' : 'public'} companies.`, `For ${pub ? 'an unlisted public' : 'a private'} company the limit of paid-up capital is ₹ ${own} crore.`);
    const listed = err(LISTED, 'Left out the unlisted companies above the limits.', 'The rules extend rotation to larger unlisted companies.');
    const loan = err(LOAN, 'Misread the figure for borrowings.', `Borrowings of ₹ ${loans} crore are below ₹ ${ROTATE.borrowings} crore.`);
    const neither = (why: string, mistake: string) => err(NEITHER, mistake, why, true);
    return {
      text: `${co} has paid-up capital of ₹ ${capital} crore. It has borrowed ₹ ${loans} crore from banks. It is neither a one person company nor a small company. Does section 139(2) with its rules make it rotate its auditors?`,
      conventions: ['The company has no public deposits.', AS_IN_FORCE],
      hints: ['Public or private? The limits of capital differ.', 'If the capital is too small, look at the borrowings.'],
      working: [{ title: 'Paid-up capital', text: `₹ ${capital} crore against ₹ ${own} crore for ${pub ? 'an unlisted public' : 'a private'} company: ${capital >= own ? 'reached' : 'not reached'}` }, { title: 'Borrowings from banks and public deposits', text: `₹ ${loans} crore against ₹ ${ROTATE.borrowings} crore: ${loans >= ROTATE.borrowings ? 'reached' : 'not reached'}` }],
      explanation: kind === 'capital' ? `The paid-up capital reaches ₹ ${own} crore, so the company has to rotate.` : kind === 'loans' ? `The capital is below the limit, but the borrowings reach ₹ ${ROTATE.borrowings} crore. That is enough.` : 'Neither limit is reached, so the rule on rotation does not bind the company.',
      correct: rotationAnswer(pub, capital, loans),
      errors: kind === 'capital' ? [neither(`The capital of ₹ ${capital} crore reaches ₹ ${own} crore.`, pub ? 'Compared the capital with ₹ 50 crore.' : 'Overlooked that the limit itself is enough.'), wrongLimit, rng.bool() ? listed : loan] : kind === 'loans' ? [neither(`The borrowings of ₹ ${loans} crore are enough.`, 'Looked at the capital only.'), wrongLimit, listed] : [{ ...wrongLimit, key: true }, loan, listed],
    };
  },
  check: (q) => rotationAnswer(/public company/.test(q.prompt.text), grab(q, /capital of ₹ (\d+)/), grab(q, /borrowed ₹ (\d+)/)),
});

const returns = computedTextTemplate({
  id: 'U09.earliest-return',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const firm = rng.bool();
    const y = rng.int(2014, 2021);
    const served = firm ? 10 : 5;
    const text = (k: number) => `The meeting of ${y + k}`;
    const who = firm ? `The firm ${rng.pick(PEOPLE)} and Partners` : `${rng.pick(PEOPLE)}, an individual auditor,`;
    const slips = [
      err(text(served), 'Forgot the break after the last term.', 'Five years have to pass before a new appointment.', true),
      firm ? err(text(5), 'Allowed the firm one term, and forgot the break too.', 'A firm may serve two terms. A break of five years follows.') : err(text(15), 'Allowed an individual two terms.', 'Two terms are for firms.'),
      err(text(served + 3), 'Took a break of three years.', 'The break is five years.'),
      err(text(served + 10), 'Took a break of ten years.', 'The break is five years, for firms and for individuals.'),
    ];
    const [key, ...rest] = slips;
    return {
      text: `${who} was first appointed as auditor of a listed company at its annual general meeting of ${y} and serves without a break for as long as section 139(2) allows. At which annual general meeting can ${firm ? 'the firm' : 'this auditor'} be appointed again at the earliest?`,
      conventions: ['The annual general meeting is held on the same date each year.'],
      hints: ['One term or two?', 'How long is the break?'],
      working: [{ title: 'Longest service', text: firm ? `Two terms of five years: ${y} to ${y + 10}` : `One term of five years: ${y} to ${y + 5}` }, { title: 'Break', text: `Five years: ${y + served} to ${y + served + 5}` }],
      explanation: `The service ends in ${y + served}. After the break of five years, the meeting of ${y + served + 5} is the first at which a new appointment is possible.`,
      correct: text(served + 5),
      errors: [key as (typeof slips)[number], ...rng.shuffle(rest).slice(0, 2)],
    };
  },
  check: (q) => `The meeting of ${grab(q, /meeting of (\d{4}) and/) + (/^The firm/.test(q.prompt.text) ? 15 : 10)}`,
});

const FOLLOW: Scene[] = [
  scene('Firm M ends its second term in a listed company in 2026. One partner of Firm M is also a partner of Firm N. The company wants Firm N as its next auditor. What is right?', 'Firm N is barred for five years, as it shares a partner', 'A firm that has a common partner with the outgoing firm cannot follow it for five years.', ['Firm N may follow, as it is another firm in law', 'Looked at the name only.', 'The Act looks through the name to common partners.'], ['Firm N may follow, if the common partner does not sign', 'Relied on a division of work.', 'The common partner alone is the bar.'], ['Firm N is barred for ever, as it shares a partner', 'Made the bar endless.', 'It lasts for five years.']),
  scene('Two audit firms have separate partners but work under one international brand name. The first has just ended its term in a listed company. Can the second follow it?', 'No, as both belong to the same network', 'Firms under one brand name, trade name or common control count as one network.', ['Yes, as no partner is common to both firms', 'Stopped at the first test.', 'The rules add a second test, the network.'], ['Yes, as a brand name has no meaning in law', 'Overlooked the explanation in the rules.', 'It names the brand expressly.'], ['No, as a listed company needs an individual next', 'Invented an order between firms and individuals.', 'Another independent firm can follow.']),
  scene('The partner who led the audit of a listed company and signed its accounts leaves the outgoing firm and joins Firm K. The company would like Firm K as next auditor. What do the rules say?', 'Firm K is not eligible for five years', 'If the partner in charge who also certified the accounts moves to another firm, that firm is barred too.', ['Firm K is eligible, as it never audited the company', 'Overlooked the person who moved.', 'The familiar partner would come back by another door.'], ['Firm K is eligible, if the partner waits one year', 'Shortened the time.', 'The rules set five years.'], ['Firm K is not eligible until the partner retires for good', 'Made it depend on the wrong event.', 'The bar is a period of five years.']),
  scene('A listed company was audited by Firm S for four years. Firm S then left, and another firm did the audit for two years. The company now wants Firm S for a further ten years. Does the short break start a new count?', 'No, as only a break of five years counts as rotation', 'The rules treat a break as rotation only if it lasts for five years in a row.', ['Yes, as any break in the service starts a new count', 'Took any break as enough.', 'It has to last for five years without interruption.'], ['Yes, as Firm S never completed a full term', 'Looked at the length of the service.', 'What starts a new count is the length of the break.'], ['No, as a firm can never come back to the same company', 'Made the bar endless.', 'After a break of five years it can.']),
  scene('Asha, an individual, has for five years audited an unlisted public company whose paid-up capital is ₹ 30 crore. The members wish to reappoint Asha. What is right?', 'They cannot, as Asha has served the one term allowed', 'The company is above the limit of ₹ 10 crore, so rotation applies, with one term for an individual.', ['They can, as the company is not a listed one', 'Left out the unlisted companies above the limits.', 'Paid-up capital of ₹ 10 crore or more is enough for a public company.'], ['They can, for a second term of five years', 'Gave an individual the terms of a firm.', 'A firm may serve two terms, an individual one.'], ['They cannot, as only firms can audit such a company', 'Reached the right end by a wrong road.', 'An individual can, for one term.']),
  scene('A small private company has had the same individual auditor for twelve years. Both sides are happy. Does the Act force a change?', 'No, as small companies are left out of rotation', 'Rotation binds listed companies and unlisted ones above certain limits. One person and small companies are excluded.', ['Yes, as an individual can serve for five years only', 'Applied the rule to every company.', 'It binds only the companies named in the Act and the rules.'], ['Yes, as ten years are the limit in every company', 'Applied the rule for firms to every company.', 'Small companies are left out.'], ['No, as rotation is only a suggestion of the Act', 'Reached the right end by a wrong road.', 'For companies within the rule it is a duty.']),
  scene('A listed company has two joint auditors. Both were appointed in the same year, and both reach their limit together. How could the company have avoided a year in which both are new?', 'By appointing them so that their terms end in different years', 'The rules let a company with joint auditors rotate them so that not all of them complete their term in the same year.', ['By asking the Tribunal for longer terms for one of them', 'Looked for an exception that is not there.', 'The planning of the terms solves the problem.'], ['By naming the same two again after a year without audit', 'Broke two rules at once.', 'Each year needs an audit, and the break is five years.'], ['By giving all of the work to the older of the two', 'Changed the work and not the terms.', 'Both terms would still end together.']),
  scene('An audit firm has completed its first term of five years in a listed company. The members want to keep it. What may they do?', 'Reappoint it for a second term of five years', 'A firm may serve two terms in a row. The members decide again after the first.', ['Nothing, as each auditor has to leave after five years', 'Applied the rule for individuals.', 'A firm may serve two terms.'], ['Reappoint it for a term of up to ten years', 'Joined two terms in one appointment.', 'Each appointment is for five years.'], ['Reappoint it, if one half of its partners have changed', 'Invented a condition.', 'A second term needs no change of partners.']),
  scene('An unlisted public company has a paid-up capital of ₹ 6 crore and owes ₹ 70 crore to banks. The same firm has audited it for ten years. The company says that it is too small for rotation. What is right?', 'It has to rotate, as its bank loans reach ₹ 50 crore', 'Rule 5 also covers companies below the limits for capital if they owe ₹ 50 crore or more to banks, financial institutions or public depositors.', ['It need not rotate, as its capital is below ₹ 10 crore', 'Looked at one limit only.', 'Loans of ₹ 50 crore or more are a ground of their own.'], ['It need not rotate, as only listed companies do', 'Stopped at listed companies.', 'The rules add certain unlisted companies.'], ['It has to rotate, as every public company must', 'Reached the right end by a wrong road.', 'Unlisted public companies rotate only from certain limits on.']),
  scene('A private company, not a small one, has a paid-up capital of ₹ 40 crore, no loans and no deposits. Dinesh, an individual, has audited it for five years. May the members appoint Dinesh again?', 'Yes, as rotation begins at a capital of ₹ 50 crore here', 'For private companies the limit is a paid-up capital of ₹ 50 crore. This company has less, and it owes nothing to banks or depositors.', ['No, as an individual may serve one term only', 'Did not ask whether rotation applies.', 'The limit of one term binds only the companies that have to rotate.'], ['No, as the capital is above ₹ 10 crore', 'Used the limit for unlisted public companies.', 'For private companies it is ₹ 50 crore.'], ['Yes, as private companies are never covered', 'Reached the right end by a wrong road.', 'Large private companies are covered.']),
  scene('Firm L ended its second term in a listed company at the meeting of 2022. In 2025 the company would like to have Firm L back. When is this possible at the earliest?', 'At the meeting of 2027, after a break of five years', 'A firm that has completed two terms cannot be appointed again in the same company for five years.', ['At the meeting of 2025, as three years are enough', 'Shortened the break.', 'The Act names five years.'], ['At the meeting of 2032, after a break of ten years', 'Made the break as long as the service.', 'The break lasts five years.'], ['Never, as two terms are the limit for all time', 'Took the limit for a ban for life.', 'After the break the count starts anew.']),
  scene('A firm has completed its two terms in a listed company. The members like it so much that all of them vote to keep it for two more years. What is the vote worth?', 'Nothing, as members cannot set the limit aside', 'Section 139(2) limits the time by law. No resolution, not even a unanimous one, can extend it.', ['It is valid, as all of the members agreed', 'Put the vote above the Act.', 'The limit protects the public as well as the members.'], ['It is valid, if the Registrar is told in 15 days', 'Took a notice for a permission.', 'A notice does not lift the limit.'], ['It is valid for one year in place of two', 'Looked for a middle way.', 'The Act allows no extension.']),
];
const follow = sceneTemplate({ id: 'U09.who-may-follow', conceptId: 'c3', difficulty: 'complex', scenes: FOLLOW, hints: ['Does rotation bind this company?', 'What joins the new auditor with the old one?'], conventions: [AS_IN_FORCE] });

export const enterTemplates = asTwoMarks(whoAppoints, firstDay, trueOf, tf, forms, termEnds, appoint, mustRotate, returns, follow);
