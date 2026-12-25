/** V14.d1, a whole question: the lessee’s highest and the lessor’s lowest rent, an offer judged against both, and rents in advance. */
import { rentFor, rentInAdvance } from '@/engine/investment/leasing';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, amount, annuity4, at, f4, factors4, grab, inr, near, num, onEdge, patient, step, sum, unitsFor } from './V13.kit';

const CASTS = [
  { firm: 'Varuna Fisheries', lessor: 'Setu Leasing', one: 'an ice plant', the: 'the ice plant' },
  { firm: 'Chaitra Ceramics', lessor: 'Udyam Lease Bank', one: 'a tunnel kiln', the: 'the kiln' },
  { firm: 'Neelkanth Hotels', lessor: 'Vistara Rentals', one: 'a laundry line', the: 'the line' },
  { firm: 'Pallavi Garments', lessor: 'Sangam Equipment', one: 'a cutting table', the: 'the table' },
  { firm: 'Rudra Metal Works', lessor: 'Aravind Leasing', one: 'a stamping press', the: 'the press' },
] as const;

interface Facts { price: number; n: number; cut: number; end: number; t1: number; k1: number; t2: number; k2: number; offer: number }
function sums({ price, n, cut, end, t1, k1, t2, k2, offer }: Facts) {
  const side = (paid: number, tax: number, k: number) => {
    const [a, f] = [annuity4(k, n), at(factors4(k, n), n - 1)];
    const parts = { saved: ((paid / n) * tax) / 100, a, f, sale: (end * (100 - tax)) / 100 };
    const [shield, last] = [near(parts.saved * a), near(parts.sale * f)];
    const cover = paid - shield - last;
    return { ...parts, paid, shield, last, cover, rent: near(rentFor(cover, a, tax)) };
  };
  const user = side(price, t1, k1);
  const owner = side((price * (100 - cut)) / 100, t2, k2);
  const f = factors4(k1, n);
  return { user, owner, f, paid: near(((offer * (100 - t1)) / 100) * user.a), early: near(rentInAdvance(user.cover, f, t1)) };
}

/** What the lessor's own tax rate and wanted return do to its limit, when the price is the same for both. */
function others(less: number, [t1, t2]: [number, number], [k1, k2]: [number, number]): string {
  const what = [...(t1 === t2 ? [] : [`its tax at ${t2}% and not at ${t1}%`]), ...(k1 === k2 ? [] : [`its wanted return of ${k2}% and not of ${k1}%`])];
  if (what.length === 0 || Math.abs(less) < 1) return '';
  const both = what.length === 2 ? ', taken together,' : '';
  const [who, act] = [`${what.join(' and ')}${both}`, what.length === 2 ? ['bring', 'push'] : ['brings', 'pushes']];
  return less > 0 ? `I${who.slice(1)} ${act[0]} it down by another ${inr(less)}. ` : `But ${who} ${act[1]} it up again by ${inr(-less)}. `;
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const n = rng.pick([4, 5]);
  const [loan, t1, k1] = rng.pick([[12, 25, 9], [16, 25, 12], [15, 40, 9], [20, 40, 12], [10, 30, 7]] as const);
  const [t2, k2, cut] = [rng.pick([25, 30, 40]), rng.pick([8, 9, 10, 11, 12]), rng.pick([4, 5, 8, 10])];
  const price = rng.step(8, 50, 2) * n * 25_000 * 4;
  const end = Math.round((price * rng.pick([0.08, 0.1, 0.15])) / 10_000) * 10_000;
  const base = sums({ price, n, cut, end, t1, k1, t2, k2, offer: 0 });
  const [high, low] = [base.user.rent, base.owner.rent];
  if (high - low < 0.015 * high || high - low > 0.15 * high) return null;
  const fair = rng.bool(0.55);
  const offer = near((fair ? low + (high - low) * rng.pick([0.5, 0.6, 0.7]) : high * rng.pick([1.02, 1.03, 1.05])) / 1000) * 1000;
  const s = sums({ price, n, cut, end, t1, k1, t2, k2, offer });
  // The lessor's limit without its discount shows what the lower price does, and what tax and return do.
  const full = sums({ price, n, cut: 0, end, t1, k1, t2, k2, offer }).owner.rent;
  const gain = s.user.cover - s.paid;
  if ((fair && (offer >= high || offer <= low)) || Math.abs(gain) < 0.002 * price || onEdge(s.user.saved * s.user.a, s.user.sale * s.user.f, s.owner.saved * s.owner.a, s.owner.sale * s.owner.f, ((offer * (100 - t1)) / 100) * s.user.a)) return null;
  const rateRow = (k: number) => [`${k}%`, ...factors4(k, n).map(f4), f4(annuity4(k, n))];
  const work = (x: typeof s.user, tax: number) => `${num(x.paid)} − ${num(x.saved)} × ${f4(x.a)} − ${num(x.sale)} × ${f4(x.f)} = ${num(x.paid)} − ${num(x.shield)} − ${num(x.last)} = **${inr(x.cover)}**.\nRent: ${num(x.cover)} ÷ ${f4(x.a)} ÷ ${(100 - tax) / 100} = **${inr(x.rent)}**.`;
  return {
    prompt: {
      text: `${c.firm} needs ${c.one} for ${n} years and could buy it for ${inr(price)}, with a loan at ${loan}% before tax. ${c.lessor} could buy it ${cut}% cheaper and would let it to ${c.firm}. In both cases the price paid is written off in equal parts over ${n} years, down to nil, and ${c.the} is then sold for ${inr(end)}.\n- ${c.firm} pays tax at ${t1}%.\n- ${c.lessor} pays tax at ${t2}% and wants ${k2}% a year after tax.\n\nThe lessor has offered a rent of ${inr(offer)}, paid at the end of each year.\n\n(a) What is the highest rent that ${c.firm} should pay?\n(b) What is the lowest rent that ${c.lessor} can take?\n(c) Judge the offer from both sides. What does ${c.firm} gain or lose by it in money of today?\n(d) ${c.lessor} would like to have the rents at the start of each year. Tax is still settled at the end of each year. What is now the highest rent for ${c.firm}?\n(e) What should ${c.firm} answer to the offer? Where does the common gain come from?`,
      tables: [{ head: ['Rate', ...Array.from({ length: n }, (_, i) => `Year ${i + 1}`), 'Sum'], rows: (k1 === k2 ? [k1] : [k1, k2].sort((x, y) => x - y)).map(rateRow) }],
    },
    conventions: ['Both have other profits, so every deduction saves tax. The whole selling price is a gain, taxed on the day of the sale.', `${c.firm} discounts at what a loan costs it after tax.`, 'Round each present value and each rent to the nearest rupee.'],
    checkpoints: [
      amount('own', `Cost of owning for ${c.firm}`, s.user.cover, 'Price, less tax saved by depreciation, less the sale after tax.'),
      amount('high', 'Highest rent of the lessee', high, 'Divide by the annuity factor and by one less the tax rate.', (o) => near(rentFor(o.own ?? 0, s.user.a, t1)), 0.0003),
      amount('cover', `Sum that the rents must cover for ${c.lessor}`, s.owner.cover, 'Start from the lower price, and use the tax rate of the lessor.'),
      amount('low', 'Lowest rent of the lessor', low, 'The same two divisions, with the lessor’s rates.', (o) => near(rentFor(o.cover ?? 0, s.owner.a, t2)), 0.0003),
      amount('gain', 'Gain or loss of the lessee by the offer, in money of today, without its sign', Math.abs(gain), 'Cost of owning against the rents offered, after tax.', (o) => Math.abs((o.own ?? 0) - s.paid), 0.004),
      amount('early', 'Highest rent of the lessee, paid at the start of each year', s.early, 'The rents have one sum of factors, and the tax saved on them has another.', (o) => near(rentInAdvance(o.own ?? 0, s.f, t1)), 0.0003),
    ],
    answer: [
      { text: `**(a) Highest rent for ${c.firm}**\nRate after tax: ${loan}% × ${(100 - t1) / 100} = ${k1}%.\nCost of owning: ${work(s.user, t1)}` },
      { text: `**(b) Lowest rent for ${c.lessor}**\nPrice paid: ${num(price)} × ${(100 - cut) / 100} = ${inr(s.owner.paid)}.\nThe rents must cover: ${work(s.owner, t2)}` },
      { text: `**(c) The offer**\nBoth sides gain with rents from ${inr(low)} to ${inr(high)}. The offer of ${inr(offer)} lies ${fair ? 'in this room' : 'above this room'}.\nFor ${c.firm}, the rents offered cost ${num((offer * (100 - t1)) / 100)} × ${f4(s.user.a)} = ${inr(s.paid)}. Against owning, this is a ${gain > 0 ? 'gain' : 'loss'} of ${num(Math.max(s.user.cover, s.paid))} − ${num(Math.min(s.user.cover, s.paid))} = **${inr(Math.abs(gain))}**. ${c.lessor} earns more than the ${k2}% it wants${fair ? '.' : ', but a lessee who does its sums will not sign.'}` },
      { text: `**(d) Rents at the start of the year**\nFactor for the rents: 1 + ${s.f.slice(0, -1).map(f4).join(' + ')} = ${f4(1 + sum(s.f.slice(0, -1)))}. Factor for the tax saved: ${f4(sum(s.f))}.\n₹ 1 of rent a year costs ${f4(1 + sum(s.f.slice(0, -1)))} − ${t1 / 100} × ${f4(sum(s.f))} = ${f4(1 + sum(s.f.slice(0, -1)) - (t1 / 100) * sum(s.f))}.\nHighest rent: ${num(s.user.cover)} ÷ ${f4(1 + sum(s.f.slice(0, -1)) - (t1 / 100) * sum(s.f))} = **${inr(s.early)}**. This is ${inr(high - s.early)} less than with rents at the end of the year.` },
      {
        text: [
          '**(e) Answer to the offer**',
          fair
            ? `**Lease, but bargain first.** The offer is better than owning. Still, the lessor could go down to ${inr(low)}, so there are up to ${inr(offer - low)} a year to win.`
            : `**Do not accept this offer.** Owning is cheaper. ${c.firm} should name a rent below ${inr(high)}. As the lessor can go down to ${inr(low)}, a deal is possible.`,
          `${c.firm} should not name its own limit, and should ask other lessors as well.`,
          `The common gain comes from differences. The lower price alone brings the lessor’s limit down by ${inr(full - low)} a year. ${others(high - full, [t1, t2], [k1, k2])}The lessor’s limit also hangs on the selling price of ${inr(end)}, which nobody knows today.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Rate of ${k1}% and cost of owning of ${inr(s.user.cover)}`),
      step(1, `Highest rent of ${inr(high)}`),
      step(1, `Lower price, own tax rate and sum to be covered of ${inr(s.owner.cover)} for the lessor`),
      step(1, `Lowest rent of ${inr(low)}, and the room between both`),
      step(1, `Offer placed ${fair ? 'in' : 'above'} the room, with a ${gain > 0 ? 'gain' : 'loss'} of ${inr(Math.abs(gain))} for the lessee`),
      step(1, `Highest rent of ${inr(s.early)} at the start of the year, with two sums of factors`),
      step(1, 'Clear answer to the offer, with the lower price named as a source of the common gain'),
    ],
    watch: ['Each side has its own tax rate and its own discount rate.', 'A cheaper price means less depreciation too.', 'If the rents move to the start of the year, the tax saved on them does not.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [n, price, loan, cut, end, t1, t2, k2, offer] = [/ for (\d) years and/, /buy it for ₹ ([\d,]+)/, /loan at (\d+)%/, /buy it (\d+)% cheaper/, /sold for ₹ ([\d,]+)/, /pays tax at (\d+)%\./, /pays tax at (\d+)% and/, /wants (\d+)% a year/, /rent of ₹ ([\d,]+)/].map((r) => grab(s, r)) as [number, number, number, number, number, number, number, number, number];
  const x = sums({ price, n, cut, end, t1, k1: (loan * (100 - t1)) / 100, t2, k2, offer });
  const inside = offer >= x.owner.rent && offer <= x.user.rent;
  // At the early rent the lessee is as well off as an owner.
  const flows = Array.from({ length: n + 1 }, (_, i) => (i < n ? x.early : 0) - (i > 0 ? (x.early * t1) / 100 : 0));
  const worthEarly = flows.reduce((t, v, i) => t + v * (i === 0 ? 1 : at(x.f, i - 1)), 0);
  return Math.abs(worthEarly - x.user.cover) < 5 && (s.answer[4]?.text ?? '').includes(inside ? '**Lease, but' : '**Do not accept')
    && agrees(s, { own: x.user.cover, high: x.user.rent, cover: x.owner.cover, low: x.owner.rent, gain: Math.abs(x.user.cover - x.paid), early: x.early });
}

export const wholeUnit = wholeQuestion(unitsFor('V14')(1, 'The two limits of a rent', 'Highest rent of the lessee, lowest rent of the lessor, an offer judged from both sides, rents in advance, and an answer', { build: patient(build, 800), verify }));
