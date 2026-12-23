/**
 * Q27 trains (c5): passing a pole, a platform, a walker and another train, and a length worked back
 * from two times. Each verify works in metres and seconds from the printed figures.
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { CROSSING, answerText, at, err, inUnits, kmhIn, mcqMeta, metresIn, near, numericMcq, plain, readNumber, secondsIn, shows, withRetries, type McqBody } from './Q27.shared';

const SECONDS = inUnits(1, 'seconds');
const TIMES = 'Times in the options are shown to one decimal place.';
const CONVERT = 'Change km/h to m/s first: multiply by 5/18.';
const TRAINS = ['A goods train', 'A passenger train', 'An express train', 'A local train'] as const;
const ms = (kmh: number) => (kmh * 5) / 18;
/** Exact to one decimal place. */
const neat = (n: number) => near(n * 10, Math.round(n * 10));

const noConversion = (v: number) => err(v, 'Divided metres by km/h without changing the speed to m/s.', 'Metres and seconds go with metres per second.');
const longHour = (v: number) => err(v, 'Took an hour as 6,000 seconds when changing the speed.', 'An hour is 60 × 60 = 3,600 seconds.');

// ---------------------------------------------------------------- passing a pole

export const poleTemplate: Template<McqQuestion> = {
  ...mcqMeta('train-passes-a-pole', 'c5', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const L = rng.step(100, 400, 10);
    const V = rng.step(36, 108, 9);
    const t = L / ms(V);
    if (!neat(t)) return null;
    const what = rng.pick(['a signal post', 'an electric pole', 'a guard standing beside the track', 'a tree beside the track']);
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(TRAINS)} ${L} m long runs at ${V} km/h. How long does it take to pass ${what}?`),
      conventions: [CROSSING, 'The width of the object passed is ignored.', TIMES],
      hints: [CONVERT, 'To pass a point, the train moves through its own length.'],
      working: [
        { title: 'Speed', text: `${V} × 5/18 = ${plain(ms(V))} m/s` },
        { title: 'Time', text: `${L} ÷ ${plain(ms(V))} = ${plain(t)} seconds` },
      ],
      explanation: `The train covers its own length, ${L} m, at ${plain(ms(V))} m/s, which takes ${plain(t)} seconds.`,
      answer: t,
      errors: [
        { ...noConversion(L / V), key: true },
        longHour(L / (V / 6)),
        err(L / (V / 3), 'Divided the speed by 3 instead of 3.6.', '3,600 ÷ 1,000 = 3.6.'),
        err((2 * L) / ms(V), 'Made the train cover twice its length.', 'From the front arriving to the rear clearing, the train moves one length.'),
      ],
      format: SECONDS,
    });
  }),
  verify: (q) => shows(q, (at(metresIn(q), 0) * 3600) / (at(kmhIn(q), 0) * 1000)),
};

// ---------------------------------------------------------------- crossing a platform

export const platformTemplate: Template<McqQuestion> = {
  ...mcqMeta('train-crosses-a-platform', 'c5', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const L = rng.step(100, 400, 10);
    const P = rng.step(120, 500, 10);
    const V = rng.step(36, 108, 9);
    const t = (L + P) / ms(V);
    if (L === P || !neat(t)) return null;
    const what = rng.pick(['platform', 'bridge', 'tunnel']);
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(TRAINS)} ${L} m long runs at ${V} km/h. How long does it take to cross a ${what} that is ${P} m long?`),
      conventions: [CROSSING, TIMES],
      hints: [CONVERT, `The train covers its own length and the length of the ${what}.`],
      working: [
        { title: 'Distance', text: `${L} + ${P} = ${L + P} m` },
        { title: 'Speed', text: `${V} × 5/18 = ${plain(ms(V))} m/s` },
        { title: 'Time', text: `${L + P} ÷ ${plain(ms(V))} = ${plain(t)} seconds` },
      ],
      explanation: `The rear clears the ${what} only after the train has moved ${L + P} m, which takes ${plain(t)} seconds.`,
      answer: t,
      errors: [
        err(P / ms(V), `Used the length of the ${what} alone.`, 'The train must also bring its own length clear.', true),
        err(L / ms(V), 'Used the length of the train alone.', `That is the time to pass a pole; the ${what} has a length too.`),
        noConversion((L + P) / V),
        longHour((L + P) / (V / 6)),
        err(Math.abs(P - L) / ms(V), 'Took one length away from the other.', 'The two lengths are added.'),
      ],
      format: SECONDS,
    });
  }),
  verify(q) {
    const [L, P] = [at(metresIn(q), 0), at(metresIn(q), 1)];
    return shows(q, ((L + P) / 1000 / at(kmhIn(q), 0)) * 3600);
  },
};

// ---------------------------------------------------------------- passing a walker

const WALKS: [number, number, number, boolean][] = [];
for (let L = 100; L <= 400; L += 10)
  for (let V = 40; V <= 100; V++)
    for (const w of [4, 5, 6, 12, 15])
      for (const same of [true, false]) {
        const t = L / ms(same ? V - w : V + w);
        if (neat(t) && Number.isInteger(ms(same ? V - w : V + w)) && Math.abs(L / ms(V) - t) > 0.3) WALKS.push([L, V, w, same]);
      }

export const walkerTemplate: Template<McqQuestion> = {
  ...mcqMeta('train-passes-a-walker', 'c5', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [L, V, w, same] = rng.pick(WALKS);
    const rel = same ? V - w : V + w;
    const other = same ? V + w : V - w;
    const t = L / ms(rel);
    const who = w <= 6 ? 'a person walking' : 'a cyclist riding';
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(TRAINS)} ${L} m long runs at ${V} km/h. How long does it take to pass ${who} beside the track at ${w} km/h in the ${same ? 'same' : 'opposite'} direction?`),
      conventions: [CROSSING, `The length of the ${w <= 6 ? 'walker' : 'cycle'} is ignored.`, TIMES],
      hints: [same ? 'Moving the same way, the speeds are subtracted.' : 'Moving towards each other, the speeds are added.', CONVERT],
      working: [
        { title: 'Relative speed', text: `${V} ${same ? '−' : '+'} ${w} = ${rel} km/h = ${plain(ms(rel))} m/s` },
        { title: 'Time', text: `${L} ÷ ${plain(ms(rel))} = ${plain(t)} seconds` },
      ],
      explanation: `Measured against the ${w <= 6 ? 'walker' : 'cyclist'}, the train moves at ${rel} km/h, or ${plain(ms(rel))} m/s, and covers its own ${L} m in ${plain(t)} seconds.`,
      answer: t,
      errors: [
        err(L / ms(other), same ? 'Added the two speeds.' : 'Subtracted one speed from the other.', same ? 'Both move the same way, so the train gains only the difference of the speeds.' : 'They move towards each other, so the speeds add up.', true),
        err(L / ms(V), 'Used the speed of the train alone.', `The ${w <= 6 ? 'walker' : 'cyclist'} is moving too.`),
        noConversion(L / rel),
        longHour(L / (rel / 6)),
      ],
      format: SECONDS,
    });
  }),
  verify(q) {
    const [L, V, w] = [at(metresIn(q), 0), at(kmhIn(q), 0), at(kmhIn(q), 1)];
    // Metres gained in the answer's time equal the length of the train.
    const gained = ((V + (/same direction/.test(q.prompt.text) ? -w : w)) * 1000 * readNumber(answerText(q))) / 3600;
    return near(gained, L);
  },
};

// ---------------------------------------------------------------- length from two times

export const trainLengthTemplate: Template<McqQuestion> = {
  ...mcqMeta('train-length-from-two-times', 'c5', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const v = rng.pick([10, 12.5, 15, 20, 25]);
    const a = rng.int(8, 20);
    const b = a + rng.int(6, 24);
    const [L, P] = [v * a, v * (b - a)];
    if (!Number.isInteger(L) || !Number.isInteger(P) || P < 100 || L < 100 || b === 2 * a) return null;
    const what = rng.pick(['platform', 'bridge', 'tunnel']);
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(TRAINS)} passes a signal post in ${a} seconds and crosses a ${what} ${P} m long in ${b} seconds. How long is the train?`),
      conventions: [CROSSING, 'The train keeps one steady speed.'],
      hints: ['In the shorter time the train covers its own length.', `The extra ${b - a} seconds are used for the length of the ${what}.`],
      working: [
        { title: 'Speed', text: `${P} ÷ (${b} − ${a}) = ${plain(v)} m/s` },
        { title: 'Length', text: `${plain(v)} × ${a} = ${L} m` },
      ],
      explanation: `The ${what} accounts for the extra ${b - a} seconds, so the speed is ${plain(v)} m/s and the train is ${plain(v)} × ${a} = ${L} m long.`,
      answer: L,
      errors: [
        err((P * a) / b, `Took the ${what} alone to be covered in the ${b} seconds.`, `In ${b} seconds the train covers the ${what} and its own length.`, true),
        err(L + P, `Gave the length of the train and the ${what} together.`, `Take away the ${P} m of the ${what}.`),
        err((P * (b - a)) / a, 'Turned the ratio of the two times upside down.', 'Length and time go up together at a steady speed.'),
        err((P * (b - a)) / b, `Took the extra ${b - a} seconds as a share of the ${what}.`, `The extra seconds are the time for the whole ${what}.`),
      ],
      format: inUnits(0, 'm'),
    });
  }),
  verify(q) {
    const [a, b, P] = [at(secondsIn(q), 0), at(secondsIn(q), 1), at(metresIn(q), 0)];
    const L = readNumber(answerText(q));
    return near(L / a, (L + P) / b);
  },
};

// ---------------------------------------------------------------- two trains

const CROSS: [number, number, number, number, boolean][] = [];
for (const L of [120, 150, 160, 180, 200, 220, 240, 250])
  for (const M of [100, 130, 140, 150, 170, 200, 210, 250, 280])
    for (const U of [54, 60, 63, 72, 80, 90, 100])
      for (const V of [36, 42, 45, 54, 64])
        for (const same of [true, false]) {
          const rel = same ? U - V : U + V;
          const t = (L + M) / ms(rel);
          if (L !== M && U > V && Number.isInteger(t) && t <= 90) CROSS.push([L, M, U, V, same]);
        }

export const twoTrainsTemplate: Template<McqQuestion> = {
  ...mcqMeta('two-trains-crossing', 'c5', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const same = rng.bool();
    const [L, M, U, V] = rng.pick(CROSS.filter((c) => c[4] === same));
    const rel = same ? U - V : U + V;
    const t = (L + M) / ms(rel);
    return numericMcq(rng, {
      prompt: rich(
        same
          ? `On parallel tracks, a train ${L} m long at ${U} km/h overtakes a train ${M} m long that runs the same way at ${V} km/h. How long does it take to go fully past the slower train?`
          : `On parallel tracks, a train ${L} m long at ${U} km/h meets a train ${M} m long coming the other way at ${V} km/h. How long do they take to clear each other?`,
      ),
      conventions: ['The time runs from the moment the front of the first train reaches the second until the rear ends are clear.', TIMES],
      hints: ['The distance is the two lengths together.', same ? 'Running the same way, the speeds are subtracted.' : 'Running towards each other, the speeds are added.'],
      working: [
        { title: 'Distance', text: `${L} + ${M} = ${L + M} m` },
        { title: 'Relative speed', text: `${U} ${same ? '−' : '+'} ${V} = ${rel} km/h = ${plain(ms(rel))} m/s` },
        { title: 'Time', text: `${L + M} × 18 ÷ (5 × ${rel}) = ${plain(t)} seconds` },
      ],
      explanation: `The two lengths, ${L + M} m, are covered at the relative speed of ${rel} km/h in ${plain(t)} seconds.`,
      answer: t,
      errors: [
        err((L + M) / ms(same ? U + V : U - V), same ? 'Added the two speeds.' : 'Subtracted one speed from the other.', same ? 'Running the same way, the faster train gains only the difference.' : 'Running towards each other, the speeds add up.', true),
        err(L / ms(rel), 'Used the length of the first train only.', 'Both trains have to be cleared, so the lengths are added.'),
        err(M / ms(rel), 'Used the length of the second train only.', 'Both trains have to be cleared, so the lengths are added.'),
        noConversion((L + M) / rel),
        err((L + M) / ms(U), 'Used the speed of the first train alone.', 'The other train is moving too.'),
      ],
      format: SECONDS,
    });
  }, 40),
  verify(q) {
    const [L, M, U, V] = [at(metresIn(q), 0), at(metresIn(q), 1), at(kmhIn(q), 0), at(kmhIn(q), 1)];
    const other = /same way/.test(q.prompt.text) ? V : -V;
    return near(((U - other) * readNumber(answerText(q))) / 3.6, L + M);
  },
};
