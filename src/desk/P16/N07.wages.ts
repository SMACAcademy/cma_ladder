/** N07.d4: a table of costs read the wrong way. The side in the rows pays, so its rule is minimax; the slip is priced for a year. */
import { columnHighs, otherSide, rowLows, type PayOffs } from '@/engine/operations/games';
import { drawGame } from '@/generators/N/N07.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, drawUntil, grab, plainCheck, readTable, rupeeCheck, type Side } from './N07.kit';

const best = (xs: readonly number[], f: (...x: number[]) => number) => xs.indexOf(f(...xs));
const highs = (m: PayOffs) => m.map((r) => Math.max(...r));
const lowsOfColumns = (m: PayOffs) => at(m, 0).map((_, c) => Math.min(...m.map((r) => at(r, c))));

const TALKS = [
  { firm: 'Kaveripattinam Spinners', staff: 'spinners', offers: ['Flat rise', 'Rise by grade', 'Output bonus'], moves: ['Strike notice', 'Go-slow', 'Talks with the labour office'], beyond: (o: string) => `“${o}” should be explained in the works before the talks. A plan that the workers find unfair can cost more through slow work than any table shows.` },
  { firm: 'Shringar Garments', staff: 'tailors', offers: ['Attendance pay', 'Flat rise', 'Rise in two steps'], moves: ['Overtime ban', 'Strike notice', 'Petition'], beyond: (o: string) => `Before “${o}” is signed, the firm should ask whether good tailors would leave for other works. The loss of trained people is not in the table.` },
  { firm: 'Dakshin Foundry', staff: 'moulders', offers: ['Heat allowance', 'Flat rise', 'Output bonus'], moves: ['Work to rule', 'Strike notice', 'Court case'], beyond: (o: string) => `The agreement on “${o}” should also settle the safety gear and the breaks from the heat. Money alone does not make the furnace floor safe, and one accident can cost more than any figure of the table.` },
  { firm: 'Ratnagarbha Mines', staff: 'miners', offers: ['Shift allowance', 'Housing pay', 'Flat rise'], moves: ['Strike notice', 'Go-slow', 'March to the capital'], beyond: (o: string) => `“${o}” should run for several years. Peace in the pits is worth more than a small gain in one round of talks.` },
] as const;

function buildWages(rng: Rng): DeskSheet | null {
  const k = rng.pick(TALKS);
  const m = drawGame(rng, 3, 3, 6, 48);
  const [tops, lows] = [highs(m), rowLows(m)];
  const [i, slip] = [best(tops, Math.min), best(lows, Math.max)];
  const v = at(tops, i);
  // The union's best column holds the same figure, so both sides have a single best choice.
  if (Math.max(...lowsOfColumns(m)) !== v || i === slip || m.flat().filter((x) => x === v).length > 1 || tops.filter((x) => x === v).length > 1 || lows.filter((x) => x === at(lows, slip)).length > 1) return null;
  const j = best(lowsOfColumns(m), Math.max);
  const [bad, workers, days] = [at(at(m, slip), j), rng.step(200, 900, 50), rng.pick([280, 300])];
  const more = bad - v;
  const year = more * workers * days;
  if (more < 3 || new Set([v, bad, more, at(tops, slip)]).size < 4) return null;
  const side: Side = { rows: k.offers, cols: k.moves, head: 'Offer of the firm', caption: `Extra cost to ${k.firm}, in ₹ per worker per day` };
  const turned = otherSide(m).map((r) => r.map((x) => 0 - x));
  const [R, C, S] = [at(k.offers, i), at(k.moves, j), at(k.offers, slip)];
  return {
    prompt: {
      text: `${k.firm} and the union of its ${num(workers)} ${k.staff} are to settle a new wage. The table shows the **extra cost to the firm**, in ₹ per worker per day. The firm chooses the row, the union the column. What the firm pays, the workers get.\n\nAn accountant takes the lowest figure of each row and advises the row in which it is highest: “${S}”.\n\n(a) What is wrong with this advice? Which rule does each side need here?\n(b) Turn the table round, so that the side which collects stands in the rows. Find the best choice of both sides and the value of the game.\n(c) The union keeps to its best choice. What does the accountant’s advice cost the firm, per worker per day and for a year of ${days} days?\n(d) Advise the firm. Name one point that the table leaves out.`,
      tables: [{ caption: side.caption, head: [side.head, ...k.moves], rows: m.map((r, n) => [at(k.offers, n), ...r.map(String)]) }],
    },
    conventions: ['Both sides know the table and choose at the same time.', 'The year is counted for all workers on each of the days given.'],
    checkpoints: [
      plainCheck('value', 'Value of the game (₹ per worker per day)', v, 'With the union in the rows: the highest of its row lows, and the lowest of the column highs.'),
      plainCheck('slip', `Cost of “${S}” against the best choice of the union (₹ per worker per day)`, bad, 'Stay with the best choice of the union and read the cost of the other offer.'),
      plainCheck('more', 'Extra cost through the advice (₹ per worker per day)', more, 'Cost of the advised offer less the value.', (own) => (own.slip ?? 0) - (own.value ?? 0)),
      rupeeCheck('year', 'Extra cost for the year', year, 'Per worker and day, times workers, times days.', (own) => (own.more ?? 0) * workers * days, 0),
    ],
    answer: [
      { text: `**(a) The wrong rule**\nThe accountant used maximin on the rows. This rule is for the side that **collects** the figures. Here the rows **pay** them. The worst case of an offer is its highest cost, not its lowest.\nThe firm needs **minimax**: the lowest of the highest costs. The union needs **maximin**: the highest of its lowest gains.` },
      {
        text: '**(b) The table turned round**\nThe union now stands in the rows. The figures keep their sign, as a cost to the firm is a gain to the workers.',
        tables: [{ caption: 'Gain of the workers, in ₹ per worker per day', head: ['Move of the union', ...k.offers, 'Row low'], rows: [...turned.map((r, n) => [at(k.moves, n), ...r.map(String), `**${at(rowLows(turned), n)}**`]), ['Column high', ...columnHighs(turned).map((x) => `**${x}**`), '']] }],
      },
      { text: `Maximin of the union = minimax of the firm = **${v}**. The saddle point is **${C}** for the union against **${R}** for the firm. The value of the game is ₹ ${v} per worker per day, paid by the firm.` },
      { text: `**(c) Cost of the advice**\n“${S}” against ${C}: ₹ ${bad}. Extra cost: ${bad} − ${v} = **₹ ${more}** per worker per day.\nFor the year: ₹ ${more} × ${num(workers)} × ${days} = **${inr(year)}**.` },
      { text: `**(d) Advice**\nThe firm should offer **${R}**. Then it never pays more than ₹ ${v}, whatever the union does. With “${S}” it may pay up to ₹ ${at(tops, slip)}.\nWhat the table leaves out: ${k.beyond(R)}` },
    ],
    guide: [
      step(1, 'Maximin on the rows is wrong, as the rows pay'),
      step(1, 'Minimax for the firm and maximin for the union'),
      step(1, 'Table turned round, with the union in the rows and the signs kept'),
      step(1, `Best choices ${R} and ${C}, with a value of ₹ ${v}`),
      step(1, `Advised offer costs ₹ ${bad}, that is ₹ ${more} more per worker per day`),
      step(1, `Extra cost for the year: ${inr(year)}`),
      step(1, `Advises ${R}, with one point beyond the table`),
    ],
    watch: [
      'First ask who gets the figures. The place in the table does not decide the rule.',
      'When a table of costs is turned into a table of the other side’s gains, rows and columns change places but the signs stay.',
      'A low cost in one cell is no comfort. The other side will not choose that cell.',
    ],
  };
}
function verifyWages(s: DeskSheet): boolean {
  const m = readTable(s);
  const cells = m.flatMap((r, i) => r.map((v, j) => ({ v, i, j })));
  // Neither side can improve: the firm finds nothing lower in the column, the union nothing higher in the row.
  const rest = cells.filter(({ v, i, j }) => m.every((r) => at(r, j) >= v) && at(m, i).every((x) => x <= v));
  const [workers, days] = [grab(s, /union of its ([\d,]+)/), grab(s, /year of (\d+) days/)];
  const row = (s.prompt.tables?.[0]?.rows ?? []).findIndex((r) => s.prompt.text.includes(`in which it is highest: “${r[0]}”`));
  const one = rest[0];
  if (!one || rest.length !== 1 || row < 0) return false;
  const bad = at(at(m, row), one.j);
  return agrees(s, { value: one.v, slip: bad, more: bad - one.v, year: (bad - one.v) * workers * days });
}
export const wagesUnit = unitsFor('N07')(4, 'A wage table read the wrong way', 'The right rule for the side that pays, the table turned round, the price of the mistake, and advice', { build: drawUntil(buildWages, 1500), verify: verifyWages });
