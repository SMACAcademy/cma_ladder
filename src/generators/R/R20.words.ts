/** R20 word templates: three kinds of exposure, who gains when the rate moves, ways to lower operating exposure, statements, and advice on a case. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R20.shared';

type Kind = 'deal' | 'book' | 'trade' | 'none';
const KINDS: Record<Kind, Category> = {
  deal: { label: 'Transaction exposure', means: 'An agreed sum in foreign money is still to be paid or received.' },
  book: { label: 'Translation exposure', means: 'Statements in foreign money are turned into rupees. No money moves.' },
  trade: { label: 'Operating exposure', means: 'Future sales, prices and costs change with the rate, without any contract yet.' },
  none: { label: 'No exposure of this firm', means: 'Neither its cash nor its books depend on the rate.' },
};
const EXPOSURES: Item<Kind>[] = [
  item('A bill of US $ 90,000 for cotton is due in two months. The dollar may rise until then.', 'deal', 'trade', 'The sum is agreed and still open.'),
  item('A loan in yen has to be repaid next year, and the company earns only rupees.', 'deal', 'book', 'A fixed sum in foreign money will really be paid.'),
  item('A shipment has been sent to Oslo and will be paid for in euros after 60 days.', 'deal', 'trade', 'The price is agreed. Only its worth in rupees is open.'),
  item('A dividend of a daughter company has been declared in pounds. It will reach India in three weeks.', 'deal', 'book', 'Once declared, it is a claim in foreign money that will be paid.'),
  item('A tender has been won, and the price is fixed in dollars. The work begins in autumn.', 'deal', 'trade', 'With the contract, the sum is agreed.'),
  item('The plant of a daughter company in Austria is brought into the group balance sheet at a lower rate than last year.', 'book', 'trade', 'Only the figures in rupees change. The plant works as before.'),
  item('At the end of the year, the group shows a smaller reserve, because the pound has fallen and the company in Wales owns more than it owes.', 'book', 'deal', 'Nothing has been paid. The books have been turned into rupees.'),
  item('A holding company has to report in rupees, and its lenders watch the ratio of debt to equity. A change of the rate moves this ratio, although nobody has paid anything.', 'book', 'deal', 'The ratio is worked out from translated figures. It can still matter, if a loan contract refers to it.'),
  item('A mill in Tiruppur loses orders to rivals in Dhaka whenever the rupee gets stronger.', 'trade', 'deal', 'No sum is agreed yet, but future sales suffer.'),
  item('A maker of toys sells only in India. Imported toys get cheaper when the dollar falls.', 'trade', 'deal', 'The firm has no foreign money at all, and yet its sales depend on the rate.'),
  item('A hotel in Goa has fewer guests from abroad in years in which the rupee is dear.', 'trade', 'book', 'The number of guests changes, not the worth of an agreed sum.'),
  item('An airline earns rupees, and fuel follows the dollar. A lasting rise of the dollar will squeeze every later year.', 'trade', 'deal', 'It is about costs of years to come, for which nothing has been agreed.'),
  item('A software company thinks about where to hire in the next ten years, since wages in rupees and fees in dollars drift apart.', 'trade', 'book', 'Long-term plans answer to operating exposure.'),
  item('A grocer in Nashik sells grapes to an exporter. The price is fixed in rupees and has been paid.', 'none', 'deal', 'The exporter bears the risk from here on. The grocer has all the money already, in rupees.'),
  item('A company has settled its only bill in pounds. It deals in India alone, in a service that cannot be brought in from abroad.', 'none', 'deal', 'The bill is closed, and neither sales nor costs of later years depend on the rate.'),
  item('A potter sells clay cups to the tea stalls of the town. Clay, wood and wages come from the same district.', 'none', 'trade', 'Neither the sales nor the costs hang on a foreign currency.'),
];
const whichKind = classifyTemplate({ id: 'R20.which-kind-of-exposure', conceptId: 'c1', difficulty: 'easy', cats: KINDS, items: EXPOSURES, ask: 'Which kind of exposure is this?', hints: ['Is a sum agreed? Are only books turned into rupees? Or is it about future trade?'] });

const terms = matchTemplate({
  id: 'R20.match-the-words-of-translation-and-operating-exposure',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the one you know best. Two pairs settle most options.'],
  pairs: [
    ['Translation exposure', 'effect of the rate on books that are turned into another currency'],
    ['Operating exposure', 'effect of a lasting change of the rate on future cash from trade'],
    ['Transaction exposure', 'effect of the rate on sums that are agreed but not yet settled'],
    ['Closing rate method', 'all assets and debts at the rate of the balance sheet date'],
    ['Current and non-current method', 'short-term items at today’s rate, long-term items at old rates'],
    ['Monetary and non-monetary method', 'money and claims to money at today’s rate, things at old rates'],
    ['Temporal method', 'each item at the rate of the day to which its value belongs'],
    ['Net exposed assets', 'assets less debts that are translated at the rate of today'],
    ['Balance sheet hedge', 'making assets and debts at today’s rate equal in the same currency'],
    ['Real exchange rate', 'exchange rate corrected for the rise of prices in both countries'],
    ['Pass-through', 'share of a move of the rate that reaches the price for the buyer'],
    ['Natural hedge', 'costs or debts in the same currency as the receipts'],
  ],
});

type Side = 'up' | 'down' | 'same' | 'none';
const WINNERS: Record<Side, Category> = {
  up: { label: 'It gains: receipts or sales rise more than costs', means: 'Its receipts would have to follow the dollar, or its rivals would have to pay in dollars.' },
  down: { label: 'It loses: costs rise more than receipts', means: 'Its costs would have to follow the dollar, without a price that can follow.' },
  same: { label: 'Hardly any change: receipts and costs both rise', means: 'Both sides would have to follow the dollar.' },
  none: { label: 'Hardly any change: neither side follows the dollar', means: 'Neither receipts nor costs would have to hang on the dollar.' },
};
const FIRMS: Item<Side>[] = [
  item('A tea garden in Assam sells abroad in dollars. Its wages and all other costs are in rupees.', 'up', 'same', 'Each dollar brings more rupees, and the costs stay.'),
  item('A tile maker in Morbi sells in India. Its main rivals bring tiles in from abroad and pay in dollars.', 'up', 'same', 'The rivals must raise their prices. The tile maker can sell more, or charge more.'),
  item('A call centre in Hyderabad is paid in dollars and pays its staff in rupees.', 'up', 'same', 'Its fees rise in rupees, its wages do not.'),
  item('A hill resort in Kerala lives from guests from abroad, who now find India cheaper.', 'up', 'same', 'More guests come, and they can be charged a little more.'),
  item('A dealer imports coffee machines and sells them to homes, which buy less when the price goes up.', 'down', 'same', 'The cost rises, and only a part of it can be passed on.'),
  item('An airline inside India buys fuel at a price that follows the dollar. Its fares are in rupees, and its rivals are trains.', 'down', 'up', 'Its costs rise. Trains hardly need this fuel, so the fares cannot follow.'),
  item('A maker of syringes buys all its plastic abroad and sells at prices that the State has fixed in rupees.', 'down', 'up', 'The cost rises, and the price may not.'),
  item('A school of music sends its pupils to exams abroad. It has promised to pay the fees in dollars out of its yearly charge in rupees.', 'down', 'same', 'The fees cost more rupees, and the charge is fixed.'),
  item('A diamond cutter in Surat buys rough stones in dollars and sells cut ones in dollars. Rupee costs are small.', 'same', 'up', 'Receipts and the largest cost rise together. Only the small margin gains a little.'),
  item('A shipping line earns dollars, pays its crews and its fuel in dollars, and owes dollars.', 'same', 'up', 'Almost everything moves together.'),
  item('A barber in Bhopal pays rent and wages in rupees and has customers from the street.', 'none', 'same', 'Neither sales nor costs depend much on the rate.'),
  item('A refinery buys crude oil in dollars and may set its prices in India each morning by the dollar price abroad.', 'same', 'down', 'Cost and price both follow the dollar.'),
  item('A crèche in Lucknow is paid in rupees by the parents nearby. Rent, milk and wages are paid in rupees as well.', 'none', 'same', 'Neither fees nor costs are tied to the dollar.'),
  item('A theatre group in Kolkata plays for people of the city and pays actors and hall in rupees.', 'none', 'same', 'Its public and its costs are at home.'),
];
const whoGains = classifyTemplate({ id: 'R20.who-gains-when-the-dollar-rises', conceptId: 'c6', difficulty: 'easy', cats: WINNERS, items: FIRMS, ask: 'The dollar rises against the rupee for good, faster than prices explain. What happens to the profit of this firm?', hints: ['Do receipts move, do costs move, or do the rivals have to change their prices?'] });

type Way = 'market' | 'source' | 'place' | 'money' | 'paper';
const WAYS: Record<Way, Category> = {
  market: { label: 'Marketing: markets, prices and products', means: 'The firm changes where, at which price or what it sells.' },
  source: { label: 'Sourcing: where to buy', means: 'The firm changes the currency of its inputs.' },
  place: { label: 'Place of production', means: 'The firm changes where it makes its goods.' },
  money: { label: 'Finance: currency of the debts', means: 'The firm borrows in the currency of its receipts.' },
  paper: { label: 'No answer to operating exposure', means: 'The step covers an agreed sum or changes only the books.' },
};
const STEPS: Item<Way>[] = [
  item('A maker of bicycles, which has sold to one country only, opens shops in three others with currencies of their own.', 'market', 'place', 'Several markets seldom get weak all at once.'),
  item('A handbag firm gives its goods a well-known name, so that buyers stay when the price goes up.', 'market', 'source', 'Buyers who look less at the price allow a firm to pass the rate on.'),
  item('An exporter keeps its price in dollars after a rise of the dollar and takes a wider margin instead of more sales.', 'market', 'money', 'This is a choice of price policy.'),
  item('A car maker with sales in euros begins to buy its gear boxes in Slovakia.', 'source', 'place', 'Costs in euros now offset a part of the receipts.'),
  item('A radio firm keeps two suppliers, one in India and one in Vietnam, and shifts its orders with the rate.', 'source', 'market', 'The choice between suppliers is worth more when rates swing.'),
  item('A producer of soap replaces imported palm oil by oil from Indian fields.', 'source', 'money', 'A cost in dollars becomes a cost in rupees.'),
  item('A tractor company with many buyers in Brazil builds a plant there.', 'place', 'market', 'Wages and materials now arise in the currency of the sales.'),
  item('A garment group has mills in India and in Kenya and moves work to the place where it is cheaper at the moment.', 'place', 'source', 'Spare room in two countries lets the firm answer to the rate.'),
  item('A drug company opens a packing hall in Ireland, near its largest market.', 'place', 'money', 'A part of the work is now paid in the currency of the sales.'),
  item('An IT firm with fees in dollars takes its ten-year loan in dollars as well.', 'money', 'paper', 'When the dollar falls, the debt shrinks together with the receipts.'),
  item('A hotel chain in London, owned from Mumbai, finances its houses with a loan in pounds.', 'money', 'place', 'Interest and debt are met by the earnings in pounds.'),
  item('A fan maker sells the dollars of one bill, due in June, forward.', 'paper', 'money', 'This fixes one agreed sum. The sales of later years stay as they are.'),
  item('A group changes the method by which it turns the books of its company in Wales into rupees.', 'paper', 'money', 'The figures change, but no sale and no cost does.'),
];
const whichWay = classifyTemplate({ id: 'R20.which-way-to-lower-operating-exposure', conceptId: 'c8', difficulty: 'easy', cats: WAYS, items: STEPS, ask: 'What kind of step is this?', hints: ['What does the firm change: selling, buying, making or borrowing? And does the step reach the years to come?'] });

const MEANING: Fact[] = [
  fact('A translation loss lowers a figure in the group accounts, although no money has left the group.', 'A translation loss means that the group has paid money to somebody abroad.', 'Books are turned into rupees at another rate. Cash moves only when something is sold, repaid or sent home.'),
  fact('Under the closing rate method, a company abroad with more assets than debts brings a translation gain if its currency rises.', 'Under the closing rate method, a company abroad with more assets than debts brings a translation loss if its currency rises.', 'All its net assets are worth more rupees at the new rate.'),
  fact('Under AS 11, the difference of a non-integral operation goes to a translation reserve until the operation is given up.', 'Under AS 11, the difference of a non-integral operation goes to the profit of the year.', 'The net assets are tied up in a business of its own, so the change in rupees is not a profit of the year.'),
  fact('Under AS 11, an integral operation is translated as if the company itself had made its deals.', 'Under AS 11, all assets and debts of an integral operation are translated at the closing rate.', 'Things at cost keep the rate of the day of purchase, and money items take the closing rate. The difference goes to the profit and loss.'),
  fact('Under Ind AS 21, the difference from translating a foreign operation goes through other comprehensive income.', 'Under Ind AS 21, the difference from translating a foreign operation is left out of the statements.', 'It is collected in equity and moved to profit when the operation is disposed of.'),
  fact('One and the same company abroad may bring a translation gain under one method and a loss under another one.', 'A company abroad brings either a gain under all methods of translation or a loss under all of them.', 'Each method takes other items at the new rate. With a large long-term loan, the sign can change.'),
  fact('Under the monetary and non-monetary method, a long-term loan is translated at the closing rate.', 'Under the monetary and non-monetary method, a long-term loan is translated at the rate of the day on which it was taken.', 'A loan is a sum of money to be paid, whatever its term.'),
  fact('Under the current and non-current method, stock is translated at the closing rate even if it is carried at cost.', 'Under the current and non-current method, stock that is carried at cost is translated at the old rate.', 'This method asks only whether an item is short-term. Stock is.'),
  fact('Under the temporal method, stock carried at a market price of today takes the closing rate.', 'Under the temporal method, stock always takes the rate of the day of purchase.', 'The method looks at the day to which the value belongs. A price of today belongs to today.'),
  fact('A translation loss can hurt if a loan contract sets a limit to the ratio of debt to equity in the group accounts.', 'A translation loss can never have any effect on a company, as it exists only on paper.', 'The lender may then ask for its money back or for a higher rate, and this is real.'),
];
const trueOfMeaning = factTemplate({ id: 'R20.true-of-translation-differences', conceptId: 'c4', difficulty: 'medium', about: 'translating the books of a company abroad', facts: MEANING, hints: ['Which items take the new rate? And does any money move?'] });
const tfMeaning = tfTemplate({ id: 'R20.tf-what-a-translation-loss-means', conceptId: 'c4', difficulty: 'medium', facts: MEANING, hints: ['Keep the figures in the books apart from the cash.'] });

const TRADE: Fact[] = [
  fact('A firm that neither exports nor imports can have operating exposure.', 'A firm that neither exports nor imports has no exposure to the rate of any kind.', 'Its rivals may import. If they get cheaper, the firm loses sales or has to lower its price.'),
  fact('If the rate only makes up for the gap between the rises of prices in two countries, competition between their firms stays as it was.', 'If the rate only makes up for the gap between the rises of prices in two countries, exporters of the country with the faster rise get cheaper.', 'The real rate has not changed. Dearer goods and a cheaper currency offset each other.'),
  fact('Forward contracts for the bills of the next months do little against operating exposure.', 'Forward contracts for the bills of the next months remove operating exposure.', 'The exposure lies in sales and costs of later years, for which no sum is agreed yet.'),
  fact('An exporter with costs in the currency of its sales loses less when this currency falls.', 'An exporter with costs in the currency of its sales loses more when this currency falls.', 'Costs shrink in rupees together with the receipts.'),
  fact('An exporter whose buyers care little about the price can pass on a larger part of a move of the rate.', 'An exporter whose buyers care a lot about the price can pass on a larger part of a move of the rate.', 'If demand hardly falls when the price goes up, the firm can protect its margin.'),
  fact('Owners who hold shares of many firms can spread currency risk on their own, which speaks against costly cover.', 'Owners who hold shares of many firms cannot spread currency risk, which is why each firm must cover all of it.', 'Some of their firms gain when the rupee falls, and others lose.'),
  fact('Cover can raise the worth of a firm if it lowers the chance of distress or keeps money for good projects at hand.', 'Cover raises the worth of a firm because it brings more money on average.', 'A forward contract at a fair price brings nothing on average. The use lies in fewer bad years.'),
  fact('Cover for a translation loss by a forward contract can lead to a real loss of cash.', 'Cover for a translation loss by a forward contract can lead only to a loss on paper.', 'The contract is settled in money. The loss or gain that it offsets stands only in the books.'),
  fact('A plant in the country of the buyers turns costs in rupees into costs in the currency of the sales.', 'A plant in the country of the buyers raises the net receipts in foreign money that are open to the rate.', 'Wages and materials abroad use up a part of the foreign receipts.'),
  fact('Operating exposure is best dealt with by those who decide on products, prices, purchases and plants.', 'Operating exposure is best left to the clerk who books the forward contracts.', 'It grows out of the way in which the firm trades, not out of single payments.'),
];
const threeOnTrade = statementsTemplate({ id: 'R20.three-statements-on-operating-exposure', conceptId: 'c8', difficulty: 'medium', about: 'operating exposure and cover', facts: TRADE, hints: ['Think of the years to come, and of the firm’s rivals.'] });

const ADVICE: Scene[] = [
  {
    stem: 'A group in Chennai owns a tool company in Scotland with net assets of £ 60 lakh. The company earns well, pays small dividends and will not be sold. The finance head fears a fall of the pound and wants to sell £ 60 lakh forward, to keep the group accounts steady. The group has little cash. What is the best advice?',
    correct: 'Leave it. A rise of the pound would cost cash and bring only a paper gain',
    wrong: [
      err('Do it. A gain in cash would then stand against each loss in the books', 'Looked at one direction only.', 'If the pound rises, the contract costs cash, while the gain in the books cannot be spent.', true),
      err('Do it, but with a loan in rupees, as this costs no cash at any time', 'Chose the wrong currency.', 'A loan in rupees does nothing about pounds.'),
      err('Leave it. A translation loss is not shown anywhere in the accounts', 'Denied a plain fact.', 'It is shown, in a reserve or through other comprehensive income.'),
    ],
    why: 'Cover for a figure in the books puts real cash at risk. It can make sense if a sale of the company is near or a loan contract is in danger.',
  },
  {
    stem: 'A maker of leather shoes in Agra sells everything to Germany, in euros. Leather, wages and rent are in rupees. The euro has been falling in real terms for two years. The firm covers each bill by a forward contract and still earns less each year. Why, and what helps?',
    correct: 'The contracts cover bills, not later sales. Costs or markets have to change',
    wrong: [
      err('The contracts were made too late. They should be booked on the day of the bill', 'Stayed with single sums.', 'Even perfect cover of each bill follows the falling rate, with some months’ delay.', true),
      err('The forward rates were unfair. Another bank would have stopped the decline', 'Blamed the bank.', 'No bank offers the old rate for sales of later years at no cost.'),
      err('The firm had no exposure left. The decline must come from its costs in rupees', 'Overlooked operating exposure.', 'Each new contract starts from a lower rate.'),
    ],
    why: 'Forward contracts buy time. The answer lies in other markets, in inputs priced in euros, in a stronger brand, or in work done nearer to the buyers.',
  },
  {
    stem: 'A maker of ceiling fans sells only in India. Copper and all wages are paid in rupees. A new rival imports fans from abroad and pays in dollars. The dollar falls by 8% in real terms. What should the board of the fan maker expect?',
    correct: 'Pressure on price and sales, although the firm has no foreign money at all',
    wrong: [
      err('No effect, as the firm has neither receipts nor costs in foreign money', 'Looked only at its own payments.', 'The rival’s cost falls by 8% in rupees, and its prices can follow.', true),
      err('A gain, as a weaker dollar makes the rupee costs of the firm cheaper', 'Mixed up the currencies.', 'Its costs are in rupees and do not change.'),
      err('A loss in the books only, as nothing has been agreed in dollars so far', 'Took it for translation.', 'Lost sales are lost cash.'),
    ],
    why: 'Operating exposure comes through the market. It hangs on what the rivals pay, not only on the firm’s own bills.',
  },
  {
    stem: 'An IT company gets 90% of its fees in dollars and pays 70% of its costs in rupees. It plans a campus and needs a ten-year loan. A rupee loan costs 10%, a dollar loan 7%. The treasurer prefers the dollar loan. Which ground is the best one?',
    correct: 'Debt in dollars falls when the fees fall, so it steadies the company',
    wrong: [
      err('Debt in dollars is cheaper by 3% a year, so the company saves money', 'Took a lower rate for a lower cost.', 'If the dollar rises by about 3% a year, the gain is gone. The rates reflect such a view.', true),
      err('Debt in dollars raises the receipts in dollars, so the company grows', 'Mixed up debt and fees.', 'A loan brings no customers.'),
      err('Debt in dollars has no exposure at all, as it is repaid only in ten years', 'Overlooked the debt.', 'It is an exposure of its own. It is useful because it offsets another one.'),
    ],
    why: 'The loan is a natural hedge: dollars that come in pay for dollars that go out. A firm with receipts in rupees would take on a new risk by the same loan.',
  },
  {
    stem: 'The rupee loses 6% against the dollar in a year. Prices in India have risen by 9% and in the United States by 3%. An exporter of brass locks expects a boom, as its goods “have become 6% cheaper abroad”. What is the sober view?',
    correct: 'No real change: higher costs at home have used up the gain from the rate',
    wrong: [
      err('A real gain of 6%, as the buyers now pay fewer dollars for each lock', 'Left out the rise of prices.', 'The costs of the exporter rose by 9%, against 3% for its rivals abroad.', true),
      err('A real loss of 6%, as the rupee has become weaker than it was before', 'Turned the effect round.', 'A weaker rupee helps an exporter. Here it only makes up for higher costs.'),
      err('A real gain of 12%, as the gap in prices comes on top of the rate', 'Added what has to be set off.', 'The gap in prices works against the exporter.'),
    ],
    why: 'What counts for competition is the real rate. Here the fall of the rupee is just about the gap between the two rises of prices.',
  },
  {
    stem: 'The dollar rises by 10% in real terms. An Indian maker of surgical tools sells in the United States at US $ 50 a set. Its plant runs at full load, and new machines need two years. What is the wisest price policy for now?',
    correct: 'Keep the price near US $ 50 and take the wider margin',
    wrong: [
      err('Lower the price by 10%, so that more sets can be sold at once', 'Forgot that the plant is full.', 'More orders could not be filled. The firm would give its gain away.', true),
      err('Raise the price by 10%, as each dollar is now worth more rupees', 'Mixed up the two sides.', 'Buyers in America see dollars. For them nothing has changed that would justify it.'),
      err('Change the bill to rupees, so that the buyers bear the higher rate', 'Overlooked the direction.', 'A dearer dollar helps the exporter. In rupees at the old sum, the buyers would get the gain.'),
    ],
    why: 'A lower price pays only if more can be made and sold. The wider margin can pay for the new machines and for a stronger brand.',
  },
  {
    stem: 'A company in Austria belongs to a group in Kochi. It has cash and debtors of € 40 lakh and debts of € 70 lakh. Stock and plant are carried at cost. The group uses the temporal method. The euro is expected to rise. What does the group have to expect in its accounts?',
    correct: 'A loss, as more debts than assets take the new rate',
    wrong: [
      err('A gain, as a dearer euro raises the worth of a company in Austria', 'Thought of the closing rate method.', 'Here stock and plant stay at old rates, so the debts weigh more.', true),
      err('Nothing, as the temporal method keeps every item at its old rate', 'Left the money items out.', 'Cash, debtors and debts take the new rate.'),
      err('A gain, as debts in a dearer currency get smaller in rupees', 'Turned the effect round.', 'Debts in euros cost more rupees when the euro rises.'),
    ],
    why: 'What matters is the net sum that takes the new rate. It is minus € 30 lakh here, so a dearer euro brings a loss.',
  },
  {
    stem: 'A furniture maker exports to Britain and could buy its wood in Britain too, at a price 3% above Indian wood. Receipts are £ 20 lakh a year, and wood for £ 8 lakh could be bought there. The owner asks whether this makes sense. What is the best answer?',
    correct: 'It cuts the open sum to £ 12 lakh, for a price of 3%. Compare it with other ways',
    wrong: [
      err('It never makes sense to pay 3% more, since cover should be free of cost', 'Expected cover for nothing.', 'Every way has its price. What counts is whether it is worth the lower risk.', true),
      err('It cuts the open sum to £ 8 lakh, so it is well worth the higher price', 'Mixed up what is covered and what is left.', 'The wood offsets £ 8 lakh, and £ 12 lakh remains open.'),
      err('It raises the open sum to £ 28 lakh, as wood now also depends on the pound', 'Added what has to be set off.', 'Receipts and costs in the same currency work against each other.'),
    ],
    why: 'Costs in the currency of the sales are a lasting cover. The extra 3% on the wood has to be weighed against the risk and against other ways, such as a loan in pounds.',
  },
  {
    stem: 'The shares of a large trading house are held by hundreds of funds, each with shares of many firms. The house has no debts, steady earnings and good projects. Its treasurer wants a large budget to cover all currency risks. Which question should the board ask first?',
    correct: 'What does cover add for owners who already spread this risk themselves?',
    wrong: [
      err('Which bank offers the lowest fees for covering all these risks at once?', 'Asked for the price before the need.', 'First it has to be clear whether the cover is of use.', true),
      err('How much will the cover earn on average, compared with a bank deposit?', 'Took cover for an investment.', 'At fair prices it earns nothing on average, and costs the spread.'),
      err('Why were these risks not covered in the past, since every firm must do so?', 'Made up a duty.', 'No rule says that each firm has to cover all its currency risks.'),
    ],
    why: 'Cover is worth its cost if it prevents distress, saves tax, keeps good projects alive, or does what owners cannot do for themselves. A sound house without debts gains the least.',
  },
  {
    stem: 'A company sells the same drill in India and in France. After a rise of the euro, a dealer in Lyon finds out that drills sold in India at the old rupee price can be bought there and sent to France at a profit. What does this show the company?',
    correct: 'Price policy for one market has to look at the others, as goods can travel',
    wrong: [
      err('Drills should be billed in rupees everywhere, so that prices stay equal', 'Looked at the currency of the bill only.', 'Equal rupee prices would give the whole gain of the rate to the buyers in France.', true),
      err('The euro is too high, so the company should wait until it has come down', 'Waited for the rate.', 'Nobody knows whether it will fall, and the dealer acts now.'),
      err('Operating exposure has gone, as the dealer now bears the risk of the rate', 'Mistook a rival for a cover.', 'The company loses its margin in France to the dealer.'),
    ],
    why: 'If prices for the same goods drift too far apart, others trade between the markets. Different models, service or contracts with dealers can keep the markets apart.',
  },
  {
    stem: 'A cement firm has just taken a loan in yen, because the rate of interest is only 2%. All its sales are in India, and cement is hardly traded across borders. A director calls this “a natural hedge”. What is right?',
    correct: 'It is a new exposure, as no receipts in yen stand against the debt',
    wrong: [
      err('It is a natural hedge, as the low interest makes up for any rise of the yen', 'Took cheap for safe.', 'A sharp rise of the yen can cost far more than the interest saved.', true),
      err('It is a natural hedge, as every loan in foreign money lowers the risk', 'Left the receipts out.', 'It lowers the risk only if money comes in in the same currency.'),
      err('It is neither, as a loan has nothing to do with the rate until it is repaid', 'Overlooked the agreed sum.', 'The debt in yen is open from the first day.'),
    ],
    why: 'A natural hedge needs two sides that move together. Here the debt moves, and the receipts do not.',
  },
  {
    stem: 'A company in Tasmania belongs to a group in Pune. Its books show a translation gain of ₹ 3 crore this year under the closing rate method. The owners’ meeting asks for a higher dividend because of it. What should the board reply?',
    correct: 'The gain is no cash. It stands in a reserve and can turn round next year',
    wrong: [
      err('The gain is real profit, but it must first be taxed before it can be paid', 'Took a change in the books for profit.', 'No sale has taken place, and no money has come in.', true),
      err('The gain can be paid out, once the company in Tasmania has sent its cash', 'Mixed up two things.', 'Cash that is sent home is a dividend of that company. The translation gain does not grow into cash by this.'),
      err('The gain is an error, as a company abroad may be shown at old rates only', 'Made up a rule.', 'The closing rate method is the usual one for a business of its own.'),
    ],
    why: 'The net assets are worth more rupees at the new rate, but they are still a plant, stock and debtors in Tasmania.',
  },
];
const advice = sceneTemplate({ id: 'R20.advice-on-translation-and-operating-exposure', conceptId: 'c8', difficulty: 'complex', scenes: ADVICE, hints: ['Is cash at stake, or a figure in the books? And which years does the step reach?'] });

export const wordTemplates: Template[] = [whichKind, terms, whoGains, whichWay, trueOfMeaning, tfMeaning, threeOnTrade, advice].map((t) => twoMarks(t as Template));
