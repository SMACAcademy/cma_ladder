/** F08.d2: a treasury bill bought by its yield, sold before it falls due, and set against a bank deposit. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pickCompany, rupeeCheck, signed } from './F02.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const CR = 10_000_000;
const today = (face: number, y: number, days: number) => Math.round(face / (1 + (y * days) / 36_500));
const interest = (sum: number, rate: number, days: number) => Math.round((sum * rate * days) / 36_500);

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const days = rng.pick([182, 364]);
  const face = rng.int(4, 60) * CR;
  const y0 = rng.int(108, 140) / 20;
  const y1 = Number(toDecimals(y0 + rng.pick([-0.8, -0.6, -0.4, 0.4, 0.6, 0.8]), 2));
  const held = rng.int(6, 14) * 10;
  const left = days - held;
  const rate = rng.int(104, 130) / 20;
  const paid = today(face, y0, days);
  const end = face - paid;
  const sale = today(face, y1, left);
  const gain = sale - paid;
  const deposit = interest(paid, rate, held);
  if (left === held || gain <= 0.2 * deposit || Math.abs(gain - deposit) < 0.03 * deposit) return null;
  const yearly = (gain / paid) * (365 / held) * 100;
  const up = y1 > y0;
  return {
    prompt: {
      text: `${firm} has cash to spare and buys treasury bills with a face value of ${inr(face)}, which fall due in ${days} days. The price gives it a yield of ${y0}% a year.\nAfter ${held} days the cash is needed for a purchase, and the bills are sold. On this day the market asks for a yield of ${y1}% on such bills. A deposit with its bank for the same ${held} days would have brought ${rate}% a year.\n\n(a) How much does the company pay for the bills?\n(b) How much would it gain by keeping them to the end?\n(c) At which price does it sell them?\n(d) How much does it gain, in rupees and as a rate a year?\n(e) Would the deposit have been better, and by how much? Why does the rate in (d) differ from ${y0}%?`,
    },
    conventions: ['Use the actual number of days and a year of 365 days. All rates are simple yearly rates on the money laid out.', 'Round each sum to the nearest rupee, and the rate to two decimal places. Ignore tax and costs.'],
    checkpoints: [
      rupeeCheck('paid', 'Price paid for the bills', paid, 'Divide the face value by 1 + yield × days ÷ 365.'),
      rupeeCheck('end', 'Gain if held to the end', end, 'The bills are repaid at face value.', (o) => face - (o.paid ?? 0)),
      rupeeCheck('sale', 'Price of the sale', sale, `The buyer waits ${left} days and wants ${y1}%.`),
      rupeeCheck('gain', 'Gain on the sale', gain, 'Take what was paid off what was received.', (o) => (o.sale ?? 0) - (o.paid ?? 0)),
      rupeeCheck('deposit', 'Interest that a deposit would have brought', deposit, `The same sum for ${held} days.`, (o) => ((o.paid ?? 0) * rate * held) / 36_500),
    ],
    answer: [
      { text: `**(a) Price paid**\n${inr(face)} ÷ (1 + ${y0}% × ${days} ÷ 365) = **${inr(paid)}**` },
      { text: `**(b) Gain if held to the end**\n${inr(face)} − ${inr(paid)} = **${inr(end)}**` },
      { text: `**(c) Price of the sale**\nDays left: ${days} − ${held} = ${left}\n${inr(face)} ÷ (1 + ${y1}% × ${left} ÷ 365) = **${inr(sale)}**` },
      { text: `**(d) Gain**\n${inr(sale)} − ${inr(paid)} = **${inr(gain)}**\nRate a year: ${inr(gain)} ÷ ${inr(paid)} × 365 ÷ ${held} = **${toDecimals(yearly, 2)}%**` },
      { text: `**(e) Deposit, and the reason**\nInterest: ${inr(paid)} × ${rate}% × ${held} ÷ 365 = **${inr(deposit)}**\nDifference: ${inr(gain)} − ${inr(deposit)} = ${signed(gain - deposit)}. ${gain > deposit ? 'The bills were the better choice.' : 'The deposit would have been better.'}\nThe yield of ${y0}% is sure only for a buyer who holds the bills to the end. In the meantime market yields have ${up ? 'risen, which has lowered the price of the bills and the gain' : 'fallen, which has raised the price of the bills and the gain'}.` },
    ],
    guide: [
      step(0.5, `Yield for ${days} days of 365, added to 1`),
      step(1, `Price paid: ${inr(paid)}`),
      step(0.5, `Gain to the end: ${inr(end)}`),
      step(0.5, `Days left: ${num(left)}`),
      step(1, `Price of the sale: ${inr(sale)}`),
      step(0.5, `Gain on the sale: ${inr(gain)}`),
      step(1, `Rate a year: ${toDecimals(yearly, 2)}%`),
      step(1, `Interest of the deposit, ${inr(deposit)}, and the comparison`),
      step(1, `Reason: market yields have ${up ? 'risen and the price has fallen' : 'fallen and the price has risen'}`),
    ],
    watch: [
      'Do not take the yield off the face value. It is earned on the **price**.',
      `For the sale only the days that are **left** count, ${left} and not ${days}.`,
      'The rate in (d) rests on the days for which the bills were held.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [face, days, held] = [g(/face value of ₹ ([\d,]+\d)/), g(/due in (\d+) days/), g(/After (\d+) days/)];
  const [y0, y1, rate] = [g(/a yield of ([\d.]+)% a year/), g(/a yield of ([\d.]+)% on such/), g(/brought ([\d.]+)% a year/)];
  const [paid, sale] = [today(face, y0, days), today(face, y1, days - held)];
  return agrees(s, { paid, end: face - paid, sale, gain: sale - paid, deposit: interest(paid, rate, held) });
}

export const billUnit = unitsFor('F08')(2, 'A treasury bill sold before it falls due', 'Price from yield, sale at a new yield, the return for the days held, and a deposit beside it', { build, verify });
