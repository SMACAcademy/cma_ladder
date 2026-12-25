/** N06.d2: a new machine in place of one of four old ones: which one goes, what is saved, and whether the price comes back. */
import type { Rng } from '@/generators/rng';
import type { Costs } from '@/engine/operations/assignment';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { NAMES, adding, at, draw, drawUntil, drop, grab, only, rupeeCheck, sum, work, type Names } from './N06.kit';

const FIRMS = ['Kumudini Castings', 'Gautami Garments', 'Shravasti Springs', 'Panchali Pipes'] as const;
const OLD: Names = { corner: 'Job', rows: ['A', 'B', 'C', 'D'], cols: ['1', '2', '3', '4'] };
const NEW: Names = { corner: 'Job', rows: ['A', 'B', 'C', 'D', 'Dummy'], cols: ['1', '2', '3', '4', 'New'] };
const plan = (p: readonly number[], n: Names) => p.map((c, r) => `${at(n.rows, r)}–${at(n.cols, c)}`).join(', ');
const total = (t: Costs, p: readonly number[]) => sum(p.map((c, r) => at(at(t, r), c) ?? NaN));
const withDummy = (t: Costs): Costs => [...t, [0, 0, 0, 0, 0]];

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const t = draw(rng, 4, 5, 160, 480, 10).map((r) => r.map((x, j) => (j === 4 ? Math.max(100, x - 60) : x)));
  const old = drop(t, 4);
  const [p, q] = [only(old), only(withDummy(t))];
  if (!p || !q) return null;
  const goes = at(q, 4);
  const job = q.indexOf(4);
  const before = total(old, p);
  const after = total(withDummy(t), q);
  if (goes === 4 || job < 0) return null;
  const from = at(p, job);
  const one = at(at(t, job), from) - at(at(t, job), 4);
  const save = before - after;
  if (from === goes || save < 60 || one >= save || one <= 0) return null;
  // Machine by machine, from the one that loses its job to the one that is left over.
  const chain: string[] = [];
  for (let m = from; m !== goes; m = at(p, q.indexOf(m))) chain.push(`Machine ${m + 1} moves to job ${at(NAMES, q.indexOf(m))}, which machine ${at(p, q.indexOf(m)) + 1} does today.`);
  const [w1, w2] = [work(old, p, OLD), work(withDummy(t), q, NEW)];
  if (w1.rounds > 2 || w2.rounds > 3) return null;
  const years = rng.int(2, 4);
  const weeks = years * 50;
  const scrap = rng.step(2_000, 6_000, 500);
  const price = Math.round((save * weeks) / 1000) * 1000 + scrap + rng.pick([-6_000, -4_000, -3_000, 3_000, 4_000, 6_000]);
  const cost = price - scrap;
  const gain = save * weeks - cost;
  if (cost < 5_000 || Math.abs(gain) < 1_000) return null;
  return {
    prompt: {
      text: `${firm} has four jobs, A to D, which come up every week, and four old machines. Each machine does one job. A new machine is on offer for ${inr(price)}. It would take the place of one old machine, and any old machine can be sold for ${inr(scrap)}. The new one would be used for ${years} years of 50 weeks and is worth nothing after that. The table shows the cost of each job on each machine.\n\n(a) Which jobs should the four old machines do today, and what does a week cost?\n(b) Solve the table again with the new machine. Which old machine should be sold?\n(c) Is the purchase worth its price? Leave out interest.\n(d) The supervisor says: “The new machine takes over job ${at(NAMES, job)} from machine ${from + 1}, so machine ${from + 1} goes and we save ${inr(one)} a week.” Correct this, and give your advice with one point that the table does not show.`,
      tables: [{ caption: 'Cost of a job for a week (₹)', head: ['Job', 'Machine 1', 'Machine 2', 'Machine 3', 'Machine 4', 'New'], rows: t.map((r, i) => [at(NAMES, i), ...r.map(String)]) }],
    },
    conventions: ['The costs of the table arise only for the jobs that are done.', 'The jobs and their costs stay the same in all years.'],
    checkpoints: [
      rupeeCheck('before', 'Lowest cost of a week with the old machines', before, 'Hungarian method on the first four columns.'),
      rupeeCheck('after', 'Lowest cost of a week with the new machine', after, 'Five machines and four jobs: add a dummy job with zeros.'),
      rupeeCheck('save', 'Saving of a week', save, 'Compare the two lowest costs.', (o) => (o.before ?? 0) - (o.after ?? 0)),
      rupeeCheck('gain', `Difference between the savings of ${years} years and the net price`, Math.abs(gain), 'Saving of a week × all weeks, compared with the price less the sale of the old machine.', (o) => Math.abs((o.save ?? 0) * weeks - cost)),
    ],
    answer: [
      { text: '**(a) Today**' },
      ...w1.parts,
      { text: `**Plan:** ${plan(p, OLD)}. Cost: ${adding(old, p)} = **${inr(before)}** a week.` },
      { text: '**(b) With the new machine**\nThere are five machines for four jobs. A dummy job with zeros is added. The machine beside it is not needed.' },
      ...w2.parts,
      { text: `**Plan:** ${plan(q.slice(0, 4), NEW)}. Cost: ${adding(t, q.slice(0, 4))} = **${inr(after)}** a week. The dummy stands beside machine ${goes + 1}, so **machine ${goes + 1} is sold**.` },
      { text: `**(c) The price**\nSaving: ${num(before)} − ${num(after)} = **${inr(save)}** a week, or ${num(save)} × ${weeks} = ${inr(save * weeks)} in ${years} years.\nNet price: ${num(price)} − ${num(scrap)} = ${inr(cost)}.\nDifference: **${inr(Math.abs(gain))}** ${gain > 0 ? 'in favour of the purchase' : 'against the purchase'}.` },
      { text: `**(d) The supervisor**\nThe supervisor looks at job ${at(NAMES, job)} alone. Machine ${from + 1} loses this job, but it is still useful. ${chain.join(' ')} So machine ${goes + 1} is left without work. The saving is ${inr(save)} a week and not ${inr(one)}.\n\n**Advice:** ${gain > 0 ? `buy the machine and sell machine ${goes + 1}. But the margin rests on ${years} years of full use. If one of the jobs falls away earlier, the saving changes.` : `do not buy at this price. The firm should offer at most ${inr(save * weeks + scrap)}, as this is what the savings and the sale of the old machine bring.`} The table says nothing about breakdowns, training and quality. Interest on the money also ${gain > 0 ? 'eats up a part of the gain' : 'speaks against the purchase'}.` },
    ],
    guide: [
      step(1, `Best plan of today, with ${inr(before)}`),
      step(1, 'New table with a fifth row for the dummy job'),
      step(1, `Best plan with the new machine, with ${inr(after)}`),
      step(1, `Machine ${goes + 1} named as the one to sell`),
      step(1, `Saving of ${inr(save)} a week set against the net price of ${inr(cost)}`),
      step(1, 'Slip of the supervisor explained: one job was looked at, not the whole plan'),
      step(1, 'Clear advice with a point beyond the table'),
    ],
    watch: [
      'The machine whose job is taken over is not always the one that goes.',
      'With five machines and four jobs, the dummy is a job.',
      'Compare the savings with the price less the sale of the old machine.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(Number));
  const [p, q] = [only(drop(t, 4)), only(withDummy(t))];
  if (!p || !q) return false;
  const [before, after] = [total(t, p), total(withDummy(t), q)];
  const cost = grab(s, /on offer for ₹ ([\d,]+)/) - grab(s, /can be sold for ₹ ([\d,]+)/);
  return agrees(s, { before, after, save: before - after, gain: Math.abs((before - after) * grab(s, /used for (\d) years/) * 50 - cost) });
}
export const machineUnit = unitsFor('N06')(2, 'Which machine goes?', 'The best plan with and without a new machine, the old machine to sell, and whether the price comes back', { build: drawUntil(build, 4000), verify });
