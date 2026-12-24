/** T04.d4: four departments in a row: metres of a day today, the best of all orders by full list, and when the move has paid. */
import { bestLayouts, loadDistance, type Flow } from '@/engine/operations/location';
import type { Rng } from '@/generators/rng';
import { PAIRS, pairName, pickSeeker, readFlows, rowDistance } from '@/generators/T/T04.shared';
import type { DeskSheet } from '../types';
import { count, drawUntil, grab, plainCheck, rupeeCheck } from './T02.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

/** The twelve orders of four rooms that differ when left and right do not matter. */
const TWELVE = [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1], [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3], [1, 3, 0, 2], [2, 0, 1, 3], [2, 1, 0, 3]] as const;
/** Room of each department when the departments stand in this order. */
const slots = (order: readonly number[]) => [0, 1, 2, 3].map((d) => order.indexOf(d));

function build(rng: Rng): DeskSheet | null {
  const s = pickSeeker(rng);
  const d = s.departments;
  const got = drawUntil(() => {
    const flows: Flow[] = rng.shuffle(PAIRS).slice(0, 5).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(([a, b]) => ({ a, b, trips: 10 * rng.int(1, 16) }));
    const metres = 10 * rng.int(1, 3);
    const go = rowDistance(metres);
    const today = rng.shuffle([0, 1, 2, 3]);
    const now = loadDistance(flows, slots(today), go);
    const best = bestLayouts(4, flows, go);
    const [rate, days] = [rng.pick([20, 25, 30, 40, 50]), rng.pick([250, 300])];
    const saving = ((now - best.cost) * rate * days) / 1000;
    const months = rng.int(5, 30);
    const outlay = (saving / 12) * months;
    return best.slots.length === 2 && now > best.cost * 1.2 && clean(saving, saving / 12, outlay / 500) && saving >= 12_000 ? { flows, metres, go, today, now, best, rate, days, saving, months, outlay } : null;
  });
  if (!got) return null;
  const { flows, metres, go, today, now, best, rate, days, saving, months, outlay } = got;
  const cost = (order: readonly number[]) => loadDistance(flows, slots(order), go);
  const list = (order: readonly number[]) => order.map((x) => d[x]).join(', ');
  const winner = TWELVE.find((o) => cost(o) === best.cost) as readonly number[];
  const working = (order: readonly number[]) => flows.map((f) => [pairName(d, f), String(f.trips), `${go(order.indexOf(f.a), order.indexOf(f.b))}`, count(f.trips * go(order.indexOf(f.a), order.indexOf(f.b)))]);
  return {
    prompt: {
      text: `The four departments of ${s.firm} lie in a row, from left to right: ${list(today)}. It is ${metres} m from the middle of one room to the middle of the next. The table gives the trips with trolleys between the departments on a day. Between the pair that is not listed, there are none.\n\n(a) How many metres do the trolleys cover in a day?\n(b) Any department fits into any room. Find the order of the four departments with the fewest metres a day.\n(c) A trolley costs ${inr(rate)} for each 1,000 m, and there are ${days} working days a year. What does the best order save in a year?\n(d) The move costs ${inr(outlay)}. After how many months has it paid for itself? Name one reason that could speak against the move all the same.`,
      tables: [{ head: ['Between', 'Trips a day'], rows: flows.map((f) => [pairName(d, f), String(f.trips)]) }],
    },
    conventions: ['Left and right may be exchanged: an order and its mirror image have the same metres.', 'Savings come evenly over the year.'],
    checkpoints: [
      plainCheck('now', 'Metres a day in the present order', now, 'Trips × metres between the two rooms, for each pair.'),
      plainCheck('best', 'Metres a day in the best order', best.cost, 'Put the departments with the most trips side by side, then check other orders.'),
      rupeeCheck('save', 'Saving in a year', saving, 'Metres saved in a day ÷ 1,000 × cost × working days.', (o) => (((o.now ?? 0) - (o.best ?? 0)) * rate * days) / 1000),
      plainCheck('months', 'Months until the move has paid for itself', months, 'Cost of the move ÷ saving of a month.', (o) => outlay / ((o.save ?? 1) / 12), 0.04),
    ],
    answer: [
      { text: `**(a) Today: ${list(today)}**`, tables: [{ caption: 'Trips × distance today', head: ['Between', 'Trips', 'Metres', 'Trips × metres'], rows: [...working(today), ['**Total**', '', '', `**${count(now)}**`]] }] },
      {
        text: '**(b) All twelve orders**\nFour departments can stand in 24 orders. Half of them are mirror images, so twelve have to be looked at.',
        tables: [{ caption: 'Metres a day of each order', head: ['Order from left to right', 'Metres a day'], rows: TWELVE.map((o) => (o === winner ? [`**${list(o)}**`, `**${count(cost(o))}**`] : [list(o), count(cost(o))])) }],
      },
      { text: `The best order is **${list(winner)}**, or its mirror image, with ${count(best.cost)} m a day.`, tables: [{ caption: 'Trips × distance in the best order', head: ['Between', 'Trips', 'Metres', 'Trips × metres'], rows: [...working(winner), ['**Total**', '', '', `**${count(best.cost)}**`]] }] },
      { text: `**(c) Saving**\n${count(now)} − ${count(best.cost)} = ${count(now - best.cost)} m a day. ${count(now - best.cost)} ÷ 1,000 × ${inr(rate)} × ${days} = **${inr(saving)} a year**.` },
      { text: `**(d) The move**\nSaving of a month: ${inr(saving)} ÷ 12 = ${inr(saving / 12)}. ${inr(outlay)} ÷ ${inr(saving / 12)} = **${months} months**.\nAgainst the move may speak: work that stands still while machines are moved; fumes, noise or danger of fire between new neighbours; or products that will change soon, and with them the trips.` },
    ],
    guide: [
      step(1, 'Distance of each pair in the present order'),
      step(1, `${count(now)} m a day today`),
      step(1, 'Other orders tried in a clear way, with busy pairs as neighbours'),
      step(1, `Best order found, with ${count(best.cost)} m a day`),
      step(1, `Saving of ${inr(saving)} a year`),
      step(1, `Paid back after ${months} months`),
      step(1, 'One sensible reason against the move'),
    ],
    watch: [
      'Rooms at both ends are three steps apart, not four.',
      'An exchange also changes the other routes of the two departments. Add up all of them.',
      'You need not list all twelve orders in an exam. Start with the busiest pairs side by side, and check the orders close to that.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const today = (/left to right: (.+?)\. It is/.exec(s.prompt.text)?.[1] ?? '').split(', ');
  const m = grab(s, /It is (\d+) m from/);
  const flows = readFlows(today, s.prompt.tables?.[0]?.rows ?? []);
  const cost = (at: readonly number[]) => flows.reduce((t, f) => t + f.trips * m * Math.abs((at[f.a] as number) - (at[f.b] as number)), 0);
  let best = Infinity;
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) if (a !== b && b !== c && a !== c) best = Math.min(best, cost([a, b, c, 6 - a - b - c]));
  const now = cost([0, 1, 2, 3]);
  const save = ((now - best) * grab(s, /costs ₹ (\d+) for each/) * grab(s, /are (\d+) working days/)) / 1000;
  return today.length === 4 && flows.every((f) => f.a >= 0 && f.b >= 0) && agrees(s, { now, best, save, months: (12 * grab(s, /move costs ₹ ([\d,]+)\./)) / save });
}

export const layoutUnit = unitsFor('T04')(4, 'Four departments in a row', 'Trips × distance today, the best order of all, the yearly saving, and when the move has paid', { build, verify });
