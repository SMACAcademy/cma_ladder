/** R14.d2: a firm earns dollars and must pay a third currency. Cross quotation by dividing, three ways to pay, and what each way costs in spreads. */
import { crossQuotient } from '@/engine/markets/crossRates';
import { forADollar } from '@/generators/R/R14.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { aOne, USD, agrees, amount, drawQuote, fc, foreign, grab, inRupees, inr, near, patient, pickTrader, plain, priceCheck, quoteText, quotesOf, r4, step, typed, unitsFor, type Quote } from './R13.kit';

function build(rng: Rng): DeskSheet | null {
  const t = pickTrader(rng);
  const rupees = drawQuote(rng, USD, [0.15, 0.35]);
  const leg = forADollar(rng, [0.15, 0.4]);
  if (leg.c.per === 100) return null;
  const c = leg.c;
  const x = crossQuotient(rupees, leg.q);
  // The direct quotation of the bank for a pair that is rarely asked for.
  const m = (x.bid + x.ask) / 2;
  const half = rng.int(6, 14) * 0.0125;
  const lift = rng.int(-10, 6) * 0.0125;
  const d: Quote = { bid: near((m + lift - half) * 80) / 80, ask: near((m + lift + half) * 80) / 80 };
  const dollars = rng.int(40, 180) * 1000;
  const owed = near(dollars * leg.q.bid);
  const receipt = dollars + rng.int(30, 160) * 1000;
  const [direct, cross] = [near(owed * d.ask), near(owed * (rupees.ask / leg.q.bid))];
  if (Math.abs(dollars * leg.q.bid - owed) > 1e-6 || Math.abs(direct - cross) < 4_000) return null;
  // First way: sell all dollars, buy the third currency with rupees at the better of the two rates. Second way: pay out of the dollars.
  const all = near(receipt * rupees.bid);
  const cheap = Math.min(direct, cross);
  const wayA = all - cheap;
  const wayB = near((receipt - dollars) * rupees.bid);
  if (wayB - wayA < 5_000) return null;
  const viaDollar = cross < direct;
  return {
    prompt: {
      text: `${t.firm} has received **${fc(USD, receipt)}** for ${t.sells}. On the same day it must pay **${fc(c, owed)}** for ${t.buys}. Its bank quotes:\n- ${inRupees(USD, rupees)}\n- ${quoteText(c.sign, 'US $', leg.q)}\n- ${inRupees(c, d)}\n\n(a) Work out the quotation in rupees for one ${c.one} that follows from the first two. Why is the bid divided by the ask here, and not by the bid?\n(b) Suppose the firm sells all its dollars and pays with rupees. Is it cheaper to buy the ${c.many} directly, or by way of the dollar? How many rupees does the payment cost in each case?\n(c) The treasurer has another idea: “We have dollars. Why should we go into rupees at all?” How many dollars are needed for the payment, and how many rupees are left if only the rest is sold?\n(d) By how much is the way of (c) better than the better one of (b)? Explain where the difference comes from, and what the treasurer should agree with the bank for the future.`,
    },
    conventions: [`The quotations give the rupees for one US dollar, the ${c.many} for one US dollar and the rupees for one ${c.one}. Bid and ask are the rates of the bank.`, 'Round the cross quotation to four decimal places, but work on with unrounded figures. Round rupees to the nearest rupee. There are no other charges.'],
    checkpoints: [
      priceCheck('bid', 'Bid of the cross quotation', x.bid, `Who sells ${c.many} first buys dollars with them.`),
      priceCheck('ask', 'Ask of the cross quotation', x.ask, `Who buys ${c.many} first buys dollars with rupees.`),
      amount('direct', 'Payment with rupees, bought directly', direct, 'The bank sells at its ask.', undefined, 0.00001),
      foreign('dollars', 'Dollars needed for the payment', 'US $', dollars, `The firm gives dollars and takes ${c.many}. So the bank buys dollars.`),
      amount('left', 'Rupees left if only the rest is sold', wayB, 'Take the dollars for the payment out of the receipt.', (o) => near((receipt - (o.dollars ?? 0)) * rupees.bid), 0.00001),
      amount('gain', 'Advantage over the better way of (b)', wayB - wayA, 'What was left in (b)? All dollars sold, less the cheaper payment.', (o) => (o.left ?? 0) - (all - Math.min(o.direct ?? 0, cross)), 0.005),
    ],
    answer: [
      { text: `**(a) Cross quotation**\nBid: ${r4(rupees.bid)} ÷ ${r4(leg.q.ask)} = **${r4(x.bid)}** ${typed(Math.round(x.bid * 10_000 + 1e-6))}\nAsk: ${r4(rupees.ask)} ÷ ${r4(leg.q.bid)} = **${r4(x.ask)}** ${typed(Math.round(x.ask * 10_000 + 1e-6))}\nWho sells ${aOne(c)} deals twice. First the ${c.one} buys dollars, and the bank sells dollars at its **ask** of ${r4(leg.q.ask)}. Then the dollars are sold at the **bid** of ${r4(rupees.bid)}. So the lower rupee rate meets the higher rate in ${c.many}.` },
      { text: `**(b) Payment with rupees**\nDirectly: ${plain(owed)} × ${r4(d.ask)} = **${inr(direct)}**.\nThrough the dollar: ${plain(owed)} ÷ ${r4(leg.q.bid)} × ${r4(rupees.ask)} = **${inr(cross)}**.\n${viaDollar ? 'The way through the dollar' : 'The direct purchase'} is cheaper by ${inr(Math.abs(direct - cross))}. ${viaDollar ? `The bank is seldom asked for this pair and quotes it with a wide spread.` : 'Two spreads on the way through the dollar cost more than the wide direct one.'}\nAll dollars sold bring ${plain(receipt)} × ${r4(rupees.bid)} = ${inr(all)}. After the cheaper payment, ${inr(wayA)} are left.` },
      { text: `**(c) Payment out of the dollars**\n${plain(owed)} ÷ ${r4(leg.q.bid)} = **${fc(USD, dollars)}**.\nLeft: ${plain(receipt)} − ${plain(dollars)} = ${fc(USD, receipt - dollars)}. Sold at the bid: × ${r4(rupees.bid)} = **${inr(wayB)}**.` },
      { text: `**(d) Comparison and advice**\n${plain(wayB)} − ${plain(wayA)} = **${inr(wayB - wayA)}** more.\n${viaDollar ? `In (b), ${fc(USD, dollars)} are sold at ${r4(rupees.bid)} and bought back at ${r4(rupees.ask)}. The difference is exactly this spread: ${plain(dollars)} × ${r4(rupees.ask - rupees.bid)}.` : 'In (b), dollars are sold for rupees and rupees for the third currency. Each time the bank earns a spread. In (c), there is only one deal for the payment.'}\n**The treasurer is right.** The firm should keep an account in dollars, as far as the rules allow, and pay bills abroad out of it. It should ask the bank for a quotation in ${c.many} for the dollar whenever such a payment is due, and sell for rupees only what is left. This does not take away the risk that rates move until the day of payment.` },
    ],
    guide: [
      step(1, `Cross quotation: bid ${r4(x.bid)}, ask ${r4(x.ask)}`),
      step(0.5, 'Reason for crossing bid and ask: a purchase and a sale of dollars'),
      step(1, `Payment with rupees: ${inr(direct)} directly, ${inr(cross)} through the dollar`),
      step(0.5, `Cheaper way named: ${viaDollar ? 'through the dollar' : 'directly'}`),
      step(1, `Dollars needed: ${fc(USD, dollars)}, at the bid of the bank`),
      step(1, `Rupees left: ${inr(wayB)}`),
      step(1, `Advantage of ${inr(wayB - wayA)}, traced to the spreads`),
      step(1, 'Advice: account in dollars, payment out of it, only the rest into rupees'),
    ],
    watch: [
      `In “${c.sign} per US $”, bid and ask are about dollars. Who pays ${c.many} with dollars sells dollars.`,
      'Do not round the cross rate before you multiply it by a large sum.',
      'Compare what is left in rupees, and not only the cost of the payment.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [r, l, d] = quotesOf(s) as unknown as [Quote, Quote, Quote];
  const [receipt, owed] = [grab(s, /received \*\*US \$ ([\d,]+\d)/), grab(s, /must pay \*\*\D+([\d,]+\d)\*\*/)];
  const dollars = near(owed / l.bid);
  const direct = near(owed * d.ask);
  const left = near((receipt - dollars) * r.bid);
  return agrees(s, { bid: near((r.bid / l.ask) * 10_000), ask: near((r.ask / l.bid) * 10_000), direct, dollars, left, gain: left - (near(receipt * r.bid) - Math.min(direct, near(dollars * r.ask))) });
}

export const importerUnit = unitsFor('R14')(2, 'Dollars in, a third currency out', 'Cross quotation by dividing, a payment made directly, through the dollar, or out of dollars that the firm has, and advice to the treasurer', { build: patient(build, 1500), verify });
