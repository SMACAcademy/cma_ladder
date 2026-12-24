/** U07 templates, first half: the automated environment (c1), its controls (c2), checks on what is keyed in (c3), computer tools of the auditor (c4) and tests of controls in a system (c5). */
import { COUNT, count } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, figureTemplate, grab, item, scene, sceneTemplate, tfTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c1

const parts = classifyTemplate({
  id: 'U07.which-part-of-the-system',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    app: { label: 'Application software', means: 'Application software does a task of the business, such as billing or pay.' },
    db: { label: 'Database', means: 'A database holds the data in an ordered form.' },
    os: { label: 'Operating system', means: 'An operating system runs the machine and the programs on it.' },
    net: { label: 'Network', means: 'A network joins computers and guards the way between them.' },
    place: { label: 'Physical surroundings', means: 'The physical surroundings are the room, its power, cooling and locks.' },
  },
  ask: 'To which part of an automated environment does this belong?',
  hints: ['Does it do a task of the business, hold data, run the machine, join machines, or guard the room?'],
  items: [
    item('A program prints invoices and posts them to the ledger.', 'app', 'db', 'Billing is a task of the business.'),
    item('A pay program works out salaries and deductions.', 'app', 'os', 'Working out pay is a task of the business.'),
    item('Tables of customers, items and prices can be searched by a key.', 'db', 'app', 'It is the ordered store of the data.'),
    item('Ten million old entries are held so that each can be found by date or amount.', 'db', 'net', 'It is the ordered store of the data.'),
    item('Windows starts the computer and lets the programs use its memory.', 'os', 'app', 'It runs the machine and not a task of the business.'),
    item('Linux on the server decides which program may use the processor.', 'os', 'db', 'It runs the machine.'),
    item('A firewall stands between the office computers and the internet.', 'net', 'place', 'It guards the way between machines.'),
    item('A router links the branch in Kochi with the head office.', 'net', 'os', 'It joins machines.'),
    item('The server room opens only with a fingerprint.', 'place', 'net', 'It guards the room and not the data line.'),
    item('Cooling and a fire alarm protect the machines.', 'place', 'os', 'It concerns the room in which the machines stand.'),
  ],
});

const ENVIRONMENT: Fact[] = [
  fact('The aim of an audit is the same with books on paper and with books in a computer.', 'The aim of an audit changes when the books are kept in a computer.', 'Only the way of working changes. The opinion is still on the financial statements.'),
  fact('A wrong rule in a program makes the same error in every entry of that kind.', 'A wrong rule in a program makes an error only now and then, by chance.', 'A computer repeats what it was told, right or wrong.'),
  fact('With computers, slips of adding up become rare.', 'With computers, false entries become impossible.', 'The machine adds correctly, but it also adds up what is false.'),
  fact('With an automated system, one person may be able to do work that several people did before.', 'With an automated system, duties are always better divided than on paper.', 'If one user can enter, approve and pay, the division of duties is lost.'),
  fact('The auditor needs enough knowledge of the system, or the help of an expert.', 'The auditor may leave out any area that is handled by a computer.', 'SA 620 deals with the work of an auditor’s expert. The responsibility stays with the auditor.'),
  fact('A system may do entries by itself, such as monthly depreciation.', 'Every entry in a system is made by a person who can be asked about it.', 'So the auditor tests the rule in the program, not only the papers.'),
  fact('Data in a system may be changed without a trace if the controls are weak.', 'Data in a system cannot be changed once they have been saved.', 'On paper, a change can often be seen. In a system, a log must show it.'),
  fact('Risk assessment in a computer environment covers access to programs and data.', 'Risk assessment in a computer environment covers only the price of the machines.', 'Whoever can reach the data can change them.'),
];
const environment = factTemplate({ id: 'U07.true-of-automated-books', conceptId: 'c1', difficulty: 'easy', about: 'an audit where the books are kept by computer', facts: ENVIRONMENT, hints: ['What does a computer do better than people, and what does it not notice?'] });

// ---------------------------------------------------------------- c2

const controls = classifyTemplate({
  id: 'U07.which-kind-of-control',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    general: { label: 'General control over the whole system', means: 'A general control protects all programs and data, whatever the task.' },
    input: { label: 'Input control', means: 'An input control sees that what is keyed in is allowed, complete and right.' },
    processing: { label: 'Processing control', means: 'A processing control sees that the program handles the data completely and correctly.' },
    output: { label: 'Output control', means: 'An output control sees that results are checked and reach only those who may see them.' },
    master: { label: 'Master file control', means: 'A master file control protects standing data, such as prices and pay rates.' },
  },
  ask: 'Which kind of control is this?',
  hints: ['Does it concern all programs, or one step: keying in, working out, the result, or the standing data?'],
  items: [
    item('Every user has a password of their own, and it is taken away when they leave the company.', 'general', 'input', 'It guards the whole system and not one task.'),
    item('New versions of all programs are tested and approved before they are used.', 'general', 'processing', 'Control over changes covers every program.'),
    item('A copy of all data is made each night, and its return is practised twice a year.', 'general', 'master', 'Back-up and recovery cover all data.'),
    item('The screen does not accept a delivery without the number of a purchase order.', 'input', 'processing', 'It works while the data are being keyed in.'),
    item('An invoice dated 31 February is turned back on the screen.', 'input', 'output', 'It works while the data are being keyed in.'),
    item('After the monthly run, the program compares the number of pay records read with the number worked out.', 'processing', 'input', 'It shows whether the run handled every record.'),
    item('If the run stops half-way, the program starts again at the right record, and no record is posted twice.', 'processing', 'general', 'It keeps the run complete and correct.'),
    item('Pay slips are sent only to the login of the worker concerned.', 'output', 'master', 'It decides who gets the result.'),
    item('The head of pay looks through the list of unusual amounts printed after the run, before anything is paid.', 'output', 'input', 'The result is checked before it is used.'),
    item('Only the sales head can change the price list, and each change is printed for the director.', 'master', 'output', 'Prices are standing data, used by thousands of invoices.'),
    item('Once a quarter, the pay rates in the system are compared with the signed agreements.', 'master', 'processing', 'Pay rates are standing data.'),
  ],
});

const WEAK: Scene[] = [
  scene('Input checks in the billing program are excellent. But any programmer can change the live program without approval. How far can the auditor rely on the input checks?', 'Not far, since they could be changed or switched off unnoticed', 'Application controls rest on general controls. Without control over changes, nobody knows how the program worked in other months.', ['Fully, since each of the checks worked when it was tested', 'Tested one day and trusted the year.', 'The program may have been another one before or after.'], ['Fully, since programmers know the program best', 'Took skill for control.', 'Skill makes an unseen change easier.'], ['Not at all, since input checks never have any value', 'Threw away a useful control.', 'With good control over changes, the checks are worth much.']),
  scene('One wrong price was saved in the price list in April and corrected in March. What is the likely effect?', 'All invoices for this item were wrong for eleven months', 'Standing data are used again and again. So one error in a master file is repeated in every transaction.', ['A single invoice was wrong, as there was a single error', 'Took standing data for one entry.', 'The price list is read for each invoice.'], ['No invoice was wrong, as the price was corrected in time', 'Overlooked the months between.', 'Invoices already sent are not corrected by it.'], ['Only purchases were wrong, as prices belong to purchases', 'Mixed up the two lists.', 'The question is about a price for sales.']),
  scene('In a new system the same clerk can add a supplier, enter a bill and release the payment. What should worry the auditor most?', 'A made-up supplier could be paid without anybody noticing', 'The rights in the system must keep duties apart, as rooms and signatures did on paper.', ['The clerk will need more time for the three tasks', 'Looked at the working time.', 'The danger is the money that may leave the company.'], ['The supplier could send the goods too early', 'Named something that does not depend on the rights.', 'The rights concern the entry and the payment.'], ['The computer could work more slowly in the evening', 'Named a technical matter of no weight.', 'The question is who can do what.']),
  scene('Which of these weaknesses touches the greatest number of accounts?', 'All users share one password with full rights', 'It is a weakness in a general control. Any person can change any record, and nobody can be held to account.', ['The date is not checked on the screen for petty cash', 'Chose a weakness in one screen.', 'It touches one small area.'], ['The list of overtime is printed one day late each month', 'Chose a weakness in one report.', 'It touches one step of pay.'], ['The limit for discounts is set a little too high', 'Chose a weakness in one rule.', 'It touches sales alone.']),
  scene('The back-up runs every night, and nobody has ever tried to load it. What is the best advice?', 'Load a copy on a test machine at fixed times', 'A back-up is of use only if the data can be brought back. That has to be tried before it is needed.', ['Make two copies each night in place of one', 'Doubled an untested step.', 'Both copies may be unreadable for the same reason.'], ['Stop the back-up, since nobody has ever needed it', 'Took good luck for safety.', 'The day of need cannot be foreseen.'], ['Print the whole ledger every night on paper', 'Went back to paper.', 'It would not bring the system back to work.']),
  scene('Which control best stops an unknown person from outside from paying money through the system of a company?', 'A second proof of identity, and approval by another user', 'If a password is stolen, the thief is still stopped twice. The control works before the money leaves.', ['A letter to the bank after the end of each year', 'Chose a control that comes too late.', 'The money would be gone for months.'], ['A larger screen for the person who makes payments', 'Chose something that is no control.', 'It does not check who is paying.'], ['A list of all payments, kept in a locked drawer', 'Chose a record that nobody reads.', 'A list stops nothing by itself.']),
  scene('A company moves its books to the server of an outside firm. What changes for the auditor?', 'Controls at that firm matter too, and evidence on them is needed', 'SA 402 deals with it. Often a report by the auditor of the outside firm is used.', ['Nothing, since the books are out of the auditor’s sight', 'Left out what cannot be seen.', 'The financial statements still rest on these data.'], ['The outside firm becomes the statutory auditor', 'Mixed up two roles.', 'It keeps data and gives no opinion.'], ['The company is free from its duty to keep books', 'Misread who has the duty.', 'The duty stays with the company, wherever the server stands.']),
  scene('A sales system and a ledger are two separate programs. Sales are passed on once a day. What should the control between them show?', 'The number and total of sales sent equal those received', 'At the border between two programs, records may be lost or passed on twice. Totals on both sides bring it to light.', ['The two programs were bought from the same seller', 'Looked at who sold them.', 'Records can be lost between programs of one seller too.'], ['The two programs are used by the same person each day', 'Weakened the division of duties.', 'It says nothing about lost records.'], ['The number of sales is the same on every day', 'Expected something that is not normal.', 'Sales differ from day to day.']),
];
const weak = sceneTemplate({ id: 'U07.what-the-weakness-means', conceptId: 'c2', difficulty: 'complex', scenes: WEAK, hints: ['How far does this control or weakness reach: one entry, one task or the whole system?'] });

// ---------------------------------------------------------------- c3

const checksIn = classifyTemplate({
  id: 'U07.which-input-check',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    range: { label: 'Range check', means: 'A range check turns back amounts outside set limits.' },
    fit: { label: 'Compatibility check', means: 'A compatibility check compares two or more fields that must fit each other.' },
    valid: { label: 'Validity check', means: 'A validity check asks whether the code is on the list of allowed codes.' },
    order: { label: 'Sequence check', means: 'A sequence check looks for gaps and repeats in a run of numbers.' },
    total: { label: 'Control total', means: 'A control total is worked out before keying and compared with the total in the system.' },
    digit: { label: 'Check digit', means: 'A check digit is worked out from the other digits of the number itself.' },
  },
  ask: 'Which check on input is at work?',
  hints: ['Limits, two fields, a list of codes, a run of numbers, a total made beforehand, or an extra digit?'],
  items: [
    item('A pay entry of 310 hours in one week is turned back, as the highest allowed is 72.', 'range', 'valid', 'The amount lies outside the set limits.'),
    item('The system does not take a discount above 15%.', 'range', 'fit', 'A highest limit has been set.'),
    item('The GST on a bill does not fit its value and rate, so the screen shows a warning.', 'fit', 'range', 'Fields of the same bill are compared with each other.'),
    item('The date of delivery is before the date of the order, so the entry is stopped.', 'fit', 'order', 'Two fields must fit each other.'),
    item('The code “KX” is refused, as no branch with this code exists.', 'valid', 'digit', 'The code is not on the list.'),
    item('An item can be entered only if its code is in the item file.', 'valid', 'fit', 'The code is looked up in a list.'),
    item('Cheque 4,518 was entered after 4,516, and the system asks for 4,517.', 'order', 'total', 'There is a gap in the run of numbers.'),
    item('Invoice no. 902 is keyed in twice, and the second one is refused as a repeat.', 'order', 'valid', 'A number comes up twice in the run.'),
    item('Fifty bills are added up by hand before they are keyed in, and the system must reach the same sum.', 'total', 'order', 'A sum made beforehand is compared.'),
    item('A slip on each bundle says “38 vouchers”. The system reports 37 and holds the bundle back.', 'total', 'order', 'A count made beforehand is compared.'),
    item('Two figures of an account number were exchanged. The last figure, worked out from the others, no longer fits.', 'digit', 'fit', 'The number carries its own proof.'),
    item('The last figure of each customer number is calculated from the first six, so that slips in keying come to light.', 'digit', 'valid', 'The number carries its own proof.'),
  ],
});

const missing = figureTemplate({
  id: 'U07.numbers-missing-in-the-file',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const from = rng.int(12, 60) * 100 + 1;
    const used = rng.int(18, 60) * 10;
    const [twice, cancelled, gone] = [rng.int(3, 9), rng.int(3, 9), rng.int(12, 34)];
    const to = from + used - 1;
    const records = used - gone - cancelled + twice;
    if (Math.abs(twice - cancelled) < 2) return null;
    const both = [err(gone + cancelled, 'Counted the cancelled invoices as missing.', 'The register explains why they are not in the file.', true), err(gone + twice, 'Took out both records of each repeat.', 'One of the two records is right and stays in the count.')];
    const low = [err(gone - twice, 'Compared the number of records without taking out the repeats.', `Of the ${count(records)} records, ${twice} are repeats.`), err(gone - cancelled, 'Took out the cancelled invoices two times.', 'They are deducted from the invoices used once only.')];
    return {
      text: `${rng.pick(COMPANIES)} Ltd. used the numbers ${count(from)} to ${count(to)} for the invoices of a month. The register shows that ${cancelled} of them were cancelled, and these are rightly not in the sales file. The file has ${count(records)} records. A sequence check shows that ${twice} invoices are in it twice and all others once. How many invoices are missing without a reason?`,
      hints: ['How many numbers were used? Count the first one as well.', 'How many different invoices should be in the file, and how many are?'],
      working: [
        { title: 'Numbers used', text: `${count(to)} − ${count(from)} + 1 = ${count(used)}` },
        { title: 'Should be in the file', text: `${count(used)} − ${cancelled} cancelled = ${count(used - cancelled)}` },
        { title: 'Different invoices in the file', text: `${count(records)} − ${twice} repeats = ${count(records - twice)}` },
        { title: 'Missing', text: `${count(used - cancelled)} − ${count(records - twice)} = ${gone}` },
      ],
      explanation: `The repeats hide a part of the gap. ${gone} sales are missing without a reason, and ${twice} are counted twice.`,
      answer: gone,
      errors: rng.bool() ? [...both, low[0]!] : [both[0]!, ...low],
    };
  },
  check: (q) => {
    const [from, to, cancelled, records, twice] = [grab(q, /numbers ([\d,]+) to/), grab(q, /to ([\d,]+) for/), grab(q, /that (\d+) of them/), grab(q, /has ([\d,]+) records/), grab(q, /that (\d+) invoices are/)];
    return to - from + 1 - cancelled - (records - twice);
  },
});

const WEIGHTS = [5, 4, 3, 2] as const;
const weighted = (d: readonly number[]) => d.reduce((sum, x, i) => sum + x * (WEIGHTS[i] as number), 0);
/** The rule of the question: four figures times 5, 4, 3 and 2, plus the last figure, must be a multiple of 11. */
export const codeFits = (code: string) => { const d = [...code].map(Number); return d.length === 5 && (weighted(d.slice(0, 4)) + (d[4] as number)) % 11 === 0; };
const checkDigit = computedTextTemplate({
  id: 'U07.which-code-is-accepted',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const d = [rng.int(1, 9), rng.int(0, 9), rng.int(0, 9), rng.int(0, 9)];
    const [a, b, c, e] = d as [number, number, number, number];
    const k = (11 - (weighted(d) % 11)) % 11;
    if (k === 10 || new Set(d).size < 4 || b === 0) return null;
    const slip = rng.pick([1, 2, 3]);
    const changed = c + slip <= 9 ? c + slip : c - slip;
    const code = (xs: readonly number[]) => xs.join('');
    const why = (xs: readonly number[]) => `Its sum is ${weighted(xs.slice(0, 4)) + (xs[4] as number)}, which is not a multiple of 11.`;
    const wrongs = [[b, a, c, e, k], [a, c, b, e, k], [a, b, changed, e, k]];
    const total = weighted(d);
    return {
      text: 'Each customer number has five figures. The last one is a check digit. The system multiplies the first four figures by 5, 4, 3 and 2, in this order, adds the products, and then adds the check digit. It accepts the number only if the sum is a multiple of 11. Which of these numbers is accepted?',
      hints: ['Take the numbers one by one: first × 5, second × 4, third × 3, fourth × 2, plus the last.', 'Multiples of 11 are 11, 22, 33, 44, 55, 66, 77, 88, 99, 110 and so on.'],
      working: [
        { title: 'Products', text: `${a} × 5 + ${b} × 4 + ${c} × 3 + ${e} × 2 = ${total}` },
        { title: 'With the check digit', text: `${total} + ${k} = ${total + k} = 11 × ${(total + k) / 11}` },
      ],
      explanation: `For ${code([...d, k])} the sum is ${total + k}, a multiple of 11. The other numbers are slips made while keying in this one, and the check digit shows them all.`,
      correct: `No. ${code([...d, k])}`,
      errors: [
        err(`No. ${code(wrongs[0]!)}`, 'Overlooked that the first two figures have changed places.', why(wrongs[0]!), true),
        err(`No. ${code(wrongs[1]!)}`, 'Overlooked that the two figures in the middle have changed places.', why(wrongs[1]!)),
        err(`No. ${code(wrongs[2]!)}`, 'Overlooked that the third figure is another one.', why(wrongs[2]!)),
      ],
    };
  },
  check: (q) => q.options.map((o) => o.text).filter((t) => codeFits(t.replace('No. ', ''))).join(' and '),
});

// ---------------------------------------------------------------- c4

const caats = classifyTemplate({
  id: 'U07.which-computer-tool',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    data: { label: 'Test data', means: 'Test data are made-up entries, put through the client’s program to see what it does with them.' },
    software: { label: 'Audit software on the client’s data', means: 'Audit software reads the real data of the client and searches, sorts, adds up or draws samples.' },
    parallel: { label: 'Parallel simulation', means: 'In a parallel simulation, real data are run again through a program of the auditor, and the two results are compared.' },
    embedded: { label: 'Audit module built into the system', means: 'A built-in audit module sits in the live system and picks out transactions as they happen.' },
  },
  ask: 'Which computer-assisted audit technique is this?',
  hints: ['Are the data real or made up? Whose program is used? Is the check made while the system is at work?'],
  items: [
    item('The auditor keys in an invented invoice for a customer who does not exist, to see whether the program refuses it.', 'data', 'software', 'The entry is invented, and the client’s program is being tested.'),
    item('Twenty invented pay records, some with impossible hours, are put through a copy of the pay program.', 'data', 'parallel', 'The records are invented, and the program is being tested.'),
    item('All 90,000 payments are searched for two with the same supplier, date and amount.', 'software', 'embedded', 'Real data are read and searched after the event.'),
    item('The file of debtors is sorted by age, added up again, and a sample is drawn from it.', 'software', 'data', 'Real data are sorted, added up and sampled.'),
    item('Interest on all deposits is worked out again by a program of the auditor, and the total is held against the bank’s own run.', 'parallel', 'software', 'Real data go through a second program, and two results are compared.'),
    item('The auditor writes a small depreciation program, feeds it with the client’s real assets, and compares its result with the client’s run.', 'parallel', 'data', 'Real data go through a second program, and two results are compared.'),
    item('Every transfer above ₹ 50 lakh is copied to a file of the auditor the moment it is made.', 'embedded', 'software', 'The check runs inside the live system, all the time.'),
    item('A routine inside the live system marks each entry made between midnight and 5 a.m. for the auditor.', 'embedded', 'parallel', 'The check runs inside the live system, all the time.'),
  ],
});

const TOOLS: Fact[] = [
  fact('Test data show how a program reacts, but not whether the real entries of the year are true.', 'Test data show that all the real entries of the year are true.', 'The invented entries test the program. The real ones have to be tested by other means.'),
  fact('Audit software can test every record of a file and not only a sample.', 'Audit software can test only a small sample of a file.', 'The size of the file hardly matters to a computer.'),
  fact('Invented entries used as test data must not stay in the client’s live books.', 'Invented entries used as test data should stay in the client’s live books.', 'A copy of the program is used, or the entries are taken out again.'),
  fact('Before using data from the client, the auditor checks that the file is complete.', 'Data from the client’s system are complete by nature, so the auditor need not check it.', 'Totals of the file are compared with the ledger first.'),
  fact('A payment picked out by audit software is a question and not yet an error.', 'A payment picked out by audit software is proved to be an error.', 'Two equal payments may be two instalments. Someone has to look.'),
  fact('Working papers can be kept in electronic form.', 'Working papers must be kept on paper even if the audit is done by computer.', 'SA 230 allows paper, electronic and other forms.'),
  fact('With a parallel simulation, the auditor runs real data through a second program.', 'With a parallel simulation, the auditor runs invented data through the client’s program.', 'The two results on the same real data are compared.'),
  fact('Computer tools do not take over the judgement of the auditor.', 'Computer tools take over the judgement of the auditor, and also the responsibility.', 'What to search for, and what a result means, is decided by people.'),
];
const toolsTf = tfTemplate({ id: 'U07.tf-computer-tools', conceptId: 'c4', difficulty: 'easy', facts: TOOLS, hints: ['Think of what the tool reads, and of what is left to people.'] });

// ---------------------------------------------------------------- c5

const four = classifyTemplate({
  id: 'U07.which-test-of-control',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    ask: { label: 'Inquiry', means: 'In an inquiry the auditor puts questions to people.' },
    watch: { label: 'Observation', means: 'In an observation the auditor looks on while others do the work.' },
    read: { label: 'Inspection', means: 'In an inspection the auditor looks at records, settings or documents.' },
    redo: { label: 'Reperformance', means: 'In a reperformance the auditor carries out the control again.' },
  },
  ask: 'Which way of testing a control is this?',
  hints: ['Does the auditor ask, look on, read, or do it again?'],
  items: [
    item('The auditor asks the IT head who can create a new user.', 'ask', 'read', 'A question is put to a person.'),
    item('Two clerks are questioned about what they do when the system refuses a bill.', 'ask', 'watch', 'Questions are put to people.'),
    item('The auditor sits beside a clerk who enters receipts, and follows each step on the screen.', 'watch', 'redo', 'The clerk does the work, and the auditor looks on.'),
    item('From the door, the auditor sees whether people hold it open for others at the server room.', 'watch', 'read', 'The auditor looks on while others act.'),
    item('The auditor studies a print of the settings for limits on payments.', 'read', 'watch', 'A record of the settings is being looked at.'),
    item('The signed approvals for ten program changes are looked through.', 'read', 'ask', 'Documents are being looked at.'),
    item('The auditor compares bank and cash book for June again, without help, and holds the result against the clerk’s.', 'redo', 'read', 'The control itself is carried out once more.'),
    item('The list of late debtors is made afresh by the auditor from the same data and set beside the client’s list.', 'redo', 'watch', 'The control itself is carried out once more.'),
  ],
});

const TESTS: Scene[] = [
  scene('The IT head says that only two people can change the price list. What should the auditor do next?', 'Look at the list of rights in the system', 'Inquiry alone is not enough. It is joined with inspection, observation or reperformance.', ['Write the answer down and go on to the next area', 'Relied on words alone.', 'The IT head may be mistaken or may have a reason to say so.'], ['Ask the same question again a week later', 'Repeated the weak test.', 'The answer would still be only words.'], ['Ask another person outside the IT department', 'Added words to words.', 'The setting itself can be seen.']),
  scene('To see whether a limit works, the auditor keys in, on a test copy, an amount above the limit. What does the auditor hope to see?', 'An error message, and no entry', 'This is a negative test: something forbidden is tried in order to see that it is stopped.', ['An entry, and no message', 'Turned the test round.', 'Then the limit would not work.'], ['A faster reply of the system', 'Looked at the speed.', 'The test is about the limit.'], ['A lower limit set by itself', 'Expected something that systems do not do.', 'People set the limits.']),
  scene('One sale is followed from the order on the screen to the ledger, by asking, looking on and reading. What is the purpose?', 'To understand how the system handles a sale', 'This is a walk-through. It shows whether the auditor has understood the steps and controls.', ['To prove that all sales of the year are right', 'Drew too much from one sale.', 'One transaction cannot stand for the year.'], ['To work out the profit on the sale', 'Named an aim of costing.', 'The amount of the sale does not matter here.'], ['To train the sales staff of the client', 'Named a service to the client.', 'The auditor wants to learn, not to teach.']),
  scene('Which test gives the strongest evidence that a comparison made by the client works, though it takes the most time?', 'Reperformance: the auditor does it again', 'Doing the control again shows directly whether it finds what it should.', ['Inquiry: the auditor asks how it is done', 'Chose the quickest test.', 'Asking is quick and weak.'], ['Observation: the auditor looks on once', 'Chose a test of one moment.', 'People work with more care when they are watched.'], ['A letter: the client confirms that it is done', 'Chose words on paper.', 'The client would be vouching for its work in its favour.']),
  scene('An automatic control works by the same program all year, and changes to programs are well controlled. How often must the auditor test it?', 'Once may be enough, for each kind of case', 'A program does the same thing each time, as long as it has not been changed.', ['Each day of the year, as with a control done by hand', 'Treated a program like a person.', 'People grow tired and forget. Programs do not.'], ['Never, as computers make no errors', 'Trusted the machine blindly.', 'The rule in the program can be wrong.'], ['On the last day of the year only', 'Tied the test to a date.', 'The date matters less than the changes to the program.']),
  scene('The auditor watched the server room for a day, and no stranger entered. Why is this weak evidence for the year?', 'It shows one day, on which people knew they were watched', 'Observation holds for the moment. Records of entry for the whole year are looked at as well.', ['Server rooms are not a part of the audit in any case', 'Left out a real risk.', 'Who reaches the server can reach the data.'], ['Watching is not among the tests that an auditor may use', 'Ruled out a proper test.', 'Observation is one of the four.'], ['A stranger should have entered, so that the test counts', 'Misread the aim.', 'The aim is to see whether the control works.']),
  scene('The auditor receives a file of all sales from the IT department and wants to search it for odd amounts. What comes first?', 'Compare the number and total of the entries with the ledger', 'A search in a file that is not complete proves little. So it is first tied to the books.', ['Delete all the small amounts, to make the search faster', 'Changed the data before the test.', 'Small amounts can be odd as well.'], ['Ask the IT department which of the amounts are odd', 'Left the test to the client.', 'The auditor has to find them.'], ['Send the file back and ask for a printed list', 'Gave up the best tool.', 'A list on paper cannot be searched well.']),
  scene('The list of users shows three people who left the company last year. Their logins still work. What does the auditor do next?', 'Look in the logs for entries made with these logins', 'The weakness is clear. The next question is whether anybody made use of it.', ['Nothing, as people who have left cannot enter the office', 'Thought of the door only.', 'A login may work from outside, or be used by others.'], ['Delete the three logins without telling the client', 'Took over the work of the client.', 'The auditor reports the weakness. The company puts it right.'], ['Report at once that the three people stole money', 'Took a weakness for a fraud.', 'Nothing is known yet about the use of the logins.']),
  scene('The auditor studies how the limit for payments is set and finds ₹ 5 lakh, as in the written policy. What has been shown by this inspection?', 'The limit is set as it should be on the day of the test', 'For the rest of the year, evidence is needed that nobody changed the setting.', ['The limit was the same on each day of the year', 'Drew too much from one look.', 'It may have been raised for a week in between.'], ['Each payment of the year was a proper one', 'Mixed up the limit with the payments.', 'A payment below the limit can be false too.'], ['The policy is a good one for this company', 'Judged the policy and not the setting.', 'The inspection compared two figures.']),
  scene('On a test copy, the program accepts a sale to a customer whose credit limit is used up. The manual says that such a sale is refused. What has the auditor found?', 'The control does not work as it is described', 'Sales above the limit may have been made all year. More work on old debts and on their value follows.', ['The manual is right, so the test must be wrong', 'Trusted paper more than the test.', 'What the program does counts, and not what is written.'], ['The customer has paid, so the limit does not matter', 'Added a fact that is not given.', 'Nothing was said about a payment.'], ['The control works, as the program gave a result', 'Took any result for a good one.', 'The result should have been a refusal.']),
];
const testScenes = sceneTemplate({ id: 'U07.how-to-test-the-control', conceptId: 'c5', difficulty: 'medium', scenes: TESTS, hints: ['How far can this test be trusted, and what would make it stronger?'] });

export const systemTemplates = asTwoMarks(parts, environment, controls, weak, checksIn, missing, checkDigit, caats, toolsTf, four, testScenes);
