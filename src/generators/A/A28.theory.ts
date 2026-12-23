/** A28 theory: what a joint venture is, how it differs from other relations, and the ways of keeping its books. */
import type { Template } from '../api';
import { je, no, topicKit, type Category, type Item, type Point, type Scene } from './A25.shared';

const { points, pairs, classify, scenes } = topicKit('A28');

// ---------------------------------------------------------------- c1 and c2: meaning and comparison

const featurePoints: Point[] = [
  { right: 'It is formed for one particular piece of business.', wrong: 'It is formed to carry on a business without an end in view.', slip: 'Mixed it up with a regular partnership.', why: 'A joint venture has a stated job, such as selling one lot of goods or building one hall.' },
  { right: 'It ends when the job is finished.', wrong: 'It goes on until one of the parties dies.', slip: 'Thought of it as a lasting business.', why: 'Once the job is done and the accounts are settled, nothing is left to carry on.' },
  { right: 'The parties are called co-venturers.', wrong: 'The parties are called consignor and consignee.', slip: 'Used the names of a consignment.', why: 'Consignor and consignee are principal and agent; the parties here act together.' },
  { right: 'It needs no firm name.', wrong: 'It must have a firm name.', slip: 'Applied the habit of a partnership.', why: 'The parties join for one job only and usually work under their own names.' },
  { right: 'The parties divide the profit or loss in the ratio they agreed.', wrong: 'One party takes the profit and pays the others a commission.', slip: 'Mixed it up with a consignment.', why: 'Sharing the result is what joins the co-venturers.' },
  { right: 'With no agreed ratio, the profit is divided equally.', wrong: 'With no agreed ratio, the profit follows the money put in.', slip: 'Used capital as the basis without an agreement.', why: 'Capital decides the shares only if the parties have agreed so.' },
  { right: 'Each party may put in money, goods or skill.', wrong: 'Each party must put in the same sum of money.', slip: 'Thought contributions have to be equal.', why: 'One may supply goods, another money and a third the work of selling.' },
  { right: 'The co-venturers can go on with their own separate businesses.', wrong: 'The co-venturers must close their own businesses while it lasts.', slip: 'Took one job for the whole of their work.', why: 'The venture covers only the agreed job, and the rest of their business is not touched.' },
];
const features = points({ name: 'feature-points', concept: 'c1', difficulty: 'easy', hint: 'It is made for one job.', about: 'a joint venture between two traders', bank: featurePoints, find: 'right' });

const caseBank: Scene[] = [
  {
    text: '{A} put in twice as much money as {B} for a joint venture. They agreed on no ratio for profit. How is the profit shared?',
    correct: 'Equally between them', because: 'Without an agreement the shares are equal, whatever each has put in.',
    wrong: [no('Two parts to {A} and one part to {B}', 'Used the money put in as the ratio.', 'Money decides the shares only if the parties agree to it.', true), no('All of it to {A}, with a fee to {B}', 'Treated {B} as an agent.', '{B} is a co-venturer and has a share.'), no('One part to {A} and two parts to {B}', 'Reversed the money put in.', 'Neither the money nor its reverse decides the shares.')],
  },
  {
    text: '{A} and {B} formed a joint venture to sell one lot of cloth. The cloth is sold and the accounts are settled. What happens to the venture?',
    correct: 'It has come to an end', because: 'A joint venture lasts only as long as the job for which it was formed.',
    wrong: [no('It goes on until one of them gives notice', 'Treated it as a lasting partnership.', 'The job was its only purpose, and the job is done.', true), no('It goes on until the year ends on 31 March', 'Tied it to the accounting year.', 'The job decides its length, not the calendar.'), no('It becomes a partnership between them', 'Thought it changes into a firm by itself.', 'A partnership needs a new agreement to carry on business.')],
  },
  {
    text: '{A} runs a tea shop. {A} also joins {B} in a joint venture to supply desks to one school. Which dealings belong to the venture?',
    correct: 'Only those in the desks', because: 'The venture covers the agreed job alone. The tea shop is a separate business of {A}.',
    wrong: [no('Those in the desks and in tea', 'Drew the other business into the venture.', '{B} has no interest in the tea shop.', true), no('Those in every business of both', 'Mixed the venture with all the work of the parties.', 'Only the agreed job is shared.'), no('Only those in tea', 'Took the wrong business.', 'The desks are the job of the venture.')],
  },
  {
    text: '{A} and {B} share profits 3 : 1 in a joint venture and have said nothing about losses. The venture ends in a loss. Who bears it?',
    correct: '{A} three parts and {B} one part', because: 'A loss is shared like a profit unless something else is agreed.',
    wrong: [no('{A} and {B} in equal parts', 'Used equal shares though a ratio is agreed.', 'The ratio agreed for the result covers a loss too.', true), no('{A} one part and {B} three parts', 'Turned the ratio round.', 'The larger share of a profit goes with the larger share of a loss.'), no('Only {A}, who has the larger share', 'Put the whole loss on one person.', '{B} is a co-venturer and bears a part.')],
  },
  {
    text: '{A} has a truck and {B} has money. They want to trade in one season’s mangoes as co-venturers. What may {A} put in?',
    correct: 'The use of the truck', because: 'A co-venturer may put in money, goods, work or the use of something, as agreed.',
    wrong: [no('Only money, equal to that of {B}', 'Thought contributions must be equal sums.', 'The parties decide what each will bring.', true), no('Only money, in any amount', 'Thought that only cash counts.', 'Goods, work or the use of a truck can serve as well.'), no('Nothing, as {B} pays for all', 'Thought a co-venturer needs to bring nothing if the other pays.', '{A} brings what the venture needs, though it is not cash.')],
  },
  {
    text: '{A} and {B} are about to begin a joint venture to run a stall at one fair. Which name must they trade under?',
    correct: 'None is needed; they may use their own', because: 'A joint venture needs no firm name, since it is for one job only.',
    wrong: [no('A firm name, registered beforehand', 'Applied the practice of a firm.', 'They are not setting up a firm.', true), no('The name of the one who puts in more money', 'Made up a rule about money.', 'No such rule exists.'), no('A company name ending in “Limited”', 'Took a venture of two persons for a company.', 'They have not formed a company.')],
  },
  {
    text: 'In a joint venture {A} does all the selling. {A} asks for a commission besides a share of the profit. When is it allowed?',
    correct: 'When the co-venturers have agreed to it', because: 'Pay for work, besides the share, has to be agreed between them.',
    wrong: [no('Always, as selling is extra work', 'Thought that work alone gives a right to pay.', 'Without an agreement each gets only a share of the result.', true), no('Never, as a co-venturer cannot earn it', 'Thought that a commission is barred.', 'The parties are free to agree on it.'), no('Only when the venture ends in a loss', 'Tied the commission to the result.', 'The agreement decides it, not the result.')],
  },
  {
    text: '{A}, {B} and {C} build one road bridge as co-venturers. Who owns the profit?',
    correct: 'All three, in the ratio they agreed', because: 'Sharing the result of the job is the heart of a joint venture.',
    wrong: [no('The one who signed the contract for the bridge', 'Gave the profit to the person who dealt with the customer.', 'That person acted for all the co-venturers.', true), no('The one who put in the most money', 'Gave the profit to the largest contributor.', 'Each co-venturer has a share.'), no('Nobody, until a firm is registered', 'Thought a venture needs a registered firm.', 'The profit belongs to the co-venturers without any firm.')],
  },
];
const cases = scenes({ name: 'venture-cases', concept: 'c1', difficulty: 'medium', hint: 'What did they agree, and for which job?', bank: caseBank });

type Relation = 'venture' | 'firm' | 'consign' | 'staff';
const RELATIONS: Record<Relation, Category> = {
  venture: { label: 'Joint venture', is: 'two parties sharing the result of one job' },
  firm: { label: 'Partnership', is: 'a continuing business run in common' },
  consign: { label: 'Consignment', is: 'an owner whose goods are sold by an agent' },
  staff: { label: 'Employment', is: 'work done for a salary' },
};
const relations: Item<Relation>[] = [
  { text: '{A} and {B} join to buy and sell one shipload of dates, and share the gain. They part when it is sold.', cat: 'venture', near: 'firm', because: 'They share the result of a single job, and the tie ends with it.' },
  { text: '{A} supplies cloth and {B} pays for a stall at one fair. They divide the profit 3 : 2 when the fair closes.', cat: 'venture', near: 'consign', because: '{B} shares the profit of one job instead of earning a commission.' },
  { text: '{A} and {B}, each with a separate business, build one bridge together and divide what it earns.', cat: 'venture', near: 'firm', because: 'The common work is limited to one bridge; their own businesses stay separate.' },
  { text: '{A} and {B} run a bakery together under one name, year after year, and share its profits.', cat: 'firm', near: 'venture', because: 'It is a continuing business and not a single job.' },
  { text: '{A} and {B} sign a deed to carry on a printing business and prepare its accounts every March.', cat: 'firm', near: 'venture', because: 'Yearly accounts of a business that goes on point to a partnership.' },
  { text: '{A} sends pumps to {B}, who sells them for 7% of the sales. {A} keeps all the profit.', cat: 'consign', near: 'venture', because: '{B} is an agent on commission and has no share in the profit.' },
  { text: '{B} sells goods owned by {A}, sends an account sales, and does not bear any part of a loss.', cat: 'consign', near: 'venture', because: 'The owner bears the loss and the seller only reports the sales, as in a consignment.' },
  { text: '{A} pays {B} a fixed monthly salary to manage one exhibition. The result belongs to {A} alone.', cat: 'staff', near: 'venture', because: '{B} is paid for work and has no share in the profit or loss.' },
  { text: '{B} works in the shop of {A} for monthly wages and takes orders from {A}.', cat: 'staff', near: 'firm', because: 'Wages and orders show an employer and an employee, not two people in business together.' },
];
const relationship = classify({ name: 'which-relationship', concept: 'c2', difficulty: 'easy', hint: 'Is it one job or a lasting business? Is the profit shared?', ask: 'What is the relation between the two?', cats: RELATIONS, items: relations });

const comparePoints: Point[] = [
  { right: 'A partnership usually continues from year to year; a joint venture ends with its job.', wrong: 'A partnership and a joint venture both end when one job is done.', slip: 'Treated a partnership as a single job.', why: 'A firm normally carries on a business, while a venture has one purpose.' },
  { right: 'A consignee earns a commission; a co-venturer has a share in the profit.', wrong: 'A consignee and a co-venturer both have a share in the profit.', slip: 'Gave the agent a share of the profit.', why: 'The profit of a consignment belongs to the consignor alone.' },
  { right: 'A co-venturer shares a loss; a consignee does not share the loss on the goods.', wrong: 'A co-venturer and a consignee both share the loss on the goods.', slip: 'Put the owner’s loss on the agent.', why: 'The goods of a consignment belong to the consignor, who bears the loss on them.' },
  { right: 'In a consignment the parties are principal and agent; in a joint venture they are co-owners of the business done.', wrong: 'In a consignment and in a joint venture the parties are principal and agent only.', slip: 'Took the co-venturers for owner and agent.', why: 'Co-venturers do the business together for the benefit of both.' },
  { right: 'The profit of a firm is found every year; that of a short venture is found at its end.', wrong: 'The profit of a firm and of a short venture is found only at the end.', slip: 'Forgot the yearly accounts of a firm.', why: 'A continuing business needs a result for each year; a short job needs one result.' },
  { right: 'A partnership normally has its own set of books; a joint venture can do without one.', wrong: 'A partnership and a joint venture must both have their own set of books.', slip: 'Thought a venture always needs separate books.', why: 'The co-venturers can record the venture in their own books.' },
  { right: 'In a consignment the goods come from the consignor; in a venture either party may supply them.', wrong: 'In a consignment and in a venture only one named party may supply the goods.', slip: 'Applied the rule of a consignment to a venture.', why: 'Co-venturers put in goods, money or skill as they agree.' },
  { right: 'A consignee holds goods of another person; a co-venturer holds goods in which that person has an interest too.', wrong: 'A consignee and a co-venturer both hold goods in which they have no interest.', slip: 'Took a co-venturer for a mere agent.', why: 'The goods of a venture are held for the benefit of all the co-venturers.' },
];
const compare = pairs({ name: 'comparison-pairs', concept: 'c2', difficulty: 'complex', hint: 'Test each half of a statement by itself.', about: 'a joint venture and other business relations', bank: comparePoints });

// ---------------------------------------------------------------- c3: a separate set of books

type Book = 'bank' | 'venture' | 'person' | 'memo';
const BOOKS: Record<Book, Category> = {
  bank: { label: 'Joint Bank Account', is: 'the account for the venture’s money' },
  venture: { label: 'Joint Venture Account', is: 'the account for the venture’s costs, income and profit' },
  person: { label: 'Co-venturer’s Account', is: 'the account for what one co-venturer put in and is owed' },
  memo: { label: 'Memorandum Joint Venture Account', is: 'a working made outside the books when each records only their own dealings' },
};
const books: Item<Book>[] = [
  { text: 'It is a real account. It shows how much money the venture has in hand.', cat: 'bank', near: 'venture', because: 'Money put in and sales are debited here, and payments are credited.' },
  { text: 'The money put in by the co-venturers is debited to it.', cat: 'bank', near: 'person', because: 'The money comes into the bank account of the venture. The co-venturers are credited.' },
  { text: 'It is a nominal account in the separate set of books. Goods and expenses are debited to it.', cat: 'venture', near: 'memo', because: 'It collects costs and income, so its balance is the profit or loss of the venture.' },
  { text: 'In the separate set of books, its balance is divided between the co-venturers as profit.', cat: 'venture', near: 'memo', because: 'The difference between its two sides is the result of the venture.' },
  { text: 'It is a personal account. A share of the profit is credited to it.', cat: 'person', near: 'venture', because: 'The venture owes the share to the co-venturer, whose account is credited.' },
  { text: 'In the separate set of books it is debited when goods of the venture are taken for private use.', cat: 'person', near: 'venture', because: 'The person who receives something from the venture is debited.' },
  { text: 'It is not a part of the double entry. It is prepared only to find the profit.', cat: 'memo', near: 'venture', because: 'It gathers the dealings of all the co-venturers outside the ledger.' },
  { text: 'It is needed when each co-venturer records only their own dealings.', cat: 'memo', near: 'venture', because: 'Nobody’s ledger has the full picture, so the dealings are put together in a working.' },
];
const whichBook = classify({ name: 'which-account', concept: 'c3', difficulty: 'easy', hint: 'Is it about money, a person, or the profit?', ask: 'Which account is described?', cats: BOOKS, items: books });

const [JV, JB, CO] = ['Joint Venture A/c', 'Joint Bank A/c', 'Co-venturer’s A/c'];
type Sep = 'put' | 'buy' | 'own' | 'sale' | 'take' | 'close';
const SEPARATE: Record<Sep, Category> = {
  put: { label: je(JB, CO), is: 'money put in by a co-venturer' },
  buy: { label: je(JV, JB), is: 'a cost paid from the joint account' },
  own: { label: je(JV, CO), is: 'something the venture owes to a co-venturer' },
  sale: { label: je(JB, JV), is: 'money earned by the venture' },
  take: { label: je(CO, JV), is: 'something a co-venturer owes to the venture' },
  close: { label: je(CO, JB), is: 'money paid out to a co-venturer' },
};
const separateEvents: Item<Sep>[] = [
  { text: '{A} pays money into the joint account at the start.', cat: 'put', near: 'sale', because: 'The bank balance rises and the venture owes this money to {A}.' },
  { text: 'Goods for the venture are bought and paid for from the joint account.', cat: 'buy', near: 'own', because: 'The cost is debited to the venture, and the money leaves the joint account.' },
  { text: 'Advertising for the venture is paid from the joint account.', cat: 'buy', near: 'own', because: 'It is a cost of the venture paid out of its own money.' },
  { text: '{A} supplies goods to the venture from own stock.', cat: 'own', near: 'buy', because: 'The venture receives goods and owes their value to {A}. No money moves.' },
  { text: '{B} pays carriage for the venture out of private money.', cat: 'own', near: 'buy', because: 'The joint account did not pay, so {B} is credited.' },
  { text: 'The venture allows {B} a commission for selling, not yet paid.', cat: 'own', near: 'close', because: 'It is a cost of the venture and is owed to {B}.' },
  { text: '{A} is given a share of the profit of the venture.', cat: 'own', near: 'take', because: 'The profit leaves the venture’s account and is owed to {A}.' },
  { text: 'Goods of the venture are sold and the money is put into the joint account.', cat: 'sale', near: 'put', because: 'The money is income of the venture, not a contribution of a co-venturer.' },
  { text: '{B} takes over the unsold goods at an agreed value.', cat: 'take', near: 'sale', because: '{B} receives goods and is debited. No money is banked.' },
  { text: 'The venture ends in a loss, and the share of {A} in it is recorded.', cat: 'take', near: 'own', because: '{A} has to bear a part of the loss and is debited with it.' },
  { text: 'At the end {A} is paid the balance due from the joint account.', cat: 'close', near: 'put', because: 'Money goes out to {A}, whose account is debited and so closed.' },
];
const separateEntry = classify({ name: 'separate-books-entry', concept: 'c3', difficulty: 'medium', hint: 'Did money pass through the joint account?', ask: 'Which entry is passed in the separate set of books?', cats: SEPARATE, items: separateEvents });

// ---------------------------------------------------------------- c4: profit

const profitPoints: Point[] = [
  { right: 'Goods taken over by a co-venturer raise the profit by their agreed value.', wrong: 'Goods taken over by a co-venturer have no effect on the profit.', slip: 'Left out the goods taken over.', why: 'They are income of the venture, just like a sale.' },
  { right: 'A commission allowed to a co-venturer reduces the profit to be divided.', wrong: 'A commission allowed to a co-venturer leaves the profit to be divided as it was.', slip: 'Took the commission for a private matter.', why: 'It is a cost of the venture and is allowed before the profit is divided.' },
  { right: 'Expenses paid by one co-venturer are a cost of the whole venture.', wrong: 'Expenses paid by one co-venturer are borne by that person alone.', slip: 'Left the cost with the one who paid.', why: 'They were paid for the venture, so the payer is credited and all share the cost.' },
  { right: 'The cost of goods burnt is not deducted again if purchases already include it.', wrong: 'The cost of goods burnt is deducted again even if purchases already include it.', slip: 'Counted the same loss twice.', why: 'The purchase was charged in full, and the lost goods simply bring in no sale.' },
  { right: 'An insurance claim received for goods lost is income of the venture.', wrong: 'An insurance claim received for goods lost is left out of the profit.', slip: 'Forgot the money from the insurer.', why: 'It makes up for a part of the cost already charged.' },
  { right: 'Shares received as part of the price and then sold below face value cause a loss to the venture.', wrong: 'Shares received as part of the price are always counted at face value.', slip: 'Ignored what the shares really brought.', why: 'The venture gains only what the shares bring when they are sold or taken over.' },
  { right: 'Goods supplied by a co-venturer are charged at the agreed value.', wrong: 'Goods supplied by a co-venturer are left out, as no money was paid.', slip: 'Looked only at payments of cash.', why: 'The goods are a cost of the venture, and the supplier is credited with their value.' },
  { right: 'A loss is divided in the same ratio as a profit unless something else is agreed.', wrong: 'A loss is always divided equally, whatever the profit ratio.', slip: 'Used a different ratio for a loss.', why: 'The ratio agreed for the result covers a loss as well as a profit.' },
];
const profitPairs = pairs({ name: 'profit-pairs', concept: 'c4', difficulty: 'complex', hint: 'Ask of each item: is it a cost or an income of the venture?', about: 'the profit of a joint venture', bank: profitPoints });

// ---------------------------------------------------------------- c5: every dealing in one's own books

const OWN_BANK = 'Bank A/c';
type Own = 'pay' | 'other' | 'sale' | 'otherSale' | 'stock' | 'fee' | 'send';
const OWN: Record<Own, Category> = {
  pay: { label: je(JV, OWN_BANK), is: 'a cost paid by the one who keeps these books' },
  other: { label: je(JV, CO), is: 'a cost met by, or a sum due to, the other co-venturer' },
  sale: { label: je(OWN_BANK, JV), is: 'a sale made by the one who keeps these books' },
  otherSale: { label: je(CO, JV), is: 'a sale made, or goods kept, by the other co-venturer' },
  stock: { label: je(JV, 'Purchases A/c'), is: 'goods supplied out of own stock' },
  fee: { label: je(JV, 'Commission A/c'), is: 'commission earned by the one who keeps these books' },
  send: { label: je(CO, OWN_BANK), is: 'money sent to the other co-venturer' },
};
const ownEvents: Item<Own>[] = [
  { text: '{A} buys goods for the venture and pays by cheque.', cat: 'pay', near: 'stock', because: 'The money left the bank account of {A} for the venture.' },
  { text: '{A} pays the insurance of the venture’s goods.', cat: 'pay', near: 'other', because: '{A} paid it, so the bank account of {A} is credited.' },
  { text: '{B} pays freight for the venture.', cat: 'other', near: 'pay', because: 'It is a cost of the venture, but {B} paid it and is credited.' },
  { text: '{B} is allowed a commission on the sales of the venture.', cat: 'other', near: 'fee', because: 'It is a cost of the venture and is owed to {B}.' },
  { text: '{A} sells goods of the venture for cash and banks it.', cat: 'sale', near: 'otherSale', because: 'The money came to {A}, and the venture earned it.' },
  { text: '{B} sells goods of the venture and holds the money.', cat: 'otherSale', near: 'sale', because: '{B} has money of the venture and is debited.' },
  { text: '{B} keeps the unsold goods at an agreed value.', cat: 'otherSale', near: 'sale', because: '{B} received goods of the venture and owes their value.' },
  { text: '{A} supplies goods to the venture out of own trading stock, at cost.', cat: 'stock', near: 'pay', because: 'No money is paid now. The goods leave the purchases of {A} for the venture.' },
  { text: '{A} is allowed a commission for selling the goods of the venture.', cat: 'fee', near: 'other', because: 'It is a cost of the venture and an income of {A}.' },
  { text: '{A} sends {B} money to buy goods for the venture. {B} has not bought any yet.', cat: 'send', near: 'pay', because: 'Nothing has been spent for the venture so far. {B} holds money of {A} and is debited.' },
];
const ownEntry = classify({ name: 'own-books-entry', concept: 'c5', difficulty: 'medium', hint: 'Whose money or goods were used?', ask: 'Which entry is passed in these books?', cats: OWN, items: ownEvents.map((i) => ({ ...i, text: `These are the books of {A}, who records every dealing of a joint venture with {B}. ${i.text}` })) });

// ---------------------------------------------------------------- c6: own dealings only

type Place = 'dr' | 'cr' | 'memo' | 'none';
const PLACES: Record<Place, Category> = {
  dr: { label: 'On the debit side of the account', is: 'a cost met by, or a profit due to, the one who keeps the account' },
  cr: { label: 'On the credit side of the account', is: 'something received by the one who keeps the account' },
  memo: { label: 'Only in the Memorandum Account', is: 'a dealing of the other co-venturer' },
  none: { label: 'In neither of the two accounts', is: 'something outside the venture' },
};
const placeItems: Item<Place>[] = [
  { text: '{A} pays for goods bought for the venture.', cat: 'dr', near: 'cr', because: 'It is a dealing of {A} and a sum to be recovered, so it is debited.' },
  { text: '{A} pays packing charges for the venture.', cat: 'dr', near: 'memo', because: '{A} spent the money, so it is entered in this account as a debit.' },
  { text: '{A} enters the share of the profit that belongs to {A}.', cat: 'dr', near: 'cr', because: 'The share is due to {A} from the venture. It is debited here and credited to the Profit and Loss Account.' },
  { text: '{A} sells goods of the venture for cash.', cat: 'cr', near: 'dr', because: '{A} has received money of the venture, which lowers what is due.' },
  { text: '{A} receives an advance from {B} for the venture.', cat: 'cr', near: 'dr', because: 'The money came from {B}, so the account with {B} is credited.' },
  { text: '{A} takes home goods of the venture at an agreed value.', cat: 'cr', near: 'memo', because: '{A} received goods of the venture, so the account is credited with their value.' },
  { text: '{B} pays carriage for the venture.', cat: 'memo', near: 'dr', because: 'It is a dealing of {B}. {A} uses it only to find the profit.' },
  { text: '{B} sells goods of the venture to a hotel.', cat: 'memo', near: 'cr', because: 'It is a dealing of {B}, so {A} does not enter it in the ledger.' },
  { text: '{A} pays the yearly rent of the shop where {A} runs a separate business.', cat: 'none', near: 'dr', because: 'The rent belongs to the other business of {A} and not to the venture.' },
  { text: '{B} buys a scooter for private use with own money.', cat: 'none', near: 'memo', because: 'It has nothing to do with the venture.' },
];
const placeOf = classify({
  name: 'own-or-memorandum', concept: 'c6', difficulty: 'medium', hint: 'Is it a dealing of the one who keeps the account?', ask: 'Where does this appear?', cats: PLACES,
  items: placeItems.map((i) => ({ ...i, text: `{A} records only {A}’s own dealings, in the account “Joint Venture with {B}”. A Memorandum Joint Venture Account is prepared too.\n${i.text}` })),
});

const methodPoints: Point[] = [
  { right: 'The Memorandum Account has the dealings of all the co-venturers.', wrong: 'The Memorandum Account has the dealings of one co-venturer only.', slip: 'Mixed up the two accounts of this method.', why: 'The profit cannot be found unless all costs and sales are brought together.' },
  { right: 'The Memorandum Account is outside the double entry.', wrong: 'The Memorandum Account is a ledger account with its own double entry.', slip: 'Took a working for a ledger account.', why: 'It is prepared only to find the profit; nothing is posted from it to other accounts.' },
  { right: 'The balance of the account with the other co-venturer is the amount to be settled.', wrong: 'The balance of the account with the other co-venturer is the profit of the venture.', slip: 'Read a personal account as a profit account.', why: 'It shows what one owes the other. The profit is found in the Memorandum Account.' },
  { right: 'Each co-venturer enters only their own share of the profit.', wrong: 'Each co-venturer enters the whole profit of the venture.', slip: 'Took in the share of the other as well.', why: 'The rest of the profit goes into the books of the others.' },
  { right: 'The balances in the two co-venturers’ books are equal and opposite.', wrong: 'The balances in the two co-venturers’ books are equal and on the same side.', slip: 'Forgot that one owes what the other is owed.', why: 'What is due to one is payable by the other.' },
  { right: 'It needs no Joint Bank Account.', wrong: 'It cannot be used without a Joint Bank Account.', slip: 'Mixed it up with the separate set of books.', why: 'Each pays and receives through a separate bank account and settles at the end.' },
  { right: 'It gives the same profit as a separate set of books would.', wrong: 'It gives a smaller profit than a separate set of books would.', slip: 'Thought the way of recording changes the profit.', why: 'The costs and income of the venture are the same however they are recorded.' },
  { right: 'The co-venturers tell each other of their dealings so that the profit can be found.', wrong: 'The co-venturers can find the profit without knowing each other’s dealings.', slip: 'Tried to find the profit from half the facts.', why: 'Each ledger has only one side of the story, so the lists are exchanged.' },
];
const method = points({ name: 'memorandum-points', concept: 'c6', difficulty: 'medium', hint: 'One account finds the profit; the other shows who owes whom.', about: 'the method in which each co-venturer records only their own dealings', bank: methodPoints, find: 'wrong' });

// ---------------------------------------------------------------- c5 and c7

const waysPoints: Point[] = [
  { right: 'If each records every dealing, each co-venturer’s books show the full Joint Venture Account.', wrong: 'If each records every dealing, no co-venturer’s books show the full Joint Venture Account.', slip: 'Mixed up the two methods without separate books.', why: 'With all the dealings in it, the account gives the full profit in each set of books.' },
  { right: 'A payment by the other co-venturer is credited to that person’s account if every dealing is recorded.', wrong: 'A payment by the other co-venturer is credited to one’s own bank account if every dealing is recorded.', slip: 'Credited a bank account that paid nothing.', why: 'The money came from the other person, who is credited.' },
  { right: 'A separate set of books suits a large or long venture.', wrong: 'A separate set of books suits only a very small venture.', slip: 'Turned the choice of method round.', why: 'The extra work of new books is worth it when there are many dealings.' },
  { right: 'Goods sent from own stock are credited to Purchases or Goods Account and not to the bank.', wrong: 'Goods sent from own stock are credited to the bank as if they were just paid for.', slip: 'Credited the bank though no money moved.', why: 'The stock leaves the co-venturer’s own business without any payment.' },
  { right: 'One’s own share of the profit is credited to one’s own Profit and Loss Account.', wrong: 'One’s own share of the profit is debited to one’s own Profit and Loss Account.', slip: 'Treated a gain as a loss.', why: 'It is income of the co-venturer, so it is credited there.' },
  { right: 'The share of the other co-venturer is credited to that person’s account if every dealing is recorded.', wrong: 'The share of the other co-venturer is added to one’s own profit if every dealing is recorded.', slip: 'Kept the profit of both.', why: 'That part is owed to the other person.' },
  { right: 'The method of recording does not change what one co-venturer owes the other.', wrong: 'The method of recording decides what one co-venturer owes the other.', slip: 'Thought the books make the debt.', why: 'The debt comes from what each spent, received and earned.' },
  { right: 'Commission earned by the one who keeps the books is credited to Commission Account.', wrong: 'Commission earned by the one who keeps the books is credited to the other co-venturer.', slip: 'Gave the commission to the wrong person.', why: 'The venture bears the cost, and the person who earned it has the income.' },
];
const ways = pairs({ name: 'method-pairs', concept: 'c5', difficulty: 'complex', hint: 'Ask whose books they are, and who paid or received.', about: 'recording a joint venture in the co-venturers’ own books', bank: waysPoints });

const settlePoints: Point[] = [
  { right: 'The one who holds the sale money pays the other.', wrong: 'The one who spent the money pays the other.', slip: 'Reversed the direction of payment.', why: 'The person who spent has to be paid back out of the sale money.' },
  { right: 'Expenses paid by a co-venturer are given back.', wrong: 'Expenses paid by a co-venturer are kept out of the settlement.', slip: 'Left the cost with the one who paid.', why: 'They were paid for the venture and are due to the payer.' },
  { right: 'Goods taken over by a co-venturer reduce what is due to that person.', wrong: 'Goods taken over by a co-venturer increase what is due to that person.', slip: 'Added goods that were received.', why: 'The person has had their value already.' },
  { right: 'A share of a loss reduces what is due to a co-venturer.', wrong: 'A share of a loss increases what is due to a co-venturer.', slip: 'Treated a loss like a profit.', why: 'Each has to bear a part of the loss out of the money put in.' },
  { right: 'An advance already sent is taken into account.', wrong: 'An advance already sent is left out of the account.', slip: 'Forgot the money sent earlier.', why: 'It counts towards the final payment.' },
  { right: 'A share of the profit is due to each co-venturer.', wrong: 'The whole profit is due to the one who made the sales.', slip: 'Gave the profit to the seller.', why: 'The profit is divided in the agreed ratio, whoever sold the goods.' },
  { right: 'In a separate set of books, paying all balances empties the Joint Bank Account.', wrong: 'In a separate set of books, paying all balances leaves the profit in the Joint Bank Account.', slip: 'Left the profit undivided.', why: 'The shares of profit are part of the balances, so nothing remains.' },
  { right: 'Commission allowed to a co-venturer is due besides the share of the profit.', wrong: 'Commission allowed to a co-venturer takes the place of the share of the profit.', slip: 'Mixed up a commission with a share.', why: 'The commission pays for work; the share comes from being a co-venturer.' },
];
const settling = points({ name: 'settlement-points', concept: 'c7', difficulty: 'easy', hint: 'What did each put in, take out and earn?', about: 'the final settlement of a joint venture', bank: settlePoints, find: 'right' });

export const theoryTemplates: Template[] = [features, cases, relationship, compare, whichBook, separateEntry, profitPairs, ownEntry, ways, placeOf, method, settling] as Template[];
