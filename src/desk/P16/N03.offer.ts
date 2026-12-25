/** N03.d1: a whole question on one last table. Prices proved by the dual, the range of one of them, an offer of hours that goes beyond it, and a new product. */
import type { DeskSheet } from '../types';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { INDEX, S, Y, at, bestByPlans, drawEnd, drawUntil, ft, grab, inBrackets, lastTable, limitEnds, modelLines, n0, plainCheck, planOf, price, readModel, rupeeCheck, slackCol, worthRow, type Model } from './N03.kit';

const CASES = [
  { firm: 'Dronagiri Lamps', goods: ['wall lamps', 'desk lamps'], hours: ['pressing', 'wiring', 'testing'], fresh: 'street lamp' },
  { firm: 'Kumudini Baskets', goods: ['trays', 'hampers'], hours: ['splitting', 'weaving', 'lining'], fresh: 'cradle' },
  { firm: 'Bakula Ceramics', goods: ['mugs', 'teapots'], hours: ['moulding', 'glazing', 'firing'], fresh: 'fountain' },
  { firm: 'Champakali Bags', goods: ['purses', 'satchels'], hours: ['cutting', 'stitching', 'fitting'], fresh: 'trunk' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const i = rng.int(0, 2);
  const d = drawEnd(rng, i);
  if (!d) return null;
  const { m, g, up, y, next } = d;
  const ys = [0, 1, 2].map((r) => price(g, m, r));
  const ends = limitEnds(g, m, i);
  if (!ends || ys.some((v) => v === null) || y - next < 4) return null;
  const p = ys as number[];
  const b = at(m.needs, i).rhs;
  const [low, high] = [b - ends.down, b + up];
  const [x1, x2] = planOf(g, 2).map(n0) as [number, number];
  const z = n0(g.z.k);
  if (x1 < 2 || x2 < 2) return null;
  if (low < 5 || at(p, i) !== y) return null;
  const idle = p.indexOf(0);
  const rate = rng.int(Math.max(next + 1, 2), y - 2);
  const offer = up + rng.int(5, 25);
  const net = up * (y - rate);
  const h = [rng.int(1, 4), rng.int(1, 4), rng.int(1, 4)];
  const worth = h.reduce((s, v, r) => s + v * at(p, r), 0);
  const c = worth + rng.pick([-1, 1]) * rng.int(2, 9);
  if (c < 5) return null;
  const gap = Math.abs(c - worth);
  const add = c > worth;
  const hour = (r: number) => at(k.hours, r);
  const move = g.table.basis.map((v, r) => `${at(g.table.names, v)} = ${ft(at(g.table.rhs, r))} + ${inBrackets(at(at(g.table.rows, r), slackCol(g, i)))} × d`).join('\n');
  const others = h.reduce((s, v, r) => (r === i ? s : s + v * at(p, r)), 0);
  const line = (j: number) => m.needs.map((n, r) => `${at(n.takes, j)} × ${at(p, r)}`).join(' + ');
  return {
    prompt: {
      text: `${k.firm} makes x₁ ${k.goods[0]} and x₂ ${k.goods[1]} a week:\n${modelLines(m, k.hours.map((v) => `${v} hours`))}\nZ is the contribution in rupees after the usual wages. The last simplex table is shown.\n\n(a) State the best plan and the shadow price of each kind of hour. Write the dual, and use it to prove that the plan is the best one. (5 marks)\n(b) For which ${hour(i)} hours in all does their shadow price hold? (3 marks)\n(c) The staff offer up to ${offer} further ${hour(i)} hours at ${inr(rate)} an hour on top of the usual wage. How many should the firm take, and what does it gain? (3 marks)\n(d) A new ${k.fresh} would take ${h[0]} ${k.hours[0]}, ${h[1]} ${k.hours[1]} and ${h[2]} ${k.hours[2]} ${h[2] === 1 ? 'hour' : 'hours'} and bring a contribution of ${inr(c)}. Should it be added to the present plan? Close with one advice on (c) and (d). (3 marks)`,
      tables: [lastTable(g)],
    },
    conventions: [INDEX, 's₁, s₂ and s₃ are the slacks of the three kinds of hours, in the order of the limits.', 'Quantities may be fractions. Answer (d) for the present hours.'],
    checkpoints: [
      rupeeCheck('y', `Shadow price of a ${hour(i)} hour`, y, 'Look under the slack of these hours in the last row, and turn the sign.'),
      plainCheck('low', `Lowest ${hour(i)} hours for which it holds`, low, 'Let the hours change by d, and find the first quantity that falls to nil as hours are lost.'),
      plainCheck('high', `Highest ${hour(i)} hours for which it holds`, high, 'Now find the first quantity that falls to nil as hours are gained.'),
      plainCheck('take', `Further ${hour(i)} hours to take`, up, 'Go as far as an hour brings more than the extra pay.', (o) => (o.high ?? 0) - b),
      rupeeCheck('net', 'Net gain from these hours a week', net, 'Hours times the shadow price less the extra pay.', (o) => (o.take ?? 0) * ((o.y ?? 0) - rate)),
      rupeeCheck('worth', `Worth of the hours of one ${k.fresh}`, worth, 'Value each kind of hour at its shadow price, and add.', (o) => at(h, i) * (o.y ?? 0) + others),
    ],
    answer: [
      {
        text: `**(a) Plan, prices and proof**\nBest plan: **${num(x1)} ${k.goods[0]} and ${num(x2)} ${k.goods[1]}**, with Z = ${inr(z)}\nShadow prices, from the last row with the sign turned:\n${k.hours.map((v, r) => `- ${v}: **${inr(at(p, r))}** an hour${r === idle ? `, as ${left(n0(at(g.table.rhs, g.table.basis.indexOf(slackCol(g, r)))))} left over` : ''}`).join('\n')}\n\n**The dual:** Minimise W = ${m.needs.map((n, r) => `${num(n.rhs)}${at(Y, r)}`).join(' + ')}, with\n${dualLines(m)}\ny₁, y₂, y₃ ≥ 0`,
      },
      {
        text: `**Proof.** The prices keep both lines of the dual:\n${line(0)} = ${at(m.worth, 0)}\n${line(1)} = ${at(m.worth, 1)}\nW = ${m.needs.map((n, r) => `${num(n.rhs)} × ${at(p, r)}`).join(' + ')} = **${inr(z)}** = Z\nNo plan can earn more than W at allowed prices. This plan reaches it, so it is the best one.`,
      },
      {
        text: `**(b) Range of the ${hour(i)} hours**\nLet them change by d. The quantities become:\n${move}\nNone may fall below nil. So d lies from −${num(ends.down)} to ${num(up)}, and the price of ${inr(y)} holds **from ${num(low)} to ${num(high)} hours**.`,
      },
      {
        text: `**(c) The offer of hours**\nWithin the range, an hour brings ${inr(y)} and costs ${inr(rate)} on top. After ${num(up)} hours, it brings ${next === 0 ? 'nothing' : `only ${inr(next)}`}. So the firm takes **${num(up)} hours** and not all ${offer}.\nNet gain: ${num(up)} × (${y} − ${rate}) = **${inr(net)}** a week`,
      },
      {
        text: `**(d) The new ${k.fresh}**\nIts hours are worth ${h.map((v, r) => `${v} × ${at(p, r)}`).join(' + ')} = **${inr(worth)}** in the present plan. It brings ${inr(c)}, which is ${inr(gap)} ${add ? 'more' : 'less'}.\n\n**Advice:** take ${num(up)} of the ${hour(i)} hours, and ${add ? `add the ${k.fresh}. Each one raises Z by ${inr(gap)} at first` : `leave the ${k.fresh} out, unless its contribution rises by more than ${inr(gap)}`}. The two steps change the same table, so the firm should solve the problem again before it does both. At the end of the range the hours have another price, and the worth of the ${k.fresh} moves with it.`,
      },
    ],
    guide: [
      step(1, `Plan read off, with all three shadow prices and ${inr(z)}`),
      step(0.5, 'Dual written with one price for each kind of hour and one line for each product'),
      step(1, 'Prices put into both lines and into W, and the equal values named as the proof'),
      step(1, 'All three quantities written with d, from the column of the slack'),
      step(0.5, `Range from ${num(low)} to ${num(high)} hours`),
      step(1, `${num(up)} hours taken, not ${offer}, as the price ends there`),
      step(0.5, `Net gain of ${inr(net)}`),
      step(1, `Hours of the ${k.fresh} worth ${inr(worth)}, set against ${inr(c)}`),
      step(0.5, 'Clear advice, with the warning that the two steps belong together'),
    ],
    watch: [
      'The sign under a slack is that of an hour set aside. An hour more works the other way.',
      `Do not multiply the price by all ${offer} hours. Test first how far it holds.`,
      'Z is after the usual wages. So the shadow price is compared with the extra pay only.',
      `A contribution of ${inr(c)} above nil is not enough. The ${k.fresh} must beat the goods that use its hours now.`,
    ],
  };
}
const left = (n: number): string => `${num(n)} ${n === 1 ? 'hour is' : 'hours are'}`;
const dualLines = (m: Model): string => [0, 1].map((j) => `${worthRow(m.needs.map((n) => at(n.takes, j)))} ≥ ${at(m.worth, j)}`).join('\n');

function verify(s: DeskSheet): boolean {
  const m = readModel(s.prompt.text.split('\n\n')[0] as string);
  const names = [...s.prompt.text.matchAll(/\((\S+) hours\)/g)].map((h) => h[1]);
  const i = names.indexOf(/For which (\S+) hours in all/.exec(s.prompt.text)?.[1]);
  const z = (r: number, by: number) => bestByPlans({ ...m, needs: m.needs.map((n, q) => (q === r ? { ...n, rhs: n.rhs + by } : n)) });
  const base = z(0, 0);
  const p = [0, 1, 2].map((r) => Math.round((z(r, 0.01) - base) * 100));
  const y = at(p, i);
  let [lo, hi] = [0, 0];
  while (Math.abs(z(i, hi + 1) - z(i, hi) - y) < 1e-4) hi += 1;
  while (at(m.needs, i).rhs + lo > 1 && Math.abs(z(i, lo) - z(i, lo - 1) - y) < 1e-4) lo -= 1;
  const [offer, rate, c] = [grab(s, /up to (\d+) further/), grab(s, /hours at ₹ ([\d,]+) an hour on top/), grab(s, /bring a contribution of ₹ ([\d,]+)/)] as [number, number, number];
  let best = { e: 0, v: 0 };
  for (let e = 1; e <= offer; e++) { const v = z(i, e) - base - e * rate; if (v > best.v + 1e-4) best = { e, v }; }
  const h = (/take (\d+) \S+, (\d+) \S+ and (\d+) /.exec(s.prompt.text) ?? []).slice(1).map(Number);
  const worth = h.reduce((t, v, r) => t + v * at(p, r), 0);
  const adds = /, and add the /.test(s.answer.at(-1)?.text ?? '');
  const b = at(m.needs, i).rhs;
  return adds === c > worth && s.answer.some((a) => a.text.includes(`${at(S, i)}`) || a.text.includes('× d')) && agrees(s, { y, low: b + lo, high: b + hi, take: best.e, net: Math.round(best.v), worth });
}

export const offerUnit = unitsFor('N03')(1, 'What a last table is worth', 'Plan, prices and proof by the dual, the range of a price, an offer of extra hours, and a new product', { build: drawUntil(build, 400), verify });
