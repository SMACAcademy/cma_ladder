/**
 * A83 Conceptual framework, and presentation under Ind AS 1: the topic pack. Purpose and status of the Framework, qualities, elements,
 * measures and capital maintenance; the set of statements, general features, current items and notes under Ind AS 1.
 */
import { formatRupees as r } from '@/engine/math/money';
import { profitAbove, toKeep, type Concept as Kept } from '@/generators/A/A83.shared';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A83';

const concepts: Concept[] = [
  { id: 'c1', title: 'What the Conceptual Framework is for', oneLiner: 'A guide for making and reading standards. It never overrides an Ind AS.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Qualities of useful information', oneLiner: 'Relevant and faithful first. Four more qualities enhance them.', links: ['c1', 'c8'] },
  { id: 'c3', title: 'Assets, liabilities, equity, income, expenses', oneLiner: 'A resource controlled, a duty owed, and what is left for the owners.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Four ways to measure', oneLiner: 'Historical cost, fair value, value in use or fulfilment value, and current cost.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Capital maintenance', oneLiner: 'Profit is what is left after the capital of the start has been kept.', links: ['c4', 'c3'] },
  { id: 'c6', title: 'The set of statements and its features', oneLiner: 'Four statements and notes, two years, no offsetting, nothing extraordinary.', links: ['c7', 'c8'] },
  { id: 'c7', title: 'Minimum items, current and non-current', oneLiner: 'The operating cycle, twelve months, and the rights on the last day.', links: ['c6', 'c3'] },
  { id: 'c8', title: 'Material policies, judgements, estimates', oneLiner: 'Tell users what they need to understand the figures, and no more.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- the figures of the example

/** Narmada Ltd, first year ended 31 March 2027. */
export const S = { units: 1000, price: 1000, sales: 1_400_000, inflation: 6, today: 1150, dividend: 300_000 } as const;
export const opening = S.units * S.price;
const KINDS: Kept[] = ['money', 'power', 'physical'];
export const keep = KINDS.map((k) => toKeep(k, opening, S.inflation, S.units * S.today)) as [number, number, number];
export const profit = keep.map((k) => profitAbove({ opening, closing: S.sales }, k)) as [number, number, number];

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'In the example, suppose Narmada Ltd pays its owners ₹ 3,00,000 on 31 March 2027 out of its ₹ 14,00,000. Which capital has it kept?',
    hints: ['What is left? Compare it with each of the three sums to be kept.'],
    working: 'Left: ₹ 11,00,000. To be kept: ₹ 10,00,000 in money, ₹ 10,60,000 in purchasing power, ₹ 11,50,000 for 1,000 pumps.',
    explanation: 'Money and purchasing power have been kept. But ₹ 11,00,000 buys only 956 pumps, so the company can do less business than at the start.',
    choices: [
      ['All three, as profit was ₹ 4,00,000', 'Compared the payment with one profit only.', 'In physical terms the profit was ₹ 2,50,000.', 'key'],
      ['Money only', 'Left out constant purchasing power.', '₹ 11,00,000 is above ₹ 10,60,000 as well.'],
      'Money and purchasing power, but not physical capital',
      ['Physical capital only', 'Turned the order round.', 'Physical capital asks for the highest sum here.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'On 31 March 2027 a company has a loan of ₹ 50,00,000 that falls due on 30 September 2027. The loan agreement gives it the right to extend the loan until 2030. The directors intend to repay it in September all the same. How is the loan shown under Ind AS 1 on 31 March 2027?',
    hints: ['Does a right count, or an intention?'],
    working: 'On the last day the company has the right to put off payment for more than twelve months. So the loan is non-current. The notes may have to tell users when it will be repaid.',
    explanation: 'The class depends on the rights that exist on the last day. What the company intends to do with them does not matter.',
    choices: [
      ['Current, as the directors intend to repay it in September', 'Went by the intention.', 'The class depends on the right to extend.', 'key'],
      ['Current, as its date falls within twelve months', 'Left out the right to extend.', 'The company can put off payment until 2030.'],
      'Non-current, as the right to extend existed on the last day',
      ['Half current and half non-current', 'Divided a loan that falls due in one sum.', 'It has one date and one right.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What the Conceptual Framework is for**',
      'Standards answer single questions. The **Conceptual Framework** for Ind AS, issued by the ICAI, explains the ideas behind them. It has three uses:',
      '- it helps to write standards that fit together;',
      '- it helps a company to choose a policy where no Ind AS covers a case, or where one leaves a choice;',
      '- it helps everybody to understand the standards.',
      '',
      'It is **not an Ind AS** and never overrides one.',
      '',
      '**For whom are the accounts?**',
      'They are for investors, lenders and other creditors, present and future, who decide whether to give money to the company. They do not show what the whole company is worth, but they help users to estimate it.',
      '',
      '**Qualities of useful information**',
      '- **Two fundamental ones.** **Relevance:** it can change a decision, as it helps to predict or to confirm. Materiality is a side of relevance. **Faithful representation:** it is complete, neutral and free from error.',
      '- **Four enhancing ones:** comparability, verifiability, timeliness and understandability. They cannot make irrelevant information useful.',
      '- **A limit:** the benefit has to justify the cost.',
      '',
      '**Prudence** means care in judging uncertain matters. It does not allow liabilities to be overstated.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The five elements',
      head: ['Element', 'Meaning', 'Example'],
      rows: [
        ['Asset', 'A present economic resource that the company controls as a result of past events', 'A licence to run a ferry'],
        ['Liability', 'A present duty to hand over an economic resource as a result of past events', 'Repairs owed under a warranty'],
        ['Equity', 'What is left of the assets after deducting all liabilities', 'Share capital and reserves'],
        ['Income', 'More assets or fewer liabilities, so that equity rises, apart from what owners put in', 'Sales'],
        ['Expenses', 'Fewer assets or more liabilities, so that equity falls, apart from what goes to owners', 'Wages'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Is it recorded?**',
      'An item has to meet the definition of an element. It is recorded if this gives users relevant information and a faithful picture. Great doubt, or a very low chance of money coming in or going out, may speak against it.',
      '',
      '**At what amount?**',
      '- **Historical cost:** from the price that was paid, with the costs of the deal.',
      '- **Fair value:** the price in the market today for selling an asset or handing over a liability.',
      '- **Value in use, and fulfilment value for a liability:** the present value of the cash flows that the company itself expects.',
      '- **Current cost:** what a like asset would cost today, with the costs of the deal.',
      '',
      '**When is there a profit?**',
      'Only when the capital of the start has been kept. Most companies keep **financial** capital: the money of the owners. It can be counted in rupees as they stand, or in **constant purchasing power**. Others would keep **physical** capital: the power to produce or to sell the same quantity.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one year, three profits',
    md: [
      `On 1 April 2026 the owners put ${r(opening)} into Narmada Ltd, which buys 1,000 pumps at ₹ 1,000 each. By 31 March 2027 all are sold for ${r(S.sales)} in cash. There are no other costs. Prices in general have risen by 6%. A pump now costs ₹ 1,150 to buy.`,
      '',
      `- **Money:** keep ${n(keep[0])}. Profit is 14,00,000 − 10,00,000 = ${n(profit[0])}.`,
      `- **Constant purchasing power:** keep 10,00,000 + 6% = ${n(keep[1])}. Profit is ${n(profit[1])}.`,
      `- **Physical capital:** keep enough for 1,000 pumps, 1,000 × 1,150 = ${n(keep[2])}. Profit is ${n(profit[2])}.`,
      '',
      'The rest of the rise is a **capital maintenance adjustment**. It stays in equity and is not profit.',
    ].join('\n'),
    table: {
      caption: 'Profit of Narmada Ltd for 2026-27',
      head: ['Capital maintained', 'Closing net assets ₹', 'Capital to be kept ₹', 'Profit ₹'],
      rows: [
        ['Financial, in money', n(S.sales), n(keep[0]), n(profit[0])],
        ['Financial, in constant purchasing power', n(S.sales), n(keep[1]), n(profit[1])],
        ['Physical', n(S.sales), n(keep[2]), n(profit[2])],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Ind AS 1: the set of statements**',
      'A full set has a **balance sheet**, one **statement of profit and loss** with two sections (profit or loss, then other comprehensive income), a **statement of changes in equity**, a **statement of cash flows**, and **notes**. All come with the figures of the year before. A third balance sheet, dated at the start of that year, is added if a policy or an error is put right for past years and this has a material effect on it.',
      '',
      '**General features**',
      '- **A true and fair view.** The notes say, without reserve, that Ind AS are followed. This may be said only if all requirements are met. A note does not put a wrong policy right.',
      '- **Going concern.** Management looks at least twelve months ahead. Material doubts are disclosed.',
      '- **Accrual basis**, except for cash flows.',
      '- **Material classes** of like items are shown separately.',
      '- **No offsetting**, unless an Ind AS asks for it or allows it. An allowance for doubtful debts is no offsetting.',
      '- **At least once a year**, with the same layout as before unless another one is clearly better or an Ind AS asks for it.',
      '',
      '**Minimum items and classes**',
      'Ind AS 1 lists items that the statements show at least, such as inventories, provisions and tax. Expenses are shown by **nature**, and nothing is **extraordinary**.',
      '- **Current assets:** used or sold in the operating cycle, held for trading, expected in cash within twelve months, or free cash.',
      '- **Current liabilities:** paid in the operating cycle, held for trading, due within twelve months, or without a right on the last day to put off payment for at least twelve months.',
      '- **Deferred tax** is never current.',
      '',
      '**Notes**',
      '- **Material accounting policy information:** what users need to understand other material information, such as a choice between two methods.',
      '- **Judgements** with the greatest effect on the figures.',
      '- **Estimates** that may change materially within the next year.',
      '',
      '**Ind AS 118** takes the place of Ind AS 1 for years that begin on or after 1 April 2027.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why have ideas, if there are rules?**',
      'Think of a cricket umpire. The laws of the game cover thousands of cases. Then a ball hits a drone above the pitch, and no law speaks of drones. A good umpire asks what the laws are for, and finds an answer that fits the rest.',
      'New deals appear faster than new standards. A company that knows the ideas asks: do we control something? Do we owe something? What would a lender need to know? Two companies that ask the same questions will mostly reach the same answer, even without a rule.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Status of the Conceptual Framework', 'A guide. It is not an Ind AS and does not override one.', 'A standard may depart from it on purpose.', 'Following the Framework against a standard.'),
  card('c1', 'Primary users', 'Present and future investors, lenders and other creditors.', 'A bank that thinks about a loan.', 'Naming the managers, who can get facts from inside.'),
  card('c1', 'Reporting entity', 'One that has to, or chooses to, draw up financial statements. It need not be a legal entity.', 'A group of companies.', 'Thinking that only a registered company can be one.'),
  card('c2', 'Fundamental qualities', 'Relevance and faithful representation.', 'Relevant: helps to predict or confirm. Faithful: complete, neutral, free from error.', 'Putting comparability among them.'),
  card('c2', 'Enhancing qualities', 'Comparability, verifiability, timeliness, understandability.', 'Accounts in May help more than accounts in December.', 'Thinking that they can save irrelevant information.'),
  card('c2', 'Prudence', 'Care when judging uncertain matters. It supports neutrality.', 'A provision at the best estimate.', 'Making a provision too high “to be safe”.'),
  card('c3', 'Asset', 'A present economic resource, controlled as a result of past events. A resource is a right that can bring benefits.', 'A licence that has been paid for.', 'Counting the skill of staff who may leave.'),
  card('c3', 'Liability', 'A present duty to hand over an economic resource, from past events.', 'Goods owed to a customer who has paid.', 'Counting a purchase that the board only plans.'),
  card('c3', 'Income less expenses from net assets', 'Rise in equity − paid in by owners + paid out to owners.', 'Rise 12,00,000, shares 5,00,000, dividend 2,00,000: ₹ 9,00,000.', 'Taking the whole rise in equity.'),
  card('c4', 'Fair value and current cost', 'Fair value: selling price today, without costs of the deal. Current cost: buying price today, with them.', 'Price 4,50,000, costs of buying 11,000: fair value 4,50,000, current cost 4,61,000.', 'Taking selling costs off the fair value.'),
  card('c4', 'Value in use', 'Present value of what the company expects from using an asset and selling it at the end.', 'Two years of cash and the scrap, all discounted.', 'Using the price that others would pay.'),
  card('c5', 'Financial capital maintenance', 'Profit = closing net assets above opening net assets, without dealings with owners. In money or in constant purchasing power.', '14,00,000 − 10,60,000 = ₹ 3,40,000 at 6% inflation.', 'Counting new shares as profit.'),
  card('c5', 'Physical capital maintenance', 'Profit starts only when the same quantity can be produced or bought again.', '14,00,000 − 1,000 × 1,150 = ₹ 2,50,000.', 'Using the general rise in prices.'),
  card('c6', 'Complete set under Ind AS 1', 'Balance sheet, statement of profit and loss, changes in equity, cash flows, and notes, with the year before.', 'Two of each statement at least.', 'Leaving out the statement of changes in equity.'),
  card('c6', 'Offsetting', 'Not allowed unless an Ind AS asks for it or allows it. A gain on an old machine is shown net.', 'Sale 6,42,000, fees 18,000, book value 5,60,000: gain ₹ 64,000.', 'Taking a doubtful debt allowance for offsetting.'),
  card('c6', 'Third balance sheet', 'At the start of the year before, if past figures are put right with a material effect on it.', 'Accounts for 2026-27: 1 April 2025.', 'Dating it 1 April 2026.'),
  card('c7', 'Current liability', 'In the operating cycle, for trading, due within twelve months, or no right on the last day to defer payment for twelve months.', 'Extension agreed in May 2027: still current on 31 March.', 'Going by what the directors intend.'),
  card('c7', 'Deferred tax in the balance sheet', 'Never current, even if it will reverse next year.', 'Deferred tax asset of ₹ 1,80,000: non-current.', 'Splitting it at twelve months.'),
  card('c8', 'Material accounting policy information', 'What users need to understand other material information.', 'Which of two allowed methods was chosen for goods.', 'Copying the text of every standard.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'An Ind AS asks for a certain treatment. An accountant finds that a sentence in the Conceptual Framework points the other way. Which one is followed?',
    hints: ['Which of the two is a standard notified by law?'],
    working: 'The Framework is a guide and not an Ind AS. It overrides nothing.',
    explanation: 'Some standards depart from the Framework on purpose. The standard has to be followed.',
    choices: [
      ['The Conceptual Framework, as it is the base of all standards', 'Put the guide above the rule.', 'The Framework never overrides an Ind AS.', 'key'],
      ['Either, if the choice is disclosed', 'Took a duty for a choice.', 'The standard leaves no choice here.'],
      'The Ind AS, in every such case',
      ['The one that gives the lower profit', 'Used prudence as a rule for choosing.', 'Prudence does not decide between a rule and a guide.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Which of these is a part of the complete set of financial statements under Ind AS 1?',
    hints: ['Four statements and notes. What do they show?'],
    working: 'The set: balance sheet, profit and loss, changes in equity, cash flows, and notes.',
    explanation: 'Reports outside the financial statements may be useful, but Ind AS do not deal with them.',
    choices: [
      ['The report of the board of directors', 'Took a report beside the accounts for a part of them.', 'It stands outside the financial statements.', 'key'],
      ['A value added statement', 'Took a voluntary report for a part of the set.', 'Ind AS 1 leaves such statements outside.'],
      'The statement of changes in equity',
      ['A report on the environment', 'Took a voluntary report for a part of the set.', 'Ind AS 1 leaves such reports outside.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In a year the assets of a company rose by ₹ 22,00,000 and its liabilities by ₹ 6,00,000. It issued shares for ₹ 9,00,000 and paid a dividend of ₹ 3,00,000. By how much did income exceed expenses, items in other comprehensive income included?',
    hints: ['By how much did equity rise?', 'What did the owners put in and take out?'],
    working: 'Rise in equity: ₹ 22,00,000 − ₹ 6,00,000 = ₹ 16,00,000. Less shares ₹ 9,00,000, add dividend ₹ 3,00,000: ₹ 10,00,000.',
    explanation: 'Income and expenses are changes in equity that do not come from dealings with owners.',
    choices: [
      ['₹ 16,00,000', 'Took the whole rise in equity.', 'A part of it came from the owners.', 'key'],
      ['₹ 7,00,000', 'Left out the dividend.', 'It lowered equity without being an expense.'],
      '₹ 10,00,000',
      ['₹ 4,00,000', 'Took off the dividend.', 'Equity is lower by it already, so it is added back.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A trader starts with ₹ 6,00,000, buys 300 chairs at ₹ 2,000 and sells all of them for ₹ 7,50,000. A chair now costs ₹ 2,300. Prices in general have risen by 5%. By how much is the profit under physical capital maintenance lower than under financial capital maintenance in constant purchasing power?',
    hints: ['Find the capital to be kept in both cases.'],
    working: 'Purchasing power: ₹ 7,50,000 − ₹ 6,30,000 = ₹ 1,20,000. Physical: ₹ 7,50,000 − 300 × ₹ 2,300 = ₹ 60,000. Difference: ₹ 60,000.',
    explanation: 'Chairs have become dearer faster than goods in general. Physical capital maintenance follows the price of the chairs.',
    choices: [
      ['₹ 90,000', 'Compared with capital in money.', 'Constant purchasing power keeps ₹ 6,30,000, and not ₹ 6,00,000.', 'key'],
      ['₹ 30,000', 'Took the effect of general inflation.', 'This is the difference between the two kinds of financial capital.'],
      '₹ 60,000',
      ['₹ 1,20,000', 'Took the profit in constant purchasing power.', 'The question asks for the difference.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A company under Ind AS writes its notes for 2026-27. Which of these is most likely to be material accounting policy information?',
    hints: ['Which one would a user need in order to understand a material figure?'],
    working: 'Income from long contracts is a material figure, and the judgement in it is large. How it is worked is what users need.',
    explanation: 'Information about the company’s own method for a material and difficult matter is material. General text and policies for deals that do not occur are not.',
    choices: [
      ['A sentence that inventories are dealt with by Ind AS 2', 'Took the name of a standard for information.', 'It says nothing about what the company does.', 'key'],
      ['The full text of the rules on farming, for a company without farms', 'Took more text for better notes.', 'It has no such items.'],
      'How it measures progress on long contracts, its main source of income',
      ['How it treats stamps and small office supplies', 'Took any policy for a material one.', 'No decision depends on it.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: ideas behind the accounts'),
  cardsLevel(T, 2, 'Cards: qualities, elements, statements'),
  questionLevel(T, 3, 'recognition', 'The Framework and its terms', 10, 0.8, { templateIds: ['A83.match-terms', 'A83.true-of-the-framework', 'A83.which-element', 'A83.tf-notes'], handwrittenIds: hwIds(T, 1, 2) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A83.equity-is-what-is-left', 'A83.which-measure', 'A83.sale-of-a-machine'] }),
  questionLevel(T, 5, 'guided', 'Income, measures and capital, step by step', 8, 0.7, { templateIds: ['A83.income-from-net-assets', 'A83.value-in-use', 'A83.profit-after-keeping-capital'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Qualities and measures', 10, 0.7, { templateIds: ['A83.which-quality', 'A83.pick-the-quality', 'A83.which-basis', 'A83.profit-after-keeping-capital'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Accounts under Ind AS 1', 10, 0.7, { templateIds: ['A83.true-of-the-features', 'A83.true-of-the-notes', 'A83.owed-both-ways', 'A83.current-assets'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Conceptual Framework', definition: 'A document with the aims and ideas behind the Ind AS. It is a guide and no standard.' },
  { term: 'Relevance', definition: 'The quality of information that can make a difference to a decision.' },
  { term: 'Faithful representation', definition: 'The quality of information that is complete, neutral and free from error.' },
  { term: 'Materiality', definition: 'Information is material if leaving it out, misstating it or hiding it could influence the decisions of users.' },
  { term: 'Economic resource', definition: 'A right that has the potential to bring economic benefits.' },
  { term: 'Recognition', definition: 'Showing an item in the primary statements themselves, in words and in money, and not only in the notes.' },
  { term: 'Current cost', definition: 'What a like asset would cost today, with the costs of the deal.' },
  { term: 'Value in use', definition: 'The present value of what a company expects to get from using an asset and from selling it at the end.' },
  { term: 'Capital maintenance', definition: 'The idea that profit arises only after the capital of the start has been kept.' },
  { term: 'Operating cycle', definition: 'The time from buying materials to getting cash from customers.' },
  { term: 'Offsetting', definition: 'Showing an asset and a liability, or income and an expense, as one net sum.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M5',
    unitTitle: 'Accounting standards',
    title: 'Conceptual framework, and presentation under Ind AS 1',
    summary:
      'The ideas behind the Ind AS: whom accounts are for, what makes information useful, what assets and liabilities are, how they are measured, and when there is a profit. Then the set of statements under Ind AS 1, its general features, current and non-current items, and what the notes have to tell.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
