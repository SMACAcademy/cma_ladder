/** N08.d2: a whole question. A wage dispute with the paying side in the rows, turned round, cut down by dominance and solved by odds. */
import { columnHighs, otherSide, part, reduceGame, rowLows, saddles, solveTwo, type PayOffs } from '@/engine/operations/games';
import { drawGame, noTies } from '@/generators/N/N07.shared';
import { neat, num as n, val } from '@/generators/N/N08.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, drawUntil, grab, plainCheck, readTable, rupeeCheck } from './N07.kit';

const TALKS = [
  { firm: 'Alaknanda Paper Mills', staff: 'workers', offers: ['Flat rise', 'Output bonus', 'Shift pay', 'Rise in steps'], moves: ['Strike notice', 'Go-slow', 'Overtime ban', 'Petition'], keep: 'Good paper needs careful hands. Sour relations after the talks could raise waste.' },
  { firm: 'Indrayani Glass Works', staff: 'furnace hands', offers: ['Heat allowance', 'Flat rise', 'Profit share', 'Longer leave'], moves: ['Go-slow', 'Strike notice', 'Work to rule', 'Open letter'], keep: 'A furnace cannot be stopped at will. A long dispute would cost more than the wage.' },
  { firm: 'Bhagirathi Dock Services', staff: 'dock hands', offers: ['Night pay', 'Flat rise', 'Ton bonus', 'Free meals'], moves: ['Overtime ban', 'Strike notice', 'Go-slow', 'March'], keep: 'Ships go to another port if they wait too long, and some will not come back.' },
  { firm: 'Narmada Valley Sugar', staff: 'crushers', offers: ['Season bonus', 'Flat rise', 'Housing pay', 'Rise by grade'], moves: ['Strike notice', 'Petition', 'Overtime ban', 'Go-slow'], keep: 'Cane dries out within days. Peace during the crushing season has a value of its own.' },
] as const;

/** From the firm's table (rows pay): the union's table, the lines that stay, and the mixes. */
function solved(m: PayOffs) {
  const turned = otherSide(m).map((r) => r.map((x) => 0 - x));
  const cut = reduceGame(turned);
  if (cut.rows.length !== 2 || cut.cols.length !== 2 || cut.cuts.length !== 4) return null;
  const small = part(turned, cut.rows, cut.cols);
  if (saddles(small).length > 0) return null;
  return { turned, cut, small, s: solveTwo(small) };
}

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(TALKS);
  const m = drawGame(rng, 4, 4, 5, 45);
  if (!noTies(m)) return null;
  const x = solved(m);
  if (!x || !neat(x.s) || n(at(x.s.rows, 0)) === 0.5 || n(at(x.s.cols, 0)) === 0.5) return null;
  const { turned, cut, small, s } = x;
  const [workers, days] = [rng.step(200, 900, 50), rng.pick([280, 300])];
  const v = n(s.value);
  const [low, high] = [Math.max(...rowLows(turned)), Math.min(...columnHighs(turned))];
  const paise = Math.round(v * 100);
  const [year, fixed] = [(paise * workers * days) / 100, high * workers * days];
  const share = Math.round(n(at(s.cols, 0)) * 100);
  const union = Math.round(n(at(s.rows, 0)) * 100);
  if (fixed - year < 100000 || new Set([low, high, share, union]).size < 4 || union + share === 100) return null;
  const [U1, U2] = cut.rows.map((i) => at(k.moves, i)) as [string, string];
  const [F1, F2] = cut.cols.map((i) => at(k.offers, i)) as [string, string];
  let [rows, cols] = [[0, 1, 2, 3], [0, 1, 2, 3]];
  const lines = cut.cuts.map((c, q) => {
    const row = c.line === 'row';
    const across = row ? cols : rows;
    const list = row ? k.moves : k.offers;
    const line = (i: number) => across.map((o) => (row ? at(at(turned, i), o) : at(at(turned, o), i))).join(', ');
    if (row) rows = rows.filter((r) => r !== c.index);
    else cols = cols.filter((r) => r !== c.index);
    return `${q + 1}. ${row ? 'Move of the union' : 'Offer of the firm'} **${at(list, c.index)}** (${line(c.index)}) goes, as **${at(list, at(c.by, 0))}** (${line(at(c.by, 0))}) is ${row ? 'higher' : 'lower'} in each place.`;
  });
  const [[a, b], [c, d]] = small as [[number, number], [number, number]];
  const fixedOffer = at(k.offers, columnHighs(turned).indexOf(high));
  return {
    prompt: {
      text: `${k.firm} is in talks with the union of its ${num(workers)} ${k.staff}. The accounts office has worked out what the settlement would cost for each pair of offer and move. The table shows this **extra cost to the firm**, in ₹ per worker per day. What the firm pays, the workers get. The firm chooses the row, the union the column.\n\n(a) Write the table so that the side which collects stands in the rows. Say why this helps.\n(b) Show that there is no saddle point.\n(c) Reduce the table by dominance, with the reason for each step.\n(d) Find the best shares of both sides and the value of the game. Give the shares for all four choices of each side.\n(e) What does the settlement cost the firm in a year of ${days} days, on average? How much less is this than with the best fixed offer, if the union finds the best answer to that offer?\n(f) The managing director says: “We negotiate once only. Shares are of no use to us.” Advise the firm in a few sentences.`,
      tables: [{ caption: `Extra cost to ${k.firm}, in ₹ per worker per day`, head: ['Offer of the firm', ...k.moves], rows: m.map((r, i) => [at(k.offers, i), ...r.map(String)]) }],
    },
    conventions: ['Both sides know the table, choose at the same time and do not talk about their choice.', 'The year is counted for all workers on each of the days given.'],
    checkpoints: [
      plainCheck('low', 'Maximin of the union (₹ per worker per day)', low, 'With the union in the rows: the highest of the four row lows.'),
      plainCheck('high', 'Minimax of the firm (₹ per worker per day)', high, 'With the firm in the columns: the lowest of the four column highs.'),
      plainCheck('union', `Share of the move “${U1}” in per cent`, union, 'The odds of a row are the difference in the other row of the small table.'),
      plainCheck('share', `Share of the offer “${F1}” in per cent`, share, 'The odds of a column are the difference in the other column of the small table.'),
      rupeeCheck('year', 'Average extra cost of a year', year, 'Value of the game times workers times days.', (own) => (((own.union ?? 0) * a + (100 - (own.union ?? 0)) * c) * workers * days) / 100),
      rupeeCheck('saved', 'Saving against the best fixed offer', fixed - year, 'The best fixed offer may cost the minimax on each day.', (own) => (own.high ?? 0) * workers * days - (own.year ?? 0)),
    ],
    answer: [
      { text: '**(a) Table of the union**\nRows and columns change places. The signs stay, as a cost to the firm is a gain to the workers. Now the rows collect, and all the usual rules hold: maximin for the rows, minimax for the columns.', tables: [{ caption: 'Gain of the workers, in ₹ per worker per day', head: ['Move of the union', ...k.offers, 'Row low'], rows: [...turned.map((r, i) => [at(k.moves, i), ...r.map(String), `**${at(rowLows(turned), i)}**`]), ['Column high', ...columnHighs(turned).map((q) => `**${q}**`), '—']] }] },
      { text: `**(b) No saddle point**\nMaximin of the union: **${low}**. Minimax of the firm: **${high}**. They differ, so neither side has a best fixed choice.` },
      { text: `**(c) Dominance**\nThe union strikes out lower rows, the firm higher columns.\n${lines.join('\n')}`, tables: [{ caption: 'What is left', head: ['Move of the union', F1, F2], rows: [[U1, String(a), String(b)], [U2, String(c), String(d)]] }] },
      {
        text: '**(d) Shares and value**\nThe odds of a line are the difference in the other line.',
        tables: [{ head: ['Choice', 'Odds', 'Share'], rows: [[`Union: ${U1}`, String(Math.abs(c - d)), `**${union}%**`], [`Union: ${U2}`, String(Math.abs(a - b)), `**${100 - union}%**`], [`Firm: ${F1}`, String(Math.abs(b - d)), `**${share}%**`], [`Firm: ${F2}`, String(Math.abs(a - c)), `**${100 - share}%**`], ['All other choices', '—', '0%']] }],
      },
      { text: `Value: ${union}% × ${a} + ${100 - union}% × ${c} = **₹ ${val(v)}** per worker per day.\nTest with the other column: ${union}% × ${b} + ${100 - union}% × ${d} = ₹ ${val(v)}.\nThe value lies between ₹ ${low} and ₹ ${high}, as it must.` },
      { text: `**(e) Cost of a year**\nWith the best shares: ₹ ${val(v)} × ${num(workers)} × ${days} = **${inr(year)}**\nBest fixed offer, ${fixedOffer}, at worst: ₹ ${high} × ${num(workers)} × ${days} = ${inr(fixed)}\nThe mix saves **${inr(fixed - year)}** a year on average.` },
      { text: `**(f) Advice**\nA share is also a chance. For one round of talks, the firm should draw its offer: ${F1} with a chance of ${share}% and ${F2} with ${100 - share}%. Then the union cannot prepare for a certain offer, and the expected cost is ₹ ${val(v)} and not up to ₹ ${high}. ${at(k.offers, at([0, 1, 2, 3].filter((i) => !cut.cols.includes(i)), 0))} and ${at(k.offers, at([0, 1, 2, 3].filter((i) => !cut.cols.includes(i)), 1))} should not be offered at all.\nThe director is right on one point. A single round does not bring the average but one figure of the table. If the firm cannot bear an unlucky draw, the fixed offer ${fixedOffer} limits the cost to ₹ ${high}, at a higher average.\nThe table is not everything. ${k.keep}` },
    ],
    guide: [
      step(1, 'Table with the union in the rows, signs unchanged, and the reason'),
      step(0.5, `Maximin ${low} and minimax ${high}: no saddle point`),
      step(1, 'Lines struck out in the right direction, each with its reason'),
      step(0.5, `Two by two table with ${U1} and ${U2} against ${F1} and ${F2}`),
      step(1, `Shares of the union, ${union}% and ${100 - union}%, and of the firm, ${share}% and ${100 - share}%, with 0% for the rest`),
      step(0.5, `Value of ₹ ${val(v)} per worker per day, tested on both columns`),
      step(0.5, `Yearly cost of ${inr(year)}`),
      step(0.5, `Saving of ${inr(fixed - year)} against the best fixed offer`),
      step(1, 'Advice: a share is a chance for a single round too, with the two offers named'),
      step(0.5, 'A limit of the model or a point beyond the table'),
    ],
    watch: [
      'In the table of the question the rows pay. Maximin on these rows gives a wrong answer.',
      'After a line has gone, compare again. Some lines fall only in a later round.',
      'Do not forget the choices with a share of nil. The question asks for all four.',
      'The value is per worker per day. Multiply by both the workers and the days.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const m = readTable(s);
  const x = solved(m);
  if (!x) return false;
  const [workers, days] = [grab(s, /union of its ([\d,]+)/), grab(s, /year of (\d+) days/)];
  // The firm's cost against each move, for its mix put back into all four offers: none may exceed the value.
  const share = s.checkpoints.find((c) => c.id === 'share')?.value ?? 0;
  const union = s.checkpoints.find((c) => c.id === 'union')?.value ?? 0;
  const [i, j] = x.cut.cols as [number, number];
  const [p, q] = x.cut.rows as [number, number];
  const worst = Math.max(...at(m, 0).map((_, c) => (share * at(at(m, i), c) + (100 - share) * at(at(m, j), c)) / 100));
  const least = Math.min(...m.map((r) => (union * at(r, p) + (100 - union) * at(r, q)) / 100));
  const [low, high] = [Math.max(...at(m, 0).map((_, c) => Math.min(...m.map((r) => at(r, c))))), Math.min(...m.map((r) => Math.max(...r)))];
  const year = Math.round(worst * workers * days);
  return Math.abs(worst - least) < 1e-9 && agrees(s, { low, high, union, share, year, saved: high * workers * days - year });
}
export const wagesUnit = unitsFor('N08')(2, 'A wage dispute from the table to the advice', 'The table turned round, dominance, shares of both sides, the cost of a year, and advice', { build: drawUntil(build, 4000), verify });
