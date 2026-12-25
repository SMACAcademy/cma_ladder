/** N04.d3: the best plan and three letters from carriers: a rate cut that wins the route, one that does not, and a rise that is within the limit. */
import type { Rng } from '@/generators/rng';
import { bestPlan, onlyBest, roomToRise } from '@/engine/operations/freightCases';
import { chances, costOf, potentials, shift, used, type Cell, type Loads } from '@/engine/operations/transport';
import { readPlan, readRoute } from '@/generators/N/N04.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { START, at, costText, drawProblem, drawUntil, emptyCells, freightTable, grab, intro, loadAt, loopPart, namesOf, pickWorld, planPart, rateOf, readSheet, route, rupeeCheck, signed, testPart, withRate } from './N04.kit';

function build(rng: Rng): DeskSheet | null {
  const w = pickWorld(rng);
  const p = drawProblem(rng, 3, 3, { low: 6, high: 28 });
  const now = p && bestPlan(p);
  if (!p || !now || !onlyBest(p, now.loads)) return null;
  const [m, test] = [potentials(p, now.loads), chances(p, now.loads) as Loads];
  if (!m) return null;
  const [yes, no] = rng.shuffle(emptyCells(now.loads));
  const used0 = rng.pick(used(now.loads));
  if (!yes || !no) return null;
  const paid = ([r, c]: Cell) => at(m.u, r) + at(m.v, c);
  const [limit, limit2] = [paid(yes), paid(no)];
  const cut = limit - rng.int(2, 5);
  const [gap2, k2] = [loadAt(test, no), rateOf(p, no)];
  // The second offer is the larger discount in rupees, and still not enough.
  if (gap2 < 5 || limit2 < 4 || cut < 4 || k2 - 1 <= limit2 + 1) return null;
  const offer2 = limit2 + rng.int(1, Math.min(3, gap2 - 2));
  if (k2 - offer2 < 3) return null;
  const room = roomToRise(p, now.loads, used0);
  if (!Number.isFinite(room) || room < 3) return null;
  const rise = rng.int(1, room - 1);
  const move = shift(now.loads, yes);
  if (!move || move.moved < 10) return null;
  const q = withRate(p, yes, cut);
  const next = bestPlan(q);
  const saving = (limit - cut) * move.moved;
  if (saving < 40 || !next || next.cost !== now.cost - saving || !onlyBest(q, move.loads)) return null;
  const names = namesOf(p, 3, 3);
  const load = loadAt(now.loads, used0);
  const mq = potentials(q, move.loads);
  if (!mq) return null;
  const [a, b, c] = [route(names, yes), route(names, no), route(names, used0)];
  // The letter that wins its route may come first or second.
  const ahead = rng.bool();
  const inOrder = <X>(x: X[], y: X[]): X[] => (ahead ? [...x, ...y] : [...y, ...x]);
  const nth = (one: boolean) => (one === ahead ? '**(b) First letter' : '**Second letter');
  return {
    prompt: {
      text: `${intro(w, p)} The second table shows the plan of the firm.\n\n(a) Prove that this plan has the lowest freight, and find its cost.\n(b) Three carriers write to the firm:\n${inOrder([[a, rateOf(p, yes), cut] as const], [[b, k2, offer2] as const]).map(([x, from, to], i) => `- On route ${x}, which is not used${i === 1 ? ' either' : ''}, the rate can come down from ${inr(from)} to ${inr(to)}.\n`).join('')}- On route ${c}, the rate goes up by ${inr(rise)}.\nJudge each letter by itself, against the present plan. Should the plan change, and what would that do to the weekly cost?\n(c) What should the firm reply to each carrier? Name one point that the table does not show.`,
      tables: [freightTable(p), { caption: 'Plan now', head: ['From', 'P', 'Q', 'R'], rows: now.loads.map((r, i) => [at(names.rows, i), ...r.map((x) => (x === null ? '—' : num(x)))]) }],
    },
    conventions: [START, `Rates are for one ${w.one}. In (b), all other rates stay as they are in the table.`],
    checkpoints: [
      rupeeCheck('now', 'Cost of the present plan', now.cost, 'Load × freight for each used route.'),
      rupeeCheck('limit', `Highest rate at which route ${a} is worth using`, limit, 'What does the present plan pay for this pair? Row figure + column figure.'),
      rupeeCheck('saving', `Weekly saving with the new rate on ${a}`, saving, 'The amount below the limit × the quantity that the loop can move.', (o) => ((o.limit ?? 0) - cut) * move.moved),
      rupeeCheck('after', 'Weekly cost after this change', now.cost - saving, 'Present cost less the saving.', (o) => (o.now ?? 0) - (o.saving ?? 0)),
      rupeeCheck('rise', `Extra cost of a week through the rise on ${c}`, rise * load, 'Does the plan stay the best? Then the rise is paid on the present load.'),
    ],
    answer: [
      planPart('**(a) Proof and cost**', 'Plan now (load × ₹)', p, now.loads, names),
      { text: `Cost: ${costText(p, now.loads)} = **${inr(now.cost)}**.\n\n${testPart(p, now.loads, m, names)}\n\nAll indices are above nil. So no other plan is as cheap.` },
      ...inOrder([planPart(`${nth(true)}, route ${a}**\nThe present plan pays ${signed(at(m.u, yes[0]))} + ${signed(at(m.v, yes[1]))} = **${inr(limit)}** for this pair, by a detour. The new rate of ${inr(cut)} is lower, so the plan **should change**. Each ${w.one} saves ${num(limit)} − ${num(cut)} = ${inr(limit - cut)}.\n${loopPart(move.path, now.loads, names, w, move.moved)}\nSaving: ${num(move.moved)} × ${limit - cut} = **${inr(saving)}** a week. New cost: ${num(now.cost)} − ${num(saving)} = **${inr(now.cost - saving)}**.`, 'Plan with the new rate (load × ₹)', q, move.loads, names),
      { text: `The test of this plan has only indices above nil, so nothing more can be saved.\n${testPart(q, move.loads, mq, names)}` }], [{ text: `${nth(false)}, route ${b}**\nThe present plan pays ${signed(at(m.u, no[0]))} + ${signed(at(m.v, no[1]))} = ${inr(limit2)} for this pair. The offer of ${inr(offer2)} is still ${inr(offer2 - limit2)} too dear. The plan **does not change**, though the discount of ${inr(k2 - offer2)} looks generous.` }]),
      { text: `**Third letter, route ${c}**\nThe loops on which this route loses goods have indices of ${inr(room)} or more. A rise of ${inr(rise)} stays below that. The plan **stays the best**, but it becomes dearer by ${num(load)} × ${rise} = **${inr(rise * load)}** a week.` },
      { text: `**(c) Replies**\n${inOrder([`- ${a}: accept, and send ${num(move.moved)} ${w.goods} a week this way.\n`], [`- ${b}: decline. The firm can say that it would use the route below ${inr(limit2)}.\n`]).join('')}- ${c}: the firm has no cheaper way at present. It can ask for a smaller rise, but it would give up the route only after a rise of more than ${inr(room)}.\nThe table does not show how reliable the new carrier is, how long the low rate will last, or whether the goods arrive undamaged. A trial of a few weeks is wise.` },
    ],
    guide: [
      step(1, `Present plan costed at ${inr(now.cost)}`),
      step(1, 'Row and column figures found, with all indices above nil'),
      step(1, `Limit of ${inr(limit)} compared with the offer for ${a}`),
      step(1, `Loop drawn, and ${inr(saving)} a week saved`),
      step(1, `Offer for ${b} declined, as it is above ${inr(limit2)}`),
      step(1, `Third letter: plan kept, with ${inr(rise * load)} more to pay`),
      step(1, 'Clear replies to all three, with a point beyond the table'),
    ],
    watch: [
      'Compare an offer with u + v, not with the old rate of the same route.',
      'A large discount can still be too small.',
      'A dearer used route is given up only when a detour has become cheaper.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, x] = [readSheet(s), readPlan(s)];
  const [first, second, c] = [...s.prompt.text.matchAll(/On route (\S+),/g)].map((r) => readRoute(r[1]));
  const m = /to ₹ (\d+)\.\n[^\n]+to ₹ (\d+)\.\n[^\n]+up by ₹ (\d+)\./.exec(s.prompt.text);
  if (!first || !second || !c || !m) return false;
  const ahead = s.checkpoints[1]?.label.includes(route(namesOf(p, 3, 3), first)) ?? false;
  const [a, b] = ahead ? [first, second] : [second, first];
  const [cut, offer, rise] = [Number(ahead ? m[1] : m[2]), Number(ahead ? m[2] : m[1]), Number(m[3])];
  const [now, one, two, three] = [p, withRate(p, a, cut), withRate(p, b, offer), withRate(p, c, rateOf(p, c) + rise)].map((q) => bestPlan(q)?.cost ?? NaN) as [number, number, number, number];
  const fig = potentials(p, x);
  if (!fig || costOf(p, x) !== now || two !== now || Number.isNaN(grab(s, /up by ₹ (\d+)/))) return false;
  return agrees(s, { now, limit: at(fig.u, a[0]) + at(fig.v, a[1]), saving: now - one, after: one, rise: three - now });
}
export const offersUnit = unitsFor('N04')(3, 'Three letters from carriers', 'The proof of a plan, the highest rate worth paying on an empty route, a rise within its limit, and replies to three carriers', { build: drawUntil(build, 1500), verify });
