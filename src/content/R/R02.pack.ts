/**
 * R02 Forwards and futures: features, margins and pricing: the topic pack. Derivatives and their users, forward against
 * futures, basis, cost of carry with and without income, arbitrage in both directions, margin accounts and settlement.
 */
import { arbitrage, fairPrice, growSimple, marginAccount } from '@/engine/markets/futures';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { meetingAtTheEnd } from './R02.drawing';

const T = 'R02';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Derivatives and who uses them', oneLiner: 'Their value hangs on another price. Hedgers, speculators and arbitrageurs meet there.', links: ['c2'] },
  { id: 'c2', title: 'Forward against futures', oneLiner: 'Private and made to measure, or standard, on an exchange, settled daily.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Basis, contango and backwardation', oneLiner: 'Futures price less spot price. The gap runs to nil by the day of delivery.', links: ['c4'] },
  { id: 'c4', title: 'Fair price by the cost of carry', oneLiner: 'Price of today plus interest until delivery.', links: ['c3', 'c5', 'c6'] },
  { id: 'c5', title: 'Income and storage', oneLiner: 'Dividends lower the futures price, storage raises it.', links: ['c4'] },
  { id: 'c6', title: 'Arbitrage in both directions', oneLiner: 'Futures too dear: buy the share, sell futures. Too cheap: the other way round.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'Margins and marking to market', oneLiner: 'Gains and losses are booked every evening. A call fills up to the initial margin.', links: ['c2', 'c8'] },
  { id: 'c8', title: 'Expiry and the value of a contract', oneLiner: 'Cash or delivery at the end. Before it, a contract has a value that moves.', links: ['c4', 'c7'] },
];

// ---------------------------------------------------------------- the worked figures

export const CASE = { spot: 500, rate: 8, months: 3, dividend: 6 } as const;
export const FAIR = fairPrice(CASE.spot, growSimple(CASE.rate, CASE.months));
export const TRADES = { dear: arbitrage(518, FAIR), cheap: arbitrage(505, FAIR) };
export const ACCOUNT = { side: 'long', start: 510, prices: [498, 485, 492], units: 200, initial: 15_000, keep: 11_000 } as const;
export const DAYS = marginAccount(ACCOUNT.side, ACCOUNT.start, ACCOUNT.prices, ACCOUNT.units, ACCOUNT.initial, ACCOUNT.keep);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A share without a dividend costs ₹ 1,000. Interest is 12% a year. Analysts expect the share to stand at ₹ 1,150 in six months. What is the fair price of futures for six months?',
    conventions: ['Interest is simple, and months count as twelfths of a year. Ignore margins, tax and dealing costs.'],
    hints: ['What does it cost to buy the share now and to hold it?'],
    working: '₹ 1,000 + ₹ 1,000 × 12% × 6 ÷ 12 = ₹ 1,060.',
    explanation: '₹ 1,060. The forecast plays no part: at ₹ 1,150, everybody would buy the share with a loan and sell the futures.',
    choices: [
      ['₹ 1,150', 'Took the forecast for the futures price.', 'The price comes from what holding the share costs.', 'key'],
      '₹ 1,060',
      ['₹ 1,120', 'Added the interest of a whole year.', 'The money is tied up for six months.'],
      ['₹ 940', 'Took the interest off.', 'Holding costs money, so the later price is higher.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A margin account has an initial margin of ₹ 40,000 and a maintenance margin of ₹ 30,000. After a loss, the balance is ₹ 28,000. How much has to be paid in?',
    hints: ['Up to which of the two margins is the account filled?'],
    working: '₹ 28,000 is below ₹ 30,000, so a call comes. ₹ 40,000 − ₹ 28,000 = ₹ 12,000.',
    explanation: '₹ 12,000. The maintenance margin sets off the call, and the initial margin has to be reached.',
    choices: [
      ['₹ 2,000', 'Filled up to the maintenance margin.', 'It is only the line that sets off the call.', 'key'],
      ['Nothing, as money is left', 'Waited for an empty account.', 'The call comes as soon as the balance is below ₹ 30,000.'],
      '₹ 12,000',
      ['₹ 10,000', 'Took the gap between the two margins.', 'The balance has fallen further than that.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'example',
    title: 'A price for later, agreed today',
    md: [
      'A **derivative** is a contract whose value hangs on another price, its **underlying**: a share, an index, a currency, a rate or a commodity. The four basic kinds are forwards, futures, options and swaps.',
      'With a forward or with futures, one side agrees to **buy** (it is **long**) and the other to **sell** (it is **short**). What one side gains, the other loses.',
      '- **Hedgers** have a risk from their business and pass it on.',
      '- **Speculators** take a risk on for the hope of a gain. They only put up a margin, so gains and losses are large for the money used.',
      '- **Arbitrageurs** buy cheap and sell dear at the same moment. They pull prices back into line.',
    ].join('\n'),
    table: {
      caption: 'Forward and futures',
      head: ['Point', 'Forward', 'Futures'],
      rows: [
        ['Contract', 'Private, any size and date', 'Standard lots and dates, on an exchange'],
        ['Other side', 'The partner: credit risk', 'The clearing corporation'],
        ['Money on the way', 'None as a rule', 'Margin, and gains and losses every day'],
        ['Early end', 'Only if the partner agrees', 'By the opposite trade at any time'],
        ['Fit to the need', 'Exact', 'Not always, so a basis risk is left'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: the cost of carry',
    md: [
      'A share costs ₹ 500, no dividend is due, and interest is 8% a year. You want the share in three months. You could borrow ₹ 500 and buy it today. In three months you owe 500 × (1 + 8% × 3 ÷ 12) = ₹ 510. So futures should also cost **₹ 510**.',
      '**Continuous compounding:** price × e^(rate × time) = 500 × e^0.02 = 500 × 1.0202 = ₹ 510.10. Exams give the value of e.',
      '**An income in money:** a dividend of ₹ 6 just before delivery goes to the holder of the share: 510 − 6 = **₹ 504**. If it comes earlier, bring it to today, take it off the price, and let the rest grow.',
      '**An income as a rate:** an index stands at 20,000, interest is 9%, the dividend yield 3%, and four months are left. 20,000 × e^((0.09 − 0.03) × 4 ÷ 12) = 20,000 × 1.0202 = **20,404**.',
      '**Goods:** storage and insurance are added to the interest. This gives an upper limit only, as many users keep goods because they need them at hand (**convenience yield**).',
      'What people expect of the price does not enter anywhere.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: arbitrage in both directions',
    md: [
      'The fair price is ₹ 510. **Buy what is too cheap, sell what is too dear**, both at the same moment. Nobody needs own money, and the direction of the share does not matter.',
      'The second trade needs a holder who lends the share. Dealing costs and a higher rate for loans make a **band** around the fair price. Inside it, no trade pays.',
    ].join('\n'),
    table: {
      caption: 'Per share, in three months',
      head: ['Step', 'Futures at ₹ 518', 'Futures at ₹ 505'],
      rows: [
        ['Verdict', 'Too dear', 'Too cheap'],
        ['Today', 'Borrow ₹ 500, buy the share, sell futures', 'Borrow the share and sell it, lend ₹ 500, buy futures'],
        ['On delivery', 'Hand over the share, take ₹ 518', 'Get ₹ 510 back, pay ₹ 505 for the share'],
        ['Then', 'Repay ₹ 510', 'Give the share back'],
        ['**Left for sure**', '**₹ 8**', '**₹ 5**'],
      ],
    },
  },
  { type: 'diagram', svg: meetingAtTheEnd, alt: 'Prices from today to the day of delivery. The spot price is a level line. Futures in contango start above it, futures in backwardation below it. Both lines run into the spot price on the day of delivery.' },
  {
    type: 'steps',
    title: 'A margin account, day by day',
    steps: [
      { title: 'The start', md: 'You buy futures for 200 shares at ₹ 510. The initial margin is ₹ 15,000, the maintenance margin ₹ 11,000.' },
      { title: 'Day 1: ₹ 498', md: 'Loss: 12 × 200 = ₹ 2,400. Balance: ₹ 12,600. This is above ₹ 11,000, so nothing has to be paid.' },
      { title: 'Day 2: ₹ 485', md: 'Loss: 13 × 200 = ₹ 2,600. Balance: ₹ 10,000. This is below ₹ 11,000: a **margin call**. The account is filled up to the **initial** margin, so ₹ 5,000 is paid in.' },
      { title: 'Day 3: ₹ 492', md: 'Gain: 7 × 200 = ₹ 1,400. Balance: ₹ 16,400.' },
      { title: 'A check', md: 'From ₹ 510 to ₹ 492 you lost 18 × 200 = ₹ 3,600 in all. 15,000 + 5,000 − 3,600 = ₹ 16,400.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**How dangerous are futures?**',
      'The margin is a deposit and **not** the most you can lose. In the account above, the contract is worth ₹ 1,02,000 and the margin only ₹ 15,000. A fall of 15% takes the whole margin, and any further fall has to be paid on top.',
      'A seller is worse off still: a price can climb without an end. Calls have to be met at once, or the broker closes the position at the price of the moment.',
      'The regulator SEBI found that 93% of individual traders lost money in futures and options on shares and indices in the three years to March 2024. So this topic explains how the contracts work. It is no invitation to trade in them.',
      '',
      '**The end of a contract**',
      '- **Basis** = futures price − spot price. Some books turn it round, so state which one you use. Above nil it is called **contango**, below nil **backwardation**. On the last day it is nil (**convergence**).',
      '- **Close it early:** the opposite trade ends the position. Most futures end like this.',
      '- **Keep it until expiry:** in India, futures on an **index** are then settled in **cash**, and futures on a single **share** by **delivery** of the shares (position in December 2026). The buyer has to bring the whole price, not only the margin.',
      '- **Final price:** since 7 December 2026 it rests on the average price, weighted by volume, of the last 30 minutes of normal trading in the shares. Lot sizes, expiry days and such rules change often, so look up the current ones before a real trade.',
      '',
      '**Value on the way.** A forward at the fair price is worth nil on its first day. Later it is worth to the buyer: (new forward price − agreed price), discounted from the delivery. To the seller it is worth the same with the opposite sign.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is the futures price no forecast?**',
      'Suppose everybody is sure that the share will climb from ₹ 500 to ₹ 560 in three months. Would futures stand at ₹ 560? Then you could borrow, buy the share for ₹ 500, sell futures at ₹ 560 and repay ₹ 510. ₹ 50 for nothing. All would do so, and it would push the futures down and the share up.',
      'So the good news goes into the price of **today**. The futures price follows it at a distance: the cost of carry.',
      'For goods that cannot be stored, such as fresh milk or onions of the next harvest, this bridge is missing. There, the futures price does speak of what people expect.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Derivative', 'A contract whose value hangs on another price, the underlying.', 'Futures on a share, an index, copper or the dollar.', 'Taking a share itself for a derivative.'),
  card('c1', 'Three users of futures', 'Hedgers pass a risk on, speculators take one on, arbitrageurs use a gap between two prices.', 'A farmer, a gambler on cotton, a dealer who buys and sells at once.', 'Calling everybody who sells futures a hedger.'),
  card('c1', 'Lever of a margin', 'Move of the price ÷ margin rate = return on the money put up.', '3% ÷ 15% = 20%, up or down.', 'Seeing the gains only.'),
  card('c2', 'Forward or futures?', 'Forward: private, exact, one payment at the end, credit risk. Futures: standard, margins, daily settlement, clearing corporation.', 'Odd sum and date: forward.', 'Expecting to sell a forward on an exchange.'),
  card('c2', 'What does the clearing corporation do?', 'It is the buyer to each seller and the seller to each buyer, and it calls for margins.', 'If a trader fails, the other side is still paid.', 'Thinking that it bets on prices.'),
  card('c3', 'Basis', 'Futures price − spot price. State it, as some turn it round.', '₹ 518 − ₹ 500 = +₹ 18.', 'Mixing both ways in one answer.'),
  card('c3', 'Contango and backwardation', 'Contango: futures above spot. Backwardation: futures below spot.', 'Costs of holding, or goods that are scarce now.', '“Contango means that prices will climb.”'),
  card('c3', 'Convergence', 'On the last day, futures price and spot price meet.', 'A gap could be used at once.', 'Expecting a basis on the last day.'),
  card('c4', 'Fair futures price without income', 'Spot price × (1 + rate × time), or spot price × e^(rate × time).', '500 at 8% for three months: 510, or 510.10.', 'Using the expected price.'),
  card('c4', 'Implied repo rate', 'Return fixed by buying the share and selling futures: (futures ÷ spot − 1), brought to a year.', '500 and 518 for three months: 3.6% × 4 = 14.4%.', 'Leaving it at the rate of three months.'),
  card('c5', 'Fair price with a dividend', '(Spot price − dividend brought to today) × growth until delivery.', '500, ₹ 6 at the end, 8%, three months: 504.', 'Adding the dividend.'),
  card('c5', 'Fair index futures', 'Index × e^((rate − dividend yield) × time).', '20,000 × 1.0202 = 20,404.', 'Adding the yield to the rate.'),
  card('c5', 'Goods in store', 'Storage and insurance raise the upper limit of the futures price. The use of goods at hand can hold it lower.', 'Copper: price + interest + rent + insurance.', 'Taking the limit for the exact price.'),
  card('c6', 'Futures too dear: what to do?', 'Borrow, buy the share, sell futures. Deliver at the end and repay.', '518 against 510: ₹ 8 for sure.', 'Selling the futures without buying the share.'),
  card('c6', 'Futures too cheap: what to do?', 'Borrow the share and sell it, lend the money, buy futures. Give the share back at the end.', '505 against 510: ₹ 5 for sure.', 'Forgetting that someone must lend the share.'),
  card('c6', 'Why can a small gap last?', 'Costs of dealing, two rates of interest and short sales that are hard to do.', 'Gap ₹ 3, costs ₹ 5: nobody acts.', 'Calling every gap an arbitrage.'),
  card('c7', 'Initial and maintenance margin', 'Initial: put up at the start. Maintenance: if the balance falls below it, a call comes.', '15,000 and 11,000.', 'Filling up to the maintenance margin.'),
  card('c7', 'Marking to market', 'Every evening, gains and losses are booked at the closing price.', 'Bought at 510, close 498, 200 shares: −₹ 2,400.', 'Waiting for expiry.'),
  card('c7', 'Price that brings a margin call', 'Buyer: start − (initial − maintenance) ÷ units. Seller: start + the same.', '510 − 4,000 ÷ 200 = ₹ 490.', 'Dividing the whole margin.'),
  card('c8', 'End of index and stock futures in India', 'Index: cash. Single shares: delivery, if held until expiry (December 2026).', 'A lot of shares worth ₹ 6 lakh: the whole sum has to be paid.', 'Taking the margin for the price.'),
  card('c8', 'What do shares bought by futures cost in all?', 'The agreed price. They are paid at the last price, and the daily results make up the gap.', 'Agreed 415, last 435: pays 435, had a gain of 20.', 'Expecting to pay 415 on delivery.'),
  card('c8', 'Value of an old forward to the buyer', '(New forward price − agreed price) ÷ growth until delivery.', '(88 − 86), discounted.', 'Forgetting to discount.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'An exporter will receive 2,34,000 euros on 19 August. The firm wants to know the amount in rupees today and has no cash to spare for daily payments. Which contract fits best?',
    hints: ['Odd sum, odd date, no daily cash.'],
    working: 'A forward is made for exactly this sum and day, and nothing is paid before the end.',
    explanation: 'A forward with a bank. The price for it: the firm relies on the bank and is bound.',
    choices: [
      ['Futures on the euro', 'Left out lots, dates and daily settlement.', 'Futures come in standard lots, and losses are paid every day.', 'key'],
      ['An option to sell euros, bought from a bank', 'Left out the premium.', 'It would cost cash today, and the exact amount in rupees would stay open.'],
      'A forward sale to a bank',
      ['No contract, as rates even out over time', 'Took a hope for a hedge.', 'There is one payment on one day.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The spot price of a metal is ₹ 700 a kilogram, and futures for three months stand at ₹ 670. Interest is 8% a year. Users are short of the metal at present. What explains the price best?',
    hints: ['Who could close the gap, and would they?'],
    working: 'A holder could sell the metal now and buy it back by futures. Users who need it at once will not do so.',
    explanation: 'The use of having the metal at hand is worth more than interest and storage. This is a case of backwardation.',
    choices: [
      ['Traders are sure that the metal will cost ₹ 670 in three months', 'Took futures for a forecast.', 'The price of today is high because the metal is needed now.', 'key'],
      ['The futures are wrong, as they must stand above the spot price', 'Took contango for a law.', 'It holds only if there are goods that somebody can spare.'],
      ['Interest lowers the futures price', 'Turned the effect of interest round.', 'Interest alone would lift futures above ₹ 700.'],
      'Having the metal at hand is worth a lot just now',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A share costs ₹ 400. A dividend of ₹ 10 will be paid on the last day before delivery of the futures for six months. Interest is 10% a year. The futures stand at ₹ 412. What should an arbitrageur do?',
    conventions: ['Interest is simple, and months count as twelfths of a year. Ignore margins, tax and dealing costs.'],
    hints: ['Fair price = 400 + interest − dividend.'],
    working: 'Fair price: 400 + 400 × 10% × 6 ÷ 12 − 10 = ₹ 410. The futures cost ₹ 2 more.',
    explanation: 'Buy the share with a loan and sell the futures. On delivery: 412 + 10 − 420 = ₹ 2 for sure.',
    choices: [
      ['Sell the share short and buy the futures, for a gain of ₹ 8', 'Left out the dividend.', 'With it, the fair price is ₹ 410 and not ₹ 420.', 'key'],
      'Buy the share and sell the futures, for a gain of ₹ 2',
      ['Buy the share and sell the futures, for a gain of ₹ 12', 'Left out interest and dividend.', 'The loan costs ₹ 20, and the dividend brings ₹ 10.'],
      ['Nothing, as the futures are priced fairly', 'Slipped in the fair price.', 'It is ₹ 410.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A trader has cash of ₹ 1 lakh and buys futures worth ₹ 8 lakh, with a margin of 12% that is kept fixed. The maintenance margin is 9% of the first contract value. At which fall of the price is the last rupee gone, if every call is met?',
    conventions: ['All cash is used for the margin and for the calls. Leave out charges.'],
    hints: ['The whole cash of ₹ 1 lakh can be lost on ₹ 8 lakh.'],
    working: '₹ 1,00,000 ÷ ₹ 8,00,000 = 12.5%.',
    explanation: 'After a fall of 12.5% all the cash is lost. And the trader is closed out even earlier: a call that cannot be met comes before.',
    choices: [
      ['3%', 'Took the gap between the two margins.', 'This fall brings the first call, and ₹ 4,000 is still in the pocket.', 'key'],
      ['100%, as shares can fall to nil', 'Thought of shares that are fully paid.', 'Here eight times the own money is at work.'],
      '12.5%',
      ['12%', 'Counted the first margin only.', '₹ 4,000 is left for a call.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A fund agreed three months ago to sell gold forward at ₹ 70,000 per ten grams. Today, forwards for the same day of delivery stand at ₹ 72,040. What is left of the time makes money grow by the factor 1.02. What is the old contract worth to the fund, per ten grams?',
    hints: ['The fund could buy forward today and so close its position.'],
    working: '(70,000 − 72,040) ÷ 1.02 = −2,040 ÷ 1.02 = −₹ 2,000.',
    explanation: 'It is a burden of ₹ 2,000. The fund has to sell for ₹ 2,040 less than others get now, but only on the day of delivery.',
    choices: [
      ['+₹ 2,000', 'Took the side of the buyer.', 'The fund sells, and the price has climbed.', 'key'],
      '−₹ 2,000',
      ['−₹ 2,040', 'Did not discount.', 'The loss falls due on the day of delivery.'],
      ['Nil, as a forward costs nothing', 'Kept the value of the first day.', 'Since then the market has moved.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a price for later'),
  cardsLevel(T, 2, 'Cards: contracts, prices, margins'),
  questionLevel(T, 3, 'recognition', 'Contracts, users and terms', 10, 0.8, { templateIds: ['R02.true-of-derivatives', 'R02.who-is-at-work', 'R02.which-contract-is-this', 'R02.match-the-term'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['R02.basis-and-its-name', 'R02.fair-price-with-simple-interest', 'R02.result-of-a-futures-position'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Fair prices', 8, 0.7, { templateIds: ['R02.fair-price-with-continuous-interest', 'R02.fair-price-with-a-dividend', 'R02.fair-index-futures-with-a-yield', 'R02.rate-hidden-in-the-price'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Forward, futures and basis', 10, 0.7, { templateIds: ['R02.tf-forward-against-futures', 'R02.true-of-the-basis', 'R02.three-statements-on-margins'] }),
  questionLevel(T, 7, 'medium', 'Margins and delivery', 8, 0.7, { templateIds: ['R02.size-of-the-margin-call', 'R02.return-on-the-margin', 'R02.what-the-delivered-shares-cost'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Arbitrage, accounts and old contracts', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Derivative', definition: 'A contract whose value hangs on the price of something else.' },
  { term: 'Underlying', definition: 'The share, index, currency, rate or commodity on which a derivative is based.' },
  { term: 'Forward', definition: 'A private contract to buy or sell something on a later day at a price fixed today.' },
  { term: 'Futures', definition: 'A standard contract of the same kind on an exchange, with margins and daily settlement.' },
  { term: 'Long and short', definition: 'Long: has agreed to buy and gains if the price climbs. Short: has agreed to sell and gains if it falls.' },
  { term: 'Spot price', definition: 'The price for delivery now.' },
  { term: 'Basis', definition: 'The futures price less the spot price. Some books turn the difference round.' },
  { term: 'Contango', definition: 'A market in which futures stand above the spot price.' },
  { term: 'Backwardation', definition: 'A market in which futures stand below the spot price.' },
  { term: 'Cost of carry', definition: 'What it costs to hold the underlying until delivery: interest and storage, less its income.' },
  { term: 'Convenience yield', definition: 'The use of having goods at hand, which can hold futures below the cost of carry.' },
  { term: 'Cash-and-carry arbitrage', definition: 'Buying the underlying with a loan and selling futures that are too dear. The reverse trade is made if they are too cheap.' },
  { term: 'Implied repo rate', definition: 'The yearly return fixed by buying the underlying and selling futures at the same moment.' },
  { term: 'Initial margin', definition: 'The security that buyer and seller put up when futures are traded.' },
  { term: 'Maintenance margin', definition: 'The balance below which a margin call comes.' },
  { term: 'Marking to market', definition: 'The daily booking of gains and losses at the closing price.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M13',
    unitTitle: 'Financial derivatives for risk management',
    title: 'Forwards and futures: features, margins and pricing',
    summary: 'What derivatives are and who uses them, forward against futures, basis, contango and backwardation, the fair price by the cost of carry with simple and continuous interest, dividends, yields and storage, arbitrage in both directions, margin accounts day by day, and settlement at expiry.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
