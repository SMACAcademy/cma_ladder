/**
 * A47 Piecemeal distribution of cash: the topic pack. The order of payment, the surplus capital method, the maximum loss
 * method, and amounts that are held back for expenses and bills.
 */
import { capitalLayers, maximumLoss, paidByLayers } from '@/engine/accounting/dissolution';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A47';

const concepts: Concept[] = [
  { id: 'c1', title: 'Who is paid, and in what order', oneLiner: 'Expenses, secured and preferred debts, other outsiders, partners’ loans, and only then capital.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Surplus capital', oneLiner: 'Capital that goes beyond the profit share of a partner. It is found by comparing capitals for one unit.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Paying out by surplus capitals', oneLiner: 'First one partner, then two, then all in the profit ratio.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The maximum loss', oneLiner: 'Suppose nothing more comes in: what is lost then, and what is left for each partner?', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Later instalments and debit balances', oneLiner: 'Work the loss out again each time. A balance below nothing is shared by the others.', links: ['c4'] },
  { id: 'c6', title: 'Money held back, and assets taken over', oneLiner: 'Expenses, discounted bills and claims in dispute are provided for; assets taken count as payments.', links: ['c1', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

const n = (x: number) => (Math.abs(x) < 1e-9 ? '—' : `${x < 0 ? '−' : ''}${r(Math.abs(x)).replace('₹ ', '')}`);
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;
const plus = (a: readonly number[], b: readonly number[], s = 1) => a.map((x, i) => x + s * at(b, i));

/** Asha, Bala and Charu, 2:2:1. Three amounts for the capitals: 40,000, 45,000 and 65,000. */
export const E = { ratio: [2, 2, 1], capital: [1_20_000, 80_000, 25_000], cash: [40_000, 45_000, 65_000] } as const;
export const LAYERS = capitalLayers(E.capital, E.ratio);
export const PAID = E.cash.map((_, k) => {
  const upTo = (m: number) => paidByLayers(E.capital, E.ratio, E.cash.slice(0, m).reduce((s, x) => s + x, 0));
  return plus(upTo(k + 1), k === 0 ? [0, 0, 0] : upTo(k), -1);
});
const LEFT = PAID.reduce((bal, p) => plus(bal, p, -1), [...E.capital] as number[]);
export const FIRST = maximumLoss(E.capital, E.ratio, E.cash[0], E.capital);
export const BY_PROFIT = maximumLoss(E.capital, E.ratio, E.cash[0], E.ratio);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Two partners share profits 3:1. Their capitals are ₹ 90,000 and ₹ 50,000. All debts are paid. Which partner has a surplus capital, and how much is it?',
    hints: ['Capital for one unit of profit share: ₹ 90,000 ÷ 3 and ₹ 50,000 ÷ 1.'],
    working: 'One unit: ₹ 30,000 and ₹ 50,000. The base is ₹ 30,000. Second partner: ₹ 50,000 − ₹ 30,000 × 1 = ₹ 20,000.',
    explanation: 'The second partner, ₹ 20,000. For a quarter of the profits ₹ 30,000 would be enough.',
    choices: [
      ['The first partner, ₹ 40,000', 'Compared the plain capitals.', 'The first partner also has three times the share of losses.', 'key'],
      'The second partner, ₹ 20,000',
      ['The second partner, ₹ 50,000', 'Took the whole capital.', 'Only what goes beyond the base is surplus.'],
      ['Neither of them', 'Overlooked the profit shares.', 'The capitals stand 9:5, and the profit shares 3:1.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Three partners share profits equally and have capitals of ₹ 60,000, ₹ 50,000 and ₹ 40,000. All debts are paid, and ₹ 60,000 is ready. What does the first partner receive under the maximum loss method?',
    hints: ['What is lost if nothing more comes in?'],
    working: 'Maximum loss: ₹ 1,50,000 − ₹ 60,000 = ₹ 90,000, or ₹ 30,000 each. ₹ 60,000 − ₹ 30,000 = ₹ 30,000.',
    explanation: '₹ 30,000. The others receive ₹ 20,000 and ₹ 10,000.',
    choices: [
      ['₹ 20,000', 'Shared the cash equally.', 'The loss is shared equally here, and not the cash.', 'key'],
      ['₹ 24,000', 'Shared the cash in the ratio of the capitals.', 'A possible loss follows the profit shares.'],
      ['₹ 60,000', 'Paid the largest capital first.', 'The other two capitals stand above their share of the loss too.'],
      '₹ 30,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'In A46 all assets were sold at once. In real life this takes months, and nobody wants to wait. So the cash is paid out **step by step**, as it comes in.',
      '',
      'The difficulty: today nobody knows the final loss. A partner who is paid too much today may be unable to pay it back. So each payment has to be right even if **nothing more** is ever received.',
      '',
      '**The order of payment**',
      '- expenses of realisation, those still to come as well',
      '- a creditor with a charge: out of the asset that secures the debt; any balance ranks with the unsecured debts',
      '- debts that the law prefers, for example certain wages',
      '- unsecured outside creditors, at the same rate for each rupee of debt',
      '- loans of partners, in proportion to the loans',
      '- capitals, by one of the two methods below.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Money that is held back.** Set aside what the firm may still have to pay: expected expenses, bills that were discounted and are not yet due, and claims in dispute. When the danger has passed, the money is paid out with the next instalment.',
      '',
      '**A partner takes an asset** during the dissolution. The agreed value is added to the cash of that date. The partner then receives a share of the whole, less the asset.',
      '',
      '**Before you compare capitals**, enter everything else: reserves, old profits and losses, current accounts, and loans that a partner owes to the firm.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Method 1: surplus capital, also called highest relative capital',
    steps: [
      { title: 'Capital for one unit', md: 'Divide each capital by the number of the partner in the profit-sharing ratio.' },
      { title: 'Base', md: 'Take the lowest result. Multiply it by each number of the ratio. This gives the proportionate capitals.' },
      { title: 'Surplus', md: 'Capital less proportionate capital. The base partner has none.' },
      { title: 'Repeat', md: 'If two or more partners have a surplus, compare these surpluses again in the ratio of those partners. The result shows who is paid alone at first.' },
      { title: 'Pay', md: 'The absolute surplus first, then the surplus of the group, then all partners in the profit-sharing ratio.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: three amounts, first method',
    md: [
      'Asha, Bala and Charu share 2:2:1. All debts and loans are paid. Their capitals are ₹ 1,20,000, ₹ 80,000 and ₹ 25,000. For the capitals there is ₹ 40,000 in April, ₹ 45,000 in May and ₹ 65,000 in June, when the last asset is sold.',
      '',
      '**One unit:** ₹ 60,000, ₹ 40,000 and ₹ 25,000. Charu is the base.',
      '**Surplus:** Asha ₹ 1,20,000 − ₹ 50,000 = ₹ 70,000. Bala ₹ 80,000 − ₹ 50,000 = ₹ 30,000.',
      `**Again for Asha and Bala, 1:1:** the base is ₹ 30,000, so Asha has ${r(at(LAYERS[0] ?? [], 0))} more.`,
      '**Order:** Asha ₹ 40,000 alone; then Asha and Bala ₹ 30,000 each; then all three 2:2:1.',
      '',
      `**The loss** is what stays unpaid: ₹ 2,25,000 − ₹ 1,50,000 = ₹ 75,000. It stands 2:2:1, just as a loss should.`,
    ].join('\n'),
    table: {
      caption: 'Statement of distribution (₹)',
      head: ['Particulars', 'Asha', 'Bala', 'Charu'],
      rows: [
        ['Capitals', ...E.capital.map(n)],
        ['April: 40,000', ...at2(PAID, 0).map((x) => n(-x))],
        ['May: 45,000', ...at2(PAID, 1).map((x) => n(-x))],
        ['June: 65,000', ...at2(PAID, 2).map((x) => n(-x))],
        ['Unpaid: loss on realisation', ...LEFT.map(n)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Method 2: maximum loss.** For each instalment:',
      '- maximum loss = balances due to the partners − cash ready for them',
      '- divide this loss in the **profit-sharing ratio** and deduct it from the balances',
      '- what is left is paid. The payments add up to the cash.',
      '',
      '**If a balance falls below nothing**, that partner receives nothing now, and the others bear the missing amount as if the partner were insolvent. The question has to say in which ratio: that of the last agreed **capitals** (Garner v Murray) or that of **profits**. If one more balance falls below nothing, repeat the step.',
      '',
      `Take April from the example. Maximum loss: ₹ 2,25,000 − ₹ 40,000 = ${r(FIRST.loss)}, or ₹ 74,000, ₹ 74,000 and ₹ 37,000. The balances become ${n(at(FIRST.after, 0))}, ${n(at(FIRST.after, 1))} and ${n(at(FIRST.after, 2))}. Charu is short of ₹ 12,000.`,
      `- Shared by capitals, 3:2: Asha ${r(at(FIRST.payments, 0))} and Bala ${r(at(FIRST.payments, 1))}.`,
      `- Shared by profits, 2:2: Asha ${r(at(BY_PROFIT.payments, 0))} and Bala nothing. This is the same as the first method.`,
      '',
      'For the next instalment start again from the balances still due.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply pay each instalment in the profit ratio, or in the ratio of the capitals?**',
      'Partners share the **loss** in the profit ratio. They do not share the cash in it. Cash is only what is left of the capitals after the loss.',
      '',
      'Suppose the ₹ 40,000 of April had been shared 2:2:1. Asha would get ₹ 16,000 and Charu ₹ 8,000. If nothing more came in, Asha would lose ₹ 1,04,000 and Charu ₹ 17,000. But the loss of Charu has to be half of that of Asha, so Charu would have to pay in money.',
      '',
      'Both methods avoid this. After every payment the balances still due can be read as a loss: if all of it is lost, each partner has borne the right share, or no more could be asked of the partner. The methods look different, but they rest on the same thought. When shortages are shared in the profit ratio, they give the same payments every time.',
    ].join('\n'),
  },
];
function at2(xs: readonly number[][], i: number): number[] {
  return xs[i] ?? [];
}

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Piecemeal distribution', 'Paying out the cash of a dissolved firm step by step, as assets are sold.', 'Payments in April, May and June.', 'Waiting for the final loss before anyone is paid.'),
  card('c1', 'Order of payment when cash comes in step by step', 'Expenses, secured debts out of their asset, preferred debts, unsecured debts, partners’ loans, capitals.', '₹ 80,000 in hand, debts ₹ 60,000: ₹ 20,000 for the partners’ loans.', 'Paying capital while a partner’s loan is still open.'),
  card('c1', 'A secured creditor whose security brings too little', 'Receives the price of the security, and ranks with the unsecured creditors for the balance.', 'Debt ₹ 50,000, machine ₹ 40,000: ₹ 10,000 ranks as unsecured.', 'Paying the balance before the others.'),
  card('c2', 'Surplus capital', 'Capital − lowest capital for one unit × number of the partner in the profit ratio.', '₹ 1,20,000 − ₹ 25,000 × 2 = ₹ 70,000.', 'Deducting the smallest capital itself.'),
  card('c2', 'Base capital', 'The lowest capital for one unit of profit share. With it, no other partner shows a shortage.', '₹ 60,000, ₹ 40,000, ₹ 25,000: the base is ₹ 25,000.', 'Taking the smallest capital without dividing it.'),
  card('c2', 'Absolute surplus', 'What one partner has beyond all others after the surpluses have been compared again. It is paid first, to this partner alone.', 'Surpluses ₹ 70,000 and ₹ 30,000 with equal shares: ₹ 40,000.', 'Paying the first surplus of ₹ 70,000 at once.'),
  card('c3', 'Order of payment under the surplus capital method', 'One partner alone, then the group with surplus, then all partners in the profit ratio.', 'Asha; Asha and Bala; Asha, Bala and Charu.', 'Sharing the second step in the ratio of all three.'),
  card('c3', 'Check at the end of a piecemeal distribution', 'The unpaid balances are the loss. They have to stand in the profit ratio.', '₹ 30,000, ₹ 30,000 and ₹ 15,000 for 2:2:1.', 'Closing the books although the ratio does not hold.'),
  card('c4', 'Maximum loss', 'Balances due to the partners less the cash ready for them.', '₹ 2,25,000 − ₹ 40,000 = ₹ 1,85,000.', 'Including cash that is needed for creditors.'),
  card('c4', 'Payment under the maximum loss method', 'Balance due − share of the maximum loss in the profit ratio.', '₹ 60,000 − ₹ 30,000 = ₹ 30,000.', 'Dividing the loss in the ratio of capitals.'),
  card('c5', 'A balance below nothing under the maximum loss method', 'The partner gets nothing now. The others share the missing amount: by last agreed capitals or by profits, as stated.', '−₹ 12,000 shared 3:2: ₹ 7,200 and ₹ 4,800.', 'Asking this partner to pay in.'),
  card('c5', 'Second instalment under the maximum loss method', 'Start from the balances still due, and work out a new maximum loss.', 'Still due ₹ 1,85,000, cash ₹ 45,000: ₹ 1,40,000.', 'Starting from the first capitals again.'),
  card('c5', 'When do both methods give the same payments?', 'When balances below nothing are shared in the profit ratio, or do not occur.', 'April: Asha ₹ 40,000 either way.', 'Expecting the same with Garner v Murray in the first instalments.'),
  card('c6', 'Discounted bill in a dissolution', 'Hold the amount back until the customer has paid. Then pay it out.', 'Bill ₹ 12,000 due in June: free in June if met.', 'Paying it to the bank before anything is due.'),
  card('c6', 'A partner takes an asset in a piecemeal distribution', 'Add the value to the cash, share the total, and deduct the asset from the part of this partner.', 'Cash ₹ 45,000 and car ₹ 15,000: ₹ 60,000 is shared.', 'Sharing only the cash.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A dissolved firm receives ₹ 70,000 in the first month. It expects expenses of ₹ 4,000, owes ₹ 36,000 to suppliers, and owes ₹ 45,000 to a partner on a loan. How much is paid on the capitals?',
    hints: ['Take the claims one after the other.'],
    working: '₹ 70,000 − ₹ 4,000 − ₹ 36,000 = ₹ 30,000. This is less than the loan of ₹ 45,000.',
    explanation: 'Nothing. The ₹ 30,000 goes to the partner’s loan, and ₹ 15,000 of it is still open.',
    choices: [
      ['₹ 30,000', 'Left out the loan of the partner.', 'A loan comes before any capital.', 'key'],
      ['₹ 34,000', 'Left out the loan and the expenses.', 'Both come before capital.'],
      ['₹ 15,000', 'Took the open part of the loan.', 'This is what the lending partner still waits for.'],
      'Nothing',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Under the surplus capital method the first ₹ 20,000 goes to Asha alone, the next ₹ 30,000 to Asha and Bala in the ratio 3:2, and the rest to Asha, Bala and Charu in the ratio 3:2:1. The first cash for the capitals is ₹ 35,000. What does Bala receive?',
    hints: ['How much is left after the first step?'],
    working: '₹ 35,000 − ₹ 20,000 = ₹ 15,000 for the second step. Bala: ₹ 15,000 × 2/5 = ₹ 6,000.',
    explanation: '₹ 6,000. Asha receives ₹ 29,000, and Charu nothing yet.',
    choices: [
      ['₹ 12,000', 'Took the full second step.', 'Only ₹ 15,000 of the ₹ 30,000 is there.', 'key'],
      '₹ 6,000',
      ['₹ 11,667', 'Shared all the cash 3:2:1.', 'That is the last step only.'],
      ['₹ 14,000', 'Shared all the cash 3:2.', 'The first ₹ 20,000 belongs to Asha alone.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Asha, Bala and Charu share profits equally. After the maximum loss is deducted, their balances are ₹ 30,000, ₹ 8,000 and −₹ 10,000. A shortage is shared in the ratio of last agreed capitals, which are ₹ 80,000, ₹ 20,000 and ₹ 15,000. What is paid now?',
    hints: ['Charu is short of ₹ 10,000. Who shares it, and how?'],
    working: 'Asha and Bala bear ₹ 10,000 in the ratio 4:1, which is ₹ 8,000 and ₹ 2,000. ₹ 30,000 − ₹ 8,000 = ₹ 22,000; ₹ 8,000 − ₹ 2,000 = ₹ 6,000.',
    explanation: 'Asha ₹ 22,000 and Bala ₹ 6,000. Together ₹ 28,000, which is the cash of this date.',
    choices: [
      ['Asha ₹ 25,000 and Bala ₹ 3,000', 'Shared the shortage equally.', 'The question names the ratio of the capitals.', 'key'],
      ['Asha ₹ 30,000 and Bala ₹ 8,000', 'Left the shortage out.', 'The payments would be ₹ 10,000 more than the cash.'],
      'Asha ₹ 22,000 and Bala ₹ 6,000',
      ['Asha ₹ 20,000 and Bala ₹ 8,000', 'Charged Asha with all of it.', 'Bala has a capital too and bears a fifth.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Two partners share profits equally, and their capitals still due are equal. This month ₹ 50,000 of cash is ready, and one of them takes over a machine at ₹ 14,000. How is the cash divided?',
    hints: ['Add the machine to the cash first.'],
    working: '₹ 50,000 + ₹ 14,000 = ₹ 64,000, or ₹ 32,000 each. The partner with the machine: ₹ 32,000 − ₹ 14,000 = ₹ 18,000.',
    explanation: '₹ 18,000 to the partner with the machine and ₹ 32,000 to the other.',
    choices: [
      ['₹ 25,000 each', 'Left the machine out.', 'One partner would then have ₹ 14,000 more than the other.', 'key'],
      ['₹ 11,000 and ₹ 39,000', 'Shared the cash, and then moved the whole value.', 'The other partner is entitled to half of the value only.'],
      ['₹ 32,000 and ₹ 18,000, more to the one with the machine', 'Turned the result round.', 'The machine is already a part of the payment.'],
      '₹ 18,000 and ₹ 32,000, less to the one with the machine',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'Four partners share profits 4:3:2:1. Their capitals are ₹ 80,000, ₹ 75,000, ₹ 40,000 and ₹ 30,000, and all debts are paid. Who receives the first rupee, and up to what amount alone?',
    hints: ['Capital for one unit: ₹ 20,000, ₹ 25,000, ₹ 20,000 and ₹ 30,000.'],
    working: 'The fourth partner has ₹ 30,000 for one unit, the second ₹ 25,000. Difference ₹ 5,000 × 1 unit = ₹ 5,000.',
    explanation: 'The fourth partner receives ₹ 5,000 alone. Then the second and the fourth share 3:1, until all stand at ₹ 20,000 for one unit.',
    choices: [
      ['The first partner, ₹ 5,000', 'Took the largest capital.', 'For four units ₹ 80,000 is little.', 'key'],
      ['The second partner, ₹ 15,000', 'Overlooked the fourth partner.', '₹ 30,000 for one unit is more than ₹ 25,000.'],
      'The fourth partner, ₹ 5,000',
      ['The fourth partner, ₹ 10,000', 'Compared with the lowest partner at once.', 'The second partner joins when the fourth has come down to ₹ 25,000.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: paying out step by step'),
  cardsLevel(T, 2, 'Cards: order, surplus and maximum loss'),
  questionLevel(T, 3, 'recognition', 'Who is paid, and when', 10, 0.8, {
    templateIds: ['A47.rank-of-a-claim', 'A47.true-about-piecemeal-distribution', 'A47.who-is-paid-first', 'A47.tf-two-methods'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Surplus capital, step by step', 8, 0.7, {
    templateIds: ['A47.who-is-paid-first', 'A47.surplus-capital-of-a-partner', 'A47.received-in-the-whole-dissolution', 'A47.partners-loans-paid-in-part'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The maximum loss', 10, 0.7, {
    templateIds: ['A47.amount-of-the-maximum-loss', 'A47.payment-by-maximum-loss', 'A47.later-instalment-by-maximum-loss', 'A47.received-in-the-whole-dissolution'],
  }),
  questionLevel(T, 7, 'medium', 'Creditors, bills and provisions', 10, 0.7, {
    templateIds: ['A47.payment-to-unsecured-creditors', 'A47.last-payment-with-provisions-set-free', 'A47.what-to-do-with-the-cash', 'A47.cash-that-can-be-paid-out'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Piecemeal distribution', definition: 'Payment of the cash of a dissolved firm in steps, as the assets are sold.' },
  { term: 'Surplus capital', definition: 'The part of a capital that goes beyond what matches the partner’s share of profits.' },
  { term: 'Highest relative capital method', definition: 'Another name for the surplus capital method: the highest capital for one unit of profit share is paid first.' },
  { term: 'Base capital', definition: 'The lowest capital for one unit of profit share. The other capitals are measured against it.' },
  { term: 'Proportionate capital', definition: 'Base capital times the number of a partner in the profit-sharing ratio.' },
  { term: 'Absolute surplus', definition: 'The surplus of one partner over all others. It is repaid first and to this partner alone.' },
  { term: 'Maximum loss', definition: 'The loss that would arise if no more money came in: balances due to the partners less the cash now ready for them.' },
  { term: 'Statement of distribution', definition: 'The table that shows each amount received and who is paid out of it.' },
  { term: 'Preferential debt', definition: 'An unsecured debt that the law puts before other unsecured debts, for example certain wages.' },
  { term: 'Secured creditor', definition: 'A creditor who has a charge on an asset and is paid first out of its price.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M4',
    unitTitle: 'Partnership accounting',
    title: 'Piecemeal distribution of cash',
    summary:
      'Paying out the cash of a dissolved firm as it comes in: the order of payment with secured and preferential debts and partners’ loans; the surplus capital (highest relative capital) method; the maximum loss method with debit balances under Garner v Murray or in the profit ratio; and money held back for expenses, discounted bills and claims, with assets taken over by partners.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
