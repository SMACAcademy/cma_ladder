/**
 * C34 figure templates: prices from cost, from a return on capital and from demand, special orders with their
 * side effects, rival offers, export prices, and the lowest price in a slump. Each `check` works the figure
 * again from the printed question.
 */
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, pickProduct, readNumber, rupees, sum, val } from './costing.shared';
import { signedErrors, twoMarks } from './C22.shared';
import type { McqQuestion } from '@/content/types';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const RESULT = (n: number) => `${n > 0 ? 'Profit' : 'Loss'} of ${rupees(Math.abs(n))}`;
const CHANGE = (n: number) => `${n > 0 ? 'Rises' : 'Falls'} by ${rupees(Math.abs(n))}`;
const CHANGE_FLIP = { mistake: 'Read a fall as a rise, or a rise as a fall.', why: 'Set everything the order brings against everything it costs or drives away.' };

// ---------------------------------------------------------------- c2 and c3: prices built from cost

const marginOnPrice = figureTemplate({
  id: 'C34.price-for-a-margin-on-sales',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p, m] = [pickFirm(rng), pickProduct(rng), rng.pick([10, 15, 20, 25, 40])];
    const answer = 20 * rng.int(10, 40);
    const cost = (answer * (100 - m)) / 100;
    const fixed = rng.int(Math.ceil(cost * 0.2), Math.floor(cost * 0.45));
    const variable = cost - fixed;
    return {
      text: `${f} makes ${p.many}. The variable cost is ${rupees(variable)} each, and each is charged with ${rupees(fixed)} of fixed cost. What price will give a profit of ${m}% of the **selling price**?`,
      hints: ['Let the price be 100. What is the cost then?'],
      working: [
        { title: 'Full cost', text: `${rupees(variable)} + ${rupees(fixed)} = ${rupees(cost)}` },
        { title: 'Cost as a part of price', text: `100% − ${m}% = ${100 - m}%` },
        { title: 'Price', text: `${rupees(cost)} ÷ ${100 - m}% = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the profit is ${rupees(answer - cost)}, which is ${m}% of the price and a larger percentage of the cost.`,
      answer,
      errors: [
        err((cost * (100 + m)) / 100, 'Added the percentage to the cost.', 'The profit is stated as a part of the price, not of the cost.', true),
        err((variable * 100) / (100 - m), 'Left out the fixed cost.', 'A profit is what remains after all cost.'),
        err((variable * 100) / (100 - m) + fixed, 'Took the margin on the variable cost and then added the fixed cost.', 'The whole cost is one part of the price, and the profit is the other.'),
        err(((cost * (100 + m)) / 100) * (1 + m / 100), 'Added the percentage twice.', 'Divide the cost by its share of the price.'),
        err((cost * (100 + 2 * m)) / 100, 'Added twice the percentage to the cost.', 'Divide the cost by its share of the price.'),
      ],
    };
  },
  check: (q) => sum(amounts(q)) / (1 - (percents(q)[0] ?? NaN) / 100),
});

const returnPrice = figureTemplate({
  id: 'C34.price-for-a-return-on-capital',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, units, r] = [pickFirm(rng), rng.step(4000, 15_000, 500), rng.pick([12, 15, 18, 20, 25])];
    const capital = rng.step(1_000_000, 6_000_000, 100_000);
    const variable = rng.int(70, 260);
    const fixedEach = rng.int(30, 110);
    const [fixed, profit] = [units * fixedEach, (capital * r) / 100];
    const each = profit / units;
    const answer = variable + fixedEach + each;
    if (!whole(each) || each < 8 || each > 0.35 * (variable + fixedEach)) return null;
    return {
      text: `${f} has a capital of ${rupees(capital)} in a product and wants a yearly return of ${r}% on it. It expects to sell ${count(units)} units a year. The variable cost is ${rupees(variable)} a unit and fixed cost is ${rupees(fixed)} a year. What price should it charge?`,
      hints: ['What profit does the capital call for in a year? How much is that on each unit?'],
      working: [
        { title: 'Profit wanted', text: `${r}% of ${rupees(capital)} = ${rupees(profit)}, or ${rupees(each)} a unit` },
        { title: 'Full cost', text: `${rupees(variable)} + ${rupees(fixed)} ÷ ${count(units)} = ${rupees(variable + fixedEach)}` },
        { title: 'Price', text: `${rupees(variable + fixedEach)} + ${rupees(each)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the firm earns ${rupees(profit)} a year if it does sell ${count(units)} units. With fewer units the return falls short.`,
      answer,
      errors: [
        err(((variable + fixedEach) * (100 + r)) / 100, 'Took the return as a percentage of cost.', 'The percentage is on capital. Find the profit in rupees first.', true),
        err(((variable + fixedEach) * 100) / (100 - r), 'Took the return as a percentage of the price.', 'The percentage is on capital. Find the profit in rupees first.'),
        err(variable + each, 'Left out the fixed cost.', 'The return is wanted after all cost.'),
        err(variable + fixedEach, 'Stopped at the full cost.', 'Add the profit that the capital calls for.'),
      ],
    };
  },
  check(q) {
    const [capital = NaN, variable = NaN, fixed = NaN] = amounts(q);
    const units = grab(q, /sell ([\d,]+) units/);
    return (units * variable + fixed + (capital * (percents(q)[0] ?? NaN)) / 100) / units;
  },
});

const afterCostsRise = figureTemplate({
  id: 'C34.price-after-costs-rise',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, units] = [pickFirm(rng), rng.step(4000, 12_000, 1000)];
    const [m, w, o] = [20 * rng.int(3, 12), 20 * rng.int(2, 8), 20 * rng.int(2, 6)];
    const [up1, up2] = [rng.pick([5, 10, 15, 20]), rng.pick([10, 15, 20, 25])];
    const k = rng.pick([10, 20, 25]);
    // The rent brings the new cost to a figure whose percentage is a whole number of rupees.
    const [bare, lot] = [(m * (100 + up1)) / 100 + (w * (100 + up2)) / 100 + o, k === 10 ? 10 : k === 20 ? 5 : 4];
    const rent = units * (2 + ((lot - ((bare + 2) % lot)) % lot));
    const cost = m + w + o;
    const next = (m * (100 + up1)) / 100 + (w * (100 + up2)) / 100 + o + rent / units;
    const [price, answer] = [(cost * (100 + k)) / 100, (next * (100 + k)) / 100];
    if (!whole(next, price, answer) || up1 === up2) return null;
    return {
      text: `${f} sells ${count(units)} units a year at ${rupees(price)} each. A unit costs ${rupees(m)} in materials, ${rupees(w)} in wages and ${rupees(o)} in overhead. Next year materials will cost ${up1}% more and wages ${up2}% more, and rent will rise by ${rupees(rent)} a year. What price will keep the same percentage of profit **on cost**, on the same sales?`,
      conventions: ['No other cost changes.'],
      hints: ['What percentage of cost is the profit now?', 'Work out the new cost of a unit, with its share of the extra rent.'],
      working: [
        { title: 'Profit on cost now', text: `(${rupees(price)} − ${rupees(cost)}) ÷ ${rupees(cost)} = ${k}%` },
        { title: 'New cost', text: `${rupees((m * (100 + up1)) / 100)} + ${rupees((w * (100 + up2)) / 100)} + ${rupees(o)} + rent ${rupees(rent / units)} = ${rupees(next)}` },
        { title: 'New price', text: `${rupees(next)} + ${k}% = ${rupees(answer)}` },
      ],
      explanation: `The cost of a unit rises from ${rupees(cost)} to ${rupees(next)}, and the price has to rise by the same percentage.`,
      answer,
      errors: [
        err(price + next - cost, 'Added the rise in cost to the old price.', 'That keeps the profit in rupees. Its percentage of cost would fall.', true),
        err(((next - rent / units) * (100 + k)) / 100, 'Left out the extra rent.', 'It raises the cost of each unit too.'),
        err((next * 100) / (100 - k), 'Took the percentage on the price.', 'The profit is measured on cost.'),
        err((price * (100 + up1)) / 100, 'Raised the price by the rise in materials.', 'Only a part of the cost went up by that percentage.'),
        err((price * (100 + up1 + up2)) / 100, 'Added the two percentages and put them on the price.', 'Each percentage belongs to its own part of the cost.'),
      ],
    };
  },
  check(q) {
    const units = grab(q, /sells ([\d,]+) units/);
    const [price = NaN, m = NaN, w = NaN, o = NaN, rent = NaN] = amounts(q);
    const [a = NaN, b = NaN] = percents(q);
    return (price * (m + w + o + (m * a) / 100 + (w * b) / 100 + rent / units)) / (m + w + o);
  },
});

const machineBasis = figureTemplate({
  id: 'C34.price-on-a-machine-hour-basis',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [a, b] = [rng.int(6, 20), rng.int(4, 16)];
    const t = rng.int(Math.ceil(30 / a), Math.floor(120 / a));
    // Overhead is a × b × t thousand, so both rates are whole rupees.
    const [lab, mach, machineRate, labourRate] = [1000 * a, 1000 * b, a * t, b * t];
    const overhead = mach * machineRate;
    const [h, k] = [rng.int(4, 20), rng.int(4, 20)];
    const wage = 10 * rng.int(6, 12);
    const margin = rng.pick([10, 20, 25]);
    const cost = 20 * Math.round((h * wage + k * machineRate + 100 * rng.int(8, 40)) / 20);
    const material = cost - h * wage - k * machineRate;
    const answer = (cost * (100 + margin)) / 100;
    if (!whole(answer) || a === b || h * labourRate === k * machineRate || h === k) return null;
    return {
      text: `${f} quotes for a job that needs materials of ${rupees(material)}, ${h} labour hours at ${rupees(wage)} and ${k} machine hours. The table shows its budget for the year. It absorbs overhead on **machine hours** and adds ${margin}% to total cost. What price does it quote?`,
      tables: [table(['Budget for the year', 'Figure'], [['Overhead', rupees(overhead)], ['Labour hours', count(lab)], ['Machine hours', count(mach)]])],
      hints: ['Find the overhead rate for the basis that is in use.'],
      working: [
        { title: 'Rate', text: `${rupees(overhead)} ÷ ${count(mach)} = ${rupees(machineRate)} a machine hour` },
        { title: 'Cost', text: `${rupees(material)} + ${rupees(h * wage)} + ${k} × ${rupees(machineRate)} = ${rupees(cost)}` },
        { title: 'Price', text: `${rupees(cost)} + ${margin}% = ${rupees(answer)}` },
      ],
      explanation: `The same job would be quoted at ${rupees(((material + h * wage + h * labourRate) * (100 + margin)) / 100)} on labour hours. A cost-plus price is only as sound as the way overhead is shared.`,
      answer,
      errors: [
        err(((material + h * wage + h * labourRate) * (100 + margin)) / 100, 'Absorbed the overhead on labour hours.', 'The firm uses machine hours.', true),
        err(((material + h * wage) * (100 + margin)) / 100 + k * machineRate, 'Added the profit before the overhead.', 'The percentage is on total cost, with overhead in it.'),
        err(((material + h * wage + h * machineRate) * (100 + margin)) / 100, 'Charged the machine-hour rate on the labour hours of the job.', 'Multiply the rate by machine hours.'),
        err(cost, 'Stopped at the cost.', 'Add the profit.'),
        err(((material + h * wage) * (100 + margin)) / 100, 'Left out the overhead.', 'It is a part of total cost.'),
      ],
    };
  },
  check(q) {
    const [material = NaN, wage = NaN] = amounts(q);
    const [h, k] = [grab(q, /(\d+) labour hours/), grab(q, /(\d+) machine hours\./)];
    return (material + h * wage + (k * val(q, 'Overhead')) / val(q, 'Machine hours')) * (1 + (percents(q)[0] ?? NaN) / 100);
  },
});

const workingCapital = figureTemplate({
  id: 'C34.price-when-capital-moves-with-sales',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, units] = [pickFirm(rng), 1000 * rng.int(4, 12)];
    const [r, w] = rng.pick([[20, 25], [20, 50], [25, 20], [25, 40], [10, 50], [40, 25], [25, 80]] as const);
    const part = (r * w) / 100;
    const answer = 20 * rng.int(8, 30);
    const sales = units * answer;
    // Capital in plant is a round sum for each unit, so the cost of a unit is a whole number of rupees.
    const plant = units * 20 * rng.int(3, 15);
    const cost = (sales * (100 - part)) / 100 - (plant * r) / 100;
    if (!whole(cost / units, (sales * w) / 100) || cost / units < 0.5 * answer) return null;
    const need = cost + (plant * r) / 100;
    return {
      text: `${f} plans to make and sell ${count(units)} units a year at a total cost of ${rupees(cost)}. It needs ${rupees(plant)} of capital in plant, and working capital equal to ${w}% of the year’s sales. What price a unit will give a return of ${r}% on **all** the capital?`,
      hints: ['Let sales be S. Write the profit wanted in terms of S.', 'Sales = cost + profit.'],
      working: [
        { title: 'Profit wanted', text: `${r}% of (${rupees(plant)} + ${w}% of S) = ${rupees((plant * r) / 100)} + ${part}% of S` },
        { title: 'Sales', text: `S = ${rupees(cost)} + ${rupees((plant * r) / 100)} + ${part}% of S, so ${100 - part}% of S = ${rupees(need)} and S = ${rupees(sales)}` },
        { title: 'Price', text: `${rupees(sales)} ÷ ${count(units)} = ${rupees(answer)}` },
      ],
      explanation: `Capital is ${rupees(plant)} + ${rupees((sales * w) / 100)} and profit is ${rupees(sales - cost)}, which is ${r}% of it.`,
      answer,
      errors: [
        err(need / units, 'Left out the return on working capital.', 'The return is wanted on all the capital.', true),
        err((cost * (100 + r)) / (100 * units), 'Added the return to cost.', 'The percentage is on capital, not on cost.'),
        err((cost + ((plant + (cost * w) / 100) * r) / 100) / units, 'Took working capital as a percentage of cost.', 'It is a percentage of sales, and sales depend on the price.'),
        err(cost / units, 'Found the cost of a unit.', 'Add the profit that the capital calls for.'),
        err((cost * 100) / ((100 - r) * units), 'Took the return as a percentage of sales.', 'The percentage is on capital.'),
      ],
    };
  },
  check(q) {
    const [cost = NaN, plant = NaN] = amounts(q);
    const [w = NaN, r = NaN] = percents(q);
    // Go round: a price gives a capital, the capital a profit, and the profit a new price, until it settles.
    let sales = cost;
    for (let i = 0; i < 200; i++) sales = cost + ((plant + (sales * w) / 100) * r) / 100;
    return sales / grab(q, /sell ([\d,]+) units/);
  },
});

// ---------------------------------------------------------------- c4: price and demand

const sameProfitPrice = figureTemplate({
  id: 'C34.lower-price-for-the-same-profit',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const [few, many] = rng.pick([[4000, 6000], [5000, 8000], [3000, 5000], [6000, 10_000], [4000, 7000], [5000, 10_000]] as const);
    const variable = rng.int(80, 300);
    const high = rng.int(60, 200);
    const later = Math.round((few * high * (1.05 + 0.15 * rng.next())) / many);
    const advert = many * later - few * high;
    if (advert < 20_000 || later >= high - 8) return null;
    const answer = variable + later;
    return {
      text: `${f} is about to launch new ${p.many} with a variable cost of ${rupees(variable)} each. At a price of ${rupees(variable + high)} it would sell ${count(few)} a year. At a lower price, and with ${rupees(advert)} a year of extra advertising, it could sell ${count(many)}. At what lower price would the two plans earn the same profit?`,
      hints: ['What does the first plan contribute?', 'What must the second plan contribute, given its extra cost?'],
      working: [
        { title: 'First plan', text: `${count(few)} × ${rupees(high)} = ${rupees(few * high)}` },
        { title: 'Second plan must contribute', text: `${rupees(few * high)} + ${rupees(advert)} = ${rupees(many * later)}, or ${rupees(later)} each` },
        { title: 'Price', text: `${rupees(variable)} + ${rupees(later)} = ${rupees(answer)}` },
      ],
      explanation: `Above ${rupees(answer)} the low price wins; below it the high price does.`,
      answer,
      errors: [
        err(variable + (few * high) / many, 'Left out the extra advertising.', 'The second plan has to pay for it.', true),
        err((few * (variable + high) + advert) / many, 'Made the two plans agree in sales and not in profit.', 'The extra units have a variable cost too.'),
        err((few * (variable + high)) / many, 'Kept the same total sales.', 'The larger number of units also costs more to make.'),
        err(variable + high - advert / many, 'Took only the advertising off the price.', 'Compare the total contribution of the two plans.'),
        err(variable + (few * high - advert) / many, 'Took the advertising off the contribution needed.', 'It is an extra cost of the second plan, so more is needed.'),
      ],
    };
  },
  check(q) {
    const [variable = NaN, price = NaN, advert = NaN] = amounts(q);
    const [few, many] = [grab(q, /would sell ([\d,]+)/), grab(q, /could sell ([\d,]+)/)];
    return (few * price - few * variable + advert + many * variable) / many;
  },
});

const bestPrice = computedTextTemplate({
  id: 'C34.best-price-from-demand',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const step = rng.pick([10, 20]);
    const low = rng.step(200, 500, 10);
    const variable = low - rng.step(60, 140, 5);
    const prices = [0, 1, 2, 3].map((i) => low + i * step);
    const drop = rng.step(300, 900, 100);
    const first = rng.step(5000, 12_000, 500);
    const units = prices.map((_, i) => first - i * drop - 50 * i * (i - 1) * rng.int(0, 2));
    const got = prices.map((x, i) => (x - variable) * (units[i] as number));
    const best = got.indexOf(Math.max(...got));
    const sorted = [...got].sort((a, b) => b - a) as [number, number, ...number[]];
    if (units.some((u, i) => u < 1000 || (i > 0 && u >= (units[i - 1] as number))) || sorted[0] - sorted[1] < 0.004 * sorted[0]) return null;
    const sales = prices.map((x, i) => x * (units[i] as number));
    const topSales = sales.indexOf(Math.max(...sales));
    const others = [0, 1, 2, 3].filter((i) => i !== best);
    const main = topSales !== best ? topSales : (others.find((i) => i === 3) ?? 0);
    const say = (i: number) => rupees(prices[i] as number);
    const why = (i: number) => (i === topSales ? 'Chose the price with the highest sales value.' : i === 3 ? 'Chose the price with the highest contribution on each one.' : i === 0 ? 'Chose the price that sells the most.' : 'Did not work out the total contribution at each price.');
    return {
      text: `${f} has asked shops how many ${p.many} it could sell in a year at four prices. The variable cost is ${rupees(variable)} each, and fixed cost is the same at all four. Which price earns the most?`,
      tables: [table(['Price', 'Expected sales'], prices.map((x, i) => [rupees(x), count(units[i] as number)]))],
      hints: ['Find the total contribution at each price.'],
      working: prices.map((x, i) => ({ title: rupees(x), text: `${count(units[i] as number)} × ${rupees(x - variable)} = ${rupees(got[i] as number)}` })),
      explanation: `${say(best)}, with a contribution of ${rupees(got[best] as number)}. A higher price earns more on each one but sells fewer, and the best price balances the two.`,
      correct: say(best),
      errors: others.map((i) => err(say(i), why(i), `Total contribution there is ${rupees(got[i] as number)}, against ${rupees(got[best] as number)} at the best price.`, i === main ? true : undefined)),
    };
  },
  check(q) {
    const v = amounts(q)[0] ?? NaN;
    const rows = rowsOf(q).map((r) => ({ p: r[0] ?? '', c: readNumber(r[0]) * readNumber(r[1]) - v * readNumber(r[1]) }));
    return rows.reduce((a, b) => (b.c > a.c ? b : a)).p;
  },
});

const salesCeiling = figureTemplate({
  id: 'C34.higher-price-under-a-sales-ceiling',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [p1, p2] = rng.pick([[200, 250], [240, 300], [160, 200], [300, 400], [250, 400], [150, 200], [320, 400], [180, 240]] as const);
    const cap = rng.int(3, 12) * 100_000 * rng.pick([2, 4]);
    const variable = Math.round(p1 * (0.45 + 0.3 * rng.next()));
    const [u1, u2] = [cap / p1, cap / p2];
    const answer = variable * (u1 - u2);
    if (!whole(u1, u2)) return null;
    return {
      text: `Under its licence ${f} may export goods worth no more than ${rupees(cap)} a year, and it always sells up to that limit. The variable cost is ${rupees(variable)} a unit and fixed cost does not change. It raises its price from ${rupees(p1)} to ${rupees(p2)} and still sells up to the limit. By how much does its yearly profit rise?`,
      hints: ['What happens to the number of units?', 'Sales value is the same. What is saved?'],
      working: [
        { title: 'Units at each price', text: `${rupees(cap)} ÷ ${rupees(p1)} = ${count(u1)}; ${rupees(cap)} ÷ ${rupees(p2)} = ${count(u2)}` },
        { title: 'Cost saved', text: `(${count(u1)} − ${count(u2)}) × ${rupees(variable)} = ${rupees(answer)}` },
      ],
      explanation: `Sales stay at ${rupees(cap)}, but ${count(u1 - u2)} fewer units have to be paid for. Under a limit on value, the higher price wins as long as the goods still sell.`,
      answer,
      errors: [
        err(u1 * (p2 - p1), 'Kept the number of units and raised the price.', 'The limit is on value, so fewer units can be sold at the higher price.', true),
        err(u2 * (p2 - p1), 'Took the higher price as a gain on the units still sold.', 'Sales value has not changed. The gain is the cost of the units no longer needed.'),
        err((u1 - u2) * (p1 - variable), 'Took the contribution on the units given up.', 'Compare the total cost at the two prices, as sales value is the same.'),
        err(u2 * variable, 'Took the cost of the units still sold.', 'The saving is on the units no longer sold.'),
        err((u1 - u2) * (p2 - variable), 'Took the new contribution on the units given up.', 'Compare the total cost at the two prices, as sales value is the same.'),
      ],
    };
  },
  check(q) {
    const [cap = NaN, v = NaN, p1 = NaN, p2 = NaN] = amounts(q);
    return (cap * (p2 - v)) / p2 - (cap * (p1 - v)) / p1;
  },
});

// ---------------------------------------------------------------- c5: special orders

const resultWithOrder = computedTextTemplate({
  id: 'C34.result-with-the-order',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const [f, now] = [pickFirm(rng), rng.step(4000, 10_000, 500)];
    const [variable, each] = [rng.int(80, 240), rng.int(40, 90)];
    const order = rng.step(1000, Math.floor(now / 2000) * 1000, 500);
    const small = rng.int(8, each - 12);
    const pack = rng.int(3, 12);
    const loss = 1000 * rng.int(8, 70);
    const fixed = now * each + loss;
    const answer = order * small - loss;
    if (answer === 0 || Math.abs(answer) < 2000) return null;
    const errors = signedErrors(rng, answer, [
      err(order * (small + pack) - loss, 'Left out the special packing.', 'It is a variable cost of the order.', true),
      err(order * small, 'Took the contribution of the order as the result.', 'The order first has to make up the loss from the usual sales.'),
      err(order * each - loss, 'Took the order at the usual price.', 'The order has a price of its own.'),
      err(-loss, 'Left out the order.', 'Its contribution changes the result.'),
      err(order * small + loss, 'Added the present loss as if it were a profit.', 'The usual sales leave some fixed cost uncovered.'),
    ], RESULT, { mistake: 'Read a loss as a profit, or a profit as a loss.', why: 'There is a profit only if all contribution is more than fixed cost.' });
    if (errors === null) return null;
    return {
      text: `${f} sells ${count(now)} units a year at ${rupees(variable + each)}. The variable cost is ${rupees(variable)} a unit and fixed cost is ${rupees(fixed)} a year. It has spare capacity. A chain of shops offers ${rupees(variable + small + pack)} a unit for ${count(order)} more units, which need special packing at ${rupees(pack)} each. What will the result of the year be if the order is taken?`,
      conventions: ['The usual sales and the fixed cost do not change.'],
      hints: ['What do the usual sales leave after fixed cost?', 'What does the order add?'],
      working: [
        { title: 'Usual sales', text: `${count(now)} × ${rupees(each)} − ${rupees(fixed)} = a loss of ${rupees(loss)}` },
        { title: 'The order', text: `${count(order)} × (${rupees(variable + small + pack)} − ${rupees(variable)} − ${rupees(pack)}) = ${rupees(order * small)}` },
        { title: 'Result', text: `${rupees(order * small)} against a loss of ${rupees(loss)}: ${RESULT(answer).toLowerCase()}` },
      ],
      explanation: `The year ends in a ${RESULT(answer).toLowerCase()}. ${answer > 0 ? 'The order turns a loss into a profit.' : 'The order does not end the loss, but it makes it smaller.'}`,
      correct: RESULT(answer),
      errors,
    };
  },
  check(q) {
    const [price = NaN, v = NaN, fixed = NaN, offer = NaN, pack = NaN] = amounts(q);
    const [now, order] = [grab(q, /sells ([\d,]+) units/), grab(q, /for ([\d,]+) more units/)];
    return RESULT(now * price + order * offer - (now + order) * v - order * pack - fixed);
  },
});

const orderForProfit = figureTemplate({
  id: 'C34.order-price-for-an-overall-profit',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, now, order] = [pickFirm(rng), rng.step(5000, 12_000, 500), rng.step(1000, 4000, 500)];
    const [variable, each] = [rng.int(90, 260), rng.int(40, 90)];
    const extra = rng.int(10, each - 6);
    const saved = rng.int(3, 9);
    const base = 1000 * Math.round((now * each * (0.15 + 0.2 * rng.next())) / 1000);
    const fixed = now * each - base;
    const target = base + order * extra;
    const answer = variable - saved + extra;
    if (extra === saved) return null;
    return {
      text: `${f} sells ${count(now)} units a year at ${rupees(variable + each)}. The variable cost is ${rupees(variable)} a unit, with ${rupees(saved)} of sales commission in it, and fixed cost is ${rupees(fixed)} a year. An order for ${count(order)} units, on which no commission is due, can be met from spare capacity. What price for the order will bring the profit of the whole firm to ${rupees(target)}?`,
      hints: ['What profit does the firm make without the order?', 'How much must each unit of the order add?'],
      working: [
        { title: 'Profit now', text: `${count(now)} × ${rupees(each)} − ${rupees(fixed)} = ${rupees(base)}` },
        { title: 'The order must add', text: `${rupees(target)} − ${rupees(base)} = ${rupees(order * extra)}, or ${rupees(extra)} a unit` },
        { title: 'Price', text: `(${rupees(variable)} − ${rupees(saved)}) + ${rupees(extra)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} each unit of the order adds ${rupees(extra)} over its own variable cost of ${rupees(variable - saved)}.`,
      answer,
      errors: [
        err(variable + extra, 'Left the commission in the cost of the order.', 'No commission is due on it.', true),
        err(variable - saved + target / order, 'Made the order earn the whole profit wanted.', 'The usual sales already bring part of it.'),
        err(variable - saved + (fixed + target) / (now + order), 'Spread fixed cost and profit over all units.', 'The usual units sell at their own price. Only the balance is needed from the order.'),
        err(variable - saved, 'Stopped at the variable cost of the order.', 'That price would leave the profit where it is.'),
        err(variable - 2 * saved + extra, 'Took off the commission twice.', 'It is in the variable cost once.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, v = NaN, saved = NaN, fixed = NaN, target = NaN] = amounts(q);
    const [now, order] = [grab(q, /sells ([\d,]+) units/), grab(q, /order for ([\d,]+) units/)];
    return (target + fixed + (now + order) * v - order * saved - now * price) / order;
  },
});

const lowestBid = figureTemplate({
  id: 'C34.lowest-bid-for-a-one-off-job',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const wages = 1_000_000 * rng.int(1, 4);
    const [pv, pf] = [rng.pick([10, 15, 20, 25, 30]), rng.pick([50, 60, 80, 100])];
    const [material, pay] = [1000 * rng.int(20, 80), 1000 * rng.int(10, 50)];
    const [tool, scrap] = [1000 * rng.int(8, 25), 1000 * rng.int(1, 6)];
    const margin = rng.pick([10, 15, 20]);
    const answer = material + pay * (1 + pv / 100) + tool - scrap;
    if (!whole(answer, (pay * pv) / 100, (pay * pf) / 100)) return null;
    const full = material + pay * (1 + (pv + pf) / 100) + tool - scrap;
    return {
      text: `${f} has idle capacity and is asked to bid for a one-off job. The job needs materials of ${rupees(material)}, wages of ${rupees(pay)}, and a special tool costing ${rupees(tool)} that can be sold afterwards for ${rupees(scrap)}. The firm’s usual quotation adds overhead at the yearly rate on wages, and then ${margin}% for profit. What is the lowest bid that would not leave it worse off?`,
      tables: [table(['Budget for the year', 'Amount'], [['Direct wages', rupees(wages)], ['Variable overhead', rupees((wages * pv) / 100)], ['Fixed overhead', rupees((wages * pf) / 100)]])],
      conventions: ['Variable overhead varies with wages. The workers for the job would be taken on for it.'],
      hints: ['Which costs would the firm not have without the job?'],
      working: [
        { title: 'Materials and wages', text: `${rupees(material)} + ${rupees(pay)} = ${rupees(material + pay)}` },
        { title: 'Variable overhead', text: `${pv}% of ${rupees(pay)} = ${rupees((pay * pv) / 100)}` },
        { title: 'Tool', text: `${rupees(tool)} − ${rupees(scrap)} = ${rupees(tool - scrap)}` },
        { title: 'Lowest bid', text: `${rupees(material + pay)} + ${rupees((pay * pv) / 100)} + ${rupees(tool - scrap)} = ${rupees(answer)}` },
      ],
      explanation: `Any bid above ${rupees(answer)} adds something towards fixed cost that is there anyway. The usual quotation would be ${rupees(Math.round((full * (100 + margin)) / 100))}, and may lose the job.`,
      answer,
      errors: [
        err(full, 'Added fixed overhead at the yearly rate.', 'It is paid whether or not the job is done.', true),
        err(answer + scrap, 'Left out the sale of the tool.', 'What the tool fetches afterwards lowers the cost of the job.'),
        err(answer - (pay * pv) / 100, 'Left out variable overhead.', 'It rises with the wages of the job.'),
        err((answer * (100 + margin)) / 100, 'Added the usual profit.', 'The lowest bid leaves the firm no better and no worse off.'),
        err(material + pay + (pay * pv) / 100, 'Left out the special tool.', 'It is bought only for this job.'),
      ],
    };
  },
  check(q) {
    const [material = NaN, pay = NaN, tool = NaN, scrap = NaN] = amounts(q);
    return material + tool - scrap + (pay * (val(q, 'Direct wages') + val(q, 'Variable overhead'))) / val(q, 'Direct wages');
  },
});

// ---------------------------------------------------------------- c6: whole order, part order, rival offers

const bigOrder = computedTextTemplate({
  id: 'C34.order-beyond-capacity-with-overtime',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const spare = rng.step(1000, 4000, 500);
    const order = spare + rng.step(500, 2500, 500);
    const variable = rng.int(100, 260);
    const gain = rng.int(8, 40);
    const premium = gain + rng.int(4, 40);
    const guard = rng.step(4000, 24_000, 2000);
    const pack = rng.int(3, 10);
    const answer = order * gain - (order - spare) * premium - guard;
    if (Math.abs(answer) < 2000) return null;
    const errors = signedErrors(rng, answer, [
      err(answer + guard, 'Left out the extra supervision.', 'It is paid only because of the order.', true),
      err(order * gain - order * premium - guard, 'Charged overtime on the whole order.', 'Only the units beyond spare capacity need it.'),
      err(order * gain - guard, 'Left out the overtime.', 'The units beyond spare capacity cost more to make.'),
      err(answer + order * pack, 'Left out the special packing.', 'Every unit of the order needs it.'),
      err(spare * gain - guard, 'Counted only the units that fit into spare capacity.', 'The whole order has to be made.'),
    ], CHANGE, CHANGE_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} has spare capacity for ${count(spare)} units. A buyer offers ${rupees(variable + pack + gain)} a unit for ${count(order)} units, all or nothing. The variable cost is ${rupees(variable)} a unit, and the order needs special packing at ${rupees(pack)} a unit. Units beyond the spare capacity would be made in overtime, which adds ${rupees(premium)} a unit, and overtime needs extra supervision of ${rupees(guard)} in all. What happens to profit if the order is taken?`,
      hints: ['Take the whole order at normal cost first.', 'Then take off what overtime adds.'],
      working: [
        { title: 'At normal cost', text: `${count(order)} × ${rupees(gain)} = ${rupees(order * gain)}` },
        { title: 'Overtime', text: `${count(order - spare)} × ${rupees(premium)} + ${rupees(guard)} = ${rupees((order - spare) * premium + guard)}` },
        { title: 'Change in profit', text: `${rupees(order * gain)} against ${rupees((order - spare) * premium + guard)}: ${CHANGE(answer).toLowerCase()}` },
      ],
      explanation: `Profit ${CHANGE(answer).toLowerCase()}. The overtime units lose money by themselves, so the firm should also ask whether the buyer would take ${count(spare)} units only.`,
      correct: CHANGE(answer),
      errors,
    };
  },
  check(q) {
    const [offer = NaN, v = NaN, pack = NaN, premium = NaN, guard = NaN] = amounts(q);
    const [spare, order] = [grab(q, /capacity for ([\d,]+) units/), grab(q, /for ([\d,]+) units, all/)];
    return CHANGE(spare * (offer - v - pack) + (order - spare) * (offer - v - pack - premium) - guard);
  },
});

const OFFERS = ['Offer P', 'Offer Q', 'Offer R'] as const;
const NONE = 'None of them';
const whichOffer = computedTextTemplate({
  id: 'C34.which-of-three-offers',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const units = [...rng.shuffle([4000, 5000, 6000, 8000, 10_000, 12_000]).slice(0, 3)].sort((a, b) => a - b) as [number, number, number];
    const variable = rng.int(90, 240);
    const setUp = units.map((u) => 1000 * Math.round((u * rng.int(3, 12)) / 1000));
    const none = rng.next() < 0.2;
    const gain = units.map(() => (none ? -rng.int(1, 8) : rng.int(-6, 26)));
    const price = units.map((u, i) => Math.round(variable + (setUp[i] as number) / u + (gain[i] as number)));
    const worth = units.map((u, i) => u * ((price[i] as number) - variable) - (setUp[i] as number));
    const top = Math.max(...worth);
    const best = top > 0 ? worth.indexOf(top) : 3;
    const second = [...worth].sort((a, b) => b - a)[1] as number;
    if ((best < 3 && top - second < 3000) || worth.some((w) => Math.abs(w) < 1500) || new Set(price).size < 3 || price.some((p) => p <= variable)) return null;
    const say = (i: number) => (i === 3 ? NONE : (OFFERS[i] as string));
    const dear = price.indexOf(Math.max(...price));
    const big = units.map((u, i) => u * ((price[i] as number) - variable)).reduce((a, b, i, xs) => (b > (xs[a] ?? 0) ? i : a), 0);
    const main = big !== best ? big : dear !== best ? dear : ([2, 1, 0].find((i) => i !== best) as number);
    const why = (i: number) => (i === 3 ? 'Turned down every offer.' : i === big ? 'Left out the cost of setting up.' : i === dear ? 'Chose the highest price a unit.' : 'Did not compare the total gain from each offer.');
    const note = (i: number) => (i === 3 ? `${say(best)} would add ${rupees(top)}.` : `${say(i)} ${(worth[i] as number) > 0 ? 'would add only' : 'would lose'} ${rupees(Math.abs(worth[i] as number))}.`);
    return {
      text: `${f} has 12,000 units of idle capacity this season and three offers from abroad. It can take only one of them. The variable cost is ${rupees(variable)} a unit, and each offer needs its own setting up. Which offer should it take?`,
      tables: [table(['Offer', 'Units', 'Price a unit', 'Setting up'], units.map((u, i) => [say(i), count(u), rupees(price[i] as number), rupees(setUp[i] as number)]))],
      hints: ['Compare the total gain from each offer, not the gain on a unit.'],
      working: units.map((u, i) => ({ title: say(i), text: `${count(u)} × ${rupees((price[i] as number) - variable)} − ${rupees(setUp[i] as number)}: ${(worth[i] as number) > 0 ? 'a gain' : 'a loss'} of ${rupees(Math.abs(worth[i] as number))}` })),
      explanation: best === 3 ? 'None of them. Each would bring in less than it adds to cost, so idle capacity is better left idle.' : `${say(best)}. It adds ${rupees(top)}, more than either of the others.`,
      correct: say(best),
      errors: [0, 1, 2, 3].filter((i) => i !== best).map((i) => err(say(i), why(i), note(i), i === main ? true : undefined)),
    };
  },
  check(q) {
    const v = amounts(q)[0] ?? NaN;
    const worth = rowsOf(q).map((r) => ({ name: r[0] ?? '', w: readNumber(r[1]) * (readNumber(r[2]) - v) - readNumber(r[3]) }));
    const top = worth.reduce((a, b) => (b.w > a.w ? b : a));
    return top.w > 0 ? top.name : NONE;
  },
});

// ---------------------------------------------------------------- c7 and c8: export prices, and prices in a slump

const exportPrice = figureTemplate({
  id: 'C34.export-price-with-agent-and-incentive',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [agent, incentive] = rng.pick([[10, 5], [15, 5], [12, 2], [8, 3], [10, 2], [15, 3], [20, 5], [5, 0]] as const);
    const net = 100 - agent + incentive;
    const answer = 5 * rng.int(30, 120);
    const total = (answer * net) / 100;
    const [freight, want] = [rng.int(8, 30), rng.int(15, 60)];
    const variable = total - freight - want;
    if (!whole(total, variable) || variable < 0.5 * answer) return null;
    return {
      text: `${f} makes a unit at a variable cost of ${rupees(variable)}. To send it abroad costs ${rupees(freight)} in freight and insurance. The foreign agent takes ${agent}% of the export price${incentive > 0 ? `, and the government pays the exporter an incentive of ${incentive}% of it` : ''}. What export price will leave a contribution of ${rupees(want)} a unit?`,
      hints: ['What part of the price does the exporter keep?'],
      working: [
        { title: 'Must be left', text: `${rupees(variable)} + ${rupees(freight)} + ${rupees(want)} = ${rupees(total)}` },
        { title: 'Part of the price kept', text: incentive > 0 ? `100% − ${agent}% + ${incentive}% = ${net}%` : `100% − ${agent}% = ${net}%` },
        { title: 'Price', text: `${rupees(total)} ÷ ${net}% = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the exporter keeps ${rupees(total)} and has ${rupees(want)} left after variable cost and freight.`,
      answer,
      errors: [
        err((total * (100 + agent - incentive)) / 100, 'Added the net percentage to the cost.', 'The percentages are on the price, so divide by the part that is kept.', true),
        err((total * 100) / (100 - agent), 'Left out the incentive.', 'It adds to what the exporter keeps.'),
        err(((variable + want) * 100) / net, 'Left out the freight and insurance.', 'It is a variable cost of each unit exported.'),
        err(((total - want) * 100) / net, 'Left out the contribution wanted.', 'That price would only cover the variable cost.'),
        err(total, 'Left out the agent and the incentive.', 'The exporter does not keep the whole price.'),
      ],
    };
  },
  check(q) {
    const [v = NaN, freight = NaN, want = NaN] = amounts(q);
    const [agent = NaN, incentive = 0] = percents(q);
    return (v + freight + want) / (1 - agent / 100 + incentive / 100);
  },
});

const slumpPrice = figureTemplate({
  id: 'C34.lowest-price-in-a-slump',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, units] = [pickFirm(rng), rng.step(4000, 12_000, 1000)];
    const [variable, saved] = [rng.int(70, 240), rng.int(20, 70)];
    const closing = rng.int(5, saved - 8);
    const going = rng.int(10, 60);
    const fixed = units * (saved + going);
    const answer = variable + saved - closing;
    return {
      text: `In a slump ${f} can sell ${count(units)} units over the next year if it cuts its price. The variable cost is ${rupees(variable)} a unit, and fixed cost is ${rupees(fixed)} a year. If the works were closed for the year, ${rupees(units * going)} of the fixed cost would still be paid, and closing and opening again would cost ${rupees(units * closing)}. Below what price would it be cheaper to close for the year?`,
      hints: ['How much does closing really save?', 'What must the sales contribute to be as good as that?'],
      working: [
        { title: 'Fixed cost saved by closing', text: `${rupees(fixed)} − ${rupees(units * going)} = ${rupees(units * saved)}` },
        { title: 'Net saving', text: `${rupees(units * saved)} − ${rupees(units * closing)} = ${rupees(units * (saved - closing))}, or ${rupees(saved - closing)} a unit` },
        { title: 'Lowest price', text: `${rupees(variable)} + ${rupees(saved - closing)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} working and closing give the same loss. The full cost is ${rupees(variable + saved + going)}, so the firm can sell well below cost for a time and still be right to go on.`,
      answer,
      errors: [
        err(variable + saved, 'Left out the cost of closing and opening again.', 'It reduces what closing saves.', true),
        err(variable + saved + going, 'Took the full cost of a unit.', 'Part of the fixed cost would be paid even if the works were closed.'),
        err(variable, 'Stopped at the variable cost.', 'Closing would also save some fixed cost, and the sales must beat that.'),
        err(variable + going, 'Used the fixed cost that goes on.', 'That part is the same in both cases. The part that would be saved matters.'),
        err(variable + saved + closing, 'Added the cost of closing.', 'It is a reason to go on, so it lowers the price that is worth taking.'),
      ],
    };
  },
  check(q) {
    const units = grab(q, /sell ([\d,]+) units/);
    const [v = NaN, fixed = NaN, going = NaN, closing = NaN] = amounts(q);
    return (units * v + fixed - going - closing) / units;
  },
});

export const figureTemplates: Template[] = [
  marginOnPrice, returnPrice, resultWithOrder,
  afterCostsRise, machineBasis, sameProfitPrice, orderForProfit, exportPrice, slumpPrice,
  workingCapital, bestPrice, salesCeiling, lowestBid, bigOrder, whichOffer,
].map((t) => twoMarks(t));
