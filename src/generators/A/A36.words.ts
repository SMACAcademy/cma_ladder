/**
 * A36 word templates: documents and accounts of both parties (c1), entries that remove loading (c2), losses (c3),
 * valuing what is unsold (c4), commission and bad debts (c5), advances and bills (c6). Every bank is our own.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './A36.shared';

// ---------------------------------------------------------------- c1: documents and accounts

const ACCOUNT_FACTS: Fact[] = [
  fact('The Consignment Account is a nominal account of the consignor.', 'The Consignment Account is a personal account of the consignee.', 'It collects the costs and income of one consignment and ends in a profit or loss.'),
  fact('The consignee’s account in the consignor’s ledger is a personal account.', 'The consignee’s account in the consignor’s ledger is a nominal account.', 'It shows what one person owes to, or is owed by, the consignor.'),
  fact('A proforma invoice goes from the consignor to the consignee.', 'A proforma invoice goes from the consignee to the consignor.', 'It travels with the goods and tells the consignee their quantity and price. No sale is made by it.'),
  fact('An account sales goes from the consignee to the consignor.', 'An account sales goes from the consignor to the customers.', 'It reports sales, expenses, commission and what is due.'),
  fact('Goods Sent on Consignment is closed to the Trading or Purchases Account.', 'Goods Sent on Consignment is closed to the consignee’s account.', 'The goods left the consignor’s own trading stock, so its trading is relieved of their cost.'),
  fact('A consignee may keep a Consignment Inward Account to follow the goods.', 'A consignee must debit Purchases Account with the goods received.', 'The goods still belong to the consignor. A record of them is allowed, but they are not a purchase.'),
  fact('A profit on consignment belongs to the consignor alone.', 'A profit on consignment is divided with the consignee.', 'The consignee is an agent and earns a commission.'),
  fact('Unsold goods with the consignee are an asset of the consignor.', 'Unsold goods with the consignee are an asset of the consignee.', 'Ownership does not pass when goods are sent on consignment.'),
];

const trueAccounts = factTemplate({
  id: 'A36.true-accounts-and-documents', conceptId: 'c1', difficulty: 'easy', about: 'the accounts and documents of a consignment', facts: ACCOUNT_FACTS,
  hints: ['Who owns the goods, and who reports to whom?'],
});
const tfAccounts = tfTemplate({ id: 'A36.tf-accounts-and-documents', conceptId: 'c1', difficulty: 'easy', facts: ACCOUNT_FACTS, hints: ['Remember that the consignee is an agent.'] });

const inAgentsBooks = classifyTemplate<'bank' | 'debtors' | 'principal' | 'commission'>({
  id: 'A36.debit-in-the-consignees-books',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    bank: { label: 'Bank', means: 'The consignee’s Bank Account is debited when money comes in.' },
    debtors: { label: 'Consignment Debtors', means: 'The consignee keeps this account only when answering for the customers, and debits it with credit sales.' },
    principal: { label: 'The consignor’s account', means: 'The consignor is debited with whatever the consignee has paid, earned or sent.' },
    commission: { label: 'Commission', means: 'The Commission Account of the consignee is debited with losses that the commission has to cover.' },
  },
  ask: 'Which account is debited in the books of the consignee?',
  hints: ['Is a del credere commission paid? Then the credit customers are debtors of the consignee.'],
  items: [
    item('The consignee, who earns no del credere commission, sells goods for cash.', 'bank', 'debtors', 'Money has come in; the consignor is credited.'),
    item('A credit customer pays a consignee who earns a del credere commission.', 'bank', 'principal', 'Money has come in, and Consignment Debtors is credited. The consignor was credited at the time of the sale.'),
    item('Without a del credere commission, a credit customer pays the consignee.', 'bank', 'debtors', 'Money has come in. It is owed to the consignor, who is credited now.'),
    item('The insurer of the consignor’s goods pays a claim to the consignee.', 'bank', 'principal', 'Money has come in for the consignor, who is credited.'),
    item('With a del credere commission, the consignee sells goods on credit.', 'debtors', 'principal', 'The customers owe the consignee, who owes the price to the consignor.'),
    item('A shop buys goods on a month’s credit from a consignee who bears the bad debts.', 'debtors', 'bank', 'The shop is a debtor of the consignee, who has taken over the risk.'),
    item('The consignee pays the unloading of the goods.', 'principal', 'commission', 'The expense was met for the consignor, who has to bear it.'),
    item('The consignee accepts a bill drawn by the consignor as an advance.', 'principal', 'bank', 'The advance is a payment to the consignor, made by a bill. Bills Payable is credited.'),
    item('The consignee records the commission earned on the sales.', 'principal', 'commission', 'The commission is owed by the consignor. The Commission Account is credited.'),
    item('The consignee sends a bank draft for the balance due.', 'principal', 'bank', 'The debt to the consignor is paid; the bank is credited.'),
    item('The consignee, who earns a del credere commission, closes the bad debts of the year.', 'commission', 'principal', 'The commission was paid for this risk, so the bad debts are set against it.'),
    item('The year ends, and the consignee transfers the commission to profit and loss.', 'commission', 'principal', 'The commission is an income with a credit balance. A debit closes it.'),
    item('A discount to a customer falls on a consignee who earns a del credere commission. It is set against the reward for the risk.', 'commission', 'debtors', 'The discount is a loss of the consignee and lowers what was earned. Consignment Debtors is credited.'),
  ],
});

const match = matchTemplate({
  id: 'A36.match-event-and-entry',
  conceptId: 'c1',
  difficulty: 'medium',
  intro: 'Match each event with its entry in the books of the consignor. No del credere commission is paid, and goods are recorded at cost.',
  heads: ['Event', 'Entry'],
  pairs: [
    ['Goods sold on credit by the consignee', 'Consignment Debtors Dr. To Consignment'],
    ['Goods sold for cash by the consignee', 'Consignee Dr. To Consignment'],
    ['The consignee collects from credit customers', 'Consignee Dr. To Consignment Debtors'],
    ['A credit customer cannot pay', 'Consignment Dr. To Consignment Debtors'],
    ['The consignee accepts a bill as an advance', 'Bills Receivable Dr. To Consignee'],
    ['The consignee pays unloading charges', 'Consignment Dr. To Consignee'],
    ['Goods come back from the consignee', 'Goods Sent on Consignment Dr. To Consignment'],
    ['Goods are destroyed by fire on the way', 'Abnormal Loss Dr. To Consignment'],
    ['Goods remain unsold at the year end', 'Consignment Stock Dr. To Consignment'],
    ['The insurer admits a claim but has not paid', 'Insurance Claim Dr. To Abnormal Loss'],
  ],
  hints: ['Without a del credere commission the credit customers owe the consignor.'],
});

// ---------------------------------------------------------------- c2: entries for loading

const loadingEntry = classifyTemplate<'sent' | 'open' | 'close' | 'lost'>({
  id: 'A36.entry-that-removes-the-loading',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    sent: { label: 'Goods Sent on Consignment Dr. To Consignment', means: 'This entry takes the loading out of goods sent in the year.' },
    open: { label: 'Stock Reserve Dr. To Consignment', means: 'This entry releases the reserve kept on stock that was unsold at the start of the year.' },
    close: { label: 'Consignment Dr. To Stock Reserve', means: 'This entry sets a reserve against goods unsold at the end of the year.' },
    lost: { label: 'Consignment Dr. To Abnormal Loss', means: 'This entry brings an abnormal loss from invoice price down to cost.' },
  },
  ask: 'Which entry removes the loading, in the books of the consignor?',
  conventions: ['All goods are first recorded at invoice price, on both sides of the Consignment Account.'],
  hints: ['Did the goods come in on the debit side or go out on the credit side?', 'The loading entry is on the other side.'],
  items: [
    item('Thirty cartons are despatched to the consignee in June.', 'sent', 'close', 'The goods were debited to the Consignment Account at invoice price, so the loading is credited.'),
    item('A second lot follows in the month of Diwali.', 'sent', 'open', 'It is a new despatch, debited at invoice price; its loading is credited out of the same Goods Sent account.'),
    item('The consignor adds up all the goods sent in the year at invoice price.', 'sent', 'close', 'They are the main debit of the account, so their loading is a credit.'),
    item('The books of a new year open with goods that the consignee could not sell last year.', 'open', 'close', 'The stock is debited at invoice price and the reserve made last year is released.'),
    item('Twelve cartons brought forward from March are on the debit side in April.', 'open', 'sent', 'Their loading was put into a reserve in March, and the reserve is now credited to the consignment.'),
    item('The reserve made on last year’s unsold goods is no longer needed on the first day of the year.', 'open', 'close', 'It passes to the credit of the Consignment Account.'),
    item('On 31 March the consignee still holds forty cartons.', 'close', 'open', 'The stock is credited at invoice price, so a reserve is debited for the profit not yet earned.'),
    item('Goods that arrived in February are in the godown when the books are closed.', 'close', 'sent', 'They are unsold stock, credited at invoice price. A reserve removes the loading.'),
    item('The account sales for the last month of the year lists goods not yet sold.', 'close', 'open', 'They are credited as stock at invoice price; the loading in them is set aside in a reserve.'),
    item('A lorry with fifteen cartons is burnt on the highway.', 'lost', 'close', 'The goods were credited as an abnormal loss at invoice price, so the loading is debited to bring the loss to cost.'),
    item('Thieves break into the godown of the consignee and take six cartons.', 'lost', 'close', 'The abnormal loss was entered at invoice price and is brought down to cost.'),
    item('A flood in the godown ruins ten cartons.', 'lost', 'sent', 'The goods leave the consignment as an abnormal loss, and that loss is shown at cost.'),
  ],
});

// ---------------------------------------------------------------- c3 and c4: losses and values

const LOSS_FACTS: Fact[] = [
  fact('A normal loss is borne by the good units and has no entry of its own.', 'A normal loss is credited to the Consignment Account at cost.', 'It could not be avoided, so it is part of the cost of getting the good units.'),
  fact('Goods lost on the way are valued without any expense of the consignee.', 'Goods lost on the way are valued with a share of unloading paid by the consignee.', 'They never arrived, so nothing was spent on unloading them.'),
  fact('The cost of an abnormal loss is not affected by whether it was insured.', 'The cost of an abnormal loss is not recorded when it was fully insured.', 'The claim is set against the loss in a second step. The goods leave the consignment in any case.'),
  fact('An abnormal loss is credited to the Consignment Account.', 'An abnormal loss is debited to the Consignment Account.', 'It is taken out so that the result of trading is not disturbed by an accident.'),
  fact('Godown rent paid by the consignee is left out of the value of unsold stock.', 'Godown rent paid by the consignee is added to the value of unsold stock.', 'It recurs while the goods are kept. Only the cost of bringing them to the godown counts.'),
  fact('Import duty paid by the consignee is included in the value of unsold stock.', 'Import duty paid by the consignee is left out of the value of unsold stock.', 'The goods could not have reached the godown without it, so it is a part of their cost.'),
  fact('Goods in transit at the year end are valued with the consignor’s expenses only.', 'Goods in transit at the year end are valued with the expenses of both parties.', 'The consignee has spent nothing on goods that have not arrived.'),
  fact('Unsold stock is carried at net realisable value if that is below cost.', 'Unsold stock is carried at net realisable value if that is above cost.', 'A likely loss is recorded, but a profit waits until the goods are sold.'),
  fact('Commission on goods already sold does not enter the value of unsold stock.', 'Commission on goods already sold is spread over the unsold stock as well.', 'It was earned by the sales and belongs to them.'),
  fact('Goods damaged and sold cheaply cause a loss after the scrap money is deducted.', 'Goods damaged and sold cheaply are left in the unsold stock at full cost.', 'What they fetched makes the abnormal loss smaller. They are no longer stock.'),
];

const threeLosses = statementsTemplate({
  id: 'A36.three-statements-losses-and-stock', conceptId: 'c4', difficulty: 'complex', about: 'losses and unsold goods in a consignment', facts: LOSS_FACTS,
  hints: ['For each cost ask: had it been spent on these goods by then, and was it spent to bring them in?'],
});

// ---------------------------------------------------------------- c5: commission and the credit customers

const inOwnersBooks = classifyTemplate<'agent' | 'debtors' | 'consignment' | 'none'>({
  id: 'A36.debit-when-goods-are-sold-on-credit',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    agent: { label: 'The consignee’s account', means: 'The consignee is debited with what the consignee has to pay over: money collected, and sales for which the consignee answers.' },
    debtors: { label: 'Consignment Debtors', means: 'The consignor opens this account for credit customers when the consignee does not answer for them.' },
    consignment: { label: 'Consignment', means: 'The Consignment Account is debited with costs and losses that the consignor bears in selling these goods.' },
    none: { label: 'No entry is needed', means: 'Dealings between the consignee and the customers stay out of the consignor’s books when the consignee answers for them.' },
  },
  ask: 'Which account is debited in the books of the consignor?',
  hints: ['With a del credere commission the consignor looks to the consignee alone.', 'Without it the customers are debtors of the consignor.'],
  items: [
    item('The consignee earns a del credere commission and sells goods on credit.', 'agent', 'debtors', 'The consignee has promised the price, so the consignor treats the sale like one for cash.'),
    item('No del credere commission is paid. The consignee collects money from a credit customer.', 'agent', 'none', 'The consignee now holds money of the consignor. Consignment Debtors is credited.'),
    item('Goods are sold for cash by a consignee without a del credere commission.', 'agent', 'debtors', 'The consignee holds the money.'),
    item('The consignee, who earns an ordinary commission only, sells goods on credit.', 'debtors', 'agent', 'The customers owe the consignor, since the consignee does not answer for them.'),
    item('A trader buys on two months’ credit. The consignee is paid 5% for selling and nothing for the risk.', 'debtors', 'agent', 'The risk stays with the consignor, so the trader is a debtor of the consignor.'),
    item('No del credere commission is paid, and a credit customer becomes insolvent.', 'consignment', 'debtors', 'The loss is the consignor’s. Consignment Debtors is credited.'),
    item('A cash discount is allowed to a credit customer. No del credere commission is paid.', 'consignment', 'none', 'It is a cost of selling these goods, borne by the consignor.'),
    item('The consignor records a del credere commission of 2% for the year.', 'consignment', 'agent', 'It is a cost of the consignment. The consignee is credited.'),
    item('The consignor records the commission due to the consignee on credit sales.', 'consignment', 'agent', 'Commission is a cost of the consignment, whether the sale was for cash or on credit.'),
    item('A del credere commission is paid, and a credit customer becomes insolvent.', 'none', 'consignment', 'The consignee bears the loss, which the commission was paid for.'),
    item('A credit customer pays a consignee who earns a del credere commission.', 'none', 'agent', 'The consignee was debited at the time of the sale already.'),
    item('A del credere consignee gives a slow customer another month to pay.', 'none', 'debtors', 'It is a matter between the consignee and the customer.'),
  ],
});

const COMMISSION_FACTS: Fact[] = [
  fact('Del credere commission is worked on total sales unless the terms limit it.', 'Del credere commission is worked on bad debts unless the terms change it.', 'It is a price for taking a risk, agreed in advance as a rate on sales.'),
  fact('An over-riding commission leaves the risk of bad debts with the consignor.', 'An over-riding commission moves the risk of bad debts to the consignee.', 'It rewards a better price or higher sales. Only a del credere commission covers bad debts.'),
  fact('A consignee may earn all three kinds of commission on the same sales.', 'A consignee may earn only one kind of commission on the same sales.', 'Each is paid for something else: selling, bearing risk, and beating a set level.'),
  fact('With a del credere commission the consignor debits the consignee with credit sales.', 'With a del credere commission the consignor debits the customers with credit sales.', 'The consignee answers for the price.'),
  fact('Without a del credere commission a bad debt lowers the consignor’s profit.', 'Without a del credere commission a bad debt lowers the consignee’s commission.', 'The risk stays with the owner of the goods, and commission on the sale is still due.'),
  fact('Bad debts borne by the consignee are set against the consignee’s commission.', 'Bad debts borne by the consignee are debited to the consignor’s account.', 'They are the cost of the promise for which the commission was paid.'),
  fact('An over-riding commission may be fixed as a share of the price above a set level.', 'An over-riding commission may be fixed only as a share of the total sales.', 'The terms decide. A share of the excess, or a rate on sales beyond a target, are both usual.'),
  fact('Commission is a cost of the consignment in the books of the consignor.', 'Commission is an income of the consignment in the books of the consignor.', 'It is paid for selling the goods, and lowers the profit on them.'),
];

const trueCommission = factTemplate({
  id: 'A36.true-commission-and-bad-debts', conceptId: 'c5', difficulty: 'complex', about: 'commission and bad debts', facts: COMMISSION_FACTS,
  hints: ['What is each kind of commission paid for?'], ask: 'false',
});

// ---------------------------------------------------------------- c6: advances

const ADVANCE_FACTS: Fact[] = [
  fact('An advance from the consignee is credited to the consignee’s account.', 'An advance from the consignee is credited to the Consignment Account.', 'It is money received before the goods are sold, and is no income of the consignment.'),
  fact('A bill accepted by the consignee as an advance lowers the final draft.', 'A bill accepted by the consignee as an advance raises the final draft.', 'The bill is a payment on account, so less remains to be sent.'),
  fact('Discount on a consignee’s bill is a finance cost, charged to profit and loss.', 'Discount on a consignee’s bill is recovered from the consignee.', 'The consignor chose to have the money early, so the consignor bears the cost. It is no cost of selling the goods.'),
  fact('A security deposit is normally carried forward in proportion to unsold goods.', 'A security deposit is normally carried forward in full until all is sold.', 'The part for goods already sold is set off against what is owed for them.'),
  fact('The consignee makes no entry when the consignor discounts the bill.', 'The consignee credits the consignor when the consignor discounts the bill.', 'The consignee must meet the bill on its due date, whoever holds it by then.'),
  fact('The consignor records a bill accepted by the consignee as a Bill Receivable.', 'The consignor records a bill accepted by the consignee as a Bill Payable.', 'The consignee has promised to pay the consignor.'),
  fact('Unsold goods are not a part of what the consignee owes.', 'Unsold goods are a part of what the consignee owes.', 'The consignee owes money only for goods that are sold.'),
  fact('An advance larger than the money due makes the consignee a creditor.', 'An advance larger than the money due is a profit of the consignor.', 'The balance is owed back, or is set off against later sales.'),
];

const trueAdvances = factTemplate({
  id: 'A36.true-advances-and-bills', conceptId: 'c6', difficulty: 'easy', about: 'advances and bills in a consignment', facts: ADVANCE_FACTS,
  hints: ['An advance is a debt to the consignee until goods are sold.'],
});

export const wordTemplates: Template[] = [
  trueAccounts, tfAccounts, inAgentsBooks, match, loadingEntry, threeLosses, inOwnersBooks, trueCommission, trueAdvances,
].map((t) => twoMarks(t as Template));
