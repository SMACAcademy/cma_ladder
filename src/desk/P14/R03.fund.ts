/** R03.d1: a whole question. A fund before a rough month: lots for a full and a part cover, the result of three choices in a fall and in a rise, and a choice within the limit of the board. */
import { lotsForBeta } from '@/engine/markets/hedging';
import type { Rng } from '@/generators/rng';
import { clearRound, crore, level, pickFund, pickIndex } from '@/generators/R/R03.shared';
import { table } from '@/content/rich';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { amount, dec, patient, plainCheck, tidy } from './V32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const said = (x: number) => (x < 0 ? `Loss ${inr(-x)}` : `Gain ${inr(x)}`);

function build(rng: Rng): DeskSheet | null {
  const [name, index] = [pickFund(rng), pickIndex(rng)];
  const [value, beta] = [rng.step(20, 90, 5) * 1e7, rng.pick([0.8, 0.9, 1.1, 1.2, 1.3, 1.4])];
  const [futures, point] = [rng.step(16_000, 28_000, 200), rng.pick([25, 50, 75])];
  const lot = futures * point;
  const [part, move] = [rng.pick([40, 50, 60]), rng.pick([6, 8, 10])];
  const target = tidy((beta * (100 - part)) / 100);
  const [exactAll, exactPart] = [-lotsForBeta(value, beta, lot), -lotsForBeta(value, beta, lot, target)];
  if (![exactAll, exactPart].every(clearRound)) return null;
  const [all, some] = [Math.round(exactAll), Math.round(exactPart)];
  const level2 = (s: number) => futures + s * Math.round((futures * (move + rng.pick([-0.4, -0.2, 0.2, 0.4]))) / 100 / 10) * 10;
  const [low, high] = [level2(-1), level2(1)];
  const shares = tidy((value * beta * move) / 100);
  const gain = (n: number, end: number) => (futures - end) * point * n;
  const rows = ([['No cover', 0], [`Beta ${target}`, some], ['Full cover', all]] as const).map(([what, n]) => ({ what, n, down: -shares + gain(n, low), up: shares + gain(n, high) }));
  const [, half, whole] = rows as [typeof rows[number], typeof rows[number], typeof rows[number]];
  const partFits = rng.bool(0.6);
  const limit = Math.round((-half.down * (partFits ? 1.08 + rng.next() * 0.3 : 0.6 + rng.next() * 0.3)) / 1e6) * 1e6;
  const futuresLow = gain(all, low);
  if (!clean(shares, futuresLow, -half.down) || limit <= Math.abs(whole.down) * 1.3 || limit >= shares * 0.95 || Math.abs(limit + half.down) < 0.04 * limit) return null;
  const fits = -half.down <= limit;
  return {
    prompt: {
      text: `The shares of ${name} are worth ${crore(value)} and have a beta of ${beta} against the ${index} index. The board fears a rough time during the next two months but wants to keep the shares. Futures on the index for two months stand at ${level(futures)}, and one lot stands for ₹ ${point} for each point. The table shows two cases for the end of the two months. The board can bear a loss of at most ${crore(limit)}.\n\n(a) How many lots have to be sold to take away the whole market risk?\n(b) The manager proposes to lower the beta to ${target} only. How many lots does this need?\n(c) Find the result of shares and futures together in both cases, without any cover, with the proposal of the manager, and with the full cover.\n(d) Why is the result of the full cover not exactly nil? Name two more reasons that could widen the gap in real life.\n(e) Which of the three do you recommend to the board?`,
      tables: [table(['Case', 'Index', 'Futures'], [['Fall', `−${move}%`, level(low)], ['Rise', `+${move}%`, level(high)]])],
    },
    conventions: [
      'Take the futures price of today for the value of one lot. Round to the nearest whole lot.',
      'Let the shares move just as their beta says. Leave out interest on margins, tax and dealing costs.',
    ],
    checkpoints: [
      plainCheck('all', 'Lots for the full cover', all, 'Beta × value of the shares ÷ value of one lot.'),
      plainCheck('some', `Lots for a beta of ${target}`, some, 'Only the change of the beta counts.'),
      amount('shares', 'Loss on the shares in the fall', shares, 'Beta × move of the index.'),
      amount('futures', 'Gain of the full cover in the fall', futuresLow, 'Points × rupees per point × lots.', (o) => (futures - low) * point * (o.all ?? 0)),
      amount('half', 'Loss in the fall with the proposal of the manager', -half.down, 'Loss on the shares less the gain on fewer futures.', (o) => (o.shares ?? 0) - (futures - low) * point * (o.some ?? 0)),
    ],
    answer: [
      { text: `**(a) Full cover**\nOne lot: ${level(futures)} × ₹ ${point} = ${inr(lot)}.\n${beta} × ${crore(value)} = ${crore(beta * value)}. Divided by ${inr(lot)}: ${num(tidy(Math.round(exactAll * 100) / 100))}, so **sell ${num(all)} lots**.` },
      { text: `**(b) Beta of ${target}**\nChange: ${beta} − ${target} = ${tidy(beta - target)}. Times ${crore(value)}, divided by ${inr(lot)}: ${num(tidy(Math.round(exactPart * 100) / 100))}, so **sell ${num(some)} lots**. This covers ${part}% of the market risk.` },
      {
        text: `**(c) Results**\nThe shares move by ${beta} × ${move}% = ${tidy(beta * move)}%, or ${inr(shares)}. One lot gains ${num(futures - low)} × ₹ ${point} = ${inr((futures - low) * point)} in the fall and loses ${num(high - futures)} × ₹ ${point} = ${inr((high - futures) * point)} in the rise.`,
        tables: [{ head: ['Choice', 'Lots sold', 'Fall: futures', 'Fall: together', 'Rise: futures', 'Rise: together'], rows: rows.map((r) => [r.what, r.n === 0 ? 'None' : num(r.n), r.n === 0 ? 'Nil' : said(gain(r.n, low)), `**${said(r.down)}**`, r.n === 0 ? 'Nil' : said(gain(r.n, high)), `**${said(r.up)}**`]) }],
      },
      { text: `**(d) Why something is left**\nThe number of lots is rounded, and the futures move by a slightly different percentage than the index, as the **basis** changes. In real life there is more: the shares may not follow their beta, as news on single companies is not covered. And the beta is an estimate from the past, which can be wrong in a fall.` },
      { text: fits
        ? `**(e) Recommendation: the proposal of the manager, ${num(some)} lots.** In the fall, the loss is ${inr(-half.down)} and stays below the limit of ${crore(limit)}. Without cover it would be ${inr(shares)}, which is too much. The full cover is safer than needed, and it gives up nearly all of the gain if the market climbs: ${said(whole.up).toLowerCase()} against ${said(half.up).toLowerCase()}. If the index can fall by much more than ${move}%, the choice has to be checked again.`
        : `**(e) Recommendation: the full cover, ${num(all)} lots.** With the proposal of the manager, the fund still loses ${inr(-half.down)} in the fall. This is more than the limit of ${crore(limit)}. The full cover keeps within it. Its price is the lost gain if the market climbs: ${said(whole.up).toLowerCase()} against ${said(half.up).toLowerCase()}. A cover between the two would also do, if it is worked out from the limit.` },
    ],
    guide: [
      step(1, `Value of one lot, ${inr(lot)}, and full cover: ${num(all)} lots`),
      step(1, `Beta of ${target}: ${num(some)} lots`),
      step(1, `Shares: ${inr(shares)} in both directions, with the right sign`),
      step(1, `Futures in both cases for both covers, such as ${inr(futuresLow)} for the full cover in the fall`),
      step(1, `Results together: ${said(half.down)} in the fall with the part cover, ${said(half.up)} in the rise`),
      step(1, 'Rest explained: rounding and basis, and in real life single companies and a wrong beta'),
      step(1, `Recommendation set against the limit: ${fits ? 'the part cover' : 'the full cover'}`),
    ],
    watch: [
      'Do not forget the beta when you count the lots.',
      'Sold futures bring a loss if the market climbs. Show both cases.',
      `For a beta of ${target}, use the change of the beta and not ${target} itself.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [v, b, f, p, target, limit] = [/are worth ₹ ([\d,.]+) crore/, /a beta of ([\d.]+\d)/, /months stand at ([\d,]+),/, /stands for ₹ (\d+) for/, /lower the beta to ([\d.]+) only/, /at most ₹ ([\d,.]+) crore/].map((re) => dec(s, re)) as [number, number, number, number, number, number];
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const move = Number((rows[0]?.[1] ?? '').replace(/[−%]/g, '')) / 100;
  const low = Number((rows[0]?.[2] ?? '').replace(/,/g, ''));
  const [all, some] = [b, b - target].map((x) => Math.round((x * v * 1e7) / (f * p))) as [number, number];
  const shares = tidy(v * 1e7 * b * move);
  const half = tidy(shares - (f - low) * p * some);
  const words = s.answer.map((x) => x.text).join('\n');
  return words.includes(half <= limit * 1e7 ? 'Recommendation: the proposal' : 'Recommendation: the full cover') && agrees(s, { all, some, shares, futures: (f - low) * p * all, half });
}

export const fundUnit = wholeQuestion(unitsFor('R03')(1, 'A fund before a rough time', 'Lots for a full and a part cover by the beta, the results in a fall and in a rise, what a hedge leaves open, and a choice within a limit', { build: patient(build, 2000), verify }));
