/** T13.d2: a last table is given: the plan, shadow prices, an offer of extra hours, and a new product. */
import type { Rng } from '@/generators/rng';
import { indexRow, plan, rangeOf, shadowPrices, total } from '@/engine/operations/simplex';
import { cjText, drawProgramme, ft, readTableau, tableauTable } from '@/generators/T/T13.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, cap, grab, plainCheck, rupeeCheck } from './T12.kit';

const SHOPS = [
  { firm: 'Anjali Toys', goods: ['carts', 'swings'], extra: 'a rocking horse', hours: ['sawing', 'joining', 'painting'] },
  { firm: 'Bharani Garments', goods: ['coats', 'jackets'], extra: 'a school blazer', hours: ['cutting', 'sewing', 'pressing'] },
  { firm: 'Trishul Lamps', goods: ['desk lamps', 'wall lamps'], extra: 'a street lamp', hours: ['casting', 'wiring', 'testing'] },
  { firm: 'Palar Leather', goods: ['satchels', 'saddles'], extra: 'a sports bag', hours: ['cutting', 'stitching', 'dyeing'] },
  { firm: 'Gomukh Foundry', goods: ['gates', 'grills'], extra: 'a window frame', hours: ['melting', 'moulding', 'grinding'] },
] as const;
const val = (f: { toNumber(): number }) => f.toNumber();
const S = ['s₁', 's₂', 's₃'];

function build(rng: Rng): DeskSheet | null {
  const d = drawProgramme(rng, 2, 3, { price: [6, 40, 1] });
  if (!d) return null;
  const t = d.last;
  const g = rng.pick(SHOPS);
  const y = shadowPrices(t).map(val);
  const tight = [0, 1, 2].filter((i) => at(y, i) > 0) as [number, number];
  const free = y.indexOf(0);
  const x = plan(t).map(val);
  const slack = at(x, 2 + free);
  const k = rng.pick(tight);
  const { up } = rangeOf(t, k);
  const extra = rng.step(6, 24, 2);
  if (up && val(up) < extra) return null;
  const fee = rng.int(2, at(y, k) - 2);
  const gain = extra * (at(y, k) - fee);
  const takes = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 3)];
  const need = takes.reduce((s, h, i) => s + h * at(y, i), 0);
  const gap = rng.int(4, 25) * (rng.bool() ? 1 : -1);
  const price = need + gap;
  const z = val(total(t));
  if (gain < 20 || price < 20) return null;
  const [one, two] = tight;
  const name = (i: number) => `${at(g.hours, i)} hours`;
  const hoursText = (i: number) => `${at(takes, i)} ${at(g.hours, i)} hour${at(takes, i) === 1 ? '' : 's'}`;
  const col = t.rows.map((r) => at(r, 2 + k));
  const names = ['x₁', 'x₂', ...S];
  return {
    prompt: {
      text: `${g.firm} plans its week for ${g.goods[0]} (x₁) and ${g.goods[1]} (x₂). There are limits on ${name(0)} (slack s₁), ${name(1)} (s₂) and ${name(2)} (s₃). The simplex method for the highest contribution has led to the last table below.\n${cjText(t)}\n\n(a) State the plan and the contribution. Which hours are not used up?\n(b) Give the worth of one more hour of each kind, and explain the figures.\n(c) The firm can get ${extra} more ${name(k)} for ${inr(fee)} an hour above the usual rate. What would it gain?\n(d) A customer asks for ${g.extra}. One piece takes ${hoursText(0)}, ${hoursText(1)} and ${hoursText(2)}, and would contribute ${inr(price)}. Advise the firm.`,
      tables: [tableauTable(t)],
    },
    conventions: ['The index row is Zj − Cj.', 'The usual rates for the hours have been charged in the contributions.', 'The worth of an hour holds for the extra hours in (c). In (d) no extra hours are bought.'],
    checkpoints: [
      plainCheck('slack', `${cap(name(free))} not used`, slack, 'Find the slack that stands in the first column.'),
      rupeeCheck('p', `Worth of one more of the ${name(one)}`, at(y, one), 'Look in the index row, under the slack of these hours.'),
      rupeeCheck('q', `Worth of one more of the ${name(two)}`, at(y, two), 'Look in the index row, under the slack of these hours.'),
      rupeeCheck('gain', 'Gain from the extra hours', gain, 'Set what an hour brings against the extra pay.', (o) => extra * ((k === one ? (o.p ?? 0) : (o.q ?? 0)) - fee)),
      rupeeCheck('need', 'Worth of the hours for one piece of the new product', need, 'Multiply the hours of each kind by their worth in the plan.', (o) => at(takes, one) * (o.p ?? 0) + at(takes, two) * (o.q ?? 0)),
    ],
    answer: [
      { text: `**(a) The plan**\nNo index figure is negative, so the plan is the best one. The first column names what is in it: **${num(at(x, 0))} ${g.goods[0]} and ${num(at(x, 1))} ${g.goods[1]}**. The contribution is **${inr(z)}**: ${num(at(x, 0))} × ${ft(at(t.worth, 0))} + ${num(at(x, 1))} × ${ft(at(t.worth, 1))}.\n${at(S, free)} is in the basis with ${num(slack)}, so **${num(slack)} ${name(free)}** are not used. The other two kinds of hours are used up.` },
      { text: `**(b) Worth of one more hour**\n${[0, 1, 2].map((i) => `- ${cap(name(i))}: ${at(y, i) === 0 ? 'nil' : inr(at(y, i))}`).join('\n')}\nThese shadow prices stand in the index row under the slacks. They say by how much the best contribution rises with one more hour. Where hours are left over, one more is worth nothing.` },
      { text: `**(c) Extra hours**\nAn extra hour brings ${inr(at(y, k))} and costs ${inr(fee)} above the usual rate.\n${extra} × (${at(y, k)} − ${fee}) = **${inr(gain)}**. The firm should take the hours.\nThe column ${at(S, k)} shows how the plan changes with each hour: ${t.basis.map((b, i) => `${at(names, b)} by ${val(at(col, i)) > 0 ? '+' : ''}${ft(at(col, i))}`).join(', ')}.` },
      { text: `**(d) The new product**\nThe hours for one piece have to be taken from the plan. There they are worth:\n${takes.map((h, i) => `${h} × ${at(y, i)}`).join(' + ')} = **${inr(need)}**\nOne piece would bring ${inr(price)}. ${gap > 0 ? `This is ${inr(gap)} more, so **some pieces should be made**. Each of the first pieces raises the contribution by ${inr(gap)}. How many are best has to be found by one more turn of the table.` : `This is ${inr(-gap)} less, so the firm should **turn the order down**, or ask for at least ${inr(-gap)} more a piece.`}` },
    ],
    guide: [
      step(1, 'Plan read from the first and the last column, and shown to be the best'),
      step(1, `Contribution of ${inr(z)} stated, and ${num(slack)} ${name(free)} left over`),
      step(1, `Shadow prices of ${inr(at(y, one))} and ${inr(at(y, two))} read under the right slacks`),
      step(1, 'Meaning of the shadow prices explained, with nil for hours left over'),
      step(1, `Extra pay set against the worth of an hour: gain of ${inr(gain)}`),
      step(1, `Hours of the new product valued at ${inr(need)}`),
      step(1, `Compared with the contribution of ${inr(price)}, with clear advice`),
    ],
    watch: [
      'Quantities stand in the last column, values in the index row. Do not mix them.',
      'The rows of the table may stand in any order. Read each quantity with the name in its own row.',
      'A product with a contribution can still be a bad choice, if its hours earn more elsewhere.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = readTableau(s);
  const y = indexRow(t).slice(2).map(val);
  // Work the prices out again from the table: Cb × the column of each slack.
  const again = [2, 3, 4].map((j) => t.rows.reduce((q, r, i) => q + val(at(t.worth, at(t.basis, i))) * val(at(r, j)), 0));
  if (again.some((v, i) => Math.abs(v - at(y, i)) > 1e-9)) return false;
  const free = y.indexOf(0);
  const [one, two] = [0, 1, 2].filter((i) => i !== free) as [number, number];
  const hours = [1, 2, 3].map((i) => new RegExp(`(?:limits on|,|and) (\\w+ hours) \\((?:slack )?s${'₁₂₃'[i - 1]}\\)`).exec(s.prompt.text)?.[1] ?? '');
  const m = /can get (\d+) more (\w+ hours)/.exec(s.prompt.text);
  const n = /One piece takes (\d+) .*?, (\d+) .*? and (\d+) /.exec(s.prompt.text);
  if (!m || !n) return false;
  const k = hours.indexOf(m[2] as string);
  return agrees(s, {
    slack: Math.round(val(at(t.rhs, t.basis.indexOf(2 + free)))),
    p: Math.round(at(y, one)),
    q: Math.round(at(y, two)),
    gain: Math.round(Number(m[1]) * (at(y, k) - grab(s, /for ₹ ([\d,]+) an hour above/))),
    need: Math.round([1, 2, 3].reduce((q, i) => q + Number(n[i]) * at(y, i - 1), 0)),
  });
}

export const lastUnit = unitsFor('T13')(2, 'What a last table tells a manager', 'The plan, the worth of an hour, an offer of extra hours, and a test of a new product', { build, verify });
