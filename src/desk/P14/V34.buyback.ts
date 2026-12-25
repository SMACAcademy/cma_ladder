/** V34.d2: a firm without debt borrows and buys back shares. Price, equity, beta, required return, earnings per share, and a claim to be answered. */
import type { Rng } from '@/generators/rng';
import { afterBuyBack } from '@/engine/investment/gearedBeta';
import type { DeskSheet } from '../types';
import { LAKH, amount, bare, dec, near, patient, plainCheck, rate, tidy } from './V34.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const FIRMS = ['Mandovi Chemicals', 'Ajanta Glass', 'Rohini Tools', 'Kalpataru Paper', 'Vaigai Foods', 'Trikut Granite'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const [f, p] = [rng.pick([6, 7, 8]), rng.pick([5, 6, 7, 8])];
  const u = rng.pick([0.7, 0.75, 0.8, 0.9, 1, 1.1, 1.2]);
  const t = rng.pick([20, 25, 30]);
  const n = rng.step(10, 60, 5) * LAKH;
  const part = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]);
  const after = rng.step(100, 400, 10);
  const before = tidy(after * (1 - (t / 100) * part));
  const value = tidy(n * before);
  const debt = tidy(n * part * after);
  const left = tidy(n * (1 - part));
  const now = afterBuyBack(value, u, debt, t / 100);
  const ku = tidy(f + u * p);
  const ke = f + now.beta * p;
  const net = tidy((value * ku) / 100);
  const profit = tidy(net / (1 - t / 100));
  const interest = tidy((debt * f) / 100);
  const later = tidy((profit - interest) * (1 - t / 100));
  if (!clean(before, value, left, now.equity, profit, interest, later) || profit % 1000 !== 0 || Math.abs(((ke * 1000) % 1) - 0.5) < 0.02) return null;
  const [eps0, eps1] = [net / n, later / left];
  const lift = (eps1 / eps0 - 1) * 100;
  const rise = ((after - before) / before) * 100;
  const need = near(ke * 1000);
  return {
    prompt: {
      text: `${firm} has no debt. Its ${num(n)} shares stand at ${inr(before)} and have a beta of ${u}. Profit before tax is ${inr(profit)} a year for good, and all profit after tax is paid out. The tax rate is ${t}%, the risk-free rate ${f}%, and the market premium ${p} points.\n\nThe board will borrow ${inr(debt)} for good at ${f}% a year and buy back shares with the whole sum. As soon as this is announced, the market adds the value of the tax saved to the price, and all shares are bought at that new price.\n\n(a) Show that the present price fits the beta of ${u}.\n(b) Find the value of the firm and the price of a share after the announcement. How many shares are left?\n(c) Find the new equity beta and the return that shareholders then require.\n(d) Find the earnings per share before and after. Check the new price with them.\n(e) The chairperson says: “Earnings per share rise by ${rate(lift, 1)}, so our shares are worth ${rate(lift, 1)} more.” Reply.`,
    },
    conventions: ['Value of the tax saved = tax rate × lasting debt. The debt carries no market risk, so its beta is 0.', 'Ignore dealing costs. Round the required return on ₹ 1,00,000 to the nearest rupee.'],
    checkpoints: [
      amount('price', 'Price of a share after the announcement', after, 'The value of the tax saved belongs to all shares that exist on that day.'),
      plainCheck('left', 'Number of shares left after the buy-back', left, 'Divide the loan by the new price.', (o) => n - debt / (o.price ?? 1), 1),
      amount('need', `Return a year that shareholders then require on ${inr(LAKH)}`, need, 'Put debt after tax ÷ new equity into the asset beta.', (o) => near(1000 * (f + (u * (1 + ((1 - t / 100) * debt) / ((o.price ?? 0) * (o.left ?? 1)))) * p)), 0.001),
      amount('later', 'Profit after interest and tax in a year', later, 'Interest comes off before tax.'),
    ],
    answer: [
      { text: `**(a) The present price**\nRequired: ${f}% + ${u} × ${p}% = ${rate(ku)}. Profit after tax: ${inr(profit)} × ${bare(1 - t / 100)} = ${inr(net)}.\nValue: ${inr(net)} ÷ ${rate(ku)} = ${inr(value)}. For ${num(n)} shares this is ${inr(before)} each, as in the market.` },
      { text: `**(b) After the announcement**\nTax saved: ${t}% × ${inr(debt)} = ${inr((debt * t) / 100)}. Value of the firm: ${inr(value)} + ${inr((debt * t) / 100)} = **${inr(now.value)}**.\nPrice: ${inr(now.value)} ÷ ${num(n)} = **${inr(after)}**.\nBought back: ${inr(debt)} ÷ ${inr(after)} = ${num(n - left)} shares. Left: **${num(left)}** shares, worth ${inr(now.equity)}.` },
      { text: `**(c) Beta and required return**\n${u} × (1 + ${bare(1 - t / 100)} × ${inr(debt)} ÷ ${inr(now.equity)}) = **${bare(now.beta)}**.\nRequired: ${f}% + ${bare(now.beta)} × ${p}% = **${rate(ke, 3)}**, that is **${inr(need)}** on ${inr(LAKH)}.` },
      {
        text: '**(d) Earnings per share**',
        tables: [{
          caption: 'Before and after the buy-back (₹)',
          head: ['', 'Before', 'After'],
          rows: [
            ['Profit before interest and tax', num(profit), num(profit)],
            ['Interest', '0', num(interest)],
            ['Profit after tax', num(net), `**${num(later)}**`],
            ['Number of shares', num(n), num(left)],
            ['Earnings per share', bare(eps0, 2), `**${bare(eps1, 2)}**`],
          ],
        }],
      },
      { text: `Check: ${inr(later)} ÷ ${inr(now.equity)} = ${rate((later / now.equity) * 100, 3)}, which is just the required return. So ${inr(after)} is a fair price.` },
      { text: `**(e) Reply to the chairperson**\n**The claim is wrong.** Earnings per share do rise by ${rate(lift, 1)}, but the price rises by ${rate(rise, 1)} only. The market pays ${bare(before / eps0, 2)} times the earnings before and ${bare(after / eps1, 2)} times afterwards, as the shares now carry a beta of ${bare(now.beta)} and not of ${u}.\nThe business is the same as before. The true gain is the tax saved, ${inr(after - before)} a share, and those who sell and those who stay share in it alike. The rest of the rise in earnings is pay for more risk.\n**Advice:** the board can go ahead for the tax saving, if the firm can bear the interest in a bad year too. It should not promise shareholders a gain of ${rate(lift, 1)}.` },
    ],
    guide: [
      step(1, `Required return of ${rate(ku)} today, and a value of ${inr(value)} from it`),
      step(1, `Value of ${inr(now.value)} and a price of ${inr(after)}`),
      step(1, `${num(left)} shares left`),
      step(1, `Equity beta of ${bare(now.beta)}`),
      step(0.5, `Required return of ${rate(ke, 3)}`),
      step(1, `Earnings per share of ${bare(eps0, 2)} and ${bare(eps1, 2)}`),
      step(1, 'Reply: higher risk and a lower multiple stand against the higher earnings'),
      step(0.5, 'Tax saving named as the only true gain, with a word of advice'),
    ],
    watch: [
      'The price rises before the shares are bought. Do not use the old price for the buy-back.',
      'Use the new value of the equity in debt ÷ equity.',
      'Earnings per share alone say nothing about value if the risk changes.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [n, p0, u] = [dec(s, /Its ([\d,]+) shares/), dec(s, /stand at ₹ ([\d,]+)/), dec(s, /have a beta of (\d(?:\.\d+)?)\./)];
  const [ebit, t, f, p, d] = [dec(s, /before tax is ₹ ([\d,]+)/), dec(s, /tax rate is (\d+)%/) / 100, dec(s, /risk-free rate (\d+)%/), dec(s, /premium (\d+) points/), dec(s, /borrow ₹ ([\d,]+)/)];
  const price = p0 + (t * d) / n;
  const left = n - d / price;
  const later = (ebit - (d * f) / 100) * (1 - t);
  // The required return is read off the earnings and the price, not from the beta.
  return Math.abs((ebit * (1 - t)) / (n * p0) - (f + u * p) / 100) < 1e-9 && agrees(s, { price: near(price), left: near(left), later: near(later), need: near((later / (left * price)) * LAKH) });
}

export const buyBackUnit = unitsFor('V34')(2, 'A loan, a buy-back and a proud chairperson', 'Price, beta and required return after a buy-back, earnings per share, and a reply to a claim', { build: patient(build, 1500), verify });
