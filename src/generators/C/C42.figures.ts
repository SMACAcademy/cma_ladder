/**
 * C42 figure templates: sales variances by value and by margin (price, volume, mix, quantity), the market behind the
 * quantity, and figures worked back. Each `check` works the figure again from the question.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { salesVariances, type ProductSales } from '@/engine/costing/overheadSales';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, amounts, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, pickProduct, readNumber, rupees, type Product } from './costing.shared';
import { SALES_FLIP, chain, signOf, signedIn, signedTemplate, twoMarks, way } from './C40.shared';

export const BY_VALUE = 'Sales variances are worked by value: units are valued at budgeted selling prices.';
export const BY_MARGIN = 'Sales variances are worked by margin: units are valued at the budgeted profit a unit (budgeted price less standard total cost).';
export const RQ_UNITS = 'The mix variance compares the units sold with the same total number of units in the budgeted mix.';
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const more = (n: number, up = 'more', down = 'fewer') => (n > 0 ? up : down);

/** One product: budget, sales and prices. */
function one(rng: Rng) {
  const price = rng.step(80, 480, 5);
  const cost = Math.round((price * rng.pick([0.6, 0.65, 0.7, 0.75])) / 5) * 5;
  const actualPrice = price + signOf(rng) * rng.int(2, Math.max(3, Math.round(price * 0.09)));
  const budgeted = rng.step(400, 2400, 50);
  const sold = budgeted + signOf(rng) * rng.step(20, Math.max(40, Math.round(budgeted / 60) * 10), 10);
  const line: ProductSales = { budgeted, price, sold, actualPrice, cost };
  return { ...line, v: salesVariances([line]) };
}

const price = signedTemplate({
  id: 'C42.price-variance',
  conceptId: 'c2',
  difficulty: 'easy',
  flip: SALES_FLIP,
  build(rng) {
    const [p, x] = [pickProduct(rng), one(rng)];
    return {
      text: `${pickFirm(rng)} planned to sell ${count(x.budgeted)} ${p.many} at ${rupees(x.price)} each in ${pickMonth(rng)}. It sold ${count(x.sold)} at ${rupees(x.actualPrice)} each. What is the sales price variance?`,
      hints: ['On how many units was the difference in price earned or lost?'],
      working: [
        { title: 'Difference in price', text: `${rupees(x.actualPrice)} against ${rupees(x.price)}: ${rupees(Math.abs(x.actualPrice - x.price))} ${more(x.actualPrice - x.price, 'more', 'less')}` },
        { title: 'On the units sold', text: `${count(x.sold)} × ${rupees(Math.abs(x.actualPrice - x.price))} = ${way(x.v.price)}` },
      ],
      explanation: `Each of the ${count(x.sold)} units sold brought ${rupees(Math.abs(x.actualPrice - x.price))} ${more(x.actualPrice - x.price, 'more', 'less')} than budgeted: ${way(x.v.price)}. The method, value or margin, makes no difference here.`,
      answer: x.v.price,
      slips: [
        err(x.budgeted * (x.actualPrice - x.price), 'Used the budgeted units.', 'The price is gained or lost on the units that were really sold.', true),
        err(x.v.value.volume, 'Gave the volume variance.', 'It values the change in units at the budgeted price.'),
        err(x.v.value.total, 'Compared total sales with the budget.', 'That mixes the effect of price with the effect of units.'),
      ],
    };
  },
  check: (q) => grab(q, /sold ([\d,]+) at/) * ((amounts(q)[1] ?? NaN) - (amounts(q)[0] ?? NaN)),
});

const volumeValue = signedTemplate({
  id: 'C42.volume-by-value',
  conceptId: 'c3',
  difficulty: 'easy',
  flip: SALES_FLIP,
  build(rng) {
    const [p, x] = [pickProduct(rng), one(rng)];
    return {
      text: `The sales budget of ${pickFirm(rng)} for ${pickMonth(rng)} was ${count(x.budgeted)} ${p.many} at ${rupees(x.price)}. The actual sales were ${count(x.sold)} at ${rupees(x.actualPrice)}. The standard cost is ${rupees(x.cost)} a unit. What is the sales volume variance?`,
      conventions: [BY_VALUE],
      hints: ['Keep the price as budgeted, and let only the units change.'],
      working: [
        { title: `Units ${x.sold > x.budgeted ? 'above' : 'below'} the budget`, text: `${count(x.sold)} against ${count(x.budgeted)}: ${count(Math.abs(x.sold - x.budgeted))}` },
        { title: 'At the budgeted price', text: `${count(Math.abs(x.sold - x.budgeted))} × ${rupees(x.price)} = ${way(x.v.value.volume)}` },
      ],
      explanation: `${count(Math.abs(x.sold - x.budgeted))} units ${more(x.sold - x.budgeted)} at the budgeted price of ${rupees(x.price)}: ${way(x.v.value.volume)}. The change in price is a variance of its own.`,
      answer: x.v.value.volume,
      slips: [
        err(x.v.value.total, 'Compared total sales with the budget.', 'That is the total sales variance, with the change in price in it.', true),
        err(x.v.margin.volume, 'Used the profit a unit.', 'That is the margin method. The question asks for the value method.'),
        err((x.sold - x.budgeted) * x.actualPrice, 'Used the actual price.', 'Units are valued at the budgeted price, so that price and volume are kept apart.'),
        err(x.v.price, 'Gave the price variance.', 'It shows the effect of the change in price on the units sold.'),
      ],
    };
  },
  check: (q) => (grab(q, /were ([\d,]+) at/) - grab(q, /was ([\d,]+) /)) * (amounts(q)[0] ?? NaN),
});

const volumeMargin = signedTemplate({
  id: 'C42.volume-by-margin',
  conceptId: 'c5',
  difficulty: 'easy',
  flip: SALES_FLIP,
  build(rng) {
    const [p, x] = [pickProduct(rng), one(rng)];
    return {
      text: `${pickFirm(rng)} budgeted to sell ${count(x.budgeted)} ${p.many} at ${rupees(x.price)} each, with a standard total cost of ${rupees(x.cost)} each. In ${pickMonth(rng)} it sold ${count(x.sold)}, at ${rupees(x.actualPrice)}. What is the sales margin volume variance?`,
      conventions: [BY_MARGIN],
      hints: ['What does one unit add to the budgeted profit?'],
      working: [
        { title: 'Budgeted margin', text: `${rupees(x.price)} − ${rupees(x.cost)} = ${rupees(x.price - x.cost)} a unit` },
        { title: 'Margin volume variance', text: `${count(Math.abs(x.sold - x.budgeted))} units ${more(x.sold - x.budgeted)} × ${rupees(x.price - x.cost)} = ${way(x.v.margin.volume)}` },
      ],
      explanation: `Each unit was to earn ${rupees(x.price - x.cost)}. With ${count(Math.abs(x.sold - x.budgeted))} units ${more(x.sold - x.budgeted)}, that is ${way(x.v.margin.volume)}.`,
      answer: x.v.margin.volume,
      slips: [
        err(x.v.value.volume, 'Used the selling price.', 'That is the value method. A unit that is not sold also saves its cost.', true),
        err((x.sold - x.budgeted) * (x.actualPrice - x.cost), 'Used the actual margin.', 'The change in price is shown by the price variance. Volume uses the budgeted margin.'),
        err(x.v.margin.total, 'Added the price variance.', 'That is the total margin variance.'),
        err(x.v.price, 'Gave the price variance.', 'It has nothing to do with the number of units above or below the budget.'),
      ],
    };
  },
  check: (q) => (grab(q, /it sold ([\d,]+), at/) - grab(q, /sell ([\d,]+) /)) * ((amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN)),
});

const total = signedTemplate({
  id: 'C42.total-margin-variance',
  conceptId: 'c1',
  difficulty: 'easy',
  flip: SALES_FLIP,
  build(rng) {
    const [p, x] = [pickProduct(rng), one(rng)];
    const [budget, actual] = [x.budgeted * (x.price - x.cost), x.sold * (x.actualPrice - x.cost)];
    if (Math.abs(actual - budget) < 200) return null;
    return {
      text: `${pickFirm(rng)} planned to sell ${count(x.budgeted)} ${p.many} at ${rupees(x.price)} with a standard total cost of ${rupees(x.cost)} each. In ${pickMonth(rng)} it sold ${count(x.sold)} at ${rupees(x.actualPrice)}. What is the total sales margin variance?`,
      conventions: ['The total sales margin variance is the profit on actual sales at standard cost, less the budgeted profit.'],
      hints: ['Take the standard cost on both sides, whatever the units really cost.'],
      working: [
        { title: 'Budgeted profit', text: `${count(x.budgeted)} × (${rupees(x.price)} − ${rupees(x.cost)}) = ${rupees(budget)}` },
        { title: 'Profit on actual sales at standard cost', text: `${count(x.sold)} × (${rupees(x.actualPrice)} − ${rupees(x.cost)}) = ${rupees(actual)}` },
        { title: 'Total margin variance', text: way(actual - budget) },
      ],
      explanation: `The profit moved from ${rupees(budget)} to ${rupees(actual)}: ${way(actual - budget)}. That is price (${way(x.v.price)}) and margin volume (${way(x.v.margin.volume)}) together.`,
      answer: actual - budget,
      slips: [
        err(x.v.value.total, 'Compared sales with sales.', 'That is the total variance by value. The cost of the units sold has to come off.', true),
        err(x.v.margin.volume, 'Left out the change in price.', 'The new price changes the margin on every unit sold.'),
        err(x.v.price, 'Left out the change in units.', 'The profit also changes because more or fewer units were sold.'),
        err(x.v.price - x.v.margin.volume, 'Took one part off the other.', 'The two parts are added, each with its direction.'),
      ],
    };
  },
  check: (q) => {
    const [bp = NaN, c = NaN, ap = NaN] = amounts(q);
    return grab(q, /it sold ([\d,]+) at/) * (ap - c) - grab(q, /sell ([\d,]+) /) * (bp - c);
  },
});

// ---------------------------------------------------------------- medium

const discount = signedTemplate({
  id: 'C42.price-with-a-discount',
  conceptId: 'c2',
  difficulty: 'medium',
  flip: SALES_FLIP,
  build(rng) {
    const p = pickProduct(rng);
    const list = rng.step(100, 600, 20);
    const pct = rng.pick([5, 10, 15]);
    const rise = rng.pick([5, 10]);
    const [low, high, same] = [rng.step(100, 700, 20), rng.step(100, 700, 20), rng.step(200, 900, 50)];
    const budgeted = Math.round((low + high + same) / 100) * 100 + signOf(rng) * 100;
    const [cut, extra] = [(list * pct) / 100, (list * rise) / 100];
    const answer = high * extra - low * cut;
    const units = low + high + same;
    if (Math.abs(answer) < 500) return null;
    return {
      text: `${pickFirm(rng)} budgeted ${count(budgeted)} ${p.many} at ${rupees(list)} each. In ${pickMonth(rng)}, ${count(same)} were sold at the budgeted price. Another ${count(low)} went to a school at a discount of ${pct}%, and ${count(high)} were sold at a premium of ${rise}% during a shortage. What is the sales price variance?`,
      hints: ['Take the lots one by one. Which of them have a price variance at all?'],
      working: [
        { title: 'Lot at a discount', text: `${count(low)} × ${rupees(cut)} = ${way(-low * cut)}` },
        { title: 'Lot at a premium', text: `${count(high)} × ${rupees(extra)} = ${way(high * extra)}` },
        { title: 'Price variance', text: way(answer) },
      ],
      explanation: `Only the two lots with another price count: ${way(-low * cut)} and ${way(high * extra)}, which gives ${way(answer)}.`,
      answer,
      slips: [
        err(((rise - pct) * list * units) / 100, 'Applied both percentages to all the units.', 'Each percentage belongs to its own lot only.', true),
        err(-low * cut, 'Left out the lot at a premium.', 'It makes up for a part of the discount.'),
        err(high * extra, 'Left out the lot at a discount.', 'The school paid less than the budgeted price.'),
        err(answer + (units - budgeted) * list, 'Added the volume variance.', 'The number of units has a variance of its own.'),
        err(high * extra + low * cut, 'Added the discount to the premium.', 'A discount lowers the sales and a premium raises them.'),
      ],
    };
  },
  check: (q) => {
    const [d = NaN, r = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) * (grab(q, /and ([\d,]+) were sold at a premium/) * r - grab(q, /Another ([\d,]+) went/) * d)) / 100;
  },
});

interface Line extends ProductSales { p: Product }
/** Products sold in a budgeted ratio; the actual total divides into it without a fraction. */
function mixOf(rng: Rng, shares: readonly number[]): Line[] | null {
  const parts = shares.reduce((a, b) => a + b, 0);
  const scale = rng.step(100, 400, 20);
  const products = rng.shuffle([0, 1, 2, 3, 4, 5].map(() => pickProduct(rng))).filter((p, i, all) => all.indexOf(p) === i).slice(0, shares.length);
  if (products.length < shares.length) return null;
  const all = scale * parts + signOf(rng) * parts * rng.step(10, shares.length === 2 ? 60 : 40, 10);
  const shift = shares.map(() => rng.step(20, shares.length === 2 ? 120 : 160, 10) * signOf(rng));
  shift[shift.length - 1] = -shift.slice(0, -1).reduce((a, b) => a + b, 0);
  const lines = shares.map((s, i): Line => {
    const bp = rng.step(60, 400, 10);
    const budget = scale * s;
    return { p: products[i]!, budgeted: budget, price: bp, sold: (all / parts) * s + shift[i]!, actualPrice: bp + signOf(rng) * rng.int(1, 9), cost: Math.round((bp * rng.pick([0.5, 0.6, 0.7, 0.8])) / 5) * 5 };
  });
  return lines.every((l) => l.sold >= 0.4 * l.budgeted && Number.isInteger(l.sold)) && shift.every((x) => x !== 0) ? lines : null;
}
const mixTable = (ls: readonly Line[], margin: boolean) =>
  table(
    margin ? ['Product', 'Units budgeted', 'Budgeted price (₹)', 'Standard total cost (₹)', 'Units sold'] : ['Product', 'Units budgeted', 'Budgeted price (₹)', 'Units sold'],
    ls.map((l) => [upper(l.p.many), count(l.budgeted), count(l.price), ...(margin ? [count(l.cost)] : []), count(l.sold)]),
  );
const cellsOf = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => readNumber(c)));
const revisedLine = (ls: readonly Line[]) => {
  const [sold, bud] = [ls.reduce((s, l) => s + l.sold, 0), ls.reduce((s, l) => s + l.budgeted, 0)];
  return { sold, bud, rq: ls.map((l) => (sold * l.budgeted) / bud) };
};
/** Σ (units sold − units in the budgeted mix) × rate, read from the printed table. */
const readMix = (q: McqQuestion, rateOf: (r: number[]) => number, soldAt: number) => {
  const rows = cellsOf(q);
  const [sold, bud] = [rows.reduce((s, r) => s + (r[soldAt] ?? NaN), 0), rows.reduce((s, r) => s + (r[0] ?? NaN), 0)];
  return {
    mix: rows.reduce((s, r) => s + ((r[soldAt] ?? NaN) - (sold * (r[0] ?? NaN)) / bud) * rateOf(r), 0),
    quantity: rows.reduce((s, r) => s + (sold / bud - 1) * (r[0] ?? NaN) * rateOf(r), 0),
  };
};

function mixQuestion(o: { id: string; conceptId: string; difficulty: 'medium' | 'complex'; shares: readonly (readonly number[])[]; margin: boolean; ask: 'mix' | 'quantity' }) {
  return signedTemplate({
    id: o.id,
    conceptId: o.conceptId,
    difficulty: o.difficulty,
    flip: SALES_FLIP,
    build(rng) {
      const ls = mixOf(rng, rng.pick(o.shares));
      if (ls === null) return null;
      const v = salesVariances(ls);
      const [mine, other] = o.margin ? [v.margin, v.value] : [v.value, v.margin];
      const [answer, rest] = o.ask === 'mix' ? [mine.mix, mine.quantity] : [mine.quantity, mine.mix];
      if (![answer, rest, mine.volume].every((x) => isWhole(x) && Math.abs(x) >= 200)) return null;
      const { sold, bud, rq } = revisedLine(ls);
      const rate = (l: Line) => (o.margin ? l.price - l.cost : l.price);
      const isMix = o.ask === 'mix';
      return {
        text: `${pickFirm(rng)} sells ${ls.length === 2 ? 'two' : 'three'} products. The budget and the sales for ${pickMonth(rng)} are given below. What is the sales ${o.margin ? 'margin ' : ''}${o.ask} variance?`,
        tables: [mixTable(ls, o.margin)],
        conventions: [o.margin ? BY_MARGIN : BY_VALUE, RQ_UNITS],
        hints: ['Split the total units sold in the budgeted mix first.', isMix ? 'Compare that with what was sold, product by product.' : 'Compare that with the budget, product by product.'],
        working: [
          { title: 'Total units', text: `${count(sold)} sold against ${count(bud)} budgeted` },
          { title: `${count(sold)} units in the budgeted mix`, text: ls.map((l, i) => `${upper(l.p.many)}: ${count(rq[i]!)}`).join('; ') },
          ...(o.margin ? [{ title: 'Budgeted margins', text: ls.map((l) => `${upper(l.p.many)}: ${rupees(rate(l))}`).join('; ') }] : []),
          { title: `${isMix ? 'Mix' : 'Quantity'} variance`, text: `${ls.map((l, i) => (isMix ? `(${count(l.sold)} − ${count(rq[i]!)}) × ${rupees(rate(l))}` : `(${count(rq[i]!)} − ${count(l.budgeted)}) × ${rupees(rate(l))}`)).join(' + ')} = ${way(answer)}` },
        ],
        explanation: isMix
          ? `With the same ${count(sold)} units in the budgeted mix, ${o.margin ? 'profit' : 'sales'} would have been ${rupees(Math.abs(answer))} ${answer > 0 ? 'lower' : 'higher'}: ${way(answer)}. The change in the total number of units is the quantity variance.`
          : `${count(Math.abs(sold - bud))} units ${more(sold - bud)} in all, at the budgeted mix, change ${o.margin ? 'profit' : 'sales'} by ${way(answer)}. The change in the proportions is the mix variance.`,
        answer,
        slips: [
          err(mine.volume, 'Compared the units sold with the budget.', 'That is the volume variance: mix and quantity together.', true),
          err(rest, `Gave the ${isMix ? 'quantity' : 'mix'} variance.`, isMix ? 'It compares the budgeted mix of the units sold with the budget.' : 'It compares the units sold with the budgeted mix of the same total.'),
          err(isMix ? other.mix : other.quantity, `Used the ${o.margin ? 'selling prices' : 'profit a unit'}.`, `That is the ${o.margin ? 'value' : 'margin'} method.`),
        ],
      };
    },
    check: (q) => readMix(q, (r) => (o.margin ? (r[1] ?? NaN) - (r[2] ?? NaN) : (r[1] ?? NaN)), o.margin ? 3 : 2)[o.ask],
  });
}
const PAIRS = [[3, 2], [2, 3], [3, 1], [1, 3], [4, 1], [1, 1]] as const;
const mixValue = mixQuestion({ id: 'C42.mix-by-value', conceptId: 'c4', difficulty: 'medium', shares: PAIRS, margin: false, ask: 'mix' });
const quantityValue = mixQuestion({ id: 'C42.quantity-by-value', conceptId: 'c4', difficulty: 'medium', shares: PAIRS, margin: false, ask: 'quantity' });
const mixMargin = mixQuestion({ id: 'C42.mix-by-margin', conceptId: 'c6', difficulty: 'medium', shares: PAIRS, margin: true, ask: 'mix' });
const threeMargin = mixQuestion({ id: 'C42.margin-mix-of-three-products', conceptId: 'c6', difficulty: 'complex', shares: [[2, 2, 1], [3, 2, 1], [5, 3, 2], [1, 2, 1], [1, 1, 2]], margin: true, ask: 'mix' });

const contribution = signedTemplate({
  id: 'C42.volume-by-contribution',
  conceptId: 'c5',
  difficulty: 'medium',
  flip: SALES_FLIP,
  build(rng) {
    const [p, x] = [pickProduct(rng), one(rng)];
    const fixed = Math.round((x.price * rng.pick([0.08, 0.1, 0.15])) / 5) * 5 || 5;
    const variable = x.cost - fixed;
    const units = x.sold - x.budgeted;
    const answer = units * (x.price - variable);
    if (variable < 0.3 * x.price) return null;
    return {
      text: `${pickFirm(rng)} uses **marginal costing**. A unit of its product, ${p.many}, sells for ${rupees(x.price)} in the budget. Its variable cost is ${rupees(variable)}, and the budget spreads fixed costs of ${rupees(fixed)} over each unit. ${count(x.budgeted)} units were budgeted and ${count(x.sold)} were sold in ${pickMonth(rng)}. What is the sales margin volume variance?`,
      conventions: ['Under marginal costing the sales margin is the contribution a unit.'],
      hints: ['Do the fixed costs change when one more unit is sold?'],
      working: [
        { title: 'Contribution', text: `${rupees(x.price)} − ${rupees(variable)} = ${rupees(x.price - variable)} a unit` },
        { title: 'Margin volume variance', text: `${count(Math.abs(units))} units ${more(units)} × ${rupees(x.price - variable)} = ${way(answer)}` },
      ],
      explanation: `Fixed costs stay as they are, so each unit moves the profit by its contribution of ${rupees(x.price - variable)}: ${way(answer)}. Under absorption costing it would be ${way(units * (x.price - variable - fixed))}, and a fixed overhead volume variance would make up the rest.`,
      answer,
      slips: [
        err(units * (x.price - variable - fixed), 'Took fixed costs off the margin.', 'That is right for absorption costing only.', true),
        err(units * x.price, 'Used the selling price.', 'Variable costs are saved or spent along with each unit.'),
        err(units * variable, 'Used the variable cost.', 'The margin is what is left of the price after it.'),
        err(units * fixed, 'Used the fixed cost a unit.', 'That is a fixed overhead volume variance, which marginal costing does not have.'),
      ],
    };
  },
  check: (q) => (grab(q, /and ([\d,]+) were sold/) - grab(q, /\. ([\d,]+) units were/)) * ((amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN)),
});

const market = signedTemplate({
  id: 'C42.market-size-variance',
  conceptId: 'c8',
  difficulty: 'medium',
  flip: SALES_FLIP,
  build(rng) {
    const p = pickProduct(rng);
    const share = rng.pick([10, 12, 15, 20, 25]);
    const actualShare = share + rng.pick([-3, -2, -1, 1, 2, 3]);
    const size = rng.step(8000, 24_000, 1000);
    const actualSize = size + signOf(rng) * rng.step(1000, 4000, 200);
    const margin = rng.step(20, 90, 5);
    const [budgeted, sold] = [(size * share) / 100, (actualSize * actualShare) / 100];
    const [answer, other] = [((actualSize - size) * share * margin) / 100, (actualSize * (actualShare - share) * margin) / 100];
    if (![budgeted, sold, answer, other].every(isWhole) || Math.abs(answer + other) < 300) return null;
    return {
      text: `${pickFirm(rng)} planned to sell ${count(budgeted)} ${p.many} in ${pickMonth(rng)}, which was ${share}% of an expected market of ${count(size)}. The market turned out to be ${count(actualSize)}, and the firm sold ${count(sold)}. The budgeted margin is ${rupees(margin)} a unit. How much of the change in margin comes from the **size of the market**?`,
      conventions: ['Market size variance = (actual market − expected market) × budgeted share × budgeted margin. The rest is the market share variance.'],
      hints: [`Suppose that the firm had kept exactly ${share}% of the market.`],
      working: [
        { title: `${share}% of the actual market`, text: `${count(actualSize)} × ${share}% = ${count((actualSize * share) / 100)} units` },
        { title: 'Against the budget', text: `${count((actualSize * share) / 100)} − ${count(budgeted)}: ${count(Math.abs((actualSize * share) / 100 - budgeted))} ${more(actualSize - size)}` },
        { title: 'Market size variance', text: `× ${rupees(margin)} = ${way(answer)}` },
      ],
      explanation: `At a steady ${share}% the firm would have sold ${count((actualSize * share) / 100)} units: ${way(answer)}. The rest of the change, ${way(other)}, comes from its share of the market.`,
      answer,
      slips: [
        err(answer + other, 'Took the whole change in units.', 'A part of it comes from a larger or smaller share of the market.', true),
        err(other, 'Gave the market share variance.', 'It shows how the firm did against its rivals.'),
        err(answer - other, 'Took the market share variance off.', 'The effect of the market alone is worked at the budgeted share.'),
      ],
    };
  },
  check: (q) => ((grab(q, /to be ([\d,]+),/) - grab(q, /market of ([\d,]+)\./)) * (percents(q)[0] ?? NaN) * (amounts(q)[0] ?? NaN)) / 100,
});

// ---------------------------------------------------------------- complex

const volumePercent = signedTemplate({
  id: 'C42.volume-after-a-price-change',
  conceptId: 'c3',
  difficulty: 'complex',
  flip: SALES_FLIP,
  build(rng) {
    const pct = rng.pick([-20, -10, -5, 5, 10, 20, 25]);
    const standard = rng.step(1_00_000, 6_00_000, 10_000);
    const budget = standard + signOf(rng) * rng.step(8000, 60_000, 2000);
    const actual = (standard * (100 + pct)) / 100;
    if (Math.abs(actual - budget) < 1000 || standard === budget) return null;
    return {
      text: `The sales of ${pickFirm(rng)} for ${pickMonth(rng)} were budgeted at ${rupees(budget)} and came to ${rupees(actual)}. All its selling prices had been ${pct > 0 ? 'raised' : 'cut'} by ${Math.abs(pct)}% from the budgeted prices at the start of the month. What is the sales volume variance?`,
      conventions: [BY_VALUE],
      hints: [`The actual sales are ${100 + pct}% of something. Of what?`],
      working: [
        { title: 'Actual units at budgeted prices', text: `${rupees(actual)} ÷ ${(100 + pct) / 100} = ${rupees(standard)}` },
        { title: 'Volume variance', text: `Against ${rupees(budget)}: ${way(standard - budget)}` },
        { title: 'Price variance, for the rest', text: `${rupees(actual)} against ${rupees(standard)}: ${way(actual - standard)}` },
      ],
      explanation: `At budgeted prices the units sold are worth ${rupees(standard)}. So the volume variance is ${way(standard - budget)}, and the price variance ${way(actual - standard)}.`,
      answer: standard - budget,
      slips: [
        err(actual - budget, 'Compared total sales with the budget.', 'The change in prices is still in that figure.', true),
        err((actual * (100 - pct)) / 100 - budget, `Took the ${Math.abs(pct)}% of the actual sales.`, 'The percentage was applied to the budgeted prices, so divide and do not take it off.'),
        err(actual - standard, 'Gave the price variance.', 'Volume keeps the prices as budgeted.'),
        err(actual - (budget * (100 + pct)) / 100, 'Valued the change in units at the new prices.', 'Units are valued at budgeted prices.'),
      ],
    };
  },
  check: (q) => (amounts(q)[1] ?? NaN) / (1 + ((/raised/.test(q.prompt.text) ? 1 : -1) * (percents(q)[0] ?? NaN)) / 100) - (amounts(q)[0] ?? NaN),
});

const unitsBack = figureTemplate({
  id: 'C42.budgeted-units-worked-back',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [p, x] = [pickProduct(rng), one(rng)];
    const sales = x.sold * x.actualPrice;
    return {
      text: `${pickFirm(rng)} had sales of ${rupees(sales)} from ${p.many} in ${pickMonth(rng)}. The budgeted price was ${rupees(x.price)}. The sales price variance was ${way(x.v.price)} and the sales volume variance ${way(x.v.value.volume)}. How many units had been budgeted?`,
      conventions: [BY_VALUE],
      hints: ['Take the variances out of the actual sales.', 'What is left is the budget in rupees.'],
      working: [
        { title: 'Units sold at the budgeted price', text: `${chain(sales, -x.v.price)} = ${rupees(x.sold * x.price)}` },
        { title: 'Budgeted sales', text: `${chain(x.sold * x.price, -x.v.value.volume)} = ${rupees(x.budgeted * x.price)}` },
        { title: 'Budgeted units', text: `${rupees(x.budgeted * x.price)} ÷ ${rupees(x.price)} = ${count(x.budgeted)}` },
      ],
      explanation: `Without the two variances the sales would have been ${rupees(x.budgeted * x.price)}, which is ${count(x.budgeted)} units at ${rupees(x.price)}.`,
      answer: x.budgeted,
      errors: [
        err(x.sold, 'Took out the price variance only.', 'That gives the units sold. The volume variance leads on to the budget.', true),
        err((sales + x.v.price + x.v.value.volume) / x.price, 'Added the variances to the actual sales.', 'Going back from actual to budget, a favourable variance comes off and an adverse one is added.'),
        err((sales - x.v.value.volume) / x.price, 'Took out the volume variance only.', 'The actual sales hold a change in price as well.'),
        err(2 * x.sold - x.budgeted, 'Moved the volume variance the wrong way.', `It is ${x.sold > x.budgeted ? 'favourable, so fewer' : 'adverse, so more'} units were budgeted than sold.`),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) - (signedIn(q)[0] ?? NaN) - (signedIn(q)[1] ?? NaN)) / (amounts(q)[1] ?? NaN),
});

const mixOnValue = signedTemplate({
  id: 'C42.margin-mix-on-a-value-basis',
  conceptId: 'c7',
  difficulty: 'complex',
  flip: SALES_FLIP,
  build(rng) {
    const [a, b] = [pickProduct(rng), pickProduct(rng)];
    const share = rng.pick([40, 50, 60, 70, 75]);
    const [ma, mb] = [rng.pick([10, 15, 20, 25]), rng.pick([10, 20, 30, 40])];
    const budget = rng.step(2_00_000, 6_00_000, 50_000);
    const all = budget + signOf(rng) * rng.step(10_000, 60_000, 10_000);
    const sa = (all * share) / 100 + signOf(rng) * rng.step(6000, 40_000, 2000);
    const sb = all - sa;
    const [ba, bb] = [(budget * share) / 100, (budget * (100 - share)) / 100];
    const mix = ((sa - (all * share) / 100) * (ma - mb)) / 100;
    const volume = ((sa - ba) * ma + (sb - bb) * mb) / 100;
    if (a === b || ma === mb || sb < 20_000 || !isWhole(mix) || !isWhole(volume) || Math.abs(volume) < 200) return null;
    return {
      text: `${pickFirm(rng)} keeps its sales records in rupees and not in units. The sales below are at budgeted selling prices. What is the sales margin mix variance?`,
      tables: [table(['Product', 'Budgeted sales (₹)', 'Actual sales at budgeted prices (₹)', 'Budgeted profit on sales'], [[upper(a.many), count(ba), count(sa), `${ma}%`], [upper(b.many), count(bb), count(sb), `${mb}%`]])],
      conventions: ['The mix is measured **by value**: the total of actual sales at budgeted prices is split in the budgeted ratio of sales in rupees.'],
      hints: ['Split the actual total in the budgeted ratio of rupees.', 'Then put the profit percentages on the differences.'],
      working: [
        { title: 'Actual total in the budgeted ratio', text: `${rupees(all)} at ${share} : ${100 - share} = ${rupees((all * share) / 100)} and ${rupees((all * (100 - share)) / 100)}` },
        { title: 'Moved between the products', text: `${upper(a.many)}: ${rupees(Math.abs(sa - (all * share) / 100))} ${more(sa - (all * share) / 100, 'more', 'less')}; ${b.many}: as much ${more((all * share) / 100 - sa, 'more', 'less')}` },
        { title: 'Mix variance', text: `${rupees(Math.abs(sa - (all * share) / 100))} × ${Math.abs(ma - mb)}% = ${way(mix)}` },
      ],
      explanation: `${rupees(Math.abs(sa - (all * share) / 100))} of sales moved ${(sa - (all * share) / 100) > 0 ? `to ${a.many}` : `to ${b.many}`}, where the profit is ${Math.abs(ma - mb)} points ${mix > 0 ? 'higher' : 'lower'}: ${way(mix)}.`,
      answer: mix,
      slips: [
        err(volume, 'Compared actual with budgeted sales.', 'That is the whole margin volume variance: mix and quantity together.', true),
        err(volume - mix, 'Gave the quantity variance.', 'It shows the effect of the total, with the proportions unchanged.'),
        err(((sa - (all * share) / 100) * ma) / 100, 'Looked at one product only.', 'What one product gains in the mix, the other loses.'),
      ],
    };
  },
  check: (q) => {
    const rows = cellsOf(q);
    const [bud, act] = [rows.reduce((s, r) => s + (r[0] ?? NaN), 0), rows.reduce((s, r) => s + (r[1] ?? NaN), 0)];
    return rows.reduce((s, r) => s + (((r[1] ?? NaN) - (act * (r[0] ?? NaN)) / bud) * (r[2] ?? NaN)) / 100, 0);
  },
});

const ratioMargin = signedTemplate({
  id: 'C42.margin-volume-from-the-other-method',
  conceptId: 'c5',
  difficulty: 'complex',
  flip: SALES_FLIP,
  build(rng) {
    const p = pickProduct(rng);
    const markup = rng.pick([20, 25, 50, 60]);
    const margin = (100 * markup) / (100 + markup);
    const volume = signOf(rng) * rng.step(6000, 60_000, 600);
    const answer = (volume * markup) / (100 + markup);
    const priceVar = signOf(rng) * rng.step(1000, 12_000, 200);
    if (!isWhole(answer) || Math.abs(answer + priceVar) < 200) return null;
    return {
      text: `${pickFirm(rng)} adds ${markup}% to the standard total cost of its ${p.many} to set the budgeted price. Its report for ${pickMonth(rng)}, by value, shows a sales price variance of ${way(priceVar)} and a sales volume variance of ${way(volume)}. What is the sales **margin** volume variance?`,
      conventions: [BY_MARGIN],
      hints: ['A percentage of cost is not a percentage of the price.', 'Which part of each rupee of sales is margin?'],
      working: [
        { title: 'Margin in the price', text: `${markup} ÷ (100 + ${markup}) of the price${isWhole(margin) ? `, or ${margin}%` : ''}` },
        { title: 'Margin volume variance', text: `${rupees(Math.abs(volume))} × ${markup}/${100 + markup} = ${way(answer)}` },
      ],
      explanation: `Of each ${rupees(100 + markup)} of sales, ${rupees(markup)} is margin. So ${way(volume)} of sales is ${way(answer)} of margin. The price variance is the same by both methods.`,
      answer,
      slips: [
        err((volume * markup) / 100, `Took ${markup}% of the sales.`, `The ${markup}% is on cost, and the variance is at selling price.`, true),
        err(answer + priceVar, 'Added the price variance.', 'That is the total margin variance.'),
        err(volume - answer, 'Took the margin off.', 'What is left is the cost of the units.'),
        err(volume, 'Gave the variance by value.', 'The margin method counts only the profit in each unit.'),
      ],
    };
  },
  check: (q) => {
    const m = percents(q)[0] ?? NaN;
    return ((signedIn(q)[1] ?? NaN) * m) / (100 + m);
  },
});

const shareBack = figureTemplate({
  id: 'C42.market-share-worked-back',
  conceptId: 'c8',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const share = rng.pick([10, 15, 20, 25, 30]);
    const size = rng.step(6000, 20_000, 1000);
    const margin = rng.step(20, 80, 5);
    const sizeUnits = signOf(rng) * rng.step(60, 400, 20);
    const shareUnits = signOf(rng) * rng.step(40, 300, 20);
    const budgeted = (size * share) / 100;
    const actualSize = size + (sizeUnits * 100) / share;
    const sold = budgeted + sizeUnits + shareUnits;
    if (!isWhole(actualSize) || !isWhole(budgeted) || Math.abs(sizeUnits) === Math.abs(shareUnits) || Math.abs(actualSize - size) > 0.4 * size || sold < budgeted / 2) return null;
    return {
      text: `${pickFirm(rng)} budgeted ${share}% of a market of ${count(size)} ${p.many}, with a margin of ${rupees(margin)} a unit. Its report for ${pickMonth(rng)} shows a market size variance of ${way(sizeUnits * margin)} and a market share variance of ${way(shareUnits * margin)}. How large was the actual market, in units?`,
      conventions: ['Market size variance = (actual market − expected market) × budgeted share × budgeted margin.'],
      hints: ['Turn the variance into units of the firm first, then into units of the whole market.'],
      working: [
        { title: 'Units of the firm', text: `${rupees(Math.abs(sizeUnits * margin))} ÷ ${rupees(margin)} = ${count(Math.abs(sizeUnits))} ${more(sizeUnits)}` },
        { title: 'Units of the market', text: `${count(Math.abs(sizeUnits))} ÷ ${share}% = ${count(Math.abs(actualSize - size))} ${more(sizeUnits)}` },
        { title: 'Actual market', text: `${count(size)} ${sizeUnits > 0 ? '+' : '−'} ${count(Math.abs(actualSize - size))} = ${count(actualSize)}` },
      ],
      explanation: `The variance stands for ${count(Math.abs(sizeUnits))} units, and these are ${share}% of the change in the market. So the market was ${count(actualSize)} units. The share variance is not needed.`,
      answer: actualSize,
      errors: [
        err(size + ((sizeUnits + shareUnits) * 100) / share, 'Used both variances.', 'The share variance has nothing to do with the size of the market.', true),
        err(size - (sizeUnits * 100) / share, 'Read the direction the wrong way round.', `A ${sizeUnits > 0 ? 'favourable variance means a larger' : 'adverse variance means a smaller'} market than expected.`),
        err(size + sizeUnits, 'Stopped at the units of the firm.', `The firm has only ${share}% of every change in the market.`),
        err(size + (shareUnits * 100) / share, 'Used the market share variance.', 'It shows the change in the part that the firm has of the market.'),
      ],
    };
  },
  check: (q) => grab(q, /market of ([\d,]+) /) + ((signedIn(q)[0] ?? NaN) / (amounts(q)[0] ?? NaN)) / ((percents(q)[0] ?? NaN) / 100),
});

export const figureTemplates: Template<McqQuestion>[] = [
  price, volumeValue, volumeMargin, total, discount, mixValue, quantityValue, mixMargin, contribution, market, volumePercent, unitsBack, threeMargin, mixOnValue, ratioMargin, shareBack,
].map(twoMarks);
