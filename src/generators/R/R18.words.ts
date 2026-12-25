/** R18 word templates: which sums are exposed, the names of the ways to cover them, statements, and advice on a case. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R18.shared';

type Open = 'gets' | 'pays' | 'closed' | 'none';
const POSITIONS: Record<Open, Category> = {
  gets: { label: 'Open: it loses if the foreign currency falls', means: 'Foreign money is to come in, and its worth in rupees is not fixed.' },
  pays: { label: 'Open: it loses if the foreign currency rises', means: 'Foreign money has to be paid, and its price in rupees is not fixed.' },
  closed: { label: 'Closed: a second sum or contract offsets it', means: 'There is a foreign sum, but another one or a contract takes the doubt away.' },
  none: { label: 'No transaction exposure: no sum in foreign money is agreed', means: 'Nothing has been fixed in foreign money that this firm has to pay or to get.' },
};
const SUMS: Item<Open>[] = [
  item('A mill has shipped yarn to Milan and billed € 80,000, payable in 60 days. It has done nothing else.', 'gets', 'closed', 'The euros will come, but nobody knows at which rate.'),
  item('A bus maker signs an order today: 40 buses at a fixed price in US dollars, to be delivered and paid for in eight months.', 'gets', 'none', 'The exposure begins when the price is fixed, and not when the goods or the bill go out.'),
  item('A company lent S $ 5,00,000 to its partner in Singapore. The loan is repaid next March in Singapore dollars.', 'gets', 'closed', 'A claim in foreign money is exposed, whether it comes from trade or from a loan.'),
  item('A hospital has received a scanner from Hamburg. The bill of € 1,20,000 is due in 90 days.', 'pays', 'gets', 'The euros must be bought at a rate that is not known yet.'),
  item('A hotel chain owes interest in US dollars every half-year. All its guests pay in rupees.', 'pays', 'closed', 'Dollars go out and none come in.'),
  item('A printer has ordered paper from Perth at a fixed price in Australian dollars. The ship leaves next month.', 'pays', 'none', 'The price is agreed, so the sum is exposed before the goods arrive.'),
  item('An exporter expects US $ 1,00,000 in May and has sold US $ 1,00,000 forward for May.', 'closed', 'gets', 'The forward contract fixes the rupees.'),
  item('A tea firm will get £ 60,000 on 10 June. On the same day it has to pay £ 60,000 for packing machines.', 'closed', 'gets', 'The pounds that come in pay the bill.'),
  item('An importer owes US $ 75,000 in two months. The dollars lie on its account with the bank already.', 'closed', 'pays', 'It will never have to buy these dollars.'),
  item('A steel firm sells rods to Colombo. The bill is in rupees and due in 90 days.', 'none', 'gets', 'The firm gets a known sum in rupees. The doubt lies with the buyer.'),
  item('A potter in Khurja sells only in India, for rupees. Cheap cups from abroad take away customers when the rupee rises.', 'none', 'pays', 'The rate hurts, but there is no agreed sum in foreign money. This is operating exposure.'),
  item('A software house is still talking with a client in Boston. Neither the work nor the price has been agreed.', 'none', 'gets', 'There is no contract yet. A later contract may bring an exposure.'),
  item('A company brings the balance sheet of its branch in Leeds into its own accounts at the rate of 31 March. No money moves.', 'none', 'gets', 'This is translation exposure. No sum has to be paid or received.'),
  item('A dealer imports watches and has agreed to pay in rupees 60 days after delivery.', 'none', 'pays', 'A payment in rupees is not touched by the rate. The seller abroad bears the risk.'),
];
const exposed = classifyTemplate({ id: 'R18.is-the-sum-exposed', conceptId: 'c1', difficulty: 'easy', cats: POSITIONS, items: SUMS, ask: 'What is the transaction exposure of the firm?', hints: ['Is a sum in foreign money agreed?', 'Does anything offset it?'] });

type Way = 'time' | 'net' | 'match' | 'price' | 'out';
const WAYS: Record<Way, Category> = {
  time: { label: 'Leading or lagging', means: 'The date of a payment is moved forward or back.' },
  net: { label: 'Netting', means: 'Mutual debts are set off, and only the difference is paid.' },
  match: { label: 'Matching', means: 'Receipts and payments in the same currency are brought together, whoever the partners are.' },
  price: { label: 'Terms of the price: currency, clause or sharing', means: 'The contract itself says in which currency the price stands or who bears a move of the rate.' },
  out: { label: 'Cover from outside, with a bank or an exchange', means: 'A second contract with somebody else takes the risk over.' },
};
const STEPS: Item<Way>[] = [
  item('An importer pays its dollar bill two months early, as it expects the dollar to rise.', 'time', 'out', 'Paying early is leading.'),
  item('A daughter company in Kochi is told to wait with its payment to Dubai until the dirham has fallen.', 'time', 'net', 'Paying late is lagging. The sum stays the same.'),
  item('An exporter asks a buyer in Oslo to settle at once and gives 1% off.', 'time', 'price', 'The date is moved. The discount is what this costs.'),
  item('The parts plant in Pune owes € 50,000 to the sister plant in Milan, which owes € 38,000 to Pune. Pune pays € 12,000.', 'net', 'match', 'Two debts between the same partners are set off against each other.'),
  item('The treasury of a group adds up once a month what eleven companies owe one another. Each makes or gets one payment.', 'net', 'match', 'This is netting among many companies.'),
  item('Two companies of a group cancel mutual bills of US $ 90,000, and nothing is sent.', 'net', 'time', 'Mutual debts have been set off in full.'),
  item('A fish exporter earns yen and now buys its nets in Japan, to be paid in yen in the same month.', 'match', 'net', 'The receipts of one partner pay the bill of another one.'),
  item('A shipping firm with income in dollars takes its loan in dollars, with instalments when the freights come in.', 'match', 'out', 'The debt is chosen to fit the receipts.'),
  item('An exporter keeps the dollars of March on its account and pays a dollar bill with them in April.', 'match', 'time', 'Receipts and payments of the same currency are brought together.'),
  item('A bus maker insists on a price in rupees.', 'price', 'out', 'The buyer now bears the risk of the rate.'),
  item('A contract says that the price in dollars rises if the dollar falls by more than 3% against the rupee.', 'price', 'out', 'The clause is a part of the sale.'),
  item('Seller and buyer agree to state half of the price in euros and half in rupees.', 'price', 'match', 'Each side bears the risk of one half.'),
  item('An importer agrees with its bank on the rate for US $ 2,00,000 to be delivered in May.', 'out', 'time', 'A forward contract with a bank.'),
  item('An exporter borrows the pounds that its buyer will pay in June, and changes them into rupees now.', 'out', 'match', 'This is cover in the money market: a loan from a bank.'),
  item('A jeweller buys put options on dollars before a fair in Las Vegas.', 'out', 'price', 'The right is bought from somebody else, for a premium.'),
];
const whichWay = classifyTemplate({ id: 'R18.which-way-of-covering', conceptId: 'c5', difficulty: 'easy', cats: WAYS, items: STEPS, ask: 'Which way of dealing with the risk is this?', hints: ['Has the date, the partner, the price or a second contract been changed?'] });

const terms = matchTemplate({
  id: 'R18.match-the-words-of-exposure',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the one you know best. Two pairs settle most options.'],
  pairs: [
    ['Transaction exposure', 'an agreed sum in foreign money whose worth in rupees may still change'],
    ['Leading', 'settling before the due date'],
    ['Lagging', 'settling after the date first planned'],
    ['Bilateral netting', 'two companies set off what they owe each other'],
    ['Multilateral netting', 'many companies pay or get one net sum through a common pool'],
    ['Matching', 'using receipts in a currency for payments in the same currency'],
    ['Price clause', 'a term of the sale that changes the price if the rate moves too far'],
    ['Currency of the invoice', 'the money in which the bill is written, which decides who bears the risk'],
    ['Forward contract', 'a rate fixed today for foreign money that changes hands later'],
    ['Money market cover', 'a loan, a change at the spot rate and a deposit that together fix the rate'],
    ['Put option', 'a right to sell foreign money at a set rate, bought for a premium'],
    ['Call option', 'a right to buy foreign money at a set rate, bought for a premium'],
  ],
});

const COVER: Fact[] = [
  fact('A firm that has to pay dollars in three months covers itself in the money market by borrowing rupees today.', 'A firm that has to pay dollars in three months covers itself in the money market by borrowing dollars today.', 'It needs dollars of its own on the due date. So it buys them now with borrowed rupees and places them on deposit.'),
  fact('A firm that will receive euros in four months covers itself in the money market by borrowing euros today.', 'A firm that will receive euros in four months covers itself in the money market by placing euros on deposit today.', 'The euros of the buyer later pay this loan back, and the borrowed euros are changed into rupees at once.'),
  fact('In a money market cover of a receipt, the loan is smaller than the receipt, as interest is added to it until the due date.', 'In a money market cover of a receipt, the loan is larger than the receipt, as interest has to be paid on it.', 'Loan and interest together shall come to just the sum that the buyer pays.'),
  fact('An exporter who covers a sum with a forward contract sells the foreign currency forward.', 'An exporter who covers a sum with a forward contract buys the foreign currency forward.', 'The foreign money comes in and has to be sold.'),
  fact('An importer who wants a limit to its cost and still a chance of a better rate buys a call option on the foreign currency.', 'An importer who wants a limit to its cost and still a chance of a better rate buys a put option on the foreign currency.', 'The importer has to buy foreign money, and a call is the right to buy.'),
  fact('A forward contract takes away the chance of a better rate together with the risk of a worse one.', 'A forward contract takes away the risk of a worse rate and leaves the chance of a better one.', 'Both sides must fulfil a forward contract. Only an option, which costs a premium, leaves the choice.'),
  fact('Two ways of cover are compared in rupees of the same day.', 'Two ways of cover are compared by the rupees that move on the day on which each of them pays.', 'A rupee of today and a rupee of the due date differ by the interest between them.'),
  fact('The premium of an option is lost even if the option is not used.', 'The premium of an option is paid back if the option is not used.', 'It is the price of the right, and the seller has carried the risk.'),
  fact('If spot, forward and interest rates fit together and the spreads are thin, the forward and the money market cover come to nearly the same sum.', 'If spot, forward and interest rates fit together, the money market cover is always much cheaper than a forward contract.', 'The forward premium reflects the gap between the interest rates. What is left comes from spreads and from the credit of the firm.'),
  fact('A loss on a forward contract against the later spot rate does not show that the cover was a mistake.', 'A loss on a forward contract against the later spot rate shows that the cover was a mistake.', 'The rate of that day was not known. The firm bought certainty and got it.'),
];
const trueOfCover = factTemplate({ id: 'R18.true-of-cover-from-outside', conceptId: 'c6', difficulty: 'medium', about: 'covering a sum in foreign money', facts: COVER, hints: ['Ask what the firm has today and what it will have on the due date.'] });

const INSIDE: Fact[] = [
  fact('Billing an export in rupees moves the risk of the rate to the buyer.', 'Billing an export in rupees makes the risk of the rate disappear.', 'The buyer now has to find rupees at a rate not known yet, and may ask for a lower price.'),
  fact('An importer who expects the dollar to rise by more than the interest gap leads its payments.', 'An importer who expects the dollar to rise by more than the interest gap lags its payments.', 'It buys the dollars before they get dearer. Leading means paying early.'),
  fact('An exporter who expects the dollar to rise by more than the interest gap would like to be paid later.', 'An exporter who expects the dollar to rise by more than the interest gap would like to be paid sooner.', 'Each dollar brings more rupees later. This is a bet on the rate, and it can fail.'),
  fact('Netting between companies of one group lowers the number and the size of payments.', 'Netting between companies of one group brings in new money from outside.', 'Mutual debts are set off, so less money is changed and sent.'),
  fact('After netting among many companies, the net receipts and the net payments of all of them add to the same sum.', 'After netting among many companies, the net receipts exceed the net payments of all of them.', 'Each rupee or dollar that one company pays is one that another company gets.'),
  fact('Matching needs receipts and payments in the same currency that fall due at about the same time.', 'Matching needs receipts and payments with the same partner.', 'The money of one partner may pay another one. Setting off debts with the same partner is netting.'),
  fact('A price that stands half in rupees and half in dollars leaves each side with a part of the risk.', 'A price that stands half in rupees and half in dollars leaves neither side with any risk.', 'The seller is open on the dollars, and the buyer on the part in rupees.'),
  fact('Exchange control laws can set limits to netting and to late payment.', 'Netting and late payment between firms of different countries are left wholly to the firms.', 'Countries want money from exports to come home in time and payments to be reported. In India, a bank may allow a set-off of exports against imports with the same partner abroad or its group (as at December 2026).'),
  fact('Inside one group, leading and lagging moves gains from one company to another.', 'Inside one group, leading and lagging always makes the group as a whole richer.', 'What the paying company saves, the receiving one loses, unless interest or tax differ between them.'),
  fact('A price clause with a band leaves small moves of the rate with one side, or as agreed, and shares only the larger ones.', 'A price clause with a band fixes the rate for the whole contract, as a forward contract does.', 'Inside the band, nothing is shared. So the seller still bears a part of the risk.'),
];
const threeInside = statementsTemplate({ id: 'R18.three-statements-on-ways-inside-the-firm', conceptId: 'c4', difficulty: 'medium', about: 'ways to lower exposure without a bank', facts: INSIDE, hints: ['Who gains and who loses by each step?'] });
const tfInside = tfTemplate({ id: 'R18.tf-invoice-netting-matching', conceptId: 'c5', difficulty: 'medium', facts: INSIDE, hints: ['Think of both sides of the deal.'] });

const ADVICE: Scene[] = [
  {
    stem: 'A maker of saris has bid for an order in Dubai at a fixed price in US dollars. The buyer decides in two months, and the chance of winning is about one in three. If it wins, a fall of the dollar would eat up its thin margin. Which cover fits best?',
    correct: 'A put option on dollars, as the dollars may never come',
    wrong: [
      err('A forward sale of the dollars, as it costs no premium at all', 'Covered a sum that is not certain.', 'If the bid fails, the firm must still deliver dollars and has an open position of its own making.', true),
      err('A dollar loan changed into rupees, as it brings cash at once', 'Borrowed against a receipt that may not come.', 'If the bid fails, the loan has to be repaid with dollars bought at an unknown rate.'),
      err('A call option on dollars, as the firm may win the order', 'Bought the wrong right.', 'The firm would have dollars to sell, and a call is a right to buy.'),
    ],
    why: 'With a doubtful receipt, a right without a duty is worth its premium. If the bid fails, the option is left to lapse or sold.',
  },
  {
    stem: 'An importer of medical gloves works with a margin of 4% and has promised its hospitals a fixed price in rupees. It owes US $ 6,00,000 in three months. Its bank has given it a line for forward contracts, but its credit limit for loans is used up. What should it do?',
    correct: 'Buy the dollars forward, as the sum is certain and no loan is needed',
    wrong: [
      err('Borrow rupees and place dollars, as this fixes the rate today', 'Overlooked the credit limit.', 'This cover needs a rupee loan for three months, which the firm cannot get.', true),
      err('Stay open, as the dollar may just as well fall as rise', 'Took an even chance for no risk.', 'A rise by 4% takes the whole margin, and the selling price is fixed.'),
      err('Sell the dollars forward, as the firm has to pay in dollars', 'Turned the direction round.', 'The firm needs dollars, so it must buy them.'),
    ],
    why: 'A thin margin and a fixed selling price leave no room for a move of the rate. The forward contract is the way that is open to the firm.',
  },
  {
    stem: 'A group has a company in India that owes € 4,00,000 to its sister in France, which owes € 3,70,000 to the Indian one. Both sums are due on the same day. The Indian company wants to buy € 4,00,000 forward, and the French one wants to cover its debt as well. What should the treasurer of the group suggest first?',
    correct: 'Set off the two debts, and look at the remaining € 30,000 only',
    wrong: [
      err('Two forward contracts, as each company has an exposure of its own', 'Covered sums that cancel out.', 'The spread is paid on € 7,70,000, although only € 30,000 has to be sent.', true),
      err('Later payment by both companies, until the euro has fallen', 'Bet on the rate.', 'Nobody knows whether it will fall, and the debts cancel out anyway.'),
      err('One option on € 4,00,000 for the Indian company alone', 'Paid a premium for a risk that netting removes.', 'After the set-off, the open sum is € 30,000.'),
    ],
    why: 'Ways inside the group come first: they cost next to nothing. Cover from outside is for what is left. In India, a bank may allow such a set-off within one group (as at December 2026), so it has to be asked first.',
  },
  {
    stem: 'An exporter of spices has sold all dollars of the next quarter forward. Then a buyer cancels a third of the orders. The dollar has risen since. What is the position of the firm now?',
    correct: 'It has sold more dollars than it will get, and this part now loses money',
    wrong: [
      err('It is still fully covered, as the forward contracts have not changed', 'Looked at the contracts only.', 'Cover fits only as long as the sum behind it exists.', true),
      err('It has sold more dollars than it will get, and this part now gains money', 'Turned the direction round.', 'It must buy the missing dollars at a rate above the one at which it has sold them.'),
      err('It has no exposure left, as the cancelled orders bring no dollars', 'Forgot the duty to deliver.', 'The bank still expects the dollars, or the difference when the contract is cancelled.'),
    ],
    why: 'A cover without a sum behind it is an open position. That is why firms with doubtful orders cover only a part, or use options.',
  },
  {
    stem: 'A treasurer shows the board a list: over the last ten quarters, forward contracts have “lost” ₹ 18 lakh against the spot rates of the due dates. A director wants to stop all cover. The firm has thin margins and large dollar debts. What is the best answer?',
    correct: 'The cover bought certainty. The next rate may break the firm without it',
    wrong: [
      err('The director is right, since a cover that has lost money has failed', 'Judged by hindsight.', 'A house that did not burn down is no proof against fire insurance.', true),
      err('The list is wrong, since a forward contract can never lose money', 'Denied a plain fact.', 'Against the later spot rate it gains in some quarters and loses in others.'),
      err('The firm should double its cover, so that it wins the money back', 'Turned cover into a bet.', 'Contracts beyond the debts would open a new position.'),
    ],
    why: 'Cover is judged by the risk that it removes. What can be asked is whether cheaper ways exist, and which part has to be covered.',
  },
  {
    stem: 'A company in Surat expects US $ 9,00,000 in six months. It needs rupees today to pay for raw materials, and rupee loans cost 12% a year. A dollar loan is on offer at 6%. The forward premium of the dollar is 2% a year. Which way deals with both needs at a low cost?',
    correct: 'Borrow dollars now, change them into rupees, and repay from the receipt',
    wrong: [
      err('Sell the dollars forward, and borrow the rupees for the materials', 'Solved the two needs one by one.', 'The rupee loan costs 12%, less the premium of 2%. The dollar loan does both for 6%.', true),
      err('Buy a put option on dollars, and borrow the rupees for the materials', 'Took the dearest way.', 'It costs a premium and a loan at 12%.'),
      err('Borrow dollars now, and keep them on deposit until the receipt', 'Left out the change into rupees.', 'The firm would have twice the exposure and no money for the materials.'),
    ],
    why: 'Cover in the money market brings cash today. It fits a firm that needs money anyway, as the loan replaces a dearer one.',
  },
  {
    stem: 'A trading house buys nuts in Tanzania and sells them in Europe. It pays and gets US dollars, in about equal sums each month. Its profit is counted in rupees. A bank offers forward contracts for all receipts and for all payments. What should it cover?',
    correct: 'Only the surplus of receipts over payments, as the rest offsets itself',
    wrong: [
      err('All receipts and all payments, as each of them has its own risk', 'Overlooked the offset.', 'Both contracts together change nothing but cost the spread twice.', true),
      err('Only the payments, as a dearer dollar makes the nuts dearer', 'Looked at one side.', 'A dearer dollar raises the receipts too. With payments covered alone, the receipts are left open.'),
      err('Nothing at all, as receipts and payments are both in US dollars', 'Overlooked the profit.', 'The surplus is changed into rupees, and it moves with the rate.'),
    ],
    why: 'Matching covers most of the flows without cost. The open position is the net sum.',
  },
  {
    stem: 'A buyer in Lagos offers an Indian pump maker a price in US dollars, or a price in rupees that is 1% lower. The pump maker has no other business in dollars. The forward discount of the dollar for the time of credit is 2.5%. Which offer is better for a firm that does not want to bear the risk?',
    correct: 'The price in rupees, as covering the dollars would cost 2.5%',
    wrong: [
      err('The price in dollars, as it is 1% higher and can be sold forward', 'Left out the forward discount.', 'Sold forward, the dollars bring 2.5% less than at the spot rate, and not 1%.', true),
      err('The price in dollars, as a bill in rupees brings a risk for the seller', 'Turned the risk round.', 'With rupees, the buyer bears it.'),
      err('Both alike, as the forward contract removes any difference', 'Took safe for equal.', 'Both ways are safe, but one brings 1.5% more.'),
    ],
    why: 'Compare the price in rupees with the forward worth of the price in dollars. The currency of the bill is a part of the price.',
  },
  {
    stem: 'A small exporter gets US $ 6,000 to US $ 9,000 every week from many buyers. Its bank charges a flat fee for each forward contract. The owner does not want to watch the rate. What is the most sensible plan?',
    correct: 'Cover the expected sum of each month with one contract, leaving a margin',
    wrong: [
      err('Cover each receipt with a contract of its own on the day of the bill', 'Multiplied the fees.', 'Fifty small contracts cost far more than twelve, and are a lot of work.', true),
      err('Cover the sums of a whole year with one contract for the last day', 'Forgot the dates.', 'The dollars come week by week, and the contract runs until the end of the year.'),
      err('Leave all of them open, as small receipts carry no risk of the rate', 'Judged by the single sum.', 'Together they are a year of sales, and they all move with the same rate.'),
    ],
    why: 'Regular small sums behave like one large one. A contract that lets the firm choose the day within a month fits such receipts. The margin guards against too much cover.',
  },
  {
    stem: 'An importer must pay £ 2,00,000 in three months. Its market is such that all rivals buy in pounds too, stay open, and pass each move of the pound on to the shops within weeks. What would a full forward cover do to the importer?',
    correct: 'It fixes the cost, but the profit may fall if the pound drops and prices follow',
    wrong: [
      err('It fixes the cost, and with it the profit, whatever the pound does', 'Took the selling price for fixed.', 'If the pound drops, rivals buy cheaper and lower their prices. The covered importer has to follow.', true),
      err('It fixes the profit, but the cost still moves with the pound', 'Exchanged the two.', 'The contract fixes the rupees to be paid.'),
      err('It changes nothing, as the rivals have the same cost in pounds', 'Overlooked the contract.', 'The rivals pay the later spot rate, and the importer the forward rate.'),
    ],
    why: 'Where prices move with the rate, the cost in pounds is already half covered by them. Here a part cover or an option can be the calmer choice.',
  },
  {
    stem: 'The board of a toy exporter fears a fall of the dollar but does not want to miss a rise. The dollars are certain. The option premium is 3% and the margin on the sale 5%. The forward rate equals the spot rate. A director says: “Let us take the option, it has no drawback.” What should the treasurer reply?',
    correct: 'The premium takes more than half of the margin, whatever the rate does',
    wrong: [
      err('The option has a drawback only if the dollar falls and it is used', 'Forgot that the premium is paid in any case.', 'It is lost when the option lapses as well.', true),
      err('The option is wrong here, as options are meant for payments only', 'Made up a rule.', 'A put option covers receipts.'),
      err('The option is the cheapest cover, as the forward rate gives no gain', 'Compared wrongly.', 'The forward contract keeps the whole margin of 5%. The option leaves about 2% at worst.'),
    ],
    why: 'For a certain sum, the option has to beat the forward rate by its premium before it pays. The board should decide whether the chance of a rise is worth 3%.',
  },
  {
    stem: 'A seller in Coimbatore and a buyer in Durban deal with each other every month for years. Both dislike the risk of the dollar, in which they reckon. Forward contracts for so long a time are hard to get. Which step helps both of them for the whole period?',
    correct: 'A clause that shares moves beyond a band, reviewed once a year',
    wrong: [
      err('A price in rupees only, as this takes the risk of the rate away', 'Moved the risk to one side.', 'The seller is safe then, but the buyer bears it all.', true),
      err('Payment one month sooner, as this halves the risk of the rate', 'Changed a date.', 'It shortens the credit of each bill, but the price of later years is as open as before.'),
      err('A put option bought by the seller, as it covers both of them', 'Took one side’s cover for both.', 'It guards only the seller, and for a premium.'),
    ],
    why: 'In a long partnership, sharing is fair and cheap: a large move hurts neither side alone, and nobody has a reason to walk away.',
  },
];
const advice = sceneTemplate({ id: 'R18.advice-on-a-cover', conceptId: 'c8', difficulty: 'complex', scenes: ADVICE, hints: ['Is the sum certain? What else does the case say about the firm?'] });

export const wordTemplates: Template[] = [exposed, whichWay, terms, trueOfCover, threeInside, tfInside, advice].map((t) => twoMarks(t as Template));
