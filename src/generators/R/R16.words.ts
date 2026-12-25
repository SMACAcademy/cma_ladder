/** R16 word templates: which relationship is meant, who gains from the real rate, statements on prices, interest and forecasts, why the rules fail, slips. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './R16.shared';

type Link = 'ppp' | 'irp' | 'fisher' | 'ife';
const LINKS: Record<Link, Category> = {
  ppp: { label: 'Purchasing power parity', means: 'It links price levels, or inflation, with the rate of exchange.', chosen: 'Chose purchasing power parity.' },
  irp: { label: 'Interest rate parity', means: 'It links two interest rates with the forward rate, by way of covered deals.', chosen: 'Chose interest rate parity.' },
  fisher: { label: 'The Fisher effect', means: 'It links interest with expected inflation inside a country.', chosen: 'Chose the Fisher effect.' },
  ife: { label: 'The international Fisher effect', means: 'It links two interest rates with the spot rate that is expected later.', chosen: 'Chose the international Fisher effect.' },
};
const LINKED: Item<Link>[] = [
  item('A bank reckons its forward price of dollars from the interest on rupees and on dollars.', 'irp', 'ife', 'The forward rate is fixed today and follows from two interest rates.'),
  item('A dealer finds that lending in pounds with a forward sale brings just as much as lending in rupees.', 'irp', 'ife', 'The way back is covered. If both bring the same, the forward rate is at parity.'),
  item('The dollar is 3% dearer for delivery in one year than today, and rupee interest is about 3% above dollar interest.', 'irp', 'ppp', 'Forward premium and gap in interest fit together.'),
  item('Prices in India rise by 6% and in Singapore by 2%. An economist expects the Singapore dollar to rise by about 4%.', 'ppp', 'ife', 'The gap in inflation is carried over to the rate of exchange.'),
  item('The same basket costs ₹ 7,200 in India and US $ 100 abroad. A student concludes that ₹ 72 would be a fair price of a dollar.', 'ppp', 'irp', 'One basket, one price: this is the absolute form.'),
  item('A planner lets the euro rise in the budget just as fast as prices at home rise faster than in the euro area.', 'ppp', 'fisher', 'The rate keeps pace with prices.'),
  item('Lenders in a country expect prices to rise by 5% instead of 3%, and ask for about 2% more interest.', 'fisher', 'ife', 'Inside a country, interest follows expected inflation, so that the real rate stays the same.'),
  item('Interest is 9% and expected inflation 6%. An analyst says: “In goods, lenders gain a little less than 3%.”', 'fisher', 'ppp', 'Nominal rate, inflation and real rate of one country are linked.'),
  item('Two countries have the same real rate of interest. The one with more inflation has the higher nominal rate.', 'fisher', 'ppp', 'The gap in interest rates mirrors the gap in expected inflation.'),
  item('A fund lends in a country with high interest and does not cover. Its economist expects the currency to lose just what the interest brings more.', 'ife', 'irp', 'There is no cover: the expected spot rate does the work of the forward rate.'),
  item('Swiss interest is 6% below Indian interest. A treasurer expects the franc to rise by about 6% a year, and so sees no gain in a cheap loan in francs.', 'ife', 'irp', 'The gap in interest is taken as the expected change of the spot rate.'),
  item('From two interest rates, an analyst works out which spot rate the market seems to expect in one year.', 'ife', 'fisher', 'Interest rates are read as a forecast of the spot rate.'),
];

type Win = 'out' | 'in' | 'same' | 'open';
const WINS: Record<Win, Category> = {
  out: { label: 'Indian exporters: Indian goods have become cheaper abroad', means: 'The foreign currency would have to rise by more than the gap in inflation.', chosen: 'Saw a gain for exporters.' },
  in: { label: 'Foreign sellers: their goods have become cheaper in India', means: 'The foreign currency would have to rise by less than the gap in inflation, or fall.', chosen: 'Saw a gain for foreign sellers.' },
  same: { label: 'Neither side: the rate has just kept pace with prices', means: 'The foreign currency would have to rise by just the gap in inflation.', chosen: 'Saw no change.' },
  open: { label: 'This cannot be said: one of the changes is missing', means: 'Prices on both sides and the rate of exchange are all needed. One of them would have to be left out.', chosen: 'Missed that all three changes are given.' },
};
const WINNERS: Item<Win>[] = [
  item('Prices rise by 6% in India and by 2% in the United States. The dollar rises by 9%.', 'out', 'same', 'About 4% would have kept pace. The dollar has risen by more.'),
  item('Prices rise by 4% in both countries. The dollar rises by 5%.', 'out', 'same', 'With equal inflation, any rise of the dollar is a real one.'),
  item('Prices rise by 3% in India and by 8% abroad. The rate of exchange has not moved.', 'out', 'same', 'Foreign goods have become dearer by more than Indian ones.'),
  item('Prices rise by 5% in India and by 3% in the euro area. The euro rises by 7%.', 'out', 'in', 'About 2% would have kept pace.'),
  item('Prices rise by 7% in India and by 2% in the United States. The rate of exchange has not moved.', 'in', 'same', 'Indian costs have run ahead by about 5%, and no rate has made up for it.'),
  item('Prices rise by 8% in India and by 3% in Singapore. The Singapore dollar rises by 2%.', 'in', 'out', 'It would have needed about 5% to keep pace.'),
  item('Prices rise by 4% in both countries. The pound falls by 6% against the rupee.', 'in', 'out', 'With equal inflation, a fall of the pound makes British goods cheaper in India.'),
  item('Prices rise by 6% in India and by 3% in the United Kingdom. The pound falls by 1%.', 'in', 'same', 'It would have had to rise by about 3%.'),
  item('Indian prices rise from 100 to 120, American prices from 100 to 110, and the dollar rises from ₹ 80 to ₹ 80.40.', 'in', 'out', 'The dollar would have had to rise to about ₹ 87.27.'),
  item('Prices rise by 21% in India and by 10% abroad. The foreign currency rises by exactly 10%.', 'same', 'in', '1.21 ÷ 1.10 = 1.10. The rate has kept pace.'),
  item('Prices rise by 5% in both countries, and the rate of exchange has not moved.', 'same', 'in', 'Costs have grown alike on both sides.'),
  item('Prices do not change in India and rise by 25% abroad. The foreign currency falls by 20%.', 'same', 'in', '1 ÷ 1.25 = 0.80. The fall just makes up for the higher prices abroad.'),
  item('Prices rise by 6% in India and by 2% in the euro area. A report says nothing about the rate of the euro.', 'open', 'in', 'If the euro has risen by 4%, nothing has changed. If it has not moved, Indian goods have become dearer abroad.'),
  item('The dollar has risen by 7% within two years, and prices in India by 9%. There is no figure for American prices.', 'open', 'out', 'Prices in the United States may have stood still or risen just as fast.'),
  item('The pound has risen by 5%. “So our goods are cheaper in London now,” says an exporter, who has no figures on prices.', 'open', 'out', 'The nominal rate alone does not show whether prices have eaten up the change.'),
];

type Cause = 'haul' | 'home' | 'flow' | 'bank' | 'bar';
const CAUSES: Record<Cause, Category> = {
  haul: { label: 'Transport and duties eat up the difference in prices', means: 'The goods would have to be tradable, but costly to bring over.', chosen: 'Blamed transport and duties.' },
  home: { label: 'The price index is full of services that cannot be traded', means: 'It would have to be about haircuts, rents and the like.', chosen: 'Blamed services.' },
  flow: { label: 'Money moves the rate, and not trade in goods', means: 'Investors would have to buy or sell the currency.', chosen: 'Blamed flows of money.' },
  bank: { label: 'The central bank holds the rate', means: 'A central bank would have to buy or sell the currency.', chosen: 'Blamed the central bank.' },
  bar: { label: 'Rules keep money from crossing the border', means: 'Lenders or borrowers would have to be kept out by law or tax.', chosen: 'Blamed rules on money.' },
};
const WHY: Item<Cause>[] = [
  item('Cement costs 30% less in the neighbouring country, but a lorry load loses this on the road and at the customs post.', 'haul', 'home', 'The gap in prices is smaller than the cost of using it.'),
  item('A tax of 25% on imported rice keeps its price at home well above the price abroad.', 'haul', 'bar', 'Trade cannot level the prices, as the duty stands between them.'),
  item('A haircut costs ₹ 200 in one city and the worth of ₹ 2,500 in another. Nobody flies there for a haircut.', 'home', 'haul', 'Services are bought where they are made, so no trade levels their prices.'),
  item('Rents of flats make up a large part of the basket and differ widely between two countries.', 'home', 'haul', 'A flat cannot be shipped.'),
  item('Wages of teachers rise fast in a growing country. Its general price level rises, while its export goods stay cheap.', 'home', 'flow', 'The index rises because of services at home. The rate follows traded goods.'),
  item('Foreign funds buy shares for billions within a few weeks. The currency rises, although prices at home rise faster than abroad.', 'flow', 'bank', 'The demand of investors outweighs that of importers and exporters.'),
  item('After bad news, investors all over the world flee into one currency. Within days, it is 10% dearer.', 'flow', 'home', 'Prices of goods have not changed in these days.'),
  item('Interest rises, and money from abroad pours into bonds. The currency gains 5% against the trend of prices.', 'flow', 'bar', 'Capital moves faster than goods.'),
  item('The rate of exchange has been kept within 1% for a year, while the country sold foreign currency from its reserves.', 'bank', 'flow', 'Reserves were used to hold the rate.'),
  item('A country has tied its currency to the dollar for years, though its prices rise faster.', 'bank', 'haul', 'The peg is defended by purchases and sales until it has to be changed.'),
  item('Residents may not lend abroad, and so the forward rate differs from what two interest rates would suggest.', 'bar', 'bank', 'Covered deals that would close the gap are not allowed.'),
  item('A tax on interest for foreign lenders leaves a gap between the forward premium and the difference in interest.', 'bar', 'haul', 'After the tax there is nothing to be gained, so the gap stays.'),
];

const PRICES: Fact[] = [
  fact('According to the law of one price, a traded good costs the same everywhere if prices are changed into one currency.', 'According to the law of one price, a traded good has the same price tag in rupees and in dollars.', 'Without costs of transport and duties, traders would buy where it is cheap and sell where it is dear.'),
  fact('If a basket costs ₹ 7,500 in India and US $ 100 abroad, absolute purchasing power parity gives ₹ 75 for a dollar.', 'If a basket costs ₹ 7,500 in India and US $ 100 abroad, absolute purchasing power parity gives ₹ 750 for a dollar.', 'The rate must make both baskets cost the same.'),
  fact('With interest of 9% and inflation of 5%, the real rate is a little less than 4%.', 'With interest of 9% and inflation of 5%, the real rate is 14%.', '1.09 ÷ 1.05 = 1.0381. Inflation eats up a part of the interest.'),
  fact('A currency with higher inflation tends to lose value over the years.', 'A currency with higher inflation tends to gain value over the years.', 'It buys less at home, and in the long run abroad as well.'),
  fact('If the market rate of the dollar lies above the rate of the baskets, the rupee is undervalued by this measure.', 'If the market rate of the dollar lies above the rate of the baskets, the rupee is overvalued by this measure.', 'A dollar then buys more goods in India than at home.'),
  fact('The relative form of purchasing power parity looks at changes of prices, and not at their level.', 'The relative form of purchasing power parity needs the price of the same basket in both countries.', 'So it can hold even if transport and duties keep the levels apart.'),
  fact('Inflation that is higher at home by the same gap each year moves the rate further each year.', 'Inflation that is higher at home by the same gap each year moves the rate in the first year only.', 'The gap works again each year, on top of the years before.'),
  fact('The real rate of exchange corrects the nominal rate for the change of prices in both countries.', 'The real rate of exchange is the rate that is printed on a bank note.', 'It shows whether goods of a country have become cheaper or dearer against those abroad.'),
];
const POWER: Fact[] = [
  fact('If prices rise by 6% in India and by 2% in the United States, a dollar should cost about 3.9% more rupees after one year.', 'If prices rise by 6% in India and by 2% in the United States, a dollar should cost about 3.9% fewer rupees after one year.', '1.06 ÷ 1.02 = 1.0392. Rupees lose more of their worth than dollars.'),
  fact('With equal inflation in both countries, the relative form expects no change of the rate.', 'With equal inflation in both countries, the relative form expects both currencies to fall against each other.', 'Both currencies lose the same, so their ratio stays.'),
  fact('The relative form can hold although price levels in two countries differ all the time.', 'The relative form can hold only if price levels in both countries are equal.', 'It speaks of changes from a starting point. If the gap in levels stays the same, the changes fit.'),
  fact('If the dollar rises by 4% against the rupee, the rupee falls by a little less than 4% against the dollar.', 'If the dollar rises by 4% against the rupee, the rupee falls by just 4% against the dollar.', '1 ÷ 1.04 = 0.9615, a fall of 3.85%. The two changes are measured from different starting points.'),
  fact('For a rate in rupees for a dollar, the inflation of India stands on top of the fraction.', 'For a rate in rupees for a dollar, the inflation of the United States stands on top of the fraction.', 'Rupees are the price in this rate. More inflation in India lifts the price.'),
  fact('Purchasing power parity fits better over ten years than over ten weeks.', 'Purchasing power parity fits better over ten weeks than over ten years.', 'In the short run, news and flows of money rule. Prices of goods move slowly.'),
  fact('The rule fits well where prices in one country rise many times faster than in the other.', 'The rule fits only where inflation is almost the same in both countries.', 'A large gap in inflation outweighs all other causes.'),
  fact('The choice of the starting year changes the result, as the rate of this year may have been out of line.', 'The choice of the starting year has no effect on the result.', 'If a currency was too dear at the start, the rule carries this on.'),
];
const FORECAST: Fact[] = [
  fact('The international Fisher effect expects the currency with the higher interest rate to fall.', 'The international Fisher effect expects the currency with the higher interest rate to rise.', 'The higher rate is seen as a pay for expected inflation, and so for a loss in value.'),
  fact('The international Fisher effect speaks of an expected spot rate, which nobody can be sure of.', 'The international Fisher effect speaks of a rate that can be fixed today with a bank.', 'The rate that can be fixed is the forward rate. It belongs to interest rate parity.'),
  fact('If interest rate parity and the international Fisher effect both hold, the forward rate equals the expected spot rate.', 'If interest rate parity holds, the later spot rate will always equal the forward rate.', 'Under both rules, the rate is the spot rate × growth of rupees ÷ growth of the foreign currency. It is an expectation, and the later rate will mostly differ.'),
  fact('If forward rates are a fair forecast, their errors cancel out over many cases.', 'If forward rates are a fair forecast, each single forecast is right.', '“Unbiased” means right on average, and not right each time.'),
  fact('A loan at 3% in a foreign currency costs more than 9% in rupees if this currency rises by 7% in the year.', 'A loan at 3% in a foreign currency costs 3% in rupees, whatever the rate of exchange does.', '1.03 × 1.07 = 1.1021, so about 10.2%.'),
  fact('With equal real rates, the country with more expected inflation has the higher nominal rate.', 'With equal real rates, the country with more expected inflation has the lower nominal rate.', 'Lenders want to be paid for the loss in value.'),
  fact('With the same real rate everywhere, purchasing power parity and the international Fisher effect give the same forecast.', 'With the same real rate everywhere, purchasing power parity and the international Fisher effect contradict each other.', 'The gap in interest then is the gap in inflation.'),
  fact('Evidence shows that currencies with high interest have often fallen by less than the gap in interest.', 'Evidence shows that currencies with high interest have always fallen by just the gap in interest.', 'Lending in them without cover has often paid, but with sudden heavy losses in between.'),
  fact('Of the four relationships, covered interest parity holds best, since dealers can enforce it without risk.', 'Of the four relationships, purchasing power parity holds best, since goods are moved within seconds.', 'Four deals on a screen are enough for the first. Goods need ships, time and customers.'),
];

const SLIPS: Scene[] = [
  { stem: 'Inflation is 6% in India and 2% in the United States. The dollar costs ₹ 90. A student expects 90 × 1.02 ÷ 1.06 = ₹ 86.60 in one year. What is wrong?', correct: 'Indian inflation goes on top: 90 × 1.06 ÷ 1.02 = ₹ 93.53', wrong: [err('The rates must be added: 90 × 1.08 = ₹ 97.20', 'Added both rates.', 'Inflation abroad works in the other direction.'), err('Only Indian prices count, so 90 × 1.06 = ₹ 95.40', 'Left out inflation abroad.', 'The dollar loses 2% of its worth as well.', true), err('Nothing is wrong, as the rupee will rise', 'Trusted the direction.', 'The currency with more inflation loses value, so a dollar costs more rupees.')], why: 'Rupees are the price in this rate. The currency with more inflation loses.' },
  { stem: 'The dollar rises from ₹ 80 to ₹ 100. A newspaper writes: “The rupee has lost 25%.” What is wrong?', correct: 'The rupee has lost 20%: it buys US $ 0.0100 instead of US $ 0.0125', wrong: [err('The rupee has lost 22%, the middle of both ways of counting', 'Took an average.', 'Each change has its own starting point, and no average is needed.'), err('Nothing is wrong, as 100 ÷ 80 = 1.25', 'Took the rise of the dollar for the fall of the rupee.', 'The dollar has gained 25%. The rupee is measured by what it buys: 80 ÷ 100 = 0.80.', true), err('The rupee has gained 25%, as the figure has become larger', 'Turned the direction round.', 'More rupees for a dollar mean a weaker rupee.')], why: 'The rise of one currency and the fall of the other are measured from different starting points.' },
  { stem: 'Real interest is 3% and expected inflation 8%. An analyst gives a nominal rate of 11%. The exact rate is asked for. What is wrong?', correct: 'The product is missing: 1.03 × 1.08 gives 11.24%', wrong: [err('Inflation must be taken off: 3% − 8% = −5%', 'Took inflation off the real rate.', 'The nominal rate has to pay for inflation on top.'), err('The larger one must be divided: 1.08 ÷ 1.03 gives 4.85%', 'Divided the two growth factors.', 'This finds a real rate from a nominal one.', true), err('Nothing is wrong, as 3% + 8% = 11%', 'Took the rule of thumb for exact.', 'The real gain of 3% also loses value by inflation.')], why: 'Both growth factors are multiplied. The sum is a rule of thumb.' },
  { stem: 'A firm borrows Swiss francs at 1%, as rupee loans cost 9%. It does not cover. The finance head says: “We save 8% each year, that is certain.” What is wrong?', correct: 'If the franc rises by 8% a year, nothing is saved', wrong: [err('The saving is 10%, as both rates count for the firm', 'Added both rates.', 'The firm pays the one instead of the other.'), err('The rate on francs is fixed, so the saving is certain', 'Looked at the interest only.', 'The capital has to be paid back in francs, and their price is open.', true), err('The saving is certain, but only half as large', 'Halved the figure.', 'Nothing about it is certain as long as the rate of exchange is open.')], why: 'The low interest is the market’s way of expecting a dearer franc. Without cover the cost depends on the later rate.' },
  { stem: 'The one-year forward rate was ₹ 94. After one year, the spot rate is ₹ 91. A director says: “So interest rate parity has failed.” What is wrong?', correct: 'Parity speaks of interest, not of the later spot rate', wrong: [err('Parity has failed, but only by ₹ 3 for each dollar', 'Compared forward rate and later spot rate.', 'Interest rate parity does not promise what the spot rate will be.', true), err('The spot rate must be wrong, as the forward rate was fixed', 'Blamed the spot rate.', 'The spot rate is what the market pays on the day.'), err('The bank must pay the firm the difference of ₹ 3', 'Expected a refund.', 'A contract is settled at its own rate. Nobody owes a difference.')], why: 'The forward rate followed from the interest rates of the first day. A later surprise does not contradict this.' },
  { stem: 'Indian prices rise by 7%, American prices by 3%. The dollar moves from ₹ 90 to ₹ 91. An exporter says: “The rupee is weaker, so we have become more competitive.” What is wrong?', correct: 'The dollar should have reached about ₹ 93.50 to make up for prices', wrong: [err('The dollar should have fallen to about ₹ 86.60 to help exporters', 'Turned the direction round.', 'A cheaper dollar would bring exporters fewer rupees.'), err('Nothing is wrong, as each dollar brings one rupee more', 'Looked at the nominal rate only.', 'Costs at home have risen by 7%, while each dollar brings 1.1% more.', true), err('The rate does not matter, as American prices have risen as well', 'Left out the rate.', 'American prices help by 3%, the rate by 1.1%. Together this is less than 7%.')], why: '90 × 1.07 ÷ 1.03 = 93.50. In real terms, the rupee has become dearer.' },
  { stem: 'A basket costs ₹ 4,000 in India and US $ 100 in the United States. A dollar costs ₹ 90. A student says: “In a year the dollar will be at ₹ 40.” What is wrong?', correct: 'Services are not traded, so the gap may stay for decades', wrong: [err('The dollar must rise to ₹ 130, since the gap is ₹ 50', 'Pushed the rate away from the baskets.', 'The baskets point to a cheaper dollar, not to a dearer one.'), err('Nothing is wrong, since one basket must have one price', 'Took the law of one price for a timetable.', 'It works for goods that can be moved at low cost, and even there slowly.', true), err('The rate of the baskets is ₹ 400, and not ₹ 40', 'Slipped in the division.', '4,000 ÷ 100 = 40.')], why: 'In countries with lower wages, services are cheap. Price levels in one currency stay apart.' },
  { stem: 'Rupee interest is 8% and dollar interest 4%. The central bank surprises everybody and raises the rupee rate to 9%. The dollar falls at once. A student says: “This is against the rules, as higher interest must weaken the rupee.” What is wrong?', correct: 'A surprise can lift the rupee now. The rule works from there', wrong: [err('The rule is reversed when central banks act', 'Invented an exception.', 'The rule stays the same: a wider gap goes with a steeper path afterwards.'), err('Nothing is wrong, and the market is making a mistake', 'Blamed the market.', 'More interest attracts money. The rupee may jump first and lose slowly afterwards.', true), err('Interest rates have no effect on rates of exchange', 'Dropped the link.', 'Money moves to where it earns more, and forward rates follow at once.')], why: 'Spot jumps on the news. The gap in interest then shows in the forward premium from the new level.' },
];

const TERMS: [string, string][] = [
  ['Law of one price', 'The same traded good costs the same everywhere in one currency'],
  ['Absolute purchasing power parity', 'Rate at which one basket costs the same in both countries'],
  ['Relative purchasing power parity', 'Change of the rate makes up for the gap in inflation'],
  ['Interest rate parity', 'Forward premium makes up for the gap in interest'],
  ['Fisher effect', 'Interest inside a country follows expected inflation'],
  ['International Fisher effect', 'Expected change of the spot rate makes up for the gap in interest'],
  ['Real rate of interest', 'What a lender gains in goods'],
  ['Real rate of exchange', 'Rate corrected for prices in both countries'],
  ['Unbiased forecast', 'Wrong in single cases, but right on average'],
  ['Undervalued currency', 'Buys more at home than its market rate suggests'],
];

const all: Template[] = [
  classifyTemplate({ id: 'R16.which-relationship', conceptId: 'c4', difficulty: 'easy', cats: LINKS, items: LINKED, ask: 'Which relationship is at work here?', hints: ['Which two things are linked: prices, interest, a forward rate or a later spot rate?'] }),
  tfTemplate({ id: 'R16.tf-prices-and-rates', conceptId: 'c1', difficulty: 'easy', facts: PRICES, hints: ['Try it with round figures.'] }),
  matchTemplate({ id: 'R16.match-parities', conceptId: 'c5', difficulty: 'easy', intro: 'Match the terms with their meanings.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Look for the words prices, interest and forward.'] }),
  classifyTemplate({ id: 'R16.who-gains-in-real-terms', conceptId: 'c7', difficulty: 'easy', cats: WINS, items: WINNERS, ask: 'Whose position in trade has improved?', hints: ['How far would the rate have had to move to make up for inflation?'], conventions: ['Rates are in rupees for the foreign currency. All prices of a country move with its inflation.'] }),
  factTemplate({ id: 'R16.true-of-purchasing-power', conceptId: 'c2', difficulty: 'medium', about: 'purchasing power parity in its relative form', facts: POWER, hints: ['Which currency loses more of its worth at home?'] }),
  statementsTemplate({ id: 'R16.three-statements-on-forecasts', conceptId: 'c6', difficulty: 'medium', about: 'interest rates and later spot rates', facts: FORECAST, hints: ['Keep apart what can be fixed today and what is only expected.'] }),
  classifyTemplate({ id: 'R16.why-the-rule-fails-here', conceptId: 'c8', difficulty: 'medium', cats: CAUSES, items: WHY, ask: 'Which cause keeps a parity from holding here?', hints: ['Who would have to act to close the gap, and what stops this?'] }),
  sceneTemplate({ id: 'R16.what-is-wrong-with-the-forecast', conceptId: 'c8', difficulty: 'complex', scenes: SLIPS, hints: ['Work the case out yourself before you read the options.'] }),
];
export const wordTemplates: Template[] = all.map(twoMarks);
