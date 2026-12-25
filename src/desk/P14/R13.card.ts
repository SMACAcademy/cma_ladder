/** R13.d3: the rate card of a bank. Spreads, premium for both kinds of customers, the quotation turned round, and a deal with the margin of the bank. */
import { premiumPct, spreadPct, turned } from '@/engine/markets/quotations';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { EUR, GBP, USD, agrees, amount, cellNumber, drawQuote, fc, grab, inr, near, p2, patient, pickBank, pickTrader, plain, plainCheck, r4, rateCheck, step, typed, unitsFor, type Quote } from './R13.kit';

const DATES = [['Spot', 0], ['1 month', 1], ['3 months', 3], ['6 months', 6]] as const;
const hundredths = (x: number) => Math.round(x * 100 + 1e-7);

function build(rng: Rng): DeskSheet | null {
  const [t, bank, c] = [pickTrader(rng), pickBank(rng), rng.pick([USD, USD, EUR, GBP])];
  const spot = drawQuote(rng, c, [0.1, 0.2]);
  const yearly = rng.int(14, 36) / 10;
  const card: Quote[] = DATES.map(([, m]) => {
    if (m === 0) return spot;
    const bid = near(spot.bid * (1 + ((yearly + rng.int(-4, 4) / 10) * m) / 1200) * 400) / 400;
    return { bid, ask: near((bid + (spot.ask - spot.bid) * (1 + m * rng.pick([0.08, 0.1, 0.12]))) * 400) / 400 };
  });
  const [q0, , q3, q6] = card as [Quote, Quote, Quote, Quote];
  const [s0, s6] = [spreadPct(q0), spreadPct(q6)];
  const [sells, buys] = [premiumPct(q0.bid, q3.bid, 3), premiumPct(q0.ask, q3.ask, 3)];
  const other = turned(q0, 100);
  const margin = rng.pick([0.1, 0.15, 0.2, 0.25]);
  const n = pickN(rng);
  const rate = q3.bid * (1 - margin / 100);
  const gets = near(n * near(rate * 10_000) / 10_000);
  const lost = near(n * q3.bid) - gets;
  if (hundredths(s6) - hundredths(s0) < 3 || hundredths(buys) - hundredths(sells) < 3 || lost < 1_000 || sells < 1.2) return null;
  const best = card.slice(1).map((q, i) => [DATES[i + 1]?.[0] ?? '', premiumPct(q0.ask, q.ask, DATES[i + 1]?.[1] ?? 1)] as const).sort((x, y) => x[1] - y[1]);
  if ((best[1]?.[1] ?? 0) - (best[0]?.[1] ?? 0) < 0.05) return null;
  const low = best[0] as readonly [string, number];
  return {
    prompt: {
      text: `${bank} shows this card of its rates in the market for one ${c.one}. ${t.firm} will receive **${fc(c, n)}** in three months.\n\n(a) Work out the spread in per cent, for spot delivery and for six months. Why do the two differ?\n(b) At which premium in per cent a year does the ${c.one} stand for delivery in three months, first for a firm that sells ${c.many}, then for a firm that buys them?\n(c) Write the spot quotation as ${c.many} for ₹ 100. Which side belongs to whom now?\n(d) ${t.firm} sells its receipt forward. For customers, the bank takes a margin of ${margin}% on the rate of the card. How many rupees will the firm get, and what does the margin cost it?\n(e) An importer may pay in one, three or six months and asks on which date the yearly premium is lowest. Answer, and say why the low premium alone does not settle the choice.`,
      tables: [{ caption: `${bank}: rupees for one ${c.one}`, head: ['Delivery', 'Bid', 'Ask'], rows: card.map((q, i) => [DATES[i]?.[0] ?? '', r4(q.bid), r4(q.ask)]) }],
    },
    conventions: [
      'Bid and ask are the rates of the bank. Give the spread in per cent of the ask.',
      'Premium: per cent a year of the spot rate of the same side, without compounding. A month is a twelfth of a year.',
      `Round per cent to two decimal places and rates to four. ${t.firm} pays no other charge.`,
    ],
    checkpoints: [
      rateCheck('s0', 'Spread for spot delivery', s0, 'Ask less bid, divided by the ask.'),
      rateCheck('sells', 'Premium a year for a firm that sells', sells, 'Which side of the card does a seller meet, today and in three months?'),
      rateCheck('buys', 'Premium a year for a firm that buys', buys, 'The same with the other side.'),
      amount('gets', 'Rupees for the receipt', gets, 'The margin is taken off the rate of the card.', undefined, 0.00001),
      amount('lost', 'Cost of the margin', lost, 'Compare with the rate of the card.', (o) => near(n * q3.bid) - (o.gets ?? 0), 0.004),
      plainCheck('back', `Rupees kept back on each ${c.one}, times 10,000`, near(q3.bid * 10_000) - near(rate * 10_000), 'Divide the cost of the margin by the receipt.', (o) => ((o.lost ?? 0) / n) * 10_000, 2),
    ],
    answer: [
      { text: `**(a) Spreads**\nSpot: ${r4(q0.ask - q0.bid)} ÷ ${r4(q0.ask)} = **${p2(s0)}** ${typed(hundredths(s0))}.\nSix months: ${r4(q6.ask - q6.bid)} ÷ ${r4(q6.ask)} = **${p2(s6)}**.\nFewer deals are made for distant dates, and the bank waits longer before it can pass its risk on. So it asks for a wider gap.` },
      { text: `**(b) Premium for three months**\nA seller meets the bids: (${r4(q3.bid)} − ${r4(q0.bid)}) ÷ ${r4(q0.bid)} × 4 = **${p2(sells)}** ${typed(hundredths(sells))}.\nA buyer meets the asks: (${r4(q3.ask)} − ${r4(q0.ask)}) ÷ ${r4(q0.ask)} × 4 = **${p2(buys)}** ${typed(hundredths(buys))}.\nThe buyer pays more than the seller gets, as the spread is wider forward than spot.` },
      { text: `**(c) Turned round**\nBid: 100 ÷ ${r4(q0.ask)} = ${r4(other.bid)}. Ask: 100 ÷ ${r4(q0.bid)} = ${r4(other.ask)}.\nThe rupee is the base currency now. Whoever brings rupees and wants ${c.many} meets the bid of ${r4(other.bid)}. Whoever brings ${c.many} gives ${r4(other.ask)} of them for ₹ 100.` },
      { text: `**(d) The deal**\nRate: ${r4(q3.bid)} × (1 − ${margin}%) = ${r4(rate)}.\n${plain(n)} × ${r4(rate)} = **${inr(gets)}**.\nAt the rate of the card it would be ${inr(near(n * q3.bid))}. The margin costs **${inr(lost)}**, or ${r4(near(q3.bid * 10_000) / 10_000 - near(rate * 10_000) / 10_000)} rupees for each ${c.one} ${typed(near(q3.bid * 10_000) - near(rate * 10_000))}. A firm with large or regular receipts can bargain about it.` },
      { text: `**(e) The importer**\nPremium on the asks: ${[...best].sort((x, y) => Number(x[0].slice(0, 1)) - Number(y[0].slice(0, 1))).map((x) => `${x[0]} ${p2(x[1])}`).join(', ')}. It is lowest for **${low[0]}**.\nBut a yearly premium is not the sum to be paid. A later date has a higher rate in rupees, here ${r4(q6.ask)} for six months against ${r4(q0.ask)} spot. On the other side, the importer keeps the rupees longer and earns interest on them, and the supplier may ask for a higher price. All three count in the choice.` },
    ],
    guide: [
      step(1, `Spreads of ${p2(s0)} and ${p2(s6)}, and the reason for the gap`),
      step(1, `Premium of ${p2(sells)} for a seller, on the bids`),
      step(1, `Premium of ${p2(buys)} for a buyer, on the asks`),
      step(1, `Turned quotation: bid ${r4(other.bid)}, ask ${r4(other.ask)}`),
      step(1, `Rate after the margin and rupees for the receipt: ${inr(gets)}`),
      step(0.5, `Cost of the margin: ${inr(lost)}`),
      step(0.5, `Lowest yearly premium: ${low[0]}`),
      step(1, 'Choice of the importer: rate in rupees, interest on the money kept, and price of the supplier'),
    ],
    watch: [
      'Compare bid with bid and ask with ask. A premium across the sides is wrong.',
      'After turning round, the smaller figure is still the bid.',
      'Do not forget to make a yearly rate of the change over three months.',
    ],
  };
}
const pickN = (rng: Rng) => rng.int(80, 480) * 1000;

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(cellNumber)) as [number, number][];
  const [q0, , q3] = rows as [[number, number], [number, number], [number, number]];
  const n = grab(s, /will receive \*\*\D+([\d,]+\d)\*\* in three/);
  const rate = near(q3[0] * (100 - grab(s, /margin of ([\d.]+)% on/)) * 100) / 10_000;
  const gets = near(n * rate);
  return agrees(s, { s0: hundredths((1 - q0[0] / q0[1]) * 100), sells: hundredths((q3[0] / q0[0] - 1) * 400), buys: hundredths((q3[1] / q0[1] - 1) * 400), gets, lost: near(n * q3[0]) - gets, back: Math.round((q3[0] - rate) * 10_000) });
}

export const cardUnit = unitsFor('R13')(3, 'Reading the rate card of a bank', 'Spreads and yearly premium for both kinds of customers, a quotation turned round, and a forward sale with the margin of the bank', { build: patient(build, 1500), verify });
