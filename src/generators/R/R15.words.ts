/** R15 word templates: adding or taking off points, contracts for a purpose, statements on forward rates and covered arbitrage, slips. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R15.shared';

type Do = 'add' | 'off' | 'first' | 'none';
const DOING: Record<Do, Category> = {
  add: { label: 'Add them: the base currency is at a premium', means: 'The first figure would have to be the smaller one, or the base currency dearer for later delivery.', chosen: 'Chose to add.' },
  off: { label: 'Take them off: the base currency is at a discount', means: 'The first figure would have to be the larger one, or the base currency cheaper for later delivery.', chosen: 'Chose to take off.' },
  first: { label: 'Add to the bid and take off from the ask', means: 'This would make the spread narrower, or even turn bid and ask round. Both sides always move in the same direction.', chosen: 'Moved the two sides in opposite directions.' },
  none: { label: 'Nothing: these are outright rates already', means: 'The figures would have to be full rates such as 92.8000 and 93.0500.', chosen: 'Took points for full rates.' },
};
const POINTS: Item<Do>[] = [
  item('Spot ₹ per US $: bid 92.3000, ask 92.4000. Three months: 6,200/6,900 points.', 'add', 'off', 'The points rise from left to right.'),
  item('Spot ₹ per £: bid 121.5000, ask 121.8000. One month: 1,150/1,400 points.', 'add', 'first', 'The points rise, so both sides go up and the spread becomes wider.'),
  item('Spot ₹ per €: bid 104.2000, ask 104.4500. Six months: 24,000/25,500 points.', 'add', 'off', 'The smaller figure stands first.'),
  item('Spot US $ per €: bid 1.1400, ask 1.1415. Three months: 55/62 points.', 'add', 'off', 'The points rise: the euro costs more dollars for later delivery.'),
  item('A bank says: “The pound is at a premium of 45 to 52 paise against the rupee for two months.” The spot quotation is in rupees for a pound.', 'add', 'off', 'The base currency is dearer for later delivery.'),
  item('Spot ¥ per US $: bid 150.2000, ask 150.3000. Three months: 11,200/10,900 points.', 'off', 'add', 'The points fall from left to right: the dollar costs fewer yen later.'),
  item('Spot CHF per US $: bid 0.8200, ask 0.8212. Six months: 160/148 points.', 'off', 'add', 'The larger figure stands first.'),
  item('Spot US $ per ₹ 100: bid 1.0820, ask 1.0835. Three months: 74/66 points.', 'off', 'add', 'The points fall. Here the rupee is the base currency, and it is at a discount.'),
  item('Spot S $ per US $: bid 1.2950, ask 1.2962. One month: 24/20 points.', 'off', 'first', 'The points fall, so both sides go down and the spread becomes wider.'),
  item('A newspaper writes that the Turkish lira is at a forward discount against the rupee. The spot quotation is in rupees for a lira.', 'off', 'add', 'The base currency is cheaper for later delivery.'),
  item('Spot ₹ per US $: bid 92.3000, ask 92.4000. Three months: bid 92.9200, ask 93.0900.', 'none', 'add', 'These are full rates, close to the spot rate.'),
  item('Spot US $ per £: bid 1.3200, ask 1.3215. Six months: bid 1.3172, ask 1.3191.', 'none', 'off', 'The figures have the size of the spot rate. The pound is at a discount, but nothing has to be worked out.'),
  item('Spot ₹ per ¥ 100: bid 61.2000, ask 61.4000. Six months: bid 63.0500, ask 63.3500.', 'none', 'add', 'A price of 63 rupees for 100 yen is an outright rate.'),
];

type Way = 'spot' | 'fixed' | 'period' | 'right';
const WAYS: Record<Way, Category> = {
  spot: { label: 'A spot deal', means: 'The money would have to be due now.', chosen: 'Chose a spot deal.' },
  fixed: { label: 'A forward contract for a fixed day', means: 'Sum and day would have to be certain.', chosen: 'Chose a contract for a fixed day.' },
  period: { label: 'A forward contract with an option on the day', means: 'The sum would have to be certain, but the day only within a few weeks.', chosen: 'Chose an open day.' },
  right: { label: 'A currency option', means: 'It would have to be doubtful whether there will be a payment at all.', chosen: 'Chose a right.' },
};
const NEEDS: Item<Way>[] = [
  item('A bill for machines is due today, and the dollars must be bought.', 'spot', 'fixed', 'There is no later day to be covered.'),
  item('An exporter finds US $ 60,000 in its account this morning and wants rupees.', 'spot', 'period', 'The dollars are there.'),
  item('A publisher has to pay US $ 40,000 on 15 July for printing rights, as the contract says.', 'fixed', 'period', 'Sum and day are certain, so the bank can quote its best forward rate.'),
  item('A bank deposit of € 2,00,000 falls due in Paris on 30 September and will be brought home on this day.', 'fixed', 'right', 'Neither sum nor day is in doubt.'),
  item('A dollar loan is repaid by an instalment of US $ 1,25,000 on 1 December.', 'fixed', 'period', 'The day stands in the loan contract.'),
  item('A buyer in Lyon will pay € 80,000 on arrival of the goods, some time in the second half of May.', 'period', 'fixed', 'The buyer will pay in any case. Only the day depends on the ship.'),
  item('A ship will bring steel in August. The bill of £ 1,40,000 is payable when it is unloaded.', 'period', 'right', 'The sum is certain, the day is not.'),
  item('Customers abroad always pay within the first three weeks of a month, but never on the same day. The sum is known.', 'period', 'fixed', 'A period of three weeks covers each possible day.'),
  item('An insurer will settle an agreed claim of US $ 95,000 “between 5 and 25 October”.', 'period', 'spot', 'The claim is agreed. The day lies within a period.'),
  item('A builder has made an offer in dirhams for a bridge. The decision will fall in three months.', 'right', 'fixed', 'If another firm wins, there will be nothing to deliver. A forward contract would bind all the same.'),
  item('A film studio may buy rights for US $ 5,00,000 if its lenders agree in June.', 'right', 'period', 'It is open whether the dollars will ever be needed.'),
  item('A firm has offered to buy a competitor in Oslo, and the owners have two months to answer.', 'right', 'fixed', 'The payment depends on the answer.'),
];

const FORWARD: Fact[] = [
  fact('Forward points are added to the spot rate if they rise from left to right.', 'Forward points are taken off the spot rate if they rise from left to right.', 'Adding rising points makes the forward spread wider than the spot spread, as it has to be.'),
  fact('An outright rate is the full forward rate at which a bank deals.', 'An outright rate is the gap between forward rate and spot rate.', 'The gap is called points, swap points or forward margin.'),
  fact('A forward rate below the spot rate shows a discount of the base currency.', 'A forward rate below the spot rate shows a premium of the base currency.', 'A later unit then costs less than one now.'),
  fact('After points are used in the right way, the forward spread is wider than the spot spread.', 'After points are used in the right way, the forward spread is narrower than the spot spread.', 'This is a quick check. If the spread has become narrower, the wrong sign was used.'),
  fact('The points come from two interest rates and are known on the day of the deal.', 'The points come from a vote of dealers about the later spot rate.', 'If they differed much from the two interest rates, dealers could gain without risk.'),
  fact('If the points of a currency are quoted for two and for three months, a day in between can be worked out from both.', 'Between the dates for which points are quoted, no forward contract is possible.', 'Banks spread the difference evenly over the days between the two dates.'),
  fact('With the rupee at higher interest than the dollar, the dollar costs more rupees forward than spot.', 'With the rupee at higher interest than the dollar, the dollar costs fewer rupees forward than spot.', 'Otherwise it would pay to borrow dollars, lend rupees and buy the dollars back forward.'),
  fact('Both sides of a quotation move in the same direction when points are used.', 'The bid is raised and the ask lowered when points are used.', 'The second would squeeze the spread, and could even put the bid above the ask.'),
];
const FAIR: Fact[] = [
  fact('The currency with the lower interest rate is at a forward premium.', 'The currency with the lower interest rate is at a forward discount.', 'What a holder loses in interest is made up by the better forward rate.'),
  fact('The fair forward rate is the spot rate times what a rupee grows to, divided by what a dollar grows to.', 'The fair forward rate is the spot rate times what a dollar grows to, divided by what a rupee grows to.', 'This is for a rate in rupees for one dollar. The rate goes with the currency that is the price.'),
  fact('For three months, a yearly rate of 8% counts as 2% if interest is simple.', 'For three months, a yearly rate of 8% counts as 8%, as rates are always yearly.', 'A quarter of a year brings a quarter of the interest.'),
  fact('If both interest rates are equal, the fair forward rate is the spot rate.', 'If both interest rates are equal, the fair forward rate lies above the spot rate.', 'Lending brings the same in both currencies, so no gap is needed.'),
  fact('If rupee interest rises and all else stays the same, the forward premium of the dollar grows.', 'If rupee interest rises and all else stays the same, the forward premium of the dollar shrinks.', 'The premium follows the gap between the two rates.'),
  fact('The premium in per cent a year is close to the difference of the two interest rates, but a little smaller.', 'The premium in per cent a year is the sum of the two interest rates.', 'Exactly, the difference is divided by what a dollar grows to.'),
  fact('A fair forward rate says at which rate nobody can gain without risk today.', 'A fair forward rate says which spot rate will be seen on the last day.', 'The later spot rate can be anywhere. Only the gap to today’s rates is fixed by interest.'),
  fact('From spot rate, forward rate and one interest rate, the other interest rate can be worked out.', 'From spot rate and forward rate alone, both interest rates can be worked out.', 'The two rates of exchange give the ratio of what both currencies grow to. One of the two must be known.'),
];
const CARRY: Fact[] = [
  fact('In covered interest arbitrage, the forward deal is made on the first day.', 'In covered interest arbitrage, the money is changed back at the spot rate of the last day.', 'The word “covered” means that the way back is fixed at the start.'),
  fact('The dealer sells forward the foreign money with its interest, and not only the sum that was changed.', 'The dealer sells forward the sum that was changed, and leaves the interest open.', 'Interest is known at the start, so it can and should be covered too.'),
  fact('If the forward bid lies above the fair forward rate, it pays to borrow rupees and lend dollars.', 'If the forward bid lies above the fair forward rate, it pays to borrow dollars and lend rupees.', 'Dollars are dear forward. So a dealer wants to have dollars to deliver then.'),
  fact('If the forward ask lies below the fair forward rate, it pays to borrow dollars and lend rupees.', 'If the forward ask lies below the fair forward rate, it pays to borrow rupees and lend dollars.', 'Dollars are cheap forward. So a dealer wants to pay back a loan in dollars then.'),
  fact('A higher interest rate abroad alone does not make covered lending abroad worthwhile.', 'A higher interest rate abroad always makes covered lending abroad worthwhile.', 'The forward discount can take away all that the interest brings.'),
  fact('Different rates for loans and deposits widen the range in which nobody gains.', 'Different rates for loans and deposits have no effect on covered arbitrage.', 'The dealer pays the loan rate and earns the deposit rate, so the gap must cover this too.'),
  fact('Covered interest arbitrage moves the spot rate, the forward rate and both interest rates towards each other’s fair level.', 'Covered interest arbitrage changes the forward rate only.', 'Dealers act in four markets: spot, forward, and lending in both currencies.'),
  fact('The gain of covered interest arbitrage can be worked out before the first deal.', 'The gain of covered interest arbitrage is known only on the last day.', 'All four rates are fixed on the first day. Only a partner that does not pay can spoil it.'),
];
const PERIOD: Fact[] = [
  fact('In a forward contract with an option on the day, the customer must deliver, but chooses the day within the period.', 'In a forward contract with an option on the day, the customer may give up the deal without cost.', 'Only the day is open. A right to walk away is a currency option, and it costs a premium.'),
  fact('If the currency is at a premium and the bank buys, it pays the rate for the first day of the period.', 'If the currency is at a premium and the bank buys, it pays the rate for the last day of the period.', 'The customer may deliver on the first day, when the currency is worth least.'),
  fact('If the currency is at a premium and the bank sells, it asks the rate for the last day of the period.', 'If the currency is at a premium and the bank sells, it asks the rate for the first day of the period.', 'The customer may wait until the last day, when the currency costs the bank most.'),
  fact('If the currency is at a discount and the bank buys, it takes off the discount up to the last day of the period.', 'If the currency is at a discount and the bank buys, it takes off the discount up to the first day only.', 'The currency is worth least on the last day, and the customer may choose it.'),
  fact('If the currency is at a discount and the bank sells, it takes off the discount up to the first day only.', 'If the currency is at a discount and the bank sells, it takes off the discount up to the last day.', 'The currency costs the bank most on the first day, and the customer may choose it.'),
  fact('The longer the period with an open day, the worse the rate for the customer.', 'The longer the period with an open day, the better the rate for the customer.', 'The bank must reckon with the worst day of a longer period.'),
  fact('A customer who knows the day exactly is better off with a contract for this day.', 'A customer who knows the day exactly is better off with an open day.', 'An open day costs something, as the bank takes the worse end of the period.'),
  fact('An open day costs no premium in cash. Its price is hidden in the rate.', 'An open day costs a premium in cash on the first day.', 'The bank simply quotes the rate of the end of the period that suits it.'),
];

const SLIPS: Scene[] = [
  { stem: 'Spot ₹ per US $: bid 92.3000, ask 92.4000. Three months: 6,200/6,900 points, one point being 0.0001. A clerk writes the forward quotation as bid 91.6800, ask 91.7100. What is wrong?', correct: 'Rising points are added: bid 92.9200, ask 93.0900', wrong: [err('The points must be exchanged: bid 91.6100, ask 91.7800', 'Kept the wrong sign.', 'Rising points are never taken off, in whatever order.', true), err('One point is 0.01: bid 154.3000, ask 161.4000', 'Took a point for a paisa.', 'The question says that one point is 0.0001.'), err('Nothing is wrong, as the dollar is at a discount', 'Misread the points.', 'The smaller figure stands first, so the dollar is at a premium.')], why: 'The clerk could have seen it from the spread: it shrank from 0.10 to 0.03. With the right sign it grows to 0.17.' },
  { stem: 'The dollar costs ₹ 90. Interest for one year is 8% on rupees and 4% on dollars. A student works out the fair forward rate as 90 × 1.04 ÷ 1.08 = ₹ 86.67. What is wrong?', correct: 'The rupee factor belongs on top: 90 × 1.08 ÷ 1.04 = ₹ 93.46', wrong: [err('The rates must be added: 90 × 1.12 = ₹ 100.80', 'Added the two rates.', 'The forward rate depends on their difference.', true), err('Interest must be left out, so the rate stays ₹ 90.00', 'Left out the interest.', 'At ₹ 90, everybody would borrow dollars and lend rupees.'), err('Nothing is wrong, as the currency with more interest falls', 'Turned the meaning round.', 'The rupee has more interest and is worth less forward. So a dollar costs more rupees, and not fewer.')], why: 'The rate is a price in rupees, so it moves with the rupee factor.' },
  { stem: 'Interest for six months is quoted as 8% a year for rupees and 4% a year for dollars. Spot is ₹ 90. A report gives a fair forward rate for six months of 90 × 1.08 ÷ 1.04 = ₹ 93.46. What is wrong?', correct: 'Half a year brings half the interest: 90 × 1.04 ÷ 1.02 = ₹ 91.76', wrong: [err('Half of the result must be taken: ₹ 46.73', 'Halved the rate of exchange.', 'The interest is halved, and not the price of a dollar.', true), err('The interest must be doubled: 90 × 1.16 ÷ 1.08 = ₹ 96.67', 'Went in the wrong direction.', 'Six months are half a year, and not two years.'), err('Nothing is wrong, as rates are always yearly', 'Overlooked the period.', 'A yearly rate has to be cut to the time for which the money is lent.')], why: 'The premium for six months is about half of the premium for a year.' },
  { stem: 'A bank lends dollars at 5% and takes them at 4%. It lends rupees at 9% and takes them at 8%. A dealer who wants to borrow rupees and lend dollars reckons with 8% and 5%. What is wrong?', correct: 'The dealer pays 9% on the loan and earns 4% on the deposit', wrong: [err('The dealer pays 8% on the loan and earns 4% on the deposit', 'Put one of the two right.', 'Rupees are borrowed at 9%. The bank takes deposits at 8%.', true), err('The dealer pays 9% on the loan and earns 5% on the deposit', 'Put one of the two right.', 'Dollars are taken at 4%. The bank lends them at 5%.'), err('Nothing is wrong, as the average of both rates counts', 'Chose the side of the bank.', 'A customer of the bank pays the higher and gets the lower rate.')], why: 'A bank earns from the gap between its two rates, as it does from bid and ask.' },
  { stem: 'A dealer borrows ₹ 90,00,000 for a year at 8%, buys US $ 1,00,000, lends them at 4% and sells US $ 1,00,000 forward. The forward rate is ₹ 94. What has been left open?', correct: 'The interest of US $ 4,000 is not covered and bears the risk of the rate', wrong: [err('The loan of ₹ 90,00,000 should have been covered by a forward deal', 'Covered the wrong side.', 'The loan is in rupees and is paid back in rupees.', true), err('The purchase of the dollars should have been made forward as well', 'Mixed up spot and forward.', 'The dollars are needed now, as they are lent now.'), err('Nothing, as the whole sum that was changed has been sold forward', 'Forgot the interest.', 'US $ 1,04,000 comes back.')], why: 'The deposit returns US $ 1,04,000. All of it can be sold forward on the first day.' },
  { stem: 'An exporter may deliver dollars on any day of the third month. The dollar is at a premium: ₹ 0.40 for two months and ₹ 0.62 for three months. The exporter expects spot + ₹ 0.62. What is wrong?', correct: 'The bank adds ₹ 0.40 only, as delivery may come after two months', wrong: [err('The bank adds ₹ 0.51, the average of both dates', 'Took the average.', 'The bank does not bet on the middle. It covers itself against the worst day.', true), err('The bank adds ₹ 1.02, as both periods are passed', 'Added both premiums.', 'The premium for three months includes that for two.'), err('Nothing is wrong, as the third month ends after three months', 'Reckoned with the last day.', 'The exporter may come on the first day of the period, when a dollar is worth less to the bank.')], why: 'For a purchase at a premium, the bank gives the premium up to the first possible day.' },
  { stem: 'Spot is ₹ 90 for a dollar. Rupees bring 8% a year, dollars 4%. A bank asks ₹ 92.50 for a dollar in one year. A dealer borrows rupees, buys dollars and lends them. What is wrong?', correct: 'The forward dollar is cheap, so dollars should be borrowed and rupees lent', wrong: [err('The dealer should wait and sell the dollars at the spot rate of the last day', 'Left the way back open.', 'This would be a bet on the later rate.', true), err('Nothing can be gained at all, as rupees bring more interest', 'Looked at the interest rates only.', 'The forward rate must be compared with the fair one of ₹ 93.46.'), err('Nothing is wrong, as dollars will cost more in a year than now', 'Compared with the spot rate only.', 'They cost less than the interest rates call for. Lending dollars loses against lending rupees.')], why: 'Fair would be 90 × 1.08 ÷ 1.04 = ₹ 93.46. The bank asks less, so dollars are bought forward and not sold.' },
  { stem: 'The forward premium of the dollar is 3% a year. Rupee interest is 7%, dollar interest 4%. A newspaper writes: “Lending in rupees brings 3% more, so money should flow to India.” What is wrong?', correct: 'If the way back is covered, the premium takes the 3% away', wrong: [err('The premium comes on top, so 6% more are earned', 'Added the premium.', 'A foreign lender must buy dollars back at the dearer forward rate.', true), err('Lending in dollars brings 3% more', 'Turned the interest rates round.', '7% on rupees is more than 4% on dollars.'), err('Nothing is wrong, as 7% is more than 4%', 'Forgot the way back.', 'The foreign lender wants dollars at the end.')], why: 'Without cover, the higher interest is earned only if the rupee does not fall. This is a risk and no gift.' },
];

const TERMS: [string, string][] = [
  ['Forward points', 'Gap between forward rate and spot rate'],
  ['Outright forward rate', 'Full rate for delivery on a later day'],
  ['Fair forward rate', 'Rate at which nobody gains by borrowing, lending and covering'],
  ['Covered', 'The way back into the first currency is fixed today'],
  ['Loan rate', 'What a bank asks from a borrower'],
  ['Deposit rate', 'What a bank pays to a lender'],
  ['Option on the day', 'Delivery on any day of an agreed period'],
  ['Broken date', 'Delivery on a day between two dates that are usually quoted'],
  ['Implied interest rate', 'Rate that is hidden in spot and forward rate'],
  ['Premium', 'Base currency dearer for later delivery'],
  ['Discount', 'Base currency cheaper for later delivery'],
];

const all: Template[] = [
  classifyTemplate({ id: 'R15.add-or-take-off', conceptId: 'c2', difficulty: 'easy', cats: DOING, items: POINTS, ask: 'How is the forward quotation found?', hints: ['Compare the first figure with the second.', 'The forward spread has to be wider than the spot spread.'], conventions: ['Bid and ask are the rates of the bank. One point is 0.0001 of the quotation.'] }),
  tfTemplate({ id: 'R15.tf-points', conceptId: 'c1', difficulty: 'easy', facts: FORWARD, hints: ['Try it with spot 90.00 to 90.10 and points of 0.20 and 0.25.'] }),
  matchTemplate({ id: 'R15.match-terms-of-forwards', conceptId: 'c1', difficulty: 'easy', intro: 'Match the terms with their meanings.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the terms that you are sure of.'] }),
  classifyTemplate({ id: 'R15.which-contract-fits', conceptId: 'c7', difficulty: 'easy', cats: WAYS, items: NEEDS, ask: 'Which contract fits?', hints: ['Is the sum certain? Is the day certain?'] }),
  factTemplate({ id: 'R15.true-of-the-fair-rate', conceptId: 'c3', difficulty: 'medium', about: 'interest rates and forward rates', facts: FAIR, hints: ['Think of ₹ 90 for a dollar, 8% on rupees and 4% on dollars.'] }),
  statementsTemplate({ id: 'R15.three-statements-on-covered-arbitrage', conceptId: 'c4', difficulty: 'medium', about: 'covered interest arbitrage', facts: CARRY, hints: ['Four deals are made on the first day. Name them.'] }),
  statementsTemplate({ id: 'R15.three-statements-on-the-open-day', conceptId: 'c7', difficulty: 'medium', about: 'forward contracts with an option on the day', facts: PERIOD, hints: ['The bank protects itself against the day that is worst for it.'] }),
  sceneTemplate({ id: 'R15.what-is-wrong-with-the-forward', conceptId: 'c6', difficulty: 'complex', scenes: SLIPS, hints: ['Work the case out yourself before you read the options.'] }),
];
export const wordTemplates: Template[] = all.map(twoMarks);
