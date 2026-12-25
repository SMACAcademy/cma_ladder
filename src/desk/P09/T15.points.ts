/** T15.d1: weighted points for four jobs, pay from two key jobs, a changed job, and a mix-up with merit rating. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, cap, grab, plainCheck, rupeeCheck } from './T12.kit';

const FACTORS = ['Skill', 'Effort', 'Responsibility', 'Working conditions'];
const WEIGHTS = [[40, 20, 30, 10], [45, 15, 25, 15], [35, 20, 30, 15], [50, 15, 25, 10], [40, 25, 20, 15]];
const PLACES = [
  { firm: 'Kondapalli Mills', jobs: ['sweeper', 'spinning master', 'loom fitter', 'store clerk'], change: 'New hoists take over the lifting' },
  { firm: 'Sahyadri Foods', jobs: ['packer', 'process chemist', 'boiler attendant', 'dispatch clerk'], change: 'A new boiler feeds itself with fuel' },
  { firm: 'Vindhya Castings', jobs: ['yard helper', 'pattern maker', 'furnace operator', 'tool-room clerk'], change: 'A new furnace is charged by a crane' },
  { firm: 'Ponni Printers', jobs: ['bundle carrier', 'colour master', 'press operator', 'paper-store clerk'], change: 'A new press lifts its own paper' },
];
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(PLACES);
  const w = rng.pick(WEIGHTS);
  const degrees = [
    [rng.int(1, 2), rng.int(2, 3), 1, rng.int(1, 3)],
    [5, rng.int(2, 3), rng.int(4, 5), rng.int(2, 4)],
    [rng.int(2, 4), rng.int(3, 5), rng.int(2, 4), rng.int(3, 5)],
    [rng.int(2, 4), rng.int(1, 2), rng.int(2, 4), rng.int(1, 2)],
  ];
  const points = degrees.map((d) => sum(d.map((x, i) => x * at(w, i))));
  const [low, high, x, y] = points as [number, number, number, number];
  const rate = rng.step(30, 80, 5);
  const base = rng.step(12_000, 16_000, 500);
  const pay = (p: number) => base + rate * (p - low);
  // The change: the effort of the third job falls, and its responsibility rises by one degree.
  const [effort, duty] = [at(at(degrees, 2), 1), at(at(degrees, 2), 2)];
  const down = rng.int(1, effort - 1);
  const turn = at(w, 2) - down * at(w, 1);
  const later = x + turn;
  if (![x, y, later].every((p) => p > low + 20 && p < high - 20) || x === y || turn === 0 || duty > 4) return null;
  const [k1, k2, jx, jy] = g.jobs as [string, string, string, string];
  const line = (i: number) => w.map((f, j) => `${f} × ${at(at(degrees, i), j)}`).join(' + ');
  return {
    prompt: {
      text: `${g.firm} rates its jobs by weighted points. The points for a factor are its weight × the degree of the job, from 1 to 5. The table shows the weights and the degrees of four jobs.\n\nThe pay of two key jobs is accepted by all: ${inr(base)} a month for the ${k1} and ${inr(pay(high))} for the ${k2}. Pay is to rise evenly with the points.\n\n(a) Find the points of the four jobs.\n(b) What does a point bring, and what should the ${jx} and the ${jy} earn?\n(c) ${g.change}. For the ${jx}, the degree for effort falls from ${effort} to ${effort - down}, and the degree for responsibility rises from ${duty} to ${duty + 1}. What should the job earn then?\n(d) The present ${jy} is often late. A manager wants to cut the points of the job for this reason. Answer the manager.`,
      tables: [{ head: ['Factor', 'Weight', cap(k1), cap(k2), cap(jx), cap(jy)], rows: FACTORS.map((f, i) => [f, num(at(w, i)), ...degrees.map((d) => num(at(d, i)))]) }],
    },
    conventions: ['Pay follows a straight line through the two key jobs.'],
    checkpoints: [
      plainCheck('x', `Points of the ${jx}`, x, 'Weight × degree for each of the four factors, then add.'),
      plainCheck('y', `Points of the ${jy}`, y, 'Weight × degree for each of the four factors, then add.'),
      rupeeCheck('rate', 'Pay for one point', rate, 'Difference in pay of the key jobs ÷ difference in their points.'),
      rupeeCheck('px', `Monthly pay of the ${jx}`, pay(x), 'Start from the pay of a key job and add or take off the points between.', (o) => base + (o.rate ?? 0) * ((o.x ?? 0) - low)),
      rupeeCheck('py', `Monthly pay of the ${jy}`, pay(y), 'The same line as for the other job.', (o) => base + (o.rate ?? 0) * ((o.y ?? 0) - low)),
      rupeeCheck('new', `Monthly pay of the ${jx} after the change`, pay(later), 'Work out what each change of a degree does to the points.', (o) => (o.px ?? 0) + turn * (o.rate ?? 0)),
    ],
    answer: [
      { text: `**(a) Points**\n${g.jobs.map((j, i) => `- ${cap(j)}: ${line(i)} = **${num(at(points, i))}**`).join('\n')}` },
      { text: `**(b) Pay**\nThe key jobs are ${num(high)} − ${num(low)} = ${num(high - low)} points and ${num(pay(high))} − ${num(base)} = ${inr(pay(high) - base)} apart. So a point brings **${inr(rate)}**.\n${cap(jx)}: ${num(base)} + (${num(x)} − ${num(low)}) × ${rate} = **${inr(pay(x))}**\n${cap(jy)}: ${num(base)} + (${num(y)} − ${num(low)}) × ${rate} = **${inr(pay(y))}**` },
      { text: `**(c) The changed job**\nEffort: ${down} degree${down === 1 ? '' : 's'} less × ${at(w, 1)} = ${num(down * at(w, 1))} points less. Responsibility: 1 degree more × ${at(w, 2)} = ${num(at(w, 2))} points more. The job now has ${num(x)} − ${num(down * at(w, 1))} + ${num(at(w, 2))} = ${num(later)} points.\nPay: ${num(pay(x))} ${turn < 0 ? '−' : '+'} ${num(Math.abs(turn))} × ${rate} = **${inr(pay(later))}**. The content of the job has changed, so a new description and a new rating are right.` },
      { text: `**(d) Answer to the manager**\nThe points must stay. Job evaluation rates what the job asks for, and that is the same whoever holds it. Being late is a matter of the person. It belongs in **merit rating** or in a talk with the ${jy}. If the points were cut, the next holder would be paid too little for the same job.` },
    ],
    guide: [
      step(1, 'Weights multiplied by degrees for each factor'),
      step(1, 'Points of all four jobs added correctly'),
      step(1, `Pay for one point found from the key jobs: ${inr(rate)}`),
      step(1, `Pay of the ${jx} and the ${jy}: ${inr(pay(x))} and ${inr(pay(y))}`),
      step(1, `Points of the ${jx} changed for both factors`),
      step(1, `New pay of ${inr(pay(later))} found`),
      step(1, 'Job evaluation told apart from merit rating, with advice to the manager'),
    ],
    watch: [
      'The line of pay does not start at nil. Do not multiply all points by the pay for a point.',
      'A change of one degree counts as many points as the weight of the factor.',
      'In (d), speak about the case. A definition alone is not an answer.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.tables?.[0];
  const rows = (t?.rows ?? []).map((r) => r.slice(1).map(Number));
  const p = [1, 2, 3, 4].map((c) => sum(rows.map((r) => at(r, 0) * at(r, c))));
  const [low, high, x, y] = p as [number, number, number, number];
  const [w1, w2] = [grab(s, /all: ₹ ([\d,]+)/), grab(s, /month for the .*? and ₹ ([\d,]+)/)];
  const rate = (w2 - w1) / (high - low);
  const down = grab(s, /effort falls from (\d)/) - grab(s, /effort falls from \d to (\d)/);
  const later = x - down * at(at(rows, 1), 0) + at(at(rows, 2), 0);
  // The pay is worked down from the upper key job here.
  const pay = (q: number) => w2 - rate * (high - q);
  return agrees(s, { x, y, rate, px: pay(x), py: pay(y), new: pay(later) });
}

export const pointsUnit = unitsFor('T15')(1, 'Points and pay of four jobs', 'Weighted points, pay from two key jobs, a changed job, and merit rating told apart', { build, verify });
