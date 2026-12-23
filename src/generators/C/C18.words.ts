/**
 * C18 word templates: work done to order and its costing (c1), the papers behind a job cost sheet (c2),
 * spoilage and rework (c4), set-up and carrying cost (c6), the economic batch (c7), and what happens
 * when a job is finished (c8). All from our own banks.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C10.shared';

// ---------------------------------------------------------------- c1

const JOB_FACTS: Fact[] = [
  fact('Each job has a cost sheet of its own.', 'All jobs of a month share one cost sheet.', 'The job is the cost unit, so its cost is collected by itself.'),
  fact('Work on a job begins after the customer’s order.', 'Work on a job begins before any customer is known.', 'A job is made to what one customer asks for, not for stock.'),
  fact('Two jobs in one workshop may cost very different amounts.', 'Every job in one workshop costs the same per unit.', 'Each customer wants something different, so material and time differ.'),
  fact('A job keeps its identity from start to finish.', 'A job loses its identity in the first department.', 'The job number travels with the work, so its cost can be traced at every stage.'),
  fact('Job costing needs more clerical work than process costing.', 'Job costing needs less clerical work than process costing.', 'Material and time have to be recorded for every single job.'),
  fact('The cost of past jobs helps to price similar new ones.', 'The cost of past jobs is of no use in pricing new ones.', 'Records of like jobs are the best base for an estimate.'),
  fact('Profit or loss can be found for each job.', 'Profit or loss can be found only for all jobs together.', 'The price of the job is set against its own cost sheet.'),
  fact('A job order is usually short, but it can run past the year end.', 'A job order must always end within the month.', 'Most jobs are quick, but a large one may take long and is then work in progress.'),
  fact('Job, batch and contract costing all collect cost by order.', 'Job, batch and contract costing all collect cost by process.', 'The three are forms of specific order costing; only the size and kind of order differ.'),
];

const trueJob = factTemplate({
  id: 'C18.true-job-costing', conceptId: 'c1', difficulty: 'easy', about: 'job costing', facts: JOB_FACTS,
  hints: ['Think of a workshop where every customer wants something different.'],
});

const method = classifyTemplate({
  id: 'C18.method-for-the-work',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    job: { label: 'Job costing', means: 'Job costing suits single orders, each made to a customer’s wish.' },
    batch: { label: 'Batch costing', means: 'Batch costing suits lots of identical items made one lot at a time.' },
    contract: { label: 'Contract costing', means: 'Contract costing suits large, long work at a site for one customer.' },
    process: { label: 'Process costing', means: 'Process costing suits a steady flow of the same product through stages.' },
  },
  ask: 'Which method of costing fits this work best?',
  hints: ['Is it one order, a lot of equal items, a large work at a site, or an endless flow?'],
  items: [
    item('A printer makes wedding cards to the design each family brings.', 'job', 'batch', 'Every order is different and belongs to one customer.'),
    item('A garage repairs cars brought in by their owners.', 'job', 'contract', 'Each car needs its own parts and hours.'),
    item('A carpenter builds one carved door for a client.', 'job', 'batch', 'It is a single piece made to order.'),
    item('A workshop makes a special machine part for one customer, once.', 'job', 'process', 'It is one order that will not be repeated.'),
    item('A medicine maker produces 50,000 tablets under one lot number, then resets the machine for another tablet.', 'batch', 'process', 'Equal tablets are made in one lot, and the lot is the cost unit.'),
    item('A garment firm cuts 600 shirts of one style and size, then sets up for the next style.', 'batch', 'job', 'The shirts of a lot are alike, so the cost of the lot is divided among them.'),
    item('A toy maker moulds 2,000 cars in one run and then changes the mould.', 'batch', 'process', 'Each run is a lot with a set-up of its own.'),
    item('A maker of spare parts produces 800 gears of one size for stock.', 'batch', 'job', 'The gears are alike and are made in one lot.'),
    item('A firm builds a flyover for a city over two years.', 'contract', 'job', 'The work is large, is done at a site and lasts for years.'),
    item('A builder puts up a school at the customer’s site.', 'contract', 'job', 'One large work at a site has an account of its own.'),
    item('Crude oil flows through a refinery all year round.', 'process', 'batch', 'The same product flows on without a break, so cost is averaged over output.'),
    item('Pulp passes through three departments and comes out as paper, day after day.', 'process', 'batch', 'Output is uniform and never stops, so cost is collected by department.'),
  ],
});

// ---------------------------------------------------------------- c2

const paper = classifyTemplate({
  id: 'C18.source-of-a-job-cost',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    req: { label: 'Material requisition', means: 'A material requisition records material issued from the store for a job.' },
    time: { label: 'Job time ticket', means: 'A job time ticket records when a worker started and finished work on a job.' },
    bill: { label: 'Supplier’s bill marked with the job number', means: 'A supplier’s bill marked with the job number shows a direct expense or a purchase made for that job.' },
    rate: { label: 'Overhead rate fixed in advance', means: 'An overhead rate fixed in advance charges indirect cost, which no paper can trace to a job.' },
  },
  ask: 'From which record does this figure reach the job cost sheet?',
  hints: ['Is it material from the store, a worker’s time, an outside bill, or an indirect cost?'],
  items: [
    item('Steel issued from the store for Job 214.', 'req', 'bill', 'The store issues material only against a requisition that names the job.'),
    item('Paint drawn from the store to finish Job 330.', 'req', 'rate', 'It is material that the store issued for this job.'),
    item('Screws taken from stock and used only on Job 118.', 'req', 'rate', 'They were issued for one job, so the requisition charges it.'),
    item('Six hours that a welder spent on Job 402.', 'time', 'rate', 'The ticket shows the hours, which are then multiplied by the wage rate.'),
    item('Wages of a fitter who worked on three jobs in one day.', 'time', 'rate', 'The tickets show how the day was divided among the jobs.'),
    item('Overtime worked on Job 275 at the customer’s request.', 'time', 'bill', 'The hours are on the ticket of that job, and the customer’s wish makes them direct.'),
    item('Hire of a special drill for Job 509.', 'bill', 'time', 'It is a direct expense, traced by the job number on the bill.'),
    item('A design fee paid to an outsider for Job 641.', 'bill', 'time', 'It was paid for one job, so it is a direct expense of that job.'),
    item('Testing by an outside laboratory, asked for by the customer of Job 87.', 'bill', 'rate', 'The laboratory’s bill carries the job number.'),
    item('A fair share of the factory rent.', 'rate', 'bill', 'Rent serves all jobs, so each bears a part through the rate.'),
    item('A share of the salary of the works manager.', 'rate', 'time', 'The manager looks after all jobs, so the salary is an overhead.'),
    item('Depreciation of machines that serve every job.', 'rate', 'req', 'It cannot be traced to one job and is charged through the rate.'),
  ],
});

// ---------------------------------------------------------------- c4

const SPOIL_FACTS: Fact[] = [
  fact('Normal spoilage caused by the needs of a job is a cost of that job.', 'Normal spoilage caused by the needs of a job is an abnormal loss.', 'A difficult design makes some spoilage certain, and the customer who wants it bears it.'),
  fact('Normal spoilage common to all work is spread over all jobs.', 'Normal spoilage common to all work is charged to the job in hand.', 'It happened on this job only by chance, so it belongs in works overheads.'),
  fact('Abnormal spoilage goes to the Costing Profit and Loss Account.', 'Abnormal spoilage is shared by the good units.', 'It could have been avoided and is not a cost of making the units.'),
  fact('Money from selling normal spoiled units is credited to the job that caused them.', 'Money from selling normal spoiled units is added to the cost of the job.', 'It wins back part of the cost, so the job costs less.'),
  fact('Rework brings a defective unit up to the standard.', 'Rework makes a spoiled unit worth less.', 'A defective unit can be put right at a cost; a spoiled one cannot.'),
  fact('The cost of normal rework special to a job is added to the job.', 'The cost of normal rework special to a job is written off.', 'The job itself made the rework necessary.'),
  fact('Rework due to careless handling is written off.', 'Rework due to careless handling is a cost of the job.', 'It is abnormal, and the customer should not pay for it.'),
  fact('A spoiled unit has used up labour and overheads as well as material.', 'A spoiled unit has used up material only.', 'Work was done on it before the fault was found.'),
];

const treatment = classifyTemplate({
  id: 'C18.treatment-of-spoilage-and-rework',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    job: { label: 'Charge it to this job', means: 'A job bears normal spoilage and rework only where its own needs cause them.' },
    all: { label: 'Charge it to works overheads', means: 'Works overheads take normal spoilage and rework that may strike any job.' },
    pl: { label: 'Charge it to the Costing Profit and Loss Account', means: 'The Costing Profit and Loss Account takes losses that should not have happened.' },
    credit: { label: 'Credit it to this job', means: 'A credit to the job is for money won back on units that it caused to be spoiled.' },
  },
  ask: 'How is this treated in the cost books?',
  conventions: ['Losses expected in efficient work are normal; all others are abnormal.'],
  hints: ['Was it to be expected? If so, does this job cause it, or can it happen on any job?'],
  items: [
    item('The net cost of pieces that were bound to crack because this customer’s design is so thin.', 'job', 'all', 'The design of this job makes the loss certain.'),
    item('The cost of rework that was sure to be needed because this customer set unusually strict limits.', 'job', 'all', 'The rework comes from what this customer asks for.'),
    item('A second coat on some pieces, foreseen because this buyer wants a rare finish that seldom works the first time.', 'job', 'pl', 'It was foreseen and comes from the needs of this job.'),
    item('The net cost of the 1% of pieces that are spoiled every month, whichever job is on the machine.', 'all', 'job', 'The loss is normal but not caused by any one job, so all jobs share it.'),
    item('The usual cost of small touch-ups, which are needed now and then on all kinds of work.', 'all', 'pl', 'This rework is a regular part of running the workshop.'),
    item('The net cost of a few pieces spoiled by normal tool wear, which may strike any job.', 'all', 'job', 'It is normal and could have struck any job.'),
    item('The net cost of sixty pieces ruined because the operator read the wrong drawing.', 'pl', 'job', 'It was a mistake, not a cost of making the pieces.'),
    item('The net cost of a full tray of parts spoiled by a sudden power failure.', 'pl', 'all', 'It was an accident, so it is abnormal.'),
    item('The cost of rework on pieces that were dropped on the floor.', 'pl', 'job', 'Careless handling is abnormal.'),
    item('The money received for pieces that cracked because of this customer’s own design and were sold as scrap.', 'credit', 'all', 'The job bore their cost, so it also gets the money.'),
    item('The sale value of units rejected under the strict limits of this job and sold as seconds.', 'credit', 'job', 'It lowers the cost of the job that caused the rejects.'),
  ],
});

const threeSpoilage = statementsTemplate({
  id: 'C18.three-statements-spoilage',
  conceptId: 'c4',
  difficulty: 'complex',
  about: 'spoilage and rework on jobs',
  facts: SPOIL_FACTS,
  hints: ['For each statement ask: normal or abnormal, and whose fault?'],
});

// ---------------------------------------------------------------- c5, c6 and c7

const BATCH_FACTS: Fact[] = [
  fact('In batch costing the batch is the cost unit.', 'In batch costing the single item is the cost unit.', 'Cost is collected for the lot and then divided by the items in it.'),
  fact('Cost of an item is the batch cost divided by the good items.', 'Cost of an item is the batch cost divided by the number of batches.', 'Rejects bring in nothing, so the good items carry the cost.'),
  fact('Each batch has a number and a cost sheet.', 'All batches of a year share one number and one cost sheet.', 'The number keeps the cost of each lot apart.'),
  fact('Items in one batch are alike.', 'Items in one batch are all made to different designs.', 'Because they are alike, an average cost is fair to each.'),
];

const EBQ_FACTS: Fact[] = [
  fact('A bigger batch means fewer set-ups in the year.', 'A bigger batch means more set-ups in the year.', 'The same yearly need is met in fewer lots.'),
  fact('A bigger batch means a higher average stock.', 'A bigger batch means a lower average stock.', 'On average half a batch lies in the store.'),
  fact('At the economic batch, yearly set-up cost equals yearly carrying cost.', 'At the economic batch, yearly set-up cost is nil.', 'One falls and the other rises with batch size; their sum is lowest where they are equal.'),
  fact('The economic batch makes the total of set-up and carrying cost lowest.', 'The economic batch makes carrying cost alone lowest.', 'Carrying cost alone would be lowest with the tiniest batch.'),
  fact('A higher set-up cost makes the economic batch bigger.', 'A higher set-up cost makes the economic batch smaller.', 'If each set-up is dear, it pays to have fewer of them.'),
  fact('A higher carrying cost makes the economic batch smaller.', 'A higher carrying cost makes the economic batch bigger.', 'If stock is dear to hold, it pays to hold less.'),
  fact('Four times the demand only doubles the economic batch.', 'Four times the demand makes the economic batch four times as big.', 'The quantity grows with the square root of demand.'),
  fact('The formula assumes that demand is known and even.', 'The formula assumes that demand jumps from month to month.', 'Only then is the average stock half a batch.'),
  fact('Material and wages per unit do not affect the economic batch if they are the same at every size.', 'Material and wages per unit are part of the set-up cost.', 'They come to the same yearly sum whatever the batch size, unless carrying cost is taken as a percentage of them.'),
  fact('Interest on money tied up in stock is a carrying cost.', 'Interest on money tied up in stock is a set-up cost.', 'It grows with the stock held, not with the number of set-ups.'),
];

const setupOrCarry = classifyTemplate({
  id: 'C18.set-up-carrying-or-neither',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    setup: { label: 'Set-up cost', means: 'Set-up cost arises once for every batch, whatever its size.' },
    carry: { label: 'Carrying cost', means: 'Carrying cost grows with the stock that is held.' },
    unit: { label: 'Cost of making a unit', means: 'The cost of making a unit arises again for every unit made.' },
    fixed: { label: 'Fixed cost of the works', means: 'A fixed cost of the works stays the same whatever the number or size of batches.' },
  },
  ask: 'What kind of cost is this when a firm chooses its batch size?',
  hints: ['Does it grow with the number of batches, with the stock held, with the units made, or with none of them?'],
  items: [
    item('Wages of a fitter who adjusts the machine before each run.', 'setup', 'fixed', 'The work is done once for each batch.'),
    item('Trial pieces made to test the machine before a run.', 'setup', 'unit', 'A few pieces are used up each time a batch begins.'),
    item('Cleaning out the old colour before the next lot is moulded.', 'setup', 'unit', 'It is needed at every change from one batch to another.'),
    item('Interest on the money tied up in finished parts waiting to be used.', 'carry', 'fixed', 'More stock ties up more money.'),
    item('Insurance charged on the average value of the stock.', 'carry', 'setup', 'It rises and falls with the stock held.'),
    item('Damage and decay of parts while they lie in the store.', 'carry', 'unit', 'The more stock is held, the more is spoiled.'),
    item('Brass used in each valve.', 'unit', 'setup', 'Every valve takes the same brass, whatever the batch.'),
    item('Piece wages paid for each cap moulded.', 'unit', 'setup', 'The wage is paid for each cap, not for each run.'),
    item('The yearly licence fee of the factory.', 'fixed', 'setup', 'It is the same for one batch or fifty.'),
    item('The salary of the works manager.', 'fixed', 'carry', 'It does not change with batch size or stock.'),
  ],
});

const trueEbq = factTemplate({
  id: 'C18.true-economic-batch', conceptId: 'c7', difficulty: 'medium', about: 'the economic batch quantity', facts: EBQ_FACTS,
  hints: ['One cost falls and the other rises as the batch grows.'],
});

const threeEbq = statementsTemplate({
  id: 'C18.three-statements-batch-size',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'batches and their size',
  facts: [...EBQ_FACTS, ...BATCH_FACTS],
  hints: ['Test each statement with a very small batch and a very big one.'],
});

// ---------------------------------------------------------------- c8

const FINISH_FACTS: Fact[] = [
  fact('The cost of a finished job moves from work in progress to finished goods.', 'The cost of a finished job stays in work in progress until the customer pays.', 'Finished Goods is debited and Work in Progress credited when the job is complete.'),
  fact('An unfinished job is work in progress at the cost on its sheet.', 'An unfinished job is written off at the year end.', 'The cost on the open sheets is the closing work in progress, and it opens the next year.'),
  fact('A completion report tells the office to close the cost sheet.', 'A completion report tells the store to issue the material.', 'After it, no more cost should be charged to the job.'),
  fact('Overheads charged to jobs at a set rate may differ from actual overheads.', 'Overheads charged to jobs at a set rate always equal actual overheads.', 'The rate is fixed from a budget, so some under- or over-absorption remains.'),
  fact('Comparing actual with estimated cost shows where a job went wrong.', 'Comparing actual with estimated cost fixes the price of the job.', 'The differences by element point to waste, slow work or a poor estimate.'),
  fact('Material returned from a job is credited to it.', 'Material returned from a job is left in its cost.', 'A shop credit slip takes the cost off the job sheet.'),
  fact('Material moved from one job to another needs a transfer note.', 'Material moved from one job to another needs no record.', 'Without it, one job would bear the cost of material used on the other.'),
  fact('A monthly report can list the profit on each finished job.', 'A monthly report can show only the total profit of all jobs.', 'Every cost sheet can be set against the price of its job.'),
];

const trueFinish = factTemplate({
  id: 'C18.true-finished-jobs-and-reports', conceptId: 'c8', difficulty: 'medium', about: 'job records and reports', facts: FINISH_FACTS,
  hints: ['Follow the cost sheet from the first requisition to the finished job.'],
});

const tfJobs = tfTemplate({
  id: 'C18.tf-jobs-and-batches',
  conceptId: 'c5',
  difficulty: 'easy',
  facts: [...BATCH_FACTS, ...JOB_FACTS.slice(0, 5), ...EBQ_FACTS.slice(0, 2)],
  hints: ['A job is one order; a batch is a lot of equal items.'],
});

export const wordTemplates: Template[] = [
  ...[trueJob, method, paper, treatment, threeSpoilage, setupOrCarry, trueEbq, threeEbq, trueFinish].map((t) => twoMarks(t)),
  tfJobs,
];
