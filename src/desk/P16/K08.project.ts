/** K08.d1: two processes and one black belt. Defects per million, the level of the table, defects avoided, and the project that is worth more. */
import { table } from '@/content/rich';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, answerText, at, cellsOf, patient, plain } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

interface Process { name: string; one: string; points: readonly number[]; harm: string }
const CASTS: { firm: string; end: string; p: readonly [Process, Process] }[] = [
  { firm: 'Chitrakoot Bank', end: 'In two years, a new computer system will replace both processes.', p: [{ name: 'Loan files', one: 'loan file', points: [20, 25, 40], harm: 'makes a customer wait for money' }, { name: 'Card requests', one: 'card request', points: [5, 8, 10], harm: 'makes a card arrive late' }] },
  { firm: 'Mandara Hospital', end: 'In two years, both will move into a new building with other methods.', p: [{ name: 'Blood tests', one: 'blood test', points: [5, 8, 10], harm: 'can lead to a wrong treatment' }, { name: 'Ward meals', one: 'ward meal', points: [4, 5], harm: 'gives a patient the wrong food' }] },
  { firm: 'Garuda Post', end: 'In two years, a new sorting centre will replace both processes.', p: [{ name: 'Parcels', one: 'parcel', points: [4, 5, 8], harm: 'brings a parcel to the wrong door or too late' }, { name: 'Bills', one: 'bill', points: [10, 16, 20], harm: 'makes a customer call and pay late' }] },
  { firm: 'Lavanya Lamps', end: 'In two years, new models will replace all of this.', p: [{ name: 'Table lamps', one: 'table lamp', points: [10, 20, 25], harm: 'brings a lamp back from the buyer' }, { name: 'Street lamps', one: 'street lamp', points: [25, 40, 50], harm: 'leaves a street in the dark until the repair' }] },
  { firm: 'Sharada Travels', end: 'In two years, an app bought from outside will replace both processes.', p: [{ name: 'Tickets', one: 'ticket', points: [5, 8, 10], harm: 'stops a traveller at the gate' }, { name: 'Hotel bookings', one: 'hotel booking', points: [8, 10, 16], harm: 'leaves a guest without a room' }] },
];
const MILLION = 1_000_000;
const YEARS = 2;
const LEVELS = [[2, 308_538], [3, 66_807], [4, 6_210], [5, 233]] as const;
const levelOf = (rate: number): number => LEVELS.reduce((a, [l, d]) => (rate <= d ? l : a), 0);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const make = (p: Process) => {
    const units = rng.pick([20_000, 25_000, 40_000, 50_000, 80_000, 1_00_000]);
    const points = rng.pick(p.points);
    const from = rng.pick([rng.step(2_000, 6_000, 200), rng.step(8_000, 40_000, 1_000)]);
    const to = Math.round((from * rng.pick([0.05, 0.1, 0.2, 0.3])) / 50) * 50;
    const opps = units * points;
    const defects = (opps * from) / MILLION;
    const gone = (opps * (from - to)) / MILLION;
    const cost = rng.pick([80, 100, 150, 200, 250, 300, 400, 500]);
    const paid = rng.pick([40, 50, 60, 75, 80]);
    const money = (cost * paid) / 100;
    const price = Math.round((gone * money * YEARS * rng.pick([0.3, 0.4, 0.5, 0.6, 0.7])) / 25_000) * 25_000;
    return { ...p, units, points, from, to, opps, defects, gone, cost, paid, money, price, gain: gone * money * YEARS - price };
  };
  const [a, b] = [make(c.p[0]), make(c.p[1])];
  const both = [a, b] as const;
  if (!clean(...both.flatMap((x) => [x.defects, x.gone, x.money, x.gain]))) return null;
  if (both.some((x) => x.price < 1_00_000 || x.price > 60_00_000 || x.defects < 50 || x.gain < 50_000) || a.from === b.from) return null;
  if (Math.abs(a.gain - b.gain) < 0.1 * Math.max(a.gain, b.gain)) return null;
  const [best, rest] = a.gain > b.gain ? [a, b] : [b, a];
  const least = Math.ceil(best.price / (best.money * YEARS));
  const low = (x: { name: string }) => x.name.toLowerCase();
  const line = (x: typeof a) => `**${x.name}:** ${num(x.defects)} ÷ (${num(x.units)} × ${x.points}) × 10,00,000 = **${num(x.from)}**. ${levelOf(x.from) === 5 ? 'This keeps the limit of level 5' : `This is not above ${num(at(LEVELS, levelOf(x.from) - 2)[1])}, but above ${num(at(LEVELS, levelOf(x.from) - 1)[1])}`}: level ${levelOf(x.from)}.`;
  const worse = a.from > b.from ? a : b;
  return {
    prompt: {
      text: `${c.firm} wants to begin with Six Sigma. It has two processes with many defects, and one black belt who can lead **one** project. ${c.end} Until then, no other project can be started, and the lower rate of defects would hold for both years.\n\nA defect in a ${a.one} ${a.harm}. A defect in a ${b.one} ${b.harm}.\n\nA part of the cost of a defect is money paid to others. The rest is time of people on fixed pay, who would have no other work.\n\n(a) Work out the defects per million opportunities of both processes and read their levels from the second table.\n(b) How many defects a year would each project avoid?\n(c) What would each project gain in money over the two years?\n(d) Advise the firm. How many defects a year must the chosen project avoid at least, to earn its cost? What should be settled before the start?`,
      tables: [
        table(['', a.name, b.name], [
          ['Number in a year', num(a.units), num(b.units)],
          ['Opportunities in each', String(a.points), String(b.points)],
          ['Defects in a year', num(a.defects), num(b.defects)],
          ['Cost of a defect', inr(a.cost), inr(b.cost)],
          ['Part of it paid to others', `${a.paid}%`, `${b.paid}%`],
          ['Defects per million after the project', num(a.to), num(b.to)],
          ['Cost of the project, paid once', inr(a.price), inr(b.price)],
        ]),
        table(['Level', 'Defects per million, at most'], LEVELS.map(([l, d]) => [`Level ${l}`, num(d)])),
      ],
    },
    conventions: ['A level is reached when its limit is kept.', 'Volumes stay the same in both years. Ignore interest and tax.'],
    checkpoints: [
      plain('rateA', `${a.name}: defects per million opportunities`, a.from, 'Defects ÷ (number × opportunities in each) × 10,00,000.'),
      plain('rateB', `${b.name}: defects per million opportunities`, b.from, 'The opportunities in each differ from those of the other process.'),
      plain('goneA', `${a.name}: defects avoided in a year`, a.gone, 'Rate now less rate after the project, applied to the opportunities of a year. Some defects remain.', (own) => (a.opps * ((own.rateA ?? 0) - a.to)) / MILLION),
      amount('gainA', `${a.name}: gain over two years`, a.gain, 'Count only the part of the cost that is paid to others.', (own) => (own.goneA ?? 0) * a.money * YEARS - a.price),
      amount('gainB', `${b.name}: gain over two years`, b.gain, 'Two years of savings, but the project is paid for once.', (own) => ((b.opps * ((own.rateB ?? 0) - b.to)) / MILLION) * b.money * YEARS - b.price),
      plain('least', 'Chosen project: least number of defects to be avoided in a year', least, 'Cost of the project ÷ money saved by one defect fewer in each of two years. Round up.'),
    ],
    answer: [
      { text: `**(a) Rates and levels**\n${line(a)}\n${line(b)}` },
      { text: `**(b) Defects avoided in a year**\n${both.map((x) => `**${x.name}:** ${num(x.opps)} opportunities × (${num(x.from)} − ${num(x.to)}) ÷ 10,00,000 = **${num(x.gone)}**`).join('\n')}` },
      { text: `**(c) Gain over two years**\n${both.map((x) => `**${x.name}:** money in a defect ${inr(x.cost)} × ${x.paid}% = ${inr(x.money)}. ${num(x.gone)} × ${inr(x.money)} × 2 = ${inr(x.gone * x.money * YEARS)}, less ${inr(x.price)}: **${inr(x.gain)}**`).join('\n')}` },
      {
        text: [
          '**(d) Advice**',
          `**Start with ${low(best)}.** The project gains ${inr(best.gain)}, which is ${inr(best.gain - rest.gain)} more than the other one.`,
          worse === best ? `This process also has the higher rate of defects. But the rate alone would not be a reason: what counts is how many defects go and what each of them costs in money.` : `The rate of ${low(rest)} is higher, but the rate does not decide. What counts is how many defects go and what each of them costs in money.`,
          `**Least success:** ${inr(best.price)} ÷ (${inr(best.money)} × 2) gives **${num(least)}** defects a year after rounding up. The plan is ${num(best.gone)}, so the project may miss ${num(best.gone - least)} of them before it loses money.`,
          `**Beyond the money:** a defect in a ${rest.one} ${rest.harm}. If the firm sees a danger to people or to its name in this, it may decide the other way. It should then know that this costs ${inr(best.gain - rest.gain)}.`,
          `**Before the start:** goal, limits, team and date on one sheet; the same way of counting defects before and after; somebody outside the team who confirms the savings; an owner who keeps the new rate for two years.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Rates: ${num(a.from)} for ${low(a)} and ${num(b.from)} for ${low(b)}`),
      step(1, `Levels read from the table: ${levelOf(a.from)} and ${levelOf(b.from)}`),
      step(1, `Defects avoided: ${num(a.gone)} and ${num(b.gone)} a year`),
      step(1, `Gain for ${low(a)}: ${inr(a.gain)}`),
      step(1, `Gain for ${low(b)}: ${inr(b.gain)}`),
      step(1, `Advice for ${low(best)}, with its lead, and at least ${num(least)} defects a year`),
      step(1, 'What a defect does to the customer, and what must be settled before the start'),
    ],
    watch: [
      'Free time of people on fixed pay is no money, as long as nobody uses it.',
      'The process with more defects per million need not be the better project.',
      'The rate after the project is not zero. Some defects remain.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [units, points, defects, cost, paid, to, price] = ['Number in a year', 'Opportunities in each', 'Defects in a year', 'Cost of a defect', 'Part of it paid to others', 'Defects per million after the project', 'Cost of the project, paid once'].map((l) => cellsOf(s, l)) as [number[], number[], number[], number[], number[], number[], number[]];
  const x = [0, 1].map((i) => {
    const opps = at(units, i) * at(points, i);
    const gone = at(defects, i) - opps * (at(to, i) / MILLION);
    const money = at(cost, i) * (at(paid, i) / 100);
    return { rate: at(defects, i) / (opps / MILLION), gone, money, gain: YEARS * gone * money - at(price, i), price: at(price, i) };
  });
  const [a, b] = x as [(typeof x)[0], (typeof x)[0]];
  const best = a.gain > b.gain ? a : b;
  let least = 0;
  while (least * best.money * YEARS < best.price - 1e-6) least += 1;
  const names = s.prompt.tables?.[0]?.head ?? [];
  return answerText(s).includes(`**Start with ${String(names[best === a ? 1 : 2]).toLowerCase()}.**`)
    && agrees(s, { rateA: a.rate, rateB: b.rate, goneA: a.gone, gainA: a.gain, gainB: b.gain, least });
}

export const projectUnit = unitsFor('K08')(1, 'Which project first?', 'Defects per million and levels of two processes, defects avoided, gain in money, and the choice of the first project', { build: patient(build, 800), verify });
