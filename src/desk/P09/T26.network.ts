/** T26.d1: a network with three estimates for each activity: critical path, spread, the chance of a date, and a safe date. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { jobPath, longestFirst, grab, pathsTable, pickProject, pickUnit, span, timeCheck } from './T24.kit';
import { BELL, FORMULA, HALF, areaTable, chanceCheck, criticalSpread, drawPert, estimatesWorked, jobsOf, pct, pertTable, tableArea, unclear, zText } from './T26.kit';
import { agrees, pickFirm, step, unitsFor } from './kit';

const SAFE = [[90, 1.28], [95, 1.65], [98, 2.05], [99, 2.33]] as const;

function build(rng: Rng): DeskSheet | null {
  const u = pickUnit(rng);
  const jobs = drawPert(rng);
  if (!jobs) return null;
  const c = criticalSpread(jobs);
  const z = rng.pick([0.5, 1, 1.5, 2]) * (rng.next() < 0.5 ? 1 : -1);
  if (!Number.isInteger(z * c.sd)) return null;
  const date = c.mean + z * c.sd;
  const area = tableArea(z);
  const chance = pct(z > 0 ? 0.5 + area : 0.5 - area);
  const [level, safe] = rng.pick(SAFE);
  const exact = Number(toDecimals(c.mean + safe * c.sd, 2));
  const promise = Math.ceil(exact);
  if (unclear(chance) || promise === exact) return null;
  const on = c.path.map((id) => jobs.find((j) => j.id === id) as (typeof jobs)[number]);
  const sds = on.map((j) => (j.pessimistic - j.optimistic) / 6);
  return {
    prompt: {
      text: `${pickFirm(rng)} plans to ${pickProject(rng)}. Work of this kind is new to it, so three estimates in ${u} were made for the time of each activity.\n\n(a) Work out the expected time and the variance of each activity.\n(b) Find the critical path, the expected length of the project and its standard deviation.\n(c) The client asks for an end within ${span(date, u)}. How likely is that?\n(d) Which date, in whole ${u}, can the firm promise with a chance of at least ${level}%? For ${level}%, z is ${safe}.`,
      tables: [pertTable(jobs), areaTable([0.5, 1, 1.5, 2])],
    },
    conventions: [FORMULA, BELL, HALF, 'Only the critical path is looked at. The project starts at time 0.'],
    checkpoints: [
      timeCheck('length', `Expected length of the project (${u})`, c.mean, 'First the expected time of every activity, then the longest path.'),
      timeCheck('variance', 'Variance of the critical path', c.variance, 'Add the variances of the activities on this path only.'),
      timeCheck('sd', `Standard deviation of the critical path (${u})`, c.sd, 'The root of the variance.', (o) => Math.sqrt(o.variance ?? 0)),
      chanceCheck('chance', `Chance of an end within ${span(date, u)}`, chance, z > 0 ? 'The date lies after the expected end, so the chance is above 50%.' : 'The date lies before the expected end, so the chance is below 50%.'),
      timeCheck('promise', `Date to be promised (${u} from the start)`, promise, 'Expected length plus z standard deviations, rounded up.', (o) => Math.ceil(Number(toDecimals((o.length ?? 0) + safe * (o.sd ?? 0), 2)))),
    ],
    answer: [
      { text: '**(a) Expected times and variances**', tables: [estimatesWorked(jobs, u)] },
      { text: '**(b) Critical path**', tables: [pathsTable(jobs, u)] },
      { text: `The critical path is ${jobPath(c.path)}, with an expected length of **${span(c.mean, u)}**.\nVariance of this path: ${on.map((j, i) => `${(sds[i] as number) ** 2} (${j.id})`).join(' + ')} = **${c.variance}**. Standard deviation: √${c.variance} = **${c.sd} ${u}**.` },
      { text: `**(c) An end within ${span(date, u)}**\nz = (${date} − ${c.mean}) ÷ ${c.sd} = ${z < 0 ? '−' : ''}${zText(Math.abs(z))}. The table gives an area of ${toDecimals(area, 4)}.\nChance: 0.5 ${z > 0 ? '+' : '−'} ${toDecimals(area, 4)} = ${toDecimals(0.5 + Math.sign(z) * area, 4)}, that is, about **${Math.round(chance)}%**.\nThe date lies ${z > 0 ? 'after' : 'before'} the expected end, so the chance must be ${z > 0 ? 'above' : 'below'} one half.` },
      { text: `**(d) A date for ${level}%**\n${c.mean} + ${safe} × ${c.sd} = ${exact}. Rounded up, the firm can promise an end after **${span(promise, u)}**. A promise of ${span(c.mean, u)} would be broken in about half of all cases.\nThe figures look at the critical path only${longestFirst(jobs)[1] ? `. ${jobPath(longestFirst(jobs)[1]?.p ?? [])}, with ${longestFirst(jobs)[1]?.t} ${u}, can be late as well, so a little more reserve does no harm` : ''}.` },
    ],
    guide: [
      step(1, 'Expected times of all activities by the formula with the weights 1, 4 and 1'),
      step(1, 'Variances of all activities, each the square of a sixth of the range'),
      step(1, `Critical path ${jobPath(c.path)}, ${span(c.mean, u)}, found with the expected times`),
      step(1, `Variances added along this path: ${c.variance}`),
      step(1, `Standard deviation ${c.sd}, as the root of that sum`),
      step(1, `z and the area used for the chance of about ${Math.round(chance)}%`),
      step(1, `Date with a reserve of ${safe} standard deviations: ${promise}`),
    ],
    watch: [
      'Do not find the critical path with the most likely times.',
      'Never add standard deviations. Add variances, and take the root at the end.',
      'The area of the table is not yet the chance. Add it to one half, or take it off.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const c = criticalSpread(jobsOf(s));
  const z = (grab(s, /an end within (\d+)/) - c.mean) / c.sd;
  const area = Number(s.prompt.tables?.[1]?.rows.find((r) => Number(r[0]) === Math.abs(z))?.[1]);
  const safe = Number(/%, z is (\d\.\d+)/.exec(s.prompt.text)?.[1]);
  return agrees(s, { length: c.mean, variance: c.variance, sd: c.sd, chance: Math.round(100 * (0.5 + Math.sign(z) * area)), promise: Math.ceil(Number(toDecimals(c.mean + safe * c.sd, 2))) });
}

export const networkUnit = unitsFor('T26')(1, 'A project with three estimates', 'Expected times, the critical path and its spread, the chance of the client’s date, and a safe date', { build, verify });
