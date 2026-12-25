/** K17 figure templates on choices: price over the life (c3), design and date (c4), the last years and a second life (c6). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { COUNT, RUPEES, readNumber } from '../shared/objective';
import { at, keyed, tidy, twoMarks, whole, wholeSlips } from './K16.shared';
import { LAKH, NO_TIME_VALUE, lakhs, pickNovelty } from './K17.shared';

type Q = Parameters<typeof amounts>[0];
const rowsOf = (q: Q): string[][] => (q.prompt.tables?.[0]?.rows ?? []) as string[][];

// ---------------------------------------------------------------- c3

const priceForReturn = figureTemplate({
  id: 'K17.price-that-earns-the-life-profit',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const base = rng.pick([1000, 2000, 2500]);
    const units = [rng.int(3, 5), rng.int(7, 9), rng.int(8, 10), rng.int(2, 4)].map((k) => k * base);
    const all = sum(units);
    const v = rng.pick(n.price) * 0.5;
    const m = rng.pick([20, 25]);
    const per = rng.pick([0.2, 0.25, 0.3]) * v;
    const before = lakhs(all * per * rng.pick([0.4, 0.5]));
    const end = lakhs(all * per * 0.15);
    const yearly = Math.round((all * per * 0.1) / LAKH) * LAKH;
    const once = before + 4 * yearly + end;
    const cost = v + once / all;
    const answer = cost / (1 - m / 100);
    if (end === 0 || yearly === 0 || !whole(v, answer, cost)) return null;
    const p = (c: number) => c / (1 - m / 100);
    return {
      text: `${n.firm} wants to sell ${n.thing} at one price for its whole life of four years. Development costs ${rupees(before)} before the first sale. Making and selling one ${n.one} costs ${rupees(v)}, fixed costs of the product are ${rupees(yearly)} in each of the four years, and closing down costs ${rupees(end)}. The firm wants a profit of ${m}% of all sales of the life. Which price does it need?`,
      tables: [table(['Year', 'Units'], units.map((u, i) => [`Year ${i + 1}`, count(u)]))],
      conventions: [NO_TIME_VALUE],
      hints: ['Find the life cost of one unit first.', `If ${m}% of the price is profit, which part of it is cost?`],
      working: [
        { title: 'Costs that do not depend on units', text: `${rupees(before)} + 4 × ${rupees(yearly)} + ${rupees(end)} = ${rupees(once)}` },
        { title: 'For one unit', text: `${rupees(once)} ÷ ${count(all)} = ${rupees(once / all)}` },
        { title: 'Life cost of one unit', text: `${rupees(v)} + ${rupees(once / all)} = ${rupees(cost)}` },
        { title: 'Price', text: `${rupees(cost)} ÷ ${toDecimals(1 - m / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `One ${n.one} costs ${rupees(cost)} over the life. At ${rupees(answer)}, ${m}% of the price is left as profit.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err(Math.round(cost * (1 + m / 100)), `Added ${m}% to the cost.`, `The firm wants ${m}% of sales, which is more than ${m}% of cost.`),
        err(Math.round(p(v + (once - before) / all)), 'Left out the development.', 'The price must earn it back.'),
        err(Math.round(p(v + (before + yearly + end) / all)), 'Took the fixed costs of one year only.', 'They are paid in each of the four years.'),
        err(Math.round(p(v + once / at(units, 2))), 'Spread the life costs over the units of the best year.', 'All units of the four years share them.'),
        err(Math.round(p(v + (4 * once) / all)), 'Spread the life costs over the average units of one year.', 'All units of the four years share them.'),
        err(cost, 'Gave the cost.', 'The price must also hold the profit.'),
      ]), 2),
    };
  },
  check(q) {
    const [before = NaN, v = NaN, yearly = NaN, end = NaN] = amounts(q);
    const all = sum(rowsOf(q).map((r) => readNumber(r[1])));
    return tidy((before + 4 * yearly + end + all * v) / all / (1 - at(percents(q), 0) / 100));
  },
});

const breakEven = figureTemplate({
  id: 'K17.units-that-recover-the-life-cost',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const n = pickNovelty(rng);
    const p = rng.pick(n.price);
    const v = p * rng.pick([0.5, 0.55, 0.6]);
    const bad = rng.pick([4, 5, 8, 10]);
    const repair = p * rng.pick([0.1, 0.15, 0.2]);
    const c = p - v - (bad * repair) / 100;
    const answer = rng.step(8000, 24000, 500);
    const total = answer * c;
    const end = Math.round((total * 0.12) / 50000) * 50000;
    const launch = Math.round((total * 0.25) / 50000) * 50000;
    const design = total - end - launch;
    if (!whole(v, repair, c, design) || design % 10000 !== 0) return null;
    return {
      text: `${n.firm} has costs of ${rupees(design)} for the design of ${n.thing}, ${rupees(launch)} for its launch, and will pay ${rupees(end)} for closing down after the last sale. One ${n.one} sells at ${rupees(p)}. Its variable cost is ${rupees(v)}, and on top of that ${bad}% of all units sold are repaired free of charge at ${rupees(repair)} each. How many units must be sold over the whole life to recover all costs?`,
      conventions: [NO_TIME_VALUE],
      hints: ['What does one unit bring, after its share of the repairs?', 'Which costs are paid once in the life?'],
      working: [
        { title: 'Repairs for one unit sold', text: `${bad}% of ${rupees(repair)} = ₹ ${tidy((bad * repair) / 100)}` },
        { title: 'Contribution of one unit', text: `${rupees(p)} − ${rupees(v)} − ₹ ${tidy((bad * repair) / 100)} = ${rupees(c)}` },
        { title: 'Costs paid once', text: `${rupees(design)} + ${rupees(launch)} + ${rupees(end)} = ${rupees(total)}` },
        { title: 'Units', text: `${rupees(total)} ÷ ${rupees(c)} = ${count(answer)}` },
      ],
      explanation: `${count(answer)} units bring back everything: design, launch, repairs and closing down. Any further unit adds ${rupees(c)} to the profit of the life.`,
      answer,
      errors: keyed(rng, [
        err(Math.ceil(total / (p - v)), 'Left out the repairs.', `They take ₹ ${tidy((bad * repair) / 100)} from each unit on average.`),
        err(Math.ceil(total / (p - v - repair)), 'Charged a repair to every unit.', `Only ${bad}% of the units are repaired.`),
        err(Math.ceil((design + launch) / c), 'Left out the cost of closing down.', 'It must be earned while units are still sold.'),
        err(Math.ceil((launch + end) / c), 'Left out the design.', 'Life cycle costing asks for all costs of the life, spent or not.'),
        err(Math.ceil(design / c), 'Recovered the design only.', 'Launch and closing down must be earned as well.'),
      ], 4),
    };
  },
  check(q) {
    const [design = NaN, launch = NaN, end = NaN, p = NaN, v = NaN, repair = NaN] = amounts(q);
    return Math.round((design + launch + end) / (p - v - (repair * at(percents(q), 0)) / 100));
  },
});

const path = computedTextTemplate({
  id: 'K17.best-price-plan-for-the-life',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const n = pickNovelty(rng);
    const p = rng.pick(n.price);
    const v = p * rng.pick([0.4, 0.45, 0.5]);
    const b = rng.pick([1000, 2000, 5000]);
    const plan = (k1: number, u1: number, k2: number, u2: number, cap: number) => ({ p1: p * k1, u1: u1 * b, p2: p * k2, u2: u2 * b, extra: lakhs(cap * p * b) });
    const plans = rng.shuffle([
      plan(1.2, rng.pick([4, 5, 6]), 1, rng.pick([10, 12, 14]), 0),
      plan(1.2, rng.pick([4, 5, 6]), 0.8, rng.pick([18, 20, 23]), rng.pick([0.4, 0.6, 0.8])),
      plan(0.8, rng.pick([10, 12, 14]), 0.8, rng.pick([22, 25, 28]), rng.pick([1, 1.5, 2])),
      plan(1, rng.pick([7, 8, 9]), 0.9, rng.pick([15, 17, 19]), rng.pick([0.2, 0.3, 0.5])),
    ]);
    const name = (i: number) => `Plan ${'PQRS'.charAt(i)}`;
    const gain = plans.map((x) => x.u1 * (x.p1 - v) + x.u2 * (x.p2 - v) - x.extra);
    const order = [0, 1, 2, 3].sort((i, j) => at(gain, j) - at(gain, i));
    const best = at(order, 0);
    if (!whole(v, ...plans.flatMap((x) => [x.p1, x.p2])) || at(gain, best) - at(gain, at(order, 1)) < 0.03 * at(gain, best)) return null;
    const top = (f: (x: (typeof plans)[number]) => number) => plans.map(f).reduce((m, x, i, xs) => (x > at(xs, m) ? i : m), 0);
    const [units, sales, high] = [top((x) => x.u1 + x.u2), top((x) => x.u1 * x.p1 + x.u2 * x.p2), top((x) => x.p2)];
    const reason = (i: number): [string, string] => (i === sales ? ['Went for the highest sales value.', 'Sales value takes no notice of variable cost and new capacity.'] : i === units ? ['Went for the most units.', 'More units help only if each still brings enough.'] : i === high ? ['Went for the highest price at the end.', 'A high price leaves many buyers to rivals.'] : ['Compared contributions wrongly.', 'Work out both periods and take off the new capacity.']);
    return {
      text: `${n.firm} can choose among four price plans for ${n.thing}. Variable cost is ${rupees(v)} a unit in all years. Plans with large sales need more capacity, which is paid once. Which plan earns the most over the whole life?`,
      tables: [table(['Plan', 'Price in years 1–2', 'Units in years 1–2', 'Price in years 3–5', 'Units in years 3–5', 'More capacity'], plans.map((x, i) => [name(i), rupees(x.p1), count(x.u1), rupees(x.p2), count(x.u2), x.extra === 0 ? 'Nil' : rupees(x.extra)]))],
      conventions: ['The units are totals for the years named. All other costs are the same for each plan.', NO_TIME_VALUE],
      hints: ['Contribution of years 1–2, plus contribution of years 3–5, less new capacity.'],
      working: plans.map((x, i) => ({ title: name(i), text: `${count(x.u1)} × ${rupees(x.p1 - v)} + ${count(x.u2)} × ${rupees(x.p2 - v)} − ${x.extra === 0 ? 'nil' : rupees(x.extra)} = ${rupees(at(gain, i))}` })),
      explanation: `${name(best)} earns ${rupees(at(gain, best))}, which is ${rupees(at(gain, best) - at(gain, at(order, 1)))} more than the next best. A price plan has to be judged over all years together, not by its first price.`,
      correct: name(best),
      errors: order.slice(1).map((i, k) => err(name(i), reason(i)[0], `${reason(i)[1]} ${name(i)} earns ${rupees(at(gain, i))}.`, k === 0 ? true : undefined)),
    };
  },
  check(q) {
    const v = at(amounts(q), 0);
    const gain = rowsOf(q).map((r) => {
      const [p1 = NaN, u1 = NaN, p2 = NaN, u2 = NaN] = r.slice(1, 5).map(readNumber);
      return u1 * p1 + u2 * p2 - (u1 + u2) * v - (r[5] === 'Nil' ? 0 : readNumber(r[5]));
    });
    return at(at(rowsOf(q), gain.indexOf(Math.max(...gain))), 0);
  },
});

const batches = figureTemplate({
  id: 'K17.price-cut-and-whole-batches',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const p = rng.pick(n.price);
    const cut = p * rng.pick([0.05, 0.08, 0.1]);
    const v = p * rng.pick([0.55, 0.6, 0.65]);
    const u0 = rng.step(20000, 40000, 2000);
    const u1 = Math.round((u0 * rng.pick([1.4, 1.5, 1.6, 1.7])) / 100) * 100;
    const size = rng.pick([3000, 4000, 5000]);
    const [b0, b1] = [Math.ceil(u0 / size), Math.ceil(u1 / size)];
    const setup = Math.round((size * p * rng.pick([0.05, 0.06, 0.08])) / 10000) * 10000;
    const answer = u1 * (p - cut - v) - u0 * (p - v) - (b1 - b0) * setup;
    if (!whole(cut, v) || u1 % size === 0 || setup === 0 || answer < 0.01 * u0 * p) return null;
    const exact = (u1 / size - u0 / size) * setup;
    return {
      text: `The ${n.one} of ${n.firm} has reached maturity. It sells ${count(u0)} units a year at ${rupees(p)}; variable cost is ${rupees(v)} a unit. A price of ${rupees(p - cut)} would raise sales to ${count(u1)} units a year. Units are made in batches of up to ${count(size)}, and each batch costs ${rupees(setup)} to set up. By how much would the yearly profit rise?`,
      conventions: ['A batch that is only partly filled costs as much to set up as a full one.', 'All other fixed costs stay the same. Output equals sales.'],
      hints: ['The lower price holds for all units, not only for the new ones.', 'How many batches are needed before and after?'],
      working: [
        { title: 'Contribution before', text: `${count(u0)} × ${rupees(p - v)} = ${rupees(u0 * (p - v))}` },
        { title: 'Contribution after', text: `${count(u1)} × ${rupees(p - cut - v)} = ${rupees(u1 * (p - cut - v))}` },
        { title: 'Batches', text: `${count(u0)} ÷ ${count(size)} → ${b0}; ${count(u1)} ÷ ${count(size)} → ${b1}. ${b1 - b0} more × ${rupees(setup)} = ${rupees((b1 - b0) * setup)}` },
        { title: 'Profit rises by', text: `${rupees(u1 * (p - cut - v))} − ${rupees(u0 * (p - v))} − ${rupees((b1 - b0) * setup)} = ${rupees(answer)}` },
      ],
      explanation: `The price cut pays: ${rupees(answer)} more a year. In maturity such a step makes sense only if rivals do not follow at once, for then the extra units would be lost and the lower price would stay.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err(answer + (b1 - b0) * setup, 'Left out the batches.', `${b1 - b0} more batches have to be set up.`),
        err(Math.round(answer + (b1 - b0) * setup - exact), 'Used parts of batches.', 'A batch that is only partly filled costs as much as a full one.'),
        err((u1 - u0) * (p - v) - (b1 - b0) * setup, 'Kept the old price for all units.', 'The new units come only with the lower price.'),
        err((u1 - u0) * (p - cut - v) - (b1 - b0) * setup, 'Gave the lower price to the new units only.', `The ${count(u0)} units that were sold before also become cheaper.`),
        err(answer - b0 * setup, 'Charged all batches to the price cut.', `${b0} of them are needed in any case.`),
      ].filter((e) => e.value > 0)), 3),
    };
  },
  check(q) {
    const [p = NaN, v = NaN, low = NaN, setup = NaN] = amounts(q);
    const [u0, u1, size] = [grab(q, /sells ([\d,]+) units/), grab(q, /sales to ([\d,]+) units/), grab(q, /up to ([\d,]+),/)];
    const profit = (u: number, price: number) => u * price - u * v - Math.ceil(u / size) * setup;
    return Math.round(profit(u1, low) - profit(u0, p));
  },
});

// ---------------------------------------------------------------- c4

const onTime = figureTemplate({
  id: 'K17.on-time-or-on-budget',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const p = rng.pick(n.price);
    const v = p * rng.pick([0.5, 0.6]);
    const drop = p * rng.pick([0.02, 0.04, 0.05]);
    const lost = rng.pick([2000, 3000, 4000, 5000]);
    const rest = lost * rng.pick([6, 8, 10]);
    const a = lost * (p - v);
    const b = rest * drop;
    const extra = lakhs((a + b) * rng.pick([0.2, 0.3, 0.4, 0.5]));
    const answer = a + b - extra;
    const months = rng.pick([4, 6, 8]);
    if (!whole(v, drop) || extra === 0) return null;
    return {
      text: `Work on ${n.thing} is behind its plan. With extra staff for ${rupees(extra)}, ${n.firm} can still launch on time. Without them it launches ${months} months late and stays within its budget. A late start would lose ${count(lost)} early sales for good. A rival would also be first, and the price of the other ${count(rest)} units of the life would be ${rupees(drop)} lower. On time, one ${n.one} sells at ${rupees(p)}; variable cost is ${rupees(v)}. By how much is the profit of the life **higher** if the firm pays for the extra staff?`,
      conventions: [NO_TIME_VALUE],
      hints: ['What does the firm lose on the early sales, and what on all later ones?', 'The extra staff cost money too.'],
      working: [
        { title: 'Early sales', text: `${count(lost)} × ${rupees(p - v)} = ${rupees(a)}` },
        { title: 'Lower price later', text: `${count(rest)} × ${rupees(drop)} = ${rupees(b)}` },
        { title: 'Less extra staff', text: `${rupees(a)} + ${rupees(b)} − ${rupees(extra)} = ${rupees(answer)}` },
      ],
      explanation: `Keeping the budget would cost ${rupees(answer)} over the life. For a product with a short life, being on time is often worth far more than being on budget.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err(a + b, 'Left out the cost of the extra staff.', 'It must be taken off the gain.'),
        err(a - extra, 'Left out the lower price.', `It holds for ${count(rest)} units.`),
        err(b - extra, 'Left out the early sales.', `${count(lost)} units are lost for good.`),
        err(lost * p + b - extra, 'Took the full price of the lost units.', 'Units that are not made cause no variable cost either.'),
        err(a + (rest + lost) * drop - extra, 'Lowered the price of the lost units as well.', 'They are lost with their whole contribution already.'),
        err(a + b + extra, 'Added the cost of the staff.', 'It is a cost of being on time.'),
      ].filter((e) => e.value > 0)), 3),
    };
  },
  check(q) {
    const [extra = NaN, drop = NaN, p = NaN, v = NaN] = amounts(q);
    const [lost, rest] = [grab(q, /lose ([\d,]+) early/), grab(q, /other ([\d,]+) units/)];
    const onTimeProfit = (lost + rest) * (p - v) - extra;
    return Math.round(onTimeProfit - rest * (p - drop - v));
  },
});

const dearer = figureTemplate({
  id: 'K17.dearer-design-over-the-life',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const years = rng.pick([4, 5]);
    const yearly = rng.pick([4000, 5000, 8000, 10000]);
    const units = years * yearly;
    const save = rng.step(30, 90, 10);
    const [a, b] = rng.pick([[10, 4], [8, 3], [12, 5], [9, 4], [15, 5]] as const);
    const repair = rng.pick([300, 400, 500, 600]);
    const mend = ((a - b) * repair) / 100;
    const gross = units * (save + mend);
    const design = lakhs(gross * rng.pick([0.2, 0.25, 0.3]));
    const tools = lakhs(gross * rng.pick([0.15, 0.2, 0.25]));
    const answer = gross - design - tools;
    if (!whole(units * mend) || design === 0 || tools === 0 || answer < LAKH) return null;
    return {
      text: `Before the design of its ${n.one} is final, ${n.firm} thinks about a better version. It takes ${rupees(design)} more for design and ${rupees(tools)} more for tools. Making one unit would cost ${rupees(save)} less, and the share of units that must be repaired free of charge would fall from ${a}% to ${b}%. A repair costs ${rupees(repair)}. The firm expects to sell ${count(yearly)} units a year for ${years} years. What does the better version gain over the whole life?`,
      conventions: [NO_TIME_VALUE],
      hints: ['Count the units of the whole life.', 'How many repairs fewer will there be?'],
      working: [
        { title: 'Units of the life', text: `${count(yearly)} × ${years} = ${count(units)}` },
        { title: 'Cheaper making', text: `${count(units)} × ${rupees(save)} = ${rupees(units * save)}` },
        { title: 'Fewer repairs', text: `${count(units)} × ${a - b}% × ${rupees(repair)} = ${rupees(units * mend)}` },
        { title: 'Gain', text: `${rupees(units * save)} + ${rupees(units * mend)} − ${rupees(design)} − ${rupees(tools)} = ${rupees(answer)}` },
      ],
      explanation: `Money spent on the drawing comes back in each unit made and in each repair avoided. After ${rupees(design + tools)} of extra outlay, ${rupees(answer)} is gained.`,
      answer,
      errors: keyed(rng, [
        err(units * save - design - tools, 'Left out the repairs.', 'Service is a part of the life cost.'),
        err(gross - design, 'Left out the tools.', 'They are needed for the better version too.'),
        err(gross, 'Left out design and tools.', 'The better version must first be paid for.'),
        err(units * (save + (a * repair) / 100) - design - tools, 'Counted all repairs as saved.', `${b}% of the units still need one.`),
        err(units * mend, 'Looked at the repairs only, before any outlay.', 'Cheaper making and the extra outlay belong to the sum.'),
        err(units * save - design, 'Left out repairs and tools.', 'Both belong to the life of the product.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [design = NaN, tools = NaN, save = NaN, repair = NaN] = amounts(q);
    const [a = NaN, b = NaN] = percents(q);
    const units = grab(q, /sell ([\d,]+) units/) * grab(q, /for (\d) years/);
    return Math.round(units * save + ((units * a) / 100 - (units * b) / 100) * repair - design - tools);
  },
});

// ---------------------------------------------------------------- c6

const lastYear = computedTextTemplate({
  id: 'K17.last-year-worth-making-it',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const n = pickNovelty(rng);
    const own = [0, 0, 0, 0, 0].map(() => rng.step(18, 26, 2));
    const start = rng.step(44, 76, 4);
    const falls = [rng.step(8, 14, 2), rng.step(10, 16, 2), rng.step(10, 16, 2), rng.step(8, 14, 2)];
    const c = [start];
    for (const f of falls) c.push(at(c, c.length - 1) - f);
    const shared = rng.step(8, 16, 2);
    const left = c.map((x, i) => x - at(own, i));
    const last = left.findIndex((x) => x < 0) - 1;
    const early = left.findIndex((x) => x - shared < 0) - 1;
    if (last < 1 || last > 3 || early === last || early < 0 || left.slice(last + 1).some((x) => x >= 0) || at(c, 4) <= 0 || left.includes(0)) return null;
    const y = (i: number) => `After year ${i + 5}`;
    const reason = (i: number): [string, string] =>
      i === early ? ['Counted the share of general overhead.', `This share must be paid in any case. In year ${early + 6} the product still brings ₹ ${at(left, early + 1)} lakh towards it.`]
        : i === 4 ? ['Went on as long as there is any contribution.', `In year ${last + 6} the contribution of ₹ ${at(c, last + 1)} lakh no longer covers the ₹ ${at(own, last + 1)} lakh that the product itself causes.`]
          : i < last ? ['Stopped too early.', `In year ${last + 5} the product still brings ₹ ${at(left, last)} lakh more than it causes.`] : ['Stopped too late.', `In year ${last + 6} the product costs ₹ ${-at(left, last + 1)} lakh more than it brings.`];
    const others = [0, 1, 2, 3, 4].filter((i) => i !== last).sort((i, j) => Number(j === early) - Number(i === early) || Number(j === 4) - Number(i === 4) || Math.abs(i - last) - Math.abs(j - last)).slice(0, 3);
    return {
      text: `The ${n.one} of ${n.firm} is in decline. The table shows the plan for the next years. After which year should the firm stop making it?`,
      tables: [table(['Year', 'Contribution (₹ lakh)', 'Fixed cost that ends with the product (₹ lakh)', 'Share of general overhead (₹ lakh)'], c.map((x, i) => [`Year ${i + 5}`, String(x), String(at(own, i)), String(shared)]))],
      conventions: ['The general overhead of the firm does not change if the product is given up.', 'The tools have no sale value, and the freed space has no other use.'],
      hints: ['Which cost would the firm save by stopping?', 'Compare it with the contribution of each year.'],
      working: c.map((x, i) => ({ title: `Year ${i + 5}`, text: `${x} − ${at(own, i)} = ${at(left, i) < 0 ? `−${-at(left, i)}` : at(left, i)}` })),
      explanation: `Up to year ${last + 5} the product brings more than the cost that would end with it. In year ${last + 6} it no longer does. The share of general overhead is no reason to stop, for other products would have to carry it.`,
      correct: y(last),
      errors: others.map((i, k) => err(y(i), reason(i)[0], reason(i)[1], k === 0 ? true : undefined)),
    };
  },
  check(q) {
    const rows = rowsOf(q);
    const good = rows.filter((r) => readNumber(r[1]) > readNumber(r[2]));
    return `After ${at(at(good, good.length - 1), 0).toLowerCase()}`;
  },
});

const relaunch = figureTemplate({
  id: 'K17.gain-from-a-second-life',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const p = rng.pick(n.price);
    const [c, d] = [p * 0.4, p * rng.pick([0.2, 0.25, 0.3])];
    const b = rng.pick([500, 1000, 2000]);
    const without = [rng.int(5, 7), rng.int(3, 4), rng.int(1, 2)].map((k) => k * b);
    const withIt = [rng.int(10, 12), rng.int(9, 11), rng.int(6, 8)].map((k) => k * b);
    const extra = sum(withIt) - sum(without);
    const eat = rng.pick([10, 20, 25]);
    const gross = extra * c;
    const other = ((extra * eat) / 100) * d;
    const cost = lakhs(gross * rng.pick([0.3, 0.4, 0.5]));
    const answer = gross - other - cost;
    if (!whole(c, d, (extra * eat) / 100) || cost === 0 || answer < LAKH) return null;
    return {
      text: `Sales of the ${n.one} of ${n.firm} are falling. New colours, a longer guarantee and a campaign for ${rupees(cost)} could give it a second life. The table shows the units with and without this step. Each unit brings a contribution of ${rupees(c)}, after the cost of the longer guarantee. ${eat}% of the **extra** units would be bought by people who would otherwise take another product of the firm, which brings ${rupees(d)} a unit. What does the step gain?`,
      tables: [table(['Year', 'Units without it', 'Units with it'], without.map((u, i) => [`Year ${i + 6}`, count(u), count(at(withIt, i))]))],
      conventions: [NO_TIME_VALUE],
      hints: ['Only the extra units count.', 'What does the firm lose on its other product?'],
      working: [
        { title: 'Extra units', text: `${count(sum(withIt))} − ${count(sum(without))} = ${count(extra)}` },
        { title: 'Contribution', text: `${count(extra)} × ${rupees(c)} = ${rupees(gross)}` },
        { title: 'Lost on the other product', text: `${count(extra)} × ${eat}% × ${rupees(d)} = ${rupees(other)}` },
        { title: 'Gain', text: `${rupees(gross)} − ${rupees(other)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The second life is worth ${rupees(answer)}. A part of the new sales is only moved from one shelf of the firm to another. This is called cannibalisation.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err(gross - cost, 'Overlooked what the other product loses.', `${eat}% of the extra units only take the place of another product.`),
        err(gross - (gross * eat) / 100 - cost, `Left out ${eat}% of the contribution.`, `The firm keeps ${rupees(c)} on these units and loses ${rupees(d)} on the other product.`),
        err(sum(withIt) * c - other - cost, 'Counted all units and not only the extra ones.', 'Some units would be sold without the step as well.'),
        err(gross - other, 'Left out the cost of the step.', 'It must be earned first.'),
        err(gross - other - 2 * cost, 'Took the cost of the step off twice.', 'It is paid once.'),
      ].filter((e) => e.value > 0)), 3),
    };
  },
  check(q) {
    const [cost = NaN, c = NaN, d = NaN] = amounts(q);
    const extra = sum(rowsOf(q).map((r) => readNumber(r[2]) - readNumber(r[1])));
    return Math.round(extra * c - ((extra * at(percents(q), 0)) / 100) * d - cost);
  },
});

export const choiceTemplates: Template[] = [priceForReturn, breakEven, path, batches, onTime, dearer, lastYear, relaunch].map((t) => twoMarks(t as Template));
