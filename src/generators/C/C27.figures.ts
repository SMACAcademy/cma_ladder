/**
 * C27 figure templates: the key factor (c3), costs at other levels of activity (c5), profit, allowances and
 * control ratios (c6) and ranked decision packages (c7). Each `check` works the answer again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { CommonError } from '@/content/types';
import { allowance, controlRatios, splitByShare, splitCost } from '@/engine/costing/budget';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, pickProduct, rupees, sum, val, type OptionFormat } from './costing.shared';
import { signedErrors, twoMarks } from './C22.shared';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const RANGE = 'Fixed costs, and variable cost per unit, stay as they are over this range of activity.';

// ---------------------------------------------------------------- c3: the key factor

const LIMITS = ['Sales demand', 'Machine hours', 'Hours of skilled workers', 'Supply of material'] as const;
const NEEDS = ['Machine hours', 'Skilled hours', 'Material'] as const;
const allows = (limit: string) => (/hours/i.test(limit) ? 'allow' : 'allows');

const keyFactor = computedTextTemplate({
  id: 'C27.find-the-key-factor',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const low = rng.step(4000, 9000, 500);
    const at = rng.int(0, 3);
    const units = [0, 1, 2, 3].map((i) => (i === at ? low : low + 100 * rng.int(5, 30)));
    if (new Set(units).size < 4) return null;
    const each = [rng.pick([2, 3, 4]), rng.pick([2, 3, 5]), rng.pick([4, 5, 6, 8])] as const;
    const allowed = each.map((e, i) => (units[i + 1] as number) * e);
    const [name = ''] = [LIMITS[at]];
    return {
      text: `${f} plans to make ${p.many} next year. The figures below are the most it can sell and the most it can get. There is no stock at the start or the end of the year. Which is the key factor for its budgets?`,
      tables: [table(['Particulars', 'Needed for one unit', 'Most for the year'], [
        ['Demand', '—', `${count(units[0] as number)} units`],
        ['Machine hours', `${each[0]} hours`, `${count(allowed[0] as number)} hours`],
        ['Skilled hours', `${each[1]} hours`, `${count(allowed[1] as number)} hours`],
        ['Material', `${each[2]} kg`, `${count(allowed[2] as number)} kg`],
      ])],
      hints: ['Turn each limit into units of the product.', 'Which gives the fewest units?'],
      working: [{ title: 'Units each limit allows', text: LIMITS.map((l, i) => `${l}: ${i === 0 ? '' : `${count(allowed[i - 1] as number)} ÷ ${each[i - 1]} = `}${count(units[i] as number)}`).join('; ') }],
      explanation: `${name} ${allows(name)} only ${count(low)} units, fewer than any other limit, so the other budgets are built around it.`,
      correct: name,
      errors: LIMITS.filter((l) => l !== name).map((l): CommonError<string> => {
        const own = units[LIMITS.indexOf(l)] as number;
        const main = at === 0 ? l === 'Machine hours' : l === 'Sales demand';
        return main && l === 'Sales demand' ? err(l, 'Took demand as the key factor without checking.', `Demand is ${count(own)} units, but fewer can be made.`, true) : err(l, allowed[LIMITS.indexOf(l) - 1] === Math.min(...allowed) ? 'Took the smallest number of hours or kilograms.' : 'Did not turn the limit into units.', `This allows ${count(own)} units, more than the ${count(low)} that another limit allows.`, main || undefined);
      }),
    };
  },
  check(q) {
    const units = [val(q, 'Demand', 2), ...NEEDS.map((l) => val(q, l, 2) / val(q, l, 1))];
    return LIMITS[units.indexOf(Math.min(...units))] ?? '';
  },
});

const salesAllowed = figureTemplate({
  id: 'C27.units-the-firm-can-plan-to-sell',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const make = rng.step(3000, 9000, 200);
    const [hours, kg] = [rng.pick([2, 3, 4]), rng.pick([3, 5, 6])];
    const other = make + 100 * rng.int(3, 15);
    const machines = rng.bool();
    const [machineUnits, materialUnits] = machines ? [make, other] : [other, make];
    const [key, slack] = machines ? ['Machine hours', 'Material'] : ['Material', 'Machine hours'];
    const opening = 50 * rng.int(6, 24);
    const closing = 50 * rng.int(6, 24);
    if (Math.abs(opening - closing) < 100) return null;
    const answer = make + opening - closing;
    const demand = Math.max(make, answer) + 100 * rng.int(9, 25);
    return {
      text: `${f} could sell ${count(demand)} ${p.many} next year, but its supplies are limited as shown. It will begin the year with ${count(opening)} finished units and must end it with ${count(closing)}. How many units can it plan to sell?`,
      tables: [table(['Particulars', 'Needed for one unit', 'Most for the year'], [
        ['Machine hours', `${hours} hours`, `${count(machineUnits * hours)} hours`],
        ['Material', `${kg} kg`, `${count(materialUnits * kg)} kg`],
      ])],
      conventions: ['No machine time can be added and no more material can be bought during the year.'],
      hints: ['First find the units that can be made.', 'What does the change in finished stock do to the units left for sale?'],
      working: [
        { title: 'Units that can be made', text: `Machines: ${count(machineUnits * hours)} ÷ ${hours} = ${count(machineUnits)}. Material: ${count(materialUnits * kg)} ÷ ${kg} = ${count(materialUnits)}. The smaller figure counts, so the key factor is ${key.toLowerCase()}.` },
        { title: 'Units to sell', text: `${count(make)} + ${count(opening)} - ${count(closing)} = ${count(answer)}` },
      ],
      explanation: `${key} ${allows(key)} ${count(make)} units. With the change in stock, ${count(answer)} can be sold.`,
      answer,
      errors: [
        err(make + closing - opening, 'Turned the stock adjustment round.', 'That is the rule for units to make from units to sell. Here opening stock adds to what can be sold.', true),
        err(make, 'Left out the change in finished stock.', 'Stock at the start can be sold, and stock kept at the end cannot.'),
        err(other + opening - closing, `Took ${slack.toLowerCase()} as the key factor.`, `${key} ${allows(key)} fewer units.`),
        err(make + opening, 'Forgot the stock to be kept at the end.', 'These units must not be sold.'),
        err(demand, 'Planned to sell all that is demanded.', `${key} ${machines ? 'do' : 'does'} not allow so many units.`),
      ],
    };
  },
  check: (q) => Math.min(...['Machine hours', 'Material'].map((l) => val(q, l, 2) / val(q, l, 1))) + grab(q, /with ([\d,]+) finished/) - grab(q, /end it with ([\d,]+)\./),
});

// ---------------------------------------------------------------- c5: costs at other levels

const thirdLevel = figureTemplate({
  id: 'C27.total-cost-at-a-third-level',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [low, high] = rng.pick([[50, 70], [60, 80], [50, 75], [60, 75]] as const);
    const to = rng.pick([85, 90, 95]);
    const material = 20 * rng.int(60, 180);
    const power = { fixed: 500 * rng.int(16, 60), variable: 10 * rng.int(20, 60) };
    const rent = 1000 * rng.int(24, 70);
    const cost = (x: number) => ({ m: material * x, p: allowance(power, x), r: rent });
    const [a, b, c] = [cost(low), cost(high), cost(to)];
    const all = (x: { m: number; p: number; r: number }) => x.m + x.p + x.r;
    const split = splitCost({ activity: low, cost: a.p }, { activity: high, cost: b.p });
    return {
      text: `The monthly costs of a workshop of ${pickFirm(rng)} at two levels of capacity are given below. What total cost should its flexible budget show at ${to}% of capacity?`,
      tables: [table(['Cost', `At ${low}%`, `At ${high}%`], [['Material', rupees(a.m), rupees(b.m)], ['Power', rupees(a.p), rupees(b.p)], ['Rent and salaries', rupees(a.r), rupees(b.r)]])],
      conventions: [RANGE],
      hints: ['Which cost is variable, which is fixed and which is a mixture?', 'For the mixture, divide the change in cost by the change in capacity.'],
      working: [
        { title: 'Material', text: `Variable, ${rupees(material)} for each 1%: ${rupees(material)} × ${to} = ${rupees(c.m)}` },
        { title: 'Power', text: `(${rupees(b.p)} - ${rupees(a.p)}) ÷ ${high - low} = ${rupees(split.variable)} for each 1%, and ${rupees(split.fixed)} fixed: ${rupees(c.p)} at ${to}%` },
        { title: 'Total', text: `${rupees(c.m)} + ${rupees(c.p)} + ${rupees(rent)} = ${rupees(all(c))}` },
      ],
      explanation: `Material moves with capacity, rent and salaries stay, and power is semi-variable. Together they come to ${rupees(all(c))}.`,
      answer: all(c),
      errors: [
        err(c.m + (b.p * to) / high + rent, 'Treated power as wholly variable.', `Its amount for each 1% is lower at ${high}% than at ${low}%, so a part of it is fixed.`, true),
        err((all(b) * to) / high, 'Raised the whole cost with capacity.', 'Rent, salaries and a part of power do not move.'),
        err(c.m + b.p + rent, 'Kept power at its latest amount.', 'It rose between the first two levels and will rise again.'),
        err(c.m + (a.p * to) / low + rent, `Raised power in proportion from ${low}%.`, 'Its fixed part must not be raised.'),
        err(b.m + c.p + rent, 'Forgot to raise the material cost.', 'Material is wholly variable.'),
      ],
    };
  },
  // A straight line through the two totals.
  check(q) {
    const rows = q.prompt.tables?.[0];
    const [low = NaN, high = NaN] = (rows?.head ?? []).slice(1).map((h) => Number(/\d+/.exec(h)?.[0]));
    const total = (col: number) => sum(['Material', 'Power', 'Rent and salaries'].map((l) => val(q, l, col)));
    return total(1) + ((total(2) - total(1)) * ((percents(q)[0] ?? NaN) - low)) / (high - low);
  },
});

const unitCost = figureTemplate({
  id: 'C27.cost-per-unit-at-another-output',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const [from, to] = rng.pick([[10_000, 8000], [12_000, 8000], [12_000, 10_000], [9000, 7500], [8000, 10_000], [6000, 8000], [9000, 12_000]] as const);
    const prime = rng.int(60, 180);
    const share = rng.pick([20, 25, 40, 50, 60]);
    const selling = 20 * rng.int(1, 3);
    const fixed = rng.int(10, 40);
    const semi = splitByShare(selling, 1, share);
    const answer = prime + semi.variable + ((fixed + semi.fixed) * from) / to;
    if (!whole(answer, semi.fixed, semi.variable, (fixed * from) / to)) return null;
    const total = prime + selling + fixed;
    return {
      text: `The budget of ${f} for ${count(from)} ${p.many} shows these costs per unit. What cost per unit should a flexible budget show for an output of ${count(to)} units?`,
      tables: [table(['Cost', 'Per unit'], [['Material and wages', rupees(prime)], [`Selling cost (${share}% fixed)`, rupees(selling)], ['Fixed overhead', rupees(fixed)], ['Total', rupees(total)]])],
      conventions: ['Material and wages are variable. Total fixed cost does not change.'],
      hints: ['Turn the fixed costs into totals first.', `Then spread them over ${count(to)} units.`],
      working: [
        { title: 'Variable cost per unit', text: `${rupees(prime)} + ${rupees(semi.variable)} = ${rupees(prime + semi.variable)}` },
        { title: 'Fixed cost', text: `(${rupees(fixed)} + ${rupees(semi.fixed)}) × ${count(from)} = ${rupees((fixed + semi.fixed) * from)}, or ${rupees(((fixed + semi.fixed) * from) / to)} a unit for ${count(to)} units` },
        { title: 'Cost per unit', text: `${rupees(prime + semi.variable)} + ${rupees(((fixed + semi.fixed) * from) / to)} = ${rupees(answer)}` },
      ],
      explanation: `The variable cost per unit stays. The same fixed cost is spread over ${to < from ? 'fewer' : 'more'} units, so each unit costs ${rupees(answer)}.`,
      answer,
      errors: [
        err(prime + selling + (fixed * from) / to, 'Treated the selling cost as wholly variable.', `${share}% of it is fixed and has to be spread over the new output.`, true),
        err(total, 'Kept the cost per unit unchanged.', 'Only the variable cost per unit is the same at every output.'),
        err(prime + ((selling + fixed) * from) / to, 'Treated the selling cost as wholly fixed.', `Only ${share}% of it is fixed.`),
        err(prime + semi.variable + ((fixed + semi.fixed) * to) / from, 'Moved the fixed cost per unit the wrong way.', 'When output falls, each unit bears more of the fixed cost, and when it rises, less.'),
        err((total * from) / to, 'Spread the whole cost over the new output.', 'Variable cost changes in total with the output.'),
      ],
    };
  },
  check(q) {
    const [from = NaN] = [grab(q, /for ([\d,]+) /)];
    const to = grab(q, /output of ([\d,]+) units/);
    const row = q.prompt.tables?.[0]?.rows[1] ?? [];
    const fixedShare = Number(/(\d+)%/.exec(row[0] ?? '')?.[1]) / 100;
    const selling = val(q, row[0] ?? '');
    const fixed = from * (val(q, 'Fixed overhead') + selling * fixedShare);
    return (to * (val(q, 'Total') - fixed / from) + fixed) / to;
  },
});

const fromUnitRates = figureTemplate({
  id: 'C27.allowance-from-costs-per-unit',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [x, y, z] = rng.pick([[4000, 5000, 6000], [4000, 6000, 7000], [5000, 6000, 8000], [6000, 8000, 9000], [3000, 4000, 5000], [8000, 10_000, 12_000]] as const);
    const line = { fixed: 6000 * rng.int(3, 20), variable: rng.int(4, 20) };
    const [a, b, answer] = [allowance(line, x), allowance(line, y), allowance(line, z)];
    if (!whole(a / x, b / y)) return null;
    const what = rng.pick(['Maintenance', 'Power', 'Store keeping', 'Inspection', 'Delivery']);
    const drop = a / x - b / y;
    return {
      text: `${what} cost ${pickFirm(rng)} ${rupees(a / x)} a unit in a month when ${count(x)} units were made, and ${rupees(b / y)} a unit when ${count(y)} were made. What total should the flexible budget allow for a month with ${count(z)} units?`,
      conventions: [RANGE],
      hints: ['Costs per unit cannot be split. Turn them into totals first.'],
      working: [
        { title: 'Totals', text: `${count(x)} × ${rupees(a / x)} = ${rupees(a)}; ${count(y)} × ${rupees(b / y)} = ${rupees(b)}` },
        { title: 'Split', text: `Variable: (${rupees(b)} - ${rupees(a)}) ÷ ${count(y - x)} = ${rupees(line.variable)} a unit. Fixed: ${rupees(a)} - ${count(x)} × ${rupees(line.variable)} = ${rupees(line.fixed)}` },
        { title: 'Allowance', text: `${rupees(line.fixed)} + ${count(z)} × ${rupees(line.variable)} = ${rupees(answer)}` },
      ],
      explanation: `The cost is ${rupees(line.fixed)} a month plus ${rupees(line.variable)} a unit, which gives ${rupees(answer)} for ${count(z)} units.`,
      answer,
      errors: [
        err((b / y) * z, 'Used the latest cost per unit.', 'The cost per unit goes on falling, because a part of the total is fixed.', true),
        err((b / y - (drop * (z - y)) / (y - x)) * z, 'Let the cost per unit fall in a straight line.', 'It is the total that moves in a straight line, not the cost per unit.'),
        err(b, 'Kept the total at its latest amount.', 'The variable part rises with output.'),
        err(line.variable * z, 'Left out the fixed part.', 'It has to be paid at any output.'),
        err((a / x) * z, 'Used the first cost per unit.', 'That rate holds a larger share of fixed cost.'),
        err(b + ((a / x + b / y) / 2) * (z - y), 'Charged the extra units at the average cost per unit.', 'Extra units bring only variable cost.'),
      ],
    };
  },
  check(q) {
    const [r1 = NaN, r2 = NaN] = amounts(q);
    const [x, y, z] = [grab(q, /when ([\d,]+) units were/), grab(q, /when ([\d,]+) were/), grab(q, /with ([\d,]+) units\?/)];
    return r1 * x + ((r2 * y - r1 * x) / (y - x)) * (z - x);
  },
});

const nextYear = figureTemplate({
  id: 'C27.total-cost-of-next-year',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [grow, dearer] = [rng.pick([20, 25, 40, 50]), rng.pick([4, 5, 8, 10])];
    const material = rng.step(1_00_000, 4_00_000, 20_000);
    const other = rng.step(60_000, 2_00_000, 10_000);
    const fixed = rng.step(50_000, 1_50_000, 5000);
    const machine = rng.step(1_00_000, 4_00_000, 50_000);
    const rate = 10;
    const extra = (machine * rate) / 100;
    const up = (n: number, p: number) => (n * (100 + p)) / 100;
    const answer = up(up(material, grow), dearer) + up(other, grow) + fixed + extra;
    if (!whole(answer)) return null;
    const plain = up(up(material, grow), dearer) + up(other, grow) + fixed;
    return {
      text: `The costs of ${pickFirm(rng)} for this year are shown. Next year output will be ${grow}% higher and material will cost ${dearer}% more for each kilogram. A machine costing ${rupees(machine)} will be bought on the first day of the year, with depreciation at ${rate}% of cost. What total cost should be budgeted for next year?`,
      tables: [table(['Cost', 'This year'], [['Material', rupees(material)], ['Other variable costs', rupees(other)], ['Fixed costs', rupees(fixed)]])],
      conventions: ['Nothing else changes. Material used for each unit stays the same.'],
      hints: ['Which costs grow with output?', 'What does the machine add to the cost of one year?'],
      working: [
        { title: 'Material', text: `${rupees(material)} × ${100 + grow}% × ${100 + dearer}% = ${rupees(up(up(material, grow), dearer))}` },
        { title: 'Other variable costs', text: `${rupees(other)} × ${100 + grow}% = ${rupees(up(other, grow))}` },
        { title: 'Fixed costs', text: `${rupees(fixed)} + ${rupees(machine)} × ${rate}% = ${rupees(fixed + extra)}` },
      ],
      explanation: `The three lines come to ${rupees(answer)}. Only a year’s depreciation of the machine belongs to the cost of the year.`,
      answer,
      errors: [
        err(plain, 'Left out depreciation on the new machine.', 'It adds a fixed cost to every year of use.', true),
        err(plain + machine, 'Charged the whole price of the machine.', 'The price is paid once, but its cost is spread over the years of use.'),
        err(up(up(material, grow), dearer) + up(other, grow) + up(fixed, grow) + extra, 'Raised the fixed costs with output.', 'Fixed costs stay as they are when output grows.'),
        err(up(up(material, grow), dearer) + up(up(other, grow), dearer) + fixed + extra, 'Raised all variable costs for the new price of material.', 'Only material becomes dearer.'),
        err(up(material, grow) + up(other, grow) + fixed + extra, 'Left out the higher price of material.', 'Each kilogram costs more as well.'),
      ],
    };
  },
  check(q) {
    const [grow = NaN, dearer = NaN, rate = NaN] = percents(q);
    const more = (100 + grow) / 100;
    return more * (val(q, 'Material') * (1 + dearer / 100) + val(q, 'Other variable costs')) + val(q, 'Fixed costs') + ((amounts(q)[0] ?? NaN) * rate) / 100;
  },
});

const nextWages = figureTemplate({
  id: 'C27.wages-when-productivity-rises',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [grow, raise, faster] = [rng.pick([10, 20, 25, 30, 40, 50]), rng.pick([4, 6, 8, 10, 12, 15]), rng.pick([5, 10, 20, 25])];
    if (raise === faster || grow === faster) return null;
    const wages = 100 * (100 + faster) * rng.int(8, 40);
    const [g, r, p] = [100 + grow, 100 + raise, 100 + faster].map((x) => x / 100) as [number, number, number];
    const answer = Math.round((wages * g * r * 100) / p) / 100;
    if (!whole(answer)) return null;
    return {
      text: `Direct wages of ${pickFirm(rng)} are ${rupees(wages)} this year. Next year output will be ${grow}% higher, the wage rate per hour will rise by ${raise}%, and each worker will make ${faster}% more units in an hour. What should the budget for direct wages be next year?`,
      conventions: ['All wages are paid by the hour, for hours worked.'],
      hints: ['Does higher productivity mean more hours or fewer hours for the same output?'],
      working: [
        { title: 'Hours', text: `Output rises to ${100 + grow}%, and one hour makes ${100 + faster}% of what it made before. Hours change to ${100 + grow} ÷ ${100 + faster} of this year’s.` },
        { title: 'Wages', text: `${rupees(wages)} × ${100 + grow}/100 × 100/${100 + faster} × ${100 + raise}/100 = ${rupees(answer)}` },
      ],
      explanation: `More units in an hour means fewer hours to pay for, so divide by ${100 + faster}/100. The budget is ${rupees(answer)}.`,
      answer,
      errors: [
        err(wages * g * r * p, 'Multiplied by the rise in productivity.', 'That would mean more hours for each unit. Faster work needs fewer.', true),
        err(wages * g * r, 'Left out the rise in productivity.', 'The same output takes fewer hours than before.'),
        err((wages * g) / p, 'Left out the rise in the wage rate.', 'Every hour costs more next year.'),
        err((wages * r) / p, 'Left out the growth of output.', 'More units need more hours.'),
        ...(faster >= 10 ? [err(wages * g * r * (2 - p), `Took ${faster}% off the hours.`, `If an hour makes ${faster}% more, the hours fall to 100 ÷ ${100 + faster}, which is less than ${faster}% off.`)] : []),
      ],
    };
  },
  check(q) {
    const [grow = NaN, raise = NaN, faster = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) * (100 + grow) * (100 + raise)) / (100 * (100 + faster));
  },
});

const HOUR_RATE: OptionFormat = { dp: 2, text: (n) => `₹ ${toDecimals(n, 2)}`, roundingNote: 'Rates in the options are rounded to the nearest paisa.' };
const hourlyRate = figureTemplate({
  id: 'C27.overhead-rate-at-another-capacity',
  conceptId: 'c5',
  difficulty: 'complex',
  format: HOUR_RATE,
  build(rng) {
    const [now, to] = rng.pick([[80, 70], [80, 90], [80, 60], [75, 90], [60, 75], [70, 90], [90, 75]] as const);
    const each = 20 * rng.int(4, 10); // hours for each 1% of capacity
    const hours = now * each;
    const share = rng.pick([20, 30, 40, 60]);
    const variable = now * 10 * rng.int(20, 60);
    const power = now * 10 * rng.int(15, 45);
    const fixed = 1000 * rng.int(20, 60);
    const line = splitByShare(power, now, share);
    const then = { variable: (variable * to) / now, power: allowance(line, to) };
    if (!whole(line.fixed, then.power, then.variable)) return null;
    const cost = then.variable + then.power + fixed;
    const total = variable + power + fixed;
    if (Math.abs(((100 * cost) / (each * to)) % 1 - 0.5) < 0.02) return null; // too near half a paisa
    return {
      text: `At ${now}% of capacity a shop of ${pickFirm(rng)} works ${count(hours)} direct labour hours a month and has the overheads shown. What overhead rate per labour hour should its flexible budget show at ${to}% of capacity?`,
      tables: [table(['Overhead', `At ${now}%`], [['Indirect material (variable)', rupees(variable)], [`Power (${share}% fixed)`, rupees(power)], ['Rent and salaries (fixed)', rupees(fixed)]])],
      conventions: ['Labour hours move in proportion to capacity.'],
      hints: ['Find the total overheads at the new level first.', 'How many labour hours are worked at that level?'],
      working: [
        { title: 'Power', text: `Fixed ${rupees(line.fixed)}; variable ${rupees(power - line.fixed)} × ${to} ÷ ${now} = ${rupees(then.power - line.fixed)}; together ${rupees(then.power)}` },
        { title: 'Total overheads', text: `${rupees(then.variable)} + ${rupees(then.power)} + ${rupees(fixed)} = ${rupees(cost)}` },
        { title: 'Rate', text: `Hours: ${count(hours)} × ${to} ÷ ${now} = ${count(each * to)}. ${rupees(cost)} ÷ ${count(each * to)} = ${HOUR_RATE.text(cost / (each * to))}` },
      ],
      explanation: `The fixed overheads are spread over ${to < now ? 'fewer' : 'more'} hours, so the rate ${to < now ? 'rises' : 'falls'} to ${HOUR_RATE.text(cost / (each * to))}.`,
      answer: cost / (each * to),
      errors: [
        err(total / hours, 'Kept the rate of the present level.', 'The fixed overheads are now spread over a different number of hours.', true),
        err(total / (each * to), 'Kept the total overheads unchanged.', 'The variable overheads move with the hours.'),
        err(cost / hours, 'Divided by the hours of the present level.', 'Both the overheads and the hours have to be those of the new level.'),
        err(((variable + power) * (to / now) + fixed) / (each * to), 'Treated power as wholly variable.', `${share}% of it is fixed.`),
        err((then.variable + power + fixed) / (each * to), 'Treated power as wholly fixed.', `Only ${share}% of it is fixed.`),
      ],
    };
  },
  check(q) {
    const [now = NaN, to = NaN] = percents(q);
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [v = NaN, p = NaN, f = NaN] = rows.map((r) => val(q, r[0] as string));
    const s = Number(/(\d+)%/.exec(rows[1]?.[0] ?? '')?.[1]) / 100;
    const hours = grab(q, /works ([\d,]+) direct/);
    return (v + p * (1 - s)) / hours + ((p * s + f) * now) / (hours * to);
  },
});

// ---------------------------------------------------------------- c6: profit, allowances and ratios

const profitAtLevel = figureTemplate({
  id: 'C27.profit-at-a-higher-capacity',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const [now, then] = rng.pick([[50, 70], [50, 80], [60, 75], [60, 90], [40, 60]] as const);
    const units = now * 10 * rng.int(8, 30);
    const more = (units * then) / now;
    const [cut, off] = [rng.pick([2, 4, 5]), rng.pick([5, 10])];
    const material = 20 * rng.int(3, 9);
    const wages = rng.int(15, 50);
    const over = 10 * rng.int(2, 6);
    const share = rng.pick([40, 50, 60]);
    const price = 50 * Math.ceil(((material + wages + over) * (1.1 + 0.2 * rng.next())) / 50);
    const fixed = (units * over * share) / 100;
    const variable = (over * (100 - share)) / 100;
    const [newPrice, newMaterial] = [(price * (100 - cut)) / 100, (material * (100 - off)) / 100];
    const profit = (pr: number, m: number, fx: number) => more * (pr - m - wages - variable) - fx;
    const answer = profit(newPrice, newMaterial, fixed);
    if (!whole(more, fixed, answer, newMaterial * more, newPrice * more)) return null;
    return {
      text: `${f} works at ${now}% of capacity and makes ${count(units)} ${p.many} a month. Its price and costs are shown. At ${then}% of capacity it would have to cut the price by ${cut}%, and material would cost ${off}% less. What would the monthly profit be at ${then}%?`,
      tables: [table(['Per unit', 'Amount'], [['Selling price', rupees(price)], ['Material', rupees(material)], ['Wages', rupees(wages)], [`Overheads (${share}% fixed)`, rupees(over)]])],
      conventions: ['The amounts per unit are for the present output. All units made are sold. Wages and variable overheads per unit do not change.'],
      hints: ['Find the units at the new level.', 'What is the total of the fixed overheads?'],
      working: [
        { title: 'Units', text: `${count(units)} × ${then} ÷ ${now} = ${count(more)}` },
        { title: 'Fixed overheads', text: `${count(units)} × ${rupees(over)} × ${share}% = ${rupees(fixed)} in total` },
        { title: 'Sales', text: `${count(more)} units at ${100 - cut}% of ${rupees(price)} = ${rupees(newPrice * more)}` },
        { title: 'Variable costs', text: `Material ${rupees(newMaterial * more)}, wages ${rupees(wages * more)}, overheads ${rupees(variable * more)}` },
        { title: 'Profit', text: `Sales less all costs = ${rupees(answer)}` },
      ],
      explanation: `The fixed overheads stay at ${rupees(fixed)}, while price and material change per unit. The profit is ${rupees(answer)}.`,
      answer,
      errors: [
        err(profit(newPrice, newMaterial, (fixed * more) / units), 'Raised the fixed overheads with output.', `They were ${rupees(fixed)} in total and stay so. Only their share per unit falls.`, true),
        err(profit(price, newMaterial, fixed), 'Kept the old selling price.', 'Every unit is sold at the lower price, not just the extra ones.'),
        err(profit(newPrice, material, fixed), 'Kept the old price of material.', 'All the material is bought at the lower price.'),
        err(more * (newPrice - newMaterial - wages - over) , 'Charged each unit with the full overheads of the present output.', 'The fixed part per unit falls when more units are made.'),
        err(profit(newPrice, newMaterial, 0), 'Left out the fixed overheads.', 'They have to be covered at every level.'),
      ],
    };
  },
  check(q) {
    const [now = NaN, , cut = NaN, off = NaN] = percents(q);
    const then = percents(q)[1] ?? NaN;
    const units = grab(q, /makes ([\d,]+)/);
    const label = q.prompt.tables?.[0]?.rows[3]?.[0] ?? '';
    const share = Number(/(\d+)%/.exec(label)?.[1]) / 100;
    const o = val(q, label);
    const each = val(q, 'Selling price') * (1 - cut / 100) - val(q, 'Material') * (1 - off / 100) - val(q, 'Wages') - o * (1 - share);
    return each * ((units * then) / now) - units * o * share;
  },
});

const say = (n: number) => `${rupees(Math.abs(n))} ${n > 0 ? 'favourable' : 'adverse'}`;
const againstAllowance = computedTextTemplate({
  id: 'C27.cost-against-its-allowance',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [planned, made] = rng.pick([[10_000, 9000], [10_000, 8000], [8000, 7000], [8000, 9000], [6000, 6600], [10_000, 11_000], [5000, 4500]] as const);
    const share = rng.pick([20, 30, 40, 50, 60]);
    const line = { fixed: 0, variable: 0 };
    const budget = 1000 * rng.int(60, 240);
    Object.assign(line, splitByShare(budget, planned, share));
    const allowed = allowance(line, made);
    const gap = 100 * rng.int(8, 60) * (rng.bool() ? 1 : -1);
    const actual = allowed - gap;
    if (!whole(allowed, line.fixed)) return null;
    const errors = signedErrors(rng, gap, [
      err(budget - actual, 'Compared the actual cost with the budget for the planned output.', 'Two different outputs cannot be compared. The budget has to be worked out for the units made.', true),
      err((budget * made) / planned - actual, 'Changed the whole budget with output.', `${share}% of it is fixed and stays the same.`),
      err(line.fixed + (line.variable * planned * planned) / made - actual, 'Changed the variable cost the wrong way.', 'It moves in the same direction as output.'),
      err((budget * share * made) / (100 * planned) + line.variable * planned - actual, 'Changed the fixed part and kept the variable part.', 'It is the variable part that moves with output.'),
    ], say, { mistake: 'Read the direction the wrong way round.', why: 'Spending more than the allowance is adverse, and spending less is favourable.' });
    if (errors === null) return null;
    const cost = rng.pick(['Factory overheads', 'Maintenance costs', 'Power and light', 'Packing costs']);
    return {
      text: `${cost} of ${pickFirm(rng)} were budgeted at ${rupees(budget)} for ${count(planned)} units, with ${share}% of the amount fixed. In ${pickMonth(rng)} the firm made ${count(made)} units and spent ${rupees(actual)}. How does the spending compare with the flexible budget?`,
      conventions: ['The variable part moves in proportion to output.'],
      hints: ['What may the cost come to for the units really made?'],
      working: [
        { title: 'Allowance', text: `${rupees(line.fixed)} fixed + ${rupees(budget - line.fixed)} × ${count(made)} ÷ ${count(planned)} = ${rupees(allowed)}` },
        { title: 'Comparison', text: `Allowed ${rupees(allowed)}, spent ${rupees(actual)}: ${say(gap)}` },
      ],
      explanation: `For ${count(made)} units the budget allows ${rupees(allowed)}. The firm spent ${rupees(Math.abs(gap))} ${gap > 0 ? 'less' : 'more'}.`,
      correct: say(gap),
      errors,
    };
  },
  check(q) {
    const [b = NaN, actual = NaN] = amounts(q);
    const s = (percents(q)[0] ?? NaN) / 100;
    return say(Math.round(b - (b * (1 - s) * (1 - grab(q, /made ([\d,]+) units/) / grab(q, /for ([\d,]+) units/))) - actual));
  },
});

const RATIO = {
  activity: 'activity ratio',
  capacity: 'capacity ratio',
  efficiency: 'efficiency ratio',
} as const;
type Ratio = keyof typeof RATIO;
const MEANS: Record<Ratio, string> = {
  activity: 'The activity ratio compares the standard hours of the output with the budgeted hours.',
  capacity: 'The capacity ratio compares the hours worked with the budgeted hours.',
  efficiency: 'The efficiency ratio compares the standard hours of the output with the hours worked.',
};

const ratio = figureTemplate({
  id: 'C27.control-ratio-from-a-budget',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const p = pickProduct(rng);
    const kind = rng.pick(['activity', 'capacity', 'efficiency'] as const);
    const each = rng.pick([2, 3, 4, 5]);
    const planned = 10 * rng.int(60, 200);
    const made = Math.round((planned * (0.85 + 0.3 * rng.next())) / 10) * 10;
    const budgeted = planned * each;
    const worked = Math.round((budgeted * (0.85 + 0.3 * rng.next())) / 10) * 10;
    const r = controlRatios({ budgeted, worked, standard: made * each });
    const xs = [r.activity, r.capacity, r.efficiency];
    if (xs.some((x, i) => Math.abs(x - 100) < 1.5 || xs.some((y, j) => j !== i && Math.abs(x - y) < 1.5))) return null;
    const others = (['activity', 'capacity', 'efficiency'] as const).filter((k) => k !== kind);
    const answer = r[kind];
    return {
      text: `The budget of ${pickFirm(rng)} for a month was ${count(planned)} ${p.many} at ${each} standard hours each. In the month ${count(made)} were made in ${count(worked)} hours. What was the ${RATIO[kind]}?`,
      conventions: ['Activity and capacity are measured against the budgeted hours.'],
      hints: ['Three figures in hours are needed: budgeted, worked and standard for the output made.'],
      working: [
        { title: 'Hours', text: `Budgeted ${count(planned)} × ${each} = ${count(budgeted)}; worked ${count(worked)}; standard for the output ${count(made)} × ${each} = ${count(made * each)}` },
        { title: 'Ratio', text: `${count(kind === 'capacity' ? worked : made * each)} ÷ ${count(kind === 'efficiency' ? worked : budgeted)} × 100 = ${PERCENT.text(answer)}` },
      ],
      explanation: `${MEANS[kind]} Here it is ${PERCENT.text(answer)}. Capacity ratio × efficiency ratio = activity ratio.`,
      answer,
      errors: [
        ...others.map((k, i) => err(r[k], `Gave the ${RATIO[k]}.`, MEANS[k], i === 0 ? true : undefined)),
        err(10_000 / answer, 'Turned the ratio upside down.', MEANS[kind]),
        ...others.map((k) => err(10_000 / r[k], `Gave the ${RATIO[k]}, and upside down.`, MEANS[kind])),
      ],
    };
  },
  check(q) {
    const [planned, each, made, worked] = [grab(q, /was ([\d,]+) /), grab(q, /at (\d+) standard/), grab(q, /month ([\d,]+) were/), grab(q, /in ([\d,]+) hours/)];
    return /activity/.test(q.prompt.text) ? (100 * made) / planned : /capacity/.test(q.prompt.text) ? (100 * worked) / (planned * each) : (100 * made * each) / worked;
  },
});

const hoursBack = figureTemplate({
  id: 'C27.hours-worked-from-the-ratios',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const budgeted = 200 * rng.int(20, 90);
    const [capacity, efficiency] = [rng.pick([80, 85, 90, 95, 105, 110]), rng.pick([80, 90, 95, 105, 110, 120, 125])];
    const activity = (capacity * efficiency) / 100;
    const answer = (budgeted * capacity) / 100;
    if (!whole(answer) || Math.abs(activity - 100) < 1) return null;
    return {
      text: `The budget of a shop of ${pickFirm(rng)} was ${count(budgeted)} hours of work for a month. At the end of the month its activity ratio was ${activity}% and its efficiency ratio ${efficiency}%. How many hours were really worked?`,
      conventions: [MEANS.activity, MEANS.efficiency],
      hints: ['First find the standard hours of the output.', 'Then use the efficiency ratio.'],
      working: [
        { title: 'Standard hours of the output', text: `${count(budgeted)} × ${activity}% = ${count((budgeted * activity) / 100)}` },
        { title: 'Hours worked', text: `${count((budgeted * activity) / 100)} ÷ ${efficiency}% = ${count(answer)}` },
      ],
      explanation: `The capacity ratio is ${activity} ÷ ${efficiency} = ${capacity}%, so ${count(answer)} hours were worked.`,
      answer,
      errors: [
        err((budgeted * activity) / 100, 'Stopped at the standard hours of the output.', 'These are the hours the output should have taken, not the hours worked.', true),
        err((budgeted * activity * efficiency) / 10_000, 'Multiplied by the efficiency ratio.', 'Efficiency = standard hours ÷ hours worked, so divide by it.'),
        err((budgeted * efficiency) / 100, 'Used the efficiency ratio on the budgeted hours.', 'Efficiency is measured on the hours worked.'),
        err((budgeted * 100) / efficiency, 'Left out the activity ratio.', 'The output was not the budgeted one.'),
        err((budgeted * 100) / activity, 'Divided by the activity ratio.', 'Budgeted hours × activity ratio gives the standard hours of the output.'),
      ],
    };
  },
  check: (q) => ((grab(q, /was ([\d,]+) hours/) * grab(q, /activity ratio was ([\d.]+)%/)) / grab(q, /efficiency ratio (\d+)%/)),
});

// ---------------------------------------------------------------- c7: ranked packages

interface Pack { name: string; cost: number; benefit: number }
const LETTERS = ['P', 'Q', 'R', 'S'] as const;
/** Packages taken in the order given, each whole or not at all; one that does not fit is passed over. */
function funded(packs: readonly Pack[], money: number): string {
  let left = money;
  const taken: string[] = [];
  for (const p of packs) if (p.cost <= left) { left -= p.cost; taken.push(p.name); }
  taken.sort();
  return taken.length <= 1 ? `${taken[0] ?? 'None'} only` : `${taken.slice(0, -1).join(', ')} and ${taken[taken.length - 1]}`;
}
const ranked = (packs: readonly Pack[], by: (p: Pack) => number) => [...packs].sort((a, b) => by(b) - by(a));
const WORK = ['Staff canteen', 'Machine overhaul', 'Energy audit', 'Customer help desk', 'Stock software', 'Training of welders', 'Trade fair stall', 'Waste recycling', 'Night security', 'Van tracking'] as const;

const packages = computedTextTemplate({
  id: 'C27.packages-that-get-money',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const law = 10_000 * rng.int(4, 9);
    const names = rng.shuffle(WORK);
    const packs = LETTERS.map((name): Pack => {
      const cost = 10_000 * rng.int(4, 16);
      return { name, cost, benefit: 1000 * Math.round((cost * (1.1 + 1.3 * rng.next())) / 1000) };
    });
    const value = (p: Pack) => p.benefit / p.cost;
    const values = packs.map(value).sort((a, b) => a - b);
    if (new Set(packs.map((p) => p.cost)).size < 4 || values.some((v, i) => i > 0 && v - (values[i - 1] as number) < 0.05)) return null;
    const money = law + 10_000 * Math.round((sum(packs.map((p) => p.cost)) * (0.45 + 0.25 * rng.next())) / 10_000);
    const correct = funded(ranked(packs, value), money - law);
    const errors: CommonError<string>[] = [
      err(funded(ranked(packs, (p) => p.benefit), money - law), 'Ranked by the amount of the benefit.', 'A large benefit may cost even more. Rank by benefit for each rupee spent.', true),
      err(funded(ranked(packs, value), money), 'Forgot the money that the law requires.', `${rupees(law)} is spoken for before any ranking starts.`),
      err(funded(ranked(packs, (p) => -p.cost), money - law), 'Took the cheapest packages first.', 'The cost alone does not say what the package is worth.'),
      err(funded(ranked(packs, (p) => p.benefit - p.cost), money - law), 'Ranked by benefit less cost.', 'Money is short, so what counts is the benefit from each rupee.'),
      err(funded(ranked(packs, (p) => -value(p)), money - law), 'Ranked from the lowest benefit per rupee.', 'The best use of the money comes first.'),
    ];
    let left = money - law;
    const steps = ranked(packs, value).map((p) => {
      if (p.cost > left) return `${p.name} needs ${rupees(p.cost)}, so it is passed over`;
      left -= p.cost;
      return `${p.name} takes ${rupees(p.cost)} and leaves ${left === 0 ? 'nothing' : rupees(left)}`;
    });
    if (errors[0]?.value === correct || new Set(errors.map((e) => e.value).filter((v) => v !== correct)).size < 3) return null;
    return {
      text: `${pickFirm(rng)} uses zero-based budgeting and has ${rupees(money)} for the five packages below. The fire safety package is required by law and must be funded. Which of the other packages get money?`,
      tables: [table(['Package', 'Activity', 'Cost', 'Yearly benefit'], [['L', 'Fire safety', rupees(law), 'Required by law'], ...packs.map((p, i) => [p.name, names[i] as string, rupees(p.cost), rupees(p.benefit)])])],
      conventions: ['The rest are ranked by benefit for each rupee of cost. A package is funded whole or not at all. If the money left does not cover one, it is passed over and the next is tried.'],
      hints: ['Take the money for package L away first.', 'Divide each benefit by its cost.'],
      working: [
        { title: 'Money left after L', text: `${rupees(money)} - ${rupees(law)} = ${rupees(money - law)}` },
        { title: 'Benefit for each rupee', text: ranked(packs, value).map((p) => `${p.name} ${toDecimals(value(p), 2)}`).join(', ') },
        { title: 'Funded in that order', text: steps.join('; ') },
      ],
      explanation: `Taken by benefit for each rupee, the money left after package L covers ${correct}.`,
      correct,
      errors,
    };
  },
  check(q) {
    const packs = LETTERS.map((name) => ({ name, cost: val(q, name, 2), benefit: val(q, name, 3) }));
    let left = (amounts(q)[0] ?? NaN) - val(q, 'L', 2);
    const on = new Set<string>();
    const rest = new Set(packs);
    while (rest.size > 0) {
      const best = [...rest].reduce((a, b) => (b.benefit * a.cost > a.benefit * b.cost ? b : a));
      rest.delete(best);
      if (best.cost <= left) { on.add(best.name); left -= best.cost; }
    }
    const names = LETTERS.filter((l) => on.has(l));
    return names.length === 1 ? `${names[0]} only` : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  },
});

export const figureTemplates: Template[] = [keyFactor, salesAllowed, thirdLevel, unitCost, fromUnitRates, nextYear, nextWages, hourlyRate, profitAtLevel, againstAllowance, ratio, hoursBack, packages].map(twoMarks);
