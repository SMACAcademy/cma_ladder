/** F21.d3: two machines with different lives, compared by equivalent annual cost and over a common life. */
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { factorText, grab, rupeeCheck, statement, sum, tidy } from './finance.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const THINGS = [['lift', 'lifts'], ['delivery van', 'delivery vans'], ['compressor', 'compressors'], ['generator', 'generators'], ['tile cutter', 'tile cutters'], ['laundry unit', 'laundry units']] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [thing, things] = rng.pick(THINGS);
  const k = rng.pick([8, 10, 12, 14, 15]);
  const [n, m] = rng.pick([[3, 6], [4, 8], [2, 4], [2, 6], [3, 9]] as const);
  const [aX, aY] = [annuityFactor(k, n, 3), annuityFactor(k, m, 3)];
  const starts = Array.from({ length: m / n }, (_, i) => i * n);
  const f = (y: number) => (y === 0 ? 1 : pvFactor(k, y, 3));
  const px = rng.step(150_000, 400_000, 10_000);
  const py = Math.round((px * (aY / aX) * rng.pick([0.85, 0.92, 1, 1.1, 1.2])) / 10_000) * 10_000;
  const [rx, ry] = [rng.step(40_000, 120_000, 5000), rng.step(40_000, 120_000, 5000)];
  const [ex, ey] = [rng.step(10_000, 40_000, 10_000), rng.step(10_000, 60_000, 10_000)];
  const [pvX, pvY] = [tidy(px + rx * aX - ex * f(n)), tidy(py + ry * aY - ey * f(m))];
  const [yearX, yearY] = [Math.round(pvX / aX), Math.round(pvY / aY)];
  const chain = tidy(pvX * sum(starts.map(f)));
  if (rx === ry || !clean(pvX, pvY, Math.round(chain)) || Math.abs(yearX - yearY) < 2500 || Math.sign(chain - pvY) !== Math.sign(yearX - yearY) || Math.abs(chain - pvY) < 5000) return null;
  const winner = yearX < yearY ? 'X' : 'Y';
  const trap = pvX < pvY && winner === 'Y';
  const chainWhole = Math.round(chain);

  return {
    prompt: {
      text: `${firm} always needs one ${thing}. Two makes do the same work.\n\nMake X lasts ${n} years and make Y lasts ${m} years. The cost of capital is ${k}%. The annuity factor for ${n} years is ${factorText(aX)}, and for ${m} years it is ${factorText(aY)}.\n\n(a) Find the present value of the cost of each make over its own life.\n(b) Find the equivalent annual cost of each.\n(c) Check the result by comparing the two over ${m} years.\n(d) Which make do you advise? What does the comparison take for granted?`,
      tables: [
        { head: ['Particulars', 'Make X (₹)', 'Make Y (₹)'], rows: [['Price, paid now', num(px), num(py)], ['Running cost at the end of each year', num(rx), num(ry)], ['Sale price at the end of its life', num(ex), num(ey)]] },
        { head: ['Year', `Factor at ${k}%`], rows: [...new Set([...starts.slice(1), m])].map((y) => [String(y), factorText(f(y))]) },
      ],
    },
    conventions: [`Worn-out ${things} are replaced by the same make at the same price. Ignore tax.`, 'Use the factors given. Work to the nearest rupee.'],
    checkpoints: [
      rupeeCheck('pvX', 'Present value of the cost of one X', pvX, 'Price and running costs, less what the sale brings, each at its own factor.'),
      rupeeCheck('pvY', 'Present value of the cost of one Y', pvY, 'The same steps over the longer life.'),
      rupeeCheck('yearX', 'Equivalent annual cost of X', yearX, 'Which equal yearly sum over its own life has this present value?', (o) => (o.pvX ?? 0) / aX, 2),
      rupeeCheck('yearY', 'Equivalent annual cost of Y', yearY, 'Use the factor for the life of Y.', (o) => (o.pvY ?? 0) / aY, 2),
      rupeeCheck('chain', `Present value of the cost of X over ${m} years`, chainWhole, 'Each new X is bought when the old one ends its life. Discount from that date.', (o) => (o.pvX ?? 0) * sum(starts.map(f)), 2),
    ],
    answer: [
      { text: '**(a) Present value of the cost over one life**', tables: [
        statement('One of each make', ['Make X (₹)', 'Make Y (₹)'], [
          ['Price', px, py],
          ['Running costs × annuity factor', rx * aX, ry * aY],
          ['Less: sale price × factor of the last year', -ex * f(n), -ey * f(m)],
          ['**Present value of the cost**', pvX, pvY],
        ]),
      ] },
      { text: `These two totals cannot be compared as they stand. One buys ${n} years of service and the other ${m}.` },
      { text: `**(b) Equivalent annual cost**\nX: ${inr(pvX)} ÷ ${factorText(aX)} = **${inr(yearX)}** a year.\nY: ${inr(pvY)} ÷ ${factorText(aY)} = **${inr(yearY)}** a year.` },
      { text: `**(c) Over ${m} years**\nY is bought once: ${inr(pvY)}.\nX is bought ${starts.length === 2 ? 'twice' : 'three times'}, now and at the end of ${starts.length === 2 ? `year ${n}` : `years ${n} and ${2 * n}`}: ${inr(pvX)} × (${starts.map((y) => (y === 0 ? '1' : factorText(f(y)))).join(' + ')}) = **${inr(chainWhole)}**.\n${winner} is cheaper by ${inr(Math.abs(chainWhole - pvY))} in today’s money, so both ways give the same answer.` },
      { text: `**(d) Advice**\nChoose **make ${winner}**. It saves ${inr(Math.abs(yearX - yearY))} for each year of service.${trap ? ' X looks cheaper in part (a) only because it serves for a shorter time.' : ''}\nThe comparison takes for granted:\n- that a ${thing} will be needed for a long time;\n- that each new one costs the same and runs at the same cost;\n- that nothing better comes on the market.\nIf better makes are expected soon, the shorter life of X has an extra merit, as the firm can choose again after ${n} years.` },
    ],
    guide: [
      step(1, `Present value of the cost of X, ${inr(pvX)}`),
      step(1, `Present value of the cost of Y, ${inr(pvY)}`),
      step(1, 'Each present value divided by the annuity factor of its own life'),
      step(1, `Equivalent annual costs of ${inr(yearX)} and ${inr(yearY)}`),
      step(1, `X repeated over ${m} years, each start discounted`),
      step(1, `Make ${winner} advised, with the saving`),
      step(1, 'What the comparison takes for granted'),
    ],
    watch: [
      'Do not divide a present value by the number of years. That leaves out interest.',
      `The sale price comes once, at the end. It takes the factor of that year and not the annuity factor.`,
      'These are costs, so the lower yearly figure is the better one.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const cell = (i: number, c: number) => Number((rows[i]?.[c] ?? '').replace(/,/g, ''));
  const [n, m] = [g(/X lasts (\d+) years/), g(/Y lasts (\d+) years/)];
  const [aX, aY] = [g(new RegExp(`for ${n} years is (\\d\\.\\d+)`)), g(/years it is (\d\.\d+)/)];
  const f = (y: number) => Number(s.prompt.tables?.[1]?.rows.find((r) => r[0] === String(y))?.[1]);
  const [pvX, pvY] = [cell(0, 1) + cell(1, 1) * aX - cell(2, 1) * f(n), cell(0, 2) + cell(1, 2) * aY - cell(2, 2) * f(m)];
  let chain = pvX;
  for (let y = n; y < m; y += n) chain += pvX * f(y);
  return agrees(s, { pvX, pvY, yearX: Math.round(pvX / aX), yearY: Math.round(pvY / aY), chain: Math.round(tidy(chain)) });
}

export const livesUnit = unitsFor('F21')(3, 'A short life against a long one', 'Present value of costs, equivalent annual cost, a common life, and what they take for granted', { build, verify });
