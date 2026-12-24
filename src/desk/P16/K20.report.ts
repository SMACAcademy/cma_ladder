/** K20.d2: three sizes, a market that may be strong or weak, sure news as a ceiling, and a report that may be wrong. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import { bestBlind, knowing, reports, withReport, type Pay } from '@/engine/strategic/planTree';
import { prob } from '@/generators/K/K19.shared';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const CASTS = [
  { firm: 'Meghdoot Coolers', what: 'air coolers for the summer', one: 'the summer', wait: 'the report takes three weeks, and the first hot days may come earlier' },
  { firm: 'Utsav Lights', what: 'light chains for the festival season', one: 'the season', wait: 'the report takes two weeks, and good suppliers may be booked by then' },
  { firm: 'Himadri Jackets', what: 'jackets for the winter', one: 'the winter', wait: 'the report takes a month, and cloth may get dearer in the meantime' },
  { firm: 'Vidya Bags', what: 'school bags for the new year', one: 'the school year', wait: 'the report takes three weeks, and shops place their orders early' },
  { firm: 'Barkha Umbrellas', what: 'umbrellas for the rains', one: 'the rains', wait: 'the report takes two weeks, and the rains do not wait' },
  { firm: 'Phulwari Seeds', what: 'flower seeds for the spring', one: 'the spring', wait: 'the report takes a month, and seeds that come late are left over' },
] as const;
const NAMES = ['Large batch', 'Middle batch', 'Small batch'] as const;
const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const signed = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const p = rng.pick([0.4, 0.5, 0.6]);
  const [h, f] = [rng.pick([0.7, 0.8, 0.9]), rng.pick([0.1, 0.2, 0.3])];
  const pay = [[rng.int(24, 40), -rng.int(10, 24)], [rng.int(14, 23), -rng.int(1, 6)], [rng.int(6, 10), rng.int(3, 6)]].map((r) => r.map((x) => x * LAKH));
  const ps = [p, 1 - p];
  const says: Pay = [[h, f], [1 - h, 1 - f]];
  const [blind, sure, guided] = [near(bestBlind(pay, ps)), near(knowing(pay, ps)), near(withReport(pay, ps, says))];
  const rs = reports(pay, ps, says);
  const means = pay.map((r) => near(at(r, 0) * p + at(r, 1) * (1 - p)));
  const [good, bad] = [at(rs, 0), at(rs, 1)];
  const worth = guided - blind;
  if (worth < LAKH || good.best === bad.best || !clean(blind, sure, guided, worth, sure - blind)) return null;
  const buy = rng.pick([true, false]);
  const fee = Math.round((worth * (buy ? rng.pick([0.4, 0.5, 0.6]) : rng.pick([1.2, 1.3, 1.4]))) / 10000) * 10000;
  if (!buy && fee >= sure - blind) return null;
  const sorted = [...means].sort((a, b) => b - a);
  // Clear winners, so that no choice hangs on rounding.
  if (at(sorted, 0) - at(sorted, 1) < 0.3 * LAKH || rs.some((r) => { const o = [...r.averages].sort((a, b) => b - a); return at(o, 0) - at(o, 1) < 0.2 * LAKH; })) return null;
  const joint = [[p * h, (1 - p) * f], [p * (1 - h), (1 - p) * (1 - f)]];
  const part = joint.map((j) => pay.map((r) => near(at(j, 0) * at(r, 0) + at(j, 1) * at(r, 1))));
  const first = means.indexOf(blind);
  const [g, b] = [at(at(part, 0), good.best), at(at(part, 1), bad.best)];
  if (g <= 0 || g + b !== guided) return null;
  const fall = (100 * worth) / (sure - blind);
  return {
    prompt: {
      text: `${c.firm} has to order material for ${c.what} now. It can make a large, a middle or a small batch. The table shows the profit if the market is strong or weak. A strong market has a chance of ${prob(p)}.\n\nA research firm offers a report for ${inr(fee)}. In the past it said “strong” in ${Math.round(100 * h)}% of the strong markets, but also in ${Math.round(100 * f)}% of the weak ones. Otherwise it said “weak”.\n\n(a) Which batch is best without the report? What would news that is always right be worth?\n(b) Find the best batch after each of the two reports, and the average profit with the report.\n(c) What is the report worth, and how efficient is it?\n(d) Advise the firm, with a plan for each case. Name one point besides the figures.`,
      tables: [{ caption: 'Profit (₹)', head: ['Batch', 'Strong market', 'Weak market'], rows: pay.map((r, i) => [at(NAMES, i), signed(at(r, 0)), signed(at(r, 1))]) }],
    },
    conventions: ['A figure in brackets is a loss.', 'The firm goes by expected value. The efficiency of a report is its worth as a share of the worth of sure news.'],
    checkpoints: [
      amount('blind', 'Best average profit without the report', blind, 'Work out the average of each batch and take the highest.'),
      amount('sure', 'Worth of news that is always right', sure - blind, 'Take the best batch in each market, average, and compare with the best average without news.'),
      amount('guided', 'Average profit with the report, before its fee', guided, 'Split into four paths: market × report. For each report, take the batch with the best sum over its two paths.'),
      amount('worth', 'Worth of the report', worth, 'What the report adds to the best average without it.', (own) => (own.guided ?? 0) - (own.blind ?? 0)),
      amount('gap', 'Difference between the worth of the report and its fee', Math.abs(worth - fee), 'Subtract the smaller from the larger one.', (own) => Math.abs((own.worth ?? 0) - fee)),
    ],
    answer: [
      {
        text: `**(a) Without the report**\n${pay.map((r, i) => `${at(NAMES, i)}: ${prob(p)} × ${signed(at(r, 0))} + ${prob(1 - p)} × ${signed(at(r, 1))} = ${signed(at(means, i))}`).join('\n')}\nBest: **${at(NAMES, first).toLowerCase()}**, ${inr(blind)}.\nWith sure news: ${prob(p)} × ${num(Math.max(...pay.map((r) => at(r, 0))))} + ${prob(1 - p)} × ${num(Math.max(...pay.map((r) => at(r, 1))))} = ${inr(sure)}. The news is worth ${num(sure)} − ${num(blind)} = **${inr(sure - blind)}**. No report can be worth more.`,
      },
      {
        text: '**(b) With the report**\nChance of each path: market × report.',
        tables: [
          { caption: 'Four paths', head: ['Report', 'Strong market', 'Weak market', 'Together'], rows: joint.map((j, i) => [i === 0 ? '“Strong”' : '“Weak”', `${prob(p)} × ${prob(i === 0 ? h : 1 - h)} = ${prob(at(j, 0))}`, `${prob(1 - p)} × ${prob(i === 0 ? f : 1 - f)} = ${prob(at(j, 1))}`, prob(at(j, 0) + at(j, 1))]) },
          { caption: 'Profit weighed with these chances (₹)', head: ['Batch', 'After “strong”', 'After “weak”'], rows: NAMES.map((n, i) => [n, signed(at(at(part, 0), i)), signed(at(at(part, 1), i))]) },
        ],
      },
      { text: `After “strong” the **${at(NAMES, good.best).toLowerCase()}** is best, after “weak” the **${at(NAMES, bad.best).toLowerCase()}**. The chance of a strong market is then ${toDecimals(100 * at(good.after, 0), 1)}% and ${toDecimals(100 * at(bad.after, 0), 1)}%.\nAverage with the report: ${num(g)} ${b < 0 ? '−' : '+'} ${num(Math.abs(b))} = **${inr(guided)}**.` },
      { text: `**(c) Worth of the report**\n${num(guided)} − ${num(blind)} = **${inr(worth)}**.\nEfficiency: ${num(worth)} ÷ ${num(sure - blind)} = **${toDecimals(fall, 1)}%**.` },
      {
        text: [
          '**(d) Advice**',
          buy
            ? `**Buy the report.** It adds ${inr(worth)} and costs ${inr(fee)}, so ${inr(worth - fee)} is left. Plan: after “strong” make the ${at(NAMES, good.best).toLowerCase()}, after “weak” the ${at(NAMES, bad.best).toLowerCase()}.`
            : `**Do not buy the report. Make the ${at(NAMES, first).toLowerCase()} now.** The report adds ${inr(worth)} but costs ${inr(fee)}, which is ${inr(fee - worth)} too much. The firm can offer a lower fee: anything below ${inr(worth)} would pay. If it got the report at such a fee, it would make the ${at(NAMES, good.best).toLowerCase()} after “strong” and the ${at(NAMES, bad.best).toLowerCase()} after “weak”.`,
          `Time counts as well: ${c.wait}. The figures do not show this. ${buy ? `If the delay costs more than ${inr(worth - fee)}, the advice turns.` : 'It speaks against the report too.'}`,
          `The record of the report comes from past markets. The firm should ask how many cases it rests on.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `${at(NAMES, first)} as the best choice without news, ${inr(blind)}`),
      step(1, `Sure news worth ${inr(sure - blind)}`),
      step(1, 'Chances of the four paths, market and report together'),
      step(1, 'Best batch after each of the two reports'),
      step(1, `Average with the report ${inr(guided)}, so it is worth ${inr(worth)}`),
      step(0.5, `Efficiency of ${toDecimals(fall, 1)}%`),
      step(1, buy ? 'Clear advice to buy, with a plan for each report' : 'Clear advice against the fee, with the batch to be made now'),
      step(0.5, 'A point besides the figures, such as the time that is lost'),
    ],
    watch: [
      'Weigh the market with the chance before the report, then with the record of the report. Both are needed.',
      'Look at all three batches after each report. The best one may not be the one you had before.',
      'The report is worth what it adds, not the whole average with it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => (x.startsWith('(') ? -1 : 1) * Number(x.replace(/[(),]/g, ''))));
  const p = grab(s, /strong market has a chance of (0\.\d+)/);
  const [h, f, fee] = [grab(s, /“strong” in (\d+)% of the strong/) / 100, grab(s, /also in (\d+)% of the weak/) / 100, grab(s, /a report for ₹ ([\d,]+)/)];
  const best = (a: number, b: number) => Math.max(...rows.map((r) => a * (r[0] ?? NaN) + b * (r[1] ?? NaN)));
  const blind = near(best(p, 1 - p));
  const sure = near(best(p, 0) + best(0, 1 - p));
  const guided = near(best(p * h, (1 - p) * f) + best(p * (1 - h), (1 - p) * (1 - f)));
  const worth = guided - blind;
  return (s.answer[4]?.text ?? '').includes(worth > fee ? '**Buy the report.**' : '**Do not buy the report.') && agrees(s, { blind, sure: sure - blind, guided, worth, gap: Math.abs(worth - fee) });
}

export const reportUnit = unitsFor('K20')(2, 'Is the report worth its fee?', 'Best choice without news, sure news as a ceiling, best choice after each report, efficiency and advice', { build: patient(build, 600), verify });
