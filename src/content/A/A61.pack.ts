/**
 * A61 AS 11, changes in foreign exchange rates: the topic pack. Monetary and other items, exchange differences,
 * the option for long-term items, forward contracts to cover a debt and to trade, foreign operations, Ind AS 21.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A61';

const concepts: Concept[] = [
  { id: 'c1', title: 'Monetary items and others', oneLiner: 'Money, and sums due in money, move with the rate. Things carried at cost do not.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Exchange differences on debts', oneLiner: 'Each year takes the change in rate that happened in it, in profit and loss.', links: ['c1', 'c3', 'c4'] },
  { id: 'c3', title: 'The option for long-term items', oneLiner: 'A company may keep these differences out of profit, in the asset or in a separate account.', links: ['c2'] },
  { id: 'c4', title: 'Forward contracts that cover a debt', oneLiner: 'Premium over time, exchange difference at once.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Forward contracts for trading', oneLiner: 'Ignore the premium, and measure at the forward rate for the time left.', links: ['c4'] },
  { id: 'c6', title: 'Foreign operations', oneLiner: 'Integral: as if the company’s own. Non-integral: closing rate, with differences in a reserve.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'AS 11 beside Ind AS 21', oneLiner: 'Functional currency in place of two kinds of operation; contracts and the option are elsewhere.', links: ['c6', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** Kedara Ltd imports goods on 1 February 2027, payable on 31 May 2027, and buys the dollars forward. */
export const IMPORT = { usd: 60_000, spot: 88, forward: 90, closing: 89.5, settled: 91, months: 4, before: 2 } as const;
export const goods = IMPORT.usd * IMPORT.spot;
export const debtLoss = [IMPORT.usd * (IMPORT.closing - IMPORT.spot), IMPORT.usd * (IMPORT.settled - IMPORT.closing)] as const;
export const premium = IMPORT.usd * (IMPORT.forward - IMPORT.spot);
export const premiumNow = (premium * IMPORT.before) / IMPORT.months;
const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'On 31 March the dollar has risen since Kedara Ltd bought its goods. Half of them are still in stock. Why is the stock not restated at the new rate?',
    hints: ['Will the stock bring in a fixed number of dollars?'],
    working: 'Stock is a thing, not a sum of money. Its cost was settled in rupees on the day of purchase.',
    explanation: 'Stock carried at cost is a non-monetary item, so it keeps the rate of the purchase date. Only the debt to the supplier moves.',
    choices: [
      'Because it is a non-monetary item carried at its cost',
      ['Because it will be sold within twelve months', 'Used the time to sale as the test.', 'A trade debt is also short-term, and it is restated. The test is whether the item is money.', 'key'],
      ['Because the goods have been paid for in advance', 'Assumed payment.', 'They are bought on credit. The treatment of stock does not depend on payment.'],
      ['Because a rise would increase profit, which is not prudent', 'Turned to prudence.', 'Gains on monetary items are taken. Stock is left alone because of what it is.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A company’s factory in Vietnam buys, sells and borrows in its own currency. Its net assets are worth ₹ 40,00,000 more this year only because of the rate. Where does this go?',
    hints: ['Will the company feel this in its own cash soon?'],
    working: 'The factory runs its own business, so it is a non-integral operation. The change hardly affects the present cash flows of the company.',
    explanation: 'The difference goes to the foreign currency translation reserve and stays there until the operation is disposed of.',
    choices: [
      ['To the statement of profit and loss of this year', 'Used the rule for an integral operation.', 'This factory stands on its own. Its differences are kept in a reserve.', 'key'],
      ['To the cost of the company’s investment', 'Raised the cost of the shares.', 'The investment keeps its cost in the company’s own books.'],
      'To the foreign currency translation reserve',
      ['Nowhere, as the factory has not been sold', 'Left the assets at old rates.', 'All its assets and liabilities are brought in at the closing rate each year.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two questions: which rate, and where does the difference go?**',
      'A purchase, sale or loan in foreign currency is first recorded at the rate on the **date of the transaction**. After that, sort what is left on the balance sheet date:',
      '- **Monetary items** are money, and sums to be received or paid in money: bank balances, debtors, creditors, loans. Restate them at the **closing rate**.',
      '- **Non-monetary items at cost**, such as machines and stock, keep the rate of the **purchase date**.',
      '- **Non-monetary items at a value**, such as stock at net realisable value, take the rate of the day that value was found.',
      '',
      'The difference on a monetary item goes to the **statement of profit and loss**, whether it is a gain or a loss, and whether or not the debt has been settled. If payment comes in the next year, each year takes the change that happened in it.',
      '',
      'If a sum in foreign currency cannot be brought home, the closing rate says little. Show what it is likely to bring.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: an import covered by a forward contract',
    md: [
      `On 1 February 2027 Kedara Ltd buys goods for US$ 60,000, payable on 31 May. The rate is ₹ 88. To be safe it agrees on the same day to buy the dollars on 31 May at ₹ 90. The rate is ₹ 89.50 on 31 March and ₹ 91 on 31 May.`,
      '',
      `The goods stand at 60,000 × ₹ 88 = **${r(goods)}** for good. The premium is 60,000 × (₹ 90 − ₹ 88) = **${r(premium)}** for four months, of which two fall in 2026-27.`,
      '',
      `What the debt loses, the contract gains. Over the two years only the premium remains. In all the company pays 60,000 × ₹ 90 = ${r(IMPORT.usd * IMPORT.forward)}, which is the cost of the goods and the premium.`,
    ].join('\n'),
    table: {
      caption: 'Effect on profit',
      head: ['Item', '2026-27 (₹)', '2027-28 (₹)'],
      rows: [
        ['Exchange loss on the debt', `−${n(debtLoss[0])}`, `−${n(debtLoss[1])}`],
        ['Exchange gain on the contract', n(debtLoss[0]), n(debtLoss[1])],
        ['Premium, by months', `−${n(premiumNow)}`, `−${n(premium - premiumNow)}`],
        ['Net charge', `−${n(premiumNow)}`, `−${n(premium - premiumNow)}`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Three special cases',
    steps: [
      { title: 'A contract held to trade', md: 'Now nothing is being covered. Ignore the premium. At the year-end compare the rate agreed with the **forward rate for the time still left**. A contract to buy US$ 40,000 at ₹ 90, when the same contract could now be made at ₹ 91.50, shows a gain of ₹ 60,000 at once. Next year begin from ₹ 91.50.' },
      { title: 'A long-term loan, and the option', md: 'An item with a term of **twelve months or more when it began** is long-term. The normal rule is profit and loss. Paragraph 46A gives companies another way, for accounting periods beginning on or after 1 April 2011. If the loan bought a **depreciable asset**, the difference is added to or taken off its cost and depreciated over the life that is left. In other cases it is collected in the **Foreign Currency Monetary Item Translation Difference Account** and written off over the balance period of the loan.' },
      { title: 'The price of the option', md: 'The option covers all such items and **cannot be withdrawn**. The company must disclose that it has taken it, and how much is still to be written off.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**Foreign operations: an arm, or a business of its own?**',
      'A branch or subsidiary abroad may be a mere arm of the company. It sells the company’s goods at the company’s prices and sends the money home. This is an **integral** operation. Or it may buy, sell, borrow and earn mainly in its own country. This is a **non-integral** operation.',
      '',
      '- **Integral:** translate each item as if the company had bought or owed it. Machines keep the rate of their purchase date, and depreciation follows them. Debtors and creditors take the closing rate. Differences go to **profit and loss**.',
      '- **Non-integral:** translate **all** assets and liabilities at the closing rate. Income and expenses take the rates of their dates, or a fair average. Differences go to the **foreign currency translation reserve**. When the operation is disposed of, its share of the reserve is taken to profit and loss.',
      '',
      'Take a non-integral operation with net assets of US$ 50,000 at the start, when the rate was ₹ 86. It earns US$ 10,000 at an average of ₹ 87, and the closing rate is ₹ 88. The reserve rises by 50,000 × ₹ 2 + 10,000 × ₹ 1 = ₹ 1,10,000.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'AS 11 and Ind AS 21',
      head: ['Point', 'AS 11', 'Ind AS 21'],
      rows: [
        ['Foreign operations', 'Integral or non-integral', 'Each entity has a functional currency: that of its main economic environment'],
        ['Translation differences of an operation', 'Direct to the translation reserve, for a non-integral one', 'Through other comprehensive income'],
        ['On disposal', 'Taken to profit and loss', 'The same'],
        ['Forward contracts', 'Rules in AS 11', 'Outside it: Ind AS 109, at fair value'],
        ['Long-term loans', 'Option under paragraph 46A', 'No such option. A company new to Ind AS may go on with it for loans it already had'],
        ['Monetary items', 'Closing rate, difference in profit and loss', 'The same'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why is an unrealised gain on a debtor taken, though profit on unsold stock is not?**',
      'The customer owes a fixed number of dollars. Dollars can be turned into rupees any day at a known rate, so the gain is as good as certain in amount. Unsold stock has no buyer yet.',
      '**Then why is a gain of a non-integral operation kept in a reserve?** Because the company does not hold those dollars. They are tied up in the factory, stock and debtors of a business abroad, and no one is about to bring them home. Only when the operation is sold does the change in the rate reach the company itself.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Monetary items under AS 11', 'Money held, and assets and liabilities to be received or paid in fixed or determinable sums of money.', 'Debtors, creditors, loans, bank balances in dollars.', 'Including stock because it will soon be sold.'),
  card('c1', 'Imported machine carried at cost: which rate?', 'The rate on the date of purchase, always. The closing rate is not used.', 'US$ 20,000 at ₹ 86 stays at ₹ 17,20,000.', 'Restating it as the dollar rises.'),
  card('c1', 'Imported stock at net realisable value: which rate?', 'The rate of the day on which that value was found. Compare it in rupees with cost at the purchase rate.', 'Cost ₹ 1,76,000, realisable ₹ 1,71,000: show ₹ 1,71,000.', 'Comparing the two in dollars.'),
  card('c2', 'First recording of a foreign currency purchase', 'At the rate on the date of the transaction. An average for a week or month will do if rates move little.', 'US$ 60,000 × ₹ 88 = ₹ 52,80,000.', 'Waiting for the rate on payment.'),
  card('c2', 'Exchange difference on a trade debt', 'To profit and loss, in the year in which the rate changed.', '₹ 90,000 in one year and ₹ 90,000 in the next.', 'Adding it to the cost of the goods.'),
  card('c2', 'Foreign balance that cannot be brought home', 'Show the amount in rupees that is likely to be realised.', 'A bank balance blocked by the law of another country.', 'Using the closing rate without a thought.'),
  card('c3', 'Long-term foreign currency monetary item', 'One with a term of twelve months or more on the date it arose.', 'A five-year loan is still long-term in its last six months.', 'Counting the months left.'),
  card('c3', 'Option of paragraph 46A: loan for a machine', 'Add the loss to the cost of the machine, or take the gain off. Depreciate over the life that is left.', 'Loss of ₹ 1,25,000 on a machine with 5 years: ₹ 25,000 a year more.', 'Spreading it over the term of the loan.'),
  card('c3', 'Option of paragraph 46A: other long-term loans', 'Collect in the Foreign Currency Monetary Item Translation Difference Account and write off over the balance period of the item.', 'Loss of ₹ 75,000, 5 years: write off ₹ 15,000 a year.', 'Leaving it there until repayment.'),
  card('c4', 'Premium on a forward contract that covers a debt', 'Forward rate less exchange rate at inception, times the amount. An expense over the life of the contract, for a buyer.', '60,000 × ₹ 2 = ₹ 1,20,000 over four months.', 'Using the rate on the day of payment.'),
  card('c4', 'Exchange difference on a contract that covers a debt', 'Amount × (closing or settlement rate less the rate at inception or at the last balance sheet date). At once to profit and loss.', '60,000 × ₹ 1.50 = ₹ 90,000.', 'Using the forward rate.'),
  card('c4', 'Contract to cover a debt is cancelled', 'The profit or loss is income or expense of that period.', 'A gain of ₹ 40,000 on cancelling goes to this year.', 'Spreading it over the time that was left.'),
  card('c5', 'Forward contract for trading at the year-end', 'Amount × (forward rate for the time left less the contracted rate, or the forward rate last used).', '40,000 × (₹ 91.50 − ₹ 90) = ₹ 60,000.', 'Using the exchange rate of the day.'),
  card('c6', 'Integral foreign operation', 'An arm of the company. Items are translated as if the company’s own, and differences go to profit and loss.', 'A sales office that sends its takings home.', 'Taking its machines to the closing rate.'),
  card('c6', 'Non-integral foreign operation', 'A business of its own. Assets and liabilities at the closing rate, differences to the translation reserve.', 'A factory that buys, sells and borrows locally.', 'Taking the differences to profit.'),
  card('c6', 'Disposal of a non-integral operation', 'Its translation reserve is taken to profit and loss with the gain or loss on disposal. On a part disposal, the same share of it.', '30% sold: ₹ 3,00,000 of ₹ 10,00,000.', 'Moving it to general reserve.'),
  card('c7', 'Functional currency under Ind AS 21', 'The currency of the main economic environment in which the entity works.', 'An Indian subsidiary may have the dollar, if it earns and spends mainly in dollars.', 'Taking the currency of the place of registration.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Kedara Ltd sold goods for US$ 10,000 when the rate was ₹ 87. The customer has not paid by 31 March, when the rate is ₹ 88.50. The accountant leaves the debtor at ₹ 8,70,000, as a gain is not certain until the money comes. Is this right?',
    hints: ['Is a debtor a monetary item?'],
    working: 'US$ 10,000 × ₹ 88.50 = ₹ 8,85,000. The gain of ₹ 15,000 is recognised.',
    explanation: 'Monetary items are restated at the closing rate, and gains and losses both go to profit and loss.',
    choices: [
      ['Yes, because prudence comes before every other rule', 'Used prudence to set the standard aside.', 'AS 11 asks for gains as well as losses on monetary items.', 'key'],
      'No, the debtor is ₹ 8,85,000 and the gain is recognised',
      ['No, the gain of ₹ 15,000 is carried as a liability', 'Deferred the gain.', 'It is recognised in the period in which the rate changed.'],
      ['Yes, but the gain has to be shown in a note', 'Took the gain as contingent.', 'The rate at the year-end is known, so nothing about it is contingent.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A company took a dollar loan for five years to buy a machine and has taken the option for long-term items. Nine months before the last repayment, it argues that the loan is now short-term, so the loss of this year should go to profit and loss. What is right?',
    hints: ['When is the term of the loan measured?'],
    working: 'The term is counted from the date on which the liability arose: five years. The option covers it to the end.',
    explanation: 'The loss is added to the cost of the machine as before. The loan was long-term when it began, and the option is irrevocable.',
    choices: [
      ['The company is right, as less than twelve months remain', 'Counted the months that are left.', 'What counts is the term on the date the loan arose.', 'key'],
      ['Half goes to profit and loss and half to the machine', 'Looked for a middle way.', 'The standard gives one treatment for the item.'],
      'The loss is added to the machine, as in earlier years',
      ['The loss goes to the translation difference account', 'Mixed up the two branches of the option.', 'That account is for loans that did not buy a depreciable asset.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'An importer covers a debt with a forward contract at ₹ 90. On the day of payment the rate is only ₹ 86. The manager says that the contract was a mistake, and that the extra ₹ 4 a dollar should be shown as a loss on speculation. What is the best reply?',
    hints: ['What did the company want when it made the contract?'],
    working: 'The contract fixed the rupees to be paid. The debt itself became cheaper as the dollar fell, and the contract lost by the same movement.',
    explanation: 'The contract covered a debt. Its exchange loss meets the gain on the debt, and only the premium remains as the cost of certainty.',
    choices: [
      ['The manager is right, as the contract cost more than the market', 'Judged the contract after the event.', 'It was made to fix the payment, and it did so.', 'key'],
      ['The loss should be added to the cost of the goods imported', 'Moved the loss to stock.', 'The goods keep the rate of the day of purchase.'],
      ['The loss should be carried forward to later imports', 'Deferred the loss.', 'The contract is over. Nothing remains to be covered.'],
      'It covered a debt: its loss meets a gain on that debt',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A contract to buy dollars is held for trading on 31 March. Which rate is compared with the rate in the contract?',
    hints: ['If the company wished to make the same contract today, which rate would it be given?'],
    working: 'The contract will run for some time yet. Its worth today depends on what a contract for that same time would cost.',
    explanation: 'The forward rate available on 31 March for the remaining maturity is used.',
    choices: [
      ['The exchange rate on 31 March', 'Used the rate for dollars delivered today.', 'These dollars will be delivered later. The rate for that later day counts.', 'key'],
      'The forward rate on 31 March for the time still left',
      ['The forward rate on 31 March for the full first term', 'Used a contract that is too long.', 'Only the remaining time is left to run.'],
      ['The average exchange rate since the contract was made', 'Used an average of the past.', 'Past rates do not show what the contract is worth today.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company that follows AS 11, and not Ind AS, has a non-integral operation. Its translation gain of the year is ₹ 8,00,000. The finance head wants to show it in other comprehensive income. What is right?',
    hints: ['Do the statements of a company under AS have such a section?'],
    working: 'Other comprehensive income is a part of the statements under Ind AS. Under AS 11 the amount goes direct to the reserve.',
    explanation: 'The gain is added to the foreign currency translation reserve in shareholders’ funds, and does not pass through the statement of profit and loss.',
    choices: [
      ['Show it in other comprehensive income, as proposed', 'Used Ind AS 21 for a company under AS.', 'A company under AS presents no other comprehensive income.', 'key'],
      ['Show it as other income in the statement of profit and loss', 'Treated the operation as integral.', 'For a non-integral operation the difference stays out of profit.'],
      ['Leave it out of the books until the operation is sold', 'Waited for the disposal.', 'It is recorded in the reserve each year. Only the transfer to profit waits.'],
      'Add it direct to the foreign currency translation reserve',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: which rate, and where the difference goes'),
  cardsLevel(T, 2, 'Cards: AS 11 point by point'),
  questionLevel(T, 3, 'recognition', 'Which rate for which item?', 10, 0.8, { templateIds: ['A61.which-rate', 'A61.true-differences', 'A61.match-terms', 'A61.tf-ind-as'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Debts and premiums step by step', 8, 0.7, { templateIds: ['A61.difference-at-the-year-end', 'A61.rupees-paid-and-loss-in-the-second-year', 'A61.loss-with-a-part-repaid', 'A61.premium-on-a-forward-contract'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Forward contracts', 10, 0.7, {
    templateIds: ['A61.true-hedging-contracts', 'A61.true-trading-contracts', 'A61.premium-charged-in-the-year', 'A61.trading-contract-settled-next-year', 'A61.effect-of-a-hedging-contract', 'A61.trading-contract-at-the-year-end'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 7, 'medium', 'Stock, long-term loans and operations abroad', 10, 0.7, {
    templateIds: ['A61.pick-by-rate', 'A61.imported-stock-at-the-year-end', 'A61.depreciation-with-the-option', 'A61.integral-or-not', 'A61.machine-of-a-foreign-operation'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Closing rate', definition: 'The exchange rate at the balance sheet date.' },
  { term: 'Monetary items', definition: 'Money held, and assets and liabilities to be received or paid in fixed or determinable amounts of money.' },
  { term: 'Exchange difference', definition: 'The change in rupees of the same number of units of foreign currency, because the rate has changed.' },
  { term: 'Forward contract', definition: 'An agreement to exchange two currencies on a future date at a rate fixed today.' },
  { term: 'Forward premium', definition: 'The excess of the forward rate over the exchange rate on the day the contract is made.' },
  { term: 'Marking to market', definition: 'Measuring a contract at the rate at which the same contract could be made today.' },
  { term: 'Integral foreign operation', definition: 'An operation abroad whose activities are a part of those of the reporting company.' },
  { term: 'Non-integral foreign operation', definition: 'An operation abroad that runs largely on its own, in its own currency.' },
  { term: 'Foreign currency translation reserve', definition: 'The part of shareholders’ funds that holds the translation differences of non-integral operations until disposal.' },
  { term: 'Long-term foreign currency monetary item', definition: 'A monetary item in foreign currency with a term of twelve months or more on the date it arose.' },
  { term: 'Functional currency', definition: 'Under Ind AS 21, the currency of the main economic environment in which an entity works.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M9',
    unitTitle: 'Accounting standards',
    title: 'AS 11: changes in foreign exchange rates',
    summary:
      'Which rate each item takes, exchange differences on debts within a year and across two, the option for long-term items under paragraph 46A, forward contracts that cover a debt and those held for trading, integral and non-integral foreign operations, and the comparison with Ind AS 21.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
