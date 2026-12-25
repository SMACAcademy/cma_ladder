/** T26.d3: two chains of work side by side, the longer one steady and the shorter one uncertain: which of them endangers the date? */
import { toDecimals } from '@/engine/math/round';
import { pathSpread } from '@/engine/operations/pert';
import type { Job } from '@/engine/operations/network';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, jobPath, pickProject, pickUnit, span, timeCheck } from './T24.kit';
import { FORMULA, HALF, areaTable, chanceCheck, estimateFor, estimatesWorked, jobPaths, jobsOf, pct, pertTable, readArea, tableArea, zText, type PertJob } from './T26.kit';
import { agrees, pickFirm, step, unitsFor } from './kit';

const STEADY = [[1, 1, 1, 1], [1, 2, 2]] as const;
const WILD = [[2, 4, 4], [2, 2, 2, 2], [3, 4], [1, 2, 2, 4], [4, 4, 4, 4], [2, 3, 6]] as const;
const root = (sds: readonly number[]) => Math.sqrt(sds.reduce((s, x) => s + x * x, 0));
/** How many deviations each path lies before the date, where all chances round without doubt. */
const DATES = [[1, 0.5], [1, 0.75], [1.5, 0.75], [2, 0.5], [2, 1], [2, 1.25]] as const;
/** All cases with whole dates in which the steady path is the longer one. */
const CASES = STEADY.flatMap((steady) => WILD.flatMap((wild) => DATES.map(([za, zb]) => ({ steady, wild, za, zb, ahead: zb * root(wild) - za * root(steady) }))))
  .filter((c) => c.ahead > 0 && Number.isInteger(c.ahead) && Number.isInteger(c.za * root(c.steady)));

/** Activities one after another; `total` fixes the expected length of the chain through its last activity. */
function chain(rng: Rng, sds: readonly number[], first: number, total?: number): PertJob[] {
  let left = total ?? 0;
  return rng.shuffle(sds).map((sd, i) => {
    const id = 'ABCDEFGH'.charAt(first + i);
    const time = total !== undefined && i === sds.length - 1 ? left : rng.int(sd + 4, sd + 11);
    left -= time;
    const job: Job = { id, time, after: i === 0 ? [] : ['ABCDEFGH'.charAt(first + i - 1)] };
    return { ...job, ...estimateFor(rng, time, sd) };
  });
}

function build(rng: Rng): DeskSheet | null {
  const u = pickUnit(rng);
  const { steady, wild, za, zb, ahead } = rng.pick(CASES);
  const p = chain(rng, steady, 0);
  const a = pathSpread(p);
  const date = a.mean + za * a.sd;
  // The longer path is the steady one, and still the other one is more likely to miss the date.
  const q = chain(rng, wild, p.length, a.mean - ahead);
  const jobs = [...p, ...q];
  if (jobs.some((j) => j.optimistic < 1)) return null;
  const b = pathSpread(q);
  const [ca, cb] = [0.5 + tableArea(za), 0.5 + tableArea(zb)];
  const both = pct(ca * cb);
  const [namesP, namesQ] = [jobPath(p.map((j) => j.id)), jobPath(q.map((j) => j.id))];
  const work = (x: typeof a, z: number) => `(${date} − ${x.mean}) ÷ ${x.sd} = ${zText(z)}`;
  return {
    prompt: {
      text: `A project of ${pickFirm(rng)} to ${pickProject(rng)} has two chains of work that go on side by side. The table shows three estimates of the time of each activity in ${u}. The project must be finished within ${span(date, u)}.\n\n(a) Find the two paths, with the expected length and the standard deviation of each.\n(b) How likely is each path to be finished in time?\n(c) How likely is the whole project to be finished in time? Compare this with the figure that PERT gives.\n(d) Which path needs more attention, and why? What else does PERT take for granted? Name two points.`,
      tables: [pertTable(jobs), areaTable([0.25, 0.5, 0.75, 1, 1.25, 1.5, 2])],
    },
    conventions: [FORMULA, HALF, 'The time of each path follows a normal curve. No activity depends on another in how long it takes.', 'The project is finished when both paths are.'],
    checkpoints: [
      timeCheck('first', `Expected length of the path that starts with ${p[0]?.id} (${u})`, a.mean, 'Add the expected times of its activities.'),
      timeCheck('second', `Expected length of the path that starts with ${q[0]?.id} (${u})`, b.mean, 'Add the expected times of its activities.'),
      timeCheck('spread', `Standard deviation of the path that starts with ${q[0]?.id} (${u})`, b.sd, 'Add the variances of its activities, and take the root.'),
      chanceCheck('one', `Chance that the path starting with ${p[0]?.id} is in time`, pct(ca), 'One half, and the area of the table on top.', (o) => pct(0.5 + tableArea(Number(toDecimals((date - (o.first ?? 0)) / a.sd, 2))) * Math.sign(date - (o.first ?? 0)))),
      chanceCheck('two', `Chance that the path starting with ${q[0]?.id} is in time`, pct(cb), 'One half, and the area of the table on top.', (o) => pct(0.5 + tableArea(Number(toDecimals((date - (o.second ?? 0)) / Math.max(o.spread ?? 1, 0.1), 2))) * Math.sign(date - (o.second ?? 0)))),
      chanceCheck('both', 'Chance that the whole project is in time', both, 'Both paths must be in time, so the two chances are multiplied.', (o) => ((o.one ?? 0) * (o.two ?? 0)) / 100),
    ],
    answer: [
      { text: '**(a) The two paths**', tables: [estimatesWorked(jobs, u)] },
      { text: `${namesP}: expected length ${p.map((j) => j.time).join(' + ')} = **${a.mean}**, variance ${a.variance}, standard deviation √${a.variance} = **${a.sd}**.\n${namesQ}: expected length ${q.map((j) => j.time).join(' + ')} = **${b.mean}**, variance ${b.variance}, standard deviation √${b.variance} = **${b.sd}**.\nBy expected times, ${namesP} is the critical path.` },
      { text: `**(b) Each path by itself**\n${namesP}: z = ${work(a, za)}, area ${toDecimals(tableArea(za), 4)}. Chance: 0.5 + ${toDecimals(tableArea(za), 4)} = ${toDecimals(ca, 4)}, about **${Math.round(pct(ca))}%**.\n${namesQ}: z = ${work(b, zb)}, area ${toDecimals(tableArea(zb), 4)}. Chance: 0.5 + ${toDecimals(tableArea(zb), 4)} = ${toDecimals(cb, 4)}, about **${Math.round(pct(cb))}%**.` },
      { text: `**(c) The whole project**\nBoth paths have to be in time: ${toDecimals(ca, 4)} × ${toDecimals(cb, 4)} = ${toDecimals(ca * cb, 4)}, about **${Math.round(both)}%**.\nPERT looks at the critical path only and gives ${Math.round(pct(ca))}%. That is too hopeful, as it leaves out the danger from the other path.` },
      { text: `**(d) Where to look**\n${namesQ} needs more attention, though it is shorter by ${span(a.mean - b.mean, u)}. Its times are far less certain, so it is the more likely one to miss the date.\nPERT also takes for granted:\n- that the three estimates are good. The formulas cannot put bad ones right.\n- that the times do not depend on each other. One strike or one monsoon can delay many activities at once.\n- that the length of a path follows a normal curve. With few activities this is only roughly so.` },
    ],
    guide: [
      step(1, `Expected times, and lengths of ${a.mean} and ${b.mean}`),
      step(1, `Variances added for each path, with deviations of ${a.sd} and ${b.sd}`),
      step(1, `Chance of about ${Math.round(pct(ca))}% for ${namesP}`),
      step(1, `Chance of about ${Math.round(pct(cb))}% for ${namesQ}`),
      step(1, `Chances multiplied: about ${Math.round(both)}% for the project, less than the figure of PERT`),
      step(1, `${namesQ} named as the greater danger, because of its spread`),
      step(1, 'Two more points that PERT takes for granted, each explained in a sentence'),
    ],
    watch: [
      'Do not add the variances of the two paths. They run side by side, and not one after the other.',
      'The critical path is found by expected times, but danger also depends on the spread.',
      'For “both in time”, multiply the chances. Do not take their average.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = jobsOf(s);
  const paths = jobPaths(jobs).map((p) => pathSpread(p.map((id) => jobs.find((j) => j.id === id) as PertJob)));
  const [a, b] = paths;
  if (!a || !b || paths.length !== 2) return false;
  const date = grab(s, /finished within (\d+)/);
  const chance = (x: typeof a) => 0.5 + readArea({ prompt: s.prompt }, Number(toDecimals((date - x.mean) / x.sd, 2)));
  return agrees(s, { first: a.mean, second: b.mean, spread: b.sd, one: Math.round(100 * chance(a)), two: Math.round(100 * chance(b)), both: Math.round(100 * chance(a) * chance(b)) });
}

export const twoPathsUnit = unitsFor('T26')(3, 'The shorter path may be the greater danger', 'Two paths with their spreads, the chance of each, the chance of the whole project, and the limits of PERT', { build, verify });
