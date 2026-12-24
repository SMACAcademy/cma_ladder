/** U09 templates, second half: vacancy and resignation (c4), removal and special notice (c5), Government companies (c6), pay and the Tribunal (c7). */
import {
  asTwoMarks, classifyTemplate, computedTextTemplate, day, err, fact, factTemplate, figureTemplate, grab, item, matchTemplate, plusDays, rupees, say, scene, sceneTemplate, statementsTemplate,
  AS_IN_FORCE, CLIENTS, DAY_ONE, PEOPLE, type Fact, type Scene,
} from './U08.shared';
import { RUPEES } from '../C/costing.shared';
import { DAYS, dateIn } from './U09.enter';

// ---------------------------------------------------------------- c4

interface Event { text: (co: string, who: string, d: string) => string; mark: RegExp; ask: string; n: number; rule: string; key: number }
const EVENTS: readonly Event[] = [
  { text: (co, _w, d) => `The annual general meeting of ${co} appointed an auditor on ${d}.`, mark: /appointed an auditor on/, ask: 'What is the last day for the company’s notice to the Registrar?', n: DAYS.noticeOfAppointment, rule: 'The notice of an appointment (ADT-1) is due within 15 days of the meeting.', key: 30 },
  { text: (co, w, d) => `${w}, the auditor of ${co}, resigned on ${d}.`, mark: /resigned on/, ask: 'What is the last day for the auditor’s statement of reasons?', n: DAYS.resignation, rule: 'The statement of a resigning auditor (ADT-3) is due within 30 days.', key: 15 },
  { text: (co, w, d) => `${w}, the auditor of ${co}, a company without government control, died on ${d}.`, mark: /died on/, ask: 'What is the last day for the board to fill the vacancy?', n: DAYS.vacancy, rule: 'The board fills a casual vacancy within 30 days.', key: 60 },
  { text: (co, _w, d) => `The board of ${co} resolved on ${d} to seek the removal of the auditor before the end of the term.`, mark: /resolved on/, ask: 'What is the last day for the application to the Central Government?', n: DAYS.applyForRemoval, rule: 'The application (ADT-2) is due within 30 days of the board’s resolution.', key: 60 },
  { text: (co, _w, d) => `The Central Government’s approval for the removal of its auditor reached ${co} on ${d}.`, mark: /approval for the removal/, ask: 'What is the last day for the general meeting that votes on the removal?', n: DAYS.meetingForRemoval, rule: 'The general meeting is held within 60 days of the receipt of the approval.', key: 30 },
];
const SLIPS: Record<number, readonly [string, string]> = {
  15: ['Took 15 days.', '15 days are the time for the company’s notice of an appointment.'],
  30: ['Took 30 days.', '30 days are the time for a resignation, a casual vacancy and an application for removal.'],
  60: ['Took 60 days.', '60 days are the time for the general meeting after an approval of a removal.'],
  90: ['Took 90 days.', '90 days are the time of the members to appoint a first auditor.'],
};
const STARTS = [day(2026, 1, 12), day(2026, 2, 3), day(2026, 3, 5), day(2026, 4, 14), day(2026, 6, 8), day(2026, 7, 6), day(2026, 8, 11), day(2026, 9, 9), day(2026, 9, 24), day(2026, 10, 1)] as const;
const lastDay = computedTextTemplate({
  id: 'U09.last-day-to-act',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const [e, d] = [rng.pick(EVENTS), rng.pick(STARTS)];
    const other = rng.shuffle([15, 30, 60, 90].filter((x) => x !== e.n && x !== e.key));
    return {
      text: `${e.text(`${rng.pick(CLIENTS)} Ltd.`, rng.pick(PEOPLE), say(d))} ${e.ask}`,
      conventions: [DAY_ONE, AS_IN_FORCE],
      hints: ['Is it an entry, an exit or a gap?', 'Four numbers are in use here: 15, 30, 60 and 90.'],
      working: [{ title: 'Rule', text: e.rule }, { title: 'Last day', text: `${say(d)} + ${e.n} days = ${say(plusDays(d, e.n))}` }],
      explanation: `${e.rule} The last day is ${say(plusDays(d, e.n))}.`,
      correct: say(plusDays(d, e.n)),
      errors: [e.key, ...other].map((n, i) => (i === 0 ? err(say(plusDays(d, n)), ...(SLIPS[n] as readonly [string, string]), true) : err(say(plusDays(d, n)), ...(SLIPS[n] as readonly [string, string])))),
    };
  },
  check(q) {
    const e = EVENTS.find((x) => x.mark.test(q.prompt.text));
    return e ? say(plusDays(dateIn(q.prompt.text, /on (\d+ \w+ \d{4})/), e.n)) : '';
  },
});

const VACANCY: Scene[] = [
  scene('The auditor of Girna Textiles Ltd., an unlisted public company, resigns in October. The board appoints another firm in two weeks. Is that enough until the next annual general meeting?', 'No, a general meeting has to approve it within three months', 'After a resignation, the board’s choice needs the approval of the members. The three months run from the recommendation of the board.', ['Yes, as the board can fill every casual vacancy alone', 'Overlooked what is special about a resignation.', 'Alone it can act after a death or a disqualification, but not after a resignation.'], ['No, the Central Government has to approve it first', 'Took the step for a removal.', 'A vacancy after a resignation needs no such approval.'], ['No, the Registrar has to name the new auditor', 'Named a wrong authority.', 'The Registrar appoints no auditor.']),
  scene('The auditor of Pennar Glass Ltd., a company without government control, dies in January. The board appoints Firm T on the tenth day. Do the members have to approve this before the next annual general meeting?', 'No, as the vacancy did not come from a resignation', 'After a death the board can fill the vacancy alone, within 30 days. The new auditor serves until the end of the next annual general meeting.', ['Yes, in a general meeting held in three months', 'Applied the rule on resignations.', 'It covers only a vacancy that comes from a resignation.'], ['Yes, by a special resolution in the next month', 'Took a rule for removals.', 'No resolution of the members is needed at this point.'], ['No, as the members have no part in it at any time', 'Went too far.', 'At the next annual general meeting they choose the auditor.']),
  scene('Firm T was appointed in March to fill a casual vacancy. The old auditor’s term would have run for three years more. How long does Firm T hold office?', 'Until the end of the next annual general meeting', 'An auditor who fills a casual vacancy holds office until the end of the next annual general meeting.', ['For the three years left of the old term', 'Let the new auditor step into the old term.', 'The members decide anew at the next annual general meeting.'], ['For a full term of its own of five years', 'Took it for an appointment by the members.', 'That can follow at the next annual general meeting.'], ['Until the end of the present calendar year', 'Used a wrong date.', 'The Act goes by the meeting and not by the calendar.']),
  scene('An auditor resigns and writes to the company only, giving the reasons. What is still missing?', 'The statement to the Registrar, in Form ADT-3', 'The statement goes to the company and to the Registrar within 30 days. In a company audited under the CAG it goes to the CAG too.', ['The approval of the resignation by the members', 'Took a resignation for a removal.', 'An auditor can resign without anybody’s approval.'], ['The approval of the Central Government', 'Took a step from the removal.', 'A resignation needs no approval.'], ['Nothing, as the company has to tell the others', 'Placed the duty with the company.', 'The auditor files the statement.']),
  scene('Imran resigns as auditor and gives as the only reason “personal grounds”. In truth the management had refused to show the loan papers. What is wrong?', 'The statement has to give the true reasons and relevant facts', 'ADT-3 exists so that members and the Registrar learn why an auditor leaves.', ['Nothing, as an auditor’s reasons are a private matter', 'Overlooked the purpose of the form.', 'The Act asks for the reasons and other relevant facts.'], ['An auditor may not resign while the management resists', 'Took away the right to resign.', 'Resignation is possible, but the reasons belong in the statement.'], ['The company should have written the reasons for Imran', 'Placed the duty with the company.', 'It is the statement of the auditor.']),
  scene('A listed company has a casual vacancy. The board wants to fill it on the same day. Whom does it have to hear first?', 'The audit committee, whose advice has to be considered', 'Where an audit committee is required, each appointment is made after its recommendation has been taken into account. This includes casual vacancies.', ['The Registrar, who has to clear the new auditor', 'Named an authority that has no part in it.', 'The Registrar is only told of an appointment.'], ['The auditor who left, who names the next auditor', 'Let the auditor choose a successor.', 'No rule gives such a right.'], ['The stock exchange, which has to approve the choice', 'Mixed up information and approval.', 'The exchange is informed, but it does not approve.']),
  scene('The auditor of a Government company resigns. Forty days later nobody has been appointed. Whose turn is it now?', 'The board’s, as the 30 days of the CAG are over', 'In such a company the CAG fills the vacancy within 30 days. If that does not happen, the board does so within the next 30 days.', ['The CAG’s alone, as only the CAG can ever appoint', 'Overlooked the second step.', 'After 30 days the board has the power to act.'], ['The members’, in a meeting held in three months', 'Took the rule for other companies.', 'In a Government company it is first the CAG and then the board.'], ['The Registrar’s, as both others were too slow', 'Named a wrong authority.', 'The 30 days of the board are still running.']),
  scene('The partner who usually signs for the audit firm of a company falls ill for two months. Does a casual vacancy arise?', 'No, as the firm is the auditor and goes on', 'The office is held by the firm. Another partner who is a chartered accountant can act and sign.', ['Yes, as the auditor in person is not able to act', 'Took the partner for the auditor.', 'The appointment was made to the firm.'], ['Yes, but the board may wait until the partner is well', 'Took the partner for the auditor, and let the board wait.', 'There is no vacancy at all.'], ['No, as an illness can never lead to a vacancy', 'Reached the right end by a wrong road.', 'An individual auditor who can no longer act leaves a vacancy.']),
  scene('Farida resigned as auditor on 4 June. The statement in Form ADT-3 reached the Registrar on 20 August. What is right?', 'It came too late, as 30 days were allowed', 'The statement is due within 30 days of the resignation, so by 4 July. A delay leads to a penalty.', ['It came in time, as 90 days were allowed', 'Took a longer time than the Act gives.', 'Section 140(2) names 30 days.'], ['It was not needed, as the company knew of it', 'Left out the Registrar.', 'The statement goes to both.'], ['It came too late, as 15 days were allowed', 'Took the time for Form ADT-1.', 'For the statement it is 30 days.']),
  scene('An auditor resigned. The board recommended a new one in two weeks and called a general meeting for five months later. Which step went wrong?', 'The members have to approve within three months', 'After a resignation the choice of the board is approved at a general meeting that is held within three months of its recommendation.', ['The board should have waited for the members first', 'Turned the order round.', 'The board acts first, within 30 days.'], ['The Registrar should have named the new auditor', 'Gave the Registrar a part in it.', 'Board and members fill the vacancy.'], ['The members had no part in it, so nothing went wrong', 'Used the rule for a vacancy after a death.', 'After a resignation their approval is needed.']),
  scene('The auditor of a Government company dies on 3 May. The CAG names another firm on 25 May. A director wants to call a general meeting for the approval. Is it needed?', 'No, as the CAG fills this vacancy alone', 'In a company audited under the CAG, the CAG fills a casual vacancy within 30 days. The members have no part in this.', ['Yes, as members approve every new auditor', 'Used the rule for a resignation in other companies.', 'Here the CAG decides.'], ['Yes, as the CAG acted later than allowed', 'Counted wrongly.', '22 days are within the 30 days.'], ['No, as the board has to approve it instead', 'Named another body.', 'No approval of the choice is needed.']),
  scene('Gopal resigns as auditor and files no statement at all, neither with the company nor with the Registrar. Who is liable to the penalty of section 140(3)?', 'Gopal, as the statement is the auditor’s duty', 'Section 140(2) places the duty on the auditor who has resigned, so the penalty falls on the auditor.', ['The company, as it lost its auditor', 'Placed the duty on the wrong side.', 'The company does not write this statement.'], ['The next auditor, who should have asked', 'Made the successor answer for it.', 'Each answers for their own duty.'], ['Nobody, as a resignation ends all duties', 'Let the duty end with the office.', 'This duty arises from the resignation.']),
];
const vacancy = sceneTemplate({ id: 'U09.vacancy-and-resignation', conceptId: 'c4', difficulty: 'medium', scenes: VACANCY, hints: ['How did the vacancy arise?', 'Is it a company audited under the CAG?'], conventions: [AS_IN_FORCE] });

const penalty = figureTemplate({
  id: 'U09.penalty-for-silence',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pay = rng.pick([24_000, 30_000, 36_000, 42_000, 48_000, 80_000, 1_20_000, 1_50_000, 2_00_000]);
    const days = rng.pick([21, 31, 41, 51, 61, 81, 101, 121]);
    const base = Math.min(pay, 50_000);
    const answer = base + (days - 1) * 500;
    return {
      text: `The auditor of ${rng.pick(CLIENTS)} Ltd. resigned and failed to file the statement of section 140(2) in time. The failure went on for ${days} days. The auditor’s remuneration was ${rupees(pay)}. Work out the penalty under section 140(3).`,
      conventions: ['Penalty: ₹ 50,000 or the remuneration, whichever is less, and ₹ 500 for each day after the first while the failure goes on, up to a maximum of ₹ 2,00,000.', AS_IN_FORCE],
      hints: ['Which of the two basic amounts is smaller?', 'For how many days is the daily amount due?'],
      working: [{ title: 'Basic amount', text: `The smaller of ₹ 50,000 and ${rupees(pay)}: ${rupees(base)}` }, { title: 'Daily amount', text: `${days - 1} days × ₹ 500 = ${rupees((days - 1) * 500)}` }, { title: 'Penalty', text: `${rupees(base)} + ${rupees((days - 1) * 500)} = ${rupees(answer)}, below the maximum` }],
      explanation: `${rupees(base)} and ${days - 1} times ₹ 500 make ${rupees(answer)}.`,
      answer,
      errors: [
        err(Math.max(pay, 50_000) + (days - 1) * 500, 'Took the larger of the two basic amounts.', 'The Act says whichever is less.', true),
        err(base + days * 500, 'Counted the first day in the daily amount.', 'The ₹ 500 are due for each day after the first.'),
        err((days - 1) * 500, 'Left out the basic amount.', 'The daily amount comes on top of it.'),
        err(base, 'Left out the daily amount.', 'The failure went on, so each further day costs ₹ 500.'),
        err(2_00_000, 'Took the maximum.', 'The maximum matters only if the sum is higher.'),
      ],
    };
  },
  check: (q) => Math.min(50_000, grab(q, /remuneration was ₹ ([\d,]+)/)) + (grab(q, /went on for (\d+) days/) - 1) * 500,
});

const match = matchTemplate({
  id: 'U09.match-step-and-time',
  conceptId: 'c4',
  difficulty: 'medium',
  intro: 'Match each step with the time that the law gives for it, as in December 2026.',
  heads: ['Step', 'Time'],
  pairs: [
    ['Notice of an appointment to the Registrar', '15 days from the meeting'],
    ['Statement of an auditor who resigns', '30 days from the resignation'],
    ['CAG appoints the first auditor', '60 days from the registration'],
    ['Members appoint the first auditor', '90 days, at an extraordinary meeting'],
    ['CAG appoints the auditor of a year', '180 days from the start of the year'],
    ['Members approve after a resignation', '3 months from the board’s advice'],
    ['Break before the same auditor returns', '5 years from the end of the last term'],
    ['Meeting to vote on a removal', '60 days from receipt of the approval'],
  ],
  hints: ['Look at the event from which each time runs.'],
});

// ---------------------------------------------------------------- c5

const resolution = classifyTemplate({
  id: 'U09.what-does-it-take',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    special: { label: 'Approval of the Central Government, then a special resolution', means: 'Both are needed to remove an auditor before the end of the term.' },
    notice: { label: 'Special notice, then a resolution at the annual meeting', means: 'Special notice is needed to replace a retiring auditor whose longest service is not over.' },
    board: { label: 'A resolution of the board, without a vote of the members', means: 'The board can act alone for the first auditor and for some casual vacancies.' },
    none: { label: 'No resolution, as the law itself ends the office', means: 'A disqualified auditor vacates the office by law.' },
  },
  ask: 'What does it take in this company, which no government controls?',
  hints: ['Does the term end in the usual way, or before its time?', 'Does somebody end it, or does the law?'],
  conventions: [AS_IN_FORCE],
  items: [
    item('The members want to end the auditor’s term after two of its five years.', 'special', 'notice', 'It is a removal before the end of the term.'),
    item('The management is unhappy with the auditor and wants a new one from next month, in the third year of the term.', 'special', 'board', 'It is a removal before the end of the term. The auditor must be heard as well.'),
    item('A company wants to be free of its auditor eight months after the appointment.', 'special', 'none', 'It is a removal before the end of the term.'),
    item('A firm retires after its first term of five years in a listed company. A member wants another firm, although a second term is possible.', 'notice', 'special', 'A person other than the retiring auditor is proposed, and the firm has not yet served ten years.'),
    item('A member moves that the retiring auditor, a firm with one term behind it, shall not be appointed again.', 'notice', 'none', 'A resolution that the retiring auditor shall not be reappointed needs special notice.'),
    item('The company was registered last week and has no auditor yet.', 'board', 'notice', 'The board appoints the first auditor.'),
    item('The auditor has died, and the office is empty.', 'board', 'special', 'The board fills this casual vacancy alone.'),
    item('The auditor has become disqualified and has left. The gap has to be filled.', 'board', 'notice', 'The board fills this casual vacancy alone.'),
    item('In the third year of the term the auditor buys shares of the company. How does the office end?', 'none', 'special', 'The auditor is disqualified and vacates the office.'),
    item('The auditor becomes a director of the company. How does the office of auditor end?', 'none', 'special', 'An officer cannot be the auditor, so the office is vacated.'),
  ],
});

const TIMES = ['Both steps were in time', 'Only the application came too late', 'Only the general meeting came too late', 'Both steps came too late'] as const;
const timetable = computedTextTemplate({
  id: 'U09.timetable-of-a-removal',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const [ok1, ok2] = [rng.bool(), rng.bool()];
    const resolved = rng.pick(STARTS.slice(0, 6));
    const a = ok1 ? rng.pick([22, 25, 28, 30]) : rng.pick([32, 35, 39, 44]);
    const applied = plusDays(resolved, a);
    const got = plusDays(applied, rng.pick([34, 41, 47, 55]));
    const m = ok2 ? rng.pick([48, 52, 57, 60]) : rng.pick([62, 66, 71, 78]);
    const met = plusDays(got, m);
    const at = (ok1 ? 0 : 1) + (ok2 ? 0 : 2);
    const right = TIMES[at as 0];
    const why = { application: `The application came ${a} days after the board’s resolution, and 30 are allowed.`, meeting: `The meeting was held ${m} days after the approval was received, and 60 are allowed.` };
    const reason = (i: number): string => ((i & 1) !== (at & 1) ? why.application : why.meeting);
    const slip = (i: number): string => ((i & 1) !== (at & 1) && (i & 2) !== (at & 2) ? 'Judged both steps wrongly.' : (i & 1) !== (at & 1) ? 'Judged the application wrongly.' : 'Judged the general meeting wrongly.');
    const others = [0, 1, 2, 3].filter((i) => i !== at);
    const key = others.find((i) => (i & 1) === (at & 1)) as number;
    return {
      text: `${rng.pick(CLIENTS)} Ltd. wants to remove its auditor before the end of the term. The board passed its resolution on ${say(resolved)}. The application went to the Central Government on ${say(applied)}. The approval was received on ${say(got)}, and the general meeting passed the special resolution on ${say(met)}. Were the time limits kept?`,
      conventions: [DAY_ONE, AS_IN_FORCE],
      hints: ['There are two limits: one for the application, one for the meeting.', 'From which day does each of them run?'],
      working: [{ title: 'Application', text: `${say(resolved)} to ${say(applied)}: ${a} days, 30 allowed` }, { title: 'General meeting', text: `${say(got)} to ${say(met)}: ${m} days, 60 allowed` }],
      explanation: `${why.application} ${why.meeting}`,
      correct: right,
      errors: others.map((i) => (i === key ? err(TIMES[i as 0], slip(i), reason(i), true) : err(TIMES[i as 0], slip(i), (i & 1) !== (at & 1) && (i & 2) !== (at & 2) ? `${why.application} ${why.meeting}` : reason(i)))),
    };
  },
  check(q) {
    const [r = 0, a = 0, g = 0, m = 0] = [...q.prompt.text.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((x) => Date.parse(`${x[0]} UTC`));
    return TIMES[((a > plusDays(r, 30) ? 1 : 0) + (m > plusDays(g, 60) ? 2 : 0)) as 0];
  },
});

const REMOVE: Scene[] = [
  scene('In the second year of the term, 90% of the members of Kosi Chemicals Ltd. pass a special resolution that removes the auditor at once. Nobody had asked the Central Government. What is the effect?', 'The removal is not valid, as the approval must come first', 'Section 140(1) asks for the previous approval of the Central Government and then for a special resolution.', ['The removal is valid, as 90% is more than three quarters', 'Looked at the majority only.', 'A large majority does not replace the approval.'], ['The removal is valid, if the approval is asked for later', 'Turned the order round.', 'The Act asks for approval before the resolution.'], ['The removal is not valid, as an auditor can never be removed', 'Went too far.', 'Removal is possible, with approval and a special resolution.']),
  scene('Firm P has completed one term of five years in a listed company. A member proposes Firm Q as the next auditor. Which step does section 140(4) ask for?', 'Special notice, with a copy to Firm P at once', 'Firm P could still serve a second term, so its replacement needs special notice, and Firm P can answer in writing.', ['Approval of the Central Government before the vote', 'Took it for a removal before the end of the term.', 'The term has ended. Nobody is removed.'], ['No special step, as the term of Firm P is over', 'Overlooked that a second term was open.', 'Special notice falls away only after ten years for a firm.'], ['A special resolution of three quarters of the votes', 'Mixed up special notice and special resolution.', 'Section 140(4) asks for notice of the proposal. The two are different things.']),
  scene('Firm P has served a listed company for ten years without a break. The company appoints Firm Q at the annual general meeting. Is special notice needed?', 'No, as Firm P has completed the longest time allowed', 'Section 140(4) makes an exception where the retiring auditor has served five or ten years in a row, as the case may be.', ['Yes, as a new auditor always needs special notice', 'Left out the exception.', 'After the full time a change is a duty, so no notice is needed.'], ['Yes, as Firm P has a right to a third term', 'Gave the firm a right that it does not have.', 'After two terms the firm has to pause for five years.'], ['No, as special notice is needed in private companies only', 'Reached the right end by a wrong road.', 'The rule makes no such difference.']),
  scene('A retiring auditor against whom special notice was given writes a fair answer and asks the company to send it to the members. It reaches the company in good time. The board puts it in a drawer. What can the auditor demand?', 'That the answer is read out at the meeting', 'If the company fails to send it, the auditor can require that it be read out. A copy must also be filed with the Registrar.', ['That the meeting is cancelled by the Registrar', 'Asked for more than the Act gives.', 'The meeting takes place, and the answer is read there.'], ['That the board resigns before the meeting is held', 'Invented a consequence.', 'The Act protects the auditor’s right to be heard.'], ['Nothing, as the board decides what members may see', 'Overlooked the right of the auditor.', 'The Act orders the company to send the answer to the members.']),
  scene('A retiring auditor wants to use the right to answer to spread insults against the directors. The company objects. Who can decide that the answer need not be sent or read out?', 'The Tribunal, on an application', 'If the Tribunal is satisfied that the right is being abused, the answer need not be sent or read.', ['The board of directors, by a majority', 'Let one side decide.', 'The board is a party to the quarrel.'], ['The audit committee, by a report', 'Named a body of the company.', 'The Act names the Tribunal.'], ['The Registrar of Companies, by a letter', 'Named the wrong authority.', 'The Registrar receives copies but does not decide here.']),
  scene('Which order of steps is right when a company removes its auditor before the end of the term?', 'Board resolution, approval, general meeting', 'The board resolves, applies in 30 days, the auditor is heard, the approval comes, and the members vote within 60 days of it.', ['General meeting, approval, board resolution', 'Began at the end.', 'The members vote after the approval.'], ['Approval, general meeting, board resolution', 'Placed the board at the end.', 'The application follows a resolution of the board.'], ['Board resolution, general meeting, approval', 'Put the vote before the approval.', 'The approval must come before the special resolution.']),
  scene('The board of a company asks for approval to remove the auditor, who has qualified the last report. The real reason is this qualification. Why does the law make the removal so hard?', 'So that an auditor need not fear for the post after a frank report', 'An auditor who could be sent away at once would hardly dare to criticise. So outside approval, a hearing and a special resolution are needed.', ['So that companies pay for at least five years of audit', 'Took it for a protection of income.', 'The purpose is the auditor’s independence.'], ['So that the Central Government can choose the auditor', 'Mixed up approval and choice.', 'The Government approves a removal. The company chooses the next auditor.'], ['So that auditors with little work find some more', 'Named an effect that is no aim.', 'The rule protects the members’ report.']),
  scene('The term of an auditor ends at the coming annual general meeting, and the auditor has written that a further appointment is not wanted. The members choose another firm. Was this a removal?', 'No, as the term ran out in the usual way', 'A removal ends the office before the end of the term. Here nothing is cut short, and no approval of the Central Government is needed.', ['Yes, as another firm takes over the audit', 'Took every change for a removal.', 'What matters is whether the term was cut short.'], ['Yes, as the auditor did not stay for ten years', 'Took the longest time for a right.', 'Ten years is a limit for a firm and no right.'], ['No, as only the CAG can remove an auditor', 'Reached the right end by a wrong road.', 'The members can remove an auditor, with approval.']),
  scene('The Central Government approved the removal of an auditor on 1 July. The company held the general meeting for the special resolution on 20 September. What is wrong?', 'The meeting was due within 60 days of the approval', 'The rules give 60 days from the receipt of the approval, so the meeting was due by 30 August.', ['The meeting should have come before the approval', 'Turned the order round.', 'The approval comes first.'], ['The meeting was due within 15 days of the approval', 'Took the time for Form ADT-1.', 'For this meeting the rules give 60 days.'], ['Nothing, as an approval has no end date', 'Overlooked the time limit.', 'The rules set 60 days.']),
  scene('With the approval of the Central Government, a company votes on the removal of its auditor. Members with 60% of the votes cast are in favour. What is the result?', 'The auditor stays, as a special resolution is needed', 'A special resolution needs three times as many votes in favour as against. 60 to 40 is not enough.', ['The auditor is removed, as more than half agreed', 'Took an ordinary resolution.', 'Section 140(1) asks for a special one.'], ['The auditor is removed, as the approval decides', 'Let the approval replace the vote.', 'Both of them are needed.'], ['The auditor stays, as all members have to agree', 'Asked for too much.', 'Three quarters of the votes cast are enough.']),
  scene('The board resolved on 5 March to remove the auditor and sent Form ADT-2 to the Central Government on 30 April. What is wrong?', 'The application was due within 30 days', 'Rule 7 asks for the application within 30 days of the resolution of the board, so by 4 April.', ['The application was due within 60 days', 'Took the time for the general meeting.', '30 April lies within 60 days of 5 March, but the rule gives 30.'], ['The form should have been ADT-3', 'Took the form for a resignation.', 'ADT-2 is the form for a removal.'], ['The members should have applied', 'Named the wrong body.', 'The company applies after the resolution of its board.']),
  scene('A company has the approval of the Central Government and a special resolution, but it never asked the auditor for an answer. Which step of section 140(1) is missing?', 'A fair chance for the auditor to be heard', 'The proviso asks that the auditor gets a reasonable opportunity of being heard before the removal.', ['A consent of the auditor in writing', 'Gave the auditor a veto.', 'The auditor is heard, but need not agree.'], ['A new auditor who approves the step', 'Gave the successor a part.', 'The next auditor has no say in this.'], ['A judgement of a court on the reasons', 'Added a court.', 'The Act asks for approval, hearing and vote.']),
];
const remove = sceneTemplate({ id: 'U09.removal-and-special-notice', conceptId: 'c5', difficulty: 'complex', scenes: REMOVE, hints: ['Is the term cut short, or has it run out?', 'Has the retiring auditor served as long as the law allows?'], conventions: [AS_IN_FORCE] });

// ---------------------------------------------------------------- c6

const cagOrNot = classifyTemplate({
  id: 'U09.is-it-for-the-cag',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    cag: { label: 'The CAG, for each financial year', means: 'The CAG appoints where a government holds 51% or more, or owns or controls the company.' },
    members: { label: 'The members, for a term of five years', means: 'Without government ownership or control the members appoint.' },
    central: { label: 'The Central Government, for five years', means: 'The Central Government approves a removal, but does not make this appointment.' },
    board: { label: 'The board, for each financial year', means: 'The board acts for a first auditor or a casual vacancy, and not for the usual appointment.' },
  },
  ask: 'The company needs an auditor for the usual term. Who appoints, and for how long?',
  hints: ['Add up the shares of all governments.', 'Is it a subsidiary of a Government company?', 'Doing business with a government is not the same as being owned by it.'],
  conventions: ['There is no government control unless the facts show it.', AS_IN_FORCE],
  items: [
    item('The Central Government holds 51% of the paid-up capital.', 'cag', 'members', '51% or more makes a Government company.'),
    item('The Central Government holds 30% and two State Governments hold 25% together.', 'cag', 'members', 'The holdings are added: 55% makes a Government company.'),
    item('A State Government holds 70% of the shares, and the public holds the rest.', 'cag', 'central', 'State Governments count like the Central Government.'),
    item('The company is a subsidiary of a Government company that makes steel.', 'cag', 'board', 'A subsidiary of a Government company is a Government company too.'),
    item('A State Government holds 45% and controls the board through a right to name most directors.', 'cag', 'members', 'Control by a government is enough, even with less than 51%.'),
    item('The Central Government holds 12% of the shares and has no control.', 'members', 'cag', '12% without control is far from a Government company.'),
    item('The company sells all its products to the railways. Its shares belong to one family.', 'members', 'cag', 'A government as customer is no owner.'),
    item('The company has a loan from a bank that is owned by the government. Its shares belong to the public.', 'members', 'cag', 'A loan makes the lender no owner.'),
    item('The company runs a toll road under a contract with a State Government. Private persons hold all shares.', 'members', 'central', 'A contract with a government gives it no shares and no control.'),
    item('The company is listed, and no government holds shares in it.', 'members', 'board', 'In a listed company without government control the members appoint.'),
  ],
});

const GOVT: Scene[] = [
  scene('A State Government holds 60% of Sharavathi Power Ltd. Its financial year begins on 1 April. When is the CAG’s appointment of the auditor for this year due at the latest?', 'Within 180 days from 1 April', 'Section 139(5) gives the CAG 180 days from the start of the financial year.', ['Within 60 days from 1 April', 'Took the time for a first auditor.', 'The 60 days run from the registration of a new company.'], ['Within 180 days from 31 March next year', 'Counted from the end of the year.', 'The time runs from the start of the financial year.'], ['Within 30 days of the annual general meeting', 'Took the wrong event.', 'The CAG’s appointment does not wait for a meeting.']),
  scene('How long does an auditor stay in office who was appointed by the CAG for the year 2026-27 under section 139(5)?', 'Until the end of the annual general meeting', 'The appointment is made for a financial year, and the office lasts until the annual general meeting has ended.', ['Until the end of the sixth annual general meeting', 'Took the term in other companies.', 'The CAG appoints for one financial year.'], ['Until the CAG has written the supplementary report', 'Took a later step for the end of the office.', 'The Act names the annual general meeting.'], ['Until 31 March 2027, the last day of the year', 'Ended the office before the audit.', 'The accounts are audited after the year has closed.']),
  scene('A Government company was registered on 1 June. By 15 September neither the CAG nor the board had appointed a first auditor. Who has to act now?', 'The members, at an extraordinary general meeting', 'The CAG had 60 days and the board the next 30. Then the board tells the members, who appoint within 60 days.', ['The CAG again, as the company belongs to a government', 'Went back to the first step.', 'The Act moves on to the board and then to the members.'], ['The Registrar, as three months have gone by', 'Named an authority without this power.', 'The Registrar appoints no auditor.'], ['The Central Government, by an order', 'Remembered an older law.', 'The present Act leads to the members.']),
  scene('The members of a Government company hold a meeting and appoint their own auditor for five years, as they are unhappy with the CAG’s choice. What is right?', 'The appointment is without effect, as the CAG appoints', 'Section 139(5) sets the right of the members aside in a Government company.', ['The appointment is valid, as members are the owners', 'Applied the general rule.', 'Section 139(5) goes before it.'], ['The appointment is valid for one year, not for five', 'Looked for a compromise.', 'The members have no power for the usual appointment here.'], ['The appointment is valid, if the board confirms it', 'Let the board replace the CAG.', 'The board acts only for a first auditor or a vacancy, when the CAG has not acted.']),
  scene('Governments hold 40% in a company and 11% more is held by a Government company. The State Government names most of the directors. A director says, “Less than 51% is held by governments, so our members choose.” Is this right?', 'No, as control by a government is enough', 'Section 139(5) covers Government companies and also companies that a government owns or controls, directly or indirectly.', ['Yes, as only a direct holding of 51% counts', 'Looked at the shares only.', 'Control is a second way into the section.'], ['Yes, if the company is not listed', 'Added a condition that is not there.', 'Listing plays no part in this.'], ['No, as any holding of a government is enough', 'Reached the right end by a wrong road.', 'A small holding without control changes nothing.']),
  scene('The auditor of a Government company resigns. To whom does the statement of reasons go?', 'To the company, the Registrar and the CAG', 'In every company the statement goes to the company and the Registrar. In one audited under the CAG it goes to the CAG as well.', ['To the CAG only, as the CAG made the appointment', 'Left out the other two.', 'The general rule stays, and the CAG is added.'], ['To the company and the Registrar only', 'Left out the CAG.', 'Section 140(2) adds the CAG in these companies.'], ['To the Central Government and to Parliament', 'Named receivers of other reports.', 'The Act names the company, the Registrar and the CAG.']),
  scene('Can the CAG name any person as auditor of a Government company, such as a retired officer with long experience in audit?', 'No, the person must be qualified to audit companies', 'The CAG appoints an auditor “duly qualified” under the Act, so a chartered accountant in practice or a firm.', ['Yes, as the CAG is above the rules on companies', 'Set the CAG above the Act.', 'The section itself limits the choice.'], ['Yes, if the officer has worked for the CAG', 'Took experience for the qualification.', 'Section 141 asks for a chartered accountant in practice.'], ['No, the CAG’s own office has to do the audit', 'Mixed it up with the supplementary audit.', 'The statutory audit is done by the auditor whom the CAG appoints.']),
  scene('Two companies are registered on the same day. In one, private persons hold all shares, in the other the Central Government does. By when must the first auditor be appointed in the usual course?', 'By the board in 30 days, and by the CAG in 60 days', 'The board has 30 days in a private business. In a Government company the CAG has 60 days.', ['By the members in 90 days in both of them', 'Took the last step for the first.', 'The members act only if the others have failed.'], ['By the CAG in 30 days, and by the board in 60 days', 'Exchanged the two.', 'The board has 30 days and the CAG has 60.'], ['By the board in 30 days in both of them', 'Forgot the special rule.', 'In a Government company the CAG comes first.']),
  scene('The auditor of a Government company has sent the report to the CAG. The CAG would like further tests of the same accounts. What does section 143(6) allow?', 'A supplementary audit, within 60 days of the report', 'The CAG can order a supplementary audit within 60 days from the receipt of the report, or comment on the report.', ['A new audit from the start, at any later time', 'Left out the time limit.', 'The Act gives 60 days, and the audit is supplementary.'], ['Only a letter to the auditor, and no further audit', 'Made the power too small.', 'The CAG may order further work.'], ['A supplementary audit, if the board agrees', 'Gave the board a veto.', 'The CAG decides alone.']),
  scene('How the accounts of a Government company have to be audited is laid down in directions to its auditor. Who gives them?', 'The CAG, who also gets a copy of the report', 'Section 143(5) lets the CAG direct the manner of the audit. The auditor submits a copy of the report to the CAG.', ['The minister who is in charge of the company', 'Named the owner’s representative.', 'The Act gives this power to the CAG.'], ['The members, by a special resolution', 'Used the general meeting.', 'The members cannot direct the audit.'], ['The board, after hearing the audit committee', 'Let the audited direct the audit.', 'The directions come from the CAG.']),
  scene('The CAG has appointed the auditor of a Government company. Who fixes the remuneration under section 142?', 'The general meeting, or the manner it lays down', 'Section 142 speaks of the auditor of any company. The CAG appoints, and the pay is fixed in the general meeting or in the manner laid down there.', ['The CAG, as whoever appoints also pays', 'Joined two separate matters.', 'Appointment and pay stand in different sections.'], ['The Central Government, by a yearly order', 'Named another body.', 'Section 142 does not mention it.'], ['The board, as for every first auditor', 'Used an exception that does not fit.', 'The board fixes the pay only of a first auditor whom it has appointed.']),
  scene('The CAG has made comments on the audit report of a Government company. The board wants to keep them for itself. What does section 143(6) ask for?', 'They go to the members, like the audit report', 'The company sends the comments to everybody who is entitled to the accounts, and places them before the annual general meeting.', ['They go to the Parliament only, and not to members', 'Left out the general meeting.', 'The members get them with the accounts.'], ['They stay with the board, as they are advice', 'Hid them from the owners.', 'The Act asks for their publication to the members.'], ['They go to the auditor, who changes the report', 'Made the comments an order.', 'The comments stand beside the report.']),
];
const govt = sceneTemplate({ id: 'U09.government-company-cases', conceptId: 'c6', difficulty: 'complex', scenes: GOVT, hints: ['Who owns or controls the company?', 'Is it the first auditor, the auditor of a year or a vacancy?'], conventions: [AS_IN_FORCE] });

// ---------------------------------------------------------------- c7

const PAY: Fact[] = [
  fact('Pay is fixed by the members in general meeting, or in a way that they lay down.', 'Pay is fixed by the Registrar according to the size of the company.', 'Section 142 leaves the pay to the general meeting.'),
  fact('For a first auditor whom it has appointed, the board may fix the pay.', 'For a first auditor whom the board has appointed, the CAG fixes the pay.', 'Section 142 gives the board this right for the first auditor.'),
  fact('Pay includes the expenses that the auditor has in connection with the audit.', 'Pay leaves out all expenses that the auditor has in connection with the audit.', 'Section 142 counts expenses and facilities as part of the remuneration.'),
  fact('A fee for another service that the company asked for is no part of the audit pay.', 'A fee for another service that the company asked for is part of the audit pay.', 'Section 142 keeps apart what is paid for other services.'),
  fact('A facility such as a car during the audit counts as part of the pay.', 'A facility such as a car during the audit counts as a gift.', 'Section 142 names facilities given to the auditor.'),
  fact('Members may leave it to the board to agree the pay, if they resolve so.', 'Members may not leave the pay to the board, even if they resolve so.', 'The Act speaks of the general meeting “or in such manner” as it determines.'),
];
const payFacts = factTemplate({ id: 'U09.true-of-pay', conceptId: 'c7', difficulty: 'easy', about: 'the remuneration of a company’s auditor', facts: PAY, hints: ['Who fixes it?', 'What belongs to it, and what does not?'] });

const PAYCASES: Scene[] = [
  scene('The members of Manjira Motors Ltd. resolve that “the board shall agree the fee with the auditor”. A member calls this unlawful. What is right?', 'It is allowed, as members may lay down the manner', 'Section 142 lets the general meeting fix the pay itself or lay down how it is to be fixed.', ['It is unlawful, as members must name a figure', 'Made the section too narrow.', 'The meeting can also lay down the manner.'], ['It is unlawful, as only the CAG may fix a fee', 'Named an authority that has no part in it.', 'The CAG plays no part in a company without government control.'], ['It is allowed, as fees are never a matter for members', 'Reached the right end by a wrong road.', 'The right belongs to the members, who have passed it on.']),
  scene('An auditor’s fee is ₹ 6 lakh. The company also pays ₹ 80,000 for the travel of the audit team and ₹ 1,50,000 for a tax opinion that the board had asked for. What is the remuneration for the audit under section 142?', '₹ 6,80,000', 'The travel in connection with the audit belongs to it. The tax opinion is another service.', ['₹ 8,30,000', 'Added the tax opinion.', 'What is paid for other services at the company’s request is left out.'], ['₹ 6,00,000', 'Left out the travel.', 'Expenses in connection with the audit are included.'], ['₹ 7,50,000', 'Added the wrong item.', 'The travel belongs to it, and the tax opinion does not.']),
  scene('The Tribunal finds that an audit firm helped the directors in a fraud. What can it order under section 140(5)?', 'That the company changes its auditor', 'The Tribunal can act of its own motion, or on an application of the Central Government or any person concerned.', ['That the auditor pays the tax of the company', 'Invented a consequence.', 'The section is about ending the work of this auditor.'], ['That the company is audited by the Tribunal itself', 'Let a court do an audit.', 'Another auditor takes over.'], ['That the auditor works without pay for five years', 'Mixed up two things.', 'The five years are a time in which the firm can audit no company.']),
  scene('The Tribunal has passed a final order against a firm under section 140(5) in March 2026. In 2028 another company, quite unconnected, wants this firm as auditor. What is right?', 'The firm cannot be appointed in any company until March 2031', 'After a final order the auditor is not eligible in any company for five years from the date of the order.', ['The firm can be appointed, as the company is another one', 'Limited the bar to one company.', 'It covers every company.'], ['The firm can be appointed, as two years have gone by', 'Shortened the time.', 'The bar lasts for five years.'], ['The firm cannot be appointed in any company until March 2036', 'Took ten years.', 'Ten years follow a conviction for fraud. After an order of the Tribunal it is five.']),
  scene('The Central Government applies to the Tribunal for a change of a company’s auditor who took part in a fraud. The Tribunal is satisfied. Who may then appoint another auditor?', 'The Central Government', 'On such an application the Tribunal decides within 15 days, and the Central Government may appoint another auditor.', ['The Registrar of Companies', 'Named an authority without this power.', 'The Registrar appoints no auditor.'], ['The outgoing audit firm', 'Let the wrongdoer choose.', 'The firm may not act as auditor any longer.'], ['The stock exchange', 'Named a body that has no part in it.', 'Section 140(5) names the Central Government.']),
  scene('The board of a new company appointed the first auditor and agreed a fee of ₹ 90,000. The members say that the fee was theirs to fix. What is right?', 'The board may fix the pay of a first auditor it has appointed', 'Section 142 makes this exception. For the next auditor the members decide.', ['The members are right, as they fix every fee', 'Overlooked the exception.', 'It covers the first auditor appointed by the board.'], ['The members are right, as the fee is above ₹ 50,000', 'Invented a limit.', 'Section 142 names no amount.'], ['The CAG should have fixed the fee', 'Named an authority that has no part in it.', 'The company is not said to be under government control.']),
  scene('Without asking the members, the managing director raises the auditor’s fee by half in return for “a quick and friendly report”. What are the two objections?', 'The members decide on the pay, and the offer buys the opinion', 'Section 142 gives the pay to the general meeting. A fee that depends on the result destroys independence.', ['The fee must stay the same for five years, and be paid in cash', 'Invented two rules.', 'The members may change the fee, and the way of payment is free.'], ['Only the Registrar may raise a fee, and only by one tenth', 'Invented an authority and a limit.', 'The members decide.'], ['The report must be slow, and the managing director must sign it', 'Missed the point.', 'The auditor signs, and speed is no fault in itself.']),
  scene('A company sends its auditor away in the third year “by order of the managing director” and stops the pay. Has the office ended?', 'No, only members can remove an auditor, after approval', 'Before the end of the term a special resolution with the previous approval of the Central Government is needed.', ['Yes, as the auditor works for the managing director', 'Took the auditor for an employee.', 'The auditor is appointed by the members and reports to them.'], ['Yes, as an auditor who is not paid cannot act', 'Tied the office to the payment.', 'The office goes on, and the pay is owed.'], ['No, only the audit committee can remove an auditor', 'Named the wrong body.', 'The committee advises. The members decide.']),
  scene('The members have fixed ₹ 4 lakh for the audit. The board pays the auditor another ₹ 3 lakh for running a department of the company. The members have approved it. What is right?', 'The second payment is for a service that is barred', 'Management services are on the list of section 144. Neither the board nor the members can approve them.', ['Both are in order, as the members agreed to them', 'Let the members lift the bar.', 'Section 144 cannot be waived.'], ['Both are in order, if they are shown in one sum', 'Hid the problem in a total.', 'The service itself is the problem.'], ['The first payment is wrong, as the board has to fix it', 'Turned section 142 round.', 'The members fix the pay for the audit.']),
  scene('Nobody has complained, but the Tribunal has papers that show a fraud by a company’s auditor. The auditor says, “Without an application by the Government you cannot act.” What is right?', 'The Tribunal can also act of its own motion', 'Section 140(5) names three ways: the Tribunal itself, the Central Government, or any person concerned.', ['The auditor is right, as a petition is needed', 'Overlooked the first way.', 'The Tribunal may start by itself.'], ['The Tribunal has to send the case to the CAG', 'Named an authority with no part in it.', 'The Tribunal decides.'], ['The Tribunal can act only after a conviction', 'Added a condition.', 'It has to be satisfied of the fraud, and no more.']),
  scene('A company offers its auditor “1% of this year’s profit” in place of a fixed fee. The members would agree. Why should the auditor refuse?', 'The fee would grow with the figure under audit', 'An auditor who earns more from a higher profit has an interest in the result. The rules of the profession do not allow such a fee.', ['The fee would be too low for a small company', 'Looked at the amount only.', 'The link with the profit is the fault.'], ['The fee would have to be fixed by the Registrar', 'Named the wrong body.', 'The members fix the pay.'], ['The fee would count as a loan to the auditor', 'Mixed it up with a debt.', 'The danger is the interest in the result.']),
  scene('The Tribunal has found a fraud under section 140(5). The auditor is a firm with eight partners, and two of them took part. Who is liable?', 'The firm, and the two partners who took part', 'The explanation to section 140(5) names the firm and every partner who acted in the fraud or helped in it.', ['The two partners only, as the firm did nothing', 'Let the firm go free.', 'The firm is liable as well.'], ['The firm and all of the eight partners', 'Made each partner answer.', 'Only partners who took part are named beside the firm.'], ['The firm only, as it was the auditor', 'Let the two partners go free.', 'Partners who took part answer as well.']),
];
const payCases = sceneTemplate({ id: 'U09.pay-and-the-tribunal', conceptId: 'c7', difficulty: 'medium', scenes: PAYCASES, hints: ['Which section fits: 142 on pay or 140 on the end of the office?'], conventions: [AS_IN_FORCE] });

const MIX: Fact[] = [
  fact('A special resolution to remove an auditor needs the approval of the Central Government before it.', 'A special resolution to remove an auditor needs the approval of the Central Government after it.', 'The Act speaks of previous approval.'),
  fact('A vacancy caused by a resignation needs the approval of the members in three months.', 'A vacancy caused by the death of an auditor needs the approval of the members in three months.', 'Only after a resignation does the board’s choice go to a general meeting.'),
  fact('An auditor who fills a casual vacancy serves until the end of the next annual general meeting.', 'An auditor who fills a casual vacancy serves for the rest of the old term.', 'The members then choose anew.'),
  fact('An unlisted public company whose paid-up capital is ₹ 10 crore has to rotate its auditors.', 'An unlisted public company whose paid-up capital is ₹ 8 crore, without borrowings, has to rotate its auditors.', 'The limit for unlisted public companies is ₹ 10 crore, or borrowings of ₹ 50 crore.'),
  fact('A private company with paid-up capital of ₹ 30 crore and no borrowings need not rotate its auditors.', 'A private company with paid-up capital of ₹ 30 crore and no borrowings has to rotate its auditors.', 'The limit for private companies is ₹ 50 crore.'),
  fact('A firm that shares a partner with the outgoing auditor cannot follow it for five years.', 'A firm that shares a partner with the outgoing auditor can follow it at once.', 'Otherwise the same people would go on under another name.'),
  fact('Special notice is not needed to replace a firm that has served for ten years.', 'Special notice is needed to replace a firm that has served for ten years.', 'After the longest time allowed, a change is a duty.'),
  fact('The CAG has 60 days to appoint the first auditor of a Government company.', 'The CAG has 180 days to appoint the first auditor of a Government company.', 'The 180 days belong to the auditor of a later financial year.'),
  fact('The company files ADT-1, and an auditor who resigns files ADT-3.', 'The auditor files ADT-1, and the company files ADT-3 after a resignation.', 'The company gives notice of an appointment. The auditor explains a resignation.'),
];
const statements = statementsTemplate({ id: 'U09.statements-in-and-out', conceptId: 'c5', difficulty: 'complex', about: 'appointment and removal of auditors, under the law in force in December 2026', facts: MIX, hints: ['Take each statement by itself and look for the exact word or number on which it turns.'] });

export const leaveTemplates = asTwoMarks(lastDay, vacancy, penalty, match, resolution, timetable, remove, cagOrNot, govt, payFacts, payCases, statements);
