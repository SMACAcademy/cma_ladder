/**
 * A50 Accounts of a limited liability partnership: the topic pack. The LLP beside the firm, contributions and current accounts,
 * books and filing dates, audit and penalties, the two statements, and a partner who leaves. Law as in force in December 2026.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A50';

const concepts: Concept[] = [
  { id: 'c1', title: 'LLP and firm', oneLiner: 'A body corporate with its own debts; partners answer only up to their contribution.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Contributions and current accounts', oneLiner: 'The agreement rules; without one, equal shares, no pay and no interest.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Books, statements and dates', oneLiner: 'Double entry, eight years; Form 11 by 30 May, Form 8 by 30 October.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'Audit and penalties', oneLiner: '₹ 40 lakh of turnover, ₹ 25 lakh of contribution; ₹ 100 for each day of delay.', links: ['c3'] },
  { id: 'c5', title: 'The two statements', oneLiner: 'Income and expenditure of the year; partners’ funds, liabilities and assets at its end.', links: ['c2', 'c3'] },
  { id: 'c6', title: 'A partner leaves', oneLiner: 'Contribution made, and a share in accumulated profits less losses.', links: ['c1', 'c2'] },
];

// ---------------------------------------------------------------- the worked example

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Kiran and Leena share equally. All figures of the year 2025-26. */
export const E = { sales: 9_00_000, open: 60_000, close: 80_000, purchases: 4_50_000, salaries: 1_40_000, rent: 55_000, owed: 5000, loanInterest: 12_000, dep: 38_000, taxRate: 30, given: [3_00_000, 2_00_000], loan: 1_20_000, trade: 90_000, equipment: 3_80_000, debtors: 1_50_000 } as const;
export const INCOME = E.sales + E.close - E.open;
export const SPENT = E.purchases + E.salaries + E.rent + E.owed + E.loanInterest + E.dep;
export const PBT = INCOME - SPENT;
export const TAX = (PBT * E.taxRate) / 100;
export const FUNDS = sum(E.given) + PBT - TAX;
export const TOTAL = FUNDS + E.loan + E.trade + E.owed + TAX;
export const BANK = TOTAL - (E.equipment - E.dep) - E.close - E.debtors;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'An LLP cannot pay all its debts. Meera has paid the whole agreed contribution of ₹ 2,00,000 and has always acted honestly. What can the creditors ask from Meera?',
    hints: ['Who is the debtor?'],
    working: 'The debts are debts of the LLP. Meera owes it nothing more.',
    explanation: 'Nothing more. The contribution is lost if the assets are not enough, but private property is safe.',
    choices: [
      ['The whole of the unpaid debts', 'Used the rule for a firm.', 'There each partner is liable for all debts.', 'key'],
      ['Another contribution of ₹ 2,00,000', 'Let the contribution be paid twice.', 'Meera has paid it in full.'],
      ['A share of the debts in the profit ratio', 'Shared the debts among the partners.', 'They are debts of the LLP only.'],
      'Nothing beyond the paid contribution',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'An LLP has income of ₹ 8,00,000 and expenses of ₹ 6,00,000. The expenses do not contain interest of ₹ 40,000 on contributions and a remuneration of ₹ 60,000, which the agreement allows. Tax is 30% of what remains. What is the profit after tax?',
    hints: ['Both deductions come before the tax.'],
    working: '₹ 8,00,000 − ₹ 6,00,000 − ₹ 40,000 − ₹ 60,000 = ₹ 1,00,000. Tax ₹ 30,000. Profit ₹ 70,000.',
    explanation: '₹ 70,000 is left for the partners or for a reserve.',
    choices: [
      ['₹ 40,000', 'Took tax on ₹ 2,00,000.', 'Interest and remuneration come off before the tax here.', 'key'],
      '₹ 70,000',
      ['₹ 98,000', 'Left out the interest on contributions.', 'The agreement allows it as well.'],
      ['₹ 1,40,000', 'Left out both deductions.', 'The agreement allows them.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'A **limited liability partnership** (LLP) joins two ideas. The partners work together under an agreement, as in a firm. The business is a **body corporate**, as a company is. The Limited Liability Partnership Act, 2008 governs it. The Partnership Act of 1932 does not apply.',
      '',
      '- It has at least two partners. At least two of them are designated partners. These are individuals, and one is resident in India.',
      '- Its debts are its own. A partner can lose the contribution, but does not answer with private property.',
      '- A partner is liable for wrongful acts done personally. If partners act to defraud, their liability has no limit.',
      '',
      '**What the partners bring in is the contribution:** money, property or services. A contribution in kind is valued, and the value is shown in the accounts.',
      '',
      '**The agreement** decides on shares, interest and pay. Where it is silent, the First Schedule to the Act applies: equal shares and no remuneration. It says nothing of interest on contributions, so none is due.',
      '',
      'Contributions are usually kept fixed. Interest, remuneration, shares of profit and drawings go to **current accounts**.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'The yearly duties, for a year that ends on 31 March 2026',
    steps: [
      { title: 'All through the year', md: 'Books by double entry, on cash or accrual basis, at the registered office. They are preserved for eight years.' },
      { title: 'By 30 May 2026', md: 'Annual return in **Form 11**: within sixty days from the end of the year.' },
      { title: 'By 30 September 2026', md: 'The **Statement of Account and Solvency** is prepared: within six months.' },
      { title: 'By 30 October 2026', md: 'It is filed in **Form 8**, signed by the designated partners: within thirty days more.' },
      { title: 'First year', md: 'An LLP formed after 30 September may end its first year on the 31 March after the next one.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Audit.** Under the LLP Rules of 2009, as they stand in December 2026, no audit is needed within a turnover of **₹ 40 lakh** or a contribution of **₹ 25 lakh**.',
      '- Both amounts within the limits: no audit is needed. The partners then add a statement that they know their duties for the accounts.',
      '- Both above: an audit is compulsory.',
      '- One within and one above: by its words the rule seems to ask for no audit. Many advisers read it the other way and have the accounts audited, which is the safe course. The questions here do not ask this case.',
      '',
      'The auditor is a chartered accountant in practice, appointed for each year.',
      '',
      '**Penalties since 1 April 2022**',
      '- Statement or annual return filed late: ₹ 100 a day, at most ₹ 1,00,000 for the LLP and ₹ 50,000 for each designated partner. Small and start-up LLPs pay half of it.',
      '- The fee for late filing is due besides the penalty.',
      '- No proper books, no statement prepared or no compulsory audit: a fine of ₹ 25,000 to ₹ 5,00,000 for the LLP and ₹ 10,000 to ₹ 1,00,000 for each designated partner.',
      '',
      'Older books show such fines for late filing too. That was the law before the change.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the first statements of an LLP',
    md: [
      'Kiran and Leena trade as an LLP and share equally. For the year to 31 March 2026 the books show net sales ₹ 9,00,000, opening inventory ₹ 60,000, purchases ₹ 4,50,000, salaries ₹ 1,40,000, rent paid ₹ 55,000 and interest on the bank loan ₹ 12,000.',
      '',
      'Closing inventory is ₹ 80,000. Rent of ₹ 5,000 is owed. Depreciation on equipment of ₹ 3,80,000 is ₹ 38,000. Tax is 30%. Contributions are ₹ 3,00,000 and ₹ 2,00,000, the bank loan ₹ 1,20,000, trade payables ₹ 90,000 and trade receivables ₹ 1,50,000.',
      '',
      '**Income and expenditure**',
      `- Income: sales ₹ 9,00,000 and an increase in inventories of ₹ 20,000 = ${r(INCOME)}.`,
      `- Expenses: ₹ 4,50,000 + ₹ 1,40,000 + ₹ 60,000 + ₹ 12,000 + ₹ 38,000 = ${r(SPENT)}.`,
      `- Profit before tax ${r(PBT)}, tax ${r(TAX)}, profit after tax **${r(PBT - TAX)}**.`,
      '',
      'The purchases are shown in full, because the change in inventories stands on the income side of this form.',
    ].join('\n'),
    table: {
      caption: 'Statement of Assets and Liabilities on 31 March 2026 (₹)',
      head: ['Contribution and liabilities', '₹', 'Assets', '₹'],
      rows: [
        ['Contributions', '5,00,000', 'Equipment, less depreciation', '3,42,000'],
        ['Surplus of the year', '1,54,000', 'Inventories', '80,000'],
        ['Bank loan', '1,20,000', 'Trade receivables', '1,50,000'],
        ['Trade payables', '90,000', 'Bank', '3,63,000'],
        ['Rent owed', '5,000', '—', '—'],
        ['Provision for tax', '66,000', '—', '—'],
        ['**Total**', '**9,35,000**', '**Total**', '**9,35,000**'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Two forms of the statements**',
      '- **Form 8** of the Rules: Statement of Assets and Liabilities, and Statement of Income and Expenditure. This is what is filed.',
      '- **The Guidance Note on Financial Statements of LLPs** for the accounts themselves: a balance sheet with partners’ funds, non-current and current items, and a statement of profit and loss. It must be followed for years from 1 April 2025 by LLPs with a turnover above ₹ 5 crore, and for years from 1 April 2026 by all.',
      '',
      'In the second form interest on contributions is a finance cost. The partners’ remuneration is shown on a line of its own, before the tax.',
      '',
      '**A partner leaves.** Without a rule in the agreement a partner may leave after thirty days’ notice in writing. The LLP goes on. The former partner receives:',
      '- the contribution actually made, and',
      '- the share in the accumulated profits, after accumulated losses, on that day.',
      '',
      'Heirs of a partner who has died have the same right.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does an LLP have to file its accounts when a firm need not?**',
      'A creditor of a firm can turn to the partners and their private property. A creditor of an LLP has only the assets of the LLP. The limit on liability is a gift to the partners, and the price for it is openness: the creditor must be able to see what is there.',
      '',
      'That is also why the partners declare each year that the LLP can pay its debts, why the law asks for an audit once the amounts are large, and why the limit falls away in a case of fraud.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Limited liability partnership', 'A body corporate formed by two or more partners under the LLP Act of 2008. Its debts are its own.', 'A design office run by three architects as an LLP.', 'Applying the Partnership Act of 1932 to it.'),
  card('c1', 'For what is a partner of an LLP personally liable?', 'For wrongful acts done personally, and without limit in a case of fraud. Not for debts of the LLP as such.', 'Meera is not liable for a mistake of Arun.', 'Holding all partners liable for all debts.'),
  card('c1', 'Designated partners', 'At least two individuals who answer for the duties under the Act; one is resident in India.', 'They sign the Statement of Account and Solvency.', 'Thinking that every partner is one.'),
  card('c2', 'No agreement in an LLP: how are profits shared?', 'Equally, with no remuneration (First Schedule). Interest on contributions is due only if it is agreed.', '₹ 3,00,000 among three partners: ₹ 1,00,000 each.', 'Sharing in the ratio of the contributions.'),
  card('c2', 'Contribution in kind', 'Valued when it is made; the value is credited to the partner and shown in the accounts.', 'Machine bought for ₹ 2,00,000, value ₹ 1,60,000: credit ₹ 1,60,000.', 'Using the old cost.'),
  card('c2', 'Current account of a partner in an LLP', 'Interest, remuneration and share of profit on the credit side, drawings on the debit side.', '₹ 30,000 + ₹ 90,000 − ₹ 70,000 = ₹ 50,000.', 'Changing the contribution instead.'),
  card('c3', 'Books of an LLP', 'Double entry, cash or accrual basis, at the registered office, preserved for eight years.', 'Books of 2025-26 are still kept in 2033.', 'Thinking that single entry is enough for a small LLP.'),
  card('c3', 'Form 11 and Form 8: last days', 'Form 11, annual return: 30 May. Form 8, Statement of Account and Solvency: 30 October.', 'Year to 31 March 2026: 30 May 2026 and 30 October 2026.', 'Exchanging the two forms.'),
  card('c3', 'First financial year of an LLP', 'Ends on the next 31 March. Formed after 30 September, it may skip that one.', 'Formed on 10 November 2025: at the latest 31 March 2027.', 'Counting twelve months.'),
  card('c4', 'Audit limits of an LLP', 'Turnover ₹ 40 lakh, contribution ₹ 25 lakh (LLP Rules, December 2026).', '₹ 90 lakh and ₹ 60 lakh: audit.', 'Comparing the turnover with ₹ 25 lakh.'),
  card('c4', 'Penalty for a late Form 8 or Form 11', '₹ 100 a day; at most ₹ 1,00,000 for the LLP and ₹ 50,000 for each designated partner.', '100 days, two designated partners: ₹ 30,000 in all.', 'Forgetting the designated partners.'),
  card('c5', 'Partners’ funds', 'Contributions + current accounts + reserves and undivided profit.', '₹ 5,00,000 + ₹ 40,000 + ₹ 60,000 = ₹ 6,00,000.', 'Adding a loan from a partner.'),
  card('c5', 'Change in inventories in Form 8', 'An increase is added to income, and a decrease is deducted. Purchases are shown in full.', 'From ₹ 60,000 to ₹ 80,000: income + ₹ 20,000.', 'Using the inventories in the purchases as well.'),
  card('c6', 'What does a former partner of an LLP receive?', 'The contribution actually made, and the share in accumulated profits less accumulated losses.', '₹ 2,10,000 + 1/5 of ₹ 1,50,000 = ₹ 2,40,000.', 'Taking the agreed contribution.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'An LLP closes its year on 31 March 2026. On 15 June 2026 it has filed nothing. Which duty has it already missed?',
    hints: ['Which of the terms is shorter than three months?'],
    working: 'Form 11 is due within sixty days: 30 May 2026. The statement is due later.',
    explanation: 'The annual return in Form 11 was due on 30 May 2026.',
    choices: [
      ['Filing the statement in Form 8', 'Took the later of the two dates.', 'It is due by 30 October 2026.', 'key'],
      'Filing the annual return in Form 11',
      ['Preparing the statement of account', 'Shortened the six months.', 'There is time until 30 September 2026.'],
      ['None, as six months are allowed for all', 'Used one term for everything.', 'The annual return has its own term of sixty days.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Arun and Bhavna are partners of an LLP. The agreement says that profits are shared 3:2, and nothing more. Profit is ₹ 2,40,000. Arun claims 6% interest on a contribution of ₹ 5,00,000 first. How much is credited to Arun?',
    hints: ['What does the agreement cover, and what does the Schedule say on the rest?'],
    working: 'No interest, as nothing is agreed. ₹ 2,40,000 × 3/5 = ₹ 1,44,000.',
    explanation: '₹ 1,44,000. The agreement gives the ratio. On interest both the agreement and the Schedule are silent, so none is due.',
    choices: [
      ['₹ 1,56,000', 'Allowed the interest of ₹ 30,000 first.', 'Interest has to be agreed.', 'key'],
      ['₹ 1,20,000', 'Shared equally.', 'The agreement gives the ratio 3:2.'],
      ['₹ 1,74,000', 'Added the interest to the share.', 'Interest has to be agreed, and it would reduce the profit to be shared.'],
      '₹ 1,44,000',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'An LLP with two designated partners files Form 8 for 2024-25 on 9 January 2026. It is not small and not a start-up. By which amount can the LLP and the two together be penalised under section 34?',
    hints: ['Count the days after 30 October 2025.', 'Three persons are liable.'],
    working: 'October 1, November 30, December 31, January 9: 71 days. 71 × ₹ 100 × 3 = ₹ 21,300.',
    explanation: '₹ 21,300: ₹ 7,100 for the LLP and for each of the two designated partners.',
    choices: [
      ['₹ 7,100', 'Counted the LLP only.', 'Each designated partner is liable as well.', 'key'],
      ['₹ 30,300', 'Counted from 30 September.', 'From then on thirty more days are allowed for filing.'],
      '₹ 21,300',
      ['₹ 14,200', 'Counted one designated partner.', 'There are two, and the LLP.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'In the Statement of Income and Expenditure of an LLP opening inventory was ₹ 90,000 and closing inventory ₹ 70,000. The clerk added the change to income instead of deducting it. Profit before tax was shown as ₹ 2,10,000. What is the right figure?',
    hints: ['A wrong sign counts twice.'],
    working: 'Inventories fell by ₹ 20,000. Correction: 2 × ₹ 20,000. ₹ 2,10,000 − ₹ 40,000 = ₹ 1,70,000.',
    explanation: '₹ 1,70,000. The wrong addition is taken back, and then the decrease is deducted.',
    choices: [
      ['₹ 1,90,000', 'Only took back the addition.', 'The decrease still has to be deducted.', 'key'],
      ['₹ 2,50,000', 'Corrected in the wrong direction.', 'A decrease of inventories lowers the profit.'],
      ['₹ 1,40,000', 'Deducted the closing inventory.', 'Only the change is shown on the income side.'],
      '₹ 1,70,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Chitra leaves an LLP. Contribution agreed ₹ 3,00,000, made ₹ 2,50,000. The accumulated profits are ₹ 1,60,000 and the accumulated losses ₹ 40,000. The share of Chitra is 1/4, and the agreement has no rule on leaving. What is due?',
    hints: ['Contribution actually made, and a share of what is left after losses.'],
    working: '₹ 2,50,000 + (₹ 1,60,000 − ₹ 40,000) × 1/4 = ₹ 2,80,000.',
    explanation: '₹ 2,80,000 under section 24 of the LLP Act.',
    choices: [
      ['₹ 3,30,000', 'Took the agreed contribution.', '₹ 50,000 was never paid.', 'key'],
      ['₹ 2,90,000', 'Forgot the losses.', 'Accumulated losses are deducted first.'],
      '₹ 2,80,000',
      ['₹ 3,70,000', 'Gave all accumulated profits to Chitra.', 'The share is 1/4.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a partnership with limits'),
  cardsLevel(T, 2, 'Cards: rules, dates and limits'),
  questionLevel(T, 3, 'recognition', 'LLP or firm, and the right place', 10, 0.8, {
    templateIds: ['A50.firm-or-llp', 'A50.place-in-the-statements', 'A50.true-about-an-llp', 'A50.last-day-for-a-return', 'A50.tf-books-and-statements'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Contributions, shares and current accounts', 8, 0.7, {
    templateIds: ['A50.share-without-an-agreement', 'A50.contribution-still-to-be-paid', 'A50.current-account-at-the-end', 'A50.what-the-creditors-can-get'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Dates, audit and penalties', 10, 0.7, {
    templateIds: ['A50.audit-of-an-llp', 'A50.penalty-for-a-late-statement', 'A50.end-of-the-first-financial-year', 'A50.last-day-for-a-return'],
  }),
  questionLevel(T, 7, 'medium', 'Profit, partners’ funds and leaving', 10, 0.7, {
    templateIds: ['A50.profit-after-remuneration-and-tax', 'A50.partners-funds', 'A50.current-account-at-the-end', 'A50.a-partner-leaves-an-llp'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Limited liability partnership (LLP)', definition: 'A body corporate formed by two or more partners under the Act of 2008, whose liability is limited.' },
  { term: 'LLP agreement', definition: 'The written agreement of the partners on their rights and duties among themselves and towards the LLP.' },
  { term: 'Contribution', definition: 'What a partner brings into the LLP: money, property or services.' },
  { term: 'Designated partner', definition: 'A partner who answers for the duties that the Act lays on the LLP.' },
  { term: 'Statement of Account and Solvency', definition: 'The yearly accounts of an LLP with a declaration that it can pay its debts. Filed in Form 8.' },
  { term: 'Annual return of an LLP', definition: 'A yearly report on the partners and their contributions, filed in Form 11.' },
  { term: 'Partners’ funds', definition: 'Contributions, current accounts, reserves and undivided profit of an LLP.' },
  { term: 'Perpetual succession', definition: 'The body goes on although its members change.' },
  { term: 'Accumulated profits', definition: 'Profits of this and earlier years that have not been divided.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M4',
    unitTitle: 'Partnership accounting',
    title: 'Accounts of a limited liability partnership',
    summary:
      'The limited liability partnership under the Act of 2008: how it differs from a firm; contributions, shares and current accounts; books, Form 11 and Form 8 with their dates; audit limits and penalties as in force in December 2026; the Statement of Income and Expenditure and the Statement of Assets and Liabilities; and what a partner receives who leaves.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
