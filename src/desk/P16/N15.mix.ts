/** N15.d4: the cheapest mix of machine hours and handwork for a given output, the cost of one more piece, and whether a change pays within the contract. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { WORKS, drawUntil, expr, fnIn, grab, peak, plainCheck, rupeeCheck, whole } from './N15.kit';

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(WORKS);
  const change = rng.bool();
  const [u, v] = rng.pick([[2, 1], [1, 2], [3, 1], [1, 3], [3, 2], [2, 3], [4, 3], [3, 4]] as const);
  const [t, z, k] = [rng.pick([10, 15, 20, 25, 30, 40, 50]), rng.int(4, 40), rng.int(2, 6)];
  const [w, r] = [t * v * v, t * u * u];
  const [x, y] = [z * u * u, z * v * v];
  const Q = k * z * u * v;
  const best = 2 * w * x;
  const [i, j] = rng.pick([[2, 1], [1, 2], [3, 2], [2, 3], [3, 1], [1, 3], [4, 3], [3, 4]] as const);
  const [x0, y0] = [(x * i) / j, (y * j) / i];
  const now = w * x0 + r * y0;
  const worth = best / Q;
  if (w > 500 || r > 500 || w < 30 || r < 30 || Q > 900 || !whole(x0, y0, worth) || x0 === y0 || worth < 10 || Math.min(x, y, x0, y0) < 8 || Math.max(x, y, x0, y0) > 600) return null;
  const saving = now - best;
  const N = rng.pick([12, 16, 20, 26, 30]);
  const once = 500 * Math.round((saving * N * (change ? rng.int(40, 80) : rng.int(115, 150))) / 50000);
  const net = saving * N - once;
  if (saving < 200 || once < 2000 || Math.abs(net) < 800) return null;
  const weeks = Math.floor(once / saving) + 1;
  const extra = 10 * Math.ceil(Q / 100);
  const [many, few] = i > j ? ['machine hours', 'handwork'] : ['handwork', 'machine hours'];
  const cost = (a: number, b: number) => inr(w * a + r * b);
  return {
    prompt: {
      text: `${g.firm} has a contract for ${num(Q)} ${g.what} a week, which runs for another ${N} weeks. With x machine hours and y hours of handwork a week, it can make **Q = ${expr([k, '√(xy)'])}** ${g.what}. A machine hour costs ${inr(w)}, an hour of handwork ${inr(r)}. At present the firm uses ${num(x0)} machine hours and ${num(y0)} hours of handwork a week.\n\n(a) Show that the present mix makes the ${num(Q)} ${g.what}. What does it cost a week?\n(b) Which mix makes the same output at the lowest cost? Find it with the Lagrange method.\n(c) What does one more of these ${g.what} cost at the best mix? Test whether this figure can also be used for ${extra} more a week.\n(d) Any change of the mix needs a new layout and training for ${inr(once)}, once only. The contract will not be renewed. Should the firm change the mix? Give your reasons.`,
    },
    conventions: ['Both kinds of hours are hired by the hour, in any number, at the same price for each hour. Hours that are not used are not paid.', 'Materials cost the same with every mix and are left out.'],
    checkpoints: [
      rupeeCheck('now', 'Cost of a week with the present mix', now, 'Hours times price, for both kinds.'),
      plainCheck('x', 'Best number of machine hours', x, 'The last rupee must bring the same output in both kinds of hours. With this function, both then cost the same in all.'),
      rupeeCheck('best', 'Lowest cost of a week', best, 'Work out the hours of handwork that belong to your machine hours.', (own) => w * (own.x ?? 0) + (r * (Q / k) ** 2) / (own.x ?? 1)),
      plainCheck('worth', 'Cost of one more piece at the best mix, in rupees', worth, 'The multiplier: here the lowest cost for each piece.', (own) => (own.best ?? 0) / Q),
      rupeeCheck('net', `What the change brings or costs in all over ${N} weeks, without a sign`, Math.abs(net), 'The savings of all weeks against the one-off cost.', (own) => Math.abs(((own.now ?? 0) - (own.best ?? 0)) * N - once)),
    ],
    answer: [
      { text: `**(a) The present mix**\nQ = ${k} × √(${num(x0)} × ${num(y0)}) = ${k} × ${num(Q / k)} = ${num(Q)}\nCost: ${num(x0)} × ${inr(w)} + ${num(y0)} × ${inr(r)} = ${inr(w * x0)} + ${inr(r * y0)} = **${inr(now)}** a week` },
      { text: `**(b) The cheapest mix**\nL = ${expr([w, 'x'], [r, 'y'])} + λ(${num(Q)} − ${k}√(xy))\nSlopes of Q: for x it is Q ÷ 2x, for y it is Q ÷ 2y.\nSlope of L for x: ${w} = λQ ÷ 2x. Slope of L for y: ${r} = λQ ÷ 2y.\nSo ${expr([w, 'x'])} = ${expr([r, 'y'])}: the firm must spend the same money on both kinds of hours.\nThe output needs xy = (${num(Q)} ÷ ${k})² = ${num((Q / k) ** 2)}. With y = ${w}x ÷ ${r}: x² = ${num((Q / k) ** 2)} × ${r} ÷ ${w} = ${num(x * x)}.\nThus **x = ${num(x)}** machine hours and **y = ${num(y)}** hours of handwork.\nCost: ${inr(w * x)} + ${inr(r * y)} = **${inr(best)}** a week, ${inr(saving)} less than now. The present mix holds too much of the ${many} and too little of the ${few}.\nTest: with y = ${num((Q / k) ** 2)} ÷ x, the cost is ${w}x + ${num(r * (Q / k) ** 2)} ÷ x. Its second derivative is above nil for every x, so this is the lowest cost.` },
      { text: `**(c) One more piece**\nλ = 2 × ${w} × ${num(x)} ÷ ${num(Q)} = **${inr(worth)}**\nThis is the cost of one more piece. For ${num(Q + extra)} pieces, all hours grow in proportion, and the lowest cost is ${num(Q + extra)} × ${inr(worth)} = ${inr(worth * (Q + extra))}. The ${extra} pieces add ${inr(worth * extra)}, which is ${extra} times the multiplier. So here it also holds for a larger step.\nThe reason: with this function, twice the hours make twice the output. Where each further hour brings less, the multiplier would rise with output.` },
      {
        text: '**(d) To change or not**',
        tables: [{ head: ['Mix', 'Machine hours', 'Handwork', 'Cost of a week', `Cost of ${N} weeks`, 'One-off cost', 'Together'], rows: [['Present', num(x0), num(y0), cost(x0, y0), inr(now * N), '0', inr(now * N)], ['Best', num(x), num(y), cost(x, y), inr(best * N), inr(once), inr(best * N + once)]] }],
      },
      { text: `Savings: ${N} × ${inr(saving)} = ${inr(saving * N)}. One-off cost: ${inr(once)}.\n${net > 0 ? `**Advice:** change the mix, and do it at once. The firm gains **${inr(net)}** over the contract. The outlay is back after ${weeks} weeks. Each week of delay costs ${inr(saving)}.` : `**Advice:** keep the present mix. The change would cost the firm **${inr(-net)}** more than it saves. It would need at least ${weeks} weeks to pay, and only ${N} are left. If the contract were renewed after all, the question should be asked again.`}\nA better mix alone is no reason to change. It must earn its one-off cost while the contract runs.` },
    ],
    guide: [
      step(1, `Present output of ${num(Q)} and a cost of ${inr(now)}`),
      step(1, 'Lagrange function with both slopes: the same money for both kinds of hours'),
      step(1, `Best mix: ${num(x)} machine hours and ${num(y)} hours of handwork`),
      step(1, `Lowest cost of ${inr(best)}, a saving of ${inr(saving)} a week`),
      step(1, `Multiplier of ${inr(worth)} a piece`),
      step(1, 'Test of the multiplier for a larger output, with the reason why it holds here'),
      step(1, `Savings of ${inr(saving * N)} against ${inr(once)}, and the advice`),
    ],
    watch: [
      'The best mix has the same money in both kinds of hours, not the same number of hours.',
      'Keep the output fixed while you compare costs. A cheaper mix with fewer pieces proves nothing.',
      'The saving comes each week, the one-off cost only once. Bring both to the whole contract.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = fnIn(s, 'Q');
  const [Q, N] = [grab(s, /contract for ([\d,]+)/), grab(s, /another (\d+) weeks/)];
  const [w, r] = [grab(s, /machine hour costs ₹ ([\d,]+)/), grab(s, /hour of handwork ₹ ([\d,]+)/)];
  const [x0, y0, once] = [grab(s, /uses ([\d,]+) machine/), grab(s, /and ([\d,]+) hours of handwork a week/), grab(s, /training for ₹ ([\d,]+)/)];
  if (Math.abs(f(x0, y0) - Q) > 1e-6) return false;
  const unit = f(1, 1);
  const cost = (x: number, out: number) => w * x + (r * (out / unit) ** 2) / x;
  const least = (out: number) => { const x = peak((n) => -cost(n, out), 1, 1500); return { x, cost: cost(x, out) }; };
  const best = least(Q);
  const now = w * x0 + r * y0;
  return agrees(s, { now, x: Math.round(best.x), best: Math.round(best.cost), worth: Math.round((least(Q + 1).cost - least(Q - 1).cost) / 2), net: Math.abs((now - Math.round(best.cost)) * N - once) });
}
export const mixUnit = unitsFor('N15')(4, 'Machine hours or handwork for a contract', 'The cheapest mix for a given output, the cost of one more piece, and whether a change of the mix pays before the contract ends', { build: drawUntil(build, 2000), verify });
