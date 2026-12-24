/** S06 word templates, second half: PESTEL (c3), economic forces (c4), key drivers (c5) and scenarios (c6). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { pickFirm, rupees } from '../C/costing.shared';
import { atTwoMarks, computedTextTemplate, err, fact, factTemplate, missingTemplate, pickSorted, scene, sceneTemplate, sortTemplate, sorted, statementsTemplate, tfTemplate, type Category, type Fact, type Scene, type Sorted } from './S06.kit';

// ---------------------------------------------------------------- c3

export type Factor = 'P' | 'E' | 'S' | 'T' | 'N' | 'L';
export const FACTORS: Record<Factor, Category> = {
  P: { label: 'Political', means: 'Political factors come from those who govern: their stability, their attitude to business and their ties with other countries.' },
  E: { label: 'Economic', means: 'Economic factors are growth, incomes, prices, interest and exchange rates.' },
  S: { label: 'Social', means: 'Social factors are the numbers and ages of people, their habits, beliefs and ways of life.' },
  T: { label: 'Technological', means: 'Technological factors are inventions, new materials and new methods.' },
  N: { label: 'Environmental (green)', means: 'Environmental factors concern nature: climate, pollution, waste and natural resources.' },
  L: { label: 'Legal', means: 'Legal factors are Acts and rules in force, and what courts and regulators decide.' },
};
export const CHANGES: Sorted<Factor>[] = [
  sorted('P', 'L', 'The new state government speaks up for small shops', 'The new state government says that it will favour small shops over large chains. No rule has been drafted yet.', 'It is the attitude of those who govern. No law exists so far.'),
  sorted('P', 'L', 'Two neighbouring countries recall their ambassadors', 'Two neighbouring countries recall their ambassadors, and a carrier fears for the traffic across the border.', 'Ties between governments are a political matter.'),
  sorted('P', 'L', 'Nobody knows whether the ministry will survive the May election', 'An election is due in May. Nobody can tell whether the present ministry will survive it.', 'Whether those in power stay in power is a matter of political stability.'),
  sorted('P', 'E', 'Rulers are overthrown in a country where the firm has a plant', 'The rulers of a country are overthrown. A bottler that has a plant there waits to see who will govern.', 'The change lies in who holds power.', 'S'),
  sorted('E', 'P', 'The central bank raises its interest rate', 'The central bank raises its interest rate, and loans for scooters become dearer.', 'What changes is the price of credit.'),
  sorted('E', 'P', 'The rupee loses 6% against the dollar', 'The rupee loses 6% against the dollar, and paper pulp from abroad costs more.', 'What changes is the exchange rate.'),
  sorted('E', 'S', 'Prices of daily goods rise faster than wages', 'Prices of daily goods rise faster than wages, and families can afford less.', 'Prices and wages are economic quantities.'),
  sorted('E', 'S', 'National income grows by 7% for the third year', 'National income grows by 7% for the third year in a row, and buses fill up.', 'What changes is the growth of the economy.'),
  sorted('S', 'E', 'People above sixty soon outnumber children in the district', 'In a few years there will be more people above sixty than children in the district.', 'What changes is the age of the population.'),
  sorted('S', 'E', 'More young couples live far from their parents', 'More young couples live far from their parents and have nobody at home who cooks.', 'What changes is the way families live.'),
  sorted('S', 'E', 'Couples of all incomes now prefer small weddings', 'Couples now prefer small weddings to large feasts, whatever their income.', 'What changes is a custom, not the money that people have.'),
  sorted('S', 'N', 'Many people begin to think it wrong to wear leather', 'Many people who have worn leather all their lives begin to think it wrong.', 'What changes is a belief.'),
  sorted('T', 'E', 'A new glue sets within one second', 'A new glue sets within one second and makes the old drying halls useless.', 'What changes is a material and the method that goes with it.'),
  sorted('T', 'S', 'Software reads X-rays as surely as a trained doctor', 'Software can now read X-rays as surely as a trained doctor.', 'A machine has learnt a new task. That is an invention.'),
  sorted('T', 'N', 'A new thread is as strong as steel and as light as cotton', 'A laboratory has made a thread that is as strong as steel and as light as cotton.', 'What is new is the material that research has brought.'),
  sorted('T', 'E', 'A new kind of printer builds spare parts from powder', 'A new kind of printer builds spare parts from powder, layer by layer.', 'What changes is the method of making parts.'),
  sorted('N', 'S', 'The monsoon comes about two weeks later than it used to', 'The monsoon now comes about two weeks later than it used to.', 'What changes is the climate.'),
  sorted('N', 'E', 'River sand is taken faster than the river brings it', 'River sand becomes scarce, because more of it is taken than the river brings.', 'What runs short is a natural resource.'),
  sorted('N', 'S', 'Smoke from burning fields hangs over the town each November', 'Smoke from burning fields hangs over the town each November.', 'What changes is the air. It is a matter of pollution.'),
  sorted('N', 'T', 'Heaps of old phones poison the soil outside the city', 'Heaps of old phones and batteries grow outside the city and poison the soil.', 'The matter is waste and what it does to the soil.'),
  sorted('L', 'P', 'An Act now in force bars glass bottles from trains', 'In one country, an Act that is now in force bars glass bottles from trains.', 'The rule is in force, and those who break it can be punished.'),
  sorted('L', 'S', 'A court rules that delivery riders count as employees', 'In one country, a court rules that delivery riders count as employees of the app that sends them.', 'A ruling settles what the law means.', 'P'),
  sorted('L', 'E', 'A competition authority forbids a merger of two cement makers', 'A competition authority forbids the merger of two cement makers.', 'A regulator has applied a rule on mergers.', 'P'),
  sorted('L', 'T', 'New safety rules for saws come into force, with fines', 'New rules on guards for saws come into force. Works without them pay a fine.', 'What changes is a duty that can be enforced.', 'P'),
];
const FIRST = 'Classify the change itself, not its later effects.';
const which = sortTemplate<Factor>({
  id: 'S06.which-factor', conceptId: 'c3', difficulty: 'easy', cats: FACTORS, items: CHANGES,
  ask: 'Under which factor of PESTEL does this change come?', conventions: [FIRST],
  hints: ['What exactly has changed: those in power, money matters, people, methods, nature or the law?'],
});
const pick = pickSorted<Factor>({
  id: 'S06.pick-the-factor', conceptId: 'c3', difficulty: 'medium', cats: FACTORS, items: CHANGES,
  asks: { P: 'Which of these changes is a **political** factor?', E: 'Which of these changes is an **economic** factor?', S: 'Which of these changes is a **social** factor?', T: 'Which of these changes is a **technological** factor?', N: 'Which of these changes is an **environmental** (green) factor?', L: 'Which of these changes is a **legal** factor?' },
  conventions: [FIRST],
  hints: ['Leave the consequences aside and ask what has changed first.'],
});
const gap = missingTemplate<Factor>({
  id: 'S06.gap-in-the-scan', conceptId: 'c3', difficulty: 'complex', cats: FACTORS, items: CHANGES,
  intro: (rng) => `The planning team of ${pickFirm(rng)} has noted five changes for its PESTEL analysis:`,
  ask: 'Each change stands under a different factor. Which factor has the team left out so far?',
  conventions: [FIRST],
  hints: ['Write one letter of PESTEL beside each change.', 'Watch the pairs that are easily mixed up: political and legal, economic and social.'],
});

export const PESTEL: Fact[] = [
  fact('PESTEL analysis helps managers to find the key drivers of change.', 'PESTEL analysis tells managers which strategy to choose.', 'The headings gather and order the facts. The choice of a strategy needs a look at the firm as well.'),
  fact('The “E” that stands for environmental means green issues such as waste and climate.', 'The “E” that stands for environmental means everything outside the firm.', 'The whole outside world is called the business environment. Within PESTEL the word is used in the narrow sense.'),
  fact('An announced attitude of a government is a political factor.', 'An announced attitude of a government is a legal factor.', 'It becomes a legal factor when it turns into a rule that can be enforced.'),
  fact('One change can lead to further changes under other headings.', 'A change under one heading stays without effect on the others.', 'A drought (environmental) may raise prices (economic) and lead to an Act on water (legal).'),
  fact('Factors that matter most should be picked out from a long list.', 'All factors on the list should get the same attention.', 'Time and money are short. A few changes will decide about success or failure.'),
  fact('PESTEL factors should be studied with a view to how they will change.', 'PESTEL factors should be studied only as they were last year.', 'A strategy is made for the years to come, so the trend counts.'),
  fact('Political stability tends to encourage investors.', 'Political stability tends to frighten investors.', 'Money that is tied up for years needs rules and rulers that can be relied on.'),
  fact('A shift in the average age of the population is a social factor.', 'A shift in the average age of the population is an economic factor.', 'The size and make-up of the population, called demography, belong to the social heading.'),
  fact('PESTEL analysis deals with forces that a firm can hardly control.', 'PESTEL analysis deals with the machines and skills of a firm.', 'Own machines and skills are studied when a firm looks inside itself.'),
  fact('The key factors of a PESTEL analysis differ from industry to industry.', 'The key factors of a PESTEL analysis are the same for all industries.', 'New chips may decide the fate of a computer maker, and new birth rates that of a school.'),
  fact('A legal factor can open a market as well as close one.', 'A legal factor can only do harm to a firm.', 'A duty to wear helmets, for instance, brings buyers to the maker of helmets.'),
  fact('A list of factors is of little use until its meaning for the firm is worked out.', 'A list of factors completes the PESTEL analysis.', 'The question behind each entry is: what does it change for us, and what shall we do?'),
];
const pestelStatements = statementsTemplate({ id: 'S06.statements-on-pestel', conceptId: 'c3', difficulty: 'complex', about: 'PESTEL analysis', facts: PESTEL, hints: ['PESTEL orders broad forces outside the firm. What does it not do?'] });
const pestelTf = tfTemplate({ id: 'S06.tf-pestel', conceptId: 'c3', difficulty: 'medium', facts: PESTEL, hints: ['Think of an example for the statement, then look for one against it.'] });

// ---------------------------------------------------------------- c4

export const ECONOMY: Fact[] = [
  fact('Growth of the economy tends to ease rivalry within an industry.', 'Growth of the economy tends to sharpen rivalry within an industry.', 'When all buyers spend more, a firm can grow without taking sales from others.'),
  fact('A recession tends to sharpen rivalry within an industry.', 'A recession tends to ease rivalry within an industry.', 'Firms fight over fewer orders, often by lower prices.'),
  fact('Lower interest rates tend to make new investments more attractive.', 'Lower interest rates tend to make new investments less attractive.', 'Funds cost less, so more projects earn more than their funds cost.'),
  fact('Higher interest rates hit goods that people buy on credit.', 'Higher interest rates leave goods that people buy on credit untouched.', 'The instalment for a flat or a car goes up, and some buyers wait.'),
  fact('A weaker rupee makes goods from abroad dearer in India.', 'A weaker rupee makes goods from abroad cheaper in India.', 'More rupees must be paid for the same dollar.'),
  fact('A weaker rupee tends to help an exporter whose costs are in rupees.', 'A weaker rupee tends to harm an exporter whose costs are in rupees.', 'Each dollar earned brings more rupees, while the costs stay as they were.'),
  fact('High and unsteady inflation makes the future harder to plan.', 'High and unsteady inflation makes the future easier to plan.', 'Nobody can tell what materials, wages and prices will be when a new plant is ready.'),
  fact('Falling prices make a fixed debt heavier to bear.', 'Falling prices make a fixed debt lighter to bear.', 'The instalment stays the same, but the goods that must be sold to pay it bring in less.'),
  fact('Deflation means that the general level of prices falls.', 'Deflation means that prices rise more slowly than before.', 'If prices still rise, only more slowly, there is less inflation but no deflation.'),
  fact('The interest rate influences the cost of capital of a firm.', 'The interest rate influences only the income of banks.', 'It enters into the price of loans and into the return that owners expect.'),
  fact('A change in the exchange rate can affect a firm that never exports.', 'A change in the exchange rate can affect only firms that export.', 'Its materials may come from abroad, or it may have to compete with imported goods.'),
  fact('Growth, interest rates, exchange rates and inflation are the four macroeconomic forces usually watched first.', 'Growth, advertising, staff training and patents are the four macroeconomic forces usually watched first.', 'These four describe the whole economy. Training and advertising are decisions of single firms.'),
];
const economy = factTemplate({ id: 'S06.true-of-economic-forces', conceptId: 'c4', difficulty: 'medium', about: 'economic forces', facts: ECONOMY, hints: ['Think of growth, interest, exchange rates and prices, one at a time.'] });

export const SHOCKS: Scene[] = [
  scene('Interest rates rise by three points. Which of these firms will feel it first in the orders of its buyers?',
    'A builder whose flats are bought with bank loans', 'Buyers who depend on loans pay more each month, so some of them wait.',
    ['A salt maker who sells through village shops', 'Took all goods as equally touched by interest.', 'Salt costs little and is paid for in cash.'],
    ['A barber with regular guests in a small town', 'Overlooked how the service is paid for.', 'Nobody takes a loan for a haircut.'],
    ['A chalk maker who supplies the local schools', 'Overlooked how the goods are paid for.', 'Chalk is a small purchase out of the running budget.']),
  scene('The rupee becomes weaker against the dollar. Other things stay the same. Which of these firms gains most directly?',
    'A weaver who uses local yarn and sells in New York', 'Dollars earned bring more rupees, and the costs in rupees stay as they were.',
    ['A dealer who buys phones abroad for Indian shops', 'Took the direction the wrong way round.', 'The dealer needs more rupees for each phone.'],
    ['A dairy that buys and sells in the same district', 'Took a firm that has nothing to do with dollars.', 'Neither its costs nor its income are in foreign money.'],
    ['An airline that pays for fuel and planes in dollars', 'Saw dollars, but not on which side they stand.', 'It pays in dollars, so its costs rise.']),
  scene('The rupee becomes stronger against the dollar. Other things stay the same. Which of these firms loses most directly?',
    'A software house in Pune with clients in America', 'Each dollar that it earns brings fewer rupees, while its salaries stay the same.',
    ['A shop in Kochi that imports cameras from abroad', 'Took the direction the wrong way round.', 'The shop pays fewer rupees for each camera.'],
    ['An agency that sends Indian tourists to London', 'Forgot who pays in foreign money.', 'Trips abroad become cheaper for its customers.'],
    ['A brick works that sells within its own district', 'Took a firm that has nothing to do with dollars.', 'Its costs and its income are in rupees only.']),
  scene('Prices, and with them the sales income of most firms, fall for several years. Which of these firms suffers most?',
    'One with a large loan and fixed instalments', 'The instalments stay the same while the income that pays for them shrinks.',
    ['One without debts and with money in the bank', 'Thought that all firms suffer alike.', 'Its money buys more each year.'],
    ['One whose prices and costs fall side by side', 'Forgot to look at the gap between income and cost.', 'If both fall together, its position changes little.'],
    ['One that has lent money at a fixed instalment', 'Mixed up lender and borrower.', 'The lender receives the same sum, and it buys more.']),
  scene('A country slides into a recession, and people put off buying new cars. What is most likely to happen among car makers?',
    'They fight harder, as there are fewer buyers', 'One maker can now grow only at the cost of another.',
    ['They relax, as nobody has money for a new car', 'Took weak demand for weak rivalry.', 'Works and wages still have to be paid, so each maker needs the few orders.'],
    ['They raise prices, as each buyer counts more', 'Turned need into power.', 'Makers with idle plants tend to cut prices.'],
    ['They welcome new makers, who bring new buyers', 'Took more sellers for more buyers.', 'A shrinking market does not draw newcomers, and they would not bring demand.']),
  scene('A city grows fast, and its people eat out more and more. What is the usual effect on the rivalry of its present restaurants, before new ones open?',
    'It eases, as each can grow with the market', 'More guests come to all, so nobody has to win them from others.',
    ['It sharpens, as there is now more to be won', 'Took a larger prize for a harder fight.', 'A fight is hardest where the market does not grow.'],
    ['It is unchanged, as the number of rivals is', 'Looked at the number of rivals alone.', 'Demand matters too. The same rivals share more guests.'],
    ['It ends, as rivals now join to share guests', 'Went from less rivalry to none.', 'They remain rivals. Only the pressure is lower.']),
  scene('Prices have jumped by 4%, then 19%, then 9% in three years. Why does a board put off the plan for a new plant?',
    'Its future costs and prices can hardly be judged', 'Unsteady inflation makes estimates for later years a guess.',
    ['Its old plant gains strength when prices rise', 'Took a price for a power to produce.', 'Rising prices do not make old machines work better.'],
    ['It may not borrow while prices are on the rise', 'Made up a rule.', 'Loans are still given. Their real cost is hard to foresee.'],
    ['Its buyers stop buying when prices have risen', 'Turned a possible effect into a certain one.', 'People go on buying many goods. The trouble is that nobody can plan.']),
  scene('A plant would earn 10% a year on its cost. Loans cost 12% last year and cost 8% now. What has changed for the plant, if it is paid for by a loan?',
    'It now earns more than the loan would cost', 'A return of 10% was below the cost of 12% and is above the cost of 8%.',
    ['It now earns only 8% a year on what it costs', 'Took the cost of the loan for the return of the plant.', 'The return of the plant comes from its sales, not from the bank.'],
    ['Nothing, as 10% was the return last year too', 'Looked at the return and forgot the cost of funds.', 'What counts is the gap between the two.'],
    ['It has become dearer, as the lender gets less', 'Mixed up lender and borrower.', 'What the lender loses, the borrower saves.']),
  scene('Hotel A lives on guests from abroad, hotel B on weddings in the district. Both have prices in rupees. The rupee becomes weaker. Which one can expect more guests for this reason?',
    'Hotel A, as its guests now pay less in their money', 'For someone who earns dollars, a room at the same rupee price has become cheaper.',
    ['Hotel B, as its guests now earn more in rupees', 'Took a weaker rupee for higher wages.', 'Wages in the district do not rise because the rupee falls.'],
    ['Hotel B, as rooms in rupees now cost it less', 'Mixed up the cost of the hotel and the price for guests.', 'Its costs are in rupees and stay as they were.'],
    ['Neither, as prices in rupees have not changed', 'Forgot that guests pay in their own money.', 'The rupee price is the same, but it takes fewer dollars to pay it.']),
  scene('Firm X has large loans whose rate moves with the market. Firm Y has none. Both earn the same before interest. Market rates go up. What follows?',
    'X is left with less for new works than before', 'The interest of X rises at once and eats up profit that could be invested.',
    ['Y is left with less, as it has no loan to use', 'Took freedom from debt for a weakness here.', 'The profit of Y is not touched by its interest, since it pays none.'],
    ['X gains, as its loans are now worth much more', 'Mixed up lender and borrower.', 'Higher interest is income for the bank and a cost for X.'],
    ['Both are equally hit, as they earn the same', 'Looked at profit before interest only.', 'After interest, X has less than before and Y has not.']),
  scene('Sales of a soap maker rose by 5% in rupees. The prices of its soaps rose by 8% in the same year. What is true of the number of soaps sold?',
    'It fell, as prices rose more than the sales did', 'Sales are price times number. If sales grow less than prices, the number has fallen.',
    ['It rose by 5%, as the sales figure clearly shows', 'Took rupees for pieces.', 'A part of the growth in rupees is only the higher price.'],
    ['It rose by 13%, as both increases work together', 'Added the two rates.', 'The higher price is already contained in the sales.'],
    ['It was unchanged, as prices do not affect number', 'Left the figures unused.', 'Sales of 105 at a price of 108 mean about 97 pieces for each 100 before.']),
  scene('Growth of an economy goes down from 8% last year to 5% this year. What does this say?',
    'The economy still grows, but more slowly', 'A growth of 5% is an increase. Only the speed has gone down.',
    ['The economy is 3% smaller than last year', 'Took a fall in the rate for a fall in the amount.', 'It would be smaller only if the rate were below zero.'],
    ['The price level went down by 3% this year', 'Mixed up output and prices.', 'The figures speak of growth. They say nothing of prices.'],
    ['The country is in a recession for a year', 'Took slower growth for a decline.', 'In a recession the output shrinks. Here it has grown by 5%.']),
];
const shocks = sceneTemplate({ id: 'S06.economic-shock-scenes', conceptId: 'c4', difficulty: 'medium', scenes: SHOCKS, hints: ['Who pays, in which money, and with whose funds?'] });

const lakh = (n: number) => rupees(n);
const exposure = computedTextTemplate({
  id: 'S06.exchange-rate-and-profit',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const sell = 1000 * rng.int(20, 90);
    const buy = 1000 * rng.int(10, 80);
    const from = rng.int(80, 90);
    const step = rng.pick([-3, -2, 2, 3, 4]);
    const net = sell - buy;
    if (Math.abs(net) < 5000 || Math.abs(net) > 40000) return null;
    const change = net * step;
    const word = (n: number) => `Profit ${n > 0 ? 'rises' : 'falls'} by ${lakh(Math.abs(n))}`;
    const [ofSales, ofBuying] = [sell * step, -buy * step];
    const firm = pickFirm(rng);
    if (new Set([change, -change, ofSales, ofBuying, (sell + buy) * step].map(Math.abs)).size < 4) return null;
    return {
      text: `Each month ${firm} is paid $ ${sell.toLocaleString('en-US')} by buyers abroad and pays $ ${buy.toLocaleString('en-US')} to suppliers abroad. The dollar moves from ₹ ${from} to ₹ ${from + step}. What does this do to the profit of a month?`,
      conventions: ['The dollar amounts and all costs in rupees stay as they are.'],
      hints: ['What is left of the dollars after the suppliers have been paid?', step > 0 ? 'The dollar has become dearer: the rupee is weaker.' : 'The dollar has become cheaper: the rupee is stronger.'],
      working: [
        { title: net > 0 ? 'Dollars left over' : 'Dollars to be bought', text: `$ ${Math.max(sell, buy).toLocaleString('en-US')} − $ ${Math.min(sell, buy).toLocaleString('en-US')} = $ ${Math.abs(net).toLocaleString('en-US')}` },
        { title: 'Change for each dollar', text: `₹ ${Math.abs(step)} ${step > 0 ? 'more' : 'less'}` },
        { title: 'Effect on profit', text: `${Math.abs(net).toLocaleString('en-US')} × ₹ ${Math.abs(step)} = ${lakh(Math.abs(change))} ${change > 0 ? 'gain' : 'loss'}` },
      ],
      explanation: `${word(change)}. The firm ${net > 0 ? 'earns more dollars than it spends, so it gains from a dearer dollar and loses from a cheaper one' : 'spends more dollars than it earns, so it loses from a dearer dollar and gains from a cheaper one'}.`,
      correct: word(change),
      errors: [
        err(word(-change), 'Turned the direction round.', net > 0 ? 'The firm has dollars to sell. It gains when the dollar becomes dearer.' : 'The firm has to buy dollars. It loses when the dollar becomes dearer.', true),
        err(word(ofSales), 'Counted the sales abroad alone.', 'The payments to suppliers abroad change as well, and they work the other way.'),
        err(word(ofBuying), 'Counted the purchases abroad alone.', 'The payments from buyers abroad change as well, and they work the other way.'),
      ],
    };
  },
  check(q) {
    const m = /is paid \$ ([\d,]+) .* pays \$ ([\d,]+) .* from ₹ (\d+) to ₹ (\d+)/.exec(q.prompt.text);
    if (!m) return '';
    const [a, b, c, d] = m.slice(1).map((x) => Number(x.replace(/,/g, ''))) as [number, number, number, number];
    const gain = a * d - b * d - (a * c - b * c);
    return `Profit ${gain > 0 ? 'rises' : 'falls'} by ${rupees(Math.abs(gain))}`;
  },
});

// ---------------------------------------------------------------- c5

export const DRIVERS: Fact[] = [
  fact('A key driver of change is a factor that can decide whether a strategy succeeds or fails.', 'A key driver of change is any factor that appears on a PESTEL list.', 'The list is long. Only the few entries with a high impact are key drivers.'),
  fact('Key drivers differ from one industry to another.', 'Key drivers are the same in every industry.', 'An ageing population drives change in hospitals, and new chips drive it in computers.'),
  fact('A key driver is judged by its effect on the firm and its industry.', 'A key driver is judged by how often it is in the news.', 'What fills the papers may hardly touch the firm.'),
  fact('Key drivers should be dealt with before less important factors.', 'Key drivers should wait until the less important factors are settled.', 'Time and money go first to what may decide about the future.'),
  fact('A technological change can be the key driver for a computer maker.', 'A technological change is never the key driver for a computer maker.', 'New methods can make its present goods worthless within a few years.'),
  fact('A change in laws or in public funds is often a key driver for a public body.', 'Laws and public funds hardly matter to a public body.', 'Its tasks and its money are both settled by those who govern.'),
  fact('A key driver may be an opportunity.', 'A key driver is always a threat.', 'The word speaks of the size of the effect and not of its direction.'),
  fact('Several factors together may drive the change in an industry.', 'An industry has exactly one key driver.', 'New habits and new methods, for example, may push in the same direction.'),
  fact('A factor of small effect today may become a key driver later.', 'A factor of small effect today can be struck off the list for good.', 'The surroundings go on changing, so the list has to be looked at again.'),
  fact('Key drivers can be used to build scenarios.', 'Key drivers can be used only after all scenarios are finished.', 'A scenario asks what happens if a main driver takes one course or another.'),
  fact('Finding key drivers helps managers to concentrate on what matters.', 'Finding key drivers makes the list of factors longer.', 'It cuts a long list down to a few points.'),
  fact('The same factor can be a key driver for one firm and unimportant for another.', 'A factor that is a key driver for one firm is a key driver for all.', 'Shorter winters decide the fate of a ski hotel and hardly touch a bank.'),
];
const drivers = factTemplate({ id: 'S06.true-of-key-drivers', conceptId: 'c5', difficulty: 'easy', about: 'key drivers of change', facts: DRIVERS, hints: ['Few in number, high in impact, different for each industry.'] });

const SMALL = 'Took a change with a small effect for a decisive one.';
const driver = (firm: string, right: string, why: string, ...others: [readonly [string, string], readonly [string, string], readonly [string, string]]): Scene =>
  scene(`${firm} Which of these changes is its **key driver**?`, right, why, ...(others.map(([t, w]) => [t, SMALL, w] as const) as [readonly [string, string, string], readonly [string, string, string], readonly [string, string, string]]));
export const KEY: Scene[] = [
  driver('A firm brings television into homes by cable.', 'Homes get fast internet and watch films there', 'It may take away the reason for having a cable at all.', ['The fee for its office space goes up by 3%', 'It costs a little money but does not touch the reason why people subscribe.'], ['A new rule asks for larger print on its bills', 'New bills are quickly printed.'], ['Its fitters prefer to start work an hour later', 'Working hours can be arranged within the firm.']),
  driver('A trust runs homes for old people.', 'The number of people above seventy will double', 'It decides how many homes will be needed for decades.', ['The price of bed linen goes up by a tenth', 'It is a small item in the budget.'], ['A new kind of door lock comes on the market', 'Locks can be changed, and demand for places stays the same.'], ['Families now ask for a letter each month', 'A letter takes little time, and it does not change the number of places needed.']),
  driver('A works makes machines for coal mines only.', 'Many countries plan to end the use of coal', 'Without mines there are no buyers for its machines.', ['The price of its paint goes up by a quarter', 'Paint is a small part of the cost of a mining machine.'], ['Fees for trade fairs have gone up by a tenth', 'Fairs are a small part of its cost.'], ['More of its clerks wish to work from home', 'That can be arranged and has no effect on sales.']),
  driver('An institute prepares students for one state entrance test.', 'The state plans to drop the entrance test', 'If the test goes, the whole demand for its courses goes.', ['Rent for its two halls goes up by a little', 'Higher rent cuts profit but leaves the demand as it is.'], ['Learners prefer lessons in the early evening', 'The timetable can be moved.'], ['A new tax rule asks for bills in another form', 'The office can change its bills within a day.']),
  driver('A tannery sells nearly all its leather to one region abroad.', 'That region plans to ban the tanning salts it uses', 'The ban would close almost its whole market.', ['The wages of its office staff rise by a tenth', 'Office wages are a small share of the cost of leather.'], ['Its bank asks for a report each quarter', 'It is a small change in office work.'], ['The price of packing material goes up by 8%', 'Packing is a small share of the cost.']),
  driver('A hotel in the hills lives on guests who come to ski.', 'Snow lies for fewer weeks from year to year', 'Without snow, its guests have no reason to come.', ['Its kitchen may no longer use plastic straws', 'Paper straws solve the matter in a day.'], ['Bed sheets have become a little dearer', 'It is a small part of the cost of a room.'], ['Guests like to pay by phone', 'A new device at the desk is enough.']),
  driver('A firm sells diesel pumps to farmers.', 'The state pays half the price of solar pumps', 'Farmers can now get a rival kind of pump far more cheaply, and it needs no fuel.', ['Its dealers want a price list in three languages', 'The list is soon printed.'], ['The rent of its showroom goes up by 4%', 'It is one small cost among many.'], ['Farmers now like to order by phone', 'Orders can be taken in another way, and the demand stays the same.']),
  driver('A mill makes nothing but school notebooks.', 'Schools change over from paper to tablets', 'Pupils who write on a screen need no notebooks.', ['Shops ask for deliveries in smaller lots', 'It costs a little more for each trip, but the demand is there.'], ['The price of binding thread rises by a tenth', 'Thread is a tiny part of the cost.'], ['A rule asks for a second fire door in the store', 'One door is built once.']),
  driver('A works makes copies of well-known medicines once their patents end.', 'Patents on ten large medicines are about to end', 'Ten large markets will open to it at the same time.', ['A new rule asks for larger letters on each box', 'Boxes are easily printed anew.'], ['Chemists like smaller packets than before', 'The packing line can be set to another size.'], ['The rent of its head office goes up by a tenth', 'It is a small cost beside that of making medicines.']),
  driver('A bureau translates business letters by hand.', 'Free software translates a letter in a second', 'Clients can get at once, and for nothing, what the bureau sells.', ['Clients like to pay their bills once a quarter', 'The money comes later, but it does come.'], ['The rent of its two rooms rises by a twentieth', 'It cuts the profit a little and leaves the demand as it is.'], ['A new rule makes it keep letters for eight years', 'It needs a few more shelves or some storage.']),
  driver('A fertiliser works uses gas that the state sells to it far below cost.', 'The state thinks of ending the cheap price of gas', 'Its costs could rise so much that it can no longer compete.', ['The price of its bags goes up by a twentieth', 'Bags are a small cost beside gas.'], ['A new rule asks for a safety course once a year', 'A course takes a day and costs little.'], ['Farmers like bags with handles a little better', 'It may bring a few more sales, no more.']),
  driver('A firm lets out large halls for weddings.', 'Couples choose small parties at home', 'Fewer large weddings mean fewer bookings for every hall.', ['Guests now expect a place to charge phones', 'A few sockets are enough.'], ['The fee for its music licence goes up', 'It is a small amount beside the rent of a hall.'], ['One of its six caterers gives up the trade', 'Five others are left, and new ones can be found.']),
  driver('A chain of workshops repairs petrol engines.', 'Most new cars will soon run on electric power', 'Cars without a petrol engine never need such a repair.', ['Used oil must now be handed in once a month', 'It is one more trip and does not touch the demand.'], ['Its customers like to get a message by phone', 'It is a small service that is easily added.'], ['Hand tools have become a twentieth dearer', 'Tools last for years and are a small cost.']),
];
const key = sceneTemplate({ id: 'S06.find-the-key-driver', conceptId: 'c5', difficulty: 'medium', scenes: KEY, hints: ['Which change could take the buyers away, bring many new ones, or upset the whole cost?'] });

// ---------------------------------------------------------------- c6

export const SCENARIOS: Fact[] = [
  fact('A scenario describes one possible future in some detail.', 'A scenario describes the future that will certainly come.', 'Several scenarios are written because nobody knows which one will come true.'),
  fact('Scenarios are built on the key drivers whose course is uncertain.', 'Scenarios are built on factors whose course is already sure.', 'What is sure is the same in all futures and can simply be planned for.'),
  fact('Scenarios ask how a strategy would have to change in different futures.', 'Scenarios ask who was to blame for the last bad year.', 'They look forward: would our strategy still work if this future came?'),
  fact('A set of scenarios usually has more than one possible future.', 'A set of scenarios consists of one future only.', 'With one picture alone, a firm would be back at a single forecast.'),
  fact('Scenarios suit an environment that is hard to predict.', 'Scenarios suit an environment in which nothing changes.', 'If all went on as before, a simple extension of past figures would do.'),
  fact('PESTEL analysis supplies material for scenarios.', 'PESTEL analysis can start only when the scenarios are ready.', 'First the forces are gathered, then the main ones are combined into pictures of the future.'),
  fact('A strategy that works in several scenarios is safer than one that needs a certain scenario.', 'A strategy that needs one certain scenario is safer than one that works in several.', 'Nobody knows in advance which scenario will come.'),
  fact('A good scenario fits together without contradictions.', 'A good scenario may join events that cannot happen together.', 'A picture that contradicts itself does not help anyone to think a strategy through.'),
  fact('Scenarios help managers to question what they take for granted.', 'Scenarios help managers to avoid questions about their beliefs.', 'To picture another future, one must ask what would happen if a firm belief turned out wrong.'),
  fact('A scenario can be unfavourable to the firm.', 'A scenario should show only futures that the firm likes.', 'It is the unpleasant future for which a firm needs a plan most.'),
  fact('Early signs can show towards which scenario the world is moving.', 'Nobody can see signs of a scenario before it is complete.', 'A firm can choose some figures in advance and watch them, such as sales of a new kind of car.'),
  fact('Scenarios are a help in choosing a strategy.', 'Scenarios take the choice of a strategy away from managers.', 'They show what may happen. What the firm does about it remains a decision.'),
];
const scenarios = factTemplate({ id: 'S06.true-of-scenarios', conceptId: 'c6', difficulty: 'medium', about: 'scenarios', facts: SCENARIOS, hints: ['Several possible futures, built on what is both important and uncertain.'] });

const TOPICS = ['Price of crude oil', 'Taste for organic food', 'Speed of 6G networks', 'Result of trade talks', 'Water supply', 'Cost of home loans', 'Number of school leavers', 'Rules on packaging', 'Price of cotton', 'Demand from the Gulf', 'Life of batteries', 'Fashion for handmade goods'] as const;
const HIGH = 7;
const base = computedTextTemplate({
  id: 'S06.driver-for-the-scenarios',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [right, sure, vague, middle, low] = rng.shuffle(TOPICS).slice(0, 5) as [string, string, string, string, string];
    // Impact and uncertainty out of 10. Only `right` reaches 7 in both.
    const r = [rng.int(7, 8), rng.int(7, 8)] as const;
    const marks: Record<string, readonly [number, number]> = {
      [right]: r,
      [sure]: [r[0] + rng.int(1, 2) > 10 ? 10 : r[0] + rng.int(1, 2), rng.int(1, 4)],
      [vague]: [rng.int(1, 4), r[1] + rng.int(1, 2) > 10 ? 10 : r[1] + rng.int(1, 2)],
      [middle]: [6, 6],
      [low]: [rng.int(2, 4), rng.int(2, 4)],
    };
    const order = rng.shuffle(Object.keys(marks));
    const by = (nm: string) => marks[nm] as readonly [number, number];
    return {
      text: `${pickFirm(rng)} has scored five factors from 1 (low) to 10 (high). It counts a score of ${HIGH} or more as high. On which factor should it build its scenarios?`,
      tables: [table(['Factor', 'Impact on the firm', 'Uncertainty of its course'], order.map((nm) => [nm, ...by(nm).map(String)]))],
      conventions: ['Scenarios are built on factors that are high in both respects.'],
      hints: ['Strike out all factors with a low impact first.', 'Which of the others may go one way or another?'],
      working: order.map((nm) => {
        const [i, u] = by(nm);
        return { title: nm, text: i >= HIGH && u >= HIGH ? 'High impact and uncertain: build scenarios on it' : i >= HIGH ? 'High impact, but its course is fairly sure: plan for it in every scenario' : u >= HIGH ? 'Uncertain, but it hardly touches the firm: only watch it' : 'Below the mark in both respects' };
      }),
      explanation: `${right}. It matters much, and nobody knows how it will go. For such a factor it is worth thinking through different futures.`,
      correct: right,
      errors: [
        err(sure, 'Chose the factor with the highest impact.', 'Its impact is high, but its course is fairly sure. It belongs in the plan itself, whichever scenario comes.', true),
        err(vague, 'Chose the factor with the highest uncertainty.', 'Its course is open, but it hardly touches the firm.'),
        err(middle, 'Chose the factor in the middle on both counts.', `Scores of 6 stay below the mark of ${HIGH}.`),
      ],
    };
  },
  check(q) {
    const both = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => Number(r[1]) >= 7 && Number(r[2]) >= 7);
    return both.length === 1 ? (both[0]?.[0] ?? '') : '';
  },
});

export const factorTemplates: Template[] = atTwoMarks([which, pick, gap, pestelStatements, pestelTf, economy, shocks, exposure, drivers, key, scenarios, base]);
