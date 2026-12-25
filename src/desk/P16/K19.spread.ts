/** K19.d3: one large plant or two small ones in different towns. Mean, standard deviation, coefficient of variation, and an instalment to be paid. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import { chanceAtLeast, combine, meanOf, varianceOfChances, type Chance } from '@/engine/strategic/doubt';
import { prob } from '@/generators/K/K19.shared';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Shanti Bakery', big: 'one large bakery by the highway', small: 'bakeries', soft: 'two sites need two managers' },
  { firm: 'Nirmal Laundry', big: 'one large laundry near the airport', small: 'laundries', soft: 'two sites need two boilers and two licences' },
  { firm: 'Kiran Clinics', big: 'one large clinic in the city', small: 'clinics', soft: 'good doctors are hard to find for small towns' },
  { firm: 'Urvara Nursery', big: 'one large nursery by the river', small: 'nurseries', soft: 'plants need daily care on both sites' },
  { firm: 'Sangam Gyms', big: 'one large gym beside the stadium', small: 'gyms', soft: 'two smaller gyms cannot offer a pool' },
  { firm: 'Annada Kitchens', big: 'one large kitchen for the whole city', small: 'kitchens', soft: 'two kitchens cook in two ways, and guests notice it' },
] as const;
const signed = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));
const pc = (x: number, dp = 1) => `${toDecimals(x, dp)}%`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick([20, 30, 40, 50]) * 1000;
  // Large plant: a bad and a good year; its deviation is a neat part of the gap.
  const [pb, part] = rng.pick([[0.2, 0.4], [0.1, 0.3], [0.5, 0.5]] as const);
  const gap = rng.pick([20, 25, 30]) * k;
  const lowBig = -rng.int(2, 8) * k;
  const big: Chance[] = [{ p: pb, x: lowBig }, { p: 1 - pb, x: lowBig + gap }];
  const m1 = rng.int(3, 7) * k;
  const one: Chance[] = [{ p: 0.5, x: m1 - 3 * k }, { p: 0.5, x: m1 + 3 * k }];
  const low2 = rng.int(-4, 1) * k;
  const two: Chance[] = [{ p: 0.2, x: low2 }, { p: 0.8, x: low2 + 10 * k }];
  const both = combine([one, two], ([a = 0, b = 0]) => a + b);
  const [mb, ms] = [meanOf(big), meanOf(both)];
  const [sb, ss] = [near(part * gap), 5 * k];
  const due = rng.int(1, 5) * k;
  const [cb, cs] = [100 * chanceAtLeast(big, due), 100 * chanceAtLeast(both, due)];
  if (!clean(mb, ms, ms - due, mb - due, Math.abs(lowBig), due) || Math.abs(Math.sqrt(varianceOfChances(big)) - sb) > 1e-3 || Math.abs(Math.sqrt(varianceOfChances(both)) - ss) > 1e-3) return null;
  if ([...big, ...both].some((x) => Math.abs(x.x - due) < 1) || low2 === 0 || m1 === 3 * k || Math.abs(cb - cs) < 5 || Math.abs(mb - ms) < 0.05 * ms || cs < 60) return null;
  // The large plant earns more on average, the small ones are steadier; or the small ones are better in both ways.
  if (cs <= cb) return null;
  const more = mb > ms;
  const table = (t: readonly Chance[]) => t.map((x) => [signed(near(x.x)), prob(x.p)]);
  return {
    prompt: {
      text: `${c.firm} can use its money for ${c.big}, or for two small ${c.small} in towns A and B. The results in the two towns have nothing to do with each other. The tables show the possible yearly profit before loan payments. In each case the firm needs a loan of the same size and must pay ${inr(due)} at the end of the year. If the year’s profit does not cover this, the bank can sell the site.\n\n(a) Find the expected profit, the standard deviation and the coefficient of variation of the large site.\n(b) List all joint results of the two small sites and find the same three figures for both together.\n(c) How likely is it in each case that the payment to the bank can be made?\n(d) Advise the firm.`,
      tables: [
        { caption: 'Large site', head: ['Yearly profit (₹)', 'Probability'], rows: table(big) },
        { caption: 'Town A', head: ['Yearly profit (₹)', 'Probability'], rows: table(one) },
        { caption: 'Town B', head: ['Yearly profit (₹)', 'Probability'], rows: table(two) },
      ],
    },
    conventions: ['A figure in brackets is a loss.', 'Coefficient of variation in per cent, rounded to one decimal place.'],
    checkpoints: [
      amount('mb', 'Expected profit, large site', near(mb), 'Weigh the two results with their probabilities.'),
      amount('ms', 'Expected profit, both small sites', near(ms), 'Average the four joint results, or add the two averages.'),
      amount('ss', 'Standard deviation, both small sites', ss, 'Use the four joint results. Or add the two variances and take the root.'),
      { id: 'cs', label: 'Chance of making the payment, small sites (%)', unit: 'plain', value: near(cs), tolerance: 0, look: 'Which of the four joint results are at least as large as the payment?' },
      amount('left', 'Left on average after the payment, small sites', near(ms - due), 'Expected profit less the payment to the bank.', (own) => (own.ms ?? 0) - due),
      amount('gap', 'Difference between the expected profits', near(Math.abs(mb - ms)), 'Subtract the smaller from the larger one.', (own) => Math.abs((own.mb ?? 0) - (own.ms ?? 0))),
    ],
    answer: [
      { text: `**(a) Large site**\nExpected profit: ${big.map((x) => `${prob(x.p)} × ${signed(near(x.x))}`).join(' + ')} = **${inr(near(mb))}**.\nDistances from the mean: ${big.map((x) => num(near(Math.abs(x.x - mb)))).join(' and ')}.\nStandard deviation: √(${big.map((x) => `${prob(x.p)} × ${num(near(Math.abs(x.x - mb)))}²`).join(' + ')}) = **${inr(sb)}**.\nCoefficient of variation: ${num(sb)} ÷ ${num(near(mb))} = **${pc((100 * sb) / mb)}**.` },
      {
        text: '**(b) Two small sites**',
        tables: [{ caption: 'Joint results (₹)', head: ['Town A', 'Town B', 'Probability', 'Both together', 'Weighted'], rows: [...one.flatMap((x) => two.map((y) => [signed(near(x.x)), signed(near(y.x)), `${prob(x.p)} × ${prob(y.p)} = ${prob(x.p * y.p)}`, signed(near(x.x + y.x)), signed(near(x.p * y.p * (x.x + y.x)))])), ['**Expected**', '', '1', '', `**${num(near(ms))}**`]] }],
      },
      { text: `Standard deviation of town A: ${num(3 * k)}. Of town B: ${num(4 * k)}. Together: √(${num(3 * k)}² + ${num(4 * k)}²) = **${inr(ss)}**. The four joint results give the same figure.\nCoefficient of variation: ${num(ss)} ÷ ${num(near(ms))} = **${pc((100 * ss) / ms)}**.` },
      { text: `**(c) Payment of ${inr(due)}**\nLarge site: **${near(cb)}%**.\nSmall sites: **${near(cs)}%**, from the joint results ${both.filter((x) => x.x >= due).map((x) => num(near(x.x))).join(', ')}.\nOn average ${inr(near(mb - due))} is left after the payment with the large site, and ${inr(near(ms - due))} with the small ones. The averages hide the bad years.` },
      {
        text: [
          '**(d) Advice**',
          more
            ? `**Open the two small ${c.small}.** The large site earns ${inr(near(mb - ms))} more on average. But in ${100 - near(cb)} of 100 years it could not pay the bank, against ${100 - near(cs)} for the small sites, and then the site would be lost. A firm that could pay the loan from other money should look again, since the large site has the better average.`
            : `**Open the two small ${c.small}.** They earn ${inr(near(ms - mb))} more on average and can pay the bank in ${near(cs)} of 100 years, against ${near(cb)} for the large site.`,
          `Why are two sites steadier? A bad year in one town is often balanced by a good one in the other. That is why the standard deviations of ${num(3 * k)} and ${num(4 * k)} make ${num(ss)} together, and not ${num(7 * k)}. This holds only if the towns really have nothing to do with each other. A flood or a new tax would hit both.`,
          `Outside the figures stands this: ${c.soft}. The firm could also ask the bank to spread the payment over good and bad years.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Large site: expected profit ${inr(near(mb))} and standard deviation ${inr(sb)}`),
      step(1, 'Four joint results of the small sites with their probabilities'),
      step(1, `Small sites: expected profit ${inr(near(ms))} and standard deviation ${inr(ss)}`),
      step(0.5, 'Both coefficients of variation'),
      step(1, `Chance of paying the bank: ${near(cb)}% and ${near(cs)}%`),
      step(1, 'Clear advice for the small sites, from the payment that must be made'),
      step(1, 'Reason why two independent sites are steadier, and when this fails'),
      step(0.5, 'A point outside the figures'),
    ],
    watch: [
      'Expected profits add up. Standard deviations do not.',
      'The coefficient of variation compares risks, but here the loan decides. Work out the chance of paying it.',
      'Two sites are steadier only as long as one event does not hit both.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const read = (t: number): Chance[] => (s.prompt.tables?.[t]?.rows ?? []).map((r) => ({ x: (r[0]?.startsWith('(') ? -1 : 1) * Number((r[0] ?? '').replace(/[(),]/g, '')), p: Number(r[1]) }));
  const [big, a, b] = [read(0), read(1), read(2)];
  const due = grab(s, /must pay ₹ ([\d,]+)/);
  const mean = (t: Chance[]) => t.reduce((x, y) => x + y.p * y.x, 0);
  const square = (t: Chance[]) => t.reduce((x, y) => x + y.p * y.x * y.x, 0) - mean(t) ** 2;
  let pay = 0;
  for (const x of a) for (const y of b) if (x.x + y.x >= due) pay += x.p * y.p;
  const [mb, ms] = [near(mean(big)), near(mean(a) + mean(b))];
  // The deviation in the answer is that of the printed results.
  const deviation = near(Math.sqrt(square(big)));
  return (s.answer[0]?.text ?? '').includes(`**${inr(deviation)}**`) && (s.answer[4]?.text ?? '').includes('**Open the two small') && agrees(s, { mb, ms, left: ms - due, ss: near(Math.sqrt(square(a) + square(b))), cs: near(100 * pay), gap: Math.abs(mb - ms) });
}

export const spreadUnit = unitsFor('K19')(3, 'One large site or two small ones', 'Expected profit, spread and coefficient of variation, the chance of paying the bank, and advice', { build: patient(build, 300), verify });
