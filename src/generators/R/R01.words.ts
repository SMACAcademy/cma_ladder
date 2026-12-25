/** R01 word templates: kinds of risk, steps and responses, limits and controls, the exact meaning of value at risk, its methods and its limits. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R01.shared';

// ---------------------------------------------------------------- c1: kinds of risk

type K = 'market' | 'credit' | 'liquid' | 'operate';
const KINDS: Record<K, Category> = {
  market: { label: 'Market risk', means: 'It comes from moves of prices, rates or currencies.', chosen: 'Took it for market risk.' },
  credit: { label: 'Credit risk', means: 'It comes from a partner who does not pay, or whose rating falls.', chosen: 'Took it for credit risk.' },
  liquid: { label: 'Liquidity risk', means: 'It comes from a lack of cash on the day, or of buyers for an asset.', chosen: 'Took it for liquidity risk.' },
  operate: { label: 'Operational risk', means: 'It comes from people, systems and procedures that fail, or from events outside.', chosen: 'Took it for operational risk.' },
};
const EVENTS: Item<K>[] = [
  item('A firm has to pay for machines in euros in four months, and the euro climbs.', 'market', 'credit', 'The loss comes from the exchange rate.'),
  item('A fund holds long bonds, and yields rise by half a point.', 'market', 'liquid', 'Bond prices fall when yields rise.'),
  item('A maker of cables has fixed its selling price for a year, and copper gets dearer.', 'market', 'operate', 'The price of a commodity moves against the firm.'),
  item('A loan has a floating rate, and the benchmark rate climbs by 0.75 points.', 'market', 'credit', 'The interest bill of the borrower moves with a market rate.'),
  item('A large customer goes bankrupt before paying for goods worth ₹ 60 lakh.', 'credit', 'liquid', 'A debtor fails to pay what is owed.'),
  item('A rating agency lowers the grade of a bond, and its price drops although yields of Government bonds stay as they are.', 'credit', 'market', 'The market now sees a higher chance that this issuer fails.'),
  item('A bank has lent a fifth of all its money to builders in one city.', 'credit', 'liquid', 'Many borrowers may fail together. This is also called concentration risk.'),
  item('A dealer has paid for foreign currency in the morning, and the other bank fails before it delivers in the afternoon.', 'credit', 'operate', 'One side has paid and the other cannot. This is settlement risk, a kind of credit risk.'),
  item('A firm owns land worth ₹ 40 crore, but it cannot pay the wages of this month.', 'liquid', 'credit', 'The firm is rich and still short of cash. This is funding liquidity risk.'),
  item('A fund has to sell a rarely traded bond at once and finds buyers only at a price far below its value.', 'liquid', 'market', 'The value did not fall. Buyers are missing. This is market liquidity risk.'),
  item('A finance firm lends for five years with money borrowed for three months, and lenders stop renewing.', 'liquid', 'market', 'The money has to be paid back before the loans come in.'),
  item('A firm hedged with futures is right in the end, but cannot raise the cash for a margin call on Tuesday.', 'liquid', 'market', 'The hedge covers the price risk. The cash is missing on the day.'),
  item('A clerk types a sale of 1,000 shares as 10,000 shares.', 'operate', 'market', 'A slip by a person, which a second check would have caught.'),
  item('A dealer hides losses for months, as the same person trades and books the trades.', 'operate', 'credit', 'Two duties that belong apart were in one hand.'),
  item('A flood puts the computers of a broker out of action for two days.', 'operate', 'liquid', 'An event outside stops the work.'),
  item('Strangers get into the payment system of a firm and send money abroad.', 'operate', 'credit', 'A system was not guarded well enough. No partner failed to pay.'),
];

const KIND_FACTS: Fact[] = [
  fact('One event can bring several kinds of risk at once.', 'Each event belongs to exactly one kind of risk and touches no other.', 'If a partner fails to pay, the firm may be short of cash and miss its own payment.'),
  fact('A position whose price risk is hedged can still bring a liquidity risk.', 'A position whose price risk is hedged is free of any other risk.', 'Margin calls on the hedge fall due at once, while the gain on the goods comes later.'),
  fact('Settlement risk arises if one side pays before the other side delivers.', 'Settlement risk arises only if prices fall after the deal.', 'For some hours, the first side has a claim on the other without security.'),
  fact('Legal risk includes the danger that a contract cannot be enforced.', 'Legal risk covers only fines for late tax returns.', 'A partner may have had no power to sign, or a paper may be missing.'),
  fact('Model risk is the danger of losses from a wrong or wrongly used model.', 'Model risk is the danger that a new product does not sell.', 'A value at risk from a poor model can give a false feeling of safety.'),
  fact('Market risk can bring gains as well as losses.', 'Market risk can bring losses only.', 'Prices move both ways. Loss of a loan or by fraud is different: there is hardly any upside.'),
  fact('Spreading loans over many trades lowers concentration risk.', 'Lending only to the trade one knows best lowers concentration risk.', 'Firms of one trade tend to fail in the same bad year.'),
  fact('A firm can be solvent and still fail for lack of cash.', 'A firm whose assets are worth more than its debts cannot run out of cash.', 'Debts fall due on fixed days. Assets may take months to sell.'),
  fact('Risk with known chances can be measured, while full uncertainty cannot.', 'Risk and uncertainty are the same thing for the purpose of measuring.', 'For a coin the chances are known. For an event that never happened before they are not.'),
  fact('Country risk includes a ban on sending money out of a country.', 'Country risk means the same as the risk of its currency falling.', 'The debtor may be able and willing to pay and still not be allowed to.'),
  fact('Funding liquidity risk is about paying one’s own debts on time.', 'Funding liquidity risk is about finding a buyer for a share.', 'Finding a buyer at a fair price is the market side of liquidity risk.'),
  fact('Market risk is a kind of financial risk.', 'Operational risk is a kind of market risk.', 'Market risk comes from prices and rates, so it belongs to the financial risks. Operational risk comes from people, systems and events.'),
];

// ---------------------------------------------------------------- c2: responses

type A = 'avoid' | 'reduce' | 'share' | 'accept';
const WAYS: Record<A, Category> = {
  avoid: { label: 'Avoid the risk', means: 'The activity that brings the risk is not taken up, or is stopped.', chosen: 'Took it for avoiding.' },
  reduce: { label: 'Reduce the risk', means: 'The firm makes the loss less likely or smaller by its own measures.', chosen: 'Took it for reducing.' },
  share: { label: 'Transfer the risk', means: 'Somebody else bears the loss or a part of it, mostly for a price.', chosen: 'Took it for a transfer.' },
  accept: { label: 'Accept the risk', means: 'The firm bears the loss itself, knowingly.', chosen: 'Took it for accepting.' },
};
const DEEDS: Item<A>[] = [
  item('A firm turns down an order from a country in which payments abroad may be stopped.', 'avoid', 'reduce', 'Without the order, the risk does not arise.'),
  item('A bank closes its desk for trading in crude oil.', 'avoid', 'reduce', 'The activity is given up.'),
  item('A chemical firm stops making a product that might harm the health of its workers.', 'avoid', 'reduce', 'The source of the risk is gone.'),
  item('A fund decides to buy no bonds in foreign currency at all.', 'avoid', 'share', 'Without such bonds there is no currency risk from them.'),
  item('A shop puts in fire doors and trains its staff.', 'reduce', 'share', 'A fire becomes less likely, and its damage smaller.'),
  item('A lender spreads its loans over twenty trades instead of five.', 'reduce', 'avoid', 'Loans are still made, but one bad trade hurts less.'),
  item('A firm asks new customers for a report on their credit and sets a limit for each of them.', 'reduce', 'avoid', 'It still sells on credit, but bad debts become fewer and smaller.'),
  item('A treasury asks a second person to approve each payment above ₹ 5 lakh.', 'reduce', 'accept', 'A control makes errors and fraud less likely.'),
  item('An exporter sells its dollars of June to a bank today at a fixed rate.', 'share', 'reduce', 'The bank now bears the move of the rate.'),
  item('A mill insures its stock against flood.', 'share', 'reduce', 'The insurer bears the loss for a premium. The flood is as likely as before.'),
  item('A seller hands its claims on customers to a factor, who bears the bad debts.', 'share', 'avoid', 'The factor takes the loss if a customer fails to pay.'),
  item('A lender asks for a guarantee by a parent company.', 'share', 'reduce', 'If the borrower fails, the parent pays.'),
  item('A firm with many small cars does not insure them against scratches and pays for repairs itself.', 'accept', 'avoid', 'Small and frequent losses are cheaper to bear than to insure.'),
  item('A company leaves a bill of 2,000 dollars unhedged, as the possible loss is small.', 'accept', 'avoid', 'It knows the risk and bears it.'),
  item('A firm sets aside a reserve for the first ₹ 10 lakh of damage in any year.', 'accept', 'share', 'The money is its own, so the loss stays with the firm.'),
  item('A shopkeeper knows that a few goods are stolen each week and counts it among the usual costs.', 'accept', 'reduce', 'Nothing is done against it, as this would cost more.'),
];

// ---------------------------------------------------------------- c3: limits and controls

const CONTROL: Fact[] = [
  fact('Those who trade should not also confirm and book the trades.', 'Those who trade should also book the trades, as they know them best.', 'Keeping the two apart is what brings hidden losses to light.'),
  fact('A stop-loss limit says at which loss a position has to be closed.', 'A stop-loss limit says which loss can never be exceeded.', 'If the price jumps past the limit, the loss may be larger than planned.'),
  fact('A limit on the size of positions works even if the model of risk is wrong.', 'With a limit on value at risk, limits on the size of positions are of no use.', 'It needs no model. That is why firms use several kinds of limits side by side.'),
  fact('The risk department should report to the board and not to the head of trading.', 'The risk department should report to the head of trading, who knows the market.', 'A checker whose pay and tasks are set by the head of trading cannot check that head freely.'),
  fact('The board decides how much risk the firm is willing to bear.', 'The dealers decide how much risk the firm is willing to bear.', 'Owners bear the losses, and the board acts for them. Limits for the desks follow from this.'),
  fact('A limit for each partner caps the loss if this partner fails.', 'A limit for each partner caps the loss from a fall of the market.', 'It is a tool against credit risk and concentration.'),
  fact('Positions should be valued daily at market prices from a source outside the desk.', 'Positions should be valued with the prices that the dealers give.', 'Dealers may hope, or hide a loss. An outside price does neither.'),
  fact('A breach of a limit has to be reported even if the trade ended with a gain.', 'A breach of a limit need not be reported if the trade ended with a gain.', 'The rule was broken all the same. Next time it may end with a loss.'),
  fact('A bonus on yearly profit alone tempts dealers to take large risks.', 'A bonus on yearly profit alone makes dealers careful.', 'They share in the gains but not in the losses.'),
  fact('Risk management is a cycle, as new risks keep turning up.', 'Risk management ends once each known risk has a limit.', 'Products, markets and partners change. So the list and the limits have to be looked at again.'),
  fact('A control should cost less than the loss it is likely to prevent.', 'A control is worth any cost, as risk has to be brought to nil.', 'A firm without any risk would have no business. The aim is a level that fits the firm.'),
  fact('Both the chance and the size of a loss decide which risk comes first.', 'The risk with the highest chance always comes first.', 'A stolen pen is likely and harmless. A fire is unlikely and may end the firm.'),
];
const GAPS: Scene[] = [
  { stem: 'At a small bank, one dealer buys and sells currency, sends out the confirmations and keeps the ledger. The dealer has not taken a holiday for two years. Profits look excellent. What should be changed first?', correct: 'Another person has to confirm and book the trades', wrong: [
    err('The value at risk should be worked out at 99% and not at 95%', 'Looked at the measure instead of the figures behind it.', 'A measure built on wrong books is wrong at any level.', true),
    err('The dealer should get a higher bonus so as not to leave', 'Read good profits as proof of good work.', 'With all three duties in one hand, nobody knows whether the profits are real.'),
    err('The bank should stop dealing in currency for its customers', 'Gave up the business to cure a missing control.', 'A simple split of duties removes the main danger.'),
  ], why: 'Trading, confirming and booking belong in different hands. A dealer who never takes a holiday is a warning sign: no one else ever sees the books.' },
  { stem: 'A trading desk has only one limit: its value at risk for one day must stay below ₹ 50 lakh. In quiet months the measured spread of prices falls to a third. What can happen?', correct: 'The desk may triple its positions without breaking the limit', wrong: [
    err('The limit forces the desk to cut its positions', 'Turned the effect round.', 'Lower measured risk leaves more room under the limit.', true),
    err('Nothing, as the limit holds the size of positions fixed', 'Took a risk limit for a limit on size.', 'Value at risk is size times spread. If the spread falls, the size may rise.'),
    err('The limit loses its meaning, as value at risk cannot fall', 'Took the measure for a constant.', 'It moves with the spread that is fed into it.'),
  ], why: 'When the calm ends, the desk sits on very large positions. A second limit on size stops this.' },
  { stem: 'A treasurer bought dollars although the rules of the firm forbid open positions. The dollar climbed and the firm gained ₹ 14 lakh. What should the board do?', correct: 'Treat it as a breach of the rules, whatever the result', wrong: [
    err('Thank the treasurer, as the firm gained', 'Judged the decision by its result.', 'The same step could have cost ₹ 14 lakh.', true),
    err('Raise the limit to the size of this position', 'Bent the rule to fit the breach.', 'A limit follows from what the firm can bear, and not from one lucky trade.'),
    err('Do nothing, as only losses have to be reported', 'Took a limit for a rule about losses.', 'It caps the risk that is taken, before anyone knows the result.'),
  ], why: 'A limit that is waived after a gain is no limit. The next time the result may be a loss.' },
  { stem: 'A lender has 600 borrowers, each with a small loan, and calls its book “well spread”. All of them grow onions in one district. Which risk was missed?', correct: 'Concentration: one bad harvest or price hits all of them at once', wrong: [
    err('None, as 600 small loans spread the risk', 'Counted names and not causes.', 'Loans spread risk only if they do not fail for the same reason.', true),
    err('Settlement risk, as many payments are made', 'Took the number of payments for the danger.', 'Settlement risk is the danger that one side pays and the other does not deliver.'),
    err('Model risk, as small loans cannot be rated', 'Looked for the flaw in a model.', 'No model is needed to see that all depend on one crop.'),
  ], why: 'The number of loans says little. What counts is whether they fail together.' },
  { stem: 'A firm has sold its future output of zinc at fixed prices with futures. Zinc climbs sharply. The mine will earn more later, but margin calls of ₹ 9 crore fall due this week, and the bank line is ₹ 4 crore. What was overlooked?', correct: 'The cash that the hedge itself can call for', wrong: [
    err('The price risk of zinc, which the futures did not remove', 'Took the margin call for a loss of the hedge as a whole.', 'What is lost on the futures comes back with the higher value of the output.', true),
    err('The credit risk of the buyers of zinc', 'Looked at the wrong partner.', 'No buyer has failed to pay.'),
    err('Nothing, as a hedge can never call for cash', 'Took hedged for free of any risk.', 'Futures are settled each day in cash.'),
  ], why: 'The hedge is sound in value and still brings a liquidity risk. A line of credit for margin calls belongs to such a plan.' },
  { stem: 'The risk manager of a brokerage is paid from the profit of the trading desk and reports to its head. The manager has not objected to a single position in three years. Which point matters most?', correct: 'The manager depends on those who should be checked', wrong: [
    err('The desk must be careful, as there were no objections', 'Took silence for safety.', 'Silence may come from the pay and the reporting line.', true),
    err('The manager should trade as well, to learn the market', 'Asked for even less distance.', 'A person who trades cannot check trading.'),
    err('Three years are too short to test value at risk', 'Looked at a number instead of the set-up.', 'About 750 days would be a fair test, but this is not the point.'),
  ], why: 'Control needs independence: another reporting line and pay that does not hang on the profit of the desk.' },
  { stem: 'A dealer has a stop-loss limit of ₹ 10 lakh. Bad news comes on a Sunday, and on Monday the share opens 20% lower. The position is closed at once with a loss of ₹ 26 lakh. What does this show?', correct: 'A stop-loss limit cannot protect against a jump of the price', wrong: [
    err('The dealer must have broken the limit on purpose', 'Blamed the person for what the market did.', 'The position was closed at the first price that could be had.', true),
    err('The exchange owes the dealer ₹ 16 lakh', 'Took the limit for a promise by the exchange.', 'The limit is a rule within the firm.'),
    err('Stop-loss limits should be given up, as they never help', 'Threw the tool away after one failure.', 'They help when prices slide. For jumps, a limit on size or an option is needed.'),
  ], why: 'Between Friday and Monday there was no price at which to sell. The size of the position decides the loss from a jump.' },
  { stem: 'A firm lists its risks once, in the year of its founding. Five years later it borrows in yen for the first time, and no rule covers this. Which step of risk management failed?', correct: 'Monitoring, which should have led back to finding new risks', wrong: [
    err('Measuring, as the yen could not be measured', 'Took a missing rule for a missing measure.', 'The risk of the yen is easy to measure once somebody has seen it.', true),
    err('Setting aims, as firms must never borrow abroad', 'Made up a ban.', 'Borrowing abroad can be right, if its risk is known and dealt with.'),
    err('None, as the list was complete when it was made', 'Took risk management for a single task.', 'It is a cycle, because the firm and its world change.'),
  ], why: 'The steps form a circle: aims, finding, measuring, choosing a response, carrying it out, watching, and back to finding.' },
  { stem: 'A pension trust measures all risks to two decimal places but has never asked what would happen if shares fell by 40% in a month. Which tool is missing?', correct: 'A stress test with an extreme but possible case', wrong: [
    err('A value at risk with four decimal places', 'Asked for more digits.', 'More digits do not show what lies beyond the usual days.', true),
    err('A longer list of brokers', 'Looked at costs of dealing.', 'The question is what a crash would do to the trust.'),
    err('A higher expected return, to make up for the loss', 'Answered a question on risk with a wish.', 'The return cannot be set by the trust.'),
  ], why: 'A stress test asks “what if?” and needs no chance attached to it. It stands beside the daily measures.' },
  { stem: 'Two firms have the same risk of fire: a loss of ₹ 2 crore with a chance of 1% a year. For Firm P this is a tenth of one year’s profit. For Firm Q it is more than its whole net worth. The premium is ₹ 3 lakh a year. Who should insure?', correct: 'Q surely, as the loss would end the firm. P may bear it', wrong: [
    err('Neither, as the average loss of ₹ 2 lakh is below the premium', 'Compared averages only.', 'For Q, the rare case means the end. This is worth more than the average loss.', true),
    err('Both or neither, as the risk is the same', 'Looked at the risk and not at who bears it.', 'What a firm can bear depends on its own size and cash.'),
    err('P surely, as it has the money for the premium', 'Let the means decide and not the need.', 'P can pay for the damage out of one year’s profit.'),
  ], why: 'A premium is nearly always above the average loss. Insurance pays where the loss would be too large to bear.' },
  { stem: 'Two banks owe each other money from many deals: X owes Y ₹ 70 crore, and Y owes X ₹ 64 crore. They have no agreement on netting. If Y fails, what may happen to X?', correct: 'X may have to pay ₹ 70 crore and wait for its ₹ 64 crore', wrong: [
    err('X simply pays the difference of ₹ 6 crore', 'Took netting for granted.', 'Without an agreement that the law upholds, each debt may stand alone.', true),
    err('X owes nothing any more, as Y has failed', 'Let the failure wipe out the debts to Y.', 'Those who wind up Y will collect what is owed to it.'),
    err('X gains ₹ 6 crore', 'Turned the net debt into a gain.', 'X owes more than it is owed.'),
  ], why: 'A netting agreement would bring the risk down to the difference. Whether it holds in court is a matter of legal risk.' },
  { stem: 'A manager lists two risks. Theft of small tools: about 50 cases a year with a loss of ₹ 2,000 each. Failure of the main boiler: once in 20 years with a loss of ₹ 6 crore. Which should be dealt with first?', correct: 'The boiler, as its loss is far larger on average and could cripple the firm', wrong: [
    err('The tools, as this happens every week', 'Ranked by the number of cases alone.', 'All cases of a year add up to ₹ 1 lakh.', true),
    err('Both alike, as each will happen some day', 'Left out chance and size.', 'The boiler costs ₹ 30 lakh a year on average, the tools ₹ 1 lakh.'),
    err('Neither, as both are usual costs of business', 'Accepted all risks unread.', 'A loss of ₹ 6 crore at one blow is no usual cost.'),
  ], why: 'Chance × size gives ₹ 30 lakh against ₹ 1 lakh a year. On top of this, the boiler can stop the whole firm.' },
];

// ---------------------------------------------------------------- c4: what value at risk says

const EXACT: Fact[] = [
  fact('Value at risk is the loss that will not be exceeded with a given probability over a given time.', 'Value at risk is the largest loss that can happen over a given time.', 'Beyond it lies the rest of the probability, for example 1%, and there the loss may be far larger.'),
  fact('Value at risk needs three things to be stated: an amount, a time and a confidence level.', 'Value at risk is complete with an amount and a currency.', '“₹ 10 lakh” says nothing until one knows for how long and how surely.'),
  fact('At a level of 99%, a larger loss is to be expected on about one day in a hundred.', 'At a level of 99%, a larger loss is to be expected once in 99 years.', 'For a daily figure, 1% of the days is meant. That is two or three days in a year.'),
  fact('A higher confidence level gives a larger value at risk.', 'A higher confidence level gives a smaller value at risk.', 'To be surer, one has to go farther out on the side of the losses.'),
  fact('A longer time gives a larger value at risk, if the average result is about nil.', 'A longer time gives a smaller value at risk, as good and bad days cancel out.', 'Good and bad days cancel out in part only. The risk still grows, with the root of time.'),
  fact('The normal method needs the standard deviation of the returns.', 'The normal method needs the largest loss of the last year.', 'The figure is value × standard deviation × z value. The average result is left out for short times.'),
  fact('For losses on one side only, the z value of 95% is about 1.65.', 'For losses on one side only, the z value of 95% is about 1.96.', 'With 1.96, 5% lie outside on both sides together, so only 2.5% on the side of the losses.'),
  fact('On average, a loss above a 95% value at risk comes on one day in twenty.', 'On average, a loss as large as a 95% value at risk comes on 19 days in twenty.', 'On 19 of 20 days the result is better than this loss.'),
  fact('Two portfolios with the same value at risk can differ in their worst losses.', 'Two portfolios with the same value at risk have the same worst loss.', 'The figure marks where the bad cases begin, and not how bad they get.'),
  fact('Value at risk may be stated in rupees or in percent of the portfolio.', 'Value at risk may be stated only as a probability.', 'It is a sum of money, or a part of the value. The probability is the confidence level that belongs to it.'),
  fact('A loss above the value at risk on a single day does not prove the method wrong.', 'A loss above the value at risk on a single day proves the method wrong.', 'Such days are part of the statement. Only too many of them speak against the method.'),
];

const READING: Scene[] = [
  { stem: 'The report of a fund says: “Value at risk for one day at 95%: ₹ 8 lakh.” A trustee sums it up. Which summary is exact?', correct: 'On about 1 day in 20, we lose more than ₹ 8 lakh', wrong: [
    err('On no day at all can we lose more than ₹ 8 lakh', 'Took the border for the worst case.', 'On 5% of the days, the loss goes beyond it.', true),
    err('On 95% of the days, we lose ₹ 8 lakh', 'Mixed up the level and the chance of this loss.', 'On 95% of the days the result is better than a loss of ₹ 8 lakh.'),
    err('On a bad day, we lose ₹ 8 lakh on the average', 'Took the border for the average beyond it.', 'The average of the days beyond is larger. It is called the expected shortfall.'),
  ], why: 'The figure is a border. It says how often it is passed, and not how far.' },
  { stem: 'Fund A has a value at risk of ₹ 20 lakh for ten days at 99%. Fund B has one of ₹ 12 lakh for one day at 95%. A board member says that A is riskier. What is right?', correct: 'Time and level have to be made the same first', wrong: [
    err('A is riskier, as ₹ 20 lakh is more than ₹ 12 lakh', 'Compared the amounts alone.', 'They speak of different times and levels.', true),
    err('A is riskier, as ten days are longer than one', 'Judged by the length of time.', 'Brought to one day, A stands at 20 ÷ 3.16 = ₹ 6.3 lakh, even at the stricter level.'),
    err('They are alike, as both speak of bad cases', 'Threw both figures into one pot.', 'Brought to the same basis, B carries much more risk.'),
  ], why: 'By the normal method, B would stand at 12 × 2.33 ÷ 1.65 × 3.16 = about ₹ 54 lakh on A’s basis, against ₹ 20 lakh.' },
  { stem: 'A bank tests its method over 500 days. Its value at risk is for one day at 99%. The loss was larger on 14 days. What follows?', correct: 'The method shows too little risk, as about 5 days are fair', wrong: [
    err('The method is fine, as 14 of 500 days are only a few', 'Took few for few enough.', 'The level of 99% allows about 5 days. 14 is nearly three times as many.', true),
    err('The method is too careful, as it was passed so often', 'Turned the meaning round.', 'A method that is too careful would be passed on fewer than 5 days.'),
    err('Nothing, as a single passing already proves it wrong', 'Took the figure for the worst case.', 'About one day in a hundred is part of the statement.'),
  ], why: '1% of 500 days is 5. By chance it may be 3 or 8, but 14 is hard to explain. The spread or the curve that was used is wrong.' },
  { stem: 'A trader sells insurance-like contracts: a gain of ₹ 1 lakh on 199 of 200 days, and a loss of ₹ 5 crore on one of 200 days. The value at risk for one day at 99% shows no loss at all. What does this teach?', correct: 'Value at risk is blind to losses beyond its level', wrong: [
    err('The position is as good as free of any risk', 'Took a figure of nil for safety.', 'On average, the rare loss of ₹ 5 crore is more than all the small gains together.', true),
    err('The value at risk was worked out wrongly', 'Looked for a slip.', 'A loss comes on 0.5% of the days, and the level of 99% leaves 1% out of sight. The figure is right.'),
    err('A level of 95% would have shown the danger', 'Went the wrong way with the level.', 'At 95%, even more of the bad days are out of sight.'),
  ], why: 'The rare case lies just beyond the border. A stress test or the expected shortfall would show it.' },
  { stem: 'The daily value at risk of a share portfolio is ₹ 5 lakh. A manager multiplies by √250 to get the figure for a year. What is the main objection?', correct: 'Over a year, the portfolio and its spread will change', wrong: [
    err('The figure should have been multiplied by 250', 'Let every day go wrong at once.', 'Risk grows with the root of time, as days partly cancel out.', true),
    err('The figure should have been divided by √250', 'Turned the step round.', 'A year carries more risk than a day.'),
    err('There is none, as the root of time always holds', 'Took a rule of thumb for a law.', 'It needs unrelated days, a steady spread and an unchanged portfolio.'),
  ], why: 'For some days the rule of the root is a fair guide. For a year, the assumptions behind it break down.' },
  { stem: 'Desk X has a value at risk of ₹ 30 lakh and Desk Y one of ₹ 40 lakh, both for one day at 99%. The head office reports ₹ 70 lakh for both. What is right, if results follow the normal curve?', correct: '₹ 70 lakh is the upper end, reached only with a correlation of +1', wrong: [
    err('₹ 70 lakh is exact, as risks add up', 'Added the figures.', 'Bad days of the two desks need not fall together.', true),
    err('₹ 10 lakh is right, as the desks offset each other', 'Took the difference.', 'That needs a correlation of −1.'),
    err('₹ 35 lakh is right, as the average counts', 'Took the average of the two.', 'Both positions are held in full. Only the timing of bad days can take something off.'),
  ], why: 'With a correlation of nil it would be √(30² + 40²) = ₹ 50 lakh. The sum is the most careful figure.' },
  { stem: 'A portfolio holds many options. Its value at risk was found by the normal method with one figure for each option’s sensitivity. Why should one be careful?', correct: 'Options do not move in step with the share, so the curve does not fit', wrong: [
    err('Options have no risk, as the premium has been paid', 'Looked at the buyer only.', 'Even a buyer can lose the premium, and a seller far more.', true),
    err('The normal method is allowed for bonds only', 'Made up a rule.', 'It can be used for anything whose value moves about in step with a normal variable.'),
    err('The method always makes the risk of options look too large', 'Fixed a direction that is not fixed.', 'For a seller of options, large moves hurt more than the method shows.'),
  ], why: 'For large moves, the sensitivity itself changes. Revaluing the options in many cases drawn by chance or taken from the past is better.' },
  { stem: 'After three very calm years, a bank feeds only these years into its value at risk. What is the danger?', correct: 'The figure is too low, as the past used was too calm', wrong: [
    err('The figure is too high, as three years are a long time', 'Took length for size.', 'What counts is how calm these years were.', true),
    err('There is none, as recent data are always the best', 'Left out what the data cannot show.', 'They hold no storm, so the figure knows of none.'),
    err('The figure cannot be worked out without a crash in the data', 'Took a weakness for an obstacle.', 'It can be worked out. It is just too low.'),
  ], why: 'Each method looks into the past in some way. A period of stress should be added, or a stress test set beside it.' },
  { stem: 'A treasurer says: “Our value at risk halved this month, although we did not sell anything.” Which reason is the most likely one?', correct: 'The measured spread has fallen', wrong: [
    err('The firm has less money to lose', 'Looked at the firm and not at the positions.', 'The positions are what they were.', true),
    err('The confidence level was raised', 'Went the wrong way with the level.', 'A higher level makes the figure larger.'),
    err('The time was made longer', 'Went the wrong way with the time.', 'A longer time makes the figure larger as well.'),
  ], why: 'Value at risk is value × spread × z value. With the same value and level, only the spread is left.' },
  { stem: 'A fund uses its value at risk as the sum that it keeps as a reserve for bad days. On a day of panic, it loses four times this sum. What should it have used beside it?', correct: 'Stress tests, and the average loss beyond the figure', wrong: [
    err('A second value at risk at 95% in place of 99%', 'Went to a weaker level.', 'The reserve would have been even smaller.', true),
    err('The standard deviation alone, as it is larger', 'Took one standard deviation for a stricter measure.', 'At 99%, the value at risk is already 2.33 standard deviations.'),
    err('Nothing, as no measure can speak of bad days', 'Gave up on measuring.', 'Extreme cases can be thought through, even if their chance is not known.'),
  ], why: 'Value at risk tells where bad days begin. How bad they may get is a second question and needs a second tool.' },
];

// ---------------------------------------------------------------- c6 and c7: methods and limits

type M = 'normal' | 'past' | 'drawn' | 'stress';
const METHODS: Record<M, Category> = {
  normal: { label: 'Normal method (variance and covariance)', means: 'It needs only spreads, correlations and a z value, and it assumes the normal curve.', chosen: 'Took it for the normal method.' },
  past: { label: 'Historical method', means: 'It revalues today’s portfolio with the price moves of past days and reads the loss off the ordered list.', chosen: 'Took it for the historical method.' },
  drawn: { label: 'Simulation with random draws', means: 'It lets a computer draw thousands of possible days from a model.', chosen: 'Took it for a simulation.' },
  stress: { label: 'Stress test', means: 'It asks what an extreme case would do, and gives no chance for it.', chosen: 'Took it for a stress test.' },
};
const HOW: Item<M>[] = [
  item('A clerk multiplies the value of the shares by 1.4% and by 2.33.', 'normal', 'past', 'One spread and one z value are all that is used.'),
  item('A bank puts the spreads of two positions and their correlation under one root and multiplies by 1.65.', 'normal', 'drawn', 'This is the risk of a portfolio of two, times a z value.'),
  item('A fund finds its risk from the standard deviation and assumes the bell-shaped curve.', 'normal', 'past', 'The curve does the work, and no list of past days is needed.'),
  item('A dealer applies the price moves of the last 500 days to today’s portfolio and takes the sixth largest loss.', 'past', 'drawn', 'Five days, or 1%, were worse. The list comes from real days.'),
  item('A desk lists its results of 250 days as if it had always held today’s positions, and orders them by size.', 'past', 'stress', 'The past days speak for themselves, without any curve.'),
  item('A trust uses the days of the last two years, each with the same weight, and assumes nothing about the shape of the curve.', 'past', 'normal', 'It takes real days as they were.'),
  item('A computer makes up 10,000 possible days from a model of prices, and the bank takes the loss that 1% of them exceed.', 'drawn', 'past', 'The days are drawn from a model, and did not really happen.'),
  item('For a book of options, a bank lets chance choose moves of price and spread again and again and revalues each option in full.', 'drawn', 'stress', 'Many random cases are drawn. This suits options well, but it takes time and a model.'),
  item('A firm feeds a model of exchange rates with random numbers and orders the 5,000 results.', 'drawn', 'normal', 'Random numbers and many runs are the mark of this method.'),
  item('A bank asks what it would lose if shares fell by 35% and yields rose by 3 points in the same week.', 'stress', 'drawn', 'One extreme case is thought through. No chance is given for it.'),
  item('A fund works out its loss if the crash of an earlier crisis came back tomorrow.', 'stress', 'past', 'One terrible case is taken. The historical method would order all days of a period.'),
  item('A firm asks whether it could pay its debts if its three largest customers failed in one month.', 'stress', 'normal', 'An extreme case is thought through, without a chance attached.'),
];

const WEAK: Fact[] = [
  fact('Value at risk says nothing about how large the losses beyond it are.', 'Value at risk is the average of the losses beyond the border.', 'It marks the border only. The average beyond it is the expected shortfall.'),
  fact('Correlations often climb in a crisis.', 'Correlations fall to nil in a crisis.', 'Then the spreading that the figure counted on helps less than planned.'),
  fact('Large daily moves are more frequent than the normal curve suggests.', 'Large daily moves are less frequent than the normal curve suggests.', 'The curves of real returns have fatter ends. So the normal method makes rare losses too small.'),
  fact('The usual value at risk takes the portfolio as unchanged over its time.', 'The usual value at risk allows for all trades of the coming days.', 'For one day this is fair. For a month it is not, if the desk trades daily.'),
  fact('The historical method knows only what happened in the period used.', 'The historical method also covers events that have never happened.', 'A storm that is not in the list cannot be read off it.'),
  fact('A value at risk for one day is too low for assets that take weeks to sell.', 'A value at risk for one day suits any asset, as prices are quoted daily.', 'The loss goes on until the position is sold. The time should fit the market.'),
  fact('Back-testing counts how often losses went beyond the value at risk.', 'Back-testing asks what an invented crash would cost.', 'The count is set against the share that the level allows. Invented crashes belong to stress tests.'),
  fact('Different methods can give different values at risk for one portfolio.', 'All sound methods give the same value at risk for one portfolio.', 'They rest on different data and curves. The method has to be stated with the figure.'),
  fact('For a result that follows the normal curve, the value at risk of two positions together is never above their sum.', 'For a result that follows the normal curve, the value at risk of two positions together is always above their sum.', 'The sum is reached with a correlation of +1. Below that, spreading takes something off.'),
  fact('A stress test needs no probability for the case it looks at.', 'A stress test is valid only for cases with a known probability.', 'It asks whether the firm would survive. How likely the case is stays open.'),
  fact('Leaving out rare days as “odd” makes the historical figure too small.', 'Leaving out rare days as “odd” makes the historical figure more exact.', 'Just these days form the end of the list that the method reads.'),
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'R01.which-kind-of-risk', conceptId: 'c1', difficulty: 'easy', cats: KINDS, items: EVENTS, ask: 'Which kind of risk does this show first of all?', hints: ['Ask what goes wrong: a price, a partner, the cash of the day, or the work itself?'] }),
  classifyTemplate({ id: 'R01.which-response-is-this', conceptId: 'c2', difficulty: 'easy', cats: WAYS, items: DEEDS, ask: 'Which response to risk is this?', hints: ['Who bears the loss afterwards, and does the activity go on?'] }),
  matchTemplate({
    id: 'R01.match-the-term',
    conceptId: 'c7',
    difficulty: 'easy',
    intro: 'Match each term with its meaning.',
    heads: ['Term', 'Meaning'],
    pairs: [
      ['Value at risk', 'Loss that is not exceeded with a given probability over a given time'],
      ['Expected shortfall', 'Average of the losses beyond the value at risk'],
      ['Stress test', 'Loss in one extreme case, without a chance attached'],
      ['Back-testing', 'Counting how often the loss went beyond the measure'],
      ['Loss given default', 'Part of the exposure that is lost if the debtor fails'],
      ['Exposure at default', 'Sum that will be owed on the day of failure'],
      ['Expected loss', 'Average loss over many loans of the same kind'],
      ['Concentration risk', 'Many debtors who may fail for the same reason'],
      ['Settlement risk', 'One side has paid, and the other does not deliver'],
      ['Model risk', 'Losses from a wrong or wrongly used way of measuring'],
      ['Stop-loss limit', 'Loss at which a position has to be closed'],
      ['Confidence level', 'Share of all cases in which the loss stays within the figure'],
    ],
    hints: ['Start with the terms whose words tell their meaning.'],
  }),
  tfTemplate({ id: 'R01.tf-kinds-of-risk', conceptId: 'c1', difficulty: 'medium', facts: KIND_FACTS, hints: ['Think of a case in which the statement would fail.'] }),
  factTemplate({ id: 'R01.true-of-limits-and-controls', conceptId: 'c3', difficulty: 'easy', about: 'limits and controls', ask: 'either', facts: CONTROL, hints: ['A check needs distance from those who are checked.'] }),
  factTemplate({ id: 'R01.exact-meaning-of-value-at-risk', conceptId: 'c4', difficulty: 'medium', about: 'value at risk', ask: 'either', facts: EXACT, hints: ['It is a border. What does it say about the far side?'] }),
  classifyTemplate({ id: 'R01.which-method-is-this', conceptId: 'c6', difficulty: 'medium', cats: METHODS, items: HOW, ask: 'Which way of measuring risk is this?', hints: ['Look for a curve, a list of real days, random draws, or a single extreme case.'] }),
  statementsTemplate({ id: 'R01.three-statements-on-its-limits', conceptId: 'c7', difficulty: 'medium', about: 'the limits of value at risk', facts: WEAK, hints: ['Which assumption breaks down on a day of panic?'] }),
  sceneTemplate({ id: 'R01.what-went-wrong-in-the-controls', conceptId: 'c3', difficulty: 'complex', scenes: GAPS, hints: ['Ask who checks whom, and which case nobody has thought of.'] }),
  sceneTemplate({ id: 'R01.how-to-read-the-figure', conceptId: 'c4', difficulty: 'complex', scenes: READING, hints: ['Amount, time and level belong together.'] }),
].map((t) => twoMarks(t as Template));
