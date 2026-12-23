/**
 * C01 Cost accounting: meaning, purpose and use in decisions: the topic pack. The five terms, the
 * objectives, cost accounting beside financial and management accounting, control and reduction,
 * the methods and techniques of costing, and how cost figures serve a decision.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks } from './costing.helpers';

const T = 'C01';

const concepts: Concept[] = [
  { id: 'c1', title: 'Cost, costing and related terms', oneLiner: 'Cost is an amount; costing finds it; cost accounting records and reports it; cost accountancy is the whole discipline; cost management acts on it.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Objectives of cost accounting', oneLiner: 'To find the cost of each product and service, to control it, and to give managers figures for prices, plans and decisions.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Cost and financial accounting', oneLiner: 'Financial accounting reports on the whole business, mainly for outsiders; cost accounting looks at each product and department, for managers.', links: ['c4', 'c2'] },
  { id: 'c4', title: 'Management accounting', oneLiner: 'It brings cost, financial and other information together to advise managers on plans and policy.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Cost control and cost reduction', oneLiner: 'Control keeps cost within a target already set; reduction lowers unit cost for good without harming quality.', links: ['c1', 'c2'] },
  { id: 'c6', title: 'Methods and techniques of costing', oneLiner: 'The method (job, batch, contract, process, service, unit) follows the kind of work; the technique (standard, marginal and others) follows the use to be made of the figures.', links: ['c1', 'c5'] },
  { id: 'c7', title: 'Costs in decisions', oneLiner: 'A decision turns on the costs and revenues that would be different under each choice.', links: ['c2', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

/** A small workshop with three products; the figures are checked in the pack test. */
export const STORY = {
  stools: { sales: 240000, cost: 198000 },
  racks: { sales: 310000, cost: 322000 },
  desks: { sales: 450000, cost: 384000 },
} as const;
const profitOf = (k: keyof typeof STORY) => STORY[k].sales - STORY[k].cost;
export const STORY_TOTAL = profitOf('stools') + profitOf('racks') + profitOf('desks');

const checks = lessonChecks(T, [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A clerk works out that one stool uses material, labour and other resources worth ₹ 330. What is the figure of ₹ 330 called?',
    hints: ['Is it an amount, or an activity?'],
    working: 'It is the money value of the resources used, so it is the cost; working it out is costing.',
    explanation: 'The amount is the cost. The act of finding it is costing.',
    choices: [
      ['Costing', 'Took the process for the amount.', 'Costing is what the clerk is doing, not the figure that results.', 'key'],
      'Cost',
      ['Cost accountancy', 'Took the whole discipline for one figure.', 'Cost accountancy is the subject as a whole.'],
      ['Cost control', 'Saw control where nothing has been controlled.', 'Control needs a target and action to keep to it.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The workshop in the lesson wants to know whether its racks make a profit. Which records will tell it?',
    hints: ['Which accounts show each product separately?'],
    working: 'Only cost accounts set the cost of each product against its sales.',
    explanation: 'Product-wise profit comes from the cost accounts. The financial accounts show only the profit of the whole workshop.',
    choices: [
      'Its cost accounts',
      ['Its balance sheet', 'Looked for a product’s profit in a statement of position.', 'The balance sheet shows what the workshop owns and owes.', 'key'],
      ['Its bank statement', 'Took receipts and payments for profit.', 'The bank statement does not separate the products or show costs not yet paid.'],
      ['Its overall profit and loss account', 'Expected the overall account to show one product.', 'It gives one profit for all the products together.'],
    ],
  },
]);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A workshop that makes a profit and still loses money**',
      'A small workshop makes stools, racks and desks. The year’s accounts show a good profit, so the owner is content. A new clerk asks a simple question: how much does each product earn?',
      'Nobody knows. The books say what was spent on timber, wages and power for the whole workshop, but not on which product.',
      '',
      'Answering that question is the work of **cost accounting**. Keep five terms apart:',
      '**Cost** is the money value of the resources used for something. It may be actual, or notional, such as a fair rent for a building the owner already has.',
      '**Costing** is the technique and process of finding the cost.',
      '**Cost accounting** records costs, traces them to products and departments, compares them with what they should have been, and reports them.',
      '**Cost accountancy** is the whole discipline: the principles of costing and cost accounting put into practice to control cost and judge profitability.',
      '**Cost management** is what managers do with the information: plan, control and lower costs.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: which product earns the profit?',
    md: [
      'The clerk traces every cost to a product. The result is in the table.',
      `1. Stools earn ${r(profitOf('stools'))} and desks earn ${r(profitOf('desks'))}.`,
      `2. Racks lose ${r(-profitOf('racks'))}.`,
      `3. The total is ${r(profitOf('stools'))} + ${r(profitOf('desks'))} - ${r(-profitOf('racks'))} = ${r(STORY_TOTAL)}, the same profit that the year’s accounts showed.`,
      'The total was right all along, but it hid the loss on racks. Now the owner can act: raise the price, lower the cost, or make fewer racks.',
    ].join('\n'),
    table: {
      head: ['Product', 'Sales', 'Total cost', 'Profit or loss'],
      rows: [
        ['Stools', r(STORY.stools.sales), r(STORY.stools.cost), `Profit ${r(profitOf('stools'))}`],
        ['Racks', r(STORY.racks.sales), r(STORY.racks.cost), `Loss ${r(-profitOf('racks'))}`],
        ['Desks', r(STORY.desks.sales), r(STORY.desks.cost), `Profit ${r(profitOf('desks'))}`],
      ],
    },
  },
  { type: 'check', question: checks[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Three branches of accounting',
      head: ['Point', 'Financial accounting', 'Cost accounting', 'Management accounting'],
      rows: [
        ['Main reader', 'Owners, lenders, tax authorities', 'Managers', 'Managers, for policy'],
        ['Looks at', 'The business as a whole', 'Each product, job or department', 'Whatever the decision needs'],
        ['Looks', 'Back, at past transactions', 'Back and ahead, with standards and estimates', 'Mainly ahead'],
        ['How often', 'Usually once a year', 'As often as needed', 'As often as needed'],
        ['Closing stock', 'Lower of cost and net realisable value', 'At cost', '—'],
        ['Need under law', 'Yes', 'Mostly voluntary; certain companies must keep cost records', 'None'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why keep two sets of figures from the same bills?**',
      'Outsiders need one reliable result for the whole business, in a settled form. Managers need detail, quickly, in whatever form helps them act.',
      'One report cannot serve both. So the same wage sheet is used twice: once as part of total wages, and once divided between stools, racks and desks.',
    ].join('\n'),
  },
  { type: 'check', question: checks[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Methods of costing follow the kind of work',
      head: ['Method', 'Suits', 'Examples'],
      rows: [
        ['Job', 'Separate orders to a customer’s requirements', 'Printing, repairs, interior decoration'],
        ['Batch', 'Lots of identical articles', 'Medicines, toys, readymade garments'],
        ['Contract', 'Large works at the customer’s site', 'Bridges, roads, buildings'],
        ['Process', 'Continuous stages', 'Sugar, oil refining, chemicals'],
        ['Service (operating)', 'Services', 'Buses, hospitals, hotels'],
        ['Unit (output)', 'One uniform product from one operation', 'Quarries, brick kilns'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Using costs in a decision',
    steps: [
      { title: 'Name the choices', md: 'For example, make a part or buy it; accept an order or refuse it.' },
      { title: 'List what changes', md: 'Take only the costs and revenues that would be different. Rent that is paid either way is left out, and so is money already spent.' },
      { title: 'Compare', md: 'The better choice is the one that leaves more profit.' },
      { title: 'Think of the rest', md: 'Quality, delivery and customers’ goodwill also count. Cost figures support the manager; they do not replace the manager.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why is cost reduction more than spending less?**',
      'A supervisor who brings a cost back to its target has controlled it. A cheaper cloth that tears in a week has only moved the loss to the customer.',
      'Cost reduction means a lower cost for each unit that lasts, with the product as fit for its purpose as before. It questions the target itself.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Cost', 'The money value of the resources used for a product, service or activity. It may be actual or notional.', 'Material, wages and other expenses of ₹ 330 for one stool are its cost.', 'Thinking that only money paid in cash can be a cost.'),
  card('c1', 'Costing', 'The technique and process of finding out costs. The word is mostly used with another word, as in job costing.', 'Adding up what one printing order used in order to arrive at its cost.', 'Using “costing” for the amount itself.'),
  card('c1', 'Cost accounting and cost accountancy', 'Cost accounting is the system that records, analyses and reports costs. Cost accountancy is wider: the whole discipline, practised as a science, an art and a practice, to control costs and judge profitability.', 'Monthly product cost reports are cost accounting; the profession as a whole practises cost accountancy.', 'Putting cost accounting above cost accountancy. Cost accountancy is the wider term.'),
  card('c1', 'Cost management', 'Acting on cost information: planning costs, controlling them and lowering them.', 'Changing a supplier because a cost report shows a saving.', 'Stopping once the cost is known.'),
  card('c2', 'Main objectives of cost accounting', 'To find the cost of each product, process and department; to control costs and show up waste; to guide prices; to supply data for budgets, stock control and decisions.', 'A report shows that one machine spoils twice as much material as the others.', 'Naming only the finding of cost and forgetting control and decisions.'),
  card('c2', 'Why product-wise profit matters', 'The total profit of a business can hide a loss on one product. Cost accounting shows each product separately.', `Stools and desks earn ${r(108000)} together, racks lose ${r(12000)}, and the accounts show ${r(96000)}.`, 'Assuming that every product is profitable because the business is.'),
  card('c3', 'Cost accounts and financial accounts: differences', 'Financial accounts cover the whole business, mainly for outsiders, once a year, in money. Cost accounts cover each product or department, for managers, as often as needed, in money and quantities.', 'The balance sheet goes to the bank; the cost of each job goes to the works manager.', 'Saying that cost accounts show only the profit of the whole business.'),
  card('c3', 'Cost accounts and financial accounts: what they share', 'Both can use double entry, both start from the same vouchers and invoices, and both show a profit or loss.', 'One wage sheet serves the wages account and the cost of each job.', 'Thinking that cost accounts cannot use double entry.'),
  card('c3', 'Closing stock in the two sets of accounts', 'Cost accounts carry stock at cost. Financial accounts carry it at the lower of cost and net realisable value.', `Goods that cost ${r(50000)} and would fetch ${r(46000)} stand at ${r(50000)} in the cost accounts and ${r(46000)} in the financial accounts.`, 'Using the lower-of-two rule in cost accounts.'),
  card('c3', 'Are cost records required by law?', 'For most businesses cost accounts are voluntary. Under the Companies Act, 2013, the classes of companies named in the rules must keep cost records.', 'A small workshop keeps cost accounts because they are useful, not because it must.', 'Saying either that every business must keep them or that no one ever has to.'),
  card('c4', 'Management accounting', 'Bringing together cost, financial and other information to help managers plan and decide. No law fixes the form of its reports.', 'Advice on whether to open a second plant, based on costs, accounts and a market forecast.', 'Limiting it to figures in money. Market share or staff turnover may matter as well.'),
  card('c5', 'Cost control', 'Keeping actual cost within a standard or budget already set, by comparing the two and acting on the difference.', 'Power should cost ₹ 4 a unit; when it reaches ₹ 4.60, the cause is found and removed.', 'Calling a return to the old target a cost reduction.'),
  card('c5', 'Cost reduction', 'A real and permanent fall in the cost of a unit, without harm to its quality or use. It challenges the standard itself.', 'A new cutting layout saves cloth on every shirt from now on.', 'Counting a temporary fall in material prices, or a poorer product, as cost reduction.'),
  card('c6', 'Methods of costing', 'Job: separate orders. Batch: lots of identical articles. Contract: large site work. Process: continuous stages. Service: services. Unit: one uniform product.', 'A bridge uses contract costing; a bus company uses service costing.', 'Choosing process costing for a lot of identical articles made once; that is a batch.'),
  card('c6', 'Techniques of costing', 'Historical: after the event. Standard: set in advance and compared. Marginal: only variable costs go to products. Absorption: fixed production costs too. Uniform: the same principles in several firms.', 'A mill that fixes the yarn for each bedsheet beforehand uses standard costing.', 'Calling uniform costing a separate method. It is a common way of applying the methods.'),
  card('c7', 'Costs that count in a decision', 'Only costs and revenues that differ between the choices. Money already spent, and costs that go on either way, are left out.', 'In deciding whether to buy a part, factory rent is ignored if it will be paid anyway.', 'Including a share of rent in the saving from buying a part.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: Question[] = handWritten(T, [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which order goes from the narrowest term to the widest?',
    hints: ['Which one only finds a figure, and which is the whole discipline?'],
    working: 'Costing finds the cost. Cost accounting also records, analyses and reports it. Cost accountancy is the whole discipline.',
    explanation: 'Costing, then cost accounting, then cost accountancy.',
    choices: [
      ['Cost accounting, costing, cost accountancy', 'Put cost accounting below costing.', 'Costing only finds the cost; cost accounting does that and more.', 'key'],
      ['Cost accountancy, cost accounting, costing', 'Listed the terms from widest to narrowest.', 'The question asks for the narrowest first.'],
      'Costing, cost accounting, cost accountancy',
      ['Costing, cost accountancy, cost accounting', 'Put cost accounting above cost accountancy.', 'Cost accountancy is the widest of the three.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'At the year end goods that cost ₹ 80,000 can be sold for ₹ 74,000 after expenses. At what figure do they stand in the financial accounts and in the cost accounts?',
    hints: ['Only one of the two follows the rule of the lower figure.'],
    working: 'Financial accounts use the lower of cost and net realisable value, ₹ 74,000. Cost accounts carry stock at cost, ₹ 80,000.',
    explanation: 'Financial accounts: ₹ 74,000. Cost accounts: ₹ 80,000.',
    choices: [
      ['₹ 74,000 in both', 'Applied the lower-of-two rule to the cost accounts.', 'Cost accounts carry stock at cost.', 'key'],
      ['₹ 80,000 in both', 'Ignored the fall in value in the financial accounts.', 'Financial accounts must show the lower figure.'],
      ['Financial ₹ 80,000; cost ₹ 74,000', 'Exchanged the two rules.', 'It is the financial accounts that use the lower figure.'],
      'Financial ₹ 74,000; cost ₹ 80,000',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Four departments report a lower cost per unit this year. Which report shows cost reduction?',
    hints: ['Is the saving lasting, the unit’s own, and without harm to quality?'],
    working: 'A shorter method that keeps quality gives a lasting saving. The other falls are temporary, come at the cost of quality, or only bring cost back to target.',
    explanation: 'The new method gives a real and lasting fall in unit cost with quality kept.',
    choices: [
      ['Material prices fell for three months and have since gone up again', 'Counted a temporary fall in prices.', 'The saving came from the market and has already gone.'],
      'A new method cuts one operation, and quality is unchanged',
      ['Thinner cloth is now used, and more customers return the shirts', 'Counted a saving that harms quality.', 'A saving that makes the product worse is not cost reduction.', 'key'],
      ['Power cost had gone above the target and is now back to it', 'Took control for reduction.', 'Bringing cost back to a target is cost control.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A garment maker cuts and stitches 4,000 identical school shirts for one size, then 3,000 for the next size. Each lot is kept separate. Which method of costing fits?',
    hints: ['What is the cost first collected for: one shirt, one lot, or one stage?'],
    working: 'The cost is collected for each lot of identical shirts and divided by the number in the lot.',
    explanation: 'Batch costing: each lot is costed as a whole, and the cost per shirt follows by division.',
    choices: [
      ['Job costing', 'Treated a lot of identical shirts as one order to special requirements.', 'Job costing suits orders that differ from one another; these are lots of identical articles.', 'key'],
      ['Contract costing', 'Chose the method for large site works.', 'Contract costing is for bridges, buildings and the like.'],
      'Batch costing',
      ['Service costing', 'Chose the method for services.', 'Shirts are goods, not a service.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A machine bought last year for ₹ 90,000 can no longer be sold for anything. A job done on it would bring in ₹ 40,000 and need ₹ 32,000 of material and wages. The machine will not be used for anything else. By how much would the job change the profit?',
    conventions: ['Other costs of the business stay the same.'],
    hints: ['Does the ₹ 90,000 change if the job is refused?'],
    working: 'The ₹ 90,000 is gone whether the job is taken or not. Extra revenue ₹ 40,000 less extra cost ₹ 32,000 = ₹ 8,000.',
    explanation: 'The job adds ₹ 8,000. Money already spent and not recoverable has no place in the comparison.',
    choices: [
      ['It would reduce the profit by ₹ 82,000', 'Charged the job with the money already spent on the machine.', 'That money is gone whichever choice is made.', 'key'],
      ['It would raise the profit by ₹ 40,000', 'Left out the material and wages.', 'They are extra costs of the job.'],
      ['It would leave the profit unchanged', 'Thought an unsaleable machine cannot add to profit.', 'The job brings in more than it adds in cost.'],
      'It would raise the profit by ₹ 8,000',
    ],
  },
]);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the profit that hid a loss'),
  cardsLevel(T, 2, 'Cards: terms, branches and methods'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C01.term-from-meaning', 'C01.objective-of-cost-accounting', 'C01.branch-from-task', 'C01.method-from-business', 'C01.tf-objectives'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First practice', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Branches, control and techniques', 10, 0.7, {
    templateIds: ['C01.true-cost-vs-financial', 'C01.true-three-branches', 'C01.control-or-reduction', 'C01.true-control-and-reduction', 'C01.technique-from-description'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 7, 'medium', 'What the figures show', 10, 0.7, {
    templateIds: ['C01.profit-without-the-loss-maker', 'C01.saving-from-a-better-method', 'C01.price-from-cost', 'C01.information-for-a-decision', 'C01.tf-decisions'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Cost', definition: 'The money value of resources used for a product, service or activity; actual or notional.' },
  { term: 'Costing', definition: 'The technique and process of finding out costs.' },
  { term: 'Cost accounting', definition: 'The system that records, analyses, compares and reports costs.' },
  { term: 'Cost accountancy', definition: 'The whole discipline of costing and cost accounting, applied to control costs and judge profitability.' },
  { term: 'Cost management', definition: 'Planning, controlling and lowering costs with the help of cost information.' },
  { term: 'Cost ascertainment', definition: 'Finding out what something has cost.' },
  { term: 'Cost control', definition: 'Keeping actual cost within a standard or budget.' },
  { term: 'Cost reduction', definition: 'A real and lasting fall in unit cost without harm to quality.' },
  { term: 'Management accounting', definition: 'Using cost, financial and other information to advise managers on plans and policy.' },
  { term: 'Standard cost', definition: 'What a unit should cost, worked out before production.' },
  { term: 'Method of costing', definition: 'The way costs are collected, chosen to suit the kind of work: job, batch, contract, process, service or unit.' },
  { term: 'Technique of costing', definition: 'The way costs are used or charged, whatever the method: historical, standard, marginal, absorption or uniform.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M4',
    unitTitle: 'Fundamentals of cost accounting',
    title: 'Cost accounting: meaning, purpose and use in decisions',
    summary:
      'What cost, costing, cost accounting, cost accountancy and cost management mean; what cost accounting is for; how it differs from financial and management accounting; cost control and cost reduction; the methods and techniques of costing; and how cost figures guide prices and other decisions.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
