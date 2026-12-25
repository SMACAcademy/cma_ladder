/** V30.d2: a trust's fund held against the capital market line: the gap, the same risk built from an index fund and treasury bills, and the cost of the change. */
import { table } from '@/content/rich';
import { geared, slope } from '@/engine/investment/portfolio';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, answerTextOf, at, cells, grab, inr, near, patient, pickTrust, plain, rate, step, unitsFor, whole } from './V28.kit';

const LAKH = 1_00_000;

function build(rng: Rng): DeskSheet | null {
  const rf = rng.pick([5, 6, 7]);
  const s = rng.pick([15, 16, 18, 20, 24, 25]);
  const k = rng.pick([0.25, 0.3, 0.35, 0.4, 0.45, 0.5]);
  const m = rf + k * s;
  const y = rng.pick([0.5, 0.6, 0.75, 0.8]);
  const risk = y * s;
  const lineAt = geared(y, m, rf);
  const less = rng.int(4, 16) / 10;
  const e = lineAt - less;
  const money = rng.pick([20, 25, 30, 40, 50, 60, 80, 100, 120]) * LAKH;
  const years = rng.int(1, 5);
  const costRate = rng.int(4, 16) / 4;
  const gain = near((money * less) / 100);
  const cost = near((money * costRate) / 100);
  const net = gain * years - cost;
  if (!whole(m * 2, risk, lineAt * 100, (money * less) / 100, (money * costRate) / 100) || m > 17 || Math.abs(net) < 0.15 * cost || e <= rf + 0.5) return null;
  // Two more funds, to be judged only: one on the line, one below it with a high return.
  const onRisk = Math.round(s * rng.pick([0.25, 0.4, 1.25, 1.5]));
  const onLine = rf + k * onRisk;
  const far = Math.round(s * rng.pick([1.6, 1.75, 1.9]));
  const below = Math.round((rf + k * far - rng.int(4, 12) / 4) * 2) / 2;
  if (onRisk === risk || below <= m || !whole(onLine * 100)) return null;
  const change = net > 0;
  const trust = pickTrust(rng);
  const rows = [['Own fund of the trust', e, risk], ['Fund P', onLine, onRisk], ['Fund Q', below, far]] as const;
  return {
    prompt: {
      text: `The ${trust} has all its money, ${inr(money)}, in one managed fund. Treasury bills pay ${rf}%. An index fund that copies the market portfolio promises ${rate(m)} with a standard deviation of ${s}%. The table shows the trust's fund and two others. All returns are after yearly charges.\n\n(a) What is the price of one point of risk on the capital market line? Which return does this line promise at the risk of each of the three funds, and how far below it do they lie?\n(b) How must the trust divide its money between the index fund and treasury bills to bear the same risk as now?\n(c) How much more would the trust expect a year?\n(d) Leaving the managed fund costs ${rate(costRate)} of the money once. The trust plans for ${years} ${years === 1 ? 'year' : 'years'}. Should it change? Leave interest on these sums out.\n(e) A member of the board says: “Fund Q promises more than the index fund, so it is the best of all.” Give an answer.`,
      tables: [table(['Fund', 'Expected return', 'Standard deviation'], rows.map(([n, a, b]) => [n, rate(a), `${plain(b)}%`]))],
    },
    conventions: ['The market portfolio is the best risky mixture. The trust can buy treasury bills but may not borrow.', 'Ignore tax.'],
    checkpoints: [
      amount('fund', 'Money in the index fund', near(money * y), 'Part in the index fund = wanted risk ÷ risk of the index fund.'),
      amount('bills', 'Money in treasury bills', near(money * (1 - y)), 'The rest.', (o) => money - (o.fund ?? 0)),
      amount('gain', 'More expected return a year', gain, 'Compare the return of the line with that of the own fund, at the same risk.', (o) => near(((o.fund ?? 0) * m + (o.bills ?? 0) * rf - money * e) / 100)),
      amount('cost', 'Cost of leaving the fund', cost, 'It is paid once, on all the money.'),
      amount('net', 'Difference over the whole time', Math.abs(net), 'Yearly gain × years against the cost. Take the smaller from the larger.', (o) => Math.abs((o.gain ?? 0) * years - (o.cost ?? 0))),
    ],
    answer: [
      {
        text: `**(a) The capital market line**\nPrice of risk: (${plain(m)} − ${rf}) ÷ ${s} = **${plain(k, 2)}** points of return for each point of risk.`,
        tables: [table(['Fund', 'Return on the line', 'Promised', 'Below the line by'], rows.map(([n, a, b]) => { const l = rf + k * b; return [n, `${rf} + ${plain(k, 2)} × ${plain(b)} = ${rate(l)}`, rate(a), Math.abs(l - a) < 1e-9 ? 'nil' : `**${plain(l - a, 2)} ${Math.abs(l - a - 1) < 1e-9 ? 'point' : 'points'}**`]; }))],
      },
      { text: `**(b) The same risk with other parts**\nPart in the index fund: ${plain(risk)} ÷ ${s} = ${plain(y)}.\n- Index fund: **${inr(near(money * y))}**\n- Treasury bills: **${inr(near(money * (1 - y)))}**` },
      { text: `**(c) More return at the same risk**\nExpected: ${plain(y)} × ${plain(m)} + ${plain(1 - y)} × ${rf} = ${rate(lineAt)}, against ${rate(e)} now. ${plain(less, 2)}% of ${inr(money)} = **${inr(gain)}** a year.` },
      { text: `**(d) Is the change worth its cost?**\n- Gain in ${years} ${years === 1 ? 'year' : 'years'}: ${years} × ${inr(gain)} = ${inr(gain * years)}\n- Cost: ${plain(costRate, 2)}% of ${inr(money)} = **${inr(cost)}**\n- Difference: **${inr(Math.abs(net))}** ${change ? 'in favour of the change' : 'against the change'}\n\n**Advice: ${change ? 'change to the index fund and treasury bills' : 'stay in the fund for now'}.** The cost is covered after ${plain(cost / gain, 1)} ${plain(cost / gain, 1) === '1' ? 'year' : 'years'}. ${change ? 'The trust plans for longer than this.' : 'The trust plans for less than this. If it can keep the money invested for longer, or if the cost of leaving falls, the answer changes.'}` },
      { text: `**(e) Fund Q**\nIt promises more because it bears more risk: ${plain(far)}% against ${s}%. At this risk the line promises ${rate(rf + k * far)}, and Fund Q only ${rate(below)}. A higher return alone does not make a fund better.\nTwo cautions: all figures are estimates. And the test looks at a fund that holds all the money. For a small holding beside others, its movement with the rest would count, and not its own standard deviation.` },
    ],
    guide: [
      step(1, `Price of risk of ${plain(k, 2)}`),
      step(1, 'Returns on the line and gaps for all three funds'),
      step(1, `${inr(near(money * y))} in the index fund and the rest in treasury bills`),
      step(1, `More return of ${inr(gain)} a year at the same risk`),
      step(1, `Cost of ${inr(cost)} set against the gain of all years`),
      step(1, `Clear advice: ${change ? 'change' : 'stay for now'}, with the difference of ${inr(Math.abs(net))}`),
      step(1, 'Answer on Fund Q: more return for more risk, and less than the line promises'),
    ],
    watch: [
      'Compare returns only at the same risk.',
      'With a safe partner, the risk of the whole is the part in the index fund × its risk. No covariance is needed.',
      'The gain comes every year, but the cost only once.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [money, rf, m, sd, costRate, years] = [/its money, ₹ ([\d,]+)/, /bills pay (\d+)%/, /portfolio promises ([\d.]+)%/, /deviation of (\d+)%/, /costs ([\d.]+)% of/, /plans for (\d+) year/].map((x) => grab(s, x)) as [number, number, number, number, number, number];
  const [e, risk] = [at(cells(s, 1), 0), at(cells(s, 2), 0)];
  const fund = near((money * risk) / sd);
  const gain = near((fund * m + (money - fund) * rf - money * e) / 100);
  const cost = near((money * costRate) / 100);
  const gaps = cells(s, 1).map((x, i) => rf + slope(m, rf, sd) * at(cells(s, 2), i) - x);
  return at(gaps, 0) > 0 && Math.abs(at(gaps, 1)) < 1e-6 && at(gaps, 2) > 0
    && answerTextOf(s).includes(gain * years > cost ? '**Advice: change to' : '**Advice: stay in')
    && agrees(s, { fund, bills: money - fund, gain, cost, net: Math.abs(gain * years - cost) });
}

export const fundUnit = unitsFor('V30')(2, 'A fund below the line', 'Three funds held against the capital market line, the same risk from an index fund and treasury bills, and whether the change pays', { build: patient(build, 4000), verify });
