/** R14.d3: two places that quote the other way round. One form for both, the gain, the smallest sum, and a rate that moves between the two deals. */
import { turned } from '@/engine/markets/quotations';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { aOne, EUR, GBP, USD, agrees, amount, drawQuote, fc, foreign, grab, inRupees, inr, near, patient, pickBank, plain, priceCheck, quoteText, quotesOf, r4, step, typed, unitsFor, type Quote } from './R13.kit';

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick([USD, GBP, EUR]);
  const city = c === USD ? 'New York' : c === GBP ? 'London' : 'Paris';
  const bank = pickBank(rng);
  const here = drawQuote(rng, c, [0.04, 0.1]);
  const buyHere = rng.bool();
  const m = ((here.bid + here.ask) / 2) * (1 + ((buyHere ? 1 : -1) * rng.int(20, 55)) / 10_000);
  const half = rng.int(2, 5) / 10_000;
  const there: Quote = { bid: near((100 / m - half) * 10_000) / 10_000, ask: near((100 / m + half) * 10_000) / 10_000 };
  const inRs = turned(there, 100);
  const [buy, sell] = buyHere ? [here.ask, inRs.bid] : [inRs.ask, here.bid];
  const one = sell - buy;
  if (one < 0.04) return null;
  const n = rng.int(12, 60) * 10_000;
  const fee = rng.int(10, 60) * 250;
  const gain = near(n * one);
  const net = gain - 2 * fee;
  const smallest = near((2 * fee * n) / gain / 100) * 100;
  if (net < 8_000 || smallest < 5_000) return null;
  // The second place moves against the dealer before the second deal.
  const move = near((one + (2 * fee) / n + rng.int(2, 12) / 100) * 80) / 80;
  const hurt = near(n * (one - move)) - 2 * fee;
  if (hurt > -4_000) return null;
  return {
    prompt: {
      text: `A dealer of ${bank} compares two quotations of the same moment:\n- Mumbai: ${inRupees(c, here)}\n- ${city}: ${quoteText(c.sign, '₹ 100', there)}\n\nThe dealer can move **${fc(c, n)}**. Each of the two deals costs **${inr(fee)}**.\n\n(a) Bring the quotation of ${city} into rupees for one ${c.one}. Which of its two rates leads to the bid?\n(b) Where should the dealer buy, and where sell? What is the gain after charges?\n(c) From which sum on does the business pay at all?\n(d) The dealer buys first and calls the other place a few minutes later. By then, its rate for the sale is ₹ ${r4(move)} lower. What is the result now, and what should the dealer learn from it?\n(e) A colleague says: “Arbitrage is speculation with a nicer name.” Answer in two or three sentences.`,
    },
    conventions: [`The first quotation gives the rupees for one ${c.one}, the second the ${c.many} for ₹ 100. Bid and ask are the rates of the banks for the currency of which the price is given.`, 'Round the turned rates to four decimal places, but work on with unrounded figures. Round rupees to the nearest rupee, and the smallest sum in (c) to the nearest hundred.'],
    checkpoints: [
      priceCheck('bid', `${city}: bid in rupees for one ${c.one}`, inRs.bid, `Who sells ${aOne(c)} there buys rupees. At which of the two rates?`),
      priceCheck('ask', `${city}: ask in rupees for one ${c.one}`, inRs.ask, 'The other rate. The ask must be the larger figure.'),
      amount('net', 'Gain after charges', net, 'Lower ask, higher bid, two charges.', (o) => near(n * (buyHere ? (o.bid ?? 0) / 10_000 - here.ask : here.bid - (o.ask ?? 0) / 10_000)) - 2 * fee, 0.009),
      foreign('smallest', 'Sum from which it pays', c.sign, smallest, 'Divide the charges by the gain on one unit.', (o) => (2 * fee * n) / ((o.net ?? 0) + 2 * fee), Math.max(0, Math.floor(smallest * 0.009))),
      amount('hurt', 'Loss after the move of the rate', -hurt, 'The purchase has been made. Only the selling rate changes.', (o) => near(n * move) - (o.net ?? 0), 0.009),
    ],
    answer: [
      { text: `**(a) One form for both**\nBid: 100 ÷ ${r4(there.ask)} = **${r4(inRs.bid)}** ${typed(near(inRs.bid * 10_000))}\nAsk: 100 ÷ ${r4(there.bid)} = **${r4(inRs.ask)}** ${typed(near(inRs.ask * 10_000))}\nThe quotation of ${city} is about rupees. Who sells ${aOne(c)} there buys rupees, and the bank sells rupees at its **ask**. So the ask leads to the bid for the ${c.one}.` },
      { text: `**(b) Buy cheap, sell dear**\nMumbai runs from ${r4(here.bid)} to ${r4(here.ask)}, ${city} from ${r4(inRs.bid)} to ${r4(inRs.ask)}. The dealer buys in **${buyHere ? 'Mumbai' : city}** at ${r4(buy)} and sells in **${buyHere ? city : 'Mumbai'}** at ${r4(sell)}.\n${plain(n)} × ${buyHere ? `(100 ÷ ${r4(there.ask)} − ${r4(here.ask)})` : `(${r4(here.bid)} − 100 ÷ ${r4(there.bid)})`} = ${inr(gain)}, less 2 × ${plain(fee)}: **${inr(net)}**.` },
      { text: `**(c) The smallest sum**\n${plain(n)} × ${plain(2 * fee)} ÷ ${plain(gain)} = ${fc(c, near((2 * fee * n) / gain))}, about **${fc(c, smallest)}**. Below it, the two charges are larger than the gain.` },
      { text: `**(d) A few minutes later**\nThe sale brings ${r4(sell)} − ${r4(move)} = ${r4(sell - move)}, but the ${c.many} cost ${r4(buy)}.\n${plain(n)} × ${r4(move)} = ${inr(near(n * move))} less than in (b): a **loss of ${inr(-hurt)}**.\nThe lesson: **both deals must be fixed at the same moment**. Between them, the dealer is overbought and bears the risk of the rate. If the two calls cannot be made together, the dealer should count on a safety margin, or leave a small gap alone.` },
      { text: '**(e) Arbitrage and speculation**\nThe colleague is wrong as long as all rates are fixed at once. Then the gain is known before the first deal, and it does not matter what the rate does later. A speculator holds a currency because of a view, and may be wrong. But arbitrage **becomes** speculation if the dealer waits between the two deals, as in (d). A risk that the other bank does not pay stays in both cases.' },
    ],
    guide: [
      step(1, `${city} in rupees: bid ${r4(inRs.bid)}, ask ${r4(inRs.ask)}`),
      step(0.5, 'Reason why the ask of the turned quotation gives the bid'),
      step(1, `Buy in ${buyHere ? 'Mumbai' : city}, sell in ${buyHere ? city : 'Mumbai'}`),
      step(1, `Gain after two charges: ${inr(net)}`),
      step(1, `Smallest sum: about ${fc(c, smallest)}`),
      step(1, `Loss of ${inr(-hurt)} after the move`),
      step(0.5, 'Lesson: both deals fixed at once'),
      step(1, 'Arbitrage and speculation told apart by what is known at the start'),
    ],
    watch: [
      'Never compare two rates before both are in rupees for one unit.',
      'After turning, check that the bid is the smaller figure.',
      'In (d) the charges are due all the same.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [h, t] = quotesOf(s) as unknown as [Quote, Quote];
  const [n, fee, move] = [grab(s, /can move \*\*\D+([\d,]+\d)\*\*/), grab(s, /costs \*\*₹ ([\d,]+\d)/), grab(s, /sale is ₹ ([\d.]+\d) lower/)];
  const one = Math.max(100 / t.ask - h.ask, h.bid - 100 / t.bid);
  const net = near(n * one) - 2 * fee;
  return agrees(s, { bid: near(1_000_000 / t.ask), ask: near(1_000_000 / t.bid), net, smallest: near((2 * fee * n) / (net + 2 * fee) / 100) * 100, hurt: 2 * fee - near(n * (one - move)) });
}

export const placesUnit = unitsFor('R14')(3, 'Two places, two ways to quote', 'A quotation turned round, a gain between two places after charges, the smallest sum that pays, and a rate that moves between the deals', { build: patient(build, 1500), verify });
