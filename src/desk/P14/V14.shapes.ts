/** V14.d2: four plans with one value for the lessor, and which of them suits a lessee whose money costs something else. */
import { balloon, firstOfPattern, worth } from '@/engine/investment/leasing';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, at, byYear, f4, factors4, grab, inr, near, num, onEdge, patient, step, sum, unitsFor } from './V13.kit';

const CASTS = [
  { firm: 'Bulbul Playschools', lessor: 'Kshitij Leasing', one: 'a minibus' },
  { firm: 'Tarang Radio', lessor: 'Ankur Lease Finance', one: 'a transmitter' },
  { firm: 'Vasudha Organics', lessor: 'Prerna Rentals', one: 'an oil press' },
  { firm: 'Madhuban Resorts', lessor: 'Kshitij Leasing', one: 'a water plant' },
  { firm: 'Saptarshi Observatories', lessor: 'Ankur Lease Finance', one: 'a cooling unit' },
] as const;
const N = 4;

interface Facts { price: number; end: number; rate: number; rise: number; small: number; own: number }
function sums({ price, end, rate, rise, small, own }: Facts) {
  const f = factors4(rate, N);
  const g = factors4(own, N);
  const last = near(end * at(f, N - 1));
  const cover = price - last;
  const pattern = Array.from({ length: N }, (_, i) => (1 + rise / 100) ** i);
  const weight = worth(pattern, f);
  const level = near(cover / sum(f));
  const big = near(balloon(cover, [small, small, small], f));
  const atOwn = { level: near(level * sum(g)), balloon: near(small * sum(g.slice(0, 3)) + big * at(g, 3)) };
  return { f, g, last, cover, pattern, weight, level, first: near(firstOfPattern(cover, pattern, f)), big, early: near(cover / (1 + sum(f.slice(0, 3)))), atOwn };
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const rate = rng.pick([12, 14, 15, 16]);
  const own = rate + rng.pick([-4, -3, 3, 4, 5]);
  const rise = rng.pick([5, 10, 15, 20]);
  const price = rng.step(6, 60, 2) * 1_00_000;
  const end = Math.round((price * rng.pick([0.05, 0.08, 0.1])) / 10_000) * 10_000;
  const rough = sums({ price, end, rate, rise, small: 0, own }).level;
  const small = Math.round((rough * rng.pick([0.4, 0.5, 0.6])) / 5000) * 5000;
  const s = sums({ price, end, rate, rise, small, own });
  const gap = s.atOwn.level - s.atOwn.balloon;
  if (Math.abs(gap) < 0.004 * price || onEdge(end * at(s.f, 3), s.level * sum(s.g))) return null;
  const late = gap > 0;
  return {
    prompt: {
      text: `${c.lessor} buys ${c.one} for ${inr(price)} and lets it to ${c.firm} for ${N} years. It can sell it for ${inr(end)} at the end, and it wants ${rate}% a year before tax. It offers four plans of equal value to itself:\n- **Level:** the same rent at the end of each year.\n- **Rising:** each rent is ${rise}% above the one before, paid at the end of each year.\n- **Ballooned:** ${inr(small)} at the end of each of the first three years, and the rest at the end of year ${N}.\n- **In advance:** the same rent at the start of each year.\n\n(a) What do the rents have to be worth today?\n(b) Find the rent of the level plan and the first rent of the rising plan.\n(c) Find the last payment of the ballooned plan.\n(d) Find the rent of the plan in advance.\n(e) ${c.firm} can borrow at ${own}%. Compare the level and the ballooned plan from its side, and advise.`,
      tables: [byYear([[`Factor at ${rate}%`, s.f.map(f4)], [`Factor at ${own}%`, s.g.map(f4)]])],
    },
    conventions: ['Leave tax out. The lessor keeps the asset at the end in every plan.', 'Round each present value and each rent to the nearest rupee. Do not round the powers of the rise.'],
    checkpoints: [
      amount('cover', 'Sum to be covered by the rents, in money of today', s.cover, 'Price, less the sale at the end in money of today.'),
      amount('level', 'Rent of the level plan', s.level, 'Divide by the sum of all factors.', (o) => near((o.cover ?? 0) / sum(s.f)), 0.0003),
      amount('first', 'First rent of the rising plan', s.first, 'Write each rent as a multiple of the first one.', (o) => near((o.cover ?? 0) / s.weight), 0.0003),
      amount('big', 'Last payment of the ballooned plan', s.big, 'Take off the small rents in money of today. Then carry the rest to the last year.', (o) => near(((o.cover ?? 0) - small * sum(s.f.slice(0, 3))) / at(s.f, 3)), 0.0005),
      amount('early', 'Rent of the plan in advance', s.early, 'The first rent needs no factor.', (o) => near((o.cover ?? 0) / (1 + sum(s.f.slice(0, 3)))), 0.0003),
      amount('worth', `Ballooned plan in money of today at ${own}%`, s.atOwn.balloon, 'Now use the factors of the lessee.', (o) => near(small * sum(s.g.slice(0, 3)) + (o.big ?? 0) * at(s.g, 3)), 0.0005),
    ],
    answer: [
      { text: `**(a) To be covered**\n${num(price)} − ${num(end)} × ${f4(at(s.f, 3))} = ${num(price)} − ${num(s.last)} = **${inr(s.cover)}**.` },
      { text: `**(b) Level and rising**\nLevel: ${num(s.cover)} ÷ ${f4(sum(s.f))} = **${inr(s.level)}**.\nRising: ${s.pattern.map((p, i) => `${near(p * 1e6) / 1e6} × ${f4(at(s.f, i))}`).join(' + ')} = ${f4(s.weight)}. First rent: ${num(s.cover)} ÷ ${f4(s.weight)} = **${inr(s.first)}**.` },
      { text: `**(c) Ballooned**\nSmall rents: ${num(small)} × ${f4(sum(s.f.slice(0, 3)))} = ${num(near(small * sum(s.f.slice(0, 3))))} today. Not yet covered: ${num(s.cover - near(small * sum(s.f.slice(0, 3))))}.\nLast payment: ÷ ${f4(at(s.f, 3))} = **${inr(s.big)}**.` },
      { text: `**(d) In advance**\nFactor: 1 + ${s.f.slice(0, 3).map(f4).join(' + ')} = ${f4(1 + sum(s.f.slice(0, 3)))}. Rent: **${inr(s.early)}**.` },
      { text: `**(e) From the side of the lessee, at ${own}%**\nLevel: ${num(s.level)} × ${f4(sum(s.g))} = ${inr(s.atOwn.level)}.\nBallooned: ${num(small)} × ${f4(sum(s.g.slice(0, 3)))} + ${num(s.big)} × ${f4(at(s.g, 3))} = **${inr(s.atOwn.balloon)}**.\n**Take the ${late ? 'ballooned' : 'level'} plan of these two.** It is cheaper by ${inr(Math.abs(gap))}. The lessor charges ${rate}% for waiting, and the lessee’s own money costs ${own}%. ${late ? 'So it gains by paying late. But it must be sure to have the large sum in year 4, or a loan for it.' : `So it should not pay late. With loans at ${own}%, it should also ask whether a purchase on loan is cheaper than any of these plans.`}` },
    ],
    guide: [
      step(1, `Sum to be covered of ${inr(s.cover)}`),
      step(1, `Level rent of ${inr(s.level)}`),
      step(1, `Rising plan with powers of the rise, and a first rent of ${inr(s.first)}`),
      step(1, `Last payment of ${inr(s.big)}, with the gap carried to year ${N}`),
      step(1, `Rent in advance of ${inr(s.early)}`),
      step(1, `Both plans at ${own}%: ${inr(s.atOwn.level)} and ${inr(s.atOwn.balloon)}`),
      step(1, 'Clear advice, with the reason in the two rates and one remark on risk'),
    ],
    watch: [`Find the plans at ${rate}%, but judge them for the lessee at ${own}%.`, 'A rise in per cent is taken on the rent of the year before.', 'The sale at the end stays at the end, also when the rents come early.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [price, end, rate, rise, small, own] = [/ for ₹ ([\d,]+) and lets/, /sell it for ₹ ([\d,]+)/, /wants (\d+)% a year/, /each rent is (\d+)% above/, /Ballooned:\*\* ₹ ([\d,]+)/, /borrow at (\d+)%/].map((r) => grab(s, r)) as [number, number, number, number, number, number];
  const x = sums({ price, end, rate, rise, small, own });
  const plans = [[x.level, x.level, x.level, x.level], x.pattern.map((p) => p * x.first), [small, small, small, x.big]];
  const same = plans.every((p) => Math.abs(worth(p, x.f) - x.cover) < 5) && Math.abs(x.early * (1 + sum(x.f.slice(0, 3))) - x.cover) < 5;
  return same && own > rate === x.atOwn.balloon < x.atOwn.level && (s.answer[4]?.text ?? '').includes(own > rate ? '**Take the ballooned' : '**Take the level')
    && agrees(s, { cover: x.cover, level: x.level, first: x.first, big: x.big, early: x.early, worth: x.atOwn.balloon });
}

export const shapesUnit = unitsFor('V14')(2, 'Four plans of equal value', 'Level, rising, ballooned and early rents for one wanted return, and advice for a lessee with another cost of money', { build: patient(build, 400), verify });
