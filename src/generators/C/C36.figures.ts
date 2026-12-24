/**
 * C36 figure templates: which limit binds, how the ranking turns with the limit, promises and own fixed
 * costs, what one more hour is worth, buying in when hours are short, and two limits at once.
 * Paper 8 (C24) has the single ranking. Each `check` works the figure again from the printed question.
 */
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import { bestMix } from '@/engine/costing/marginal';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { signedErrors, twoMarks } from './C22.shared';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, rupees, sum, val } from './costing.shared';

const at = (xs: readonly number[], i: number) => xs[i] as number;
const whole = (...xs: number[]) => xs.every((x) => Number.isInteger(Math.round(x * 1e6) / 1e6));
const either = (yes: string, no: string) => (n: number) => `${n > 0 ? yes : no} by ${rupees(Math.abs(n))}`;

// ---------------------------------------------------------------- c1: which limit binds

const mostUnits = figureTemplate({
  id: 'C36.most-units-under-three-limits',
  conceptId: 'c1',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [hours, kg] = [rng.pick([2, 3, 4, 5]), rng.pick([2, 3, 4, 5, 6])];
    const units = [0, 1, 2].map(() => rng.step(800, 3000, 50));
    if (new Set(units).size < 3) return null;
    const [a, b, c] = units as [number, number, number];
    const answer = Math.min(a, b, c);
    const wages = rng.step(60, 120, 10);
    const names = ['machine hours', 'material', 'demand'];
    const rest = [0, 1, 2].filter((i) => at(units, i) !== answer).sort((x, y) => at(units, x) - at(units, y)) as [number, number];
    return {
      text: `${pickFirm(rng)} makes one product. Each unit takes ${hours} machine hours and ${kg} kg of material, and ${rupees(wages)} of wages. Next month it will have ${count(a * hours)} machine hours and ${count(b * kg)} kg of material. Customers will take at most ${count(c)} units. How many units can it make and sell?`,
      hints: ['Turn each limit into units. Which one is met first?'],
      working: [
        { title: 'Machine hours', text: `${count(a * hours)} ÷ ${hours} = ${count(a)} units` },
        { title: 'Material', text: `${count(b * kg)} ÷ ${kg} = ${count(b)} units` },
        { title: 'Demand', text: `${count(c)} units` },
      ],
      explanation: `The lowest of the three is ${count(answer)}, set by ${names[units.indexOf(answer)]}. That is the limiting factor, and the other two are not used up.`,
      answer,
      errors: [
        err(at(units, rest[0]), `Stopped at the limit set by ${names[rest[0]]}.`, 'Another limit is met before that one.', true),
        err(at(units, rest[1]), `Took the highest of the three figures.`, 'All three limits must hold, so the lowest one decides.'),
        err(Math.round(sum(units) / 3), 'Took the average of the three figures.', 'A limit cannot be averaged away.'),
        err(Math.round((a * hours + b * kg) / (hours + kg)), 'Added hours and kilograms.', 'They are different things, so work out each limit by itself.'),
        err(answer - 100, 'Took off a margin that the question does not ask for.', 'All that can be made and sold is wanted.'),
      ],
    };
  },
  check: (q) => Math.min(grab(q, /have ([\d,]+) machine/) / grab(q, /takes (\d+) machine/), grab(q, /and ([\d,]+) kg of material\. C/) / grab(q, /and (\d+) kg of material, /), grab(q, /at most ([\d,]+)/)),
});

const RES = ['Machine hours', 'Skilled labour hours', 'Material (kg)'] as const;
const NOT = 'None of them; all the demand can be met';
const shortOf = (q: McqQuestion): string => {
  const need = (r: string) => val(q, r, 1) * val(q, 'Demand (units)', 1) + val(q, r, 2) * val(q, 'Demand (units)', 2);
  return RES.find((r) => need(r) > val(q, r, 3)) ?? NOT;
};
const whichLimit = computedTextTemplate({
  id: 'C36.resource-that-falls-short',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const per = RES.map(() => [rng.int(2, 8), rng.int(2, 8)] as const);
    const demand = [rng.step(500, 2000, 100), rng.step(500, 2000, 100)] as const;
    const need = per.map(([a, b]) => a * demand[0] + b * demand[1]);
    const short = rng.next() < 0.15 ? -1 : rng.int(0, 2);
    const have = need.map((x, i) => (i === short ? x - rng.step(300, 1500, 100) : x + rng.step(100, 2500, 100)));
    if (Math.min(...have) < 1000 || per.some(([a, b]) => a === b)) return null;
    // The smallest stock of hours or kilograms is a tempting wrong answer.
    const least = have.indexOf(Math.min(...have));
    if (short >= 0 && least === short && rng.next() < 0.6) return null;
    const correct = short < 0 ? NOT : (RES[short] as string);
    const other = [...RES, NOT].filter((x) => x !== correct);
    const tempting = short >= 0 && least !== short ? (RES[least] as string) : (other[0] as string);
    return {
      text: `${pickFirm(rng)} makes two products. The table gives what one unit takes, and what is available for the month. Which resource limits the output of the month?`,
      tables: [table(['Particulars', 'Product A', 'Product B', 'Available'], [
        ...RES.map((r, i) => [r, String((per[i] as readonly number[])[0]), String((per[i] as readonly number[])[1]), count(at(have, i))]),
      ]), table(['Month', 'Product A', 'Product B'], [['Demand (units)', count(demand[0]), count(demand[1])]])],
      hints: ['Work out how much of each resource the whole demand would take.'],
      working: RES.map((r, i) => ({ title: r, text: `${(per[i] as readonly number[])[0]} × ${count(demand[0])} + ${(per[i] as readonly number[])[1]} × ${count(demand[1])} = ${count(at(need, i))} needed, ${count(at(have, i))} available` })),
      explanation: short < 0 ? 'Every resource covers what the whole demand would take, so demand itself is the limit.' : `${correct}: ${count(at(need, short))} would be needed and only ${count(at(have, short))} are there. The other two are enough.`,
      correct,
      errors: other.map((x) => err(
        x,
        x === NOT ? 'Did not compare each need with what is available.' : x === RES[least] ? 'Chose the smallest quantity available.' : `Took it that ${x.toLowerCase()} fall short.`.replace('material (kg) fall', 'material falls'),
        x === NOT ? 'One of the resources does not cover the whole demand.' : `${count(at(have, RES.indexOf(x as (typeof RES)[number])))} are available, and the demand would take only ${count(at(need, RES.indexOf(x as (typeof RES)[number])))}.`,
        x === tempting ? true : undefined,
      )),
    };
  },
  check: shortOf,
});

// ---------------------------------------------------------------- c2: the ranking turns with the limit

const NAMES = ['A', 'B', 'C'] as const;
const pairText = (kg: number, hour: number) => (kg === hour ? `${NAMES[kg]} under both limits` : `${NAMES[kg]} for material, ${NAMES[hour]} for labour`);
const top = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
const rankTurns = computedTextTemplate({
  id: 'C36.best-product-under-each-limit',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const kg = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 3);
    const hours = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 3);
    const each = kg.map(() => rng.step(60, 240, 12));
    const perKg = each.map((c, i) => c / at(kg, i));
    const perHour = each.map((c, i) => c / at(hours, i));
    if (!whole(...perKg, ...perHour) || new Set(perKg).size < 3 || new Set(perHour).size < 3 || new Set(each).size < 3) return null;
    const [k, h, u] = [top(perKg), top(perHour), top(each)];
    if (k === h && rng.next() < 0.7) return null;
    const correct = pairText(k, h);
    const wrong = [pairText(u, u), pairText(h, k), pairText(k, k), pairText(h, h), pairText(u, h), pairText(k, u), ...NAMES.map((_, i) => pairText(i, i))].filter((x, i, all) => x !== correct && all.indexOf(x) === i).slice(0, 3);
    const why = `Per kg the best is ${NAMES[k]}, with ${rupees(at(perKg, k))}. Per labour hour it is ${NAMES[h]}, with ${rupees(at(perHour, h))}.`;
    return {
      text: `${pickFirm(rng)} makes three products that all sell well. In one month material is short. In another month labour is short and material is plentiful. Which product should come first in each month?`,
      tables: [table(['Per unit', ...NAMES], [
        ['Contribution', ...each.map(rupees)],
        ['Material (kg)', ...kg.map(String)],
        ['Labour hours', ...hours.map(String)],
      ])],
      hints: ['Divide the contribution by the thing that is short.'],
      working: [
        { title: 'Contribution per kg', text: perKg.map((x, i) => `${NAMES[i]} ${rupees(x)}`).join(', ') },
        { title: 'Contribution per labour hour', text: perHour.map((x, i) => `${NAMES[i]} ${rupees(x)}`).join(', ') },
      ],
      explanation: `${why} ${k === h ? 'Here one product leads under both limits.' : 'The ranking turns when the limit changes.'}`,
      correct,
      errors: wrong.map((x, i) => err(x, x === pairText(u, u) ? 'Ranked by contribution per unit.' : x === pairText(h, k) ? 'Exchanged the two limits.' : 'Ranked wrongly for at least one of the months.', why, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const rate = (l: string) => [1, 2, 3].map((c) => val(q, 'Contribution', c) / val(q, l, c));
    return pairText(top(rate('Material (kg)')), top(rate('Labour hours')));
  },
});

// ---------------------------------------------------------------- c3: promises and own fixed costs

const promise = figureTemplate({
  id: 'C36.cost-of-a-promise',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [hx, hy] = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 2) as [number, number];
    const low = rng.step(12, 30, 2);
    const high = low + rng.step(6, 24, 2);
    const units = rng.step(100, 600, 50);
    const answer = units * hx * (high - low);
    return {
      text: `Machine hours are short at ${f}. Every hour can be used for bolts of cloth, which contribute ${rupees(high * hy)} each and take ${hy} hours. But the firm has promised ${count(units)} curtains to an old customer. A curtain contributes ${rupees(low * hx)} and takes ${hx} hours. What does it cost the firm in contribution to keep the promise?`,
      hints: ['How many hours does the promise take, and what would they earn on cloth?'],
      working: [
        { title: 'Contribution per hour', text: `Cloth: ${rupees(high * hy)} ÷ ${hy} = ${rupees(high)}. Curtains: ${rupees(low * hx)} ÷ ${hx} = ${rupees(low)}` },
        { title: 'Hours taken by the promise', text: `${count(units)} × ${hx} = ${count(units * hx)}` },
        { title: 'Cost of the promise', text: `${count(units * hx)} × (${rupees(high)} − ${rupees(low)}) = ${rupees(answer)}` },
      ],
      explanation: `The hours would earn ${rupees(units * hx * high)} on cloth and earn ${rupees(units * hx * low)} on curtains. The gap is the price of keeping the promise, to be set against the goodwill of the customer.`,
      answer,
      errors: [
        err(units * hx * high, 'Left out what the curtains earn.', 'The promise brings a contribution too.', true),
        err(units * Math.abs(high * hy - low * hx), 'Compared the contribution of one unit with that of the other.', 'The two take different hours, so compare them by the hour.'),
        err(units * hy * (high - low), `Counted ${hy} hours for each curtain.`, `A curtain takes ${hx} hours.`),
        err(units * (high - low), 'Multiplied the gap per hour by the units.', `Each curtain takes ${hx} hours.`),
        err(units * hx * low, 'Took the contribution of the curtains as the cost.', 'That is what the promise earns.'),
      ],
    };
  },
  check: (q) => {
    const [cloth = NaN, curtain = NaN] = amounts(q);
    const [hy, hx] = [grab(q, /each and take (\d+) hours/), grab(q, /and takes (\d+) hours/)];
    const units = grab(q, /promised ([\d,]+) curtains/);
    return (units * hx * cloth) / hy - units * curtain;
  },
});

const ownFixed = figureTemplate({
  id: 'C36.best-plan-with-fixed-costs-of-each-product',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const hours = rng.shuffle([2, 3, 4, 5]).slice(0, 2) as [number, number];
    const per = [rng.step(20, 60, 2), rng.step(20, 60, 2)] as const;
    const total = 60 * rng.int(60, 160);
    const demand = hours.map((h) => rng.step(Math.ceil((total * 0.35) / h / 50) * 50, Math.floor((total * 0.95) / h / 50) * 50, 50)) as [number, number];
    const fixed = [1000 * rng.int(10, 90), 1000 * rng.int(10, 90)] as const;
    const each = [hours[0] * per[0], hours[1] * per[1]] as const;
    const alone = [0, 1].map((i) => at(demand, i) * at(each, i) - at(fixed, i));
    const lead = per[0] > per[1] ? 0 : 1;
    const other = 1 - lead;
    const left = total - at(demand, lead) * at(hours, lead);
    const second = left / at(hours, other);
    if (per[0] === per[1] || !whole(second) || second >= at(demand, other) || second <= 0) return null;
    const both = at(demand, lead) * at(each, lead) + second * at(each, other) - fixed[0] - fixed[1];
    const plans = [both, ...alone];
    const answer = Math.max(...plans);
    if (answer <= 0 || Math.min(...plans) <= 0 || new Set(plans).size < 3) return null;
    const names = ['Made both products.', 'Made A only.', 'Made B only.'];
    const rest = [0, 1, 2].filter((i) => at(plans, i) !== answer) as [number, number];
    const why = `Compare all three plans after their fixed costs. The best leaves ${rupees(answer)}.`;
    return {
      text: `${pickFirm(rng)} has ${count(total)} machine hours in the season. It can make A, B or both. Each product needs a mould and a team of its own, and this fixed cost is not paid if the product is not made. What is the most it can earn in the season after these fixed costs?`,
      tables: [table(['Particulars', 'A', 'B'], [
        ['Contribution per unit', rupees(each[0]), rupees(each[1])],
        ['Machine hours per unit', String(hours[0]), String(hours[1])],
        ['Most that can be sold (units)', count(demand[0]), count(demand[1])],
        ['Fixed cost of the product', rupees(fixed[0]), rupees(fixed[1])],
      ])],
      hints: ['There are three plans: both, A only, and B only.'],
      working: [
        { title: 'A only', text: `${count(demand[0])} × ${rupees(each[0])} − ${rupees(fixed[0])} = ${rupees(at(alone, 0))}` },
        { title: 'B only', text: `${count(demand[1])} × ${rupees(each[1])} − ${rupees(fixed[1])} = ${rupees(at(alone, 1))}` },
        { title: 'Both', text: `${NAMES[lead]} first, ${count(at(demand, lead))} units. The ${count(left)} hours left make ${count(second)} units of ${NAMES[other]}. ${rupees(at(demand, lead) * at(each, lead) + second * at(each, other))} − ${rupees(fixed[0] + fixed[1])} = ${rupees(both)}` },
      ],
      explanation: answer === both ? `Making both leaves ${rupees(both)}, more than either product alone.` : `The hours left after the first product do not cover the fixed cost of a second one, or cover it less well. One product alone leaves ${rupees(answer)}.`,
      answer,
      errors: [
        err(at(plans, rest[0]), names[rest[0]] as string, why, true),
        err(at(plans, rest[1]), names[rest[1]] as string, why),
        err(at(alone, 0) + at(alone, 1), 'Added the results of the two products at full demand.', 'The hours do not cover both demands.'),
        err(both + fixed[0] + fixed[1], 'Left out the fixed costs.', 'They are paid only for the products made, so they enter the choice.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string, c: number) => val(q, l, c);
    const hours = grab(q, /has ([\d,]+) machine/);
    const run = (use: readonly number[]) => {
      const lines = use.map((c) => ({ contribution: v('Contribution per unit', c), factor: v('Machine hours per unit', c), demand: v('Most that can be sold (units)', c) }));
      return bestMix(lines, hours).reduce((s, u, i) => s + u * (lines[i] as { contribution: number }).contribution, 0) - use.reduce((s, c) => s + v('Fixed cost of the product', c), 0);
    };
    return Math.max(run([1, 2]), run([1]), run([2]));
  },
});

// ---------------------------------------------------------------- c4: what one more hour is worth

const extraHours = figureTemplate({
  id: 'C36.gain-from-hours-at-a-premium',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const hours = rng.int(2, 6);
    const per = rng.int(25, 60);
    const premium = rng.int(8, per - 8);
    const more = hours * rng.step(50, 300, 10);
    const answer = more * (per - premium);
    return {
      text: `${pickFirm(rng)} could sell more than it makes, as machine hours are short. Its best use of an hour is a product that contributes ${rupees(per * hours)} a unit and takes ${hours} hours. It can hire ${count(more)} more machine hours, at a cost of ${rupees(premium)} an hour above the normal running cost. By how much would profit rise?`,
      conventions: ['The contribution was worked out with the normal running cost of the machines.'],
      hints: ['What does one hour earn, and what extra does it cost?'],
      working: [
        { title: 'Contribution per hour', text: `${rupees(per * hours)} ÷ ${hours} = ${rupees(per)}` },
        { title: 'Left after the extra cost', text: `${rupees(per)} − ${rupees(premium)} = ${rupees(per - premium)}` },
        { title: 'For all the hours', text: `${count(more)} × ${rupees(per - premium)} = ${rupees(answer)}` },
      ],
      explanation: `Each further hour brings ${rupees(per)}. It is worth hiring as long as the extra cost is below that.`,
      answer,
      errors: [
        err(more * per, 'Left out the extra cost of the hours.', `Each hour costs ${rupees(premium)} more than usual.`, true),
        err((more / hours) * (per * hours - premium), 'Took the extra cost once for each unit.', `A unit takes ${hours} hours, and each costs ${rupees(premium)} more.`),
        err(more * premium, 'Gave the extra cost.', 'Profit rises by what is left after that cost.'),
        err((more / hours) * (per - premium), 'Multiplied the gain per hour by units.', `There are ${count(more)} hours.`),
      ],
    };
  },
  check: (q) => {
    const [each = NaN, premium = NaN] = amounts(q);
    const more = grab(q, /hire ([\d,]+) more/);
    return (more / grab(q, /takes (\d+) hours/)) * each - more * premium;
  },
});

const mostForAnHour = figureTemplate({
  id: 'C36.most-to-pay-for-an-hour',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const hours = rng.int(2, 6);
    const wage = rng.step(40, 110, 5);
    const per = rng.int(15, 70);
    const material = rng.step(100, 400, 10);
    const other = rng.step(10, 60, 5);
    const fixed = rng.step(10, 50, 5);
    const price = material + hours * wage + other + hours * per;
    const answer = wage + per;
    if (wage === per) return null;
    return {
      text: `Skilled labour is short at ${pickFirm(rng)}, and customers are waiting for its product. The table shows one unit. What is the most that the firm could pay in all for one more skilled hour without losing on it?`,
      tables: [table(['Per unit', 'Amount'], [
        ['Selling price', rupees(price)],
        ['Material', rupees(material)],
        [`Skilled labour, ${hours} hours at ${rupees(wage)}`, rupees(hours * wage)],
        ['Other variable cost', rupees(other)],
        ['Share of fixed cost', rupees(fixed)],
      ])],
      hints: ['The normal wage has been deducted already in finding the contribution.'],
      working: [
        { title: 'Contribution per unit', text: `${rupees(price)} − ${rupees(material)} − ${rupees(hours * wage)} − ${rupees(other)} = ${rupees(hours * per)}` },
        { title: 'Contribution per hour', text: `${rupees(hours * per)} ÷ ${hours} = ${rupees(per)}` },
        { title: 'Most to pay', text: `Normal wage ${rupees(wage)} + ${rupees(per)} = ${rupees(answer)}` },
      ],
      explanation: `An hour that costs ${rupees(wage)} leaves ${rupees(per)}. So the wage could rise by ${rupees(per)}, to ${rupees(answer)}, before the hour stops paying.`,
      answer,
      errors: [
        err(per, 'Gave the contribution per hour as the whole wage.', `It is what is left after paying the normal ${rupees(wage)}.`, true),
        err(hours * per, 'Gave the contribution of a unit.', `A unit takes ${hours} hours.`),
        err(wage + hours * per, 'Added the contribution of a whole unit to the wage.', 'One hour earns only its share of that.'),
        err(wage, 'Kept to the normal wage.', 'The firm would still gain at a higher one, as customers are waiting.'),
        err(price / hours, 'Divided the selling price by the hours.', 'Material and other variable cost must be paid first.'),
      ],
    };
  },
  check: (q) => {
    const label = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] as string).find((l) => l.startsWith('Skilled')) as string;
    const hours = Number(/(\d+) hours/.exec(label)?.[1]);
    return (val(q, 'Selling price') - val(q, 'Material') - val(q, 'Other variable cost')) / hours;
  },
});

const extraInTwoSteps = figureTemplate({
  id: 'C36.extra-hours-that-reach-the-next-product',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const hours = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 3);
    const per = rng.shuffle([14, 16, 18, 20, 24, 28, 32, 36, 40]).slice(0, 3);
    const demand = hours.map(() => rng.step(400, 1500, 50));
    const order = [0, 1, 2].sort((x, y) => at(per, y) - at(per, x)) as [number, number, number];
    const [first, second, third] = order;
    const each = hours.map((h, i) => h * at(per, i));
    const open = rng.step(50, 300, 10);
    const total = at(demand, first) * at(hours, first) + (at(demand, second) - open) * at(hours, second);
    const a = open * at(hours, second);
    const b = at(hours, third) * rng.step(20, 200, 10);
    const more = a + b;
    if (b / at(hours, third) >= at(demand, third) || open >= at(demand, second) || more % 10 !== 0 || at(per, first) - at(per, second) < 3 || at(per, second) - at(per, third) < 3) return null;
    const answer = a * at(per, second) + b * at(per, third);
    return {
      text: `${pickFirm(rng)} has ${count(total)} machine hours a month and uses them in the best way. It can now get ${count(more)} more hours a month at the normal running cost. By how much would contribution rise?`,
      tables: [table(['Particulars', ...NAMES], [
        ['Contribution per unit', ...each.map(rupees)],
        ['Machine hours per unit', ...hours.map(String)],
        ['Demand for the month (units)', ...demand.map(count)],
      ])],
      hints: ['Where do the present hours run out?', 'The new hours go on from that point. Does one product use them all?'],
      working: [
        { title: 'Contribution per hour', text: per.map((x, i) => `${NAMES[i]} ${rupees(x)}`).join(', ') },
        { title: 'Present hours', text: `${NAMES[first]} takes ${count(at(demand, first) * at(hours, first))} hours. The other ${count(total - at(demand, first) * at(hours, first))} go to ${NAMES[second]}, of which ${count(open)} units are still unmade` },
        { title: 'New hours', text: `${count(a)} finish ${NAMES[second]}: ${rupees(a * at(per, second))}. The other ${count(b)} go to ${NAMES[third]}: ${rupees(b * at(per, third))}` },
        { title: 'Rise', text: rupees(answer) },
      ],
      explanation: `An hour is worth ${rupees(at(per, second))} until the demand for ${NAMES[second]} is met, and only ${rupees(at(per, third))} after that. The rise is ${rupees(answer)}.`,
      answer,
      errors: [
        err(more * at(per, second), `Used all the new hours for ${NAMES[second]}.`, `Its demand is met after ${count(a)} hours.`, true),
        err(more * at(per, first), `Used the new hours for ${NAMES[first]}.`, 'All its demand is met already.'),
        err(more * at(per, third), `Used all the new hours for ${NAMES[third]}.`, `${NAMES[second]} earns more in an hour and is not yet finished.`),
        err(Math.round((more * sum(per)) / 3), 'Took the average earning of an hour.', 'The hours go to certain products, one after the other.'),
        err(a * at(per, second), `Stopped when ${NAMES[second]} was finished.`, `The other ${count(b)} hours can still earn on ${NAMES[third]}.`),
      ],
    };
  },
  check: (q) => {
    const lines = [1, 2, 3].map((c) => ({ contribution: val(q, 'Contribution per unit', c), factor: val(q, 'Machine hours per unit', c), demand: val(q, 'Demand for the month (units)', c) }));
    const [now, more] = [grab(q, /has ([\d,]+) machine/), grab(q, /get ([\d,]+) more/)];
    const worth = (h: number) => bestMix(lines, h).reduce((s, u, i) => s + u * (lines[i] as { contribution: number }).contribution, 0);
    return worth(now + more) - worth(now);
  },
});

// ---------------------------------------------------------------- c5: buying in when hours are short

const savedPerHour = figureTemplate({
  id: 'C36.saving-per-hour-from-making',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const hours = rng.int(2, 6);
    const per = rng.int(8, 40);
    const [material, wages, fixed] = [hours * rng.int(20, 60), hours * rng.int(12, 40), hours * rng.int(5, 20)];
    const freight = rng.step(4, 24, 2) * hours;
    const buy = material + wages + hours * per - freight;
    const answer = per;
    if (buy + freight <= material + wages + fixed || freight === fixed) return null;
    return {
      text: `Machine hours are short at ${pickFirm(rng)}, so some parts must be bought and not made. The table is for one part, which takes ${hours} machine hours to make. The firm would also pay ${rupees(freight)} freight on each part bought. How much does the firm save for each machine hour it uses on this part?`,
      tables: [table(['Per part', 'Amount'], [
        ['Material', rupees(material)],
        ['Variable wages', rupees(wages)],
        ['Share of fixed cost', rupees(fixed)],
        ['Price outside, before freight', rupees(buy)],
      ])],
      hints: ['Compare the full cost of buying with the variable cost of making. Then divide by the hours.'],
      working: [
        { title: 'Cost of buying', text: `${rupees(buy)} + ${rupees(freight)} = ${rupees(buy + freight)}` },
        { title: 'Variable cost of making', text: `${rupees(material)} + ${rupees(wages)} = ${rupees(material + wages)}` },
        { title: 'Saved per hour', text: `(${rupees(buy + freight)} − ${rupees(material + wages)}) ÷ ${hours} = ${rupees(answer)}` },
      ],
      explanation: `Making one part saves ${rupees(hours * per)} and takes ${hours} hours. The parts with the highest saving per hour should be made, and the others bought.`,
      answer,
      errors: [
        err((buy + freight - material - wages - fixed) / hours, 'Counted the share of fixed cost as a cost of making.', 'It is paid whether the part is made or bought.', true),
        err(hours * per, 'Gave the saving on a part.', `The part takes ${hours} hours, and hours are what is short.`),
        err((buy - material - wages) / hours, 'Left out the freight.', 'It is paid only if the part is bought.'),
        err((buy + freight) / hours, 'Divided the cost of buying by the hours.', 'Making the part has a cost too.'),
      ],
    };
  },
  check: (q) => (val(q, 'Price outside, before freight') + (amounts(q)[0] ?? NaN) - val(q, 'Material') - val(q, 'Variable wages')) / grab(q, /takes (\d+) machine/),
});

const buyFirst = computedTextTemplate({
  id: 'C36.part-to-buy-in-first',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const names = ['Part A', 'Part B', 'Part C', 'Part D'];
    const hours = names.map(() => rng.int(1, 6));
    const per = names.map(() => rng.int(4, 40));
    const make = names.map(() => rng.step(60, 300, 10));
    const extra = hours.map((h, i) => h * at(per, i));
    const buy = make.map((m, i) => m + at(extra, i));
    const low = (xs: readonly number[]) => xs.indexOf(Math.min(...xs));
    const best = low(per);
    if (new Set(per).size < 4 || new Set(extra).size < 4 || new Set(buy).size < 4 || low(extra) === best) return null;
    const why = `${names[best]} costs only ${rupees(at(per, best))} more for each hour set free, less than any other.`;
    const told = names.map((_, i) => (i === low(extra) ? 'Chose the part with the lowest extra cost per part.' : i === low(buy) ? 'Chose the part with the lowest price outside.' : i === hours.indexOf(Math.max(...hours)) ? 'Chose the part that takes the most hours.' : 'Ranked the parts wrongly.'));
    return {
      text: `${pickFirm(rng)} needs all four parts for its products, but does not have the machine hours to make every one. An outside firm can supply any of them. Which part should be bought in first?`,
      tables: [table(['Per part', ...names.map((n) => n.slice(5))], [
        ['Variable cost of making', ...make.map(rupees)],
        ['Price outside', ...buy.map(rupees)],
        ['Machine hours to make', ...hours.map(String)],
      ])],
      hints: ['Buying costs more, but sets machine hours free. What does one hour set free cost?'],
      working: [
        { title: 'Extra cost of buying, per part', text: extra.map((x, i) => `${'ABCD'[i]} ${rupees(x)}`).join(', ') },
        { title: 'Per machine hour set free', text: per.map((x, i) => `${'ABCD'[i]} ${rupees(x)}`).join(', ') },
      ],
      explanation: why,
      correct: names[best] as string,
      errors: names.flatMap((n, i) => (i === best ? [] : [err(n, told[i] as string, why, i === low(extra) ? true : undefined)])),
    };
  },
  check: (q) => {
    const rate = [1, 2, 3, 4].map((c) => (val(q, 'Price outside', c) - val(q, 'Variable cost of making', c)) / val(q, 'Machine hours to make', c));
    return `Part ${'ABCD'[rate.indexOf(Math.min(...rate))]}`;
  },
});

const leastExtra = figureTemplate({
  id: 'C36.least-extra-cost-of-buying-in',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const hours = rng.shuffle([1, 2, 3, 4, 5]).slice(0, 3);
    const per = rng.shuffle([6, 8, 10, 12, 14, 16, 18, 20, 24]).slice(0, 3);
    const need = hours.map(() => rng.step(400, 1500, 50));
    const make = hours.map(() => rng.step(60, 260, 10));
    const extra = hours.map((h, i) => h * at(per, i));
    const [first, second, third] = [0, 1, 2].sort((x, y) => at(per, x) - at(per, y)) as [number, number, number];
    const whole1 = at(need, first) * at(hours, first);
    const units = rng.step(50, at(need, second) - 50, 50);
    const twoSteps = rng.next() < 0.6;
    const short = twoSteps ? whole1 + units * at(hours, second) : rng.step(100, 800, 100) * at(hours, first);
    if (!twoSteps && short >= whole1) return null;
    const total = need.reduce((s, u, i) => s + u * at(hours, i), 0) - short;
    const answer = twoSteps ? whole1 * at(per, first) + units * at(extra, second) : short * at(per, first);
    const byUnit = [0, 1, 2].sort((x, y) => at(extra, x) - at(extra, y));
    // Going by the extra cost of a part, until enough hours are free.
    let left = short;
    const wrongWay = byUnit.reduce((s, i) => {
      const u = Math.min(at(need, i), left / at(hours, i));
      left -= u * at(hours, i);
      return s + u * at(extra, i);
    }, 0);
    if (total <= 0 || !whole(wrongWay) || at(extra, first) === at(extra, second)) return null;
    return {
      text: `${pickFirm(rng)} needs three parts and has ${count(total)} machine hours, too few to make them all. It will buy the rest outside in the cheapest way. By how much will this raise its cost, compared with making every part?`,
      tables: [table(['Per part', ...NAMES], [
        ['Variable cost of making', ...make.map(rupees)],
        ['Price outside', ...make.map((m, i) => rupees(m + at(extra, i)))],
        ['Machine hours to make', ...hours.map(String)],
        ['Parts needed', ...need.map(count)],
      ])],
      hints: ['How many hours are missing?', 'Buy first the part that costs the least extra for each hour set free.'],
      working: [
        { title: 'Hours missing', text: `${count(total + short)} − ${count(total)} = ${count(short)}` },
        { title: 'Extra cost per hour set free', text: per.map((x, i) => `${NAMES[i]} ${rupees(x)}`).join(', ') },
        { title: 'Buy', text: twoSteps ? `All ${count(at(need, first))} of ${NAMES[first]}, which frees ${count(whole1)} hours, and ${count(units)} of ${NAMES[second]}, which frees ${count(units * at(hours, second))}` : `${count(short / at(hours, first))} of ${NAMES[first]}, which frees ${count(short)} hours` },
        { title: 'Extra cost', text: twoSteps ? `${count(at(need, first))} × ${rupees(at(extra, first))} + ${count(units)} × ${rupees(at(extra, second))} = ${rupees(answer)}` : `${count(short / at(hours, first))} × ${rupees(at(extra, first))} = ${rupees(answer)}` },
      ],
      explanation: `The missing ${count(short)} hours are set free where an hour costs the least. The extra cost is ${rupees(answer)}.`,
      answer,
      errors: [
        err(wrongWay, 'Bought the parts with the lowest extra cost per part first.', 'What counts is the extra cost for each hour set free.', true),
        err(short * at(per, second), `Freed all the hours by buying ${NAMES[second]}.`, `${NAMES[first]} costs less for each hour set free.`),
        err(short * at(per, first), `Took ${rupees(at(per, first))} for all the hours.`, `Buying every ${NAMES[first]} does not free enough hours.`),
        err(short * at(per, third), `Freed the hours by buying ${NAMES[third]}.`, 'That part costs the most for each hour set free, so it should be made.'),
        err(Math.round((short * sum(per)) / 3), 'Took the average extra cost of an hour.', 'The cheapest hours should be set free first.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string, c: number) => val(q, l, c);
    const parts = [1, 2, 3].map((c) => ({ h: v('Machine hours to make', c), u: v('Parts needed', c), x: v('Price outside', c) - v('Variable cost of making', c) }));
    let short = parts.reduce((s, p) => s + p.u * p.h, 0) - grab(q, /has ([\d,]+) machine/);
    return parts.sort((a, b) => a.x / a.h - b.x / b.h).reduce((s, p) => {
      const units = Math.min(p.u, short / p.h);
      short -= units * p.h;
      return s + units * p.x;
    }, 0);
  },
});

// ---------------------------------------------------------------- c6: two limits at once

interface Two { a: [number, number]; b: [number, number]; x: number; y: number }
/** Hours and kilograms of two products whose limits cross at (x, y). */
function crossing(rng: Rng): (Two & { H: number; K: number }) | null {
  const [a, b]: [[number, number], [number, number]] = [[rng.int(1, 5), rng.int(1, 5)], [rng.int(1, 5), rng.int(1, 5)]];
  const [x, y] = [rng.step(100, 600, 20), rng.step(100, 600, 20)];
  if (a[0] * b[1] <= a[1] * b[0]) return null;
  return { a, b, x, y, H: a[0] * x + a[1] * y, K: b[0] * x + b[1] * y };
}
const term = (k: number, name: string) => `${k === 1 ? '' : k}${name}`;
const RESOURCES = ['Machine hours per unit', 'Material per unit (kg)'] as const;

const planThatFits = computedTextTemplate({
  id: 'C36.plan-within-both-limits',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const t = crossing(rng);
    if (!t || t.a[0] === t.a[1] || t.b[0] === t.b[1]) return null;
    const { a, b, x, y, H, K } = t;
    const hours = (p: number, q: number) => a[0] * p + a[1] * q;
    const kg = (p: number, q: number) => b[0] * p + b[1] * q;
    const d = rng.step(20, 80, 20);
    const say = (p: number, q: number) => `${count(p)} of X and ${count(q)} of Y`;
    const good: [number, number] = [x - (rng.bool() ? 20 : 0), y - 20];
    // More of X breaks the machine limit first; more of Y breaks the material limit first.
    const overH: [number, number] = [x + d, y - 20 * Math.floor((d * a[0]) / a[1] / 20) + 20];
    const overK: [number, number] = [x - 20 * Math.floor((d * b[1]) / b[0] / 20) + 20, y + d];
    const both: [number, number] = [x + 20, y + 20];
    const fits = ([p, q]: [number, number]) => hours(p, q) <= H && kg(p, q) <= K;
    const bad = [overH, overK, both];
    if (bad.some(([p, q]) => p <= 0 || q <= 0 || fits([p, q])) || !fits(good) || kg(...overH) > K || hours(...overK) > H) return null;
    if (new Set([good, ...bad].map(([p, q]) => say(p, q))).size < 4) return null;
    const line = (p: number, q: number) => `${count(hours(p, q))} hours and ${count(kg(p, q))} kg`;
    return {
      text: `${pickFirm(rng)} makes X and Y. For the week it has ${count(H)} machine hours and ${count(K)} kg of material. Which of these plans can it carry out?`,
      tables: [table(['Particulars', 'X', 'Y'], [[RESOURCES[0], String(a[0]), String(a[1])], [RESOURCES[1], String(b[0]), String(b[1])]])],
      hints: ['Test each plan against both limits.'],
      working: [good, ...bad].map(([p, q]) => ({ title: say(p, q), text: line(p, q) })),
      explanation: `${say(...good)} takes ${line(...good)}, within both limits. Each of the other plans breaks at least one of them.`,
      correct: say(...good),
      errors: [
        err(say(...overH), 'Tested the material only.', `This plan takes ${count(hours(...overH))} machine hours, and there are ${count(H)}.`, true),
        err(say(...overK), 'Tested the machine hours only.', `This plan takes ${count(kg(...overK))} kg of material, and there are ${count(K)} kg.`),
        err(say(...both), 'Went a little beyond the limits.', `This plan takes ${line(...both)}, more than there is.`),
      ],
    };
  },
  check: (q) => {
    const [H, K] = [grab(q, /has ([\d,]+) machine/), grab(q, /and ([\d,]+) kg/)];
    const use = (r: string, x: number, y: number) => val(q, r, 1) * x + val(q, r, 2) * y;
    const right = q.options.map((o) => o.text).filter((t) => {
      const [x = NaN, y = NaN] = [...t.matchAll(/[\d,]+(?= of)/g)].map((m) => Number(m[0].replace(/,/g, '')));
      return use(RESOURCES[0], x, y) <= H && use(RESOURCES[1], x, y) <= K;
    });
    return right.length === 1 ? (right[0] as string) : 'more or fewer than one plan fits';
  },
});

const cornerUnits = figureTemplate({
  id: 'C36.units-where-both-limits-meet',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const t = crossing(rng);
    if (!t) return null;
    const { a, b, x, y, H, K } = t;
    const [xH, xK] = [H / a[0], K / b[0]];
    if (x === y || !whole(xH, xK) || a[1] === b[1]) return null;
    const det = a[0] * b[1] - a[1] * b[0];
    return {
      text: `${pickFirm(rng)} makes X and Y. The plan that earns the most uses up all ${count(H)} machine hours and all ${count(K)} kg of material. How many units of X are in this plan?`,
      tables: [table(['Particulars', 'X', 'Y'], [[RESOURCES[0], String(a[0]), String(a[1])], [RESOURCES[1], String(b[0]), String(b[1])]])],
      hints: ['Write one equation for the hours and one for the material.', 'Multiply them so that Y drops out.'],
      working: [
        { title: 'Two equations', text: `${term(a[0], 'X')} + ${term(a[1], 'Y')} = ${count(H)} and ${term(b[0], 'X')} + ${term(b[1], 'Y')} = ${count(K)}` },
        { title: 'Remove Y', text: `First × ${b[1]} less second × ${a[1]}: ${term(det, 'X')} = ${count(H * b[1])} − ${count(K * a[1])} = ${count(H * b[1] - K * a[1])}` },
        { title: 'Solve', text: `X = ${count(x)}, and Y = ${count(y)}` },
      ],
      explanation: `At ${count(x)} of X and ${count(y)} of Y both limits are met exactly. On a graph, this is the point where the two lines cross.`,
      answer: x,
      errors: [
        err(Math.min(xH, xK), 'Found how many of X could be made if no Y were made.', 'The plan has both products in it.', true),
        err(y, 'Gave the units of Y.', 'The question asks for X.'),
        err(Math.max(xH, xK), 'Divided one of the limits by what a unit of X takes.', 'Y uses a part of that resource.'),
        err(x + y, 'Gave the units of both products together.', 'The question asks for X only.'),
        err(Math.min(xH, xK) / 2, 'Shared the resources equally between the products.', 'The two equations fix the units.'),
      ],
    };
  },
  check: (q) => {
    const [H, K] = [grab(q, /all ([\d,]+) machine/), grab(q, /all ([\d,]+) kg/)];
    const [a1, a2, b1, b2] = [val(q, RESOURCES[0], 1), val(q, RESOURCES[0], 2), val(q, RESOURCES[1], 1), val(q, RESOURCES[1], 2)];
    return (H * b2 - K * a2) / (a1 * b2 - a2 * b1);
  },
});

/** The most two products can contribute within two limits, tried at every corner. */
function bestCorner(c: readonly number[], a: readonly number[], b: readonly number[], H: number, K: number): number {
  const det = at(a, 0) * at(b, 1) - at(a, 1) * at(b, 0);
  const points: [number, number][] = [
    [Math.min(H / at(a, 0), K / at(b, 0)), 0],
    [0, Math.min(H / at(a, 1), K / at(b, 1))],
    [(H * at(b, 1) - K * at(a, 1)) / det, (K * at(a, 0) - H * at(b, 0)) / det],
  ];
  return Math.max(...points.filter(([x, y]) => x >= 0 && y >= 0).map(([x, y]) => x * at(c, 0) + y * at(c, 1)));
}
const twoLimits = figureTemplate({
  id: 'C36.most-contribution-under-two-limits',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = crossing(rng);
    if (!t) return null;
    const { a, b, x, y, H, K } = t;
    const [c, d] = [rng.step(20, 120, 5), rng.step(20, 120, 5)];
    const [onlyX, onlyY] = [Math.min(H / a[0], K / b[0]), Math.min(H / a[1], K / b[1])];
    const plans = [x * c + y * d, onlyX * c, onlyY * d];
    if (!whole(onlyX, onlyY) || new Set(plans).size < 3) return null;
    const answer = Math.max(...plans);
    const i = plans.indexOf(answer);
    if (i > 0 && rng.next() < 0.5) return null;
    const names = ['Made both products up to the point where the two limits meet.', 'Made X only.', 'Made Y only.'];
    const rest = [0, 1, 2].filter((k) => k !== i).sort((p, q) => at(plans, q) - at(plans, p)) as [number, number];
    const why = `The three corner plans give ${plans.map(rupees).join(', ')}. Take the highest.`;
    const over = Math.max(H / a[0], K / b[0]) * c;
    return {
      text: `${pickFirm(rng)} makes X and Y, and can sell all it makes of both. For the week it has ${count(H)} machine hours and ${count(K)} kg of material. What is the highest contribution it can earn?`,
      tables: [table(['Particulars', 'X', 'Y'], [[RESOURCES[0], String(a[0]), String(a[1])], [RESOURCES[1], String(b[0]), String(b[1])], ['Contribution per unit', rupees(c), rupees(d)]])],
      hints: ['The best plan lies at a corner: X only, Y only, or the point where both limits are used up.'],
      working: [
        { title: 'X only', text: `${count(onlyX)} units, as the lower limit decides: ${rupees(at(plans, 1))}` },
        { title: 'Y only', text: `${count(onlyY)} units: ${rupees(at(plans, 2))}` },
        { title: 'Both limits used up', text: `${count(x)} of X and ${count(y)} of Y: ${count(x)} × ${rupees(c)} + ${count(y)} × ${rupees(d)} = ${rupees(at(plans, 0))}` },
      ],
      explanation: `${i === 0 ? 'Making both products uses the two resources together and earns the most.' : `One product earns so much for what it takes that making both would lower the total.`} The highest contribution is ${rupees(answer)}.`,
      answer,
      errors: [
        err(at(plans, rest[0]), names[rest[0]] as string, why, true),
        err(at(plans, rest[1]), names[rest[1]] as string, why),
        err(over, 'Looked at one limit only.', 'Both limits must hold for every plan.'),
        err(at(plans, 1) + at(plans, 2), 'Added the results of making X only and Y only.', 'The same hours and material cannot be used twice.'),
      ],
    };
  },
  check: (q) => {
    const row = (l: string) => [val(q, l, 1), val(q, l, 2)];
    return bestCorner(row('Contribution per unit'), row(RESOURCES[0]), row(RESOURCES[1]), grab(q, /has ([\d,]+) machine/), grab(q, /and ([\d,]+) kg/));
  },
});

// ---------------------------------------------------------------- c7: a new product for scarce hours

const PROFIT = either('Profit rises', 'Profit falls');
const newProduct = computedTextTemplate({
  id: 'C36.new-product-in-scarce-hours',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const [h, hNow] = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 2) as [number, number];
    const now = rng.int(12, 40);
    const per = now + rng.pick([-1, 1]) * rng.int(2, 9);
    const cost = rng.step(60, 260, 10);
    const units = rng.step(100, 800, 50);
    const fixed = rng.next() < 0.5 ? 0 : 1000 * rng.int(1, 6);
    const net = units * h * (per - now) - fixed;
    if (Math.abs(net) < 500) return null;
    const options = signedErrors(rng, net, [
      err(units * h * per - fixed, 'Left out what the hours earn now.', 'All the hours are in use, so other work gives way.', true),
      err(units * (h * per - hNow * now) - fixed, 'Compared the contribution of a unit of each product.', 'The two take different hours. Compare them by the hour.'),
      ...(fixed > 0 ? [err(units * h * (per - now), 'Left out the new fixed cost.', `Making the new product adds ${rupees(fixed)} a month.`)] : []),
      err(units * (per - now) - fixed, 'Multiplied the gap per hour by units.', `Each unit takes ${h} hours.`),
      err(units * hNow * (per - now) - fixed, `Counted ${hNow} hours for each new unit.`, `The new product takes ${h} hours.`),
    ], PROFIT, { mistake: 'Worked out the difference but turned its direction round.', why: 'Set what the new product earns against what the hours earn now.' });
    if (options === null) return null;
    return {
      text: `All machine hours of ${pickFirm(rng)} are used for trays. A tray contributes ${rupees(now * hNow)} and takes ${hNow} hours. The firm thinks of making ${count(units)} lunch boxes a month in place of some trays. A lunch box would sell at ${rupees(cost + per * h)}, with a variable cost of ${rupees(cost)}, and take ${h} hours. ${fixed > 0 ? `It would add ${rupees(fixed)} a month to fixed cost.` : 'Fixed cost would not change.'} What is the effect on profit in a month?`,
      hints: ['What do the hours for the lunch boxes earn now?'],
      working: [
        { title: 'Contribution of the lunch boxes', text: `${count(units)} × (${rupees(cost + per * h)} − ${rupees(cost)}) = ${rupees(units * per * h)}` },
        { title: 'Contribution of trays given up', text: `${count(units * h)} hours × ${rupees(now * hNow)} ÷ ${hNow} = ${rupees(units * h * now)}` },
        { title: 'Effect', text: `${rupees(units * per * h)} − ${rupees(units * h * now)}${fixed > 0 ? ` − ${rupees(fixed)}` : ''} = ${rupees(Math.abs(net))}, a ${net > 0 ? 'gain' : 'loss'}` },
      ],
      explanation: `${PROFIT(net)}. An hour earns ${rupees(now)} on trays and ${rupees(per)} on lunch boxes${fixed > 0 ? ', before the new fixed cost' : ''}.`,
      correct: PROFIT(net),
      errors: options,
    };
  },
  check: (q) => {
    const [tray = NaN, price = NaN, cost = NaN, fixed = 0] = amounts(q);
    const [units, h] = [grab(q, /making ([\d,]+) lunch/), grab(q, /and take (\d+) hours/)];
    return PROFIT(units * (price - cost) - (units * h * tray) / grab(q, /and takes (\d+) hours/) - fixed);
  },
});

export const figureTemplates: Template[] = [
  ...[mostUnits, whichLimit, rankTurns, promise, ownFixed, extraHours, mostForAnHour, extraInTwoSteps, savedPerHour, buyFirst, leastExtra, planThatFits, cornerUnits, twoLimits, newProduct].map((t) => twoMarks(t)),
];
