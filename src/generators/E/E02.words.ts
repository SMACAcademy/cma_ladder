/**
 * E02 word templates: the three basic problems (c2), what a market does (c5), economic systems (c8), wealth
 * (c10), production and its factors (c11), kinds of investment (c12) and the means of production (c13).
 */
import { builders, type Label, type Scene, type SortItem, type StatementBank } from './E24.builders';

const { classify, spot, pair, sort, statements, twoStatements } = builders('E02');

// ---------------------------------------------------------------- c2: the three basic problems

type Problem = 'what' | 'how' | 'whom' | 'none';
const PROBLEM: Record<Problem, Label> = {
  what: { name: 'What to produce', why: 'What to produce is the choice of goods and of how much of each.' },
  how: { name: 'How to produce', why: 'How to produce is the choice of technique: more labour or more machines.' },
  whom: { name: 'For whom to produce', why: 'For whom to produce is the question of who gets the output.' },
  none: { name: 'None of the three problems', why: 'It is one of the three: a choice that a whole economy has to make about its output.' },
};
const prob = (is: Problem, near: Problem, text: string, because: string): Scene<Problem> => ({ text, is, near, because });
export const PROBLEM_SCENES: Scene<Problem>[] = [
  prob('what', 'how', 'A country asks whether its steel should go into tractors or into cars.', 'It is choosing between goods.'),
  prob('what', 'whom', 'Planners weigh more machines for the future against more clothes for today.', 'Capital goods or consumer goods is a choice of what to produce.'),
  prob('what', 'how', 'An economy must settle how many tonnes of rice and how many of cotton its land will yield.', 'It is choosing the goods and how much of each.'),
  prob('what', 'whom', 'A State must decide whether its workers will build hospitals or hotels this year.', 'The choice is between two kinds of output.'),
  prob('how', 'what', 'A nation with many workers and few machines weaves its cloth on handlooms.', 'It has chosen a labour-intensive technique.'),
  prob('how', 'what', 'Roads can be built by large gangs of workers or by a few people with heavy machines.', 'The good is the same. Only the technique differs.'),
  prob('how', 'whom', 'Wages rise fast, so mines across the country turn to power drills.', 'Capital takes the place of labour: a choice of technique.'),
  prob('whom', 'what', 'A society asks how its output should be shared between rich and poor homes.', 'The question is who receives the output.'),
  prob('whom', 'how', 'A State asks whether the rice it has grown should go to those who can pay most or to the poorest.', 'The rice is already grown. The question is who gets it.'),
  prob('whom', 'what', 'Ministers debate whether subsidised homes should go to farm workers or to clerks.', 'The homes are the same. The debate is about who gets them.'),
  prob('none', 'how', 'Swapna wonders whether to walk or cycle to a friend’s house.', 'It is one person’s small choice, not a problem of a whole economy’s output.'),
  prob('none', 'what', 'Two friends argue over which film to watch tonight.', 'Nothing about the output of the economy is being decided.'),
];
export const problemTemplate = classify('which-basic-problem', 'c2', 'easy', {
  ask: 'Which basic problem of an economy is this?',
  labels: PROBLEM,
  scenes: PROBLEM_SCENES,
  hint: 'Is the choice about the goods, the technique, or the people who get them?',
});
export const problemPairTemplate = pair('two-basic-problems', 'c2', 'complex', {
  ask: 'Name the basic problem of an economy in each case.',
  labels: PROBLEM,
  scenes: PROBLEM_SCENES.filter((s) => s.is !== 'none' && s.near !== 'none'),
  hint: 'Goods, technique, or people?',
});

// ---------------------------------------------------------------- c5: the market

export const MARKET_FACTS: StatementBank = {
  trues: [
    ['A market can exist without a fixed place', 'Buyers and sellers need only be in contact, by phone or online for example.'],
    ['The market settles both the price and the quantity of a good', 'These are its two functions.'],
    ['The market mechanism covers all the markets of an economy together', 'It is the whole set of markets for goods and services.'],
    ['Anything widely accepted in payment serves as money', 'Wide acceptance is what makes a thing money.'],
    ['Buyers and sellers may be in touch through an agent', 'Contact can be direct or indirect.'],
  ],
  falses: [
    ['In economics a market must be a building or a street', 'Used the everyday meaning.', 'In economics a market is a system of contact between buyers and sellers.'],
    ['The market mechanism means the market for one good only', 'Took one market for all of them.', 'The market mechanism is the whole set of markets.'],
    ['A market fixes the price, and the State fixes the quantity', 'Gave one function of the market to the State.', 'In a market both come out of demand and supply.'],
    ['Buyers and sellers must meet face to face to form a market', 'Thought that contact must be direct.', 'Contact may be indirect.'],
    ['Barter is the use of coins in place of notes', 'Took barter for a form of money.', 'Barter is the exchange of goods for goods, without money.'],
  ],
};
export const marketTemplate = statements('what-a-market-does', 'c5', 'medium', 'markets and money', 'In economics a market is a system of contact, not a place.', MARKET_FACTS);

// ---------------------------------------------------------------- c8: economic systems

type System = 'capitalist' | 'socialist' | 'mixed';
const SYSTEM: Record<System, Label> = {
  capitalist: { name: 'Capitalist economy', why: 'In a capitalist economy the means of production are privately owned and the market rules.' },
  socialist: { name: 'Socialist economy', why: 'In a socialist economy the means of production are owned in common and output follows a plan.' },
  mixed: { name: 'Mixed economy', why: 'In a mixed economy private firms and the State work side by side.' },
};
const sys = (is: System, near: System, text: string, because: string): Scene<System> => ({ text, is, near, because });
export const SYSTEM_SCENES: Scene<System>[] = [
  sys('capitalist', 'mixed', 'All mills, farms and shops belong to private owners, and demand and supply alone set every price.', 'Private ownership and market rule, with no State sector, mark capitalism.'),
  sys('capitalist', 'socialist', 'Workers sell their labour for wages to those who own the factories, and the State runs no business.', 'Private owners and wage labour mark capitalism.'),
  sys('capitalist', 'mixed', 'Profit alone decides what is made, and gaps in income and wealth are very wide.', 'Profit as the only guide, with wide inequality, marks capitalism.'),
  sys('socialist', 'capitalist', 'Land, tools and factories belong to the people in common, and goods are made to meet needs directly.', 'Common ownership marks socialism.'),
  sys('socialist', 'mixed', 'The State owns every factory and a central plan replaces the market.', 'State ownership of all with a plan marks socialism.'),
  sys('socialist', 'mixed', 'Private firms are absent, and differences in income and wealth are small.', 'No private firms and small gaps in income mark socialism.'),
  sys('mixed', 'capitalist', 'Private airlines compete with one another while the railways are run by the State.', 'Private and State enterprise are found together.'),
  sys('mixed', 'socialist', 'India has both public sector banks and private banks.', 'Ownership is shared between the State and private business.'),
  sys('mixed', 'capitalist', 'Prices of most goods are left to the market, but the State runs mines and power plants too.', 'The market and State ownership work side by side.'),
];
export const systemSpotTemplate = spot('spot-the-system', 'c8', 'medium', {
  targets: ['capitalist', 'socialist', 'mixed'],
  ask: (label) => `Which of these describes a **${label.toLowerCase()}**?`,
  labels: SYSTEM,
  scenes: SYSTEM_SCENES,
  hint: 'Ask who owns the means of production.',
});
export const systemPairTemplate = pair('two-economic-systems', 'c8', 'complex', {
  ask: 'Name the economic system in each case.',
  labels: SYSTEM,
  scenes: SYSTEM_SCENES,
  hint: 'Private owners, common owners, or both?',
});

// ---------------------------------------------------------------- c10: wealth

export const NATION_ITEMS: SortItem[] = [
  { text: 'A public bridge over the Tungabhadra', in: true, because: 'Common property such as a bridge is part of the wealth of the nation.' },
  { text: 'The country’s forests and mines', in: true, because: 'Natural resources are part of national wealth.' },
  { text: 'A State university and its buildings', in: true, because: 'Public institutions are part of national wealth.' },
  { text: 'A mill owned by a citizen', in: true, because: 'The property of the citizens is part of the wealth of the nation.' },
  { text: 'A Government bond held by a citizen of the country', in: false, because: 'It is wealth for the holder but a debt of the Government, so for the nation the two cancel.' },
  { text: 'The salary that a clerk earns this month', in: false, because: 'A salary is income, a flow, and not a stock of wealth.' },
  { text: 'The rent that a landlord receives during the year', in: false, because: 'Rent over a year is income. The house itself is wealth.' },
  { text: 'The amount that a family spends on food in a month', in: false, because: 'Spending is a flow, and it leaves no stock behind.' },
];
export const nationTemplate = sort('national-wealth', 'c10', 'easy', {
  ask: 'Which of these are part of the **wealth of a nation**?',
  items: NATION_ITEMS,
  hint: 'Wealth is a stock that is owned. Does the item add to what the nation as a whole owns?',
});
export const STOCK_ITEMS: SortItem[] = [
  { text: 'The value of Rubina’s house and shares on 31 March', in: true, because: 'It is measured at a point of time.' },
  { text: 'The number of looms a mill owns today', in: true, because: 'It is counted at a point of time.' },
  { text: 'The balance in a savings account this morning', in: true, because: 'A balance is measured at a moment.' },
  { text: 'The nation’s stock of machines at the end of the year', in: true, because: 'It is counted on one date.' },
  { text: 'A driver’s earnings for a week', in: false, because: 'Earnings are measured over a period, so they are a flow.' },
  { text: 'The amount a family saves in a month', in: false, because: 'Saving takes place over a period, so it is a flow.' },
  { text: 'New machines added by a mill during the year', in: false, because: 'An addition over a period is a flow.' },
  { text: 'A nation’s income for 2025-26', in: false, because: 'Income is measured over the year, so it is a flow.' },
];
export const stockTemplate = sort('stock-or-flow', 'c10', 'medium', {
  ask: 'Which of these are **stocks** and not flows?',
  items: STOCK_ITEMS,
  hint: 'Can it be measured at one moment, or only over a period?',
});
export const WEALTH_FACTS: StatementBank = {
  trues: [
    ['Wealth is a stock and income is a flow', 'Wealth is held at a point of time; income arrives over a period.'],
    ['In economics only what can be transferred is counted as wealth', 'Good health helps a person, but it cannot be handed over.'],
    ['Savings pile up over time into wealth', 'The part of income not consumed adds to what is owned.'],
    ['More wealth may fail to raise welfare if it is badly shared', 'A few may gain while most do not.'],
    ['A Government bond is wealth for its holder but not for the nation', 'What the holder owns is what the Government owes.'],
  ],
  falses: [
    ['Wealth is a flow and income is a stock', 'Swapped stock and flow.', 'Wealth is held at a point of time; income arrives over a period.'],
    ['A person’s good health counts as wealth in economics', 'Took any good thing for wealth.', 'Health cannot be transferred, so economics leaves it out.'],
    ['More wealth always brings more welfare', 'Took wealth for well-being.', 'Welfare also depends on health, peace of mind and how the wealth is shared.'],
    ['Public roads and parks are left out of national wealth', 'Counted only private property.', 'Common property is part of national wealth.'],
    ['National wealth is what a nation earns in a year', 'Took national income for national wealth.', 'What is earned in a year is income, a flow.'],
  ],
};
export const wealthTwoTemplate = twoStatements('wealth-two-statements', 'c10', 'complex', 'wealth', 'Stock or flow? Can it be transferred? Does the nation as a whole own it?', WEALTH_FACTS);

// ---------------------------------------------------------------- c11: production and its factors

export const PRODUCTION_ITEMS: SortItem[] = [
  { text: 'A potter shapes clay lamps to sell at a fair', in: true, because: 'Utility is created for sale.' },
  { text: 'A dairy turns milk into paneer for shops', in: true, because: 'A more useful good is made for the market.' },
  { text: 'A tutor gives paid lessons online', in: true, because: 'A service that satisfies a want is sold.' },
  { text: 'A bus company carries passengers between towns', in: true, because: 'Transport is a service provided for sale.' },
  { text: 'A child makes a paper boat to play with', in: false, because: 'It is made for the child’s own pleasure and not for sale.' },
  { text: 'A clerk sings at home for relaxation', in: false, because: 'Nothing is offered to the market.' },
  { text: 'A family eats the bread it bought', in: false, because: 'This uses up utility: it is consumption.' },
  { text: 'A student paints a picture for the bedroom wall', in: false, because: 'It is made for the student’s own use and not for sale.' },
];
export const productionTemplate = sort('production-or-not', 'c11', 'easy', {
  ask: 'Which of these are **production** in the economic sense?',
  items: PRODUCTION_ITEMS,
  hint: 'Is utility being created, and is it meant for sale?',
});
type Factor = 'land' | 'labour' | 'capital' | 'organisation';
const FACTOR: Record<Factor, Label> = {
  land: { name: 'Land', why: 'Land means all the free gifts of nature.' },
  labour: { name: 'Labour', why: 'Labour is work of body or mind done for a reward.' },
  capital: { name: 'Capital', why: 'Capital is made by people and used to produce other goods.' },
  organisation: { name: 'Organisation', why: 'Organisation brings the other factors together and bears the risk.' },
};
const fac = (is: Factor, near: Factor, text: string, because: string): Scene<Factor> => ({ text, is, near, because });
export const FACTOR_SCENES: Scene<Factor>[] = [
  fac('land', 'capital', 'The river water that turns a mill’s wheel', 'It is a gift of nature.'),
  fac('land', 'organisation', 'The iron ore that lies under a hill', 'It is found in nature and not made by people.'),
  fac('land', 'capital', 'The natural fertility of a field', 'It is a gift of nature.'),
  fac('labour', 'organisation', 'The work of an accountant in a rice mill', 'It is mental work done for a salary.'),
  fac('labour', 'capital', 'The work of a mason on a new school', 'It is physical work done for a wage.'),
  fac('labour', 'organisation', 'The hours a salaried manager puts in at a hotel', 'A salaried manager is paid for work and does not bear the risk.'),
  fac('capital', 'land', 'The oven of a bakery', 'It is made by people and used to produce bread.'),
  fac('capital', 'land', 'A canal dug to water the fields', 'It is made by people, though it carries river water.'),
  fac('capital', 'labour', 'The delivery van of a dairy', 'It is made by people and used in production.'),
  fac('organisation', 'labour', 'A founder who brings workers, machines and a site together and bears the loss if the plan fails', 'Combining the factors and bearing risk is organisation.'),
  fac('organisation', 'labour', 'A person who decides what a new firm will make, and whose own money is at risk', 'Deciding and bearing risk is the part of the organiser.'),
];
export const factorTemplate = classify('which-factor', 'c11', 'easy', {
  ask: '\nWhich factor of production is this?',
  labels: FACTOR,
  scenes: FACTOR_SCENES,
  hint: 'Gift of nature, human work, a made aid, or the one who combines them?',
});

// ---------------------------------------------------------------- c12: kinds of investment

type Invest = 'fixed' | 'inventory' | 'portfolio' | 'none';
const INVEST: Record<Invest, Label> = {
  fixed: { name: 'Fixed investment', why: 'Fixed investment is spending on lasting assets such as machines and buildings.' },
  inventory: { name: 'Inventory investment', why: 'Inventory investment is an addition to stocks of materials, part-finished or finished goods.' },
  portfolio: { name: 'Portfolio investment', why: 'Portfolio investment is the purchase of new shares of a company.' },
  none: { name: 'Not an investment', why: 'It adds to the capital stock or puts new funds into a company, so it is an investment.' },
};
const inv = (is: Invest, near: Invest, text: string, because: string): Scene<Invest> => ({ text, is, near, because });
export const INVEST_SCENES: Scene<Invest>[] = [
  inv('fixed', 'inventory', 'A dairy puts up a new cold store.', 'A building is a lasting asset.'),
  inv('fixed', 'portfolio', 'A press buys a new printing machine.', 'A machine is a lasting asset.'),
  inv('fixed', 'inventory', 'A bus company adds six new buses to its fleet.', 'Buses serve for years, so they are fixed assets.'),
  inv('inventory', 'fixed', 'A mill ends the year with 40 more tonnes of raw cotton than it began with.', 'Its stock of raw material has grown.'),
  inv('inventory', 'none', 'A toy maker’s stock of unsold toys grows by ₹ 3,00,000 over the year.', 'A rise in the stock of finished goods is inventory investment.'),
  inv('inventory', 'fixed', 'A garment unit has more half-stitched shirts on hand in March than in April last year.', 'Its stock of part-finished goods has grown.'),
  inv('portfolio', 'fixed', 'Ritika buys newly issued shares from a power company.', 'New shares bring fresh funds to the company.'),
  inv('portfolio', 'none', 'A trust takes up part of a company’s first issue of shares.', 'The shares are new, so funds reach the company.'),
  inv('none', 'portfolio', 'Arvind buys old shares of a cement company from another shareholder.', 'The shares only change hands. The company’s capital does not grow.'),
  inv('none', 'fixed', 'A family buys a scooter for its own rides.', 'It is bought to satisfy the family’s own wants: consumption.'),
  inv('none', 'portfolio', 'Two shareholders of a sugar mill swap shares with each other.', 'Nothing new has been added.'),
];
export const investTemplate = classify('kind-of-investment', 'c12', 'easy', {
  ask: 'Taking portfolio investment to mean the purchase of **new** shares, how is this classed?',
  labels: INVEST,
  scenes: INVEST_SCENES,
  hint: 'Lasting asset, larger stocks, new shares, or nothing new at all?',
});

// ---------------------------------------------------------------- c13: the means of production

type Marx = 'owners' | 'workers' | 'surplus' | 'relations';
const MARX: Record<Marx, Label> = {
  owners: { name: 'The bourgeoisie', why: 'The bourgeoisie are those who own the means of production.' },
  workers: { name: 'The proletariat', why: 'The proletariat are those who own no means of production and work for wages.' },
  surplus: { name: 'Surplus value', why: 'Surplus value is value created by labour that the owner keeps.' },
  relations: { name: 'Relations of production', why: 'Relations of production are the ties between owners and workers.' },
};
const marx = (is: Marx, near: Marx, text: string, because: string): Scene<Marx> => ({ text, is, near, because });
export const MARX_SCENES: Scene<Marx>[] = [
  marx('owners', 'workers', 'The class that holds the mills, mines and machines of a capitalist society', 'Owning the means of production marks this class.'),
  marx('owners', 'relations', 'The class that hires labour and keeps the surplus', 'Owners hire labour and take the surplus.'),
  marx('workers', 'owners', 'The class that lives by selling its labour for wages', 'Those who own no means of production must sell their labour.'),
  marx('workers', 'surplus', 'The class whose work turns raw materials into valuable goods for others to own', 'The workers do the work without owning the means.'),
  marx('surplus', 'relations', 'The part of what labour adds that goes to the owner and not to the worker', 'Value made by labour and kept by the owner is the surplus.'),
  marx('surplus', 'workers', 'What Marx saw as the source of the exploitation of labour', 'Labour is exploited because the owner takes the surplus it creates.'),
  marx('relations', 'owners', 'The ties between a feudal lord and a serf, or between a mill owner and a wage worker', 'How owners and workers stand to each other is a relation of production.'),
  marx('relations', 'surplus', 'The social links that people enter into in order to produce', 'These links between people are the relations of production.'),
];
export const marxTemplate = classify('terms-of-marx', 'c13', 'medium', {
  ask: '\nWhich term of Karl Marx fits this?',
  labels: MARX,
  scenes: MARX_SCENES,
  hint: 'Two of the terms name classes of people. The others name a value and a tie.',
});
export const MEANS_FACTS: StatementBank = {
  trues: [
    ['Tools, machines and raw materials are means of production', 'They are what labour works with to make output.'],
    ['Capital is called a produced means of production', 'Other factors are used to make it before it helps to make goods.'],
    ['Under socialism the means of production are owned in common', 'They belong to the State or to the workers together.'],
    ['A mode of production joins the means of production with labour power', 'It is the way a society organises its production.'],
    ['In a mixed economy the State and private firms both own means of production', 'Ownership is shared between them.'],
    ['Better tools can raise output from the same workers', 'Improved capital raises productivity.'],
  ],
  falses: [
    ['Land is called a produced means of production', 'Gave land the name of capital.', 'Land is a gift of nature. Capital is what has been produced.'],
    ['Under capitalism the means of production are owned in common', 'Swapped capitalism and socialism.', 'Under capitalism private persons own them.'],
    ['The proletariat own the factories in a capitalist society', 'Swapped the two classes.', 'The bourgeoisie own them; the proletariat work for wages.'],
    ['Surplus value is the wage paid to the worker', 'Took the wage for the surplus.', 'The surplus is what the owner keeps after the wage is paid.'],
    ['Raw materials are not among the means of production', 'Counted only tools and machines.', 'Materials are among the things labour works with.'],
    ['Goods can be made with machines alone, without any labour', 'Left out labour.', 'Without labour the other means stand idle.'],
  ],
};
export const meansTemplate = twoStatements('means-of-production-two', 'c13', 'complex', 'the means of production', 'Who owns, who works, and what are they working with?', MEANS_FACTS);
