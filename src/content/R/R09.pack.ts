/**
 * R09 Forward rate agreements and interest rate futures: the topic pack. Names and sides, the forward rate, the settlement,
 * hedges of a loan and a deposit, riskless profit from a wrong rate, futures on short rates, and futures on bonds.
 */
import { contractsFor, costOfDelivery, forwardSimple, settlementSum, tickWorth } from '@/engine/markets/rateContracts';
import { formatRupees } from '@/engine/math/money';
import { roundTo, toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { costPicture, timePicture } from './R09.drawing';

const T = 'R09';
const CR = 1_00_00_000;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const rs = (x: number) => formatRupees(roundTo(Math.abs(x), 0));
const n2 = (x: number) => toDecimals(x, 2);

const concepts: Concept[] = [
  { id: 'c1', title: 'Forward rate agreements: names and sides', oneLiner: '3 × 9: starts in three months, ends after nine. The buyer is paid after a rise.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'The forward rate in two spot rates', oneLiner: 'One long step has to bring as much as two short ones.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'The settlement sum', oneLiner: 'Difference in interest, discounted at the reference rate, paid at the start.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Fixing a later loan or deposit', oneLiner: 'Agreed rate + margin of the lender: known today, whatever comes.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Profit from a wrong rate', oneLiner: 'Buy the agreement if it is too cheap, sell it if it is too dear, and close the gap in time.', links: ['c2'] },
  { id: 'c6', title: 'Futures on short rates', oneLiner: 'Price = 100 − rate. When rates rise, the price falls and the seller gains.', links: ['c7'] },
  { id: 'c7', title: 'Hedging with futures: number and basis', oneLiner: 'Fit sum and time. What stays open is the gap between two rates.', links: ['c4', 'c6'] },
  { id: 'c8', title: 'Bond futures', oneLiner: 'A factor makes bonds comparable. The seller delivers the one that costs least.', links: ['c6', 'c7'] },
];

// ---------------------------------------------------------------- the worked examples

const SUM = 20 * CR;
export const FAIR = forwardSimple(6.6, 0.25, 7.2, 0.75);
const AGREED = 7.45;
const MARGIN = 0.8;
export const UP = settlementSum(SUM, 8.4, AGREED, 0.5);
export const DOWN = settlementSum(SUM, 6.4, AGREED, 0.5);
const half = (rate: number) => (SUM * rate) / 200;
export const COST = [half(8.4 + MARGIN) - half(8.4 - AGREED), half(6.4 + MARGIN) + half(AGREED - 6.4)] as const;

export const TICK = tickWorth(CR, 3);
export const NUMBER = contractsFor(SUM, 6, CR, 3);
export const GAIN = NUMBER * 90 * TICK;
export const HEDGED = half(8.4 + MARGIN) - GAIN;
export const DELIVERY = [costOfDelivery(95.1, 98.4, 0.9612), costOfDelivery(102.9, 98.4, 1.042)] as const;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A firm has sold a 6 × 9 agreement at 7%. On the settlement date the reference rate is 6%. What happens?',
    hints: ['Whom does the agreement pay after a fall?'],
    working: 'The rate is below the agreed one, so the seller is paid: 1% for three months, discounted at 6%.',
    explanation: 'The firm is paid today, at the start of the period. It has probably sold to fix the interest on a deposit, which now brings only 6%.',
    choices: [
      ['The firm pays today, as the seller always pays when rates move', 'Took the seller for a payer in every case.', 'The seller pays after a rise only.', 'key'],
      ['The firm is paid in three months, when the period has ended', 'Placed the payment at the end.', 'It is made at the start, and is discounted for this reason.'],
      'The firm is paid today, and the sum is discounted at 6%',
      ['The firm is paid today, and the sum is discounted at 7%', 'Used the agreed rate.', 'Money can be placed at 6% on this day.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A mill will borrow ₹ 10 crore for nine months. Futures stand for ₹ 1 crore over three months. What does a full hedge look like?',
    hints: ['Fit the sum, then the time, then the side.'],
    working: '10 ÷ 1 = 10. 9 ÷ 3 = 3. 10 × 3 = 30. If rates rise, the price falls, which helps the seller.',
    explanation: 'The mill sells 30 contracts. Over nine months, a point of interest costs three times as much as over three months.',
    choices: [
      ['Sell 10 contracts', 'Forgot the time.', 'A contract makes good a rise for three months only.', 'key'],
      'Sell 30 contracts',
      ['Buy 30 contracts', 'Took the wrong side.', 'If rates rise, the price falls. Whoever bought would lose twice.'],
      ['Buy 10 contracts', 'Took the wrong side and forgot the time.', 'A later borrower sells, here three contracts for each crore.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Fix today what a later loan will cost**',
      'A biscuit maker will need ₹ 20 crore in three months, for six months. What if rates are higher by then? In a **forward rate agreement** it fixes a rate with a bank today. On the day when the loan starts, the two compare the agreed rate with the **reference rate** and settle the difference. The loan itself can come from any lender.',
      '- **The name:** 3 × 9 starts in three months and ends after nine. So it covers **six** months.',
      '- **The buyer** is paid if the reference rate is **above** the agreed rate, and pays if it is below. Later borrowers buy, later depositors sell.',
      '- **No choice, no premium:** both sides are bound. A borrower also gives up the gain from a fall.',
      '',
      '**Which rate is fair?**',
      'Money for nine months can be had in one long step, or in a step of three months and a second one of six. Both ways must cost the same: **(1 + long rate × time) = (1 + short rate × time) × (1 + forward rate × time)**.',
      '',
      '**The settlement**',
      'Difference in interest = sum × (reference rate − agreed rate) × time. It would be needed at the end of the period but is paid at the **start**. So it is divided by 1 + **reference rate** × time.',
      '',
      '**A wrong rate is a gift.** If the agreement is too cheap: buy it, borrow for the short time, lend for the long time. If it is too dear, do the reverse. Such deals soon push the rate back into line.',
    ].join('\n'),
  },
  { type: 'diagram', svg: timePicture(), alt: 'A line of time for a 3 × 9 agreement. Today the rate is agreed and nothing is paid. After three months the difference is discounted and settled. The six months from month 3 to month 9 are covered. After nine months the interest on the loan falls due.' },
  {
    type: 'example',
    title: 'Worked example: one loan, two outcomes',
    md: [
      'Satluj Biscuits will borrow ₹ 20 crore in three months, for six months, at the reference rate + 0.80%. Money costs 6.60% a year for three months and 7.20% for nine months. A bank sells a 3 × 9 agreement at 7.45%. Interest is simple, and months count as twelfths of a year.',
      '',
      `**Fair rate:** (1 + 7.20% × ¾) ÷ (1 + 6.60% × ¼) = 1.054 ÷ 1.0165 = 1.036891. This is ${toDecimals(FAIR / 2, 4)}% for six months, or **${n2(FAIR)}% a year**. The bank asks a little more, which is its pay.`,
      '**Cost fixed today:** 7.45% + 0.80% = **8.25%**.',
      '',
      `**The rate rises to 8.40%:** ₹ 20 crore × 0.95% × ½ = ₹ 9,50,000 at the end. Discounted: 9,50,000 ÷ 1.042 = **${rs(UP)}**, paid by the bank.`,
      `**The rate falls to 6.40%:** ₹ 20 crore × 1.05% × ½ = ₹ 10,50,000 at the end. Discounted: 10,50,000 ÷ 1.032 = **${rs(DOWN)}**, paid by Satluj Biscuits.`,
      '',
      'In both cases the loan costs 8.25% a year. The table shows it at the end of the period.',
    ].join('\n'),
    table: {
      caption: 'Interest for six months (₹)',
      head: ['Item', 'Rate rises to 8.40%', 'Rate falls to 6.40%'],
      rows: [
        ['Interest to the lender', rs(half(9.2)).slice(2), rs(half(7.2)).slice(2)],
        ['Agreement', `−${rs(half(0.95)).slice(2)}`, `+${rs(half(1.05)).slice(2)}`],
        ['**Cost in all**', `**${rs(COST[0]).slice(2)}**`, `**${rs(COST[1]).slice(2)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why is the settlement discounted at the reference rate, and not at the agreed one?**',
      'The buyer gets the money today but needs it in six months, when the interest on the loan is due. What can be done with it until then? It can be placed, or it can make the loan smaller. In both cases it earns the rate **of this day**, and this is the reference rate.',
      '',
      'So the sum is cut to the size that grows back to the full difference. If it were discounted at the agreed rate, the hedge would miss by a little in each direction.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The same idea on an exchange: futures**',
      'Futures on a short rate are quoted as **100 − rate**. A price of 92.60 stands for 7.40%. If rates rise, the price falls. So **later borrowers sell, and later depositors buy**: the reverse of forward rate agreements.',
      '- **Worth of a tick:** a move of 0.01 is worth contract size × 0.01% × time.',
      '- **Number of contracts:** (sum ÷ contract size) × (months of the loan ÷ months of the contract).',
      '- **Basis:** the reference rate and the rate in the futures price need not be equal on the day of closing. This gap stays with the hedger.',
      '- **Daily margin:** losses are paid in cash every day, long before the cheaper loan makes up for them.',
      '',
      '**Futures on bonds**',
      'They are made for a **notional bond**. In many markets the seller may deliver any bond of a basket. A **conversion factor**, the worth of ₹ 1 of face value at the notional yield, makes them comparable.',
      '- **The buyer pays** futures price × factor + accrued interest.',
      '- **Cost for the seller** = price of the bond − futures price × factor. The bond with the lowest cost is the **cheapest to deliver**, and the futures price follows it.',
      '- **Holders of bonds sell** these futures if they fear rising yields.',
      '- Contracts can also be settled in cash, as futures on Government bonds in India are (December 2026). Then nobody hands over a bond. There, one contract stands for 2,000 bonds of ₹ 100, so a move of ₹ 1 in the price is worth ₹ 2,000.',
      '',
      'Margins and pricing of futures in general belong to the topic “Forwards and futures: features, margins and pricing”.',
    ].join('\n'),
  },
  { type: 'diagram', svg: costPicture(AGREED, MARGIN), alt: 'Cost of the loan against the reference rate on the settlement date. Without the agreement the cost is a line that rises with the reference rate. With the agreement it is a level line at 8.25%. Above a reference rate of 7.45% the agreement helps, below it the loan alone would have been cheaper.' },
  {
    type: 'example',
    title: 'Worked example: the same loan with futures',
    md: [
      'Satluj Biscuits could also use futures on the three-month rate, ₹ 1 crore each, now at 92.60. This stands for 7.40%, so it aims at 7.40% + 0.80% = 8.20%.',
      '',
      `**Tick:** ₹ 1 crore × 0.01% × ¼ = **₹ ${TICK}**. **Contracts:** 20 × (6 ÷ 3) = **${NUMBER}**, to be sold.`,
      `**Three months later** the reference rate is 8.40%, and the futures stand at 91.70. The price has fallen by 90 ticks: ${NUMBER} × 90 × ₹ ${TICK} = **${rs(GAIN)}** gain.`,
      `**Cost:** ₹ 92,00,000 − ${rs(GAIN)} = **${rs(HEDGED)}**, or 8.30% a year.`,
      '**Why not 8.20%?** The futures price stood for 8.30% on that day, and the reference rate was 8.40%. This basis of 0.10% was not covered.',
      '',
      '**And with bonds?** Futures stand at 98.40. Two bonds may be delivered. The seller compares price − 98.40 × factor. Bond Q costs less to deliver, although its price is higher.',
    ].join('\n'),
    table: {
      caption: 'Cost of delivery for ₹ 100 of face value',
      head: ['Bond', 'Price (₹)', 'Factor', 'Futures price × factor (₹)', 'Cost (₹)'],
      rows: [['P', '95.10', '0.9612', n2(98.4 * 0.9612), n2(DELIVERY[0])], ['Q', '102.90', '1.0420', n2(98.4 * 1.042), `**${n2(DELIVERY[1])}**`]],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Forward rate agreement', 'Two parties fix a rate for a later period and settle the difference to the reference rate. No loan is made.', 'Agreed 7.45%, reference rate 8.40%: the seller pays.', 'Thinking that the bank lends the notional amount.'),
  card('c1', 'Reading 3 × 9', 'Starts after 3 months, ends after 9 months, covers 6 months.', '6 × 12 covers six months too.', 'Taking the second figure for the length.'),
  card('c1', 'Who buys, who sells?', 'Later borrowers buy. Later depositors sell.', 'A trust that will place money in June sells.', 'Believing that shelter always means buying.'),
  card('c1', 'Two rates in a quote', 'The bank buys at the lower and sells at the higher rate.', '7.20% – 7.28%: a borrower pays 7.28%.', 'Taking the better rate for the customer.'),
  card('c2', 'Fair forward rate', '((1 + long rate × time) ÷ (1 + short rate × time) − 1) ÷ time between.', '(1.054 ÷ 1.0165 − 1) × 2 = 7.38%.', 'Taking the average of the two rates.'),
  card('c2', 'Rising and falling rates', 'Long rate clearly above the short one: forward rate above both. Below it: forward rate below both.', '6.60% and 7.20% give 7.38%.', 'Placing it between the two.'),
  card('c3', 'Settlement sum', 'Sum × (reference rate − agreed rate) × time ÷ (1 + reference rate × time).', '9,50,000 ÷ 1.042 = ₹ 9,11,708.', 'Discounting at the agreed rate.'),
  card('c3', 'When is it paid?', 'At the start of the period, as a rule.', '3 × 9: after three months.', 'Waiting for the end of the period.'),
  card('c4', 'Cost of a loan fixed ahead', 'Agreed rate + margin of the lender.', '7.45% + 0.80% = 8.25%.', 'Forgetting the margin.'),
  card('c4', 'Yield of a deposit fixed ahead', 'Agreed rate − what the deposit brings below the reference rate.', '7.20% − 0.40% = 6.80%.', 'Taking the agreed rate as it is.'),
  card('c4', 'After a fall of rates', 'The buyer pays, but its loan is cheaper by as much.', 'Pays 1.05%, saves 1.05%.', 'Calling the agreement a mistake.'),
  card('c5', 'Agreement too cheap', 'Buy it, borrow short, lend long.', 'Fair 7.38%, quoted 7.00%.', 'Lending short, which leaves the wrong period open.'),
  card('c5', 'Agreement too dear', 'Sell it, borrow long, lend short.', 'Fair 7.38%, quoted 7.90%.', 'Forgetting that costs of dealing may eat up a small gap.'),
  card('c6', 'Price of a rate contract', '100 − yearly rate in per cent.', '92.60 stands for 7.40%.', 'Expecting the price to rise with the rate.'),
  card('c6', 'Worth of a tick', 'Contract size × 0.01% × months ÷ 12.', '₹ 1 crore, three months: ₹ 250.', 'Taking a full year.'),
  card('c6', 'Side in futures', 'Fear of rising rates: sell. Fear of falling rates: buy.', 'A later borrower sells.', 'Copying the side from a forward rate agreement.'),
  card('c7', 'Number of contracts', '(Sum ÷ contract size) × (months of the loan ÷ months of the contract).', '20 × 2 = 40 contracts.', 'Fitting the sum and forgetting the time.'),
  card('c7', 'Cost with futures', 'Reference rate + margin − gain on the futures, in per cent a year.', '9.20% − 0.90% = 8.30%.', 'Taking the rate of the first day for sure.'),
  card('c7', 'Agreement or futures?', 'Agreement: made to measure, risk of the bank. Futures: standard size, clearing house, daily margin, basis.', '₹ 7.3 crore for 100 days: agreement.', 'Calling one of them better in every case.'),
  card('c8', 'Conversion factor', 'Worth of ₹ 1 of face value at the notional yield.', '6% bond at 7%: below 1.', 'Dividing the two coupons.'),
  card('c8', 'Payment on delivery', 'Futures price × factor + accrued interest.', '98.40 × 1.042 + 1.50 = ₹ 104.03.', 'Taking the accrued interest off.'),
  card('c8', 'Cheapest to deliver', 'Lowest price − futures price × factor.', '0.37 beats 0.52.', 'Picking the lowest price.'),
  card('c8', 'Hedge of bonds', 'Sell (face value ÷ contract size) × factor contracts, if the bond is the cheapest to deliver.', '204 × 1.25 = 255.', 'Dividing by the factor.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A firm bought a 3 × 6 agreement on ₹ 12 crore at 7.0%. When the time comes, it needs only ₹ 8 crore. The reference rate has fallen to 5.5%, and the firm borrows without a margin. What does its loan cost a year, with the settlement? Reckon at the end of the period.',
    hints: ['The settlement is due on ₹ 12 crore, the loan is for ₹ 8 crore.'],
    working: 'Loan: 5.5% on 8. Agreement: 1.5% on 12, which is 2.25% on 8. Together 7.75%.',
    explanation: '7.75%. The agreement was larger than the need. One third of it was a bet on rising rates, and it was lost.',
    choices: [
      ['7.0%, as this is the rate that was agreed', 'Overlooked that the sums differ.', 'The rate is fixed only for a loan as large as the agreement.', 'key'],
      ['6.5%, as a third of the shelter falls away', 'Turned the effect round.', 'The firm has to pay on more than it borrows, so its cost goes up.'],
      '7.75%, as it pays 1.5% on a sum larger than the loan',
      ['4.0%, as rates have fallen by 1.5% in between', 'Took the payment for a gain.', 'After a fall the buyer has to pay.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'All rates are 8% a year, for any length of time, with simple interest. A bank quotes a 6 × 12 agreement at 8% as well. Is this fair?',
    hints: ['Compare one step of a year with two steps of half a year.'],
    working: '1.08 ÷ 1.04 = 1.038462. 3.8462% × 2 = 7.69%.',
    explanation: 'No, the fair rate is 7.69%. In two steps, the interest of the first half-year earns interest in the second. So the second step needs a lower rate to reach the same end.',
    choices: [
      ['Yes, as level rates for all times mean the same forward rate', 'Left out interest on interest.', '1.04 × 1.04 = 1.0816, which is more than 1.08.', 'key'],
      ['No, the fair rate is 8.16%, as interest earns interest', 'Went in the wrong direction.', 'This is the rate for a year from two half-years at 8%. The second half must be lower to end at 8%.'],
      'No, the fair rate is 7.69%, as interest earns interest',
      ['No, the fair rate is 4%, as only half a year is covered', 'Gave the rate for half a year.', 'Rates are quoted for a year.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A treasurer finds that a 3 × 9 agreement is quoted at 6.9%, while the fair rate is 7.4%. The treasurer buys it and lends ₹ 10 crore for nine months with money borrowed for three. Before the three months are over, the bank that sold the agreement fails. What is left of the riskless profit?',
    hints: ['Which part of the plan was fixed by the agreement?'],
    working: 'Lent until month 9 at a fixed rate. Borrowed until month 3 only. The rate of the renewal was to be fixed by the agreement.',
    explanation: 'It has become a bet on low rates. If the reference rate is high in month 3, the renewed loan may cost more than the long deposit brings. “Without risk” always means: as long as all parties pay.',
    choices: [
      ['All of it, as the long deposit goes on at its fixed rate', 'Looked at the deposit only.', 'The loan has to be renewed at a rate that is open now.', 'key'],
      ['None of it, as the deposit and the loan have ended too', 'Tied three contracts together.', 'Deposit and loan are with other parties and go on.'],
      ['Half of it, as one of two banks has met its duties', 'Invented a share.', 'The result now depends on the rate in month 3, and can be a gain or a loss.'],
      'It is open, as the renewal of the loan is no longer fixed',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A dealer expects the gap between two futures months on the same Government bond to become smaller. The dealer buys 20 contracts of the near month at ₹ 97.20 and sells 20 of the far month at ₹ 97.95. Later, both are closed at ₹ 97.65 and ₹ 98.10. One contract stands for 2,000 bonds. What is the result?',
    hints: ['Work out each month on its own. In which of them does a higher price help?'],
    working: 'Near month, bought: 97.65 − 97.20 = +0.45. Far month, sold: 97.95 − 98.10 = −0.15. Together 0.30 × 2,000 × 20 = 12,000.',
    explanation: 'A gain of ₹ 12,000. The gap has shrunk from ₹ 0.75 to ₹ 0.45, and only this counts. A move of both prices by the same amount would have brought nothing.',
    choices: [
      ['A gain of ₹ 18,000', 'Counted the near month only.', 'The far month was sold and has risen, which costs ₹ 6,000.', 'key'],
      ['A gain of ₹ 24,000', 'Added both rises.', 'A higher price is a loss for the month that was sold.'],
      ['A loss of ₹ 12,000', 'Turned both sides round.', 'The near month was bought, and it has risen by more.'],
      'A gain of ₹ 12,000',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A borrower sold futures at 93.00 to hedge a loan. On the day of the loan, the futures stand at 92.10. The reference rate is 7.7%, and the loan carries no margin. Which statement is right?',
    hints: ['Cost = reference rate − gain. Then compare it with the rate in the first price.'],
    working: 'Gain: 0.90. Cost: 7.7% − 0.9% = 6.8%. Aim: 100 − 93.00 = 7.0%. Rate in the last price: 7.9%.',
    explanation: 'The loan costs 6.8%, a little less than the aim. The reference rate was 0.2% below the rate in the futures price, and this time the basis has helped.',
    choices: [
      ['It costs 7.0%, as this was fixed by the first price', 'Took the aim for the result.', 'This holds only if both rates meet on the last day.', 'key'],
      ['It costs 8.6%, as the seller loses when the price falls', 'Turned the result round.', 'The seller gains from a fall.'],
      'It costs 6.8%, as the basis has moved in its favour',
      ['It costs 7.7%, as futures do not change the loan', 'Left out the gain.', 'The loan costs 7.7%, but 0.9% came in from the futures.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Futures stand at 100.00. Bond K costs ₹ 92.50 and has a factor of 0.9200. Bond L costs ₹ 108.30 and has a factor of 1.0800. Shortly before delivery, a large new issue of bond L makes its price fall to ₹ 107.90, while all else stays. What should the seller do?',
    hints: ['Work out the cost of delivery for both bonds, before and after.'],
    working: 'K: 92.50 − 92.00 = 0.50. L: 108.30 − 108.00 = 0.30, then 107.90 − 108.00 = −0.10.',
    explanation: 'Deliver L. It was the cheapest before, and now it even leaves a gain of ₹ 0.10. A negative cost will not last: others will buy L and sell futures until the gap is closed.',
    choices: [
      ['Deliver K, as its price is lower by more than ₹ 15', 'Compared the prices alone.', 'For K the seller also gets ₹ 16 less.', 'key'],
      ['Deliver K, as L has lost worth for the buyer', 'Looked at the side of the buyer.', 'The buyer has to take any bond of the basket.'],
      ['Deliver either, as the factors make both equal', 'Took the factor for exact.', 'It makes bonds comparable, but market prices differ from it.'],
      'Deliver L, which now even leaves a small gain',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: fix the rate of a later loan'),
  cardsLevel(T, 2, 'Cards: agreements, futures and bonds'),
  questionLevel(T, 3, 'recognition', 'Names, sides and prices', 10, 0.8, { templateIds: ['R09.match-terms-of-rate-contracts', 'R09.read-the-name-of-an-agreement', 'R09.which-contract-fits-the-need', 'R09.what-a-futures-price-says'] }),
  questionLevel(T, 4, 'practice', 'First sums on rates and ticks', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'From the forward rate to the settlement', 8, 0.7, { templateIds: ['R09.forward-rate-out-of-two-rates', 'R09.cost-of-a-short-loan-with-an-agreement', 'R09.settlement-sum-of-an-agreement', 'R09.interest-on-a-deposit-fixed-ahead'], handwrittenIds: hwIds(T, 1) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Agreements at work', 10, 0.7, { templateIds: ['R09.settlement-sum-of-an-agreement', 'R09.three-statements-on-forward-rate-agreements', 'R09.interest-on-a-deposit-fixed-ahead', 'R09.one-long-loan-or-two-short-ones', 'R09.forward-rate-out-of-two-rates'] }),
  questionLevel(T, 7, 'medium', 'Futures on rates and bonds', 10, 0.7, { templateIds: ['R09.result-of-a-position-in-rate-futures', 'R09.contracts-for-a-hedge', 'R09.three-statements-on-futures', 'R09.what-the-buyer-pays-for-a-delivered-bond', 'R09.conversion-factor-of-a-bond', 'R09.tf-futures-on-rates'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 3, 5, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Forward rate agreement', definition: 'A contract in which two parties fix an interest rate for a later period and settle the difference to the reference rate, without lending the notional amount.' },
  { term: 'Forward rate', definition: 'The rate for a later period that makes one long step and two shorter steps bring the same.' },
  { term: 'Spot rate', definition: 'The rate for money that is lent from today on, for a given length of time.' },
  { term: 'Settlement date', definition: 'The day on which the difference under a contract is worked out and paid.' },
  { term: 'Settlement sum', definition: 'The difference in interest under a forward rate agreement, discounted to the start of its period.' },
  { term: 'Arbitrage', definition: 'Making a profit without risk and without own money from prices that do not fit together.' },
  { term: 'Interest rate futures', definition: 'Standard contracts on an exchange whose price follows a short rate or the price of bonds.' },
  { term: 'Tick', definition: 'The smallest step in which a futures price can move.' },
  { term: 'Basis', definition: 'The difference between a rate or price in the market and the one in a futures contract.' },
  { term: 'Margin account', definition: 'The account in which security for a futures position is held and gains and losses are booked every day.' },
  { term: 'Cross hedge', definition: 'A hedge with a contract on another rate or asset than the one that is to be protected.' },
  { term: 'Notional bond', definition: 'The model bond with a fixed coupon for which a bond futures contract is made.' },
  { term: 'Conversion factor', definition: 'The worth of ₹ 1 of face value of a bond at the yield of the notional bond.' },
  { term: 'Accrued interest', definition: 'The part of the next coupon that belongs to the time since the last coupon.' },
  { term: 'Cheapest-to-deliver bond', definition: 'The bond with the lowest cost of delivery for the seller of a futures contract: price less futures price times conversion factor.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M13',
    unitTitle: 'Financial derivatives for risk management',
    title: 'Forward rate agreements and interest rate futures',
    summary: 'Forward rate agreements with their names, sides and quotes; the forward rate that lies in two spot rates; the settlement sum and its discount; fixing the rate of a later loan or deposit; riskless profit from a wrong rate; futures on short rates with price, tick, number of contracts and basis; and bond futures with conversion factor, payment on delivery and the cheapest bond to deliver.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
