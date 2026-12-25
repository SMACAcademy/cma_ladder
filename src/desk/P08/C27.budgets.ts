/** C27.d1 to C27.d3: flexible budgets from one level and from two levels, and a budget report with control ratios. */
import { toDecimals } from '@/engine/math/round';
import { allowance, controlRatios, splitByShare, splitCost, type CostLine } from '@/engine/costing/budget';
import { formatRupees } from '@/engine/math/money';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, pickMonth, printed, step, unitsFor } from './kit';
import { grab, percentCheck, rate, rupeeCheck, statement, unitCheck } from './C22.kit';
import { towards } from './C25.kit';

const unitOf = unitsFor('C27');
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- d1: from one level to three, with profit

function buildLevels(rng: Rng): DeskSheet | null {
  const levels = rng.pick([[60, 80, 100], [50, 70, 90], [50, 75, 100], [40, 60, 80]] as const);
  const [low, mid, high] = levels;
  const base = low * 20 * rng.int(4, 12);
  const units = levels.map((l) => (base * l) / low) as [number, number, number];
  const [material, wages] = [rng.int(30, 90), rng.int(15, 45)];
  const [works, worksFixed] = [5 * rng.int(3, 8), rng.pick([40, 60])];
  const [selling, sellingFixed] = [5 * rng.int(1, 4), rng.pick([20, 40, 60])];
  const office = 1000 * rng.int(20, 60);
  const cut = rng.pick([5, 10]);
  const price = 20 * Math.ceil(((material + wages + works + selling + office / base) * (1.08 + 0.12 * rng.next())) / 20);
  const split = { works: splitByShare(works * base, base, worksFixed), selling: splitByShare(selling * base, base, sellingFixed) };
  const variable = material + wages + split.works.variable + split.selling.variable;
  const fixed = split.works.fixed + split.selling.fixed + office;
  const prices = [price, price, (price * (100 - cut)) / 100] as const;
  const profit = units.map((u, i) => u * ((prices[i] as number) - variable) - fixed) as [number, number, number];
  if (!clean(...units, variable, fixed, prices[2], ...profit.map((p) => p - 5000)) || Math.abs(profit[2] - profit[1]) < 2000) return null;
  const firm = pickFirm(rng);
  const best = profit[2] > profit[1] ? high : mid;
  const row = (label: string, f: (u: number, i: number) => number) => [label, ...units.map(f)] as const;
  return {
    prompt: {
      text: `${firm} works at ${low}% of capacity and makes ${num(base)} units a month. Its costs per unit at this level, and its selling price, are given below. To work at ${high}% it would have to lower the price of all units by ${cut}%. At ${mid}% the present price can be kept.\n\n(a) Prepare a flexible budget that shows the monthly profit at ${low}%, ${mid}% and ${high}% of capacity.\n(b) Say which level gives the highest profit.`,
      tables: [{
        head: ['Particulars', 'Details'],
        rows: [
          ['Selling price', `${inr(price)} a unit`],
          ['Direct material', `${inr(material)} a unit`],
          ['Direct wages', `${inr(wages)} a unit`],
          ['Works overheads', `${inr(works)} a unit, of which ${worksFixed}% is fixed`],
          ['Selling overheads', `${inr(selling)} a unit, of which ${sellingFixed}% is fixed`],
          ['Office overheads', `${inr(office)} a month, all fixed`],
        ],
      }],
    },
    conventions: ['All units made are sold in the month.', 'Total fixed costs and variable costs per unit do not change between these levels.'],
    checkpoints: [
      unitCheck('units', `Units made at ${high}% of capacity`, units[2], `Find the units for 1% from the ${low}% level, then multiply.`),
      rupeeCheck('variable', 'Total variable cost per unit', variable, 'Material and wages, and only the variable share of each overhead.', undefined, 0),
      rupeeCheck('fixed', 'Total fixed cost of a month', fixed, `Multiply the fixed share of each unit cost by the ${num(base)} units of the present level, and add the office overheads.`),
      rupeeCheck('p1', `Profit at ${low}%`, profit[0], 'Sales less variable cost less fixed cost.', (own) => base * (price - (own.variable ?? 0)) - (own.fixed ?? 0)),
      rupeeCheck('p2', `Profit at ${mid}%`, profit[1], 'The fixed cost is the same as at the lowest level.', (own) => units[1] * (price - (own.variable ?? 0)) - (own.fixed ?? 0)),
      rupeeCheck('p3', `Profit at ${high}%`, profit[2], 'Every unit is sold at the lower price.', (own) => (own.units ?? 0) * (prices[2] - (own.variable ?? 0)) - (own.fixed ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Units: ${num(base)} ÷ ${low} = ${num(base / low)} for each 1%. At ${mid}%: ${num(units[1])}. At ${high}%: ${num(units[2])}.`,
          `2. Works overheads: ${inr(works)} × ${worksFixed}% × ${num(base)} = ${inr(split.works.fixed)} fixed, and ${inr(split.works.variable)} a unit variable.`,
          `3. Selling overheads: ${inr(selling)} × ${sellingFixed}% × ${num(base)} = ${inr(split.selling.fixed)} fixed, and ${inr(split.selling.variable)} a unit variable.`,
          `4. Variable cost: ${inr(material)} + ${inr(wages)} + ${inr(split.works.variable)} + ${inr(split.selling.variable)} = ${inr(variable)} a unit.`,
          `5. Price at ${high}%: ${inr(price)} less ${cut}% = ${inr(prices[2])}.`,
        ].join('\n'),
      },
      {
        text: '**(a) Flexible budget**',
        tables: [statement('Flexible budget for a month (₹)', levels.map((l) => `${l}% capacity`), [
          row('Units', (u) => u),
          row('**Sales**', (u, i) => u * (prices[i] as number)),
          row('Direct material', (u) => u * material),
          row('Direct wages', (u) => u * wages),
          row('Variable works overheads', (u) => u * split.works.variable),
          row('Variable selling overheads', (u) => u * split.selling.variable),
          row('**Variable cost**', (u) => u * variable),
          row('**Contribution**', (u, i) => u * ((prices[i] as number) - variable)),
          row('Fixed works overheads', () => split.works.fixed),
          row('Fixed selling overheads', () => split.selling.fixed),
          row('Office overheads', () => office),
          row('**Fixed cost**', () => fixed),
          row('**Profit**', (_, i) => profit[i] as number),
        ])],
      },
      { text: `**(b) Best level**\nProfit is highest at ${best}% of capacity: ${inr(Math.max(...profit))} a month. ${best === high ? `The extra units more than make up for the lower price.` : `At ${high}% more units are sold, but the lower price on every unit costs more than they bring in.`}` },
    ],
    guide: [
      step(0.5, `Units at the two higher levels: ${num(units[1])} and ${num(units[2])}`),
      step(1, `Works overheads split: ${inr(split.works.fixed)} fixed and ${inr(split.works.variable)} a unit`),
      step(1, `Selling overheads split: ${inr(split.selling.fixed)} fixed and ${inr(split.selling.variable)} a unit`),
      step(1, `Sales at the three levels, with the price of ${inr(prices[2])} at ${high}%`),
      step(1, 'Variable costs at the three levels, item by item'),
      step(1, `The same fixed cost of ${inr(fixed)} in all three columns`),
      step(1, 'Profit at the three levels, in a clear statement'),
      step(0.5, `Names ${best}% as the most profitable level`),
    ],
    watch: [
      'The fixed cost **per unit** given in the question is true for the present output only. Turn it into a total first.',
      `The lower price is for **all** the units at ${high}%, not just for the extra ones.`,
      'Keep fixed and variable costs in separate groups. Marks are given for the form as well as for the figures.',
    ],
  };
}

function verifyLevels(s: DeskSheet): boolean {
  const [low, mid, high] = [/works at (\d+)%/, /At (\d+)% the present/, /work at (\d+)% it/].map((re) => grab(s, re)) as [number, number, number];
  const base = grab(s, /makes ([\d,]+) units/);
  const [works = NaN, wf = NaN] = printed(s, 'Works overheads');
  const [selling = NaN, sf = NaN] = printed(s, 'Selling overheads');
  const price = figure(s, 'Selling price');
  const direct = figure(s, 'Direct material') + figure(s, 'Direct wages');
  const fixed = (base * (works * wf + selling * sf)) / 100 + figure(s, 'Office overheads');
  // Cost of the present level, then only variable cost for each unit above it.
  const present = base * (direct + works + selling) + figure(s, 'Office overheads');
  const variable = (present - fixed) / base;
  const profit = (l: number, p: number) => ((base * l) / low) * p - present - ((base * (l - low)) / low) * variable;
  return agrees(s, { units: (base * high) / low, variable, fixed, p1: profit(low, price), p2: profit(mid, price), p3: profit(high, price * (1 - grab(s, /units by (\d+)%/) / 100)) });
}

export const levelsUnit = unitOf(1, 'Flexible budget: profit at three levels', 'A flexible budget in three columns with the profit at each level', { build: buildLevels, verify: verifyLevels });

// ---------------------------------------------------------------- d2: from two levels to a third

const SEMI = [['Power', 'Repairs'], ['Power', 'Store expenses'], ['Fuel', 'Repairs'], ['Indirect labour', 'Power']] as const;
const FIXED = [['Factory rent', 'Supervisors’ salaries'], ['Depreciation', 'Insurance'], ['Factory rent', 'Depreciation']] as const;

function buildThird(rng: Rng): DeskSheet | null {
  const [a, b, c] = rng.pick([[60, 90, 75], [60, 80, 90], [50, 80, 70], [50, 75, 90], [60, 80, 70]] as const);
  const each = 10 * rng.int(5, 20);
  const [ua, ub, uc] = [a * each, b * each, c * each];
  const variable = [rng.int(20, 60), rng.int(12, 35)] as const;
  const semi: [CostLine, CostLine] = [{ fixed: 1000 * rng.int(12, 45), variable: rng.int(4, 15) }, { fixed: 1000 * rng.int(6, 25), variable: rng.int(2, 8) }];
  const fixed = [1000 * rng.int(25, 70), 1000 * rng.int(8, 40)] as const;
  if (semi[0].variable === semi[1].variable || semi[0].fixed === semi[1].fixed) return null;
  const [s1, s2] = rng.pick(SEMI);
  const [f1, f2] = rng.pick(FIXED);
  const names = ['Material', 'Wages', s1, s2, f1, f2];
  const lines: CostLine[] = [{ fixed: 0, variable: variable[0] }, { fixed: 0, variable: variable[1] }, ...semi, { fixed: fixed[0], variable: 0 }, { fixed: fixed[1], variable: 0 }];
  const at = (u: number) => lines.map((l) => allowance(l, u));
  const [ca, cb, cc] = [at(ua), at(ub), at(uc)];
  const found = semi.map((_, i) => splitCost({ activity: ua, cost: ca[i + 2] as number }, { activity: ub, cost: cb[i + 2] as number })) as [CostLine, CostLine];
  const rateV = sum(lines.map((l) => l.variable));
  const totalF = sum(lines.map((l) => l.fixed));
  const total = sum(cc);
  if (!clean(total)) return null;
  const shown = [a, b, c].sort((x, y) => x - y);
  const firm = pickFirm(rng);
  const per = (f: number, u: number) => formatRupees(f / u, { paise: true });
  return {
    prompt: {
      text: `The monthly production budgets of ${firm} at two levels of capacity are given below.\n\n(a) Say which costs are fixed, variable and semi-variable, and split the semi-variable ones.\n(b) Prepare a budget for ${c}% of capacity.\n(c) Find the variable, fixed and total cost per unit at all three levels.`,
      tables: [{
        head: ['Particulars', `${a}% capacity`, `${b}% capacity`],
        rows: [['Output', `${num(ua)} units`, `${num(ub)} units`], ...names.map((n, i) => [n, inr(ca[i] as number), inr(cb[i] as number)])],
      }],
    },
    conventions: ['Costs keep the same pattern at every level from the lowest to the highest used here.', 'Costs per unit are rounded to the nearest paisa.'],
    checkpoints: [
      rupeeCheck('v1', `${s1}: variable cost per unit`, found[0].variable, 'Change in cost ÷ change in output between the two levels.', undefined, 0),
      rupeeCheck('f1', `${s1}: fixed part`, found[0].fixed, `Take the variable part at ${a}% from the cost at ${a}%.`, (own) => (ca[2] as number) - ua * (own.v1 ?? 0)),
      rupeeCheck('v2', `${s2}: variable cost per unit`, found[1].variable, 'Change in cost ÷ change in output between the two levels.', undefined, 0),
      rupeeCheck('f2', `${s2}: fixed part`, found[1].fixed, `Take the variable part at ${a}% from the cost at ${a}%.`, (own) => (ca[3] as number) - ua * (own.v2 ?? 0)),
      rupeeCheck('total', `Total cost at ${c}%`, total, `Work out each cost for ${num(uc)} units and add them.`, (own) => (cc[0] as number) + (cc[1] as number) + (own.f1 ?? 0) + uc * (own.v1 ?? 0) + (own.f2 ?? 0) + uc * (own.v2 ?? 0) + fixed[0] + fixed[1]),
    ],
    answer: [
      {
        text: [
          '**(a) Behaviour of the costs**',
          `Output at ${c}%: ${num(ua)} × ${c} ÷ ${a} = ${num(uc)} units.`,
          `- **Variable** (same cost per unit at both levels): Material ${inr(variable[0])} a unit, Wages ${inr(variable[1])} a unit.`,
          `- **Fixed** (same total at both levels): ${f1} ${inr(fixed[0])}, ${f2} ${inr(fixed[1])}.`,
          `- **Semi-variable**: ${s1} and ${s2}.`,
          ...found.map((l, i) => {
            const [x, y] = [ca[i + 2] as number, cb[i + 2] as number];
            return `${[s1, s2][i]}: (${inr(y)} − ${inr(x)}) ÷ (${num(ub)} − ${num(ua)}) = ${inr(l.variable)} a unit. Fixed part: ${inr(x)} − ${num(ua)} × ${inr(l.variable)} = ${inr(l.fixed)}.`;
          }),
        ].join('\n'),
      },
      {
        text: `**(b) Budget at ${c}%**`,
        tables: [statement(`Budget for ${num(uc)} units (${c}% of capacity)`, ['₹'], [
          [`Material, ${num(uc)} × ${inr(variable[0])}`, cc[0] as number],
          [`Wages, ${num(uc)} × ${inr(variable[1])}`, cc[1] as number],
          [`${s1}, ${inr(semi[0].fixed)} + ${num(uc)} × ${inr(semi[0].variable)}`, cc[2] as number],
          [`${s2}, ${inr(semi[1].fixed)} + ${num(uc)} × ${inr(semi[1].variable)}`, cc[3] as number],
          [f1, cc[4] as number],
          [f2, cc[5] as number],
          ['**Total cost**', total],
        ])],
      },
      {
        text: `**(c) Cost per unit**\nVariable cost: ${inr(variable[0])} + ${inr(variable[1])} + ${inr(semi[0].variable)} + ${inr(semi[1].variable)} = ${inr(rateV)}. Total fixed cost: ${inr(semi[0].fixed)} + ${inr(semi[1].fixed)} + ${inr(fixed[0])} + ${inr(fixed[1])} = ${inr(totalF)}.`,
        tables: [statement('Cost per unit (₹)', shown.map((l) => `${l}% capacity`), [
          ['Variable cost per unit', ...shown.map(() => rate(rateV).replace('₹ ', ''))],
          ['Fixed cost per unit', ...shown.map((l) => l * each).map((u) => per(totalF, u).replace('₹ ', ''))],
          ['**Total cost per unit**', ...shown.map((l) => l * each).map((u) => per(totalF + rateV * u, u).replace('₹ ', ''))],
        ])],
      },
    ],
    guide: [
      step(1, 'Sorts all six costs correctly into fixed, variable and semi-variable'),
      step(1, `${s1} split into ${inr(semi[0].variable)} a unit and ${inr(semi[0].fixed)} fixed`),
      step(1, `${s2} split into ${inr(semi[1].variable)} a unit and ${inr(semi[1].fixed)} fixed`),
      step(0.5, `Output at ${c}%: ${num(uc)} units`),
      step(0.5, `Material and wages for ${num(uc)} units`),
      step(0.5, `${s1} and ${s2} for ${num(uc)} units, each with its fixed part`),
      step(0.5, `Total cost at ${c}%: ${inr(total)}`),
      step(1, `Variable cost of ${inr(rateV)} a unit, the same at every level`),
      step(1, 'Fixed and total cost per unit at the three levels, falling as output rises'),
    ],
    watch: [
      'Test each cost: divide it by the units at both levels. Do not judge its behaviour from its name.',
      'Do not scale the whole of a semi-variable cost. Only its variable part moves with output.',
      'Fixed cost per unit is different at each level, so work it out three times.',
    ],
  };
}

function verifyThird(s: DeskSheet): boolean {
  const t = s.prompt.tables?.[0];
  const [a, b] = (t?.head ?? []).slice(1).map((h) => Number(/\d+/.exec(h)?.[0])) as [number, number];
  const c = grab(s, /budget for (\d+)% of/);
  const rows = (t?.rows ?? []).slice(1).map((r) => [r[0] as string, figure(s, r[0] as string, 1), figure(s, r[0] as string, 2)] as const);
  const u = figure(s, 'Output', 1);
  // Each cost lies on a straight line over capacity; the fixed part is where the line meets zero.
  const mixed = rows.filter(([, x, y]) => x !== y && Math.abs(x / a - y / b) > 1e-9);
  const [m1, m2] = mixed.map(([, x, y]) => ({ f: (x * b - y * a) / (b - a), v: (((y - x) / (b - a)) * a) / u }));
  const total = sum(rows.map(([, x, y]) => (x * (b - c) + y * (c - a)) / (b - a)));
  return mixed.length === 2 && m1 !== undefined && m2 !== undefined && agrees(s, { v1: m1.v, f1: m1.f, v2: m2.v, f2: m2.f, total });
}

export const thirdUnit = unitOf(2, 'Flexible budget: splitting semi-variable costs', 'Costs sorted and split, a budget at a third level, and costs per unit', { build: buildThird, verify: verifyThird });

// ---------------------------------------------------------------- d3: a budget report

function buildReport(rng: Rng): DeskSheet | null {
  const planned = 1000 * rng.int(8, 20);
  const activity = rng.pick([80, 85, 90, 95, 105, 110]);
  const made = (planned * activity) / 100;
  const hoursEach = rng.pick([2, 3, 4]);
  const budgeted = planned * hoursEach;
  const capacity = rng.pick([80, 84, 88, 90, 92, 96, 102, 108]);
  if (capacity === activity) return null;
  const worked = (budgeted * capacity) / 100;
  const share = rng.pick([40, 50, 60, 70]);
  const [material, wages] = [rng.int(20, 60), rng.int(15, 45)];
  const overheads = planned * rng.pick([10, 20, 30]);
  const office = 5000 * rng.int(6, 20);
  const split = splitByShare(overheads, planned, share);
  const budget = [planned * material, planned * wages, overheads, office];
  const flexed = [made * material, made * wages, allowance(split, made), office];
  const slips = [rng.int(-30, 40), rng.int(-30, 40), rng.int(-15, 20), rng.int(-10, 12)].map((x) => x * 100);
  const actual = flexed.map((x, i) => x + (slips[i] as number));
  const [tb, tf, ta] = [sum(budget), sum(flexed), sum(actual)];
  const gap = tf - ta;
  if (slips.some((x) => x === 0) || Math.abs(gap) < 1000 || !clean(made, worked, ...flexed, ...actual, split.fixed)) return null;
  const r = controlRatios({ budgeted, worked, standard: made * hoursEach });
  if (r.efficiency < 85 || r.efficiency > 115) return null;
  const way = (x: number) => `${num(Math.abs(x))} ${x > 0 ? 'F' : 'A'}`;
  const word = gap > 0 ? 'favourable' : 'adverse';
  const names = ['Direct material', 'Direct wages', 'Factory overheads', 'Office overheads'];
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const first = tb - ta;
  if (Math.abs(first) < 100) return null;
  return {
    prompt: {
      text: `${firm} budgeted to make ${num(planned)} units in ${month} and made ${num(made)}. The accountant has compared the actual costs with the budget for ${num(planned)} units. Material and wages are variable. ${share}% of the factory overheads and all the office overheads are fixed.\n\n(a) Prepare a budget report that compares the actual costs with a flexible budget, and say in one or two sentences what it shows.\n(b) Work out the activity, capacity and efficiency ratios.`,
      tables: [{
        head: ['Particulars', 'Budget', 'Actual'],
        rows: [
          ['Output', `${num(planned)} units`, `${num(made)} units`],
          ['Labour hours', `${num(budgeted)} hours`, `${num(worked)} hours`],
          ...names.map((n, i) => [n, inr(budget[i] as number), inr(actual[i] as number)]),
        ],
      }],
    },
    conventions: [`The standard time is ${hoursEach} hours a unit.`, 'Activity and capacity are measured against the budgeted hours.', 'Ratios are rounded to two decimal places.', 'Write favourable or adverse beside each variance. When you check your answer, enter the amount only: the name of the box gives the right direction, so compare yours with it.'],
    checkpoints: [
      rupeeCheck('overheads', 'Factory overheads allowed for the actual output', flexed[2] as number, `Keep the fixed ${share}%, and change only the rest with output.`),
      rupeeCheck('allowed', 'Total cost allowed for the actual output', tf, 'Material and wages move with output, office overheads do not.', (own) => (flexed[0] as number) + (flexed[1] as number) + office + (own.overheads ?? 0)),
      rupeeCheck('gap', towards('Total variance', gap), Math.abs(gap), 'Compare the total allowed with the total spent.', (own) => Math.abs((own.allowed ?? 0) - ta)),
      percentCheck('activity', 'Activity ratio', r.activity, 'Standard hours of the units made ÷ budgeted hours.'),
      percentCheck('capacity', 'Capacity ratio', r.capacity, 'Hours worked ÷ budgeted hours.'),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Material: ${inr(budget[0] as number)} ÷ ${num(planned)} = ${inr(material)} a unit; for ${num(made)} units ${inr(flexed[0] as number)}.`,
          `2. Wages: ${inr(budget[1] as number)} ÷ ${num(planned)} = ${inr(wages)} a unit; for ${num(made)} units ${inr(flexed[1] as number)}.`,
          `3. Factory overheads: fixed ${share}% = ${inr(split.fixed)}; variable ${inr(overheads - split.fixed)} × ${num(made)} ÷ ${num(planned)} = ${inr((flexed[2] as number) - split.fixed)}; together ${inr(flexed[2] as number)}.`,
        ].join('\n'),
      },
      {
        text: '**(a) Budget report**',
        tables: [statement(`Budget report for ${month} (₹)`, [`Fixed budget, ${num(planned)} units`, `Flexible budget, ${num(made)} units`, `Actual, ${num(made)} units`, 'Variance'], [
          ...names.map((n, i) => [n, budget[i] as number, flexed[i] as number, actual[i] as number, way((flexed[i] as number) - (actual[i] as number))] as const),
          ['**Total**', tb, tf, ta, way(gap)],
        ])],
      },
      { text: `F is favourable, A is adverse. For ${num(made)} units a cost of ${inr(tf)} is allowed, and ${inr(ta)} was spent: ${inr(Math.abs(gap))} ${word}. Against the budget for ${num(planned)} units the difference would look like ${inr(Math.abs(first))} ${first > 0 ? 'favourable' : 'adverse'}, but ${inr(Math.abs(tb - tf))} of the change in cost comes only from the change in output.` },
      {
        text: [
          '**(b) Control ratios**',
          `Standard hours of the output: ${num(made)} × ${hoursEach} = ${num(made * hoursEach)}.`,
          `- Activity ratio: ${num(made * hoursEach)} ÷ ${num(budgeted)} × 100 = ${r.activity}%`,
          `- Capacity ratio: ${num(worked)} ÷ ${num(budgeted)} × 100 = ${r.capacity}%`,
          `- Efficiency ratio: ${num(made * hoursEach)} ÷ ${num(worked)} × 100 = ${toDecimals(r.efficiency, 2)}%`,
          `Check: ${r.capacity}% × ${toDecimals(r.efficiency, 2)}% = ${r.activity}%, apart from rounding.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Material and wages allowed for ${num(made)} units: ${inr(flexed[0] as number)} and ${inr(flexed[1] as number)}`),
      step(1, `Factory overheads allowed: ${inr(flexed[2] as number)}, with the fixed part unchanged`),
      step(0.5, `Office overheads left at ${inr(office)}`),
      step(1, `Actual costs beside the flexible budget, with a variance marked F or A for each cost`),
      step(1, `Total variance of ${inr(Math.abs(gap))} ${word}`),
      step(0.5, `Says what the report shows: ${gap > 0 ? 'less' : 'more'} was spent than the output really reached allows`),
      step(0.5, `Activity ratio of ${r.activity}%`),
      step(0.5, `Capacity ratio of ${r.capacity}%`),
      step(1, `Efficiency ratio of ${toDecimals(r.efficiency, 2)}%`),
    ],
    watch: [
      'Never compare actual costs with a budget for another output.',
      'Write F or A beside every variance. A figure with no direction says little.',
      'In the efficiency ratio, divide by the hours **worked**, not by the budgeted hours.',
    ],
  };
}

function verifyReport(s: DeskSheet): boolean {
  const names = ['Direct material', 'Direct wages', 'Factory overheads', 'Office overheads'];
  const k = figure(s, 'Output', 2) / figure(s, 'Output', 1);
  const fixedShare = [0, 0, grab(s, /(\d+)% of the factory/) / 100, 1];
  const allowed = names.map((n, i) => figure(s, n, 1) * (k + (1 - k) * (fixedShare[i] as number)));
  const spent = sum(names.map((n) => figure(s, n, 2)));
  return agrees(s, { overheads: allowed[2] as number, allowed: sum(allowed), gap: Math.abs(sum(allowed) - spent), activity: 100 * k, capacity: (100 * figure(s, 'Labour hours', 2)) / figure(s, 'Labour hours', 1) });
}

export const reportUnit = unitOf(3, 'Budget report and control ratios', 'A report of actual costs against a flexible budget, and three ratios', { build: buildReport, verify: verifyReport });
