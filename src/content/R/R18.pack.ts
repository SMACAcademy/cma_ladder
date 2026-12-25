/**
 * R18 Transaction exposure, choosing the hedge: the topic pack. What is exposed and from when, the result of an open
 * position, ways inside the firm (currency of the bill, leading and lagging, netting, matching), forward contract, money
 * market and option, their comparison on the due date, and the choice.
 */
import { coverOfPayment, coverOfReceipt, grown, netting, withOption } from '@/engine/markets/exposure';
import { formatRupees } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { coverPicture } from './R18.drawing';

const T = 'R18';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'What is exposed, and from when', oneLiner: 'An agreed sum in foreign money is open from the day its price is fixed until it is paid.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Gain or loss of an open position', oneLiner: 'Who is to receive gains when the currency rises. Who has to pay loses.', links: ['c1', 'c8'] },
  { id: 'c3', title: 'Currency of the bill, clauses, sharing', oneLiner: 'The terms of the sale decide who bears the risk.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Leading, lagging and early payment', oneLiner: 'Moving the date changes the rate, but it also costs or saves interest.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Netting and matching', oneLiner: 'Set receipts against payments first. Only the rest needs cover.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Cover by a forward contract', oneLiner: 'A rate fixed today for money that changes hands later.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Cover in the money market', oneLiner: 'Borrow one currency, change it today, place the other.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Options, comparison and choice', oneLiner: 'Compare all ways in rupees of the same day, and then look at the firm.', links: ['c6', 'c7', 'c2'] },
];

// ---------------------------------------------------------------- the worked examples

export const TOWNS = ['Mysuru', 'Accra', 'Turin', 'Osaka'] as const;
export const OWES = [[0, 120, 60, 90], [200, 0, 80, 30], [70, 110, 0, 140], [50, 40, 100, 0]];
export const NET = netting(OWES);

const SPOT = { bid: 92.1, ask: 92.2 };
const FWD = { bid: 92.95, ask: 93.1 };
export const BILL = 3_03_000;
export const PAY = coverOfPayment({ amount: BILL, ask: SPOT.ask, placeAt: 4, borrowAt: 10, months: 3 });
export const FORWARD = BILL * FWD.ask;
export const optionAt = (spot: number) => withOption({ kind: 'call', amount: BILL, strike: 93, premium: 1.2, rate: 10, months: 3, spot });
export const RECEIPT = 3_04_500;
export const GET = coverOfReceipt({ amount: RECEIPT, bid: SPOT.bid, borrowAt: 6, placeAt: 6, months: 3 });
export const GET_FORWARD = RECEIPT * FWD.bid;
export const EVEN = FWD.ask - 1.2 * grown(10, 3);
const inr = (x: number) => formatRupees(Math.round(x));
const plain = (x: number) => inr(x).replace('₹ ', '');

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'On 4 January a wagon maker signs an order from Zurich at a fixed price of CHF 8,00,000. It delivers on 20 May, sends the bill on 25 May and is paid on 25 August. From when is it exposed to the franc?',
    hints: ['From when does the worth of the order in rupees move with the rate?'],
    working: 'The price in francs is fixed on 4 January. From then on, each move of the franc changes the rupees that the order will bring.',
    explanation: 'From 4 January until the money is changed. A firm that begins to think of cover when it writes the bill has left almost five months open.',
    choices: [
      ['From 25 May, when the bill is written', 'Waited for the bill.', 'The price was fixed long before.', 'key'],
      ['From 20 May, when the goods are handed over', 'Waited for the delivery.', 'The firm is bound to its price since the order.'],
      'From 4 January, when the price is agreed',
      ['On 25 August, when the francs arrive', 'Took the end of the exposure for its beginning.', 'On this day the doubt ends, if the francs are sold at once.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'For a bill of US $ 1,00,000 in six months, a forward contract would cost ₹ 94,00,000 on the due date. Dollars bought today with borrowed rupees would cost ₹ 91,80,000 today, with a rupee loan at 10% a year. The dollars would earn just enough to meet the bill. Which way is cheaper?',
    conventions: ['Interest is simple.'],
    hints: ['When does each sum have to be paid?'],
    working: '91,80,000 × 1.05 = 96,39,000 on the due date. The forward contract costs 94,00,000.',
    explanation: 'The forward contract, by ₹ 2,39,000. Sums of different days must not be compared as they stand.',
    choices: [
      ['The money market, by ₹ 2,20,000', 'Compared rupees of today with rupees in six months.', 'The loan costs interest of ₹ 4,59,000 until then.', 'key'],
      ['The money market, by ₹ 2,39,000', 'Turned the comparison round.', '₹ 96,39,000 is more than ₹ 94,00,000.'],
      ['The forward contract, by ₹ 6,98,000', 'Took the interest of a whole year.', 'The loan runs for six months, so 5% is added.'],
      'The forward contract, by ₹ 2,39,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**An agreed sum, and a rate that nobody knows**',
      'A firm has **transaction exposure** when it has to pay or to get an agreed sum in foreign money, and the rate for it is not fixed yet. It begins when the **price is agreed**, not when the bill is written. It ends when the money is changed.',
      '- **Money to come:** a fall of the foreign currency hurts.',
      '- **Money to be paid:** a rise of the foreign currency hurts.',
      '- **Result of an open position:** sum × change of the rate.',
      '',
      '**Ways inside the firm come first.** They cost little.',
      '- **Currency of the bill:** a bill in rupees leaves the risk with the partner abroad. It does not vanish, and it may cost a part of the price. A bill can also be split between two currencies.',
      '- **Price clause:** the price changes if the rate leaves a band, or both sides share the move beyond it.',
      '- **Leading** is settling early, **lagging** is settling late. Whoever has to pay a currency that will rise wants to lead. Whoever is to receive it wants to lag. Both are bets on the rate, and both change the interest.',
      '- **Matching:** receipts in a currency pay bills in the same currency, whoever the partners are. A loan can be taken in the currency of the receipts for the same reason.',
      '- **Netting:** companies of a group set off what they owe one another. Only the difference is sent.',
      '',
      '**The law sets limits** to set-off and to late payment. In India, since 1 October 2026, a bank **may allow** export money to be set off against import bills if both are with the same partner abroad, or with companies of its group, and if this happens within the time in which export money has to come home. So the bank is asked first.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: netting in a group of four',
    md: [
      'Four companies of the Vasundhara Toys group owe one another the sums below, in thousands of US dollars. A row shows what a company pays, a column what it gets.',
      '',
      `**Without netting**, ${NET.before.toLocaleString('en-IN')} thousand dollars go out in twelve payments.`,
      `**Net sums:** column less row. ${TOWNS.map((t, i) => `${t} ${NET.gets[i]} − ${NET.pays[i]} = ${(NET.net[i] as number) < 0 ? '−' : '+'}${Math.abs(NET.net[i] as number)}`).join('; ')}. They add to nil.`,
      `**With one pool for all**, only Accra and Turin pay, and only Mysuru and Osaka receive: **${NET.after} thousand** in all.`,
      `**With set-off between pairs only**, ${NET.pairs} thousand would still be sent.`,
      `**Saving**, if each transfer costs 0.5%: (1,090 − 120) thousand × 0.5% = **US $ 4,850**.`,
      '',
      'Netting saves cost and work. The net sums that remain are still open, and the treasury can cover them in one deal.',
    ].join('\n'),
    table: {
      caption: 'Sums due, US $ thousand',
      head: ['Pays ↓ to →', ...TOWNS, 'Pays in all'],
      rows: [...OWES.map((r, i) => [TOWNS[i] as string, ...r.map((x, j) => (i === j ? '—' : String(x))), String(NET.pays[i])]), ['**Gets in all**', ...NET.gets.map((x) => `**${x}**`), `**${NET.before.toLocaleString('en-IN')}**`]],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Ways outside the firm**',
      '- **Forward contract:** agree on the rate with a bank today. A payer buys forward, a receiver sells forward. The sum in rupees is fixed.',
      '- **Money market, for a payment:** borrow rupees, buy foreign money at spot, place it. With its interest it meets the bill. Cost on the due date: sum ÷ (1 + foreign deposit rate) × spot ask × (1 + rupee loan rate).',
      '- **Money market, for a receipt:** borrow the foreign money, sell it at spot, place the rupees. The receipt pays the loan back. Worth on the due date: sum ÷ (1 + foreign loan rate) × spot bid × (1 + rupee deposit rate).',
      '- **Option:** a payer buys a **call**, a receiver buys a **put**. The premium buys a limit and leaves the chance of a better rate.',
      '- **Futures** work like forward contracts, in fixed sizes and with a margin. See the topic “Currency futures, options and swaps”.',
      '',
      '**Rates:** the bank buys low and sells high. All rates in the money market are taken for the time in question, not for a year.',
      '',
      '**Pay early for a discount, or use the credit?** Bring both to the due date: (sum − discount) × spot ask × (1 + rupee loan rate) against sum × forward ask.',
      '',
      '**How to choose**',
      '- Is the sum **certain**? A forward contract on a sum that never comes is itself an open position. For a bid, an option fits better.',
      '- How **thin is the margin**, and can prices follow the rate?',
      '- Does the firm **need cash** now? Cover of a receipt in the money market brings it. Cover of a payment needs room for a loan.',
      '- Rules in India (December 2026): a bank may offer such contracts to cover an agreed or an expected exposure, the cover may not be larger or run longer than this exposure, and one sum may be covered only once.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: four ways to pay one bill',
    md: [
      `Girnar Instruments must pay US $ ${plain(BILL)} in three months. The rates of the bank in ₹ per US $: spot bid 92.10, ask 92.20; three months forward bid 92.95, ask 93.10. Rupees: deposit 6%, loan 10% a year. Dollars: deposit 4%, loan 6%. A call at ₹ 93 costs ₹ 1.20 per dollar, paid today with borrowed rupees.`,
      '',
      `**Forward:** ${plain(BILL)} × 93.10 = **${inr(FORWARD)}**.`,
      `**Money market:** ${plain(BILL)} ÷ 1.01 = US $ ${plain(PAY.place)}. These cost ${plain(PAY.place)} × 92.20 = ${inr(PAY.rupees)} today. With interest for three months: × 1.025 = **${inr(PAY.cost)}**.`,
      `**Option:** the premium with interest is ${plain(BILL)} × 1.20 × 1.025 = ${inr(optionAt(96).premium)}. The bill costs at most ${plain(BILL)} × 93 + ${plain(optionAt(96).premium)} = **${inr(optionAt(96).total)}**.`,
      `**Even point:** the option beats the forward contract only if the dollar falls below 93.10 − 1.23 = ₹ ${toDecimals(EVEN, 2)}.`,
      '**Advice:** the forward contract is cheaper than the money market, and both are certain. If the board wants a chance of a lower dollar, the option costs up to ₹ 3,42,390 more than the forward contract.',
      '',
      `**Now the other side.** Had the firm to **receive** US $ ${plain(RECEIPT)}: forward ${plain(RECEIPT)} × 92.95 = **${inr(GET_FORWARD)}**. Money market: borrow ${plain(RECEIPT)} ÷ 1.015 = US $ ${plain(GET.loan)}, sell them at 92.10, and place the rupees: × 1.015 = **${inr(GET.proceeds)}**. The forward contract brings more.`,
    ].join('\n'),
    table: {
      caption: 'Cost of the bill on the due date (₹), if the dollar then stands at',
      head: ['Way', '₹ 90', '₹ 93.10', '₹ 96'],
      rows: [
        ['No cover', ...[90, 93.1, 96].map((s) => plain(BILL * s))],
        ['Forward contract', ...[1, 2, 3].map(() => plain(FORWARD))],
        ['Money market', ...[1, 2, 3].map(() => plain(PAY.cost))],
        ['Call option', ...[90, 93.1, 96].map((s) => plain(optionAt(s).total))],
      ],
    },
  },
  { type: 'diagram', svg: coverPicture({ forward: FWD.ask, strike: 93, premium: 1.2, rate: 10, months: 3 }), alt: 'Rupees paid for one dollar against the spot rate on the due date. Without cover the cost rises along with the spot rate. With a forward contract it is a level line at 93.10. With a call option it rises with the spot rate, a little above the line without cover, until the exercise price of 93, and stays level at 94.23 from there on.' },
  {
    type: 'why',
    md: [
      '**Why do the forward contract and the money market cost nearly the same?**',
      'The bank that sells dollars forward does what the firm could do on its own: it buys dollars today and keeps them until the due date. The forward rate is the spot rate plus the interest on rupees less the interest on dollars.',
      '',
      'So a large gap between the two ways is a sign that the firm pays more for loans than a bank does, or that a figure has been read from the wrong side. The topic “Forward rates and covered interest arbitrage” shows what dealers do with such gaps.',
      '',
      '**Is cover a gain?** On average it is not. It takes away the bad years together with the good ones, and that is what the firm pays the spread for.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Transaction exposure', 'The risk that the rupee worth of an agreed sum in foreign money changes before it is settled.', 'Bill of € 50,000 due in May.', 'Counting sums that have not been agreed.'),
  card('c1', 'Start and end of a transaction exposure', 'From the day on which the price in foreign money is fixed until the money is changed.', 'Order in January, bill in May: open since January.', 'Starting with the bill.'),
  card('c1', 'Open position in one currency', 'Receipts + firm orders − payments − sums already covered.', '250 + 120 − 70 − 45 = 255 thousand.', 'Adding receipts and payments.'),
  card('c2', 'Gain or loss of an open receipt', 'Sum × (new rate − old rate). A rise of the foreign currency is a gain.', '1,00,000 × (91 − 92) = −₹ 1,00,000.', 'Using the same sign for a payment.'),
  card('c2', 'Gain or loss of an open payment', 'Sum × (old rate − new rate). A rise of the foreign currency is a loss.', '1,00,000 × (92 − 95) = −₹ 3,00,000.', 'Calling a dearer dollar good news for an importer.'),
  card('c3', 'Bill in the home currency', 'The partner abroad bears the risk, and may ask for a better price in return.', 'Export billed in rupees.', 'Thinking that the risk has vanished.'),
  card('c3', 'Sharing of risk', 'The price stands partly in each currency, or a clause splits moves beyond a band.', '40% in rupees, 60% in dollars: 60% is open.', 'Sharing the move inside the band as well.'),
  card('c4', 'Leading and lagging', 'Settling early, and settling late. An importer leads if the foreign currency is going to rise by more than interest.', 'Paying in March instead of June.', 'Leaving out the interest.'),
  card('c4', 'Discount for early payment against credit', '(Sum − discount) × spot ask × (1 + loan rate), against sum × forward ask.', 'Both in rupees of the due date.', 'Comparing rupees of today with rupees of the due date.'),
  card('c4', 'Largest discount for early money', '1 − forward bid ÷ (spot bid × (1 + loan rate)).', '1 − 93 ÷ (92 × 1.03) = 1.9%.', 'Taking the whole interest saved, although the forward premium is lost.'),
  card('c5', 'Netting', 'Mutual debts are set off, and only the difference is paid. Bilateral: two companies. Multilateral: one pool for all.', 'Debts of 50 and 38: pay 12.', 'Taking it for cover. The net sum is still open.'),
  card('c5', 'Multilateral netting: money that is sent', 'The sum of all net payments. It equals the sum of all net receipts.', '−40, −80, +50, +70: 120 is sent.', 'Adding net payments and net receipts.'),
  card('c5', 'Set-off of exports against imports in India (as at December 2026)', 'A bank may allow it with the same partner abroad or its group, within the time for export money to come home.', 'Yarn sold to a parent company, dyes bought from it.', 'Thinking that any two bills may be set off without asking.'),
  card('c5', 'Matching', 'Receipts in a currency pay bills in the same currency at about the same time.', 'Yen from fish pay for nets from Japan.', 'Thinking that it needs the same partner.'),
  card('c6', 'Forward contract: which rate?', 'A payer buys at the forward ask, a receiver sells at the forward bid.', 'Pay in 3 months: ask of the row “3 months”.', 'Taking the spot rate.'),
  card('c6', 'Forward contract in hindsight', 'Compare the contract rate with the spot rate of the due date, on the same side.', 'Bought at 93.10, spot ask 91: ₹ 2.10 worse off.', 'Calling the cover a mistake for that reason.'),
  card('c7', 'Money market cover of a payment', 'Borrow rupees, buy the foreign money at spot, place it. Cost: sum ÷ (1 + foreign deposit rate) × ask × (1 + rupee loan rate).', '3,03,000 ÷ 1.01 × 92.20 × 1.025.', 'Buying the full sum today.'),
  card('c7', 'Money market cover of a receipt', 'Borrow the foreign money, sell it at spot, place the rupees. Worth: sum ÷ (1 + foreign loan rate) × bid × (1 + rupee deposit rate).', '3,04,500 ÷ 1.015 × 92.10 × 1.015.', 'Using the deposit rate for the foreign money.'),
  card('c8', 'Option as cover', 'A payer buys a call, a receiver buys a put. Add the premium with its interest, used or not.', 'Call at 93, premium 1.20: at most about ₹ 94.23.', 'Forgetting the premium when the option lapses.'),
  card('c8', 'Option against forward contract: even point', 'For a payment: forward rate − premium with interest. Below it the option wins.', '93.10 − 1.23 = ₹ 91.87.', 'Starting from the exercise price.'),
  card('c8', 'Sum that may never come', 'Cover it with an option, or cover only a part. A forward contract must be fulfilled in any case.', 'A bid with one chance in three.', 'Selling the whole sum forward.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'In March a trading house gets US $ 5,00,000 and has to pay US $ 4,20,000. It has sold the whole US $ 5,00,000 forward and has left the payment open, as “the bank covers us”. The dollar rises by ₹ 3 before March. What has the cover done, compared with no contract at all?',
    hints: ['What was the open position before the contract, and what is it afterwards?'],
    working: 'Before: 5,00,000 − 4,20,000 = 80,000 to come. After the contract: 80,000 − 5,00,000 = −4,20,000, so dollars have to be bought. 5,00,000 × 3 = 15,00,000 of gain are given up.',
    explanation: 'The firm was open by US $ 80,000 on the side of receipts, and the contract made it open by US $ 4,20,000 on the side of payments. The rise that would have brought ₹ 2,40,000 now costs ₹ 12,60,000: a difference of ₹ 15,00,000.',
    choices: [
      ['It has closed the position, as all receipts are sold', 'Looked at the receipts alone.', 'They would have paid most of the bills. Now those dollars have to be bought.', 'key'],
      ['It has cut the risk from US $ 5,00,000 to US $ 4,20,000', 'Took the gross sums for the risk.', 'Before the contract, only the difference of US $ 80,000 was open.'],
      'It has raised the open position and turned a gain into a loss',
      ['It has left the open position at US $ 80,000, on the other side', 'Took the net sum for the result.', 'Selling only US $ 80,000 would have closed the position.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A cotton exporter in Rajkot changes its bills from US dollars to rupees. Its buyer in Dhaka accepts at once, but the next order is a third smaller, and the buyer asks for a price that is 2% lower. The forward discount of the dollar is 1% for the time of credit. What should the exporter learn from this?',
    hints: ['Who bears the risk now, and what would it have cost to cover the dollars?'],
    working: 'Cover of the dollars would have cost 1%. The buyer now asks for 2% and buys less.',
    explanation: 'The risk went to the buyer, and the buyer has named a price for it. If the exporter can cover the dollars more cheaply than the buyer can cover the rupees, the bill should stay in dollars.',
    choices: [
      ['A bill in rupees is always the best choice, as it needs no cover', 'Saw only the side of the exporter.', 'The risk comes back through the price and the size of the orders.', 'key'],
      'The risk moved to the buyer, who asks for more than cover would cost',
      ['The buyer has gained by the change, so the risk has grown for both', 'Mixed up price and risk.', 'The exporter bears no risk of the rate now. It pays for this through a lower price.'],
      ['The bill should be in a third currency, so that nobody bears a risk', 'Doubled the risk.', 'Then both sides would have to change money at rates that are not known.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A firm will get £ 2,06,000 in six months. It wants to cover this in the money market. Pounds can be placed at 4% and borrowed at 6% a year; rupees can be placed at 7% and borrowed at 11%. The firm has a rupee loan at 11%, which it may pay back at any time. The spot bid is ₹ 120 per £. What are the pounds worth in rupees of the due date, if the firm acts wisely?',
    conventions: ['Interest is simple.'],
    hints: ['What is the best use of the rupees of today?'],
    working: '2,06,000 ÷ 1.03 = 2,00,000 pounds borrowed. × 120 = 2,40,00,000 rupees today. Paying the loan back saves 11% a year: × 1.055 = 2,53,20,000.',
    explanation: '₹ 2,53,20,000. The rule “place the rupees on deposit” is meant for a firm that has no better use. Paying back a loan at 11% beats a deposit at 7%.',
    choices: [
      ['₹ 2,48,40,000', 'Placed the rupees on deposit at 7%.', 'The firm has a loan at 11% that it can pay back.', 'key'],
      ['₹ 2,55,68,235', 'Took the deposit rate for the pounds.', 'The firm borrows pounds, at 6% a year.'],
      '₹ 2,53,20,000',
      ['₹ 2,60,79,600', 'Borrowed the full sum.', 'Then £ 6,180 of interest would have to be bought on the due date.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A company in Pune owes US $ 1,00,000 to its sister in Texas, due in three months. The treasurer of the group expects the dollar to rise and orders payment today. The Pune company borrows rupees at 12% a year for this. The Texas company places the dollars at 4% a year. The rate today is ₹ 90 per US $. What does the hurry cost the group in interest, in rupees of today’s rate?',
    conventions: ['Interest is simple.'],
    hints: ['One company pays interest, and the other one earns some.'],
    working: 'Paid in Pune: 90,00,000 × 3% = 2,70,000. Earned in Texas: 1,00,000 × 1% = 1,000 dollars = 90,000 rupees.',
    explanation: '₹ 1,80,000 net. As the debt lies inside the group, a rise of the dollar moves money from one company to the other. Leading helps the group as a whole only if it wants to hold dollars instead of rupees, and for this it pays the gap between the interest rates.',
    choices: [
      ['₹ 2,70,000', 'Looked at Pune alone.', 'Texas earns US $ 1,000 on the dollars that come early.', 'key'],
      ['₹ 3,60,000', 'Added the two sums of interest.', 'The interest earned in Texas is a gain for the group.'],
      ['₹ 7,20,000', 'Took the interest of a whole year.', 'The payment is three months early.'],
      '₹ 1,80,000',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'Two importers owe the same sum in dollars. The first sells its goods at prices printed in a catalogue for the whole year. The second sells petrol and changes its prices every morning, as all its rivals do. Which one needs a forward contract more?',
    hints: ['Which of them can pass a dearer dollar on?'],
    working: 'With fixed prices, a dearer dollar falls on the margin in full. With daily prices, it is passed on, and a covered firm would lose if the dollar and the prices fell.',
    explanation: 'The first one. What counts is the profit, and not the bill alone. For the second one, a full cover could even add risk.',
    choices: [
      'The first one, as it cannot pass a dearer dollar on',
      ['The second one, as its prices change every day', 'Took moving prices for a danger.', 'Here they move in the same direction as the cost and shelter the margin.', 'key'],
      ['Both alike, as they owe the same sum on the same day', 'Looked at the bill only.', 'The effect on the profit depends on the selling prices.'],
      ['Neither, as prices follow the dollar in the end', 'Forgot the time in between.', 'The catalogue holds for a year, and the bill is due before.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a sum in foreign money and four ways to cover it'),
  cardsLevel(T, 2, 'Cards: exposure, ways inside, ways outside'),
  questionLevel(T, 3, 'recognition', 'What is exposed, and which way is used', 10, 0.8, { templateIds: ['R18.is-the-sum-exposed', 'R18.which-way-of-covering', 'R18.match-the-words-of-exposure', 'R18.lead-or-lag'] }),
  questionLevel(T, 4, 'practice', 'First sums on open and covered positions', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Step by step through the money market', 8, 0.7, { templateIds: ['R18.rupees-fixed-by-a-forward-contract', 'R18.money-market-cover-of-a-payment', 'R18.money-market-cover-of-a-receipt', 'R18.cost-of-paying-early'], handwrittenIds: hwIds(T, 5) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Ways inside the firm', 10, 0.7, { templateIds: ['R18.open-sum-of-a-firm', 'R18.three-statements-on-ways-inside-the-firm', 'R18.tf-invoice-netting-matching', 'R18.lead-or-lag', 'R18.net-sum-of-one-company', 'R18.bill-in-two-currencies'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Ways outside the firm', 10, 0.7, { templateIds: ['R18.true-of-cover-from-outside', 'R18.money-market-cover-of-a-payment', 'R18.money-market-cover-of-a-receipt', 'R18.rupees-with-an-option', 'R18.forward-contract-in-hindsight'] }),
  questionLevel(T, 8, 'complex', 'Compare and advise', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Transaction exposure', definition: 'The risk that the worth of an agreed sum in foreign money changes before it is settled.' },
  { term: 'Open position', definition: 'Foreign money to be received or paid for which no rate has been fixed and which nothing offsets.' },
  { term: 'Currency of the invoice', definition: 'The money in which a bill is written. The side for which it is foreign bears the risk of the rate.' },
  { term: 'Price clause', definition: 'A term of a sale that changes the price, or shares the move, if the exchange rate goes beyond a stated limit.' },
  { term: 'Leading', definition: 'Settling a sum in foreign money before its due date.' },
  { term: 'Lagging', definition: 'Settling a sum in foreign money later than planned.' },
  { term: 'Netting', definition: 'Setting off mutual debts so that only the difference is paid.' },
  { term: 'Multilateral netting', definition: 'Netting among three or more companies through one pool, in which each company pays or gets one net sum.' },
  { term: 'Matching', definition: 'Using receipts in a currency to meet payments in the same currency.' },
  { term: 'Hedge', definition: 'A step or a contract that offsets the risk of a position.' },
  { term: 'Forward cover', definition: 'Fixing the exchange rate of a later receipt or payment by a forward contract with a bank.' },
  { term: 'Money market cover', definition: 'Fixing the rate of a later sum with a loan in one currency, a change at the spot rate and a deposit in the other. Also called a money market hedge.' },
  { term: 'Internal technique', definition: 'A way to lower exposure without a bank or an exchange, such as netting, matching or the choice of the currency.' },
  { term: 'External technique', definition: 'Cover through a contract with somebody else: a forward contract, a future, an option, a swap, or loans and deposits.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M16',
    unitTitle: 'Foreign exchange risk management',
    title: 'Transaction exposure: choosing the hedge',
    summary: 'What is exposed and from which day; gain or loss of an open position; the currency of the bill, price clauses and sharing of risk; leading, lagging and a discount for early payment; matching, and netting in a group; cover by a forward contract, in the money market and by an option for a payment and for a receipt; their comparison in rupees on the due date; and the choice for a firm.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
