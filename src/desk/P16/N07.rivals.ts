/** N07.d1 and N07.d3: a table with a saddle point read from both sides, and a larger table made small by dominance. */
import { columnHighs, maximin, minimax, reduceGame, rowLows, saddles, type Cut } from '@/engine/operations/games';
import { drawGame } from '@/generators/N/N07.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, step, unitsFor } from './kit';
import { RULES, at, drawUntil, gameTable, grab, plainCheck, readTable, sg, solvedTable, type Side } from './N07.kit';

const unitOf = unitsFor('N07');
const best = (xs: readonly number[], f: (...x: number[]) => number) => xs.indexOf(f(...xs));

// ---------------------------------------------------------------- d1: one table, two sides

const PAIRS = [
  { a: 'Gomti Biscuits', b: 'Betwa Biscuits', A: 'Gomti', B: 'Betwa', unit: 'thousands of packets a month', rows: ['Lower price', 'Larger pack', 'Shop racks', 'Film spots'], cols: ['Coupons', 'New taste', 'Shop bonus'] },
  { a: 'Trikut Tyres', b: 'Neelgiri Tyres', A: 'Trikut', B: 'Neelgiri', unit: 'hundreds of tyres a month', rows: ['Lower price', 'Free fitting', 'Road club', 'Fleet deals'], cols: ['Guarantee', 'Trade credit', 'Old for new'] },
  { a: 'Ashtavinayak Tours', b: 'Panchvati Tours', A: 'Ashtavinayak', B: 'Panchvati', unit: 'bookings a week', rows: ['Early offer', 'Better hotels', 'Night coaches', 'Home pick-up'], cols: ['Group price', 'Free meals', 'Online guide'] },
  { a: 'Shephali Sarees', b: 'Madhavi Sarees', A: 'Shephali', B: 'Madhavi', unit: 'sarees a day', rows: ['Festival sale', 'New designs', 'Home visits', 'Longer hours'], cols: ['Gift box', 'Tailor service', 'Exchange'] },
] as const;

function buildPair(rng: Rng): DeskSheet | null {
  const p = rng.pick(PAIRS);
  const m = drawGame(rng, 4, 3, -9, 24);
  const [lows, highs] = [rowLows(m), columnHighs(m)];
  if (saddles(m).length !== 1) return null;
  const v = maximin(m);
  const s = at(saddles(m), 0);
  const tops = m.map((r) => Math.max(...r));
  const bold = best(tops, Math.max);
  const got = at(at(m, bold), s.col);
  if (v < 3 || bold === s.row || got < 1 || got >= v || tops.filter((x) => x === at(tops, bold)).length > 1) return null;
  if (at(m, s.row).filter((x) => x === v).length > 1 || new Set([v, got, v - got]).size < 3) return null;
  const side: Side = { rows: p.rows, cols: p.cols, head: `Plan of ${p.A}`, caption: `Gain of ${p.A} (rows) from ${p.B} (columns), in ${p.unit}` };
  const [R, C, X] = [at(p.rows, s.row), at(p.cols, s.col), at(p.rows, bold)];
  return {
    prompt: {
      text: `${p.a} and ${p.b} compete in one town. The table shows what **${p.A}** gains from ${p.B}, in ${p.unit}. A minus sign is a loss to ${p.A}.\n\n(a) Find the maximin of ${p.A} and the minimax of ${p.B}. Say in one line each what these figures mean.\n(b) Which plans do the two firms choose, and what is the value of the game? Is the game fair?\n(c) The sales head of ${p.A} wants the plan “${X}”, as it can bring ${at(tops, bold)}. What does ${p.A} get by it if ${p.B} keeps to its best plan, and how much less is this than the value?\n(d) What stands in the table of ${p.B}, written with its own plans in the rows and its own gains in the cells, for the pair of part (b)?`,
      tables: [gameTable(side, m)],
    },
    conventions: [RULES],
    checkpoints: [
      plainCheck('maximin', `Maximin of ${p.A}`, v, 'Take the lowest figure of each row, then the highest of these.'),
      plainCheck('minimax', `Minimax of ${p.B}`, minimax(m), 'Take the highest figure of each column, then the lowest of these.'),
      plainCheck('value', `Value of the game for ${p.A}`, v, 'It is the figure in which maximin and minimax meet.', (own) => own.maximin ?? 0),
      plainCheck('bold', `Gain of ${p.A} with “${X}” against the best plan of ${p.B}`, got, 'Stay in the best column of the rival and go to the other row.'),
      plainCheck('less', 'Shortfall against the value', v - got, 'Value less the gain with the other plan.', (own) => (own.value ?? 0) - (own.bold ?? 0)),
    ],
    answer: [
      { text: '**(a) Maximin and minimax**', tables: [solvedTable(side, m)] },
      { text: `Maximin = highest of the row lows = **${sg(v)}**. ${p.A} can be sure of this gain, whatever ${p.B} does.\nMinimax = lowest of the column highs = **${sg(at(highs, s.col))}**. ${p.B} never loses more than this with its best plan.` },
      { text: `**(b) Best plans and value**\nMaximin and minimax are equal, so there is a saddle point: **${R}** for ${p.A} and **${C}** for ${p.B}. The value of the game is **${sg(v)}** for ${p.A}, and −${v} for ${p.B}.\nThe game is not fair, as its value is not nil. It favours ${p.A}.` },
      { text: `**(c) The plan “${X}”**\n${at(tops, bold)} would come only against ${at(p.cols, best(at(m, bold), Math.max))}. If ${p.B} stays with ${C}, ${p.A} gets **${got}**. This is ${v} − ${got} = **${v - got}** less than the value. The row promises no more than its low, ${sg(at(lows, bold))}.` },
      { text: `**(d) The table of ${p.B}**\nIn the row “${C}” and the column “${R}” stands **−${v}**. Rows and columns change places, and the sign turns round.` },
    ],
    guide: [
      step(1, 'Lowest figure of every row'),
      step(1, 'Highest figure of every column'),
      step(1, `Maximin ${sg(v)} and minimax ${sg(v)}, each with its meaning`),
      step(1, `Saddle point at ${R} against ${C}`),
      step(1, `Value ${sg(v)}, and not fair as it is not nil`),
      step(1, `Gain of ${got} with “${X}”, ${v - got} less than the value`),
      step(1, `−${v} in the table of ${p.B}, with rows and columns exchanged`),
    ],
    watch: [
      'The columns belong to the side that pays. Look for its highest figures, not for the lowest.',
      'A saddle point must pass two tests: lowest of its row and highest of its column.',
      'Say for whom the value is counted. The same game has the opposite value for the other firm.',
    ],
  };
}
function verifyPair(s: DeskSheet): boolean {
  const m = readTable(s);
  const hits = m.flatMap((r) => r.flatMap((v, j) => (r.every((x) => x >= v) && m.every((x) => at(x, j) <= v) ? [{ v, j }] : [])));
  if (hits.length !== 1) return false;
  const { v, j } = at(hits, 0);
  const top = grab(s, /can bring (\d+)/);
  const got = at(at(m.filter((r) => r.includes(top)), 0), j);
  return agrees(s, { maximin: v, minimax: v, value: v, bold: got, less: v - got });
}
export const pairUnit = unitOf(1, 'One table, two rivals', 'Lows and highs, the saddle point, the price of a bold plan, and the table of the other side', { build: drawUntil(buildPair), verify: verifyPair });

// ---------------------------------------------------------------- d3: dominance

const LARGE = [
  { a: 'Hemkund Batteries', b: 'Amarkant Batteries', A: 'Hemkund', B: 'Amarkant', rows: ['Price cut', 'Two-year guarantee', 'Dealer trips', 'Truck adverts'], cols: ['Quick service', 'Easy credit', 'Free charger', 'Price cut'] },
  { a: 'Nandini Ghee', b: 'Kapila Ghee', A: 'Nandini', B: 'Kapila', rows: ['Small packs', 'Price cut', 'Village fairs', 'Radio plays'], cols: ['Glass jars', 'Shop bonus', 'Price cut', 'Festival gifts'] },
  { a: 'Saptarshi Cement', b: 'Vindhya Ridge Cement', A: 'Saptarshi', B: 'Vindhya Ridge', rows: ['Mason clubs', 'Price cut', 'Longer credit', 'Wall adverts'], cols: ['Free transport', 'Site advice', 'Price cut', 'Dealer bonus'] },
] as const;

/**
 * A saddle point that single lines alone do not lay bare: `top` holds it in the first place, `left` and `below` each
 * have one place higher and one lower, so no line falls until `below` is struck out by the average of `top` and `right`.
 */
function layered(rng: Rng): number[][] {
  const v = rng.int(5, 10);
  const top = [v, v + rng.int(1, 4), v + rng.int(1, 4)] as const;
  const c = v - rng.int(1, 6);
  const left = [c, v + rng.int(5, 13), c - rng.int(1, 6)];
  const a = v - rng.int(2, 8);
  const right = [a, a + rng.int(1, 8), v + rng.int(8, 14)] as const;
  const half = top.map((x, n) => Math.floor((x + at(right, n)) / 2));
  const d = at(half, 0) - rng.int(0, 1);
  const below = [d, Math.min(at(half, 1), d - rng.int(1, 5)), at(half, 2) - rng.int(0, 1)];
  const near = rng.int(0, 2);
  const lines = rng.shuffle([top, left, right, below].map((r) => [...r, at(r, near) + rng.int(1, 5)]));
  const order = rng.shuffle([0, 1, 2, 3]);
  const m = lines.map((r) => order.map((k) => at(r, k)));
  // For the columns, the same picture with the signs turned round.
  return rng.bool(0.5) ? m : m.map((_, n) => m.map((r) => 16 - at(r, n)));
}
function buildDominance(rng: Rng): DeskSheet | null {
  const p = rng.pick(LARGE);
  const m = layered(rng);
  if (m.flat().some((v) => v < -9 || v > 24)) return null;
  if (saddles(m).length !== 1 || m.some((r) => new Set(r).size < 4) || [0, 1, 2, 3].some((c) => new Set(m.map((r) => r[c])).size < 4)) return null;
  const x = reduceGame(m, true);
  const halves = x.cuts.filter((c) => c.by.length === 2);
  if (x.rows.length > 1 || x.cols.length > 1 || halves.length !== 1) return null;
  const v = maximin(m);
  const cost = rng.int(1, 6);
  const [year, net] = [4 * v, 4 * (v - cost)];
  if (v < 4 || cost >= v || new Set([v, year, net]).size < 3) return null;
  const side: Side = { rows: p.rows, cols: p.cols, head: `Plan of ${p.A}`, caption: `Gain of ${p.A} (rows) from ${p.B} (columns), in ₹ lakh a quarter` };
  let [rows, cols] = [[0, 1, 2, 3], [0, 1, 2, 3]];
  const lines = x.cuts.map((c: Cut, k) => {
    const across = c.line === 'row' ? cols : rows;
    const list = c.line === 'row' ? p.rows : p.cols;
    const line = (i: number) => across.map((o) => (c.line === 'row' ? at(at(m, i), o) : at(at(m, o), i)));
    const shown = c.by.length === 1 ? line(at(c.by, 0)) : line(at(c.by, 0)).map((n, q) => (n + at(line(at(c.by, 1)), q)) / 2);
    if (c.line === 'row') rows = rows.filter((r) => r !== c.index);
    else cols = cols.filter((r) => r !== c.index);
    const who = c.by.length === 1 ? at(list, at(c.by, 0)) : `the average of ${at(list, at(c.by, 0))} and ${at(list, at(c.by, 1))}`;
    const one = across.length === 1;
    return `${k + 1}. ${c.line === 'row' ? 'Row' : 'Column'} **${at(list, c.index)}** (${line(c.index).map(sg).join(', ')}) goes: ${who} (${shown.map(sg).join(', ')}) is ${c.line === 'row' ? 'higher or equal' : 'lower or equal'} ${one ? `in the one ${c.line === 'row' ? 'column' : 'row'} left` : `in each ${c.line === 'row' ? 'column' : 'row'} left`}.`;
  });
  const [R, C] = [at(p.rows, at(x.rows, 0)), at(p.cols, at(x.cols, 0))];
  return {
    prompt: {
      text: `${p.a} and ${p.b} fight for the same dealers. The table shows the contribution that **${p.A}** gains from ${p.B} in a quarter, in ₹ lakh. A minus sign is a loss to ${p.A}.\n\n(a) Reduce the table by dominance as far as it goes. Give the reason for each line that you strike out. Use the average of two lines where no single line is enough.\n(b) Name the best plan of each firm and the value of the game. Check it by maximin and minimax in the full table.\n(c) Both firms use these plans for four quarters. The plan costs ${p.A} ₹ ${cost} lakh a quarter, which is not in the table. What does ${p.A} gain in the year before and after this cost?`,
      tables: [gameTable(side, m)],
    },
    conventions: [RULES, 'Another order of striking out lines is also right if each step has its reason.'],
    checkpoints: [
      plainCheck('maximin', `Maximin of ${p.A} in the full table (₹ lakh)`, v, 'The highest of the four row lows.'),
      plainCheck('minimax', `Minimax of ${p.B} in the full table (₹ lakh)`, v, 'The lowest of the four column highs.'),
      plainCheck('year', 'Gain of four quarters before the cost (₹ lakh)', year, 'Four times the value.', (own) => 4 * (own.maximin ?? 0)),
      plainCheck('net', 'Gain of four quarters after the cost (₹ lakh)', net, 'Take off the cost of all four quarters.', (own) => (own.year ?? 0) - 4 * cost),
    ],
    answer: [
      { text: `**(a) Dominance**\n${p.A} wants high figures, so a lower row goes. ${p.B} pays the figures, so a higher column goes.\n${lines.join('\n')}` },
      { text: `**(b) Best plans and value**\nOne cell is left: **${R}** for ${p.A} against **${C}** for ${p.B}. The value of the game is **${sg(v)}**, in ₹ lakh a quarter for ${p.A}.\nCheck in the full table:`, tables: [solvedTable(side, m)] },
      { text: `Maximin = minimax = ${sg(v)}, at the same cell. Dominance has not changed the value.` },
      { text: `**(c) Four quarters**\nBefore the cost: 4 × ₹ ${v} lakh = **₹ ${year} lakh**\nAfter the cost: ₹ ${year} lakh − 4 × ₹ ${cost} lakh = **₹ ${net} lakh**\nThe best plan is the same with and without the cost only if every plan of ${p.A} costs about the same. If not, the cost of each plan must first be taken off its row.` },
    ],
    guide: [
      step(1, 'Right direction: lower rows go, higher columns go'),
      step(1, 'Lines struck out by a single better line, with reasons'),
      step(1, `Line struck out by an average: ${at((at(halves, 0).line === 'row' ? p.rows : p.cols), at(halves, 0).index)}`),
      step(1, 'Goes on after each step until one cell is left'),
      step(1, `Best plans ${R} and ${C}, value ${sg(v)}`),
      step(1, 'Check by row lows and column highs of the full table'),
      step(1, `₹ ${year} lakh before and ₹ ${net} lakh after the cost of four quarters`),
    ],
    watch: [
      'Compare only the cells that are still in the table. Struck-out lines no longer count.',
      'An average must be as good in every place. Better in most places is not enough.',
      'With columns, the lower line is the better one.',
    ],
  };
}
function verifyDominance(s: DeskSheet): boolean {
  const m = readTable(s);
  const stays = m.flatMap((r) => r.filter((v, j) => r.every((x) => x >= v) && m.every((x) => at(x, j) <= v)));
  const [v, cost] = [at(stays, 0), grab(s, /costs .+? ₹ (\d+) lakh/)];
  return stays.length === 1 && agrees(s, { maximin: v, minimax: v, year: 4 * v, net: 4 * v - 4 * cost });
}
export const dominanceUnit = unitOf(3, 'A larger table made small', 'Lines struck out with reasons, one of them by an average, the check, and the gain of a year', { build: drawUntil(buildDominance, 1500), verify: verifyDominance });
