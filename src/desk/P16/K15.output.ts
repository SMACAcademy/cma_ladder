/** K15.d3: a whole question. A demand function, a transfer price above marginal cost, and an outside offer between the two. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, pickTwo, rupeeCheck, statement, unitCheck } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const b = rng.pick([5, 10, 20]);
  const [v, own] = [rng.step(200, 500, 20), rng.step(100, 400, 20)];
  const over = rng.step(80, 200, 20);
  const room = rng.step(200, 520, 40);
  const [t, a] = [v + over, v + over + own + room];
  const less = rng.pick([20, 40, 60]);
  const w = t - less;
  const out = (cost: number) => (b * (a - own - cost)) / 2;
  const user = (cost: number) => out(cost) ** 2 / b;
  const [q1, qw, q2] = [out(t), out(w), out(v)];
  const now = user(t) + over * q1;
  const best = user(v);
  const left = user(w);
  const match = user(w) + (w - v) * qw;
  const fee = best - left;
  /** What the maker earns when it matches the offer: it will not take a smaller fee. */
  const least = (w - v) * qw;
  if (!clean(q1, qw, q2, now, best, left, match, fee) || w - v < 40 || fee - least < 10_000 || left >= now || now - left < 0.02 * now) return null;
  const price = (q: number) => a - q / b;
  const row = (name: string, cost: number, q: number, maker: number): [string, ...(string | number)[]] => [name, cost, num(q), price(q), maker, user(cost), maker + user(cost)];
  const middle = Math.round((least + fee) / 2 / 1000) * 1000;

  return {
    prompt: {
      text: `The ${d.maker} of ${firm} supplies the ${d.user} with ${d.parts}, one for each ${d.product}. It has idle capacity and sells them to nobody else. The transfer price is ${inr(t)}. To sell more ${d.products}, the ${d.user} has to lower its price. If it sells Q a year, the price it can get is P = ${num(a)} − Q ÷ ${b}, in rupees.\n\n(a) How many ${d.products} will the manager of the ${d.user} choose to sell? What contribution do the two divisions earn together?\n(b) Which output would be best for the company, and what contribution would it bring?\n(c) An outside firm now offers the ${d.user} the same ${d.part} at ${inr(w)}. The ${d.maker} has nothing else to do with its capacity. What contribution would the company earn if the ${d.user} bought outside?\n(d) The manager of the ${d.maker} wants to match the offer of ${inr(w)}. The accountant proposes marginal cost for each ${d.part} and a yearly fee. Compare the two proposals, find the highest fee that the ${d.user} would pay now that it has the outside offer, and recommend one of them. Name a fee that suits both managers.`,
      tables: [{ caption: 'Cost per unit', head: ['Item', 'Amount'], rows: [[`Marginal cost of a ${d.part} in the ${d.maker}`, inr(v)], [`Further marginal cost of a ${d.product} in the ${d.user}`, inr(own)]] }],
    },
    conventions: [`Marginal revenue is ${num(a)} − 2Q ÷ ${b}.`, `Each manager looks only at the profit of the own division. Fixed cost does not change.`],
    checkpoints: [
      unitCheck('one', `${d.products[0]?.toUpperCase()}${d.products.slice(1)} sold at the present transfer price`, q1, 'Set marginal revenue equal to what one more unit costs this manager.'),
      rupeeCheck('now', 'Contribution of both divisions together at present', now, 'Selling price less the two marginal costs, on all units.', (o) => (o.one ?? 0) * (a - (o.one ?? 0) / b - own - v), 1),
      unitCheck('two', 'Best output for the company', q2, 'What does one more unit cost the company? The transfer price does not matter here.'),
      rupeeCheck('best', 'Contribution at the best output', best, 'Find the selling price at that output first.', (o) => (o.two ?? 0) * (a - (o.two ?? 0) / b - own - v), 1),
      rupeeCheck('left', `Contribution of the company if the ${d.user} buys outside`, left, `The ${d.user} chooses its output again at the outside price, and the ${d.maker} earns nothing.`),
      rupeeCheck('fee', 'Highest yearly fee', fee, `Compare what the ${d.user} can earn at marginal cost with what it can earn at the outside price.`, (o) => (o.best ?? 0) - (o.left ?? 0), 1),
    ],
    answer: [
      {
        text: `**(a) Output at a transfer price of ${inr(t)}**\nOne more ${d.product} costs the division ${inr(t)} + ${inr(own)} = ${inr(t + own)}.\n${num(a)} − 2Q ÷ ${b} = ${num(t + own)}, so Q = **${num(q1)}** and the price is ${inr(price(q1))}.\nTogether: ${num(q1)} × (${inr(price(q1))} − ${inr(own)} − ${inr(v)}) = **${inr(now)}**.`,
      },
      {
        text: `**(b) Best output for the company**\nOne more ${d.product} costs the company ${inr(v)} + ${inr(own)} = ${inr(v + own)}.\n${num(a)} − 2Q ÷ ${b} = ${num(v + own)}, so Q = **${num(q2)}** and the price is ${inr(price(q2))}.\nContribution: ${num(q2)} × (${inr(price(q2))} − ${inr(v + own)}) = **${inr(best)}**, which is ${inr(best - now)} more than now.`,
      },
      {
        text: `**(c) If the ${d.user} buys outside**\n${num(a)} − 2Q ÷ ${b} = ${num(w)} + ${num(own)}, so Q = ${num(qw)} and the price is ${inr(price(qw))}.\nContribution: ${num(qw)} × (${inr(price(qw))} − ${inr(w + own)}) = **${inr(left)}**, all of it in the ${d.user}. The ${d.maker} earns nothing. The manager of the ${d.user} is better off than now, but the company is ${inr(now - left)} worse off.`,
      },
      {
        text: '**(d) Comparison**',
        tables: [
          {
            ...statement('Contribution of a year (₹)', ['Cost of a part', 'Units', 'Selling price', d.maker, d.user, 'Company'], [row('Present price', t, q1, over * q1), row('Outside', w, qw, 0), row('Offer matched', w, qw, least), row('Marginal cost, before the fee', v, q2, 0)]),
          },
        ],
      },
      {
        text: `Matching keeps the parts inside and brings the company ${inr(match)}. That is ${inr(best - match)} less than the best, for the ${d.user} would still stop too early.\n**Fee.** At marginal cost the ${d.user} earns ${inr(best)}. Outside it could earn ${inr(left)}. So it would pay at most ${inr(best)} − ${inr(left)} = **${inr(fee)}** a year.\n**Recommendation.** Charge ${inr(v)} for each ${d.part} and agree on a yearly fee between ${inr(least)} and ${inr(fee)}. The ${d.maker} can earn ${inr(least)} by matching the offer, so it will not take less. A fee near the middle, about ${inr(middle)}, leaves both managers better off than matching does. The manager of the ${d.maker} may point to the ${inr(over * q1)} that the division earns today. But with the outside offer nobody will go on paying ${inr(t)}, so that sum is no longer the one to compare with.\nFix the fee for a year, so that it does not move with units. Check too how long the outside price will hold. If the ${d.maker} finds other work for its capacity, the whole comparison has to be made again.`,
      },
    ],
    guide: [
      step(1, `Output of ${num(q1)}, from marginal revenue and the transfer price`),
      step(1, `Contribution of ${inr(now)} for both divisions together`),
      step(1, `Best output of ${num(q2)}, with a contribution of ${inr(best)}`),
      step(1, `Contribution of ${inr(left)} if the ${d.user} buys outside, at a new output`),
      step(1, `Matching the offer: ${inr(match)}, still below the best`),
      step(1, `Highest fee of ${inr(fee)}, measured against the outside offer`),
      step(1, `Recommends marginal cost with a fee between ${inr(least)} and ${inr(fee)}, which both managers prefer to matching`),
    ],
    watch: [
      'Marginal revenue falls twice as fast as the selling price. Do not set the price equal to cost.',
      'At each new cost of the part the manager chooses a new output. Do not keep the old one.',
      'The outside offer changes what the seller can ask for. Its present margin is no longer safe.',
      'Compare the contribution of the company, not that of one division.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, b] = [grab(s, /P = ([\d,]+) −/), grab(s, /Q ÷ (\d+)/)];
  const [t, w] = [grab(s, /transfer price is ₹ ([\d,]+)/), grab(s, /same .+? at ₹ ([\d,]+)/)];
  const [v, own] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/[₹,\s]/g, ''))) as [number, number];
  // The best output found by halving the output at which the price would equal the cost.
  const half = (cost: number) => ((a - cost - own) * b) / 2;
  const earns = (q: number, cost: number) => q * (a - q / b - own - cost);
  const [best, left] = [earns(half(v), v), earns(half(w), w)];
  return agrees(s, { one: half(t), now: earns(half(t), v), two: half(v), best, left, fee: best - left });
}

export const outputUnit = wholeQuestion(unitsFor('K15')(3, 'The transfer price, the output and an outside offer', 'Output chosen by a manager, the best output, buying outside, matching the offer, and marginal cost with a fee', { build, verify }));
