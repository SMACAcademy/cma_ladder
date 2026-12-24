/** N16 word templates: kinds of forecast, what a forecast can and cannot do, the four methods for the season, and how results are read. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N16.shared';

const kinds = classifyTemplate({
  id: 'N16.which-kind-of-forecast',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: 'Which kind of business forecast is this?',
  hints: ['Is it about the whole economy, about what the firm sells, about what it spends, or about the money it can use?'],
  cats: {
    general: { label: 'General business forecast', means: 'A general business forecast looks at the climate in which all firms of a market work.' },
    sales: { label: 'Sales forecast', means: 'A sales forecast estimates what the firm itself will sell in a coming period.' },
    cost: { label: 'Accounting forecast of costs', means: 'An accounting forecast estimates the costs that the firm will have, such as material, wages and rent.' },
    capital: { label: 'Capital forecast', means: 'A capital forecast estimates the funds that will be at hand: cash, credit lines, receipts from customers and new investment.' },
  },
  items: [
    item('A maker of lifts asks how much will be built in the country in the next three years, whoever supplies the lifts.', 'general', 'sales', 'It asks about the whole building trade and not about the firm’s own orders.'),
    item('An exporter studies how an election abroad may change trade in the next year.', 'general', 'capital', 'The question is about the surroundings in which every exporter works.'),
    item('A tile maker estimates how a new building law will affect all makers of tiles.', 'general', 'cost', 'The whole trade is looked at.'),
    item('A bank watches prices, interest rates and jobs to judge how trade in its state will develop.', 'general', 'capital', 'These figures describe the economy. They do not say how much money the bank itself will have.'),
    item('A pen maker estimates from its order books how many pens it will sell in the next quarter.', 'sales', 'general', 'It is about the firm’s own sales in the next quarter.'),
    item('A bakery works out the revenue it can expect from each of its five shops next month.', 'sales', 'capital', 'Expected revenue by shop is a forecast of sales. Cash in hand is another matter.'),
    item('A cinema uses the tickets of three years to estimate how many seats will be filled during the holidays.', 'sales', 'general', 'Past tickets of the house itself lead to its future tickets.'),
    item('A juice maker estimates what mangoes will cost in May, when they are cheapest, and in September.', 'cost', 'sales', 'The price of a material decides what the firm will spend.'),
    item('A mill estimates its power bill for the coming year from the planned machine hours.', 'cost', 'capital', 'Power is a running cost of the mill.'),
    item('A courier firm works out what fuel, drivers and vehicle insurance will take next year.', 'cost', 'capital', 'All three are costs of running the business.'),
    item('Before it buys a rival, a firm estimates its cash, its unused bank limits and what customers will have paid by June.', 'capital', 'cost', 'It adds up the funds that will be at hand on a date.'),
    item('A start-up asks how long its savings and the promised money of an investor will last.', 'capital', 'general', 'The question is how much money can be used, and until when.'),
    item('A shipyard estimates whether its reserves and loans will be enough for a new dock in two years.', 'capital', 'cost', 'It is about the money that is available, and not about the running costs of the yard.'),
    item('A hotel group checks which funds it can raise for ten new houses, from profits, shares and loans.', 'capital', 'sales', 'It looks for money to grow with. Guests and room rates are not asked about.'),
  ],
});

const ABOUT: Fact[] = [
  fact('A forecast says what is likely to happen, and a target says what the firm wants to reach.', 'A forecast and a sales target are two names for the same figure.', 'A target may be set above the forecast on purpose. Then the firm must do something to close the gap.'),
  fact('A forecast rests on the view that the causes of the past will go on.', 'A forecast from past figures already allows for changes that nobody has seen yet.', 'A new law or a new rival leaves no trace in old figures.'),
  fact('After the period, the forecast is compared with what really happened.', 'Once the period is over, its forecast has no more use.', 'The errors show whether the method still fits and how large a reserve is needed.'),
  fact('A new firm without past figures must begin with judgement and surveys.', 'A new firm should wait with any forecast until it has figures of three years.', 'It needs plans from the first day. People who know the market can give a first estimate.'),
  fact('The errors of single articles partly cancel out in the forecast of the whole group.', 'The forecast of a single article is as a rule safer than that of the whole group.', 'What one article sells too little, another often sells too much.'),
  fact('More accuracy costs more time and money, so a method must be worth its price.', 'The most accurate method is the best one, whatever it costs.', 'For a cheap screw, a rough forecast is enough. For a power plant, it is not.'),
  fact('A demand forecast asks what the market will want, and a sales forecast what the firm can sell of it.', 'Demand forecast and sales forecast give the same number of units for each firm.', 'Capacity, price and rivals decide which part of the demand a firm gets.'),
  fact('Data must be checked before they are used, as old records may hold mistakes.', 'Recorded sales need no check, because they have really happened.', 'Returns, double entries and months without stock can hide the true demand.'),
  fact('Months in which goods were sold out show less than the true demand.', 'The sales of a month in which goods were sold out show the demand exactly.', 'Customers who found an empty shelf are not in the sales figures.'),
  fact('A forecast that is given as a range tells the reader how sure it is.', 'A forecast must be one exact figure, or it cannot be used for a plan.', 'A range lets the planner prepare for a good and for a bad case.'),
  fact('The nearer the period, the smaller the usual error of a forecast.', 'Forecasts for many years ahead are more exact than those for the next month.', 'The further ahead, the more can change.'),
  fact('Wishes of managers can push a forecast up or down.', 'A figure that comes out of a computer cannot be biased.', 'People choose the data, the method and the corrections, and wishes can slip in.'),
];
const about = factTemplate({ id: 'N16.true-about-forecasting', conceptId: 'c1', difficulty: 'medium', about: 'business forecasting', facts: ABOUT, hints: ['Think of what a forecast is made from, and of who uses it.'] });

const seasons = classifyTemplate({
  id: 'N16.which-method-for-the-season',
  conceptId: 'c5',
  difficulty: 'medium',
  ask: 'Which method for seasonal figures is at work?',
  hints: ['With what is the quarter compared: with all quarters, with its neighbours, with a line, or with the quarter before?'],
  cats: {
    simple: { label: 'Simple averages', means: 'The method of simple averages compares the average of a quarter with the average of all quarters. It has no trend figure.' },
    moving: { label: 'Moving averages', means: 'The method of moving averages compares each figure with the centred average of the periods around it.' },
    trend: { label: 'Ratio to trend', means: 'The ratio-to-trend method compares each figure with the value of a fitted line or curve.' },
    link: { label: 'Link relatives', means: 'The method of link relatives compares each figure with that of the period just before it.' },
  },
  items: [
    item('All first quarters are averaged, then all second quarters and so on. Each result is divided by the average of the whole table.', 'simple', 'moving', 'Averages of the quarters are compared with one grand average. No trend is worked out.'),
    item('A shop has the same level of sales year after year. It adds up the five Junes, divides by five, and compares this with an average month.', 'simple', 'trend', 'Without a trend, plain averages are enough.'),
    item('The planner says, “This way is quick, but if sales grow strongly, it makes the last quarters look too good.”', 'simple', 'link', 'Growth within the year stays in plain averages, and the later quarters gain from it.'),
    item('Each quarter is divided by the mean of two four-quarter averages that lie on either side of it.', 'moving', 'trend', 'The mean of two neighbouring four-quarter averages is a centred moving average.'),
    item('The first two and the last two quarters of the table get no percentage, as they have too few neighbours.', 'moving', 'link', 'Centred averages of four quarters are missing for two quarters at each end.'),
    item('The trend bends in the middle of the series. The planner lets the averages of four neighbouring quarters follow the bend.', 'moving', 'trend', 'Averages of neighbours follow a bend without any equation.'),
    item('A least-squares line gives a value for each quarter. The sales are then stated in per cent of these values.', 'trend', 'moving', 'The base is the value of a fitted line.'),
    item('The percentages exist for every quarter, also for the first and the last, because the base comes from an equation.', 'trend', 'moving', 'A line has a value in each period, so nothing is lost at the ends.'),
    item('The planner warns, “If the line fits badly, its misfit goes straight into my seasonal indices.”', 'trend', 'simple', 'The base is a line, so a poor line spoils the indices.'),
    item('Each quarter is stated in per cent of the quarter before it, and the first quarter of the table gets no figure.', 'link', 'trend', 'The first quarter has no quarter before it.'),
    item('Beginning with 100, the planner multiplies from quarter to quarter. After a year, the figure is 108 and not 100, so 2, 4, 6 and 8 are taken off.', 'link', 'simple', 'A chain is built and its drift is taken out in equal steps.'),
    item('The average for October to December is 140, which means 40% more than from July to September.', 'link', 'simple', 'The base is the quarter just before.'),
  ],
});

const READING: Scene[] = [
  {
    stem: 'A maker of kites sells most in January. In February, sales fall by 60%, and the owner wants to dismiss the sales head. The index of January is 250%, that of February 100%. What do the figures say?',
    correct: 'The fall is just what the season explains',
    why: 'From 250 to 100 is a fall of 60%. Without the season, sales have not changed.',
    wrong: [err('Business has fallen by 60%', 'Read a season as a trend.', 'January is a festival month each year. A fall after it comes every time.', true), err('Business has even grown by 60%', 'Turned the season round.', 'Without the season, both months stand for the same level.'), err('Nothing can be said about two months', 'Gave up too early.', 'With the season taken out, the two months can be compared.')],
  },
  {
    stem: 'A trend line was fitted to sales of ten years. It misses the last three years by −6%, −9% and −13%. What is the best reading?',
    correct: 'The old trend no longer holds',
    why: 'Three errors in a row have the same sign and grow. Chance would scatter them around nil.',
    wrong: [err('Three bad years are pure chance', 'Expected chance to have a direction.', 'Chance gives plus and minus. Here all three point down, and each more than the last.', true), err('The seasonal indices are wrong', 'Blamed the season for yearly figures.', 'Yearly totals hold no season.'), err('The line should be followed all the more', 'Trusted the line more than the facts.', 'A method is judged by its errors, and these grow.')],
  },
  {
    stem: 'A planner has only one year of quarterly sales and wants seasonal indices. In that year, the works stood still from July to August because of a flood. What should the planner say?',
    correct: 'One year cannot tell season from accident',
    why: 'The low quarter comes from a flood. Only several years show what comes back each year.',
    wrong: [err('Four quarters give four indices, so all is well', 'Took one year for a pattern.', 'An index is an average over years. One flood would become a rule.', true), err('The flood makes no difference to the indices', 'Overlooked the accident.', 'The third quarter of the table is far too low, and the others look too high.'), err('The flood is part of the trend', 'Mixed up two parts of a series.', 'A flood is an irregular event. A trend runs over years.')],
  },
  {
    stem: 'In a year of growth, a firm finds its indices by simple averages: 88, 96, 104 and 112. The goods are kitchen salt, which people use evenly all year. What has probably happened?',
    correct: 'Growth within the year looks like a season',
    why: 'Each quarter sells more than the last one because the firm grows. Simple averages leave this in the indices.',
    wrong: [err('Salt sells best from January to March', 'Believed the indices.', 'Nothing in the use of salt explains this. Equal steps of 8 look like growth.', true), err('The four indices must be brought to 100', 'Mixed up sum and average.', 'They add to 400 already, and their average is 100.'), err('The firm must use one year only', 'Chose fewer data.', 'With one year, chance would come on top.')],
  },
  {
    stem: 'A clinic forecasts patients for each month. Over a year, the errors add up to nearly nil. Yet on most days, there are too many or too few nurses. What does the clinic overlook?',
    correct: 'The size of the errors without their signs',
    why: 'A sum near nil shows only that there is no lean to one side. The single errors can still be large.',
    wrong: [err('Nothing: the forecasts are exact', 'Took a sum of nil for exact forecasts.', 'Plus and minus cancel out in a sum, but not in a ward.', true), err('The trend of the errors', 'Looked for a direction.', 'A sum near nil gives no sign of a lean to one side.'), err('The cost of the forecasts', 'Named something that is not in the case.', 'The trouble lies in the size of the errors.')],
  },
  {
    stem: 'Orders of a tractor maker rise and fall in waves of about six years. The planner smooths yearly orders with a three-year average and still sees the waves. Why?',
    correct: 'The average is shorter than the wave',
    why: 'An average removes a wave only if it covers the whole of it, high and low years alike.',
    wrong: [err('The average is not centred', 'Asked for centring with an odd number.', 'An average of three years stands on the middle year already.', true), err('Waves of six years are a season', 'Mixed up cycle and season.', 'A season comes back within a year.'), err('Moving averages work for months only', 'Limited the method.', 'They work for any period, if the length fits.')],
  },
  {
    stem: 'A travel agency multiplies its trend by the seasonal index and gets 900 bookings for May. A strike of airline crews is announced for the whole of May. What should the planner do?',
    correct: 'Correct the figure by judgement, and note why',
    why: 'The strike is not in the past figures. Someone who knows the trade must estimate its effect, and the reason must be on paper.',
    wrong: [err('Keep 900, as the method must not be touched', 'Took the method for the truth.', 'A method can only repeat the past. This strike is new.', true), err('Lower the seasonal index of May for all years', 'Made an accident part of the season.', 'Next May will probably have no strike.'), err('Give up forecasting for this year', 'Threw everything away.', 'The other months can still be forecast.')],
  },
  {
    stem: 'A forecast for 2030 uses a straight line through the years 2020 to 2025, in which a new kind of battery came to market. A trainee calls the result safe, as the line fits well. What is the best objection?',
    correct: 'A young market will not grow evenly for long',
    why: 'New goods first grow fast, and growth slows when most buyers have them. A line through the first years does not know this.',
    wrong: [err('A line may never be used beyond its last year', 'Forbade all forecasts.', 'Every forecast goes beyond the data. The question is how far, and in what kind of market.', true), err('Six years cannot be coded, as six is even', 'Named a problem that does not exist.', 'With an even number, x is counted in half-years.'), err('A good fit shows that the line is wrong', 'Turned the facts round.', 'A good fit is welcome. It just says nothing about new conditions.')],
  },
  {
    stem: 'A dairy uses the additive model. When it was small, July lay 200 litres a day above the trend, and it still adds 200 now that it sells ten times as much. The forecasts for July are always too low. What should change?',
    correct: 'The season should be multiplied',
    why: 'The July peak has grown with the business. A fixed amount cannot follow it, and an index can.',
    wrong: [err('The trend should be raised in all months', 'Blamed the trend.', 'Only July is too low, so the trend is not the cause.', true), err('The 200 litres should be left out', 'Went the wrong way.', 'The forecast for July would be even lower.'), err('July should be forecast by the average of the year', 'Dropped the season.', 'July lies above the average each year.')],
  },
  {
    stem: 'After a price cut in March, sales without the season rise by 9%. The owner of a paint shop says that the cut has worked. A rival burnt down in the same month. What follows?',
    correct: 'Part of the rise may come from the fire',
    why: 'Taking the season out leaves everything else in: the price cut, the lost rival and chance.',
    wrong: [err('The price cut brought the whole 9%', 'Took what follows for the effect.', 'Two things happened in the same month. The figures cannot tell them apart.', true), err('The season brought the 9%', 'Used the season twice.', 'The season has been taken out already.'), err('The price cut had no effect', 'Went too far the other way.', 'It may have had some effect. Nobody knows how much.')],
  },
  {
    stem: 'Method A misses the monthly sales of a sugar mill by 5% on average, and those of its small sweet shop by 40%. The head of the mill wants one rule for safety stock in both. What is the best advice?',
    correct: 'Tie the safety stock to the error of each',
    why: 'Where forecasts miss by more, a larger cushion is needed in relation to sales.',
    wrong: [err('Give both the same percentage of sales', 'Ignored how well each is forecast.', 'The shop would often run out, and the mill would hold too much.', true), err('Hold no safety stock, as 5% is small', 'Looked at the mill only.', 'Even 5% can empty a store, and the shop is off by 40%.'), err('Add up both errors and use 45% for both', 'Added averages of different things.', 'The sum fits neither the mill nor the shop.')],
  },
  {
    stem: 'A shop reports 1,200 umbrellas sold in July, a new low. For ten days of July, umbrellas were sold out. Next year’s stock is planned from this figure. What is wrong?',
    correct: 'Sales were held down by empty shelves',
    why: 'Umbrellas that nobody could buy do not show in the sales. Demand was higher than 1,200.',
    wrong: [err('Nothing, as sales are facts', 'Took sales for demand.', 'They are facts about what was sold, and not about what was wanted.', true), err('July should be left out of all records', 'Threw a whole month away.', 'The days with stock still show the demand.'), err('The seasonal index of July must be lowered', 'Made the shortage a rule.', 'The index would then lead to a shortage again.')],
  },
];
const reading = sceneTemplate({ id: 'N16.what-do-the-figures-say', conceptId: 'c7', difficulty: 'medium', scenes: READING, hints: ['Ask which part of the series explains the figure: trend, season, cycle or accident.'] });

const RULES: Fact[] = [
  fact('To take the season out in the multiplicative model, the sales are divided by the index.', 'To take the season out in the multiplicative model, the index is subtracted from the sales.', 'Here the index is a factor. Subtraction belongs to the additive model.'),
  fact('To take the season out in the additive model, the seasonal amount is subtracted with its own sign.', 'To take a season of −30 units out in the additive model, 30 units are subtracted.', 'Taking off −30 means adding 30. A weak quarter looks stronger without its season.'),
  fact('A centred average of four quarters weights five quarters with 1, 2, 2, 2 and 1.', 'A centred average of four quarters gives five quarters the same weight.', 'Two neighbouring averages share three quarters, which count twice. The two at the ends count once.'),
  fact('With an even number of years, x is counted in half-years, so the slope belongs to half a year.', 'With an even number of years, the slope of the coded line is the growth of a whole year.', 'The codes −1 and 1 lie one year apart, and that is two steps.'),
  fact('A moving average that covers a whole year removes a season within the year.', 'A moving average of three quarters removes the season of quarterly sales.', 'Only a full year holds each season once. Three quarters always leave one out.'),
  fact('The multiplicative model suits a season that grows with the business.', 'The additive model suits a season that grows with the business.', 'An added amount stays the same. A percentage grows with the trend.'),
  fact('A line fitted by least squares gives the lowest sum of squared errors of all straight lines.', 'A line fitted by least squares passes through each of the figures.', 'It passes between them. What it makes small is the sum of the squared distances.'),
  fact('With link relatives, the trend shows as a drift of the chain after one year.', 'With link relatives, the chain comes back to 100 after a year even if sales grow.', 'If sales grow, the same quarter stands higher a year later. This drift is taken out.'),
  fact('If a yearly line is turned into quarters, its slope is divided by 16.', 'If a yearly line is turned into quarters, constant and slope are both divided by 4.', 'A quarter sells a fourth, and it also moves on by a fourth of a year. So the slope is divided by 4 twice.'),
  fact('Figures without the season still hold trend, cycle and chance.', 'Figures without the season show the trend and nothing else.', 'Only one part has been taken out. A flood or a boom is still in the figure.'),
  fact('The mean absolute percentage error can compare goods that are counted in different units.', 'The mean absolute deviation can compare tonnes of steel with pairs of shoes.', 'The deviation carries the unit of the goods. A percentage has none.'),
  fact('Semi-averages need no equation, but one odd year can turn the whole line.', 'Semi-averages are not moved by one odd year.', 'Each half gives one average. A single very high or low year pulls it.'),
];
const tf = tfTemplate({ id: 'N16.tf-methods', conceptId: 'c6', difficulty: 'medium', facts: RULES, hints: ['Try the statement on a small example.'] });
const statements = statementsTemplate({ id: 'N16.three-statements-on-series', conceptId: 'c5', difficulty: 'complex', about: 'trend and season', facts: RULES, hints: ['Judge each statement alone. A small example helps.'] });

const terms = matchTemplate({
  id: 'N16.match-the-terms',
  conceptId: 'c1',
  difficulty: 'medium',
  intro: 'Match each term of forecasting with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Which of the terms belong to the trend, and which to the season?'],
  pairs: [
    ['Coded time', 'Numbers for the periods that add up to nil'],
    ['Semi-average', 'The mean of one half of the series'],
    ['Centring', 'Averaging two neighbouring averages of an even number of periods'],
    ['Deseasonalised figure', 'A figure from which the season has been taken out'],
    ['Link relative', 'A figure in per cent of the period just before'],
    ['Chain relative', 'A figure in per cent of the first season of the chain'],
    ['Secular trend', 'The slow movement of a series over many years'],
    ['Cyclical movement', 'Waves around the trend that last longer than a year'],
    ['Forecast error', 'The actual figure less the figure that was expected'],
    ['Exponential trend', 'Growth by the same percentage in each period'],
  ],
});

export const wordTemplates: Template[] = [kinds, about, seasons, reading, terms, tf, statements].map((t) => twoMarks(t as Template));
