/**
 * A37 word templates: telling the methods apart (c1), entries in separate books (c2), in the books of a party who
 * records everything (c3) or only their own dealings (c4), and unsold goods, year ends and conversion (c6).
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './A36.shared';

// ---------------------------------------------------------------- c1: the methods

const METHOD_FACTS: Fact[] = [
  fact('All methods of keeping venture accounts give the same profit.', 'Each method of keeping venture accounts gives another profit.', 'The dealings are the same. Only the place where they are written differs.'),
  fact('A Joint Bank Account is found only with a separate set of books.', 'A Joint Bank Account is found only with memorandum records.', 'Without a separate set the parties use their own bank accounts.'),
  fact('Separate books suit a large venture that lasts for some time.', 'Separate books suit a small venture that is over in a few days.', 'They take work, which pays when there are many dealings to follow.'),
  fact('A Memorandum Joint Venture Account is not a part of the double entry.', 'A Memorandum Joint Venture Account is a ledger account of both parties.', 'It is a working that joins the dealings of both parties to find the profit.'),
  fact('“Joint Venture with Vikram Account” is a personal account.', '“Joint Venture with Vikram Account” is a nominal account.', 'Its balance is what Vikram owes, or is owed. It does not show the profit of the venture.'),
  fact('A Joint Venture Account that ends in profit or loss is a nominal account.', 'A Joint Venture Account that ends in profit or loss is a personal account.', 'It collects the costs and the income of the venture.'),
  fact('With no separate books, a co-venturer who needs the profit asks the other for a statement.', 'With no separate books, a co-venturer finds the profit from own dealings alone.', 'The dealings of both parties are needed to find the result.'),
  fact('In separate books, money from a private purse is credited to the person who paid.', 'In separate books, money from a private purse is credited to the Joint Bank Account.', 'The venture owes that person the money. Nothing has left the joint bank.'),
];

const trueMethods = factTemplate({
  id: 'A37.true-methods-of-recording', conceptId: 'c1', difficulty: 'easy', about: 'the methods of keeping the accounts of a joint venture', facts: METHOD_FACTS,
  hints: ['Which accounts belong to which method?'],
});

const whichMethod = classifyTemplate<'separate' | 'every' | 'own' | 'agent'>({
  id: 'A37.which-method-is-in-use',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    separate: { label: 'A separate set of books', means: 'With separate books the venture has its own ledger, with a Joint Bank Account and an account for each party.' },
    every: { label: 'Own books, with every dealing', means: 'Under this method the ledger of each party has a full Joint Venture Account and an account for the other party.' },
    own: { label: 'Own books, with own dealings only', means: 'Under this method each party keeps one account for the venture, and the profit is found in a memorandum account.' },
    agent: { label: 'A consignment, not a venture', means: 'In a consignment the owner keeps the whole result and the seller earns a commission.' },
  },
  ask: 'Meera and Vikram do business together. What does this show?',
  hints: ['Whose ledger is it, and does it hold the dealings of one party or of both?'],
  items: [
    item('A bank account is opened for the job, and each party is credited with the money paid in.', 'separate', 'every', 'A joint bank account belongs to books kept for the venture itself.'),
    item('At the close, both parties receive a cheque from the bank account of the job.', 'separate', 'own', 'The venture settles with each of them, so it has books and a bank account of its own.'),
    item('One ledger has an account for Meera and another for Vikram.', 'separate', 'every', 'Both are outsiders to that ledger, so it belongs to the venture.'),
    item('Vikram pays freight. Meera debits Joint Venture and credits Vikram.', 'every', 'own', 'Meera records even what Vikram has done.'),
    item('The ledger of Meera shows all sales, also those made by Vikram.', 'every', 'separate', 'A party who enters the dealings of both records every dealing.'),
    item('Meera has a personal account for Vikram, and also finds the profit in the same ledger.', 'every', 'own', 'The profit can be found there because all dealings are entered.'),
    item('The ledger of Meera says nothing about the goods that Vikram has sold.', 'own', 'every', 'Meera leaves out the dealings of Vikram.'),
    item('The profit is found in an account that is outside the double entry.', 'own', 'separate', 'That is a memorandum account, which joins the dealings of both.'),
    item('Meera has a single account for the job, called “Joint Venture with Vikram”.', 'own', 'every', 'It holds only what Meera has paid, received and earned.'),
    item('Vikram sells for 6% of the sales. Any loss falls on Meera.', 'agent', 'own', 'Vikram does not share the result, so Vikram is an agent.'),
    item('Goods that Vikram cannot sell go back to Meera, who has owned them all along.', 'agent', 'separate', 'Co-venturers own the goods together. Here one party owns them.'),
  ],
});

// ---------------------------------------------------------------- c2: entries in separate books

const separateBooks = matchTemplate({
  id: 'A37.match-event-and-entry-in-separate-books',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'A venture has its own set of books. Match each event with its entry there.',
  heads: ['Event', 'Entry'],
  pairs: [
    ['Meera pays money into the account of the venture', 'Joint Bank Dr. To Meera'],
    ['Meera sends goods out of the stock of a private shop', 'Joint Venture Dr. To Meera'],
    ['Meera takes the unsold goods home at an agreed value', 'Meera Dr. To Joint Venture'],
    ['Wages are paid by a cheque of the venture', 'Joint Venture Dr. To Joint Bank'],
    ['Goods are bought from a dealer on credit', 'Joint Venture Dr. To Creditors'],
    ['Meera pays the dealer privately', 'Creditors Dr. To Meera'],
    ['The customer pays the contract price by cheque', 'Joint Bank Dr. To Joint Venture'],
    ['The customer pays a part of the price in shares', 'Shares Dr. To Joint Venture'],
    ['Meera takes over the shares', 'Meera Dr. To Shares'],
    ['The shares are taken over below the value first entered', 'Joint Venture Dr. To Shares'],
    ['The balance due to Meera is paid', 'Meera Dr. To Joint Bank'],
  ],
  hints: ['Meera is an outsider to these books. Is the venture receiving from Meera, or giving?'],
});

// ---------------------------------------------------------------- c3: every dealing in one's own books

const everyDealing = classifyTemplate<'venture' | 'other' | 'bank' | 'purchases'>({
  id: 'A37.debit-when-every-dealing-is-recorded',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    venture: { label: 'Joint Venture', means: 'Joint Venture is debited with every cost of the venture, whoever pays it, and with the profit when it is shared.' },
    other: { label: 'Vikram', means: 'Vikram is debited with money and goods of the venture that Vikram has received, and with a share of a loss.' },
    bank: { label: 'Bank', means: 'The Bank Account of Meera is debited when Meera receives money.' },
    purchases: { label: 'Purchases', means: 'Purchases is debited when goods of the venture join the stock of Meera’s own shop.' },
  },
  ask: 'Meera and Vikram have a joint venture. Each records every dealing in their own books. Which account does Meera debit?',
  hints: ['Has a cost arisen, or has somebody received something?'],
  items: [
    item('Vikram pays the freight on the goods.', 'venture', 'other', 'It is a cost of the venture. Vikram is credited for having paid it.'),
    item('Vikram is allowed a commission for selling.', 'venture', 'other', 'It is a cost of the venture, owed to Vikram, who is credited.'),
    item('Meera sends goods from the stock of the shop to the venture.', 'venture', 'purchases', 'The goods are a cost of the venture. Purchases is credited, as they have left the shop.'),
    item('Interest is allowed to Meera on money put in.', 'venture', 'bank', 'It is a cost of the venture and an income of Meera. No money moves yet.'),
    item('The profit is shared.', 'venture', 'other', 'The profit leaves the venture. Meera’s part goes to profit and loss, the rest to the credit of Vikram.'),
    item('Vikram sells goods for cash.', 'other', 'bank', 'Vikram holds the money, and Joint Venture is credited.'),
    item('Vikram keeps some goods at an agreed value.', 'other', 'purchases', 'Vikram has received value from the venture, which is credited.'),
    item('Meera sends Vikram money for expenses to come.', 'other', 'venture', 'An advance is not yet a cost. Vikram has the money.'),
    item('Vikram’s share of a loss is entered.', 'other', 'venture', 'Vikram has to make good that part, and Joint Venture is credited.'),
    item('Meera sells goods for cash.', 'bank', 'other', 'The money has come to Meera, and Joint Venture is credited.'),
    item('Vikram sends a cheque on account.', 'bank', 'other', 'Money has come in. Vikram is credited.'),
    item('A buyer pays Meera for goods of the venture on the spot.', 'bank', 'venture', 'Money has come in, and the sale is credited to Joint Venture.'),
    item('Meera takes the last goods into the stock of the shop.', 'purchases', 'other', 'The shop has gained goods, and Joint Venture is credited.'),
    item('At the close Meera’s shop takes over what the venture could not sell.', 'purchases', 'venture', 'It is like a sale by the venture to the shop.'),
    item('Goods of the venture worth ₹ 6,000 are put on the shelves of Meera’s shop.', 'purchases', 'bank', 'They are now trading goods of the shop. No money has moved.'),
  ],
});

const EVERY_FACTS: Fact[] = [
  fact('Goods from one’s own stock are credited to Purchases, not to Sales.', 'Goods from one’s own stock are credited to Sales, not to Purchases.', 'Supplying goods to one’s own venture is not a sale to a customer. The goods leave the trading stock at cost or agreed value.'),
  fact('Interest allowed to a co-venturer lowers the profit to be shared.', 'Interest allowed to a co-venturer comes out of that person’s share.', 'It is a charge of the venture, borne by all in the profit ratio.'),
  fact('Interest charged to a co-venturer raises the profit to be shared.', 'Interest charged to a co-venturer is an income of the other party.', 'It is paid for using money of the venture, so it is an income of the venture.'),
  fact('A bad debt on goods of the venture is borne by all co-venturers.', 'A bad debt on goods of the venture is borne by the one who sold them.', 'It is a loss of the venture, unless the seller has agreed to bear it for a commission.'),
  fact('A debit balance on the other party’s account is money to be received.', 'A debit balance on the other party’s account is money to be paid.', 'That party has received more than was put in and earned.'),
  fact('Discount on a bill drawn to finance the venture is a cost of the venture.', 'Discount on a bill drawn to finance the venture is a gain of the acceptor.', 'The money was raised for the common job, so all bear the cost, unless the terms say otherwise.'),
  fact('An advance between co-venturers does not change the profit.', 'An advance between co-venturers is a cost that lowers the profit.', 'It moves money from one party to the other. It is settled at the end.'),
  fact('A commission to a co-venturer is deducted before the profit is shared.', 'A commission to a co-venturer is deducted after the profit is shared.', 'It pays for work done, and is a cost of the venture.'),
];

const tfEvery = tfTemplate({ id: 'A37.tf-dealings-between-co-venturers', conceptId: 'c3', difficulty: 'easy', facts: EVERY_FACTS, hints: ['Is it a cost of the venture, or a matter between two people?'] });

// ---------------------------------------------------------------- c4: own dealings only

const ownDealings = classifyTemplate<'debit' | 'credit' | 'other' | 'none'>({
  id: 'A37.where-an-own-dealing-goes',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    debit: { label: 'Debit “Joint Venture with Vikram”', means: 'This account is debited with what Meera has spent, lost or earned for the venture.' },
    credit: { label: 'Credit “Joint Venture with Vikram”', means: 'This account is credited with what Meera has received from the venture or from Vikram.' },
    other: { label: 'Only other accounts of Meera', means: 'Collecting from customers and paying suppliers later move Meera’s own balances; the venture account was entered before.' },
    none: { label: 'No entry in Meera’s books', means: 'A dealing of Vikram is left to the books of Vikram, and to the memorandum account.' },
  },
  ask: 'Meera and Vikram have a joint venture. Each records only their own dealings. How does Meera record this?',
  conventions: ['Meera keeps separate accounts for customers, suppliers and bills of the venture.'],
  hints: ['Who took part in the dealing?', 'Had it been entered in the venture account at an earlier moment?'],
  items: [
    item('Meera buys goods for the venture for cash.', 'debit', 'none', 'Meera has spent money for the venture.'),
    item('Meera cannot collect from a customer of the venture.', 'debit', 'other', 'The sale was credited to the venture, so the loss is debited to it.'),
    item('Interest is allowed to Meera on money put in.', 'debit', 'credit', 'It is due to Meera, like money spent. Interest is credited.'),
    item('Meera’s share of the profit is entered.', 'debit', 'credit', 'It is due to Meera. Profit and Loss is credited.'),
    item('Meera buys goods for the venture on credit.', 'debit', 'other', 'The cost has arisen. The supplier is credited.'),
    item('Meera sells goods to a customer on credit.', 'credit', 'other', 'The sale belongs to the venture. The customer is debited.'),
    item('Meera draws a bill on Vikram, who accepts it.', 'credit', 'other', 'The bill is received from Vikram. Bills Receivable is debited.'),
    item('Vikram sends money to Meera on account.', 'credit', 'none', 'Meera takes part in this dealing, by receiving the money.'),
    item('Meera keeps some goods of the venture.', 'credit', 'none', 'Meera has received value. Purchases is debited.'),
    item('Meera’s share of a loss is entered.', 'credit', 'debit', 'Meera has to bear it, so less is due to Meera. Profit and Loss is debited.'),
    item('A customer pays Meera in full for goods sold on credit last month.', 'other', 'credit', 'The sale was entered last month. Now a debt turns into money.'),
    item('Meera pays the supplier of goods bought on credit last month.', 'other', 'debit', 'The cost was entered at the purchase. Now a debt is paid.'),
    item('Vikram’s bill, which Meera has kept, is paid on the due date.', 'other', 'credit', 'The venture account was credited when the bill was accepted. Now the bill turns into money.'),
    item('Vikram pays godown rent.', 'none', 'debit', 'Only Vikram records it. It reaches Meera through the profit.'),
    item('Vikram sells goods for cash.', 'none', 'credit', 'Only Vikram records it.'),
    item('Vikram is allowed a commission.', 'none', 'debit', 'Vikram records it. The memorandum account shows it as a cost.'),
  ],
});

// ---------------------------------------------------------------- c6: year ends and changes

const LATER_FACTS: Fact[] = [
  fact('Goods unsold at a year end are credited in the memorandum account of that year.', 'Goods unsold at a year end are left out of the memorandum account of that year.', 'Otherwise the goods sold would bear the cost of goods still there.'),
  fact('Unsold goods open the memorandum account of the next year as a debit.', 'Unsold goods open the memorandum account of the next year as a credit.', 'They are a cost of the sales still to come.'),
  fact('Unsold goods are valued at cost with a share of the expenses that brought them in.', 'Unsold goods are valued at the selling price less the expenses that brought them in.', 'Profit waits until the goods are sold.'),
  fact('In an interim settlement each party is charged with a share of the unsold goods.', 'In an interim settlement each party is paid for a share of the unsold goods.', 'The goods are still with the venture. The share is carried forward as a debit.'),
  fact('Goods taken over at more than cost add to the profit of the venture.', 'Goods taken over at more than cost add to the profit of the taker.', 'Taking them over is a sale by the venture at the agreed value.'),
  fact('Goods destroyed without insurance reduce the profit of the venture.', 'Goods destroyed without insurance are charged to whoever had bought them.', 'They were owned in common, so all bear the loss in the profit ratio.'),
  fact('When a consignment becomes a venture, its unsold goods pass to the venture.', 'When a consignment becomes a venture, its earlier profit passes to the venture.', 'The profit on earlier sales belongs to the consignor. Only the goods left are brought in.'),
  fact('A co-venturer who takes over an unpaid bill of a supplier is credited with it.', 'A co-venturer who takes over an unpaid bill of a supplier is debited with it.', 'That person will pay a debt of the venture.'),
];

const threeLater = statementsTemplate({
  id: 'A37.three-statements-unsold-goods-and-changes', conceptId: 'c6', difficulty: 'complex', about: 'unsold goods and changes in a joint venture', facts: LATER_FACTS,
  hints: ['Who owns the goods at that moment, and has anything been sold?'],
});

export const wordTemplates: Template[] = [trueMethods, whichMethod, separateBooks, everyDealing, tfEvery, ownDealings, threeLater].map((t) => twoMarks(t as Template));
