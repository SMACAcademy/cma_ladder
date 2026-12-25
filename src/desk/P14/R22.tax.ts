/** R22.d1: tax on the digital assets of one person: gains, a loss, an exchange of coins, tax deducted at source, the balance, and what is really left. The rates stand in the question. */
import { table } from '@/content/rich';
import { VDA } from '@/content/R/R22.rules';
import { assetIncome, flatTax } from '@/engine/markets/digitalAssets';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, plainCheck, tidy } from '../P11/finance.kit';
import { patient } from '../P16/K16.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const NAMES = ['Devika', 'Rehan', 'Sushila', 'Thomas', 'Yangchen', 'Ganesh'] as const;
const SHOPS = ['a bicycle shop', 'a printing shop', 'a bakery', 'a tailoring shop', 'a small nursery for plants'] as const;

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(NAMES);
  const shop = rng.pick(SHOPS);
  const cost = [rng.step(1_00_000, 5_00_000, 10_000), rng.step(1_50_000, 4_00_000, 10_000), rng.step(80_000, 3_00_000, 10_000)] as const;
  const up = rng.step(80_000, 3_00_000, 10_000);
  const swap = rng.step(40_000, 1_50_000, 10_000);
  const loss = rng.step(30_000, 1_20_000, 10_000);
  const sales = [cost[0] + up, cost[1] - loss, cost[2] + swap] as const;
  const fees = rng.step(6_000, 24_000, 1_000);
  const shopLoss = rng.step(40_000, 1_60_000, 10_000);
  const income = assetIncome(sales.map((sale, i) => ({ sale, cost: cost[i] as number })));
  const tax = tidy(flatTax(income, VDA.ratePct, VDA.cessPct));
  const tds = tidy(((sales[0] + sales[1] + sales[2]) * VDA.tdsPct) / 100);
  const balance = tidy(tax - tds);
  const real = up + swap - loss - fees;
  const left = tidy(real - tax);
  if (balance < 10_000 || left < 5_000 || new Set([up, swap, loss, shopLoss]).size < 4 || ![tax, tds].every(Number.isInteger)) return null;
  const part = (tax / real) * 100;
  if (Math.abs(((part * 10) % 1) - 0.5) < 0.03) return null;
  return {
    prompt: {
      text: `${who} runs ${shop} and deals in virtual digital assets on an Indian exchange. The table shows the deals of the year. For selling, the exchange took fees of ${inr(fees)}. The business itself made a loss of ${inr(shopLoss)}.\n\nThe exchange deducted ${VDA.tdsPct}% tax at source from the price of each asset given up, also in the exchange of coins.\n\n(a) Find the taxable income from the virtual digital assets.\n(b) Find the tax with cess.\n(c) How much was deducted at source, and how much is still to be paid with the return?\n(d) What is really left of the deals after fees and tax? Which part of the real profit goes in tax?\n(e) Name three things that ${who} would have liked to deduct but may not.`,
      tables: [table(['Asset given up', 'Bought for', 'What came in', 'Its worth'], [
        ['Coin A', inr(cost[0]), 'Rupees', inr(sales[0])],
        ['Art token', inr(cost[1]), 'Rupees', inr(sales[1])],
        ['Coin B', inr(cost[2]), 'Coin C, still held', inr(sales[2])],
      ])],
    },
    conventions: [`Go by the rules in force in December 2026. The tax on this income is ${VDA.ratePct}%, with a cess of ${VDA.cessPct}% on the tax. There is no surcharge.`],
    checkpoints: [
      plainCheck('income', 'Taxable income from the assets (₹)', income, 'Add the gains. What does a loss do here? Is an exchange of coins a transfer?'),
      plainCheck('tax', 'Tax with cess (₹)', tax, 'Flat rate, and the cess on the tax.', (o) => tidy(flatTax(o.income ?? 0, VDA.ratePct, VDA.cessPct))),
      plainCheck('tds', 'Tax deducted at source (₹)', tds, 'One per cent of all three amounts that came in, gain or loss.'),
      plainCheck('balance', 'Still to be paid with the return (₹)', balance, 'Tax less what was deducted.', (o) => tidy((o.tax ?? 0) - (o.tds ?? 0))),
      plainCheck('left', 'Left after fees and tax (₹)', left, 'Here the loss and the fees count, as they were really borne.', (o) => tidy(real - (o.tax ?? 0))),
    ],
    answer: [
      { text: `**(a) Taxable income**\n- Coin A: ${num(sales[0])} − ${num(cost[0])} = ${inr(up)}\n- Art token: loss of ${inr(loss)}, which counts as nothing\n- Coin B, exchanged for coin C: ${num(sales[2])} − ${num(cost[2])} = ${inr(swap)}. An exchange is a transfer, although no rupees came in.\n- Together: **${inr(income)}**` },
      { text: `**(b) Tax**\n\n${num(income)} × ${VDA.ratePct}% = ${inr((income * VDA.ratePct) / 100)}, with cess × 1.04 = **${inr(tax)}**` },
      { text: `**(c) Deducted and still to pay**\n- Deducted: (${num(sales[0])} + ${num(sales[1])} + ${num(sales[2])}) × ${VDA.tdsPct}% = **${inr(tds)}**\n- Still to pay: ${num(tax)} − ${num(tds)} = **${inr(balance)}**` },
      { text: `**(d) What is really left**\n- Real profit: ${num(up)} + ${num(swap)} − ${num(loss)} − ${num(fees)} = ${inr(real)}\n- After tax: ${num(real)} − ${num(tax)} = **${inr(left)}**\n- Part of the real profit that goes in tax: ${num(tax)} ÷ ${num(real)} = ${toDecimals(part, 1)}%` },
      { text: `**(e) Not deducted**\n- The loss of ${inr(loss)} on the art token. It cannot be set off against the other gains or carried forward.\n- The fees of ${inr(fees)} for selling, as only the cost of the assets counts.\n- The loss of ${inr(shopLoss)} of the business, as no loss is set off against this income.` },
    ],
    guide: [
      step(1, `Gain on coin A of ${inr(up)}, nothing for the art token`),
      step(1, `Exchange of coin B taxed: ${inr(swap)}, income of ${inr(income)}`),
      step(1, `Tax with cess of ${inr(tax)}`),
      step(1, `Deducted on all three amounts: ${inr(tds)}`),
      step(1, `Balance of ${inr(balance)}`),
      step(1, `${inr(left)} left, with loss and fees taken off, and the part of ${toDecimals(part, 1)}%`),
      step(1, 'Loss on the token, fees, and loss of the business named'),
    ],
    watch: [
      'The tax at source is on the price, the final tax on the gain.',
      'Coin for coin is a transfer. The tax has to be paid in rupees all the same.',
      'Loss and fees do not count for the tax, but they do for what is really left.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((row) => [row[1], row[3]].map((x) => Number(String(x).replace(/[₹,\s]/g, ''))) as [number, number]);
  const fees = grab(s, /fees of ₹ ([\d,]+)/);
  const diffs = rows.map(([c, w]) => w - c);
  const income = diffs.filter((d) => d > 0).reduce((a, b) => a + b, 0);
  const tax = tidy(income * 0.312);
  const tds = tidy(rows.reduce((a, [, w]) => a + w / 100, 0));
  return rows.length === 3 && s.guide.length === 7 && agrees(s, { income, tax, tds, balance: tidy(tax - tds), left: tidy(diffs.reduce((a, b) => a + b, 0) - fees - tax) });
}

export const taxUnit = unitsFor('R22')(1, 'Tax on coins and tokens', 'Gains, a loss and an exchange of coins: taxable income, tax with cess, deduction at source, balance, what is really left, and what may not be deducted', { build: patient(build, 2000), verify });
