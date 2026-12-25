/** K12.d2: three managers propose ways to a higher profit. Units needed, units likely, and advice. */
import type { Rng } from '@/generators/rng';
import { goods } from '@/generators/K/K12.shared';
import type { DeskSheet } from '../types';
import { best, grab, pick, rupeeCheck, statement, unitCheck } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, g] = [pickFirm(rng), rng.pick(goods)];
  const price = rng.step(400, 1600, 40);
  const each = (price * rng.pick([30, 35, 40, 45, 50])) / 100;
  const units = 1000 * rng.int(4, 12);
  const now = 50_000 * rng.int(2, 10);
  const fixed = units * each - now;
  const target = now + 50_000 * rng.int(3, 10);
  const cut = rng.pick([5, 10]);
  const pack = rng.step(10, 60, 5);
  const advert = 25_000 * rng.int(4, 16);
  const [m1, m2, m3] = [rng.pick([10, 15, 20, 25, 30, 40]), rng.pick([5, 8, 10, 12, 15, 20]), 100 * rng.int(4, 20)];
  const cap = Math.round((units * rng.pick([1.2, 1.25, 1.3, 1.35])) / 100) * 100;
  const cs = [each - (price * cut) / 100, each - pack, each];
  const extra = [0, 0, advert];
  const wanted = fixed + target;
  const need = cs.map((c, i) => Math.ceil((wanted + pick(extra, i)) / c - 1e-9));
  const ask = [units + (units * m1) / 100, units + (units * m2) / 100, units + m3];
  const sold = ask.map((q) => Math.min(cap, q));
  const profit = sold.map((q, i) => Math.round((q * pick(cs, i) - fixed - pick(extra, i)) * 100) / 100);
  const top = best(profit);
  const [first, second] = [...profit].sort((x, y) => y - x) as [number, number];
  if (!clean(...cs, ...ask, fixed, ...profit) || Math.min(...cs) < 40 || fixed < 200_000 || first - second < 20_000 || Math.min(...profit) < -0.2 * fixed) return null;
  if (first < now + 20_000 || Math.abs(first - target) < 10_000 || need.some((x) => x > 4 * units)) return null;
  const names = ['Price cut', 'Better packing', 'Campaign'];
  const who = ['the sales head', 'the production head', 'the marketing head'];
  const why = (i: number) => {
    const capped = pick(ask, i) > cap ? `Buyers would take ${num(pick(ask, i))}, but the plant makes only ${num(cap)}. ${i === 0 ? 'A smaller cut might fill it just as well. ' : ''}` : '';
    const more = pick(profit, i) - now;
    return `**${names[i]}:** ${num(pick(need, i))} needed, ${num(pick(sold, i))} likely. ${capped}Profit would be ${pick(profit, i) < 0 ? `a loss of ${inr(-pick(profit, i))}` : inr(pick(profit, i))}, ${more === 0 ? 'the same as now' : `${inr(Math.abs(more))} ${more < 0 ? 'less' : 'more'} than now`}.`;
  };
  const reached = first >= target;
  const over = need.filter((x) => x > cap).length;
  const words = ['None of the proposals needs', 'One of the proposals needs', 'Two of the proposals need', 'All three proposals need'];

  return {
    prompt: {
      text: `${firm} sells ${num(units)} ${g.many} a year at ${inr(price)} each and earns a profit of ${inr(now)}. The board wants ${inr(target)} next year. The plant can make up to ${num(cap)}. Three managers have made proposals, and only one can be carried out:\n- The sales head wants to cut the price by ${cut}%. A test in some shops suggests ${m1}% more units.\n- The production head wants better packing at ${inr(pack)} more a unit, with the price as it is. Shopkeepers expect ${m2}% more units.\n- The marketing head wants a campaign for ${inr(advert)} a year, with the price as it is. A campaign of this size two years ago brought ${num(m3)} more units.\n\n(a) How many units must be sold under each proposal to reach the target?\n(b) What profit is likely under each?\n(c) Recommend one proposal, and name the figure that you trust least.`,
      tables: [{ caption: 'Present figures', head: ['Item', 'Amount'], rows: [[`Variable cost of a ${g.one}`, inr(price - each)], ['Fixed cost for the year', inr(fixed)]] }],
    },
    conventions: ['Round units needed up to the next whole unit. Units likely are those that buyers want, or the capacity if that is lower.'],
    checkpoints: [
      rupeeCheck('wanted', 'Contribution wanted, before any campaign', wanted, 'Fixed cost and the profit that the board wants.'),
      unitCheck('n1', 'Units needed after the price cut', pick(need, 0), 'What does a unit contribute at the lower price?', (o) => Math.ceil((o.wanted ?? 0) / pick(cs, 0) - 1e-9)),
      unitCheck('n2', 'Units needed with better packing', pick(need, 1), 'The packing is a cost of every unit.', (o) => Math.ceil((o.wanted ?? 0) / pick(cs, 1) - 1e-9)),
      unitCheck('n3', 'Units needed with the campaign', pick(need, 2), 'The campaign is a further fixed cost.', (o) => Math.ceil(((o.wanted ?? 0) + advert) / each - 1e-9)),
      rupeeCheck('top', 'Highest likely profit among the three', first, 'For each, take likely units, but never more than the plant can make.'),
    ],
    answer: [
      {
        text: `**(a) Units needed**\nContribution wanted: ${inr(fixed)} + ${inr(target)} = **${inr(wanted)}**. A unit now contributes ${inr(price)} − ${inr(price - each)} = ${inr(each)}.\nPrice cut: contribution ${inr(each)} − ${inr((price * cut) / 100)} = ${inr(pick(cs, 0))}. Units: ${inr(wanted)} ÷ ${inr(pick(cs, 0))} = **${num(pick(need, 0))}**.\nPacking: contribution ${inr(each)} − ${inr(pack)} = ${inr(pick(cs, 1))}. Units: ${inr(wanted)} ÷ ${inr(pick(cs, 1))} = **${num(pick(need, 1))}**.\nCampaign: (${inr(wanted)} + ${inr(advert)}) ÷ ${inr(each)} = **${num(pick(need, 2))}**.\n${words[over]} more units than the plant can make, ${num(cap)}.`,
      },
      {
        text: '**(b) Likely profit**',
        tables: [
          statement('Likely results of the year (₹)', names, [
            ['Units likely', ...sold.map(num)],
            ['Contribution per unit', ...cs],
            ['Contribution', ...sold.map((q, i) => q * pick(cs, i))],
            ['Fixed cost', fixed, fixed, fixed],
            ['Campaign', ...extra],
            ['Profit', ...profit],
          ]),
        ],
      },
      {
        text: `${[0, 1, 2].map(why).join('\n')}\n**(c) Recommendation**\nChoose the proposal of ${who[top]}. It has the highest likely profit, ${inr(first)}. ${reached ? 'It also reaches the target.' : `It stays ${inr(target - first)} below the target. The board should know that none of the three reaches it.`}\n${
          [
            `The figure to trust least is the ${m1}% from the test. The shops of the test may not be like all others, and rivals may answer with a cut of their own. A price once lowered is hard to raise again, so test it in one region first.`,
            `The figure to trust least is the ${m2}% that shopkeepers expect. They bear no cost if they are wrong. Try the new packing in some towns first and count what is sold.`,
            `The figure to trust least is the ${num(m3)} units of two years ago. Buyers who have seen one campaign may not answer to a second in the same way. Pay for it in parts, and stop if the first months bring little.`,
          ][top]
        }`,
      },
    ],
    guide: [
      step(1, `Contribution wanted of ${inr(wanted)}`),
      step(1, `Units needed after the price cut and with the packing: ${num(pick(need, 0))} and ${num(pick(need, 1))}`),
      step(1, `Units needed with the campaign: ${num(pick(need, 2))}`),
      step(1, 'Capacity compared with the units needed'),
      step(1, 'Units likely under each proposal, never above the capacity'),
      step(1, `Likely profits, the highest being ${inr(first)}`),
      step(1, 'Recommends one proposal and doubts one figure, with a reason'),
    ],
    watch: [
      'A cut in the price lowers contribution per unit by all of its rupees.',
      'Units needed are not units likely. The question asks for both.',
      'The cost of a campaign does not depend on units. That of packing does.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = (re: RegExp) => grab(s, re);
  const [units, price, target, cap] = [q(/sells ([\d,]+) /), q(/a year at ₹ ([\d,]+)/), q(/board wants ₹ ([\d,]+)/), q(/make up to ([\d,]+)/)];
  const [cut, m1, pack, m2, advert, m3] = [q(/price by (\d+)%/), q(/suggests (\d+)%/), q(/packing at ₹ ([\d,]+)/), q(/expect (\d+)%/), q(/campaign for ₹ ([\d,]+)/), q(/brought ([\d,]+)/)];
  const [v, fixed] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/[₹,\s]/g, ''))) as [number, number];
  const earns = (n: number, p: number, cost: number, more: number) => n * p - n * cost - fixed - more;
  // The least number of units that reaches the target, found by counting up.
  const least = (p: number, cost: number, more: number) => {
    let n = Math.max(0, Math.floor((fixed + target + more) / (p - cost)) - 3);
    while (earns(n, p, cost, more) < target - 1e-6) n += 1;
    return n;
  };
  const low = price - (price * cut) / 100;
  const likely = (x: number) => Math.min(cap, x);
  return agrees(s, {
    wanted: fixed + target,
    n1: least(low, v, 0),
    n2: least(price, v + pack, 0),
    n3: least(price, v, advert),
    top: Math.max(earns(likely((units * (100 + m1)) / 100), low, v, 0), earns(likely((units * (100 + m2)) / 100), price, v + pack, 0), earns(likely(units + m3), price, v, advert)),
  });
}

export const proposalsUnit = unitsFor('K12')(2, 'Three proposals for a higher profit', 'Units needed under a price cut, better packing and a campaign, likely profit of each, and a recommendation', { build, verify });
