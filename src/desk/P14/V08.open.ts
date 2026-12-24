/** V08.d2: independent years, each with three possible flows. Mean, spread, chance of a negative NPV and of an index above a level, and the highest outlay. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { LAKH, at, d2, d3, dot, f3, readNum, tidy, upTo } from './V07.shared';
import { FROM_MIDDLE, areas, cases, casesBelow, f2, f4, mid, printedArea, share, zOf } from './V08.shared';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Barsana Boats', plan: 'a boat for lake tours', cause: 'the weather of the holiday weeks', talk: 'the boat builder' },
  { firm: 'Himani Ice Works', plan: 'an ice plant near a fishing port', cause: 'the catch of the year', talk: 'the maker of the plant' },
  { firm: 'Phagun Colours', plan: 'a mill for festival colours', cause: 'the rain in the festival week', talk: 'the maker of the mill' },
  { firm: 'Sahyadri Cherries', plan: 'a cooling hall for cherries', cause: 'the frost of the spring', talk: 'the builder of the hall' },
  { firm: 'Taal Drums', plan: 'a stage for open-air concerts', cause: 'the number of dry evenings', talk: 'the builder of the stage' },
  { firm: 'Anila Parks', plan: 'a park for large kites', cause: 'the wind of the season', talk: 'the owner of the land' },
] as const;
/** Chances of low, middle and high with the share of the step that is the standard deviation: 0.18 + 0.18 = 0.6 squared. */
const SHAPES = [[0.18, 0.6], [0.32, 0.8], [0.125, 0.5]] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const rf = rng.int(5, 8);
  const years = upTo(3).map(() => {
    const [p, k] = rng.pick(SHAPES);
    const [m, d] = [rng.int(10, 24) * LAKH, rng.int(3, 8) * LAKH];
    return { p, m, d, sd: tidy(k * d) };
  });
  const fs = upTo(3).map((n) => f3(rf, n));
  const pv = dot(years.map((y) => y.m), fs);
  const outlay = Math.round((pv * rng.int(74, 95)) / 100 / LAKH) * LAKH;
  const mean = tidy(pv - outlay);
  const parts = years.map((y, i) => tidy(y.sd * at(fs, i)));
  const raw = Math.hypot(...parts);
  const sd = near(raw);
  const index = rng.pick([1.1, 1.15, 1.2]);
  const need = tidy(outlay * (index - 1));
  const [z0, z1] = [zOf(0, mean, raw), zOf(need, mean, raw)];
  if (!z0 || !z1 || z0 < -3 || z0 > -0.5 || Math.abs(z1) > 2.2 || Math.abs(z1) < 0.1 || years.some((y) => y.d >= y.m) || new Set(years.map((y) => y.p)).size < 2) return null;
  const top = near(pv - 1.28 * raw);
  const [neg, above] = [casesBelow(z0), 10000 - casesBelow(z1)];
  const room = top - outlay;
  if (Math.abs(room) < 40000 || !clean(pv, mean, sd, neg, above, top)) return null;
  const asked = rng.pick([2, 3, 4]) * LAKH;
  const ok = room >= asked;
  const kind = ok ? 'agree' : room > 0 ? 'offer less' : 'too dear already';
  if (kind !== rng.pick(['agree', 'offer less', 'too dear already']) || Math.abs(room - asked) < 30000) return null;
  const chance = (x: number) => String(tidy(x));
  return {
    prompt: {
      text: `${c.firm} plans ${c.plan} for ${inr(outlay)}. It will run for three years. The flow of a year depends on ${c.cause}, and one year tells nothing about the next. The table shows the three possible flows of each year. The low and the high flow are equally likely, and the chance of each is given.\n\nThe risk-free rate is ${rf}%.\n\n(a) Find the expected NPV and its standard deviation.\n(b) How likely is a negative NPV?\n(c) How likely is a profitability index above ${d2(index)}?\n(d) The board wants the chance of a negative NPV to be 10% at most. What is the highest outlay? ${c.talk.charAt(0).toUpperCase()}${c.talk.slice(1)} now asks for ${inr(asked)} more than planned. Advise the board.`,
      tables: [
        { caption: 'Possible flows (₹)', head: ['Year', 'Low', 'Middle', 'High', 'Chance of low, and of high', `Factor at ${rf}%`], rows: years.map((y, i) => [String(i + 1), num(y.m - y.d), num(y.m), num(y.m + y.d), chance(y.p), d3(at(fs, i))]) },
        areas([z0, z1]),
      ],
    },
    conventions: ['Each flow comes at the end of its year. The outlay is certain. Index = present value of the flows ÷ outlay.', `${FROM_MIDDLE} A tail of 10% begins at z = 1.28.`],
    checkpoints: [
      amount('pv', 'Expected present value of the flows', pv, 'Low and high are equally likely and equally far from the middle. What is the average?'),
      amount('mean', 'Expected NPV', mean, 'Take off the outlay.', (own) => (own.pv ?? 0) - outlay),
      amount('sd', 'Standard deviation of the NPV', sd, 'First the standard deviation of each year. Bring it to today, square, add, and take the root.', undefined, 0.002),
      cases('neg', 'Chance of a negative NPV', neg, 'z = expected NPV ÷ standard deviation. What is left of one half?'),
      cases('above', `Chance of an index above ${d2(index)}`, above, 'Turn the index into an NPV. On which side of the mean does it lie?'),
      amount('top', 'Highest outlay for a chance of 10%', top, 'Expected present value less 1.28 standard deviations.', (own) => near((own.pv ?? 0) - 1.28 * (own.sd ?? 0)), 0.0005),
    ],
    answer: [
      {
        text: '**(a) Mean and spread**\nLow and high lie equally far from the middle and are equally likely. So the middle flow is the expected one. Variance of a year = 2 × chance × distance².',
        tables: [
          { caption: 'Each year (₹)', head: ['Year', 'Expected flow', 'Standard deviation of the year', 'Expected flow today', 'Standard deviation today'], rows: [...years.map((y, i) => [String(i + 1), num(y.m), `√(2 × ${chance(y.p)}) × ${num(y.d)} = ${num(y.sd)}`, num(tidy(y.m * at(fs, i))), num(at(parts, i))]), ['**Sum**', '', '', `**${num(pv)}**`, '']] },
        ],
      },
      { text: `Expected NPV: ${num(pv)} − ${num(outlay)} = **${inr(mean)}**.\nIndependent years: √(${parts.map((x) => `${num(x)}²`).join(' + ')}) = **${inr(sd)}**.` },
      { text: `**(b) Negative NPV**\nz = (0 − ${num(mean)}) ÷ ${num(sd)} = ${f2(z0)}. 0.5 − ${f4(mid(z0))} = ${f4(neg / 10000)}: **${num(neg)}** cases in 10,000, or ${share(neg)}.` },
      { text: `**(c) Index above ${d2(index)}**\nThis needs an NPV above ${tidy(index - 1)} × ${num(outlay)} = ${inr(need)}.\nz = (${num(need)} − ${num(mean)}) ÷ ${num(sd)} = ${f2(z1)}. The level lies ${z1 < 0 ? 'below' : 'above'} the mean: 0.5 ${z1 < 0 ? '+' : '−'} ${f4(mid(z1))} = ${f4(above / 10000)}, that is **${num(above)}** cases in 10,000, or ${share(above)}.` },
      {
        text: [
          '**(d) Highest outlay and advice**',
          `${num(pv)} − 1.28 × ${num(sd)} = **${inr(top)}**. ${room > 0 ? `This is ${inr(room)} more than planned.` : `This is ${inr(-room)} less than planned.`}`,
          ok
            ? `**Agree to the higher price.** With ${inr(outlay + asked)} the outlay stays below the limit, and the chance of a negative NPV stays below 10%.`
            : room > 0
              ? `**Refuse the higher price.** ${inr(outlay + asked)} is above the limit. The board can offer ${inr(room)} more at most.`
              : `**Refuse the higher price.** Even the planned outlay breaks the rule: the chance of a negative NPV is ${share(neg)}. The plan needs a lower price or a higher flow.`,
          `All this rests on independent years. If ${c.cause} should tend to be poor for several years in a row, the spread is larger and the limit lower.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Expected present value of ${inr(pv)} and expected NPV of ${inr(mean)}`),
      step(1, 'Standard deviation of each year from its three flows'),
      step(1, `Root of the sum of squares: ${inr(sd)}`),
      step(1, `Chance of a negative NPV: ${share(neg)}`),
      step(1, `Index turned into an NPV of ${inr(need)}, chance ${share(above)}`),
      step(1, `Highest outlay ${inr(top)}`),
      step(0.5, ok ? 'Advice to agree to the higher price' : 'Advice to refuse the higher price'),
      step(0.5, 'The assumption of independent years, and what happens without it'),
    ],
    watch: [
      'Discount the standard deviation before you square it.',
      'For the index, do not use nil as the level.',
      'The table begins in the middle of the curve. Make a small sketch before you add or subtract one half.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(readNum));
  const [outlay = NaN, asked = NaN] = (s.prompt.text.match(/₹ [\d,]+\d/g) ?? []).map(readNum);
  const index = grab(s, /index above (\d\.\d\d)/);
  let [pv, variance] = [0, 0];
  for (const r of rows) {
    const [, a = NaN, b = NaN, c = NaN, p = NaN, f = NaN] = r;
    const m = p * a + (1 - 2 * p) * b + p * c;
    pv += m * f;
    variance += (p * (a - m) ** 2 + (1 - 2 * p) * (b - m) ** 2 + p * (c - m) ** 2) * f * f;
  }
  const [mean, sd] = [pv - outlay, Math.sqrt(variance)];
  const tail = (z: number) => 0.5 - Math.sign(z) * printedArea(s, 1, z);
  const top = pv - 1.28 * sd;
  return (s.answer[s.answer.length - 1]?.text ?? '').includes(top >= outlay + asked ? '**Agree to' : '**Refuse') && agrees(s, { pv: near(pv), mean: near(mean), sd: near(sd), neg: Math.round(1e4 * tail(mean / sd)), above: Math.round(1e4 * tail((outlay * (index - 1) - mean) / sd)), top: near(top) });
}

export const openUnit = unitsFor('V08')(2, 'Three years that stand alone', 'Expected NPV and spread from three possible flows a year, chances from the curve, and the highest outlay', { build: patient(build, 3000), verify });
