/** F21.d5: a whole exam question. Two rivals with the same outlay and life, one that pays early and one that pays late. */
import { toDecimals } from '@/engine/math/round';
import { interpolatedRate, pvFactors } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, closing, dot, factorText, grab, inColumn, rupeeCheck, signed, sum, yearColumn } from './finance.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const PAIRS = [['a bus route', 'a warehouse'], ['a film', 'a cinema hall'], ['a vegetable farm', 'an orchard'], ['a trade fair', 'a training centre'], ['a festival brand', 'a hill resort']] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [quick, slow] = rng.pick(PAIRS);
  const [k, high] = rng.pick([[8, 18], [10, 18], [10, 20], [12, 20]] as const);
  const [f, g] = [pvFactors(k, 5, 3), pvFactors(high, 5, 3)];
  const shape = (parts: readonly number[], size: number) => parts.map((p) => 5000 * Math.round((size * (p + rng.int(-3, 3))) / 100 / 5000));
  const outlay = rng.step(500_000, 1_200_000, 50_000);
  const early = shape([58, 40, 20, 10, 6], outlay);
  const late = shape([8, 16, 26, 44, 60], outlay);
  const [e1, e2, l1, l2] = [dot(early, f) - outlay, outlay - dot(early, g), dot(late, f) - outlay, outlay - dot(late, g)];
  if (!clean(e1, e2, l1, l2) || Math.min(e1, e2) < 8000 || l1 - e1 < 6000 || l2 - e2 < 6000 || new Set([e1, e2, l1, l2]).size < 4) return null;
  const [irrE, irrL] = [interpolatedRate(k, e1, high, -e2), interpolatedRate(k, l1, high, -l2)];
  if (irrE - irrL < 0.5) return null;
  const [gapLow, gapHigh] = [l1 - e1, l2 - e2];
  const cross = interpolatedRate(k, gapLow, high, -gapHigh);
  const factors = (xs: readonly number[]) => xs.map((x) => factorText(x));
  const working = (name: string, flows: readonly number[], over: number, short: number) => closing(
    byYear([['Cash flow (₹)', flows], [`Factor ${k}%`, factors(f)], [`Present value at ${k}% (₹)`, flows.map((x, i) => x * at(f, i))], [`Factor ${high}%`, factors(g)], [`Present value at ${high}% (₹)`, flows.map((x, i) => x * at(g, i))]], 1, name),
    ['**Total**', num(sum(flows)), '', `**${num(over + outlay)}**`, '', `**${num(outlay - short)}**`],
    ['Less: outlay', '', '', num(outlay), '', num(outlay)],
    ['**NPV**', '', '', `**${inColumn(over)}**`, '', `**${inColumn(-short)}**`],
  );

  return {
    prompt: {
      text: `${firm} has one plot of land. It can be used for ${quick} (project E) or for ${slow} (project L), but not for both. Each costs ${inr(outlay)} now and lasts 5 years. The table gives the cash flows after tax. The cost of capital is ${k}%, and money is not short.\n\nOne director wants the project with the higher internal rate of return. Another wants the one with the higher net present value.\n\n(a) Find the net present value of each project at ${k}%.\n(b) Find the internal rate of return of each by interpolation. Use ${k}% and ${high}%.\n(c) Which project do you advise, and why?\n(d) Both projects cost the same and last equally long. Why do the two measures rank them differently?\n(e) At about which cost of capital would the two be equally good? Use the same two rates.`,
      tables: [byYear([['Cash flow of E (₹)', early], ['Cash flow of L (₹)', late], [`Factor at ${k}%`, factors(f)], [`Factor at ${high}%`, factors(g)]])],
    },
    conventions: ['Each outlay is paid now, and cash comes in at the end of each year.', 'Use the factors given. Show the rates to two decimals.'],
    checkpoints: [
      rupeeCheck('e1', `Net present value of E at ${k}%`, e1, 'Each cash flow of E × the factor of its own year, less the outlay.'),
      rupeeCheck('l1', `Net present value of L at ${k}%`, l1, 'The same steps, with the cash flows of L.'),
      rupeeCheck('e2', `By how much the inflows of E fall short of the outlay at ${high}%`, e2, 'At the higher rate the outlay is the larger figure.'),
      rupeeCheck('l2', `By how much the inflows of L fall short of the outlay at ${high}%`, l2, 'Most of its cash comes late, so a high rate takes more off it.'),
      rupeeCheck('gapLow', `By how much L is ahead at ${k}%`, gapLow, 'Set the two net present values side by side.', (o) => (o.l1 ?? 0) - (o.e1 ?? 0)),
      rupeeCheck('gapHigh', `By how much E is ahead at ${high}%`, gapHigh, 'Both are below nil here. Which is nearer to nil, and by how much?', (o) => (o.l2 ?? 0) - (o.e2 ?? 0)),
    ],
    answer: [
      { text: '**Working: present values at both rates**', tables: [working('Project E', early, e1, e2), working('Project L', late, l1, l2)] },
      { text: `**(a) Net present values at ${k}%**\nE: ${inr(e1 + outlay)} − ${inr(outlay)} = **${inr(e1)}**.\nL: ${inr(l1 + outlay)} − ${inr(outlay)} = **${inr(l1)}**.` },
      { text: `**(b) Internal rates of return**\nE: ${k} + ${num(e1)} ÷ (${num(e1)} + ${num(e2)}) × ${high - k} = **${toDecimals(irrE, 2)}%**.\nL: ${k} + ${num(l1)} ÷ (${num(l1)} + ${num(l2)}) × ${high - k} = **${toDecimals(irrL, 2)}%**.` },
      { text: `**(c) Advice**\nBoth projects are sound, as each has a net present value above nil. Only one can be carried out. Choose **project L**. It adds ${inr(l1)} to the wealth of the owners, which is ${inr(gapLow)} more than E. The higher rate of E is a rate and not a sum of money.` },
      { text: `**(d) Why the measures disagree**\nThe cause is the **timing** of the cash. E pays most of its cash in the first two years, and L in the last two. In all, L pays ${inr(sum(late))} and E pays ${inr(sum(early))}.\nAt a low rate, waiting costs little, so the larger total of L wins. At a high rate, late cash loses much of its worth.\nThe internal rate of return ranks the two as if the early cash of E could go on earning ${toDecimals(irrE, 2)}% elsewhere. Net present value takes it to earn ${k}%, the cost of capital, which is nearer to what the firm can really get.` },
      { text: `**(e) The rate at which they are equal**\nAt ${k}%, L is ahead by ${inr(gapLow)}. At ${high}%, the figures are ${signed(-e2)} for E and ${signed(-l2)} for L, so E is ahead by ${inr(gapHigh)}. The lead changes hands in between.\n${k} + ${num(gapLow)} ÷ (${num(gapLow)} + ${num(gapHigh)}) × ${high - k} = **${toDecimals(cross, 2)}%**, about.\nBelow this crossover rate L is better, and above it E. The cost of capital of ${k}% lies below it.` },
    ],
    guide: [
      step(1, `Net present value of E, ${inr(e1)}`),
      step(1, `Net present value of L, ${inr(l1)}`),
      step(0.5, `Shortfalls of both at ${high}%`),
      step(0.5, `Internal rate of return of E, about ${toDecimals(irrE, 2)}%`),
      step(0.5, `Internal rate of return of L, about ${toDecimals(irrL, 2)}%`),
      step(1, `Project L advised, as it adds ${inr(gapLow)} more`),
      step(1, 'Timing of the cash given as the cause, with early and late cash compared'),
      step(0.5, 'What each measure supposes about reinvested cash'),
      step(1, `Crossover rate of about ${toDecimals(cross, 2)}%, and what it means`),
    ],
    watch: [
      'Do not add up the cash flows and compare the totals. The total of L is larger, but it comes later.',
      `At ${high}% both net present values are below nil. The one nearer to nil is the better of the two.`,
      'Interpolated rates are estimates. Trial rates that lie closer together would give a better one.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [outlay, k] = [grab(s, /costs ₹ ([\d,]+) now/), grab(s, /cost of capital is (\d+)%/)];
  const high = grab(s, /Use \d+% and (\d+)%/);
  const npv = (name: string, r: number) => dot(yearColumn(s, `Cash flow of ${name}`), yearColumn(s, `Factor at ${r}%`)) - outlay;
  const [e1, l1, e2, l2] = [npv('E', k), npv('L', k), -npv('E', high), -npv('L', high)];
  return l1 > e1 && l2 > e2 && agrees(s, { e1, l1, e2, l2, gapLow: l1 - e1, gapHigh: l2 - e2 });
}

export const timingUnit = unitsFor('F21')(5, 'Early cash against late cash', 'NPV and IRR of two rivals with uneven cash flows, the choice, the cause of the conflict, and the crossover rate', { build, verify });
