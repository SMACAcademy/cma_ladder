/**
 * K28 figure templates: the part of a price, a usage or a sales variance that comes from an outdated plan, and the part
 * for which somebody in the firm can answer.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { planningOperating } from '@/engine/strategic/planningOperating';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, count, err, figureTemplate, grab, percents, pickMonth, rupees, sum, val } from '../C/costing.shared';
import { SALES_FLIP, anyKey, pickMaker, signOf, signedIn, signedTemplate, twoMarks, way } from './K27.shared';

const GOODS = [
  { goods: 'steel hinges', material: 'steel' }, { goods: 'cotton towels', material: 'yarn' }, { goods: 'candles', material: 'wax' }, { goods: 'brass bells', material: 'brass' },
  { goods: 'cane baskets', material: 'cane' }, { goods: 'soap', material: 'oil' }, { goods: 'copper bowls', material: 'copper' }, { goods: 'woollen caps', material: 'wool' },
] as const;
const AT_ORIGINAL = 'Usage is valued at the original standard price, in the planning part and in the operating part.';
const kg = (n: number) => `${count(n)} kg`;

// ---------------------------------------------------------------- price and rate (c2)

const buyersPart = signedTemplate({
  id: 'K28.price-part-for-the-buyer',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const g = rng.pick(GOODS);
    const plan = rng.step(40, 180, 10);
    const fair = plan + signOf(rng) * rng.int(2, 9);
    const paid = fair + signOf(rng) * rng.int(2, 9);
    const used = rng.step(1000, 6000, 100);
    const x = planningOperating({ quantity: used, price: plan }, { quantity: used, price: fair }, { quantity: used, price: paid });
    if (x.price.total === 0) return null;
    return {
      text: `The standard price of ${g.material} at ${pickMaker(rng)} is ${rupees(plan)} a kg. In ${pickMonth(rng)} the world price moved, and every buyer in the trade had to pay about ${rupees(fair)}. The firm bought and used ${kg(used)} at ${rupees(paid)}. For which part of the price variance can the **buyer** answer?`,
      hints: ['Against which price should this month’s buying be measured?'],
      working: [
        { title: 'Planning part', text: `(${rupees(plan)} − ${rupees(fair)}) × ${count(used)} = ${way(x.price.planning)}` },
        { title: 'Operating part', text: `(${rupees(fair)} − ${rupees(paid)}) × ${count(used)} = ${way(x.price.operating)}` },
      ],
      explanation: `The buyer paid ${rupees(paid)} in a market of ${rupees(fair)}: ${way(x.price.operating)}. The other part of the price variance, ${way(x.price.planning)}, comes from a plan that the market has overtaken.`,
      answer: x.price.operating,
      slips: [
        err(x.price.total, 'Measured the buyer against the old price.', 'Nobody could buy at the old price, or had to pay it. Compare with the market of this month.', true),
        err(x.price.planning, 'Gave the planning part.', 'It shows how wrong the plan was, not how good the buying was.'),
        err((plan + paid - 2 * fair) * used, 'Took the planning part off in the wrong direction.', 'The two parts add up to the price variance.'),
      ],
    };
  },
  check: (q) => {
    const [, fair = NaN, paid = NaN] = amounts(q);
    return (fair - paid) * grab(q, /used ([\d,]+) kg/);
  },
});

const midMonth = signedTemplate({
  id: 'K28.a-new-rate-in-mid-month',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const old = rng.step(80, 160, 10);
    const rise = rng.pick([5, 10]);
    const next = (old * (100 + rise)) / 100;
    const paid = next + signOf(rng) * rng.int(3, 12);
    const [before, after] = [rng.step(400, 1500, 50), rng.step(400, 1500, 50)];
    const answer = (next - paid) * after;
    if (!isWhole(next) || paid === old || before === after) return null;
    return {
      text: `The standard wage at ${pickMaker(rng)} is ${rupees(old)} an hour. From the 16th of ${pickMonth(rng)} a new agreement for the whole trade raised wages by ${rise}%. In the first half of the month ${count(before)} hours were paid at ${rupees(old)}, and in the second half ${count(after)} hours at ${rupees(paid)} on average. What is the **operating** labour rate variance of the month?`,
      conventions: ['The standard is revised from the day on which the agreement began.'],
      hints: ['What should an hour have cost in each half of the month?'],
      working: [
        { title: 'Revised rate', text: `${rupees(old)} + ${rise}% = ${rupees(next)}, from the 16th` },
        { title: 'First half', text: 'Paid at the standard: nil' },
        { title: 'Second half', text: `(${rupees(next)} − ${rupees(paid)}) × ${count(after)} = ${way(answer)}` },
      ],
      explanation: `The agreement explains the rise to ${rupees(next)}. That the firm paid ${rupees(paid)} is its own doing: ${way(answer)}. The first half of the month has no variance.`,
      answer,
      slips: [
        err((old - paid) * after, 'Kept the old rate for the second half.', 'It holds the rise that the agreement brought. That is the planning part.', true),
        err((old - next) * after, 'Gave the planning variance.', 'It shows the effect of the agreement, and not what the firm made of it.'),
        err((next - paid) * (before + after), 'Took the hours of the whole month.', 'In the first half the old rate was in force, and it was paid.'),
        err(next * (before + after) - old * before - paid * after, 'Revised the rate for the whole month.', 'The agreement began on the 16th. Before that the old standard was right.'),
      ],
    };
  },
  check: (q) => {
    const [old = NaN, , paid = NaN] = amounts(q);
    return (old * (1 + (percents(q)[0] ?? NaN) / 100) - paid) * grab(q, /second half ([\d,]+) hours/);
  },
});

const abroad = signedTemplate({
  id: 'K28.buying-in-dollars',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const g = rng.pick(GOODS);
    const [plan, was] = [rng.pick([2, 2.5, 3, 4, 5, 6, 8]), rng.int(80, 88)];
    const now = was + signOf(rng) * rng.int(2, 7);
    const paid = plan + signOf(rng) * rng.pick([0.1, 0.2, 0.25, 0.4, 0.5]);
    const used = rng.step(1000, 6000, 200);
    const [currency, buying] = [plan * (was - now) * used, (plan - paid) * now * used];
    const answer = Math.round(buying);
    if (![buying, currency, (plan - paid) * was * used].every((x) => isWhole(x))) return null;
    return {
      text: `${pickMaker(rng)} buys ${g.material} abroad. The standard price is $ ${toDecimals(plan, 2)} a kg at an exchange rate of ₹ ${was} for a dollar. In ${pickMonth(rng)} a dollar cost ₹ ${now}, and ${kg(used)} were bought and used at $ ${toDecimals(paid, 2)}. The world price in dollars had not changed. What is the **operating** price variance, for which the buyer answers?`,
      conventions: ['The buyer has no say in the exchange rate and pays at once. The operating part is valued at the exchange rate of the month.'],
      hints: ['What would the standard price in dollars have cost at this month’s exchange rate?'],
      working: [
        { title: 'Revised standard price', text: `$ ${toDecimals(plan, 2)} × ₹ ${now}` },
        { title: 'Operating part', text: `($ ${toDecimals(plan, 2)} − $ ${toDecimals(paid, 2)}) × ₹ ${now} × ${count(used)} = ${way(answer)}` },
        { title: 'Planning part', text: `$ ${toDecimals(plan, 2)} × (₹ ${was} − ₹ ${now}) × ${count(used)} = ${way(currency)}` },
      ],
      explanation: `The buyer paid $ ${toDecimals(paid, 2)} where $ ${toDecimals(plan, 2)} was the usual price: ${way(answer)}. The exchange rate brought another ${way(currency)}, which belongs to the plan or to whoever covers currency risks.`,
      answer,
      slips: [
        err(Math.round(currency + buying), 'Gave the whole price variance.', 'It holds the change of the exchange rate as well.', true),
        err(Math.round(currency), 'Gave the part of the exchange rate.', 'The buyer has no say in it.'),
        err(Math.round((plan - paid) * was * used), 'Valued the dollars at the planned exchange rate.', 'The firm had to buy its dollars at this month’s rate.'),
      ],
    };
  },
  check: (q) => {
    const [plan = NaN, paid = NaN] = [...q.prompt.text.matchAll(/\$ (\d+\.\d\d)/g)].map((m) => Number(m[1]));
    return Math.round((plan - paid) * grab(q, /dollar cost ₹ (\d+)/) * grab(q, /and ([\d,]+) kg were/));
  },
});

const byIndex = signedTemplate({
  id: 'K28.a-price-that-follows-an-index',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const g = rng.pick(GOODS);
    const base = rng.pick([120, 125, 150, 160, 180, 200, 240]);
    const now = base + signOf(rng) * rng.step(6, 30, 3);
    const plan = rng.step(40, 200, 10);
    const fair = (plan * now) / base;
    if (!isWhole(fair)) return null;
    const paid = fair + signOf(rng) * rng.int(1, 5);
    const used = rng.step(1000, 6000, 100);
    const answer = (plan - fair) * used;
    const points = (plan * (base - now) * used) / 100;
    if (paid === plan || !isWhole(points)) return null;
    return {
      text: `${pickMaker(rng)} set the standard price of ${g.material} at ${rupees(plan)} a kg when the price index of the trade stood at ${base}. In ${pickMonth(rng)} the index stood at ${now}. The firm bought and used ${kg(used)} at ${rupees(paid)}. How much of the price variance is a **planning** variance?`,
      conventions: ['The standard price is revised in proportion to the index.'],
      hints: ['By which share of itself has the index moved?', 'Revise the standard price first.'],
      working: [
        { title: 'Revised price', text: `${rupees(plan)} × ${now} ÷ ${base} = ${rupees(fair)}` },
        { title: 'Planning part', text: `(${rupees(plan)} − ${rupees(fair)}) × ${count(used)} = ${way(answer)}` },
        { title: 'Operating part', text: `(${rupees(fair)} − ${rupees(paid)}) × ${count(used)} = ${way((fair - paid) * used)}` },
      ],
      explanation: `With the index at ${now} in place of ${base}, a fair price was ${rupees(fair)}. The plan was out by ${way(answer)}. Only the rest says something about the buyer.`,
      answer,
      slips: [
        err((plan - paid) * used, 'Gave the whole price variance.', 'It also holds what the buyer did better or worse than the market.', true),
        err(points, 'Read the change in index points as a percentage.', `The index moved from ${base}, not from 100.`),
        err((fair - paid) * used, 'Gave the operating part.', 'It compares the price paid with the revised price.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) - ((amounts(q)[0] ?? NaN) * grab(q, /index stood at (\d+)\. The firm/)) / grab(q, /trade stood at (\d+)/)) * grab(q, /used ([\d,]+) kg/),
});

const workedBack = figureTemplate({
  id: 'K28.price-paid-from-the-two-parts',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = rng.pick(GOODS);
    const plan = rng.step(120, 300, 10);
    const move = signOf(rng) * rng.step(10, 30, 5);
    const fair = plan + move;
    const d = signOf(rng) * rng.int(4, 9);
    const used = rng.step(1000, 6000, 100);
    const answer = fair - d;
    return {
      text: `The standard price of ${g.material} at ${pickMaker(rng)} was ${rupees(plan)} a kg. After the month it was revised to ${rupees(fair)}, the market price of that time. The report shows a planning price variance of ${way(-move * used)} and an operating price variance of ${way(d * used)}. What did the firm **pay** for a kg?`,
      conventions: ['Both parts are taken on the quantity that was bought and used.'],
      hints: ['The planning part tells you how much was bought.', 'Then turn the operating part into rupees a kg.'],
      working: [
        { title: 'Quantity', text: `${rupees(Math.abs(move * used))} ÷ ${rupees(Math.abs(move))} = ${kg(used)}` },
        { title: 'Operating part a kg', text: `${rupees(Math.abs(d * used))} ÷ ${count(used)} = ${rupees(Math.abs(d))} ${d > 0 ? 'below' : 'above'} the revised price` },
        { title: 'Price paid', text: `${rupees(fair)} ${d > 0 ? '−' : '+'} ${rupees(Math.abs(d))} = ${rupees(answer)}` },
      ],
      explanation: `${kg(used)} were bought. The operating part is ${d > 0 ? 'favourable, so the firm paid less' : 'adverse, so the firm paid more'} than the market price of ${rupees(fair)}: ${rupees(answer)}.`,
      answer,
      errors: anyKey(rng, [
        err(fair + d, 'Read the direction of the operating part the wrong way round.', 'Favourable means that less was paid than the revised price.'),
        err(plan - d, 'Started from the old price.', 'The operating part starts from the revised price.'),
        err(plan + d, 'Started from the old price and turned the direction round.', 'Start from the revised price, and take a favourable part off.'),
        err(fair + move - d, 'Took the planning part twice.', 'The revised price already holds the change in the market.'),
      ]),
    };
  },
  check: (q) => {
    const [plan = NaN, fair = NaN] = amounts(q);
    const [planning = NaN, operating = NaN] = signedIn(q);
    return fair - operating / (planning / (plan - fair));
  },
});

// ---------------------------------------------------------------- usage and efficiency (c3)

const newDesign = signedTemplate({
  id: 'K28.usage-part-for-the-works',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const g = rng.pick(GOODS);
    const plan = rng.step(20, 60, 1) / 10;
    const fair = Math.round(10 * plan + signOf(rng) * rng.int(2, 6)) / 10;
    const price = rng.step(40, 150, 5);
    const made = rng.step(500, 3000, 100);
    const [sq, rq] = [Math.round(made * plan), Math.round(made * fair)];
    const used = rq + (signOf(rng) * made * rng.int(1, 5)) / 10;
    const answer = (rq - used) * price;
    if (used === sq || fair < 1) return null;
    return {
      text: `The standard of ${pickMaker(rng)} allows ${plan} kg of ${g.material} for a carton of its ${g.goods}, at ${rupees(price)} a kg. Since a new safety rule changed the design, a carton needs ${fair} kg, but the standard was not changed. In ${pickMonth(rng)} ${count(made)} cartons took ${kg(used)}. What is the **operating** usage variance?`,
      conventions: [AT_ORIGINAL],
      hints: ['How much should the cartons of the new design have needed?'],
      working: [
        { title: 'Revised standard quantity', text: `${count(made)} × ${fair} = ${kg(rq)}` },
        { title: 'Operating part', text: `(${count(rq)} − ${count(used)}) × ${rupees(price)} = ${way(answer)}` },
        { title: 'Planning part', text: `(${count(sq)} − ${count(rq)}) × ${rupees(price)} = ${way((sq - rq) * price)}` },
      ],
      explanation: `The cartons of the new design should have taken ${kg(rq)}. ${kg(used)} were used: ${way(answer)}. The change of the design itself, ${way((sq - rq) * price)}, is a planning variance.`,
      answer,
      slips: [
        err((sq - used) * price, 'Kept the quantity of the old design.', 'The new design cannot be measured by the old quantity. That difference belongs to the plan.', true),
        err((sq - rq) * price, 'Gave the planning part.', 'It shows the effect of the new design, and not the care in the works.'),
        err((sq + used - 2 * rq) * price, 'Took the planning part off in the wrong direction.', 'The two parts add up to the usage variance.'),
      ],
    };
  },
  check: (q) => (grab(q, /([\d,]+) cartons took/) * grab(q, /needs ([\d.]+) kg/) - grab(q, /cartons took ([\d,]+) kg/)) * (amounts(q)[0] ?? NaN),
});

const newWorkers = signedTemplate({
  id: 'K28.a-pace-for-new-workers',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const g = rng.pick(GOODS);
    const pace = rng.pick([80, 90]);
    const per = rng.pick([1.5, 2, 3, 4, 4.5, 6]);
    const made = rng.step(200, 1500, 20);
    const std = made * per;
    const fair = (100 * std) / pace;
    const rate = rng.step(60, 140, 5);
    const worked = Math.round(fair) + signOf(rng) * Math.round((fair * rng.int(4, 16)) / 1000) * 10;
    const answer = (fair - worked) * rate;
    const added = (std * (200 - pace)) / 100;
    if (![std, fair, added].every((x) => isWhole(x)) || worked === std || worked === added || worked === fair) return null;
    return {
      text: `At ${pickMaker(rng)} a carton of ${g.goods} should take ${per} hours. In ${pickMonth(rng)} a new factory opened with new workers, who can be expected to reach only ${pace}% of the normal efficiency at first. They made ${count(made)} cartons in ${count(worked)} hours. The standard rate is ${rupees(rate)} an hour. What is the **operating** efficiency variance?`,
      conventions: ['The standard that was set at first did not allow for new workers. An efficiency of 80% means that work of 80 standard hours is done in 100 hours. There was no idle time.'],
      hints: ['How many hours do these workers need for one hour of standard work?'],
      working: [
        { title: 'Original standard hours', text: `${count(made)} × ${per} = ${count(std)}` },
        { title: 'Revised standard hours', text: `${count(std)} ÷ ${pace}% = ${count(fair)}` },
        { title: 'Operating part', text: `(${count(fair)} − ${count(worked)}) × ${rupees(rate)} = ${way(answer)}` },
      ],
      explanation: `New workers should have taken ${count(fair)} hours, and they took ${count(worked)}: ${way(answer)}. The rest of the efficiency variance, ${way((std - fair) * rate)}, was to be expected and belongs to the plan.`,
      answer,
      slips: [
        err((std - worked) * rate, 'Measured new workers against the normal pace.', 'Nobody could expect that pace of them. The difference belongs to the plan.', true),
        err((std - fair) * rate, 'Gave the planning part.', 'It shows the effect of the lower pace that was to be expected.'),
        err((added - worked) * rate, `Added ${100 - pace}% to the standard hours.`, `At ${pace}% efficiency the hours are the standard hours ÷ ${pace}%, which is more.`),
      ],
    };
  },
  check: (q) => ((grab(q, /made ([\d,]+) cartons/) * grab(q, /take ([\d.]+) hours/) * 100) / (percents(q)[0] ?? NaN) - grab(q, /cartons in ([\d,]+) hours/)) * (amounts(q)[0] ?? NaN),
});

const twoCustoms = figureTemplate({
  id: 'K28.two-customs-for-usage',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = rng.pick(GOODS);
    const plan = rng.step(40, 120, 5);
    const fair = plan + signOf(rng) * rng.int(8, 25);
    const made = rng.step(500, 2000, 100);
    const [a, b] = [rng.int(3, 6), rng.pick([0.1, 0.2, 0.3, 0.4])];
    const [sq, rq] = [made * a, Math.round(made * (a + b))];
    const used = rq + (signOf(rng) * made * rng.int(1, 6)) / 10 + signOf(rng) * 10;
    if (fair < 20) return null;
    const answer = Math.abs((rq - used) * (fair - plan));
    return {
      text: `A carton of ${g.goods} should have taken ${a} kg of ${g.material} at ${rupees(plan)} a kg. After the month the standard was revised to ${Math.round(10 * (a + b)) / 10} kg at ${rupees(fair)}. In the month ${count(made)} cartons took ${kg(used)}. One controller values the operating usage variance at the original price, and another at the revised price. By how much do their results **differ**?`,
      hints: ['Both compare the same quantities.', 'Only the price of a kg is different.'],
      working: [
        { title: 'Quantity', text: `${count(made)} × ${Math.round(10 * (a + b)) / 10} − ${count(used)} = ${count(Math.abs(rq - used))} kg ${rq > used ? 'saved' : 'too many'}` },
        { title: 'At the original price', text: way((rq - used) * plan) },
        { title: 'At the revised price', text: way((rq - used) * fair) },
        { title: 'Difference', text: `${count(Math.abs(rq - used))} × ${rupees(Math.abs(fair - plan))} = ${rupees(answer)}` },
      ],
      explanation: `The same ${count(Math.abs(rq - used))} kg are worth ${rupees(Math.abs(fair - plan))} ${fair > plan ? 'more' : 'less'} at the revised price. The planning price variance moves by the same ${rupees(answer)} the other way, so the total does not change. State which custom you use.`,
      answer,
      errors: anyKey(rng, [
        err(Math.abs((sq - used) * (fair - plan)), 'Started from the original quantity.', 'The operating part compares the revised quantity with the actual one.'),
        err(Math.abs((sq - rq) * (fair - plan)), 'Took the change in the standard quantity.', 'That is the planning part of usage.'),
        err(Math.abs((rq - used) * plan), 'Gave the variance at the original price.', 'The question asks for the difference between the two.'),
        err(Math.abs((rq - used) * fair), 'Gave the variance at the revised price.', 'The question asks for the difference between the two.'),
      ]),
    };
  },
  check: (q) => {
    const [plan = NaN, fair = NaN] = amounts(q);
    return Math.abs((grab(q, /month ([\d,]+) cartons/) * grab(q, /revised to ([\d.]+) kg/) - grab(q, /cartons took ([\d,]+) kg/)) * (fair - plan));
  },
});

// ---------------------------------------------------------------- the whole planning variance (c1)

const outdated = signedTemplate({
  id: 'K28.cost-of-an-outdated-standard',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const plan = rng.step(120, 400, 10);
    const fair = plan + signOf(rng) * rng.step(6, 40, 2);
    const planned = rng.step(800, 3000, 100);
    const made = planned + signOf(rng) * rng.step(100, 500, 50);
    const spent = made * fair + signOf(rng) * rng.step(2000, 20_000, 500);
    if (spent === made * plan) return null;
    const answer = (plan - fair) * made;
    return {
      text: `${pickMaker(rng)} planned ${count(planned)} units for ${pickMonth(rng)}, with a standard material cost of ${rupees(plan)} a unit. It made ${count(made)} units, and the material cost ${rupees(spent)}. Looking back, everyone agrees that a fair standard for that month would have been ${rupees(fair)} a unit. What is the total **planning** variance for material?`,
      hints: ['Which number of units have both standards to be worked for?'],
      working: [
        { title: 'Original standard', text: `${count(made)} × ${rupees(plan)} = ${rupees(made * plan)}` },
        { title: 'Revised standard', text: `${count(made)} × ${rupees(fair)} = ${rupees(made * fair)}` },
        { title: 'Planning variance', text: way(answer) },
        { title: 'Operating variance', text: `${rupees(made * fair)} − ${rupees(spent)} = ${way(made * fair - spent)}` },
      ],
      explanation: `Both standards are taken for the ${count(made)} units that were made: ${way(answer)}. The other ${way(made * fair - spent)} is the operating variance.`,
      answer,
      slips: [
        err((plan - fair) * planned, 'Used the units of the plan.', 'Both standards are moved to the actual output first. Otherwise a change in output is mixed in.', true),
        err(planned * plan - made * fair, 'Set the original budget against the revised standard of the actual output.', 'The two have to be for the same number of units.'),
        err(made * fair - spent, 'Gave the operating variance.', 'It compares the revised standard with what was spent.'),
        err(made * plan - spent, 'Gave the whole cost variance.', 'It holds the operating variance as well.'),
      ],
    };
  },
  check: (q) => {
    const [plan = NaN, , fair = NaN] = amounts(q);
    return grab(q, /made ([\d,]+) units/) * plan - grab(q, /made ([\d,]+) units/) * fair;
  },
});

// ---------------------------------------------------------------- sales (c4)

const marketPrice = signedTemplate({
  id: 'K28.price-part-for-the-sales-office',
  conceptId: 'c4',
  difficulty: 'easy',
  flip: SALES_FLIP,
  build(rng) {
    const plan = rng.step(300, 900, 20);
    const market = plan + signOf(rng) * rng.step(10, 60, 5);
    const got = market + signOf(rng) * rng.step(4, 30, 2);
    const planned = rng.step(500, 3000, 100);
    const sold = planned + signOf(rng) * rng.step(50, 400, 50);
    const answer = (got - market) * sold;
    if (got === plan) return null;
    return {
      text: `${pickMaker(rng)} planned to sell ${count(planned)} units at ${rupees(plan)}. Then ${market < plan ? 'a rival opened a large plant' : 'a rival closed down'}, and the usual price in the market ${market < plan ? 'fell' : 'rose'} to ${rupees(market)}. In ${pickMonth(rng)} the firm sold ${count(sold)} units at ${rupees(got)}. What is the **operating** sales price variance, for which the sales office answers?`,
      hints: ['Which price could the sales office hope for in this market?'],
      working: [
        { title: 'Planning part', text: `(${rupees(market)} − ${rupees(plan)}) × ${count(sold)} = ${way((market - plan) * sold)}` },
        { title: 'Operating part', text: `(${rupees(got)} − ${rupees(market)}) × ${count(sold)} = ${way(answer)}` },
      ],
      explanation: `The office got ${rupees(got)} in a market of ${rupees(market)}: ${way(answer)}. The move of the market, ${way((market - plan) * sold)}, is a planning variance.`,
      answer,
      slips: [
        err((got - plan) * sold, 'Measured the office against the old price.', 'The market had moved. That part belongs to the plan.', true),
        err((market - plan) * sold, 'Gave the planning part.', 'It shows the move of the market, and not the work of the office.'),
        err((got - market) * planned, 'Used the units of the plan.', 'The price was got on the units that were sold.'),
      ],
    };
  },
  check: (q) => {
    const [, market = NaN, got = NaN] = amounts(q);
    return (got - market) * grab(q, /firm sold ([\d,]+) units/);
  },
});

const salesOffice = signedTemplate({
  id: 'K28.share-and-price-of-the-sales-office',
  conceptId: 'c4',
  difficulty: 'complex',
  flip: SALES_FLIP,
  build(rng) {
    const share = rng.pick([10, 12, 15, 20, 25]);
    const expected = rng.step(8000, 20_000, 1000);
    const real = expected + signOf(rng) * rng.step(1000, 4000, 500);
    const [plan, margin] = [rng.step(300, 800, 20), rng.step(60, 160, 10)];
    const market = plan + signOf(rng) * rng.step(10, 40, 5);
    const got = market + signOf(rng) * rng.step(4, 20, 2);
    const [budget, fair] = [(expected * share) / 100, (real * share) / 100];
    const sold = fair + signOf(rng) * rng.step(40, 300, 20);
    if (sold === budget || got === plan || sold <= 0) return null;
    const [ofShare, ofPrice] = [(sold - fair) * margin, (got - market) * sold];
    const answer = ofShare + ofPrice;
    if (Math.abs(answer) < 1000) return null;
    return {
      text: `${pickMaker(rng)} expected a market of ${count(expected)} units and a share of ${share}%, at a price of ${rupees(plan)} and a contribution of ${rupees(margin)} a unit. The market turned out to be ${count(real)} units, and its usual price ${rupees(market)}. The firm sold ${count(sold)} units at ${rupees(got)}. What did the **sales office itself** do to the contribution, by its share of the market and by its price together?`,
      conventions: ['The size of the market and its usual price are outside the control of the office. Units gained or lost are valued at the budgeted contribution.'],
      hints: ['How many units would the planned share have been in this market?', 'Compare the price with that of the market.'],
      working: [
        { title: 'Planned share of the real market', text: `${share}% × ${count(real)} = ${count(fair)} units` },
        { title: 'Market share variance', text: `(${count(sold)} − ${count(fair)}) × ${rupees(margin)} = ${way(ofShare)}` },
        { title: 'Operating price variance', text: `(${rupees(got)} − ${rupees(market)}) × ${count(sold)} = ${way(ofPrice)}` },
        { title: 'Together', text: way(answer) },
      ],
      explanation: `Market share ${way(ofShare)} and price against the market ${way(ofPrice)}: ${way(answer)} in all. ${Math.sign(ofShare) !== Math.sign(ofPrice) ? 'Read the two together, as a price may have been given up to win units, or units to hold the price.' : 'Both point the same way.'}`,
      answer,
      slips: [
        err(ofShare, 'Left out the price.', 'The office also got another price than the market.', true),
        err(ofShare + (got - plan) * sold, 'Measured the price against the old plan.', 'The usual price of the market has moved, and that is not the work of the office.'),
        err((sold - budget) * margin + ofPrice, 'Compared the units with the budget.', 'The size of the market has changed as well, and nobody in the office could help that.'),
        err(ofShare - ofPrice, 'Took the price part in the wrong direction.', 'A price above that of the market is favourable.'),
      ],
    };
  },
  check: (q) => {
    const [, margin = NaN, market = NaN, got = NaN] = amounts(q);
    const sold = grab(q, /firm sold ([\d,]+) units/);
    return (sold - (grab(q, /out to be ([\d,]+) units/) * (percents(q)[0] ?? NaN)) / 100) * margin + (got - market) * sold;
  },
});

// ---------------------------------------------------------------- who answers (c6)

const MATERIALS = ['Copper', 'Rubber', 'Cloth', 'Paint', 'Timber', 'Resin'] as const;
const bonus = figureTemplate({
  id: 'K28.a-bonus-after-the-revision',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng: Rng) {
    const pct = rng.pick([2, 4, 5, 10]);
    const names = rng.shuffle([...MATERIALS]).slice(0, 3);
    const rows = names.map((name, i) => {
      const plan = rng.step(50, 200, 10);
      const fair = plan + signOf(rng) * rng.int(3, 12);
      return { name, plan, fair, paid: fair - (i === 2 ? -1 : 1) * rng.int(2, 8), used: rng.step(1000, 5000, 500) };
    });
    const [operating, usual, gains] = [sum(rows.map((r) => (r.fair - r.paid) * r.used)), sum(rows.map((r) => (r.plan - r.paid) * r.used)), sum(rows.map((r) => Math.max(0, r.fair - r.paid) * r.used))];
    if (operating < 5000 || usual === operating) return null;
    const of = (x: number) => (x * pct) / 100;
    return {
      text: `The buyer of ${pickMaker(rng)} gets a bonus of ${pct}% of the total price variance, if it is favourable, after the part that the buyer could not control has been taken out. What is the bonus for ${pickMonth(rng)}?`,
      tables: [table(['Material', 'Bought and used (kg)', 'Standard price', 'Market price of the month', 'Price paid'], rng.shuffle(rows).map((r) => [r.name, count(r.used), rupees(r.plan), rupees(r.fair), rupees(r.paid)]))],
      conventions: ['Adverse amounts are set against favourable ones. The market price is the revised standard.'],
      hints: ['Which of the two prices should the price paid be compared with?', 'Take all three materials, each with its direction.'],
      working: [
        ...rows.map((r) => ({ title: r.name, text: `(${rupees(r.fair)} − ${rupees(r.paid)}) × ${count(r.used)} = ${way((r.fair - r.paid) * r.used)}` })),
        { title: 'Operating price variance', text: way(operating) },
        { title: 'Bonus', text: `${pct}% × ${rupees(operating)} = ${rupees(of(operating))}` },
      ],
      explanation: `Against the market, the buying was better by ${rupees(operating)}, so the bonus is ${rupees(of(operating))}. ${usual > operating ? 'On the old standard, the bonus would have paid for luck in the market.' : 'On the old standard, the buyer would have been punished for a rise of the market.'}`,
      answer: of(operating),
      errors: anyKey(rng, [
        err(of(gains), 'Left out the material that was bought above the market.', 'Adverse amounts are set against favourable ones.'),
        err(of(Math.abs(usual)), 'Compared with the old standard prices.', 'That holds the moves of the market, which the buyer cannot control.'),
        err(of(Math.abs(usual - operating)), 'Took the planning part.', 'It is the part that has to be left out.'),
        err(of(2 * gains - operating), 'Added the adverse amount.', 'It lowers the total.'),
      ]),
    };
  },
  check: (q) => (sum((q.prompt.tables?.[0]?.rows ?? []).map(([name = '']) => (val(q, name, 3) - val(q, name, 4)) * val(q, name, 1))) * (percents(q)[0] ?? NaN)) / 100,
});

const avoidable = signedTemplate({
  id: 'K28.the-part-that-planners-could-avoid',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const g = rng.pick(GOODS);
    const plan = rng.step(60, 200, 10);
    const known = plan + signOf(rng) * rng.int(3, 10);
    const market = known + signOf(rng) * rng.int(3, 12);
    const paid = market + signOf(rng) * rng.int(1, 5);
    const used = rng.step(1000, 6000, 100);
    if (market === plan || paid === plan || paid === known) return null;
    const answer = (plan - known) * used;
    return {
      text: `The planners of ${pickMaker(rng)} set the standard price of ${g.material} at ${rupees(plan)} a kg. Published forecasts of that time, which they had not read, spoke of ${rupees(known)}. Then an event abroad that nobody could foresee moved the market price to ${rupees(market)}. The buyer took ${kg(used)} at ${rupees(paid)}. Which part of the price variance could the **planners** have avoided?`,
      conventions: ['With the forecasts read, the standard would have been the price that they gave. All parts are taken on the quantity bought and used.'],
      hints: ['There are three steps from the standard price to the price paid.', 'Which of them comes from the forecasts that were not read?'],
      working: [
        { title: 'Planning, avoidable', text: `(${rupees(plan)} − ${rupees(known)}) × ${count(used)} = ${way(answer)}` },
        { title: 'Planning, not avoidable', text: `(${rupees(known)} − ${rupees(market)}) × ${count(used)} = ${way((known - market) * used)}` },
        { title: 'Operating', text: `(${rupees(market)} − ${rupees(paid)}) × ${count(used)} = ${way((market - paid) * used)}` },
      ],
      explanation: `The planners could have known of ${rupees(known)}: ${way(answer)} is their part. The event abroad explains ${way((known - market) * used)}, and the buyer ${way((market - paid) * used)}. So not every planning variance is nobody’s fault.`,
      answer,
      slips: [
        err((plan - market) * used, 'Gave the whole planning variance.', 'It also holds the effect of the event abroad, which nobody could foresee.', true),
        err((known - market) * used, 'Gave the part of the event abroad.', 'The planners could not know of it.'),
        err((plan - paid) * used, 'Gave the whole price variance.', 'It also holds the event abroad and the work of the buyer.'),
        err((market - paid) * used, 'Gave the part of the buyer.', 'It has nothing to do with planning.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN)) * grab(q, /buyer took ([\d,]+) kg/),
});

export const figureTemplates: Template<McqQuestion>[] = [
  outdated, buyersPart, newDesign, marketPrice, midMonth, abroad, byIndex, newWorkers, workedBack, twoCustoms, salesOffice, bonus, avoidable,
].map(twoMarks);
