/** K03.d2: the chain of a trade from field to user. Profit and return of each stage, two plans to take over a neighbour's stage, and money for one of them. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, patient } from './K16.kit';
import { agrees, at, clean, grab, inr, num, pickFirm, step, unitsFor } from './K27.kit';

const TRADES = [
  { goods: 'bottles of groundnut oil', one: 'bottle', many: 'bottles', stages: ['Farmers', 'Oil mill', 'Bottler', 'Shops'], stuff: 'oil', plant: 'an oil mill', work: 'pressing' },
  { goods: 'packets of turmeric powder', one: 'packet', many: 'packets', stages: ['Farmers', 'Spice mill', 'Packer', 'Shops'], stuff: 'powder', plant: 'a spice mill', work: 'grinding' },
  { goods: 'cotton shirts', one: 'shirt', many: 'shirts', stages: ['Spinners', 'Weaving mill', 'Shirt maker', 'Shops'], stuff: 'cloth', plant: 'a weaving mill', work: 'weaving' },
  { goods: 'wooden toys', one: 'toy', many: 'toys', stages: ['Tree growers', 'Sawmill', 'Toy maker', 'Shops'], stuff: 'wood', plant: 'a sawmill', work: 'sawing' },
] as const;

/** Rupees and paise. */
const dec2 = (x: number) => (Math.floor(x * 100 + 1e-6) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 });

function build(rng: Rng): DeskSheet | null {
  const t = rng.pick(TRADES);
  const own = [rng.step(20, 60, 2), rng.step(10, 40, 2), rng.step(20, 60, 2), rng.step(14, 40, 2)];
  const profit = [rng.int(3, 9), rng.int(6, 16), rng.int(8, 18), rng.int(12, 30)];
  const turn = [rng.pick([8, 10]), rng.pick([10, 12, 15, 20]), rng.pick([16, 20, 25]), rng.pick([24, 25, 30, 40])];
  const capital = profit.map((p, i) => (p * 100) / turn[i]!);
  let price = 0;
  const rows = own.map((o, i) => {
    const buys = price;
    price = buys + o + profit[i]!;
    return { buys, sells: price };
  });
  const units = rng.step(2_00_000, 6_00_000, 50_000);
  const want = 10;
  // Plan A: shops of its own for a part of the output.
  const part = rng.pick([20, 25, 30]);
  const own1 = (units * part) / 100;
  const dearA = rng.int(2, 10);
  const lost = rng.step(5000, 40_000, 5000);
  const contribution = profit[2]! + rng.int(4, 12);
  const kA = own1 * capital[3]!;
  const gainA = own1 * (profit[3]! - dearA) - lost * contribution - (kA * want) / 100;
  // Plan B: a mill of its own for the whole need.
  const dearB = rng.int(1, 6);
  const kB = units * capital[1]!;
  const gainB = units * (profit[1]! - dearB) - (kB * want) / 100;
  if (capital.some((c) => !Number.isInteger(c)) || !clean(kA, kB, gainA, gainB) || !Number.isInteger(gainA) || !Number.isInteger(gainB)) return null;
  if (gainA < 1_00_000 || gainB < 1_00_000 || Math.abs(gainA - gainB) < 1_50_000 || turn[3]! - turn[1]! < 5 || turn[3]! <= turn[2]!) return null;
  const mill = gainB > gainA;
  const enough = Math.max(gainA, gainB);
  // How much could the better plan lose before both are equal?
  const room = mill ? (gainB - gainA) / units : (gainA - gainB) / contribution;
  const roomText = mill ? `₹ ${dec2(room)}` : num(Math.floor(room));
  const [first, before, firm] = t.stages;

  return {
    prompt: {
      text: `${pickFirm(rng)} is a ${firm.toLowerCase()} and sells ${num(units)} ${t.goods} a year. The table shows the chain from ${first.toLowerCase()} to shops, for one ${t.one}. Each stage buys from the one before it.\n\nThe firm can raise the money for **one** of two plans:\n- **Plan A: shops of its own.** They would sell ${part}% of the ${t.many}, at the price of the other shops, which would sell as many less. The capital for each ${t.one} would be the same as in other shops. But the firm is new to this trade. Its costs of selling would be ${inr(dearA)} a ${t.one} higher than theirs. And some of the other shops would not like the new rival. They would buy a further ${num(lost)} ${t.many} less. On each of these, the firm loses a contribution of ${inr(contribution)}.\n- **Plan B: ${t.plant} of its own.** It would supply all the ${t.stuff} that the firm needs. The capital for each ${t.one} would be the same as in the mill of today. The firm has never run such a mill. It would work for one buyer only, so ${t.work} would cost ${inr(dearB)} a ${t.one} more.\n\nThe firm wants a return of ${want}% a year on new capital. The head says: “Capital earns the most in the shops. So plan A is the right one.”\n\n(a) What does each stage earn on a ${t.one}, and what is its return on capital?\n(b) What does each plan add to the yearly profit of the firm, after the return that it wants on the new capital?\n(c) Which plan do you recommend? Answer the head.\n(d) By how much could one estimate of the better plan be wrong before the other plan is as good? Name two things that the figures do not show.`,
      tables: [{
        caption: `The chain for one ${t.one} (₹)`,
        head: ['Stage', 'Buys at', 'Own costs', 'Sells at', 'Capital tied up'],
        rows: t.stages.map((n, i) => [n, rows[i]!.buys === 0 ? 'Nil' : num(rows[i]!.buys), num(own[i]!), num(rows[i]!.sells), num(capital[i]!)]),
      }],
    },
    conventions: ['All figures are for a year. The own costs leave out any return on capital.'],
    checkpoints: [
      amount('mill', `Profit of the ${before.toLowerCase()} on a ${t.one}`, profit[1]!, 'Selling price, less what it pays to the stage before, less its own costs.'),
      amount('shop', `Profit of the shops on a ${t.one}`, profit[3]!, 'Selling price, less what they pay to the firm, less their own costs.'),
      amount('gainA', 'Plan A: yearly gain after the return', gainA, 'Profit of the shops, less the higher costs, the lost orders and the return on the capital.', (o) => own1 * ((o.shop ?? 0) - dearA) - lost * contribution - (kA * want) / 100),
      amount('gainB', 'Plan B: yearly gain after the return', gainB, 'Profit of the mill, less the higher costs and the return on the capital.', (o) => units * ((o.mill ?? 0) - dearB) - (kB * want) / 100),
    ],
    answer: [
      {
        text: '**(a) The four stages**',
        tables: [{
          caption: `Profit and return for one ${t.one}`,
          head: ['Stage', 'Profit (₹)', 'Return on capital'],
          rows: t.stages.map((n, i) => [n, `${num(rows[i]!.sells)} − ${num(rows[i]!.buys)} − ${num(own[i]!)} = ${num(profit[i]!)}`, `${num(profit[i]!)} ÷ ${num(capital[i]!)} = ${turn[i]}%`]),
        }],
      },
      {
        text: [
          '**(b) The two plans**',
          `**Plan A.** ${part}% of ${num(units)} = ${num(own1)} ${t.many}. Profit: ${num(own1)} × (${inr(profit[3]!)} − ${inr(dearA)}) = ${inr(own1 * (profit[3]! - dearA))}. Lost orders: ${num(lost)} × ${inr(contribution)} = ${inr(lost * contribution)}. Return on ${num(own1)} × ${inr(capital[3]!)} = ${inr(kA)}: ${inr((kA * want) / 100)}.`,
          `${inr(own1 * (profit[3]! - dearA))} − ${inr(lost * contribution)} − ${inr((kA * want) / 100)} = **${inr(gainA)}**.`,
          `**Plan B.** Profit: ${num(units)} × (${inr(profit[1]!)} − ${inr(dearB)}) = ${inr(units * (profit[1]! - dearB))}. Return on ${num(units)} × ${inr(capital[1]!)} = ${inr(kB)}: ${inr((kB * want) / 100)}.`,
          `${inr(units * (profit[1]! - dearB))} − ${inr((kB * want) / 100)} = **${inr(gainB)}**.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) Recommendation**',
          `**Plan ${mill ? 'B' : 'A'}**, as it adds ${inr(enough)} a year, and the other plan ${inr(Math.min(gainA, gainB))}.`,
          mill
            ? `The head is right that the shops earn the most: ${turn[3]}% against ${turn[1]}% in the ${before.toLowerCase()}. But this is what **others** earn there. Selling would cost the firm ${inr(dearA)} a ${t.one} more. It would lose orders of other shops, and could use the stage for ${part}% of its output only. The mill serves all ${num(units)} ${t.many}.`
            : `The head has the right plan, but not the right reason. The ${turn[3]}% are what **others** earn in the shops. After its higher costs, the lost orders and the return on capital, the firm keeps much less. The plan is still the better one, although it touches ${part}% of the output only.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) How safe is this?**',
          mill
            ? `The lead of plan B is ${inr(gainB - gainA)}. ÷ ${num(units)} ${t.many} = about ${roomText} a ${t.one}. If ${t.work} cost this much more again, plan A would be as good.`
            : `The lead of plan A is ${inr(gainA - gainB)}. ÷ ${inr(contribution)} = about ${roomText} ${t.many}. If the other shops bought this many fewer again, plan B would be as good.`,
          'What the figures do not show:',
          mill
            ? `- With its own mill the firm is tied to it. If the market price of ${t.stuff} falls, others can buy cheaper.\n- The firm must learn a new trade. It buys its ${t.stuff} today and has never run ${t.plant}.`
            : '- The other shops still sell most of the output. If they turn to another supplier, the loss grows beyond the estimate.\n- The firm must learn a new trade, as it has never sold to the user itself.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Profit of each stage, with the purchase from the stage before taken off'),
      step(0.5, 'Return on capital of each stage'),
      step(1, `Plan A: profit of ${inr(own1 * (profit[3]! - dearA))} less lost orders`),
      step(0.5, `Plan A after the return: ${inr(gainA)}`),
      step(1, `Plan B after the return: ${inr(gainB)}`),
      step(1, `Plan ${mill ? 'B' : 'A'} recommended, with both gains side by side`),
      step(1, 'The head answered: the return of others is not the return of the firm'),
      step(1, 'The room for error, and two things beyond the figures'),
    ],
    watch: [
      'The profit of a stage is not its selling price less its own costs. It also pays the stage before.',
      'Take the shares of the output from the text: one plan touches a part of it, the other all of it.',
      'Do not choose by the return of the stage alone. Ask what the firm itself would earn there.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const f = (r: number, c: number) => (s.prompt.tables![0]!.rows[r]![c] === 'Nil' ? 0 : at(s, 0, r, c));
  const p = [0, 1, 2, 3].map((r) => f(r, 3) - f(r, 1) - f(r, 2));
  if ([1, 2, 3].some((r) => f(r, 1) !== f(r - 1, 3))) return false;
  const units = g(/and sells ([\d,]+) /);
  const want = g(/return of (\d+)% a year/) / 100;
  const n = (units * g(/would sell (\d+)% of/)) / 100;
  const gainA = n * (p[3]! - g(/selling would be ₹ ([\d,]+) a/) - want * f(3, 4)) - g(/buy a further ([\d,]+) /) * g(/contribution of ₹ ([\d,]+)/);
  const gainB = units * (p[1]! - g(/would cost ₹ ([\d,]+) a/) - want * f(1, 4));
  const text = s.answer.map((a) => a.text).join('\n');
  if (!text.includes(`**Plan ${gainB > gainA ? 'B' : 'A'}**, as it adds`)) return false;
  return agrees(s, { mill: p[1]!, shop: p[3]!, gainA: Math.round(gainA), gainB: Math.round(gainB) });
}
export const tradeUnit = unitsFor('K03')(2, 'Which neighbour’s trade to take over?', 'The profit and the return of four stages, two plans with money for one, and an answer to a head who looks at the return only', { build: patient(build, 400), verify });
