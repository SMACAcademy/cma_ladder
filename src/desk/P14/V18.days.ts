/** V18.d1: a whole question. Ten days of a share: two averages and their crossing, the strength index, volume, a trade on the signal after its costs, and what all this is worth. */
import { onBalanceVolume, risesAndFalls, simpleAverages, strengthIndex } from '@/engine/investment/technical';
import type { Rng } from '@/generators/rng';
import { daysTable } from '@/generators/V/V18.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { amount, at, cellNumber, dec, grab, near, patient, plainCheck, tidy } from './V17.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const FIRMS = ['Kshitij Paints Ltd', 'Urmila Textiles Ltd', 'Tarini Shipping Ltd', 'Gagan Radios Ltd', 'Pallavi Foods Ltd', 'Dhruva Pumps Ltd'] as const;
const LOT = 100;

/** The first day on which the 3-day average stands above the 5-day average, having stood below. */
function crossingDay(p: readonly number[]): number {
  const [s, l] = [simpleAverages(p, 3), simpleAverages(p, 5)];
  const gap = l.map((x, i) => at(s, i + 2) - x);
  const i = gap.findIndex((g, k) => k > 0 && g > 1e-9 && at(gap, k - 1) < -1e-9);
  return i < 0 ? 0 : i + 5;
}

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const turn = rng.int(4, 5);
  const p = [rng.step(240, 560, 5)];
  for (let i = 1; i < 10; i++) p.push(at(p, i - 1) + (i < turn ? -1 : rng.bool() || i === turn ? 1 : -1) * rng.int(2, 12));
  const v = p.map(() => rng.step(4000, 20_000, 1000));
  const start = rng.step(60_000, 90_000, 5000);
  const day = crossingDay(p);
  const [s3, s5] = [simpleAverages(p, 3), simpleAverages(p, 5)];
  const gaps = s5.map((x, i) => at(s3, i + 2) - x);
  const { rises, falls } = risesAndFalls(p);
  const exact = strengthIndex(rises, falls);
  const rsi = near(exact);
  const obv = onBalanceVolume(start, p, v);
  const last = at(p, 9);
  const charge = rng.pick([0.4, 0.5, 0.6]);
  const entry = at(p, day - 1);
  const costs = near((LOT * (entry + last) * charge) / 100);
  const result = LOT * (last - entry) - costs;
  const signs = gaps.map((g) => Math.sign(tidy(g)));
  if (day < 7 || day > 9 || signs.includes(0) || signs.slice(1).filter((x, i) => x !== at(signs, i)).length !== 1 || Math.abs(exact % 1 - 0.5) < 0.05 || rises < 10 || falls < 10 || Math.abs(rises - falls) < 2) return null;
  // Days 7 to 10 close at four different prices, so that a slip in the day of the crossing shows in the trade.
  if (new Set(p.slice(6)).size < 4 || p.slice(1).some((x, i) => x === at(p, i)) || last === entry || Math.abs(result) < 60 || obv === start || obv < 10_000) return null;
  // Only the closes known on the day of the crossing: a lower one may come later.
  const low = Math.min(...p.slice(0, day));
  const lowDays = p.slice(0, day).flatMap((x, i) => (x === low ? [i + 1] : []));
  if (at(lowDays, lowDays.length - 1) >= day) return null;
  const least = Math.min(...p.slice(day));
  const volumeUp = obv > start;
  const priceUp = last > at(p, 0);
  const won = result > 0;
  /** The trade as it follows from the learner's own day of the crossing. */
  const fromDay = (o: Readonly<Record<string, number>>): number => {
    const bought = at(p, Math.min(10, Math.max(1, Math.round(o.day ?? 0))) - 1);
    return Math.abs(LOT * (last - bought) - near((LOT * (bought + last) * charge) / 100));
  };
  const mark = (d: number) => `${dec(at(s3, d - 3), 2)}`;
  return {
    prompt: {
      text: `A reader of charts follows the share of ${firm} over ten trading days. At the close of day 1, its on-balance volume stands at ${num(start)} shares.\n\n(a) Work out the simple moving averages over 3 and over 5 days for days 5 to 10. On which day does the short average first stand above the long one, and how is this read?\n(b) Find the relative strength index over the nine daily changes, to the nearest whole number, and say what it shows.\n(c) Work out the on-balance volume at the close of day 10. Does it support the message of the price?\n(d) A trader buys ${LOT} shares at the close of the day found in (a) and sells them at the close of day 10. Each trade costs ${charge}% of its value. What is the result?\n(e) “This shows whether the method works.” Discuss this statement and the evidence on such rules in general.`,
      tables: [daysTable([['Closing price (₹)', p], ['Shares traded', v]])],
    },
    conventions: ['Use simple averages of gains and of losses for the index: 100 − 100 ÷ (1 + average gain ÷ average loss).', 'Take the total cost of the two trades to the nearest rupee.'],
    checkpoints: [
      plainCheck('day', 'Day on which the short average first stands above the long one', day, 'Work out both averages for each day from day 5 on.'),
      amount('rises', 'Sum of all daily rises', rises, 'Go from day to day and keep rises and falls apart.'),
      amount('falls', 'Sum of all daily falls', falls, 'Rises less falls must give the change from day 1 to day 10.', (o) => (o.rises ?? 0) - (last - at(p, 0))),
      plainCheck('rsi', 'Relative strength index, nearest whole number', rsi, 'Rises as a share of all moves.', (o) => ((o.rises ?? 0) / ((o.rises ?? 0) + (o.falls ?? 1))) * 100, 0.46),
      plainCheck('obv', 'On-balance volume at the close of day 10, in shares', obv, 'Add or take off the volume of days 2 to 10.'),
      amount('result', 'Gain or loss on the trade after costs, without its sign', Math.abs(result), 'Costs are paid on the purchase and on the sale.', fromDay, 0.002),
    ],
    answer: [
      {
        text: '**(a) Moving averages**',
        tables: [{
          head: ['Day', 'Close (₹)', '3 days', '5 days', 'Short average is'],
          rows: s5.map((x, i) => [String(i + 5), String(at(p, i + 4)), dec(at(s3, i + 2), 2), dec(x, 2), at(gaps, i) > 0 ? 'above' : 'below']),
        }],
      },
      { text: `The short average crosses on **day ${day}** (${mark(day)} against ${dec(at(s5, day - 5), 2)}). Chart readers take this as a sign that a rise has begun. The lowest close up to then was ${inr(low)}, on ${lowDays.length > 1 ? `days ${lowDays.slice(0, -1).join(', ')} and ${at(lowDays, lowDays.length - 1)}` : `day ${at(lowDays, 0)}`}. When the signal comes, on day ${day}, the share already stands ${inr(entry - low)} higher. An average can show a turn only after it has happened.${least < low ? ` Here the signal also misled: on day ${p.indexOf(least, day) + 1}, the share closes at ${inr(least)}, below that low.` : ''}` },
      { text: `**(b) Relative strength index**\nChanges: ${p.slice(1).map((x, i) => `${x > at(p, i) ? '+' : '−'}${Math.abs(x - at(p, i))}`).join(', ')}.\nRises: **${inr(rises)}**. Falls: **${inr(falls)}**. Average gain ÷ average loss = (${rises} ÷ 9) ÷ (${falls} ÷ 9) = ${dec(rises / falls, 3)}.\nIndex: 100 − 100 ÷ ${dec(1 + rises / falls, 3)} = **${rsi}**.\n${rsi > 70 ? 'Above 70, chart readers call a share overbought. The rise has been fast. It need not end for that reason.' : rsi < 30 ? 'Below 30, chart readers call a share oversold. The fall has been fast. It need not end for that reason.' : `The figure lies between 30 and 70, so the share is neither overbought nor oversold. ${rsi > 50 ? 'Rises outweigh falls.' : 'Falls outweigh rises.'}`}` },
      {
        text: '**(c) On-balance volume**',
        tables: [{
          head: ['Shares', 'Figure'],
          rows: [
            ['At the close of day 1', num(start)],
            ['Add: Days with a higher close', num(p.slice(1).reduce((x, c, i) => x + (c > at(p, i) ? at(v, i + 1) : 0), 0))],
            ['Less: Days with a lower close', `(${num(p.slice(1).reduce((x, c, i) => x + (c < at(p, i) ? at(v, i + 1) : 0), 0))})`],
            ['**At the close of day 10**', `**${num(obv)}**`],
          ],
        }],
      },
      { text: `From day 1 to day 10, the price has ${priceUp ? 'risen' : 'fallen'} and the volume line has ${volumeUp ? 'risen' : 'fallen'}. ${priceUp === volumeUp ? 'Both point the same way, so volume supports the message of the price.' : 'They point in opposite directions. Chart readers say that volume does not confirm the price.'}` },
      { text: `**(d) The trade**\nBought at ${inr(entry)}, sold at ${inr(last)}: ${LOT} × ${last < entry ? '−' : ''}${inr(Math.abs(last - entry))} = ${last < entry ? '−' : ''}${inr(LOT * Math.abs(last - entry))}.\nCosts: ${charge}% of ${inr(LOT * (entry + last))} = ${inr(costs)}.\nResult: a ${won ? 'gain' : 'loss'} of **${inr(Math.abs(result))}**.` },
      {
        text: [
          '**(e) What this shows**',
          `**Very little.** One trade can ${won ? 'win' : 'lose'} by chance. A fair test needs a rule that was fixed before, many trades on prices that played no part in finding it, all costs, and a comparison with simply holding the shares.`,
          'Many studies, above all of older prices, report gains for simple rules. Stricter tests count all costs and all the rules that were tried, and in large, liquid markets they leave little or nothing of these gains. There is one stronger finding, momentum: shares that did best over the last year went on doing better for some months on average, with sharp setbacks.',
          'So the figures describe what has happened in the market. They are no firm ground for saying what comes next, and the answer names no trade that should be made.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Both averages for days 5 to 10, each with the right prices'),
      step(1, `Crossing on day ${day}, read as the start of a rise, with a word on the delay`),
      step(1, `Relative strength index of ${rsi}, from rises of ${inr(rises)} and falls of ${inr(falls)}, and its meaning`),
      step(1, `On-balance volume of ${num(obv)} shares, compared with the price`),
      step(1, `Result of the trade: a ${won ? 'gain' : 'loss'} of ${inr(Math.abs(result))} after both costs`),
      step(1, 'One trade proves nothing: needs of a fair test'),
      step(1, 'Evidence: gains in some studies, little left in strict tests after costs; momentum on average; no certainty'),
    ],
    watch: [
      'The average of a day includes the close of that day and drops the oldest price.',
      'Nine changes come from ten prices. The volume of day 1 is already in the starting figure.',
      'Costs are paid twice, on the value bought and on the value sold.',
      'In (e), say what chart readers believe, and keep it apart from what has been shown.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const [p, v] = [rows.map((r) => cellNumber(r[1])), rows.map((r) => cellNumber(r[2]))];
  const mean = (end: number, n: number) => p.slice(end - n, end).reduce((a, b) => a + b, 0) / n;
  let day = 0;
  for (let d = 6; d <= 10 && day === 0; d++) if (mean(d, 3) - mean(d, 5) > 1e-9 && mean(d - 1, 3) - mean(d - 1, 5) < -1e-9) day = d;
  const moves = p.slice(1).map((x, i) => x - at(p, i));
  const [up, all] = [moves.reduce((x, m) => x + Math.max(m, 0), 0), moves.reduce((x, m) => x + Math.abs(m), 0)];
  const obv = moves.reduce((x, m, i) => x + (m > 0 ? 1 : -1) * at(v, i + 1), grab(s, /stands at ([\d,]+) shares/));
  const k = grab(s, /costs ([\d.]+)% of its value/);
  const [buy, sell] = [at(p, day - 1), at(p, 9)];
  const result = LOT * (sell - buy) - near((LOT * (sell + buy) * k) / 100);
  return (s.answer[6]?.text ?? '').includes(`can ${result > 0 ? 'win' : 'lose'} by chance`)
    && agrees(s, { day, rises: up, falls: all - up, rsi: near((up / all) * 100), obv, result: Math.abs(result) });
}

export const daysUnit = wholeQuestion(unitsFor('V18')(1, 'Ten days of one share', 'Two moving averages and their crossing, the relative strength index, volume, a trade after its costs, and a discussion of what it proves', { build: patient(build, 2000), verify }));
