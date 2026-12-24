/** N17 word templates: faults of a model, what a good fit does not prove, indicators and other methods, and how smoothing remembers. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N17.shared';

const faults = classifyTemplate({
  id: 'N17.what-is-wrong-with-the-model',
  conceptId: 'c3',
  difficulty: 'medium',
  ask: 'What is the trouble with this model?',
  hints: ['Is the model too eager, too simple, fed with twins, or used where it has never been?'],
  cats: {
    over: { label: 'Over-fitting', means: 'An over-fitted model has learnt the chance of the old cases by heart. It fits them very well and new ones badly.' },
    under: { label: 'Under-fitting', means: 'An under-fitted model is too simple. It misses the pattern in the old cases as well as in new ones.' },
    twins: { label: 'Multicollinearity', means: 'With multicollinearity, two causes move so closely together that their effects cannot be told apart.' },
    far: { label: 'Extrapolation', means: 'Extrapolation uses the model for values that lie outside the data from which it was made.' },
  },
  items: [
    item('A bakery fits a curve through all 12 months without any error. For the next three months, the curve is off by half.', 'over', 'under', 'No error in the old months and large ones in the new: the curve has copied chance.'),
    item('With only 14 days of figures, a planner uses 11 causes, down to the colour of the shop window. The fit is almost perfect.', 'over', 'twins', 'Eleven causes for fourteen days can copy any chance.'),
    item('A model explains old sales to 99%. Leave out one single week, and all its numbers change completely.', 'over', 'far', 'A model that hangs on single weeks has learnt their accidents.'),
    item('Sales of cold drinks swing with the season. The model is one flat straight line, and it misses summer and winter in every year.', 'under', 'over', 'The line is too simple for a pattern that comes back each year.'),
    item('A clinic explains the length of a visit by the day of the week only, although the kind of treatment decides. Old and new visits are both missed by a lot.', 'under', 'twins', 'The cause that matters is left out, so even the old cases fit badly.'),
    item('Costs first fall and then rise with the size of the order. The model joins all orders by a straight line and is far off at both ends of the data.', 'under', 'far', 'A straight line cannot follow a bend. The misses lie inside the data.'),
    item('Size of a flat in square feet and number of rooms are both in the model. Their effects jump up and down with each new sale, but the forecasts stay good.', 'twins', 'over', 'Large flats have many rooms. The model cannot say which of the two does the work.'),
    item('A shop uses advertising in rupees and advertising in minutes on the radio as two causes. One of them gets a minus sign that nobody can explain.', 'twins', 'under', 'Both causes say the same thing, so their effects are shared out by chance.'),
    item('The machine hours and the output of a mill rise and fall together. Alone, each explains the power bill well. Together, neither has a clear effect.', 'twins', 'over', 'As both move together, the model cannot part them.'),
    item('A line comes from orders of 50 to 200 pieces. It is used to price an order of 5,000 pieces.', 'far', 'over', 'No order near this size is in the data.'),
    item('The data cover prices from ₹ 80 to ₹ 110. For a price of ₹ 20, the line promises more buyers than the town has people.', 'far', 'under', '₹ 20 lies far below the lowest price in the data.'),
    item('A model from three quiet years is used for the week of a world cup, with ten times the usual guests.', 'far', 'twins', 'A week like this never came up in the quiet years.'),
  ],
});

const PROOF: Scene[] = [
  {
    stem: 'For ten years, the number of mobile phones and the sales of an ice cream maker have both gone up. The line between them has r² = 0.96. The owner wants to give free phones to customers. What is the best answer?',
    correct: 'Both have grown over time, which proves no link',
    why: 'Two things that rise year after year nearly always show a high r². That does not make one the cause of the other. If the owner gives phones away, nothing says that more ice cream is sold.',
    wrong: [err('A fit of 96% proves that phones sell ice cream', 'Took a close fit for a cause.', 'r² measures how close the points lie to a line. It says nothing about why.', true), err('The fit is too good, so the figures must be wrong', 'Doubted the figures without reason.', 'High values are usual when both series have a trend.'), err('With r² = 0.96, phones explain 4% of the sales', 'Turned the share round.', 'r² is the share of the variation that the line explains: 96%.')],
  },
  {
    stem: 'A hotel explains its guests by the temperature with r² = 0.35. The manager says, “Only 35%, so temperature does not matter.” Each extra degree goes with 12 more guests, and this holds in every year. What do you say?',
    correct: 'It helps the forecast, but other things count as well',
    why: 'A share of 35% leaves room for holidays, prices and chance. The step of 12 guests for each degree comes back every year, so it is of use for a forecast.',
    wrong: [err('The manager is right, as 35% is less than half', 'Took one half for a limit.', 'There is no such limit. A small share can go with a clear and useful step.', true), err('The model is right on 35% of all days', 'Took the share for a rate of success.', 'r² is a share of the variation, and not of the days.'), err('Temperature brings 35 guests in 100', 'Took the share for guests.', 'The line gives 12 guests more for each degree.')],
  },
  {
    stem: 'A planner adds a seventh cause to a model: the number of cars parked in the next street. r² goes from 0.81 to 0.82. Is the model better now?',
    correct: 'Not proved, since r² never falls when a cause is added',
    why: 'Any extra cause can copy a little chance. Only months that the model has not seen can show whether it helps.',
    wrong: [err('Yes, as a higher r² always shows a better model', 'Took any rise for progress.', 'Even random numbers as a cause would raise r² a little.', true), err('No, as each new cause makes the forecasts worse', 'Went too far the other way.', 'A real cause helps. The trouble is that r² cannot tell a real one from a useless one.'), err('Yes, as cars in the street are easy to count', 'Took easy data for good data.', 'A cause must have something to do with the sales.')],
  },
  {
    stem: 'More fire engines at a fire go with more damage. The line fits well. A councillor concludes that fewer engines should be sent. What is wrong?',
    correct: 'The size of the fire drives both figures',
    why: 'Large fires need many engines and do much damage. The engines are not the cause of the damage.',
    wrong: [err('The line must have been worked out wrongly', 'Looked for the fault in the arithmetic.', 'The line can be right. It is the conclusion that fails.', true), err('Nothing, as the line fits well', 'Took a close fit for a cause.', 'A third thing can move both figures.'), err('The damage should be put on the other axis', 'Changed the picture and not the thought.', 'Turning the line round does not make a cause of it.')],
  },
  {
    stem: 'Eleven of twelve shops lie close together on the chart. The twelfth has very large sales and a very large area. With it, r² is 0.88. Without it, r² is 0.09. What follows?',
    correct: 'One shop makes the whole result',
    why: 'Among the eleven others, area hardly explains sales. The line only joins a cloud with one far point.',
    wrong: [err('Area explains sales well, as 0.88 is high', 'Trusted one figure without a look at the chart.', 'Without a single shop, nearly nothing is left of it.', true), err('The large shop must be left out for good', 'Threw away a real case.', 'It is real. It should be studied, and more shops of this size are needed.'), err('The eleven small shops are the outliers', 'Turned the picture round.', 'The eleven lie together. The one shop is far away.')],
  },
  {
    stem: 'A line explains repair cost by the age of a van, with r² = 0.90. The residuals are plus for new vans, minus for middle ones and plus again for old ones. What does this show?',
    correct: 'The true link is bent, so a line does not suit it',
    why: 'Residuals of a good model have no pattern. Plus, minus, plus is the sign of a curve.',
    wrong: [err('Nothing, as 0.90 is high enough', 'Looked at one figure only.', 'The line can explain much and still be wrong in the same way each time.', true), err('The residuals add up to nil, so the line is right', 'Took a property of every line for a proof.', 'The residuals of each least-squares line with a constant add up to nil.'), err('The age of the vans was measured wrongly', 'Blamed the data without a sign.', 'A pattern like this comes from the shape of the model.')],
  },
  {
    stem: 'In a town, umbrellas sold and road accidents rise and fall together. An insurer wants to forecast accidents and has umbrella sales every evening. Can the insurer use them?',
    correct: 'Yes, to forecast, but not to prevent accidents',
    why: 'Rain moves both. Umbrella sales can be a useful sign of it, but a ban on umbrellas would save nobody.',
    wrong: [err('No, as only a cause can be used to forecast', 'Asked for a cause where a sign is enough.', 'A sign that moves together with the result helps as long as the link lasts.', true), err('Yes, and fewer umbrellas would mean fewer accidents', 'Took a sign for a cause.', 'Without umbrellas, it would rain just the same.'), err('No, as umbrellas are sold in shops and not on roads', 'Looked for a link on the surface.', 'The link is the rain.')],
  },
  {
    stem: 'Two causes in a model of rent are floor area and number of windows. They move closely together. The model forecasts rents of new flats well. The owner now asks what one more window is worth. What do you answer?',
    correct: 'The model cannot say this with any safety',
    why: 'As area and windows move together, their effects are mixed. The sum works for a forecast, the parts do not.',
    wrong: [err('Read it from the coefficient of the windows', 'Trusted a single coefficient.', 'If the causes are twins, single coefficients jump about from sample to sample.', true), err('Nothing, as good forecasts need only the area', 'Guessed the answer.', 'Windows may have a value. The data just cannot show how much.'), err('The model is useless, also for forecasts', 'Threw a working model away.', 'It forecasts well as long as area and windows keep moving together.')],
  },
  {
    stem: 'A coach firm fits tickets sold on the price. In the data, the price was high only in the holiday weeks, when most people travel. The slope is plus: higher prices, more tickets. What should the firm conclude?',
    correct: 'The holidays must be put in as a second cause',
    why: 'The firm raised prices when demand was high. Without the holidays in the model, the price gets the credit for them.',
    wrong: [err('Raise the price, and more tickets will be sold', 'Took a mixed effect for the effect of the price.', 'The holiday weeks brought the travellers, not the price.', true), err('Leave the price out, as it has no effect', 'Dropped the cause that is asked about.', 'The price may well have an effect that is hidden behind the holidays.'), err('Use the square of the price', 'Changed the shape of the model.', 'The trouble is a missing cause and not a bend.')],
  },
  {
    stem: 'A model of daily bread sales has r² = 0.93 for the last year. Since January, a new bridge has brought twice as many people past the shop, and all residuals are large and plus. What is the right step?',
    correct: 'Fit the model again on days since January',
    why: 'The link has changed. A good fit in the past does not keep a model alive when its world changes.',
    wrong: [err('Keep it, as 0.93 shows that it is reliable', 'Trusted an old fit in a new world.', 'All the new days lie on one side of the line.', true), err('Leave out the days since January as outliers', 'Kept the model and dropped the facts.', 'These days show the new normal state.'), err('Lower the constant by the average residual', 'Went in the wrong direction.', 'Sales lie above the line, so it stands too low.')],
  },
  {
    stem: 'A school finds that pupils with private lessons have lower marks than others. The line is clear. A parent stops the lessons “since they do harm”. What was overlooked?',
    correct: 'Low marks may be the reason for the lessons',
    why: 'The arrow can point the other way: pupils with weak marks are often the ones who are sent to lessons. The line cannot tell the two apart.',
    wrong: [err('Nothing, as the line is clear', 'Did not ask which came first.', 'A line does not show the direction of a cause.', true), err('The lessons were too short to show in the marks', 'Added a fact that is not in the case.', 'Nothing is said about the length of the lessons.'), err('Marks can never be explained by a line', 'Blamed the method.', 'The line is only a summary. The question is what stands behind it.')],
  },
  {
    stem: 'A firm tries 60 different figures from the newspaper as a cause for its sales. One of them, the harvest of olives abroad, has r² = 0.71 in ten years. The firm makes no use of olives. What is most likely?',
    correct: 'It is a chance find among many tries',
    why: 'Whoever tries 60 causes on ten years will find one that fits by luck. It must prove itself on new years.',
    wrong: [err('Olives drive the sales in a way nobody knows yet', 'Believed the best of many tries.', 'Without any reason and with 60 tries, luck is the better explanation.', true), err('The other 59 figures were measured wrongly', 'Turned the case round.', 'It is usual that most figures have nothing to do with the sales.'), err('With 0.71, the forecast will be right in 7 of 10 years', 'Took the share for a rate of success.', 'r² is a share of the variation in the old years.')],
  },
];
const proof = sceneTemplate({ id: 'N17.what-a-good-fit-does-not-prove', conceptId: 'c3', difficulty: 'medium', scenes: PROOF, hints: ['Could something else stand behind the figures: a third cause, time, luck or a single case?'] });

const methods = classifyTemplate({
  id: 'N17.which-method-is-at-work',
  conceptId: 'c7',
  difficulty: 'easy',
  ask: 'Which method of forecasting is this?',
  hints: ['Who or what provides the forecast: a model of the economy, another series, an older product, or the heads of the firm?'],
  cats: {
    input: { label: 'Input–output model', means: 'An input–output model shows what each industry needs from the others for one rupee of its output.' },
    sign: { label: 'Leading indicator', means: 'A leading indicator is a series that turns some time before the one that is forecast.' },
    old: { label: 'Historical analogy', means: 'Historical analogy takes the course of an older, similar product or event for the new one.' },
    heads: { label: 'Executive opinion', means: 'With executive opinion, the heads of the departments agree on a figure from their experience.' },
  },
  items: [
    item('A planner multiplies the planned output of cars, ships and bridges by the steel that each of them takes.', 'input', 'sign', 'The steel need of each industry is worked out from its output.'),
    item('An energy office asks how much more coal is mined if twice as many trains are built, counting also the coal for their steel.', 'input', 'old', 'It follows the needs from industry to industry.'),
    item('A table shows for each trade how many paise of chemicals go into one rupee of its goods. From this, the chemical works plans its sales.', 'input', 'heads', 'The needs for one rupee of output are the core of this model.'),
    item('A maker of door locks looks at the building permits of six months ago.', 'sign', 'input', 'Permits come first. Doors and locks follow months later.'),
    item('Orders for machine tools turn down. A works for spare parts lowers its forecast for the next half-year.', 'sign', 'old', 'The orders turn before the need for spare parts does.'),
    item('A baby food firm uses the number of births in the last quarter.', 'sign', 'heads', 'Births come some months before the first jar is bought.'),
    item('A phone maker expects its new watch to sell as its first phone did: slowly for a year, then very fast.', 'old', 'sign', 'The course of an older product is taken for the new one.'),
    item('Before a festival comes to town for the first time, the hotels look at what happened in a like town two years ago.', 'old', 'input', 'A similar event of the past stands in for figures that do not exist.'),
    item('A publisher of a new monthly paper copies the sales curve of a paper on gardening that began in 2019.', 'old', 'heads', 'The older paper is the model for the new one.'),
    item('The heads of sales, works and finance sit together for an hour and settle on 40,000 units.', 'heads', 'old', 'Their experience is the only source of the figure.'),
    item('As no figures exist for the new market, the directors each say what they expect, and the chair sums it up.', 'heads', 'sign', 'The view of the directors is the forecast.'),
    item('A quick figure is needed by Monday. Three senior managers give their view, and the highest in rank decides.', 'heads', 'input', 'It is fast and cheap, and it depends on a few people.'),
  ],
});

const leads = classifyTemplate({
  id: 'N17.does-it-lead-or-lag',
  conceptId: 'c7',
  difficulty: 'easy',
  ask: 'How does this series behave towards the one that is to be forecast?',
  hints: ['Which of the two moves first?'],
  cats: {
    lead: { label: 'It leads', means: 'A leading series turns first, so it can warn in time.' },
    same: { label: 'It moves at the same time', means: 'A series that moves at the same time shows the present state, but gives no early warning.' },
    lag: { label: 'It lags', means: 'A lagging series turns later. It can confirm a turn but not announce it.' },
    none: { label: 'It gives no sign at all', means: 'A series without any link to the result cannot help, whenever it turns.' },
  },
  items: [
    item('To forecast: sales of curtains. Series: new flats begun this spring.', 'lead', 'same', 'A flat is begun long before its curtains are bought.'),
    item('To forecast: work in a repair shop for tractors. Series: tractors sold two years ago.', 'lead', 'lag', 'New tractors come for repair some years later.'),
    item('To forecast: seats needed in primary schools. Series: births five years ago.', 'lead', 'none', 'Children start school years after their birth.'),
    item('To forecast: sales of cement. Series: building permits given this month.', 'lead', 'same', 'A permit comes before the first bag of cement.'),
    item('To forecast: tickets of a city bus line. Series: tickets of the metro line in the same streets, day by day.', 'same', 'lead', 'Both rise and fall on the same days.'),
    item('To forecast: power used by a town in an hour. Series: temperature in the same hour.', 'same', 'lead', 'Heat and fans go on in the same hour.'),
    item('To forecast: guests of a food court. Series: cars in the car park of the same mall, counted at the same time.', 'same', 'lag', 'Guests and their cars come together.'),
    item('To forecast: orders of a machine maker. Series: its receipts from customers who pay after three months.', 'lag', 'lead', 'The money comes three months after the order.'),
    item('To forecast: state of trade in a region. Series: number of people who have been without work for more than a year.', 'lag', 'same', 'This number goes on rising long after trade has turned.'),
    item('To forecast: sales of a new game. Series: complaints that reach the service desk weeks after a sale.', 'lag', 'lead', 'Complaints follow the sales.'),
    item('To forecast: demand for tyres. Series: goals scored in the football league.', 'none', 'same', 'Nothing links goals with tyres.'),
    item('To forecast: patients of a dentist. Series: price of copper.', 'none', 'lag', 'Teeth do not care about copper.'),
  ],
});

const MEMORY: Fact[] = [
  fact('A constant near 1 makes the forecast follow the latest sales quickly.', 'A constant near 1 makes the forecast slow and calm.', 'It gives nearly all weight to the latest figure, with all its chance.'),
  fact('A small constant suits sales that only jump about by chance around one level.', 'A small constant suits sales whose level has just doubled.', 'It takes little of each jump. After a real change of level, this is too slow.'),
  fact('Simple exponential smoothing gives each older month less weight than the one after it.', 'Simple exponential smoothing gives all past months the same weight.', 'The weights shrink by the same factor from month to month.'),
  fact('To smooth exponentially, only the last forecast, the last actual figure and the constant must be stored.', 'To smooth exponentially, all past sales must be stored.', 'The last forecast holds the past already.'),
  fact('With a constant of 0.3, the old forecast keeps a weight of 70%.', 'With a constant of 0.3, the old forecast keeps a weight of 30%.', 'New forecast = 30% of the actual figure + 70% of the old forecast.'),
  fact('If sales rise steadily for long, simple smoothing stays too low.', 'If sales rise steadily, simple smoothing catches up after some months.', 'It looks back at lower months. The gap settles, but it does not close.'),
  fact('The first forecast must be set by hand, and its weight fades from month to month.', 'The first forecast has no effect on the second one.', 'With a small constant, the first forecast is felt for many months.'),
  fact('The constant can be chosen by trying several values on past months.', 'The method fixes the constant at 0.5.', 'The value with the smallest errors is taken, and then tested on months that were not used.'),
  fact('If the forecast was exact, the next forecast stays the same.', 'If the forecast was exact, the next forecast goes up by the constant.', 'The correction is the constant times the error, and the error is nil.'),
  fact('The weights of all past figures and of the first forecast add up to 1.', 'The weights of the last three months add up to 1.', 'Older months and the first forecast always keep a small part.'),
  fact('Simple smoothing gives the same forecast for all months ahead.', 'Simple smoothing gives a rising forecast for the months ahead if the last sales were high.', 'It estimates one level. It has no trend and no season.'),
  fact('A season makes simple smoothing late in each upswing and each downswing.', 'Simple smoothing sees a season in advance.', 'It learns of a strong month only after it has passed.'),
];
const memory = factTemplate({ id: 'N17.true-about-smoothing', conceptId: 'c5', difficulty: 'easy', about: 'exponential smoothing', facts: MEMORY, hints: ['New forecast = old forecast + constant × error. What follows from this?'] });

const RULES: Fact[] = [
  fact('A least-squares line with a constant runs through the point of the two averages.', 'A least-squares line always runs through the first and the last point.', 'What is certain is only the point of the averages. The first and the last point may lie above or below it.'),
  fact('The residuals of a least-squares line with a constant add up to nil.', 'The residuals of a good line are all nil.', 'Plus and minus cancel out in the sum. Single points still lie beside the line.'),
  fact('If a cause is added, r² does not fall, even if the cause is useless.', 'If a useless cause is added, r² falls.', 'The model can always give the new cause a slope of nil, so the fit cannot get worse.'),
  fact('In a regression with two causes, a slope holds as long as the other cause stays the same.', 'In a regression with two causes, both slopes are the same as in two regressions with one cause each.', 'As a rule, this is true only if the two causes do not move together in the data.'),
  fact('Multicollinearity makes single slopes unsafe, while the forecasts can still be good.', 'Multicollinearity always makes the forecasts useless.', 'Inside the usual mixture of the causes, the sum of the effects still works.'),
  fact('A model is tested on cases that it has not seen.', 'A model is tested on the cases from which it was made.', 'On its own cases, a model that has learnt chance by heart looks best.'),
  fact('The mean squared error punishes one large miss more than several small ones.', 'The mean squared error counts one miss of 10 like two misses of 5.', '10² is 100. Two times 5² is only 50.'),
  fact('An error of 5 above and an error of 5 below need not cost the firm the same.', 'Two forecasts with the same average error always cost the firm the same.', 'A missing cake loses a customer. One that is left over loses its material.'),
  fact('A low r² can go together with a real and steady effect.', 'A low r² proves that the cause has no effect.', 'It says only that the line leaves much of the variation open. Other causes and chance move the result as well.'),
  fact('Input–output analysis takes it for granted that needs for one rupee of output stay the same.', 'Input–output analysis allows for new techniques by itself.', 'If a works learns to use less coal, the old table asks for too much.'),
  fact('Outside the data, a line has no proof, however well it fits inside.', 'A line with r² above 0.9 may be used for any value of the cause.', 'The share is measured inside the data only.'),
  fact('To use a cause for a forecast, its own future value must be known or forecast as well.', 'A cause that explains the past well can always be used for a forecast.', 'If the rain of next month explains the sales, nobody knows the rain yet.'),
];
const tf = tfTemplate({ id: 'N17.tf-models', conceptId: 'c1', difficulty: 'medium', facts: RULES, hints: ['Try the statement on two or three points.'] });
const statements = statementsTemplate({ id: 'N17.three-statements-on-models', conceptId: 'c3', difficulty: 'complex', about: 'regression and other forecasting models', facts: RULES, hints: ['Judge each statement alone.'] });

const terms = matchTemplate({
  id: 'N17.match-the-terms',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Which terms belong to a regression, and which to other methods?'],
  pairs: [
    ['Residual', 'Actual figure less the figure of the line'],
    ['Coefficient of determination', 'Share of the variation that the model explains'],
    ['Multicollinearity', 'Two causes that move closely together'],
    ['Over-fitting', 'A model that has learnt chance by heart'],
    ['Extrapolation', 'A forecast for values outside the data'],
    ['Smoothing constant', 'Weight of the latest figure in the new forecast'],
    ['Technical coefficient', 'Input from one industry for one rupee of output of another'],
    ['Leading indicator', 'A series that turns before the one that is forecast'],
    ['Historical analogy', 'An older, similar case that stands in for missing figures'],
    ['Mean squared error', 'Average of the squares of the forecast errors'],
  ],
});

export const wordTemplates: Template[] = [methods, leads, memory, faults, proof, tf, terms, statements].map((t) => twoMarks(t as Template));
