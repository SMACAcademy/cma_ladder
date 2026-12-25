/** D08 templates, first half: the four kinds of analytics (c1), descriptive (c2) and diagnostic analytics (c3), and models against data (c7). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  PERCENT_1, classifyTemplate, computedTextTemplate, count, err, exact, fact, factTemplate, figureTemplate, item, pickTemplate, sceneTemplate, statementsTemplate, sum, tfTemplate, twoMarks, val,
  type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c1

const KINDS = {
  what: { label: 'Descriptive analytics', means: 'Descriptive analytics tells what has happened.' },
  why: { label: 'Diagnostic analytics', means: 'Diagnostic analytics looks for the reason why something happened.' },
  next: { label: 'Predictive analytics', means: 'Predictive analytics estimates what may happen.' },
  act: { label: 'Prescriptive analytics', means: 'Prescriptive analytics recommends what should be done.' },
};
const kind = classifyTemplate({
  id: 'D08.which-kind-of-analytics',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: KINDS,
  ask: 'Which kind of analytics is this?',
  hints: ['What happened, why, what may come, or what to do?'],
  items: [
    item('A monthly report shows sales by shop and the change from last year.', 'what', 'why', 'It sums up what has happened.'),
    item('The number of likes and comments of the week is counted.', 'what', 'next', 'It sums up what has happened.'),
    item('The average time taken to pay a claim is worked out for each office.', 'what', 'why', 'It describes the past by a figure.'),
    item('A team splits the fall in profit by region and product, to find where it comes from.', 'why', 'what', 'It looks for the source of a change.'),
    item('An analyst checks whether sick leave rose because of longer shifts.', 'why', 'next', 'It looks for the reason.'),
    item('A web shop studies why fewer visitors have clicked on its offers since May.', 'why', 'what', 'It asks why something happened.'),
    item('Next month’s demand is estimated from three years of sales.', 'next', 'act', 'It estimates what may come.'),
    item('A bank works out how likely a new borrower is to pay late.', 'next', 'why', 'It estimates a future event.'),
    item('A firm marks the staff who may be about to resign.', 'next', 'act', 'It estimates what may happen, and does not yet say what to do.'),
    item('A route planner recommends the quickest way, given the traffic and closed roads.', 'act', 'next', 'It recommends an action.'),
    item('A program proposes how many loaves to bake so that profit is highest.', 'act', 'next', 'It recommends an action, by using a forecast.'),
    item('A system suggests which machine to repair first, and when.', 'act', 'why', 'It recommends what should be done.'),
  ],
});

const FOUR: Fact[] = [
  fact('Descriptive analytics needs only simple calculations, such as totals, averages and changes in per cent.', 'Descriptive analytics is the most difficult of the four kinds.', 'It is the simplest kind, and most firms begin with it.'),
  fact('Descriptive analytics by itself makes no forecast.', 'Descriptive analytics foretells next year’s figures.', 'It sums up what has happened. Forecasts belong to predictive analytics.'),
  fact('Diagnostic analytics starts from a result and searches for its cause.', 'Diagnostic analytics starts from a cause and foretells the result.', 'It asks, “Why did this happen?”'),
  fact('Data from outside the firm may be needed to find the reason for a change.', 'The reason for a change is found in the firm’s own data in every case.', 'A new rival or a wet summer does not stand in the firm’s books.'),
  fact('Predictive analytics works with probabilities, so it can be wrong.', 'Predictive analytics tells the future with certainty.', 'It says what is likely, given the past.'),
  fact('Predictive analytics needs past data, often in large amounts.', 'Predictive analytics works best without any past data.', 'It learns its patterns from what has been recorded.'),
  fact('Prescriptive analytics compares possible actions and recommends one.', 'Prescriptive analytics lists past events and leaves it at that.', 'It asks, “What should we do?”'),
  fact('Prescriptive analytics is the most demanding of the four kinds.', 'Prescriptive analytics is the simplest of the four kinds.', 'It needs a forecast for each possible action, and a goal to judge them by.'),
];
const four = factTemplate({ id: 'D08.true-of-the-four-kinds', conceptId: 'c1', difficulty: 'easy', about: 'the four kinds of analytics', facts: FOUR, hints: ['What happened, why, what may come, what to do?'] });
const fourTf = tfTemplate({ id: 'D08.tf-the-four-kinds', conceptId: 'c1', difficulty: 'easy', facts: FOUR, hints: ['What happened, why, what may come, what to do?'] });

// ---------------------------------------------------------------- c2

const steps = classifyTemplate({
  id: 'D08.which-step-of-describing',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    metric: { label: 'Decide the measures', means: 'In this step it is settled which figures show whether a goal is reached.' },
    need: { label: 'Identify the data needed', means: 'In this step the sources that hold the needed data are listed.' },
    prep: { label: 'Collect and prepare the data', means: 'In this step the data are fetched, cleaned and brought into shape.' },
    work: { label: 'Analyse the data', means: 'In this step totals, averages and patterns are worked out.' },
    show: { label: 'Present the results', means: 'In this step findings are shown so that others understand them.' },
  },
  ask: 'To which step of descriptive analytics does this belong?',
  hints: ['Measures, sources, preparation, calculation, or showing?'],
  items: [
    item('The firm agrees that “days to deliver” will show whether service improves.', 'metric', 'need', 'A measure for a goal is being settled.'),
    item('All branches adopt the same meaning of “new customer”.', 'metric', 'prep', 'A measure has to mean the same everywhere.'),
    item('It is listed that dispatch dates are in the store’s system, and complaints in the call centre’s.', 'need', 'prep', 'The sources are being found, not yet emptied.'),
    item('The team finds out which report holds the working hours.', 'need', 'work', 'The source of the needed data is being found.'),
    item('Dates typed in three ways are brought into one form.', 'prep', 'need', 'The data are being cleaned.'),
    item('Files from the branches are fetched, and double entries are taken out.', 'prep', 'work', 'The data are fetched and cleaned.'),
    item('The average delivery time is worked out for each month.', 'work', 'show', 'A summary figure is worked out.'),
    item('This year’s figures are set against last year’s to find the change in per cent.', 'work', 'metric', 'A pattern in the data is worked out.'),
    item('A line chart with one sentence goes to the managers.', 'show', 'work', 'The finding is being shown.'),
    item('The results are put on a page that staff without training can read.', 'show', 'metric', 'The finding is being shown to others.'),
  ],
});

const tools = classifyTemplate({
  id: 'D08.which-kind-uses-this-method',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: KINDS,
  ask: 'A firm uses this method for the purpose named. To which kind of analytics does it belong?',
  hints: ['Go by the purpose. The same method can serve several kinds.'],
  items: [
    item('Adding up single bills to totals by month, to report the year', 'what', 'why', 'Adding up data serves to describe.'),
    item('Working out averages and shares, to sum up a survey', 'what', 'next', 'Summary figures describe what was found.'),
    item('Drilling down from the total to single branches, to find the source of a loss', 'why', 'what', 'Going into detail serves to find the reason.'),
    item('Working out a correlation, to see what may lie behind the rise in returns', 'why', 'next', 'A link is looked for in order to explain.'),
    item('Extending a trend line into the coming year, to estimate sales', 'next', 'what', 'The line is used to estimate the future.'),
    item('Training a program on old loans, to rate new ones', 'next', 'why', 'The trained program estimates what new borrowers will do.'),
    item('Trying out a thousand delivery plans on the computer, to pick the cheapest', 'act', 'next', 'Actions are compared, and one is recommended.'),
    item('Applying rules to a forecast, to say how much to order', 'act', 'next', 'The outcome is a recommended action.'),
  ],
});

const DESCRIBE: Fact[] = [
  fact('A measure must mean the same in all branches before its figures are added up.', 'A total is sound even if each branch means something else by the measure.', 'One branch may count bills and another visitors. Their sum means nothing.'),
  fact('Preparing the data often takes more time than the calculations.', 'Preparing the data takes hardly any time, so it need not be planned.', 'Gaps, double entries and unlike forms have to be dealt with before anything is added up.'),
  fact('An average can hide that the single values lie far apart.', 'An average tells all that there is to know about the single values.', 'Waits of 1 and 19 minutes have the same average as two waits of 10 minutes.'),
  fact('A summary of this year says more when last year stands beside it.', 'A summary of this year is complete without any figure to compare it with.', 'An income that looks good may be lower than that of the year before.'),
  fact('The measures should be settled before the data are fetched.', 'The data should be fetched first, and the measures settled afterwards.', 'The measure decides which data are needed, and from which source.'),
  fact('Results of descriptive analytics should be understood by people without training.', 'Results of descriptive analytics are meant for trained analysts only.', 'Managers, staff and owners use them in their daily work.'),
  fact('Counting the likes and comments of a week is a descriptive task.', 'Counting the likes and comments of a week is a predictive task.', 'The count sums up what people have done, not what they will do.'),
];
const describing = factTemplate({ id: 'D08.true-of-describing', conceptId: 'c2', difficulty: 'easy', about: 'descriptive analytics', facts: DESCRIBE, hints: ['Measures, sources, preparation, analysis, presentation: what can go wrong at each step?'] });

// ---------------------------------------------------------------- c3

const REGIONS = [['North', 'East', 'South'], ['Shops', 'Web', 'Dealers'], ['Tea', 'Coffee', 'Spices']] as const;
const contribution = figureTemplate({
  id: 'D08.share-in-the-rise',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const names = rng.pick(REGIONS);
    const total = rng.pick([40, 50, 80, 100, 200]);
    const p = rng.pick([[50, 30, 20], [60, 25, 15], [45, 35, 20], [70, 40, -10], [80, 40, -20], [55, 35, 10]]);
    const rise = rng.shuffle(p).map((x) => (x * total) / 100);
    const old = [0, 1, 2].map(() => rng.step(100, 600, 20));
    const i = rng.int(0, 2);
    const mine = rise[i] as number;
    if (mine <= 0 || rise.some((x) => !exact(x))) return null;
    const now = old.map((x, j) => x + (rise[j] as number));
    const ans = (mine / total) * 100;
    const o = old[i] as number;
    const up = sum(rise.filter((x) => x > 0));
    const best = [0, 1, 2].filter((j) => j !== i).reduce((a, b) => ((rise[a] as number) > (rise[b] as number) ? a : b));
    return {
      text: `Total sales rose by ₹ ${total} lakh. A manager asks where the rise comes from. What percentage of the total rise is due to “${names[i]}”?`,
      tables: [table(['Part', 'Last year (₹ lakh)', 'This year (₹ lakh)'], [...names.map((x, j) => [x, count(old[j] as number), count(now[j] as number)]), ['Total', count(sum(old)), count(sum(now))]])],
      hints: [`By how many lakh did “${names[i]}” rise?`],
      working: [{ title: `Rise of “${names[i]}”`, text: `${count(now[i] as number)} - ${count(o)} = ${count(mine)}` }, { title: 'Share in the total rise', text: `${count(mine)} ÷ ${total} = ${toDecimals(ans, 1)}%` }],
      explanation: `“${names[i]}” brought ₹ ${count(mine)} lakh of the rise of ₹ ${total} lakh, or ${toDecimals(ans, 1)}%.${up > total ? ' One part fell, so the other two brought more than 100% together.' : ''}`,
      answer: ans,
      errors: [
        err((mine / o) * 100, `Gave the growth of “${names[i]}” itself.`, 'The question asks for its part in the total rise.', true),
        err(((now[i] as number) / sum(now)) * 100, `Gave the share of “${names[i]}” in this year’s sales.`, 'A large part need not bring a large rise.'),
        err((total / sum(old)) * 100, 'Gave the growth of total sales.', 'The question asks who brought it.'),
        err(((rise[best] as number) / total) * 100, `Gave the part of “${names[best]}”.`, `The question asks for “${names[i]}”.`),
        err((mine / (sum(rise.map(Math.abs)) + total)) * 100, 'Divided by twice the change.', 'The total rise is the whole here.'),
      ],
    };
  },
  check: (q) => { const n = /due to “(.+?)”/.exec(q.prompt.text)?.[1] as string; return ((val(q, n, 2) - val(q, n, 1)) * 100) / (val(q, 'Total', 2) - val(q, 'Total', 1)); },
});

const CELLS = [['North, shops', 'North, web', 'South, shops', 'South, web'], ['Pune, shirts', 'Pune, shoes', 'Surat, shirts', 'Surat, shoes'], ['Day shift, line 1', 'Day shift, line 2', 'Night shift, line 1', 'Night shift, line 2']] as const;
const drill = computedTextTemplate({
  id: 'D08.where-does-the-fall-come-from',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const names = rng.shuffle([...rng.pick(CELLS)]);
    // The main fall, a small part that fell by a larger percentage, the largest part with a slight fall, and a part that rose.
    const main = { a: rng.step(300, 500, 20), d: -rng.step(60, 100, 10) };
    const tiny = { a: rng.step(30, 50, 5), d: -rng.step(15, 25, 5) };
    const huge = { a: rng.step(700, 950, 50), d: -rng.step(10, 30, 5) };
    const plus = { a: rng.step(150, 280, 10), d: rng.step(10, 40, 10) };
    const four4 = [main, tiny, huge, plus].map((x, i) => ({ ...x, name: names[i] as string }));
    const [m, t, h, p] = four4 as [typeof four4[0], typeof four4[0], typeof four4[0], typeof four4[0]];
    const all = sum(four4.map((x) => x.d));
    const pct = (x: { a: number; d: number }) => `${toDecimals(Math.abs((x.d / x.a) * 100), 1)}%`;
    const rows = rng.shuffle(four4);
    return {
      text: `Output fell by ₹ ${-all} lakh in all. Drill down into the four parts. Which part explains most of the fall?`,
      tables: [table(['Part', 'Last year (₹ lakh)', 'This year (₹ lakh)'], rows.map((x) => [x.name, count(x.a), count(x.a + x.d)]))],
      hints: ['Work out the change in ₹ lakh for each part.'],
      working: rows.map((x) => ({ title: x.name, text: `${x.d < 0 ? 'down' : 'up'} by ${Math.abs(x.d)}` })),
      explanation: `“${m.name}” lost ₹ ${-m.d} lakh, more than any other part. The search for the reason should begin there.`,
      correct: m.name,
      errors: [
        err(t.name, 'Went by the largest fall in per cent.', `“${t.name}” fell by ${pct(t)}, but that is only ₹ ${-t.d} lakh.`, true),
        err(h.name, 'Went by the size of the part.', `“${h.name}” is the largest part, but it lost only ₹ ${-h.d} lakh.`),
        err(p.name, 'Overlooked the direction of the change.', `“${p.name}” rose by ₹ ${p.d} lakh.`),
      ],
    };
  },
  check: (q) => { const rs = q.prompt.tables?.[0]?.rows ?? []; return rs.map((r) => ({ n: r[0] as string, d: Number((r[2] ?? '').replace(/,/g, '')) - Number((r[1] ?? '').replace(/,/g, '')) })).reduce((a, b) => (b.d < a.d ? b : a)).n; },
});

const WHY: Scene[] = [
  {
    stem: 'Sales of umbrellas and the number of traffic accidents rise and fall together. An analyst writes, “Umbrellas cause accidents.” What is the most likely explanation?',
    correct: 'Rain moves both of them',
    wrong: [
      err('Accidents lead people to buy umbrellas', 'Turned the cause round.', 'Nobody buys an umbrella because of an accident.', true),
      err('Umbrellas block the view of drivers', 'Made up a cause to fit the figures.', 'Something else explains both better.'),
      err('The two must have been added up wrongly', 'Doubted the figures.', 'They can be right. Only the conclusion is wrong.'),
    ],
    why: 'A third thing can move two others. A link in the data is where the search begins, not where it ends.',
  },
  {
    stem: 'Sales fell in June. In June the price was raised, a rival opened next door, and it rained for three weeks. What would show best how much the price mattered?',
    correct: 'Sales of like shops that had the rain and no price rise',
    wrong: [
      err('The opinion of the person who raised the price', 'Asked for a view, not for data.', 'This person has a stake in the answer.', true),
      err('Sales of the same shop in the month of July', 'Looked at a month with the same three causes.', 'The price and the rival are still there in July.'),
      err('The average price of all goods in the country', 'Took a figure without bearing on the shop.', 'It does not separate the three causes.'),
    ],
    why: 'To find the effect of one cause, compare cases that are alike in all other things.',
  },
  {
    stem: 'Profit fell by ₹ 30 lakh. A report states: “Material costs rose by ₹ 45 lakh, and sales by ₹ 15 lakh.” The board asks why material costs rose. Which step comes next?',
    correct: 'Split the rise into price, quantity and waste',
    wrong: [
      err('Forecast the material costs of the next year', 'Went on to predicting.', 'The reason for the rise is still unknown.', true),
      err('Repeat the report with a larger chart', 'Showed the same facts again.', 'The board knows that costs rose. It asks why.'),
      err('Order the buyers to spend ₹ 45 lakh less', 'Went on to acting.', 'If the quantity rose with sales, this would stop production.'),
    ],
    why: 'Diagnosis goes from one level to the next: from profit to cost, and from cost to what drives it.',
  },
  {
    stem: 'The share of late deliveries rose in every one of three depots, yet it fell for the firm as a whole. How can this be?',
    correct: 'More parcels now go through the depot with the lowest share',
    wrong: [
      err('It cannot be, so one of the figures must be false', 'Trusted a rule that does not hold.', 'The total depends on the weights of the depots too.', true),
      err('The three depots now handle an equal number of parcels', 'Took equal weights for the reason.', 'Equal weights do not in general lower the total.'),
      err('Late deliveries were counted twice in the first year', 'Guessed at a slip.', 'No slip is needed to explain it.'),
    ],
    why: 'The total is a weighted average. If more weight moves to the best depot, the total can improve while each part gets worse.',
  },
  {
    stem: 'After a training course, the ten weakest sellers improved. The firm praises the course. What should be checked before it is repeated?',
    correct: 'Whether weak sellers without the course improved as well',
    wrong: [
      err('Whether the ten sellers enjoyed the food at the course', 'Thought of a side matter.', 'It does not show an effect on sales.', true),
      err('Whether the ten best sellers are still the ten best', 'Looked at another group.', 'They did not take the course, and did not start low.'),
      err('Nothing, since the improvement proves the effect', 'Took “after” for “because of”.', 'A very bad month is often followed by a better one anyhow.'),
    ],
    why: 'Those who had an unusually bad month tend to do better in the next. Only a group for comparison shows what the course did.',
  },
  {
    stem: 'A hospital finds that patients of its best surgeon die more often than those of others. What should be looked at first?',
    correct: 'Whether this surgeon gets the most serious cases',
    wrong: [
      err('Whether this surgeon should be dismissed at once', 'Acted before finding the reason.', 'The figure may say more about the patients than about the surgeon.', true),
      err('Whether deaths should be left out of the report', 'Wanted to hide the figure.', 'The figure is true and needs an explanation.'),
      err('Whether other surgeons get more patients to treat', 'Looked at the number of patients.', 'A rate of deaths is not explained by numbers alone.'),
    ],
    why: 'If the groups differ from the start, their results cannot be compared as they stand.',
  },
  {
    stem: 'An analyst tests 200 possible reasons for a fall in sales. With one of them, the link looks strong. What is the danger?',
    correct: 'With so many tries, one strong link may be mere chance',
    wrong: [
      err('There is no danger, since the strongest link is the reason', 'Took the winner for the truth.', 'Among 200 tries, one will look good by luck.', true),
      err('A fall in sales can have no more than one single reason', 'Made up a rule.', 'Several reasons can act together.'),
      err('Two hundred reasons are too few for a serious test', 'Turned the danger round.', 'More tries bring more links by chance.'),
    ],
    why: 'The link should be tested again on other data, and there should be a sensible reason behind it.',
  },
  {
    stem: 'Costs of power rose by 20%. The plant head blames the new machine. The machine was installed in May, and power costs have been rising since January. What follows?',
    correct: 'The machine cannot explain the rise before May',
    wrong: [
      err('The machine caused all of it, as it is new', 'Overlooked the order in time.', 'A cause cannot come after its effect.', true),
      err('The machine must have been used since January', 'Bent the facts to fit the view.', 'It was installed in May.'),
      err('Power costs and machines have nothing in common', 'Went too far.', 'The machine may still have added to the rise since May.'),
    ],
    why: 'A cause comes before its effect. The order in time is one of the simplest tests of an explanation.',
  },
];
const whyT = sceneTemplate({ id: 'D08.what-lies-behind-it', conceptId: 'c3', difficulty: 'complex', scenes: WHY, hints: ['Could something else explain it: a third cause, another mix, chance, or the order in time?'] });

// ---------------------------------------------------------------- c7

const driven = pickTemplate({
  id: 'D08.better-model-or-better-data',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    model: { label: 'Model-driven', means: 'The method is improved, while the data stay as they are.', chosen: 'Chose a case in which the method is improved.' },
    data: { label: 'Data-driven', means: 'The data are improved, while the method stays as it is.', chosen: 'Chose a case in which the data are improved.' },
  },
  asks: { model: 'A forecast can be improved by a better method (model-driven) or by better data (data-driven). Which of these is model-driven?', data: 'A forecast can be improved by a better method (model-driven) or by better data (data-driven). Which of these is data-driven?' },
  hints: ['What changes: the method, or the data that go in?'],
  items: [
    item('The team replaces its straight line by a neural network', 'model', 'data', 'The method changes, and the data stay.'),
    item('Three methods are run over the same file, and the best is kept', 'model', 'data', 'The search is for a better method.'),
    item('The program is given more layers, with the same examples as before', 'model', 'data', 'The method changes, and the data stay.'),
    item('The weights in the formula are tuned until the error is smallest', 'model', 'data', 'The method is being tuned.'),
    item('Wrong labels in the examples are looked up and corrected', 'data', 'model', 'The data get better, and the method stays.'),
    item('Examples from towns that had been missing are added', 'data', 'model', 'The data get more complete, and the method stays.'),
    item('Double pictures are taken out of the set of examples', 'data', 'model', 'The data get cleaner, and the method stays.'),
    item('Rules are set for who may enter and change the records', 'data', 'model', 'Looking after the data improves what goes in.'),
  ],
});

const MODEL: Scene[] = [
  {
    stem: 'A forecast is poor. The data have many typing errors, and the northern branches are missing. The team wants to buy a more advanced program. What is the best advice?',
    correct: 'Repair and complete the data first, then judge the program',
    wrong: [
      err('Buy the program, since a strong model makes up for weak data', 'Trusted in the method alone.', 'It would learn the errors, and would know nothing of the north.', true),
      err('Give up forecasting, since data with errors cannot be repaired', 'Gave up too soon.', 'Typing errors can be found, and the branches can be asked.'),
      err('Buy the program and leave out the southern branches as well', 'Made the data worse.', 'Then hardly anything would be left to learn from.'),
    ],
    why: 'No model gets better results out of bad data than the data allow.',
  },
  {
    stem: 'A model that reads X-ray pictures did very well in its test. Later it is found that many test pictures were copies of those it had learnt from. What does the test show?',
    correct: 'Little, as the model had seen these pictures before',
    wrong: [
      err('A great deal, as the model did very well in the test', 'Trusted the score.', 'It is easy to give the right answer to a question one has seen.', true),
      err('That the model is poor and must not be used at all', 'Concluded too much.', 'The test does not show that either. A fair test is needed.'),
      err('That pictures cannot be used for testing a model', 'Blamed the kind of data.', 'Pictures are fine, if they are new to the model.'),
    ],
    why: 'A test counts only if the cases are new. Copies in both sets make a model look better than it is.',
  },
  {
    stem: 'A model for loans learnt from customers in large cities. A bank wants to use it in villages. What should come first?',
    correct: 'A test on village loans whose outcome is known',
    wrong: [
      err('Nothing, since a loan is a loan wherever it is given', 'Took all customers for alike.', 'Income in villages may come once a year, after the harvest.', true),
      err('A new colour scheme for the village branches', 'Thought of the look.', 'It does not touch the forecast.'),
      err('A larger computer, as villages are far away', 'Thought of the machine.', 'Distance has no bearing on it.'),
    ],
    why: 'A model holds for cases like those from which it learnt. For others it has to be tested, and perhaps taught again.',
  },
  {
    stem: 'Two teams work on one forecast. Team A tries ten methods on the same file and gains 1%. Team B corrects the dates in the file and gains 9%. What is the lesson?',
    correct: 'Better data can bring more than a better method',
    wrong: [
      err('Methods do not matter, so any of them will do', 'Went too far.', 'Team A gained something too. Both should go hand in hand.', true),
      err('Team A should have tried a hundred methods', 'Wanted more of the same.', 'With wrong dates, a hundred methods meet the same limit.'),
      err('Correcting data is cheating, so it does not count', 'Mistook care for fraud.', 'Putting wrong dates right makes the file true.'),
    ],
    why: 'Data-driven and model-driven work belong together. Work on the data is the part that is often neglected.',
  },
  {
    stem: 'A manager says, “The program decides on its own now. We need nobody who understands the data.” What is the best reply?',
    correct: '“People must watch the data, since the world and the records change.”',
    wrong: [
      err('“True, since a program that has learnt once will stay right for good.”', 'Took a model for finished.', 'Customers, prices and forms change, and the model does not notice.', true),
      err('“True, as long as the program is started again every single morning.”', 'Thought of the machine.', 'A restart does not teach the program anything.'),
      err('“False, since a program can never decide or recommend anything.”', 'Went too far.', 'It can recommend, within what it has learnt.'),
    ],
    why: 'A model has to be looked after: its data checked, its results compared with what really happened.',
  },
  {
    stem: 'For a new product there are no past sales at all. The sales head wants a forecast from a method that learns from past data. What is possible?',
    correct: 'Use sales of similar products or a trial, and say how unsure it is',
    wrong: [
      err('Run the method on an empty file and take what it prints', 'Expected something from nothing.', 'Without data there is nothing to learn from.', true),
      err('Take last year’s total sales of the whole firm as the forecast', 'Took a figure without bearing on it.', 'It says nothing about the new product.'),
      err('Make up past sales, so that the method has something to learn', 'Invented data.', 'The forecast would be as invented as the data.'),
    ],
    why: 'If the right data are missing, look for the closest ones, or create them by a trial.',
  },
  {
    stem: 'A model for hiring was taught with the files of past staff, nearly all of whom came from two colleges. It now prefers applicants from these colleges. What is the root of the trouble?',
    correct: 'The examples carry the old choice within them',
    wrong: [
      err('The model has too few layers to be fair', 'Looked for the fault in the method.', 'With more layers it would copy the old choice even better.', true),
      err('Applicants from other colleges are worse', 'Took the result for a proof.', 'The model has hardly seen any of them.'),
      err('Computers like some colleges more than others', 'Took a program for a person.', 'It has no liking. It repeats its examples.'),
    ],
    why: 'What goes in comes out. A fairer set of examples is the first remedy.',
  },
  {
    stem: 'A model forecasts sales well for two years. Then a new tax changes all prices, and its errors treble. What should the firm do?',
    correct: 'Teach the model anew with data since the change',
    wrong: [
      err('Wait until prices go back to what they were', 'Hoped that the world will fit the model.', 'The model has to fit the world.', true),
      err('Leave the errors out of the monthly report', 'Hid the trouble.', 'The forecasts would stay as bad.'),
      err('Multiply each of the forecasts by three', 'Took the size of the errors for a factor.', 'The errors trebled, not the sales.'),
    ],
    why: 'When the conditions change, the old patterns no longer hold, and fresh data are needed.',
  },
];
const modelT = sceneTemplate({ id: 'D08.model-or-data', conceptId: 'c7', difficulty: 'complex', scenes: MODEL, hints: ['Can the model know this from the data that it was given?'] });

const mix = statementsTemplate({ id: 'D08.statements-on-the-four-kinds', conceptId: 'c1', difficulty: 'complex', about: 'analytics', facts: FOUR, hints: ['What happened, why, what may come, what to do?'] });

export const kindTemplates: Template[] = [kind, four, fourTf, steps, describing, tools, contribution, drill, whyT, driven, modelT, mix].map((t) => twoMarks(t as Template) as Template);
