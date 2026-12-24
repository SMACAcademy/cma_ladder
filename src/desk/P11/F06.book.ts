/** F06.d2: an initial public offering by book building, from the bids to the shares issued after the price support. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, grab, pickCompany, rupeeCheck, unitCheck } from './F02.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const LAKH = 100_000;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const floor = rng.int(10, 40) * 10;
  const gap = Math.max(5, Math.round((floor * 0.04) / 5) * 5);
  const prices = [4, 3, 2, 1, 0].map((i) => floor + i * gap);
  if (at(prices, 0) > 1.2 * floor || at(prices, 0) < 1.05 * floor) return null;
  const fresh = rng.int(3, 12) * 10;
  const old = rng.int(1, 6) * 10;
  const offer = fresh + old;
  const where = rng.int(1, 3);
  const totals = prices.map((_, i) => Math.round(offer * (1 + (i - where) * 0.26 + rng.int(2, 18) / 100)));
  const bids = totals.map((t, i) => (i === 0 ? t : t - at(totals, i - 1)));
  if (bids.some((b) => b <= 0) || at(totals, where) < offer || at(totals, where - 1) >= offer) return null;
  const price = at(prices, where);
  const extra = Math.round((offer * LAKH * 15) / 100);
  const bought = Math.round((extra * rng.int(3, 8)) / 10 / 1000) * 1000;
  const paid = price - rng.int(2, 9);
  const more = extra - bought;
  const company = fresh * LAKH * price;
  const sellers = old * LAKH * price;
  const all = company + more * price;
  return {
    prompt: {
      text: `${firm} comes to the stock exchange. It offers ${fresh} lakh new shares, and an early investor offers ${old} lakh shares of its own, by book building. The table shows for how many shares buyers have bid, by the highest price that each will pay.\nThe issue has a green shoe option. The stabilising agent borrows shares equal to 15% of the whole offer from the promoters, and these too are allotted at the issue price. In the thirty days after listing, the agent buys ${num(bought)} shares on the exchange at an average of ₹ ${paid} and returns them to the promoters.\n\n(a) At which price is the issue made?\n(b) How much do the company and the early investor receive for the shares offered, before costs?\n(c) How many shares did the agent borrow, and how many extra shares does the company have to issue at the end?\n(d) How much money does the company receive in all, and what did the purchases do for the market?`,
      tables: [{ head: ['Price (₹)', 'Bids at just this price (lakh shares)'], rows: prices.map((p, i) => [String(p), String(at(bids, i))]) }],
    },
    conventions: ['The issue is made at the highest price at which the demand covers the whole offer. All successful bidders pay this price.', 'The extra shares are not counted when the price is found. The shares that the promoters do not get back from the market are issued to them by the company, against the issue price held by the agent. Ignore issue costs.'],
    checkpoints: [
      rupeeCheck('price', 'Issue price', price, 'Add up the bids from the highest price down.'),
      rupeeCheck('company', 'Money for the company from the shares offered', company, 'Only new shares bring it money.', (o) => fresh * LAKH * (o.price ?? 0)),
      rupeeCheck('sellers', 'Money for the early investor', sellers, 'Old shares, at the same price.', (o) => old * LAKH * (o.price ?? 0)),
      unitCheck('extra', 'Shares borrowed by the agent', extra, 'Take 15% of the new and the old shares together.'),
      unitCheck('more', 'Extra shares issued by the company', more, 'What was bought on the exchange need not be issued.', (o) => (o.extra ?? 0) - bought),
      rupeeCheck('all', 'Money for the company in all', all, 'Add the extra shares at the issue price.', (o) => (o.company ?? 0) + (o.more ?? 0) * (o.price ?? 0)),
    ],
    answer: [
      { text: '**(a) Issue price**', tables: [{ head: ['Price (₹)', 'Bids (lakh)', 'Demand at this price (lakh)'], rows: prices.map((p, i) => [String(p), String(at(bids, i)), String(at(totals, i))]) }] },
      { text: `The offer is ${fresh} + ${old} = ${offer} lakh shares. At ₹ ${at(prices, where - 1)} the demand is only ${at(totals, where - 1)} lakh. At ${inr(price)} it is ${at(totals, where)} lakh and covers the offer. The issue price is **${inr(price)}**.` },
      { text: `**(b) Money for the shares offered**\nCompany: ${num(fresh * LAKH)} × ${inr(price)} = **${inr(company)}**\nEarly investor: ${num(old * LAKH)} × ${inr(price)} = **${inr(sellers)}**` },
      { text: `**(c) Green shoe option**\nBorrowed: ${num(offer * LAKH)} × 15% = **${num(extra)}** shares\nBought on the exchange and returned: ${num(bought)} shares\nTo be issued by the company: ${num(extra)} − ${num(bought)} = **${num(more)}** shares` },
      { text: `**(d) Money in all**\n${inr(company)} + ${num(more)} × ${inr(price)} = **${inr(all)}**\nThe purchases at about ₹ ${paid}, below the issue price, added a buyer when others were selling, and so slowed the fall. They could not promise that the price would hold.` },
    ],
    guide: [
      step(1, 'Demand added up from the top'),
      step(1, `Issue price: ${inr(price)}`),
      step(1, `Company: ${inr(company)}`),
      step(1, `Early investor: ${inr(sellers)}`),
      step(1, `Shares borrowed: ${num(extra)}`),
      step(1, `Extra shares to issue: ${num(more)}`),
      step(0.5, `Money for the company in all: ${inr(all)}`),
      step(0.5, 'The purchases slow a fall and do not guarantee the price'),
    ],
    watch: [
      'Those who bid a higher price also buy at a lower one. So add the bids **from the top**.',
      'The price of the old shares goes to the **investor who sells them**.',
      'The 15% is taken of the **whole offer**, new and old shares together.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [fresh, old, bought] = [g(/offers ([\d,]+) lakh new/), g(/investor offers ([\d,]+) lakh/), g(/buys ([\d,]+) shares/)];
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(Number) as [number, number]);
  const price = Math.max(...rows.map(([p]) => p).filter((p) => rows.filter(([q]) => q >= p).reduce((t, [, n]) => t + n, 0) >= fresh + old));
  const extra = (fresh + old) * 15_000;
  return agrees(s, { price, company: fresh * price * LAKH, sellers: old * price * LAKH, extra, more: extra - bought, all: (fresh * LAKH + extra - bought) * price });
}

export const bookUnit = unitsFor('F06')(2, 'An issue by book building, with a green shoe option', 'From the bids to the price, the money for company and seller, and the shares issued after the price support', { build, verify });
