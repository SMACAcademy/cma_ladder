/**
 * A68 Buy-back of shares: the topic pack. Sources and conditions under sections 68 to 70, the three limits and the largest number of
 * shares, premium, Capital Redemption Reserve, and the Balance Sheet afterwards.
 */
import { buyBackLimits, redemptionReserveNeeded } from '@/engine/accounting/shareCapital';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A68';

const concepts: Concept[] = [
  { id: 'c1', title: 'Why buy back, and with what money', oneLiner: 'Free reserves, securities premium, or an issue of another kind. No bank loan.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Conditions and times', oneLiner: 'Articles, resolution, solvency, fully paid shares, and seven days to destroy them.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The two limits of 25%', oneLiner: '25% of the equity shares in a year, and 25% of capital and free reserves in money.', links: ['c4', 'c2'] },
  { id: 'c4', title: 'The limit on debts', oneLiner: 'Afterwards debts may be at most twice paid-up capital and free reserves.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Entries and the premium', oneLiner: 'Face value from share capital, the rest from securities premium or free reserves.', links: ['c6'] },
  { id: 'c6', title: 'Capital Redemption Reserve', oneLiner: 'Face value that no new shares have replaced is locked in a reserve.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'The company after a buy-back', oneLiner: 'Fewer shares, less cash, less free reserves. Profit does not change by the buy-back itself.', links: ['c6', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Tawa Ltd: 2,00,000 shares of ₹ 10; premium 6,00,000, General Reserve 14,00,000; debts 52,00,000; price ₹ 25. */
export const TAWA = { shares: 200_000, face: 10, sp: 600_000, gr: 1_400_000, debt: 5_200_000, price: 25 } as const;
export const limits = buyBackLimits({ shares: TAWA.shares, face: TAWA.face, freeReserves: TAWA.sp + TAWA.gr, debt: TAWA.debt, price: TAWA.price });
export const paid = limits.most * TAWA.price;
export const nominal = limits.most * TAWA.face;
export const premium = paid - nominal;
export const crr = redemptionReserveNeeded(nominal);
export const after = { capital: TAWA.shares * 10 - nominal, sp: TAWA.sp - premium, gr: TAWA.gr - crr };

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Suppose Tawa Ltd first repays debts of ₹ 7,00,000 from its cash. How many shares could it then buy back at ₹ 25 in a year?',
    hints: ['Work the limit on debts again, then compare all three.'],
    working: 'Debts: ₹ 45,00,000. Least capital and free reserves: ₹ 22,50,000. Room: ₹ 17,50,000 ÷ ₹ 35 = 50,000 shares. The other limits are 50,000 shares and 40,000 shares.',
    explanation: 'The limit on money, 25% of ₹ 40,00,000 ÷ ₹ 25 = 40,000 shares, is now the lowest.',
    choices: [
      ['50,000', 'Took the limit on debts or on the number of shares.', 'The limit on money allows only 40,000.', 'key'],
      ['70,000', 'Left out the transfer to Capital Redemption Reserve and the other limits.', 'All three limits have to be met.'],
      '40,000',
      ['33,000', 'Took the repayment out of capital and free reserves.', 'Paying a debt lowers cash and debts. Capital and free reserves stay at ₹ 40,00,000.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Suppose Tawa Ltd had paid for the 40,000 shares partly with an issue of preference shares of ₹ 1,50,000 at par. How much would go to Capital Redemption Reserve?',
    hints: ['The new shares replace a part of the capital.'],
    working: 'Face value bought back: 40,000 × ₹ 10 = ₹ 4,00,000. Less new share capital: ₹ 1,50,000. Transfer: ₹ 2,50,000.',
    explanation: 'Only the face value that no new shares have replaced is set aside.',
    choices: [
      ['₹ 4,00,000', 'Left out the new shares.', 'They bring in capital of ₹ 1,50,000.', 'key'],
      ['₹ 8,50,000', 'Deducted the new shares from the whole price.', 'The reserve is for the face value.'],
      ['₹ 6,00,000', 'Took the premium paid.', 'The premium is charged to Securities Premium.'],
      '₹ 2,50,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What it is**',
      'In a buy-back a company buys its own shares from its shareholders and destroys them. It may do so to return cash that it does not need, to raise earnings per share, or to give holders a price when the market price is low.',
      '',
      '**The money**',
      'Section 68 of the Companies Act allows three sources: free reserves, securities premium, and the proceeds of an issue of shares or other securities **of another kind**. Money raised before by issuing the same kind of shares may not be used, and the rules bar money borrowed from banks and financial institutions.',
      '',
      '**The conditions**',
      '- The articles allow it.',
      '- The Board alone may decide up to 10% of paid-up equity capital and free reserves. For more, the members pass a special resolution.',
      '- The shares are fully paid.',
      '- The directors file a declaration of solvency: the company can pay its debts for a year.',
      '- It is complete within a year of the resolution, and a new offer may follow only a year after the last one closed.',
      '- The shares are destroyed within 7 days of completion, and a return is filed within 30 days.',
      '- For 6 months the company issues no more shares of the same kind, except bonus shares and shares due under existing obligations such as options.',
      'Section 70 bars a buy-back through a subsidiary, and during a default on deposits, debentures, preference shares, dividends or term loans. After the default is made good, three years have to pass. The bar also covers a company that has not complied with the law on its annual return, on dividends or on its financial statements (sections 92, 123, 127 and 129).',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The three limits with a special resolution',
      head: ['Limit', 'Rule', 'Shares allowed'],
      rows: [
        ['Number of shares', '25% of paid-up equity capital in one financial year', 'Equity shares × 25%'],
        ['Money', '25% of paid-up capital and free reserves', '(Capital + free reserves) × 25% ÷ price'],
        ['Debts', 'Afterwards at most twice paid-up capital and free reserves', '(Capital + free reserves − debts ÷ 2) ÷ (price + face value)'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      'For these limits **free reserves include securities premium**. A revaluation reserve and Capital Redemption Reserve are left out. The lowest of the three numbers is the most that the company may buy.',
      '',
      '**Why price plus face value in the third limit?**',
      'Each share bought back takes its price out of the company. On top of that its face value moves from free reserves to Capital Redemption Reserve, which is not free and so no longer counts. If new shares pay for the buy-back, there is no such transfer for that part. Some answers leave the transfer out of this limit. A good question says what to do, and a good answer states what it has assumed. The Government may notify a higher ratio than 2 : 1 for a class of companies.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: how many shares, and what is left',
    md: [
      `Tawa Ltd has ${n(TAWA.shares)} equity shares of ₹ 10 each, Securities Premium of ${r(TAWA.sp)}, General Reserve of ${r(TAWA.gr)} and debts of ${r(TAWA.debt)}. With a special resolution it wants to buy back as many shares as it can at ₹ ${TAWA.price}. Capital and free reserves come to ₹ 40,00,000.`,
      '',
      `- **Number:** 2,00,000 × 25% = ${n(limits.byShares)} shares.`,
      `- **Money:** 40,00,000 × 25% ÷ 25 = ${n(limits.byResources)} shares.`,
      `- **Debts:** capital and free reserves must stay at 52,00,000 ÷ 2 = 26,00,000. Room 14,00,000 ÷ (25 + 10) = ${n(limits.byDebt)} shares.`,
      '',
      `The most is **${n(limits.most)} shares** for ${r(paid)}: face value ${n(nominal)} and premium ${n(premium)}. The premium uses up Securities Premium, and General Reserve gives ${n(crr)} to Capital Redemption Reserve.`,
      `Afterwards capital is ${n(after.capital)} and free reserves ${n(after.gr)}, together ${n(after.capital + after.gr)}. Debts of 52,00,000 are twice that, just within the limit.`,
    ].join('\n'),
    table: {
      caption: 'Journal of Tawa Ltd',
      head: ['Particulars', 'Dr. ₹', 'Cr. ₹'],
      rows: [
        ['Equity Share Capital A/c Dr. (40,000 × 10)', n(nominal), '—'],
        ['Premium on Buy-back A/c Dr. (40,000 × 15)', n(premium), '—'],
        ['To Equity Shareholders A/c', '—', n(paid)],
        ['Equity Shareholders A/c Dr.', n(paid), '—'],
        ['To Bank A/c', '—', n(paid)],
        ['Securities Premium A/c Dr.', n(premium), '—'],
        ['To Premium on Buy-back A/c', '—', n(premium)],
        ['General Reserve A/c Dr.', n(crr), '—'],
        ['To Capital Redemption Reserve A/c', '—', n(crr)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**After the buy-back**',
      'Share capital, cash, and premium or free reserves are lower. The new reserve appears in the note on Reserves and Surplus. If investments were sold to raise the cash, their profit or loss goes to the Statement of Profit and Loss and so changes the free reserves. The buy-back itself makes no profit or loss.',
      '',
      'Capital Redemption Reserve may be used for one thing only: to pay up fully paid bonus shares. If debentures are issued to pay for a buy-back, they bring in cash but no share capital. On the usual reading the whole face value is still transferred.',
      '',
      '**Tax**',
      'The company pays no tax of its own on a buy-back. From 1 April 2026 a shareholder is taxed on the gain, as on a sale of the shares, and promoters pay an additional tax. So the entries above are complete.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why must the company set up Capital Redemption Reserve?**',
      'A lender to a company cannot reach into the pockets of the shareholders. What protects the lender is that share capital stays in the business: it cannot be paid out as dividend. When Tawa Ltd pays back ₹ 4,00,000 of share capital, this cover shrinks.',
      'The transfer mends that. ₹ 4,00,000 that could have been paid out as dividend no longer can be. Share capital of ₹ 16,00,000 and the new reserve of ₹ 4,00,000 again make the ₹ 20,00,000 that lenders relied on. If new shares had paid for the buy-back, the capital would never have shrunk, so no transfer would be needed.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Buy-back of shares', 'A company buys its own shares from the holders and destroys them.', '40,000 shares bought at ₹ 25.', 'Showing them as an investment.'),
  card('c1', 'Sources of a buy-back', 'Free reserves, securities premium, or an issue of shares or securities of another kind.', 'Equity shares bought back with money from preference shares.', 'Using an earlier issue of equity shares, or a bank loan.'),
  card('c2', 'Who decides on a buy-back', 'The Board up to 10% of paid-up equity capital and free reserves. Above that, a special resolution.', '₹ 100 lakh: the Board may go up to ₹ 10 lakh.', 'Letting the Board go up to 25%.'),
  card('c2', 'Time limits of a buy-back', 'Complete in 1 year. Destroy the shares in 7 days. File the return in 30 days.', 'Completed on 10 June: destroyed by 17 June.', 'Keeping the shares for a later sale.'),
  card('c2', 'After a buy-back: new shares', 'No new shares of the same kind for 6 months, except bonus shares and existing obligations.', 'Shares under an old option scheme are allowed.', 'Thinking that bonus shares are barred too.'),
  card('c2', 'When a buy-back is barred', 'Through a subsidiary, or during a default on deposits, debentures, preference shares, dividends or term loans.', 'An overdue loan instalment stops it.', 'Checking only the three limits.'),
  card('c3', 'Limit on the number of shares', '25% of paid-up equity capital in one financial year.', '2,00,000 shares: 50,000.', 'Applying the 25% to capital and reserves here.'),
  card('c3', 'Limit on the money', '25% of paid-up capital and free reserves, divided by the price.', '40,00,000 × 25% ÷ 25 = 40,000 shares.', 'Dividing by the face value.'),
  card('c3', 'Free reserves for section 68', 'Reserves that could be paid out as dividend, and securities premium as well.', 'General Reserve, surplus and Securities Premium.', 'Counting a revaluation reserve.'),
  card('c4', 'Limit on debts', 'After the buy-back debts may be at most twice paid-up capital and free reserves.', 'Debts 52,00,000: at least 26,00,000 must stay.', 'Testing it before the buy-back.'),
  card('c4', 'Shares allowed by the limit on debts', '(Capital + free reserves − debts ÷ 2) ÷ (price + face value), if no new shares are issued.', '14,00,000 ÷ 35 = 40,000.', 'Dividing by the price alone.'),
  card('c5', 'Entry for a buy-back', 'Debit Equity Share Capital with face value and Premium on Buy-back with the rest. Credit Equity Shareholders, then pay.', '4,00,000 + 6,00,000 = 10,00,000.', 'Debiting share capital with the price.'),
  card('c5', 'Who bears the premium on a buy-back', 'Securities Premium, or free reserves.', 'Securities Premium first, then General Reserve.', 'Charging it to the profit of the year as an expense.'),
  card('c6', 'Capital Redemption Reserve on a buy-back', 'Face value of the shares bought back out of free reserves or securities premium.', '40,000 × ₹ 10 = ₹ 4,00,000.', 'Transferring the price paid.'),
  card('c6', 'Effect of new shares on the transfer', 'Face value bought back less the capital raised by new shares for the purpose. Debentures do not count.', '4,00,000 − 1,50,000 = ₹ 2,50,000.', 'Deducting money from debentures.'),
  card('c7', 'Free reserves after a buy-back', 'They fall by the whole price paid from own funds: the premium, and the transfer of the face value.', '20,00,000 − 10,00,000 = 10,00,000.', 'Taking off the premium only.'),
  card('c7', 'Earnings per share after a buy-back', '(Profit − income lost on the cash used) ÷ shares left.', '₹ 8,00,000 ÷ 80,000 = ₹ 10.', 'Calling the rise a rise in profit.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A company buys back 5,000 equity shares of ₹ 100 each at ₹ 160. By how much is Equity Share Capital debited?',
    hints: ['What had been credited to it for these shares?'],
    working: '5,000 × ₹ 100 = ₹ 5,00,000. The other ₹ 3,00,000 is Premium on Buy-back.',
    explanation: 'Share capital holds face value only.',
    choices: [
      ['₹ 8,00,000', 'Debited the whole price.', '₹ 60 a share is a premium.', 'key'],
      '₹ 5,00,000',
      ['₹ 3,00,000', 'Debited the premium.', 'The premium has an account of its own.'],
      ['₹ 6,50,000', 'Shared the premium between both accounts.', 'Share capital bears the face value and nothing else.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A company has paid-up equity capital of ₹ 50 lakh, Securities Premium of ₹ 10 lakh, General Reserve of ₹ 40 lakh, Capital Redemption Reserve of ₹ 8 lakh and a Revaluation Reserve of ₹ 12 lakh. What is the most that it can spend on a buy-back with a special resolution, under the limit on money?',
    hints: ['Two of the reserves are not free.'],
    working: '(50 + 10 + 40) × 25% = ₹ 25 lakh.',
    explanation: 'Securities premium counts. Capital Redemption Reserve and Revaluation Reserve do not.',
    choices: [
      ['₹ 30 lakh', 'Counted every reserve.', 'Capital Redemption Reserve and Revaluation Reserve are not free.', 'key'],
      ['₹ 22.5 lakh', 'Left out Securities Premium.', 'Section 68 counts it among the free reserves.'],
      ['₹ 27 lakh', 'Counted Capital Redemption Reserve.', 'It may be used for fully paid bonus shares only.'],
      '₹ 25 lakh',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A company has capital and free reserves of ₹ 60,00,000 and debts of ₹ 90,00,000. Its shares have a face value of ₹ 10. It buys back shares at ₹ 40 from free reserves, and no new shares are issued. How many shares does the limit on debts allow?',
    conventions: ['The transfer to Capital Redemption Reserve is taken into account.'],
    hints: ['How far may ₹ 60,00,000 fall?'],
    working: 'Least capital and free reserves: ₹ 45,00,000. Room: ₹ 15,00,000. Each share uses ₹ 40 + ₹ 10 = ₹ 50. Shares: 30,000.',
    explanation: 'Check: 30,000 × ₹ 40 = ₹ 12,00,000 is paid and ₹ 3,00,000 goes to Capital Redemption Reserve. ₹ 45,00,000 is left, half of the debts.',
    choices: [
      ['37,500', 'Left out the transfer to Capital Redemption Reserve.', 'It takes another ₹ 10 a share out of the free reserves.', 'key'],
      '30,000',
      ['50,000', 'Divided by the premium.', 'The whole price is paid out.'],
      ['60,000', 'Allowed twice the room.', 'The ratio of 2 : 1 has been used already to find the least sum.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A company buys back equity shares with a face value of ₹ 6,00,000 for ₹ 15,00,000. It issues debentures of ₹ 5,00,000 and preference shares of ₹ 2,00,000 at par for the purpose. The rest comes from free reserves. What goes to Capital Redemption Reserve?',
    conventions: ['Only new share capital counts as replacing the capital paid back.'],
    hints: ['Which of the two issues adds to share capital?'],
    working: '₹ 6,00,000 − ₹ 2,00,000 = ₹ 4,00,000.',
    explanation: 'Preference shares are share capital. Debentures are debt, so they do not replace what has been paid back.',
    choices: [
      ['Nil', 'Deducted the debentures as well.', 'They bring in no share capital.', 'key'],
      ['₹ 6,00,000', 'Left out the preference shares.', 'They replace a part of the capital.'],
      ['₹ 1,00,000', 'Deducted the debentures but not the preference shares.', 'It is the other way round.'],
      '₹ 4,00,000',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company has Securities Premium of ₹ 3,00,000 and General Reserve of ₹ 9,00,000. It sells investments with a book value of ₹ 5,00,000 for ₹ 5,60,000 and buys back 20,000 equity shares of ₹ 10 each at ₹ 28, all from its own funds. What do its free reserves come to, securities premium included, if the profit on the sale is added to them?',
    hints: ['By how much do free reserves fall for each share?'],
    working: '3,00,000 + 9,00,000 + 60,000 − 20,000 × 28 = ₹ 7,00,000.',
    explanation: 'The premium of ₹ 3,60,000 and the transfer of ₹ 2,00,000 both come out of free reserves.',
    choices: [
      ['₹ 9,00,000', 'Left out the transfer to Capital Redemption Reserve.', 'That reserve is not free.', 'key'],
      ['₹ 6,40,000', 'Left out the profit on the investments.', 'It adds ₹ 60,000.'],
      '₹ 7,00,000',
      ['₹ 10,60,000', 'Left out the premium.', 'Holders got ₹ 18 a share above the face value.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: buying back shares'),
  cardsLevel(T, 2, 'Cards: sources, limits and entries'),
  questionLevel(T, 3, 'recognition', 'Know the rules', 10, 0.8, { templateIds: ['A68.match-limits-and-times', 'A68.source-of-the-money', 'A68.tf-entries'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A68.limit-on-the-number-of-shares', 'A68.limit-on-the-money', 'A68.premium-on-a-buy-back', 'A68.capital-redemption-reserve-needed'] }),
  questionLevel(T, 5, 'guided', 'Limits and reserves, step by step', 8, 0.7, { templateIds: ['A68.shares-allowed-by-the-money-limit', 'A68.largest-debt-after-a-buy-back', 'A68.general-reserve-after-a-buy-back'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Conditions and limits', 10, 0.7, { templateIds: ['A68.pick-a-way-to-buy-back', 'A68.statements-on-conditions', 'A68.money-from-allowed-sources', 'A68.shares-allowed-by-the-money-limit', 'A68.largest-debt-after-a-buy-back'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Entries and what is left', 10, 0.7, { templateIds: ['A68.true-on-the-entries', 'A68.general-reserve-after-a-buy-back', 'A68.earnings-per-share-afterwards'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Buy-back', definition: 'Purchase by a company of its own shares, which are then destroyed.' },
  { term: 'Free reserves', definition: 'Reserves that could be paid out as dividend. For the limits of a buy-back, securities premium is counted with them.' },
  { term: 'Special resolution', definition: 'A decision of the members for which the votes in favour are at least three times the votes against.' },
  { term: 'Declaration of solvency', definition: 'A statement by the directors that the company can meet its debts and will not become insolvent within a year.' },
  { term: 'Extinguishing shares', definition: 'Cancelling and destroying the shares bought back, so that they can never be sold again.' },
  { term: 'Premium on Buy-back Account', definition: 'The account that takes the price paid above the face value until it is charged to reserves.' },
  { term: 'Capital Redemption Reserve', definition: 'A reserve equal to share capital paid back out of free reserves or securities premium. It can only become fully paid bonus shares.' },
  { term: 'Debt-equity limit', definition: 'The rule that debts after a buy-back may be at most twice paid-up capital and free reserves.' },
  { term: 'Tender offer', definition: 'An offer to present holders to buy a part of their shares, in proportion to what they hold.' },
  { term: 'Proceeds of another kind', definition: 'Money from an issue of securities that differ in kind from those bought back.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M1',
    unitTitle: 'Accounting for shares and debentures',
    title: 'Buy-back of shares',
    summary:
      'When a company may buy its own shares, and with what money. How to work out the largest number of shares from the three limits of section 68. The entries, the premium, and the reserve that protects lenders. What the Balance Sheet looks like afterwards.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
