/** A27 theory: what a consignment is, the three commissions, loading, unsold stock, losses, and entries of both parties. */
import type { Template } from '../api';
import { je, topicKit, type Category, type Item, type Point } from './A25.shared';

const { points, pairs, classify } = topicKit('A27');

// ---------------------------------------------------------------- c1: what a consignment is

const naturePoints: Point[] = [
  { right: 'The consignor stays the owner of the goods until they are sold.', wrong: 'The consignee becomes the owner when the goods arrive.', slip: 'Took a consignment for a sale.', why: 'Only possession passes to the consignee. Ownership stays with the consignor until a buyer takes the goods.' },
  { right: 'The two parties are principal and agent.', wrong: 'The two parties are seller and buyer.', slip: 'Took the consignee for a buyer.', why: 'The consignee sells for the consignor, as an agent does.' },
  { right: 'The consignor bears the loss if the goods are lost by accident.', wrong: 'The consignee bears the loss if the goods are lost by accident.', slip: 'Put the owner’s risk on the agent.', why: 'Risk goes with ownership, and the goods still belong to the consignor.' },
  { right: 'The consignee may send back goods that do not sell.', wrong: 'The consignee must keep and pay for goods that do not sell.', slip: 'Treated the consignee as a buyer.', why: 'The goods are not the consignee’s own, so unsold goods can be returned.' },
  { right: 'The consignee’s reward is a commission.', wrong: 'The consignee’s reward is the profit on the goods.', slip: 'Gave the owner’s profit to the agent.', why: 'The profit or loss belongs to the consignor; the consignee earns commission.' },
  { right: 'Goods unsold at the year end are stock of the consignor.', wrong: 'Goods unsold at the year end are stock of the consignee.', slip: 'Looked at where the goods are and not at who owns them.', why: 'The goods lie with the consignee, but they belong to the consignor.' },
  { right: 'The consignee sends an account sales to the consignor.', wrong: 'The consignor sends an account sales to the consignee.', slip: 'Reversed the two papers.', why: 'The account sales reports sales, expenses and commission, so it comes from the one who sold.' },
  { right: 'A proforma invoice goes with the goods and does not make the consignee a debtor.', wrong: 'A proforma invoice goes with the goods and makes the consignee a debtor.', slip: 'Took a proforma invoice for a sale invoice.', why: 'It only tells the consignee about the goods and their price. Nothing is owed until a sale is made.' },
  { right: 'The consignor bears the expenses of the consignment.', wrong: 'The consignee bears the expenses of the consignment.', slip: 'Put the cost on the agent.', why: 'An agent who spends money on the principal’s goods gets it back, unless they agree otherwise.' },
];
const nature = points({ name: 'nature-points', concept: 'c1', difficulty: 'easy', hint: 'Who owns the goods while they are with the consignee?', about: 'goods sent on consignment', bank: naturePoints, find: 'right' });

type Deal = 'consign' | 'sale' | 'approval' | 'venture';
const DEALS: Record<Deal, Category> = {
  consign: { label: 'Consignment', is: 'goods sent to an agent to sell for the owner' },
  sale: { label: 'Credit sale', is: 'a sale to a buyer who pays later' },
  approval: { label: 'Sale on approval', is: 'goods sent to a customer who may accept or refuse them' },
  venture: { label: 'Joint venture', is: 'a piece of business shared by the parties, profit included' },
};
const deals: Item<Deal>[] = [
  { text: '{F} sends shirts to {A}, who sells them for {F} and is paid 6% of the sales.', cat: 'consign', near: 'sale', because: '{A} sells goods that belong to {F} and earns a commission.' },
  { text: '{A} stores tiles that belong to {F}, sells what it can for {F} and sends back the rest.', cat: 'consign', near: 'approval', because: '{A} is an agent who sells to others and can return the unsold goods of {F}.' },
  { text: '{F} pays the freight on goods sent to {A}, remains their owner, and waits for a report of sales.', cat: 'consign', near: 'sale', because: 'Ownership stays with {F}, and the report of sales is the account sales of an agent.' },
  { text: '{F} delivers rice to {A}, who now owns it and must pay within 30 days, whether or not it sells.', cat: 'sale', near: 'consign', because: 'Ownership has passed and the price is due in any case, so it is a sale on credit.' },
  { text: '{A} buys lamps from {F}, to be paid for next month, and will keep whatever profit they bring.', cat: 'sale', near: 'consign', because: '{A} is a buyer, who takes the risk and the profit and owes the price.' },
  { text: '{F} sends a sewing machine to {A} for home use. {A} has ten days to keep it or return it.', cat: 'approval', near: 'consign', because: '{A} is a possible buyer and not an agent. It becomes a sale when {A} accepts.' },
  { text: '{A} takes a carpet from {F} to see it at home, and will pay only if it is liked.', cat: 'approval', near: 'sale', because: 'No sale has taken place yet, since {A} may still refuse the carpet.' },
  { text: '{F} and {A} both put in money to buy and sell one lot of timber, and share the profit equally.', cat: 'venture', near: 'consign', because: 'Both put in money and share the profit of one piece of business.' },
  { text: '{F} supplies goods and {A} pays the costs of one exhibition. They divide the gain or loss 3 : 2.', cat: 'venture', near: 'consign', because: '{A} shares the gain or loss instead of earning a commission, so it is a joint venture.' },
];
const whichDeal = classify({ name: 'which-deal', concept: 'c1', difficulty: 'easy', hint: 'Who owns the goods, and what does the other party earn?', ask: 'What is this arrangement called?', cats: DEALS, items: deals });

const comparePoints: Point[] = [
  { right: 'In a sale ownership passes to the buyer; in a consignment it does not pass to the consignee.', wrong: 'Ownership passes to the other party both in a sale and in a consignment.', slip: 'Took possession for ownership.', why: 'The consignee holds the goods but does not own them.' },
  { right: 'A buyer owes the price at once or on a set date; a consignee owes nothing until goods are sold.', wrong: 'A buyer and a consignee both owe the price as soon as they receive the goods.', slip: 'Made the consignee a debtor too early.', why: 'A consignee has to account only for goods that have been sold.' },
  { right: 'A buyer keeps the profit on selling the goods again; a consignee earns a commission.', wrong: 'A buyer and a consignee both keep the profit on selling the goods again.', slip: 'Gave the consignor’s profit to the consignee.', why: 'The profit on consigned goods belongs to the consignor.' },
  { right: 'The seller’s expenses usually end at delivery; a consignor bears expenses even after it.', wrong: 'The expenses of a seller and of a consignor both end at delivery.', slip: 'Forgot that consigned goods still belong to the sender.', why: 'The consignor owns the goods until sale, so storage and selling costs are the consignor’s too.' },
  { right: 'After delivery the buyer bears the risk; in a consignment the sender still bears it.', wrong: 'After delivery the sender is free from risk in a sale and in a consignment.', slip: 'Moved the risk to the consignee.', why: 'Risk follows ownership, which has not passed in a consignment.' },
  { right: 'A buyer cannot return good goods as a right; a consignee can return unsold goods.', wrong: 'A buyer and a consignee both have the right to return goods that do not sell.', slip: 'Gave a buyer the rights of an agent.', why: 'A completed sale is final unless the terms say otherwise.' },
  { right: 'The invoice for a credit sale makes a debtor of the buyer; a proforma invoice does not make one of the consignee.', wrong: 'The invoice for a credit sale and a proforma invoice both make the receiver of the goods a debtor.', slip: 'Treated a proforma invoice as a demand for money.', why: 'A proforma invoice gives information only.' },
  { right: 'An account sales is used in a consignment and not in an ordinary sale.', wrong: 'An account sales is sent by the buyer in every ordinary sale.', slip: 'Mixed up an account sales with a bill.', why: 'It is an agent’s report to the owner, so an ordinary buyer never sends one.' },
];
const compare = pairs({ name: 'consignment-and-sale-pairs', concept: 'c1', difficulty: 'complex', hint: 'Test each statement by asking who owns the goods.', about: 'a sale and a consignment', bank: comparePoints });

// ---------------------------------------------------------------- c2: commission

type Reward = 'ordinary' | 'dc' | 'over' | 'refund';
const REWARDS: Record<Reward, Category> = {
  ordinary: { label: 'Ordinary commission', is: 'the basic reward for selling' },
  dc: { label: 'Del credere commission', is: 'the price of taking over the risk of bad debts' },
  over: { label: 'Overriding commission', is: 'an extra reward for sales above a set level' },
  refund: { label: 'Refund of expenses, not a commission', is: 'money spent for the consignor and taken back' },
};
const rewards: Item<Reward>[] = [
  { text: '{A} receives 5% of whatever is sold, with no other condition.', cat: 'ordinary', near: 'over', because: 'A simple percentage of sales is the basic reward of a consignee.' },
  { text: '{A} is paid for each sale made for {F}, but takes no risk if a customer fails to pay.', cat: 'ordinary', near: 'dc', because: 'Without the risk of bad debts the reward is an ordinary commission.' },
  { text: '{F} pays {A} an extra 2%, and in return {A} bears any loss from customers who do not pay.', cat: 'dc', near: 'over', because: 'The extra is paid for taking over the risk of bad debts.' },
  { text: '{A} promises {F} the full price of every credit sale, and is paid an added commission for that promise.', cat: 'dc', near: 'ordinary', because: 'A promise of payment on credit sales is what a del credere commission is paid for.' },
  { text: 'A customer of {A} cannot pay, and {A} must still send the money to {F} because of this commission.', cat: 'dc', near: 'ordinary', because: 'Only a consignee who earns a del credere commission has to bear the bad debts.' },
  { text: '{A} sells above the invoice price set by {F} and receives 20% of the excess.', cat: 'over', near: 'ordinary', because: 'The reward is for the part of the price above the level that was set.' },
  { text: '{F} promises {A} a further 1% if the sales of the year go beyond a target.', cat: 'over', near: 'dc', because: 'It is an extra for beating a target, to push up sales.' },
  { text: '{A} paid for unloading the goods of {F} and keeps the same amount out of the sale money.', cat: 'refund', near: 'ordinary', because: 'It only gives back money spent for {F}; {A} earns nothing by it.' },
  { text: '{F} allows {A} to keep back the godown rent paid on the consigned goods.', cat: 'refund', near: 'over', because: 'The rent was an expense of the consignment, paid by {A} on behalf of {F}.' },
];
const whichCommission = classify({ name: 'which-commission', concept: 'c2', difficulty: 'medium', hint: 'What is the payment for: selling, taking a risk, or beating a target?', ask: 'What is this amount?', cats: REWARDS, items: rewards });

// ---------------------------------------------------------------- c3: loading

const loadingPoints: Point[] = [
  { right: 'Goods may be sent at an invoice price so that the consignee does not learn the cost.', wrong: 'Goods are sent at an invoice price so that the consignor can record the profit at once.', slip: 'Took loading for a profit earned.', why: 'Profit is earned only when goods are sold; the invoice price hides the cost.' },
  { right: 'The loading in goods sent is removed by debiting Goods Sent on Consignment Account.', wrong: 'The loading in goods sent is removed by crediting Goods Sent on Consignment Account.', slip: 'Repeated the first entry.', why: 'The first entry credited that account at the higher price, so a debit brings it down to cost.' },
  { right: 'The loading in unsold stock is removed through a stock reserve.', wrong: 'The loading in unsold stock is left in until the stock is sold.', slip: 'Left unearned profit in the stock.', why: 'Stock at invoice price holds profit not yet earned, so a reserve is made for it.' },
  { right: 'The profit is the same whether goods are recorded at cost or at invoice price.', wrong: 'The profit is higher when goods are recorded at invoice price.', slip: 'Thought the way of recording changes the profit.', why: 'All the loading is removed before the profit is found.' },
  { right: 'The expenses on the goods contain no loading.', wrong: 'The expenses on the goods contain loading at the same rate.', slip: 'Took loading out of the expenses.', why: 'The loading is added to the cost of the goods alone; freight is recorded at what was paid.' },
  { right: 'A loading of 25% on cost is the same as 20% on the invoice price.', wrong: 'A loading of 20% on cost is the same as 25% on the invoice price.', slip: 'Turned the two bases round.', why: 'Cost 100 with loading 25 gives 125, and 25 is one fifth of 125.' },
  { right: 'Loading is taken out of the opening stock of a consignment as well.', wrong: 'Loading is taken out of the closing stock of a consignment alone.', slip: 'Forgot the stock brought forward.', why: 'If the opening stock is at invoice price, it too holds loading and must be brought down to cost.' },
  { right: 'In the Balance Sheet the stock reserve is deducted from the stock on consignment.', wrong: 'In the Balance Sheet the stock reserve is added to the stock on consignment.', slip: 'Raised the stock above its invoice price.', why: 'The deduction brings the stock down to cost.' },
];
const loadingPairs = pairs({ name: 'loading-pairs', concept: 'c3', difficulty: 'complex', hint: 'Try a cost of ₹ 100 with a loading of ₹ 25.', about: 'goods sent at an invoice price above cost', bank: loadingPoints });

// ---------------------------------------------------------------- c4: unsold stock

const stockPoints: Point[] = [
  { right: 'A due share of the consignor’s freight and insurance is included.', wrong: 'The consignor’s freight and insurance are left out.', slip: 'Used the bare cost price.', why: 'They bring the goods to the place of sale, so they are part of the cost.' },
  { right: 'A due share of the consignee’s unloading charges is included.', wrong: 'The consignee’s unloading charges are left out.', slip: 'Looked at who paid and not at what for.', why: 'Unloading brings the goods to the godown, whoever pays for it.' },
  { right: 'The consignee’s selling expenses are left out.', wrong: 'A due share of the consignee’s selling expenses is included.', slip: 'Added a cost of selling to the stock.', why: 'Goods still unsold gain nothing in cost from money spent on selling.' },
  { right: 'The godown rent after the goods arrive is left out.', wrong: 'A due share of the godown rent after arrival is included.', slip: 'Added a cost of storing to the stock.', why: 'Only expenses up to the godown count. Rent is met after the goods have reached it.' },
  { right: 'The consignee’s commission is left out.', wrong: 'A due share of the consignee’s commission is included.', slip: 'Charged unsold goods with commission.', why: 'Commission is earned on goods sold, not on goods that remain.' },
  { right: 'It is taken at net realisable value if that is lower than cost.', wrong: 'It is always taken at cost, even if it will bring less.', slip: 'Forgot the rule of the lower figure.', why: 'Prudence values stock at the lower of cost and net realisable value.' },
  { right: 'It is shown as an asset of the consignor.', wrong: 'It is shown as an asset of the consignee.', slip: 'Looked at where the goods are.', why: 'The goods lie with the consignee, but the consignor owns them.' },
  { right: 'It is credited to the Consignment Account at the year end.', wrong: 'It is debited to the Consignment Account at the year end.', slip: 'Took unsold stock for a cost of the year.', why: 'The account was charged with all the goods, so those unsold are taken out by a credit.' },
  { right: 'If goods are still on the way, only the consignor’s expenses are added to them.', wrong: 'If goods are still on the way, the consignee’s expenses are added to them too.', slip: 'Added expenses not yet met.', why: 'The consignee spends on goods after they arrive, so goods on the way bear none of that.' },
];
const stockTheory = points({ name: 'stock-points', concept: 'c4', difficulty: 'medium', hint: 'Was the money spent to bring the goods to the godown, or after that?', about: 'the value of goods unsold with the consignee', bank: stockPoints, find: 'wrong' });

// ---------------------------------------------------------------- c5: losses

type Loss = 'normal' | 'transit' | 'godown' | 'debt';
const LOSSES: Record<Loss, Category> = {
  normal: { label: 'Normal loss: the good units bear its cost', is: 'a natural and unavoidable loss' },
  transit: { label: 'Abnormal loss: add the consignor’s expenses only', is: 'an avoidable loss before the goods arrived' },
  godown: { label: 'Abnormal loss: add the expenses of both parties up to the godown', is: 'an avoidable loss after the goods arrived' },
  debt: { label: 'Not a loss of goods: treat it as a bad debt', is: 'a failure to collect the price' },
};
const losses: Item<Loss>[] = [
  { text: 'Vegetables sent by {F} to {A} lose 3% of their weight by drying, as they always do.', cat: 'normal', near: 'transit', because: 'Drying is natural and cannot be avoided, so the good units carry the cost.' },
  { text: 'A little of the oil that {F} sends to {A} is always lost by evaporation.', cat: 'normal', near: 'godown', because: 'A loss that comes from the nature of the goods is normal.' },
  { text: 'When {A} breaks up the bulk coal of {F} for sale, a small weight is lost each time.', cat: 'normal', near: 'godown', because: 'Loss in breaking bulk is expected and unavoidable, so it is normal.' },
  { text: 'The lorry carrying the goods of {F} to {A} overturns, and ten boxes are destroyed.', cat: 'transit', near: 'godown', because: 'The loss is an accident and the boxes never arrived, so {A} had spent nothing on them.' },
  { text: 'Thieves take two cases of {F} from the train before it reaches the town of {A}.', cat: 'transit', near: 'normal', because: 'Theft is abnormal, and only {F} had spent money on the cases by then.' },
  { text: 'After {A} has unloaded and stored the goods of {F}, a fire in the godown destroys some.', cat: 'godown', near: 'transit', because: 'The goods had reached the godown, so unloading and carriage had been met on them too.' },
  { text: 'Goods of {F} are stolen from the godown of {A} a month after they were stored there.', cat: 'godown', near: 'transit', because: 'Theft is abnormal, and by then both parties had spent money to bring in the goods.' },
  { text: 'A customer to whom {A} sold goods of {F} on credit becomes insolvent.', cat: 'debt', near: 'godown', because: 'The goods were sold; what is lost is the price.' },
  { text: 'A shop that bought goods of {F} from {A} on credit closes down and pays nothing.', cat: 'debt', near: 'normal', because: 'No goods are lost here. The debt of a customer has turned bad.' },
];
const whichLoss = classify({ name: 'which-loss', concept: 'c5', difficulty: 'medium', hint: 'Could it have been avoided? Had the goods reached the godown?', ask: 'How is the loss treated in the books of the consignor?', cats: LOSSES, items: losses, conventions: ['The consignee earns no del credere commission.'] });

const lossPoints: Point[] = [
  { right: 'A normal loss is not shown separately in the Consignment Account.', wrong: 'A normal loss is credited separately to the Consignment Account.', slip: 'Treated a normal loss like an accident.', why: 'Its cost is absorbed by the good units, which raises the value of each unsold unit.' },
  { right: 'An abnormal loss is credited to the Consignment Account.', wrong: 'An abnormal loss is debited to the Consignment Account.', slip: 'Charged the loss to the consignment.', why: 'It is taken out by a credit, so that the account shows the result of normal trading.' },
  { right: 'An insurance claim that is admitted reduces the abnormal loss charged to profit.', wrong: 'An insurance claim that is admitted leaves the abnormal loss unchanged.', slip: 'Forgot what the insurer pays.', why: 'Only the part not recovered is a loss to the consignor.' },
  { right: 'A normal loss raises the cost of each good unit.', wrong: 'A normal loss lowers the cost of each good unit.', slip: 'Reversed the effect of the loss.', why: 'The same total cost is shared by fewer units.' },
  { right: 'An abnormal loss does not change the cost of each good unit.', wrong: 'An abnormal loss raises the cost of each good unit.', slip: 'Used the rule for a normal loss.', why: 'The lost units carry away their own cost.' },
  { right: 'Goods lost on the way are valued without the consignee’s expenses.', wrong: 'Goods lost on the way are valued with the consignee’s expenses.', slip: 'Charged lost goods with expenses never met on them.', why: 'The consignee spends money only on goods that arrive.' },
  { right: 'The consignor bears an abnormal loss that is not insured, if nobody was careless.', wrong: 'The consignee bears an abnormal loss that is not insured, even if nobody was careless.', slip: 'Put the owner’s risk on the agent.', why: 'The goods belong to the consignor, so the risk does too.' },
  { right: 'A loss may be expected in amount and still be called a normal loss.', wrong: 'A loss that is expected in amount cannot be called a normal loss.', slip: 'Thought normal loss means no loss.', why: 'A normal loss is the very loss that is expected, because it cannot be avoided.' },
];
const lossPairs = pairs({ name: 'loss-pairs', concept: 'c5', difficulty: 'complex', hint: 'Keep the two kinds of loss apart while you test each statement.', about: 'loss of goods sent on consignment', bank: lossPoints });

// ---------------------------------------------------------------- c6: entries

const [CON, AGENT, SENT, BANK] = ['Consignment A/c', 'Consignee’s A/c', 'Goods Sent on Consignment A/c', 'Bank A/c'];

type Out = 'send' | 'spend' | 'sold' | 'charge' | 'stock' | 'money' | 'loss' | 'close';
const OUT: Record<Out, Category> = {
  send: { label: je(CON, SENT), is: 'the sending of goods' },
  spend: { label: je(CON, BANK), is: 'an expense paid by the consignor' },
  sold: { label: je(AGENT, CON), is: 'goods sold by the consignee' },
  charge: { label: je(CON, AGENT), is: 'the expenses or commission of the consignee' },
  stock: { label: je('Stock on Consignment A/c', CON), is: 'goods unsold at the year end' },
  money: { label: je(BANK, AGENT), is: 'money received from the consignee' },
  loss: { label: je('Abnormal Loss A/c', CON), is: 'goods lost by an abnormal cause' },
  close: { label: je(SENT, 'Trading A/c'), is: 'the closing of the account for goods sent' },
};
const outEvents: Item<Out>[] = [
  { text: '{F} sends goods to {A} on consignment.', cat: 'send', near: 'sold', because: 'The consignment is charged with the goods. {A} is not debited, because nothing has been sold.' },
  { text: '{F} pays freight and insurance on goods sent to {A}, by cheque.', cat: 'spend', near: 'charge', because: 'The expense belongs to the consignment and {F} paid it from the bank.' },
  { text: '{A} reports that goods of {F} have been sold for cash.', cat: 'sold', near: 'money', because: '{A} now holds money that belongs to {F}, so {A} is debited. The money has not yet been sent.' },
  { text: 'The account sales shows that {A} paid for unloading the goods of {F}.', cat: 'charge', near: 'spend', because: 'It is a cost of the consignment that {F} owes to {A}.' },
  { text: '{F} records the commission that {A} has earned.', cat: 'charge', near: 'sold', because: 'Commission is a cost of the consignment and is owed to {A}.' },
  { text: 'At the year end some goods of {F} are still unsold with {A}.', cat: 'stock', near: 'send', because: 'The unsold goods are taken out of the consignment and carried forward as an asset.' },
  { text: '{A} sends {F} an advance on the goods received.', cat: 'money', near: 'sold', because: 'The bank balance rises and {F} owes the advance to {A} until goods are sold.' },
  { text: '{A} sends {F} the balance due after the account sales.', cat: 'money', near: 'sold', because: 'The money reaches the bank and clears the debt of {A}.' },
  { text: 'Goods sent by {F} to {A} are destroyed in a road accident, and they were not insured.', cat: 'loss', near: 'stock', because: 'The value of the goods lost is taken out of the consignment and shown separately.' },
  { text: 'At the year end {F} transfers the balance of the account that shows goods sent on consignment.', cat: 'close', near: 'send', because: 'That account has a credit balance, so it is debited and the Trading Account is credited.' },
];
const consignorEntry = classify({ name: 'consignor-entry', concept: 'c6', difficulty: 'medium', hint: 'Does it raise the cost of the consignment, or bring something in?', ask: 'Which entry is passed in the books of the consignor?', cats: OUT, items: outEvents });

const [OWNER, CUSTOMER] = ['Consignor’s A/c', 'Customer’s A/c'];
type In = 'none' | 'cash' | 'credit' | 'pay' | 'earn' | 'bad' | 'badOwn';
const IN: Record<In, Category> = {
  none: { label: 'No entry; only a note of the goods', is: 'the arrival of goods that belong to someone else' },
  cash: { label: je(BANK, OWNER), is: 'a cash sale for the consignor' },
  credit: { label: je(CUSTOMER, OWNER), is: 'a credit sale for the consignor' },
  pay: { label: je(OWNER, BANK), is: 'a payment to the consignor or on the consignor’s behalf' },
  earn: { label: je(OWNER, 'Commission A/c'), is: 'commission earned' },
  bad: { label: je(OWNER, CUSTOMER), is: 'a bad debt borne by the consignor' },
  badOwn: { label: je('Bad Debts A/c', CUSTOMER), is: 'a bad debt borne by the consignee' },
};
const inEvents: Item<In>[] = [
  { text: '{A} receives goods on consignment from {F}.', cat: 'none', near: 'cash', because: 'The goods belong to {F} and {A} owes nothing yet, so only a note is kept.' },
  { text: '{A} sends unsold goods back to {F}.', cat: 'none', near: 'pay', because: 'The goods were never recorded as an asset of {A}, so returning them needs no entry.' },
  { text: '{A} sells goods of {F} and banks the money.', cat: 'cash', near: 'credit', because: 'The money belongs to {F}, whose account is credited.' },
  { text: '{A} sells goods of {F} to a shop that will pay next month.', cat: 'credit', near: 'cash', because: 'The shop owes the price to {A}, and {A} owes it to {F}.' },
  { text: '{A} pays carriage on the goods of {F} by cheque.', cat: 'pay', near: 'earn', because: 'The expense is met for {F}, whose account is debited with it.' },
  { text: '{A} sends an advance to {F} by bank transfer.', cat: 'pay', near: 'cash', because: 'Money goes out to {F}, whose account is debited.' },
  { text: '{A} records the commission due on sales made for {F}.', cat: 'earn', near: 'pay', because: 'Commission is income of {A}, taken out of what is owed to {F}.' },
  { text: '{A} earns no del credere commission. A customer who bought goods of {F} on credit cannot pay.', cat: 'bad', near: 'badOwn', because: 'Without a del credere commission the loss belongs to {F}, whose account is debited.' },
  { text: '{A} earns a del credere commission. A customer who bought goods of {F} on credit cannot pay.', cat: 'badOwn', near: 'bad', because: 'The del credere commission makes {A} bear the loss, so {F} is not debited.' },
];
const consigneeEntry = classify({ name: 'consignee-entry', concept: 'c6', difficulty: 'medium', hint: 'Whose goods, and whose money, is it?', ask: 'Which entry is passed in the books of the consignee?', cats: IN, items: inEvents });

// ---------------------------------------------------------------- c7: the Consignment Account

type Side = 'dr' | 'cr' | 'pl' | 'agent';
const SIDES: Record<Side, Category> = {
  dr: { label: 'Debit side of the Consignment Account', is: 'a cost of the consignment' },
  cr: { label: 'Credit side of the Consignment Account', is: 'something the consignment brings in or no longer holds' },
  pl: { label: 'The consignor’s Profit and Loss Account alone', is: 'a cost of the consignor’s whole business' },
  agent: { label: 'The consignee’s own books alone', is: 'a cost or income of the consignee' },
};
const sideItems: Item<Side>[] = [
  { text: 'Item: Cost of the goods that {F} sent to {A}', cat: 'dr', near: 'cr', because: 'The goods are the first cost of the consignment.' },
  { text: 'Item: Freight that {F} paid on the goods sent to {A}', cat: 'dr', near: 'pl', because: 'The freight was paid for this consignment, so it is charged here.' },
  { text: 'Item: Carriage that {A} paid to bring the goods of {F} to the godown', cat: 'dr', near: 'agent', because: 'The consignor bears it, so it is a cost of the consignment although {A} paid it first.' },
  { text: 'Item: Commission that {F} allows {A} on the sales', cat: 'dr', near: 'pl', because: 'It is a cost of selling these goods.' },
  { text: 'Item: Sales that {A} made of the goods of {F}', cat: 'cr', near: 'agent', because: 'The goods belong to {F}, so the sales are income of the consignment.' },
  { text: 'Item: Goods of {F} still unsold with {A} at the year end', cat: 'cr', near: 'dr', because: 'They are taken out of the consignment and carried to next year.' },
  { text: 'Item: The value of goods of {F} destroyed by fire on the way to {A}', cat: 'cr', near: 'dr', because: 'An abnormal loss is taken out by a credit, so that the result of trading is not disturbed.' },
  { text: 'Item: Salaries of the head office staff of {F}', cat: 'pl', near: 'dr', because: 'They are paid for the whole business of {F}, not for this consignment.' },
  { text: 'Item: Interest that {F} pays on its bank loan', cat: 'pl', near: 'dr', because: 'It is a cost of running {F} as a whole.' },
  { text: 'Item: A bad debt that {A} bears because of a del credere commission', cat: 'agent', near: 'dr', because: '{A} has taken over this risk, so {F} loses nothing.' },
  { text: 'Item: Rent of the shop where {A} carries on a separate business', cat: 'agent', near: 'dr', because: 'The rent belongs to the other business of {A} and is no cost of the consignment.' },
];
const whichSide = classify({ name: 'which-side', concept: 'c7', difficulty: 'easy', hint: 'Is it a cost of this consignment, or something it brings in?', ask: 'Where is this item recorded?', cats: SIDES, items: sideItems, conventions: ['Goods were sent at cost.'] });

export const theoryTemplates: Template[] = [nature, whichDeal, compare, whichCommission, loadingPairs, stockTheory, whichLoss, lossPairs, consignorEntry, consigneeEntry, whichSide] as Template[];
