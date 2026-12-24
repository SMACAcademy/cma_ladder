/** F12.d1: Altman's score of a listed manufacturer from its balance sheet, its zone, and the market value at the limit. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { ALTMAN, altmanScore, altmanZone } from '@/engine/finance/statements';
import { agrees, figure, given, grab, inr, num, percentCheck, pickFirm, plainCheck, rupeeCheck, step, unitsFor } from './F10.kit';

const ZONE = { safe: 'safe zone', grey: 'grey zone', distress: 'distress zone' } as const;
const near = (x: number) => Math.abs(x - Math.round(x)) < 1e-6;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  // Everything in percent of total assets; one percent is `unit` rupees.
  const [current, owed, loans, x3] = [rng.int(40, 55), rng.int(18, 30), rng.int(18, 32), 2 * rng.int(3, 9)];
  const x1 = current - owed;
  // Retained earnings that leave a score with two decimal places.
  const kept = rng.pick(Array.from({ length: 17 }, (_, i) => 8 + i).filter((k) => (12 * x1 + 14 * k + 33 * x3) % 10 === 0));
  const tl = owed + loans;
  const capital = 100 - tl - kept;
  const x5 = rng.int(12, 23) / 20;
  const x4s = Array.from({ length: 41 }, (_, i) => 50 + 5 * i);
  const fits = x4s.filter((x4) => {
    const z = altmanScore('public', { x1: x1 / 100, x2: kept / 100, x3: x3 / 100, x4: x4 / 100, x5 });
    return near(z * 100) && z > 1.95 && z < 3.9 && Math.abs(z - 2.99) > 0.04 && (z - 1.81) / 0.6 < x4 / 100 - 0.05;
  });
  if (x1 < 8 || capital < 10 || fits.length === 0) return null;
  const x4 = rng.pick(fits);
  const unit = 6000 * rng.int(8, 60);
  const debts = tl * unit;
  const market = Math.round((debts * x4) / 100);
  const price = rng.pick([20, 25, 40, 50, 60, 80, 120].filter((p) => near(market / p)));
  if (price === undefined) return null;
  const shares = Math.round(market / price);
  const z100 = Math.round(100 * altmanScore('public', { x1: x1 / 100, x2: kept / 100, x3: x3 / 100, x4: x4 / 100, x5 }));
  const z = z100 / 100;
  const zone = altmanZone('public', z);
  const fall = ((z100 - 181) * debts) / 60;
  if (!near(fall)) return null;
  const limit = Math.round(market - fall);
  const pbit = x3 * unit;
  const sales = Math.round(x5 * 100 * unit);

  return {
    prompt: {
      text: `${firm} makes machine parts. Its ${num(shares)} equity shares are listed, and the price on 31 March 2027 was ₹ ${price} a share. For the year, sales were ${inr(sales)} and profit before interest and tax was ${inr(pbit)}.\n(a) Work out the Z-score by Altman’s original model, and name the zone.\n(b) To what market value could the equity fall, with nothing else changed, before the score reached 1.81?\n(c) Say in three or four lines how far a lender may rely on this score.`,
      tables: [given('Balance sheet on 31 March 2027', ['₹'], [['Equity share capital and securities premium', capital * unit], ['Retained earnings', kept * unit], ['Long-term loans', loans * unit], ['Current liabilities', owed * unit], ['Fixed assets', (100 - current) * unit], ['Current assets', current * unit]])],
    },
    conventions: ['Weights: 1.2, 1.4, 3.3, 0.6 and 1.0. Limits: below 1.81 is the distress zone, and above 2.99 the safe zone.'],
    checkpoints: [
      percentCheck('x1', 'Working capital, share of total assets', x1, 'Take the current liabilities off the current assets first.'),
      rupeeCheck('market', 'Market value of the equity', market, 'Shares times the price of a share.'),
      percentCheck('x4', 'Market value of equity, as a percentage of total liabilities', x4, 'Total liabilities are the loans and the current liabilities.', (o) => ((o.market ?? 0) * 100) / debts),
      plainCheck('z', 'Z-score, multiplied by 100 (enter 285 for a score of 2.85)', z100, 'Weigh the five ratios and add them.', (o) => 1.2 * (o.x1 ?? 0) + 1.4 * kept + 3.3 * x3 + 0.6 * (o.x4 ?? 0) + 100 * x5, 1),
      rupeeCheck('limit', 'Market value at which the score is 1.81', limit, 'Divide the fall in the score by the weight of its ratio, and go back to rupees.', (o) => (o.market ?? 0) - (((o.z ?? 0) - 181) * debts) / 60),
    ],
    answer: [
      { text: `**Working notes**\n1. Total assets = ${num((100 - current) * unit)} + ${num(current * unit)} = ${inr(100 * unit)}.\n2. Working capital = ${num(current * unit)} − ${num(owed * unit)} = ${inr(x1 * unit)}, which is ${x1}% of total assets.\n3. Total liabilities = ${num(loans * unit)} + ${num(owed * unit)} = ${inr(debts)}.\n4. Market value of equity = ${num(shares)} × ₹ ${price} = ${inr(market)}, which is ${x4}% of total liabilities.` },
      { text: '**(a) The Z-score**', tables: [{
        caption: 'Z-score by the original model',
        head: ['Ratio', 'Value', 'Weight', 'Product'],
        rows: [
          ['Working capital ÷ total assets', toDecimals(x1 / 100, 2), '1.2', toDecimals((1.2 * x1) / 100, 3)],
          ['Retained earnings ÷ total assets', toDecimals(kept / 100, 2), '1.4', toDecimals((1.4 * kept) / 100, 3)],
          ['Profit before interest and tax ÷ total assets', toDecimals(x3 / 100, 2), '3.3', toDecimals((3.3 * x3) / 100, 3)],
          ['Market value of equity ÷ total liabilities', toDecimals(x4 / 100, 2), '0.6', toDecimals((0.6 * x4) / 100, 3)],
          ['Sales ÷ total assets', toDecimals(x5, 2), '1.0', toDecimals(x5, 3)],
          ['**Z-score**', '', '', `**${toDecimals(z, 2)}**`],
        ],
      }] },
      { text: `The score is **${toDecimals(z, 2)}** (${z100} when multiplied by 100). ${zone === 'safe' ? 'It is above 2.99' : 'It lies between 1.81 and 2.99'}, so the company is in the **${ZONE[zone]}**.` },
      { text: `**(b) The limit**\nThe score can fall by ${toDecimals(z, 2)} − 1.81 = ${toDecimals(z - ALTMAN.public.distress, 2)}. The ratio can fall by ${toDecimals(z - 1.81, 2)} ÷ 0.6 = ${toDecimals((z100 - 181) / 60, 4)}. In rupees that is ${inr(Math.round(fall))}. So the market value can fall to ${num(market)} − ${num(Math.round(fall))} = **${inr(limit)}**, about ₹ ${toDecimals(limit / shares, 2)} a share.` },
      { text: `**(c) How far to rely on it**\nThe model fits, as the company is a listed manufacturer. The score joins five signs in one figure and is quick to use. ${zone === 'safe' ? 'A score in the safe zone makes failure in the next two years unlikely, but not impossible.' : 'The grey zone gives no clear answer, so the lender must look further.'}\nIt rests on past accounts, and it is no better than they are. It moves with the share price. It says nothing about orders, managers or security. The lender should also look at cash flows, at the trend of the score, and at firms of the same trade.` },
    ],
    guide: [
      step(1, `Working capital of ${inr(x1 * unit)} and total assets of ${inr(100 * unit)}`),
      step(1, `Market value of ${inr(market)}, set against total liabilities of ${inr(debts)}`),
      step(1, 'The three other ratios on total assets'),
      step(1, `Z-score of ${toDecimals(z, 2)}, with the right weights`),
      step(0.5, `Zone named: ${ZONE[zone]}`),
      step(1, `Market value at the limit, ${inr(limit)}`),
      step(1, 'Part (c): what the score is good for, and that the model fits this company'),
      step(0.5, 'Part (c): a limit of the score and what else to look at'),
    ],
    watch: [
      'Use the market value of the equity, and not the share capital in the balance sheet.',
      'The market value stands on total liabilities. The four other ratios stand on total assets.',
      'In (b) divide by the weight of 0.6. Multiplying takes you the wrong way.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const [shares, price, sales, pbit] = [grab(s, /Its ([\d,]+) equity shares/), grab(s, /was ₹ ([\d,]+) a share/), grab(s, /sales were ₹ ([\d,]+)/), grab(s, /interest and tax was ₹ ([\d,]+)/)];
  const ta = f('Fixed assets') + f('Current assets');
  const tl = f('Long-term loans') + f('Current liabilities');
  if (ta !== tl + f('Equity share capital and securities premium') + f('Retained earnings')) return false;
  const wc = f('Current assets') - f('Current liabilities');
  const market = shares * price;
  const z = (120 * wc + 140 * f('Retained earnings') + 330 * pbit + 100 * sales) / ta + (60 * market) / tl;
  const r = (x: number) => Math.round(x * 1e6) / 1e6;
  return agrees(s, { x1: r((100 * wc) / ta), market, x4: r((100 * market) / tl), z: r(z), limit: Math.round(market - ((z - 181) / 60) * tl) });
}

export const altmanUnit = unitsFor('F12')(1, 'Z-score of a listed maker', 'The five ratios, the score and its zone, the market value at the limit, and how far to rely on it', { build, verify });
