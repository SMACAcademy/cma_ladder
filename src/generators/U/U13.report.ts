/** U13 templates, second half: the report in Form MR-3 (c5), what follows it (c6), and the added rules for listed companies (c7). */
import { RUPEES } from '../C/costing.shared';
import {
  asTwoMarks, classifyTemplate, computedTextTemplate, day, err, fact, factTemplate, figureTemplate, item, LAKH, plusDays, plusMonths, rupees, say, scene, sceneTemplate, statementsTemplate, tfTemplate,
  AS_IN_FORCE, CLIENTS, DAY_ONE, type Fact, type Scene,
} from './U08.shared';
import { dateIn } from './U09.enter';

/** Section 204(4) after 21 December 2020, and the days of regulation 24A. */
export const SECFINE = 2 * LAKH;
export const LISTED = { compliance: 60, vacancyMonths: 3 } as const;

// ---------------------------------------------------------------- c5

const MR: Fact[] = [
  fact('Form MR-3 reports on the composition of the board and its changes.', 'Form MR-3 reports on the value of each machine.', 'The report says whether the board is duly made up.'),
  fact('Form MR-3 says whether the board meetings were called with proper notice.', 'Form MR-3 says whether the board meetings were held in a fine hall.', 'Notice, agenda and notes on the agenda are named in the form.'),
  fact('Form MR-3 names important events of the year, such as a merger or an issue of shares.', 'Form MR-3 names important events of the family of each director.', 'Events with a major bearing on the affairs of the company are listed.'),
  fact('Form MR-3 covers the secretarial standards of the Institute of Company Secretaries of India.', 'Form MR-3 covers the standards on cost auditing.', 'Compliance with the secretarial standards is examined as well.'),
  fact('Form MR-3 says whether the company has systems to watch over compliance.', 'Form MR-3 says whether the company has the best products on the market.', 'The systems have to fit the size and the operations of the company.'),
  fact('Form MR-3 carries the remarks of the secretarial auditor on breaches of law.', 'Form MR-3 carries praise only, and breaches are told by word of mouth.', 'Each non-compliance is reported in its place in the form.'),
];
const trueReport = factTemplate({ id: 'U13.true-of-form-mr-3', conceptId: 'c5', difficulty: 'easy', about: 'the secretarial audit report in Form MR-3', facts: MR, hints: ['The form looks at rules, boards and events.'] });

const WRITE: Scene[] = [
  scene('The minutes show that one director voted against a big loan. Nothing in them says why. The other papers of the board are in order. What does Form MR-3 look at here?', 'Whether views of dissenting members are recorded', 'The form says whether decisions are carried by a majority and whether the views of those who disagreed are recorded in the minutes.', ['Whether the director who disagreed has resigned', 'Asked for a consequence that no rule knows.', 'A director may disagree and stay.'], ['Whether the loan will bring a profit', 'Judged the business decision.', 'The secretarial auditor looks at the way it was taken.'], ['Whether the vote was taken by a show of hands', 'Looked at the form of the vote only.', 'What matters is that dissent is recorded.']),
  scene('The company filed its annual return four months late and paid the extra fee. What does the secretarial auditor do?', 'Report the delay as an observation', 'The return was not filed in time. The extra fee does not undo the breach.', ['Leave it out, as the extra fee was paid', 'Took a fee for a cure.', 'The report tells what happened during the year.'], ['File the return once more in the name of the auditor', 'Took over the work of the company.', 'The auditor examines and reports.'], ['Refuse any report until the next year', 'Went too far.', 'One delay is reported and does not stop the report.']),
  scene('An unlisted public company with no listed securities asks why the draft of Form MR-3 names regulations of SEBI at all. What is the best answer?', 'The form covers many laws, and those that do not apply are marked so', 'The form is one for all companies. The auditor reports on the laws that apply.', ['The company has to list its shares in order to use the form', 'Turned the form into a duty to list.', 'Unlisted companies use the same form.'], ['The auditor may strike out the Companies Act as well', 'Went too far.', 'The Companies Act applies to every company.'], ['The form is wrong and must not be used here', 'Rejected the form laid down by the rules.', 'Rule 9 names Form MR-3 for all of them.']),
  scene('During the year the company bought back shares and merged with a sister company. All steps were lawful. Do these events belong in the report?', 'Yes, as events with a major bearing on the company', 'The form asks for details of such events, even if every step was lawful.', ['No, as only breaches of law are reported', 'Limited the report to faults.', 'The form has a place for major events.'], ['No, as they belong in the cost audit report', 'Named the wrong report.', 'A cost audit deals with cost records.'], ['Yes, but only if a member has asked for them', 'Added a condition.', 'The form asks for them in any case.']),
  scene('A maker of explosives is subject to a special law on its trade. Does the secretarial auditor deal with it?', 'Yes, as a law that applies specifically to the company', 'The form has a place for other laws that apply specifically to the company.', ['No, as the form names company and securities laws only', 'Stopped reading too early.', 'Further laws are to be named.'], ['No, as only the police deal with explosives', 'Mixed up enforcement and audit.', 'The auditor reports on compliance.'], ['Yes, and the auditor also grants the licence', 'Gave the auditor the power of an authority.', 'The auditor grants nothing.']),
  scene('The management gives the secretarial auditor a letter: “We have followed all laws.” No register is shown. What should the auditor do?', 'Ask for the registers, and report if they are refused', 'A letter of the management is no substitute for the records. Section 204(2) obliges the company to give all assistance.', ['Accept the letter, as the management signed it', 'Took a claim for a proof.', 'The records have to be examined.'], ['Write the registers together with the company', 'Gave up the independence.', 'The auditor does not keep the records of the client.'], ['Give a clean report with a copy of the letter', 'Hid the lack of evidence.', 'A clean report needs evidence.']),
  scene('Board papers for a meeting were sent out one day before it, without a word on the short time. What does Form MR-3 say on such a point?', 'Whether notice and papers were sent in good time', 'Form MR-3 speaks of adequate notice, and of agenda and detailed notes sent at least seven days in advance.', ['Whether the papers were printed on both sides', 'Looked at a matter without weight.', 'Time for reading is what matters.'], ['Whether the chair has read all of the papers', 'Asked for something nobody can test.', 'The form looks at notice and system.'], ['Whether the auditor of accounts got a copy', 'Named a person who is no director.', 'The notice goes to the directors.']),
  scene('The secretarial auditor finds an error in the calculation of depreciation. What is the right place for it?', 'The audit of the accounts, whose auditor should hear of it', 'Depreciation is a matter of the accounts. The secretarial auditor may point it out, but the opinion on it is given under section 143.', ['The secretarial audit report, as the main point', 'Mixed up the two audits.', 'The secretarial audit looks at compliance with company law and similar laws.'], ['The minutes of the next board meeting only', 'Hid it in a paper of the company.', 'The auditor of the accounts has to deal with it.'], ['The report on compliance for the stock exchange', 'Named a report on SEBI rules.', 'It does not deal with entries in the books.']),
  scene('A company took a loan from abroad. A return that the rules on such loans ask for was filed five months late. Where does the secretarial auditor report this?', 'Under the law on foreign exchange, as a remark', 'Form MR-3 names the law on foreign exchange, for loans and investments from abroad and for investments in other countries.', ['Nowhere, as banks watch over foreign loans', 'Left it to others.', 'The form names this law.'], ['Under the secretarial standards, as a remark', 'Took the wrong set of rules.', 'These standards deal with meetings.'], ['In the notes to the balance sheet, as a figure', 'Named a paper of the company.', 'The point is one of compliance.']),
  scene('The law asks a certain company to have a woman director. The post has been empty for nine months, longer than the law allows. What does the secretarial audit report say?', 'That the board was not made up as the law asks', 'Form MR-3 reports whether the board is duly constituted. A post that stayed empty too long is a remark.', ['Nothing, as the choice of directors is free', 'Overlooked the rule on the board.', 'Its composition is one of the points of the form.'], ['That the decisions of the board were unwise', 'Judged the decisions.', 'The report looks at the composition.'], ['That the auditor will name a woman director', 'Took over the work of the company.', 'The auditor reports only.']),
  scene('A company with 40 licences leaves all dates of renewal to one clerk with a pocket diary. All of this year’s dates were kept. Does the secretarial auditor deal with this?', 'Yes, as the systems have to fit the size of the company', 'The form says whether there are adequate systems and processes, in keeping with the size and operations of the company, to watch over compliance.', ['No, as no date was missed this year', 'Looked at the result only.', 'The systems are a point of their own.'], ['No, as diaries are not named in the law', 'Looked for a word in the law.', 'The form asks about systems in general.'], ['Yes, and the auditor now keeps the diary', 'Took over the work of the company.', 'The auditor examines the system.']),
  scene('The minutes of a board meeting were entered in the minute book 70 days after the meeting. The law and the secretarial standard allow 30 days. What is this for the secretarial auditor?', 'A breach, to be named as an observation', 'Minutes are a matter of company law and of the secretarial standard on board meetings. Both are covered by Form MR-3.', ['A matter of style, to be left out', 'Took a time limit for style.', 'The 30 days are a rule.'], ['A matter for the auditor of the accounts', 'Named the wrong auditor.', 'Minutes are a main object of the secretarial audit.'], ['A reason to declare the meeting void', 'Went too far.', 'The auditor reports the delay.']),
];
const write = sceneTemplate({ id: 'U13.what-goes-into-the-report', conceptId: 'c5', difficulty: 'medium', scenes: WRITE, hints: ['The report is about compliance: laws, board, systems, major events.'] });

const RS: Fact[] = [
  fact('Form MR-3 covers rules on investment from abroad, where they apply.', 'Form MR-3 leaves out all rules on investment from abroad.', 'The law on foreign exchange is one of the laws named in the form.'),
  fact('A clean secretarial audit report does not promise that a company will earn profits.', 'A clean secretarial audit report promises that a company will earn profits.', 'It speaks of compliance during the year.'),
  fact('The secretarial auditor reports breaches that were cured before the year end as well.', 'The secretarial auditor may report only breaches that still go on at the year end.', 'The report covers the whole period under audit.'),
  fact('The duty of compliance stays with the management in spite of a secretarial audit.', 'The duty of compliance passes to the secretarial auditor with the appointment.', 'The auditor gives an opinion on it.'),
  fact('Unlisted companies that need a secretarial audit use Form MR-3 as well.', 'Unlisted companies that need a secretarial audit may write a free letter.', 'Rule 9 lays down one form.'),
  fact('Form MR-3 may have an annexure with details of the findings.', 'Form MR-3 must never have an annexure with details of the findings.', 'The form itself mentions such an annexure.'),
  fact('A secretarial auditor may ask for the minutes of the board.', 'A secretarial auditor may ask for the minutes of general meetings only.', 'Section 204(2) covers the secretarial and related records.'),
];
const statedReport = statementsTemplate({ id: 'U13.statements-on-the-report', conceptId: 'c5', difficulty: 'complex', about: 'the secretarial audit report', facts: RS, hints: ['An opinion on compliance: no more and no less.'] });

// ---------------------------------------------------------------- c6

const AFTER: Scene[] = [
  scene('The secretarial audit report contains two remarks. What does the board have to do under section 204(3)?', 'Explain both of them in full in its report', 'The report of the board explains in full every qualification, observation or other remark.', ['Explain the one that it finds more serious', 'Made a choice that the Act does not allow.', 'Every remark has to be explained.'], ['Have both of them taken out before printing', 'Interfered with the opinion.', 'The report belongs to the secretarial auditor.'], ['Send both of them to the police for inquiry', 'Went far beyond the section.', 'The board gives an explanation to the members.']),
  scene('Where can a member read the secretarial audit report of a company that needs one?', 'As an annexure to the report of the board', 'Section 204(1) asks the company to annex it to the board’s report.', ['As a poster at the registered office', 'Invented a way of publication.', 'It is annexed to the board’s report.'], ['As a note in the balance sheet', 'Put it into the accounts.', 'It is a paper of its own.'], ['Nowhere, as it is secret', 'Hid it from the members.', 'The members receive it with the board’s report.']),
  scene('While reading minutes, the secretarial auditor has reason to believe that the sales head has cheated the company of ₹ 2 crore. What follows, as in December 2026?', 'The same duty to report as for the auditor of accounts', 'Section 143(14) applies the rule on frauds to the company secretary in practice who makes the secretarial audit. At this amount the Central Government is told as well.', ['No duty, as frauds are for the auditor of accounts', 'Limited the duty to one auditor.', 'Three kinds of auditors have it.'], ['A duty to wait for the end of the police inquiry', 'Added a condition.', 'The first report is due within two days.'], ['A duty to tell the stock exchange, and nobody else', 'Named the wrong receiver.', 'The report goes to the committee or board, and to the Central Government.']),
  scene('A company that needs a secretarial audit prints its board’s report without the secretarial audit report, as “the auditor was slow”. What is the position?', 'Section 204 is broken, and penalties are possible', 'The company has to annex the report. The company, officers in default and a company secretary in practice who is in default are liable to a penalty.', ['All is well, as the delay came from outside', 'Accepted an excuse.', 'The duty rests on the company.'], ['All is well, if the report is given next year', 'Moved the duty to another year.', 'Each year needs its own report.'], ['The audit of the accounts becomes void', 'Mixed up two audits.', 'The audit of the accounts stands by itself.']),
  scene('The chair wants the secretarial auditor to “soften” a remark on insider trading before the report is printed. What is right?', 'The remark stays, and the board may explain its view', 'The opinion belongs to the auditor. The law gives the board the place for its explanation in its own report.', ['The remark goes, as the company pays the fee', 'Sold the opinion.', 'Who pays the fee does not decide on the opinion.'], ['The remark goes, and is told by telephone', 'Hid it from the members.', 'The report has to carry it.'], ['The remark stays, and the chair must resign', 'Went too far.', 'The section asks for an explanation.']),
  scene('The registers of a company were lost in a flood. The secretarial auditor could not examine them. What belongs in the report?', 'A remark that they could not be examined, and why', 'The reader has to know what the opinion rests on. The board then explains the matter in its report.', ['Nothing, as nobody is to blame for a flood', 'Confused blame with information.', 'The limit of the audit has to be told.'], ['A clean opinion, as they were surely in order', 'Guessed.', 'An opinion rests on evidence.'], ['A penalty of ₹ 2 lakh against the company', 'Took the auditor for an authority.', 'Penalties are not imposed by the auditor.']),
  scene('A bank reads a clean secretarial audit report and concludes that the balance sheet must be right. What is wrong with this?', 'The report is about compliance and not about figures', 'Whether the accounts are true and fair is answered in the report under section 143.', ['The report is about the past and not about today', 'Named a point that is true of both reports.', 'The main fault is the wrong object.'], ['Banks are not allowed to read such reports', 'Invented a ban.', 'The report is annexed to the board’s report.'], ['The report covers cost records and not the accounts', 'Mixed it up with the cost audit.', 'The secretarial audit covers compliance with laws.']),
  scene('The secretarial auditor asks for the register of directors’ interests. The company answers that it will be shown “after the audit”. Which rule helps the auditor?', 'Section 204(2), as the company has to assist', 'The company has to give all assistance and facilities for the audit of the secretarial and related records.', ['Section 148(6), as the company has to file', 'Named a rule on the cost audit report.', 'The duty to assist stands in section 204(2).'], ['Section 139(8), as the office is vacant', 'Named a rule on vacancies.', 'Nobody has left the office.'], ['No rule, as registers are private papers', 'Overlooked the duty to assist.', 'They are the very object of this audit.']),
  scene('The secretarial audit report names a late filing. The board’s report answers with one word: “Noted.” Is this enough under section 204(3)?', 'No, as the section asks for a full explanation', 'The board has to explain in full. The reader should learn why it happened and what has been done.', ['Yes, as the remark has been mentioned', 'Took a mention for an explanation.', 'The section says “explain in full”.'], ['Yes, as a late filing is a small matter', 'Sorted the remarks by weight.', 'Every remark is explained.'], ['No, as the auditor has to write the answer', 'Named the wrong writer.', 'The board explains in its own report.']),
  scene('A private company needs a secretarial audit because of bank loans of ₹ 130 crore. It says, “Only listed companies annex the report.” What is right?', 'It annexes the report too, as section 204 covers it', 'Section 204(1) binds listed companies and the other companies laid down by the rules in the same way.', ['It is right, as private companies have few members', 'Made an exception for private companies.', 'The section makes none.'], ['It sends the report to the bank in place of this', 'Changed the receiver.', 'The report is annexed to the board’s report.'], ['It annexes the report only if there are remarks', 'Added a condition.', 'A clean report is annexed as well.']),
  scene('The secretarial auditor has reason to believe that a clerk has cheated the company of ₹ 30 lakh. Who is told, as in December 2026?', 'The audit committee or the board, and not the Government', 'The rule on frauds covers the secretarial auditor. Below ₹ 1 crore the report stays inside the company and is disclosed in the board’s report.', ['The Central Government, as each fraud goes there', 'Overlooked the amount.', 'The Government is told from ₹ 1 crore on.'], ['Nobody, as ₹ 30 lakh are below the limit', 'Took the limit for a limit of the whole duty.', 'The report inside the company is still due.'], ['The members, by a letter to each of them', 'Named the wrong receiver.', 'They read of it in the board’s report.']),
  scene('A secretarial audit report contains no remark at all. What does the board still have to do with it?', 'Annex it to its report, without any explanation', 'Section 204(1) asks for the annexure in each case. There is nothing to explain.', ['Nothing, as a clean report can be put away', 'Tied the annexure to remarks.', 'The report is annexed in each case.'], ['Explain in full why there was no remark', 'Turned the duty round.', 'Remarks are explained, and there are none.'], ['Send it back for a second and closer look', 'Doubted a clean report without a reason.', 'A clean report is complete.']),
];
const after = sceneTemplate({ id: 'U13.after-the-report', conceptId: 'c6', difficulty: 'medium', scenes: AFTER, hints: ['The auditor gives the opinion, and the board explains.'] });

const penalty = figureTemplate({
  id: 'U13.sum-of-the-penalties',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const officers = rng.pick([1, 2, 3, 4]);
    const cs = rng.bool();
    const free = rng.pick([1, 2, 3]);
    const heads = 1 + officers + (cs ? 1 : 0);
    const sum = heads * SECFINE;
    const name = `${rng.pick(CLIENTS)} Ltd.`;
    const many = `${officers} ${officers === 1 ? 'officer' : 'officers'}`;
    return {
      text: `${name} breaks section 204. In default are the company itself${cs ? `, ${many} and the company secretary in practice` : ` and ${many}`}. ${free === 1 ? 'One more officer has' : `${free === 2 ? 'Two' : 'Three'} more officers have`} done nothing wrong${cs ? '' : ', nor has the company secretary in practice'}. How much are the penalties under section 204(4) in all?`,
      conventions: [`Section 204(4), as in December 2026: a penalty of ${rupees(SECFINE)} on the company and on each person in default.`],
      hints: ['Count the company as well.', 'Leave out those who are not in default.'],
      working: [{ title: 'In default', text: `the company, ${many}${cs ? ', the company secretary in practice' : ''}: ${heads}` }, { title: 'Penalties', text: `${heads} × ${rupees(SECFINE)} = ${rupees(sum)}` }],
      explanation: `${heads} penalties of ${rupees(SECFINE)} make ${rupees(sum)}.`,
      answer: sum,
      errors: [
        rng.bool() ? err((heads - 1) * SECFINE, 'Left out the company.', 'The company is liable as well.', true) : err((heads + free) * SECFINE, 'Counted those who did nothing wrong.', 'Only persons in default are liable.', true),
        err((heads - 1) * SECFINE, 'Left out the company.', 'The company is liable as well.'),
        err((heads + free) * SECFINE, 'Counted those who did nothing wrong.', 'Only persons in default are liable.'),
        err(heads * 5 * LAKH, 'Took ₹ 5,00,000 for each.', 'That is the penalty for silence on a fraud in a listed company.'),
        err(heads * LAKH, 'Took ₹ 1,00,000 for each.', `Section 204(4) names ${rupees(SECFINE)}.`),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    return SECFINE * (1 + Number(/itself(?:,| and) (\d) officer/.exec(t)?.[1]) + (/officers? and the company secretary/.test(t) ? 1 : 0));
  },
});

const TF: Fact[] = [
  fact('A company has to assist the company secretary who makes its secretarial audit.', 'A company may refuse its registers to the company secretary who makes its secretarial audit.', 'Section 204(2) asks for all assistance and facilities.'),
  fact('Boards explain the remarks of the secretarial auditor in their report.', 'Boards may keep silent on the remarks of the secretarial auditor.', 'Section 204(3) asks for a full explanation.'),
  fact('A breach of section 204 can cost the company a penalty.', 'A breach of section 204 has no consequence for the company.', 'Section 204(4) makes the company and persons in default liable.'),
  fact('Secretarial auditors have to report large frauds by employees.', 'Secretarial auditors have to keep large frauds by employees secret.', 'Section 143(14) extends the duty to them.'),
  fact('Members can read the secretarial audit report with the board’s report.', 'Members can read the secretarial audit report only with leave of the court.', 'It is annexed to the board’s report.'),
  fact('A secretarial audit is needed by some private companies too.', 'A secretarial audit is needed by listed companies only.', 'Large loans from banks bring the duty for every company.'),
  fact('A company secretary in practice who is in default can be penalised under section 204.', 'A company secretary in practice can never be penalised under section 204.', 'Section 204(4) names this person as well.'),
];
const tf = tfTemplate({ id: 'U13.tf-duties-around-the-audit', conceptId: 'c6', difficulty: 'easy', facts: TF, hints: ['Assist, annex, explain: three duties of the company.'] });

// ---------------------------------------------------------------- c7

const two = classifyTemplate({
  id: 'U13.audit-report-or-compliance-report',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    mr: { label: 'The secretarial audit report only', means: 'It covers all laws that apply, stands in Form MR-3 and is annexed to a yearly report for the members.' },
    comp: { label: 'The secretarial compliance report only', means: 'It covers the rules of SEBI and goes to the stock exchanges.' },
    both: { label: 'Both of these reports', means: 'Listed companies need both, signed by persons who meet the conditions of SEBI.' },
    none: { label: 'Neither of these reports', means: 'Other questions are answered in other reports.' },
  },
  ask: 'Which report of a company fits this description, as in December 2026?',
  hints: ['One is for the members, the other for the stock exchange.'],
  items: [
    item('It is given to the stock exchanges within 60 days of the end of the financial year.', 'comp', 'mr', 'This is the yearly compliance report of a listed company.'),
    item('It checks only compliance with regulations and circulars of SEBI.', 'comp', 'both', 'The compliance report is limited to the rules of SEBI.'),
    item('It is made in Form MR-3.', 'mr', 'comp', 'Form MR-3 is the form of the secretarial audit report.'),
    item('It is annexed to the report of the board under section 204.', 'mr', 'both', 'Section 204 speaks of the secretarial audit report.'),
    item('Large unlisted public companies need it as well.', 'mr', 'comp', 'The compliance report is a duty of listed companies.'),
    item('Every company with listed equity shares needs it for each financial year.', 'both', 'mr', 'A listed company needs the audit report and the compliance report.'),
    item('For a listed company, the person who signs it needs a valid peer review.', 'both', 'comp', 'Since 1 April 2025 this holds for the secretarial auditor and for the signature on the compliance report.'),
    item('It says whether the accounts show a true and fair view.', 'none', 'mr', 'This is said in the report of the auditor of the accounts.'),
    item('It says what a unit of each product has cost.', 'none', 'comp', 'This is a matter of cost records and cost audit.'),
  ],
});

const lastDay = computedTextTemplate({
  id: 'U13.last-day-in-a-listed-company',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const comp = rng.bool();
    const name = `${rng.pick(CLIENTS)} Ltd., a listed company,`;
    if (comp) {
      const end = day(rng.pick([2023, 2024, 2025, 2026] as const), 3, 31);
      const right = say(plusDays(end, LISTED.compliance));
      return {
        text: `The financial year of ${name} ended on ${say(end)}. Until which day does the company have to give its secretarial compliance report to the stock exchanges?`,
        conventions: [DAY_ONE, AS_IN_FORCE],
        hints: ['The regulations count days from the end of the year.'],
        working: [{ title: '60 days', text: `${say(end)} + 60 days = ${right}` }],
        explanation: `The report is due within 60 days of the end of the financial year, so by ${right}.`,
        correct: right,
        errors: [err(say(plusDays(end, 30)), 'Took 30 days.', 'The regulations give 60 days.', true), err(say(plusDays(end, 180)), 'Took 180 days.', '180 days are the time for the cost audit report.'), err(say(plusDays(end, 90)), 'Took 90 days.', 'The regulations give 60 days.')],
      };
    }
    const out = day(rng.pick([2025, 2026] as const), rng.pick([5, 7, 8, 10]), rng.pick([4, 9, 13, 18, 24]));
    const right = say(plusMonths(out, LISTED.vacancyMonths));
    return {
      text: `The secretarial auditor of ${name} resigned on ${say(out)}. Until which day does the board have to fill the vacancy?`,
      conventions: [DAY_ONE, AS_IN_FORCE],
      hints: ['The regulations of SEBI count months here.', 'The rule for the auditor of the accounts is shorter.'],
      working: [{ title: 'Three months', text: `${say(out)} + 3 months = ${right}` }],
      explanation: `The board fills the vacancy within three months, so by ${right}. The new auditor stays until the end of the next annual general meeting.`,
      correct: right,
      errors: [err(say(plusDays(out, 30)), 'Took 30 days.', '30 days hold for the auditor of the accounts and for the cost auditor.', true), err(say(plusDays(out, 60)), 'Took 60 days.', '60 days are the time for the compliance report.'), err(say(plusMonths(out, 6)), 'Took six months.', 'The regulations give three months.')],
    };
  },
  check(q) {
    const from = dateIn(q.prompt.text, /on (\d+ \w+ \d{4})\./);
    return say(/compliance report/.test(q.prompt.text) ? plusDays(from, LISTED.compliance) : plusMonths(from, LISTED.vacancyMonths));
  },
});

const LS: Fact[] = [
  fact('A listed company’s material unlisted subsidiary in India needs a secretarial audit too.', 'A listed company’s material unlisted subsidiary in India is left out of secretarial audit.', 'Regulation 24A covers such subsidiaries.'),
  fact('Members of a listed company approve the appointment of its secretarial auditor.', 'Members of a listed company have no part in choosing its secretarial auditor.', 'The approval is given at the annual general meeting on the recommendation of the board.'),
  fact('A firm can be secretarial auditor of a listed company for two terms of five years.', 'A firm can be secretarial auditor of a listed company for one term of three years.', 'An individual has one term of five years, a firm two.'),
  fact('A secretarial auditor of a listed company needs a valid certificate of peer review.', 'A secretarial auditor of a listed company needs a licence of the Reserve Bank.', 'The Institute of Company Secretaries of India issues the certificate.'),
  fact('A secretarial auditor of a listed company cannot be its internal auditor.', 'A secretarial auditor of a listed company may also be its internal auditor.', 'Internal audit is on SEBI’s list of excluded services.'),
  fact('A break of five years follows the longest service in a listed company.', 'A break of one year follows the longest service in a listed company.', 'The rule is like the one for auditors of the accounts.'),
  fact('Service before 31 March 2025 does not count towards the limit of terms.', 'Service before 31 March 2025 uses up the limit of terms.', 'The regulations begin the count afresh.'),
  fact('Other services of a secretarial auditor to a listed company need the approval of the board.', 'Other services of a secretarial auditor to a listed company need no approval.', 'Permitted services are approved by the board, and excluded ones cannot be.'),
];
const listed = statementsTemplate({ id: 'U13.statements-on-listed-companies', conceptId: 'c7', difficulty: 'complex', about: 'secretarial audit in listed companies, as in December 2026', facts: LS, hints: ['Compare with the rules for the auditor of the accounts.'] });

const CASES: Scene[] = [
  scene('A listed company owns 100% of an unlisted Indian company, which is a material subsidiary under the SEBI regulations. The subsidiary has a small capital, a small turnover and no loans. Does it need a secretarial audit?', 'Yes, because of the regulations of SEBI', 'Under section 204 alone no limit is reached. Regulation 24A adds the material unlisted subsidiaries of listed companies.', ['No, as the limits of section 204 are not reached', 'Stopped at the Act.', 'The SEBI regulations go further.'], ['No, as the audit of the parent covers it', 'Let one audit stand for two companies.', 'The subsidiary has a secretarial audit of its own.'], ['Yes, because every private company needs one', 'Reached the right end by a wrong road.', 'The ground is the tie to a listed company.']),
  scene('The board of a listed company appoints a secretarial auditor for five years by its own resolution in June 2026 and wants to “inform the members some day”. What is missing?', 'The approval of the members at the annual general meeting', 'Since 1 April 2025 the shareholders approve the appointment on the recommendation of the board.', ['Nothing, as the board appoints in every company', 'Used the rule for unlisted companies.', 'For listed companies the SEBI regulations ask for more.'], ['The approval of the Central Government', 'Named an authority with no part in this.', 'The members approve.'], ['The consent of the auditor of the accounts', 'Gave a colleague a veto.', 'No such consent is needed.']),
  scene('A listed company wants to end the term of its secretarial auditor two years early. What do the SEBI regulations ask for?', 'Approval by the shareholders at the annual general meeting', 'The regulations keep the right to remove the secretarial auditor, with the approval of the shareholders.', ['A resolution of the board, after a hearing', 'Used the rule for the cost auditor.', 'Here the shareholders approve.'], ['An order of the stock exchange, after a hearing', 'Gave the exchange a power it does not have.', 'The company decides on it.'], ['A waiting time, as removal is not possible at all', 'Took the term for a guarantee.', 'Removal remains possible.']),
  scene('The compliance report of a listed company for 2025-26 was signed by an employee of its secretarial department. Is that enough?', 'No, it needs the secretarial auditor or a peer-reviewed secretary', 'Since 1 April 2025 only the secretarial auditor, or a peer-reviewed company secretary who meets the same conditions, may sign it.', ['Yes, as an employee knows the company best', 'Set knowledge above independence.', 'The signature comes from outside the company.'], ['Yes, as the report goes to the stock exchange only', 'Thought that the exchange asks for less.', 'The regulations name who may sign.'], ['No, it needs the auditor of the accounts', 'Named another profession.', 'The report is a matter for company secretaries.']),
  scene('Firm S has served a listed company as secretarial auditor for its two full terms of five years. Firm T shares one partner with Firm S. Can Firm T follow at once?', 'No, as the two firms have a partner in common', 'A firm with a common partner is barred for five years after the term of the outgoing firm.', ['Yes, as Firm T has a name of its own', 'Looked at the name.', 'The common partner ties the two firms.'], ['Yes, if another partner of Firm T signs', 'Looked at the signature.', 'The bar covers the whole firm.'], ['No, as two firms may never follow each other', 'Reached the right end by a wrong road.', 'An independent firm could follow at once.']),
  scene('A vacancy was filled by the board of a listed company in August 2026. How long does the new secretarial auditor stay on this ground?', 'Until the end of the next annual general meeting', 'The person who fills a casual vacancy holds office until the conclusion of the next annual general meeting. Then the members decide.', ['Until the end of the term of the former auditor', 'Carried the old term on.', 'The regulations set a shorter time.'], ['Until five annual general meetings are over', 'Gave a full term.', 'A full term needs the approval of the members.'], ['Until the end of the current financial year', 'Took the year end.', 'The meeting is the end point.']),
  scene('The secretarial auditor of a listed company is asked to give a certificate that a regulation requires. It is no excluded service. What has to happen first?', 'The board has to approve the service', 'Other services are possible if the board has approved them and they are not on SEBI’s list of excluded services.', ['Nothing, as each certificate is a part of the audit', 'Took all services for one.', 'Other services need an approval.'], ['The auditor has to give up the audit', 'Took every service for an excluded one.', 'Only listed services are excluded.'], ['The members have to pass a special resolution', 'Made the step too heavy.', 'The board approves such services.']),
  scene('A listed company says, “Our compliance report was clean, so we skip Form MR-3 this year.” What is wrong with this?', 'The two reports have different scopes, and both are due', 'The compliance report covers the rules of SEBI. The secretarial audit covers all laws that apply and goes to the members.', ['Nothing, as one clean report is enough', 'Let one report replace the other.', 'Both are laid down.'], ['The compliance report has to be skipped instead', 'Exchanged the two.', 'Neither can be skipped.'], ['Form MR-3 is due only after a bad report', 'Invented a condition.', 'It is due every year.']),
  scene('A listed company has a material unlisted subsidiary in Singapore. Does regulation 24A ask this subsidiary for a secretarial audit?', 'No, as it is not incorporated in India', 'The regulation covers material unlisted subsidiaries that are incorporated in India.', ['Yes, as every material subsidiary is covered', 'Overlooked the words “incorporated in India”.', 'A company in Singapore follows the law there.'], ['Yes, as the parent is listed in India', 'Looked at the parent only.', 'The place where the subsidiary is incorporated counts.'], ['No, as no subsidiary at all is covered', 'Reached the right end by a wrong road.', 'Material unlisted subsidiaries in India are covered.']),
  scene('An individual completes the one term of five years as secretarial auditor of a listed company. The company wants the same person again after a break of one year. What is right?', 'Not possible, as the break lasts five years', 'After the completed term an individual cannot be appointed again in the same company for five years.', ['Possible, as a break of one year is enough', 'Shortened the break.', 'The regulation names five years.'], ['Possible, as a second term is always allowed', 'Used the rule for firms, and without its limit.', 'An individual has one term.'], ['Not possible, as one term is the limit for life', 'Reached the right end by a wrong road.', 'After five years a new appointment is possible.']),
  scene('The financial year of a listed company ended on 31 March 2026. It gave its secretarial compliance report to the stock exchanges on 10 June 2026. What is right?', 'It was late, as 60 days ended on 30 May', 'The report is due within 60 days of the end of the financial year.', ['It was in time, as 90 days were allowed', 'Took a longer time.', 'The regulation gives 60 days.'], ['It was in time, as it goes with the yearly report', 'Mixed it up with the secretarial audit report.', 'The compliance report has a date of its own.'], ['It was late, as 30 days ended on 30 April', 'Reached the right end by a wrong road.', 'The regulation gives 60 days.']),
  scene('The board of a listed company recommends a secretarial auditor. The members vote against this person at the annual general meeting. Can the board appoint the person all the same?', 'No, as the approval of the members is needed', 'The board recommends, and the members approve. Without the approval there is no appointment for a term.', ['Yes, as the board knows the person better', 'Set the board above the members.', 'The regulation asks for the approval.'], ['Yes, if the stock exchange agrees with it', 'Gave the exchange a part.', 'The members decide.'], ['No, as the members choose without the board', 'Reached the right end by a wrong road.', 'The recommendation comes from the board.']),
];
const cases = sceneTemplate({ id: 'U13.listed-company-cases', conceptId: 'c7', difficulty: 'complex', scenes: CASES, conventions: [AS_IN_FORCE], hints: ['The Act sets the base, and the SEBI regulations add to it.'] });

export const reportTemplates = asTwoMarks(trueReport, write, statedReport, after, penalty, tf, two, lastDay, listed, cases);
