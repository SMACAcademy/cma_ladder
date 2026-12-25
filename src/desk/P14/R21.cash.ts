/** R21.d1: a chain of shops moves from cash to digital payments: cost of cash, cost afterwards, saving, a new fee on large payments, and the smallest digital share that pays. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, plainCheck, tidy } from '../P11/finance.kit';
import { patient } from '../P16/K16.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const FIRMS = ['Annapurna Provisions', 'Suvarna Garments', 'Kaveri Hardware', 'Meghdoot Stationers', 'Rasoi Kitchenware', 'Vanashree Plants'] as const;
const DAYS = 360;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const day = rng.step(3, 15, 1) * 100_000;
  const handling = rng.pick([0.4, 0.5, 0.6, 0.8]);
  const lag = rng.pick([2, 3]);
  const rate = rng.pick([9, 10, 12]);
  const loss = rng.step(40_000, 1_50_000, 10_000);
  const [upi, cards] = [rng.pick([40, 45, 50, 55]), rng.pick([15, 20, 25])];
  const cash = 100 - upi - cards;
  const cardFee = rng.pick([0.9, 1, 1.2, 1.5]);
  const machines = rng.step(60_000, 2_40_000, 20_000);
  const large = rng.pick([20, 25, 30, 40]);
  const upiFee = rng.pick([0.3, 0.4, 0.5]);
  const year = day * DAYS;
  const handle = tidy((year * handling) / 100);
  const way = tidy((day * lag * rate) / 100);
  const now = tidy(handle + way + loss);
  const rest = tidy((now * cash) / 100);
  const cardCost = tidy((year * cards * cardFee) / 10_000);
  const after = tidy(rest + cardCost + machines);
  const saving = tidy(now - after);
  const fee = tidy((year * upi * large * upiFee) / 1_000_000);
  const later = tidy(saving - fee);
  if (![handle, way, rest, cardCost, fee].every(Number.isInteger) || saving < 60_000 || saving > now * 0.6 || Math.abs(later) < 15_000 || (later < 0) !== rng.bool(0.35)) return null;
  const good = later > 0;
  return {
    prompt: {
      text: `${firm}, a chain of shops, sells for ${inr(day)} a day and so far takes cash only. Counting, guarding and carrying the cash costs ${handling}% of it. The money is in the bank ${lag} days after the sale, and the chain pays ${rate}% a year on its overdraft. Theft and false notes cost ${inr(loss)} a year.\n\nThe owner wants to accept digital payments. Customers would then pay ${upi}% of the sales by UPI and ${cards}% by card, and the rest in cash. Digital money is in the account on the same day. The shops pay no fee for UPI, but ${cardFee}% on payments by card. Devices, software and training cost ${inr(machines)} a year.\n\n(a) What does cash cost the chain in a year today?\n(b) What would all ways of payment cost after the change, and what is saved?\n(c) Suppose that a fee of ${upiFee}% on larger UPI payments is introduced later. ${large}% of the UPI sales are such payments. What is left of the saving?\n(d) Advise the owner. Name two effects that are missing in the figures.`,
    },
    conventions: [`Count ${DAYS} days in a year. All costs of cash, theft and false notes included, fall in line with the cash taken. The sales stay the same.`],
    checkpoints: [
      plainCheck('way', 'Interest on money on the way today (₹)', way, `${lag} days of sales are always on the way.`),
      plainCheck('now', 'Cost of cash in a year today (₹)', now, 'Handling on the sales of the year, interest, and losses.'),
      plainCheck('after', 'Cost of all ways of payment after the change (₹)', after, `${cash}% of the old cost, the card fee, and the devices.`, (o) => tidy(((o.now ?? 0) * cash) / 100 + cardCost + machines)),
      plainCheck('saving', 'Saving in a year (₹)', saving, 'Cost today less cost after the change.', (o) => tidy((o.now ?? 0) - (o.after ?? 0))),
      plainCheck('fee', 'Later fee on UPI payments in a year (₹)', fee, 'Sales of the year × part paid by UPI × part of large payments × fee.'),
    ],
    answer: [
      { text: `**(a) Cost of cash today**\n- Handling: ${num(day)} × ${DAYS} × ${handling}% = ${inr(handle)}\n- Interest on ${lag} days of sales: ${num(day * lag)} × ${rate}% = **${inr(way)}**\n- Theft and false notes: ${inr(loss)}\n- Together: **${inr(now)}**` },
      { text: `**(b) After the change**\n- Cash that is left: ${num(now)} × ${cash}% = ${inr(rest)}\n- Card fees: ${num(year)} × ${cards}% × ${cardFee}% = ${inr(cardCost)}\n- UPI: no fee\n- Devices, software, training: ${inr(machines)}\n- Together: **${inr(after)}**\n\nSaving: ${num(now)} - ${num(after)} = **${inr(saving)}** a year` },
      { text: `**(c) With a fee on larger UPI payments**\n\n${num(year)} × ${upi}% × ${large}% × ${upiFee}% = **${inr(fee)}**\n\nLeft: ${num(saving)} - ${num(fee)} = **${later < 0 ? '−' : ''}${inr(Math.abs(later))}** a year. ${good ? 'The change still pays.' : 'The saving is gone.'}` },
      { text: `**(d) Advice**\n\nThe chain should accept digital payments. ${good ? 'They save money even with the later fee.' : `They save ${inr(saving)} a year as things stand. The later fee would turn this into a small loss, so the point has to be looked at again if it comes.`} Not in the figures are:\n- **Sales:** some customers carry no cash and would otherwise buy elsewhere.\n- **Records:** each sale leaves a trace. This helps against theft by staff, and with a bank loan.\n- **Risk:** on a day without network or power nobody can pay. So some cash has to remain possible.` },
    ],
    guide: [
      step(1, `Handling of cash: ${inr(handle)}`),
      step(1, `Interest on ${lag} days of sales: ${inr(way)}`),
      step(1, `Cost of cash today: ${inr(now)}`),
      step(1, `Card fees and the cash that is left`),
      step(1, `Cost after the change of ${inr(after)}, saving of ${inr(saving)}`),
      step(1, `Later fee of ${inr(fee)} taken off the saving`),
      step(1, 'Clear advice, with two effects outside the figures'),
    ],
    watch: [
      `Money on the way is ${lag} days of sales, once. Do not multiply it by ${DAYS}.`,
      'Cash does not vanish. The part that is left still costs money.',
      'The later fee falls on the larger UPI payments only.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [day, handling, lag, rate, loss, upi, cards, cardFee, machines, upiFee, large] = [/sells for ₹ ([\d,]+) a day/, /cash costs ([\d.]+)% of it/, /bank (\d) days after/, /pays (\d+)% a year/, /notes cost ₹ ([\d,]+)/, /pay (\d+)% of the sales by UPI/, /and (\d+)% by card/, /but ([\d.]+)% on payments/, /training cost ₹ ([\d,]+)/, /fee of ([\d.]+)% on larger/, /\. (\d+)% of the UPI sales/].map((re) => grab(s, re)) as [number, number, number, number, number, number, number, number, number, number, number];
  const year = day * 360;
  const way = (day * lag * rate) / 100;
  const now = (year / 100) * handling + way + loss;
  const kept = 1 - (upi + cards) / 100;
  const after = now * kept + ((year * cards) / 100) * (cardFee / 100) + machines;
  return s.guide.length === 7 && agrees(s, { way: tidy(way), now: tidy(now), after: tidy(after), saving: tidy(now - after), fee: tidy(((((year / 100) * upi) / 100) * large * upiFee) / 100) });
}

export const cashUnit = unitsFor('R21')(1, 'From cash to digital payments', 'What cash costs a chain of shops today, what digital payments cost, the saving, a later fee on large payments, and advice', { build: patient(build, 3000), verify });
