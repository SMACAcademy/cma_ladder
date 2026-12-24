/** V12.d1: a whole question. Five runs with outlay, cash flow and life drawn, their average and spread, the long run, the worst mixture, and advice. */
import type { Rng } from '@/generators/rng';
import { annuityFactor } from '@/engine/finance/investment';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { LAKH, LAKH_NOTE, RULE, amount, around, at, average, cellNumber, cellOf, dec, draw, grab, inLakh, longRun, money, near, patient, pickChances, pickPlace, ranges, spread, squaresLine, two, type Unsure } from './V12.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const RUNS = [0, 1, 2, 3, 4] as const;
const GO = '**Go ahead, after a larger simulation.**';
const STOP = '**Do not go ahead in this form.**';

interface Model { outlay: Unsure; cash: Unsure; life: Unsure; factors: readonly number[] }
interface Draws { outlay: number[]; cash: number[]; life: number[] }
function work(m: Model, d: Draws) {
  const runs = RUNS.map((i) => {
    const [o, c, n] = [draw(m.outlay, at(d.outlay, i)), draw(m.cash, at(d.cash, i)), draw(m.life, at(d.life, i))];
    const f = at(m.factors, m.life.values.indexOf(n));
    const pv = near(c * f);
    return { o, c, n, f, pv, npv: pv - o };
  });
  const npvs = runs.map((r) => r.npv);
  const meanFactor = longRun({ values: m.factors, chances: m.life.chances });
  return {
    runs, npvs, meanFactor,
    mean: near(average(npvs)),
    long: near(longRun(m.cash) * meanFactor - longRun(m.outlay)),
    worst: Math.max(...m.outlay.values) - near(Math.min(...m.cash.values) * Math.min(...m.factors)),
  };
}

function build(rng: Rng): DeskSheet | null {
  const w = pickPlace(rng);
  const ratePct = rng.pick([5, 6, 7]);
  const shortest = rng.int(4, 6);
  const life: Unsure = { values: [shortest, shortest + 1, shortest + 2], chances: pickChances(rng) };
  const factors = life.values.map((n) => annuityFactor(ratePct, n, 3));
  const [o, oStep] = [rng.step(50, 160, 5) * LAKH, rng.step(5, 20, 5) * LAKH];
  const first = rng.pick([50, 60, 70]);
  const outlay: Unsure = { values: [o, o + oStep], chances: [first, 100 - first] };
  const [c, cStep] = [rng.step(8, 40, 1) * LAKH, rng.step(2, 10, 1) * LAKH];
  const cash: Unsure = { values: [c, c + cStep, c + 2 * cStep], chances: pickChances(rng) };
  const five = () => RUNS.map(() => rng.int(0, 99));
  const d: Draws = { outlay: five(), cash: five(), life: five() };
  const m: Model = { outlay, cash, life, factors };
  const { runs, npvs, meanFactor, mean, long, worst } = work(m, d);
  const lost = npvs.filter((x) => x < 0);
  if (lost.length !== 1 || long < 3 * LAKH || long > 0.35 * o || mean < 2 * LAKH || worst < 8 * LAKH || Math.abs(mean - long) < LAKH) return null;
  if (new Set(npvs).size < 5 || new Set(runs.map((r) => r.n)).size < 2 || new Set(runs.map((r) => r.o)).size < 2) return null;
  const [best, loss] = [Math.max(...npvs), -at(lost, 0)];
  const [iBest, iLoss] = [npvs.indexOf(best), npvs.indexOf(-loss)];
  const sd = near(around(npvs, mean));
  const reserve = near((worst * rng.pick([0.4, 0.55, 0.7, 1.3, 1.5, 1.8])) / LAKH) * LAKH;
  const go = worst <= reserve;
  if (loss === worst || go !== rng.bool() || Math.abs(worst - reserve) < 0.08 * worst || !go && loss > reserve || !clean(best, loss, mean, sd, long, worst)) return null;
  const others = npvs.reduce((s, x, i) => (i === iBest || i === iLoss ? s : s + x), 0);
  const chanceWorst = (at(outlay.chances, 1) * at(cash.chances, 0) * at(life.chances, 0)) / 10_000;
  const list = (u: Unsure, say: (x: number) => string) => u.values.map((v, i) => [say(v), `${at(u.chances, i)}%`]);
  return {
    prompt: {
      text: `${w.firm} plans ${w.plan}. Outlay, yearly cash flow and life are uncertain. They do not depend on each other. In a run, the cash flow is the same in every year of the life.\n\nThe board will judge the risk from the spread of the results. So the runs are discounted at the risk-free rate of ${ratePct}%. The board’s rule is: go ahead only if the expected NPV is above nil **and** the firm could bear even the worst mixture of the three factors. It can bear a loss of present value of up to ${inr(reserve)}.\n\n(a) Give two-digit random numbers to the values of each factor.\n(b) Work out the NPV of each of the five runs.\n(c) Work out the average and the standard deviation of the five NPVs.\n(d) Work out the expected NPV of the project from the chances. Why does the average of the runs differ from it?\n(e) How large is the loss in the worst mixture, and how likely is it? Advise the board.`,
      tables: [
        { caption: 'Outlay', head: ['Outlay (₹)', 'Chance'], rows: list(outlay, num) },
        { caption: 'Cash flow', head: ['Cash flow a year (₹)', 'Chance'], rows: list(cash, num) },
        { caption: 'Life', head: ['Life (years)', 'Chance', `Annuity factor at ${ratePct}%`], rows: list(life, String).map((r, i) => [...r, dec(at(factors, i), 3)]) },
        { caption: 'Random numbers', head: ['Run', 'Outlay', 'Cash flow', 'Life'], rows: RUNS.map((i) => [String(i + 1), two(at(d.outlay, i)), two(at(d.cash, i)), two(at(d.life, i))]) },
      ],
    },
    conventions: [RULE, LAKH_NOTE, 'Tax and scrap value are left out.'],
    checkpoints: [
      amount('best', 'NPV of the best of the five runs', best, 'Cash flow × factor of the life drawn, less the outlay drawn.', undefined, 0.0002),
      amount('loss', 'Loss of present value in the one run that loses', loss, 'Its outlay less the present value of its cash flows.', undefined, 0.0002),
      amount('mean', 'Average NPV of the five runs', mean, 'All five runs count, the loss with a minus.', (own) => near(((own.best ?? 0) - (own.loss ?? 0) + others) / 5), 0.0002),
      amount('sd', 'Standard deviation of the five NPVs', sd, 'Square the distances from the average, take their mean, then the root.', (own) => near(around(npvs, own.mean ?? 0)), 0.0008),
      amount('long', 'Expected NPV from the chances', long, 'Expected cash flow × expected annuity factor, less the expected outlay.', undefined, 0.0005),
      amount('worst', 'Loss in the worst mixture', worst, 'Highest outlay, lowest cash flow, shortest life.', undefined, 0.0002),
    ],
    answer: [
      { text: '**(a) Number ranges**', tables: [{ head: ['Factor', 'Value', 'Numbers'], rows: [
        ...ranges(outlay).map((r, i) => ['Outlay', inr(at(outlay.values, i)), r]),
        ...ranges(cash).map((r, i) => ['Cash flow', inr(at(cash.values, i)), r]),
        ...ranges(life).map((r, i) => ['Life', `${at(life.values, i)} years`, r]),
      ] }] },
      { text: '**(b) Five runs**', tables: [{ caption: 'All sums in rupees', head: ['Run', 'Cash flow', 'Life', 'Factor', 'Present value', 'Outlay', 'NPV'], rows: runs.map((r, i) => [String(i + 1), num(r.c), String(r.n), dec(r.f, 3), num(r.pv), num(r.o), `**${cellOf(r.npv)}**`]) }] },
      { text: `**(c) Average and spread**\nSum of the five NPVs: ${money(npvs.reduce((a, b) => a + b, 0))}. ÷ 5 = **${inr(mean)}**.\n${squaresLine(npvs, mean)}\n÷ 5 = ${dec((sd / LAKH) ** 2, 2)}. The root is ₹ ${inLakh(sd)} lakh, or **${inr(sd)}**.` },
      { text: `**(d) Expected NPV**\nExpected cash flow: ${inr(near(longRun(cash)))}. Expected annuity factor: ${dec(meanFactor, 5)}. Expected outlay: ${inr(near(longRun(outlay)))}.\n${inr(near(longRun(cash)))} × ${dec(meanFactor, 5)} − ${inr(near(longRun(outlay)))} = **${inr(long)}**.\nThe average of the runs is ${mean > long ? 'higher' : 'lower'} by ${inr(Math.abs(mean - long))}. Five runs are a tiny sample, so luck decides much. With thousands of runs, the average would come close to the expected NPV.` },
      { text: `**(e) Worst mixture and advice**\nOutlay of ${inr(at(outlay.values, 1))}, cash flow of ${inr(at(cash.values, 0))}, life of ${at(life.values, 0)} years: ${inr(near(at(cash.values, 0) * at(factors, 0)))} − ${inr(at(outlay.values, 1))}, a loss of **${inr(worst)}**.\nChance: ${at(outlay.chances, 1)}% × ${at(cash.chances, 0)}% × ${at(life.chances, 0)}% = ${dec(chanceWorst, 2)}%.\n${go
        ? `${GO} The expected NPV of ${inr(long)} is above nil, and the firm could bear the worst loss, as it lies within ${inr(reserve)}. The runs were not charged for risk, so the board must also find the expected NPV a fair reward for the spread. Some thousand runs would show how often a loss comes up.`
        : `${STOP} The expected NPV of ${inr(long)} is above nil, but the worst loss is more than the ${inr(reserve)} that the firm can bear. The worst mixture is rare, but it would break the board’s rule. A fixed price for the building, a partner or a contract with buyers could cut the loss. Then the simulation should be made again.`}` },
    ],
    guide: [
      step(1, 'Number ranges for all three factors'),
      step(1, 'Outlay, cash flow and life looked up for five runs'),
      step(0.5, `Best run: NPV of ${inr(best)}`),
      step(0.5, `Run with a loss of ${inr(loss)}`),
      step(0.5, `Average of ${inr(mean)}`),
      step(1, `Standard deviation of ${inr(sd)}`),
      step(1, `Expected NPV of ${inr(long)}, and luck of a small sample as the reason for the difference`),
      step(0.5, `Worst mixture: loss of ${inr(worst)}, with its chance`),
      step(1, go ? 'Advice to go ahead that uses both parts of the board’s rule' : 'Advice not to go ahead in this form, because the second part of the rule fails, with a way to mend the plan'),
    ],
    watch: [
      'The first range begins with 00, so a chance of 30% ends at 29 and not at 30.',
      'Use the annuity factor of the life that was drawn in the run.',
      'The five runs are a sample. For the expected NPV, use the chances and not the runs.',
      'The risk-free rate charges nothing for risk. An average above nil is not yet a reason to accept.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = (i: number) => s.prompt.tables?.[i]?.rows ?? [];
  const column = (i: number, c: number) => t(i).map((r) => cellNumber((r[c] ?? '').replace('%', '')));
  const unsure = (i: number): Unsure => ({ values: column(i, 0), chances: column(i, 1) });
  const m: Model = { outlay: unsure(0), cash: unsure(1), life: unsure(2), factors: column(2, 2) };
  const r = work(m, { outlay: column(3, 1), cash: column(3, 2), life: column(3, 3) });
  const reserve = grab(s, /value of up to ₹ ([\d,]+)/);
  const go = r.long > 0 && r.worst <= reserve;
  const sd = near(spread(r.npvs));
  const shown = s.checkpoints.find((c) => c.id === 'sd')?.value ?? NaN;
  return Math.abs(sd - shown) <= 1 && (s.answer[4]?.text ?? '').includes(go ? GO : STOP) &&
    agrees(s, { best: Math.max(...r.npvs), loss: -Math.min(...r.npvs), mean: r.mean, sd: shown, long: r.long, worst: r.worst });
}

export const runsUnit = wholeQuestion(unitsFor('V12')(1, 'Five runs of a plant', 'Number ranges for three factors, five runs, average and spread, the expected NPV, the worst mixture, and advice', { build: patient(build, 6000), verify }));
