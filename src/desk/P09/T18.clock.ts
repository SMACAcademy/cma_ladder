/** T18.d3 and T18.d4: a counter worked by the clock, and two stock rules over the same eight days. */
import { counterRun, drawn, stockCost, stockRun, type StockDay } from '@/engine/operations/simulation';
import type { Rng } from '@/generators/rng';
import { SHARING, chanceTable, drawChances, cap, drawNumbers, plain } from '@/generators/T/T18.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { grab, plainCheck, rupeeCheck } from './T16.kit';
import { add, drawAgain, plus, rangeTable, tallNumbers, valuesOf } from './T18.kit';

const unitOf = unitsFor('T18');

// ---------------------------------------------------------------- d3: a counter

const DESKS = [
  { place: 'The enquiry desk of Suraksha Insurance', who: 'callers', one: 'caller', server: 'clerk' },
  { place: 'The key counter of Ratna Hostel', who: 'guests', one: 'guest', server: 'porter' },
  { place: 'The test room of Jeevan Clinic', who: 'patients', one: 'patient', server: 'nurse' },
  { place: 'The gate of Pampa Warehouse', who: 'vans', one: 'van', server: 'guard' },
  { place: 'The return desk of Vidya Library', who: 'readers', one: 'reader', server: 'assistant' },
] as const;
const PEOPLE = 7;
const r1 = (x: number) => plain(Math.round(x * 10) / 10);

function buildDesk(rng: Rng): DeskSheet | null {
  const d = rng.pick(DESKS);
  const [c1, c2] = [drawChances(rng, 4), drawChances(rng, 4)];
  if (!c1 || !c2) return null;
  const v1 = rng.pick([[1, 3, 5, 7], [2, 4, 6, 8], [1, 2, 5, 8], [2, 3, 6, 9]] as const);
  const v2 = rng.pick([[2, 3, 4, 6], [2, 4, 5, 7], [3, 4, 5, 6], [1, 4, 5, 8]] as const);
  const [n1, n2] = [drawNumbers(rng, PEOPLE), drawNumbers(rng, PEOPLE)];
  const [gaps, services] = [drawn(v1, c1, n1), drawn(v2, c2, n2)];
  const run = counterRun(gaps, services);
  const [work, wait, idle] = [add(services), add(run.map((v) => v.wait)), add(run.map((v) => v.idle))];
  const end = run.at(-1)?.end ?? 0;
  if (wait < 5 || run.filter((v) => v.idle > 0).length < 2 || wait === idle) return null;
  const waited = run.filter((v) => v.wait > 0).length;
  return {
    prompt: {
      text: `${d.place} has one ${d.server}. The time from one arrival to the next, and the time for serving one ${d.one}, vary by chance. The clock starts at minute 0, when the place opens. The tables give the chances and random numbers for the first ${PEOPLE} ${d.who}.\n\n(a) Find the minutes between arrivals and the minutes of service for all ${PEOPLE}.\n(b) Draw up a table with arrival, start and end of each service, the wait of each ${d.one} and the idle time of the ${d.server} before each service.\n(c) Find the average wait, the average time that a ${d.one} spends there, and the share of the time in which the ${d.server} is idle, up to the end of the last service.\n(d) The manager says that somebody with this much idle time cannot have a queue. What do you answer?`,
      tables: [chanceTable('Minutes between arrivals', v1, c1), chanceTable('Minutes of service', v2, c2), tallNumbers(cap(d.one), [['Number for the arrival', n1], ['Number for the service', n2]])],
    },
    conventions: [SHARING, `The first arrival is counted from the opening. The ${d.who} are served in the order in which they come. Round averages and shares to one decimal place.`],
    checkpoints: [
      plainCheck('work', 'Minutes of service in all', work, 'Use the second table and the second column of random numbers.'),
      plainCheck('end', 'Minute at which the last service ends', end, 'A service starts at the arrival or at the end of the one before, whichever is later.'),
      plainCheck('idle', `Idle minutes of the ${d.server}`, idle, 'All time up to the end of the last service, less the minutes of service.', (own) => (own.end ?? 0) - (own.work ?? 0)),
      plainCheck('wait', `Minutes of waiting of all ${PEOPLE}`, wait, 'For each one, the start less the arrival.'),
      plainCheck('stay', `Minutes spent there by all ${PEOPLE}`, wait + work, 'Waiting and service together.', (own) => (own.wait ?? 0) + (own.work ?? 0)),
    ],
    answer: [
      { text: '**(a) Ranges and minutes**', tables: [rangeTable('Between arrivals', v1, c1), rangeTable('Service', v2, c2)] },
      { text: `Minutes between arrivals: ${gaps.join(', ')}\nMinutes of service: ${plus(services)} = ${work}` },
      {
        text: '**(b) The desk by the clock**',
        tables: [{
          head: ['No.', 'Arrives', 'Starts', 'Ends', 'Waits', 'Idle before'],
          rows: [...run.map((v, i) => [String(i + 1), String(v.arrive), String(v.start), String(v.end), String(v.wait), String(v.idle)]), ['**Total**', '', '', '', `**${wait}**`, `**${idle}**`]],
        }],
      },
      { text: `Check: the last service ends at minute ${end}, and ${end} − ${work} = ${idle} minutes are idle time.` },
      { text: `**(c) Averages**\nAverage wait: ${wait} ÷ ${PEOPLE} = **${r1(wait / PEOPLE)} ${r1(wait / PEOPLE) === '1' ? 'minute' : 'minutes'}**\nAverage time there: (${wait} + ${work}) ÷ ${PEOPLE} = ${wait + work} ÷ ${PEOPLE} = **${r1((wait + work) / PEOPLE)} minutes**\nIdle share: ${idle} ÷ ${end} = **${r1((100 * idle) / end)}%**` },
      { text: `**(d) Idle time and a queue**\nBoth occur in the same run. The ${d.server} is idle for ${idle} minutes, and still ${waited} of the ${PEOPLE} ${d.who} have to wait. The ${d.who} do not come evenly. Idle minutes are lost when nobody is there, and they cannot be used later when several come at once. ${PEOPLE} arrivals are few, so a longer run is needed before anything is changed.` },
    ],
    guide: [
      step(1, `Minutes between arrivals from the random numbers: ${gaps.join(', ')}`),
      step(1, `Minutes of service from the random numbers: ${services.join(', ')}`),
      step(1, 'Arrival times added up from the opening'),
      step(1, 'Start of each service at the later of arrival and end of the one before'),
      step(1, `${wait} minutes of waiting and ${idle} idle minutes in all`),
      step(1, `Averages of ${r1(wait / PEOPLE)} and ${r1((wait + work) / PEOPLE)} minutes, and an idle share of ${r1((100 * idle) / end)}%`),
      step(1, 'Says that idle time and waiting go together, as arrivals are uneven'),
    ],
    watch: [
      'The minutes in the first table lie between two arrivals. Add them up to get the clock time.',
      'If one service starts late, the delay is passed on. Compare with the end of the service before, not with its length.',
      'The idle time before the first arrival counts too.',
    ],
  };
}

function verifyDesk(s: DeskSheet): boolean {
  const [gaps, services] = [valuesOf(s, 0, 2, 0), valuesOf(s, 1, 2, 1)];
  const work = add(services);
  // Minute by minute: whoever is first in the line goes in as soon as nobody is being served.
  const comes = gaps.map((_, i) => add(gaps.slice(0, i + 1)));
  let [t, busy, next, wait] = [0, 0, 0, 0];
  while (next < gaps.length || busy > 0) {
    if (busy === 0 && (comes[next] ?? Infinity) <= t) { wait += t - (comes[next] as number); busy = services[next] as number; next += 1; }
    busy = Math.max(0, busy - 1);
    t += 1;
    if (t > 2000) return false;
  }
  return agrees(s, { work, end: t, idle: t - work, wait, stay: wait + work });
}

export const deskUnit = unitOf(3, 'A desk worked by the clock', 'Arrivals and services from random numbers, a table of the clock, waits and idle time', { build: drawAgain(buildDesk), verify: verifyDesk });

// ---------------------------------------------------------------- d4: two stock rules

const STORES = [
  { firm: 'Balaji Hardware', goods: 'water pumps', one: 'pump' },
  { firm: 'Kiran Electricals', goods: 'ceiling fans', one: 'fan' },
  { firm: 'Ashoka Tyres', goods: 'tractor tyres', one: 'tyre' },
  { firm: 'Pallavi Stationers', goods: 'boxes of paper', one: 'box' },
  { firm: 'Neer Filters', goods: 'filters', one: 'filter' },
] as const;
const DAYS = 8;

function buildRules(rng: Rng): DeskSheet | null {
  const x = rng.pick(STORES);
  const chances = drawChances(rng, 4);
  if (!chances) return null;
  const values = rng.pick([[2, 4, 6, 8], [3, 5, 7, 9], [2, 5, 8, 11], [4, 6, 8, 10]] as const);
  const numbers = drawNumbers(rng, DAYS);
  const demand = drawn(values, chances, numbers);
  const start = rng.int(14, 24);
  const [low, high] = [rng.int(4, 8), rng.int(11, 16)];
  const [few, many] = [rng.step(10, 20, 5), rng.step(20, 35, 5)];
  if (few >= many) return null;
  const cost = { keep: rng.int(4, 15), order: rng.step(100, 300, 20), short: rng.step(40, 150, 10) };
  // One rule orders late and much, the other early and little.
  const [a, b] = [{ level: low, quantity: many }, { level: high, quantity: few }].map((rule) => {
    const days = stockRun({ start, lead: 1, ...rule }, demand);
    return { ...rule, days, kept: add(days.map((d) => d.close)), orders: days.filter((d) => d.ordered).length, short: add(days.map((d) => d.short)), total: stockCost(days, cost) };
  }) as [Rule, Rule];
  if (a.short + b.short === 0 || a.orders === 0 || b.orders === 0 || a.kept === b.kept || Math.abs(a.total - b.total) <= 100) return null;
  const best = a.total < b.total ? a : b;
  const bestName = best === a ? 'A' : 'B';
  const other = best === a ? b : a;
  const runTable = (name: string, r: Rule) => ({
    caption: `Rule ${name}`,
    head: ['Day', 'Delivery', 'Demand', 'Sold', 'Not supplied', 'Stock in the evening', 'Order'],
    rows: [...r.days.map((d, i) => [String(i + 1), d.received ? String(d.received) : '–', String(d.demand), String(d.sold), d.short ? String(d.short) : '–', String(d.close), d.ordered ? String(r.quantity) : '–']), ['**Total**', '', `**${add(demand)}**`, '', `**${r.short}**`, `**${r.kept}**`, `**${r.orders} ${r.orders === 1 ? 'order' : 'orders'}**`]],
  });
  const why = [
    ...(best.short < other.short ? ['fewer customers are sent away'] : []),
    ...(best.kept < other.kept ? ['less stock is kept'] : []),
    ...(best.orders < other.orders ? ['fewer orders are given'] : []),
  ].join(' and ');
  return {
    prompt: {
      text: `${x.firm} sells ${x.goods}. The stock on the morning of day 1 is ${start}. Two rules are to be compared over the same ${DAYS} days:\n\n- Rule A: if ${a.level} or fewer are left in the evening, order ${a.quantity}.\n- Rule B: if ${b.level} or fewer are left in the evening, order ${b.quantity}.\n\nUnder both rules, no order is given while another is on its way. Goods ordered in the evening arrive on the morning of the day after next. Keeping one ${x.one} overnight costs ${inr(cost.keep)}, an order costs ${inr(cost.order)}, and each ${x.one} asked for but not supplied costs ${inr(cost.short)} in lost profit and goodwill.\n\n(a) Find the demand of the ${DAYS} days from the random numbers.\n(b) Simulate both rules.\n(c) Which rule costs less, and why?`,
      tables: [chanceTable(`Demand (${x.goods})`, values, chances), tallNumbers('Day', [['Random number', numbers]])],
    },
    conventions: [SHARING, 'Demand that is not met is lost. Keeping is counted on the stock of each evening. An order is counted on the day on which it is given, also if it arrives after day 8.'],
    checkpoints: [
      plainCheck('demand', `Total demand of the ${DAYS} days`, add(demand), 'Find the range of each number, and add up.'),
      plainCheck('kept1', `Rule A: stock of all ${DAYS} evenings added up`, a.kept, 'Go from day to day. An order given on day 2 arrives on day 4.'),
      rupeeCheck('cost1', 'Rule A: total cost', a.total, 'Keeping, orders and shortages.', (own) => (own.kept1 ?? 0) * cost.keep + a.orders * cost.order + a.short * cost.short),
      plainCheck('kept2', `Rule B: stock of all ${DAYS} evenings added up`, b.kept, 'Use the same demand as before.'),
      rupeeCheck('cost2', 'Rule B: total cost', b.total, 'Keeping, orders and shortages.', (own) => (own.kept2 ?? 0) * cost.keep + b.orders * cost.order + b.short * cost.short),
      rupeeCheck('gap', 'Difference between the two rules', Math.abs(a.total - b.total), 'The larger cost less the smaller one.', (own) => Math.abs((own.cost1 ?? 0) - (own.cost2 ?? 0))),
    ],
    answer: [
      { text: '**(a) Demand**', tables: [rangeTable('Demand', values, chances)] },
      { text: `Demand of the ${DAYS} days: ${plus(demand)} = ${add(demand)}` },
      { text: '**(b) Two runs over the same days**', tables: [runTable('A', a), runTable('B', b)] },
      {
        text: '**Cost of the two rules**',
        tables: [{
          head: ['Cost', 'Rule A (₹)', 'Rule B (₹)'],
          rows: [
            [`Keeping: ${a.kept} and ${b.kept} at ${inr(cost.keep)}`, num(a.kept * cost.keep), num(b.kept * cost.keep)],
            [`Orders: ${a.orders} and ${b.orders} at ${inr(cost.order)}`, num(a.orders * cost.order), num(b.orders * cost.order)],
            [`Not supplied: ${a.short} and ${b.short} at ${inr(cost.short)}`, num(a.short * cost.short), num(b.short * cost.short)],
            ['**Total**', `**${num(a.total)}**`, `**${num(b.total)}**`],
          ],
        }],
      },
      { text: `**(c) Choice**\nRule ${bestName} costs ${inr(Math.abs(a.total - b.total))} less in these ${DAYS} days, since ${why}. ${DAYS} days are few${a.days.at(-1)?.close === b.days.at(-1)?.close ? '' : `, and the stock at the end differs: ${a.days.at(-1)?.close} under rule A and ${b.days.at(-1)?.close} under rule B`}. Before the firm decides, it should run both rules for several hundred days.` },
    ],
    guide: [
      step(1, `Ranges, and the demand of the ${DAYS} days: ${demand.join(', ')}`),
      step(1, `Rule A: deliveries on the day after next, no second order while one is on its way`),
      step(1, `Rule A: stock of the evenings adds up to ${a.kept}, and ${a.short} not supplied`),
      step(1, `Rule B: stock of the evenings adds up to ${b.kept}, and ${b.short} not supplied`),
      step(1, `Cost of rule A: ${inr(a.total)}`),
      step(1, `Cost of rule B: ${inr(b.total)}`),
      step(1, `Chooses rule ${bestName}, with a reason, and says that ${DAYS} days are few`),
    ],
    watch: [
      'Follow one rule to the end before you begin with the other, and use the same demand for both.',
      'The stock never falls below nil. What is asked for beyond it is a shortage and is not made up later.',
      'Check two things each evening: is the stock at or below the level, and is an order still on its way?',
    ],
  };
}
/** One rule with its run. */
interface Rule {
  level: number;
  quantity: number;
  days: StockDay[];
  kept: number;
  orders: number;
  short: number;
  total: number;
}

function verifyRules(s: DeskSheet): boolean {
  const demand = valuesOf(s, 0, 1);
  const [keep, order, short] = [grab(s, /overnight costs ₹ ([\d,]+)/), grab(s, /order costs ₹ ([\d,]+)/), grab(s, /not supplied costs ₹ ([\d,]+)/)];
  const play = (level: number, quantity: number) => {
    let [stock, coming, kept, cost] = [grab(s, /day 1 is (\d+)/), 0, 0, 0];
    demand.forEach((d, i) => {
      if (coming === i + 1) { stock += quantity; coming = 0; }
      cost += short * Math.max(0, d - stock);
      stock = Math.max(0, stock - d);
      kept += stock;
      if (coming === 0 && stock <= level) { coming = i + 3; cost += order; }
    });
    return { kept, cost: cost + kept * keep };
  };
  const [a, b] = [play(grab(s, /Rule A: if (\d+)/), grab(s, /Rule A: .*order (\d+)/)), play(grab(s, /Rule B: if (\d+)/), grab(s, /Rule B: .*order (\d+)/))];
  return agrees(s, { demand: add(demand), kept1: a.kept, cost1: a.cost, kept2: b.kept, cost2: b.cost, gap: Math.abs(a.cost - b.cost) });
}

export const stockUnit = unitOf(4, 'Two stock rules over the same days', 'Demand from random numbers, two runs with orders on their way, and the cost of each rule', { build: drawAgain(buildRules), verify: verifyRules });
