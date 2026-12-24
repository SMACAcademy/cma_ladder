/**
 * A44 Retirement of a partner: the topic pack. The gaining ratio, goodwill, the amount due, payment by a loan account,
 * the choice of section 37 of the Partnership Act, and the capitals of the partners who go on.
 */
import { capitalsInRatio, gainingRatio, loanInstalments, section37, shareOut } from '@/engine/accounting/partnership';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A44';

const concepts: Concept[] = [
  { id: 'c1', title: 'New ratio and gaining ratio', oneLiner: 'The free share goes to those who stay. New share less old share shows how much each gains.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Goodwill of the one who leaves', oneLiner: 'Those who gain the share pay for it, in the gaining ratio.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The amount due', oneLiner: 'Capital, plus the share in everything that arose up to the retirement.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Paying the claim', oneLiner: 'What is not paid at once becomes a loan, with interest as an expense.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Section 37: interest or profit', oneLiner: 'If nothing is agreed, the outgoing partner chooses 6% or a share of profit.', links: ['c4'] },
  { id: 'c6', title: 'The firm goes on', oneLiner: 'Capitals in the new ratio, cash for the payment, and perhaps a newcomer.', links: ['c1', 'c3'] },
];

// ---------------------------------------------------------------- the worked examples

const n = (x: number) => r(Math.abs(x)).replace('₹ ', '');
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;

/** Asha, Bala and Charu, 5:3:2. Bala retires; Asha and Charu go on, 3:2. */
export const E = { old: [5, 3, 2], now: [3, 0, 2], capital: [3_00_000, 2_00_000, 1_50_000], reserve: 50_000, gain: 20_000, goodwill: 1_20_000, atOnce: 57_000 } as const;
export const GAINING = gainingRatio(E.old, E.now);
const RESERVE = shareOut(E.reserve, E.old);
const REVALUED = shareOut(E.gain, E.old);
const BALA = (E.goodwill * 3) / 10;
const PAID_BY = shareOut(BALA, GAINING);
export const AFTER = E.capital.map((c, i) => c + at(RESERVE, i) + at(REVALUED, i) - at(PAID_BY, i) + (i === 1 ? BALA : 0));
export const LOAN = loanInstalments(at(AFTER, 1) - E.atOnce, 8, 4);
export const LINE = capitalsInRatio(5_00_000, [3, 2], [at(AFTER, 0), at(AFTER, 2)]);
export const S37 = section37({ unpaid: 2_00_000, months: 6, profitSince: 40_000, othersCapital: 6_00_000 });

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Three partners share profits 3:2:1. The third retires, and the other two will share equally. Who pays for the goodwill of the third?',
    hints: ['Compare 3/6 with 1/2, and 2/6 with 1/2.'],
    working: 'First: 1/2 − 3/6 = nothing. Second: 1/2 − 2/6 = 1/6, the whole share of the third.',
    explanation: 'The second partner alone gains the share, and so pays for it alone.',
    choices: [
      ['Both, in the new ratio 1:1', 'Used the new ratio.', 'The first partner has one half before and after.', 'key'],
      'The second partner alone',
      ['Both, in the old ratio 3:2', 'Used the old ratio.', 'The two do not gain in this ratio.'],
      ['All three, in the ratio 3:2:1', 'Charged the partner who leaves.', 'The third partner is paid and does not pay.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A retired partner’s ₹ 1,50,000 stayed in the business for a year with nothing agreed. Those who went on used ₹ 4,50,000 of their own and earned ₹ 32,000 after fair pay for their work. What will the retired partner choose?',
    hints: ['Work out 6% on the unpaid amount, and the part of the profit earned with it.'],
    working: 'Interest: ₹ 1,50,000 × 6% = ₹ 9,000. Profit: ₹ 32,000 × 1,50,000/6,00,000 = ₹ 8,000.',
    explanation: 'Interest of ₹ 9,000, as it is more than the share of profit.',
    choices: [
      ['The share of profit, ₹ 8,000', 'Chose the smaller claim.', 'The choice belongs to the retired partner, who will take the larger one.', 'key'],
      ['Both together, ₹ 17,000', 'Added the two claims.', 'They are alternatives.'],
      ['One third of the profit, ₹ 10,667', 'Used the number of partners.', 'What counts is the part of the capital that was used.'],
      'Interest of ₹ 9,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A partner leaves, the firm goes on**',
      'Under section 32 of the Indian Partnership Act, 1932 a partner may retire',
      '- with the consent of all the other partners',
      '- as the partners have agreed in advance, or',
      '- by a written notice to all the others, if the partnership is at will.',
      '',
      'The retired partner stays liable for old debts, unless the creditor and the others agree to a release. For later acts of the firm the liability ends towards outsiders only when **public notice** is given.',
      '',
      '**Gaining ratio** = new share − old share, for each partner who stays. If nothing is said, the others keep their ratio between themselves and gain in that ratio. If the new ratio is given, work out each gain. The gains together are the share that became free.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'What belongs in the account of the partner who retires',
      head: ['Item', 'Side', 'Ratio or basis'],
      rows: [
        ['Capital and current account balances', 'Credit, or debit if overdrawn', 'As in the books'],
        ['Reserves and undivided profit', 'Credit', 'Old ratio'],
        ['Old losses', 'Debit', 'Old ratio'],
        ['Profit on revaluation', 'Credit, or debit if a loss', 'Old ratio'],
        ['Goodwill standing in the books', 'Debit, written off', 'Old ratio'],
        ['Share of the goodwill of the firm', 'Credit; the others are debited', 'Own old share; the others in the gaining ratio'],
        ['Salary and interest due up to the day', 'Credit', 'As the deed says'],
        ['Drawings, assets taken over', 'Debit', 'Amount or agreed price'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: Bala retires',
    md: [
      'Asha, Bala and Charu share 5:3:2, with capitals of ₹ 3,00,000, ₹ 2,00,000 and ₹ 1,50,000. The reserve is ₹ 50,000. Bala retires on 31 March 2026. Revaluation gives a profit of ₹ 20,000, and goodwill is worth ₹ 1,20,000. Asha and Charu will share 3:2.',
      '',
      `**Gaining ratio:** Asha 3/5 − 5/10 = 1/10, Charu 2/5 − 2/10 = 2/10: **${GAINING.filter((x) => x > 0).join(':')}**.`,
      `**Goodwill:** the share of Bala is 3/10 × ₹ 1,20,000 = ${r(BALA)}. Asha pays ${r(at(PAID_BY, 0))} and Charu ${r(at(PAID_BY, 2))}.`,
      '',
      `**Payment:** ${r(E.atOnce)} at once. The rest, ${r(LOAN[0]?.opening ?? 0)}, becomes a loan at 8%, repaid in four equal yearly parts with interest: ${LOAN.map((p) => r(p.paid)).join(', ')}.`,
      '',
      `**New capitals:** Asha and Charu want ₹ 5,00,000 in all, in the ratio 3:2. Asha needs ${r(at(LINE.wanted, 0))} and takes out ${r(-at(LINE.change, 0))}. Charu needs ${r(at(LINE.wanted, 1))} and brings in ${r(at(LINE.change, 1))}.`,
    ].join('\n'),
    table: {
      caption: 'Partners’ Capital Accounts on the retirement (₹)',
      head: ['Particulars', 'Asha', 'Bala', 'Charu'],
      rows: [
        ['Balance b/d', ...E.capital.map(n)],
        ['General reserve, 5:3:2', ...RESERVE.map(n)],
        ['Profit on revaluation, 5:3:2', ...REVALUED.map(n)],
        ['Goodwill, credited to Bala', '—', n(BALA), '—'],
        ['Goodwill, debited in the gaining ratio', `(${n(at(PAID_BY, 0))})`, '—', `(${n(at(PAID_BY, 2))})`],
        ['Balance', ...AFTER.map(n)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**When payment has to wait**',
      'Often nothing is agreed about the time until the claim is paid. If the others go on using the money, **section 37** gives the outgoing partner a choice, made for that time:',
      '- interest at **6% a year** on the unpaid amount, or',
      '- the share of the **profits** since the retirement that comes from the use of that amount.',
      '',
      `Take ₹ 2,00,000 unpaid for six months, ₹ 6,00,000 of capital of the others, and a profit of ₹ 40,000 in this time. Interest: ₹ 2,00,000 × 6% × 6/12 = ${r(S37.interest)}. Profit: ₹ 40,000 × 2,00,000/8,00,000 = ${r(S37.profit)}. The outgoing partner will choose the profit.`,
      '',
      'An agreement of the partners goes first. If they have fixed another rate, or a price for the share, section 37 does not apply.',
      '',
      '**A hidden price for goodwill.** If a partner is paid more than the amount due after reserves and revaluation, the excess is the share of goodwill. It is debited to those who gain.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Order of work on a retirement',
    steps: [
      { title: 'Ratios', md: 'Find the new ratio and the gain of each partner who stays.' },
      { title: 'Everything up to the day', md: 'Reserves, old losses, revaluation and profit to date go to all partners in the old ratio.' },
      { title: 'Goodwill', md: 'Write off what is in the books. Credit the share of the one who leaves, and debit those who gain.' },
      { title: 'Close the account', md: 'Pay, hand over assets, and move the rest to a loan account.' },
      { title: 'The new firm', md: 'Fit the capitals to the new ratio if asked, and check that the bank balance is enough.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why does the account of a retired partner become a loan?**',
      'A partner takes part in gains and losses. Once retired, the person takes part in neither. The amount due is fixed, whatever happens to the firm next year. That is the position of a creditor.',
      '',
      'So the balance leaves the capitals, and the interest on it is an expense of the firm. It has to be paid even in a year of loss. Those who stay use the money of someone else, and section 37 makes sure that this is never free.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Gaining ratio', 'New share less old share, for each partner who stays.', '3/5 − 5/10 = 1/10 and 2/5 − 2/10 = 2/10: 1:2.', 'Using the new ratio in its place.'),
  card('c1', 'New ratio when nothing is said', 'Strike out the part of the one who leaves.', '5:3:2 without the second: 5:2.', 'Dividing the free share equally.'),
  card('c1', 'Free share taken in a stated ratio', 'Old share + the part of the free share that is taken.', '3/6 + 1/6 × 1/2 = 7/12.', 'Taking the stated ratio for the new ratio.'),
  card('c2', 'Goodwill on a retirement: who is debited?', 'The partners who gain the share, in the gaining ratio.', 'Share of Bala ₹ 36,000: Asha ₹ 12,000, Charu ₹ 24,000.', 'Debiting the old ratio of the two without a check.'),
  card('c2', 'Goodwill hidden in a settlement', 'Amount paid less the amount due after reserves and revaluation.', 'Due ₹ 2,21,000, paid ₹ 2,57,000: ₹ 36,000.', 'Comparing the payment with the capital only.'),
  card('c3', 'Revaluation when a partner retires', 'The result is shared by all partners, the one who leaves included, in the old ratio.', 'Profit ₹ 20,000 in 5:3:2: ₹ 6,000 for the second.', 'Sharing it among those who stay.'),
  card('c3', 'Loan from a partner who retires', 'It is paid or kept as a debt, apart from the capital, and is not reduced by losses.', 'Capital claim ₹ 1,80,000 and loan ₹ 40,000: ₹ 2,20,000 due in all.', 'Leaving it out of the amount due.'),
  card('c4', 'Unpaid balance of a retired partner', 'Debit the Capital Account, credit the partner’s Loan Account.', '₹ 2,57,000 due, ₹ 57,000 paid: loan ₹ 2,00,000.', 'Leaving it among the capitals.'),
  card('c4', 'Equal parts of a loan with interest', 'Each payment = equal part of the loan + interest on the amount outstanding during the year.', '₹ 2,00,000 in 4 parts at 8%: ₹ 66,000, then ₹ 62,000.', 'Interest on the first amount every year.'),
  card('c4', 'Interest on the loan of a retired partner', 'A charge against profit, due even in a year of loss.', 'Debit Interest on Loan, credit the Loan Account.', 'Entering it in the Appropriation Account.'),
  card('c5', 'Section 37 of the Partnership Act', 'With nothing agreed, the outgoing partner chooses 6% a year on the unpaid share, or the profit earned with it.', '₹ 2,00,000 for six months: ₹ 6,000, or a quarter of the profit.', 'Adding the two claims.'),
  card('c5', 'Share of profit under section 37', 'Profit since the retirement × unpaid amount ÷ all the capital used, with the unpaid amount.', '₹ 40,000 × 2/8 = ₹ 10,000.', 'Using the old profit-sharing ratio.'),
  card('c6', 'Cash that those who stay must bring', 'Amount due + bank balance to be kept − bank balance now.', '₹ 1,50,000 + ₹ 20,000 − ₹ 60,000 = ₹ 1,10,000.', 'Forgetting the balance to be kept.'),
  card('c6', 'One retires and another joins on the same day', 'Compare the old and the new share of every partner. Gains are debited, shares given up are credited.', '5/10 before and 2/5 after: credit 1/10 of the goodwill.', 'Working only with the share of the one who leaves.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A partner with one third of the profits retires. The capital is ₹ 1,80,000. There is a reserve of ₹ 45,000 and an old loss of ₹ 15,000 on the assets side. What is due, before goodwill?',
    hints: ['Which of the two raises the claim, and which lowers it?'],
    working: '₹ 1,80,000 + ₹ 45,000 ÷ 3 − ₹ 15,000 ÷ 3 = ₹ 1,80,000 + ₹ 15,000 − ₹ 5,000.',
    explanation: '₹ 1,90,000 is due.',
    choices: [
      ['₹ 2,00,000', 'Added the old loss.', 'A loss on the assets side was made by all partners and lowers each claim.', 'key'],
      ['₹ 1,95,000', 'Left out the old loss.', 'The partner bears a third of it.'],
      '₹ 1,90,000',
      ['₹ 2,10,000', 'Gave the whole of both items to one partner.', 'The share is one third.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Three partners share 2:2:1. The third retires, and the other two will share 3:2. The goodwill of the firm is ₹ 50,000. How is the share of the third adjusted?',
    hints: ['Find the gain of each of the two.'],
    working: 'First: 3/5 − 2/5 = 1/5. Second: 2/5 − 2/5 = nothing. Share of the third: 1/5 of ₹ 50,000 = ₹ 10,000.',
    explanation: 'The first partner alone gains, and is debited with ₹ 10,000.',
    choices: [
      ['Debit the two with ₹ 6,000 and ₹ 4,000', 'Used the new ratio.', 'The second partner has the same share as before.', 'key'],
      ['Debit the two with ₹ 5,000 each', 'Used the old ratio of the two.', 'They do not keep this ratio.'],
      ['Debit the third with ₹ 10,000', 'Turned the entry round.', 'The third partner gives up the share and is credited.'],
      'Debit the first partner with ₹ 10,000',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: '₹ 90,000 is due to a retired partner and is paid in three equal yearly parts with interest at 10% a year on the amount outstanding. What does the firm pay as interest in the three years together?',
    hints: ['How much is outstanding in each of the three years?'],
    working: '₹ 9,000 on ₹ 90,000, then ₹ 6,000 on ₹ 60,000, then ₹ 3,000 on ₹ 30,000.',
    explanation: '₹ 18,000 in all.',
    choices: [
      ['₹ 27,000', 'Took interest on the whole loan every year.', 'After each payment less is outstanding.', 'key'],
      '₹ 18,000',
      ['₹ 9,000', 'Took the first year only.', 'Interest is paid in all three years.'],
      ['₹ 12,000', 'Left out the last year.', 'In the third year ₹ 30,000 is still outstanding.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'The deed of a firm says that the amount due to a partner who retires is paid within two years with interest at 9% a year. A retired partner sees good profits in the first year and wants a share of them under section 37 instead. What is the position?',
    hints: ['When does section 37 apply?'],
    working: 'Section 37 applies only if there is no contract to the contrary. The deed is such a contract.',
    explanation: 'Interest at 9% is due, as the deed has settled the point.',
    choices: [
      ['The share of profit is due, as the choice cannot be taken away', 'Put the Act above the agreement.', 'On this point the Act gives way to what the partners have agreed.', 'key'],
      ['Interest at 6% is due, as the Act fixes the rate', 'Used the rate that applies without an agreement.', 'Here a rate of 9% was agreed.'],
      'Interest at 9% is due, and no share of profit',
      ['Interest at 9% and a share of profit are both due', 'Added the claims.', 'The deed gives interest only, and even section 37 would not give both.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Asha, Bala and Charu share equally. Charu retires and Deepa joins on the same day. The new ratio of Asha, Bala and Deepa is 2:1:1. The goodwill of the firm is ₹ 1,20,000 and is not kept in the books. Which entry is right?',
    hints: ['Compare the shares of all four before and after.'],
    working: 'Asha: 1/3 to 1/2, a gain of 1/6: ₹ 20,000. Bala: 1/3 to 1/4, gives up 1/12: ₹ 10,000. Charu gives up 1/3: ₹ 40,000. Deepa gains 1/4: ₹ 30,000.',
    explanation: 'Debits of ₹ 20,000 and ₹ 30,000 equal credits of ₹ 10,000 and ₹ 40,000.',
    choices: [
      ['Debit Asha ₹ 20,000, Bala ₹ 20,000; credit Charu ₹ 40,000', 'Dealt with the retirement only.', 'Deepa gains a share on the same day, and Bala gives one up.', 'key'],
      'Debit Asha ₹ 20,000, Deepa ₹ 30,000; credit Bala ₹ 10,000, Charu ₹ 40,000',
      ['Debit Deepa ₹ 40,000; credit Charu ₹ 40,000', 'Let the newcomer step into the place of the one who leaves.', 'Deepa has only 1/4, and Charu had 1/3.'],
      ['Debit Bala ₹ 10,000, Charu ₹ 40,000; credit Asha ₹ 20,000, Deepa ₹ 30,000', 'Turned the entry round.', 'Those who gain a share are debited.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a partner retires'),
  cardsLevel(T, 2, 'Cards: gains, claims, payment'),
  questionLevel(T, 3, 'recognition', 'Know the rules', 10, 0.8, {
    templateIds: ['A44.true-about-retirement', 'A44.effect-on-the-retiring-partner', 'A44.tf-section-37', 'A44.new-ratio-after-retirement'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Gain and goodwill, step by step', 8, 0.7, {
    templateIds: ['A44.gaining-ratio', 'A44.goodwill-debited-to-a-gaining-partner', 'A44.goodwill-hidden-in-a-settlement', 'A44.amount-due-to-the-retiring-partner'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Paying the claim', 10, 0.7, {
    templateIds: ['A44.later-instalment-of-a-partners-loan', 'A44.settling-with-the-retiring-partner', 'A44.better-claim-under-section-37', 'A44.amount-due-to-the-retiring-partner'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'The partners who go on', 8, 0.7, {
    templateIds: ['A44.capitals-fitted-to-the-new-ratio', 'A44.gaining-ratio', 'A44.goodwill-debited-to-a-gaining-partner', 'A44.settling-with-the-retiring-partner'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Retirement', definition: 'The leaving of a partner while the others carry on the business.' },
  { term: 'Gaining ratio', definition: 'The ratio in which the partners who stay take over the free share: new share less old share.' },
  { term: 'Partnership at will', definition: 'A partnership for which the partners have fixed neither a time nor a way of ending it.' },
  { term: 'Public notice', definition: 'The notice to the public that a partner has left, given in the way that the Partnership Act lays down.' },
  { term: 'Outgoing partner', definition: 'A partner who has retired or died, or has left the firm in another way.' },
  { term: 'Retired partner’s Loan Account', definition: 'The account for what is still due to a partner who has left.' },
  { term: 'Section 37', definition: 'The rule that gives an unpaid outgoing partner a choice between 6% interest and a share of profit.' },
  { term: 'Settlement', definition: 'The payment of the amount due to a partner, in money, in assets or over time.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M4',
    unitTitle: 'Partnership accounting',
    title: 'Retirement of a partner',
    summary:
      'How a partner may retire; the new ratio and the gaining ratio; goodwill in the books, outside them and hidden in a settlement; the amount due after reserves and revaluation; payment at once, in assets or through a loan account; the choice under section 37 of the Indian Partnership Act, 1932; and the capitals of the partners who go on.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
