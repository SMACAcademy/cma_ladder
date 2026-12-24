/** C30.d1 and C30.d2: product cost by one rate and by activities; runs to be counted, with a resource shared among activities first. */
import { activityCharges } from '@/engine/costing/abc';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { exact, grab, search, statement, sum } from './C30.kit';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C30');
type Three = [number, number, number];
const three = (f: (i: 0 | 1 | 2) => number): Three => [f(0), f(1), f(2)];
const P = ['P', 'Q', 'R'] as const;

// ---------------------------------------------------------------- d1

function buildCompare(rng: Rng): DeskSheet | null {
  const c = search(6000, () => {
    const k: Three = [rng.pick([8, 10, 12]), rng.pick([3, 4, 5]), 1];
    const units = three((i) => 1000 * k[i]);
    const hours = three(() => rng.int(1, 4));
    const machine = rng.int(5, 15);
    const setups: Three = [k[0], k[1] * rng.int(1, 3), rng.int(6, 16)];
    const orders: Three = [k[0] * 2, k[1] * 2 * rng.int(1, 3), 2 * rng.int(8, 20)];
    const [setupRate, orderRate] = [1000 * rng.int(2, 9), 500 * rng.int(1, 5)];
    const pools = [
      { cost: machine * sum(units.map((u, i) => u * (hours[i] as number))), use: units.map((u, i) => u * (hours[i] as number)) },
      { cost: setupRate * sum(setups), use: setups },
      { cost: orderRate * sum(orders), use: orders },
    ];
    const total = sum(pools.map((p) => p.cost));
    const all = sum(pools[0]!.use);
    const rate = total / all;
    const each = activityCharges(pools).map((x, i) => x / (units[i] as number)) as Three;
    if (!clean(rate, ...each) || each[2] < 1.5 * rate * hours[2] || new Set(hours).size < 2 || pools[0]!.use[0]! <= 0.5 * all) return null;
    return { units, hours, machine, setups, orders, setupRate, orderRate, pools, total, all, rate, each };
  });
  if (c === null) return null;
  const { units, hours, machine, setups, orders, setupRate, orderRate, pools, total, all, rate, each } = c;
  const material = three(() => 5 * rng.int(8, 40));
  const labour = three(() => 5 * rng.int(4, 20));
  const prime = three((i) => material[i] + labour[i]);
  const old = three((i) => prime[i] + rate * hours[i]);
  const cost = three((i) => prime[i] + each[i]);
  const charged = three((i) => each[i] * units[i]);
  if (each[0] >= rate * hours[0]) return null;
  const firm = pickFirm(rng);
  const row = (label: string, xs: Three, f: (n: number) => string = inr): string[] => [label, ...xs.map(f)];

  return {
    prompt: {
      text: `${firm} makes three products and charges all production overhead at one rate per machine hour. A study of its activities gives the second table.\n\n(a) Find the cost per unit of each product under the present method.\n(b) Find the cost per unit of each product under activity based costing.\n(c) Compare the two sets of costs, and explain the change for P and for R. What should the firm look at next?`,
      tables: [
        {
          head: ['Per month', ...P],
          rows: [
            row('Units made', units, num),
            row('Direct material per unit', material),
            row('Direct labour per unit', labour),
            row('Machine hours per unit', hours, String),
          ],
        },
        {
          head: ['Activity', 'Cost', 'Driver', ...P],
          rows: [
            ['Machining', inr(pools[0]!.cost), 'Machine hours', ...pools[0]!.use.map(num)],
            ['Setting up', inr(pools[1]!.cost), 'Set-ups', ...setups.map(num)],
            ['Buying materials', inr(pools[2]!.cost), 'Purchase orders', ...orders.map(num)],
          ],
        },
      ],
    },
    conventions: ['These three activities make up the whole of the production overhead.'],
    checkpoints: [
      exact('rate', 'Present overhead rate per machine hour', rate, 'All the overhead ÷ all the machine hours.'),
      exact('oldR', 'Cost per unit of R, present method', old[2], 'Prime cost + machine hours per unit × the single rate.', (own) => prime[2] + (own.rate ?? 0) * hours[2]),
      exact('chargedR', 'Total overhead of R under activity based costing', charged[2], 'Each driver rate × what R uses of the driver, added up.'),
      exact('newR', 'Cost per unit of R, activity based', cost[2], 'Prime cost + overhead of R ÷ units of R.', (own) => prime[2] + (own.chargedR ?? 0) / units[2]),
      exact('newP', 'Cost per unit of P, activity based', cost[0], 'Work P in the same way as R, over its own units.'),
      exact('newQ', 'Cost per unit of Q, activity based', cost[1], 'The overhead left after P and R belongs to Q.'),
    ],
    answer: [
      {
        text: `**(a) Present method**\nTotal overhead: ${pools.map((p) => inr(p.cost)).join(' + ')} = ${inr(total)}. Machine hours: ${pools[0]!.use.map(num).join(' + ')} = ${num(all)}. Rate: ${inr(total)} ÷ ${num(all)} = ${inr(rate)} an hour.`,
        tables: [
          statement('Cost per unit, present method', [...P.map((p) => `${p} (₹)`)], [
            ['Direct material', ...material],
            ['Direct labour', ...labour],
            [`Overhead at ${inr(rate)} an hour`, ...hours.map((h) => h * rate)],
            ['**Cost per unit**', ...old],
          ]),
        ],
      },
      {
        text: `**(b) Activity based costing**\nDriver rates: machining ${inr(machine)} an hour; setting up ${inr(pools[1]!.cost)} ÷ ${num(sum(setups))} = ${inr(setupRate)} a set-up; buying ${inr(pools[2]!.cost)} ÷ ${num(sum(orders))} = ${inr(orderRate)} an order.`,
        tables: [
          statement('Overhead charged to each product', [...P.map((p) => `${p} (₹)`)], [
            ['Machining', ...pools[0]!.use.map((u) => u * machine)],
            ['Setting up', ...setups.map((s) => s * setupRate)],
            ['Buying materials', ...orders.map((o) => o * orderRate)],
            ['**Total overhead**', ...charged],
            ['Units', ...units],
          ]),
          statement('Cost per unit, activity based', [...P.map((p) => `${p} (₹)`)], [
            ['Direct material', ...material],
            ['Direct labour', ...labour],
            ['Overhead', ...each],
            ['**Cost per unit**', ...cost],
          ]),
        ],
      },
      {
        text: '**(c) Comparison**',
        tables: [
          statement('Change in cost per unit', [...P.map((p) => `${p} (₹)`)], [
            ['Activity based', ...cost],
            ['Present method', ...old],
            ['**Rise or (fall)**', ...three((i) => cost[i] - old[i])],
          ]),
        ],
      },
      {
        text: [
          `1. P is made in the largest numbers. It has most of the machine hours, so the single rate loads it with set-up and buying costs that the other products cause. Its cost falls by ${inr(old[0] - cost[0])}.`,
          `2. R is made in small numbers but needs ${setups[2]} set-ups and ${orders[2]} purchase orders. The single rate hides this, and its cost rises by ${inr(cost[2] - old[2])}.`,
          '3. The total overhead has not changed. The firm should look again at the prices of P and R, and at ways to make R in larger runs with fewer orders.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Single rate of ${inr(rate)} an hour`),
      step(1, `Costs per unit of ${old.map((x) => inr(x)).join(', ')} under the present method`),
      step(1, `Driver rates of ${inr(setupRate)} a set-up and ${inr(orderRate)} an order, besides ${inr(machine)} a machine hour`),
      step(1, `Overhead charged to each product by its own use of the activities: ${charged.map((x) => inr(x)).join(', ')}`),
      step(1, `Costs per unit of ${cost.map((x) => inr(x)).join(', ')} under activity based costing`),
      step(1, 'Explains that one rate loads the high-volume P with cost caused by R'),
      step(1, 'Next step: prices, run sizes or the number of orders, with no claim that total cost has fallen'),
    ],
    watch: [
      'Divide the overhead of a product by its **own** units, and only at the end.',
      'Machining stays in the activity based cost. Only its rate changes, because set-ups and orders no longer ride on it.',
      'Check: the overhead charged to the three products must add up to the total.',
    ],
  };
}

function verifyCompare(s: DeskSheet): boolean {
  const f = (l: string, c: number) => figure(s, l, c);
  const cols = [1, 2, 3] as const;
  const acts = ['Machining', 'Setting up', 'Buying materials'];
  const total = sum(acts.map((a) => f(a, 1)));
  const hours = sum(cols.map((c) => f('Units made', c) * f('Machine hours per unit', c)));
  const prime = (c: number) => f('Direct material per unit', c) + f('Direct labour per unit', c);
  const drawn = (c: number) => sum(acts.map((a) => (f(a, 1) * f(a, c + 2)) / sum(cols.map((k) => f(a, k + 2)))));
  const cost = (c: number) => prime(c) + drawn(c) / f('Units made', c);
  return agrees(s, { rate: total / hours, oldR: prime(3) + (total / hours) * f('Machine hours per unit', 3), chargedR: drawn(3), newR: cost(3), newP: cost(1), newQ: cost(2) });
}

// ---------------------------------------------------------------- d2

function buildRuns(rng: Rng): DeskSheet | null {
  const run = rng.pick([20, 40, 50]);
  const lot = rng.pick([10, 20].filter((x) => x < run));
  const runs = three(() => rng.int(8, 30));
  const reqs: Three = rng.shuffle([1, 2, 3, 4]).slice(0, 3) as Three;
  const units = three((i) => run * runs[i]);
  const allRuns = sum(runs);
  const allReqs = sum(runs.map((r, i) => r * (reqs[i] as number)));
  const [setRate, storeRate, checkRate] = [run * rng.int(8, 30), run * rng.int(2, 8), run * rng.int(4, 15)];
  const sendRate = lot * rng.int(2, 9);
  const ratio = rng.shuffle([2, 3, 4, 5]).slice(0, 3) as Three;
  const part = 500 * rng.int(4, 24);
  const upkeep = part * sum(ratio);
  const own = [setRate * allRuns - ratio[0] * part, storeRate * allReqs - ratio[1] * part, checkRate * allRuns - ratio[2] * part] as Three;
  const lots = sum(units) / lot;
  if (new Set(runs).size < 3 || own.some((x) => x < 4000) || upkeep < 10_000) return null;
  const prime = three(() => rng.int(80, 320));
  const over = three((i) => (setRate + checkRate + reqs[i] * storeRate) / run + sendRate / lot);
  const cost = three((i) => prime[i] + over[i]);
  if (!clean(...cost, ...own)) return null;
  const pool = own[0] + ratio[0] * part;
  const firm = pickFirm(rng);
  const all = sum(ratio);
  const send = sendRate * lots;

  return {
    prompt: {
      text: `${firm} makes three similar products on the same machines, in runs of ${run} units. They are sent to customers in lots of ${lot} units. Machine upkeep is first shared among setting up, stores and inspection in the ratio ${ratio.join(' : ')}.\n\n(a) Find the cost of each activity after sharing the upkeep, and the rate for each driver.\n(b) Prepare a statement of the cost per unit of each product under activity based costing.\n(c) Which level of activity does the set-up cost belong to? What would happen to it per unit if the firm made runs of ${2 * run} units?`,
      tables: [
        {
          head: ['Per month', ...P],
          rows: [
            ['Units made and sold', ...units.map(num)],
            ['Prime cost per unit', ...prime.map((x) => inr(x))],
            ['Stores requisitions for each run', ...reqs.map(String)],
          ],
        },
        {
          head: ['Overhead', 'Amount', 'Driver'],
          rows: [
            ['Machine upkeep', inr(upkeep), 'Shared among the next three'],
            ['Setting up', inr(own[0]), 'Production runs'],
            ['Stores', inr(own[1]), 'Requisitions'],
            ['Inspection', inr(own[2]), 'Production runs'],
            ['Dispatch', inr(send), 'Lots sent out'],
          ],
        },
      ],
    },
    conventions: ['There is no opening or closing stock.', 'The cost of a run does not depend on the number of units in it.'],
    checkpoints: [
      exact('pool', 'Set-up cost with its share of upkeep', pool, 'Own cost + share of machine upkeep in the ratio given.'),
      exact('perRun', 'Set-up cost of one run', setRate, 'Set-up pool ÷ the runs of all three products.', (o) => (o.pool ?? 0) / allRuns),
      exact('perReq', 'Stores cost of one requisition', storeRate, 'Count the requisitions: runs × requisitions for each run, for all three products.'),
      exact('p', 'Cost per unit of P', cost[0], 'Spread the costs of a run over a run, and the cost of a lot over a lot.', (o) => prime[0] + ((o.perRun ?? 0) + checkRate + reqs[0] * (o.perReq ?? 0)) / run + sendRate / lot),
      exact('q', 'Cost per unit of Q', cost[1], 'As for P, with the requisitions of Q.', (o) => prime[1] + ((o.perRun ?? 0) + checkRate + reqs[1] * (o.perReq ?? 0)) / run + sendRate / lot),
      exact('r', 'Cost per unit of R', cost[2], 'As for P, with the requisitions of R.', (o) => prime[2] + ((o.perRun ?? 0) + checkRate + reqs[2] * (o.perReq ?? 0)) / run + sendRate / lot),
    ],
    answer: [
      {
        text: `**(a) Activity costs and rates**\nUpkeep has ${ratio.join(' + ')} = ${all} parts: ${inr(upkeep)} ÷ ${all} = ${inr(part)} a part.`,
        tables: [
          statement('Cost of each activity', ['Setting up (₹)', 'Stores (₹)', 'Inspection (₹)', 'Dispatch (₹)'], [
            ['Own cost', ...own, send],
            [`Machine upkeep, ${ratio.join(' : ')}`, ...ratio.map((x) => x * part), null],
            ['**Total**', pool, own[1] + ratio[1] * part, own[2] + ratio[2] * part, send],
            ['Quantity of driver', allRuns, allReqs, allRuns, lots],
            ['**Rate for each driver**', setRate, storeRate, checkRate, sendRate],
          ]),
          statement('Drivers counted', [...P, 'Total'], [
            [`Runs (units ÷ ${run})`, ...runs, allRuns],
            ['Requisitions (runs × requisitions for each)', ...runs.map((r, i) => r * (reqs[i] as number)), allReqs],
            [`Lots (units ÷ ${lot})`, ...units.map((u) => u / lot), lots],
          ]),
        ],
      },
      {
        text: `**(b) Cost per unit**\nFor P, for example, setting up is ${runs[0]} runs × ${inr(setRate)} ÷ ${num(units[0])} units = ${inr(setRate / run)}, which is the same as ${inr(setRate)} ÷ ${run}.`,
        tables: [
          statement('Cost per unit, activity based', [...P.map((p) => `${p} (₹)`)], [
            ['Prime cost', ...prime],
            ['Setting up', ...three(() => setRate / run)],
            ['Stores', ...three((i) => (reqs[i] * storeRate) / run)],
            ['Inspection', ...three(() => checkRate / run)],
            ['Dispatch', ...three(() => sendRate / lot)],
            ['**Cost per unit**', ...cost],
          ]),
        ],
      },
      { text: `**(c) Level of the activity**\nSetting up is a **batch-level** activity: it is done once for each run, whatever its size. In runs of ${2 * run} units the same ${inr(setRate)} would be spread over twice as many units, so set-up cost per unit would halve, from ${inr(setRate / run)}. The firm would also carry larger stocks, which have a cost of their own.` },
    ],
    guide: [
      step(1, `Upkeep of ${inr(upkeep)} shared as ${ratio.map((x) => inr(x * part)).join(', ')} before any rate is worked out`),
      step(1, `Drivers counted: ${allRuns} runs, ${allReqs} requisitions and ${num(lots)} lots`),
      step(1, `Rates of ${inr(setRate)} a set-up, ${inr(storeRate)} a requisition, ${inr(checkRate)} an inspection and ${inr(sendRate)} a lot`),
      step(1, 'Stores charged by the requisitions of each product, not equally'),
      step(1, 'Costs of a run spread over a run, and those of a lot over a lot'),
      step(1, `Costs per unit of ${cost.map((x) => inr(x)).join(', ')}`),
      step(1, 'Names the batch level, and says that set-up cost per unit would halve'),
    ],
    watch: [
      `Share the upkeep in parts of ${all}, and do it **before** working out the rates.`,
      'The drivers are not given. Count the runs, requisitions and lots from the units.',
      `A run has ${run} units but a lot only ${lot}. Do not mix the two.`,
    ],
  };
}

function verifyRuns(s: DeskSheet): boolean {
  const f = (l: string, c = 1) => figure(s, l, c);
  const [run, lot] = [grab(s, /runs of ([\d,]+) units/), grab(s, /lots of ([\d,]+) units/)];
  const m = /ratio (\d+) : (\d+) : (\d+)/.exec(s.prompt.text);
  const [a, b, c] = [1, 2, 3].map((i) => Number(m?.[i])) as [number, number, number];
  const share = (x: number) => (f('Machine upkeep') * x) / (a + b + c);
  const cols = [1, 2, 3];
  const units = cols.map((i) => f('Units made and sold', i));
  const runs = units.map((u) => u / run);
  const req = runs.map((r, i) => r * f('Stores requisitions for each run', i + 1));
  const pool = f('Setting up') + share(a);
  const stores = (f('Stores') + share(b)) / sum(req);
  // Whole charges for a month, then per unit.
  const cost = (i: number) => {
    const r = runs[i] as number;
    const month = ((pool + f('Inspection') + share(c)) * r) / sum(runs) + stores * (req[i] as number) + (f('Dispatch') * (units[i] as number)) / sum(units);
    return f('Prime cost per unit', i + 1) + month / (units[i] as number);
  };
  return lot < run && agrees(s, { pool, perRun: pool / sum(runs), perReq: stores, p: cost(0), q: cost(1), r: cost(2) });
}

export const compareUnit = unitOf(1, 'One rate and activity rates for three products', 'Cost per unit under both methods, with a comparison', { build: buildCompare, verify: verifyCompare });
export const runsUnit = unitOf(2, 'Counting runs, requisitions and lots', 'Activity pools after sharing upkeep, driver rates and cost per unit', { build: buildRuns, verify: verifyRuns });
