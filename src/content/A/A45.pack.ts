/**
 * A45 Death of a partner, and joint life policy: the topic pack. The claim of the estate, the profit up to the death by time
 * and by sales, the executor's account, and the three ways of recording a joint life policy.
 */
import { policyAtSurrenderValue, policyOnDeath, profitBySales, profitByTime, shareOut } from '@/engine/accounting/partnership';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A45';

const concepts: Concept[] = [
  { id: 'c1', title: 'What is due to the estate', oneLiner: 'The same items as on a retirement, and the profit up to the day.', links: ['c2', 'c4', 'c5'] },
  { id: 'c2', title: 'Profit up to the death, by time', oneLiner: 'A usual year’s profit, for the months that had passed.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Profit up to the death, by sales', oneLiner: 'The sales up to the day, at the last rate of profit on sales.', links: ['c2', 'c1'] },
  { id: 'c4', title: 'The executor’s account', oneLiner: 'The claim becomes a debt of the firm, paid at once or in parts with interest.', links: ['c1'] },
  { id: 'c5', title: 'Joint life policy: whose money?', oneLiner: 'The firm pays the premiums, so all partners share the policy money.', links: ['c6', 'c1'] },
  { id: 'c6', title: 'Three ways to record the policy', oneLiner: 'As a cost, at surrender value, or at surrender value with a reserve.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'When nobody dies; separate policies', oneLiner: 'A policy that goes on counts at its surrender value.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

const n = (x: number) => r(Math.abs(x)).replace('₹ ', '');
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;

/** Asha, Bala and Charu, 5:3:2. Charu dies on 31 July 2026. */
export const E = { ratio: [5, 3, 2], capital: 1_50_000, drawn: 8000, reserve: 50_000, goodwill: 1_20_000, sales: 15_00_000, profit: 1_50_000, toDate: 6_00_000, policy: 2_00_000, atOnce: 1_28_000 } as const;
export const BY_TIME = profitByTime(E.profit, 4);
export const BY_SALES = profitBySales(E.profit, E.sales, E.toDate);
const mine = (x: number) => at(shareOut(x, E.ratio), 2);
export const DUE = E.capital - E.drawn + mine(E.reserve) + mine(E.goodwill) + mine(BY_SALES) + mine(E.policy);
export const REST = DUE - E.atOnce;
/** Four months, 31 July to 30 November, at 9% a year. */
export const INTEREST = (REST * 9 * 4) / 1200;
const PAID_BY = shareOut(mine(E.goodwill), [5, 3]);

/** The policy: ₹ 20,000 each April from 2023; surrender values on 31 March 2024, 2025 and 2026. */
export const P = { premium: 20_000, values: [0, 6000, 15_000], money: 2_00_000 } as const;
export const LINES = policyAtSurrenderValue(P.premium, P.values);
const VALUE = at(P.values, 2);
export const ON_DEATH = {
  cost: policyOnDeath({ money: P.money }),
  value: policyOnDeath({ money: P.money, bookValue: VALUE, premium: P.premium }),
  reserve: policyOnDeath({ money: P.money, bookValue: VALUE, premium: P.premium, reserve: VALUE }),
};
export const TAKEN = { cost: 4 * P.premium, value: LINES.reduce((s, l) => s + l.writtenOff, 0), reserve: 3 * P.premium };

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A partner with one fifth of the profits dies on 30 June. The books are closed on 31 March, and last year’s profit was ₹ 2,40,000. What is the share in the profit up to the death, estimated by time?',
    hints: ['How many months are there from 1 April to 30 June?'],
    working: '₹ 2,40,000 × 3/12 = ₹ 60,000. One fifth of it is ₹ 12,000.',
    explanation: 'The share is ₹ 12,000.',
    choices: [
      ['₹ 48,000', 'Took the profit of the whole year.', 'Only three months had passed.', 'key'],
      ['₹ 24,000', 'Counted six months.', 'The year of this firm begins on 1 April, and not on 1 January.'],
      '₹ 12,000',
      ['₹ 60,000', 'Gave the profit of the whole firm.', 'The partner had one fifth of it.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'Three partners share equally. The firm took a joint life policy for ₹ 6,00,000 and charged the premiums to profit. One partner dies, and the insurer pays. What do the two survivors receive in their capital accounts?',
    hints: ['Who has paid for the policy?'],
    working: 'All three bore the premiums through lower profits. ₹ 6,00,000 ÷ 3 = ₹ 2,00,000 for each.',
    explanation: 'Each survivor is credited with ₹ 2,00,000, and the estate with the same amount.',
    choices: [
      ['Nothing, as the money is for the estate', 'Took the policy for one of the deceased partner.', 'It is a policy of the firm on all three lives.', 'key'],
      ['₹ 3,00,000 each', 'Left out the estate.', 'The deceased partner has a third as well.'],
      ['₹ 6,00,000 each', 'Credited the whole sum twice.', 'The insurer pays the sum once.'],
      '₹ 2,00,000 each',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A partner dies**',
      'Under section 42 of the Indian Partnership Act, 1932 a death dissolves the firm, unless the partners have agreed otherwise. Most deeds say that the survivors go on. The person who acts for the estate is the **executor**.',
      '',
      'The claim is found as on a retirement: capital, reserves, revaluation and goodwill. Two things are different:',
      '- A death does not wait for 31 March. So the **profit since the last balance sheet** has to be estimated.',
      '- There may be a **life policy** that pays on the death.',
      '',
      'Under section 35 the estate is not liable for what the firm does after the death. If the claim is not paid at once and nothing is agreed, **section 37** gives the estate the choice that a retired partner has: interest at 6% a year on the unpaid amount, or the profit that comes from its use.',
      '',
      '**Two ways to estimate the profit**',
      '- **By time:** profit of a usual year × months up to the death ÷ 12. It fits a business that earns evenly.',
      '- **By sales:** sales up to the death × last year’s rate of profit on sales. It fits a business with good and bad seasons.',
      '',
      'The share is debited to **Profit and Loss Suspense** and credited to the partner. At the year end the suspense account is closed against the profit of the year.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the claim of Charu’s estate',
    md: [
      'Asha, Bala and Charu share 5:3:2, and the year ends on 31 March. Charu dies on 31 July 2026. The capital of Charu was ₹ 1,50,000 on 1 April, and ₹ 8,000 has been drawn since. The reserve is ₹ 50,000, and goodwill is worth ₹ 1,20,000. Last year the profit was ₹ 1,50,000 on sales of ₹ 15,00,000. The sales since 1 April are ₹ 6,00,000. The deed says that the profit is estimated by sales. A joint life policy, with all premiums charged to profit, pays ₹ 2,00,000.',
      '',
      `**Profit by sales:** ₹ 6,00,000 × 10% = ${r(BY_SALES)}, of which 2/10 is ${r(mine(BY_SALES))}. By time it would be ₹ 1,50,000 × 4/12 = ${r(BY_TIME)}, and the share ${r(mine(BY_TIME))}.`,
      '',
      `**Goodwill:** Asha and Bala gain 5:3 and are debited with ${r(at(PAID_BY, 0))} and ${r(at(PAID_BY, 1))}.`,
      '',
      `**Payment:** ${r(E.atOnce)} is paid at once. The rest, ${r(REST)}, is paid on 30 November 2026 with interest at 9% a year: ${r(REST)} × 9% × 4/12 = ${r(INTEREST)}. The firm then pays ${r(REST + INTEREST)}.`,
    ].join('\n'),
    table: {
      caption: 'Charu’s Capital Account on 31 July 2026 (₹)',
      head: ['Dr. Particulars', 'Amount', 'Cr. Particulars', 'Amount'],
      rows: [
        ['To Drawings', n(E.drawn), 'By Balance b/d', n(E.capital)],
        ['To Charu’s Executor’s A/c', n(DUE), 'By General Reserve', n(mine(E.reserve))],
        ['—', '—', 'By Asha’s and Bala’s Capital A/c, goodwill', n(mine(E.goodwill))],
        ['—', '—', 'By Profit and Loss Suspense A/c', n(mine(BY_SALES))],
        ['—', '—', 'By Joint life policy money', n(mine(E.policy))],
        ['Total', n(DUE + E.drawn), 'Total', n(DUE + E.drawn)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**The joint life policy**',
      'A firm may have to pay a large claim without warning. So it can take out one policy on the lives of all partners. It pays the **sum assured** on the first death, or at the end of the policy. If the firm gives the policy up earlier, it gets only the **surrender value**.',
      '',
      '**Three ways to record it**',
      '- **As a cost.** The whole premium is charged to profit. The policy is not in the balance sheet.',
      '- **At surrender value.** The premium is debited to a Joint Life Policy Account. At the year end the account is brought down to the surrender value, and the difference is charged to profit.',
      '- **With a reserve.** The premium is debited to the policy account, and an equal amount is moved from the Appropriation Account to a Joint Life Policy Reserve. At the year end the policy and the reserve are both brought down to the surrender value.',
      '',
      '**On a death** the money is credited to the policy account, and any reserve is moved there. The balance goes to all partners, the estate included, in the old ratio.',
      '',
      '**When nobody dies** but the partners change, only the surrender value counts. If the policy is not in the books, those who gain a share are debited with their gain, and those who give up a share are credited. If it is in the books at surrender value with an equal reserve, the reserve is credited to the old partners in the old ratio.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'One policy, three records: premium ₹ 20,000 each April from 2023, surrender values nil, ₹ 6,000 and ₹ 15,000, death in July 2026 (₹)',
      head: ['Item', 'As a cost', 'At surrender value', 'With a reserve'],
      rows: [
        ['Taken from profit, 2023–24', n(P.premium), n(LINES[0]?.writtenOff ?? 0), n(P.premium)],
        ['Taken from profit, 2024–25', n(P.premium), n(LINES[1]?.writtenOff ?? 0), n(P.premium)],
        ['Taken from profit, 2025–26', n(P.premium), n(LINES[2]?.writtenOff ?? 0), n(P.premium)],
        ['Premium of April 2026', 'Charged to profit', 'In the policy account', 'In the policy account'],
        ['Policy among the assets, 31 March 2026', 'Nil', n(VALUE), n(VALUE)],
        ['Reserve, 31 March 2026', 'Nil', 'Nil', n(VALUE)],
        ['Shared by the partners on the death', n(ON_DEATH.cost), n(ON_DEATH.value), n(ON_DEATH.reserve)],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why do three records give three different amounts on the same death?**',
      `The firm paid four premiums, ${r(4 * P.premium)}, and received ${r(P.money)}. So the partners are better off by ${r(P.money - 4 * P.premium)}, however it is recorded.`,
      '',
      `- As a cost: ${r(ON_DEATH.cost)} on the death, after ${r(TAKEN.cost)} was taken from profits.`,
      `- At surrender value: ${r(ON_DEATH.value)} on the death, after ${r(TAKEN.value)}.`,
      `- With a reserve: ${r(ON_DEATH.reserve)} on the death, after ${r(TAKEN.reserve)}.`,
      '',
      `Each time the difference is ${r(ON_DEATH.cost - TAKEN.cost)}. The record decides when the cost is felt, and not how large it is. What has not been charged yet has to be deducted from the policy money.`,
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Claim of the estate of a partner', 'Capital, less drawings, plus the share in reserves, revaluation, goodwill, profit to date and policy money.', 'Charu: ₹ 1,42,000 and shares of ₹ 86,000 make ₹ 2,28,000.', 'Leaving out the profit since the last balance sheet.'),
  card('c1', 'Section 42 and a death', 'A death dissolves the firm, unless the partners have agreed otherwise.', 'A deed says that the survivors carry on the business.', 'Taking the end of the firm as certain.'),
  card('c1', 'Section 35 and the estate', 'If the firm goes on, the estate is not liable for its acts after the death.', 'A loan taken in September after a death in July.', 'Asking for a public notice, as on a retirement.'),
  card('c2', 'Profit up to the death, by time', 'Profit of a usual year × months ÷ 12 × share.', '₹ 1,50,000 × 4/12 × 2/10 = ₹ 10,000.', 'Counting the months from January when the year begins in April.'),
  card('c2', 'Average with a year of loss', 'Deduct the loss, and still divide by all the years.', '(₹ 90,000 − ₹ 30,000 + ₹ 1,20,000) ÷ 3 = ₹ 60,000.', 'Leaving the year of loss out of the count.'),
  card('c3', 'Profit up to the death, by sales', 'Sales up to the death × last year’s rate of profit on sales × share.', '₹ 6,00,000 × 10% × 2/10 = ₹ 12,000.', 'Multiplying by the months as well.'),
  card('c3', 'Profit and Loss Suspense Account', 'It holds the estimated share of the estate until the profit of the year is known.', 'Debit Suspense, credit Charu ₹ 12,000.', 'Leaving it open after the year end.'),
  card('c4', 'Executor’s Account', 'The account of the estate as a creditor of the firm.', 'Debit Charu’s Capital, credit Charu’s Executor ₹ 2,28,000.', 'Showing the claim among the capitals.'),
  card('c4', 'Interest due to the estate', 'An expense of the firm, for the unpaid amount and the time that it is unpaid.', '₹ 1,00,000 for four months at 9% a year: ₹ 3,000.', 'Taking interest on what was paid at once.'),
  card('c5', 'Joint life policy', 'One policy of the firm on the lives of all partners. It pays on the first death or at its end.', 'Three partners, ₹ 2,00,000 in all, paid once.', 'Giving the money to the estate alone.'),
  card('c5', 'Surrender value', 'What the insurer pays if the policy is given up before it is due.', 'Sum assured ₹ 2,00,000, surrender value ₹ 15,000.', 'Using it on a death.'),
  card('c6', 'Policy at surrender value: yearly charge', 'Opening value + premium − closing value.', '₹ 6,000 + ₹ 20,000 − ₹ 15,000 = ₹ 11,000.', 'Charging the whole premium.'),
  card('c6', 'Joint Life Policy Reserve', 'A reserve set aside out of profit, equal to the premium, and brought down to the surrender value with the policy.', 'Policy ₹ 15,000 on one side, reserve ₹ 15,000 on the other.', 'Treating the premium as an expense and as an appropriation.'),
  card('c6', 'Policy account on a death', 'Policy money + reserve − value in the books − premium of the year.', '₹ 2,00,000 − ₹ 15,000 − ₹ 20,000 = ₹ 1,65,000, with no reserve.', 'Sharing the whole money when a part of it is already in the books.'),
  card('c7', 'Joint life policy on a retirement', 'Its surrender value counts, if it is not in the books yet. Gains are debited, shares given up are credited.', 'Value ₹ 40,000, gain 1/8: debit ₹ 5,000.', 'Using the sum assured.'),
  card('c7', 'Separate policies of a firm', 'On a death: the policy on that life in full, and the others at surrender value.', '₹ 1,00,000 + 20% of ₹ 1,50,000 = ₹ 1,30,000 for all partners.', 'Forgetting the policies on the survivors.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A partner with a quarter of the profits dies. The capital is ₹ 1,00,000, the reserve of the firm is ₹ 40,000 and its profit up to the death is ₹ 20,000. Goodwill is worth ₹ 60,000. What is due to the estate?',
    hints: ['Which figures belong to the whole firm?'],
    working: 'A quarter of ₹ 40,000 + ₹ 20,000 + ₹ 60,000 = ₹ 30,000. Added to the capital: ₹ 1,30,000.',
    explanation: '₹ 1,30,000 is due.',
    choices: [
      ['₹ 1,15,000', 'Left out the goodwill.', 'The survivors take over the share in the future profits and pay for it.', 'key'],
      '₹ 1,30,000',
      ['₹ 1,25,000', 'Left out the profit up to the death.', 'The partner shares profits up to that day.'],
      ['₹ 2,20,000', 'Added the figures of the whole firm.', 'The partner had a quarter of them.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A firm sells school goods, and half of its yearly sales fall in April, May and June. Its year begins on 1 April. A partner dies on 30 June. The deed leaves the basis open. Which estimate of the profit up to the death is fairer, and why?',
    hints: ['Was the profit earned evenly over the year?'],
    working: 'By time these three months count for 3/12 of a year. By sales they count for about 1/2 of it.',
    explanation: 'The basis of sales is fairer here, as it follows the season.',
    choices: [
      ['By time, as three months are three twelfths of a year', 'Trusted the calendar.', 'Profit is not earned evenly in this firm. By time the estate would get about half of what was earned.', 'key'],
      ['By time, as sales say nothing about profit', 'Overlooked the link between the two.', 'With a steady rate of profit on sales, the profit follows the sales.'],
      'By sales, as most of the profit is earned in the season',
      ['Neither, as the estate has no claim on this profit', 'Cut the claim off at the last balance sheet.', 'The partner shares profits up to the death.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The claim of an executor is ₹ 1,20,000. It is paid in two equal parts, one year and two years after the death, with interest at 10% a year on the unpaid balance. How much does the executor receive in all?',
    hints: ['What is unpaid in the first year, and what in the second?'],
    working: 'First year: ₹ 12,000 on ₹ 1,20,000. Second year: ₹ 6,000 on ₹ 60,000. Claim and interest: ₹ 1,38,000.',
    explanation: 'The executor receives ₹ 1,38,000: ₹ 72,000 and then ₹ 66,000.',
    choices: [
      ['₹ 1,44,000', 'Took interest on the whole claim for both years.', 'In the second year only ₹ 60,000 is unpaid.', 'key'],
      ['₹ 1,32,000', 'Counted one year of interest only.', 'Interest runs in the second year too, on what is left.'],
      ['₹ 1,20,000', 'Left out the interest.', 'It was agreed for the unpaid balance.'],
      '₹ 1,38,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A firm keeps its joint life policy at surrender value and has a Joint Life Policy Reserve of the same amount, ₹ 25,000. A partner dies before the premium of the year is paid, and ₹ 3,00,000 is received. How much do all the partners share from the policy account?',
    hints: ['The reserve is moved to the policy account as well.'],
    working: 'Credits: ₹ 3,00,000 + ₹ 25,000. Debit: ₹ 25,000. Balance: ₹ 3,00,000.',
    explanation: '₹ 3,00,000. The reserve cancels the value of the policy in the books.',
    choices: [
      ['₹ 2,75,000', 'Forgot the reserve.', 'It belongs to the partners too, and is moved to the policy account.', 'key'],
      ['₹ 3,25,000', 'Added the reserve, but did not deduct the policy.', 'The value in the books is a debit in the policy account.'],
      '₹ 3,00,000',
      ['₹ 2,50,000', 'Deducted the value and the reserve.', 'The reserve is a credit balance and is added.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Asha, Bala and Charu share equally. Charu retires, and Asha and Bala go on equally. The firm has a joint life policy for ₹ 3,00,000 with a surrender value of ₹ 36,000. It stands in the books at this value, and there is no reserve. The policy goes on. What is entered for it?',
    hints: ['Is the value of the policy already part of the net assets?'],
    working: 'The policy is an asset at ₹ 36,000. The charges to profit were lower because of it, so the capitals already contain this value.',
    explanation: 'No entry is needed. Charu has been credited with a share of this value through the profits.',
    choices: [
      ['Credit Charu ₹ 1,00,000; debit Asha and Bala ₹ 50,000 each', 'Used the sum assured.', 'Nobody has died, so this sum is not due.', 'key'],
      ['Credit Charu ₹ 12,000; debit Asha and Bala ₹ 6,000 each', 'Credited the same value a second time.', 'This is the entry for a policy that is not in the books.'],
      'No entry, as the value is already in the books',
      ['Write off the policy: debit all three ₹ 12,000 each', 'Took the policy out of the books.', 'It goes on and keeps its value for the firm.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the claim of the estate'),
  cardsLevel(T, 2, 'Cards: estate, profit, policy'),
  questionLevel(T, 3, 'recognition', 'Know the rules', 10, 0.8, {
    templateIds: ['A45.true-about-the-estate', 'A45.match-policy-accounts', 'A45.tf-joint-life-policy', 'A45.share-in-the-policy-money'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Profit up to the death, step by step', 8, 0.7, {
    templateIds: ['A45.share-of-profit-by-average-and-time', 'A45.share-of-profit-with-changed-sales-and-rate', 'A45.amount-due-to-the-executor', 'A45.paid-to-the-executor-with-interest'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The executor’s account', 10, 0.7, {
    templateIds: ['A45.entries-after-a-death', 'A45.paid-to-the-executor-with-interest', 'A45.amount-due-to-the-executor', 'A45.share-of-profit-by-average-and-time'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'The joint life policy', 8, 0.7, {
    templateIds: ['A45.policy-written-down-in-a-year', 'A45.amount-that-counts-for-the-policy', 'A45.policy-adjusted-on-a-retirement'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Executor', definition: 'The person who acts for the estate of someone who has died, collects what is due to it and pays its debts.' },
  { term: 'Estate', definition: 'All that a person leaves on death: property, claims and debts.' },
  { term: 'Executor’s Account', definition: 'The account in the books of the firm for what it owes to the estate of a partner.' },
  { term: 'Profit and Loss Suspense Account', definition: 'An account that holds an estimated share of profit until the profit of the year is known.' },
  { term: 'Joint life policy', definition: 'One insurance policy on the lives of all partners, which pays on the first death or at its end.' },
  { term: 'Sum assured', definition: 'The amount that the insurer pays on a death or at the end of the policy.' },
  { term: 'Surrender value', definition: 'The amount that the insurer pays if a policy is given up before it is due.' },
  { term: 'Premium of a policy', definition: 'The yearly price of an insurance policy, paid to the insurer.' },
  { term: 'Joint Life Policy Reserve', definition: 'Profit set aside to match the policy that stands among the assets.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M4',
    unitTitle: 'Partnership accounting',
    title: 'Death of a partner, and joint life policy',
    summary:
      'What is due to the estate of a partner; the profit up to the death by time and by sales, through a suspense account; the executor’s account with interest and payment in parts; sections 35, 37 and 42 of the Indian Partnership Act, 1932; and the joint life policy as a cost, at surrender value and with a reserve, on a death and on other changes.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
