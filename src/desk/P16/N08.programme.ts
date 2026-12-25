/** N08.d5: three by three. The game set up as a linear programme, the printed answer of the program read and tested. */
import { maximin, minimax } from '@/engine/operations/games';
import { Fraction, br, val } from '@/generators/N/N08.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, step, unitsFor } from './kit';
import { RULES, at, drawUntil, gameTable, grab, plainCheck, readTable, sg, type Side } from './N07.kit';

/** Games in which all three choices are needed on both sides; `p` and `q` are shares in tenths. */
const GAMES = [
  { m: [[5, 3, 1], [-5, 8, -4], [7, 0, 8]], p: [2, 3, 5], v: 3 },
  { m: [[-3, 1, 8], [7, 6, -2], [3, 2, 4]], p: [2, 3, 5], v: 3 },
  { m: [[3, -1, 4], [0, 6, 1], [8, -6, -1]], p: [4, 5, 1], v: 2 },
  { m: [[7, -1, 5], [-4, 5, 2], [5, 1, -1]], p: [3, 4, 3], v: 2 },
  { m: [[0, 6, 2], [3, -3, 6], [6, 8, 0]], p: [3, 4, 3], v: 3 },
  { m: [[-4, 6, 4], [8, 3, 1], [-5, 0, 8]], p: [2, 6, 2], v: 3 },
  { m: [[0, 7, 2], [4, 1, 6], [3, 5, -5]], p: [2, 6, 2], v: 3 },
  { m: [[2, 0, 4], [0, 2, 3], [8, 4, -3]], p: [2, 6, 2], v: 2 },
  { m: [[4, -1, 3], [1, 6, 0], [-4, 1, 5]], p: [5, 4, 1], v: 2 },
  { m: [[2, 3, 6], [5, 2, -2], [0, 7, 8]], p: [5, 4, 1], v: 3 },
  { m: [[-1, 8, -3], [3, -1, 5], [5, 2, -1]], p: [3, 6, 1], v: 2 },
  { m: [[-2, 8, 0], [-1, 4, 2], [7, -3, 3]], p: [2, 4, 4], v: 2 },
  { m: [[8, -6, 4], [2, 1, 6], [-1, 7, -3]], p: [2, 4, 4], v: 2 },
  { m: [[7, -5, 5], [3, 7, -3], [1, 3, 8]], p: [2, 4, 4], v: 3 },
] as const;

const RIVALS = [
  { a: 'Trimurti Tiles', b: 'Chitra Tiles', A: 'Trimurti', B: 'Chitra', rows: ['Price cut', 'Free laying', 'New patterns'], cols: ['Trade bonus', 'Longer credit', 'Show rooms'] },
  { a: 'Garuda Tours', b: 'Pushpak Tours', A: 'Garuda', B: 'Pushpak', rows: ['Group rates', 'Night trains', 'Hill stays'], cols: ['Free guide', 'Early offer', 'Family rooms'] },
  { a: 'Mayuri Mobiles', b: 'Swarna Mobiles', A: 'Mayuri', B: 'Swarna', rows: ['Exchange offer', 'Free cover', 'Easy loans'], cols: ['Lower price', 'Repair van', 'Two-year care'] },
  { a: 'Dhanvantari Labs', b: 'Arogya Labs', A: 'Dhanvantari', B: 'Arogya', rows: ['Home visits', 'Full check-up', 'Quick reports'], cols: ['Low rates', 'Clinic links', 'Sunday hours'] },
] as const;
const SUB = ['x₁', 'x₂', 'x₃'];

function build(rng: Rng): DeskSheet | null {
  const p = rng.pick(RIVALS);
  const g = rng.pick(GAMES);
  const [ro, co] = [rng.shuffle([0, 1, 2]), rng.shuffle([0, 1, 2])];
  const m = ro.map((i) => co.map((j) => at(at(g.m as readonly (readonly number[])[], i), j)));
  const shares = ro.map((i) => at(g.p as readonly number[], i) * 10);
  const v = g.v;
  const [low, high, least] = [maximin(m), minimax(m), Math.min(...m.flat())];
  const k = 1 - least;
  const [V, weeks, which] = [v + k, rng.pick([20, 30, 40, 50]), rng.int(0, 2)];
  const xs = shares.map((s) => new Fraction(s, 100 * V));
  const raised = m.map((r) => r.map((x) => x + k));
  const [asked, more] = [at(shares, which), (v - low) * weeks];
  if (low >= v || new Set([k, V, asked, v * weeks, more]).size < 5) return null;
  const side: Side = { rows: p.rows, cols: p.cols, head: `Plan of ${p.A}`, caption: `Gain of ${p.A} (rows) from ${p.B} (columns), in ₹ lakh a week` };
  const line = (j: number) => raised.map((r, i) => `${at(r, j)}${SUB[i]}`).join(' + ').replace(/\b1x/g, 'x');
  return {
    prompt: {
      text: `${p.a} and ${p.b} have three plans each and choose one every week. The table shows the contribution that **${p.A}** gains from ${p.B}, in ₹ lakh a week. A minus sign is a loss to ${p.A}. No plan can be struck out by dominance, not even by an average.\n\n(a) Show that no fixed plan will do. Why is neither the method of odds nor a graph of help?\n(b) The game is to be written as a linear programme. Which smallest whole number must be added to all pay-offs, so that each of them is at least 1? Write the programme of ${p.A}, and say what its unknowns stand for.\n(c) The computer solves this programme and prints: ${xs.map((x, i) => `${SUB[i]} = ${x.toString()}`).join(', ')}. Find the shares of ${p.A} and the value of the original game.\n(d) Test these shares against each plan of ${p.B}.\n(e) How much more can ${p.A} expect in ${weeks} weeks than with its best fixed plan, if ${p.B} finds the best answer to that plan?`,
      tables: [gameTable(side, m)],
    },
    conventions: [RULES, `x₁, x₂ and x₃ belong to the plans of ${p.A} in the order of the table.`],
    checkpoints: [
      plainCheck('k', 'Number added to all pay-offs', k, 'The lowest pay-off must become 1.'),
      plainCheck('big', 'Value of the changed table (₹ lakh)', V, 'It is 1 divided by the sum of the three unknowns.'),
      plainCheck('share', `Share of “${at(p.rows, which)}” in per cent`, asked, 'Its unknown times the value of the changed table.', (own) => (asked * (own.big ?? 0)) / V),
      plainCheck('total', `Expected gain of ${weeks} weeks (₹ lakh)`, v * weeks, 'Take the added number off the value first, then multiply by the weeks.', (own) => ((own.big ?? 0) - (own.k ?? 0)) * weeks),
      plainCheck('more', 'Gain against the best fixed plan (₹ lakh)', more, `The best fixed plan is sure of the maximin only. This is ${low < 0 ? 'a loss here' : `₹ ${low} lakh a week`}.`, (own) => (own.total ?? 0) - low * weeks),
    ],
    answer: [
      { text: `**(a) Why a programme is needed**\nRow lows ${m.map((r) => sg(Math.min(...r))).join(', ')}: maximin ${sg(low)}. Column highs ${[0, 1, 2].map((j) => sg(Math.max(...m.map((r) => at(r, j))))).join(', ')}: minimax ${sg(high)}. They differ, so there is no saddle point, and both firms must mix.\nOdds need two plans on each side. A graph with lines needs a side with only two plans. Here three are left on both sides, so the simplex method is used.` },
      { text: `**(b) The programme**\nThe lowest pay-off is ${sg(least)}. With **${k}** added it becomes 1, and the value of the changed table is surely above nil:`, tables: [{ caption: `All pay-offs plus ${k}`, head: [side.head, ...p.cols], rows: raised.map((r, i) => [at(p.rows, i), ...r.map(String)]) }] },
      { text: `Let V be the value of this table. Each unknown is the share of a plan divided by V. The shares add up to 1, so the unknowns add up to 1 ÷ V. ${p.A} wants V as large as possible, so:\nMake x₁ + x₂ + x₃ as small as possible, where\n${[0, 1, 2].map((j) => `${line(j)} ≥ 1 (against ${at(p.cols, j)})`).join('\n')}\nx₁, x₂, x₃ ≥ 0` },
      { text: `**(c) Reading the answer**\nSum: ${xs.map((x) => x.toString()).join(' + ')} = 1/${V}, so V = **${V}**.\nShares: ${xs.map((x, i) => `${at(p.rows, i)} ${x.toString()} × ${V} = **${at(shares, i)}%**`).join('; ')}.\nValue of the original game: ${V} − ${k} = **₹ ${v} lakh** a week for ${p.A}. The added number changes the value but not the shares.` },
      { text: `**(d) Test**\n${[0, 1, 2].map((j) => `Against ${at(p.cols, j)}: ${m.map((r, i) => `${at(shares, i)}% × ${br(at(r, j))}`).join(' + ')} = ${val(m.reduce((t, r, i) => t + (at(r, j) * at(shares, i)) / 100, 0))}`).join('\n')}\nEach plan of ${p.B} costs it ₹ ${v} lakh. So ${p.A} is sure of this on average.` },
      { text: `**(e) ${weeks} weeks**\nWith the mix: ${weeks} × ${v} = **₹ ${v * weeks} lakh**\nWith the best fixed plan at worst: ${weeks} × ${low < 0 ? `(${sg(low)})` : low} = ${low < 0 ? `a loss of ₹ ${-low * weeks} lakh` : `₹ ${low * weeks} lakh`}\nThe mix brings **₹ ${more} lakh** more on average.` },
    ],
    guide: [
      step(1, `Maximin ${sg(low)} and minimax ${sg(high)}; three plans on both sides rule out odds and graph`),
      step(1, `${k} added, and the changed table`),
      step(1, 'Unknowns explained, and the sum of them made as small as possible'),
      step(1, 'Three constraints, one for each plan of the rival'),
      step(1, `Value ${V} of the changed table and the shares ${shares.map((s) => `${s}%`).join(', ')}`),
      step(1, `Value of ₹ ${v} lakh after the added number is taken off, tested on all three columns`),
      step(1, `₹ ${more} lakh more than with the best fixed plan`),
    ],
    watch: [
      'The constraints run down the columns of the table, not along its rows.',
      'The unknowns are not the shares. Their sum is not 1.',
      'Take the added number off the value at the end, and never off the shares.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const m = readTable(s);
  const xs = [...s.prompt.text.matchAll(/= (\d+)\/(\d+)/g)].map((x) => Number(x[1]) / Number(x[2]));
  const total = xs.reduce((a, b) => a + b, 0);
  const shares = xs.map((x) => x / total);
  const gains = [0, 1, 2].map((j) => m.reduce((t, r, i) => t + at(r, j) * at(shares, i), 0));
  const v = Math.round(at(gains, 0));
  const k = 1 - Math.min(...m.flat());
  const weeks = grab(s, /expect in (\d+) weeks/);
  const label = s.checkpoints.find((c) => c.id === 'share')?.label ?? '';
  const i = (s.prompt.tables?.[0]?.rows ?? []).findIndex((r) => label.includes(`“${r[0]}”`));
  const low = Math.max(...m.map((r) => Math.min(...r)));
  return gains.every((x) => Math.abs(x - v) < 1e-9) && Math.abs(1 / total - k - v) < 1e-9
    && agrees(s, { k, big: v + k, share: Math.round(at(shares, i) * 100), total: v * weeks, more: (v - low) * weeks });
}
export const programmeUnit = unitsFor('N08')(5, 'Three plans each: reading a linear programme', 'The set-up with its constant and constraints, the shares and value from the printed answer, and the test', { build: drawUntil(build), verify });
