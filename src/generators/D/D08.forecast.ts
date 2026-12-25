/** D08 templates, second half: forecasts (c4), how good they are (c5), and the recommended action (c6). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  PERCENT_1, PLAIN_1, computedTextTemplate, count, err, exact, fact, factTemplate, figureTemplate, orderTemplate, rupees, sum, tidy, twoMarks,
  type Chain, type Fact,
} from './D01.shared';

const nums = (q: { prompt: { tables?: { rows: string[][] }[] } }) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/[^\d.]/g, ''))));

// ---------------------------------------------------------------- c4

const smooth = figureTemplate({
  id: 'D08.next-forecast-by-smoothing',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PLAIN_1,
  build(rng) {
    const a = rng.pick([0.1, 0.2, 0.3, 0.4, 0.6, 0.7]);
    const f = rng.step(200, 600, 10);
    const gap = rng.pick([-120, -100, -80, -60, 60, 80, 100, 120]);
    const act = f + gap;
    const ans = tidy(f + a * gap);
    return {
      text: `A firm forecasts by exponential smoothing: new forecast = α × last actual figure + (1 − α) × last forecast, with α = ${a}. For May it had forecast ${f} units, and ${act} units were sold. What is the forecast for June?`,
      hints: [`The actual figure gets the weight ${a}. Which weight does the old forecast get?`],
      working: [{ title: 'Weights', text: `${a} for the actual figure, ${tidy(1 - a, 1)} for the old forecast` }, { title: 'New forecast', text: `${a} × ${act} + ${tidy(1 - a, 1)} × ${f} = ${toDecimals(ans, 1)}` }],
      explanation: `The old forecast missed by ${Math.abs(gap)} units. With α = ${a}, the new one moves by ${tidy(a * Math.abs(gap), 1)} units towards the actual figure: ${toDecimals(ans, 1)}.`,
      answer: ans,
      errors: [
        err(a * f + (1 - a) * act, 'Exchanged the two weights.', `The weight α = ${a} belongs to the actual figure.`, true),
        err(f - a * gap, 'Moved the forecast in the wrong direction.', `The actual figure was ${gap > 0 ? 'above' : 'below'} the forecast, so the new forecast goes ${gap > 0 ? 'up' : 'down'}.`),
        err((f + act) / 2, 'Took the plain average.', 'The two figures have different weights.'),
        err(act, 'Took the last actual figure as the forecast.', 'That would be so only with α = 1.'),
        err(f, 'Kept the old forecast.', 'That would be so only with α = 0.'),
        err(act + a * gap, 'Started from the actual figure.', 'The old forecast is the starting point, and a part of its error is added.'),
      ],
    };
  },
  check: (q) => { const [a, f, x] = [/α = ([\d.]+)\. For/, /forecast (\d+) units/, /and (\d+) units were/].map((re) => Number(re.exec(q.prompt.text)?.[1])) as [number, number, number]; return f + a * (x - f); },
});

const seasonal = figureTemplate({
  id: 'D08.trend-with-the-season',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PLAIN_1,
  build(rng) {
    const a = rng.step(200, 500, 20);
    const b = rng.pick([4, 5, 6, 8, 10]);
    const quarter = rng.int(1, 4);
    const t = 4 + quarter - 1;
    const idx = rng.pick([70, 75, 80, 90, 110, 120, 125, 130]);
    const trend = a + b * t;
    const ans = (trend * idx) / 100;
    if (!exact(ans, 1)) return null;
    const say = ['first', 'second', 'third', 'fourth'][quarter - 1] as string;
    return {
      text: `The trend of quarterly sales is y = ${a} + ${b}t (₹ lakh), where t = 0 stands for the first quarter of 2025, t = 1 for the second, and so on. In the ${say} quarter, sales are usually ${idx}% of the trend. What are the forecast sales for the ${say} quarter of 2026?`,
      hints: ['Which t belongs to this quarter? Count on from 0.', 'First the trend, then the season.'],
      working: [
        { title: 'Number of the quarter', text: `t = ${t}` },
        { title: 'Trend', text: `${a} + ${b} × ${t} = ${trend}` },
        { title: 'With the season', text: `${trend} × ${idx}% = ${toDecimals(ans, 1)}` },
      ],
      explanation: `The trend for t = ${t} is ${trend}. The ${say} quarter usually reaches ${idx}% of it, so the forecast is ₹ ${toDecimals(ans, 1)} lakh.`,
      answer: ans,
      errors: [
        err(trend, 'Left out the season.', `This quarter usually reaches ${idx}% of the trend.`, true),
        err((trend / idx) * 100, 'Divided by the seasonal figure.', 'The trend is multiplied by it. Dividing would take a season out.'),
        err(((a + b * (quarter - 1)) * idx) / 100, 'Took the same quarter of 2025.', 'The year 2026 begins with t = 4.'),
        err(((a + b * t * 3) * idx) / 100, 'Counted months in place of quarters.', 't goes up by 1 for each quarter.'),
        err(a + (b * t * idx) / 100, 'Applied the season to the growth only.', 'It applies to the whole trend value.'),
        err(trend + idx, `Added ${idx} to the trend.`, 'The seasonal figure is a percentage.'),
      ],
    };
  },
  check: (q) => {
    const m = /y = (\d+) \+ (\d+)t .+ In the (\w+) quarter, sales are usually (\d+)%/.exec(q.prompt.text);
    const t = 4 + ['first', 'second', 'third', 'fourth'].indexOf(m?.[3] ?? '');
    return ((Number(m?.[1]) + Number(m?.[2]) * t) * Number(m?.[4])) / 100;
  },
});

const PREDICT: Fact[] = [
  fact('A forecast should come with a word on how far off it may be.', 'A forecast should be given as one exact figure, without any doubt.', 'One figure alone looks safer than it is.'),
  fact('Forecasts for next week are in general closer than forecasts for five years ahead.', 'Forecasts for five years ahead are in general closer than those for next week.', 'The further ahead, the more can happen in between.'),
  fact('In exponential smoothing, a high α makes the forecast follow the latest figures faster.', 'In exponential smoothing, a high α makes the forecast slower to follow the latest figures.', 'α is the weight of the latest actual figure.'),
  fact('A method that fits the past perfectly may still forecast badly.', 'A method that fits the past perfectly is sure to forecast well.', 'It may have learnt chance details that will not come again.'),
  fact('A part of the data should be kept back to test the model.', 'All data should be used for teaching the model, and none for a test.', 'Only cases that the model has not seen show how well it forecasts.'),
  fact('A pattern of the past helps only as long as conditions stay alike.', 'A pattern of the past holds whatever may change.', 'A new law or a new rival can end it overnight.'),
  fact('Classification forecasts a class, such as “will pay late”. Regression forecasts a figure.', 'Classification forecasts a figure in rupees. Regression forecasts a class.', 'Sales of ₹ 42 lakh are a figure. “Will leave” or “will stay” is a class.'),
];
const predict = factTemplate({ id: 'D08.true-of-forecasts', conceptId: 'c4', difficulty: 'medium', about: 'predictive analytics', facts: PREDICT, hints: ['A forecast learns from the past and is tested by the future.'] });

const CHAINS: Chain[] = [
  { scene: 'A bank wants a model that warns of late payment.', steps: ['Settle what counts as a late payment', 'Gather old loans, each marked late or on time by this rule', 'Put every fifth of the marked loans aside', 'Let the model learn from the loans not put aside', 'Count how many of the loans put aside the model calls rightly'], why: 'The rule marks the loans, the test loans are taken out before the model learns, and only a model that has learnt can be tested.' },
  { scene: 'A bakery wants to forecast how many loaves it will sell.', steps: ['Fetch the daily sales of three years', 'Correct the slips in the sales fetched', 'Keep the last of the corrected years back', 'Fit a trend and a season to the years not kept back', 'Compare the forecasts of this trend and season with the year kept back'], why: 'Sales are corrected once they have been fetched, one year is kept back before the fitting, and a forecast can be compared only when it exists.' },
  { scene: 'A firm wants to know which of its staff may leave.', steps: ['Collect the records of staff who left and of staff who stayed', 'Choose the features in these records that may matter', 'Teach a model with the features chosen', 'Try the model on staff whose records it has not seen', 'Use the model, once the trial has shown few errors'], why: 'Features are chosen from the records, the model learns from the features, and it is used only after a trial on new cases.' },
  { scene: 'An old forecast of prices has become poor. The buyers want it mended.', steps: ['Ask the buyers how large an error they can bear', 'Measure whether the old model goes beyond this error', 'Look for the reason why the model goes beyond the error', 'Put the reason right, and teach the model anew', 'Measure the error of the newly taught model'], why: 'The error allowed is the yardstick, the reason is looked for once the fault is known, and a mended model has to be measured again.' },
];
const building = orderTemplate({ id: 'D08.order-of-building-a-model', conceptId: 'c4', difficulty: 'complex', chains: CHAINS, hints: ['Which step uses what another step has produced?', 'Cases for the test must be new to the model.'] });

// ---------------------------------------------------------------- c5

const MONTHS = ['January', 'February', 'March', 'April'] as const;
const mad = figureTemplate({
  id: 'D08.mean-absolute-error',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PLAIN_1,
  build(rng) {
    const f = MONTHS.map(() => rng.step(200, 500, 10));
    const signs = rng.pick([[1, -1, 1, 1], [-1, 1, -1, -1], [1, 1, -1, 1], [-1, -1, 1, -1], [1, -1, -1, 1]]);
    const e = signs.map((s) => s * rng.int(4, 40));
    const abs = e.map(Math.abs);
    const total = sum(abs);
    const net = Math.abs(sum(e));
    const ans = total / 4;
    if (!exact(ans, 1) || net < 4 || net / 4 > ans * 0.8 || new Set(abs).size < 4) return null;
    const act = f.map((x, i) => x + (e[i] as number));
    const mid = [...abs].sort((x, y) => x - y);
    return {
      text: 'How good was this forecast? Find the mean absolute error, which is the average size of the errors without regard to their signs.',
      tables: [table(['Month', 'Forecast (units)', 'Actual (units)'], MONTHS.map((m, i) => [m, String(f[i]), String(act[i])]))],
      hints: ['Take each error as a positive number.'],
      working: [{ title: 'Errors without signs', text: abs.join(', ') }, { title: 'Average', text: `${total} ÷ 4 = ${toDecimals(ans, 1)}` }],
      explanation: `On average the forecast missed by ${toDecimals(ans, 1)} units. With their signs, errors up and down would cancel, and the forecast would look better than it was.`,
      answer: ans,
      errors: [
        err(net / 4, 'Let errors up and down cancel.', 'The signs are left out before the average is taken.', true),
        err(total, 'Gave the sum of the errors.', 'It has to be divided by the four months.'),
        err(Math.max(...abs), 'Gave the largest error.', 'The average of all four is asked for.'),
        err(((mid[1] as number) + (mid[2] as number)) / 2, 'Took the middle of the errors.', 'This is their median, not their mean.'),
        err(total / 3, 'Divided by three.', 'There are four months.'),
        err(Math.min(...abs), 'Gave the smallest error.', 'The average of all four is asked for.'),
      ],
    };
  },
  check: (q) => sum(nums(q).map((r) => Math.abs((r[0] as number) - (r[1] as number)))) / 4,
});

const better = computedTextTemplate({
  id: 'D08.which-forecast-was-better',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const act = [0, 1, 2, 3].map(() => rng.step(200, 400, 10));
    const big = rng.int(14, 26);
    const more = rng.int(2, 8);
    // One method swings widely, so that its errors cancel. The other one is a little too low or too high each month.
    const swing = rng.pick([[1, -1, 1, -1], [-1, 1, 1, -1], [1, 1, -1, -1]]).map((s, i) => s * (big + (i % 2) * more));
    const side = rng.pick([1, -1]);
    const close = [0, 1, 2, 3].map(() => side * rng.int(4, 10));
    const mean = (e: number[]) => sum(e.map(Math.abs)) / 4;
    const net = (e: number[]) => Math.abs(sum(e)) / 4;
    const [ms, mc, ns] = [mean(swing), mean(close), net(swing)];
    if (ns >= mc || ![ms, mc, ns].every((x) => exact(x, 1))) return null;
    const flip = rng.int(0, 1) === 1;
    const [S, C] = flip ? ['A', 'B'] : ['B', 'A'];
    const e = { [S as string]: swing, [C as string]: close } as Record<string, number[]>;
    const row = (m: string) => act.map((x, i) => x + ((e[m] as number[])[i] as number));
    const [ra, rb] = [row('A'), row('B')];
    return {
      text: 'Two methods were tried on the same four months. Judge them by the mean absolute error. Which method was better, and by which figure?',
      tables: [table(['Month', 'Actual', 'Method A', 'Method B'], MONTHS.map((m, i) => [m, String(act[i]), String(ra[i]), String(rb[i])]))],
      hints: ['Work out the error of each method for each month, and leave the signs out.'],
      working: ['A', 'B'].map((m) => ({ title: `Method ${m}`, text: `${(e[m] as number[]).map(Math.abs).join(' + ')} = ${sum((e[m] as number[]).map(Math.abs))}; ÷ 4 = ${toDecimals(mean(e[m] as number[]), 1)}` })),
      explanation: `Method ${C} misses by ${toDecimals(mc, 1)} on average, and method ${S} by ${toDecimals(ms, 1)}. The errors of method ${S} cancel if their signs are kept, which hides how large they are.`,
      correct: `Method ${C}, with ${toDecimals(mc, 1)}`,
      errors: [
        err(`Method ${S}, with ${toDecimals(ns, 1)}`, 'Let errors up and down cancel.', 'The mean absolute error leaves the signs out.', true),
        err(`Method ${S}, with ${toDecimals(ms, 1)}`, 'Took the larger error for the better one.', 'The smaller the error, the better the forecast.'),
        err(`Method ${C}, with ${toDecimals(mc * 4, 1)}`, 'Gave the sum of the errors.', 'It has to be divided by the four months.'),
      ],
    };
  },
  check: (q) => {
    const r = nums(q) as [number, number, number][];
    const [a, b] = [1, 2].map((k) => sum(r.map((x) => Math.abs((x[k] as number) - x[0]))) / 4) as [number, number];
    return a < b ? `Method A, with ${toDecimals(a, 1)}` : `Method B, with ${toDecimals(b, 1)}`;
  },
});

const WHO = [['paid late', 'paid on time', 'loans'], ['left', 'stayed', 'customers'], ['were faulty', 'were sound', 'parts']] as const;
interface Test { tp: number; fn: number; fp: number; tn: number; all: number }
function test(rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0]): Test | null {
  const all = rng.pick([500, 1000, 2000]);
  const bad = (all * rng.pick([10, 15, 20, 25])) / 100;
  const tp = (bad * rng.step(50, 90, 5)) / 100;
  const fp = ((all - bad) * rng.pick([4, 5, 8, 10, 15, 20])) / 100;
  return exact(tp) && exact(fp) ? { tp, fn: bad - tp, fp, tn: all - bad - fp, all } : null;
}
const grid = (t: Test, bad: string, good: string) => [table(['What happened', 'Model said “bad”', 'Model said “good”'], [[`Really ${bad}`, count(t.tp), count(t.fn)], [`Really ${good}`, count(t.fp), count(t.tn)]])];
const accuracy = figureTemplate({
  id: 'D08.accuracy-of-a-model',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const [bad, good, what] = rng.pick(WHO);
    const t = test(rng);
    if (t === null) return null;
    const ans = ((t.tp + t.tn) / t.all) * 100;
    return {
      text: `A model was tested on ${count(t.all)} ${what} whose outcome was known. It called each of them “bad” or “good” beforehand. What is its accuracy, that is, the share of all ${what} that it called rightly?`,
      tables: grid(t, bad, good),
      hints: ['Which two cells of the table are right calls?'],
      working: [{ title: 'Right calls', text: `${count(t.tp)} + ${count(t.tn)} = ${count(t.tp + t.tn)}` }, { title: 'Accuracy', text: `${count(t.tp + t.tn)} ÷ ${count(t.all)} = ${toDecimals(ans, 1)}%` }],
      explanation: `The model was right in ${count(t.tp + t.tn)} of ${count(t.all)} cases: ${toDecimals(ans, 1)}%. Had it simply called all of them “good”, it would have been right in ${toDecimals(((t.fp + t.tn) / t.all) * 100, 1)}%. So accuracy alone does not tell enough.`,
      answer: ans,
      errors: [
        err((t.tn / t.all) * 100, 'Counted only the good ones that were called rightly.', 'Bad ones that were called “bad” are right calls too.', true),
        err((t.tp / (t.tp + t.fn)) * 100, 'Gave the share of the bad ones that were found.', 'Accuracy looks at all cases.'),
        err((t.tn / (t.tn + t.fp)) * 100, 'Gave the share of the good ones that were called rightly.', 'Accuracy looks at all cases.'),
        err(((t.fn + t.fp) / t.all) * 100, 'Gave the share of wrong calls.', 'The right calls are asked for.'),
        err((t.tn / (t.tn + t.fn)) * 100, 'Gave the share of right calls among those called “good”.', 'Accuracy looks at all cases.'),
      ],
    };
  },
  check: (q) => { const [a, b] = nums(q) as [[number, number], [number, number]]; return ((a[0] + b[1]) * 100) / (a[0] + a[1] + b[0] + b[1]); },
});
const recall = figureTemplate({
  id: 'D08.share-of-bad-cases-found',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const [bad, good, what] = rng.pick(WHO);
    const t = test(rng);
    if (t === null) return null;
    const ans = (t.tp / (t.tp + t.fn)) * 100;
    return {
      text: `A model was tested on ${count(t.all)} ${what} whose outcome was known. The firm fears above all the bad cases that slip through. What percentage of the ${what} that really ${bad} did the model find? This share is called the recall.`,
      tables: grid(t, bad, good),
      hints: [`How many really ${bad}? Look along the row.`],
      working: [{ title: `Really ${bad}`, text: `${count(t.tp)} + ${count(t.fn)} = ${count(t.tp + t.fn)}` }, { title: 'Found', text: `${count(t.tp)} ÷ ${count(t.tp + t.fn)} = ${toDecimals(ans, 1)}%` }],
      explanation: `Of ${count(t.tp + t.fn)} that really ${bad}, the model found ${count(t.tp)}: ${toDecimals(ans, 1)}%. The other ${count(t.fn)} slipped through.`,
      answer: ans,
      errors: [
        err((t.tp / (t.tp + t.fp)) * 100, 'Divided by all that were called “bad”.', 'That tells how far one can trust the word “bad”, not how many bad ones were found.', true),
        err(((t.tp + t.tn) / t.all) * 100, 'Gave the accuracy.', 'It counts the good ones too, which are the great majority.'),
        err((t.tp / t.all) * 100, 'Divided by all cases.', `Only those that really ${bad} count.`),
        err((t.fn / (t.tp + t.fn)) * 100, 'Gave the share that slipped through.', 'The share that was found is asked for.'),
        err((t.tn / (t.tn + t.fp)) * 100, 'Looked along the wrong row.', `That row holds those that really ${good}.`),
      ],
    };
  },
  check: (q) => { const [a] = nums(q) as [[number, number]]; return (a[0] * 100) / (a[0] + a[1]); },
});

const precision = figureTemplate({
  id: 'D08.how-far-to-trust-a-warning',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const [bad, good, what] = rng.pick(WHO);
    const t = test(rng);
    if (t === null) return null;
    const called = t.tp + t.fp;
    const ans = (t.tp / called) * 100;
    if (Math.abs(ans - (t.tp / (t.tp + t.fn)) * 100) < 1) return null;
    return {
      text: `A model was tested on ${count(t.all)} ${what} whose outcome was known. The firm wants to know how far it can trust the word “bad”. What percentage of the ${what} that the model called “bad” really ${bad}? This share is called the precision.`,
      tables: grid(t, bad, good),
      hints: ['How many were called “bad”? Look down the column.'],
      working: [{ title: 'Called “bad”', text: `${count(t.tp)} + ${count(t.fp)} = ${count(called)}` }, { title: 'Rightly so', text: `${count(t.tp)} ÷ ${count(called)} = ${toDecimals(ans, 1)}%` }],
      explanation: `The model called ${count(called)} ${what} “bad”, and ${count(t.tp)} of these really ${bad}: ${toDecimals(ans, 1)}%. The other ${count(t.fp)} were false alarms.`,
      answer: ans,
      errors: [
        err((t.tp / (t.tp + t.fn)) * 100, `Divided by all that really ${bad}.`, 'That is the recall. It tells how many bad cases were found, not how far a warning can be trusted.', true),
        err(((t.tp + t.tn) / t.all) * 100, 'Gave the accuracy.', 'It counts the cases called “good” too.'),
        err((t.fp / called) * 100, 'Gave the share of false alarms.', 'The share of right warnings is asked for.'),
        err((t.tp / t.all) * 100, 'Divided by all cases.', 'Only those called “bad” count.'),
        err((called / t.all) * 100, 'Gave the share that was called “bad”.', 'The question asks how many of these really were bad.'),
      ],
    };
  },
  check: (q) => { const [a, b] = nums(q) as [[number, number], [number, number]]; return (a[0] * 100) / (a[0] + b[0]); },
});

// ---------------------------------------------------------------- c6

const price = computedTextTemplate({
  id: 'D08.price-that-the-model-recommends',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const cost = rng.step(40, 90, 10);
    const p = [1, 2, 3, 4].map((k) => cost + k * rng.pick([10, 10, 15]));
    if ((p[0] as number) >= (p[1] as number) || (p[1] as number) >= (p[2] as number) || (p[2] as number) >= (p[3] as number)) return null;
    const q0 = rng.step(900, 1400, 50);
    // Half of the time demand breaks away after the second price, else after the third one.
    const down = (x: number) => Math.floor(x / 50) * 50;
    const second = down((q0 * (p[0] as number)) / (p[1] as number)) - 50;
    const qs = rng.int(0, 1) === 1
      ? [q0, second, down(second * 0.6), down(second * 0.35)]
      : [q0, q0 - rng.step(50, 250, 50), q0 - rng.step(300, 550, 50), q0 - rng.step(600, 850, 50)];
    const profit = p.map((x, i) => (x - cost) * (qs[i] as number));
    const sales = p.map((x, i) => x * (qs[i] as number));
    const best = profit.indexOf(Math.max(...profit));
    const topSales = sales.indexOf(Math.max(...sales));
    if (best === 0 || best === 3 || topSales === best || new Set(profit).size < 4 || new Set(sales).size < 4) return null;
    const rest = [0, 1, 2, 3].filter((i) => i !== best);
    return {
      text: `A model has forecast how many units a shop will sell at each of four prices. Each unit costs ${rupees(cost)}. The goal is the highest profit. Which price should the model recommend?`,
      tables: [table(['Price', 'Forecast units'], p.map((x, i) => [rupees(x), count(qs[i] as number)]))],
      hints: ['Profit = (price − cost) × units.'],
      working: p.map((x, i) => ({ title: rupees(x), text: `(${x} - ${cost}) × ${count(qs[i] as number)} = ${rupees(profit[i] as number)}` })),
      explanation: `At ${rupees(p[best] as number)} the profit is highest, ${rupees(profit[best] as number)}. The forecasts are predictive. Picking the best action for a goal makes it prescriptive.`,
      correct: rupees(p[best] as number),
      errors: rest.map((i) => err(rupees(p[i] as number), i === topSales ? 'Went by the highest sales value.' : i === 0 ? 'Went by the largest number of units.' : i === 3 ? 'Went by the highest price.' : 'Did not work out the profit.', `At this price the profit is only ${rupees(profit[i] as number)}.`, i === topSales ? true : undefined)),
    };
  },
  check: (q) => {
    const cost = Number(/unit costs ₹ (\d+)\./.exec(q.prompt.text)?.[1]);
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ t: r[0] as string, v: (Number((r[0] ?? '').replace(/[^\d]/g, '')) - cost) * Number((r[1] ?? '').replace(/,/g, '')) }));
    return rows.reduce((a, b) => (b.v > a.v ? b : a)).t;
  },
});

const PRESCRIBE: Fact[] = [
  fact('A recommendation needs a goal, such as the highest profit or the shortest way.', 'A recommendation can be worked out without any goal.', 'The quickest way and the cheapest way may be two different ways.'),
  fact('Limits, such as machine hours or cash, belong in the model that recommends an action.', 'Limits, such as machine hours or cash, can be left to the user to find out later.', 'A plan that needs 500 hours is of no use if there are 300.'),
  fact('A recommendation is only as good as the forecasts on which it rests.', 'A recommendation is right even if the forecasts behind it are wrong.', 'It picks the best action for a future that may not come.'),
  fact('People should be able to overrule a recommendation, with a reason.', 'People should follow a recommendation in every case, without asking.', 'They may know of something that is not in the data, such as a strike.'),
  fact('It is wise to test how a recommendation changes when a forecast is a little off.', 'It is a waste of time to test a recommendation with other forecasts.', 'If a small change turns the advice round, it rests on weak ground.'),
  fact('A route planner is an everyday example of prescriptive analytics.', 'A yearly sales report is an everyday example of prescriptive analytics.', 'A route planner recommends an action. A sales report describes the past.'),
  fact('Prescriptive analytics may use rules, statistics and programs that learn.', 'Prescriptive analytics may use nothing but totals and averages.', 'Totals and averages describe. To compare actions, more is needed.'),
];
const prescribe = factTemplate({ id: 'D08.true-of-recommendations', conceptId: 'c6', difficulty: 'medium', about: 'prescriptive analytics', facts: PRESCRIBE, hints: ['Goal, limits, forecasts: what does advice need?'] });

export const forecastTemplates: Template[] = [smooth, seasonal, predict, building, mad, better, accuracy, recall, precision, price, prescribe].map((t) => twoMarks(t as Template) as Template);
