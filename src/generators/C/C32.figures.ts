/**
 * C32 figure templates: break-even of several products with fixed cost of their own, a mix that drifts, fixed
 * cost in steps, units at two rates of contribution, charts read in figures, and two firms compared. Each
 * `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { breakEvensInSteps, pathBreakEven, profitPath, unitsAtTwoRates } from '@/engine/costing/breakEven';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, readNumber, rupees, sum, val } from './costing.shared';
import { signedErrors, twoMarks } from './C22.shared';
import type { McqQuestion } from '@/content/types';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const SAME = 'Prices, variable cost per unit and fixed costs are as planned.';
const TRIOS = [['Asha', 'Usha', 'Nisha'], ['Alpha', 'Beta', 'Gamma'], ['Red', 'Blue', 'Green'], ['Mini', 'Midi', 'Maxi'], ['Lite', 'Plus', 'Max']] as const;
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const result = (n: number) => `${n > 0 ? 'Profit' : 'Loss'} of ${rupees(Math.abs(n))}`;
const RESULT_FLIP = { mistake: 'Read a loss as a profit, or a profit as a loss.', why: 'There is a profit only when contribution is more than fixed cost.' };

// ---------------------------------------------------------------- c1: the mix as one product

const UNIT_MIXES = [[50, 30, 20], [60, 30, 10], [40, 40, 20], [20, 30, 50], [30, 20, 50], [10, 30, 60], [50, 40, 10], [20, 60, 20]] as const;

const averageContribution = figureTemplate({
  id: 'C32.average-contribution-of-a-mix',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, names, mix] = [pickFirm(rng), rng.pick(TRIOS), rng.pick(UNIT_MIXES)];
    const each = [0, 1, 2].map(() => rng.step(20, 160, 10));
    // Shift one product so that the simple average is a whole number too.
    each[0] = (each[0] as number) + 10 * ((3 - ((sum(each) / 10) % 3)) % 3);
    const variable = [0, 1, 2].map(() => rng.int(50, 200));
    const answer = sum(mix.map((m, i) => m * (each[i] as number))) / 100;
    const simple = sum(each) / 3;
    if (!whole(answer, simple)) return null;
    return {
      text: `${f} sells three products. The table shows the share of each in the total number of units sold. How much does the firm earn in contribution, on average, on a unit sold?`,
      tables: [table(['Product', 'Selling price', 'Variable cost', 'Share of units'], names.map((n, i) => [n, rupees((variable[i] as number) + (each[i] as number)), rupees(variable[i] as number), `${mix[i]}%`]))],
      hints: ['Think of 100 units sold. How many are of each product?'],
      working: [
        { title: 'Contribution per unit', text: names.map((n, i) => `${n} ${rupees(each[i] as number)}`).join(', ') },
        { title: 'On 100 units', text: `${mix.map((m, i) => `${m} × ${rupees(each[i] as number)}`).join(' + ')} = ${rupees(answer * 100)}` },
        { title: 'On one unit', text: `${rupees(answer * 100)} ÷ 100 = ${rupees(answer)}` },
      ],
      explanation: `Weighted by units, the average is ${rupees(answer)}. Fixed cost ÷ this figure gives the break-even units of all products together.`,
      answer,
      errors: [
        err(simple, 'Took the simple average of the three contributions.', 'The products are not sold in equal numbers, so weight each by its share.', true),
        err(sum(mix.map((m, i) => m * (each[2 - i] as number))) / 100, 'Gave the shares to the wrong products.', 'Each contribution goes with the share in its own row.'),
        err(sum(mix.map((m, i) => m * (variable[i] as number))) / 100, 'Averaged the variable costs.', 'Take the variable cost from the price first.'),
        err(Math.max(...each), 'Used the product with the highest contribution.', 'All three are sold, in the shares given.'),
        err(Math.min(...each), 'Used the product with the lowest contribution.', 'All three are sold, in the shares given.'),
      ],
    };
  },
  check: (q) => rowsOf(q).reduce((s, r) => s + ((readNumber(r[1]) - readNumber(r[2])) * readNumber(r[3])) / 100, 0),
});

const totalUnits = figureTemplate({
  id: 'C32.total-units-for-a-profit',
  conceptId: 'c1',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, names] = [pickFirm(rng), rng.pick(TRIOS)];
    const batch = rng.pick([[3, 2, 1], [2, 2, 1], [4, 1, 1], [1, 3, 2], [2, 1, 5], [5, 3, 2]] as const);
    const each = [0, 1, 2].map(() => rng.int(15, 90));
    const set = sum(batch.map((b, i) => b * (each[i] as number)));
    const sets = rng.step(400, 1500, 50);
    const size = sum(batch);
    const profit = 1000 * rng.int(20, 90);
    const fixed = sets * set - profit;
    const answer = sets * size;
    if (fixed < 1.2 * profit) return null;
    return {
      text: `${f} sells three products in the ratio ${batch.join(':')} by units. Its fixed cost is ${rupees(fixed)} a month. How many units must it sell in all in a month to earn a profit of ${rupees(profit)}?`,
      tables: [table(['Product', 'Contribution per unit'], names.map((n, i) => [n, rupees(each[i] as number)]))],
      conventions: ['The mix does not change.'],
      hints: [`Take ${batch.join(' + ')} units as one batch.`, 'What must the contribution of all the batches cover?'],
      working: [
        { title: 'Contribution of a batch', text: `${batch.map((b, i) => `${b} × ${rupees(each[i] as number)}`).join(' + ')} = ${rupees(set)}` },
        { title: 'Batches', text: `(${rupees(fixed)} + ${rupees(profit)}) ÷ ${rupees(set)} = ${count(sets)}` },
        { title: 'Units', text: `${count(sets)} × ${size} = ${count(answer)}` },
      ],
      explanation: `${count(sets)} batches of ${size} units bring the contribution needed, ${rupees(fixed + profit)}.`,
      answer,
      errors: [
        err((3 * (fixed + profit)) / sum(each), 'Took the simple average of the three contributions.', 'The units are not sold in equal numbers, so work with the batch.', true),
        err((fixed * size) / set, 'Left out the profit wanted.', 'That is the break-even point.'),
        err(sets * batch[0], `Gave the units of ${names[0]} only.`, 'The question asks for all three products.'),
        err(((fixed + 2 * profit) * size) / set, 'Added the profit twice.', 'Contribution = fixed cost + profit.'),
        err(((fixed + profit) * size) / Math.max(...batch.map((b, i) => b * (each[i] as number))), 'Used only the product that gives most to the batch.', 'Every product in the batch contributes.'),
      ],
    };
  },
  check(q) {
    const batch = (/ratio (\d+):(\d+):(\d+)/.exec(q.prompt.text) ?? []).slice(1).map(Number);
    const [fixed = NaN, profit = NaN] = amounts(q);
    const average = rowsOf(q).reduce((s, r, i) => s + (readNumber(r[1]) * (batch[i] as number)) / sum(batch), 0);
    return (fixed + profit) / average;
  },
});

// ---------------------------------------------------------------- c2: own and common fixed cost

const ownCost = figureTemplate({
  id: 'C32.units-that-cover-their-own-cost',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, names] = [pickFirm(rng), rng.pick(TRIOS)];
    const [variable, each] = [rng.int(60, 240), rng.int(20, 90)];
    const answer = rng.step(400, 2400, 50);
    const own = answer * each;
    const share = 1000 * rng.int(Math.ceil((own * 0.5) / 1000), Math.floor((own * 2) / 1000));
    return {
      text: `${f} makes several products. The figures below are for one of them, ${names[1]}, for a year. How many units of ${names[1]} must be sold to cover the fixed cost that would stop if ${names[1]} were not made?`,
      tables: [table(['Particulars', 'Amount'], [
        ['Selling price', `${rupees(variable + each)} a unit`],
        ['Variable cost', `${rupees(variable)} a unit`],
        [`Advertising and supervisor for ${names[1]} alone`, `${rupees(own)} a year`],
        ['Share of factory rent charged to it', `${rupees(share)} a year`],
      ])],
      hints: ['Which of the two fixed costs would go on without this product?'],
      working: [
        { title: 'Contribution per unit', text: `${rupees(variable + each)} − ${rupees(variable)} = ${rupees(each)}` },
        { title: 'Units', text: `${rupees(own)} ÷ ${rupees(each)} = ${count(answer)}` },
      ],
      explanation: `Past ${count(answer)} units the product covers its own fixed cost and begins to help with the rent, which is paid for all products together.`,
      answer,
      errors: [
        err((own + share) / each, 'Added the share of the rent.', 'The rent would be paid even without this product.', true),
        err(share / each, 'Used the share of the rent alone.', 'The fixed cost that would stop is the advertising and the supervisor.'),
        err(own / (variable + each), 'Divided by the selling price.', 'The variable cost of each unit has to be paid first.'),
        err(own / variable, 'Divided by the variable cost.', 'Each unit gives its contribution towards fixed cost.'),
      ],
    };
  },
  check(q) {
    const t = rowsOf(q).map((r) => readNumber(r[1]));
    return (t[2] as number) / ((t[0] as number) - (t[1] as number));
  },
});

const ownAndCommon = figureTemplate({
  id: 'C32.mix-with-own-and-common-cost',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [a, b] = rng.pick([[2, 1], [3, 1], [3, 2], [1, 2], [2, 3], [4, 1], [1, 3]] as const);
    const [ca, cb] = [rng.int(20, 90), rng.int(20, 90)];
    const sets = rng.step(300, 1200, 50);
    const set = a * ca + b * cb;
    const total = sets * set;
    const [fa, fb] = [1000 * Math.round((total * (0.2 + 0.15 * rng.next())) / 1000), 1000 * Math.round((total * (0.15 + 0.15 * rng.next())) / 1000)];
    const common = total - fa - fb;
    const answer = sets * a;
    if (Math.abs(ca - cb) < 5) return null;
    return {
      text: `${f} sells two products, X and Y, in the ratio ${a}:${b} by units. The common fixed cost is ${rupees(common)} a year. How many units of X will it have sold when the firm as a whole just breaks even for the year?`,
      tables: [table(['Particulars', 'X', 'Y'], [
        ['Contribution per unit', rupees(ca), rupees(cb)],
        ['Fixed cost of its own a year', rupees(fa), rupees(fb)],
      ])],
      hints: ['Which fixed costs must the firm as a whole cover?', `Take ${a} of X and ${b} of Y as one batch.`],
      working: [
        { title: 'All fixed cost', text: `${rupees(fa)} + ${rupees(fb)} + ${rupees(common)} = ${rupees(total)}` },
        { title: 'Contribution of a batch', text: `${a} × ${rupees(ca)} + ${b} × ${rupees(cb)} = ${rupees(set)}` },
        { title: 'Batches', text: `${rupees(total)} ÷ ${rupees(set)} = ${count(sets)}` },
        { title: 'Units of X', text: `${count(sets)} × ${a} = ${count(answer)}` },
      ],
      explanation: `The firm breaks even when ${count(sets)} batches have been sold, which hold ${count(answer)} units of X.`,
      answer,
      errors: [
        err(((fa + fb) * a) / set, 'Left out the common fixed cost.', 'Both products together must cover it before the firm breaks even.', true),
        err(fa / ca, 'Found the units at which X covers its own fixed cost.', 'The firm would still be short by the common cost, and perhaps by the cost of Y.'),
        err((fa + common) / ca, 'Let X carry the whole common cost.', 'Y contributes too, in its share of the mix.'),
        err(sets * b, 'Gave the units of Y.', 'The question asks for X.'),
        err(sets * (a + b), 'Gave the units of both products.', 'Take only the share of X.'),
        err((fa + common / 2) / ca, 'Shared the common cost equally and took X by itself.', 'An equal share is only a way of charging the cost. The firm breaks even on the mix it sells.'),
      ],
    };
  },
  check(q) {
    const r = grab(q, /ratio \d+:(\d+)/) / grab(q, /ratio (\d+):/);
    const fixed = val(q, 'Fixed cost of its own a year', 1) + val(q, 'Fixed cost of its own a year', 2) + (amounts(q)[0] ?? NaN);
    return fixed / (val(q, 'Contribution per unit', 1) + r * val(q, 'Contribution per unit', 2));
  },
});

// ---------------------------------------------------------------- c3: the mix moves

const drift = computedTextTemplate({
  id: 'C32.result-when-the-mix-drifts',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const f = pickFirm(rng);
    const [planned, actual] = rng.shuffle([[60, 40], [50, 50], [70, 30], [40, 60], [25, 75], [80, 20], [30, 70]] as const).slice(0, 2) as [readonly [number, number], readonly [number, number]];
    const [ca, cb] = [rng.int(20, 120), rng.int(20, 120)];
    const units = rng.step(2000, 9000, 500);
    const moved = (units * (actual[0] - planned[0])) / 100;
    const answer = moved * (ca - cb);
    if (Math.abs(ca - cb) < 8 || !isWhole(moved)) return null;
    const errors = signedErrors(rng, answer, [
      err(moved * ca, 'Counted the contribution of P and left out that of Q.', 'Each unit that moves to one product is a unit less of the other.', true),
      err(-moved * cb, 'Counted the contribution of Q and left out that of P.', 'Each unit that moves to one product is a unit less of the other.'),
      err(Math.sign(moved) * units * (ca - cb), 'Took the difference in contribution on all the units.', 'Only the units that moved from one product to the other change the result.'),
      err((Math.sign(moved) * units * (moved > 0 ? actual[0] : actual[1]) * (ca - cb)) / 100, `Took the difference on all the units of ${moved > 0 ? 'P' : 'Q'} now sold.`, 'Some of them were in the plan already.'),
      err(2 * moved * (ca - cb), 'Counted the units that moved twice.', 'A unit less of one and a unit more of the other is one change.'),
    ], result, RESULT_FLIP);
    if (errors === null) return null;
    const up = moved > 0;
    return {
      text: `${f} planned to sell ${count(units)} units, ${planned[0]}% of them P and ${planned[1]}% Q, and that would have let it just break even. It did sell ${count(units)} units, but ${actual[0]}% were P and ${actual[1]}% Q. P contributes ${rupees(ca)} a unit and Q ${rupees(cb)}. What was the result?`,
      conventions: [SAME],
      hints: ['How many units moved from one product to the other?'],
      working: [
        { title: 'Units that moved', text: `${count(Math.abs(moved))} units more of ${up ? 'P' : 'Q'} and as many fewer of ${up ? 'Q' : 'P'}` },
        { title: 'Change for each', text: `${rupees(up ? ca : cb)} gained and ${rupees(up ? cb : ca)} lost` },
        { title: 'Result', text: `${count(Math.abs(moved))} × ${rupees(Math.abs(ca - cb))} = ${rupees(Math.abs(answer))}, a ${answer > 0 ? 'profit' : 'loss'}` },
      ],
      explanation: `The plan gave no profit and no loss, so the change in contribution is the whole result: a ${result(answer).toLowerCase()}.`,
      correct: result(answer),
      errors,
    };
  },
  check(q) {
    const [p = NaN, , a = NaN] = percents(q);
    const [ca = NaN, cb = NaN] = amounts(q);
    const units = grab(q, /sell ([\d,]+) units/);
    const at = (x: number) => (units * (x * ca + (100 - x) * cb)) / 100;
    return result(at(a) - at(p));
  },
});

const richerUnits = figureTemplate({
  id: 'C32.units-of-the-better-product',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [cb, gap] = [rng.int(20, 70), rng.int(10, 50)];
    const units = rng.step(3000, 9000, 500);
    const answer = rng.step(Math.ceil((units * 0.2) / 100) * 100, Math.floor((units * 0.75) / 100) * 100, 50);
    const need = units * cb + answer * gap;
    const profit = 1000 * Math.round((need * (0.15 + 0.2 * rng.next())) / 1000);
    const fixed = need - profit;
    if (Math.abs(units - 2 * answer) < 100) return null;
    return {
      text: `${f} can sell ${count(units)} units a year in all, of two models. The Deluxe contributes ${rupees(cb + gap)} a unit and the Standard ${rupees(cb)}. Fixed cost is ${rupees(fixed)} a year. How many of the ${count(units)} units must be Deluxe for the firm to earn a profit of ${rupees(profit)}?`,
      hints: ['What would the firm earn if every unit were Standard?', 'What does each change from Standard to Deluxe add?'],
      working: [
        { title: 'Contribution needed', text: `${rupees(fixed)} + ${rupees(profit)} = ${rupees(need)}` },
        { title: 'If all were Standard', text: `${count(units)} × ${rupees(cb)} = ${rupees(units * cb)}` },
        { title: 'Deluxe units', text: `(${rupees(need)} − ${rupees(units * cb)}) ÷ (${rupees(cb + gap)} − ${rupees(cb)}) = ${count(answer)}` },
      ],
      explanation: `Each unit that is Deluxe and not Standard adds ${rupees(gap)}, so ${count(answer)} of them make up the shortfall.`,
      answer,
      errors: [
        err(units - answer, 'Gave the Standard units.', 'The question asks for the Deluxe units.', true),
        err((fixed - units * cb) / gap, 'Left out the profit wanted.', 'That number would only bring break-even.'),
        err((need - units * cb) / (cb + gap), 'Divided the shortfall by the whole contribution of a Deluxe unit.', 'A Deluxe unit takes the place of a Standard one, so it adds only the difference.'),
        err(need / (2 * cb + gap), 'Took equal numbers of the two models.', 'That gives a number of pairs and does not use up the units that can be sold.'),
        err(need / (cb + gap), 'Found how many Deluxe units would do it with no Standard units at all.', 'The rest of the units are Standard and contribute too.'),
      ],
    };
  },
  check(q) {
    const units = grab(q, /sell ([\d,]+) units/);
    const [d = NaN, s = NaN, fixed = NaN, profit = NaN] = amounts(q);
    return units - (units * d - fixed - profit) / (d - s);
  },
});

// ---------------------------------------------------------------- c4: fixed cost in steps

const oneMoreBus = figureTemplate({
  id: 'C32.passengers-for-one-more-bus',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const seats = rng.pick([40, 45, 50]);
    const [meal, each] = [rng.step(60, 200, 20), rng.step(240, 600, 20)];
    const answer = rng.int(Math.ceil(seats * 0.4), Math.floor(seats * 0.75));
    const driver = 100 * rng.int(8, 20);
    const hire = answer * each - driver;
    const office = 100 * rng.int(20, 50);
    if (hire < 4000) return null;
    return {
      text: `A tour operator hires buses of ${seats} seats for a day trip. Each bus costs ${rupees(hire)} in hire and ${rupees(driver)} for its driver. A ticket is ${rupees(meal + each)}, and each passenger’s meal and entry fee cost ${rupees(meal)}. The accounts charge every bus with ${rupees(office)} of the operator’s office cost, which is the same however many buses go. All the buses so far are full. How many passengers must the next bus carry to pay for itself?`,
      hints: ['Which costs arise only if one more bus goes?'],
      working: [
        { title: 'Cost of one more bus', text: `${rupees(hire)} + ${rupees(driver)} = ${rupees(hire + driver)}` },
        { title: 'Contribution of a passenger', text: `${rupees(meal + each)} − ${rupees(meal)} = ${rupees(each)}` },
        { title: 'Passengers', text: `${rupees(hire + driver)} ÷ ${rupees(each)} = ${answer}` },
      ],
      explanation: `Each bus is a step in cost, fixed for that bus. The next one pays from passenger ${answer} on.`,
      answer,
      errors: [
        err((hire + driver + office) / each, 'Added the share of office cost.', 'The office costs the same whether or not the bus goes.', true),
        err(hire / each, 'Left out the driver.', 'The driver is paid only because the bus goes.'),
        err((hire + driver) / (meal + each), 'Divided by the ticket price.', 'Part of each ticket pays for the meal and the entry fee.'),
        err(seats, 'Took a full bus.', 'The bus may pay for itself before it is full.'),
      ],
    };
  },
  check(q) {
    const [hire = NaN, driver = NaN, ticket = NaN, meal = NaN] = amounts(q);
    return (hire + driver) / (ticket - meal);
  },
});

const pastTheStep = figureTemplate({
  id: 'C32.break-even-past-the-step',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [variable, each] = [rng.int(60, 220), rng.int(20, 80)];
    const limit = rng.step(3000, 6000, 500);
    const answer = limit + rng.step(300, Math.floor((limit * 0.6) / 100) * 100, 100);
    const total = answer * each;
    const first = 1000 * Math.round((limit * each * (1.03 + 0.12 * rng.next())) / 1000);
    const step = total - first;
    if (step < 0.08 * first || first / each <= limit) return null;
    return {
      text: `${f} sells its product at ${rupees(variable + each)} a unit and has a variable cost of ${rupees(variable)}. One shift can make ${count(limit)} units a year, and the fixed cost is then ${rupees(first)}. A second shift would raise the fixed cost of the year by ${rupees(step)}, and the two shifts could make ${count(2 * limit)} units. At what yearly output does the firm break even?`,
      hints: ['Can one shift alone reach break-even?', 'If not, which fixed cost has to be covered?'],
      working: [
        { title: 'One shift', text: `${rupees(first)} ÷ ${rupees(each)} is more than ${count(limit)} units, so one shift never breaks even` },
        { title: 'Two shifts', text: `Fixed cost ${rupees(first)} + ${rupees(step)} = ${rupees(total)}` },
        { title: 'Break-even', text: `${rupees(total)} ÷ ${rupees(each)} = ${count(answer)} units, which two shifts can make` },
      ],
      explanation: `The first answer lies beyond what one shift can make, so it is not a real point. With both shifts paid for, the firm breaks even at ${count(answer)} units.`,
      answer,
      errors: [
        err(first / each, 'Kept the fixed cost of one shift.', `One shift cannot make more than ${count(limit)} units, so the second shift has to be paid for.`, true),
        err(limit + step / each, 'Added the units that pay for the second shift to the output of the first.', 'The first shift has not covered its own fixed cost at full output.'),
        err(step / each, 'Divided only the extra fixed cost.', 'All the fixed cost has to be covered.'),
        err((first + 2 * step) / each, 'Charged the step for both shifts.', 'The first shift is already in the first figure.'),
        err(total / variable, 'Divided by the variable cost.', 'Each unit gives its contribution towards fixed cost.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, variable = NaN, first = NaN, step = NaN] = amounts(q);
    const limit = grab(q, /can make ([\d,]+) units a year/);
    return limit + (first + step - limit * (price - variable)) / (price - variable);
  },
});

const SUBSETS = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]] as const;
const listed = (xs: readonly number[]) => (xs.length === 1 ? `At ${count(xs[0] as number)} units only` : xs.length === 2 ? `At ${count(xs[0] as number)} and ${count(xs[1] as number)} units` : `At ${count(xs[0] as number)}, ${count(xs[1] as number)} and ${count(xs[2] as number)} units`);

const whereItBreaksEven = computedTextTemplate({
  id: 'C32.every-break-even-point',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const [variable, each] = [rng.int(40, 180), rng.step(20, 60, 5)];
    const caps = rng.pick([[4000, 8000, 12_000], [3000, 6000, 9000], [5000, 10_000, 15_000], [2000, 5000, 8000], [4000, 7000, 10_000]] as const);
    const wanted = rng.pick([[0, 1], [0, 2], [0, 1, 2], [1, 2], [0]] as const) as readonly number[];
    const from = [0, caps[0], caps[1]] as const;
    let floor = 0;
    const points = caps.map((cap, i) => {
      const start = from[i] as number;
      const [lo, hi] = wanted.includes(i) ? [Math.max(start, floor) + 200, cap - 200] : i === 0 ? [cap + 200, cap + 700] : [Math.max(floor + 200, start - 900), start - 100];
      if (hi < lo) return NaN;
      floor = rng.step(Math.ceil(lo / 100) * 100, Math.floor(hi / 100) * 100, 100);
      return floor;
    });
    if (points.some((p) => !Number.isFinite(p)) || (points[1] as number) <= (points[0] as number) || (points[2] as number) <= (points[1] as number)) return null;
    const ranges = caps.map((upTo, i) => ({ upTo, fixed: (points[i] as number) * each }));
    const right = breakEvensInSteps(ranges, each);
    const own = SUBSETS.find((s) => listed(s.map((i) => points[i] as number)) === listed(right));
    if (own === undefined) return null;
    const label = (i: number) => (i === 0 ? `up to ${count(caps[0])}` : `${count((from[i] as number) + 1)} to ${count(caps[i] as number)}`);
    const why = (i: number) => (right.includes(points[i] as number) ? `${count(points[i] as number)} units lie in the range ${label(i)}, so it is a true break-even point.` : `${count(points[i] as number)} units lie outside the range ${label(i)}, to which that fixed cost belongs.`);
    const holds = (s: readonly number[], i: number) => s.includes(i);
    const slip = (s: readonly number[], key?: true) => {
      const i = [0, 1, 2].find((x) => holds(s, x) !== holds(own, x)) as number;
      return err(listed(s.map((x) => points[x] as number)), holds(s, i) ? `Took ${count(points[i] as number)} units without checking the range.` : `Left out ${count(points[i] as number)} units.`, why(i), key);
    };
    const all = SUBSETS[6];
    const others = SUBSETS.filter((s) => s !== own);
    const main = own === all ? SUBSETS[0] : all;
    return {
      text: `${f} sells its product at ${rupees(variable + each)} a unit, with a variable cost of ${rupees(variable)}. Its fixed cost rises in steps, as shown. At which outputs does it break even?`,
      tables: [table(['Output (units a year)', 'Fixed cost of the year'], caps.map((_, i) => [label(i).replace('up', 'Up'), rupees((points[i] as number) * each)]))],
      conventions: ['The fixed cost of a range is paid in full for any output in that range. All output is sold.'],
      hints: ['Work out one point for each fixed cost.', 'Then see whether it lies in its own range.'],
      working: [
        { title: 'Points', text: points.map((p) => `${rupees(p * each)} ÷ ${rupees(each)} = ${count(p)}`).join('; ') },
        ...[0, 1, 2].map((i) => ({ title: `Range ${i + 1}`, text: why(i) })),
      ],
      explanation: `${listed(right)}. A point counts only if the output lies in the range that has that fixed cost.`,
      correct: listed(right),
      errors: [slip(main, true), ...rng.shuffle(others.filter((s) => s !== main && s.length + own.length > 2)).slice(0, 2).map((s) => slip(s))],
    };
  },
  check(q) {
    const each = (amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN);
    const good = rowsOf(q).flatMap((r) => {
      const bounds = [...(r[0] ?? '').matchAll(/[\d,]+/g)].map((m) => Number(m[0].replace(/,/g, '')));
      const [lo, hi] = bounds.length === 1 ? [0, bounds[0] as number] : [(bounds[0] as number) - 1, bounds[1] as number];
      const u = readNumber(r[1]) / each;
      return u > lo && u <= hi ? [u] : [];
    });
    return listed(good);
  },
});

const matchFirstShift = figureTemplate({
  id: 'C32.output-that-restores-the-profit',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [variable, each] = [rng.int(60, 200), rng.int(30, 90)];
    const limit = rng.step(2000, 6000, 500);
    const more = rng.int(4, Math.floor(each * 0.4));
    const extra = rng.step(300, Math.floor((limit * 0.5) / 100) * 100, 50);
    const step = extra * (each - more);
    const fixed = 1000 * Math.round((limit * each * (0.55 + 0.25 * rng.next())) / 1000);
    const answer = limit + extra;
    return {
      text: `${f} sells its product at ${rupees(variable + each)} a unit. Its day shift can make ${count(limit)} units a year at a variable cost of ${rupees(variable)} and a fixed cost of ${rupees(fixed)}. A night shift would add ${rupees(step)} to the fixed cost, and each unit made at night would cost ${rupees(more)} more in wages. What total output would give the same profit as a full day shift alone?`,
      conventions: ['The day shift is always filled first, and all output is sold.'],
      hints: ['What must the units made at night cover?'],
      working: [
        { title: 'Contribution of a night unit', text: `${rupees(variable + each)} − ${rupees(variable + more)} = ${rupees(each - more)}` },
        { title: 'Night units', text: `${rupees(step)} ÷ ${rupees(each - more)} = ${count(extra)}` },
        { title: 'Total output', text: `${count(limit)} + ${count(extra)} = ${count(answer)}` },
      ],
      explanation: `Between ${count(limit)} and ${count(answer)} units the firm earns less than with the day shift alone. The night shift pays only beyond ${count(answer)} units.`,
      answer,
      errors: [
        err(limit + step / each, 'Left out the extra wages at night.', 'They lower the contribution of each night unit.', true),
        err((fixed + step) / (each - more), 'Found a break-even point.', 'The question asks for the profit of a full day shift, not for nil profit.'),
        err((limit * each + step) / (each - more), 'Applied the night wages to every unit.', 'Day units still cost what they did.'),
        err(extra, 'Gave the night units only.', 'Add the output of the day shift.'),
        err(limit + step / more, 'Divided the step by the extra wages.', 'The night units cover the step out of their contribution.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, variable = NaN, fixed = NaN, step = NaN, more = NaN] = amounts(q);
    const limit = grab(q, /can make ([\d,]+) units/);
    const target = limit * (price - variable) - fixed;
    return (target + fixed + step - limit * more) / (price - variable - more);
  },
});

// ---------------------------------------------------------------- c5: price or unit cost changes with volume

const dearerUnits = figureTemplate({
  id: 'C32.break-even-with-overtime-units',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [variable, each] = [rng.int(60, 200), rng.int(30, 80)];
    const limit = rng.step(1500, 5000, 250);
    const more = rng.int(5, Math.floor(each * 0.45));
    const extra = rng.step(300, Math.floor((limit * 0.6) / 50) * 50, 50);
    const fixed = limit * each + extra * (each - more);
    const answer = unitsAtTwoRates(fixed, { units: limit, contribution: each }, each - more);
    return {
      text: `${f} sells its product at ${rupees(variable + each)} a unit. The variable cost is ${rupees(variable)} for each of the first ${count(limit)} units of a month. Units beyond that are made in overtime and cost ${rupees(more)} more each. Fixed cost is ${rupees(fixed)} a month. At what monthly output does the firm break even?`,
      hints: [`What do the first ${count(limit)} units contribute?`, 'What is still to be covered?'],
      working: [
        { title: `First ${count(limit)} units`, text: `${count(limit)} × ${rupees(each)} = ${rupees(limit * each)}` },
        { title: 'Still to cover', text: `${rupees(fixed)} − ${rupees(limit * each)} = ${rupees(fixed - limit * each)}` },
        { title: 'Overtime units', text: `${rupees(fixed - limit * each)} ÷ ${rupees(each - more)} = ${count(extra)}` },
        { title: 'Break-even', text: `${count(limit)} + ${count(extra)} = ${count(answer)}` },
      ],
      explanation: `The total cost line bends upwards at ${count(limit)} units, so the last part of fixed cost is covered more slowly.`,
      answer,
      errors: [
        err(fixed / each, 'Took the same contribution on every unit.', 'Overtime units contribute less.', true),
        err(fixed / (each - more), 'Took every unit at the overtime cost.', `The first ${count(limit)} units are made in normal time.`),
        err(fixed / (each - more / 2), 'Took the average of the two contributions.', 'The two kinds of unit are not equal in number.'),
        err(limit + fixed / (each - more), 'Made the overtime units cover the whole fixed cost.', 'The first units have covered most of it. Deduct their contribution.'),
        err(extra, 'Gave the overtime units only.', 'Add the units made in normal time.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, variable = NaN, more = NaN, fixed = NaN] = amounts(q);
    const limit = grab(q, /first ([\d,]+) units/);
    // As if all units bore the overtime cost, with the saving on the first ones set against fixed cost.
    return (fixed - limit * more) / (price - variable - more);
  },
});

const twoMarkets = figureTemplate({
  id: 'C32.units-for-a-profit-in-two-markets',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [variable, each] = [rng.int(80, 260), rng.int(50, 120)];
    const limit = rng.step(2000, 6000, 500);
    const [cut, freight] = [rng.step(10, 30, 5), rng.int(4, 12)];
    const later = each - cut - freight;
    const extra = rng.step(400, Math.floor((limit * 0.7) / 100) * 100, 50);
    const need = limit * each + extra * later;
    const profit = 1000 * Math.round((need * (0.12 + 0.18 * rng.next())) / 1000);
    const fixed = need - profit;
    if (later < 12) return null;
    const answer = limit + extra;
    return {
      text: `${f} can sell at most ${count(limit)} units a year at home, at ${rupees(variable + each)} each. Any more must go abroad, at a price ${rupees(cut)} lower and with freight of ${rupees(freight)} a unit. The variable cost of making a unit is ${rupees(variable)} and fixed cost is ${rupees(fixed)} a year. How many units must it make and sell in all for a profit of ${rupees(profit)}?`,
      conventions: ['Home demand is met first.'],
      hints: ['What does a unit sold abroad contribute?', 'How much is left for those units to cover?'],
      working: [
        { title: 'Home contribution', text: `${count(limit)} × ${rupees(each)} = ${rupees(limit * each)}` },
        { title: 'Still needed', text: `${rupees(fixed)} + ${rupees(profit)} − ${rupees(limit * each)} = ${rupees(extra * later)}` },
        { title: 'Units abroad', text: `${rupees(extra * later)} ÷ (${rupees(each)} − ${rupees(cut)} − ${rupees(freight)}) = ${count(extra)}` },
        { title: 'In all', text: `${count(limit)} + ${count(extra)} = ${count(answer)}` },
      ],
      explanation: `A unit sold abroad contributes ${rupees(later)}, and ${count(extra)} of them bring what the home market leaves short.`,
      answer,
      errors: [
        err(need / each, 'Took every unit at the home contribution.', 'Units beyond the home limit earn less.', true),
        err(limit + (extra * later) / (each - cut), 'Left out the freight.', 'It is a variable cost of each unit sent abroad.'),
        err(limit + (fixed - limit * each) / later, 'Left out the profit wanted.', 'Contribution must cover fixed cost and the profit.'),
        err(need / later, 'Took every unit at the contribution earned abroad.', 'The home units earn more.'),
        err(extra, 'Gave the units sold abroad only.', 'The question asks for all units.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, cut = NaN, freight = NaN, variable = NaN, fixed = NaN, profit = NaN] = amounts(q);
    const limit = grab(q, /at most ([\d,]+) units/);
    return (fixed + profit - limit * (cut + freight)) / (price - variable - cut - freight);
  },
});

// ---------------------------------------------------------------- c6: charts read in figures

/** Three products with clean contributions, listed in an order that is not the order of their ratios. */
function drawPath(rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0]) {
  const ratios = rng.shuffle([10, 15, 20, 25, 30, 40, 50, 60]).slice(0, 3);
  const sales = [0, 1, 2].map(() => rng.step(200_000, 800_000, 50_000));
  const lines = ratios.map((r, i) => ({ sales: sales[i] as number, ratio: r, contribution: ((sales[i] as number) * r) / 100 }));
  const ranked = [...lines].sort((a, b) => b.ratio - a.ratio) as [(typeof lines)[0], (typeof lines)[0], (typeof lines)[0]];
  return lines[0] === ranked[0] && lines[1] === ranked[1] ? null : { lines, ranked };
}
const pathTable = (names: readonly string[], lines: readonly { sales: number; ratio: number }[]) => table(['Product', 'Sales', 'P/V ratio'], names.map((n, i) => [n, rupees(lines[i]?.sales ?? NaN), `${lines[i]?.ratio}%`]));
const readPath = (q: McqQuestion) => rowsOf(q).map((r) => ({ sales: readNumber(r[1]), contribution: (readNumber(r[1]) * readNumber(r[2])) / 100 }));

const heightOnPath = computedTextTemplate({
  id: 'C32.height-of-the-profit-path',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [f, names, d] = [pickFirm(rng), rng.pick(TRIOS), drawPath(rng)];
    if (d === null) return null;
    const [one, two, three] = d.ranked;
    const all = sum(d.lines.map((l) => l.contribution));
    const fixed = 10_000 * Math.round((all * (0.45 + 0.45 * rng.next())) / 10_000);
    const answer = one.contribution + two.contribution - fixed;
    const errors = signedErrors(rng, answer, [
      err((d.lines[0]?.contribution ?? 0) + (d.lines[1]?.contribution ?? 0) - fixed, 'Drew the products in the order of the table.', 'The chart takes the highest P/V ratio first.', true),
      err(two.contribution + three.contribution - fixed, 'Drew the lowest P/V ratio first.', 'The chart takes the highest P/V ratio first.'),
      err(all - fixed, 'Gave the height after all three products.', 'Only two have been drawn.'),
      err(one.contribution - fixed, 'Gave the height after one product.', 'Two have been drawn.'),
      err(two.contribution - fixed, 'Started the second product from the fixed cost.', 'It starts where the first one ended.'),
    ], result, RESULT_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} draws a P/V chart on which its products follow one another, the highest P/V ratio first. The line starts at the fixed cost of ${rupees(fixed)} below the axis. What does the chart show at the point where the second product ends?`,
      tables: [pathTable(names, d.lines)],
      hints: ['Put the products in order of P/V ratio.', 'Each product lifts the line by its contribution.'],
      working: [
        { title: 'First product', text: `Ratio ${one.ratio}%: contribution ${rupees(one.contribution)}` },
        { title: 'Second product', text: `Ratio ${two.ratio}%: contribution ${rupees(two.contribution)}` },
        { title: 'Height', text: `${rupees(one.contribution)} + ${rupees(two.contribution)} less ${rupees(fixed)} of fixed cost: ${result(answer).toLowerCase()}` },
      ],
      explanation: `After sales of ${rupees(one.sales + two.sales)} the line stands at a ${result(answer).toLowerCase()}.`,
      correct: result(answer),
      errors,
    };
  },
  check: (q) => result(profitPath(readPath(q), amounts(q)[0] ?? NaN)[2]?.profit ?? NaN),
});

const firstCrossing = figureTemplate({
  id: 'C32.where-the-path-meets-the-axis',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, names, d] = [pickFirm(rng), rng.pick(TRIOS), drawPath(rng)];
    if (d === null) return null;
    const [one, two] = d.ranked;
    const into = rng.step(Math.ceil((two.sales * 0.2) / 10_000) * 10_000, Math.floor((two.sales * 0.8) / 10_000) * 10_000, 10_000);
    const fixed = one.contribution + (into * two.ratio) / 100;
    const answer = pathBreakEven(d.lines, fixed);
    const [sales, all] = [sum(d.lines.map((l) => l.sales)), sum(d.lines.map((l) => l.contribution))];
    if (answer === undefined || !whole(answer, fixed) || fixed > 0.9 * all) return null;
    return {
      text: `${f} draws a P/V chart on which its products follow one another, the highest P/V ratio first. Its fixed cost is ${rupees(fixed)}. At what total sales does this line first meet the axis?`,
      tables: [pathTable(names, d.lines)],
      hints: ['How much of the fixed cost does the first product cover?', 'How fast does the second product cover the rest?'],
      working: [
        { title: 'First product', text: `Sales ${rupees(one.sales)} at ${one.ratio}% cover ${rupees(one.contribution)}` },
        { title: 'Still to cover', text: `${rupees(fixed)} − ${rupees(one.contribution)} = ${rupees(fixed - one.contribution)}` },
        { title: 'Second product', text: `${rupees(fixed - one.contribution)} ÷ ${two.ratio}% = ${rupees(into)}` },
        { title: 'Point', text: `${rupees(one.sales)} + ${rupees(into)} = ${rupees(answer)}` },
      ],
      explanation: `The line meets the axis at ${rupees(answer)}, if the products with the best ratios really are sold first. With the usual mix all along, the point lies further out.`,
      answer,
      errors: [
        err((fixed * sales) / all, 'Used the combined P/V ratio of all three.', 'That is the point on the straight line for the usual mix. The line drawn here climbs fastest at the start.', true),
        err((fixed * 100) / one.ratio, 'Kept the ratio of the first product beyond its sales.', 'After its sales are used up the line climbs more slowly.'),
        err((fixed * 100) / two.ratio, 'Used the ratio of the second product from the start.', 'The first product covers part of the fixed cost at a better ratio.'),
        err(one.sales + (fixed * 100) / two.ratio, 'Made the second product cover the whole fixed cost.', 'The first product has covered part of it.'),
        err(one.sales + two.sales, 'Gave the end of the second product.', 'The axis is met before that.'),
      ],
    };
  },
  check(q) {
    const fixed = amounts(q)[0] ?? NaN;
    const lines = readPath(q).sort((a, b) => b.contribution / b.sales - a.contribution / a.sales);
    let [left, at] = [fixed, 0];
    for (const l of lines) {
      if (left <= l.contribution) return at + (left * l.sales) / l.contribution;
      left -= l.contribution;
      at += l.sales;
    }
    return NaN;
  },
});

const contributionChart = figureTemplate({
  id: 'C32.reading-a-contribution-chart',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [variable, each] = [rng.int(40, 160), rng.int(30, 100)];
    const answer = rng.step(1000, 5000, 100);
    const units = answer + rng.step(400, 3500, 100);
    const fixed = answer * each;
    const [sales, variables] = [units * (variable + each), units * variable];
    if (Math.abs(units - 2 * answer) < 100) return null;
    return {
      text: `On the contribution break-even chart of ${f}, three lines are drawn up to an output of ${count(units)} units. There, the variable cost line stands at ${rupees(variables)}, the total cost line at ${rupees(variables + fixed)} and the sales line at ${rupees(sales)}. At how many units do the total cost line and the sales line cross?`,
      conventions: ['The variable cost line and the sales line start at zero. All lines are straight.'],
      hints: ['Which gap on this chart is the contribution, and which is the fixed cost?'],
      working: [
        { title: 'Fixed cost', text: `Total cost less variable cost: ${rupees(variables + fixed)} − ${rupees(variables)} = ${rupees(fixed)}` },
        { title: 'Contribution', text: `Sales less variable cost: ${rupees(sales)} − ${rupees(variables)} = ${rupees(units * each)}, or ${rupees(each)} a unit` },
        { title: 'Crossing', text: `${rupees(fixed)} ÷ ${rupees(each)} = ${count(answer)}` },
      ],
      explanation: `The gap between the sales and variable cost lines is contribution. It equals the fixed cost at ${count(answer)} units.`,
      answer,
      errors: [
        err(units - answer, 'Measured from the crossing point to the output given.', 'That is the margin of safety.', true),
        err((units * (variables + fixed)) / sales, 'Took total cost as a share of sales.', 'Total cost is lower at the crossing point, because variable cost is lower.'),
        err((units * fixed) / sales, 'Divided the fixed cost by the price.', 'Each unit gives its contribution towards fixed cost, not its whole price.'),
        err(fixed / variable, 'Divided the fixed cost by the variable cost of a unit.', 'The gap that has to equal the fixed cost grows by the contribution of a unit.'),
        err((units * variables) / sales, 'Took variable cost as a share of sales.', 'Compare the fixed cost with the contribution.'),
      ],
    };
  },
  check(q) {
    const [v = NaN, t = NaN, s = NaN] = amounts(q);
    const units = grab(q, /output of ([\d,]+) units/);
    return units - (units * (s - t)) / (s - v);
  },
});

// ---------------------------------------------------------------- c7: two firms

const equalProfit = figureTemplate({
  id: 'C32.sales-at-which-two-firms-agree',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [ra, rb] = [rng.pick([20, 25, 30]), rng.pick([40, 45, 50, 60])];
    const sales = rng.step(1_000_000, 3_000_000, 100_000);
    const answer = rng.step(600_000, 2_800_000, 50_000);
    const fa = (sales * ra * rng.pick([40, 50, 60, 70])) / 10_000;
    const fb = fa + (answer * (rb - ra)) / 100;
    if (!whole(fa, fb) || Math.abs(answer - sales) < 100_000 || fb > 1.4 * ((sales * rb) / 100)) return null;
    return {
      text: 'Two firms sell the same goods in the same market. Their yearly budgets are below. At what yearly sales, the same for both, would they earn the same profit?',
      tables: [table(['Particulars', 'Himgiri Ltd', 'Dakshin Ltd'], [['Sales', rupees(sales), rupees(sales)], ['Variable cost', rupees((sales * (100 - ra)) / 100), rupees((sales * (100 - rb)) / 100)], ['Fixed cost', rupees(fa), rupees(fb)]])],
      conventions: ['The P/V ratio and the fixed cost of each firm stay as budgeted.'],
      hints: ['Find the two P/V ratios.', 'How much more must Dakshin Ltd cover, and how much faster does it do so?'],
      working: [
        { title: 'P/V ratios', text: `Himgiri Ltd ${ra}%, Dakshin Ltd ${rb}%` },
        { title: 'Differences', text: `Fixed cost ${rupees(fb - fa)}; ratio ${rb - ra}%` },
        { title: 'Sales', text: `${rupees(fb - fa)} ÷ ${rb - ra}% = ${rupees(answer)}` },
      ],
      explanation: `Above ${rupees(answer)} Dakshin Ltd earns more, because it keeps more of each rupee. Below it Himgiri Ltd does, because it has less fixed cost.`,
      answer,
      errors: [
        err(((fa + fb) * 100) / (ra + rb), 'Added the fixed costs and the ratios.', 'That is where the two firms together break even. Take the differences.', true),
        err((fa * 100) / ra, 'Found the break-even point of Himgiri Ltd.', 'There one firm earns nothing. The question asks where the two profits agree.'),
        err((fb * 100) / rb, 'Found the break-even point of Dakshin Ltd.', 'There one firm earns nothing. The question asks where the two profits agree.'),
        err(((fb - fa) * 100) / ra, 'Divided by the ratio of Himgiri Ltd.', 'Both firms earn contribution, so use the difference between the ratios.'),
        err(((fb - fa) * 100) / rb, 'Divided by the ratio of Dakshin Ltd.', 'Both firms earn contribution, so use the difference between the ratios.'),
      ],
    };
  },
  check(q) {
    const at = (c: number) => ({ v: val(q, 'Variable cost', c) / val(q, 'Sales', c), f: val(q, 'Fixed cost', c) });
    const [a, b] = [at(1), at(2)];
    return (b.f - a.f) / (a.v - b.v);
  },
});

const demandMoves = computedTextTemplate({
  id: 'C32.which-firm-after-demand-moves',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const sales = rng.step(1_000_000, 4_000_000, 200_000);
    const [ra, rb] = rng.shuffle([rng.pick([20, 25, 30]), rng.pick([40, 45, 50, 60])]) as [number, number];
    const profit = (sales * rng.pick([8, 10, 12, 15])) / 100;
    const lead = (sales * rng.pick([-3, -2, 0, 2, 3])) / 100;
    const [fa, fb] = [(sales * ra) / 100 - profit - lead, (sales * rb) / 100 - profit];
    const change = rng.pick([-30, -25, -20, -10, 10, 20, 25, 30]);
    const answer = lead + (((sales * change) / 100) * (ra - rb)) / 100;
    if (!whole(fa, fb, profit + lead) || !isWhole(answer) || answer === 0) return null;
    const say = (n: number) => `${n > 0 ? 'Himgiri Ltd' : 'Dakshin Ltd'}, by ${rupees(Math.abs(n))}`;
    const [pa, pb] = [profit + lead + (sales * change * ra) / 10_000, profit + (sales * change * rb) / 10_000];
    if (pa <= 0 || pb <= 0) return null;
    const errors = signedErrors(rng, answer, [
      err((sales * (100 + change) * (ra - rb)) / 10_000, 'Compared the contributions and left out the fixed costs.', 'The fixed costs of the two firms differ.', true),
      err(lead + (sales * change * (rb - ra)) / 10_000, 'Moved each profit by the ratio of the other firm.', 'A firm’s profit moves by its own P/V ratio.'),
      err((sales * change * (ra - rb)) / 10_000, 'Compared only the change in profit.', 'The two firms did not start from the same profit.'),
      err((lead * (100 + change)) / 100, 'Changed each profit in proportion to sales.', 'Fixed cost stays as budgeted, so profit moves faster than sales.'),
      err(((sales * change) / 100) * ((ra - rb) / 50) + lead, 'Counted the change in sales twice.', 'Take the change once, at the P/V ratio of each firm.'),
    ], say, { mistake: 'Chose the wrong firm.', why: 'A firm with a higher P/V ratio gains more when demand rises and loses more when it falls.' });
    if (errors === null) return null;
    return {
      text: `Two firms sell the same goods in the same market. Their yearly budgets are below. The sales of both now turn out to be ${Math.abs(change)}% ${change > 0 ? 'above' : 'below'} budget. Which firm earns more, and by how much?`,
      tables: [table(['Particulars', 'Himgiri Ltd', 'Dakshin Ltd'], [['Sales', rupees(sales), rupees(sales)], ['Variable cost', rupees((sales * (100 - ra)) / 100), rupees((sales * (100 - rb)) / 100)], ['Fixed cost', rupees(fa), rupees(fb)]])],
      conventions: ['The P/V ratio and the fixed cost of each firm stay as budgeted.'],
      hints: ['Contribution moves with sales. Fixed cost does not.'],
      working: [
        { title: 'Himgiri Ltd', text: `${rupees((sales * (100 + change)) / 100)} × ${ra}% − ${rupees(fa)} = ${rupees(pa)}` },
        { title: 'Dakshin Ltd', text: `${rupees((sales * (100 + change)) / 100)} × ${rb}% − ${rupees(fb)} = ${rupees(pb)}` },
        { title: 'Difference', text: rupees(Math.abs(answer)) },
      ],
      explanation: `${say(answer)}. When demand ${change > 0 ? 'rises, the firm with the higher P/V ratio gains' : 'falls, the firm with the higher P/V ratio loses'} more.`,
      correct: say(answer),
      errors,
    };
  },
  check(q) {
    const change = (percents(q)[0] ?? NaN) * (q.prompt.text.includes('% above') ? 1 : -1);
    const profit = (c: number) => (val(q, 'Sales', c) - val(q, 'Variable cost', c)) * (1 + change / 100) - val(q, 'Fixed cost', c);
    const n = profit(1) - profit(2);
    return `${n > 0 ? 'Himgiri Ltd' : 'Dakshin Ltd'}, by ${rupees(Math.abs(n))}`;
  },
});

// ---------------------------------------------------------------- c8: what if

const FACTORS = ['units sold', 'price', 'variable cost', 'fixed cost'] as const;
const howFar = figureTemplate({
  id: 'C32.how-far-before-the-profit-goes',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const f = pickFirm(rng);
    const sales = rng.step(1_000_000, 5_000_000, 100_000);
    const contribution = (sales * rng.pick([30, 35, 40, 45, 50, 55])) / 100;
    const profit = 5000 * Math.round((contribution * (0.25 + 0.35 * rng.next())) / 5000);
    const [variable, fixed] = [sales - contribution, contribution - profit];
    const pick = rng.int(0, 3);
    const bases = [contribution, sales, variable, fixed] as const;
    const reasons = [
      'When fewer units are sold, variable cost falls too, so only contribution is lost.',
      'A cut in price takes nothing off the cost, so the whole cut comes out of profit.',
      'Each per cent on variable cost takes one per cent of the variable cost from profit.',
      'Each per cent on fixed cost takes one per cent of the fixed cost from profit.',
    ] as const;
    const asked = ['can the number of units sold fall', 'can the selling price fall', 'can the variable cost per unit rise', 'can the fixed cost rise'] as const;
    const base = bases[pick] as number;
    const keyed = [1, 0, 1, 2][pick];
    const names = ['contribution', 'sales', 'variable cost', 'fixed cost'] as const;
    return {
      text: `The budget of ${f} for next year is below. By what percentage ${asked[pick]} before the profit is gone, if nothing else changes?`,
      tables: [table(['Particulars', 'Amount'], [['Sales', rupees(sales)], ['Variable cost', rupees(variable)], ['Fixed cost', rupees(fixed)], ['Profit', rupees(profit)]])],
      conventions: ['Percentages are rounded to two decimal places.'],
      hints: ['Which total would change with it, and by how much may that total change?'],
      working: [
        { title: 'What changes', text: `${reasons[pick]}` },
        { title: 'Percentage', text: `${rupees(profit)} ÷ ${names[pick]} of ${rupees(base)} × 100 = ${toDecimals((profit / base) * 100, 2)}%` },
      ],
      explanation: `The profit of ${rupees(profit)} is ${toDecimals((profit / base) * 100, 2)}% of the ${names[pick]}. The smaller this percentage, the closer the budget must be watched on that point.`,
      answer: (profit / base) * 100,
      errors: [0, 1, 2, 3].filter((i) => i !== pick).map((i) => err((profit / (bases[i] as number)) * 100, `Measured the profit against the ${names[i]}.`, `That would answer the question for the ${FACTORS[i]}. ${reasons[pick]}`, i === keyed ? true : undefined)),
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [s, v, f] = [val(q, 'Sales'), val(q, 'Variable cost'), val(q, 'Fixed cost')];
    const base = t.includes('units sold') ? s - v : t.includes('selling price') ? s : t.includes('variable cost per unit') ? v : f;
    return ((s - v - f) / base) * 100;
  },
});

export const figureTemplates: Template[] = [
  averageContribution, ownCost, oneMoreBus,
  totalUnits, ownAndCommon, drift, pastTheStep, dearerUnits, heightOnPath, contributionChart, equalProfit, howFar,
  richerUnits, whereItBreaksEven, matchFirstShift, twoMarkets, firstCrossing, demandMoves,
].map((t) => twoMarks(t));
