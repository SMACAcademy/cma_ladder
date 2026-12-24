/** U12 templates, second half: appointment, fee and removal (c5), the report and its dates (c6), rights, frauds and fines (c7). */
import { fact as law } from '@/content/facts';
import {
  asTwoMarks, classifyTemplate, computedTextTemplate, day, err, fact, item, plusDays, say, scene, sceneTemplate, statementsTemplate, tfTemplate,
  AS_IN_FORCE, CLIENTS, DAY_ONE, type Fact, type Scene,
} from './U08.shared';
import { dateIn } from './U09.enter';
import { YEAR } from './U12.limits';

const AT = '2026-12-01';
/** Days under rule 6 of the cost records rules, as in December 2026. */
export const STEP = { appoint: 180, notice: 30, vacancy: 30, report: law('costAuditReportMaxDays', AT), file: law('costAuditFilingMaxDays', AT) };
const DAY_MS = 86_400_000;

// ---------------------------------------------------------------- c5

const who = classifyTemplate({
  id: 'U12.who-does-what',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    board: { label: 'The board of directors', means: 'It appoints the cost auditor, receives the report and can remove the cost auditor after a hearing.' },
    ac: { label: 'The audit committee', means: 'Where there is one, it recommends the cost auditor and the fee.' },
    members: { label: 'The members of the company', means: 'They ratify the fee of the cost auditor.' },
    ca: { label: 'The cost auditor', means: 'The cost auditor gives consent and certificate, examines the records and reports.' },
  },
  ask: 'Who does this in a company that has an audit committee and needs a cost audit?',
  hints: ['Recommend, appoint, ratify or examine?'],
  items: [
    item('Appoints the cost auditor for the year.', 'board', 'members', 'Unlike the auditor of the accounts, the cost auditor is appointed by the board.'),
    item('Recommends a firm of cost accountants and its fee.', 'ac', 'board', 'The recommendation comes from the audit committee.'),
    item('Ratifies the fee of the cost auditor afterwards.', 'members', 'ac', 'The shareholders ratify the fee that the board has approved.'),
    item('Certifies that there is no disqualification.', 'ca', 'ac', 'The certificate comes from the person or firm to be appointed.'),
    item('Receives the signed cost audit report first.', 'board', 'members', 'The report on the audit of cost records goes to the board.'),
    item('Fills the place of a cost auditor who has died during the year.', 'board', 'members', 'A casual vacancy is filled by the board in 30 days.'),
    item('Approves the cost statements before they are signed and handed over for the audit.', 'board', 'ca', 'The statements are the company’s own, so the board approves them.'),
    item('Gives a written consent before the appointment.', 'ca', 'board', 'Consent and certificate come before the appointment.'),
    item('Says whether proper cost records have been kept.', 'ca', 'board', 'This is a part of the cost audit report.'),
    item('Decides, after a hearing and with written reasons, to remove the cost auditor before the end of the term.', 'board', 'members', 'A resolution of the board is enough here.'),
  ],
});

const YEARS = [2024, 2025, 2026] as const;
const notice = computedTextTemplate({
  id: 'U12.last-day-for-the-notice',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const y = rng.pick(YEARS);
    const start = day(y, 4, 1);
    const met = rng.bool() ? plusDays(start, rng.pick([20, 34, 47, 61, 83, 104, 118])) : plusDays(start, rng.pick([155, 158, 161, 164, 168, 171]));
    const [a, b] = [plusDays(met, STEP.notice), plusDays(start, STEP.appoint)];
    const right = say(Math.min(a, b));
    const other = a < b ? err(say(b), 'Took the later of the two dates.', 'The rule says whichever is earlier.', true) : err(say(a), 'Took the later of the two dates.', 'The rule says whichever is earlier.', true);
    return {
      text: `The board of ${rng.pick(CLIENTS)} Ltd. appoints a cost auditor for the financial year ${y}-${String(y + 1).slice(2)} on ${say(met)}. Until which day does the notice in Form CRA-2 have to be filed?`,
      conventions: [YEAR, 'The notice is due within 30 days of the board meeting or within 180 days of the start of the financial year, whichever is earlier. The day of the meeting and 1 April are not counted.', AS_IN_FORCE],
      hints: ['Work out both dates.', 'Take the earlier one.'],
      working: [{ title: 'From the meeting', text: `${say(met)} + 30 days = ${say(a)}` }, { title: 'From the start of the year', text: `${say(start)} + 180 days = ${say(b)}` }, { title: 'The earlier date', text: right }],
      explanation: `The earlier of ${say(a)} and ${say(b)} is ${right}.`,
      correct: right,
      errors: [other, err(say(plusDays(met, 15)), 'Took 15 days.', '15 days hold for the auditor of the accounts, in Form ADT-1.'), err(say(plusDays(met, 60)), 'Took 60 days from the meeting.', 'The rule gives 30 days from the meeting.')],
    };
  },
  check(q) {
    const met = dateIn(q.prompt.text, /on (\d+ \w+ \d{4})/);
    const y = Number(/financial year (\d{4})/.exec(q.prompt.text)?.[1]);
    return say(Math.min(plusDays(met, STEP.notice), plusDays(day(y, 4, 1), STEP.appoint)));
  },
});

const OFFICE: Scene[] = [
  scene('The cost auditor resigns on 10 October. By when, and by whom, is the place filled?', 'By the board, within 30 days', 'The board fills such a vacancy within 30 days. The reason for it plays no part: a resignation, a death or a removal.', ['By the members, within three months', 'Used the rule for the auditor of the accounts.', 'For the cost auditor no general meeting is needed.'], ['By the Central Government, within 60 days', 'Named the receiver of the notice.', 'The Central Government is only informed.'], ['By nobody, until the next year begins', 'Left the office empty.', 'The audit of this year is still due.']),
  scene('The board wants to remove the cost auditor in the middle of the term. What does rule 6 ask for?', 'A hearing, written reasons and a board resolution', 'The cost auditor is heard, the reasons are written down, and the board resolves.', ['A special resolution, and approval of the Government', 'Used the rule for the auditor of the accounts.', 'Section 140 is stricter than rule 6.'], ['A letter by the finance head, with one day’s notice', 'Left out the hearing and the board.', 'Only the board can decide, after a hearing.'], ['An order of the Tribunal after a public hearing', 'Invented a court case.', 'No order of the Tribunal is needed.']),
  scene('Who fixes the fee of the cost auditor in a company without an audit committee?', 'The board, and the members ratify it afterwards', 'Without an audit committee the board appoints and fixes the fee. The shareholders ratify it.', ['The Institute of Cost Accountants, by a table', 'Invented a table of fees.', 'The company decides on the fee.'], ['The auditor of the accounts, as a colleague', 'Named a person without this power.', 'The board fixes it.'], ['The cost auditor alone, by the bill', 'Let one side fix the price.', 'The board approves the fee.']),
  scene('A new cost auditor is appointed on 4 November to fill a vacancy. What has the company to tell the Central Government, and how?', 'The appointment, in Form CRA-2 within 30 days', 'The filling of a vacancy is notified in Form CRA-2 within 30 days of the appointment.', ['The appointment, in Form ADT-1 within 15 days', 'Named the form for the auditor of the accounts.', 'For a cost auditor it is Form CRA-2.'], ['The new report, in Form CRA-3 within 30 days', 'Named the form of the report.', 'A new auditor has not reported yet.'], ['Nothing, as the first notice covers the year', 'Dropped the second notice.', 'Each new appointment is notified.']),
  scene('Until when does a cost auditor hold office if nobody removes the auditor and nobody resigns?', 'Until the report is given, or 180 days after the year end', 'The term ends when the report has been submitted, or at the end of 180 days from the close of the year.', ['Until the end of five general meetings', 'Used the term of the auditor of the accounts.', 'A cost auditor is appointed for each year.'], ['Until the members elect somebody else', 'Named the wrong body.', 'The board appoints the cost auditor.'], ['Until the last day of the financial year', 'Ended the office before the work.', 'The audit is finished after the year end.']),
  scene('The cost audit is due for the first time this year. The board says, “We shall look for a cost auditor when the year is over.” What is wrong?', 'The appointment is due within 180 days of the start', 'Rule 6 asks for the appointment within 180 days of the beginning of each financial year.', ['The appointment has to be made on 1 April', 'Made the rule stricter than it is.', 'There are 180 days for it.'], ['The appointment is made by the members in any case', 'Named the wrong body.', 'The board appoints the cost auditor.'], ['Nothing, as an audit looks back at the year', 'Overlooked the limit of time.', 'The rule wants an auditor in office during the year.']),
  scene('Cost statements for the audit are ready. Who signs them, and after which step?', 'A director authorised by the board, after its approval', 'The board approves the cost statements first. Then a director whom it has authorised signs for the board.', ['The cost auditor, before looking at them', 'Let the auditor sign the client’s papers.', 'The auditor signs the report.'], ['The auditor of the accounts, after the audit', 'Named a person who has no part in it.', 'The statements are the company’s own.'], ['A clerk of the plant, after the year has ended', 'Went too low.', 'The approval of the board comes first.']),
  scene('Two offers for the cost audit have come in. The audit committee recommends Firm P, and the board would like Firm Q. The company has the notice, the consent and the certificate of both. What does rule 14 of the audit rules make of the recommendation?', 'The basis on which the board makes the appointment', 'Where there is an audit committee, the board appoints the cost auditor on its recommendation. The committee recommends the fee as well.', ['A private opinion that the board need not even read', 'Dropped the recommendation.', 'The rule makes it a step of the appointment.'], ['A final appointment, as the committee has decided', 'Made the committee the last word.', 'The appointment itself is an act of the board.'], ['A proposal to the members, who then vote on the firm', 'Named the wrong body.', 'The members ratify the fee and do not appoint.']),
  scene('The managing director ends the work of the cost auditor by an e-mail: “We need you no longer.” No meeting was held. Has the office ended?', 'No, as a board resolution after a hearing is needed', 'Rule 6 allows a removal by a resolution of the board, after the cost auditor was heard, and with written reasons.', ['Yes, as the managing director acts for the company', 'Let one person act for the board.', 'The rule names a board resolution.'], ['Yes, if the fee is paid to the end of the year', 'Bought the way out.', 'The payment does not replace the steps.'], ['No, as only the Central Government can remove', 'Used the approval of section 140.', 'For the cost auditor the board removes.']),
  scene('A cost auditor has given the report for 2025-26. The company says, “You stay for 2026-27 without any further step.” What is missing?', 'A new appointment for the new financial year', 'The board appoints a cost auditor for each financial year, and Form CRA-2 is filed again.', ['Nothing, as the term lasts for five years', 'Used the term of the auditor of the accounts.', 'The cost auditor is appointed year by year.'], ['A vote of the members on the person', 'Named the wrong body.', 'The board appoints.'], ['A break of one year between two terms', 'Invented a break.', 'The same person can be appointed again.']),
  scene('The board appointed the cost auditor on 10 May, for a year that began on 1 April. The company filed Form CRA-2 on 25 June. What is right?', 'It was late, as 30 days from the meeting were allowed', 'The notice is due within 30 days of the board meeting or within 180 days of the start of the year, whichever is earlier. Here this was 9 June.', ['It was in time, as 180 days from 1 April were allowed', 'Took the later of the two dates.', 'The earlier one counts.'], ['It was in time, as 60 days from the meeting were allowed', 'Took a time that the rule does not name.', 'The rule gives 30 days.'], ['It was not needed, as the board had resolved on it', 'Left out the notice.', 'The Central Government has to be told.']),
  scene('A cost auditor was removed, and another was appointed. The company files Form CRA-2 for the new one. What has to be enclosed under rule 6?', 'The board resolution on this change', 'The proviso in rule 6(3) asks for the board resolution with the form if another cost auditor is appointed after a removal.', ['A letter in which the old one agrees', 'Asked for a consent.', 'The old auditor is heard, but need not agree.'], ['The cost audit report of the last year', 'Named another paper.', 'The report is filed in Form CRA-4.'], ['A certificate of the auditor of the accounts', 'Gave a colleague a part.', 'This auditor has no part in the change.']),
];
const office = sceneTemplate({ id: 'U12.vacancy-fee-and-removal', conceptId: 'c5', difficulty: 'medium', scenes: OFFICE, conventions: [AS_IN_FORCE], hints: ['For the cost auditor the board is the main actor.'] });

const TF: Fact[] = [
  fact('Boards of directors appoint cost auditors.', 'General meetings of members appoint cost auditors.', 'Section 148(3) gives this task to the board.'),
  fact('A cost auditor is appointed anew for each financial year.', 'A cost auditor is appointed for one term of five years.', 'Rule 6 asks for an appointment in every financial year.'),
  fact('Fees of cost auditors are ratified by the shareholders.', 'Fees of cost auditors are fixed by the Registrar of Companies.', 'The board approves the fee, and the shareholders ratify it.'),
  fact('A cost auditor may resign from the office.', 'A cost auditor is forbidden to resign from the office.', 'Rule 6 leaves the right to resign untouched.'),
  fact('Cost audit reports go to the board of directors.', 'Cost audit reports go to each member by post.', 'Section 148(5) names the board as the receiver.'),
  fact('A company files the cost audit report with the Central Government.', 'A company keeps the cost audit report secret from the Central Government.', 'It is filed in Form CRA-4, with explanations on each qualification.'),
  fact('Removal of a cost auditor needs a hearing first.', 'Removal of a cost auditor needs no reason and no hearing.', 'Rule 6 asks for a hearing and for written reasons.'),
];
const tf = tfTemplate({ id: 'U12.tf-office-and-report', conceptId: 'c5', difficulty: 'easy', facts: TF, hints: ['Compare the cost auditor with the auditor of the accounts.'] });

// ---------------------------------------------------------------- c6

const form = classifyTemplate({
  id: 'U12.which-form',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    one: { label: 'CRA-1', means: 'CRA-1 shows how cost records are kept.' },
    two: { label: 'CRA-2', means: 'CRA-2 tells the Central Government who the cost auditor is.' },
    three: { label: 'CRA-3', means: 'CRA-3 is the report of the cost auditor to the board.' },
    four: { label: 'CRA-4', means: 'With CRA-4 the company files the report with the Central Government.' },
  },
  ask: 'Which form of the cost records rules belongs here?',
  hints: ['Records, appointment, report, filing: that is the order of the numbers.'],
  items: [
    item('A company sets up its cost records and looks for the heads under which to keep them.', 'one', 'three', 'The way of keeping the records is laid down in CRA-1.'),
    item('The cost office wants to know how the rules treat overheads in the records.', 'one', 'two', 'CRA-1 deals with material, labour, overheads and other heads of cost.'),
    item('The board has just appointed a cost auditor, and the Central Government has to be told.', 'two', 'four', 'The notice of appointment is given in CRA-2.'),
    item('A cost auditor has died, and the successor has to be notified.', 'two', 'four', 'The filling of a vacancy is notified in CRA-2 as well.'),
    item('The cost auditor writes down the opinion on the cost records for the board.', 'three', 'four', 'The report with its annexure follows CRA-3.'),
    item('The cost auditor wants to add a reservation and a suggestion for the board.', 'three', 'four', 'Reservations, qualifications and suggestions have their place in CRA-3.'),
    item('The company sends the report with its own explanations to the Central Government.', 'four', 'three', 'The filing is made in CRA-4.'),
    item('The cost audit report has to be put into the electronic language for business reports and filed.', 'four', 'two', 'CRA-4 is filed in the XBRL format.'),
  ],
});

type Step = 'report' | 'file' | 'vacancy' | 'new';
const lastDay = computedTextTemplate({
  id: 'U12.last-day-of-the-step',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const step: Step = rng.pick(['report', 'file', 'file', 'vacancy', 'new']);
    const y = rng.pick([2025, 2026] as const);
    const from = step === 'report' ? day(y, 3, 31) : step === 'file' ? day(y, rng.pick([7, 8, 9]), rng.pick([4, 9, 14, 21, 25])) : day(y, rng.pick([5, 6, 8, 10]), rng.pick([3, 8, 12, 19, 26]));
    const days = { report: STEP.report, file: STEP.file, vacancy: STEP.vacancy, new: STEP.notice }[step];
    const name = `${rng.pick(CLIENTS)} Ltd.`;
    const text = {
      report: `The financial year of ${name} ended on ${say(from)}. Until which day does the cost auditor have to give the report to the board?`,
      file: `The board of ${name} received the cost audit report on ${say(from)}. The date of the annual general meeting was not extended. Until which day does the company have to file the report with the Central Government?`,
      vacancy: `The cost auditor of ${name} resigned on ${say(from)}. Until which day does the board have to fill the vacancy?`,
      new: `The board of ${name} filled a vacancy in the office of the cost auditor on ${say(from)}. Until which day does it have to notify the Central Government in Form CRA-2?`,
    }[step];
    const why = {
      report: 'The report is due within 180 days of the close of the financial year.',
      file: 'The company files the report in Form CRA-4 within 30 days of receiving it.',
      vacancy: 'The board fills a casual vacancy within 30 days.',
      new: 'The new appointment is notified within 30 days of it.',
    }[step];
    const right = say(plusDays(from, days));
    const e = (n: number, w: string, key?: true) => err(say(plusDays(from, n)), `Took ${n} days.`, w, key);
    return {
      text,
      conventions: [YEAR, DAY_ONE, AS_IN_FORCE],
      hints: ['Which step is it: report, filing or vacancy?', 'From which day does the time run?'],
      working: [{ title: 'The rule', text: why }, { title: 'The date', text: `${say(from)} + ${days} days = ${right}` }],
      explanation: `${why} The last day is ${right}.`,
      correct: right,
      errors: step === 'report'
        ? [e(210, 'This adds the 30 days that the company has for the filing.', true), e(150, 'The report is due in 180 days.'), e(90, 'The report is due in 180 days.')]
        : [e(60, 'The rule gives 30 days for this step.', true), e(15, '15 days belong to the notice in Form ADT-1.'), e(180, '180 days are the time for the appointment and for the report.')],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const from = dateIn(t, /on (\d+ \w+ \d{4})\./);
    return say(plusDays(from, /financial year of/.test(t) ? STEP.report : 30));
  },
});

const ORDER = ['Both steps were taken in time', 'Only the report of the auditor came too late', 'Only the filing by the company came too late', 'Both steps were taken too late'] as const;
const kept = computedTextTemplate({
  id: 'U12.were-the-dates-kept',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [ok1, ok2] = [rng.bool(), rng.bool()];
    const y = rng.pick([2025, 2026] as const);
    const end = day(y, 3, 31);
    const due = plusDays(end, STEP.report);
    const given = plusDays(due, ok1 ? -rng.pick([0, 3, 12, 25, 41]) : rng.pick([2, 5, 9, 14]));
    const n = ok2 ? rng.pick([18, 24, 28, 30]) : rng.pick([32, 35, 41, 47]);
    const filed = plusDays(given, n);
    const at = (ok1 ? 0 : 1) + (ok2 ? 0 : 2);
    const first = `The report was due by ${say(due)}, 180 days after the year end, and came on ${say(given)}.`;
    const second = `The filing came ${n} days after the report, and 30 are allowed.`;
    const slip = (i: number, key?: true) => {
      const [bad1, bad2] = [(i & 1) !== (at & 1), (i & 2) !== (at & 2)];
      return err(ORDER[i as 0], bad1 && bad2 ? 'Judged both steps wrongly.' : bad1 ? 'Judged the report wrongly.' : 'Judged the filing wrongly.', bad1 && bad2 ? `${first} ${second}` : bad1 ? first : second, key);
    };
    return {
      text: `The financial year of ${rng.pick(CLIENTS)} Ltd. ended on ${say(end)}. The cost auditor gave the report to the board on ${say(given)}. The company filed it in Form CRA-4 on ${say(filed)}. The annual general meeting was not extended. Were the time limits kept?`,
      conventions: [DAY_ONE, AS_IN_FORCE],
      hints: ['The auditor has 180 days from the year end.', 'The company has 30 days from the receipt.'],
      working: [{ title: 'Report', text: `${say(end)} + 180 days = ${say(due)}, given on ${say(given)}` }, { title: 'Filing', text: `${say(given)} to ${say(filed)}: ${n} days, 30 allowed` }],
      explanation: `${first} ${second}`,
      correct: ORDER[at as 0],
      errors: [slip(at ^ 1, true), slip(at ^ 2), slip(at ^ 3)],
    };
  },
  check(q) {
    const [e = 0, g = 0, f = 0] = [...q.prompt.text.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((x) => Date.parse(`${x[0]} UTC`));
    return ORDER[((g > plusDays(e, STEP.report) ? 1 : 0) + ((f - g) / DAY_MS > STEP.file ? 2 : 0)) as 0];
  },
});

const REPORT: Fact[] = [
  fact('A cost audit report says whether proper cost records have been kept.', 'A cost audit report says whether the shares of the company are cheap.', 'The opinion on the records is the heart of the report.'),
  fact('A cost audit report says whether branches that were not visited sent proper returns.', 'A cost audit report says nothing at all about branches that were not visited.', 'Form CRA-3 asks whether adequate returns came from them.'),
  fact('A cost audit report tells whether the internal audit of cost records fits the size of the company.', 'A cost audit report appoints the internal auditor for the next year.', 'CRA-3 asks for an opinion on the internal audit of the cost records.'),
  fact('A cost audit report gives an opinion on the cost of production and sales, and on the margin.', 'A cost audit report gives an opinion on the pay of each worker.', 'CRA-3 speaks of a true and fair view of cost and margin of the products.'),
  fact('Boards consider the reservations in a cost audit report.', 'Boards may strike out the reservations in a cost audit report.', 'The board examines the report and cannot change it.'),
  fact('Companies explain each qualification when they file the cost audit report.', 'Companies hide each qualification when they file the cost audit report.', 'Section 148(6) asks for full information and explanation.'),
  fact('The Central Government may ask for more information after a cost audit report.', 'The Central Government may ask for nothing more after a cost audit report.', 'Section 148(7) gives this power.'),
  fact('A company with an extended date for its general meeting may file Form CRA-4 later.', 'A company with an extended date for its general meeting need not file Form CRA-4.', 'The time is extended with that for the financial statements, and the duty remains.'),
];
const inReport = statementsTemplate({ id: 'U12.statements-on-the-report', conceptId: 'c6', difficulty: 'complex', about: 'the cost audit report and its filing', facts: REPORT, hints: ['Who writes, who explains, and who may ask for more?'] });

// ---------------------------------------------------------------- c7

const RIGHTS: Scene[] = [
  scene('The works manager tells the cost auditor, “Our production records are secret, even for you.” What is right?', 'The cost auditor has the rights of a company auditor', 'Section 148(5) gives the cost auditor the rights and duties of auditors as far as they fit, and the company has to give all assistance.', ['The manager is right, as the records are not accounts', 'Limited the right to the accounts.', 'The cost records are the very object of this audit.'], ['The cost auditor needs a letter of the Registrar', 'Added a step.', 'The right comes from the Act.'], ['The cost auditor may see them after the filing only', 'Turned the order round.', 'The records are examined before the report.']),
  scene('While examining material costs, the cost auditor finds that the stores head has stolen goods worth ₹ 1.8 crore. What follows, as in December 2026?', 'The duty to report frauds of ₹ 1 crore or more applies', 'Section 143(14) extends the duty to report frauds to the cost auditor. At this amount the Central Government is told as well.', ['Nothing, as only the auditor of the accounts reports frauds', 'Limited the duty to one auditor.', 'It covers cost auditor and secretarial auditor as well.'], ['The matter is kept for the next cost audit report', 'Waited far too long.', 'The first report is due within two days.'], ['The cost auditor tells the newspapers of the theft', 'Broke the duty of secrecy.', 'The law names the persons who are told.']),
  scene('A company that needs a cost audit appoints no cost auditor for two years. Who can be punished, and under which rule?', 'Company and officers in default, as under section 147(1)', 'Section 148(8) sends the company and the officers in default to the punishment of section 147(1).', ['Nobody, as the duty is only good advice', 'Took a duty for advice.', 'Section 148(8) provides a punishment.'], ['The members, as they failed to appoint one', 'Named the wrong body.', 'The board appoints the cost auditor.'], ['The auditor of the accounts, as under section 144', 'Punished an outsider to the duty.', 'It is the company that has to appoint.']),
  scene('The cost auditor and the auditor of the accounts value the same stock by different figures. What should happen first?', 'They clear up the reasons with the company', 'Both work from the same records. A difference points to an error, or to a different purpose that can be explained.', ['The cost auditor takes over the other figure', 'Gave up an independent judgement.', 'The opinion of the cost auditor rests on the work of the cost auditor.'], ['The company chooses the figure with more profit', 'Let the profit decide.', 'The right figure is the one that the records support.'], ['Both audits are stopped by the Registrar', 'Invented an act of the Registrar.', 'The auditors and the company can explain it.']),
  scene('A cost auditor signs a report that is known to be false, to help the company to get a higher price from the State. Which punishment is possible under section 148(8) with section 147?', 'Prison up to one year and a fine, for a wilful breach', 'The cost auditor in default is punished as under section 147(2) to (4). A wilful breach to deceive can bring prison and a fine.', ['None, as section 147 names company auditors only', 'Overlooked section 148(8).', 'It applies section 147 to the cost auditor.'], ['Only a warning by the board, as it appointed the auditor', 'Left the punishment to the client.', 'The law provides the punishment.'], ['Only the loss of the fee for the next year', 'Named a far too small consequence.', 'A wilful breach is an offence.']),
  scene('The board does not like a qualification in the cost audit report and asks for its removal before the filing. What should the cost auditor do?', 'Keep it, and leave the explanation to the board', 'The opinion belongs to the cost auditor. The company explains each qualification when it files the report.', ['Remove it, as the board is the receiver', 'Let the receiver write the report.', 'The board examines the report and cannot change it.'], ['Remove it, and tell the State by telephone', 'Hid it from the paper that counts.', 'The report itself has to carry it.'], ['Send two reports, one with and one without it', 'Gave two opinions at once.', 'There is one report with one opinion.']),
  scene('The Central Government reads a cost audit report and finds the explanation of one qualification too thin. What can it do under section 148(7)?', 'Ask the company for further information', 'It may call for more information or explanation, and the company supplies it within the time that is set.', ['Ask the members to vote on the qualification', 'Named the wrong body and the wrong act.', 'The company gives the explanation.'], ['Appoint new directors for the company at once', 'Invented a power of this section.', 'The section speaks of information.'], ['Change the report and send it back signed', 'Let the State rewrite the opinion.', 'The report remains the auditor’s own.']),
  scene('A cost auditor finds that overheads of an idle plant were loaded on the one product whose price the State controls. The cost office says, “The total is right, so leave it.” What should the cost auditor do?', 'Ask for a correction, or qualify the report', 'A right total does not help if the cost of the single product is wrong. This cost is what the audit is about.', ['Leave it, as the total of all costs is right', 'Used the measure of the yearly accounts.', 'The cost of each product counts here.'], ['Correct the records alone and tell nobody', 'Took over the work of the company.', 'The company keeps the records, and the auditor reports.'], ['Give up the audit and return all the papers', 'Ran away from the problem.', 'The report is the place for it.']),
  scene('The cost auditor wants to see production records in a plant in another state. The company answers, “Your rights end at the registered office.” What is right?', 'The right covers the records in every plant', 'Section 148(5) gives the cost auditor the rights of a company auditor, and these cover books at any place.', ['The company is right, as cost records are local', 'Tied the right to one place.', 'The place plays no part.'], ['The plant manager decides on each visit', 'Gave the audited a veto.', 'The right comes from the Act.'], ['The cost auditor may see copies only', 'Weakened the right.', 'The records themselves are open.']),
  scene('The board received the cost audit report on 10 September. The company filed Form CRA-4 on 30 October. What is right?', 'It was late, as 30 days were allowed', 'Section 148(6) gives 30 days from the receipt of the report, so until 10 October.', ['It was in time, as 60 days were allowed', 'Took a longer time than the Act gives.', 'The Act names 30 days.'], ['It was in time, as 180 days were allowed', 'Took the time for the report itself.', 'After the receipt it is 30 days.'], ['It was late, as 15 days were allowed', 'Reached the right end by a wrong road.', 'The Act names 30 days.']),
  scene('A cost auditor posts the finished report straight to the Central Government, “to save time”, and sends nothing to the company. What is wrong?', 'The report goes to the board, and the company files it', 'The cost auditor submits the report to the board. The company then furnishes it with its explanations.', ['The report goes to the members, who vote on it', 'Named the wrong receiver.', 'The members do not vote on it.'], ['The report goes to the Registrar of Companies only', 'Changed the authority.', 'The board gets it first.'], ['Nothing, as the Government gets it in the end', 'Left out the step in which the company explains.', 'The board considers the report first.']),
  scene('While examining labour cost, the cost auditor sees that a director’s pay may be above the limit of the Act. This has no effect on the cost of any product. What is the best step?', 'Tell the company, as it lies outside the cost audit', 'The matter belongs to the audit of the accounts. The cost auditor points it out, and gives no opinion on it.', ['Give an opinion on the director’s pay in Form CRA-3', 'Widened the cost audit.', 'Form CRA-3 deals with cost records and cost statements.'], ['Say nothing to anybody, as it is not cost', 'Kept a useful finding quiet.', 'The company should hear of it.'], ['Order the director to pay the money back', 'Took over a power of others.', 'An auditor gives no orders.']),
];
const rights = sceneTemplate({ id: 'U12.rights-and-duties-at-work', conceptId: 'c7', difficulty: 'medium', scenes: RIGHTS, hints: ['Section 148 carries many rules on company auditors over to the cost auditor.'] });

const ST: Fact[] = [
  fact('A cost auditor has to follow the cost auditing standards.', 'A cost auditor is free to ignore the cost auditing standards.', 'Section 148(3) makes them binding.'),
  fact('A cost auditor who learns of a large fraud by an employee has to report it.', 'A cost auditor who learns of a large fraud by an employee has to keep it secret.', 'Section 143(14) extends the duty of section 143(12).'),
  fact('Companies have to assist the cost auditor with all facilities.', 'Companies may refuse any help to the cost auditor.', 'Section 148(5) names this duty of the company.'),
  fact('A cost audit does not make the audit of the accounts superfluous.', 'A cost audit makes the audit of the accounts superfluous.', 'Section 148(4) says that it is an addition.'),
  fact('The auditor of the accounts cannot be the cost auditor of the same company.', 'The auditor of the accounts is always the cost auditor of the same company.', 'Section 148(3) keeps the two offices apart.'),
  fact('A cost auditor is appointed by the board, and an auditor of the accounts by the members as a rule.', 'A cost auditor and an auditor of the accounts are both appointed by the Central Government as a rule.', 'This is one of the main differences between the two.'),
  fact('A company freed from the cost audit because of its exports still has to keep cost records.', 'A company freed from the cost audit because of its exports may stop its cost records.', 'Rule 4(3) frees them from the audit only.'),
  fact('An officer in default under section 148 can be fined.', 'An officer in default under section 148 cannot be punished in any way.', 'Section 148(8) refers to section 147(1).'),
];
const stated = statementsTemplate({ id: 'U12.statements-on-the-cost-auditor', conceptId: 'c7', difficulty: 'complex', about: 'cost auditors under the law in force in December 2026', facts: ST, hints: ['Add up what you know of company auditors, and look for the exceptions.'] });

export const stepTemplates = asTwoMarks(who, notice, office, tf, form, lastDay, kept, inReport, rights, stated);
