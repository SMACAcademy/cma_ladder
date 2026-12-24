/** N06.d1: five contracts for four teams, a missing permit, two best plans, and an outside team for a month. A whole exam question. */
import type { Rng } from '@/generators/rng';
import type { Costs } from '@/engine/operations/assignment';
import type { DeskSheet } from '../types';
import { agrees, inr, step, unitsFor } from './kit';
import { NAMES, adding, at, draw, drawUntil, gainOf, grab, listAnd, only, plainCheck, richest, rupeeCheck, sheet, squared, top, turned, without, work, type Names } from './N06.kit';

const FIRMS = [
  { firm: 'Varada Interiors', permit: 'has no permit for the building of' },
  { firm: 'Gautami Solar', permit: 'has no licence for the roof of' },
  { firm: 'Tejaswini Gardens', permit: 'has had a quarrel with the customer of' },
  { firm: 'Panchali Pandals', permit: 'has no safety papers for the ground of' },
] as const;
const N: Names = { corner: 'Team', rows: ['A', 'B', 'C', 'D', 'Dummy'], cols: ['1', '2', '3', '4', '5'] };
const plan = (p: readonly number[], rows = N.rows) => p.map((c, r) => `${at(rows, r)}–${c + 1}`).join(', ');

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(FIRMS);
  const [i, j] = [rng.int(0, 3), rng.int(0, 4)];
  const t = without(draw(rng, 4, 5, 20, 60, 2), i, j);
  const full = squared(t);
  const b = richest(full);
  if (b.plans.length !== 2) return null;
  const [p1, p2] = [at(b.plans, 0), at(b.plans, 1)];
  const [left1, left2] = [at(p1, 4), at(p2, 4)];
  if (left1 === left2) return null;
  const loss = turned(full);
  const w = work(loss, p1, N);
  if (w.rounds < 2 || w.rounds > 3) return null;
  const h = top(t);
  const hired = at(draw(rng, 1, 5, 8, 30, 2), 0);
  const five: Costs = [...t, hired];
  const best = richest(five);
  const q = best.plans.length === 1 ? at(best.plans, 0) : null;
  // The outside team should not simply take what was left over.
  if (!q || best.total <= b.total + Math.max(at(hired, left1), at(hired, left2))) return null;
  const more = best.total - b.total;
  const fee = more + rng.pick([-6, -5, -4, 3, 4, 5]);
  if (fee < 5) return null;
  const net = more - fee;
  const k = rng.pick([0, 1, 2, 3].filter((r) => r !== i));
  const c = rng.int(0, 4);
  const cell = at(at(t, k), c) as number;
  if (cell === h) return null;
  const zeros = (x: number) => inr(x * 1000);
  const same = [0, 1, 2, 3].filter((r) => at(p1, r) === at(p2, r)).map((r) => at(NAMES, r));
  return {
    prompt: {
      text: `${g.firm} has four teams, A to D, and offers of five contracts for next month. A team can do one contract in the month, and each contract needs one team. The first table shows the profit of each pair. Team ${at(NAMES, i)} ${g.permit} contract ${j + 1}, so this pair is barred. A contract that is turned down costs nothing.\n\n(a) Explain how the fifth contract, the barred pair and the aim of the highest profit enter the table. Set up the table that is to be solved.\n(b) Find the highest profit by the Hungarian method, and prove it.\n(c) Is there only one best plan? Say which contract is turned down in each best plan.\n(d) An outside team is free for the month. The second table shows what the firm would keep from each contract after paying this team for its work. In addition the team asks for a fixed sum of ${zeros(fee)}. Should the firm hire it? Give a reasoned recommendation, with one point that the figures do not show. A manager says: “The outside team just takes the contract that is left.” Is this right?`,
      tables: [
        { caption: 'Profit of each pair (₹ thousand)', head: ['Team', '1', '2', '3', '4', '5'], rows: t.map((r, x) => [at(NAMES, x), ...r.map((v) => (v === null ? 'barred' : String(v)))]) },
        { caption: 'Kept by the firm if the outside team does the contract (₹ thousand)', head: ['Contract', '1', '2', '3', '4', '5'], rows: [['Outside team', ...hired.map(String)]] },
      ],
    },
    conventions: ['Take the relative losses from the highest profit of the whole table.', 'In (d), all five contracts are done if the team is hired.'],
    checkpoints: [
      plainCheck('cell', `Relative loss of team ${at(NAMES, k)} on contract ${c + 1} (₹ thousand)`, h - cell, 'Highest profit of the table less the profit of the pair.'),
      plainCheck('loss', 'Lowest total of the relative losses (₹ thousand)', w.off, 'Add up all that is taken off rows and columns and in the improvements.'),
      rupeeCheck('profit', 'Highest profit of the month', b.total * 1000, `5 × highest profit − total loss. The table is in thousands.`, (o) => (5 * h - (o.loss ?? 0)) * 1000),
      rupeeCheck('with', 'Highest profit with the outside team, before its fixed sum', best.total * 1000, 'Put the outside team into the fifth row, in place of the dummy, and solve again.'),
      rupeeCheck('net', 'Difference that hiring makes, after the fixed sum', Math.abs(net) * 1000, 'Profit with the team less profit without it, then compare with the fixed sum.', (o) => Math.abs((o.with ?? 0) - (o.profit ?? 0) - fee * 1000)),
    ],
    answer: [
      { text: `**(a) Setting up**\n- **Fifth contract:** five contracts and four teams. A dummy team with a profit of 0 on each contract takes the one that is turned down.\n- **Barred pair:** team ${at(NAMES, i)} may not take contract ${j + 1}. The pair gets no figure (or a loss M far above all others) and cannot be chosen.\n- **Highest profit:** the method seeks the lowest total. So each figure is taken from the highest profit, ${h}. The dummy row becomes ${h} too. For example, ${at(NAMES, k)}–${c + 1}: ${h} − ${cell} = **${h - cell}**.`, tables: [sheet('Relative losses (₹ thousand)', loss, N)] },
      { text: '**(b) Solving**' },
      ...w.parts,
      { text: `**Plan:** ${plan(p1)}.\nProfit: ${adding(t, p1, 4)} = ${b.total}, so **${zeros(b.total)}**. Test: 5 × ${h} − ${w.off} = ${b.total}.` },
      { text: `**(c) A second best plan**\nThe zeros of the last table allow one more full choice: ${plan(p2)}. Its profit is ${adding(t, p2, 4)} = ${b.total} as well.\nIn the first plan contract **${left1 + 1}** is turned down, in the second contract **${left2 + 1}**. ${same.length > 0 ? `The work of team${same.length > 1 ? 's' : ''} ${listAnd(same)} is the same in both. ` : ''}The firm can choose freely, for example by the customer it wants to keep or by the terms of payment.` },
      { text: `**(d) The outside team**\nThe outside team takes the place of the dummy row. Now there are five teams for five contracts. Solved again, the best plan is ${plan(q, ['A', 'B', 'C', 'D', 'Outside'])}.\nProfit: ${adding(five, q)} = ${best.total}, so **${zeros(best.total)}** before the fixed sum.\n\n**The manager is wrong.** If the outside team only took the contract that is left, the firm would earn ${b.total} + ${at(hired, left1)} = ${b.total + at(hired, left1)} from the first plan, or ${b.total} + ${at(hired, left2)} = ${b.total + at(hired, left2)} from the second. Solving all five rows together gives ${best.total}, as the own teams change their contracts too.\n\nGain from hiring: ${best.total} − ${b.total} = ${more}, so ${zeros(more)}. The fixed sum is ${zeros(fee)}. Difference: **${zeros(Math.abs(net))}** ${net > 0 ? 'in favour of hiring' : 'against hiring'}.\n\n**Recommendation:** ${net > 0 ? `hire the outside team for this month. The firm earns ${zeros(net)} more and does not have to turn any customer away. Before it signs, it should see earlier work of the team, as a poor job would harm its own name. The fixed sum should not go above ${zeros(more)}.` : `do not hire the team on these terms. The firm would lose ${zeros(-net)}. It can offer a fixed sum of up to ${zeros(more)}. If the contract that is turned down comes from an important customer, the loss of ${zeros(-net)} may still be a fair price for keeping this customer. That is a decision for the managers, and they should name it as such.`}` },
    ],
    guide: [
      step(1, 'Dummy team, barred pair and turned table explained and set up'),
      step(1, 'Row and column operations carried out'),
      step(1, 'Lines drawn, and the table improved until five are needed'),
      step(1, `Highest profit of ${zeros(b.total)}, read from the first table`),
      step(1, `Second best plan found, with contracts ${left1 + 1} and ${left2 + 1} turned down`),
      step(1, `Outside team solved as a fifth row: ${zeros(best.total)}, and the manager put right`),
      step(1, `Clear recommendation with the difference of ${zeros(Math.abs(net))} and a point beyond the figures`),
    ],
    watch: [
      'Turn the dummy row like the others. Otherwise 5 × highest profit − total loss does not give the profit.',
      'Read the profit from the first table, not from the reduced one.',
      'Do not add the outside team to the old plan. Solve the table again.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const read = (k: number) => (s.prompt.tables?.[k]?.rows ?? []).map((r) => r.slice(1).map((x) => (x === 'barred' ? null : Number(x))));
  const t = read(0);
  const b = richest(squared(t));
  const five = richest([...t, at(read(1), 0)]);
  const m = /of team ([A-D]) on contract (\d)/.exec(s.checkpoints[0]?.label ?? '');
  const cell = at(at(t, NAMES.indexOf(m?.[1] ?? '')), Number(m?.[2]) - 1);
  const fee = grab(s, /fixed sum of ₹ ([\d,]+)/);
  if (only(turned([...t, at(read(1), 0)])) === null || gainOf(squared(t), at(b.plans, 1)) !== b.total) return false;
  return agrees(s, { cell: top(t) - (cell ?? NaN), loss: 5 * top(t) - b.total, profit: b.total * 1000, with: five.total * 1000, net: Math.abs((five.total - b.total) * 1000 - fee) });
}
export const contractsUnit = unitsFor('N06')(1, 'Five contracts, four teams and an offer', 'The highest profit with a barred pair, both best plans, and whether to hire an outside team', { build: drawUntil(build, 8000), verify });
