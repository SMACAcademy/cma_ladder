/** R14.d1, whole question: a round through three currencies. Cross quotation, direction, the money step by step, the other way round, charges, and what follows for the rates. */
import { bestWay, crossProduct, viaDirect, viaThird, type Triangle } from '@/engine/markets/crossRates';
import { drawTriangle, wayText } from '@/generators/R/R14.shared';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { aOne, USD, agrees, amount, fc2, grab, inRupees, inr, near, p2, patient, pickBank, plain, priceCheck, quoteText, quotesOf, r4, step, typed, unitsFor, type Ccy, type Quote } from './R13.kit';

const at4 = (x: number) => Math.round(x * 10_000 + 1e-6) / 10_000;

function build(rng: Rng): DeskSheet | null {
  const third = rng.bool();
  const t = drawTriangle(rng, ((third ? 1 : -1) * rng.int(22, 70)) / 100, [0.05, 0.12]);
  const c: Ccy = t.c;
  const way = bestWay(t);
  if (way !== (third ? 'third' : 'direct')) return null;
  const s = rng.pick([20, 25, 30, 40, 50, 60, 75]) * 1_00_000;
  const x = crossProduct(t.qPerV, t.vPerB);
  const [good, bad] = third ? [viaThird(t), viaDirect(t)] : [viaDirect(t), viaThird(t)];
  const [end, other] = [near(s * good), near(s * bad)];
  const gain = end - s;
  const fee = rng.int(8, 60) * 250;
  const net = gain - 3 * fee;
  const smallest = near((s * 3 * fee) / gain / 1000) * 1000;
  if (gain < 4_000 || Math.abs(net) < 1_500 || s - other < 5_000 || Math.abs(smallest - s) < 1_00_000) return null;
  const [buy, sell] = third ? [x.ask, t.qPerB.bid] : [t.qPerB.ask, x.bid];
  const v1 = s / (third ? t.qPerV.ask : t.qPerB.ask);
  const v2 = third ? v1 / t.vPerB.ask : v1 * t.vPerB.bid;
  const [m1, m2] = third ? [USD, c] : [c, USD];
  const deal = net > 0;
  const bank = pickBank(rng);
  const many = c.many;
  return {
    prompt: {
      text: `A dealer of ${bank} sees three quotations of other banks at the same moment:\n- ${inRupees(USD, t.qPerV)}\n- ${quoteText('US $', c.sign, t.vPerB)}\n- ${inRupees(c, t.qPerB)}\n\nThe dealer can use **${inr(s)}**. Each of the three banks charges **${inr(fee)}** for a deal.\n\n(a) Which quotation in rupees for one ${c.one} follows from the first two? How can you see from it, without any further figures, that a gain is possible before charges?\n(b) Follow the money through the round that gains. How many rupees come back, and what is the gain before charges?\n(c) What comes back if the dealer goes round the wrong way? Why is the loss larger than the gain of (b)?\n(d) Should the dealer make the round, if the charges are counted in? From which sum on does it pay?\n(e) Many dealers see the same screens. Which of the three rates will rise and which will fall, and when does this end?`,
    },
    conventions: [
      `The quotations give the rupees for one US dollar, the US dollars for one ${c.one} and the rupees for one ${c.one}. Bid and ask are the rates of the other banks.`,
      'Round the cross quotation to four decimal places. Do not round between the steps of a round. Round rupees to the nearest rupee.',
      'The charges are paid out of another account at the end. Give the smallest sum in (d) to the nearest thousand.',
    ],
    checkpoints: [
      priceCheck('bid', 'Bid of the cross quotation', x.bid, `Who sells ${aOne(c)} through the dollar meets two bids.`),
      priceCheck('ask', 'Ask of the cross quotation', x.ask, `Who buys ${aOne(c)} through the dollar meets two asks.`),
      amount('end', 'Rupees that come back in the right round', end, `Buy ${many} the cheap way and sell them the dear way.`, (o) => (third ? (s / ((o.ask ?? 1) / 10_000)) * t.qPerB.bid : (s / t.qPerB.ask) * ((o.bid ?? 0) / 10_000)), 0.00001),
      amount('other', 'Rupees that come back in the wrong round', other, 'Now buy the dear way and sell the cheap way.', (o) => (third ? (s / t.qPerB.ask) * ((o.bid ?? 0) / 10_000) : (s / ((o.ask ?? 1) / 10_000)) * t.qPerB.bid), 0.00001),
      amount('net', `${deal ? 'Gain' : 'Loss'} after charges`, Math.abs(net), 'Three banks, three charges.', (o) => Math.abs((o.end ?? 0) - s - 3 * fee), 0.009),
      amount('smallest', 'Sum from which the round pays', smallest, 'The gain grows with the sum, the charges do not.', (o) => (s * 3 * fee) / ((o.end ?? 0) - s), 0.009),
    ],
    answer: [
      { text: `**(a) Cross quotation**\nBid: ${r4(t.qPerV.bid)} × ${r4(t.vPerB.bid)} = **${r4(x.bid)}** ${typed(Math.round(x.bid * 10_000 + 1e-6))}\nAsk: ${r4(t.qPerV.ask)} × ${r4(t.vPerB.ask)} = **${r4(x.ask)}** ${typed(Math.round(x.ask * 10_000 + 1e-6))}\nThe direct quotation runs from ${r4(t.qPerB.bid)} to ${r4(t.qPerB.ask)}. The two **do not overlap**: ${third ? `${aOne(c)} costs ${r4(x.ask)} through the dollar and brings ${r4(t.qPerB.bid)} directly` : `${aOne(c)} costs ${r4(t.qPerB.ask)} directly and brings ${r4(x.bid)} through the dollar`}.` },
      {
        text: `**(b) The round that gains**\n${wayText(way, c)}.`,
        tables: [{
          head: ['Step', 'Working', 'Money after it'],
          rows: [
            ['Start', '', inr(s)],
            [`1. Buy ${third ? 'US dollars' : many} at the ask`, `÷ ${r4(third ? t.qPerV.ask : t.qPerB.ask)}`, fc2(m1, v1)],
            [third ? `2. Buy ${many} at the ask` : '2. Buy US dollars, bank takes ' + many + ' at its bid', third ? `÷ ${r4(t.vPerB.ask)}` : `× ${r4(t.vPerB.bid)}`, fc2(m2, v2)],
            [`3. Sell ${third ? many : 'US dollars'} at the bid`, `× ${r4(third ? t.qPerB.bid : t.qPerV.bid)}`, `**${inr(end)}**`],
          ],
        }],
      },
      { text: `Gain before charges: **${inr(gain)}**, or ${p2((good - 1) * 100)}. Check: ${r4(sell)} ÷ ${r4(buy)} − 1 gives the same rate.` },
      { text: `**(c) The wrong way**\n${wayText(third ? 'direct' : 'third', c)}: ${inr(s)} ${third ? `÷ ${r4(t.qPerB.ask)} × ${r4(t.vPerB.bid)} × ${r4(t.qPerV.bid)}` : `÷ ${r4(t.qPerV.ask)} ÷ ${r4(t.vPerB.ask)} × ${r4(t.qPerB.bid)}`} = **${inr(other)}**. The loss is ${inr(s - other)}.\nIn this direction the gap works against the dealer, and the spreads are lost **as well**. In (b) the spreads had to be taken out of the gap. So the two results are not mirror images.` },
      { text: `**(d) With charges**\n${plain(gain)} − 3 × ${plain(fee)} = ${deal ? `**${inr(net)}** gain` : `−${plain(-net)}, a **loss of ${inr(-net)}**`}.\nThe gain grows with the sum, the charges do not: ${inr(s)} × ${plain(3 * fee)} ÷ ${plain(gain)} = ${inr(near((s * 3 * fee) / gain))}, about **${inr(smallest)}**.\n**${deal ? 'The dealer should make the round' : 'The dealer should not make the round with this sum'}.** ${deal ? 'But all three deals must be fixed in the same moment. If one bank changes its quotation between two steps, the small gain is gone.' : `It would pay from about ${inr(smallest)} on, if the other banks take such sums at these rates and all three deals can be fixed in the same moment.`}` },
      { text: `**(e) What happens to the rates**\n${third ? `Dollars are bought with rupees, so **₹ per US $ rises**. ${many.charAt(0).toUpperCase() + many.slice(1)} are bought with dollars, so **US $ per ${c.sign} rises**. ${many.charAt(0).toUpperCase() + many.slice(1)} are sold for rupees, so **₹ per ${c.sign} falls**.` : `${many.charAt(0).toUpperCase() + many.slice(1)} are bought with rupees, so **₹ per ${c.sign} rises**. They are sold for dollars, so **US $ per ${c.sign} falls**. Dollars are sold for rupees, so **₹ per US $ falls**.`}\nThis ends as soon as the direct quotation and the cross quotation overlap, or when the gap no longer covers the charges. On real screens it takes seconds.` },
    ],
    guide: [
      step(1, `Cross quotation: bid ${r4(x.bid)}, ask ${r4(x.ask)}`),
      step(0.5, 'No overlap found, with the two figures that show it'),
      step(1, `Right direction: ${third ? 'through the dollar first' : 'directly first'}, with the right side in each step`),
      step(1, `Rupees at the end: ${inr(end)}, gain ${inr(gain)}`),
      step(1, `Wrong way: ${inr(other)} comes back`),
      step(0.5, 'Reason for the larger loss: gap and spreads work together'),
      step(1, `Result after three charges and smallest sum of about ${inr(smallest)}`),
      step(1, `Advice (${deal ? 'round' : 'no round'}) with the need to fix all deals at once; direction in which each rate moves, and when it ends`),
    ],
    watch: [
      'Multiply bid with bid and ask with ask. The spreads add up.',
      `You divide by the ask when you buy, and multiply by the bid when you sell.`,
      'A gain at the quotations is not yet a gain after charges.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, b, d] = quotesOf(s) as unknown as [Quote, Quote, Quote];
  const [money, fee] = [grab(s, /can use \*\*₹ ([\d,]+\d)/), grab(s, /charges \*\*₹ ([\d,]+\d)/)];
  const t: Triangle = { qPerV: a, vPerB: b, qPerB: d };
  const [one, two] = [(money / t.qPerV.ask / t.vPerB.ask) * d.bid, (money / d.ask) * b.bid * a.bid];
  const [end, other] = [near(Math.max(one, two)), near(Math.min(one, two))];
  const net = end - money - 3 * fee;
  return (s.answer[4]?.text ?? '').includes(net > 0 ? 'The dealer should make' : 'should not make the round')
    && agrees(s, { bid: near(at4(a.bid * b.bid) * 10_000), ask: near(at4(a.ask * b.ask) * 10_000), end, other, net: Math.abs(net), smallest: near((money * 3 * fee) / (end - money) / 1000) * 1000 });
}

export const roundUnit = wholeQuestion(unitsFor('R14')(1, 'A round through three currencies', 'Cross quotation, the direction that gains, the money step by step, the other way round, charges, and what happens to the rates', { build: patient(build, 1500), verify }));
