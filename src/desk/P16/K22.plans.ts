/** K22.d1: a crew budget built from drivers with whole posts, and four plans for next year: smaller lots or not, a faster set-up or not. */
import { isWhole } from '@/engine/math/money';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, plainCheck, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const GOODS = [
  { p: 'garden chairs', q: 'folding tables', load: 'lorry loads' }, { p: 'steel pots', q: 'tiffin boxes', load: 'van loads' },
  { p: 'plastic crates', q: 'water cans', load: 'lorry loads' }, { p: 'wall clocks', q: 'table lamps', load: 'van loads' },
  { p: 'school bags', q: 'travel bags', load: 'van loads' }, { p: 'floor mats', q: 'door mats', load: 'lorry loads' },
] as const;
const big = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

interface Plan { sets: number; hours: number; posts: number }
const crew = (x: Plan): string => `${x.posts} ${x.posts === 1 ? 'person' : 'people'}`;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(GOODS);
  const each = rng.pick([1500, 1600, 1800]);
  const pay = rng.step(240_000, 400_000, 20_000);
  const [lp, lq] = [rng.pick([400, 500]), rng.pick([200, 240, 300])];
  const [np, nq] = [rng.step(60, 150, 10), rng.step(80, 200, 10)];
  const [up, uq] = [np * lp, nq * lq];
  const [hs, fast] = [rng.int(6, 9), rng.int(3, 5)];
  const loads = rng.step(300, 900, 50);
  const hl = rng.pick([2, 3]);
  const stuff = rng.step(300, 900, 100);
  const extra = rng.int(5, 15) * lq;
  const more = 2 * (extra / lq);
  const margin = rng.step(60, 180, 10);
  const lease = rng.step(60_000, 260_000, 20_000);
  const extraLoads = rng.step(20, 60, 10);
  const plan = (small: boolean, quick: boolean): Plan => {
    const sets = np + (small ? 2 * nq + more : nq);
    const hours = sets * (quick ? fast : hs) + (loads + (small ? extraLoads : 0)) * hl;
    return { sets, hours, posts: Math.ceil(hours / each) };
  };
  const [base, small, quick, both] = [plan(false, false), plan(true, false), plan(false, true), plan(true, true)];
  const sales = extra * margin;
  const cost = (x: Plan, leased: boolean) => x.posts * pay + x.sets * stuff + (leased ? lease : 0);
  const gain = (x: Plan, isSmall: boolean, leased: boolean) => (isSmall ? sales : 0) - (cost(x, leased) - cost(base, false));
  const [gSmall, gQuick, gBoth] = [gain(small, true, false), gain(quick, false, true), gain(both, true, true)];
  const all = [0, gSmall, gQuick, gBoth];
  const best = Math.max(...all);
  const which = all.indexOf(best);
  if ([base, small, quick, both].some((x) => x.hours % each === 0) || all.some((x, i) => i !== which && best - x < 15_000)) return null;
  if (Math.abs(gSmall) < 10_000 || Math.abs(gQuick) < 10_000 || Math.abs(gBoth) < 10_000 || which === 0 || base.posts < 2 || small.posts > base.posts + 4) return null;
  // The two ideas must not simply add up, or there would be nothing to learn from the fourth plan.
  if (gSmall + gQuick === gBoth || !isWhole(sales) || gSmall > 0) return null;
  // Both ideas together win far more often. Most of these are passed over, so that each answer turns up.
  if (which === 3 && rng.next() > 0.08) return null;
  const spare = base.posts * each - base.hours;
  const names = ['as planned', 'smaller lots', 'the quick clamps', 'smaller lots with the quick clamps'] as const;
  const show = (x: number) => `${x >= 0 ? 'a gain' : 'a loss'} of ${inr(Math.abs(x))}`;
  const row = (label: string, f: (x: Plan) => number | string) => [label, ...[base, small, quick, both].map(f)] as const;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${g.p} and ${g.q}. One crew does all set-ups and loads all goods. A member of the crew works ${num(each)} hours a year and costs ${inr(pay)}. A set-up takes ${hs} hours and uses materials for ${inr(stuff)}. To load a vehicle takes ${hl} hours. The first plan for next year is in the table.\n\nTwo ideas are on the table, and they can be combined:\n- **Smaller lots.** The sales head wants the ${g.q} in lots of half the size. Then ${num(extra)} more of them could be sold, each with a contribution of ${inr(margin)} before the cost of the crew. This needs ${extraLoads} more vehicles.\n- **Quick clamps.** The works head wants to lease clamps for ${inr(lease)} a year. A set-up would then take ${fast} hours.\n\nThe finance head has noted: “Each idea has to pay by itself.”\n\n(a) Prepare the budget of the crew for the first plan, and state the spare hours.\n(b) What would smaller lots alone change in the yearly profit?\n(c) What would the clamps alone change, and what both ideas together?\n(d) Recommend a plan, and comment on the note of the finance head.`,
      tables: [
        {
          head: ['First plan', big(g.p), big(g.q)],
          rows: [['Units to make', num(up), num(uq)], ['Units in a lot', num(lp), num(lq)]],
        },
        { head: ['Loading', 'First plan'], rows: [['Vehicles to load', num(loads)]] },
      ],
    },
    conventions: ['People are employed for the whole year only, and there is no overtime. Spare hours have no other use. Present members who are not needed move to vacant posts, so their pay is saved. Machine time is free, and stocks do not change.', `The lots of the ${g.q} are halved for all of them or for none.`],
    checkpoints: [
      plainCheck('hours', 'Hours that the first plan needs', base.hours, 'Set-ups of both products × hours, plus vehicles × hours.'),
      rupeeCheck('budget', 'Budget of the crew for the first plan', cost(base, false), 'People as a whole number, and the materials for the set-ups.'),
      plainCheck('smallHours', 'Hours needed with smaller lots alone', small.hours, `Half the lot size means twice the lots, also for the additional ${g.q}.`),
      rupeeCheck('small', `What smaller lots alone would ${gSmall >= 0 ? 'add to' : 'take from'} the profit`, Math.abs(gSmall), 'Contribution of the additional units, less the rise in the budget of the crew.', (own) => Math.abs(sales - (small.posts * pay + small.sets * stuff - (own.budget ?? 0)))),
      rupeeCheck('quick', `What the clamps alone would ${gQuick >= 0 ? 'add to' : 'take from'} the profit`, Math.abs(gQuick), 'Set the pay of the posts that become free against the lease.'),
      rupeeCheck('both', `What both ideas together would ${gBoth >= 0 ? 'add to' : 'take from'} the profit`, Math.abs(gBoth), 'Work out hours and people again. The two results do not simply add up.', (own) => Math.abs(sales - (cost(both, true) - (own.budget ?? 0)))),
    ],
    answer: [
      {
        text: `**(a) Budget for the first plan**\nSet-ups: ${num(up)} ÷ ${num(lp)} + ${num(uq)} ÷ ${num(lq)} = ${np} + ${nq} = ${base.sets}.\nHours: ${base.sets} × ${hs} + ${num(loads)} × ${hl} = ${num(base.hours)}. ÷ ${num(each)}: ${crew(base)}.`,
        tables: [
          statement('Budget of the crew (₹)', ['₹'], [
            [`${crew(base)} at ${inr(pay)}`, base.posts * pay],
            [`Materials for ${base.sets} set-ups`, base.sets * stuff],
            ['**Budget**', cost(base, false)],
          ]),
        ],
      },
      { text: `Spare hours: ${base.posts} × ${num(each)} − ${num(base.hours)} = ${num(spare)}.` },
      {
        text: `**(b) and (c) The four plans**\nWith smaller lots the ${g.q} need (${num(uq)} + ${num(extra)}) ÷ ${lq / 2} = ${2 * nq + more} set-ups, and ${num(loads + extraLoads)} vehicles are loaded. The additional units bring ${num(extra)} × ${inr(margin)} = ${inr(sales)}.`,
        tables: [
          statement('The four plans compared', ['First plan', 'Smaller lots', 'Clamps', 'Both'], [
            row('Set-ups', (x) => x.sets),
            row('Hours', (x) => x.hours),
            row('People', (x) => x.posts),
            row('Pay (₹)', (x) => x.posts * pay),
            row('Materials (₹)', (x) => x.sets * stuff),
            ['Lease (₹)', 0, 0, lease, lease],
            ['**Cost (₹)**', cost(base, false), cost(small, false), cost(quick, true), cost(both, true)],
            ['More contribution (₹)', 0, sales, 0, sales],
            ['**Change in profit (₹)**', 0, gSmall, gQuick, gBoth],
          ]),
        ],
      },
      { text: `Smaller lots alone: ${show(gSmall)}. Clamps alone: ${show(gQuick)}. Both: ${show(gBoth)}.` },
      {
        text: [
          '**(d) Recommendation**',
          `1. Choose **${names[which]}**. This plan has the best result: ${inr(best)} more profit a year than the first plan.`,
          which === 3
            ? `2. The note of the finance head is wrong here. Smaller lots do not pay by themselves, as every further set-up takes ${hs} hours. With the clamps a set-up takes ${fast} hours, and the same idea pays. Ideas that touch the same crew must be tested together.`
            : `2. The note of the finance head leads to the right plan here, but not for the reason given. Ideas that touch the same crew must be tested together, as hours turn into money only in whole posts. The test shows that both together bring ${inr(best - gBoth)} less than the clamps alone.`,
          which === 3
            ? '3. To the sales head: smaller lots are welcome, but only from the day on which the clamps are in use and the shorter time has been reached.'
            : `3. To the sales head: smaller lots would need a contribution of more than ${inr(sales + best - gBoth)} from the additional sales, and not ${inr(sales)}. A higher price for small lots could be offered to the buyers.`,
          `4. To the works head: the figures rest on ${fast} hours for a set-up. This should be tried out before the lease is signed for a long time.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Set-ups of the first plan: ${base.sets}, and ${num(base.hours)} hours`),
      step(1, `${crew(base)}, budget of ${inr(cost(base, false))}, and ${num(spare)} spare hours`),
      step(1, `Smaller lots: ${small.sets} set-ups, ${num(small.hours)} hours and ${crew(small)}`),
      step(1, `Smaller lots alone: ${show(gSmall)}`),
      step(1, `Clamps alone: ${crew(quick)}, ${show(gQuick)}`),
      step(1, `Both together: ${crew(both)}, ${show(gBoth)}`),
      step(0.5, 'The best of all four plans is recommended'),
      step(0.5, 'Comment on the note: ideas that use the same people are tested together'),
    ],
    watch: [
      `The additional ${g.q} are made in small lots as well.`,
      'Round the people up in each plan. Do not round the change in hours.',
      'Do not add the results of the two ideas. Work out the fourth plan by itself.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [each, pay] = [grab(s, /works ([\d,]+) hours a year/), grab(s, /costs ₹ ([\d,]+)\. A set-up/)];
  const [hs, stuff, hl, fast] = [grab(s, /set-up takes (\d+) hours and/), grab(s, /materials for ₹ (\d+)/), grab(s, /vehicle takes (\d+) hours/), grab(s, /would then take (\d+) hours/)];
  const [extra, margin, loads, lease] = [grab(s, /Then ([\d,]+) more of them/), grab(s, /contribution of ₹ (\d+) before/), grab(s, /needs (\d+) more vehicles/), grab(s, /clamps for ₹ ([\d,]+) a year/)];
  const c = (r: number, k: number) => at(s, 0, r, k);
  const profit = (small: boolean, quick: boolean) => {
    const sets = c(0, 1) / c(1, 1) + (small ? (c(0, 2) + extra) / (c(1, 2) / 2) : c(0, 2) / c(1, 2));
    const hours = sets * (quick ? fast : hs) + (at(s, 1, 0, 1) + (small ? loads : 0)) * hl;
    let people = 0;
    while (people * each < hours) people += 1;
    return { hours, cost: people * pay + sets * stuff + (quick ? lease : 0), profit: (small ? extra * margin : 0) - people * pay - sets * stuff - (quick ? lease : 0) };
  };
  const plans = [profit(false, false), profit(true, false), profit(false, true), profit(true, true)];
  const change = plans.map((p) => p.profit - plans[0]!.profit);
  const names = ['as planned', 'smaller lots', 'the quick clamps', 'smaller lots with the quick clamps'];
  const best = names[change.indexOf(Math.max(...change))]!;
  return allText(s).includes(`Choose **${best}**`) && agrees(s, { hours: plans[0]!.hours, budget: plans[0]!.cost, smallHours: plans[1]!.hours, small: Math.abs(change[1]!), quick: Math.abs(change[2]!), both: Math.abs(change[3]!) });
}

export const plansUnit = unitsFor('K22')(1, 'Two ideas for one crew', 'A budget from drivers with whole posts, two ideas alone and together, and the plan to recommend', { build: patient(build, 4000), verify });
