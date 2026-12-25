/** N14.d3: a duty on each unit or a licence fee. Best output before and after, who bears the duty, what the state really gets, and the choice of the firm. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { DEAREST, drawUntil, expr, fig, fnOf, grab, pickMade, plainCheck, rupeeCheck, peak } from './N14.kit';

function build(rng: Rng): DeskSheet | null {
  const g = pickMade(rng);
  const [B, d] = [rng.int(1, 4), rng.int(1, 4)];
  const [x0, j] = [rng.step(40, 120, 5), rng.int(4, 16)];
  const x1 = x0 - j;
  const t = 2 * (B + d) * j;
  const c = rng.step(60, 400, 20);
  const A = c + 2 * (B + d) * x0;
  const F = 500 * Math.round(((B + d) * x0 * x0 * rng.int(20, 45)) / 50000);
  const price = (x: number) => A - B * x;
  const P = (x: number, duty = 0) => x * price(x) - (F + c * x + d * x * x) - duty * x;
  const [now, duty] = [P(x0), P(x1, t)];
  const loss = now - duty;
  const tax = t * x1;
  // The fee may cost the firm more or less than the duty does.
  const fee = 100 * Math.round((loss * (rng.bool() ? rng.int(80, 95) : rng.int(106, 125))) / 10000);
  const lic = now - fee;
  const gap = Math.abs(lic - duty);
  if (!clean(now, duty, tax) || F < 1000 || gap < 200 || lic < 1000 || duty < 1000 || t < 16 || t >= c || price(x1) > DEAREST || Math.abs(fee - tax) < 100 || Math.abs(fee - t * x0) < 100) return null;
  const good = lic > duty;
  const rise = B * j;
  return {
    prompt: {
      text: `${g.firm} is the only maker of a kind of ${g.one}. If it sells x ${g.many} a month, the price is **p = ${expr([A, ''], [-B, 'x'])}** and the total cost is **C = ${expr([F, ''], [c, 'x'], [d, 'x²'])}**, both in rupees. The state wants money from the maker and lets it choose between two forms for the next year:\n- a duty of ${inr(t)} on each ${g.one} that is sold\n- a licence fee of ${inr(fee)} a month, whatever the output\n\n(a) Find the best output, the price and the profit of a month before any payment to the state.\n(b) Find them again with the duty. How much of the ${inr(t)} do the buyers bear, and how much falls on the firm? Why is the price not raised by the whole duty?\n(c) An official expects ${inr(t * x0)} a month from the duty. How has this figure been found, and what will the state really get?\n(d) What do the best output and the price become with the licence fee? Which form should the firm choose, and what would you say to a manager who wants to add the fee to the price?`,
    },
    conventions: ['The firm wants the highest profit. It goes on working in both cases.', 'Demand and cost stay as they are during the year.'],
    checkpoints: [
      plainCheck('x0', 'Best output before any payment to the state', x0, 'Marginal revenue equals marginal cost.'),
      rupeeCheck('now', 'Profit of a month before any payment to the state', now, 'Sales value less total cost at this output.', (own) => P(own.x0 ?? 0), 1),
      plainCheck('x1', 'Best output with the duty', x1, 'The duty is added to marginal cost.'),
      rupeeCheck('duty', 'Profit of a month with the duty', duty, 'Take the duty off for each unit sold.', (own) => P(own.x1 ?? 0, t), 1),
      rupeeCheck('tax', 'Money that the state gets from the duty in a month', tax, 'Which output will the firm choose with the duty?', (own) => t * (own.x1 ?? 0), 1),
      rupeeCheck('gap', 'Gap in monthly profit between the two forms, without a sign', gap, 'The fee does not move the best output.', (own) => Math.abs((own.now ?? 0) - fee - (own.duty ?? 0)), 1),
    ],
    answer: [
      { text: `**(a) Before any payment**\nMR = ${expr([A, ''], [-2 * B, 'x'])} and MC = ${expr([c, ''], [2 * d, 'x'])}. They are equal at x = ${fig(A - c)} ÷ ${2 * (B + d)} = **${x0}**.\nThe second derivative of profit is −${2 * (B + d)}, so this is a top.\nPrice: ${fig(A)} − ${B} × ${x0} = **${inr(price(x0))}**\nProfit: ${inr(x0 * price(x0))} − ${inr(x0 * price(x0) - now)} = **${inr(now)}**` },
      { text: `**(b) With the duty**\nMC with the duty: ${expr([c + t, ''], [2 * d, 'x'])}. So x = ${fig(A - c - t)} ÷ ${2 * (B + d)} = **${x1}**.\nPrice: **${inr(price(x1))}**. Profit after duty: **${inr(duty)}**\nBuyers bear ${inr(price(x1))} − ${inr(price(x0))} = **${inr(rise)}** of the ${inr(t)}. The other ${inr(t - rise)} fall on the firm for each ${g.one}. If the whole duty were added, too many buyers would leave. The firm stops where a further ${g.one} no longer pays. As output falls by ${j}, marginal cost falls too, and this takes up a part of the duty.` },
      { text: `**(c) What the state gets**\nThe official has multiplied ${inr(t)} by the present output of ${x0} and found ${inr(t * x0)}. But the firm will sell only ${x1}. The state gets ${inr(t)} × ${x1} = **${inr(tax)}**, which is ${inr(t * j)} less.` },
      { text: `**(d) The choice**\nThe fee is a fixed sum. Its slope is nil, so MR = MC still gives ${x0} ${g.many} at ${inr(price(x0))}. Only the profit falls.`, tables: [{ caption: 'A month in ₹', head: ['Item', 'Duty', 'Licence fee'], rows: [['Output', String(x1), String(x0)], ['Price', num(price(x1)), num(price(x0))], ['Paid to the state', num(tax), num(fee)], ['**Profit of the firm**', `**${num(duty)}**`, `**${num(lic)}**`]] }] },
      { text: `**Advice:** choose the ${good ? 'licence fee' : 'duty'}. It leaves ${inr(gap)} a month more. ${good
        ? `The duty costs the firm ${inr(loss)} a month: the ${inr(tax)} paid to the state, and ${inr(loss - tax)} of profit that is lost because output is no longer the best one.${fee > tax ? ` So the fee is better, although the firm pays the state ${inr(fee - tax)} more.` : ''}`
        : `The duty costs the firm ${inr(loss)} a month: the ${inr(tax)} paid to the state, and ${inr(loss - tax)} of profit that is lost because output is no longer the best one. The fee of ${inr(fee)} is higher than both together. It would be the better form only below ${inr(loss)}.`}\n**To the manager:** the price of ${inr(price(x0))} is already the one with the highest profit. If the fee is added to the price, some buyers leave, and the firm loses more than it gains. A sum that does not change with output is no reason to change output or price. ${good ? 'If demand turns out much lower than expected, look again: the fee is due even then, while the duty falls with the sales.' : 'A further point for the duty: if sales turn out lower than expected, it falls with them, while the fee does not.'}` },
    ],
    guide: [
      step(1, `Best output of ${x0} at ${inr(price(x0))}, with the second test`),
      step(0.5, `Profit of ${inr(now)}`),
      step(1, `With the duty: ${x1} at ${inr(price(x1))}`),
      step(0.5, `Profit of ${inr(duty)} after the duty`),
      step(1, `Buyers bear ${inr(rise)}, the firm ${inr(t - rise)}, with the reason`),
      step(1, `The state gets ${inr(tax)} and not ${inr(t * x0)}`),
      step(1, 'The fee moves neither output nor price, with the answer to the manager'),
      step(1, `Choice of the ${good ? 'licence fee' : 'duty'}, better by ${inr(gap)} a month`),
    ],
    watch: [
      'The duty comes with each unit and joins marginal cost. The fee does not.',
      'Work out the money of the state with the new output and not with the old one.',
      'Do not compare the fee with the duty paid. Compare the two profits of the firm.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, C] = [fnOf(s, 'p'), fnOf(s, 'C')];
  const [t, fee] = [grab(s, /duty of ₹ ([\d,]+)/), grab(s, /licence fee of ₹ ([\d,]+)/)];
  const P = (x: number, duty = 0) => x * p(x) - C(x) - duty * x;
  // Whole numbers tried one by one.
  const top = (duty: number) => Array.from({ length: 300 }, (_, i) => i).reduce((a, x) => (P(x, duty) > P(a, duty) ? x : a), 0);
  const [x0, x1] = [top(0), top(t)];
  return Math.abs(peak((x) => P(x), 0, 300) - x0) < 1e-3
    && agrees(s, { x0, now: P(x0), x1, duty: P(x1, t), tax: t * x1, gap: Math.abs(P(x0) - fee - P(x1, t)) });
}
export const dutyUnit = unitsFor('N14')(3, 'A duty on each unit or a licence fee', 'Best output and price before and after a duty, who bears it, what the state really gets, and the form that the firm should choose', { build: drawUntil(build, 3000), verify });
