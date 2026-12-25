/** T04.d6: six departments in two rows of three: load × distance today and after two proposed exchanges, and the yearly saving. */
import { loadDistance, type Flow } from '@/engine/operations/location';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, drawUntil, grab, plainCheck, rupeeCheck } from './T02.kit';
import { agrees, inr, step, unitsFor } from './kit';

const FIRMS = [
  { firm: 'Kopili Cupboards', d: ['Store', 'Cutting', 'Bending', 'Welding', 'Painting', 'Packing'] },
  { firm: 'Manjira Valves', d: ['Store', 'Casting', 'Turning', 'Drilling', 'Fitting', 'Testing'] },
  { firm: 'Ramganga Toys', d: ['Store', 'Sawing', 'Shaping', 'Sanding', 'Painting', 'Packing'] },
  { firm: 'Hasdeo Shirts', d: ['Store', 'Cutting', 'Sewing', 'Washing', 'Pressing', 'Packing'] },
] as const;
const PAIRS = [0, 1, 2, 3, 4, 5].flatMap((a) => [0, 1, 2, 3, 4, 5].filter((b) => b > a).map((b) => [a, b] as const));
/** Rooms 0 to 2 lie in the back row, 3 to 5 in front of them. */
const steps = (p: number, q: number) => Math.abs((p % 3) - (q % 3)) + (Math.floor(p / 3) === Math.floor(q / 3) ? 0 : 1);

function build(rng: Rng): DeskSheet | null {
  const { firm, d } = rng.pick(FIRMS);
  const got = drawUntil(() => {
    const flows: Flow[] = rng.shuffle(PAIRS).slice(0, 8).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(([a, b]) => ({ a, b, trips: 5 * rng.int(1, 18) }));
    const today = rng.shuffle([0, 1, 2, 3, 4, 5]);
    const now = loadDistance(flows, today, steps);
    const swapped = rng.shuffle(PAIRS).map(([a, b]) => {
      const slot = today.map((x, i) => (i === a ? (today[b] as number) : i === b ? (today[a] as number) : x));
      return { a, b, slot, cost: loadDistance(flows, slot, steps) };
    });
    const [worse, better] = [swapped.find((x) => x.cost > now * 1.04 && x.cost < now * 1.3), swapped.find((x) => x.cost < now * 0.9)];
    return worse && better ? { flows, today, now, worse, better } : null;
  });
  if (!got) return null;
  const { flows, today, now, worse, better } = got;
  const [rate, days] = [rng.int(2, 6), rng.pick([250, 300])];
  const [rise, fall] = [worse.cost - now, now - better.cost];
  const saving = fall * rate * days;
  const grid = (slot: readonly number[]) => ({ head: ['Row', 'Left', 'Middle', 'Right'], rows: ['Back', 'Front'].map((r, i) => [r, ...[0, 1, 2].map((c) => d[slot.indexOf(3 * i + c)] as string)]) });
  const pair = (f: Flow) => `${d[f.a]} – ${d[f.b]}`;
  const far = (slot: readonly number[], f: Flow) => steps(slot[f.a] as number, slot[f.b] as number);
  const plans = [today, worse.slot, better.slot];
  return {
    prompt: {
      text: `The six departments of ${firm} lie in two rows of three rooms. The first table shows the rooms, and the second one the trips between departments on a day. Between pairs that are not listed, there are none.\n\n(a) Work out trips × distance for the present layout.\n(b) Plan 1 lets **${d[worse.a]} and ${d[worse.b]}** change places. Plan 2 lets **${d[better.a]} and ${d[better.b]}** change places. Work out trips × distance for both plans. Which of the three layouts is the best?\n(c) One step of one trip costs ${inr(rate)}, and the works runs on ${days} days a year. What does the better plan save in a year?\n(d) Is this plan surely the best of all layouts? Name two points that the figures leave out.`,
      tables: [{ caption: 'Present layout', ...grid(today) }, { caption: 'Trips a day, both ways together', head: ['Between', 'Trips'], rows: flows.map((f) => [pair(f), String(f.trips)]) }],
    },
    conventions: ['All rooms have the same size. Neighbours in a row, or face to face, are 1 step apart. Other distances are counted along the rows and across, so rooms that touch only at a corner are 2 steps apart.'],
    checkpoints: [
      plainCheck('now', 'Trips × steps today', now, 'For each pair: steps along the row plus steps across, times the trips.'),
      plainCheck('first', 'Trips × steps under plan 1', worse.cost, 'Only pairs with one of the two departments change their distance.'),
      plainCheck('second', 'Trips × steps under plan 2', better.cost, 'Go back to the present layout, and make the other exchange.'),
      plainCheck('rise', 'By how much plan 1 raises trips × steps', rise, 'Compare plan 1 with today.', (o) => (o.first ?? 0) - (o.now ?? 0)),
      plainCheck('fall', 'By how much plan 2 lowers trips × steps', fall, 'Compare plan 2 with today.', (o) => (o.now ?? 0) - (o.second ?? 0)),
      rupeeCheck('save', 'Saving in a year', saving, 'Trips × steps saved in a day × cost of a step × days.', (o) => (o.fall ?? 0) * rate * days),
    ],
    answer: [
      { text: '**Layouts of the two plans**', tables: [{ caption: 'Plan 1', ...grid(worse.slot) }, { caption: 'Plan 2', ...grid(better.slot) }] },
      {
        text: '**(a) and (b) Trips × distance**',
        tables: [
          {
            caption: 'Steps, and trips × steps, for the three layouts',
            head: ['Between', 'Trips', 'Today: steps', 'Trips × steps', 'Plan 1: steps', 'Trips × steps', 'Plan 2: steps', 'Trips × steps'],
            rows: [...flows.map((f) => [pair(f), String(f.trips), ...plans.flatMap((p) => [String(far(p, f)), count(f.trips * far(p, f))])]), ['**Total**', '', '', `**${count(now)}**`, '', `**${count(worse.cost)}**`, '', `**${count(better.cost)}**`]],
          },
        ],
      },
      { text: `Plan 1 raises the figure by ${count(worse.cost)} − ${count(now)} = **${count(rise)}**, so it is worse than the present layout. Plan 2 lowers it by ${count(now)} − ${count(better.cost)} = **${count(fall)}**. **Plan 2 is the best of the three.**` },
      { text: `**(c) Saving**\n${count(fall)} × ${inr(rate)} × ${days} = **${inr(saving)} a year**.` },
      { text: '**(d) Limits**\nNo. Only two exchanges have been tried, and six departments can be placed in 720 ways. Another exchange, starting from plan 2, may lower the figure again.\nTwo of these points are enough: the cost of the move, and the work that stands still meanwhile; fumes, noise or danger of fire between neighbours; rooms that a heavy machine cannot leave; loads that differ from trip to trip; and trips that will change with the products.' },
    ],
    guide: [
      step(1, 'Steps between the rooms of each listed pair, counted by the rule'),
      step(1, `Present layout: ${count(now)}`),
      step(1, `Plan 1: ${count(worse.cost)}, worse than today`),
      step(1, `Plan 2: ${count(better.cost)}`),
      step(1, 'Plan 2 named as the best of the three'),
      step(1, `Saving of ${inr(saving)} a year`),
      step(1, 'Not surely the best of all, with two points that the figures leave out'),
    ],
    watch: [
      'Each plan starts from the present layout. Plan 2 does not follow after plan 1.',
      'A busy route may get shorter while others get longer. Add up all of them.',
      'Some writers count rooms that touch at a corner as neighbours. Follow the rule that the question gives.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [rooms, trips] = [s.prompt.tables?.[0]?.rows ?? [], s.prompt.tables?.[1]?.rows ?? []];
  const place = new Map(rooms.flatMap((r, y) => r.slice(1).map((name, x) => [name, [x, y] as const] as const)));
  /** Steps along the rows and steps across are added up apart from each other. */
  const total = (rename: (n: string) => string) => trips.reduce((t, r) => {
    const [p, q] = (r[0] as string).split(' – ').map((n) => place.get(rename(n)) as readonly [number, number]) as [readonly [number, number], readonly [number, number]];
    return t + Number(r[1]) * Math.abs(p[0] - q[0]) + Number(r[1]) * Math.abs(p[1] - q[1]);
  }, 0);
  const swap = (plan: number) => {
    const m = new RegExp(`Plan ${plan} lets \\*\\*(\\w+) and (\\w+)\\*\\*`).exec(s.prompt.text);
    return (n: string) => (n === m?.[1] ? (m[2] as string) : n === m?.[2] ? (m[1] as string) : n);
  };
  const [now, first, second] = [total((n) => n), total(swap(1)), total(swap(2))];
  return place.size === 6 && trips.length === 8 && first > now && second < now && agrees(s, { now, first, second, rise: first - now, fall: now - second, save: (now - second) * grab(s, /costs ₹ (\d+), and/) * grab(s, /runs on (\d+) days/) });
}

export const exchangeUnit = unitsFor('T04')(6, 'Six departments and two proposals', 'Trips × distance in two rows of three rooms, two exchanges compared with today, and the yearly saving', { build, verify });
