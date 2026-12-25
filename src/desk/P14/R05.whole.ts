/** R05.d1: straddle, strip and strap on one share. Cost, results over five prices, break-even prices, averages and a choice. */
import type { Rng } from '@/generators/rng';
import { NAME, legsOf, pickBoard, profile, resultAt, type Mix } from '@/generators/R/R05.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { amount, cell, grab, money, near, patient, pickPerson, pickShare, plainNumber, rowsIn, way } from './R04.kit';

const THREE: readonly Mix[] = ['straddle', 'strip', 'strap'];
// Each piece of news fits any listed firm that may be drawn: an airline as well as a maker of paint.
const NEWS = ['a court will rule on a large claim against the firm', 'the lenders will accept or refuse a plan to rescue the firm', 'a bidder for the firm will close the deal or walk away', 'the state will name the winner of a contract that the firm badly needs'] as const;
const CASES = 'Share prices';

function build(rng: Rng): DeskSheet | null {
  const b = pickBoard(rng, 400, 900);
  if (b === null) return null;
  const [who, firm] = [pickPerson(rng), pickShare(rng)];
  const [k, c, p] = [b.strikes[1], b.calls[1], b.puts[1]];
  const lot = rng.pick([100, 200, 300]);
  const far = Math.round((c + p) * rng.pick([1.8, 2, 2.4]) / 20) * 20;
  const nearer = Math.round(far / 40) * 20;
  const ends = [k - far, k - nearer, k, k + nearer, k + far];
  const falls = rng.bool();
  const base = rng.pick([[40, 20, 10, 10, 20], [30, 30, 10, 10, 20], [50, 10, 10, 20, 10], [40, 10, 20, 10, 20]]);
  const odds = falls ? base : [...base].reverse();
  const legs = THREE.map((m) => legsOf(m, b));
  const cost = [c + p, c + 2 * p, 2 * c + p];
  const res = legs.map((l) => ends.map((e) => resultAt(l, e) * lot));
  const mean = res.map((r) => near(r.reduce((s, x, i) => s + (x * (odds[i] as number)) / 100, 0)));
  const order = [...mean].sort((x, y) => y - x) as [number, number, number];
  const best = mean.indexOf(order[0]);
  if (nearer >= far || k - far <= 0 || cost[1] as number % 2 !== 0 || (cost[2] as number) % 2 !== 0 || order[0] < 500 || order[0] - order[1] < 300 || best === 0 || !clean(order[0])) return null;
  const [low, high] = [k - (cost[1] as number) / 2, k + (cost[2] as number) / 2];
  const even = legs.map((l) => profile(l).even as [number, number]);
  const limit = Math.ceil(((c + p) * lot) / 1000) * 1000;
  // Under the limit only the straddle is left.
  if (limit >= Math.min(cost[1] as number, cost[2] as number) * lot) return null;
  const pick = THREE[best] as Mix;
  const lower = (m: Mix) => NAME[m].toLowerCase();
  const straddleFits = (mean[0] as number) > 0;
  return {
    prompt: {
      text: `News on ${firm} is due within the next two months: ${rng.pick(NEWS)}. One share costs ${inr(k)}. A call with an exercise price of ${inr(k)} costs ${inr(c)} and a put with the same exercise price costs ${inr(p)}. Both are European and end in two months. One contract is for ${lot} shares.\n\n${who} expects a large move and compares three strategies:\n- a straddle: one contract of calls and one of puts\n- a strip: one contract of calls and two of puts\n- a strap: two contracts of calls and one of puts\n\n${who} gives the prices at expiry the chances of the table.\n\n(a) What does each strategy cost?\n(b) Find the break-even prices of each strategy.\n(c) Show the result of each strategy at the five prices.\n(d) Find the average result of each strategy with the chances of the table. Which one fits the view of ${who} best?\n(e) ${who} then remembers a rule: no more than ${inr(limit)} may be lost on one idea. Does this change the choice? What else should ${who} think about before buying?`,
      tables: [{ caption: `${CASES} at expiry`, head: ['Price (₹)', 'Chance'], rows: ends.map((e, i) => [num(e), `${odds[i] as number}%`]) }],
    },
    conventions: ['Ignore interest on the premiums, dividends, tax and dealing costs.', 'Premiums are per share. Give costs and results for the contracts of each strategy.'],
    checkpoints: [
      amount('strip', 'Cost of the strip', (cost[1] as number) * lot, 'One call and two puts, for all shares of a contract.'),
      amount('strap', 'Cost of the strap', (cost[2] as number) * lot, 'Two calls and one put, for all shares of a contract.'),
      amount('low', 'Lower break-even price of the strip', low, 'Below the exercise price two puts share the cost.', (own) => k - (own.strip ?? 0) / lot / 2),
      amount('high', 'Higher break-even price of the strap', high, 'Above the exercise price two calls share the cost.', (own) => k + (own.strap ?? 0) / lot / 2),
      amount('mean', 'Average result of the best strategy', order[0], 'Weigh the five results of each strategy with their chances and compare the three sums.', (own) => order[0] + (cost[best] as number) * lot - (own[pick === 'strip' ? 'strip' : 'strap'] ?? 0)),
    ],
    answer: [
      { text: `**(a) Cost**\nStraddle: (${c} + ${p}) × ${lot} = **${inr((cost[0] as number) * lot)}**.\nStrip: (${c} + 2 × ${p}) × ${lot} = **${inr((cost[1] as number) * lot)}**.\nStrap: (2 × ${c} + ${p}) × ${lot} = **${inr((cost[2] as number) * lot)}**.` },
      { text: `**(b) Break-even prices**\nStraddle: ${k} − ${cost[0] as number} = ${inr(even[0]![0])} and ${k} + ${cost[0] as number} = ${inr(even[0]![1])}.\nStrip: ${k} − ${cost[1] as number} ÷ 2 = **${inr(low)}** and ${k} + ${cost[1] as number} = ${inr(even[1]![1])}.\nStrap: ${k} − ${cost[2] as number} = ${inr(even[2]![0])} and ${k} + ${cost[2] as number} ÷ 2 = **${inr(high)}**.` },
      { text: '**(c) Results at expiry**', tables: [{ caption: 'Gain or loss (₹)', head: ['Share price', 'Straddle', 'Strip', 'Strap'], rows: ends.map((e, i) => [num(e), ...res.map((r) => cell(r[i] as number))]) }] },
      { text: `For example the strip at ${inr(ends[0] as number)}: two puts bring 2 × ${far} × ${lot} = ${num(2 * far * lot)}, less the cost of ${num((cost[1] as number) * lot)}: ${way(res[1]![0] as number)}.` },
      { text: `**(d) Averages and choice**\n${THREE.map((m, j) => `${NAME[m]}: ${odds.map((o, i) => `${o / 100} × ${cell(res[j]![i] as number).replace('+', '')}`).join(' + ').replace(/\+ (0\.\d) × −/g, '− $1 × ')} = ${j === best ? `**${money(mean[j] as number)}**` : money(mean[j] as number)}`).join('\n')}\n**The ${lower(pick)} fits best.** ${who} thinks that a ${falls ? 'fall' : 'rise'} is more likely, and the ${lower(pick)} holds two ${falls ? 'puts' : 'calls'}.` },
      { text: `**(e) The rule and other points**\nAll premiums are lost if the share ends at ${inr(k)}. For the ${lower(pick)} this is ${inr((cost[best] as number) * lot)}, more than ${inr(limit)}. **The rule leaves only the straddle**, with a largest loss of ${inr((cost[0] as number) * lot)}. ${straddleFits ? `Its average result of ${money(mean[0] as number)} is still above nil.` : `But its average result of ${money(mean[0] as number)} is below nil. So, by ${who}’s own view, no trade is the better choice.`}\nOther points: the averages rest on ${who}’s own chances. The premiums already hold what the market expects from the news, so a gain needs a view that is better than that of others. After the news the swings die down and the time value melts. The full loss of the money put in is a common result, not a rare one.` },
    ],
    guide: [
      step(0.5, 'Cost of all three strategies'),
      step(1, `Break-even prices, with the cost shared by two options: ${inr(low)} and ${inr(high)}`),
      step(1, 'Results of the straddle at the five prices'),
      step(1, 'Results of strip and strap at the five prices'),
      step(1, `Average results; the best is ${inr(order[0])}`),
      step(1, `The ${lower(pick)} chosen, with its link to the view`),
      step(1, 'Largest losses compared with the rule'),
      step(0.5, 'Premiums reflect the news; chances are only a view'),
    ],
    watch: [
      'A strip has the second put, a strap the second call.',
      'Two options work on one side only. Do not halve the cost on both sides.',
      'The premiums are taken off at every price, also where an option lapses.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [k, c, p, lot, limit] = [grab(s, /share costs ₹ ([\d,]+)\./), grab(s, /exercise price of ₹ [\d,]+ costs ₹ ([\d,]+) and/), grab(s, /same exercise price costs ₹ ([\d,]+)\./), grab(s, /contract is for (\d+) shares/), grab(s, /no more than ₹ ([\d,]+) may/)];
  const cases = rowsIn(s, CASES).map((r) => [plainNumber(r[0]), plainNumber(r[1]) / 100] as const);
  const mean = (nc: number, np: number) => lot * (cases.reduce((t, [e, o]) => t + o * (e > k ? nc * (e - k) : np * (k - e)), 0) - nc * c - np * p);
  const [strip, strap] = [mean(1, 2), mean(2, 1)];
  const name = strip > strap ? 'strip' : 'strap';
  return Math.abs(cases.reduce((t, x) => t + x[1], 0) - 1) < 1e-9 && Math.max(strip, strap) > mean(1, 1) && (c + p) * lot <= limit && limit < Math.min(c + 2 * p, 2 * c + p) * lot &&
    (s.answer[4]?.text ?? '').includes(`**The ${name} fits best.**`) &&
    agrees(s, { strip: (c + 2 * p) * lot, strap: (2 * c + p) * lot, low: k - (c + 2 * p) / 2, high: k + (2 * c + p) / 2, mean: near(Math.max(strip, strap)) });
}

export const wholeUnit = wholeQuestion(unitsFor('R05')(1, 'Straddle, strip or strap before the news', 'Cost, break-even prices, results over five prices, averages with given chances, and a choice', { build: patient(build, 900), verify }));
