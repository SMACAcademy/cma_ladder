/** N11.d2: a bid for uncertain work. The cost that is kept with 95%, the chance behind the price of a rival, and a low bid against a high one. */
import { chanceBy, pathRisks, zOf } from '@/engine/operations/pertRisk';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { FORMULA, HALF, at, chain, chanceCheck, chanceLine, drawUntil, estimatesWorked, jobPath, normalTable, pct, pertTable, pickPlan, plainCheck, printedChance, readPert, root, rupeeCheck, span, two, unclear } from './N11.kit';
import { agrees, inr, step, unitsFor } from './kit';

const weeks = (n: number) => span(n, 'weeks');
const PATTERNS = [[2, 2, 2, 2], [1, 1, 3, 5], [4, 4, 4, 4], [1, 3, 1, 5], [3, 3, 3, 3]] as const;

function build(rng: Rng): DeskSheet | null {
  const sds = rng.shuffle(rng.pick(PATTERNS));
  if (sds.length > 4 || root(sds) % 2 !== 0) return null;
  const jobs = chain(rng, sds.map((s) => [rng.int(s + 4, s + 12), s] as const));
  if (jobs.some((j) => j.optimistic < 1)) return null;
  const r = at(pathRisks(jobs), 0);
  const [fixed, weekly] = [rng.step(1000000, 6000000, 100000), rng.step(40000, 150000, 10000)];
  const cost = (w: number) => fixed + weekly * w;
  const safe = r.mean + 1.645 * r.sd;
  const high = Math.round(cost(safe));
  const more = rng.pick([-3, -2, -1, 1, 2, 3, 4, 5]);
  const paid = r.mean + more;
  const low = cost(paid);
  const chance = chanceBy(paid, r.mean, r.sd);
  if (unclear(pct(chance)) || high - low < 3 * weekly) return null;
  const win = rng.pick([20, 25, 30, 40, 50, 60]);
  const [gainLow, gainHigh] = [low - cost(r.mean), Math.round(high - cost(r.mean))];
  const expected = Math.round((gainHigh * win) / 100);
  if (Math.abs(expected - gainLow) < weekly / 4 || (more < 0 && rng.bool(0.4))) return null;
  const takeLow = gainLow > expected;
  const plan = pickPlan(rng);
  return {
    prompt: {
      text: `${plan.who} is asked to name a price for an order to ${plan.job}. The four steps of the work follow one another. The table shows three estimates for each, in weeks. The work costs ${inr(fixed)}, and ${inr(weekly)} more for each week until it is finished. The price is fixed before the work begins.\n\n(a) Find the expected length of the work and its standard deviation. What cost can the firm expect?\n(b) Which price covers the cost with a chance of 95%?\n(c) A rival is about to ask a little more than ${inr(low)}. How likely is it that the firm covers its cost if it asks ${inr(low)}?\n(d) At ${inr(low)}, the firm is sure to get the order. At the price of part (b), the sales head sees a chance of ${win}%, as some clients pay more for a careful firm. What profit can the firm expect in each case?\n(e) Which of the two prices do you advise, or none? What should the firm think of beside the expected profit?`,
      tables: [pertTable(jobs), normalTable(rng, [zOf(paid, r.mean, r.sd)])],
    },
    conventions: [FORMULA, HALF, 'The four steps are the only path, and its variance is used. Its length follows a normal curve.', '95% of a normal curve lies below z = 1.645, and 95% lies within z = 1.96 on both sides of the middle.', 'Parts of a week cost their share. If the firm does not get the order, it has neither cost nor income.'],
    checkpoints: [
      plainCheck('mean', 'Expected length, in weeks', r.mean, 'Add the expected times of the four steps.'),
      plainCheck('sd', 'Standard deviation of the length, in weeks', r.sd, 'Add the variances, and take the root of the sum.'),
      rupeeCheck('cost', 'Expected cost', cost(r.mean), 'Fixed amount, plus the weekly cost for the expected length.', (own) => cost(own.mean ?? 0)),
      rupeeCheck('high', 'Price that covers the cost with a chance of 95%', high, 'Only a late end does harm. Which z belongs to that?', (own) => cost((own.mean ?? 0) + 1.645 * (own.sd ?? 0))),
      chanceCheck('chance', 'Chance to cover the cost at the lower price', pct(chance), 'How many weeks does this price pay for?', (own) => { const m = own.mean ?? 0; return m === paid ? 50 : 100 * chanceBy(paid, m, Math.max(own.sd ?? 1, 0.1)); }),
      rupeeCheck('exp', 'Expected profit at the higher price', expected, 'Profit if the order comes, times the chance that it comes.'),
    ],
    answer: [
      { text: `**(a) Length and expected cost**\n${jobPath(jobs.map((j) => j.id))}: ${jobs.map((j) => j.time).join(' + ')} = **${r.mean}** weeks. Variance: ${sds.map((x) => x * x).join(' + ')} = ${r.variance}. Standard deviation: **${r.sd}** weeks.\nExpected cost: ${inr(fixed)} + ${r.mean} × ${inr(weekly)} = **${inr(cost(r.mean))}**`, tables: [estimatesWorked(jobs, 'weeks')] },
      { text: `**(b) Price for a chance of 95%**\nAn early end does no harm to a fixed price. All 5% of the risk lies on the late side, so z = 1.645.\nWeeks: ${r.mean} + 1.645 × ${r.sd} = ${two(safe)}\nPrice: ${inr(fixed)} + ${two(safe)} × ${inr(weekly)} = **${inr(high)}**` },
      { text: `**(c) The lower price**\nIt pays for (${inr(low)} − ${inr(fixed)}) ÷ ${inr(weekly)} = ${weeks(paid)}.\n${chanceLine(paid, r.mean, r.sd)}, or about **${Math.round(pct(chance))}%**.` },
      { text: `**(d) Expected profit**\nLower price: ${inr(low)} − ${inr(cost(r.mean))} = ${gainLow < 0 ? `a loss of **${inr(-gainLow)}**` : `**${inr(gainLow)}**`}, as the order is sure to come.\nHigher price: (${inr(high)} − ${inr(cost(r.mean))}) × ${win}% = ${inr(gainHigh)} × ${win}% = **${inr(expected)}**` },
      { text: `**(e) Advice**\nAsk **${inr(takeLow ? low : high)}**. ${takeLow ? `Its expected profit is ${inr(gainLow - expected)} higher, as the order is certain. But the cost is not covered in about ${100 - Math.round(pct(chance))} of 100 cases. The firm must be able to bear that.` : gainLow < 0 ? `The lower price does not even cover the expected cost. The order would be won at an average loss of ${inr(-gainLow)}, and then no order at all is better. The higher price brings nothing in ${100 - win} of 100 cases, but on average it is a gain.` : `Its expected profit is ${inr(expected - gainLow)} higher, although the order comes in only ${win} of 100 cases. If it comes, the cost is covered with a chance of 95%, against ${Math.round(pct(chance))}% at the lower price.`}\nThe firm should also think of these points:\n- Has it other work for its people if the order does not come?\n- How sure is the ${win}%? It is a guess of the sales head, and the ${takeLow ? 'choice turns' : 'advice depends'} on it.\n- Would the client agree to share the cost of late weeks? Then a lower price would be less risky.` },
    ],
    guide: [
      step(1, `Expected length of ${weeks(r.mean)} and standard deviation of ${weeks(r.sd)}`),
      step(0.5, `Expected cost of ${inr(cost(r.mean))}`),
      step(1, 'z of 1.645 chosen, with the reason that only a late end does harm'),
      step(0.5, `Price of ${inr(high)}`),
      step(1, `The lower price turned into ${weeks(paid)}`),
      step(0.5, `Chance of about ${Math.round(pct(chance))}%`),
      step(1, 'Expected profit at both prices, the higher one weighed with its chance'),
      step(1, `Advice: ${inr(takeLow ? low : high)}, with the reason`),
      step(0.5, 'One more point beside the expected profit'),
    ],
    watch: [
      'Do not use 1.96 here. It leaves 2.5% on each side, but an early end is no risk.',
      'Take the fixed amount off the price before you divide by the weekly cost.',
      'A chance to cover the cost is not the same as a chance to get the order.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = readPert({ prompt: s.prompt });
  const mean = jobs.reduce((a, j) => a + (j.optimistic + 4 * j.likely + j.pessimistic) / 6, 0);
  const sd = Math.sqrt(jobs.reduce((a, j) => a + ((j.pessimistic - j.optimistic) / 6) ** 2, 0));
  const rs = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
  const [fixed, weekly, low] = rs as [number, number, number];
  const win = Number(/chance of (\d+)%, as/.exec(s.prompt.text)?.[1]);
  const high = fixed + weekly * (mean + 1.645 * sd);
  return agrees(s, { mean, sd, cost: fixed + weekly * mean, high: Math.round(high), chance: Math.round(100 * printedChance(s, (low - fixed) / weekly, mean, sd)), exp: Math.round((weekly * 1.645 * sd * win) / 100) });
}
export const bidUnit = unitsFor('N11')(2, 'A price for uncertain work', 'Expected cost, a price that is safe with 95%, the chance behind a lower price, and which of the two to ask', { build: drawUntil(build), verify });
