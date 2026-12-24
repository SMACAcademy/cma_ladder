/**
 * Q27 comparing speeds over one distance (c3) and relative speed (c4). Each verify reads the printed
 * figures back and checks the answer by following both travellers.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import {
  SAME_LINE,
  STEADY,
  TRAVELLERS,
  TWO_DP,
  answerText,
  at,
  clock,
  err,
  hoursIn,
  inUnits,
  kmIn,
  kmhIn,
  mcqMeta,
  minutesIn,
  near,
  numericMcq,
  person,
  plain,
  readNumber,
  roundSafe,
  shows,
  textMcq,
  withRetries,
  type McqBody,
} from './Q27.shared';

const ONE_DP_NOTE = 'Times in the options are shown to one decimal place.';

// ---------------------------------------------------------------- c3: speeds in a ratio

export const inverseRatioTemplate: Template<McqQuestion> = {
  ...mcqMeta('time-from-speed-ratio', 'c3', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const [a, b] = rng.pick([[3, 4], [4, 5], [5, 6], [2, 3], [3, 5], [4, 3], [5, 4], [6, 5], [3, 2], [5, 3], [5, 7], [7, 5]] as const);
    const t = b * rng.int(4, 15);
    const ans = (t * a) / b;
    if (t < 20 || t > 90) return null;
    // Each pair is slower, then faster, so the ratio never makes a tractor outrun a jeep.
    const [slow, fast] = rng.pick([['bus', 'car'], ['tractor', 'jeep'], ['loaded lorry', 'empty lorry'], ['cycle rickshaw', 'electric rickshaw'], ['moped', 'motorcycle']] as const);
    const [x, y] = a < b ? [slow, fast] : [fast, slow];
    const article = (w: string) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
    return numericMcq(rng, {
      prompt: rich(`The speeds of ${article(x)} and ${article(y)} are in the ratio ${a}:${b}. The ${x} covers a certain route in ${t} minutes. How long does the ${y} take on the same route?`),
      conventions: [STEADY, ONE_DP_NOTE],
      hints: ['Over one distance, the faster traveller takes less time.', 'The times are in the reverse ratio of the speeds.'],
      working: [
        { title: 'Ratio of times', text: `${x} : ${y} = ${b}:${a}` },
        { title: 'Time', text: `${t} × ${a}/${b} = ${plain(ans)} minutes` },
      ],
      explanation: `For the same distance time varies inversely as speed, so the ${y} takes ${t} × ${a}/${b} = ${plain(ans)} minutes.`,
      answer: ans,
      errors: [
        err((t * b) / a, 'Put the times in the same ratio as the speeds.', 'Over one distance the time falls when the speed rises, so the ratio is reversed.', true),
        err((t * a) / (a + b), `Shared the ${t} minutes in the ratio of the speeds.`, `The ${t} minutes belong to one traveller; they are not a total to be shared.`),
        err((t * b) / (a + b), `Shared the ${t} minutes and gave the other part.`, `The ${t} minutes belong to one traveller; they are not a total to be shared.`),
        err(t * (1 - (b - a) / a), 'Changed the time by the same fraction as the speed.', `The ${y} moves at ${b}/${a} of the speed of the ${x}, so it takes ${a}/${b} of the time.`),
      ],
      format: inUnits(1, 'minutes'),
    });
  }),
  verify(q) {
    const [, a, b] = (/ratio (\d+):(\d+)/.exec(q.prompt.text) ?? []).map(Number);
    // Equal distances: speed × time is the same for both.
    return near((a ?? NaN) * at(minutesIn(q), 0), (b ?? NaN) * readNumber(answerText(q)));
  },
};

// ---------------------------------------------------------------- c3: percentage change in speed and time

export const percentTimeTemplate: Template<McqQuestion> = {
  ...mcqMeta('percent-change-in-time', 'c3', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const up = rng.bool();
    const p = rng.pick([10, 15, 20, 25, 30, 40, 50, 60]);
    const ans = roundSafe(up ? (100 * p) / (100 + p) : (100 * p) / (100 - p), 2);
    if (ans === null) return null;
    const who = person(rng);
    const place = rng.pick(['the same route to work', 'a fixed delivery round', 'the road from the mill to the market', 'the daily school run']);
    return numericMcq(rng, {
      prompt: rich(`${who} drives ${place} ${p}% ${up ? 'faster' : 'slower'} than usual. By what percentage does the time taken ${up ? 'fall' : 'rise'}?`),
      conventions: ['The change is a percentage of the usual time.', TWO_DP],
      hints: ['Take the usual speed as 100 and the usual time as 100.', 'The distance is the same, so new time = 100 × 100 ÷ new speed.'],
      working: [
        { title: 'New speed', text: `100 ${up ? '+' : '−'} ${p} = ${up ? 100 + p : 100 - p}` },
        { title: 'Change in time', text: `${p} ÷ ${up ? 100 + p : 100 - p} × 100 = ${toDecimals(ans, 2)}%` },
      ],
      explanation: `Time varies inversely as speed: with the speed at ${up ? 100 + p : 100 - p}% of usual, the time ${up ? 'falls' : 'rises'} by ${toDecimals(ans, 2)}%.`,
      answer: ans,
      errors: [
        err(p, 'Took the time to change by the same percentage as the speed.', 'Time varies inversely as speed, so the two percentages are not equal.', true),
        // A fall of 100% or more is impossible, so that slip is left out for a faster journey at 50% and above.
        err(up && p >= 50 ? NaN : up ? (100 * p) / (100 - p) : (100 * p) / (100 + p), `Divided by ${up ? 100 - p : 100 + p} in place of ${up ? 100 + p : 100 - p}.`, 'The change in speed is divided by the new speed.'),
        err(p / 2, 'Shared the change equally between speed and time.', 'The distance is fixed; the whole change in speed shows up in the time.'),
        err(10000 / (up ? 100 + p : 100 - p), 'Gave the new time as a percentage of the usual time.', 'The question asks for the change, not for the new time.'),
      ],
      format: inUnits(2, '%'),
    });
  }),
  verify(q) {
    const p = readNumber(q.prompt.text);
    const speed = /faster/.test(q.prompt.text) ? 1 + p / 100 : 1 - p / 100;
    return shows(q, Math.abs(1 - 1 / speed) * 100);
  },
};

// ---------------------------------------------------------------- c3: usual time from a delay

export const usualTimeTemplate: Template<McqQuestion> = {
  ...mcqMeta('usual-time-from-delay', 'c3', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [p, q] = rng.pick([[2, 3], [3, 4], [4, 5], [5, 6], [3, 5], [5, 4], [6, 5], [4, 3], [3, 2], [7, 6]] as const);
    const gap = rng.step(4, 24, 2);
    const slow = p < q;
    const usual = (gap * p) / Math.abs(q - p);
    const now = (gap * q) / Math.abs(q - p);
    if (usual < 20 || usual > 120) return null;
    const who = person(rng);
    const to = rng.pick(['the office', 'the college', 'the bus stand', 'the weekly market', 'the bank']);
    return numericMcq(rng, {
      prompt: rich(`Going at ${p}/${q} of the usual speed, ${who} reaches ${to} ${gap} minutes ${slow ? 'late' : 'early'}. What is the usual time for the journey?`),
      conventions: ['The starting time and the route are the same as usual.', ONE_DP_NOTE],
      hints: [`At ${p}/${q} of the speed the journey takes ${q}/${p} of the time.`, `The ${gap} minutes are the difference between the two times.`],
      working: [
        { title: 'New time', text: `${q}/${p} of the usual time` },
        { title: 'Difference', text: `${Math.abs(q - p)}/${p} of the usual time = ${gap} minutes` },
        { title: 'Usual time', text: `${gap} × ${Math.abs(q - p) === 1 ? p : `${p}/${Math.abs(q - p)}`} = ${plain(usual)} minutes` },
      ],
      explanation: `The time becomes ${q}/${p} of usual, a change of ${Math.abs(q - p)}/${p}. That change is ${gap} minutes, so the usual time is ${plain(usual)} minutes.`,
      answer: usual,
      errors: [
        err(now, 'Gave the time taken on this journey.', `The usual time is ${gap} minutes ${slow ? 'less' : 'more'} than the time taken now.`, true),
        err(gap * p, `Multiplied the ${gap} minutes by ${p} without dividing by the difference ${Math.abs(q - p)}.`, 'The difference is a fraction of the usual time, so divide by its numerator.'),
        err((gap * q) / p, `Took the ${gap} minutes as the usual time and scaled it.`, `The ${gap} minutes are the change in time, not a journey time.`),
        err((gap * p) / (p + q), `Shared the ${gap} minutes in the ratio ${p}:${q}.`, `The ${gap} minutes are the difference of the two times, not their total.`),
        err(slow ? now + gap : usual - gap === now ? usual + gap : now - gap, slow ? 'Added the delay once more to the time taken on this journey.' : 'Added the minutes saved to the usual time.', 'The minutes given are already the whole difference between the two times.'),
      ],
      format: inUnits(1, 'minutes'),
    });
  }),
  verify(q) {
    const [, a, b] = (/at (\d+)\/(\d+) of/.exec(q.prompt.text) ?? []).map(Number);
    const usual = readNumber(answerText(q));
    const now = (usual * (b ?? NaN)) / (a ?? NaN);
    return near(Math.abs(now - usual), at(minutesIn(q), 0), 0.051) && now > usual === /late/.test(q.prompt.text);
  },
};

// ---------------------------------------------------------------- c3: late at one speed, early at another

export const lateEarlyTemplate: Template<McqQuestion> = {
  ...mcqMeta('late-and-early-distance', 'c3', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const [u, v] = rng.pick([[3, 4], [4, 5], [4, 6], [5, 6], [10, 12], [12, 15], [12, 16], [15, 20], [30, 40], [40, 50], [40, 60]] as const);
    const [a, b] = [rng.step(4, 20, 2), rng.step(2, 16, 2)];
    if (a <= b) return null;
    const d = (u * v * (a + b)) / (60 * (v - u));
    if (!near(d * 10, Math.round(d * 10)) || d < 2) return null;
    const who = person(rng);
    const how = v <= 6 ? 'Walking' : v <= 20 ? 'Cycling' : 'Driving';
    const to = rng.pick(['the training centre', 'work', 'the railway station', 'the exam hall']);
    return numericMcq(rng, {
      prompt: rich(`${how} at ${u} km/h, ${who} reaches ${to} ${a} minutes late. At ${v} km/h, starting at the same time, ${who} arrives ${b} minutes early. What is the distance to ${to}?`),
      conventions: ['Late and early are measured from the same fixed time.', 'Distances in the options are shown to one decimal place.'],
      hints: ['The two journey times differ by the late minutes plus the early minutes.', 'Distance ÷ slower speed − distance ÷ faster speed = that difference, in hours.'],
      working: [
        { title: 'Difference in time', text: `${a} + ${b} = ${a + b} minutes = ${a + b}/60 hour` },
        { title: 'Equation', text: `d/${u} − d/${v} = ${a + b}/60, so d = ${u} × ${v} ÷ (${v} − ${u}) × ${a + b}/60` },
        { title: 'Distance', text: `${plain((u * v) / (v - u))} × ${a + b}/60 = ${plain(d)} km` },
      ],
      explanation: `The slower journey takes ${a + b} minutes more than the faster one, which fixes the distance at ${plain(d)} km.`,
      answer: d,
      errors: [
        err((u * v * (a - b)) / (60 * (v - u)), 'Took the early minutes away from the late minutes.', 'One time is after the fixed time and the other before it, so the gap is their sum.', true),
        err((u * v * a) / (60 * (v - u)), 'Used the late minutes only.', 'The faster journey ends before the fixed time, which widens the gap.'),
        err((u * v * (a + b)) / (60 * (u + v)), 'Divided by the sum of the speeds.', 'd/u − d/v = d(v − u)/uv, so the difference of the speeds is needed.'),
        err((v * v * (a + b)) / (60 * (v - u)), 'Multiplied the time of the slower journey by the faster speed.', 'Each time goes with its own speed: distance = slower speed × longer time.'),
        err((u * v * (a + 2 * b)) / (60 * (v - u)), 'Counted the early minutes twice.', 'The gap is the late minutes plus the early minutes, once each.'),
        err((((u + v) / 2) * (a + b)) / 60, 'Multiplied the mean speed by the gap in time.', 'The gap is a difference between two journey times, not a journey time.'),
      ],
      format: inUnits(1, 'km'),
    });
  }),
  verify(q) {
    const [u, v] = [at(kmhIn(q), 0), at(kmhIn(q), 1)];
    const d = readNumber(answerText(q));
    const [late, early] = [at(minutesIn(q), 0), at(minutesIn(q), 1)];
    // Both journeys lead to the same fixed time.
    return near((60 * d) / u - late, (60 * d) / v + early);
  },
};

// ---------------------------------------------------------------- c4: distance apart

const PAIRS = [
  { a: 'cyclist', b: 'jogger', lo: [12, 20], hi: [6, 10], step: 1 },
  { a: 'bus', b: 'lorry', lo: [44, 60], hi: [30, 42], step: 2 },
  { a: 'car', b: 'scooter', lo: [50, 75], hi: [30, 45], step: 5 },
] as const;

export const distanceApartTemplate: Template<McqQuestion> = {
  ...mcqMeta('distance-apart', 'c4', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const p = rng.pick(PAIRS);
    const u = rng.step(p.lo[0], p.lo[1], p.step);
    const v = rng.step(p.hi[0], p.hi[1], p.step);
    const t = rng.pick([1.5, 2, 2.5, 3, 4]);
    const same = rng.bool();
    const ans = (same ? u - v : u + v) * t;
    return numericMcq(rng, {
      prompt: rich(`A ${p.a} at ${u} km/h and a ${p.b} at ${v} km/h leave the same toll gate together and travel in ${same ? 'the same direction' : 'opposite directions'}. How far apart are they after ${t} hours?`),
      conventions: [SAME_LINE],
      hints: [same ? 'In the same direction the gap grows by the difference of the speeds each hour.' : 'In opposite directions the gap grows by the sum of the speeds each hour.'],
      working: [
        { title: 'Relative speed', text: `${u} ${same ? '−' : '+'} ${v} = ${same ? u - v : u + v} km/h` },
        { title: 'Gap', text: `${same ? u - v : u + v} × ${t} = ${plain(ans)} km` },
      ],
      explanation: `The gap widens by ${same ? u - v : u + v} km every hour, so after ${t} hours it is ${plain(ans)} km.`,
      answer: ans,
      errors: [
        err((same ? u + v : u - v) * t, same ? 'Added the speeds.' : 'Took one speed away from the other.', same ? 'Travelling the same way, the faster one gains only the difference of the speeds.' : 'Moving away from each other, the two distances add up.', true),
        err(u * t, `Gave the distance covered by the ${p.a} alone.`, `The ${p.b} moves as well.`),
        err(v * t, `Gave the distance covered by the ${p.b} alone.`, `The ${p.a} moves as well.`),
        err(same ? u - v : u + v, 'Gave the gap after one hour.', `The gap goes on growing for all ${t} hours.`),
        err(((u + v) / 2) * t, 'Used the mean of the two speeds.', 'The gap depends on the sum or the difference of the speeds, not on their mean.'),
      ],
      format: inUnits(1, 'km'),
    });
  }),
  verify(q) {
    const [u, v, t] = [at(kmhIn(q), 0), at(kmhIn(q), 1), at(hoursIn(q), 0)];
    // Where each stands on the road after t hours.
    const second = /opposite/.test(q.prompt.text) ? -v * t : v * t;
    return shows(q, Math.abs(u * t - second));
  },
};

// ---------------------------------------------------------------- c4: where they meet

export const meetingPointTemplate: Template<McqQuestion> = {
  ...mcqMeta('meeting-point', 'c4', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const w = rng.pick(TRAVELLERS);
    const u = rng.step(w.lo, w.hi, w.step);
    const v = rng.step(w.lo, w.hi, w.step);
    const t = rng.pick([0.5, 1, 1.5, 2, 2.5, 3]);
    if (u === v) return null;
    const D = (u + v) * t;
    if (!Number.isInteger(D)) return null;
    const [x, y] = [person(rng), person(rng)];
    if (x === y) return null;
    return numericMcq(rng, {
      prompt: rich(`Two towns are ${D} km apart. ${x} leaves the first at ${u} km/h and, at the same moment, ${y} leaves the second at ${v} km/h, each towards the other. How far from the first town do they meet?`),
      conventions: [SAME_LINE, 'Distances in the options are shown to one decimal place.'],
      hints: ['They close the gap at the sum of their speeds.', 'Find the time to meeting, then the distance covered from the first town.'],
      working: [
        { title: 'Time to meeting', text: `${D} ÷ (${u} + ${v}) = ${plain(t)} ${t === 1 ? 'hour' : 'hours'}` },
        { title: 'Distance', text: `${u} × ${plain(t)} = ${plain(u * t)} km` },
      ],
      explanation: `They meet after ${plain(t)} ${t === 1 ? 'hour' : 'hours'}, when ${x} has covered ${plain(u * t)} km.`,
      answer: u * t,
      errors: [
        err(D / 2, 'Took the meeting point to be halfway.', 'They meet halfway only when the two speeds are equal.', true),
        err(v * t, 'Gave the distance from the second town.', 'The question asks how far the meeting point is from the first town.'),
        err(D * (Math.min(u, v) / Math.max(u, v)), 'Took the ratio of the two speeds as the share of the distance.', 'The share is one speed divided by the sum of both.'),
        err(u, 'Gave the distance covered in one hour.', 'The distance depends on the time to the meeting.'),
      ],
      format: inUnits(1, 'km'),
    });
  }),
  verify(q) {
    const [u, v, D] = [at(kmhIn(q), 0), at(kmhIn(q), 1), at(kmIn(q), 0)];
    const x = readNumber(answerText(q));
    return near(x / u, (D - x) / v);
  },
};

// ---------------------------------------------------------------- c4: catching up

export const catchUpTemplate: Template<McqQuestion> = {
  ...mcqMeta('catching-up', 'c4', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [u, v] = rng.pick([[4, 6], [5, 15], [4, 12], [12, 18], [15, 40], [30, 45], [30, 50], [40, 60], [36, 48], [40, 56], [45, 60], [5, 20]] as const);
    const head = rng.pick([10, 15, 20, 24, 30, 40, 45, 60]);
    const ans = (u * head) / (v - u);
    if (!Number.isInteger(ans) || ans < 5 || ans > 180) return null;
    const [x, y] = [person(rng), person(rng)];
    if (x === y) return null;
    return numericMcq(rng, {
      prompt: rich(`${x} sets out along a road at ${u} km/h. ${head} minutes later ${y} follows from the same place at ${v} km/h. How long does ${y} travel before catching up with ${x}?`),
      conventions: [SAME_LINE, ONE_DP_NOTE],
      hints: [`Find the lead ${x} has when ${y} starts.`, 'The lead shrinks at the difference of the two speeds.'],
      working: [
        { title: 'Lead', text: `${u} × ${head}/60 = ${plain((u * head) / 60)} km` },
        { title: 'Closing speed', text: `${v} − ${u} = ${v - u} km/h` },
        { title: 'Time', text: `${u} × ${head} ÷ ${v - u} = ${ans} minutes` },
      ],
      explanation: `${y} closes the lead at ${v - u} km/h and needs ${ans} minutes.`,
      answer: ans,
      errors: [
        err((u * head) / v, `Took the time to cover the lead at ${v} km/h, as if ${x} had stopped.`, `${x} keeps moving, so the lead shrinks only at the difference of the speeds.`, true),
        err((u * head) / (u + v), 'Divided the lead by the sum of the speeds.', 'The sum is for two travellers moving towards each other.'),
        err(ans + head, `Counted the time from the moment ${x} set out.`, `The question asks how long ${y} travels, and ${y} set out ${head} minutes later.`),
        err(head, `Took ${y} to need the same ${head} minutes as the head start.`, 'The time depends on both speeds: the lead is divided by their difference.'),
      ],
      format: inUnits(1, 'minutes'),
    });
  }),
  verify(q) {
    const [u, v, head] = [at(kmhIn(q), 0), at(kmhIn(q), 1), at(minutesIn(q), 0)];
    const t = readNumber(answerText(q));
    // Both have covered the same distance when they are level.
    return near(u * (t + head), v * t);
  },
};

// ---------------------------------------------------------------- c4: meeting after unequal starts

export const meetingClockTemplate: Template<McqQuestion> = {
  ...mcqMeta('meeting-clock-time', 'c4', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const u = rng.step(30, 60, 5);
    const v = rng.step(30, 70, 5);
    const lead = rng.pick([30, 60, 90, 120]);
    const run = rng.step(30, 150, 15);
    const D = (u * lead) / 60 + ((u + v) * run) / 60;
    if (!Number.isInteger(D) || u === v) return null;
    const start = rng.pick([6, 7, 8, 9]) * 60;
    const meet = start + lead + run;
    const whole = (D * 60) / (u + v);
    const slips: [number, string, string, true?][] = [
      [start + lead + whole, `Let both start only at ${clock(start + lead)}.`, 'The bus has already covered part of the road by then.', true],
      [start + whole, `Let both start at ${clock(start)}.`, 'The car does not move until later, so the gap closes more slowly at first.'],
      [start + run, `Counted the closing time from ${clock(start)}.`, 'The gap left when the car starts is closed only after the car has started.'],
      [start + lead + (D * 60 - u * lead) / (2 * v), 'Closed the gap at twice the speed of the car.', 'The gap closes at the sum of the two different speeds.'],
    ];
    const usable = slips.filter(([m]) => Number.isInteger(m) && m < 24 * 60);
    if (usable[0]?.[3] !== true) return null;
    return textMcq(rng, {
      prompt: rich(`Two towns are ${D} km apart. A bus leaves the first at ${clock(start)} at ${u} km/h, and a car leaves the second at ${clock(start + lead)} at ${v} km/h, each towards the other. At what time do they meet?`),
      conventions: [SAME_LINE],
      hints: [`Find how far the bus has gone by ${clock(start + lead)}.`, 'After that the gap closes at the sum of the speeds.'],
      working: [
        { title: 'Head start', text: `${u} × ${lead}/60 = ${plain((u * lead) / 60)} km, so ${plain(D - (u * lead) / 60)} km are left at ${clock(start + lead)}` },
        { title: 'Closing', text: `${plain(D - (u * lead) / 60)} ÷ (${u} + ${v}) = ${plain(run / 60)} ${run === 60 ? 'hour' : 'hours'} = ${run} minutes` },
        { title: 'Clock', text: `${clock(start + lead)} + ${run} minutes = ${clock(meet)}` },
      ],
      explanation: `When the car starts, ${plain(D - (u * lead) / 60)} km are left; at ${u + v} km/h that takes ${run} minutes, so they meet at ${clock(meet)}.`,
      correct: clock(meet),
      errors: usable.map(([m, mistake, why, key]) => err(clock(m), mistake, why, key)),
    });
  }, 60),
  verify(q) {
    const mins = (s: string) => {
      const m = /(\d+):(\d+) (am|pm)/.exec(s);
      return ((Number(m?.[1]) % 12) + (m?.[3] === 'pm' ? 12 : 0)) * 60 + Number(m?.[2]);
    };
    const [t1, t2] = (q.prompt.text.match(/\d+:\d+ (?:am|pm)/g) ?? []).map(mins);
    const meet = mins(answerText(q));
    const [u, v] = [at(kmhIn(q), 0), at(kmhIn(q), 1)];
    // The two distances run by the meeting add up to the whole road.
    return near((u * (meet - (t1 ?? NaN)) + v * (meet - (t2 ?? NaN))) / 60, at(kmIn(q), 0));
  },
};
