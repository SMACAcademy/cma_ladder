/** T15.d5: a round trip through four towns. The assignment of next towns breaks in two, and the single rounds are compared. */
import type { Rng } from '@/generators/rng';
import { allRounds, best, hungarian, roundsOf, type Costs } from '@/engine/operations/assignment';
import { NAMES, nearestRound, readTowns, townLegs, townRound, townTable } from '@/generators/T/T15.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, grab, plainCheck, rupeeCheck } from './T12.kit';
import { stepsOf } from './T15.kit';

const VANS = [
  { firm: 'Kaveri Dairy', what: 'A milk van', stop: 'chilling centres' },
  { firm: 'Nandini Newsprint', what: 'A delivery van', stop: 'news agents' },
  { firm: 'Girnar Pharma', what: 'A medicine van', stop: 'chemists' },
  { firm: 'Palani Eggs', what: 'A pick-up van', stop: 'collecting points' },
  { firm: 'Doon Laundry', what: 'A laundry van', stop: 'hotels' },
];
const COLS = ['To A', 'To B', 'To C', 'To D'];
/** '20 + 10 + 15 + 10' */
const sumText = (t: Costs, order: readonly number[]) => order.map((x, i) => String(at(at(t, x), at(order, (i + 1) % order.length)))).join(' + ');
/** The nearest town is never in doubt. */
const clear = (t: Costs, order: readonly number[]) =>
  [0, 1].every((k) => {
    const left = [1, 2, 3].filter((c) => !order.slice(0, k + 1).includes(c)).map((c) => at(at(t, at(order, k)), c));
    return left.filter((x) => x === Math.min(...left.map(Number))).length === 1;
  });

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(VANS);
  const t: Costs = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => (i === j ? null : rng.int(8, 60))));
  const legs = best(t);
  const plan = at(legs.plans, 0);
  if (legs.plans.length !== 1 || roundsOf(plan).length !== 2) return null;
  const h = hungarian(t);
  if (h.covered.length > 2) return null;
  const all = allRounds(t).sort((a, b) => a.total - b.total);
  const first = at(all, 0);
  const order = nearestRound(t);
  if (first.total === at(all, 1).total || order.join() === first.order.join() || !clear(t, order)) return null;
  const near = at(all.filter((x) => x.order.join() === order.join()), 0);
  const [rate, trips] = [rng.int(4, 12), rng.int(22, 27)];
  const more = near.total - first.total;
  const cost = more * rate * trips;
  const [one, two] = roundsOf(plan) as [number[], number[]];
  return {
    prompt: {
      text: `${g.what} of ${g.firm} starts from the depot in town A, calls at ${g.stop} in the towns B, C and D once each, and returns to the depot. The table shows the driving time. It can differ with the direction, as some roads are one-way. The van makes ${trips} such trips a month, and a minute on the road costs ${inr(rate)}.\n\n(a) Treat the task as an assignment that gives each town one next town. Find the plan with the lowest total by the Hungarian method. Why can the van not drive it?\n(b) Find the shortest round trip, and show that no other is as short.\n(c) The driver always goes to the nearest town that is still left, and home at the end. Which trip is that, how much longer does it take, and what does the habit cost in a month?`,
      tables: [townTable(t)],
    },
    conventions: ['M stands for a figure so high that no plan would use it.', 'Rows are reduced before columns.'],
    checkpoints: [
      plainCheck('legs', 'Lowest total of the assignment in (a), in minutes', legs.total, 'Bar the way from a town to itself, and add up the minutes of the first table.'),
      plainCheck('round', 'Shortest round trip, in minutes', first.total, 'There are six orders of the three towns. Each trip has four legs.'),
      plainCheck('near', 'Trip of the driver, in minutes', near.total, 'From town A, look for the lowest figure of its row, and go on from there. Count the way home.'),
      plainCheck('more', 'Minutes lost on each trip', more, 'Compare the two round trips.', (o) => (o.near ?? 0) - (o.round ?? 0)),
      rupeeCheck('cost', 'Cost of the habit in a month', cost, 'Minutes lost × trips × cost of a minute.', (o) => (o.more ?? 0) * trips * rate),
    ],
    answer: [
      { text: '**(a) Assignment of next towns**\nThe way from a town to itself is barred with M.' },
      ...stepsOf(h, 'From', COLS),
      { text: `**Plan:** ${townLegs(plan)}. Minutes: ${plan.map((c, r) => String(at(at(t, r), c))).join(' + ')} = **${num(legs.total)}**.\nThe van cannot drive it. The plan falls into **two small rounds**, ${townRound(one)} and ${townRound(two)}. A van that starts in A comes back to A without the towns ${two.map((x) => at(NAMES, x)).join(' and ')}.` },
      {
        text: `**(b) Shortest round trip**\nAfter A, the other three towns can be visited in 3 × 2 × 1 = 6 orders. The table shows them all.`,
        tables: [{
          caption: 'All round trips',
          head: ['Round trip', 'Minutes'],
          rows: all.map((x, i) => [townRound(x.order), `${sumText(t, x.order)} = ${num(x.total)}`].map((v) => (i === 0 ? `**${v}**` : v))),
        }],
      },
      { text: `The shortest is **${townRound(first.order)}**, with **${num(first.total)}** minutes. That is ${num(first.total - legs.total)} more than the assignment in (a). No round trip can take less than the ${num(legs.total)} minutes found there.` },
      { text: `**(c) The nearest town first**\nThis gives ${townRound(order)}: ${sumText(t, order)} = **${num(near.total)}** minutes.\nThat is ${num(near.total)} − ${num(first.total)} = **${num(more)}** minute${more === 1 ? '' : 's'} longer. In a month it costs ${num(more)} × ${trips} × ${rate} = **${inr(cost)}**.\nThe first legs are short, but they leave dear ones for the end.` },
    ],
    guide: [
      step(1, 'Way from each town to itself barred, and rows and columns reduced'),
      step(1, `Plan read from the zeros, with ${num(legs.total)} minutes`),
      step(1, 'Two small rounds named as the reason why it cannot be driven'),
      step(1, 'Round trips worked out with the way home, all six or by a method that rules the others out'),
      step(1, `Shortest one named: ${townRound(first.order)}, with ${num(first.total)} minutes`),
      step(1, `Trip of the driver found: ${townRound(order)}, with ${num(near.total)} minutes`),
      step(1, `Cost of the habit in a month: ${inr(cost)}`),
    ],
    watch: [
      'Read the table by rows: from the town at the left to the town at the top.',
      'Do not forget the last leg, which leads home.',
      'The total of the assignment is only a floor. It is not the length of a round trip.',
    ],
  };
}

/** The six rounds are added up here from the printed table. */
function verify(s: DeskSheet): boolean {
  const t = readTowns(s);
  const [rate, trips] = [grab(s, /a minute on the road costs ₹ ([\d,]+)/), grab(s, /makes (\d+) such trips/)];
  const leg = (a: number, b: number) => at(at(t, a), b) ?? Infinity;
  const rounds = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]].map((p) => ({ p, z: leg(0, at(p, 0)) + leg(at(p, 0), at(p, 1)) + leg(at(p, 1), at(p, 2)) + leg(at(p, 2), 0) }));
  const pairs = [[1, 2, 3], [2, 1, 3], [3, 1, 2]].map(([a, b, c]) => leg(0, a as number) + leg(a as number, 0) + leg(b as number, c as number) + leg(c as number, b as number));
  const low = Math.min(...rounds.map((x) => x.z));
  const near = rounds.find((x) => x.p.join() === nearestRound(t).slice(1).join())?.z ?? 0;
  const floor = Math.min(...pairs, low);
  return floor < low && agrees(s, { legs: floor, round: low, near, more: near - low, cost: (near - low) * rate * trips });
}

export const roundsUnit = unitsFor('T15')(5, 'The shortest round trip', 'An assignment that falls into two rounds, all round trips compared, and the cost of always driving to the nearest town', { build, verify });
