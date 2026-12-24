/** F21.d1: two rivals of different size, on which NPV and IRR disagree; the extra outlay and the crossover rate decide. */
import { toDecimals } from '@/engine/math/round';
import { annuityFactor } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, factorText, grab, percentCheck, rupeeCheck, statement, tidy } from './finance.kit';
import { agrees, clean, inr, pickFirm, step, unitsFor } from './kit';

const THINGS = ['oven', 'boiler', 'crane', 'cold room', 'printing press', 'water plant'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const thing = rng.pick(THINGS);
  const years = rng.int(4, 8);
  const rates = rng.pick([[8, 10, 12, 14, 16, 18], [10, 12, 14, 16, 18, 20], [9, 11, 13, 15, 17, 19]] as const);
  const f = rates.map((r) => annuityFactor(r, years, 3));
  const [now, cross, small] = rng.pick([[0, 2, 5], [0, 1, 4], [1, 2, 5], [1, 3, 5], [0, 2, 4]] as const);
  const later = cross + 1;
  const s = rng.step(50_000, 150_000, 10_000);
  const extra = rng.step(80_000, 200_000, 10_000);
  const l = s + extra;
  const S = tidy(s * at(f, small));
  const L = tidy(S + extra * at(f, cross));
  const [k, k2] = [at(rates, now), at(rates, later)];
  const npv = (x: number, cost: number, i: number) => tidy(x * at(f, i) - cost);
  const [ns, nl, ns2, nl2] = [npv(s, S, now), npv(l, L, now), npv(s, S, later), npv(l, L, later)];
  if (!clean(S, L, ns, nl, Math.abs(ns2), Math.abs(nl2)) || nl - ns < 5000 || ns2 - nl2 < 3000 || ns2 < 1000) return null;
  const factorL = L / l;
  const row = f.findIndex((x) => x <= factorL);
  const [low, high] = [at(rates, row - 1), at(rates, row)];

  return {
    prompt: {
      text: `${firm} needs one ${thing} for the next ${years} years. The small one costs ${inr(S)} and brings in ${inr(s)} a year. The large one costs ${inr(L)} and brings in ${inr(l)} a year. All cash flows are after tax. The cost of capital is ${k}%.\n\n(a) Find the net present value of each.\n(b) Which one has the higher internal rate of return? Use the table.\n(c) Judge the extra outlay on the large one as a project of its own. At which rate are the two net present values equal?\n(d) Advise the firm. Would you say the same if the cost of capital were ${k2}%?`,
      tables: [{ head: ['Rate', `Annuity factor, ${years} years`], rows: rates.map((r, i) => [`${r}%`, factorText(at(f, i))]) }],
    },
    conventions: ['Each outlay is paid now, and cash comes in at the end of each year. Nothing is left at the end.', 'Use the factors given.'],
    checkpoints: [
      rupeeCheck('small', 'Net present value of the small one', ns, 'Yearly cash × annuity factor, less the outlay.'),
      rupeeCheck('large', 'Net present value of the large one', nl, 'The same steps, with its own cash and outlay.'),
      rupeeCheck('extra', 'Net present value of the extra outlay', nl - ns, 'It is what the large one adds to the small one.', (o) => (o.large ?? 0) - (o.small ?? 0)),
      percentCheck('irr', 'Internal rate of return of the small one', at(rates, small), 'Which factor makes its yearly cash worth just its outlay?'),
      percentCheck('cross', 'Rate at which the two net present values are equal', at(rates, cross), 'Divide the extra outlay by the extra yearly cash, and look for the factor.'),
      rupeeCheck('ahead', `By how much the small one is ahead at ${k2}%`, ns2 - nl2, 'The extra cash is now worth less than the extra outlay.', (o) => extra * (at(f, now) - at(f, later)) - (o.extra ?? 0)),
    ],
    answer: [
      { text: `**(a) Net present values at ${k}%**\nThe factor is ${factorText(at(f, now))}.\nSmall: ${inr(s)} × ${factorText(at(f, now))} − ${inr(S)} = **${inr(ns)}**.\nLarge: ${inr(l)} × ${factorText(at(f, now))} − ${inr(L)} = **${inr(nl)}**.` },
      { text: `**(b) Internal rates of return**\nSmall: ${inr(S)} ÷ ${inr(s)} = ${factorText(at(f, small))}, which is the factor at **${at(rates, small)}%**.\nLarge: ${inr(L)} ÷ ${inr(l)} = ${toDecimals(factorL, 3)}, which lies between ${low}% and ${high}%.\nThe small one has the higher rate, though it has the lower net present value.` },
      { text: `**(c) The extra outlay**\nIt costs ${inr(L)} − ${inr(S)} = ${inr(L - S)} and brings in ${inr(l)} − ${inr(s)} = ${inr(extra)} a year.\nNet present value: ${inr(extra)} × ${factorText(at(f, now))} − ${inr(L - S)} = **${inr(nl - ns)}**.\nFactor: ${inr(L - S)} ÷ ${inr(extra)} = ${factorText(at(f, cross))}, which is the factor at **${at(rates, cross)}%**. This is the crossover rate.`, tables: [
        statement('Net present values on both sides of the crossover', [`At ${k}% (₹)`, `At ${at(rates, cross)}% (₹)`, `At ${k2}% (₹)`], [
          ['Small one', ns, npv(s, S, cross), ns2],
          ['Large one', nl, npv(l, L, cross), nl2],
        ]),
      ] },
      { text: `**(d) Advice**\nAt ${k}%, take the **large** one. The extra money earns ${at(rates, cross)}% and costs ${k}%, and it adds ${inr(nl - ns)}. The higher rate of the small one is earned on a smaller sum.\nAt ${k2}%, take the **small** one. The extra money would still earn only ${at(rates, cross)}%, which is less than it costs. The small one is then ahead by ${inr(ns2 - nl2)}.` },
    ],
    guide: [
      step(1, `Net present value of the small one, ${inr(ns)}`),
      step(1, `Net present value of the large one, ${inr(nl)}`),
      step(1, `Rate of ${at(rates, small)}% for the small one, and the lower rate of the large one`),
      step(1, `Extra outlay of ${inr(L - S)} and its net present value`),
      step(1, `Crossover rate of ${at(rates, cross)}% from the factor`),
      step(1, `Large one advised at ${k}%, on net present value and not on the rate`),
      step(1, `Change of advice at ${k2}%, with the reason`),
    ],
    watch: [
      'The two rates do not settle the matter. A rate says nothing of the sum on which it is earned.',
      'The crossover rate comes from the differences. It is not the middle of the two rates of return.',
      'At the crossover rate the net present values are equal, but they are not nil.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [S, x, L, y] = [g(/small one costs ₹ ([\d,]+)/), g(/small one costs ₹ [\d,]+ and brings in ₹ ([\d,]+)/), g(/large one costs ₹ ([\d,]+)/), g(/large one costs ₹ [\d,]+ and brings in ₹ ([\d,]+)/)];
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => [Number((r[0] ?? '').replace('%', '')), Number(r[1])] as const);
  const f = rows.find(([r]) => r === g(/cost of capital is (\d+)%/))?.[1] ?? NaN;
  const rateWhere = (gap: (f: number) => number) => rows.find(([, v]) => Math.abs(gap(v)) < 0.5)?.[0] ?? NaN;
  return agrees(s, { small: x * f - S, large: y * f - L, extra: (y - x) * f - (L - S), irr: rateWhere((v) => x * v - S), cross: rateWhere((v) => x * v - S - (y * v - L)), ahead: L - S - (y - x) * (rows.find(([r]) => r === g(/capital were (\d+)%/))?.[1] ?? NaN) });
}

export const rivalsUnit = unitsFor('F21')(1, 'The higher rate or the higher value?', 'NPV and IRR of two rivals, the extra outlay, the crossover rate, and advice at two costs of capital', { build, verify });
