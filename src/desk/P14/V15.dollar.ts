/** V15.d2: a dollar lease with tax held back at source against a lease at home, after tax, and what a dearer dollar does. */
import type { Rng } from '@/generators/rng';
import { roundTo, toDecimals } from '@/engine/math/round';
import { usd } from '@/generators/V/V15.shared';
import type { DeskSheet } from '../types';
import { agrees, amount, at, byYear, closing, f4, factors4, grab, inColumn, inr, near, num, onEdge, patient, step, sum, unitsFor } from './V13.kit';

const CASTS = [
  { firm: 'Udaya Air Charter', abroad: 'Wexholm Leasing', one: 'a small jet' },
  { firm: 'Sindhu Offshore', abroad: 'Brackenridge Lease', one: 'a supply vessel' },
  { firm: 'Himgiri Tunnels', abroad: 'Wexholm Leasing', one: 'a tunnel drill' },
  { firm: 'Vayudoot Freight', abroad: 'Brackenridge Lease', one: 'a cargo aircraft' },
  { firm: 'Sagarika Cable Ships', abroad: 'Wexholm Leasing', one: 'a cable layer' },
] as const;
const N = 3;
const p2 = (x: number) => toDecimals(x, 2);

interface Facts { net: number; held: number; ask: number; up: number; tax: number; k: number; home: number }
function sums({ net, held, ask, up, tax, k, home }: Facts) {
  const full = (net * 100) / (100 - held);
  const rates = [1, 2, 3].map((y) => roundTo(ask * (1 + up / 100) ** y, 2));
  const rupees = rates.map((r) => near(full * r));
  const f = factors4(k, N);
  const raw = rupees.map((x, i) => ((x * (100 - tax)) / 100) * at(f, i));
  const pvs = raw.map(near);
  const factor = roundTo(sum(f), 4);
  const homeRaw = ((home * (100 - tax)) / 100) * factor;
  const still = ((near(full * ask) * (100 - tax)) / 100) * factor;
  return { full, rates, rupees, f, raw, pvs, dollar: sum(pvs), factor, homeRaw, atHome: near(homeRaw), stillRaw: still, still: near(still) };
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const held = rng.pick([10, 20]);
  const net = rng.step(2, 30, 1) * (100 - held) * 200;
  const bid = rng.int(17_800, 19_000) / 200;
  const [low, ask] = [roundTo(bid, 2), roundTo(bid + rng.int(4, 12) / 20, 2)];
  const [up, tax, loan] = [rng.pick([2, 3, 4, 5]), 25, rng.pick([12, 16])];
  const k = (loan * (100 - tax)) / 100;
  const first = sums({ net, held, ask, up, tax, k, home: 0 });
  const home = Math.round(((first.dollar / first.factor / (1 - tax / 100)) * rng.pick([0.97, 0.98, 1.02, 1.03])) / 10_000) * 10_000;
  const s = sums({ net, held, ask, up, tax, k, home });
  const gap = s.atHome - s.dollar;
  if (Math.abs(gap) < 0.008 * s.dollar || onEdge(...s.raw, s.homeRaw, s.stillRaw, ...s.rates.map((r) => s.full * r), s.full * ask) || s.still >= s.atHome) return null;
  const abroad = gap > 0;
  return {
    prompt: {
      text: `${c.firm}, an Indian firm that earns rupees only, needs ${c.one} for ${N} years. It has two offers, both with rents at the end of each year.\n- **${c.abroad}**, a firm abroad, must receive ${usd(net)} a year after any tax held back in India. ${c.firm} has to hold back ${held}% of the full rent and to bear this tax.\n- **A lessor at home** asks ${inr(home)} a year.\n\nThe bank quotes ₹ per US $ today: bid ${p2(low)}, ask ${p2(ask)}. Both prices are expected to rise by ${up}% a year.\n\nThe tax rate of ${c.firm} is ${tax}%, and its loans cost ${loan}% before tax.\n\n(a) What is the full rent in US dollars?\n(b) How many rupees does it take in each year?\n(c) What do both leases cost after tax, in money of today?\n(d) What would the dollar lease cost if the exchange rate stayed as it is today?\n(e) Which lease do you advise? Name the risks that the figures do not show.`,
      tables: [byYear([[`Factor at ${k}%`, s.f.map(f4)]])],
    },
    conventions: ['The full rent, with the tax held back, is a deduction for the firm and saves tax at once. The tax held back is paid on the same day and at the same rate of exchange as the rent.', 'The firm discounts at what a loan costs it after tax. For equal yearly sums, add the factors of the table.', 'Round each later exchange rate to two decimal places, and each sum to the nearest rupee.'],
    checkpoints: [
      amount('first', 'Rupees for the rent of year 1', at(s.rupees, 0), 'Divide the net rent by one less the tax held back. Then take the ask, risen once.'),
      amount('dollar', 'Dollar lease after tax, in money of today', s.dollar, 'Three rents in rupees, each after tax and with its own factor.', (o) => near((s.dollar * (o.first ?? 0)) / at(s.rupees, 0)), 0.0005),
      amount('home', 'Rupee lease after tax, in money of today', s.atHome, 'One rent after tax times the sum of the factors.', undefined, 0.0005),
      amount('gap', 'Difference between the two leases', Math.abs(gap), 'Take the smaller from the larger.', (o) => Math.abs((o.home ?? 0) - (o.dollar ?? 0)), 0.005),
      amount('still', 'Dollar lease at the exchange rate of today', s.still, 'Now all three rents cost the same number of rupees.', undefined, 0.0005),
    ],
    answer: [
      { text: `**(a) Full rent**\n${usd(net)} ÷ ${(100 - held) / 100} = **${usd(s.full)}**. Of this, ${usd(s.full - net)} go to the tax office.` },
      { text: `**(b) Rupees**\n${c.firm} buys dollars, and the bank sells them at the **ask**. It stands at ${p2(ask)} today.`, tables: [byYear([['Ask (₹ per US $)', s.rates.map(p2)], ['Rent (₹)', s.rupees]])] },
      {
        text: `**(c) Cost after tax**\nRate: ${loan}% × ${(100 - tax) / 100} = ${k}%.\nRupee lease: ${num((home * (100 - tax)) / 100)} × ${f4(s.factor)} = **${inr(s.atHome)}**.\nThe ${abroad ? 'dollar' : 'rupee'} lease is cheaper by **${inr(Math.abs(gap))}**.`,
        tables: [closing(byYear([['Dollar lease after tax (₹)', s.rupees.map((x) => (x * (100 - tax)) / 100)], [`Factor at ${k}%`, s.f.map(f4)], ['Present value (₹)', s.pvs]]), ['**Total**', '', '', `**${inColumn(s.dollar)}**`])],
      },
      { text: `**(d) If the exchange rate stayed**\nRent: ${num(near(s.full * ask))} a year. After tax: ${num((near(s.full * ask) * (100 - tax)) / 100)} × ${f4(s.factor)} = **${inr(s.still)}**. The expected rise of the dollar adds ${inr(s.dollar - s.still)} to the cost.` },
      {
        text: `**(e) Advice**\n${abroad
          ? `**Take the dollar lease, but only with cover.** It is cheaper on this forecast. The firm earns rupees only, so a faster rise of the dollar would hit it in full. It should ask its bank for the price of forward contracts, and check that the gain of ${inr(gap)} is not used up by them.`
          : `**Take the rupee lease.** It is cheaper on this forecast, and it carries no risk from the exchange rate. The dollar lease would win only if the dollar rose more slowly.`}\nOther risks: the tax held back may be raised, and ${c.firm} would bear it. The lessor sits under another law. And what does each contract say about upkeep, renewal and an early end?`,
      },
    ],
    guide: [
      step(1, `Full rent of ${usd(s.full)}, by a division`),
      step(1, 'Ask taken, and raised year by year'),
      step(1, `Three rents in rupees, the first one ${inr(at(s.rupees, 0))}`),
      step(1, `Dollar lease of ${inr(s.dollar)} after tax`),
      step(1, `Rupee lease of ${inr(s.atHome)}, and a difference of ${inr(Math.abs(gap))}`),
      step(1, `Cost of ${inr(s.still)} at the rate of today`),
      step(1, 'Clear advice, with the currency risk of a firm that earns rupees only and one more risk'),
    ],
    watch: [`${usd(net)} is what is left after the tax. Adding ${held}% to it gives too little.`, 'The firm buys dollars, so the ask counts and not the bid.', 'A cheap dollar rent today says little about the rent in three years.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [net, held, home, ask, up, tax, loan] = [/receive US \$ ([\d,]+)/, /hold back (\d+)%/, /asks ₹ ([\d,]+)/, /ask (\d+\.\d\d)/, /rise by (\d+)% a year/, /tax rate of [^%]* is (\d+)%/, /loans cost (\d+)%/].map((r) => grab(s, r)) as [number, number, number, number, number, number, number];
  const x = sums({ net, held, ask, up, tax, k: (loan * (100 - tax)) / 100, home });
  return (s.answer[4]?.text ?? '').includes(x.dollar < x.atHome ? '**Take the dollar lease' : '**Take the rupee lease')
    && agrees(s, { first: at(x.rupees, 0), dollar: x.dollar, home: x.atHome, gap: Math.abs(x.atHome - x.dollar), still: x.still });
}

export const dollarUnit = unitsFor('V15')(2, 'Dollars or rupees', 'A dollar lease with tax held back at source against a lease at home, after tax and with a rising dollar, and advice on the risk', { build: patient(build, 800), verify });
