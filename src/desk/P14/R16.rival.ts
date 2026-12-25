/** R16.d3: an exporter looks back. Real rate, gain on a unit then and now, a rival from another country, the price that would be needed, and what to do. */
import { paceRate, realIndex } from '@/engine/markets/parity';
import { CHF, placeOf } from '@/generators/R/R16.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { EUR, GBP, USD, agrees, amount, fc, fc2, grab, inr, near, patient, pickTrader, plain, plainCheck, priceCheck, r4, step, typed, unitsFor } from './R13.kit';

const ten = (x: number) => Math.round(x * 10_000 + 1e-6);
const one = (x: number) => x.toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const g = (x: number) => (1 + x / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const unsure = (x: number) => Math.abs(x - Math.floor(x) - 0.5) < 0.02;
const RIVALS = ['Vietnam', 'Turkey', 'Morocco', 'Mexico', 'Indonesia', 'Thailand'] as const;

function build(rng: Rng): DeskSheet | null {
  const worse = rng.bool(0.6);
  const [t, c] = [pickTrader(rng), rng.pick([USD, EUR, GBP, CHF])];
  const rival = rng.pick(RIVALS);
  const s = rng.int(c.mid[0] * 2, c.mid[1] * 2) / 2;
  const [h, f] = [rng.int(15, 26), rng.int(6, 13)];
  const pace = paceRate(s, h, f);
  const now = Math.round(pace * (1 + ((worse ? -1 : 1) * rng.int(22, 65)) / 1000) * 2) / 2;
  const price = rng.int(12, 90) * 500;
  const cost = near((price * s * rng.int(80, 88)) / 100 / 1000) * 1000;
  const [then, cost2] = [price * s - cost, near(cost * (1 + h / 100))];
  const price2 = price * (1 + f / 100);
  const gain = near(price2 * now) - cost2;
  const wanted = near(then * (1 + h / 100));
  const need = (cost2 + wanted) / now;
  const idx = realIndex(s, now, h, f);
  const lift = (need / price2 - 1) * 100;
  if (h - f < 5 || one((100 / Math.round(idx * 100) * 100 - 1) * 100) !== one(lift) || [price2 * now, cost * (1 + h / 100), then * (1 + h / 100), need].some(unsure) || gain < 20_000 || Math.abs(gain - wanted) < 10_000 || unsure(idx * 10) || now < s * 1.05 || !Number.isInteger(price * s)) return null;
  return {
    prompt: {
      text: `Three years ago, **${t.firm}** sold a load of ${t.sells} in ${placeOf(c)} for **${fc(c, price)}**, and the ${c.one} stood at **₹ ${r4(s)}**. The load cost the firm **${inr(cost)}**. Since then, prices have risen by **${h}%** in India and by **${f}%** in ${placeOf(c)}. The firm’s cost and its price abroad have moved with them. The ${c.one} now stands at **₹ ${r4(now)}**.\n\nThe finance head writes to the board: “The rupee has fallen by a good deal in three years, so our exports must be doing better than ever.”\n\n(a) At which rate would the ${c.one} stand today if it had just kept pace with prices?\n(b) Work out the index of the real rate of exchange, with 100 for three years ago. What does it say about the statement of the finance head?\n(c) What does the firm gain on a load now, and what did it gain then? How much would it have to gain now to have the same worth in goods?\n(d) Which price in ${c.many} would bring this gain at the rate of today? By how many per cent is it ${worse ? 'above' : 'below'} the price that the firm gets now?\n(e) The strongest rival comes from ${rival}. Its currency has just kept pace with prices. ${worse ? `Advise the board: should the firm raise its price as in (d)?` : 'Advise the board: how should the firm use its better position?'}`,
    },
    conventions: [`Rates give the rupees for one ${c.one}. Real rate = rate in rupees × price level abroad ÷ price level in India.`, `Round rates to four decimal places, the index to one, rupees and ${c.many} to whole units.`],
    checkpoints: [
      priceCheck('pace', 'Rate that keeps pace with prices', pace, 'Growth of prices in India on top.'),
      plainCheck('index', 'Index of the real rate, times 10 (104.5 is 1045)', near(idx * 10), 'Rate now ÷ rate that keeps pace with prices.', (o) => (now * 10_000 * 1000) / (o.pace ?? 1), 1),
      amount('gain', 'Gain on a load now', gain, 'Both price and cost have risen.', undefined, 0.0005),
      amount('wanted', 'Gain with the same worth in goods', wanted, 'The gain of then, with Indian inflation.', undefined, 0.0005),
      plainCheck('need', `Price that is needed, in ${c.sign}`, near(need), 'Cost and wanted gain in rupees, changed at the rate of today.', (o) => (cost2 + (o.wanted ?? 0)) / now, 1),
    ],
    answer: [
      { text: `**(a) Rate that keeps pace with prices**\n${r4(s)} × ${g(h)} ÷ ${g(f)} = **${r4(pace)}** ${typed(ten(pace))}` },
      { text: `**(b) Real rate**\n${r4(now)} ÷ ${r4(s)} × ${g(f)} ÷ ${g(h)} × 100 = **${one(idx)}** ${typed(near(idx * 10))}\nThe ${c.one} costs ${one((now / s - 1) * 100)}% more than three years ago, but ${one((pace / s - 1) * 100)}% would have been needed to make up for prices. ${worse ? 'In real terms the rupee has become **dearer**. **The statement is wrong**: a fall of the nominal rate says nothing as long as costs run ahead.' : 'In real terms the rupee has become **cheaper**. **The statement is right**, but its reason is not: what counts is that the rate has risen by more than the gap in prices.'}` },
      { text: `**(c) Gain on a load**\nThen: ${plain(price)} × ${r4(s)} − ${plain(cost)} = **${inr(then)}**\nNow: ${fc2(c, price2)} × ${r4(now)} − ${plain(cost2)} = **${inr(gain)}**\nSame worth in goods: ${plain(then)} × ${g(h)} = **${inr(wanted)}**\nThe firm is **${worse ? 'worse' : 'better'} off** by ${inr(Math.abs(gain - wanted))} on each load, in money of today.` },
      { text: `**(d) Price for the old worth**\n(${plain(cost2)} + ${plain(wanted)}) ÷ ${r4(now)} = **${fc(c, near(need))}**\nThe firm gets ${fc2(c, price2)} now. The price needed is ${one(Math.abs(lift))}% ${worse ? 'higher' : 'lower'}. This is the same gap as in the index: 100 ÷ ${idx.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.` },
      {
        text: worse
          ? `**(e) Advice**\n**The firm should not simply raise its price.** The rival’s costs in ${c.many} have risen by no more than prices in ${placeOf(c)}. It can keep its price, and buyers would turn to it.\nBetter ways:\n- save costs, or buy materials abroad where they have become cheaper in rupees,\n- offer what the rival lacks: quality, short delivery times, service. Then a part of the ${one(Math.abs(lift))}% can be asked for,\n- look for markets whose currency has gained against the rupee in real terms,\n- plan with real rates, and cover single orders with forward contracts. Cover fixes a rate, but it cannot win back a loss in real terms.`
          : `**(e) Advice**\nThe firm has room of ${one(Math.abs(lift))}% in its price against a rival who stands where it stood. **It should not give all of it away.** It can:\n- lower the price a little where this wins large orders,\n- keep the rest as a gain, and spend a part on quality, service and machines that save costs,\n- set aside a reserve, as the real rate may swing back,\n- cover orders that are booked, so that the good rate is kept for them.\nA price that is lowered now is hard to raise later. So a discount for a limited time is wiser than a new price list.`,
      },
    ],
    guide: [
      step(1, `Rate that keeps pace with prices: ${r4(pace)}`),
      step(1, `Index of the real rate: ${one(idx)}`),
      step(0.5, `Statement judged: ${worse ? 'wrong, the rupee is dearer in real terms' : 'right in result, but the reason lies in the real rate'}`),
      step(1, `Gain now: ${inr(gain)}, then: ${inr(then)}`),
      step(0.5, `Gain with the same worth in goods: ${inr(wanted)}`),
      step(1, `Price needed: ${fc(c, near(need))}, ${one(Math.abs(lift))}% ${worse ? 'above' : 'below'} the price of now`),
      step(1, `Advice with the rival in view: ${worse ? 'no simple rise of the price' : 'no full discount'}`),
      step(1, 'Two or more ways that fit the case'),
    ],
    watch: [
      'Do not compare the gain of now with that of then without looking at inflation.',
      'Prices abroad have risen as well. They help the exporter.',
      'Cover with forward contracts guards single payments, and not the position in the market.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, s0, c0, h, f, s1] = [grab(s, / for \*\*\D+([\d,]+\d)\*\*, and/), grab(s, /stood at \*\*₹ ([\d.]+\d)/), grab(s, /cost the firm \*\*₹ ([\d,]+\d)/), grab(s, /by \*\*(\d+)%\*\* in India/), grab(s, /and by \*\*(\d+)%/), grab(s, /now stands at \*\*₹ ([\d.]+\d)/)];
  const cost = near((c0 * (100 + h)) / 100);
  const wanted = near(((p * s0 - c0) * (100 + h)) / 100);
  const pace = (s0 * (100 + h)) / (100 + f);
  return (s.answer[1]?.text ?? '').includes(s1 < pace ? 'The statement is wrong' : 'The statement is right')
    && agrees(s, { pace: near(pace * 10_000), index: near((s1 / pace) * 1000), gain: near((p * (100 + f) * s1) / 100) - cost, wanted, need: near((cost + wanted) / s1) });
}

export const rivalUnit = unitsFor('R16')(3, 'Has the weak rupee helped us?', 'Rate that keeps pace with prices, the real rate as an index, the gain on a load then and now, the price that is needed, and advice with a rival in view', { build: patient(build, 3000), verify });
