/**
 * C25 figure templates: standard price and quantity, reporting by exception, and the material cost,
 * price, usage, mix and yield variances. Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import { costVariances } from '@/engine/costing/variances';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, pickProduct, rupees, sum, val } from './costing.shared';
import { twoMarks } from './C22.shared';
import { MIX_METHOD, PRICE_ON_PURCHASE, PRICE_ON_USE, YIELD_METHOD, blend, blendTable, dot, readBlend, side, signedIn, varianceTemplate, way } from './C25.shared';

/** One material: planned and actual output, standards, and what was used. */
function single(rng: Rng) {
  const per = rng.int(2, 8);
  const units = rng.step(400, 1600, 50);
  const planned = units + rng.pick([-1, 1]) * rng.step(50, 200, 50);
  const sp = rng.int(20, 90);
  const ap = sp + rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
  const standard = units * per;
  const used = standard + rng.pick([-1, 1]) * rng.step(40, 240, 20);
  return { per, units, planned, sp, ap, standard, used, v: costVariances([{ standard, standardPrice: sp, actual: used, actualPrice: ap }]) };
}

// ---------------------------------------------------------------- setting standards

const standardPrice = figureTemplate({
  id: 'C25.standard-price-for-the-year',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [first, last] = rng.pick([[3000, 9000], [9000, 3000], [4000, 6000], [6000, 4000], [2000, 8000], [8000, 2000], [3000, 7000], [7000, 3000]] as const);
    const now = rng.step(40, 160, 10);
    const later = now + rng.pick([-20, 20, 20, 30, 40, 40]);
    const total = first + last;
    const answer = (first * now + last * later) / total;
    const freight = rng.int(3, 9);
    if (!isWhole(answer) || later <= 0) return null;
    return {
      text: `${pickFirm(rng)} is setting one standard price for a material for the coming year. It has a contract for ${count(first)} kg at ${rupees(now)} a kg. The other ${count(last)} kg it needs will be bought later, at an expected price of ${rupees(later)} a kg. Freight is ${rupees(freight)} a kg on all purchases and is part of the material cost. Which standard price per kg gives no price variance for the year if all goes to plan?`,
      hints: ['How many kilograms will be bought at each price?'],
      working: [
        { title: 'Expected price of the whole year’s need', text: `${count(first)} × ${rupees(now)} + ${count(last)} × ${rupees(later)} = ${rupees(first * now + last * later)}` },
        { title: 'Per kg, before freight', text: `${rupees(first * now + last * later)} ÷ ${count(total)} = ${rupees(answer)}` },
        { title: 'With freight', text: `${rupees(answer)} + ${rupees(freight)} = ${rupees(answer + freight)}` },
      ],
      explanation: `The average must give each price the weight of its quantity. With freight it is ${rupees(answer + freight)}.`,
      answer: answer + freight,
      errors: [
        err((now + later) / 2 + freight, 'Took the simple average of the two prices.', 'The two quantities differ, so the prices need weights.', true),
        err((last * now + first * later) / total + freight, 'Gave each price the weight of the other quantity.', `${count(first)} kg come at ${rupees(now)}, not at ${rupees(later)}.`),
        err(now + freight, 'Used the contract price for the whole year.', 'It covers only a part of the need.'),
        err(later + freight, 'Used the later price for the whole year.', 'The contract quantity comes at another price.'),
        err(answer, 'Left out the freight.', 'It is part of the cost of getting the material.'),
      ],
    };
  },
  check: (q) => {
    const [now = NaN, later = NaN, freight = NaN] = amounts(q);
    const [a, b] = [grab(q, /for ([\d,]+) kg/), grab(q, /other ([\d,]+) kg/)];
    return freight + now + ((later - now) * b) / (a + b);
  },
});

const allowance = figureTemplate({
  id: 'C25.standard-quantity-with-loss',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const loss = rng.pick([4, 5, 10, 20, 25]);
    const gross = rng.step(2, 20, 0.5) * 100;
    const net = (gross * (100 - loss)) / 100;
    const price = rng.step(40, 200, 10);
    const units = 100;
    const answer = (gross * price) / 10;
    if (!isWhole(net) || !isWhole(answer)) return null;
    return {
      text: `Each finished unit of a line of ${p.many} holds ${count(net)} g of a material. In cutting, ${loss}% of the material put in is lost, and this loss is normal. The standard price is ${rupees(price)} a kg. What is the standard material cost of ${units} units?`,
      hints: [`The ${count(net)} g is what is left after the loss. What share of the input is it?`],
      working: [
        { title: 'Input per unit', text: `${count(net)} g ÷ ${100 - loss}% = ${count(gross)} g` },
        { title: `Input for ${units} units`, text: `${count(gross)} g × ${units} = ${count(gross / 10)} kg` },
        { title: 'Standard cost', text: `${count(gross / 10)} × ${rupees(price)} = ${rupees(answer)}` },
      ],
      explanation: `The normal loss is ${loss}% of input, so ${count(net)} g is ${100 - loss}% of what must be put in. The cost is ${rupees(answer)}.`,
      answer,
      errors: [
        err((net * (100 + loss) * price) / 1000, 'Added the loss as a percentage of the finished weight.', 'The loss is measured on the input.', true),
        err((net * price) / 10, 'Left out the normal loss.', 'The standard must allow for a loss that cannot be avoided.'),
        err((gross * (100 + loss) * price) / 1000, 'Allowed for the loss twice.', 'The input already includes the material that will be lost.'),
        err((net * (100 - loss) * price) / 1000, 'Took the loss off the finished weight.', 'More must go in than comes out.'),
        err((net * price) / (10 * (1 - (2 * loss) / 100)), 'Doubled the rate of loss.', `The loss is ${loss}% of the input.`),
      ],
    };
  },
  check: (q) => ((grab(q, /holds ([\d,]+) g/) / 1000 / (1 - (percents(q)[0] ?? NaN) / 100)) * 100) * (amounts(q)[0] ?? NaN),
});

// ---------------------------------------------------------------- reporting by exception

const COSTS = ['Steel', 'Paint', 'Copper', 'Rubber', 'Cartons', 'Solvent', 'Glass', 'Yarn'] as const;
const together = (names: readonly string[]) => (names.length === 0 ? 'None' : names.length === 1 ? `${names[0]} only` : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

const exceptions = computedTextTemplate({
  id: 'C25.variances-to-report',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const limit = rng.pick([4, 5, 6, 8]);
    const names = rng.shuffle(COSTS).slice(0, 4);
    // Two pass the limit, one each way; one is large in rupees but within it; one is small in both.
    const small = rng.step(20_000, 40_000, 1000);
    const big = rng.step(200_000, 400_000, 10_000);
    const over = () => limit + rng.int(1, 4);
    const under = () => limit - rng.int(1, 2);
    const flip = rng.bool() ? 1 : -1;
    const lines = [
      { std: small, pct: flip * over() },
      { std: small + rng.step(3000, 12_000, 1000), pct: -flip * over() },
      { std: big, pct: rng.pick([-1, 1]) * under() },
      { std: rng.step(50_000, 90_000, 1000), pct: rng.pick([-1, 1]) * (limit - 3 > 0 ? rng.int(1, limit - 3) : 1) },
    ].map((l) => ({ ...l, actual: l.std + (l.std * l.pct) / 100 }));
    if (!lines.every((l) => isWhole(l.actual))) return null;
    const order = rng.shuffle([0, 1, 2, 3]);
    const pick = (f: (l: (typeof lines)[number]) => boolean) => together(order.filter((i) => f(lines[i]!)).map((i) => names[i]!));
    const gap = (l: (typeof lines)[number]) => Math.abs(l.actual - l.std);
    const ranked = [...lines].sort((a, b) => gap(b) - gap(a));
    const correct = pick((l) => Math.abs(l.pct) > limit);
    const options = [
      err(pick((l) => l.pct > limit), 'Reported only the costs that went over.', 'A large saving also needs a reason: the standard may be loose, or quality may have been cut.', true),
      err(pick((l) => gap(l) >= gap(ranked[1]!)), 'Ranked the variances in rupees.', 'The rule here is a percentage of the standard cost of each item.'),
      err(pick((l) => l.pct > 0), 'Reported every adverse variance, however small.', 'Those within the limit are left alone.'),
      err(pick((l) => Math.abs(l.pct) > limit || l.std === big), 'Added the largest sum in rupees.', 'Its percentage is within the limit.'),
      err(pick((l) => l.pct < -limit), 'Reported only the savings.', 'A cost above the limit needs action first of all.'),
    ];
    const seen = new Set([correct]);
    const kept = options.filter((o) => (seen.has(o.value) ? false : (seen.add(o.value), true)));
    if (kept[0]?.key !== true || kept.length < 3) return null;
    return {
      text: `${pickFirm(rng)} manages by exception. A material is reported to the manager when its cost is more than ${limit}% away from standard, in either direction. Which materials are reported this month?`,
      tables: [table(['Material', 'Standard cost', 'Actual cost'], order.map((i) => [names[i]!, rupees(lines[i]!.std), rupees(lines[i]!.actual)]))],
      hints: ['Find each variance as a percentage of its standard cost.'],
      working: order.map((i) => ({ title: names[i]!, text: `${rupees(gap(lines[i]!))} ÷ ${rupees(lines[i]!.std)} = ${Math.abs(lines[i]!.pct)}%, ${lines[i]!.pct > 0 ? 'adverse' : 'favourable'}` })),
      explanation: `Only two pass the limit of ${limit}%: ${correct}. The others are left to the people in charge of the work.`,
      correct,
      errors: [kept[0], ...rng.shuffle(kept.slice(1)).slice(0, 2)],
    };
  },
  check: (q) => {
    const limit = percents(q)[0] ?? NaN;
    return together((q.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] as string).filter((m) => Math.abs(val(q, m, 2) / val(q, m, 1) - 1) > limit / 100 + 1e-9));
  },
});

// ---------------------------------------------------------------- one material: cost, usage, price

const costOne = varianceTemplate({
  id: 'C25.material-cost-variance',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), single(rng)];
    return {
      text: `${pickFirm(rng)} planned ${count(x.planned)} ${p.many} in ${pickMonth(rng)} and made ${count(x.units)}. The standard is ${x.per} kg of material for each, at ${rupees(x.sp)} a kg. The firm used ${count(x.used)} kg, for which it had paid ${rupees(x.used * x.ap)}. What is the material cost variance?`,
      hints: ['What should the units that were really made have cost?'],
      working: [
        { title: 'Standard cost of the output', text: `${count(x.units)} × ${x.per} × ${rupees(x.sp)} = ${rupees(x.standard * x.sp)}` },
        { title: 'Actual cost', text: rupees(x.used * x.ap) },
        { title: 'Variance', text: `${rupees(x.standard * x.sp)} against ${rupees(x.used * x.ap)}: ${way(x.v.cost)}` },
      ],
      explanation: `The output should have cost ${rupees(x.standard * x.sp)} and did cost ${rupees(x.used * x.ap)}, so the variance is ${way(x.v.cost)}.`,
      answer: x.v.cost,
      slips: [
        err(x.planned * x.per * x.sp - x.used * x.ap, 'Took the standard cost of the planned output.', 'The standard cost must be for the units actually made.', true),
        err(x.v.usage, 'Found the usage variance only.', 'The price paid also differs from the standard.'),
        err(x.v.price, 'Found the price variance only.', 'The quantity used also differs from the standard.'),
      ],
    };
  },
  check: (q) => {
    const [sp = NaN, paid = NaN] = amounts(q);
    return grab(q, /made ([\d,]+)\./) * grab(q, /is (\d+) kg/) * sp - paid;
  },
});

const usageOne = varianceTemplate({
  id: 'C25.material-usage-variance',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), single(rng)];
    return {
      text: `The standard for a line of ${p.many} is ${x.per} kg of material each, at ${rupees(x.sp)} a kg. In ${pickMonth(rng)}, ${count(x.units)} were made from ${count(x.used)} kg of material bought at ${rupees(x.ap)} a kg. What is the material usage variance?`,
      hints: ['How much material should this output have used?', 'Which price keeps the effect of buying out of this variance?'],
      working: [
        { title: 'Standard quantity for the output', text: `${count(x.units)} × ${x.per} = ${count(x.standard)} kg` },
        { title: `${x.used > x.standard ? 'Extra' : 'Saved'} quantity`, text: `${count(Math.abs(x.used - x.standard))} kg` },
        { title: 'At the standard price', text: `${count(Math.abs(x.used - x.standard))} × ${rupees(x.sp)} = ${way(x.v.usage)}` },
      ],
      explanation: `Usage is valued at the standard price, so that it shows only the effect of the quantity: ${way(x.v.usage)}.`,
      answer: x.v.usage,
      slips: [
        err((x.standard - x.used) * x.ap, 'Valued the quantity at the price paid.', 'Usage is valued at the standard price. The price paid belongs to the price variance.', true),
        err(x.v.cost, 'Found the whole cost variance.', 'It also holds the effect of the price paid.'),
        err(x.v.price, 'Found the price variance.', 'Usage compares quantities, not prices.'),
      ],
    };
  },
  check: (q) => (grab(q, /, ([\d,]+) were made/) * grab(q, /is (\d+) kg/) - grab(q, /from ([\d,]+) kg/)) * (amounts(q)[0] ?? NaN),
});

const priceOne = varianceTemplate({
  id: 'C25.price-variance-on-use',
  conceptId: 'c6',
  difficulty: 'easy',
  build(rng) {
    const [p, x] = [pickProduct(rng), single(rng)];
    return {
      text: `${pickFirm(rng)} used ${count(x.used)} kg of a material to make ${count(x.units)} ${p.many}. The material had cost ${rupees(x.used * x.ap)}. The standard is ${x.per} kg for each unit, at ${rupees(x.sp)} a kg. What is the material price variance?`,
      conventions: [PRICE_ON_USE],
      hints: ['What would the quantity used have cost at the standard price?'],
      working: [
        { title: 'Quantity used at the standard price', text: `${count(x.used)} × ${rupees(x.sp)} = ${rupees(x.used * x.sp)}` },
        { title: 'Price paid', text: rupees(x.used * x.ap) },
        { title: 'Variance', text: way(x.v.price) },
      ],
      explanation: `The same ${count(x.used)} kg are valued at both prices, so only the price makes the difference: ${way(x.v.price)}.`,
      answer: x.v.price,
      slips: [
        err(x.standard * (x.sp - x.ap), 'Used the standard quantity.', 'The price difference was met on every kilogram used.', true),
        err(x.v.cost, 'Compared the price paid with the standard cost of the output.', 'That is the whole cost variance, which also holds the effect of usage.'),
        err(x.v.usage, 'Found the usage variance.', 'The price variance compares two prices for the same quantity.'),
      ],
    };
  },
  check: (q) => {
    const [paid = NaN, sp = NaN] = amounts(q);
    return grab(q, /used ([\d,]+) kg/) * sp - paid;
  },
});

const pricePurchase = varianceTemplate({
  id: 'C25.price-variance-on-purchase',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [p, x] = [pickProduct(rng), single(rng)];
    const opening = rng.step(100, 600, 50);
    const bought = x.used + rng.pick([-1, 1, 1]) * rng.step(100, 600, 50);
    const closing = opening + bought - x.used;
    if (closing <= 0 || closing === opening) return null;
    const answer = bought * (x.sp - x.ap);
    return {
      text: `In ${pickMonth(rng)} ${pickFirm(rng)} made ${count(x.units)} ${p.many}, for which the standard is ${x.per} kg of material each at ${rupees(x.sp)} a kg. Stocks are kept at standard price. The month began with ${count(opening)} kg in stock and ended with ${count(closing)} kg, and ${count(x.used)} kg were used. The month’s purchases cost ${rupees(bought * x.ap)}. What is the material price variance?`,
      conventions: [PRICE_ON_PURCHASE],
      hints: ['Work back from the stocks and the use to the quantity bought.'],
      working: [
        { title: 'Quantity bought', text: `${count(x.used)} + ${count(closing)} − ${count(opening)} = ${count(bought)} kg` },
        { title: 'At the standard price', text: `${count(bought)} × ${rupees(x.sp)} = ${rupees(bought * x.sp)}` },
        { title: 'Variance', text: `${rupees(bought * x.sp)} against ${rupees(bought * x.ap)}: ${way(answer)}` },
      ],
      explanation: `The variance is taken on all ${count(bought)} kg bought, whether used or not: ${way(answer)}.`,
      answer,
      slips: [
        err(x.used * (x.sp - x.ap), 'Worked on the quantity used.', 'Here the variance is taken when the material is received, on the whole purchase.', true),
        err((x.used + opening - closing) * x.sp - bought * x.ap, 'Added the opening stock and took off the closing stock.', 'Bought = used + closing stock − opening stock.'),
        err(x.used * x.sp - bought * x.ap, 'Set the cost of purchases against the quantity used.', 'Both sides must be for the same quantity.'),
        err((bought + opening) * (x.sp - x.ap), 'Added the opening stock.', 'That stock was bought in an earlier month.'),
        err(closing * (x.sp - x.ap), 'Worked on the closing stock.', 'The variance is on all that was bought.'),
      ],
    };
  },
  check: (q) => {
    const [sp = NaN, paid = NaN] = amounts(q);
    return (grab(q, /and ([\d,]+) kg were used/) + grab(q, /ended with ([\d,]+)/) - grab(q, /began with ([\d,]+)/)) * sp - paid;
  },
});

const priceFifo = varianceTemplate({
  id: 'C25.price-variance-with-two-lots',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const sp = rng.int(30, 90);
    const diffs = rng.shuffle([-5, -4, -3, -2, 2, 3, 4, 5]);
    const [d0, d1] = [diffs[0] as number, diffs[1] as number];
    const opening = rng.step(200, 900, 50);
    const bought = rng.step(1000, 3000, 100);
    const closing = rng.step(100, 700, 50);
    const used = opening + bought - closing;
    const later = used - opening;
    const answer = -(opening * d0 + later * d1);
    if (closing >= bought || answer === 0) return null;
    return {
      text: `${pickFirm(rng)} began a month with ${count(opening)} kg of a material that had cost ${rupees(sp + d0)} a kg. It bought ${count(bought)} kg more at ${rupees(sp + d1)} a kg, and had ${count(closing)} kg left at the end. The standard price is ${rupees(sp)} a kg. What is the material price variance?`,
      conventions: [PRICE_ON_USE, 'Material is issued first in, first out, at the price paid.'],
      hints: ['How many kilograms were used from each lot?'],
      working: [
        { title: 'From the opening stock', text: `${count(opening)} × (${rupees(sp)} − ${rupees(sp + d0)}) = ${way(-opening * d0)}` },
        { title: 'From the purchase', text: `${count(bought)} − ${count(closing)} = ${count(later)} kg; ${count(later)} × (${rupees(sp)} − ${rupees(sp + d1)}) = ${way(-later * d1)}` },
        { title: 'Together', text: way(answer) },
      ],
      explanation: `${count(used)} kg were used: all of the opening stock and ${count(later)} kg of the purchase. Each lot has its own price, and together they give ${way(answer)}.`,
      answer,
      slips: [
        err(-used * d1, 'Took all the material used at the new price.', 'Under first in, first out, the opening stock was used first.', true),
        err(-(opening * d0 + bought * d1), 'Counted the whole purchase as used.', `${count(closing)} kg of it are still in stock.`),
        err(-bought * d1, 'Worked on the quantity bought.', 'Here the variance is on the quantity used.'),
        err(-later * d1, 'Left out the opening stock.', 'It was used in the month and its price also differs from standard.'),
        err(-used * d0, 'Took all the material used at the old price.', 'The opening stock was not enough for the whole month.'),
      ],
    };
  },
  check: (q) => {
    const [p0 = NaN, p1 = NaN, sp = NaN] = amounts(q);
    const [open, buy, close] = [grab(q, /with ([\d,]+) kg/), grab(q, /bought ([\d,]+) kg/), grab(q, /had ([\d,]+) kg left/)];
    // Everything handled less what is left, each at its own difference from the standard price.
    return open * (sp - p0) + buy * (sp - p1) - close * (sp - p1);
  },
});

// ---------------------------------------------------------------- working back

const paidBack = figureTemplate({
  id: 'C25.amount-paid-worked-back',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const x = single(rng);
    const paid = x.used * x.ap;
    return {
      text: `The books of ${pickFirm(rng)} show a material cost variance of ${way(x.v.cost)} and a usage variance of ${way(x.v.usage)}. The firm used ${count(x.used)} kg, and the standard price is ${rupees(x.sp)} a kg. How much did it pay for the material used?`,
      conventions: [PRICE_ON_USE],
      hints: ['Find the price variance first.'],
      working: [
        { title: 'Price variance', text: `Cost variance less usage variance: ${way(x.v.price)}` },
        { title: 'Quantity used at the standard price', text: `${count(x.used)} × ${rupees(x.sp)} = ${rupees(x.used * x.sp)}` },
        { title: 'Amount paid', text: `${rupees(x.used * x.sp)} ${x.v.price > 0 ? '−' : '+'} ${rupees(Math.abs(x.v.price))} = ${rupees(paid)}` },
      ],
      explanation: `The price variance is ${way(x.v.price)}, so the firm paid ${x.v.price > 0 ? 'less' : 'more'} than the ${rupees(x.used * x.sp)} at standard: ${rupees(paid)}.`,
      answer: paid,
      errors: [
        err(x.used * x.sp + x.v.price, 'Moved the price variance the wrong way.', `The price variance is ${side(x.v.price)}, so the amount paid is ${x.v.price > 0 ? 'below' : 'above'} standard.`, true),
        err(x.used * x.sp - x.v.cost, 'Used the whole cost variance.', 'Part of it comes from the quantity used.'),
        err(x.used * x.sp - (x.v.cost + x.v.usage), 'Added the usage variance to the cost variance.', 'Price = cost − usage, each with its own sign.'),
        err(x.used * x.sp, 'Took the standard cost of the quantity used.', 'There is a price variance, so the price paid is not the standard one.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, usage = NaN] = signedIn(q);
    return grab(q, /used ([\d,]+) kg/) * grab(q, /standard price is ₹ ([\d,]+)/) + usage - cost;
  },
});

const quantityBack = figureTemplate({
  id: 'C25.quantity-used-worked-back',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [p, x] = [pickProduct(rng), single(rng)];
    return {
      text: `${pickFirm(rng)} made ${count(x.units)} ${p.many}. The standard is ${x.per} kg of material for each, at ${rupees(x.sp)} a kg. The month’s report shows a material cost variance of ${way(x.v.cost)}, of which ${way(x.v.price)} comes from price. How many kilograms were used?`,
      conventions: [PRICE_ON_USE],
      hints: ['What is the usage variance?', 'How many kilograms at the standard price does it stand for?'],
      working: [
        { title: 'Usage variance', text: `Cost variance less price variance: ${way(x.v.usage)}` },
        { title: 'In kilograms', text: `${rupees(Math.abs(x.v.usage))} ÷ ${rupees(x.sp)} = ${count(Math.abs(x.used - x.standard))} kg ${x.used > x.standard ? 'too many' : 'saved'}` },
        { title: 'Quantity used', text: `${count(x.units)} × ${x.per} = ${count(x.standard)} kg; ${count(x.standard)} ${x.used > x.standard ? '+' : '−'} ${count(Math.abs(x.used - x.standard))} = ${count(x.used)} kg` },
      ],
      explanation: `The standard quantity for the output is ${count(x.standard)} kg, and a usage variance of ${way(x.v.usage)} means ${count(x.used)} kg were used.`,
      answer: x.used,
      errors: [
        err(2 * x.standard - x.used, 'Moved the quantity the wrong way.', `The usage variance is ${side(x.v.usage)}, so the quantity used is ${x.v.usage > 0 ? 'below' : 'above'} the standard.`, true),
        err(x.standard - x.v.cost / x.sp, 'Turned the whole cost variance into kilograms.', 'Part of it comes from the price.'),
        err(x.standard - x.v.price / x.sp, 'Turned the price variance into kilograms.', 'Only the usage variance stands for a quantity.'),
        err(x.standard, 'Gave the standard quantity.', 'There is a usage variance, so the quantity used was different.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, price = NaN] = signedIn(q);
    return grab(q, /made ([\d,]+)/) * grab(q, /is (\d+) kg/) - (cost - price) / grab(q, /at ₹ ([\d,]+) a kg/);
  },
});

const usageFromPrice = varianceTemplate({
  id: 'C25.usage-from-a-change-in-price',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const pct = rng.pick([-10, -5, -4, 4, 5, 8, 10, 12, 20]);
    const atStandard = rng.step(50_000, 200_000, 1000);
    const paid = (atStandard * (100 + pct)) / 100;
    const units = rng.step(500, 2000, 100);
    const each = rng.int(30, 160);
    const standard = units * each;
    const answer = standard - atStandard;
    if (!isWhole(paid) || Math.abs(answer) < 1500 || Math.abs(answer) > 0.25 * standard) return null;
    return {
      text: `${pickFirm(rng)} made ${count(units)} ${pickProduct(rng).many}, with a standard material cost of ${rupees(each)} each. The material used cost ${rupees(paid)}. All of it was bought at ${Math.abs(pct)}% ${pct > 0 ? 'above' : 'below'} the standard price. What is the material usage variance?`,
      conventions: [PRICE_ON_USE],
      hints: ['What would the material used have cost at the standard price?', `The amount paid is ${100 + pct}% of it.`],
      working: [
        { title: 'Material used, at the standard price', text: `${rupees(paid)} ÷ ${100 + pct}% = ${rupees(atStandard)}` },
        { title: 'Standard cost of the output', text: `${count(units)} × ${rupees(each)} = ${rupees(standard)}` },
        { title: 'Usage variance', text: `${rupees(standard)} against ${rupees(atStandard)}: ${way(answer)}` },
      ],
      explanation: `Once the effect of price is taken out, the material used stands at ${rupees(atStandard)}. The output should have used ${rupees(standard)}, so usage is ${way(answer)}.`,
      answer,
      slips: [
        err(standard - (paid * (100 - pct)) / 100, 'Took the percentage off the amount paid.', 'The percentage is of the standard price, so divide the amount paid.', true),
        err(standard - paid, 'Compared with the amount paid.', 'That is the cost variance. The effect of price must come out first.'),
        err(atStandard - paid, 'Found the price variance.', 'Usage compares the standard cost of the output with the material used at the standard price.'),
      ],
    };
  },
  check: (q) => {
    const [each = NaN, paid = NaN] = amounts(q);
    const pct = (percents(q)[0] ?? NaN) * (q.prompt.text.includes('above the standard') ? 1 : -1);
    return grab(q, /made ([\d,]+)/) * each - (paid * 100) / (100 + pct);
  },
});

// ---------------------------------------------------------------- several materials

const usageTwo = varianceTemplate({
  id: 'C25.usage-of-two-materials',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const units = rng.step(200, 900, 20);
    const names = rng.pick([['Steel', 'Paint'], ['Cloth', 'Lining'], ['Wood', 'Glue'], ['Copper', 'Plastic'], ['Leather', 'Rubber']] as const);
    const per = [rng.int(2, 7), rng.int(1, 4)];
    const sp = [rng.int(20, 60), rng.int(65, 130)];
    const ap = sp.map((p) => p + rng.pick([-3, -2, 2, 3, 4]));
    const diff = [rng.pick([-1, 1]) * rng.int(10, 60), rng.pick([-1, 1]) * rng.int(10, 60)];
    const lines = names.map((_, i) => ({ standard: units * per[i]!, standardPrice: sp[i]!, actual: units * per[i]! + diff[i]!, actualPrice: ap[i]! }));
    const v = costVariances(lines);
    const each = lines.map((l) => (l.standard - l.actual) * l.standardPrice);
    if (v.usage === 0) return null;
    return {
      text: `${pickFirm(rng)} makes a product from two materials that cannot replace each other. In ${pickMonth(rng)} it made ${count(units)} units. What is the total material usage variance?`,
      tables: [table(['Material', 'Standard per unit (kg)', 'Standard price a kg', 'Quantity used (kg)', 'Price paid a kg'], lines.map((l, i) => [names[i]!, String(per[i]), rupees(l.standardPrice), count(l.actual), rupees(l.actualPrice)]))],
      hints: ['Find the standard quantity of each material for the units made.', 'Set a favourable variance off against an adverse one.'],
      working: [
        ...lines.map((l, i) => ({ title: names[i]!, text: `(${count(l.standard)} − ${count(l.actual)}) × ${rupees(l.standardPrice)} = ${way(each[i]!)}` })),
        { title: 'Together', text: way(v.usage) },
      ],
      explanation: `Each material is taken at its own standard price. Together the two come to ${way(v.usage)}.`,
      answer: v.usage,
      slips: [
        err(sum(lines.map((l) => (l.standard - l.actual) * l.actualPrice)), 'Valued the quantities at the prices paid.', 'Usage is valued at standard prices.', true),
        err(v.cost, 'Found the cost variance.', 'It also holds the effect of the prices paid.'),
        err(each[0]! - each[1]!, `Took the variance of ${names[1]} the wrong way.`, 'Check for each material whether more or less than the standard was used.'),
        err(each[0]!, `Counted ${names[0]} only.`, 'The total is for both materials.'),
        err(v.price, 'Found the price variance.', 'Usage compares quantities.'),
      ],
    };
  },
  check: (q) => {
    const units = grab(q, /made ([\d,]+) units/);
    return sum((q.prompt.tables?.[0]?.rows ?? []).map(([m = '']) => units * val(q, m, 1) * val(q, m, 2) - val(q, m, 3) * val(q, m, 2)));
  },
});

const TOTAL_LOSS = (loss: number) => `A normal loss of ${loss}% of input is expected.`;

const revisedQuantity = figureTemplate({
  id: 'C25.quantity-in-the-standard-mix',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const b = blend(rng, 3);
    if (b === null) return null;
    const i = rng.int(0, 2);
    const m = b.names[i]!.toLowerCase();
    const share = b.shares[i]!;
    return {
      text: `${pickFirm(rng)} mixes three materials to make ${b.product}. The output of the month was ${count(b.output)} kg. For the mix variance, the quantity of ${m} used is compared with a revised standard quantity. How many kilograms is that?`,
      tables: [blendTable(b, false)],
      conventions: [TOTAL_LOSS(b.loss), MIX_METHOD],
      hints: ['How many kilograms were used in all?', 'What part of them should have been this material?'],
      working: [
        { title: 'Total used', text: `${b.used.map(count).join(' + ')} = ${count(b.input)} kg` },
        { title: `Share of ${m}`, text: `${count(b.input)} × ${share}% = ${count(b.rsq[i]!)} kg` },
      ],
      explanation: `The revised standard keeps the total used, ${count(b.input)} kg, and splits it in the standard mix. The share of ${m} is ${count(b.rsq[i]!)} kg. The output is not needed for this step.`,
      answer: b.rsq[i]!,
      errors: [
        err(b.sq[i]!, 'Gave the standard quantity for the output.', 'That is used for the usage and yield variances. The mix variance keeps the total quantity used.', true),
        err((b.output * share) / 100, 'Split the output in the standard mix.', 'The mix is a mix of inputs.'),
        err(b.used[i]!, 'Gave the quantity used.', 'That is the figure it is compared with.'),
        err(2 * b.rsq[i]! - b.used[i]!, 'Moved the difference the wrong way.', 'Take the share of the total used.'),
        err(b.input / 3, 'Split the total into three equal parts.', 'The standard mix gives the shares.'),
      ],
    };
  },
  check: (q) => {
    const name = /quantity of (.+?) used/.exec(q.prompt.text)?.[1] ?? '';
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const line = rows.find((r) => r[0]?.toLowerCase() === name)?.[0] ?? '';
    return (sum(rows.map((r) => val(q, r[0] as string, 3))) * val(q, line, 1)) / 100;
  },
});

const mixOf = (k: 2 | 3, id: string, difficulty: 'medium' | 'complex') =>
  varianceTemplate({
    id,
    conceptId: 'c7',
    difficulty,
    build(rng) {
      const b = blend(rng, k);
      if (b === null) return null;
      const v = costVariances(b.names.map((_, i) => ({ standard: b.sq[i]!, standardPrice: b.sp[i]!, actual: b.used[i]!, actualPrice: b.ap[i]! })));
      return {
        text: `${pickFirm(rng)} makes ${b.product} by mixing ${k === 2 ? 'two' : 'three'} materials. The month’s output was ${count(b.output)} kg. What is the material mix variance?`,
        tables: [blendTable(b, true)],
        conventions: [TOTAL_LOSS(b.loss), MIX_METHOD],
        hints: ['Split the total quantity used in the standard mix.', 'Which prices keep the effect of buying out of it?'],
        working: [
          { title: 'Total used in the standard mix', text: `${count(b.input)} kg: ${b.rsq.map(count).join(', ')}` },
          { title: 'At standard prices', text: `${b.rsq.map((x, i) => `${count(x)} × ${rupees(b.sp[i]!)}`).join(' + ')} = ${rupees(dot(b.rsq, b.sp))}` },
          { title: 'Actual mix at standard prices', text: `${b.used.map((x, i) => `${count(x)} × ${rupees(b.sp[i]!)}`).join(' + ')} = ${rupees(dot(b.used, b.sp))}` },
          { title: 'Mix variance', text: way(v.mix) },
        ],
        explanation: `The mix used is ${v.mix > 0 ? 'cheaper' : 'dearer'} than the standard mix of the same ${count(b.input)} kg by ${rupees(Math.abs(v.mix))}, so the variance is ${side(v.mix)}.`,
        answer: v.mix,
        slips: [
          err(v.usage, 'Compared with the standard quantities for the output.', 'That gives the usage variance, which holds the yield as well as the mix.', true),
          err(dot(b.rsq, b.ap) - dot(b.used, b.ap), 'Valued the mix at the prices paid.', 'Mix is valued at standard prices.'),
          err(dot(b.rsq, b.sp) - dot(b.used, b.ap), 'Valued the quantities used at the prices paid.', 'That adds the price variance to the mix variance.'),
          err(v.yield, 'Found the yield variance.', 'Yield compares the standard for the output with the standard mix of what was used.'),
        ],
      };
    },
    check: (q) => {
      const b = readBlend(q);
      const input = sum(b.map((x) => x.used));
      return sum(b.map((x) => (input * x.share - x.used) * x.sp));
    },
  });

// ---------------------------------------------------------------- yield

const yieldOne = varianceTemplate({
  id: 'C25.yield-from-the-loss',
  conceptId: 'c8',
  difficulty: 'medium',
  build(rng) {
    const loss = rng.pick([5, 10, 20, 25]);
    const input = rng.step(1000, 5000, 200);
    const batch = 100 * rng.int(30, 90);
    const need = input + rng.pick([-1, 1]) * rng.step(20, 120, 20);
    const output = (need * (100 - loss)) / 100;
    const answer = ((need - input) * batch) / 100;
    if (!isWhole(output) || output > 0.98 * input) return null;
    return {
      text: `In a process of ${pickFirm(rng)}, 100 kg of mixed material has a standard cost of ${rupees(batch)} and should give ${100 - loss} kg of output. In ${pickMonth(rng)}, ${count(input)} kg of material gave ${count(output)} kg of output. What is the material yield variance?`,
      conventions: [YIELD_METHOD],
      hints: ['How much output should this input have given?', 'What does a kilogram of output cost at standard?'],
      working: [
        { title: 'Standard output of the input', text: `${count(input)} × ${100 - loss}% = ${count((input * (100 - loss)) / 100)} kg` },
        { title: `Output ${output > (input * (100 - loss)) / 100 ? 'gained' : 'lost'}`, text: `${count(Math.abs(output - (input * (100 - loss)) / 100))} kg` },
        { title: 'At the standard cost of output', text: `${count(Math.abs(output - (input * (100 - loss)) / 100))} × ${rupees(batch)} ÷ ${100 - loss} = ${way(answer)}` },
      ],
      explanation: `A kilogram of output carries the cost of the normal loss too. Valued so, the yield variance is ${way(answer)}. In terms of input: ${count(need)} kg should have been enough, and ${count(input)} kg were used.`,
      answer,
      slips: [
        err(((output - (input * (100 - loss)) / 100) * batch) / 100, 'Valued the output at the cost of a kilogram of input.', `${rupees(batch)} is the cost of ${100 - loss} kg of output, not of 100 kg.`, true),
        err(((output - input) * batch) / 100, 'Took the whole loss as a variance.', `A loss of ${loss}% is normal and is part of the standard.`),
        err(((need - input) * batch) / (100 - loss), 'Valued a difference in input at the cost of output.', 'Kilograms of input go with the cost of input, and kilograms of output with the cost of output.'),
      ],
    };
  },
  check: (q) => (grab(q, /gave ([\d,]+) kg/) - (grab(q, /, ([\d,]+) kg of material gave/) * grab(q, /should give (\d+) kg/)) / 100) * ((amounts(q)[0] ?? NaN) / grab(q, /should give (\d+) kg/)),
});

const yieldThree = varianceTemplate({
  id: 'C25.yield-of-a-mix',
  conceptId: 'c8',
  difficulty: 'complex',
  build(rng) {
    const b = blend(rng, rng.pick([2, 3] as const));
    if (b === null) return null;
    const v = costVariances(b.names.map((_, i) => ({ standard: b.sq[i]!, standardPrice: b.sp[i]!, actual: b.used[i]!, actualPrice: b.ap[i]! })));
    const need = sum(b.sq);
    return {
      text: `${pickFirm(rng)} makes ${b.product} by mixing the materials below. The month’s output was ${count(b.output)} kg. What is the material yield variance?`,
      tables: [blendTable(b, true)],
      conventions: [TOTAL_LOSS(b.loss), YIELD_METHOD],
      hints: ['How much input should the output have needed?', 'What does a kilogram of the standard mix cost?'],
      working: [
        { title: 'Standard input for the output', text: `${count(b.output)} ÷ ${100 - b.loss}% = ${count(need)} kg` },
        { title: 'Actual input', text: `${count(b.input)} kg` },
        { title: '100 kg of the standard mix', text: `${b.shares.map((s, i) => `${s} × ${rupees(b.sp[i]!)}`).join(' + ')} = ${rupees(dot(b.shares, b.sp))}` },
        { title: 'Yield variance', text: `${count(Math.abs(need - b.input))} kg × ${rupees(dot(b.shares, b.sp))} ÷ 100 = ${way(v.yield)}` },
      ],
      explanation: `The output should have needed ${count(need)} kg and took ${count(b.input)} kg. At the cost of the standard mix the variance is ${way(v.yield)}. The prices paid do not enter.`,
      answer: v.yield,
      slips: [
        err(v.usage, 'Gave the whole usage variance.', 'It also holds the effect of the mix.', true),
        err(((need - b.input) * (100 - b.loss) * dot(b.shares, b.sp)) / 10_000, 'Valued the output gained or lost at the cost of input.', 'A kilogram of output costs more than a kilogram of input, as it carries the normal loss.'),
        err(((need - b.input) * dot(b.shares, b.ap)) / 100, 'Used the prices paid.', 'Yield is valued at standard prices.'),
        err(v.mix, 'Found the mix variance.', 'Mix compares two mixes of the same total.'),
        err(((b.output - b.input) * dot(b.shares, b.sp)) / 100, 'Took the whole loss as a variance.', `A loss of ${b.loss}% is normal.`),
      ],
    };
  },
  check: (q) => {
    const b = readBlend(q);
    const need = grab(q, /output was ([\d,]+) kg/) / (1 - (/(\d+)% of input/.exec(q.conventions.join(' '))?.[1] as unknown as number) / 100);
    return (need - sum(b.map((x) => x.used))) * sum(b.map((x) => x.share * x.sp));
  },
});

const yieldMissing = varianceTemplate({
  id: 'C25.yield-from-the-other-variances',
  conceptId: 'c8',
  difficulty: 'complex',
  build(rng) {
    const units = rng.step(500, 2000, 100);
    const each = rng.int(40, 160);
    const [price, mix, answer] = [0, 1, 2].map(() => rng.pick([-1, 1]) * rng.step(400, 6000, 100)) as [number, number, number];
    const paid = units * each - price - mix - answer;
    const mixes = pickProduct(rng).many;
    return {
      text: `The standard material cost of ${mixes} is ${rupees(each)} a unit. In ${pickMonth(rng)} ${pickFirm(rng)} made ${count(units)} units, and the materials used cost ${rupees(paid)}. The price variance was ${way(price)} and the mix variance ${way(mix)}. What was the yield variance?`,
      conventions: [PRICE_ON_USE],
      hints: ['Find the cost variance first.', 'Cost = price + mix + yield, each with its own sign.'],
      working: [
        { title: 'Cost variance', text: `${count(units)} × ${rupees(each)} = ${rupees(units * each)}, against ${rupees(paid)}: ${price + mix + answer === 0 ? 'nil' : way(price + mix + answer)}` },
        { title: 'Usage variance', text: `Cost less price: ${mix + answer === 0 ? 'nil' : way(mix + answer)}` },
        { title: 'Yield variance', text: `Usage less mix: ${way(answer)}` },
      ],
      explanation: `Price, mix and yield add up to the cost variance. What is left for yield is ${way(answer)}.`,
      answer,
      slips: [
        err(answer + 2 * price, 'Added the price variance instead of taking it off.', 'Take it off with its own sign: an adverse variance is a minus figure.', true),
        err(answer + mix, 'Stopped at the usage variance.', 'The mix variance is a part of it and must come off.'),
        err(answer + 2 * mix, 'Added the mix variance instead of taking it off.', 'Take it off with its own sign.'),
        err(answer + price, 'Left out the price variance.', 'Mix and yield make up usage only, and not the whole cost variance.'),
        err(answer + price + mix, 'Gave the whole cost variance.', 'Price and mix are parts of it.'),
      ],
    };
  },
  check: (q) => {
    const [each = NaN, paid = NaN] = amounts(q);
    return grab(q, /made ([\d,]+) units/) * each - paid - sum(signedIn(q));
  },
});

export const figureTemplates: Template[] = [
  standardPrice, allowance, exceptions, costOne, usageOne, priceOne, pricePurchase, priceFifo, paidBack, quantityBack, usageFromPrice, usageTwo,
  revisedQuantity, mixOf(2, 'C25.mix-of-two-materials', 'medium'), mixOf(3, 'C25.mix-of-three-materials', 'complex'), yieldOne, yieldThree, yieldMissing,
].map(twoMarks);

