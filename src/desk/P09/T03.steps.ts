/** T03.d5: fixed cost that climbs with each machine: break-even outputs that can or cannot be reached, stretches without loss, and the number of machines for a given demand. */
import type { Rng } from '@/generators/rng';
import { pickDearWorks } from '@/generators/T/T03.shared';
import type { DeskSheet } from '../types';
import { count, drawUntil, grab, printedColumn, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, inr, step, unitsFor } from './kit';

const MANY = ['One machine', 'Two machines', 'Three machines'];
const result = (x: number) => (x < 0 ? `Loss of ${inr(-x)}` : inr(x));

function build(rng: Rng): DeskSheet | null {
  const w = pickDearWorks(rng);
  const reach = rng.bool();
  const got = drawUntil(() => {
    const [k, c] = [100 * rng.int(4, 12), 10 * rng.int(5, 14)];
    const at = (lo: number, hi: number) => 10 * Math.round((k * rng.int(lo, hi)) / 1000);
    const even = [reach ? at(60, 88) : at(106, 125), at(140, 185), at(225, 285)] as [number, number, number];
    const [x1, x2, x3] = even;
    const pays = 2 * k + x3 - x2;
    const demand = 2 * k + 10 * rng.int(4, k / 10);
    // Each further machine is worth having at some output, and the demand lies clear of the point where the third one pays.
    if (x2 - x1 < 0.15 * k || x2 - x1 > 0.9 * k || x3 - x2 > 0.85 * k || Math.abs(demand - pays) < 0.06 * k || demand === 3 * k) return null;
    return { k, c, even, pays, demand };
  });
  if (!got) return null;
  const { k, c, even, pays, demand } = got;
  const [x1, x2, x3] = even;
  const variable = 10 * rng.int(4, 15);
  const fixed = even.map((x) => x * c);
  const sold = [k, 2 * k, demand];
  const profit = sold.map((u, i) => u * c - (fixed[i] as number));
  const best = demand > pays ? 2 : 1;
  const top = profit[best] as number;
  const least = Math.min(...fixed.slice(1).map((f, i) => f - (fixed[i] as number)));
  if (least <= 0) return null;
  const stretch = [...(reach ? [`from ${count(x1)} to ${count(k)} units with one machine`] : []), `from ${count(x2)} to ${count(2 * k)} units with two`, `from ${count(x3)} to ${count(3 * k)} units with three`];
  return {
    prompt: {
      text: `${w.firm} makes ${w.goods}. A machine can make ${count(k)} units a month, and the firm can run one, two or three machines. A unit sells for ${inr(variable + c)}, and its variable cost is ${inr(variable)}. The table gives the fixed cost of a month.\n\n(a) Find the break-even output for each number of machines, and say whether it can be reached.\n(b) At which outputs, up to ${count(3 * k)} units, does the firm make no loss?\n(c) The firm can sell ${count(demand)} units a month. With how many machines does it earn most, and how much?\n(d) Above which sales in a month do three machines earn more than two fully used ones?`,
      tables: [{ head: ['Machines', 'Largest output (units)', 'Fixed cost of a month'], rows: MANY.map((_, i) => [String(i + 1), count((i + 1) * k), inr(fixed[i] as number)]) }],
    },
    conventions: ['The firm runs no more machines than the output needs.', 'Nothing is made for stock. Orders may be turned away without harm to later sales.'],
    checkpoints: [
      unitCheck('one', 'Fixed cost of one machine ÷ contribution', x1, 'Contribution of a unit = price less variable cost.'),
      unitCheck('two', 'Break-even output with two machines', x2, 'Take the fixed cost of two machines together, not only that of the second.'),
      unitCheck('three', 'Break-even output with three machines', x3, 'Take the fixed cost of all three machines.'),
      rupeeCheck('profit', 'Largest profit of a month at the given demand', top, 'Compare one, two and three machines. What can each number of machines sell?', (o) => ((sold[best] as number) - ((best === 2 ? o.three : o.two) ?? 0)) * c),
      unitCheck('pays', 'Sales above which three machines earn more than two', pays, 'The third machine has to earn its extra fixed cost with the units beyond the second.', (o) => 2 * k + (o.three ?? 0) - (o.two ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Break-even outputs**\nContribution of a unit: ${inr(variable + c)} − ${inr(variable)} = ${inr(c)}.`,
        tables: [
          {
            caption: 'Fixed cost ÷ contribution, and the range of each number of machines',
            head: ['Machines', 'Fixed cost ÷ contribution', 'Range', 'Can it be reached?'],
            rows: even.map((x, i) => [String(i + 1), `${inr(fixed[i] as number)} ÷ ${inr(c)} = **${count(x)} units**`, `${count(i * k + 1)} to ${count((i + 1) * k)}`, x <= (i + 1) * k ? 'Yes' : `No, one machine stops at ${count(k)}`]),
          },
        ],
      },
      { text: `**(b) Outputs without a loss**\nThe firm makes no loss ${stretch.slice(0, -1).join(', ')}, and ${stretch.at(-1)}. Just above ${reach ? `${count(k)} and ${count(2 * k)}` : count(2 * k)} units, the next machine brings its full fixed cost at once, and the firm falls back into a loss.` },
      {
        text: `**(c) Demand of ${count(demand)} units**`,
        tables: [
          {
            caption: 'Profit of a month for each number of machines',
            head: ['Machines', 'Units sold', 'Contribution', 'Fixed cost', 'Profit'],
            rows: sold.map((u, i) => [String(i + 1), count(u), inr(u * c), inr(fixed[i] as number), i === best ? `**${inr(profit[i] as number)}**` : result(profit[i] as number)]),
          },
        ],
      },
      { text: best === 2 ? `The firm earns most with **three machines: ${inr(top)} a month**. All ${count(demand)} units are sold.` : `The firm earns most with **two machines: ${inr(top)} a month**. It turns ${count(demand - 2 * k)} units away, as they would bring less than the third machine costs.` },
      { text: `**(d) When the third machine pays**\nExtra fixed cost: ${inr(fixed[2] as number)} − ${inr(fixed[1] as number)} = ${inr((fixed[2] as number) - (fixed[1] as number))}. It takes ${inr((fixed[2] as number) - (fixed[1] as number))} ÷ ${inr(c)} = ${count(x3 - x2)} units beyond the ${count(2 * k)} of two machines: **${count(pays)} units**. The break-even output of ${count(x3)} is not enough for this question, as two machines earn a profit already.` },
    ],
    guide: [
      step(1, `Contribution of ${inr(c)} a unit, and ${count(x1)} units for one machine, compared with its largest output`),
      step(1, `Break-even outputs of ${count(x2)} and ${count(x3)} units, both within their ranges`),
      step(1, 'All stretches without a loss, with both ends'),
      step(1, 'Profit of one and of two machines, each fully used'),
      step(1, 'Profit or loss of three machines at the given demand'),
      step(1, `Choice of ${best === 2 ? 'three' : 'two'} machines, with ${inr(top)}`),
      step(1, `The third machine pays above ${count(pays)} units`),
    ],
    watch: [
      'A break-even output counts only if that number of machines can make it.',
      'Above break-even is not the same as best. Compare with what fewer machines would earn.',
      'Two machines can never sell more than they make, whatever the demand.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [most, fixed] = [printedColumn(s, 1), printedColumn(s, 2)];
  const c = grab(s, /sells for ₹ ([\d,]+),/) - grab(s, /variable cost is ₹ ([\d,]+)\./);
  const demand = grab(s, /can sell ([\d,]+) units/);
  const profit = (u: number, i: number) => Math.min(u, most[i] as number) * c - (fixed[i] as number);
  // Counted up in steps of ten units, without the formula.
  const first = (ok: (u: number) => boolean) => { let u = 0; while (!ok(u)) u += 10; return u; };
  const even = (i: number) => first((u) => u * c >= (fixed[i] as number));
  const two = profit(most[1] as number, 1);
  return most.length === 3 && agrees(s, { one: even(0), two: even(1), three: even(2), profit: Math.max(...[0, 1, 2].map((i) => profit(demand, i))), pays: first((u) => u * c - (fixed[2] as number) >= two) });
}

export const stepsUnit = unitsFor('T03')(5, 'One, two or three machines?', 'Break-even outputs with steps in fixed cost, the outputs without a loss, and the best number of machines for a demand', { build, verify });
