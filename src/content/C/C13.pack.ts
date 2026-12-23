/**
 * C13 Cost Accounting Standards 1 to 12: the topic pack. Why the standards exist and how each is built,
 * capacity, material and packing, employees and direct expenses, overheads, utilities and repairs, cost
 * of production and transport, and the rules that run through all of them. All wording is our own.
 */
import { formatRupees as r } from '@/engine/math/money';
import { fact } from '../facts';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C13';
const REPORT_DAYS = fact('costAuditReportMaxDays', '2026-12-23');
const FILING_DAYS = fact('costAuditFilingMaxDays', '2026-12-23');

const concepts: Concept[] = [
  { id: 'c1', title: 'Why standards, and how each is built', oneLiner: 'They make cost statements uniform: scope, terms, measurement, assignment, presentation, disclosure.', links: ['c8'] },
  { id: 'c2', title: 'Capacity (CAS 2)', oneLiner: 'Installed is the most, practical allows for unavoidable stops, normal is the average of ordinary years.', links: ['c5'] },
  { id: 'c3', title: 'Material and packing (CAS 6 and 9)', oneLiner: 'Price, duties not refunded and freight, less discounts, credits, subsidies and recoveries.', links: ['c7', 'c8'] },
  { id: 'c4', title: 'Employees and direct expenses (CAS 7, 10)', oneLiner: 'All pay and benefits for the service of this year; and expenses traced to one cost object.', links: ['c5', 'c8'] },
  { id: 'c5', title: 'Overheads (CAS 3 and 11)', oneLiner: 'Fixed production overheads go by normal capacity, variable ones by actual output; general management stands apart.', links: ['c2', 'c4'] },
  { id: 'c6', title: 'Utilities and repairs (CAS 8 and 12)', oneLiner: 'Each utility is a cost object with its distribution; a major overhaul is spread over the periods it serves.', links: ['c5'] },
  { id: 'c7', title: 'Cost of supply, and transport (CAS 4, 5)', oneLiner: 'All resources in the goods count, even free ones; freight is a weighted average without abnormal items.', links: ['c3', 'c5'] },
  { id: 'c8', title: 'Rules common to all', oneLiner: 'Subsidies are deducted; abnormal cost, penalties, finance and imputed cost stay out; what matters is disclosed.', links: ['c1', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

const X = { wages: 90_000, fixed: 1_20_000, normal: 10_000, actual: 8000, variable: 40_000, material: 2_04_000, credit: 24_000, grant: 10_000, freight: 6000, fine: 5000 };
export const LOT = (() => {
  const material = X.material - X.credit + X.freight - X.grant;
  const absorbed = (X.fixed / X.normal) * X.actual;
  return { material, absorbed, left: X.fixed - absorbed, total: material + X.wages + X.variable + absorbed };
})();
const n = (x: number) => r(x).replace('₹ ', '');

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A plant can make 50,000 units a year by its specification. After holidays and planned servicing it can make 42,000. In ordinary years it makes 36,000 on average. This year it made 30,000. What is its actual capacity utilisation?',
    hints: ['Which of the capacities is the base of this percentage?'],
    working: '30,000 ÷ 50,000 = 60%.',
    explanation: 'It is 60%. Utilisation is stated as a percentage of installed capacity.',
    choices: [
      ['83.33%', 'Divided by normal capacity.', 'Normal capacity is the base for absorbing fixed overheads, not for utilisation.', 'key'],
      ['71.43%', 'Divided by practical capacity.', 'The standard takes installed capacity as the base.'],
      ['72.00%', 'Took normal capacity as the output.', 'The output of this year is 30,000 units.'],
      '60.00%',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A state government pays a firm ₹ 2,00,000 towards the wages of new workers, whose gross pay is ₹ 9,00,000. How is the grant shown in a cost statement under the standards?',
    hints: ['Which cost does the grant relate to?'],
    working: '₹ 9,00,000 − ₹ 2,00,000 = ₹ 7,00,000 of employee cost.',
    explanation: 'It is deducted from employee cost, and the deduction is disclosed.',
    choices: [
      ['As an income after the cost of sales', 'Showed it as income of the business.', 'A grant for one element of cost reduces that element.', 'key'],
      'As a deduction from employee cost, with a disclosure',
      ['As a deduction from administrative overheads', 'Took a general head for a specific grant.', 'It relates to the wages of the workers.'],
      ['Not at all, because it is not a cost', 'Left the grant out.', 'Without the deduction the cost would be too high.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why there are standards**',
      'Two accountants can find two costs for the same product and both can be careful. One adds interest, the other does not. One spreads fixed overheads over a bad year’s output, the other over a normal year’s. **Cost Accounting Standards** settle such points, so that costs can be compared between units, firms and years, trusted by managers and regulators, and checked by an auditor.',
      '',
      `**How they came about.** Cost accounting in India became a regulated profession in 1959. Company law later asked some classes of companies to keep cost records and have them audited. Different firms kept these records in different ways, so a Cost Accounting Standards Board was set up to write common rules. Today **section 148 of the Companies Act, 2013** and the Companies (Cost Records and Audit) Rules, 2014 say who must keep such records and who needs a cost audit, and the records have to follow the standards. The Board of the company appoints a cost accountant as cost auditor. The auditor gives the report to the Board within ${REPORT_DAYS} days of the close of the year. The company files it with the Central Government, with its remarks if any, within ${FILING_DAYS} days of receiving it.`,
      '',
      '**What the board does.** It issues the standards and guidance on them, explains doubtful points, helps members to prepare uniform cost statements, and persuades firms and the government to use them. It considers Indian law and practice, and looks at standards abroad. If a later law conflicts with a standard, the law prevails.',
      '',
      '**How to read any standard.** Nearly all follow one order: introduction and objective, scope, definitions, **principles of measurement** (how much?), **assignment** (to what?), **presentation** (where shown?) and **disclosure** (what must be explained?).',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'CAS 1 to 12: subject and the point to remember',
      head: ['Standard', 'Subject', 'Remember'],
      rows: [
        ['CAS 1', 'Classification of cost', 'Five bases: nature, traceability, function, behaviour, process'],
        ['CAS 2', 'Capacity determination', 'Utilisation is measured on installed capacity; revised in 2024'],
        ['CAS 3', 'Production and operation overheads', 'Fixed part on normal capacity, variable part on actual output'],
        ['CAS 4', 'Cost of production, acquisition or supply', 'Free inputs in; interest out; higher of normal and actual use'],
        ['CAS 5', 'Average cost of transportation', 'Weighted average; no detention or demurrage'],
        ['CAS 6', 'Material cost', 'Price net of credits and discounts, with freight and duties'],
        ['CAS 7', 'Employee cost', 'Pay and all benefits; retirement schemes are spread'],
        ['CAS 8', 'Cost of utilities', 'Each utility by itself, with its distribution cost'],
        ['CAS 9', 'Packing material cost', 'Primary to production, secondary to distribution'],
        ['CAS 10', 'Direct expenses', 'Traceable; one-time payments are spread'],
        ['CAS 11', 'Administrative overheads', 'General management only; no finance cost'],
        ['CAS 12', 'Repairs and maintenance cost', 'Overhaul is spread; spares given to contractors count'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'The standards one after the other',
    steps: [
      { title: 'Capacity: CAS 2', md: '**Installed** capacity comes from the specification or an expert’s study. A bottleneck limits it. **Practical** capacity is what is left after holidays, planned servicing, set-up time and loss of efficiency through age. A lack of orders is not deducted. **Normal** capacity is the average of three to five ordinary years. **Idle** capacity is installed less actual, and it has two parts. From installed down to normal is **normal idle capacity**, whose cost is already in the rate. From normal down to actual is **abnormal idle capacity**, whose cost is not charged to the units. If output is above installed capacity, the difference is **excess utilisation**.' },
      { title: 'Material and packing: CAS 6 and 9', md: 'Value receipts at the price with duties, freight and insurance, less trade discount, refundable taxes, subsidies and recoveries. An import takes the exchange rate of the **transaction date**. The good quantity bears a **normal** loss. Issues follow one method, such as FIFO or weighted average, consistently. Primary packing is a part of the cost of production; secondary packing is a distribution overhead; reusable packing is charged by the number of uses.' },
      { title: 'Employees and direct expenses: CAS 7 and 10', md: 'Employee cost is gross pay and the full cost of all benefits, less what employees pay for them. It includes bonus and the pay of executive directors. Fees of **non-executive** directors are administrative overheads. Pay for past years under a court order is left out. Voluntary retirement cost is spread. Overtime premium and idle time go to the job if it caused them, otherwise to overheads. Direct expenses, such as a royalty on output or hire for one job, go straight to the cost object. If they are too small to matter, they may join the overheads.' },
      { title: 'Overheads: CAS 3 and 11', md: 'Sharing rests on **cause and effect** or on **benefits received**. A facility kept ready is shared on the benefit expected. Under CAS 3 the rate for fixed overheads always rests on **normal** capacity, so a busy year absorbs more than was spent. Under- and over-absorption appear in the reconciliation statement. Administration of the works is a production overhead. For the head office, shared services go by use, shared infrastructure by readiness to serve, and general management by a rational basis such as turnover.' },
      { title: 'Utilities and repairs: CAS 8 and 12', md: 'A utility for own use bears material, pay, direct expenses and factory overheads, with distribution. A transfer to another company also bears administrative overheads, and a sale to outsiders bears marketing overheads too. A stand-by plant’s upkeep is included. Repairs take in all the resources used, whoever does the work. Preventive, planned and breakdown repairs are separate activities.' },
      { title: 'Supply and transport: CAS 4 and 5', md: 'CAS 4 was written for goods used within the firm. Its present form finds the cost needed for the value of a supply under the Goods and Services Tax. Many books and questions still use its old name, “captive consumption”; the method of finding the cost is much the same. The tax rules may then add a percentage to this cost to fix the value. Fixed overheads are divided by normal capacity or actual use, **whichever is higher**, so a supply never bears more than was spent. In a slack year this gives the same rate as CAS 3; in a busy year the rate is lower. What a slack year leaves unabsorbed is an abnormal cost. CAS 5 finds **equalised freight**: a weighted average. Inward freight goes to material and outward freight to the cost of sales.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: one statement, five standards',
    md: [
      `Hemavati Tiles made ${n(X.actual)} boxes. Normal capacity is ${n(X.normal)} boxes. Material was billed at ${r(X.material)}, which includes tax of ${r(X.credit)} with a full credit. Freight inward was ${r(X.freight)}, and a subsidy of ${r(X.grant)} came for the clay. Wages were ${r(X.wages)}, variable production overheads ${r(X.variable)} and fixed production overheads ${r(X.fixed)}. A fine of ${r(X.fine)} was also paid.`,
      '',
      `Fixed overheads are absorbed at ${n(X.fixed)} ÷ ${n(X.normal)} = ₹ 12 a box, so ${r(LOT.left)} is not absorbed. It goes to the reconciliation statement, and the fine is disclosed.`,
    ].join('\n'),
    table: {
      caption: 'Cost of the boxes made (₹)',
      head: ['Item', 'Working', 'Amount', 'Standard'],
      rows: [
        ['Material', `2,04,000 − 24,000 + 6,000 − 10,000`, n(LOT.material), 'CAS 6'],
        ['Wages', 'As paid', n(X.wages), 'CAS 7'],
        ['Variable overheads', 'On actual output', n(X.variable), 'CAS 3'],
        ['Fixed overheads', '8,000 × 12', n(LOT.absorbed), 'CAS 2 and 3'],
        ['Fine', 'Left out', 'Nil', 'All'],
        ['**Cost of 8,000 boxes**', '₹ 50.25 a box', `**${n(LOT.total)}**`, 'CAS 4'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Rules that nearly every standard repeats**',
      '**Subsidies, grants and recoveries** are deducted from the cost they relate to.',
      '**Abnormal cost**, if it is material and can be measured, is left out and disclosed.',
      '**Fines, penalties, damages and demurrage** are left out and disclosed.',
      '**Interest and other finance cost** are left out of every element. CAS 17 deals with them.',
      '**Imputed cost**, such as assumed rent, is left out of cost statements. In the cost books and in decisions a firm may still use it.',
      '**Standard cost** may be used, if variances with normal reasons are added back and those with abnormal reasons are left out.',
      '**A change of method** needs a reason: a law, a standard, or a better presentation. Its effect is disclosed.',
      '**Disclosure** covers the basis of assignment, dealings with related parties, cost in foreign exchange, subsidies, recoveries, and what was left out. Only what is material, significant and measurable is disclosed, in the statement, in a footnote or in a schedule.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the cost of a unit not rise in a slack year?**',
      `If the fixed overheads of ${r(X.fixed)} were spread over the ${n(X.actual)} boxes made, each box would bear ₹ 15 and not ₹ 12. Nothing about the box has changed. The extra ₹ 3 is the cost of machines standing still.`,
      '',
      `Normal capacity keeps the two apart. The box costs what it costs in an ordinary year, and the ${r(LOT.left)} of idle capacity is shown by itself, where a manager can see it.`,
      '',
      'The same thought explains most of the rules on this page. A flood, a fine or a court order for past wages says nothing about what it takes to make the product in ordinary times.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'The usual order of a standard', 'Introduction, objective, scope, definitions, principles of measurement, assignment, presentation, disclosure.', 'Measurement: at what amount? Assignment: to which cost object?', 'Mixing up presentation (where shown) and disclosure (what is explained).'),
  card('c1', 'CAS 1 to 6 by number', '1 classification, 2 capacity, 3 production overheads, 4 cost of production and supply, 5 transport, 6 material.', 'A question on average freight: CAS 5.', 'Taking CAS 3 for all overheads. Administrative overheads have CAS 11.'),
  card('c1', 'CAS 7 to 12 by number', '7 employees, 8 utilities, 9 packing, 10 direct expenses, 11 administrative overheads, 12 repairs.', 'Steam: CAS 8. Cartons: CAS 9.', 'Exchanging CAS 9 and CAS 10.'),
  card('c1', 'Law and standards', 'Section 148 of the Companies Act, 2013 allows the government to call for cost records and cost audit. If a law conflicts with a standard, the law prevails.', 'The rules of 2014 name the classes of companies.', 'Thinking that every company needs a cost audit.'),
  card('c2', 'Installed, practical, normal', 'Installed: the most the plant can make. Practical: less unavoidable internal stoppages. Normal: the average of ordinary years.', '50,000, 42,000 and 36,000 units.', 'Deducting a lack of orders to find practical capacity.'),
  card('c2', 'Actual capacity utilisation', 'Output of the period as a percentage of installed capacity.', '30,000 of 50,000 units: 60%.', 'Using normal capacity as the base.'),
  card('c2', 'Normal and abnormal idle capacity', 'Normal idle = installed − normal: its cost is in the rate. Abnormal idle = normal − actual: its cost is kept out of the units.', '50,000 installed, 36,000 normal, 30,000 made: 14,000 normal, 6,000 abnormal.', 'Counting all 20,000 idle units as abnormal.'),
  card('c3', 'Value of material received', 'Price with duties not refunded, freight and insurance, less trade discount, tax credits, subsidies and recoveries.', '₹ 2,04,000 − ₹ 24,000 credit + ₹ 6,000 freight.', 'Adding interest or demurrage.'),
  card('c3', 'Import and exchange rate', 'Use the rate on the date of the transaction. A later change up to the payment is not a cost of the material.', '$ 1,000 bought at ₹ 90, paid at ₹ 92: ₹ 90,000.', 'Using the amount finally paid.'),
  card('c3', 'Primary and secondary packing', 'Primary packing is a part of the cost of production. Secondary packing is a distribution overhead.', 'Wrapper of a toffee; carton of 40 packets.', 'Placing both under distribution.'),
  card('c4', 'What employee cost includes', 'Pay, allowances, bonus, ex gratia, contributions to funds and all benefits, less recoveries from employees.', 'House costing ₹ 8,000 a month, rent taken ₹ 1,000: ₹ 7,000.', 'Taking the market rent of the house instead of its cost to the firm.'),
  card('c4', 'Directors’ pay', 'Executive directors: employee cost, even if fixed on profit. Non-executive directors: administrative overheads.', 'Sitting fees go to administrative overheads.', 'Treating a share of profit as no cost.'),
  card('c4', 'One-time direct expense', 'Spread it over the estimated output or benefit.', 'Design fee ₹ 5,00,000 for 1,00,000 units: ₹ 5 a unit.', 'Charging it to the first lot.'),
  card('c5', 'Absorbing production overheads', 'Variable: on actual production. Fixed: on normal capacity.', '₹ 1,20,000 ÷ 10,000 normal units = ₹ 12.', 'Dividing fixed overheads by a slack year’s output.'),
  card('c5', 'Assigning head office cost', 'Shared services: actual use. Shared infrastructure: readiness to serve. General management: a rational basis, such as turnover.', 'Car pool by kilometres; managing director’s office by turnover.', 'Using turnover for everything.'),
  card('c6', 'Cost of a utility', 'Own use: material, pay, direct expenses and factory overheads, with distribution. To another company: also administrative overheads. Sold: also marketing overheads.', 'Steam lines to the shops are a part of the cost of steam.', 'Adding head office cost to power for own use.'),
  card('c6', 'Major overhaul', 'It restores an asset for more than a year, so its cost is spread on a rational basis.', '₹ 2,00,000 once in 4 years: ₹ 50,000 a year.', 'Charging it to the year of the work.'),
  card('c7', 'CAS 4: free inputs', 'Include material supplied free by the customer, and a share of the cost of free tools and moulds.', 'Mould of ₹ 1,00,000 for 20,000 units: ₹ 5 a unit.', 'Leaving them out because nobody paid.'),
  card('c7', 'Fixed overheads: CAS 3 and CAS 4', 'CAS 3: always on normal capacity. CAS 4: on normal capacity or actual use, whichever is higher.', '₹ 6,00,000, normal 20,000 hours, actual 24,000: ₹ 30 under CAS 3, ₹ 25 under CAS 4.', 'Taking the lower of the two for CAS 4.'),
  card('c7', 'Equalised freight', 'Total cost of transport ÷ total quantity or tonne-kilometres, without detention, demurrage and abnormal repairs.', '200 t at ₹ 400 and 300 t at ₹ 600: ₹ 520.', 'Taking the simple average of ₹ 500.'),
  card('c8', 'Five things kept out of cost', 'Material abnormal cost; fines, penalties and damages; finance cost; imputed cost; pay for past periods.', 'A flood, a fine, interest, assumed rent, arrears under a court order.', 'Leaving them out without a disclosure.'),
  card('c8', 'Subsidy or grant', 'Deduct it from the cost to which it relates.', 'Grant for apprentices’ wages: less employee cost.', 'Showing it as other income.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'After a new tax law, one paragraph of a Cost Accounting Standard no longer agrees with the law. The standard has not been revised yet. What should a firm do?',
    hints: ['Which of the two has more force?'],
    working: 'A standard works within the law. Where the two conflict, the law prevails.',
    explanation: 'It follows the law on that point, and the standard on all others.',
    choices: [
      ['Follow the standard until it is revised', 'Put the standard above the law.', 'A standard cannot override the law.', 'key'],
      ['Follow neither until the board decides', 'Stopped applying both.', 'The law applies from the day it comes into force.'],
      'Follow the law on that point',
      ['Choose the one that gives the lower cost', 'Let the result decide.', 'A method is never chosen for the figure it gives.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In a workshop, normal capacity is 20,000 hours, and fixed production overheads are ₹ 6,00,000. The workshop ran for 22,000 hours this year. Under CAS 3, what is the position of fixed overheads?',
    hints: ['Absorbed = actual hours × rate on normal capacity.'],
    working: 'Rate: ₹ 6,00,000 ÷ 20,000 = ₹ 30. Absorbed: 22,000 × ₹ 30 = ₹ 6,60,000. More than the ₹ 6,00,000 incurred by ₹ 60,000.',
    explanation: 'They are over-absorbed by ₹ 60,000, and this is shown in the reconciliation statement.',
    choices: [
      ['Fully absorbed, with no difference', 'Used the actual hours for the rate.', 'CAS 3 fixes the rate on normal capacity.', 'key'],
      ['Under-absorbed by ₹ 60,000', 'Reversed the difference.', 'More hours than normal absorb more than was spent.'],
      ['Under-absorbed by ₹ 54,545', 'Worked on the actual hours and reversed the difference.', 'The rate is ₹ 30, on normal capacity.'],
      'Over-absorbed by ₹ 60,000',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A medicine is sold in strips. Ten strips go into a printed carton, and 48 cartons into a shipping box. The product leaflet lies in the carton. Under CAS 9, which of these are primary packing?',
    hints: ['Which of them hold or preserve the medicine, or are needed to use it?'],
    working: 'Strips preserve the tablets. The leaflet is needed for their use. Cartons and shipping boxes hold the strips for storing, moving and display.',
    explanation: 'The strips and the leaflet. Cartons and shipping boxes are secondary packing.',
    choices: [
      'The strips and the leaflet',
      ['The strips and the cartons', 'Took whatever the shop shows for primary packing.', 'The carton holds strips that already protect the tablets.', 'key'],
      ['The strips, the cartons and the shipping boxes', 'Counted every container.', 'Only what is essential to hold and preserve the product is primary.'],
      ['The shipping boxes only', 'Exchanged the two kinds.', 'The shipping box is for transport.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'In its cost statement a firm included assumed rent of ₹ 60,000 for its own building, left out ₹ 25,000 of normal idle time wages, and deducted a wage subsidy of ₹ 15,000 from the cost. The total shown is ₹ 8,00,000. What should it be under the standards?',
    hints: ['Check each of the three: is it right as it stands?'],
    working: '₹ 8,00,000 − ₹ 60,000 + ₹ 25,000 = ₹ 7,65,000. The subsidy was treated rightly.',
    explanation: 'It should be ₹ 7,65,000. Imputed rent goes out, normal idle time comes in, and the subsidy stays deducted.',
    choices: [
      ['₹ 7,40,000', 'Left out the normal idle time.', 'Normal idle time is a cost.'],
      ['₹ 7,80,000', 'Added the subsidy back.', 'A subsidy is rightly deducted from the cost it relates to.', 'key'],
      '₹ 7,65,000',
      ['₹ 8,25,000', 'Kept the assumed rent.', 'Imputed cost is not included in a cost statement.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A factory makes its own power. A diesel set stands by for failures of the main plant; its crew and insurance cost ₹ 90,000 a year, though it ran for only six hours. How is the ₹ 90,000 treated under CAS 8?',
    hints: ['What do the shops get, even in a year without a failure?'],
    working: 'The set gives the shops security. The cost of keeping it ready is a committed cost of the utility, and it is shared on the benefit expected.',
    explanation: 'It is included in the cost of power, as the cost of keeping a stand-by utility ready.',
    choices: [
      ['It is abnormal, as the set hardly ran', 'Judged the cost by the hours run.', 'A stand-by set is meant to be idle in ordinary times.', 'key'],
      'It is a part of the cost of power',
      ['It is charged only to the shop that used the six hours', 'Shared it on actual use.', 'All the shops could count on it, so expected benefit is the basis.'],
      ['It is an administrative overhead of the entity', 'Placed it with general management.', 'It serves production.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: twelve standards, one way to think'),
  cardsLevel(T, 2, 'Cards: numbers, terms and treatments'),
  questionLevel(T, 3, 'recognition', 'Know the standards', 10, 0.8, {
    templateIds: ['C13.which-standard', 'C13.match-number-and-title', 'C13.which-capacity', 'C13.common-treatment', 'C13.tf-common-rules'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First practice', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Rules with the hints open', 8, 0.7, {
    templateIds: ['C13.true-about-the-standards', 'C13.true-about-overheads', 'C13.basis-for-sharing', 'C13.true-about-utilities-and-repairs', 'C13.true-about-supply-and-transport', 'C13.true-common-rules'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'From rule to figure', 10, 0.7, {
    templateIds: ['C13.normal-capacity', 'C13.practical-capacity-in-hours', 'C13.imported-material', 'C13.one-time-fee-as-direct-expense', 'C13.overhead-in-a-unit', 'C13.administrative-overheads-of-the-year', 'C13.cost-of-steam-for-own-use'],
  }),
  questionLevel(T, 7, 'medium', 'Rules and figures together', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Cost Accounting Standards Board', definition: 'The body that drafts the Cost Accounting Standards and guidance on them.' },
  { term: 'Installed capacity', definition: 'The most a plant can make, by its specification or an expert’s study.' },
  { term: 'Practical capacity', definition: 'Installed capacity less unavoidable stoppages that arise inside the plant.' },
  { term: 'Normal capacity', definition: 'The output achieved or achievable on average over several ordinary periods.' },
  { term: 'Normal idle capacity', definition: 'Installed capacity less normal capacity.' },
  { term: 'Abnormal idle capacity', definition: 'Normal capacity less actual utilisation, when the actual is lower.' },
  { term: 'Bottleneck', definition: 'The stage of a line that holds back all the others because it can handle less.' },
  { term: 'Equalised freight', definition: 'The average freight for a unit, weighted by quantity and distance.' },
  { term: 'Primary packing', definition: 'Packing that is essential to hold and preserve a product for its user.' },
  { term: 'Secondary packing', definition: 'Packing that helps to store, move, display or promote a product.' },
  { term: 'Stand-by utility', definition: 'A source of power, water or the like that is kept ready in case the main one fails.' },
  { term: 'Major overhaul', definition: 'Repair done at intervals of more than a year to bring an asset back to working condition.' },
  { term: 'Captive consumption', definition: 'Use of a firm’s own output within the firm.' },
  { term: 'Abnormal idle time', definition: 'Paid time lost through an unusual event such as a strike or an accident.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M3',
    unitTitle: 'Cost Accounting Standards (CAS 1 to CAS 24)',
    title: 'Cost Accounting Standards 1 to 12',
    summary:
      'Why the standards exist and how each is built; classification, capacity, production and administrative overheads, cost of production and supply, transport, material, employees, utilities, packing, direct expenses and repairs; how each is measured, assigned, presented and disclosed; and the common rules on abnormal cost, subsidies, penalties, finance cost and imputed cost.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
