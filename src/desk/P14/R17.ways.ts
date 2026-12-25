/** R17.d1, whole question: one bill or receipt, four ways, three later rates. Cost or receipt of each way, even points, how a wrong expectation changes the choice, and a recommendation. */
import { contractsFor, evenWith, isUsed, premiumLater, rateWithOption } from '@/engine/markets/currencyHedge';
import { toDecimals } from '@/engine/math/round';
import { monthsText, pct } from '@/generators/R/R17.shared';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { EUR, GBP, SGD, USD, agrees, amount, cellNumber, fc, grab, inr, near, patient, pickTrader, plain, priceCheck, r4, step, typed, unitsFor, whole } from './R13.kit';

const ten = (x: number) => near(x * 10_000);
const two = (x: number) => toDecimals(x, 2);

function build(rng: Rng): DeskSheet | null {
  const [t, c, pay] = [pickTrader(rng), rng.pick([USD, EUR, GBP, SGD]), rng.bool(0.55)];
  const months = rng.pick([3, 4, 6]);
  const s0 = rng.int(c.mid[0], c.mid[1]);
  const n = rng.int(10, 60) * 10_000;
  const forward = Math.round(s0 * (1 + (months * rng.int(25, 38)) / 12_000) * 20) / 20;
  const f0 = Math.round((forward + rng.int(2, 8) * 0.05) * 20) / 20;
  const gap = rng.int(1, 5) * 0.05;
  const strike = Math.round(forward);
  const inside = Math.max(0, pay ? forward - strike : strike - forward);
  const o = { strike, premium: Math.round((inside + (s0 * rng.int(9, 15)) / 1000) * 20) / 20, ratePct: rng.pick([8, 9, 10, 12]), t: months / 12 };
  const wide = Math.round((s0 * rng.int(5, 8)) / 100);
  const later = [strike - wide, strike, strike + wide] as const;
  const side = pay ? 'pay' : 'receive';
  const z = pay ? 1 : -1;
  const lots = contractsFor(n, 1000);
  const futures = f0 - gap;
  const prem = premiumLater(o);
  const rows = later.map((s) => ({ s, open: n * s, call: n * rateWithOption(side, o, s) }));
  const fixed = { forward: n * forward, futures: n * futures };
  const even = evenWith(side, o, forward);
  const limit = strike + z * prem;
  const bad = (pay ? rows[2] : rows[0]) as (typeof rows)[0];
  const good = (pay ? rows[0] : rows[2]) as (typeof rows)[0];
  const lapse = good.s;
  const extra = Math.abs(bad.call - fixed.forward);
  if (![fixed.forward, fixed.futures, n * prem, n * o.premium, ...rows.map((r) => r.call)].every((x) => whole(x)) || Math.abs(futures - forward) < 0.04 || extra < 20_000 || (pay ? even <= lapse || even >= strike : even >= lapse || even <= strike) || Math.abs(ten(even) - even * 10_000) > 0.4) return null;
  const kind = pay ? 'call' : 'put';
  const Cost = pay ? 'Cost' : 'Receipt';
  const better = pay ? futures < forward : futures > forward;
  const cell = (x: number) => plain(near(x));
  return {
    prompt: {
      text: `**${t.firm}** will ${pay ? 'pay' : 'receive'} **${fc(c, n)}** for ${pay ? t.buys : t.sells} in **${monthsText(months)}**. The contract is signed, and the sum is certain. The firm looks at four ways:\n- **No cover.** The ${c.many} are ${pay ? 'bought' : 'sold'} at the spot rate of the day.\n- **Forward contract** with a bank at **₹ ${two(forward)}**.\n- **Futures** at **₹ ${two(f0)}**. One contract is for ${fc(c, 1000)}. The firm expects that on the day of payment the futures price will lie **₹ ${two(gap)}** above the spot rate.\n- **Option:** a ${kind} at an exercise price of **₹ ${two(strike)}** for a premium of **₹ ${two(o.premium)}**, to be paid today. The firm borrows at **${pct(o.ratePct)}** a year.\n\nThe treasurer wants to see three spot rates for the day of payment: ₹ ${later[0]}, ₹ ${later[1]} and ₹ ${later[2]}.\n\n(a) How many futures contracts are needed, and does the firm buy or sell them? Which rate and which sum in rupees do they give?\n(b) Draw up a table of the ${pay ? 'rupees paid' : 'rupees received'} for each way at the three spot rates.\n(c) ${pay ? 'Below' : 'Above'} which spot rate does the option beat the forward contract? What is the ${pay ? 'highest cost' : 'lowest receipt'} with the option?\n(d) The head of ${pay ? 'purchases' : 'sales'} is sure that the ${c.one} will ${pay ? 'fall' : 'rise'} and wants no cover. What is at stake?\n(e) Recommend one way and give your reasons. When would you choose another one?`,
    },
    conventions: [`Rates, prices and premium are in rupees for one ${c.one}. The premium carries simple interest until the day of payment, and a month is a twelfth of a year.`, 'Charges, the margin and interest on it are left out of the figures.'],
    checkpoints: [
      priceCheck('future', 'Rate that the futures give', futures, 'First futures price less last basis.'),
      amount('sum', `${Cost} with futures`, near(fixed.futures), 'Sum × this rate.', (x) => (n * (x.future ?? 0)) / 10_000, 0.0001),
      priceCheck('premium', 'Premium for one unit with its interest', prem, 'Simple interest for the months until payment.'),
      priceCheck('limit', `${pay ? 'Highest cost' : 'Lowest receipt'} of one unit with the option`, limit, `Exercise price ${pay ? 'plus' : 'less'} premium with interest.`, (x) => strike * 10_000 + z * (x.premium ?? 0)),
      priceCheck('even', 'Spot rate at which option and forward contract are equal', even, 'Here the option lapses. Compare with the forward rate.', (x) => forward * 10_000 - z * (x.premium ?? 0)),
      amount('lapse', `${Cost} with the option at ₹ ${lapse}`, near(good.call), 'The option lapses, but its premium counts.', (x) => n * (lapse + (z * (x.premium ?? 0)) / 10_000), 0.0001),
    ],
    answer: [
      { text: `**(a) Futures**\n${plain(n)} ÷ 1,000 = **${lots} contracts**. The firm fears a ${pay ? 'dearer' : 'cheaper'} ${c.one}, so it **${pay ? 'buys' : 'sells'}** them.\nRate: ${two(f0)} − ${two(gap)} = **₹ ${r4(futures)}** ${typed(ten(futures))}\n${Cost}: ${plain(n)} × ${r4(futures)} = **${inr(near(fixed.futures))}**\nExample at ₹ ${later[2]}: the futures close at ₹ ${two(later[2] + gap)} and ${(later[2] + gap - f0) * z > 0 ? 'gain' : 'lose'} ₹ ${two(Math.abs(later[2] + gap - f0))} for one unit. ${later[2]} ${later[2] + gap - f0 > 0 ? '−' : '+'} ${two(Math.abs(later[2] + gap - f0))} = ${two(futures)}.` },
      {
        text: `**(b) Four ways at three rates**\nForward contract: ${plain(n)} × ${two(forward)} = ${inr(near(fixed.forward))}\nPremium with interest: ${two(o.premium)} × (1 + ${pct(o.ratePct)} × ${months}/12) = **₹ ${r4(prem)}** ${typed(ten(prem))}`,
        tables: [{ caption: `Rupees ${pay ? 'paid' : 'received'}`, head: ['Spot later', 'No cover', 'Forward', 'Futures', 'Option'], rows: rows.map((r) => [`₹ ${r.s}`, cell(r.open), cell(fixed.forward), cell(fixed.futures), `${cell(r.call)} (${isUsed(side, o, r.s) ? 'used' : 'lapses'})`]) }],
      },
      { text: `**(c) Limits of the option**\nEven with the forward contract: ${two(forward)} ${pay ? '−' : '+'} ${r4(prem)} = **₹ ${r4(even)}** ${typed(ten(even))}. ${pay ? 'Below' : 'Above'} this rate, the option is better.\n${pay ? 'Highest cost' : 'Lowest receipt'}: ${two(strike)} ${pay ? '+' : '−'} ${r4(prem)} = **₹ ${r4(limit)}** ${typed(ten(limit))}` },
      { text: `**(d) What is at stake without cover?**\nIf the view is right (₹ ${good.s}), the firm ${pay ? 'saves' : 'gains'} ${inr(near(Math.abs(good.open - fixed.forward)))} against the forward contract. If it is wrong (₹ ${bad.s}), it loses ${inr(near(Math.abs(bad.open - fixed.forward)))}. To stay open is a bet on the rate, and not a neutral choice. A firm that ${pay ? `buys ${t.buys}` : `sells ${t.sells}`} has no special knowledge of rates of exchange.\nWhoever believes in this view but wants to sleep well buys the option: at ₹ ${good.s} it still ${pay ? 'saves' : 'brings'} ${inr(near(Math.abs(good.call - fixed.forward)))} ${pay ? 'against' : 'more than'} the forward contract.` },
      { text: `**(e) Recommendation**\n**Cover the whole sum with the forward contract.** The sum is certain, the contract fits the sum and the day, and nothing has to be paid before.\n- The futures look ${better ? `better by ${inr(near(Math.abs(fixed.futures - fixed.forward)))}` : `worse by ${inr(near(Math.abs(fixed.futures - fixed.forward)))}`}. ${better ? 'But this rests on a guess of the last basis, and they need a margin and cash for daily losses. A firm with a treasury of its own may still take them.' : 'They also need a margin and cash for daily losses.'}\n- The option is ${inr(near(extra))} worse than the forward contract in the bad case. This is the price of a chance, and not of safety.\n**Choose the option instead** if the deal could still fall through, or if rivals without cover would ${pay ? 'buy cheaper after a fall' : 'cut their prices after a rise'} of the ${c.one}. A split, half forward and half option, is a fair way between the two.` },
    ],
    guide: [
      step(0.5, `${lots} contracts, ${pay ? 'bought' : 'sold'}`),
      step(1, `Futures give ₹ ${r4(futures)}, or ${inr(near(fixed.futures))}`),
      step(0.5, `Premium with interest: ₹ ${r4(prem)}`),
      step(0.5, 'Table: no cover, forward contract and futures at three rates'),
      step(1, 'Table: option at three rates, used or lapsed, with its premium'),
      step(1, `Even point with the forward contract: ₹ ${r4(even)}`),
      step(0.5, `${pay ? 'Highest cost' : 'Lowest receipt'} with the option: ₹ ${r4(limit)}`),
      step(1, 'Stakes of no cover in both directions, and named as a bet'),
      step(1, 'One way recommended, with certainty of the sum, cash on the way and price of the chance'),
    ],
    watch: [
      'An option costs its premium in any case. Count it at each of the three rates, also when the option lapses.',
      'The futures price of today is not the rate that the futures give. Take off the last basis.',
      `For a ${pay ? 'payment, the lowest' : 'receipt, the highest'} figure in a row is the best one.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const pay = t.includes('will pay **');
  const z = pay ? 1 : -1;
  const [n, m, fwd, f0, gap, k, p, rate] = [grab(s, /will (?:pay|receive) \*\*\D+([\d,]+\d)\*\*/), grab(s, /in \*\*(\d+) months/), grab(s, /with a bank at \*\*₹ ([\d.]+\d)/), grab(s, /Futures\*\* at \*\*₹ ([\d.]+\d)/), grab(s, /will lie \*\*₹ ([\d.]+\d)/), grab(s, /exercise price of \*\*₹ ([\d.]+\d)/), grab(s, /premium of \*\*₹ ([\d.]+\d)/), grab(s, /borrows at \*\*([\d.]+)%/)];
  const spots = /payment: ₹ (\d+), ₹ (\d+) and ₹ (\d+)/.exec(t)?.slice(1).map(Number) ?? [];
  const prem = p + (p * rate * m) / 1200;
  const table = s.answer[1]?.tables?.[0]?.rows ?? [];
  const best = pay ? Math.min(...spots) : Math.max(...spots);
  const withOption = (x: number) => near(n * ((pay ? Math.min(x, k) : Math.max(x, k)) + z * prem));
  return spots.length === 3 && table.length === 3
    && table.every((r, i) => {
      const x = spots[i] as number;
      return [n * x, n * fwd, n * (f0 - gap)].every((v, j) => Math.abs(cellNumber(String(r[j + 1])) - v) < 1) && cellNumber(String(r[4]).split(' (')[0]) === withOption(x);
    })
    && agrees(s, { future: near((f0 - gap) * 10_000), sum: near(n * (f0 - gap)), premium: near(prem * 10_000), limit: near((k + z * prem) * 10_000), even: near((fwd - z * prem) * 10_000), lapse: withOption(best) });
}

export const waysUnit = wholeQuestion(unitsFor('R17')(1, 'Four ways and three later rates', 'Futures, forward contract, option and no cover at three later spot rates, even points, the stakes of a view on the rate, and a recommendation', { build: patient(build, 2500), verify }));
