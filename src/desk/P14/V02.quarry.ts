/** V02.d2: a quarry with two rates of return, a closing cost, and a fee that takes this cost away. */
import { npvAt } from '@/engine/investment/rates';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, grab, near, patient, sign, signed, size, tidy } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Aravalli Stone', what: 'a quarry', end: 'fill the pit and plant trees' },
  { firm: 'Tapti Sands', what: 'a sand pit', end: 'make the river bank safe' },
  { firm: 'Koyna Clay', what: 'a clay pit', end: 'turn the pit into a pond' },
  { firm: 'Satpura Marble', what: 'a marble quarry', end: 'clear the rubble and plant grass' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const [l, h] = [rng.pick([12, 14, 15]), rng.pick([30, 40, 50, 60])];
  const k = rng.pick([l - 5, l - 4, l + 4, l + 6, l + 8].filter((x) => x < h));
  const cost = rng.step(20, 100, 5) * 1_00_000;
  const x = tidy((cost * (200 + l + h)) / 100);
  const y = tidy((cost * (100 + l) * (100 + h)) / 10_000);
  const g = 1 + k / 100;
  const late = near(y / g ** 2);
  const now = cost + late;
  const end = near(x * g);
  const npv = near(end / g ** 2 - now);
  const fee = Math.round((late * rng.pick([0.92, 0.95, 1.04, 1.07])) / 10_000) * 10_000;
  const alone = near(x / g) - cost - fee;
  if (Math.abs(npv) < 10_000 || Math.abs(alone) < 10_000 || Math.abs(fee - late) < 20_000 || k === l) return null;
  const take = fee < late;
  const the = c.what.replace(/^a /, 'the ');
  const go = Math.max(npv, alone) > 0;
  const rate = toDecimals((Math.sqrt(end / now) - 1) * 100, 1);
  const zero = -cost + x - y;
  const power = (r: number) => toDecimals((1 + r / 100) ** 2, 4);
  return {
    prompt: {
      text: `${c.firm} may open ${c.what}. It pays ${inr(cost)} today and earns ${inr(x)} at the end of year 1. By the end of year 2 it has to ${c.end}, at a cost of ${inr(y)}. The cost of capital is ${k}%, and free cash earns the same rate.\n\nThe computer of the firm shows an IRR of ${l}%. A consultant finds an IRR of ${h}%. The two quarrel about which of them is right.\n\n(a) Show that both are right. Why can this happen?\n(b) For which costs of capital does the plan pay? Find its net present value at ${k}%.\n(c) Find the modified IRR at ${k}%, and compare it with the cost of capital.\n(d) A specialist firm would take over the work of year 2 for a fee of ${inr(fee)}, paid today. What is the highest fee that ${c.firm} should pay?\n(e) What do you advise on the plan and on the fee?`,
    },
    conventions: ['Ignore tax.', 'Divide by powers of (1 + rate). Do not round these powers. Work to the nearest rupee.'],
    checkpoints: [
      amount('most', 'Highest fee worth paying', late, 'What is the later payment worth today?'),
      amount('now', 'All payments in money of today', now, 'Outlay and later payment, both on the day of today.', (own) => cost + (own.most ?? 0)),
      amount('end', 'Final sum at the end of year 2', end, 'The receipt of year 1 is at work for one year.'),
      amount('npv', `Net present value at ${k}%, without its sign`, Math.abs(npv), 'Bring the final sum to today and take all payments off.', (own) => Math.sign(npv) * near((own.end ?? 0) / g ** 2 - (own.now ?? 0)), 0.002),
      amount('alone', 'Net present value with the fee, without its sign', Math.abs(alone), 'With the fee, nothing is left for year 2.'),
    ],
    answer: [
      { text: `**(a) Both are right**\nAt ${l}%: ${num(x)} ÷ ${toDecimals(1 + l / 100, 2)} − ${num(y)} ÷ ${power(l)} = ${num(near(x / (1 + l / 100)))} − ${num(near(y / (1 + l / 100) ** 2))} = ${inr(cost)}, just the outlay.\nAt ${h}%: ${num(x)} ÷ ${toDecimals(1 + h / 100, 2)} − ${num(y)} ÷ ${power(h)} = ${num(near(x / (1 + h / 100)))} − ${num(near(y / (1 + h / 100) ** 2))} = ${inr(cost)} again.\nThe flows run minus, plus, minus. They change sign twice, so there can be up to two rates.` },
      { text: `**(b) When it pays**\nAt 0% the net present value is ${num(x)} − ${num(cost)} − ${num(y)} = ${signed(zero)}. So it is negative below ${l}%, positive between ${l}% and ${h}%, and negative above ${h}%.\nAt ${k}%: the later payment is worth ${num(y)} ÷ ${power(k)} = **${inr(late)}** today. With the outlay, all payments come to **${inr(now)}**. The receipt is worth ${num(x)} ÷ ${toDecimals(g, 2)} = ${inr(near(x / g))}.\nNet present value: **${signed(npv)}**.` },
      { text: `**(c) Modified IRR**\nFinal sum: ${num(x)} × ${toDecimals(g, 2)} = **${inr(end)}**.\nModified IRR: √(${num(end)} ÷ ${num(now)}) − 1 = ${rate}%. It is a single rate and lies ${npv > 0 ? 'above' : 'below'} ${k}%, so it says the same as the net present value.` },
      { text: `**(d) The fee**\nThe fee replaces a payment that is worth ${inr(late)} today. More than this should not be paid. The specialist asks for ${inr(fee)}, which is ${inr(Math.abs(late - fee))} ${take ? 'less' : 'more'}.\nWith the fee, the net present value is ${num(near(x / g))} − ${num(cost)} − ${num(fee)} = **${signed(alone)}**.` },
      {
        text: [
          '**(e) Advice**',
          go
            ? `**Open ${the}${take ? ' and pay the fee' : ', but do the closing work without the specialist'}.** The gain in money of today is ${inr(Math.max(npv, alone))}.${npv < 0 ? ' Without the fee the plan would lose money.' : ''}`
            : `**Do not open ${the}.** Even in the better of the two ways it loses ${inr(-Math.max(npv, alone))} in money of today.`,
          `The two rates of ${l}% and ${h}% should not be used at all. ${k < l ? `The cost of capital lies below both, and an IRR above the cost of capital looks like a good sign. Here it is the wrong sign: at a low rate the late payment weighs most.` : 'Neither is the return of the plan, and their average is no return either.'}`,
          `One risk is outside the figures: the closing cost of ${inr(y)} is an estimate, and rules on land may become stricter.${take ? ' The fee would pass this risk on.' : alone < npv ? ' Whether the specialist would carry this risk is worth a question, as it may be worth a part of the higher price.' : ''}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Net present value shown to be nil at ${l}% and at ${h}%, with two changes of sign as the reason`),
      step(1, `The plan pays only between ${l}% and ${h}%, tested at one easy rate`),
      step(1, `Net present value at ${k}%: ${size(npv)}, ${sign(npv)}`),
      step(1, `Modified IRR of ${rate}% from ${inr(end)} and ${inr(now)}`),
      step(1, `Highest fee of ${inr(late)}`),
      step(1, `Net present value with the fee: ${size(alone)}, ${sign(alone)}`),
      step(1, `Clear advice on the plan and on the fee, with the closing cost named as the main risk`),
    ],
    watch: [
      'Do not choose the more pleasant of two rates. Neither of them is the return.',
      'In the modified IRR the later payment joins the outlay. It is not taken off the receipt of year 1.',
      'The highest fee does not depend on whether the whole plan pays.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [cost, x, y, k, l, h, fee] = [/pays ₹ ([\d,]+) today/, /earns ₹ ([\d,]+) at the end/, /at a cost of ₹ ([\d,]+)\./, /capital is (\d+)%/, /shows an IRR of (\d+)%/, /finds an IRR of (\d+)%/, /fee of ₹ ([\d,]+)/].map((r) => grab(s, r)) as [number, number, number, number, number, number, number];
  const flows = [-cost, x, -y];
  if ([l, h].some((r) => Math.abs(npvAt(flows, r)) > 0.01)) return false;
  const npv = npvAt(flows, k);
  const paid = npvAt([-cost - fee, x], k);
  const t = s.answer[4]?.text ?? '';
  const most = npvAt([0, 0, y], k);
  return (npv > 0) === (k > l && k < h) && t.includes(Math.max(npv, paid) > 0 ? '**Open' : '**Do not open')
    && (Math.max(npv, paid) <= 0 || t.includes('pay the fee') === fee < most)
    && Math.abs(npv - paid - (fee - most)) < 0.01
    && agrees(s, { most: near(most), now: near(cost + most), end: near((x * (100 + k)) / 100), npv: Math.abs(near(near((x * (100 + k)) / 100) / (1 + k / 100) ** 2 - near(cost + most))), alone: Math.abs(near(paid)) });
}

export const quarryUnit = unitsFor('V02')(2, 'Two rates of return for one quarry', 'Both rates shown, the range in which the plan pays, modified IRR, the highest fee for the closing work, and advice', { build: patient(build, 300), verify });
