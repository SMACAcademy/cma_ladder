/**
 * E24 word templates: what a demand forecast is for, short-run and long-run forecasts, naming a method from
 * a scene, the strong and weak points of each method, test marketing, choosing a method, and forecasting
 * for a new product.
 */
import { builders, type Label, type PickItem, type Scene, type SortItem, type StatementBank } from './E24.builders';

const { classify, pair, sort, statements, twoStatements, pick } = builders('E24');

// ---------------------------------------------------------------- c1: meaning and purpose

export const PURPOSE: StatementBank = {
  trues: [
    ['It is an estimate of future demand made on stated assumptions', 'A forecast is worked out from evidence and assumptions, so it can be checked and revised.'],
    ['It helps a firm decide how much to produce and stock', 'Output and stock are planned before the orders arrive, so the firm needs an estimate first.'],
    ['It helps a firm judge how much finance it will need', 'Expected sales decide the materials, wages and credit that must be paid for.'],
    ['It lowers the risk of a wrong decision but cannot remove it', 'The future can differ from the assumptions, so some risk always stays.'],
    ['It may be made for one firm, for an industry or for the whole economy', 'The level depends on who will use it: a firm’s sales, an industry’s demand, or total demand.'],
    ['It should be compared with actual sales and revised', 'The gap between forecast and actual shows which assumption has failed.'],
  ],
  falses: [
    ['It is a record of what was sold in past years', 'Mixed up the data with the forecast.', 'Past sales are evidence; the forecast is the estimate of what comes next.'],
    ['It is a promise that the estimated quantity will be sold', 'Read an estimate as a guarantee.', 'A forecast can turn out wrong; it only makes planning better informed.'],
    ['It is useful only after production has been completed', 'Put the forecast after the decision it guides.', 'It is needed before output is planned.'],
    ['It is needed only by firms that launch new products', 'Limited it to one use.', 'Established products need output, stock and finance plans too.'],
    ['It is the same thing as the sales target given to the staff', 'Confused what is expected with what is aimed for.', 'A target is a goal set by management; a forecast is an estimate of what is likely.'],
    ['It can ignore changes in income and in rival prices', 'Dropped the determinants of demand.', 'Demand moves with income, prices of related goods and tastes, so the estimate must allow for them.'],
    ['It makes stock-keeping unnecessary', 'Expected the estimate to be exact.', 'Actual demand still differs from the forecast, so some stock is kept.'],
  ],
};

export const purposeTemplate = statements('purpose', 'c1', 'easy', 'a demand forecast', 'A forecast looks ahead and guides a decision not yet taken.', PURPOSE);

// ---------------------------------------------------------------- c2: short run and long run

type Run = 'shortRight' | 'longRight' | 'shortWrong' | 'longWrong';
const RUN: Record<Run, Label> = {
  shortRight: { name: 'Short-run forecast: existing capacity is to be used well', why: 'A short-run forecast serves decisions taken within the plant and staff already there.' },
  longRight: { name: 'Long-run forecast: capacity itself may be changed', why: 'A long-run forecast serves decisions that change the size or nature of the business.' },
  shortWrong: { name: 'Short-run forecast: capacity itself may be changed', why: 'In the short run the plant is fixed, so this name and this reason do not go together.' },
  longWrong: { name: 'Long-run forecast: existing capacity is to be used well', why: 'Using the present plant well is a short-run matter, so this name and this reason do not go together.' },
};
const short = (text: string, because: string): Scene<Run> => ({ text, is: 'shortRight', near: 'longRight', because });
const long = (text: string, because: string): Scene<Run> => ({ text, is: 'longRight', near: 'shortRight', because });

export const RUN_SCENES: Scene<Run>[] = [
  short('A bakery in Pune wants to know how many loaves to bake each day next week.', 'The ovens stay as they are; only their daily use is planned.'),
  short('A textile shop must decide how much festival stock to order for the coming month.', 'Ordering stock for one season uses the present shop and staff.'),
  short('A fan maker is planning overtime shifts for the next two summer months.', 'Overtime works the same machines for longer; no machine is added.'),
  short('A dairy wants to set aside working capital for milk purchases in the coming quarter.', 'Finance for a few months of purchases supports the plant already running.'),
  short('A stationery firm is fixing sales targets for its staff for the next three months.', 'Targets for a quarter are set within the present capacity.'),
  long('A cement company is deciding whether to put up a second plant that will take four years to build.', 'A new plant changes capacity, and the demand that matters is years away.'),
  long('A hospital group must decide how many nurses to train over the next eight years.', 'Training people over many years changes the capacity of the group.'),
  long('A bicycle maker is thinking of leaving bicycles for electric scooters over the next decade.', 'Changing the line of business is a decision about future capacity.'),
  long('A power company is planning the funds for a dam that will serve the next thirty years.', 'Long-term funds for a new dam go with a change in capacity.'),
  long('A paper mill wants to know if demand after ten years will justify buying land for a new mill.', 'Buying land for a new mill adds to capacity.'),
];

export const runTemplate = classify('run', 'c2', 'easy', {
  ask: 'Which forecast is needed, and why?',
  labels: RUN,
  scenes: RUN_SCENES,
  hint: 'Will the decision change the plant, or only use it?',
});

export const RUN_USES: SortItem[] = [
  { text: 'Deciding the size of a new factory', in: true, because: 'A new factory changes capacity: long run.' },
  { text: 'Arranging loans to be repaid over fifteen years', in: true, because: 'Long-term finance needs demand estimated many years ahead: long run.' },
  { text: 'Planning the training of engineers over six years', in: true, because: 'Manpower built up over years is a long-run matter.' },
  { text: 'Choosing whether to enter a new line of business', in: true, because: 'Entering a new line needs new capacity: long run.' },
  { text: 'Planning a phased modernisation of all machines over seven years', in: true, because: 'Replacing the machines changes capacity: long run.' },
  { text: 'Setting next month’s production schedule', in: false, because: 'A monthly schedule uses the present plant: short run.' },
  { text: 'Deciding how much raw material to buy for the coming season', in: false, because: 'Seasonal buying serves the present plant: short run.' },
  { text: 'Fixing a discount to clear stock in the slack month', in: false, because: 'A discount for one month is a short-run step.' },
  { text: 'Hiring temporary staff for the festival weeks', in: false, because: 'Temporary staff meet a passing rush: short run.' },
  { text: 'Keeping enough cash for the next quarter’s wages', in: false, because: 'A quarter’s cash need is a short-run matter.' },
];

export const runSortTemplate = sort('run-sort', 'c2', 'medium', {
  ask: 'Which of these uses call for a **long-run** demand forecast?',
  items: RUN_USES,
  hint: 'Pick the decisions that change capacity or bind the firm for many years.',
});

export const RUN_FACTS: StatementBank = {
  trues: [
    ['A short-run forecast takes the firm’s plant as fixed', 'In the short run capacity cannot be changed, only used.'],
    ['Seasonal changes matter most in a short-run forecast', 'A season is over within the year, so it decides monthly output and stock.'],
    ['A long-run forecast helps in planning new plant and long-term funds', 'Both are decisions that take effect over many years.'],
    ['A long-run forecast usually carries more risk of error', 'The further ahead the estimate, the more the conditions can change.'],
    ['Changes in population and tastes matter more in the long run', 'They move slowly, so their effect shows over years and not weeks.'],
    ['A perishable product needs frequent short-run forecasts', 'It cannot be stored, so output must follow demand closely.'],
  ],
  falses: [
    ['A short-run forecast is used to choose the size of a new plant', 'Used a short-run estimate for a capacity decision.', 'The size of a plant depends on demand over many years.'],
    ['A long-run forecast is mainly for daily stock orders', 'Used a long-run estimate for a routine decision.', 'Daily orders follow the short-run forecast.'],
    ['Seasonal changes are the main concern of a long-run forecast', 'Took a within-year pattern for a long-run force.', 'Over many years the seasons repeat; the trend is what matters.'],
    ['A long-run forecast is more exact because it uses more years', 'Took a longer period for greater accuracy.', 'More can change over a longer period, so the error is usually larger.'],
    ['A short-run forecast assumes that all machines can be replaced', 'Let capacity vary in the short run.', 'In the short run the plant is taken as given.'],
    ['Working capital for a season is planned from a ten-year forecast', 'Matched a seasonal need with a long-run estimate.', 'Finance for a season comes from a short-run forecast.'],
  ],
};

export const runStatementsTemplate = twoStatements('run-two', 'c2', 'complex', 'short-run and long-run forecasts', 'Test each statement by itself: is capacity fixed or open to change?', RUN_FACTS);

// ---------------------------------------------------------------- c3, c4: naming the method

type Method = 'buyers' | 'sales' | 'expert' | 'experiment' | 'statistical';
const METHOD: Record<Method, Label> = {
  buyers: { name: 'Survey of buyers’ intentions', why: 'That method asks the likely buyers themselves what they plan to buy.' },
  sales: { name: 'Collective opinion of the sales staff', why: 'That method adds up the estimates of the firm’s own salespeople for their areas.' },
  expert: { name: 'Expert opinion', why: 'That method relies on the judgement of specialists who know the market.' },
  experiment: { name: 'Controlled experiment', why: 'That method changes one thing, such as the price, in a test market and watches actual sales.' },
  statistical: { name: 'Statistical method', why: 'That method projects figures of past sales or relates sales to another measured quantity.' },
};
const m = (is: Method, near: Method, text: string, because: string): Scene<Method> => ({ text, is, near, because });

export const METHOD_SCENES: Scene<Method>[] = [
  m('buyers', 'sales', 'A tractor maker writes to farmers and asks how many of them plan to buy a tractor this year.', 'The farmers are the buyers, and they are asked about their own plans.'),
  m('buyers', 'expert', 'A steel tube supplier asks its twelve factory customers for their purchase plans for the next six months.', 'The customers state their own intended purchases.'),
  m('buyers', 'experiment', 'A builder interviews a sample of families in Kochi about whether they mean to buy a flat within a year.', 'Likely buyers are asked what they intend to do; nothing is sold or changed.'),
  m('sales', 'buyers', 'A biscuit company asks each of its area salespeople to estimate next quarter’s sales and adds up the figures.', 'The firm’s own salespeople give the estimates, area by area.'),
  m('sales', 'expert', 'Regional sales managers of a paint firm send in estimates for their regions, and head office combines them.', 'The estimates come up from the sales organisation and are pooled.'),
  m('expert', 'sales', 'A drug company asks five outside specialists on the medicine market for their separate estimates and then their revised ones.', 'Outside specialists give their judgement in rounds.'),
  m('expert', 'statistical', 'With no past data to use, a drone maker takes the judgement of two professors and a former industry adviser on likely demand.', 'The estimate rests on the judgement of specialists.'),
  m('experiment', 'buyers', 'A tea company sells a pack at three prices in three similar towns and compares the actual sales.', 'Only the price is changed, and real purchases are observed.'),
  m('experiment', 'statistical', 'A soap firm doubles its advertising in Nagpur alone for two months and records what happens to sales there.', 'One factor is changed on purpose in one test market.'),
  m('statistical', 'expert', 'A cycle maker fits a straight line to ten years of its sales and extends it by one year.', 'Past figures are projected with a trend line.'),
  m('statistical', 'sales', 'A milk cooperative averages its sales of the latest three years to estimate the next year.', 'A moving average of past figures is a statistical method.'),
  m('statistical', 'experiment', 'A cooler maker works out how past sales moved with summer temperature and uses the relation to estimate this year’s sales.', 'Past sales are related to a measured quantity, and the relation is then used.'),
];

export const methodTemplate = classify('method', 'c3', 'easy', {
  ask: 'Which method of demand forecasting is this?',
  labels: METHOD,
  scenes: METHOD_SCENES,
  hint: 'Who or what supplies the estimate: buyers, salespeople, specialists, a trial or past figures?',
});

export const methodPairTemplate = pair('method-pair', 'c3', 'complex', {
  ask: 'Name the method of demand forecasting used in each case.',
  labels: METHOD,
  scenes: METHOD_SCENES,
  hint: 'Take the cases one at a time: who or what supplies the estimate?',
});

const f = (is: Method, near: Method, text: string, because: string, not?: Method[]): Scene<Method> => (not ? { text, is, near, because, not } : { text, is, near, because });

export const MERIT_SCENES: Scene<Method>[] = [
  f('buyers', 'expert', 'It works best when a product has a few large industrial customers who plan their purchases ahead.', 'A few large customers can all be asked, and they know their own plans.', ['sales']),
  f('buyers', 'sales', 'Its weak point is that people may say they will buy and then not do so.', 'Stated intentions are not purchases.', ['experiment']),
  f('buyers', 'statistical', 'It becomes costly when millions of households have to be asked about their plans.', 'Asking every household, or even a large sample, takes time and money.', ['experiment']),
  f('sales', 'expert', 'It uses the knowledge of employees who meet the customers and dealers every day.', 'The sales staff are nearest to the market.', ['buyers']),
  f('sales', 'buyers', 'Its risk is that employees may give low estimates so that their own targets stay easy.', 'Those whose targets depend on the figure have a reason to shade it.', ['expert']),
  f('expert', 'sales', 'It is quick and cheap, but rests on the personal judgement of a few specialists.', 'A handful of specialists can answer fast, though the figure is only their judgement.', ['sales']),
  f('expert', 'buyers', 'It may be run in rounds, with the specialists seeing a summary of all replies before revising their own.', 'Rounds of replies from specialists, revised after a summary, bring their views closer.', ['sales']),
  f('experiment', 'buyers', 'It shows what people actually buy when one factor is changed, but it is slow and rivals can see it.', 'Real purchases are observed in a test market, in the open.'),
  f('experiment', 'statistical', 'Its result can mislead if the town chosen is not like the rest of the market.', 'A test market must resemble the whole market for its result to carry over.', ['buyers']),
  f('statistical', 'expert', 'It needs a good run of past sales figures and assumes that the past pattern will continue.', 'A trend can only be drawn through past figures, and extending it assumes no break.'),
  f('statistical', 'sales', 'It cannot be used for a product that has never been sold, as there is no series to project.', 'Without past figures of sales there is no trend to extend.'),
];

export const meritTemplate = classify('merit', 'c3', 'medium', {
  ask: 'Which method of demand forecasting does this describe?',
  labels: METHOD,
  scenes: MERIT_SCENES,
  hint: 'Ask what the method depends on: stated plans, staff, specialists, a trial or past figures.',
});

export const EXPERIMENT_FACTS: StatementBank = {
  trues: [
    ['One factor, such as price, is changed while others are held steady', 'If only one factor changes, the change in sales can be put down to it.'],
    ['The test towns should resemble the market as a whole', 'Otherwise what happens there says little about the rest of the market.'],
    ['It records what buyers actually do and not what they say', 'The evidence is real purchases in the test market.'],
    ['A similar town where nothing is changed gives a fair comparison', 'The unchanged town shows what would have happened anyway.'],
    ['Rivals can upset the result by changing their own prices meanwhile', 'Then more than one factor has moved, and the effect is no longer clear.'],
    ['It costs more and takes longer than asking a few specialists', 'Goods must be sold in test markets for some weeks or months.'],
  ],
  falses: [
    ['Price, pack and advertising should all be changed at once', 'Changed several factors together.', 'With several changes at once, the effect of each cannot be told apart.'],
    ['It relies on what customers say they would pay', 'Mixed it up with a survey of intentions.', 'An experiment observes purchases; a survey records statements.'],
    ['It needs a long series of past sales figures', 'Mixed it up with the statistical methods.', 'The evidence comes from the trial, so past figures are not required.'],
    ['Its result holds for every market, whatever town is chosen', 'Ignored whether the test town is typical.', 'The result carries over only to markets like the test town.'],
    ['It keeps the firm’s plans hidden from its rivals', 'Forgot that the trial is held in open markets.', 'Anyone in the test town can see the new price or pack.'],
    ['It is done in an office, with no goods sold', 'Took it for a paper exercise.', 'The goods are sold in chosen markets or to chosen groups of buyers.'],
  ],
};

export const experimentTemplate = statements('experiment-facts', 'c4', 'easy', 'a controlled experiment (test marketing)', 'Think of a fair trial: one change, real buyers.', EXPERIMENT_FACTS);

// ---------------------------------------------------------------- c7: new products and choice of method

type Approach = 'evolution' | 'substitute' | 'growth' | 'polling' | 'sample' | 'dealer';
const APPROACH: Record<Approach, Label> = {
  evolution: { name: 'Treat it as growing out of an older product', why: 'That approach starts from the demand for the older product that the new one develops.' },
  substitute: { name: 'Treat it as a replacement for a rival product', why: 'That approach asks how much of an existing, different product’s market the new one can take.' },
  growth: { name: 'Study the growth curve of established products', why: 'That approach uses the usual pattern of growth in similar goods to guess the pace of growth.' },
  polling: { name: 'Ask likely buyers directly', why: 'That approach puts questions to a sample of the likely buyers.' },
  sample: { name: 'Sell it in a sample market first', why: 'That approach offers the product for sale in a small market and scales up the result.' },
  dealer: { name: 'Ask dealers how customers may react', why: 'That approach learns about buyers second-hand, through dealers who know their needs.' },
};
const n = (is: Approach, near: Approach, text: string, because: string, not?: Approach[]): Scene<Approach> => (not ? { text, is, near, because, not } : { text, is, near, because });

export const NEW_SCENES: Scene<Approach>[] = [
  n('evolution', 'substitute', 'A firm estimates demand for its colour printer from the sales record of its own black-and-white printer, of which it is an improved form.', 'The new printer is a development of the old one, whose demand is the base.', ['growth']),
  n('evolution', 'growth', 'A maker of a smart fan starts from the known demand for its ordinary fan and allows for buyers who will upgrade.', 'Demand for the older form is carried over to the improved form.', ['substitute']),
  n('substitute', 'evolution', 'A maker of bamboo furniture studies how much plastic furniture is sold and what share of it bamboo could take.', 'The new good is judged by the market it can win from a different good that meets the same need.'),
  n('substitute', 'polling', 'A firm with a new steel water bottle works out how many plastic bottles are sold each year and what share it could displace.', 'The estimate comes from the market of the product to be displaced.'),
  n('growth', 'substitute', 'A seller of dishwashers looks at how sales of washing machines and refrigerators rose year by year after they were first sold.', 'The pattern of growth of established appliances guides the estimate.'),
  n('growth', 'evolution', 'To judge how fast an air purifier will spread, a firm plots the yearly sales of three other home appliances since their launch.', 'The rate at which earlier appliances spread is used as the guide.', ['substitute']),
  n('polling', 'dealer', 'A cosmetics firm shows a sample of 500 shoppers its new cream and asks each one whether they would buy it.', 'The likely buyers are asked in person and the answers are scaled up.'),
  n('polling', 'sample', 'A publisher asks 2,000 students by an online form if they would pay for a new practice app, before building it.', 'Nothing is on sale yet; likely buyers are simply asked.'),
  n('sample', 'polling', 'A snack company puts a new millet chip on the shelves of ten shops in Mysuru and scales up the actual sales.', 'Real sales in a small market are the evidence.'),
  n('sample', 'dealer', 'A beverage firm sells its new drink in one district for three months before going to the whole state.', 'The product is on sale in a sample market first.'),
  n('dealer', 'polling', 'A tile maker asks hardware shop owners what their customers may think of a new non-slip tile.', 'The buyers’ view is learnt through the dealers.'),
  n('dealer', 'sample', 'Before launch, a toy firm meets toy shop owners to learn how parents might take to a new puzzle.', 'Shop owners, not parents, supply the information.'),
];

export const newProductTemplate = classify('new-product', 'c7', 'medium', {
  ask: 'How is the demand for the new product being estimated?',
  labels: APPROACH,
  scenes: NEW_SCENES,
  hint: 'A new product has no past sales. What is used in their place?',
});

export const CHOICE: PickItem[] = [
  {
    ask: 'A maker of railway brakes sells to only six buyers, each of which fixes its purchase plan a year ahead. Which method suits a forecast for next year best?',
    correct: 'Asking each buyer for its purchase plan',
    wrong: [
      ['Fitting a trend line to past sales', 'Relied on the past when the buyers’ plans are known.', 'With six buyers who have already planned, their own plans are better evidence than an extended trend.'],
      ['Selling at a lower price in one test town', 'Chose a consumer-market test for industrial buyers.', 'The six buyers are not spread over towns, so a test town has no meaning here.'],
      ['Asking a sample of railway passengers', 'Asked the wrong people.', 'Passengers do not buy brakes; the six buyers do.'],
    ],
    hint: 'How many buyers are there, and do they know their plans?',
    because: 'There are few buyers and each has a plan for the year, so all can be asked at small cost and the replies are reliable.',
  },
  {
    ask: 'A salt company has fifteen years of steady sales figures, and nothing in the market is expected to change. It wants a cheap forecast for next year. Which method suits best?',
    correct: 'Projecting the past trend of sales',
    wrong: [
      ['Asking a large sample of households', 'Paid for a survey that is not needed.', 'It would cost much more and tell little that the steady series does not.'],
      ['Running a price experiment in several towns', 'Tested a change that is not planned.', 'No change is planned, so there is nothing to test.'],
      ['Asking how a similar new product grew', 'Used a method meant for new products.', 'Salt is an established product with its own long record.'],
    ],
    hint: 'What does the firm already have, free of cost?',
    because: 'A long, steady series and an unchanged market are just the conditions in which extending a trend works well.',
  },
  {
    ask: 'A biscuit firm wants to know how sales would respond if it cut the price of an existing pack by ₹ 2. It has time and a budget for a trial. Which method gives the best evidence?',
    correct: 'Cutting the price in some matched towns only',
    wrong: [
      ['Asking shoppers whether they like lower prices', 'Trusted statements when behaviour can be seen.', 'Nearly everyone says yes; that does not tell how much more they buy.'],
      ['Averaging the sales of the latest three years', 'Used past sales made at the old price.', 'Those sales say nothing about the effect of a price cut.'],
      ['Cutting the price everywhere at once', 'Left nothing to compare with.', 'With no town at the old price, other causes cannot be separated.'],
    ],
    hint: 'How can the effect of one change be seen by itself?',
    because: 'Changing only the price in some of a set of similar towns shows the effect on real purchases, with the other towns as the comparison.',
  },
  {
    ask: 'A start-up is about to offer a service that nobody in India sells yet. It needs a rough idea of demand within a week and has little money. Which method suits best?',
    correct: 'Asking a few specialists on the market',
    wrong: [
      ['Fitting a least-squares line to its sales', 'Used a method that needs past sales.', 'The service has never been sold, so there is no series to fit.'],
      ['Test marketing in several cities for six months', 'Ignored the limits of time and money.', 'A long trial cannot be done in a week on a small budget.'],
      ['Surveying every household in the country', 'Chose a full count that is out of reach.', 'It is far too slow and costly for a rough first idea.'],
    ],
    hint: 'Two limits are given: time and money. One thing is missing: past sales.',
    because: 'Specialists can give a rough judgement quickly and cheaply, and no past sales are needed.',
  },
  {
    ask: 'A fertiliser firm has past sales, but a new rule will change from April how farmers may use the product. Why is a simple trend projection a poor choice?',
    correct: 'It assumes that past conditions will continue',
    wrong: [
      ['It can be used only for new products', 'Reversed the condition for the method.', 'A trend needs past sales, so it is for established products.'],
      ['It needs the opinion of the sales staff', 'Mixed up two methods.', 'A trend is drawn from figures, not opinions.'],
      ['It is always more costly than a survey', 'Got the cost the wrong way round.', 'Projecting figures the firm already has is usually cheap.'],
    ],
    hint: 'What does extending a line take for granted?',
    because: 'A projection extends the past pattern; the new rule breaks that pattern, so the projection can miss the change.',
  },
  {
    ask: 'A firm adds up its salespeople’s estimates. It finds that the staff also know their bonus depends on beating the estimate. What should the firm expect?',
    correct: 'Estimates that are lower than the staff really expect',
    wrong: [
      ['Estimates that are higher than the staff really expect', 'Read the effect of the bonus the wrong way.', 'A high estimate would make the bonus harder to earn.'],
      ['Estimates that are free of any bias', 'Ignored the personal interest.', 'The bonus gives the staff a reason to shade the figure.'],
      ['Estimates that show only the buyers’ intentions', 'Took it for a survey of buyers.', 'The figures are the staff’s own judgement, not replies from buyers.'],
    ],
    hint: 'Which estimate is easier to beat?',
    because: 'If the bonus comes from beating the estimate, a low estimate is easier to beat, so the total is likely to be too low.',
  },
  {
    ask: 'A company tests a new shampoo only in one rich suburb of a metro and plans to use the result for all of rural India. What is the main fault in this plan?',
    correct: 'The test market is unlike the target market',
    wrong: [
      ['A test market should never use real sales', 'Dropped the main strength of the method.', 'Observing real sales is the point of a test market.'],
      ['Shampoo has no past sales figures', 'Raised a point that does not matter here.', 'A market test does not need past sales.'],
      ['Only specialists can forecast demand for shampoo', 'Ruled out all other methods.', 'Several methods can be used; the fault here is the choice of place.'],
    ],
    hint: 'Compare the people in the test with the people who will be sold to.',
    because: 'Income and habits in a rich suburb differ from those in villages, so sales there do not show what rural buyers will do.',
  },
  {
    ask: 'Two forecasts for the same product differ. One is cheap and usually within 5% of actual sales; the other costs ten times as much and is usually within 4%. A wrong forecast costs this firm little. Which choice is sensible?',
    correct: 'The cheap one, as the added accuracy is not worth its cost',
    wrong: [
      ['The costly one, as accuracy is all that counts', 'Looked at accuracy alone.', 'A method is chosen on accuracy, cost, time and use together.'],
      ['Neither, as a forecast must be exactly right', 'Asked for perfection.', 'No forecast is exact; the question is whether it is good enough.'],
      ['Both, and add the two forecasts together', 'Added two estimates of the same thing.', 'Adding them would double the estimated demand.'],
    ],
    hint: 'Weigh what the extra accuracy saves against what it costs.',
    because: 'The gain in accuracy is one percentage point and an error costs little, so paying ten times as much is not justified.',
  },
];

export const choiceTemplate = pick('choice', 'c7', 'complex', CHOICE);

export const purposeTwoTemplate = twoStatements('purpose-two', 'c1', 'medium', 'a demand forecast', 'Judge each statement by itself. A forecast is an estimate that guides a decision.', PURPOSE);
