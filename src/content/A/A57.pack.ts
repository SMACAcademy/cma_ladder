/**
 * A57 Hire purchase: the topic pack. The agreement, interest on the cash price owed, the cash price worked back, interest when
 * no rate is known, and the books of the buyer (credit purchase, interest suspense, asset accrual) and of the seller.
 */
import { cashPriceOf, hireSchedule, interestByOutstanding } from '@/engine/accounting/hirePurchase';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A57';

const concepts: Concept[] = [
  { id: 'c1', title: 'The hire purchase agreement', oneLiner: 'The buyer has the goods at once and owns them with the last payment.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Interest in each instalment', oneLiner: 'Rate × cash price still owed. The rest of the instalment pays off cash price.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Cash price worked back', oneLiner: 'Start from the last instalment and take off one year of interest at each step.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Interest when no rate is given', oneLiner: 'Share the total by the price still outstanding, or read it from the fall in instalments.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Buyer: credit purchase and suspense', oneLiner: 'Asset at full cash price, with a debt. Interest is recorded as it falls due, or parked in suspense.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Buyer: asset accrual method', oneLiner: 'The asset is recorded bit by bit, as its cash price is paid.', links: ['c5'] },
  { id: 'c7', title: 'The seller’s books', oneLiner: 'Sale at cash price on delivery, interest as it is earned.', links: ['c2', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Nila Works buys a cutting machine on 1 April 2024 and pays on 31 March of the next three years. */
export const DEAL = { down: 60_000, pay: [1_30_000, 1_20_000, 1_10_000], rate: 10, dep: 10 } as const;
export const owed = Math.round(cashPriceOf(DEAL.pay, DEAL.rate));
export const cash = owed + DEAL.down;
export const lines = hireSchedule(owed, DEAL.rate, DEAL.pay);
export const interest = lines.reduce((s, l) => s + l.interest, 0);
export const hirePrice = DEAL.down + DEAL.pay.reduce((a, b) => a + b, 0);
export const wear = (cash * DEAL.dep) / 100;
/** A second, smaller case with no rate: instalments of 30,000, 20,000 and 10,000, and interest of 10,000. */
export const NO_RATE = { pay: [30_000, 20_000, 10_000], total: 10_000 } as const;
export const shares = interestByOutstanding(NO_RATE.total, NO_RATE.pay);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const DATES = ['31 March 2025', '31 March 2026', '31 March 2027'] as const;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Nila Works pays ₹ 1,20,000 on 31 March 2026. How much of it reduces the cash price owed?',
    hints: ['₹ 2,00,000 was owed during that year, and the rate is 10%.'],
    working: 'Interest: ₹ 2,00,000 × 10% = ₹ 20,000. Cash price: ₹ 1,20,000 − ₹ 20,000 = ₹ 1,00,000.',
    explanation: '₹ 20,000 is interest, so ₹ 1,00,000 reduces the debt.',
    choices: [
      ['₹ 1,20,000', 'Took the whole instalment as cash price.', 'A part of each instalment is interest.', 'key'],
      ['₹ 90,000', 'Took off the interest of the first year.', 'By then less was owed, so interest was ₹ 20,000.'],
      '₹ 1,00,000',
      ['₹ 1,08,000', 'Took 10% off the instalment.', 'Interest is 10% of what is owed, not of what is paid.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Suppose Nila Works used the asset accrual method. How much would the Machinery Account show on 31 March 2026, before any depreciation?',
    hints: ['Add up the cash price paid so far.'],
    working: '₹ 60,000 + ₹ 1,00,000 + ₹ 1,00,000 = ₹ 2,60,000.',
    explanation: 'Only the cash price paid is recorded: the down payment and the cash price in two instalments.',
    choices: [
      ['₹ 3,60,000', 'Recorded the full cash price.', 'That is the credit purchase method.', 'key'],
      ['₹ 3,10,000', 'Added the interest in the instalments.', 'Interest goes to Profit and Loss.'],
      ['₹ 2,00,000', 'Left out the down payment.', 'It is the first part of the cash price to be paid.'],
      '₹ 2,60,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Use it now, own it later**',
      'Under **hire purchase** the buyer takes the goods home at once, pays a sum on delivery and the rest in instalments. The seller stays the owner until the last instalment. Until then the buyer may use the goods but not sell or pledge them, and may give them back and stop paying. If the buyer stops paying, the seller can take the goods away.',
      '',
      'Paying later costs more. So there are two prices:',
      '- **Cash price**: what the goods cost if paid for at once.',
      '- **Hire purchase price**: all that the buyer pays, from the down payment to the last instalment.',
      '- The difference is **interest**.',
      '',
      'Accounts look at the substance and not at the ownership. The buyer has the use of the asset for its life and must pay its price. So the asset and the debt are recorded as in a purchase on credit. AS 19 says the same for companies: a hire purchase agreement is a kind of lease, and a finance lease puts the asset and the debt in the Balance Sheet at the start.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the cash price worked back',
    md: [
      `Nila Works takes a cutting machine on 1 April 2024. It pays ${r(DEAL.down)} on delivery, and ${r(DEAL.pay[0])}, ${r(DEAL.pay[1])} and ${r(DEAL.pay[2])} on 31 March of the next three years. Interest is ${DEAL.rate}% a year on the cash price still owed. The cash price is not stated.`,
      '',
      'Start at the end. The last instalment brings the debt to nil, so it is the last balance with 10% added, or 110% of it.',
      `- Owed before the third: ${n(DEAL.pay[2])} × 100 ÷ 110 = ${r(lines[2]?.open ?? 0)}.`,
      `- Owed before the second: (${n(DEAL.pay[1])} + ${n(lines[2]?.open ?? 0)}) × 100 ÷ 110 = ${r(lines[1]?.open ?? 0)}.`,
      `- Owed before the first: (${n(DEAL.pay[0])} + ${n(lines[1]?.open ?? 0)}) × 100 ÷ 110 = ${r(owed)}.`,
      '',
      `Cash price = ${n(owed)} + ${n(DEAL.down)} = **${r(cash)}**. The hire purchase price is ${r(hirePrice)}, so the interest is ${r(interest)}. The table then runs forward and proves it.`,
    ].join('\n'),
    table: {
      caption: 'Interest and cash price in each instalment',
      head: ['Date', 'Owed before ₹', 'Interest at 10% ₹', 'Instalment ₹', 'Cash price paid ₹'],
      rows: lines.map((l, i) => [DATES[i] ?? '', n(l.open), n(l.interest), n(l.instalment), n(l.principal)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Other ways to the cash price and the interest',
    steps: [
      { title: 'Equal instalments and an annuity factor', md: 'If the instalments are equal and the present value of ₹ 1 a year is given, multiply. Four instalments of ₹ 50,000 with a factor of 3.1699 are worth ₹ 1,58,495. Add the down payment.' },
      { title: 'Instalments in round sums', md: 'Instalments are often rounded, so the debt would not come out at exactly nil. Then work the interest of the last year as a **balancing figure**: last instalment less cash price still owed. If ₹ 94,940 is owed at 10% and the last instalment is ₹ 1,04,600, its interest is ₹ 9,660, not ₹ 9,494.' },
      { title: 'A deposit in per cent', md: 'If 20% of the cash price is paid on delivery, the instalments pay off 80% of it. Work back to the balance after delivery and divide by 80%. A balance of ₹ 2,40,000 means a cash price of ₹ 3,00,000.' },
      { title: 'No rate: share by what is outstanding', md: `Total interest is known, as both prices are given, but the rate is not. Share it in the ratio of the hire purchase price still outstanding before each instalment. For instalments of ₹ 30,000, ₹ 20,000 and ₹ 10,000 that is 60,000 : 30,000 : 10,000, or 6 : 3 : 1. Interest of ${r(NO_RATE.total)} falls ${shares.map((x) => r(x)).join(', ')}.` },
      { title: 'No rate, equal instalments', md: 'The same rule gives the **sum of the digits**. For four equal instalments the ratio is 4 : 3 : 2 : 1, and the total is 10.' },
      { title: 'No rate and no cash price', md: `If each instalment pays off an equal part of the cash price, the instalments fall by the same sum each time. That fall is one year of interest on one part. For Nila Works the fall is ${r(10_000)}, so the last instalment holds ${r(10_000)} of interest and ${r(1_00_000)} of cash price. The rate is 10,000 ÷ 1,00,000 = 10%.` },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Books of Nila Works, credit purchase method: the seller’s account',
      head: ['Particulars', '2024-25 ₹', '2025-26 ₹', '2026-27 ₹'],
      rows: [
        ['Balance on 1 April (cash price in the first year)', n(cash), n(lines[1]?.open ?? 0), n(lines[2]?.open ?? 0)],
        ['Less: Paid on delivery', `(${n(DEAL.down)})`, '—', '—'],
        ['Add: Interest on 31 March', ...lines.map((l) => n(l.interest))],
        ['Less: Instalment on 31 March', ...lines.map((l) => `(${n(l.instalment)})`)],
        ['**Balance on 31 March**', ...lines.map((l) => (l.close === 0 ? '**Nil**' : `**${n(l.close)}**`))],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Three ways in the buyer’s books**',
      `- **Credit purchase method.** On delivery, debit the asset and credit the seller with the cash price, ${r(cash)}. Each year debit Interest and credit the seller. Each payment is debited to the seller.`,
      `- **Interest suspense method.** On delivery, credit the seller with the hire purchase price, ${r(hirePrice)}. Debit the asset with ${r(cash)} and **Interest Suspense** with ${r(interest)}. Each year move that year’s interest from suspense to the Interest Account. In the Balance Sheet the suspense balance is deducted from the debt, so the net debt is the same as in the first method.`,
      '- **Asset accrual method.** Record nothing on delivery except the down payment, which is debited to the asset. With each instalment, debit the asset with the cash price in it and Interest with the rest. The unpaid price appears nowhere, so it does not fit AS 19.',
      '',
      `Depreciation is on the **full cash price** in all three, as the whole machine is in use. Interest is never part of its cost. At 10%, the first year’s charge is ${r(wear)}.`,
      '',
      `**Balance Sheet on 31 March 2025.** Credit purchase: machine ${n(cash)} − ${n(wear)} = ${r(cash - wear)}, debt ${r(lines[0]?.close ?? 0)}. Asset accrual: machine ${n(DEAL.down)} + ${n(lines[0]?.principal ?? 0)} − ${n(wear)} = ${r(DEAL.down + (lines[0]?.principal ?? 0) - wear)}, no debt. The difference between asset and debt is ${r(DEAL.down + (lines[0]?.principal ?? 0) - wear)} in both.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The seller’s books**',
      `The seller debits the buyer with the cash price of ${r(cash)} and credits Hire Purchase Sales. Each year the buyer is debited with interest, and Interest is credited. Each receipt is credited to the buyer. So the buyer’s account in the seller’s books is the mirror of the account above.`,
      '- The **profit on the goods**, cash price less cost, belongs to the year of the sale.',
      '- **Interest** belongs to the years in which it is earned, however the instalments fall.',
      '- If the accounting year ends between two instalments, interest up to that day is earned and is recorded as accrued.',
      '',
      'Companies that follow Ind AS use Ind AS 116 in place of AS 19. There too, the buyer records the asset and the debt at the start.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does interest fall from year to year?**',
      'Interest is a rent for money. In the first year Nila Works has the use of ₹ 3,00,000 of the seller’s money, in the last year of only ₹ 1,00,000. The rent falls with the sum lent. That is also why an equal share for each year is wrong: it would charge the last year, when little is owed, as much as the first.',
      'The rules for a missing rate copy this pattern. They look at how much is still to be paid, and give most interest to the year in which that is most.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Hire purchase', 'The buyer gets possession on delivery and ownership with the last payment. The seller can take the goods back on default.', 'A machine paid for over three years.', 'Thinking that ownership passes on delivery.'),
  card('c1', 'Hire purchase price', 'Down payment + all instalments = cash price + total interest.', '60,000 + 3,60,000 = 3,60,000 + 60,000.', 'Leaving out the down payment.'),
  card('c1', 'Hire purchase and AS 19', 'AS 19 counts it as a lease. In a finance lease, the asset and the debt are both recorded at the start, and depreciation and interest are charged.', 'Machine ₹ 3,60,000 against a debt.', 'Recording no asset because it is not owned.'),
  card('c2', 'Interest in an instalment', 'Rate × cash price owed since the last payment.', '10% of ₹ 3,00,000 = ₹ 30,000.', 'Charging interest on the down payment.'),
  card('c2', 'Cash price in an instalment', 'Instalment − interest in it.', '1,30,000 − 30,000 = 1,00,000.', 'Deducting the whole instalment from the debt.'),
  card('c2', 'Interest in the last instalment', 'Last instalment − cash price still owed. With rounded instalments it differs a little from the rate.', '1,04,600 − 94,940 = 9,660.', 'Leaving a small balance in the seller’s account.'),
  card('c3', 'Working back to the cash price', 'From the last instalment: (instalment + later balance) × 100 ÷ (100 + rate). At the end add the down payment.', '1,10,000 × 100 ÷ 110 = 1,00,000.', 'Taking the rate off the instalment.'),
  card('c3', 'Cash price from an annuity factor', 'Equal instalment × factor + down payment.', '50,000 × 3.1699 = 1,58,495, then add the down payment.', 'Applying the factor to the down payment.'),
  card('c3', 'Deposit given as a percentage of the cash price', 'Cash price = balance after delivery ÷ (100% − deposit %).', '₹ 2,40,000 ÷ 80% = ₹ 3,00,000.', 'Adding 20% of the balance.'),
  card('c4', 'Interest by the price outstanding', 'Total interest shared in the ratio of the hire purchase price outstanding before each instalment.', '60,000 : 30,000 : 10,000 = 6 : 3 : 1.', 'Using the ratio of the instalments.'),
  card('c4', 'Instalments that fall by the same sum', 'Each pays off an equal part of the cash price. The fall is one year of interest on one part, and it is the interest in the last instalment.', '1,30,000, 1,20,000, 1,10,000: interest 30,000, 20,000, 10,000.', 'Taking the last instalment as free of interest.'),
  card('c5', 'Credit purchase method', 'Debit the asset and credit the seller with the full cash price. Interest is recorded each year.', 'Asset ₹ 3,60,000 on delivery.', 'Recording the asset at the hire purchase price.'),
  card('c5', 'Interest Suspense Account', 'Debited with the total interest on delivery. Each year’s interest is moved to the Interest Account. The balance is deducted from the debt.', '60,000 − 30,000 = 30,000 after one year.', 'Showing it as an asset.'),
  card('c5', 'Depreciation of an asset on hire purchase', 'On the full cash price, from the first day of use.', '10% of ₹ 3,60,000 = ₹ 36,000.', 'Working it on the part paid for.'),
  card('c6', 'Asset accrual method', 'The asset is debited with the down payment and with the cash price in each instalment, as they are paid.', '60,000 + 1,00,000 after one year.', 'Showing the unpaid price as a debt.'),
  card('c7', 'Hire purchase in the seller’s books', 'Debit the buyer and credit Hire Purchase Sales with the cash price. Debit the buyer and credit Interest each year.', '₹ 3,60,000, then ₹ 30,000 of interest.', 'Taking all the interest as income at once.'),
  card('c7', 'Interest when the accounting year ends between instalments', 'Take the months of each year of the agreement that fall in the accounting year.', 'Sale on 1 October: six months of the first year by 31 March.', 'Waiting for the date of the instalment.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company has paid two of three instalments for a van on hire purchase. How should the van appear in its Balance Sheet?',
    hints: ['Who uses the van, and for how long? What does AS 19 look at?'],
    working: 'The company uses the van for its life and must pay its price. The asset is recorded at cash price less depreciation.',
    explanation: 'In substance it is a purchase on credit. The van is an asset, and the unpaid cash price is a debt.',
    choices: [
      ['It does not appear, as the seller still owns it', 'Followed ownership in place of substance.', 'AS 19 asks for the asset and the debt of a finance lease to be shown.', 'key'],
      ['At two-thirds of its cash price, with no debt', 'Recorded the asset in step with the instalments.', 'The whole van is in use, and the rest of the price is owed.'],
      ['At its hire purchase price, less depreciation', 'Put the interest into the cost of the van.', 'Interest is the cost of credit and not of the van.'],
      'At its cash price less depreciation, with the unpaid cash price as a debt',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The cash price of a machine is ₹ 1,60,000. The buyer pays ₹ 40,000 on delivery, then ₹ 80,000 and ₹ 60,000 at the end of the first and the second year. Interest is shared in the ratio of the hire purchase price outstanding. How much interest does the second instalment contain?',
    hints: ['Before the first instalment ₹ 1,40,000 is outstanding.'],
    working: 'Total interest: ₹ 1,80,000 − ₹ 1,60,000 = ₹ 20,000. Ratio 1,40,000 : 60,000 = 7 : 3. Second: ₹ 20,000 × 3 ÷ 10 = ₹ 6,000.',
    explanation: 'The shares are ₹ 14,000 and ₹ 6,000.',
    choices: [
      ['₹ 14,000', 'Gave the share of the first instalment.', 'Before the second instalment only ₹ 60,000 was outstanding.', 'key'],
      ['₹ 10,000', 'Shared the interest equally.', 'More was outstanding in the first year.'],
      '₹ 6,000',
      ['₹ 8,571', 'Used the ratio of the instalments.', 'The ratio is that of the price outstanding before each of them.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A machine is paid for with two equal instalments of ₹ 1,44,000 at the end of the first and the second year, and no down payment. Interest is 20% a year. What is the total interest?',
    conventions: ['Interest is charged on the cash price still owed.'],
    hints: ['Work back to the cash price first.'],
    working: '₹ 1,44,000 ÷ 1.2 = ₹ 1,20,000. (₹ 1,44,000 + ₹ 1,20,000) ÷ 1.2 = ₹ 2,20,000. Interest: ₹ 2,88,000 − ₹ 2,20,000 = ₹ 68,000.',
    explanation: 'The cash price is ₹ 2,20,000. The two years bear ₹ 44,000 and ₹ 24,000 of interest.',
    choices: [
      ['₹ 57,600', 'Took 20% of the instalments.', 'Interest runs on the cash price owed, for the time it is owed.', 'key'],
      ['₹ 48,000', 'Took one year of interest off both instalments.', 'The second instalment has waited two years.'],
      ['₹ 2,20,000', 'Gave the cash price.', 'Interest is what is paid above it.'],
      '₹ 68,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Under which method does the buyer’s Balance Sheet, one year after delivery, show the smallest debt to the seller?',
    conventions: ['The first instalment has been paid on time.'],
    hints: ['Which method leaves the unpaid cash price out?'],
    working: 'Credit purchase and interest suspense both show the unpaid cash price as a net debt. Asset accrual shows none.',
    explanation: 'The asset accrual method records only what has been paid, so nothing is shown as owed.',
    choices: [
      ['Credit purchase method', 'Overlooked the debt that this method records.', 'The seller’s account shows the cash price still owed.', 'key'],
      'Asset accrual method',
      ['Interest suspense method', 'Took the suspense balance as wiping out the debt.', 'It takes off only the interest of later years. The cash price is still shown.'],
      ['All three show the same debt', 'Overlooked that one method leaves out the unpaid price.', 'Two of them agree, and the third shows no debt.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A seller closes the books on 31 March. On 1 January 2026 goods with a cash price of ₹ 5,00,000 are sold on hire purchase, and ₹ 1,00,000 is received on delivery. The first instalment is due on 31 December 2026. Interest is 12% a year. What does the seller record as interest for the year ended 31 March 2026?',
    hints: ['For how many months has credit been given?'],
    working: '₹ 4,00,000 × 12% × 3 ÷ 12 = ₹ 12,000.',
    explanation: 'Three months of credit have been given by 31 March, so ₹ 12,000 has been earned.',
    choices: [
      ['Nothing, as no instalment is due yet', 'Waited for the instalment.', 'Interest is earned as time passes.', 'key'],
      ['₹ 48,000', 'Took the interest of a full year.', 'Only three of the twelve months fall in this accounting year.'],
      '₹ 12,000',
      ['₹ 15,000', 'Worked interest on the full cash price.', '₹ 1,00,000 was received on the first day.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A machine has a cash price of ₹ 3,20,000. The buyer pays ₹ 60,000 on delivery and ₹ 1,04,600 at the end of each of the next three years. Interest is 10% a year on the cash price still owed. The instalments are in round sums, and the last one clears the debt. How much interest is recorded in the third year?',
    hints: ['Find the cash price still owed before the last instalment.'],
    working: 'Owed after one year: ₹ 2,60,000 + ₹ 26,000 − ₹ 1,04,600 = ₹ 1,81,400. After two: ₹ 1,81,400 + ₹ 18,140 − ₹ 1,04,600 = ₹ 94,940. Third year: ₹ 1,04,600 − ₹ 94,940 = ₹ 9,660.',
    explanation: 'The last instalment must bring the seller’s account to nil, so its interest is the balancing figure.',
    choices: [
      ['₹ 9,494', 'Took 10% of the last balance.', 'That leaves ₹ 166 in an account that is closed. The rounding goes into the last interest.', 'key'],
      ['₹ 18,140', 'Gave the interest of the second year.', 'By the third year less is owed.'],
      '₹ 9,660',
      ['₹ 17,933', 'Shared the total interest equally.', 'Interest falls as the debt falls.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: use it now, own it later'),
  cardsLevel(T, 2, 'Cards: prices, interest and methods'),
  questionLevel(T, 3, 'recognition', 'Know the agreement', 10, 0.8, { templateIds: ['A57.true-the-agreement', 'A57.match-term-and-meaning', 'A57.entry-in-the-buyers-books', 'A57.tf-cash-price'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A57.total-interest', 'A57.interest-in-the-first-instalment', 'A57.cash-price-from-the-annuity-factor', 'A57.asset-in-the-balance-sheet', 'A57.owed-to-the-seller'] }),
  questionLevel(T, 5, 'guided', 'From year to year', 8, 0.7, { templateIds: ['A57.interest-in-the-second-instalment', 'A57.last-instalment', 'A57.cash-price-worked-back', 'A57.interest-by-the-sum-of-the-digits'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Cash price and interest', 10, 0.7, { templateIds: ['A57.true-interest', 'A57.cash-price-worked-back', 'A57.interest-in-the-ratio-of-what-is-outstanding', 'A57.interest-by-the-sum-of-the-digits', 'A57.cash-price-from-falling-instalments'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Books of both parties', 10, 0.7, { templateIds: ['A57.charge-to-profit-and-loss', 'A57.interest-suspense-balance', 'A57.asset-account-under-the-accrual-method', 'A57.statements-on-the-methods', 'A57.seller-profit-of-the-first-year', 'A57.true-the-sellers-books'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Hire purchase', definition: 'A sale in which the buyer gets the goods at once and becomes the owner with the last instalment.' },
  { term: 'Hirer', definition: 'The buyer under a hire purchase agreement, who has the goods but does not own them yet.' },
  { term: 'Cash price', definition: 'The price of the goods if they are paid for at once.' },
  { term: 'Hire purchase price', definition: 'All that the buyer pays under the agreement: cash price plus interest.' },
  { term: 'Down payment', definition: 'The sum paid on delivery. It contains no interest.' },
  { term: 'Sum of the digits', definition: 'A way to share interest over equal instalments: the first gets the largest share and the last gets one part.' },
  { term: 'Annuity factor', definition: 'The present value of ₹ 1 a year for a number of years at a given rate.' },
  { term: 'Credit purchase method', definition: 'Recording the asset at its full cash price on delivery, with a debt to the seller.' },
  { term: 'Interest Suspense Account', definition: 'An account that holds the interest of later years until it falls due.' },
  { term: 'Asset accrual method', definition: 'Recording the asset only as its cash price is paid.' },
  { term: 'Finance lease', definition: 'A lease that passes nearly all the risks and rewards of an asset to its user. AS 19 has the user record the asset and the debt.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M8',
    unitTitle: 'Hire purchase and instalment sale',
    title: 'Hire purchase: cash price, interest and the accounts of both parties',
    summary:
      'Splitting each instalment into interest and cash price, working back to a cash price that is not stated, and sharing interest when no rate is known. Then the entries: credit purchase, interest suspense and asset accrual in the buyer’s books, and sale and interest in the seller’s.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
