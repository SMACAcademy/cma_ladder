/** V17 word templates: the three steps, indicators of the economy, life cycle and structure of an industry, news and value, and faults in a report. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V17.shared';

// ---------------------------------------------------------------- c1

type Step = 'economy' | 'industry' | 'company' | 'chart';
const STEPS: Record<Step, Category> = {
  economy: { label: 'Analysis of the economy', means: 'It looks at what touches all trades: growth, prices, interest rates, the budget, the exchange rate.', chosen: 'Took it for a matter of the whole economy.' },
  industry: { label: 'Analysis of the industry', means: 'It looks at what all firms of one trade share: its demand, its stage of life, its rules and its rivals.', chosen: 'Took it for a matter of the whole trade.' },
  company: { label: 'Analysis of the company', means: 'It looks at one firm: its managers, its place in the market and its accounts.', chosen: 'Took it for a matter of one firm.' },
  chart: { label: 'Technical analysis', means: 'It looks at past prices and trading volume of the share, and not at the business behind it.', chosen: 'Took it for a study of prices on the exchange.' },
};
const TASKS: Item<Step>[] = [
  item('An analyst estimates how much a rise of the central bank’s rate will slow down spending in the country.', 'economy', 'industry', 'Interest rates touch every trade.'),
  item('An analyst adds up forecasts of consumption, investment, public spending and net exports.', 'economy', 'industry', 'These are the parts of the gross domestic product.'),
  item('An analyst reads the monsoon forecast to judge the income of villages and the price of food in the whole country.', 'economy', 'industry', 'The question is on income and prices in the country, and not on one trade.'),
  item('An analyst works out what a wider budget deficit may do to inflation and to the yield of government bonds.', 'economy', 'company', 'Budget, inflation and bond yields concern all firms.'),
  item('An analyst finds that two-wheelers are now sold mostly to replace old ones, so that the makers can hardly grow faster than the population.', 'industry', 'economy', 'This says at which stage of life the whole trade stands.'),
  item('An analyst counts how many cement makers have announced new kilns, to see if there will be too much cement in the region.', 'industry', 'company', 'Capacity of all makers together decides the price in the trade.'),
  item('An analyst asks how a new rule on packing will change the cost of all makers of soft drinks.', 'industry', 'economy', 'The rule touches one trade, but every firm in it.'),
  item('An analyst checks whether large retail chains can press down the prices of biscuit makers.', 'industry', 'company', 'The power of buyers over a trade is a part of its structure.'),
  item('An analyst compares the profit margin of a paint maker with those of its three rivals to see how well it is run.', 'company', 'industry', 'The rivals serve as the yardstick. The question is on one firm.'),
  item('An analyst reads the notes to the accounts of a hotel firm to find guarantees given for its owners.', 'company', 'industry', 'The notes belong to one firm.'),
  item('An analyst looks at how often the finance head of a drug maker has been replaced in five years.', 'company', 'chart', 'Frequent changes at the top are a sign on the quality of the management of one firm.'),
  item('An analyst splits the return on equity of a tyre maker into margin, turnover of assets and borrowing.', 'company', 'industry', 'The accounts of one firm are taken apart.'),
  item('An analyst notes that a share has turned upwards three times at about ₹ 240, each time with more trading.', 'chart', 'company', 'Only prices and volume are used. Nothing is said about the business.'),
  item('An analyst draws the average price of the last 50 days beside the daily prices of a share.', 'chart', 'company', 'The study uses past prices alone.'),
  item('An analyst counts how many shares rose and how many fell on the exchange today.', 'chart', 'economy', 'These are figures of trading on the exchange, and not of output or income.'),
];

const TERMS: [string, string][] = [
  ['Intrinsic value', 'What a share is worth by an estimate from the business behind it'],
  ['Top-down approach', 'First the economy, then the industry, then the company'],
  ['Bottom-up approach', 'First the company, whatever the state of the economy'],
  ['Leading indicator', 'Turns before the economy as a whole does'],
  ['Lagging indicator', 'Turns only after the economy has turned'],
  ['Diffusion index', 'Share of indicators that moved up in a month'],
  ['Cyclical industry', 'Its sales swing more than the economy'],
  ['Defensive industry', 'Its sales hold up in a downturn'],
  ['Sustainable growth rate', 'Growth that kept profit pays for at an unchanged return on equity'],
  ['Growth share', 'A share whose price rests on earnings expected to rise far faster than average'],
  ['Value share', 'A share with a low price beside its earnings or its assets'],
  ['Input-output analysis', 'Shows how much each industry buys from and sells to the others'],
];

const APPROACH: Fact[] = [
  fact('Intrinsic value is an estimate, so two careful analysts may arrive at different figures.', 'Intrinsic value is a fact, so two careful analysts arrive at the same figure.', 'It rests on forecasts of earnings and on a required return, and both are opinions.'),
  fact('A share of an excellent company can be priced above its estimated value.', 'A share of an excellent company is always priced below its estimated value.', 'The market knows the quality too, and may already pay more than the forecast justifies.'),
  fact('The top-down approach starts with the economy.', 'The top-down approach starts with the accounts of the company.', 'It goes from the economy to the industry and then to the company.'),
  fact('The bottom-up approach may pick a firm in an industry that is not growing.', 'The bottom-up approach first chooses the industry with the highest growth.', 'It starts from the strengths of single firms, wherever they are found.'),
  fact('Fundamental analysis brings a gain only if the market price moves towards the estimate in time.', 'Fundamental analysis brings a gain as soon as the estimate lies above the market price.', 'The estimate may be wrong, and even a right one helps only when the price follows.'),
  fact('Book value a share can lie far below what a share is worth.', 'Book value a share is the least that a share can be worth.', 'Skills, brands and customers are often missing from the balance sheet. Assets may also be worth less than their book value.'),
  fact('Fundamental analysis uses facts from outside the company as well as its accounts.', 'Fundamental analysis uses only the accounts of the company.', 'Growth, rates, rivals and rules decide what the accounts of coming years will show.'),
  fact('The price of a share can stay far from an analyst’s estimate for years.', 'The price of a share returns to an analyst’s estimate within a year.', 'No rule sets a date, and the estimate itself may be wrong.'),
  fact('Two holders with different required returns can put different values on the same share.', 'Two holders with the same earnings forecast must put the same value on a share.', 'The value of coming earnings falls as the required return rises.'),
  fact('A growth share can fall sharply though its earnings rise.', 'A growth share cannot fall while its earnings rise.', 'If earnings rise less than the price took for granted, the multiple shrinks.'),
  fact('The same news can already be in the price when an analyst acts on it.', 'News that is good for profits always lifts the price on the day an analyst reads it.', 'Prices move on what differs from the expectation, and many others read the same news.'),
  fact('A low multiple of earnings can be a sign of doubt about these earnings.', 'A low multiple of earnings proves that a share is cheap.', 'The market may expect earnings to fall, or may see a high risk.'),
];

// ---------------------------------------------------------------- c2

type Way = 'profitUp' | 'profitDown' | 'rateUp' | 'rateDown';
const WAYS: Record<Way, Category> = {
  profitUp: { label: 'It rises, through higher expected profit', means: 'This fits news that lifts the sales or cuts the cost of this company.', chosen: 'Looked for more profit.' },
  profitDown: { label: 'It falls, through lower expected profit', means: 'This fits news that cuts the sales or lifts the cost of this company.', chosen: 'Looked for less profit.' },
  rateUp: { label: 'It falls, through a higher required return', means: 'This fits news after which holders ask for a higher return on the same profits.', chosen: 'Looked for a higher required return.' },
  rateDown: { label: 'It rises, through a lower required return', means: 'This fits news after which holders are content with a lower return on the same profits.', chosen: 'Looked for a lower required return.' },
};
const NEWS: Item<Way>[] = [
  item('The yield of long government bonds rises by one point. The company has no debt, and its sales and costs do not depend on interest rates.', 'rateUp', 'profitDown', 'Profits are the same, but a safe bond now pays more. So holders ask for more on shares too.'),
  item('After a crisis abroad, investors ask for a larger premium for risk on all shares. The company sells only at home, and its orders are unchanged.', 'rateUp', 'profitDown', 'Nothing has changed in the business. The same profits are discounted at a higher rate.'),
  item('A fall in inflation brings long bond yields down. The company’s prices and costs are fixed by contract for years and stay as they are.', 'rateDown', 'profitUp', 'The profits do not change. What changes is the return that holders can get elsewhere.'),
  item('A country settles a long dispute with its neighbour, and investors ask for a smaller premium for risk. The company’s forecast of profit does not change.', 'rateDown', 'profitUp', 'The forecast is the same, and the risk seen in it is smaller.'),
  item('The rupee loses value against the dollar. The company sells software to clients abroad in dollars and pays its staff in rupees.', 'profitUp', 'profitDown', 'Each dollar brings more rupees, while costs stay the same.'),
  item('The rupee loses value against the dollar. The company imports all its crude edible oil and cannot raise its prices at home.', 'profitDown', 'profitUp', 'The same oil costs more rupees, and the customer does not pay for it.'),
  item('The price of crude oil halves. The company makes paint from products of crude oil, and its rivals keep their prices.', 'profitUp', 'rateDown', 'A main cost falls while selling prices hold.'),
  item('The monsoon fails. The company sells tractors to small farmers, most of whom have no irrigation.', 'profitDown', 'rateUp', 'Income in the villages falls, and with it the sales of tractors.'),
  item('The budget doubles the sum for water supply to villages. The company makes the pipes that such works need.', 'profitUp', 'rateDown', 'Public spending turns into orders for this company.'),
  item('The government allows import of toys free of duty. The company makes toys at a higher cost than makers abroad.', 'profitDown', 'rateUp', 'Cheaper goods come in, so prices or volumes of the company fall.'),
  item('A new law lowers the tax on company profits for all firms. The company’s sales and costs do not change.', 'profitUp', 'rateDown', 'More of the same profit is left for the holders.'),
  item('Minimum wages rise in the state in which the company sews shirts. Its large buyers have fixed the price for two years.', 'profitDown', 'rateUp', 'Labour cost rises, and the price cannot follow.'),
  item('A rating agency lowers its view of the whole country, and yields of all bonds go up. The company is free of debt, and demand for its salt stays the same.', 'rateUp', 'profitDown', 'Sales and cost of salt are unchanged. Holders of all papers of this country now ask for more.'),
  item('Long government bonds yield 6.2% after 7.4% a year ago. The company collects a fixed toll on a bridge, whatever the state of the economy, and has no debt.', 'rateDown', 'profitUp', 'The toll does not change. A fixed flow is worth more when the return on safe bonds falls.'),
];

const ECONOMY: Fact[] = [
  fact('Gross domestic product counts final goods and services, and not each sale on the way.', 'Gross domestic product counts every sale, from raw material to shop.', 'Otherwise steel would be counted again in each car.'),
  fact('Real growth is growth after price rises have been taken out.', 'Real growth is growth in money, with price rises included.', 'If output stays the same and prices rise by 5%, nothing has grown.'),
  fact('Share prices often turn before output does.', 'Share prices often turn long after output does.', 'Buyers pay for profits that they expect, and not for those of the past.'),
  fact('A higher expected inflation tends to raise long-term interest rates.', 'A higher expected inflation tends to lower long-term interest rates.', 'Lenders want to be paid for the loss in the value of money.'),
  fact('When market yields rise, the prices of bonds already issued fall.', 'When market yields rise, the prices of bonds already issued rise too.', 'Their fixed interest looks poor beside that of new bonds.'),
  fact('A large public deficit can push up interest rates, as the government borrows more.', 'A large public deficit pushes interest rates down, as the government spends more.', 'It competes with firms for the same savings.'),
  fact('In a forecast of the gross domestic product from its parts, imports are taken off.', 'In a forecast of the gross domestic product from its parts, imports are added.', 'They are a part of spending, but are produced abroad.'),
  fact('A weaker rupee helps firms that sell abroad and pay their costs at home.', 'A weaker rupee helps firms that buy abroad and sell at home.', 'A dollar brings more rupees to the seller and costs more rupees to the buyer.'),
  fact('Good growth of the economy does not help all firms to the same degree.', 'Good growth of the economy lifts the profit of all firms to the same degree.', 'Sellers of machines and cars gain more than sellers of salt.'),
  fact('The market reacts to figures that differ from what was expected.', 'The market reacts to good figures with a rise, whatever was expected.', 'If all have expected 7% growth, a figure of 6.5% can bring prices down.'),
  fact('Net inflows of foreign funds can lift the reserves of the central bank.', 'Net inflows of foreign funds always lower the reserves of the central bank.', 'If the central bank buys the foreign money, its reserves grow.'),
  fact('A young population raises demand for schools and homes in the years to come.', 'The ages of the population do not matter for forecasts of demand.', 'Each age buys other goods, and ages can be foreseen better than most figures.'),
];

// ---------------------------------------------------------------- c3

type Lead = 'leads' | 'moves' | 'lags' | 'none';
const LEADS: Record<Lead, Category> = {
  leads: { label: 'Leading indicator', means: 'It turns before the economy, as it is an order, a permit or an expectation.', chosen: 'Took it for a sign of what is to come.' },
  moves: { label: 'Coincident indicator', means: 'It turns with the economy, as it measures output, income or sales of the day.', chosen: 'Took it for a measure of the present.' },
  lags: { label: 'Lagging indicator', means: 'It turns after the economy, as firms and banks react late.', chosen: 'Took it for a late sign.' },
  none: { label: 'No indicator of the business cycle', means: 'It moves slowly over decades, or by the calendar, whatever the state of the economy.', chosen: 'Took it for a figure that has nothing to do with the cycle.' },
};
const INDICATORS: Item<Lead>[] = [
  item('New orders that makers of machines have received', 'leads', 'moves', 'An order comes first. Output, wages and sales follow in later months.'),
  item('Permits given to build new houses', 'leads', 'moves', 'Building starts after the permit and gives work to many trades.'),
  item('The price index of shares', 'leads', 'moves', 'Buyers pay for expected profits, so share prices tend to turn some months ahead.'),
  item('What households say about their plans to buy in the coming year', 'leads', 'moves', 'Plans come before purchases.'),
  item('The gap between long-term and short-term interest rates', 'leads', 'lags', 'Long rates hold what lenders expect of the years to come. A gap below nil has often come before a downturn.'),
  item('The average weekly hours of factory workers', 'leads', 'lags', 'Firms first change overtime, and only later the number of workers.'),
  item('The index of industrial production', 'moves', 'leads', 'It measures the output of the month itself.'),
  item('Sales of factories and wholesalers in the month', 'moves', 'leads', 'Sales are a part of the activity of the day.'),
  item('Personal incomes, without payments from the state', 'moves', 'lags', 'Incomes are earned while goods are produced.'),
  item('The number of people on the pay lists of firms', 'moves', 'leads', 'It moves closely with output.'),
  item('How long people without work have been looking for a job, on average', 'lags', 'moves', 'It goes on rising for some time after output has turned up.'),
  item('Stocks of firms as a share of their sales', 'lags', 'leads', 'Goods pile up only after sales have fallen, and are cut down late.'),
  item('The average rate that banks ask on loans to firms', 'lags', 'leads', 'Banks change their rates after the central bank and the market have moved.'),
  item('Labour cost for each unit of output', 'lags', 'moves', 'Wages are raised late in a boom, and output for each worker falls first.'),
  item('The share of old people in the population', 'none', 'lags', 'It changes over decades and says nothing on where the cycle stands.'),
  item('The number of public holidays in the year', 'none', 'moves', 'It is set by the calendar and by the state.'),
  item('The area of the country’s forests', 'none', 'lags', 'It changes slowly and for other reasons than the state of trade.'),
];

// ---------------------------------------------------------------- c4

type Stage = 'pioneer' | 'fast' | 'mature' | 'stable' | 'decline';
const STAGE: Record<Stage, Category> = {
  pioneer: { label: 'Pioneering stage', means: 'Sales are still small, development costs are high, and profit is small or below nil.' },
  fast: { label: 'Rapid growth', means: 'Demand runs ahead of capacity, sales grow faster each year, and margins are high.' },
  mature: { label: 'Mature growth', means: 'Growth is still above that of the economy but no longer speeds up, and rivals begin to press margins.' },
  stable: { label: 'Stable maturity', means: 'Sales grow about as fast as the economy, goods are alike, and cost decides who earns well.' },
  decline: { label: 'Decline', means: 'Sales shrink, or lag far behind the economy, as a substitute or a change of taste takes customers away.' },
};
const TRADES: Item<Stage>[] = [
  item('Three small firms test boats that run on hydrogen. A few have been sold to a harbour. All three still lose money on research.', 'pioneer', 'fast', 'There is hardly a market yet, and research eats the money.'),
  item('A dozen new firms offer meat grown in a laboratory. The product is not yet on sale in most states, and each firm lives on money from its owners.', 'pioneer', 'fast', 'Costs come before sales at this stage. Nobody knows who will survive.'),
  item('Machines that pick fruit are on trial in some orchards. Buyers wait to see whether they work. No maker has earned a profit.', 'pioneer', 'fast', 'Trials without real demand mark the first stage.'),
  item('Makers of home batteries cannot meet the demand. Sales grew by 45%, 60% and 80% in three years, and margins are the best in the country’s industry.', 'fast', 'mature', 'Growth itself is speeding up, and high margins show that there is little rivalry.'),
  item('Orders for charging points are booked nine months ahead. The few makers build new halls as fast as they can and set their prices freely.', 'fast', 'mature', 'Demand outruns capacity, and there is hardly any pressure on prices.'),
  item('Growth of an online clinic trade has risen every year and stands at 70%. The first firms earn high margins, and new ones are only preparing to enter.', 'fast', 'pioneer', 'The market is proved, growth speeds up, and rivals are few.'),
  item('Sales of air coolers grow by 14%, after 22% and 18%. The economy grows by 7%. New rivals have come, and margins have slipped from 19% to 15%.', 'mature', 'fast', 'Growth is above that of the economy, but it is slowing, and rivals press prices.'),
  item('Most city homes now have a water filter. The trade still grows at twice the rate of the economy, but more slowly each year, and price cuts have begun.', 'mature', 'stable', 'Growth is above normal and falling. The easy customers have been won.'),
  item('Growth of courier firms has come down from 30% to 16%, with the economy at 7%. Many firms have entered, and the margin is nearing that of other trades.', 'mature', 'stable', 'Growth is still well above that of the economy, but it no longer speeds up.'),
  item('Sales of toothpaste grow about as fast as the economy. The brands are much alike, and the firm with the lowest cost earns most.', 'stable', 'mature', 'Normal growth and goods that are alike mark the longest stage of all.'),
  item('Cement demand has grown with the economy for twenty years. Buyers choose by price, and returns are close to those of other trades.', 'stable', 'mature', 'Growth is normal, and profit depends on control of cost.'),
  item('Biscuit makers fight for each other’s customers. The market grows by 6% to 7%, like the economy, and nearly all homes buy biscuits.', 'stable', 'decline', 'The market is full, but it does not shrink.'),
  item('Fewer letters are posted each year, as people write on the phone. Printers of envelopes sell less each year, and some have closed.', 'decline', 'stable', 'A substitute has taken the demand away.'),
  item('Sales of film for cameras fell by 9%, 14% and 20% in three years. The makers look for other uses for their plants.', 'decline', 'stable', 'Sales shrink, and capital leaves the trade.'),
  item('A trade in wired telephones for homes loses customers each year while the economy grows. The firms that remain earn low returns.', 'decline', 'stable', 'Sales fall while the economy grows.'),
];

const CYCLE: Fact[] = [
  fact('The margin of an industry often peaks before its sales do.', 'The margin of an industry often peaks after its sales have stopped growing.', 'High margins draw rivals while sales are still rising fast.'),
  fact('In stable maturity, control of cost decides which firms earn well.', 'In stable maturity, the first firm to invent the product keeps the highest margin.', 'The goods are alike, so price and cost decide.'),
  fact('A company can grow fast in an industry that is mature.', 'A company cannot grow faster than an industry that is mature.', 'It can take customers from others or enter new markets.'),
  fact('Payout tends to be high in a stable industry, as there are few new projects.', 'Payout tends to be highest in rapid growth, as profits are high then.', 'In rapid growth, profits are needed for new capacity.'),
  fact('A high multiple of earnings is usual while fast growth is expected.', 'A high multiple of earnings is usual once growth has ended.', 'Buyers pay for profits that are still to come.'),
  fact('Many firms of the pioneering stage do not live to see the profits of the next one.', 'Most firms of the pioneering stage become leaders of the next one.', 'Several ideas compete, funds run out, and only some products win.'),
  fact('The stages have no fixed length, so the forecast of their length is the hard part.', 'The stages have a fixed length, so the date of each change is known.', 'Some trades stay stable for a century, and others are replaced in ten years.'),
  fact('An industry can start a new spell of growth through a new use of its product.', 'An industry that has become mature never grows fast again.', 'New uses, new regions or new rules can bring growth back.'),
  fact('Growth above that of the economy that slows down each year points to mature growth.', 'Growth above that of the economy that slows down each year points to decline.', 'In decline, sales shrink or fall behind the economy.'),
  fact('Good profits in rapid growth draw new firms, which later press prices.', 'Good profits in rapid growth keep new firms away.', 'Capital goes where returns are high, unless something bars the way.'),
  fact('If today’s growth of a young industry is carried on for twenty years, the forecast will be far too high.', 'If today’s growth of a young industry is carried on for twenty years, the forecast will be about right.', 'No industry can grow faster than the economy for ever.'),
  fact('A declining industry can still hold a company that is fairly priced.', 'A declining industry can hold only companies that are priced too high.', 'If the price is low enough, even shrinking earnings can justify it.'),
];

// ---------------------------------------------------------------- c5

type Kind = 'cyclical' | 'defensive' | 'growth' | 'seasonal';
const KINDS: Record<Kind, Category> = {
  cyclical: { label: 'Cyclical', means: 'Sales swing with the economy, and more strongly than it does.' },
  defensive: { label: 'Defensive', means: 'People go on buying in a downturn, so sales hardly move with the economy.' },
  growth: { label: 'Growth', means: 'Sales rise fast in good and bad years, since a new product or use spreads.' },
  seasonal: { label: 'Seasonal', means: 'Sales swing between the months of a year, in the same way each year.' },
};
const MOVES: Item<Kind>[] = [
  item('Makers of trucks sold 40% less in the last downturn and 60% more in the upswing after it.', 'cyclical', 'growth', 'Firms put off the purchase of trucks when trade is slack and catch up later.'),
  item('Home builders lose half of their orders when incomes stall and interest is high, and get them back in good years.', 'cyclical', 'seasonal', 'A home is a large purchase that can wait. The swings follow the economy over years.'),
  item('Steel makers earned record profits in the boom and lost money two years later, with the same plants.', 'cyclical', 'growth', 'Demand from building and machines swings, and fixed cost is high.'),
  item('Hotels for business travellers were full three years ago and half empty in the slump.', 'cyclical', 'seasonal', 'Firms cut travel first when trade is bad.'),
  item('Makers of medicines for diabetes sold as much in the slump as in the boom before it.', 'defensive', 'growth', 'Patients cannot put the purchase off.'),
  item('Sales of salt and cooking gas did not change when the economy shrank by 3%.', 'defensive', 'seasonal', 'These are daily needs with a small place in the budget of a home.'),
  item('Power companies with fixed charges earned about the same in the last two booms and in the slump between them.', 'defensive', 'cyclical', 'Homes and shops need electricity in bad years too.'),
  item('Makers of soap grew by 6%, 5% and 6% in three years in which the economy grew by 8%, 1% and 7%.', 'defensive', 'growth', 'Sales hardly noticed the weak year.'),
  item('Sellers of tools against computer crime grew by 30% to 35% a year, also in the year in which the economy stood still.', 'growth', 'defensive', 'The rise comes from a need that is new, and not from the state of trade.'),
  item('Payments by phone trebled in three years. One of them was a year of recession.', 'growth', 'cyclical', 'A new habit spreads whatever the economy does.'),
  item('Makers of insulin pens grew by 25% a year through boom and slump, as patients changed over from syringes.', 'growth', 'defensive', 'A defensive trade holds its sales. This one multiplies them, as a new product spreads.'),
  item('Makers of umbrellas sell four-fifths of the year’s output between May and August, every year.', 'seasonal', 'cyclical', 'The swing follows the calendar and not the economy.'),
  item('Sellers of gift boxes earn nearly all their profit in the weeks before the great festivals.', 'seasonal', 'cyclical', 'It happens every year in the same weeks.'),
  item('Makers of room coolers run three shifts in spring and one in autumn, in good years and bad.', 'seasonal', 'cyclical', 'The pattern repeats within each year.'),
];

type Force = 'entry' | 'rivals' | 'substitute' | 'buyers' | 'suppliers';
const FORCES: Record<Force, Category> = {
  entry: { label: 'New firms that may enter', means: 'It is at work if good profits draw in firms that were not in the trade before.', chosen: 'Looked at new entrants.' },
  rivals: { label: 'Rivalry among the firms in the trade', means: 'It is at work if firms that are already there cut prices or spend more to take customers from each other.', chosen: 'Looked at the rivals already there.' },
  substitute: { label: 'Products from other trades that serve the same need', means: 'It is at work if customers can meet the same need in another way.', chosen: 'Looked at substitutes.' },
  buyers: { label: 'The bargaining power of buyers', means: 'It is at work if a few large customers can press prices or terms.', chosen: 'Looked at the customers.' },
  suppliers: { label: 'The bargaining power of suppliers', means: 'It is at work if those who sell inputs or labour can raise their price.', chosen: 'Looked at the suppliers.' },
};
const PRESSURES: Item<Force>[] = [
  item('Four-fifths of the output of all makers of car seats goes to three car makers. Each year these ask for 3% off the price, and get it.', 'buyers', 'suppliers', 'A few customers take almost everything, so the makers can hardly refuse.'),
  item('Makers of school notebooks now sell mostly through two retail chains, which also ask for payment after 120 days.', 'buyers', 'rivals', 'Prices and terms are set by two large customers.'),
  item('All makers of a vaccine need a glass tube that a single firm in the world can make. It has raised its price by 40%.', 'suppliers', 'buyers', 'There is no other source, so the makers have to pay.'),
  item('Airlines depend on a small number of trained pilots. Their union has won a rise of 30% in the whole trade.', 'suppliers', 'rivals', 'Labour is an input as well, and here it is scarce and united.'),
  item('Five cement makers of equal size have kilns that must run day and night. In each weak season they undercut each other.', 'rivals', 'entry', 'Equal size, high fixed cost and goods that are alike lead to price wars among those already there.'),
  item('Two brands of soft drinks share the market and spend a fifth of their sales on advertising against each other.', 'rivals', 'substitute', 'The money is spent in a fight between firms of the same trade.'),
  item('Growth of the courier trade has stopped. Each firm can grow only by taking parcels from the others, and prices fall each quarter.', 'rivals', 'buyers', 'In a market that stands still, one firm’s gain is another firm’s loss.'),
  item('Opening a shop for bubble tea takes little money and no permit. For each shop that earns well, three new ones open in the same street.', 'entry', 'rivals', 'Nothing bars the way, so good margins do not last.'),
  item('The patent on a heart medicine ends in March. Eleven firms that never made it have asked for permission to do so.', 'entry', 'rivals', 'A barrier falls, and firms from outside the market come in.'),
  item('A licence was needed to run city buses. It is abolished, and taxi firms from other states now buy buses to start routes.', 'entry', 'substitute', 'A rule kept others out. Without it they come in.'),
  item('Makers of paper cups lose orders, as offices give each worker a steel mug.', 'substitute', 'rivals', 'Another product serves the same need.'),
  item('Fast trains now link two cities in three hours. Airlines on this route had to cut their fares by a third.', 'substitute', 'rivals', 'The need is to reach the other city. A train meets it as well.'),
  item('A maker of sugar sells to thousands of small shops, but sweet makers now use a cheap syrup made from maize.', 'substitute', 'buyers', 'The syrup does the work of sugar, though it comes from another trade.'),
];

// ---------------------------------------------------------------- c6

const FIGURES: Fact[] = [
  fact('A return on equity that rises through more borrowing brings more risk with it.', 'A return on equity that rises through more borrowing leaves the risk as it was.', 'Interest has to be paid in bad years too, so the profit for holders swings more.'),
  fact('Profit that grows while cash from operations falls needs an explanation.', 'Profit that grows while cash from operations falls is a sign of strength.', 'Sales may have been booked early, or customers may not be paying.'),
  fact('A gain from the sale of land should be taken out before profit is used in a forecast.', 'A gain from the sale of land should stay in the profit that is used in a forecast.', 'The land can be sold only once.'),
  fact('A company that depends on one customer carries a risk that its ratios do not show.', 'A company that depends on one customer shows this risk in its profit margin.', 'The margin may look fine until the day on which the customer leaves.'),
  fact('Growth above the sustainable rate needs new shares, more debt or a better return on equity.', 'Growth above the sustainable rate comes by itself if demand is strong.', 'More sales need more assets, and somebody has to pay for them.'),
  fact('Ratios of two firms can be compared only after differences in accounting have been cleared.', 'Ratios of two firms can be compared at once if both have been audited.', 'Both may follow the standards and still use other lives for machines or other values for stock.'),
  fact('Growth in earnings that comes from issuing shares does not show in earnings per share in full.', 'Growth in earnings that comes from issuing shares shows in earnings per share in full.', 'More shares divide the profit.'),
  fact('Statements in per cent of sales show which cost has eaten the margin.', 'Statements in per cent of sales show whether the company is larger than its rivals.', 'All figures are divided by sales, so size drops out.'),
  fact('Shares pledged by the main owners are a point to be examined.', 'Shares pledged by the main owners are of no interest to other holders.', 'If the price falls, the lender may sell the shares, and control may change.'),
  fact('A low payout can be right for a company with a high return on new money.', 'A low payout is a sign of a weak company.', 'Kept profit earns more inside the company than holders could earn elsewhere.'),
  fact('A share that is rarely traded can be hard to sell at the quoted price.', 'A share that is listed can be sold at the quoted price in any number.', 'A large order moves the price if there are few buyers.'),
  fact('The quality of managers shows in how past promises compare with results.', 'The quality of managers shows in the size of their plans for the future.', 'Plans cost nothing. Results can be checked.'),
  fact('If debt is used to pay for assets, the return on equity can rise while the return on assets falls.', 'If the return on assets falls, the return on equity must fall as well.', 'More assets for each rupee of equity can outweigh a lower return on each asset.'),
];

// ---------------------------------------------------------------- c7

type Fault = 'once' | 'peak' | 'mixed' | 'peers' | 'story';
const FAULTS: Record<Fault, Category> = {
  once: { label: 'It treats a gain of a single year as lasting', means: 'This fits a report whose earnings hold an item that will not come again.', chosen: 'Looked for a gain of a single year.' },
  peak: { label: 'It puts an ordinary multiple on the earnings of a boom', means: 'This fits a report on a trade that swings, at the top of its cycle.', chosen: 'Looked for earnings of a boom.' },
  mixed: { label: 'It mixes the earnings of one year with the multiple of another', means: 'This fits a report whose multiple was worked out on other earnings than those it is put on.', chosen: 'Looked for a mix of two years.' },
  peers: { label: 'It takes the multiple from firms that are not alike', means: 'This fits a report whose multiple comes from another trade, growth or risk.', chosen: 'Looked for an unsuitable yardstick.' },
  story: { label: 'It praises the company but does not look at the price', means: 'This fits a report without any value to set beside the price.', chosen: 'Looked for a missing value.' },
};
const REPORTS: Item<Fault>[] = [
  item('“Earnings were ₹ 48 a share, of which ₹ 19 came from selling the old head office. At 15 times earnings, the share is worth ₹ 720.”', 'once', 'mixed', 'The head office can be sold only once. A multiple belongs to earnings that go on.'),
  item('“A court awarded the company ₹ 90 crore. Earnings doubled to ₹ 30 a share. At the usual 18 times, we arrive at ₹ 540.”', 'once', 'peak', 'The award will not be repeated.'),
  item('“Thanks to a tax refund for six earlier years, profit reached ₹ 26 a share. We value it at 20 times earnings.”', 'once', 'mixed', 'The refund belongs to past years and will not come again.'),
  item('“Steel prices are the highest in ten years, and earnings reached ₹ 80 a share after an average of ₹ 25. At the usual multiple of 12, the share is worth ₹ 960.”', 'peak', 'once', 'In a trade that swings, the multiple belongs to earnings of an average year.'),
  item('“Ship owners have never earned as much as in this shortage of ships. We put the average multiple of the last ten years on this year’s record earnings.”', 'peak', 'mixed', 'New ships will come, and rates will fall. The record is no measure for the years after it.'),
  item('“Fertiliser firms sell all they make at double the normal price. We take this year’s earnings and the multiple that the market pays in ordinary years.”', 'peak', 'peers', 'The multiple is right for ordinary earnings, and these are not.'),
  item('“The share trades at 24 times last year’s earnings of ₹ 20. Next year we expect ₹ 25, so it is worth 24 × 25 = ₹ 600.”', 'mixed', 'peers', '24 is a multiple of last year’s earnings. On next year’s earnings, the same price is only 19.2 times.'),
  item('“Rivals sell at 15 times the earnings expected for next year. We put this multiple on the company’s earnings of last year.”', 'mixed', 'peers', 'Multiple and earnings must belong to the same year.'),
  item('“The trade is valued at 30 times the earnings of the year just ended. On our forecast for the year after next, this gives ₹ 1,350 today.”', 'mixed', 'peak', 'A multiple of past earnings does not fit a forecast that is two years away.'),
  item('“Software firms are valued at 32 times earnings. Our company bakes bread. At 32 times earnings, it is worth ₹ 416.”', 'peers', 'mixed', 'Bread grows slowly and swings little. It needs a multiple of like firms.'),
  item('“The leader of the trade has no debt, grows by 25% and sells at 40 times earnings. Our firm has heavy debt and grows by 6%. At 40 times, it is worth ₹ 880.”', 'peers', 'peak', 'Growth and risk differ too much to share a multiple.'),
  item('“A firm in another country, with interest rates near nil, sells at 28 times earnings. So we take 28 for our company at home, where bonds yield 7%.”', 'peers', 'mixed', 'With higher rates, buyers ask for more and pay a lower multiple.'),
  item('“The firm leads its market, its managers are honest, and customers love it. This is the best company in the country, so its share is cheap.”', 'story', 'peers', 'Whether a share is cheap depends on the price as well. No value is given.'),
  item('“Everybody will need this product in ten years. The company has the best design. The share is cheap at any price.”', 'story', 'peak', 'No share is cheap at any price. The report offers no estimate to set beside it.'),
  item('“Sales grew by 30% in each of five years, and debt is nil. We hold the share to be cheap and need no further figures.”', 'story', 'once', 'Good growth may already be paid for in the price. An estimate of value is missing.'),
];

const ADVICE: Scene[] = [
  { stem: 'Sales of a chemical firm rose by 25%. Debtors rose by 70%, and cash from operations fell below nil. Profit is at a record. What should an analyst look into first?', correct: 'Whether sales were booked before customers could be expected to pay', wrong: [err('Whether the firm can add capacity fast enough for its growth', 'Took the sales at their word.', 'The sales are not yet turned into cash, so their quality comes first.', true), err('Whether the record profit allows a larger dividend', 'Looked at profit alone.', 'There is no cash behind it at present.'), err('Whether the tax on the record profit has been paid in time', 'Picked a side issue.', 'It does not explain why debtors run ahead of sales.')], why: 'Debtors that grow almost three times as fast as sales point to easy terms, to doubtful buyers or to sales that were booked too early.' },
  { stem: 'A firm’s return on equity stayed at 18% for three years. Its margin fell from 9% to 6%, and its turnover of assets did not change. What must have happened?', correct: 'Assets for each rupee of equity have risen, so it leans more on debt', wrong: [err('Costs have been brought down, so the return could be held', 'Read the margin the wrong way.', 'A lower margin means that costs take more of each rupee of sales.', true), err('The firm has issued new shares to hold the return', 'Turned the third driver round.', 'New shares raise equity and press the return down.'), err('Nothing of weight, as the return on equity is the same', 'Looked at the result and not at its drivers.', 'The return on assets has fallen by a third.')], why: 'Return on equity = margin × turnover × assets for each rupee of equity. If the first falls by a third, the third driver must have risen by half.' },
  { stem: 'Firm X spreads the cost of its machines over 10 years, firm Y over 20 years. Both make the same goods with like machines. Y shows the higher margin. What should be done before they are compared?', correct: 'Work out both profits with the same life for the machines', wrong: [err('Nothing, as both follow their own policy each year', 'Took steady use for a fair comparison.', 'A steady policy helps in comparing a firm with itself, and not with another.', true), err('Leave out depreciation of both firms for good', 'Threw the cost away.', 'Machines do wear out. The charge has to be made alike, and not dropped.'), err('Take the higher margin of Y as proof of better work', 'Took an accounting choice for skill.', 'A longer life halves the yearly charge, without any better work.')], why: 'Like machines wear out in like time. The gap in margin may come from the accounts alone.' },
  { stem: 'A firm plans to grow by 30% a year. It keeps half of its profit, earns 20% on equity, and its owners want neither new shares nor more debt for each rupee of equity. What does an analyst conclude?', correct: 'The plan does not hold: kept profit pays for growth of 10% a year', wrong: [err('The plan holds, as the return on equity is as high as 20%', 'Left out the payout.', 'Half of the 20% leaves the company as dividend.', true), err('The plan holds, as the firm pays out only half of its profit', 'Did not multiply.', 'Half of 20% is 10%, and this is far below 30%.'), err('The plan does not hold: kept profit pays for growth of 20% a year', 'Took the return on equity for the growth.', 'That would need a payout of nil.')], why: 'Growth from own means = 50% × 20% = 10% a year.' },
  { stem: 'The main owner of a listed firm has pledged 80% of the family’s shares for a private loan. The accounts of the firm are sound. Why does this matter to other holders?', correct: 'If the price falls, the lender may sell, and price and control may shift', wrong: [err('It does not matter, as the loan is not in the accounts of the firm', 'Looked at the accounts alone.', 'The danger lies in who will own the shares tomorrow.', true), err('The firm has to repay the loan if the owner cannot', 'Mixed up owner and firm.', 'The loan is private. The firm owes nothing on it.'), err('The pledged shares do not get a dividend any more', 'Made up a rule.', 'A pledge does not end the right to a dividend.')], why: 'A lender who fears for the loan sells the pledged shares, often when the price is already falling.' },
  { stem: 'A drug maker earns 60% of its profit from one medicine whose patent ends in two years. The analyst extends the growth of the last five years. What is wrong?', correct: 'The past does not contain the end of the patent, which will cut profit', wrong: [err('Nothing, as five years are a good base for a trend', 'Trusted the trend.', 'A trend holds only while its causes hold. One of them ends in two years.', true), err('Five years are too short, and ten years should be used', 'Asked for more of the same data.', 'Ten years do not show the end of the patent either.'), err('The analyst should use sales in place of profit', 'Changed the figure and kept the fault.', 'Sales of this medicine will fall as well.')], why: 'Known events of the future have to be put into a forecast by hand.' },
  { stem: 'Two firms have the same sales and the same margin. In firm M, fixed cost is 60% of all cost, in firm N 20%. A slump is expected. What follows for the forecast?', correct: 'Profit of M will fall more than that of N for the same loss of sales', wrong: [err('Profit of both will fall alike, as margin and sales are the same', 'Looked at today’s margin alone.', 'What counts is which part of the cost goes down with sales.', true), err('Profit of N will fall more, as its variable cost is higher', 'Read the cost structure the wrong way.', 'Variable cost falls with sales and softens the blow.'), err('Profit of M will hold, as its fixed cost cannot rise', 'Took fixed cost for a shelter.', 'It cannot fall either, and that is the problem.')], why: 'M has the higher contribution. Each lost sale takes more profit away.' },
  { stem: 'The profit of a food firm rose by 12%. In the same year it issued shares, and the number of shares rose by 20%. What does this mean for a holder?', correct: 'Earnings per share have fallen, though profit has risen', wrong: [err('Earnings per share have risen by 12%, like the profit', 'Forgot the new shares.', 'The profit is now shared by 20% more shares.', true), err('Earnings per share have risen by 32%', 'Added the two rates.', 'More shares make the part of each one smaller.'), err('Earnings per share have not changed, as new money came in', 'Set the money against the shares.', '1.12 ÷ 1.20 is 0.93, a fall of about 7%.')], why: '1.12 ÷ 1.20 = 0.933. Each share earns about 7% less.' },
  { stem: 'A firm with a payout of 80% and a return on new projects of 22% asks its holders each year for money by new shares. Holders want 13%. What will an analyst ask?', correct: 'Why the firm pays out so much and then collects money again', wrong: [err('Why the firm does not raise its payout to 100%', 'Took a dividend for the aim.', 'Projects at 22% beat the 13% that holders want, so money is better kept.', true), err('Why the firm invests at all with a payout of 80%', 'Set payout against investing.', 'The projects are good. The question is how they are paid for.'), err('Why holders want 13% if projects earn 22%', 'Mixed up two rates.', 'What holders want follows from risk, and not from the firm’s projects.')], why: 'Issues cost money and time. Keeping more profit would be the cheaper way.' },
  { stem: 'A firm’s auditor resigned in mid-year and gave no clear reason. Profit is up by 15%, and the share trades at a low multiple. How should an analyst read the low multiple?', correct: 'As a sign that the market may doubt the reported earnings', wrong: [err('As proof that the market has overlooked a cheap share', 'Took a low multiple for a gift.', 'The market has seen the resignation too.', true), err('As a sign that the firm pays no dividend', 'Drew a link that is not there.', 'Nothing is said on the dividend.'), err('As proof that the reported profit is false', 'Took a warning for proof.', 'A resignation is a reason to ask, and not a proof.')], why: 'A multiple is low if buyers expect lower earnings or see a high risk. Here there is a reason for doubt.' },
  { stem: 'A cable firm’s sales in money rose by 18%. Copper, its main input, cost 22% more, and the firm passes this on. The sold length of cable fell by 1%. What does an analyst note?', correct: 'The rise comes from prices, and the volume has not grown', wrong: [err('The market of the firm grows by 18% a year', 'Took money for volume.', 'The sold length has fallen by 1%.', true), err('The firm has gained customers in spite of higher prices', 'Guessed a gain.', 'It sold a little less than before.'), err('The firm loses money on every metre that it sells', 'Went too far.', 'Higher cost is passed on. Nothing shows a loss.')], why: 'Sales in money = price × volume. When copper gets cheaper, the sales will shrink again.' },
  { stem: 'A bus maker’s order book fell by 30%, while its sales and profit of the year are at a peak. What should the forecast for next year build on?', correct: 'The order book, as it shows what will be made next year', wrong: [err('The profit of the year, as it is the latest audited figure', 'Preferred the past, as it is certain.', 'It was earned on orders of the year before.', true), err('The average of sales in the last five years', 'Smoothed the fall away.', 'The fall in orders is news that the average does not know.'), err('The growth of sales in this year, as it is the trend', 'Extended the trend.', 'Orders have already turned.')], why: 'Orders come before sales, so the order book is a leading sign within the company.' },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V17.which-step-is-this', conceptId: 'c1', difficulty: 'easy', cats: STEPS, items: TASKS, ask: 'To which part of security analysis does this work belong?', hints: ['Whom does the question concern: all trades, one trade, one firm, or only the prices on the exchange?'] }),
  matchTemplate({ id: 'V17.match-the-term', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Begin with the term that you know best.'] }),
  tfTemplate({ id: 'V17.tf-estimate-and-price', conceptId: 'c1', difficulty: 'medium', facts: APPROACH, hints: ['What is a fact here, and what is an opinion?'] }),
  factTemplate({ id: 'V17.true-of-the-approach', conceptId: 'c1', difficulty: 'complex', about: 'fundamental analysis', facts: APPROACH, hints: ['What is a fact here, and what is an opinion?'] }),
  factTemplate({ id: 'V17.true-of-the-economy', conceptId: 'c2', difficulty: 'medium', about: 'the economy and share prices', facts: ECONOMY, hints: ['Think each statement through with a small example.'] }),
  classifyTemplate({ id: 'V17.what-news-does-to-value', conceptId: 'c2', difficulty: 'complex', cats: WAYS, items: NEWS, ask: 'What does this do to the estimated value of the company’s share, and by which way first of all?', hints: ['Do the profits of this company change, or what holders ask for the same profits?'] }),
  classifyTemplate({ id: 'V17.leading-or-lagging', conceptId: 'c3', difficulty: 'easy', cats: LEADS, items: INDICATORS.map((i) => ({ ...i, text: `An analyst follows this figure: ${i.text.charAt(0).toLowerCase()}${i.text.slice(1)}.` })), ask: 'What kind of indicator is it?', hints: ['Does it show a plan, the activity of the day, or a late reaction?'] }),
  classifyTemplate({ id: 'V17.stage-of-an-industry', conceptId: 'c4', difficulty: 'easy', cats: STAGE, items: TRADES, ask: 'At which stage of its life is this industry?', hints: ['Compare its growth with last year’s growth and with that of the economy.'] }),
  factTemplate({ id: 'V17.true-of-the-life-cycle', conceptId: 'c4', difficulty: 'medium', about: 'the life cycle of an industry', facts: CYCLE, hints: ['Think of rivals, capacity and the need for funds at each stage.'] }),
  classifyTemplate({ id: 'V17.how-the-industry-moves', conceptId: 'c5', difficulty: 'medium', cats: KINDS, items: MOVES, ask: 'Which kind of industry is this?', hints: ['Do sales follow the economy, the calendar, or neither?'] }),
  classifyTemplate({ id: 'V17.force-behind-the-margin', conceptId: 'c5', difficulty: 'complex', cats: FORCES, items: PRESSURES, ask: 'Which force presses the profits of this industry?', hints: ['Who takes the money: customers, suppliers, old rivals, newcomers, or another product?'] }),
  sceneTemplate({ id: 'V17.what-the-accounts-tell', conceptId: 'c6', difficulty: 'medium', scenes: ADVICE, hints: ['Which figure does not fit the others?'] }),
  statementsTemplate({ id: 'V17.three-statements-on-a-company', conceptId: 'c6', difficulty: 'complex', about: 'the analysis of a company', facts: FIGURES, hints: ['Ask of each figure where it comes from and whether it will last.'] }),
  classifyTemplate({ id: 'V17.fault-in-the-report', conceptId: 'c7', difficulty: 'complex', cats: FAULTS, items: REPORTS.map((r) => ({ ...r, text: `A report on a share says:\n\n${r.text}` })), ask: 'What is the main fault of this report?', hints: ['Look at the earnings, at the multiple, and at whether both fit together.'] }),
].map((t) => twoMarks(t as Template));
