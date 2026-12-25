/** F24 word templates: the costs of credit, the five Cs, credit decisions, factoring, and dealing with suppliers. */
import type { Template } from '../api';
import { cat, classifyTemplate, fact, factTemplate, item, scene, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F23.shared';

type Cost = 'capital' | 'office' | 'chase' | 'default';
const costs = classifyTemplate<Cost>({
  id: 'F24.which-cost-of-credit',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    capital: cat('Capital cost', 'This is the cost of the money tied up until customers pay.'),
    office: cat('Administration cost', 'This is the cost of checking customers and keeping their accounts.'),
    chase: cat('Delinquency cost', 'This is the extra cost of customers who pay late: reminders, visits and extra interest.'),
    default: cat('Default cost', 'This is the loss when a debt is never paid.'),
  },
  ask: 'Which cost of giving credit is this?',
  hints: ['Is the customer new, on time, late, or never going to pay?'],
  items: [
    item('Interest on the bank overdraft that carries the company until its dealers pay.', 'capital', 'chase', 'The money is needed simply because sales are not paid at once.'),
    item('Income given up because ₹ 20 lakh is out with customers and not invested.', 'capital', 'default', 'Own money tied up in debts has a cost too.'),
    item('A longer credit period adds to the loan needed for working capital, and so to interest.', 'capital', 'office', 'More days of credit need more funds.'),
    item('Fees paid to an agency for reports on new customers.', 'office', 'chase', 'The reports are bought before credit is given.'),
    item('Salary of the clerks who keep the ledger of customers.', 'office', 'chase', 'The ledger is kept for all customers, good or bad.'),
    item('Cost of software that sets and watches credit limits.', 'office', 'capital', 'It is a cost of running the credit department.'),
    item('Travel of staff who visit shops whose bills are two months overdue.', 'chase', 'default', 'The customers are late, and money is spent to make them pay.'),
    item('A lawyer’s fee for notices to dealers who have not paid on time.', 'chase', 'default', 'It is spent to collect a late debt.'),
    item('Extra interest because some customers pay forty days after the due date.', 'chase', 'capital', 'This part of the cost of funds comes from late payment, beyond the credit agreed.'),
    item('A dealer closes down, and the ₹ 60,000 owed is written off.', 'default', 'chase', 'The money will not come in at all.'),
    item('Goods worth ₹ 25,000 sent to a firm that turned out to be false.', 'default', 'chase', 'Nobody is there to pay, so the sum is lost.'),
    item('The part of a debt that a customer’s bankruptcy leaves unpaid.', 'default', 'capital', 'It is a debt that is never paid.'),
  ],
});

type C = 'character' | 'capacity' | 'capital' | 'collateral';
const fiveCs = classifyTemplate<C>({
  id: 'F24.what-the-evidence-shows',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    character: cat('Character', 'This is about the customer’s will to pay.'),
    capacity: cat('Capacity', 'This is about the customer’s ability to pay out of the business.'),
    capital: cat('Capital', 'This is about the customer’s own funds and financial strength.'),
    collateral: cat('Collateral', 'This is about security that can be taken if the debt is not paid.'),
  },
  ask: 'Which of the Cs of credit does this evidence speak to first?',
  hints: ['The will to pay, the cash to pay, the wealth behind it, or the security given?'],
  items: [
    item('Three other suppliers say that the customer has always paid on the day.', 'character', 'capacity', 'A record of paying on time shows the will to pay.'),
    item('The customer once denied receiving goods that a delivery note proves.', 'character', 'capital', 'It throws doubt on honesty.'),
    item('The owner told the company at once about a delay and gave a new date, and kept it.', 'character', 'capacity', 'Openness and a kept promise show the will to pay.'),
    item('The shop’s cash flow from sales covers its monthly bills twice over.', 'capacity', 'capital', 'It shows that money for payments comes in from the business.'),
    item('The customer’s factory has orders for nine months ahead and good margins.', 'capacity', 'character', 'The business should bring in the cash to pay.'),
    item('Interest and rent take up almost all of the customer’s income.', 'capacity', 'collateral', 'Little cash is left to pay new bills.'),
    item('The customer’s balance sheet shows own funds of four times its debts.', 'capital', 'capacity', 'Owners’ funds are the strength behind the business.'),
    item('Losses have eaten up most of the owners’ funds.', 'capital', 'character', 'There is little wealth left to fall back on.'),
    item('The partners have put in more of their own money this year.', 'capital', 'collateral', 'It adds to the firm’s own funds.'),
    item('The customer offers a bank guarantee for the value of the goods.', 'collateral', 'capital', 'If the customer does not pay, the bank will.'),
    item('Goods will lie in a warehouse, and the seller holds the key until payment.', 'collateral', 'character', 'The goods are security for the debt.'),
    item('The owner is ready to pledge a fixed deposit for the credit limit.', 'collateral', 'capital', 'The deposit can be claimed if the debt is not paid.'),
  ],
});

const CREDIT: Fact[] = [
  fact('Giving credit can raise sales and contribution as well as costs.', 'Giving credit raises costs and leaves sales and contribution unchanged.', 'Buyers who cannot pay at once can still buy.'),
  fact('Looser credit standards usually bring more sales and more bad debts.', 'Looser credit standards usually bring more sales and fewer bad debts.', 'Weaker customers are accepted along with the good ones.'),
  fact('Terms of “2/10, net 30” give 2% off for payment within 10 days.', 'Terms of “2/10, net 30” give 10% off for payment within 2 days.', 'The first figure is the discount, and the second is the number of days.'),
  fact('A credit limit caps how much a customer may owe at a time.', 'A credit limit caps how much a customer may buy in a year.', 'A customer who pays quickly can buy many times the limit in a year.'),
  fact('A policy of no credit at all can be costly in a trade where others give credit.', 'A policy of no credit at all is the most profitable in any trade.', 'Buyers go to those who let them pay later, and their contribution is lost.'),
  fact('Zero bad debts may be a sign that credit standards are too strict.', 'Zero bad debts are proof that credit standards are at their best.', 'Good sales may have been refused along with the bad ones.'),
  fact('A cash discount cuts the price for early payment, not for a large order.', 'A cash discount cuts the price for a large order, not for early payment.', 'A cut for a large order is a trade or quantity discount.'),
  fact('An ageing table shows how long debts have been unpaid, group by group.', 'An ageing table shows how long customers have been in business, group by group.', 'It points to the debts that need attention.'),
  fact('Collection letters that are too harsh can lose good customers.', 'Collection letters that are harsh have no effect on later sales.', 'Collection has to be firm without spoiling the trade.'),
  fact('An average collection period can hide a few very old debts.', 'An average collection period shows each very old debt by itself.', 'Quick payers pull the average down.'),
];

const FACTOR: Fact[] = [
  fact('Under factoring without recourse, the factor bears the loss when a customer cannot pay.', 'Under factoring without recourse, the seller bears the loss when a customer cannot pay.', 'Without recourse means that the factor cannot turn back to the seller for such a loss.'),
  fact('Under factoring with recourse, a debt that a customer fails to pay comes back to the seller.', 'Under factoring with recourse, a debt that a customer fails to pay stays with the factor.', 'Recourse is the right to turn back to the seller.'),
  fact('The commission is usually higher without recourse than with it.', 'The commission is usually lower without recourse than with it.', 'The factor is paid for the extra risk.'),
  fact('A factor can keep the ledger of customers and collect the money.', 'A factor lends money but never keeps the ledger or collects debts.', 'These services are what sets factoring apart from a plain loan.'),
  fact('The factor’s reserve is paid over when customers have paid.', 'The factor’s reserve is a part of the commission.', 'It covers returns and disputes until then.'),
  fact('In maturity factoring, no advance is paid before the date fixed for payment.', 'In maturity factoring, the full sum is advanced on the day of sale.', 'The factor collects and keeps the accounts, but does not lend.'),
  fact('Money raised by factoring does not come from a long-term loan.', 'Money raised by factoring is a kind of long-term loan.', 'It comes from sales that have been made already.'),
  fact('Forfaiting is used mostly for export bills of a longer term, without recourse.', 'Forfaiting is used mostly for home sales of a few days, with recourse.', 'The exporter sells the claim once and bears no later risk of non-payment.'),
  fact('Bill discounting deals with single bills, while factoring usually covers a whole flow of debts.', 'Factoring deals with a single bill, while bill discounting usually covers a whole flow of debts.', 'A factor takes over debts as they arise, under one agreement.'),
  fact('Customers are told to pay the factor when the arrangement is disclosed.', 'Customers are told nothing when the arrangement is disclosed.', 'In undisclosed factoring they go on paying the seller.'),
];

const DECISIONS: Scene[] = [
  scene('A company lengthens its credit period from 30 to 60 days for all customers. Which customers should it count when it works out the extra money tied up?', 'All of them, old and new', [
    ['Only the new ones, as only they bring new sales', 'Forgot how old customers will act.', 'Old customers will take the 60 days as well.'],
    ['Only the old ones, as the new ones pay for themselves', 'Left out the debts of new customers.', 'New sales are on credit too, for 60 days.'],
    ['None, as the money comes back in the end', 'Took the return of the money for the absence of a cost.', 'While it is out it has to be financed.'],
  ], 'Sales to old customers stay the same, but their bills stay unpaid for twice as long. New customers owe money for 60 days as well.'),
  scene('The sales manager wants to accept a class of customers with bad debts of 9%. Contribution is 25% of sales. The finance manager says that no class with bad debts above 5% should be accepted. What is the sound way to decide?', 'Set all extra income against all extra costs', [
    ['Hold to the 5% rule, as rules must be kept', 'Put a rule of thumb above the figures.', 'A class that loses 9% may still leave a surplus out of 25%.'],
    ['Accept, as 25% is more than 9%', 'Left out the other costs.', 'Collection and the money tied up have to be paid from the 25% too.'],
    ['Refuse, as any bad debt is a loss', 'Looked at one side only.', 'Refusing also refuses the contribution.'],
  ], 'The question is whether contribution pays for bad debts, collection and the cost of funds. No single percentage settles it.'),
  scene('In a small town, a tyre dealer pays every supplier late but has never failed to pay. How should a credit manager see such a customer?', 'Worth serving, if the cost of waiting is covered', [
    ['Never worth serving, as late means unsafe', 'Took slow payment for a loss.', 'The money comes in the end. It is the waiting that costs.'],
    ['As good as one who pays on the due date', 'Took the wait as free.', 'Extra weeks of credit have to be financed.'],
    ['To be refused until the dealer finds a guarantor', 'Asked for security against a risk that has not shown itself.', 'The dealer does pay. The trouble is time.'],
  ], 'Slow payers raise the cost of funds and of reminders, but not the loss from bad debts. The margin on their orders may pay for that.'),
  scene('A company measures debts by the average collection period, which has stayed at 40 days. Yet more debts are being written off. Which report should it ask for?', 'An ageing schedule of its debts', [
    ['A list of all sales by product', 'Looked at sales and not at debts.', 'It would not show which debts are old.'],
    ['A cash budget for the next quarter', 'Chose a plan in place of a control.', 'It uses estimates of collection, but does not show old debts.'],
    ['A statement of its own creditors by age', 'Mixed up debtors and creditors.', 'The losses come from customers.'],
  ], 'Quick payers can hide old debts in an average. A table by age brings them out.'),
  scene('An order from a customer would take the account above its credit limit. The customer has always paid on time and says that a large new contract is the reason. What is the best first step?', 'Look at the facts again and review the limit', [
    ['Send the goods, as the record is spotless', 'Let the past settle a new and larger risk.', 'The sum at risk is larger now, so it needs a fresh look.'],
    ['Refuse the order, as a limit is a limit', 'Treated the limit as fixed for ever.', 'Limits are there to raise questions, and can be changed.'],
    ['Ask for cash on this and all later orders', 'Went back on credit that has worked well.', 'It could drive away a good customer.'],
  ], 'A limit is a signal to look again. If the contract and the accounts support it, the limit can be raised.'),
  scene('Which step usually comes last in collecting an overdue debt?', 'Action in court', [
    ['A phone call to the customer', 'Put an early step last.', 'A call is cheap and comes soon after a reminder.'],
    ['A polite reminder by letter', 'Put the first step last.', 'Most late bills are paid after a reminder.'],
    ['A visit by the salesperson', 'Stopped before the end.', 'A visit is firmer than a call, but it is still short of the law.'],
  ], 'Steps grow firmer and dearer. The law is slow and costly, and usually ends the trade with that customer.'),
  scene('A soap maker sells to thousands of small shops through a few wholesalers. For which reason is it easier for the soap maker to give credit to the wholesalers only?', 'Fewer accounts to check and to follow', [
    ['Wholesalers never fail to pay', 'Took size for certainty.', 'A wholesaler can fail too, and then the loss is large.'],
    ['Small shops are not allowed to have credit', 'Invented a rule.', 'They may get credit from the wholesalers.'],
    ['Sales to wholesalers need no money at all', 'Took a smaller cost for none.', 'Their bills are unpaid for a time as well.'],
  ], 'Checking and collecting cost money for each account, large or small. The wholesalers take over the credit to small shops.'),
  scene('A maker of air coolers sends goods to dealers in January and asks for payment only in May, when dealers have sold them. What is this arrangement called?', 'Seasonal dating', [
    ['Factoring', 'Took longer credit for a sale of debts.', 'No factor is there. The maker itself waits for the money.'],
    ['Cash discount', 'Took any favour to a buyer for a discount.', 'The price is the same. It is the date of payment that has moved.'],
    ['Cash on delivery', 'Turned the terms round.', 'Dealers pay long after delivery, not at the door.'],
  ], 'The maker clears its store early and can produce evenly. The dealers hold stock before the season without paying for it.'),
  scene('A company sells through an agent who takes the risk of bad debts in return for an extra commission. What is this extra commission called?', 'Del credere commission', [
    ['Factoring commission', 'Took the agent for a factor.', 'A factor takes over the debts themselves. This agent only guarantees them.'],
    ['Underwriting commission', 'Chose the commission on an issue of shares.', 'It is paid for a promise to take up securities that are not sold.'],
    ['Cash discount', 'Mixed up a payment to the agent and a cut for the buyer.', 'It is the agent, not the buyer, who is paid here.'],
  ], 'The agent makes good the loss if a customer does not pay, and is paid for that risk.'),
];

const SUPPLIERS: Scene[] = [
  scene('Taking no discount on terms of 2/10, net 60 costs a company about 15% a year. Its bank lends at 11%. A manager says: “Never pay before you must.” What should the company do?', 'Borrow from the bank and take the discount', [
    ['Pay on day 60, as suppliers’ credit is free', 'Took credit from a supplier for free money.', 'It is free only for the first 10 days. After that it costs the discount.'],
    ['Pay on day 30, half way between the two', 'Split the difference.', 'On day 30 the discount is lost already, so there is no gain in paying before day 60.'],
    ['Pay on day 1, to be sure of the discount', 'Paid earlier than needed.', 'The discount is the same on day 10, and the money can be used until then.'],
  ], 'Money from the supplier costs more than money from the bank. So the bank should pay the supplier on day 10.'),
  scene('Missing a supplier’s discount costs a company 9% a year. Its cheapest loan costs 13%, and it has no spare cash. When should it pay?', 'On the last day of the credit period', [
    ['On the last day of the discount period', 'Took the discount in any case.', 'It would have to borrow at 13% to save 9%.'],
    ['On the day the goods arrive', 'Paid before anything was due.', 'It would lose the free days and gain nothing.'],
    ['Some weeks after the credit period ends', 'Went beyond what was agreed.', 'Paying late breaks the terms and can cost goodwill and supplies.'],
  ], 'Here the supplier’s money is cheaper than the bank’s, so it should be used for the whole period agreed, and no longer.'),
  scene('A company starts to pay all suppliers three weeks late to save cash. Which cost of this is hardest to see in the accounts?', 'Worse service and prices from suppliers', [
    ['Interest that suppliers charge on late bills', 'Chose a cost that is printed on a bill.', 'Such interest is entered in the accounts.'],
    ['Discounts lost on invoices paid late', 'Chose a cost that can be read from invoices.', 'Lost discounts can be counted.'],
    ['Fees for cheques that are returned unpaid', 'Chose a bank charge.', 'It appears on the bank statement.'],
  ], 'A supplier who waits too often may deliver late, raise prices or serve others first. No ledger shows that as the cost of late payment.'),
  scene('A supplier wants to give 60 days’ credit and still have cash at once from its bank. Which form of trade credit suits it best?', 'A bill that the buyer accepts', [
    ['An open account in its ledger', 'Chose the usual form without looking at the need.', 'The buyer has signed nothing that a bank could discount.'],
    ['A cash discount of 2% for all buyers', 'Mixed up credit and a price cut.', 'It may bring some cash early, but the supplier wants to give 60 days.'],
    ['Cash before delivery on each order', 'Chose terms with no credit in them.', 'The buyer would get no credit at all.'],
  ], 'The buyer accepts the bill and pays on day 60. The supplier can discount the bill with its bank in the meantime.'),
  scene('What makes credit from suppliers grow by itself when a business grows?', 'It rises with purchases, on the same terms', [
    ['Suppliers must by law give more each year', 'Invented a rule.', 'Credit is given by agreement.'],
    ['The bank adds it to the overdraft limit', 'Mixed up two sources.', 'Suppliers’ credit does not pass through the bank.'],
    ['It is a share of the company’s yearly profit', 'Tied it to the wrong figure.', 'It depends on what is bought and on the days allowed.'],
  ], 'It is a spontaneous source: twice the purchases on 30 days’ credit leave twice the sum owed.'),
  scene('A small supplier asks a large customer to agree to payment in 20 days in place of 60, and offers a lower price. What should the customer compare?', 'The price cut and the cost of 40 days of funds', [
    ['The price cut and the supplier’s own profit margin', 'Looked at the supplier’s side.', 'What matters to the customer is its own saving and its own cost.'],
    ['The new price and the prices of last year', 'Compared with the past.', 'The choice is between two offers that are open now.'],
    ['The 20 days and its own collection period', 'Compared two periods that need not match.', 'Money has a cost, so the days have to be turned into rupees.'],
  ], 'Paying 40 days sooner means that money has to be found for 40 days. If the price cut is worth more than that, the offer is good.'),
  scene('An invoice for ₹ 1,00,000 has terms of 1/15, net 45. On which two days should a careful buyer think of paying?', 'Day 15 or day 45', [
    ['Day 1 or day 15', 'Forgot that days before the 15th bring no more discount.', 'The discount is the same on day 15.'],
    ['Day 1 or day 45', 'Took the first day for the discount.', 'The discount holds until day 15, so there is no need to pay on day 1.'],
    ['Day 30 or day 45', 'Chose a day in the middle.', 'On day 30 the discount is gone, and 15 more days are free.'],
  ], 'Between day 1 and day 15 the price is ₹ 99,000, and after that it is ₹ 1,00,000. In each case the last day costs least.'),
  scene('A company does not take a discount because its cash is short, though it knows that the discount is worth 37% a year. What does this most likely point to?', 'Poor planning of short-term finance', [
    ['A discount that is too small to matter', 'Judged by the 2% and not by the yearly rate.', 'A rate of 37% a year is far above the cost of most loans.'],
    ['A supplier who charges too high a price', 'Moved to another question.', 'Nothing is said about the price.'],
    ['Good use of the supplier’s money', 'Took any credit for cheap credit.', 'This credit is very dear.'],
  ], 'With a bank limit arranged in time, the company could pay early and save most of the 37%.'),
  scene('Which cost should a buyer weigh against the gain from a longer credit period offered by a new supplier?', 'Any higher price or lower quality', [
    ['The depreciation of its own machines', 'Chose a cost that does not change.', 'Machines wear out just the same with either supplier.'],
    ['The credit period it gives to its customers', 'Mixed up two sides of the business.', 'That stays the same whichever supplier is chosen.'],
    ['The dividend it paid in the last year', 'Chose a past payment.', 'It does not depend on the supplier.'],
  ], 'Long credit is often paid for in the price. The buyer should compare the whole offer.'),
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'F24.true-giving-credit', conceptId: 'c1', difficulty: 'easy', about: 'giving credit to customers', facts: CREDIT, hints: ['Think of what credit brings in as well as what it costs.'] }),
    costs,
    fiveCs,
    sceneTemplate({ id: 'F24.credit-decisions', conceptId: 'c2', difficulty: 'medium', scenes: DECISIONS, hints: ['What changes because of the decision, on both sides?'] }),
    statementsTemplate({ id: 'F24.three-statements-factoring', conceptId: 'c6', difficulty: 'medium', about: 'factoring', facts: FACTOR, hints: ['Who has the debt, who collects it, and who bears the loss?'] }),
    sceneTemplate({ id: 'F24.dealing-with-suppliers', conceptId: 'c8', difficulty: 'complex', scenes: SUPPLIERS, hints: ['Compare the cost of the supplier’s money with the cost of other money.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F24.tf-factoring', conceptId: 'c6', difficulty: 'easy', facts: FACTOR, hints: ['Who has the debt, and who bears the loss?'] }),
];
