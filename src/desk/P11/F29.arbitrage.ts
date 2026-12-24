/** F29.d2: arbitrage between a company with debt and its like without debt, step by step. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, figure, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F29');
const L = 100_000;

function build(rng: Rng): DeskSheet | null {
  const [A, B] = [pickCompany(rng), pickCompany(rng)];
  const [k, kd] = [rng.int(12, 16), rng.int(7, 10)];
  const plain = rng.step(80, 200, 10) * L;
  const debt = rng.step(20, 80, 10) * L;
  const gap = Math.round((plain * rng.pick([0.05, 0.1, 0.15, 0.2])) / L) * L;
  const equity = plain + gap - debt;
  const part = rng.pick([2, 5, 10]);
  const profit = (plain * k) / 100;
  const interest = (debt * kd) / 100;
  const left = profit - interest;
  const ke = (100 * left) / equity;
  if (A === B || k - kd < 3 || debt > 0.55 * plain || ke <= k) return null;
  const x = part / 100;
  const [income, sale, loan, cost, own] = [x * left, x * equity, x * debt, x * plain, (x * debt * kd) / 100];
  const spare = sale + loan - cost;
  const more = (spare * k) / 100;
  if (!whole(profit, interest, income, sale, loan, cost, own, spare, more)) return null;
  const R = Math.round;

  return {
    prompt: {
      text: `${A} and ${B} are in the same trade, have the same business risk and earn the same profit. They differ only in their funds. The table gives the present figures.\n\nAn investor owns ${part}% of the shares of ${A}, and can borrow at ${kd}% in person. There are no taxes and no costs of dealing, and both companies pay out all their profit.\n\n(a) Work out the value of each company and its overall cost of capital.\n(b) Show how the investor can get the same income for less money, by moving to ${B} with a personal loan. How much cash is left over?\n(c) What will the yearly income be if the cash left over is also put into shares of ${B}?\n(d) When will such moves come to an end? Name two reasons why they may not work out like this in real life.`,
      tables: [
        {
          head: ['Particulars', A, B],
          rows: [
            ['Profit before interest', inr(profit), inr(profit)],
            [`Debt at ${kd}%`, inr(debt), 'Nil'],
            ['Market value of all the shares', inr(equity), inr(plain)],
          ],
        },
      ],
    },
    conventions: [`The personal loan is ${part}% of the debt of ${A}, so that the investor carries the same risk as before.`, 'Prices do not move while the investor deals.', 'Give rates to two decimal places where they are not whole.'],
    checkpoints: [
      rupeeCheck('income', `Yearly income from the shares of ${A}`, R(income), 'The investor gets a part of what is left after interest.'),
      rupeeCheck('cash', 'Sale of the shares and personal loan together', R(sale + loan), `The loan is ${part}% of the debt of the company.`),
      rupeeCheck('cost', `Cost of ${part}% of the shares of ${B}`, R(cost), 'It has no debt, so its shares are the whole company.'),
      rupeeCheck('spare', 'Cash left over', R(spare), 'Money in, less money out.', (o) => (o.cash ?? 0) - (o.cost ?? 0)),
      rupeeCheck('new', 'Yearly income if the cash left over is invested too', R(income + more), `Shares of ${B} yield its profit ÷ its value.`, (o) => (o.income ?? 0) + ((o.spare ?? 0) * k) / 100),
    ],
    answer: [
      {
        text: '**(a) Value and overall cost**',
        tables: [
          statement('Present values (₹)', [A, B], [
            ['Value of equity', equity, plain],
            ['Value of debt', debt, 0],
            ['**Value of the company**', equity + debt, plain],
            ['Profit before interest', profit, profit],
            ['**Overall cost of capital**', pct((100 * profit) / (equity + debt)), pct(k)],
          ]),
        ],
      },
      { text: `${A} is worth ${inr(gap)} more, although both companies earn the same.` },
      {
        text: `**(b) The move**\n1. Sell ${part}% of the shares of ${A}: ${part}% × ${inr(equity)} = ${inr(R(sale))}.\n2. Borrow ${part}% of its debt in person: ${part}% × ${inr(debt)} = ${inr(R(loan))}. Money at hand: **${inr(R(sale + loan))}**.\n3. Buy ${part}% of the shares of ${B}: ${part}% × ${inr(plain)} = **${inr(R(cost))}**.`,
        tables: [
          statement('Yearly income of the investor (₹)', ['Before', 'After'], [
            [`${part}% of the profit paid out`, R(income), R(x * profit)],
            ['Less: Interest on the personal loan', null, R(own)],
            ['**Net income**', R(income), R(income)],
          ]),
        ],
      },
      { text: `The income is still **${inr(R(income))}**, and the investor owes the same part of debt as before. Cash left over: ${inr(R(sale + loan))} − ${inr(R(cost))} = **${inr(R(spare))}**. This is ${part}% of the gap of ${inr(gap)}.` },
      {
        text: `**(c) With the rest invested**\nShares of ${B} yield ${inr(profit)} ÷ ${inr(plain)} = ${k}%. So ${inr(R(spare))} brings ${inr(R(more))} more, and the income becomes ${inr(R(income))} + ${inr(R(more))} = **${inr(R(income + more))}**.`,
      },
      {
        text: `**(d) The end of it, and its limits**\n- Others see the same gain. They sell shares of ${A} and buy those of ${B}, so one price falls and the other rises. The moves stop when both companies are worth the same and have the same overall cost.\n- In real life a person often pays more for a loan than a company does.\n- Brokerage and other costs of dealing may eat up the gain.\n- A shareholder of a company can lose no more than the price of the shares. A person who borrows is liable with all other property as well.\n- Tax on companies favours the one with debt, so a gap may last for that reason alone.`,
      },
    ],
    guide: [
      step(1, `Values of ${inr(equity + debt)} and ${inr(plain)}, with the overall cost of each`),
      step(1, `Income before the move: ${inr(R(income))}`),
      step(1, `Sale of the shares and personal loan: ${inr(R(sale + loan))}`),
      step(1, `Shares of the other company bought for ${inr(R(cost))}, and income shown to be the same after ${inr(R(own))} of interest`),
      step(1, `Cash left over: ${inr(R(spare))}`),
      step(1, `Income of ${inr(R(income + more))} with the rest invested`),
      step(1, 'The end of the moves at equal values, and two sound limits'),
    ],
    watch: [
      'The personal loan is not a trick. It keeps the investor’s risk the same as before.',
      'Show that the income is equal before you speak of a gain.',
      'Name the company that is sold and the one that is bought. Turning them round costs most of the marks.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const name = s.prompt.tables?.[0]?.rows[1]?.[0] ?? '';
  const kd = Number(/at (\d+)%/.exec(name)?.[1]) / 100;
  const [e, d] = [figure(s, 'Profit before interest', 1), figure(s, name, 1)];
  const [equity, plain] = [figure(s, 'Market value of all the shares', 1), figure(s, 'Market value of all the shares', 2)];
  const x = grab(s, /owns (\d+)% of/) / 100;
  const spare = x * (equity + d - plain);
  const income = x * (e - d * kd);
  return agrees(s, { income, cash: x * (equity + d), cost: x * plain, spare, new: income + (spare * e) / plain });
}

export const arbitrageUnit = unitOf(2, 'The same income for less money', 'Arbitrage between two like companies, with a personal loan, and the limits of the argument', { build, verify });
