/**
 * Q27 speed, distance and time (c1) and average speed (c2). Each verify reads the printed figures
 * back and checks the answer by putting it into the journey again.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { count } from '../shared/objective';
import {
  NO_STOPS,
  STEADY,
  TRAVELLERS,
  TWO_DP,
  answerText,
  at,
  err,
  hm,
  hoursIn,
  inUnits,
  kmIn,
  kmhIn,
  mcqMeta,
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

// ---------------------------------------------------------------- c1: km/h and m/s

const MOVERS: { name: string; lo: number; hi: number }[] = [
  { name: 'A cyclist', lo: 9, hi: 27 },
  { name: 'A scooter', lo: 27, hi: 54 },
  { name: 'A school bus', lo: 27, hi: 63 },
  { name: 'A car', lo: 45, hi: 90 },
  { name: 'A passenger train', lo: 54, hi: 126 },
];

export const convertSpeedTemplate: Template<McqQuestion> = {
  ...mcqMeta('convert-speed', 'c1', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const who = rng.pick(MOVERS);
    const v = rng.step(who.lo, who.hi, 9);
    const w = (v * 5) / 18;
    const toMetres = rng.bool();
    const unit = toMetres ? 'm/s' : 'km/h';
    const show = (n: number) => `${toDecimals(n, 2)} ${unit}`;
    return textMcq(rng, {
      prompt: rich(toMetres ? `${who.name} moves at ${v} km/h. What is this speed in metres per second?` : `${who.name} covers ${plain(w)} metres every second. What is this speed in km/h?`),
      conventions: [STEADY, 'Speeds in the options are shown to two decimal places.'],
      hints: ['1 km = 1,000 m and 1 hour = 3,600 seconds.', toMetres ? 'Multiply by 1,000 and divide by 3,600, that is, multiply by 5/18.' : 'Multiply by 3,600 and divide by 1,000, that is, multiply by 18/5.'],
      working: [{ title: 'Convert', text: toMetres ? `${v} × 5/18 = ${plain(w)} m/s` : `${plain(w)} × 18/5 = ${v} km/h` }],
      explanation: toMetres ? `${v} km an hour is ${count(v * 1000)} m in 3,600 seconds: ${plain(w)} m/s.` : `${plain(w)} m a second is ${count(Math.round(w * 3600))} m, or ${v} km, in an hour.`,
      correct: show(toMetres ? w : v),
      errors: toMetres
        ? [
            err(show((v * 18) / 5), 'Multiplied by 18/5 instead of 5/18.', 'A metre-per-second figure is smaller than the km/h figure for the same speed.', true),
            err(show(v / 6), 'Took an hour as 6,000 seconds.', 'An hour is 60 × 60 = 3,600 seconds.'),
            err(show(v / 3), 'Divided by 3 instead of 3.6.', '3,600 ÷ 1,000 = 3.6.'),
          ]
        : [
            err(show((w * 5) / 18), 'Multiplied by 5/18 instead of 18/5.', 'A km/h figure is larger than the metre-per-second figure for the same speed.', true),
            err(show(w * 6), 'Took an hour as 6,000 seconds.', 'An hour is 60 × 60 = 3,600 seconds.'),
            err(show(w * 3), 'Multiplied by 3 instead of 3.6.', '3,600 ÷ 1,000 = 3.6.'),
          ],
    });
  }),
  verify(q) {
    // Metres covered in one hour, found from both sides.
    const ans = readNumber(answerText(q));
    const given = readNumber(q.prompt.text);
    return /in km\/h/.test(q.prompt.text) ? near(given * 3600, ans * 1000, 0.01) : near(given * 1000, ans * 3600, 0.01);
  },
};

// ---------------------------------------------------------------- c1: distance from speed and time

export const distanceTemplate: Template<McqQuestion> = {
  ...mcqMeta('distance-hours-minutes', 'c1', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const who = rng.pick(TRAVELLERS);
    const v = rng.step(who.lo, who.hi, who.step);
    const h = rng.int(1, 4);
    const m = rng.pick([12, 15, 18, 20, 24, 30, 36, 40, 45, 48]);
    const d = v * (h + m / 60);
    if (!near(d * 10, Math.round(d * 10))) return null;
    return numericMcq(rng, {
      prompt: rich(
        rng.pick([
          `A ${who.name} keeps up ${v} km/h for ${h} h ${m} min. How far does the ${who.name} go?`,
          `At a steady ${v} km/h, what distance does a ${who.name} cover in ${h} h ${m} min?`,
        ]),
      ),
      conventions: [NO_STOPS],
      hints: ['Turn the minutes into a part of an hour: divide by 60.', 'Distance = speed × time.'],
      working: [
        { title: 'Time in hours', text: `${h} + ${m}/60 = ${plain(h + m / 60)} hours` },
        { title: 'Distance', text: `${v} × (${h} + ${m}/60) = ${plain(d)} km` },
      ],
      explanation: `${v} km in ${h === 1 ? 'the full hour' : `each of ${h} full hours`} and ${plain((v * m) / 60)} km in the last ${m} minutes: ${plain(d)} km.`,
      answer: d,
      errors: [
        err(v * (h + m / 100), `Wrote ${h} h ${m} min as ${h}.${m} hours.`, 'An hour has 60 minutes, so the minutes are divided by 60, not by 100.', true),
        err(v * h, 'Left the minutes out.', 'The extra minutes add their own share of the hourly distance.'),
        err(v * (h + 1), 'Counted the part of an hour as a full hour.', 'Only the given minutes of the last hour are travelled.'),
        err(v * h + m, 'Added the minutes to the distance as kilometres.', 'Minutes must first be turned into hours and multiplied by the speed.'),
      ],
      format: inUnits(1, 'km'),
    });
  }),
  verify(q) {
    const m = /(\d+) h (\d+) min/.exec(q.prompt.text);
    // Minute by minute: the speed is v ÷ 60 km in each minute.
    return shows(q, (at(kmhIn(q), 0) / 60) * (Number(m?.[1]) * 60 + Number(m?.[2])));
  },
};

// ---------------------------------------------------------------- c1: time from distance and speed

export const timeTemplate: Template<McqQuestion> = {
  ...mcqMeta('time-in-hours-minutes', 'c1', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const who = rng.pick(TRAVELLERS);
    const v = rng.step(who.lo, who.hi, who.step);
    const h = rng.int(1, 4);
    const part = rng.pick([0.2, 0.25, 0.4, 0.6, 0.75, 0.8]);
    const d = v * (h + part);
    if (!near(d, Math.round(d))) return null;
    const mins = Math.round(60 * part);
    return textMcq(rng, {
      prompt: rich(
        rng.pick([
          `A ${who.name} has ${Math.round(d)} km to cover at ${v} km/h. How long does the journey take?`,
          `How long does a ${who.name} need for ${Math.round(d)} km at a steady ${v} km/h?`,
        ]),
      ),
      conventions: [NO_STOPS],
      hints: ['Time = distance ÷ speed.', 'Multiply the decimal part of the hours by 60 to get minutes.'],
      working: [
        { title: 'Hours', text: `${Math.round(d)} ÷ ${v} = ${plain(h + part)} hours` },
        { title: 'Minutes', text: `${plain(part)} × 60 = ${mins} minutes` },
      ],
      explanation: `${Math.round(d)} ÷ ${v} = ${plain(h + part)} hours, which is ${hm(60 * h + mins)}.`,
      correct: hm(60 * h + mins),
      errors: [
        err(hm(60 * h + Math.round(100 * part)), `Read ${plain(part)} of an hour as ${Math.round(100 * part)} minutes.`, 'The decimal part of an hour is multiplied by 60.', true),
        err(hm(60 * (h + 1) - mins), 'Took the minutes away from the next full hour.', 'The decimal part is added to the full hours already used.'),
        err(hm(60 * h), 'Dropped the part of an hour.', 'The remainder of the division is still part of the journey.'),
      ],
    });
  }),
  verify(q) {
    const m = /(\d+) h (\d+) min/.exec(answerText(q));
    return near((at(kmhIn(q), 0) * (Number(m?.[1]) * 60 + Number(m?.[2]))) / 60, at(kmIn(q), 0));
  },
};

// ---------------------------------------------------------------- c2: average speed over two legs

export const averageLegsTemplate: Template<McqQuestion> = {
  ...mcqMeta('average-speed-two-legs', 'c2', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const [u, v] = [rng.step(30, 60, 5), rng.step(30, 70, 5)];
    const [s, t] = [rng.int(1, 4), rng.int(1, 4)];
    if (u === v || s === t) return null;
    const [a, b] = [u * s, v * t];
    const avg = (a + b) / (s + t);
    if (!near(avg * 10, Math.round(avg * 10))) return null;
    const hrs = (n: number) => `${n} ${n === 1 ? 'hour' : 'hours'}`;
    return numericMcq(rng, {
      prompt: rich(
        rng.pick([
          `${person(rng)} drives ${a} km in ${hrs(s)} and the next ${b} km in ${hrs(t)}. What is the average speed for the whole trip?`,
          `A delivery van takes ${hrs(s)} for the first ${a} km and ${hrs(t)} for the next ${b} km. Find its average speed over the whole run.`,
        ]),
      ),
      conventions: ['Average speed is total distance ÷ total time; there are no stops.'],
      hints: ['Add the two distances, and add the two times.'],
      working: [
        { title: 'Totals', text: `${a} + ${b} = ${a + b} km in ${s} + ${t} = ${s + t} hours` },
        { title: 'Average speed', text: `${a + b} ÷ ${s + t} = ${plain(avg)} km/h` },
      ],
      explanation: `${a + b} km in ${s + t} hours is ${plain(avg)} km/h. The speed kept for the longer time counts for more.`,
      answer: avg,
      errors: [
        err((u + v) / 2, 'Took the simple mean of the two speeds.', 'The two speeds were kept for different times, so they do not count equally.', true),
        err(a / s, 'Gave the speed of the first part only.', 'The average covers the whole trip.'),
        err(b / t, 'Gave the speed of the second part only.', 'The average covers the whole trip.'),
        err((a + b) / Math.max(s, t), 'Divided the whole distance by the longer time only.', 'Both times belong to the trip, so both are added.'),
      ],
      format: inUnits(1, 'km/h'),
    });
  }),
  verify(q) {
    const [d, t] = [kmIn(q), hoursIn(q)];
    // The average speed, kept for the whole time, covers the whole distance.
    return near(readNumber(answerText(q)) * (at(t, 0) + at(t, 1)), at(d, 0) + at(d, 1));
  },
};

// ---------------------------------------------------------------- c2: there and back

export const thereAndBackTemplate: Template<McqQuestion> = {
  ...mcqMeta('average-speed-there-and-back', 'c2', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [u, v] = rng.pick([
      [4, 6], [3, 5], [12, 18], [10, 15], [12, 15], [30, 45], [40, 60], [30, 50], [45, 60], [36, 60], [40, 50], [48, 60], [50, 75], [35, 50],
    ] as const);
    const [x, y] = rng.bool() ? [u, v] : [v, u];
    const avg = roundSafe((2 * u * v) / (u + v), 2);
    if (avg === null) return null;
    // One question in three gives equal times in place of equal distances, where the simple mean is right.
    if (rng.int(1, 3) === 3) {
      const mean = (u + v) / 2;
      const who = person(rng);
      return numericMcq(rng, {
        prompt: rich(
          rng.pick([
            `${who} travels at ${x} km/h for the first half of the travelling time and at ${y} km/h for the second half. What is the average speed for the whole journey?`,
            `On a journey, ${who} keeps to ${x} km/h for a certain time and then to ${y} km/h for an equal time. Find the average speed for the whole journey.`,
          ]),
        ),
        conventions: ['Average speed is total distance ÷ total time; there are no stops.', TWO_DP],
        hints: ['Are the two distances equal, or the two times?', 'Take 1 hour at each speed and add the distances.'],
        working: [{ title: 'Average speed', text: `(${x} + ${y}) km in 1 + 1 = 2 hours: ${x + y} ÷ 2 = ${toDecimals(mean, 2)} km/h` }],
        explanation: `Each speed is kept for the same time, so the two count equally and the average is their simple mean, ${toDecimals(mean, 2)} km/h.`,
        answer: mean,
        errors: [
          err((2 * u * v) / (u + v), 'Used 2uv ÷ (u + v).', 'That is for equal distances; here the times are equal, so the distances are not.', true),
          err(Math.sqrt(u * v), 'Took the geometric mean of the speeds.', 'Total distance ÷ total time gives the simple mean when the times are equal.'),
          err((u + 2 * v) / 3, 'Gave the higher speed twice the weight.', 'Both speeds are kept for the same time, so they count equally.'),
          err((2 * u + v) / 3, 'Gave the lower speed twice the weight.', 'Both speeds are kept for the same time, so they count equally.'),
        ],
        format: inUnits(2, 'km/h'),
      });
    }
    return numericMcq(rng, {
      prompt: rich(
        rng.pick([
          `${person(rng)} goes from home to a farm at ${x} km/h and comes back by the same road at ${y} km/h. What is the average speed for the round trip?`,
          `Half the length of a route is covered at ${x} km/h and the other half at ${y} km/h. Find the average speed over the route.`,
        ]),
      ),
      conventions: ['Average speed is total distance ÷ total time; time spent not moving is left out.', TWO_DP],
      hints: ['Take each of the two equal distances as d and add the two times d ÷ speed.', 'For two equal distances the average speed is 2uv ÷ (u + v).'],
      working: [{ title: 'Average speed', text: `2 × ${x} × ${y} ÷ (${x} + ${y}) = ${count(2 * x * y)} ÷ ${x + y} = ${toDecimals(avg, 2)} km/h` }],
      explanation: `The two distances are equal, so more time is spent at the slower speed and the average, ${toDecimals(avg, 2)} km/h, lies below the simple mean ${plain((u + v) / 2)}.`,
      answer: avg,
      errors: [
        err((u + v) / 2, 'Took the simple mean of the two speeds.', 'That would be right for equal times; here the distances are equal.', true),
        err((u * v) / (u + v), 'Left out the 2 in 2uv ÷ (u + v).', 'The total distance is twice the one-way distance.'),
        err(Math.sqrt(u * v), 'Took the geometric mean of the speeds.', 'Equal distances call for total distance ÷ total time, which is the harmonic mean.'),
        err((u + 2 * v) / 3, 'Gave the higher speed twice the weight.', 'More time is spent at the lower speed, not at the higher one.'),
      ],
      format: inUnits(2, 'km/h'),
    });
  }),
  verify(q) {
    const [x, y] = [at(kmhIn(q), 0), at(kmhIn(q), 1)];
    // Equal times: one hour at each speed. Equal distances: take each way as x × y km, so the times are whole.
    if (/half of the travelling time|equal time/.test(q.prompt.text)) return shows(q, (x + y) / 2);
    return shows(q, (2 * x * y) / (y + x));
  },
};

// ---------------------------------------------------------------- c2: speed needed on the rest

interface Rest {
  D: number;
  V: number;
  d: number;
  u: number;
  w: number;
}
const REST: Rest[] = [];
for (const V of [40, 45, 48, 50, 60])
  for (const T of [2, 3, 4, 5])
    for (const u of [30, 35, 40, 45, 50, 55, 60, 70])
      for (const t1 of [1, 2, 3]) {
        const D = V * T;
        const d = u * t1;
        const w = (D - d) / (T - t1);
        if (t1 < T && u !== V && Number.isInteger(w) && w >= 25 && w <= 80 && d !== D - d && t1 !== T - t1) REST.push({ D, V, d, u, w });
      }

export const speedForRestTemplate: Template<McqQuestion> = {
  ...mcqMeta('speed-needed-for-the-rest', 'c2', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const { D, V, d, u, w } = rng.pick(REST);
    const [T, t] = [D / V, d / u];
    const p = person(rng);
    return numericMcq(rng, {
      prompt: rich(
        rng.pick([
          `${p} plans to average ${V} km/h over a journey of ${D} km. The first ${d} km are covered at ${u} km/h. What speed on the rest of the way gives the planned average?`,
          `A coach must average ${V} km/h over ${D} km. It runs the first ${d} km at ${u} km/h. At what speed must it cover the rest?`,
        ]),
      ),
      conventions: ['Average speed is total distance ÷ total time.', NO_STOPS],
      hints: ['Find the time allowed for the whole journey, then the time already used.', 'Speed needed = distance left ÷ time left.'],
      working: [
        { title: 'Time allowed', text: `${D} ÷ ${V} = ${T} hours` },
        { title: 'Time used', text: `${d} ÷ ${u} = ${t} ${t === 1 ? 'hour' : 'hours'}` },
        { title: 'Rest', text: `(${D} − ${d}) ÷ (${T} − ${t}) = ${D - d} ÷ ${T - t} = ${w} km/h` },
      ],
      explanation: `${D - d} km are left and ${T - t} of the ${T} hours ${T - t === 1 ? 'remains' : 'remain'}, so the speed must be ${w} km/h.`,
      answer: w,
      errors: [
        err(2 * V - u, 'Chose a speed whose simple mean with the first speed is the planned average.', 'Speeds can be averaged simply only when each is kept for the same time.', true),
        err(V, 'Kept to the planned average on the rest of the way.', 'The first part was not run at the planned average, so the rest must make up the difference.'),
        err((D - d) / T, 'Divided the distance left by the whole time allowed.', 'Part of the time has already been used.'),
        err(D / (T - t), 'Divided the whole distance by the time left.', 'Only the distance left has to be covered in the time left.'),
      ],
      format: inUnits(2, 'km/h'),
    });
  }),
  verify(q) {
    const [V, u] = [at(kmhIn(q), 0), at(kmhIn(q), 1)];
    const [a, b] = kmIn(q);
    const [D, d] = [Math.max(a ?? NaN, b ?? NaN), Math.min(a ?? NaN, b ?? NaN)];
    // The two times add up to the time allowed.
    return near(d / u + (D - d) / readNumber(answerText(q)), D / V);
  },
};
