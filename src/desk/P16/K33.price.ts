/** K33.d2: a uniform price fixed by a public body, what it leaves to each of three firms, and the plea of the dearest one. */
import { uniformPrice } from '@/engine/strategic/commonFooting';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, at, clean, grab, inr, num, rate as money, rupeeCheck, statement, step, unitsFor } from './K27.kit';

const unitOf = unitsFor('K33');
const GOODS = ['a common medicine', 'a farm fertiliser', 'a school notebook', 'a cooking stove for poor homes', 'a hand pump for villages'] as const;
/** Shares of three firms in the output, and costs of the small and the middle one above the large one, with a whole average. */
const TRADES = ([[1, 5, 2], [1, 6, 3], [1, 5, 4], [2, 5, 3]] as const).flatMap((shares) =>
  Array.from({ length: 19 }, (_, i) => i + 6).flatMap((p) => [3, 4, 5, 6, 7].map((r) => ({ shares, above: [p, r] as const }))),
).filter(({ shares: [a, b, c], above: [p, r] }) => p > r + 2 && (a * p + c * r) % (a + b + c) === 0);

function build(rng: Rng): DeskSheet | null {
  const product = rng.pick(GOODS);
  const [{ shares, above }, scale] = [rng.pick(TRADES), rng.step(5000, 9000, 1000)];
  const units = [shares[0] * scale, shares[1] * scale, shares[2] * scale] as const;
  const base = rng.step(80, 200, 10);
  const cost = [base + above[0], base, base + above[1]] as const;
  // Capital a unit lies around a whole average: what the small and the middle firm have less, the large one has more.
  const [mean, less] = [rng.pick([40, 60, 80]), rng.pick([1, 2, 3])];
  const capital = [units[0] * (mean - less * shares[1]), units[1] * (mean + less * shares[0]), units[2] * mean] as const;
  const pct = rng.pick([10, 15, 20]);
  const u = uniformPrice([0, 1, 2].map((i) => ({ units: units[i]!, cost: cost[i]!, capital: capital[i]! })), pct);
  const all = units[0] + units[1] + units[2];
  if (!clean(u.cost, u.capital, u.price)) return null;
  const profit = [0, 1, 2].map((i) => Math.round(units[i]! * (u.price - cost[i]!) * 100) / 100) as [number, number, number];
  const own = [0, 1, 2].map((i) => Math.round((profit[i]! * 10_000) / capital[i]!) / 100) as [number, number, number];
  // The plea: a price that gives the dearest firm its own cost and return.
  const plea = cost[0] + (capital[0] * pct) / 100 / units[0];
  const burden = Math.round(all * (plea - u.price) * 100) / 100;
  if (!clean(Math.abs(profit[0]), profit[1], profit[2], burden, plea) || Math.abs(profit[0]) < 4000 || own[0] >= pct - 3 || own[1] <= pct + 1 || profit[2] <= 0 || burden < 50_000) return null;
  const loss = profit[0] < 0;
  const share = Math.round((units[0] * 1000) / all) / 10;
  const extra = Math.round((plea - u.price) * 100) / 100;

  return {
    prompt: {
      text: `A state wants to fix one price for ${product}. By law it has the power to do so. Three firms make it, and all of them follow the same uniform cost manual. The price shall cover the average cost of a unit and give ${pct}% on the average capital employed a unit.\n\nFirm P, the smallest, writes to the state: “At this price we cannot live. Fix it so that each firm, and also ours, gets its own cost and ${pct}% on its own capital.” Meanwhile, at a dinner, Firm Q proposes to the other two “to settle the price among ourselves and spare the state the work”.\n\n(a) Work out the uniform price.\n(b) What profit does it leave to each firm, in rupees and in per cent of its capital?\n(c) What price does Firm P ask for, and what would it cost the buyers of all three firms in a year?\n(d) Advise the state on the plea of Firm P. What do you say about the proposal of Firm Q?`,
      tables: [
        {
          head: ['Item', 'Firm P', 'Firm Q', 'Firm R'],
          rows: [['Units a year', ...units.map(num)], ['Cost a unit', ...cost.map((x) => inr(x))], ['Capital employed', ...capital.map((x) => inr(x))]],
        },
      ],
    },
    conventions: ['Average cost and average capital are weighted by the units. All that is made is sold. Per cent to two decimal places.'],
    checkpoints: [
      rupeeCheck('average', 'Average cost of a unit', Math.round(u.cost * 100) / 100, 'Total cost of the three firms ÷ all units.', undefined, 0.01),
      rupeeCheck('price', 'Uniform price', Math.round(u.price * 100) / 100, 'Average cost and the return on the capital behind a unit.', (o) => (o.average ?? 0) + (u.capital * pct) / 100, 0.01),
      rupeeCheck('p', `${loss ? 'Loss' : 'Profit'} of Firm P in a year`, Math.abs(profit[0]), 'Units × the gap between price and its own cost.', (o) => Math.abs((o.price ?? 0) - cost[0]) * units[0]),
      rupeeCheck('q', 'Profit of Firm Q in a year', profit[1], 'Units × the gap between price and its own cost.', (o) => ((o.price ?? 0) - cost[1]) * units[1]),
      rupeeCheck('burden', 'Extra cost for the buyers if Firm P gets its price', burden, 'All units of the three firms × the gap between the two prices.', (o) => (plea - (o.price ?? 0)) * all),
    ],
    answer: [
      {
        text: `**(a) Uniform price**\nAverage cost: (${num(units[0])} × ${cost[0]} + ${num(units[1])} × ${cost[1]} + ${num(units[2])} × ${cost[2]}) ÷ ${num(all)} = ${money(u.cost)}.\nCapital a unit: ${inr(capital[0] + capital[1] + capital[2])} ÷ ${num(all)} = ${money(u.capital)}. Return: ${pct}% = ${money((u.capital * pct) / 100)}.\n**Price: ${money(u.price)}.**`,
      },
      {
        text: '**(b) What is left to each firm**',
        tables: [
          statement('Profit at the uniform price', ['Firm P', 'Firm Q', 'Firm R'], [
            ['Price less cost a unit', ...cost.map((c) => (u.price < c ? `−${money(c - u.price)}` : money(u.price - c)))],
            ['Profit of the year', ...profit.map((x) => (x < 0 ? `−${inr(-x)}` : inr(x)))],
            ['In per cent of its capital', ...own.map((x) => (x < 0 ? `−${-x}%` : `${x}%`))],
          ]),
        ],
      },
      {
        text: `Together they earn ${inr(profit[0] + profit[1] + profit[2])}, which is ${pct}% of all the capital.\n\n**(c) The price that Firm P asks for**\n${inr(cost[0])} + ${pct}% of (${inr(capital[0])} ÷ ${num(units[0])}) = ${money(plea)}. This is ${money(extra)} more for each unit of all three firms: ${num(all)} × ${money(extra)} = ${inr(burden)} a year.`,
      },
      {
        text: [
          '**(d) Advice**',
          '**Do not follow the plea of Firm P. Keep the price at the average.**',
          `- Firm P makes only ${share}% of the units. For its sake, buyers would pay ${inr(burden)} more a year, and most of this would go to Firms Q and R, which do not need it. Firm Q already earns ${own[1]}% on its capital.`,
          '- A price that pays each firm its own cost takes away every reason to lower the cost.',
          loss
            ? `- Still, Firm P would lose ${inr(-profit[0])} a year and might close. If its units are needed, help it for a fixed time and only to get its cost down. This is much cheaper than a higher price for all.`
            : `- Firm P does not make a loss. It earns ${inr(profit[0])}, or ${own[0]}% on its capital in place of ${pct}%. It can live with this for a time, and has a good reason to work on its cost.`,
          `- The common manual makes it easy to see where Firm P is dearer than the other two. The state should ask for this comparison first. If the reason lies in its place, for example high freight, that is another case than poor work.`,
          '- **The proposal of Firm Q must be refused.** Rivals may not agree on a price. Section 3 of the Competition Act, 2002 forbids it (as it stands in December 2026), even if the price were the same as that of the state. Only the public body with the power may fix it.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Average cost of ${money(u.cost)}, weighted by units`),
      step(1, `Uniform price of ${money(u.price)}`),
      step(1, `${loss ? 'Loss' : 'Profit'} of ${inr(Math.abs(profit[0]))} for Firm P, profits of ${inr(profit[1])} and ${inr(profit[2])} for the others`),
      step(0.5, 'The three profits in per cent of the capital of each firm'),
      step(1, `Price of ${money(plea)} asked for, and ${inr(burden)} more for the buyers`),
      step(1, 'Reasoned advice against the plea, with the figures of the firms'),
      step(0.5, loss ? 'Help for a fixed time as the cheaper way' : 'Firm P still earns something and has a reason to improve'),
      step(1, 'An agreement of rivals on prices is forbidden by law'),
    ],
    watch: [
      'Weight cost and capital by units. The plain average gives the small firm too much weight.',
      'The return is worked on capital. Do not add the per cent to the cost.',
      'All buyers would pay the higher price, not only those of Firm P.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const row = (r: number) => [1, 2, 3].map((c) => at(s, 0, r, c)) as [number, number, number];
  const [units, cost, capital] = [row(0), row(1), row(2)];
  const pct = grab(s, /give (\d+)% on the average/) / 100;
  const add = (x: readonly number[]) => x.reduce((a, b) => a + b, 0);
  const all = add(units);
  const spent = add(units.map((x, i) => x * cost[i]!));
  const price = (spent + pct * add(capital)) / all;
  const r2 = (x: number) => Math.round(x * 100) / 100;
  // The profits of all firms are the promised return on all the capital.
  if (Math.abs(all * price - spent - pct * add(capital)) > 1e-3) return false;
  return agrees(s, { average: r2(spent / all), price: r2(price), p: r2(Math.abs(units[0] * (price - cost[0]))), q: r2(units[1] * (price - cost[1])), burden: r2(all * (cost[0] + (pct * capital[0]) / units[0] - price)) });
}
export const priceUnit = unitOf(2, 'One price for three firms', 'A uniform price, the profit it leaves to each firm, the plea of the dearest one, and a proposal that the law forbids', { build, verify });
