/**
 * T28 figure templates: average yearly cost and the best year, with and without interest; average life, failures month by
 * month, and group against single replacement. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { formatRupees } from '@/engine/math/money';
import { averagesWithInterest, cheapest, factorTable, type Wear } from '@/engine/operations/replacement';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, readNumber, rupees, sum, type OptionFormat } from '../C/costing.shared';
import {
  GROUP, MONTH_END, NO_INTEREST, ONE_BY_ONE, YEAR_END, at, cap, column, failed, lifeOf, lifeTable, pickLife, pickLot, pickMachine, short, twoMarks, upTo, wearCase, wearTable, wholeNumber, word,
} from './T28.shared';

const NEAREST = 'Give the amount to the nearest rupee.';
const plus = (xs: readonly number[]) => xs.map(rupees).join(' + ');
const nth = (n: number) => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'][n] as string;

// ---------------------------------------------------------------- c2, c3: average yearly cost without interest

const averageCost = figureTemplate({
  id: 'T28.average-yearly-cost',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const m = pickMachine(rng);
    const years = rng.int(3, 5);
    const c = wearCase(rng, 6, 'falls', (x) => wholeNumber(at(x.rows.map((r) => r.average), years - 1)));
    if (c === null) return null;
    const own = c.rows[years - 1] as (typeof c.rows)[number];
    const running = c.running.slice(0, years);
    const resale = at(c.resale, years - 1);
    return {
      text: `${m.a} costs ${rupees(c.price)}. After ${word(years)} years it can be sold for ${rupees(resale)}. The table shows its running costs. What does ${m.the} cost for a year on average, if it is kept for ${word(years)} years?`,
      tables: [wearTable({ ...c, running }, false)],
      conventions: [NO_INTEREST],
      hints: ['How much of the price is lost in the whole time?'],
      working: [
        { title: 'Loss in value', text: `${rupees(c.price)} − ${rupees(resale)} = ${rupees(own.fall)}` },
        { title: 'Running costs', text: `${plus(running)} = ${rupees(own.runningTotal)}` },
        { title: 'Average', text: `(${rupees(own.fall)} + ${rupees(own.runningTotal)}) ÷ ${years} = ${rupees(own.average)}` },
      ],
      explanation: `In ${word(years)} years the firm spends ${rupees(own.total)} in all: the loss in value and all running costs. That is ${rupees(own.average)} for each year.`,
      answer: own.average,
      errors: [
        err((c.price + own.runningTotal) / years, 'Left out the resale value.', `${rupees(resale)} comes back at the end, so only ${rupees(own.fall)} of the price is lost.`, true),
        err(own.runningTotal / years, 'Averaged only the running costs.', 'The loss in value has to be spread over the years too.'),
        err(own.fall / years + at(running, years - 1), 'Added the running cost of the last year alone.', 'The running costs of all years count, not only those of the last one.'),
        err((c.price + resale + own.runningTotal) / years, 'Added the resale value to the price.', 'It is money that comes in, so it is taken off.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, resale = NaN] = amounts(q);
    const run = column(q, 1);
    return run.reduce((t, r) => t + r / run.length, (price - resale) / run.length);
  },
});

const singleYear = figureTemplate({
  id: 'T28.cost-of-one-year-alone',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const m = pickMachine(rng);
    const c = wearCase(rng, 5, 'falls');
    if (c === null) return null;
    const y = rng.int(2, 5);
    const [before, after, run] = [at(c.resale, y - 2), at(c.resale, y - 1), at(c.running, y - 1)];
    const answer = run + before - after;
    return {
      text: `${m.a} was bought for ${rupees(c.price)}. The table shows its costs and what it could be sold for. What does the **${nth(y)} year** alone add to the total cost, if ${m.the} is kept for that year too?`,
      tables: [wearTable(c)],
      conventions: [NO_INTEREST],
      hints: ['Two things change in that year: money is spent on running it, and the resale value falls.'],
      working: [
        { title: 'Fall in resale value', text: `${rupees(before)} − ${rupees(after)} = ${rupees(before - after)}` },
        { title: `Cost of year ${y}`, text: `${rupees(run)} + ${rupees(before - after)} = ${rupees(answer)}` },
      ],
      explanation: `Keeping ${m.the} for the ${nth(y)} year costs ${rupees(run)} to run it, and it can then be sold for ${rupees(before - after)} less. Together this is ${rupees(answer)}.`,
      answer,
      errors: [
        err(run, 'Counted only the running cost.', `In that year the resale value falls by ${rupees(before - after)}, and this is a cost too.`, true),
        err(run + c.price - after, 'Took the whole loss in value since the purchase.', `Only the fall within the ${nth(y)} year is caused by keeping it for that year.`),
        err(run + after, 'Added the resale value itself.', 'What counts is by how much it falls in the year.'),
        err(run + c.price / 5, 'Added an equal share of the price.', 'The loss of a year is what the resale value really falls by.'),
        err(at(c.running, y - 2) + before - after, 'Took the running cost of the year before.', `The ${nth(y)} year has its own running cost of ${rupees(run)}.`),
      ],
    };
  },
  check: (q) => {
    const y = ['first', 'second', 'third', 'fourth', 'fifth'].indexOf(/\*\*(\w+) year/.exec(q.prompt.text)?.[1] ?? '');
    const [run, sale, price] = [column(q, 1), column(q, 2), amounts(q)[0] ?? NaN];
    const total = (n: number) => sum(run.slice(0, n)) + price - at(sale, n - 1);
    return total(y + 1) - total(y);
  },
});

const averageAfterOneMore = figureTemplate({
  id: 'T28.average-after-one-more-year',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = pickMachine(rng);
    const c = wearCase(rng, 7, 'falls', (x) => [2, 3, 4, 5].some((y) => wholeNumber(at(x.rows.map((r) => r.average), y - 1)) && wholeNumber(at(x.rows.map((r) => r.average), y))));
    if (c === null) return null;
    const y = rng.pick([2, 3, 4, 5].filter((k) => wholeNumber(at(c.rows.map((r) => r.average), k - 1)) && wholeNumber(at(c.rows.map((r) => r.average), k))));
    const [old, now] = [c.rows[y - 1], c.rows[y]] as [(typeof c.rows)[number], (typeof c.rows)[number]];
    const run = at(c.running, y);
    const [before, after] = [at(c.resale, y - 1), at(c.resale, y)];
    const falls = now.average < old.average;
    if (Math.abs(now.average - old.average) < 0.006 * now.average) return null;
    return {
      text: `${m.a} has cost ${rupees(old.average)} for a year on average, if it is sold now after ${word(y)} years. In the ${nth(y + 1)} year it would cost ${rupees(run)} to run, and its resale value would fall from ${rupees(before)} to ${rupees(after)}. What would the yearly average be over all ${word(y + 1)} years?`,
      conventions: [NO_INTEREST],
      hints: [`How much is spent in the first ${word(y)} years together?`],
      working: [
        { title: `First ${word(y)} years`, text: `${y} × ${rupees(old.average)} = ${rupees(old.total)}` },
        { title: `Year ${y + 1}`, text: `${rupees(run)} + (${rupees(before)} − ${rupees(after)}) = ${rupees(now.ofYear)}` },
        { title: 'New average', text: `(${rupees(old.total)} + ${rupees(now.ofYear)}) ÷ ${y + 1} = ${rupees(now.average)}` },
      ],
      explanation: `The ${nth(y + 1)} year costs ${rupees(now.ofYear)}. This is ${falls ? 'less' : 'more'} than the average so far, so the average ${falls ? 'falls' : 'rises'} to ${rupees(now.average)}. On these figures ${m.the} should ${falls ? 'be kept for that year too' : 'go now'}.`,
      answer: now.average,
      errors: [
        err((old.average + now.ofYear) / 2, 'Gave the new year the same weight as all years before.', `The old average stands for ${word(y)} years, the new cost for one.`, true),
        err((old.total + run) / (y + 1), 'Left out the fall in the resale value.', `Selling a year later brings ${rupees(before - after)} less.`),
        err(now.ofYear, 'Gave the cost of the new year alone.', 'The average is over all years since the purchase.'),
        err((old.total + run - after) / (y + 1), 'Took off the whole resale value once more.', `The average so far already counts a sale for ${rupees(before)}. Only the fall is new.`),
        err((old.total + now.ofYear) / y, `Divided by ${y} years.`, `The total now covers ${word(y + 1)} years.`),
      ],
    };
  },
  check: (q) => {
    const [avg = NaN, run = NaN, from = NaN, to = NaN] = amounts(q);
    const y = ['', 'one', 'two', 'three', 'four', 'five', 'six'].indexOf(/after (\w+) years/.exec(q.prompt.text)?.[1] ?? '');
    return avg + (run + from - to - avg) / (y + 1);
  },
});

const endOf = (y: number) => `At the end of year ${y}`;
/** Three other years: the one after the best is the key, two more are drawn. */
function otherYears(rng: Rng, best: number, averages: readonly number[], what: string) {
  const say = (y: number) => rupees(Math.round(at(averages, y - 1)));
  const years = upTo(averages.length).filter((y) => y !== best && y !== best + 1);
  return [best + 1, ...rng.shuffle(years).slice(0, 2)].map((y, i) =>
    err(endOf(y), y < best ? 'Stopped while the average was still falling.' : y === best + 1 ? 'Waited until the average had risen.' : 'Went on after the average had begun to rise.', `The ${what} is then ${say(y)}, against ${say(best)} for a change at the end of year ${best}.`, i === 0 ? true : undefined));
}

const bestYear = computedTextTemplate({
  id: 'T28.best-year-to-replace',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const m = pickMachine(rng);
    const c = wearCase(rng, rng.int(5, 6), 'falls', (x) => (rng.bool(0.6) ? x.best.year >= 3 : true));
    if (c === null) return null;
    const averages = c.rows.map((r) => r.average);
    const y = c.best.year;
    return {
      text: `${m.a} costs ${rupees(c.price)}. When should ${m.the} be replaced, so that its yearly cost is lowest on average?`,
      tables: [wearTable(c)],
      conventions: [YEAR_END, NO_INTEREST, 'Averages in the solution are rounded to the nearest rupee.'],
      hints: ['For each year: price less resale value, plus all running costs so far, divided by the years.', 'You can stop when the average begins to rise.'],
      working: c.rows.slice(0, y + 1).map((r) => ({ title: `Kept for ${r.year} ${r.year === 1 ? 'year' : 'years'}`, text: `(${rupees(r.fall)} + ${rupees(r.runningTotal)}) ÷ ${r.year} = ${rupees(Math.round(r.average))}` })),
      explanation: `The average falls to ${rupees(Math.round(c.best.average))} in year ${y} and then rises. The next year alone would cost ${rupees(at(c.rows.map((r) => r.ofYear), y))}, more than this average.`,
      correct: endOf(y),
      errors: otherYears(rng, y, averages, 'yearly average'),
    };
  },
  check: (q) => {
    // Keep it for as long as one more year costs less than the average so far.
    const [run, sale, price] = [column(q, 1), column(q, 2), amounts(q)[0] ?? NaN];
    let [y, spent] = [1, at(run, 0) + price - at(sale, 0)];
    while (y < run.length) {
      const next = at(run, y) + at(sale, y - 1) - at(sale, y);
      if (next >= spent / y) break;
      spent += next;
      y++;
    }
    return endOf(y);
  },
});

const lowestAverage = figureTemplate({
  id: 'T28.lowest-average-cost',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickMachine(rng);
    const c = wearCase(rng, 6, 'fixed', (x) => x.best.year >= 3 && wholeNumber(x.best.average));
    if (c === null) return null;
    const [y, scrap] = [c.best.year, at(c.resale, 0)];
    const gross = cheapest(c.running.map((_, i) => ({ average: (c.price + sum(c.running.slice(0, i + 1))) / (i + 1) }))).average;
    const near = [c.rows[y - 2], c.rows[y]] as [(typeof c.rows)[number], (typeof c.rows)[number]];
    return {
      text: `${m.a} costs ${rupees(c.price)}. Whenever ${m.the} goes, it brings only ${rupees(scrap)} as scrap. What is the lowest yearly cost, on average, that the firm can reach by replacing it at the right time?`,
      tables: [wearTable(c, false)],
      conventions: [YEAR_END, NO_INTEREST],
      hints: ['Work out the average for two years, for three, and so on. Stop when it rises.'],
      working: c.rows.slice(1, y + 1).map((r) => ({ title: `Kept for ${r.year} years`, text: `(${rupees(r.fall)} + ${rupees(r.runningTotal)}) ÷ ${r.year} = ${rupees(Math.round(r.average))}` })),
      explanation: `The average is lowest, at ${rupees(c.best.average)}, if ${m.the} is kept for ${word(y)} years. Year ${y + 1} alone would cost ${rupees(at(c.running, y))}, more than this average.`,
      answer: c.best.average,
      errors: [
        err(gross, 'Left out the scrap value.', `${rupees(scrap)} comes back at the end, so only ${rupees(c.best.fall)} is lost.`, true),
        err(c.best.runningTotal / y, 'Averaged only the running costs.', 'The loss in value has to be spread over the years too.'),
        err(at(c.running, y - 1), `Gave the running cost of year ${y} alone.`, 'The average takes in all years and the loss in value.'),
        err(near[1].average, 'Went one year too far.', `With ${word(y)} years the average is lower.`),
        err(near[0].average, 'Stopped one year too early.', `The average still falls in year ${y}.`),
        err(c.price / y, 'Spread the price and left out the running costs.', 'The running costs of all years belong to the total.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, scrap = NaN] = amounts(q);
    const run = column(q, 1);
    return Math.min(...run.map((_, i) => (price - scrap + sum(run.slice(0, i + 1))) / (i + 1)));
  },
});

const CHANGE = ['At once', 'After one more year', 'After two more years', 'After three more years'] as const;
const oldOrNew = computedTextTemplate({
  id: 'T28.change-to-a-better-kind',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const m = pickMachine(rng);
    const c = wearCase(rng, 6, 'falls');
    if (c === null) return null;
    const age = rng.int(1, 2);
    const k = rng.int(0, 3);
    const costs = c.rows.map((r) => r.ofYear);
    const coming = upTo(4).map((i) => at(costs, age + i - 1));
    // The next k years are cheaper than the new kind, the one after is dearer; costs of single years must rise.
    if (coming.slice(1).some((x, i) => x <= at(coming, i))) return null;
    const [low, high] = [k === 0 ? 0.86 * at(coming, 0) : at(coming, k - 1), at(coming, k)];
    const fresh = 500 * Math.round((low + (high - low) * (0.3 + 0.4 * rng.next())) / 500);
    if (fresh - low < 0.03 * fresh || high - fresh < 0.03 * fresh) return null;
    const rows = c.rows.slice(0, age + 4);
    const ages = rows.map((r) => r.average);
    // Where the average of the old machine, wrongly used, would put the change.
    const trap = ages.findIndex((x, i) => i >= age && x > fresh);
    const slip = trap === -1 ? 3 : Math.min(3, trap - age);
    const key = slip === k ? (k === 0 ? 1 : k - 1) : slip;
    return {
      text: `${m.a} is ${word(age)} ${age === 1 ? 'year' : 'years'} old. A better kind has come on the market. Kept for its best time, the better kind costs ${rupees(fresh)} for a year on average. When should the firm change to it?`,
      tables: [table([`Kept for (years)`, `Total cost of ${m.the} in all these years`], rows.map((r) => [String(r.year), rupees(r.total)]))],
      conventions: ['The totals contain the loss in value and all running costs up to that year.', 'Both kinds do the same work. A change is made only at the end of a year.', NO_INTEREST],
      hints: ['What does each coming year with the old machine add to the total?'],
      working: coming.slice(0, Math.min(4, k + 1)).map((x, i) => ({
        title: `Year ${age + i + 1}`,
        text: `${rupees(at(rows.map((r) => r.total), age + i))} − ${rupees(at(rows.map((r) => r.total), age + i - 1))} = ${rupees(x)}, ${x < fresh ? 'less' : 'more'} than ${rupees(fresh)}`,
      })),
      explanation: `What the old machine has cost up to now is past. It should stay as long as one more year with it costs less than ${rupees(fresh)}. Year ${age + k + 1} would cost ${rupees(high)}, so the firm should change ${k === 0 ? 'at once' : `after ${word(k)} more ${k === 1 ? 'year' : 'years'}`}.`,
      correct: CHANGE[k] as string,
      errors: [0, 1, 2, 3].filter((i) => i !== k).map((i) =>
        err(CHANGE[i] as string, i === slip ? 'Compared averages since the purchase.' : i < k ? 'Changed while the old machine was still cheaper.' : 'Kept the old machine for too long.', i < k ? `Year ${age + i + 1} with the old machine costs ${rupees(at(coming, i))}, less than the better kind.` : `Year ${age + i} with the old machine costs ${rupees(at(coming, i - 1))}, more than the better kind.`, i === key ? true : undefined)),
    };
  },
  check: (q) => {
    const totals = column(q, 1);
    const age = /is one year/.test(q.prompt.text) ? 1 : 2;
    const fresh = amounts(q)[0] ?? NaN;
    // The cheapest of four plans for the coming three years.
    const plans = [0, 1, 2, 3].map((k) => at(totals, age + k - 1) - at(totals, age - 1) + (3 - k) * fresh);
    return CHANGE[plans.indexOf(Math.min(...plans))] as string;
  },
});

// ---------------------------------------------------------------- c4: with interest

const FACTOR = 'Present value of ₹ 1 at the end of the year';

const presentWorth = figureTemplate({
  id: 'T28.present-value-of-costs',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = pickMachine(rng);
    const years = rng.int(2, 3);
    const c = wearCase(rng, 5, 'falls');
    if (c === null) return null;
    const pct = rng.pick([8, 10, 12, 15]);
    const f = factorTable(pct, years);
    const run = c.running.slice(0, years);
    const resale = at(c.resale, years - 1);
    const worth = c.price + sum(run.map((r, i) => r * at(f, i))) - resale * at(f, years - 1);
    const answer = Math.round(worth);
    const early = c.price + sum(run.map((r, i) => r * (i === 0 ? 1 : at(f, i - 1)))) - resale * at(f, years - 1);
    return {
      text: `${m.a} costs ${rupees(c.price)} and is sold after ${word(years)} years for ${rupees(resale)}. Interest is ${pct}% a year. What is the present value of all costs of ${m.the}, less that of the sale?`,
      tables: [table(['Year', 'Running cost', FACTOR], run.map((r, i) => [String(i + 1), rupees(r), toDecimals(at(f, i), 3)]))],
      conventions: ['The price is paid now. Running costs are paid at the end of each year.', NEAREST],
      hints: ['Every sum is multiplied by the factor of the date on which it is paid or received.'],
      working: [
        { title: 'Running costs', text: run.map((r, i) => `${rupees(r)} × ${toDecimals(at(f, i), 3)}`).join(' + ') + ` = ${rupees(sum(run.map((r, i) => r * at(f, i))))}` },
        { title: 'Sale', text: `${rupees(resale)} × ${toDecimals(at(f, years - 1), 3)} = ${rupees(resale * at(f, years - 1))}` },
        { title: 'Present value', text: `${rupees(c.price)} + ${rupees(sum(run.map((r, i) => r * at(f, i))))} − ${rupees(resale * at(f, years - 1))} = ${rupees(answer)}` },
      ],
      explanation: `The price is paid today and keeps its full amount. Later sums weigh less, and the sale at the end reduces the cost. Together this gives ${rupees(answer)}.`,
      answer,
      errors: [
        err(c.price + sum(run.map((r, i) => r * at(f, i))) - resale, 'Took the sale at its full amount.', `The ${rupees(resale)} comes in only after ${word(years)} years.`, true),
        err(c.price + sum(run) - resale, 'Left out the interest.', 'Sums at different dates cannot simply be added.'),
        err(c.price + sum(run.map((r, i) => r * at(f, i))), 'Left out the sale.', 'What the sale brings reduces the cost.'),
        err(early, 'Treated running costs as paid at the start of each year.', 'They are paid at the end, so the first one is discounted for a year too.'),
        err((c.price + sum(run) - resale) * at(f, years - 1), 'Discounted the whole total from the last year.', 'Only the sale and the last running cost lie at the end of that time.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, resale = NaN] = amounts(q);
    const [run, f] = [column(q, 1), column(q, 2)];
    return run.reduce((t, r, i) => t + (r - (i === run.length - 1 ? resale : 0)) * at(f, i), price);
  },
});

const weighted = figureTemplate({
  id: 'T28.equal-yearly-cost-with-interest',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickMachine(rng);
    const c = wearCase(rng, 5, 'falls');
    if (c === null) return null;
    const pct = rng.pick([8, 10, 12, 15]);
    const f = factorTable(pct, 3);
    const run = c.running.slice(0, 3);
    const weights = [1, at(f, 0), at(f, 1)];
    const worth = c.price + sum(run.map((r, i) => r * at(weights, i)));
    const answer = Math.round(worth / sum(weights));
    const w = weights.map((x, i) => (i === 0 ? '1' : toDecimals(x, 3)));
    return {
      text: `${m.a} costs ${rupees(c.price)} and is worth nothing when it goes. It is kept for three years. Interest is ${pct}% a year. Which equal sum, paid at the **start** of each of the three years, would cost the firm just as much?`,
      tables: [table(['Year', 'Running cost, paid at the start of the year', FACTOR], run.map((r, i) => [String(i + 1), rupees(r), toDecimals(at(f, i), 3)]))],
      conventions: ['The price is paid at the start of year 1.', NEAREST],
      hints: ['The start of year 2 is the end of year 1. What is the factor of a sum paid now?'],
      working: [
        { title: 'Present value', text: `${rupees(c.price)} + ${run.map((r, i) => `${rupees(r)} × ${w[i]}`).join(' + ')} = ${rupees(worth)}` },
        { title: 'Sum of the factors', text: `${w.join(' + ')} = ${toDecimals(sum(weights), 3)}` },
        { title: 'Equal yearly sum', text: `${rupees(worth)} ÷ ${toDecimals(sum(weights), 3)} = ${rupees(answer)}` },
      ],
      explanation: `This is the average yearly cost with interest: the present value of all costs, divided by the sum of the factors of the dates of payment. It is ${rupees(answer)}. The number of years to keep a machine is the one that makes this figure lowest.`,
      answer,
      errors: [
        err(worth / 3, 'Divided by the number of years.', 'Later sums weigh less, so three payments are worth less than three times one payment today.', true),
        err((c.price + sum(run.map((r, i) => r * at(f, i)))) / sum(f), 'Used the factors for the end of each year.', 'The sums are paid at the start of the years, and the first of them now.'),
        err((c.price + sum(run)) / 3, 'Left out the interest.', 'The dates of the payments matter at this rate of interest.'),
        err(worth / sum(f), 'Mixed the factors of the start and of the end.', 'The equal sums are paid on the same dates as the running costs, so they have the same factors.'),
        err(worth * at(f, 2), 'Multiplied by a factor in place of dividing.', 'A present value is spread over years by dividing it by the sum of the factors.'),
      ],
    };
  },
  check: (q) => {
    const [run, f] = [column(q, 1), column(q, 2)];
    const start = [1, at(f, 0), at(f, 1)];
    const worth = start.reduce((t, x, i) => t + x * at(run, i), amounts(q)[0] ?? NaN);
    return worth / (start[0]! + start[1]! + start[2]!);
  },
});

const bestWithInterest = computedTextTemplate({
  id: 'T28.best-year-with-interest',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const m = pickMachine(rng);
    const pct = rng.pick([8, 10, 12]);
    const f = factorTable(pct, 6);
    const y = rng.pick([2, 3, 3, 4]);
    const all = (x: Wear) => averagesWithInterest(x, f, 'end').map((r) => ({ year: r.year, worth: Math.round(r.worth), factors: r.factors, average: Math.round(r.worth) / r.factors }));
    const c = wearCase(rng, 6, 'falls', (x) => {
      const rows = all(x);
      const low = cheapest(rows);
      return low.year === y && rows.every((r, i) => i === 0 || ((r.average < (rows[i - 1] as typeof r).average) === (r.year <= y) && (r === low || r.average > 1.006 * low.average)));
    });
    if (c === null) return null;
    const rows = all(c);
    const shown = rows.slice(0, 5);
    const best = cheapest(rows);
    const say = (r: (typeof rows)[number]) => rupees(Math.round(r.average));
    const by = (n: number) => shown[n - 1] as (typeof rows)[number];
    const wrong = [1, ...rng.shuffle([2, 3, 4, 5].filter((n) => n !== y)).slice(0, 2)].map((n) =>
      err(endOf(n), n === 1 ? 'Chose the lowest present value.' : n === 5 ? 'Went by the largest sum of factors.' : n < y ? 'Stopped while the yearly cost was still falling.' : 'Went on after the yearly cost had begun to rise.',
        n === 1 ? `That pays for one year only. For a year, it comes to ${say(by(1))}, against ${say(best)} in year ${y}.` : `The equal yearly cost is then ${say(by(n))}, against ${say(best)} for year ${y}.`, n === 1 ? true : undefined));
    return {
      text: `${m.a} is to be replaced again and again. The table was worked out with interest at ${pct}% a year. When should ${m.the} be replaced each time?`,
      tables: [table(['Kept for (years)', 'Present value of all costs less resale', 'Sum of the present value factors'], shown.map((r) => [String(r.year), rupees(r.worth), toDecimals(r.factors, 3)]))],
      conventions: [YEAR_END, 'Running costs are paid at the end of each year. Tax is left out.', 'Yearly costs in the solution are rounded to the nearest rupee.'],
      hints: ['A longer life always has a higher total. How do you make totals of different lives comparable?'],
      working: shown.map((r) => ({ title: `Kept for ${r.year} ${r.year === 1 ? 'year' : 'years'}`, text: `${rupees(r.worth)} ÷ ${toDecimals(r.factors, 3)} = ${say(r)}` })),
      explanation: `The present value divided by the sum of the factors is the equal yearly cost. It is lowest, at ${say(best)}, if ${m.the} is replaced at the end of year ${y}.`,
      correct: endOf(y),
      errors: wrong,
    };
  },
  check: (q) => {
    const yearly = column(q, 1).map((w, i) => w / at(column(q, 2), i));
    return endOf(yearly.indexOf(Math.min(...yearly)) + 1);
  },
});

// ---------------------------------------------------------------- c5: average life, and replacing one by one

const MONTHS_2: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Figures in the options are rounded to two decimal places.' };
const PER_CENT: OptionFormat = { dp: 0, text: (n) => `${n}%`, roundingNote: 'Rates in the options are rounded to the nearest whole per cent.' };

const averageLife = figureTemplate({
  id: 'T28.average-life',
  conceptId: 'c5',
  difficulty: 'easy',
  format: MONTHS_2,
  build(rng) {
    const lot = pickLot(rng);
    const p = pickLife(rng, rng.pick([4, 5] as const));
    if (p === null) return null;
    const life = lifeOf(p);
    const peak = p.indexOf(Math.max(...p)) + 1;
    return {
      text: `${lot.where} use many ${lot.many}. The table shows how long new ones last. What is the average life of a ${lot.one}, in months?`,
      tables: [lifeTable(lot.many, p)],
      conventions: ['Take each failure as falling at the end of its month.'],
      hints: ['Weigh each month with the share that fails in it.'],
      working: [{ title: 'Average life', text: `${p.map((x, i) => `${i + 1} × ${short(x / 100)}`).join(' + ')} = ${toDecimals(life, 2)} months` }],
      explanation: `Each month counts as often as items fail in it. The average is ${toDecimals(life, 2)} months.`,
      answer: life,
      errors: [
        err((p.length + 1) / 2, 'Averaged the months without their shares.', `Far more fail in month ${peak} than in month 1, so the months do not count alike.`, true),
        err(peak, 'Gave the month in which most of them fail.', 'This is the most frequent life, not the average.'),
        err(p.length, 'Gave the longest life.', 'Many fail before the last month.'),
        err(life - 0.5, 'Took the failures as falling in the middle of the months.', 'Here they are taken at the end of the month.'),
        err(life - 1, 'Counted the first month as 0.', 'Whatever fails in the first month has lasted for one month here.'),
      ],
    };
  },
  check: (q) => {
    // Average life = 1 + the share alive after month 1 + the share alive after month 2 + …
    let [alive, life] = [100, 0];
    for (const p of column(q, 1)) { life += alive / 100; alive -= p; }
    return life;
  },
});

const fromSurvivors = figureTemplate({
  id: 'T28.chance-from-survivors',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PER_CENT,
  build(rng) {
    const lot = pickLot(rng);
    const p = pickLife(rng, 5);
    if (p === null) return null;
    const n = rng.pick([200, 400, 500, 1000, 2000]);
    const alive = p.map((_, i) => n * (1 - sum(p.slice(0, i + 1)) / 100)).map(Math.round);
    const k = rng.int(2, 4);
    const [before, after] = [at(alive, k - 2), at(alive, k - 1)];
    return {
      text: `${count(n)} new ${lot.many} were put to a test on the same day. The table shows how many still worked. What share of new ${lot.many} fails **in month ${k}**?`,
      tables: [table(['At the end of month', `Still working`], alive.map((a, i) => [String(i + 1), a === 0 ? 'None' : count(a)]))],
      conventions: ['The share is wanted as a percentage of all new ones.'],
      hints: ['How many stopped working between the end of one month and the end of the next?'],
      working: [{ title: `Failures in month ${k}`, text: `${count(before)} − ${count(after)} = ${count(before - after)}` }, { title: 'Share of new ones', text: `${count(before - after)} ÷ ${count(n)} = ${at(p, k - 1)}%` }],
      explanation: `${count(before - after)} of the ${count(n)} new ${lot.many} failed in month ${k}. This is ${at(p, k - 1)}% of them. The shares of all months add up to 100%.`,
      answer: at(p, k - 1),
      errors: [
        err((100 * (before - after)) / before, 'Compared with those still working when the month began.', `The base is all ${count(n)} new ones.`, true),
        err((100 * (n - after)) / n, 'Counted all failures up to that month.', `Those of the months before month ${k} do not belong to it.`),
        err((100 * after) / n, 'Gave the share that still works.', 'The question asks for those that fail in the month.'),
        err(at(p, k), 'Took the next month.', `Month ${k} runs from the end of month ${k - 1} to the end of month ${k}.`),
        err(at(p, k - 2), 'Took the month before.', `Month ${k} runs from the end of month ${k - 1} to the end of month ${k}.`),
      ],
    };
  },
  check: (q) => {
    const k = grab(q, /in month (\d)/);
    const n = readNumber(q.prompt.text);
    const alive = (i: number) => (i === 0 ? n : at(column(q, 1).map((x) => (Number.isNaN(x) ? 0 : x)), i - 1));
    return 100 * (alive(k - 1) / n - alive(k) / n);
  },
});

const oneByOne = figureTemplate({
  id: 'T28.cost-of-replacing-one-by-one',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const lot = pickLot(rng);
    const n = rng.step(400, 6000, 200);
    const each = rng.step(15, 90, 5);
    const p = pickLife(rng, rng.pick([4, 5] as const), (x) => wholeNumber(n / lifeOf(x)));
    if (p === null) return null;
    const life = lifeOf(p);
    const answer = (n * each) / life;
    return {
      text: `${lot.where} need ${count(n)} ${lot.many}. ${cap(ONE_BY_ONE)} This costs ${rupees(each)} for each ${lot.one}. What does it cost in a month on average, in the long run?`,
      tables: [lifeTable(lot.many, p)],
      conventions: ['Take each failure as falling at the end of its month.'],
      hints: ['How long does one last on average? How many of all must then be replaced in a month?'],
      working: [
        { title: 'Average life', text: `${p.map((x, i) => `${i + 1} × ${short(x / 100)}`).join(' + ')} = ${short(life)} months` },
        { title: 'Failures in a month', text: `${count(n)} ÷ ${short(life)} = ${count(n / life)}` },
        { title: 'Cost', text: `${count(n / life)} × ${rupees(each)} = ${rupees(answer)}` },
      ],
      explanation: `Each place needs a new ${lot.one} every ${short(life)} months on average, so ${count(n / life)} are replaced in a month.`,
      answer,
      errors: [
        err((n * each) / p.length, 'Divided by the longest life.', `Many fail earlier. The average life is ${short(life)} months.`, true),
        err((n * each * at(p, 0)) / 100, 'Took the failures of the first month for every month.', 'Few new ones fail in the first month. Later the ages are mixed and more fail.'),
        err((n * each) / ((p.length + 1) / 2), 'Averaged the months without their shares.', 'Each month must be weighed with the share that fails in it.'),
        err((n * each * Math.max(...p)) / 100, 'Took the worst month for every month.', 'In the long run, the number ÷ the average life fails in a month.'),
      ],
    };
  },
  check: (q) => {
    const n = grab(q, /need ([\d,]+)/);
    // Run the failures on until they settle.
    return at(failed(n, column(q, 1), 400), 399) * (amounts(q)[0] ?? NaN);
  },
});

// ---------------------------------------------------------------- c6: failures month by month

const WHOLE: OptionFormat = { dp: 0, text: (n) => count(n), roundingNote: 'Figures in the options are rounded to the nearest whole number.' };

const secondMonth = figureTemplate({
  id: 'T28.failures-in-the-second-month',
  conceptId: 'c6',
  difficulty: 'medium',
  format: WHOLE,
  build(rng) {
    const lot = pickLot(rng);
    const p = pickLife(rng, 4, (x) => at(x, 0) >= 10);
    if (p === null) return null;
    const n = rng.step(800, 8000, 200);
    const [n1, n2] = failed(n, p, 2) as [number, number];
    if (!wholeNumber(n1) || !wholeNumber(n2)) return null;
    const [p1, p2] = [at(p, 0) / 100, at(p, 1) / 100];
    return {
      text: `${lot.where} get ${count(n)} new ${lot.many}, all on the same day. How many have to be replaced at the end of the **second month**?`,
      tables: [lifeTable(lot.many, p)],
      conventions: [MONTH_END],
      hints: ['Two groups can fail in the second month: the first ones, and those that came in as replacements.'],
      working: [
        { title: 'End of month 1', text: `${count(n)} × ${short(p1)} = ${count(n1)}` },
        { title: 'First ones, in their second month', text: `${count(n)} × ${short(p2)} = ${count(n * p2)}` },
        { title: 'Replacements, in their first month', text: `${count(n1)} × ${short(p1)} = ${count(n1 * p1)}` },
        { title: 'End of month 2', text: `${count(n * p2)} + ${count(n1 * p1)} = ${count(n2)}` },
      ],
      explanation: `${count(n * p2)} of the first ${lot.many} fail in month 2. So do ${count(n1 * p1)} of the ${count(n1)} that were put in a month ago, as they are in their first month. Together ${count(n2)}.`,
      answer: n2,
      errors: [
        err(n * p2, 'Forgot that replacements fail too.', `The ${count(n1)} put in at the end of month 1 are in their first month, and ${at(p, 0)}% of them fail in it.`, true),
        err(n1 + n2, 'Added the failures of both months.', 'The question asks only for the end of the second month.'),
        err((n - n1) * p2, 'Used only those that lived through month 1.', 'The shares in the table are shares of all new ones.'),
        err(n * p2 + n1 * p2, 'Gave the replacements the share of the second month.', 'They are one month younger, so their share is that of month 1.'),
        err(n * (p1 + p2), 'Used the share for both months together.', 'This counts failures of month 1 again and leaves out the replacements.'),
      ],
    };
  },
  check: (q) => {
    const n = grab(q, /get ([\d,]+) new/);
    const [a = NaN, b = NaN] = column(q, 1);
    return (n * b) / 100 + (((n * a) / 100) * a) / 100;
  },
});

const thirdMonth = figureTemplate({
  id: 'T28.failures-in-the-third-month',
  conceptId: 'c6',
  difficulty: 'complex',
  format: WHOLE,
  build(rng) {
    const lot = pickLot(rng);
    const p = pickLife(rng, rng.pick([4, 5] as const), (x) => at(x, 0) >= 10 && at(x, 1) >= 10);
    if (p === null) return null;
    const n = rng.step(1000, 8000, 1000);
    const [n1, n2, n3] = failed(n, p, 3) as [number, number, number];
    if (![n1, n2, n3].every(wholeNumber)) return null;
    const [p1, p2, p3] = [at(p, 0) / 100, at(p, 1) / 100, at(p, 2) / 100];
    return {
      text: `${lot.where} get ${count(n)} new ${lot.many}, all on the same day. How many have to be replaced at the end of the **third month**?`,
      tables: [lifeTable(lot.many, p)],
      conventions: [MONTH_END],
      hints: ['Three groups can fail in month 3. How old is each of them?', 'First find the failures of months 1 and 2.'],
      working: [
        { title: 'End of month 1', text: `${count(n)} × ${short(p1)} = ${count(n1)}` },
        { title: 'End of month 2', text: `${count(n)} × ${short(p2)} + ${count(n1)} × ${short(p1)} = ${count(n2)}` },
        { title: 'End of month 3', text: `${count(n)} × ${short(p3)} + ${count(n1)} × ${short(p2)} + ${count(n2)} × ${short(p1)} = ${count(n3)}` },
      ],
      explanation: `In month 3 the first ${lot.many} are in their third month, those put in after month 1 in their second, and those put in after month 2 in their first. Together ${count(n3)} fail.`,
      answer: n3,
      errors: [
        err(n * p3, 'Counted only the first ones.', 'The replacements of the two months before can fail in month 3 as well.', true),
        err(n * p3 + n1 * p1 + n2 * p2, 'Exchanged the ages of the two groups of replacements.', 'Those put in last are the youngest, so they take the share of month 1.'),
        err(n * p3 + n1 * p2, 'Forgot those put in at the end of month 2.', `${at(p, 0)}% of them fail in their first month.`),
        err(n1 + n2 + n3, 'Added the failures of all three months.', 'The question asks only for the end of the third month.'),
        err((n + n1 + n2) * p3, 'Gave all groups the share of the third month.', 'Each group takes the share that fits its own age.'),
      ],
    };
  },
  check: (q) => {
    // By the age of what stands in each place, moved on month by month.
    const n = grab(q, /get ([\d,]+) new/);
    const p = column(q, 1).map((x) => x / 100);
    let ages = [n];
    let gone = 0;
    for (let t = 0; t < 3; t++) {
      // An item of age i fails now with p(i + 1) ÷ the share still alive at age i.
      const dead = ages.map((x, i) => (x * at(p, i)) / (1 - sum(p.slice(0, i))));
      gone = sum(dead);
      ages = [gone, ...ages.map((x, i) => x - at(dead, i))];
    }
    return gone;
  },
});

// ---------------------------------------------------------------- c7: group replacement

interface GroupCase { p: number[]; n: number; fails: number[]; each: number; together: number }
/** Prices with a clear best interval, and whole numbers of failures up to it. */
function groupCase(rng: Rng, fits: (c: GroupCase, best: number) => boolean): (GroupCase & { best: number }) | null {
  for (let i = 0; i < 80; i++) {
    const p = pickLife(rng, rng.pick([4, 5] as const));
    if (p === null) return null;
    const n = rng.step(1000, 8000, 1000);
    const fails = failed(n, p).map(Math.round);
    const together = rng.int(3, 24);
    const each = rng.step(5 * Math.ceil((2.2 * together) / 5), 5 * together, 5);
    const c = { p, n, fails, each, together };
    const rows = fails.map((_, k) => ({ every: k + 1, average: (n * together + sum(fails.slice(0, k + 1)) * each) / (k + 1) }));
    const best = cheapest(rows);
    if (rows.some((r) => r !== best && r.average - best.average < 0.01 * best.average)) continue;
    // The monthly cost must fall all the way to the best interval and rise all the way after it.
    if (rows.some((r, k) => k > 0 && (r.average < (rows[k - 1] as (typeof rows)[number]).average) !== (r.every <= best.every))) continue;
    if (fits(c, best.every)) return { ...c, best: best.every };
  }
  return null;
}
const failsTable = (many: string, fails: readonly number[], totals = false) =>
  table(['Month', `${cap(many)} that fail in the month`, ...(totals ? ['Failures since the last group replacement'] : [])], fails.map((x, i) => [String(i + 1), count(x), ...(totals ? [count(sum(fails.slice(0, i + 1)))] : [])]));
const ROUNDED = 'The numbers of failures are expected values, rounded to whole items.';

const groupCost = figureTemplate({
  id: 'T28.monthly-cost-of-a-group-plan',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const lot = pickLot(rng);
    const m = rng.int(2, 3);
    const c = groupCase(rng, (x) => wholeNumber((x.n * x.together + sum(x.fails.slice(0, m)) * x.each) / m));
    if (c === null) return null;
    const own = c.fails.slice(0, m);
    const [group, single] = [c.n * c.together, sum(own) * c.each];
    const answer = (group + single) / m;
    return {
      text: `${lot.where} hold ${count(c.n)} ${lot.many}. A plan is to replace all of them together every **${word(m)} months**, at ${rupees(c.together)} each. One that fails in between costs ${rupees(c.each)}. What does the plan cost in a month on average?`,
      tables: [failsTable(lot.many, c.fails.slice(0, 4))],
      conventions: [GROUP, ROUNDED],
      hints: [`Add up all costs of ${word(m)} months first.`],
      working: [
        { title: 'Group replacement', text: `${count(c.n)} × ${rupees(c.together)} = ${rupees(group)}` },
        { title: 'One by one', text: `(${own.map(count).join(' + ')}) × ${rupees(c.each)} = ${rupees(single)}` },
        { title: 'For a month', text: `(${rupees(group)} + ${rupees(single)}) ÷ ${m} = ${rupees(answer)}` },
      ],
      explanation: `In ${word(m)} months the firm pays for one group replacement and for ${count(sum(own))} single ones, ${rupees(group + single)} in all, or ${rupees(answer)} a month.`,
      answer,
      errors: [
        err(group / m, 'Left out those that fail in between.', `${count(sum(own))} fail before the next group replacement, at ${rupees(c.each)} each.`, true),
        err((group + at(c.fails, m - 1) * c.each) / m, `Counted only the failures of month ${m}.`, `Those of all ${word(m)} months are replaced one by one.`),
        err(group + single / m, 'Charged a group replacement to every month.', `It is paid once in ${word(m)} months.`),
        err(group + single, `Gave the cost of all ${word(m)} months.`, 'The question asks for one month.'),
        err((group + sum(own.slice(0, m - 1)) * c.each) / m, 'Left out the failures of the last month.', 'By the plan as stated, they are replaced one by one too.'),
      ],
    };
  },
  check: (q) => {
    const n = grab(q, /hold ([\d,]+)/);
    const m = /two months\*\*/.test(q.prompt.text) ? 2 : 3;
    const [together = NaN, each = NaN] = amounts(q);
    return column(q, 1).slice(0, m).reduce((t, x) => t + (x * each) / m, (n * together) / m);
  },
});

const every = (m: number) => (m === 1 ? 'Every month' : `Every ${word(m)} months`);
const bestInterval = computedTextTemplate({
  id: 'T28.best-group-interval',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const lot = pickLot(rng);
    const want = rng.pick([1, 2, 2, 3, 3, 4]);
    const c = groupCase(rng, (x, best) => best === want && x.fails.length >= 4);
    if (c === null) return null;
    const fails = c.fails.slice(0, 4);
    const rows = fails.map((_, i) => {
      const f = sum(fails.slice(0, i + 1));
      return { m: i + 1, f, total: c.n * c.together + f * c.each, average: (c.n * c.together + f * c.each) / (i + 1) };
    });
    const best = rows[c.best - 1] as (typeof rows)[number];
    if (c.best > 4) return null;
    const say = (r: (typeof rows)[number]) => rupees(Math.round(r.average));
    const key = c.best === 4 ? 1 : 4;
    return {
      text: `${lot.where} hold ${count(c.n)} ${lot.many}. Replacing all of them together costs ${rupees(c.together)} each. Replacing a single one that has failed costs ${rupees(c.each)}. How often should all be replaced together, so that a month costs least?`,
      tables: [failsTable(lot.many, fails, true)],
      conventions: [GROUP, ROUNDED, 'Only the four plans offered are open. Averages in the solution are rounded to the nearest rupee.'],
      hints: ['For each plan: one group replacement and all failures up to then, divided by the months.'],
      working: rows.map((r) => ({ title: every(r.m), text: `(${rupees(c.n * c.together)} + ${count(r.f)} × ${rupees(c.each)}) ÷ ${r.m} = ${say(r)}` })),
      explanation: `${every(c.best)} is best, with ${say(best)} a month.${c.best === 1 ? '' : ' A shorter interval pays for the group too often.'}${c.best === 4 ? '' : ' A longer interval lets too many fail singly.'}`,
      correct: every(c.best),
      errors: rows.filter((r) => r !== best).map((r) =>
        err(every(r.m), r.m === 4 ? 'Spread the group cost as widely as possible.' : r.m === 1 ? 'Looked for the fewest failures.' : r.m < c.best ? 'Stopped while the monthly cost was still falling.' : 'Went on after the monthly cost had begun to rise.', `The plan costs ${say(r)} a month, against ${say(best)} for the best one.`, r.m === key ? true : undefined)),
    };
  },
  check: (q) => {
    const n = grab(q, /hold ([\d,]+)/);
    const [together = NaN, each = NaN] = amounts(q);
    let [paid, low, at1] = [n * together, Infinity, 0];
    column(q, 1).forEach((x, i) => {
      paid += x * each;
      if (paid / (i + 1) < low) { low = paid / (i + 1); at1 = i + 1; }
    });
    return every(at1);
  },
});

// ---------------------------------------------------------------- c8: group or single

const savingByGroup = figureTemplate({
  id: 'T28.saving-by-group-replacement',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const lot = pickLot(rng);
    const c = groupCase(rng, (x, best) => {
      const f = sum(x.fails.slice(0, best));
      const [single, group] = [(x.n * x.each) / lifeOf(x.p), (x.n * x.together + f * x.each) / best];
      return best >= 2 && wholeNumber(single) && wholeNumber(group) && single - group > 0.04 * single && wholeNumber(x.n / lifeOf(x.p));
    });
    if (c === null) return null;
    const m = c.best;
    const f = sum(c.fails.slice(0, m));
    const life = lifeOf(c.p);
    const single = (c.n * c.each) / life;
    const group = (c.n * c.together + f * c.each) / m;
    return {
      text: `${lot.where} hold ${count(c.n)} ${lot.many} with an average life of ${short(life)} months. Up to now each one is replaced only when it fails, at ${rupees(c.each)}. The new plan is to replace all together every ${word(m)} months at ${rupees(c.together)} each. ${count(f)} would still fail in each period of ${word(m)} months and be replaced singly as before. How much does the new plan save in a month on average?`,
      conventions: ['The number of failures is an expected value.', 'Failures are taken at the end of the month in which they fall.'],
      hints: ['Find the monthly cost of each plan. How many fail in a month if nothing is replaced in a group?'],
      working: [
        { title: 'Up to now', text: `${count(c.n)} ÷ ${short(life)} × ${rupees(c.each)} = ${rupees(single)}` },
        { title: 'New plan', text: `(${count(c.n)} × ${rupees(c.together)} + ${count(f)} × ${rupees(c.each)}) ÷ ${m} = ${rupees(group)}` },
        { title: 'Saving', text: `${rupees(single)} − ${rupees(group)} = ${rupees(single - group)}` },
      ],
      explanation: `The new plan throws away ${lot.many} that still work, but a group replacement costs so little for each that a month becomes ${rupees(single - group)} cheaper.`,
      answer: single - group,
      errors: [
        err(single - (c.n * c.together) / m, 'Left out the single replacements of the new plan.', `${count(f)} still fail in each period of ${word(m)} months.`, true),
        err(group, 'Gave the cost of the new plan.', 'The saving is the difference between the two plans.'),
        err(single, 'Gave the cost of the old plan.', 'The saving is the difference between the two plans.'),
        err((single - group) * m, `Gave the saving of ${word(m)} months.`, 'The question asks for one month.'),
        err((single - group) / m, `Divided the saving by ${m} once more.`, 'Both costs are for one month already.'),
        err(single - c.n * c.together - (f * c.each) / m, 'Charged a group replacement to every month.', `It is paid once in ${word(m)} months.`),
        err(Math.abs(single - (c.n * c.together) / m - f * c.each), 'Charged the single replacements of the whole period to one month.', `They are spread over ${word(m)} months.`),
      ],
    };
  },
  check: (q) => {
    const [n, life] = [grab(q, /hold ([\d,]+)/), grab(q, /average life of ([\d.]+)/)];
    const m = ['', 'one', 'two', 'three', 'four', 'five'].indexOf(/every (\w+) months/.exec(q.prompt.text)?.[1] ?? '');
    const [each = NaN, together = NaN] = amounts(q);
    const f = grab(q, /each\. ([\d,]+) would/);
    return (m * (n / life) * each - n * together - f * each) / m;
  },
});

const PAISE: OptionFormat = { dp: 2, text: (n) => formatRupees(n, { paise: true }), roundingNote: 'Amounts in the options are rounded to two decimal places.' };
const breakEven = figureTemplate({
  id: 'T28.highest-price-for-the-group',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const lot = pickLot(rng);
    const n = rng.step(1000, 8000, 1000);
    const m = rng.int(2, 3);
    const each = rng.step(20, 120, 5);
    // The price is an exact number of paise, and the numbers of failures are whole.
    const price = (x: readonly number[]) => (m * each) / lifeOf(x) - (sum(failed(n, x, m)) * each) / n;
    const p = pickLife(rng, rng.pick([4, 5] as const), (x) => wholeNumber((n * each) / lifeOf(x)) && wholeNumber(100 * price(x)) && wholeNumber(sum(failed(n, x, m))) && price(x) >= 4 && price(x) <= 0.7 * each);
    if (p === null) return null;
    const f = Math.round(sum(failed(n, p, m)));
    const life = lifeOf(p);
    const single = (n * each) / life;
    const answer = (m * single - f * each) / n;
    return {
      text: `${lot.where} hold ${count(n)} ${lot.many}. Replacing each one when it fails costs ${rupees(each)} a piece, or ${rupees(single)} a month on average. A supplier offers to replace all together every ${word(m)} months. ${count(f)} would still fail in each period of ${word(m)} months, at ${rupees(each)} each. Up to which price per ${lot.one} is the group replacement no dearer?`,
      conventions: ['The number of failures is an expected value.'],
      hints: [`What does the present way cost in ${word(m)} months? What part of it is left for the supplier?`],
      working: [
        { title: `Present way, ${word(m)} months`, text: `${m} × ${rupees(single)} = ${rupees(m * single)}` },
        { title: 'Single failures that remain', text: `${count(f)} × ${rupees(each)} = ${rupees(f * each)}` },
        { title: 'Left for the group', text: `${rupees(m * single)} − ${rupees(f * each)} = ${rupees(m * single - f * each)}` },
        { title: `For one ${lot.one}`, text: `${rupees(m * single - f * each)} ÷ ${count(n)} = ${PAISE.text(answer)}` },
      ],
      explanation: `At ${PAISE.text(answer)} a piece both ways cost ${rupees(single)} a month. At any higher price, it is better to wait for each failure.`,
      answer,
      errors: [
        err((m * single) / n, 'Forgot the single failures that remain.', `They still cost ${rupees(f * each)} in ${word(m)} months.`, true),
        err((single - f * each / m) / n, 'Compared the cost of one month with a price paid for several.', `The group is replaced once in ${word(m)} months.`),
        err(each - (f * each) / n, 'Set the full single price of every piece against the group.', `In ${word(m)} months only a part of them would have been replaced singly.`),
        err(each, 'Took the price of a single replacement.', 'A group replacement also throws away pieces that still work, so each must be cheaper.'),
        err((m * single + f * each) / n, 'Added the remaining failures.', 'They are a cost of the group plan, so they leave less for the supplier.'),
        err(single / n, 'Shared one month of the present cost.', `The group is replaced once in ${word(m)} months.`),
      ],
    };
  },
  check: (q) => {
    const n = grab(q, /hold ([\d,]+)/);
    const m = /every two/.test(q.prompt.text) ? 2 : 3;
    const f = grab(q, /months\. ([\d,]+) would/);
    const [each = NaN, single = NaN] = amounts(q);
    // The price at which the difference between the two plans is nil.
    const gap = (price: number) => (n * price + f * each) / m - single;
    return -gap(0) / (gap(1) - gap(0));
  },
});

export const figureTemplates: Template[] = [
  averageCost, singleYear, averageAfterOneMore, bestYear, lowestAverage, oldOrNew, presentWorth, weighted, bestWithInterest,
  averageLife, fromSurvivors, oneByOne, secondMonth, thirdMonth, groupCost, bestInterval, savingByGroup, breakEven,
].map((t) => twoMarks(t as Template));
