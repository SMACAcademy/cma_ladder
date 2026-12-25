/** F01.d2: two plans judged by total cash and by wealth, down to the gain of one shareholder. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, dot, factorText, grab, pickCompany, presentValues, pv, rupeeCheck, signed, sum, yearColumn } from './F02.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const PLANS = [
  ['a chain of small shops in towns nearby', 'one large mill with a new method'],
  ['more machines of the kind in use', 'a plant for a product not yet known'],
  ['a service for present customers', 'sales in a country new to the firm'],
  ['cold stores beside its present depots', 'a fleet of electric trucks without drivers'],
] as const;
const YEARS = [1, 2, 3, 4];

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const [safe, bold] = rng.pick(PLANS);
  const [low, high] = rng.pick([[10, 16], [10, 15], [11, 18], [12, 18], [12, 20]] as const);
  const unit = 100_000;
  const outlay = rng.int(20, 60) * unit;
  const shares = rng.pick([50_000, 100_000, 200_000]);
  const price = rng.int(12, 60) * 10;
  const held = rng.int(2, 20) * 100;
  const flows = (shape: readonly number[], total: number) => shape.map((x) => Math.round((x * total * outlay) / 10_000) * 10_000);
  const a = flows([0.36, 0.3, 0.2, 0.14], rng.pick([1.32, 1.36, 1.4]));
  const b = flows([0.1, 0.18, 0.32, 0.4], rng.pick([1.45, 1.5, 1.55]));
  const [fa, fb] = [YEARS.map((n) => pv(low, n)), YEARS.map((n) => pv(high, n))];
  const [va, vb] = [dot(a, fa), dot(b, fb)].map(Math.round) as [number, number];
  const [na, nb] = [va - outlay, vb - outlay];
  if (na < 0.02 * outlay || nb > -0.01 * outlay || sum(b) <= sum(a) || na % 1 !== 0) return null;
  const each = na / shares;
  const gain = Math.round((na * held) / shares);
  if (gain < 100) return null;
  return {
    prompt: {
      text: `${firm} has ${num(shares)} equity shares, quoted at ₹ ${price} each, and no debt. It can carry out **one** of two plans. Each needs ${inr(outlay)} today, which the firm has in cash.\n- **Plan 1:** ${safe}. The risk is like that of the present business, and shareholders want ${low}% a year.\n- **Plan 2:** ${bold}. The risk is much higher, and shareholders want ${high}% a year.\n\n(a) Which plan brings in more cash in all, over and above the outlay?\n(b) What does each plan add to the wealth of the shareholders, or take from it?\n(c) Meenu holds ${num(held)} shares. By how much should Meenu’s wealth change if the better plan is announced and the market agrees with the figures?\n(d) A director says: “Plan 2 earns more, so the owners must be better off with it.” Reply in two or three sentences.`,
      tables: [byYear([['Cash from Plan 1 (₹)', a], ['Cash from Plan 2 (₹)', b], [`Factor at ${low}%`, fa.map((x) => factorText(x))], [`Factor at ${high}%`, fb.map((x) => factorText(x))]])],
    },
    conventions: ['Cash comes at the end of each year. Use the factors given, and round to the nearest rupee.', 'The plans do not change the value of the present business. Ignore tax.'],
    checkpoints: [
      rupeeCheck('more', 'Cash of Plan 2 in all, less that of Plan 1', sum(b) - sum(a), 'Add up each column as it stands.'),
      rupeeCheck('va', 'Present value of the cash from Plan 1', va, `Use the factors at ${low}%.`),
      rupeeCheck('vb', 'Present value of the cash from Plan 2', vb, `The risk of this plan calls for ${high}%.`),
      rupeeCheck('na', 'Wealth added by Plan 1', na, 'Set the value today against the outlay.', (o) => (o.va ?? 0) - outlay),
      rupeeCheck('gain', 'Gain in Meenu’s wealth', gain, 'The gain is shared by all the shares alike.', (o) => ((o.na ?? 0) * held) / shares),
    ],
    answer: [
      { text: `**(a) Cash in all**\nPlan 1: ${inr(sum(a))} − ${inr(outlay)} = ${inr(sum(a) - outlay)}. Plan 2: ${inr(sum(b))} − ${inr(outlay)} = ${inr(sum(b) - outlay)}.\nPlan 2 brings in **${inr(sum(b) - sum(a))}** more.` },
      { text: '**(b) Effect on wealth**', tables: [presentValues('Plan 1 (₹)', a, fa, low), presentValues('Plan 2 (₹)', b, fb, high)] },
      { text: `Plan 1: ${inr(va)} − ${inr(outlay)} = **${inr(na)}** added.\nPlan 2: ${inr(vb)} − ${inr(outlay)} = **${signed(nb)}**, so it takes wealth away.` },
      { text: `**(c) Meenu’s wealth**\nPlan 1 adds ${inr(na)} ÷ ${num(shares)} = ₹ ${toDecimals(each, 2)} to each share. For ${num(held)} shares this is **${inr(gain)}**. The holding was worth ${inr(held * price)} before.` },
      { text: '**(d) Reply to the director**\nPlan 2 does bring in more rupees, but most of them come late and they are far less sure. At the return that owners want for such a risk, the cash is worth less than the outlay. More profit in all therefore goes with less wealth, and Plan 1 is the better choice.' },
    ],
    guide: [
      step(1, `Totals compared: Plan 2 is ahead by ${inr(sum(b) - sum(a))}`),
      step(1, `Plan 1 at ${low}%: ${inr(va)}`),
      step(1, `Plan 2 at ${high}%: ${inr(vb)}`),
      step(1, `Wealth added by Plan 1 and lost by Plan 2: ${inr(na)} and ${inr(-nb)}`),
      step(1, `Gain for Meenu: ${inr(gain)}`),
      step(1, 'Reply names the time of the cash'),
      step(1, 'Reply names the risk of the cash, and chooses Plan 1'),
    ],
    watch: [
      'Each plan has its **own** rate, as the risks differ.',
      'The wealth added is the value today **less the outlay**.',
      'The market price of the shares is not needed to find the gain. It shows only what the gain is added to.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [a, b, fa, fb] = [yearColumn(s, 'Cash from Plan 1'), yearColumn(s, 'Cash from Plan 2'), ...(s.prompt.tables?.[0]?.head.slice(3).map((h) => yearColumn(s, h)) ?? [])] as [number[], number[], number[], number[]];
  const outlay = g(/needs ₹ ([\d,]+) today/);
  const worth = (x: number[], f: number[]) => Math.round(x.reduce((t, v, i) => t + v * at(f, i), 0));
  const na = worth(a, fa) - outlay;
  return agrees(s, { more: sum(b.map((x, i) => x - at(a, i))), va: worth(a, fa), vb: worth(b, fb), na, gain: Math.round((g(/holds ([\d,]+) shares/) * na) / g(/has ([\d,]+) equity/)) });
}

export const plansUnit = unitsFor('F01')(2, 'Two plans, and one shareholder', 'Total cash against wealth, present values at two rates, and the gain of one holder', { build, verify });
