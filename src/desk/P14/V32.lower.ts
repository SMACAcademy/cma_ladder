/** V32.d3: a trust lowers its beta. The rule of the treasurer, two right ways, their costs, and the effect when the market falls. */
import type { Rng } from '@/generators/rng';
import { movedForBeta, soldForBeta } from '@/engine/investment/capm';
import type { DeskSheet } from '../types';
import { LAKH, amount, bare, dec, near, patient, rate, tidy } from './V32.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const TRUSTS = [
  { name: 'The Setu Pension Trust', hot: 'Vajra Steel', calm: 'Madhur Dairy' },
  { name: 'The Nalanda College Fund', hot: 'Bijli Motors', calm: 'Shuddh Oils' },
  { name: 'The Sagar Hospital Trust', hot: 'Pratham Realty', calm: 'Jeevan Pharma' },
  { name: 'The Aravalli Provident Fund', hot: 'Meghdoot Airlines', calm: 'Nirmal Soaps' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(TRUSTS);
  const value = rng.step(100, 400, 20) * LAKH;
  const b = rng.pick([1.2, 1.25, 1.3, 1.4, 1.5]);
  const t = rng.pick([0.9, 1, 1.05, 1.1, 1.2]);
  const [hot, calm] = [rng.pick([1.6, 1.75, 1.8, 2]), rng.pick([0.4, 0.5, 0.6, 0.75])];
  const [all, few] = [rng.pick([0.4, 0.5, 0.6, 0.8, 1]), rng.pick([0.2, 0.25, 0.3, 0.4])];
  const [f, fall] = [rng.pick([5, 6, 7]), rng.int(8, 20)];
  if (b - t < 0.09) return null;
  const sold = soldForBeta(value, b, t);
  const moved = movedForBeta(value, b, t, hot, calm);
  const rule = tidy(value * (b - t));
  const [c1, c2] = [tidy((sold * all) / 100), tidy((2 * moved * few) / 100)];
  const saved = tidy((value * (b - t) * (fall + f)) / 100);
  const gap = Math.abs(c1 - c2);
  if (!clean(sold, moved, rule, c1, c2, saved) || [sold, moved].some((x) => x % 1000 !== 0) || sold === moved || moved > 0.3 * value || gap < 0.15 * Math.max(c1, c2)) return null;
  const low = tidy(((value - rule) * b) / value);
  const one = c1 < c2;
  return {
    prompt: {
      text: `${c.name} holds shares of forty companies worth ${inr(value)}. Their beta is ${b}. The trustees fear a weak year and want a beta of ${t}. The treasurer proposes: “We sell shares for value × fall in beta, that is ${inr(rule)}, and buy treasury bills.” The treasurer would sell the same part of every share.\n\nThe bank names a second way: sell some shares of ${c.hot} (beta ${hot}) and buy shares of ${c.calm} (beta ${calm}) with all the money. The trust holds enough shares of ${c.hot}.\n\nDealing costs are ${all}% of the value sold if a part of all forty shares goes, as many of them are seldom traded. For the two large companies they are ${few}% on the sale and ${few}% on the purchase. Treasury bills cost nothing to buy.\n\n(a) Show which beta the treasurer’s rule would give. When would the rule be right?\n(b) Find the right value of shares to sell for the first way.\n(c) Find the money to be moved for the second way.\n(d) Compare the dealing costs. By how much would the lower beta reduce the loss if the market fell by ${fall}% in a year? The risk-free rate is ${f}%.\n(e) Which way do you advise?`,
    },
    conventions: ['Every share is fairly priced under the capital asset pricing model. Treasury bills have a beta of nil.', 'Dealing costs are paid from the trust’s bank account and not out of the portfolio. Ignore tax.', 'Return in a year = risk-free rate + beta × (market return − risk-free rate).'],
    checkpoints: [
      amount('sold', 'Right value of shares to sell for treasury bills', sold, 'The shares that stay still have the old beta. What part may stay?'),
      amount('moved', `Money to be moved from ${c.hot} to ${c.calm}`, moved, 'Each rupee moved takes one beta out and brings the other in.'),
      amount('first', 'Dealing cost of the first way', c1, 'Only the sale of shares costs money.', (o) => ((o.sold ?? 0) * all) / 100, 0.001),
      amount('second', 'Dealing cost of the second way', c2, 'The rate is due twice, on the sale and on the purchase.', (o) => ((o.moved ?? 0) * 2 * few) / 100, 0.001),
      amount('saved', 'Loss that the lower beta avoids', saved, 'The gap between the market return and the risk-free rate counts, and it is wider than the fall.', undefined, 0.001),
    ],
    answer: [
      { text: `**(a) The treasurer’s rule**\nShares left: ${inr(value)} − ${inr(rule)} = ${inr(value - rule)}, with a beta of ${b}. Bills add nothing. Beta of the whole: ${bare(tidy((value - rule) / value))} × ${b} = **${bare(low)}**, and not ${t}.\nEach rupee sold takes away a beta of ${b} and not of 1. Among sales of shares, the rule would be right only if the shares sold had a beta of 1. It would also be right if the trust kept its shares and sold futures on the index for ${inr(rule)}, as the index has a beta of 1.` },
      { text: `**(b) First way: treasury bills**\nPart that may stay in shares: ${t} ÷ ${b}. To be sold: ${inr(value)} × (1 − ${t} ÷ ${b}) = **${inr(sold)}**.` },
      { text: `**(c) Second way: another share**\nWanted fall in value × beta: ${inr(value)} × ${bare(tidy(b - t))} = ${inr(rule)}. Each rupee moved gives ${hot} − ${calm} = ${bare(hot - calm)}. To be moved: ${inr(rule)} ÷ ${bare(hot - calm)} = **${inr(moved)}**.` },
      {
        text: `**(d) Costs and effect**\nIn a year with a market return of −${fall}%, the gap to the risk-free rate is −${fall}% − ${f}% = −${fall + f}%. At a beta of ${b}, the return is ${f}% − ${b} × ${fall + f}% = ${rate(f - b * (fall + f))}. At ${t}, it is ${f}% − ${t} × ${fall + f}% = ${rate(f - t * (fall + f))}. The loss is smaller by ${rate((b - t) * (fall + f))} of ${inr(value)}, that is **${inr(saved)}**. This holds for both ways.`,
        tables: [{ caption: 'Dealing costs (₹)', head: ['Way', 'Working', 'Cost'], rows: [['Sell a part of all, buy bills', `${inr(sold)} × ${all}%`, `**${inr(c1)}**`], [`Move from ${c.hot} to ${c.calm}`, `${inr(moved)} × ${few}% × 2`, `**${inr(c2)}**`]] }],
      },
      {
        text: [
          `**(e) Advice: ${one ? 'the first way, with treasury bills' : `the second way, from ${c.hot} to ${c.calm}`}.**`,
          `All shares are fairly priced, so both ways give the same expected return at a beta of ${t}. The cost decides, and this way is cheaper by ${inr(gap)}.`,
          one ? 'It also keeps the spread over forty companies as it is. And if the fear passes, the bills can be turned back into shares.' : `One point needs care: more money then sits in ${c.calm} alone. The trustees should see to it that no single share grows too large, as own risk is not paid for.`,
          'A lower beta costs something in a good year: the trust then gains less than before. The trustees should want this beta for good, and not only out of fear.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Beta of ${bare(low)} from the treasurer’s rule, and when the rule is right: a beta of 1 in what is sold`),
      step(1, `Shares of ${inr(sold)} to be sold for the first way`),
      step(1, `${inr(moved)} to be moved for the second way`),
      step(1, `Dealing costs of ${inr(c1)} and ${inr(c2)}`),
      step(1, `Loss smaller by ${inr(saved)} in a year with a fall of ${fall}%`),
      step(1, 'Same expected return at the same beta, so costs decide'),
      step(1, 'Clear advice, with one point beyond the costs'),
    ],
    watch: [
      'Bills have a beta of nil. The share that is bought in the second way has not.',
      'The rate for dealing is due on the sale and again on the purchase.',
      'The effect of beta counts from the risk-free rate, and not from nil.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [v, b, t] = [dec(s, /worth ₹ ([\d,]+)\./), dec(s, /beta is (\d(?:\.\d+)?)\. The/), dec(s, /want a beta of (\d(?:\.\d+)?)\. The/)];
  const [h, q] = [...s.prompt.text.matchAll(/\(beta (\d(?:\.\d+)?)\)/g)].map((m) => Number(m[1])) as [number, number];
  const [a, w] = [dec(s, /costs are ([\d.]+)% of the value sold/), dec(s, /companies they are ([\d.]+)% on the sale/)];
  const [fall, f] = [dec(s, /fell by (\d+)%/), dec(s, /risk-free rate is (\d+)%/)];
  const [sold, moved] = [(v * (b - t)) / b, (v * (b - t)) / (h - q)];
  const [c1, c2] = [(sold * a) / 100, (moved * w) / 50];
  const loss = (x: number) => -(v * (f + x * (-fall - f))) / 100;
  return (s.answer[4]?.text ?? '').includes('Advice: the first way') === c1 < c2 && agrees(s, { sold: near(sold), moved: near(moved), first: near(c1), second: near(c2), saved: near(loss(b) - loss(t)) });
}

export const lowerUnit = unitsFor('V32')(3, 'A trust wants a lower beta', 'A wrong rule, a sale for treasury bills, an exchange of shares, dealing costs, and advice', { build: patient(build, 800), verify });
