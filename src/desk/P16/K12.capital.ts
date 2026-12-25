/** K12.d3: a price list for a return on capital, two products that share machine hours, and a rival who is cheaper on one of them. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const PAIRS = [
  ['steel racks', 'steel trolleys'],
  ['garden benches', 'garden swings'],
  ['bird cages', 'dog kennels'],
  ['mail boxes', 'tool chests'],
  ['bicycle stands', 'luggage carts'],
  ['kitchen shelves', 'shoe cabinets'],
] as const;

function attempt(rng: Rng, move: boolean): DeskSheet | null {
  const firm = pickFirm(rng);
  const [x, y] = rng.pick(PAIRS);
  const [r, m] = rng.pick<readonly [number, number]>(move ? [[12, 2], [12, 3], [12, 5], [20, 3], [20, 6], [24, 2], [24, 3]] : [[20, 6], [24, 5], [24, 6]]);
  const [hx, hy] = rng.pick<readonly [number, number]>(move ? [[2, 3], [2, 4], [2, 5], [3, 2], [3, 4], [4, 2], [4, 5], [5, 4]] : [[3, 2], [4, 2], [5, 2], [5, 4]]);
  const f = rng.step(40, 120, 10);
  const plant = rng.pick([200, 250, 300, 400, 500]);
  const [vx, vy] = [rng.step(400, 1300, 50) - hx * f, rng.step(400, 2600, 50) - hy * f];
  const [ux, uy] = [100 * rng.int(20, 60), 100 * rng.int(20, 60)];
  const hours = ux * hx + uy * hy;
  const share = (r * m) / 1200;
  const cost = (v: number, h: number) => v + h * f;
  const price = (v: number, h: number) => cost(v, h) * (1 + share) + (h * plant * r) / 100;
  const [px, py] = [Math.round(price(vx, hx) * 100) / 100, Math.round(price(vy, hy) * 100) / 100];
  const [rx, ry] = [Math.ceil(px / 10) * 10 + rng.pick([10, 20, 30, 40]), py - hy * rng.step(5, 60, 5)];
  const [cx, cy] = [(px - vx) / hx, (ry - vy) / hy];
  const more = 100 * rng.int(4, 15);
  const fewer = (more * hx) / hy;
  const moved = more * hx * (cx - cy);
  const work = ((ux * cost(vx, hx) + uy * cost(vy, hy)) * m) / 12;
  if (Math.min(vx, vy) < 100 || !clean(px, py, cx, cy, fewer, Math.abs(moved), work, cost(vx, hx) * share, cost(vy, hy) * share) || cx < 50 || cy < 30 || Math.abs(cx - cy) < 8 || fewer > uy * 0.6 || ry <= vy || ry > 0.96 * py || cx > cy !== move) return null;
  const good = moved > 0;
  const cap = (s: string) => `${s[0]?.toUpperCase()}${s.slice(1)}`;

  return {
    prompt: {
      text: `${firm} makes ${x} and ${y} on the same machines. All ${num(hours)} machine hours of the year are planned as the table shows. The plant has cost ${inr(hours * plant)}. Fixed cost is ${inr(hours * f)} a year. Working capital is needed for ${m} months of total cost. The firm wants a return of ${r}% a year on plant and working capital. It charges fixed cost and the return on the plant to the two products by machine hours.\n\nThe chief rival sells like ${x} at ${inr(rx)} and like ${y} at ${inr(ry)}. The sales head thinks that ${num(more)} more ${x} could be sold at the firm’s price if they could be made.\n\n(a) Work out a price for each product that gives the wanted return.\n(b) The firm can sell ${y} only at the price of the rival. What does an hour then contribute on each product, with ${x} at the price from part (a)?\n(c) Should hours be moved from ${y} to ${x} for the ${num(more)} units? Work out the yearly effect, and advise the firm on both prices.`,
      tables: [{ caption: 'Plan for the year', head: ['Item', cap(x), cap(y)], rows: [['Units', num(ux), num(uy)], ['Variable cost per unit', inr(vx), inr(vy)], ['Machine hours per unit', String(hx), String(hy)]] }],
    },
    conventions: ['Costs arise evenly over the year. Fixed cost and the plant do not change if hours are moved.'],
    checkpoints: [
      rupeeCheck('px', `Price of ${x}`, px, 'Full cost, the return on the working capital in it, and the return on the plant for its hours.'),
      rupeeCheck('py', `Price of ${y}`, py, 'The same steps, with the hours of this product.'),
      rupeeCheck('cx', `Contribution of an hour on ${x}`, cx, 'Price less variable cost, divided by the hours of a unit.', (o) => ((o.px ?? 0) - vx) / hx, 0),
      rupeeCheck('cy', `Contribution of an hour on ${y}`, cy, 'Use the price that this market allows.', undefined, 0),
      rupeeCheck('moved', 'Yearly gain or loss from moving the hours', Math.abs(moved), 'Hours moved, multiplied by the difference between the two hourly figures.', (o) => more * hx * Math.abs((o.cx ?? 0) - (o.cy ?? 0)), 1),
    ],
    answer: [
      {
        text: `**(a) Prices for a return of ${r}%**\nFixed cost: ${inr(hours * f)} ÷ ${num(hours)} hours = ${inr(f)} an hour.\nPlant: ${inr(hours * plant)} ÷ ${num(hours)} = ${inr(plant)} an hour, with a return of ${r}% = ${inr((plant * r) / 100)}.\nWorking capital: ${m}/12 of cost, with a return of ${r}%, is ${num(share * 100)}% of full cost.`,
        tables: [
          statement('Price per unit (₹)', [cap(x), cap(y)], [
            ['Variable cost', vx, vy],
            ['Fixed cost', hx * f, hy * f],
            ['Full cost', cost(vx, hx), cost(vy, hy)],
            ['Return on working capital', cost(vx, hx) * share, cost(vy, hy) * share],
            ['Return on plant', (hx * plant * r) / 100, (hy * plant * r) / 100],
            ['**Price**', px, py],
          ]),
        ],
      },
      {
        text: `**(b) Contribution of an hour**\n${cap(x)}: (${inr(px)} − ${inr(vx)}) ÷ ${hx} = **${inr(cx)}**.\n${cap(y)}: (${inr(ry)} − ${inr(vy)}) ÷ ${hy} = **${inr(cy)}**.`,
      },
      {
        text: `**(c) Moving the hours**\n${num(more)} more ${x} need ${num(more * hx)} hours, which means ${num(fewer)} fewer ${y}.\nEffect: ${num(more * hx)} × (${inr(cx)} − ${inr(cy)}) = **${good ? 'a gain' : 'a loss'} of ${inr(Math.abs(moved))}** a year.\n**Advice.** ${good ? `Move the hours, for an hour earns more on ${x}.` : `Do not move the hours. Even at the lower price an hour earns more on ${y}. Ask instead whether more ${y} could be sold, since hours moved that way would bring a gain.`} Sell the ${good ? 'remaining ' : ''}${y} at about ${inr(ry)}. The price of ${inr(py)} covers cost and return on paper, but nobody would pay it while the rival is cheaper. At ${inr(ry)} each unit still leaves ${inr(ry - vy)} above variable cost.\nThe price of ${x} is ${inr(rx - px)} below the rival. With hours short, the firm can try to raise it towards ${inr(rx)}, as each rupee more is gain on every unit that is still sold.\nThe wanted return will not be reached on ${y}. In the long run the firm should lower its cost or its machine hours, or use the plant for something better.`,
      },
    ],
    guide: [
      step(1, `Fixed cost of ${inr(f)} and return on the plant of ${inr((plant * r) / 100)} for an hour`),
      step(1, 'Return on working capital taken on full cost'),
      step(1, `Prices of ${inr(px)} and ${inr(py)}`),
      step(1, `Hourly contribution of ${inr(cx)} and ${inr(cy)}, the second at the rival’s price`),
      step(1, `Yearly ${good ? 'gain' : 'loss'} of ${inr(Math.abs(moved))}`),
      step(1, 'Advice on the hours, and on the price of each product'),
      step(1, 'Sees that the wanted return is missed on one product, and what follows in the long run'),
    ],
    watch: [
      'The return is on capital, not on cost. Working capital counts as well as the plant.',
      'Compare the products by the hour, since hours are short.',
      'Fixed cost does not change when hours move, so leave it out of part (c).',
    ],
  };
}

/** Whole prices and whole hourly figures are rare, so many sets of figures are tried for one seed. */
function build(rng: Rng): DeskSheet | null {
  const move = rng.next() < 0.6;
  for (let i = 0; i < 1500; i += 1) {
    const sheet = attempt(rng, i < 1000 ? move : true);
    if (sheet) return sheet;
  }
  return null;
}

function verify(s: DeskSheet): boolean {
  const q = (re: RegExp) => grab(s, re);
  const cell = (r: number, c: number) => Number((s.prompt.tables?.[0]?.rows[r]?.[c] ?? '').replace(/[₹,\s]/g, ''));
  const [plant, fixed, months, r, ry] = [q(/plant has cost ₹ ([\d,]+)/), q(/Fixed cost is ₹ ([\d,]+)/), q(/needed for (\d+) months/), q(/return of (\d+)%/), q(/ and like .+? at ₹ ([\d,]+)/)];
  const more = q(/thinks that ([\d,]+) more/);
  const total = cell(0, 1) * cell(2, 1) + cell(0, 2) * cell(2, 2);
  // Whole product lines: cost of the year, capital of the year, then a unit.
  const priceOf = (c: number) => {
    const part = (cell(0, c) * cell(2, c)) / total;
    const year = cell(0, c) * cell(1, c) + part * fixed;
    return (year + ((plant * part + (year * months) / 12) * r) / 100) / cell(0, c);
  };
  const [px, py] = [priceOf(1), priceOf(2)];
  const lost = (more * cell(2, 1)) / cell(2, 2);
  return agrees(s, { px, py, cx: (px - cell(1, 1)) / cell(2, 1), cy: (ry - cell(1, 2)) / cell(2, 2), moved: Math.abs(more * (px - cell(1, 1)) - lost * (ry - cell(1, 2))) });
}

export const capitalUnit = unitsFor('K12')(3, 'Prices for a return on capital, and a cheaper rival', 'Two prices for a wanted return, contribution of a machine hour, a shift of hours, and advice on both prices', { build, verify });
