/**
 * T18 figure templates: ranges of random numbers, single draws, averages, goods that spoil, stock with orders, cash
 * balances, supply against demand, and a counter by the clock. Each `check` reads the printed tables again and looks
 * every number up by adding the chances one by one.
 */
import { table } from '@/content/rich';
import { balances, counterRun, drawn, expectedValue, freshRun, rangesOf, stockCost, stockRun } from '@/engine/operations/simulation';
import type { Template } from '../api';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { COUNT, RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, rupees, sum } from '../C/costing.shared';
import { FIGURE, SHARING, chanceTable, drawChances, drawNumbers, drawValues, lookUp, numberTable, pickShop, plain, rangeText, rangesText, readChances, readNumbers, two, twoMarks } from './T18.shared';

const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const demandHead = (goods: string) => `Demand (${goods})`;
/** Two decimal places, for a number of people that is mostly below one. */
const SMALL: OptionFormat = { dp: 2, text: (n) => String(n), roundingNote: 'Figures in the options are rounded to two decimal places.' };
const LOST = 'Demand that is not met is lost, without further cost.';
/** Shops with goods that keep. */
const STORES = [
  { firm: 'Balaji Hardware', goods: 'locks', one: 'lock' }, { firm: 'Balaji Hardware', goods: 'drills', one: 'drill' },
  { firm: 'Neer Pumps', goods: 'pumps', one: 'pump' }, { firm: 'Neer Pumps', goods: 'valves', one: 'valve' },
  { firm: 'Kiran Electricals', goods: 'fans', one: 'fan' }, { firm: 'Kiran Electricals', goods: 'lamps', one: 'lamp' },
  { firm: 'Ashoka Tyres', goods: 'tyres', one: 'tyre' }, { firm: 'Pallavi Stationers', goods: 'office files', one: 'file' },
] as const;
const joined = (xs: readonly number[]) => xs.map(plain).join(' + ');

// ---------------------------------------------------------------- c2: chances and ranges

const rangeOfValue = computedTextTemplate({
  id: 'T18.range-of-a-value',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const shop = pickShop(rng);
    const chances = drawChances(rng, 5, 1);
    if (!chances) return null;
    const values = drawValues(rng, 5, [10, 20, 30, 40, 50], [5, 10]);
    const i = rng.int(1, 3);
    const ranges = rangesOf(chances);
    const r = at(ranges, i);
    const c = at(chances, i);
    return {
      text: `Demand at ${shop.firm} is to be simulated with two-digit random numbers. Which numbers stand for a demand of **${at(values, i)} ${shop.goods}**?`,
      tables: [chanceTable(demandHead(shop.goods), values, chances)],
      conventions: [SHARING],
      hints: ['Add up the chances before this row. How many numbers are used up by then?'],
      working: [
        { title: 'Chances before it', text: `${i > 1 ? `${joined(chances.slice(0, i))} = ` : ''}${r.from}%, so 00 to ${two(r.from - 1)} are used up` },
        { title: 'Range', text: `${c} numbers, beginning with ${two(r.from)}: ${rangeText(r)}` },
      ],
      explanation: `The range begins with ${two(r.from)} and holds ${c} numbers, one for each per cent: ${rangeText(r)}. The number ${two(r.to + 1)} already belongs to the next value.`,
      correct: rangeText(r),
      errors: [
        err(rangeText({ from: r.from, to: r.to + 1 }), 'Let the range end with the cumulative chance.', `This would be ${c + 1} numbers, and ${two(r.to + 1)} would belong to two values.`, true),
        err(rangeText({ from: r.from + 1, to: r.to + 1 }), 'Began the first range with 01.', 'The first range begins with 00, so all ranges start one number lower.'),
        err(rangeText({ from: 0, to: c - 1 }), 'Began this range with 00.', `The numbers 00 to ${two(r.from - 1)} already stand for the values before it.`),
        err(rangeText(at(ranges, i + 1)), 'Took the range of the next value.', `The ranges are ${rangesText(values, chances)}.`),
      ],
    };
  },
  check: (q) => {
    const { values, chances } = readChances(q);
    const want = grab(q, /demand of \*\*(\d+)/);
    const mine = Array.from({ length: 100 }, (_, n) => n).filter((n) => lookUp({ values, chances }, n) === want);
    return `${two(at(mine, 0))} – ${two(mine.at(-1) as number)}`;
  },
});

const valueOfNumber = figureTemplate({
  id: 'T18.value-of-a-random-number',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const shop = pickShop(rng);
    const chances = drawChances(rng, 5, 1);
    if (!chances) return null;
    const values = drawValues(rng, 5, [10, 20, 30, 40, 50], [5, 10]);
    const ranges = rangesOf(chances);
    const border = rng.bool();
    const i = border ? rng.int(1, 4) : rng.int(0, 4);
    const r = at(ranges, i);
    const n = border ? r.from : rng.int(r.from, r.to);
    // The row whose own chance is nearest to the number: the slip of those who forget to add up.
    const near = [0, 1, 2, 3, 4].reduce((a, b) => (Math.abs(at(chances, b) - n) < Math.abs(at(chances, a) - n) ? b : a));
    const slip = border ? i - 1 : near;
    if (slip === i) return null;
    const answer = at(values, i);
    const others = [0, 1, 2, 3, 4].filter((k) => k !== i && k !== slip);
    return {
      text: `The next random number is **${two(n)}**. What demand does it stand for at ${shop.firm}?`,
      tables: [chanceTable(demandHead(shop.goods), values, chances)],
      conventions: [SHARING],
      hints: ['Write the range of numbers beside each row.'],
      working: [{ title: 'Ranges', text: rangesText(values, chances) }, { title: 'Reading', text: `${two(n)} lies in ${rangeText(r)}` }],
      explanation: `The number ${two(n)} lies in the range ${rangeText(r)}, which stands for a demand of ${answer}.`,
      answer,
      errors: [
        border
          ? err(at(values, slip), 'Let the range before it run on to the cumulative chance.', `The range before it ends with ${two(r.from - 1)}. The number ${two(n)} is the first one of the next range.`, true)
          : err(at(values, slip), 'Looked for the row whose own chance is near the number.', 'The chances must be added up row by row to find the ranges.', true),
        ...others.map((k) => err(at(values, k), 'Read the wrong row.', `This value has the range ${rangeText(at(ranges, k))}.`)),
      ],
    };
  },
  check: (q) => lookUp(readChances(q), grab(q, /is \*\*(\d\d)\*\*/)),
});

const PAST = [20, 25, 50, 200] as const;
const rangeFromPast = computedTextTemplate({
  id: 'T18.range-from-past-records',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const shop = pickShop(rng);
    const chances = drawChances(rng, 5, 5);
    if (!chances) return null;
    const days = rng.pick(PAST);
    const counts = chances.map((c) => (c * days) / 100);
    if (!counts.every(Number.isInteger)) return null;
    const values = drawValues(rng, 5, [10, 20, 30, 40, 50], [5, 10]);
    const i = rng.int(1, 3);
    const r = at(rangesOf(chances), i);
    const before = sum(counts.slice(0, i));
    const raw = { from: before, to: before + at(counts, i) - 1 };
    if (raw.to > 98 || at(counts, i) < 2) return null;
    return {
      text: `${shop.firm} has counted the demand on ${days} days. The record is to be used for a simulation with two-digit random numbers. Which numbers stand for a demand of **${at(values, i)} ${shop.goods}**?`,
      tables: [table([demandHead(shop.goods), 'Number of days'], values.map((v, k) => [String(v), String(counts[k])]))],
      conventions: [SHARING],
      hints: [`There are 100 random numbers and ${days} days. Turn the days into per cents first.`],
      working: [
        { title: 'Chances', text: values.map((v, k) => `${v}: ${counts[k]} ÷ ${days} = ${chances[k]}%`).join('; ') },
        { title: 'Used up before it', text: `${i > 1 ? `${joined(chances.slice(0, i))} = ` : ''}${r.from} numbers` },
        { title: 'Range', text: `${chances[i]} numbers, beginning with ${two(r.from)}: ${rangeText(r)}` },
      ],
      explanation: `${counts[i]} of ${days} days are ${chances[i]}%, so this demand gets ${chances[i]} numbers. The values before it have used up ${r.from}: the range is ${rangeText(r)}.`,
      correct: rangeText(r),
      errors: [
        err(rangeText(raw), 'Used the number of days as if it were the per cent.', `The days add up to ${days}, but 100 random numbers must be shared out.`, true),
        err(rangeText({ from: r.from, to: r.to + 1 }), 'Let the range end with the cumulative chance.', `The number ${two(r.to + 1)} already belongs to the next value.`),
        err(rangeText({ from: r.from + 1, to: r.to + 1 }), 'Began the first range with 01.', 'The first range begins with 00.'),
        err(rangeText({ from: 0, to: at(chances, i) - 1 }), 'Began this range with 00.', 'The first numbers already stand for the values before it.'),
      ],
    };
  },
  check: (q) => {
    const { values, chances: days } = readChances(q);
    const all = sum(days);
    const i = values.indexOf(grab(q, /demand of \*\*(\d+)/));
    const from = (100 * sum(days.slice(0, i))) / all;
    return `${two(from)} – ${two(from + (100 * at(days, i)) / all - 1)}`;
  },
});

// ---------------------------------------------------------------- c3: one uncertain figure

const expected = figureTemplate({
  id: 'T18.expected-demand',
  conceptId: 'c3',
  difficulty: 'easy',
  format: FIGURE,
  build(rng) {
    const shop = pickShop(rng);
    const chances = drawChances(rng, 4);
    if (!chances) return null;
    const values = drawValues(rng, 4, [10, 20, 30, 40, 60], [10, 20]);
    const answer = expectedValue(values, chances);
    const top = values[chances.indexOf(Math.max(...chances))] as number;
    return {
      text: `The table shows the demand at ${shop.firm} on a day. What average demand does it lead you to expect in the long run?`,
      tables: [chanceTable(demandHead(shop.goods), values, chances)],
      hints: ['Not all values are equally likely.'],
      working: [{ title: 'Weighted by the chances', text: values.map((v, i) => `${v} × ${chances[i]}%`).join(' + ') }, { title: 'Expected demand', text: `${values.map((v, i) => plain((v * at(chances, i)) / 100)).join(' + ')} = ${plain(answer)}` }],
      explanation: `Each demand counts with its chance: ${plain(answer)} ${shop.goods} a day. The average of a long simulation comes near this figure. A single day never brings just this demand if it is not in the table.`,
      answer,
      errors: [
        err(sum(values) / 4, 'Took the plain average of the four values.', 'Each value must count with its own chance.', true),
        err(top, 'Took the most likely demand.', 'The other values also occur and move the average.'),
        err(at(values, 3), 'Took the highest demand.', 'This is the most that can happen, not the average.'),
        err(values.reduce((a, v, i) => a + v * at(chances, 3 - i), 0) / 100, 'Went through the chances from the bottom.', 'Each value goes with the chance in its own row.'),
      ],
    };
  },
  check: (q) => {
    const t = readChances(q);
    return sum(Array.from({ length: 100 }, (_, n) => lookUp(t, n))) / 100;
  },
});

const simulatedAverage = figureTemplate({
  id: 'T18.average-of-a-run',
  conceptId: 'c3',
  difficulty: 'easy',
  format: FIGURE,
  build(rng) {
    const shop = pickShop(rng);
    const chances = drawChances(rng, 4);
    if (!chances) return null;
    const values = drawValues(rng, 4, [10, 20, 30, 40], [5, 10]);
    const numbers = drawNumbers(rng, 5);
    const run = drawn(values, chances, numbers);
    const answer = sum(run) / 5;
    return {
      text: `Simulate the demand at ${shop.firm} for five days. What is the average demand in these five days?`,
      tables: [chanceTable(demandHead(shop.goods), values, chances), numberTable('Day', [['Random number', numbers]])],
      conventions: [SHARING],
      hints: ['Give each value its range of numbers. Then read off the five days.'],
      working: [{ title: 'Ranges', text: rangesText(values, chances) }, { title: 'Demand', text: run.join(', ') }, { title: 'Average', text: `${sum(run)} ÷ 5 = ${plain(answer)}` }],
      explanation: `The five numbers stand for ${run.join(', ')}. On average this is ${plain(answer)}. The expected demand is ${plain(expectedValue(values, chances))}, and in so short a run the two often differ.`,
      answer,
      errors: [
        err(expectedValue(values, chances), 'Worked out the expected demand.', 'The question asks for the average of the five simulated days.', true),
        err(sum(numbers) / 5, 'Took the average of the random numbers.', 'Each number must first be turned into a demand.'),
        err(sum(values) / 4, 'Took the plain average of the table.', 'The random numbers decide which values come up.'),
        err(sum(run.slice(0, 4)) / 4, 'Left out the last day.', 'All five days count.'),
        err((sum(run) + at(values, 1) - at(values, 0)) / 5, 'Read one day a row too low.', `The numbers stand for ${run.join(', ')}.`),
        err((sum(run) - at(values, 1) + at(values, 0)) / 5, 'Read one day a row too high.', `The numbers stand for ${run.join(', ')}.`),
      ],
    };
  },
  check: (q) => sum(readNumbers(q, 1).map((n) => lookUp(readChances(q), n))) / 5,
});

// ---------------------------------------------------------------- c4: goods that spoil

/** A shop that buys the same number every day, with the run of its demand. */
function freshCase(rng: Rng, days: number) {
  const chances = drawChances(rng, 4);
  if (!chances) return null;
  const values = drawValues(rng, 4, [20, 30, 40, 50], [5, 10]);
  const numbers = drawNumbers(rng, days);
  return { shop: pickShop(rng), chances, values, numbers, run: drawn(values, chances, numbers) };
}

const unmet = figureTemplate({
  id: 'T18.customers-sent-away',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const c = freshCase(rng, 5);
    if (!c) return null;
    const { shop, values, chances, numbers, run } = c;
    const stock = at(values, rng.int(1, 2));
    const days = freshRun(stock, run, { price: 0, cost: 0 });
    const [short, left] = [sum(days.map((d) => d.short)), sum(days.map((d) => d.left))];
    if (short === 0 || left === 0 || short === left) return null;
    const slip = run.some((d) => d >= stock && d < at(values, 3)) ? at(values, 1) - at(values, 0) : 0;
    return {
      text: `${shop.firm} has ${stock} ${shop.goods} ready every morning. What is not sold by the evening is given away. Simulate five days. How many ${shop.goods} are asked for in these days and cannot be supplied?`,
      tables: [chanceTable(demandHead(shop.goods), values, chances), numberTable('Day', [['Random number', numbers]])],
      conventions: [SHARING],
      hints: ['Compare demand and supply on each day alone.'],
      working: [{ title: 'Demand', text: run.join(', ') }, { title: `Above ${stock}`, text: `${days.map((d) => d.short).join(' + ')} = ${short}` }],
      explanation: `On each day only the demand above ${stock} is lost: ${short} in all. The ${left} ${shop.goods} left over on other days are of no help, as nothing is kept.`,
      answer: short,
      errors: [
        err(left, 'Counted what is left over.', 'The question asks for the demand that is not met.', true),
        err(Math.abs(short - left), 'Set the days with too much against the days with too little.', 'Goods left over in the evening are given away, so each day stands alone.'),
        err(days.filter((d) => d.short > 0).length, 'Counted the days with a shortage.', 'The question asks for the number of goods, not of days.'),
        err(short + left, 'Added shortage and surplus.', 'Only demand above the supply is lost.'),
        ...(slip > 0 ? [err(short + slip, 'Read one demand a row too low.', `The demand is ${run.join(', ')}.`)] : []),
        err(sum(run) - short, 'Gave what was sold.', 'What was asked for and not supplied is the rest.'),
      ],
    };
  },
  check: (q) => {
    const stock = grab(q, /has (\d+) /);
    return sum(readNumbers(q, 1).map((n) => Math.max(0, lookUp(readChances(q), n) - stock)));
  },
});

const freshProfit = figureTemplate({
  id: 'T18.profit-of-a-run',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = freshCase(rng, 5);
    if (!c) return null;
    const { shop, values, chances, numbers, run } = c;
    const stock = at(values, rng.int(1, 2));
    const cost = rng.int(6, 30);
    const price = cost + rng.int(4, 20);
    const scrap = rng.int(1, Math.min(8, cost - 3));
    const days = freshRun(stock, run, { price, cost, scrap });
    const [sold, left, short] = [sum(days.map((d) => d.sold)), sum(days.map((d) => d.left)), sum(days.map((d) => d.short))];
    if (left === 0 || short === 0) return null;
    const answer = sum(days.map((d) => d.profit));
    return {
      text: `${shop.firm} buys ${stock} ${shop.goods} every morning at ${rupees(cost)} each and sells them at ${rupees(price)}. What is left in the evening goes at ${rupees(scrap)} each. Simulate five days. What is the total profit?`,
      tables: [chanceTable(demandHead(shop.goods), values, chances), numberTable('Day', [['Random number', numbers]])],
      conventions: [SHARING, LOST],
      hints: ['Find the demand of each day first. How many are sold, and how many are left?'],
      working: [
        { title: 'Demand', text: run.join(', ') },
        { title: 'Sold', text: `${days.map((d) => d.sold).join(' + ')} = ${sold}; left over: 5 × ${stock} − ${sold} = ${left}` },
        { title: 'Profit', text: `${sold} × ${rupees(price)} + ${left} × ${rupees(scrap)} − ${5 * stock} × ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `Sales are the smaller of demand and ${stock}. In five days ${sold} are sold and ${left} are left. The profit is ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer - left * scrap, 'Left out what the unsold goods bring.', `${left} are sold in the evening at ${rupees(scrap)} each.`, true),
        err(sum(run) * price + Math.max(0, 5 * stock - sum(run)) * scrap - 5 * stock * cost, 'Let sales be as high as the demand on every day.', `On some days more than ${stock} are asked for, and only ${stock} can be sold.`),
        err(sold * (price - cost), 'Counted the cost of the goods sold only.', `All ${5 * stock} were bought and must be paid for.`),
        err(5 * stock * (price - cost), 'Took all goods as sold.', `${left} were left over.`),
        err(answer - short * (price - cost), 'Took off the profit on the demand that was not met.', 'No goodwill or lost profit is asked for. What was not there was neither bought nor sold.'),
        err(answer + stock * cost, 'Paid for four mornings only.', 'The goods are bought on all five mornings.'),
      ],
    };
  },
  check: (q) => {
    const stock = grab(q, /buys (\d+) /);
    const [cost, price, scrap] = amounts(q) as [number, number, number];
    return sum(readNumbers(q, 1).map((n) => {
      const d = lookUp(readChances(q), n);
      return d >= stock ? stock * (price - cost) : d * price + (stock - d) * scrap - stock * cost;
    }));
  },
});

const bestOrder = computedTextTemplate({
  id: 'T18.best-quantity-in-a-run',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const c = freshCase(rng, 5);
    if (!c) return null;
    const { shop, values, chances, numbers, run } = c;
    const cost = rng.int(5, 25);
    const price = cost + rng.int(3, 30);
    const profits = values.map((v) => sum(freshRun(v, run, { price, cost }).map((d) => d.profit)));
    const order = [0, 1, 2, 3].sort((a, b) => at(profits, b) - at(profits, a));
    const best = at(order, 0);
    if (at(profits, best) - at(profits, at(order, 1)) < 10 || at(profits, best) <= 0) return null;
    const likely = chances.indexOf(Math.max(...chances));
    const key = likely !== best ? likely : best === 3 ? 0 : 3;
    const say = (i: number) => (at(profits, i) < 0 ? `a loss of ${rupees(-at(profits, i))}` : `a profit of ${rupees(at(profits, i))}`);
    const mistake = (i: number) => (i === likely ? 'Took the demand with the highest chance.' : i === 3 ? 'Took the highest demand, to send nobody away.' : i === 0 ? 'Took the lowest demand, to have nothing left.' : 'Did not work out all four quantities.');
    return {
      text: `${shop.firm} buys ${shop.goods} in the morning at ${rupees(cost)} each and sells them at ${rupees(price)}. What is left in the evening is worth nothing. The same quantity is bought every day. Which quantity brings the highest profit over the five simulated days?`,
      tables: [chanceTable(demandHead(shop.goods), values, chances), numberTable('Day', [['Random number', numbers]])],
      conventions: [SHARING, LOST],
      hints: ['For each quantity: sales at the price, less all goods bought at their cost.'],
      working: [
        { title: 'Demand', text: run.join(', ') },
        ...values.map((v, i) => ({ title: `${v} a day`, text: `sold ${sum(run.map((d) => Math.min(d, v)))} of ${5 * v}: ${say(i)}` })),
      ],
      explanation: `In these five days, ${at(values, best)} a day bring ${say(best)}, more than any other quantity. Five days are few. A longer run could favour another one.`,
      correct: `${at(values, best)} a day`,
      errors: [0, 1, 2, 3].filter((i) => i !== best).map((i) => err(`${at(values, i)} a day`, mistake(i), `This quantity brings ${say(i)}, against ${say(best)}.`, i === key ? true : undefined)),
    };
  },
  check: (q) => {
    const t = readChances(q);
    const run = readNumbers(q, 1).map((n) => lookUp(t, n));
    const [cost, price] = amounts(q) as [number, number];
    const total = (v: number) => sum(run.map((d) => (d < v ? d : v) * price - v * cost));
    return `${t.values.reduce((a, b) => (total(b) > total(a) ? b : a))} a day`;
  },
});

// ---------------------------------------------------------------- c5: stock from day to day

const LOST_SALES = 'Goods keep. Customers who find nothing go elsewhere and do not come back.';
const closingStock = figureTemplate({
  id: 'T18.stock-after-a-run',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const { firm: shop, goods } = rng.pick(STORES);
    const chances = drawChances(rng, 4);
    if (!chances) return null;
    const values = drawValues(rng, 4, [5, 10, 15, 20], [5, 10]);
    const numbers = drawNumbers(rng, 5);
    const run = drawn(values, chances, numbers);
    const start = rng.step(10, 40, 5);
    const come = rng.step(10, 40, 5);
    let stock = start;
    const closes: number[] = [];
    let short = 0;
    run.forEach((d, i) => { stock += i === 0 ? 0 : come; short += Math.max(0, d - stock); stock = Math.max(0, stock - d); closes.push(stock); });
    if (short === 0 || stock < 4) return null;
    const net = start + 4 * come - sum(run);
    return {
      text: `${shop} begins day 1 with ${start} ${goods} in stock. On the morning of every later day, ${come} more are delivered. Simulate five days. How many ${goods} are in stock on the evening of day 5?`,
      tables: [chanceTable(demandHead(goods), values, chances), numberTable('Day', [['Random number', numbers]])],
      conventions: [SHARING, LOST_SALES],
      hints: ['Go from day to day. The stock can never fall below nil.'],
      working: [{ title: 'Demand', text: run.join(', ') }, { title: 'Stock in the evening', text: closes.join(', ') }, { title: 'Not supplied', text: `${short} in all` }],
      explanation: `The stock in the evening is ${closes.join(', ')}. On days on which demand is higher than the stock, it ends at nil and not below.`,
      answer: stock,
      errors: [
        net > 0
          ? err(net, 'Let customers who found nothing be served later.', `${short} ${goods} could not be supplied, and these customers do not come back.`, true)
          : err(stock + come, 'Counted a delivery on day 1 too.', 'Day 1 begins with the opening stock. Deliveries come on days 2 to 5.', true),
        err(stock + come, 'Counted a delivery on day 1 too.', 'Day 1 begins with the opening stock. Deliveries come on days 2 to 5.'),
        err(at(closes, 3), 'Stopped after day 4.', 'Day 5 brings one more delivery and one more demand.'),
        err(at(closes, 3) + come, 'Left out the demand of day 5.', `On day 5, ${at(run, 4)} are asked for.`),
        err(stock + short, 'Added what could not be supplied.', 'Demand that is not met does not add to the stock.'),
        err(sum(closes) / 5, 'Took the average of the five evenings.', 'The question asks for the last evening.'),
      ],
    };
  },
  check: (q) => {
    const t = readChances(q);
    const come = grab(q, /later day, (\d+) more/);
    return readNumbers(q, 1).reduce((s, n, i) => Math.max(0, s + (i > 0 ? come : 0) - lookUp(t, n)), grab(q, /with (\d+) /));
  },
});

const policyCost = figureTemplate({
  id: 'T18.cost-of-a-stock-rule',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { firm, goods, one } = rng.pick(STORES);
    const demand = Array.from({ length: 6 }, () => rng.int(3, 12));
    const rule = { start: rng.int(12, 22), level: rng.int(6, 12), quantity: rng.step(15, 30, 5), lead: 1 };
    const cost = { keep: rng.int(1, 5), order: rng.step(30, 120, 10), short: rng.step(10, 40, 5) };
    const days = stockRun(rule, demand);
    const [orders, short, kept] = [days.filter((d) => d.ordered).length, sum(days.map((d) => d.short)), sum(days.map((d) => d.close))];
    if (short === 0 || orders === 0 || days[4]?.close === rule.level) return null;
    const answer = stockCost(days, cost);
    const quick = stockCost(stockRun({ ...rule, lead: 0 }, demand), cost);
    return {
      text: `${firm} starts with ${rule.start} ${goods}. If ${rule.level} or fewer are left in the evening and no order is on its way, ${rule.quantity} are ordered. They arrive on the morning of the day after next. An order costs ${rupees(cost.order)}. Each ${one} in stock in the evening costs ${rupees(cost.keep)}, and each one asked for but not supplied costs ${rupees(cost.short)}. What do the six simulated days cost in all?`,
      tables: [table(['Day', '1', '2', '3', '4', '5', '6'], [['Demand', ...demand.map(String)]])],
      conventions: ['The demand has already been found from random numbers. Demand that is not met is lost.', 'An order counts on the day on which it is given.'],
      hints: ['Make a table: delivery, stock, demand, stock in the evening, order. An order given on day 2 arrives on day 4.'],
      working: [
        { title: 'Stock in the evening', text: `${days.map((d) => d.close).join(', ')}; together ${kept}, at ${rupees(cost.keep)}: ${rupees(kept * cost.keep)}` },
        { title: 'Orders', text: `given on ${orders === 1 ? 'day' : 'days'} ${days.flatMap((d, i) => (d.ordered ? [i + 1] : [])).join(', ')}: ${orders} × ${rupees(cost.order)} = ${rupees(orders * cost.order)}` },
        { title: 'Not supplied', text: `${short} × ${rupees(cost.short)} = ${rupees(short * cost.short)}` },
        { title: 'Total', text: `${rupees(kept * cost.keep)} + ${rupees(orders * cost.order)} + ${rupees(short * cost.short)} = ${rupees(answer)}` },
      ],
      explanation: `Keeping costs ${rupees(kept * cost.keep)}, ordering ${rupees(orders * cost.order)} and shortage ${rupees(short * cost.short)}: ${rupees(answer)} in all.`,
      answer,
      errors: [
        err(answer - short * cost.short, 'Left out the shortage.', `${short} could not be supplied, at ${rupees(cost.short)} each.`, true),
        err(quick, 'Let the goods arrive on the next morning.', 'They arrive on the morning of the day after next.'),
        err(answer - orders * cost.order, 'Left out the cost of ordering.', `Each order costs ${rupees(cost.order)}, and there ${orders === 1 ? 'is one order' : `are ${orders} orders`}.`),
        err(answer + cost.order, 'Counted one order too many.', 'No new order is given while one is on its way.'),
        err(answer + rule.start * cost.keep, 'Counted the opening stock as one more evening.', 'Keeping is paid for the stock on the six evenings.'),
      ],
    };
  },
  check: (q) => {
    const demand = readRow(q.prompt.tables?.[0]?.rows[0]);
    const [order, keep, short] = amounts(q) as [number, number, number];
    const [level, quantity] = [grab(q, /If (\d+) or fewer/), grab(q, /way, (\d+) are ordered/)];
    let [stock, cost] = [grab(q, /starts with (\d+)/), 0];
    const arrivals = new Map<number, number>();
    demand.forEach((d, i) => {
      stock += arrivals.get(i) ?? 0;
      arrivals.delete(i);
      cost += Math.max(0, d - stock) * short;
      stock = Math.max(0, stock - d);
      cost += stock * keep;
      if (stock <= level && arrivals.size === 0) { arrivals.set(i + 2, quantity); cost += order; }
    });
    return cost;
  },
});

/** A rule that also counts the goods already ordered, so that two orders may be on their way at once. */
const positionRule = figureTemplate({
  id: 'T18.rule-that-counts-goods-on-order',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { firm, goods, one } = rng.pick(STORES);
    const demand = Array.from({ length: 6 }, () => rng.int(2, 7));
    const [start, level, quantity] = [rng.int(10, 18), rng.int(12, 20), rng.int(6, 14)];
    const cost = { keep: rng.int(1, 5), order: rng.step(20, 90, 10) };
    const play = (countOrders: boolean) => {
      const coming = [0, 0, 0, 0, 0, 0, 0, 0];
      const [closes, days]: [number[], number[]] = [[], []];
      let stock = start;
      demand.forEach((d, i) => {
        stock += at(coming, i) - d;
        closes.push(stock);
        const due = countOrders ? at(coming, i + 1) : 0;
        if (stock + due < level) { coming[i + 2] = quantity; days.push(i + 1); }
      });
      return { closes, days, total: sum(closes) * cost.keep + days.length * cost.order };
    };
    const run = play(true);
    const blind = play(false);
    if (Math.min(...run.closes) < 0 || run.days.length < 2 || run.days.length === blind.days.length) return null;
    const [kept, orders] = [sum(run.closes), run.days.length];
    // Many learners allow only one order at a time, as in the more common rule.
    const single = stockCost(stockRun({ start, level: level - 1, quantity, lead: 1 }, demand), { ...cost, short: 0 });
    return {
      text: `${firm} starts with ${start} ${goods}, and nothing is on order. Every evening the stock and the goods still on their way are added up. If they come to less than ${level}, ${quantity} more are ordered. They arrive on the morning of the day after next. An order costs ${rupees(cost.order)}, and each ${one} in stock in the evening costs ${rupees(cost.keep)}. What do the six simulated days cost in all?`,
      tables: [table(['Day', '1', '2', '3', '4', '5', '6'], [['Demand', ...demand.map(String)]])],
      conventions: ['The demand has already been found from random numbers. All of it can be met.', 'An order counts on the day on which it is given. Two orders may be on their way at the same time.'],
      hints: ['In each evening, write down two figures: the stock, and the stock with the goods on their way.'],
      working: [
        { title: 'Stock in the evening', text: `${run.closes.join(', ')}; together ${kept}, at ${rupees(cost.keep)}: ${rupees(kept * cost.keep)}` },
        { title: 'Orders', text: `given on days ${run.days.join(', ')}: ${orders} × ${rupees(cost.order)} = ${rupees(orders * cost.order)}` },
        { title: 'Total', text: `${rupees(kept * cost.keep)} + ${rupees(orders * cost.order)} = ${rupees(run.total)}` },
      ],
      explanation: `Orders are given on days ${run.days.join(', ')}. Keeping costs ${rupees(kept * cost.keep)} and ordering ${rupees(orders * cost.order)}: ${rupees(run.total)} in all.`,
      answer: run.total,
      errors: [
        err(blind.total, 'Looked at the stock alone.', 'Goods on their way count too. Without them, the shop orders too often.', true),
        err(single, 'Allowed only one order at a time.', 'This rule looks at the sum of stock and orders. It does not forbid a second order.'),
        err(kept * cost.keep, 'Left out the cost of ordering.', `Each order costs ${rupees(cost.order)}, and there are ${orders} orders.`),
        err(run.total + start * cost.keep, 'Counted the opening stock as one more evening.', 'Keeping is paid for the stock on the six evenings.'),
        err(run.total - cost.order, 'Left out one order.', `Orders are given on days ${run.days.join(', ')}.`),
      ],
    };
  },
  check: (q) => {
    const demand = readRow(q.prompt.tables?.[0]?.rows[0]);
    const [order, keep] = amounts(q) as [number, number];
    const [level, quantity] = [grab(q, /less than (\d+)/), grab(q, /, (\d+) more are ordered/)];
    let [stock, cost] = [grab(q, /starts with (\d+)/), 0];
    let way: number[] = [];
    demand.forEach((d, i) => {
      stock += way.filter((day) => day === i).length * quantity - d;
      way = way.filter((day) => day > i);
      cost += stock * keep;
      if (stock + way.length * quantity < level) { way.push(i + 2); cost += order; }
    });
    return cost;
  },
});
const readRow = (r: readonly string[] | undefined) => (r ?? []).slice(1).map(Number);

// ---------------------------------------------------------------- c6: two uncertain figures

/** Receipts and payments of some weeks, in thousands of rupees; `tight` when the money will often run out. */
function cashCase(rng: Rng, weeks: number, tight = false) {
  const [c1, c2] = [drawChances(rng, 4), drawChances(rng, 4)];
  if (!c1 || !c2) return null;
  const [v1, v2] = [drawValues(rng, 4, tight ? [20, 30, 40] : [20, 30, 40, 50], [10]), drawValues(rng, 4, tight ? [30, 40, 50] : [20, 30, 40, 50], [10])];
  const [n1, n2] = [drawNumbers(rng, weeks), drawNumbers(rng, weeks)];
  const open = rng.step(20, 80, 10);
  const [in_, out] = [drawn(v1, c1, n1), drawn(v2, c2, n2)];
  const tables = [chanceTable('Receipts (₹ thousand)', v1, c1), chanceTable('Payments (₹ thousand)', v2, c2), numberTable('Week', [['Number for receipts', n1], ['Number for payments', n2]])];
  return { v1, v2, c1, c2, n1, n2, open, in_, out, tables, line: balances(open, in_, out) };
}
const FIRMS = ['Mohini Sarees', 'Triveni Transport', 'Alaknanda Printers', 'Jyoti Caterers', 'Rudra Fabricators', 'Sneha Toys'] as const;
const THOUSANDS = 'All amounts are in thousands of rupees. Receipts and payments do not depend on each other.';

const cashEnd = figureTemplate({
  id: 'T18.cash-after-a-run',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const c = cashCase(rng, 4);
    if (!c) return null;
    const answer = at(c.line, 3);
    if (answer < 10) return null;
    const crossed = c.open + sum(drawn(c.v1, c.c1, c.n2)) - sum(drawn(c.v2, c.c2, c.n1));
    return {
      text: `${rng.pick(FIRMS)} has a cash balance of ${c.open}. Simulate four weeks. What is the balance at the end of week 4, in thousands of rupees?`,
      tables: c.tables,
      conventions: [SHARING, THOUSANDS],
      hints: ['Two uncertain figures need two rows of random numbers. Read each row in its own table.'],
      working: [{ title: 'Receipts', text: `${c.in_.join(' + ')} = ${sum(c.in_)}` }, { title: 'Payments', text: `${c.out.join(' + ')} = ${sum(c.out)}` }, { title: 'Balance', text: `${c.open} + ${sum(c.in_)} − ${sum(c.out)} = ${answer}` }],
      explanation: `The balances at the end of the four weeks are ${c.line.map((b) => (b < 0 ? `−${-b}` : b)).join(', ')}. After week 4 the firm has ${answer}.`,
      answer,
      errors: [
        crossed > 0 && crossed !== answer && crossed <= 10 * answer && crossed >= answer / 10
          ? err(crossed, 'Exchanged the two rows of random numbers.', 'The first row is for the receipts, the second for the payments.', true)
          : err(at(c.line, 2), 'Stopped after week 3.', 'The fourth week counts too.', true),
        err(at(c.line, 2), 'Stopped after week 3.', 'The fourth week counts too.'),
        err(answer - c.open, 'Left out the opening balance.', `The firm begins with ${c.open}.`),
        err(answer + c.open, 'Counted the opening balance twice.', `The firm begins with ${c.open}, and this is counted once.`),
        err(c.open + 4 * (expectedValue(c.v1, c.c1) - expectedValue(c.v2, c.c2)), 'Used the expected values.', 'The random numbers fix the receipts and payments of each week.'),
        err(answer + 10, 'Read one figure a row too low.', `The receipts are ${c.in_.join(', ')} and the payments ${c.out.join(', ')}.`),
        err(answer - 10, 'Read one figure a row too high.', `The receipts are ${c.in_.join(', ')} and the payments ${c.out.join(', ')}.`),
      ],
    };
  },
  check: (q) => grab(q, /balance of (\d+)/) + sum(readNumbers(q, 2, 0).map((n) => lookUp(readChances(q, 0), n))) - sum(readNumbers(q, 2, 1).map((n) => lookUp(readChances(q, 1), n))),
});

const averageBalance = figureTemplate({
  id: 'T18.average-balance-in-a-run',
  conceptId: 'c6',
  difficulty: 'medium',
  format: FIGURE,
  build(rng) {
    const c = cashCase(rng, 4);
    if (!c || Math.min(...c.line) < 0) return null;
    const [answer, high] = [sum(c.line) / 4, Math.max(...c.line)];
    if (answer < 10 || new Set(c.line).size < 3 || answer === at(c.line, 3)) return null;
    return {
      text: `${rng.pick(FIRMS)} has a cash balance of ${c.open}. Simulate four weeks. What is the average balance of the four weeks, in thousands of rupees?`,
      tables: c.tables,
      conventions: [SHARING, THOUSANDS, 'The average is taken over the balances at the end of the four weeks. The opening balance is not one of them.'],
      hints: ['Carry the balance from week to week, and write down all four.'],
      working: [{ title: 'Receipts', text: c.in_.join(', ') }, { title: 'Payments', text: c.out.join(', ') }, { title: 'Balances', text: c.line.join(', ') }, { title: 'Average', text: `(${c.line.join(' + ')}) ÷ 4 = ${sum(c.line)} ÷ 4 = ${plain(answer)}` }],
      explanation: `The balances at the end of the weeks are ${c.line.join(', ')}. On average this is ${plain(answer)}. The highest is ${high}.`,
      answer,
      errors: [
        err((sum(c.line) + c.open) / 5, 'Counted the opening balance as one more week.', 'Only the four balances at the end of a week count here.', true),
        err(at(c.line, 3), 'Gave the balance at the end of week 4.', 'The question asks for the average of the four weeks.'),
        err(high, 'Gave the highest balance.', 'The question asks for the average of the four weeks.'),
        err((c.open + at(c.line, 3)) / 2, 'Took the average of the first and the last balance.', 'The balances in between count too.'),
        err(answer - c.open, 'Left out the opening balance.', `The firm begins with ${c.open}, and this is part of every later balance.`),
      ],
    };
  },
  check: (q) => {
    const [r, p] = [readNumbers(q, 2, 0).map((n) => lookUp(readChances(q, 0), n)), readNumbers(q, 2, 1).map((n) => lookUp(readChances(q, 1), n))];
    // The flow of week 1 is part of all four balances, that of week 4 of one only.
    return grab(q, /balance of (\d+)/) + sum(r.map((x, i) => (x - at(p, i)) * (4 - i))) / 4;
  },
});

const credit = figureTemplate({
  id: 'T18.credit-needed-in-a-run',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const c = cashCase(rng, 5, true);
    if (!c) return null;
    const low = Math.min(...c.line);
    if (low >= 0) return null;
    const answer = -low;
    const gaps = c.in_.map((r, i) => at(c.out, i) - r);
    const last = -at(c.line, 4);
    if (last === answer && rng.bool(0.5)) return null;
    const worst = Math.max(...gaps);
    const useLast = last > 0 && last !== answer;
    const show = (b: number) => (b < 0 ? `−${-b}` : String(b));
    return {
      text: `${rng.pick(FIRMS)} has a cash balance of ${c.open}. In weeks in which the money is not enough, the bank lends the rest. Simulate five weeks. What is the largest loan that the firm needs at the end of any week, in thousands of rupees?`,
      tables: c.tables,
      conventions: [SHARING, THOUSANDS, 'A loan is paid back as soon as there is money. Interest is left out.'],
      hints: ['Write down the balance after each week. Which one is the lowest?'],
      working: [{ title: 'Receipts', text: c.in_.join(', ') }, { title: 'Payments', text: c.out.join(', ') }, { title: 'Balances', text: c.line.map(show).join(', ') }, { title: 'Largest loan', text: `lowest balance ${show(low)}, so ${answer}` }],
      explanation: `The balances are ${c.line.map(show).join(', ')}. The lowest is ${show(low)}, so the bank must be ready to lend ${answer}.${last === answer ? '' : ' The balance at the end alone would not show this.'}`,
      answer,
      errors: [
        useLast
          ? err(last, 'Looked only at the end of week 5.', `The balance was lower before: ${show(low)}.`, true)
          : err(answer + c.open, 'Left out the opening balance.', `The firm begins with ${c.open} of its own.`, true),
        err(worst, 'Took the week with the largest gap between payments and receipts.', 'The loan depends on all weeks up to then, and on the opening balance.'),
        err(answer + c.open, 'Left out the opening balance.', `The firm begins with ${c.open} of its own.`),
        err(sum(c.line.filter((b) => b < 0).map((b) => -b)), 'Added up the loans of all weeks.', 'The balance already carries the earlier weeks with it.'),
        err(answer + 10, 'Read one figure a row too high or too low.', `The balances are ${c.line.map(show).join(', ')}.`),
        err(answer - 10, 'Read one figure a row too high or too low.', `The balances are ${c.line.map(show).join(', ')}.`),
      ],
    };
  },
  check: (q) => {
    let [b, low] = [grab(q, /balance of (\d+)/), 0];
    const [r, p] = [readChances(q, 0), readChances(q, 1)];
    const out = readNumbers(q, 2, 1);
    readNumbers(q, 2, 0).forEach((n, i) => { b += lookUp(r, n) - lookUp(p, at(out, i)); low = Math.min(low, b); });
    return -low;
  },
});

const supplyDemand = figureTemplate({
  id: 'T18.profit-with-supply-and-demand',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [c1, c2] = [drawChances(rng, 3), drawChances(rng, 3)];
    if (!c1 || !c2) return null;
    const values = drawValues(rng, 3, [20, 30, 40, 50], [10, 20]);
    const [n1, n2] = [drawNumbers(rng, 4), drawNumbers(rng, 4)];
    const [supply, demand] = [drawn(values, c1, n1), drawn(values, c2, n2)];
    const what = rng.pick(['tomatoes', 'mangoes', 'onions', 'grapes', 'spinach', 'prawns'] as const);
    const cost = rng.int(10, 40);
    const price = cost + rng.int(8, 30);
    const ill = rng.int(2, 8);
    const sold = supply.map((s, i) => Math.min(s, at(demand, i)));
    const [S, A, D] = [sum(supply), sum(sold), sum(demand)];
    const short = D - A;
    const left = S - A;
    const answer = A * price - S * cost - short * ill;
    if (short === 0 || left === 0 || answer < 100) return null;
    return {
      text: `A trader buys all the ${what} that the farmers bring in the morning, at ${rupees(cost)} a kg, and sells them at ${rupees(price)} a kg. What is left in the evening is lost. For each kg asked for but not supplied, the trader counts ${rupees(ill)} for loss of goodwill. Simulate four days. What is the total profit?`,
      tables: [table(['Quantity (kg)', 'Chance as supply', 'Chance as demand'], values.map((v, i) => [String(v), `${c1[i]}%`, `${c2[i]}%`])), numberTable('Day', [['Number for supply', n1], ['Number for demand', n2]])],
      conventions: [SHARING, 'Supply and demand do not depend on each other.'],
      hints: ['On each day, sales are the smaller of supply and demand.'],
      working: [
        { title: 'Supply', text: `${supply.join(' + ')} = ${S}` },
        { title: 'Demand', text: `${demand.join(' + ')} = ${D}` },
        { title: 'Sold', text: `${sold.join(' + ')} = ${A}; not supplied: ${D} − ${A} = ${short}` },
        { title: 'Profit', text: `${A} × ${rupees(price)} − ${S} × ${rupees(cost)} − ${short} × ${rupees(ill)} = ${rupees(answer)}` },
      ],
      explanation: `In four days ${A} kg are sold, ${S} kg are paid for, and ${short} kg are asked for in vain. The profit is ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + short * ill, 'Left out the loss of goodwill.', `${short} kg could not be supplied, at ${rupees(ill)} each.`, true),
        err(Math.min(S, D) * price - S * cost - Math.max(0, D - S) * ill, 'Compared the totals of the four days.', 'What is left on one day cannot be sold on another. Each day stands alone.'),
        err(A * (price - cost) - short * ill, 'Paid only for what was sold.', `All ${S} kg were bought.`),
        err(answer - left * ill, 'Counted goodwill for the goods left over as well.', 'Goodwill is lost only if somebody asks in vain.'),
        err(D * price - S * cost - short * ill, 'Sold as much as was asked for.', 'Sales cannot be higher than the supply of the day.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const read = (k: number) => ({ values: rows.map((r) => Number(r[0])), chances: rows.map((r) => Number(r[k]?.replace('%', ''))) });
    const [cost, price, ill] = amounts(q) as [number, number, number];
    const wanted = readNumbers(q, 1, 1).map((n) => lookUp(read(2), n));
    return sum(readNumbers(q, 1, 0).map((n, i) => {
      const [s, d] = [lookUp(read(1), n), at(wanted, i)];
      return s >= d ? d * price - s * cost : s * (price - cost) - (d - s) * ill;
    }));
  },
});

// ---------------------------------------------------------------- c7: a counter by the clock

const COUNTERS = [
  ['the ration shop', 'customers'], ['the blood test room', 'patients'], ['the ticket window', 'passengers'], ['the passport desk', 'applicants'], ['the bicycle stand', 'cyclists'], ['the token counter', 'guests'],
] as const;
const CLOCK = 'There is one server. Customers are served in the order in which they come.';

const totalWait = figureTemplate({
  id: 'T18.waiting-time-in-a-run',
  conceptId: 'c7',
  difficulty: 'medium',
  format: FIGURE,
  build(rng) {
    const [place, who] = rng.pick(COUNTERS);
    const gaps = Array.from({ length: 5 }, () => rng.int(1, 7));
    const services = Array.from({ length: 5 }, () => rng.int(2, 8));
    const run = counterRun(gaps, services);
    const waits = run.map((v) => v.wait);
    const answer = sum(waits) / 5;
    // The slip: each wait is compared only with the service just before, and the waits before that are forgotten.
    const flat = sum(gaps.map((g, i) => (i === 0 ? 0 : Math.max(0, at(services, i - 1) - g)))) / 5;
    if (answer < 1.2) return null;
    return {
      text: `At ${place}, five ${who} have been simulated. The table gives the minutes since the arrival before, and the minutes of the service. For the first one, the minutes are counted from the opening. How many minutes do the five wait on average?`,
      tables: [table(['Arrival', '1', '2', '3', '4', '5'], [['Minutes since the one before', ...gaps.map(String)], ['Minutes of service', ...services.map(String)]])],
      conventions: [CLOCK, 'The average is taken over all five, also over those who do not wait.'],
      hints: ['Write down for each one: arrives, starts, ends. The start is the later of two times.'],
      working: [
        { title: 'Arrival', text: run.map((v) => v.arrive).join(', ') },
        { title: 'Start', text: run.map((v) => v.start).join(', ') },
        { title: 'End', text: run.map((v) => v.end).join(', ') },
        { title: 'Average wait', text: `(${waits.join(' + ')}) ÷ 5 = ${plain(answer)} minutes` },
      ],
      explanation: `A service starts when the ${who === 'patients' ? 'patient' : 'person'} has come and the one before has gone. The waits are ${waits.join(', ')}, on average ${plain(answer)} minutes.`,
      answer,
      errors: [
        err(flat, 'Compared each arrival only with the service just before it.', 'If the one before has also waited, this wait is passed on. Work with the clock.', true),
        err(sum(waits) / Math.max(1, waits.filter((w) => w > 0).length), 'Divided by the number of those who had to wait.', 'The average is taken over all five.'),
        err(sum(run.map((v) => v.end - v.arrive)) / 5, 'Included the time of the service.', 'The wait ends when the service starts.'),
        err(sum(run.map((v) => v.idle)) / 5, 'Took the idle time of the server.', 'The question asks for the time that people wait.'),
        err(sum(waits) / 4, 'Divided by four.', 'The first one counts too, with a wait of nil.'),
        err(sum(services) / 5, 'Took the average service.', 'The wait depends on arrivals and services together.'),
      ],
    };
  },
  check: (q) => {
    const [gaps, services] = [readRow(q.prompt.tables?.[0]?.rows[0]), readRow(q.prompt.tables?.[0]?.rows[1])];
    let [wait, total] = [0, 0];
    gaps.forEach((g, i) => { wait = i === 0 ? 0 : Math.max(0, wait + at(services, i - 1) - g); total += wait; });
    return total / 5;
  },
});

const averageQueue = figureTemplate({
  id: 'T18.average-queue-in-a-run',
  conceptId: 'c7',
  difficulty: 'complex',
  format: SMALL,
  build(rng) {
    const [place, who] = rng.pick(COUNTERS);
    const gaps = Array.from({ length: 5 }, () => rng.int(1, 7));
    const services = Array.from({ length: 5 }, () => rng.int(2, 8));
    const run = counterRun(gaps, services);
    const wait = sum(run.map((v) => v.wait));
    const end = at(run, 4).end;
    const answer = wait / end;
    if (wait < 5) return null;
    return {
      text: `At ${place}, five ${who} have been simulated. The table gives the minutes since the arrival before, and the minutes of the service. For the first one, the minutes are counted from the opening. How many ${who} are waiting on average, from the opening to the end of the fifth service?`,
      tables: [table(['Arrival', '1', '2', '3', '4', '5'], [['Minutes since the one before', ...gaps.map(String)], ['Minutes of service', ...services.map(String)]])],
      conventions: [CLOCK, 'Whoever is being served is no longer waiting.'],
      hints: ['Add up all minutes of waiting. Over how many minutes of the clock are they spread?'],
      working: [
        { title: 'Start', text: run.map((v) => v.start).join(', ') },
        { title: 'Waits', text: `${run.map((v) => v.wait).join(' + ')} = ${wait} minutes` },
        { title: 'Length of the run', text: `the fifth service ends after ${end} minutes` },
        { title: 'Average number waiting', text: `${wait} ÷ ${end} = ${plain(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `All minutes of waiting, divided by the length of the run: ${wait} ÷ ${end}. The average wait of one person is another figure: ${wait} ÷ 5 minutes.`,
      answer,
      errors: [
        err(wait / 5, 'Gave the average wait in minutes.', 'The question asks how many are waiting, so the minutes of waiting are divided by the length of the run.', true),
        err((wait + sum(services)) / end, 'Included those who are being served.', 'This is the average number at the place. The question asks for those who wait.'),
        err(wait / sum(services), 'Divided by the minutes of service.', `The run also has minutes in which nobody is served. It lasts ${end} minutes.`),
        err(wait / at(run, 4).arrive, 'Let the run end with the last arrival.', 'The run goes on to the end of the fifth service.'),
        err(sum(services) / end, 'Gave the share of the time in which the server is busy.', 'The question asks for the number of those who wait.'),
        err(sum(run.map((v) => v.idle)) / end, 'Gave the share of the time in which the server is idle.', 'The question asks for the number of those who wait.'),
      ],
    };
  },
  check: (q) => {
    const [gaps, services] = [readRow(q.prompt.tables?.[0]?.rows[0]), readRow(q.prompt.tables?.[0]?.rows[1])];
    let [come, end, wait] = [0, 0, 0];
    gaps.forEach((g, i) => { come += g; const start = Math.max(come, end); wait += start - come; end = start + at(services, i); });
    return wait / end;
  },
});

const serverIdle = figureTemplate({
  id: 'T18.idle-server-in-a-run',
  conceptId: 'c7',
  difficulty: 'complex',
  format: FIGURE,
  build(rng) {
    const [place, who] = rng.pick(COUNTERS);
    const [c1, c2] = [drawChances(rng, 3), drawChances(rng, 3)];
    if (!c1 || !c2) return null;
    const [g, s] = [rng.pick([[2, 5, 8], [3, 6, 9], [4, 6, 8], [2, 4, 9]] as const), rng.pick([[2, 4, 7], [3, 5, 8], [3, 4, 6], [2, 6, 7]] as const)];
    const [n1, n2] = [drawNumbers(rng, 5), drawNumbers(rng, 5)];
    const [gaps, services] = [drawn(g, c1, n1), drawn(s, c2, n2)];
    const run = counterRun(gaps, services);
    const idles = run.map((v) => v.idle);
    const answer = sum(idles);
    const end = at(run, 4).end;
    const arrivals = at(run, 4).arrive;
    const flat = sum(gaps.map((x, i) => (i === 0 ? x : Math.max(0, x - at(services, i - 1)))));
    const waits = sum(run.map((v) => v.wait));
    if (answer < 4 || (waits === 0)) return null;
    const useFlat = Math.abs(flat - answer) > 0;
    return {
      text: `At ${place}, the time between two arrivals and the time of a service vary by chance. Simulate the first five ${who}. For how many minutes is the server idle from the opening to the end of the fifth service?`,
      tables: [
        table(['Between arrivals (minutes)', 'Chance', 'Service (minutes)', 'Chance'], g.map((x, i) => [String(x), `${c1[i]}%`, String(s[i]), `${c2[i]}%`])),
        numberTable('Arrival', [['Number for the arrival', n1], ['Number for the service', n2]]),
      ],
      conventions: [SHARING, CLOCK, 'The first arrival is counted from the opening.'],
      hints: ['First turn all ten numbers into minutes. Then work by the clock: arrives, starts, ends.'],
      working: [
        { title: 'Minutes between arrivals', text: gaps.join(', ') },
        { title: 'Minutes of service', text: `${services.join(', ')}; together ${sum(services)}` },
        { title: 'Clock', text: run.map((v) => `arrives ${v.arrive}, starts ${v.start}, ends ${v.end}`).join('; ') },
        { title: 'Idle', text: `${idles.join(' + ')} = ${answer}; check: ${end} − ${sum(services)} = ${answer}` },
      ],
      explanation: `The fifth service ends after ${end} minutes. The server works for ${sum(services)} of them and is idle for ${answer}, the wait for the first arrival included.`,
      answer,
      errors: [
        useFlat
          ? err(flat, 'Compared each arrival only with the service just before it.', 'If earlier services ran late, the server is still busy then. Work with the clock.', true)
          : err(answer - at(gaps, 0), 'Left out the time before the first arrival.', 'The server is there from the opening.', true),
        err(answer - at(gaps, 0), 'Left out the time before the first arrival.', 'The server is there from the opening.'),
        err(waits, 'Took the time for which people wait.', 'The question asks for the time in which the server has nothing to do.'),
        err(Math.abs(arrivals - sum(services)), 'Set the arrival of the last one against all services.', `The fifth service ends after ${end} minutes, not when the fifth ${who === 'patients' ? 'patient' : 'person'} comes.`),
        err(sum(services), 'Gave the time for which the server works.', `The rest of the ${end} minutes is idle time.`),
        err(answer + at(services, 4), 'Counted the last service as idle time.', 'The server works until the end of the fifth service.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const read = (k: number) => ({ values: rows.map((r) => Number(r[k])), chances: rows.map((r) => Number(r[k + 1]?.replace('%', ''))) });
    const services = readNumbers(q, 1, 1).map((n) => lookUp(read(2), n));
    let [come, end] = [0, 0];
    readNumbers(q, 1, 0).forEach((n, i) => { come += lookUp(read(0), n); end = Math.max(come, end) + at(services, i); });
    return end - sum(services);
  },
});

export const figureTemplates: Template[] = [
  rangeOfValue, valueOfNumber, rangeFromPast, expected, simulatedAverage, unmet, freshProfit, bestOrder, closingStock, policyCost, positionRule, cashEnd, averageBalance, credit, supplyDemand, totalWait, averageQueue, serverIdle,
].map((t) => twoMarks(t as Template));
