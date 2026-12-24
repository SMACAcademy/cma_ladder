/** U10 templates, second half: reporting a fraud (c4), punishment (c5), damages and class action (c6), contract, secrecy and conduct (c7). */
import {
  asTwoMarks, classifyTemplate, computedTextTemplate, COUNT, day, err, fact, factTemplate, figureTemplate, grab, item, LAKH, plusDays, rupees, say, scene, sceneTemplate, statementsTemplate,
  AS_IN_FORCE, CLIENTS, DAY_ONE, type Fact, type Scene,
} from './U08.shared';
import { RUPEES } from '../C/costing.shared';
import { dateIn } from './U09.enter';

/** Section 143(12) with rule 13, and section 147(2), as in December 2026. */
export const FRAUD = { limit: 100 * LAKH, tell: 2, reply: 45, forward: 15 } as const;
export const FINE = { plain: { cap: 5 * LAKH, times: 4 }, wilful: { cap: 25 * LAKH, times: 8 } } as const;

// ---------------------------------------------------------------- c4

const FF: Fact[] = [
  fact('A fraud of ₹ 1 crore or more by an employee is reported to the Central Government.', 'A fraud of ₹ 1 crore or more by an employee is reported to the police by the auditor.', 'Section 143(12) names the Central Government, through Form ADT-4.'),
  fact('A smaller fraud by an employee is reported to the audit committee or the board.', 'A smaller fraud by an employee need not be reported to anybody.', 'Below ₹ 1 crore the auditor tells the audit committee, or the board where there is none.'),
  fact('The board or audit committee gets 45 days to reply to a report of a large fraud.', 'The board or audit committee gets 15 days to reply to a report of a large fraud.', 'The auditor asks for a reply within 45 days. The 15 days are for the auditor afterwards.'),
  fact('The auditor tells the board or audit committee of a fraud in two days.', 'The auditor tells the board or audit committee of a fraud in the yearly report.', 'It has to be done at once, and not later than two days after the auditor learns of it.'),
  fact('Form ADT-4 has been filed online since 14 July 2025.', 'Form ADT-4 has to be sent in a sealed cover by registered post.', 'The way by post ended when the form became an electronic one on 14 July 2025.'),
  fact('Frauds reported only inside the company are mentioned in the board’s report.', 'Frauds reported only inside the company are kept out of the board’s report.', 'The members learn of them through the board’s report.'),
];
const trueFraud = factTemplate({ id: 'U10.true-of-fraud-reports', conceptId: 'c4', difficulty: 'easy', about: 'the auditor’s report of a fraud by officers or employees', facts: FF, hints: ['Large or small? The limit is ₹ 1 crore.'] });

const TELL = {
  acBig: 'The audit committee, and then the Central Government',
  acSmall: 'The audit committee, but not the Central Government',
  boBig: 'The board of directors, and then the Central Government',
  boSmall: 'The board of directors, but not the Central Government',
} as const;
const tell = computedTextTemplate({
  id: 'U10.whom-to-tell',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const ac = rng.bool();
    const big = rng.bool();
    const amount = (big ? rng.pick([100, 110, 125, 160, 240, 380]) : rng.pick([12, 28, 45, 70, 85, 96])) * LAKH;
    const key = `${ac ? 'ac' : 'bo'}${big ? 'Big' : 'Small'}` as keyof typeof TELL;
    const sameBody = TELL[`${ac ? 'ac' : 'bo'}${big ? 'Small' : 'Big'}`];
    const otherBody = TELL[`${ac ? 'bo' : 'ac'}${big ? 'Big' : 'Small'}`];
    const both = TELL[`${ac ? 'bo' : 'ac'}${big ? 'Small' : 'Big'}`];
    const size = `${rupees(amount)} is ${big ? 'not below' : 'below'} ₹ 1 crore, so the Central Government is ${big ? 'told as well' : 'not told'}.`;
    const body = ac ? 'The company has an audit committee, so the report goes there.' : 'The company has no audit committee, so the report goes to the board.';
    return {
      text: `During the audit of ${rng.pick(CLIENTS)} Ltd., the auditor has reason to believe that ${rng.pick(['a store manager', 'the purchase head', 'two employees of the cash office', 'a regional manager'])} cheated the company of ${rupees(amount)}. The company ${ac ? 'has an audit committee under section 177' : 'neither has nor needs an audit committee'}. To whom does the auditor report the matter under section 143(12)?`,
      conventions: [AS_IN_FORCE],
      hints: ['Compare the amount with ₹ 1 crore.', 'Which body inside the company comes first?'],
      working: [{ title: 'Inside the company', text: body }, { title: 'Amount', text: size }],
      explanation: `${body} ${size}`,
      correct: TELL[key],
      errors: [err(sameBody, big ? 'Kept a large fraud inside the company.' : 'Sent a smaller fraud to the Central Government.', size, true), err(otherBody, 'Named the wrong body inside the company.', body), err(both, 'Named the wrong body, and misjudged the amount.', `${body} ${size}`)],
    };
  },
  check: (q) => TELL[`${/has an audit committee/.test(q.prompt.text) ? 'ac' : 'bo'}${grab(q, /company of ₹ ([\d,]+)/) >= FRAUD.limit ? 'Big' : 'Small'}`],
});

const LEARNT = [day(2026, 1, 13), day(2026, 2, 10), day(2026, 3, 4), day(2026, 5, 6), day(2026, 6, 2), day(2026, 7, 8), day(2026, 8, 5), day(2026, 9, 1), day(2026, 9, 22)] as const;
const DATES = [
  { text: (d: string) => `The auditor learnt of it on ${d}.`, mark: /learnt of it on/, ask: 'What is the last day for the report to the audit committee?', n: FRAUD.tell, rule: 'The auditor reports at once, and not later than 2 days after learning of the fraud.' },
  { text: (d: string) => `The auditor reported it to the audit committee on ${d} and asked for a reply. No reply has come.`, mark: /asked for a reply/, ask: 'Until which day does the committee have time to reply?', n: FRAUD.reply, rule: 'The audit committee or the board has 45 days to reply.' },
  { text: (d: string) => `The reply of the audit committee reached the auditor on ${d}.`, mark: /reached the auditor/, ask: 'What is the last day for sending the report with this reply to the Central Government?', n: FRAUD.forward, rule: 'The auditor forwards the report with the reply within 15 days of receiving the reply.' },
] as const;
const NOT: Record<number, readonly [string, string]> = {
  2: ['Took 2 days.', '2 days are the time for the first report inside the company.'],
  15: ['Took 15 days.', '15 days are the time for forwarding the report after the reply.'],
  30: ['Took 30 days.', '30 days belong to other steps, such as the statement of an auditor who resigns.'],
  45: ['Took 45 days.', '45 days are the time for the reply of the committee or the board.'],
  60: ['Took 60 days.', 'The rule on frauds knows 2, 45 and 15 days.'],
};
const fraudDay = computedTextTemplate({
  id: 'U10.last-day-in-a-fraud',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const [x, d] = [rng.pick(DATES), rng.pick(LEARNT)];
    const wrong = rng.shuffle([2, 15, 30, 45, 60].filter((n) => n !== x.n)).slice(0, 3);
    const keyAt = Math.max(0, wrong.findIndex((n) => n === 15 || n === 45));
    return {
      text: `An employee has cheated ${rng.pick(CLIENTS)} Ltd. of ₹ 4 crore. ${x.text(say(d))} ${x.ask}`,
      conventions: [DAY_ONE, AS_IN_FORCE],
      hints: ['Three numbers belong to this rule: 2, 45 and 15.', 'Which step is asked for?'],
      working: [{ title: 'Rule', text: x.rule }, { title: 'Last day', text: `${say(d)} + ${x.n} days = ${say(plusDays(d, x.n))}` }],
      explanation: `${x.rule} The last day is ${say(plusDays(d, x.n))}.`,
      correct: say(plusDays(d, x.n)),
      errors: wrong.map((n, i) => { const [m, w] = NOT[n] as readonly [string, string]; return i === keyAt ? err(say(plusDays(d, n)), m, w, true) : err(say(plusDays(d, n)), m, w); }),
    };
  },
  check(q) {
    const x = DATES.find((e) => e.mark.test(q.prompt.text));
    return x ? say(plusDays(dateIn(q.prompt.text, /on (\d+ \w+ \d{4})/), x.n)) : '';
  },
});

const ORDER = ['Both reports were in time', 'Only the first report came too late', 'Only the report to the Central Government came too late', 'Both reports came too late'] as const;
const calendar = computedTextTemplate({
  id: 'U10.calendar-of-a-fraud',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [ok1, ok2] = [rng.bool(), rng.bool()];
    const learnt = rng.pick(LEARNT);
    const a = ok1 ? rng.pick([1, 2]) : rng.pick([4, 5, 7, 9]);
    const told = plusDays(learnt, a);
    const replied = plusDays(told, rng.pick([12, 19, 26, 37, 43]));
    const c = ok2 ? rng.pick([9, 12, 14, 15]) : rng.pick([17, 19, 22, 28]);
    const sent = plusDays(replied, c);
    const at = (ok1 ? 0 : 1) + (ok2 ? 0 : 2);
    const first = `The first report came ${a} ${a === 1 ? 'day' : 'days'} after the auditor learnt of the fraud, and 2 are allowed.`;
    const second = `The second report came ${c} days after the reply, and 15 are allowed.`;
    const slip = (i: number, key?: true) => {
      const [bad1, bad2] = [(i & 1) !== (at & 1), (i & 2) !== (at & 2)];
      return err(ORDER[i as 0], bad1 && bad2 ? 'Judged both reports wrongly.' : bad1 ? 'Judged the first report wrongly.' : 'Judged the second report wrongly.', bad1 && bad2 ? `${first} ${second}` : bad1 ? first : second, key);
    };
    return {
      text: `The auditor of ${rng.pick(CLIENTS)} Ltd. learnt on ${say(learnt)} that an employee had cheated the company of ₹ 2.4 crore. The auditor reported it to the audit committee on ${say(told)}. The committee replied on ${say(replied)}, and the auditor sent the report to the Central Government on ${say(sent)}. Were the time limits kept by the auditor?`,
      conventions: [DAY_ONE, AS_IN_FORCE],
      hints: ['Two limits bind the auditor: 2 days and 15 days.', 'From which day does each of them run?'],
      working: [{ title: 'First report', text: `${say(learnt)} to ${say(told)}: ${a} ${a === 1 ? 'day' : 'days'}, 2 allowed` }, { title: 'Report to the Central Government', text: `${say(replied)} to ${say(sent)}: ${c} days, 15 allowed` }],
      explanation: `${first} ${second}`,
      correct: ORDER[at as 0],
      errors: [slip(at ^ 2, true), slip(at ^ 1), slip(at ^ 3)],
    };
  },
  check(q) {
    const [l = 0, t = 0, r = 0, s = 0] = [...q.prompt.text.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((x) => Date.parse(`${x[0]} UTC`));
    return ORDER[((t > plusDays(l, FRAUD.tell) ? 1 : 0) + (s > plusDays(r, FRAUD.forward) ? 2 : 0)) as 0];
  },
});

const FRAUDS: Scene[] = [
  scene('The auditor finds that a supplier, an outsider, cheated the company of ₹ 6 crore by false weights. No officer or employee took part. Does section 143(12) order a report to the Central Government?', 'No, as the section covers fraud by officers or employees', 'The section speaks of fraud by people inside: officers and employees. The auditor still thinks about the effect on the accounts and tells those in charge.', ['Yes, as the amount is above ₹ 1 crore', 'Looked at the amount only.', 'The section also asks who committed the fraud.'], ['Yes, as every fraud found in an audit is reported', 'Made the section too wide.', 'It is limited to officers and employees.'], ['No, as the company was the victim of the fraud', 'Reached the right end by a wrong road.', 'A fraud against the company by an employee is covered.']),
  scene('The audit committee has not answered the auditor’s report on a fraud of ₹ 3 crore within 45 days. What does the auditor do?', 'Send the report with a note that no reply was received', 'The rule covers this case: the report goes to the Central Government with a note on the earlier report and the missing reply.', ['Wait until the committee has replied, however long it takes', 'Let the committee stop the report.', 'After 45 days the auditor goes on without a reply.'], ['Drop the matter, as silence means that nothing happened', 'Took silence for an answer.', 'The duty to report remains.'], ['Hand the matter to the next auditor of the company', 'Passed the duty on.', 'The auditor who learnt of the fraud has to report.']),
  scene('The auditor finds two frauds: one of ₹ 70 lakh by a cashier in Pune, and one of ₹ 60 lakh by a clerk in Kochi. The two have nothing to do with each other. Which report is due?', 'Both go to the audit committee or the board only', 'The limit of ₹ 1 crore is tested for each fraud by itself. Neither of them reaches it.', ['Both go to the Central Government, as they make ₹ 1.3 crore', 'Added the two.', 'The rule speaks of a fraud that involves ₹ 1 crore “individually”.'], ['Only the larger one is reported to anybody', 'Dropped a report.', 'Smaller frauds are reported inside the company, each of them.'], ['Neither is reported, as each is below ₹ 1 crore', 'Took the limit for a limit of the duty.', 'It decides only to whom the report goes.']),
  scene('The managing director warns the auditor: “If you report this fraud, you break your duty of secrecy, and we shall sue you.” What is right?', 'A report made in good faith breaks no duty', 'Section 143(13) says so. The duty to report goes before the duty of secrecy.', ['The auditor must stay silent, as secrecy goes first', 'Reversed the order.', 'The Act itself orders the report.'], ['The auditor may report only with leave of the board', 'Gave the board a veto.', 'The board may reply, but it cannot stop the report.'], ['The auditor may report only under a false name', 'Invented a way out.', 'The report is signed by the auditor.']),
  scene('In a listed company the auditor knew of a large fraud by the finance head and did not report it. What penalty does section 143(15) name, as in December 2026?', '₹ 5 lakh', 'In a listed company the penalty is ₹ 5 lakh, in any other company ₹ 1 lakh.', ['₹ 1 lakh', 'Took the amount for other companies.', 'The company in this case is listed.'], ['₹ 25 lakh', 'Took the highest fine of the old law.', 'Since 21 December 2020 the penalty is a fixed amount.'], ['₹ 50,000', 'Took the amount for a late statement after a resignation.', 'That is section 140(3).']),
  scene('The auditor suspects a fraud of about ₹ 2 crore, but has no proof that would convince a court. Does the duty to report arise?', 'Yes, as “reason to believe” is enough', 'The Act does not ask for proof as in a court. It asks for reason to believe, based on the facts found in the audit.', ['No, as a suspicion has to be proved in court first', 'Asked for too much.', 'The report starts the inquiry. It does not end it.'], ['No, as the auditor has to find the culprit first', 'Made the auditor a detective.', 'The report gives what is known.'], ['Yes, as any rumour in the canteen is enough', 'Asked for too little.', 'There must be a reason to believe it.']),
  scene('An auditor reported a fraud of ₹ 30 lakh to the audit committee. The company wants to say nothing about it in the board’s report, “as the Central Government was not told”. What is right?', 'It has to be disclosed in the board’s report', 'Frauds reported inside the company, but not to the Central Government, are disclosed there. So the members learn of them.', ['It may be left out, as it is below ₹ 1 crore', 'Turned the rule round.', 'It is just these smaller frauds that the board’s report has to disclose.'], ['It may be left out, if the money was paid back', 'Added an exception.', 'The disclosure includes what was done about it.'], ['It has to be disclosed in the audit report only', 'Named the wrong paper.', 'The Act names the board’s report.']),
  scene('The auditor learns of a fraud of ₹ 5 crore by the chief executive. Is the auditor allowed to write to the Central Government without a word to the company?', 'No, the audit committee or the board is asked for a reply first', 'The rule sets the order: report inside the company in 2 days, reply in 45 days, then the report to the Central Government in 15 days.', ['Yes, as the company could destroy the proof', 'Named a real fear, but no rule.', 'The rule asks for the reply first.'], ['Yes, as the chief executive is the culprit', 'Mixed up a person and a body.', 'The report goes to the committee or the board as a whole.'], ['No, the members have to vote on it first', 'Named the wrong body.', 'The members play no part in this step.']),
  scene('In a small company without an audit committee, the auditor finds that a clerk has cheated the company of ₹ 40 lakh. Who is told, and how fast?', 'The board, within two days', 'Below ₹ 1 crore the auditor reports to the audit committee, or to the board where there is no committee, not later than two days after learning of the fraud.', ['The Central Government, within two days', 'Overlooked the amount.', 'The Central Government is told from ₹ 1 crore on.'], ['The members, at the next general meeting', 'Named the wrong receiver.', 'The first report goes to the board.'], ['The board, together with the audit report', 'Waited too long.', 'The rule gives two days.']),
  scene('The auditor told the board of a fraud of ₹ 4 crore by a director. After 20 days the board answers, “The money is back, so please forget it.” What follows?', 'The auditor reports to the Central Government within 15 days', 'After the reply the report goes to the Central Government within 15 days, with the reply and the auditor’s comments. Repayment does not end the duty.', ['Nothing more, as no loss is left for the company', 'Let the repayment end the duty.', 'The fraud took place, and it has to be reported.'], ['The auditor waits until the 45 days have passed', 'Went on waiting after the reply.', 'The 15 days begin with the reply.'], ['The auditor asks the members to decide on a report', 'Gave the decision to the members.', 'The Act orders the report.']),
  scene('An auditor has to report a fraud of ₹ 2 crore to the Central Government. How is this done, as in December 2026?', 'Electronically, in Form ADT-4', 'Since 14 July 2025 the report is filed electronically in Form ADT-4. Before that a sealed cover was sent by post.', ['By registered post, in a sealed cover', 'Used the way of the old rule.', 'The rule was changed in 2025.'], ['Electronically, in Form ADT-3', 'Took the form for a resignation.', 'Frauds are reported in Form ADT-4.'], ['By a letter to the nearest police station', 'Named another authority.', 'The rule asks for a report to the Central Government.']),
  scene('Two frauds below ₹ 1 crore were reported to the audit committee during the year. What does the board’s report have to tell about them?', 'Nature, amount, parties, and what was done about it', 'The rules ask for the nature of the fraud with a description, the approximate amount, the parties if nothing has been done yet, and the steps taken.', ['The number of frauds only, without any detail', 'Told too little.', 'The rules name the details.'], ['The names of all persons who work in the department', 'Told too much, and the wrong thing.', 'Persons without a part in it are not named.'], ['Nothing, as only frauds from ₹ 1 crore on are told', 'Mixed up two duties.', 'Smaller frauds are disclosed in the board’s report.']),
];
const frauds = sceneTemplate({ id: 'U10.fraud-cases', conceptId: 'c4', difficulty: 'complex', scenes: FRAUDS, hints: ['Who committed it, how much is it, and who is told first?'], conventions: [AS_IN_FORCE] });

// ---------------------------------------------------------------- c5

const fine = figureTemplate({
  id: 'U10.highest-fine',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const wilful = rng.bool();
    const pay = rng.pick(wilful ? [90, 150, 200, 240, 280, 350, 400, 500] : [60, 75, 90, 110, 140, 180, 220]) * 1000;
    const [rule, other] = wilful ? [FINE.wilful, FINE.plain] : [FINE.plain, FINE.wilful];
    const answer = Math.min(rule.cap, rule.times * pay);
    return {
      text: `An auditor of ${rng.pick(CLIENTS)} Ltd. gave the company a service that section 144 forbids. ${wilful ? 'The auditor did so knowingly and meant to deceive the members.' : 'The auditor did not know that it was forbidden and wanted to deceive nobody.'} The remuneration for the audit is ${rupees(pay)}. What is the highest fine under section 147(2)?`,
      conventions: [AS_IN_FORCE],
      hints: ['Two pairs of numbers: 5 lakh and 4 times, or 25 lakh and 8 times.', 'Whichever is less, or whichever is more?'],
      working: [{ title: 'Which rule?', text: wilful ? 'Knowingly, and with the aim to deceive: up to ₹ 25 lakh or 8 times the remuneration, whichever is less. Prison is possible too.' : 'Without the aim to deceive: up to ₹ 5 lakh or 4 times the remuneration, whichever is less.' }, { title: 'Times the remuneration', text: `${rule.times} × ${rupees(pay)} = ${rupees(rule.times * pay)}` }, { title: 'The smaller amount', text: `${rupees(rule.cap)} or ${rupees(rule.times * pay)}: ${rupees(answer)}` }],
      explanation: `The smaller of ${rupees(rule.cap)} and ${rupees(rule.times * pay)} is ${rupees(answer)}.`,
      answer,
      errors: [
        err(Math.max(rule.cap, rule.times * pay), 'Took the larger amount.', 'The Act says whichever is less.', true),
        err(Math.min(other.cap, other.times * pay), `Used the rule for an auditor who ${wilful ? 'did not mean' : 'meant'} to deceive.`, wilful ? 'This auditor acted knowingly and meant to deceive.' : 'Nothing of this kind is said here.'),
        err(pay, 'Took the remuneration itself.', 'The Act takes a multiple of it.'),
        err(other.times * pay, `Used ${other.times} times the remuneration.`, `Here it is ${rule.times} times.`),
        err(other.cap, `Took ${rupees(other.cap)}.`, 'This is the amount of the other rule.'),
      ],
    };
  },
  check(q) { const r = /knowingly/.test(q.prompt.text) ? FINE.wilful : FINE.plain; return Math.min(r.cap, r.times * grab(q, /audit is ₹ ([\d,]+)/)); },
});

const kind = classifyTemplate({
  id: 'U10.which-liability',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    criminal: { label: 'Criminal: punishment by the State', means: 'A court punishes with a fine or with prison.' },
    civil: { label: 'Civil: damages for a loss', means: 'Somebody who has suffered a loss through the auditor’s fault is paid for it.' },
    conduct: { label: 'Professional: action by ICAI', means: 'ICAI deals with misconduct under the Chartered Accountants Act, 1949, up to removal of the name from its register.' },
    none: { label: 'No liability of the auditor', means: 'An auditor who worked with due care and skill does not have to answer for every error in the accounts.' },
  },
  ask: 'Which liability is this about in the first place?',
  hints: ['Who acts: the State, somebody who lost money, or the profession?', 'Was there a fault at all?'],
  items: [
    item('A court sends an auditor to prison for eight months, for a wilful breach of section 144.', 'criminal', 'conduct', 'Prison is a punishment by the State.'),
    item('An auditor signs a certificate, knowing that its figure is false. The State prosecutes for fraud.', 'criminal', 'civil', 'A false statement made knowingly is punished like fraud.'),
    item('An auditor who took part in the directors’ fraud is brought before a criminal court.', 'criminal', 'none', 'Fraud is an offence, whoever takes part in it.'),
    item('Buyers of shares lost money. They had relied on an auditor’s false report in the prospectus and claim the loss.', 'civil', 'criminal', 'They ask to be paid for the loss.'),
    item('A client claims the loss that arose because the auditor left out work that the contract had promised.', 'civil', 'conduct', 'A breach of contract leads to damages.'),
    item('Members ask the Tribunal to make the auditor pay for a misleading statement in the audit report.', 'civil', 'criminal', 'The members claim damages, here by a class action.'),
    item('An auditor told a rival firm about a client’s new product. The disciplinary committee takes up the case.', 'conduct', 'criminal', 'To disclose a client’s secrets is professional misconduct.'),
    item('An auditor let a person outside the profession practise in the auditor’s name. ICAI wants to remove the name from the register.', 'conduct', 'civil', 'This is misconduct under the law of the profession.'),
    item('ICAI warns a member who had signed accounts without looking at them.', 'conduct', 'none', 'Gross negligence in professional work is misconduct.'),
    item('A clever forgery deceived everybody. The auditor had tested all signs with due care, and the plan of work was sound.', 'none', 'civil', 'Without a fault there is no liability. An audit gives reasonable assurance and no guarantee.'),
    item('A company fails because its market has collapsed. The auditor had reported on the danger in clear words.', 'none', 'civil', 'The auditor did the duty. The failure of a business is not the auditor’s fault.'),
  ],
});

// ---------------------------------------------------------------- c6

const members = figureTemplate({
  id: 'U10.members-for-a-class-action',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const n = rng.pick([400, 640, 800, 1000, 1200, 1360, 1500, 1720, 1900, 2400, 3000, 3600, 4200, 5000]);
    const answer = Math.min(100, n / 20);
    return {
      text: `${rng.pick(CLIENTS)} Ltd. has ${n.toLocaleString('en-IN')} members, each with a small number of shares. Some of them want to bring a class action before the Tribunal against the auditor for a misleading audit report. How many members have to join at least, if they rely on their number and not on their shares?`,
      conventions: ['Number needed: 100 members or 5% of the members, whichever is less.', AS_IN_FORCE],
      hints: ['Work out 5% of the members.', 'Whichever is less.'],
      working: [{ title: '5% of the members', text: `${n.toLocaleString('en-IN')} × 5% = ${n / 20}` }, { title: 'The smaller number', text: `100 or ${n / 20}: ${answer}` }],
      explanation: `The smaller of 100 and ${n / 20} is ${answer}.`,
      answer,
      errors: [
        err(Math.max(100, n / 20), 'Took the larger number.', 'The rule says whichever is less.', true),
        err(n / 10, 'Took one tenth of the members.', 'The share is 5%.'),
        err(n / 50, 'Took 2% of the members.', '2% is a share of the issued capital in a listed company, for members who rely on their shares.'),
        err(n / 5, 'Took one fifth of the members.', 'One fifth is for companies without a share capital.'),
        err(answer / 2, 'Took one half of the number needed.', 'The rule names the full number.'),
      ],
    };
  },
  check: (q) => Math.min(100, grab(q, /has ([\d,]+) members/) / 20),
});

const PAYS: Scene[] = [
  scene('Partner Kiran of Firm Z helped the directors in a fraud. The other partners knew nothing. A court fines for it and orders damages. Who is liable for the money?', 'Kiran and the firm, jointly and severally', 'Section 147(5) makes the partner concerned and the firm liable together, so each can be asked for the whole.', ['Kiran alone, as the others knew nothing', 'Let the firm go free.', 'The firm stands beside the partner for money.'], ['The firm alone, as it was the auditor', 'Let the partner go free.', 'The partner concerned is liable as well.'], ['All partners in equal shares, as in a loss', 'Used the rule for sharing profit and loss.', 'The Act names the partner concerned and the firm.']),
  scene('Partner Kiran of Firm Z helped the directors in a fraud. The other three partners knew nothing. Who can be sent to prison for it?', 'Kiran only', 'Criminal liability other than a fine falls only on partners who took part in the fraud.', ['All four partners', 'Carried the rule on money over to prison.', 'The proviso to section 147(5) limits prison to those who took part.'], ['The oldest of the partners', 'Invented a rule of age.', 'What counts is who took part.'], ['Nobody, as a firm cannot go to prison', 'Reached a wrong end from a true sentence.', 'The partner who acted can.']),
  scene('An auditor was convicted under section 147(2) for a wilful breach. Which two consequences does section 147(3) add?', 'Refund of the remuneration, and damages for the loss', 'The pay goes back to the company. Losses from false or misleading statements in the report are made good to the company, authorities, members or creditors.', ['Loss of the right to vote, and a ban on travel', 'Invented two punishments.', 'The section speaks of money.'], ['Return of the audit papers, and a new audit free of charge', 'Invented two duties.', 'The section names refund and damages.'], ['Purchase of the company’s shares at the old price', 'Invented a remedy.', 'The loss is paid in money.']),
  scene('Members holding shares of a company want to claim damages from the auditor by a class action for a misleading audit report. Where do they file it?', 'Before the Tribunal, under section 245', 'Members or depositors, in the number laid down, apply to the National Company Law Tribunal on behalf of all of them.', ['Before the Registrar, under section 143', 'Named an office that registers papers.', 'The Registrar awards no damages.'], ['Before ICAI, under the law on accountants', 'Named the body for misconduct.', 'ICAI can discipline, but the class action belongs to the Tribunal.'], ['Before the audit committee, under section 177', 'Named a committee of the company.', 'It has no power to award damages.']),
  scene('The Tribunal finds a misleading statement in the report of an audit firm and orders damages in a class action. Two of ten partners had worked on this report. Who pays?', 'The firm and each of the two partners involved', 'Section 245(2) places the liability on the firm and on each partner who was involved in making the statement.', ['The ten partners in person, but not the firm', 'Turned the rule round.', 'The firm is liable, and the partners who were involved.'], ['The company, as it had chosen the firm', 'Let the victim pay.', 'The claim is directed against the auditor.'], ['The two partners in person, but not the firm', 'Left out the firm.', 'The section names both.']),
  scene('A prospectus contains an auditor’s report on past profits, printed with the auditor’s written consent. The profits were wrong, and the auditor should have noticed it. Subscribers lost money. What can they do?', 'Claim compensation from the auditor as well', 'Section 35 gives this right against those who are responsible for a misleading prospectus. An expert who consented to a wrong statement is among them.', ['Claim only from the directors, as they sold the shares', 'Left out the expert.', 'The auditor stands behind the audit report.'], ['Claim nothing, as shares are always a risk', 'Mixed up business risk and false statements.', 'The law protects those who relied on the prospectus.'], ['Claim only the audit fee from the auditor', 'Limited the claim.', 'The loss or damage of the subscribers is compensated.']),
  scene('A lender reads the audit report of a small company, gives credit and loses the money. The report was right in all points, and the company failed a year later. Can the lender claim from the auditor?', 'No, as there was neither a false statement nor negligence', 'A claim needs a fault of the auditor and a loss that comes from it. A true report cannot found a claim.', ['Yes, as the auditor vouches for each debt of a client', 'Made the auditor a guarantor.', 'An audit report gives an opinion and no guarantee.'], ['Yes, as the auditor has to foresee each failure', 'Asked for prophecy.', 'The auditor judges the accounts at their date.'], ['No, as an auditor is liable to nobody but the client', 'Reached the right end by a wrong road.', 'The Act names authorities, members and creditors as well.']),
  scene('A partner took part in a fraud and has left the firm since. The firm argues, “This partner is gone, so we owe nothing.” What does section 147(5) mean for the firm?', 'It stays liable for the money, together with the partner', 'The liability arose when the partner acted for the firm. A later exit does not end it.', ['It is free, as the partner took the liability along', 'Let the exit end the liability.', 'Partner and firm are liable jointly and severally.'], ['It is free, if the new partners object to it', 'Let the firm decide on its own debt.', 'The consent of the partners plays no part.'], ['It is liable to prison in place of the partner', 'Mixed up money and prison.', 'Prison falls only on the partner who acted.']),
  scene('An auditor got ₹ 6 lakh for an audit and was convicted under section 147(2) for this audit. The company asks for money back. How much is refunded under section 147(3)?', 'The whole remuneration of ₹ 6 lakh', 'A convicted auditor refunds the remuneration received from the company. Damages for losses come on top.', ['Half of it, as half of the work was good', 'Split the pay.', 'The Act speaks of the remuneration as a whole.'], ['Nothing, as the fine is the only consequence', 'Stopped at the fine.', 'Section 147(3) adds refund and damages.'], ['Four times the remuneration, so ₹ 24 lakh', 'Took the highest fine for the refund.', 'What was received is refunded.']),
  scene('By an oversight, and without any wish to deceive, an auditor signed the report against the rules of section 145. Can the auditor be sent to prison for this under section 147(2)?', 'No, as prison needs a wilful breach meant to deceive', 'For a breach without this intention the Act names a fine only. Prison of up to one year is for a knowing breach with the intention to deceive.', ['Yes, as every breach of the Act can lead to prison', 'Left out the intention.', 'The Act keeps the two cases apart.'], ['Yes, but for three months at the most', 'Made up a shorter term.', 'Without intention there is no prison under this section.'], ['No, as section 145 has no punishment at all', 'Reached the right end by a wrong road.', 'A fine is possible.']),
  scene('An auditor states in a certificate under the Act that all loans are secured, and knows that this is false. How does section 448 treat this?', 'As a false statement, punished like fraud', 'Whoever knowingly makes a false statement in a material point, in a report or certificate under the Act, is liable under section 447, the section on fraud.', ['As a slip, which the next certificate puts right', 'Treated a lie as a slip.', 'The auditor knew that it was false.'], ['As a private matter between company and auditor', 'Left out the State.', 'It is a criminal matter.'], ['As a reason to refund the fee, and no more', 'Took a side effect for the whole.', 'The punishment for fraud applies.']),
  scene('A company is being wound up. It appears that its former auditor broke the duty of the office and that ₹ 20 lakh of the company’s money was lost by this. The Tribunal treats the auditor as an officer of the company. What can the liquidator ask for under section 340?', 'An order that the auditor makes good the money', 'This is misfeasance. The Tribunal can look into the conduct and order repayment, with interest, or a contribution to the assets.', ['An order that the auditor audits the company again', 'Asked for more work.', 'The section is about money.'], ['A prison term, as section 340 is a criminal rule', 'Took it for a punishment.', 'Section 340 makes good a loss. A criminal case is a separate matter.'], ['Nothing, as a company in winding up has no claims', 'Ended the claims with the business.', 'The section was made for the winding up.']),
];
const pays = sceneTemplate({ id: 'U10.who-pays', conceptId: 'c6', difficulty: 'complex', scenes: PAYS, hints: ['Is it about money or about prison?', 'Who took part, and who stands behind them?'], conventions: [AS_IN_FORCE] });

// ---------------------------------------------------------------- c7

const CONTRACT: Scene[] = [
  scene('A sole trader asks an accountant for “an audit” without any letter about its extent. The accountant checks only the cash book. Later a fraud in the stock comes to light. What is the danger for the accountant?', 'Without a letter, a complete audit is expected', 'If the parties have agreed on no limit, the auditor is expected to have done a complete audit. A letter of engagement prevents such quarrels.', ['None, as nobody said that stock was to be checked', 'Turned the burden round.', 'A limit has to be agreed, and best in writing.'], ['None, as a sole trader needs no audit by law', 'Mixed up law and contract.', 'The liability comes from the contract.'], ['The accountant must buy the missing stock', 'Invented a remedy.', 'The question is damages for the loss.']),
  scene('For a partnership, the letter of engagement limits the work to a check of the cash transactions. A fraud in purchases stays hidden. The accounts carry a clear note of this limit. Is the auditor liable for the fraud in purchases?', 'Hardly, as the contract limited the work and the note said so', 'Outside a statutory audit, the parties can agree on the extent. The auditor did what was agreed and told the readers.', ['Yes, as an auditor answers for every fraud', 'Made the auditor an insurer.', 'The auditor answers for a fault of the auditor.'], ['Yes, as a limit in a contract has no force', 'Overlooked the freedom of contract.', 'For a partnership the extent can be agreed.'], ['Hardly, as fraud is a matter for the police only', 'Reached the right end by a wrong road.', 'An auditor who overlooks clear signs within the work can be liable.']),
  scene('A company and its auditor agree in writing that the audit “shall not cover the loans to directors”. Does this protect the auditor?', 'No, as a company audit cannot be cut down by agreement', 'The Act fixes the duties of a company’s auditor. A contract can add to them, but cannot take anything away.', ['Yes, as the letter of engagement decides on the extent', 'Used the rule for private audits.', 'In a company the Act decides.'], ['Yes, if the members were told at a meeting', 'Let the members set the Act aside.', 'They cannot do so.'], ['No, as loans to directors are forbidden in any case', 'Reached the right end by a wrong road.', 'The point is the extent of the audit.']),
  scene('During an audit Farida learns of a client’s plan to buy a small rival. At dinner Farida tells a friend, who buys shares of the rival. What did Farida break?', 'The duty of secrecy towards the client', 'What an auditor learns in the work may be disclosed only with the client’s consent or where the law orders it. The breach is misconduct and can lead to damages.', ['No duty, as the friend and not Farida bought the shares', 'Looked only at who gained.', 'The disclosure itself is the breach.'], ['No duty, as the plan is not in the accounts', 'Limited secrecy to the accounts.', 'It covers everything learnt in the work.'], ['The duty to report frauds to the government', 'Named a duty that plays no part.', 'There was no fraud by an officer.']),
  scene('In which case may an auditor give away information about a client without the client’s consent?', 'When the law orders it, such as a report of a large fraud', 'A duty by law goes before secrecy. Section 143(13) protects a report made in good faith.', ['When a newspaper asks for it in the public interest', 'Let the press set secrecy aside.', 'Only the client’s consent or the law can do so.'], ['When the client has not paid the audit fee', 'Took secrecy for a means of pressure.', 'A debt does not end the duty.'], ['When the audit has been finished for a year', 'Set an end to the duty.', 'It goes on after the work is done.']),
  scene('A client suffers a loss of ₹ 12 lakh. The auditor was careless, but the loss would have happened with the best audit as well. Can the client claim it from the auditor?', 'No, as the loss does not come from the carelessness', 'A claim needs three things: a duty, a breach of it, and a loss that comes from the breach.', ['Yes, as carelessness alone is enough for a claim', 'Left out the link to the loss.', 'The breach must have caused the loss.'], ['Yes, but only one half of the loss', 'Invented a compromise.', 'Without the link there is no claim at all.'], ['No, as an auditor is never liable for carelessness', 'Reached the right end by a wrong road.', 'Where carelessness causes a loss, the auditor is liable.']),
  scene('Which behaviour of an auditor shows due care and skill?', 'Following the standards on auditing and writing down the work', 'The standards show what a careful auditor does, and the papers prove that it was done.', ['Trusting the managers, as they know the business best', 'Took trust for care.', 'Statements of the management need support by evidence.'], ['Finding every single error in the books of the client', 'Asked for perfection.', 'Reasonable care is asked for, and no guarantee.'], ['Finishing the work before all other audit firms', 'Took speed for care.', 'Speed proves nothing about quality.']),
  scene('ICAI finds an auditor guilty of gross negligence, while no client has lost a rupee. Can there still be a consequence?', 'Yes, disciplinary action for professional misconduct', 'The law of the profession looks at conduct. It does not wait for a loss.', ['No, as without a loss nobody can complain', 'Used the test for damages.', 'Misconduct is judged by itself.'], ['No, as ICAI only gives examinations', 'Overlooked its second task.', 'ICAI also watches over the conduct of its members.'], ['Yes, damages for the client in any case', 'Named damages without a loss.', 'Damages need a loss.']),
  scene('A new auditor asks the former one for all working papers on the client. The former auditor sends them at once and does not ask the client. What was broken?', 'The duty of secrecy, as the client had not agreed', 'Papers on a client’s affairs go to an outsider only with the client’s consent or where the law orders it. Another accountant is an outsider as well.', ['Nothing, as accountants have no secrets among themselves', 'Made an exception for colleagues.', 'The duty holds towards colleagues too.'], ['The duty to charge a fee for each copy', 'Looked at the money.', 'The secrets of the client matter.'], ['Nothing, as the papers belong to the auditor', 'Mixed up ownership and secrecy.', 'The papers are the auditor’s own, but the information is secret.']),
  scene('A club and an accountant agree in writing that the audit report is ready by 30 June. It comes in October without a good reason, and the club loses a grant for which it was needed. What can the club claim?', 'Damages for the loss from the breach of contract', 'The date was part of the contract, and the loss comes from the delay.', ['Nothing, as the report was right in the end', 'Looked at the content only.', 'The date was agreed as well.'], ['A prison term for the accountant', 'Took a contract for a criminal law.', 'A late report under a contract leads to damages.'], ['Nothing, as clubs need no audit by law', 'Looked for a duty in a statute.', 'The duty comes from the contract.']),
  scene('Several vouchers had amounts that were plainly scratched out and written over. The auditor ticked them, “as the cashier is known to be honest”. A theft came to light later. How is this judged?', 'As negligence, as plain warning signs were ignored', 'An auditor may trust the staff as long as nothing raises a doubt. Altered vouchers raise one, and must be followed up.', ['As bad luck, as an auditor may trust honest staff', 'Overlooked the warning signs.', 'The trust ends where signs of trouble appear.'], ['As fraud, as the auditor has to pay for each theft', 'Went too far.', 'Nothing shows that the auditor wished to deceive.'], ['As no fault, as vouchers are a matter for the cashier', 'Gave the audit away.', 'Vouchers are at the heart of an audit.']),
  scene('Four managers worked together and forged papers so well that no test of the auditor could show it. The auditor had followed the standards on auditing. Is the auditor liable for the loss?', 'No, as reasonable care was used', 'The auditor promises reasonable care and skill, and not that every fraud is found. A skilful plan of several people can deceive a careful auditor.', ['Yes, as an audit has to find each fraud', 'Took an audit for an insurance.', 'It gives reasonable assurance.'], ['Yes, as four people were involved', 'Counted heads.', 'The number makes the fraud harder to find.'], ['No, as auditors are never liable for frauds', 'Reached the right end by a wrong road.', 'With a lack of care they can be.']),
];
const contract = sceneTemplate({ id: 'U10.contract-and-secrecy', conceptId: 'c7', difficulty: 'medium', scenes: CONTRACT, hints: ['Does the duty come from the Act, from the contract or from the profession?'] });

const MIX: Fact[] = [
  fact('An officer in default under section 147 is punished with a fine, and no longer with prison.', 'An officer in default under section 147 can be sent to prison for a year.', 'The words on prison for officers were left out from 21 December 2020.'),
  fact('An auditor who breaks section 144 wilfully, to deceive the members, can be sent to prison for up to a year.', 'An auditor who breaks section 144 by an honest mistake can be sent to prison for up to a year.', 'Prison is reserved for a wilful breach with the aim to deceive.'),
  fact('A fraud by an employee is tested against the limit of ₹ 1 crore by itself.', 'Separate frauds of several employees are added up and then tested against ₹ 1 crore.', 'The rule speaks of the amount of a fraud individually.'),
  fact('An auditor may be made to refund the audit fee after a conviction under section 147.', 'An auditor keeps the audit fee even after a conviction under section 147.', 'Section 147(3) orders the refund.'),
  fact('Depositors can bring a class action, just as members can.', 'Depositors cannot bring a class action, since it is open to members only.', 'Section 245 names members and depositors.'),
  fact('An auditor who was deceived in spite of due care is not liable for the hidden error.', 'An auditor is liable for each error that an audit has not found.', 'Liability needs a fault, such as negligence or fraud.'),
  fact('A company’s auditor cannot limit the statutory audit by contract.', 'A company’s auditor can limit the statutory audit by a letter of engagement.', 'The Act fixes the duties, and no agreement can cut them down.'),
  fact('For fines and damages, the firm is liable beside the partner who took part in a fraud.', 'For fines and damages, the firm goes free if a single partner took part in a fraud.', 'Section 147(5) makes them liable jointly and severally.'),
  fact('A secretarial auditor has to report a fraud under the same section as the statutory auditor.', 'A secretarial auditor is free from the duty to report a fraud.', 'Section 143(14) extends the duty.'),
];
const statements = statementsTemplate({ id: 'U10.statements-on-liability', conceptId: 'c5', difficulty: 'complex', about: 'the duties and liabilities of auditors, under the law in force in December 2026', facts: MIX, hints: ['Wilful or not? Money or prison? Member or outsider?'] });

export const answerTemplates = asTwoMarks(trueFraud, tell, fraudDay, calendar, frauds, fine, kind, members, pays, contract, statements);
