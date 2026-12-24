/** T26.d2: a fixed penalty for a late end, and a supplier who takes the uncertainty out of one activity. */
import { toDecimals } from '@/engine/math/round';
import { expectedTime, pathSpread, variance } from '@/engine/operations/pert';
import { estimateTable } from '@/generators/T/T26.plans';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, letter, listed, pickProject, pickUnit, rupeeCheck, span, timeCheck } from './T24.kit';
import { BELL, FORMULA, HALF, areaTable, estimateFor, estimatesWorked, jobsOf, readArea, tableArea, zText } from './T26.kit';
import { agrees, inr, pickFirm, step, unitsFor } from './kit';

/** Deviations of the path before; the first activity is the one whose time can be made certain. */
const SETS = [[3, 2, 2, 2, 2], [3, 4], [3, 1, 1, 1, 2, 3], [6, 4, 4, 4, 4], [6, 8]] as const;

function build(rng: Rng): DeskSheet | null {
  const u = pickUnit(rng);
  const set = rng.pick(SETS);
  const order = rng.shuffle(set.map((sd, i) => ({ sd, buy: i === 0 })));
  const xs = order.map((o, i) => ({ id: 'ABCDEF'.charAt(i), buy: o.buy, ...estimateFor(rng, rng.int(o.sd + 4, o.sd + 16), o.sd) }));
  if (xs.some((x) => x.optimistic < 1)) return null;
  const now = pathSpread(xs);
  const x = xs.find((y) => y.buy) as (typeof xs)[number];
  const sure = expectedTime(x);
  const later = Math.sqrt(now.variance - variance(x));
  const gap = (rng.int(1, 4) * now.sd * 2) / 5;
  const date = now.mean + gap;
  const [z1, z2] = [gap / now.sd, gap / later];
  const [a1, a2] = [tableArea(z1), tableArea(z2)];
  const amount = rng.int(20, 90) * 10000;
  const before = Math.round((0.5 - a1) * amount);
  const after = Math.round((0.5 - a2) * amount);
  const cost = Math.round(((before - after) * rng.pick([0.5, 0.6, 0.7, 1.3, 1.5])) / 1000) * 1000;
  const total = after + cost;
  const gain = before - total;
  if (cost < 2000 || Math.abs(gain) < 1500 || before === cost) return null;
  const late = (a: number) => toDecimals(0.5 - a, 4);
  return {
    prompt: {
      text: `The critical path of a project of ${pickFirm(rng)} to ${pickProject(rng)} consists of the activities ${listed(xs.map((y) => y.id))}, done one after another. The table shows three estimates of their times in ${u}. If the project takes more than ${span(date, u)}, a fixed penalty of ${inr(amount)} is due.\n\n(a) Work out the expected length of the path and its standard deviation.\n(b) What penalty is to be expected on average?\n(c) A supplier offers to do activity ${x.id} in exactly ${span(sure, u)}, for ${inr(cost)} more than it costs now. What would then be the standard deviation of the path, and the expected penalty?\n(d) Should the firm accept the offer? Name one reason for the other choice that the figures do not show.`,
      tables: [estimateTable(xs), areaTable([0.4, 0.5, 0.8, 1, 1.2, 1.5, 1.6, 2])],
    },
    conventions: [FORMULA, BELL, HALF, 'Only the critical path is looked at. The firm decides by average cost.'],
    checkpoints: [
      timeCheck('length', `Expected length of the path (${u})`, now.mean, 'Add the expected times of all activities of the path.'),
      timeCheck('sd', `Standard deviation of the path (${u})`, now.sd, 'Add the variances, and take the root.'),
      rupeeCheck('before', 'Expected penalty as things stand', before, 'The penalty is due only if the end lies beyond the date.'),
      timeCheck('later', `Standard deviation with the supplier (${u})`, later, `The variance of ${x.id} drops out.`, (o) => Math.sqrt(Math.max(0, (o.sd ?? 0) ** 2 - variance(x)))),
      rupeeCheck('after', 'Expected penalty with the supplier', after, 'The distance of the date is the same, but the standard deviation is smaller.'),
      rupeeCheck('total', 'Average cost of the offer: its price and the penalty still to be expected', total, 'The supplier has to be paid in any case.', (o) => (o.after ?? 0) + cost),
    ],
    answer: [
      { text: '**(a) Length and spread**', tables: [estimatesWorked(xs, u)] },
      { text: `Expected length: ${xs.map((y) => expectedTime(y)).join(' + ')} = **${span(now.mean, u)}**.\nVariance: ${xs.map((y) => variance(y)).join(' + ')} = ${now.variance}. Standard deviation: √${now.variance} = **${now.sd} ${u}**.` },
      { text: `**(b) As things stand**\nz = (${date} − ${now.mean}) ÷ ${now.sd} = ${zText(z1)}, area ${toDecimals(a1, 4)}.\nChance of being late: 0.5 − ${toDecimals(a1, 4)} = ${late(a1)}.\nExpected penalty: ${late(a1)} × ${inr(amount)} = **${inr(before)}**.` },
      { text: `**(c) With the supplier**\nThe expected time of ${x.id} is ${sure} already, so the expected length stays at ${now.mean}. But the time is now certain, and its variance of ${variance(x)} drops out: ${now.variance} − ${variance(x)} = ${now.variance - variance(x)}. Standard deviation: √${now.variance - variance(x)} = **${later} ${u}**.\nz = ${date - now.mean} ÷ ${later} = ${zText(z2)}, area ${toDecimals(a2, 4)}. Chance of being late: ${late(a2)}.\nExpected penalty: ${late(a2)} × ${inr(amount)} = **${inr(after)}**.` },
      {
        text: `**(d) Decision**\nThe offer costs ${inr(cost)} and leaves an expected penalty of ${inr(after)}: together **${inr(total)}**, against ${inr(before)} without it. ${gain > 0 ? `The firm should accept. On average it is ${inr(gain)} better off.` : `The firm should decline. On average the offer would make it ${inr(-gain)} worse off.`}\n${gain > 0 ? 'A reason to decline all the same: the firm learns nothing if others do the work, and it depends on a supplier who may fail.' : 'A reason to accept all the same: the penalty comes as one large sum. A firm that could hardly bear it may pay for more certainty. Its good name with the client counts too.'}`,
      },
    ],
    guide: [
      step(1, `Expected times of the activities, and their sum of ${now.mean}`),
      step(1, `Variances added, and the root taken: ${now.sd}`),
      step(1, `z of ${zText(z1)} and a chance of ${late(a1)} to be late`),
      step(1, `Expected penalty of ${inr(before)}`),
      step(1, `Variance of ${x.id} taken out: standard deviation ${later}, expected length unchanged`),
      step(1, `New chance of ${late(a2)} and expected penalty of ${inr(after)}`),
      step(1, `Price of the offer added, a clear decision, and one reason that the figures do not show`),
    ],
    watch: [
      'Do not take the deviation of one activity off the deviation of the path. Work with the variances.',
      'Use the chance of being late, and not that of being in time.',
      'Do not compare the price of the offer with the whole old penalty. A part of the risk remains.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const xs = jobsOf(s);
  const now = pathSpread(xs);
  const id = letter(s, /to do activity ([A-F]) in/);
  const sure = grab(s, /in exactly (\d+)/);
  const then = pathSpread(xs.map((x) => (x.id === id ? { ...x, optimistic: sure, likely: sure, pessimistic: sure } : x)));
  const date = grab(s, /more than (\d+) (?:days|weeks)/);
  const amount = grab(s, /penalty of ₹ ?([\d,]+)/);
  const late = (p: typeof now) => Math.round((0.5 - readArea({ prompt: s.prompt }, (date - p.mean) / p.sd)) * amount);
  return then.mean === now.mean && agrees(s, { length: now.mean, sd: now.sd, before: late(now), later: then.sd, after: late(then), total: late(then) + grab(s, /for ₹ ?([\d,]+) more/) });
}

export const penaltyUnit = unitsFor('T26')(2, 'A penalty, and the price of certainty', 'Length and spread of a path, the expected penalty, and an offer that makes one activity certain', { build, verify });
