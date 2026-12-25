/** N11.d3: a fixed penalty for a late end, and two offers of help: one makes a step shorter, the other makes a step certain. Neither, one or both. */
import { schedule } from '@/engine/operations/network';
import { chanceBy, pathRisks, zOf } from '@/engine/operations/pertRisk';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { FORMULA, HALF, ROUND, at, chain, chanceCheck, chanceLine, drawUntil, estimatesWorked, four, jobPath, money, normalTable, ownChance, pct, pertTable, pickPlan, plainCheck, printedChance, readPert, root, rupeeCheck, span, steady, two, unclear, type PertJob } from './N11.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const weeks = (n: number) => span(n, 'weeks');
/** Deviations of A, B, C and D on the critical path. C is the step that can be made certain. */
const PATTERNS = [[1, 2, 4, 2], [2, 2, 2, 2], [1, 3, 5, 1], [1, 4, 4, 4], [2, 1, 4, 2], [2, 2, 5, 1]] as const;
const NAMES = ['Neither', 'Second team only', 'Fixed contract only', 'Both'] as const;

function build(rng: Rng): DeskSheet | null {
  const sds = rng.pick(PATTERNS);
  const main = chain(rng, sds.map((s) => [rng.int(s + 5, s + 11), s] as const));
  const [a, b, c, d] = main as [PertJob, PertJob, PertJob, PertJob];
  const cut = rng.int(1, 3);
  const [side] = chain(rng, [[b.time + c.time - cut - rng.int(6, 8), 1]], 4) as [PertJob];
  const jobs: PertJob[] = [a, b, c, { ...d, after: ['C', 'E'] }, { ...side, after: ['A'] }];
  if (jobs.some((j) => j.optimistic < 1) || b.optimistic - cut < 1) return null;
  const mean = schedule(jobs).duration;
  const [wide, narrow] = [root(sds), root(sds.filter((_, i) => i !== 2))];
  const date = mean + rng.pick([-2, -1, 1, 2, 3, 4]);
  const cases = [[mean, wide], [mean - cut, wide], [mean, narrow], [mean - cut, narrow]] as [number, number][];
  if (cases.some(([m, s]) => m === date || !steady(date, m, s) || Math.abs(zOf(date, m, s)) > 3)) return null;
  const chances = cases.map(([m, s]) => chanceBy(date, m, s));
  if (unclear(pct(at(chances, 0))) || unclear(pct(at(chances, 3)))) return null;
  const penalty = rng.step(2000000, 6000000, 500000);
  const [team, contract] = [rng.step(100000, 900000, 20000), rng.step(60000, 700000, 20000)];
  const help = [0, team, contract, team + contract];
  const fines = chances.map((p) => money((1 - p) * penalty));
  const totals = fines.map((f, i) => f + at(help, i));
  const best = totals.indexOf(Math.min(...totals));
  const order = [...totals].sort((x, y) => x - y);
  if (at(order, 1) - at(order, 0) < 20000 || (best === 3 && rng.bool(0.65))) return null;
  // Only prices near what the help is worth make a question of it.
  if (team > 1.8 * (at(fines, 0) - at(fines, 1)) || contract > Math.max(150000, 1.8 * Math.abs(at(fines, 0) - at(fines, 2)))) return null;
  const plan = pickPlan(rng);
  const path = at(pathRisks(jobs), 0);
  const other = a.time + side.time + d.time;
  const gain = at(fines, 0) - at(fines, 2);
  const gainThen = at(fines, 1) - at(fines, 3);
  const early = date < mean;
  const reason = best === 0 ? 'Each offer, and both together, cost more than they take off the expected penalty.'
    : best === 1 ? `The second team costs ${inr(team)} and takes ${inr(at(fines, 0) - at(fines, 1))} off the expected penalty. ${gainThen > 0 ? `With the team at work, the contract would take off ${inr(gainThen)} more, but it costs ${inr(contract)}.` : 'With the team at work, the contract would not lower the expected penalty any more.'}`
      : best === 2 ? `The contract costs ${inr(contract)} and takes ${inr(gain)} off the expected penalty. The second team would then take off another ${inr(at(fines, 2) - at(fines, 3))}, but it costs ${inr(team)}.`
        : `Together, the offers cost ${inr(team + contract)} and take ${inr(at(fines, 0) - at(fines, 3))} off the expected penalty. No plan with one of them, or none, comes as low.`;
  return {
    prompt: {
      text: `${plan.who} is to ${plan.job}. The table shows three estimates for each activity, in weeks. The project must be finished within **${date} weeks**. If it is not, the firm pays a fixed penalty of ${inr(penalty)}, however late it is.\n\nTwo offers of help are on the table:\n- **Second team:** all three estimates for B become ${weeks(cut)} shorter. This costs ${inr(team)}.\n- **Fixed contract:** a partner does C in exactly its expected time, neither sooner nor later. This costs ${inr(contract)} more than doing C in the firm.\n\nThe firm may accept one offer, both or neither.\n\n(a) Find the critical path, its expected length and its standard deviation.\n(b) How likely is the project to be in time without help? What is the expected penalty?\n(c) Find the chance and the expected penalty for each of the other three plans.\n(d) Which plan do you recommend?\n(e) The expected time of C stays the same under the fixed contract. Without the second team, does the contract still change the chance to be in time? Explain.`,
      tables: [pertTable(jobs), normalTable(rng, cases.map(([m, s]) => zOf(date, m, s)))],
    },
    conventions: [FORMULA, HALF, `Only the critical path is looked at, with its own variance. It stays the longest by several weeks in all plans.`, 'The length of a path follows a normal curve. No activity depends on another in how long it takes.', ROUND, 'The firm goes by the expected penalty and the cost of the help.'],
    checkpoints: [
      plainCheck('mean', 'Expected length of the critical path, in weeks', mean, 'Add the expected times along the longest path.'),
      chanceCheck('none', 'Chance to be in time without help', pct(at(chances, 0)), 'On which side of the expected end does the date lie?', ownChance(date, wide, 'mean')),
      rupeeCheck('fine', 'Expected penalty without help', at(fines, 0), 'Penalty times the chance to be late.'),
      chanceCheck('both', 'Chance to be in time with both offers', pct(at(chances, 3)), 'The average falls because of B, the spread because of C.', (own) => { const m = (own.mean ?? 0) - cut; return m === date ? 50 : 100 * chanceBy(date, m, narrow); }),
      rupeeCheck('best', 'Help and expected penalty together, at the plan you recommend', at(totals, best), 'Compare the four sums.'),
    ],
    answer: [
      { text: '**(a) Critical path**', tables: [estimatesWorked(jobs, 'weeks')] },
      { text: `${jobPath(path.path)}: ${main.map((j) => j.time).join(' + ')} = **${mean}** weeks. The other path, A – E – D, takes ${other} weeks.\nVariance: ${sds.map((s) => s * s).join(' + ')} = ${path.variance}. Standard deviation: √${path.variance} = **${two(wide)}** weeks.` },
      { text: `**(b) Without help**\n${chanceLine(date, mean, wide)}, or about **${Math.round(pct(at(chances, 0)))}%**.\nExpected penalty: (1 − ${four(at(chances, 0))}) × ${inr(penalty)} = **${inr(at(fines, 0))}**` },
      { text: `**(c) The other plans**\n- **Second team:** the expected length falls to ${mean - cut} weeks. The spread stays, as all three estimates move together. ${chanceLine(date, mean - cut, wide)}.\n- **Fixed contract:** the length stays ${mean} weeks. The variance of C, ${at(sds, 2) ** 2}, goes. Standard deviation: √${path.variance - at(sds, 2) ** 2} = ${two(narrow)}. ${chanceLine(date, mean, narrow)}.\n- **Both:** ${mean - cut} weeks, with a standard deviation of ${two(narrow)}. ${chanceLine(date, mean - cut, narrow)}, or about **${Math.round(pct(at(chances, 3)))}%**.` },
      {
        text: `**(d) Recommendation**\n${best === 0 ? '**Accept neither offer.**' : best === 3 ? '**Accept both offers.**' : `**Accept the ${best === 1 ? 'second team' : 'fixed contract'} only.**`} ${reason}`,
        tables: [{ caption: 'Four plans (₹)', head: ['Plan', 'In time', 'Late', 'Expected penalty', 'Help', 'Total'], rows: NAMES.map((n, i) => [n, four(at(chances, i)), four(1 - at(chances, i)), num(at(fines, i)), at(help, i) === 0 ? 'Nil' : num(at(help, i)), i === best ? `**${num(at(totals, i))}**` : num(at(totals, i))]) }],
      },
      { text: `**(e) Certainty without speed**\nYes. The contract brings the likely ends closer to the middle, week ${mean}. ${early ? `But the date, week ${date}, lies before the middle. To meet it, the firm needs luck, and with less spread there is less luck. The chance falls from ${four(at(chances, 0))} to ${four(at(chances, 2))}. By itself, the contract does harm.` : `The date, week ${date}, lies after the middle. With less spread, fewer cases go beyond it. The chance rises from ${four(at(chances, 0))} to ${four(at(chances, 2))}.`}` },
    ],
    guide: [
      step(1, `Critical path ${jobPath(path.path)} with ${mean} weeks and a standard deviation of ${two(wide)}`),
      step(0.5, `Chance of about ${Math.round(pct(at(chances, 0)))}% without help`),
      step(0.5, `Expected penalty of ${inr(at(fines, 0))}`),
      step(1, 'Second team: shorter average, same spread, new chance'),
      step(1, 'Fixed contract: same average, smaller spread, new chance'),
      step(1, 'Both offers together, worked out and not just added up'),
      step(1, `Four totals compared, with the recommendation: ${best === 0 ? 'neither offer' : best === 3 ? 'both offers' : `the ${best === 1 ? 'second team' : 'fixed contract'} only`}`),
      step(1, 'Effect of less spread explained by the place of the date'),
    ],
    watch: [
      'When all three estimates fall by the same weeks, the spread does not change.',
      'Take the variance of C off, and only then the root. Standard deviations are not subtracted.',
      'The gain of both offers is not the sum of the two single gains.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = readPert({ prompt: s.prompt });
  const by = Object.fromEntries(jobs.map((j) => [j.id, { m: (j.optimistic + 4 * j.likely + j.pessimistic) / 6, v: ((j.pessimistic - j.optimistic) / 6) ** 2 }]));
  const get = (id: string) => by[id] as { m: number; v: number };
  const main = ['A', 'B', 'C', 'D'].map(get);
  const mean = main.reduce((x, j) => x + j.m, 0);
  if (get('A').m + get('E').m + get('D').m >= mean - 3) return false;
  const v = main.reduce((x, j) => x + j.v, 0);
  const rs = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
  const [fine, team, contract] = rs as [number, number, number];
  const date = Number(/within \*\*(\d+) weeks/.exec(s.prompt.text)?.[1]);
  const cut = Number(/become (\d+) weeks? shorter/.exec(s.prompt.text)?.[1]);
  const p = (m: number, x: number) => printedChance(s, date, m, Number(two(Math.sqrt(x))));
  const c = [p(mean, v), p(mean - cut, v), p(mean, v - get('C').v), p(mean - cut, v - get('C').v)] as [number, number, number, number];
  const sums = c.map((x, i) => Math.round(fine * (1 - x)) + [0, team, contract, team + contract][i]!);
  return agrees(s, { mean, none: Math.round(100 * c[0]), fine: Math.round(fine * (1 - c[0])), both: Math.round(100 * c[3]), best: Math.min(...sums) });
}
export const helpUnit = unitsFor('N11')(3, 'Speed, certainty, both or neither', 'Chance of a date, the expected penalty, and which of two offers of help to accept', { build: drawUntil(build, 1500), verify });
