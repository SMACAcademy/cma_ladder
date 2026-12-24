/**
 * A42 Partnership, first topic: the topic pack. The rules with and without a deed, the Appropriation Account, fixed and
 * fluctuating capitals, interest on capital and drawings, guarantees, and the correction of past years.
 */
import { appropriate, interestOnDrawings, pastAdjustment } from '@/engine/accounting/partnership';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A42';

const concepts: Concept[] = [
  { id: 'c1', title: 'The deed, and the Act without one', oneLiner: 'The deed decides. Where it is silent, the Act gives equal shares, no salary and no interest on capital.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Charge or appropriation', oneLiner: 'Expenses come before the net profit; what owners receive as owners divides it.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'Fixed and fluctuating capitals', oneLiner: 'With fixed capitals the matters of the year go to a current account.', links: ['c2', 'c4', 'c6'] },
  { id: 'c4', title: 'Interest on capital and drawings', oneLiner: 'Each sum counts for the time it was in the firm, or out of it.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Guarantee of profit', oneLiner: 'One partner is promised a minimum; those who promised make up the shortfall.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Past adjustments', oneLiner: 'Compare what each partner should have had with what was given, and pass one entry.', links: ['c3', 'c5'] },
];

// ---------------------------------------------------------------- the worked examples

const n = (x: number) => r(Math.abs(x)).replace('₹ ', '');

/** Kiran and Latha: capitals 4,00,000 and 2,50,000, sharing 3:2. */
export const E = { capital: [4_00_000, 2_50_000], open: [14_000, -6000], drawn: [72_000, 48_000], before: 2_05_300, loanInterest: 3000, salary: 36_000 } as const;
const IOC = E.capital.map((c) => (c * 8) / 100);
const IOD = [interestOnDrawings(E.drawn[0], 10, 6.5), interestOnDrawings(E.drawn[1], 10, 4.5)];
export const YEAR = appropriate({ profit: E.before - E.loanInterest, ratio: [3, 2], interestOnCapital: IOC, salaries: [0, E.salary], interestOnDrawings: IOD });
export const CLOSING = YEAR.credit.map((c, i) => (E.open[i] ?? 0) + c - (E.drawn[i] ?? 0));
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;

/** Asha, Bala and Charu: profit 90,000 shared equally, in place of 6% on capital and 2:2:1. */
const PAST = appropriate({ profit: 90_000, ratio: [2, 2, 1], interestOnCapital: [18_000, 12_000, 6000] });
export const PAST_NET = pastAdjustment(PAST.credit, [30_000, 30_000, 30_000]);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A partner owns the godown that the firm uses, and also has a salary under the deed. How are the rent and the salary treated?',
    hints: ['In which role does the partner receive each of them?'],
    working: 'The rent is paid to the partner as a landlord, so it is an expense. The salary is paid to an owner, so it divides the profit.',
    explanation: 'The rent is a charge, and the salary is an appropriation.',
    choices: [
      ['Both are appropriations of profit', 'Looked only at who receives the money.', 'Rent would be paid to any owner of the godown, partner or not.', 'key'],
      ['Both are charges against profit', 'Treated the partner as an employee.', 'Partners are owners and not employees of their firm; the salary is a way to share profit.'],
      'The rent is a charge; the salary is an appropriation',
      ['The salary is a charge; the rent is an appropriation', 'Exchanged the two.', 'The rent is the expense here.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Three partners share profits 2:2:1. The first alone has promised the third at least ₹ 30,000. The profit to be shared is ₹ 1,20,000. What do the three receive?',
    hints: ['Share the profit first, and then find the shortfall.'],
    working: 'Shares: ₹ 48,000, ₹ 48,000 and ₹ 24,000. The shortfall is ₹ 6,000, and the first partner bears it.',
    explanation: '₹ 42,000, ₹ 48,000 and ₹ 30,000. The total is still ₹ 1,20,000.',
    choices: [
      '₹ 42,000, ₹ 48,000 and ₹ 30,000',
      ['₹ 45,000, ₹ 45,000 and ₹ 30,000', 'Let both old partners bear the shortfall.', 'Only the first partner gave the promise.', 'key'],
      ['₹ 48,000, ₹ 48,000 and ₹ 30,000', 'Added the shortfall without taking it from anyone.', 'That gives out more than the profit.'],
      ['₹ 48,000, ₹ 42,000 and ₹ 30,000', 'Charged the wrong partner.', 'The second partner promised nothing.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Who gets what?**',
      'A partnership is a relation between persons who have agreed to share the profits of a business carried on by all of them, or by any of them acting for all (Indian Partnership Act, 1932, section 4). The agreement is the **deed**. It may be oral, but a written one saves many quarrels.',
      '',
      'If the deed says nothing on a point, section 13 fills the gap:',
      '- profits and losses are shared **equally**',
      '- no partner has a salary, however hard that partner works',
      '- no interest on capital; and where it is agreed, it is paid **only out of profits**',
      '- **6% a year** on money that a partner advances beyond the agreed capital.',
      '',
      'The Act gives no rule for interest on drawings, so none is charged unless the partners agree.',
      '',
      '**Charge or appropriation?** A **charge** is an expense. It is entered in the Profit and Loss Account and must be met even in a year of loss: rent for a partner’s building, interest on a partner’s loan, the manager’s commission. An **appropriation** divides the net profit among the owners: interest on capital, a partner’s salary or commission, a transfer to reserve, and the shares of profit. It goes to the **Profit and Loss Appropriation Account**.',
      '',
      'If the profit is too small for the interest on capital and other appropriations, it is given out in the proportion of the amounts due, and nothing is left to share. Only if the deed makes interest on capital a **charge** is it allowed in full, and the loss is then shared.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Two ways to keep the accounts of partners',
      head: ['Point', 'Fixed capitals', 'Fluctuating capitals'],
      rows: [
        ['Accounts for each partner', 'A Capital Account and a Current Account', 'A Capital Account only'],
        ['Capital Account changes', 'Only when capital is brought in or taken back for good', 'With every entry of the year'],
        ['Profit, salary, interest on capital', 'Credited to the Current Account', 'Credited to the Capital Account'],
        ['Drawings and interest on them', 'Debited to the Current Account', 'Debited to the Capital Account'],
        ['A debit balance', 'Possible in the Current Account', 'Possible in the Capital Account'],
        ['A loan from a partner', 'Loan Account, apart from both', 'Loan Account, apart from capital'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: a year of Kiran and Latha',
    md: [
      'Kiran and Latha have fixed capitals of ₹ 4,00,000 and ₹ 2,50,000 and share profits 3:2. The deed allows 8% on capital and a salary of ₹ 36,000 to Latha, and charges 10% on drawings. Kiran drew ₹ 6,000 at the beginning of each month, Latha ₹ 12,000 at the end of each quarter. Kiran lent the firm ₹ 1,00,000 on 1 October 2025; no rate was agreed. The profit for the year to 31 March 2026 is ₹ 2,05,300 **before** interest on this loan.',
      '',
      '**Loan:** ₹ 1,00,000 × 6% × 6/12 = ₹ 3,000, a charge. Net profit: ₹ 2,02,300.',
      `**Drawings:** Kiran ₹ 72,000 × 10% × 6½/12 = ${r(at(IOD, 0))}. Latha ₹ 48,000 × 10% × 4½/12 = ${r(at(IOD, 1))}.`,
      `**Left to share:** ₹ 2,02,300 + ${n(at(IOD, 0) + at(IOD, 1))} − ${n(at(IOC, 0) + at(IOC, 1))} − ${n(E.salary)} = **${r(YEAR.divisible)}**.`,
      '',
      `**Current accounts.** Kiran had a credit balance of ₹ 14,000 and Latha a debit balance of ₹ 6,000. Kiran: 14,000 + ${n(at(IOC, 0))} + ${n(at(YEAR.shares, 0))} − 72,000 − ${n(at(IOD, 0))} = **${r(at(CLOSING, 0))}**. Latha: ${n(at(IOC, 1))} + 36,000 + ${n(at(YEAR.shares, 1))} − 6,000 − 48,000 − ${n(at(IOD, 1))} = **${r(at(CLOSING, 1))}**.`,
    ].join('\n'),
    table: {
      caption: 'Profit and Loss Appropriation Account, year to 31 March 2026 (₹)',
      head: ['Dr. Particulars', 'Amount', 'Cr. Particulars', 'Amount'],
      rows: [
        ['To Interest on capital: Kiran', n(at(IOC, 0)), 'By Net profit', '2,02,300'],
        ['To Interest on capital: Latha', n(at(IOC, 1)), 'By Interest on drawings: Kiran', n(at(IOD, 0))],
        ['To Salary: Latha', n(E.salary), 'By Interest on drawings: Latha', n(at(IOD, 1))],
        ['To Share of profit: Kiran, 3/5', n(at(YEAR.shares, 0)), '—', '—'],
        ['To Share of profit: Latha, 2/5', n(at(YEAR.shares, 1)), '—', '—'],
        ['Total', '2,08,000', 'Total', '2,08,000'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**How long was the money out?**',
      'For **equal** drawings at **equal** gaps, take the total for the average of the longest and the shortest time. Drawn on the first day of each month: (12 + 1) ÷ 2 = 6½ months. In the middle: 6. On the last day: 5½. On the first day of each quarter: 7½; on the last day: 4½. For any other pattern multiply each drawing by its months, add the products, and take interest for one month on the total.',
      '',
      '**Commission “after charging such commission”.** If 5% is due on the profit left after the commission, the profit before it is 105 parts: commission = profit × 5/105.',
      '',
      '**Guarantee.** First share the profit as usual. If the protected partner falls short, those who gave the promise make up the difference in the ratio they agreed. If **the firm** gave it, all the other partners bear the difference, in the ratio in which they share profits between themselves unless they agreed another. The total does not change. Read who is protected against what: the promise may cover only the share of profit, or salary and interest as well. A partner may also promise something **to the firm**, such as a minimum of fees. The shortfall is then charged to that partner and added to the profit of all.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: a mistake of last year',
    md: [
      'Asha, Bala and Charu have fixed capitals of ₹ 3,00,000, ₹ 2,00,000 and ₹ 1,00,000. The deed allows 6% on capital and shares the rest 2:2:1. The profit of last year, ₹ 90,000, was shared equally by mistake, without any interest.',
      '',
      `Interest takes ₹ 36,000, and ₹ 54,000 is left to share. Compare the two columns below: Charu received ${r(-at(PAST_NET, 2))} too much.`,
      '',
      `**Entry:** Charu’s Current A/c Dr. ${r(-at(PAST_NET, 2))}; To Asha’s Current A/c ${r(at(PAST_NET, 0))}; To Bala’s Current A/c ${r(at(PAST_NET, 1))}. The old accounts stay closed. If the capitals fluctuated, the same entry would be made in the capital accounts.`,
    ].join('\n'),
    table: {
      caption: 'Statement of adjustment (₹)',
      head: ['Particulars', 'Asha', 'Bala', 'Charu', 'Total'],
      rows: [
        ['Interest on capital, 6%', '18,000', '12,000', '6,000', '36,000'],
        ['Share of ₹ 54,000 in 2:2:1', ...PAST.shares.map(n), '54,000'],
        ['Due', ...PAST.credit.map(n), '90,000'],
        ['Given', '30,000', '30,000', '30,000', '90,000'],
        ['Adjustment', `${n(at(PAST_NET, 0))} Cr.`, `${n(at(PAST_NET, 1))} Cr.`, `${n(at(PAST_NET, 2))} Dr.`, 'Nil'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Working a full problem',
    steps: [
      { title: 'Read the deed first', md: 'List the ratio, rates, salaries and guarantees. For each gap, use the Act.' },
      { title: 'Correct the net profit', md: 'Charge what is an expense: interest on a partner’s loan, rent to a partner, the manager’s commission.' },
      { title: 'Appropriate', md: 'Add interest on drawings. Take off interest on capital, salaries and transfers to reserve. Is there enough profit?' },
      { title: 'Share, then adjust', md: 'Share the rest in the ratio, and only then look at a guarantee.' },
      { title: 'Post to the partners', md: 'Fixed capitals: use current accounts. Check that all credits, and any reserve, less the interest charged on drawings, add up to the net profit.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why call it interest and salary, if it is only a way to share profit?**',
      'Partners put in different things. One brings most of the money, another most of the work. A single ratio cannot be fair to both. So the deed first rewards capital with interest and work with a salary, and then shares what is left for the risk they all carry.',
      '',
      'The total is the same as before: only its division changes. That is why an error in this division can be corrected years later by one entry between the partners, without touching the profit of any year.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Partners have agreed nothing: how are profits shared?', 'Equally, and so are losses. Capital and work make no difference.', 'Capitals ₹ 4,00,000 and ₹ 1,00,000, profit ₹ 90,000: ₹ 45,000 each.', 'Sharing in the ratio of capitals.'),
  card('c1', 'Interest at 6% under section 13 of the Partnership Act', 'It is allowed on money that a partner advances to the firm beyond the capital agreed, when no rate was fixed.', '₹ 1,00,000 lent for six months: ₹ 3,000.', 'Allowing 6% on capital.'),
  card('c2', 'Charge against profit', 'An expense, met before the net profit is found and even in a year of loss.', 'Interest on a partner’s loan; rent for a partner’s building.', 'Putting it in the Appropriation Account because a partner receives it.'),
  card('c2', 'Appropriation of profit', 'A division of the net profit among the owners: interest on capital, partners’ salaries and commission, reserve, shares.', 'Salary of a partner, ₹ 36,000.', 'Treating a partner’s salary as an expense.'),
  card('c2', 'Commission of 10% after charging such commission', 'Profit before the commission × 10/110.', '₹ 2,20,000 × 10/110 = ₹ 20,000.', 'Taking 10% of ₹ 2,20,000.'),
  card('c3', 'Fixed capitals', 'The Capital Account changes only with lasting capital. A Current Account takes profit, salary, interest and drawings.', 'Capital stays at ₹ 4,00,000 while the Current Account moves from ₹ 14,000 to ₹ 42,100.', 'Crediting the share of profit to the Capital Account.'),
  card('c3', 'Opening capital from closing capital', 'Closing capital − share of profit already credited + drawings already debited − capital added.', '₹ 2,30,000 − ₹ 60,000 + ₹ 40,000 = ₹ 2,10,000.', 'Taking interest on the closing capital.'),
  card('c4', 'Interest on drawings: equal sums on the first day of each month', 'Total drawings × rate × 6½/12.', '₹ 72,000 × 10% × 6½/12 = ₹ 3,900.', 'Charging a full year.'),
  card('c4', 'Interest on drawings: equal sums on the last day of each quarter', 'Total drawings × rate × 4½/12.', '₹ 48,000 × 10% × 4½/12 = ₹ 1,800.', 'Using 7½ months, which is for the first day of each quarter.'),
  card('c4', 'Product method for drawings', 'Multiply each drawing by its months to the year end, add, and take one month’s interest on the total.', '₹ 10,000 × 9 + ₹ 6,000 × 3 = ₹ 1,08,000; at 12% a year: ₹ 1,080.', 'Taking the six-month average for uneven drawings.'),
  card('c4', 'Profit too small for interest on capital', 'As an appropriation, interest is cut to the profit and divided in the proportion of the amounts due.', 'Due ₹ 20,000 and ₹ 10,000, profit ₹ 21,000: ₹ 14,000 and ₹ 7,000.', 'Allowing the full interest and sharing a loss.'),
  card('c5', 'Guarantee to a partner', 'Share the profit, find the shortfall below the promised amount, and take it from those who gave the promise.', 'Share ₹ 24,000, promise ₹ 30,000: others give up ₹ 6,000.', 'Letting the protected partner bear a part of the shortfall.'),
  card('c5', 'Guarantee by a partner to the firm', 'The shortfall is debited to that partner and added to the profit that all of them share.', 'Fees promised ₹ 80,000, earned ₹ 71,000: ₹ 9,000 is added to the profit.', 'Sharing the profit without the shortfall.'),
  card('c6', 'Past adjustment', 'Due to each partner less given to each partner. Credit those who received too little, debit those who received too much.', 'Due ₹ 39,600, given ₹ 30,000: credit ₹ 9,600.', 'Forgetting that an omitted item was given out as profit.'),
  card('c6', 'When does a missing interest on capital need no entry?', 'When the capitals are in the same ratio as the profits. Each partner has received the same money as profit.', 'Capitals 2:1 and profits 2:1.', 'Passing an entry for every omission.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A firm without a deed made a loss of ₹ 50,000 before any interest. One of its two partners had lent it ₹ 1,00,000 for the whole year. What loss does each partner bear?',
    hints: ['Is the interest on the loan paid in a year of loss?'],
    working: 'Interest on the loan is a charge at 6%: ₹ 6,000. The loss becomes ₹ 56,000, and it is shared equally.',
    explanation: 'Each bears ₹ 28,000. The lender is also credited with ₹ 6,000 of interest.',
    choices: [
      ['₹ 25,000', 'Allowed no interest because there was a loss.', 'Interest on a loan is a charge, unlike interest on capital.', 'key'],
      '₹ 28,000',
      ['₹ 22,000', 'Deducted the interest from the loss.', 'An expense makes the loss larger.'],
      ['₹ 31,000', 'Put the whole interest on each partner.', 'The interest is borne by the firm, so each bears half of it.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The deed allows 10% on capitals of ₹ 3,00,000 and ₹ 2,00,000 and says that this interest is a charge against profit. The partners share profits equally. The profit before interest is ₹ 40,000. What is the net effect of the year on the first partner?',
    hints: ['Here the interest is allowed in full. What is left?'],
    working: 'Interest: ₹ 30,000 + ₹ 20,000 = ₹ 50,000. This leaves a loss of ₹ 10,000, or ₹ 5,000 each. First partner: ₹ 30,000 − ₹ 5,000 = ₹ 25,000.',
    explanation: 'A net credit of ₹ 25,000. The second partner has ₹ 15,000, and together they have the ₹ 40,000.',
    choices: [
      ['A credit of ₹ 24,000', 'Divided the profit in the proportion of the interest due.', 'This is the rule when interest is an appropriation; here it is a charge.', 'key'],
      ['A credit of ₹ 30,000', 'Left out the loss that follows.', 'The interest is more than the profit, so a loss of ₹ 10,000 has to be shared.'],
      ['A credit of ₹ 20,000', 'Shared the profit equally and ignored the interest.', 'The deed allows interest first.'],
      'A credit of ₹ 25,000',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The Current Account of a partner shows a debit balance at the year end, though the firm made a good profit. What does this mean?',
    hints: ['What is on the debit side of a Current Account?'],
    working: 'The debit side holds drawings and interest on drawings. They were larger than the opening balance, the profit and the other credits together.',
    explanation: 'The partner drew more than the year and earlier balances gave. The fixed capital is not touched.',
    choices: [
      ['The fixed capital has been lost', 'Mixed up the two accounts.', 'With fixed capitals the Capital Account keeps its balance.', 'key'],
      ['The firm must have made a loss', 'Looked for the cause in the profit.', 'Large drawings alone can lead to a debit balance.'],
      'The partner has drawn more than was credited',
      ['The firm owes this amount to the partner', 'Read a debit as a credit.', 'A debit balance is owed by the partner.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Profits are shared 3:2:1. The third partner is promised at least ₹ 40,000, **with interest on capital counted in**. Interest on capital is ₹ 24,000, ₹ 18,000 and ₹ 9,000. The profit before this interest is ₹ 1,95,000. How large is the shortfall?',
    hints: ['What does the third partner receive in all?', 'Which receipts does the promise cover?'],
    working: 'Interest takes ₹ 51,000 and leaves ₹ 1,44,000. The third partner has ₹ 24,000 as profit and ₹ 9,000 as interest: ₹ 33,000. Shortfall: ₹ 40,000 − ₹ 33,000 = ₹ 7,000.',
    explanation: 'The shortfall is ₹ 7,000, as the interest counts towards the promised amount.',
    choices: [
      '₹ 7,000',
      ['₹ 16,000', 'Compared the promise with the share of profit alone.', 'The interest is counted in here. Always read what the promise covers.', 'key'],
      ['₹ 7,500', 'Shared the profit before the interest was taken off.', '₹ 1,95,000 ÷ 6 = ₹ 32,500 is not what the third partner receives.'],
      ['₹ 25,000', 'Deducted the interest from the share of profit.', 'The interest is received in addition to the share.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Two partners with fixed capitals share profits 3:2. After the accounts were closed it was found that interest on drawings of ₹ 3,000 for the first and ₹ 2,000 for the second had been left out. What has to be done?',
    hints: ['The interest would have been added to the profit. How would that have been shared?'],
    working: 'The first partner would have paid ₹ 3,000 and got back 3/5 of ₹ 5,000 = ₹ 3,000. The second would have paid ₹ 2,000 and got back ₹ 2,000.',
    explanation: 'Nothing: the interest on drawings is in the profit-sharing ratio, so each partner would have got back what was charged.',
    choices: [
      ['Debit the partners with ₹ 3,000 and ₹ 2,000', 'Stopped at the charge.', 'The ₹ 5,000 would have come back to them as profit.', 'key'],
      ['Debit the first and credit the second with ₹ 1,000', 'Took the difference between the two amounts.', 'The first partner would also have had a larger share of the added profit.'],
      'No entry is needed',
      ['Debit the second and credit the first with ₹ 500', 'Shared the interest equally.', 'The partners share 3:2, not equally.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: how partners divide a profit'),
  cardsLevel(T, 2, 'Cards: rules and terms'),
  questionLevel(T, 3, 'recognition', 'Know the rules', 10, 0.8, {
    templateIds: ['A42.true-without-a-deed', 'A42.charge-or-appropriation', 'A42.account-when-capitals-are-fixed', 'A42.tf-without-a-deed'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Interest and shares, step by step', 8, 0.7, {
    templateIds: ['A42.match-drawings-and-months', 'A42.interest-on-regular-drawings', 'A42.share-after-appropriations', 'A42.interest-when-profit-is-short'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Accounts and guarantees', 10, 0.7, {
    templateIds: ['A42.closing-current-account', 'A42.partner-who-bears-a-guarantee', 'A42.true-guarantee-and-past-years', 'A42.share-after-appropriations'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Putting past years right', 8, 0.7, {
    templateIds: ['A42.who-is-debited-for-a-past-error', 'A42.interest-on-capital-omitted', 'A42.true-guarantee-and-past-years'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Partnership deed', definition: 'The agreement of the partners on capital, profits, interest, salaries and other matters.' },
  { term: 'Profit and Loss Appropriation Account', definition: 'The account that shows how the net profit is divided among the partners.' },
  { term: 'Charge against profit', definition: 'An expense that is met before the net profit is found, whether or not there is a profit.' },
  { term: 'Appropriation of profit', definition: 'A use of the net profit for the owners or for reserves.' },
  { term: 'Fixed capital method', definition: 'Each partner has a Capital Account that stays the same and a Current Account for the matters of the year.' },
  { term: 'Fluctuating capital method', definition: 'Each partner has one Capital Account that takes every entry.' },
  { term: 'Drawings', definition: 'Money or goods that a partner takes out of the firm for private use.' },
  { term: 'Guarantee of profit', definition: 'A promise that a partner will receive at least a stated amount.' },
  { term: 'Past adjustment', definition: 'One entry between the partners that corrects the division of profits of closed years.' },
  { term: 'Product method', definition: 'Interest worked out on the total of each sum multiplied by the time it was out.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M4',
    unitTitle: 'Partnership accounting',
    title: 'Partnership: appropriation, capitals, guarantee and past adjustments',
    summary:
      'What the deed and the Indian Partnership Act, 1932 decide; charges against profit and appropriations of it; fixed and fluctuating capitals; interest on capital and drawings; commission and salary of partners; guarantees of profit; and the correction of past years by one entry.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
