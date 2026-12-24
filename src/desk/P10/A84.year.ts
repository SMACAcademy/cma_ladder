/** A84.d1: finished goods in a year of low output, with abnormal waste and a write-down of damaged units, and what goes to profit and loss. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, journal, money, pickCompany, statement } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const F = { mat: 'Materials used', lab: 'Direct labour', vo: 'Variable production overheads', fo: 'Fixed production overheads', adm: 'Office and administration expenses', sell: 'Selling expenses' } as const;

function build(rng: Rng): DeskSheet | null {
  const [nm, a] = rng.pick([[5, 4], [4, 3], [10, 7], [5, 3], [8, 5]] as const);
  const u = 1000 * rng.int(1, 3);
  const [normal, made] = [u * nm, u * a];
  const [m, l, v] = [rng.int(60, 140), rng.int(30, 70), rng.int(8, 24)];
  const f = rng.int(12, 40);
  const fixed = normal * f;
  const spoilt = made * rng.int(3, 8);
  const left = 100 * Math.round((made * (0.1 + 0.12 * rng.next())) / 100);
  const bad = 10 * rng.int(4, Math.max(5, Math.floor(left / 30)));
  const unit = m + l + v + f;
  const sell = rng.int(4, 12);
  const price = unit + rng.int(25, 60);
  const fix = rng.int(6, 18);
  const low = unit - rng.int(20, 45) + fix + sell;
  const net = low - fix - sell;
  const [good, damaged] = [(left - bad) * unit, bad * net];
  const [idle, down] = [fixed - made * f, bad * (unit - net)];
  if (!clean(good, damaged, idle, down) || net <= 0 || low >= price || new Set([idle, spoilt, down]).size < 3) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `${who} can make ${num(normal)} units a year in normal conditions. In 2026-27, for want of power, it made ${num(made)} units. Of the materials used, ${inr(spoilt)} were ruined by a flood in the store and did not go into any unit. There was no opening stock and no work in progress. On 31 March 2027, ${num(left)} units were unsold. They sell for ${inr(price)} each, but ${num(bad)} of them are damaged. After repairs of ${inr(fix)} each, the damaged units will sell for ${inr(low)} each. The cost of selling any unit is ${inr(sell)}.\n\nFind the value of the closing stock, and the sums that are charged to profit and loss apart from the cost of goods sold: abnormal waste, idle capacity and the write-down. Give the entry that brings the closing stock into the books.`,
      tables: [given([[F.mat, m * made + spoilt], [F.lab, l * made], [F.vo, v * made], [F.fo, fixed], [F.adm, made * rng.int(6, 15)], [F.sell, (made - left) * sell]], ['Costs of 2026-27', '₹'])],
    },
    conventions: ['The company values stock at the lower of cost and net realisable value, item by item.', 'Ind AS 2 and AS 2 lead to the same figures here.'],
    checkpoints: [
      money('unit', 'Cost of a unit', unit, 'Take the ruined materials out, and spread fixed overheads over normal output.'),
      money('idle', 'Overheads of idle capacity', idle, 'Fixed production overheads that the units made do not take up.'),
      money('good', 'Good units in stock', good, 'Their net realisable value is above cost.', (o) => (left - bad) * (o.unit ?? 0)),
      money('damaged', 'Damaged units in stock', damaged, 'Take repairs and selling cost off the price.'),
      money('stock', 'Closing stock', good + damaged, 'Good and damaged units together.', (o) => (o.good ?? 0) + (o.damaged ?? 0)),
      money('down', 'Write-down of the damaged units', down, 'Their cost less their net realisable value.', (o) => bad * (o.unit ?? 0) - (o.damaged ?? 0)),
    ],
    answer: [
      {
        text: '**1. Cost of a unit**',
        tables: [
          statement('Cost of a unit', [
            [`Materials (${num(m * made + spoilt)} − ${num(spoilt)}) ÷ ${num(made)}`, m],
            [`Direct labour ${num(l * made)} ÷ ${num(made)}`, l],
            [`Variable production overheads ${num(v * made)} ÷ ${num(made)}`, v],
            [`Fixed production overheads ${num(fixed)} ÷ ${num(normal)}, the normal output`, f],
            ['**Cost of a unit**', unit],
          ]),
        ],
      },
      {
        text: '**2. Closing stock**',
        tables: [
          statement('Closing stock on 31 March 2027', [
            [`${num(left - bad)} good units: net realisable value ${num(price)} − ${num(sell)} = ${num(price - sell)}, so at cost of ${num(unit)}`, good],
            [`${num(bad)} damaged units: ${num(low)} − ${num(fix)} − ${num(sell)} = ${num(net)}, below cost`, damaged],
            ['**Closing stock**', good + damaged],
          ]),
        ],
      },
      {
        text: '**3. Charged to profit and loss apart from the cost of goods sold**',
        tables: [
          statement('Charges of the year', [
            ['Materials ruined by the flood', spoilt],
            [`Idle capacity: ${num(fixed)} − ${num(made)} × ${num(f)}`, idle],
            [`Write-down: ${num(bad)} × (${num(unit)} − ${num(net)})`, down],
            ['**Total**', spoilt + idle + down],
          ]),
        ],
      },
      {
        text: `**4. Entry**\nOffice and selling expenses of the year are charged as they are, and no part of them goes into the stock.`,
        tables: [journal(`Journal of ${who}`, [{ on: '31 March 2027', dr: [['Closing Stock', good + damaged]], cr: [['Trading', good + damaged]], being: 'closing stock brought in at the lower of cost and net realisable value' }])],
      },
    ],
    guide: [
      step(1, 'Ruined materials taken out of the cost of the units'),
      step(1, `Fixed production overheads of ${inr(f)} a unit, on normal output`),
      step(0.5, `Cost of a unit of ${inr(unit)}, with administration and selling left out`),
      step(1, `Good units at cost: ${inr(good)}`),
      step(1, `Damaged units at net realisable value: ${inr(damaged)}`),
      step(1, `Idle capacity of ${inr(idle)} charged as an expense`),
      step(1, `Write-down of ${inr(down)}, and ruined materials of ${inr(spoilt)}`),
      step(0.5, 'Entry for the closing stock, with a narration'),
    ],
    watch: [
      'Do not divide the fixed overheads by the units made. The stock would then carry a part of the idle time forward.',
      'Test good and damaged units apart. The gain expected on the good ones does not cover the loss on the others.',
      'Repairs still to be done lower net realisable value. They are not added to cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [normal, made, left, bad] = [grab(s, /can make ([\d,]+)/), grab(s, /it made ([\d,]+) units/), grab(s, /2027, ([\d,]+) units/), grab(s, /but ([\d,]+) of them/)];
  const [spoilt, fix, low, sell] = [grab(s, /used, ₹ ([\d,]+)/), grab(s, /repairs of ₹ ([\d,]+)/), grab(s, /will sell for ₹ ([\d,]+)/), grab(s, /any unit is ₹ ([\d,]+)/)];
  const direct = (figure(s, F.mat) - spoilt + figure(s, F.lab) + figure(s, F.vo)) / made;
  const unit = direct + figure(s, F.fo) / normal;
  const damaged = bad * (low - fix - sell);
  const good = left * unit - bad * unit;
  return agrees(s, { unit, idle: (figure(s, F.fo) / normal) * (normal - made), good, damaged, stock: good + damaged, down: bad * unit - damaged });
}

export const yearUnit = unitsFor('A84')(1, 'Finished goods in a year of low output', 'Cost of a unit, closing stock, and what is charged apart', { build, verify });
