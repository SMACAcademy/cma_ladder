/** V21.d3: a bond against a bank deposit after tax, held for four years or sold after two at a higher yield. */
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import { couponsGrown, realisedYield } from '@/engine/investment/bonds';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, factorText, grab, near, patient } from './V01.kit';
import { BP, inPoints, pc, points, rateCheck } from './V21.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const SAVERS = ['Gayatri', 'Imran', 'Lalitha', 'Nikhil', 'Parveen', 'Sukhdev', 'Theresa', 'Yamini'] as const;
const FIRMS = ['Ghataprabha Sugar', 'Lohit Timber', 'Manimala Rubber', 'Subarna Metals', 'Chambal Textiles', 'Kundalika Pumps'] as const;
const four = (x: number) => roundTo(x, 4);

function build(rng: Rng): DeskSheet | null {
  const [who, firm] = [rng.pick(SAVERS), rng.pick(FIRMS)];
  const count = rng.step(100, 800, 50);
  const price = rng.step(900, 970, 5);
  const c = rng.int(7, 10);
  const [t, g] = [rng.pick([20, 30]), rng.pick([10, 15])];
  const q = rng.pick([4, 5, 6]);
  const d = rng.int(70, 115) / 10;
  const keep = roundTo((d * (100 - t)) / 100, 2);
  const z = c + rng.int(3, 5);
  const paid = count * price;
  const net = (count * c * 10 * (100 - t)) / 100;
  const [s4, s2] = [four(couponsGrown(1, q, 4)), four(couponsGrown(1, q, 2))];
  const [d4, d2] = [four((1 + keep / 100) ** 4), four((1 + keep / 100) ** 2)];
  const back = count * 1000 - (count * (1000 - price) * g) / 100;
  const end = near(net * s4 + back);
  const dep = near(paid * d4);
  const [a, v] = [annuityFactor(z, 2, 3), pvFactor(z, 2, 3)];
  const sold = near(count * (c * 10 * a + 1000 * v));
  const early = near(net * s2 + sold);
  const dep2 = near(paid * d2);
  const rate = realisedYield(paid, end, 4);
  if (Math.abs(end - dep) < 0.006 * paid || Math.abs(early - dep2) < 0.006 * paid || sold >= paid || early >= dep2 || !Number.isInteger(net) || !Number.isInteger(back)) return null;
  const bond = end > dep;
  return {
    prompt: {
      text: `${who} has ${inr(paid)} to put away for four years. The money can buy ${num(count)} bonds of ${firm} at ${inr(price)} each. They pay ${c}% a year on a face value of ₹ 1,000 and are repaid at face value in four years. The other choice is a bank deposit for four years at ${pc(d, 1)} a year.\n\nIncome tax takes ${t}% of all interest, from the bonds and from the deposit, at the end of each year. The gain on the bonds is taxed at ${g}% when they are repaid. ${who} can place each coupon, after tax, in a savings account that leaves ${q}% a year after tax.\n\n(a) How much is left of the coupons of one year? What will ${who} have in hand after four years with the bonds, all taxes paid?\n(b) Which yearly return after tax is this?\n(c) What will the deposit have grown to after four years?\n(d) Suppose ${who} needs the money after two years, and buyers of such bonds then want ${z}% a year. What is in hand from the bonds on that day, just after the second coupon? Compare it with a deposit that the bank ends early without a charge.\n(e) Advise ${who}.`,
      tables: [
        { caption: 'Growth, all rates after tax', head: ['Years', `₹ 1 at the end of each year, in an account at ${q}%`, `₹ 1 paid in once, at ${pc(keep)}`], rows: [['2', toDecimals(s2, 4), toDecimals(d2, 4)], ['4', toDecimals(s4, 4), toDecimals(d4, 4)]] },
        { caption: `Present value at ${z}%`, head: ['₹ 1 at the end of each of 2 years', '₹ 1 after 2 years'], rows: [[factorText(a), factorText(v)]] },
      ],
    },
    conventions: [`The deposit leaves ${pc(d, 1)} × ${100 - t}% = ${pc(keep)} after tax, and its interest stays in the deposit.`, 'A loss on a sale saves no tax. The tax rates are made up for this question.', 'Use the factors given. Round sums to the nearest rupee and the yearly return to two decimal places of a per cent.', BP],
    checkpoints: [
      amount('net', 'Coupons of one year after tax', net, 'The coupon is paid on the face value.'),
      amount('end', 'In hand after four years with the bonds', end, 'Coupons with their growth, and the repayment less the tax on the gain.', (own) => (own.net ?? 0) * s4 + back, 0.0001),
      rateCheck('rate', 'Yearly return after tax with the bonds', rate, 'Final sum ÷ sum paid, then the square root twice.', (own) => points(realisedYield(paid, own.end ?? 1, 4))),
      amount('dep', 'In hand after four years with the deposit', dep, 'One growth factor is enough.', undefined, 0.0001),
      amount('early', 'In hand after two years with the bonds', early, 'Two coupons with their growth, and the price at which the bonds can be sold.', (own) => (own.net ?? 0) * s2 + sold, 0.0001),
      amount('short', 'Bonds behind the deposit after two years', dep2 - early, 'Take the growth factor for two years.', (own) => dep2 - (own.early ?? 0), 0.002),
    ],
    answer: [
      {
        text: `**(a) Bonds held for four years**\nCoupons after tax: ${num(count)} × ${c * 10} × ${100 - t}% = **${inr(net)}** a year.`,
        tables: [{
          head: ['Line', 'Working', 'Amount (₹)'],
          rows: [
            ['Coupons with growth', `${num(net)} × ${toDecimals(s4, 4)}`, num(near(net * s4))],
            ['Repayment', `${num(count)} × 1,000`, num(count * 1000)],
            ['Less: Tax on the gain', `${num(count)} × ${1000 - price} × ${g}%`, num(count * 1000 - back)],
            ['**In hand**', '', `**${num(end)}**`],
          ],
        }],
      },
      { text: `**(b) Yearly return after tax**\n${num(end)} ÷ ${num(paid)} = ${toDecimals(end / paid, 5)}. The fourth root is ${toDecimals((end / paid) ** 0.25, 5)}, so the return is ${inPoints(rate)}.` },
      { text: `**(c) Deposit**\n${num(paid)} × ${toDecimals(d4, 4)} = **${inr(dep)}**. The bonds bring ${inr(Math.abs(end - dep))} ${bond ? 'more' : 'less'}.` },
      { text: `**(d) Money needed after two years**\nPrice of a bond at ${z}%: ${c * 10} × ${factorText(a)} + 1,000 × ${factorText(v)} = ₹ ${toDecimals(c * 10 * a + 1000 * v, 2)}. All bonds bring ${inr(sold)}, which is less than was paid, so there is no gain to tax.\nIn hand: ${num(net)} × ${toDecimals(s2, 4)} + ${num(sold)} = **${inr(early)}**.\nDeposit: ${num(paid)} × ${toDecimals(d2, 4)} = ${inr(dep2)}. The bonds lie ${num(dep2)} − ${num(early)} = **${inr(dep2 - early)}** behind.` },
      {
        text: [
          '**(e) Advice**',
          bond
            ? `**If the money can surely stay for four years, take the bonds.** They leave ${inr(end - dep)} more, partly because the gain on repayment is taxed at ${g}% and only at the end.`
            : `**Take the deposit.** It leaves ${inr(dep - end)} more even if the bonds are held for all four years. The lower tax on the gain does not make up for the gap.`,
          bond
            ? `**If a need after two years is likely, the deposit is the safer choice.** After a rise of yields to ${z}% the bonds would be ${inr(dep2 - early)} behind. ${who} could also split the money: a deposit for what may be needed, bonds for the rest.`
            : `A need after two years speaks for the deposit as well: after a rise of yields to ${z}% the bonds would be ${inr(dep2 - early)} behind.`,
          `The figures take for granted that ${firm} pays on time. A bank deposit and a company bond do not carry the same risk, and the ${q}% on the savings account may change too.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Coupons after tax: ${inr(net)} a year`),
      step(1, `Coupons with growth and repayment after tax on the gain: ${inr(end)}`),
      step(1, `Yearly return of ${pc(rate)}, with the fourth root`),
      step(1, `Deposit: ${inr(dep)} after four years`),
      step(1, `Sale at a yield of ${z}%: ${inr(sold)}, no tax on a loss`),
      step(1, `After two years ${inr(early)} from the bonds, ${inr(dep2 - early)} behind the deposit`),
      step(1, `Advice for four years: ${bond ? 'bonds' : 'deposit'}, with the gap in rupees`),
      step(0.5, 'An early need and the risk of the company weighed'),
    ],
    watch: [
      'Tax takes a part of the gain, and not of the whole repayment.',
      'Compare both choices after tax. The deposit loses a part of its interest every year.',
      'The yield at which the bonds were bought says nothing about a sale after two years.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [paid, count, price, c, t, g, z] = [/has ₹ ([\d,]+\d) to put/, /buy ([\d,]+) bonds/, /at ₹ ([\d,]+\d) each/, /They pay (\d+)% a year/, /takes (\d+)% of all interest/, /taxed at (\d+)% when/, /then want (\d+)%/].map((x) => grab(s, x)) as [number, number, number, number, number, number, number];
  const [growth, now] = s.prompt.tables ?? [];
  const f = (r: number, k: number) => Number(growth?.rows[r]?.[k]);
  const [a, v] = (now?.rows[0] ?? []).map(Number) as [number, number];
  // All for one bond, then for all of them.
  const each = 10 * c * (1 - t / 100);
  const end = near(count * (each * f(1, 1) + price + (1000 - price) * (1 - g / 100)));
  const early = near(near(count * (10 * c * a + 1000 * v)) + count * each * f(0, 1));
  const dep = near(paid * f(1, 2));
  const text = s.answer[4]?.text ?? '';
  return paid === count * price && z > c && text.includes(end > dep ? 'take the bonds.**' : '**Take the deposit.**')
    && agrees(s, { net: near(count * each), end, rate: points((Math.sqrt(Math.sqrt(end / paid)) - 1) * 100), dep, early, short: near(paid * f(0, 2)) - early });
}

export const saverUnit = unitsFor('V21')(3, 'A bond or a deposit, after tax', 'Final sum after tax, yearly return, the deposit beside it, an early sale after yields have risen, and advice', { build: patient(build, 400), verify });
