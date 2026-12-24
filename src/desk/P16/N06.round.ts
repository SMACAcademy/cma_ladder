/** N06.d3: five towns, an assignment that falls into small rounds, two branches, and the driver's own rule. */
import type { Rng } from '@/generators/rng';
import { bar, byBranches, legsOf, smallest, type Leg } from '@/engine/operations/roundTrips';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { NAMES, at, brief, drawUntil, grab, nearestRound, plainCheck, rupeeCheck, sum, townLegs, townRound, townTable, word, work, type Names } from './N06.kit';

const VANS = [
  { firm: 'Malati Milk', what: 'A tanker', load: 'milk' },
  { firm: 'Shravasti Seeds', what: 'A lorry', load: 'seed' },
  { firm: 'Kumudini Candles', what: 'A van', load: 'candles' },
  { firm: 'Pranhita Paper', what: 'A lorry', load: 'paper' },
] as const;
const N: Names = { corner: 'From', rows: NAMES, cols: NAMES };
const legText = ([a, b]: Leg) => `${at(NAMES, a)}–${at(NAMES, b)}`;
const kmOf = (t: readonly (readonly (number | null)[])[], o: readonly number[]) => sum(legsOf(o).map(([a, b]) => at(at(t, a), b) ?? NaN));
const adds = (t: readonly (readonly (number | null)[])[], plan: readonly number[]) => plan.map((c, r) => String(at(at(t, r), c))).join(' + ');

function build(rng: Rng): DeskSheet | null {
  const v = rng.pick(VANS);
  const t = Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_x, j) => (i === j ? null : rng.int(12, 60))));
  const w = byBranches(t);
  if (w.branches.length !== 3 || w.branches.some((b) => b.tie || b.end === 'none')) return null;
  const [root, one, two] = [at(w.branches, 0), at(w.branches, 1), at(w.branches, 2)];
  const small = smallest(root.rounds);
  const near = nearestRound(t);
  const nearKm = kmOf(t, near);
  if (small.length !== 2 || nearKm - w.total < 6) return null;
  // Nobody should have to guess which town is nearest.
  if (near.some((x, i) => { const open = near.slice(i + 1).map((y) => at(at(t, x), y)); return new Set(open).size < open.length; })) return null;
  const steps = work(t, root.plan, N);
  if (steps.rounds > 2) return null;
  const [trips, rate] = [rng.pick([20, 24, 25, 26]), rng.int(18, 32)];
  const km = nearKm - w.total;
  const month = km * trips * rate;
  const kids = [one, two];
  const second = kids.find((b) => b.end === 'dropped');
  const other = kids.find((b) => b.end === 'round' && b.total > w.total);
  const winner = kids.find((b) => b.total === w.total && b.end === 'round');
  if (!winner) return null;
  const reason = second ? `The branch without ${legText(at(second.barred, 0))} starts at ${second.total} km. All its round trips are at least as long, so it is dropped although it is no single round.` : other ? `The branch without ${legText(at(other.barred, 0))} is a single round too, but it has ${other.total} km.` : '';
  if (reason === '') return null;
  return {
    prompt: {
      text: `${v.what} of ${v.firm} brings ${v.load} from the depot in town A to shops in the towns B, C, D and E. It visits each town once and comes back to A. The table shows the distances. Many roads are one-way, so there and back can differ.\n\n(a) Solve the problem as an assignment of “next towns” by the Hungarian method. Why is the result no round trip? What does it still tell you?\n(b) Bar the legs of the smaller round one after the other, and solve each branch again.\n(c) Which round trip is the shortest? Prove it.\n(d) The driver always goes to the nearest town that is left. The ${v.what.slice(2)} makes ${trips} trips a month, and each kilometre costs ${inr(rate)}. What does the driver’s rule cost in a month? Advise the firm, and name one reason that could still speak for another order of the towns.`,
      tables: [townTable(t, 'Distance (km)')],
    },
    conventions: ['A way from a town to itself is barred.', 'In (b), it is enough to give the best plan of each branch with its total.'],
    checkpoints: [
      plainCheck('low', 'Lowest total of the assignment (km)', root.total, 'Add up all that is taken off rows and columns and in the improvements.'),
      plainCheck('branch', `Lowest total without leg ${legText(at(one.barred, 0))} (km)`, one.total, 'Bar this leg and solve the assignment again.'),
      plainCheck('round', 'Shortest round trip (km)', w.total, 'Compare the single rounds with the lowest totals of the other branches.'),
      plainCheck('km', 'Kilometres that the driver’s rule adds to a trip', km, 'Length of the driver’s round, the way home included, less the shortest round.', (o) => nearKm - (o.round ?? 0)),
      rupeeCheck('month', 'Cost of the driver’s rule in a month', month, 'Extra kilometres × trips × cost of a kilometre.', (o) => (o.km ?? 0) * trips * rate),
    ],
    answer: [
      { text: '**(a) Assignment of next towns**' },
      ...steps.parts,
      { text: `**Plan:** ${townLegs(root.plan)}. Total: ${adds(t, root.plan)} = **${root.total} km**.\nThe legs form ${word(root.rounds.length)} small rounds: ${root.rounds.map(townRound).join(' and ')}. The assignment only asks for one next town for each town. It does not ask that all towns hang together.\nThe result is a **lower limit**. Each round trip is also an assignment of next towns, so none can be shorter than ${root.total} km.` },
      { text: `**(b) Two branches**\nA round trip through five towns cannot use both legs of ${townRound(small)}. So at least one of them is missing.\n${kids.map((b) => `- **Without ${legText(at(b.barred, 0))}:** ${townLegs(b.plan)}. Total: ${adds(t, b.plan)} = **${b.total} km**. ${b.rounds.length === 1 ? `This is one round: ${townRound(at(b.rounds, 0))}.` : `It falls into small rounds again: ${b.rounds.map(townRound).join(' and ')}.`} Proof of the total: ${brief(bar(t, b.barred))}.`).join('\n')}` },
      { text: `**(c) Shortest round trip**\n**${townRound(w.round)}** with **${w.total} km**. ${reason} Every round trip belongs to one of the two branches. So none is shorter than ${w.total} km.` },
      { text: `**(d) The driver’s rule**\nFrom A always to the nearest town left: ${townRound(near)}. Length: ${legsOf(near).map(([a, b]) => String(at(at(t, a), b))).join(' + ')} = ${nearKm} km. That is ${nearKm} − ${w.total} = **${km} km** more on each trip.\nIn a month: ${km} × ${trips} × ${rate} = **${inr(month)}**.\n\n**Advice:** drive ${townRound(w.round)}. The driver’s rule looks good at the start, but it leaves long ways for the end, such as the way home from ${at(NAMES, at(near, 4))} with ${at(at(t, at(near, 4)), 0)} km.\nThe table holds distances only. If a shop opens late, if a road is jammed in the morning, or if a shop needs its goods early, another order can be better. The firm should ask the driver about this before it fixes the new round. The gain of ${inr(month)} a month shows how much such a reason must be worth.` },
    ],
    guide: [
      step(1, 'Table reduced with barred cells on the diagonal'),
      step(1, `Lowest assignment of ${num(root.total)} km found`),
      step(1, 'Small rounds seen, and the total read as a lower limit'),
      step(1, `Both legs of ${townRound(small)} barred in turn, with ${one.total} and ${two.total} km`),
      step(1, `Round trip of ${w.total} km chosen, with a proof that no branch can beat it`),
      step(1, `Driver’s round of ${nearKm} km found, and its cost of ${inr(month)} a month`),
      step(1, 'Clear advice with a reason that the table does not show'),
    ],
    watch: [
      'Do not give the total of the small rounds as the answer.',
      'The way home belongs to each round, also to the driver’s.',
      'A branch is settled when it is one round, or when its total is not below a round that is known.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => (c === '—' ? null : Number(c))));
  const w = byBranches(t);
  const m = /without leg ([A-E])–([A-E])/.exec(s.checkpoints[1]?.label ?? '');
  const leg: Leg = [NAMES.indexOf(m?.[1] ?? ''), NAMES.indexOf(m?.[2] ?? '')];
  const near = kmOf(t, nearestRound(t));
  return agrees(s, { low: at(w.branches, 0).total, branch: byBranches(bar(t, [leg])).branches[0]?.total ?? NaN, round: w.total, km: near - w.total, month: (near - w.total) * grab(s, /makes (\d+) trips/) * grab(s, /kilometre costs ₹ (\d+)/) });
}
export const roundUnit = unitsFor('N06')(3, 'Five towns and one round', 'An assignment that falls into small rounds, two branches, the shortest round trip, and the price of a driver’s rule', { build: drawUntil(build, 6000), verify });
