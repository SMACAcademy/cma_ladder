/** V12.d2: two years that hang together. Four runs, their average, the expected NPV, and what a model without the link would hide. */
import type { Rng } from '@/generators/rng';
import { pvFactor } from '@/engine/finance/investment';
import { linkedDraw } from '@/engine/investment/projectRuns';
import type { DeskSheet } from '../types';
import { LAKH, amount, at, average, cellNumber, cellOf, dec, grab, money, near, patient, percentCheck, pickPlace, two } from './V12.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const RUNS = [0, 1, 2, 3] as const;
interface Model {
  outlay: number;
  /** Poor and good, for each year. */
  first: readonly number[];
  second: readonly number[];
  /** Chance of a poor year 1, of a poor year 2 after a poor one, and after a good one. */
  poor: number; again: number; turn: number;
  f: readonly number[];
  numbers: readonly (readonly [number, number])[];
}
function work(m: Model) {
  const runs = m.numbers.map(([n1, n2]) => {
    const [a, b] = linkedDraw({ values: m.first, chances: [m.poor, 100 - m.poor], number: n1 }, { values: m.second, chances: [[m.again, 100 - m.again], [m.turn, 100 - m.turn]], number: n2 });
    const pv = near(a * at(m.f, 0) + b * at(m.f, 1));
    return { a, b, pv, npv: pv - m.outlay };
  });
  const both = (m.poor * m.again) / 100;
  const secondPoor = both + ((100 - m.poor) * m.turn) / 100;
  const e1 = (at(m.first, 0) * m.poor + at(m.first, 1) * (100 - m.poor)) / 100;
  const e2 = (at(m.second, 0) * secondPoor + at(m.second, 1) * (100 - secondPoor)) / 100;
  const pvPoor = near(at(m.first, 0) * at(m.f, 0) + at(m.second, 0) * at(m.f, 1));
  return { runs, both, secondPoor, apart: (m.poor * m.poor) / 100, e1, e2, long: near(e1 * at(m.f, 0) + e2 * at(m.f, 1) - m.outlay), worst: m.outlay - pvPoor };
}

function build(rng: Rng): DeskSheet | null {
  const w = pickPlace(rng);
  const ratePct = rng.pick([5, 6, 7]);
  const f = [1, 2].map((y) => pvFactor(ratePct, y, 3));
  const [low, up, more] = [rng.step(15, 45, 1) * LAKH, rng.step(12, 40, 1) * LAKH, rng.step(1, 6, 1) * LAKH];
  const m: Model = {
    outlay: rng.step(40, 140, 2) * LAKH,
    first: [low, low + up], second: [low + more, low + up + more],
    poor: rng.pick([30, 40, 50]), again: rng.pick([70, 80, 90]), turn: rng.pick([10, 20, 30]), f,
    numbers: RUNS.map(() => [rng.int(0, 99), rng.int(0, 99)] as const),
  };
  const { runs, both, secondPoor, apart, e1, e2, long, worst } = work(m);
  const npvs = runs.map((r) => r.npv);
  const mean = near(average(npvs));
  const poorRuns = runs.filter((r) => r.a === at(m.first, 0) && r.b === at(m.second, 0)).length;
  // One run of two poor years, at least one of two good ones, and one that turns.
  if (m.turn >= m.poor || poorRuns !== 1 || new Set(npvs).size < 3 || mean < LAKH || long < 2 * LAKH || long > 0.35 * m.outlay || worst < 5 * LAKH || Math.abs(mean - long) < 0.5 * LAKH) return null;
  const best = Math.max(...npvs);
  if (at(runs, npvs.indexOf(best)).b !== at(m.second, 1) || !clean(best, worst, mean, long)) return null;
  const [iBest, iWorst] = [npvs.indexOf(best), npvs.indexOf(-worst)];
  const others = npvs.reduce((s, x, i) => (i === iBest || i === iWorst ? s : s + x), 0);
  return {
    prompt: {
      text: `${w.firm} would spend ${inr(m.outlay)} on ${w.plan} that runs for two years. Each year is either poor or good. A poor first year makes a poor second one more likely. So a simulation draws year 2 from the row that belongs to the result of year 1. The runs are discounted at the risk-free rate of ${ratePct}%.\n\n(a) Work out the NPV of the four runs and their average.\n(b) Work out the chance that both years are poor. What would this chance be in a model that draws year 2 from the same table as year 1, without a look at year 1?\n(c) Work out the expected NPV from the chances, with the link.\n(d) A manager says: “Leave the link out. It only makes the work longer.” Answer in three points.`,
      tables: [
        { caption: 'Cash flows', head: ['Year', 'Poor (₹)', 'Good (₹)', `Factor at ${ratePct}%`], rows: [['1', ...m.first.map(num), dec(at(f, 0), 3)], ['2', ...m.second.map(num), dec(at(f, 1), 3)]] },
        { caption: 'Chances', head: ['Year', 'Poor', 'Good'], rows: [['Year 1', `${m.poor}%`, `${100 - m.poor}%`], ['Year 2 after a poor year 1', `${m.again}%`, `${100 - m.again}%`], ['Year 2 after a good year 1', `${m.turn}%`, `${100 - m.turn}%`]] },
        { caption: 'Random numbers', head: ['Run', 'Year 1', 'Year 2'], rows: m.numbers.map((n, i) => [String(i + 1), two(n[0]), two(n[1])]) },
      ],
    },
    conventions: ['In each row, the numbers 00 to 99 are given first to “poor” and then to “good”, beginning with 00.', 'Tax is left out. Round to whole rupees.'],
    checkpoints: [
      amount('best', 'NPV of the best run', best, 'Both cash flows × the factor of their year, less the outlay.', undefined, 0.0002),
      amount('worst', 'Loss of present value in the run with two poor years', worst, 'Outlay less the present value of two poor years.', undefined, 0.0002),
      amount('mean', 'Average NPV of the four runs', mean, 'The loss counts with a minus.', (own) => near(((own.best ?? 0) - (own.worst ?? 0) + others) / 4), 0.0002),
      percentCheck('both', 'Chance that both years are poor, with the link', both, 'Chance of a poor year 1 × chance that another poor one follows.'),
      amount('long', 'Expected NPV with the link', long, 'Find the total chance of a poor year 2 first. It has two ways.', (own) => near(e1 * at(f, 0) + ((at(m.second, 0) - at(m.second, 1)) * ((own.both ?? 0) + ((100 - m.poor) * m.turn) / 100) / 100 + at(m.second, 1)) * at(f, 1) - m.outlay), 0.0002),
    ],
    answer: [
      { text: '**(a) Four runs**', tables: [{ caption: 'All sums in rupees', head: ['Run', 'Year 1', 'Year 2', 'Present value', 'NPV'], rows: runs.map((r, i) => [String(i + 1), num(r.a), num(r.b), num(r.pv), `**${cellOf(r.npv)}**`]) }] },
      { text: `Average: ${money(npvs.reduce((a, b) => a + b, 0))} ÷ 4 = **${inr(mean)}**.` },
      { text: `**(b) Two poor years**\nWith the link: ${m.poor}% × ${m.again}% = **${both}%**.\nWithout it: ${m.poor}% × ${m.poor}% = ${apart}%.` },
      { text: `**(c) Expected NPV**\nChance of a poor year 2: ${both}% + ${100 - m.poor}% × ${m.turn}% = ${secondPoor}%.\nExpected cash flows: ${inr(near(e1))} in year 1 and ${inr(near(e2))} in year 2.\n${inr(near(e1))} × ${dec(at(f, 0), 3)} + ${inr(near(e2))} × ${dec(at(f, 1), 3)} − ${inr(m.outlay)} = **${inr(long)}**.` },
      { text: `**(d) Answer to the manager**\n1. **The danger would look too small.** Two poor years in a row bring a loss of ${inr(worst)}. They come up in ${both}% of all cases, but the short model shows only ${apart}%.\n2. **Good and bad years would offset each other too often.** The runs would then lie closer to the average than the true results do. Two good years in a row would be too rare as well.\n3. **The board judges the risk from the spread.** If the spread is wrong, the decision rests on a wrong picture. One more table is a small price for this.` },
    ],
    guide: [
      step(0.5, 'Year 2 looked up in the row that belongs to year 1'),
      step(0.5, `Best run: NPV of ${inr(best)}`),
      step(0.5, `Run with two poor years: loss of ${inr(worst)}`),
      step(0.5, `Average of ${inr(mean)}`),
      step(1, `Chance of two poor years: ${both}% with the link, ${apart}% without`),
      step(1, `Expected NPV of ${inr(long)}`),
      step(1, 'Deep losses would come up too rarely without the link'),
      step(1, 'Offsetting years make the spread too small'),
      step(1, 'The board needs the true spread, since it judges the risk from it'),
    ],
    watch: [
      'Look up year 1 first. Only then do you know which row counts for year 2.',
      'A poor year 2 can follow a poor or a good year 1. Add both ways.',
      'Each year has its own factor.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cell = (t: number, r: number, c: number) => cellNumber((s.prompt.tables?.[t]?.rows[r]?.[c] ?? '').replace('%', ''));
  const m: Model = {
    outlay: grab(s, /would spend ₹ ([\d,]+) on/),
    first: [cell(0, 0, 1), cell(0, 0, 2)], second: [cell(0, 1, 1), cell(0, 1, 2)], f: [cell(0, 0, 3), cell(0, 1, 3)],
    poor: cell(1, 0, 1), again: cell(1, 1, 1), turn: cell(1, 2, 1),
    numbers: RUNS.map((i) => [cell(2, i, 1), cell(2, i, 2)] as const),
  };
  const r = work(m);
  const npvs = r.runs.map((x) => x.npv);
  return (s.answer[2]?.text ?? '').includes(`= ${r.apart}%`) && agrees(s, { best: Math.max(...npvs), worst: r.worst, mean: near(average(npvs)), both: r.both, long: r.long });
}

export const linkedUnit = unitsFor('V12')(2, 'Two years that hang together', 'Four runs with a linked second year, their average, the chance of two poor years, the expected NPV, and what a model without the link would hide', { build: patient(build, 4000), verify });
