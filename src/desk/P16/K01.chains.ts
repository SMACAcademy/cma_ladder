/** K01.d1, a whole question: two chains on one footing, the gap split by its cause, three plans judged, and a reply to a head who blames the workers. */
import { idleCost } from '@/engine/strategic/costChain';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, patient } from './K16.kit';
import { agrees, at, clean, grab, inr, num, pickFirm, step, unitsFor } from './K27.kit';

/** Goods, one of them, the part one firm makes itself, the weak part, and what goes wrong with it. */
const TRADES = [
  ['table fans', 'fan', 'motor', 'switch', 'fans whose switch has failed'],
  ['bicycles', 'bicycle', 'saddle', 'chain', 'bicycles whose chain has snapped'],
  ['mixers', 'mixer', 'jar', 'coupling', 'mixers whose coupling has worn out'],
  ['stoves', 'stove', 'burner', 'valve', 'stoves whose valve leaks'],
  ['water filters', 'filter', 'tank', 'tap', 'filters whose tap drips'],
] as const;
const LINES = ['Inbound logistics, with material', 'Operations', 'Outbound logistics', 'Marketing and sales', 'Service'] as const;
const SHORT = ['Inbound logistics and other material', 'Operations', 'Outbound logistics', 'Marketing and sales', 'Service'] as const;

function build(rng: Rng): DeskSheet | null {
  const [goods, one, part, weak, faults] = rng.pick(TRADES);
  const [use, best] = rng.pick([[50, 75], [60, 80], [50, 80], [60, 90], [60, 75], [45, 75]] as const);
  const capacity = rng.pick([40_000, 60_000, 80_000, 1_00_000]);
  const units = (capacity * use) / 100;
  const theirs = rng.step(40_000, 1_20_000, 10_000);
  const [pm, pw] = [rng.step(30, 60, 5), rng.step(30, 70, 5)];
  const price = pm + pw + rng.pick([4, 5, 6, 8, 10]);
  const fixed = rng.step(60, 150, 15);
  const idle = idleCost(fixed, use, best);
  const rest = rng.step(8, 24, 2);
  const other = [rng.step(240, 400, 10), rng.step(120, 220, 10), rng.step(40, 70, 5), rng.step(40, 80, 5), rng.step(12, 25, 1)] as const;
  const gaps = [rng.pick([-8, -5, 5, 8]), idle + rest, rng.pick([-6, -4, 3, 5]), rng.pick([-10, -8, -6, 6]), rng.step(12, 25, 1)] as const;
  const own = other.map((x, i) => x + gaps[i as 0]) as [number, number, number, number, number];
  // As reported: the part stands in two lines of the firm, and in one line of the rival.
  const mine = [own[0] + pm, own[1] + pw, own[2], own[3], own[4]];
  const rival = [other[0] + price, ...other.slice(1)] as number[];
  const add = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);
  const gap = add(mine) - add(rival);
  const raw = mine[1]! - rival[1]!;

  // A: units for a chain of stores. A or B may cost more than it brings, but never both.
  const variable = add(mine) - fixed - rng.step(40, 70, 5);
  const extra = rng.pick([0.15, 0.2, 0.25]) * capacity;
  const [takeA, takeB] = rng.pick([[true, true], [true, false], [false, true]] as const);
  const storePrice = variable + (takeA ? rng.step(12, 40, 2) : -rng.step(6, 20, 2));
  const gainA = extra * (storePrice - variable);
  // B: a better part that spares repairs.
  const saves = rng.int(9, own[4] - 3);
  const [dearer, spared] = takeB ? [rng.int(3, 7), saves] : [saves, saves - rng.int(3, 6)];
  const gainB = units * (spared - dearer);
  // C: 10% off marketing and service.
  const cut = 0.1 * units * (mine[3]! + mine[4]!);
  const lostPct = rng.pick([5, 6, 8, 10]);
  const contribution = fixed + rng.step(30, 90, 10);
  const lost = (units * lostPct * contribution) / 100;
  const lossC = lost - cut;
  if (!clean(idle, own[1], extra, Math.abs(gainA), Math.abs(gainB), cut, lost, lossC) || gap < 25 || (takeB && spared <= dearer + 3) || variable < 0.5 * add(mine) || storePrice >= add(mine) || lossC < 0.2 * cut || (units * lostPct) % 100 !== 0) return null;
  const filled = ((units + extra) / capacity) * 100;
  const s = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));
  const partGap = pm + pw - price;
  const firm = pickFirm(rng);
  const cheaper = [2, 3, 0].filter((i) => gaps[i as 0] < 0).map((i) => SHORT[i as 0].toLowerCase());
  const good = (takeA ? gainA : 0) + (takeB ? gainB : 0);
  const change = (x: number) => (x > 0 ? `a gain of ${inr(x)}` : `a loss of ${inr(-x)}`);
  const advice = takeA && takeB ? 'Take up A and B, and reject C' : takeA ? 'Take up A, and reject B and C' : 'Take up B, and reject A and C';
  const models = [rng.step(24, 40, 2), rng.int(6, 10)] as const;

  return {
    prompt: {
      text: `${firm} makes ${goods}. Its own plant is used at ${use}% of its capacity of ${num(capacity)} a year. The plant of its closest rival is used at ${best}%. The table shows the yearly cost of each activity in both firms.\n\nThe head of the firm says: “Our operations cost ${inr(raw)} more for each ${one}. Our workers are too slow. We should cut each cost by the same percentage.”\n\nFurther facts:\n- The firm makes the ${part} itself. For each ${one} this takes material of ${inr(pm)}, shown with inbound logistics, and work of ${inr(pw)}, shown under operations. Both are variable. The rival buys the ${part} ready-made at ${inr(price)}.\n- The operations of the firm hold fixed costs of ${inr(fixed * units)} a year, none of them for the ${part}.\n- The firm offers ${models[0]} models, and its rival ${models[1]}. A works study finds that all of the gap in operations that is left, once the ${part} and idle plant are taken out, comes from set-ups between models. Contracts with dealers fix the range for the next two years.\n\nThree proposals for next year:\n- **A.** A chain of stores would take ${num(extra)} plain ${goods} a year under its own name at ${inr(storePrice)} each. Their variable cost is ${inr(variable)} each. They need no set-ups, and the sales of the firm’s own brand would not change.\n- **B.** A better ${weak} costs ${inr(dearer)} more for each ${one} of the firm’s own brand. Repairs of ${faults} would fall, and service would cost ${inr(spared)} less for each ${one}. The stores do not want this ${weak} and do their own repairs.\n- **C.** Marketing and service are both cut by 10%. The sales head expects to lose ${lostPct}% of the units of the own brand, each with a contribution of ${inr(contribution)}.\n\n(a) Put both chains on one footing and show the gap for each ${one}, activity by activity.\n(b) How much of the gap in operations comes from idle plant, and how much from the range?\n(c) What would each proposal add to the profit of a year, or take from it?\n(d) Answer the head: what is wrong with the statement, and what should the firm do? Name the kind of cost driver behind each gap that you mention.`,
      tables: [{
        caption: 'Cost of the year (₹)',
        head: ['Activity', 'The firm', 'The rival'],
        rows: [['Units made and sold', num(units), num(theirs)], ...LINES.map((l, i) => [l, num(mine[i]! * units), num(rival[i]! * theirs)])],
      }],
    },
    conventions: [
      `The ${part} gets a line of its own. A gap is the cost of the firm less that of the rival.`,
      'Fixed costs do not change with any of the proposals. The saving in C is 10% of the two yearly costs in the table.',
    ],
    checkpoints: [
      amount('ops', `Operations of the firm for each ${one}, without the ${part}`, own[1], 'Cost of the year ÷ units, less the work on the part that the rival buys.'),
      amount('gap', 'Gap in operations on one footing', gaps[1], 'Take off what the rival spends on the same work.', (o) => (o.ops ?? 0) - other[1]),
      amount('idle', `Part of this gap that comes from idle plant, for each ${one}`, idle, 'What would the fixed cost of a unit be at the use of the rival?'),
      amount('range', `Part of this gap that comes from the range, for each ${one}`, rest, 'It is what is left of the gap.', (o) => (o.gap ?? 0) - (o.idle ?? 0)),
      amount('a', 'Proposal A: by how much would the profit of a year change?', Math.abs(gainA), 'Only the costs that arise through the order count.'),
      amount('both', 'Yearly gain from all that the firm should take up', good, 'Which proposals bring a gain, and can they go together?', takeA ? (o) => (o.a ?? 0) + (takeB ? gainB : 0) : undefined),
    ],
    answer: [
      {
        text: `**(a) One footing**\nEach cost of the year is divided by the units. The ${part} costs the firm ${inr(pm)} + ${inr(pw)} = ${inr(pm + pw)} and the rival ${inr(price)}. It is taken out of the first two lines.`,
        tables: [{
          caption: `Cost of one ${one} (₹)`,
          head: ['Activity', 'The firm', 'The rival', 'Gap'],
          rows: [
            ...SHORT.map((l, i) => [l, num(own[i as 0]), num(other[i as 0]), s(gaps[i as 0])]),
            [`The ${part}`, num(pm + pw), num(price), s(partGap)],
            ['**Total**', num(add(mine)), num(add(rival)), s(gap)],
          ],
        }],
      },
      { text: `**(b) The gap in operations**\nFixed cost of a ${one}: ${inr(fixed * units)} ÷ ${num(units)} = ${inr(fixed)}. At ${best}% it would be ${inr(fixed)} × ${use} ÷ ${best} = ${inr(fixed - idle)}. So **${inr(idle)}** comes from idle plant.\nThe other ${inr(gaps[1])} − ${inr(idle)} = **${inr(rest)}** comes from the range of ${models[0]} models.` },
      {
        text: [
          '**(c) The proposals**',
          `**A:** ${num(extra)} × (${inr(storePrice)} − ${inr(variable)}) = ${change(gainA)}. The plant ${takeA ? 'has room' : 'would have room, but room is not enough'}: ${num(units)} + ${num(extra)} = ${num(units + extra)}, or ${num(filled)}% of its capacity.`,
          `**B:** ${num(units)} × (${inr(spared)} − ${inr(dearer)}) = ${change(gainB)}.`,
          `**C:** saved: 10% of (${inr(mine[3]! * units)} + ${inr(mine[4]! * units)}) = ${inr(cut)}. Lost: ${num((units * lostPct) / 100)} units × ${inr(contribution)} = ${inr(lost)}. The profit falls by ${inr(lossC)}.`,
          takeA && takeB
            ? `A and B do not disturb each other. Together they add ${inr(gainA)} + ${inr(gainB)} = **${inr(good)}** a year.`
            : `Only ${takeA ? 'A' : 'B'} adds to the profit: **${inr(good)}** a year.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) Answer to the head**',
          `**The workers are not shown to be slow.** Of the ${inr(raw)}, ${inr(pw)} is work on the ${part}, which the rival buys ready-made. Idle plant causes ${inr(idle)}, and the range ${inr(rest)}. Nothing is left for the pace of work.`,
          `**${advice}.**`,
          takeA
            ? `- **A** fills idle plant. Use of capacity is a driver of **execution**. The price of ${inr(storePrice)} lies below the full unit cost of ${inr(add(mine))}, but the fixed costs are there already. The firm should not let the stores’ price become known to its own dealers as the price of its brand.`
            : `- **A** would fill idle plant, and use of capacity is a driver of **execution**. But each ${one} for the stores costs ${inr(variable)} and brings ${inr(storePrice)}. An order that does not even cover its variable cost makes idle plant dearer still. The firm should look for orders above ${inr(variable)}.`,
          takeB
            ? `- **B** uses a link in the chain: ${inr(dearer)} more in buying saves ${inr(spared)} in service, where the firm is ${inr(gaps[4])} dearer than its rival. Quality and links are drivers of **execution**.`
            : `- **B** uses a link in the chain, and links and quality are drivers of **execution**. But ${inr(dearer)} more in buying saves only ${inr(spared)} in service. Service is still ${inr(gaps[4])} dearer than at the rival, so the firm should look for a cheaper cure for the ${weak}.`,
          `- **C** cuts each of the two costs alike and loses more than it saves. ${cheaper.length > 0 ? `An equal cut in all lines would be no better: in ${cheaper.join(' and ')} the firm is the cheaper one already.` : 'An equal cut in all lines would be no better, as it does not touch the causes of the gap.'}`,
          `- **The range** is a matter of complexity, a driver of **structure**. The contracts fix it for two years. The firm should use this time to find out which models are worth their set-ups.`,
          `- **The ${part}** is a matter of scope, a driver of **structure**: the firm makes what its rival buys. It is no reason to worry, as the firm makes it for ${inr(-partGap)} less than the rival pays.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, 'Yearly costs of both firms divided by their own units'),
      step(0.5, `The ${part} taken out of two lines of the firm and one of the rival`),
      step(1, `Gap by activity, adding up to ${inr(gap)}`),
      step(0.5, `${inr(idle)} from idle plant`),
      step(0.5, `${inr(rest)} from the range`),
      step(0.5, `Proposal A: ${change(gainA)}, with the capacity checked`),
      step(0.5, `Proposal B: ${change(gainB)}`),
      step(0.5, `Proposal C: a loss of ${inr(lossC)}`),
      step(1, 'The head is told where the gap in operations comes from'),
      step(0.5, `${advice}: ${inr(good)} a year`),
      step(0.5, 'The equal cut rejected with a reason from the case'),
      step(0.5, `Drivers named: use and quality as execution, the range and the own ${part} as structure`),
    ],
    watch: [
      `Do not compare the lines as they stand. The rival’s ${part} is part of its material.`,
      'Divide the costs of each firm by its own units.',
      'For proposal A, the full unit cost is no yardstick. Its fixed part is there with or without the order.',
      'An answer without a reply to the head is not complete.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cell = (r: number, f: number) => at(s, 0, r, f + 1) / at(s, 0, 0, f + 1);
  const units = at(s, 0, 0, 1);
  const [use, best] = [grab(s, /used at (\d+)% of its/), grab(s, /rival is used at (\d+)%/)];
  const ops = cell(2, 0) - grab(s, /work of ₹ ([\d,]+), shown/);
  const gap = ops - cell(2, 1);
  const fixed = grab(s, /fixed costs of ₹ ([\d,]+) a year/) / units;
  const idle = fixed * (1 - use / best);
  const extra = grab(s, /would take ([\d,]+) plain/);
  const a = extra * (grab(s, /own name at ₹ ([\d,]+) each/) - grab(s, /variable cost is ₹ ([\d,]+) each/));
  const b = units * (grab(s, /would cost ₹ ([\d,]+) less/) - grab(s, /costs ₹ ([\d,]+) more for each \w+ of/));
  const c = 0.1 * units * (cell(4, 0) + cell(5, 0)) - (units * grab(s, /to lose (\d+)%/) * grab(s, /with a contribution of ₹ ([\d,]+)/)) / 100;
  const text = s.answer.map((p) => p.text).join('\n');
  const advice = a > 0 && b > 0 ? 'Take up A and B, and reject C.' : a > 0 ? 'Take up A, and reject B and C.' : 'Take up B, and reject A and C.';
  if (!(Math.max(a, b) > 0 && c < 0) || units + extra > grab(s, /capacity of ([\d,]+) a year/) || !text.includes(advice)) return false;
  return agrees(s, { ops, gap, idle, range: gap - idle, a: Math.abs(a), both: Math.max(0, a) + Math.max(0, b) });
}
export const chainsUnit = unitsFor('K01')(1, 'Two chains side by side', 'Costs of a firm and its rival put on one footing, a gap split into idle plant and range, three proposals judged, and a reply to the head', { build: patient(build), verify });
