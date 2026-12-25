/** C24.d3 and C24.d4: an export order beyond spare capacity, and working on or closing in a slack season. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, rupeeCheck, statement, unitCheck } from './C22.kit';

const unitOf = unitsFor('C24');

// ---------------------------------------------------------------- d3

const LANDS = ['Kenya', 'Nepal', 'Vietnam', 'Oman', 'Chile', 'Poland', 'Ghana', 'Fiji'] as const;

function buildOrder(rng: Rng): DeskSheet | null {
  const capacity = rng.step(10_000, 24_000, 2000);
  const spare = rng.step(1000, 3000, 500);
  const lost = rng.step(200, 1000, 100);
  const order = spare + lost;
  const now = capacity - spare;
  const [material, wages, overhead, selling] = [rng.int(50, 140), rng.int(25, 70), rng.int(8, 30), rng.int(5, 18)];
  const make = material + wages + overhead;
  const [packing, freight, refund] = [rng.int(4, 12), rng.int(8, 24), rng.int(3, 9)];
  const extra = make + packing + freight - refund;
  const each = rng.int(40, 110);
  const price = make + selling + each;
  const offer = extra + rng.int(4, 45);
  const fixed = 1000 * Math.round((now * each * (0.45 + 0.3 * rng.next())) / 1000);
  const [gain, given] = [order * (offer - extra), lost * each];
  const profit = now * each - fixed;
  const low = extra + given / order;
  if (!clean(profit, low * 100) || offer >= price || Math.abs(gain - given) < 4000 || Math.abs(offer - low) < 0.5) return null;
  const firm = pickFirm(rng);
  const accept = gain > given;
  const lowText = Number.isInteger(low) ? inr(low) : `₹ ${toDecimals(low, 2)}`;
  const after = profit + gain - given;
  if (after <= 0) return null;

  return {
    prompt: {
      text: `${firm} can make ${num(capacity)} units a year and sells ${num(now)} in India. A buyer in ${rng.pick(LANDS)} offers ${inr(offer)} a unit for ${num(order)} units, to be supplied in full or not at all.\n\n(a) Find the present profit.\n(b) Show whether the export order should be accepted, and the profit of the year if it is.\n(c) Find the lowest price per unit at which the order would leave the firm no worse off.\n(d) State two points, apart from these figures, to weigh before accepting an export order at a low price.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            ['Selling price in India', `${inr(price)} a unit`],
            ['Direct material', `${inr(material)} a unit`],
            ['Direct wages', `${inr(wages)} a unit`],
            ['Variable production overhead', `${inr(overhead)} a unit`],
            ['Variable selling cost in India', `${inr(selling)} a unit sold in India`],
            ['Fixed cost', `${inr(fixed)} a year`],
            ['Export packing', `${inr(packing)} a unit exported`],
            ['Export freight and insurance', `${inr(freight)} a unit exported`],
            ['Duty refund on export', `${inr(refund)} a unit exported`],
          ],
        },
      ],
    },
    conventions: [
      'Capacity cannot be raised this year. Regular sales are cut if there is not enough capacity for both.',
      'The variable selling cost in India does not arise on exports.',
    ],
    checkpoints: [
      rupeeCheck('profit', 'Present profit', profit, 'Contribution of the units sold in India less the fixed cost.'),
      rupeeCheck('gain', 'Contribution of the export order', gain, 'Take the duty refund off the extra cost of an export unit, and leave out the selling cost in India.'),
      unitCheck('lost', 'Regular units that must be given up', lost, 'Order less spare capacity.'),
      rupeeCheck('given', 'Contribution given up on regular units', given, 'Regular units lost × contribution of a regular unit.', (own) => (own.lost ?? 0) * each),
      rupeeCheck('after', 'Profit of the year with the order', after, 'Present profit, plus the contribution of the order, less the contribution given up.', (own) => (own.profit ?? 0) + (own.gain ?? 0) - (own.given ?? 0)),
    ],
    answer: [
      {
        text: [
          '**(a) Present profit**',
          `1. Contribution of a unit sold in India: ${inr(price)} − ${inr(make)} − ${inr(selling)} = ${inr(each)}, where production cost is ${inr(material)} + ${inr(wages)} + ${inr(overhead)} = ${inr(make)}.`,
          `2. Profit: ${num(now)} × ${inr(each)} − ${inr(fixed)} = ${inr(profit)}.`,
        ].join('\n'),
      },
      {
        text: '**(b) The export order**',
        tables: [
          statement('Contribution of an export unit', ['₹'], [
            ['Export price', offer],
            ['Less: Variable production cost', make],
            ['Less: Export packing, freight and insurance', packing + freight],
            ['Add: Duty refund', refund],
            ['**Contribution**', offer - extra],
          ]),
          statement('Effect on the year’s profit', ['₹'], [
            ['Present profit', profit],
            [`Add: Contribution of the order, ${num(order)} × ${inr(offer - extra)}`, gain],
            [`Less: Contribution given up, ${num(lost)} × ${inr(each)}`, given],
            ['**Profit with the order**', after],
          ]),
        ],
      },
      {
        text: `Spare capacity is ${num(capacity)} − ${num(now)} = ${num(spare)} units, so ${num(order)} − ${num(spare)} = ${num(lost)} regular units must be given up. **${accept ? 'Accept' : 'Refuse'} the order**: profit would ${accept ? 'rise' : 'fall'} by ${inr(Math.abs(gain - given))}.`,
      },
      { text: `**(c) Lowest price**\nExtra cost of an export unit is ${inr(make)} + ${inr(packing)} + ${inr(freight)} − ${inr(refund)} = ${inr(extra)}. The order must also make good the ${inr(given)} given up: ${inr(given)} ÷ ${num(order)} = ₹ ${toDecimals(given / order, 2)} a unit. Lowest price: ${lowText}.` },
      {
        text: [
          '**(d) Other points**',
          '1. Regular buyers who are refused goods this year may not come back, and those who hear of the low price may ask for it.',
          '2. The duty refund, the rate of exchange and the buyer’s ability to pay are not certain. A second order at this price may never follow, or may be expected for ever.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Contribution of ${inr(each)} a unit and present profit of ${inr(profit)}`),
      step(1, `Export unit costed at ${inr(extra)}: extra costs in, duty refund off, selling cost in India left out`),
      step(1, `${num(lost)} regular units found to be given up, with ${inr(given)} of contribution`),
      step(1, `Contribution of the order, ${inr(gain)}, set against it`),
      step(0.5, `Profit with the order, ${inr(after)}`),
      step(0.5, `Decision: ${accept ? 'accept' : 'refuse'}`),
      step(1, `Lowest price of ${lowText}, with the contribution given up spread over the order`),
      step(1, 'Two other points, such as loss of regular buyers, pressure on the home price, or risks of payment and exchange'),
    ],
    watch: [
      'Check capacity first. The order is larger than the idle capacity.',
      'The duty refund **reduces** the cost of an export unit.',
      'Fixed cost is the same with or without the order, so do not charge a share of it.',
    ],
  };
}

function verifyOrder(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const make = f('Direct material') + f('Direct wages') + f('Variable production overhead');
  const each = f('Selling price in India') - make - f('Variable selling cost in India');
  const [capacity, now, order] = [grab(s, /can make ([\d,]+)/), grab(s, /sells ([\d,]+) in India/), grab(s, /unit for ([\d,]+) units/)];
  const gain = order * (grab(s, /offers ₹ ([\d,]+)/) + f('Duty refund on export') - make - f('Export packing') - f('Export freight and insurance'));
  const kept = capacity - order;
  return agrees(s, { profit: now * each - f('Fixed cost'), gain, lost: now - kept, given: (now - kept) * each, after: kept * each + gain - f('Fixed cost') });
}

// ---------------------------------------------------------------- d4

function buildClose(rng: Rng): DeskSheet | null {
  const months = rng.int(3, 6);
  const [variable, each] = [rng.int(60, 180), rng.int(20, 60)];
  const rent = 1000 * rng.int(8, 25);
  const guard = 1000 * rng.int(3, 9);
  const power = 1000 * rng.int(4, 15);
  const point = rng.step(600, 1800, 100);
  // The net saving of closing is the contribution of that many units.
  const close = 1000 * rng.int(3, 12) * months;
  const saved = point * each + close / months;
  const salaries = saved + guard - power;
  if (salaries < 12_000) return null;
  const units = Math.round((point * (0.6 + 0.8 * rng.next())) / 50) * 50;
  const fixed = rent + salaries + power;
  const earned = months * units * each;
  const loss = months * fixed - earned;
  const shut = months * (rent + guard) + close;
  if (loss <= 0 || Math.abs(shut - loss) < 5000) return null;
  const firm = pickFirm(rng);
  const run = loss < shut;
  const price = variable + each;

  return {
    prompt: {
      text: `${firm} faces a slack season of ${months} months. It could sell only ${num(units)} units a month, at a reduced price of ${inr(price)}. The manager asks whether to work on or to close until the season is over.\n\n(a) Find the loss of the season if the firm works on, and if it closes.\n(b) Advise the manager.\n(c) Find the monthly sales, in units, at which the two courses would cost the same.\n(d) State two points, apart from the figures, that the manager should weigh.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            ['Variable cost', `${inr(variable)} a unit`],
            ['Rent and insurance', `${inr(rent)} a month, open or closed`],
            ['Salaries of factory staff', `${inr(salaries)} a month, only when open`],
            ['Fixed power and upkeep', `${inr(power)} a month, only when open`],
            ['Guards', `${inr(guard)} a month, only when closed`],
            ['Cost of closing and opening again', `${inr(close)} in all`],
          ],
        },
      ],
    },
    conventions: ['All units made are sold, and there is no stock at the start.', 'Sales are the same in each month of the season.'],
    checkpoints: [
      rupeeCheck('earned', 'Contribution of the season if the firm works on', earned, 'Units a month × contribution per unit × months.'),
      rupeeCheck('loss', 'Loss of the season if the firm works on', loss, 'Fixed cost of all the months, except the guards, less the contribution.', (own) => months * fixed - (own.earned ?? 0)),
      rupeeCheck('shut', 'Loss of the season if the firm closes', shut, 'Rent, guards and the cost of closing and opening again.'),
      rupeeCheck('better', `Amount by which the loss is smaller if the firm ${run ? 'works on' : 'closes'}`, Math.abs(shut - loss), 'Compare the two losses.', (own) => Math.abs((own.shut ?? 0) - (own.loss ?? 0))),
      unitCheck('point', 'Monthly sales at which both cost the same', point, 'Net cost saved by closing over the season ÷ (contribution per unit × months).'),
    ],
    answer: [
      {
        text: '**(a) Loss of the season**',
        tables: [
          statement(`Working on and closing, for ${months} months`, ['Work on (₹)', 'Close (₹)'], [
            [`Contribution, ${num(units)} × ${inr(each)} × ${months}`, earned, null],
            ['Rent and insurance', months * rent, months * rent],
            ['Salaries of factory staff', months * salaries, null],
            ['Fixed power and upkeep', months * power, null],
            ['Guards', null, months * guard],
            ['Closing and opening again', null, close],
            ['**Total fixed cost**', months * fixed, shut],
            ['**Loss**', loss, shut],
          ]),
        ],
      },
      { text: `Contribution per unit is ${inr(price)} − ${inr(variable)} = ${inr(each)}. Loss when working on: ${inr(months * fixed)} − ${inr(earned)} = ${inr(loss)}.` },
      { text: `**(b) Advice**\n**${run ? 'Work on' : 'Close for the season'}.** The firm loses either way, but it loses ${inr(Math.abs(shut - loss))} less if it ${run ? 'works on' : 'closes'}.` },
      {
        text: [
          '**(c) Sales at which both cost the same**',
          `1. Saved by closing: (${inr(salaries)} + ${inr(power)} − ${inr(guard)}) × ${months} − ${inr(close)} = ${inr(saved * months - close)}.`,
          `2. Contribution needed to match it: ${inr(saved * months - close)} ÷ (${inr(each)} × ${months}) = ${num(point)} units a month.`,
          `Sales of ${num(units)} units are ${units > point ? 'above' : 'below'} this point, which agrees with the advice.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) Points apart from the figures**',
          '1. Trained workers may leave during the closure, and new ones take time to learn.',
          '2. Regular customers may turn to other makers, and machines that stand idle may rust. On the other side, a cut price in the slack season may be hard to raise later.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Contribution of the season, ${inr(earned)}`),
      step(1, `Loss of ${inr(loss)} if the firm works on, with the guards left out`),
      step(1, `Loss of ${inr(shut)} if it closes: rent, guards, and closing and opening costs`),
      step(1, `Advice to ${run ? 'work on' : 'close'}, because the loss is ${inr(Math.abs(shut - loss))} smaller`),
      step(1, `Cost saved by closing found as ${inr(saved * months - close)} for the season`),
      step(1, `Point of equal cost at ${num(point)} units a month`),
      step(1, 'Two other points, such as trained workers, customers, idle machines or the later price'),
    ],
    watch: [
      'Closing is not free. Compare two **losses**, and do not stop at the loss from working on.',
      'The rent is paid either way. It enters both columns or neither.',
      `Keep monthly figures and figures for ${months} months apart.`,
    ],
  };
}

function verifyClose(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const months = grab(s, /season of (\d+) months/);
  const each = grab(s, /price of ₹ ([\d,]+)/) - f('Variable cost');
  const units = grab(s, /only ([\d,]+) units/);
  const open = months * (f('Rent and insurance') + f('Salaries of factory staff') + f('Fixed power and upkeep'));
  const shut = months * (f('Rent and insurance') + f('Guards')) + f('Cost of closing and opening again');
  const earned = months * units * each;
  return agrees(s, { earned, loss: open - earned, shut, better: Math.abs(open - earned - shut), point: (open - shut) / (months * each) });
}

export const orderUnit = unitOf(3, 'An export order beyond spare capacity', 'Present profit, contribution gained and given up, lowest price and other points', { build: buildOrder, verify: verifyOrder });
export const closeUnit = unitOf(4, 'Work on or close in a slack season', 'Loss both ways, advice, the point of equal cost and other points', { build: buildClose, verify: verifyClose });
