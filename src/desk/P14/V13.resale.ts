/** V13.d3: rents in advance against owning with falling depreciation, and the selling price at which both cost the same. */
import { rateAfterTax, writtenDown } from '@/engine/investment/leasing';
import { cashOfSale } from '@/engine/investment/projectFlows';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, at, byYear, closing, f4, factors4, grab, inr, near, num, onEdge, patient, pickTerms, step, sum, unitsFor } from './V13.kit';

const CASTS = [
  { firm: 'Drishti Eye Centres', one: 'a laser', the: 'the laser', worry: 'A new kind of laser is being tested abroad.' },
  { firm: 'Gagan Aerial Surveys', one: 'a survey drone', the: 'the drone', worry: 'Drones of this kind grow cheaper each year.' },
  { firm: 'Swara Studios', one: 'a mixing desk', the: 'the desk', worry: 'More and more studios mix by software alone.' },
  { firm: 'Himgiri Mountain Tours', one: 'a snow vehicle', the: 'the vehicle', worry: 'The state is thinking about a ban on old engines.' },
] as const;
const YEARS = 3;

interface Facts { price: number; pct: number; tax: number; k: number; rent: number; sale: number; fee: number }
function sums({ price, pct, tax, k, rent, sale, fee }: Facts) {
  const f = factors4(k, YEARS);
  const dep = writtenDown(price, pct, YEARS);
  const saved = dep.map((d) => (d * tax) / 100);
  const pvs = saved.map((x, i) => near(x * at(f, i)));
  const book = price - sum(dep);
  const got = (sale * (100 - fee)) / 100;
  const cash = cashOfSale(got, book, tax);
  const own = price - sum(pvs) - near(cash * at(f, 2));
  const early = 1 + at(f, 0) + at(f, 1);
  const lease = near(rent * early) - near(((rent * tax) / 100) * sum(f));
  // Selling price (before commission) at which owning costs as much as the lease.
  const needCash = (price - sum(pvs) - lease) / at(f, 2);
  const needNet = (needCash - (book * tax) / 100) / (1 - tax / 100);
  return { f, dep, saved, pvs, book, got, cash, shield: sum(pvs), own, early, lease, needCash, needNet, same: near(needNet / (1 - fee / 100)) };
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const { loan, tax, k } = pickTerms(rng);
  const price = rng.step(8, 50, 2) * 1_00_000;
  const pct = rng.pick([25, 30, 40]);
  const fee = rng.pick([4, 5, 10]);
  const sale = Math.round((price * rng.pick([0.25, 0.3, 0.35, 0.4, 0.45])) / 10_000) * 10_000;
  const base = sums({ price, pct, tax, k, rent: 0, sale, fee });
  const even = base.own / (base.early - (tax / 100) * sum(base.f));
  const rent = Math.round((even * rng.pick([0.93, 0.96, 1.04, 1.07])) / 1000) * 1000;
  const s = sums({ price, pct, tax, k, rent, sale, fee });
  const adv = s.own - s.lease;
  if (Math.abs(adv) < 0.008 * price || s.same < 0.05 * price || Math.abs(s.got - s.book) < 0.03 * price || Math.abs(s.same - sale) < 0.03 * price || onEdge(...s.saved.map((x, i) => x * at(s.f, i)), s.cash * at(s.f, 2))) return null;
  const gain = s.got > s.book;
  const buy = adv < 0;
  const share = Math.round((Math.abs(sale - s.same) / sale) * 100);
  const tight = share <= 15;
  return {
    prompt: {
      text: `${c.firm} needs ${c.one} for ${YEARS} years. It costs ${inr(price)}, and a bank would lend this sum at ${loan}% a year. For tax, ${pct}% a year is written off on the written down value, also in the year of sale. At the end of year ${YEARS} it can probably be sold for ${inr(sale)}, less a commission of ${fee}%.\n\nA leasing company offers ${c.the} for ${YEARS} rents of ${inr(rent)}, each at the start of a year. Tax at ${tax}% is settled at the end of each year, for rents too. ${c.worry}\n\n(a) At which rate should both ways be discounted?\n(b) Find the cost of owning in money of today.\n(c) Find the cost of leasing.\n(d) At which selling price would both ways cost the same?\n(e) What do you advise?`,
      tables: [byYear([[`Factor at ${k}%`, s.f.map(f4)], [`Factor at ${loan}%`, factors4(loan, YEARS).map(f4)]])],
    },
    conventions: ['A gain over the written down value is taxed, and a loss saves tax, both on the day of the sale. Other profits are large enough to use every deduction.', 'Round each present value to the nearest rupee.'],
    checkpoints: [
      amount('shield', 'Tax saved by depreciation, in money of today', s.shield, `Write off ${pct}% of what is left each year, and discount the tax saved.`, undefined, 0.0003),
      amount('own', 'Cost of owning', s.own, 'Price, less tax saved by depreciation, less the sale after commission and tax.', (own) => price - (own.shield ?? 0) - near(s.cash * at(s.f, 2)), 0.0003),
      amount('lease', 'Cost of leasing', s.lease, 'The rents fall today and at the ends of years 1 and 2. The tax is saved at the ends of years 1 to 3.'),
      amount('same', 'Selling price at which both cost the same', s.same, 'Work back: cash needed at the end, then before tax, then before commission.', (own) => near((((price - (own.shield ?? 0) - (own.lease ?? 0)) / at(s.f, 2) - (s.book * tax) / 100) / (1 - tax / 100)) / (1 - fee / 100)), 0.002),
    ],
    answer: [
      { text: `**(a) Rate**\nRents and instalments are fixed by contract, and the lease replaces the loan. So take what the loan costs after tax: ${loan}% × ${(100 - tax) / 100} = **${k}%**.` },
      { text: `**(b) Owning**\nAt ${k}% the loan is worth just the price, so no loan table is needed.`, tables: [closing(byYear([['Depreciation (₹)', s.dep], ['Tax saved (₹)', s.saved], [`Factor at ${k}%`, s.f.map(f4)], ['Present value (₹)', s.pvs]]), ['**Total**', '', '', '', `**${num(s.shield)}**`])] },
      { text: `Written down value after ${YEARS} years: ${inr(s.book)}. Selling price less commission: ${num(sale)} × ${(100 - fee) / 100} = ${inr(s.got)}. ${gain ? 'Gain' : 'Loss'}: ${inr(Math.abs(s.got - s.book))}. Tax ${gain ? 'on it' : 'saved'}: ${inr(near((Math.abs(s.got - s.book) * tax) / 100))}. Cash: ${inr(near(s.cash))}, worth × ${f4(at(s.f, 2))} = ${inr(near(s.cash * at(s.f, 2)))}.\nCost of owning: ${num(price)} − ${num(s.shield)} − ${num(near(s.cash * at(s.f, 2)))} = **${inr(s.own)}**.` },
      { text: `**(c) Leasing**\nRents: ${num(rent)} × (1 + ${f4(at(s.f, 0))} + ${f4(at(s.f, 1))}) = ${num(near(rent * s.early))}.\nTax saved: ${num((rent * tax) / 100)} × ${f4(sum(s.f))} = ${num(near(((rent * tax) / 100) * sum(s.f)))}.\nCost of leasing: **${inr(s.lease)}**. ${buy ? 'Owning' : 'Leasing'} is cheaper by ${inr(Math.abs(adv))}.` },
      { text: `**(d) The selling price that makes both equal**\nCash needed at the end: (${num(price)} − ${num(s.shield)} − ${num(s.lease)}) ÷ ${f4(at(s.f, 2))} = ${inr(near(s.needCash))}.\nBefore tax: (${num(near(s.needCash))} − ${tax}% × ${num(s.book)}) ÷ ${(100 - tax) / 100} = ${inr(near(s.needNet))}.\nBefore commission: ÷ ${(100 - fee) / 100} = **${inr(s.same)}**.` },
      {
        text: [
          '**(e) Advice**',
          buy
            ? tight
              ? `**Better lease, although owning looks cheaper by ${inr(Math.abs(adv))}.** The selling price has to fall by only about ${share}%, to ${inr(s.same)}, and the lead is gone. ${c.worry} With a lease, the lessor bears this risk.`
              : `**Buy.** It is cheaper by ${inr(Math.abs(adv))}, and the selling price may fall by about ${share}%, to ${inr(s.same)}, before the lease wins. ${c.worry} If the firm fears a deeper fall than this, it should lease.`
            : `**Lease.** It is cheaper by ${inr(adv)}. Owning would win only if ${c.the} fetched more than ${inr(s.same)}, about ${share}% above the expected price. ${c.worry} This makes a higher price less likely, and with a lease the risk lies with the lessor.`,
          'Before signing, the firm should read what the contract says about damage and about giving the asset back early.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Rate of ${k}%, with the reason that the lease replaces a loan`),
      step(1, `Tax saved by depreciation: ${inr(s.shield)}`),
      step(1, `Sale after commission and tax, with the ${gain ? 'gain' : 'loss'} measured against ${inr(s.book)}`),
      step(1, `Cost of owning of ${inr(s.own)}`),
      step(1, `Cost of leasing of ${inr(s.lease)}, with rents and tax saved on their own days`),
      step(1, `Selling price of ${inr(s.same)} at which both ways cost the same`),
      step(1, 'Advice that weighs the lead against the risk of a lower selling price'),
    ],
    watch: ['The first rent is paid today and needs no factor.', 'The commission lowers the cash and the gain.', 'For (d), take tax and commission out in the right order: first tax, then commission.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [price, loan, pct, sale, fee, rent, tax] = [/It costs ₹ ([\d,]+),/, /this sum at (\d+)% a year/, /For tax, (\d+)% a year/, /sold for ₹ ([\d,]+)/, /commission of (\d+)%/, /rents of ₹ ([\d,]+)/, /Tax at (\d+)%/].map((r) => grab(s, r)) as [number, number, number, number, number, number, number];
  const k = rateAfterTax(loan, tax);
  const x = sums({ price, pct, tax, k, rent, sale, fee });
  // At the price found, owning costs the same as the lease.
  const again = sums({ price, pct, tax, k, rent, sale: x.same, fee });
  const t = s.answer[5]?.text ?? '';
  return Math.abs(again.own - x.lease) <= 2 && (x.own > x.lease ? t.includes('**Lease.**') : /\*\*(Buy\.|Better lease)/.test(t)) && Math.abs(x.book - price * (1 - pct / 100) ** YEARS) < 0.01
    && agrees(s, { shield: x.shield, own: x.own, lease: x.lease, same: x.same });
}

export const resaleUnit = unitsFor('V13')(3, 'What the asset must still be worth', 'Rate, cost of owning with falling depreciation, rents in advance, the selling price at which both ways are equal, and advice', { build: patient(build, 500), verify });
