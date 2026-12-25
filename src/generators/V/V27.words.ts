/** V27 word templates: how an ETF is made (c1), its price (c2), how closely it follows (c3), REITs (c4), InvITs (c5), cash handed on (c6), choosing between them (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { NOW, dated, scene, twoMarks } from './V27.shared';

const matchTerms = matchTemplate({
  id: 'V27.match-term-and-meaning',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Creation unit', 'The large lot in which dealers get new ETF units from the fund'],
    ['Market maker', 'A dealer who stands ready to buy and to sell the units all day'],
    ['Basket', 'The securities of an index in its weights, handed over for new units'],
    ['Indicative NAV', 'An estimate of the worth of an ETF unit during the trading day'],
    ['Premium', 'The amount by which the price of a unit is above its NAV'],
    ['Tracking difference', 'The gap between the return of a fund and that of its index'],
    ['Tracking error', 'How much the daily gaps between a fund and its index vary'],
    ['Special purpose vehicle', 'A company that holds a building or a road for a trust'],
    ['Net distributable cash flow', 'The cash of a period that can be handed on to the owners'],
    ['Project manager', 'The firm that builds or runs the roads and lines of an InvIT'],
    ['Leverage', 'Paying for assets partly with borrowed money'],
    ['Valuer', 'The independent expert who puts a value on the buildings or projects'],
  ],
  hints: ['Begin with the pair that you are sure of.'],
});

type Vehicle = 'etf' | 'index' | 'reit' | 'invit' | 'small' | 'share';
const vehicle = classifyTemplate<Vehicle>({
  id: 'V27.which-vehicle-is-described',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    etf: { label: 'Exchange traded fund (ETF)', means: 'A mutual fund scheme that follows an index or a metal and trades on the exchange all day.' },
    index: { label: 'Index fund', means: 'A mutual fund scheme that copies an index and deals with each investor at the NAV of the day.' },
    reit: { label: 'REIT', means: 'A listed trust that owns large let buildings and hands on most of its cash.' },
    invit: { label: 'InvIT', means: 'A listed trust that owns roads, power lines and other infrastructure.' },
    small: { label: 'Small and medium REIT', means: 'It holds buildings of ₹ 50 crore to less than ₹ 500 crore in separate schemes, with units of ₹ 10 lakh.' },
    share: { label: 'Share of a building company', means: 'It gives a part in a firm that builds and sells. The firm need not distribute its cash.' },
  },
  ask: 'What is described here? Choose the most exact name.',
  hints: ['What lies in the pool, and how does an investor get in and out?'],
  conventions: [NOW],
  items: [
    item('An investor buys twelve units on the exchange at 11:20 am. The units follow the fifty largest companies.', 'etf', 'index', 'It follows an index and is bought from other investors during the day.'),
    item('Its units stand for gold of high purity. Their price moves with that of gold from minute to minute.', 'etf', 'index', 'A metal can be followed as well as an index, and the units trade like shares.'),
    item('New units come into being in large lots, against a basket of shares that a dealer hands over.', 'etf', 'reit', 'Making units in kind is the mark of this fund.'),
    item('It holds the shares of an index in their weights. An investor sends ₹ 500 to the fund and gets units at the closing NAV.', 'index', 'etf', 'The investor deals with the fund itself and needs no account for shares.'),
    item('A monthly plan of ₹ 1,000 buys units of it directly from the fund. No manager selects shares.', 'index', 'etf', 'It copies an index and takes small sums at the NAV.'),
    item('It owns eleven office parks worth ₹ 14,000 crore and passes the rents on, after costs and interest.', 'reit', 'small', 'Large let buildings, held in trust, with most of the cash handed on.'),
    item('For the price of a single unit on the exchange, an investor gets a small part of the rent of several shopping centres.', 'reit', 'share', 'The trading lot of a listed trust of this kind is one unit.'),
    item('Its income is rent from hotels and offices. Four-fifths of its assets must be finished and earning.', 'reit', 'invit', 'The assets are real estate.'),
    item('It owns nine toll roads. Each right to collect tolls ends in a certain year.', 'invit', 'reit', 'Roads are infrastructure. Many of its rights end one day.'),
    item('Its income comes from companies that send electricity through its lines and pay a fixed fee for this.', 'invit', 'share', 'Power lines are infrastructure, held here in a trust.'),
    item('It holds pipelines and may borrow up to 70% of their value under strict conditions.', 'invit', 'reit', 'A trust for buildings may borrow only up to 49%.'),
    item('It has a scheme of its own for one office building worth ₹ 180 crore. The least sum to invest is ₹ 10 lakh.', 'small', 'reit', 'One smaller building in a separate scheme, with a high least sum.'),
    item('It offers a finished warehouse for ₹ 90 crore to 260 investors. Nothing in it may be under construction.', 'small', 'invit', 'The worth lies between ₹ 50 crore and ₹ 500 crore, and the building is finished.'),
    item('Its profit comes from flats that it builds and sells. Last year it kept all of the profit to buy land.', 'share', 'reit', 'A trust would have to hand on most of its cash and may not buy vacant land.'),
    item('Its worth depends on how many flats it can sell next year and at which price.', 'share', 'small', 'It builds and sells. It does not hold let buildings for their rent.'),
  ],
});

type Party = 'sponsor' | 'manager' | 'trustee' | 'spv' | 'valuer' | 'project';
const parties = classifyTemplate<Party>({
  id: 'V27.who-does-this-in-a-trust',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    sponsor: { label: 'Sponsor', means: 'The sponsor sets the trust up, usually brings in the first assets, and keeps a part of the units.' },
    manager: { label: 'Manager', means: 'The manager decides on purchases, sales, loans and distributions.' },
    trustee: { label: 'Trustee', means: 'The trustee holds the assets in trust for the unit holders and watches the manager.' },
    spv: { label: 'Special purpose vehicle (SPV)', means: 'It is a company that holds one or a few buildings or projects for the trust.' },
    valuer: { label: 'Valuer', means: 'The valuer puts an independent value on the assets.' },
    project: { label: 'Project manager', means: 'The project manager of an InvIT builds, runs and repairs the projects.' },
  },
  ask: 'Who is meant, in a REIT or an InvIT?',
  hints: ['Is it about founding, deciding, watching, holding, valuing or running?'],
  items: [
    item('A builder hands over its let office towers to a new trust and receives units for them.', 'sponsor', 'manager', 'Whoever sets the trust up and brings in the first assets is its sponsor.'),
    item('It must keep at least 15% of the units, together with its group, for the first three years after the listing.', 'sponsor', 'trustee', 'The founder has to stay in for some time, so that it does not leave others with poor assets.'),
    item('It decides to sell an old shopping centre and to buy an office park in another city.', 'manager', 'trustee', 'Purchases and sales are the manager’s task.'),
    item('Every half-year it works out the cash that can be distributed and declares the payment.', 'manager', 'valuer', 'The manager runs the trust and answers for its payments.'),
    item('It negotiates a new loan for the trust and sees to it that borrowings stay within the limit.', 'manager', 'sponsor', 'How the trust is financed is a decision of the manager.'),
    item('The assets are held in its name for the benefit of the unit holders. It is registered as a debenture trustee and is not tied to the sponsor.', 'trustee', 'sponsor', 'Holding for others and watching over it is the task of the trustee.'),
    item('It asks the manager to explain a purchase from a firm of the sponsor and reports a breach of the rules to SEBI.', 'trustee', 'valuer', 'It watches the manager on behalf of the unit holders.'),
    item('It owns a single toll road. All its shares belong to the trust.', 'spv', 'project', 'Such a company is made for one purpose: to hold the project.'),
    item('It must pass at least 90% of its distributable cash flows up to the trust.', 'spv', 'manager', 'The rule holds for the company below the trust as well as for the trust itself.'),
    item('It inspects each office building and states what it is worth on 31 March. It has no ties to the manager.', 'valuer', 'trustee', 'The NAV rests on its figure, so it has to be independent.'),
    item('The trust wants to buy a warehouse from the sponsor. The figure of this party shows whether the price is fair.', 'valuer', 'manager', 'An independent value protects the holders in such deals.'),
    item('It repairs the surface of the roads of an InvIT and runs the toll plazas.', 'project', 'spv', 'Work on the projects is its task. A REIT has no such party by rule.'),
    item('It sees to it that a new power line of an InvIT is finished in time.', 'project', 'manager', 'The manager invests. Building and running are a task of their own.'),
  ],
});

const TRACK: Fact[] = [
  fact('A fund that lags its index by the same small step every day has no tracking error.', 'A fund that lags its index by the same small step every day has a large tracking error.', 'The error measures how much the gaps vary. A steady gap shows up in the tracking difference.'),
  fact('Expenses of the fund are a cause of the tracking difference.', 'Expenses of the fund leave the tracking difference as it is.', 'An index bears no costs. The fund does.'),
  fact('Idle cash in a rising market makes a fund stay behind its index.', 'Idle cash in a rising market lets a fund run ahead of its index.', 'The cash does not take part in the rise.'),
  fact('Idle cash in a falling market can bring a fund ahead of its index for a while.', 'Idle cash in a falling market makes a fund lose more than its index.', 'The cash does not take part in the fall.'),
  fact('To compare two funds on the same index over years, the tracking difference says what an investor has lost against the index.', 'To compare two funds on the same index, the one with the higher NAV is better.', 'The height of the NAV says nothing. The return beside the index does.'),
  fact('A fund for shares should be compared with an index that counts dividends as reinvested.', 'A fund for shares should be compared with an index that leaves dividends out.', 'The fund receives dividends. Without them in the index, it would look better than it is.'),
  fact('When a company leaves the index, the fund has to sell its shares soon.', 'When a company leaves the index, the fund may keep its shares if the manager likes them.', 'The aim is to copy and not to choose. Late changes cause tracking error.'),
  fact('A small tracking error does not protect against a fall of the index.', 'A small tracking error means that the fund can hardly fall.', 'A fund that follows closely falls as much as the index.'),
  fact('SEBI limits the tracking error of funds that follow a share index to 2% a year.', 'SEBI asks each fund that follows a share index for a tracking error of 5% or more.', 'The figure is worked out from the daily returns of the last year.'),
  fact('Costs of dealing arise when a fund follows changes of its index.', 'Changes of an index cost the fund nothing, as nobody selects shares.', 'Each purchase and each sale costs brokerage and moves the price.'),
  fact('Lending of securities can bring a fund a little income and narrow its gap to the index.', 'A fund can never earn anything beside the return of its index.', 'The fee for the loan belongs to the scheme.'),
  fact('An index fund and an ETF on the same index can have different tracking differences.', 'All funds on the same index have the same tracking difference.', 'Expenses, cash and skill in dealing differ.'),
];
const track = statementsTemplate({ id: 'V27.three-statements-on-tracking', conceptId: 'c3', difficulty: 'medium', about: 'funds that follow an index', facts: TRACK, hints: ['The difference is a level. The error is a measure of how much the gaps vary.'] });

const INVIT: Fact[] = [
  fact('The rights of an InvIT to a toll road usually end after a number of years.', 'The rights of an InvIT to a toll road last for ever.', 'Payments may then contain a return of capital, and the worth of the road falls towards the end.'),
  fact('An InvIT can be listed after a public issue or after a private placement.', 'An InvIT can never be offered to a small circle of large investors.', 'The private way has a high least sum and suits institutions.'),
  fact('An InvIT that is offered to the public has to hold at least 80% in finished projects that earn.', 'An InvIT that is offered to the public may put all its money into roads that are still being built.', 'The public should get a source of income and not the risk of a building site.'),
  fact('In a privately placed InvIT, each investor puts in at least ₹ 25 lakh.', 'In a privately placed InvIT, anybody may join with ₹ 500.', 'It was ₹ 1 crore until 2025. Large investors can judge the higher risk.'),
  fact('An InvIT holds projects in partnership with the Government through companies below the trust.', 'An InvIT has to hold projects in partnership with the Government directly in the trust.', 'Such a contract is tied to a company made for the project.'),
  fact('An InvIT may borrow more than a REIT in relation to its assets, under strict conditions.', 'An InvIT may not borrow at all.', 'The limits are 70% and 49%, net of cash.'),
  fact('Beyond 49%, an InvIT may borrow only with the best credit rating and a record of steady distributions.', 'Beyond 49%, an InvIT may borrow without any further condition.', 'The holders have to approve it too, and the money must go into infrastructure or other stated purposes.'),
  fact('Less traffic on its roads lowers the distributions of an InvIT with toll income.', 'The distributions of an InvIT are fixed, whatever happens to the traffic.', 'Only an InvIT with fixed fees is free of this risk.'),
  fact('An InvIT with fixed yearly fees from the Government bears less risk of traffic than one with tolls.', 'An InvIT with fixed yearly fees from the Government earns more when traffic grows.', 'The fee does not depend on the number of cars. This cuts both ways.'),
  fact('An InvIT has a project manager beside its investment manager.', 'An InvIT has no manager, as roads run themselves.', 'One decides on the money, the other builds and runs the projects.'),
  fact('A publicly offered InvIT declares distributions at least every six months.', 'A publicly offered InvIT may keep its cash for five years.', 'At least 90% of the net distributable cash flows go to the holders.'),
  fact('Units of an InvIT have to be listed.', 'Units of an InvIT are paid back on demand at the NAV.', 'The way out is a sale to another investor.'),
];
const invits = statementsTemplate({ id: 'V27.three-statements-on-invits', conceptId: 'c5', difficulty: 'medium', about: 'infrastructure investment trusts (InvITs)', facts: INVIT, hints: ['Think of toll roads: what do they earn, for how long, and who may invest?'] });
const INVIT_TF: Fact[] = [
  fact('A high yield of an InvIT can contain a return of the investor’s own capital.', 'A high yield of an InvIT is profit in full.', 'A right that ends in twelve years is used up year by year. A part of the payments gives the price back.'),
  fact('A toll road whose contract ends in five years is worth less than the same road with twenty years to go.', 'A toll road is worth the same in each year of its contract.', 'Fewer payments are still to come.'),
  fact('An InvIT that is offered to the public may put at most 10% of its assets into projects under construction.', 'An InvIT that is offered to the public may put half of its assets into projects under construction.', 'They are a part of the 20% that need not lie in finished projects.'),
  fact('An InvIT may not buy units of another InvIT.', 'An InvIT must hold units of at least two other InvITs to spread its risk.', 'Otherwise fees would be charged in layers.'),
  fact('The price of an InvIT unit can fall when market interest rates rise.', 'The price of an InvIT unit does not depend on market interest rates.', 'Its payments are compared with those of bonds, and its loans become dearer.'),
  fact('Power lines, roads and pipelines are typical assets of an InvIT.', 'Shopping centres and hotels are typical assets of an InvIT.', 'Let buildings of that kind belong in a REIT.'),
  fact('Whoever buys units of a privately placed InvIT must be able to invest a large sum.', 'A privately placed InvIT is meant for beginners with small savings.', 'The least sum is ₹ 25 lakh, and trading goes in lots of this size.'),
  fact('A trustee holds the assets of an InvIT for the unit holders.', 'The assets of an InvIT belong to the investment manager.', 'If the manager fails, the assets stay with the trust.'),
  fact('An InvIT with roads in six States is less exposed to one bad stretch than an InvIT with a single road.', 'An InvIT with a single road is as well spread as one with roads in six States.', 'Spreading helps with projects as it does with shares.'),
  fact('The sponsor of an InvIT has to keep a part of the units for some years.', 'The sponsor of an InvIT has to sell all its units on the day of the listing.', 'It should share the fate of the assets that it has sold to others.'),
];
const invitTf = tfTemplate({ id: 'V27.tf-roads-lines-and-their-trusts', conceptId: 'c5', difficulty: 'medium', facts: INVIT_TF, hints: ['What does the trust own, and how long does it last?'] });

const HANDED: Fact[] = [
  fact('A REIT has to distribute at least 90% of its net distributable cash flows.', 'A REIT may keep all its cash, as a company may.', 'This duty is what turns buildings into a source of regular income.'),
  fact('The distribution of a trust is measured by its cash flow and not by its accounting profit.', 'A trust with an accounting loss may not distribute anything.', 'Depreciation lowers the profit, but it takes no cash.'),
  fact('A yield of 9% on a REIT unit is no promise for the next year.', 'A yield of 9% on a REIT unit is guaranteed by SEBI.', 'It rests on past payments. Tenants may leave and rents may fall.'),
  fact('When the price of a unit falls and the payments stay the same, the yield for new buyers rises.', 'When the price of a unit falls and the payments stay the same, the yield for new buyers falls.', 'The same payment is divided by a lower price.'),
  fact('Interest on the loans of a trust is paid before the unit holders get their distribution.', 'The unit holders get their distribution before interest on loans is paid.', 'Lenders come first. That is why high borrowing makes the payments less steady.'),
  fact('Since a trust hands on nearly all its cash, it needs new loans or new units for large purchases.', 'A trust pays for large purchases out of the profits that it has kept for many years.', 'It may keep only a small part of its cash.'),
  fact('In tax, a payment of a business trust generally keeps the nature that the income had in the trust.', 'In tax, each payment of a business trust counts as a dividend, whatever its source.', 'So interest, dividend, rent and repayment of debt are shown apart in the statement to the holder.'),
  fact('A payment that gives back capital is not income of the same kind as rent.', 'Each rupee that a trust pays out is earned income of the holder.', 'It lowers what the holder still has in the trust.'),
  fact('Companies below the trust must hand on their cash as well.', 'Only the trust has to hand on cash. The companies below it may keep theirs.', 'Otherwise the duty could be avoided one level down.'),
  fact('Late payment of a declared distribution costs the manager interest of 15% a year.', 'Late payment of a declared distribution has no consequence.', 'The interest may not be taken back through higher fees.'),
];
const handedTf = tfTemplate({ id: 'V27.tf-cash-handed-on', conceptId: 'c6', difficulty: 'medium', facts: HANDED, hints: ['Follow the cash from the tenant to the holder.'] });

type Place = 'core' | 'site' | 'paper' | 'never';
const holdings = classifyTemplate<Place>({
  id: 'V27.where-does-this-holding-of-a-reit-count',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    core: { label: 'Within the 80%: finished and earning', means: 'At least 80% of the value must lie in completed properties that earn rent or income.' },
    site: { label: 'Within the 20%: property that does not earn', means: 'Buildings under construction and finished ones without tenants belong to the smaller part.' },
    paper: { label: 'Within the 20%: a financial asset', means: 'Bonds and shares of the real estate sector, Government securities and money market paper belong to the smaller part.' },
    never: { label: 'Nowhere: a REIT may not hold it', means: 'Vacant land, farm land, units of other REITs and loans to outsiders are barred.' },
  },
  ask: 'Where does this asset count under the rules for a listed REIT (not a small and medium one)?',
  hints: ['Is it a building at all? If so, is it finished, and does it earn?'],
  conventions: [NOW],
  items: [
    item('An office tower that is let to nine firms.', 'core', 'site', 'It is finished and earns rent.'),
    item('A shopping centre, held through a company that belongs to the REIT in full.', 'core', 'paper', 'A building held through a company below the trust counts like one held directly.'),
    item('A finished hotel that brings in income every day.', 'core', 'never', 'Rent or other income from the property will do.'),
    item('A warehouse in full use by a parcel service on a lease of nine years.', 'core', 'site', 'It is finished and let.'),
    item('An office tower of which six floors are up and ten are still to be built.', 'site', 'never', 'It is under construction and earns nothing yet.'),
    item('A finished tower that has not found any tenant so far.', 'site', 'core', 'It is complete, but it brings in no rent or income.'),
    item('Government securities in which cash waits for the next purchase.', 'paper', 'never', 'Safe paper is allowed, but it is not what a REIT is for.'),
    item('Bonds of a listed company of the real estate sector that has no link to the REIT.', 'paper', 'never', 'Debt of the sector is allowed in small measure.'),
    item('Commercial paper that falls due in two months.', 'paper', 'core', 'Money market paper is allowed within the smaller part.'),
    item('An empty plot far from its buildings, bought in the hope of a higher price.', 'never', 'site', 'Vacant land earns nothing and invites speculation. Only land that extends a project in stages is excepted.'),
    item('A field of 40 acres that is used for growing sugar cane.', 'never', 'site', 'Farm land is barred.'),
    item('Units of another REIT that trade at a low price.', 'never', 'paper', 'Costs would be charged in two layers.'),
    item('A loan of ₹ 60 crore to a friendly builder.', 'never', 'paper', 'A REIT may lend only to companies of its own below the trust. Buying bonds is another matter.'),
  ],
});

const ETF: Scene[] = [
  scene('At noon the units of an ETF trade 3% above the worth of the shares behind them. Nothing holds large dealers back. What will they do?', 'Hand baskets of shares to the fund and sell the new units', 'They make units at the NAV and sell them at the higher price. The supply presses the price down.',
    ['Buy units on the exchange and redeem them at the fund', 'Turned the deal round.', 'This would pay only if the units were cheaper than the NAV.'], ['Wait until the closing NAV is known and buy then', 'Took an ETF for an ordinary fund.', 'The gap would be gone by then.'], ['Ask the fund to lift its NAV by three per cent', 'Thought that the fund sets its NAV.', 'The NAV follows from the prices of the shares.']),
  scene('An ETF on foreign shares trades 9% above its NAV for weeks. The fund cannot buy more foreign shares because of a limit and so issues no new units. What explains the premium?', 'The way to close the gap by making new units is shut', 'Dealers cannot add supply. Buyers bid the price up, and it may drop at once when the limit is lifted.',
    ['The foreign shares are worth 9% more in India', 'Took the price of the unit for the worth of the shares.', 'The NAV already shows their worth in rupees.'], ['The tracking error of the fund has grown to 9%', 'Mixed up two measures.', 'Tracking compares the NAV with the index. The premium compares price and NAV.'], ['The expense ratio of the fund has fallen', 'Looked for a cause in the costs.', 'Lower costs of a fraction of a per cent cannot lift a price by 9%.']),
  scene('A saver wants to sell 40 units of an ETF. Only a few units change hands on a day. The best bid is ₹ 96, the best offer ₹ 101, and the NAV is ₹ 99. What is the hidden cost of this ETF?', 'The wide gap between bid and offer', 'Whoever buys at ₹ 101 and sells at ₹ 96 loses 5 rupees even if nothing moves. A low expense ratio does not make up for this.',
    ['The expense ratio of the scheme, which is always high', 'Named the cost that everybody knows.', 'ETFs mostly have low expenses. Here the trouble lies in the thin market.'], ['The exit load that the fund charges on a sale', 'Took the sale for a redemption.', 'A sale on the exchange is a deal with another investor.'], ['The tax that the fund pays on each trade in units', 'Looked for a cause in tax.', 'The gap between the two prices is larger than any charge.']),
  scene('Two funds follow the same index. Over three years, A was behind by 0.10%, 0.90% and 0.05%, B by 0.35% in each year. What is the best reading?', 'Both lag equally on average, but B follows more evenly', 'The average is 0.35% for both. The gaps of A vary, so its tracking error is larger.',
    ['A is better, as it had the smallest gap in two years', 'Counted the good years.', 'The year with 0.90% has undone the advantage.'], ['B is worse, as it was behind in each year', 'Took a steady lag for poor work.', 'A was behind in each year as well.'], ['Nothing can be said without the NAVs of the two funds', 'Asked for the level of the NAV.', 'The gaps already compare return with return.']),
  scene('A dealer hands in a creation unit of an ETF and receives shares and not money. Why is this good for the investors who stay?', 'The fund need not sell shares and bear the cost of it', 'Costs of dealing arise with the one who leaves. The portfolio of the others is left as it was.',
    ['The fund gets rid of its worst shares in this way', 'Thought that the fund may choose.', 'The basket has the weights of the index.'], ['The NAV of the others rises by the worth of the basket', 'Overlooked the units that end.', 'Shares and units go out together, so the NAV stays the same.'], ['The dealer loses the rights to later dividends', 'Looked for a loss of the dealer.', 'The dealer owns the shares and their dividends.']),
  scene('In a week of crisis, the units of a bond ETF trade 4% below the stated NAV. The bonds in it have hardly been traded for days. What may well be the reason?', 'The stated NAV rests on old prices of the bonds', 'The price of the unit is made every minute. It may show the fall sooner than the estimated values of bonds that nobody trades.',
    ['The ETF has stopped following its index', 'Looked for a fault in the portfolio.', 'Nothing suggests that the bonds are the wrong ones.'], ['Units of an ETF cannot be worth more than 96%', 'Invented a rule.', 'They may trade above or below their NAV.'], ['The manager has raised the expense ratio by 4%', 'Looked for a cause in the costs.', 'Expenses are taken from the NAV day by day.']),
  scene('An investor saves ₹ 700 a month and has no account for shares. The choice is between an index fund and an ETF on the same index. The ETF costs 0.05% less a year. What speaks for the index fund?', 'It takes any small sum at the NAV, without a broker', 'For small regular sums, brokerage and a poor price on the exchange can cost more than 0.05%.',
    ['It earns more, as its manager selects the shares', 'Took an index fund for an active one.', 'Both copy the same index.'], ['It cannot fall, as it does not trade on the exchange', 'Took quiet for safety.', 'Its NAV falls with the index.'], ['It bears no expenses, as it only copies an index', 'Took low costs for none.', 'It costs a little more than the ETF here.']),
  scene('Dealers have stopped making new units of a small ETF. It now trades at a discount of more than 1% day after day, and hardly anyone bids. What do the rules offer the holder?', 'For a time, redemption straight from the fund at the NAV', 'If a discount of more than 1% lasts seven trading days, or if bids are missing, the fund itself opens a window for holders.',
    ['A payment from SEBI for the loss on the exchange', 'Expected a refund from the regulator.', 'SEBI makes rules. It does not pay for prices.'], ['The right to swap the units for those of another fund', 'Invented a right.', 'The holder gets money at the NAV.'], ['Nothing, as an ETF can be sold only on the exchange', 'Took the normal way for the only one.', 'Large deals and such emergencies go through the fund.']),
  scene('An ETF buys the shares of a company that joins its index one week too late. In this week the share rises by 20%. Which figure of the fund shows the mishap best?', 'Its tracking error, as one week is out of step', 'The gap of this week differs sharply from the others. The tracking difference of the year grows a little, too.',
    ['Its premium, as the price is above the NAV', 'Mixed up price and tracking.', 'The premium compares the price with the NAV on one day.'], ['Its expense ratio, as shares were bought', 'Took a missed gain for an expense.', 'No bill has been paid for being late.'], ['Its creation unit, as the basket has changed', 'Named a term from the making of units.', 'The size of the lot has nothing to do with it.']),
  scene('Units of an ETF are sold by one investor to another on the exchange. What happens to the fund?', 'Nothing: its assets and its number of units stay the same', 'The units change hands. Only dealers who create or redeem lots change the size of the fund.',
    ['It has to sell shares to pay the seller', 'Took the sale for a redemption.', 'The buyer pays the seller.'], ['It issues new units for the buyer', 'Took the purchase for a creation.', 'The buyer gets the units of the seller.'], ['Its NAV falls by the brokerage of both', 'Put the costs on the fund.', 'Each investor pays the broker.']),
];
const etfCases = sceneTemplate({ id: 'V27.why-does-the-etf-price-behave-so', conceptId: 'c2', difficulty: 'complex', scenes: ETF, hints: ['Can units be made or redeemed, and at which price?'] });

const CHOICE: Scene[] = [
  scene('Two trusts pay a yield of 10% on today’s price. P owns let offices without end. Q owns one toll road whose contract ends in ten years. Which statement is right?', 'Q must earn its price back within ten years, P need not', 'When the contract ends, the road is gone. Much of the yield of Q is a return of capital. The two yields cannot be compared as they stand.',
    ['Both are equally good, as the yields are the same', 'Compared the yields only.', 'What is left at the end differs.'], ['Q is better, as tolls are surer than rents', 'Judged by the kind of income.', 'Traffic can fall as rents can.'], ['P is worse, as buildings do not earn after ten years', 'Turned the cases round.', 'The buildings can be let again. The contract of the road ends.']),
  scene('A REIT has net debts of 45% of its assets. The manager wants to buy a tower wholly by loans, for a tenth of the assets. What stands against it?', 'Net borrowings would go beyond the limit of 49%', '(45 + 10) ÷ (100 + 10) = 50%. The limit for a REIT is 49%, and it is not lifted by a vote.',
    ['Nothing, as the new share of debt is 49%', 'Guessed the result.', 'The debt rises to 55 and the assets to 110. This is 50%.'], ['A REIT may not borrow for a purchase at all', 'Took a limit for a ban.', 'It may, within the limit and with rating and approval from 25% on.'], ['Nothing, if 90% of the cash is handed on', 'Mixed up two rules.', 'The duty to distribute does not lift the limit for debt.']),
  scene('An investor compares a REIT unit that yields 6.5% with a flat to let that brings 3% rent on its price. Which point speaks against simply taking the higher figure?', 'The unit carries debt and moves in price every day', 'Its yield is lifted by loans and by the kind of buildings, and its price can fall sharply. A fair comparison looks at the risk as well.',
    ['Rent from a flat is guaranteed by law', 'Took a lease for a guarantee.', 'Flats stand empty at times, and tenants fail to pay.'], ['A REIT must stop paying after some years', 'Mixed up REIT and toll road.', 'Let buildings can go on earning.'], ['The unit can be sold only once a year', 'Mixed up the unit and the flat.', 'The unit trades every day. A flat takes months to sell.']),
  scene('A saver has ₹ 40,000 and would like a part of the income from let offices. Which vehicle fits, and why?', 'A listed REIT, as a single unit can be bought', 'Trading in units of one makes it open to small savers. The price will move, and the payments are not certain.',
    ['A small and medium REIT, as it is made for small savers', 'Went by the name.', '“Small” means the size of the building. The least sum is ₹ 10 lakh.'], ['A privately placed InvIT, as it pays the most', 'Overlooked the least sum.', 'It asks for ₹ 25 lakh and owns no offices.'], ['An ETF on gold, as gold is a real asset as well', 'Mixed up two real assets.', 'Gold brings no income.']),
  scene('Interest rates in the market rise by two points. The rents of a REIT stay the same. Its unit falls by 12%. Why?', 'Buyers ask for a higher yield, and new loans cost more', 'If bonds pay more, the same rent is worth less today. When old loans fall due, higher interest will eat into the cash as well.',
    ['The rents have to be lowered when interest rises', 'Invented a link.', 'Leases fix the rent.'], ['The trust has to pay back all its loans at once', 'Took a rise of rates for a recall of loans.', 'Only loans that fall due have to be renewed.'], ['The NAV is set by the central bank', 'Took a cause for a command.', 'The market sets the price, and the valuer estimates the worth.']),
  scene('A sponsor offers its own weakest building to its REIT at a high price. Which safeguards of the rules apply?', 'An independent value, and unit holders who vote without it', 'Deals with the sponsor’s side are watched by the trustee. Large ones need the consent of the other holders.',
    ['None, as the sponsor has founded the trust', 'Took the founder for the owner.', 'The assets are held for all unit holders.'], ['The stock exchange fixes the price of the building', 'Gave the exchange a task that it does not have.', 'It lists the units.'], ['The project manager has to refuse the purchase', 'Named a party that a REIT does not need.', 'The manager, the trustee and the holders are asked here.']),
  scene('In a downturn, a REIT with 45% debt and one with 15% both see their buildings lose a fifth of their value. What happens to the NAV?', 'It falls far more in the REIT with 45% debt', 'With 45 of debt, 55 shrink to 35, a loss of 36%. With 15 of debt, 85 shrink to 65, a loss of 24%.',
    ['It falls by a fifth in both', 'Took the assets for the net assets.', 'The debts do not shrink with the buildings.'], ['It falls less in the REIT with 45% debt', 'Turned the effect round.', 'More of the loss falls on each rupee of the holders.'], ['It stays the same, as the rents go on', 'Looked at the income only.', 'The NAV rests on the values.']),
  scene('A fund on an index, a REIT and an InvIT are praised as “all the same: a unit on the exchange”. What is the clearest difference?', 'The ETF copies prices of shares, the trusts own real assets', 'An ETF has no debts and no buildings to run. The trusts live on rents, tolls and fees, borrow, and hand the cash on.',
    ['Only the ETF can fall in price', 'Took trusts for safe.', 'All three can fall.'], ['Only the trusts are regulated by SEBI', 'Thought that ETFs are free of rules.', 'An ETF is a scheme of a mutual fund, and SEBI regulates it.'], ['The trusts pay a fixed rate of interest', 'Took a unit for a bond.', 'Their payments depend on the cash that comes in.']),
  scene('A trust has paid ₹ 24 a unit this year, of which ₹ 9 came from a loan that it took. Rents brought in ₹ 15. How should the yield be read?', 'The lasting part is the yield on ₹ 15', 'Borrowed money can be handed out once, and it has to be paid back. The payment looks better than the business.',
    ['The yield on ₹ 24, as this is what was paid', 'Took each payment for a lasting one.', 'The loan cannot be repeated every year without end.'], ['The yield on ₹ 33, as both sources count twice', 'Added the loan twice.', 'The payment was ₹ 24 in all.'], ['The yield on ₹ 9, as loans are the surest money', 'Turned the case round.', 'The loan is the part that will not last.']),
  scene('An expert says: “A REIT must hand on 90% of its cash. So it can hardly grow.” What is the best reply?', 'It can grow with new units and loans, if they earn enough', 'New buildings are paid by new money. This helps the old holders only if the rent on them exceeds what the money costs.',
    ['It can grow by keeping the payments back for a few years', 'Overlooked the duty to distribute.', 'At least 90% go out every year.'], ['It is right, as the number of units is fixed by law', 'Invented a rule.', 'A REIT may issue new units.'], ['It can grow only through higher values of the buildings', 'Left out new purchases.', 'It may buy with money from units and loans.']),
];
const choices = sceneTemplate({ id: 'V27.judging-trusts-side-by-side', conceptId: 'c8', difficulty: 'complex', scenes: CHOICE, conventions: [NOW], hints: ['What earns the money, how long does it last, and who is paid first?'] });

export const wordTemplates: Template[] = [...[matchTerms, vehicle, parties, dated(track), dated(invits), holdings, etfCases, choices].map(twoMarks), dated(invitTf), dated(handedTf)];
