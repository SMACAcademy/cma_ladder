/**
 * A48 Amalgamation of firms: the topic pack. Forms of merger, the consideration, closing the old books, goodwill and new
 * values, capitals in the new ratio, debts between the firms, and the opening balance sheet.
 */
import { byNetAssets } from '@/engine/accounting/firmSale';
import { shareOut } from '@/engine/accounting/partnership';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A48';

const concepts: Concept[] = [
  { id: 'c1', title: 'Forms of merger, and whose books close', oneLiner: 'A new firm out of old businesses, or an existing firm that absorbs another business.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'What each business is worth', oneLiner: 'Agreed values of the assets taken over, less the debts taken over.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Closing the old books', oneLiner: 'Book values against the consideration: a Realisation Account shows the result for the old partners.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Goodwill of the merging firms', oneLiner: 'Credited in the old ratio, and written off in the new ratio if it shall not stay in the books.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Capitals in the new firm', oneLiner: 'The claims move over, and cash brings them to the agreed amounts.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Mutual debts, and the first balance sheet', oneLiner: 'The firm cannot owe money to itself: such debts are cancelled before the first balance sheet.', links: ['c3', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

const n = (x: number) => (Math.abs(x) < 1e-9 ? '—' : `${x < 0 ? '−' : ''}${r(Math.abs(x)).replace('₹ ', '')}`);
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;

/** Asha and Bala, 3:2, merge with Charu and Deepa, 1:1. New ratio 2:1:1:1. */
export const E = {
  capital: [90_000, 60_000, 50_000, 50_000], reserve: 10_000, goodwill: [30_000, 20_000], machine: 10_000, stock: -5000, owed: 8000, neu: [2, 1, 1, 1],
  plant: [1_00_000, 60_000], stocks: [50_000, 35_000], debtors: [40_000, 25_000], bank: [20_000, 10_000], creditors: [50_000, 30_000],
} as const;
export const PAID = [0, 1].map((i) => byNetAssets([at(E.plant, i) + (i === 0 ? E.machine : 0), at(E.stocks, i) + (i === 1 ? E.stock : 0), at(E.debtors, i), at(E.bank, i), at(E.goodwill, i)], [at(E.creditors, i)]));
/** Profit on realisation: consideration less net book values. */
export const PROFIT = [at(PAID, 0) - E.capital[0] - E.capital[1] - E.reserve, at(PAID, 1) - E.capital[2] - E.capital[3]];
const gains = [...shareOut(at(PROFIT, 0), [3, 2]), ...shareOut(at(PROFIT, 1), [1, 1])];
const reserves = [...shareOut(E.reserve, [3, 2]), 0, 0];
const off = shareOut(E.goodwill[0] + E.goodwill[1], E.neu);
export const MOVED = E.capital.map((c, i) => c + at(reserves, i) + at(gains, i));
export const CAPITALS = MOVED.map((c, i) => c - at(off, i));
export const TOTAL = E.plant[0] + E.plant[1] + E.machine + E.stocks[0] + E.stocks[1] + E.stock + E.debtors[0] + E.debtors[1] - E.owed + E.bank[0] + E.bank[1];
const CREDITORS = E.creditors[0] + E.creditors[1] - E.owed;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A firm with net book assets of ₹ 2,40,000 merges with another firm. The consideration is ₹ 2,75,000, and nothing is left outside. The old firm pays expenses of ₹ 5,000. What is the result of the realisation?',
    hints: ['Compare what is given up with what comes in.'],
    working: '₹ 2,75,000 − ₹ 2,40,000 − ₹ 5,000 = ₹ 30,000.',
    explanation: 'A profit of ₹ 30,000 for the old partners, in their old ratio.',
    choices: [
      ['A profit of ₹ 35,000', 'Left out the expenses.', 'The old firm pays them, so they lower the result.', 'key'],
      'A profit of ₹ 30,000',
      ['A profit of ₹ 40,000', 'Added the expenses.', 'Expenses are debited to the account.'],
      ['A loss of ₹ 30,000', 'Turned the sides round.', 'More comes in than is given up.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Asha has a half share in a firm whose goodwill is ₹ 40,000. After a merger Asha has a quarter share, and the goodwill of both firms together is ₹ 60,000. Goodwill is raised and written off at once. What is the net effect on the capital of Asha?',
    hints: ['One credit and one debit.'],
    working: 'Credit ₹ 40,000 × 1/2 = ₹ 20,000. Debit ₹ 60,000 × 1/4 = ₹ 15,000. Net ₹ 5,000.',
    explanation: 'A credit of ₹ 5,000.',
    choices: [
      ['A credit of ₹ 20,000', 'Stopped after the first step.', 'The goodwill is written off again, and all partners bear it.', 'key'],
      ['A debit of ₹ 5,000', 'Exchanged credit and debit.', 'Raising goodwill credits the old partners.'],
      ['A debit of ₹ 15,000', 'Saw the writing off only.', 'The old firm credited ₹ 20,000 before.'],
      'A credit of ₹ 5,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'Two businesses that compete may earn more together. For a partnership there are four ways to a merger:',
      '- two or more sole traders form a firm',
      '- a firm absorbs the business of a sole trader, who becomes a partner',
      '- a firm absorbs another firm',
      '- two or more firms form a new firm.',
      '',
      '**Whose books close?** A business that ends closes its books. If a new firm is formed, all the old books close. If an existing firm absorbs a business, its own books go on, and its values, reserve and goodwill are adjusted as on an admission (A43).',
      '',
      '**The consideration** is the price for the business:',
      '- agreed values of the assets taken over, goodwill too',
      '- less agreed values of the debts taken over.',
      '',
      'It is not paid in money. The old partners receive capital in the new firm.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'In the old books',
    steps: [
      { title: 'Reserves', md: 'Divide reserves and old profits or losses among the old partners in the old ratio.' },
      { title: 'Realisation Account', md: 'Debit the assets at book value, credit provisions and outside debts. Cash and bank go in only if the new firm takes them.' },
      { title: 'Consideration', md: 'Debit the new firm, credit Realisation.' },
      { title: 'What the new firm does not want', md: 'Sell it, or let a partner take it over at an agreed value. Debts that stay behind are paid.' },
      { title: 'Result', md: 'Move the profit or loss to the old partners in the old ratio.' },
      { title: 'Close', md: 'Debit the capital accounts and credit the new firm. No balance is left.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**A shorter way with the same end.** Often the old firm uses a Revaluation Account: only changes in value and goodwill are entered, and then all accounts are moved to the new firm. The capitals that move are the same.',
      '',
      '**In the new books**',
      '- Debit each asset at its agreed value and credit each debt.',
      '- Credit the partners with the consideration.',
      '- If the partners fix other capitals, there is a difference. Capitals higher than the net assets give **goodwill**. Capitals lower than the net assets give a **capital reserve**.',
      '- **Goodwill** that shall not stay in the books is written off in the **new** ratio.',
      '- **Debts between the firms** are cancelled: debit creditors, credit debtors.',
      '- **Goods bought from the other firm** may contain its profit. If the partners agree to show the stock at cost to both businesses, take this profit out.',
      '- Cash is brought in or withdrawn if the capitals shall stand in the new ratio.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two firms form a new one',
    md: [
      'Asha and Bala share 3:2, Charu and Deepa share 1:1. They merge on 1 April 2026 and will share 2:1:1:1. All assets and debts are taken over, the bank balances too. ₹ 8,000 is owed by the second firm to the first.',
      '',
      '**Agreed changes:** goodwill ₹ 30,000 and ₹ 20,000, not recorded so far. Machinery of the first firm ₹ 10,000 higher. Stock of the second firm ₹ 5,000 lower. Goodwill shall not stay in the new books.',
      '',
      `**Consideration, first firm:** ₹ 1,10,000 + ₹ 50,000 + ₹ 40,000 + ₹ 20,000 + ₹ 30,000 − ₹ 50,000 = ${r(at(PAID, 0))}. Net book assets were ₹ 1,60,000, so the profit is ${r(at(PROFIT, 0))}.`,
      `**Consideration, second firm:** ₹ 60,000 + ₹ 30,000 + ₹ 25,000 + ₹ 10,000 + ₹ 20,000 − ₹ 30,000 = ${r(at(PAID, 1))}. Net book assets were ₹ 1,00,000, so the profit is ${r(at(PROFIT, 1))}.`,
      '',
      `**First balance sheet:** machinery ₹ 1,70,000, stock ₹ 80,000, debtors ₹ 65,000 − ₹ 8,000 = ₹ 57,000, bank ₹ 30,000. Together ${r(TOTAL)}. On the other side stand creditors of ₹ 80,000 − ₹ 8,000 = ${r(CREDITORS)} and capitals of ${r(TOTAL - CREDITORS)}.`,
    ].join('\n'),
    table: {
      caption: 'From the old capitals to the new ones (₹)',
      head: ['Particulars', 'Asha', 'Bala', 'Charu', 'Deepa'],
      rows: [
        ['Old capital', ...E.capital.map(n)],
        ['Reserve, old ratio', ...reserves.map(n)],
        ['Profit on realisation, old ratio', ...gains.map(n)],
        ['Moved to the new firm', ...MOVED.map(n)],
        ['Goodwill written off, 2:1:1:1', ...off.map((x) => n(-x))],
        ['Capital in the new firm', ...CAPITALS.map(n)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why two ratios for the same goodwill?**',
      'Goodwill stands for profits that are still to come. Before the merger they would have gone to the old partners alone. So the old partners receive its value, in the ratio in which they built it up.',
      '',
      'After the merger the same profits go to all partners in the new ratio. If the goodwill is written off, each partner gives up as much as the new share will bring back. So the new ratio has to be used.',
      '',
      'The two entries together are a payment from those who gain future profits to those who give them up. It is the same thought as the premium on an admission, only without cash.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Amalgamation of firms', 'Two or more businesses become one firm: by forming a new firm, or when a firm absorbs a business.', 'Two firms with two partners each form a firm with four.', 'Using it for the admission of a person who brings only cash.'),
  card('c1', 'Which books are closed on a merger of firms?', 'Those of every business that ends. When an existing firm absorbs a business, its own books go on.', 'A firm absorbs a sole trader: only the trader’s books close.', 'Closing the books of the absorbing firm.'),
  card('c2', 'Consideration on a merger of firms', 'Agreed values of assets taken over (goodwill too) − agreed values of debts taken over.', '₹ 2,50,000 − ₹ 50,000 = ₹ 2,00,000.', 'Using book values.'),
  card('c2', 'Capital of a sole trader whose business is absorbed', 'The consideration for the business.', 'Net assets ₹ 1,40,000 at agreed values: capital ₹ 1,40,000.', 'Taking the old capital from the trader’s balance sheet.'),
  card('c3', 'Entry in the old books for the consideration', 'Debit New Firm, credit Realisation.', '₹ 2,00,000 due from the new firm.', 'Crediting the capital accounts at once.'),
  card('c3', 'Last entry in the old books on a merger', 'Debit the capital accounts, credit New Firm.', 'Asha ₹ 1,20,000 and Bala ₹ 80,000 against ₹ 2,00,000.', 'Leaving a balance on the account of the new firm.'),
  card('c3', 'Asset that the new firm does not take over', 'The old firm sells it, or a partner takes it over against capital.', 'Investments sold for ₹ 27,000: credit Realisation.', 'Carrying it to the new firm at nothing.'),
  card('c4', 'Goodwill raised on a merger', 'Credit it to the partners of that firm in their old ratio.', '₹ 30,000 in 3:2: ₹ 18,000 and ₹ 12,000.', 'Using the new ratio.'),
  card('c4', 'Goodwill written off after a merger', 'Debit all partners in the new ratio, for the goodwill of both firms together.', '₹ 50,000 in 2:1:1:1: ₹ 20,000 and three times ₹ 10,000.', 'Writing each amount off in the old ratio.'),
  card('c4', 'Goodwill or capital reserve in the new books', 'Capitals credited − net assets taken over. Above nothing: goodwill. Below nothing: capital reserve.', '₹ 3,00,000 − ₹ 2,85,000 = goodwill ₹ 15,000.', 'Exchanging the two cases.'),
  card('c5', 'Reserves of the merging firms', 'Divide them among the old partners in the old ratio before the merger.', '₹ 10,000 in 3:2.', 'Carrying them over as a reserve of the new firm.'),
  card('c5', 'Capitals in the new ratio when nobody withdraws', 'Base: the highest capital for one unit of the ratio. The others bring in cash.', '₹ 30,000 a unit in 2:1:1: capitals ₹ 60,000, ₹ 30,000, ₹ 30,000.', 'Taking the largest capital as the base.'),
  card('c6', 'Debt between merging firms', 'Cancel it in the new books: debit Creditors, credit Debtors.', '₹ 8,000: debtors and creditors both fall.', 'Reducing only one of the two.'),
  card('c6', 'Stock bought from the other merging firm', 'If agreed, show it at cost to both businesses: take out the seller’s profit.', '₹ 12,000 at cost plus 20%: profit ₹ 2,000.', 'Taking 20% of ₹ 12,000.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The firm of Asha and Bala takes over the shop of Charu, who becomes a partner. Which statement is right?',
    hints: ['Which business ends?'],
    working: 'Only the shop of Charu ends as a separate business. The firm goes on with a third partner.',
    explanation: 'Charu’s books close, and the firm goes on in its own books, with its values and goodwill adjusted among the old partners.',
    choices: [
      ['The books of both businesses are closed', 'Took it for the formation of a new firm.', 'The firm already exists and goes on.', 'key'],
      ['No books are closed', 'Overlooked the business that ends.', 'The shop has no life of its own any more.'],
      'Only the books of Charu are closed',
      ['Only the books of the firm are closed', 'Exchanged the two.', 'The firm takes over, and the shop is taken over.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A firm’s balance sheet shows machinery ₹ 90,000, stock ₹ 40,000, bank ₹ 15,000 and creditors ₹ 35,000. The new firm takes the machinery at ₹ 1,00,000, the stock at ₹ 36,000 and the creditors, but not the bank balance. What is the consideration?',
    hints: ['List only what is taken over, at agreed values.'],
    working: '₹ 1,00,000 + ₹ 36,000 − ₹ 35,000 = ₹ 1,01,000.',
    explanation: '₹ 1,01,000. The bank balance stays with the old firm, which divides it among its partners.',
    choices: [
      ['₹ 1,16,000', 'Added the bank balance.', 'It is not taken over.', 'key'],
      ['₹ 95,000', 'Used the book values.', 'Agreed values count.'],
      ['₹ 1,36,000', 'Forgot the creditors.', 'The new firm has to pay them.'],
      '₹ 1,01,000',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Three partners of a new firm share 2:1:1 and agree on a total capital of ₹ 2,00,000 in this ratio. The capitals moved from the old firms are ₹ 88,000, ₹ 61,000 and ₹ 45,000. How much cash comes in, and how much goes out?',
    hints: ['What is each capital to be?'],
    working: 'Wanted: ₹ 1,00,000, ₹ 50,000 and ₹ 50,000. Changes: + ₹ 12,000, − ₹ 11,000 and + ₹ 5,000.',
    explanation: '₹ 17,000 comes in and ₹ 11,000 goes out. The capitals rise by ₹ 6,000, from ₹ 1,94,000 to ₹ 2,00,000.',
    choices: [
      ['₹ 6,000 in, nothing out', 'Looked at the totals only.', 'The second partner has too much and may withdraw.', 'key'],
      '₹ 17,000 in, ₹ 11,000 out',
      ['₹ 11,000 in, ₹ 17,000 out', 'Exchanged the two directions.', 'A capital that is too small needs money.'],
      ['₹ 12,000 in, ₹ 11,000 out', 'Forgot the third partner.', 'This partner is ₹ 5,000 short.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Two sole traders form a firm and will share 3:2. Goodwill is agreed at ₹ 20,000 for the first and ₹ 30,000 for the second. It shall not appear in the books. Which single entry between the capitals has the same effect as raising it and writing it off?',
    hints: ['Work out credit less debit for each partner.'],
    working: 'First: ₹ 20,000 − ₹ 30,000 = −₹ 10,000. Second: ₹ 30,000 − ₹ 20,000 = ₹ 10,000. Written off: ₹ 50,000 in 3:2.',
    explanation: 'Debit the first and credit the second with ₹ 10,000. The first partner gains more in future profits than this partner’s goodwill was worth.',
    choices: [
      ['Debit the second, credit the first, ₹ 10,000', 'Exchanged the two partners.', 'The second brings more goodwill than the new share uses up, and is credited.', 'key'],
      ['Debit the first, credit the second, ₹ 50,000', 'Took the whole goodwill.', 'Only the difference passes between them.'],
      'Debit the first, credit the second, ₹ 10,000',
      ['No entry is needed', 'Took the effects for equal.', 'Goodwill was brought 2:3, and profits will be shared 3:2.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Two firms merge. The second firm had accepted two bills of the first one, for ₹ 4,000 and ₹ 5,000. The first firm has discounted the bill for ₹ 4,000 with its bank and still holds the other. Both are among the bills payable of the second firm. What does the new firm cancel?',
    hints: ['Who holds each bill now?'],
    working: 'The bill of ₹ 5,000 is held by the first firm: asset and debt meet. The bill of ₹ 4,000 is held by the bank, so it has to be paid.',
    explanation: '₹ 5,000 only. The bank that discounted the other bill is an outsider and will present it for payment.',
    choices: [
      ['₹ 9,000', 'Cancelled the discounted bill too.', 'It is no longer in the hands of the first firm. The bank has to be paid.', 'key'],
      '₹ 5,000',
      ['₹ 4,000', 'Cancelled the wrong bill.', 'This is the one that the bank holds.'],
      ['Nothing', 'Overlooked the bill that is still held.', 'For ₹ 5,000 the new firm would be both debtor and creditor.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: two firms become one'),
  cardsLevel(T, 2, 'Cards: consideration, goodwill, capitals'),
  questionLevel(T, 3, 'recognition', 'Whose books, whose ratio', 10, 0.8, {
    templateIds: ['A48.which-books-record-it', 'A48.true-about-amalgamation', 'A48.share-in-the-new-firm', 'A48.tf-values-and-goodwill'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'From the price to the result, step by step', 8, 0.7, {
    templateIds: ['A48.consideration-at-agreed-values', 'A48.capital-credited-to-a-sole-trader', 'A48.result-for-the-old-firm', 'A48.goodwill-credited-in-the-old-firm'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Entries on both sides', 10, 0.7, {
    templateIds: ['A48.entries-on-a-merger', 'A48.result-for-the-old-firm', 'A48.goodwill-or-reserve-in-the-new-books', 'A48.debtors-without-mutual-debts'],
  }),
  questionLevel(T, 7, 'medium', 'Capitals and stock of the new firm', 10, 0.7, {
    templateIds: ['A48.capital-moved-to-the-new-firm', 'A48.cash-to-reach-the-agreed-capital', 'A48.stock-bought-from-the-other-firm', 'A48.capital-credited-to-a-sole-trader'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Amalgamation', definition: 'The joining of two or more businesses in one firm.' },
  { term: 'Absorption', definition: 'A merger in which an existing firm takes over another business and goes on in its own books.' },
  { term: 'Consideration', definition: 'What the new firm gives for a business: agreed values of the assets taken over less the debts taken over.' },
  { term: 'Agreed value', definition: 'The value at which the parties let an asset or a debt pass to the new firm.' },
  { term: 'Old ratio', definition: 'The profit-sharing ratio of a firm before the merger. It divides everything that arose until then.' },
  { term: 'Capital reserve', definition: 'The amount by which net assets taken over are higher than the capitals credited for them.' },
  { term: 'Mutual debt', definition: 'A debt that one of the merging firms owes to the other. It ends with the merger.' },
  { term: 'Opening balance sheet', definition: 'The first balance sheet of the new firm, drawn up when all entries of the merger have been made.' },
  { term: 'Unrealised profit', definition: 'Profit of one firm in goods that the other firm still has in store.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M4',
    unitTitle: 'Partnership accounting',
    title: 'Amalgamation of firms',
    summary:
      'Sole traders and firms that become one firm: forms of merger, the consideration at agreed values, closing the old books, goodwill and new values in each firm, goodwill written off in the new ratio, goodwill or capital reserve in the new books, capitals in the new ratio, debts and goods between the firms, and the opening balance sheet.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
