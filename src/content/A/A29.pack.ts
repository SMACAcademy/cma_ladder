/**
 * A29 Accounting frameworks, principles, and capital against revenue: the topic pack. Where rules come from, what the
 * principles do in hard cases, policy against estimate, and the line between an asset and an expense.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A29';

const concepts: Concept[] = [
  { id: 'c1', title: 'Where the rules come from', oneLiner: 'Law first, standards and regulators under it, and ideas where the rules are silent.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Concepts in hard cases', oneLiner: 'Whose transaction is it, has income been earned, and which period does it belong to?', links: ['c3', 'c5'] },
  { id: 'c3', title: 'Conventions, policies and estimates', oneLiner: 'Conventions guide judgement. A new policy, a new estimate and an old error are three different things.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Capital or revenue expenditure', oneLiner: 'Look for an asset that the business controls, and for the moment when it was ready for use.', links: ['c5', 'c6'] },
  { id: 'c5', title: 'Receipts, profits and losses', oneLiner: 'Money can be income, a debt, an exchange of assets or capital. Only the first is profit.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'What a wrong class does to two years', oneLiner: 'A cost in the wrong class moves profit from one year to another and distorts the Balance Sheet.', links: ['c4'] },
];

// ---------------------------------------------------------------- the worked example

/** Payments of a company that opens a workshop on 1 October 2025; machinery lasts ten years. */
export const EX = { price: 6_00_000, freight: 25_000, test: 20_000, samples: 5000, course: 30_000, campaign: 80_000, moving: 40_000, life: 10, months: 6 } as const;
export const cost = EX.price + EX.freight + EX.test - EX.samples;
export const atOnce = EX.course + EX.campaign + EX.moving;
export const depreciation = (cost * EX.months) / (EX.life * 12);
export const charge = atOnce + depreciation;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A company finds out that a machine will last six years in all and not ten. It also finds that the freight for the machine was left out of its cost by mistake last year. How are the two matters called under AS 5?',
    hints: ['One rests on new facts. The other was wrong from the start.'],
    working: 'New life: a new judgement. Freight left out: an omission in the accounts of last year.',
    explanation: 'The first is a change of estimate, and the second is a prior period item.',
    choices: [
      ['Both are changes of estimate', 'Took the omission for a judgement.', 'The freight was known last year and was forgotten.', 'key'],
      ['Both are prior period items', 'Took the old life for an error.', 'It was a fair judgement with the facts of that time.'],
      'The first is a change of estimate, and the second is a prior period item',
      ['The first is a change of policy, and the second is a change of estimate', 'Took a new life for a new method.', 'The method of depreciation is the same as before.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company buys a used lathe for ₹ 2,00,000. Before the first use it pays ₹ 30,000 for new bearings. A year later it pays ₹ 25,000 for bearings again. How are the two amounts treated?',
    hints: ['Was the lathe ready for use before the payment?'],
    working: 'First bearings: needed to make the lathe ready. Second: upkeep.',
    explanation: 'The first amount belongs to the cost of the lathe, and the second is an expense.',
    choices: [
      ['Both are expenses, as bearings wear out', 'Judged by the thing that was bought.', 'The first set was needed before the lathe could work at all.', 'key'],
      'The first belongs to the cost, and the second is an expense',
      ['Both belong to the cost, as the lathe needs bearings', 'Added upkeep to the cost.', 'The second set only keeps the lathe as it was.'],
      ['The first is an expense, and the second belongs to the cost', 'Exchanged the two.', 'The line is the moment when the lathe was ready.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Four frameworks, and how they fit together**',
      '- **Legal:** Acts and the rules under them. For a company, the Companies Act, 2013 asks for accrual accounts that give a true and fair view, and Schedule III gives the form.',
      '- **Institutional:** accounting standards, developed by the professional body. For companies they get legal force through Rules under the Act.',
      '- **Regulatory:** SEBI for listed companies, the RBI for banks, IRDAI for insurers. They can ask for more than the Act.',
      '- **Conceptual:** aims, definitions and qualities of useful information. It helps where no standard speaks. It does not override a standard.',
      '',
      '**If sources conflict, the law comes first.** A company that deviates from a standard has to disclose the deviation, the reasons and the effect in money. The note explains the treatment. It does not make it right.',
      '',
      '**Two sets of standards.** Some companies follow Ind AS. The others follow the Accounting Standards (AS). Two sound companies can therefore show different figures for the same facts. This topic uses AS.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Concepts answer questions',
    md: 'Do not learn the names alone. Each concept answers a question that a bookkeeper has to ask.',
    table: {
      caption: 'Concepts at work',
      head: ['Question', 'Concept', 'Example'],
      rows: [
        ['Whose transaction is it?', 'Entity', 'School fees paid by the shop: drawings'],
        ['Can it be measured in money?', 'Money measurement', 'An able manager: not entered'],
        ['Will the business go on?', 'Going concern', 'Machines at cost less depreciation, not at scrap value'],
        ['Has the income been earned?', 'Realisation', 'Advance from a customer: a liability'],
        ['Which period does it belong to?', 'Accrual and periodicity', 'Interest earned but not received: income'],
        ['Which income caused the cost?', 'Matching', 'Expected repairs under guarantee: charged with the sale'],
        ['At what amount?', 'Cost', 'A machine bought cheaply: the price paid'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Conventions guide judgement**',
      '- **Prudence:** likely losses are provided for, and likely gains wait. It is no licence for hidden reserves: too much provision now makes a later profit too high.',
      '- **Consistency:** the same method from year to year. A change is allowed if a law or a standard requires it, or if the accounts become more appropriate.',
      '- **Materiality:** what could influence a reader? Size counts, and so does nature. A small payment to a director may be material.',
      '- **Full disclosure:** good news and bad news. If it matters, it is told.',
      '',
      '**Three things that look alike (AS 5)**',
      '- **New policy:** FIFO before, weighted average now. The basis is new. A material effect is disclosed.',
      '- **New estimate:** a life of ten years before, seven now. The basis is old, and the judgement is new. It works from now on.',
      '- **Prior period item:** an error or omission in earlier accounts. It is shown separately.',
      'Under Ind AS 8, a new policy and a material error are normally carried back into the earlier years.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Capital or revenue? Three tests**',
      '- **Is there an asset that the business controls?** Advertising and training may help for years, but the business controls nothing that comes from them. AS 26 and AS 10 make them expenses.',
      '- **Was the cost needed to get the asset ready?** Freight, installation, testing and stamp duty belong to the cost. The proceeds of test samples are deducted.',
      '- **Is there more than before?** An addition or a real improvement is capital. Upkeep is an expense, however large the bill.',
      '',
      '**Older rules that AS 10 and AS 26 have replaced.** Some books and older exam answers still treat the cost of moving a factory and of forming a company as capital expenditure. Heavy advertising was **deferred revenue expenditure**: a part was charged each year, and the rest stood among the assets. Under these standards all three are expenses when they arise.',
      '',
      '**What to write in an exam answer.** Give the present rule and name the standard: “an expense of this year under AS 26”. Then add one line on the older view, such as “it was once deferred and written off over some years”. If the question itself tells you to spread the cost, follow the question.',
      '',
      '**Replacing a large part.** Under AS 10 a new motor or lift with a life of its own is an asset. What is left of the old part leaves the books.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: opening a workshop',
    md: [
      `A company buys machinery for ${r(EX.price)} for a new workshop. It is ready on 1 October 2025 and will last ${EX.life} years without a residual value. The other payments are in the table. Samples from the test run bring ${r(EX.samples)}.`,
      '',
      `**Cost of the machinery:** ${n(EX.price)} + ${n(EX.freight)} + ${n(EX.test)} − ${n(EX.samples)} = **${r(cost)}**.`,
      `**Expenses at once:** ${n(EX.course)} + ${n(EX.campaign)} + ${n(EX.moving)} = **${r(atOnce)}**.`,
      `**Depreciation for six months:** ${n(cost)} ÷ ${EX.life} × 6/12 = **${r(depreciation)}**.`,
      `**Charge of the year:** ${n(atOnce)} + ${n(depreciation)} = **${r(charge)}**. The machinery stands at ${r(cost - depreciation)} on 31 March 2026.`,
    ].join('\n'),
    table: {
      caption: 'Payments for the workshop (₹)',
      head: ['Payment', 'Amount', 'Treatment'],
      rows: [
        ['Freight and installation', n(EX.freight), 'Cost of the machinery'],
        ['Material for the test run', n(EX.test), 'Cost, less samples'],
        ['Course for the workers', n(EX.course), 'Expense'],
        ['Opening campaign', n(EX.campaign), 'Expense'],
        ['Moving old machines', n(EX.moving), 'Expense'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Receipts and results**',
      '- Money may be **income**, a **liability** (loan, deposit, advance), an **exchange of assets** (old debtors, a van sold at book value) or **capital**.',
      '- Selling a fixed asset: only the difference between price and book value reaches profit.',
      '- **Capital profits and losses** come from fixed assets and from raising money. **Revenue profits and losses** come from regular trade. Bad debts are revenue losses.',
      '',
      '**A wrong class and two years**',
      '- An asset charged as an expense: profit too **low** this year, too **high** in the years that follow, as depreciation is missing.',
      '- An expense entered as an asset: the other way round.',
      '- A private cost of the owner charged as an expense: this year only.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not simply follow the benefit?**',
      'A good campaign helps for years, so why is it an expense? Because an asset has to be controlled. A company can sell a machine or keep others from using it. It cannot keep customers from forgetting an advertisement. If hope were enough, a company with large and useless spending would show large assets. The strict test makes the Balance Sheet a list of things that are really there.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Act and standard conflict', 'The Act is followed.', 'A standard is made under the law.', 'Choosing the more detailed rule.'),
  card('c1', 'No standard deals with a transaction', 'Use the aims and definitions of the conceptual framework, and standards on similar matters.', 'A new kind of digital right.', 'Leaving the transaction out.'),
  card('c1', 'Deviation from a standard: what is disclosed?', 'The deviation, the reasons and the financial effect.', 'Section 129 of the Companies Act.', 'Thinking that the note makes a wrong treatment right.'),
  card('c1', 'Fundamental assumptions of AS 1', 'Going concern, consistency, accrual.', 'If one is not followed, the company says so.', 'Adding prudence, which guides the choice of policies.'),
  card('c2', 'Advance from a customer', 'A liability until the goods are delivered: realisation concept.', '₹ 40,000 received in March for goods of May.', 'Entering a sale when the money comes.'),
  card('c2', 'Repairs expected under a guarantee', 'Provided for in the year of the sale: matching.', '2% of the sales by experience.', 'Waiting for the repairs.'),
  card('c2', 'Substance over form', 'The real effect counts, and not only the name of the contract.', 'A sale with a duty to buy back is a loan.', 'Believing the title of the paper.'),
  card('c3', 'Policy or estimate?', 'Policy: a new basis. Estimate: a new judgement on the same basis.', 'FIFO to average: policy. Rate of doubtful debts 2% to 4%: estimate.', 'Calling every change a policy.'),
  card('c3', 'Prior period item', 'Income or expense that arises now from an error or omission in earlier accounts.', 'An invoice of last year that was mislaid.', 'Using it for an estimate that turned out differently.'),
  card('c3', 'Two sides of materiality', 'Size and nature.', 'A small rent paid to a director’s firm.', 'Looking at the amount only.'),
  card('c3', 'Limit of prudence', 'No hidden reserves: assets are not understated on purpose.', 'Good stock at half its cost: wrong.', 'Taking the lowest figure for the best.'),
  card('c4', 'Moving a factory (AS 10)', 'An expense.', 'Taking down, transport and setting up of old machines.', 'Adding it to the machines, as in older books.'),
  card('c4', 'Deferred revenue expenditure: older view and present rule', 'Older view: spread over some years, with the rest among the assets. AS 26: an expense when it arises.', 'A heavy launch campaign.', 'Giving only the older view in an answer.'),
  card('c4', 'Test run of a new machine', 'Part of its cost, less the proceeds of the samples.', '₹ 20,000 − ₹ 5,000 = ₹ 15,000.', 'Showing the samples as income.'),
  card('c4', 'Large part replaced (AS 10)', 'The new part is an asset. The carrying amount of the old part is taken out.', 'A new lift in an old building.', 'Leaving both parts in the books.'),
  card('c4', 'Research and development (AS 26)', 'Research is an expense. Development becomes an asset only if strict conditions are met.', 'Finding out whether an idea works: research.', 'Carrying research forward.'),
  card('c5', 'Insurance claim: capital or revenue?', 'It follows the thing that was lost.', 'Stock: revenue. Building: capital.', 'Calling every claim capital.'),
  card('c5', 'Regular instalments of a loan received', 'Capital receipts, although they come regularly.', 'A bank pays out a loan in ten parts.', 'Judging by the word “regular”.'),
  card('c6', 'Machine charged to Repairs', 'This year’s profit too low, later profits too high.', 'Depreciation is missing in the later years.', 'Thinking that the error ends with the year.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A company adds a cooling unit to a machine for ₹ 1,20,000. The machine now makes 500 pieces an hour. It made 400 when it was new, and 350 lately. On the same day the company has the machine painted for ₹ 8,000. How much is added to the cost of the machine?',
    hints: ['Compare with the machine when it was new.'],
    working: 'Cooling unit: 500 against 400 pieces, an improvement. Paint: upkeep.',
    explanation: '₹ 1,20,000. The unit lifts the output above the level that was first expected.',
    choices: [
      ['₹ 1,28,000', 'Added the paint.', 'It changes nothing in what the machine can do.', 'key'],
      ['Nothing', 'Took the unit for a repair.', 'A repair would bring the machine back to 400 pieces at most.'],
      '₹ 1,20,000',
      ['₹ 80,000, for 100 of the 150 pieces', 'Split the cost by output.', 'The unit is one asset with one cost.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Repairs of ₹ 1,00,000 made on 1 April 2025 were added to a machine that is depreciated at 10% a year on cost. The machine will be used for many years. The profits of 2025-26 and 2026-27 were found without noticing the error. By how much are they wrong?',
    hints: ['What was left out in the first year, and what was charged in each year?'],
    working: '2025-26: ₹ 1,00,000 missing, ₹ 10,000 charged. 2026-27: ₹ 10,000 charged for nothing.',
    explanation: '2025-26 is ₹ 90,000 too high, and 2026-27 is ₹ 10,000 too low.',
    choices: [
      ['₹ 1,00,000 too high, and then right', 'Forgot the depreciation.', 'It is charged in both years.', 'key'],
      ['₹ 90,000 too low, and then ₹ 10,000 too high', 'Confused the direction.', 'An expense is missing in the first year, so its profit is too high.'],
      ['₹ 90,000 too high, and then ₹ 10,000 too high', 'Took the second year in the same direction.', 'The second year bears a depreciation that is not due.'],
      '₹ 90,000 too high, and then ₹ 10,000 too low',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A coaching centre receives ₹ 6,00,000 on 1 January 2026 for a course of six months. By 31 March it has given half of the lessons. What does its Balance Sheet of 31 March show for this course?',
    hints: ['What does the centre still owe?'],
    working: 'Half of ₹ 6,00,000 is earned. The other half is owed in lessons.',
    explanation: 'A liability of ₹ 3,00,000 for lessons still to be given.',
    choices: [
      ['Nothing, as the fees are income of the year', 'Took the money for the income.', 'Three months of lessons are still owed.', 'key'],
      ['An asset of ₹ 3,00,000 for lessons still to be given', 'Took a duty for a claim.', 'The students have paid, and the centre has to perform.'],
      'A liability of ₹ 3,00,000 for lessons still to be given',
      ['A liability of ₹ 6,00,000 until the course ends', 'Waited for the end of the course.', 'Half of the lessons have been given.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which framework of accounting do the standards on stock and on fixed assets belong to?',
    hints: ['Who develops them?'],
    working: 'Standards are developed by the professional body to which this task was given.',
    explanation: 'The institutional framework.',
    choices: [
      ['The conceptual framework', 'Took standards for ideas.', 'It gives aims and definitions, and no detailed rules.', 'key'],
      ['The regulatory framework', 'Thought of SEBI and the RBI.', 'Regulators supervise a market or a trade.'],
      'The institutional framework',
      ['The legal framework', 'Took the force of the standards for their source.', 'The Rules make them binding on companies, but they are developed by an institution.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A firm buys land for ₹ 10,00,000 and sells it years later for ₹ 14,00,000. It deals in cloth. What is the ₹ 4,00,000?',
    hints: ['Is selling land the trade of this firm?'],
    working: '₹ 14,00,000 − ₹ 10,00,000 = ₹ 4,00,000, from an asset held for use.',
    explanation: 'A capital profit.',
    choices: [
      ['A revenue receipt', 'Took the gain for income of the trade.', 'The firm deals in cloth and not in land.', 'key'],
      'A capital profit',
      ['A capital receipt', 'Named the gain like the whole price.', 'The price received is a capital receipt. The question asks about the gain in it.'],
      ['A revenue profit', 'Forgot what the firm deals in.', 'It would be one for a dealer in land.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: rules, principles and the line between asset and expense'),
  cardsLevel(T, 2, 'Cards: concepts, conventions and classes'),
  questionLevel(T, 3, 'recognition', 'Recognise the principle and the class', 10, 0.8, {
    templateIds: ['A29.true-sources-of-rules', 'A29.principle-behind-an-entry', 'A29.true-conventions', 'A29.where-a-payment-goes', 'A29.what-a-receipt-brings', 'A29.tf-receipts-profits-and-losses'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 4, 'practice', 'First practice', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Figures, step by step', 8, 0.7, {
    templateIds: ['A29.cost-of-a-machine-in-place', 'A29.cost-of-a-self-built-store', 'A29.from-cash-surplus-to-profit', 'A29.sales-income-behind-the-receipts'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Asset or expense', 10, 0.7, {
    templateIds: ['A29.capital-or-revenue-in-hard-cases', 'A29.cost-of-a-self-built-store', 'A29.effect-on-two-years', 'A29.sales-income-behind-the-receipts'],
  }),
  questionLevel(T, 7, 'medium', 'Judgement with principles', 10, 0.7, {
    templateIds: ['A29.which-rule-is-followed', 'A29.match-principle-and-damage', 'A29.policy-estimate-or-error', 'A29.conventions-in-judgement', 'A29.from-cash-surplus-to-profit'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'GAAP', definition: 'Generally accepted accounting principles: the common concepts, conventions, standards and procedures.' },
  { term: 'Conceptual framework', definition: 'Aims, definitions and qualities on which accounting standards are built.' },
  { term: 'Accounting policy', definition: 'A principle or method that an entity chooses for its accounts, such as FIFO for stock.' },
  { term: 'Accounting estimate', definition: 'A judgement on an uncertain amount, such as the useful life of a machine.' },
  { term: 'Prior period item', definition: 'Income or expense that arises now because of errors or omissions in earlier accounts.' },
  { term: 'Materiality', definition: 'The importance of an item for the decisions of readers, by its size or its nature.' },
  { term: 'Substance over form', definition: 'Accounting for the real effect of a transaction and not only for its legal form.' },
  { term: 'Capital expenditure', definition: 'Spending that creates or improves an asset for use over more than one period.' },
  { term: 'Revenue expenditure', definition: 'Spending that is used up in running the business and is charged to profit.' },
  { term: 'Deferred revenue expenditure', definition: 'An older name for revenue spending that was written off over several years, such as a heavy campaign. AS 26 now asks for an expense at once, as no asset arises.' },
  { term: 'Capital profit', definition: 'A gain from outside regular trade, for example on the sale of land held for use.' },
  { term: 'Intangible asset', definition: 'An identifiable asset without physical form and not being money, such as a patent.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Accounting frameworks, principles, and capital against revenue',
    summary:
      'How law, standards, regulators and the conceptual framework fit together; concepts and conventions applied to hard cases; a change of policy, a change of estimate and a prior period item; capital and revenue expenditure under AS 10 and AS 26; receipts, profits and losses; the effect of a wrong class on the profits of two years.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
