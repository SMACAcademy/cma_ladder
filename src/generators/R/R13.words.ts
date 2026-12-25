/** R13 word templates: who deals and why, kinds of quotation, nostro, vostro and loro, what a deal does to the positions of a bank, slips and statements. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R13.shared';

type Aim = 'need' | 'hedge' | 'spec' | 'arb';
const AIMS: Record<Aim, Category> = {
  need: { label: 'Payment: money is changed for a trade, a journey or a transfer', means: 'For this aim, the currency itself would have to be needed now, for a payment or a purchase.', chosen: 'Took it for a payment.' },
  hedge: { label: 'Hedging: a rate is fixed so that a known sum is safe', means: 'For this aim, there would have to be a sum that is paid or received later, and the deal would take the doubt out of it.', chosen: 'Took it for hedging.' },
  spec: { label: 'Speculation: a position is opened on a view of the rate', means: 'For this aim, there would be no sum to protect. The deal itself would create the risk.', chosen: 'Took it for speculation.' },
  arb: { label: 'Arbitrage: a gap between prices is used without risk', means: 'For this aim, buying and selling would have to take place at once, at prices that are known already.', chosen: 'Took it for arbitrage.' },
};
const DEALS: Item<Aim>[] = [
  item('A family in Kochi buys euros for a holiday that starts next week.', 'need', 'spec', 'The euros will be spent on the journey.'),
  item('A mill pays its supplier in Osaka today and buys the yen from its bank this morning.', 'need', 'hedge', 'The bill is due now, so there is no later rate to be afraid of.'),
  item('A nurse in Singapore sends a part of the month’s pay to parents in Madurai.', 'need', 'arb', 'Money goes from one country to another.'),
  item('A tea exporter will get US $ 80,000 in three months and agrees today on the rate at which the bank will take them.', 'hedge', 'spec', 'The dollars will come in any case. Now their worth in rupees is known.'),
  item('An airline must pay for fuel in dollars in May and buys them forward in March.', 'hedge', 'need', 'The bill is due later, and its cost in rupees is fixed now.'),
  item('A hospital has ordered a scanner in Swiss francs, payable on delivery. It buys the right to get the francs at a fixed rate.', 'hedge', 'spec', 'The sum to be paid is certain. The right limits its cost.'),
  item('A fund without any business in Britain sells pounds forward, as it expects the pound to fall.', 'spec', 'hedge', 'The fund has no pounds coming in. It gains or loses with the rate alone.'),
  item('A trader buys Australian dollars in the morning, hoping to sell them at a better rate in the evening.', 'spec', 'arb', 'The evening rate is not known in the morning.'),
  item('An exporter expects US $ 50,000 but sells US $ 2,00,000 forward, as the dollar “is bound to fall”.', 'spec', 'hedge', 'US $ 1,50,000 of the deal protects nothing.'),
  item('A dealer sees the pound cheaper in one bank than in another. The dealer buys at the first and sells at the second in the same minute.', 'arb', 'spec', 'Both prices are known when the dealer acts.'),
  item('A dealer changes rupees into dollars, these into euros and these back into rupees, all at quotations on the screen, and ends with more rupees.', 'arb', 'need', 'Three deals at known rates use a gap between them.'),
  item('A bank borrows dollars, changes them into rupees, lends these for three months and has already agreed on the rate for the way back.', 'arb', 'spec', 'Interest and both rates of exchange are fixed on the first day.'),
  item('A student in Pune pays the first term of a college in Canada through a bank.', 'need', 'hedge', 'The fee is due now and is paid in the foreign currency.'),
];

type Acc = 'nostro' | 'vostro' | 'loro' | 'own';
const ACCOUNTS: Record<Acc, Category> = {
  nostro: { label: 'Nostro account: “ours with you”', means: 'This would be the bank’s own account with a bank abroad, kept in foreign currency.', chosen: 'Chose the nostro account.' },
  vostro: { label: 'Vostro account: “yours with us”', means: 'This would be an account that a bank abroad keeps with the bank at home, here in rupees.', chosen: 'Chose the vostro account.' },
  loro: { label: 'Loro account: “theirs with you”', means: 'This would be the account that a third bank keeps with one of the two banks that talk.', chosen: 'Chose the loro account.' },
  own: { label: 'None of them: an account of a customer', means: 'The holder would be a firm or a person, and not another bank.', chosen: 'Took it for the account of a customer.' },
};
const LEDGERS: Item<Acc>[] = [
  item('Meru Bank in Mumbai keeps US dollars with a bank in New York. Meru Bank speaks of it.', 'nostro', 'vostro', 'It is Meru Bank’s own money, held abroad in foreign currency.'),
  item('Palar Bank in Chennai pays the yen bills of its customers out of a balance that it holds in Tokyo. Palar Bank speaks of it.', 'nostro', 'loro', 'The balance belongs to Palar Bank and is kept abroad.'),
  item('Tarang Bank in Kolkata checks each evening how many euros it still has with its partner bank in Paris.', 'nostro', 'vostro', 'Tarang Bank’s own euros lie abroad.'),
  item('A dealer at Sindhu Bank says: “Our pound account in London will be overdrawn tomorrow.”', 'nostro', 'loro', '“Our account with you” is what the word means.'),
  item('A bank in Dubai keeps rupees with Vindhya Bank in Bhopal. Vindhya Bank speaks of it.', 'vostro', 'nostro', 'For Vindhya Bank it is “your account with us”. The bank in Dubai would call it its nostro account.'),
  item('A bank in Colombo pays rupees in India out of a balance that it holds with Kuber Bank. Kuber Bank speaks of it.', 'vostro', 'loro', 'The money belongs to the bank abroad and is kept at home.'),
  item('Annapurna Bank opens a rupee account for a bank in Nairobi, so that this bank can settle trade in rupees.', 'vostro', 'nostro', 'A foreign bank is the holder, and the account is in the home currency.'),
  item('Sahakar Bank writes to a bank in Frankfurt: “Please credit the euros to the account that Meru Bank keeps with you.”', 'loro', 'nostro', 'Sahakar Bank speaks of the account of a third bank.'),
  item('Two banks, one in Delhi and one in New York, talk about the dollar account of a bank in Dhaka that is kept in New York.', 'loro', 'vostro', 'Neither the speaker nor the listener owns it: it is “their account with you”.'),
  item('Palar Bank tells its partner in London to move pounds to Tarang Bank’s account there.', 'loro', 'nostro', 'The account belongs to a third bank, and is kept with the listener.'),
  item('An exporter of Coimbatore keeps a part of its earnings in dollars with Kuber Bank.', 'own', 'nostro', 'The holder is a firm, although the account is in dollars.'),
  item('A software house in Hyderabad has a current account in rupees with a branch of a foreign bank.', 'own', 'vostro', 'The holder is a customer.'),
  item('A retired seaman living in Mangaluru has a deposit in pounds with Sindhu Bank.', 'own', 'loro', 'A person holds it, and not a bank.'),
];

type Eff = 'both' | 'rate' | 'cash' | 'none';
const EFFECTS: Record<Eff, Category> = {
  both: { label: 'Both the exchange position and the cash position', means: 'This would need a rate that is fixed and an account abroad that moves at the same time.' },
  rate: { label: 'The exchange position only', means: 'This would need a rate that is fixed while no foreign money moves yet.' },
  cash: { label: 'The cash position only', means: 'This would need an account abroad that moves without a new rate: it was counted earlier, or there is none.' },
  none: { label: 'Neither of them', means: 'This would need an event without a fixed rate and without foreign money on the move.' },
};
const EVENTS: Item<Eff>[] = [
  item('An exporter’s US $ 40,000 arrives in the nostro account by wire, and the bank pays out rupees at today’s rate.', 'both', 'cash', 'The bank has bought dollars, and it has them.'),
  item('The bank sends £ 25,000 abroad at once for an importer and charges rupees at today’s rate.', 'both', 'rate', 'Pounds are sold, and they leave the account.'),
  item('The bank abroad credits interest on the balance of the nostro account.', 'both', 'cash', 'The bank owns more foreign money, and it lies in the account.'),
  item('The bank agrees with an importer on US $ 1,00,000 to be delivered in two months at a fixed rate.', 'rate', 'none', 'The dollars are sold as from today, but they leave the account in two months only.'),
  item('An exporter sells euros forward to the bank for delivery in June.', 'rate', 'cash', 'The euros are bought at a fixed rate. They come in June.'),
  item('The bank buys an export bill in dollars that will be paid abroad in a month.', 'rate', 'both', 'Rupees go out at a fixed rate. The dollars reach the account when the bill is collected.'),
  item('The bank issues a draft on its account in London. The draft has not been presented yet.', 'rate', 'both', 'Pounds are sold to the customer, but the account is debited only when the draft is paid.'),
  item('A customer and the bank cancel a forward purchase that was to run for another month.', 'rate', 'none', 'The dollars that were counted as bought will not come. No money had moved.'),
  item('A draft that the bank sold last week is paid out of its account in New York today.', 'cash', 'both', 'The sale was counted last week. Today only the money leaves.'),
  item('An export bill that the bank bought last month is paid, and the dollars reach the nostro account.', 'cash', 'both', 'The purchase was counted last month.'),
  item('A forward sale of last quarter falls due, and the bank sends the euros.', 'cash', 'both', 'The euros were counted as sold when the contract was made.'),
  item('The bank moves US $ 2,00,000 from its nostro account to a dollar deposit for a week.', 'cash', 'none', 'The dollars are still its own. They only lie elsewhere.'),
  item('An importer asks for the rate for US $ 60,000, thanks the bank, and does not deal.', 'none', 'rate', 'A quotation is no deal.'),
  item('The bank lends an exporter rupees until the goods are shipped.', 'none', 'cash', 'Neither side of the loan is in foreign money.'),
];

const MARKET: Fact[] = [
  fact('The foreign exchange market is a network of banks, brokers and customers, and most deals are made outside an exchange.', 'The foreign exchange market is a building in London in which all currencies are traded.', 'Dealers are linked by screens and telephones in many cities. Only futures and some options are traded on exchanges.'),
  fact('A bank that quotes both a bid and an ask is a market maker: it deals on its own account at these rates.', 'A broker that brings two banks together buys the currency itself and carries the risk until it is sold.', 'The broker matches the two sides for a commission. The market maker holds what it has bought.'),
  fact('A central bank may sell foreign currency from its reserves to slow down a fall of the home currency.', 'A central bank buys foreign currency for its reserves when it wants to slow down a fall of the home currency.', 'Selling dollars takes rupees out of the market and holds the rupee up. Buying dollars does the reverse.'),
  fact('In India, customers deal in foreign exchange with authorised dealers, which are mostly banks.', 'In India, any licensed shop may quote forward rates to exporters.', 'The Reserve Bank gives the authorisation. Money changers handle small sums for travellers only.'),
  fact('An arbitrageur knows buying price and selling price before the first deal is made.', 'An arbitrageur buys a currency and waits until its rate has gone up.', 'Waiting for a better rate is speculation, as nobody knows that rate.'),
  fact('Speculators take over risks that hedgers want to be rid of, and make it easier to find somebody to deal with.', 'Speculators have no use for the market, as each of their deals only adds risk.', 'A market of hedgers alone would often have sellers and no buyers, or the reverse.'),
  fact('Much more currency changes hands for investment and among banks than for trade in goods.', 'Most of the currency that changes hands pays for exports and imports of goods.', 'Payments for goods are a small part of the turnover. Banks pass a position on several times.'),
  fact('The dealing room of a bank earns from the spread and from its positions, while customers mostly need the currency.', 'Exporters earn from the spread between the rates that their bank quotes.', 'The customer pays the spread. It is income of the bank.'),
  fact('The market has no single closing time, as dealing moves on from Asia to Europe and America.', 'The market closes each day at the same hour for all currencies of the world.', 'When one centre goes home, the next one is at work.'),
];

const QUOTES: Fact[] = [
  fact('A direct quotation gives the home currency for a fixed number of units of the foreign one.', 'A direct quotation gives the foreign currency for a fixed number of units of the home one.', '₹ 92 for one US dollar is a direct quotation in India. US $ 1.09 for 100 rupees is an indirect one.'),
  fact('The same quotation can be direct in one country and indirect in the other.', 'A direct quotation in one country is a direct quotation in the other country too.', '₹ per US $ is direct in Mumbai and indirect in New York.'),
  fact('If ₹ per US $ rises, the rupee has lost against the dollar.', 'If ₹ per US $ rises, the rupee has gained against the dollar.', 'More rupees are needed for the same dollar.'),
  fact('When a quotation is turned round, its bid comes from the old ask.', 'When a quotation is turned round, its bid comes from the old bid.', 'Whoever sells rupees to the bank buys dollars from it, and this happens at the ask. One divided by the larger figure gives the smaller one.'),
  fact('The bid is the rate at which the bank buys the base currency.', 'The bid is the rate at which the customer buys the base currency.', 'The bank buys low. The customer who wants the currency pays the ask.'),
  fact('In ₹ per €, the euro is the base currency and the rupee the quoted one.', 'In ₹ per €, the rupee is the base currency and the euro the quoted one.', 'The base currency is the one of which a fixed amount, here one unit, is priced.'),
  fact('A European quotation gives units of another currency for one US dollar.', 'An American quotation gives units of another currency for one US dollar.', 'The American form gives US dollars for one unit of the other currency.'),
  fact('An exporter with dollars to sell looks for the bank with the highest bid.', 'An exporter with dollars to sell looks for the bank with the highest ask.', 'The bid is what the bank pays for the dollars. The ask concerns those who buy them.'),
  fact('The spread tends to be wider for small deals and for currencies that are seldom traded.', 'The spread is wider the more often a currency is traded.', 'Where many deal, the bank can pass its position on at once and needs less cover for its risk.'),
  fact('In unsteady markets, banks widen their spreads.', 'In unsteady markets, banks narrow their spreads to win customers.', 'The rate may move before the bank has covered itself. The wider spread pays for this risk.'),
];

const FORWARD: Fact[] = [
  fact('The dollar is at a premium if the forward rate in ₹ per US $ is above the spot rate.', 'The dollar is at a premium if the forward rate in ₹ per US $ is below the spot rate.', 'A later dollar then costs more rupees than a dollar now.'),
  fact('If the dollar is at a premium against the rupee, the rupee is at a discount against the dollar.', 'If the dollar is at a premium against the rupee, the rupee is at a premium as well.', 'The two are seen from the two ends of one rate.'),
  fact('To compare premiums for different periods, they are turned into per cent a year.', 'To compare premiums for different periods, the points alone are compared.', 'Points for six months are normally larger than for one month, even if the yearly rate is the same.'),
  fact('A forward contract binds the customer even if the spot rate on the last day is better.', 'A forward contract lets the customer choose the spot rate if it is better on the last day.', 'A right without a duty is an option, and it costs a premium in cash.'),
  fact('The spread of a forward quotation is normally wider than that of the spot quotation.', 'The spread of a forward quotation is normally narrower than that of the spot quotation.', 'The bank is bound for longer, and fewer deal in distant dates.'),
  fact('A forward premium of 3% a year adds about 0.75% for a delivery in three months.', 'A forward premium of 3% a year adds 3% to the rate for a delivery in three months.', 'Three months are a quarter of a year.'),
  fact('A discount of the rupee in per cent is slightly smaller than the premium of the dollar for the same rates.', 'A discount of the rupee in per cent is always equal to the premium of the dollar for the same rates.', 'The gap is the same, but it is divided by the forward rate instead of the lower spot rate.'),
  fact('A forward deal struck today for June moves no foreign money until June.', 'A forward deal struck today for June is paid for today.', 'Rate and amount are fixed now. Both currencies change hands on the day of delivery.'),
];

const POSITIONS: Fact[] = [
  fact('A bank is overbought (long) in dollars if it has bought more than it has sold, forward deals included.', 'A bank is overbought (long) in dollars if the balance of its account in New York is in credit.', 'The balance shows only what has been paid. Deals for later dates count in the exchange position as well.'),
  fact('An oversold position in dollars brings a loss if the dollar rises.', 'An oversold position in dollars brings a gain if the dollar rises.', 'The missing dollars will have to be bought at the higher rate.'),
  fact('Buying dollars for value today and selling the same amount forward changes the cash position, but not the exchange position.', 'Buying dollars for value today and selling the same amount forward leaves both positions as they were.', 'The two rates cancel in the exchange position. In the account, the dollars are there until the forward date.'),
  fact('A bank can have a square exchange position and still run short of dollars in New York today.', 'A bank with a square exchange position always has the dollars that it must pay today.', 'Dollars bought forward do not pay a bill that is due now.'),
  fact('The cash position is steered so that bills abroad can be paid without an overdraft and little money lies idle.', 'The cash position is steered so that the bank gains from moves of the rate.', 'Gains and losses from moves of the rate come from the exchange position.'),
  fact('What one bank calls its nostro account is a vostro account for the bank that keeps it.', 'What one bank calls its nostro account is a loro account for the bank that keeps it.', '“Ours with you” is “yours with us” for the other side. Loro is the account of a third bank.'),
  fact('A draft that has been sold but not presented lowers the exchange position and leaves the nostro balance as it is.', 'A draft that has been sold but not presented lowers the nostro balance and leaves the exchange position as it is.', 'The rate was fixed at the sale. The account abroad pays when the draft arrives.'),
  fact('Limits for open positions overnight keep the loss from a sudden move of the rate small.', 'Limits for open positions overnight are needed for the cash position only.', 'It is the exchange position that gains or loses when the rate moves.'),
];

const SLIPS: Scene[] = [
  { stem: 'The quotation is ₹ per US $: bid 92.1000, ask 92.4000. An exporter with US $ 10,000 to sell writes: “I will get ₹ 9,24,000, the ask, as I ask the bank to take my dollars.” What is wrong?', correct: 'The bank buys the dollars at its bid, so ₹ 9,21,000 comes in', wrong: [err('Nothing is wrong, as the side that starts the deal gets the ask', 'Took “ask” for the wish of the customer.', 'Bid and ask are named for the bank, whoever starts the deal.', true), err('The exporter gets the average of both rates, ₹ 9,22,500', 'Shared the spread.', 'No customer deals at the middle rate.'), err('The exporter should have divided the dollars by the ask', 'Turned the quotation round.', 'The rate gives rupees for a dollar, so dollars are multiplied.')], why: 'The bank buys low and sells high. The exporter sells, the bank buys, and 10,000 × 92.10 = ₹ 9,21,000.' },
  { stem: 'A clerk turns ₹ per US $: bid 92.0000, ask 92.4000 into US $ per ₹ 100 and writes: bid 1.0870, ask 1.0823. What is wrong?', correct: 'Bid and ask are mixed up: the bid is 1.0823 and the ask 1.0870', wrong: [err('The figures should be 92.0000 and 92.4000 divided by 100', 'Did not turn the rate round.', 'This would still be rupees.', true), err('Bid and ask of the new quotation must both be 1.0846', 'Looked for one middle rate.', 'The bank keeps its spread, whichever way the rate is written.'), err('Nothing is wrong, as each rate stays on its own side', 'Left the old bid on the bid side.', 'A bid above the ask would let anybody earn from the bank at once.')], why: 'A bid can never lie above the ask. 100 ÷ 92.4 = 1.0823 is what the bank gives for 100 rupees.' },
  { stem: 'The dollar costs ₹ 92.00 spot and ₹ 92.92 in three months. A report says: “The dollar is at a premium of 1% a year.” What is wrong?', correct: 'The gap of 1% belongs to three months, so the premium is 4% a year', wrong: [err('The premium is 1% a year, but it is a premium of the rupee', 'Named the wrong currency.', 'A later dollar costs more, so the premium is on the dollar.', true), err('The premium is 0.92% a year, as the gap is 92 paise', 'Read paise as per cent.', '0.92 ÷ 92 is 1%.'), err('The premium is 0.33% a year, as 1% is shared by three months', 'Divided instead of multiplying.', 'This is the rate for a month.')], why: '0.92 ÷ 92 = 1% for a quarter of a year. Multiplied by 12 ÷ 3, this is 4% a year.' },
  { stem: 'A bank has bought US $ 5,00,000 forward and sold nothing. Its nostro account shows nil. The manager says: “We hold no dollars, so a fall of the dollar cannot hurt us.” What is wrong?', correct: 'The bank is overbought by US $ 5,00,000, and a fall lowers their worth', wrong: [err('The bank is oversold by US $ 5,00,000, and a fall brings a gain', 'Turned the position round.', 'It has bought and not sold.', true), err('The bank must first pay for the dollars, so the rate is still open', 'Overlooked that the rate is fixed.', 'The price was agreed on when the contract was made.'), err('Nothing is wrong, as only the nostro account shows the risk', 'Took the cash position for the exchange position.', 'The nostro account shows what has been paid so far.')], why: 'The exchange position counts deals from the day on which the rate is fixed.' },
  { stem: 'A tourist changes ₹ 50,000 into Swiss francs at the ask, cancels the journey, and changes all francs back at the bid of the same quotation. The tourist expects ₹ 50,000. What is wrong?', correct: 'The spread is lost, as the francs were bought at the higher rate and sold at the lower', wrong: [err('Nothing is wrong, as the rate has not moved in between', 'Overlooked the two sides of the quotation.', 'Even at an unchanged quotation, the way back is at the bid.', true), err('The spread is earned, as the francs were sold at the higher rate', 'Exchanged the two sides.', 'The customer buys at the ask and sells at the bid, which is lower.'), err('The spread is lost twice, once on the way there and once on the way back', 'Counted the spread two times.', 'The two deals together cost one spread.')], why: 'Out at the ask and back at the bid: the difference stays with the bank.' },
  { stem: 'The pound costs ₹ 120 in Mumbai. A newspaper writes that the pound has gone up by 5%, “so the rupee has lost exactly 5%”. What is wrong?', correct: 'The rupee has lost 4.76%, as the same gap is measured from a larger base', wrong: [err('The rupee has gained 5%, as the figure of the quotation is larger', 'Read a higher ₹ per £ as a stronger rupee.', 'More rupees for the same pound mean a weaker rupee.', true), err('The rupee has lost 5.25%, as a loss is always larger than the gain', 'Added 5% to 5%.', 'The loss of the one is smaller in per cent than the gain of the other.'), err('Nothing is wrong, as a gain of one is a loss of the same size of the other', 'Left the base out.', 'The gain is measured from 120, the loss from 126.')], why: 'A rupee bought 1/120 of a pound and now buys 1/126. 120 ÷ 126 − 1 = −4.76%.' },
  { stem: 'An importer must pay US $ 30,000 abroad today. The bank’s quotation on the screen is for spot delivery. The importer says: “Spot means now, so the dollars go out today.” What is wrong?', correct: 'Spot delivery comes on the second working day, so a rate for value today is needed', wrong: [err('Spot delivery comes on the next working day, which is called tom', 'Took tom for spot.', 'Tom is one working day, spot is two.', true), err('Nothing is wrong, as both sides are bound on the day of the deal', 'Mixed up deal and delivery.', 'The rate is fixed today, but the money moves later.'), err('Spot delivery comes after two calendar days, holidays included', 'Counted all days.', 'Days on which one of the centres is closed do not count.')], why: 'Cash is today, tom the next working day, spot the second one. Rates for cash and tom differ a little from the spot rate.' },
  { stem: 'Two banks quote ₹ per €. Meru Bank: bid 104.20, ask 104.60. Palar Bank: bid 104.10, ask 104.45. An importer of machines must buy euros and picks Meru Bank, “as it has the better rates”. What is wrong?', correct: 'The importer pays the ask, and Palar Bank asks 15 paise less for a euro', wrong: [err('The importer gets the bid, and Palar Bank pays 10 paise less for a euro', 'Looked at the bid.', 'The bid matters to those who sell euros.', true), err('The two banks are equal, as one has the better bid and one the better ask', 'Set one side off against the other.', 'This importer only buys. The bid makes no difference.'), err('Nothing is wrong, as a higher rate shows a stronger bank', 'Took the rate for a mark of quality.', 'For a buyer, the lower ask is the better one.')], why: 'Which bank is better depends on the side. Meru Bank would be the choice for an exporter.' },
];

const TERMS: [string, string][] = [
  ['Bid', 'Rate at which the bank buys the base currency'],
  ['Ask', 'Rate at which the bank sells the base currency'],
  ['Spread', 'Gap between the two rates of a quotation'],
  ['Spot', 'Delivery on the second working day'],
  ['Tom', 'Delivery on the next working day'],
  ['Cash', 'Delivery on the day of the deal'],
  ['Forward', 'Rate fixed now, delivery later than spot'],
  ['Direct quotation', 'Home currency for a fixed amount of foreign money'],
  ['Indirect quotation', 'Foreign currency for a fixed amount of home money'],
  ['Nostro account', 'Our account with a bank abroad'],
  ['Vostro account', 'Account of a bank abroad with us'],
  ['Overbought position', 'More has been bought than sold, all dates together'],
  ['Forward premium', 'A later unit costs more than one for spot delivery'],
  ['Cross rate', 'Rate between two currencies worked out through a third'],
];

const all: Template[] = [
  classifyTemplate({ id: 'R13.aim-of-the-deal', conceptId: 'c1', difficulty: 'easy', cats: AIMS, items: DEALS, ask: 'What is the aim of this deal?', hints: ['Is there a sum to be paid or received apart from the deal?', 'Are all prices known at the start?'] }),
  factTemplate({ id: 'R13.true-of-the-market', conceptId: 'c1', difficulty: 'medium', about: 'the foreign exchange market', facts: MARKET, hints: ['Who carries a risk, and who only brings others together?'] }),
  tfTemplate({ id: 'R13.tf-quotations', conceptId: 'c3', difficulty: 'easy', facts: QUOTES, hints: ['Say the quotation in words: so many of what for one of what?', 'What does the bank do, and what does the customer do?'] }),
  statementsTemplate({ id: 'R13.three-statements-on-premium-and-discount', conceptId: 'c6', difficulty: 'medium', about: 'forward rates', facts: FORWARD, hints: ['Which currency costs more for later delivery?', 'For which period does a percentage hold?'] }),
  matchTemplate({ id: 'R13.match-terms-of-the-market', conceptId: 'c2', difficulty: 'easy', intro: 'Match the terms with their meanings.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the terms that you are sure of.'] }),
  classifyTemplate({ id: 'R13.nostro-vostro-or-loro', conceptId: 'c7', difficulty: 'easy', cats: ACCOUNTS, items: LEDGERS, ask: 'Which kind of account is it for the bank that speaks or acts here?', hints: ['Who owns the money, and who keeps it?', 'Nostro is “ours”, vostro “yours”, loro “theirs”.'] }),
  classifyTemplate({ id: 'R13.what-the-deal-changes', conceptId: 'c8', difficulty: 'medium', cats: EFFECTS, items: EVENTS, ask: 'What does this change on the day on which it happens?', hints: ['Has a rate been fixed today?', 'Does the account abroad move today?'], conventions: ['The exchange position counts a deal when its rate is fixed. The cash position is the balance of the bank’s own accounts abroad (nostro accounts).'] }),
  statementsTemplate({ id: 'R13.three-statements-on-positions', conceptId: 'c7', difficulty: 'medium', about: 'the accounts and positions of a bank', facts: POSITIONS, hints: ['One position shows the risk of the rate, the other the money for payments.'] }),
  sceneTemplate({ id: 'R13.what-went-wrong-with-the-rate', conceptId: 'c4', difficulty: 'complex', scenes: SLIPS, hints: ['Work the case out yourself before you read the options.'] }),
];
export const wordTemplates: Template[] = all.map(twoMarks);
