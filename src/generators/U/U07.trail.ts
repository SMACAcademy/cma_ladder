/** U07 templates, second half: the audit trail in accounting software (c6) and the auditor's report on it (c7). */
import { RUPEES, rupees } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, fact, factTemplate, figureTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c6

const TRAIL: Fact[] = [
  fact('An audit trail lets a transaction be followed from its first entry to the accounts, with every change.', 'An audit trail lists the places that the auditor visited during the audit.', 'It is the history of the entry, not of the auditor.'),
  fact('The rule on the audit trail applies to a company that keeps its books in accounting software.', 'The rule on the audit trail forces each company to buy accounting software.', 'Books kept by hand are not touched by the rule.'),
  fact('The edit log has to show each change in the books and the date on which it was made.', 'The edit log has to show only the entries that were deleted.', 'New amounts, changed names and deleted entries all leave a trace.'),
  fact('The software must be such that the audit trail cannot be switched off.', 'The software must have a key with which the directors can switch the audit trail off.', 'A trail that can be switched off proves nothing.'),
  fact('The rule on the audit trail applies to financial years that begin on or after 1 April 2023.', 'The rule on the audit trail applies only to companies formed on or after 1 April 2023.', 'It had first been planned for 2021 and was put off twice.'),
  fact('An audit trail makes it possible to see who changed an entry.', 'An audit trail makes it impossible to change an entry.', 'Entries may still be changed, but no longer in secret.'),
  fact('The rule on the audit trail covers small companies and one person companies as well.', 'The rule on the audit trail covers listed companies only.', 'The rule speaks of every company that uses accounting software.'),
  fact('A daily back-up of electronic books is to be kept on a server in India.', 'A yearly back-up of electronic books may be kept on any server abroad.', 'Rule 3 of the Companies (Accounts) Rules, 2014, asks for a daily copy on a server that stands in India.'),
  fact('Choosing software with an audit trail is a duty of the management.', 'Choosing software with an audit trail is a duty of the auditor.', 'The company keeps the books. The auditor reports on them.'),
];
const trailFacts = factTemplate({ id: 'U07.true-of-the-audit-trail', conceptId: 'c6', difficulty: 'easy', about: 'the audit trail in accounting software', facts: TRAIL, hints: ['Who uses the software, what is recorded, and can it be switched off?'] });

const meets = classifyTemplate({
  id: 'U07.does-the-software-comply',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    yes: { label: 'The rule is met', means: 'The rule is met if each transaction and each change is recorded with its date and the trail cannot be switched off.' },
    log: { label: 'Changes are not recorded', means: 'Each change made in the books has to be in the edit log.' },
    date: { label: 'The date of the change is missing', means: 'The edit log has to show when a change was made.' },
    off: { label: 'The trail can be switched off', means: 'The audit trail must not be open to being disabled.' },
    outside: { label: 'The rule does not apply', means: 'The rule is about companies that keep their books of account in accounting software.' },
  },
  ask: 'The financial year is 2026-27. How does this stand to the rule on the audit trail in the Companies (Accounts) Rules, 2014?',
  hints: ['Is it a company? Does it use accounting software? What is recorded, and can it be stopped?'],
  items: [
    item('The software of Rupa Threads Ltd. records each entry and each change with user, date and time. No user can stop it.', 'yes', 'off', 'All the points of the rule are there.'),
    item('At Vindhya Tools Ltd., no one can stop the log. It shows all deleted, changed and new entries with their dates.', 'yes', 'log', 'All the points of the rule are there.'),
    item('In the software of Asha Foods Ltd., a saved entry can be written over, and only the new amount is kept.', 'log', 'date', 'The old amount and the change leave no trace.'),
    item('If an entry is deleted at Malwa Pumps Ltd., it vanishes, and the following numbers move up by one.', 'log', 'off', 'The deletion leaves no trace.'),
    item('The log of Kaveri Lamps Ltd. shows old and new amounts and the user of each change, but no day or time.', 'date', 'log', 'The changes are recorded, but not when they were made.'),
    item('A list of all changes is kept at Nila Ropes Ltd. Nobody can tell in which month a change was made.', 'date', 'yes', 'The changes are recorded, but not when they were made.'),
    item('The software of Surya Bolts Ltd. has a full log with dates. A box in the settings lets the accountant turn it off.', 'off', 'yes', 'A log that can be stopped does not satisfy the rule.'),
    item('At Tapti Paints Ltd., the edit log runs with dates, unless the IT head stops it to make the system faster.', 'off', 'log', 'A log that can be stopped does not satisfy the rule.'),
    item('Gita Handloom Ltd., a very small company, writes its books by hand in bound registers.', 'outside', 'log', 'No accounting software is used.'),
    item('A partnership firm of two brothers uses a simple accounting program without a log.', 'outside', 'log', 'The firm is not a company.'),
  ],
});

const month = (n: number) => ['January', 'February', 'March'][n] as string;
/** An edit log with changes before and after the year end: what did the late changes do to the profit? */
const readLog = figureTemplate({
  id: 'U07.late-changes-in-the-log',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const a = 1000 * rng.int(120, 480);
    const up = 1000 * rng.int(60, 190);
    const cost = 1000 * rng.int(40, 170);
    const early = 1000 * rng.int(20, 90);
    const old = 1000 * rng.int(150, 300);
    if (new Set([up, cost, early]).size < 3 || Math.abs(up - cost) < 8000) return null;
    const [s, r, w] = [rng.int(410, 690), rng.int(120, 280), rng.int(710, 940)];
    const answer = up + cost;
    const day = (n: number, m: string, y = 2026) => `${n} ${m} ${y}`;
    return {
      text: `The books of ${rng.pick(COMPANIES)} Ltd. for the year to 31 March 2026 were to be closed on that day. The edit log shows the changes in the table. By how much did the changes made after 31 March 2026 raise the profit of the year?`,
      tables: [{
        caption: 'Edit log',
        head: ['Date of change', 'Entry', 'Before', 'After'],
        rows: [
          [day(rng.int(3, 26), month(rng.int(0, 2))), `Repairs, voucher ${r}`, rupees(old), rupees(old - early)],
          [day(rng.int(4, 14), 'April'), `Sale, invoice ${s}`, rupees(a), rupees(a + up)],
          [day(rng.int(15, 28), 'April'), `Freight, voucher ${w}`, rupees(cost), 'deleted'],
        ],
      }],
      hints: ['Which changes were made after 31 March?', 'A higher sale raises the profit. What does a deleted expense do?'],
      working: [
        { title: 'Sale made larger', text: `${rupees(a + up)} − ${rupees(a)} = ${rupees(up)}` },
        { title: 'Expense deleted', text: rupees(cost) },
        { title: 'Together', text: `${rupees(up)} + ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `Two late changes raised the profit by ${rupees(answer)}. The auditor asks who made them, who approved them and what papers support them.`,
      answer,
      errors: [
        err(answer + early, 'Counted the change made before the end of the year too.', 'The question is about changes after 31 March 2026.', true),
        err(up, 'Left out the deleted expense.', 'An expense that is taken out of the books raises the profit.'),
        err(Math.abs(up - cost), 'Took the deleted expense as a fall in profit.', 'Without the expense, the profit is higher.'),
        err(a + up + cost, 'Took the whole sale and not its increase.', 'The sale was in the books before, with the smaller amount.'),
        err(cost, 'Left out the increase in the sale.', 'A larger sale raises the profit.'),
      ],
    };
  },
  check: (q) => {
    const money = (t = '') => (t === 'deleted' ? 0 : Number(t.replace(/[^\d]/g, '')));
    return (q.prompt.tables?.[0]?.rows ?? []).filter((r) => r[0]?.includes('April')).reduce((sum, r) => sum + (r[1]?.startsWith('Sale') ? 1 : -1) * (money(r[3]) - money(r[2])), 0);
  },
});

const rules = matchTemplate({
  id: 'U07.match-rule-and-duty',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Match each source with what it asks for.',
  heads: ['Source', 'What it asks for'],
  hints: ['Which source speaks to the company, and which to the auditor?'],
  pairs: [
    ['Rule 3(1), Companies (Accounts) Rules, 2014', 'Software that records an audit trail'],
    ['Rule 3(5), Companies (Accounts) Rules, 2014', 'A daily back-up on a server in India'],
    ['Rule 11(g), Companies (Audit and Auditors) Rules, 2014', 'A report of the auditor on the audit trail'],
    ['Section 128(5), Companies Act, 2013', 'Books kept for eight financial years'],
    ['Section 143(3)(i), Companies Act, 2013', 'A report of the auditor on internal financial controls'],
    ['SA 402', 'Evidence where an outside firm keeps the data'],
    ['SA 230', 'Working papers of the auditor'],
  ],
});

// ---------------------------------------------------------------- c7

const reports = classifyTemplate({
  id: 'U07.what-is-reported',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    feature: { label: 'The software did not have the feature', means: 'The first question is whether the software could record an audit trail (edit log) at all.' },
    operated: { label: 'The trail did not run all year for all transactions', means: 'The second question is whether the feature operated throughout the year for all transactions.' },
    tampered: { label: 'The trail was tampered with', means: 'The third question is whether anybody interfered with the trail itself.' },
    kept: { label: 'The trail was not kept as the law asks', means: 'The fourth question is whether the trail was preserved for the time laid down for records.' },
    clean: { label: 'Nothing: all four points are in order', means: 'All is in order if the feature was there, ran all year for all entries, was left alone and has been kept.' },
  },
  ask: 'Under Rule 11(g), which point has the auditor of this company to report as not in order?',
  hints: ['Four questions: was it there, did it run, was it left alone, has it been kept?'],
  items: [
    item('Until the end of the year the company used an old program that could not record changes.', 'feature', 'operated', 'The program could not record a trail at all.'),
    item('The books are kept in a program that has no edit log, and the seller offers none.', 'feature', 'kept', 'The program could not record a trail at all.'),
    item('The software has the feature. It was switched on only on 1 September.', 'operated', 'feature', 'From April to August it did not run.'),
    item('The edit log ran all year for sales and purchases, but not for journal entries.', 'operated', 'tampered', 'It did not cover all transactions.'),
    item('The log had run all year. Before the audit, 60 of its lines were removed by a person with special rights.', 'tampered', 'operated', 'Somebody interfered with the trail itself.'),
    item('Dates in the finished edit log were altered to make late entries look early.', 'tampered', 'kept', 'Somebody interfered with the trail itself.'),
    item('The log of the year ran well. The log of the year before was deleted to save space.', 'kept', 'tampered', 'It was not preserved for the time that the law lays down.'),
    item('When the company changed its software, the logs of the last two years were thrown away with the old server.', 'kept', 'feature', 'They were not preserved for the time that the law lays down.'),
    item('The log ran from the first to the last day for every entry, nobody touched it, and those of earlier years are on file.', 'clean', 'operated', 'All four questions are answered well.'),
    item('Many entries were corrected in the year. The log, which was never stopped, shows each correction and has been kept.', 'clean', 'tampered', 'Corrections are allowed. The trail shows them.'),
  ],
});

const DUTY: Scene[] = [
  scene('In a company the edit log was off for five weeks. The auditor tested the entries of these weeks by other means and found the accounts true and fair. What follows for the report?', 'The gap in the log is reported, and the opinion can still be clean', 'Rule 11(g) asks for a statement on the trail. The opinion on the accounts is another question, with evidence of its own.', ['The gap is not reported, since the accounts are true and fair', 'Mixed up two questions.', 'The rule asks about the trail, whatever the accounts look like.'], ['The gap is not reported, since five weeks are a small part of the year', 'Set up a limit that is not in the rule.', 'The rule asks about the whole year.'], ['The gap is reported, and the opinion must then be an adverse one', 'Tied the opinion to the log.', 'An adverse opinion needs accounts that mislead as a whole.']),
  scene('The accountant says: “Our program has no edit log, but we never change anything.” How should the auditor take this?', 'The rule is broken, and the claim cannot be tested', 'Just because there is no log, nobody can show that nothing was changed.', ['The rule is kept, as the aim of the log has been reached', 'Accepted a claim without evidence.', 'The rule asks for the feature itself.'], ['The rule is broken, but the auditor may keep quiet about it', 'Left out a duty to report.', 'Rule 11(g) asks for a statement.'], ['The rule does not apply to a company without any changes', 'Invented an exception.', 'It applies to every company that uses accounting software.']),
  scene('The books of a company are kept in one program and its pay in another, from which totals go into the books. Only the first has an edit log. What should the auditor ask?', 'Whether the pay program holds a part of the books of account', 'If it does, it needs the audit trail too. A log in the main program alone does not show changes made before the totals arrive.', ['Nothing, since one program with a log is enough for a company', 'Looked at the main program alone.', 'Changes in the pay data would stay hidden.'], ['Whether the two programs were bought in the same year', 'Asked about something of no weight.', 'The question is what each program records.'], ['Whether the workers agree to have a log of their pay', 'Asked the wrong people.', 'The duty rests on the company.']),
  scene('A change in the log shows that a director’s loan was renamed “advance for goods” on 2 April. What is the use of the log for the audit?', 'It shows what was changed, when and by whom, so questions can be asked', 'The trail leads the auditor to the change. Whether it is right has to be found out from contracts and papers.', ['It proves that the director has committed a fraud, so no question is needed', 'Took a trace for a proof.', 'There may be a good reason for the new name.'], ['It has none, since the total of the balance sheet is the same as before', 'Looked at the total alone.', 'The kind of an amount matters to readers, as with loans to directors.'], ['It brings the old name back without any action by the company', 'Expected the log to correct entries.', 'A log records and does not correct.']),
  scene('The company’s database can be changed directly by two IT people, past the accounting program and its log. Why does this matter?', 'Changes made in this way leave no trace in the log', 'The trail then does not cover all changes in the books. The auditor looks at the rights in the database and at its own log.', ['It does not matter, as IT people know nothing about accounts', 'Relied on a lack of knowledge.', 'They may act for somebody else.'], ['It does not matter, as the program has the feature', 'Looked at the feature alone.', 'It has to cover all changes.'], ['Databases should not be used for books', 'Gave up a useful tool.', 'The rights should be limited, and changes logged.']),
  scene('Who is responsible for software with an audit trail, and who for saying whether it was used?', 'The company for the software, the auditor for the report on it', 'Rule 3 speaks to the company. Rule 11(g) speaks to the auditor.', ['The auditor for the software, the company for the report on it', 'Exchanged the two duties.', 'The auditor does not keep the books of the client.'], ['The seller of the software for both', 'Moved the duty to an outsider.', 'The rules bind the company and its auditor.'], ['The Registrar for both, once a year', 'Moved the duty to an office.', 'The Registrar receives the accounts and keeps no books.']),
  scene('A company was formed in 2025 and has used accounting software from the first day. Its auditor says that Rule 11(g) can wait for some years, as the company is new. Is this right?', 'No, the report on the audit trail is due from the first year', 'The rule is about financial years that begin on or after 1 April 2023, and it knows no waiting time for new companies.', ['Yes, new companies are free for the first three years', 'Invented a waiting time.', 'The rules contain none.'], ['Yes, the rule covers companies formed before April 2023', 'Turned the date round.', 'The date is about financial years and not about when a company was formed.'], ['No, but the report is due only if a member asks for it', 'Added a condition.', 'The statement is a part of every report of this kind.']),
  scene('The log of a company shows 900 changed entries in the year. All have a date, a user and a reason, and the log was never stopped. What does this mean for the statement under Rule 11(g)?', 'Nothing stands against it, as the log recorded the changes', 'The rule does not forbid corrections. It asks that they leave a trace.', ['The auditor must say that the log was tampered with', 'Took a changed entry for a changed log.', 'The entries were corrected. The log itself was left alone.'], ['The auditor must say that the feature did not operate', 'Read the many changes as a failure.', 'They were all recorded, so the feature worked.'], ['The auditor must count the changes and name their number', 'Invented a duty.', 'The rule asks four questions, and the number is not one of them.']),
  scene('In May 2026 a company deletes its edit log for the year 2023-24. It says that the audit of that year was finished long ago. What is wrong with this?', 'The log has to be kept as long as the books of that year', 'Section 128(5) asks for eight financial years as a rule. The end of the audit does not shorten the time.', ['The log has to be handed to the auditor before it is deleted', 'Moved the duty to the auditor.', 'The company keeps its records.'], ['The log may be deleted only on the last day of a year', 'Invented a date.', 'It is about the length of time.'], ['Nothing, since the log is needed for the audit alone', 'Saw one use of the log only.', 'Courts, tax officers and others may need it later.']),
];
const duty = sceneTemplate({ id: 'U07.auditor-and-the-trail', conceptId: 'c7', difficulty: 'complex', scenes: DUTY, hints: ['The rule asks four things: was it there, did it run, was it left alone, has it been kept?'] });

const REPORT: Fact[] = [
  fact('Rule 11(g) asks the auditor whether the trail operated throughout the year for all transactions.', 'Rule 11(g) asks the auditor whether the trail operated on the last day of the year.', 'A trail that is switched on for the last day shows nothing of the year.'),
  fact('Rule 11(g) asks the auditor whether the trail has been tampered with.', 'Rule 11(g) asks the auditor to repair a trail that has been tampered with.', 'The auditor reports. The company puts things right.'),
  fact('Rule 11(g) asks the auditor whether the trail was preserved as the law on keeping records demands.', 'Rule 11(g) asks the auditor to preserve the trail in the office of the audit firm.', 'The company keeps its records, as a rule for eight financial years.'),
  fact('A clean opinion on the accounts can stand beside a remark on the audit trail.', 'A remark on the audit trail rules out a clean opinion on the accounts.', 'The two statements answer different questions.'),
  fact('A missing audit trail may raise the risk that the auditor sees in the accounts.', 'A missing audit trail lowers the risk that the auditor sees in the accounts.', 'Changes that leave no trace are harder to find.'),
  fact('A full audit trail does not prove that the entries are true.', 'A full audit trail proves that all the entries are true.', 'A false entry is recorded as faithfully as a true one.'),
  fact('The auditor looks at evidence before making the statement on the audit trail.', 'The auditor may make the statement on the audit trail on the word of the seller alone.', 'The settings, the rights and samples from the log are examined.'),
  fact('The duty to report on the audit trail is in the Companies (Audit and Auditors) Rules, 2014.', 'The duty to report on the audit trail is in the Companies (Cost Records and Audit) Rules, 2014.', 'Rule 11 lists other matters for the auditor’s report under section 143(3).'),
];
const reportStatements = statementsTemplate({ id: 'U07.statements-on-the-report', conceptId: 'c7', difficulty: 'complex', about: 'the auditor’s report on the audit trail', facts: REPORT, hints: ['The company keeps the trail. What is left for the auditor to say?'] });

export const trailTemplates = asTwoMarks(trailFacts, meets, readLog, rules, reports, duty, reportStatements);
