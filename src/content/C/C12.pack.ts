/**
 * C12 Absorbing overheads: the topic pack. Capacity and predetermined rates, bases of absorption, the
 * machine hour rate with set-up time, blanket and departmental rates, under- and over-absorption and
 * its treatment, and administrative, selling and distribution overheads with reporting.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C12';

const concepts: Concept[] = [
  { id: 'c1', title: 'Capacity and the rate set in advance', oneLiner: 'Budgeted overheads ÷ normal capacity gives a steady rate; abnormal idle capacity is a loss, not a cost.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Bases of absorption', oneLiner: 'Units, material, wages, prime cost, labour hours or machine hours: take the base that causes the overheads.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Machine hour rate', oneLiner: 'Standing charges and machine expenses for one effective hour of a machine.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Comprehensive rate and set-up time', oneLiner: 'The comprehensive rate adds the operator’s wages, and set-up hours may carry a rate of their own.', links: ['c3'] },
  { id: 'c5', title: 'Blanket and departmental rates', oneLiner: 'One rate for the factory is quick; separate rates are fair when jobs use departments differently.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Under- and over-absorption', oneLiner: 'Overheads charged at the rate rarely equal those incurred, because amounts or hours differ from the plan.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'What to do with the difference', oneLiner: 'Large and normal: a supplementary rate. Small or abnormal: the Costing Profit and Loss Account.', links: ['c6'] },
  { id: 'c8', title: 'Other overheads, and reporting', oneLiner: 'Administrative, selling and distribution overheads have their own bases, and a cost statement says which.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

/** A lathe of Tapti Tools: yearly figures. */
export const LATHE = {
  setup: 200, running: 2000,
  rent: 26_400, supervision: 39_600, insurance: 6600, wages: 1_54_000,
  cost: 8_50_000, scrap: 50_000, years: 10, repairs: 30_000, units: 5, tariff: 8,
} as const;
const hours = LATHE.setup + LATHE.running;
const standing = (LATHE.rent + LATHE.supervision + LATHE.insurance) / hours;
const wage = LATHE.wages / hours;
const depreciation = (LATHE.cost - LATHE.scrap) / LATHE.years / LATHE.running;
const repairs = LATHE.repairs / LATHE.running;
const power = LATHE.units * LATHE.tariff;
export const RATE = { setup: standing + wage, running: standing + wage + depreciation + repairs + power } as const;
export const JOB = { setup: 3, running: 20, charge: 3 * RATE.setup + 20 * RATE.running } as const;

/** The machine shop of Tapti Tools: budget, actual and the stock at the year end. */
export const SHOP = { budget: 6_00_000, hours: 20_000, worked: 18_000, incurred: 5_94_000, abnormal: 18_000, sold: 6000, finished: 2000, wip: 2000 } as const;
const shopRate = SHOP.budget / SHOP.hours;
const absorbed = shopRate * SHOP.worked;
export const UNDER = SHOP.incurred - absorbed;
const normalPart = UNDER - SHOP.abnormal;
const complete = SHOP.sold + SHOP.finished + SHOP.wip / 2;
export const SUPPLEMENT = normalPart / complete;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the worked example the set-up hours of the lathe are now treated as unproductive and are not charged to jobs. What happens to the charge for a running hour?',
    hints: ['Who pays for the operator’s wages of those 200 hours now?'],
    working: `Standing charges and wages of ${r(LATHE.rent + LATHE.supervision + LATHE.insurance + LATHE.wages)} would be spread over 2,000 hours in place of 2,200. That is ₹ 113.30 an hour in place of ₹ 103.`,
    explanation: 'It rises. The same yearly cost has to come back from fewer hours.',
    choices: [
      'It rises, as fewer hours carry the same cost',
      ['It falls, as set-up is no longer charged', 'Looked only at the charge that disappears.', 'The cost of those hours does not disappear; the running hours take it over.', 'key'],
      ['It stays the same, as the costs do not change', 'Looked at the costs and not at the hours.', 'The rate is cost divided by hours, and the hours are fewer.'],
      ['It rises only if the machine uses more power', 'Thought that only power can change the rate.', 'Standing charges and wages are spread over fewer hours.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'A shop absorbs overheads at ₹ 40 an hour. It worked 5,000 hours and spent ₹ 2,06,000 on overheads. What is the result?',
    hints: ['How much was charged to the jobs?'],
    working: 'Charged: 5,000 × ₹ 40 = ₹ 2,00,000. Spent: ₹ 2,06,000. The jobs carried ₹ 6,000 too little.',
    explanation: 'Overheads are under-absorbed by ₹ 6,000.',
    choices: [
      ['₹ 6,000 over-absorbed', 'Mixed up the two terms.', 'More was spent than was charged, so the jobs carried too little.', 'key'],
      ['₹ 2,00,000 absorbed, with no difference', 'Did not compare the charge with the amount spent.', 'The amount spent is higher by ₹ 6,000.'],
      '₹ 6,000 under-absorbed',
      ['₹ 2,06,000 under-absorbed', 'Took the whole amount spent as unabsorbed.', 'Jobs were charged with ₹ 2,00,000 of it.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A rate that is known before the work is done**',
      'A customer asks for a price in May. The factory’s true overheads for the year will be known only next April. So the rate is set in advance: **budgeted overheads ÷ budgeted base**.',
      '',
      'Which level of activity goes below the line? CAS 2 (Revised 2024) names several. **Installed capacity** is the most the plant can do, by its maker’s specifications or an expert study. **Practical capacity** is installed capacity less the stoppages inside the plant that cannot be avoided: maintenance, set-up, holidays. A shortage of orders does not lower it. **Normal capacity** is the average of several ordinary years, often three to five, with upset years left out. **Actual utilisation** is what was done, shown as a percentage of installed capacity. Outside the standard, **capacity based on sales expectancy** is set by next year’s orders alone.',
      '',
      'Under CAS 3, **fixed** production overheads are absorbed on normal capacity and **variable** ones on actual production. **Idle capacity** is installed capacity less actual utilisation, and it has two parts. The gap from installed to normal is **normal idle capacity**. Its cost is already in the rate. The gap from normal down to actual is **abnormal idle capacity**. Its cost goes to the Costing Profit and Loss Account. If actual output is above normal, there is no idle capacity of this kind.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Six bases of absorption',
      head: ['Base', 'Rate', 'Fair when'],
      rows: [
        ['Units produced', 'Overheads ÷ units', 'All units are alike'],
        ['Direct material cost', 'Overheads ÷ material × 100', 'Overheads follow material, such as storage of costly metal'],
        ['Direct wages', 'Overheads ÷ wages × 100', 'Workers earn nearly the same rate for each hour'],
        ['Prime cost', 'Overheads ÷ prime cost × 100', 'Seldom: it mixes the weak points of the two above'],
        ['Direct labour hours', 'Overheads ÷ labour hours', 'Work is done by hand'],
        ['Machine hours', 'Overheads ÷ machine hours', 'Machines cause most of the overheads'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: the hour of a lathe',
    md: [
      `A lathe of Tapti Tools runs ${n(LATHE.running)} hours a year, and setting it up takes another ${n(LATHE.setup)} hours, which are charged to jobs. Hours of planned maintenance are already left out. It cost ${r(LATHE.cost)}, will last ${LATHE.years} years and then fetch ${r(LATHE.scrap)}. It uses ${LATHE.units} units of power an hour at ${r(LATHE.tariff)} a unit.`,
      '',
      'Costs that go on whenever the machine is in use, running or being set up, are spread over **all 2,200 hours**. Costs of running are spread over the **2,000 running hours**.',
      '',
      `With the operator’s wages in it, this is a **comprehensive** machine hour rate. Without them, a running hour would cost ${r(RATE.running - wage)}: the **ordinary** rate. Some questions use a third name. For them the ordinary rate holds only the machine’s own costs, such as power, repairs and depreciation, and a **composite** rate adds the shares of rent, lighting and supervision. List what you have put in, and the name will not cost you marks. Interest on a loan for the lathe would be in neither, as it is a finance cost.`,
      '',
      `A job with ${JOB.setup} hours of set-up and ${JOB.running} of running bears ${JOB.setup} × ${r(RATE.setup)} + ${JOB.running} × ${r(RATE.running)} = **${r(JOB.charge)}**.`,
    ].join('\n'),
    table: {
      caption: 'Comprehensive machine hour rate (₹)',
      head: ['Item', 'For the year', 'Hours', 'Set-up hour', 'Running hour'],
      rows: [
        ['Rent, supervision, insurance', n(LATHE.rent + LATHE.supervision + LATHE.insurance), n(hours), n(standing), n(standing)],
        ['Operator’s wages', n(LATHE.wages), n(hours), n(wage), n(wage)],
        ['Depreciation', n((LATHE.cost - LATHE.scrap) / LATHE.years), n(LATHE.running), '—', n(depreciation)],
        ['Repairs', n(LATHE.repairs), n(LATHE.running), '—', n(repairs)],
        ['Power, 5 × ₹ 8', n(power * LATHE.running), n(LATHE.running), '—', n(power)],
        ['Rate', '—', '—', n(RATE.setup), n(RATE.running)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'One rate or many?',
    steps: [
      { title: 'Blanket rate', md: 'All factory overheads ÷ the whole base. Quick, and fair only if every job spends its time in the departments in the same pattern.' },
      { title: 'Departmental rates', md: 'Overheads of each department ÷ its own base. Machining may use machine hours, and Assembly labour hours.' },
      { title: 'What goes wrong with a blanket rate', md: 'A job that is mostly in a costly department is charged too little, and a job in a cheap one too much. Prices based on such costs go wrong as well.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: overheads that no job carried',
    md: [
      `The machine shop planned overheads of ${r(SHOP.budget)} and ${n(SHOP.hours)} hours, so the rate was ${r(shopRate)}. It worked ${n(SHOP.worked)} hours and spent ${r(SHOP.incurred)}. Jobs were charged ${n(SHOP.worked)} × ${r(shopRate)} = ${r(absorbed)}. Overheads are **under-absorbed** by ${r(UNDER)}.`,
      '',
      `Of this, ${r(SHOP.abnormal)} came from a breakdown that proper care would have avoided. The other ${r(normalPart)} came from a wrong estimate. The year’s output was ${n(SHOP.sold)} units sold, ${n(SHOP.finished)} in finished stock and ${n(SHOP.wip)} half complete, which is ${n(complete)} complete units. The supplementary rate is ${r(normalPart)} ÷ ${n(complete)} = **${r(SUPPLEMENT)}** a unit.`,
      '',
      'If the question gives only the **values** of cost of sales, finished stock and work in progress, divide the difference by their total and share it on value.',
      '',
      'With over-absorption the rate is negative, and the entries are the other way round. A difference that is expected to cancel within the year is only carried forward, in an overhead reserve or suspense account. Carrying it into another year would mix the costs of two years.',
    ].join('\n'),
    table: {
      caption: 'Where the under-absorbed overheads go (₹)',
      head: ['Account debited', 'Working', 'Amount'],
      rows: [
        ['Costing Profit and Loss', 'Avoidable breakdown', n(SHOP.abnormal)],
        ['Cost of Sales', `${n(SHOP.sold)} × ${n(SUPPLEMENT)}`, n(SHOP.sold * SUPPLEMENT)],
        ['Finished Goods Control', `${n(SHOP.finished)} × ${n(SUPPLEMENT)}`, n(SHOP.finished * SUPPLEMENT)],
        ['Work-in-Progress Control', `${n(SHOP.wip / 2)} × ${n(SUPPLEMENT)}`, n((SHOP.wip / 2) * SUPPLEMENT)],
        ['Total', '—', n(UNDER)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**After the factory gate**',
      '**Administrative overheads** are the cost of general management, without any production, marketing or finance cost (CAS 11). Exam problems often charge them as a percentage of works cost. **Selling and distribution overheads**, also called marketing overheads (CAS 15), arise in winning orders and moving finished goods. Charge what belongs to one product to it. Share the rest on what causes it: sales value, weight or volume, or the number of orders. They never enter the value of stock.',
      '',
      '**Reporting.** A cost statement shows production, administrative and marketing overheads as separate heads. It states the basis used, and discloses grants deducted, dealings with related parties, amounts in foreign exchange and material abnormal costs kept out.',
      '',
      '**Exam practice and the standards.** A cost statement under CAS 3 takes actual overheads, with fixed ones at normal capacity, and shows any under- or over-absorption in its reconciliation. Supplementary rates, transfers to the Costing Profit and Loss Account and carrying forward are ways of closing the cost **ledgers**. Problems ask for them often, so know both.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not wait, and charge the actual overheads?**',
      'The actual rate can be found only when the period is over, too late for a price or a decision. It also jumps about. In a slow month few hours carry the same rent, so a chair made in that month would look dear, though nothing about the chair is different.',
      '',
      'A rate on normal capacity charges each chair its usual share. What is left over then tells the manager something: money was overspent, or hours were lost. A rate that changed every month would hide both.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Predetermined overhead rate', 'Budgeted overheads ÷ budgeted base. It is set before the period, so that jobs can be costed at once.', '₹ 6,00,000 ÷ 20,000 hours = ₹ 30 an hour.', 'Dividing actual overheads by the budgeted hours.'),
  card('c1', 'Installed, normal and actual capacity', 'Installed: the most the plant can do. Normal: the average of several ordinary years. Actual: what was done.', 'Installed 10,000 hours, normal 8,000, actual 7,600.', 'Calling the maker’s maximum the normal capacity.'),
  card('c1', 'Practical capacity', 'Installed capacity less stoppages inside the plant that cannot be avoided: maintenance, set-up, holidays, usual delays. A lack of orders does not lower it.', '300 days × 2 shifts × 7 hours × 50 units = 2,10,000 units.', 'Taking it as the average output of past years, which is normal capacity.'),
  card('c1', 'Normal and abnormal idle capacity', 'Normal idle = installed − normal: its cost is in the rate. Abnormal idle = normal − actual: its cost goes to the Costing Profit and Loss Account.', 'With 10,000, 8,000 and 7,600 hours: 2,000 normal, 400 abnormal.', 'Counting all the 2,400 idle hours as abnormal.'),
  card('c1', 'On what level are overheads absorbed under CAS 3?', 'Fixed production overheads on normal capacity. Variable production overheads on actual production.', 'A strike does not raise the fixed overhead charged to a unit.', 'Dividing fixed overheads by the low output of a bad year.'),
  card('c2', 'Six bases of absorption', 'Units produced, direct material cost, direct wages, prime cost, direct labour hours and machine hours.', 'A forge uses machine hours; an embroidery shop uses labour hours.', 'Choosing the base that makes the cost look smallest.'),
  card('c2', 'Weak point of a percentage of wages', 'It loads jobs done by highly paid workers, though overheads grow with time and not with pay.', 'At 100% of wages, an hour paid at ₹ 90 bears ₹ 90 and an hour at ₹ 60 only ₹ 60.', 'Thinking that a costly worker uses more rent.'),
  card('c2', 'A good overhead rate', 'Simple, steady, linked to time, different for departments that differ, and close to the overheads really incurred.', 'One machine hour rate for a group of like machines.', 'Changing the rate with every bill.'),
  card('c3', 'Machine hour rate', 'Standing charges for one hour + machine expenses for one hour. Hours are the effective hours of the machine.', 'Standing ₹ 33 + depreciation ₹ 40 + repairs ₹ 15 + power ₹ 40 = ₹ 128.', 'Dividing by calendar hours, with holidays and maintenance in them.'),
  card('c3', 'Standing charges and machine expenses', 'Standing: rent, lighting, supervision, insurance; they do not change with running. Machine: power, repairs, depreciation by hours.', 'Power is charged for running hours only.', 'Adding interest on the loan for the machine. It is a finance cost.'),
  card('c4', 'Comprehensive machine hour rate', 'The machine hour rate with the operator’s wages and benefits in it.', 'Ordinary rate ₹ 128 + wages ₹ 70 = ₹ 198.', 'Charging the operator’s wages to the job a second time.'),
  card('c4', 'Composite machine hour rate', 'The machine’s own costs (power, repairs, depreciation) with shares of rent, lighting and supervision added.', 'Machine costs ₹ 95 + shares of shop costs ₹ 33 = ₹ 128.', 'Reading “composite” as proof that the operator’s wages are in it. Look at the list of costs.'),
  card('c4', 'Set-up time: productive or not?', 'Productive: jobs are charged for set-up hours, usually without power. Unproductive: its hours are left out, and running hours recover the cost.', '2,000 running + 200 set-up hours: divide standing charges by 2,200 or by 2,000.', 'Not stating which of the two was assumed.'),
  card('c5', 'Blanket rate', 'One rate for the whole factory: total overheads ÷ total base. Fair only when all jobs use the departments alike.', '₹ 6,60,000 ÷ 6,000 hours = ₹ 110.', 'Averaging the departmental rates without weights.'),
  card('c5', 'Departmental rate', 'The overheads of one department ÷ its own base. Each department may have a different base.', 'Machining ₹ 90 a machine hour; Assembly 75% of wages.', 'Applying the rate of one department to hours worked in another.'),
  card('c6', 'Under- and over-absorption', 'Under: overheads absorbed are less than those incurred. Over: they are more. Absorbed = rate × actual base.', 'Absorbed ₹ 5,40,000, incurred ₹ 5,94,000: under-absorbed by ₹ 54,000.', 'Comparing the budget with the amount incurred.'),
  card('c6', 'Why do overheads end up under- or over-absorbed?', 'Overheads, or the hours, or both, differ from the estimate; the season; a change in prices or methods; an idle plant.', 'A strike cuts the hours, and overheads are under-absorbed.', 'Blaming overspending alone when hours were lost.'),
  card('c7', 'Supplementary rate', 'Normal under-absorption ÷ complete units of the period. It corrects goods sold, finished stock and work in progress. Negative for over-absorption. If only values are given, share it on values.', '₹ 36,000 ÷ 9,000 units = ₹ 4 a unit.', 'Counting half-complete units as complete.'),
  card('c7', 'What goes to the Costing Profit and Loss Account?', 'Small differences, and any part with an abnormal cause such as a strike, an avoidable breakdown or bad planning.', '₹ 18,000 lost through an avoidable breakdown.', 'Sharing an abnormal loss with the stock.'),
  card('c7', 'When is a difference carried forward?', 'Within the year, when later months are expected to cancel it, as in seasonal work or in a new plant.', 'A maker of coolers carries the winter shortfall to the summer.', 'Carrying it into the next year, which mixes two years’ costs.'),
  card('c8', 'Administrative overheads', 'The cost of general management. Production, marketing and finance costs are not in it.', 'Salaries of the accounts office.', 'Putting the salary of the factory manager here.'),
  card('c8', 'Bases for selling and distribution overheads', 'One product’s cost goes to it alone. Others: sales value for general selling, weight or volume for carrying, number of orders for order handling.', 'Freight ₹ 4,20,000 ÷ 700 tonnes = ₹ 600 a tonne.', 'Adding these costs to the value of closing stock.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A plant can make 50,000 units a year at the most. Its normal capacity is 40,000 units, and this year it made 43,000. How much abnormal idle capacity does it have?',
    hints: ['Compare the output with the normal level.'],
    working: 'Abnormal idle capacity arises only when actual output is below normal. 43,000 is above 40,000.',
    explanation: 'None. The plant did better than normal.',
    choices: [
      ['7,000 units', 'Measured from installed capacity.', 'Output above the normal level is a gain, though it is below the maximum.', 'key'],
      'None',
      ['3,000 units', 'Took output above normal as idle capacity.', 'Those units were made; nothing stood idle for them.'],
      ['10,000 units', 'Gave the normal idle capacity.', 'That is installed less normal capacity.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Two like machines stand side by side. Machine A runs 2,000 hours a year and Machine B 1,000 hours. Each has the same yearly rent and supervision, and the same power for each hour. How do their hourly rates compare?',
    conventions: ['Depreciation and repairs follow the hours run.'],
    hints: ['Which costs change when the machine runs less?'],
    working: 'Rent and supervision for the year are equal, so for one hour of B they are twice those of A. Power, repairs and depreciation for an hour are equal.',
    explanation: 'The rate of B is higher, but not twice as high, because only the standing charges for an hour are doubled.',
    choices: [
      ['The rate of B is twice that of A', 'Applied the ratio of the hours to the whole rate.', 'Power, repairs and depreciation for an hour do not change.', 'key'],
      ['The two rates are equal', 'Looked only at the running costs.', 'B spreads the same yearly standing charges over fewer hours.'],
      ['The rate of A is higher', 'Thought that more running means a higher rate.', 'More hours make the standing charge for each hour smaller.'],
      'The rate of B is higher, but less than twice that of A',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A factory has a costly Machining department and a cheap Packing department, and uses one blanket rate. It loses most orders that need only packing, and wins nearly all orders with heavy machining. What is the most likely reason?',
    hints: ['Which orders look dearer than they are?'],
    working: 'The blanket rate lies between the two true rates. Packing orders are charged too much and machining orders too little, and quotations follow these costs.',
    explanation: 'Packing work is overcharged and machining work undercharged, so the quotations are wrong in both directions.',
    choices: [
      ['Machining orders are charged too much overhead', 'Took the error the wrong way round.', 'The blanket rate lies below the true rate of Machining.', 'key'],
      'Packing work is overcharged and machining undercharged',
      ['The factory spends too little on packing', 'Looked at the spending and not at the rate.', 'The spending is not in question; the way it is charged is.'],
      ['Overheads are under-absorbed in both departments', 'Mixed up a wrong share with a shortfall in total.', 'A blanket rate can recover the whole amount and still share it badly.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Budgeted overheads are ₹ 4,00,000, all fixed, for 10,000 hours. In the year 9,000 hours were worked and ₹ 4,10,000 was spent. The manager says that the whole under-absorption is due to overspending. What part of it really is?',
    hints: ['How much would be under-absorbed if exactly ₹ 4,00,000 had been spent?'],
    working: 'Absorbed: 9,000 × ₹ 40 = ₹ 3,60,000. Under-absorbed: ₹ 50,000. Lost hours: 1,000 × ₹ 40 = ₹ 40,000. Overspending: ₹ 4,10,000 − ₹ 4,00,000 = ₹ 10,000.',
    explanation: '₹ 10,000. The other ₹ 40,000 comes from the 1,000 hours that were not worked.',
    choices: [
      ['₹ 50,000', 'Accepted that all of it is overspending.', '1,000 hours were lost, and each carries ₹ 40.', 'key'],
      ['₹ 40,000', 'Gave the part that comes from the lost hours.', 'Overspending is the amount spent less the budget.'],
      '₹ 10,000',
      ['None of it', 'Thought that only the hours can cause a difference.', 'More was spent than was budgeted.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Overheads are over-absorbed by ₹ 60,000 because of a wrong estimate, a normal cause. Three fourths of the output is sold and one fourth is in finished stock. What are the entries for a supplementary rate?',
    conventions: ['There is no work in progress.'],
    hints: ['Both accounts were charged with too much.'],
    working: 'Cost of sales was charged ₹ 45,000 too much and finished goods ₹ 15,000 too much. Both are credited, and the Production Overhead Control Account is debited.',
    explanation: 'Production Overhead Control Dr. ₹ 60,000; Cost of Sales Cr. ₹ 45,000; Finished Goods Control Cr. ₹ 15,000. Profit rises by ₹ 45,000 and stock falls by ₹ 15,000.',
    choices: [
      ['Cost of Sales Dr. ₹ 45,000, Finished Goods Dr. ₹ 15,000', 'Used the entries for under-absorption.', 'With over-absorption the products were charged too much, so their cost comes down.', 'key'],
      ['Cost of Sales Cr. ₹ 60,000', 'Gave the whole amount to the goods sold.', 'A fourth of the output is still in stock and was charged too much as well.'],
      ['Costing Profit and Loss Cr. ₹ 60,000', 'Treated a large normal difference like a small or abnormal one.', 'A supplementary rate corrects goods sold and stock.'],
      'Cost of Sales Cr. ₹ 45,000, Finished Goods Cr. ₹ 15,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a rate known before the work is done'),
  cardsLevel(T, 2, 'Cards: rates, hours and differences'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C12.name-the-capacity', 'C12.true-overhead-rates', 'C12.best-basis-of-absorption', 'C12.place-in-machine-hour-rate', 'C12.under-or-over-from-the-cause'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Bases and machine hours, step by step', 8, 0.7, {
    templateIds: ['C12.job-charge-on-two-bases', 'C12.machine-hour-rate', 'C12.operator-minding-machines', 'C12.true-comprehensive-rate', 'C12.true-bases-of-absorption', 'C12.practical-capacity-of-a-plant', 'C12.normal-capacity-from-past-years', 'C12.cost-of-abnormal-idle-capacity'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Departments and selling costs', 10, 0.7, {
    templateIds: ['C12.job-at-departmental-rates', 'C12.true-blanket-and-departmental', 'C12.basis-for-selling-costs', 'C12.selling-overheads-of-an-order', 'C12.true-other-overheads-and-reporting'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Differences and their treatment', 10, 0.7, {
    templateIds: ['C12.treatment-of-the-difference', 'C12.supplementary-rate-on-stock', 'C12.difference-shared-on-values', 'C12.how-much-under-or-over', 'C12.tf-absorption'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Absorption', definition: 'Charging the overheads of a production department to the units or jobs that pass through it.' },
  { term: 'Predetermined rate', definition: 'An overhead rate set before the period, from budgeted overheads and a budgeted base.' },
  { term: 'Installed capacity', definition: 'The most a plant can produce, by its maker’s specifications or an expert study.' },
  { term: 'Practical capacity', definition: 'Installed capacity less stoppages inside the plant that cannot be avoided, such as maintenance and holidays.' },
  { term: 'Normal capacity', definition: 'The output or hours achieved on an average over several ordinary periods.' },
  { term: 'Abnormal idle capacity', definition: 'Normal capacity less actual utilisation, when the actual is lower.' },
  { term: 'Machine hour rate', definition: 'The overhead cost of using one machine for one effective hour.' },
  { term: 'Comprehensive machine hour rate', definition: 'A machine hour rate that also holds the wages of the operator.' },
  { term: 'Composite machine hour rate', definition: 'A machine hour rate that adds shares of rent, lighting and supervision to the machine’s own costs.' },
  { term: 'Set-up time', definition: 'Time taken to make a machine ready for a job.' },
  { term: 'Blanket rate', definition: 'One overhead rate for the whole factory.' },
  { term: 'Under-absorption', definition: 'The amount by which overheads charged to products fall short of those incurred.' },
  { term: 'Over-absorption', definition: 'The amount by which overheads charged to products exceed those incurred.' },
  { term: 'Supplementary rate', definition: 'A second rate that corrects cost of sales and stocks for a large normal difference.' },
  { term: 'Marketing overheads', definition: 'Another name for selling and distribution overheads.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M2',
    unitTitle: 'Cost ascertainment: elements of cost',
    title: 'Absorbing overheads: rates, and over- or under-absorption',
    summary:
      'Rates set in advance on normal capacity; idle capacity; six bases of absorption; ordinary and comprehensive machine hour rates with set-up time; blanket and departmental rates; under- and over-absorption and its treatment by a supplementary rate, the Costing Profit and Loss Account or carrying forward; and administrative, selling and distribution overheads with their reporting.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
