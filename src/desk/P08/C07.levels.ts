/** C07.d1: the economic order quantity, then the five stock levels that follow from it. */
import { eoq, stockLevels, type Range } from '@/engine/costing/material';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, pickFirm, clean, figure, inr, num, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('C07');
const WEEKS = 50;
const PARTS = ['fuel filters', 'drive belts', 'steel bushes', 'pump seals', 'gear blanks', 'lamp holders', 'copper coils', 'valve springs'] as const;

interface Buy {
  usage: number;
  lot: number;
  price: number;
  rate: number;
  perOrder: number;
}
/** Every set of figures whose order size and cost per order are whole. */
const BUYS: Buy[] = [];
for (let usage = 60; usage <= 400; usage += 20)
  for (let lot = 200; lot <= 2000; lot += 100)
    for (const price of [40, 50, 60, 75, 80, 120, 150, 200])
      for (const rate of [10, 12, 15, 20]) {
        const perOrder = (lot * lot * price * rate) / 100 / (2 * WEEKS * usage);
        if (perOrder % 10 === 0 && perOrder >= 60 && perOrder <= 900 && lot >= 3 * usage && lot <= 12 * usage) BUYS.push({ usage, lot, price, rate, perOrder });
      }

function build(rng: Rng): DeskSheet | null {
  const b = rng.pick(BUYS);
  const swing = 20 * rng.int(1, Math.floor(b.usage / 40));
  const mid = rng.int(3, 6);
  const gap = rng.int(1, 2);
  const u: Range = { min: b.usage - swing, normal: b.usage, max: b.usage + swing };
  const l: Range = { min: mid - gap, normal: mid, max: mid + gap };
  const demand = WEEKS * u.normal;
  const carry = (b.price * b.rate) / 100;
  const lot = eoq(demand, b.perOrder, carry);
  const v = stockLevels(u, l, lot);
  if (!clean(lot, v.reorder, v.minimum, v.maximum, v.average, u.min)) return null;
  const [firm, part] = [pickFirm(rng), rng.pick(PARTS)];
  const danger = u.normal;
  return {
    prompt: {
      text: `${firm} buys ${part} from one supplier and orders the economic quantity each time. The factory works ${WEEKS} weeks a year.\n\nFrom the figures below, work out:\n(a) the reorder quantity,\n(b) the reorder level,\n(c) the minimum level,\n(d) the maximum level,\n(e) the average stock level, and\n(f) the danger level.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            ['Normal usage', `${num(u.normal)} units a week`],
            ['Minimum usage', `${num(u.min)} units a week`],
            ['Maximum usage', `${num(u.max)} units a week`],
            ['Lead time', `${l.min} to ${l.max} weeks`],
            ['Lead time for an emergency purchase', '1 week'],
            ['Price of a unit', inr(b.price)],
            ['Cost of placing one order', inr(b.perOrder)],
            ['Carrying cost', `${b.rate}% of the value of stock a year`],
          ],
        },
      ],
    },
    conventions: [
      'Yearly demand is normal usage for all the working weeks.',
      'Normal lead time is midway between the shortest and the longest.',
      'The average level is midway between the minimum and the maximum level.',
      'The danger level is set on normal usage.',
    ],
    checkpoints: [
      { id: 'eoq', label: 'Reorder quantity', unit: 'units', value: lot, tolerance: 1, look: `Yearly demand is ${WEEKS} weeks of normal usage. Carrying cost of one unit is ${b.rate}% of its price.` },
      { id: 'reorder', label: 'Reorder level', unit: 'units', value: v.reorder, tolerance: 0, look: 'Maximum usage × the longest lead time.' },
      { id: 'minimum', label: 'Minimum level', unit: 'units', value: v.minimum, tolerance: 0, look: 'Take normal usage for the normal lead time off the reorder level.', fromOwn: (own) => (own.reorder ?? 0) - u.normal * l.normal },
      {
        id: 'maximum', label: 'Maximum level', unit: 'units', value: v.maximum, tolerance: 1,
        look: 'Add the reorder quantity to the reorder level, then take off minimum usage for the shortest lead time.',
        fromOwn: (own) => (own.reorder ?? 0) + (own.eoq ?? 0) - u.min * l.min,
      },
      { id: 'average', label: 'Average stock level', unit: 'units', value: v.average, tolerance: 1, look: 'Add the minimum and the maximum level and halve the sum.', fromOwn: (own) => ((own.minimum ?? 0) + (own.maximum ?? 0)) / 2 },
      { id: 'danger', label: 'Danger level', unit: 'units', value: danger, tolerance: 0, look: 'Normal usage for the time an emergency purchase takes.' },
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Yearly demand: ${num(u.normal)} × ${WEEKS} = ${num(demand)} units.`,
          `2. Carrying cost of one unit for a year: ${b.rate}% of ${inr(b.price)} = ${inr(carry)}.`,
          `3. Normal lead time: (${l.min} + ${l.max}) ÷ 2 = ${l.normal} weeks.`,
        ].join('\n'),
      },
      {
        text: `**(a) Reorder quantity**\nEconomic order quantity = √(2 × yearly demand × cost per order ÷ carrying cost of one unit)\n= √(2 × ${num(demand)} × ${num(b.perOrder)} ÷ ${num(carry)}) = √${num(lot * lot)} = **${num(lot)} units**`,
      },
      {
        text: '**(b) to (f) Stock levels**',
        tables: [
          {
            head: ['Level', 'Formula', 'Working', 'Units'],
            rows: [
              ['(b) Reorder', 'Maximum usage × maximum lead time', `${num(u.max)} × ${l.max}`, num(v.reorder)],
              ['(c) Minimum', 'Reorder level − normal usage × normal lead time', `${num(v.reorder)} − ${num(u.normal)} × ${l.normal}`, num(v.minimum)],
              ['(d) Maximum', 'Reorder level + reorder quantity − minimum usage × minimum lead time', `${num(v.reorder)} + ${num(lot)} − ${num(u.min)} × ${l.min}`, num(v.maximum)],
              ['(e) Average', '(Minimum level + maximum level) ÷ 2', `(${num(v.minimum)} + ${num(v.maximum)}) ÷ 2`, num(v.average)],
              ['(f) Danger', 'Normal usage × emergency lead time', `${num(u.normal)} × 1`, num(danger)],
            ],
          },
        ],
      },
    ],
    guide: [
      step(0.5, `Yearly demand of ${num(demand)} units from weekly usage`),
      step(0.5, `Carrying cost of ${inr(carry)} a unit, from the price and the rate`),
      step(1, `Economic order quantity of ${num(lot)} units, with the formula shown`),
      step(1, `Reorder level of ${num(v.reorder)} units on maximum usage and the longest lead time`),
      step(0.5, `Normal lead time of ${l.normal} weeks`),
      step(1, `Minimum level of ${num(v.minimum)} units`),
      step(1, `Maximum level of ${num(v.maximum)} units, using the economic order quantity found above`),
      step(1, `Average stock level of ${num(v.average)} units`),
      step(0.5, `Danger level of ${num(danger)} units on the emergency lead time`),
    ],
    watch: [
      'Demand and carrying cost must both be for a **year**. Weekly usage goes into the levels, not into the order formula.',
      'Each level has its own pair: maximum with maximum, normal with normal, minimum with minimum.',
      'Write each formula in words before the figures. A slip in arithmetic then costs less.',
    ],
  };
}

/** Works the levels as stock on the day of delivery, straight from the printed table. */
function verify(s: DeskSheet): boolean {
  const [low = NaN, high = NaN] = printed(s, 'Lead time');
  const [normal, least, most] = ['Normal usage', 'Minimum usage', 'Maximum usage'].map((x) => figure(s, x)) as [number, number, number];
  const year = normal * Number(/works (\d+) weeks/.exec(s.prompt.text)?.[1]);
  const carry = (figure(s, 'Price of a unit') * figure(s, 'Carrying cost')) / 100;
  const lot = figure(s, 'Cost of placing one order') * year * 2;
  const reorder = most * high;
  const minimum = reorder - (normal * (low + high)) / 2;
  const size = Math.sqrt(lot / carry);
  const maximum = reorder - least * low + size;
  return agrees(s, { eoq: size, reorder, minimum, maximum, average: minimum + (maximum - minimum) / 2, danger: normal * figure(s, 'Lead time for an emergency purchase') });
}

export const levelsUnit = unitOf(1, 'Reorder quantity and stock levels', 'The economic order quantity and five stock levels, with formulas', { build, verify });
