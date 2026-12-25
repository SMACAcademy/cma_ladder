/** T02 word templates: what forecasts are for and how far they look, judgement methods, the movements in past demand, smoothing and errors. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';

type Range = 'short' | 'medium' | 'long';
const forARange = pickTemplate<Range>({
  id: 'T02.decision-for-a-range',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    short: { label: 'Short range', means: 'A short-range forecast serves the work of the next days and weeks.' },
    medium: { label: 'Medium range', means: 'A medium-range forecast serves the plans for a season or for the coming year.' },
    long: { label: 'Long range', means: 'A long-range forecast serves what is built and developed for many years.' },
  },
  asks: {
    short: 'Which of these decisions rests mainly on a **short-range** forecast, of a few days or weeks?',
    medium: 'Which of these decisions rests mainly on a **medium-range** forecast, of some months up to about a year?',
    long: 'Which of these decisions rests mainly on a **long-range** forecast, of several years?',
  },
  hints: ['For how long is the firm bound once it has decided?'],
  items: [
    item('How many hours of overtime to work in the coming week', 'short', 'medium', 'The hours can be set anew each week.'),
    item('How many vans to call for the deliveries of the next ten days', 'short', 'medium', 'Only the loads of the next days count.'),
    item('Which machine gets which of the orders due this month', 'short', 'medium', 'Loads of men and machines are fixed for days or weeks.'),
    item('How much milk a sweet maker should order for the next three days', 'short', 'long', 'The milk will not keep, so only the next days matter.'),
    item('What sales quota each salesperson gets for the next four weeks', 'short', 'medium', 'The quota lasts for four weeks and is then set again.'),
    item('How much to allow for expenses in the budget of the coming year', 'medium', 'short', 'A yearly budget looks about a year ahead.'),
    item('How many extra hands to take on for the season that starts in five months', 'medium', 'short', 'Some months pass between the decision and the season, but not years.'),
    item('How much dividend to pay out of the profit expected this year', 'medium', 'long', 'The sales of the current year decide it.'),
    item('In which months to shut each line down for repairs in the coming year', 'medium', 'short', 'The repairs are fitted into the quiet months of one year.'),
    item('Whether to build a second factory in another state', 'long', 'medium', 'A factory takes years to build and serves for decades.'),
    item('Which new materials the research laboratory should work on', 'long', 'medium', 'Research bears fruit only after years.'),
    item('How much money to raise for new plants over the next eight years', 'long', 'medium', 'The plan covers eight years.'),
    item('Whether to train engineers for a technology that is still in its infancy', 'long', 'short', 'The firm will need these skills only years from now.'),
    item('Whether to buy the land beside the works for later growth', 'long', 'medium', 'Land is bought for needs that lie far ahead.'),
  ],
});

type Judge = 'delphi' | 'sales' | 'panel' | 'data';
const judgement = classifyTemplate<Judge>({
  id: 'T02.name-the-method',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    delphi: { label: 'Delphi method', means: 'In the Delphi method, experts answer in several rounds without knowing who said what.' },
    sales: { label: 'Sales force composite', means: 'Here the estimates come from the firm’s own sales staff, area by area.' },
    panel: { label: 'Consumer survey', means: 'In a consumer survey, the buyers themselves say what they plan to buy.' },
    data: { label: 'A quantitative method', means: 'A quantitative method works the forecast out from past figures.' },
  },
  ask: 'Which way of forecasting is this?',
  hints: ['Whose knowledge is used: experts, sales staff, buyers, or old figures?'],
  items: [
    item('Fifteen doctors and engineers estimate the need for home dialysis sets in 2035. They answer by post in three rounds, and nobody learns who gave which figure.', 'delphi', 'panel', 'The experts stay unnamed and answer again after each round.'),
    item('Specialists who never meet get a summary of all answers with the reasons given. They may then revise their own estimates, until the views lie close together.', 'delphi', 'sales', 'Rounds, feedback and unnamed experts are the marks of this method.'),
    item('A firm does not want one famous professor to sway the others. So the experts write their views separately, and a coordinator sends each of them all replies without names.', 'delphi', 'panel', 'Hiding the names keeps a strong voice from ruling the group.'),
    item('To guess when hydrogen trucks will sell, a coordinator asks 20 specialists, sorts their replies, asks again about the points in dispute, and stops when little changes.', 'delphi', 'data', 'Experts are asked in rounds until they mostly agree.'),
    item('Each representative of a drug maker says how many strips the chemists of the district will order next quarter. The head office adds up the districts.', 'sales', 'panel', 'The figures come from the people who sell for the firm.'),
    item('Nine area managers of a pump maker estimate next year’s sales in their own areas. The total is trimmed, as two of them are always too hopeful.', 'sales', 'delphi', 'The firm’s own area managers give the figures, and these are added up.'),
    item('The estimates start with those who visit the hotels for a linen maker, go up to the regional heads, and are added to one figure for the country.', 'sales', 'panel', 'The estimates come from the staff that sells, not from the hotels.'),
    item('Four hundred families who use a soap are asked how many cakes they mean to buy in the next six months.', 'panel', 'sales', 'The buyers speak for themselves.'),
    item('A fixed group of shoppers tells a biscuit maker every month what it has bought and what it means to buy next.', 'panel', 'data', 'A panel of consumers is asked about its plans.'),
    item('Before it decides on a new size, a maker of mattresses asks 60 hotels how many they expect to order.', 'panel', 'sales', 'The customers are asked about their own plans.'),
    item('The sales of the past 36 months are drawn as a line, and the line is carried on for three months.', 'data', 'sales', 'The forecast comes out of past figures by a calculation.'),
    item('The sales of the latest five weeks are averaged, and the latest week counts most.', 'data', 'panel', 'It is a weighted average of past figures.'),
    item('Old records show how many cups of ice cream are sold for each degree of heat. The owner puts in tomorrow’s temperature.', 'data', 'panel', 'It uses a relation between two series of past figures.'),
  ],
});

type Move = 'trend' | 'season' | 'cycle' | 'chance';
const movement = classifyTemplate<Move>({
  id: 'T02.name-the-movement',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    trend: { label: 'Trend', means: 'A trend is a rise or fall that goes on over many years.' },
    season: { label: 'Seasonal movement', means: 'A seasonal movement comes back in the same form at the same time of each year, week or day.' },
    cycle: { label: 'Cyclical movement', means: 'A cyclical movement is a wave of more than a year, mostly with the ups and downs of the economy.' },
    chance: { label: 'Irregular movement', means: 'An irregular movement has a single cause that cannot be foreseen and does not come back in a pattern.' },
  },
  ask: 'Which part of a time series is this?',
  hints: ['Does it come back? If so, within the year or over many years?'],
  items: [
    item('For twelve years, a firm has sold a few landline telephones fewer in nearly every year.', 'trend', 'cycle', 'The fall goes on in one direction over many years.'),
    item('A town grows year after year, and the demand for water tanks grows with it.', 'trend', 'cycle', 'The rise is lasting and has a lasting cause.'),
    item('Sales of solar lamps have climbed for nine years, with small ups and downs on the way.', 'trend', 'chance', 'Behind the small moves there is a steady climb.'),
    item('A sweet shop sells three times as much as usual in the weeks before Diwali, every year.', 'season', 'cycle', 'The peak comes back at the same time of each year.'),
    item('Umbrella sales are highest each June and lowest each January.', 'season', 'cycle', 'The pattern repeats within every year.'),
    item('On each working day, a city’s buses are full from 8 to 10 in the morning and from 5 to 7 in the evening.', 'season', 'chance', 'The pattern repeats in a fixed short period. Here the period is a day and not a year.'),
    item('A maker of school shoes sells half of the year’s pairs in May and June, when schools reopen.', 'season', 'trend', 'The school calendar brings the peak at the same time every year.'),
    item('Orders for machine tools swell and shrink with boom and slump, in waves of five to eight years.', 'cycle', 'season', 'The waves last longer than a year and follow the economy.'),
    item('Truck sales grew for four years, shrank for three when business went flat, and now grow again.', 'cycle', 'trend', 'A wave of several years follows the state of the economy.'),
    item('Over thirty years, the demand for cement has gone through four long waves, together with the lending of the banks.', 'cycle', 'season', 'Each wave lasts for years and goes with the economy.'),
    item('A flood closes the roads for nine days, and a biscuit maker’s sales halve in that month.', 'chance', 'season', 'The flood is a single event that nobody could plan for.'),
    item('A film star is seen with a certain bag, and its sales jump for two weeks.', 'chance', 'trend', 'The jump has one passing cause.'),
    item('A strike at a rival’s works brings a battery maker a rush of orders in one month.', 'chance', 'cycle', 'The strike is a single event, and the rush ends with it.'),
    item('A false rumour cuts the sales of a brand of tea for a week.', 'chance', 'season', 'It comes from one event and does not come back in a pattern.'),
  ],
});

const PURPOSE_FACTS: Fact[] = [
  fact('A demand forecast is an input for plans of capacity, stock, staff and money.', 'A demand forecast is made after the plans for capacity, stock and staff are fixed.', 'These plans match supply to expected demand, so the expectation must come first.'),
  fact('A forecast for a group of products is usually more accurate than one for a single product.', 'A forecast for a single product is usually more accurate than one for its whole group.', 'In a group, errors of single products partly cancel out.'),
  fact('A forecast of next week’s demand is usually more accurate than one of demand in five years.', 'A forecast of demand in five years is usually more accurate than one of next week’s demand.', 'The further ahead, the more can change in the meantime.'),
  fact('A forecast should come with an idea of how far off it may be.', 'A forecast that comes with a margin of error is not fit for planning.', 'The likely error tells the planner how much spare stock or capacity to hold.'),
  fact('A long-range forecast helps to decide on new plants and on research.', 'A long-range forecast helps to share out next week’s jobs among the machines.', 'Plants and research take years, while jobs are shared out from week to week.'),
  fact('A short-range forecast helps to set overtime and the loads of machines.', 'A short-range forecast helps to choose the site of a new factory.', 'What can be changed within weeks needs only a view of the next weeks.'),
  fact('Market reports, sales staff, surveys and billing data can all feed a forecast.', 'Only the billing data of the firm itself may feed a forecast.', 'Several sources together show more than one, and new trends often show outside the firm first.'),
  fact('How far ahead a forecast must look depends on the decision it serves.', 'How far ahead a forecast must look depends on how many products the firm has.', 'A decision that binds the firm for years needs a view of those years.'),
  fact('Methods that use past figures assume that the causes at work in the past go on.', 'Methods that use past figures also show changes that have not yet begun.', 'Past data holds nothing of what has never happened.'),
  fact('A forecast is an estimate and should be compared with what is really sold.', 'A forecast is a promise that the sales department has to fulfil.', 'Only a comparison shows whether the method still fits. A target is something else.'),
  fact('Demand for a part is worked out from the plan for the finished product, if it is used nowhere else.', 'Demand for a part must be forecast apart from the plan for the finished product.', 'A plan for 500 stools with four legs each needs 2,000 legs, and no guess is called for.'),
  fact('For a product that is quite new, judgement and surveys must replace past sales.', 'For a product that is quite new, a moving average of its past sales is the best method.', 'A new product has no past sales that could be averaged.'),
];

const JUDGE_FACTS: Fact[] = [
  fact('In the Delphi method, the experts do not know who gave which answer.', 'In the Delphi method, the experts sign their answers and defend them in a meeting.', 'Without names, nobody follows a famous voice or fears to change a view.'),
  fact('The Delphi method asks the same experts in more than one round.', 'The Delphi method asks each expert once and takes the average.', 'After each round, the experts see a summary and may think again.'),
  fact('A weak point of the Delphi method is that it takes much time.', 'A weak point of the Delphi method is that the loudest expert decides.', 'Several rounds of questions may last for weeks. Loud voices have no weight, as the experts do not meet.'),
  fact('In a sales force composite, sales staff estimate the demand of their own areas.', 'In a sales force composite, customers are grouped by their income.', 'The estimates of all areas are then added to one figure.'),
  fact('Sales staff may estimate too low if their targets are set from their estimates.', 'Sales staff estimate best if their bonus depends on beating their own estimates.', 'A low estimate makes the target easy to beat, so there is a reason to shade it.'),
  fact('What consumers say in a survey may differ from what they later buy.', 'What consumers say in a survey binds them when they later buy.', 'Plans cost nothing to state, and prices, income and taste may change.'),
  fact('Judgement methods are useful when there are few past figures or conditions change fast.', 'Judgement methods are useful only when there is a long and steady record of past figures.', 'People can take new facts into account that are not yet in any record.'),
  fact('A survey of intentions works well where there are few buyers who plan their purchases.', 'A survey of intentions works well where there are countless buyers who decide in the shop.', 'A handful of planners can all be asked, and their plans mean something.'),
  fact('The coordinator of a Delphi study sends the experts a summary between the rounds.', 'The coordinator of a Delphi study keeps all replies secret until the last round is over.', 'Seeing the reasons of others is what brings the views closer together.'),
  fact('Regression on a cause of demand is a quantitative method.', 'Regression on a cause of demand is a method of judgement.', 'It fits a line to pairs of past figures, such as heat and cups of ice cream.'),
  fact('A sales force composite uses the knowledge of people who are close to the customers.', 'A sales force composite needs no contact with any customer.', 'People in the field hear early what customers want and what rivals offer.'),
  fact('Judgement and calculation can be combined in one forecast.', 'A firm must choose between judgement and calculation for good.', 'Many firms work out a figure and then adjust it for what the figures cannot know, such as a new rival.'),
];

const PATTERN_FACTS: Fact[] = [
  fact('A seasonal relative of 1.20 means that the season sells 20% more than an average season.', 'A seasonal relative of 1.20 means that the season sells 20% of the year’s total.', 'The relative compares the season with the average of all seasons, which stands at 1.'),
  fact('The four relatives of the quarters add to 4 in the multiplicative model.', 'The four relatives of the quarters add to 1 in the multiplicative model.', 'Their average is 1, as each quarter is compared with the average quarter.'),
  fact('To take the season out of a figure, divide it by the seasonal relative.', 'To take the season out of a figure, multiply it by the seasonal relative.', 'The figure already holds the season as a factor, and dividing removes a factor.'),
  fact('In the additive model, a season is a number of units above or below the average.', 'In the additive model, a season is a percentage of the average.', 'The parts of the series are added up, so each of them is a quantity. A percentage belongs to the multiplicative model.'),
  fact('In the multiplicative model, the seasonal swing in units grows with the trend.', 'In the multiplicative model, the seasonal swing in units stays the same as the trend grows.', 'A fifth more of a larger average is a larger number of units.'),
  fact('An average of four quarters has the seasons smoothed out of it.', 'An average of four quarters has the seasons doubled in it.', 'Each season is in it once, so high and low quarters cancel out.'),
  fact('An average of an even number of periods falls between two periods and must be centred.', 'An average of an odd number of periods falls between two periods and must be centred.', 'The middle of four quarters lies between the second and the third. The middle of three is the second.'),
  fact('A line fitted to yearly totals shows the trend without the seasons.', 'A line fitted to yearly totals shows which quarter sells most.', 'Each yearly total holds all four seasons.'),
  fact('A cyclical movement lasts longer than a year.', 'A cyclical movement comes back in the same month of each year.', 'It follows the waves of the economy. What returns every year is a season.'),
  fact('Irregular movements cannot be forecast by a pattern.', 'Irregular movements are forecast by adding them to the season.', 'A flood or a strike follows no pattern. A long average only softens its effect.'),
  fact('In a trend line fitted by least squares, the slope is the average rise for one step of time.', 'In a trend line fitted by least squares, the slope is the demand of the first period.', 'The slope says by how much the line climbs from period to period. The height of the line is given by a.'),
  fact('A trend line carried far beyond the data is less safe than one carried on for a period or two.', 'A trend line is as safe ten years beyond the data as it is one year beyond.', 'The line assumes that growth goes on as before, and this is less certain with each year.'),
];

const ERROR_FACTS: Fact[] = [
  fact('A moving average over more periods is smoother but slower to follow a change.', 'A moving average over more periods is smoother and also quicker to follow a change.', 'Each new figure has less weight in a longer average.'),
  fact('When demand grows steadily, a simple moving average lags behind it.', 'When demand grows steadily, a simple moving average runs ahead of it.', 'It averages past figures, and all of these are lower than what comes next.'),
  fact('In a weighted moving average, the latest period usually gets the largest weight.', 'In a weighted moving average, the oldest period must get the largest weight.', 'The latest figure says most about how things stand now.'),
  fact('A high smoothing constant makes the forecast react strongly to the latest demand.', 'A high smoothing constant makes the forecast keep close to its old value.', 'The constant is the share of the latest error that is carried into the new forecast.'),
  fact('Exponential smoothing needs only the last forecast, the last actual figure and the constant.', 'Exponential smoothing needs the actual figures of at least the last twelve periods.', 'All older demand is already contained in the last forecast.'),
  fact('With a smoothing constant of 1, the forecast is simply the last actual figure.', 'With a smoothing constant of 1, the forecast never changes.', 'The whole error is then corrected at once.'),
  fact('The mean absolute deviation ignores whether a forecast was too high or too low.', 'The mean absolute deviation shows whether forecasts are mostly too high or too low.', 'It averages the sizes of the errors. The average with signs shows the direction.'),
  fact('Errors that add up to nil may still be large ones.', 'Errors that add up to nil show that each forecast was exact.', 'An error of +50 and one of −50 cancel out, though both hurt.'),
  fact('If actual demand is above the forecast month after month, the method needs a check.', 'If actual demand is above the forecast month after month, the method works as it should.', 'Errors on one side only show a lasting bias, such as a trend that the method misses.'),
  fact('Of two methods tried on the same data, the one with the smaller average error fits better.', 'Of two methods tried on the same data, the one with more formulas fits better.', 'What counts is how close the forecasts came. A simple method may well win.'),
  fact('A low smoothing constant suits demand that jumps about by chance around a steady level.', 'A low smoothing constant suits demand that has just moved to a new level for good.', 'It gives little weight to each jump. After a lasting change it would follow too slowly.'),
  fact('A simple moving average gives every period in it the same weight.', 'A simple moving average gives the latest period in it double weight.', 'The figures are added and divided by their number. Different weights make it a weighted average.'),
];

const SCENES: Scene[] = [
  {
    stem: 'A maker of ceiling fans plans its output for May with a moving average of January to April. Every year the fans run short in May. What is the most likely reason?',
    correct: 'The average of cool months cannot show the seasonal peak of May',
    wrong: [
      err('The average holds too few months and should run from the last October', 'Added more cool months to the average.', 'Still more cool months would pull the forecast down further.', true),
      err('The method puts too much weight on the month of April alone', 'Took a simple average for a weighted one.', 'Each of the four months has the same weight, a quarter.'),
      err('Demand in May is irregular and cannot be foreseen by any method', 'Took a season for an accident.', 'It comes back every year, so a seasonal relative can catch it.'),
    ],
    why: 'What returns every year is a season. The average should be corrected with the seasonal relative of May.',
  },
  {
    stem: 'A new district hospital wants to forecast the demand for a treatment that did not exist before. There are no figures, and the heads of department would never contradict the medical director in a meeting. Which method fits best?',
    correct: 'The Delphi method with outside and inside specialists',
    wrong: [
      err('An open meeting of all heads with the medical director', 'Let one strong voice decide.', 'The heads would repeat what the director thinks.', true),
      err('Exponential smoothing with a high constant', 'Used past figures that do not exist.', 'Smoothing needs an earlier demand to start from.'),
      err('A sales force composite of the hospital’s chemists', 'Asked people who do not know the treatment.', 'The hospital has no field staff that takes orders for it.'),
    ],
    why: 'Without past figures, judgement is needed. Unnamed answers in rounds keep the director’s view from ruling.',
  },
  {
    stem: 'A shop sells 480 raincoats in a quarter whose seasonal relative is 1.60, and 270 in a quarter whose relative is 0.75. The owner says that business is going down. What do the figures show?',
    correct: 'Without the season, sales rose from 300 to 360 a quarter',
    wrong: [
      err('Sales fell by 210, so the owner is right', 'Compared figures that still hold the season.', 'The second quarter is weak every year. That alone explains a large fall.', true),
      err('Without the season, sales fell from 768 to about 203', 'Multiplied by the relatives.', 'The season is already in the figures and must be divided out.'),
      err('Nothing, as quarters of different seasons cannot be compared', 'Gave up too soon.', 'Once the season is divided out, they can be compared.'),
    ],
    why: '480 ÷ 1.60 = 300 and 270 ÷ 0.75 = 360. The level of business has risen.',
  },
  {
    stem: 'For eight months, the actual sales of a tile maker have been above the forecast each time. The average error is nearly as large as the mean absolute deviation. What does this tell the planner?',
    correct: 'The method is biased and has probably missed a rising trend',
    wrong: [
      err('The method is sound, as the errors are all on the same side', 'Took one-sided errors for a good sign.', 'In a sound method, errors of both signs come in turn and nearly cancel out.', true),
      err('The errors are due to chance and will soon cancel out', 'Took a pattern for chance.', 'Chance would hardly give eight errors of the same sign in a row.'),
      err('The smoothing constant is too high and should be lowered', 'Turned the cure round.', 'A lower constant would follow the rise even more slowly.'),
    ],
    why: 'When all errors have one sign, their average with signs equals their average size. That is bias.',
  },
  {
    stem: 'A bakery has steady sales of about 900 loaves a day. One day a marathon passes the shop, and it sells 2,100. With which method will the forecast for the next day be hurt most?',
    correct: 'Taking the last day’s sales as the forecast',
    wrong: [
      err('A moving average of the last ten days', 'Thought that a long average reacts most.', 'It rises by a tenth of the extra 1,200 loaves only.', true),
      err('Exponential smoothing with a constant of 0.1', 'Thought that a low constant reacts most.', 'It takes over only a tenth of the error.'),
      err('A moving average of the last four days', 'Stopped at the shorter average.', 'It rises by a quarter of the extra loaves. Yesterday’s figure alone takes over all of them.'),
    ],
    why: 'The fewer past days a method uses, the more a single accident moves it.',
  },
  {
    stem: 'A cement firm finds that the bags sold in a district follow the number of building permits given three months before. Which method does this call for?',
    correct: 'Regression of sales on permits, as permits come first',
    wrong: [
      err('A moving average of past sales, as sales depend on past sales', 'Left the known cause out.', 'The permits already tell what is coming. An average of sales does not know it.', true),
      err('A Delphi study, as the cause of the sales is a matter of opinion', 'Replaced figures by views.', 'The relation can be measured from records, so no panel is needed.'),
      err('Seasonal relatives, as three months make up one quarter', 'Took a delay for a season.', 'The three months are the time between cause and effect.'),
    ],
    why: 'A cause that can be measured ahead of demand is the best basis for a line of regression.',
  },
  {
    stem: 'A trend line fitted to the sales of 2019 to 2025 rises by 12,000 units a year. In 2026 a rival opens a large works next door. The planner still uses the line for 2027. What is the main objection?',
    correct: 'The line assumes that the causes of past growth go on unchanged',
    wrong: [
      err('Seven years are too few for a line of least squares', 'Looked for the fault in the number of years.', 'A line can be fitted to seven points. The change in the market is the trouble.', true),
      err('A trend line may be used for one year only, whatever happens', 'Made up a fixed limit.', 'There is no such limit, though the risk grows with distance.'),
      err('The slope should have been worked out from the last two years', 'Looked for a better slope in old data.', 'Those years do not know the rival either.'),
    ],
    why: 'Calculations from the past know nothing of a new rival. Here judgement must correct the figure.',
  },
  {
    stem: 'The sales staff of a paint firm is paid a bonus for all sales above its own estimate. Last year each of the 14 areas beat its estimate by about a quarter. What should the head office conclude?',
    correct: 'The estimates were kept low, as the bonus rewards low estimates',
    wrong: [
      err('The staff worked very well, and the bonus should be raised', 'Took a low hurdle for a high jump.', 'If all areas beat their estimates by a quarter, the estimates are the likelier cause.', true),
      err('The staff knows too little about the market to be asked again', 'Took a motive for a lack of knowledge.', 'The staff may know the market well and have a reason not to say so.'),
      err('Demand is irregular, so a sales force composite cannot be used', 'Took a steady gap for chance.', 'A gap of a quarter in all 14 areas is a pattern.'),
    ],
    why: 'People who are measured against their own estimate have a reason to shade it. The bonus should be cut loose from it.',
  },
  {
    stem: 'A hotel in the hills wants to know whether it is growing. Its manager compares the guests of this March with those of last December. What would be a better comparison?',
    correct: 'This March with March of last year',
    wrong: [
      err('This March with the best month of last year', 'Compared different seasons again.', 'The best month has the season on its side.', true),
      err('This March with the average month of last year', 'Set one season against all of them.', 'If March is always a quiet month, the hotel would seem to shrink.'),
      err('This March with this February, which is nearer', 'Took the nearest month for the most alike.', 'February has a season of its own.'),
    ],
    why: 'The same month of another year has the same season, so the difference shows growth.',
  },
  {
    stem: 'Two planners forecast the same six months. The errors of Gita add up to nil, with single errors of 80 to 120 units. The errors of Balu add up to +30, with single errors of 5 to 10 units. Whose method served the store better?',
    correct: 'Balu’s, since each month’s stock was nearly right',
    wrong: [
      err('Gita’s, since the errors cancelled out over the six months', 'Judged by the sum of the errors.', 'In each month, stock was short or over by about 100 units.', true),
      err('Gita’s, since a sum of nil shows that there was no error', 'Took cancelled errors for no errors.', 'Plus and minus cancel out in a sum, but not in the store.'),
      err('Both alike, since a sum of 30 over six months is next to nothing', 'Looked at the sums only.', 'The single errors were at least eight times as large with one method as with the other.'),
    ],
    why: 'The store feels the size of each error. The mean absolute deviation measures it, and Balu’s is far smaller.',
  },
  {
    stem: 'A maker of exercise books must order paper four months before it is used. Its forecasts reach six weeks ahead and are very good. What is wrong?',
    correct: 'The forecast must reach at least as far as the paper takes to come',
    wrong: [
      err('Nothing, since a good forecast is worth more than a long one', 'Took accuracy for the only test.', 'It says nothing about the weeks in which the ordered paper will be used.', true),
      err('The paper should be ordered at the end of the six weeks', 'Fitted the order to the forecast.', 'The paper would then come far too late.'),
      err('Six weeks are too long, since only the next days can be foreseen', 'Shortened the view still more.', 'The order needs a view of four months and more.'),
    ],
    why: 'A forecast has to cover the time until the decision takes effect. Here that is four months at least.',
  },
  {
    stem: 'A firm raises its smoothing constant from 0.1 to 0.6 because the forecast followed a lasting jump in demand too slowly. What is the price of the change?',
    correct: 'The forecast will now also follow jumps that are mere chance',
    wrong: [
      err('The forecast will need the records of many more months', 'Took smoothing for a moving average.', 'It still needs only the last forecast and the last actual figure.', true),
      err('The forecast will lag even further behind a lasting change', 'Turned the effect round.', 'A higher constant follows faster.'),
      err('The forecast will no longer use any earlier demand', 'Took 0.6 for 1.', 'Four tenths of the old forecast stay in, and with them the earlier demand.'),
    ],
    why: 'A quick method cannot tell a lasting jump from a passing one. Speed and calm have to be weighed against each other.',
  },
  {
    stem: 'A dairy forecasts the demand for its 40 flavours of ice cream one by one and is often far off. For all flavours together it is off by 3% only. For what should it use the total?',
    correct: 'For the milk and the cold store, which all flavours share',
    wrong: [
      err('For nothing, since the shops order flavours and not totals', 'Threw a good forecast away.', 'Milk and cold space do not depend on the flavour.', true),
      err('For the labels of each flavour, by dividing the total by 40', 'Took all flavours as equal sellers.', 'Some flavours sell many times as much as others.'),
      err('For the forecast of each flavour, which is now off by 3% too', 'Passed the accuracy of the total on to its parts.', 'The errors cancel out in the total only.'),
    ],
    why: 'A total is safer than its parts. What all products share can be planned from it, and the split is made late.',
  },
];

export const wordTemplates: Template[] = [
  ...([
    forARange,
    judgement,
    movement,
    matchTemplate({
      id: 'T02.terms-and-meanings',
      conceptId: 'c3',
      difficulty: 'easy',
      intro: 'Match each term of forecasting with its meaning.',
      heads: ['Term', 'Meaning'],
      pairs: [
        ['Simple moving average', 'Mean of the latest few periods, each with the same weight'],
        ['Weighted moving average', 'Mean of the latest few periods, with more weight on some of them'],
        ['Exponential smoothing', 'Old forecast, moved by a fixed share of its error'],
        ['Trend line', 'Straight line through past demand, with time on the axis below'],
        ['Causal method', 'Demand worked out from another figure that drives it'],
        ['Seasonal relative', 'Demand of a season divided by that of an average season'],
        ['Mean absolute deviation', 'Average size of the errors, without their signs'],
        ['Bias', 'Average of the errors with their signs'],
        ['Delphi method', 'Experts asked in rounds, without names'],
        ['Sales force composite', 'Sum of the estimates of the firm’s own field staff'],
        ['Centred moving average', 'Mean of an even number of periods, moved to stand on one of them'],
        ['Time series', 'Figures of one quantity at regular moments'],
      ],
      hints: ['Start with the term you know best, and strike it out.'],
    }),
    factTemplate({ id: 'T02.true-purpose', conceptId: 'c1', difficulty: 'easy', about: 'demand forecasts', facts: PURPOSE_FACTS, hints: ['Ask what a planner does with the figure.'] }),
    factTemplate({ id: 'T02.true-judgement', conceptId: 'c2', difficulty: 'medium', about: 'forecasting by judgement and by calculation', facts: JUDGE_FACTS, hints: ['Whose knowledge does each method use, and what could spoil it?'] }),
    statementsTemplate({ id: 'T02.three-statements-forecasting', conceptId: 'c7', difficulty: 'complex', about: 'forecasting', facts: [...PATTERN_FACTS, ...ERROR_FACTS], hints: ['Test each statement on a few small numbers.'] }),
    sceneTemplate({ id: 'T02.advice-on-a-forecast', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['Which movement in demand is at work, and does the method see it?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T02.tf-patterns', conceptId: 'c6', difficulty: 'medium', facts: PATTERN_FACTS, hints: ['Think of four quarters with sales of 80, 120, 110 and 90.'] }) as unknown as Template,
];
