/**
 * C11 Direct expenses and sharing overheads: the topic pack. Direct expenses under CAS 10; collecting,
 * coding and classifying overheads; allocation and apportionment; primary distribution; and secondary
 * distribution by the direct, step, repeated and simultaneous equation methods.
 */
import { apportion, reciprocalDistribution, reciprocalTotals, repeatedDistribution, type ServiceDept } from '@/engine/costing/overheads';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C11';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a direct expense is', oneLiner: 'A cost other than material and employee cost that can be linked to one product, job or service.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Measuring direct expenses', oneLiner: 'CAS 10 keeps in the real, normal, net cost, and spreads a one-time payment over the output it helps.', links: ['c1'] },
  { id: 'c3', title: 'Collecting and classifying overheads', oneLiner: 'Documents bring in each indirect cost, a code groups it, and classes show its element, function and control.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Allocation and bases of sharing', oneLiner: 'A cost of one department goes there whole; a common cost is shared by what caused it or who gained.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Primary distribution', oneLiner: 'Every department, production or service, takes its own overheads and its share of the common ones.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Direct and step methods', oneLiner: 'Service costs move to production: straight there, or one department after another in a fixed order.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Departments that serve each other', oneLiner: 'Repeated distribution or simultaneous equations deal with service that flows in both directions.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked example

const DEPTS = ['Machining', 'Assembly', 'Stores', 'Repairs'] as const;
type Dept = (typeof DEPTS)[number];
const row = (...xs: number[]) => Object.fromEntries(DEPTS.map((d, i) => [d, xs[i] as number])) as Record<Dept, number>;

/** Chenab Tools, June 2026. */
export const COSTS = { rent: 40_000, welfare: 18_000, depreciation: 30_000 } as const;
export const BASES = { allocated: row(22_000, 16_500, 6500, 3000), area: row(400, 300, 200, 100), staff: row(30, 40, 10, 10), plant: row(20, 6, 2, 2) } as const;
const rent = apportion(COSTS.rent, BASES.area);
const welfare = apportion(COSTS.welfare, BASES.staff);
const depreciation = apportion(COSTS.depreciation, BASES.plant);
export const PRIMARY = row(...DEPTS.map((d) => BASES.allocated[d] + (rent[d] as number) + (welfare[d] as number) + (depreciation[d] as number)));
const STORES: ServiceDept = { name: 'Stores', cost: PRIMARY.Stores, gives: { Machining: 50, Assembly: 30, Repairs: 20 } };
const REPAIRS: ServiceDept = { name: 'Repairs', cost: PRIMARY.Repairs, gives: { Machining: 50, Assembly: 40, Stores: 10 } };
const PRODUCTION = { Machining: PRIMARY.Machining, Assembly: PRIMARY.Assembly };
export const FULL = reciprocalTotals(STORES, REPAIRS).map((x) => Math.round(x)) as [number, number];
export const FINAL = reciprocalDistribution(PRODUCTION, STORES, REPAIRS);
export const ROUNDS = repeatedDistribution(PRODUCTION, STORES, REPAIRS, 10);

const n = (x: number) => r(x).replace('₹ ', '');
const line = (label: string, basis: string, xs: Readonly<Record<string, number>>) => [label, basis, ...DEPTS.map((d) => n(xs[d] as number))];

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A firm hires a special press for one product at ₹ 60,000 a year. It gets a grant of ₹ 15,000 towards the hire, and pays a fine of ₹ 5,000 for noise from the press. What direct expense does the product bear?',
    conventions: ['The amounts are measured under CAS 10.'],
    hints: ['One of these comes off, and one stays out.'],
    working: '₹ 60,000 − ₹ 15,000 = ₹ 45,000. The fine is left out.',
    explanation: '₹ 45,000. A grant lowers the cost, and a fine is not a direct expense.',
    choices: [
      ['₹ 50,000', 'Included the fine.', 'Fines and penalties are left out of direct expenses.', 'key'],
      ['₹ 60,000', 'Did not take off the grant.', 'The product bears only the net cost of the hire.'],
      '₹ 45,000',
      ['₹ 80,000', 'Added all three amounts.', 'A grant received is deducted, and a fine is left out.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In the worked example, someone takes 50% and 50% of the primary costs of Stores and Repairs as the share of Machining. What goes wrong?',
    hints: ['Add up what would be charged to Machining and Assembly together.'],
    working: 'Machining and Assembly would take 80% of Stores and 90% of Repairs. The remaining 20% and 10% would reach no production department.',
    explanation: 'Part of the service cost would be left with nobody. The percentages belong to the full costs, which hold the charges between the two service departments.',
    choices: [
      ['Machining would be charged twice for Stores', 'Looked for a double charge.', 'The charge is too small, not too large.', 'key'],
      'Part of the service cost would reach no product',
      ['Nothing; the result is the same as before', 'Thought the primary cost and the full cost lead to the same share.', 'The full costs are higher, by what each department got from the other.'],
      ['Assembly would have to bear the rent of Stores', 'Went back to the primary distribution.', 'Rent was shared in the first stage and does not come up again.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A cost that belongs to one job, and a cost that belongs to all**',
      'Chenab Tools hires a crane for one customer’s order. It also pays rent for a factory in which every order is made. The crane is a **direct expense**: neither material nor employee cost, but linked to one cost object. The rent is an **overhead**: it cannot be linked to one order in an economical way, so it has to be shared.',
      '',
      'Royalty on each unit made, job charges, hire of equipment for one job, a design or mould for one order, and travel for one job are direct expenses. They are part of **prime cost**, though nothing of them can be seen in the product.',
      '',
      '**How CAS 10 measures them.** Take the price paid with duties and taxes for which no credit is available, less trade discount. Deduct grants and recoveries. Leave out finance cost, imputed cost, penalties, damages and any abnormal part. Spread a one-time payment, such as a know-how fee, over the output that will gain from it. An item too small to matter may go into overheads.',
      '',
      '**A point on royalty.** Exam problems often list royalty on units sold among direct expenses too. CAS 20 looks at what the royalty is for: one for product or process know-how is a cost of production, one for a brand is a cost of sales. If the question lists it without a purpose, take it as a direct expense, worked on the units **sold**, and say in a note that you have done so.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'From the document to the department',
      head: ['Step', 'What happens', 'Example'],
      rows: [
        ['Collect', 'Requisitions, time cards, invoices, the cash book and journal vouchers bring in each cost', 'Grease drawn for the workshop: stores requisition'],
        ['Code', 'A standing order number or code groups like items', '204-03: indirect material, Repairs'],
        ['Classify', 'By element, by function, by control, and by behaviour for decisions', 'Factory rent: indirect expense, production, not controllable by the foreman'],
        ['Allocate', 'A cost of one department goes there whole', 'Wages of the storekeeper: Stores'],
        ['Apportion', 'A common cost is shared on a basis, by cause and effect or by benefits received', 'Rent on floor area; welfare on employees'],
        ['Reapportion', 'Costs of service departments move to production departments', 'Stores on requisitions; Repairs on repair hours'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**On what principle is a common cost shared?**',
      'CAS 3 names two principles: **cause and effect**, and **benefits received**. A department is charged for what it caused or for the service it got.',
      '',
      'An exam answer on the principles of apportionment may also need three older ideas. **Ability to pay**: the departments whose products earn the most bear the most. **Survey**: a study of actual use over a period fixes the shares, where no ready basis fits. **Efficiency**: the shares follow production targets, so a department that beats its target has a lower cost per unit. Ability to pay is simple to state but hard to defend, because it makes a department pay for doing well.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: primary distribution at Chenab Tools',
    md: [
      `In June 2026 the common costs were rent ${r(COSTS.rent)}, staff welfare ${r(COSTS.welfare)} and depreciation ${r(COSTS.depreciation)}. Machining and Assembly make the goods. Stores and Repairs serve them. The four departments have 400, 300, 200 and 100 sq. m, 30, 40, 10 and 10 employees, and machines worth ₹ 20, 6, 2 and 2 lakh.`,
      '',
      'All four departments take a share now, service departments included. Rent follows space, welfare follows people, and depreciation follows the value of machines.',
      '',
      'Where a facility is only kept ready, such as a stand-by generator, it is shared on the benefits **expected** from it, not on its use in the month.',
    ].join('\n'),
    table: {
      caption: 'Primary distribution summary, June 2026 (₹)',
      head: ['Item', 'Basis', ...DEPTS],
      rows: [
        line('Allocated', 'Actual', BASES.allocated),
        line('Rent', 'Area 4 : 3 : 2 : 1', rent),
        line('Welfare', 'Employees 3 : 4 : 1 : 1', welfare),
        line('Depreciation', 'Machines 10 : 3 : 1 : 1', depreciation),
        line('Total', '—', PRIMARY),
      ],
    },
  },
  {
    type: 'steps',
    title: 'Four ways to pass on service costs',
    steps: [
      { title: 'Direct method', md: 'Ignore service between service departments. Share each service cost among production departments only, in the ratio of their own percentages.' },
      { title: 'Step method', md: 'Close first the department that serves the most others. Then the next one, with what it received. A closed department gets nothing more.' },
      { title: 'Repeated distribution', md: 'Apply the percentages again and again, sending charges both ways, until the balance left is too small to matter.' },
      { title: 'Simultaneous equations', md: 'Let the full cost of each service department be an unknown: own cost plus a percentage of the other’s full cost. Solve, then share once. Trial and error reaches the same full costs by repeated estimates.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: Stores and Repairs serve each other',
    md: [
      'Stores gives 50% of its service to Machining, 30% to Assembly and 20% to Repairs. Repairs gives 50% to Machining, 40% to Assembly and 10% to Stores.',
      '',
      `Let s and t be the full costs. Then s = ${n(PRIMARY.Stores)} + 0.10t and t = ${n(PRIMARY.Repairs)} + 0.20s. Putting the second into the first, 0.98s = ${n(PRIMARY.Stores + PRIMARY.Repairs * 0.1)}, so s = **${r(FULL[0])}** and t = **${r(FULL[1])}**.`,
      '',
      `Machining bears ${n(PRIMARY.Machining)} + 50% of ${n(FULL[0])} + 50% of ${n(FULL[1])} = **${r(FINAL.Machining as number)}**. Assembly bears ${n(PRIMARY.Assembly)} + 30% of ${n(FULL[0])} + 40% of ${n(FULL[1])} = **${r(FINAL.Assembly as number)}**. Together they hold ${r((FINAL.Machining as number) + (FINAL.Assembly as number))}, the whole of the overheads.`,
      '',
      'Repeated distribution, in the table, comes to the same totals within a rupee. The shares are taken to the nearest rupee, and the last small balance is shared by the production departments.',
    ].join('\n'),
    table: {
      caption: 'Repeated distribution (₹; a figure in brackets is shared out)',
      head: ['Line', ...DEPTS],
      rows: [
        ['Primary total', ...DEPTS.map((d) => n(PRIMARY[d]))],
        ...ROUNDS.rounds.map((x) => [`${x.from} shared`, ...DEPTS.map((d) => (d === x.from ? `(${n(x.amount)})` : x.shares[d] === undefined ? '—' : n(x.shares[d])))]),
        ['Total', n(ROUNDS.production.Machining as number), n(ROUNDS.production.Assembly as number), '—', '—'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why must service costs end up in production departments?**',
      'A chair passes through Machining and Assembly. It never passes through Stores. If the cost of Stores stayed there, no chair would carry it, and prices based on cost would be too low. So every rupee is moved to a department that the product does pass through.',
      '',
      'The result is only as good as the bases. A share of rent or welfare is a fair estimate, not a fact, and another fair basis would give another figure. For decisions, managers often look at costs without such shares, which is the idea behind marginal costing.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Direct expense', 'An expense, other than direct material and direct employee cost, that can be linked to one product, job or service in an economical way. It is part of prime cost.', 'Hire of a crane for one contract.', 'Calling it an overhead because nothing of it can be seen in the product.'),
  card('c1', 'Five usual direct expenses', 'Royalty on units made, job charges paid to outsiders, hire of equipment for one job, a design or mould for one order, and travel for one job.', 'A die made for one customer’s order.', 'Adding the wages of the workers on the job, which are direct employee cost.'),
  card('c2', 'What does CAS 10 keep out of direct expenses?', 'Finance cost, imputed cost, penalties and damages, and any abnormal part that can be measured.', 'Interest on a loan taken to pay a design fee is left out.', 'Including a fine because it was paid for that job.'),
  card('c2', 'What does CAS 10 deduct from direct expenses?', 'Trade discount, taxes for which credit is available, grants and subsidies, and recoveries that relate to the expense.', 'Hire ₹ 60,000 less grant ₹ 15,000: ₹ 45,000.', 'Showing the grant as income and leaving the cost of the product too high.'),
  card('c2', 'A one-time payment for know-how', 'Divide it by the output expected to gain from it, and charge each period for the units it makes.', '₹ 6,00,000 for 2,00,000 units is ₹ 3 a unit; 30,000 units bear ₹ 90,000.', 'Charging it all to the first year.'),
  card('c2', 'Royalty on units sold', 'CAS 20 follows its purpose: know-how for the product is a cost of production, a brand is a cost of sales. Exam problems that give no purpose often list it as a direct expense.', '₹ 2 a unit on 15,000 units sold, though 20,000 were made: ₹ 30,000.', 'Working it on units made.'),
  card('c3', 'From which documents are overheads collected?', 'Stores requisitions, time and job cards, suppliers’ invoices, the cash book, and journal vouchers for costs with no cash payment.', 'Depreciation comes from a journal voucher.', 'Forgetting costs such as depreciation, for which no bill arrives.'),
  card('c3', 'Standing order number', 'A code for one class of overhead, used on every document so that like items are grouped at once.', 'All lubricants of the machine shop are booked to the same number.', 'Mixing it up with the number of a customer’s job.'),
  card('c3', 'Four ways to classify overheads', 'By element (material, labour, expenses), by function (production, administration, selling, distribution), by control, and by behaviour.', 'Salary of a sales manager: labour, selling.', 'Using behaviour to book costs. It is for analysis and decisions.'),
  card('c3', 'Research cost and development cost', 'Research looks for new knowledge. Development turns it into a product or process, and ends when normal production begins.', 'Testing a trial batch of a new paint is development.', 'Charging either of them to the products made this month as a matter of course.'),
  card('c3', 'How is research and development cost charged?', 'In one of three ways: to the profit and loss account of the year, as an asset amortised over its life, or spread over the next two or three years. CAS 18 keeps research with no specific product out of product cost.', 'A new process that will serve five years: its development cost is amortised.', 'Adding general research to the cost of this month’s output.'),
  card('c4', 'Allocation and apportionment', 'Allocation charges a whole cost to the one department that caused it. Apportionment shares a common cost among departments on a fair basis.', 'Storekeeper’s wages: allocated. Factory rent: apportioned.', 'Sharing a cost that belongs to one department.'),
  card('c4', 'Two principles for sharing overheads', 'Cause and effect: the activity that caused the cost bears it. Benefits received: each bears according to its gain.', 'Power follows running time; stand-by facilities follow expected benefits.', 'Sharing by how much a department can afford.'),
  card('c4', 'Three older ideas for sharing overheads', 'Ability to pay: those that earn most bear most. Survey: a study of use fixes the shares. Efficiency: shares follow production targets.', 'Postage shared on a survey of one month’s letters.', 'Naming ability to pay as a principle of CAS 3, which has only cause and effect, and benefits received.'),
  card('c4', 'Usual bases for common costs', 'Rent: floor area. Welfare: employees. Depreciation and insurance of machines: their value. Power: horse power × hours. Lighting: light points or meters.', 'Two shops with 300 and 100 sq. m share rent 3 : 1.', 'Using horse power alone for power, with no regard to hours.'),
  card('c5', 'Primary distribution', 'Allocated costs and shares of common costs are charged to all departments, production and service. The totals add up to the whole overhead.', 'Stores takes its share of rent in this stage.', 'Leaving service departments out of the basis.'),
  card('c5', 'Direct wages and material of a service department', 'They are overheads of that department, because it makes no product.', 'Wages of fitters in the repairs shop go into its overheads.', 'Leaving them out as if they were in prime cost.'),
  card('c6', 'Direct method of secondary distribution', 'Service given to other service departments is ignored. Each service cost is shared by the production departments in their own ratio.', '50%, 30% and 20% to a service department: share 5 : 3.', 'Taking 50% and 30% of the cost and leaving 20% with nobody.'),
  card('c6', 'Step method of secondary distribution', 'Service departments are closed one by one, beginning with the one that serves the most others. A closed department is never charged again.', 'Stores is closed first; Repairs then shares its own cost and what it got from Stores.', 'Charging a department that is already closed.'),
  card('c7', 'Simultaneous equations for service departments', 'Full cost = own cost + percentage of the other department’s full cost. Solve both, then share the full costs once.', 's = 18,500 + 0.10t and t = 11,000 + 0.20s give s = 20,000 and t = 15,000.', 'Applying the percentages to the primary costs.'),
  card('c7', 'Repeated distribution', 'Service costs are shared in turn, with charges going both ways, until the balance is negligible. The result matches simultaneous equations.', 'With 20% and 10% passed on, each round is a fiftieth of the one before.', 'Stopping after one round, which leaves cost in a service department.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A printer buys a cutting tool for one customer’s order. The tool costs ₹ 80 and the order is worth ₹ 4,00,000. How may the cost of the tool be treated?',
    hints: ['Is it worth the trouble to trace it?'],
    working: 'The tool can be traced to the order, so it is by nature a direct expense. But ₹ 80 is trifling beside the order, and CAS 10 lets an item that is not material go into overheads.',
    explanation: 'It can go into overheads, because tracing so small an amount is not worth the work.',
    choices: [
      'As an overhead, because the amount is not material',
      ['Only as a direct expense, whatever its size', 'Applied the test of tracing without regard to size.', 'Tracing has to be economical. A trifling item may go into overheads.', 'key'],
      ['As a selling cost, because a customer caused it', 'Went by the customer and not by the activity.', 'The tool is used in making the order, not in winning it.'],
      ['As a loss, because it is of no use later', 'Took a cost of the job for a loss.', 'It was used up in normal work on the order.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The foreman of a machine shop is asked to explain three overheads: the rent of the factory, the lubricants used in the shop, and the overtime worked on normal jobs. For which should the foreman answer?',
    conventions: ['Rent is fixed by the directors. The foreman orders lubricants and plans overtime.'],
    hints: ['Who can change each of them?'],
    working: 'The foreman decides on lubricants and overtime. The rent is agreed by the directors.',
    explanation: 'The lubricants and the overtime. A person answers for the costs that person can influence.',
    choices: [
      ['All three, as they arise in the shop', 'Took every cost of the shop as controllable there.', 'The share of rent is fixed at a higher level.', 'key'],
      ['The lubricants only', 'Left out the overtime.', 'The foreman plans the overtime as well.'],
      'The lubricants and the overtime',
      ['None, since overheads are fixed', 'Thought that overheads can never be controlled.', 'Many of them depend on daily decisions in the shop.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A factory keeps a generator ready for power cuts. Machining expects to need 60% of it and Packing 40%. In May there was one short cut, and only Packing used the generator. How is the cost of keeping it ready in May shared?',
    hints: ['Why was the money spent: for the use in May, or for being ready?'],
    working: 'The cost is for readiness. CAS 3 shares a stand-by facility on the benefits expected: 60% and 40%.',
    explanation: 'Machining 60% and Packing 40%. A facility kept ready serves everyone who counts on it.',
    choices: [
      ['Packing bears it all', 'Went by the actual use of the month.', 'Machining was protected too, though it did not need the generator.', 'key'],
      'Machining 60% and Packing 40%',
      ['Half each', 'Shared equally without a reason.', 'The expected need of the two differs.'],
      ['It is not charged to any department', 'Treated readiness as no benefit.', 'Being ready is a benefit, and its cost is an overhead.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Stores costs ₹ 40,000 and serves Machining 60%, Assembly 20% and Repairs 20%. Repairs costs ₹ 16,000 and serves Machining 50% and Assembly 50%. By how much does the charge to Machining for these services differ between the direct and the step method?',
    conventions: ['In the step method Stores is closed first.'],
    hints: ['Under the direct method Stores is shared 60 : 20.'],
    working: 'Direct: ₹ 40,000 × 60 ÷ 80 = ₹ 30,000, and ₹ 8,000 of Repairs: ₹ 38,000. Step: ₹ 24,000 of Stores, then half of ₹ 16,000 + ₹ 8,000 = ₹ 12,000: ₹ 36,000.',
    explanation: 'The step method charges ₹ 36,000 and the direct method ₹ 38,000, a difference of ₹ 2,000.',
    choices: [
      ['₹ 6,000', 'Compared only the shares of Stores.', 'Under the step method more of Repairs comes to Machining, which makes up ₹ 4,000 of it.', 'key'],
      ['₹ 4,000', 'Compared only the shares of Repairs.', 'The share of Stores changes as well.'],
      '₹ 2,000',
      ['Nil', 'Thought that the method cannot change the charge.', 'Only the total for both production departments together stays the same.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Two service departments give each other 20% of their service. A new manager says that solving equations is pointless, since what passes between them cancels out. When would that be true?',
    hints: ['Compare the two amounts that pass between them.'],
    working: 'With equal percentages, the two charges cancel only if the full costs are equal, and that needs equal own costs.',
    explanation: 'Only when the two departments also have the same overheads of their own.',
    choices: [
      ['Always, because the percentages are equal', 'Looked at the percentages without the costs.', '20% of a large cost is more than 20% of a small one.', 'key'],
      ['Never, because each round makes the costs larger', 'Thought that the rounds add new cost.', 'Nothing is added: the total overhead stays the same.'],
      ['When no other department uses their service', 'Forgot that the cost must reach production.', 'Someone in production has to use the service, or it has no purpose.'],
      'When both have the same overheads of their own',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one job’s cost, and everybody’s cost'),
  cardsLevel(T, 2, 'Cards: direct expenses and overheads'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C11.kind-of-expense', 'C11.true-direct-expenses', 'C11.source-document', 'C11.basis-for-an-expense', 'C11.tf-primary-distribution'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Direct expenses and bases, step by step', 8, 0.7, {
    templateIds: ['C11.how-cas-10-treats-it', 'C11.direct-expenses-of-a-product', 'C11.which-basis-was-used', 'C11.power-by-horse-power-hours', 'C11.true-principles-of-sharing', 'C11.idea-behind-the-share', 'C11.true-collecting-overheads'],
    handwrittenIds: hwIds(T, 2, 3),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Direct and step methods', 10, 0.7, {
    templateIds: ['C11.direct-method-share', 'C11.step-method-second-department', 'C11.method-of-secondary-distribution', 'C11.match-service-and-basis'],
  }),
  questionLevel(T, 7, 'medium', 'Service in both directions', 10, 0.7, {
    templateIds: ['C11.full-cost-by-equations', 'C11.amount-that-comes-back', 'C11.true-secondary-methods'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Direct expense', definition: 'A cost other than material and employee cost that can be linked to one cost object.' },
  { term: 'Overheads', definition: 'Indirect material, indirect employee cost and indirect expenses: costs that must be shared.' },
  { term: 'Standing order number', definition: 'The code under which one class of overhead is collected.' },
  { term: 'Cost pool', definition: 'A group of overheads that behave alike and can be shared on one basis.' },
  { term: 'Allocation', definition: 'Charging a whole cost to the one department that caused it.' },
  { term: 'Apportionment', definition: 'Sharing a common cost among departments on a fair basis.' },
  { term: 'Production department', definition: 'A department in which work is done on the product itself.' },
  { term: 'Service department', definition: 'A department that works for other departments, such as stores or repairs.' },
  { term: 'Primary distribution', definition: 'Charging all overheads to all departments, production and service.' },
  { term: 'Secondary distribution', definition: 'Moving the overheads of service departments to production departments.' },
  { term: 'Reciprocal service', definition: 'Service that two service departments give each other.' },
  { term: 'Full cost of a service department', definition: 'Its own overheads with its share of the other service departments’ cost.' },
  { term: 'Imputed cost', definition: 'A cost assumed for comparison though nothing was spent, such as rent on one’s own building.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M2',
    unitTitle: 'Cost ascertainment: elements of cost',
    title: 'Direct expenses and sharing overheads',
    summary:
      'What makes an expense direct and how CAS 10 measures it; collecting, coding and classifying overheads; allocation and the usual bases of apportionment; primary distribution to all departments; and passing service costs to production departments by the direct, step, repeated distribution and simultaneous equation methods.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
