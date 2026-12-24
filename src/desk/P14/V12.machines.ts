/** V12.d3: two machines tested on the same random numbers. Averages, spreads, the poorest run, and advice that fits what the firm can bear. */
import type { Rng } from '@/generators/rng';
import { annuityFactor } from '@/engine/finance/investment';
import type { DeskSheet } from '../types';
import { LAKH, LAKH_NOTE, RULE, amount, around, at, average, cellNumber, cellOf, dec, draw, grab, inLakh, money, near, patient, pickChances, pickPlace, spread, squaresLine, two, type Unsure } from './V12.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const RUNS = [0, 1, 2, 3] as const;
const PICK = { a: '**Choose Machine A.**', b: '**Choose Machine B.**' } as const;

interface Machine { outlay: number; each: number; fixed: number }
const npvs = (x: Machine, units: readonly number[], A: number) => units.map((u) => near((u * x.each - x.fixed) * A) - x.outlay);

function build(rng: Rng): DeskSheet | null {
  const w = pickPlace(rng);
  // Boats are not sold by the thousand.
  if (w.plan.includes('boats')) return null;
  const [years, ratePct] = [rng.int(4, 8), rng.pick([5, 6, 7])];
  const A = annuityFactor(ratePct, years, 3);
  const [from, by] = [rng.step(3000, 9000, 1000), rng.step(1000, 3000, 500)];
  const demand: Unsure = { values: [from, from + by, from + 2 * by], chances: pickChances(rng) };
  const numbers = RUNS.map(() => rng.int(0, 99));
  const units = numbers.map((n) => draw(demand, n));
  const price = rng.step(600, 2000, 50);
  const a: Machine = { outlay: rng.step(20, 90, 2) * LAKH, each: rng.step(150, 0.4 * price, 10), fixed: rng.step(2, 8, 1) * LAKH };
  const b: Machine = { outlay: a.outlay + rng.step(20, 120, 2) * LAKH, each: a.each + rng.step(100, 500, 10), fixed: a.fixed + rng.step(0, 6, 1) * LAKH };
  if (b.each > 0.75 * price) return null;
  const [na, nb] = [npvs(a, units, A), npvs(b, units, A)];
  const [ma, mb] = [near(average(na)), near(average(nb))];
  const [sa, sb] = [near(around(na, ma)), near(around(nb, mb))];
  const lossB = -Math.min(...nb);
  const lossA = -Math.min(...na);
  if (new Set(units).size < 3 || ma < 3 * LAKH || mb < ma * 1.1 || mb > 3 * ma || lossB < 6 * LAKH || lossA > 0.5 * lossB || mb > 0.6 * b.outlay) return null;
  const reserve = near((lossB * rng.pick([0.6, 0.7, 0.8, 1.25, 1.4, 1.6])) / LAKH) * LAKH;
  const takeB = lossB <= reserve;
  if (takeB !== rng.bool() || lossA > 0.9 * reserve || Math.abs(lossB - reserve) < 0.08 * lossB || !clean(ma, mb, sa, sb, lossB)) return null;
  const [ca, cb] = [sa / ma, sb / mb];
  if (Math.abs(ca - cb) < 0.04) return null;
  const poorest = Math.min(...units);
  const saysA = lossA > 0 ? `Machine A would lose only ${inr(lossA)} there` : `Machine A would still reach an NPV of ${inr(-lossA)} there`;
  return {
    prompt: {
      text: `${w.firm} plans ${w.plan}. It can buy Machine A, which is cheap to buy, or Machine B, which is cheap to run. Both last ${years} years. Each unit sells for ${inr(price)}. Only the number of units sold a year is uncertain. In a run it is the same in every year.\n\nThe planners test both machines with the **same** random numbers and discount at the risk-free rate of ${ratePct}%. The firm can bear a loss of present value of up to ${inr(reserve)}.\n\n(a) Work out the NPV of both machines in the four runs.\n(b) Work out average and standard deviation for both.\n(c) How large is the loss of Machine B in its poorest run?\n(d) Advise the firm. Say also why the same random numbers were used.`,
      tables: [
        { caption: 'The machines', head: ['Item', 'Machine A', 'Machine B'], rows: [
          ['Outlay (₹)', num(a.outlay), num(b.outlay)],
          ['Variable cost per unit (₹)', num(price - a.each), num(price - b.each)],
          ['Fixed costs paid in cash a year (₹)', num(a.fixed), num(b.fixed)],
        ] },
        { caption: 'Units sold a year', head: ['Units', 'Chance'], rows: demand.values.map((v, i) => [num(v), `${at(demand.chances, i)}%`]) },
        { caption: 'Random numbers', head: ['Run', 'Number'], rows: numbers.map((n, i) => [String(i + 1), two(n)]) },
      ],
    },
    conventions: [`${RULE} ₹ 1 a year for ${years} years is worth ₹ ${dec(A, 3)} today.`, LAKH_NOTE, 'Tax and scrap value are left out.'],
    checkpoints: [
      amount('ma', 'Average NPV of Machine A', ma, 'NPV of each run: (units × contribution − fixed costs) × factor − outlay.', undefined, 0.0002),
      amount('sa', 'Standard deviation of Machine A', sa, 'Distances from the average, squared, averaged, and the root.', (own) => near(around(na, own.ma ?? 0)), 0.0008),
      amount('mb', 'Average NPV of Machine B', mb, 'Same steps with the figures of Machine B.', undefined, 0.0002),
      amount('sb', 'Standard deviation of Machine B', sb, 'Same steps with the runs of Machine B.', (own) => near(around(nb, own.mb ?? 0)), 0.0008),
      amount('loss', 'Loss of Machine B in its poorest run', lossB, 'Look at the run with the fewest units.', undefined, 0.0002),
    ],
    answer: [
      { text: `**(a) Four runs**\nContribution per unit: A ${inr(a.each)}, B ${inr(b.each)}.`, tables: [{ caption: 'NPV in rupees', head: ['Run', 'Units a year', 'Machine A', 'Machine B'], rows: RUNS.map((i) => [String(i + 1), num(at(units, i)), cellOf(at(na, i)), cellOf(at(nb, i))]) }] },
      { text: `Run 1, Machine A: (${num(at(units, 0))} × ${inr(a.each)} − ${inr(a.fixed)}) × ${dec(A, 3)} − ${inr(a.outlay)} = ${money(at(na, 0))}.` },
      { text: `**(b) Average and spread**\nMachine A: average **${inr(ma)}**. ${squaresLine(na, ma)} ÷ 4, then the root: ₹ ${inLakh(sa)} lakh, or **${inr(sa)}**.\nMachine B: average **${inr(mb)}**. ${squaresLine(nb, mb)} ÷ 4, then the root: ₹ ${inLakh(sb)} lakh, or **${inr(sb)}**.\nRisk for each rupee of the average: A ${dec(ca, 2)}, B ${dec(cb, 2)}.` },
      { text: `**(c) Poorest run**\nWith ${num(poorest)} units, Machine B has an NPV of ${money(-lossB)}, a loss of **${inr(lossB)}**.` },
      { text: `**(d) Advice**\n${takeB
        ? `${PICK.b} Its average is higher by ${inr(mb - ma)}. It spreads more than A, but the loss of its poorest run, ${inr(lossB)}, lies within the ${inr(reserve)} that the firm can bear.`
        : `${PICK.a} Machine B has the higher average, by ${inr(mb - ma)}. But in a poor run it would lose ${inr(lossB)}, more than the ${inr(reserve)} that the firm can bear. ${saysA}.`}\nThe poorest run is no freak: demand of ${num(poorest)} units has a chance of ${at(demand.chances, demand.values.indexOf(poorest))}%. Four runs are too few to be sure of the averages, so the test should be repeated with some thousand runs.\n**Same numbers:** both machines meet the same demand in each run. So neither has better luck, and the difference comes from the machines alone.` },
    ],
    guide: [
      step(1, 'NPVs of Machine A and Machine B in four runs, with units looked up correctly'),
      step(0.5, `Average of A: ${inr(ma)}`),
      step(1, `Standard deviation of A: ${inr(sa)}`),
      step(0.5, `Average of B: ${inr(mb)}`),
      step(1, `Standard deviation of B: ${inr(sb)}`),
      step(0.5, `Poorest run of B: loss of ${inr(lossB)}`),
      step(1, 'Loss compared with what the firm can bear'),
      step(1, takeB ? 'Clear advice for Machine B' : 'Clear advice for Machine A'),
      step(0.5, 'Same random numbers: same luck for both'),
    ],
    watch: [
      'Fixed costs come every year, so they belong inside the bracket with the annuity factor.',
      'Use the average of the machine itself when you find its distances.',
      'A higher average is no help if the firm cannot live through the poorest run.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cell = (t: number, r: number, c: number) => cellNumber((s.prompt.tables?.[t]?.rows[r]?.[c] ?? '').replace('%', ''));
  const price = grab(s, /sells for ₹ ([\d,]+)/);
  const A = Number(/is worth ₹ ([\d.]+) today/.exec(s.conventions[0] ?? '')?.[1]);
  const demand: Unsure = { values: [0, 1, 2].map((r) => cell(1, r, 0)), chances: [0, 1, 2].map((r) => cell(1, r, 1)) };
  const units = RUNS.map((i) => draw(demand, cell(2, i, 1)));
  const [na = [], nb = []] = [1, 2].map((c) => npvs({ outlay: cell(0, 0, c), each: price - cell(0, 1, c), fixed: cell(0, 2, c) }, units, A));
  const shown = (id: string) => s.checkpoints.find((c) => c.id === id)?.value ?? NaN;
  const loss = -Math.min(...nb);
  const takeB = loss <= grab(s, /value of up to ₹ ([\d,]+)/);
  return Math.abs(spread(na) - shown('sa')) <= 1 && Math.abs(spread(nb) - shown('sb')) <= 1 && (s.answer[4]?.text ?? '').includes(takeB ? PICK.b : PICK.a) &&
    agrees(s, { ma: near(average(na)), sa: shown('sa'), mb: near(average(nb)), sb: shown('sb'), loss });
}

export const machinesUnit = unitsFor('V12')(3, 'Two machines, the same luck', 'NPVs of two machines on the same random numbers, average and spread of each, the poorest run, and advice', { build: patient(build, 6000), verify });
