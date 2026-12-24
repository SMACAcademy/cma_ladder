/** K20.d1: a whole question. A large or a small start, a second decision after year 1 on both branches, money of today, the ends of the plan, and advice. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import { ONE_TWO, STAGES, pickRate } from '@/generators/K/K20.shared';
import { prob } from '@/generators/K/K19.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, statement } from '../P08/C22.kit';
import { amount, near, patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const SOFT = [
  { what: 'The bank lends the money only for the large start. For the small one the firm would have to use its own money.', small: 'The firm must check whether its own money is enough for the small start.', large: 'The loan for the large start has to be paid back after a low year 1 as well. The sale helps here.' },
  { what: 'A rival is looking for a site in the same town.', small: 'If the firm starts small, the rival may take the customers that the firm leaves. This speaks for the large start and is not in the figures.', large: 'The large start leaves less room for the rival. This also speaks for it and is not in the figures.' },
  { what: 'The staff have never run anything of this size.', small: 'With a small start, the staff can learn before much money is at stake.', large: 'The large start asks much of the staff. Training must begin before the opening, and its cost is not in the figures.' },
  { what: 'Building work would disturb the customers for months.', small: 'Growing later means building while customers are there. Some receipts may be lost, and this is not in the figures.', large: 'With the large start, no customers are disturbed later. This also speaks for it and is not in the figures.' },
] as const;
const minus = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));

interface Facts { f1: number; a2: number; p: number; h: number; l: number; big: number; bh: number; bl: number; sale: number; small: number; sh: number; sl: number; grow: number }
/** Everything at the end of year 1 first, then in money of today. Rounded to whole rupees at each step, as the question says. */
function roll(x: Facts) {
  const later = (p: number, hi: number, lo: number) => near(near(p * hi + (1 - p) * lo) * x.a2);
  const on = { bigHigh: later(x.h, x.bh, x.bl), bigLow: later(x.l, x.bh, x.bl), smallHigh: later(x.h, x.sh, x.sl), smallLow: later(x.l, x.sh, x.sl) };
  const lowSquare = Math.max(on.bigLow, x.sale);
  const grown = on.bigHigh - x.grow;
  const highSquare = Math.max(on.smallHigh, grown);
  const today = (hi: number, lo: number, cost: number) => near(near(x.p * hi + (1 - x.p) * lo) * x.f1) - cost;
  const large = today(x.bh + on.bigHigh, x.bl + lowSquare, x.big);
  const little = today(x.sh + highSquare, x.sl + on.smallLow, x.small);
  const end = (first: number, second: number, cost: number) => near((first + second) * x.f1) - cost;
  const two = (hi: number, lo: number, share: number, first: number, extra: number, cost: number, what: string) => [
    { name: `${what}, later years high`, p: share, x: end(first, near(hi * x.a2) + extra, cost) },
    { name: `${what}, later years low`, p: share, x: end(first, near(lo * x.a2) + extra, cost) },
  ];
  const [hh, hl, lh, ll] = [x.p * x.h, x.p * (1 - x.h), (1 - x.p) * x.l, (1 - x.p) * (1 - x.l)];
  const put = (rows: { name: string; p: number; x: number }[], a: number, b: number) => rows.map((r, i) => ({ ...r, p: [a, b][i] as number }));
  const largeEnds = [...put(two(x.bh, x.bl, 0, x.bh, 0, x.big, 'Year 1 high'), hh, hl), ...(x.sale > on.bigLow ? [{ name: 'Year 1 low, sold', p: 1 - x.p, x: end(x.bl, x.sale, x.big) }] : put(two(x.bh, x.bl, 0, x.bl, 0, x.big, 'Year 1 low'), lh, ll))];
  const littleEnds = [...put(grown > on.smallHigh ? two(x.bh, x.bl, 0, x.sh, -x.grow, x.small, 'Year 1 high, grown') : two(x.sh, x.sl, 0, x.sh, 0, x.small, 'Year 1 high'), hh, hl), ...put(two(x.sh, x.sl, 0, x.sl, 0, x.small, 'Year 1 low'), lh, ll)];
  return { on, lowSquare, grown, highSquare, large, little, ends: little > large ? littleEnds : largeEnds, withoutGrow: today(x.sh + on.smallHigh, x.sl + on.smallLow, x.small), withoutSale: today(x.bh + on.bigHigh, x.bl + on.bigLow, x.big) };
}

function build(rng: Rng): DeskSheet | null {
  const s = rng.pick(STAGES);
  const soft = rng.pick(SOFT);
  const r = pickRate(rng);
  const f1 = ONE_TWO[r][0];
  const a2 = Math.round(1000 * (ONE_TWO[r][0] + ONE_TWO[r][1])) / 1000;
  const x: Facts = {
    f1, a2, p: rng.pick([0.4, 0.5, 0.6, 0.7]), h: rng.pick([0.7, 0.8, 0.9]), l: rng.pick([0.1, 0.2, 0.3]),
    big: rng.int(36, 60) * LAKH, bh: rng.int(28, 44) * LAKH, bl: rng.int(4, 12) * LAKH, sale: rng.int(14, 34) * LAKH,
    small: rng.int(12, 22) * LAKH, sh: rng.int(12, 18) * LAKH, sl: rng.int(5, 10) * LAKH, grow: rng.int(16, 34) * LAKH,
  };
  const w = roll(x);
  const small = w.little > w.large;
  if (small !== rng.pick([true, false])) return null;
  const [best, other] = small ? [w.little, w.large] : [w.large, w.little];
  // Both later squares hold a real choice: sell after a poor year, grow after a good one.
  if (x.sale - w.on.bigLow < LAKH || w.grown - w.on.smallHigh < LAKH || best < 2 * LAKH || other < 0.5 * LAKH || best - other < LAKH || x.small >= 0.6 * x.big) return null;
  if (w.ends.some((e) => Math.abs(e.x) < 20000)) return null;
  const lose = near(1000 * w.ends.filter((e) => e.x < 0).reduce((a, e) => a + e.p, 0));
  if (lose === 0 || !clean(w.large, w.little, w.lowSquare, w.highSquare, lose)) return null;
  const right = small ? w.little - w.withoutGrow : w.large - w.withoutSale;
  const turns = best - right < other;
  const q = (v: number) => prob(v);
  const worst = w.ends.reduce((a, e) => (e.x < a.x ? e : a));
  const mean = (p: number, hi: number, lo: number) => near(p * hi + (1 - p) * lo);
  const [B, S] = [`Large start`, `Small start`];
  return {
    prompt: {
      text: `${s.firm} has a site for three years. It can build ${s.large} at once (large start), or begin with ${s.small} (small start). All receipts come at the end of a year, after running costs.\n\nYear 1 will be high with a chance of ${q(x.p)}, otherwise low. **Years 2 and 3 are alike:** both are high or both are low. After a high year 1, they are high with a chance of ${q(x.h)}. After a low year 1, this chance is only ${q(x.l)}.\n\nAt the end of year 1 the firm can decide again:\n- After a large start and a **low** year 1, it can sell everything for ${inr(x.sale)} at once, or go on.\n- After a small start and a **high** year 1, it can ${s.grow} for ${inr(x.grow)} at once, or stay small. After growing, it has the yearly receipts of the large start.\n\nThe firm asks for ${r}% a year. ${soft.what}\n\n(a) What should the firm do at each of the two later squares?\n(b) What is each first step worth in money of today?\n(c) List all ends of the better plan with their chances. How likely is it that the plan does not earn the ${r}%?\n(d) What is the right that the better plan makes use of (${small ? 'to grow' : 'to sell'}) worth today? Would the advice be the same without it?\n(e) Advise the firm.`,
      tables: [{ caption: 'Cost now and receipts of one year (₹)', head: ['Start', 'Cost now', 'High year', 'Low year'], rows: [['Large', num(x.big), num(x.bh), num(x.bl)], ['Small', num(x.small), num(x.sh), num(x.sl)]] }],
    },
    conventions: [
      `Factor for one year at ${r}%: ${toDecimals(f1, 3)}. For one rupee at the end of each of two years: ${toDecimals(a2, 3)}.`,
      'Bring years 2 and 3 to the end of year 1 first, then everything to today. Round to whole rupees at each step. The firm goes by expected value.',
    ],
    checkpoints: [
      amount('low', 'Worth of the later square after a large start and a low year 1 (at the end of year 1)', w.lowSquare, 'Compare the sale with the average of going on for two years.'),
      amount('high', 'Worth of the later square after a small start and a high year 1 (at the end of year 1)', w.highSquare, 'Growing: average receipts of the large size for two years, less the cost. Compare with staying small.'),
      amount('big', 'Large start, worth today', w.large, 'Add the receipts of year 1 to the worth of each later point. Average, discount for one year, take off the cost.', (own) => near(near(x.p * (x.bh + w.on.bigHigh) + (1 - x.p) * (x.bl + (own.low ?? 0))) * f1) - x.big),
      amount('small', 'Small start, worth today', w.little, 'The same way, with the square after a high year 1.', (own) => near(near(x.p * (x.sh + (own.high ?? 0)) + (1 - x.p) * (x.sl + w.on.smallLow)) * f1) - x.small),
      { id: 'lose', label: `Chance that the better plan does not earn the ${r}% (tenths of a per cent)`, unit: 'plain', value: lose, tolerance: 0, look: 'Work out each end in money of today. Add the chances of those below nil. Enter 22.5% as 225.' },
      amount('right', `Worth today of the right to ${small ? 'grow' : 'sell'}`, near(right), 'Worth of the plan with this right, less its worth without it.', undefined, 0.005),
    ],
    answer: [
      {
        text: '**(a) The later squares, at the end of year 1**',
        tables: [
          statement('After a large start and a low year 1 (₹)', ['Go on', 'Sell'], [['Average yearly receipts', mean(x.l, x.bh, x.bl), '—'], [`For two years, × ${toDecimals(a2, 3)}`, w.on.bigLow, '—'], ['**Worth**', w.on.bigLow, x.sale]]),
          statement('After a small start and a high year 1 (₹)', ['Grow', 'Stay small'], [['Average yearly receipts', mean(x.h, x.bh, x.bl), mean(x.h, x.sh, x.sl)], [`For two years, × ${toDecimals(a2, 3)}`, w.on.bigHigh, w.on.smallHigh], ['Less: Cost of growing', x.grow, '—'], ['**Worth**', w.grown, w.on.smallHigh]]),
        ],
      },
      { text: `After a low year 1, **sell** the large site: ${inr(x.sale)} against ${inr(w.on.bigLow)}. After a high year 1, **grow**: ${inr(w.grown)} against ${inr(w.on.smallHigh)}.` },
      {
        text: '**(b) Worth of the first steps**',
        tables: [statement('Worth today (₹)', [B, S], [
          ['High year 1: receipts', x.bh, x.sh], ['High year 1: later worth', w.on.bigHigh, w.highSquare], ['Low year 1: receipts', x.bl, x.sl], ['Low year 1: later worth', w.lowSquare, w.on.smallLow],
          [`Average (${q(x.p)} and ${q(1 - x.p)})`, near(x.p * (x.bh + w.on.bigHigh) + (1 - x.p) * (x.bl + w.lowSquare)), near(x.p * (x.sh + w.highSquare) + (1 - x.p) * (x.sl + w.on.smallLow))],
          [`Today, × ${toDecimals(f1, 3)}`, w.large + x.big, w.little + x.small], ['Less: Cost now', x.big, x.small], ['**Worth today**', w.large, w.little],
        ])],
      },
      {
        text: `The **${small ? 'small' : 'large'} start** is better by ${inr(best - other)}.\n**(c) Ends of the better plan**`,
        tables: [{ caption: 'Risk profile, in money of today', head: ['End', 'Chance', 'Worth (₹)'], rows: w.ends.map((e) => [e.name, prob(e.p), minus(e.x)]) }],
      },
      { text: `The plan does not earn the ${r}% in the ends below nil: **${toDecimals(lose / 10, 1)}%**, or ${num(lose)} tenths of a per cent. The worst end is ${inr(-worst.x)} below nil. A negative worth here means less than ${r}% a year, not always a loss of money.` },
      { text: `**(d) The right to ${small ? 'grow' : 'sell'}**\nWithout it, the ${small ? 'small' : 'large'} start would be worth ${best - right < 0 ? `minus ${inr(near(right - best))}` : inr(near(best - right))}. So the right is worth **${inr(near(right))}** today. ${turns ? `Without it, the ${small ? 'large' : 'small'} start at ${inr(other)} would be better. The advice hangs on this right.` : `The ${small ? 'small' : 'large'} start would still beat the other one at ${inr(other)}. The advice does not hang on this right.`}` },
      {
        text: [
          '**(e) Advice**',
          small
            ? `**Start small. After a high year 1, grow; after a low one, stay small.** The plan is worth ${inr(best)} today, ${inr(best - other)} more than the large start. The firm risks ${inr(x.small)} and not ${inr(x.big)} before it knows the market.`
            : `**Start large. After a high year 1, go on; after a low one, sell.** The plan is worth ${inr(best)} today, ${inr(best - other)} more than the small start. ${inr(x.sale)} from the sale limits the loss if the market is poor.`,
          small ? 'The permit and the price for growing should be fixed in writing now.' : `The buyer should promise the ${inr(x.sale)} in writing now. In a poor market such an offer can vanish.`,
          soft[small ? 'small' : 'large'],
          `The chances of ${q(x.p)}, ${q(x.h)} and ${q(x.l)} are estimates. The board should see how the lead of ${inr(best - other)} changes if they are a little different.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Square after a large start: sell for ${inr(x.sale)}`),
      step(1, `Square after a small start: grow, worth ${inr(w.grown)}`),
      step(1, `Large start worth ${inr(w.large)} today, with the receipts of year 1`),
      step(1, `Small start worth ${inr(w.little)} today`),
      step(1, 'All ends of the better plan, chances multiplied along the paths'),
      step(0.5, `Chance of ${toDecimals(lose / 10, 1)}% that the plan does not earn the ${r}%`),
      step(0.5, `Right worth ${inr(near(right))}, and whether the advice hangs on it`),
      step(0.5, 'Advice as a full plan: first step and what to do in each case'),
      step(0.5, 'A point outside the figures, or how to secure the right'),
    ],
    watch: [
      'Settle the later squares first, in money of the end of year 1.',
      'Do not forget the receipts of year 1. They come on every path.',
      'The profile shows only the ends of the chosen plan. Branches that are crossed out do not belong in it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (r: RegExp) => grab(s, r);
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => Number(c.replace(/,/g, ''))));
  const [[big = NaN, bh = NaN, bl = NaN] = [], [small = NaN, sh = NaN, sl = NaN] = []] = rows;
  const f = /: (\d\.\d{3})\. For .*: (\d\.\d{3})\./.exec(s.conventions?.[0] ?? '');
  const [f1, a2] = [Number(f?.[1]), Number(f?.[2])];
  const [p, h, l, sale, grow] = [g(/high with a chance of (0\.\d+), otherwise/), g(/they are high with a chance of (0\.\d+)/), g(/chance is only (0\.\d+)/), g(/everything for ₹ ([\d,]+)/), g(/ for ₹ ([\d,]+) at once, or stay/)];
  const two = (q: number, hi: number, lo: number) => near(near(q * hi + (1 - q) * lo) * a2);
  const now = (hi: number, lo: number, c: number) => near(near(p * hi + (1 - p) * lo) * f1) - c;
  const [low, high] = [Math.max(sale, two(l, bh, bl)), Math.max(two(h, bh, bl) - grow, two(h, sh, sl))];
  const [L, S] = [now(bh + two(h, bh, bl), bl + low, big), now(sh + high, sl + two(l, sh, sl), small)];
  const plain = S > L ? now(sh + two(h, sh, sl), sl + two(l, sh, sl), small) : now(bh + two(h, bh, bl), bl + two(l, bh, bl), big);
  // All paths of the better plan, one by one.
  let lose = 0;
  for (const [q1, one] of [[p, true], [1 - p, false]] as const) for (const good of [true, false]) {
    const q = q1 * (good ? (one ? h : l) : 1 - (one ? h : l));
    const y = (hi: number, lo: number) => (good ? hi : lo) * a2;
    const v = S > L ? (one ? sh + y(bh, bl) - grow : sl + y(sh, sl)) * f1 - small : (one ? bh + y(bh, bl) : bl + sale) * f1 - big;
    if (v < 0) lose += q;
  }
  return (s.answer[6]?.text ?? '').includes(S > L ? '**Start small.' : '**Start large.') && agrees(s, { low, high, big: L, small: S, lose: near(1000 * lose), right: Math.max(L, S) - plain });
}

export const stagesUnit = wholeQuestion(unitsFor('K20')(1, 'A large or a small start', 'Two later squares, worth of both first steps today, the ends of the plan, the worth of a right, and advice', { build: patient(build, 1500), verify }));
