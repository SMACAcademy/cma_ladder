/**
 * Q27 boats and streams (c6). Each verify follows the boat along the bank with its printed speeds.
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { STILL, answerText, at, err, hoursIn, inUnits, kmIn, kmhIn, mcqMeta, near, numericMcq, person, plain, readNumber, shows, withRetries, type McqBody } from './Q27.shared';

const CRAFT = ['ferry', 'fishing boat', 'motor boat', 'patrol boat', 'cargo barge'] as const;
const hrs = (n: number) => `${plain(n)} ${n === 1 ? 'hour' : 'hours'}`;
const neat = (n: number) => near(n * 10, Math.round(n * 10));

// ---------------------------------------------------------------- distance with or against the stream

export const boatDistanceTemplate: Template<McqQuestion> = {
  ...mcqMeta('boat-distance', 'c6', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const b = rng.int(10, 24);
    const s = rng.int(2, 5);
    const t = rng.pick([1.5, 2, 2.5, 3, 4]);
    const down = rng.bool();
    const craft = rng.pick(CRAFT);
    const v = down ? b + s : b - s;
    return numericMcq(rng, {
      prompt: rich(`A ${craft} moves at ${b} km/h in still water, and the river flows at ${s} km/h. How far does the ${craft} go ${down ? 'downstream' : 'upstream'} in ${t} hours?`),
      conventions: [STILL],
      hints: [down ? 'Downstream speed = still-water speed + stream speed.' : 'Upstream speed = still-water speed − stream speed.'],
      working: [
        { title: 'Speed', text: `${b} ${down ? '+' : '−'} ${s} = ${v} km/h` },
        { title: 'Distance', text: `${v} × ${t} = ${plain(v * t)} km` },
      ],
      explanation: `${down ? 'With' : 'Against'} the stream the boat makes ${v} km/h, so it covers ${plain(v * t)} km.`,
      answer: v * t,
      errors: [
        err((down ? b - s : b + s) * t, down ? 'Took the stream’s speed away.' : 'Added the stream’s speed.', down ? 'Downstream the river carries the boat along, so the speeds add up.' : 'Upstream the river pushes the boat back, so its speed is subtracted.', true),
        err(b * t, 'Left out the stream.', 'The stream changes the speed measured along the bank.'),
        err((down ? b + 2 * s : b - 2 * s) * t, 'Counted the stream’s speed twice.', 'The stream adds or removes its speed once.'),
        err(((b + s) / 2) * t, 'Took the mean of the two speeds.', 'The two speeds are added or subtracted, not averaged.'),
      ],
      format: inUnits(1, 'km'),
    });
  }),
  verify(q) {
    const [b, s, t] = [at(kmhIn(q), 0), at(kmhIn(q), 1), at(hoursIn(q), 0)];
    // Distance through the water, plus or minus the drift.
    return shows(q, b * t + (/downstream/.test(q.prompt.text) ? 1 : -1) * s * t);
  },
};

// ---------------------------------------------------------------- the two speeds from two times

export const streamSpeedTemplate: Template<McqQuestion> = {
  ...mcqMeta('still-water-and-stream-speed', 'c6', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const t1 = rng.int(2, 5);
    const t2 = t1 + rng.int(1, 3);
    const D = rng.step(24, 120, 6);
    const [d, u] = [D / t1, D / t2];
    if (!Number.isInteger(d) || !neat(u) || d > 30 || u < 5) return null;
    const stream = rng.bool();
    const [b, s] = [(d + u) / 2, (d - u) / 2];
    if (!neat(b) || !neat(s) || s > 6) return null;
    const craft = rng.pick(CRAFT);
    return numericMcq(rng, {
      prompt: rich(`A ${craft} goes ${D} km downstream in ${t1} hours and returns upstream in ${t2} hours. What is the speed of the ${stream ? 'stream' : `${craft} in still water`}?`),
      conventions: [STILL, 'Speeds in the options are shown to one decimal place.'],
      hints: ['Find the downstream speed and the upstream speed first.', stream ? 'Stream = half the difference of the two.' : 'Still water = half the sum of the two.'],
      working: [
        { title: 'Downstream', text: `${D} ÷ ${t1} = ${plain(d)} km/h` },
        { title: 'Upstream', text: `${D} ÷ ${t2} = ${plain(u)} km/h` },
        { title: stream ? 'Stream' : 'Still water', text: `(${plain(d)} ${stream ? '−' : '+'} ${plain(u)}) ÷ 2 = ${plain(stream ? s : b)} km/h` },
      ],
      explanation: stream
        ? `The two speeds differ by twice the stream’s speed, so the stream flows at ${plain(s)} km/h.`
        : `The stream adds as much one way as it takes the other way, so still water is midway between ${plain(d)} and ${plain(u)}: ${plain(b)} km/h.`,
      answer: stream ? s : b,
      errors: stream
        ? [
            err(d - u, 'Did not halve the difference of the two speeds.', 'Downstream is the stream’s speed above still water and upstream the same amount below it.', true),
            err(b, 'Gave the speed in still water.', 'Half the sum gives still water; half the difference gives the stream.'),
            err(u, 'Gave the upstream speed.', 'The upstream speed is still water less the stream.'),
            err(s / 2, 'Halved the difference twice.', 'The difference of the two speeds is twice the stream’s speed.'),
          ]
        : [
            err((2 * D) / (t1 + t2), 'Divided the whole distance by the whole time.', 'That is the average speed for the round trip, which is less than the speed in still water.', true),
            err(d, 'Gave the downstream speed.', 'The downstream speed includes the stream.'),
            err(u, 'Gave the upstream speed.', 'The upstream speed has the stream taken away.'),
            err(d + u, 'Did not halve the sum of the two speeds.', 'The sum of the two speeds is twice the speed in still water.'),
          ],
      format: inUnits(1, 'km/h'),
    });
  }, 40),
  verify(q) {
    const [D, t1, t2] = [at(kmIn(q), 0), at(hoursIn(q), 0), at(hoursIn(q), 1)];
    const x = readNumber(answerText(q));
    // With the answer as one speed, both journeys must give the same other speed.
    return /of the stream\?/.test(q.prompt.text) ? near(D / t1 - x, D / t2 + x) : near(D / t1 - x, x - D / t2);
  },
};

// ---------------------------------------------------------------- round trip

const TRIPS: [number, number, number][] = [];
for (let b = 8; b <= 25; b++)
  for (const s of [2, 3, 4, 5, 6])
    for (let D = 12; D <= 90; D += 2) {
      const t = D / (b + s) + D / (b - s);
      if (b > 2 * s && neat(t) && neat(D / (b + s)) && t <= 12 && t - (2 * D) / b >= 0.2) TRIPS.push([b, s, D]);
    }

export const roundTripTemplate: Template<McqQuestion> = {
  ...mcqMeta('boat-round-trip', 'c6', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const [b, s, D] = rng.pick(TRIPS);
    const t = D / (b + s) + D / (b - s);
    const craft = rng.pick(CRAFT);
    return numericMcq(rng, {
      prompt: rich(`A ${craft} does ${b} km/h in still water on a river that flows at ${s} km/h. How many hours does it need to go ${D} km down the river and come back?`),
      conventions: [STILL, 'The boat turns round at once.', 'Times in the options are shown to one decimal place.'],
      hints: ['Work out the two journeys separately: the speeds are different.', `Down: ${b} + ${s}. Back: ${b} − ${s}.`],
      working: [
        { title: 'Down', text: `${D} ÷ ${b + s} = ${hrs(D / (b + s))}` },
        { title: 'Back', text: `${D} ÷ ${b - s} = ${hrs(D / (b - s))}` },
        { title: 'Total', text: `${plain(D / (b + s))} + ${plain(D / (b - s))} = ${plain(t)} hours` },
      ],
      explanation: `The way down takes ${hrs(D / (b + s))} and the way back ${hrs(D / (b - s))}, which makes ${plain(t)} hours in all.`,
      answer: t,
      errors: [
        err((2 * D) / b, 'Took the stream to cancel out over the two journeys.', 'The boat spends longer going against the stream, so the time lost is more than the time gained.', true),
        err((2 * D) / (b + s), 'Used the downstream speed both ways.', 'Coming back, the stream slows the boat.'),
        err((2 * D) / (b - s), 'Used the upstream speed both ways.', 'Going down, the stream helps the boat.'),
        err(D / (b - s), 'Gave the time for the way back only.', 'The question asks for both journeys.'),
      ],
      format: inUnits(1, 'hours'),
    });
  }),
  verify(q) {
    const [b, s, D] = [at(kmhIn(q), 0), at(kmhIn(q), 1), at(kmIn(q), 0)];
    return shows(q, (2 * D * b) / (b * b - s * s));
  },
};

// ---------------------------------------------------------------- still water from two times and the stream

export const stillFromTimesTemplate: Template<McqQuestion> = {
  ...mcqMeta('still-water-from-equal-distances', 'c6', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const [t1, t2] = rng.pick([[2, 3], [3, 4], [3, 5], [4, 5], [4, 6], [5, 7], [6, 8], [6, 9], [5, 8], [4, 7]] as const);
    const s = rng.pick([1.5, 2, 2.5, 3, 3.5, 4, 5]);
    const b = (s * (t1 + t2)) / (t2 - t1);
    if (!neat(b) || b < 6 || b > 30) return null;
    const craft = rng.pick(CRAFT);
    const lhs = t2 - t1 === 1 ? 'b' : `${t2 - t1}b`;
    return numericMcq(rng, {
      prompt: rich(
        rng.pick([
          `On a river flowing at ${s} km/h, a ${craft} covers a stretch downstream in ${t1} hours and the same stretch upstream in ${t2} hours. What is its speed in still water?`,
          `${person(rng)} runs a ${craft} between two jetties: ${t1} hours with the stream and ${t2} hours against it. The stream flows at ${s} km/h. Find the speed of the ${craft} in still water.`,
        ]),
      ),
      conventions: [STILL, 'Speeds in the options are shown to one decimal place.'],
      hints: ['The two distances are equal: write each as speed × time.', `(b + ${s}) × ${t1} = (b − ${s}) × ${t2}`],
      working: [
        { title: 'Equal distances', text: `(b + ${s}) × ${t1} = (b − ${s}) × ${t2}` },
        { title: 'Collect', text: `${lhs} = ${s} × (${t1} + ${t2}) = ${plain(s * (t1 + t2))}` },
        { title: 'Still water', text: `b = ${plain(b)} km/h` },
      ],
      explanation: `Equal distances give ${lhs} = ${plain(s * (t1 + t2))}, so the speed in still water is ${plain(b)} km/h.`,
      answer: b,
      errors: [
        err(b + s, 'Gave the downstream speed.', 'Take the stream’s speed away to get still water.', true),
        err(b - s, 'Gave the upstream speed.', 'Add the stream’s speed to get still water.'),
        err((s * t2) / (t2 - t1), 'Left out the part of the downstream distance due to the stream.', 'The stream adds to the distance one way and takes from it the other way, so its speed is multiplied by both times.'),
        err(s * (t1 + t2), `Did not divide by ${t2} − ${t1}.`, 'The still-water speed appears on both sides, so the two times are subtracted.'),
      ],
      format: inUnits(1, 'km/h'),
    });
  }),
  verify(q) {
    const text = q.prompt.text;
    const [s, b] = [at(kmhIn(q), 0), readNumber(answerText(q))];
    const [t1, t2] = [Number(/(\d+) hours (?:and the same|with)/.exec(text)?.[1]), Number(/(\d+) hours(?:\.| against)/.exec(text)?.[1])];
    return near((b + s) * t1, (b - s) * t2);
  },
};
