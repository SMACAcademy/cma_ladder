/** V29.d2: more holdings for a trust: variance before and after, the floor, what the safety is worth, what it costs, and advice. */
import { table } from '@/content/rich';
import { holdingsNeeded } from '@/engine/investment/portfolio';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, answerTextOf, cells, grab, inr, near, patient, pickTrust, plain, plainCheck, rate, rootOf, sq, squareCheck, step, unitsFor, whole } from './V28.kit';

const LAKH = 1_00_000;

function build(rng: Rng): DeskSheet | null {
  const [a, b] = rng.pick([[8, 24], [10, 20], [10, 25], [10, 30], [10, 40], [12, 24], [12, 36], [15, 45], [16, 32], [16, 48], [20, 40], [20, 50], [8, 16], [9, 18], [12, 48], [15, 30], [18, 36], [24, 48], [25, 50], [30, 60]] as const);
  // Both standard deviations are whole.
  const [from, to] = [rng.int(16, 24), rng.int(14, 23)];
  if (to >= from || from - to > 3) return null;
  const own = (from * from - to * to) / (1 / a - 1 / b);
  const cov = to * to - own / b;
  const v = own + cov;
  if (!whole(own, cov) || cov < 60 || cov / v < 0.12 || cov / v > 0.5 || v > 2000) return null;
  const floorRisk = Math.sqrt(cov);
  const goal = Math.ceil(floorRisk + 0.3) + rng.int(0, 1);
  const n = holdingsNeeded(goal * goal, v, cov);
  if (n === null || goal >= from || goal === to || n > 250 || n <= a) return null;
  const size = rng.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]) * 100 * LAKH;
  const worth = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]);
  const each = rng.pick([20, 25, 30, 40, 50, 60, 75]) * 1000;
  const gain = near((size * worth * (from - to)) / 100);
  const cost = each * (b - a);
  const gap = gain - cost;
  if (Math.abs(gap) < 0.12 * cost || gain > 4 * cost || cost > 4 * gain) return null;
  const grow = gap > 0;
  const trust = pickTrust(rng);
  return {
    prompt: {
      text: `The ${trust} has ${inr(size)} in ${a} shares, with the same sum in each. An officer suggests going to ${b} shares of the same kind, again with equal sums. To follow one share costs ${inr(each)} a year. The board has agreed that one percentage point less standard deviation is worth ${rate(worth)} of the money a year.\n\n(a) Find the variance and the standard deviation of the return with ${a} and with ${b} shares.\n(b) Below which standard deviation can the trust never come in this way? Why not?\n(c) How many shares are needed at least for a standard deviation of ${goal}% or less?\n(d) Is the step to ${b} shares worth its cost? Advise the board.`,
      tables: [table(['Average over the shares of this market', 'In percent squared'], [['Variance of one share', sq(v)], ['Covariance between two shares', sq(cov)]])],
    },
    conventions: ['Take returns in percent, so that variances are in percent squared.', 'The expected return is the same with any number of shares.', 'Leave out dealing costs and tax.'],
    checkpoints: [
      squareCheck('before', `Variance with ${a} shares`, from * from, 'Average variance ÷ n + average covariance × (1 − 1/n).'),
      squareCheck('after', `Variance with ${b} shares`, to * to, 'The same rule with the new number.'),
      plainCheck('need', `Fewest shares for ${goal}%`, n, 'Only the part above the covariance fades. Round to the safe side.'),
      amount('gain', 'Worth of the lower risk a year', gain, 'Take the roots first. The board counts points of standard deviation.', (o) => near((size * worth * (Math.sqrt(o.before ?? 0) - Math.sqrt(o.after ?? 0))) / 100)),
      amount('cost', 'Further cost a year', cost, 'Only the new shares cost more.'),
      amount('gap', 'Difference between worth and cost', Math.abs(gap), 'Take the smaller from the larger.', (o) => Math.abs((o.gain ?? 0) - (o.cost ?? 0))),
    ],
    answer: [
      {
        text: '**(a) Risk before and after**',
        tables: [table(['Shares', 'Average variance ÷ n', 'Covariance × (1 − 1/n)', 'Variance', 'Standard deviation'], [a, b].map((k) => [String(k), plain(v / k, 2), plain(cov * (1 - 1 / k), 2), `**${sq(v / k + cov * (1 - 1 / k))}**`, rootOf(v / k + cov * (1 - 1 / k))]))],
      },
      { text: `**(b) The floor**\n√${sq(cov)} = **${rootOf(cov)}**. With more and more shares, the part of the variances fades, but the average covariance stays. It comes from what moves all shares of this market together, and no further share of the same kind removes it.` },
      { text: `**(c) Shares for ${goal}%**\n${sq(cov)} + (${sq(v)} − ${sq(cov)}) ÷ n must be at most ${goal}² = ${sq(goal * goal)}.\nn = ${sq(own)} ÷ ${sq(goal * goal - cov)} = ${plain(own / (goal * goal - cov), 2)}, so at least **${plain(n)}** shares.` },
      { text: `**(d) Worth and cost of ${b - a} new shares**\n- Worth: ${from}% − ${to}% = ${from - to} ${from - to === 1 ? 'point' : 'points'}; ${from - to} × ${rate(worth)} of ${inr(size)} = **${inr(gain)}** a year\n- Cost: ${b - a} × ${inr(each)} = **${inr(cost)}** a year\n- Difference: **${inr(Math.abs(gap))}** ${grow ? 'in favour of the step' : 'against the step'}` },
      {
        text: [
          `**Advice: ${grow ? `go to ${b} shares.` : `do not go to ${b} shares.`}** ${grow ? 'The safety is worth more to the board than it costs.' : 'The safety costs more than it is worth to the board.'}`,
          `The first new shares help most, and each later one helps less at the same cost. So a number ${grow ? `between ${a} and ${b} may be better still, and` : `a little above ${a} may still pay, and`} the board should ask for this sum as well.`,
          'Holdings with a looser tie, such as shares of other trades or countries, or bonds, would lower the floor itself. That may help more than further shares of the same kind.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Variance of ${sq(from * from)} with ${a} shares`),
      step(1, `Variance of ${sq(to * to)} with ${b} shares, and both roots`),
      step(1, `Floor of ${rootOf(cov)}, and why it stays`),
      step(1, `At least ${plain(n)} shares for ${goal}%, rounded up`),
      step(1, `Worth of ${inr(gain)} a year, from points of standard deviation`),
      step(0.5, `Further cost of ${inr(cost)} a year for the new shares alone`),
      step(1, `Clear advice: ${grow ? 'go on' : 'stay'}, with the difference of ${inr(Math.abs(gap))}`),
      step(0.5, 'A thought beyond the figures: fewer new shares, or shares of another kind'),
    ],
    watch: [
      'Divide only the average variance by the number of shares.',
      'The number of shares has to be rounded up, or the goal is missed.',
      'The board values points of standard deviation, and not points of variance.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [v, cov] = cells(s, 1) as [number, number];
  const [size, a, b, each, worth, goal] = [/has ₹ ([\d,]+) in/, /in (\d+) shares, with/, /going to (\d+) shares/, /costs ₹ ([\d,]+) a year/, /is worth ([\d.]+)% of/, /deviation of (\d+)% or less/].map((x) => grab(s, x)) as [number, number, number, number, number, number];
  // Cell by cell: n variances and n × (n − 1) covariances, each with 1 ÷ n².
  const variance = (n: number) => (n * v + n * (n - 1) * cov) / (n * n);
  let need = 1;
  while (variance(need) > goal * goal + 1e-9) need += 1;
  const gain = near((size * worth * (Math.sqrt(variance(a)) - Math.sqrt(variance(b)))) / 100);
  const cost = each * (b - a);
  return answerTextOf(s).includes(gain > cost ? `**Advice: go to ${b} shares.**` : `**Advice: do not go to ${b} shares.**`)
    && agrees(s, { before: variance(a), after: variance(b), need, gain, cost, gap: Math.abs(gain - cost) });
}

export const basketsUnit = unitsFor('V29')(2, 'Do more baskets pay?', 'Variance with two numbers of holdings, the floor, the number for a goal, worth and cost of more safety, and advice', { build: patient(build, 4000), verify });
