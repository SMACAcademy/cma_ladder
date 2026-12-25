/** K12.d1: a whole question. A demand line from two years, the best price in the present plant, a hired machine, and a rise in cost. */
import { contributionAt, priceFor } from '@/engine/strategic/linearDemand';
import type { Rng } from '@/generators/rng';
import { goods } from '@/generators/K/K12.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement, unitCheck } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, g] = [pickFirm(rng), rng.pick(goods)];
  const k = rng.pick([10, 20, 25, 40]);
  const v = rng.step(300, 900, 20);
  const room = rng.step(400, 900, 20);
  const a = v + room;
  const line = { top: a, perRupee: k };
  const units = (k * room) / 2;
  const cap = Math.round((units * rng.pick([0.65, 0.7, 0.75, 0.8])) / 100) * 100;
  const up = rng.step(20, 100, 20);
  const later = (k * (room - up)) / 2;
  const old = rng.step(500, 1500, 100);
  const q1 = cap - old;
  const p1 = priceFor(line, q1);
  const gap = rng.pick([20, 40, 50]);
  const [p2, q2] = [p1 + gap, q1 - k * gap];
  const hire = 10_000 * rng.int(4, 90);
  const fixed = 100_000 * rng.int(4, 40);
  const [small, big] = [contributionAt(line, cap, v), contributionAt(line, units, v)];
  const [small2, big2] = [contributionAt(line, cap, v + up), contributionAt(line, later, v + up)];
  const [gain, gain2] = [big - small - hire, big2 - small2 - hire];
  const total = gain + 2 * gain2;
  const now = contributionAt(line, q1, v) - fixed;
  if (!clean(units, cap, later, p1, priceFor(line, cap), priceFor(line, units), priceFor(line, later), small, big, small2, big2)) return null;
  if (q1 < 1000 || q2 < 500 || later < cap + 100 || gain < 0.15 * hire || Math.abs(gain2) < 0.1 * hire || Math.abs(total) < 0.15 * hire) return null;
  if (now < 200_000 || small2 - fixed < 200_000 || p1 - priceFor(line, cap) < 10 || (rng.bool() && gain2 > 0)) return null;
  const row = (name: string, q: number, cost: number, rent: number): [string, ...(string | number)[]] => [name, num(q), priceFor(line, q), contributionAt(line, q, cost), fixed + rent, contributionAt(line, q, cost) - fixed - rent];
  const sum = (x: number) => (x < 0 ? `a loss of ${inr(-x)}` : `a gain of ${inr(x)}`);

  return {
    prompt: {
      text: `${firm} makes ${g.many}. This year it sells ${num(q1)} at ${inr(p1)} each. Last year the price was ${inr(p2)}, and ${num(q2)} were sold. Nothing else has changed between the two years. A ${g.one} has a variable cost of ${inr(v)}, and fixed cost is ${inr(fixed)} a year. The plant can make ${num(cap)} a year.\n\nA further machine can be hired for ${inr(hire)} a year. It would double the capacity, but the contract runs for three years. From the second year on, a new duty is likely to add ${inr(up)} to the variable cost of a ${g.one}.\n\n(a) Find the demand line in the form P = a − Q ÷ k.\n(b) Which price is best with the present plant, and what profit does it bring?\n(c) Which output and price are best with the machine, and what profit would the first year bring?\n(d) Work out the best profit with and without the machine after the duty. Advise the firm on the contract for three years, and on the price.`,
    },
    conventions: ['Demand moves along a straight line and stays the same in all three years. Leave interest on money out.', 'P is the price in rupees and Q the units sold in a year.'],
    checkpoints: [
      rupeeCheck('top', 'Price at which nobody would buy', a, 'How many units does one rupee bring? How many rupees would then drive all buyers away?'),
      rupeeCheck('one', 'Best yearly profit with the present plant', small - fixed, 'The best output without a limit is above the capacity. So let demand just fill the plant.', (o) => cap * ((o.top ?? 0) - cap / k - v) - fixed, 1),
      unitCheck('units', 'Best output with the machine', units, 'Set marginal revenue equal to variable cost.', (o) => (k * ((o.top ?? 0) - v)) / 2),
      rupeeCheck('big', 'Profit of the first year with the machine', big - fixed - hire, 'Find the price at that output, and take off the hire.', (o) => (o.units ?? 0) * ((o.top ?? 0) - (o.units ?? 0) / k - v) - fixed - hire, 1),
      rupeeCheck('small2', 'Yearly profit after the duty, without the machine', small2 - fixed, 'Is the best output still above the capacity?', (o) => (o.one ?? 0) - cap * up, 1),
      rupeeCheck('big2', 'Yearly profit after the duty, with the machine', big2 - fixed - hire, 'The best output changes with the variable cost.'),
    ],
    answer: [
      {
        text: `**(a) Demand line**\n${inr(gap)} on the price loses ${num(q1)} − ${num(q2)} = ${num(q1 - q2)} units, so k = ${num(q1 - q2)} ÷ ${gap} = ${k} units for each rupee.\na = ${num(p1)} + ${num(q1)} ÷ ${k} = ${num(a)}.\nSo **P = ${num(a)} − Q ÷ ${k}**. At ${inr(a)} nobody would buy.`,
      },
      {
        text: `**(b) Present plant**\nWithout a limit: ${num(a)} − 2Q ÷ ${k} = ${num(v)}, so Q = ${num(units)}. That is more than the plant can make. Up to ${num(cap)} units, each further unit still brings in more than it costs. So the firm should fill the plant.\nPrice: ${num(a)} − ${num(cap)} ÷ ${k} = **${inr(priceFor(line, cap))}**.\nProfit: ${num(cap)} × (${inr(priceFor(line, cap))} − ${inr(v)}) − ${inr(fixed)} = **${inr(small - fixed)}**, against ${inr(now)} now.`,
      },
      {
        text: `**(c) With the machine**\nOutput **${num(units)}**, at a price of ${num(a)} − ${num(units)} ÷ ${k} = **${inr(priceFor(line, units))}**.\nProfit: ${num(units)} × ${inr(room / 2)} − ${inr(fixed)} − ${inr(hire)} = **${inr(big - fixed - hire)}**. In the first year the machine gains ${inr(gain)}.`,
      },
      {
        text: `**(d) After the duty**\nThe variable cost is ${inr(v + up)}. Without a limit: ${num(a)} − 2Q ÷ ${k} = ${num(v + up)}, so Q = ${num(later)}. This is still above ${num(cap)}, so the present plant would be full and its price stays the same.`,
        tables: [{ ...statement('Yearly results of the four plans (₹)', ['Units', 'Price', 'Contribution', 'Fixed cost and hire', 'Profit'], [row('First year, present plant', cap, v, 0), row('First year, with the machine', units, v, hire), row('After the duty, present plant', cap, v + up, 0), row('After the duty, with the machine', later, v + up, hire)]) }],
      },
      {
        text: `Over three years the machine brings ${sum(gain)} once and ${sum(gain2)} twice: together ${sum(total)}.\n**Advice.** ${
          total > 0
            ? `Sign the contract${gain2 < 0 ? ', though the machine loses money in each year after the duty' : ''}. ${gain2 < 0 ? 'The first year more than pays for the other two. Try to get the right to end it after a year.' : 'It pays in every year, even with the duty.'} Charge ${inr(priceFor(line, units))} in the first year and ${inr(priceFor(line, later))} after the duty, which passes on only half of it.`
            : `Do not sign for three years. The first year looks good, but the two years after the duty take more away. Fill the present plant at ${inr(priceFor(line, cap))} instead. If the owner of the machine agrees to one year, hire it for that year.`
        }\nWhatever is decided about the machine, the present price of ${inr(p1)} is too high: the plant is not full, and a lower price earns more.\n**Before acting,** the firm should test the line. It rests on two years only, and ${inr(priceFor(line, units))} lies well below any price tried so far. It should also ask how sure the duty is.`,
      },
    ],
    guide: [
      step(1, `Demand line: ${k} units for each rupee, and nobody buys at ${inr(a)}`),
      step(1, `Best output without a limit is above the capacity, so the plant is filled at ${inr(priceFor(line, cap))}`),
      step(1, `Profit of ${inr(small - fixed)} with the present plant`),
      step(1, `Output of ${num(units)} and profit of ${inr(big - fixed - hire)} with the machine`),
      step(1, `New best output of ${num(later)} after the duty`),
      step(1, `Profits of ${inr(small2 - fixed)} and ${inr(big2 - fixed - hire)} after the duty`),
      step(1, 'Advice for all three years together, with the price and one doubt about the line'),
    ],
    watch: [
      'Do not stop at the output where marginal revenue equals variable cost. Check first if the plant can make it.',
      'Fixed cost does not move the best price. The hire only decides between two plans.',
      'After the duty the best output changes. Do not keep the one of the first year.',
      'The contract is for three years, so one good year is not enough.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = (re: RegExp) => grab(s, re);
  const [q1, p1, p2, q2] = [q(/sells ([\d,]+) at/), q(/at ₹ ([\d,]+) each/), q(/price was ₹ ([\d,]+)/), q(/and ([\d,]+) were sold/)];
  const [v, fixed, cap, hire, up] = [q(/variable cost of ₹ ([\d,]+)/), q(/fixed cost is ₹ ([\d,]+)/), q(/can make ([\d,]+)/), q(/hired for ₹ ([\d,]+)/), q(/add ₹ ([\d,]+)/)];
  const k = (q1 - q2) / (p2 - p1);
  // Profit written with the price as the unknown: k(a − P)(P − cost), highest halfway between.
  const a = p2 + q2 / k;
  const at = (price: number, cost: number) => k * (a - price) * (price - cost) - fixed;
  const [full, mid, mid2] = [a - cap / k, (a + v) / 2, (a + v + up) / 2];
  return agrees(s, { top: a, one: at(full, v), units: k * (a - mid), big: at(mid, v) - hire, small2: at(full, v + up), big2: at(mid2, v + up) - hire });
}

export const lineUnit = wholeQuestion(unitsFor('K12')(1, 'A demand line, the plant and a three-year contract', 'Demand line from two years, best price within the plant, a hired machine, a rise in cost, and advice', { build, verify }));
