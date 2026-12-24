/** T11.d2: a time study with spoilt readings and a machine element: normal time, standard time, output and wages of 100 units. */
import { table } from '@/content/rich';
import { studyOf } from '@/engine/operations/workstudy';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, plainCheck, rupeeCheck } from './T16.kit';

const JOBS = [
  { goods: 'soap cases', hand: ['Place the sheet', 'Close the mould', 'Take out and trim'], run: 'Machine presses' },
  { goods: 'bricks', hand: ['Fill the mould', 'Smooth the clay', 'Lift the brick out'], run: 'Press closes and opens' },
  { goods: 'badges', hand: ['Lay in the disc', 'Set the pin', 'Take out and wipe'], run: 'Machine stamps' },
  { goods: 'paper plates', hand: ['Feed the sheets', 'Set the ring', 'Stack the plates'], run: 'Machine forms the plate' },
  { goods: 'bottle caps', hand: ['Load the strip', 'Set the stop', 'Clear the tray'], run: 'Machine cuts' },
] as const;
const SPOILT = ['the worker dropped the tool', 'the light went out for a moment', 'the worker was asked a question', 'a faulty part had to be thrown away'] as const;
/** Normal seconds and allowance whose standard time divides 28,800 seconds. */
const TOTALS = [[60, 20], [75, 20], [80, 20], [100, 20], [120, 20], [60, 25], [80, 25], [120, 25], [64, 25], [48, 25], [96, 25], [50, 20]] as const;
/** Average seconds and ratings whose normal time is whole. */
const PAIRS = Array.from({ length: 27 }, (_, i) => i + 8).flatMap((average) => [80, 90, 95, 105, 110, 115, 120, 125].filter((r) => (average * r) % 100 === 0).map((rating) => ({ average, rating })));

function build(rng: Rng): DeskSheet | null {
  const job = rng.pick(JOBS);
  const [total, rest] = rng.pick(TOTALS);
  const hand = rng.shuffle(PAIRS).slice(0, 3);
  const normals = hand.map((e) => (e.average * e.rating) / 100);
  if (new Set(hand.map((e) => e.rating)).size < 3) return null;
  const run = total - normals.reduce((a, b) => a + b, 0);
  if (run < 8 || run > 45) return null;
  const spoilt = rng.int(0, 2);
  const cycle = rng.int(1, 4);
  const why = rng.pick(SPOILT);
  const readings = hand.map((e, i) => {
    const [a, b] = [rng.int(1, 3), rng.int(1, 2)];
    const good = rng.shuffle(i === spoilt ? [a, -a, b, -b] : [a, -a, b, -b, 0]).map((d) => e.average + d);
    return i === spoilt ? [...good.slice(0, cycle), e.average * 2 + rng.int(5, 15), ...good.slice(cycle)] : good;
  });
  const study = studyOf([...hand.map((e, i) => ({ readings: (readings[i] as number[]).map((x, j) => (i === spoilt && j === cycle ? null : x)), rating: e.rating })), { readings: [run], rating: 100 }]);
  const standard = total * (1 + rest / 100);
  const output = 28_800 / standard;
  const each = rng.pick([1.2, 1.5, 1.6, 2, 2.4, 2.5]);
  const wage = output * each;
  if (!Number.isInteger(output) || !Number.isInteger(wage) || wage < 500 || wage > 1500) return null;
  const names = [...job.hand, job.run];
  const wrongAverage = (readings[spoilt] as number[]).reduce((a, b) => a + b, 0) / 5;
  const ratingOf = (i: number) => hand[i]?.rating ?? 0;
  const normalOf = (i: number) => normals[i] ?? 0;
  return {
    prompt: {
      text: `Five cycles in the making of ${job.goods} were timed at ${pickFirm(rng)}. The machine element ran for ${run} seconds in each cycle. In cycle ${cycle + 1}, ${why} during the element “${names[spoilt]}”. Rest and personal needs get an allowance of ${rest}% of normal time, for the whole cycle. A shift has 8 hours, and a worker is paid ${inr(wage)} for a shift.\n\n(a) Find the average time and the normal time of each element.\n(b) Find the standard time of one unit.\n(c) How many units are the standard output of a shift?\n(d) What do the wages of 100 units come to at standard output?\n(e) Why is one reading left out, and why is the machine element not rated?`,
      tables: [table(['Element', 'Cycle 1', 'Cycle 2', 'Cycle 3', 'Cycle 4', 'Cycle 5', 'Rating'], hand.map((e, i) => [job.hand[i] as string, ...(readings[i] as number[]).map(String), `${e.rating}%`]), 'Readings in seconds')],
    },
    conventions: ['A rating of 100% is the normal pace.', 'The allowance covers all breaks of the shift.'],
    checkpoints: [
      plainCheck('spoilt', `Normal time of “${names[spoilt]}” (seconds)`, normalOf(spoilt), 'Which of the five readings belong to the job? By what is their sum divided?'),
      plainCheck('normal', 'Normal time of one unit (seconds)', total, 'Each element has its own rating. The machine element is added as it is.', (o) => (o.spoilt ?? 0) + total - normalOf(spoilt)),
      plainCheck('standard', 'Standard time of one unit (seconds)', standard, 'Is the allowance taken of normal time?', (o) => (o.normal ?? 0) * (1 + rest / 100), 0.1),
      plainCheck('output', 'Standard output of a shift', output, 'Turn 8 hours into seconds.', (o) => 28_800 / (o.standard ?? 1), 0.5),
      rupeeCheck('wages', 'Wages of 100 units', each * 100, 'The wage of a shift is shared by the units of a shift.', (o) => (wage / (o.output ?? 1)) * 100),
    ],
    answer: [
      {
        text: '**(a) Average and normal time (seconds)**',
        tables: [table(['Element', 'Good readings', 'Average', 'Rating', 'Normal time'], [
          ...hand.map((e, i) => {
            const good = (readings[i] as number[]).filter((_, j) => !(i === spoilt && j === cycle));
            return [names[i] as string, `${good.reduce((a, b) => a + b, 0)} ÷ ${good.length}`, String(study.rows[i]?.average), `${e.rating}%`, String(normalOf(i))];
          }),
          [names[3] as string, 'machine', String(run), 'not rated', String(run)],
          ['**One unit**', '', '', '', `**${total}**`],
        ])],
      },
      { text: `**(b) Standard time**\n${total} + ${rest}% of ${total} = ${total} + ${standard - total} = **${standard} seconds**` },
      { text: `**(c) Standard output**\n8 × 3,600 ÷ ${standard} = 28,800 ÷ ${standard} = **${num(output)} units**` },
      { text: `**(d) Wages of 100 units**\n${inr(wage)} ÷ ${num(output)} × 100 = **${inr(each * 100)}**` },
      { text: `**(e) The reading left out, and the machine**\nIn cycle ${cycle + 1}, ${why}. This does not belong to the method, so the reading is dropped and the sum is divided by 4. With it, the average would be ${wrongAverage} seconds instead of ${hand[spoilt]?.average}.\nA rating compares the pace of a person with normal. The machine runs at its own speed, and no worker can make it quicker.` },
    ],
    guide: [
      step(1, `Spoilt reading left out: average of ${hand[spoilt]?.average} seconds from four readings`),
      step(1, `Averages of the two other elements by hand: ${hand.filter((_, i) => i !== spoilt).map((e) => e.average).join(' and ')} seconds`),
      step(1, `Normal times by each element’s own rating: ${[0, 1, 2].map((i) => `${normalOf(i)} (${ratingOf(i)}%)`).join(', ')}`),
      step(1, `Normal time of a unit of ${total} seconds, with the machine at ${run}`),
      step(1, `Standard time of ${standard} seconds`),
      step(1, `Standard output of ${num(output)} units, and wages of ${inr(each * 100)} for 100 units`),
      step(1, 'Reasons for the reading left out and for the machine without a rating'),
    ],
    watch: [
      'When a reading is dropped, the number by which you divide falls too.',
      'Do not average the ratings. Each element is multiplied by its own.',
      'The allowance is added to normal time, not to observed time.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [bad, name] = [grab(s, /In cycle (\d),/), /element “([^”]+)”/.exec(s.prompt.text)?.[1]];
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const one = rows.map((r) => {
    const xs = r.slice(1, 6).map(Number).filter((_, j) => r[0] !== name || j !== bad - 1);
    return { id: r[0], t: (xs.reduce((a, b) => a + b, 0) / xs.length / 100) * Number(r[6]?.replace('%', '')) };
  });
  const normal = one.reduce((a, r) => a + r.t, 0) + grab(s, /ran for (\d+) seconds/);
  const standard = (normal * (100 + grab(s, /allowance of (\d+)%/))) / 100;
  const output = 28_800 / standard;
  return agrees(s, { spoilt: one.find((r) => r.id === name)?.t ?? NaN, normal, standard, output, wages: (100 * grab(s, /is paid ₹ ([\d,]+)/)) / output });
}

export const watchUnit = unitsFor('T11')(2, 'A time study from its readings', 'Averages, ratings, normal and standard time, standard output, and the wages of 100 units', { build, verify });
