/**
 * R17 Currency futures, options and swaps: the topic pack. Features of the contracts, side and number of futures, the last
 * basis, a limit bought with a premium, four ways side by side, and the flows and the gain of a currency swap.
 */
import { contractsFor, evenWith, rateWithOption, swapSaving, withFutures } from '@/engine/markets/currencyHedge';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { swapRound } from './R17.drawing';

const T = 'R17';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Features of currency futures', oneLiner: 'Fixed lots and dates, a margin, and a settlement every evening.', links: ['c2'] },
  { id: 'c2', title: 'Side and number of contracts', oneLiner: 'Who has to pay a currency buys, who gets it sells, in whole lots.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Result of a hedge with futures', oneLiner: 'First futures price less last basis. Only the basis is open.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Call or put, used or not', oneLiner: 'A payer needs a right to buy, a receiver a right to sell.', links: ['c5'] },
  { id: 'c5', title: 'Premium, interest and the true limit', oneLiner: 'Limit = exercise price and premium, with interest until the last day.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Four ways side by side', oneLiner: 'Work out the rupees of each way at several later rates.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'Currency swap: what flows, and when', oneLiner: 'Capital at the start, interest each year, capital back at the first rate.', links: ['c8'] },
  { id: 'c8', title: 'Sharing a gain; two kinds of swaps', oneLiner: 'Borrow where the relative advantage lies, then exchange the debts.', links: ['c7'] },
];

// ---------------------------------------------------------------- the worked examples

export const BILL = 2_00_000;
export const LATER = [100, 105, 110] as const;
export const FORWARD = 104.9;
const CALL = { strike: 105, premium: 1.5, ratePct: 8, t: 0.25 };
/** Rupees for the bill at each later rate: no cover, forward contract, futures bought at 105 and closed 0.20 above spot, call. */
export const WAYS = LATER.map((s) => ({ none: BILL * s, forward: BILL * FORWARD, futures: withFutures('pay', BILL, BILL, s, 105, s + 0.2), call: BILL * rateWithOption('pay', CALL, s) }));
export const EVEN = { forward: evenWith('pay', CALL, FORWARD), limit: rateWithOption('pay', CALL, 110) };
export const LOTS = contractsFor(86_400, 1000);
export const EXPORT = withFutures('receive', 86_400, LOTS * 1000, 91.5, 93.2, 91.7);
export const SAVING = swapSaving({ home: 9, foreign: 6.5 }, { home: 11, foreign: 6 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'An importer must pay dollars in three months. Forward they cost ₹ 92.50. A call at ₹ 92.50 costs ₹ 1.00, with interest ₹ 1.02 on the day of payment. At which later spot rate is the call the best of three ways: no cover, forward contract, call?',
    conventions: ['Rates and premium are in rupees for one US dollar. There are no other charges.'],
    hints: ['Try a low rate and a high rate.'],
    working: 'At ₹ 89: no cover 89.00, call 90.02, forward 92.50. At ₹ 96: forward 92.50, call 93.52, no cover 96.00.',
    explanation: 'At no rate. If the dollar falls, no cover is better by the premium. If it rises, the forward contract is better by the premium. The call is the middle way, and this is its use: it limits regret in both directions.',
    choices: [
      ['At each rate below ₹ 91.48', 'Compared with the forward contract only.', 'There the call beats the forward contract, but no cover is better still.', 'key'],
      ['At each rate above ₹ 93.52', 'Compared with no cover only.', 'There the call beats no cover, but the forward contract is better still.'],
      'At no rate',
      ['At just ₹ 92.50', 'Took the exercise price for the best point.', 'Here the call is the worst way: its premium is lost, and all three pay ₹ 92.50 for the dollar.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'By a currency swap, a firm hands US $ 10,00,000 to a bank and gets ₹ 9,00,00,000. It gets 6% a year on the dollars and pays 9% on the rupees. After three years a dollar costs ₹ 100. What does the firm hand over on the last day, with interest for the last year?',
    conventions: ['Interest is paid at the end of each year. Capital goes back at the rate of the start.'],
    hints: ['In which currency does the firm pay?'],
    working: 'Capital: ₹ 9,00,00,000. Interest: 9% of it = ₹ 81,00,000. Together ₹ 9,81,00,000.',
    explanation: '₹ 9,81,00,000. In return it gets US $ 10,60,000. The rate of ₹ 100 plays no part.',
    choices: [
      ['₹ 10,81,00,000', 'Changed the capital at the last spot rate.', 'It goes back at ₹ 90, the rate of the start.', 'key'],
      ['₹ 9,54,00,000', 'Used the rate on dollars.', 'The firm pays 9% on the rupees that it has got.'],
      ['₹ 9,27,00,000', 'Set 9% off against 6%.', 'Interest in two currencies is paid in full by each side.'],
      '₹ 9,81,00,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three contracts for three needs**',
      'A forward contract with a bank fixes a rate for one sum and one day. Three other contracts can do more, or do it in another way.',
      '',
      '**A currency future** is a forward deal in standard form, made on an exchange. Lots, dates and the smallest step of the price, the **tick**, are given. The clearing house stands between the parties. Both leave a **margin**, and each evening gains and losses are paid. So there is little risk that the other side fails. In return, the sum seldom fits to the last dollar, and cash may be needed on the way.',
      '',
      '**A currency option** gives a right without a duty. The buyer pays a **premium** for it on the first day.',
      '- A **call** is the right to buy the currency. It gives an importer a highest cost.',
      '- A **put** is the right to sell it. It gives an exporter a lowest receipt.',
      '',
      '**A currency swap** exchanges two debts in two currencies for several years, capital and interest. It fits loans and not single bills.',
      '',
      '**Who may use them?** In India, contracts on the rupee are there for cover. A user needs an open sum in foreign money behind them. The Reserve Bank sets the size of a position up to which no proof is asked for, and it has changed this limit more than once. Look up the figure of the day.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one bill, four ways',
    md: [
      'A maker of paper owes **€ 2,00,000** in three months. All rates are rupees for one euro.',
      '- **Forward contract:** ₹ 104.90.',
      '- **Futures:** bought at ₹ 105.00. On the day of payment they are closed ₹ 0.20 above the spot rate of that day.',
      '- **Call:** exercise price ₹ 105, premium ₹ 1.50. Interest is 8% a year.',
      '',
      '**Forward:** 2,00,000 × 104.90 = ₹ 2,09,80,000, whatever happens.',
      '**Futures:** first price less last basis = 105.00 − 0.20 = ₹ 104.80, or ₹ 2,09,60,000. The **basis** is the futures price less the spot rate. It was a guess on the first day. This is the only risk that is left.',
      '**Call:** the premium grows to 1.50 × 1.02 = ₹ 1.53. At ₹ 100 the call lapses: 100 + 1.53 = 101.53. At ₹ 105 and above, the cost stays at 105 + 1.53 = **₹ 106.53**.',
      '',
      '**What does the table say?**',
      '- No way is the best one at each rate. Without cover, the gap between good and bad is ₹ 20,00,000.',
      '- The call beats the forward contract if the euro falls below 104.90 − 1.53 = **₹ 103.37**. It beats no cover if the euro rises above **₹ 106.53**.',
      '- A firm that could not bear ₹ 2,20,00,000 should not stay open. If the bill is certain, forward contract and futures are cheapest in the bad case. The call costs ₹ 3,26,000 more than the forward contract there, and keeps the chance of a cheap euro.',
    ].join('\n'),
    table: {
      caption: 'Rupees for the bill at three later spot rates',
      head: ['Spot later', 'No cover', 'Forward', 'Futures', 'Call'],
      rows: [
        ['₹ 100', '2,00,00,000', '2,09,80,000', '2,09,60,000', '2,03,06,000'],
        ['₹ 105', '2,10,00,000', '2,09,80,000', '2,09,60,000', '2,13,06,000'],
        ['₹ 110', '2,20,00,000', '2,09,80,000', '2,09,60,000', '2,13,06,000'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'A hedge with futures in five steps',
    steps: [
      { title: 'Find the danger', md: 'An exporter will get US $ 86,400 and fears a cheaper dollar. So the futures must gain when the dollar falls: **sell**. Who has to pay dollars **buys**.' },
      { title: 'Count the lots', md: 'With US $ 1,000 to a contract, 86,400 ÷ 1,000 = 86.4. The closest whole number is **86**. US $ 400 stay open.' },
      { title: 'Choose the month', md: 'Take a contract that ends soon **after** the day of payment. One that ends earlier leaves the last weeks open.' },
      { title: 'Close the futures', md: 'Sold at ₹ 93.20, bought back at ₹ 91.70: a gain of 86,000 × 1.50 = **₹ 1,29,000**. It has come in day by day.' },
      { title: 'Deal the dollars with the bank', md: 'Spot is ₹ 91.50: 86,400 × 91.50 = ₹ 79,05,600. With the futures, **₹ 80,34,600**, or about ₹ 92.99 for a dollar. Rule: 93.20 − 0.20 = ₹ 93.00 for the covered part.' },
    ],
  },
  { type: 'diagram', svg: swapRound, alt: 'Yearly payments of a currency swap through a bank. Kaveri Silks pays 9% on rupees to its lender, gets 9% on rupees from the bank and pays it 5.5% on dollars. Lakewood Tools pays 6% on dollars to its lender, gets 6% on dollars from the bank and pays it 10% on rupees.' },
  {
    type: 'example',
    title: 'Worked example: a currency swap through a bank',
    md: [
      'Kaveri Silks needs US $ 10,00,000 for three years, and Lakewood Tools needs rupees of the same worth. One dollar costs ₹ 90. The table shows what each would pay.',
      '',
      '**1. Is there a gain?** Without a swap: 6.5% + 11% = 17.5%. If each borrows where it is relatively better: 9% + 6% = 15%. The gain is **2.5%** a year.',
      '**2. Share it.** The bank keeps 0.5%, and each firm saves 1%. Kaveri Silks ends at **5.5% on dollars**, Lakewood Tools at **10% on rupees**.',
      '**3. Start.** Kaveri Silks borrows ₹ 9,00,00,000 and Lakewood Tools US $ 10,00,000. By way of the bank, they exchange the two sums.',
      '**4. Each year.** Kaveri Silks gets ₹ 81,00,000 for its lender and pays US $ 55,000. Lakewood Tools gets US $ 60,000 for its lender and pays ₹ 90,00,000.',
      '**5. End.** The sums go back as they came, at ₹ 90, even if a dollar then costs ₹ 105.',
      '**6. The bank** gets ₹ 9,00,000 more than it pays, but pays US $ 5,000 more than it gets. At ₹ 90, ₹ 4,50,000 are left, or 0.5%. If the dollar rises, less is left. The bank bears this risk, and the risk that one firm fails.',
      '',
      '**How is an interest rate swap different?** It has one currency. Its capital never moves, and only the difference of the interest is paid. Here, capital and both payments of interest really flow.',
    ].join('\n'),
    table: {
      caption: 'Fixed rates offered to the two firms',
      head: ['Borrower', 'Rupees', 'US dollars', 'Needs'],
      rows: [
        ['Kaveri Silks', '9%', '6.5%', 'US dollars'],
        ['Lakewood Tools', '11%', '6%', 'Rupees'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the loss on a hedge not show that the hedge was a mistake?**',
      'Because the hedge is one half of a pair. A firm that owes euros has an open position from the day of the order. If the euro falls, the bill becomes cheaper and the bought futures lose. If it rises, both turn round. The sum of the two halves is what the firm wanted to fix.',
      'So the right question is not “Did the futures gain?” but “Did the total come out where we planned?”. A small gap remains because the last basis, the size of the lots and the dates do not fit fully.',
      'It also shows when the pair breaks. If the order is cancelled, one half falls away, and the futures are suddenly a bet. Then a right is worth its premium.',
      'And it shows what a hedge needs in practice: cash. The futures lose today, but the cheaper bill helps only in three months. A treasurer who has not planned for this may have to close a good hedge at the worst moment.',
      'How to choose between these ways and a loan in the money market is treated in “Transaction exposure: choosing the hedge”.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Currency future', 'An agreement on an exchange to buy or sell a fixed lot of a currency at a set price for a later date.', 'One contract over US $ 1,000.', 'Expecting any sum and any date, as with a bank.'),
  card('c1', 'Tick', 'The smallest step of a futures price. Its worth is step × size of the contract.', '₹ 0.0025 × 1,000 = ₹ 2.50.', 'Taking the step itself for the gain.'),
  card('c1', 'Daily settlement of currency futures', 'Each evening, gains and losses are paid by way of the margin account.', 'Price up by ₹ 0.40 on US $ 50,000: ₹ 20,000 to the buyer.', 'Waiting for the last day to find the cash.'),
  card('c2', 'Which side of the futures?', 'Pay a currency later: buy. Receive a currency later: sell.', 'An exporter with dollars to come sells.', 'Selling because “hedging means selling”.'),
  card('c2', 'Number of currency futures', 'Sum ÷ size of one contract, rounded to the closest whole number.', '86,400 ÷ 1,000: 86 contracts.', 'Rounding up in any case.'),
  card('c2', 'Month of the futures contract', 'Take one that ends soon after the day of payment.', 'Payment on 10 June: the contract that ends in late June.', 'Taking one that ends before the payment.'),
  card('c3', 'Rate that a futures hedge gives', 'First futures price − last basis, with basis = futures − spot.', '105.00 − 0.20 = 104.80.', 'Promising the first futures price itself.'),
  card('c3', 'Basis risk of a currency hedge', 'On the first day, nobody knows the gap between spot and futures on the day of payment.', 'Closed before the contract ends: gap of ₹ 0.20.', 'Thinking that futures fix the rate fully.'),
  card('c3', 'Rupees after a hedge with futures', 'Whole sum × last spot rate, with the result of the futures added or taken off.', '86,400 × 91.50 + 86,000 × 1.50 = ₹ 80,34,600.', 'Leaving out the part without cover.'),
  card('c4', 'Option for an importer', 'A call: the right to buy the foreign currency.', 'Call on euros at ₹ 105.', 'Buying a put because the firm “puts out” money.'),
  card('c4', 'Option for an exporter', 'A put: the right to sell the foreign currency.', 'Put on dollars at ₹ 91.', 'Buying a call.'),
  card('c4', 'When is a currency option used?', 'Only if its price beats the spot rate of the day. The premium plays no part any more.', 'Put at ₹ 91, spot ₹ 93: let it lapse.', 'Using it because it has been paid for.'),
  card('c5', 'Highest cost with a call', 'Exercise price + premium with interest until the day of payment.', '105 + 1.50 × 1.02 = ₹ 106.53.', 'Leaving out premium or interest.'),
  card('c5', 'Lowest receipt with a put', 'Exercise price − premium with interest.', '91 − 1.00 × 1.02 = ₹ 89.98.', 'Adding the premium.'),
  card('c5', 'Even point of option and forward contract', 'For a payer: forward rate − premium with interest. For a receiver: forward rate + premium with interest.', '104.90 − 1.53 = ₹ 103.37.', 'Starting from the exercise price.'),
  card('c6', 'Forward, option or no cover in hindsight', 'The option is never the best and never the worst if the rate has moved far.', 'Euro at ₹ 100: no cover, call, forward.', 'Blaming the choice for what nobody could know.'),
  card('c6', 'Sum that may not come', 'Use an option. A bound contract would be an open position if the sum fails.', 'An offer for a bridge abroad.', 'Selling futures for the whole offer.'),
  card('c7', 'Flows of a currency swap', 'Start: exchange of capital. Each year: interest in both currencies. End: capital back at the first rate.', 'US $ 10,00,000 against ₹ 9,00,00,000, both ways.', 'Changing the capital back at the last spot rate.'),
  card('c7', 'Worth of a running currency swap', 'Worth of the leg that comes in − worth of the leg that goes out, each discounted at its own rate and changed at today’s spot rate.', 'It gains for the receiver of dollars when the dollar rises.', 'Discounting both legs at one rate.'),
  card('c8', 'Gain to share in a currency swap', 'Sum of the two rates without a swap − sum of the two rates with it.', '17.5% − 15% = 2.5%.', 'Adding the gaps although one firm is cheaper in both.'),
  card('c8', 'Currency swap against interest rate swap', 'Two currencies, capital flows, both payments of interest in full. The other: one currency, no capital, only the difference.', 'A loan in yen turned into a debt in rupees.', 'Setting off interest in two currencies.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A firm will receive £ 63,000 in May. A futures contract is for £ 5,000. How does it cover the sum as closely as it can?',
    conventions: ['Only whole contracts can be dealt. The futures price moves just like the spot rate.'],
    hints: ['63,000 ÷ 5,000 = 12.6.'],
    working: '13 contracts cover £ 65,000, a gap of £ 2,000. 12 contracts cover £ 60,000, a gap of £ 3,000. The firm fears a cheaper pound: sell.',
    explanation: 'It sells 13 contracts. A small part is then covered too much, but the gap is the smallest one.',
    choices: [
      'Sell 13 contracts',
      ['Buy 13 contracts', 'Chose the wrong side.', 'Bought futures lose when the pound falls, just as the receipt does.', 'key'],
      ['Sell 12 contracts', 'Rounded down in any case.', 'A gap of £ 3,000 is wider than one of £ 2,000.'],
      ['Buy 12 contracts', 'Chose the wrong side and rounded down.', 'Look at the danger first, then at the closest number.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'An exporter sold dollar futures at ₹ 94.00 and closed them at ₹ 95.50. The dollars were sold at the spot rate of ₹ 95.30. The futures covered the whole sum. What did one dollar bring?',
    conventions: ['Prices are in rupees for one US dollar. There are no other charges.'],
    hints: ['Gain or loss on the futures?'],
    working: 'Futures: 94.00 − 95.50 = −1.50. 95.30 − 1.50 = 93.80. Check: 94.00 − (95.50 − 95.30) = 93.80.',
    explanation: '₹ 93.80. The dollar has risen, so the sold futures lose. The exporter had given up this rise in return for a fixed rate.',
    choices: [
      ['₹ 96.80', 'Took the loss for a gain.', 'Sold futures lose when the price rises.', 'key'],
      ['₹ 94.00', 'Took the first futures price.', 'The last basis of ₹ 0.20 has to be taken off.'],
      '₹ 93.80',
      ['₹ 94.20', 'Used the basis with the wrong sign.', 'Spot lies below the futures price, so ₹ 0.20 are taken off.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'An exporter will receive US $ 1,00,000 in six months and buys a put at ₹ 92 for a premium of ₹ 1.50. Interest is 10% a year. What is the least that the firm keeps?',
    conventions: ['The premium is paid today and carries simple interest until the day of payment. A month is a twelfth of a year. Prices are in rupees for one US dollar.'],
    hints: ['What if the dollar falls very low?'],
    working: 'Premium with interest: 1.50 × 1.05 = 1.575. 92 − 1.575 = 90.425. 1,00,000 × 90.425 = 90,42,500.',
    explanation: '₹ 90,42,500. If the dollar stays above ₹ 92, the put lapses, and the firm keeps more.',
    choices: [
      ['₹ 92,00,000', 'Left out the premium.', 'It has been paid in each case.', 'key'],
      ['₹ 90,50,000', 'Left out interest on the premium.', 'The premium is paid six months before the dollars come in.'],
      ['₹ 93,57,500', 'Added the premium.', 'It is a cost, so it lowers what is kept.'],
      '₹ 90,42,500',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'P can borrow rupees at 8.5% and euros at 4.5%. Q can borrow rupees at 10.5% and euros at 5.5%. P needs euros, Q needs rupees. All rates are fixed. Which statement is right?',
    conventions: ['A per cent on rupees and a per cent on euros are counted alike. There is no bank between them.'],
    hints: ['By how much is P cheaper in each currency?'],
    working: 'P is cheaper by 2% in rupees and by 1% in euros. Without a swap: 4.5% + 10.5% = 15%. With a swap: 8.5% + 5.5% = 14%.',
    explanation: 'P borrows rupees, Q borrows euros, and they exchange the debts. Together they save 1% a year, although P is cheaper in both currencies.',
    choices: [
      ['P is cheaper in both currencies, so no gain is possible', 'Looked at absolute cost.', 'It is enough that the two gaps differ.', 'key'],
      'P borrows rupees and Q euros, and together they save 1%',
      ['P borrows euros and Q rupees, and together they save 1%', 'Gave each what it needs at once.', 'This is the way without a swap and costs 15%.'],
      ['P borrows rupees and Q euros, and together they save 3%', 'Added the two gaps.', 'Both are in favour of P, so the difference counts.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'A firm owes dollars in three months and has bought futures. In the first month the dollar falls sharply. The futures lose ₹ 12,00,000, and the firm has no cash left for the margin. What is the real problem?',
    conventions: ['The bill is certain, and the futures cover it fully.'],
    hints: ['When does the cheaper bill help, and when does the loss have to be paid?'],
    working: 'Loss on the futures: to be paid now. Gain on the bill: only in two months.',
    explanation: 'The hedge works, but its two halves are paid at different times. The firm should have set aside cash or a credit line. A forward contract with a bank would have been paid for on the last day only.',
    choices: [
      ['The hedge was on the wrong side, as the dollar has fallen', 'Judged by the outcome.', 'Who owes dollars buys futures. That the dollar has fallen makes the bill cheaper.', 'key'],
      ['The futures were too many, as they lose more than the bill gains', 'Found a gap that is not there.', 'The futures cover the bill fully, so both change by about the same sum.'],
      'The loss must be paid now, and the cheaper bill helps only later',
      ['The exchange may not ask for cash before the last day', 'Forgot the daily settlement.', 'Futures are settled each evening.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: futures, options and swaps on currencies'),
  cardsLevel(T, 2, 'Cards: three contracts and their words'),
  questionLevel(T, 3, 'recognition', 'Which contract is it?', 10, 0.8, { templateIds: ['R17.which-cover-fits', 'R17.which-contract-is-this', 'R17.match-terms-of-cover', 'R17.tf-currency-futures'] }),
  questionLevel(T, 4, 'practice', 'Ticks, lots and premiums', 10, 0.7, { templateIds: ['R17.gain-in-ticks', 'R17.side-and-number-of-contracts', 'R17.premium-with-its-interest'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'A hedge with futures', 8, 0.7, { templateIds: ['R17.rupees-after-a-hedge-with-futures', 'R17.rate-that-a-futures-hedge-gives', 'R17.margin-for-the-covering-contracts', 'R17.margin-account-after-some-days'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'A right and its price', 10, 0.7, { templateIds: ['R17.rupees-on-the-last-day-of-an-option', 'R17.result-with-an-option-at-a-later-rate', 'R17.forward-contract-against-an-option', 'R17.three-statements-on-currency-options'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Exchanging two debts', 10, 0.7, { templateIds: ['R17.payments-of-a-currency-swap', 'R17.saving-of-two-borrowers', 'R17.rupees-saved-by-a-swap', 'R17.true-of-currency-swaps', 'R17.currency-swap-or-interest-rate-swap'] }),
  questionLevel(T, 8, 'complex', 'Compare, value and judge', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Currency future', definition: 'A contract dealt on an exchange to buy or sell a fixed lot of a currency at a set price for a later date.' },
  { term: 'Tick', definition: 'The smallest step by which a futures price can move.' },
  { term: 'Margin account', definition: 'The account with the clearing house in which security is held and gains and losses are booked each evening.' },
  { term: 'Basis of a currency future', definition: 'Futures price less spot rate. It shrinks to nil by the last day of the contract.' },
  { term: 'Currency call', definition: 'The right, without a duty, to buy a sum of foreign money at a fixed rate.' },
  { term: 'Currency put', definition: 'The right, without a duty, to sell a sum of foreign money at a fixed rate.' },
  { term: 'Premium with interest', definition: 'The price of an option, carried forward to the day of payment so that it can be compared with other ways.' },
  { term: 'Even point', definition: 'The later spot rate at which two ways of cover cost, or bring, the same.' },
  { term: 'Currency swap', definition: 'An exchange of capital and interest in one currency against capital and interest in another over an agreed time.' },
  { term: 'Relative advantage', definition: 'A borrower has it in the market in which it is ahead by more, or behind by less, than the other borrower.' },
  { term: 'Underlying exposure', definition: 'The open sum in foreign money for which a contract is made as cover.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M15',
    unitTitle: 'Foreign exchange market',
    title: 'Currency futures, options and swaps',
    summary: 'Features of currency futures, side and number of contracts, the result of a hedge and its last basis, calls and puts with premium and interest, a comparison with a forward contract and with no cover at several later rates, and the flows, the gain and the worth of a currency swap.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
