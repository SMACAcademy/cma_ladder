/** D03 templates, first half: ways of processing (c1), functions (c2), classification (c3), organising (c4) and uses in finance (c5). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  RUPEES, classifyTemplate, err, fact, factTemplate, figureTemplate, item, orderTemplate, pickTemplate, rupees, sceneTemplate, statementsTemplate, sum, tfTemplate, twoMarks,
  type Chain, type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c1

const way = classifyTemplate({
  id: 'D03.which-way-of-processing',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    hand: { label: 'Manual processing', means: 'In manual processing people do the work with pen, paper and their heads.' },
    machine: { label: 'Mechanical processing', means: 'In mechanical processing simple machines help, such as a typewriter or a punched-card counter. There is no computer.' },
    batch: { label: 'Electronic processing in batches', means: 'In batch processing a computer collects entries and works through them together at a set time.' },
    real: { label: 'Electronic processing in real time', means: 'In real-time processing a computer deals with each entry at once, so that the result is up to date.' },
  },
  ask: 'Which way of processing data is this?',
  hints: ['Is there a computer? If so, does it work entry by entry at once, or on a pile at a set time?'],
  items: [
    item('A shopkeeper adds up the day’s credit sales in a notebook.', 'hand', 'machine', 'Only pen, paper and head are used.'),
    item('Clerks count votes by sorting slips into heaps and noting the numbers on a sheet.', 'hand', 'machine', 'People sort and count without any machine.'),
    item('A storekeeper writes each issue on a bin card and works out the balance.', 'hand', 'batch', 'The storekeeper does the arithmetic.'),
    item('In 1890 a census was counted by machines that sensed holes punched in cards.', 'machine', 'batch', 'The holes were counted by a machine long before there were computers.'),
    item('A cashier of 1960 adds bills on a hand-cranked adding machine.', 'machine', 'hand', 'A simple machine helps with the adding.'),
    item('Letters of a society are typed on a typewriter and copied on a hand press.', 'machine', 'hand', 'Simple machines help with writing and copying.'),
    item('A payroll program works out the wages of all 3,000 workers on the last night of the month.', 'batch', 'real', 'The entries of the month are worked through together at a set time.'),
    item('A power company collects meter readings for 30 days and prints all bills in one run.', 'batch', 'real', 'The bills are made together, not one by one as readings come in.'),
    item('The receipts of the day wait in a file, and the computer posts them all to the ledger at 6 p.m.', 'batch', 'real', 'The receipts wait and are then dealt with together.'),
    item('A cash machine checks the balance and reduces it as the notes come out.', 'real', 'batch', 'The balance is up to date at every moment.'),
    item('A railway site marks a seat as taken the moment a ticket is paid for.', 'real', 'batch', 'If it waited, the same seat could be sold twice.'),
    item('The till of a shop lowers the stock figure in the system with every pack scanned.', 'real', 'batch', 'Each sale changes the record at once.'),
  ],
});

const PROCESS: Fact[] = [
  fact('Data processing turns raw data into something that people can use.', 'Data processing means storing data without changing them.', 'It takes in data, works on them and gives out a result.'),
  fact('Batch processing suits work that can wait, such as a monthly payroll.', 'Batch processing suits work that cannot wait, such as booking a seat.', 'In a batch the entries wait until a set time.'),
  fact('Real-time processing suits work in which an old figure would do harm, such as a bank balance at a cash machine.', 'Real-time processing is needed for every task in accounts.', 'It keeps the figure up to date, but it costs more, and many tasks can wait.'),
  fact('Data were processed by hand for ages before there were machines.', 'Data processing began with the computer.', 'Accounts were kept in books long before. The computer only does it faster.'),
  fact('If wrong data go in, processing gives a wrong result, however fast the computer is.', 'A fast computer puts wrong data right by itself.', 'A machine works on what it is given.'),
  fact('Sorting puts data in an order without changing the values.', 'Sorting changes the values of the data.', 'Bills arranged by date have the same amounts as before.'),
  fact('Validation comes before totals are drawn, so that errors do not enter them.', 'Validation comes after the report has gone out, to save time.', 'A wrong entry spoils every total that contains it.'),
  fact('A summary leaves out detail on purpose.', 'A good summary keeps every single entry.', 'Its use lies in showing the main points of many entries.'),
  fact('One set of data can be sorted in different ways for different users.', 'A set of data has one right order, for whatever use.', 'The cashier wants bills by due date, and the buyer wants them by supplier.'),
];
const truth = factTemplate({ id: 'D03.true-of-processing', conceptId: 'c1', difficulty: 'easy', about: 'data processing', facts: PROCESS, hints: ['Think of a payroll, a cash machine and a pile of bills.'] });
const truthTf = tfTemplate({ id: 'D03.tf-processing', conceptId: 'c2', difficulty: 'easy', facts: PROCESS.slice(3), hints: ['What goes in, what is done, and what comes out?'] });

// ---------------------------------------------------------------- c2

const job = classifyTemplate({
  id: 'D03.which-function-of-processing',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    valid: { label: 'Validation', means: 'Validation makes sure that data are correct and fit for use.' },
    sort: { label: 'Sorting', means: 'Sorting puts items in an order, for example by date or by size.' },
    summary: { label: 'Summarisation', means: 'Summarisation reduces many entries to a few main figures.' },
    aggregate: { label: 'Aggregation', means: 'Aggregation brings data from several places together in one.' },
    analyse: { label: 'Analysis', means: 'Analysis looks into data for patterns, causes and meaning.' },
    report: { label: 'Reporting', means: 'Reporting sets the results before those who need them.' },
    group: { label: 'Classification', means: 'Classification puts items into groups of the same kind.' },
  },
  conventions: ['Take summarisation as reducing many entries of one set to a few figures, and aggregation as bringing data from several places together.'],
  ask: 'Which function of data processing is this?',
  hints: ['Is something checked, ordered, shortened, joined, explained, shown or grouped?'],
  items: [
    item('The system refuses a bill dated 31 June.', 'valid', 'analyse', 'A date that does not exist is kept out.'),
    item('Before the payroll is run, a program looks for workers with more than 24 hours in a day.', 'valid', 'analyse', 'Impossible entries are looked for before use.'),
    item('Debtors are listed from the largest balance to the smallest.', 'sort', 'group', 'The balances are put in order of size.'),
    item('Vouchers are arranged by date.', 'sort', 'group', 'The vouchers are put in order of time.'),
    item('The 9,000 sales of a shop in May are reduced to a total and an average.', 'summary', 'aggregate', 'Many entries of one set become two figures.'),
    item('A register of 400 loans is boiled down to five totals.', 'summary', 'aggregate', 'The detail is reduced to its main points.'),
    item('Files from 30 branches are brought together into one file for the head office.', 'aggregate', 'summary', 'Data from several places come together.'),
    item('Figures from the bank, the stores and the payroll are joined in one table.', 'aggregate', 'summary', 'Several sources are combined.'),
    item('An accountant finds that costs rise whenever a certain machine stops.', 'analyse', 'summary', 'A pattern and a likely cause are looked for.'),
    item('The team studies why sales in the east fell while they rose elsewhere.', 'analyse', 'report', 'It looks for a reason.'),
    item('Every Monday the plant head gets a page with last week’s output and waste.', 'report', 'summary', 'The result is laid before the person who needs it.'),
    item('The yearly results are shown to the lenders in tables and charts.', 'report', 'analyse', 'Results are presented to their readers.'),
    item('Expenses are put under the heads material, labour and overhead.', 'group', 'sort', 'Items of the same kind go into one group.'),
    item('Customers are divided into retail, wholesale and export.', 'group', 'sort', 'Each customer goes into a group.'),
  ],
});

const TOTALS: Scene[] = [
  {
    stem: 'Each of 12 depots sends a file of its sales. The head office wants to know the total, and which depot to visit. In which order do the functions make sense?',
    correct: 'Validate, aggregate, sort by sales, report',
    wrong: [
      err('Report, validate, aggregate, sort by sales', 'Began with the end.', 'A report made first has nothing to show, and errors would be found too late.', true),
      err('Aggregate, report, sort by sales, validate', 'Checked last of all.', 'By then wrong entries have entered the total and the report.'),
      err('Sort by sales, report, validate, aggregate', 'Put the depots in order before the files were joined.', 'The depots can be compared only when all files are together.'),
    ],
    why: 'Entries are checked first, the files are then joined, the depots are ranked, and the result is shown.',
  },
  {
    stem: 'A cashier wants to pay the bills that fall due first. All bills are correct and stand in one list. Which function helps most?',
    correct: 'Sorting by due date',
    wrong: [
      err('Grouping by kind of goods', 'Grouped by a fact that does not matter here.', 'The kind of goods says nothing about the date of payment.', true),
      err('Reducing the list to a total', 'Shortened the list.', 'A total does not show which bill comes first.'),
      err('Joining it with last year’s list', 'Added old bills.', 'They have been paid long ago.'),
    ],
    why: 'Bills in the order of their due dates show at the top what has to be paid first.',
  },
  {
    stem: 'A report shows total wages of ₹ 42.9 lakh, although the true figure is ₹ 42 lakh. One worker was entered with 1,000 hours in place of 100. Which function failed?',
    correct: 'Validation',
    wrong: [
      err('Reporting', 'Blamed the last step.', 'The report shows faithfully what it was given.', true),
      err('Sorting', 'Blamed the order.', 'The order of the workers does not change the total.'),
      err('Classification', 'Blamed the groups.', 'The worker may stand in the right group, but with the wrong hours.'),
    ],
    why: 'A check on the highest number of hours possible in a month would have caught the entry.',
  },
  {
    stem: 'A sales head gets a list of 80,000 sales every week and never reads it. What would help first?',
    correct: 'A summary by product and region',
    wrong: [
      err('The same list, printed twice a week', 'Sent more of what is not read.', 'The trouble is the length, not the number of copies.', true),
      err('A list with more columns', 'Added detail.', 'It would be harder still to read.'),
      err('The same list in order of time', 'Changed the order only.', 'There would still be 80,000 lines.'),
    ],
    why: 'The reader needs the main figures. Reducing the detail to totals gives them.',
  },
  {
    stem: 'A hospital counts its patients by illness. One clerk writes “sugar”, another “diabetes”. What will go wrong if nobody steps in?',
    correct: 'One illness will be counted as two groups',
    wrong: [
      err('The total number of patients will be too high', 'Took a split for a double count.', 'Each patient is still counted once.', true),
      err('The patients will be sorted by age', 'Named a step that nobody took.', 'The words have nothing to do with age.'),
      err('The count will stop with an error', 'Trusted the computer to notice.', 'For a computer they are simply two different words.'),
    ],
    why: 'Groups can be counted only if the same thing has the same name everywhere.',
  },
  {
    stem: 'A bank’s fraud check runs once a night on all card payments of the day. Thieves empty stolen cards within an hour. What should change?',
    correct: 'The check should run in real time',
    wrong: [
      err('The check should run twice a night', 'Stayed with batches.', 'The money would still be gone before the evening.', true),
      err('The payments should be sorted by amount', 'Changed the order of a late check.', 'The check would still come too late.'),
      err('The report should go to more people', 'Changed the readers.', 'More readers do not make it faster.'),
    ],
    why: 'When harm is done within minutes, each payment has to be checked as it comes in.',
  },
  {
    stem: 'A firm moves its payroll, which runs once a month, to a costly real-time system. What is a fair remark?',
    correct: 'A batch run would do, as wages are due once a month',
    wrong: [
      err('Real time is needed, as wages are important', 'Took importance for urgency.', 'The figures are wanted on one day of the month.', true),
      err('A payroll should be worked out by hand', 'Went back too far.', 'A computer does it faster and with fewer slips.'),
      err('Real time makes wrong hours right', 'Expected speed to correct errors.', 'Wrong entries only do their harm sooner.'),
    ],
    why: 'Real-time work costs more. It pays only where an old figure would do harm.',
  },
  {
    stem: 'An owner sees that the total wages of the year rose by 9%. Which further step would show why?',
    correct: 'Analysis by number of workers, hours and rates',
    wrong: [
      err('A check that the total was added correctly', 'Checked the sum again.', 'A correct sum does not explain the rise.', true),
      err('A list of all pay slips in order of name', 'Changed the order.', 'Names in order show no cause.'),
      err('A report of the same total to more managers', 'Told more people.', 'They would ask the same question.'),
    ],
    why: 'A total tells what happened. Splitting it into its parts shows which of them moved.',
  },
  {
    stem: 'The sales files of five branches are to be joined. Branch 3 writes amounts in thousands of rupees, the others in rupees. What must be done before the files are joined?',
    correct: 'Bring the amounts of Branch 3 to rupees',
    wrong: [
      err('Leave Branch 3 out of the file', 'Dropped good data.', 'The sales of Branch 3 are real. Only their unit differs.', true),
      err('Join the files and divide the total by five', 'Hoped that an average would help.', 'The total would be wrong already.'),
      err('Arrange the branches in order of sales', 'Compared figures in different units.', 'Branch 3 would seem a thousand times too small.'),
    ],
    why: 'Figures can be added only in the same unit. The check for this belongs to validation, before aggregation.',
  },
  {
    stem: 'A clerk arranges 500 bills by amount and says that they have now been classified. What is a fair reply?',
    correct: 'They have been sorted, since no groups were formed',
    wrong: [
      err('They have been summarised, since the list is clearer', 'Took clearer for shorter.', 'All 500 bills are still there.', true),
      err('They have been validated, since each was looked at', 'Took handling for checking.', 'Nobody compared the bills with anything.'),
      err('They have been aggregated, since all lie in one list', 'Took one list for a joining of sources.', 'The bills came from one pile and still form one.'),
    ],
    why: 'Sorting gives an order. Classification would put the bills into groups, for example by kind of expense.',
  },
];
const pickJob = sceneTemplate({ id: 'D03.what-the-data-need', conceptId: 'c2', difficulty: 'complex', scenes: TOTALS, hints: ['What does the user need, and which step would give it?'] });

// ---------------------------------------------------------------- c3

const basis = pickTemplate({
  id: 'D03.basis-of-classification',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    content: { label: 'By content', means: 'The file is read to see what is in it.', chosen: 'Chose a case in which the file itself is read.' },
    context: { label: 'By context', means: 'The facts around the file decide, such as where, when and by which program it was made.', chosen: 'Chose a case that rests on the facts around the file.' },
    user: { label: 'By user', means: 'A person who knows the file marks it.', chosen: 'Chose a case in which a person marks the file.' },
  },
  asks: {
    content: 'Data can be classified for safety by content, by context or by user. Which of these is classification by content?',
    context: 'Data can be classified for safety by content, by context or by user. Which of these is classification by context?',
    user: 'Data can be classified for safety by content, by context or by user. Which of these is classification by user?',
  },
  hints: ['What decides: the words inside the file, the facts around it, or the judgement of a person?'],
  items: [
    item('A program searches files for 16-digit card numbers and marks them', 'content', 'context', 'What stands in the file decides.'),
    item('Every e-mail is scanned for the word “salary” and marked if it is found', 'content', 'user', 'The words inside are read.'),
    item('Scanned papers are read by a program, and those with a tax number are locked', 'content', 'context', 'The file is opened and read for a certain kind of content.'),
    item('All files made by the payroll program are treated as confidential', 'context', 'content', 'The program that made the file decides, not its words.'),
    item('Whatever is saved in the folder of the legal department is locked', 'context', 'user', 'The place where the file lies decides.'),
    item('Files made in the week before the results are announced are kept secret', 'context', 'content', 'The time at which the file was made decides.'),
    item('The author of a report picks “for internal use” from a list before saving', 'user', 'context', 'A person who knows the report decides.'),
    item('A manager looks at each contract and stamps some of them “secret”', 'user', 'content', 'The manager’s judgement decides.'),
    item('Staff mark their own letters as open or confidential', 'user', 'context', 'The writers decide.'),
  ],
});

const LEVEL_NOTE = 'Levels: low risk, if the data are open to the public; moderate risk, if they are for use inside the firm and a leak would do limited harm; high risk, if a leak would badly hurt people or the firm.';
const level = pickTemplate({
  id: 'D03.level-of-risk',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    low: { label: 'Low risk', means: 'The data are open to the public.', chosen: 'Chose data that anybody may see.' },
    mid: { label: 'Moderate risk', means: 'A leak would do limited harm.', chosen: 'Chose data for use inside, where a leak would do limited harm.' },
    high: { label: 'High risk', means: 'A leak would badly hurt people or the firm.', chosen: 'Chose data whose leak would do grave harm.' },
  },
  asks: { low: 'Which of these belongs to the level of low risk?', mid: 'Which of these belongs to the level of moderate risk?', high: 'Which of these belongs to the level of high risk?' },
  conventions: [LEVEL_NOTE],
  hints: ['Suppose that a rival or a thief reads it tomorrow. How bad would that be?'],
  items: [
    item('The price list on the company’s website', 'low', 'mid', 'It is meant for everybody.'),
    item('A press note on the opening of a new shop', 'low', 'mid', 'It has been given to the newspapers.'),
    item('The published accounts of a listed company', 'low', 'high', 'Anybody may read them.'),
    item('An advertisement for a job', 'low', 'mid', 'It is meant to be read by outsiders.'),
    item('The telephone list of the offices, for staff only', 'mid', 'low', 'It is for use inside, but a leak would do little harm.'),
    item('The minutes of a meeting on the canteen menu', 'mid', 'low', 'They are not for outsiders, though they hold no grave secret.'),
    item('The duty chart of the reception desk', 'mid', 'high', 'It is an internal paper of little value to others.'),
    item('Card numbers and PINs of customers', 'high', 'mid', 'A thief could empty their accounts.'),
    item('Medical records of the staff', 'high', 'mid', 'A leak would hurt the people concerned, and it cannot be undone.'),
    item('Plans to buy a rival, not yet announced', 'high', 'mid', 'A leak could ruin the plan and move share prices.'),
    item('Passwords of the accounting system', 'high', 'mid', 'Whoever has them can read and change the accounts.'),
  ],
});

const CLASS: Fact[] = [
  fact('Data are classified so that each group gets the protection that it needs.', 'Data are classified so that all of them get the same protection.', 'Locks cost money and slow down work, so the strongest are kept for the data that need them.'),
  fact('Before writing rules, a firm should find out what data it holds and where they lie.', 'A firm can write rules for its data without knowing what data it holds.', 'Data that nobody knows of are protected by nobody.'),
  fact('The class of data can change with time.', 'Once data have been classified, their class never changes.', 'Results are secret until they are announced, and open to all afterwards.'),
  fact('Classification by a program is quick, but it can misread a file.', 'Classification by a program is never wrong.', 'A 16-digit order number may look like a card number.'),
  fact('Classification by users relies on their knowledge and care.', 'Classification by users needs no training of the users.', 'A writer who does not know the levels will mark the file wrongly.'),
  fact('Clear classes help a firm to show that it follows the law on personal data.', 'Classification is a matter of taste and has nothing to do with the law.', 'A firm can protect personal data only if it knows where they are.'),
  fact('A few levels that everybody understands work better than many fine ones.', 'The more levels there are, the better staff will use them.', 'Staff who cannot tell the levels apart will choose at random.'),
];
const klass = factTemplate({ id: 'D03.true-of-classification', conceptId: 'c3', difficulty: 'medium', about: 'the classification of data for safety', facts: CLASS, hints: ['The aim is the right lock for each kind of data.'] });

const CHAINS: Chain[] = [
  { scene: 'A company wants to classify its data for safety.', steps: ['List what data the company holds and where they lie', 'Decide on the levels in the light of the list', 'Put the data on the list under the levels', 'Lock each group as its level asks for', 'Check from time to time whether the locks still fit'], why: 'Levels are drawn up for data that are known, data are put under levels that exist, and a lock follows the level.' },
  { scene: 'A college wants to know its unpaid fees by course.', steps: ['Take in the receipts of every counter', 'Throw out receipts that were entered twice', 'Set the receipts that remain against the fees due from each student', 'Add up the unpaid amounts by course', 'Send the totals to the heads of the courses'], why: 'Double receipts must go before amounts are compared, and the totals rest on the amounts found unpaid.' },
  { scene: 'A dairy pays its farmers by the quality of the milk.', steps: ['Test a sample of each can', 'Note the fat found in the sample beside the farmer’s name', 'Give each can a grade by the fat noted', 'Work out the pay from litres and grade', 'Pay the farmers and hand them a slip that shows the pay'], why: 'The grade follows from the test, the pay from the grade, and the slip shows the pay.' },
  { scene: 'A chain of shops wants to reward its ten best cashiers.', steps: ['Collect the records of all tills', 'Remove training entries from the records', 'Work out for each cashier the errors per 1,000 bills that remain', 'Arrange the cashiers by this rate', 'Invite the first ten on the list'], why: 'Training entries would spoil the rate, and the list can be drawn up only from the rates.' },
  { scene: 'A society wants to print a directory of its members.', steps: ['Ask each member for name, trade and phone number', 'Give each trade one name, where members wrote it in several ways', 'Group the members by these trade names', 'Within each trade, arrange them by name', 'Print the pages and post them'], why: 'Members of one trade come together only when the trade has one name, the order by name is made inside the trades, and pages are printed when the order stands.' },
];
const order = orderTemplate({ id: 'D03.order-of-processing-steps', conceptId: 'c4', difficulty: 'complex', chains: CHAINS, hints: ['Which step uses the result of another?'] });

// ---------------------------------------------------------------- c4

const HEADS = [
  ['Travel', 'Travel advance', 'Office rent', 'Postage'], ['Repairs', 'Repairs, owner’s car', 'Power', 'Insurance'], ['Power', 'Power deposit', 'Wages', 'Stationery'], ['Freight inward', 'Freight outward', 'Cleaning', 'Telephone'],
] as const;
const collect = figureTemplate({
  id: 'D03.total-of-one-head',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [head, twin, x, y] = rng.pick(HEADS);
    const amt = () => rng.step(800, 9600, 100);
    const own = [amt(), amt(), amt()];
    const other = [amt(), amt(), amt(), amt()] as const;
    const rows: [string, number][] = [[head, own[0] as number], [x, other[0]], [head, own[1] as number], [twin, other[1]], [y, other[2]], [head, own[2] as number], [x, other[3]]];
    if (new Set(rows.map((r) => r[1])).size < rows.length) return null;
    const mixed = rng.shuffle(rows);
    const mine = mixed.filter((r) => r[0] === head).map((r) => r[1]) as [number, number, number];
    const answer = sum(mine);
    const lastTwo = answer - mine[2];
    return {
      text: `Seven vouchers of one day are listed as they came in. What will the total under the head “${head}” be when they are classified by head?`,
      tables: [table(['Voucher', 'Head of expense', 'Amount'], mixed.map((r, i) => [`V${i + 1}`, r[0], rupees(r[1])]))],
      hints: ['Pick out every voucher with exactly this head, then add.'],
      working: [{ title: `Vouchers under “${head}”`, text: mixed.flatMap((r, i) => (r[0] === head ? [`V${i + 1}: ${rupees(r[1])}`] : [])).join('; ') }, { title: 'Total', text: `${mine.map(rupees).join(' + ')} = ${rupees(answer)}` }],
      explanation: `Three vouchers belong to “${head}”, and they add up to ${rupees(answer)}. “${twin}” is a head of its own.`,
      answer,
      errors: [
        err(answer + other[1], `Counted “${twin}” as well.`, 'It has a name of its own and is another kind of item.', true),
        err(lastTwo, 'Missed the last voucher of this head.', 'The whole list has to be gone through.'),
        err(answer - mine[0], 'Missed the first voucher of this head.', 'The whole list has to be gone through.'),
        err(answer + other[2], `Counted “${y}” as well.`, 'It belongs to another head.'),
        err(lastTwo + other[1], `Took “${twin}” in place of the last voucher.`, 'The two heads are different.'),
      ],
    };
  },
  check: (q) => {
    const head = /head “(.+?)”/.exec(q.prompt.text)?.[1];
    return (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + (r[1] === head ? Number((r[2] ?? '').replace(/[^\d]/g, '')) : 0), 0);
  },
});

const ORGANISE: Fact[] = [
  fact('Data that are well organised can be found and compared quickly.', 'Organising data adds new facts to them.', 'Organising only gives them an order in which they are easy to use.'),
  fact('A distribution shows how often each value, or group of values, comes up.', 'A distribution shows how data are sent to different users.', 'In statistics the word stands for the pattern of the values.'),
  fact('The shape of a distribution shows where most values lie and how far they spread.', 'The shape of a distribution shows only the highest value.', 'One look tells the centre, the spread and whether one side has a long tail.'),
  fact('A few very large incomes give the distribution of incomes a long tail to the right.', 'A few very large incomes make the distribution of incomes symmetrical.', 'Most people earn modest sums, and a few earn very much.'),
  fact('With a long tail to the right, the mean usually lies above the median.', 'With a long tail to the right, the mean usually lies below the median.', 'The few large values pull the mean up, while the median hardly notices them.'),
  fact('A count can take only whole values, so its distribution is discrete.', 'A count can take any value, so its distribution is continuous.', 'There can be 3 or 4 defaults, but not 3.6.'),
  fact('A time or a weight can take any value in a range, so its distribution is continuous.', 'A time or a weight takes only whole values, so its distribution is discrete.', 'A wait may last 3.62 minutes. Rounding is done by us, not by the wait.'),
];
const organise = factTemplate({ id: 'D03.true-of-organising-data', conceptId: 'c4', difficulty: 'medium', about: 'organising data and distributions', facts: ORGANISE, hints: ['Picture bars that show how often each value comes up.'] });

// ---------------------------------------------------------------- c5

const use = classifyTemplate({
  id: 'D03.which-use-in-finance',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    risk: { label: 'Risk analytics', means: 'Risk analytics measures how likely a loss is, and how large it may be.' },
    fraud: { label: 'Detection of fraud and of odd entries', means: 'Here entries that do not fit the usual pattern are picked out.' },
    segment: { label: 'Customer segmentation', means: 'Segmentation divides customers into groups that behave alike.' },
    personal: { label: 'Personalised service', means: 'A personalised service fits one customer’s own needs and habits.' },
    trade: { label: 'Algorithmic trading', means: 'In algorithmic trading a program places buy and sell orders by fixed rules.' },
    future: { label: 'Prediction of future figures', means: 'Here past data are used to estimate a figure of the future.' },
  },
  ask: 'Which use of data in finance is this?',
  hints: ['Is a loss measured, an odd entry caught, a group formed, one person served, an order placed, or a future figure estimated?'],
  items: [
    item('From past loans a bank works out how much it may lose on its home loans in a bad year.', 'risk', 'future', 'The size of a possible loss is measured.'),
    item('A lender gives each applicant a score for the chance of not paying back.', 'risk', 'segment', 'The chance of a loss is measured.'),
    item('A card used in Chennai at 10:00 and in Delhi at 10:20 is blocked.', 'fraud', 'risk', 'The two payments do not fit together.'),
    item('A program lists journal entries passed on a Sunday night for round amounts.', 'fraud', 'risk', 'Entries off the usual pattern are picked out.'),
    item('An insurer finds five types of customers, from young families to pensioners.', 'segment', 'personal', 'Customers who behave alike are put in one group.'),
    item('A broker divides clients into frequent traders, savers and people who hardly log in.', 'segment', 'personal', 'Groups are formed by behaviour.'),
    item('An app tells Meena, from Meena’s own past bills, that the heater must have been left on.', 'personal', 'segment', 'The message rests on the habits of one person.'),
    item('A bank offers Arjun a travel card in the week in which Arjun books flights.', 'personal', 'segment', 'The offer follows what one customer does.'),
    item('A program buys a share whenever its price rises above the average of 50 days.', 'trade', 'future', 'Orders are placed by a rule, without a person.'),
    item('A large order is cut by a computer into 400 small ones, sent out through the day.', 'trade', 'risk', 'The program places the orders by fixed rules.'),
    item('From five years of sales a firm estimates its cash receipts for next quarter.', 'future', 'risk', 'A figure of the future is estimated from the past.'),
    item('A mutual fund estimates how many units will be redeemed next month.', 'future', 'trade', 'The past is used to foresee next month.'),
  ],
});

const USES: Fact[] = [
  fact('A program for trading can lose money faster than a person.', 'A program for trading cannot lose money, as it has no feelings.', 'It follows its rule even when the rule does not fit the market.'),
  fact('An entry that a program finds odd may still be right.', 'An entry that a program finds odd is a fraud.', 'Odd means unusual. A check has to show the reason.'),
  fact('Segments let a firm treat groups of customers differently for a sound reason.', 'Segments are formed so that every customer gets the same offer.', 'If all got the same, there would be no need for groups.'),
  fact('Forecasts from past data assume that the future will be somewhat like the past.', 'Forecasts from past data hold whatever happens in the future.', 'A new tax or a flood is not in the old figures.'),
  fact('Customer data collected in one place help every department to give the same answer.', 'Customer data should be kept apart by each department, so that nobody sees the whole.', 'A customer does not want to explain the same matter four times.'),
  fact('Data processed in real time let a bank stop a doubtful payment before the money is gone.', 'Data processed in real time matter only after the month has ended.', 'The gain lies in acting at once.'),
];
const mix = statementsTemplate({ id: 'D03.statements-on-processing', conceptId: 'c5', difficulty: 'complex', about: 'data processing and its uses in finance', facts: [...USES, ...PROCESS.slice(1, 7), ...CLASS.slice(1, 5)], hints: ['Test each statement on a bank or a shop that you know.'] });

export const processTemplates: Template[] = [way, truth, truthTf, job, pickJob, basis, level, klass, order, collect, organise, use, mix].map((t) => twoMarks(t as Template) as Template);
