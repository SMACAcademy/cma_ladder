/** C24.d1 and C24.d2: the best mix when machine hours are short, and make or buy with the use of freed capacity. */
import { bestMix } from '@/engine/costing/marginal';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, rupeeCheck, statement, unitCheck } from './C22.kit';

const unitOf = unitsFor('C24');
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
type Three = [number, number, number];
const three = (f: (i: 0 | 1 | 2) => number): Three => [f(0), f(1), f(2)];
const ABC = ['A', 'B', 'C'] as const;

// ---------------------------------------------------------------- d1

function buildMix(rng: Rng): DeskSheet | null {
  const hours = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 3) as Three;
  const per = rng.shuffle(Array.from({ length: 19 }, (_, i) => 12 + i)).slice(0, 3) as Three;
  const each = three((i) => hours[i] * per[i]);
  const material = three(() => rng.int(40, 160));
  const wages = three(() => rng.int(20, 90));
  const price = three((i) => material[i] + wages[i] + each[i]);
  const demand = three(() => rng.step(400, 1500, 100));
  const order = [0, 1, 2].sort((a, b) => per[b as 0] - per[a as 0]) as Three;
  const [first, second, last] = order as [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2];
  const promised = rng.step(50, 200, 50);
  if (each[first] === Math.max(...each)) return null;
  const all = total(three((i) => hours[i] * demand[i]));
  const partial = Math.round((demand[second] * (0.3 + 0.5 * rng.next())) / 10) * 10;
  const available = promised * hours[last] + demand[first] * hours[first] + partial * hours[second];
  if (available > 0.9 * all || partial >= demand[second]) return null;
  const units = bestMix(ABC.map((_, i) => ({ contribution: each[i as 0], factor: hours[i as 0], demand: demand[i as 0], ...(i === last ? { promised } : {}) })), available) as Three;
  const earned = total(three((i) => units[i] * each[i]));
  const fixed = 1000 * Math.round((earned * (0.35 + 0.25 * rng.next())) / 1000);
  const extra = rng.pick([1, 2, 3]) * hours[second] * 20;
  const premium = Math.max(4, per[second] + rng.pick([-6, -5, -4, 4, 5, 6]));
  if (units[second] !== partial || units[last] !== promised || extra / hours[second] > demand[second] - partial || !clean(earned - fixed)) return null;
  const firm = pickFirm(rng);
  const pays = per[second] > premium;
  const gain = extra * Math.abs(per[second] - premium);

  return {
    prompt: {
      text: `${firm} makes three products on the same machines. Next month only ${num(available)} machine hours can be worked. ${num(promised)} units of ${ABC[last]} are already promised to a customer and must be made.\n\n(a) Show that machine time is the key factor.\n(b) Find the mix that earns the most, and the profit from it.\n(c) A neighbour offers ${num(extra)} more machine hours at a hire charge of ${inr(premium)} an hour. Should the firm accept, and what would its profit gain or lose?`,
      tables: [
        {
          head: ['Particulars', 'A', 'B', 'C'],
          rows: [
            ['Selling price per unit', ...price.map(inr)],
            ['Direct material per unit', ...material.map(inr)],
            ['Direct wages per unit', ...wages.map(inr)],
            ['Machine hours per unit', ...hours.map(String)],
            ['Most that can be sold (units)', ...demand.map(num)],
          ],
        },
      ],
    },
    conventions: [
      `Fixed cost is ${inr(fixed)} for the month and does not change with the mix.`,
      'Direct wages are a variable cost. The units promised are part of the most that can be sold.',
      'The hire charge is the only extra cost of the hours, apart from material and wages.',
    ],
    checkpoints: [
      { id: 'need', label: 'Machine hours needed to make all that can be sold', unit: 'plain', value: all, tolerance: 0, look: 'Hours per unit × units that can be sold, for each product, then add.' },
      unitCheck('second', `Units of ${ABC[second]} in the best mix`, units[second], `${ABC[second]} takes the hours left after the promised units and the best product.`),
      rupeeCheck('earned', 'Total contribution of the best mix', earned, 'Units of each product × contribution per unit.', (own) => earned + ((own.second ?? 0) - units[second]) * each[second]),
      rupeeCheck('profit', 'Profit from the best mix', earned - fixed, 'Total contribution less fixed cost.', (own) => (own.earned ?? 0) - fixed),
      rupeeCheck('gain', `${pays ? 'Gain' : 'Loss'} if the extra hours are hired`, gain, `The hours would go to ${ABC[second]}. Compare what an hour earns there with the hire charge.`),
    ],
    answer: [
      {
        text: `**(a) The key factor**\nHours needed to make all that can be sold: ${three((i) => i).map((i) => `${num(demand[i as 0])} × ${hours[i as 0]}`).join(' + ')} = ${num(all)}. Only ${num(available)} are available, so machine time is the key factor.`,
      },
      {
        text: '**(b) The best mix**',
        tables: [
          {
            caption: 'Contribution per machine hour',
            head: ['Particulars', 'A', 'B', 'C'],
            rows: [
              ['Contribution per unit (₹)', ...each.map(num)],
              ['Machine hours per unit', ...hours.map(String)],
              ['**Contribution per hour (₹)**', ...per.map((x) => `**${x}**`)],
              ['Rank', ...ABC.map((_, i) => String(order.indexOf(i) + 1))],
            ],
          },
          statement('Use of the hours', ['Units', 'Hours', 'Contribution (₹)'], [
            [`${ABC[last]}: promised units`, promised, promised * hours[last], promised * each[last]],
            [`${ABC[first]}: all that can be sold`, units[first], units[first] * hours[first], units[first] * each[first]],
            [`${ABC[second]}: from the hours left`, units[second], units[second] * hours[second], units[second] * each[second]],
            ['**Total**', null, available, earned],
          ]),
        ],
      },
      { text: `Hours left for ${ABC[second]}: ${num(available)} − ${num(promised * hours[last])} − ${num(units[first] * hours[first])} = ${num(units[second] * hours[second])}, which make ${num(units[second])} units.\nProfit: ${inr(earned)} − ${inr(fixed)} = ${inr(earned - fixed)}.` },
      {
        text: `**(c) Hire of extra hours**\nAll the ${ABC[first]} that can be sold is made already, so the extra hours would go to ${ABC[second]}, where an hour earns ${inr(per[second])}. The hire charge is ${inr(premium)}. ${pays ? 'Accept' : 'Do not accept'}: profit would ${pays ? 'rise' : 'fall'} by ${num(extra)} × ${inr(Math.abs(per[second] - premium))} = ${inr(gain)}.`,
      },
    ],
    guide: [
      step(0.5, `Hours needed, ${num(all)}, compared with hours available`),
      step(1, 'Contribution per unit of each product, with material and wages deducted'),
      step(1, `Contribution per hour of ${per.map(inr).join(', ')} for A, B and C, and the ranking`),
      step(1, `Promised units of ${ABC[last]} made first, though it ranks last`),
      step(1, `Mix completed: ${num(units[first])} of ${ABC[first]} and ${num(units[second])} of ${ABC[second]}`),
      step(1, `Total contribution of ${inr(earned)} and profit of ${inr(earned - fixed)}`),
      step(1, `Extra hours valued at what they earn on ${ABC[second]}, ${inr(per[second])} an hour`),
      step(0.5, `Decision: ${pays ? 'accept' : 'do not accept'}, with a ${pays ? 'gain' : 'loss avoided'} of ${inr(gain)}`),
    ],
    watch: [
      'Rank by contribution **per machine hour**. The product with the best contribution per unit is not the best here.',
      'A promise to a customer comes before the ranking.',
      'An extra hour is worth what it earns on the **next** product to be made, not on the best one.',
    ],
  };
}

function verifyMix(s: DeskSheet): boolean {
  const f = (l: string, c: number) => figure(s, l, c);
  const cols = [1, 2, 3];
  const c = (i: number) => f('Selling price per unit', i) - f('Direct material per unit', i) - f('Direct wages per unit', i);
  const h = (i: number) => f('Machine hours per unit', i);
  const d = (i: number) => f('Most that can be sold (units)', i);
  const [a = 0, b = 0, z = 0] = [...cols].sort((x, y) => c(y) / h(y) - c(x) / h(x));
  const promised = grab(s, /([\d,]+) units of [ABC] are/);
  const second = (grab(s, /only ([\d,]+) machine/) - promised * h(z) - d(a) * h(a)) / h(b);
  const earned = promised * c(z) + d(a) * c(a) + second * c(b);
  const fixed = Number((/Fixed cost is ₹ ([\d,]+)/.exec(s.conventions[0] ?? '')?.[1] ?? '').replace(/,/g, ''));
  return agrees(s, { need: cols.reduce((t, i) => t + h(i) * d(i), 0), second, earned, profit: earned - fixed, gain: Math.abs(grab(s, /offers ([\d,]+) more/) * (c(b) / h(b) - grab(s, /charge of ₹ ([\d,]+)/))) });
}

// ---------------------------------------------------------------- d2

const PARTS = [['motors', 'mixers'], ['pumps', 'coolers'], ['switches', 'lamps'], ['brakes', 'bicycles'], ['locks', 'cupboards'], ['fans', 'heaters'], ['chains', 'looms'], ['bearings', 'lathes']] as const;

function buildMake(rng: Rng): DeskSheet | null {
  const [part, product] = rng.pick(PARTS);
  const units = rng.step(4000, 12_000, 1000);
  const [material, wages, overhead] = [rng.int(40, 120), rng.int(20, 60), rng.int(6, 25)];
  const own = units * rng.int(2, 6);
  const shared = units * rng.int(10, 30);
  const variable = material + wages + overhead;
  const stop = units * variable + own;
  const freed = rng.step(5000, 12_000, 1000);
  const each = rng.int(6, 18);
  // The space earns a whole number of rupees for each part, so that the highest price is whole.
  const perPart = Math.floor((freed * each - 4000) / units);
  const earns = units * perPart;
  const tool = freed * each - earns;
  const price = variable + own / units + perPart + rng.pick([-4, -3, -2, 2, 3, 4]);
  if (perPart < 5) return null;
  const buy = units * price;
  const net = buy - earns;
  if (!clean(earns, net, (stop + earns) / units) || Math.abs(net - stop) < 5000) return null;
  const firm = pickFirm(rng);
  const worth = net < stop;
  const most = (stop + earns) / units;

  return {
    prompt: {
      text: `${firm} makes ${num(units)} ${part} a year for use in its own ${product}. An outside maker offers to supply them at ${inr(price)} each.\n\n(a) Compare the yearly cost of making and buying if the space set free would stand empty.\n(b) The space could instead be used to make ${num(freed)} units a year of a new product with a contribution of ${inr(each)} a unit, after hiring a tool at ${inr(tool)} a year. Advise the firm again.\n(c) What is the highest price per unit the firm could pay in case (b) without losing?\n(d) State two points, apart from cost, that it should look into.`,
      tables: [
        {
          caption: `Cost of making ${num(units)} ${part}`,
          head: ['Particulars', 'Amount'],
          rows: [
            ['Direct material', `${inr(material)} a unit`],
            ['Direct wages', `${inr(wages)} a unit`],
            ['Variable overhead', `${inr(overhead)} a unit`],
            ['Salary of the supervisor of this part', `${inr(own)} a year`],
            ['Share of factory rent and office cost', `${inr(shared)} a year`],
          ],
        },
      ],
    },
    conventions: ['If the part is bought, the wages and the supervisor’s salary stop. The rent and office cost of the firm stay as they are.'],
    checkpoints: [
      rupeeCheck('stop', 'Yearly cost that would stop if the part were bought', stop, 'Variable cost of all the units, and the salary that belongs to this part only.'),
      rupeeCheck('buy', 'Yearly cost of buying', buy, 'Units × the price offered.'),
      rupeeCheck('earns', 'Net earnings from the freed space', earns, 'Contribution of the new product less the hire of the tool.'),
      rupeeCheck('net', 'Net yearly cost of buying in case (b)', net, 'Cost of buying less what the freed space earns.', (o) => (o.buy ?? 0) - (o.earns ?? 0)),
      rupeeCheck('most', 'Highest price per unit in case (b)', most, 'Cost that stops plus earnings of the space, divided by the units.', (o) => ((o.stop ?? 0) + (o.earns ?? 0)) / units, 0),
    ],
    answer: [
      {
        text: '**(a) Space stands empty**',
        tables: [
          statement('Making against buying, for a year', ['Make (₹)', 'Buy (₹)'], [
            [`Direct material, ${num(units)} × ${inr(material)}`, units * material, null],
            [`Direct wages, ${num(units)} × ${inr(wages)}`, units * wages, null],
            [`Variable overhead, ${num(units)} × ${inr(overhead)}`, units * overhead, null],
            ['Supervisor’s salary', own, null],
            [`Price paid, ${num(units)} × ${inr(price)}`, null, buy],
            ['**Cost that differs**', stop, buy],
          ]),
        ],
      },
      { text: `The share of rent and office cost, ${inr(shared)}, is paid either way and is left out. **Make the part**: it costs ${inr(buy - stop)} a year less.` },
      {
        text: '**(b) Space used for the new product**',
        tables: [
          statement('Net cost of buying', ['₹'], [
            ['Price paid for the part', buy],
            [`Less: Contribution of the new product, ${num(freed)} × ${inr(each)}`, freed * each],
            ['Add: Hire of the tool', tool],
            ['**Net cost of buying**', net],
          ]),
        ],
      },
      { text: `Net earnings of the space are ${inr(freed * each)} − ${inr(tool)} = ${inr(earns)}. Making still costs ${inr(stop)}. **${worth ? 'Buy the part' : 'Go on making the part'}**: this is better by ${inr(Math.abs(net - stop))} a year.` },
      { text: `**(c) Highest price**\n(${inr(stop)} + ${inr(earns)}) ÷ ${num(units)} = ${inr(most)} a unit. At this price making and buying cost the same.` },
      {
        text: [
          '**(d) Points apart from cost**',
          '1. Whether the supplier can keep up the quality and deliver on time. A late or faulty part would stop the main product.',
          '2. Whether the price will hold once the firm has given up its own workers and skill, and whether the demand for the new product will last.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Cost that would stop, ${inr(stop)}, with the supervisor’s salary included`),
      step(0.5, 'Share of rent and office cost left out, with the reason'),
      step(1, `Cost of buying of ${inr(buy)} and the advice to make in case (a)`),
      step(1, `Net earnings of the freed space, ${inr(earns)}, after the hire of the tool`),
      step(1, `Net cost of buying of ${inr(net)}`),
      step(0.5, `Advice in case (b): ${worth ? 'buy' : 'go on making'}, better by ${inr(Math.abs(net - stop))}`),
      step(1, `Highest price of ${inr(most)} a unit`),
      step(1, 'Two points apart from cost, such as quality, delivery, lasting price or loss of skill'),
    ],
    watch: [
      'A **fixed** cost counts if it stops. Leaving out the supervisor’s salary because it is fixed is a mistake.',
      'Do not compare the price offered with the full cost of making.',
      'The hire of the tool comes only with the new product, so it reduces what the space earns.',
    ],
  };
}

function verifyMake(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const units = grab(s, /makes ([\d,]+) /);
  const stop = units * (f('Direct material') + f('Direct wages') + f('Variable overhead')) + f('Salary of the supervisor of this part');
  const buy = units * grab(s, /supply them at ₹ ([\d,]+)/);
  const earns = grab(s, /make ([\d,]+) units a year of/) * grab(s, /contribution of ₹ ([\d,]+)/) - grab(s, /tool at ₹ ([\d,]+)/);
  return agrees(s, { stop, buy, earns, net: buy - earns, most: (stop + earns) / units });
}

export const mixUnit = unitOf(1, 'The best mix when machine hours are short', 'Key factor, ranking, best mix, profit and the value of extra hours', { build: buildMix, verify: verifyMix });
export const makeUnit = unitOf(2, 'Make or buy a part', 'Cost of making and buying, use of the freed space, highest price and other points', { build: buildMake, verify: verifyMake });
