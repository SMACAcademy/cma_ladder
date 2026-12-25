/** R02.d3: two contracts on one index: fair levels with a dividend yield, which one is out of line after costs, the trade and its gain, and what stays uncertain. */
import type { Rng } from '@/generators/rng';
import { eText, eTo, f4, level, monthsOf, pickIndex } from '@/generators/R/R02.shared';
import { table } from '@/content/rich';
import type { DeskSheet } from '../types';
import { amount, at, dec, near, patient, plainCheck, tidy } from './V32.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const FUNDS = ['Kaustubh Investments', 'Dhruva Capital', 'Triveni Capital', 'Vajra Capital', 'Mandakini Securities'] as const;
/** Rate and dividend yield, both a year. */
const CONTANGO: [number, number][] = [[6, 2], [7, 1], [7, 3], [8, 2], [9, 3], [8, 4], [9, 5]];
const BACKWARD: [number, number][] = [[4, 6], [4, 8], [5, 7], [3, 7], [5, 9]];

function build(rng: Rng): DeskSheet | null {
  const [house, index] = [rng.pick(FUNDS), pickIndex(rng)];
  const spot = rng.step(12_000, 30_000, 500);
  const [r, y] = rng.pick(rng.bool() ? CONTANGO : BACKWARD);
  const [m1, m2] = rng.pick([[2, 4], [2, 6], [3, 6], [1, 3], [1, 4]] as const);
  const xs = [m1, m2].map((m) => tidy(((r - y) * m) / 1200)) as [number, number];
  if (!xs.every((x) => Number.isInteger(tidy(x * 1000)))) return null;
  const fair = xs.map((x) => near(spot * eTo(x))) as [number, number];
  const band = rng.step(40, 120, 10);
  const off = rng.int(0, 1);
  const up = rng.bool();
  const wide = band + rng.int(6, 40) * 5;
  const inside = (rng.bool() ? 1 : -1) * rng.int(1, Math.floor((band * 0.7) / 5)) * 5;
  const quotes = fair.map((f, i) => (i === off ? f + (up ? wide : -wide) : f + inside)) as [number, number];
  const [point, lots] = [rng.pick([25, 50, 75]), rng.pick([10, 20, 30, 40])];
  const [gapA, gapB] = [Math.abs(quotes[0] - fair[0]), Math.abs(quotes[1] - fair[1])];
  const net = (wide - band) * point * lots;
  const m = off === 0 ? m1 : m2;
  const contango = r > y;
  const sound = quotes.every((q) => q > spot === contango && Math.abs(q - spot) > 10);
  if (!sound) return null;
  const both = [m1, m2];
  const word = ['nearer', 'farther'][off] as string;
  return {
    prompt: {
      text: `The ${index} index stands at ${level(spot)}. Two futures contracts on it are traded, and one lot stands for ₹ ${point} for each point of the index. The riskless rate is ${r}% a year. The shares of the index bring a dividend yield of ${y}% a year. ${house} can trade all shares of the index in their right weights. Buying or selling them, together with the futures, costs ${band} points of the index per unit, valued on the day of expiry.\n\n(a) Find the fair level of both contracts. Is the market in contango or in backwardation, and why? (3 marks)\n(b) Which contract gives an arbitrage after costs? Describe the trade. (2 marks)\n(c) What does the trade bring with ${lots} lots? (1 mark)\n(d) Name a point that is still uncertain, and say whether you recommend the trade. (1 mark)`,
      tables: [table(['Contract', 'Time to expiry', 'Futures price'], both.map((k, i) => [i === 0 ? 'Nearer' : 'Farther', monthsOf(k), level(quotes[i] as number)]))],
    },
    conventions: [
      `Rate and yield are continuous. Months count as twelfths of a year. ${eText(...xs)}`,
      'Futures price = index × e^((rate − yield) × time). Round index levels to whole points. Leave out margins and tax.',
    ],
    checkpoints: [
      plainCheck('near', 'Fair level of the nearer contract', fair[0], 'Rate less yield, times the part of the year.'),
      plainCheck('far', 'Fair level of the farther contract', fair[1], 'The same net rate for a longer time.'),
      plainCheck('gap', 'Gap of the contract that is out of line', wide, 'Price less fair level. Compare it with the costs.', (o) => Math.abs(quotes[off] as number - ((off === 0 ? o.near : o.far) ?? 0))),
      amount('net', 'Gain of the trade after costs', net, 'Gap less costs, times points and lots.', (o) => ((o.gap ?? 0) - band) * point * lots),
    ],
    answer: [
      {
        text: '**(a) Fair levels**',
        tables: [{ head: ['Contract', 'Working', 'Fair level', 'Price', 'Gap'], rows: both.map((k, i) => [i === 0 ? 'Nearer' : 'Farther', `${level(spot)} × ${f4(eTo(xs[i] as number))}`, `**${level(fair[i] as number)}**`, level(quotes[i] as number), `${(quotes[i] as number) > (fair[i] as number) ? '+' : '−'}${num(Math.abs((quotes[i] as number) - (fair[i] as number)))}`]) }],
      },
      { text: contango
        ? `Both contracts stand above the index: **contango**. Interest of ${r}% costs more than the dividends of ${y}% bring, so holding the shares has a net cost.`
        : `Both contracts stand below the index: **backwardation**. The dividends of ${y}% bring more than the interest of ${r}% costs, so holding the shares has a net income. It is no sign that traders expect a fall.` },
      { text: `**(b) The trade**\nThe gap of the ${off === 0 ? 'farther' : 'nearer'} contract, ${num(off === 0 ? gapB : gapA)} points, lies within the costs of ${band} points. Nobody can use it.\nThe **${word} contract** is ${wide} points too ${up ? 'dear' : 'cheap'}. ${up ? `Borrow at ${r}%, **buy the shares of the index and sell the futures**. At expiry sell the shares and repay the loan.` : `**Sell the shares of the index short, lend the money at ${r}% and buy the futures**. At expiry buy the shares back and return them. The dividends go to their lender.`}` },
      { text: `**(c) Gain**\n(${wide} − ${band}) × ₹ ${point} × ${lots} lots = **${inr(net)}**, on the day of expiry.` },
      { text: `**(d) What is uncertain**\nThe dividend yield is an estimate. If the companies pay ${up ? 'less' : 'more'} within ${monthsOf(m)}, the gain shrinks. Prices may also move while all the shares are being traded. **Recommendation: make the trade**, if all orders can be placed at once and cash is ready for the daily settlement. The direction of the index does not matter.` },
    ],
    guide: [
      step(1, `Fair level of the nearer contract: ${level(fair[0])}`),
      step(1, `Fair level of the farther contract: ${level(fair[1])}`),
      step(1, `${contango ? 'Contango, as interest is higher than the yield' : 'Backwardation, as the yield is higher than interest'}`),
      step(1, `Only the ${word} contract is out of line by more than the costs`),
      step(1, up ? 'Trade: loan, purchase of the shares, sale of the futures' : 'Trade: short sale of the shares, money lent, purchase of the futures'),
      step(1, `Gain after costs: ${inr(net)}`),
      step(1, 'An uncertain point named, such as the dividends, and a clear recommendation'),
    ],
    watch: [
      'Take the yield off the rate before you multiply by the time.',
      'A gap within the costs is no arbitrage.',
      'Above the index does not mean too dear. Compare with the fair level.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const names: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  const [spot, r, y, cost, point, lots] = [/index stands at ([\d,]+)\./, /riskless rate is (\d+)%/, /yield of (\d+)%/, /costs (\d+) points/, /stands for ₹ (\d+) for/, /with (\d+) lots/].map((re) => dec(s, re)) as [number, number, number, number, number, number];
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((x) => ({ t: (names[(x[1] as string).split(' ')[0] as string] ?? NaN) / 12, price: Number((x[2] as string).replace(/,/g, '')) }));
  const fair = rows.map(({ t }) => near(spot * near(Math.exp(((r - y) / 100) * t) * 10_000) / 10_000));
  const gaps = rows.map((x, i) => x.price - at(fair, i));
  const k = gaps.findIndex((g) => Math.abs(g) > cost);
  const gap = Math.abs(at(gaps, k));
  const words = s.answer.map((p) => p.text).join('\n');
  return gaps.filter((g) => Math.abs(g) > cost).length === 1 && words.includes(at(gaps, k) > 0 ? 'and sell the futures**' : 'and buy the futures**') && words.includes(k === 0 ? 'The **nearer contract**' : 'The **farther contract**') && words.includes(r > y ? '**contango**' : '**backwardation**')
    && agrees(s, { near: at(fair, 0), far: at(fair, 1), gap, net: tidy((gap - cost) * point * lots) });
}

export const indexUnit = unitsFor('R02')(3, 'Two contracts on one index', 'Fair levels with a dividend yield, contango or backwardation, the one contract that is out of line after costs, and the trade', { build: patient(build, 4000), verify });
