/** N07.d2: a whole question. Market shares become profits, the careful campaign is chosen, and the largest share is shown to be a trap. */
import { at, drawUntil, grab, readTable, rupeeCheck } from './N07.kit';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';

const best = (xs: readonly number[], f: (...x: number[]) => number) => xs.indexOf(f(...xs));

/** `facts` holds one point beyond the table for each of the two middle plans, as either of them may be the choice. */
const CASES = [
  { firm: 'Meenakshi Agarbatti', rival: 'Gandharva Agarbatti', goods: 'boxes of incense', plans: ['No campaign', 'Temple stalls', 'Radio', 'Television'], price: [30, 50], facts: ['Temple stalls also build ties with priests and shopkeepers.', 'Radio spots can also tell buyers how to know the real brand from copies.'] },
  { firm: 'Chitrakoot Pickles', rival: 'Amrapali Pickles', goods: 'jars of pickle', plans: ['No campaign', 'Tasting tables', 'Magazines', 'Television'], price: [60, 95], facts: ['Tasting tables also bring the opinions of buyers, which help with new flavours.', 'Magazines also print recipes, which show new uses for the pickles.'] },
  { firm: 'Devgiri Pressure Stoves', rival: 'Malhar Stoves', goods: 'stoves', plans: ['No campaign', 'Village fairs', 'Radio', 'Film halls'], price: [700, 950], facts: ['Village fairs also let the firm repair old stoves, and this keeps its name for good service.', 'Radio spots can also explain the safe use of a stove, and this lowers complaints.'] },
  { firm: 'Sarangi School Shoes', rival: 'Alankar Shoes', goods: 'pairs of shoes', plans: ['No campaign', 'School visits', 'Newspapers', 'Television'], price: [300, 480], facts: ['School visits also show early which sizes and styles will be asked for.', 'Newspapers can also print the list of sizes and shops, which saves buyers a wasted trip.'] },
] as const;
const COLUMNS = ['no campaign', 'a small campaign', 'a large campaign'] as const;

function buildCampaign(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const [market, price] = [rng.pick([20000, 25000, 40000, 50000]), rng.step(k.price[0], k.price[1], 5)];
  const margin = Math.round((price * rng.int(20, 35)) / 100);
  const unit = (market * margin) / 100;
  if (unit % 1000 !== 0) return null;
  const share = [[50, rng.int(41, 45), rng.int(26, 33)]];
  for (let i = 1; i < 4; i++) share.push(at(share, i - 1).map((s, j) => s + rng.int(2, 7) + (j === 2 ? rng.int(0, 2) : 0)));
  const cost = [0, rng.int(2, 6), rng.int(7, 12), rng.int(14, 24)].map((x) => x * unit);
  const contribution = share.map((r) => r.map((s) => s * unit));
  const profit = contribution.map((r, i) => r.map((c) => c - at(cost, i)));
  const lows = profit.map((r) => Math.min(...r));
  const [i, x] = [best(lows, Math.max), 3];
  const lowShare = share.map((r) => Math.min(...r));
  if (i === x || i === 0 || best(lowShare, Math.max) !== x || profit.some((r) => best(r, Math.min) !== 2) || lows.some((v) => v <= 0)) return null;
  const sorted = [...lows].sort((a, b) => b - a);
  if (sorted[0] === sorted[1]) return null;
  const [gap, most] = [at(lows, i) - at(lows, x), at(at(contribution, x), 2) - at(lows, i)];
  if (most <= 0 || new Set([unit, at(lows, i), at(lows, x), gap, most]).size < 5) return null;
  const [F, P, X] = [k.firm.split(' ')[0] as string, at(k.plans, i), at(k.plans, x)];
  const large = profit.map((r) => at(r, 2));
  const none = profit.map((r) => at(r, 0));
  const idle = best(none, Math.max);
  if (none.filter((v) => v === at(none, idle)).length > 1) return null;
  // The choice is one of the two middle plans; the other one has a fact on its side too.
  const [q, mine] = [3 - i, at(k.facts, i - 1)];
  const [Q, short] = [at(k.plans, q), at(lows, i) - at(lows, q)];
  return {
    prompt: {
      text: `${k.firm} and ${k.rival} share a market of ${num(market)} ${k.goods} a year. ${F} sells at ${inr(price)} each; the variable cost is ${inr(price - margin)}. The table shows the market share of **${F}** for each pair of campaigns, and what the campaign of ${F} costs a year. The rival may run no campaign, a small one or a large one. ${F} does not know which.\n\n(a) Prepare the pay-off table of ${F}: its yearly profit for each pair of campaigns.\n(b) Which campaign should a careful firm choose? Name the rule that you use.\n(c) The marketing head wants “${X}”, as it brings the largest share in every case. By how much is its lowest profit below that of your choice?\n(d) At which yearly cost would “${X}” be just as good as your choice in the worst case?\n(e) Can the table of part (a) be used to find out what the rival will do? Give a reason.\n(f) Write a short recommendation. Two facts are not in the table. ${k.facts.join(' ')}`,
      tables: [{ caption: `Market share of ${k.firm}, and cost of its campaign`, head: [`Campaign of ${F}`, ...COLUMNS.map((c) => `Rival: ${c}`), 'Cost a year'], rows: share.map((r, n) => [at(k.plans, n), ...r.map((s) => `${s}%`), inr(at(cost, n))]) }],
    },
    conventions: ['Profit is the contribution less the cost of the firm’s own campaign. Other fixed cost is the same in all cases and is left out.', 'The size of the market does not change with the campaigns.'],
    checkpoints: [
      rupeeCheck('unit', 'Contribution from one per cent of the market', unit, 'One per cent of the units, times price less variable cost.'),
      rupeeCheck('low', `Lowest profit of your choice`, at(lows, i), 'Find the lowest profit of each campaign, then the highest of these.', undefined, 0),
      rupeeCheck('lowx', `Lowest profit with “${X}”`, at(lows, x), 'Its lowest share, turned into contribution, less its cost.', (own) => at(lowShare, x) * (own.unit ?? 0) - at(cost, x), 0),
      rupeeCheck('gap', 'Difference between the two lowest profits', gap, 'Lowest profit of your choice less that of the other campaign.', (own) => (own.low ?? 0) - (own.lowx ?? 0), 0),
      rupeeCheck('most', `Cost at which “${X}” is just as good`, most, 'Its contribution in the worst case less the lowest profit of your choice.', (own) => at(lowShare, x) * (own.unit ?? 0) - (own.low ?? 0), 0),
    ],
    answer: [
      {
        text: `**(a) Pay-off table of ${F}**\nOne per cent of the market is ${num(market / 100)} units. It contributes ${num(market / 100)} × (${inr(price)} − ${inr(price - margin)}) = **${inr(unit)}**.\nExample: ${P} against a large campaign brings ${at(at(share, i), 2)} × ${inr(unit)} − ${inr(at(cost, i))} = ${inr(at(large, i))}.`,
        tables: [{ caption: `Yearly profit of ${k.firm} in ₹`, head: [`Campaign of ${F}`, 'Rival: none', 'Rival: small', 'Rival: large', 'Row low'], rows: profit.map((r, n) => [at(k.plans, n), ...r.map(num), `**${num(at(lows, n))}**`]) }],
      },
      { text: `**(b) Careful choice**\nThe rule is maximin: take the lowest profit of each row, then the highest of these. The highest row low is **${inr(at(lows, i))}**, so ${F} chooses **${P}**.` },
      { text: `**(c) The largest share**\n“${X}” holds at least ${at(lowShare, x)}% of the market, but it costs ${inr(at(cost, x))}. Its lowest profit is ${inr(at(at(contribution, x), 2))} − ${inr(at(cost, x))} = **${inr(at(lows, x))}**.\nThis is ${inr(at(lows, i))} − ${inr(at(lows, x))} = **${inr(gap)}** below the lowest profit of ${P}. The share is not the aim. The profit is.` },
      { text: `**(d) Cost at which the two are equal**\nContribution of “${X}” in the worst case ${inr(at(at(contribution, x), 2))} − lowest profit of ${P} ${inr(at(lows, i))} = **${inr(most)}** a year. Now it costs ${inr(at(cost, x))}, so the price of the campaign would have to fall by ${inr(gap)}.` },
      { text: `**(e) The rival**\nNo. The table shows the profit of ${F} only. A buyer that ${F} wins is lost to the rival, but the profits do not balance: the rival has a margin of its own and pays for its own campaign. So this is not a zero-sum game in profits, and minimax over the columns says nothing about the rival. For that, the profit table of ${k.rival} would be needed. The table of shares is different: the two shares always add up to 100%.` },
      { text: `**(f) Recommendation**\n${F} should choose **${P}**. It is sure of at least ${inr(at(lows, i))}, more than with any other campaign. ${mine} This speaks for the choice as well. The other fact speaks for “${Q}”. It would have to be worth more than ${inr(short)} a year to change the choice, as the lowest profit of “${Q}” is lower by this sum.${idle === i ? ` ${P} is also the best campaign if the rival does nothing.` : ` If ${F} had good reason to expect that the rival does nothing, ${at(k.plans, idle)} would bring more (${inr(at(none, idle))}). Without such knowledge the careful choice stands.`} “${X}” is worth a new look only if its cost falls to about ${inr(most)}. The shares are estimates, so they should be checked against past campaigns before the money is spent.` },
    ],
    guide: [
      step(0.5, 'Contribution from one per cent of the market, or units and contribution for each cell'),
      step(1, 'Pay-off table with twelve profits, after the cost of the campaign'),
      step(1, 'Lowest profit of each campaign'),
      step(0.5, `Maximin named, and ${P} chosen`),
      step(1, `Lowest profit with “${X}”, ${inr(gap)} below that of the choice`),
      step(1, `Cost of ${inr(most)} at which both are equal`),
      step(1, 'The table shows one firm only and is not zero-sum, so it does not tell what the rival will do'),
      step(1, 'Recommendation with a figure, the fact beyond the table that speaks for it, and a word on the estimates'),
    ],
    watch: [
      'Take off the cost of the campaign in every cell of its row, also where the rival does nothing.',
      'The lowest share and the lowest profit stand in the same column here, but the best row is not the same.',
      'Use contribution per unit, not the selling price.',
      'A recommendation needs a choice, a figure and a reason that speaks for this choice. “It depends” earns nothing.',
    ],
  };
}

function verifyCampaign(s: DeskSheet): boolean {
  const shares = readTable(s, 0, 1);
  const cost = readTable(s).map((r) => at(r, 3));
  const [market, price, vary] = [grab(s, /market of ([\d,]+)/), grab(s, /sells at ₹ ([\d,]+)/), grab(s, /variable cost is ₹ ([\d,]+)/)];
  // Units one by one: contribution of all units sold in a cell, then the campaign.
  const profit = shares.map((r, i) => r.map((x) => ((market * x) / 100) * price - ((market * x) / 100) * vary - at(cost, i)));
  const lows = profit.map((r) => r.reduce((a, b) => (b < a ? b : a)));
  const top = lows.reduce((a, b) => (b > a ? b : a));
  const x = lows.length - 1;
  const free = at(lows, x) + at(cost, x);
  return agrees(s, { unit: (market * (price - vary)) / 100, low: top, lowx: at(lows, x), gap: top - at(lows, x), most: free - top });
}

export const campaignUnit = unitsFor('N07')(2, 'A campaign under the eyes of a rival', 'Profits from market shares, the careful campaign, what the largest share costs, and a recommendation', { build: drawUntil(buildCampaign), verify: verifyCampaign });
