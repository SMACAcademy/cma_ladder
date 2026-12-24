/** F16.d2: one issue of debentures, costed by the short formula and by yield. */
import { toDecimals } from '@/engine/math/round';
import { interestAfterTax, redeemableCost, redeemableCostGapAllowed } from '@/engine/finance/capital';
import { annuityFactor, interpolatedRate, pvFactor } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('F16');
const three = (x: number) => toDecimals(x, 3);

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const tax = rng.pick([20, 25, 30, 40]);
  const count = rng.step(20_000, 80_000, 10_000);
  const rate = rng.int(9, 14);
  const years = rng.pick([5, 6, 8, 10]);
  const [discount, cost, premium] = [rng.pick([2, 3, 4, 5, 6]), rng.pick([1, 2, 3]), rng.pick([0, 5, 10])];
  const net = count * (100 - discount - cost);
  const back = count * (100 + premium);
  const paid = count * interestAfterTax(rate, tax);
  const share = (back - net) / years;
  if (!whole(paid, share)) return null;
  const kd = redeemableCost(paid / count, 100 + premium, net / count, years);
  const low = Math.floor(kd - 0.6);
  const high = low + 2;
  const f = [low, high].map((r) => ({ a: annuityFactor(r, years, 3), p: pvFactor(r, years, 3) })) as [{ a: number; p: number }, { a: number; p: number }];
  const [v1, v2] = f.map((x) => paid * x.a + back * x.p) as [number, number];
  if (!whole(v1, v2) || v1 - net < count * 0.3 || net - v2 < count * 0.3 || low < 5) return null;
  const y = interpolatedRate(low, v1 - net, high, v2 - net);
  const gross = redeemableCost(rate, 100 + premium, net / count, years);
  const allowed = redeemableCostGapAllowed(rate, 100 + premium, net / count, years, tax);

  return {
    prompt: {
      text: `${firm} is about to issue ${num(count)} debentures of ₹ 100, with interest of ${rate}% a year. They will be sold at ₹ ${100 - discount}, and the issue will cost ₹ ${cost} for each. The company will repay them after ${years} years at ₹ ${100 + premium}. It pays income tax at ${tax}%.\n\n(a) Find the after-tax cost of the debentures by the short formula.\n(b) Find it again by yield, trying ${low}% and ${high}% and interpolating.\n(c) Why do the two results differ, and which is sounder? What would the short formula give if the company had no taxable profit for the whole life of the debentures?`,
      tables: [{ head: ['Present value of ₹ 1', `At ${low}%`, `At ${high}%`], rows: [[`Every year for ${years} years`, three(f[0].a), three(f[1].a)], [`At the end of year ${years}`, three(f[0].p), three(f[1].p)]] }],
    },
    conventions: ['Only the interest is allowed for tax, and the saving comes with each payment.', 'Interest is paid at the end of each year. Use the factors given, and work on the whole issue.', 'Give rates to two decimal places.'],
    checkpoints: [
      rupeeCheck('net', 'Net proceeds of the issue', net, 'Issue price less issue cost, for all the debentures.'),
      rupeeCheck('paid', 'Yearly interest after tax', paid, 'Interest runs on the face value, and part of it comes back as lower tax.'),
      rupeeCheck('share', 'Yearly share of the gap', share, 'Spread what is repaid above the net proceeds over the life.', (o) => (back - (o.net ?? 0)) / years),
      rupeeCheck('v1', `Present value of all payments at ${low}%`, v1, 'Yearly interest takes the annuity factor, and the repayment the single factor.', (o) => (o.paid ?? 0) * f[0].a + back * f[0].p, 5),
      rupeeCheck('v2', `Present value of all payments at ${high}%`, v2, 'The same payments with the factors of the higher rate.', (o) => (o.paid ?? 0) * f[1].a + back * f[1].p, 5),
    ],
    answer: [
      {
        text: `**(a) Short formula**\nNet proceeds: ${num(count)} × (₹ ${100 - discount} − ₹ ${cost}) = ${inr(net)}. Repayment: ${num(count)} × ₹ ${100 + premium} = ${inr(back)}.\nInterest: ${inr(count * rate)} a year. After tax at ${tax}%: ${inr(paid)}.\nYearly share of the gap: (${inr(back)} − ${inr(net)}) ÷ ${years} = ${inr(share)}.\nAverage funds: (${inr(back)} + ${inr(net)}) ÷ 2 = ${inr((back + net) / 2)}.\nCost: (${inr(paid)} + ${inr(share)}) ÷ ${inr((back + net) / 2)} = **${pct(kd)}**.`,
      },
      {
        text: '**(b) By yield**',
        tables: [
          statement('Present value of the payments (₹)', [`At ${low}%`, `At ${high}%`], [
            [`Interest after tax, ${inr(paid)} × ${three(f[0].a)} or ${three(f[1].a)}`, paid * f[0].a, paid * f[1].a],
            [`Repayment, ${inr(back)} × ${three(f[0].p)} or ${three(f[1].p)}`, back * f[0].p, back * f[1].p],
            ['**Present value of all payments**', v1, v2],
            ['Net proceeds', net, net],
            ['**Above or (below) the net proceeds**', v1 - net, v2 - net],
          ]),
        ],
      },
      { text: `Cost: ${low}% + ${num(v1 - net)} ÷ (${num(v1 - net)} + ${num(net - v2)}) × ${high - low} = **${pct(y)}**.` },
      {
        text: `**(c) Comparison**\nThe short formula takes the funds in use as a simple average, and spreads the gap evenly without interest on it. The yield counts the date of each payment, so it is sounder. It is still an estimate, as interpolation draws a straight line between two rates.\nWithout taxable profit, interest would save no tax: (${inr(count * rate)} + ${inr(share)}) ÷ ${inr((back + net) / 2)} = **${pct(gross)}**.`,
      },
    ],
    guide: [
      step(1, `Net proceeds of ${inr(net)}, after discount and issue cost`),
      step(1, `Interest after tax of ${inr(paid)}, and a yearly share of the gap of ${inr(share)}`),
      step(1, `Short formula worked on the average of ${inr((back + net) / 2)}: ${pct(kd)}`),
      step(1, `Payments valued at ${low}%: ${inr(v1)}`),
      step(1, `Payments valued at ${high}%: ${inr(v2)}`),
      step(1, `Interpolation from the lower rate, giving ${pct(y)}`),
      step(0.5, 'Says that yield counts the dates of the payments, while the short formula does not'),
      step(0.5, `Cost with no taxable profit: ${pct(gross)}`),
    ],
    watch: [
      `Take the tax off the interest only. Taking it off the share of the gap as well gives ${pct(allowed)}, which is right only when the question allows it.`,
      'The annuity factor is for the yearly interest. The repayment comes once and takes the single factor.',
      'When you interpolate, start from the lower rate and use the difference **at that rate** above the line.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const count = grab(s, /issue ([\d,]+) debentures/);
  const [rate, tax, years] = [grab(s, /interest of (\d+)%/), grab(s, /income tax at (\d+)%/), grab(s, /after (\d+) years/)];
  const each = grab(s, /sold at ₹ (\d+)/) - grab(s, /cost ₹ (\d+) for/);
  const back = grab(s, /years at ₹ (\d+)/);
  const kept = rate - (rate * tax) / 100;
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] as string) as [string, string];
  const worth = (c: number) => Math.round(count * (kept * figure(s, rows[0], c) + back * figure(s, rows[1], c)));
  return agrees({ ...s, checkpoints: s.checkpoints.map((c) => ({ ...c, value: Math.round(c.value) })) }, { net: count * each, paid: Math.round(count * kept), share: Math.round((count * (back - each)) / years), v1: worth(1), v2: worth(2) });
}

export const yieldUnit = unitOf(2, 'Debentures by the short formula and by yield', 'The after-tax cost of one issue by two methods, and what makes them differ', {
  build(rng) {
    const s = build(rng);
    return s && { ...s, checkpoints: s.checkpoints.map((c) => ({ ...c, value: Math.round(c.value) })) };
  },
  verify,
});
