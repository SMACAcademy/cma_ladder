/**
 * C02 figure templates: notional cost (c1), the cost of serving a customer (c2), a centre's cost for
 * each unit (c3), profit and investment centres (c4), composite units (c5), cost driver rates (c6)
 * and apportionment (c7). `verify` works each figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  RUPEES,
  amounts,
  computedTextTemplate,
  count,
  err,
  figureTemplate,
  grab,
  money,
  pickFirm,
  pickMonth,
  rupees,
  val,
} from './costing.shared';

// ---------------------------------------------------------------- c1

export const notionalCostTemplate = figureTemplate({
  id: 'C02.cost-with-notional-rent',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const [mat, wages, other] = [rng.step(60000, 180000, 1000), rng.step(30000, 90000, 1000), rng.step(8000, 25000, 1000)];
    const rent = rng.step(12000, 40000, 1000);
    const actual = mat + wages + other;
    return {
      text: `${f} has its own building, so it pays no rent. A similar building would cost ${rupees(rent)} a month to rent. The costs paid in ${m} are shown below. What is the total cost of the month if notional rent is included?`,
      tables: [money([['Material used', mat], ['Wages', wages], ['Other expenses', other]])],
      hints: ['Notional rent is charged although no cash is paid.'],
      working: [
        { title: 'Costs paid', text: `${rupees(mat)} + ${rupees(wages)} + ${rupees(other)} = ${rupees(actual)}` },
        { title: 'With notional rent', text: `${rupees(actual)} + ${rupees(rent)} = ${rupees(actual + rent)}` },
      ],
      explanation: `Notional rent makes the cost comparable with that of a firm that pays rent. The total is ${rupees(actual + rent)}.`,
      answer: actual + rent,
      errors: [
        err(actual, 'Left out the notional rent because no cash is paid.', 'The question asks for the cost with notional rent.', true),
        err(actual - rent, 'Deducted the notional rent as a saving.', 'Using the building means giving up its rent, which is a cost.'),
        err(mat + wages + rent, 'Left out the other expenses.', 'They are part of the cost of the month.'),
      ],
    };
  },
  check: (q) => val(q, 'Material used') + val(q, 'Wages') + val(q, 'Other expenses') + (amounts(q)[0] ?? NaN),
});

export const economicProfitTemplate = figureTemplate({
  id: 'C02.profit-after-opportunity-cost',
  conceptId: 'c1',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const sales = rng.step(900000, 1600000, 10000);
    const rent = rng.step(60000, 180000, 5000);
    const salary = rng.step(180000, 360000, 10000);
    const left = rng.step(100000, 300000, 5000);
    const paid = sales - rent - salary - left;
    const who = rng.pick(['Meera', 'Arjun', 'Farida', 'Joseph', 'Lakshmi', 'Gurpreet']);
    const shop = rng.pick(['a bakery', 'a tailoring shop', 'a printing press', 'a repair workshop', 'a pottery studio']);
    if (paid < sales * 0.35) return null;
    return {
      text: `${who} runs ${shop} in a building that ${who} owns. The year’s sales were ${rupees(sales)} and the costs paid were ${rupees(paid)}. The building could have been let for ${rupees(rent)} a year, and ${who} gave up a job paying ${rupees(salary)} a year. What is left after charging the costs paid and the two opportunity costs?`,
      hints: ['An opportunity cost is the income given up.', 'Two incomes have been given up here.'],
      working: [
        { title: 'After costs paid', text: `${rupees(sales)} - ${rupees(paid)} = ${rupees(sales - paid)}` },
        { title: 'Income given up', text: `${rupees(rent)} + ${rupees(salary)} = ${rupees(rent + salary)}` },
        { title: 'What is left', text: `${rupees(sales - paid)} - ${rupees(rent + salary)} = ${rupees(left)}` },
      ],
      explanation: `The books show ${rupees(sales - paid)}, but the business also cost ${who} the rent and the salary given up. It is better than the alternatives by ${rupees(left)}.`,
      answer: left,
      errors: [
        err(left + salary, 'Left out the salary given up.', 'The owner’s time has an alternative use, so its value is a cost.', true),
        err(left + rent, 'Left out the rent given up.', 'The building has an alternative use, so its rent is a cost.'),
        err(sales - paid, 'Charged only the costs paid.', 'Income given up is a cost when the alternatives are compared.'),
        err(rent + salary, 'Gave the income given up.', 'That is a cost to be charged, not what is left after it.'),
      ],
    };
  },
  check(q) {
    const [sales = NaN, paid = NaN, rent = NaN, salary = NaN] = amounts(q);
    return sales - paid - rent - salary;
  },
});

// ---------------------------------------------------------------- c2

export const customerCostTemplate = figureTemplate({
  id: 'C02.cost-of-serving-a-customer',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [orders, trips] = [rng.int(8, 40), rng.int(5, 30)];
    const [perOrder, perTrip] = [rng.step(60, 240, 10), rng.step(150, 600, 25)];
    if (orders === trips) return null;
    const answer = orders * perOrder + trips * perTrip;
    return {
      text: `${f} treats each customer as a cost object. Handling an order costs ${rupees(perOrder)} and making a delivery costs ${rupees(perTrip)}. In a year one customer places ${orders} orders and takes ${trips} deliveries. What does it cost to serve this customer?`,
      hints: ['Take the orders and the deliveries one at a time.'],
      working: [
        { title: 'Orders', text: `${orders} × ${rupees(perOrder)} = ${rupees(orders * perOrder)}` },
        { title: 'Deliveries', text: `${trips} × ${rupees(perTrip)} = ${rupees(trips * perTrip)}` },
        { title: 'Total', text: `${rupees(orders * perOrder)} + ${rupees(trips * perTrip)} = ${rupees(answer)}` },
      ],
      explanation: `The customer is the thing being costed. Orders and deliveries cause the cost: ${rupees(answer)} in all.`,
      answer,
      errors: [
        err(orders * perTrip + trips * perOrder, 'Exchanged the two rates.', 'Orders are charged at the rate for orders, and deliveries at the rate for deliveries.', true),
        err((orders + trips) * (perOrder + perTrip), 'Multiplied all the events by both rates together.', 'Each rate applies only to its own events.'),
        err(orders * perOrder, 'Left out the deliveries.', 'Deliveries also cost money for this customer.'),
        err(trips * perTrip, 'Left out the orders.', 'Handling orders also costs money for this customer.'),
      ],
    };
  },
  check(q) {
    const [a = NaN, b = NaN] = amounts(q);
    return a * grab(q, /places (\d+) orders/) + b * grab(q, /takes (\d+) deliveries/);
  },
});

// ---------------------------------------------------------------- c3

const SHOPS = ['paint shop', 'welding shop', 'packing section', 'finishing section', 'moulding shop', 'polishing section'] as const;

export const centreUnitCostTemplate = figureTemplate({
  id: 'C02.centre-cost-per-unit',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [shop, m] = [rng.pick(SHOPS), pickMonth(rng)];
    const units = rng.step(500, 4000, 100);
    const [w, s, p] = [rng.int(6, 20), rng.int(3, 12), rng.int(2, 9)];
    const total = w + s + p;
    return {
      text: `The ${shop} is a cost centre. In ${m}, ${count(units)} articles passed through it, and the costs below were collected for it. What is the cost of the ${shop} for each article?`,
      tables: [money([['Wages', w * units], ['Stores used', s * units], ['Power', p * units]], ['Cost of the centre', 'Amount'])],
      hints: ['Add the costs of the centre, then divide by the articles.'],
      working: [
        { title: 'Cost of the centre', text: `${rupees(w * units)} + ${rupees(s * units)} + ${rupees(p * units)} = ${rupees(total * units)}` },
        { title: 'For each article', text: `${rupees(total * units)} ÷ ${count(units)} = ${rupees(total)}` },
      ],
      explanation: `Costs are collected for the centre and then divided over its output: ${rupees(total)} an article.`,
      answer: total,
      errors: [
        err(w, 'Took the wages alone.', 'All the costs collected for the centre count.', true),
        err(w + s, 'Left out the power.', 'Power is a cost of the centre too.'),
        err(w + p, 'Left out the stores used.', 'Stores used are a cost of the centre too.'),
        err(s + p, 'Left out the wages.', 'Wages are a cost of the centre too.'),
      ],
    };
  },
  check: (q) => (val(q, 'Wages') + val(q, 'Stores used') + val(q, 'Power')) / grab(q, /, ([\d,]+) articles/),
});

// ---------------------------------------------------------------- c4

export const profitCentreTemplate = figureTemplate({
  id: 'C02.result-of-a-profit-centre',
  conceptId: 'c4',
  difficulty: 'medium',
  version: 2,
  format: RUPEES,
  build(rng) {
    const town = rng.pick(['Nashik', 'Mysuru', 'Cuttack', 'Kota', 'Salem', 'Guntur', 'Jalandhar', 'Siliguri']);
    const own = [rng.step(300000, 600000, 5000), rng.step(60000, 140000, 5000)] as const;
    const result = rng.step(60000, 180000, 5000);
    const head = rng.step(20000, 55000, 5000);
    const sales = own[0] + own[1] + result;
    return {
      text: `The ${town} branch is a profit centre. Its manager is judged only on revenue and on costs that the branch controls. The head office expenses charged to the branch are fixed by the head office. On what profit is the manager judged?`,
      tables: [money([['Sales of the branch', sales], ['Cost of goods bought and sold by the branch', own[0]], ['Wages and running costs of the branch', own[1]], ['Share of head office expenses', head]])],
      hints: ['Which of the costs can the branch manager influence?'],
      working: [
        { title: 'Costs the branch controls', text: `${rupees(own[0])} + ${rupees(own[1])} = ${rupees(own[0] + own[1])}` },
        { title: 'Result', text: `${rupees(sales)} - ${rupees(own[0] + own[1])} = ${rupees(result)}` },
      ],
      explanation: `A manager should answer for what the manager controls. Without the share of head office expenses the result is ${rupees(result)}.`,
      answer: result,
      errors: [
        err(result - head, 'Charged the manager with the share of head office expenses.', 'The branch does not control them, so the manager is not judged on them.', true),
        err(result + head, 'Added the head office expenses to the profit.', 'They are simply left out; they are not income.'),
        err(sales - own[0], 'Left out the wages and running costs.', 'The branch controls these, so they count.'),
      ],
    };
  },
  check: (q) => val(q, 'Sales of the branch') - val(q, 'Cost of goods bought and sold by the branch') - val(q, 'Wages and running costs of the branch'),
});

export const returnOnCapitalTemplate = computedTextTemplate({
  id: 'C02.compare-investment-centres',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [ra, rb] = [rng.int(9, 24), rng.int(9, 24)];
    const [ca, cb] = [rng.step(800000, 1800000, 100000), rng.step(2200000, 4500000, 100000)];
    const [pa, pb] = [(ra * ca) / 100, (rb * cb) / 100];
    // North earns less in rupees, but in most seeds more for each rupee of capital.
    if (ra === rb || pa >= pb || (ra < rb && rng.bool(0.7))) return null;
    const text = (name: string, x: number) => `${name}, with a return of ${x}%`;
    const [best, r1, other, r2] = ra > rb ? (['North', ra, 'South', rb] as const) : (['South', rb, 'North', ra] as const);
    return {
      text: 'Two divisions of a company are investment centres. Their results for the year are shown below. Which division has done better as an investment centre?',
      tables: [table(['Division', 'Profit', 'Capital used'], [['North', rupees(pa), rupees(ca)], ['South', rupees(pb), rupees(cb)]])],
      conventions: ['Return = profit as a percentage of capital used.'],
      hints: ['Relate each profit to the capital used to earn it.'],
      working: [
        { title: 'North', text: `${rupees(pa)} ÷ ${rupees(ca)} × 100 = ${ra}%` },
        { title: 'South', text: `${rupees(pb)} ÷ ${rupees(cb)} × 100 = ${rb}%` },
      ],
      explanation: `An investment centre is judged by profit in relation to capital. ${best} earns ${r1}% against ${r2}% for ${other}.`,
      correct: text(best, r1),
      errors: [
        err(text(other, r2), 'Chose the division with the lower return.', `${best} earns more for each ₹ 100 of capital.`, true),
        err(text(best, r2), 'Named the right division but gave the return of the other.', `The return of ${best} is ${r1}%.`),
        err(text(other, r1), 'Exchanged the two returns.', `The return of ${r1}% belongs to ${best}.`),
      ],
    };
  },
  check(q) {
    const [a, b] = ['North', 'South'].map((d) => (val(q, d, 1) * 100) / val(q, d, 2)) as [number, number];
    return a > b ? `North, with a return of ${Math.round(a)}%` : `South, with a return of ${Math.round(b)}%`;
  },
});

// ---------------------------------------------------------------- c5

export const tonneKilometreTemplate = figureTemplate({
  id: 'C02.cost-per-tonne-kilometre',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [t1, t2] = [rng.int(4, 12), rng.int(4, 12)];
    const [k1, k2] = [rng.step(50, 300, 10), rng.step(50, 300, 10)];
    if (t1 === t2 || k1 === k2) return null;
    const tk = t1 * k1 + t2 * k2;
    const rate = rng.int(5, 18);
    const wrongTk = (t1 + t2) * (k1 + k2);
    const cost = rate * tk;
    return {
      text: `A lorry makes the two trips shown below at a total cost of ${rupees(cost)}. What is the cost for each tonne-kilometre?`,
      tables: [table(['Trip', 'Load', 'Distance'], [['First', `${t1} tonnes`, `${k1} km`], ['Second', `${t2} tonnes`, `${k2} km`]])],
      conventions: ['Tonne-kilometres are found trip by trip: load × distance. The lorry returns empty, and the empty run is not counted.'],
      hints: ['Multiply load and distance for each trip before adding.'],
      working: [
        { title: 'Tonne-kilometres', text: `${t1} × ${k1} + ${t2} × ${k2} = ${count(tk)}` },
        { title: 'Cost for each', text: `${rupees(cost)} ÷ ${count(tk)} = ${rupees(rate)}` },
      ],
      explanation: `The composite unit counts weight and distance together: ${count(tk)} tonne-kilometres at ${rupees(rate)} each.`,
      answer: rate,
      errors: [
        err(cost / wrongTk, 'Multiplied the total load by the total distance.', 'No load was carried over the whole distance; each trip has its own product.', true),
        err(cost / (k1 + k2), 'Divided by the kilometres alone.', 'That is the cost per kilometre, whatever the load.'),
        err(cost / (t1 * k1), 'Counted the first trip only.', 'The cost covers both trips.'),
        err(cost / (t2 * k2), 'Counted the second trip only.', 'The cost covers both trips.'),
      ],
    };
  },
  check(q) {
    const tk = val(q, 'First', 1) * val(q, 'First', 2) + val(q, 'Second', 1) * val(q, 'Second', 2);
    return (amounts(q)[0] ?? NaN) / tk;
  },
});

export const roomDayTemplate = figureTemplate({
  id: 'C02.cost-per-room-day',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rooms = rng.pick([20, 25, 40, 50, 60, 80]);
    const occupancy = rng.pick([60, 70, 75, 80, 90]);
    const variable = rng.step(100, 400, 10);
    const days = (rooms * 30 * occupancy) / 100;
    const share = rng.step(280, 900, 20);
    const fixed = share * days;
    if (!Number.isInteger(days)) return null;
    return {
      text: `A hotel has ${rooms} rooms, of which ${occupancy}% are occupied on average. In a month of 30 days its fixed costs are ${rupees(fixed)}. Each room occupied for a day also costs ${rupees(variable)} in cleaning and supplies. What is the total cost for each occupied room-day?`,
      hints: ['How many rooms are occupied on an average day, and for how many days?', 'Spread the fixed costs over the occupied room-days, then add the cost of each.'],
      working: [
        { title: 'Occupied room-days', text: `${rooms} × ${occupancy}% × 30 = ${count(days)}` },
        { title: 'Fixed cost for each', text: `${rupees(fixed)} ÷ ${count(days)} = ${rupees(share)}` },
        { title: 'Total', text: `${rupees(share)} + ${rupees(variable)} = ${rupees(share + variable)}` },
      ],
      explanation: `The month sold ${count(days)} room-days. Each bears ${rupees(share)} of fixed cost and ${rupees(variable)} of its own: ${rupees(share + variable)}.`,
      answer: share + variable,
      errors: [
        err(fixed / (rooms * 30) + variable, 'Spread the fixed costs over all the rooms, empty ones included.', 'Only occupied rooms are sold, so only they can bear the cost.', true),
        err(share, 'Left out the cleaning and supplies.', 'They are part of the cost of each room-day.'),
        err((fixed + variable) / days, 'Added the daily cost of one room to the fixed costs of the month.', 'Cleaning and supplies are incurred again for every room-day.'),
        err(fixed / (rooms * 30), 'Used all the rooms and left out the cleaning and supplies.', 'Both the occupancy and the cost of each room-day matter.'),
      ],
    };
  },
  check(q) {
    const [fixed = NaN, variable = NaN] = amounts(q);
    return fixed / (grab(q, /has (\d+) rooms/) * 30 * (grab(q, /which (\d+)%/) / 100)) + variable;
  },
});

// ---------------------------------------------------------------- c6

const DRIVEN = [
  { cost: 'machine set-up cost', driver: 'set-ups', one: 'set-up' },
  { cost: 'purchasing cost', driver: 'purchase orders', one: 'order' },
  { cost: 'inspection cost', driver: 'inspection hours', one: 'hour' },
  { cost: 'delivery cost', driver: 'deliveries', one: 'delivery' },
  { cost: 'material handling cost', driver: 'material movements', one: 'movement' },
  { cost: 'billing cost', driver: 'sales invoices', one: 'invoice' },
] as const;

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const driverRateTemplate = figureTemplate({
  id: 'C02.cost-driver-rate',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, d, m] = [pickFirm(rng), rng.pick(DRIVEN), pickMonth(rng)];
    const n = rng.step(40, 300, 10);
    const rate = rng.step(120, 900, 20);
    const units = n * rng.pick([2, 3, 4, 5, 6]);
    const hours = n * rng.pick([2, 3, 4, 5, 6, 8]);
    const workers = rng.int(Math.ceil(n / 5), Math.floor(n / 2));
    if (units === hours) return null;
    const cost = n * rate;
    return {
      text: `In ${m} the ${d.cost} of ${f} was ${rupees(cost)}. Its cost driver is the number of ${d.driver}. The figures of the month are shown below. What is the cost driver rate?`,
      tables: [table(['Figures of the month', 'Number'], [[capital(d.driver), count(n)], ['Articles made', count(units)], ['Labour hours worked', count(hours)], ['Workers', count(workers)]])],
      hints: ['Divide the cost by the number of times its cause occurred.'],
      working: [{ title: 'Rate', text: `${rupees(cost)} ÷ ${count(n)} ${d.driver} = ${rupees(rate)} for each ${d.one}` }],
      explanation: `The rate is the cost of the activity divided by its driver: ${rupees(rate)} for each ${d.one}.`,
      answer: rate,
      errors: [
        err(cost / units, 'Divided by the articles made.', `The driver is the number of ${d.driver}, not the output.`, true),
        err(cost / hours, 'Divided by the labour hours.', `The driver is the number of ${d.driver}, not the hours worked.`),
        err(cost / workers, 'Divided by the number of workers.', `The driver is the number of ${d.driver}, not the workers.`),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) / val(q, capital(/number of (.+?)\. The/.exec(q.prompt.text)?.[1] ?? '')),
});

export const twoDriverTemplate = figureTemplate({
  id: 'C02.overhead-by-two-drivers',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [s, i] = [rng.pick([20, 25, 40, 50]), rng.pick([100, 120, 150, 200])];
    const [rs, ri] = [rng.step(400, 1200, 50), rng.step(80, 300, 10)];
    const [ps, pi] = [rng.int(4, Math.floor(s * 0.6)), rng.step(10, Math.floor(i * 0.6), 5)];
    const answer = ps * rs + pi * ri;
    const totalCost = s * rs + i * ri;
    if (ps / s === pi / i) return null;
    return {
      text: `Overheads are charged to products by cost drivers. The figures of the month are shown below. How much overhead is charged to Product K?`,
      tables: [
        table(['Activity', 'Total cost', 'Driver', 'Total', 'Used by Product K'], [
          ['Machine set-up', rupees(s * rs), 'Set-ups', String(s), String(ps)],
          ['Inspection', rupees(i * ri), 'Inspection hours', String(i), String(pi)],
        ]),
      ],
      hints: ['Find a rate for each activity.', 'Charge Product K for what it used of each.'],
      working: [
        { title: 'Set-up', text: `${rupees(s * rs)} ÷ ${s} = ${rupees(rs)} a set-up; ${ps} × ${rupees(rs)} = ${rupees(ps * rs)}` },
        { title: 'Inspection', text: `${rupees(i * ri)} ÷ ${i} = ${rupees(ri)} an hour; ${pi} × ${rupees(ri)} = ${rupees(pi * ri)}` },
        { title: 'Charge', text: `${rupees(ps * rs)} + ${rupees(pi * ri)} = ${rupees(answer)}` },
      ],
      explanation: `Each activity has its own rate. Product K bears ${rupees(answer)} for the set-ups and inspection it caused.`,
      answer,
      errors: [
        err((totalCost * (ps + pi)) / (s + i), 'Added both drivers together and used one rate for all.', 'A set-up and an hour of inspection cost different amounts, so each needs its own rate.', true),
        err(ps * rs, 'Charged the set-ups only.', 'Product K also used inspection.'),
        err(pi * ri, 'Charged the inspection only.', 'Product K also used set-ups.'),
        err((totalCost * ps) / s, 'Shared both costs by set-ups.', 'Inspection cost follows inspection hours, not set-ups.'),
        err((totalCost * pi) / i, 'Shared both costs by inspection hours.', 'Set-up cost follows the number of set-ups, not inspection hours.'),
      ],
    };
  },
  check(q) {
    const part = (a: string) => (val(q, a, 1) / val(q, a, 3)) * val(q, a, 4);
    return part('Machine set-up') + part('Inspection');
  },
});

// ---------------------------------------------------------------- c7

export const apportionRentTemplate = figureTemplate({
  id: 'C02.apportion-by-floor-area',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const area = [0, 1, 2].map(() => rng.step(400, 1600, 100)) as [number, number, number];
    if (new Set(area).size < 3) return null;
    const all = area[0] + area[1] + area[2];
    const per = rng.int(15, 60);
    const staff = [rng.int(10, 45), rng.int(10, 45), rng.int(10, 45)] as const;
    const rent = per * all;
    return {
      text: `The factory rent for the month is ${rupees(rent)}. It is shared between three departments by floor area. How much is charged to the machine shop?`,
      tables: [
        table(['Department', 'Floor area (sq. metres)', 'Workers'], [
          ['Machine shop', count(area[0]), String(staff[0])],
          ['Assembly', count(area[1]), String(staff[1])],
          ['Stores', count(area[2]), String(staff[2])],
        ]),
      ],
      hints: ['Find the total area, then the share of the machine shop.'],
      working: [
        { title: 'Total area', text: `${count(area[0])} + ${count(area[1])} + ${count(area[2])} = ${count(all)} sq. metres` },
        { title: 'Machine shop', text: `${rupees(rent)} × ${count(area[0])} ÷ ${count(all)} = ${rupees(per * area[0])}` },
      ],
      explanation: `Rent is paid for space, so each department bears it in proportion to its area: ${rupees(per * area[0])} for the machine shop.`,
      answer: per * area[0],
      errors: [
        err((rent * staff[0]) / (staff[0] + staff[1] + staff[2]), 'Shared the rent by the number of workers.', 'The basis stated is floor area.', true),
        err(rent / 3, 'Shared the rent equally.', 'The departments do not use equal space.'),
        err((rent * area[0]) / (area[0] + area[1]), 'Left the stores out of the total area.', 'The stores use space too and bear a share.'),
        err(per * (all - area[0]), 'Gave the share of the other two departments.', 'The question asks for the machine shop.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) * val(q, 'Machine shop')) / (val(q, 'Machine shop') + val(q, 'Assembly') + val(q, 'Stores')),
});

export const departmentOverheadTemplate = figureTemplate({
  id: 'C02.allocated-and-apportioned',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b] = [rng.pick([20, 25, 30, 40, 60]), rng.pick([20, 30, 40, 50, 70])];
    if (a === b) return null;
    const own = rng.step(12000, 40000, 1000);
    const rent = rng.step(40000, 120000, 2000);
    const canteen = rng.step(20000, 60000, 2000);
    const answer = own + (rent * a) / 100 + (canteen * b) / 100;
    return {
      text: `The press shop occupies ${a}% of the floor area of a factory and has ${b}% of its workers. The month’s overheads are shown below. What are the total overheads of the press shop?`,
      tables: [money([['Indirect wages of the press shop', own], ['Factory rent', rent], ['Canteen expenses', canteen]], ['Overhead', 'Amount'])],
      conventions: ['Rent is apportioned by floor area and canteen expenses by the number of workers.'],
      hints: ['One of the three items belongs wholly to the press shop.'],
      working: [
        { title: 'Allocated', text: `Indirect wages ${rupees(own)}, all for the press shop` },
        { title: 'Apportioned', text: `Rent ${a}% of ${rupees(rent)} = ${rupees((rent * a) / 100)}; canteen ${b}% of ${rupees(canteen)} = ${rupees((canteen * b) / 100)}` },
        { title: 'Total', text: `${rupees(own)} + ${rupees((rent * a) / 100)} + ${rupees((canteen * b) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `The shop’s own wages are allocated in full, and it takes its share of the two common costs: ${rupees(answer)}.`,
      answer,
      errors: [
        err(own + (rent * b) / 100 + (canteen * a) / 100, 'Exchanged the two bases.', 'Rent follows floor area; canteen expenses follow the number of workers.', true),
        err(((own + rent) * a) / 100 + (canteen * b) / 100, 'Apportioned the press shop’s own wages.', 'They belong wholly to the press shop, so the full amount is allocated.'),
        err((rent * a) / 100 + (canteen * b) / 100, 'Left out the allocated wages.', 'The shop’s own indirect wages are part of its overheads.'),
        err(own + ((rent + canteen) * a) / 100, 'Used floor area for the canteen as well.', 'Canteen expenses follow the number of workers.'),
      ],
    };
  },
  check: (q) =>
    val(q, 'Indirect wages of the press shop') +
    (val(q, 'Factory rent') * grab(q, /occupies (\d+)%/) + val(q, 'Canteen expenses') * grab(q, /has (\d+)%/)) / 100,
});

export const figureTemplates: Template[] = [
  notionalCostTemplate,
  economicProfitTemplate,
  customerCostTemplate,
  centreUnitCostTemplate,
  profitCentreTemplate,
  returnOnCapitalTemplate,
  tonneKilometreTemplate,
  roomDayTemplate,
  driverRateTemplate,
  twoDriverTemplate,
  apportionRentTemplate,
  departmentOverheadTemplate,
] as Template[];
