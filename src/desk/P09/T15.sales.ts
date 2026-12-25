/** T15.d3: five people for four places at the highest profit: turning the table round, a dummy, and a hasty plan. */
import type { Rng } from '@/generators/rng';
import { best, hungarian, square, totalOf } from '@/engine/operations/assignment';
import { NAMES, hasty, heads, planText, readCosts, sumOf } from '@/generators/T/T15.shared';
import type { DeskSheet } from '../types';
import { agrees, num, step, unitsFor } from './kit';
import { at, cap, grab, plainCheck } from './T12.kit';
import { grid, stepsOf } from './T15.kit';

const PLACES = [
  { firm: 'Swarna Seeds', who: 'agent', whos: 'agents', what: 'market', whats: 'markets', head: 'Market' },
  { firm: 'Konark Coaching', who: 'trainer', whos: 'trainers', what: 'town', whats: 'towns', head: 'Town' },
  { firm: 'Mandovi Insurance', who: 'adviser', whos: 'advisers', what: 'district', whats: 'districts', head: 'District' },
  { firm: 'Nethravathi Books', who: 'dealer', whos: 'dealers', what: 'fair', whats: 'fairs', head: 'Fair' },
] as const;
/** Profits with a dummy column, and every figure taken from the highest one. */
const turn = (t: (number | null)[][]) => {
  const full = square(t) as number[][];
  const top = Math.max(...full.flat());
  return { full, top, lost: full.map((r) => r.map((x) => top - x)) };
};

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(PLACES);
  // Twenty different figures, so that the hasty plan is never in doubt.
  const deck = rng.shuffle(Array.from({ length: 58 }, (_, i) => 18 + i));
  const t = [0, 1, 2, 3, 4].map((r) => deck.slice(4 * r, 4 * r + 4));
  const { full, top, lost } = turn(t);
  const h = hungarian(lost);
  if (h.covered.length > 3 || best(lost).plans.length !== 1) return null;
  const z = totalOf(full, h.plan);
  // The hasty plan always takes the highest figure that is left; the dummy comes last.
  const quick = hasty(lost.map((r) => r.map((x, j) => (j === 4 ? 999 : x))));
  const q = totalOf(full, quick);
  if (z - q < 3) return null;
  const free = h.plan.indexOf(4);
  const office = rng.int(6, 15);
  const salary = rng.int(8, 16);
  const net = z + office - 5 * salary;
  if (net < 30 || office >= Math.min(...at(t, free))) return null;
  const cols = heads(g, 4);
  return {
    prompt: {
      text: `${g.firm} has five ${g.whos}, A to E, for four ${g.whats}. A ${g.what} needs one ${g.who}, and no ${g.who} can take two. The table shows the monthly profit that is expected from each pair, in thousands of rupees.\n\n(a) Turn the table into one for the lowest total, and make it fit for the Hungarian method.\n(b) Find the plan with the highest profit. Who gets no ${g.what}?\n(c) The manager says: “Take the highest figure of the table, strike out its row and column, and go on like this.” What profit does this plan bring, and how much is lost by it?\n(d) The ${g.who} without a ${g.what} works in the office and brings ₹ ${office} thousand a month there. Each of the five gets a salary of ₹ ${salary} thousand, which is not yet taken off in the table. What is the net profit of the best plan?`.replace('A adviser', 'An adviser').replace('A agent', 'An agent'),
      tables: [grid('Monthly profit (₹ thousand)', cap(g.who), cols, t)],
    },
    conventions: ['Give all amounts in thousands of rupees.', `In (a) to (c), a ${g.who} without a ${g.what} brings no profit.`.replace('a agent', 'an agent').replace('a adviser', 'an adviser')],
    checkpoints: [
      plainCheck('top', 'Highest figure of the table, from which all others are taken (₹ thousand)', top, 'One and the same figure serves the whole table, the dummy too.'),
      plainCheck('z', 'Highest profit (₹ thousand)', z, 'Value the plan with the first table.'),
      plainCheck('q', 'Profit of the manager’s plan (₹ thousand)', q, 'Four figures, each the highest that is left.'),
      plainCheck('less', 'Loss through the manager’s plan (₹ thousand)', z - q, 'Compare the two profits.', (o) => (o.z ?? 0) - (o.q ?? 0)),
      plainCheck('net', 'Net profit of the best plan (₹ thousand)', net, 'Add the work in the office. Five salaries have to be paid.', (o) => (o.z ?? 0) + office - 5 * salary),
    ],
    answer: [
      { text: `**(a) Turned round, with a dummy**\nThere are five rows and four columns, so a **dummy ${g.what}** with a profit of nil is added. Then every figure is taken from **${top}**, the highest of the table. For the dummy that gives ${top} − 0 = ${top}. The new figures show the profit that is missed.`, tables: [grid('Missed profit (₹ thousand)', cap(g.who), [...cols, 'Dummy'], lost)] },
      { text: '**(b) Hungarian method**' },
      ...stepsOf(h, cap(g.who), [...cols, 'Dummy']),
      { text: `**Plan:** ${planText(h.plan, 5, 4)}. ${cap(g.who)} **${at(NAMES, free)}** gets the dummy and so no ${g.what}.\nProfit from the first table: ${sumOf(full, h.plan, 5, 4)} = **${num(z)}** thousand rupees.` },
      { text: `**(c) The manager’s plan**\nIt gives ${planText(quick, 5, 4)}: ${sumOf(full, quick, 5, 4)} = **${num(q)}**. That is ${num(z)} − ${num(q)} = **${num(z - q)}** thousand rupees less. The first choices look good, but they leave poor pairs for the end.` },
      { text: `**(d) Net profit**\n${num(z)} + ${office} − 5 × ${salary} = **${num(net)}** thousand rupees. The salaries are paid under every plan, so they do not change the choice. The work in the office brings the same whoever does it, so it does not change the choice either.` },
    ],
    guide: [
      step(1, `Every figure taken from ${top}`),
      step(1, `Dummy ${g.what} added with a profit of nil, turned round like the rest`),
      step(1, 'Row and column operations made'),
      step(1, 'Lines drawn, and the table improved as long as needed'),
      step(1, `Plan read, with ${g.who} ${at(NAMES, free)} left over and a profit of ${num(z)}`),
      step(1, `Manager’s plan worked out, with ${num(z - q)} lost`),
      step(1, `Net profit of ${num(net)} found with the office work and five salaries`),
    ],
    watch: [
      'The dummy has a profit of nil, not a missed profit of nil.',
      'Do not add up the figures of the turned table for the profit.',
      'All five are paid, also the one who stays in the office.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = readCosts(s) as number[][];
  const { full, top } = turn(t);
  // Search all plans of the profits themselves.
  const z = -best(full.map((r) => r.map((x) => -x))).total;
  const left = t.map((r) => [...r]);
  let q = 0;
  for (let k = 0; k < 4; k++) {
    const high = Math.max(...left.flat());
    const r = left.findIndex((x) => x.includes(high));
    const c = at(left, r).indexOf(high);
    q += high;
    left.forEach((x, i) => x.forEach((_, j) => { if (i === r || j === c) x[j] = -1; }));
  }
  return agrees(s, { top, z, q, less: z - q, net: z + grab(s, /brings ₹ (\d+) thousand/) - 5 * grab(s, /salary of ₹ (\d+) thousand/) });
}

export const salesUnit = unitsFor('T15')(3, 'The plan with the highest profit', 'A table of profit turned round, a dummy, the Hungarian method, a hasty plan, and the net profit', { build, verify });
