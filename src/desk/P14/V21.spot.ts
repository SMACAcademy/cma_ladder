/** V21.d2: prices of single payments. Forward rates, the worth of a coupon bond, its price in one year, and lending for two years in two ways. */
import type { Rng } from '@/generators/rng';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { amount, at, grab, near, patient } from './V01.kit';
import { BP, cents, inPoints, paise, pc, points, rateCheck } from './V21.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const HOUSES = ['Panchganga Insurance', 'Udaygiri Bank', 'Mandakini Provident Fund', 'Sundarban Finance', 'Bhavani Cooperative Bank', 'Nandadevi Insurance'] as const;

function build(rng: Rng): DeskSheet | null {
  const house = rng.pick(HOUSES);
  const s1 = rng.int(55, 90) / 10;
  const up = rng.pick([-1, 1, 1]);
  const spots = [s1, s1 + (up * rng.int(4, 11)) / 10, 0];
  spots[2] = at(spots, 1) + (up * rng.int(2, 8)) / 10;
  const p = spots.map((x, i) => cents(1000 / (1 + x / 100) ** (i + 1))) as [number, number, number];
  const [f2, f3] = [(p[0] / p[1] - 1) * 100, (p[1] / p[2] - 1) * 100];
  const c = rng.int(6, 11);
  const face = rng.pick([5, 10, 20, 25]) * 1_00_000;
  const coupon = (face * c) / 100;
  const worth = near((coupon * (p[0] + p[1]) + (face + coupon) * p[2]) / 1000);
  const quote = near((worth * rng.pick([0.988, 0.992, 1.008, 1.012])) / 1000) * 1000;
  const later = near((worth * 1000) / p[0] - coupon);
  const money = rng.pick([20, 30, 40, 50, 60]) * 1_00_000;
  const guess = roundTo(f2 + rng.pick([-1.2, -0.9, -0.6, 0.6, 0.9, 1.2]), 1);
  const fixed = near((money * 1000) / p[1]);
  const rolled = near(((money * 1000) / p[0]) * (1 + guess / 100));
  if (f3 < 3 || f2 < 3 || Math.abs(f2 - f3) < 0.15 || guess < 3) return null;
  const cheap = quote < worth;
  const roll = rolled > fixed;
  return {
    prompt: {
      text: `Government papers that pay ${inr(1000)} on one day and nothing else are sold at the prices in the table.\n\n(a) Which one-year rates for year 2 and for year 3 are hidden in these prices?\n(b) ${house} can buy bonds of the Government with a face value of ${inr(face)} for ${inr(quote)}. They pay ${c}% at the end of each year and are repaid at face value in three years. What are they worth, if each payment is priced like the papers in the table? Is the price fair?\n(c) Suppose the rates of (a) come true. What will the bonds be worth in one year, just after the first coupon? Which return will a buyer at your price of (b) have earned in this year?\n(d) ${house} also has ${inr(money)} to lend for two years. Its manager expects a one-year rate of ${pc(guess, 1)} next year. Compare a two-year paper with a one-year paper that is renewed for a second year. What do you advise, and what does the advice rest on?`,
      tables: [{ caption: `Price today of ${inr(1000)} to be paid`, head: ['In 1 year', 'In 2 years', 'In 3 years'], rows: [p.map((x) => paise(x))] }],
    },
    conventions: ['Rates are compounded once a year. The Government is taken to pay for certain. Ignore tax and costs.', 'Parts of a paper can be bought. Round sums to the nearest rupee and rates to two decimal places of a per cent.', BP],
    checkpoints: [
      rateCheck('f2', 'One-year rate for year 2', f2, 'How does a sum grow between the end of year 1 and the end of year 2? Divide two prices.'),
      rateCheck('f3', 'One-year rate for year 3', f3, 'The same with the prices for two and three years.'),
      amount('worth', 'Worth of the bonds today', worth, 'Three payments, each at the price of its own year.', undefined, 0.00002),
      amount('later', 'Worth of the bonds in one year', later, 'The worth of today grows for one year, and then a coupon leaves it.', (own) => ((own.worth ?? 0) * 1000) / p[0] - coupon, 0.00015),
      amount('fixed', 'Sum after two years with the two-year paper', fixed, 'How many papers does the money buy?', undefined, 0.00002),
      amount('gap', 'Difference between the two ways after two years', Math.abs(rolled - fixed), 'Grow the money for one year at the price of today, then at the expected rate.', (own) => Math.abs(rolled - (own.fixed ?? 0)), 0.005),
    ],
    answer: [
      { text: `**(a) Forward rates**\nYear 2: ${toDecimals(p[0], 2)} ÷ ${toDecimals(p[1], 2)} − 1 = ${inPoints(f2)}.\nYear 3: ${toDecimals(p[1], 2)} ÷ ${toDecimals(p[2], 2)} − 1 = ${inPoints(f3)}.\nThe first year brings ${inr(1000)} ÷ ${paise(p[0])} − 1 = ${pc((1000 / p[0] - 1) * 100)}.` },
      {
        text: '**(b) Worth of the bonds**',
        tables: [{
          head: ['Year', 'Payment (₹)', 'Price of ₹ 1', 'Worth today (₹)'],
          rows: [
            ...p.map((x, i) => { const pay = i === 2 ? face + coupon : coupon; return [String(i + 1), num(pay), toDecimals(x / 1000, 5), num(near((pay * x) / 1000))]; }),
            ['**Total**', '', '', `**${num(worth)}**`],
          ],
        }],
      },
      { text: `The price of ${inr(quote)} is ${inr(Math.abs(worth - quote))} ${cheap ? 'too low' : 'too high'}. ${cheap ? 'The house can buy the bonds and has more for its money than with the single papers. A dealer could buy them and sell the three payments one by one.' : 'The house should not pay it. With the three single papers it can buy the same payments for less.'}` },
      { text: `**(c) In one year**\n${num(worth)} × 1,000 ÷ ${toDecimals(p[0], 2)} − ${num(coupon)} = **${inr(later)}**.\nThe same comes out if the two payments that are left are discounted at the rates of (a). The buyer has earned the one-year rate of ${pc((1000 / p[0] - 1) * 100)}, coupon and change in price together. If the forward rates come true, every sound bond brings just this rate in the first year, whatever its coupon or its life.` },
      { text: `**(d) Two years in two ways**\nTwo-year paper: ${num(money)} × 1,000 ÷ ${toDecimals(p[1], 2)} = **${inr(fixed)}**, and this is certain.\nOne year, then renewed: ${num(money)} × 1,000 ÷ ${toDecimals(p[0], 2)} × ${toDecimals(1 + guess / 100, 3)} = ${inr(rolled)}, if the manager is right.\n**${roll ? 'Renewing is better by' : 'The two-year paper is better by'} ${inr(Math.abs(rolled - fixed))}**, on the manager’s view. The reason is that ${pc(guess, 1)} is ${roll ? 'above' : 'below'} the ${pc(f2)} that the market pays for year 2 today.\nThe advice rests on this one forecast. ${roll ? `If next year’s rate turns out below ${pc(f2)}, the certain way would have been better. A house that must pay out a fixed sum in two years should take the two-year paper all the same.` : `Here the certain way is also the better one, so even a careful house has no reason to renew.`} The market’s own rate may hold an extra for longer lending, so it is no pure forecast either.` },
    ],
    guide: [
      step(1, `Forward rate of ${pc(f2)} for year 2, by dividing two prices`),
      step(0.5, `Forward rate of ${pc(f3)} for year 3`),
      step(1, `Bonds worth ${inr(worth)}, each payment at the price of its own year`),
      step(0.5, `Price found ${cheap ? 'too low' : 'too high'}, with a reason`),
      step(1, `Worth of ${inr(later)} in one year, after the coupon`),
      step(0.5, 'Return of the year equal to the one-year rate'),
      step(1, `Two-year paper: ${inr(fixed)} for certain`),
      step(0.5, `Renewal: ${inr(rolled)} on the manager’s view`),
      step(1, 'Advice that compares the forecast with the forward rate and names the risk'),
    ],
    watch: [
      'A forward rate is a quotient of growths, and not the difference of two yearly rates.',
      'After one year the coupon has been paid out. Take it off.',
      'The two-year paper is no better or worse in itself. All depends on the rate of next year against the forward rate.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p = (s.prompt.tables?.[0]?.rows[0] ?? []).map((x) => Number(x.replace(/[₹,\s]/g, '')) / 1000) as [number, number, number];
  const [face, quote, c, money, guess] = [/face value of ₹ ([\d,]+\d) for/, /for ₹ ([\d,]+\d)\. They/, /They pay (\d+)%/, /also has ₹ ([\d,]+\d) to/, /one-year rate of ([\d.]+)% next/].map((x) => grab(s, x)) as [number, number, number, number, number];
  const coupon = (face * c) / 100;
  // Backwards through the years at the forward rates.
  const end = (face + coupon) * (p[2] / p[1]) + coupon;
  const later = end * (p[1] / p[0]);
  const worth = near((later + coupon) * p[0]);
  const [fixed, rolled] = [near(money / p[1]), near((money / p[0]) * (1 + guess / 100))];
  return (s.answer[2]?.text ?? '').includes(quote < worth ? 'too low' : 'too high') && (s.answer[4]?.text ?? '').includes(rolled > fixed ? 'Renewing is better' : 'two-year paper is better')
    && agrees(s, { f2: points((p[0] / p[1] - 1) * 100), f3: points((p[1] / p[2] - 1) * 100), worth, later: near(worth / p[0] - coupon), fixed, gap: Math.abs(rolled - fixed) });
}

export const spotUnit = unitsFor('V21')(2, 'Rates that hide in three prices', 'Forward rates, a coupon bond priced payment by payment, its worth in one year, and two ways to lend for two years', { build: patient(build, 300), verify });
