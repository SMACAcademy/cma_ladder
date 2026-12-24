/**
 * C30 figure templates: driver rates, counting runs and orders, overhead and cost per unit under
 * activity based costing, sharing a resource between activities first, and the gap from a single rate.
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { activityCharges, driverRate } from '@/engine/costing/abc';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, readNumber, rupees, sum, val, withRetries } from './costing.shared';
import { signedErrors, twoMarks } from './C22.shared';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const TRIES = 300;

/** Every rupee is charged through a driver. */
const ALL_CHARGED = 'Each activity has one driver, and its whole cost is charged through it.';

// ---------------------------------------------------------------- c4: rates and overhead per unit

const rateFromShares = figureTemplate({
  id: 'C30.rate-from-a-share-of-overhead',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const [name, one, driver] = rng.pick([
      ['Setting up machines', 'set-up', 'Set-ups'],
      ['Placing purchase orders', 'purchase order', 'Purchase orders'],
      ['Inspecting batches', 'inspection', 'Inspections'],
      ['Moving materials', 'movement of materials', 'Movements of materials'],
    ] as const);
    const [share, other] = rng.shuffle([15, 20, 25, 30, 40, 50]).slice(0, 2) as [number, number];
    const uses = [0, 1, 2].map(() => rng.step(20, 180, 10));
    const [a, all] = [uses[0] as number, sum(uses)];
    const rate = rng.step(120, 900, 60);
    const overhead = (rate * all * 100) / share;
    if (!whole(overhead) || overhead % 1000 !== 0 || overhead > 3_000_000 || new Set(uses).size < 3 || !whole((rate * other) / share)) return null;
    return {
      text: `${f} spends ${rupees(overhead)} a year on production overhead. A study finds that ${share}% of it goes on ${name.charAt(0).toLowerCase()}${name.slice(1)}, and ${other}% on running the stores. What is the cost driver rate for one ${one}?`,
      tables: [table(['Use in the year', 'P', 'Q', 'R'], [[driver, ...uses.map(count)]])],
      hints: ['First find the cost of this activity alone.', 'All three products use the activity.'],
      working: [
        { title: 'Cost pool', text: `${share}% of ${rupees(overhead)} = ${rupees(rate * all)}` },
        { title: 'Driver quantity', text: `${uses.map(count).join(' + ')} = ${count(all)}` },
        { title: 'Rate', text: `${rupees(rate * all)} ÷ ${count(all)} = ${rupees(rate)}` },
      ],
      explanation: `The pool of ${rupees(rate * all)} is spread over all ${count(all)}, so each ${one} costs ${rupees(rate)}.`,
      answer: rate,
      errors: [
        err(overhead / all, 'Divided the whole overhead by the driver.', `Only ${share}% of the overhead belongs to this activity.`, true),
        err((overhead * other) / 100 / all, 'Took the cost of the stores.', 'Each pool is divided by its own driver.'),
        err((rate * all) / a, 'Divided by the use of product P alone.', 'The pool serves all three products, so divide by their total use.'),
        err((rate * all) / (all - a), 'Left product P out of the driver quantity.', 'The use of all three products counts.'),
        err(rate / 3, 'Split the pool equally among the products before dividing.', 'The whole pool goes over the whole use. The products differ in their use, not in the rate.'),
        err((rate * share) / 100, 'Applied the percentage twice.', `The pool is already ${share}% of the overhead.`),
      ],
    };
  }, TRIES),
  check: (q) => {
    const row = q.prompt.tables?.[0]?.rows[0] ?? [];
    return ((amounts(q)[0] ?? NaN) * (percents(q)[0] ?? NaN)) / 100 / sum(row.slice(1).map(readNumber));
  },
});

interface TwoProducts {
  units: [number, number];
  hours: [number, number];
  machine: number;
  setups: [number, number];
  setupRate: number;
  orders: [number, number];
  orderRate: number;
}

/** A plain product made in large numbers and a special one made in small numbers, with exact costs per unit for the second. */
const twoProducts = (rng: Parameters<typeof pickFirm>[0]): TwoProducts => {
  const small = rng.int(2, 6);
  const units: [number, number] = [100 * rng.int(20, 60), 100 * small];
  const setups: [number, number] = [rng.int(8, 25), small * rng.int(3, 8)];
  const orders: [number, number] = [rng.int(10, 40), small * rng.int(4, 12)];
  return { units, hours: [rng.int(1, 4), rng.int(1, 4)], machine: rng.int(6, 24), setups, setupRate: 100 * rng.int(6, 24), orders, orderRate: 100 * rng.int(2, 9) };
};
/** Draws again until `pick` accepts, so that rare cases are as likely as common ones. */
const drawUntil = (rng: Parameters<typeof pickFirm>[0], pick: (c: TwoProducts) => TwoProducts | null): TwoProducts | null => {
  for (let i = 0; i < 1500; i += 1) {
    const c = pick(twoProducts(rng));
    if (c !== null) return c;
  }
  return null;
};
const pools = (c: TwoProducts) => [
  { cost: c.machine * (c.units[0] * c.hours[0] + c.units[1] * c.hours[1]), use: c.units.map((u, i) => u * (c.hours[i] as number)) },
  { cost: c.setupRate * sum(c.setups), use: c.setups },
  { cost: c.orderRate * sum(c.orders), use: c.orders },
];
const activityTable = (c: TwoProducts) => {
  const [m = 0, s = 0, o = 0] = pools(c).map((p) => p.cost);
  return table(['Activity', 'Cost', 'Driver', 'Regal', 'Zest'], [
    ['Machining', rupees(m), 'Machine hours', ...c.units.map((u, i) => count(u * (c.hours[i] as number)))],
    ['Setting up', rupees(s), 'Set-ups', ...c.setups.map(count)],
    ['Ordering', rupees(o), 'Purchase orders', ...c.orders.map(count)],
  ]);
};
/** Overhead of one unit of a column of the printed activity table. */
const fromTable = (q: McqQuestion, col: number, units: number) =>
  sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => (readNumber(r[1]) / (readNumber(r[3]) + readNumber(r[4]))) * readNumber(r[col]))) / units;

const overheadPerUnit = figureTemplate({
  id: 'C30.overhead-per-unit',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const c = twoProducts(rng);
    const p = pools(c);
    const [charged, total] = [activityCharges(p), sum(p.map((x) => x.cost))];
    const [ua, ub] = c.units;
    const answer = (charged[1] as number) / ub;
    const hours = sum((p[0] as { use: number[] }).use);
    if (!whole(answer) || c.hours[0] === c.hours[1]) return null;
    return {
      text: `${f} makes ${count(ua)} units of Regal and ${count(ub)} units of Zest in a month. What overhead does one unit of Zest bear under activity based costing?`,
      tables: [activityTable(c)],
      conventions: [ALL_CHARGED],
      hints: ['Work out one rate for each activity.', 'Charge Zest for what it uses, then divide by its own units.'],
      working: [
        { title: 'Machining', text: `${rupees(p[0]!.cost)} ÷ ${count(hours)} hours = ${rupees(c.machine)}; for Zest ${count(p[0]!.use[1]!)} × ${rupees(c.machine)} = ${rupees(p[0]!.use[1]! * c.machine)}` },
        { title: 'Setting up', text: `${rupees(p[1]!.cost)} ÷ ${sum(c.setups)} = ${rupees(c.setupRate)}; for Zest ${c.setups[1]} × ${rupees(c.setupRate)} = ${rupees(c.setups[1] * c.setupRate)}` },
        { title: 'Ordering', text: `${rupees(p[2]!.cost)} ÷ ${sum(c.orders)} = ${rupees(c.orderRate)}; for Zest ${c.orders[1]} × ${rupees(c.orderRate)} = ${rupees(c.orders[1] * c.orderRate)}` },
        { title: 'Per unit', text: `${rupees(charged[1]!)} ÷ ${count(ub)} = ${rupees(answer)}` },
      ],
      explanation: `Zest draws ${rupees(charged[1]!)} of overhead in all, which is ${rupees(answer)} for each of its ${count(ub)} units.`,
      answer,
      errors: [
        err((total / hours) * c.hours[1], 'Charged all the overhead by machine hours.', 'That is the single-rate method. Set-ups and orders do not follow the hours.', true),
        err((charged[1] as number) / (ua + ub), 'Divided by the units of both products.', 'The overhead drawn by Zest is spread over the units of Zest.'),
        err(total / 2 / ub, 'Gave half of the overhead to each product.', 'The products use the activities in different amounts.'),
        err(answer - c.machine * c.hours[1], 'Left out the machining pool.', 'Machining is an activity too, with machine hours as its driver.'),
        err(total / (ua + ub), 'Spread the overhead evenly over all units.', 'The products use the activities in different amounts.'),
        err((charged[0] as number) / ua, 'Gave the figure for Regal.', 'The question is about Zest.'),
      ],
    };
  },
  check: (q) => fromTable(q, 4, grab(q, /and ([\d,]+) units of Zest/)),
});

const twoFixedPools = figureTemplate({
  id: 'C30.handling-by-value-of-material',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const [ua, ub] = [rng.step(1000, 5000, 500), rng.step(1000, 5000, 500)];
    const [ma, mb] = [rng.step(20, 120, 10), rng.step(20, 120, 10)];
    const [la, lb] = [rng.int(1, 5), rng.int(1, 5)];
    const pct = rng.pick([10, 20, 30, 40, 50]);
    const value = ua * ma + ub * mb;
    const handling = (value * pct) / 100;
    const rate = rng.int(6, 25);
    const hours = ua * la + ub * lb;
    const general = rate * hours;
    const answer = (mb * pct) / 100 + rate * lb;
    if (!whole(answer, handling) || ma === mb || la === lb || ua === ub) return null;
    return {
      text: `${f} charges its fixed overhead by activity. Handling of materials costs ${rupees(handling)} and is driven by the value of material used. The other fixed overhead of ${rupees(general)} is driven by labour hours. How much fixed overhead does one unit of Q bear?`,
      tables: [table(['Particulars', 'P', 'Q'], [['Units made', count(ua), count(ub)], ['Material per unit', rupees(ma), rupees(mb)], ['Labour hours per unit', String(la), String(lb)]])],
      hints: ['Find the total value of material and the total labour hours first.'],
      working: [
        { title: 'Handling rate', text: `${rupees(handling)} ÷ ${rupees(value)} of material = ${pct}% of the value of material` },
        { title: 'Other rate', text: `${rupees(general)} ÷ ${count(hours)} hours = ${rupees(rate)} an hour` },
        { title: 'One unit of Q', text: `${pct}% of ${rupees(mb)} + ${lb} × ${rupees(rate)} = ${rupees((mb * pct) / 100)} + ${rupees(rate * lb)} = ${rupees(answer)}` },
      ],
      explanation: `Q bears ${rupees((mb * pct) / 100)} for handling and ${rupees(rate * lb)} for the rest: ${rupees(answer)}.`,
      answer,
      errors: [
        err(((handling + general) / hours) * lb, 'Charged both amounts by labour hours.', 'Handling is driven by the value of material, not by hours.', true),
        err((handling + general) / (ua + ub), 'Spread both amounts over the units.', 'Each amount has a driver of its own.'),
        err(handling / (ua + ub) + rate * lb, 'Spread the handling cost over the units.', 'Handling follows the value of material, and Q uses a different value per unit from P.'),
        err((ma * pct) / 100 + rate * la, 'Gave the figure for P.', 'The question is about Q.'),
        err(rate * lb, 'Left out the handling of materials.', 'Q uses material, so it bears a part of that cost too.'),
        err(((handling + general) / value) * mb, 'Charged both amounts by the value of material.', 'The other overhead is driven by labour hours.'),
      ],
    };
  }, TRIES),
  check: (q) => {
    const v = (l: string, c: number) => val(q, l, c);
    const [handling = NaN, general = NaN] = amounts(q);
    const total = (l: string) => v('Units made', 1) * v(l, 1) + v('Units made', 2) * v(l, 2);
    return (handling * v('Material per unit', 2)) / total('Material per unit') + (general * v('Labour hours per unit', 2)) / total('Labour hours per unit');
  },
});

const setupsBack = figureTemplate({
  id: 'C30.set-ups-worked-back',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const units = 100 * rng.int(4, 20);
    const [h, m] = [rng.int(1, 4), rng.int(5, 20)];
    const setupRate = 50 * rng.int(8, 40);
    const answer = rng.int(8, 60);
    const orders = rng.int(5, 40);
    const orderRate = 50 * rng.int(2, 12);
    const each = h * m + (answer * setupRate + orders * orderRate) / units;
    if (!whole(each) || answer * setupRate < 0.2 * each * units) return null;
    return {
      text: `Under activity based costing, one unit of a product of ${f} bears overhead of ${rupees(each)}. The firm made ${count(units)} units, each taking ${h} machine ${h === 1 ? 'hour' : 'hours'}, and placed ${orders} purchase orders for them. How many set-ups did the product need?`,
      tables: [table(['Activity', 'Driver rate'], [['Machining', `${rupees(m)} a machine hour`], ['Ordering', `${rupees(orderRate)} a purchase order`], ['Setting up', `${rupees(setupRate)} a set-up`]])],
      conventions: ['These three activities make up the whole of the overhead.'],
      hints: ['Start from the overhead of all the units.', 'Take off the activities that you can work out.'],
      working: [
        { title: 'Total overhead', text: `${count(units)} × ${rupees(each)} = ${rupees(units * each)}` },
        { title: 'Machining and ordering', text: `${count(units * h)} × ${rupees(m)} + ${orders} × ${rupees(orderRate)} = ${rupees(units * h * m)} + ${rupees(orders * orderRate)} = ${rupees(units * h * m + orders * orderRate)}` },
        { title: 'Set-ups', text: `(${rupees(units * each)} − ${rupees(units * h * m + orders * orderRate)}) ÷ ${rupees(setupRate)} = ${answer}` },
      ],
      explanation: `${rupees(answer * setupRate)} is left for setting up, which pays for ${answer} set-ups at ${rupees(setupRate)}.`,
      answer,
      errors: [
        err((units * (each - h * m)) / setupRate, 'Left the purchase orders in.', 'Ordering is an activity of its own, so take its cost off before dividing.', true),
        err((units * each) / setupRate, 'Divided the whole overhead by the set-up rate.', 'Part of the overhead is for machining and ordering.'),
        err((units * each - orders * orderRate) / setupRate, 'Left the machining in.', 'Take off the cost of the machine hours too.'),
        err((units * each - units * m - orders * orderRate) / setupRate, 'Counted one machine hour a unit.', `Each unit takes ${h} machine hours.`),
        err(answer - Math.round((orders * orderRate) / setupRate), 'Took the ordering cost off twice.', 'Once is enough.'),
      ],
    };
  }, TRIES),
  check: (q) => {
    const units = grab(q, /made ([\d,]+) units/);
    return (units * ((amounts(q)[0] ?? NaN) - grab(q, /taking (\d+) machine/) * val(q, 'Machining')) - grab(q, /placed ([\d,]+) purchase/) * val(q, 'Ordering')) / val(q, 'Setting up');
  },
});

// ---------------------------------------------------------------- c5: runs, orders and inspections to be counted

const inspections = figureTemplate({
  id: 'C30.inspections-in-all',
  conceptId: 'c5',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [ra, rb] = rng.shuffle([50, 100, 200, 250, 400, 500]).slice(0, 2) as [number, number];
    const [na, nb] = [rng.int(6, 24), rng.int(6, 24)];
    const k = rng.int(2, 5);
    const answer = k * (na + nb);
    const [ua, ub] = [ra * na, rb * nb];
    if (na === nb) return null;
    return {
      text: `${f} makes ${count(ua)} units of P in runs of ${ra} and ${count(ub)} units of Q in runs of ${rb}. Every run is inspected ${k} times. Inspection cost is to be charged by the number of inspections. How many inspections are there in all?`,
      hints: ['How many runs does each product need?'],
      working: [
        { title: 'Runs', text: `P ${count(ua)} ÷ ${ra} = ${na}; Q ${count(ub)} ÷ ${rb} = ${nb}` },
        { title: 'Inspections', text: `(${na} + ${nb}) × ${k} = ${count(answer)}` },
      ],
      explanation: `There are ${na + nb} runs, each inspected ${k} times: ${count(answer)} inspections.`,
      answer,
      errors: [
        err(na + nb, 'Stopped at the number of runs.', `Each run is inspected ${k} times.`, true),
        err((k * (ua + ub)) / ra, 'Used the run size of P for both products.', `Q is made in runs of ${rb}.`),
        err((k * (ua + ub)) / rb, 'Used the run size of Q for both products.', `P is made in runs of ${ra}.`),
        err((k * (ua + ub)) / (ra + rb), 'Added the two run sizes together.', 'Work out the runs of each product by itself.'),
        err(k * na, 'Counted the runs of P only.', 'Q needs inspections too.'),
        err(na + nb + k, 'Added the inspections of one run to the runs.', 'Multiply: every run is inspected that many times.'),
      ],
    };
  },
  check: (q) => {
    const m = /makes ([\d,]+) units of P in runs of (\d+) and ([\d,]+) units of Q in runs of (\d+)/.exec(q.prompt.text);
    return (readNumber(m?.[1]) / readNumber(m?.[2]) + readNumber(m?.[3]) / readNumber(m?.[4])) * grab(q, /inspected (\d+) times/);
  },
});

const costWithBatches = figureTemplate({
  id: 'C30.cost-per-unit-from-run-size',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const run = rng.pick([50, 100, 200]);
    const lot = rng.pick([10, 20, 25, 40].filter((x) => run % x === 0));
    const prime = rng.int(60, 240);
    const [h, m] = [rng.int(1, 4), rng.int(5, 18)];
    const setup = run * rng.int(4, 16);
    const k = rng.int(2, 4);
    const inspect = (run / 50) * 50 * rng.int(1, 4);
    const send = lot * rng.int(3, 12);
    const answer = prime + h * m + setup / run + (k * inspect) / run + send / lot;
    if (!whole(answer) || setup === inspect) return null;
    const batch = setup / run + (k * inspect) / run;
    return {
      text: `A product of ${f} has a prime cost of ${rupees(prime)} a unit and takes ${h} machine ${h === 1 ? 'hour' : 'hours'} a unit. It is made in runs of ${run} units, each run is inspected ${k} times, and it is sent out in lots of ${lot} units. What is its cost per unit under activity based costing?`,
      tables: [table(['Activity', 'Driver rate'], [['Machining', `${rupees(m)} a machine hour`], ['Setting up', `${rupees(setup)} a run`], ['Inspection', `${rupees(inspect)} an inspection`], ['Dispatch', `${rupees(send)} a lot sent out`]])],
      hints: ['Over how many units is each cost spread?'],
      working: [
        { title: 'Machining', text: `${h} × ${rupees(m)} = ${rupees(h * m)}` },
        { title: 'Costs of a run', text: `(${rupees(setup)} + ${k} × ${rupees(inspect)}) ÷ ${run} = ${rupees(batch)}` },
        { title: 'Dispatch', text: `${rupees(send)} ÷ ${lot} = ${rupees(send / lot)}` },
        { title: 'Cost per unit', text: `${rupees(prime)} + ${rupees(h * m)} + ${rupees(batch)} + ${rupees(send / lot)} = ${rupees(answer)}` },
      ],
      explanation: `The costs of a run are spread over ${run} units and those of a lot over ${lot}, which gives ${rupees(answer)}.`,
      answer,
      errors: [
        err(prime + h * m + batch + send / run, 'Spread the dispatch cost over a whole run.', `One lot has ${lot} units.`, true),
        err(answer - ((k - 1) * inspect) / run, 'Counted one inspection for each run.', `Each run is inspected ${k} times.`),
        err(prime + h * m + (setup + k * inspect + send) / lot, 'Spread every activity over a lot.', `Setting up and inspection serve a run of ${run} units.`),
        err(answer - prime, 'Left out the prime cost.', 'Activity based costing changes only how overhead is charged. Material and labour still belong to the cost.'),
        err(answer - h * m + m, 'Counted one machine hour a unit.', `Each unit takes ${h} hours.`),
      ],
    };
  },
  check: (q) => {
    const run = grab(q, /runs of ([\d,]+) units/);
    return (amounts(q)[0] ?? NaN) + grab(q, /takes (\d+) machine/) * val(q, 'Machining') + (val(q, 'Setting up') + grab(q, /inspected (\d+) times/) * val(q, 'Inspection')) / run + val(q, 'Dispatch') / grab(q, /lots of ([\d,]+) units/);
  },
});

const sharesAndBatches = figureTemplate({
  id: 'C30.overhead-with-orders-in-each-batch',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const size = [100 * rng.int(1, 5), 100 * rng.int(1, 5)] as const;
    const batches = [rng.int(5, 30), rng.int(5, 30)] as const;
    const per = [rng.int(2, 8), rng.int(2, 8)] as const;
    const units = [size[0] * batches[0], size[1] * batches[1]] as const;
    const orders = batches[0] * per[0] + batches[1] * per[1];
    const [s, o] = rng.pick([[40, 60], [60, 40], [30, 70], [70, 30], [25, 75], [50, 50]] as const);
    const setupRate = 100 * rng.int(3, 30);
    const total = (setupRate * (batches[0] + batches[1]) * 100) / s;
    const orderRate = (total * o) / 100 / orders;
    const answer = (setupRate + per[1] * orderRate) / size[1];
    if (!whole(total, orderRate, answer) || total % 1000 !== 0 || size[0] === size[1] || per[0] === per[1] || batches[0] === batches[1]) return null;
    const mine = batches[1] * (setupRate + per[1] * orderRate);
    return {
      text: `${f} finds that ${s}% of its overhead of ${rupees(total)} is for setting up batches and ${o}% for purchase orders. How much overhead does one unit of Q bear under activity based costing?`,
      tables: [table(['Particulars', 'P', 'Q'], [['Units made', ...units.map(count)], ['Units in a batch', ...size.map(count)], ['Purchase orders for each batch', ...per.map(String)]])],
      conventions: ['Each batch needs one set-up.'],
      hints: ['Count the batches of each product, and then the orders.'],
      working: [
        { title: 'Batches', text: `P ${batches[0]}, Q ${batches[1]}; in all ${batches[0] + batches[1]}` },
        { title: 'Orders', text: `P ${batches[0]} × ${per[0]} = ${batches[0] * per[0]}, Q ${batches[1]} × ${per[1]} = ${batches[1] * per[1]}; in all ${orders}` },
        { title: 'Rates', text: `Set-up ${rupees((total * s) / 100)} ÷ ${batches[0] + batches[1]} = ${rupees(setupRate)}; order ${rupees((total * o) / 100)} ÷ ${orders} = ${rupees(orderRate)}` },
        { title: 'Q', text: `${batches[1]} × ${rupees(setupRate)} + ${batches[1] * per[1]} × ${rupees(orderRate)} = ${rupees(mine)}, and ${rupees(mine)} ÷ ${count(units[1])} = ${rupees(answer)}` },
      ],
      explanation: `One batch of Q costs ${rupees(setupRate)} to set up and ${per[1]} × ${rupees(orderRate)} to order for, spread over ${count(size[1])} units: ${rupees(answer)}.`,
      answer,
      errors: [
        err((setupRate + per[1] * ((total * o) / 100 / (per[0] + per[1]) / batches[1])) / size[1], 'Took the orders for one batch as the orders for the year.', 'Multiply the orders for a batch by the number of batches first.', true),
        err(total / (units[0] + units[1]), 'Spread the overhead evenly over all units.', 'Batches and orders cause this overhead, not units.'),
        err((batches[1] * total) / (batches[0] + batches[1]) / units[1], 'Charged everything by the number of batches.', 'Purchase orders are a driver of their own.'),
        err((setupRate + orderRate) / size[1], 'Counted one order for each batch of Q.', `Each batch of Q needs ${per[1]} orders.`),
        err((setupRate + per[0] * orderRate) / size[0], 'Gave the figure for P.', 'The question is about Q.'),
      ],
    };
  }, 1500),
  check: (q) => {
    const v = (l: string, c: number) => val(q, l, c);
    const [s = NaN, o = NaN] = percents(q);
    const total = amounts(q)[0] ?? NaN;
    const b = [1, 2].map((c) => v('Units made', c) / v('Units in a batch', c)) as [number, number];
    const orders = [1, 2].map((c) => (b[c - 1] as number) * v('Purchase orders for each batch', c)) as [number, number];
    return ((total * s * b[1]) / (b[0] + b[1]) + (total * o * orders[1]) / (orders[0] + orders[1])) / 100 / v('Units made', 2);
  },
});

// ---------------------------------------------------------------- c2: a resource shared among activities first

const firstStage = figureTemplate({
  id: 'C30.upkeep-shared-among-activities',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const parts = rng.shuffle([2, 3, 4, 5]).slice(0, 3) as [number, number, number];
    const all = sum(parts);
    const upkeep = all * 1000 * rng.int(4, 20);
    const own = 1000 * rng.int(10, 60);
    const run = rng.pick([20, 25, 40, 50, 100]);
    const runs = [rng.int(8, 40), rng.int(8, 40), rng.int(8, 40)];
    const pool = own + (upkeep * parts[0]) / all;
    const rate = pool / sum(runs);
    const answer = rate / run;
    if (!whole(rate, answer) || answer < 8) return null;
    return {
      text: `${f} makes three products, each in runs of ${run} units. In a month it completed ${sum(runs)} runs. Setting up costs ${rupees(own)} of its own. Machine upkeep of ${rupees(upkeep)} is a resource that serves three activities, set-ups, stores and inspection, in the ratio ${parts.join(' : ')}. What does setting up add to the cost of one unit?`,
      conventions: ['Upkeep is first shared among the activities. Each activity is then charged by its driver; for setting up, that is the number of runs.'],
      hints: ['What does the set-up pool come to, once its share of upkeep is in?'],
      working: [
        { title: 'Share of upkeep', text: `${rupees(upkeep)} × ${parts[0]} ÷ ${all} = ${rupees((upkeep * parts[0]) / all)}` },
        { title: 'Set-up pool', text: `${rupees(own)} + ${rupees((upkeep * parts[0]) / all)} = ${rupees(pool)}` },
        { title: 'Rate for a run', text: `${rupees(pool)} ÷ ${sum(runs)} = ${rupees(rate)}` },
        { title: 'Per unit', text: `${rupees(rate)} ÷ ${run} = ${rupees(answer)}` },
      ],
      explanation: `The pool is ${rupees(pool)}, a run costs ${rupees(rate)}, and each of its ${run} units bears ${rupees(answer)}.`,
      answer,
      errors: [
        err(own / sum(runs) / run, 'Left out the share of machine upkeep.', 'Setting up uses that resource, so its pool must include the share.', true),
        err((own + upkeep) / sum(runs) / run, 'Put the whole of the upkeep into the set-up pool.', 'Stores and inspection use a part of it.'),
        err((own + upkeep / 3) / sum(runs) / run, 'Shared the upkeep equally.', 'The question gives the ratio in which the activities use it.'),
        err((own + (upkeep * parts[1]) / all) / sum(runs) / run, 'Took the share of the stores.', 'The ratio is in the order set-ups, stores, inspection.'),
        err((upkeep * parts[0]) / all / sum(runs) / run, 'Took the share of upkeep only.', 'Setting up has costs of its own as well.'),
      ],
    };
  }, 2500),
  check: (q) => {
    const m = /ratio (\d+) : (\d+) : (\d+)/.exec(q.prompt.text);
    const parts = [1, 2, 3].map((i) => Number(m?.[i]));
    const [own = NaN, upkeep = NaN] = amounts(q);
    return driverRate(own + (upkeep * (parts[0] as number)) / sum(parts), grab(q, /completed (\d+) runs/)) / grab(q, /runs of (\d+) units/);
  },
});

// ---------------------------------------------------------------- c3: a change in the size of a batch

const largerRuns = figureTemplate({
  id: 'C30.cost-after-a-change-of-run-size',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const [n0, n1] = rng.pick([[100, 200], [100, 250], [200, 400], [200, 500], [250, 500], [400, 200], [500, 250], [300, 200], [200, 300]] as const);
    const [v0, v1] = rng.pick([[4000, 5000], [6000, 8000], [8000, 10_000], [10_000, 12_000], [12_000, 15_000], [9000, 6000], [10_000, 8000]] as const);
    const unit = rng.int(60, 220);
    const [batch, product] = [rng.int(8, 60), rng.int(6, 50)];
    const [b1, p1] = [(batch * n0) / n1, (product * v0) / v1];
    const answer = unit + b1 + p1;
    if (!whole(b1, p1) || Math.abs(batch - b1) < 3 || Math.abs(product - p1) < 2) return null;
    return {
      text: `${f} costs a product by activities. Last year it made ${count(v0)} units in runs of ${n0}, and the cost per unit is shown below. Next year it will make ${count(v1)} units in runs of ${n1}. What will the cost per unit be, if prices and methods stay the same?`,
      tables: [table(['Level of cost', 'Per unit last year'], [['Unit level: material, labour and power', rupees(unit)], ['Batch level: set-ups and first checks', rupees(batch)], ['Product level: design and special tools', rupees(product)]])],
      conventions: ['Total product-level cost is the same in both years, and so is the cost of each run.'],
      hints: ['Which costs follow the units, which the runs, and which neither?'],
      working: [
        { title: 'Unit level', text: `${rupees(unit)}, as before` },
        { title: 'Batch level', text: `${rupees(batch)} × ${n0} ÷ ${n1} = ${rupees(b1)}` },
        { title: 'Product level', text: `${rupees(product)} × ${count(v0)} ÷ ${count(v1)} = ${rupees(p1)}` },
        { title: 'New cost per unit', text: `${rupees(unit)} + ${rupees(b1)} + ${rupees(p1)} = ${rupees(answer)}` },
      ],
      explanation: `The cost of a run is spread over ${n1} units and the product-level cost over ${count(v1)}, so a unit costs ${rupees(answer)}.`,
      answer,
      errors: [
        err(unit + ((batch + product) * v0) / v1, 'Spread the batch cost by the year’s output.', 'Batch cost per unit depends on the size of a run. More units in runs of the same size also need more runs.', true),
        err(unit + b1 + product, 'Kept the product-level cost per unit unchanged.', `The same total is now spread over ${count(v1)} units.`),
        err(unit + batch + p1, 'Kept the batch-level cost per unit unchanged.', `Each run now has ${n1} units.`),
        err(unit + (batch * n1) / n0 + p1, 'Moved the batch cost the wrong way.', 'A larger run means a smaller share for each unit, and a smaller run a larger one.'),
        err(((unit + batch + product) * v0) / v1, 'Treated the whole cost as fixed.', 'Unit-level cost arises for each unit made.'),
        err(unit + batch + product, 'Left the cost per unit unchanged.', 'Only unit-level cost stays the same per unit.'),
      ],
    };
  }, TRIES),
  check: (q) => {
    const m = /made ([\d,]+) units in runs of (\d+).*make ([\d,]+) units in runs of (\d+)/.exec(q.prompt.text);
    const [v0, n0, v1, n1] = [1, 2, 3, 4].map((i) => readNumber(m?.[i])) as [number, number, number, number];
    return val(q, 'Unit level: material, labour and power') + (val(q, 'Batch level: set-ups and first checks') * n0) / n1 + (val(q, 'Product level: design and special tools') * v0) / v1;
  },
});

// ---------------------------------------------------------------- c1 and c6: one rate against activity rates

const more = (n: number) => `Too ${n > 0 ? 'high' : 'low'} by ${rupees(Math.abs(n))}`;

const gap = computedTextTemplate({
  id: 'C30.error-of-a-single-rate',
  conceptId: 'c6',
  difficulty: 'medium',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    // Zest is the small line in half the questions and the large one in the others.
    const large = rng.bool();
    const c = drawUntil(rng, (base) => {
      const x: TwoProducts = large ? { ...base, units: [base.units[1], base.units[0]], setups: [base.setups[1], base.setups[0]], orders: [base.orders[1], base.orders[0]] } : base;
      const q = pools(x);
      return whole(sum(q.map((y) => y.cost)) / sum(q[0]!.use), (activityCharges(q)[1] as number) / x.units[1]) ? x : null;
    });
    if (c === null) return null;
    const p = pools(c);
    const hours = sum(p[0]!.use);
    const total = sum(p.map((x) => x.cost));
    const rate = total / hours;
    const charged = activityCharges(p);
    const ub = c.units[1];
    const abc = (charged[1] as number) / ub;
    if (!whole(rate, abc) || Math.abs(rate * c.hours[1] - abc) < 4) return null;
    const answer = rate * c.hours[1] - abc;
    const abcA = (charged[0] as number) / c.units[0];
    const flat = total / sum(c.units);
    const options = signedErrors(rng, answer, [
      err(rate * c.hours[0] - Math.round(abcA), 'Compared the two charges for Regal.', 'The question is about Zest.', true),
      err(Math.round(rate - abc), 'Took the rate for an hour as the charge for a unit.', `Each unit of Zest takes ${c.hours[1]} machine ${c.hours[1] === 1 ? 'hour' : 'hours'}.`),
      err(Math.round(flat - abc), 'Spread the overhead over units, not machine hours.', 'The present system charges by machine hours.'),
      err(rate * c.hours[1] - (abc - c.machine * c.hours[1]), 'Left machining out of the activity based figure.', 'Machining is one of the activities.'),
      err(Math.round(((rate * hours) / 2 - (charged[1] as number)) / ub), 'Gave each product half of the overhead under the present system.', 'The present system follows machine hours.'),
    ], more, { mistake: 'Turned the comparison round.', why: 'The present charge is too high when it is above the activity based figure.' });
    if (options === null) return null;
    return {
      text: `${f} makes ${count(c.units[0])} units of Regal and ${count(ub)} units of Zest. At present it charges all overhead at one rate per machine hour. Compared with activity based costing, is the overhead now charged to a unit of Zest too high or too low, and by how much?`,
      tables: [activityTable(c)],
      conventions: [ALL_CHARGED, 'The activity based figure is taken as the right one. Amounts are to the nearest rupee.'],
      hints: ['Find the single rate: all the overhead over all the machine hours.', 'Then find the activity based charge for Zest.'],
      working: [
        { title: 'Present charge', text: `${rupees(total)} ÷ ${count(hours)} hours = ${rupees(rate)} an hour; ${c.hours[1]} × ${rupees(rate)} = ${rupees(rate * c.hours[1])} a unit` },
        { title: 'Activity based', text: `Rates: ${rupees(c.machine)} an hour, ${rupees(c.setupRate)} a set-up, ${rupees(c.orderRate)} an order. Zest: ${rupees(charged[1]!)} ÷ ${count(ub)} = ${rupees(abc)} a unit` },
        { title: 'Difference', text: `${rupees(Math.max(rate * c.hours[1], abc))} − ${rupees(Math.min(rate * c.hours[1], abc))} = ${rupees(Math.abs(answer))}` },
      ],
      explanation: `The single rate charges ${rupees(rate * c.hours[1])} where the activities used cost ${rupees(abc)}. For each machine hour, Zest causes ${answer < 0 ? 'more' : 'less'} set-up and ordering cost than Regal does.`,
      correct: more(answer),
      errors: options,
    };
  }, 4000),
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const units = grab(q, /and ([\d,]+) units of Zest/);
    const hours = readNumber(rows[0]?.[3]) + readNumber(rows[0]?.[4]);
    return more(((sum(rows.map((r) => readNumber(r[1]))) / hours) * readNumber(rows[0]?.[4])) / units - fromTable(q, 4, units));
  },
});

const profitUnder = (n: number) => `${n > 0 ? 'A profit' : 'A loss'} of ${rupees(Math.abs(n))}`;

const abcProfit = computedTextTemplate({
  id: 'C30.true-profit-of-a-small-line',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const c = twoProducts(rng);
    const p = pools(c);
    const ub = c.units[1];
    const abc = (activityCharges(p)[1] as number) / ub;
    const labour = 2 * rng.int(15, 60);
    const pct = rng.pick([50, 100, 150, 200]);
    const old = (labour * pct) / 100;
    const material = rng.int(50, 200);
    const cost = material + labour + abc;
    const answer = rng.pick([-1, 1]) * rng.int(8, 60);
    const price = cost + answer;
    const said = price - material - labour - old;
    if (!whole(abc, old, price) || said <= 0 || Math.abs(said - answer) < 4) return null;
    const options = signedErrors(rng, answer, [
      err(said, 'Kept the percentage on labour for overhead.', 'That is the present method. The question asks for the activity based result.', true),
      err(price - material - labour - (abc - c.machine * c.hours[1]), 'Left machining out of the overhead.', 'Machining is one of the activities.'),
      err(answer - old, 'Charged overhead by both methods.', 'The activity based charge takes the place of the percentage.'),
      err(price - material - abc, 'Left out the labour cost.', 'Direct labour is a part of the cost under either method.'),
      err(price - material - labour - Math.round((abc * ub) / sum(c.units)), 'Divided the overhead of Zest by the units of both products.', 'It is spread over the units of Zest.'),
    ], profitUnder, { mistake: 'Took the cost and the price the wrong way round.', why: 'A profit means that the price is above the cost.' });
    if (options === null) return null;
    return {
      text: `${f} sells Zest at ${rupees(price)} a unit. Its material costs ${rupees(material)} and its labour ${rupees(labour)} a unit. The books add overhead at ${pct}% of labour. The firm makes ${count(c.units[0])} units of Regal and ${count(ub)} units of Zest. What does a unit of Zest really earn, if overhead is charged by activity?`,
      tables: [activityTable(c)],
      conventions: [ALL_CHARGED, 'Amounts are to the nearest rupee.'],
      hints: ['Replace the overhead in the books by the cost of the activities that Zest uses.'],
      working: [
        { title: 'Rates', text: `Machine hour ${rupees(c.machine)}, set-up ${rupees(c.setupRate)}, purchase order ${rupees(c.orderRate)}` },
        { title: 'Overhead of Zest', text: `${count(p[0]!.use[1]!)} × ${rupees(c.machine)} + ${c.setups[1]} × ${rupees(c.setupRate)} + ${c.orders[1]} × ${rupees(c.orderRate)} = ${rupees(abc * ub)}, or ${rupees(abc)} a unit` },
        { title: 'Result', text: `${rupees(price)} against a cost of ${rupees(material)} + ${rupees(labour)} + ${rupees(abc)} = ${rupees(cost)}: ${profitUnder(answer).toLowerCase()}` },
      ],
      explanation: `The books show a profit of ${rupees(said)}. With overhead of ${rupees(abc)} in place of ${rupees(old)}, Zest makes ${profitUnder(answer).toLowerCase()} a unit.`,
      correct: profitUnder(answer),
      errors: options,
    };
  },
  check: (q) => {
    const [price = NaN, material = NaN, labour = NaN] = amounts(q);
    return profitUnder(price - material - labour - fromTable(q, 4, grab(q, /and ([\d,]+) units of Zest/)));
  },
});

const NAMES = ['P', 'Q', 'R'] as const;
const which = (i: number, by: number) => `Product ${NAMES[i as 0]}, by ${rupees(by)}`;

const mostUndercharged = computedTextTemplate({
  id: 'C30.product-charged-too-little',
  conceptId: 'c1',
  difficulty: 'complex',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const setups = [10 * rng.int(2, 12), 10 * rng.int(2, 12), 10 * rng.int(2, 12)];
    const hours = [500 * rng.int(2, 20), 500 * rng.int(2, 20), 500 * rng.int(2, 20)];
    const [s, h] = [sum(setups), sum(hours)];
    const [setupCost, power] = [10_000 * rng.int(12, 60), 10_000 * rng.int(6, 60)];
    const diff = setups.map((x, i) => setupCost * (x / s - (hours[i] as number) / h));
    const order = [0, 1, 2].sort((a, b) => (diff[b] as number) - (diff[a] as number)) as [number, number, number];
    const [top, , low] = order;
    if (!whole(...diff.map(Math.abs)) || new Set(diff.map((d) => Math.abs(d))).size < 3) return null;
    const answer = diff[top] as number;
    if (answer < 5000 || (diff[order[1]] as number) > 0.9 * answer) return null;
    const biggest = setups.indexOf(Math.max(...setups));
    const slip = biggest === top ? order[1] : biggest;
    const slips = [
      err(which(low, Math.abs(diff[low] as number)), 'Found the product that is charged too much.', 'Its share of the hours is larger than its share of the set-ups, so one rate loads it with cost caused by others.', true),
      err(which(top, (setupCost * (setups[top] as number)) / s), 'Gave the whole set-up cost of the product.', 'A part of that is charged to it already, through the machine hours.'),
      err(which(top, (setupCost + power) * ((setups[top] as number) / s - (hours[top] as number) / h)), 'Charged power by set-ups as well.', 'Power is driven by machine hours under both methods, so it adds nothing to the difference.'),
      err(which(slip, (setupCost * (setups[slip] as number)) / s), 'Looked at the set-ups and forgot the machine hours.', 'What matters is the share of the set-ups against the share of the hours.'),
      ...((diff[order[1]] as number) > 0 ? [err(which(order[1], diff[order[1]] as number), 'Stopped at the first product with a shortfall.', `Product ${NAMES[top as 0]} falls short by more.`)] : []),
    ];
    // Every printed amount is a round one, so none stands out.
    if (answer % 25 !== 0) return null;
    const errors = slips.filter((e) => { const by = readNumber(e.value.split('₹')[1]); return e.key === true || (by % 25 === 0 && by !== answer); });
    if (new Set(errors.map((e) => e.value)).size < 3 || readNumber(errors[0]?.value.split('₹')[1]) % 25 !== 0) return null;
    return {
      text: `${f} charges set-up cost of ${rupees(setupCost)} and power of ${rupees(power)} to three products at one rate per machine hour. Set-ups in fact drive the first and machine hours the second. Which product is charged too little, and by how much in total? Choose the one with the largest shortfall.`,
      tables: [table(['Particulars', ...NAMES], [['Set-ups', ...setups.map(count)], ['Machine hours', ...hours.map(count)]])],
      hints: ['Does power make any difference?', 'Compare what each product bears of the set-up cost under the two methods.'],
      working: [
        { title: 'Power', text: 'Charged by machine hours both ways, so there is no difference' },
        { title: 'Set-up cost by set-ups', text: setups.map((x, i) => `${NAMES[i as 0]} ${rupees((setupCost * x) / s)}`).join(', ') },
        { title: 'Set-up cost by hours', text: hours.map((x, i) => `${NAMES[i as 0]} ${rupees((setupCost * x) / h)}`).join(', ') },
        { title: 'Shortfall', text: `${NAMES[top as 0]}: ${rupees((setupCost * (setups[top] as number)) / s)} − ${rupees((setupCost * (hours[top] as number)) / h)} = ${rupees(answer)}` },
      ],
      explanation: `Product ${NAMES[top as 0]} needs ${count(setups[top] as number)} of the ${count(s)} set-ups but only ${count(hours[top] as number)} of the ${count(h)} hours, so one rate charges it ${rupees(answer)} too little.`,
      correct: which(top, answer),
      errors,
    };
  }, 4000),
  check: (q) => {
    const row = (l: string) => [1, 2, 3].map((c) => val(q, l, c));
    const [s, h] = [row('Set-ups'), row('Machine hours')];
    const cost = amounts(q)[0] ?? NaN;
    const short = s.map((x, i) => (cost * x) / sum(s) - (cost * (h[i] as number)) / sum(h));
    const top = short.indexOf(Math.max(...short));
    return which(top, short[top] as number);
  },
});

export const figureTemplates: Template[] = [
  rateFromShares, overheadPerUnit, twoFixedPools, setupsBack, inspections, costWithBatches, sharesAndBatches, firstStage, largerRuns, gap, abcProfit, mostUndercharged,
].map((t) => twoMarks(t) as Template);
