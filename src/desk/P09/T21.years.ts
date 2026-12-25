/** T21.d1: labour better, material worse: two indices, what each change is worth at base prices, and the index of both together. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Rng } from '@/generators/rng';
import { totalIndex } from '@/engine/operations/productivity';
import { cap, short, wholeNumber } from '@/generators/T/T28.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { plainCheck, rowsOf, rupeeCheck } from './T16.kit';

const FIRMS = [
  { firm: 'Annapurna Bakery', many: 'cakes', stuff: 'flour', unit: 'Kilograms', cause: 'dough is thrown away at the end of each shift' },
  { firm: 'Paridhan Shirts', many: 'shirts', stuff: 'cloth', unit: 'Metres', cause: 'the faster cutting leaves larger remnants' },
  { firm: 'Mandakini Toys', many: 'toys', stuff: 'plastic', unit: 'Kilograms', cause: 'more pieces are spoilt when the machine is changed over' },
  { firm: 'Lohit Metals', many: 'brackets', stuff: 'steel strip', unit: 'Metres', cause: 'the new presses leave wider strips of scrap' },
  { firm: 'Kalash Pottery', many: 'bowls', stuff: 'clay', unit: 'Kilograms', cause: 'more bowls crack in the kiln' },
] as const;

interface Case {
  o: [number, number];
  h: [number, number];
  k: [number, number];
  labour: number;
  material: number;
}
/** Two years in which both indices are whole numbers: labour above 100, material below. */
function twoYears(rng: Rng): Case | null {
  for (let i = 0; i < 300; i++) {
    const labour = rng.pick([104, 105, 108, 110, 112, 115, 120, 125]);
    const material = rng.pick([80, 84, 88, 90, 92, 95, 96]);
    const pace = rng.pick([2, 4, 5, 8, 10]);
    const each = rng.pick([1, 2, 2.5, 4]);
    const h = [rng.step(2000, 6000, 100), rng.step(2000, 6000, 100)] as [number, number];
    const o = [pace * h[0], (pace * h[1] * labour) / 100] as [number, number];
    const k = [o[0] / each, (o[1] * 100) / (each * material)] as [number, number];
    if (h[1] === h[0] || Math.abs(h[1] / h[0] - 1) > 0.25 || o[1] <= o[0] || ![...o, ...k].every(wholeNumber)) continue;
    return { o, h, k, labour, material };
  }
  return null;
}

function build(rng: Rng): DeskSheet | null {
  const x = rng.pick(FIRMS);
  const c = twoYears(rng);
  if (c === null) return null;
  const { o, h, k, labour, material } = c;
  const wage = 10 * rng.int(8, 20);
  const kilo = rng.pick([15, 20, 25, 30, 40, 50, 60]);
  const price = 5 * Math.ceil((((h[0] * wage + k[0] * kilo) / o[0]) * (rng.int(125, 170) / 100)) / 5);
  const hoursOld = (o[1] * h[0]) / o[0];
  const kilosOld = (o[1] * k[0]) / o[0];
  const saved = (hoursOld - h[1]) * wage;
  const extra = (k[1] - kilosOld) * kilo;
  if (![saved, extra, hoursOld, kilosOld].every(wholeNumber)) return null;
  const net = saved - extra;
  if (Math.abs(net) < 0.08 * Math.max(saved, extra)) return null;
  const both = totalIndex({ outputs: [o[1]], inputs: [h[1], k[1]] }, { outputs: [o[0]], inputs: [h[0], k[0]] }, { outputs: [price], inputs: [wage, kilo] });
  // An index that ends in exactly 5 at the second place could be rounded either way.
  if (Math.abs(((both * 10) % 1) - 0.5) < 1e-6) return null;
  const inputs = [h[0] * wage + k[0] * kilo, h[1] * wage + k[1] * kilo] as const;
  const better = net > 0;
  return {
    prompt: {
      text: `The table shows two years of ${x.firm}, with the prices of the base year.\n\n(a) Find the index of labour productivity and of material productivity for this year (base year = 100).\n(b) How much labour cost did the higher labour productivity save this year, and how much more did the ${x.stuff} cost because of the lower material productivity? Compare with what this year’s output would have needed at the productivity of the base year, at base prices.\n(c) Is the firm better or worse off through both changes, and by how much?\n(d) Find the index of the productivity of both inputs together, to one decimal place. The output is valued at the selling price of the base year.\n(e) The manager reports only the index of labour productivity. What do you say?`,
      tables: [table(['Item', 'Price in the base year', 'Base year', 'This year'], [
        [`${cap(x.many)} made`, inr(price), num(o[0]), num(o[1])],
        ['Labour hours', inr(wage), num(h[0]), num(h[1])],
        [`${x.unit} of ${x.stuff}`, inr(kilo), num(k[0]), num(k[1])],
      ])],
    },
    conventions: ['Use the prices of the base year for both years, so that only changes in quantities count.', 'Only labour and material are looked at.'],
    checkpoints: [
      plainCheck('labour', 'Index of labour productivity', labour, `${cap(x.many)} for each hour, this year ÷ base year.`),
      plainCheck('material', 'Index of material productivity', material, `${cap(x.many)} from the same amount of ${x.stuff}, this year ÷ base year.`),
      rupeeCheck('saved', 'Labour cost saved', Math.round(saved), 'How many hours would this year’s output have taken in the base year?', (v) => Math.round(h[1] * ((v.labour ?? 0) / 100 - 1) * wage), 0),
      rupeeCheck('extra', `Additional cost of ${x.stuff}`, Math.round(extra), `How much ${x.stuff} would this year’s output have needed in the base year?`, (v) => Math.round(k[1] * (1 - (v.material ?? 0) / 100) * kilo), 0),
      rupeeCheck('net', 'Net effect of both changes (amount)', Math.round(Math.abs(net)), 'Set one against the other.', (v) => Math.abs((v.saved ?? 0) - (v.extra ?? 0)), 1),
    ],
    answer: [
      { text: `**(a) Two indices**\nLabour: ${num(o[0])} ÷ ${num(h[0])} = ${short(o[0] / h[0], 4)} an hour in the base year, ${num(o[1])} ÷ ${num(h[1])} = ${short(o[1] / h[1], 4)} this year. Index: **${labour}**.\n${cap(x.stuff)}: ${num(o[0])} ÷ ${num(k[0])} = ${short(o[0] / k[0], 4)} in the base year, ${num(o[1])} ÷ ${num(k[1])} = ${short(o[1] / k[1], 4)} this year. Index: **${material}**.` },
      { text: `**(b) What the changes are worth**\nLabour: at the old productivity, ${num(o[1])} ${x.many} would have taken ${num(hoursOld)} hours. Saved: (${num(hoursOld)} − ${num(h[1])}) × ${inr(wage)} = **${inr(saved)}**.\n${cap(x.stuff)}: at the old productivity, ${num(kilosOld)} ${x.unit.toLowerCase()} would have been enough. Additional cost: (${num(k[1])} − ${num(kilosOld)}) × ${inr(kilo)} = **${inr(extra)}**.` },
      { text: `**(c) Both together**\nThe firm is **${better ? 'better' : 'worse'} off by ${inr(Math.abs(net))}**: ${better ? `${inr(saved)} − ${inr(extra)}` : `${inr(extra)} − ${inr(saved)}`}.` },
      { text: `**(d) Index of both inputs**\nBase year: ${inr(o[0] * price)} ÷ (${inr(h[0] * wage)} + ${inr(k[0] * kilo)}) = ${toDecimals((o[0] * price) / inputs[0], 4)}.\nThis year: ${inr(o[1] * price)} ÷ (${inr(h[1] * wage)} + ${inr(k[1] * kilo)}) = ${toDecimals((o[1] * price) / inputs[1], 4)}.\nIndex: **${toDecimals(both, 1)}**, which is ${both > 100 ? 'above' : 'below'} 100, in line with (c).` },
      { text: `**(e) The report**\nThe index of ${labour} is right, but it shows one side only. The ${x.stuff} is used less well, perhaps because ${x.cause}. The report should show both indices, or the one for all inputs. The firm should look for a way to keep the gain in labour and to end the waste.` },
    ],
    guide: [
      step(1, `Labour index of ${labour}`),
      step(1, `Material index of ${material}`),
      step(1, `Labour cost saved of ${inr(saved)}`),
      step(1, `Additional material cost of ${inr(extra)}`),
      step(1, `${better ? 'Better' : 'Worse'} off by ${inr(Math.abs(net))}`),
      step(1, `Index of both inputs of ${toDecimals(both, 1)}`),
      step(1, 'One ratio alone misleads: show all inputs'),
    ],
    watch: [
      'Use the same prices for both years. Otherwise dearer goods look like higher productivity.',
      'The saving is counted on this year’s output, not on that of the base year.',
      'Two indices cannot be averaged. Each input counts with its cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [o, h, k] = rowsOf(s).map((r) => r.x) as [number[], number[], number[]];
  const [p, a, b] = [0, 1, 2].map((i) => [o[i], h[i], k[i]] as [number, number, number]) as [[number, number, number], [number, number, number], [number, number, number]];
  const g = b[0] / a[0];
  // Inputs grown in step with the output, against the inputs really used.
  const [saved, extra] = [(a[1] * g - b[1]) * p[1], (b[2] - a[2] * g) * p[2]];
  const both = ((100 * g) * (a[1] * p[1] + a[2] * p[2])) / (b[1] * p[1] + b[2] * p[2]);
  return (s.answer[2]?.text.includes(saved > extra ? '**better off' : '**worse off') ?? false)
    && (s.answer[3]?.text.includes(`Index: **${toDecimals(both, 1)}**`) ?? false)
    && both > 100 === saved > extra
    && agrees(s, { labour: Math.round((100 * g * a[1]) / b[1]), material: Math.round((100 * g * a[2]) / b[2]), saved: Math.round(saved), extra: Math.round(extra), net: Math.round(Math.abs(saved - extra)) });
}

export const yearsUnit = unitsFor('T21')(1, 'Labour better, material worse', 'Two productivity indices, what each change is worth, and the index of both inputs together', { build, verify });
