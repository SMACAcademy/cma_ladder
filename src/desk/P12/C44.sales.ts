/** C44.d1: a forecast by quarters becomes a budget, with a different key factor in different quarters. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { add, grab, rupeeCheck, statement, unitCheck } from './C40.kit';
import { agrees, inr, num, pickFirm, step, unitsFor } from './kit';

const GOODS = ['quilts', 'table fans', 'water coolers', 'raincoats', 'school shoes', 'garden chairs', 'gift boxes', 'room heaters'] as const;
const SHARES = [[10, 25, 40, 25], [15, 20, 40, 25], [20, 15, 25, 40], [20, 25, 40, 15], [15, 25, 20, 40], [25, 40, 20, 15], [40, 25, 20, 15]] as const;
const NAMES = ['April to June', 'July to September', 'October to December', 'January to March'] as const;

function build(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const last = rng.step(10_000, 40_000, 1000);
  const growth = rng.pick([5, 8, 10, 12, 15, 20]);
  const year = (last * (100 + growth)) / 100;
  const shares = rng.pick(SHARES);
  const demand = shares.map((s) => (year * s) / 100);
  if (!demand.every((d) => Number.isInteger(d))) return null;
  const peak = shares.indexOf(40);
  const scarce = rng.pick([0, 1, 2, 3].filter((i) => i !== peak));
  const kg = rng.int(2, 5);
  const capacity = Math.floor((demand[peak]! * rng.pick([0.8, 0.85, 0.9])) / 100) * 100;
  const short = Math.floor((demand[scarce]! * rng.pick([0.7, 0.75, 0.8, 0.85])) / 100) * 100;
  const missing = demand[scarce]! - short;
  if (missing < 150 || demand.some((d, i) => i !== peak && d > capacity - 100)) return null;
  const material = demand.map((d, i) => (i === scarce ? short * kg : Math.ceil((Math.max(d, capacity) * kg * 1.1) / 1000) * 1000));
  const units = demand.map((d, i) => Math.min(d, capacity, material[i]! / kg));
  const contribution = rng.step(60, 240, 10);
  const total = add(units);
  const fixed = Math.round((total * contribution * rng.pick([0.55, 0.65, 0.75])) / 10_000) * 10_000;
  const premium = rng.int(3, Math.floor((contribution * 0.8) / kg));
  const profit = total * contribution - fixed;
  const gain = missing * (contribution - kg * premium);
  const [q, p] = [NAMES[scarce]!, NAMES[peak]!];

  return {
    prompt: {
      text: `${pickFirm(rng)} sold ${num(last)} ${goods} last year and expects sales to grow by ${growth}% in the budget year. A unit needs ${kg} kg of material and brings a contribution of ${inr(contribution)}. Fixed costs are ${inr(fixed)} a year. The machines can make ${num(capacity)} units a quarter.\n\n(a) Forecast the units that could be sold in each quarter.\n(b) Name the key factor of each quarter, and set out the budget in units.\n(c) What is the budgeted profit for the year?\n(d) For the quarter in which material is short, more of it can be bought at ${inr(premium)} a kg above the usual price. How much would the budgeted profit gain, if all the missing material were bought? What should the budget committee note before it agrees?`,
      tables: [{ head: ['Quarter', 'Usual share of the year’s sales', 'Material that can be bought (kg)'], rows: NAMES.map((x, i) => [x, `${shares[i]}%`, num(material[i]!)]) }],
    },
    conventions: ['Goods are made in the quarter in which they are sold. No finished goods or material are carried from one quarter to the next.', 'The contribution stated is based on the usual price of the material.'],
    checkpoints: [
      unitCheck('year', 'Forecast for the year', year, 'Last year’s sales, raised by the growth.'),
      unitCheck('scarce', `Units budgeted for ${q}`, short, 'Material that can be bought ÷ kg a unit, if that is less than demand and capacity.'),
      unitCheck('total', 'Units budgeted for the year', total, 'In each quarter take the smallest of demand, material and machines. Then add.'),
      rupeeCheck('profit', 'Budgeted profit for the year', profit, 'Units budgeted × contribution − fixed costs.', (own) => (own.total ?? 0) * contribution - fixed),
      rupeeCheck('gain', 'Gain from the extra material', gain, 'Units now lost × (contribution − kg a unit × extra price).', (own) => ((((own.year ?? 0) * shares[scarce]!) / 100) - (own.scarce ?? 0)) * (contribution - kg * premium)),
    ],
    answer: [
      {
        text: `**(a) and (b) Forecast, limits and budget**\nYear: ${num(last)} × ${100 + growth}% = ${num(year)} units. Each quarter gets its usual share. The material allows kg ÷ ${kg}, and the machines ${num(capacity)} units.`,
        tables: [
          statement('Sales budget in units', ['Forecast', 'Material allows', 'Machines allow', 'Budget', 'Key factor'], [
            ...NAMES.map((x, i): [string, ...(string | number | null)[]] => [x, demand[i]!, Math.floor(material[i]! / kg), capacity, units[i]!, i === peak ? 'Machines' : i === scarce ? 'Material' : 'Demand']),
            ['**Year**', year, null, null, total, null],
          ]),
        ],
      },
      { text: `**(c) Budgeted profit**\n${num(total)} × ${inr(contribution)} − ${inr(fixed)} = ${inr(total * contribution)} − ${inr(fixed)} = ${inr(profit)}.` },
      {
        text: [
          `**(d) Extra material for ${q}**`,
          `Units now lost: ${num(demand[scarce]!)} − ${num(short)} = ${num(missing)}, which need ${num(missing * kg)} kg.`,
          `Each would bring ${inr(contribution)} − ${kg} × ${inr(premium)} = ${inr(contribution - kg * premium)}. Gain: ${num(missing)} × ${inr(contribution - kg * premium)} = ${inr(gain)}.`,
          `The committee should note that the gain rests on a forecast. If the demand does not come, the dear material is left over. It should also ask whether the extra price holds only for the ${num(missing * kg)} kg. In ${p} more material would not help, because there the machines are the limit.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Forecast of ${num(year)} units, shared out by quarters`),
      step(1, `Material as key factor in ${q}: ${num(short)} units`),
      step(1, `Machines as key factor in ${p}: ${num(capacity)} units, and demand in the other two quarters`),
      step(1, `Budget of ${num(total)} units for the year`),
      step(1, `Budgeted profit of ${inr(profit)}`),
      step(1, `Gain of ${inr(gain)} from the extra material`),
      step(1, 'A sound note for the committee: risk of the forecast, price of the extra material, or stock left over'),
    ],
    watch: [
      'Compare three figures in every quarter. A plant that is large enough for the year may be too small for the rush.',
      'Do not share out the budget for the year by the usual shares. The limits work quarter by quarter.',
      'In (d) only the extra price comes off, as the usual price is already in the contribution.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const value = (x: string | undefined) => Number((x ?? '').replace(/[,%]/g, ''));
  const [last, growth, kg] = [grab(s, /sold ([\d,]+) /), grab(s, /grow by (\d+)%/), grab(s, /needs (\d+) kg/)];
  const [c, fixed, machines, more] = [grab(s, /contribution of ₹ ([\d,]+)/), grab(s, /Fixed costs are ₹ ([\d,]+)/), grab(s, /make ([\d,]+) units/), grab(s, /at ₹ ([\d,]+) a kg above/)];
  const year = last + (last * growth) / 100;
  const wanted = rows.map((r) => year * (value(r[1]) / 100));
  const byMaterial = rows.map((r) => value(r[2]) / kg);
  const units = wanted.map((d, i) => Math.min(Math.round(d), machines, byMaterial[i]!));
  const at = wanted.findIndex((d, i) => byMaterial[i]! < d && byMaterial[i]! < machines);
  if (at < 0 || !t.includes('(d)')) return false;
  const lost = Math.round(wanted[at]!) - units[at]!;
  return agrees(s, { year: Math.round(year), scarce: units[at]!, total: add(units), profit: add(units) * c - fixed, gain: lost * c - lost * kg * more });
}

export const salesUnit = unitsFor('C44')(1, 'From a sales forecast to a budget', 'Quarters, a key factor that changes in the year, budgeted profit and extra material', { build, verify });
