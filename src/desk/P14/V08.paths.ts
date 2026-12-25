/** V08.d1: a whole question. Three years whose chances depend on the year before: eight paths, mean, spread, chance of a negative NPV by the list and by the curve, and advice. */
import type { Rng } from '@/generators/rng';
import { deviationOf, expectedOf } from '@/engine/investment/npvSpread';
import { toDecimals } from '@/engine/math/round';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { LAKH, at, bracket, d2, d3, f3, readNum, safeWhole, signed, tidy, upTo } from './V07.shared';
import { FROM_MIDDLE, areas, casesBelow, f2, f4, mid, printedArea, share, zOf } from './V08.shared';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Bijli Bikes', plan: 'a shop for electric bicycles', why: 'riders tell their friends', check: 'whether the town will build the promised cycle lanes' },
  { firm: 'Komal Yoga Halls', plan: 'a yoga hall in a new town', why: 'a full hall draws more people', check: 'how many flats in the new town have been sold' },
  { firm: 'Swad Pickles', plan: 'a range of mango pickles', why: 'buyers stay with a taste they know', check: 'the results of a tasting in twenty shops' },
  { firm: 'Vasudha Nurseries', plan: 'a nursery for garden plants', why: 'a known nursery gets the orders of the town', check: 'the plans of the town for new parks' },
  { firm: 'Akshara Slates', plan: 'a writing tablet for schools', why: 'schools buy what other schools use', check: 'whether three large schools will test the tablet' },
  { firm: 'Jhankar Dance School', plan: 'a dance school for children', why: 'parents ask other parents', check: 'whether two schools will offer the lessons in the afternoon' },
] as const;
const NAMES = ['HHH', 'HHL', 'HLH', 'HLL', 'LHH', 'LHL', 'LLH', 'LLL'];

/** All eight paths: joint chance and NPV. */
function paths(p: number, h: number, l: number, hi: readonly number[], lo: readonly number[], fs: readonly number[], outlay: number) {
  return NAMES.map((name) => {
    let [chance, x, before] = [1, -outlay, p];
    name.split('').forEach((c, i) => {
      chance *= c === 'H' ? before : 1 - before;
      x += (c === 'H' ? at(hi, i) : at(lo, i)) * at(fs, i);
      before = c === 'H' ? h : l;
    });
    return { name, p: tidy(chance), x: tidy(x) };
  });
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const rf = rng.int(5, 8);
  const [p, h, l] = [rng.pick([0.4, 0.5, 0.6, 0.7]), rng.pick([0.7, 0.8, 0.9]), rng.pick([0.2, 0.3, 0.4])];
  const hi = [rng.int(12, 20), rng.int(16, 26), rng.int(18, 30)].map((x) => x * LAKH);
  const lo = [rng.int(4, 9), rng.int(4, 9), rng.int(3, 8)].map((x) => x * LAKH);
  const fs = upTo(3).map((n) => f3(rf, n));
  const outlay = rng.int(20, 42) * LAKH;
  const limit = rng.pick([20, 25, 30, 35]);
  const ends = paths(p, h, l, hi, lo, fs, outlay);
  const [mean, sd] = [near(expectedOf(ends)), near(deviationOf(ends))];
  const lose = near(1000 * ends.filter((e) => e.x < 0).reduce((a, e) => a + e.p, 0));
  const z = zOf(0, expectedOf(ends), deviationOf(ends));
  if (!z || mean < 1.5 * LAKH || Math.abs(z) > 2.5 || ends.some((e) => Math.abs(e.x) < 25000) || !safeWhole(expectedOf(ends))) return null;
  const yes = lose <= 10 * limit;
  if (yes !== rng.pick([true, false]) || Math.abs(lose - 10 * limit) < 15) return null;
  const curve = casesBelow(z);
  const lead = Math.abs(curve - 10 * lose);
  if (lead < 200) return null;
  const [worst, best] = [at(ends, 7), at(ends, 0)];
  const margin = near(1.28 * sd - mean);
  if (margin < 0.5 * LAKH || !clean(mean, sd, lose, -worst.x, margin)) return null;
  const q = (x: number) => String(tidy(x));
  const curveSaysYes = curve <= 100 * limit;
  const squares = ends.map((e) => near((e.p * (e.x - mean) ** 2) / 1e8));
  return {
    prompt: {
      text: `${c.firm} plans ${c.plan}. It costs ${inr(outlay)} now and runs for three years. Each year is high (H) or low (L). Year 1 is high with a chance of ${q(p)}. After a high year, the next one is high with a chance of ${q(h)}, since ${c.why}. After a low year, this chance is only ${q(l)}.\n\nThe risk-free rate is ${rf}%. The board accepts a plan if its expected NPV is positive and the chance of a negative NPV, taken from the list of paths, is **not above ${limit}%**.\n\n(a) List all paths with their joint chances and their NPVs.\n(b) Find the expected NPV, its standard deviation and the coefficient of variation.\n(c) How likely is a negative NPV by the list of paths? How likely is it by the normal curve? Why do the two differ?\n(d) By how much would the outlay have to fall so that, on the normal curve, the chance of a negative NPV is just 10%?\n(e) Advise the board.`,
      tables: [
        { caption: 'Flows (₹)', head: ['Year', 'High', 'Low', `Factor at ${rf}%`], rows: upTo(3).map((n, i) => [String(n), num(at(hi, i)), num(at(lo, i)), d3(at(fs, i))]) },
        areas([z, 1.28]),
      ],
    },
    conventions: ['Each flow comes at the end of its year. The outlay is certain. A negative NPV in brackets.', FROM_MIDDLE],
    checkpoints: [
      amount('worst', 'NPV of the worst path (size, without a sign)', -worst.x, 'Three low years: discount each flow and compare with the outlay.'),
      amount('mean', 'Expected NPV', mean, 'Joint chance × NPV, added over all eight paths.'),
      amount('sd', 'Standard deviation of the NPV', sd, 'Distance of each NPV from the expected one, squared, weighed with the joint chance. Add up and take the root.', undefined, 0.003),
      { id: 'lose', label: 'Chance of a negative NPV by the list, in cases out of 1,000', unit: 'plain', value: lose, tolerance: 0, look: 'Add the joint chances of all paths below nil.' },
      amount('fall', 'How far the worst path lies below the expected NPV', mean - worst.x, 'From the expected NPV down to nil, and on to the worst path.', (own) => (own.mean ?? 0) + (own.worst ?? 0)),
      amount('margin', 'Fall of the outlay for a chance of 10% on the curve', margin, 'The expected NPV has to be 1.28 standard deviations. Each rupee off the outlay adds a rupee to it.', (own) => near(1.28 * (own.sd ?? 0) - (own.mean ?? 0)), 0.009),
    ],
    answer: [
      {
        text: `**(a) Paths**\nExample ${at(ends, 1).name}: chance ${q(p)} × ${q(h)} × ${q(1 - h)} = ${d3(at(ends, 1).p)}. NPV ${num(at(hi, 0))} × ${d3(at(fs, 0))} + ${num(at(hi, 1))} × ${d3(at(fs, 1))} + ${num(at(lo, 2))} × ${d3(at(fs, 2))} − ${num(outlay)} = ${signed(at(ends, 1).x)}.`,
        tables: [{ caption: 'Eight paths (NPV in ₹)', head: ['Path', 'Joint chance', 'NPV', 'Chance × NPV'], rows: [...ends.map((e) => [e.name, d3(e.p), bracket(e.x), bracket(near(e.p * e.x))]), ['**Together**', '**1.000**', '', `**${num(mean)}**`]] }],
      },
      {
        text: `**(b) Mean and spread**\nExpected NPV: **${inr(mean)}**.`,
        tables: [{ caption: 'Weighed squares, in units of ₹ 10,000 squared', head: ['Path', 'Distance from the mean (₹)', 'Chance × distance²'], rows: [...ends.map((e, i) => [e.name, bracket(near(e.x - mean)), num(at(squares, i))]), ['**Variance**', '', `**${num(near(deviationOf(ends) ** 2 / 1e8))}**`]] }],
      },
      { text: `Standard deviation: √${num(near(deviationOf(ends) ** 2 / 1e8))} × ₹ 10,000 = **${inr(sd)}**, worked from the variance before rounding.\nCoefficient of variation: ${num(sd)} ÷ ${num(mean)} = **${d2(sd / mean)}**.` },
      { text: `**(c) Chance of a negative NPV**\nList. Below nil: ${ends.filter((e) => e.x < 0).map((e) => e.name).join(', ')}. This makes **${num(lose)}** cases in 1,000, or ${toDecimals(lose / 10, 1)}%.\nNormal curve: z = (0 − ${num(mean)}) ÷ ${num(sd)} = ${f2(z)}. 0.5 − ${f4(mid(z))} = ${share(curve)}.\nThe curve is smooth and even on both sides. This plan has only eight ends. Good years follow good ones, so many cases lie at the far ends: ${best.name} alone has ${toDecimals(100 * best.p, 1)}% and ${worst.name} ${toDecimals(100 * worst.p, 1)}%. The list is exact for the given chances. The worst path lies **${inr(mean - worst.x)}** below the expected NPV.` },
      { text: `**(d) A lower outlay**\nFor a tail of 10%, nil must lie 1.28 standard deviations below the mean: 1.28 × ${num(sd)} = ${inr(near(1.28 * sd))}. The expected NPV is ${num(mean)}, so the outlay would have to fall by **${inr(margin)}**. The spread stays the same, since the outlay is certain.` },
      {
        text: [
          '**(e) Advice**',
          yes
            ? `**Accept the plan.** The expected NPV is ${inr(mean)}, and the chance of a negative NPV is ${toDecimals(lose / 10, 1)}%, within the limit of ${limit}%.`
            : `**Do not accept the plan as it stands.** The expected NPV of ${inr(mean)} is positive, but the chance of a negative NPV is ${toDecimals(lose / 10, 1)}%, above the limit of ${limit}%.`,
          curveSaysYes === yes ? 'The normal curve leads to the same verdict.' : `The normal curve would ${curveSaysYes ? 'let the plan in' : 'keep the plan out'}. The rule of the board goes by the list, which shows what can really happen.`,
          `The board should also look at the size of a bad result. After three low years the plan is ${inr(-worst.x)} below nil.`,
          `Year 1 tells much about the later years. Before it decides, the firm should find out ${c.check}. It should also ask whether it could stop after a low year 1. This choice is not in the figures.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Eight joint chances, multiplied along the paths, that add up to 1'),
      step(1, `NPVs of the paths at ${rf}%, with the worst at minus ${inr(-worst.x)}`),
      step(1, `Expected NPV of ${inr(mean)}`),
      step(1, `Standard deviation of ${inr(sd)}, from squared distances weighed with the chances`),
      step(0.5, `Coefficient of variation of ${d2(sd / mean)}`),
      step(0.5, `Chance of ${toDecimals(lose / 10, 1)}% by the list`),
      step(0.5, `Chance of ${share(curve)} by the curve, and why it differs`),
      step(0.5, `Outlay lower by ${inr(margin)} for a chance of 10%`),
      step(1, `${yes ? 'Accept' : 'Do not accept'}, with the rule of the board and the size of the worst case`),
    ],
    watch: [
      'Weigh with joint chances. Conditional chances are only the steps on the way.',
      'The chances of year 3 depend on year 2, not on year 1.',
      'Discount at the risk-free rate. The spread already shows the risk.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(readNum));
  const [p, h, l, limit] = [grab(s, /Year 1 is high with a chance of (0\.\d)/), grab(s, /the next one is high with a chance of (0\.\d)/), grab(s, /chance is only (0\.\d)/), grab(s, /not above (\d+)%/)];
  const outlay = readNum(/₹ [\d,]+\d/.exec(t)?.[0] ?? '');
  let [m, sq, bad] = [0, 0, 0];
  for (const a of [1, 0]) for (const b of [1, 0]) for (const c of [1, 0]) {
    const w = (a ? p : 1 - p) * (b ? (a ? h : l) : 1 - (a ? h : l)) * (c ? (b ? h : l) : 1 - (b ? h : l));
    const x = [a, b, c].reduce((v, high, i) => v + at(at(rows, i), high ? 1 : 2) * at(at(rows, i), 3), -outlay);
    m += w * x;
    sq += w * x * x;
    if (x < 0) bad += w;
  }
  const sd = Math.sqrt(sq - m * m);
  const worst = outlay - rows.reduce((v, r) => v + at(r, 2) * at(r, 3), 0);
  const lose = near(1000 * bad);
  return !Number.isNaN(printedArea(s, 1, m / sd)) && (s.answer[s.answer.length - 1]?.text ?? '').includes(lose <= 10 * limit ? '**Accept the plan.**' : '**Do not accept the plan as it stands.**') && agrees(s, { worst: tidy(worst), mean: near(m), sd: near(sd), lose, fall: near(near(m) + worst), margin: near(1.28 * near(sd) - near(m)) });
}

export const pathsUnit = wholeQuestion(unitsFor('V08')(1, 'Eight paths through three years', 'Joint chances, expected NPV, standard deviation, chance of a negative NPV by the list and by the curve, and advice', { build: patient(build, 3000), verify }));
