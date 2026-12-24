/** K10.d4: a hotel chain's order that is larger than the spare hours. Buy a part, cut usual work, or send a smaller lot. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, moves, rupeeCheck, unitCheck } from './K09.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(['Chitrakala Lamps', 'Jugnu Lamps', 'Roshni Rekha Lamps', 'Aabha Lamps']);
  const [h, t, u] = [rng.int(2, 4), rng.int(2, 4), rng.int(3, 6)];
  const lot = rng.step(200, 500, 50);
  const more = rng.step(150, 500, 50);
  const units = lot + more;
  const spare = lot * h;
  const missing = more * h;
  const limit = rng.step(60, 200, 20);
  const [rateBuy, rateUse] = [rng.int(12, 30), rng.int(32, 60)];
  const [v, c] = [10 * rng.int(25, 60), 10 * rng.int(8, 18)];
  const part = 10 * rng.int(6, 20);
  const byPart = limit * t;
  const cut = (missing - byPart) / u;
  if (byPart >= missing || !Number.isInteger(cut) || cut < 20) return null;
  const cost = limit * t * rateBuy + cut * u * rateUse;
  const [whole, small] = [units * c - cost, lot * c];
  const price = v + c;
  const level = price + (small - whole) / units;
  const usual = cut + rng.step(100, 300, 50);
  if (Math.abs(whole - small) < 2000 || !Number.isInteger(level) || level === price || whole < 3000) return null;
  const better = whole > small;

  return {
    prompt: {
      text: [
        `A chain of hotels asks ${firm} for ${num(units)} brass lamps at ${inr(price)} each, once. The variable cost of a lamp is ${inr(v)}, and it takes ${h} machine hours. The works has only ${num(spare)} spare hours in the month.`,
        '',
        'More hours can be found in two ways:',
        '',
        `- The lamp holder, which goes into all lamps of the firm, can be bought. It takes ${t} machine hours, costs ${inr(part)} in variable cost to make and ${inr(part + t * rateBuy)} to buy. The supplier can send up to ${num(limit)} in the month.`,
        `- Fewer table lamps can be made. The firm sells ${num(usual)} of them a month. Each takes ${u} hours and earns a contribution of ${inr(u * rateUse)}.`,
        '',
        `The hotels would also accept a smaller lot of ${num(lot)} lamps at the same price, but no other number.`,
        '',
        '(a) What does it cost to find the hours for the whole order in the cheapest way? How many table lamps are given up?',
        '(b) What does the whole order add to profit, and what does the smaller lot add? Advise the firm.',
        `(c) What price for each of the ${num(units)} lamps would make the whole order just as good as the smaller lot?`,
        '(d) Name two points about the usual customers or the hotels that could change the advice.',
      ].join('\n'),
    },
    conventions: ['Fixed cost does not change.', 'Holders bought in this month are as good as those made in the works.'],
    checkpoints: [
      rupeeCheck('cost', 'Cost of finding the hours', cost, 'Find what an hour costs in each way. Use the cheaper way as far as it goes.'),
      unitCheck('cut', 'Table lamps given up', cut, 'Hours that the holders do not free, divided by the hours of a table lamp.'),
      rupeeCheck('whole', 'Whole order: added to profit', whole, 'Contribution of all the lamps, less the cost of finding the hours.', (o) => units * c - (o.cost ?? 0)),
      rupeeCheck('small', 'Smaller lot: added to profit', small, 'These lamps fit into the spare hours.'),
      rupeeCheck('level', 'Price that makes the two equal', level, 'Spread the difference over the lamps of the whole order.', (o) => price + ((o.small ?? 0) - (o.whole ?? 0)) / units),
    ],
    answer: [
      {
        text: [
          '**(a) Finding the hours**',
          `Needed: ${num(units)} × ${h} = ${num(units * h)} hours. Missing: ${num(units * h)} − ${num(spare)} = ${num(missing)}.`,
          `Cost of an hour through the holder: ${inr(t * rateBuy)} ÷ ${t} = ${inr(rateBuy)}. Through table lamps: ${inr(u * rateUse)} ÷ ${u} = ${inr(rateUse)}. So holders are bought first.`,
          `Holders: ${num(limit)} × ${t} = ${num(byPart)} hours, for ${num(limit)} × ${inr(t * rateBuy)} = ${inr(limit * t * rateBuy)}.`,
          `Table lamps: ${num(missing)} − ${num(byPart)} = ${num(missing - byPart)} hours, or **${num(cut)} lamps**, for ${num(cut)} × ${inr(u * rateUse)} = ${inr(cut * u * rateUse)}.`,
          `In all **${inr(cost)}**.`,
        ].join('\n'),
      },
      { text: `**(b) Whole order or smaller lot**\nA lamp earns ${inr(price)} − ${inr(v)} = ${inr(c)}.\nWhole order: ${num(units)} × ${inr(c)} − ${inr(cost)} = **${inr(whole)}**.\nSmaller lot: ${num(lot)} × ${inr(c)} = **${inr(small)}**, as it fits into the spare hours.\n${better ? 'Take the whole order.' : 'Offer the smaller lot. The further lamps cost more in lost hours than they earn.'} It is better by ${inr(Math.abs(whole - small))}.` },
      { text: `**(c) Price that makes the two equal**\n${inr(Math.abs(whole - small))} ÷ ${num(units)} = ${inr(Math.abs(level - price))} a lamp. Price: ${inr(price)} ${better ? '−' : '+'} ${inr(Math.abs(level - price))} = **${inr(level)}**.` },
      { text: `**(d) Points that could change the advice**\n1. Buyers of the ${num(cut)} table lamps may go to another maker and not come back. Then later months lose too.\n2. If the hotels will order again each year, the firm may accept a smaller gain now. If other customers hear of the price, they may ask for it as well.` },
    ],
    guide: [
      step(1, `${num(missing)} hours missing, and the cost of an hour in both ways`),
      step(1, `Holders first, then ${num(cut)} table lamps`),
      step(1, `Cost of finding the hours: ${inr(cost)}`),
      step(1, `Whole order adds ${inr(whole)}`),
      step(1, `Smaller lot adds ${inr(small)}, and the advice follows`),
      step(1, `Price of ${inr(level)} that makes the two equal`),
      step(1, 'Two points about customers or hotels'),
    ],
    watch: [
      'Compare the two ways by the hour, not by the unit.',
      'A gain on the whole order is not enough. Set it against the gain on the smaller lot.',
      'Only the extra price of a holder is a cost, as its variable cost is no longer paid.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [units, price, v, h, spare] = [g(/for ([\d,]+) brass lamps/), g(/lamps at ₹ ([\d,]+) each/), g(/cost of a lamp is ₹ ([\d,]+)/), g(/it takes (\d+) machine hours\. The works/), g(/only ([\d,]+) spare/)];
  const [t, make, buy, limit] = [g(/It takes (\d+) machine hours, costs/), g(/costs ₹ ([\d,]+) in variable/), g(/to make and ₹ ([\d,]+) to buy/), g(/up to ([\d,]+) in the month/)];
  const [u, earn, lot] = [g(/Each takes (\d+) hours/), g(/contribution of ₹ ([\d,]+)/), g(/smaller lot of ([\d,]+)/)];
  let best = { cost: Infinity, cut: 0 };
  for (let holders = 0; holders <= limit; holders++) {
    const cut = Math.max(0, units * h - spare - holders * t) / u;
    const cost = holders * (buy - make) + cut * earn;
    if (cost < best.cost) best = { cost, cut };
  }
  const [whole, small] = [units * (price - v) - best.cost, lot * (price - v)];
  return lot * h === spare && best.cut <= g(/sells ([\d,]+) of them/) && moves(whole).startsWith('rises')
    && agrees(s, { cost: best.cost, cut: best.cut, whole, small, level: (small + best.cost) / units + v });
}

export const hotelUnit = unitsFor('K10')(4, 'An order larger than the spare hours', 'The cheapest way to find hours, the whole order against a smaller lot, and an equal price', { build, verify });
