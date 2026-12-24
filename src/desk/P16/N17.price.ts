/** N17.d1: a whole question. Hours of a job from two causes, the fit, a fixed price against hours that can be sold elsewhere, and a job outside the data. */
import { deviationSums, fitTwo, onPlane, shareExplained } from '@/engine/operations/multiRegression';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, column, drawUntil, grab, plainCheck, rupeeCheck, sg, signed, sixCases, total } from './N17.kit';

interface Trade {
  firm: string;
  does: string;
  job: string;
  jobs: string;
  /** Names of both causes, with their first letters large, and in a sentence. */
  heads: readonly [string, string];
  one: readonly [string, string];
  many: readonly [string, string];
  m1: readonly [number, number];
  m2: readonly [number, number];
  b1: readonly [number, number];
  b2: readonly [number, number];
  /** What each job needs anyway. */
  fixed: string;
  rate: readonly number[];
  small: string;
  far: string;
}
const TRADES: readonly Trade[] = [
  { firm: 'Samaira Movers', does: 'moves households', job: 'move', jobs: 'moves', heads: ['Rooms', 'Floors to climb'], one: ['room', 'floor to climb'], many: ['rooms', 'floors to climb'], m1: [6, 8], m2: [4, 5], b1: [3, 7], b2: [2, 6], fixed: 'loading the tools and the drive', rate: [600, 700, 800], small: 'a family', far: 'a school' },
  { firm: 'Oorja Painters', does: 'paints flats', job: 'job', jobs: 'jobs', heads: ['Walls', 'Doors'], one: ['wall', 'door'], many: ['walls', 'doors'], m1: [10, 16], m2: [4, 6], b1: [2, 4], b2: [2, 5], fixed: 'covering the floors and cleaning up', rate: [300, 350, 400], small: 'a couple', far: 'a hotel' },
  { firm: 'Gargi Gardens', does: 'clears old gardens', job: 'job', jobs: 'jobs', heads: ['Trees', 'Hedges'], one: ['tree', 'hedge'], many: ['trees', 'hedges'], m1: [7, 12], m2: [4, 6], b1: [2, 6], b2: [3, 7], fixed: 'bringing the machines and taking the waste away', rate: [450, 500, 550], small: 'a neighbour', far: 'a golf club' },
  { firm: 'Zeenat Costumes', does: 'sews costumes for plays', job: 'order', jobs: 'orders', heads: ['Costumes', 'Masks'], one: ['costume', 'mask'], many: ['costumes', 'masks'], m1: [8, 14], m2: [4, 6], b1: [4, 8], b2: [2, 6], fixed: 'the talk with the director and the patterns', rate: [250, 300, 350], small: 'a drama club', far: 'a film company' },
];

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(TRADES);
  const [b1, b2, b0] = [rng.int(...k.b1), rng.int(...k.b2), rng.int(5, 15)];
  const { x1, x2, y, e, m1, m2, my } = sixCases(rng, [b0, b1, b2], rng.int(...k.m1), rng.int(...k.m2));
  if (b1 === b2 || Math.min(...y) < 8) return null;
  const sums = deviationSums(x1, x2, y);
  const below = sums.s11 * sums.s22 - sums.s12 ** 2;
  const fit = shareExplained(y, x1.map((x, i) => b0 + b1 * x + b2 * at(x2, i)));
  if (fit.share < 0.8 || fit.share > 0.996) return null;
  const alone = sums.s1y / sums.s11;
  if (alone < 0.5 || Math.abs(alone - b1) < 0.15) return null;
  // Job P lies between the observed values, and no old job was just like it.
  const [p1, p2] = [rng.int(Math.min(...x1) + 1, Math.max(...x1) - 1), rng.int(Math.min(...x2) + 1, Math.max(...x2) - 1)];
  if (x1.some((x, i) => x === p1 && at(x2, i) === p2)) return null;
  const hours = b0 + b1 * p1 + b2 * p2;
  const worst = Math.max(...e.map(Math.abs));
  const gap = rng.pick([-1, 1]) * rng.int(1, 9);
  if (gap === worst || hours + gap < 5) return null;
  const rate = rng.pick(k.rate);
  const even = hours + gap;
  const offer = even * rate;
  const worth = hours * rate;
  const far = rng.step(Math.max(...x1) * 3, Math.max(...x1) * 5, 5);
  // At least two, for the plural in the request.
  const inside = rng.int(Math.max(2, Math.min(...x2)), Math.max(...x2));
  const farHours = b0 + b1 * far + b2 * inside;
  const verdict = gap < 0 ? 'no' : gap > worst ? 'yes' : 'thin';
  const d1 = x1.map((x) => x - m1);
  const d2 = x2.map((x) => x - m2);
  const dy = y.map((v) => v - my);
  const dot = (a: readonly number[], b: readonly number[]) => a.map((v, i) => v * at(b, i) + 0);
  const row = (xs: readonly number[]) => xs.map((v, i) => (i === 0 ? signed(v) : v === 0 ? '+ 0' : sg(v))).join(' ');
  const inBrackets = (n: number) => (n < 0 ? `(${signed(n)})` : num(n));
  const together = sums.s12 > 0;
  return {
    prompt: {
      text: `${k.firm} ${k.does}. It names a price before the work begins, so it must know the hours. The table shows its last six ${k.jobs}.\n\nTwo requests are on the desk:\n- **P:** ${k.small} with ${p1} ${k.many[0]} and ${p2} ${k.many[1]} offers a fixed price of ${inr(offer)}, take it or leave it.\n- **Q:** ${k.far} with ${far} ${k.many[0]} and ${inside} ${k.many[1]} asks for a price.\n\nThe firm can sell every hour of its people to other customers at ${inr(rate)}, on the same terms and at the same cost. Material and travel are billed on top in every case.\n\n(a) Fit an equation for the hours with both causes by least squares.\n(b) Say in words what the three numbers of the equation mean. A line on the ${k.many[0]} alone would rise by ${toDecimals(alone, 2)} hours for each ${k.one[0]}. Why does your figure differ?\n(c) Find the residuals and the share of the variation that the equation explains.\n(d) Forecast the hours of P. Should the firm take it? Say how far the forecast may be wrong before your answer changes.\n(e) What price would the equation give for Q? Advise the firm on this request.`,
      tables: [{ head: [`${k.job.charAt(0).toUpperCase()}${k.job.slice(1)}`, ...k.heads, 'Hours'], rows: y.map((v, i) => [String(i + 1), String(at(x1, i)), String(at(x2, i)), String(v)]) }],
    },
    conventions: [`x₁ stands for the ${k.many[0]}, x₂ for the ${k.many[1]} and y for the hours.`, 'Share explained: r² in per cent, one decimal place. All other figures are exact.'],
    checkpoints: [
      plainCheck('b1', `Hours for one more ${k.one[0]} (b₁)`, b1, 'Take all three columns as deviations from their averages. Both causes stand in the formula of each slope.'),
      plainCheck('b2', `Hours for one more ${k.one[1]} (b₂)`, b2, 'The same divisor as for the first slope.'),
      plainCheck('b0', 'Constant (b₀)', b0, 'Average of y less both slopes times the averages of their causes.', (own) => my - (own.b1 ?? 0) * m1 - (own.b2 ?? 0) * m2),
      plainCheck('left', 'Sum of the squared residuals', fit.left, 'Hours less hours by the equation, squared and added up.'),
      plainCheck('hours', 'Forecast of the hours of P', hours, 'Constant, then both causes.', (own) => (own.b0 ?? 0) + (own.b1 ?? 0) * p1 + (own.b2 ?? 0) * p2),
      rupeeCheck('worth', 'What these hours bring from other customers', worth, 'This is what the firm gives up when it takes P.', (own) => (own.hours ?? 0) * rate),
    ],
    answer: [
      {
        text: `**(a) The equation**\nAverages: ${m1} ${k.many[0]}, ${m2} ${k.many[1]}, ${my} hours. The columns d show the deviations from them.`,
        tables: [{ head: ['d₁', 'd₂', 'd of y', 'd₁²', 'd₂²', 'd₁ × d₂'], rows: [...y.map((_, i) => [signed(at(d1, i)), signed(at(d2, i)), signed(at(dy, i)), String(at(d1, i) ** 2), String(at(d2, i) ** 2), signed(at(d1, i) * at(d2, i) + 0)]), ['**0**', '**0**', '**0**', `**${sums.s11}**`, `**${sums.s22}**`, `**${signed(sums.s12)}**`]] }],
      },
      {
        text: [
          `Σd₁y = ${row(dot(d1, dy))} = ${signed(sums.s1y)}`,
          `Σd₂y = ${row(dot(d2, dy))} = ${signed(sums.s2y)}`,
          `Divisor: ${sums.s11} × ${sums.s22} − ${inBrackets(sums.s12)}² = ${num(below)}`,
          `b₁ = (${sums.s22} × ${inBrackets(sums.s1y)} − ${inBrackets(sums.s12)} × ${inBrackets(sums.s2y)}) ÷ ${num(below)} = **${b1}**`,
          `b₂ = (${sums.s11} × ${inBrackets(sums.s2y)} − ${inBrackets(sums.s12)} × ${inBrackets(sums.s1y)}) ÷ ${num(below)} = **${b2}**`,
          `b₀ = ${my} − ${b1} × ${m1} − ${b2} × ${m2} = **${b0}**`,
          `**y = ${b0} + ${b1}x₁ + ${b2}x₂**`,
        ].join('\n'),
      },
      {
        text: `**(b) In words**\nThe ${b0} hours are the part that does not depend on the two causes. They may stand for ${k.fixed}, but the table has no ${k.job} without any ${k.many[0]}, so this is not proved. One more ${k.one[0]} takes ${b1} hours, if the ${k.many[1]} stay the same. One more ${k.one[1]} takes ${b2} hours, if the ${k.many[0]} stay the same.\nThe line on the ${k.many[0]} alone gives ${toDecimals(alone, 2)} hours, because in these six ${k.jobs}, ${together ? `more ${k.many[0]} went with more ${k.many[1]}. The ${k.many[0]} are charged with a part of the work for the ${k.many[1]}` : `more ${k.many[0]} went with fewer ${k.many[1]}. The work that was saved on the ${k.many[1]} is credited to the ${k.many[0]}`}.`,
      },
      {
        text: '**(c) Fit**',
        tables: [{ head: [`${k.job.charAt(0).toUpperCase()}${k.job.slice(1)}`, 'Hours', 'By the equation', 'Residual', 'Its square'], rows: [...y.map((v, i) => [String(i + 1), String(v), String(v - at(e, i)), sg(at(e, i)), String(at(e, i) ** 2)]), ['**Total**', num(total(y)), num(total(y)), '0', `**${fit.left}**`]] }],
      },
      { text: `The squared deviations of the hours add up to ${num(fit.total)}. r² = 1 − ${fit.left} ÷ ${num(fit.total)} = **${toDecimals(100 * fit.share, 1)}%**. The two causes explain this share of the variation in the six ${k.jobs}. The worst residual is ${worst} hours.` },
      {
        text: `**(d) Request P**\nHours: ${b0} + ${b1} × ${p1} + ${b2} × ${p2} = **${hours}**. Both causes lie inside the data. Other customers would pay ${hours} × ${inr(rate)} = **${inr(worth)}** for them. The offer is ${inr(offer)}, which pays for ${inr(offer)} ÷ ${inr(rate)} = **${even} hours**.\n${
          verdict === 'yes' ? `**Take P.** It brings ${inr(offer - worth)} more than the same hours elsewhere. The answer changes only if P takes more than ${even} hours, ${gap} above the forecast. In the six old ${k.jobs}, the equation was never wrong by more than ${worst} hours, so there is room. A new ${k.job} can still miss by more than the six from which the equation was made.`
          : verdict === 'thin' ? `**Take P, but the gain is not safe.** By the forecast, it brings ${inr(offer - worth)} more than the same hours elsewhere. If P takes more than ${even} hours, ${gap} above the forecast, it is worse than other work. The equation has been wrong by up to ${worst} hours before, so the firm should look at the place first if it can.`
          : `**Leave P.** The same hours bring ${inr(worth - offer)} more elsewhere. At ${even} hours, both would bring the same. P is worth taking only if it takes fewer, that is, more than ${-gap} below the forecast. ${-gap >= worst ? `In the six old ${k.jobs}, the equation was never wrong by more than ${worst} hours` : `The equation has been wrong by up to ${worst} hours before, so this can happen, but nothing speaks for it`}.`}`,
      },
      {
        text: `**(e) Request Q**\nThe equation gives ${b0} + ${b1} × ${far} + ${b2} × ${inside} = ${num(farHours)} hours, or ${num(farHours)} × ${inr(rate)} = **${inr(farHours * rate)}**.\nThis price has no ground under it. The six ${k.jobs} had ${Math.min(...x1)} to ${Math.max(...x1)} ${k.many[0]}, and Q has ${far}. The number of ${k.many[1]} is within the data, but one cause outside is enough. In work of this size, people may get quicker, or they may stand in each other’s way. The equation cannot know. **The firm should not promise a fixed price for Q.** It can offer to bill the hours at ${inr(rate)}, or do a first part of the work, measure its hours and then name a price for the rest.`,
      },
    ],
    guide: [
      step(1, 'Deviations with their squares and products'),
      step(1, `Slopes of ${b1} and ${b2} from the common divisor ${num(below)}`),
      step(0.5, `Constant ${b0}, and the equation`),
      step(1, 'Each slope with the other cause held still, and why one cause alone gives another figure'),
      step(1, `Residuals, and r² of ${toDecimals(100 * fit.share, 1)}%`),
      step(1, `${hours} hours against the ${even} that the offer pays for, with a clear advice`),
      step(0.5, 'Room for error, compared with the residuals'),
      step(1, 'Q lies outside the data, and what the firm should offer instead'),
    ],
    watch: [
      'Do not take the slope from one cause alone. The two causes are not independent of each other here.',
      'The hours of P are not free. They could be sold to somebody else.',
      'Check each cause of Q against its own range in the table.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [x1, x2, y] = [column(s, 1), column(s, 2), column(s, 3)];
  const f = fitTwo(x1, x2, y);
  const [, p1 = '', p2 = ''] = /with (\d+) \D+ and (\d+) \D+ offers/.exec(s.prompt.text) ?? [];
  const hours = onPlane(f, Number(p1), Number(p2));
  return agrees(s, { b1: f.b1, b2: f.b2, b0: f.b0, left: total(y.map((v, i) => (v - onPlane(f, at(x1, i), at(x2, i))) ** 2)), hours, worth: hours * grab(s, /other customers at ₹ ([\d,]+)/) });
}
export const priceUnit = unitsFor('N17')(1, 'Two requests and an equation', 'Hours of a job from two causes, what the slopes mean, the fit, a fixed price, and a request far outside the data', { build: drawUntil(build, 20000), verify });
