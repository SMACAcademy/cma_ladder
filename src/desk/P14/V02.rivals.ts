/** V02.d1: a whole question. Two rivals whose IRR and NPV disagree, the crossover rate, and free cash at its own rate. */
import { crossovers, finalSum, modifiedRate, npvAt, ratesOfReturn } from '@/engine/investment/rates';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { amount, at, byYear, closing, factorText, factorsOf, grab, inColumn, near, patient, plainCheck, tidy, yearColumn } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Sharmila Foods', aim: 'its empty hall', a: 'Plan Snacks', b: 'Plan Pickles', why: 'pickles need two years to find their buyers' },
  { firm: 'Uttara Gardens', aim: 'its last field', a: 'Plan Flowers', b: 'Plan Teak', why: 'teak needs years to grow' },
  { firm: 'Rohini Films', aim: 'its studio', a: 'Plan Adverts', b: 'Plan Serial', why: 'a serial is sold only when it is finished' },
  { firm: 'Sahyadri Tours', aim: 'its house in the hills', a: 'Plan Tents', b: 'Plan Spa', why: 'guests of a spa come once its name is known' },
  { firm: 'Meghna Labs', aim: 'its research budget', a: 'Plan Copy', b: 'Plan Patent', why: 'a patent earns only after its tests' },
] as const;
const p1 = (x: number) => `${toDecimals(x, 1)}%`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick([10, 12]);
  const f = factorsOf(k, 3);
  const cost = rng.step(20, 60, 2) * 1_00_000;
  const part = (x: number) => Math.round((cost * x) / 100 / 10_000) * 10_000;
  const a = [-cost, part(rng.pick([75, 80, 85, 90])), part(rng.pick([30, 35, 40])), part(rng.pick([15, 20, 25]))];
  const big = part(rng.pick([100, 110, 120]));
  const b = [-big, part(rng.pick([10, 15, 20])), part(rng.pick([40, 45, 50])), part(rng.pick([120, 130, 140, 150]))];
  const step3 = a.map((x, i) => at(b, i) - x);
  const [ra, rb] = [ratesOfReturn(a, 60)[0] ?? 0, ratesOfReturn(b, 60)[0] ?? 0];
  const cross = crossovers(a, b, 30)[0] ?? 0;
  const npv = (xs: readonly number[]) => near(xs.slice(1).reduce((s, x, i) => s + x * at(f, i), at(xs, 0)));
  const [na, nb] = [npv(a), npv(b)];
  const [low, high] = [Math.floor(cross / 5) * 5, Math.ceil(cross / 5) * 5];
  const [fl, fh] = [[1, ...factorsOf(low, 3)], [1, ...factorsOf(high, 3)]];
  const [vl, vh] = [fl, fh].map((g) => near(tidy(step3.reduce((v, x, i) => v + x * at(g, i), 0)))) as [number, number];
  const guess = low + (vl / (vl - vh)) * (high - low);
  const use = k + rng.pick([-5, -4, 6, 8, 10]);
  const ends = [a, b].map((x) => near(finalSum(x, use)));
  const mod = ends.map((e, i) => near(e * at(f, 2) - (i === 0 ? cost : big)));
  const best = at(mod, 0) > at(mod, 1) ? 0 : 1;
  const gap = Math.abs(at(mod, 0) - at(mod, 1));
  if (ra - rb < 1.5 || cross < k + 2 || cross > 24 || low === high || vl <= 0 || vh >= 0 || nb - na < 0.02 * cost || na <= 0 || gap < 0.02 * cost || Math.min(...mod) <= 0) return null;
  if (roundTo(guess, 0) !== roundTo(cross, 0) || Math.abs((guess % 1) - 0.5) < 0.06 || Math.abs((cross % 1) - 0.5) < 0.06) return null;
  const whole = roundTo(guess, 0);
  const names = [c.a, c.b];
  const name = names[best] as string;
  const out = best === 0 ? cost : big;
  const own = modifiedRate(best === 0 ? a : b, use, use);
  const turns = best === 0;
  return {
    prompt: {
      text: `${c.firm} can use ${c.aim} for one of two plans. Each runs for 3 years. The IRR of ${c.a} is ${p1(ra)} and that of ${c.b} ${p1(rb)}. The cost of capital is ${k}%.\n\nThe manager says: “${c.a} has the higher return, so the choice is clear.”\n\n(a) Find the net present value of both plans. By how much is one worth more than the other?\n(b) Why do the two measures disagree here? Name the causes.\n(c) Set out the flows of ${c.b} less those of ${c.a}. Find the crossover rate to the nearest whole per cent, between the trial rates of ${low}% and ${high}%. For which costs of capital is each plan ahead?\n(d) The firm now learns that free cash will earn ${use}% a year during the 3 years, ${use > k ? 'in a new line of trade that takes small sums only' : 'since all it can do is to lend it'}. Find the final sum of both plans and the modified net present value.\n(e) Which plan do you advise, and what do you answer the manager?`,
      tables: [byYear([[`${c.a} (₹)`, a], [`${c.b} (₹)`, b], [`Factor at ${k}%`, ['1.000', ...f.map((x) => factorText(x))]], ...(low === k ? [] : [[`Factor at ${low}%`, fl.map((x) => factorText(x))] as const]), [`Factor at ${high}%`, fh.map((x) => factorText(x))]], 0, 'Year 0 is today; payments in brackets')],
    },
    conventions: ['The flows of a year come at its end. Ignore tax.', 'Work to the nearest rupee.', `For (d), bring the final sum back at the cost of capital of ${k}%.`],
    checkpoints: [
      amount('na', `Net present value of ${c.a}`, na, 'Take each flow with its factor, then take the outlay off.', undefined, 0.0002),
      amount('nb', `Net present value of ${c.b}`, nb, 'Take each flow with its factor, then take the outlay off.', undefined, 0.0002),
      amount('more', 'One plan is worth more by', nb - na, 'Compare the two values.', (own2) => (own2.nb ?? 0) - (own2.na ?? 0)),
      plainCheck('cross', 'Crossover rate in whole per cents', whole, 'Work out the difference of the flows at both trial rates, and draw a straight line between the two values.'),
      amount('end', `Final sum of ${name}`, at(ends, best), 'The cash of year 1 is at work for two years, that of year 2 for one.', undefined, 0.0001),
      amount('mod', `Modified net present value of ${name}`, at(mod, best), 'Bring the final sum back with the factor of year 3.', (o) => near((o.end ?? 0) * at(f, 2) - out), 0.0005),
    ],
    answer: [
      {
        text: '**(a) Net present value**',
        tables: [closing(
          byYear([[`PV of ${c.a} (₹)`, a.map((x, i) => near(x * (i === 0 ? 1 : at(f, i - 1))))], [`PV of ${c.b} (₹)`, b.map((x, i) => near(x * (i === 0 ? 1 : at(f, i - 1))))]], 0, `Flows × factors at ${k}%`),
          ['**Net present value**', `**${num(na)}**`, `**${num(nb)}**`],
        )],
      },
      { text: `${c.b} is worth more by ${num(nb)} − ${num(na)} = **${inr(nb - na)}**, though its IRR is lower.` },
      { text: `**(b) Why they disagree**\n- **Timing:** ${c.a} brings most of its cash in year 1, ${c.b} in year 3, as ${c.why}. The IRR of ${p1(ra)} is earned on ${c.a} only while the money is in it, and most of it is back after a year.\n- **${big === cost ? 'Not scale' : 'Scale'}:** ${big === cost ? 'both plans cost the same.' : `${c.b} keeps ${inr(big - cost)} more at work. A rate does not show this.`}\n- **Life** plays no part, as both plans run for 3 years.` },
      {
        text: `**(c) Crossover rate**`,
        tables: [closing(
          byYear([[`${c.b} less ${c.a}`, step3], [`PV at ${low}%`, step3.map((x, i) => near(x * at(fl, i)))], [`PV at ${high}%`, step3.map((x, i) => near(x * at(fh, i)))]], 0, 'The step from one plan to the other (₹)'),
          ['**Total**', '', `**${inColumn(vl)}**`, `**${inColumn(vh)}**`],
        )],
      },
      { text: `The value is nil at about ${low}% + ${high - low}% × ${num(vl)} ÷ (${num(vl)} + ${num(-vh)}) = ${p1(guess)}, or **${whole}%**.\n\nBelow about ${whole}%, ${c.b} is worth more, above it ${c.a}. At ${k}%, ${c.b} is ahead.` },
      {
        text: `**(d) Free cash at ${use}%**`,
        tables: [{
          head: ['Line', `${c.a} (₹)`, `${c.b} (₹)`],
          rows: [
            [`Year 1 × ${toDecimals((1 + use / 100) ** 2, 4)}`, num(near(at(a, 1) * (1 + use / 100) ** 2)), num(near(at(b, 1) * (1 + use / 100) ** 2))],
            [`Year 2 × ${toDecimals(1 + use / 100, 2)}`, num(near(at(a, 2) * (1 + use / 100))), num(near(at(b, 2) * (1 + use / 100)))],
            ['Year 3', num(at(a, 3)), num(at(b, 3))],
            ['**Final sum**', ...ends.map((x) => `**${num(x)}**`)],
            [`In money of today × ${factorText(at(f, 2))}`, ...ends.map((x) => num(near(x * at(f, 2))))],
            ['Less: Outlay', num(cost), num(big)],
            ['**Modified net present value**', ...mod.map((x) => `**${num(x)}**`)],
          ],
        }],
      },
      {
        text: [
          '**(e) Advice**',
          `**Take ${name}.** With free cash at ${use}%, it is worth more by ${inr(gap)}. ${turns ? `The early cash of ${c.a} now has a use that earns more than ${k}%, and this turns the order of (a) round.` : use > k ? `The better use of free cash helps ${c.a}, whose cash comes early, but not enough to catch up.` : `As free cash earns less than ${k}%, early cash is worth less, and the lead of ${c.b} grows.`}`,
          `**To the manager:** ${turns ? `the advice is right, but the reason is not. ${c.a} does not win because of its IRR of ${p1(ra)}. It wins because its early cash can go into something that earns ${use}%. Without that, ${c.b} would be the better plan.` : `a rate shows how fast money grows while it is in a plan, not how much the owners gain. ${c.a} would be right only if the cost of capital were above about ${whole}%, or if its early cash had a very good use.`}`,
          `Over 3 years the money in ${name} really grows by ${p1(own)} a year, its modified IRR, and not by ${p1(best === 0 ? ra : rb)}. What should be checked is the ${use}%, ${turns ? 'since the advice rests on it' : `as every rise in it favours the early cash of ${c.a}`}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Net present values of ${inr(na)} and ${inr(nb)}`),
      step(1, `Causes of the conflict: early against late cash${big === cost ? ', and not size or life' : ', and the larger outlay'}`),
      step(1, 'Flows of the step, year by year, with both trial values'),
      step(1, `Crossover at about ${whole}%, and which plan is ahead on each side`),
      step(1, 'Final sums with free cash at its own rate'),
      step(1, `Modified net present value of ${name}: ${inr(at(mod, best))}`),
      step(1, `Clear advice for ${name}, and an answer to the manager that separates rate and value`),
    ],
    watch: [
      'The crossover rate comes from the difference of the flows. The difference of the two IRRs has no meaning.',
      `Free cash grows at ${use}%, but the final sum is brought back at ${k}%.`,
      'The cash of year 3 comes on the last day and earns nothing more.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const heads = s.prompt.tables?.[0]?.head ?? [];
  const [nameA, nameB] = [heads[1] ?? '', heads[2] ?? ''].map((h) => h.replace(' (₹)', '')) as [string, string];
  const [a, b, f] = [yearColumn(s, nameA), yearColumn(s, nameB), yearColumn(s, heads[3] ?? '')];
  const use = 1 + grab(s, /will earn (\d+)% a year/) / 100;
  const pv = (xs: readonly number[]) => near(tidy(xs.reduce((v, x, i) => v + x * at(f, i), 0)));
  const end = (xs: readonly number[]) => near((at(xs, 1) * use + at(xs, 2)) * use + at(xs, 3));
  const mod = [a, b].map((x) => near(end(x) * at(f, 3) + at(x, 0)));
  const best = at(mod, 0) > at(mod, 1) ? 0 : 1;
  const cross = s.checkpoints.find((c) => c.id === 'cross')?.value ?? 0;
  const gap = (r: number) => npvAt(b.map((x, i) => x - at(a, i)), r);
  return gap(cross - 0.5) > 0 && gap(cross + 0.5) < 0
    && (s.answer[6]?.text ?? '').includes(`**Take ${best === 0 ? nameA : nameB}.**`)
    && agrees(s, { na: pv(a), nb: pv(b), more: pv(b) - pv(a), cross, end: end(best === 0 ? a : b), mod: at(mod, best) });
}

export const rivalsUnit = wholeQuestion(unitsFor('V02')(1, 'The higher return or the higher value', 'Two rivals, the causes of the conflict, the crossover rate, free cash at its own rate, and an answer to the manager', { build: patient(build, 500), verify }));
