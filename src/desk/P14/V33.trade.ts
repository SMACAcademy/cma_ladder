/** V33.d3: an arbitrage with two factors. Factor prices, the return that is due, the copy, the gain, a test with surprises, and dealing costs. */
import type { Rng } from '@/generators/rng';
import { factorReturn } from '@/engine/investment/factorModels';
import type { DeskSheet } from '../types';
import { LAKH, amount, at, bare, cells, dec, gap, near, patient, points, rate, sign, tidy } from './V33.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const FACTORS = [['industrial output', 'inflation'], ['the oil price', 'interest rates'], ['consumer demand', 'the value of the dollar'], ['exports', 'long-term interest rates']] as const;

function build(rng: Rng): DeskSheet | null {
  const [u, v] = rng.pick(FACTORS);
  const dealer = rng.pick(['Trishul Securities', 'Anant Capital', 'Mridang Brokers', 'Sarathi Investments']);
  const f = rng.pick([5, 6, 7]);
  const [p1, p2] = [rng.pick([3, 4, 5, 6]), rng.pick([1, 2, 2.5, 3.5])];
  const [b1, b2] = [rng.pick([0.8, 0.9, 1.1, 1.2, 1.3, 1.5]), rng.pick([0.4, 0.5, 0.6, 0.7, 0.9])];
  const off = rng.pick([-2, -1.5, -1.2, 1, 1.2, 1.5, 1.8]);
  const need = factorReturn(f, [b1, b2], [p1, p2]);
  const offers = tidy(need + off);
  const value = rng.step(20, 100, 10) * LAKH;
  const [x, y] = [tidy(b1 * value), tidy(b2 * value)];
  const rest = tidy(x + y - value);
  const gain = tidy((value * Math.abs(off)) / 100);
  const cost = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6]);
  const paid = tidy(((value + x + y) * cost) / 100);
  const net = Math.abs(gain - paid);
  const pays = gain > paid;
  if (rest <= 0 || !clean(x, y, rest, gain, paid, net) || net < 0.15 * gain) return null;
  const cheap = off > 0;
  const [d1, d2] = [rng.pick([-2, -1, 1, 2]), rng.pick([-1, 1, 1.5])];
  const move = tidy(b1 * d1 + b2 * d2);
  const buy = cheap ? 'Buy' : 'Sell';
  const anti = cheap ? 'sell' : 'buy';
  return {
    prompt: {
      text: `${dealer} believes in arbitrage pricing theory with two factors: ${u} and ${v}. The table shows three widely spread funds and what they are expected to return next year at today’s prices. Funds X and Y are fairly priced. The risk-free rate is ${f}%, for lending and for borrowing.\n\n(a) Find the price of each factor.\n(b) What should Fund Z be expected to return? Is its price too high or too low?\n(c) Set up a trade with ${inr(value)} of Fund Z that needs no own money and carries no factor risk.\n(d) Which gain does it bring in a year, before costs? Show that the gain stays the same if ${u} surprises by ${gap(d1)} and ${v} by ${gap(d2)}.\n(e) Dealing costs ${cost}% of the value of each fund that is bought or sold today. Lending and borrowing cost nothing extra. Should the trade be made? Name one more point to check.`,
      tables: [{ head: ['Fund', 'Expected return', `Sensitivity to ${u}`, `Sensitivity to ${v}`], rows: [['X', rate(f + p1), '1', '0'], ['Y', rate(f + p2), '0', '1'], ['Z', rate(offers), String(b1), String(b2)]] }],
    },
    conventions: ['Funds can be sold short, and the money from a short sale can be used at once.', 'Costs of closing the trade after a year are left out.'],
    checkpoints: [
      amount('x', 'Amount of Fund X in the trade', x, `The copy must have the sensitivity of Z to ${u}.`),
      amount('y', 'Amount of Fund Y in the trade', y, `The copy must have the sensitivity of Z to ${v}.`),
      amount('rest', 'Amount lent or borrowed at the risk-free rate', rest, 'What is bought and what is sold must be equal.', (o) => (o.x ?? 0) + (o.y ?? 0) - value),
      amount('gain', 'Gain in a year before costs', gain, 'Add up the expected results of all four positions.', (o) => Math.abs((value * offers) / 100 - ((o.x ?? 0) * (f + p1) + (o.y ?? 0) * (f + p2) - (o.rest ?? 0) * f) / 100)),
      amount('net', 'Difference between gain and dealing costs', net, 'Costs are due on all three funds, bought or sold.', (o) => Math.abs((o.gain ?? 0) - ((value + (o.x ?? 0) + (o.y ?? 0)) * cost) / 100)),
    ],
    answer: [
      { text: `**(a) Factor prices**\nFund X carries the first factor only: ${rate(f + p1)} − ${f}% = **${rate(p1)}** for ${u}. Fund Y carries the second only: ${rate(f + p2)} − ${f}% = **${rate(p2)}** for ${v}.` },
      { text: `**(b) Fund Z**\nDue: ${f}% + ${b1} × ${rate(p1)} + ${b2} × ${rate(p2)} = **${rate(need)}**. Expected: ${rate(offers)}, which is ${points(off)} ${cheap ? 'more' : 'less'}. The price of Fund Z is **too ${cheap ? 'low' : 'high'}**.` },
      {
        text: `**(c) The trade**\nThe copy of ${inr(value)} of Fund Z holds ${b1} × ${inr(value)} of X, ${b2} × ${inr(value)} of Y and a loan for what is missing. ${buy} Fund Z and ${anti} the copy:`,
        tables: [{
          caption: 'Positions today, and the result expected in a year (₹)',
          head: ['Position', 'Amount', 'Return', 'Result'],
          rows: [
            [`${buy} Fund Z`, inr(value), rate(offers), `${cheap ? '+' : '−'}${inr((value * offers) / 100)}`],
            [`${cheap ? 'Sell' : 'Buy'} Fund X`, `**${inr(x)}**`, rate(f + p1), `${cheap ? '−' : '+'}${inr((x * (f + p1)) / 100)}`],
            [`${cheap ? 'Sell' : 'Buy'} Fund Y`, `**${inr(y)}**`, rate(f + p2), `${cheap ? '−' : '+'}${inr((y * (f + p2)) / 100)}`],
            [`${cheap ? 'Lend' : 'Borrow'} at ${f}%`, `**${inr(rest)}**`, `${f}%`, `${cheap ? '+' : '−'}${inr((rest * f) / 100)}`],
            ['**Gain**', '', '', `**${inr(gain)}**`],
          ],
        }],
      },
      { text: `Own money: ${inr(x)} + ${inr(y)} = ${inr(value)} + ${inr(rest)}, so what is sold${cheap ? '' : ' and borrowed'} pays for what is bought${cheap ? ' and lent' : ''}.` },
      { text: `**(d) Gain and surprises**\nThe gain is **${inr(gain)}**, or ${points(off)} on ${inr(value)}.\nWith the surprises, Fund Z moves by ${b1} × (${sign(d1)}) + ${b2} × (${sign(d2)}) = ${gap(move)}. The copy moves by the same: X by ${gap(d1)} on ${b1} times the sum, Y by ${gap(d2)} on ${b2} times the sum. One side is bought and the other sold, so the two movements cancel out.` },
      {
        text: [
          '**(e) Costs and advice**',
          `Costs: ${cost}% × (${inr(value)} + ${inr(x)} + ${inr(y)}) = ${inr(paid)}.`,
          pays ? `**Make the trade.** After costs, ${inr(net)} is left. It should be done quickly, as others will see the gap too.` : `**Do not make the trade.** The costs are ${inr(net)} higher than the gain. This also explains why such a gap can stay open.`,
          'One more point to check: the gain is sure only if the funds are really widely spread. Own risk that is left over does not cancel out. The sensitivities are estimates as well, and a lender may ask for the funds that were sold short.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Factor prices of ${rate(p1)} and ${rate(p2)}`),
      step(1, `Due return of ${rate(need)} for Fund Z, and a price that is too ${cheap ? 'low' : 'high'}`),
      step(1, `Amounts of ${inr(x)} and ${inr(y)} in the two other funds`),
      step(1, `${cheap ? 'Lending' : 'Borrowing'} ${inr(rest)}, so that no own money is needed`),
      step(1, `Gain of ${inr(gain)} before costs`),
      step(1, 'Surprises move both sides alike and cancel out'),
      step(1, `Costs of ${inr(paid)}, a clear decision, and one more point`),
    ],
    watch: [
      'A factor price is the return of the pure fund **less** the risk-free rate.',
      'Buy what returns more than it should. It is cheap, not dear.',
      'Costs are due on what is sold as well.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const r = cells(s, 1);
  const [b1, b2] = [at(cells(s, 2), 2), at(cells(s, 3), 2)];
  const [f, v, c] = [dec(s, /risk-free rate is (\d+)%/), dec(s, /with ₹ ([\d,]+) of Fund Z/), dec(s, /Dealing costs ([\d.]+)% of/)];
  const [wx, wy] = [b1, b2];
  const copy = wx * at(r, 0) + wy * at(r, 1) + (1 - wx - wy) * f;
  const gain = (Math.abs(at(r, 2) - copy) * v) / 100;
  const cost = (v * (1 + wx + wy) * c) / 100;
  const last = s.answer[s.answer.length - 1]?.text ?? '';
  return last.includes('**Make the trade.**') === gain > cost && (s.answer[1]?.text ?? '').includes('too low') === at(r, 2) > copy && agrees(s, { x: near(wx * v), y: near(wy * v), rest: near((wx + wy - 1) * v), gain: near(gain), net: near(Math.abs(gain - cost)) }) && bare(gain) !== '0';
}

export const tradeUnit = unitsFor('V33')(3, 'A gain without risk, before and after costs', 'Factor prices, the return that is due, a copy of a fund, the gain, surprises, and dealing costs', { build: patient(build, 800), verify });
