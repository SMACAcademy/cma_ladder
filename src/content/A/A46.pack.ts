/**
 * A46 Dissolution of a firm, and insolvency of partners: the topic pack. How a firm ends, the Realisation Account, items
 * settled with partners, the order of payment, Garner v Murray, and a firm whose partners are all insolvent.
 */
import { capitalBasis, realisationResult, settleInsolvency } from '@/engine/accounting/dissolution';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A46';

const concepts: Concept[] = [
  { id: 'c1', title: 'How a firm ends, and who is paid first', oneLiner: 'Agreement, event, notice or court; then outsiders, partners’ loans and capitals, in that order.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'The Realisation Account', oneLiner: 'One account collects book values, money received, debts paid and expenses. Its balance is the result.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Items settled with partners', oneLiner: 'Assets and debts that partners take over, and expenses borne for a fixed sum.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'One partner is insolvent', oneLiner: 'What cannot be recovered is borne by the solvent partners: by the deed, or by Garner v Murray.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Which capitals count', oneLiner: 'The last agreed capitals: fixed ones as they stand, fluctuating ones after reserves.', links: ['c4'] },
  { id: 'c6', title: 'All partners are insolvent', oneLiner: 'The creditors share what there is, and a Deficiency Account closes the books.', links: ['c1', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

const n = (x: number) => (x === 0 ? '—' : r(Math.abs(x)).replace('₹ ', ''));
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;

/** Asha, Bala and Charu, 2:2:1. Asha takes a machine at 30,000; Charu is insolvent, and the estate pays 500. */
export const E = { ratio: [2, 2, 1], capital: [1_20_000, 80_000, 10_000], assets: 2_55_000, provision: 5000, creditors: 60_000, paid: 57_000, got: 1_55_000, machine: 30_000, cost: 3000, estate: 500, bank: 20_000 } as const;
export const LOSS = -realisationResult({ assets: E.assets, provisions: E.provision, liabilities: E.creditors, received: E.got, takenOver: E.machine, paid: E.paid, expenses: E.cost });
export const SETTLED = settleInsolvency({ before: [E.capital[0] - E.machine, E.capital[1], E.capital[2]], loss: LOSS, ratio: E.ratio, insolvent: [2], estate: [0, 0, E.estate], basis: capitalBasis(E.capital, [2]), cashForLoss: true });

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A firm has debtors of ₹ 80,000 and a provision for doubtful debts of ₹ 6,000. It is dissolved, and the debtors bring ₹ 71,000. What do these items add to the loss on realisation?',
    hints: ['Debtors are debited at their full amount. Where does the provision go?'],
    working: 'Debit ₹ 80,000. Credit ₹ 6,000 + ₹ 71,000 = ₹ 77,000. Difference: ₹ 3,000.',
    explanation: '₹ 3,000, because ₹ 6,000 had already been charged as a loss in earlier years.',
    choices: [
      ['₹ 9,000', 'Left the provision out.', 'The provision is a credit balance and has to be moved too.', 'key'],
      ['₹ 15,000', 'Debited the provision.', 'It stands against the debtors and is credited.'],
      '₹ 3,000',
      ['Nothing', 'Took the provision for the real loss.', 'The debtors brought ₹ 3,000 less than ₹ 74,000.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Two solvent partners have last agreed capitals of ₹ 90,000 and ₹ 60,000 and share profits equally with a third, who is insolvent and leaves a deficiency of ₹ 10,000. Nothing was agreed, and Garner v Murray is followed. How is the deficiency borne?',
    hints: ['Capitals or profit shares?'],
    working: '₹ 90,000 : ₹ 60,000 = 3:2. ₹ 10,000 × 3/5 = ₹ 6,000 and ₹ 10,000 × 2/5 = ₹ 4,000.',
    explanation: '₹ 6,000 and ₹ 4,000: in the ratio of the last agreed capitals.',
    choices: [
      ['₹ 5,000 each', 'Used the profit-sharing ratio.', 'The rule keeps the deficiency apart from a loss of the business.', 'key'],
      '₹ 6,000 and ₹ 4,000',
      ['₹ 4,000 and ₹ 6,000', 'Exchanged the two partners.', 'The larger capital bears the larger part.'],
      ['The creditors bear it', 'Forgot the solvent partners.', 'Creditors lose only when no partner can pay.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**How a firm ends**',
      'Dissolution of the firm means that the partnership of **all** partners ends (Indian Partnership Act, 1932, section 39). It may come:',
      '- by agreement of the partners (section 40)',
      '- by law, when the business becomes unlawful, or when all partners, or all but one, are declared insolvent (section 41)',
      '- if nothing else is agreed, when the term is over, the undertaking is completed, or a partner dies or is declared insolvent (section 42)',
      '- by written notice of one partner in a partnership at will (section 43)',
      '- by the court, for example for misconduct, lasting incapacity or lasting losses (section 44).',
      '',
      '**Who is paid first?** Section 48 gives the order, if the partners have not agreed otherwise:',
      '- outside debts',
      '- advances of partners, as distinct from capital',
      '- capitals',
      '- what is left, in the profit-sharing ratio.',
      '',
      'Losses are met out of profits, then out of capital, and then by the partners in their profit-sharing ratio.',
      '',
      'If a partner paid a premium for a **fixed term** and the firm ends early, a fair part is returned (section 51). There is no return when a partner has died, when the partner’s own misconduct was the main cause, or when the partners agreed to end the firm and said nothing of the premium.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What goes into the Realisation Account, and what does not',
      head: ['Item', 'Where it goes'],
      rows: [
        ['Assets to be sold, goodwill too', 'Debit, at book value and before any provision'],
        ['Provisions against assets', 'Credit'],
        ['Outside debts', 'Credit at book value; the amount paid is debited'],
        ['Unrecorded assets and claims', 'Only the money received or paid'],
        ['Asset or debt taken over by a partner', 'Agreed value, against the capital of the partner'],
        ['Expenses', 'Debit; or the fixed sum allowed to a partner'],
        ['Cash and bank', 'Not at all, unless the business is sold with them'],
        ['Reserves, old profits and losses, expenses carried forward', 'Not at all: to the capitals, in the profit-sharing ratio'],
        ['Loan from a partner', 'Not at all: repaid from its own account'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Expenses for a fixed sum.** A partner may agree to bear all expenses for a fixed sum. Then the realisation is debited with that sum, and the partner is credited. The real expenses do not matter to the firm. If the firm has paid them for the partner, the capital of the partner is debited.',
      '',
      '**When a creditor takes an asset** in settlement, both are already in the Realisation Account, so nothing more is entered.',
      '',
      '**A partner who cannot pay.** After all entries a capital account may show a debit balance. A solvent partner pays it in. If the partner is insolvent, only a part comes from the private estate. The rest is a **deficiency**, and the solvent partners bear it.',
      '- If the deed says how, follow the deed.',
      '- Otherwise questions usually ask for the rule of the English case **Garner v Murray** (1904). The solvent partners bring in their own shares of the loss on realisation in cash. Then they bear the deficiency in the ratio of their **last agreed capitals**.',
      '- **Fixed** capitals count as they stand. **Fluctuating** capitals count after reserves, old profits and losses, but before the result of the realisation.',
      '- A solvent partner with a **debit balance** has no capital, and bears nothing of the deficiency.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Charu is insolvent',
    md: [
      'Asha, Bala and Charu share 2:2:1. Their capitals are fixed: ₹ 1,20,000, ₹ 80,000 and ₹ 10,000. The firm has creditors of ₹ 60,000, a bank balance of ₹ 20,000 and other assets of ₹ 2,55,000, with a provision of ₹ 5,000 against debtors.',
      '',
      'On dissolution Asha takes a machine at ₹ 30,000. The other assets bring ₹ 1,55,000. Creditors accept ₹ 57,000. Expenses are ₹ 3,000. Charu is insolvent, and ₹ 500 comes from the private estate.',
      '',
      `**Loss on realisation:** debits ₹ 2,55,000 + ₹ 57,000 + ₹ 3,000, credits ₹ 5,000 + ₹ 60,000 + ₹ 1,55,000 + ₹ 30,000. The difference is ${r(LOSS)}, shared 2:2:1.`,
      `**Deficiency of Charu:** ${r(at(SETTLED.lossShares, 2))} − ₹ 10,000 − ₹ 500 = ${r(at(SETTLED.deficiency, 2))}, borne in the ratio ₹ 1,20,000 : ₹ 80,000 = 3:2.`,
      '',
      `**Check with the bank:** ₹ 20,000 + ₹ 1,55,000 + ₹ 52,000 + ₹ 500 = ₹ 2,27,500 came in. ₹ 57,000 + ₹ 3,000 + ${r(at(SETTLED.final, 0))} + ${r(at(SETTLED.final, 1))} = ₹ 2,27,500 went out.`,
    ].join('\n'),
    table: {
      caption: 'Partners’ Capital Accounts, debits marked with a minus sign (₹)',
      head: ['Particulars', 'Asha', 'Bala', 'Charu'],
      rows: [
        ['Balance b/d', ...E.capital.map(n)],
        ['Realisation: machine taken over', `−${n(E.machine)}`, '—', '—'],
        ['Realisation: loss', ...SETTLED.lossShares.map((x) => `−${n(x)}`)],
        ['Bank: share of the loss brought in', ...SETTLED.broughtIn.map(n)],
        ['Bank: from the private estate', '—', '—', n(E.estate)],
        ['Deficiency of Charu', ...SETTLED.borne.slice(0, 2).map((x) => `−${n(x)}`), n(at(SETTLED.deficiency, 2))],
        ['Bank: paid out', ...SETTLED.final.map(n)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'When all partners are insolvent',
    steps: [
      { title: 'Leave the creditors where they are', md: 'They will not be paid in full, so their accounts are **not** moved to the Realisation Account.' },
      { title: 'Realise the assets', md: 'The loss is divided in the profit-sharing ratio as usual.' },
      { title: 'Private estates', md: 'Private debts are paid first out of private assets. Only what is left comes to the firm (section 49). A shortage in one estate is not set off against another.' },
      { title: 'Pay what there is', md: 'Expenses first. Secured and preferential debts have their own rights. The other creditors, lenders too, share the rest in proportion.' },
      { title: 'Deficiency Account', md: 'Move the unpaid part of the creditors and the balances of the capital accounts to it. Its two sides agree, and the books are closed.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why is a deficiency not simply one more loss?**',
      'A loss on realisation comes from the business: assets brought less than they stood for. All partners took this risk in their profit-sharing ratio, the insolvent one too.',
      '',
      'A deficiency is different. It is the private debt of one partner who cannot pay. The judge in Garner v Murray asked who stands to lose by it, and answered: those who have capital left in the firm, in proportion to it. So a partner with a small capital and a large share of profits loses little by the rule.',
      '',
      'Many people find this unfair, and partners are free to agree on something else. That is why a question names the rule to be used, and why you should look for it first.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Dissolution of a firm', 'The partnership between all partners ends, the business is wound up, and the books are closed.', 'Three partners stop trading and sell everything.', 'Using it for the retirement of one partner while the others go on.'),
  card('c1', 'When does the law itself dissolve a firm? (section 41, Partnership Act)', 'When its business becomes unlawful, or when all partners, or all but one, are declared insolvent.', 'Two of three partners are declared insolvent: the firm ends, whatever the deed says.', 'Letting the last solvent partner carry on the firm alone.'),
  card('c1', 'Order of payment on dissolution (section 48, Partnership Act)', 'Outside debts, advances of partners, capitals, and the rest in the profit-sharing ratio.', 'A partner’s loan of ₹ 40,000 is repaid before any capital.', 'Paying loan and capital of partners side by side.'),
  card('c1', 'Return of premium (section 51, Partnership Act)', 'If a firm for a fixed term ends early, a part of the premium is returned, usually for the time that is left.', '₹ 90,000 for 60 months, ended after 36: ₹ 90,000 × 24/60 = ₹ 36,000.', 'Claiming it after a death or after one’s own misconduct.'),
  card('c2', 'Realisation Account', 'Debit: book values of assets, creditors paid, expenses. Credit: provisions, outside debts, money received, values taken over.', 'Dr ₹ 3,15,000, Cr ₹ 2,50,000: loss ₹ 65,000.', 'Moving the bank balance or the reserve to it.'),
  card('c2', 'Provision for doubtful debts on dissolution', 'Move debtors at the full amount to the debit side, and the provision to the credit side, of the Realisation Account.', 'Debtors ₹ 70,000, provision ₹ 5,000.', 'Forgetting the provision, which overstates the loss.'),
  card('c2', 'Unrecorded asset or unrecorded claim on dissolution', 'No book value is moved. Credit the Realisation Account with the money received, or debit it with the money paid.', 'An old machine sold for ₹ 4,000 lowers the loss by ₹ 4,000.', 'Leaving it out because it is not in the books.'),
  card('c3', 'A partner takes over an asset on dissolution', 'Debit the partner’s capital, credit Realisation, with the agreed value.', 'Machine at ₹ 30,000: the claim of the partner falls by ₹ 30,000.', 'Using the book value.'),
  card('c3', 'A partner pays a debt of the firm on dissolution', 'Debit Realisation, credit the partner’s capital, with the agreed amount.', 'A loan of ₹ 20,000 taken over at ₹ 20,000.', 'Debiting the partner.'),
  card('c3', 'Expenses of realisation borne by a partner for a fixed sum', 'Debit Realisation and credit the partner with the fixed sum. If the firm paid the expenses, debit the partner with them.', 'Sum ₹ 9,000, expenses ₹ 6,500 paid by the firm: net credit ₹ 2,500.', 'Debiting Realisation with the real expenses.'),
  card('c4', 'Deficiency of an insolvent partner', 'The debit balance of the capital account that neither the partner nor the private estate can pay.', '₹ 3,000 owed, ₹ 500 received: deficiency ₹ 2,500.', 'Forgetting the partner’s share of the loss on realisation.'),
  card('c4', 'Garner v Murray in two steps', 'The solvent partners bring in their shares of the loss in cash, and bear the deficiency in the ratio of the last agreed capitals.', '₹ 2,500 in the ratio 3:2: ₹ 1,500 and ₹ 1,000.', 'Bringing in cash for the deficiency.'),
  card('c5', 'Last agreed capital: fixed and fluctuating', 'Fixed: the capital in the last balance sheet. Fluctuating: that capital after reserves and old profits or losses, before the result of the realisation.', '₹ 1,00,000 with a share of ₹ 20,000 in the reserve counts as ₹ 1,20,000 if capitals fluctuate.', 'Deducting the loss on realisation first.'),
  card('c5', 'A solvent partner with a debit balance, under Garner v Murray', 'Bears nothing of the deficiency, but pays that balance and a share of the loss.', 'Capitals ₹ 70,000 Cr, ₹ 30,000 Cr, ₹ 10,000 Dr: ratio 7:3 for the first two.', 'Counting the debit balance as a capital.'),
  card('c6', 'All partners insolvent: the creditors', 'They stay out of the Realisation Account and share the available money in proportion to their claims.', '₹ 1,20,000 for debts of ₹ 2,00,000: 60 paise in the rupee.', 'Paying the trade creditors before other unsecured lenders.'),
  card('c6', 'Deficiency Account', 'It takes over what creditors were not paid and what the partners’ capital accounts still show, and so closes the books.', 'Unpaid creditors ₹ 80,000 on one side, capital balances on the other.', 'Charging the unpaid debts to realisation.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A dissolved firm has ₹ 1,00,000 in the bank and nothing else. It owes ₹ 70,000 to suppliers and ₹ 50,000 to a partner who lent money. The capitals are ₹ 60,000 in all. What does the lending partner receive for the loan now?',
    hints: ['Outside debts come first. What is left?'],
    working: '₹ 1,00,000 − ₹ 70,000 = ₹ 30,000 is left. The loan comes next.',
    explanation: '₹ 30,000. Nothing is left for the capitals, and the partners settle the rest among themselves.',
    choices: [
      ['₹ 50,000', 'Ranked the partner with the outside creditors.', 'The suppliers are paid in full before any partner.', 'key'],
      ['₹ 41,667', 'Paid suppliers and partner in proportion.', 'They do not have equal rank.'],
      '₹ 30,000',
      ['Nothing', 'Ranked the loan with the capitals.', 'A loan comes before the capitals, and money is left after the suppliers.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The balance sheet of a dissolved firm shows “Investments ₹ 50,000” among the assets and an Investment Fluctuation Fund of ₹ 4,000 among the liabilities. The investments are sold for ₹ 47,000. What is the effect on the Realisation Account if the fund is treated as a provision against the investments?',
    hints: ['A fund made against an asset follows this asset.'],
    working: 'Debit ₹ 50,000. Credit ₹ 4,000 + ₹ 47,000 = ₹ 51,000. Gain: ₹ 1,000.',
    explanation: 'A gain of ₹ 1,000. The fund had been set aside for just this kind of fall in value.',
    choices: [
      ['A loss of ₹ 3,000', 'Left the fund out.', 'As a provision against the investments it is credited too.', 'key'],
      'A gain of ₹ 1,000',
      ['A loss of ₹ 7,000', 'Debited the fund.', 'The fund has a credit balance.'],
      ['A gain of ₹ 4,000', 'Took the whole fund as a gain.', 'The sale brought ₹ 3,000 less than the book value.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Deepa winds up the firm for a fixed sum of ₹ 10,000 and bears the expenses. The expenses are ₹ 12,000: Deepa paid ₹ 5,000, and the firm paid ₹ 7,000. What is the net effect on the capital of Deepa?',
    hints: ['The sum is credited. Which part of the expenses did the firm pay for Deepa?'],
    working: 'Credit ₹ 10,000. Debit ₹ 7,000. The ₹ 5,000 that Deepa paid needs no entry.',
    explanation: 'A net credit of ₹ 3,000. With the ₹ 5,000 of private money Deepa loses ₹ 2,000 by the bargain.',
    choices: [
      ['A net debit of ₹ 2,000', 'Debited all the expenses.', 'Deepa has already paid ₹ 5,000. The firm can charge only what it paid.', 'key'],
      ['A net credit of ₹ 10,000', 'Forgot what the firm paid.', '₹ 7,000 of the cost of Deepa came out of the bank of the firm.'],
      ['A net credit of ₹ 15,000', 'Refunded the private payment as well.', 'The fixed sum already covers all expenses.'],
      'A net credit of ₹ 3,000',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Three solvent partners and Hema share profits. Under Garner v Murray the deficiency of Hema is ₹ 24,000. The last agreed fixed capitals of the others are ₹ 80,000 (credit), ₹ 40,000 (credit) and ₹ 40,000 (debit). How is the deficiency borne?',
    hints: ['Which of the three has capital in the firm?'],
    working: 'Only ₹ 80,000 and ₹ 40,000 are capitals: 2:1. ₹ 24,000 × 2/3 = ₹ 16,000 and ₹ 24,000 × 1/3 = ₹ 8,000.',
    explanation: '₹ 16,000, ₹ 8,000 and nothing.',
    choices: [
      ['₹ 12,000, ₹ 6,000 and ₹ 6,000', 'Counted the debit balance as capital.', 'A partner with a debit balance owes the firm. There is no capital to bear the deficiency.', 'key'],
      ['₹ 8,000 each', 'Divided it equally.', 'The capitals decide, and they are not equal.'],
      '₹ 16,000, ₹ 8,000 and nothing',
      ['₹ 24,000, nothing and nothing', 'Set the two equal amounts off.', 'The credit of one partner is not reduced by the debit of another.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'All partners of a firm are insolvent. After expenses the firm has ₹ 90,000, and the private estates add ₹ 10,000. It owes ₹ 1,50,000 to trade creditors and ₹ 1,00,000 to an unsecured lender. Which amount is transferred to the Deficiency Account from the trade creditors?',
    hints: ['What is paid for each rupee of debt?'],
    working: '₹ 1,00,000 for ₹ 2,50,000 is 40 paise in the rupee. Trade creditors receive ₹ 60,000 and lose ₹ 90,000.',
    explanation: '₹ 90,000 is transferred. The lender loses ₹ 60,000 in the same way.',
    choices: [
      ['₹ 50,000', 'Paid the trade creditors first.', 'The unsecured lender has equal rank.', 'key'],
      ['₹ 60,000', 'Took the amount that is paid.', 'The unpaid part goes to the Deficiency Account.'],
      '₹ 90,000',
      ['₹ 1,50,000', 'Took the loss of all creditors.', 'It contains the ₹ 60,000 that the lender loses.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: closing a firm'),
  cardsLevel(T, 2, 'Cards: realisation and insolvency'),
  questionLevel(T, 3, 'recognition', 'Know the rules and the places', 10, 0.8, {
    templateIds: ['A46.how-the-firm-ends', 'A46.true-about-dissolution', 'A46.where-is-it-entered-on-dissolution', 'A46.tf-insolvent-partners'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'The Realisation Account, step by step', 8, 0.7, {
    templateIds: ['A46.result-of-realisation', 'A46.cash-received-for-the-assets', 'A46.expenses-borne-for-a-fixed-sum', 'A46.final-payment-to-a-partner'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Partners, assets and debts', 10, 0.7, {
    templateIds: ['A46.entries-with-partners', 'A46.expenses-borne-for-a-fixed-sum', 'A46.final-payment-to-a-partner', 'A46.cash-left-for-the-capitals'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'An insolvent partner', 10, 0.7, {
    templateIds: ['A46.share-of-the-deficiency', 'A46.fixed-or-fluctuating-capitals', 'A46.deficiency-shared-by-agreement', 'A46.creditors-paid-in-part'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Dissolution of a firm', definition: 'The end of the partnership between all the partners, followed by the winding up of the business.' },
  { term: 'Realisation Account', definition: 'The account that collects book values, money received and debts paid when a firm is closed, and shows the profit or loss.' },
  { term: 'Unrecorded asset', definition: 'Something of value that does not stand in the books, often because it was written off.' },
  { term: 'Deficiency', definition: 'The part of an insolvent partner’s debit balance that cannot be recovered.' },
  { term: 'Garner v Murray', definition: 'An English case of 1904: solvent partners bear a deficiency in the ratio of their last agreed capitals, if nothing else is agreed.' },
  { term: 'Last agreed capital', definition: 'The capital that counts for this rule: fixed capital as it stands, or fluctuating capital before the result of the realisation.' },
  { term: 'Private estate', definition: 'What a partner owns outside the firm. It pays private debts first.' },
  { term: 'Deficiency Account', definition: 'The account that closes the books when all partners are insolvent and the creditors are not paid in full.' },
  { term: 'Partnership at will', definition: 'A partnership with no agreed term, which any partner may end by written notice.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M4',
    unitTitle: 'Partnership accounting',
    title: 'Dissolution of a firm, and insolvency of partners',
    summary:
      'How a firm ends; the order of payment under section 48; the Realisation Account with provisions, unrecorded items, and assets and debts taken over by partners; expenses for a fixed sum; return of premium; the insolvency of one partner under Garner v Murray or the deed, with fixed and fluctuating capitals; and the insolvency of all partners.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
