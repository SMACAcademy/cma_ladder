/** V18.d2: a trading rule put to the test: gains before and after costs, the cost at which nothing is left, holding as the yardstick, and what the test leaves open. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, at, cellNumber, dec, grab, near, patient, sum } from './V17.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { seller: 'A website', rule: 'Buy when the 10-day average crosses above the 30-day average, and sell when it falls below', firm: 'Vasundhara Seeds Ltd', flaw: 'It says that the pair of 10 and 30 days was the best of 300 pairs tried on these same prices.', kind: 'The pair was picked as the best of 300 on the same prices. Some pairs win by chance. The rule must be tried on other years and other shares.' },
  { seller: 'A newsletter', rule: 'Buy when the strength index falls below 30, and sell when it rises above 70', firm: 'Meenakshi Silks Ltd', flaw: 'It shows this share, “one of our best examples”, and does not name the others.', kind: 'The share was chosen because the rule did well on it. All shares on which the rule was tried have to be shown.' },
  { seller: 'A training firm', rule: 'Buy when the price breaks above its highest close of 20 days, and sell when it breaks below its lowest close of 10 days', firm: 'Arunima Lamps Ltd', flaw: 'For each purchase, it took the lowest price of that day.', kind: 'Whether a day brings a break is known only at its close. Nobody could have bought at the lowest price of that day, so the real gains are smaller.' },
  { seller: 'A broker', rule: 'Buy when the price closes above its 50-day average, and sell when it closes below', firm: 'Nilgiri Coffee Ltd', flaw: 'It tested the rule only on companies that are still listed today, and shows this one.', kind: 'Companies that failed are missing from the test. The rule would have bought some of them, with heavy losses.' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const lot = rng.pick([100, 200, 500]);
  const start = rng.step(150, 500, 10);
  const trips: [number, number][] = [];
  let p = start;
  for (let i = 0; i < 5; i++) {
    const sell = p + rng.step(-20, 40, 5);
    trips.push([p, sell]);
    p = sell + rng.step(-15, 20, 5);
  }
  const end = p;
  const charge = rng.pick([0.5, 0.6, 0.8, 1]);
  const turnover = lot * sum(trips.map(([b, s]) => b + s));
  const gross = lot * sum(trips.map(([b, s]) => s - b));
  const costs = near((turnover * charge) / 100);
  const net = gross - costs;
  const holdCosts = near((lot * (start + end) * charge) / 100);
  const hold = lot * (end - start) - holdCosts;
  if (trips.some(([b, s]) => b === s) || trips.filter(([b, s]) => s < b).length < 1 || gross < 20 * lot || Math.abs(net) < 3 * lot || hold < 3 * lot || Math.abs(hold - net) < 4 * lot || start < 120) return null;
  const better = net > hold;
  const wins = trips.filter(([b, s]) => s > b).length;
  const edge = (gross / turnover) * 100;
  return {
    prompt: {
      text: `${c.seller} offers a trading rule for sale: “${c.rule}.” As proof it shows all trades of two years in ${c.firm}, with ${lot} shares each time. “${wins} of 5 trades won, and the gain came to ${inr(gross)}!” ${c.flaw}\n\nA purchase or a sale costs ${charge}% of its value in charges and price gaps. Whoever held the shares from the first purchase could sell them at ${inr(end)} at the end of the two years.\n\n(a) Check the gain that is claimed, and find the result after costs.\n(b) At which cost in per cent of value would nothing be left of the gain?\n(c) Compare the rule with holding the shares, with the same rate of cost.\n(d) What else is wrong with this proof? Give two further points that a fair test would need.\n(e) Give a balanced view on the offer.`,
      tables: [{ head: ['Trade', 'Bought at (₹)', 'Sold at (₹)'], rows: trips.map(([b, s], i) => [String(i + 1), num(b), num(s)]) }],
    },
    conventions: ['Ignore interest, dividends and tax.', 'Take total costs to the nearest rupee.'],
    checkpoints: [
      amount('gross', 'Gain of the rule before costs', gross, 'Add the five gains and losses for one share, then multiply by the number of shares.'),
      amount('costs', 'Costs of all ten deals', costs, 'Take the percentage on all prices paid and received.', undefined, 0.002),
      amount('net', 'Result of the rule after costs, without its sign', Math.abs(net), 'Take the costs off the gain.', (o) => Math.abs((o.gross ?? 0) - (o.costs ?? 0)), 0.002),
      amount('hold', 'Gain from holding the shares, after costs', hold, 'One purchase at the start and one sale at the end.', undefined, 0.002),
      amount('gap', 'Gap between the rule and holding', Math.abs(hold - net), 'Mind the sign of the result of the rule.', (o) => Math.abs((o.hold ?? 0) - Math.sign(net) * (o.net ?? 0)), 0.002),
    ],
    answer: [
      {
        text: '**(a) Gain before and after costs**',
        tables: [{
          head: ['Trade', 'Gain or loss for one share (₹)', `For ${lot} shares (₹)`],
          rows: [
            ...trips.map(([b, s], i) => [String(i + 1), s < b ? `(${num(b - s)})` : num(s - b), s < b ? `(${num(lot * (b - s))})` : num(lot * (s - b))]),
            ['**Gain before costs**', `**${num(gross / lot)}**`, `**${num(gross)}**`],
            [`Less: ${charge}% of ${num(turnover)}`, '', `(${num(costs)})`],
            [`**${net > 0 ? 'Gain' : 'Loss'} after costs**`, '', `**${net > 0 ? num(net) : `(${num(-net)})`}**`],
          ],
        }],
      },
      { text: `The claim of ${inr(gross)} is added up correctly, but it leaves out the costs of ten deals. After costs, ${net > 0 ? `${inr(net)} is left, or ${dec((net / gross) * 100, 0)}% of it` : `there is a loss of ${inr(-net)}`}.` },
      { text: `**(b) Cost at which nothing is left**\n${inr(gross)} ÷ ${inr(turnover)} = ${dec(edge, 2)}% of the value of each deal. ${edge > charge ? `The rule has a cushion of ${dec(edge - charge, 2)} points.` : 'The real cost is higher than that.'}` },
      { text: `**(c) Holding**\n${lot} × (${num(end)} − ${num(start)}) = ${inr(lot * (end - start))}, less costs of ${charge}% of ${inr(lot * (start + end))} = ${inr(holdCosts)}: **${inr(hold)}**.\n${better ? `The rule did better by **${inr(net - hold)}**. It was also out of the market at times, and so carried less risk.` : `Holding did better by **${inr(hold - net)}**, with two deals in place of ten. In fairness, the rule was out of the market at times, and so carried less risk.`}` },
      { text: `**(d) Further faults**\n- ${c.kind}\n- **Five trades in one share** are far too few. One lucky trade decides the result.\n- The rule must be fixed first and then tried on prices that played no part in choosing it.\n- Winning often is not the same as gaining: a single large loss can outweigh many small gains.` },
      {
        text: [
          '**(e) Balanced view**',
          better
            ? 'On these prices, the rule beat holding even after costs. This is worth a real test, but it is no proof. The way in which the example was found makes a lucky result likely.'
            : `The seller’s own figures speak against the rule: ${net > 0 ? 'after costs it brought less than simply holding the shares' : 'after costs it lost money, while holding brought a gain'}.`,
          'Many studies report gains for simple rules. In large, liquid markets, little or nothing is left of them in strict tests, after costs. That does not rule out that some rule works somewhere. But whoever sells it has to show it, with all shares, all costs and fresh prices. And one may ask why a rule that truly wins is for sale.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Gain of ${inr(gross)} confirmed, trade by trade`),
      step(1, `Costs of ${inr(costs)} and a ${net > 0 ? 'gain' : 'loss'} of ${inr(Math.abs(net))} after them`),
      step(1, `Cost of ${dec(edge, 2)}% at which nothing is left`),
      step(1, `Holding: ${inr(hold)} after costs, and the gap of ${inr(Math.abs(hold - net))}`),
      step(1, 'The fault in the way the proof was made'),
      step(1, 'Two further needs of a fair test, such as more trades and fresh prices'),
      step(1, `Balanced view: the rule ${better ? 'did better here, which is no proof' : 'did worse than holding here'}, and evidence in general is weak`),
    ],
    watch: [
      'Costs are paid on the whole value of each deal, and not on the gain.',
      'Holding also costs one purchase and one sale.',
      'Do not write that charts never work. Say what this proof shows and what it does not.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const [b, x] = [rows.map((r) => cellNumber(r[1])), rows.map((r) => cellNumber(r[2]))];
  const lot = grab(s, /with (\d+) shares each/);
  const k = grab(s, /sale costs ([\d.]+)% of/) / 100;
  const end = grab(s, /sell them at ₹ ([\d,]+) at the end/);
  const gross = lot * x.reduce((t, v, i) => t + v - at(b, i), 0);
  const costs = near(lot * k * (sum(b) + sum(x)));
  const hold = lot * (end - at(b, 0)) - near(lot * k * (end + at(b, 0)));
  const net = gross - costs;
  return grab(s, /came to ₹ ([\d,]+)/) === gross && (s.answer[5]?.text ?? '').includes('beat holding even') === net > hold
    && agrees(s, { gross, costs, net: Math.abs(net), hold, gap: Math.abs(hold - net) });
}

export const ruleUnit = unitsFor('V18')(2, 'A trading rule for sale', 'Gain before and after costs, the cost that eats the gain, holding as a yardstick, faults of the proof, and a balanced view', { build: patient(build, 1000), verify });
