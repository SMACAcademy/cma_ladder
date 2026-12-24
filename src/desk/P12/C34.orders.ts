/** C34.d1 and C34.d2: the price of an order after costs rise, and an order that is too big for the spare capacity. */
import type { Rng } from '@/generators/rng';
import { grab, rupeeCheck, statement } from '../P08/C22.kit';
import type { DeskSheet } from '../types';
import { pickMaker, read } from './C32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C34');

// ---------------------------------------------------------------- d1

function buildPrice(rng: Rng): DeskSheet | null {
  const capacity = rng.pick([10_000, 12_000, 15_000, 16_000, 20_000]);
  const share = rng.pick([60, 65, 70, 75]);
  const usual = (capacity * share) / 100;
  const order = capacity - usual;
  const [m, w, o] = [20 * rng.int(4, 10), 20 * rng.int(2, 6), 10 * rng.int(1, 4)];
  const [up1, up2] = rng.shuffle([5, 10, 15, 20]).slice(0, 2) as [number, number];
  const [m2, w2] = [(m * (100 + up1)) / 100, (w * (100 + up2)) / 100];
  const [v1, v2] = [m + w + o, m2 + w2 + o];
  const saved = rng.int(2, 6);
  const each = rng.int(Math.ceil(v2 * 0.3), Math.floor(v2 * 0.5));
  const price = v2 + each;
  const extra = rng.int(12, Math.max(14, Math.floor(each * 0.6)));
  const profit = 1000 * Math.round((usual * each * (0.12 + 0.18 * rng.next())) / 1000);
  const fixed = usual * each - profit;
  const target = profit + order * extra;
  const rise = 1000 * rng.int(10, 60);
  const [floor, answer] = [v2 - saved, v2 - saved + extra];
  if (!clean(usual, order, m2, w2, fixed - rise, target) || answer >= price - 4) return null;
  const firm = pickMaker(rng);

  return {
    prompt: {
      text: `${firm} can make ${num(capacity)} units a year and works at ${share}% of capacity. The figures of this year are below. Next year materials will cost ${up1}% more and wages ${up2}% more, and fixed cost will rise by ${inr(rise)}. The usual price and sales will not change.\n\nA foreign buyer now offers to take the whole of the spare capacity next year. No selling commission, which is ${inr(saved)} a unit within variable overhead, is payable on this order.\n\n(a) Prepare the budget for next year without the order.\n(b) What is the lowest price that the firm could accept for the order?\n(c) What price for the order would bring next year’s profit to ${inr(target)}? Prove your answer.\n(d) List three points to consider before a price between (b) and (c) is agreed.`,
      tables: [{
        head: ['This year', 'Amount'],
        rows: [
          ['Selling price', `${inr(price)} a unit`],
          ['Materials', `${inr(m)} a unit`],
          ['Wages', `${inr(w)} a unit`],
          ['Variable overhead', `${inr(o)} a unit`],
          ['Fixed cost', `${inr(fixed - rise)} a year`],
        ],
      }],
    },
    conventions: ['Variable overhead per unit does not change next year.', 'All units made are sold.'],
    checkpoints: [
      rupeeCheck('v', 'Variable cost of a usual unit next year', v2, 'Raise materials and wages, each by its own percentage.', undefined, 0.05),
      rupeeCheck('profit', 'Profit next year without the order', profit, 'Contribution of the usual sales less the new fixed cost.', (own) => usual * (price - (own.v ?? 0)) - fixed),
      rupeeCheck('floor', 'Lowest price for the order', floor, 'Only what a unit of the order costs. Is commission paid on it?', (own) => (own.v ?? 0) - saved, 0.05),
      rupeeCheck('answer', 'Price of the order for the profit wanted', answer, 'Profit still wanted ÷ units of the order, on top of the lowest price.', (own) => (own.floor ?? 0) + (target - (own.profit ?? 0)) / order, 0.05),
    ],
    answer: [
      {
        text: '**(a) Budget for next year without the order**',
        tables: [
          statement('Variable cost of a unit (₹)', ['This year', 'Next year'], [['Materials', m, m2], ['Wages', w, w2], ['Variable overhead', o, o], ['**Total**', v1, v2]]),
          statement(`Budget for ${num(usual)} units (₹)`, ['Amount'], [['Sales', usual * price], ['Less: Variable cost', usual * v2], ['**Contribution**', usual * each], ['Less: Fixed cost', fixed], ['**Profit**', profit]]),
        ],
      },
      { text: `**(b) Lowest price**\nThe order fits into spare capacity of ${num(order)} units, and fixed cost does not change with it. The lowest price is its variable cost: ${inr(v2)} − commission of ${inr(saved)} = ${inr(floor)}. At that price profit stays at ${inr(profit)}.` },
      {
        text: `**(c) Price for a profit of ${inr(target)}**\nStill wanted: ${inr(target)} − ${inr(profit)} = ${inr(target - profit)}, or ${inr(extra)} on each of ${num(order)} units. Price: ${inr(floor)} + ${inr(extra)} = ${inr(answer)}.`,
        tables: [statement('Proof (₹)', ['Usual sales', 'Order', 'Total'], [
          ['Sales', usual * price, order * answer, usual * price + order * answer],
          ['Less: Variable cost', usual * v2, order * floor, usual * v2 + order * floor],
          ['**Contribution**', usual * each, order * extra, usual * each + order * extra],
          ['Less: Fixed cost', null, null, fixed],
          ['**Profit**', null, null, target],
        ])],
      },
      {
        text: [
          '**(d) Points to consider**',
          `1. Usual buyers pay ${inr(price)}. They may ask for the lower price if they hear of it, or if the goods come back into the country.`,
          '2. The order fills the works. Better orders at the full price could not be met during the year.',
          '3. The buyer may expect the same price in later years, when the order should carry a share of fixed cost. Duties on goods sold below the home price, and changes in the exchange rate, matter as well.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Variable cost of ${inr(v2)} a unit next year, with each percentage on its own cost`),
      step(1, `Contribution of ${inr(usual * each)} and fixed cost of ${inr(fixed)}`),
      step(0.5, `Profit of ${inr(profit)} without the order`),
      step(1, `Lowest price of ${inr(floor)}, with the commission left out`),
      step(0.5, 'Reason: spare capacity, and fixed cost that the order does not change'),
      step(1, `Price of ${inr(answer)}, from ${inr(extra)} a unit still wanted`),
      step(0.5, `Proof that the profit comes to ${inr(target)}`),
      step(0.5, 'First point: the effect on usual buyers'),
      step(0.5, 'Second point: capacity that is no longer free'),
      step(0.5, 'Third point: later years, duties or the exchange rate'),
    ],
    watch: [
      'The table shows **this** year’s costs. Raise them before you do anything else.',
      'The profit wanted is for the whole firm. The usual sales already earn part of it.',
      'Do not charge the order with a share of fixed cost when you look for the lowest price.',
    ],
  };
}

function verifyPrice(s: DeskSheet): boolean {
  const cell = (r: number) => read(s.prompt.tables?.[0]?.rows[r]?.[1]);
  const t = s.prompt.text;
  const pct = [...t.matchAll(/(\d+)% more/g)].map((x) => Number(x[1]) / 100);
  const capacity = grab(s, /can make ([\d,]+)/);
  const usual = (capacity * grab(s, /works at (\d+)%/)) / 100;
  const v = cell(1) + cell(2) + cell(3) + cell(1) * (pct[0] ?? NaN) + cell(2) * (pct[1] ?? NaN);
  const profit = usual * cell(0) - usual * v - cell(4) - grab(s, /will rise by ₹ ([\d,]+)/);
  const floor = v - grab(s, /which is ₹ ([\d,]+) a unit/);
  return agrees(s, { v, profit, floor, answer: floor + (grab(s, /profit to ₹ ([\d,]+)/) - profit) / (capacity - usual) });
}

// ---------------------------------------------------------------- d2

function buildBig(rng: Rng): DeskSheet | null {
  const capacity = rng.pick([20_000, 24_000, 25_000, 30_000]);
  const spare = rng.step(4000, 8000, 1000);
  const usual = capacity - spare;
  const short = rng.step(1000, 4000, 1000);
  const order = spare + short;
  const [variable, each] = [5 * rng.int(20, 50), 5 * rng.int(12, 26)];
  const pack = rng.int(3, 12);
  const gain = rng.int(15, Math.floor(each * 0.6));
  const offer = variable + pack + gain;
  const [premium, guard] = [rng.int(8, 45), 1000 * rng.int(6, 30)];
  const [lost, over, part] = [order * gain - short * each, order * gain - short * premium - guard, spare * gain];
  const fixed = 1000 * Math.round((usual * each * (0.6 + 0.2 * rng.next())) / 1000);
  if (![lost, over].every((x) => x > 0) || [lost - over, over - part, lost - part].some((d) => Math.abs(d) < 3000) || (short * each) % order !== 0) return null;
  // The sales manager is right that the offer is below full cost, by enough to show after rounding.
  if (offer > variable + fixed / usual - 2) return null;
  const firm = pickMaker(rng);
  const least = variable + pack + (short * each) / order;
  const best = Math.max(over, part);
  const names = ['Turn usual buyers away', 'Work overtime', `Supply ${num(spare)} only`];
  // A unit of the order adds less than a usual sale, so turning buyers away can never be the best choice.
  const top = best === over ? 1 : 2;
  const whole = over > lost ? 1 : 0;

  return {
    prompt: {
      text: `${firm} can make ${num(capacity)} units a year. It now sells ${num(usual)} units at ${inr(variable + each)}, with a variable cost of ${inr(variable)} a unit and fixed cost of ${inr(fixed)} a year. A chain of stores offers ${inr(offer)} a unit for ${num(order)} units, to be supplied within the year. The order needs special packing at ${inr(pack)} a unit.\n\nThe firm has these choices:\n1. Supply the whole order and turn some usual buyers away.\n2. Supply the whole order and make up the shortage in overtime. Overtime adds ${inr(premium)} to the cost of a unit, and ${inr(guard)} in all for supervision.\n3. Offer the chain only as many units as the spare capacity can make.\n\n(a) Show how each choice changes the profit of the year, and advise.\n(b) The sales manager would refuse, since the price offered is below the full cost of a unit. Comment.\n(c) If overtime were not possible, what is the lowest price at which the whole order would leave profit unchanged?`,
    },
    conventions: ['Fixed cost does not change with the order, except for supervision in overtime.', 'For full cost, spread fixed cost over the units sold now.'],
    checkpoints: [
      rupeeCheck('gain', 'What one unit of the order adds, made in normal time', gain, 'Price offered less variable cost and packing.', undefined, 0.05),
      rupeeCheck('lost', 'Choice 1: rise in profit', lost, 'The whole order, less the contribution of the usual sales given up.', (o) => order * (o.gain ?? 0) - short * each),
      rupeeCheck('over', 'Choice 2: rise in profit', over, 'The whole order, less all that overtime costs.', (o) => order * (o.gain ?? 0) - short * premium - guard),
      rupeeCheck('part', 'Choice 3: rise in profit', part, 'Only the units that fit into spare capacity.', (o) => spare * (o.gain ?? 0)),
      rupeeCheck('least', 'Lowest price for the whole order without overtime', least, 'Spread the contribution given up over all the units of the order.', undefined, 0.05),
    ],
    answer: [
      {
        text: `**(a) The three choices**\nSpare capacity: ${num(capacity)} − ${num(usual)} = ${num(spare)} units, so ${num(short)} units of the order do not fit. Each unit of the order adds ${inr(offer)} − ${inr(variable)} − ${inr(pack)} = ${inr(gain)} in normal time.`,
        tables: [statement('Change in the profit of the year (₹)', names, [
          ['Units supplied', order, order, spare],
          [`Gain at ${inr(gain)} a unit`, order * gain, order * gain, part],
          [`Less: Usual sales lost, ${num(short)} × ${inr(each)}`, short * each, null, null],
          [`Less: Overtime, ${num(short)} × ${inr(premium)}`, null, short * premium, null],
          ['Less: Supervision', null, guard, null],
          ['**Rise in profit**', lost, over, part],
        ])],
      },
      { text: `**Advice:** ${top === 1 ? `supply the whole order with overtime. Profit rises by ${inr(best)}, and no usual buyer is lost.` : `offer ${num(spare)} units only. Profit rises by ${inr(best)}. If the chain wants all or nothing, ${whole === 1 ? `use overtime, which still adds ${inr(over)}` : `turn some usual buyers away, which still adds ${inr(lost)}`}.`} Before agreeing, ask whether usual buyers would hear of the price${top === 2 && whole === 0 ? ', and whether any buyer turned away would come back' : ' and want the same'}.` },
      { text: `**(b) The sales manager’s view**\nFull cost is ${inr(variable)} + ${inr(fixed)} ÷ ${num(usual)} = about ${inr(Math.round(variable + fixed / usual))}. It holds a share of fixed cost that will be paid whether or not the order is taken. Refusing would leave ${num(spare)} units of capacity idle and give up ${inr(best)}. Full cost is a guide for usual prices over the years, not for one order.` },
      { text: `**(c) Lowest price without overtime**\nVariable cost and packing: ${inr(variable + pack)}. Contribution given up: ${num(short)} × ${inr(each)} = ${inr(short * each)}, or ${inr((short * each) / order)} on each of ${num(order)} units. Lowest price: ${inr(variable + pack)} + ${inr((short * each) / order)} = ${inr(least)}.` },
    ],
    guide: [
      step(0.5, `Spare capacity of ${num(spare)} units, and ${num(short)} that do not fit`),
      step(0.5, `Gain of ${inr(gain)} a unit, with packing counted and fixed cost left out`),
      step(1, `Choice 1: ${inr(lost)}, after contribution given up`),
      step(1, `Choice 2: ${inr(over)}, after overtime and supervision`),
      step(0.5, `Choice 3: ${inr(part)}`),
      step(1, `Advice that follows the figures, with the best rise of ${inr(best)}`),
      step(1, 'Comment: full cost holds fixed cost that the order does not change'),
      step(1, `Lowest price of ${inr(least)}, with ${inr((short * each) / order)} for lost contribution`),
      step(0.5, 'One further point named, such as whether usual buyers would come back or hear of the price'),
    ],
    watch: [
      'Overtime is paid only on the units that do not fit into normal time.',
      'For usual sales given up, take their **contribution**, not their sales value.',
      'Say what you would do if the chain refused a smaller lot.',
    ],
  };
}

function verifyBig(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [capacity, usual, price, variable] = [g(/can make ([\d,]+)/), g(/now sells ([\d,]+)/), g(/units at ₹ ([\d,]+)/), g(/variable cost of ₹ ([\d,]+)/)];
  const [offer, order, pack] = [g(/offers ₹ ([\d,]+)/), g(/a unit for ([\d,]+) units/), g(/packing at ₹ ([\d,]+)/)];
  const [premium, guard] = [g(/Overtime adds ₹ ([\d,]+)/), g(/and ₹ ([\d,]+) in all/)];
  const spare = capacity - usual;
  const revenue = (kept: number, sent: number) => kept * price + sent * offer - (kept + sent) * variable - sent * pack - usual * (price - variable);
  return agrees(s, {
    gain: offer - variable - pack,
    lost: revenue(capacity - order, order),
    over: revenue(usual, order) - (order - spare) * premium - guard,
    part: revenue(usual, spare),
    least: variable + pack + ((order - spare) * (price - variable)) / order,
  });
}

export const priceUnit = unitOf(1, 'The price of an export order after costs rise', 'A budget at new costs, the lowest price, a price for a profit wanted, and points to consider', { build: buildPrice, verify: verifyPrice });
export const bigUnit = unitOf(2, 'An order too big for the spare capacity', 'Lost sales, overtime or a smaller lot, a view to judge, and the lowest price', { build: buildBig, verify: verifyBig });
