/** N08.d1: two by two by odds, both plans, the test of the answer, and what a mix is worth in a season. */
import { columnHighs, maximin, minimax, rowLows } from '@/engine/operations/games';
import { br, drawTwo, num as n, pct, val, whole } from '@/generators/N/N08.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, step, unitsFor } from './kit';
import { RULES, at, drawUntil, gameTable, grab, plainCheck, readTable, rupeeCheck, sg, type Side } from './N07.kit';

const PAIRS = [
  { a: 'Malhar Food Trucks', b: 'Deepak Food Trucks', A: 'Malhar', B: 'Deepak', where: 'Each evening, each firm sends its truck to one place.', rows: ['Lake side', 'Bus stand'], cols: ['Cricket ground', 'Night market'], play: 'evening' },
  { a: 'Phulwari Flowers', b: 'Bageecha Flowers', A: 'Phulwari', B: 'Bageecha', where: 'Each market day, each firm puts one offer on its boards.', rows: ['Cheap garlands', 'Free vase'], cols: ['Large bunches', 'Home delivery'], play: 'market day' },
  { a: 'Nataraja Films', b: 'Chandrika Films', A: 'Nataraja', B: 'Chandrika', where: 'Each Friday, each hall shows either a new film or an old favourite.', rows: ['New film', 'Old favourite'], cols: ['Comedy', 'Family drama'], play: 'Friday' },
  { a: 'Taal Music Shop', b: 'Sargam Music Shop', A: 'Taal', B: 'Sargam', where: 'Each Saturday, each shop holds one event.', rows: ['Free lesson', 'Repair day'], cols: ['Small concert', 'Old for new'], play: 'Saturday' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const p = rng.pick(PAIRS);
  const plays = rng.pick([20, 40, 50, 60]);
  const g = drawTwo(rng, -4, 18, (x) => maximin(x.m) > 0 && x.s.rows.every((f) => whole(n(f) * plays)));
  if (!g) return null;
  const { m, s } = g;
  const [[a, b], [c, d]] = m as [[number, number], [number, number]];
  const [low, high, v] = [maximin(m), minimax(m), n(s.value)];
  const [p1, p2, q1, q2] = [...s.rows, ...s.cols] as [typeof s.value, typeof s.value, typeof s.value, typeof s.value];
  const [first, value, season] = [Math.round(n(p1) * plays), Math.round(v * 1000), Math.round(v * 1000) * plays];
  const more = season - low * 1000 * plays;
  const good = rowLows(m).indexOf(low);
  const side: Side = { rows: p.rows, cols: p.cols, head: `Choice of ${p.A}`, caption: `Gain of ${p.A} (rows) from ${p.B} (columns), in ₹ thousand of contribution` };
  if (new Set([low, high, first, value, season, more]).size < 6) return null;
  const w = (f: typeof s.value, x: number) => `${pct(f)} × ${br(x)}`;
  return {
    prompt: {
      text: `${p.a} and ${p.b} serve the same town. ${p.where} The table shows the contribution that **${p.A}** gains from ${p.B} by each pair of choices, in ₹ thousand.\n\n(a) Show that no fixed choice will do for either firm.\n(b) Find the best shares of both firms by the method of odds.\n(c) Find the value of the game. Test your answer against each choice of ${p.B}, and against each choice of ${p.A}.\n(d) A season has ${plays} plays. How often should ${p.A} take “${at(p.rows, 0)}”, and how should it pick the days?\n(e) How much more contribution can ${p.A} expect in a season than with its best fixed choice, if ${p.B} finds the best answer to that choice?`,
      tables: [gameTable(side, m)],
    },
    conventions: [RULES],
    checkpoints: [
      plainCheck('low', `Maximin of ${p.A} (₹ thousand)`, low, 'The higher of the two row lows.'),
      plainCheck('high', `Minimax of ${p.B} (₹ thousand)`, high, 'The lower of the two column highs.'),
      plainCheck('first', `Plays with “${at(p.rows, 0)}” in the season`, first, 'The odds of a row are the difference in the other row. Take its share of all plays.'),
      rupeeCheck('value', 'Value of the game for one play', value, 'Weigh one column with the shares of the rows. The table is in ₹ thousand.', (own) => ((own.first ?? 0) * a + (plays - (own.first ?? 0)) * c) * (1000 / plays)),
      rupeeCheck('season', 'Expected contribution of the season', season, 'Value of one play times the number of plays.', (own) => (own.value ?? 0) * plays),
      rupeeCheck('more', 'Gain against the best fixed choice', more, 'The best fixed choice is sure of the maximin only, in each play.', (own) => (own.season ?? 0) - (own.low ?? 0) * 1000 * plays),
    ],
    answer: [
      { text: `**(a) No saddle point**\nRow lows: ${rowLows(m).map(sg).join(' and ')}, so the maximin is **${low}**.\nColumn highs: ${columnHighs(m).map(sg).join(' and ')}, so the minimax is **${high}**.\nThe two differ. Any fixed choice can be answered by the other firm, so both must mix.` },
      {
        text: '**(b) Shares by the method of odds**\nThe odds of a line are the difference between the two figures of the other line.',
        tables: [{ head: ['Choice', 'Odds', 'Share'], rows: [[`${p.A}: ${at(p.rows, 0)}`, `${sg(Math.max(c, d))} − ${br(Math.min(c, d))} = ${Math.abs(c - d)}`, `**${pct(p1)}**`], [`${p.A}: ${at(p.rows, 1)}`, `${sg(Math.max(a, b))} − ${br(Math.min(a, b))} = ${Math.abs(a - b)}`, `**${pct(p2)}**`], [`${p.B}: ${at(p.cols, 0)}`, `${sg(Math.max(b, d))} − ${br(Math.min(b, d))} = ${Math.abs(b - d)}`, `**${pct(q1)}**`], [`${p.B}: ${at(p.cols, 1)}`, `${sg(Math.max(a, c))} − ${br(Math.min(a, c))} = ${Math.abs(a - c)}`, `**${pct(q2)}**`]] }],
      },
      { text: `**(c) Value and test**\nAgainst ${at(p.cols, 0)}: ${w(p1, a)} + ${w(p2, c)} = ${val(v)}\nAgainst ${at(p.cols, 1)}: ${w(p1, b)} + ${w(p2, d)} = ${val(v)}\n${at(p.rows, 0)} against the mix of ${p.B}: ${w(q1, a)} + ${w(q2, b)} = ${val(v)}\n${at(p.rows, 1)} against the mix of ${p.B}: ${w(q1, c)} + ${w(q2, d)} = ${val(v)}\nAll four are equal, so neither firm can do better. The value is **${inr(value)}** a play for ${p.A}. It lies between ₹ ${low} thousand and ₹ ${high} thousand.` },
      { text: `**(d) Plan for the season**\n${at(p.rows, 0)}: ${pct(p1)} × ${plays} = **${first}** ${first === 1 ? 'play' : 'plays'}. ${at(p.rows, 1)}: ${plays - first} ${plays - first === 1 ? 'play' : 'plays'}.\nThis is an average and not a quota. The choice of each ${p.play} is drawn by chance, for example from a box with ${first} and ${plays - first} ${plays - first === 1 ? 'slip' : 'slips'} of paper, and each slip goes back after the draw. A fixed order would be seen through. If the slips stayed out, ${p.B} could count what is left.` },
      { text: `**(e) Worth of the mix**\nWith the mix: ${plays} × ${inr(value)} = **${inr(season)}**\nAlways ${at(p.rows, good)}, with the best answer of ${p.B}: ${plays} × ${inr(low * 1000)} = ${inr(low * 1000 * plays)}\nThe mix brings **${inr(more)}** more. This is an expected figure. One season may bring more or less.` },
    ],
    guide: [
      step(1, `Maximin ${low} and minimax ${high}, so no saddle point`),
      step(1, `Odds and shares of ${p.A}: ${pct(p1)} and ${pct(p2)}`),
      step(1, `Odds and shares of ${p.B}: ${pct(q1)} and ${pct(q2)}`),
      step(1, `Value of ${inr(value)} a play`),
      step(1, 'Test against each choice of both firms'),
      step(1, `${first} ${first === 1 ? 'play' : 'plays'}, drawn by chance and in no fixed order`),
      step(1, `${inr(more)} more than with the best fixed choice`),
    ],
    watch: [
      'The odds change places. The difference in the first row belongs to the second row.',
      'Look for a saddle point first. With one, the odds would be wrong.',
      'The test costs two lines and shows at once whether the shares were exchanged.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const m = readTable(s);
  const plays = grab(s, /season has (\d+) plays/);
  // Try each number of plays with the first choice: the best one has the highest sure total.
  const totals = Array.from({ length: plays + 1 }, (_, k) => Math.min(...[0, 1].map((c) => k * at(at(m, 0), c) + (plays - k) * at(at(m, 1), c))));
  const top = Math.max(...totals);
  const low = Math.max(...m.map((r) => Math.min(...r)));
  const high = Math.min(...[0, 1].map((c) => Math.max(...m.map((r) => at(r, c)))));
  return agrees(s, { low, high, first: totals.indexOf(top), value: (top * 1000) / plays, season: top * 1000, more: (top - low * plays) * 1000 });
}
export const seasonUnit = unitsFor('N08')(1, 'Two choices each, and no fixed plan', 'The odds of both firms, the value with its test, the plan of a season, and the worth of mixing', { build: drawUntil(build), verify });
