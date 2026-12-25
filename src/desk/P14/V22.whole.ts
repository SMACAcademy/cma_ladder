/** V22.d1: a whole question. Duration and convexity of a coupon bond, three answers for a move of the yield, and a switch into a zero coupon bond. */
import { pvFactors } from '@/engine/finance/investment';
import { bondFlows } from '@/engine/investment/bonds';
import { changeOf } from '@/engine/investment/duration';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { Checkpoint, DeskSheet } from '../types';
import { amount, grab, near, patient, plainCheck } from './V01.kit';
import { cents, paise } from './V21.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const FUNDS = ['Udaan Pension Fund', 'Neelgiri Staff Fund', 'Sagarika Gratuity Fund', 'Himadri Provident Fund', 'Malwa Teachers’ Fund', 'Coromandel Welfare Fund'] as const;
const FIRMS = ['Rushikesh Papers', 'Bhogavati Foods', 'Tungabhadra Glass', 'Sharavathi Cables', 'Penganga Tyres', 'Suvarna Ceramics'] as const;
const two = (x: number) => paise(x).replace('₹ ', '');
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const HUNDREDTHS = 'Where a duration is asked for in hundredths of a year, 3.52 years is 352.';

function build(rng: Rng): DeskSheet | null {
  const [fund, firm] = [rng.pick(FUNDS), rng.pick(FIRMS)];
  const n = rng.int(4, 5);
  const y = rng.int(8, 11);
  const c = y + rng.pick([-3, -2, -1, 1, 2]);
  const count = rng.step(4_000, 12_000, 500);
  const up = rng.bool(0.5);
  const z = rng.pick([2, 2, 7, 8, 9]);
  const chance = rng.pick([30, 40, 60, 70]);
  const other = up ? y + 2 : y - 2;
  const flows = bondFlows(c * 10, 1000, n);
  const [f, g] = [pvFactors(y, n, 3), pvFactors(other, n, 3)] as [number[], number[]];
  const v = flows.map((x, i) => cents(x * (f[i] as number)));
  const price = cents(total(v));
  const next = cents(total(flows.map((x, i) => x * (g[i] as number))));
  const [top1, top2] = [v.map((x, i) => x * (i + 1)), v.map((x, i) => x * (i + 1) * (i + 2))].map((xs) => cents(total(xs))) as [number, number];
  const step1 = 1 + y / 100;
  const dur = roundTo(top1 / price, 2);
  const m = roundTo(dur / step1, 2);
  const cx = roundTo(top2 / price / step1 ** 2, 2);
  const [mz, cz] = [roundTo(z / step1, 2), roundTo((z * (z + 1)) / step1 ** 2, 2)];
  const worth = near(count * price);
  // Results in rupees for a rise and for a fall by two points, on the whole sum.
  const of = (mod: number, con: number, move: number) => near((worth * changeOf(mod, move, con)) / 100);
  const line = near((worth * changeOf(m, up ? 2 : -2)) / 100);
  const both = of(m, cx, up ? 2 : -2);
  const truth = near(count * (next - price));
  const [keepUp, keepDown, zUp, zDown] = [of(m, cx, 2), of(m, cx, -2), of(mz, cz, 2), of(mz, cz, -2)];
  const mean = (a: number, b: number) => near((a * chance + b * (100 - chance)) / 100);
  const [eKeep, eZ] = [mean(keepUp, keepDown), mean(zUp, zDown)];
  const limit = roundTo((worth * rng.pick([5, 8, 11, 16])) / 100, -5);
  const far = (loss: number) => Math.abs(-loss - limit) > 0.006 * worth;
  if (!Number.isInteger(count * price * 1) || !far(keepUp) || !far(zUp) || -keepUp > limit || Math.abs(eKeep - eZ) < 0.004 * worth || Math.abs(both - truth) * 3 > Math.abs(line - truth)) return null;
  const allowed = -zUp <= limit;
  const change = eZ > eKeep && allowed;
  const sg = (x: number) => (x < 0 ? `−${num(-x)}` : `+${num(x)}`);
  const [verb, noun] = up ? ['fall', 'loss'] : ['rise', 'gain'];
  const share = (x: number) => `${toDecimals(Math.abs(x), 3)}%`;
  const modFrom = (own: Record<string, number>) => roundTo((own.dur ?? 0) / 100 / step1, 2);
  const checkpoints: Checkpoint[] = [
    amount('worth', 'Worth of all bonds today', worth, 'Add up the present values of one bond first.'),
    plainCheck('dur', 'Duration of the bonds, in hundredths of a year (1.25 years is 125)', near(dur * 100), 'Weigh each year by its present value, and divide by the price.', undefined, 2),
    amount('line', `${up ? 'Loss' : 'Gain'} on all bonds, by duration alone`, Math.abs(line), 'The modified duration, not the Macaulay duration, goes with a move of two points.', (own) => ((own.worth ?? 0) * modFrom(own) * 2) / 100, 0.006),
    amount('both', `${up ? 'Loss' : 'Gain'} on all bonds, by duration and convexity`, Math.abs(both), 'The bend works for the holder in both directions.', (own) => (own.line ?? 0) + ((up ? -1 : 1) * (own.worth ?? 0) * cx * 0.0002), 0.006),
    amount('truth', `${up ? 'Loss' : 'Gain'} on all bonds, from the factors at ${other}%`, Math.abs(truth), 'Work out the price anew.', undefined, 0.002),
    amount('zero', 'Loss with the zero coupon bond after a rise, by duration and convexity', -zUp, 'There is only one payment, so duration and convexity need no table.', (own) => (own.worth ?? 0) * (mz * 0.02 - cz * 0.0002), 0.006),
  ];
  return {
    prompt: {
      text: `The ${fund} holds ${num(count)} bonds of ${firm}. Each has a face value of ₹ 1,000, pays ${c}% a year and is repaid at face value in ${n} years. A coupon has just been paid. The market yield is ${y}% a year for all bonds of this quality.\n\n(a) What are all the bonds worth today? Find their Macaulay duration and their modified duration.\n(b) Find their convexity.\n(c) Suppose all yields ${up ? 'rise' : 'fall'} at once to ${other}%. By how many rupees does the worth of all bonds ${verb}: by duration alone, by duration and convexity, and in truth? Why do the three differ?\n(d) The fund could sell all bonds today and put the whole sum into a zero coupon bond of equal quality that is repaid in ${z} years. The board gives a chance of ${chance}% to a rise of all yields by two points and of ${100 - chance}% to a fall by two points. Rules of the fund allow a loss of at most ${inr(limit)} from such a move. Should the fund switch? Use duration and convexity, and name two points that these figures leave out.`,
      tables: [{ caption: 'Present value of ₹ 1', head: ['Rate', ...flows.map((_, i) => `After ${i + 1} ${i === 0 ? 'year' : 'years'}`)], rows: [[y, f], [other, g]].map(([r, xs]) => [`${r as number}%`, ...(xs as number[]).map((x) => toDecimals(x, 3))]) }],
    },
    conventions: [
      'Yields are compounded once a year. Use the factors given. Ignore tax and costs of dealing.',
      'Round durations and convexity to two decimal places and go on with the rounded figures. Round sums for all bonds to the nearest rupee.',
      'Convexity = sum of t × (t + 1) × present value ÷ (price × (1 + yield)²). Change of the price = −modified duration × move + ½ × convexity × move².',
      HUNDREDTHS,
    ],
    checkpoints,
    answer: [
      {
        text: '**(a) and (b) One bond**',
        tables: [{
          head: ['Year t', 'Payment (₹)', `Factor at ${y}%`, 'Present value (₹)', 't × value', 't × (t + 1) × value'],
          rows: [
            ...v.map((x, i) => [String(i + 1), num(flows[i] as number), toDecimals(f[i] as number, 3), two(x), two(x * (i + 1)), two(x * (i + 1) * (i + 2))]),
            ['**Total**', '', '', `**${two(price)}**`, `**${two(top1)}**`, `**${two(top2)}**`],
          ],
        }],
      },
      {
        text: `All bonds: ${num(count)} × ${two(price)} = **${inr(worth)}**.\nMacaulay duration: ${two(top1)} ÷ ${two(price)} = ${toDecimals(dur, 2)} years, or **${num(near(dur * 100))}** hundredths of a year.\nModified duration: ${toDecimals(dur, 2)} ÷ ${toDecimals(step1, 2)} = **${toDecimals(m, 2)}**.\nConvexity: ${two(top2)} ÷ (${two(price)} × ${toDecimals(step1, 2)}²) = **${toDecimals(cx, 2)}**.`,
      },
      {
        text: [
          `**(c) Yields ${up ? 'rise' : 'fall'} to ${other}%**`,
          `By duration alone: ${toDecimals(m, 2)} × 2% = ${share(m * 2)} of ${inr(worth)}, a ${noun} of **${inr(Math.abs(line))}**.`,
          `By duration and convexity: ½ × ${toDecimals(cx, 2)} × 0.02² = ${share(cx * 0.02)} works for the holder. So the ${noun} is ${share(m * 2)} ${up ? '−' : '+'} ${share(cx * 0.02)} = ${share(changeOf(m, up ? 2 : -2, cx))}, or **${inr(Math.abs(both))}**.`,
          `In truth: at ${other}% a bond is worth ${paise(next)}. ${num(count)} × ${two(Math.abs(next - price))} = **${inr(Math.abs(truth))}**.`,
          `Duration draws a straight line through today’s price. The true curve of price against yield lies above this line, so duration alone makes the ${noun} too ${up ? 'large' : 'small'}. Convexity adds the bend. What is left comes from smaller terms and from rounded factors.`,
        ].join('\n'),
      },
      {
        text: `**(d) The switch**\nZero coupon bond: the duration is its life of ${z} years. Modified duration ${z} ÷ ${toDecimals(step1, 2)} = ${toDecimals(mz, 2)}, convexity ${z} × ${z + 1} ÷ ${toDecimals(step1, 2)}² = ${toDecimals(cz, 2)}.`,
        tables: [{
          caption: 'Results on the whole sum, by duration and convexity',
          head: ['Case (₹)', 'Chance', 'Present bonds', 'Zero coupon bond'],
          rows: [
            ['Rise by two points', `${chance}%`, sg(keepUp), sg(zUp)],
            ['Fall by two points', `${100 - chance}%`, sg(keepDown), sg(zDown)],
            ['**Average**', '', `**${sg(eKeep)}**`, `**${sg(eZ)}**`],
          ],
        }],
      },
      {
        text: [
          change
            ? `**The fund should switch.** On average the zero coupon bond does better by ${inr(eZ - eKeep)}, and its loss of ${inr(-zUp)} after a rise stays within the ${inr(limit)} that the rules allow.`
            : eZ > eKeep
              ? `**The fund should not switch.** On average the zero coupon bond does better by ${inr(eZ - eKeep)}. But a rise of yields would cost ${inr(-zUp)}, more than the ${inr(limit)} that the rules allow. The present bonds would lose ${inr(-keepUp)}. A switch of a part of the money is a middle way.`
              : `**The fund should not switch.** On average the present bonds do better by ${inr(eKeep - eZ)}, and their loss of ${inr(-keepUp)} after a rise is allowed.${allowed ? '' : ` The zero coupon bond would also break the rules, with a loss of ${inr(-zUp)}.`}`,
          z > n
            ? `The zero coupon bond is the longer one. It reacts more strongly in both directions, so it suits those who expect a fall and can bear a rise.`
            : `The zero coupon bond is the shorter one. It reacts less in both directions, so it shelters from a rise and gains little from a fall.`,
          'Not in the figures:',
          '- **When the fund has to pay.** What it owes to its members has a duration too. A bond that fits this duration is the safer one, whatever the board expects.',
          '- **How sure the chances are, and how yields move.** They are guesses, and short and long yields need not move by the same amount. Costs of dealing and tax come on top.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Present values and worth of all bonds: ${inr(worth)}`),
      step(1, `Macaulay duration of ${toDecimals(dur, 2)} years, modified duration of ${toDecimals(m, 2)}`),
      step(1, `Convexity of ${toDecimals(cx, 2)}, with t × (t + 1) as the weight`),
      step(1, `${up ? 'Loss' : 'Gain'}: ${inr(Math.abs(line))} by duration alone, ${inr(Math.abs(both))} with convexity`),
      step(1, `True ${noun} of ${inr(Math.abs(truth))}, and the gap explained by the bend of the curve`),
      step(1, `Zero coupon bond: loss of ${inr(-zUp)} after a rise, and the averages of both choices`),
      step(1, `Clear advice (${change ? 'switch' : 'no switch'}) that weighs average and limit, with two points outside the figures`),
    ],
    watch: [
      'Divide the duration by 1 + yield before you multiply it by a move of the yield.',
      'The part from convexity has the same sign for a rise and for a fall.',
      'A better average is no help if the worst case breaks a rule.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [count, c, n, y, other, z, chance, limit] = [/holds ([\d,]+) bonds/, /pays (\d+)% a year/, /face value in (\d+) years/, /market yield is (\d+)%/, /at once to (\d+)%/, /repaid in (\d+) years\. The board/, /chance of (\d+)% to a rise/, /at most ₹ ([\d,]+\d) from/].map((x) => grab(s, x)) as [number, number, number, number, number, number, number, number];
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const f = (r: number) => (rows.find((x) => x[0] === `${r}%`) ?? []).slice(1).map(Number);
  // The price as coupons on the annuity factor plus the repayment.
  const priceAt = (r: number) => cents(10 * c * total(f(r)) + 1000 * (f(r)[n - 1] ?? 0));
  const [p, q] = [priceAt(y), priceAt(other)];
  const w = (weight: (t: number) => number) => 10 * c * total(f(y).map((x, i) => x * weight(i + 1))) + 1000 * (f(y)[n - 1] ?? 0) * weight(n);
  const dur = roundTo(cents(w((t) => t)) / p, 2);
  const m = roundTo((100 * dur) / (100 + y), 2);
  const cx = roundTo((cents(w((t) => t * t + t)) * 10_000) / (p * (100 + y) ** 2), 2);
  const [mz, cz] = [roundTo((100 * z) / (100 + y), 2), roundTo((10_000 * z * (z + 1)) / (100 + y) ** 2, 2)];
  const all = near(count * p);
  const move = other > y ? 1 : -1;
  const res = (mod: number, con: number, sign: number) => near(all * (con * 0.0002 - sign * mod * 0.02));
  const avg = (mod: number, con: number) => (res(mod, con, 1) * chance + res(mod, con, -1) * (100 - chance)) / 100;
  const change = avg(mz, cz) > avg(m, cx) && -res(mz, cz, 1) <= limit;
  return Math.abs(other - y) === 2 && f(y).length === n && (s.answer[4]?.text ?? '').startsWith(change ? '**The fund should switch.**' : '**The fund should not switch.**')
    && agrees(s, { worth: all, dur: near(dur * 100), line: near(all * m * 0.02), both: Math.abs(res(m, cx, move)), truth: near(count * Math.abs(q - p)), zero: -res(mz, cz, 1) });
}

export const wholeUnit = wholeQuestion(unitsFor('V22')(1, 'How strongly do our bonds react?', 'Duration, modified duration and convexity; a move of the yield worked out in three ways; and advice on a switch into a zero coupon bond', { build: patient(build, 600), verify }));
