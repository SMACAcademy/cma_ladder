/** R09 word templates: terms, which contract fits, what holds for agreements and for futures, and cases for advice. */
import type { Template } from '../api';
import { AGREEMENTS, FUTURES } from './R09.scenes';
import { classifyTemplate, fact, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item } from './R08.shared';

const TERMS: [string, string][] = [
  ['Buyer of a forward rate agreement', 'Party that is paid if the reference rate ends above the agreed rate'],
  ['Seller of a forward rate agreement', 'Party that is paid if the reference rate ends below the agreed rate'],
  ['3 × 9', 'Period that begins in three months and runs for six'],
  ['Settlement date', 'Day on which the period of the agreement begins and the difference is paid'],
  ['Forward rate', 'Rate for a later period that lies in the rates for two lengths of time'],
  ['Arbitrage', 'Profit without risk from two prices that do not fit together'],
  ['Tick', 'Smallest step in which a futures price can move'],
  ['Basis', 'Gap between a rate or price in the market and that of the futures contract'],
  ['Margin account', 'Account at which gains and losses of a futures contract are booked every day'],
  ['Conversion factor', 'Figure that makes bonds with different coupons comparable for delivery'],
  ['Cheapest to deliver', 'Bond with which the seller of a futures contract meets the duty at the lowest cost'],
  ['Accrued interest', 'Part of the next coupon that belongs to the time since the last one'],
];

type K = 'buy' | 'sell' | 'swap' | 'bond';
const FITS: Record<K, Category> = {
  buy: { label: 'Buy a forward rate agreement', means: 'This fits a single later loan whose rate might rise.', chosen: 'Took the need for that of a later borrower.' },
  sell: { label: 'Sell a forward rate agreement', means: 'This fits a single later deposit whose rate might fall.', chosen: 'Took the need for that of a later depositor.' },
  swap: { label: 'Pay fixed in an interest rate swap', means: 'This fits a loan that runs already, with a floating rate over many periods.', chosen: 'Took one period for a whole row of periods, or the reverse.' },
  bond: { label: 'Sell futures on Government bonds', means: 'This fits somebody who holds long bonds and fears a fall of their price.', chosen: 'Took interest on a sum for the price of a bond.' },
};
const CASES: Item<K>[] = [
  item('A jam maker will need ₹ 20 crore for six months when the fruit comes in, three months from now. It fears that rates will be higher by then.', 'buy', 'sell', 'One later loan, one period, and fear of a rise.'),
  item('A shipyard will bridge a gap of four months in autumn with a loan at the market rate of that day. It wants to know the cost now.', 'buy', 'swap', 'There is just one period, and it lies in the future.'),
  item('A toy importer knows that it must renew a loan for three months in May. Lower rates would be welcome, but a sure cost matters more.', 'buy', 'sell', 'The renewal in May is a later loan. An agreement bought today fixes its rate.'),
  item('A sugar trader has a credit line that is drawn next quarter for 90 days. Every point of interest eats into a thin margin.', 'buy', 'swap', 'One later borrowing of 90 days is to be fixed.'),
  item('A trust will be paid ₹ 15 crore in two months and will place it for six months. It fears that deposit rates will drop.', 'sell', 'buy', 'A later deposit suffers if rates fall. The seller of the agreement is paid in this case.'),
  item('A college collects fees in June and places the money until December. It would like to know in March what the deposit will bring.', 'sell', 'buy', 'The college is a later lender for one period.'),
  item('A film studio sells its rights for a sum that is due in five months. The money will then wait three months for the next film. The studio wants a sure yield on it.', 'sell', 'buy', 'Placing money later means fear of a fall in rates.'),
  item('A cooperative will get a tax refund in a month and has no use for it until next season. Its treasurer thinks that rates have peaked.', 'sell', 'bond', 'The sum will be placed later, and a fall of rates would hurt.'),
  item('A bottling plant pays the three-month rate on a loan that has four years to run. It would like the same interest in every quarter.', 'swap', 'buy', 'Sixteen periods are to be fixed. A swap does this in one contract.'),
  item('A housing company has just drawn a loan for seven years at a floating rate. Its rents are fixed for the same time.', 'swap', 'buy', 'Many periods lie ahead, starting now.'),
  item('A cold chain firm has a floating rate loan until 2031, with interest set every six months. It does not want to deal anew for each period.', 'swap', 'buy', 'One contract for all periods is a swap.'),
  item('An insurer holds Government bonds of ten years. It must sell a part of them in two months and fears a rise in yields until then.', 'bond', 'sell', 'If yields rise, the bonds fall, and so do the futures that were sold.'),
  item('A bank keeps a large stock of long Government bonds. For the week of the budget it wants shelter from a fall of their price, without selling them.', 'bond', 'swap', 'A short hedge in bond futures is quickly made and quickly closed.'),
  item('A dealer has bought old Government bonds and needs some weeks to find buyers. Its fear is a fall of the whole bond market.', 'bond', 'sell', 'The worth of the stock moves with the futures price.'),
];

const ABOUT_AGREEMENTS: Fact[] = [
  fact('The buyer of a forward rate agreement is paid if the reference rate is above the agreed rate.', 'The buyer of a forward rate agreement is paid if the reference rate is below the agreed rate.', 'The buyer mostly has a loan ahead. A higher rate makes this loan dearer, and the payment makes up for it.'),
  fact('In a forward rate agreement, the notional amount is not lent.', 'In a forward rate agreement, the seller lends the notional amount to the buyer.', 'Only the difference in interest is paid. The loan can come from any lender.'),
  fact('The settlement sum is mostly paid at the start of the period, and is therefore discounted.', 'The settlement sum is mostly paid at the start of the period, and is therefore not discounted.', 'The interest that it makes good would be due only at the end of the period.'),
  fact('The settlement sum is discounted at the reference rate of the settlement date.', 'The settlement sum is discounted at the rate that was agreed at the start.', 'At this rate the sum can be placed until the end of the period, and then makes up the difference exactly.'),
  fact('A 2 × 8 agreement covers a period of six months.', 'A 2 × 8 agreement covers a period of eight months.', 'The first figure tells when the period begins, the second when it ends, both counted from the day of the deal.'),
  fact('With a forward rate agreement, a borrower also gives up the gain from a fall in rates.', 'With a forward rate agreement, a borrower keeps the gain from a fall in rates.', 'If rates fall, the borrower pays the seller. For a one-sided shelter there are options such as caps.'),
  fact('A forward rate agreement fixes the reference rate, and not the margin of the lender.', 'A forward rate agreement fixes the reference rate and the margin of the lender.', 'The margin depends on the standing of the borrower. It is settled in the loan.'),
  fact('A forward rate agreement is made between two parties, in the sum and for the dates that they need.', 'A forward rate agreement is traded on an exchange, with standard sums and dates.', 'This is a strength compared with futures. The price of it is the risk that the other party fails.'),
  fact('If the agreed rate is below the fair forward rate, a riskless profit starts with buying the agreement.', 'If the agreed rate is below the fair forward rate, a riskless profit starts with selling the agreement.', 'Buy what is too cheap: borrow for the short time, lend for the long time, and fix the renewal of the loan.'),
  fact('With level rates for all times, the fair forward rate at simple interest is slightly below them.', 'With level rates for all times, the fair forward rate at simple interest is slightly above them.', 'Interest of the first stretch earns interest in the second one, so a slightly lower rate is enough.'),
  fact('If the rate for nine months is clearly above that for three months, the forward rate for the six months between is higher than both.', 'If the rate for nine months is clearly above that for three months, the forward rate for the six months between lies between the two.', 'The later stretch has to pull the average up, so it must lie above it.'),
  fact('A chain of forward rate agreements for all later periods works much like an interest rate swap.', 'A chain of forward rate agreements for all later periods works much like a cap.', 'All of them bind both sides. A cap gives a right for which a premium is paid.'),
];
const ABOUT_FUTURES: Fact[] = [
  fact('The price of a futures contract on a short rate falls when the rate rises.', 'The price of a futures contract on a short rate rises when the rate rises.', 'The price is quoted as 100 less the rate.'),
  fact('To hedge a later loan, a borrower sells futures on a short rate.', 'To hedge a later loan, a borrower buys futures on a short rate.', 'If rates rise, the price falls, and the seller buys back cheaper. This gain makes up for the dearer loan.'),
  fact('A price of 93.20 stands for a yearly rate of 6.80%.', 'A price of 93.20 stands for a yearly rate of 7.20%.', 'Take the price from 100: 100 − 93.20 is 6.80.'),
  fact('Gains and losses on futures are booked to the margin account every day.', 'Gains and losses on futures are paid only when the contract ends.', 'So a hedge can call for cash long before the loan is drawn.'),
  fact('A loan for six months needs about twice as many three-month contracts as a loan of the same size for three months.', 'A loan for six months needs just as many three-month contracts as a loan of the same size for three months.', 'A point of interest costs twice as much over twice the time.'),
  fact('If the reference rate and the rate in the futures price meet on the last day, a full hedge brings the rate of the first futures price.', 'If the reference rate on the last day is the same as on the first, a full hedge is sure to bring the rate of the first futures price.', 'What stays open is the gap between the two rates on the last day. This is basis risk.'),
  fact('In a bond futures contract with a basket of bonds, the seller chooses which bond to deliver.', 'In a bond futures contract with a basket of bonds, the buyer chooses which bond is delivered.', 'The seller picks the one that costs least. The futures price follows this bond.'),
  fact('A bond with a coupon above the notional one has a conversion factor above 1.', 'A bond with a coupon above the notional one has a conversion factor below 1.', 'The factor is the worth of one rupee of face value at the notional yield.'),
  fact('On delivery, the buyer of bond futures pays futures price × conversion factor, plus accrued interest.', 'On delivery, the buyer of bond futures pays futures price × conversion factor, less accrued interest.', 'The next coupon goes to the buyer in full, so the seller is paid for the days up to delivery.'),
  fact('A holder of long bonds who fears rising yields sells bond futures.', 'A holder of long bonds who fears rising yields buys bond futures.', 'Bonds and futures fall together. The gain on the contracts sold makes up for the loss on the bonds.'),
  fact('Futures come in standard sizes, so a hedge of an odd sum leaves a small part open or too much covered.', 'Futures can be made for any sum, so a hedge fits to the rupee.', 'Only whole contracts can be dealt in. Sums and dates made to measure are the strength of agreements with a bank.'),
  fact('A clearing house stands between buyer and seller of a futures contract.', 'The buyer of a futures contract bears the risk that this very seller fails.', 'With daily margins, the clearing house keeps the risk of failure small. An agreement with a bank lacks this.'),
];

const words: Template[] = [
  matchTemplate({ id: 'R09.match-terms-of-rate-contracts', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Sort the terms first: agreement with a bank, or contract on an exchange?'] }) as Template,
  classifyTemplate({ id: 'R09.which-contract-fits-the-need', conceptId: 'c4', difficulty: 'easy', cats: FITS, items: CASES, ask: 'Which step fits this need?', hints: ['Loan, deposit or bond? One period or many?'] }) as Template,
  statementsTemplate({ id: 'R09.three-statements-on-forward-rate-agreements', conceptId: 'c3', difficulty: 'medium', about: 'forward rate agreements', facts: ABOUT_AGREEMENTS, hints: ['Think of a buyer who will need a loan: when does this party want to be paid?'] }) as Template,
  statementsTemplate({ id: 'R09.three-statements-on-futures', conceptId: 'c6', difficulty: 'medium', about: 'futures on interest rates and bonds', facts: ABOUT_FUTURES, hints: ['Price and rate move in opposite ways. Who gains when rates rise?'] }) as Template,
  tfTemplate({ id: 'R09.tf-futures-on-rates', conceptId: 'c7', difficulty: 'medium', facts: ABOUT_FUTURES, hints: ['Think of the price: 100 less the rate, or the price of a bond.'] }) as Template,
  sceneTemplate({ id: 'R09.advice-on-forward-rate-agreements', conceptId: 'c4', difficulty: 'complex', scenes: AGREEMENTS, hints: ['What does the loan or deposit cost or bring, and what does the agreement add?'] }) as Template,
  sceneTemplate({ id: 'R09.advice-on-hedges-with-futures', conceptId: 'c7', difficulty: 'complex', scenes: FUTURES, hints: ['Compare the futures contract with the loan or the bonds: size, dates, rate and cash.'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
