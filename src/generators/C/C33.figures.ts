/**
 * C33 figure templates: differential cost and revenue between two choices, rework and a change of material, and
 * marginal and absorption costing over several years, with opening stock at old rates. Each `check` works the
 * figure again from the printed question.
 */
import { table } from '@/content/rich';
import { absorptionBreakEven, yearsBothWays } from '@/engine/costing/twoSystems';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, pickProduct, readNumber, rupees, sum, val } from './costing.shared';
import { signedErrors, twoMarks } from './C22.shared';
import type { McqQuestion } from '@/content/types';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const NIL = 'There is no stock at the start of the first year.';
const RATE_HELD = 'Costs per unit and the overhead rate are the same in every year.';
const ACTUAL = 'Under- or over-absorbed overhead is taken to the profit and loss of the year.';
const FIFO = 'Goods in stock at the start are sold first.';

// ---------------------------------------------------------------- c1: differential cost

const smallerOutput = figureTemplate({
  id: 'C33.cost-saved-by-a-smaller-output',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, high] = [pickFirm(rng), rng.step(6000, 15_000, 1000)];
    const low = high - 1000 * rng.int(1, Math.floor(high / 3000));
    const [m, w] = [rng.int(20, 70), rng.int(12, 40)];
    const upkeep = [rng.step(60_000, 120_000, 1000), 0] as [number, number];
    upkeep[1] = upkeep[0] - 1000 * rng.int(4, 15);
    const inspection = rng.step(24_000, 60_000, 1000);
    const rent = rng.step(80_000, 200_000, 5000);
    const at = (u: number, i: 0 | 1) => [u * m, u * w, upkeep[i], i === 0 ? 2 * inspection : inspection, rent];
    const [a, b] = [at(high, 0), at(low, 1)];
    const answer = sum(a) - sum(b);
    const labels = ['Materials', 'Wages', 'Power and upkeep', 'Inspectors', 'Rent and insurance'];
    return {
      text: `${f} may cut its output from ${count(high)} to ${count(low)} units a month. The table shows the cost of a month at each level. What is the decremental cost, that is, the cost saved by the cut?`,
      tables: [table(['Cost of a month', `${count(high)} units`, `${count(low)} units`], labels.map((l, i) => [l, rupees(a[i] as number), rupees(b[i] as number)]))],
      hints: ['Compare the two columns line by line.'],
      working: [
        { title: 'Total cost', text: `${rupees(sum(a))} at ${count(high)} units and ${rupees(sum(b))} at ${count(low)} units` },
        { title: 'Decremental cost', text: `${rupees(sum(a))} − ${rupees(sum(b))} = ${rupees(answer)}` },
      ],
      explanation: `The cut saves ${rupees(answer)}. It takes in every cost that falls, fixed or variable, and leaves out rent and insurance, which do not move.`,
      answer,
      errors: [
        err((sum(a) * (high - low)) / high, 'Cut the whole cost in proportion to output.', 'Some costs do not fall in step with output, and the rent does not fall at all.', true),
        err((high - low) * (m + w), 'Counted materials and wages only.', 'Upkeep falls too, and one inspector is no longer needed.'),
        err(answer - inspection, 'Left out the inspectors, as their cost is fixed.', 'A fixed cost that falls with the change is part of the cost saved.'),
        err(answer - (upkeep[0] - upkeep[1]), 'Left out the saving in power and upkeep.', 'Every line that falls is part of the cost saved.'),
      ],
    };
  },
  check: (q) => rowsOf(q).reduce((s, r) => s + readNumber(r[1]) - readNumber(r[2]), 0),
});

const perExtraUnit = figureTemplate({
  id: 'C33.differential-cost-of-each-extra-unit',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [low, high] = rng.pick([[8000, 10_000], [6000, 10_000], [6000, 8000], [7500, 10_000], [12_000, 15_000], [9000, 12_000]] as const);
    const x = rng.int(120, 420);
    const answer = Math.round(x * (0.45 + 0.35 * rng.next()));
    const later = (low * x + (high - low) * answer) / high;
    if (!whole(later) || x - later < 4) return null;
    return {
      text: `At ${f}, all costs together come to ${rupees(x)} a unit when ${count(low)} units are made in a month, and to ${rupees(later)} a unit when ${count(high)} units are made. What is the differential cost of each extra unit when output goes from ${count(low)} to ${count(high)} units?`,
      hints: ['Work with total costs, not with costs per unit.'],
      working: [
        { title: 'Total costs', text: `${count(low)} × ${rupees(x)} = ${rupees(low * x)}; ${count(high)} × ${rupees(later)} = ${rupees(high * later)}` },
        { title: 'Differential cost', text: `${rupees(high * later)} − ${rupees(low * x)} = ${rupees(high * later - low * x)} for ${count(high - low)} units` },
        { title: 'For each extra unit', text: `${rupees(high * later - low * x)} ÷ ${count(high - low)} = ${rupees(answer)}` },
      ],
      explanation: `Each extra unit adds ${rupees(answer)}, much less than the average of ${rupees(later)}, because part of the cost is there already.`,
      answer,
      errors: [
        err(later, 'Took the average cost at the higher output.', 'That average also holds costs that were there before the extra units.', true),
        err(x - later, 'Took the fall in the average cost.', 'The fall in the average is not what an extra unit costs.'),
        err((x + later) / 2, 'Took the middle of the two averages.', 'Compare total costs, then divide by the extra units.'),
        err((low * x) / high, 'Spread the old total cost over the new output.', 'The extra units have a cost of their own.'),
        err((high * later - low * x) / high, 'Divided the differential cost by all the units.', 'Divide it by the extra units only.'),
      ],
    };
  },
  check(q) {
    const [x = NaN, later = NaN] = amounts(q);
    const m = /from ([\d,]+) to ([\d,]+) units/.exec(q.prompt.text);
    const [low, high] = [readNumber(m?.[1]), readNumber(m?.[2])];
    return later - (low * (x - later)) / (high - low);
  },
});

// ---------------------------------------------------------------- c3: extra revenue against extra cost

const mostFixedCost = figureTemplate({
  id: 'C33.most-extra-fixed-cost-to-accept',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, units] = [pickFirm(rng), rng.step(4000, 12_000, 500)];
    const [variable, each] = [rng.int(60, 200), rng.int(40, 110)];
    const cut = rng.int(3, Math.floor(each / 6));
    const extra = 500 * rng.int(Math.ceil(units / 2500), Math.floor(units / 1000));
    const answer = extra * (each - cut) - units * cut;
    if (answer < 15_000) return null;
    return {
      text: `${f} sells ${count(units)} units a year at ${rupees(variable + each)}, with a variable cost of ${rupees(variable)} a unit. A drive to sell ${count(extra)} more units would need a price cut of ${rupees(cut)} on every unit sold, and some extra fixed cost for a new depot. What is the most that the depot may cost a year if profit is not to fall?`,
      hints: ['What does the price cut take away on the units sold already?', 'What do the extra units contribute at the new price?'],
      working: [
        { title: 'Extra units', text: `${count(extra)} × (${rupees(each)} − ${rupees(cut)}) = ${rupees(extra * (each - cut))}` },
        { title: 'Lost on present units', text: `${count(units)} × ${rupees(cut)} = ${rupees(units * cut)}` },
        { title: 'Most for the depot', text: `${rupees(extra * (each - cut))} − ${rupees(units * cut)} = ${rupees(answer)}` },
      ],
      explanation: `Extra revenue less extra variable cost is ${rupees(answer)}. At that depot cost the plan changes nothing; below it, profit rises.`,
      answer,
      errors: [
        err(extra * (each - cut), 'Left out the price cut on the present units.', 'Every unit is sold at the lower price, so revenue is lost on the old units too.', true),
        err(extra * (each - cut) - (units + extra) * cut, 'Took the price cut off the extra units twice.', 'The lower contribution of the extra units already holds the cut.'),
        err(extra * each - units * cut, 'Took the extra units at the old price.', 'They sell at the lower price as well.'),
        err(extra * each, 'Left out the price cut altogether.', 'It lowers the revenue of old and new units.'),
        err((units + extra) * (each - cut), 'Took the whole contribution at the new price.', 'Compare it with the contribution earned now.'),
        err(extra * (variable + each - cut) - units * cut, 'Left out the variable cost of the extra units.', 'Extra units bring extra variable cost.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, variable = NaN, cut = NaN] = amounts(q);
    const [units, extra] = [grab(q, /sells ([\d,]+) units/), grab(q, /sell ([\d,]+) more/)];
    return (units + extra) * (price - cut - variable) - units * (price - variable);
  },
});

const PROFIT = (n: number) => `${n > 0 ? 'Rises' : 'Falls'} by ${rupees(Math.abs(n))}`;
const PROFIT_FLIP = { mistake: 'Read a fall as a rise, or a rise as a fall.', why: 'Profit rises only when the extra revenue is more than the extra cost.' };

const nextLevel = computedTextTemplate({
  id: 'C33.profit-when-output-moves-up',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const [low, high] = rng.pick([[60, 80], [70, 90], [80, 100], [60, 90], [75, 100]] as const);
    const full = 1000 * rng.int(8, 20);
    const [u1, u2] = [(full * low) / 100, (full * high) / 100];
    const p1 = rng.step(150, 400, 10);
    const p2 = p1 - rng.step(5, 25, 5);
    const v = Math.round((p1 * (0.45 + 0.25 * rng.next())) / 5) * 5;
    const [semi1, fixed] = [rng.step(60_000, 160_000, 5000), rng.step(150_000, 400_000, 10_000)];
    const semi2 = semi1 + rng.step(10_000, 40_000, 5000);
    const more = rng.step(20_000, 90_000, 5000);
    const [c1, c2] = [u1 * v + semi1 + fixed, u2 * v + semi2 + fixed + more];
    const answer = u2 * p2 - u1 * p1 - (c2 - c1);
    if (!whole(u1, u2) || answer === 0 || Math.abs(answer) > 0.4 * (u1 * p1 - c1) || u1 * p1 - c1 < 60_000) return null;
    const errors = signedErrors(rng, answer, [
      err((u2 - u1) * p1 - (c2 - c1), 'Took the extra units at the old price.', 'All units, old and new, sell at the lower price.', true),
      err((u2 - u1) * p2 - (c2 - c1), 'Priced the extra units rightly and left out the loss on the old ones.', 'The lower price holds for the units sold before as well.'),
      err(answer + more, 'Left out the extra fixed cost.', 'It arises only because of the move, so it belongs to it.'),
      err(answer + (semi2 - semi1), 'Left out the rise in semi-variable cost.', 'It is part of the extra cost.'),
      err(answer - fixed, 'Charged the present fixed cost to the move.', 'It is paid at both levels.'),
    ], PROFIT, PROFIT_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} works at ${low}% of capacity and may move to ${high}%. What happens to its yearly profit if it does?`,
      tables: [table(['Particulars', `At ${low}%`, `At ${high}%`], [
        ['Units made and sold', count(u1), count(u2)],
        ['Selling price of every unit', rupees(p1), rupees(p2)],
        ['Variable cost per unit', rupees(v), rupees(v)],
        ['Semi-variable cost', rupees(semi1), rupees(semi2)],
        ['Fixed cost', rupees(fixed), rupees(fixed + more)],
      ])],
      hints: ['Find the extra revenue first, from total sales.', 'Then find the extra cost of each kind.'],
      working: [
        { title: 'Extra revenue', text: `${rupees(u2 * p2)} − ${rupees(u1 * p1)} = ${rupees(u2 * p2 - u1 * p1)}` },
        { title: 'Extra cost', text: `${rupees((u2 - u1) * v)} + ${rupees(semi2 - semi1)} + ${rupees(more)} = ${rupees(c2 - c1)}` },
        { title: 'Result', text: `The ${answer > 0 ? 'revenue' : 'cost'} rises by ${rupees(Math.abs(answer))} more than the ${answer > 0 ? 'cost' : 'revenue'}` },
      ],
      explanation: `Profit ${PROFIT(answer).toLowerCase()}. ${answer > 0 ? 'The move is worth while on these figures.' : 'The larger output does not pay, though it lowers the fixed cost of each unit.'}`,
      correct: PROFIT(answer),
      errors,
    };
  },
  check(q) {
    const profit = (c: number) => readNumber(rowsOf(q)[0]?.[c]) * (val(q, 'Selling price of every unit', c) - val(q, 'Variable cost per unit', c)) - val(q, 'Semi-variable cost', c) - val(q, 'Fixed cost', c);
    return PROFIT(profit(2) - profit(1));
  },
});

// ---------------------------------------------------------------- c4: rework, further work, a change of material

const furtherWork = figureTemplate({
  id: 'C33.gain-from-further-work',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p, units] = [pickFirm(rng), pickProduct(rng), 50 * rng.int(4, 20)];
    const [now, work, gain] = [rng.int(60, 200), rng.int(20, 80), rng.int(12, 70)];
    const later = now + work + gain;
    const cost = later - rng.int(3, work + gain - 5);
    const answer = units * gain;
    if (cost === later - work) return null;
    return {
      text: `${f} is left with ${count(units)} ${p.many} of last year’s design. They cost ${rupees(cost)} each to make. They can be sold as they are for ${rupees(now)} each, or altered at a cost of ${rupees(work)} each and then sold for ${rupees(later)}. How much better off is the firm if it alters them?`,
      hints: ['Which costs and receipts are different between the two choices?'],
      working: [
        { title: 'Extra revenue', text: `${rupees(later)} − ${rupees(now)} = ${rupees(work + gain)} each` },
        { title: 'Extra cost', text: `${rupees(work)} each` },
        { title: 'Gain', text: `${count(units)} × (${rupees(work + gain)} − ${rupees(work)}) = ${rupees(answer)}` },
      ],
      explanation: `The ${rupees(cost)} spent on each one is the same in both cases, so it plays no part. Altering them leaves the firm ${rupees(answer)} better off.`,
      answer,
      errors: [
        err(units * (later - work), 'Left out the price they fetch as they are.', 'That price is given up if they are altered.', true),
        err(units * (later - cost), 'Took what they cost from the final price.', 'What they cost is past. Compare the two choices still open.'),
        err(units * (cost - now), 'Worked out the loss on selling them as they are.', 'What they cost is past and cannot be changed now.'),
        err(units * (work + gain), 'Left out the cost of the alteration.', 'It is an extra cost of that choice.'),
      ],
    };
  },
  check(q) {
    const [, now = NaN, work = NaN, later = NaN] = amounts(q);
    return grab(q, /left with ([\d,]+)/) * (later - work) - grab(q, /left with ([\d,]+)/) * now;
  },
});

const REWORK = (n: number) => (n > 0 ? `Rework them: better by ${rupees(n)}` : `Sell them as scrap: better by ${rupees(-n)}`);
const reworkOrScrap = computedTextTemplate({
  id: 'C33.rework-or-scrap',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const [f, p, units] = [pickFirm(rng), pickProduct(rng), 50 * rng.int(4, 16)];
    const [material, wages] = [rng.int(10, 50), 10 * rng.int(3, 9)];
    const [power, fixedRate] = [rng.pick([10, 20, 30]), rng.pick([60, 80, 100, 120])];
    const [oh, fixedOh] = [(wages * power) / 100, (wages * fixedRate) / 100];
    const scrap = rng.int(30, 110);
    const each = rng.pick([-1, 1]) * rng.int(6, Math.max(8, Math.floor(fixedOh * 0.9)));
    const price = scrap + material + wages + oh + each;
    const answer = units * each;
    const errors = signedErrors(rng, answer, [
      err(units * (each - fixedOh), 'Charged fixed overhead to the rework.', 'It is absorbed in the books, but the firm pays no more of it.', true),
      err(units * (each + scrap), 'Left out the scrap value.', 'It is given up if they are reworked.'),
      err(units * (each + oh), 'Left out the variable overhead.', 'It is an extra cost of the rework.'),
      err(units * (each + wages + oh), 'Left out the wages and variable overhead of the rework.', 'Both are paid only if the goods are reworked.'),
    ], REWORK, { mistake: 'Chose the wrong course.', why: 'Rework pays only if the extra price is more than the extra cost.' });
    if (errors === null) return null;
    return {
      text: `${f} finds that ${count(units)} ${p.many} have failed inspection. They have cost ${rupees(price + rng.int(20, 90))} each so far. As scrap they fetch ${rupees(scrap)} each. Reworked, they would sell for ${rupees(price)} each. Rework takes material of ${rupees(material)} and extra wages of ${rupees(wages)} for each. Overhead is charged at ${power + fixedRate}% of wages, of which ${power}% is variable. Which course is better, and by how much?`,
      hints: ['Which part of the overhead will really be spent?', 'What does the firm give up if it reworks them?'],
      working: [
        { title: 'Extra cost for each', text: `${rupees(material)} + ${rupees(wages)} + ${power}% of ${rupees(wages)} = ${rupees(material + wages + oh)}` },
        { title: 'Extra revenue for each', text: `${rupees(price)} − ${rupees(scrap)} = ${rupees(price - scrap)}` },
        { title: 'Difference', text: `${rupees(Math.abs(each))} each, or ${rupees(Math.abs(answer))} on ${count(units)}` },
      ],
      explanation: `${REWORK(answer)}. The cost so far and the fixed overhead are the same either way.`,
      correct: REWORK(answer),
      errors,
    };
  },
  check(q) {
    const [, scrap = NaN, price = NaN, material = NaN, wages = NaN] = amounts(q);
    const v = grab(q, /of which (\d+)% is variable/) / 100;
    return REWORK(Math.round(grab(q, /finds that ([\d,]+)/) * (price - scrap - material - wages * (1 + v))));
  },
});

const COST = (n: number) => `${n > 0 ? 'Rises' : 'Falls'} by ${rupees(Math.abs(n))}`;
const newMaterial = computedTextTemplate({
  id: 'C33.a-change-of-material',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const [f, units] = [pickFirm(rng), rng.step(1000, 4000, 200)];
    const [kg1, kg2] = rng.pick([[4, 4], [5, 4], [3, 3], [5, 5], [4, 3]] as const);
    const [h1, h2] = rng.pick([[3, 2], [4, 3], [5, 3], [4, 2]] as const);
    const [r1, wage, oh] = [rng.int(20, 60), 10 * rng.int(4, 9), rng.int(6, 20)];
    const r2 = r1 + rng.int(6, 40);
    const mould = rng.step(10_000, 50_000, 5000);
    const [material, labour, power] = [kg2 * r2 - kg1 * r1, (h1 - h2) * wage, (h1 - h2) * oh];
    const answer = units * (material - labour - power) + mould;
    if (material <= 0 || answer === 0 || Math.abs(answer) > 0.5 * units * (labour + material)) return null;
    const errors = signedErrors(rng, answer, [
      err(answer + units * power, 'Left out the saving in variable overhead.', 'It is paid by the hour, so fewer hours save it.', true),
      err(answer - mould, 'Left out the new mould.', 'It is bought only because of the change.'),
      err(answer + mould, 'Counted the mould twice.', 'It is bought once for the year.'),
      err(units * material + mould, 'Looked at the cost of material only.', 'The new material also saves working time.'),
    ], COST, { mistake: 'Read a rise as a fall, or a fall as a rise.', why: 'Set the extra material and mould against the hours saved.' });
    if (errors === null) return null;
    return {
      text: `${f} makes ${count(units)} units a year. A dearer material would be quicker to work, but it needs a new mould every year, costing ${rupees(mould)}. What happens to the yearly cost if the firm changes to it?`,
      tables: [table(['For each unit', 'Present material', 'New material'], [
        ['Material', `${kg1} kg at ${rupees(r1)}`, `${kg2} kg at ${rupees(r2)}`],
        ['Labour', `${h1} hours at ${rupees(wage)}`, `${h2} hours at ${rupees(wage)}`],
        ['Variable overhead', `${rupees(oh)} an hour`, `${rupees(oh)} an hour`],
      ])],
      conventions: ['Workers are paid only for hours worked. Fixed overhead does not change.'],
      hints: ['Compare the two materials line by line.'],
      working: [
        { title: 'Extra material', text: `${rupees(kg2 * r2)} − ${rupees(kg1 * r1)} = ${rupees(material)} a unit` },
        { title: 'Hours saved', text: `${h1 - h2} × (${rupees(wage)} + ${rupees(oh)}) = ${rupees(labour + power)} a unit` },
        { title: 'In a year', text: `Extra material ${rupees(units * material)} and mould ${rupees(mould)}, against a saving of ${rupees(units * (labour + power))}` },
      ],
      explanation: `The yearly cost ${COST(answer).toLowerCase()}, so the change ${answer < 0 ? 'pays' : 'does not pay'}.`,
      correct: COST(answer),
      errors,
    };
  },
  check(q) {
    const pair = (r: number, c: number) => (rowsOf(q)[r]?.[c] ?? '').match(/\d[\d,]*/g)?.map((x) => Number(x.replace(/,/g, ''))) ?? [];
    const cost = (c: number) => {
      const [[kg = NaN, rate = NaN], [h = NaN, wage = NaN], [oh = NaN]] = [pair(0, c), pair(1, c), pair(2, c)];
      return kg * rate + h * (wage + oh);
    };
    return COST(grab(q, /makes ([\d,]+) units/) * (cost(2) - cost(1)) + (amounts(q)[0] ?? NaN));
  },
});

// ---------------------------------------------------------------- c5: two systems over several years

const YEARS = ['Year 1', 'Year 2', 'Year 3', 'Year 4'] as const;
const whichYear = computedTextTemplate({
  id: 'C33.year-with-the-higher-absorption-profit',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const f = pickFirm(rng);
    const base = rng.step(6000, 14_000, 1000);
    const start = rng.step(3000, 5000, 500);
    const right = rng.int(0, 3);
    let stock = start;
    const lines = YEARS.map((_, i) => {
      const made = base + 500 * rng.int(-3, 3);
      const change = i === right ? 500 * rng.int(1, 3) : -500 * rng.int(0, 2);
      stock += change;
      return { made, sold: made - change, change };
    });
    const others = [0, 1, 2, 3].filter((i) => i !== right);
    if (stock < 0 || others.every((i) => lines[i]?.change === 0)) return null;
    const top = (k: 'made' | 'sold') => others.reduce((a, b) => ((lines[b]?.[k] ?? 0) > (lines[a]?.[k] ?? 0) ? b : a));
    const reason = (i: number) => {
      const l = lines[i] as (typeof lines)[0];
      return l.change === 0 ? 'Made and sold are equal in that year, so the two profits agree.' : `Stock falls by ${count(-l.change)} units in that year, so absorption costing shows the lower profit.`;
    };
    const main = top('sold');
    return {
      text: `${f} began Year 1 with ${count(start)} units in stock. In which year does absorption costing show a higher profit than marginal costing?`,
      tables: [table(['Year', 'Units made', 'Units sold'], lines.map((l, i) => [YEARS[i] as string, count(l.made), count(l.sold)]))],
      conventions: [RATE_HELD, ACTUAL],
      hints: ['In which year does the stock grow?'],
      working: lines.map((l, i) => ({ title: YEARS[i] as string, text: l.change === 0 ? 'Stock does not change' : `Stock ${l.change > 0 ? 'rises' : 'falls'} by ${count(Math.abs(l.change))} units` })),
      explanation: `${YEARS[right]}. Stock grows only in that year, so part of its fixed overhead is carried forward.`,
      correct: YEARS[right] as string,
      errors: others.map((i) => err(YEARS[i] as string, i === main ? 'Chose the year with high sales.' : 'Did not compare units made with units sold.', reason(i), i === main ? true : undefined)),
    };
  },
  check: (q) => rowsOf(q).find((r) => readNumber(r[1]) > readNumber(r[2]))?.[0] ?? '',
});

const gapOverYears = figureTemplate({
  id: 'C33.gap-over-three-years',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, rate] = [pickFirm(rng), rng.int(12, 60)];
    const normal = rng.step(8000, 16_000, 1000);
    const lines = [0, 1, 2].map((i) => {
      const made = normal - 500 * rng.int(0, 4);
      return { made, sold: made + 500 * (i === 0 ? -rng.int(2, 6) : rng.int(-3, 3)), fixed: normal * rate };
    });
    const got = yearsBothWays(lines, { contribution: 2 * rate, rate });
    const closing = got.map((y) => y.closing) as [number, number, number];
    const answer = closing[2] * rate;
    if (closing.some((c) => c < 500) || closing[2] === closing[1] || closing[1] === closing[0]) return null;
    return {
      text: `${f} began business three years ago. It absorbs fixed production overhead at ${rupees(rate)} a unit. By how much is its total profit of the three years higher by absorption costing than by marginal costing?`,
      tables: [table(['Year', 'Units made', 'Units sold'], lines.map((l, i) => [YEARS[i] as string, count(l.made), count(l.sold)]))],
      conventions: [NIL, RATE_HELD, ACTUAL],
      hints: ['How much stock is left at the end of the third year?'],
      working: [
        { title: 'Stock at the end', text: `Made ${count(sum(lines.map((l) => l.made)))} − sold ${count(sum(lines.map((l) => l.sold)))} = ${count(closing[2])} units` },
        { title: 'Overhead in it', text: `${count(closing[2])} × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: `Over the three years together, only the overhead still held in stock at the end separates the two totals: ${rupees(answer)}.`,
      answer,
      errors: [
        err(Math.abs(closing[2] - closing[1]) * rate, 'Took the change in stock in the last year only.', 'That is the gap for the third year. The question asks for three years together.', true),
        err(sum(closing) * rate, 'Added the closing stocks of all three years.', 'Stock at the end of one year is the opening stock of the next, and is set off there.'),
        err(closing[0] * rate, 'Took the first year only.', 'Stock moved in the later years as well.'),
        err((closing[2] * rate) / 3, 'Took a third of the overhead in stock.', 'The whole of it is still to be charged.'),
        err(closing[1] * rate, 'Stopped at the end of the second year.', 'The third year changed the stock again.'),
      ],
    };
  },
  check: (q) => rowsOf(q).reduce((s, r) => s + readNumber(r[1]) - readNumber(r[2]), 0) * (amounts(q)[0] ?? NaN),
});

const makeToReport = figureTemplate({
  id: 'C33.output-needed-to-report-a-profit',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [rate, spare] = [rng.int(10, 50), rng.int(15, 60)];
    const normal = rng.step(8000, 16_000, 1000);
    const sold = normal - 500 * rng.int(2, 6);
    const answer = sold + 250 * rng.int(2, 14);
    const fixed = normal * rate;
    const each = rate + spare;
    const marginal = sold * each - fixed;
    const target = marginal + (answer - sold) * rate;
    if (marginal < 20_000 || answer === normal || target % 100 !== 0) return null;
    return {
      text: `${f} will sell ${count(sold)} units this year, whatever it makes. It uses absorption costing. Contribution is ${rupees(each)} a unit. Fixed production overhead is ${rupees(fixed)} a year and is absorbed on a normal output of ${count(normal)} units. The factory manager is judged on profit and wants to report ${rupees(target)}. How many units must be made for that?`,
      conventions: ['There is no opening stock.', ACTUAL],
      hints: ['What would the profit be if only the units sold were made?', 'What does each unit made for stock add to the reported profit?'],
      working: [
        { title: 'Profit if stock does not change', text: `${count(sold)} × ${rupees(each)} − ${rupees(fixed)} = ${rupees(marginal)}` },
        { title: 'Overhead rate', text: `${rupees(fixed)} ÷ ${count(normal)} = ${rupees(rate)} a unit` },
        { title: 'Units for stock', text: `(${rupees(target)} − ${rupees(marginal)}) ÷ ${rupees(rate)} = ${count(answer - sold)}` },
        { title: 'Output', text: `${count(sold)} + ${count(answer - sold)} = ${count(answer)}` },
      ],
      explanation: `Each unit made for stock lifts the reported profit by ${rupees(rate)}, though it brings in no money. Marginal costing would show ${rupees(marginal)} whatever the output.`,
      answer,
      errors: [
        err(sold + (target - marginal) / each, 'Took each unit made for stock to add its contribution.', 'Contribution is earned only when a unit is sold.', true),
        err((fixed + target) / each, 'Found the units to be sold for that profit.', `Sales are fixed at ${count(sold)} units.`),
        err(answer - sold, 'Gave only the units made for stock.', 'The units to be sold must be made as well.'),
        err(normal, 'Took the normal output.', 'At that output the reported profit is not the one wanted.'),
        err(sold + (target - marginal) / spare, 'Divided by contribution less the overhead rate.', 'A unit put into stock carries the overhead rate forward and earns nothing else.'),
      ],
    };
  },
  check(q) {
    const [each = NaN, fixed = NaN, target = NaN] = amounts(q);
    const [sold, normal] = [grab(q, /will sell ([\d,]+)/), grab(q, /normal output of ([\d,]+)/)];
    const rate = fixed / normal;
    return (target + fixed - sold * (each - rate)) / rate;
  },
});

// ---------------------------------------------------------------- c6: normal output, and stock at old rates

const normalOutput = figureTemplate({
  id: 'C33.normal-output-behind-the-rate',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [rate, answer] = [rng.int(10, 60), rng.step(8000, 20_000, 500)];
    const fixed = rate * answer;
    const made = answer - 500 * rng.int(1, 5);
    const stock = 250 * rng.int(2, 10);
    const marginal = 1000 * rng.int(80, 400);
    const absorption = marginal + stock * rate;
    if (absorption % 100 !== 0) return null;
    return {
      text: `In its first year ${f} made ${count(made)} units and sold ${count(made - stock)}. Its fixed production overhead was ${rupees(fixed)}. The profit was ${rupees(marginal)} by marginal costing and ${rupees(absorption)} by absorption costing. On what normal output is the overhead rate based?`,
      conventions: [ACTUAL],
      hints: ['What makes the two profits differ?', 'Find the overhead in one unit of stock.'],
      working: [
        { title: 'Overhead held in stock', text: `${rupees(absorption)} − ${rupees(marginal)} = ${rupees(stock * rate)} on ${count(stock)} units` },
        { title: 'Rate', text: `${rupees(stock * rate)} ÷ ${count(stock)} = ${rupees(rate)} a unit` },
        { title: 'Normal output', text: `${rupees(fixed)} ÷ ${rupees(rate)} = ${count(answer)}` },
      ],
      explanation: `The rate of ${rupees(rate)} comes from ${count(answer)} units, more than the ${count(made)} made, so some overhead was under-absorbed.`,
      answer,
      errors: [
        err(made, 'Took the actual output.', 'With that rate the two profits would differ by another sum.', true),
        err(made - stock, 'Took the units sold.', 'The rate is found from the overhead held in the closing stock.'),
        err((fixed * stock) / (absorption - marginal) - stock, 'Took the closing stock off the normal output.', 'The rate already points to the whole normal output.'),
        err((fixed * stock) / (absorption - marginal) + stock, 'Added the closing stock to the normal output.', 'The rate already points to the whole normal output.'),
      ],
    };
  },
  check(q) {
    const [fixed = NaN, marginal = NaN, absorption = NaN] = amounts(q);
    return fixed / ((absorption - marginal) / (grab(q, /made ([\d,]+) units/) - grab(q, /sold ([\d,]+)/)));
  },
});

const oldStockMarginal = figureTemplate({
  id: 'C33.marginal-profit-with-older-stock',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const opening = rng.step(500, 2000, 100);
    const made = rng.step(6000, 12_000, 500);
    const sold = made + opening - rng.step(300, 2400, 100);
    const v0 = rng.int(100, 260);
    const v1 = v0 + rng.int(8, 40);
    const [price, rate0] = [v1 + rng.int(60, 140), rng.int(15, 50)];
    const fixed = 1000 * Math.round((sold * (price - v1) * (0.45 + 0.25 * rng.next())) / 1000);
    const answer = sold * price - opening * v0 - (sold - opening) * v1 - fixed;
    if (sold === made || sold <= opening) return null;
    const closing = made + opening - sold;
    return {
      text: `${f} gives these figures for the year 2026-27. What is its profit for the year by marginal costing?`,
      tables: [table(['Particulars', 'Figure'], [
        ['Opening stock', `${count(opening)} units`],
        ['Made in the year', `${count(made)} units`],
        ['Sold in the year', `${count(sold)} units`],
        ['Selling price', `${rupees(price)} a unit`],
        ['Variable cost last year', `${rupees(v0)} a unit`],
        ['Fixed overhead absorbed last year', `${rupees(rate0)} a unit`],
        ['Variable cost this year', `${rupees(v1)} a unit`],
        ['Fixed cost this year', rupees(fixed)],
      ])],
      conventions: [FIFO],
      hints: ['At what cost was the opening stock carried?', 'How many units made this year were sold?'],
      working: [
        { title: 'Cost of units sold', text: `${count(opening)} × ${rupees(v0)} + ${count(sold - opening)} × ${rupees(v1)} = ${rupees(opening * v0 + (sold - opening) * v1)}` },
        { title: 'Contribution', text: `${rupees(sold * price)} − ${rupees(opening * v0 + (sold - opening) * v1)} = ${rupees(answer + fixed)}` },
        { title: 'Profit', text: `${rupees(answer + fixed)} − ${rupees(fixed)} = ${rupees(answer)}` },
      ],
      explanation: `The opening stock comes in at last year’s variable cost, and the whole fixed cost of this year is charged. The profit is ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer - opening * (v1 - v0), 'Took the opening stock at this year’s variable cost.', 'It was made last year and is carried at last year’s cost.', true),
        err(answer - opening * rate0, 'Took the opening stock with fixed overhead in it.', 'Under marginal costing stock holds variable cost only.'),
        err(sold * price - opening * v0 - made * v1 - fixed, 'Charged the variable cost of all units made.', 'The closing stock is carried forward.'),
        err(answer - closing * (v1 - v0), 'Took units out of the closing stock at the older cost.', 'The older goods are sold first, so the closing stock is all from this year.'),
        err(answer + fixed, 'Stopped at contribution.', 'Take off the fixed cost of the year.'),
      ],
    };
  },
  check(q) {
    const v = (l: string) => val(q, l);
    const closing = v('Opening stock') + v('Made in the year') - v('Sold in the year');
    const cost = v('Opening stock') * v('Variable cost last year') + v('Made in the year') * v('Variable cost this year') - closing * v('Variable cost this year');
    return v('Sold in the year') * v('Selling price') - cost - v('Fixed cost this year');
  },
});

const oldStockAbsorption = figureTemplate({
  id: 'C33.absorption-profit-with-older-stock',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [opening, normal, rate] = [rng.step(500, 1500, 100), rng.step(8000, 14_000, 1000), rng.int(15, 50)];
    const made = normal - 500 * rng.int(1, 4);
    const sold = made + opening - rng.step(300, 2000, 100);
    const t0 = rng.int(120, 300);
    const v1 = t0 - rate + rng.int(6, 30);
    const cost1 = v1 + rate;
    const price = cost1 + rng.int(30, 90);
    const fixed = normal * rate;
    const under = (normal - made) * rate;
    const answer = sold * price - opening * t0 - (sold - opening) * cost1 - under;
    if (answer < 40_000 || sold <= opening || sold === made || cost1 === t0) return null;
    return {
      text: `${f} uses absorption costing. What is its profit for the year 2026-27?`,
      tables: [table(['Particulars', 'Figure'], [
        ['Opening stock', `${count(opening)} units`],
        ['Value of opening stock', `${rupees(t0)} a unit`],
        ['Made in the year', `${count(made)} units`],
        ['Normal output of a year', `${count(normal)} units`],
        ['Sold in the year', `${count(sold)} units`],
        ['Selling price', `${rupees(price)} a unit`],
        ['Variable cost this year', `${rupees(v1)} a unit`],
        ['Fixed production overhead this year', rupees(fixed)],
      ])],
      conventions: [FIFO, 'The overhead rate is based on normal output.', ACTUAL],
      hints: ['Find the full cost of a unit made this year.', 'Was all the overhead of the year absorbed?'],
      working: [
        { title: 'Full cost this year', text: `${rupees(v1)} + ${rupees(fixed)} ÷ ${count(normal)} = ${rupees(cost1)}` },
        { title: 'Cost of units sold', text: `${count(opening)} × ${rupees(t0)} + ${count(sold - opening)} × ${rupees(cost1)} = ${rupees(opening * t0 + (sold - opening) * cost1)}` },
        { title: 'Under-absorbed', text: `${count(normal - made)} × ${rupees(rate)} = ${rupees(under)}` },
        { title: 'Profit', text: `${rupees(sold * price)} − ${rupees(opening * t0 + (sold - opening) * cost1)} − ${rupees(under)} = ${rupees(answer)}` },
      ],
      explanation: `Old stock at its old value, this year’s units at this year’s full cost, and overhead of ${rupees(under)} that no unit absorbed: the profit is ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + under, 'Left out the under-absorbed overhead.', 'Output was below normal, so part of the overhead was not charged to any unit.', true),
        err(answer - opening * (cost1 - t0), 'Took the opening stock at this year’s cost.', 'It is carried at the value given.'),
        err(answer + 2 * under, 'Added the under-absorbed overhead to profit.', 'It is a cost still to be charged.'),
        err(sold * price - opening * t0 - (sold - opening) * v1 - fixed, 'Charged the whole fixed overhead and left it out of the unit cost.', 'That is marginal costing, but for the opening stock.'),
        err(sold * price - sold * cost1 + under, 'Took all units at this year’s cost and added the under-absorbed overhead.', 'The opening stock has its own value, and under-absorption is a cost.'),
      ],
    };
  },
  check(q) {
    const v = (l: string) => val(q, l);
    const [o, m, s] = [v('Opening stock'), v('Made in the year'), v('Sold in the year')];
    const [vc, f] = [v('Variable cost this year'), v('Fixed production overhead this year')];
    const rate = f / v('Normal output of a year');
    // All cost of the year less what closing stock carries forward.
    return s * v('Selling price') - (o * v('Value of opening stock') + m * vc + f - (o + m - s) * (vc + rate));
  },
});

// ---------------------------------------------------------------- c7: what each system shows

const absorptionEven = figureTemplate({
  id: 'C33.no-profit-under-absorption-costing',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [rate, spare] = [rng.int(10, 40), rng.int(20, 70)];
    const normal = rng.step(8000, 16_000, 1000);
    const made = normal - 500 * rng.int(0, 5);
    const answer = rng.step(Math.ceil((made * 0.35) / 100) * 100, Math.floor((made * 0.85) / 100) * 100, 50);
    const production = normal * rate;
    const office = answer * spare - (production - made * rate);
    const each = rate + spare;
    if (office < 40_000 || absorptionBreakEven(made, { contribution: each, rate }, production + office) !== answer) return null;
    const usual = (production + office) / each;
    if (Math.abs(usual - answer) < 100) return null;
    return {
      text: `${f} will make ${count(made)} units this year. Contribution is ${rupees(each)} a unit. Fixed production overhead of ${rupees(production)} is absorbed on a normal output of ${count(normal)} units, and fixed office cost is ${rupees(office)}. How many units must it sell for its **absorption costing** profit to be nil?`,
      conventions: ['There is no opening stock. Office cost is charged in full to the year.', ACTUAL],
      hints: ['What does a unit sold leave after its full production cost?', 'Which fixed costs are charged to the year whatever is sold?'],
      working: [
        { title: 'Left by each unit sold', text: `${rupees(each)} − overhead of ${rupees(rate)} = ${rupees(spare)}` },
        { title: 'Charged to the year', text: `Office ${rupees(office)}${made < normal ? ` + under-absorbed ${rupees((normal - made) * rate)}` : ', with no under-absorption'} = ${rupees(answer * spare)}` },
        { title: 'Units', text: `${rupees(answer * spare)} ÷ ${rupees(spare)} = ${count(answer)}` },
      ],
      explanation: `At ${count(answer)} units sold, absorption costing shows no profit and no loss, because the units left in stock carry overhead forward. The usual break-even point is ${count(Math.round(usual))} units, and it does not depend on output.`,
      answer,
      errors: [
        err(usual, 'Found the usual break-even point.', 'That is where the marginal costing profit is nil. Absorption costing carries some overhead forward in stock.', true),
        err(office / spare, 'Left out the under-absorbed overhead.', 'Overhead that no unit absorbed is charged to the year.'),
        err((production + office) / spare, 'Charged all the fixed cost and took overhead off each unit as well.', 'The overhead absorbed by units made would be counted twice.'),
        err(office / each, 'Set only the office cost against the whole contribution.', 'Each unit sold also carries its share of production overhead.'),
        err(production / each, 'Left out the office cost.', 'It is charged to the year in full.'),
      ],
    };
  },
  check(q) {
    const [each = NaN, production = NaN, office = NaN] = amounts(q);
    const rate = production / grab(q, /normal output of ([\d,]+)/);
    return (production + office - grab(q, /will make ([\d,]+)/) * rate) / (each - rate);
  },
});

export const figureTemplates: Template[] = [
  smallerOutput, furtherWork, whichYear,
  perExtraUnit, mostFixedCost, reworkOrScrap, newMaterial, gapOverYears, normalOutput,
  nextLevel, makeToReport, oldStockMarginal, oldStockAbsorption, absorptionEven,
].map((t) => twoMarks(t));
