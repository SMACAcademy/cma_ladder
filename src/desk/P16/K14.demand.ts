/** K14.d2: a whole question. The least and the most price when the outside price moves with quantity, and a manager's plan for part supply. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { best, grab, pick, pickTwo, rate, rupeeCheck, statement } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const cap = rng.pick([20_000, 24_000, 30_000, 40_000]);
  const wanted = cap * rng.pick([0.4, 0.5]);
  const v = rng.step(120, 300, 20);
  const gap = rng.pick([10, 20]);
  const top = v + gap * rng.int(8, 14);
  const down = [0.12, 0.14, 0.16, 0.18];
  const units = [cap * rng.pick([0.4, 0.45, 0.5])];
  for (let i = 0; i < 4; i++) units.push(Math.min(cap, (units[i] as number) + 500 * Math.round((cap * rng.pick(down)) / 500)));
  const prices = units.map((_, i) => top - i * gap);
  const left = cap - wanted;
  const free = prices.map((p, i) => (p - v) * pick(units, i));
  const held = prices.map((p, i) => (p - v) * Math.min(pick(units, i), left));
  const [a, b] = [best(free), best(held)];
  const [most, rest] = [pick(free, a), pick(held, b)];
  if (new Set(units).size < 5 || new Set(free).size < 5 || a === 0 || pick(units, a) >= cap || a <= b) return null;
  const least = v + (most - rest) / wanted;
  const outside = v + 2 * rng.int(Math.ceil(gap * 1.5), gap * 5);
  const lorry = wanted * rng.int(3, 12);
  const top2 = outside + lorry / wanted;
  const part = cap - pick(units, a);
  const share = (outside - v) / 2;
  const [planGain, fullGain] = [part * (outside - v), rest - most + wanted * (outside - v) + lorry];
  const lost = fullGain - planGain;
  if (part >= wanted || part < 0.15 * wanted || !clean(least, top2, planGain, fullGain, lost) || least >= outside || lost < 0.05 * fullGain) return null;
  // The company's gain from part supply is a straight line between these quantities, so its best is at one of them.
  const parts = units.map((u) => cap - u).filter((t) => t > 0 && t < wanted);
  const partGain = (t: number) => Math.max(...prices.map((p, i) => (p - v) * Math.min(pick(units, i), cap - t))) - most + t * (outside - v);
  const bestPart = parts.reduce((x, y) => (partGain(y) > partGain(x) ? y : x), part);
  // Just short of the full quantity the lorry is still hired.
  if (fullGain - lorry >= partGain(bestPart) || partGain(bestPart) >= fullGain) return null;
  // Prices for the full supply at which each division is better off than under the plan.
  const low = v + (most - rest + part * share) / wanted;
  const high = top2 - (part * share) / wanted;
  const middle = (low + high) / 2;

  return {
    prompt: {
      text: `The ${d.maker} of ${firm} can make ${num(cap)} ${d.parts} a year at a marginal cost of ${inr(v)}. The table shows what outsiders would buy at each of the five prices of its list. The ${d.user} needs ${num(wanted)} a year. It now buys them outside at ${inr(outside)} each, and hires a lorry for the year at ${inr(lorry)} to fetch them. The lorry costs the same however few it fetches from outside, and is not needed for transfers.\n\n(a) If the ${d.user} buys nothing inside, at which price should the ${d.maker} sell outside, and what contribution does it earn?\n(b) The ${d.user} asks for all ${num(wanted)}. Find the least price the ${d.maker} can accept and the most the ${d.user} can pay.\n(c) The manager of the ${d.maker} has another plan: keep the outside sales of part (a), and send inside only the units left over, at a price halfway between marginal cost and ${inr(outside)}. By how much would each division gain from this plan, compared with no transfers?\n(d) Compare the plan with full supply from the point of view of the company. Recommend what to do, and a range of prices for full supply at which neither manager is worse off than under the plan.`,
      tables: [
        { caption: `Outside demand for ${d.parts}`, head: ['Price', 'Units a year'], rows: prices.map((p, i) => [inr(p), num(pick(units, i))]) },
      ],
    },
    conventions: ['One of the five prices is charged to all outside buyers. If fewer units are left than they want at a price, all that are left are sold at that price.', 'Fixed cost does not change, and no stock is kept.'],
    checkpoints: [
      rupeeCheck('most', 'Best outside contribution without transfers', most, 'Work out units × (price − marginal cost) at all five prices.'),
      rupeeCheck('least', 'Least transfer price for full supply', least, `Find the best outside contribution again with ${num(left)} units left, then spread the fall over the units sent.`, (o) => v + ((o.most ?? 0) - rest) / wanted),
      rupeeCheck('top', `Most the ${d.user} can pay for full supply`, top2, 'With full supply the lorry is not needed. Spread its hire over the units.'),
      rupeeCheck('plan', 'Gain of the company from the manager’s plan', planGain, 'The lorry is still needed for the units bought outside.'),
      rupeeCheck('full', 'Gain of the company from full supply', fullGain, 'Units × (most price − least price).', (o) => wanted * ((o.top ?? 0) - (o.least ?? 0))),
      rupeeCheck('lost', 'What the manager’s plan would cost the company in a year', lost, 'Compare the two gains.', (o) => (o.full ?? 0) - (o.plan ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Outside sales alone, and with ${num(left)} units left**`,
        tables: [
          statement('Outside contribution', ['Per unit (₹)', 'Units, no transfer', 'Contribution (₹)', 'Units, full supply', 'Contribution (₹)'], prices.map((p, i) => [`Price ${inr(p)}`, p - v, num(pick(units, i)), pick(free, i), num(Math.min(pick(units, i), left)), pick(held, i)])),
        ],
      },
      { text: `Without transfers the ${d.maker} should charge **${inr(pick(prices, a))}** and earn **${inr(most)}**. It leaves ${num(part)} units of capacity idle.` },
      {
        text: `**(b) The range for full supply**\nWith ${num(left)} units left, the best outside price is ${inr(pick(prices, b))}, with a contribution of ${inr(rest)}.\nGiven up: ${inr(most)} − ${inr(rest)} = ${inr(most - rest)}, or ${rate((most - rest) / wanted)} a unit.\nLeast price: ${inr(v)} + ${rate((most - rest) / wanted)} = **${inr(least)}**.\nMost price: ${inr(outside)} + ${inr(lorry)} ÷ ${num(wanted)} = **${inr(top2)}**.`,
      },
      {
        text: `**(c) The manager’s plan**\nUnits sent: ${num(part)}. Price: halfway between ${inr(v)} and ${inr(outside)} = ${inr(v + share)}.\nThe ${d.maker} gains ${num(part)} × ${inr(share)} = ${inr(part * share)}. The ${d.user} gains the same, for each unit costs it ${inr(share)} less than outside. The lorry is still hired for the other ${num(wanted - part)} units, so nothing is saved there.\nGain of the company: **${inr(planGain)}**.`,
      },
      {
        text: `**(d) Comparison and advice**\nFull supply: ${num(wanted)} × (${inr(top2)} − ${inr(least)}) = **${inr(fullGain)}**. The plan gives ${inr(planGain)}, so it would cost the company **${inr(lost)}** a year.\nWhy the plan falls short: ${bestPart === part ? 'it still pays for the lorry. That hire is more than what full supply gives up on the units that go inside instead of outside.' : `it still pays for the lorry, and it sells units outside that would save the company more if the ${d.user} had them.`}\n${bestPart === part ? 'No other part supply does better than the plan, for each further unit sent then costs more in outside sales than it saves, until the lorry can go.' : `Even the best part supply, ${num(bestPart)} units, would give only ${inr(partGain(bestPart))}, again less than full supply.`}\n**Range.** Under the plan each manager gains ${inr(part * share)}. With full supply the ${d.maker} needs at least ${inr(least)} + ${inr(part * share)} ÷ ${num(wanted)} = ${rate(low)}, and the ${d.user} can pay at most ${inr(top2)} − ${inr(part * share)} ÷ ${num(wanted)} = ${rate(high)}.\n**Advice.** Supply all ${num(wanted)} units inside, at a price from ${rate(low)} to ${rate(high)}. Near the middle, about ${inr(Math.round(middle))}, both managers gain more than under the plan, so no order from above is needed. Before the lorry contract is ended, make sure that the ${d.maker} can keep to its dates and its quality, for the ${d.user} will then have one source only. Review the price when outside demand changes.`,
      },
    ],
    guide: [
      step(1, `Contribution at all five prices, and the best price of ${inr(pick(prices, a))} with ${inr(most)}`),
      step(1, `With ${num(left)} units left, a new best price of ${inr(pick(prices, b))} and contribution of ${inr(rest)}`),
      step(1, `Least price of ${inr(least)}, and most price of ${inr(top2)} with the lorry counted`),
      step(1, `Manager’s plan: ${num(part)} units, and a gain of ${inr(part * share)} for each division`),
      step(1, `Company’s gain of ${inr(fullGain)} from full supply, and ${inr(lost)} lost by the plan`),
      step(1, `Range from ${rate(low)} to ${rate(high)} in which neither manager is worse off than under the plan`),
      step(1, 'Recommends full supply, with the reason why the plan falls short and one point beyond the figures'),
    ],
    watch: [
      'The seller sets a new outside price when fewer units are left. Do not keep the old one.',
      'The hire of the lorry is saved only if nothing at all is bought outside.',
      'The best plan for one division is not yet the best for the company. Compare totals.',
      'A recommendation needs its reason. A price inside the range alone does not show why the managers would accept it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((c) => Number(c.replace(/[₹,\s]/g, ''))) as [number, number]);
  const [cap, v, wanted] = [grab(s, /can make ([\d,]+)/), grab(s, /marginal cost of ₹ ([\d,]+)/), grab(s, /needs ([\d,]+) a year/)];
  const [outside, lorry] = [grab(s, /outside at ₹ ([\d,]+)/), grab(s, /for the year at ₹ ([\d,]+)/)];
  const plans = (room: number) => rows.map(([p, u]) => ({ units: Math.min(u, room), earns: Math.min(u, room) * (p - v) })).reduce((x, y) => (y.earns > x.earns ? y : x));
  const [alone, squeezed] = [plans(cap), plans(cap - wanted)];
  // The company's yearly cost of parts less outside contribution, under each course.
  const none = wanted * outside + lorry - alone.earns;
  const sent = cap - alone.units;
  const partly = (wanted - sent) * outside + lorry + sent * v - alone.earns;
  const all = wanted * v - squeezed.earns;
  return agrees(s, { most: alone.earns, least: v + (alone.earns - squeezed.earns) / wanted, top: (wanted * outside + lorry) / wanted, plan: none - partly, full: none - all, lost: partly - all });
}

export const demandUnit = wholeQuestion(unitsFor('K14')(2, 'The general rule when the outside price moves', 'Best outside price, least and most transfer price, a manager’s plan against full supply, and a recommendation', { build, verify }));
