/** F31.d1: one company at two payouts, valued by Walter's and by Gordon's model. */
import { gordonPrice, walterPrice } from '@/engine/finance/capital';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, paise, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F31');

interface Case {
  e: number;
  r: number;
  k: number;
  pay: readonly [number, number];
}
/** Every company whose prices come out in whole rupees at both payouts, by both models. */
const CASES: Case[] = [];
for (const k of [8, 10, 12, 15, 16]) {
  for (let r = 6; r <= 20; r++) {
    for (const pay of [[25, 50], [25, 75], [40, 60], [40, 80], [50, 75], [50, 80], [60, 80], [20, 60]] as const) {
      for (let e = 8; e <= 60; e += 2) {
        if (Math.abs(r - k) < 2 || k - ((100 - pay[0]) * r) / 100 < 1.5) continue;
        const prices = pay.flatMap((p) => [walterPrice(e, (e * p) / 100, r, k), gordonPrice(e, 100 - p, r, k)]);
        if (whole(...prices, walterPrice(e, r > k ? 0 : e, r, k)) && whole((e * pay[0]) / 10, (e * pay[1]) / 10)) CASES.push({ e, r, k, pay });
      }
    }
  }
}
const [ABOVE, BELOW] = [CASES.filter((c) => c.r > c.k), CASES.filter((c) => c.r < c.k)];
const t = (n: number) => Math.round(n * 1e6) / 1e6;

function build(rng: Rng): DeskSheet | null {
  const { e, r, k, pay } = rng.pick(rng.bool() ? ABOVE : BELOW);
  const firm = pickCompany(rng);
  const at = (p: number) => {
    const d = t((e * p) / 100);
    const kept = t(e - d);
    const counts = t((kept * r) / k);
    return { p, d, kept, counts, total: t(d + counts), walter: Math.round(walterPrice(e, d, r, k)), g: t(((100 - p) * r) / 100), gordon: Math.round(gordonPrice(e, 100 - p, r, k)) };
  };
  const [a, b] = [at(pay[0]), at(pay[1])];
  const top = Math.round(walterPrice(e, r > k ? 0 : e, r, k));
  const [more, best] = [r > k, r > k ? 'nothing' : 'everything'];
  if (new Set([a.walter, b.walter, a.gordon, b.gordon, top]).size < 5 || !whole(a.total * 100, b.total * 100)) return null;
  const heads = [`Payout ${a.p}%`, `Payout ${b.p}%`];

  return {
    prompt: {
      text: `${firm} earns ${paise(e)} a share. It has no loans, and pays for all its projects out of kept profit, on which it earns ${r}%. Its cost of equity is ${k}%. The board is choosing between paying out ${a.p}% and ${b.p}% of the profit.\n\n(a) Find the price of a share at each payout by Walter’s model.\n(b) Find the price of a share at each payout by Gordon’s model.\n(c) Which payout is best of all by Walter’s model, and what is the price then?\n(d) In three or four sentences, say why both models point the same way here, and what the “bird in the hand” argument adds.`,
    },
    conventions: ['Earnings, return and cost of equity stay the same for ever.', 'Leave taxes out.'],
    checkpoints: [
      rupeeCheck('ta', `Walter, ${a.p}% payout: dividend and weighted kept part for 100 shares`, Math.round(a.total * 100), 'The kept part is weighted by return ÷ cost of equity.'),
      rupeeCheck('wa', `Price at ${a.p}% payout, Walter`, a.walter, 'Divide by the cost of equity.', (o) => (o.ta ?? 0) / k, 0.4),
      rupeeCheck('tb', `Walter, ${b.p}% payout: dividend and weighted kept part for 100 shares`, Math.round(b.total * 100), 'Only the dividend and the kept part change.'),
      rupeeCheck('wb', `Price at ${b.p}% payout, Walter`, b.walter, 'Divide by the cost of equity.', (o) => (o.tb ?? 0) / k, 0.4),
      rupeeCheck('ga', `Price at ${a.p}% payout, Gordon`, a.gordon, 'Growth = part kept × return.', undefined, 0.4),
      rupeeCheck('gb', `Price at ${b.p}% payout, Gordon`, b.gordon, 'A new payout brings a new dividend and a new growth rate.', undefined, 0.4),
    ],
    answer: [
      {
        text: `**(a) Walter’s model**\nPrice = (dividend + return ÷ cost of equity × kept part) ÷ cost of equity. Here return ÷ cost of equity is ${r} ÷ ${k}.`,
        tables: [
          statement('Walter’s model (₹ a share, but for one line)', heads, [
            ['Dividend', paise(a.d), paise(b.d)],
            ['Kept', paise(a.kept), paise(b.kept)],
            [`Kept part × ${r} ÷ ${k}`, paise(a.counts), paise(b.counts)],
            ['Dividend and weighted kept part', paise(a.total), paise(b.total)],
            ['The same for 100 shares', Math.round(a.total * 100), Math.round(b.total * 100)],
            [`**Price of a share, at ${k}%**`, a.walter, b.walter],
          ]),
        ],
      },
      {
        text: '**(b) Gordon’s model**\nPrice = dividend ÷ (cost of equity − growth). Growth = part kept × return.',
        tables: [
          statement('Gordon’s model (₹ a share)', heads, [
            ['Dividend', paise(a.d), paise(b.d)],
            [`Growth, part kept × ${r}%`, pct(a.g), pct(b.g)],
            ['Cost of equity − growth', pct(k - a.g), pct(k - b.g)],
            ['**Price**', a.gordon, b.gordon],
          ]),
        ],
      },
      {
        text: `**(c) Best payout by Walter’s model**\nThe company earns ${r}% and shareholders ask ${k}%. So it should pay out ${best}. Price: ${more ? `(${paise(e)} × ${r} ÷ ${k}) ÷ ${k}%` : `${paise(e)} ÷ ${k}%`} = **${inr(top)}**.`,
      },
      {
        text: `**(d) Why both point the same way**\n- What counts in both models is who can do more with the money. The company earns ${r}% on kept profit, and shareholders can get ${k}% elsewhere. So a ${more ? 'lower' : 'higher'} payout is better for them.\n- Gordon’s prices differ from Walter’s because the dividend grows year by year, on profit that is itself kept in part.\n- The “bird in the hand” argument adds risk. A dividend now is sure, and a gain in later years is not. If the company pays out little, shareholders may ask for more than ${k}%.\n- ${more ? 'That would take away a part of the gain from keeping profit, so the best payout may be above nil in real life.' : 'That speaks even more for a high payout in this case.'}`,
      },
    ],
    guide: [
      step(1, `Walter: ${inr(a.walter)} at ${a.p}%, with the kept part weighted by ${r} ÷ ${k}`),
      step(1, `Walter: ${inr(b.walter)} at ${b.p}%`),
      step(1, `Growth of ${pct(a.g)} and ${pct(b.g)}`),
      step(1, `Gordon: ${inr(a.gordon)} at ${a.p}% and ${inr(b.gordon)} at ${b.p}%`),
      step(1, `Best payout named with its reason: pay out ${best}`),
      step(1, `Highest price of ${inr(top)}`),
      step(1, 'Comparison of return and cost of equity, and the bird in the hand explained'),
    ],
    watch: [
      'Write each formula before the figures go in. It earns marks even if a figure slips.',
      'In Gordon’s model the payout changes two things: the dividend and the growth.',
      'State the reason for the best payout, and not only the payout.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [e, r, k] = [g(/earns ₹ (\d+) a share/), g(/it earns (\d+)%/) / 100, g(/cost of equity is (\d+)%/) / 100];
  const [a, b] = [g(/paying out (\d+)% and/) / 100, g(/% and (\d+)% of the profit/) / 100];
  // Walter: a level dividend, and each year's kept profit adds a gain for ever. Gordon: a growing dividend.
  const walter = (p: number) => (e * p) / k + (e * (1 - p) * r) / k ** 2;
  const gordon = (p: number) => (e * p) / (k - (1 - p) * r);
  return agrees(s, { ta: 100 * k * walter(a), wa: walter(a), tb: 100 * k * walter(b), wb: walter(b), ga: gordon(a), gb: gordon(b) });
}

export const modelsUnit = unitOf(1, 'Two payouts, two models', 'Share prices by Walter and by Gordon at two payouts, the best payout, and the bird in the hand', { build, verify });
