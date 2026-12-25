/** T04.d2: the centre of gravity of four towns, then two plots compared by tonne-kilometres along straight roads. */
import { centreOfGravity } from '@/engine/operations/location';
import type { Rng } from '@/generators/rng';
import { pickSeeker, pickTowns } from '@/generators/T/T04.shared';
import type { DeskSheet } from '../types';
import { add, count, drawUntil, grab, plainCheck, printedColumn, rupeeCheck } from './T02.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

interface Point { x: number; y: number }
const way = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

function build(rng: Rng): DeskSheet | null {
  const s = pickSeeker(rng);
  const towns = pickTowns(rng, 4);
  const got = drawUntil(() => {
    const ps = towns.map(() => ({ x: 5 * rng.int(2, 24), y: 5 * rng.int(2, 24), load: 50 * rng.int(2, 10) }));
    const c = centreOfGravity(ps);
    if (!clean(c.x, c.y) || new Set(ps.map((p) => p.x)).size < 4 || new Set(ps.map((p) => p.y)).size < 4) return null;
    const near = (d: number) => ({ x: c.x + rng.int(-d, d), y: c.y + rng.int(-d, d) });
    const [a, b] = [near(9), near(22)];
    const cost = (p: Point) => ps.reduce((t, q) => t + q.load * way(p, q), 0);
    const [ta, tb] = [cost(a), cost(b)];
    return Math.min(a.x, a.y, b.x, b.y) > 0 && way(a, c) >= 5 && way(b, c) > way(a, c) + 4 && tb - ta > 1500 ? { ps, c, a, b, ta, tb } : null;
  });
  if (!got) return null;
  const { ps, c, a, b, ta, tb } = got;
  const rate = rng.int(3, 9);
  const flip = rng.bool();
  const [p1, p2] = flip ? [b, a] : [a, b];
  const [t1, t2] = flip ? [tb, ta] : [ta, tb];
  const better = flip ? 2 : 1;
  const saving = (tb - ta) * rate * 12;
  const kx = ps.map((p) => p.load * p.x);
  const ky = ps.map((p) => p.load * p.y);
  return {
    prompt: {
      text: `${s.firm} supplies four towns and wants one warehouse for all of them. The table gives the place of each town on a map, in km to the east (x) and to the north (y), and its load.\n\n(a) Find the centre of gravity of the loads.\n(b) Two plots are for sale: plot 1 at (${p1.x}, ${p1.y}) and plot 2 at (${p2.x}, ${p2.y}). Roads run only from south to north and from west to east. How many tonne-km a month does each plot cause?\n(c) Carriage costs ${inr(rate)} for a tonne-km. Which plot is better, and what does it save in a year?\n(d) Name two things that the firm should look at besides these figures.`,
      tables: [{ head: ['Town', 'x (km)', 'y (km)', 'Load (tonnes a month)'], rows: ps.map((p, i) => [towns[i] as string, String(p.x), String(p.y), count(p.load)]) }],
    },
    conventions: ['Distance along the roads = difference in x + difference in y.', 'Tonne-km = load × distance. A year has 12 equal months.'],
    checkpoints: [
      plainCheck('x', 'Centre of gravity, x in km', c.x, 'Load × x for each town, added up, over the total load.'),
      plainCheck('y', 'Centre of gravity, y in km', c.y, 'Load × y for each town, added up, over the total load.'),
      plainCheck('one', 'Tonne-km a month for plot 1', t1, 'For each town: load × (difference in x + difference in y).'),
      plainCheck('two', 'Tonne-km a month for plot 2', t2, 'For each town: load × (difference in x + difference in y).'),
      plainCheck('fewer', 'Tonne-km a month that the better plot saves', tb - ta, 'Compare the two totals.', (o) => Math.abs((o.one ?? 0) - (o.two ?? 0))),
      rupeeCheck('save', 'Saving in a year by the better plot', saving, 'Difference in tonne-km × cost of a tonne-km × 12.', (o) => (o.fewer ?? 0) * rate * 12),
    ],
    answer: [
      {
        text: '**(a) Centre of gravity**',
        tables: [
          {
            caption: 'Loads × coordinates',
            head: ['Town', 'Load', 'x', 'y', 'Load × x', 'Load × y'],
            rows: [...ps.map((p, i) => [towns[i] as string, count(p.load), String(p.x), String(p.y), count(kx[i] as number), count(ky[i] as number)]), ['**Total**', `**${count(c.load)}**`, '', '', `**${count(add(kx))}**`, `**${count(add(ky))}**`]],
          },
        ],
      },
      { text: `x = ${count(add(kx))} ÷ ${count(c.load)} = **${c.x} km**. y = ${count(add(ky))} ÷ ${count(c.load)} = **${c.y} km**.` },
      {
        text: '**(b) Tonne-km a month**',
        tables: [
          {
            caption: 'Load × distance along the roads',
            head: ['Town', 'Load', 'Plot 1: distance', 'Tonne-km', 'Plot 2: distance', 'Tonne-km'],
            rows: [
              ...ps.map((p, i) => [towns[i] as string, count(p.load), `${Math.abs(p.x - p1.x)} + ${Math.abs(p.y - p1.y)} = ${way(p, p1)}`, count(p.load * way(p, p1)), `${Math.abs(p.x - p2.x)} + ${Math.abs(p.y - p2.y)} = ${way(p, p2)}`, count(p.load * way(p, p2))]),
              ['**Total**', '', '', `**${count(t1)}**`, '', `**${count(t2)}**`],
            ],
          },
        ],
      },
      { text: `**(c) Better plot**\nPlot ${better} causes ${count(tb)} − ${count(ta)} = ${count(tb - ta)} tonne-km a month less. Saving: ${count(tb - ta)} × ${inr(rate)} × 12 = **${inr(saving)} a year**. It is also the plot that lies nearer to the centre of gravity.` },
      { text: '**(d) Other points**\nTwo of these are enough: price and size of the plots; the state of the roads and the real distances; rules of the town and goodwill of the neighbours; workers close by; and how the loads will change, as the centre moves with them. The centre of gravity shows a region. It is not a promise that a point there has the very smallest number of tonne-km.' },
    ],
    guide: [
      step(1, `Load × x and load × y for the four towns, and a total load of ${count(c.load)} tonnes`),
      step(1, `Centre at (${c.x}, ${c.y})`),
      step(1, 'Distances along the roads for both plots'),
      step(1, `Plot 1: ${count(t1)} tonne-km`),
      step(1, `Plot 2: ${count(t2)} tonne-km`),
      step(1, `Plot ${better} chosen, with a saving of ${inr(saving)} a year`),
      step(1, 'Two sensible points besides the figures'),
    ],
    watch: [
      'Divide by the total load, not by the number of towns.',
      'Roads run at right angles here, so add the two differences. Do not take the straight line.',
      'The loads are those of a month, but the saving is asked for a year.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [x, y, w] = [printedColumn(s, 1), printedColumn(s, 2), printedColumn(s, 3)];
  const mean = (v: number[]) => (v[0] as number) + v.reduce((t, a, i) => t + (a - (v[0] as number)) * (w[i] as number), 0) / add(w);
  const plot = (k: number) => {
    const m = new RegExp(`plot ${k} at \\((\\d+), (\\d+)\\)`).exec(s.prompt.text);
    // East–west and north–south ways are added up apart from each other.
    return w.reduce((t, l, i) => t + l * Math.abs((x[i] as number) - Number(m?.[1])), 0) + w.reduce((t, l, i) => t + l * Math.abs((y[i] as number) - Number(m?.[2])), 0);
  };
  const [one, two] = [plot(1), plot(2)];
  return x.length === 4 && agrees(s, { x: mean(x), y: mean(y), one, two, fewer: Math.abs(one - two), save: Math.abs(one - two) * grab(s, /costs ₹ (\d+) for/) * 12 });
}

export const centreUnit = unitsFor('T04')(2, 'A warehouse for four towns', 'The centre of gravity, and two plots compared by the tonne-km they cause', { build, verify });
