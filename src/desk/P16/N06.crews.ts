/** N06.d4: four flights each way: the waits for both homes, the best pairs, and whether some crews should move. */
import type { Rng } from '@/generators/rng';
import { best } from '@/engine/operations/assignment';
import { NAMES, clock, drawFlights, flightTables, pickLine, unclock, waits } from '@/generators/N/N06.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, step, unitsFor } from './kit';
import { adding, at, brief, drawUntil, grab, listAnd, only, plainCheck, rupeeCheck, sheet, work, type Names } from './N06.kit';

const N: Names = { corner: 'Flight', rows: ['1', '2', '3', '4'], cols: ['A', 'B', 'C', 'D'] };
const pairName = (i: number, j: number) => `${i + 1}–${at(NAMES, j)}`;

const ORDERS = [0, 1, 2, 3].flatMap((a) => [0, 1, 2, 3].flatMap((b) => [0, 1, 2, 3].flatMap((c) => (new Set([a, b, c]).size === 3 ? [[a, b, c, 6 - a - b - c]] : []))));
/** Lowest waits of a day if just k of the four pairs move, for k from 0 to 4, over all pairings and all choices of homes. */
export function byMoves(inY: number[][], inX: number[][]): number[] {
  const low = [0, 1, 2, 3, 4].map(() => Infinity);
  for (const o of ORDERS) for (let m = 0; m < 16; m++) {
    const goes = [0, 1, 2, 3].map((i) => (m >> i) % 2 === 1);
    const k = goes.filter(Boolean).length;
    low[k] = Math.min(at(low, k), o.reduce((z, j, i) => z + at(at(goes[i] ? inX : inY, i), j), 0));
  }
  return low;
}

function build(rng: Rng): DeskSheet | null {
  const l = pickLine(rng);
  const rest = rng.int(4, 6);
  const { out, back } = drawFlights(rng, l, 4);
  const w = waits(out, back, rest);
  const [p, q] = [only(w.least), only(w.inY)];
  if (!p || !q) return null;
  const total = best(w.least).total;
  const today = best(w.inY).total;
  const moves = p.flatMap((j, i) => (at(at(w.inX, i), j) < at(at(w.inY, i), j) ? [i] : []));
  // Pairs with two equal waits would leave the home open.
  if (p.some((j, i) => at(at(w.inX, i), j) === at(at(w.inY, i), j)) || moves.length === 0 || moves.length === 4 || today - total < 4) return null;
  const steps = work(w.least, p, N);
  if (steps.rounds > 3) return null;
  const pay = rng.step(300, 900, 50);
  const month = (today - total) * pay * 30;
  const each = Math.round((month * 12) / moves.length / 100_000) * 100_000 + rng.pick([-200_000, -100_000, 100_000, 200_000]);
  const move = each * moves.length;
  const year = month * 12 - move;
  if (each < 100_000 || Math.abs(year) < 10_000) return null;
  // No plan in which fewer pairs move does better in the first year than the advice.
  if (byMoves(w.inY, w.inX).some((h, k) => (today - h) * pay * 360 - k * each > Math.max(0, year))) return null;
  const [i, j] = [rng.int(0, 3), rng.int(0, 3)];
  const [f, b] = [at(out, i), at(back, j)];
  const [a1, a2] = [at(at(w.inY, i), j), at(at(w.inX, i), j)];
  if (a1 === a2) return null;
  const homes = p.map((c, r) => (at(at(w.inY, r), c) < at(at(w.inX, r), c) ? l.x : l.y));
  const moved = listAnd(moves.map((r) => pairName(r, at(p, r))));
  return {
    prompt: {
      text: `${l.firm} flies four times a day from ${l.x} to ${l.y} (flights 1 to 4) and four times back (flights A to D). Each crew takes one flight out and one flight home. A crew that lives in ${l.x} begins with a flight to ${l.y} and waits there. A crew that lives in ${l.y} begins with a flight to ${l.x} and waits there. A crew needs at least ${rest} hours of rest before it flies home. If the time is shorter, it takes the same flight a day later.\n\n(a) For flights ${i + 1} and ${at(NAMES, j)}, find the wait for both possible homes. Which one do you put into the table?\n(b) Set up the table of the shorter waits, and find the pairs of flights with the lowest total. Where does the crew of each pair live?\n(c) Today all crews live in ${l.x}, and the flights are paired as well as possible for this home. How many hours of waiting does the plan of part (b) save in a day?\n(d) Each hour of waiting costs ${inr(pay)} in allowances and hotel. For each pair of flights whose crews move to ${l.y}, the airline pays ${inr(each)} once. Should it change its plan? Look at the first year, and name one point that is not a matter of money.`,
      tables: flightTables(l, out, back),
    },
    conventions: ['All flights run every day. A month has 30 days.', 'Waiting at home costs nothing.'],
    checkpoints: [
      plainCheck('wait', `Shorter wait for flights ${i + 1} and ${at(NAMES, j)} (hours)`, Math.min(a1, a2), 'From the landing to the departure, for each home. Mind the least rest.'),
      plainCheck('total', 'Lowest total of the waits in a day (hours)', total, 'Assignment on the table of the shorter waits.'),
      plainCheck('today', `Lowest total if all crews live in ${l.x} (hours)`, today, `Use only the waits in ${l.y}.`),
      rupeeCheck('month', 'Saving of a month', month, 'Hours saved in a day × cost of an hour × 30.', (o) => ((o.today ?? 0) - (o.total ?? 0)) * pay * 30),
      rupeeCheck('year', 'Difference between the savings of a year and the cost of moving', Math.abs(year), '12 months of savings, compared with the payment for each pair that moves.', (o) => Math.abs((o.month ?? 0) * 12 - move)),
    ],
    answer: [
      { text: `**(a) Flights ${i + 1} and ${at(NAMES, j)}**\n- **Home ${l.x}:** the crew lands in ${l.y} at ${clock(f.lands)}, and flight ${at(NAMES, j)} leaves at ${clock(b.leaves)}. Wait: ${a1} hours${a1 > 24 ? `. On the first day only ${a1 - 24} ${a1 === 25 ? 'hour is' : 'hours are'} left, less than ${rest}. So the crew flies a day later` : ''}.\n- **Home ${l.y}:** the crew lands in ${l.x} at ${clock(b.lands)}, and flight ${i + 1} leaves at ${clock(f.leaves)}. Wait: ${a2} hours${a2 > 24 ? `. On the first day only ${a2 - 24} ${a2 === 25 ? 'hour is' : 'hours are'} left, less than ${rest}. So the crew flies a day later` : ''}.\nThe shorter wait, **${Math.min(a1, a2)} hours** with home ${a1 < a2 ? l.x : l.y}, goes into the table.` },
      { text: '**(b) Best pairs**\nAll waits are found in the same way.', tables: [sheet(`Waits in ${l.y}, home ${l.x} (hours)`, w.inY, N), sheet(`Waits in ${l.x}, home ${l.y} (hours)`, w.inX, N), sheet('The shorter wait of each pair (hours)', w.least, N)] },
      ...steps.parts,
      { text: `**Plan:** ${p.map((c, r) => `${pairName(r, c)} (home ${at(homes, r)})`).join(', ')}.\nTotal: ${adding(w.least, p)} = **${total} hours** a day.` },
      { text: `**(c) All crews in ${l.x}**\nNow only the first table counts. Its best plan is ${q.map((c, r) => pairName(r, c)).join(', ')}: ${adding(w.inY, q)} = **${today} hours** (${brief(w.inY)}).\nSaving: ${today} − ${total} = ${today - total} ${today - total === 1 ? 'hour' : 'hours'} a day.` },
      { text: `**(d) Should crews move?**\nSaving of a month: ${today - total} × ${pay} × 30 = **${inr(month)}**, or ${inr(month * 12)} in a year.\nCrews move for ${moved}. Cost: ${moves.length} × ${inr(each)} = ${inr(move)}.\nDifference in the first year: **${inr(Math.abs(year))}** ${year > 0 ? 'in favour of the change' : 'against the change'}.\n\n**Advice:** ${year > 0 ? 'change the plan. The move is paid back within the first year, and the savings go on after that.' : `the change does not pay in the first year. But the savings go on, while the payment is made only once. If the timetable stays for ${Math.floor(move / (month * 12)) + 1} years or more, the change is worth it. If a new timetable is near, it is not.`} The crews have families, homes and schools in ${l.x}. The airline should first look for people who want to live in ${l.y}. Tired or unhappy crews cost more than the table shows.` },
    ],
    guide: [
      step(1, `Both waits for flights ${i + 1} and ${at(NAMES, j)}, with the least rest`),
      step(1, 'Table of the shorter waits, each with its home'),
      step(1, 'Hungarian method carried out'),
      step(1, `Best pairs with ${total} hours, and the home of each crew`),
      step(1, `Best plan for one home with ${today} hours, and the hours saved`),
      step(1, `Saving of ${inr(month)} a month set against ${inr(move)} for the move`),
      step(1, 'Clear advice with a point that is not a matter of money'),
    ],
    watch: [
      'A crew waits in the city where it does not live.',
      `Below ${rest} hours of rest the wait is a day longer, not nil.`,
      'Today’s plan has to be the best one for its home. Do not compare with a poor plan.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const read = (k: number) => (s.prompt.tables?.[k]?.rows ?? []).map((r) => ({ leaves: unclock(r[1]), lands: unclock(r[2]) }));
  const w = waits(read(0), read(1), grab(s, /at least (\d) hours/));
  const p = only(w.least);
  const m = /flights (\d) and ([A-D])/.exec(s.checkpoints[0]?.label ?? '');
  if (!p) return false;
  const [total, today] = [best(w.least).total, best(w.inY).total];
  const month = (today - total) * grab(s, /waiting costs ₹ ([\d,]+)/) * 30;
  const moves = p.filter((j, i) => at(at(w.inX, i), j) < at(at(w.inY, i), j)).length;
  return agrees(s, { wait: at(at(w.least, Number(m?.[1]) - 1), NAMES.indexOf(m?.[2] ?? '')), total, today, month, year: Math.abs(month * 12 - moves * grab(s, /pays ₹ ([\d,]+) once/)) });
}
export const crewsUnit = unitsFor('N06')(4, 'Where should the crews live?', 'The waits of crews for two homes, the best pairs of flights, and whether some crews should move', { build: drawUntil(build, 3000), verify });
