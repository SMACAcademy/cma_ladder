/** F28 Capital stack, collateral and covenants: the topic pack, a theory topic with short sums. One hotel is followed through a fall in value. */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F28';

const concepts: Concept[] = [
  { id: 'c1', title: 'The layers of the stack', oneLiner: 'Senior loan, mezzanine loan, preference capital, equity: paid in this order.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Risk, return and the cushion', oneLiner: 'Who is paid last bears the first loss, and asks for the highest return.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Senior and junior debt', oneLiner: 'Both are loans. The junior lender waits for the senior one, and charges more for it.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Collateral and charges', oneLiner: 'A fixed charge binds one asset. A floating charge settles on a changing group only when things go wrong.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Positive and negative covenants', oneLiner: 'Things the borrower must do, and things the borrower must not do.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Financial covenants', oneLiner: 'Ratios to keep, such as interest cover or debt to shareholders’ funds. Watch the room that is left.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Breach and cross default', oneLiner: 'A broken promise is a default, and a cross default clause carries it over to other loans.', links: ['c5', 'c6'] },
];

/** The hotel of the lesson, in crores of rupees. */
export const EX = { senior: 60, mezz: 20, equity: 20 } as const;
export const RATES = { senior: 9, mezz: 14, earned: 12 } as const;
/** What each layer gets back when the hotel is sold for `value`. */
export function paidOut(value: number): readonly [number, number, number] {
  const senior = Math.min(value, EX.senior);
  const mezz = Math.min(value - senior, EX.mezz);
  return [senior, mezz, value - senior - mezz];
}
const total = EX.senior + EX.mezz + EX.equity;
export const FIGURES = {
  total,
  equityReturn: ((total * RATES.earned - EX.senior * RATES.senior - EX.mezz * RATES.mezz) / EX.equity),
  after90: [90, 75, 50].map(paidOut),
} as const;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The hotel in the example is sold for ₹ 70 crore. How do the three providers of funds fare?',
    hints: ['Pay the senior lender in full first.'],
    working: 'Senior: ₹ 60 crore. Left: ₹ 10 crore for a mezzanine loan of ₹ 20 crore. Equity: nothing.',
    explanation: 'The senior lender gets all of ₹ 60 crore, the mezzanine lender ₹ 10 crore, and the shareholders nothing.',
    choices: [
      ['Each of them loses 30% of the money put in', 'Spread the loss evenly.', 'The stack is there to stop this. Equity loses first, then the mezzanine lender.', 'key'],
      ['Only equity loses, and both lenders are safe', 'Overlooked the size of the loss.', 'The loss of ₹ 30 crore is larger than the equity of ₹ 20 crore.'],
      'Equity loses all, and the mezzanine loan half',
      ['The senior loan loses half, and equity nothing', 'Turned the order round.', 'The senior lender is paid first.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A company has a bank loan of ₹ 40 crore and debentures of ₹ 25 crore. The debentures carry a cross default clause for defaults above ₹ 2 crore. The company misses a bank instalment of ₹ 3 crore. How much may fall due at once?',
    conventions: ['No days of grace are left, and the bank calls back its whole loan.'],
    hints: ['Is ₹ 3 crore above the limit in the clause?'],
    working: 'The bank loan: ₹ 40 crore. ₹ 3 crore is above ₹ 2 crore, so the debentures too: ₹ 25 crore. Total ₹ 65 crore.',
    explanation: '₹ 65 crore, although only ₹ 3 crore was missed. This is why a company with several loans watches every clause.',
    choices: [
      ['₹ 3 crore, the instalment that was missed', 'Counted the missed payment only.', 'After a default the lender may ask for the whole balance.', 'key'],
      ['₹ 40 crore, the loan on which it was missed', 'Overlooked the cross default clause.', 'The limit of ₹ 2 crore has been passed.'],
      ['₹ 28 crore, the debentures and the instalment', 'Left out the rest of the bank loan.', 'The bank calls back the whole loan.'],
      '₹ 65 crore, the bank loan and the debentures',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A queue at a cash desk**',
      'A business is paid for by several people: a bank, a fund, shareholders. If all goes well, all are paid. If not, **the order decides who loses**. This order is called the **capital stack**.',
      '- **Senior debt** is paid first. It mostly holds the security, and it has the lowest rate.',
      '- **Mezzanine debt**, a kind of junior debt, is paid next. It has a higher rate and often a right to shares.',
      '- **Preference capital** gets a fixed dividend and is paid after all loans.',
      '- **Ordinary equity** is paid last, and keeps whatever is left.',
      '',
      'Some drawings put senior debt at the foot of the stack, and others at the top. Do not learn the picture. Learn the order of payment.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a loss runs through the layers',
    md: [
      'A hotel cost ₹ 100 crore. A bank lent ₹ 60 crore, a fund ₹ 20 crore as a mezzanine loan, and the owners put in ₹ 20 crore. The table shows who gets what if the hotel has to be sold.',
      '',
      'The owners bear the first ₹ 20 crore of any loss, and the fund the next ₹ 20 crore. So the value can fall by **40%** before the bank loses a rupee.',
    ].join('\n'),
    table: {
      caption: 'Who is paid what (₹ crore)',
      head: ['Hotel sold for', 'Bank (60)', 'Fund (20)', 'Owners (20)'],
      rows: [
        ['100', '60', '20', '20'],
        ...[90, 75, 50].map((v, i) => [String(v), ...(FIGURES.after90[i] as readonly number[]).map((x) => (x === 0 ? 'Nil' : String(x)))]),
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The other side: return**',
      `The hotel brings in 12% a year on its cost, which is ₹ 12 crore. The bank gets 9% on ₹ 60 crore, ₹ 5.4 crore. The fund gets 14% on ₹ 20 crore, ₹ 2.8 crore. ₹ 3.8 crore is left for the owners. That is **${FIGURES.equityReturn}%** on ₹ 20 crore.`,
      'If the hotel brings in only 8%, the lenders still ask for ₹ 8.2 crore, and the owners get nothing. **The place in the queue sets both the risk and the return.**',
      '',
      '**Senior and junior debt**',
      'In a **subordination agreement** the junior lender agrees to wait until the senior lender has been paid. Both are lenders, and interest on both is an expense. In a winding-up in India the law sets an order of payment of its own as well. In a question, go by the order that is given.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Collateral: something to fall back on**',
      'Collateral is an asset that the lender may sell if the loan is not repaid. The lender keeps a **margin**: against a building worth ₹ 100 lakh it may lend ₹ 70 lakh.',
      '- **Fixed charge**: a right over a named asset, such as a plant. The company may not sell it freely.',
      '- **Floating charge**: a right over a changing group, such as stock and debtors. The company goes on trading. On a default the charge **crystallises**: it settles on what is there at that moment.',
      '- With two charges on one asset, the first one is paid before the second.',
      '- A company must register charges with the Registrar of Companies. A liquidator does not take an unregistered charge into account (position in December 2026).',
      '- A **personal guarantee** adds the private property of the owner.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Covenants: promises in a loan agreement',
      head: ['Kind', 'What it asks', 'Examples'],
      rows: [
        ['Positive', 'Do something', 'Send in audited accounts; insure the plant; pay taxes on time'],
        ['Negative', 'Do not do something', 'No sale of main assets; no charge to others; no merger without consent'],
        ['Financial', 'Keep a figure', 'Interest cover of 2 times; debt not above twice the shareholders’ funds'],
        ['Cross default', 'A default elsewhere counts here', 'This loan falls due if another loan above ₹ 5 crore is in default'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'What happens when a covenant is broken?',
    steps: [
      { title: 'Measure the room', md: 'Interest is ₹ 10 crore and the covenant asks for a cover of 2 times. So profit before interest and tax must be at least ₹ 20 crore. If it is now ₹ 26 crore, there is room for a fall of **₹ 6 crore**.' },
      { title: 'Breach', md: 'Profit falls to ₹ 18 crore. All interest has been paid, and yet the covenant is broken. The agreement often gives some **days of grace** to put things right.' },
      { title: 'Talks', md: 'The lender may give a **waiver**, often for a fee, a higher rate or more security. Most cases end here.' },
      { title: 'Default', md: 'If there is no agreement, the lender may call back the whole loan and turn to the security.' },
      { title: 'Cross default', md: 'Other loans with a cross default clause may now be called back too. So borrowers ask for a minimum amount and for days of grace in such clauses.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do lenders want covenants if they have security already?**',
      'Security helps only after the business has failed, and selling assets in a hurry brings little. A covenant works **earlier**. It rings a bell while the company can still be helped.',
      'It also stops the owners from shifting risk to the lender, for example by paying out the cash as a dividend or by pledging the best assets to somebody else. Borrowers accept this, because a safer lender asks for a lower rate.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'The usual order of the capital stack', 'Senior debt, mezzanine debt, preference capital, ordinary equity.', 'Bank, fund, preference holders, owners.', 'Putting preference capital before loans.'),
  card('c1', 'Mezzanine debt', 'A loan paid after the senior loan, at a higher rate, often with a right to shares.', 'A fund at 14% behind a bank at 9%.', 'Calling it equity.'),
  card('c2', 'Who bears the first loss?', 'The layer that is paid last: ordinary equity.', 'A hotel for ₹ 100 crore sold for ₹ 90 crore: the owners lose ₹ 10 crore.', 'Spreading the loss evenly.'),
  card('c2', 'Cushion of a senior loan', 'All layers paid after it, as a part of the whole.', '(20 + 20) ÷ 100 = 40%.', 'Counting equity only.'),
  card('c2', 'Why does equity earn the most in good years?', 'Lenders have fixed rates. What is left goes to equity.', '12 − 5.4 − 2.8 = ₹ 3.8 crore on ₹ 20 crore.', 'Forgetting that it may also get nothing.'),
  card('c3', 'Subordination agreement', 'The junior lender agrees to be paid only after the senior lender.', 'A fund signs it so that the bank will lend.', 'Taking it for a guarantee.'),
  card('c3', 'Senior and junior debt compared', 'Senior: first, secured, lower rate. Junior: later, often unsecured, higher rate. Both: interest is an expense.', '9% against 14%.', 'Treating junior interest as a dividend.'),
  card('c4', 'Collateral and margin', 'Collateral may be sold if the loan is not repaid. The margin is the part against which nothing is lent.', 'Building ₹ 100 lakh, margin 30%: loan ₹ 70 lakh.', 'Lending on the full value.'),
  card('c4', 'Fixed charge and floating charge', 'Fixed: one named asset, bound at once. Floating: a changing group, free to be used until the charge settles.', 'A plant against stock.', 'Thinking that stock under a floating charge may not be sold.'),
  card('c4', 'Crystallisation', 'A floating charge settles on the assets that are there at that moment, for example on a default.', 'The stock in the store on the day of the default.', 'Counting stock sold earlier.'),
  card('c4', 'Two charges on one asset', 'The first charge is paid in full before the second.', '₹ 100 lakh: ₹ 60 lakh to the first, ₹ 40 lakh for the second.', 'Sharing in proportion.'),
  card('c5', 'Positive covenant', 'A promise to do something.', 'Insure the plant, send in accounts.', 'Taking “positive” for “good for the borrower”.'),
  card('c5', 'Negative covenant', 'A promise not to do something.', 'No charge on assets to other lenders.', 'Mixing it up with a breach.'),
  card('c6', 'Room under an interest cover covenant', 'Profit before interest and tax − cover asked for × interest.', '26 − 2 × 10 = ₹ 6 crore.', 'Taking once the interest as the limit.'),
  card('c6', 'Highest dividend under a debt covenant', 'Shareholders’ funds − debt ÷ limit.', 'Funds ₹ 60 lakh, debt ₹ 100 lakh, limit 2: ₹ 10 lakh.', 'Working out new debt instead.'),
  card('c7', 'Cross default clause', 'A default on another loan counts as a default on this one.', 'One missed instalment, and three loans fall due.', 'Thinking that it binds lenders who do not have it.'),
  card('c7', 'Waiver and days of grace', 'Waiver: the lender lets a breach pass. Days of grace: time to put it right.', 'A waiver for a fee of 0.5%.', 'Thinking that one waiver binds all lenders.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'In the queue for payment, where does an investor with preference shares stand?',
    hints: ['Is this investor a lender or a member of the company?'],
    working: 'All lenders come before all members. Among the members, preference holders come first.',
    explanation: 'After all loans and before ordinary equity.',
    choices: [
      ['Before all loans and ordinary equity', 'Took “preference” as a place before everybody.', 'The preference is only over ordinary shareholders.', 'key'],
      ['After ordinary equity, at the very end', 'Turned the preference round.', 'Ordinary equity comes last.'],
      'After all loans, before ordinary equity',
      ['Side by side with the junior lenders', 'Took a member for a lender.', 'A junior lender still comes before any member.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A covenant says that debt may not be more than 1.5 times the shareholders’ funds. A company has debt of ₹ 90 crore and shareholders’ funds of ₹ 70 crore. How much more may it borrow?',
    conventions: ['The new loan is used to buy machines.'],
    hints: ['Do the shareholders’ funds change when a machine is bought with a loan?'],
    working: 'Highest debt: 1.5 × 70 = ₹ 105 crore. Room: 105 − 90 = ₹ 15 crore.',
    explanation: '₹ 15 crore. A loan for machines raises assets and debt, and leaves the shareholders’ funds as they are.',
    choices: [
      ['₹ 10 crore', 'Worked out the highest dividend.', '70 − 90 ÷ 1.5 is the room for a dividend, not for a loan.', 'key'],
      '₹ 15 crore',
      ['₹ 105 crore', 'Gave the highest debt in all.', '₹ 90 crore of it has been borrowed already.'],
      ['₹ 45 crore', 'Took half of the present debt.', 'The limit goes by the shareholders’ funds.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A bank has a floating charge on the stock of a shoe maker. On the day of the default there is stock of ₹ 18 lakh. A month earlier there was stock of ₹ 30 lakh, most of which has been sold in the usual way. On what does the charge settle?',
    hints: ['What does a floating charge do until something goes wrong?'],
    working: 'Until the default the company may sell. The charge then settles on what is there.',
    explanation: 'On the stock of ₹ 18 lakh. This is the weakness of a floating charge, and the reason why banks ask for stock statements.',
    choices: [
      ['On ₹ 30 lakh, the stock of a month ago', 'Fixed the charge too early.', 'It floats until the default.', 'key'],
      ['On the ₹ 12 lakh of stock that was sold', 'Followed the goods to the buyers.', 'Buyers in the usual way of trade get the goods free of the charge.'],
      ['On nothing, as the stock changes daily', 'Denied the use of the charge.', 'It is made for assets that change.'],
      'On ₹ 18 lakh, the stock on that day',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A project worth ₹ 200 crore has a senior loan of ₹ 100 crore, a mezzanine loan of ₹ 50 crore and equity of ₹ 50 crore. The owners replace the mezzanine loan with new equity. What happens to the cushion of the senior lender?',
    hints: ['What comes after the senior loan, before and after the change?'],
    working: 'Before: 50 + 50 = ₹ 100 crore. After: ₹ 100 crore of equity. The part is 50% in both cases.',
    explanation: 'The cushion is 50% as before, but there is less interest to pay each year, so a default is less likely.',
    choices: [
      ['It doubles, as there is now twice the equity', 'Counted equity only.', 'The mezzanine loan was a part of the cushion too.', 'key'],
      ['It vanishes, as the mezzanine loan is repaid', 'Overlooked the new equity.', 'New equity has taken the place of the loan.'],
      'It is as large as before, with less interest to pay',
      ['It is smaller, as equity bears no loss at all', 'Turned the order round.', 'Equity bears the first loss.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A loan agreement says: “The borrower shall not pay a dividend while an instalment is overdue.” What kind of covenant is this?',
    hints: ['Is the borrower told to act or to hold back?'],
    working: 'The clause forbids an act and names no ratio.',
    explanation: 'A negative covenant. It keeps cash in the company until the lender has been paid.',
    choices: [
      ['A positive covenant', 'Looked at the payment and not at the ban.', 'The borrower has to hold back from an act.', 'key'],
      ['A financial covenant', 'Took any clause on money for a financial one.', 'A financial covenant sets a level for a ratio or an amount.'],
      ['A cross default clause', 'Looked for a second loan that is not there.', 'The clause ties nothing to another loan.'],
      'A negative covenant',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: who is paid first?'),
  cardsLevel(T, 2, 'Cards: layers, charges and covenants'),
  questionLevel(T, 3, 'recognition', 'Layers and terms', 10, 0.8, {
    templateIds: ['F28.which-layer-of-the-stack', 'F28.true-statements-on-the-stack', 'F28.match-security-terms'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Promises and payments', 10, 0.7, {
    templateIds: ['F28.true-statements-on-covenants', 'F28.paid-to-the-mezzanine-lender'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 5, 'guided', 'Which clause, and how much room?', 8, 0.7, {
    templateIds: ['F28.which-clause-of-the-loan-agreement', 'F28.room-under-an-interest-cover-covenant', 'F28.fall-in-value-that-the-senior-lender-can-bear'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Lenders, charges and defaults', 10, 0.7, {
    templateIds: ['F28.three-statements-on-senior-and-junior-debt', 'F28.loan-against-a-second-charge', 'F28.tf-default-and-cross-default'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Losses and defaults that spread', 8, 0.7, {
    templateIds: ['F28.loss-of-the-mezzanine-lender', 'F28.debt-that-falls-due-by-cross-default', 'F28.what-does-the-clause-do'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Capital stack', definition: 'All providers of funds of a business or project, in the order in which they are paid.' },
  { term: 'Senior debt', definition: 'Debt that is paid first, mostly with security.' },
  { term: 'Junior debt', definition: 'Debt that is paid only after senior debt; also called subordinated debt.' },
  { term: 'Mezzanine finance', definition: 'Money between senior debt and equity, at a high rate and often with a right to shares.' },
  { term: 'Collateral', definition: 'An asset that a lender may sell if the loan is not repaid.' },
  { term: 'Fixed charge', definition: 'A right of a lender over a named asset.' },
  { term: 'Floating charge', definition: 'A right of a lender over a changing group of assets, which the company may use until it settles.' },
  { term: 'Crystallisation', definition: 'The settling of a floating charge on the assets that are there at that moment.' },
  { term: 'Covenant', definition: 'A promise in a loan agreement to do something, not to do something, or to keep a figure.' },
  { term: 'Interest cover', definition: 'Profit before interest and tax ÷ interest.' },
  { term: 'Waiver', definition: 'A lender’s decision not to use its rights after a breach.' },
  { term: 'Cross default', definition: 'A clause by which a default on one loan counts as a default on another.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M7',
    unitTitle: 'Financing decision of a firm',
    title: 'Capital stack, collateral and covenants',
    summary:
      'Who is paid first and who bears the first loss: senior, mezzanine and junior layers with losses run through them, fixed and floating charges, positive, negative and financial covenants, and how a cross default spreads from one loan to others.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
