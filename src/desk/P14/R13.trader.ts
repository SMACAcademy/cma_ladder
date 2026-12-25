/** R13.d2: a trading firm with three payments in two currencies and two banks. Setting off, the right side of each quotation, charges, and which bank for which deal. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { EUR, GBP, USD, agrees, amount, banks, drawQuote, fc, foreign, grab, inRupees, inr, near, patient, pickTrader, plain, quotesOf, r4, rs4, step, unitsFor, type Quote } from './R13.kit';

function build(rng: Rng): DeskSheet | null {
  const t = pickTrader(rng);
  const [a, b] = banks(rng, 2) as [string, string];
  const c = rng.pick([GBP, EUR]);
  const receipt = rng.int(90, 260) * 1000;
  const freight = rng.int(12, 60) * 1000;
  const machines = rng.int(30, 110) * 1000;
  const net = receipt - freight;
  const fee = rng.step(1_500, 6_000, 500);
  const [d1, f1] = [drawQuote(rng, USD, [0.25, 0.45]), drawQuote(rng, c, [0.3, 0.6])];
  const shift = (q: Quote, bid: number, ask: number): Quote => ({ bid: near((q.bid + bid) * 400) / 400, ask: near((q.ask + ask) * 400) / 400 });
  const d2 = shift(d1, rng.int(-20, 60) * 0.0025, rng.int(-40, 40) * 0.0025);
  const f2 = shift(f1, rng.int(-40, 40) * 0.0025, rng.int(-60, 20) * 0.0025);
  if (Math.min(d2.ask - d2.bid, f2.ask - f2.bid) < 0.1) return null;
  const got = [near(net * d1.bid), near(net * d2.bid) - fee];
  const cost = [near(machines * f1.ask), near(machines * f2.ask) + fee];
  const [g0, g1, c0, c1] = [...got, ...cost] as [number, number, number, number];
  if (Math.abs(g0 - g1) < 1_000 || Math.abs(c0 - c1) < 1_000 || d1.bid === d2.bid || f1.ask === f2.ask) return null;
  const sellAt = g0 > g1 ? 0 : 1;
  const buyAt = c0 < c1 ? 0 : 1;
  const name = [a, b] as const;
  const [bestGot, bestCost] = [Math.max(g0, g1), Math.min(c0, c1)];
  const left = bestGot - bestCost;
  const alone = Math.max(g0 - c0, g1 - c1);
  const onlyBank = g0 - c0 > g1 - c1 ? a : b;
  // The gain from setting off, at the bank that charges nothing.
  const saved = near(freight * (d1.ask - d1.bid));
  if (left < 20_00_000 || saved < 2_000) return null;
  const split = sellAt !== buyAt;
  return {
    prompt: {
      text: `${t.firm} exports ${t.sells}. On one and the same day, all for spot delivery,\n- a customer abroad pays it **${fc(USD, receipt)}**,\n- it has to pay **${fc(USD, freight)}** to a shipping company,\n- and it has to pay **${fc(c, machines)}** for ${t.buys}.\n\nTwo banks quote for spot delivery:\n- ${a}: ${inRupees(USD, d1)}; ${inRupees(c, f1)}. It takes no charge.\n- ${b}: ${inRupees(USD, d2)}; ${inRupees(c, f2)}. It charges ${inr(fee)} for each deal.\n\n(a) How many dollars should the firm sell for rupees? How much would it lose at ${a} if it sold the full receipt and bought the dollars for the shipping company?\n(b) Where should it sell its dollars, and where should it buy its ${c.many}?\n(c) How many rupees are left if each deal is done at the better bank? How much more is this than with the better one of the two banks alone?\n(d) The accountant proposes a rule: “We always go to the bank with the narrower spread.” What do you say to it?`,
    },
    conventions: [`The quotations give the rupees for one US dollar and for one ${c.one}. Bid and ask are the rates of the banks.`, 'Round each sum to the nearest rupee. The firm keeps no foreign currency.'],
    checkpoints: [
      foreign('net', 'Dollars to be sold', 'US $', net, 'Pay the shipping company out of the receipt.'),
      amount('saved', 'Loss from selling and buying the same dollars', saved, 'The firm would sell at the bid and buy at the ask.', undefined, 0.0001),
      amount('got', 'Rupees for the dollars at the better bank, after charges', bestGot, 'The firm sells dollars, so the banks buy.', (o) => near((o.net ?? 0) * (sellAt === 0 ? d1.bid : d2.bid)) - (sellAt === 0 ? 0 : fee), 0.00001),
      amount('cost', `Rupees for the ${c.many} at the better bank, with charges`, bestCost, `The firm buys ${c.many}, so the banks sell.`, undefined, 0.00001),
      amount('left', 'Rupees left', left, 'Receipt less payment.', (o) => (o.got ?? 0) - (o.cost ?? 0), 0.00002),
    ],
    answer: [
      { text: `**(a) Set off first**\n${plain(receipt)} − ${plain(freight)} = **${fc(USD, net)}** are sold. The freight is paid out of the receipt.\nTwo deals instead would cost the spread on the freight: ${plain(freight)} × (${r4(d1.ask)} − ${r4(d1.bid)}) = **${inr(saved)}**.` },
      {
        text: '**(b) Which bank for which deal?**\nThe firm sells dollars, so the bids count. It buys the other currency, so the asks count.',
        tables: [{
          head: ['Deal', a, b],
          rows: [
            [`${plain(net)} dollars sold at the bid`, `${r4(d1.bid)}: ${plain(g0)}`, `${r4(d2.bid)}: ${plain(g1 + fee)}`],
            ['Less charge', '0', plain(fee)],
            ['**Received (₹)**', `**${plain(g0)}**`, `**${plain(g1)}**`],
            [`${plain(machines)} ${c.many} bought at the ask`, `${r4(f1.ask)}: ${plain(c0)}`, `${r4(f2.ask)}: ${plain(c1 - fee)}`],
            ['Plus charge', '0', plain(fee)],
            ['**Paid (₹)**', `**${plain(c0)}**`, `**${plain(c1)}**`],
          ],
        }],
      },
      { text: `**Dollars: ${name[sellAt]}**, better by ${inr(Math.abs(g0 - g1))}. **${c.many.charAt(0).toUpperCase() + c.many.slice(1)}: ${name[buyAt]}**, better by ${inr(Math.abs(c0 - c1))}.` },
      { text: `**(c) What is left**\n${plain(bestGot)} − ${plain(bestCost)} = **${inr(left)}**.\n${split ? `With one bank alone, ${onlyBank} is the better one and leaves ${inr(alone)}. Two banks bring ${inr(left - alone)} more. The firm must weigh this against the work with a second bank.` : `Both deals go to ${name[sellAt]}, so one bank is enough. The second bank adds nothing today.`}` },
      { text: `**(d) The rule of the accountant**\nIt is not a good rule. A spread says what it costs to buy **and** sell back. The firm deals on one side only: it needs the **highest bid** for what it sells and the **lowest ask** for what it buys. A bank with a wide spread can still have the best bid. Fixed charges count as well: ${inr(fee)} on ${fc(USD, net)} are about ${rs4(fee / net)} for one dollar, and much more for one dollar if the sum is small.` },
    ],
    guide: [
      step(1, `Set-off: ${fc(USD, net)} to be sold`),
      step(0.5, `Loss of ${inr(saved)} by two deals, through the spread`),
      step(1, 'Bids for the dollars, asks for the other currency'),
      step(1, `Dollars at ${name[sellAt]}: ${inr(bestGot)} after charges`),
      step(1, `${c.many.charAt(0).toUpperCase() + c.many.slice(1)} at ${name[buyAt]}: ${inr(bestCost)} with charges`),
      step(1, `Rupees left: ${inr(left)}, compared with one bank alone`),
      step(1, 'Rule refused: one side of the quotation counts, and not the spread'),
      step(0.5, 'Charges turned into rupees for one dollar, or their weight for small sums named'),
    ],
    watch: [
      'The same currency on the same day: set off before you go to the bank.',
      'You sell at the bid of the bank and buy at its ask.',
      'A charge lowers what you get and raises what you pay.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [d1, f1, d2, f2] = quotesOf(s) as unknown as [Quote, Quote, Quote, Quote];
  const [receipt, freight, fee] = [grab(s, /pays it \*\*US \$ ([\d,]+\d)/), grab(s, /pay \*\*US \$ ([\d,]+\d)\*\* to a shipping/), grab(s, /charges ₹ ([\d,]+\d) for each/)];
  const machines = grab(s, /pay \*\*(?:£|€) ([\d,]+\d)\*\* for/);
  const net = receipt - freight;
  const got = Math.max(near(net * d1.bid), near(net * d2.bid) - fee);
  const cost = Math.min(near(machines * f1.ask), near(machines * f2.ask) + fee);
  return agrees(s, { net, saved: near(freight * (d1.ask - d1.bid)), got, cost, left: got - cost });
}

export const traderUnit = unitsFor('R13')(2, 'Three payments and two banks', 'Dollars set off against dollars, the right side of two quotations, charges, and the better bank for each deal', { build: patient(build, 1000), verify });
