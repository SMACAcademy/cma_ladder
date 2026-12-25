/**
 * T11 figure templates: normal and standard time, output and workers, the number of observations, work sampling, the
 * saving of a better method, and machines for one worker. Each `check` reads the printed question and works another way.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { machinesPerWorker, normalTime, readingsNeeded, sampleError, samplesNeeded, samplingStandard, standardOfShift, standardTime, studyOf } from '@/engine/operations/workstudy';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, count, err, figureTemplate, grab, pickFirm, readNumber, rupees, sum, val } from '../C/costing.shared';
import { HUNDREDTHS, INTEGER, TENTHS, plain, twoMarks, whole } from './T11.shared';

export const OF_NORMAL = 'The allowance is a percentage of normal time.';
export const HUNDRED = 'A rating of 100% is the normal pace. A higher rating is a quicker pace.';
export const Z2 = 'For a confidence level of about 95%, use 2 standard errors.';

/** What people do at a bench, and what comes out of it. */
export const JOBS = [
  ['folds a carton', 'cartons'], ['fills a jar', 'jars'], ['sews a pocket', 'pockets'], ['fits a plug', 'plugs'], ['glazes a cup', 'cups'],
  ['binds a notebook', 'notebooks'], ['polishes a brass lamp', 'lamps'], ['packs a tea box', 'boxes'], ['ties a broom', 'brooms'], ['solders a terminal', 'terminals'],
] as const;
export const pickJob = (rng: Rng) => rng.pick(JOBS);

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];

// ---------------------------------------------------------------- c4: normal time

const normal = figureTemplate({
  id: 'T11.normal-time',
  conceptId: 'c4',
  difficulty: 'easy',
  format: TENTHS,
  build(rng) {
    const [does] = pickJob(rng);
    const seen = rng.step(20, 90, 5);
    const rating = rng.pick([80, 85, 90, 110, 115, 120, 125]);
    const rest = rng.pick([10, 12, 15, 20]);
    const n = normalTime(seen, rating);
    if (!whole(n * 10)) return null;
    return {
      text: `A worker at ${pickFirm(rng)} ${does} in ${seen} seconds, on the average of many readings. The observer rates the pace of the worker at ${rating}%. Rest and personal needs get an allowance of ${rest}% of normal time. How long is the **normal time**, in seconds?`,
      conventions: [HUNDRED],
      hints: ['Would a worker of normal pace need more or less time than this one?'],
      working: [{ title: 'Normal time', text: `${seen} × ${rating} ÷ 100 = ${plain(n)} seconds` }],
      explanation: `This worker is ${rating > 100 ? 'quicker' : 'slower'} than normal, so normal time is ${rating > 100 ? 'longer' : 'shorter'} than observed time: ${plain(n)} seconds. The allowance comes later, when normal time is turned into standard time.`,
      answer: n,
      errors: [
        err((seen * 100) / rating, 'Divided by the rating.', `A ${rating > 100 ? 'quick' : 'slow'} worker needs ${rating > 100 ? 'less' : 'more'} time than others, so normal time must lie ${rating > 100 ? 'above' : 'below'} ${seen} seconds.`, true),
        err(seen, 'Took the observed time as it was.', `The pace was ${rating}% of normal, so the time has to be adjusted.`),
        err(standardTime(n, rest), 'Added the allowance.', 'With the allowance it becomes standard time. The question asks for normal time.'),
        err(standardTime(seen, rest), 'Added the allowance instead of using the rating.', 'The allowance is for rest. The pace is put right by the rating.'),
      ],
    };
  },
  check: (q) => (grab(q, /in (\d+) seconds, on/) / 100) * grab(q, /worker at (\d+)%/),
});

const RARE = [['Fetch a new box of parts', 20], ['Change the needle', 25], ['Empty the scrap bin', 40], ['Fetch a new roll of tape', 30], ['Oil the tool', 50]] as const;
const PARTS = ['Pick up the parts', 'Place them in the jig', 'Join them', 'Check and put aside'] as const;
const cycle = figureTemplate({
  id: 'T11.normal-time-of-a-cycle',
  conceptId: 'c4',
  difficulty: 'medium',
  format: TENTHS,
  build(rng) {
    const ratings = rng.shuffle([80, 90, 95, 100, 105, 110, 120, 125]).slice(0, 3) as [number, number, number];
    const seen = [rng.step(6, 20, 2), rng.step(6, 20, 2), rng.step(20, 48, 4)] as const;
    const [rare, every] = rng.pick(RARE);
    const rareSeen = every * rng.int(1, 3);
    const names = [PARTS[0], PARTS[1], PARTS[2]];
    const elements = [...seen.map((s, i) => ({ readings: [s], rating: ratings[i] as number })), { readings: [rareSeen], rating: 100, every }];
    const s = studyOf(elements);
    if (!whole(s.normal * 10)) return null;
    const regular = sum(s.rows.slice(0, 3).map((r) => r.normal));
    return {
      text: `The table shows a time study of one unit at ${pickFirm(rng)}. What is the **normal time** of one unit, in seconds?`,
      tables: [table(['Element', 'Average time (seconds)', 'Rating', 'How often'], [...names.map((n, i) => [n, String(seen[i]), `${ratings[i]}%`, 'Once for each unit']), [rare, String(rareSeen), '100%', `Once for ${every} units`]])],
      conventions: [HUNDRED],
      hints: ['Rate each element by itself.', `How much of the last element belongs to one unit?`],
      working: [
        { title: 'Elements of each unit', text: `${names.map((_, i) => `${seen[i]} × ${ratings[i]}% = ${plain(s.rows[i]?.normal ?? 0)}`).join('; ')}. Together ${plain(regular)}.` },
        { title: rare, text: `${rareSeen} ÷ ${every} = ${plain(rareSeen / every)}` },
        { title: 'Normal time', text: `${plain(regular)} + ${plain(rareSeen / every)} = ${plain(s.normal)} seconds` },
      ],
      explanation: `Each element is multiplied by its own rating. The last one serves ${every} units, so each unit bears ${plain(rareSeen / every)} ${rareSeen === every ? 'second' : 'seconds'} of it. In all ${plain(s.normal)} seconds.`,
      answer: s.normal,
      errors: [
        err(regular + rareSeen, `Charged one unit with the whole of the last element.`, `It serves ${every} units.`, true),
        err(regular, 'Left out the last element.', 'It is needed now and then, so each unit bears a share of it.'),
        err(sum(seen) + rareSeen / every, 'Left out the ratings.', 'Observed times become normal times only through the rating.'),
        err(sum(seen.map((x, i) => (x * 100) / (ratings[i] as number))) + rareSeen / every, 'Divided by the ratings.', 'A quick pace means that normal time is longer than observed time.'),
        err(s.normal / 4, 'Divided by the number of elements.', 'The elements follow each other in each unit, so their times are added.'),
      ],
    };
  },
  check: (q) => {
    let hundredths = 0;
    for (const r of rows(q)) hundredths += (readNumber(r[1]) * readNumber(r[2])) / (/for (\d+) units/.exec(r[3] ?? '') ? readNumber(r[3]) : 1);
    return hundredths / 100;
  },
});

// ---------------------------------------------------------------- c5: standard time, output, workers

const standard = figureTemplate({
  id: 'T11.standard-time',
  conceptId: 'c5',
  difficulty: 'easy',
  format: TENTHS,
  build(rng) {
    const [does] = pickJob(rng);
    const seen = rng.step(20, 80, 5);
    const rating = rng.pick([80, 85, 90, 110, 115, 120, 125]);
    const rest = rng.pick([10, 12, 15, 20, 25]);
    const n = normalTime(seen, rating);
    const s = standardTime(n, rest);
    if (!whole(s * 10) || s === seen) return null;
    return {
      text: `A worker ${does} in an observed time of ${seen} seconds and is rated at ${rating}%. ${pickFirm(rng)} allows ${rest}% of normal time for rest and personal needs. What is the **standard time**, in seconds?`,
      conventions: [HUNDRED],
      hints: ['First the pace, then the rest.'],
      working: [{ title: 'Normal time', text: `${seen} × ${rating}% = ${plain(n)}` }, { title: 'Allowance', text: `${rest}% of ${plain(n)} = ${plain(s - n, 3)}` }, { title: 'Standard time', text: `${plain(n)} + ${plain(s - n, 3)} = ${plain(s, 3)} seconds` }],
      explanation: `The rating turns ${seen} observed seconds into ${plain(n)} normal seconds. With ${rest}% on top, the standard time is ${plain(s, 3)} seconds.`,
      answer: s,
      errors: [
        err(standardTime(seen, rest), 'Left out the rating.', `The worker was ${rating > 100 ? 'quicker' : 'slower'} than normal. That has to be put right first.`, true),
        err(n, 'Stopped at normal time.', 'Nobody can work all day without rest. The allowance is still missing.'),
        err(standardTime((seen * 100) / rating, rest), 'Divided by the rating.', 'A quick pace makes normal time longer than observed time, and a slow pace makes it shorter.'),
        err(n * (1 - rest / 100), 'Took the allowance off.', 'Rest adds to the time that has to be planned.'),
        err(standardOfShift(n, rest), 'Read the allowance as a share of standard time.', `Here it is ${rest}% of normal time.`),
      ],
    };
  },
  check: (q) => (grab(q, /time of (\d+) seconds/) * grab(q, /rated at (\d+)%/) * (100 + grab(q, /allows (\d+)%/))) / 10000,
});

const output = figureTemplate({
  id: 'T11.output-of-a-shift',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [does, many] = pickJob(rng);
    const [seen, rating, rest] = [rng.step(20, 90, 5), rng.pick([80, 90, 110, 120, 125]), rng.pick([10, 15, 20, 25])];
    const hours = rng.pick([7, 8, 9]);
    const n = normalTime(seen, rating);
    const s = standardTime(n, rest);
    const units = (hours * 3600) / s;
    if (!whole(units)) return null;
    return {
      text: `A worker ${does} in an average observed time of ${seen} seconds, at a rating of ${rating}%. The allowance is ${rest}% of normal time. How many ${many} are the **standard output** of a shift of ${hours} hours?`,
      conventions: [HUNDRED, 'The allowance covers all breaks of the shift.'],
      hints: ['How long is the standard time of one unit?'],
      working: [{ title: 'Normal time', text: `${seen} × ${rating}% = ${plain(n)} seconds` }, { title: 'Standard time', text: `${plain(n)} × ${plain(1 + rest / 100)} = ${plain(s, 3)} seconds` }, { title: 'Output', text: `${hours} × 3,600 ÷ ${plain(s, 3)} = ${count(units)}` }],
      explanation: `One unit has a standard time of ${plain(s, 3)} seconds. In ${count(hours * 3600)} seconds, that makes ${count(units)} ${many}.`,
      answer: units,
      errors: [
        err((hours * 3600) / n, 'Divided by normal time.', 'Then no rest is left in the shift.', true),
        err((hours * 3600) / standardTime(seen, rest), 'Left out the rating.', 'The observed worker did not work at a normal pace.'),
        err((hours * 3600) / seen, 'Divided by the observed time.', 'Neither the pace nor the rest has been taken into account.'),
        err(((hours * 3600) / n) * (1 - rest / 100), `Took ${rest}% off the shift.`, 'The allowance is a share of normal time, not of the shift.'),
        err((hours * 3600) / standardTime((seen * 100) / rating, rest), 'Divided by the rating.', 'Normal time is observed time multiplied by the rating.'),
      ],
    };
  },
  check: (q) => (grab(q, /shift of (\d+) hours/) * 3600) / (grab(q, /time of (\d+) seconds/) * (grab(q, /rating of (\d+)%/) / 100) * (1 + grab(q, /allowance is (\d+)%/) / 100)),
});

const RESTS = [[24, 24, 48], [20, 40, 60], [18, 30, 48], [24, 36, 60], [30, 50, 80], [16, 24, 40], [20, 28, 48], [36, 60, 96]] as const;
const ofShift = figureTemplate({
  id: 'T11.allowance-from-the-shift',
  conceptId: 'c5',
  difficulty: 'medium',
  format: TENTHS,
  build(rng) {
    const [does] = pickJob(rng);
    const [own, rest, all] = rng.pick(RESTS);
    const work = 480 - all;
    const n = rng.step(20, 90, 2);
    const s = (n * 480) / work;
    if (!whole(s * 10)) return null;
    return {
      text: `At ${pickFirm(rng)}, a shift of 480 minutes holds ${own} minutes for personal needs and ${rest} minutes for rest. The rest of the shift is work. A worker ${does} in a **normal time** of ${n} seconds. What standard time must be set, in seconds?`,
      conventions: ['The standard time of all units of a shift fills the 480 minutes.'],
      hints: ['How many minutes of work have to carry the minutes of rest?'],
      working: [{ title: 'Work in a shift', text: `480 − ${own} − ${rest} = ${work} minutes` }, { title: 'Standard time', text: `${n} × 480 ÷ ${work} = ${plain(s)} seconds` }],
      explanation: `The ${work} minutes of work carry ${all} minutes of rest. That is ${plain((100 * all) / work, 1)}% of normal time, although it is only ${plain((100 * all) / 480, 1)}% of the shift. So the standard time is ${plain(s)} seconds.`,
      answer: s,
      errors: [
        err(n * (1 + all / 480), `Added ${plain((100 * all) / 480, 1)}% to normal time.`, `This is the share of rest in the shift. It has to be carried by the ${work} minutes of work alone.`, true),
        err(n * (1 - all / 480), 'Took the rest off normal time.', 'Rest makes the time longer.'),
        err((n * (480 + all)) / work, 'Added the rest to the shift as well.', 'The 480 minutes already hold the rest.'),
        err((n * 480) / (work - own), 'Took off the minutes for personal needs twice.', `In all, ${all} minutes are not worked.`),
        err((n * 480) / (480 - rest), 'Left out the minutes for personal needs.', `Both kinds of rest count: ${all} minutes.`),
        err((n * 480) / (480 - own), 'Left out the minutes for rest.', `Both kinds of rest count: ${all} minutes.`),
        err(n, 'Left out all rest.', 'With this time, a worker would have to go on for 480 minutes without a break.'),
      ],
    };
  },
  check: (q) => {
    const units = ((480 - grab(q, /holds (\d+) minutes/) - grab(q, /and (\d+) minutes for rest/)) * 60) / grab(q, /normal time\*\* of (\d+)/);
    return (480 * 60) / units;
  },
});

const SPOILT = ['dropped a part', 'answered a call', 'looked for a tool', 'had to clear a jam', 'talked to a visitor'] as const;
const readings = figureTemplate({
  id: 'T11.standard-time-from-readings',
  conceptId: 'c5',
  difficulty: 'complex',
  format: TENTHS,
  build(rng) {
    const base = rng.step(20, 60, 2);
    const parts = [rng.int(-2, 0), rng.int(1, 3), rng.int(-3, 2)];
    const good = [...parts, -sum(parts)].map((d) => base + d);
    const bad = base + rng.int(18, 40);
    const place = rng.int(1, 4);
    const all = [...good.slice(0, place), bad, ...good.slice(place)];
    const rating = rng.pick([80, 90, 110, 115, 120, 125]);
    const rest = rng.pick([10, 15, 20, 25]);
    const s = standardTime(normalTime(base, rating), rest);
    if (!whole(s * 10)) return null;
    const of = (x: number) => standardTime(normalTime(x, rating), rest);
    return {
      text: `Five cycles of a job were timed at ${pickFirm(rng)}. In cycle ${place + 1}, the worker ${rng.pick(SPOILT)}. The pace is rated at ${rating}%, and ${rest}% of normal time is allowed for rest. What is the standard time, in seconds?`,
      tables: [table(['Cycle', 'Seconds'], all.map((x, i) => [String(i + 1), String(x)]))],
      conventions: [HUNDRED, 'What happened in the spoilt cycle does not belong to the job.'],
      hints: ['Which readings show the job as it should be?'],
      working: [{ title: 'Average', text: `(${good.join(' + ')}) ÷ 4 = ${base}. Cycle ${place + 1} is left out.` }, { title: 'Normal time', text: `${base} × ${rating}% = ${plain(normalTime(base, rating))}` }, { title: 'Standard time', text: `${plain(normalTime(base, rating))} × ${plain(1 + rest / 100)} = ${plain(s, 3)} seconds` }],
      explanation: `The spoilt cycle is dropped and the sum is divided by 4, not 5. The average of ${base} seconds is rated, and the allowance is added: ${plain(s, 3)} seconds.`,
      answer: s,
      errors: [
        err(of(sum(all) / 5), 'Averaged all five readings.', `Cycle ${place + 1} contains something that does not belong to the job.`, true),
        err(of(sum(all) / 4), 'Counted four cycles but added up five.', 'The spoilt reading has to leave the sum too.'),
        err(of(sum(good) / 5), 'Left out the reading but still divided by 5.', 'Four readings are left, so the sum is divided by 4.'),
        err(standardTime(base, rest), 'Left out the rating.', 'The pace was not normal.'),
        err(normalTime(base, rating), 'Left out the allowance.', 'Standard time contains rest.'),
        err(standardTime((base * 100) / rating, rest), 'Divided by the rating.', 'Normal time is observed time multiplied by the rating.'),
      ],
    };
  },
  check: (q) => {
    const skip = grab(q, /In cycle (\d)/);
    const xs = rows(q).filter((r) => Number(r[0]) !== skip).map((r) => Number(r[1]));
    return ((sum(xs) / xs.length) * grab(q, /rated at (\d+)%/) * (100 + grab(q, /and (\d+)% of normal/))) / 10000;
  },
});

const workers = figureTemplate({
  id: 'T11.workers-for-an-output',
  conceptId: 'c5',
  difficulty: 'complex',
  format: INTEGER,
  build(rng) {
    const [, many] = pickJob(rng);
    const [n, rest] = [rng.step(2, 8, 0.5), rng.pick([10, 20, 25])];
    const s = standardTime(n, rest);
    const units = rng.step(12_000, 40_000, 1000);
    const days = rng.pick([24, 25]);
    const away = rng.pick([5, 8, 10, 12]);
    const hours = days * 8 * (1 - away / 100);
    const exact = (units * s) / 60 / hours;
    const need = Math.ceil(exact);
    const part = exact - Math.floor(exact);
    if (part < 0.1 || part > 0.9 || need < 8) return null;
    const bare = (units * s) / 60 / (days * 8);
    if (Math.ceil(bare) === need) return null;
    return {
      text: `${pickFirm(rng)} must make ${count(units)} ${many} a month. The normal time of one is ${plain(n)} minutes, and the allowance is ${rest}% of normal time. The month has ${days} days of 8 hours, and workers are absent for ${away}% of the time. How many workers must be on the list?`,
      conventions: ['Workers keep to the standard time. Round up to whole workers.'],
      hints: ['How many hours of standard time are needed? How many hours does one worker really come?'],
      working: [{ title: 'Standard hours', text: `${plain(n)} × ${plain(1 + rest / 100)} = ${plain(s, 3)} minutes. ${count(units)} × ${plain(s, 3)} ÷ 60 = ${count(Math.round((units * s) / 60))} hours` }, { title: 'Hours of one worker', text: `${days} × 8 × ${100 - away}% = ${plain(hours)}` }, { title: 'Workers', text: `${count(Math.round((units * s) / 60))} ÷ ${plain(hours)} = ${toDecimals(exact, 2)}, rounded up: ${need}` }],
      explanation: `The month needs ${count(Math.round((units * s) / 60))} standard hours. A worker is there for ${plain(hours)} hours, so ${need} must be on the list.`,
      answer: need,
      errors: [
        err(Math.ceil(bare), 'Overlooked the days on which workers are absent.', `A worker comes for ${plain(hours)} hours, and not for ${days * 8}.`, true),
        err(Math.ceil((units * s) / 60 / (days * 8 * (1 - (away + rest) / 100))), 'Took the rest off the hours as well.', 'Rest is already in the standard time.'),
        err(Math.ceil(exact / (1 - away / 100)), 'Allowed for the absence twice.', `A worker comes for ${days * 8} × ${100 - away}% = ${plain(hours)} hours.`),
        err(Math.floor(exact), 'Rounded down.', 'With one worker fewer, a part of the output would not be made.'),
        err(Math.ceil(bare * (1 - away / 100)), 'Took the absence off the number of workers.', 'Absence means that more workers are needed, not fewer.'),
        err(Math.ceil((units * n) / 60 / hours), 'Used normal time.', 'Workers need rest. Plans are made with standard time.'),
      ],
    };
  },
  check: (q) => {
    const minutes = grab(q, /make ([\d,]+)/) * grab(q, /one is ([\d.]+) minutes/) * (1 + grab(q, /allowance is (\d+)%/) / 100);
    const each = grab(q, /month has (\d+)/) * 480 * (1 - grab(q, /absent for (\d+)%/) / 100);
    let k = 1;
    while (k * each < minutes - 1e-6) k += 1;
    return k;
  },
});

// ---------------------------------------------------------------- c6: how many observations

const CASES = [[20, 4], [25, 5], [10, 3], [36, 4], [20, 2], [30, 2], [40, 4], [25, 2.5], [20, 5], [10, 2], [10, 2.5], [40, 5], [36, 3], [30, 5], [15, 2], [15, 3.4], [50, 4], [50, 5]] as const;
const CLEAN = CASES.filter(([p, e]) => whole((4 * p * (100 - p)) / e ** 2));
const SEEN = ['fork-lift trucks stand still', 'the looms are out of use', 'the fitters wait for parts', 'the clerks are on the phone', 'the cranes stand idle', 'the ovens stand empty'] as const;
const sample = figureTemplate({
  id: 'T11.size-of-a-work-sample',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [p, e] = rng.pick(CLEAN);
    const n = samplesNeeded(p, e, 2);
    const what = rng.pick(SEEN);
    return {
      text: `${pickFirm(rng)} wants to know for what share of the time ${what}. A first guess is ${p}%. The result should be right within ±${e} percentage points. How many random observations are needed?`,
      conventions: [Z2, 'Number of observations = z² × share × (100 − share) ÷ error², with the share and the error in per cent.'],
      hints: ['Put the figures into the formula. What is squared?'],
      working: [{ title: 'Formula', text: `2² × ${p} × ${100 - p} ÷ ${e}²` }, { title: 'Number', text: `${count(4 * p * (100 - p))} ÷ ${plain(e * e)} = ${count(n)}` }],
      explanation: `With ${count(n)} observations at random moments, the true share lies within ±${e} points of the result in about 95 of 100 such studies.`,
      answer: n,
      errors: [
        err((2 * p * (100 - p)) / e ** 2, 'Did not square the 2.', 'The number of observations grows with the square of z.', true),
        err((p * (100 - p)) / e ** 2, 'Worked with one standard error.', 'That gives a confidence of about 68%, and not 95%.'),
        err((4 * p * (100 - p)) / e, 'Did not square the error.', `The error of ${e} points is squared in the formula.`),
        err((4 * p * p) / e ** 2, 'Squared the share.', `The share is multiplied by the rest, ${100 - p}.`),
        err((4 * (100 - p) ** 2) / e ** 2, 'Squared the rest.', `The rest, ${100 - p}, is multiplied by the share, ${p}.`),
      ],
    };
  },
  check: (q) => {
    // The smallest number whose error is not above the limit.
    const [p, e] = [grab(q, /guess is (\d+)%/), Number(/±([\d.]+) percentage/.exec(q.prompt.text)?.[1])];
    let n = 1;
    while (sampleError(p, n, 2) > e + 1e-9) n += 1;
    return n;
  },
});

const PILOTS = [[40, 8], [20, 3], [40, 10], [50, 15], [32, 4], [40, 7], [60, 12], [50, 10], [80, 12], [24, 6], [30, 9], [60, 9], [36, 9], [30, 6]] as const;
const more = figureTemplate({
  id: 'T11.further-readings-needed',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [mean, sd] = rng.pick(PILOTS);
    const first = rng.pick([10, 12, 15, 20]);
    const n = readingsNeeded(mean, sd, 2, 5);
    if (!whole(((40 * sd) / mean) ** 2) || n <= first + 5) return null;
    const root = (40 * sd) / mean;
    return {
      text: `A pilot study of ${first} readings at ${pickFirm(rng)} gives an average of ${mean} seconds and a standard deviation of ${sd} seconds. The average should be right within ±5%. How many **further** readings have to be taken?`,
      conventions: [Z2, 'Readings needed = (z × standard deviation ÷ error in seconds)².', 'The readings of the pilot study are used too.'],
      hints: [`What is 5% of ${mean} seconds?`, 'Which readings are already there?'],
      working: [{ title: 'Error allowed', text: `5% of ${mean} = ${plain(mean * 0.05)} ${mean === 20 ? 'second' : 'seconds'}` }, { title: 'Readings needed', text: `(2 × ${sd} ÷ ${plain(mean * 0.05)})² = ${plain(root)}² = ${n}` }, { title: 'Still to be taken', text: `${n} − ${first} = ${n - first}` }],
      explanation: `${n} readings are needed in all, and ${first} have been taken, so ${n - first} more must follow.`,
      answer: n - first,
      errors: [
        err(n, 'Overlooked the readings of the pilot study.', `${first} of the ${n} readings are there already.`, true),
        ...(n / 4 > first ? [err(n / 4 - first, 'Worked with one standard error.', 'About 95% confidence asks for 2 standard errors, and the 2 is squared.')] : []),
        err(root, 'Forgot to square the result.', 'The number of readings grows with the square of the spread.'),
        err(n + first, 'Added the pilot study to the number needed.', 'It is a part of what is needed.'),
        err(4 * n - first, 'Read ±5% as a width of 5% in all.', 'The average may be 5% too high or 5% too low.'),
      ],
    };
  },
  check: (q) => {
    const [mean, sd] = [grab(q, /average of (\d+) seconds/), grab(q, /deviation of (\d+) seconds/)];
    let n = 1;
    while ((2 * sd) / Math.sqrt(n) > 0.05 * mean + 1e-9) n += 1;
    return n - grab(q, /study of (\d+) readings/);
  },
});

const ERRORS = [[400, 20], [900, 20], [1600, 20], [400, 10], [900, 10], [300, 25], [1200, 25], [225, 36], [400, 36], [900, 36], [100, 20], [256, 20], [576, 36], [625, 20], [600, 40], [150, 40], [2100, 30], [525, 30]] as const;
const precise = figureTemplate({
  id: 'T11.error-of-a-work-sample',
  conceptId: 'c6',
  difficulty: 'complex',
  format: TENTHS,
  build(rng) {
    const [n, p] = rng.pick(ERRORS);
    const e = sampleError(p, n, 2);
    if (!whole(e * 10)) return null;
    const seen = (n * p) / 100;
    if (!whole(seen)) return null;
    return {
      text: `In ${count(n)} random observations at ${pickFirm(rng)}, a machine was found idle ${count(seen)} times. The report says that it is idle for “${p}%, plus or minus an error”. How large is the error, in percentage points?`,
      conventions: [Z2, 'Standard error of a share = √(share × (100 − share) ÷ number of observations), with the share in per cent.'],
      hints: ['Find the standard error first. What does the confidence level do to it?'],
      working: [{ title: 'Standard error', text: `√(${p} × ${100 - p} ÷ ${count(n)}) = ${plain(e / 2)} ${plain(e / 2) === '1' ? 'point' : 'points'}` }, { title: 'Error at about 95%', text: `2 × ${plain(e / 2)} = ${plain(e)} points` }],
      explanation: `The machine is idle for ${p}% ± ${plain(e)} points, so for ${plain(p - e)}% to ${plain(p + e)}% of the time.`,
      answer: e,
      errors: [
        err(e / 2, 'Stopped at one standard error.', 'About 95% confidence needs 2 standard errors.', true),
        err((e * p) / 100, `Took ${p}% of the error.`, 'The error is already in points. It is not a share of the share.'),
        err(4 * (e / 2), 'Squared the 2 of the confidence level.', 'The 2 is squared in the formula for the number of observations, but not here.'),
        err((100 * 2) / Math.sqrt(n), 'Left the share out of the formula.', `The spread depends on the share: ${p} × ${100 - p}.`),
        err(1.5 * e, 'Worked with 3 standard errors.', 'That stands for a confidence of about 99.7%.'),
      ],
    };
  },
  check: (q) => {
    const [n, k] = [grab(q, /In ([\d,]+) random/), grab(q, /idle ([\d,]+) times/)];
    return 200 * Math.sqrt(((k / n) * (1 - k / n)) / n);
  },
});

// ---------------------------------------------------------------- c7: work sampling

const LOOKS = [
  ['Fitters', 'repairing', 'waiting for spare parts', 'writing reports', 'on a break'], ['Clerks', 'entering bills', 'searching for files', 'on the phone', 'away'],
  ['Weavers', 'weaving', 'waiting for yarn', 'mending threads', 'on a break'], ['Packers', 'packing', 'waiting for cartons', 'cleaning', 'away'],
  ['Drivers', 'driving', 'waiting at the ramp', 'filling in papers', 'on a break'],
] as const;
const hoursLost = figureTemplate({
  id: 'T11.hours-from-a-sample',
  conceptId: 'c7',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [who, , wait] = rng.pick(LOOKS);
    const acts = LOOKS.find((l) => l[0] === who) as (typeof LOOKS)[number];
    const total = rng.pick([400, 500, 800, 1000]);
    const [pw, po, pb] = [rng.int(8, 22), rng.int(5, 14), rng.int(5, 12)];
    const counts = [100 - pw - po - pb, pw, po, pb].map((p) => (p * total) / 100) as [number, number, number, number];
    if (!counts.every(whole) || new Set(counts).size < 4) return null;
    const [people, hours] = [rng.pick([10, 12, 15, 20, 25]), rng.pick([200, 160, 180])];
    const answer = (people * hours * pw) / 100;
    return {
      text: `At ${pickFirm(rng)}, ${people} ${who.toLowerCase()} work ${hours} hours a month each. The table shows what was seen at random moments. How many hours a month do they spend **${wait}**, all of them together?`,
      tables: [table(['Seen', 'Observations'], acts.slice(1).map((a, i) => [a.charAt(0).toUpperCase() + a.slice(1), String(counts[i])]))],
      hints: ['What share of all observations is it?'],
      working: [{ title: 'Share', text: `${counts[1]} ÷ ${total} = ${pw}%` }, { title: 'Hours', text: `${people} × ${hours} × ${pw}% = ${count(answer)}` }],
      explanation: `The share of the observations stands for the share of the time. ${pw}% of ${count(people * hours)} hours are ${count(answer)} hours.`,
      answer,
      errors: [
        err((people * hours * counts[1]) / counts[0], 'Divided by the observations of work only.', `The share is taken of all ${total} observations.`, true),
        err((people * hours * (pw + pb)) / 100, 'Counted the time without any work.', `Only the observations “${wait}” are asked for.`),
        err((people * hours * (pw + po + pb)) / 100, 'Took everything but the main work.', `Only the observations “${wait}” are asked for.`),
        err((people * hours * counts[1]) / (total - counts[3]), 'Left the last line out of the total.', 'All moments count, also those without work.'),
        err(counts[1], 'Took observations for hours.', 'Observations give a share. The hours follow from the working time.'),
      ],
    };
  },
  check: (q) => {
    const name = /spend \*\*(.+?)\*\*/.exec(q.prompt.text)?.[1] ?? '';
    const all = sum(rows(q).map((r) => Number(r[1])));
    return (grab(q, /, (\d+) \w+ work/) * grab(q, /work (\d+) hours/) * val(q, name.charAt(0).toUpperCase() + name.slice(1))) / all;
  },
});

const MIX = [[2, 1], [3, 1], [3, 2], [4, 1], [1, 1]] as const;
const bySampling = figureTemplate({
  id: 'T11.standard-time-by-sampling',
  conceptId: 'c7',
  difficulty: 'complex',
  format: HUNDREDTHS,
  build(rng) {
    const [a, b] = rng.pick(MIX);
    const [hours, looks] = [rng.pick([50, 80, 100, 120, 150]), rng.pick([1000, 1500, 2000, 2500])];
    const idle = (looks * rng.pick([10, 15, 20, 25])) / 100;
    const [rating, rest] = [rng.pick([80, 90, 110, 115, 120]), rng.pick([10, 12, 15, 20])];
    const each = rng.pick([1.2, 1.5, 1.8, 2, 2.4, 3, 4, 5]);
    const units = (hours * 60 * (1 - idle / looks)) / each;
    if (!whole(units) || units % 10 !== 0) return null;
    const c = { minutes: hours * 60, observations: looks, idle, units, byHand: a / (a + b), rating, allowance: rest };
    const s = samplingStandard(c);
    if (!whole(s.standard * 100)) return null;
    const both = standardTime(normalTime(s.perUnit, rating), rest);
    return {
      text: `Work sampling over ${hours} hours in a machine shop of ${pickFirm(rng)} gave the figures in the table. The allowance is ${rest}% of the normal time of work by hand. What is the **standard time** of one article, in minutes?`,
      tables: [table(['Item', 'Figure'], [['Observations', count(looks)], ['Of these, without any work going on', count(idle)], ['Work by hand to work by machine', `${a}:${b}`], ['Average rating of the work by hand', `${rating}%`], ['Articles made in the period', count(units)]])],
      conventions: ['Work by machine is neither rated nor given an allowance.', HUNDRED],
      hints: ['How many minutes were worked, and how many of them went into one article?', 'Split them between hand and machine.'],
      working: [
        { title: 'Minutes worked', text: `${count(hours * 60)} × ${count(looks - idle)} ÷ ${count(looks)} = ${count(s.working)}` },
        { title: 'For one article', text: `${count(s.working)} ÷ ${count(units)} = ${plain(each)}. By hand ${plain(s.hand, 3)}, by machine ${plain(s.machine, 3)}` },
        { title: 'Work by hand', text: `${plain(s.hand, 3)} × ${rating}% × ${plain(1 + rest / 100)} = ${plain(standardTime(s.normal, rest), 4)}` },
        { title: 'Standard time', text: `${plain(standardTime(s.normal, rest), 4)} + ${plain(s.machine, 3)} = ${plain(s.standard, 3)} minutes` },
      ],
      explanation: `Only the time by hand (${plain(s.hand, 3)}) is rated and given an allowance. The time of the machine (${plain(s.machine, 3)}) is added as it is.`,
      answer: s.standard,
      errors: [
        err(both, 'Rated the machine time as well and gave it an allowance.', 'A machine has no pace to be judged, and it does not rest.', true),
        err(samplingStandard({ ...c, idle: 0 }).standard, 'Counted the idle moments as work.', `Work was going on in only ${count(looks - idle)} of ${count(looks)} moments.`),
        err(standardTime(s.hand, rest) + s.machine, 'Left out the rating.', 'The work by hand was not done at a normal pace.'),
        err(samplingStandard({ ...c, byHand: b / (a + b) }).standard, 'Turned the ratio round.', `The first figure of ${a}:${b} is the work by hand.`),
        err(standardTime(s.normal, rest), 'Left out the machine time.', 'The article is not finished before the machine has done its part.'),
      ],
    };
  },
  check: (q) => {
    const [h, m] = (rows(q)[2]?.[1] ?? '').split(':').map(Number) as [number, number];
    const minutes = grab(q, /over (\d+) hours/) * 60 * (1 - val(q, 'Of these, without any work going on') / val(q, 'Observations'));
    const one = minutes / val(q, 'Articles made in the period') / (h + m);
    return one * m + (one * h * val(q, 'Average rating of the work by hand') * (100 + grab(q, /allowance is (\d+)%/))) / 10000;
  },
});

// ---------------------------------------------------------------- c3: what the charts save

const STEPS = [['Operations', '○'], ['Transports', '⇨'], ['Inspections', '□'], ['Delays', 'D'], ['Storages', '▽']] as const;
const saving = figureTemplate({
  id: 'T11.saving-between-two-charts',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const now = [rng.int(12, 20), rng.int(6, 12), rng.int(3, 6), rng.int(5, 12), 0];
    const then = [(now[0] as number) - rng.int(0, 3), (now[1] as number) - rng.int(2, 5), (now[2] as number) - rng.int(0, 2), (now[3] as number) - rng.int(2, 5), 0];
    const [a, b] = [sum(now), sum(then)];
    const [units, pay] = [rng.step(1000, 4000, 200), rng.pick([90, 120, 150, 180])];
    const cost = rng.step(2000, 9000, 500);
    const gross = (((a - b) * units) / 60) * pay;
    if (!whole(gross) || gross <= 1.5 * cost) return null;
    const ops = ((((now[0] as number) - (then[0] as number)) * units) / 60) * pay;
    const lines = STEPS.slice(0, 4).map(([n, s], i) => [`${n} (${s})`, String(now[i]), String(then[i])]);
    return {
      text: `Two flow process charts at ${pickFirm(rng)} show the worker’s minutes for one unit, before and after a method study. ${count(units)} units are made in a month, and a worker costs ${rupees(pay)} an hour. The new method needs a tool that costs ${rupees(cost)} a month. What does the new method save in a month?`,
      tables: [table(['Kind of step', 'Present (minutes)', 'Proposed (minutes)'], lines)],
      conventions: ['The worker is paid for all minutes shown, and the time saved is used for other work.'],
      hints: ['How many minutes does each chart add up to?'],
      working: [{ title: 'Minutes for one unit', text: `Present ${a}, proposed ${b}: ${a - b} saved` }, { title: 'Wages saved', text: `${count(units)} × ${a - b} ÷ 60 × ${rupees(pay)} = ${rupees(gross)}` }, { title: 'After the tool', text: `${rupees(gross)} − ${rupees(cost)} = ${rupees(gross - cost)}` }],
      explanation: `Each unit takes ${a - b} minutes less. That saves ${rupees(gross)} of wages a month, and ${rupees(gross - cost)} after the cost of the tool.`,
      answer: gross - cost,
      errors: [
        err(gross, 'Left out the cost of the tool.', 'A new method has to pay for its tools.', true),
        err(gross + cost, 'Added the cost of the tool.', 'The tool is an extra cost, so it lowers the saving.'),
        ...(ops > cost ? [err(ops - cost, 'Looked at the operations only.', 'The worker is paid while carrying and waiting too.')] : []),
        err((((b * units) / 60) * pay) - cost, 'Worked with the minutes of the new method.', `What counts is the difference, ${a - b} minutes.`),
        err((((a - b - ((now[3] as number) - (then[3] as number))) * units) / 60) * pay - cost, 'Left out the delays.', 'The worker is paid while waiting too.'),
      ],
    };
  },
  check: (q) => {
    const perUnit = sum(rows(q).map((r) => Number(r[1]) - Number(r[2])));
    return perUnit * grab(q, /study\. ([\d,]+) units/) * (grab(q, /costs ₹ ([\d,]+) an hour/) / 60) - grab(q, /tool that costs ₹ ([\d,]+)/);
  },
});

const TENDED = ['moulding machines', 'knitting machines', 'grinding machines', 'filling machines', 'embroidery machines', 'bottle blowers'] as const;
const machines = figureTemplate({
  id: 'T11.machines-for-one-worker',
  conceptId: 'c3',
  difficulty: 'complex',
  format: INTEGER,
  build(rng) {
    const load = rng.int(20, 60);
    const walk = rng.int(Math.ceil(load * 0.25), Math.ceil(load * 0.6));
    const run = rng.step(120, 420, 10);
    const n = machinesPerWorker(load, walk, run);
    const exact = (load + run) / (load + walk);
    const part = exact - n;
    if (n < 3 || n > 8 || part < 0.15 || part > 0.95) return null;
    return {
      text: `At ${pickFirm(rng)}, one worker looks after several equal ${rng.pick(TENDED)}. Unloading and loading a machine takes ${load} seconds, in which it stands still. Then it runs by itself for ${run} seconds, and the worker walks to the next one in ${walk} seconds. How many machines can the worker look after at most, so that no machine ever waits?`,
      conventions: ['The worker goes round the machines in a fixed order, and all times are constant.'],
      hints: ['For how long is one machine busy in a cycle? For how long does one machine keep the worker busy?'],
      working: [{ title: 'Cycle of a machine', text: `${load} + ${run} = ${load + run} seconds` }, { title: 'Worker’s time for one machine', text: `${load} + ${walk} = ${load + walk} seconds` }, { title: 'Machines', text: `${load + run} ÷ ${load + walk} = ${toDecimals(exact, 2)}, rounded down: ${n}` }],
      explanation: `A round over ${n} machines takes ${n * (load + walk)} seconds, which is within the ${load + run} seconds of a machine’s cycle. With ${n + 1}, a round would take ${(n + 1) * (load + walk)} seconds, and machines would wait.`,
      answer: n,
      errors: [
        err(n + 1, 'Rounded up.', `A round over ${n + 1} machines takes ${(n + 1) * (load + walk)} seconds, longer than the cycle of ${load + run}.`, true),
        err(Math.floor((load + run) / load), 'Left out the walking.', 'The worker needs time to reach the next machine.'),
        err(Math.floor(run / (load + walk)), 'Compared with the running time only.', 'While the worker loads a machine, that machine is not waiting. Its cycle is loading and running.'),
        err(Math.floor((load + run) / walk), 'Divided by the walking time only.', 'The worker is also busy while loading.'),
        err(Math.floor((load + run) / (load + 2 * walk)), 'Counted the walk there and back.', 'The worker goes on from machine to machine, so one walk belongs to each of them.'),
        err(n - 1, 'Kept one machine in reserve.', 'The question asks for the largest number at which nothing waits.'),
      ],
    };
  },
  check: (q) => {
    const [load, run, walk] = [grab(q, /takes (\d+) seconds, in/), grab(q, /for (\d+) seconds, and/), grab(q, /next one in (\d+) seconds/)];
    let n = 1;
    while ((n + 1) * (load + walk) <= load + run) n += 1;
    return n;
  },
});

export const figureTemplates: Template[] = [normal, cycle, standard, output, ofShift, readings, workers, sample, more, precise, hoursLost, bySampling, saving, machines].map((t) => twoMarks(t));
