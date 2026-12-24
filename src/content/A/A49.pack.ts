/**
 * A49 Conversion or sale of a firm to a company: the topic pack. The purchase consideration, shares at their issue price,
 * closing the books of the firm, the entries of the company, and keeping the old position of the partners.
 */
import { byNetAssets, goodwillOrReserve, keepOldPosition, resultOfSale, sharesFor } from '@/engine/accounting/firmSale';
import { shareOut } from '@/engine/accounting/partnership';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A49';

const concepts: Concept[] = [
  { id: 'c1', title: 'Sale and conversion', oneLiner: 'An existing company buys the business, or the partners form a company that does.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'The purchase consideration', oneLiner: 'By net assets at agreed values, or by adding up what the firm receives.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Shares, debentures and cash', oneLiner: 'Each share settles its issue price: face value and premium together.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Closing the books of the firm', oneLiner: 'Realisation, the account of the company, and capitals settled with shares and cash.', links: ['c2', 'c6'] },
  { id: 'c5', title: 'The books of the company', oneLiner: 'Assets at the company’s values; the gap to the price is goodwill or capital reserve.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Keeping the old position', oneLiner: 'Equity in the profit ratio, and the rest of each claim in a paper with a fixed return.', links: ['c4'] },
];

// ---------------------------------------------------------------- the worked example

const n = (x: number) => (Math.abs(x) < 1e-9 ? '—' : `${x < 0 ? '−' : ''}${r(Math.abs(x)).replace('₹ ', '')}`);
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;

/** Asha and Bala, 3:2. Zenith Ltd. takes all but the bank balance and the bank loan. */
export const E = { capital: [1_60_000, 90_000], reserve: 20_000, loan: 40_000, creditors: 50_000, plant: 2_00_000, stock: 80_000, debtors: 50_000, bank: 30_000, plant2: 2_30_000, stock2: 76_000, debtors2: 48_000, price: 3_40_000, cash: 1_00_000, face: 10, issue: 12, cost: 6000 } as const;
export const NET = byNetAssets([E.plant2, E.stock2, E.debtors2], [E.creditors]);
export const GOODWILL = goodwillOrReserve(E.price, NET);
export const PROFIT = resultOfSale({ assets: E.plant + E.stock + E.debtors, liabilities: E.creditors + E.loan, consideration: E.price, debtsPaid: E.loan, expenses: E.cost });
export const ISSUE = sharesFor(E.price - E.cash, E.face, E.issue);
const [res, gain, sharesTaken] = [shareOut(E.reserve, [3, 2]), shareOut(PROFIT, [3, 2]), shareOut(ISSUE.number * E.issue, [3, 2])];
export const CASH = E.capital.map((c, i) => c + at(res, i) + at(gain, i) - at(sharesTaken, i));
export const KEPT = keepOldPosition([1_80_000, 1_00_000], [3, 2]);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A company owes ₹ 1,50,000 for the business of a firm. It settles this with equity shares of ₹ 10 each, issued at ₹ 15. How many shares does it give, and what is credited to securities premium?',
    hints: ['One share settles ₹ 15.'],
    working: '₹ 1,50,000 ÷ ₹ 15 = 10,000 shares. Premium: 10,000 × ₹ 5 = ₹ 50,000.',
    explanation: '10,000 shares and a premium of ₹ 50,000. The share capital is ₹ 1,00,000.',
    choices: [
      ['15,000 shares, and no premium', 'Divided by the face value.', 'Then the firm would receive ₹ 2,25,000 at the issue price.', 'key'],
      '10,000 shares, and ₹ 50,000',
      ['10,000 shares, and ₹ 1,00,000', 'Exchanged capital and premium.', 'The face value of ₹ 1,00,000 is share capital.'],
      ['6,000 shares, and ₹ 90,000', 'Added face value and issue price.', 'The issue price already contains the face value.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company pays ₹ 2,00,000 for a firm. In the books of the firm the net assets stand at ₹ 1,70,000. The company values them at ₹ 2,10,000. What do the firm and the company record as the result of the sale?',
    hints: ['Each side compares the price with its own values.'],
    working: 'Firm: ₹ 2,00,000 − ₹ 1,70,000 = ₹ 30,000 profit. Company: ₹ 2,00,000 − ₹ 2,10,000 = −₹ 10,000, a capital reserve.',
    explanation: 'The firm has a profit of ₹ 30,000, and the company a capital reserve of ₹ 10,000. Both are right, because they compare with different values.',
    choices: [
      ['Firm: profit ₹ 30,000; company: goodwill ₹ 30,000', 'Used the book values of the firm for both.', 'The company records the assets at its own values.', 'key'],
      ['Firm: loss ₹ 10,000; company: capital reserve ₹ 10,000', 'Used the values of the company for both.', 'The firm compares the price with its book values.'],
      ['Firm: profit ₹ 30,000; company: goodwill ₹ 10,000', 'Exchanged goodwill and reserve.', 'The company paid less than its values, so it has a reserve.'],
      'Firm: profit ₹ 30,000; company: capital reserve ₹ 10,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'A business may outgrow a partnership. Then it can go to a company in two ways:',
      '- **sale:** a company that already exists buys the business',
      '- **conversion:** the partners form a company, and it takes the business over.',
      '',
      'For the accounts both are alike. The firm is dissolved and closes its books. The company buys assets and debts.',
      '',
      '**The purchase consideration** is what the firm receives for its partners. There are two ways to find it:',
      '- **net assets:** agreed values of the assets taken over, goodwill too if it is valued, less agreed values of the debts taken over',
      '- **payments:** shares, debentures and cash given to the firm, each at its price of issue.',
      '',
      'What the company pays to creditors that it has taken over is not a part of the consideration.',
      '',
      '**Shares count at their issue price.** A share of ₹ 10 issued at ₹ 12 settles ₹ 12.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Closing the books of the firm',
    steps: [
      { title: 'Move', md: 'Assets to the debit side of Realisation at book value; provisions and outside debts to the credit side. Bank goes in only if the company takes it.' },
      { title: 'Price', md: 'Debit the company, credit Realisation.' },
      { title: 'What stays behind', md: 'Sell the assets that the company does not take, or let a partner take them. Pay the debts that stay, and the expenses.' },
      { title: 'Result', md: 'Profit or loss goes to the capitals in the profit-sharing ratio, and so do reserves and old losses.' },
      { title: 'Settlement', md: 'Debit shares, debentures and bank, credit the company.' },
      { title: 'Partners', md: 'Divide the shares as agreed. Without an agreement use the profit-sharing ratio. Settle the rest in cash. A solvent partner with a debit balance pays in first.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: Zenith Ltd. buys the firm of Asha and Bala',
    md: [
      'Asha and Bala share 3:2. Their balance sheet on 31 March 2026 shows capitals of ₹ 1,60,000 and ₹ 90,000, a reserve of ₹ 20,000, a bank loan of ₹ 40,000 and creditors of ₹ 50,000. The assets are machinery ₹ 2,00,000, stock ₹ 80,000, debtors ₹ 50,000 and bank ₹ 30,000.',
      '',
      'Zenith Ltd. takes machinery at ₹ 2,30,000, stock at ₹ 76,000, debtors at ₹ 48,000 and the creditors. It pays ₹ 3,40,000: ₹ 1,00,000 in cash and the rest in shares of ₹ 10 at ₹ 12. The firm repays the loan and pays expenses of ₹ 6,000. The shares are divided 3:2.',
      '',
      '**The firm**',
      `- Realisation, debits: ₹ 3,30,000 assets, ₹ 40,000 loan paid, ₹ 6,000 expenses. Credits: ₹ 90,000 debts, ₹ 3,40,000 price. Profit: ${r(PROFIT)}.`,
      `- Shares: ₹ 2,40,000 ÷ ₹ 12 = ${ISSUE.number.toLocaleString('en-IN')} shares.`,
      `- Bank: ₹ 30,000 + ₹ 1,00,000 − ₹ 40,000 − ₹ 6,000 = ${r(at(CASH, 0) + at(CASH, 1))}, which is just what the capitals still need.`,
      '',
      '**The company**',
      `- Net assets at its values: ₹ 3,54,000 − ₹ 50,000 = ${r(NET)}. Goodwill: ₹ 3,40,000 − ${r(NET)} = ${r(GOODWILL)}.`,
      `- Credits for the shares: share capital ${r(ISSUE.capital)}, securities premium ${r(ISSUE.premium)}.`,
    ].join('\n'),
    table: {
      caption: 'Capital accounts of the partners (₹)',
      head: ['Particulars', 'Asha', 'Bala'],
      rows: [
        ['Balance b/d', ...E.capital.map(n)],
        ['General reserve', ...res.map(n)],
        ['Profit on realisation', ...gain.map(n)],
        ['Shares in Zenith Ltd.', ...sharesTaken.map((x) => n(-x))],
        ['Cash', ...CASH.map((x) => n(-x))],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**The books of the company**',
      '- Debit the assets at the values of the company, credit the debts, credit the firm with the price.',
      '- Price above the net assets: debit **goodwill**. Price below them: credit **capital reserve**.',
      '- Settlement: debit the firm; credit share capital (face value), securities premium, debentures and bank.',
      '- Expenses of forming the company are an expense when incurred. AS 26 does not let a company carry them as an asset, though older questions still show them so.',
      '',
      '**Debts collected for the firm.** The company may leave debtors and creditors with the firm but collect and pay for it, against a commission. Then nothing of this belongs to the price, and losses on the debtors fall on the partners.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do partners often take two kinds of paper?**',
      'In a firm, profits are shared in one ratio, and capitals stand in another. A company pays dividends on **shares held**. If the partners simply took equity shares for their whole claims, profits would follow the capitals from then on.',
      '',
      'To keep the old position, equity shares are given in the profit-sharing ratio. The partner with the lowest claim for one unit of the ratio sets the limit. What the others own beyond this is settled in debentures or preference shares. These bring a fixed return, as interest on capital did in the firm.',
      '',
      `If Asha and Bala, 3:2, have claims of ₹ 1,80,000 and ₹ 1,00,000, one unit is ₹ 60,000 and ₹ 50,000. The limit is ₹ 50,000. Equity: ${r(at(KEPT.equity, 0))} and ${r(at(KEPT.equity, 1))}. Asha gets ${r(at(KEPT.rest, 0))} in debentures.`,
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Sale and conversion of a firm', 'Sale: an existing company buys the business. Conversion: the partners form a company that takes it over.', 'Asha and Bala form a company and sell their business to it.', 'Thinking that the books of the firm go on after a conversion.'),
  card('c1', 'Whose gain is it when a firm is sold to a company?', 'Price above book values is the profit of the partners. Price below the company’s own values is a capital reserve of the company.', 'Price ₹ 2,00,000; books ₹ 1,70,000; company’s values ₹ 2,10,000.', 'Expecting one figure for both.'),
  card('c2', 'Purchase consideration by net assets', 'Agreed values of assets taken over − agreed values of debts taken over.', '₹ 3,54,000 − ₹ 50,000 = ₹ 3,04,000.', 'Using book values, or deducting debts that stay with the firm.'),
  card('c2', 'Purchase consideration by payments', 'Shares + debentures + cash given to the firm, each at the price of issue.', '20,000 × ₹ 12 + ₹ 1,00,000 = ₹ 3,40,000.', 'Adding what the company pays to creditors.'),
  card('c3', 'Number of shares for a part of the price', 'Amount to be settled ÷ issue price.', '₹ 2,40,000 ÷ ₹ 12 = 20,000.', 'Dividing by the face value.'),
  card('c3', 'Securities premium', 'Number of shares × (issue price − face value).', '20,000 × ₹ 2 = ₹ 40,000.', 'Showing it in the books of the firm.'),
  card('c4', 'Price due from the company: entry of the firm', 'Debit the Company, credit Realisation.', '₹ 3,40,000.', 'Crediting the capitals.'),
  card('c4', 'Settlement by the company: entry of the firm', 'Debit Shares, Debentures and Bank, credit the Company. Shares at the issue price.', 'Shares ₹ 2,40,000, Bank ₹ 1,00,000.', 'Recording shares at face value.'),
  card('c4', 'How are the shares divided among the partners?', 'As agreed. Without an agreement, in the profit-sharing ratio.', '20,000 shares in 3:2: 12,000 and 8,000.', 'Using the ratio of the capitals.'),
  card('c4', 'A debt that the company does not take over', 'Credit it to Realisation, and debit what the firm pays for it.', 'Bank loan ₹ 40,000: credited and debited.', 'Deducting it from the price.'),
  card('c5', 'Goodwill or capital reserve of the company', 'Price − net assets at the company’s values. Above nothing: goodwill. Below nothing: capital reserve.', '₹ 3,40,000 − ₹ 3,04,000 = goodwill ₹ 36,000.', 'Comparing with the book values of the firm.'),
  card('c5', 'Expenses of forming a company', 'An expense when incurred (AS 26).', 'Registration ₹ 14,000: charged to profit.', 'Carrying them as an asset over five years.'),
  card('c6', 'Equity shares that keep the profit-sharing ratio', 'Lowest claim for one unit of the ratio × all units. The rest of the claims in debentures or preference shares.', 'Claims ₹ 1,80,000 and ₹ 1,00,000 in 3:2: equity ₹ 2,50,000.', 'Starting from the smallest claim without dividing it.'),
  card('c6', 'The company collects debts for the firm', 'It hands over what it collected, less payments to creditors and its commission. Losses fall on the firm.', '₹ 90,000 − ₹ 40,000 − ₹ 2,200 = ₹ 47,800.', 'Treating a bad debt as a loss of the company.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A company takes over a firm. It gives ₹ 2,50,000 in shares at their issue price and ₹ 50,000 in cash to the firm. It pays ₹ 35,000 to the creditors that it has taken over, and ₹ 5,000 for its own lawyer. What is the purchase consideration?',
    hints: ['Who receives each of the four amounts?'],
    working: '₹ 2,50,000 + ₹ 50,000 = ₹ 3,00,000. Creditors and the lawyer do not belong to the firm.',
    explanation: '₹ 3,00,000: only what goes to the firm for its partners.',
    choices: [
      ['₹ 3,35,000', 'Added the payment to creditors.', 'After the purchase these are debts of the company.', 'key'],
      ['₹ 2,50,000', 'Left out the cash.', 'Cash is a part of the price.'],
      '₹ 3,00,000',
      ['₹ 3,40,000', 'Added all four amounts.', 'Two of them are paid to outsiders.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A firm sells its business for ₹ 3,00,000. The assets sold stand in its books at ₹ 3,20,000 and the creditors taken over at ₹ 60,000. The firm sells an old van, book value nothing, for ₹ 8,000, and pays expenses of ₹ 4,000. What is the result?',
    hints: ['Net book value given up, against all that comes in.'],
    working: '₹ 3,00,000 + ₹ 60,000 + ₹ 8,000 − ₹ 3,20,000 − ₹ 4,000 = ₹ 44,000.',
    explanation: 'A profit of ₹ 44,000 for the partners.',
    choices: [
      ['A loss of ₹ 16,000', 'Forgot to credit the creditors.', 'The firm is freed of ₹ 60,000 of debts.', 'key'],
      ['A profit of ₹ 36,000', 'Left out the van.', 'An asset with no book value still brings a gain.'],
      ['A profit of ₹ 48,000', 'Left out the expenses.', 'The firm pays them.'],
      'A profit of ₹ 44,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Three partners share 5:3:2 and have final claims of ₹ 2,00,000, ₹ 1,80,000 and ₹ 90,000. Equity shares of ₹ 10 each at par are given in the profit-sharing ratio, as many as possible, and debentures for the rest. How many shares does the second partner get, and what amount in debentures?',
    hints: ['Claims for one unit: ₹ 40,000, ₹ 60,000 and ₹ 45,000.'],
    working: 'The limit is ₹ 40,000 for one unit. Second partner: ₹ 1,20,000 in shares, or 12,000 shares, and ₹ 60,000 in debentures.',
    explanation: '12,000 shares and ₹ 60,000 in debentures. The first partner gets shares only.',
    choices: [
      ['18,000 shares and no debentures', 'Settled the whole claim in shares.', 'Then the shares would not stand 5:3:2.', 'key'],
      ['13,500 shares and ₹ 45,000', 'Took the third partner as the base.', 'The first partner has the lowest claim for one unit.'],
      '12,000 shares and ₹ 60,000',
      ['9,000 shares and ₹ 90,000', 'Gave each partner shares for the smallest claim.', 'The shares have to follow 5:3:2.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company buys a firm with assets worth ₹ 4,00,000 to it and creditors of ₹ 80,000. It gives 25,000 shares of ₹ 10 each at ₹ 14. Which balances arise besides assets, creditors and share capital?',
    hints: ['Price first: 25,000 × ₹ 14.'],
    working: 'Price ₹ 3,50,000. Net assets ₹ 3,20,000. Goodwill ₹ 30,000. Premium 25,000 × ₹ 4 = ₹ 1,00,000.',
    explanation: 'Goodwill ₹ 30,000 and securities premium ₹ 1,00,000. Check: ₹ 4,30,000 on both sides.',
    choices: [
      ['Capital reserve ₹ 70,000', 'Took the shares at face value.', 'The price is ₹ 3,50,000, at the issue price.', 'key'],
      ['Goodwill ₹ 30,000 only', 'Forgot the premium.', 'Share capital is ₹ 2,50,000, so ₹ 1,00,000 would be missing.'],
      'Goodwill ₹ 30,000 and securities premium ₹ 1,00,000',
      ['Capital reserve ₹ 30,000 and securities premium ₹ 1,00,000', 'Exchanged goodwill and reserve.', 'The company paid more than the net assets.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'The price for a firm is settled by 9,000 shares of ₹ 10 each and ₹ 26,000 in cash. The company records net assets of ₹ 1,60,000 and a capital reserve of ₹ 8,000. At what price were the shares issued?',
    hints: ['The reserve tells you the price of the business.'],
    working: 'Price: ₹ 1,60,000 − ₹ 8,000 = ₹ 1,52,000. Shares: ₹ 1,52,000 − ₹ 26,000 = ₹ 1,26,000. One share: ₹ 14.',
    explanation: '₹ 14, so the premium is ₹ 4 a share.',
    choices: [
      ['₹ 15.78', 'Added the reserve to the net assets.', 'With a capital reserve the price is lower than the net assets.', 'key'],
      '₹ 14',
      ['₹ 16.89', 'Forgot the cash.', '₹ 26,000 of the price is not settled in shares.'],
      ['₹ 14.89', 'Left out the reserve.', 'The company paid ₹ 8,000 less than the net assets.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from firm to company'),
  cardsLevel(T, 2, 'Cards: price, shares and entries'),
  questionLevel(T, 3, 'recognition', 'Firm or company, debit or credit', 10, 0.8, {
    templateIds: ['A49.where-does-it-go-on-the-sale', 'A49.true-about-the-sale-of-a-firm', 'A49.shares-for-a-partner', 'A49.tf-firm-and-company'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'The books of the firm, step by step', 8, 0.7, {
    templateIds: ['A49.consideration-by-payments', 'A49.consideration-by-net-assets', 'A49.result-of-the-sale', 'A49.cash-to-close-a-capital-account'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The books of the company', 10, 0.7, {
    templateIds: ['A49.goodwill-or-capital-reserve', 'A49.one-price-seen-from-two-sides', 'A49.securities-premium', 'A49.number-of-shares-issued'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Entries, partners and debts', 10, 0.7, {
    templateIds: ['A49.entries-on-the-sale', 'A49.cash-to-close-a-capital-account', 'A49.debtors-collected-for-the-firm', 'A49.result-of-the-sale'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Conversion of a firm', definition: 'The partners form a company, which takes over the business of the firm.' },
  { term: 'Purchase consideration', definition: 'What the firm receives for its business, in shares, debentures or cash.' },
  { term: 'Issue price', definition: 'The price at which a company gives a new share. It may be higher than the face value.' },
  { term: 'Face value', definition: 'The amount printed on a share. It is what share capital shows.' },
  { term: 'Securities premium', definition: 'The part of the issue price above the face value, credited to an account of its own.' },
  { term: 'Debenture', definition: 'A paper by which a company acknowledges a loan. It usually carries a fixed rate of interest.' },
  { term: 'Preference share', definition: 'A share with a fixed rate of dividend that is paid before the dividend on equity shares.' },
  { term: 'Vendor', definition: 'The seller of the business: here the firm.' },
  { term: 'Preliminary expenses', definition: 'The costs of forming a company, such as registration fees.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M4',
    unitTitle: 'Partnership accounting',
    title: 'Conversion or sale of a firm to a company',
    summary:
      'A firm sells its business to a company or turns into one: purchase consideration by net assets and by payments; shares at their issue price; closing the books of the firm; dividing shares, debentures and cash among the partners; the company’s entries with goodwill or capital reserve and securities premium; and papers that keep the old position of the partners.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
