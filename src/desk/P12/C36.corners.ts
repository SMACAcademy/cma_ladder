/** C36.d3: two products and two limits. Corner plans, and what more of one resource would bring. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement, unitCheck } from './C36.kit';
import { rate } from '../P08/C22.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const PAIRS: [firm: string, x: string, y: string, stuff: string][] = [
  ['Vasant Furniture', 'chairs', 'stools', 'wood'],
  ['Revati Bakery', 'cakes', 'loaves', 'flour'],
  ['Megha Bags', 'satchels', 'pouches', 'canvas'],
  ['Kanak Metals', 'buckets', 'basins', 'steel'],
  ['Shilpa Pottery', 'vases', 'bowls', 'clay'],
  ['Suman Weavers', 'carpets', 'mats', 'wool'],
];

/** Hours and material of two products, and contributions between the two slopes, so that the best plan uses up both. */
function draw(rng: Rng) {
  for (let i = 0; i < 200; i += 1) {
    const [a1, a2, b1, b2] = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
    const det = a1 * b2 - a2 * b1;
    const [c, d] = [rng.step(40, 200, 10), rng.step(40, 200, 10)];
    const worthOfHour = (b2 * c - b1 * d) / det;
    if (det > 0 && a1 !== a2 && b1 !== b2 && b2 * c > b1 * d && a1 * d > a2 * c && Number.isInteger(worthOfHour) && worthOfHour >= 4) return { a1, a2, b1, b2, det, c, d };
  }
  return null;
}

function build(rng: Rng): DeskSheet | null {
  const [firm, x, y, stuff] = rng.pick(PAIRS);
  const t = draw(rng);
  if (!t) return null;
  const { a1, a2, b1, b2, det, c, d } = t;
  // Sixties divide by every number of hours or kilograms used here.
  const [p, q] = [60 * rng.int(2, 9), 60 * rng.int(2, 9)];
  const [H, K] = [a1 * p + a2 * q, b1 * p + b2 * q];
  const onlyX = [H / a1, K / b1];
  const onlyY = [H / a2, K / b2];
  const [mostX, mostY] = [Math.min(...onlyX), Math.min(...onlyY)];
  if (p === q) return null;
  const [worthX, worthY, worth] = [mostX * c, mostY * d, p * c + q * d];
  // More hours, with the same material: the corner moves along the material line.
  const more = det * rng.step(10, 60, 10);
  const [p2, q2] = [p + (more * b2) / det, q - (more * b1) / det];
  const worth2 = p2 * c + q2 * d;
  const gain = worth2 - worth;
  if (worth <= Math.max(worthX, worthY) || new Set([worthX, worthY, worth]).size < 3 || !clean(p2, q2, gain) || q2 <= 0 || gain < 500) return null;
  const perHour = gain / more;
    const cost = Math.max(1, perHour + rng.pick([-1, 1]) * rng.int(1, Math.min(8, perHour - 1)));
  const takes = cost < perHour;
  const X = x.charAt(0).toUpperCase() + x.slice(1);
  const Y = y.charAt(0).toUpperCase() + y.slice(1);
  const S = stuff.charAt(0).toUpperCase() + stuff.slice(1);
  const lead = (u: number, v: number) => (u === v ? 'neither product leads' : `${u > v ? x : y} lead`);
  const share = (n: number, by: number) => rate(n / by);
  const side = (k: number, name: string) => `${k === 1 ? '' : k}${name}`;

  return {
    prompt: {
      text: `${firm} makes ${x} and ${y} and can sell all it makes. For the week it has ${num(H)} machine hours and ${num(K)} kg of ${stuff}.\n\n(a) Rank the two products by each resource. Why can the ranking not settle the plan?\n(b) Find the plan that uses up both resources. Compare it with making only ${x} and only ${y}. Which plan earns the most?\n(c) The firm can hire ${num(more)} more machine hours for the week at ${inr(cost)} an hour above the normal running cost. There is no more ${stuff}. Find the new plan that uses up both resources. Should the firm hire the hours?`,
      tables: [
        {
          head: ['Per unit', X, Y],
          rows: [
            ['Contribution', inr(c), inr(d)],
            ['Machine hours', String(a1), String(a2)],
            [`${S} (kg)`, String(b1), String(b2)],
          ],
        },
      ],
    },
    conventions: ['Contribution was worked out with the normal running cost of the machines.', 'In (c), take it that the best plan again uses up both resources.'],
    checkpoints: [
      unitCheck('x', `${X} in the plan that uses up both resources`, p, 'Write an equation for each resource and remove one of the products.'),
      unitCheck('y', `${Y} in that plan`, q, 'Put your first answer into the equation for the hours.', (o) => (H - a1 * (o.x ?? 0)) / a2),
      rupeeCheck('worth', 'Contribution of that plan', worth, 'Units of each product × contribution per unit.', (o) => (o.x ?? 0) * c + (o.y ?? 0) * d),
      rupeeCheck('one', `Contribution of the better of the two plans with one product`, Math.max(worthX, worthY), 'For each product, the resource that runs out first sets the units.'),
      unitCheck('x2', `${X} in the new plan of part (c)`, p2, `Solve again with ${num(H + more)} hours.`),
      rupeeCheck('gain', 'Rise in contribution from the hours, before their extra cost', gain, 'Contribution of the new plan less that of the old one.', (o) => (o.x2 ?? 0) * c + ((K - b1 * (o.x2 ?? 0)) / b2) * d - (o.worth ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Two rankings**\nPer machine hour: ${x} ${share(c, a1)}, ${y} ${share(d, a2)}, so ${lead(c / a1, d / a2)}.\nPer kg of ${stuff}: ${x} ${share(c, b1)}, ${y} ${share(d, b2)}, so ${lead(c / b1, d / b2)}.\nThe two rankings disagree. Both resources can run out, and a ranking by one of them does not see the other. Plans have to be tested against both limits.`,
      },
      {
        text: `**(b) The corner plans**\nLet X be ${x} and Y be ${y}.\nHours: ${side(a1, 'X')} + ${side(a2, 'Y')} = ${num(H)}. ${S}: ${side(b1, 'X')} + ${side(b2, 'Y')} = ${num(K)}.\nMultiply the first by ${b2} and the second by ${a2}, and take one from the other: ${side(det, 'X')} = ${num(H * b2)} − ${num(K * a2)} = ${num(H * b2 - K * a2)}.\nSo X = **${num(p)}** and Y = ${a2 === 1 ? `${num(H)} − ${num(a1 * p)}` : `(${num(H)} − ${num(a1 * p)}) ÷ ${a2}`} = **${num(q)}**.`,
        tables: [
          statement('Three plans', [`Only ${x}`, `Only ${y}`, 'Both resources used up'], [
            ['Units the hours allow', onlyX[0] as number, onlyY[0] as number, null],
            [`Units the ${stuff} allows`, onlyX[1] as number, onlyY[1] as number, null],
            [X, mostX, 0, p],
            [Y, 0, mostY, q],
            ['**Contribution (₹)**', worthX, worthY, worth],
          ]),
        ],
      },
      { text: `The firm should make ${num(p)} ${x} and ${num(q)} ${y}. This earns ${inr(worth)}, which is ${inr(worth - Math.max(worthX, worthY))} more than the better plan with one product.` },
      {
        text: `**(c) More machine hours**\nHours are now ${num(H + more)}. Solving again: ${side(det, 'X')} = ${num((H + more) * b2)} − ${num(K * a2)}, so X = **${num(p2)}** and Y = ${num(q2)}.\nContribution: ${num(p2)} × ${inr(c)} + ${num(q2)} × ${inr(d)} = ${inr(worth2)}, a rise of **${inr(gain)}**.\nExtra cost: ${num(more)} × ${inr(cost)} = ${inr(more * cost)}. The firm should ${takes ? `hire the hours. It gains ${inr(gain - more * cost)}` : `not hire the hours. It would lose ${inr(more * cost - gain)}`}.\nEach hour is worth ${inr(gain)} ÷ ${num(more)} = ${inr(perHour)}. That is the most to pay above the normal cost. It is not the contribution per hour of either product, as the new hours change the units of both.`,
      },
    ],
    guide: [
      step(1, 'Contribution per hour and per kg for both products, and why one ranking is not enough'),
      step(1, `Two equations set up, one for the hours and one for the ${stuff}`),
      step(1, `Solved: ${num(p)} ${x} and ${num(q)} ${y}`),
      step(1, `Plans with one product: ${inr(worthX)} and ${inr(worthY)}, each held to the lower of two limits`),
      step(1, `Best plan named, with a contribution of ${inr(worth)}`),
      step(1, `New plan with ${num(H + more)} hours: ${num(p2)} ${x} and ${num(q2)} ${y}, a rise of ${inr(gain)}`),
      step(1, `Rise compared with the extra cost of ${inr(more * cost)}, and a clear answer`),
    ],
    watch: [
      'For a plan with one product, take the **lower** of the two figures that the resources allow.',
      `The new hours do not simply add ${x}. The ${stuff} for them comes from making fewer ${y}.`,
      'Check your solution in both equations before you go on.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] as string);
  const f = (l: string, c: number) => figure(s, l, c);
  const [a1, a2, b1, b2] = [f('Machine hours', 1), f('Machine hours', 2), f(rows[2] as string, 1), f(rows[2] as string, 2)];
  const [c, d] = [f('Contribution', 1), f('Contribution', 2)];
  const [H, K, more] = [grab(s, /has ([\d,]+) machine/), grab(s, /and ([\d,]+) kg/), grab(s, /hire ([\d,]+) more/)];
  // Every whole number of X, with as much Y as both limits allow.
  const best = (hours: number) => {
    let top = { x: 0, y: 0, worth: -1 };
    for (let x = 0; x <= Math.min(hours / a1, K / b1); x += 1) {
      const y = Math.min((hours - a1 * x) / a2, (K - b1 * x) / b2);
      if (x * c + y * d > top.worth + 1e-6) top = { x, y, worth: x * c + y * d };
    }
    return top;
  };
  const [now, then] = [best(H), best(H + more)];
  return agrees(s, { x: now.x, y: Math.round(now.y), worth: Math.round(now.worth), one: Math.max(Math.min(H / a1, K / b1) * c, Math.min(H / a2, K / b2) * d), x2: then.x, gain: Math.round(then.worth - now.worth) });
}

export const cornersUnit = unitsFor('C36')(3, 'Two products and two limits', 'Two rankings, the plan that uses up both resources, the corner plans, and more machine hours', { build, verify });
