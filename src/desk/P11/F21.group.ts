/** F21.d4: a conglomerate that tests every division at one rate: the right rates, two misjudged projects, and the cost. */
import { toDecimals } from '@/engine/math/round';
import { annuityFactor } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { factorText, grab, percentCheck, rupeeCheck, signed, statement, tidy } from './finance.kit';
import { agrees, clean, inr, pickFirm, step, unitsFor } from './kit';

const PAIRS = [['power', 'film'], ['tea', 'hotel'], ['cement', 'software'], ['warehouse', 'game'], ['paper', 'airline'], ['pipe', 'fashion']] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [safe, risky] = rng.pick(PAIRS);
  const [group, w, low, high] = rng.pick([[12, 60, 10, 15], [13, 50, 10, 16], [12, 50, 9, 15], [14, 60, 12, 17], [13, 40, 10, 15], [12, 75, 10, 18], [14, 50, 10, 18], [13, 60, 11, 16], [15, 25, 9, 17], [14, 25, 8, 16]] as const);
  const [n1, n2] = [rng.int(5, 10), rng.int(4, 8)];
  const factor = (r: number, n: number) => annuityFactor(r, n, 3);
  const [s1, sg] = [factor(low, n1), factor(group, n1)];
  const [r1, rg] = [factor(high, n2), factor(group, n2)];
  const [cashS, cashR] = [rng.step(100_000, 400_000, 10_000), rng.step(100_000, 400_000, 10_000)];
  const between = (cash: number, x: number, y: number) => Math.round((cash * (x + (y - x) * rng.pick([0.35, 0.45, 0.55, 0.65]))) / 5000) * 5000;
  const [costS, costR] = [between(cashS, sg, s1), between(cashR, r1, rg)];
  const [gain, wronglyOut] = [tidy(cashS * s1 - costS), tidy(costS - cashS * sg)];
  const [wronglyIn, loss] = [tidy(cashR * rg - costR), tidy(costR - cashR * r1)];
  if (!clean(gain, wronglyOut, wronglyIn, loss) || Math.min(gain, wronglyOut, wronglyIn, loss) < 4000) return null;

  return {
    prompt: {
      text: `${firm} is a group with two divisions. The ${safe} division makes up ${w}% of its value and the ${risky} division the rest. The cost of capital of the group is ${group}%, and head office uses it to test every project. Listed companies in the ${safe} trade have a cost of capital of ${low}%.\n\nEach division has one project this year:\n- The ${safe} project costs ${inr(costS)} and brings in ${inr(cashS)} a year for ${n1} years.\n- The ${risky} project costs ${inr(costR)} and brings in ${inr(cashR)} a year for ${n2} years.\n\n(a) What cost of capital fits the ${risky} division?\n(b) What does head office decide about each project at ${group}%?\n(c) What should be decided, at a rate that fits the risk?\n(d) What do the two mistakes cost the owners? What would such a rule do to the group over the years?`,
      tables: [{ head: ['Annuity factors', `${n1} years`, `${n2} years`], rows: [low, group, high, high + 2].map((r) => [`${r}%`, factorText(factor(r, n1)), factorText(factor(r, n2))]) }],
    },
    conventions: ['The cost of capital of the group is the average of its divisions’ rates, weighted by their value.', 'Each project is as risky as its division. Cash flows are after tax and come at the end of each year.'],
    checkpoints: [
      percentCheck('rate', `Cost of capital that fits the ${risky} division`, high, 'Take off what the other division contributes to the average. Then divide by the weight that is left.'),
      rupeeCheck('gain', `Net present value of the ${safe} project at its own rate`, gain, 'Which row of the table fits its risk?'),
      rupeeCheck('out', `By how much the ${safe} project falls short at the rate of the group`, wronglyOut, 'Take the present value of its cash at that rate from the outlay.'),
      rupeeCheck('loss', `By how much the ${risky} project falls short at its own rate`, loss, 'Use the rate found in part (a).', (o) => costR - cashR * factor(o.rate ?? 0, n2)),
      rupeeCheck('cost', 'What the two wrong decisions cost the owners together', gain + loss, 'One mistake gives up a gain, and the other brings in a loss.', (o) => (o.gain ?? 0) + (o.loss ?? 0)),
    ],
    answer: [
      { text: `**(a) The rate for the ${risky} division**\nShare of the ${safe} division: ${w}% × ${low}% = ${toDecimals((w * low) / 100, 2)}%.\nLeft: ${group}% − ${toDecimals((w * low) / 100, 2)}% = ${toDecimals(group - (w * low) / 100, 2)}%, which comes from ${100 - w}% of the value.\n${toDecimals(group - (w * low) / 100, 2)}% ÷ ${toDecimals((100 - w) / 100, 2)} = **${high}%**.` },
      { text: '**(b) and (c) The two projects at both rates**', tables: [
        statement('Net present values', [`The ${safe} project (₹)`, `The ${risky} project (₹)`], [
          [`Present value of cash at ${group}%`, cashS * sg, cashR * rg],
          ['Less: outlay', -costS, -costR],
          [`**NPV at the rate of the group, ${group}%**`, -wronglyOut, wronglyIn],
          [`Present value of cash at ${low}% and at ${high}%`, cashS * s1, cashR * r1],
          ['Less: outlay, as above', -costS, -costR],
          ['**NPV at the rate that fits the risk**', gain, -loss],
        ]),
      ] },
      { text: `Head office turns down the ${safe} project, with ${signed(-wronglyOut)}, and accepts the ${risky} project, with ${inr(wronglyIn)}.\nBoth decisions are wrong. At ${low}%, the ${safe} project adds **${inr(gain)}** and should be accepted. At ${high}%, the ${risky} project has a net present value of **${signed(-loss)}** and should be rejected.` },
      { text: `**(d) The cost of one rate for all**\nThe group gives up a gain of ${inr(gain)} and takes on a loss of ${inr(loss)}: **${inr(gain + loss)}** in all.\nOver the years, safe projects would be turned down and risky ones accepted. The group would become riskier, and investors would ask for a higher return from it. Each division needs a hurdle rate for its own risk, taken from listed companies in the same trade.` },
    ],
    guide: [
      step(1, `Rate of ${high}% for the ${risky} division`),
      step(1, `The ${safe} project at ${group}%: turned down`),
      step(1, `The ${risky} project at ${group}%: accepted`),
      step(1, `Net present value of ${inr(gain)} for the ${safe} project at ${low}%`),
      step(1, `Shortfall of ${inr(loss)} for the ${risky} project at ${high}%`),
      step(1, `Cost of the two mistakes, ${inr(gain + loss)}`),
      step(1, 'Effect on the risk of the group, and a rate for each division'),
    ],
    watch: [
      'The rate of a group is an average. It fits a project only if the project has the average risk.',
      'Use the column for the life of each project. The two lives may differ.',
      'A sound project that is turned down is a loss as well, though no account will ever show it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [w, group, low] = [g(/makes up (\d+)%/), g(/of the group is (\d+)%/), g(/trade have a cost of capital of (\d+)%/)];
  const rate = (100 * group - w * low) / (100 - w);
  const f = (r: number, c: number) => Number(s.prompt.tables?.[0]?.rows.find((x) => x[0] === `${r}%`)?.[c]);
  const both = [...s.prompt.text.matchAll(/project costs ₹ ([\d,]+) and brings in ₹ ([\d,]+) a year/g)].map((m) => [m[1], m[2]].map((x) => Number((x ?? '').replace(/,/g, ''))) as [number, number]);
  const [[c1, x1], [c2, x2]] = both as [[number, number], [number, number]];
  const [gain, loss] = [x1 * f(low, 1) - c1, c2 - x2 * f(rate, 2)];
  return x2 * f(group, 2) > c2 && agrees(s, { rate, gain, out: c1 - x1 * f(group, 1), loss, cost: gain + loss });
}

export const groupUnit = unitsFor('F21')(4, 'One hurdle rate for two unlike trades', 'The rate for each division, two misjudged projects, and what one rate for all costs', { build, verify });
