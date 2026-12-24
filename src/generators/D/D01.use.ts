/** D01 templates, second half: digitisation and its phases (c6), from data to a decision (c7) and what good information makes possible (c8). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  COUNT, classifyTemplate, count, err, exact, fact, factTemplate, figureTemplate, grab, item, orderTemplate, sceneTemplate, statementsTemplate, twoMarks, val,
  type Chain, type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c6

const DIGITAL: Fact[] = [
  fact('Digitisation turns records on paper, film or tape into a form that a computer can store and process.', 'Digitisation means writing paper records again by hand in a new register.', 'The aim is a digital copy that machines can read.'),
  fact('Several people can use one digitised record at the same time, even in different towns.', 'Only one person at a time can use a digitised record, as with a paper file.', 'A copy on a network can be opened from many places at once.'),
  fact('A digitised record can help to preserve an old document, since the original is handled less.', 'Digitising an old document always means that the original is destroyed.', 'People can work from the copy, and the original can rest.'),
  fact('Back-up copies of digitised records can be kept in another place against fire or flood.', 'Digitised records need no back-up, since they cannot be lost.', 'Disks fail and files are deleted by mistake. A copy elsewhere brings the records back.'),
  fact('A digitised record is easy to find only if it is indexed well.', 'A digitised record can be found easily even if nobody has given it a name or a label.', 'A search works on names, dates and labels. Without them a scan is one picture among thousands.'),
  fact('Digitising saves storage space, but the scans still need care, security and upkeep.', 'Once records are digitised, no more money need be spent on them.', 'Storage, access rights and changes of file format go on for as long as the records are kept.'),
  fact('Not every record of an organisation is worth digitising.', 'A good project digitises every paper in the organisation, whatever its use.', 'The cost has to be earned back in use or in safety, so records are chosen by content and likely use.'),
  fact('A scan is a picture. Text recognition is needed before its words can be searched.', 'Every scan can be searched word by word as soon as it is saved.', 'Software for optical character recognition (OCR) turns the picture of letters into text.'),
  fact('Digitised records fit in more easily with the other computer systems of a business.', 'Digitised records have to be kept apart from the other computer systems of a business.', 'A scanned bill can, for example, be linked to its entry in the accounts.'),
];
const digital = factTemplate({ id: 'D01.true-of-digitisation', conceptId: 'c6', difficulty: 'easy', about: 'digitising records', facts: DIGITAL, hints: ['Compare a paper file in a cupboard with a file on a network.'] });

const phase = classifyTemplate({
  id: 'D01.which-phase-of-a-digitisation-project',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    justify: { label: 'Justification', means: 'This phase asks whether the project is worth doing at all: its value, cost and risk.' },
    assess: { label: 'Assessment', means: 'This phase chooses the records to be digitised and finds out what machines and people are needed.' },
    plan: { label: 'Planning', means: 'This phase settles the method, the technical standards, the schedule and who will do the work.' },
    work: { label: 'Digitisation activities', means: 'This phase does the work: scanning, checking, editing and storing.' },
    care: { label: 'Care of the records', means: 'This phase looks after the finished records: access rights, classification and upkeep.' },
    review: { label: 'Evaluation', means: 'This phase judges the finished project and draws lessons for the next one.' },
  },
  conventions: ['The six phases are: justification, assessment, planning, digitisation activities, care of the records, evaluation. Assessment finds out which records to take and what they need. Planning settles the method, the standards and the dates.'],
  ask: 'To which phase of a digitisation project does this work belong?',
  hints: ['Is it before the decision, before the start, during the work, or after it?'],
  items: [
    item('A note to the board sets the yearly saving in rent and search time against the cost of the whole idea.', 'justify', 'plan', 'The question is still whether to do it.'),
    item('The trustees ask what the museum would gain from digital copies, and whether it can afford them.', 'justify', 'assess', 'Value and means are weighed before anything is chosen or planned.'),
    item('Staff go through the store and decide which files are to be scanned and which are not.', 'assess', 'plan', 'The records are being chosen by content and use.'),
    item('A list is drawn up of the scanners, software and staff that the chosen files will need.', 'assess', 'plan', 'The needs of the chosen records are being found out. The method and the dates come later.'),
    item('It is settled that an outside agency will do the scanning, in monthly batches and at a fixed image quality.', 'plan', 'assess', 'Method, schedule and technical standard are being fixed.'),
    item('The team writes down who does what by which date, and what is done if a scanner breaks down.', 'plan', 'work', 'Dates, duties and risks are arranged before the start.'),
    item('Pages are scanned, and a first check finds the blurred ones.', 'work', 'review', 'Scanning and the check of its output are part of the work itself.'),
    item('Images are cropped, given a title and date, and loaded into the store after a second check.', 'work', 'care', 'Editing, labelling and storing complete the work on each page.'),
    item('It is decided which departments may open the scanned salary files.', 'care', 'plan', 'Rights of access belong to the care of finished records.'),
    item('Two years later, files in an old format are changed to a new one so that they can still be opened.', 'care', 'work', 'It is upkeep of records that already exist.'),
    item('Six months after the end, search times are compared with those promised at the start.', 'review', 'care', 'The result is held against the aim.'),
    item('Users are asked what went wrong, so that the next project can be run better.', 'review', 'care', 'Lessons are being drawn from the project as a whole.'),
  ],
});

/** Pages by scanner, with a share that has to be scanned twice. */
const days = figureTemplate({
  id: 'D01.days-to-scan-the-records',
  conceptId: 'c6',
  difficulty: 'medium',
  format: { ...COUNT, text: (n) => `${count(n)} days`, roundingNote: 'Times in the options are rounded to the nearest whole day.' },
  build(rng) {
    const machines = rng.int(2, 6);
    const rate = rng.pick([200, 250, 300, 400, 500]);
    const hours = rng.pick([6, 7, 8]);
    const again = rng.pick([4, 5, 8, 10, 12]);
    const pagesIn = (x: number) => (x * machines * rate * hours * 100) / (100 + again);
    const fit = Array.from({ length: 49 }, (_, i) => i + 12).filter((x) => exact(pagesIn(x)) && Math.round(pagesIn(x)) % 100 === 0);
    if (fit.length === 0) return null;
    const d = rng.pick(fit);
    const scans = d * machines * rate * hours;
    const p = Math.round(pagesIn(d));
    const daily = machines * rate * hours;
    return {
      text: 'An insurance office plans to digitise its old claim files. How many working days will the scanning take?',
      tables: [table(['Particulars', 'Figure'], [['Pages to be scanned', count(p)], ['Scanners at work', String(machines)], ['Pages an hour for each scanner', String(rate)], ['Working hours a day', String(hours)], ['Pages that must be scanned a second time', `${again}%`]])],
      conventions: ['The percentage is taken on the pages to be scanned. No page is scanned a third time.'],
      hints: ['How many scans are needed in all, with the repeats?', 'Then find how many scans all the machines do in a day.'],
      working: [
        { title: 'Scans needed', text: `${count(p)} + ${again}% of ${count(p)} = ${count(scans)}` },
        { title: 'Scans a day', text: `${machines} × ${rate} × ${hours} = ${count(daily)}` },
        { title: 'Days', text: `${count(scans)} ÷ ${count(daily)} = ${d}` },
      ],
      explanation: `${count(scans)} scans at ${count(daily)} a day take ${d} days.`,
      answer: d,
      errors: [
        err(p / daily, 'Left out the pages that are scanned twice.', 'Each repeat takes machine time as well.', true),
        err((p * (1 - again / 100)) / daily, 'Took the repeats off instead of adding them.', 'Repeats add to the work.'),
        err(scans / (rate * hours), 'Worked with one scanner only.', `The ${machines} scanners work at the same time.`),
        err(scans / (machines * rate * 24), 'Let the scanners run for 24 hours a day.', `The office works ${hours} hours a day.`),
        err((p * (1 + (2 * again) / 100)) / daily, 'Counted each repeated page twice more.', 'A repeated page needs one extra scan, not two.'),
      ],
    };
  },
  check: (q) => {
    const again = val(q, 'Pages that must be scanned a second time');
    return (val(q, 'Pages to be scanned') * (100 + again)) / 100 / val(q, 'Scanners at work') / val(q, 'Pages an hour for each scanner') / val(q, 'Working hours a day');
  },
});

/** A sample tells how many faulty scans to expect in the whole lot, and what is left after a repeat. */
const sample = figureTemplate({
  id: 'D01.faulty-scans-expected',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const n = rng.pick([200, 250, 400, 500]);
    const bad = rng.int(6, 24);
    const lot = rng.step(20_000, 90_000, 1000);
    const cured = rng.pick([60, 70, 75, 80, 90]);
    const all = (lot * bad) / n;
    const left = (all * (100 - cured)) / 100;
    if (!exact(all) || !exact(left) || left < 60) return null;
    return {
      text: `A bank has scanned ${count(lot)} loan papers. A random sample of ${n} scans is checked, and ${bad} of them cannot be read. All scans that cannot be read will be found and scanned again. Past work shows that a second scan cures ${cured}% of such cases. How many papers are still likely to be unreadable after that?`,
      conventions: ['Take the share found in the sample as the share in the whole lot.'],
      hints: ['How many of all the scans are likely to be unreadable at first?', `If ${cured}% are cured, what share is not?`],
      working: [
        { title: 'Share in the sample', text: `${bad} ÷ ${n} = ${Number(toDecimals((bad / n) * 100, 2))}%` },
        { title: 'Unreadable in the whole lot', text: `${count(lot)} × ${bad} ÷ ${n} = ${count(all)}` },
        { title: 'Not cured by a second scan', text: `${count(all)} × ${100 - cured}% = ${count(left)}` },
      ],
      explanation: `About ${count(all)} scans are likely to be unreadable, and ${100 - cured}% of them, ${count(left)}, stay so.`,
      answer: left,
      errors: [
        err((all * cured) / 100, 'Gave the number that the second scan cures.', 'The question asks for those that remain.', true),
        err(all, 'Stopped before the second scan.', `The second scan cures ${cured}% of them.`),
        err((left * (100 - cured)) / 100, 'Let a third scan cure some more.', 'There are only two scans: the first and one repeat.'),
        err((lot * bad * (100 - cured)) / 100_000, 'Took the sample to be 1,000 scans.', `The sample has ${n} scans.`),
        err((lot * (100 - cured)) / 100 / n, 'Took one unreadable scan in each sample.', `There were ${bad} of them.`),
      ],
    };
  },
  check: (q) => {
    const lot = grab(q, /scanned ([\d,]+) loan/);
    const rate = grab(q, /and (\d+) of them/) / grab(q, /sample of (\d+)/);
    return lot * rate * (1 - grab(q, /cures (\d+)%/) / 100);
  },
});

// ---------------------------------------------------------------- c7

const STEP_NOTE = 'The six steps are: collecting, organising, processing, integrating, reporting, using.';
const stepOf = classifyTemplate({
  id: 'D01.which-step-towards-a-decision',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    collect: { label: 'Collecting', means: 'Collecting gets the facts in, with trained staff and suitable systems.' },
    organise: { label: 'Organising', means: 'Organising groups and arranges the facts to suit those who will use them.' },
    process: { label: 'Processing', means: 'Processing cleans the data: it takes out what is not needed and deals with gaps.' },
    integrate: { label: 'Integrating', means: 'Integrating joins data from several sources into one whole.' },
    report: { label: 'Reporting', means: 'Reporting puts the results into a form that the user can read.' },
    use: { label: 'Using', means: 'Using means acting on the information in the work of the firm.' },
  },
  conventions: [STEP_NOTE],
  ask: 'Which step on the way from data to a decision is this?',
  hints: ['Is it getting, arranging, cleaning, joining, showing or acting?'],
  items: [
    item('Shop staff scan the code of every item sold.', 'collect', 'organise', 'The facts are being recorded for the first time.'),
    item('Trained staff read the water meters of 4,000 homes with a hand-held device.', 'collect', 'process', 'The readings are being gathered.'),
    item('The bills of the month are grouped by product and by region.', 'organise', 'report', 'The records are put into groups that suit the question.'),
    item('Employee records are arranged by department and by length of service.', 'organise', 'integrate', 'The same records are arranged, and nothing new is joined to them.'),
    item('Bills that were entered twice are removed, and blank fields are looked into.', 'process', 'organise', 'Needless entries go, and gaps are dealt with.'),
    item('Test entries made on the day the system was set up are taken out.', 'process', 'collect', 'They are not needed, so the data are cleaned of them.'),
    item('Data from the shops, the website and the warehouse are brought into one store on a central server.', 'integrate', 'organise', 'Several sources become one.'),
    item('The accounts and the customer system are linked, so that each bill shows the history of its customer.', 'integrate', 'process', 'Two systems are joined into one view.'),
    item('Revenue and net profit of each region are put on one page for the directors.', 'report', 'organise', 'The results are put into a form that the directors can read.'),
    item('A monthly summary with two charts goes to every branch head.', 'report', 'use', 'The results are shown. Nobody has acted on them yet.'),
    item('Two slow products are dropped after a look at the figures.', 'use', 'report', 'The information leads to action.'),
    item('Delivery routes are changed because the figures show long waits at one depot.', 'use', 'report', 'The work of the firm changes with the information.'),
  ],
});

const CHAINS: Chain[] = [
  { scene: 'A chain of shops wants to know which goods to stop selling.', steps: ['Record every sale in all the shops', 'Take out bills that were entered twice', 'Add up the clean bills by product', 'Show the totals to the buying head on one page', 'Stop ordering the goods at the bottom of the list'], why: 'Totals can be trusted only when the records are clean, and nobody can act on a page that has not been written.' },
  { scene: 'A dairy wants to cut the milk it loses on the way from the farms.', steps: ['Weigh the milk at each farm and at the dairy', 'Correct weights noted in the wrong unit', 'Work out the loss on each route from the corrected weights', 'Send the route list to the transport head', 'Give the worst route a cooled van'], why: 'The loss needs corrected weights, the list needs the loss, and the van goes where the list points.' },
  { scene: 'A hospital wants shorter waiting times.', steps: ['Note when each patient arrives and is seen', 'Look into records where the second time is before the first', 'Find the average wait for each hour from the checked records', 'Draw a chart of the hourly averages for the head of staff', 'Add a doctor in the hour that the chart shows as the worst'], why: 'The averages rest on checked times, the chart on the averages, and the choice on the chart.' },
  { scene: 'A lender wants to follow up late payers sooner.', steps: ['Collect the dates of all loan payments', 'Join payments made under two numbers of the same loan', 'Count the days overdue for each loan from the joined record', 'Give the branch heads a list of the longest delays', 'Call the borrowers on the list'], why: 'Days overdue are right only after payments are joined. The calls follow the list.' },
  { scene: 'A factory wants fewer faulty castings.', steps: ['Record the faults found on each casting', 'Bring all names for one fault to a single name', 'Count how often each named fault occurs', 'Tell the foundry head which fault is the commonest', 'Change the mould that causes the commonest fault'], why: 'Faults can be counted only when one fault has one name, and only the count shows which mould to change.' },
  { scene: 'A bus company wants to decide on Sunday services.', steps: ['Collect ticket data from every bus', 'Fill in the route number where the machine left it blank', 'Find the passengers on each route on Sundays', 'Report routes with very few Sunday passengers to the board', 'End the Sunday buses that the board picks from the report'], why: 'A ticket without a route cannot be counted for a route, and the board chooses from the report.' },
  { scene: 'A college wants to help students before they fail.', steps: ['Gather attendance and test marks from the teachers', 'Match the names, so that each student has one record', 'Pick out from the matched records those with low marks and many absences', 'Send the names picked out to their tutors', 'Hold extra classes for the students whom the tutors confirm'], why: 'Both facts must stand in one record before students can be picked out, and the tutors can confirm only names they have been sent.' },
  { scene: 'A courier firm wants to know why parcels come back.', steps: ['Have drivers note a reason for every parcel returned', 'Strike the test parcels of the office out of the drivers’ notes', 'Count the returns under each reason, leaving the test parcels out', 'Present the count to the operations head', 'Ask customers for a phone number, since the count shows most were not at home'], why: 'The count must be free of test parcels, and the new rule rests on what the count shows.' },
];
const order = orderTemplate({ id: 'D01.order-from-data-to-decision', conceptId: 'c7', difficulty: 'complex', chains: CHAINS, hints: ['Which step cannot begin before another has been finished?'] });

const PATH: Fact[] = [
  fact('Data from several systems must be joined before they can give one view of a customer.', 'Each system of a firm shows the whole customer, so there is no need to join data.', 'The shop knows the purchases, the helpline knows the complaints, and only together do they show the customer.'),
  fact('A report should be shaped by what its user has to decide.', 'A good report gives every user all the figures that the firm holds.', 'A director needs the main results, and a storekeeper needs the items that run short.'),
  fact('Data bring value only when somebody acts on them, or decides with good reason not to act.', 'Data bring value as soon as they are stored.', 'Until they are used, they only cost money to keep.'),
  fact('Missing values must be dealt with before the data are analysed.', 'Missing values can be left alone, since a computer ignores them without harm.', 'A blank may be read as zero or drop a whole record, and either can change the result.'),
  fact('Trained staff and standard methods of recording make the later steps easier.', 'It does not matter how facts are recorded, since cleaning puts everything right later.', 'A fact that was never recorded, or was recorded wrongly, often cannot be brought back.'),
  fact('One shared store of data lets departments work with the same figures.', 'Each department should keep its own version of the figures, to be safe.', 'Different versions lead to quarrels about whose figure is right.'),
  fact('Finance staff who spend less time on gathering data have more time to support decisions.', 'Finance staff add most value when they spend their time copying figures from system to system.', 'Copying is work for machines. Explaining the figures to managers is not.'),
  fact('The path from data to a decision can be repeated: results of one round raise questions for the next.', 'Once a decision has been taken, the data have no more use.', 'New figures show whether the decision worked.'),
];
const path = factTemplate({ id: 'D01.true-of-the-path-to-a-decision', conceptId: 'c7', difficulty: 'medium', about: 'turning data into information for decisions', facts: PATH, hints: ['What would the person who decides need, and when?'] });
const pathMix = statementsTemplate({ id: 'D01.statements-on-digitising-and-using', conceptId: 'c6', difficulty: 'complex', about: 'digitising records and using data', facts: [...DIGITAL.slice(1), ...PATH.slice(1)], hints: ['Look for words such as “every”, “no more” and “as soon as”.'] });

// ---------------------------------------------------------------- c8

const gain = classifyTemplate({
  id: 'D01.what-good-information-makes-possible',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    forecast: { label: 'Better plans and forecasts', means: 'This use estimates what is likely, to set plans and budgets.' },
    spot: { label: 'Spotting chances and gaps as they arise', means: 'This use watches live figures, so that action can follow at once.' },
    shock: { label: 'Getting ready for uncertain events', means: 'This use tries out events that may never happen, to see how the firm would stand.' },
    fraud: { label: 'Finding signs of fraud', means: 'This use looks for entries that do not fit an honest pattern.' },
    serve: { label: 'Serving customers better', means: 'This use learns what buyers need, to treat them better.' },
  },
  ask: 'What does the use of data make possible here?',
  hints: ['Is it about a plan, the present moment, a possible shock, dishonesty or the customer?'],
  items: [
    item('Next quarter’s demand for cement is estimated from orders, seasons and building permits.', 'forecast', 'spot', 'Several kinds of data are used to look ahead.'),
    item('The yearly budget starts from a model of sales in place of last year’s figure plus 5%.', 'forecast', 'shock', 'A model of what drives sales gives a sounder plan.'),
    item('A screen shows at 11 a.m. that one shop has sold out of a toy that is selling fast everywhere.', 'spot', 'forecast', 'The gap is seen at once and can be filled the same day.'),
    item('Live figures show that one machine has slowed down since the morning shift began.', 'spot', 'fraud', 'The loss of output is noticed while it is happening.'),
    item('A bank works out what would happen to its capital if share prices fell by 40% in a week.', 'shock', 'forecast', 'Nobody expects it, but the bank wants to know that it could stand it.'),
    item('An airline runs 5,000 made-up years on a computer, with fuel prices moving in each.', 'shock', 'forecast', 'Such a simulation shows how good and how bad things may get.'),
    item('Payments just below the limit that needs a second signature are listed and looked into.', 'fraud', 'spot', 'Splitting a bill to stay under a limit is a known trick.'),
    item('Two suppliers with the same bank account are found in the list of payees.', 'fraud', 'serve', 'One person may be behind both, so the payments are checked.'),
    item('A telephone company offers each customer the plan that fits past use.', 'serve', 'forecast', 'What the customer has used shows what the customer needs.'),
    item('An online shop shortens its form because the data show at which question buyers give up.', 'serve', 'spot', 'The figures show what troubles the buyers, and the trouble is removed.'),
  ],
});

const TELL: Scene[] = [
  {
    stem: 'The board must choose between two sites for a warehouse. The analyst has 60 pages of tables. What should the board get?',
    correct: 'One page: both sites compared on cost, time and risk',
    wrong: [
      err('All 60 pages, so that nothing is held back', 'Took quantity for quality.', 'The board cannot find the few figures that matter in time.', true),
      err('Only the name of the better site, with no figures', 'Left out the reasons.', 'The board has to answer for the choice and must see what it rests on.'),
      err('The 60 pages in a smaller type, on 30 pages', 'Changed the look and not the content.', 'The figures that matter are as hard to find as before.'),
    ],
    why: 'Information for a decision is short, sets the choices side by side and shows what the advice rests on.',
  },
  {
    stem: 'An analyst finds that sales rise when advertising rises, from two years of figures. The report must be honest about its limits. Which line should it contain?',
    correct: 'Festivals fell in the same months, so the cause is not proved',
    wrong: [
      err('Advertising is the only cause of the rise in sales', 'Claimed more than the figures show.', 'Two things that rise together may both follow a third.', true),
      err('The figures are certain, as they come from a computer', 'Trusted the machine for the meaning.', 'A computer works out a result. It does not know what caused it.'),
      err('No conclusion of any kind can ever be drawn from data', 'Gave up too soon.', 'The link is worth telling, together with its limits.'),
    ],
    why: 'Users can weigh a finding only if they are told how far it can be trusted.',
  },
  {
    stem: 'A weekly report on overdue debts goes to twelve people. Only two of them can act on it. What is the best change?',
    correct: 'Send it to the two, with the largest debts at the top',
    wrong: [
      err('Send it to more people, so that somebody acts', 'Added readers who can do nothing.', 'When a report belongs to everybody, nobody acts.', true),
      err('Send it once a year, to save the readers’ time', 'Made it come too late.', 'A debt that is a year old is far harder to collect.'),
      err('Add ten more columns, to interest all twelve', 'Made the report longer for people who do not need it.', 'More columns hide the debts that need a call.'),
    ],
    why: 'Information should reach those who can act, in time and with the main point first.',
  },
  {
    stem: 'A dashboard for branch heads shows profit in green for every branch. One branch earned ₹ 1 lakh against a plan of ₹ 20 lakh. What is missing?',
    correct: 'The plan beside the result, so that the gap is seen',
    wrong: [
      err('Brighter colours for all the branches', 'Changed the look only.', 'Colour without a yardstick tells the reader nothing.', true),
      err('Profit shown to the last paisa', 'Added exactness that nobody needs.', 'A gap of ₹ 19 lakh does not depend on paise.'),
      err('Profit of the whole industry for the last 20 years', 'Added data with little bearing on one branch.', 'The branch is to be judged against its own plan.'),
    ],
    why: 'A figure means something only when it is compared with a plan, a past figure or another unit.',
  },
  {
    stem: 'A cost report for foremen says: “The adverse usage variance indicates sub-optimal yield.” The foremen take no notice. How should it be put?',
    correct: '“We used 40 kg more steel than planned, mostly on Press 2”',
    wrong: [
      err('“The usage variance is adverse, as in earlier periods”', 'Kept the terms and took out the detail.', 'The foremen still do not know what to do.', true),
      err('“Yield must improve”', 'Gave an order and left out the facts.', 'It does not say where the steel is lost.'),
      err('“See the cost manual, section on variances”', 'Sent the reader elsewhere.', 'The foremen need the fact, not a lesson.'),
    ],
    why: 'Words that the reader uses, an amount and a place make information that can be acted upon.',
  },
  {
    stem: 'Live data show at noon that a payment system is failing for one in four customers. The usual report comes out at the end of the month. What should happen?',
    correct: 'An alert goes at once to those who can repair it',
    wrong: [
      err('The failure is described in full in the monthly report', 'Kept to the calendar.', 'By then thousands of customers will have gone away.', true),
      err('The data are kept back until the cause is known for certain', 'Waited for certainty.', 'The search for the cause can only begin when the right people know.'),
      err('A note goes to all customers, asking them to wait a month', 'Told the wrong people.', 'Customers cannot repair the system.'),
    ],
    why: 'How often information is sent should follow the speed at which action is needed.',
  },
  {
    stem: 'Two reports give the sales of May as ₹ 48 lakh and ₹ 51 lakh. One leaves out goods returned. The directors ask which is right. What is the best answer?',
    correct: 'Both add up, but “sales” needs one meaning in all reports',
    wrong: [
      err('The higher one, as it covers more', 'Chose by size.', 'The higher figure counts goods that came back.', true),
      err('The average of the two, ₹ 49.5 lakh', 'Mixed two meanings.', 'The average stands for neither of them.'),
      err('Neither, so both reports should be stopped', 'Threw away good figures.', 'Each is right for its own meaning of sales.'),
    ],
    why: 'A shared definition of each measure lets managers talk about the matter and not about the figures.',
  },
  {
    stem: 'A manager wants to see only figures that support a plan already announced. What should the analyst do?',
    correct: 'Show the figures on both sides, and explain them',
    wrong: [
      err('Leave out the figures that speak against the plan', 'Bent the information to please.', 'The board would decide on half of the facts.', true),
      err('Refuse to give any figures about the plan', 'Held back what the managers need.', 'The decision would then rest on no facts at all.'),
      err('Change the doubtful figures slightly', 'Gave up honesty.', 'Changed figures are false, however small the change.'),
    ],
    why: 'Information that leads to good decisions has to be complete and fair, even when it is not welcome.',
  },
];
const tell = sceneTemplate({ id: 'D01.how-to-pass-it-on', conceptId: 'c8', difficulty: 'complex', scenes: TELL, hints: ['Who has to act, on what, and by when?'] });

export const useTemplates: Template[] = [digital, phase, days, sample, stepOf, order, path, pathMix, gain, tell].map((t) => twoMarks(t as Template) as Template);
