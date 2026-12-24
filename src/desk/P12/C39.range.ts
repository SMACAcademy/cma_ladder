/** C39.d1: the least and the most transfer price when the supplier is idle, partly idle and full, and the gain to the company. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pickFirm, pickTwo, rupeeCheck, statement } from './C38.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const wanted = rng.step(2000, 6000, 500);
  const capacity = wanted + rng.step(5000, 12_000, 500);
  const spare = wanted * rng.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]);
  const lost = wanted - spare;
  const variable = rng.step(200, 500, 10);
  const each = rng.step(60, 200, 10);
  const selling = rng.step(10, 40, 5);
  const market = variable + each + selling;
  const freight = rng.step(10, 30, 5);
  const most = variable + each + rng.pick([-1, 1]) * rng.step(10, Math.min(50, each - 20), 5);
  const byProduct = rng.next() < 0.35;
  const [offer, room] = byProduct ? [most - freight + rng.step(20, 60, 5), most] : [most - freight, most + rng.step(30, 120, 10)];
  const own = rng.step(150, 400, 10);
  const part = variable + (lost * each) / wanted;
  const full = variable + each;
  if (!clean(part) || most <= part || spare % 100 !== 0 || offer === market || most - variable < 20) return null;
  const outside = [capacity - wanted - rng.step(500, 1000, 500), capacity - spare, capacity] as const;
  const [gainIdle, gainPart, gainFull] = [wanted * (most - variable), wanted * (most - part), wanted * (most - full)];
  const onlySpare = spare * (most - variable);
  const mid = (variable + most) / 2;
  if (!clean(mid)) return null;

  return {
    prompt: {
      text: `The ${d.maker} of ${firm} can make ${num(capacity)} ${d.parts} a year. The ${d.user} needs ${num(wanted)} of them a year, one for each ${d.product}. It can buy them outside at ${inr(offer)} plus freight of ${inr(freight)} each. A ${d.product} sells at ${inr(room + own)}, and the ${d.user} spends ${inr(own)} of its own variable cost on it, without the ${d.part}.\n\n(a) What is the least transfer price that the ${d.maker} can accept if outside buyers want (i) ${num(outside[0])} units, (ii) ${num(outside[1])} units, (iii) as many units as it can make?\n(b) What is the most that the ${d.user} can pay?\n(c) In each case, should the ${d.user} be supplied from inside? Show the yearly gain or loss to the company. In case (i), how is the gain shared if the transfer price is ${inr(mid)}?`,
      tables: [
        {
          head: ['Particulars', d.maker],
          rows: [
            ['Outside selling price per unit', inr(market)],
            ['Variable cost of making a unit', inr(variable)],
            ['Selling cost on each unit sold outside', inr(selling)],
          ],
        },
      ],
    },
    conventions: [`The ${d.user} takes all ${num(wanted)} units from one source, at one price.`, 'Transfers need no selling cost and no freight. Fixed cost does not change.', 'The gain is measured against the best the company can do without a transfer.'],
    checkpoints: [
      rupeeCheck('part', 'Least price in case (ii)', part, 'Find the outside sales lost, and spread their contribution over all the units transferred.'),
      rupeeCheck('full', 'Least price in case (iii)', full, 'Each transfer gives up an outside sale. What does such a sale leave?'),
      rupeeCheck('most', `Most the ${d.user} can pay`, most, 'Two limits apply. Take the lower.'),
      rupeeCheck('gainIdle', 'Yearly gain to the company in case (i)', gainIdle, 'Units × (most price − least price).', (o) => wanted * ((o.most ?? 0) - variable)),
      rupeeCheck('gainPart', 'Yearly gain to the company in case (ii)', gainPart, 'Units × (most price − least price).', (o) => wanted * ((o.most ?? 0) - (o.part ?? 0))),
    ],
    answer: [
      {
        text: `**(a) The least price**\nAn outside sale leaves ${inr(market)} − ${inr(selling)} − ${inr(variable)} = ${inr(each)}.`,
        tables: [
          statement('Least transfer price', ['Case (i)', 'Case (ii)', 'Case (iii)'], [
            ['Units free after outside sales', capacity - outside[0], spare, 0],
            ['Outside sales lost to the transfer', 0, lost, wanted],
            ['Contribution lost (₹)', 0, lost * each, wanted * each],
            ['Contribution lost per unit transferred (₹)', 0, part - variable, each],
            ['Variable cost per unit (₹)', variable, variable, variable],
            ['**Least price per unit (₹)**', variable, part, full],
          ]),
        ],
      },
      {
        text: `**(b) The most price**\nCost of buying outside: ${inr(offer)} + ${inr(freight)} = ${inr(offer + freight)}.\nWhat a ${d.product} can bear: ${inr(room + own)} − ${inr(own)} = ${inr(room)}.\nThe lower of the two is **${inr(most)}**.${byProduct ? ` At the outside price the ${d.user} would lose money on each ${d.product}, so without a transfer it would stop making them.` : ''}`,
      },
      {
        text: `**(c) Gain to the company**${byProduct ? `\nWithout a transfer the ${d.user} would make no ${d.products}. A ${d.product} leaves ${inr(room)} for the ${d.part}, so that is what a unit is worth to the company.` : ''}`,
        tables: [
          statement('Yearly gain or (loss) from supply inside (₹)', ['Case (i)', 'Case (ii)', 'Case (iii)'], [
            ['Most price per unit', most, most, most],
            ['Less: Least price per unit', variable, part, full],
            ['Gain or (loss) per unit', most - variable, most - part, most - full],
            [`**For ${num(wanted)} units**`, gainIdle, gainPart, gainFull],
          ]),
        ],
      },
      {
        text: `In cases (i) and (ii) the units should come from inside, at any price in the range. In case (iii) ${gainFull > 0 ? `they should as well, but the range is narrow: ${inr(full)} to ${inr(most)}.` : `there is no range. The ${d.maker} should sell outside, and the ${d.user} should ${byProduct ? `not make ${d.products}` : 'buy outside'}.`}${gainFull < 0 ? `\nIn case (ii), if the order could be split, it would be better still to transfer only the ${num(spare)} units that are free. The gain would be ${num(spare)} × ${inr(most - variable)} = ${inr(onlySpare)}.` : ''}\nAt ${inr(mid)} in case (i), the ${d.maker} gains ${num(wanted)} × ${inr(mid - variable)} = ${inr(gainIdle / 2)}, and the ${d.user} gains the same. The price shares the gain and does not change it.`,
      },
    ],
    guide: [
      step(1, `Case (i): ${inr(variable)}, with the reason that nothing is given up`),
      step(1, `Case (ii): ${num(lost)} outside sales lost, and a least price of ${inr(part)}`),
      step(1, `Case (iii): ${inr(full)}, after taking off the selling cost saved`),
      step(1, `Both limits for the ${d.user} worked out, and the lower one, ${inr(most)}, taken`),
      step(1, `Gain of ${inr(gainIdle)} in case (i) and ${inr(gainPart)} in case (ii)`),
      step(1, `Case (iii): ${gainFull > 0 ? `gain of ${inr(gainFull)}, so supply inside` : `loss of ${inr(-gainFull)}, so no transfer`}`),
      step(1, `At ${inr(mid)}, ${inr(gainIdle / 2)} to each division, and the remark that the total does not depend on the price`),
    ],
    watch: [
      `In case (ii), do not charge all ${num(wanted)} units with a lost sale.`,
      'Freight on an outside purchase raises what the buyer can pay. It does not lower it.',
      'The least price of a full plant is not the full outside price when transfers save a selling cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, v, sell] = [figure(s, 'Outside selling price per unit', 1), figure(s, 'Variable cost of making a unit', 1), figure(s, 'Selling cost on each unit sold outside', 1)];
  const [cap, q, two] = [grab(s, /can make ([\d,]+)/), grab(s, /needs ([\d,]+)/), grab(s, /\(ii\) ([\d,]+) units/)];
  const net = p - sell;
  const most = Math.min(grab(s, /outside at ₹ ([\d,]+)/) + grab(s, /freight of ₹ ([\d,]+)/), grab(s, /sells at ₹ ([\d,]+)/) - grab(s, /spends ₹ ([\d,]+)/));
  // Least price: what the units cost, plus the outside sales that no longer fit, over the units transferred.
  const least = (demand: number) => (q * v + (Math.min(demand, cap) - Math.min(demand, cap - q)) * (net - v)) / q;
  return least(grab(s, /\(i\) ([\d,]+) units/)) === v && agrees(s, { part: least(two), full: least(cap), most, gainIdle: q * (most - v), gainPart: q * (most - least(two)) });
}

export const rangeUnit = unitsFor('C39')(1, 'The range of a transfer price in three states of capacity', 'Least price when idle, partly idle and full, the most price, and the gain to the company', { build, verify });
