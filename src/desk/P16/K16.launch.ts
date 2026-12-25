/** K16.d1: a whole question. Target cost of the parts, their value indexes, ideas that close the gap, and whether to launch. */
import { NEWCOMERS, WEIGHTS, at, costShares, dec, pct } from '@/generators/K/K16.shared';
import type { Rng } from '@/generators/rng';
import { valueParts } from '@/engine/strategic/targetCost';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';
import { amount, patient } from './K16.kit';

const unitOf = unitsFor('K16');
const five = (x: number) => Math.round(x / 5) * 5;
const signed = (x: number) => (x < 0 ? `(${num(-x)})` : x === 0 ? 'Nil' : num(x));

function build(rng: Rng): DeskSheet | null {
  const n = rng.pick(NEWCOMERS);
  const [w, c] = [rng.pick(WEIGHTS), costShares(rng)];
  if (c === null) return null;
  const size = rng.pick(n.size);
  const costs = c.map((x) => (x * size) / 100);
  const gap = Math.round((size * rng.pick([0.1, 0.12, 0.14, 0.16])) / 100) * 100;
  const target = size - gap;
  const parts = valueParts(w, n.shares, costs, target);
  const order = [0, 1, 2, 3].sort((a, b) => at(parts, a).index - at(parts, b).index);
  const [low, second, , high] = order as [number, number, number, number];
  if (!parts.every((p) => clean(p.target)) || at(parts, low).cut <= 0 || at(parts, second).index - at(parts, low).index < 0.05 || at(parts, second).index >= 1 || at(parts, high).index < 1.1) return null;
  const other = Math.round((size * rng.pick([0.2, 0.25, 0.3])) / 10) * 10;
  const wanted = Math.round((size * rng.pick([0.15, 0.18, 0.2, 0.24])) / 10) * 10;
  const price = target + other + wanted;
  const units = rng.pick([10000, 12000, 15000, 20000]);
  const years = rng.pick([3, 4, 5]);
  const r = rng.pick([20, 25]);
  const invested = (wanted * units * 100) / r;
  const stock = Math.round((invested * 0.2) / 1_00_000) * 1_00_000;
  const least = r - rng.pick([3, 4, 5]);
  const life = units * years;
  // Net savings of the two sound ideas, then their costs for a unit.
  const [n1, n2] = [five(gap * rng.pick([0.4, 0.45, 0.5])), five(gap * rng.pick([0.15, 0.2, 0.25]))];
  const [o1, o2] = [five(gap * rng.pick([0.1, 0.15])) || 5, five(gap * 0.05) || 5];
  const [s3, s4] = [five(gap * rng.pick([0.2, 0.25, 0.3])), five(gap * 0.15)];
  const o4 = s4 + five(gap * 0.05) + 5;
  const net = n1 + n2;
  const open = gap - net;
  const profit = (wanted - open) * units;
  const floor = (invested * least) / 100;
  const go = profit >= floor;
  if (n1 + o1 >= at(costs, low) || n2 + o2 >= at(costs, second) || open <= 0 || wanted <= open || !clean(net, open, profit, stock, invested) || Math.abs(profit - floor) < 0.03 * floor) return null;
  const name = (i: number) => at(n.parts, i);
  const ideas = [
    ['A', `“${name(low)}” built from fewer pieces`, n1 + o1, o1, 'None that buyers notice'],
    ['B', `“${name(second)}” in one standard type for all models`, n2 + o2, o2, 'None that buyers notice'],
    ['C', `Lighter make of “${name(high)}”`, s3, 0, 'Buyers in a test disliked it'],
    ['D', 'Machine for the last step of assembly', s4, o4, 'None that buyers notice'],
  ] as const;
  const tests = ideas.map(([k, , save, once, effect]) => {
    const left = save - once;
    return [k, num(save), once === 0 ? 'Nil' : num(once), signed(left), effect.startsWith('Buyers') ? 'No: it takes away what buyers value' : left > 0 ? 'Yes' : 'No: it costs more than it saves'];
  });
  return {
    prompt: {
      text: `${n.firm} plans ${n.thing}. Buyers will pay ${inr(price)}, and at that price ${num(units)} ${n.many} a year can be sold for ${years} years. The firm puts in ${inr(invested - stock)} for plant and design and ${inr(stock)} of working capital. It wants a profit of ${r}% a year on all this money. Assembly, selling and service cost ${inr(other)} a unit and cannot be changed. The rest of the target cost is for the four parts.\n\nBuyers gave weights to three wishes, and engineers judged how far each part serves each wish (first table). The second table shows what the parts would cost now. The third lists four ideas.\n\nThe board launches a product only if it earns at least ${least}% on the money put in from the first year on.\n\n(a) Find the target cost of the four parts together and the gap.\n(b) Work out the value index of each part and share the target cost among the parts by their value.\n(c) Decide which ideas to take up, and find the gap that remains.\n(d) Should the board launch now? Advise it, with your reasons and the next step.`,
      tables: [
        { caption: 'Wishes of buyers', head: ['Wish', 'Weight', ...n.parts], rows: n.functions.map((f, i) => [f, pct(at(w, i)), ...at(n.shares, i).map((s) => (s === 0 ? '—' : pct(s)))]) },
        { caption: 'Present cost of the parts', head: ['Part', 'Cost of one unit (₹)'], rows: n.parts.map((p, i) => [p, num(at(costs, i))]) },
        { caption: 'Ideas of the team', head: ['Idea', 'What it is', 'Saving on a unit (₹)', 'Cost paid once (₹)', 'Effect'], rows: ideas.map(([k, t, save, once, e]) => [k, t, num(save), once === 0 ? 'Nil' : num(once * life), e]) },
      ],
    },
    conventions: [
      `A cost paid once is spread over all units made in the ${years} years. It is counted in the cost of each unit from the first year.`,
      'Value index = share in value ÷ share in cost, to two decimal places.',
      'Ignore tax and the time value of money. Any idea may be taken up together with any other.',
    ],
    checkpoints: [
      amount('target', 'Target cost of the four parts together', target, 'Price, less the profit wanted on a unit, less assembly, selling and service.'),
      amount('gap', 'Gap on one unit', gap, 'Add up the present cost of the parts and compare.', (own) => size - (own.target ?? 0)),
      amount('part', `Target cost of “${name(low)}”`, at(parts, low).target, 'Its share in value times the target cost of all parts.', (own) => ((own.target ?? 0) * at(parts, low).importance) / 100),
      amount('net', 'Net saving of the ideas taken up, on one unit', net, 'Take each cost that is paid once down to one unit. Two ideas fail.'),
      amount('open', 'Gap that remains on one unit', open, 'Gap less net saving.', (own) => (own.gap ?? 0) - (own.net ?? 0)),
      amount('profit', 'Profit of the first year', profit, 'The profit wanted on a unit, less what stays open, for all units of the year.', (own) => (wanted - (own.open ?? 0)) * units),
    ],
    answer: [
      {
        text: '**(a) Target cost and gap**',
        tables: [{
          caption: 'One unit (₹)',
          head: ['Line', 'Working', 'Amount'],
          rows: [
            ['Price', 'Set by the market', num(price)],
            ['Less: Profit wanted', `${r}% of ${num(invested)} ÷ ${num(units)}`, num(wanted)],
            ['Target cost', '', num(price - wanted)],
            ['Less: Assembly, selling and service', 'Cannot be changed', num(other)],
            ['**Target cost of the parts**', '', `**${num(target)}**`],
            ['Present cost of the parts', costs.map(num).join(' + '), num(size)],
            ['**Gap**', `${num(size)} − ${num(target)}`, `**${num(gap)}**`],
          ],
        }],
      },
      {
        text: `**(b) Value index and target of each part**\nShare in value = weight of each wish × share of the part in it, added up. For “${name(low)}”: ${w.map((x, i) => `${pct(x)} × ${pct(at(at(n.shares, i), low))}`).join(' + ')} = ${pct(at(parts, low).importance)}.`,
        tables: [{
          caption: 'The four parts (₹)',
          head: ['Part', 'Share in value', 'Share in cost', 'Index', 'Present cost', 'Target', 'Cut'],
          rows: [
            ...n.parts.map((p, i) => [p, pct(at(parts, i).importance), pct(at(parts, i).costShare), dec(at(parts, i).index), num(at(costs, i)), num(at(parts, i).target), signed(at(parts, i).cut)]),
            ['**Total**', '**100%**', '**100%**', '', `**${num(size)}**`, `**${num(target)}**`, `**${num(gap)}**`],
          ],
        }],
      },
      { text: `“${name(low)}” has the lowest index, ${dec(at(parts, low).index)}. It takes more of the cost than it gives of the value, so the search begins there. “${name(high)}” has the highest, ${dec(at(parts, high).index)}. Buyers get much for its cost. A cut in brackets means that the part may cost more than now.` },
      {
        text: `**(c) The ideas**\nUnits in ${years} years: ${num(units)} × ${years} = ${num(life)}.`,
        tables: [{ caption: 'Test of the ideas, for one unit (₹)', head: ['Idea', 'Saving', 'Cost paid once', 'Net', 'Take it up?'], rows: tests }],
      },
      { text: `Ideas A and B are taken up. They save ${num(n1)} + ${num(n2)} = **${inr(net)}** net. The gap that remains is ${num(gap)} − ${num(net)} = **${inr(open)}**.` },
      {
        text: [
          '**(d) Advice to the board**',
          `At the launch a unit earns ${num(wanted)} − ${num(open)} = ${inr(wanted - open)}, or ${num(units)} × ${num(wanted - open)} = **${inr(profit)}** a year. The board asks for ${least}% of ${num(invested)} = ${inr(floor)}.`,
          go
            ? `**Launch.** The profit is ${inr(profit - floor)} above the least that the board asks for. The full ${r}% is not yet reached: ${inr(open)} a unit stays open. Give it to the production team as a kaizen goal for the coming half-years, and go on looking at the parts with an index below 1. Do not take up idea C to fill the hole, as it weakens the part that buyers value most for its cost.`
            : `**Do not launch yet.** The profit is ${inr(floor - profit)} below the least that the board asks for. The team should go round once more, first at the parts with an index below 1, and ask their suppliers for ideas while the design is still open. Idea C is no way out: it would save money on the part that gives buyers most for its cost, and then the price of ${inr(price)} could not be held. If a second round finds nothing, the plan should be dropped or built for another price.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Profit wanted on a unit ${inr(wanted)}, with working capital counted in the investment, and target cost of the parts ${inr(target)}`),
      step(0.5, `Gap of ${inr(gap)}`),
      step(1, 'Shares in value worked out with the weights, adding up to 100%'),
      step(1, `Four indexes, with “${name(low)}” lowest at ${dec(at(parts, low).index)}, and the target of each part`),
      step(1, 'Cost paid once brought down to one unit for each idea'),
      step(1, `Ideas A and B taken up, C and D refused with a reason, net saving ${inr(net)}`),
      step(0.5, `Gap that remains ${inr(open)}`),
      step(0.5, `Profit of the first year ${inr(profit)} compared with ${inr(floor)}`),
      step(0.5, go ? 'Clear advice to launch, with the open part given over to kaizen' : 'Clear advice not to launch yet, with a further round on the parts of low index'),
    ],
    watch: [
      'The return is wanted on all the money put in. Working capital is a part of it.',
      'Value index: value on top, cost below. An index above 1 is good.',
      'A saving that buyers dislike is no saving, for the price rests on what they value.',
      'Say what happens to the part of the gap that stays open. An answer that ends with a figure is not finished.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [price, units, years, plant, stock, r, other, least] = [/pay ₹ ([\d,]+)/, /price ([\d,]+) /, /sold for (\d) years/, /puts in ₹ ([\d,]+)/, /design and ₹ ([\d,]+)/, /profit of (\d+)%/, /service cost ₹ ([\d,]+)/, /at least (\d+)%/].map((x) => grab(s, x)) as [number, number, number, number, number, number, number, number];
  const [wish, cost, ideas] = s.prompt.tables ?? [];
  const read = (x: string | undefined) => Number((x ?? '').replace(/[^\d.]/g, '')) || 0;
  const wanted = ((plant + stock) * r) / 100 / units;
  const target = price - wanted - other;
  const names = (wish?.head ?? []).slice(2);
  const value = names.map((_, j) => (wish?.rows ?? []).reduce((a, q) => a + (read(q[1]) * read(q[j + 2])) / 100, 0));
  const now = names.map((p) => figure(s, p));
  const total = now.reduce((a, b) => a + b, 0);
  const index = value.map((v, j) => (v * total) / 100 / (now[j] ?? NaN));
  const low = index.indexOf(Math.min(...index));
  const net = (ideas?.rows ?? []).filter((q) => q[4]?.startsWith('None')).map((q) => read(q[2]) - read(q[3]) / (units * years)).filter((x) => x > 0).reduce((a, b) => a + b, 0);
  const open = total - target - net;
  const profit = (wanted - open) * units;
  const go = profit >= ((plant + stock) * least) / 100;
  return cost !== undefined && (s.answer[5]?.text ?? '').includes(go ? '**Launch.**' : '**Do not launch yet.**') && agrees(s, { target, gap: total - target, part: (target * (value[low] ?? NaN)) / 100, net, open, profit });
}

export const launchUnit = wholeQuestion(unitOf(1, 'A new product and its parts', 'Target cost, value index of each part, the ideas to take up, and advice on the launch', { build: patient(build), verify }));
