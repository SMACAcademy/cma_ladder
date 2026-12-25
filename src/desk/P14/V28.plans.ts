/** V28.d3: a fund of four shares with betas and own risks. Two plans to calm it, one through the market part and one through the own part. */
import { table } from '@/content/rich';
import { splitByBeta } from '@/engine/investment/portfolio';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, answerTextOf, at, cells, grab, inr, near, patient, pickShares, pickTrust, plain, rootOf, sq, squareCheck, step, unitsFor, whole } from './V28.kit';

const LAKH = 1_00_000;

function build(rng: Rng): DeskSheet | null {
  const harm = rng.bool();
  return patient((r) => draw(r, harm), 6000)(rng);
}
function draw(rng: Rng, harm: boolean): DeskSheet | null {
  const trust = pickTrust(rng);
  const names = pickShares(rng, 5);
  const fresh = at(names, 4);
  const unit = rng.pick([5, 10, 20]) * LAKH;
  const parts = rng.pick([[2, 1, 1, 1], [4, 2, 2, 2], [3, 3, 2, 2]] as const);
  const total = parts.reduce((x, y) => x + y, 0);
  const w = parts.map((x) => x / total);
  const betas = [rng.pick([1.2, 1.3, 1.4, 1.5, 1.6]), rng.pick([0.8, 0.9, 1, 1.1, 1.2]), rng.pick([0.7, 0.8, 1, 1.1]), rng.pick([0.6, 0.8, 0.9, 1.2])];
  const own = [rng.pick([15, 20, 25, 30]), rng.pick([10, 15, 20, 25, 30]), rng.pick([10, 15, 20, 25]), rng.pick([15, 20, 25, 30])];
  const market = rng.pick([15, 20, 25]);
  const betaNew = rng.pick([0.3, 0.4, 0.5, 0.6]);
  const ownNew = rng.pick([30, 35, 40, 45, 50, 60]);
  const now = splitByBeta(w, betas, own, market);
  // Plan 1: the first holding goes into treasury bills. Plan 2: it goes into the new share.
  const bills = splitByBeta(w, [0, ...betas.slice(1)], [0, ...own.slice(1)], market);
  const swap = splitByBeta(w, [betaNew, ...betas.slice(1)], [ownNew, ...own.slice(1)], market);
  if (!whole(now.market, now.own, bills.market, bills.own, swap.market, swap.own) || Math.abs(swap.total - now.total) < 0.05 * now.total || swap.total > now.total !== harm) return null;
  const falls = swap.total < now.total;
  const drop = rng.pick([10, 15, 20]);
  const money = unit * total;
  const loss = near((money * now.beta * drop) / 100);
  const first = at(names, 0);
  const betaText = (b: readonly number[]) => w.map((x, i) => `${x} × ${plain(at(b, i))}`).join(' + ');
  const ownText = (o: readonly number[]) => w.map((x, i) => `(${x} × ${at(o, i)})²`).join(' + ');
  const row = (name: string, x: typeof now) => [name, plain(x.beta), sq(x.market), sq(x.own), `**${sq(x.total)}**`, rootOf(x.total)];
  return {
    prompt: {
      text: `The ${trust} has ${inr(money)} in four shares. The market has a standard deviation of ${market}%. The own risks of all shares have nothing to do with one another. The board finds the portfolio too restless and has two plans for the money that is now in ${first}:\n- **Plan 1:** put it into treasury bills, which are taken to be free of risk\n- **Plan 2:** buy shares of ${fresh}, with a beta of ${betaNew} and an own risk of ${ownNew}%\n\n(a) Find the beta of the present portfolio. By how many rupees would its value fall if the market fell by ${drop}% and nothing else happened?\n(b) Split the variance of the present portfolio into market risk and own risk.\n(c) Do the same for both plans.\n(d) Advise the board. What does each plan give up?`,
      tables: [table(['Share', 'Amount', 'Beta', 'Own risk (standard deviation)'], names.slice(0, 4).map((x, i) => [x, inr(at(parts, i) * unit), plain(at(betas, i)), `${at(own, i)}%`]))],
    },
    conventions: ['Take risks in percent, so that variances are in percent squared.', 'Ignore interest, tax and dealing costs.'],
    checkpoints: [
      amount('loss', `Fall in value if the market falls by ${drop}%`, loss, 'Value × beta × fall of the market.'),
      squareCheck('market', 'Market part of the present variance', now.market, '(Beta × risk of the market)².'),
      squareCheck('total', 'Present variance', now.total, 'Own part: square weight × own risk for each share, and add up.'),
      squareCheck('one', 'Variance under Plan 1', bills.total, 'Treasury bills have neither a beta nor an own risk, but they keep their weight.'),
      squareCheck('two', 'Variance under Plan 2', swap.total, 'The low beta helps. What does the own risk do?'),
      squareCheck('cut', 'Fall of the variance through Plan 1', now.total - bills.total, 'Compare Plan 1 with today.', (o) => (o.total ?? 0) - (o.one ?? 0)),
      ].map((c) => (c.id === 'total' ? { ...c, fromOwn: (o: Readonly<Record<string, number>>) => (o.market ?? 0) + now.own } : c)),
    answer: [
      { text: `**(a) Beta and a fall of the market**\nWeights: ${w.map((x, i) => `${at(names, i)} ${plain(x * 100)}%`).join(', ')}.\nBeta: ${betaText(betas)} = **${plain(now.beta)}**.\nIf the market falls by ${drop}%, the portfolio falls by ${plain(now.beta)} × ${drop}% = ${plain(now.beta * drop)}%. On ${inr(money)} this is **${inr(loss)}**.` },
      { text: `**(b) Present risk**\n- Market part: (${plain(now.beta)} × ${market})² = **${sq(now.market)}**\n- Own part: ${ownText(own)} = **${sq(now.own)}**\n- Together **${sq(now.total)}**, or ${rootOf(now.total)} as a standard deviation` },
      {
        text: `**(c) The two plans**\n- Plan 1, beta: ${betaText([0, ...betas.slice(1)])} = ${plain(bills.beta)}; own part: ${ownText([0, ...own.slice(1)])} = ${sq(bills.own)}\n- Plan 2, beta: ${betaText([betaNew, ...betas.slice(1)])} = ${plain(swap.beta)}; own part: ${ownText([ownNew, ...own.slice(1)])} = ${sq(swap.own)}`,
        tables: [table(['Portfolio', 'Beta', 'Market part', 'Own part', 'Variance', 'Standard deviation'], [row('Today', now), row('Plan 1', bills), row('Plan 2', swap)])],
      },
      {
        text: [
          '**(d) Advice**',
          `**Plan 1 calms the portfolio most.** The variance falls by **${sq(now.total - bills.total)}** to ${sq(bills.total)}, as both parts shrink. The price is a lower expected return: a part of the money no longer earns anything for risk.`,
          falls
            ? `**Plan 2 helps less.** The low beta of ${fresh} cuts the market part, but its large own risk takes back a part of this gain. The variance falls to ${sq(swap.total)} only.`
            : `**Plan 2 does not help at all.** The low beta of ${fresh} cuts the market part to ${sq(swap.market)}, but its large own risk takes the variance up to ${sq(swap.total)}.`,
          `If the board wants to stay in shares, it should split this money over several shares with a low beta. Then the market part falls as in Plan 2, and the own part shrinks as well. Own risk that more holdings would remove brings no reward in the usual model.`,
          'The betas and own risks come from the past, and firms of one trade may well have own risks that go together.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Beta of ${plain(now.beta)} from the weights by value`),
      step(0.5, `Fall in value of ${inr(loss)}`),
      step(1, `Market part of ${sq(now.market)} today`),
      step(1, `Own part of ${sq(now.own)} today, with squared weights`),
      step(1, `Variance of ${sq(bills.total)} under Plan 1, the bills kept in the weights`),
      step(1, `Variance of ${sq(swap.total)} under Plan 2`),
      step(1, 'Clear advice that names what each plan gives up'),
      step(0.5, 'A better way to use low betas, or a limit of the figures'),
    ],
    watch: [
      'Money in treasury bills still counts in the weights.',
      'A low beta is not the same as a low risk. The own part has to be added.',
      'Square weight × own risk for each share before you add up.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, b, o] = [cells(s, 1), cells(s, 2), cells(s, 3)];
  const [m, bn, on, drop, money] = [/market has a standard deviation of (\d+)%/, /with a beta of (0\.\d)/, /own risk of (\d+)%/, /market fell by (\d+)%/, /has ₹ ([\d,]+) in four/].map((x) => grab(s, x)) as [number, number, number, number, number];
  const all = a.reduce((x, y) => x + y, 0);
  // Straight from the matrix: two shares meet only through the market.
  const variance = (beta: readonly number[], own: readonly number[]) => a.reduce((t, x, i) => t + a.reduce((u, y, j) => u + x * y * (at(beta, i) * at(beta, j) * m * m + (i === j ? at(own, i) ** 2 : 0)), 0), 0) / (all * all);
  const nil = [0, 0, 0, 0];
  const [now, one, two] = [variance(b, o), variance([0, ...b.slice(1)], [0, ...o.slice(1)]), variance([bn, ...b.slice(1)], [on, ...o.slice(1)])];
  return all === money && one < Math.min(now, two) && answerTextOf(s).includes(two < now ? '**Plan 2 helps less.**' : '**Plan 2 does not help at all.**')
    && agrees(s, { loss: (a.reduce((t, x, i) => t + x * at(b, i), 0) * drop) / 100, market: variance(b, nil), total: now, one, two, cut: now - one });
}

export const plansUnit = unitsFor('V28')(3, 'Two plans to calm a portfolio', 'Beta in rupees, market risk and own risk of four shares, the same after two changes, and advice', { build, verify });
