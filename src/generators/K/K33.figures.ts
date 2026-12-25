/**
 * K33 figure templates: the average cost of a trade and a uniform price, costs put on one footing (rent of an own
 * building, the owner's work, interest, depreciation), and gaps between firms split into use, idle plant and price.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { formatRupees } from '@/engine/math/money';
import { depreciationOf, idlePlantPart, onOneFooting, uniformPrice } from '@/engine/strategic/commonFooting';
import type { Template } from '../api';
import { PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { anyKey, signOf, twoMarks } from './K27.shared';

const FIRMS = ['Firm P', 'Firm Q', 'Firm R'] as const;
const TRADE = ['brick makers', 'printing works', 'rice mills', 'makers of matches', 'weaving sheds', 'makers of glass bottles', 'foundries', 'bakeries'] as const;
const numbers = (cells: readonly string[]) => cells.map((c) => Number(c.replace(/[^\d.]/g, '')));
const money = (x: number) => formatRupees(x);

// ---------------------------------------------------------------- a uniform price (c4)

/** Shares of a small, a middle and a large firm, with costs above a base that lead to a whole average. */
const GROUPS = [[1, 3, 6], [1, 4, 5], [2, 3, 5], [1, 2, 5], [1, 2, 7]].flatMap((shares) =>
  Array.from({ length: 13 }, (_, i) => i + 12).flatMap((a) =>
    Array.from({ length: 7 }, (_, i) => i + 5).flatMap((b) =>
      [0, 1, 2, 3].map((c) => ({ shares, above: [a, b, c] })))),
).filter(({ shares, above }) => sum(shares.map((s, i) => s * above[i]!)) % sum(shares) === 0);

const average = figureTemplate({
  id: 'K33.average-cost-of-the-trade',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const { shares, above } = rng.pick(GROUPS);
    const scale = rng.step(4000, 8000, 1000);
    const base = rng.step(40, 160, 1);
    const order = rng.shuffle([0, 1, 2]);
    const units = order.map((i) => shares[i]! * scale);
    // Mostly the large firm is the cheaper one, but not always.
    const dearest = rng.int(1, 5) <= 2;
    const cost = order.map((i) => (dearest ? base + 26 - above[i]! : base + above[i]!));
    const total = sum(units);
    const firms = units.map((u, i) => ({ units: u, cost: cost[i]!, capital: 0 }));
    const answer = uniformPrice(firms, 0).cost;
    const plain = sum(cost) / 3;
    return {
      text: `Three ${rng.pick(TRADE)} use uniform costing. Their costs, all worked out by the same rules, are below. A public body wants the **average cost of a unit** in this group as the base of a uniform price. What is it?`,
      tables: [table(['Firm', 'Units a year', 'Cost a unit (₹)'], FIRMS.map((f, i) => [f, count(units[i]!), String(cost[i])]))],
      hints: ['Does a small firm count as much as a large one?'],
      working: [
        { title: 'Total cost', text: units.map((u, i) => `${count(u)} × ${rupees(cost[i]!)}`).join(' + ') + ` = ${rupees(sum(units.map((u, i) => u * cost[i]!)))}` },
        { title: 'Average', text: `${rupees(sum(units.map((u, i) => u * cost[i]!)))} ÷ ${count(total)} = ${rupees(answer)}` },
      ],
      explanation: `Each firm counts with its units, so the average is ${rupees(answer)}. The largest firm weighs most in it.`,
      answer,
      errors: anyKey(rng, [
        err(plain, 'Took the plain average of the three costs.', 'The firms do not make the same number of units.'),
        err(Math.min(...cost), 'Took the lowest cost.', 'This would leave the other firms without cover. The question asks for the average.'),
        err(Math.max(...cost), 'Took the highest cost.', 'This would give the other firms a gain for nothing. The question asks for the average.'),
        err((Math.min(...cost) + Math.max(...cost)) / 2, 'Took the middle between lowest and highest cost.', 'All units count, and not only the two ends.'),
      ]),
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => numbers(r.slice(1)));
    return sum(rows.map((r) => r[0]! * r[1]!)) / sum(rows.map((r) => r[0]!));
  },
});

const priceWithReturn = figureTemplate({
  id: 'K33.uniform-price-with-a-return',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    // Costs and capital lie around a whole average, in the ratio of the units.
    const [p, q] = rng.pick([[1, 2], [1, 3], [1, 4], [2, 3], [2, 1], [3, 1], [3, 2]] as const);
    const scale = rng.step(5000, 12_000, 1000);
    const [ua, ub] = [p * scale, q * scale];
    const [d, e] = [signOf(rng) * rng.int(2, 6), signOf(rng) * rng.int(1, 4)];
    const [mid, capitalUnit] = [rng.step(80, 160, 1), rng.pick([40, 60, 80, 100])];
    const [a, b] = [mid + q * d, mid - p * d];
    const [ka, kb] = [ua * (capitalUnit + q * e), ub * (capitalUnit - p * e)];
    const pct = rng.pick([10, 15, 20]);
    const firms = [{ units: ua, cost: a, capital: ka }, { units: ub, cost: b, capital: kb }];
    const u = uniformPrice(firms, pct);
    return {
      text: `A public body fixes one price for a product of two ${rng.pick(TRADE)}. It shall cover the average cost of a unit and give ${pct}% on the capital employed. Both firms cost by the same rules. What is the **uniform price** of a unit?`,
      tables: [table(['Item', 'Firm P', 'Firm Q'], [['Units a year', count(ua), count(ub)], ['Cost a unit (₹)', String(a), String(b)], ['Capital employed (₹)', count(ka), count(kb)]])],
      conventions: ['Weight cost and capital by the units of both firms.'],
      hints: ['Find the average cost of a unit.', 'How much capital stands behind one unit?'],
      working: [
        { title: 'Average cost', text: `(${count(ua)} × ${rupees(a)} + ${count(ub)} × ${rupees(b)}) ÷ ${count(ua + ub)} = ${money(u.cost)}` },
        { title: 'Capital a unit', text: `${rupees(ka + kb)} ÷ ${count(ua + ub)} = ${money(u.capital)}` },
        { title: 'Price', text: `${money(u.cost)} + ${pct}% of ${money(u.capital)} = ${money(u.price)}` },
      ],
      explanation: `The return is worked on the capital and not on the cost: ${money(u.price - u.cost)} a unit. With the average cost of ${money(u.cost)} the price is ${money(u.price)}.`,
      answer: u.price,
      errors: anyKey(rng, [
        err(u.cost * (1 + pct / 100), `Added ${pct}% to the cost.`, 'The return is promised on the capital employed.'),
        err((a + b) / 2 + ((u.capital * pct) / 100), 'Took the plain average of the two costs.', 'The firms make different numbers of units.'),
        err(Math.max(a, b) + (u.capital * pct) / 100, 'Started from the higher cost.', 'The price is to cover the average cost.'),
        err(u.cost, 'Left out the return.', 'The price must also give a return on the capital.'),
      ]),
    };
  },
  check: (q) => {
    const r = (q.prompt.tables?.[0]?.rows ?? []).map((x) => numbers(x.slice(1)));
    const units = sum(r[0]!);
    return (r[0]![0]! * r[1]![0]! + r[0]![1]! * r[1]![1]! + (sum(r[2]!) * (percents(q)[0] ?? NaN)) / 100) / units;
  },
});

// ---------------------------------------------------------------- one footing (c3)

const ownBuilding = figureTemplate({
  id: 'K33.cost-with-the-rent-of-an-own-building',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const units = rng.step(4000, 20_000, 1000);
    const [cost, rent] = [rng.step(40, 150, 5), rng.pick([3, 4, 5, 6, 8, 10])];
    const other = rent + rng.pick([-1, 1, 2, 2, 3]);
    return {
      text: `In a group with uniform costing, Firm P works in its own building and Firm Q in a rented one. Firm P reports a total cost of ${rupees(units * cost)} for ${count(units)} units, without any charge for the building. A building like it would be let for ${rupees(units * rent)} a year. Firm Q pays a rent of ${rupees(units * other)}. What cost **a unit** should Firm P show in the comparison?`,
      hints: ['Whose building is to be charged to Firm P, and at which value?'],
      working: [
        { title: 'Add the rent that its own building could earn', text: `${rupees(units * cost)} + ${rupees(units * rent)} = ${rupees(units * (cost + rent))}` },
        { title: 'Per unit', text: `${rupees(units * (cost + rent))} ÷ ${count(units)} = ${rupees(cost + rent)}` },
      ],
      explanation: `With a **notional rent**, Firm P shows ${rupees(cost + rent)} a unit. Without it, Firm P would look cheaper by ${rupees(rent)} only because it owns its building.`,
      answer: cost + rent,
      errors: anyKey(rng, [
        err(cost, 'Left the rent out.', 'Then a firm that owns its building looks cheaper than one that pays rent, for the same work.'),
        err(cost + other, 'Charged the rent that Firm Q pays.', 'Firm P is charged with what its own building is worth.'),
        err(cost - rent, 'Took the rent off.', 'The cost of the building is missing in the report, so it must be added.'),
        err(cost + rent + other, 'Charged both rents.', 'Firm P uses only one building.'),
      ]),
    };
  },
  check: (q) => {
    const [total = NaN, rent = NaN] = amounts(q);
    return (total + rent) / grab(q, /for ([\d,]+) units, without/);
  },
});

const depreciation = figureTemplate({
  id: 'K33.depreciation-by-the-common-method',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const units = rng.step(5000, 20_000, 1000);
    const pct = rng.pick([10, 20]);
    const year = rng.pick([2, 3]);
    const cost = units * rng.step(100, 300, 50);
    const d = depreciationOf(cost, pct, year);
    const unit = rng.step(80, 200, 5);
    // The group may have chosen either method, and the firm still uses the other one.
    const line = rng.bool();
    const [old, common] = line ? [d.falling, d.straight] : [d.straight, d.falling];
    const [names, group] = [{ straight: 'the straight line', falling: 'the falling balance' }, line ? 'straight' : 'falling'] as const;
    const step = Math.round(((common - old) * 100) / units) / 100;
    const answer = unit + step;
    const straight = { title: 'Straight line', text: `${pct}% of ${rupees(cost)} = ${rupees(d.straight)}` };
    const falling = { title: 'Falling balance', text: `${pct}% of ${rupees((d.falling * 100) / pct)} = ${rupees(d.falling)}` };
    return {
      text: `A group of ${rng.pick(TRADE)} has agreed on depreciation by ${line ? 'the straight line' : 'the falling balance (written down value) method'} at ${pct}% a year. One firm still uses ${line ? 'the falling balance (written down value) method' : 'the straight line'} at ${pct}%. Its machines cost ${rupees(cost)} and are in their ${year === 2 ? 'second' : 'third'} year. It made ${count(units)} units and reports a cost of ${rupees(unit)} a unit. What is its cost a unit **by the rules of the group**?`,
      conventions: ['The machines have no scrap value.'],
      hints: ['What did the firm charge in this year?', `What would ${names[group]} have charged?`],
      working: [
        { title: 'Balance at the start of this year', text: `${rupees(cost)} × ${year === 3 ? `${100 - pct}% × ` : ''}${100 - pct}% = ${rupees((d.falling * 100) / pct)}` },
        ...(line ? [falling, straight] : [straight, falling]).map((x, i) => ({ ...x, title: `${x.title}, ${i ? 'by the rules of the group' : 'charged by the firm'}` })),
        { title: 'Cost a unit', text: `${rupees(unit)} − ${rupees(old)} ÷ ${count(units)} + ${rupees(common)} ÷ ${count(units)} = ${money(answer)}` },
      ],
      explanation: `From the second year on, the falling balance charges less than the straight line at the same rate. So the firm looked ${money(Math.abs(step))} a unit ${line ? 'cheaper' : 'dearer'} than it is by the rules of the group.`,
      answer,
      errors: anyKey(rng, [
        err(unit - step, 'Changed the cost the wrong way.', line ? 'The straight line charges more in this year, so the cost rises.' : 'The falling balance charges less in this year, so the cost falls.'),
        err(unit + common / units, 'Added the charge of the common method on top.', 'The charge of the firm must be taken out first.'),
        err(unit, 'Saw no difference, as the rate is the same.', 'The straight line takes the rate on the cost, and the falling balance on what is left of it.'),
        err(unit - old / units, 'Took the old charge out and put nothing in.', 'The charge by the common method takes its place.'),
      ]),
    };
  },
  check: (q) => {
    const [cost = NaN, unit = NaN] = amounts(q);
    const p = (percents(q)[0] ?? NaN) / 100;
    const years = q.prompt.text.includes('third year') ? 2 : 1;
    const way = q.prompt.text.includes('One firm still uses the straight line') ? -1 : 1;
    return unit + (way * (cost * p - cost * (1 - p) ** years * p)) / grab(q, /made ([\d,]+) units/);
  },
});

const allChanges = figureTemplate({
  id: 'K33.cost-by-the-rules-of-the-group',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const units = rng.step(5000, 20_000, 1000);
    const [cost, rent, salary, interest, dep, common] = [rng.step(80, 200, 5), rng.int(3, 8), rng.int(2, 6), rng.int(2, 7), rng.int(4, 12), rng.int(4, 12)];
    if (dep === common || rent + salary === interest) return null;
    const t = onOneFooting({ units, reported: units * cost, missing: units * (rent + salary), kept: units * interest, depreciation: { booked: units * dep, common: units * common } });
    const u = (x: number) => rupees(units * x);
    return {
      text: `By the rules of a group, each firm charges a rent for its own building and a salary for an owner who works in it, leaves interest out of its costs, and charges depreciation by the straight line. A firm that has joined reports total costs of ${u(cost)} for ${count(units)} units. They hold interest of ${u(interest)} and depreciation of ${u(dep)}. By the straight line it would be ${u(common)}. The books show no rent for its own building, which would be worth ${u(rent)} a year, and no salary for the owner, whose work is worth ${u(salary)}. What is its cost **a unit** on the footing of the group?`,
      hints: ['Go through the rules one by one: is something missing, or is something in the books that does not belong there?'],
      working: [
        { title: 'Reported', text: u(cost) },
        { title: 'Add rent and owner’s salary', text: `+ ${u(rent)} + ${u(salary)}` },
        { title: 'Take out interest', text: `− ${u(interest)}` },
        { title: 'Change the depreciation', text: `− ${u(dep)} + ${u(common)}` },
        { title: 'Cost a unit', text: `${rupees(t.total)} ÷ ${count(units)} = ${rupees(t.unit)}` },
      ],
      explanation: `The cost is ${rupees(t.unit)} a unit, and not ${rupees(cost)}. ${t.unit > cost ? 'The books made the firm look cheaper than it is by the rules of the group.' : t.unit < cost ? 'The books made the firm look dearer than it is by the rules of the group.' : 'Here the changes happen to cancel each other.'}`,
      answer: t.unit,
      errors: anyKey(rng, [
        err(cost + rent + salary + common - dep, 'Left the interest in.', 'The group keeps interest out, as it depends on how a firm is financed.'),
        err(cost + rent - interest + common - dep, 'Left out the salary of the owner.', 'Other firms pay a manager for this work.'),
        err(cost + rent + salary - interest + common, 'Added the new depreciation on top of the old.', 'Take the charge in the books out first.'),
        err(cost - interest + common - dep, 'Added no costs that are missing in the books.', 'Rent and salary were not paid, but the firm uses the building and the work.'),
      ]),
    };
  },
  check: (q) => {
    const [total = NaN, interest = NaN, dep = NaN, common = NaN, rent = NaN, salary = NaN] = amounts(q);
    return (total - interest - dep + common + rent + salary) / grab(q, /for ([\d,]+) units\. They/);
  },
});

// ---------------------------------------------------------------- ratios on one footing (c5)

const returns = figureTemplate({
  id: 'K33.return-without-the-building',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const capital = rng.step(40, 120, 5) * 1_00_000;
    const building = rng.step(10, 40, 5) * 1_00_000;
    const rent = (building * rng.pick([5, 6, 8, 10])) / 100;
    const answer = rng.step(8, 24, 1);
    const profit = ((capital - building) * answer) / 100 + rent;
    const shown = (profit * 100) / capital;
    if (building > 0.5 * capital || Math.abs(shown - answer) < 0.8) return null;
    const r2 = (x: number) => Math.round(x * 100) / 100;
    return {
      text: `Most firms of a trade rent their buildings. For a comparison, Firm P is shown **as if it rented its building too**. It earned ${rupees(profit)} before interest on a capital of ${rupees(capital)}. This capital holds its own building at ${rupees(building)}. Such a building is let for ${rupees(rent)} a year. No depreciation on it was charged. What return on capital does Firm P show in the comparison?`,
      conventions: ['Return on capital = profit before interest ÷ capital employed. Two decimal places.'],
      hints: ['Two figures change: the profit and the capital.'],
      working: [
        { title: 'Profit after a rent', text: `${rupees(profit)} − ${rupees(rent)} = ${rupees(profit - rent)}` },
        { title: 'Capital without the building', text: `${rupees(capital)} − ${rupees(building)} = ${rupees(capital - building)}` },
        { title: 'Return', text: `${rupees(profit - rent)} ÷ ${rupees(capital - building)} = ${answer}%` },
      ],
      explanation: `As reported, the return was ${r2(shown)}%. As a tenant, Firm P would show ${answer}%, and this can be set beside the other firms.`,
      answer,
      errors: anyKey(rng, [
        err(r2(shown), 'Used the figures as reported.', 'Then one firm has a building in its capital, and the others a rent in their costs.'),
        err(r2(((profit - rent) * 100) / capital), 'Charged the rent and left the building in the capital.', 'A tenant has no building in its capital.'),
        err(r2((profit * 100) / (capital - building)), 'Took the building out and charged no rent.', 'A tenant has to pay for the building.'),
        err(r2(((profit + rent) * 100) / (capital - building)), 'Added the rent to the profit.', 'Rent is a cost for a tenant.'),
      ]),
    };
  },
  check: (q) => {
    const [profit = NaN, capital = NaN, building = NaN, rent = NaN] = amounts(q);
    return ((profit - rent) / (capital - building)) * 100;
  },
});

// ---------------------------------------------------------------- why firms differ (c6)

const bestUse = figureTemplate({
  id: 'K33.saving-at-the-use-of-the-best-firm',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const units = rng.step(6000, 24_000, 2000);
    const [kg, best] = [rng.pick([2.5, 2.8, 3, 3.2, 3.5]), rng.pick([2, 2.2, 2.3, 2.4])];
    const [price, other] = [rng.step(40, 90, 5), rng.step(40, 90, 5)];
    const answer = Math.round(units * (kg - best) * price);
    if (price === other || kg - best < 0.1) return null;
    return {
      text: `A comparison of ${rng.pick(TRADE)} shows that Firm P uses ${kg} kg of material for a unit and pays ${rupees(price)} a kg. The best firm uses ${best} kg and pays ${rupees(other)} a kg. Firm P makes ${count(units)} units a year. How much would Firm P save in a year if it **used** as little material as the best firm?`,
      hints: ['Which of the two gaps does the question ask about?'],
      working: [
        { title: 'Less material a unit', text: `${kg} − ${best} = ${Math.round((kg - best) * 100) / 100} kg` },
        { title: 'At its own price', text: `${count(units)} × ${Math.round((kg - best) * 100) / 100} kg × ${rupees(price)} = ${rupees(answer)}` },
      ],
      explanation: `The saving is ${rupees(answer)} at the price that Firm P pays. The gap in price is another matter, for the buyer, and may come from the place or the size of the orders.`,
      answer,
      errors: anyKey(rng, [
        err(Math.round(units * (kg - best) * other), 'Valued the saving at the price of the best firm.', 'Firm P goes on paying its own price.'),
        err(Math.round(units * kg * Math.abs(price - other)), 'Worked out the gap in price.', 'The question is about the use of material.'),
        err(Math.round(units * Math.abs(kg * price - best * other)), 'Took the whole gap in material cost.', 'It holds the gap in price as well.'),
        err(Math.round(units * best * price), 'Gave the cost that would be left.', 'The saving is the material no longer used.'),
      ]),
    };
  },
  check: (q) => {
    const m = /uses ([\d.]+) kg of material/.exec(q.prompt.text);
    const b = /best firm uses ([\d.]+) kg/.exec(q.prompt.text);
    return Math.round(grab(q, /makes ([\d,]+) units/) * (Number(m?.[1]) - Number(b?.[1])) * (amounts(q)[0] ?? NaN));
  },
});

const idlePlant = figureTemplate({
  id: 'K33.part-of-the-gap-from-idle-plant',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [mine, other] = rng.pick([[60, 90], [60, 80], [50, 75], [75, 90], [70, 84], [64, 80], [72, 90], [50, 80]] as const);
    const fixed = rng.step(24, 60, 6);
    const answer = Math.round(idlePlantPart(fixed, mine, other) * 100) / 100;
    const more = Math.max(1, Math.floor(answer) + rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]));
    const gap = Math.ceil(answer) + rng.int(1, 9);
    const [fixedOther, v2] = [fixed - more, rng.step(60, 110, 1)];
    const v1 = v2 + gap - more;
    if (Math.abs(more - answer) < 0.5) return null;
    return {
      text: `Two ${rng.pick(TRADE)} compare their costs by the same rules. Firm P works at ${mine}% of its plant and Firm Q at ${other}%. Their costs a unit are below. How much of the gap of ${money(gap)} a unit comes from the fact that Firm P **uses less of its plant**?`,
      tables: [table(['Cost a unit (₹)', 'Firm P', 'Firm Q'], [['Variable cost', String(v1), String(v2)], ['Fixed cost', money(fixed).replace('₹ ', ''), String(fixedOther)]])],
      conventions: ['The total fixed cost of a firm stays the same at any use of its plant.'],
      hints: [`What would the fixed cost a unit of Firm P be at ${other}%?`],
      working: [
        { title: `Firm P at ${other}%`, text: `${money(fixed)} × ${mine} ÷ ${other} = ${money(fixed - answer)}` },
        { title: 'Part from idle plant', text: `${money(fixed)} − ${money(fixed - answer)} = ${money(answer)}` },
      ],
      explanation: `${money(answer)} a unit would go if Firm P used its plant as much as Firm Q. The remaining ${money(gap - answer)} has other causes, such as material, pace, or the size of the overheads themselves.`,
      answer,
      errors: anyKey(rng, [
        err(fixed - fixedOther, 'Took the whole gap in fixed cost.', 'The firms may also spend different sums on their overheads.'),
        err((fixed * (other - mine)) / 100, `Took ${other - mine}% of the fixed cost.`, 'The same total is spread over more units, so multiply by one percentage and divide by the other.'),
        err((fixedOther * other) / mine - fixedOther, 'Worked it out for Firm Q.', 'The question is what Firm P loses on its own overheads.'),
        err(gap - answer, 'Gave the part of the gap that has other causes.', 'The question asks for the part that would go at the same use of the plant.'),
        err(((v1 + fixed) * (other - mine)) / other, 'Spread the variable cost over more units too.', 'Variable cost a unit does not depend on the use of the plant.'),
      ]),
    };
  },
  check: (q) => {
    const [mine = NaN, other = NaN] = percents(q);
    const fixed = Number((q.prompt.tables?.[0]?.rows[1]?.[1] ?? '').replace(/,/g, ''));
    return Math.round((fixed - (fixed * mine) / other) * 100) / 100;
  },
});

const cheapest = computedTextTemplate({
  id: 'K33.which-firm-is-really-cheaper',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const units = [rng.step(5000, 12_000, 1000), rng.step(5000, 12_000, 1000)] as const;
    // Either firm may own its building, either may have the loan, and the order of the books may stand or turn round.
    const [owner, borrower] = [rng.int(0, 1), rng.int(0, 1)];
    const [rent, interest] = [rng.int(3, 10), rng.int(2, 9)];
    const gap = signOf(rng) * rng.int(2, 9);
    const books = [rng.step(80, 160, 1), 0];
    books[1] = books[0]! + gap;
    const rented = books.map((x, i) => (i === owner ? x + rent : x));
    const freed = books.map((x, i) => (i === borrower ? x - interest : x));
    const fair = rented.map((x, i) => (i === borrower ? x - interest : x));
    const name = (i: number) => `Firm ${'PQ'[i]!}`;
    const half = ([x, y]: number[]) => (x! < y! ? `Firm P, by ${rupees(y! - x!)} a unit` : `Firm Q, by ${rupees(x! - y!)} a unit`);
    const turned = (fair[0]! < fair[1]!) !== (books[0]! < books[1]!);
    // The order turns round in about half of the cases, whichever firm owns the building.
    if (turned !== rng.bool() || [books, rented, freed, fair].some(([x, y]) => x === y) || new Set([books, rented, freed, fair].map(half)).size < 4) return null;
    const work = (i: number) => {
      const parts = [rupees(units[i]! * books[i]!), i === owner ? `+ ${rupees(units[i]! * rent)}` : '', i === borrower ? `− ${rupees(units[i]! * interest)}` : ''].filter(Boolean);
      return { title: name(i), text: `${parts.length > 1 ? `(${parts.join(' ')})` : parts[0]} ÷ ${count(units[i]!)} = ${rupees(fair[i]!)}` };
    };
    return {
      text: `Firm P reports total costs of ${rupees(units[0] * books[0]!)} for ${count(units[0])} units, and Firm Q ${rupees(units[1] * books[1]!)} for ${count(units[1])} units of the same product. ${name(owner)} owns its building and charges nothing for it. Such a building is let for ${rupees(units[owner]! * rent)} a year. ${name(1 - owner)} rents its building, and the rent is in its costs. ${name(borrower)} counts ${rupees(units[borrower]! * interest)} of interest on a loan as a cost. ${name(1 - borrower)} has no loan. Which firm works at the lower cost, **on one footing**?`,
      conventions: ['The footing: rent for every building, and no interest.'],
      hints: ['Which cost is missing in the books of one firm?', 'Which cost does not belong in the comparison, and in whose books is it?'],
      working: [work(0), work(1)],
      explanation: `On one footing Firm P makes a unit for ${rupees(fair[0]!)}, and Firm Q for ${rupees(fair[1]!)}. The books showed ${rupees(books[0]!)} against ${rupees(books[1]!)}. ${turned ? 'So the order turns round.' : 'The order stays the same, but the gap is another one.'}`,
      correct: half(fair),
      errors: [
        err(half(books), 'Compared the costs as reported.', 'One firm has no charge for its building, and one counts interest.', true),
        err(half(rented), 'Charged the rent and left the interest in.', 'Interest depends on how a firm is financed, and the footing leaves it out.'),
        err(half(freed), 'Took the interest out and charged no rent.', `${name(owner)} uses a building as well.`),
      ],
    };
  },
  check: (q) => {
    const [ta = NaN, tb = NaN, rent = NaN, interest = NaN] = amounts(q);
    const units = [grab(q, /for ([\d,]+) units, and Firm Q/), grab(q, /for ([\d,]+) units of the same/)];
    const has = (i: number, words: string) => q.prompt.text.includes(`Firm ${'PQ'[i]!} ${words}`);
    const [p, r] = [ta, tb].map((t, i) => (t + (has(i, 'owns its building') ? rent : 0) - (has(i, 'counts') ? interest : 0)) / units[i]!) as [number, number];
    return p < r ? `Firm P, by ${rupees(r - p)} a unit` : `Firm Q, by ${rupees(p - r)} a unit`;
  },
});

export const figureTemplates: Template<McqQuestion>[] = [average, ownBuilding, priceWithReturn, depreciation, returns, bestUse, allChanges, cheapest, idlePlant].map(twoMarks);
