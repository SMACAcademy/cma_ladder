/** N08.d3 and N08.d4: games read off a graph. Two rows against many columns, and many rows against two columns seen by the side that pays. */
import { againstColumns, againstRows, maximin, minimax } from '@/engine/operations/games';
import { br, drawLines, num as n, val } from '@/generators/N/N08.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, step, unitsFor } from './kit';
import { RULES, at, drawUntil, gameTable, grab, plainCheck, readTable, rupeeCheck, sg, type Side } from './N07.kit';

const unitOf = unitsFor('N08');
const others = (size: number, used: readonly number[]) => Array.from({ length: size }, (_, i) => i).filter((i) => !used.includes(i));
const STEPS = [0, 20, 40, 60, 80, 100];

// ---------------------------------------------------------------- d3: two rows, four columns

const FAIRS = [
  { a: 'Kalpataru Seeds', b: 'Annapurna Seeds', A: 'Kalpataru', B: 'Annapurna', rows: ['Field days', 'Price cut'], cols: ['Free soil test', 'Credit', 'Larger bags', 'Radio talks'], unit: 'week' },
  { a: 'Vihanga Kites', b: 'Akash Kites', A: 'Vihanga', B: 'Akash', rows: ['Kite contest', 'Low price'], cols: ['Free string', 'New shapes', 'School visits', 'Evening stalls'], unit: 'week' },
  { a: 'Sugandha Spices', b: 'Keshar Spices', A: 'Sugandha', B: 'Keshar', rows: ['Recipe cards', 'Small packs'], cols: ['Tins', 'Shop bonus', 'Gift boxes', 'Tasting'], unit: 'week' },
  { a: 'Padmini Bangles', b: 'Manjari Bangles', A: 'Padmini', B: 'Manjari', rows: ['Bridal sets', 'Daily deals'], cols: ['Free sizing', 'Street show', 'Old for new', 'Colour cards'], unit: 'week' },
] as const;

function buildRows(rng: Rng): DeskSheet | null {
  const p = rng.pick(FAIRS);
  const g = drawLines(rng, 4, 'rows', -4, 16, (x) => maximin(x.m) > 0 && n(at(x.s.rows, 0)) !== 0.5);
  if (!g) return null;
  const { m, s, used } = g;
  const v = n(s.value);
  const heights = againstColumns(m, s.rows).map(n);
  const [i, j] = used;
  const [low, high] = [maximin(m), minimax(m)];
  const [share, theirs, value] = [Math.round(n(at(s.rows, 0)) * 100), Math.round(n(at(s.cols, i)) * 100), Math.round(v * 1000)];
  const gone = others(4, used);
  const weeks = rng.pick([26, 52]);
  const year = value * weeks;
  if (new Set([low, high, share, theirs, value]).size < 5 || share + theirs === 100) return null;
  const line = (c: number, k: number) => (at(at(m, 0), c) * k + at(at(m, 1), c) * (100 - k)) / 100;
  const side: Side = { rows: p.rows, cols: p.cols, head: `Plan of ${p.A}`, caption: `Gain of ${p.A} (rows) from ${p.B} (columns), in ₹ thousand of contribution a week` };
  const [a, b, c, d] = [at(at(m, 0), i), at(at(m, 0), j), at(at(m, 1), i), at(at(m, 1), j)];
  return {
    prompt: {
      text: `${p.a} and ${p.b} work the same district. Each week, each firm chooses one plan. The table shows what **${p.A}** gains from ${p.B}, in ₹ thousand of contribution a week. A minus sign is a loss to ${p.A}.\n\n(a) Find maximin and minimax. What do they tell about the value?\n(b) Let the share of “${at(p.rows, 0)}” run from 0% to 100%. Give the height of the line of each plan of ${p.B} at 0%, 20%, 40%, 60%, 80% and 100%, and draw the graph.\n(c) Which edge counts for ${p.A}, and which plans of ${p.B} meet at its best point?\n(d) Find the best shares of both firms and the value of the game.\n(e) What can ${p.A} expect in ${weeks} weeks? Does it matter if ${p.B} sometimes uses one of its other two plans?`,
      tables: [gameTable(side, m)],
    },
    conventions: [RULES],
    checkpoints: [
      plainCheck('low', `Maximin of ${p.A} (₹ thousand)`, low, 'The higher of the two row lows.'),
      plainCheck('high', `Minimax of ${p.B} (₹ thousand)`, high, 'The lowest of the four column highs.'),
      plainCheck('share', `Best share of “${at(p.rows, 0)}” in per cent`, share, 'It lies below the highest point of the lower edge. The odds of the small table give it exactly.'),
      plainCheck('theirs', `Best share of “${at(p.cols, i)}” in per cent`, theirs, 'Take the odds of the two columns that meet at the best point.'),
      rupeeCheck('value', 'Value of the game for a week', value, 'Height of the best point. The table is in ₹ thousand.', (own) => 10 * ((own.share ?? 0) * a + (100 - (own.share ?? 0)) * c)),
      rupeeCheck('year', `Expected contribution of ${weeks} weeks`, year, 'Value of a week times the number of weeks.', (own) => (own.value ?? 0) * weeks),
    ],
    answer: [
      { text: `**(a) Limits of the value**\nMaximin = **${low}**, minimax = **${high}**. They differ, so there is no saddle point. The value lies between ₹ ${low} thousand and ₹ ${high} thousand a week.` },
      {
        text: `**(b) The four lines**\nEach plan of ${p.B} is a straight line. At 0% stands the figure of ${at(p.rows, 1)}, at 100% that of ${at(p.rows, 0)}. The last column shows the lowest line.\nFor the graph, draw two upright scales, one at 0% and one at 100%. Mark the two figures of each plan on them, and join the two marks by a straight line. The lower edge is made of the parts on which no other line lies lower.`,
        tables: [{ caption: `Average gain of ${p.A} in ₹ thousand`, head: [`Share of ${at(p.rows, 0)}`, ...p.cols, 'Lowest'], rows: STEPS.map((k) => { const hs = [0, 1, 2, 3].map((q) => line(q, k)); return [`${k}%`, ...hs.map(val), `**${val(Math.min(...hs))}**`]; }) }],
      },
      { text: `**(c) The best point**\n${p.B} answers each share with the lowest line. So the **lower edge** counts for ${p.A}, and ${p.A} takes its highest point. There **${at(p.cols, i)}** and **${at(p.cols, j)}** meet.\n${gone.map((q) => at(p.cols, q)).join(' and ')} run above this point, at ${gone.map((q) => val(at(heights, q))).join(' and ')}. ${p.B} does not use them.` },
      { text: `**(d) Shares and value**\nThe small table: ${at(p.rows, 0)} ${sg(a)} and ${sg(b)}; ${at(p.rows, 1)} ${sg(c)} and ${sg(d)}.\nOdds of ${p.A}: ${Math.abs(c - d)} to ${Math.abs(a - b)}, so ${at(p.rows, 0)} **${share}%** and ${at(p.rows, 1)} **${100 - share}%**.\nOdds of ${p.B}: ${Math.abs(b - d)} to ${Math.abs(a - c)}, so ${at(p.cols, i)} **${theirs}%** and ${at(p.cols, j)} **${100 - theirs}%**.\nValue: ${share}% × ${br(a)} + ${100 - share}% × ${br(c)} = ${val(v)}, or **${inr(value)}** a week. The other line gives ${share}% × ${br(b)} + ${100 - share}% × ${br(d)} = ${val(v)} as well.` },
      { text: `**(e) ${weeks} weeks**\n${weeks} × ${inr(value)} = **${inr(year)}** on average.\nIf ${p.B} uses one of its other plans, ${p.A} gains even more: ${gone.map((q) => `${val(at(heights, q))} with ${at(p.cols, q)}`).join(' and ')}, in ₹ thousand. So ${p.A} need not fear this. It keeps its shares.` },
    ],
    guide: [
      step(1, `Maximin ${low} and minimax ${high}, with the value between them`),
      step(1, 'Heights of the four lines, with the right ends, and the graph'),
      step(1, `Lower edge and its highest point, where ${at(p.cols, i)} and ${at(p.cols, j)} meet`),
      step(1, `Shares of ${p.A}: ${share}% and ${100 - share}%`),
      step(1, `Shares of ${p.B}: ${theirs}% and ${100 - theirs}%, nil for the other two`),
      step(1, `Value of ${inr(value)} a week, tested on both lines`),
      step(1, `${inr(year)} in ${weeks} weeks, and more if ${p.B} uses another plan`),
    ],
    watch: [
      'At a share of 0% for the first plan, the second plan is always used. Do not exchange the ends.',
      'Not every crossing of two lines is the best point. No third line may lie below it.',
      'Read the pair off the graph, but work out the shares by odds. A drawing is not exact enough.',
    ],
  };
}
function verifyRows(s: DeskSheet): boolean {
  const m = readTable(s);
  const edge = Array.from({ length: 101 }, (_, k) => Math.min(...at(m, 0).map((x, c) => x * k + at(at(m, 1), c) * (100 - k))));
  const top = Math.max(...edge);
  const share = edge.indexOf(top);
  const meet = at(m, 0).flatMap((x, c) => (x * share + at(at(m, 1), c) * (100 - share) === top ? [c] : []));
  if (meet.length !== 2) return false;
  const [i, j] = meet as [number, number];
  // The rival's share that makes both plans of the first firm equal.
  const theirs = Array.from({ length: 101 }, (_, k) => k).find((k) => at(at(m, 0), i) * k + at(at(m, 0), j) * (100 - k) === at(at(m, 1), i) * k + at(at(m, 1), j) * (100 - k));
  const low = Math.max(...m.map((r) => Math.min(...r)));
  const high = Math.min(...at(m, 0).map((x, c) => Math.max(x, at(at(m, 1), c))));
  return theirs !== undefined && agrees(s, { low, high, share, theirs, value: top * 10, year: top * 10 * grab(s, /expect in (\d+) weeks/) });
}
export const rowsUnit = unitOf(3, 'Two plans against four, by graph', 'Lines and their heights, the lower edge, the shares of both firms, the value, and a rival who strays', { build: drawUntil(buildRows, 60), verify: verifyRows });

// ---------------------------------------------------------------- d4: four rows, two columns, seen by the side that pays

const FLEETS = [
  { me: 'Setu Parcel Service', rival: 'Vega Parcel Service', M: 'Setu', R: 'Vega', cols: ['Morning rounds', 'Evening rounds'], rows: ['Lower rates', 'Free pick-up', 'Phone booking', 'Late counter'] },
  { me: 'Prabhat Newsprint', rival: 'Sandhya Newsprint', M: 'Prabhat', R: 'Sandhya', cols: ['Trade credit', 'Quick supply'], rows: ['Price cut', 'Free storage', 'Better paper', 'Yearly bonus'] },
  { me: 'Himachal Orchards', rival: 'Kesari Orchards', M: 'Himachal', R: 'Kesari', cols: ['Street stalls', 'Shop supply'], rows: ['Gift baskets', 'Low price', 'Juice bar', 'Home boxes'] },
  { me: 'Nupur Dance Wear', rival: 'Ghungroo Dance Wear', M: 'Nupur', R: 'Ghungroo', cols: ['Ready sizes', 'Made to measure'], rows: ['School offers', 'Rental', 'Festival sale', 'Free repairs'] },
] as const;

function buildColumns(rng: Rng): DeskSheet | null {
  const p = rng.pick(FLEETS);
  const g = drawLines(rng, 4, 'cols', 1, 20, (x) => n(at(x.s.cols, 0)) !== 0.5);
  if (!g) return null;
  const { m, s, used } = g;
  const v = n(s.value);
  const heights = againstRows(m, s.cols).map(n);
  const [i, j] = used;
  const gone = others(4, used);
  const [share, value, high] = [Math.round(n(at(s.cols, 0)) * 100), Math.round(v * 1000), minimax(m)];
  const saved = (high * 1000 - value) * 12;
  // A gift to the rival: at an equal split, the highest line costs this much.
  const half = Math.max(...m.map((r) => (at(r, 0) + at(r, 1)) * 500));
  const extra = half - value;
  if (extra < 1000 || new Set([share, value, high, half, saved, extra]).size < 6) return null;
  // “The better fixed choice” must be one.
  if (Math.max(...m.map((r) => at(r, 0))) === Math.max(...m.map((r) => at(r, 1)))) return null;
  const at50 = m.map((r) => (at(r, 0) + at(r, 1)) * 500);
  const side: Side = { rows: p.rows, cols: p.cols, head: `Offer of ${p.R}`, caption: `Contribution that ${p.R} (rows) takes from ${p.M} (columns), in ₹ thousand a month` };
  const [[a, b], [c, d]] = [at(m, i), at(m, j)] as [[number, number], [number, number]];
  return {
    prompt: {
      text: `You advise **${p.me}**. Its rival ${p.rival} is about to enter the town with one of four offers a month. ${p.M} has two ways to serve its customers and picks one for each month. The table shows the contribution that ${p.R} takes from ${p.M}, in ₹ thousand a month. So ${p.M} stands in the columns and **pays** the figures.\n\n(a) How much can ${p.M} lose in a month with its better fixed choice, if ${p.R} finds the best answer?\n(b) A clerk of ${p.M} draws the four offers as lines over the share of “${at(p.cols, 0)}” and wants to take the highest point of the lower edge. What is wrong, and what must ${p.M} look for?\n(c) Find the two offers that meet at the right point, the best shares of ${p.M} and its average loss a month.\n(d) How much does the mix save in twelve months against the better fixed choice?\n(e) The manager would rather use both ways equally often, “as this is fair to the staff”. What would this cost in a month at worst, and what do you advise?`,
      tables: [gameTable(side, m)],
    },
    conventions: [RULES],
    checkpoints: [
      plainCheck('high', `Highest loss of ${p.M} with its better fixed choice (₹ thousand)`, high, 'Take the highest figure of each column, then the lower of the two.'),
      plainCheck('share', `Best share of “${at(p.cols, 0)}” in per cent`, share, 'Odds of a column are the difference in the other column, in the small table of the two offers.'),
      rupeeCheck('value', `Average loss of ${p.M} a month`, value, 'Weigh the two figures of one of these offers with the shares of the columns.', (own) => 10 * ((own.share ?? 0) * a + (100 - (own.share ?? 0)) * b)),
      rupeeCheck('saved', 'Saving in twelve months', saved, 'Highest loss with the fixed choice less the average loss, times twelve.', (own) => ((own.high ?? 0) * 1000 - (own.value ?? 0)) * 12),
      rupeeCheck('half', 'Loss a month at worst with equal shares', half, 'Take the average of the two figures for each offer. The rival chooses the highest.'),
    ],
    answer: [
      { text: `**(a) Better fixed choice**\nColumn highs: ${[0, 1].map((q) => `${at(p.cols, q)} ${Math.max(...m.map((r) => at(r, q)))}`).join(', ')}. The lower one is **${high}**, so ${p.M} can hold its loss to ₹ ${high} thousand a month with ${at(p.cols, [0, 1].findIndex((q) => Math.max(...m.map((r) => at(r, q))) === high))}.` },
      { text: `**(b) The right edge**\nThe lines show what ${p.R} **gains**. ${p.R} answers each share of ${p.M} with the **highest** line. So the **upper edge** shows the loss of ${p.M}, and ${p.M} takes its **lowest** point. The highest point of the lower edge is the rule for a side with two choices that collects the figures. ${p.M} pays them.` },
      {
        text: `**(c) Shares and loss**\nAt the lowest point of the upper edge the lines of **${at(p.rows, i)}** and **${at(p.rows, j)}** meet.\nOdds of ${at(p.cols, 0)}: ${Math.max(b, d)} − ${Math.min(b, d)} = ${Math.abs(b - d)}. Odds of ${at(p.cols, 1)}: ${Math.max(a, c)} − ${Math.min(a, c)} = ${Math.abs(a - c)}.\nShares: ${at(p.cols, 0)} **${share}%**, ${at(p.cols, 1)} **${100 - share}%**. The test with all four offers:`,
        tables: [{ head: [`Offer of ${p.R}`, `Average loss of ${p.M} in ₹ thousand`], rows: m.map((r, q) => [at(p.rows, q), `${share}% × ${at(r, 0)} + ${100 - share}% × ${at(r, 1)} = ${used.includes(q) ? `**${val(at(heights, q))}**` : val(at(heights, q))}`]) }],
      },
      { text: `No offer brings ${p.R} more than ${val(v)}. The average loss of ${p.M} is **${inr(value)}** a month. ${gone.map((q) => at(p.rows, q)).join(' and ')} ${gone.length === 1 ? 'brings' : 'bring'} the rival less, so it will not use them.` },
      { text: `**(d) Saving**\n12 × (${inr(high * 1000)} − ${inr(value)}) = **${inr(saved)}**` },
      { text: `**(e) Equal shares**\nAverage loss for each offer: ${m.map((_, q) => `${at(p.rows, q)} ${inr(at(at50, q))}`).join(', ')}. The rival takes the highest, **${inr(half)}**. This is ${inr(extra)} a month more than with the best shares.\n**Advice:** ${p.M} should use ${at(p.cols, 0)} in ${share}% and ${at(p.cols, 1)} in ${100 - share}% of the months, drawn by chance shortly before each month. Fairness to the staff can be reached by a rota of people. It need not cost ${inr(extra)} a month.` },
    ],
    guide: [
      step(1, `Column highs and the lower of them, ₹ ${high} thousand`),
      step(1, 'Upper edge and its lowest point, as the columns pay'),
      step(1, `The right pair: ${at(p.rows, i)} and ${at(p.rows, j)}`),
      step(1, `Shares of ${share}% and ${100 - share}%`),
      step(1, `Average loss of ${inr(value)}, tested on the offers`),
      step(1, `Saving of ${inr(saved)} in twelve months`),
      step(1, `Equal shares cost ${inr(half)} at worst, and advice for the best shares, by chance`),
    ],
    watch: [
      'Ask first whether the side with two choices collects or pays. This decides which edge counts.',
      'Test all four offers with the shares found. If one is higher than the value, the wrong pair was taken.',
      'A saving is counted against the better fixed choice, not against the worse one.',
    ],
  };
}
function verifyColumns(s: DeskSheet): boolean {
  const m = readTable(s);
  const edge = Array.from({ length: 101 }, (_, k) => Math.max(...m.map((r) => at(r, 0) * k + at(r, 1) * (100 - k))));
  const low = Math.min(...edge);
  const high = Math.min(at(edge, 0), at(edge, 100)) / 100;
  return edge.filter((x) => x === low).length === 1 && agrees(s, { high, share: edge.indexOf(low), value: low * 10, saved: (high * 1000 - low * 10) * 12, half: at(edge, 50) * 10 });
}
export const columnsUnit = unitOf(4, 'Four offers of a rival, two answers', 'The edge that counts for the side that pays, its shares, the saving, and the price of an equal split', { build: drawUntil(buildColumns, 60), verify: verifyColumns });
