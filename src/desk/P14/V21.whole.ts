/** V21.d1: a whole question. Two bonds for a trust: worth at a wanted yield, yield by trial, a call that hangs over the dear one, and advice. */
import { annuityFactor, interpolatedRate, pvFactor } from '@/engine/finance/investment';
import { bondPrice, shortYield } from '@/engine/investment/bonds';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { amount, factorText, grab, near, patient } from './V01.kit';
import { BP, factorOf, inPoints, paise, pc, points, rateCheck } from './V21.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const TRUSTS = ['Aravind Library Trust', 'Sevagram Clinic Trust', 'Vanashree Nature Trust', 'Kalanidhi Music Trust', 'Shishu Vihar School Trust', 'Jaldhara Water Trust'] as const;
const FIRMS = [['Manas Paper', 'Rushikulya Foods'], ['Baitarani Motors', 'Doon Glass'], ['Tapti Chemicals', 'Palar Leather'], ['Kosi Cables', 'Vaigai Tyres'], ['Barak Tea', 'Mahi Ceramics']] as const;
const F = 1000;

function build(rng: Rng): DeskSheet | null {
  const trust = rng.pick(TRUSTS);
  const [fa, fb] = rng.pick(FIRMS);
  const r = rng.int(8, 11);
  const [na, nb, k] = [rng.int(4, 7), rng.int(9, 12), rng.int(2, 3)];
  const [ca, cb] = [(r - rng.int(1, 3)) * 10, (r + rng.int(2, 4)) * 10];
  const call = F + rng.pick([20, 30, 40, 50]);
  const worth = (c: number, back: number, rate: number, n: number) => bondPrice(c, back, rate, n, 3);
  const a = near(worth(ca, F, r, na));
  const [end, called] = [near(worth(cb, F, r, nb)), near(worth(cb, call, r, k))];
  const pa = near((a * rng.pick([0.94, 0.955, 0.97, 1.02, 1.035])) / 5) * 5;
  const pb = near((called + rng.pick([-45, -30, 20, 40, 60])) / 5) * 5;
  if (end - called < 30 || pb >= end - 10 || Math.abs(pa - a) < 8 || Math.abs(pb - called) < 8) return null;
  const other = pa < a ? r + 2 : r - 2;
  const second = worth(ca, F, other, na);
  const first = worth(ca, F, r, na);
  // The price lies well between the two worths, so nothing is guessed beyond the table.
  if (Math.abs(second - pa) < 8 || (second - pa) * (first - pa) > 0) return null;
  const ya = interpolatedRate(r, first - pa, other, second - pa);
  const toCall = shortYield(pb, cb, call, k);
  const [ga, gb] = [a - pa, called - pb];
  const best = Math.max(ga, gb);
  if (best < 12 || Math.abs(ga - gb) < 10 || Math.abs(toCall - r) < 0.3 || (toCall > r) !== (gb > 0)) return null;
  const takeA = ga > gb;
  const count = rng.step(400, 1_500, 100);
  const [buy, leave] = takeA ? ['A', 'B'] : ['B', 'A'];
  const left = Math.min(ga, gb);
  const three = (rate: number, n: number) => [factorText(annuityFactor(rate, n, 3)), factorText(pvFactor(rate, n, 3))];
  return {
    prompt: {
      text: `The ${trust} wants to put money into one of two bonds of equal safety, and asks for a yield of ${r}% a year on either. Each bond has a face value of ${inr(F)}, and a coupon has just been paid.\n\n**Bond A** (${fa}): coupon rate ${ca / 10}%, repaid at face value in ${na} years, price ${inr(pa)}.\n**Bond B** (${fb}): coupon rate ${cb / 10}%, repaid at face value in ${nb} years, price ${inr(pb)}. The issuer may call it on one date, in ${k} years, at ${inr(call)}. Like companies can borrow at ${r}% now.\n\n(a) What is bond A worth to the trust? Find its yield to maturity by interpolation between ${r}% and the rate in the table that fits.\n(b) What is bond B worth to the trust if it runs to its end, and what if it is called?\n(c) Find the yield to call of bond B by the short formula. Which of the two figures of (b) should the trust count on, and why?\n(d) The trust can buy ${num(count)} bonds of one kind. Which ones do you advise? By how much are they worth more than they cost? Name two points that the figures leave out.`,
      tables: [{ caption: 'Factors', head: ['Rate', ...[na, nb, k].flatMap((n) => [`₹ 1 a year for ${n} years`, `₹ 1 after ${n} years`])], rows: [r - 2, r, r + 2].map((x) => [`${x}%`, ...[na, nb, k].flatMap((n) => three(x, n))]) }],
    },
    conventions: [
      'Coupons are paid once a year. Ignore tax and costs of dealing.',
      'Round each worth to the nearest rupee, and each yield to two decimal places of a per cent. Interpolate with worths that are not rounded.',
      'Short formula: (coupon + gain or − loss ÷ years) ÷ average of price and sum received at the end.',
      BP,
    ],
    checkpoints: [
      amount('a', 'Worth of bond A', a, `Coupons and repayment, both at ${r}%.`),
      rateCheck('ya', 'Yield to maturity of bond A', ya, 'Is the worth above or below the price? This tells you on which side the yield lies.', (own) => points(r + ((other - r) * ((own.a ?? 0) - pa)) / ((own.a ?? 0) - second)), 4),
      amount('end', 'Worth of bond B if it runs to its end', end, `${nb} coupons and the face value.`),
      amount('call', 'Worth of bond B if it is called', called, 'Fewer coupons, but more than the face value at the end.'),
      rateCheck('toCall', 'Yield to call of bond B', toCall, 'The gain or loss is measured against the call price.'),
      amount('gain', `Worth less price, for ${num(count)} of the better bonds`, count * best, 'Take the careful figure for bond B.', (own) => count * Math.max((own.a ?? 0) - pa, Math.min(own.call ?? 0, own.end ?? 0) - pb)),
    ],
    answer: [
      {
        text: `**(a) Bond A**\nWorth at ${r}%: ${ca} × ${three(r, na)[0]} + 1,000 × ${three(r, na)[1]} = ${paise(first)}, or **${inr(a)}**.\nThe price of ${inr(pa)} is ${pa < a ? 'lower, so the yield is above' : 'higher, so the yield is below'} ${r}%. At ${other}% the bond is worth ${ca} × ${three(other, na)[0]} + 1,000 × ${three(other, na)[1]} = ${paise(second)}.\nYield = ${r}% ${pa < a ? '+' : '−'} (${pa < a ? `${paise(first)} − ${inr(pa)}` : `${inr(pa)} − ${paise(first)}`}) ÷ (${pa < a ? `${paise(first)} − ${paise(second)}` : `${paise(second)} − ${paise(first)}`}) × 2% = ${inPoints(ya)}.`,
      },
      {
        text: `**(b) Bond B at ${r}%**`,
        tables: [{
          head: ['Line (₹)', `Runs for ${nb} years`, `Called after ${k} years`],
          rows: [
            ['Coupons', `${cb} × ${three(r, nb)[0]}`, `${cb} × ${three(r, k)[0]}`],
            ['Last payment', `1,000 × ${three(r, nb)[1]}`, `${num(call)} × ${three(r, k)[1]}`],
            ['**Worth**', `**${num(end)}**`, `**${num(called)}**`],
          ],
        }],
      },
      {
        text: `**(c) Yield to call**\n(${cb} ${call >= pb ? '+' : '−'} ${Math.abs(call - pb)} ÷ ${k}) ÷ ((${num(pb)} + ${num(call)}) ÷ 2) = ${inPoints(toCall)}.\nThe trust should count on the lower figure of ${inr(called)}. The company pays ${cb / 10}% and could borrow at ${r}% now. If rates stay where they are, it will call the bond, as ${inr(call)} is far less than the ${cb / 10}% coupons and the repayment are worth. The holder has no say in it. The worth of ${inr(end)} is reached only if rates rise so far that a call no longer pays, and then all bonds are worth less.`,
      },
      {
        text: [
          '**(d) Advice**',
          `Bond A: ${num(a)} − ${num(pa)} = ${ga < 0 ? `−${num(-ga)}` : num(ga)}. Bond B: ${num(called)} − ${num(pb)} = ${gb < 0 ? `−${num(-gb)}` : num(gb)}.`,
          `**Buy bond ${buy}.** ${num(count)} bonds are worth ${num(count)} × ${num(best)} = **${inr(count * best)}** more than they cost. Bond ${leave} ${left > 0 ? `would also bring the wanted ${r}%, but it leaves less` : `does not bring the wanted ${r}% at its price`}.`,
          ...(!takeA ? [] : [`The higher coupon of bond B is no reason to buy it. ${gb < 0 ? `Whoever compares its price with ${inr(end)} takes it for a bargain, though its yield to call is only ${pc(toCall)}.` : 'Its worth is capped by the call.'}`]),
          'Not in the figures:',
          `- **Placing money again.** If bond B is called after ${k} years, the trust must find a new use at the rate of that day. With bond A this comes up only for the coupons.`,
          `- **When the trust needs its money.** A sale before the end brings the market price of that day, and a rise of yields would lower it. The trust should also check the rating of both companies, as equal safety is only assumed.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Bond A worth ${inr(a)} at ${r}%`),
      step(1, `Second value at ${other}%, and a yield to maturity of ${pc(ya)}`),
      step(1, `Bond B worth ${inr(end)} to its end and ${inr(called)} if called`),
      step(1, `Yield to call of ${pc(toCall)}, with the call price at the end`),
      step(1, 'Lower figure chosen for bond B, as the issuer decides and can borrow at a lower rate'),
      step(1, `Clear advice for bond ${buy}, with ${inr(count * best)} for all bonds`),
      step(1, 'Two points outside the figures, such as placing money again and an early sale'),
    ],
    watch: [
      'A price above face value with a call near at hand: test the call first.',
      'The gain or loss on a call is measured against the call price, and spread over the years until the call only.',
      'Compare worth and price, and not the coupon rates of the two bonds.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const [r, count] = [grab(s, /yield of (\d+)% a year on either/), grab(s, /can buy ([\d,]+) bonds/)];
  const a = /\*\*Bond A\*\*.*rate (\d+)%.* in (\d+) years, price ₹ ([\d,]+\d)/.exec(t);
  const b = /\*\*Bond B\*\*.*rate (\d+)%, repaid at face value in (\d+) years, price ₹ ([\d,]+\d)\..* in (\d+) years, at ₹ ([\d,]+\d)/.exec(t);
  const read = (m: RegExpExecArray | null, i: number) => Number((m?.[i] ?? '').replace(/,/g, ''));
  const [ca, na, pa] = [1, 2, 3].map((i) => read(a, i)) as [number, number, number];
  const [cb, nb, pb, k, call] = [1, 2, 3, 4, 5].map((i) => read(b, i)) as [number, number, number, number, number];
  const f = (rate: number, n: number) => [factorOf(s, rate, `₹ 1 a year for ${n} years`), factorOf(s, rate, `₹ 1 after ${n} years`)] as [number, number];
  // Worth as face value and the gap between coupon and yield would also do; here the printed factors are used straight.
  const value = (rate: number, c: number, back: number, n: number) => 10 * c * f(rate, n)[0] + back * f(rate, n)[1];
  const exact = value(r, ca, F, na);
  const side = exact > pa ? r + 2 : r - 2;
  const other = value(side, ca, F, na);
  const ya = side + ((pa - other) / (exact - other)) * (r - side);
  const [end, called] = [near(value(r, cb, F, nb)), near(value(r, cb, call, k))];
  const toCall = ((20 * cb + (2 * (call - pb)) / k) / (pb + call)) * 100;
  const [ga, gb] = [near(exact) - pa, Math.min(end, called) - pb];
  return (s.answer[3]?.text ?? '').includes(`**Buy bond ${ga > gb ? 'A' : 'B'}.**`) && called < end
    && agrees(s, { a: near(exact), ya: points(ya), end, call: called, toCall: points(toCall), gain: count * Math.max(ga, gb) });
}

export const wholeUnit = wholeQuestion(unitsFor('V21')(1, 'Two bonds, and a call over one of them', 'Worth at a wanted yield, yield to maturity by interpolation, worth and yield if a bond is called, and reasoned advice', { build: patient(build, 600), verify }));
