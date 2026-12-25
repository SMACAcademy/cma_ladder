/** V27.d2: a REIT wants to buy a tower from its sponsor: NAV and discount, room for debt, new units, cash for each unit before and after, and a judgement. */
import type { Rng } from '@/generators/rng';
import { TRUSTS } from '@/content/V/V27.rules';
import { toDecimals } from '@/engine/math/round';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, unitCheck } from '../P11/finance.kit';
import { near, patient } from '../P16/K16.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const NAMES = ['Palash REIT', 'Amaltas REIT', 'Chameli REIT', 'Gulmohar REIT', 'Champak REIT'] as const;
const SPONSORS = ['Vindhya Estates', 'Kaveri Realty', 'Aravali Developers', 'Konark Properties'] as const;
const WHAT = [{ one: 'an office park', it: 'office park' }, { one: 'a shopping centre', it: 'shopping centre' }, { one: 'an office tower', it: 'office tower' }] as const;
const cr = (x: number) => `${inr(x)} crore`;
const int = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-7);
const p2 = (x: number) => toDecimals(x, 2);
const edgy = (x: number) => { const v = Math.abs(x) * 100; return Math.abs(v - Math.floor(v) - 0.5) < 0.03; };

function build(rng: Rng): DeskSheet | null {
  const name = rng.pick(NAMES);
  const sponsor = rng.pick(SPONSORS);
  const what = rng.pick(WHAT);
  const n = rng.pick([20, 24, 25, 30, 32]);
  // Whole numbers first: the price of the new units and their number, then price, NAV and assets around them.
  const issue = rng.step(180, 380, 10);
  const fresh = rng.int(2, 8);
  const price = issue + rng.pick([4, 5, 6, 8]);
  const nav = near(price / rng.pick([0.82, 0.85, 0.88, 0.9, 0.92]));
  const value = rng.step(6000, 14_000, 100);
  const net = value - n * nav;
  const cash = rng.step(80, 300, 10);
  const loan = rng.step(500, 1800, 100);
  const buy = loan + fresh * issue;
  const rate = rng.pick([7.5, 8, 8.5]);
  const interest = (loan * rate) / 100;
  const rent = interest + rng.step(20, 160, 10);
  const cost = rng.step(20, 60, 5);
  const flow = near((n * price * rng.pick([0.065, 0.07, 0.075]) + cost) / 9) * 10;
  const [r0, rAll, r1] = [net / value, (net + buy) / (value + buy), (net + loan) / (value + buy)].map((x) => 100 * x) as [number, number, number];
  const most = (TRUSTS.reitDebt / 100) * (value + buy) - net;
  const paid0 = 0.9 * flow - cost;
  const paid1 = 0.9 * (flow + rent - interest) - cost;
  const [u0, u1] = [paid0 / n, paid1 / (n + fresh)];
  const nav1 = (value + buy - net - loan) / (n + fresh);
  const fall = 100 * (1 - (net + loan) / ((TRUSTS.reitDebt / 100) * (value + buy)));
  const own = (100 * rent) / buy;
  if (buy % 100 !== 0 || buy < 1200 || buy > 3400 || net < 1500 || !int(most, interest, paid0, paid1) || rAll < 50.2 || r0 < 18 || r1 < 27 || r1 > 46 || r1 < r0 + 0.5 || own < 7 || own > 9.2 || loan < 0.25 * buy || price < 150 || price > 420) return null;
  if (Math.abs(u1 - u0) < 0.15 || [u0, u1, nav1, r0, rAll, r1, fall, (100 * (nav - price)) / nav, (100 * u0) / price, (100 * u1) / issue].some(edgy)) return null;
  const better = u1 > u0;
  const pc = (x: number) => `${p2(x)}%`;
  return {
    prompt: {
      text: `${name} owns let office buildings, held through special purpose vehicles (SPVs). The valuer puts them at ${cr(value)}. Loans come to ${cr(net + cash)}, and the trust holds ${cr(cash)} in cash. There are ${n} crore units, which trade at ₹ ${price}.\n\n${sponsor}, the sponsor, offers ${what.one} for ${cr(buy)}. Two independent valuers have confirmed this value. The manager wants to pay ${cr(loan)} of the price by a new loan at ${toDecimals(rate, 1)}% interest and the rest by new units at ₹ ${issue}.\n\nThe SPVs have net distributable cash flows of ${cr(flow)} a year. The ${what.it} would add ${cr(rent)} a year, before the interest on the new loan. The SPVs hand on 90% of their net distributable cash flows. The trust spends ${cr(cost)} a year on its own running and distributes all the rest.\n\n(a) Find the net asset value (NAV) of a unit. At which discount to it does the unit trade?\n(b) How high are the net borrowings now, in per cent of the value of the assets? Could the trust pay the whole price by loans? How much could it borrow for the purchase at the most?\n(c) Work out the number of new units, and the net borrowings and the NAV after the plan of the manager.\n(d) Compare the cash for each unit in a year before and after the purchase. What yield do the units give at ₹ ${price} today, and what yield do buyers of the new units get at ₹ ${issue}?\n(e) Should the unit holders agree? Judge the plan, name the steps that the rules ask for before the deal, and say how far values may fall before the limit for debt is reached.`,
    },
    conventions: [
      'Go by the SEBI rules in force in December 2026: the net borrowings of a REIT may not go beyond 49% of the value of its assets, and beyond 25% a further loan needs a credit rating and the approval of the unit holders.',
      'Net borrowings are loans less cash. The value of the assets is taken without cash. Leave aside costs of the deal and tax. Interest on the new loan is paid by the SPV and lowers its cash flows. Amounts for one unit and percentages have two decimal places.',
    ],
    checkpoints: [
      rupeeCheck('nav', 'NAV of a unit now (₹)', nav, 'Assets without cash, less net borrowings, over all units.', undefined, 0),
      rupeeCheck('most', 'Highest loan for the purchase (₹ crore)', near(most), 'After the purchase the assets are larger. Take 49% of the new total and subtract what is owed already.', (o) => near((TRUSTS.reitDebt / 100) * (value + buy) - (value - n * (o.nav ?? 0))), 0),
      unitCheck('fresh', 'New units (crore)', fresh, 'Only the part of the price that the loan does not cover comes from new units.'),
      rupeeCheck('paid0', 'Cash for all holders before the purchase (₹ crore)', near(paid0), 'Take 90% of the cash flows of the SPVs, then the expenses of the trust.', undefined, 0),
      rupeeCheck('paid1', 'Cash for all holders after the purchase (₹ crore)', near(paid1), 'New cash flow less interest on the new loan, and 90% of this.', (o) => (o.paid0 ?? 0) + near(0.9 * (rent - interest)), 0),
    ],
    answer: [
      { text: `**(a) NAV and price**\n- Net borrowings: ${num(net + cash)} − ${num(cash)} = ${cr(net)}\n- NAV: (${num(value)} − ${num(net)}) ÷ ${n} = **₹ ${num(nav)}**\n- Discount: (${num(nav)} − ${price}) ÷ ${num(nav)} = **${pc((100 * (nav - price)) / nav)}**` },
      { text: `**(b) Room for debt**\n- Now: ${num(net)} ÷ ${num(value)} = **${pc(r0)}**\n- All by loans: (${num(net)} + ${num(buy)}) ÷ (${num(value)} + ${num(buy)}) = ${num(net + buy)} ÷ ${num(value + buy)} = ${pc(rAll)}. This is above 49%, so it is **not allowed**. A vote of the holders cannot change this.\n- Highest loan: 49% × ${num(value + buy)} − ${num(net)} = **${cr(most)}**` },
      { text: `**(c) After the plan**\n- New units: (${num(buy)} − ${num(loan)}) ÷ ₹ ${issue} = ${num(buy - loan)} ÷ ${issue} = **${num(fresh)} crore units**, so ${num(n + fresh)} crore in all\n- Net borrowings: (${num(net)} + ${num(loan)}) ÷ ${num(value + buy)} = **${pc(r1)}**\n- NAV: (${num(value + buy)} − ${num(net + loan)}) ÷ ${num(n + fresh)} = **₹ ${p2(nav1)}**. It falls by ₹ ${p2(nav - nav1)}, as the new units are sold below the NAV.` },
      {
        text: '**(d) Cash for a unit**',
        tables: [{ head: ['Particulars (₹ crore)', 'Before', 'After'], rows: [['Cash flows of the SPVs', num(flow), num(flow + rent)], [`Less: interest, ${num(loan)} × ${toDecimals(rate, 1)}%`, '', num(interest)], ['Net distributable cash flows', num(flow), num(flow + rent - interest)], ['Handed on to the trust, 90%', num(near(0.9 * flow)), num(near(0.9 * (flow + rent - interest)))], ['Less: expenses of the trust', num(cost), num(cost)], ['**Cash for all holders**', `**${num(paid0)}**`, `**${num(paid1)}**`], ['Units in crore', num(n), num(n + fresh)], ['**For a unit**', `**₹ ${p2(u0)}**`, `**₹ ${p2(u1)}**`]] }],
      },
      { text: `Yield today: ${p2(u0)} ÷ ${price} = **${pc((100 * u0) / price)}**. Yield of the new units: ${p2(u1)} ÷ ${issue} = **${pc((100 * u1) / issue)}**.` },
      {
        text: [
          '**(e) Judgement**',
          better
            ? `1. **For the plan:** each unit gets ₹ ${p2(u1 - u0)} more in cash a year. The ${what.it} brings ${pc(own)} on its price, and this is enough to pay the loan at ${toDecimals(rate, 1)}% and the new holders.`
            : `1. **Against the plan:** each unit gets ₹ ${p2(u0 - u1)} less in cash a year. The ${what.it} brings ${pc(own)} on its price. After the interest of ${toDecimals(rate, 1)}% and the payments on the new units, this is not enough to keep the old level.`,
          `2. **Also ${better ? 'to be weighed' : 'against it'}:** the NAV of a unit falls from ₹ ${num(nav)} to ₹ ${p2(nav1)}. Whoever sells new units below their worth gives a part of the buildings to the buyers.`,
          `3. **Debt:** the net borrowings rise from ${pc(r0)} to ${pc(r1)}. The values may then fall by 1 − ${num(net + loan)} ÷ (49% × ${num(value + buy)}) = **${pc(fall)}** before the limit of 49% is reached. ${fall < 15 ? 'This is a thin cushion for buildings that can lose tenants.' : 'This leaves a fair cushion, but interest has to be paid in bad years as well.'}`,
          `4. **Steps before the deal:** independent values, as the seller is the sponsor, and full information for the holders. A credit rating, as the net borrowings are beyond 25% after the purchase. And the approval of the holders, in a vote without the units of ${sponsor}.`,
          better
            ? '5. **View:** the holders can agree if the rents of the new building are safe for some years. They may ask for a higher price of the new units.'
            : '5. **View:** the holders should say no to this plan. A lower price for the building, or a sale of new units nearer to their NAV, could change the picture.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `NAV of ₹ ${num(nav)}`),
      step(0.5, `Discount of ${pc((100 * (nav - price)) / nav)}`),
      step(1, `Net borrowings ${pc(r0)} now, ${pc(rAll)} if all is paid by loans: not allowed`),
      step(1, `Highest loan: ${cr(most)}`),
      step(1, `${num(fresh)} crore new units, net borrowings ${pc(r1)}, NAV ₹ ${p2(nav1)}`),
      step(1, `Before: ${cr(paid0)}, or ₹ ${p2(u0)} a unit`),
      step(1, `After: ${cr(paid1)}, or ₹ ${p2(u1)} a unit, with both yields`),
      step(1, `Judgement with cash, NAV and debt, the cushion of ${pc(fall)}, and the steps before the deal`),
    ],
    watch: [
      'Test the limit for debt with the assets after the purchase.',
      'Interest on the new loan lowers the cash flow of the SPVs, before the 90% are taken.',
      'Compare the cash for one unit, as the number of units grows.',
      'New units below the NAV lower the NAV of the old ones, even if the building is bought at a fair price.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [value, gross, cash, n, buy, loan, rate, issue, flow, rent, cost] = [g(/puts them at ₹ ([\d,]+) crore/), g(/Loans come to ₹ ([\d,]+) crore/), g(/holds ₹ ([\d,]+) crore in cash/), g(/are (\d+) crore units/), g(/for ₹ ([\d,]+) crore\. Two/), g(/to pay ₹ ([\d,]+) crore/), g(/loan at ([\d.]+)% interest/), g(/new units at ₹ (\d+)\./), g(/cash flows of ₹ ([\d,]+) crore/), g(/would add ₹ ([\d,]+) crore/), g(/trust spends ₹ ([\d,]+) crore/)];
  const net = gross - cash;
  const most = 0.49 * (value + buy) - net;
  const paid0 = flow - 0.1 * flow - cost;
  const paid1 = paid0 + 0.9 * (rent - (loan * rate) / 100);
  const fresh = (buy - loan) / issue;
  const text = s.answer.map((a) => a.text).join('\n');
  const verdict = text.includes(paid1 / (n + fresh) > paid0 / n ? 'the holders can agree' : 'the holders should say no');
  return verdict && loan < most && net + buy > 0.49 * (value + buy) && s.guide.length === 8 && agrees(s, { nav: near((value - net) / n), most: near(most), fresh: near(fresh), paid0: near(paid0), paid1: near(paid1) });
}

export const trustUnit = wholeQuestion(unitsFor('V27')(2, 'A REIT buys from its sponsor', 'NAV and discount, room for debt, new units, cash and yield for each unit before and after the purchase, and a judgement with the steps that the rules ask for', { build: patient(build, 30_000), verify }));
