/**
 * R19 Forward contracts, early delivery, cancellation and extension: the topic pack. Contracts with a fixed day and with a
 * period of choice, the side of the quotation at each step, cancellation before, on and after the due date, extension as two
 * deals, early delivery with swap and interest, the rules in force and their dates.
 */
import { cancelled, earlyDelivery, extended, overdue } from '@/engine/markets/forwardContracts';
import { formatRupees } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { lifePicture } from './R19.drawing';

const T = 'R19';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Fixed day or period of choice', oneLiner: 'The customer deals on one day, or on any day of a period at its worst rate for the bank.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Which side of the quotation', oneLiner: 'Whoever has sold buys back at the ask. Whoever has bought sells again at the bid.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'Cancellation in time', oneLiner: 'An opposite deal for the same day. Before it at the forward rate, on it at spot.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Overdue contracts', oneLiner: 'Without an order the bank closes the contract, and the customer bears the cost.', links: ['c3', 'c8'] },
  { id: 'c5', title: 'Extension', oneLiner: 'Close the old contract at spot, and make a new one at the forward rate of today.', links: ['c2', 'c3'] },
  { id: 'c6', title: 'Early delivery and the swap', oneLiner: 'The contract rate holds, but the bank must shift its own cover by a swap.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Interest on the outlay', oneLiner: 'Contract rate against spot rate: who holds the difference until the due date?', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Cash by date, rules and choice', oneLiner: 'Write down what is paid on which day, and act before the due date.', links: ['c4', 'c5', 'c7'] },
];

// ---------------------------------------------------------------- the worked examples

const N = 2_00_000;
const K = 93;
export const MAY = { spot: { bid: 92.1, ask: 92.2 }, rest: { bid: 92.35, ask: 92.5 } };
export const JUNE = { spot: { bid: 94.1, ask: 94.2 }, next: { bid: 94.7, ask: 94.9 } };
export const JULY = { spot: { bid: 94, ask: 94.1 }, swap: 0.03 };
export const APRIL = { spot: { bid: 91.8, ask: 91.9 }, rest: { bid: 92.3, ask: 92.45 } };
/** Results for the exporter (true) and the importer (false), whole sums. */
export const resultsOf = (sells: boolean) => ({
  before: N * cancelled(sells, K, MAY.rest),
  on: N * cancelled(sells, K, JUNE.spot),
  after: -N * overdue({ sells, contract: K, spot: JULY.spot, swap: JULY.swap }),
  roll: extended({ sells, contract: K, spot: JUNE.spot, next: JUNE.next }),
  early: earlyDelivery({ sells, contract: K, spot: APRIL.spot, rest: APRIL.rest, ratePct: 9, months: 2 }),
});
const [SELLER, BUYER] = [resultsOf(true), resultsOf(false)];
const inr = (x: number) => formatRupees(Math.round(Math.abs(x)));
const way = (x: number) => `${x > 0 ? 'gets' : 'pays'} ${inr(x)}`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'An importer bought pounds forward at ₹ 124 per £. On the due date it cancels the contract. The bank quotes ₹ 126.00 bid and ₹ 126.40 ask, spot, per £. What does the firm get or pay for each pound?',
    hints: ['Which deal closes a purchase?'],
    working: 'The firm sells the pounds back. The bank buys at 126.00. 126.00 − 124.00 = 2.00.',
    explanation: 'It gets ₹ 2.00. To cancel a purchase is to sell, and the bank buys at its bid.',
    choices: [
      ['It gets ₹ 2.40', 'Took the ask.', 'At the ask the bank sells. Here it buys the pounds back.', 'key'],
      ['It pays ₹ 2.00', 'Turned the direction round.', 'The firm bought at ₹ 124 and sells at ₹ 126.'],
      'It gets ₹ 2.00',
      ['It pays ₹ 2.40', 'Took the ask, and turned the direction round.', 'The firm bought low and sells high.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'On the due date an exporter extends a forward sale of dollars by one month. The old rate was ₹ 93. Today’s rates per US $: spot bid 91.00, ask 91.20; one month forward bid 91.40, ask 91.65. What happens?',
    hints: ['Write down two deals.'],
    working: 'Old contract: 93.00 − 91.20 = 1.80 to the firm. New contract: the bank buys at 91.40.',
    explanation: 'The firm gets ₹ 1.80 per dollar today and sells at ₹ 91.40 in a month. Together this is ₹ 93.20 per dollar.',
    choices: [
      ['Nothing is paid today, and the dollars are sold at ₹ 93 in a month', 'Carried the old rate on.', 'The old contract is closed, and the new one gets a new rate.', 'key'],
      'It gets ₹ 1.80 today and sells the dollars at ₹ 91.40 in a month',
      ['It gets ₹ 1.60 today and sells the dollars at ₹ 91.40 in a month', 'Closed the old contract at the forward rate.', 'On the due date it is closed at the spot ask of 91.20.'],
      ['It pays ₹ 1.80 today and sells the dollars at ₹ 91.65 in a month', 'Turned the direction round and took the ask.', 'The firm sold at 93 and buys back at 91.20. In the new contract it sells at the bid.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A promise with a date**',
      'In a forward contract, a bank and its customer agree on a sum, a rate and a day. An exporter **sells** foreign money forward, an importer **buys** it. If the money comes sooner, later or not at all, the contract does not fit any more. Every way out is a new deal at the rates of that day.',
      '- **Fixed day:** delivery on one agreed day.',
      '- **Period of choice:** the customer may pick any day between two dates. The bank does not know the day, so it gives the rate that is worst for the customer: the **lowest bid** of the period to a seller, the **highest ask** to a buyer. In India this period may not be longer than one month.',
      '',
      '**Cancellation is the opposite deal for the same day.**',
      '- **Before the due date:** at the forward rate for the time that is left.',
      '- **On the due date:** at the spot rate.',
      '- Who had **sold** buys back at the bank’s **ask**. Result: contract rate − ask.',
      '- Who had **bought** sells again at the bank’s **bid**. Result: bid − contract rate.',
      '- A plus goes to the customer, a minus is paid by the customer.',
      '',
      '**Extension is two deals on one day.** The old contract is cancelled at spot. A new one is made at the forward rate of today, on the customer’s old side. Cash moves today, and the new rate makes up for it later.',
      '',
      '**No order at all:** the bank closes the contract some working days after the due date. A loss is charged, a gain is as a rule kept back, and the cost of the bank’s swap comes on top.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one contract, four dates',
    md: [
      'On 1 March two firms make a contract with their bank over US $ 2,00,000 for 30 June, both at ₹ 93.00: Kaveri Looms **sells**, Manjira Motors **buys**. Rates are in ₹ per US $.',
      '',
      '**31 May, cancelled one month before the due date.** One month forward: bid 92.35, ask 92.50.',
      `- Seller: 93.00 − 92.50 = 0.50, so it ${way(SELLER.before)}.`,
      `- Buyer: 92.35 − 93.00 = −0.65, so it ${way(BUYER.before)}.`,
      '**30 June, cancelled on the due date.** Spot: bid 94.10, ask 94.20.',
      `- Seller: 93.00 − 94.20 = −1.20, so it ${way(SELLER.on)}.`,
      `- Buyer: 94.10 − 93.00 = 1.10, so it ${way(BUYER.on)}.`,
      '**30 June, extended by two months.** Two months forward: bid 94.70, ask 94.90.',
      `- Seller: ${way(SELLER.on)} today and sells at 94.70 later. In all: 94.70 − 1.20 = ₹ 93.50 per dollar.`,
      `- Buyer: ${way(BUYER.on)} today and buys at 94.90 later. In all: 94.90 − 1.10 = ₹ 93.80 per dollar.`,
      '**3 July, no order was given.** Spot: bid 94.00, ask 94.10. The swap for these days cost the bank ₹ 0.03 per dollar.',
      `- Seller: loss of 94.10 − 93.00 = 1.10, and 0.03 on top: it ${way(SELLER.after)}.`,
      `- Buyer: the gain of 1.00 is kept back. It ${way(BUYER.after)} for the swap.`,
      '',
      'After an extension, both stay near the old rate of ₹ 93. The buyer has lost most by silence: ₹ 2,20,000 of gain, and ₹ 6,000 of cost.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Early delivery: the contract holds, but the bank has to move its cover**',
      'The bank had covered itself in the market for the old due date. If the customer comes sooner, the bank makes a **swap**. In the market the bank is a customer itself: it sells at the bid and buys at the ask.',
      '- **Exporter delivers early:** the bank sells spot and buys forward. Swap loss = forward ask − spot bid. Outlay = contract rate − spot bid.',
      '- **Importer takes early:** the bank buys spot and sells forward. Swap loss = spot ask − forward bid. Outlay = spot ask − contract rate.',
      '- A **swap loss** is charged to the customer, a gain is paid out.',
      '- On an **outlay** the bank charges interest until the old due date. If the outlay is negative, money has come in, and interest goes to the customer.',
      '',
      '**The rules (as at December 2026).** The dealers’ association FEDAI has written them down in its rules of 2019, last changed in August 2026:',
      '- An order must reach the bank **on or before the due date**. Early delivery and extension need the consent of the bank.',
      '- Without an order, the bank cancels within **three working days** after the due date. It may pass on a gain only if the reason lay beyond the control of the customer.',
      '- The bank recovers the cost of the swap even if it did not make one.',
      '- Each bank sets its own charges, its rate of interest and its way of rounding. So a question has to state them, and customs differ from bank to bank.',
      '',
      '**Orders of the Reserve Bank (as at December 2026):**',
      '- Since **10 October 2026** a contract with the rupee that has been **cancelled** may not be booked again, at this bank or at another one.',
      '- A **rollover on the due date** is still allowed. This is the extension of this lesson: the old contract is closed, the new one is made in the same step, and the difference is paid or charged.',
      '- **Gains:** if the deal behind the contract is **agreed**, a gain is paid out when the contract is closed in time. If the deal is only **expected**, the bank holds the gain until the money of this deal moves.',
      '- An extension some weeks **before** the due date closes the old contract at the forward rate for the old day. The new one is made at the forward rate for the new day. The order names only a rollover on the due date, so the bank has to be asked first.',
      'Such orders can change quickly. Look them up before you act.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two months too early',
    md: [
      'The same contracts at ₹ 93.00 for 30 June. On 30 April both firms want to deal at once. Spot: bid 91.80, ask 91.90. Two months forward: bid 92.30, ask 92.45. Interest on the outlay: 9% a year.',
      '',
      '**Seller, Kaveri Looms**',
      '- Swap: the bank sells spot at 91.80 and buys forward at 92.45. Loss 0.65: ₹ 1,30,000.',
      '- Outlay: 93.00 − 91.80 = 1.20, or ₹ 2,40,000. Interest: × 9% × 2/12 = ₹ 3,600.',
      `- It gets 2,00,000 × 93.00 − 1,30,000 − 3,600 = **${inr(N * SELLER.early.net)}** today.`,
      '',
      '**Buyer, Manjira Motors**',
      '- Swap: the bank buys spot at 91.90 and sells forward at 92.30. Gain 0.40: ₹ 80,000.',
      '- Outlay: 91.90 − 93.00 = −1.10. The bank has ₹ 2,20,000 in hand. Interest: × 9% × 2/12 = ₹ 3,300.',
      `- It pays 2,00,000 × 93.00 − 80,000 − 3,300 = **${inr(N * BUYER.early.net)}** today.`,
      '',
      '**A check:** a spot sale today with a cancellation brings the seller 91.80 + (93.00 − 92.45) = ₹ 92.35 per dollar, or ₹ 1,84,70,000. Take off the interest of ₹ 3,600, and it is the same sum.',
    ].join('\n'),
    table: {
      caption: 'Which rate of the bank?',
      head: ['Step', 'Customer has sold', 'Customer has bought'],
      rows: [
        ['Delivery on the due date', 'contract rate', 'contract rate'],
        ['Cancellation before it', 'forward ask', 'forward bid'],
        ['Cancellation on it, or later', 'spot ask', 'spot bid'],
        ['New contract of an extension', 'forward bid', 'forward ask'],
      ],
    },
  },
  { type: 'diagram', svg: lifePicture(), alt: 'A line of time. Between the day of the contract and the due date: early delivery with swap and interest, or cancellation at the forward rate. On the due date: delivery at the contract rate, cancellation at the spot rate, or extension at the spot rate and then a new rate. Three working days later the bank closes the contract: a loss and the swap cost are to be paid, and a gain is kept back.' },
  {
    type: 'why',
    md: [
      '**Why does the customer pay for the swap, and why does an extension not keep the old rate?**',
      'A bank does not bet on the rate. On the day of the contract it makes an opposite deal in the market for the same due date. When the customer changes the date, this second deal stays as it is, and the bank has to bridge the gap. The cost of the bridge depends on spot and forward rates only. The contract rate comes in because the bank pays or gets it on a day on which the market pays something else. That is the outlay.',
      '',
      'An extension at the old rate would be a hidden loan. Suppose the customer has lost ₹ 2 per dollar. If the old rate just ran on, the bank would lend this loss without showing it. Settling it in cash keeps the books honest on both sides.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Forward contract with a period of choice', 'The customer may deal on any day between two dates, at one rate.', 'Any day in June.', 'Mixing it up with an option: here the customer must deal.'),
  card('c1', 'Rate for a period of choice', 'Seller: lowest bid of the period. Buyer: highest ask of the period.', 'Bids 92.10 and 92.40: seller gets 92.10.', 'Taking the average.'),
  card('c1', 'Longest period of choice in India', 'One month, under the rules of FEDAI as at August 2026.', '1 to 30 June.', 'Asking for a whole quarter.'),
  card('c2', 'Closing a forward sale', 'The customer buys back. The bank sells at its ask.', 'Sold at 93, ask 92.50: gain of 0.50.', 'Taking the bid because the firm is an exporter.'),
  card('c2', 'Closing a forward purchase', 'The customer sells again. The bank buys at its bid.', 'Bought at 93, bid 92.35: loss of 0.65.', 'Taking the ask because the firm is an importer.'),
  card('c3', 'Cancellation before the due date', 'Opposite deal at the forward rate for the time that is left.', '5 of 6 months gone: take the rate for 1 month.', 'Taking the spot rate, or the rate for 6 months.'),
  card('c3', 'Cancellation on the due date', 'Opposite deal at the spot rate of that day.', '93.00 − 94.20 = −1.20 for a seller.', 'Taking a forward rate.'),
  card('c3', 'Contract used in part', 'The part delivered goes at the contract rate, the rest is cancelled at the rate of the day.', 'US $ 80,000 used, 20,000 cancelled.', 'Forgetting that the rest still binds.'),
  card('c4', 'Overdue contract', 'The bank closes it within three working days after the due date. Loss and swap cost are charged, a gain is as a rule kept back.', 'Loss 1.10 + swap 0.03.', 'Counting on the gain.'),
  card('c4', 'Which rate closes an overdue contract?', 'The spot rate of the day on which the bank acts, on the opposite side.', 'Due 30 June, closed 3 July: rate of 3 July.', 'Taking the rate of the due date.'),
  card('c5', 'Extension of a forward contract', 'Cancel the old contract at spot, and make a new one at the forward rate of today.', 'Pay 1.20 today, sell at 94.70 later.', 'Keeping the old rate.'),
  card('c5', 'Result of an extension per unit', 'Seller: new bid + (old rate − spot ask). Buyer: new ask − (spot bid − old rate).', '94.70 − 1.20 = 93.50.', 'Looking at the new rate only.'),
  card('c5', 'Cancelled contracts and new ones (rule of 10 October 2026)', 'A cancelled contract with the rupee may not be booked again, at any bank. A rollover on the due date, in one step, is still allowed.', 'Cancel in May, book anew in June: no. Extend on 30 June: yes.', 'Taking the rule for eternal: check it before use.'),
  card('c5', 'Extension some weeks before the due date', 'Close at the forward rate for the old day, and make a new contract at the forward rate for the new day. The bank has to be asked, as only a rollover on the due date is named as allowed (December 2026).', '92.00 − 92.80 today, then 92.90 for the new day.', 'Closing at spot although time is left.'),
  card('c3', 'Gain on a closed contract: when is it paid?', 'Agreed deal: when the contract is closed in time. Deal that is only expected: when its money moves (rule as at December 2026).', 'Harvest not sold yet: the gain waits for the dollars.', 'Counting on the cash in every case.'),
  card('c4', 'Money that comes after the bank has closed the contract', 'It is changed at the spot rate of that day. What the closing has cost comes on top.', '93.80 − 1.10 − 0.05 = 92.65 for a seller.', 'Using the old contract rate.'),
  card('c6', 'Early delivery: what does the customer bear?', 'Swap loss (or gain) and interest on the outlay (or inflow). The deal itself goes at the contract rate.', '93.00 − 0.65 − 0.018.', 'Expecting the contract rate without any charge.'),
  card('c6', 'Swap loss when an exporter delivers early', 'Forward ask − spot bid.', '92.45 − 91.80 = 0.65.', 'Using the contract rate.'),
  card('c6', 'Swap loss when an importer takes early', 'Spot ask − forward bid. Below nil it is a gain.', '91.90 − 92.30 = −0.40: a gain.', 'Taking the bid for the spot leg.'),
  card('c7', 'Outlay of the bank after early delivery', 'Exporter: contract rate − spot bid. Importer: spot ask − contract rate.', '93.00 − 91.80 = 1.20.', 'Taking the whole rupee sum.'),
  card('c7', 'Interest on the outlay', 'Outlay × rate × time left until the old due date. Below nil, the customer gets it.', '2,40,000 × 9% × 2/12 = 3,600.', 'Taking a whole year.'),
  card('c8', 'Early delivery compared with spot deal and cancellation', 'Both come to the same sum, apart from the interest on the outlay.', '92.35 per dollar both ways.', 'Thinking that the contract rate is saved.'),
  card('c8', 'When should the order reach the bank?', 'On or before the due date. After it, the customer loses the choice.', 'Diary entry some days before.', 'Waiting for the bank to ask.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'An importer has US $ 1,00,000 bought forward at ₹ 95. On the due date the spot rate is ₹ 91 (buying and selling alike), and the one-month rate is ₹ 91.50. The ship is a month late, and the firm extends. Its cash is short. What is the main effect for the treasurer today, and what comes back later?',
    hints: ['What is settled today, and how much cheaper are the dollars in a month?'],
    working: 'Today: 91 − 95 = −4, so ₹ 4,00,000 is paid. In a month the dollars cost 91.50 instead of 95: ₹ 3,50,000 less.',
    explanation: '₹ 4,00,000 has to be found today. ₹ 3,50,000 comes back through the lower rate in a month. The rest of ₹ 50,000 is the forward premium for the month.',
    choices: [
      ['Nothing is due today, and ₹ 91,50,000 is due in a month', 'Left the settlement of the old contract out.', 'The old contract has to be closed at a loss of ₹ 4 per dollar.', 'key'],
      ['₹ 4,00,000 is due today, and it is lost for good', 'Overlooked the lower new rate.', 'The dollars will cost ₹ 3.50 less than under the old contract.'],
      '₹ 4,00,000 is due today, and ₹ 3,50,000 comes back by a lower rate',
      ['₹ 3,50,000 is due today, and the dollars still cost ₹ 95 in a month', 'Closed at the forward rate and kept the old one.', 'The old contract is closed at spot, and the new one runs at ₹ 91.50.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'An exporter compares two forward sales of the same sum. Contract A was made at ₹ 90, contract B at ₹ 94. Both are due in two months, and both are delivered early today. How do the charges for the swap compare?',
    hints: ['Which rates enter the swap of the bank?'],
    working: 'Swap loss = forward ask − spot bid, both of today. The contract rate does not appear in it.',
    explanation: 'They are equal. What differs is the outlay: at ₹ 94 the bank lays out ₹ 4 more per dollar until the due date, and so the interest differs.',
    choices: [
      ['Higher for B, as the bank pays more for each dollar', 'Mixed up swap and outlay.', 'The higher rate raises the outlay and its interest, not the swap.', 'key'],
      'Equal, as only the rates of today enter the swap',
      ['Higher for A, as its rate is worse for the exporter', 'Looked at the gain of the exporter.', 'The swap does not depend on whether the contract is good or bad for the firm.'],
      ['Nil for both, as the exporter keeps its promise', 'Overlooked the date.', 'The bank gets the dollars two months before its own cover falls due.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'The dollar stands at a forward **discount**: rates fall from month to month. An importer wants to buy dollars with a free choice of the day during the third month. The bank asks ₹ 91.40 for two months and ₹ 91.10 for three. An advisor says: “With a period of choice, a bank always takes the rate for the end of the period.” What is right here?',
    hints: ['Against which day must the bank guard itself?'],
    working: 'The importer may come after two months, when the bank would have asked for 91.40.',
    explanation: 'The bank takes ₹ 91.40. For a buyer it is the highest ask of the period. With a premium this is the end, with a discount the beginning.',
    choices: [
      ['₹ 91.10, as the bank takes the end of the period', 'Learned a rule for a premium by heart.', 'With a discount, the end is the cheaper day for a buyer, and the bank would lose if the firm came early.', 'key'],
      ['₹ 91.25, as the bank takes the middle of the period', 'Took an average.', 'The customer chooses the day, so the bank guards itself against the worst one.'],
      '₹ 91.40, as the bank takes the highest ask of the period',
      ['₹ 91.10 or ₹ 91.40, as the firm decides on the day', 'Took one contract for two.', 'One rate is fixed today for all days of the period.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A forward sale of euros was due on Thursday, 17 December. Nobody gave an order. Saturday and Sunday are no working days, and all other days are. By which day does the bank close the contract at the latest, if it has to act within three working days after the due date?',
    hints: ['Count working days only, and begin after the due date.'],
    working: 'Friday 18 is the first, Monday 21 the second, Tuesday 22 the third working day.',
    explanation: 'By Tuesday, 22 December. Until then the rate can move against the firm, and the swap for these days is charged as well.',
    choices: [
      ['Sunday, 20 December', 'Counted all days.', 'Only working days count.', 'key'],
      ['Monday, 21 December', 'Counted the due date as the first day.', 'The count begins after the due date.'],
      ['Thursday, 24 December', 'Gave the bank a week.', 'It is three working days.'],
      'Tuesday, 22 December',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'An exporter holds a forward sale of US $ 50,000 at ₹ 94, due today. The buyer has paid, and the dollars are on the account. Spot today: bid ₹ 95.50, ask ₹ 95.70 per US $. The owner wants to sell the dollars at the spot rate and to cancel the contract. What does this bring, compared with delivery under the contract?',
    hints: ['Add up both deals of the owner’s plan.'],
    working: 'Plan: 95.50 + (94.00 − 95.70) = 93.80 per dollar. Delivery: 94.00. Difference: 0.20 × 50,000 = 10,000.',
    explanation: '₹ 10,000 less. The plan ends at the contract rate less the spread between bid and ask. A binding contract cannot be escaped by a detour.',
    choices: [
      ['₹ 75,000 more', 'Left the cancellation out.', 'Closing the contract costs ₹ 1.70 per dollar.', 'key'],
      '₹ 10,000 less',
      ['Just the same', 'Forgot the spread.', 'The firm sells at 95.50 but buys back at 95.70.'],
      ['₹ 85,000 less', 'Counted the cancellation only.', 'The spot sale brings ₹ 1.50 per dollar more than the contract.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'In January 2026 an exporter sold US $ 1,00,000 forward for 30 June at ₹ 92.00. On 30 April it learned that the buyer would pay on 31 July, and the bank agreed to move the contract at once. Its rates of that day per US $: spot bid 92.00, ask 92.10; two months forward bid 92.60, ask 92.80; three months forward bid 92.90, ask 93.10. What did the firm settle on 30 April, and at which rate did it sell for July?',
    conventions: ['The difference is settled on the day of the request, without discounting. The case lies before the order of the Reserve Bank of 10 October 2026.'],
    hints: ['For which day does the old contract have to be closed?', 'How far away is the new day?'],
    working: 'Old contract, for 30 June: 92.00 − 92.80 = −0.80, so ₹ 80,000 is paid. New contract, for 31 July: the bank buys at 92.90.',
    explanation: 'It paid ₹ 80,000 and sold at ₹ 92.90. Two months were left, so the old contract is closed at the forward rate and not at spot. Since October 2026 a cancelled contract may not be booked again, and only a rollover on the due date is named as allowed. A firm would now ask its bank first, or wait for 30 June.',
    choices: [
      ['It paid ₹ 10,000 and sold at ₹ 92.90', 'Closed the old contract at spot.', 'It still had two months to run, so the opposite deal is one for 30 June.', 'key'],
      ['It paid nothing and sold at ₹ 92.00', 'Kept the old contract and changed only its date.', 'The old contract is closed, and the new one gets a rate of its own.'],
      'It paid ₹ 80,000 and sold at ₹ 92.90',
      ['It paid ₹ 60,000 and sold at ₹ 93.10', 'Took the wrong side of the bank twice.', 'The firm buys back at the ask and sells anew at the bid.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: when a forward contract no longer fits'),
  cardsLevel(T, 2, 'Cards: cancel, extend, deliver early'),
  questionLevel(T, 3, 'recognition', 'Which request, and which rate of the bank', 10, 0.8, { templateIds: ['R19.what-happens-to-the-contract', 'R19.which-rate-of-the-bank', 'R19.match-the-words-of-forward-contracts'] }),
  questionLevel(T, 4, 'practice', 'First sums on forward contracts', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Step by step: cancel and extend', 8, 0.7, { templateIds: ['R19.cancelled-on-the-due-date', 'R19.cancelled-before-the-due-date', 'R19.new-rate-after-an-extension', 'R19.cash-on-the-day-of-an-extension'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Period of choice, cancellation, overdue contracts', 10, 0.7, { templateIds: ['R19.rate-for-a-period-of-choice', 'R19.rate-for-this-request', 'R19.cancelled-before-the-due-date', 'R19.cash-on-the-day-of-an-extension', 'R19.three-statements-on-closing-a-contract', 'R19.tf-cancelled-overdue-extended'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 7, 'medium', 'Early delivery: swap and interest', 10, 0.7, { templateIds: ['R19.true-of-early-delivery', 'R19.swap-behind-early-delivery', 'R19.interest-on-the-outlay', 'R19.outlay-or-inflow'] }),
  questionLevel(T, 8, 'complex', 'Whole cases and advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2, 5, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Forward contract', definition: 'An agreement to exchange a sum of foreign money on a later day at a rate fixed today.' },
  { term: 'Fixed date contract', definition: 'A forward contract with one agreed day of delivery.' },
  { term: 'Option period contract', definition: 'A forward contract that lets the customer choose the day of delivery within a stated period. The deal itself is binding.' },
  { term: 'Purchase contract', definition: 'Seen from the bank: a forward contract under which it buys foreign money, as from an exporter.' },
  { term: 'Sale contract', definition: 'Seen from the bank: a forward contract under which it sells foreign money, as to an importer.' },
  { term: 'Cancellation', definition: 'Closing a forward contract by an opposite deal, with only the difference in rupees settled.' },
  { term: 'Extension', definition: 'Closing a contract on its due date and making a new one for a later day. Also called a rollover.' },
  { term: 'Early delivery', definition: 'Fulfilment of a forward contract before its due date, with the consent of the bank.' },
  { term: 'Swap', definition: 'Buying and selling the same sum of foreign money at one time for two different days.' },
  { term: 'Swap loss', definition: 'What the bank loses between the two rates of a swap that it needs because a customer changed the date.' },
  { term: 'Outlay of funds', definition: 'The gap between the contract rate and the market rate that the bank pays out until the old due date.' },
  { term: 'Inflow of funds', definition: 'The opposite of an outlay: the bank holds more rupees until the due date and allows interest on them.' },
  { term: 'Overdue contract', definition: 'A contract whose due date has passed without delivery or an order from the customer.' },
  { term: 'FEDAI', definition: 'Foreign Exchange Dealers’ Association of India, which writes rules for the dealings of banks in foreign exchange.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M16',
    unitTitle: 'Foreign exchange risk management',
    title: 'Forward contracts: early delivery, cancellation and extension',
    summary: 'Contracts for a fixed day and with a period of choice; the side of the bank’s quotation at each step; cancellation before, on and after the due date; contracts closed by the bank; extension as a cancellation with a new contract; early delivery with the swap of the bank and interest on its outlay; the cash of the customer on each day; and the rules in force in December 2026.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
