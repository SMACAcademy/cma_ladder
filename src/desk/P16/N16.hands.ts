/** N16.d3: average link relatives, their chain and its drift, four indices, a year shared out over the quarters, and how many hands to keep all year. */
import { linkChain } from '@/engine/operations/timeSeries';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { QUARTERS, SHORT, add, at, drawUntil, grab, plainCheck, rupeeCheck, total, yearName } from './N16.kit';

const FARMS = [
  { firm: 'Champaran Pickles', does: 'fills pickle into jars', goods: 'cases', shape: [150, 110, 60, 80] },
  { firm: 'Pahadi Tea House', does: 'packs tea for gifts', goods: 'boxes', shape: [70, 80, 160, 90] },
  { firm: 'Banarasi Weaves', does: 'folds and packs saris for weddings', goods: 'saris', shape: [90, 60, 130, 120] },
  { firm: 'Swapnil Soaps', does: 'wraps bath soap', goods: 'cartons', shape: [130, 120, 80, 70] },
  { firm: 'Dwarika Salt', does: 'packs salt from its own pans', goods: 'bags', shape: [140, 50, 90, 120] },
] as const;
const Q1 = 2023;
const near = (n: number) => Math.abs(n - Math.floor(n) - 0.5) < 0.04;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(FARMS);
  const growth = 1 + rng.int(2, 5) / 100;
  const shape = k.shape.map((s) => s + rng.int(-6, 6));
  const mean = shape.map((s, i) => Math.round(((100 * s) / at(shape, (i + 3) % 4)) * growth));
  // Three years of links; the first quarter of all has none.
  const links = [0, 1, 2].map(() => mean.map((m) => m + rng.int(-6, 6)));
  for (const q of [0, 1, 2, 3]) {
    const rows = q === 0 ? [1, 2] : [0, 1, 2];
    const others = rows.slice(1).reduce((a, y) => a + at(at(links, y), q), 0);
    const row = at(links, at(rows, 0));
    row[q] = rows.length * at(mean, q) - others;
    if (Math.abs(at(row, q) - at(mean, q)) > 12 || at(row, q) < 20) return null;
  }
  const c = linkChain(mean);
  const exact = c.indices;
  const idx = exact.map(Math.round);
  if (total(idx) !== 400 || exact.some(near) || c.drift < 1 || c.chain.some((x) => x > 420)) return null;
  const hand = rng.step(1600, 4000, 200);
  const quarter = hand * rng.int(18, 45) + rng.int(-4, 4) * 100;
  const year = 4 * quarter;
  const needs = idx.map((i) => (quarter * i) / 100);
  const hands = needs.map((n) => Math.ceil(n / hand));
  if (needs.some((n) => !Number.isInteger(n) || Math.abs(n / hand - Math.round(n / hand)) < 0.03)) return null;
  const sorted = [...hands].sort((a, b) => a - b);
  if (new Set(sorted).size < 4) return null;
  const pay = rng.step(36000, 60000, 3000);
  const temp = Math.round((pay * rng.pick([1.15, 1.25, 1.5, 1.6, 1.8, 2.2, 2.4])) / 1000) * 1000;
  const cost = (keep: number) => 4 * keep * pay + total(hands.map((h) => Math.max(0, h - keep))) * temp;
  // With four different numbers, the cheapest plan is always one of them.
  const costs = sorted.map(cost);
  const best = costs.indexOf(Math.min(...costs));
  const keep = at(sorted, best);
  if ((4 * pay) % temp === 0 || [...costs].sort((a, b) => a - b).slice(0, 2).reduce((a, b) => b - a) < 20000) return null;
  const quarters = (4 * pay) / temp;
  const least = Math.ceil(quarters);
  const p = hands.indexOf(at(sorted, 3));
  const target = yearName(Q1 + 3);
  const spare = Math.max(...hands.map((h) => keep - h));
  const low = hands.indexOf(at(sorted, 0));
  return {
    prompt: {
      text: `${k.firm} ${k.does}. Its clerk has stated the ${k.goods} of each quarter in per cent of the quarter before. The table shows these link relatives.\n\nFor ${target}, the trend gives ${num(year)} ${k.goods} in the whole year. One worker packs ${num(hand)} ${k.goods} in a quarter. A worker on the permanent staff costs ${inr(pay)} a quarter and is paid in all four quarters. A worker hired for a single quarter costs ${inr(temp)}, with the fee of the agency, travel and lodging, and works as fast. What is packed in a quarter is sold in it.\n\n(a) Average the link relatives and turn them into a chain. Begin with 100 for April to June.\n(b) Take out the drift that the trend brings into the chain, and find the four seasonal indices.\n(c) Share the year out over its quarters. How many workers does each quarter need?\n(d) In how many quarters must a worker be needed so that a permanent place is cheaper? How many permanent workers should the firm have, and what does the year then cost?\n(e) Advise the firm, and name two things that the figures leave out.`,
      tables: [{ head: ['Year', ...SHORT], rows: links.map((r, y) => [yearName(Q1 + y), ...r.map((x, q) => (y === 0 && q === 0 ? '–' : String(x)))]) }],
    },
    conventions: ['Take the drift out in equal steps. Bring the indices to an average of 100 and round them to whole numbers.', 'Keep all decimals until then. The tables show two of them.', 'Workers are whole people, so round their number up.'],
    checkpoints: [
      plainCheck('index', `Seasonal index of ${at(QUARTERS, p)}`, at(idx, p), 'Take the drift off the chain first. Then divide by the average of the four corrected figures.', undefined, 0.5),
      plainCheck('units', `${k.goods.charAt(0).toUpperCase()}${k.goods.slice(1)} from ${at(QUARTERS, p)}`, at(needs, p), 'A fourth of the year, times the index.', (own) => ((own.index ?? 0) * quarter) / 100),
      plainCheck('hands', 'Workers needed in this quarter', at(hands, p), 'Divide by what one worker packs, and round up.', (own) => Math.ceil((own.units ?? 0) / hand)),
      plainCheck('least', 'Quarters from which a permanent place is cheaper', least, 'Compare four quarters of permanent pay with the pay for single quarters.'),
      plainCheck('keep', 'Permanent workers', keep, 'Put the four numbers of workers in order. How many are needed in at least so many quarters?'),
      rupeeCheck('cost', 'Pay of the whole year', at(costs, best), 'Permanent workers for four quarters, plus hired ones where they are missing.', (own) => 4 * (own.keep ?? 0) * pay + (Math.max(0, (own.hands ?? 0) - (own.keep ?? 0)) + total(hands.filter((_, q) => q !== p).map((h) => Math.max(0, h - (own.keep ?? 0))))) * temp),
    ],
    answer: [
      {
        text: '**(a) and (b) From links to indices**',
        tables: [{ head: ['Quarter', 'Average link', 'Chain', 'Drift', 'Corrected', 'Index'], rows: SHORT.map((x, q) => [x, String(at(mean, q)), toDecimals(at(c.chain, q), 2), q === 0 ? '0.00' : `− ${toDecimals(q * c.drift, 2)}`, toDecimals(at(c.corrected, q), 2), `**${at(idx, q)}**`]) }],
      },
      { text: `The chain multiplies from quarter to quarter: 100 × ${at(mean, 1)}% = ${toDecimals(at(c.chain, 1), 2)}, and so on. The next April to June would be ${toDecimals(at(c.chain, 3), 2)} × ${at(mean, 0)}% = ${toDecimals(c.second, 2)} and not 100. The difference of ${toDecimals(c.second - 100, 2)} is the trend. It comes off in four steps of ${toDecimals(c.drift, 2)}.\nThe corrected figures average ${toDecimals(total(c.corrected) / 4, 2)}. Each is divided by this and multiplied by 100.` },
      {
        text: `**(c) The year ${target}**\nAn average quarter has ${num(year)} ÷ 4 = ${num(quarter)} ${k.goods}.`,
        tables: [{ head: ['Quarter', 'Index', `${k.goods.charAt(0).toUpperCase()}${k.goods.slice(1)}`, `÷ ${num(hand)}`, 'Workers'], rows: SHORT.map((x, q) => [x, String(at(idx, q)), num(at(needs, q)), toDecimals(at(needs, q) / hand, 2), `**${at(hands, q)}**`]) }],
      },
      { text: `**(d) Permanent or hired**\nA permanent place costs 4 × ${inr(pay)} = ${inr(4 * pay)} a year. ${inr(4 * pay)} ÷ ${inr(temp)} = ${toDecimals(quarters, 2)}. So it pays if the worker is needed in at least **${least}** quarters.\nIn order, the quarters need ${sorted.join(', ')} workers. In ${least} ${least === 4 ? 'quarters' : 'or more quarters'}, **${keep}** are needed. This is the permanent staff.`, tables: [{ head: ['Permanent workers', 'Their pay (₹)', 'Hired for one quarter', 'Their pay (₹)', 'Total (₹)'], rows: sorted.map((n, i) => { const h = total(hands.map((x) => Math.max(0, x - n))); return [String(n), num(4 * n * pay), String(h), num(h * temp), i === best ? `**${num(at(costs, i))}**` : num(at(costs, i))]; }) }] },
      { text: `With ${keep} permanent workers, the firm hires ${add(hands.map((h) => Math.max(0, h - keep)))} = ${total(hands.map((h) => Math.max(0, h - keep)))} for single quarters. The year costs **${inr(at(costs, best))}**.` },
      { text: `**(e) Advice**\nKeep ${keep} permanent workers and hire the others for the quarter in which they are needed. ${best === 0
        ? `Hired workers cost little more than permanent ones, so even the weakest quarter sets the staff. Nobody is without work.`
        : `In ${at(QUARTERS, low)}, up to ${spare} of them ${spare === 1 ? 'has' : 'have'} no work, but their pay is less than hiring the same people for ${least === 4 ? 'four' : least} quarters.`} The result depends on the ratio of the two rates of pay: if hired workers became dearer or cheaper, the count of ${least} quarters could change.\nThe figures leave out at least two things: finding and training new workers each season, and whether enough of them can be found at this rate in the busy quarter. The indices come from three years only, and the trend may turn. Before the contracts are signed, the firm should see how the staff changes if the year brings 10% less.` },
    ],
    guide: [
      step(0.5, 'Averages of the link relatives'),
      step(1, 'Chain from 100, closed with the next April to June'),
      step(1, `Drift taken out in steps of ${toDecimals(c.drift, 2)}`),
      step(0.5, 'Four indices with an average of 100'),
      step(1, 'Year shared out, and workers of each quarter rounded up'),
      step(1, `Permanent place from ${least} quarters, so ${keep} workers`),
      step(1, `Pay of the year: ${inr(at(costs, best))}`),
      step(1, 'Advice, with two things that are not in the figures'),
    ],
    watch: [
      'The average link of April to June has only two years. The first year has none.',
      'The drift is not taken off in full from each quarter: nothing from the first, one step from the second.',
      'Do not staff for the average quarter. Compare what a place costs in a year with what it saves.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1));
  const mean = [0, 1, 2, 3].map((q) => { const xs = rows.map((r) => Number(at(r, q))).filter((x) => !Number.isNaN(x)); return total(xs) / xs.length; });
  const chain = [100, at(mean, 1), (at(mean, 1) * at(mean, 2)) / 100, (at(mean, 1) * at(mean, 2) * at(mean, 3)) / 10000];
  const over = (at(chain, 3) * at(mean, 0)) / 100 - 100;
  const flat = chain.map((x, q) => x - (q * over) / 4);
  const idx = flat.map((x) => Math.round((400 * x) / total(flat)));
  const [year, hand, pay, temp] = [grab(s, /gives ([\d,]+)/), grab(s, /packs ([\d,]+)/), grab(s, /staff costs ₹ ([\d,]+)/), grab(s, /single quarter costs ₹ ([\d,]+)/)];
  const hands = idx.map((i) => Math.ceil((year * i) / 400 / hand));
  let [keep, cost] = [0, Infinity];
  for (let n = 0; n <= Math.max(...hands); n++) {
    const x = 4 * n * pay + total(hands.map((h) => (h > n ? h - n : 0))) * temp;
    if (x < cost) [keep, cost] = [n, x];
  }
  const p = hands.indexOf(Math.max(...hands));
  let least = 1;
  while (least * temp < 4 * pay) least += 1;
  return agrees(s, { index: at(idx, p), units: (year * at(idx, p)) / 400, hands: at(hands, p), least, keep, cost });
}
export const handsUnit = unitsFor('N16')(3, 'How many hands for the whole year?', 'Link relatives turned into seasonal indices, a year shared out, and permanent or hired workers', { build: drawUntil(build, 20000), verify });
