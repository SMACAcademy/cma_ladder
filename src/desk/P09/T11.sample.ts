/** T11.d3: standard time from work sampling, with work by hand and by machine apart, then the hours and workers for a month. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { sampleError, samplingStandard } from '@/engine/operations/workstudy';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, num, pickFirm, step, unitsFor } from './kit';
import { grab, plainCheck } from './T16.kit';

const GOODS = ['hinges', 'door handles', 'gear wheels', 'spectacle frames', 'padlocks', 'tap fittings'] as const;
const short = (n: number) => String(Math.round(n * 100) / 100);

function build(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const [a, b] = rng.pick([[2, 1], [3, 1], [3, 2], [4, 1], [1, 1]] as const);
  const share = rng.pick([10, 20]);
  const looks = rng.pick([400, 900, 1600]);
  const [rating, rest] = [rng.pick([90, 110, 115, 120, 125]), rng.pick([10, 12, 15, 20, 25])];
  const each = rng.pick([60, 72, 75, 80, 90, 96, 100, 120, 150]);
  const hours = rng.pick([80, 100, 120, 150]);
  const idle = (looks * share) / 100;
  const made = (hours * 3600 * (100 - share)) / 100 / each;
  const x = samplingStandard({ minutes: hours * 60, observations: looks, idle, units: made, byHand: a / (a + b), rating, allowance: rest });
  const [hand, machine, normal, standard] = [x.hand * 60, x.machine * 60, x.normal * 60, x.standard * 60].map((v) => Math.round(v * 1e6) / 1e6) as [number, number, number, number];
  if (![made, hand, normal, standard, x.working].every(Number.isInteger)) return null;
  const month = rng.step(18_000, 60_000, 1200);
  const need = (month * standard) / 3600;
  const [days, away] = [rng.pick([24, 25]), rng.pick([5, 8, 10])];
  const per = days * 8 * (1 - away / 100);
  const exact = need / per;
  const workers = Math.ceil(exact);
  if (!Number.isInteger(need) || exact - Math.floor(exact) < 0.05 || exact < 3) return null;
  // A slip of a tenth in the hours has to show in the number of workers.
  if (Math.ceil(exact * 1.1) === workers) return null;
  const error = sampleError(share, looks, 2);
  return {
    prompt: {
      text: `In the machine shop of ${pickFirm(rng)}, the making of ${goods} was studied by work sampling over ${hours} hours of one work place. The table shows the results. The allowance is ${rest}% of the normal time of work by hand. The shop has to make ${num(month)} ${goods} a month.\n\n(a) How many minutes were worked in the ${hours} hours, and how many seconds of work went into one article?\n(b) Find the standard time of one article.\n(c) How many standard hours does the output of a month need?\n(d) A month has ${days} days of 8 hours, and workers are absent for ${away}% of the time. How many workers have to be on the list?\n(e) How exact is the share of time without work? Use 2 standard errors, where the standard error of a share in per cent is √(share × (100 − share) ÷ observations).`,
      tables: [table(['Item', 'Figure'], [['Observations', num(looks)], ['Of these, nobody at work', num(idle)], ['Articles made', num(made)], ['Work by hand to work by machine', `${a}:${b}`], ['Average rating of the work by hand', `${rating}%`]], 'Work sampling')],
    },
    conventions: ['Work by machine is neither rated nor given an allowance.', 'One worker belongs to one work place. Round workers up to whole persons.'],
    checkpoints: [
      plainCheck('worked', `Minutes worked in the ${hours} hours`, x.working, 'Which share of the moments showed work?'),
      plainCheck('each', 'Work in one article, before rating (seconds)', each, 'Turn the minutes into seconds and share them out.', (o) => ((o.worked ?? 0) * 60) / made, 0.1),
      plainCheck('standard', 'Standard time of one article (seconds)', standard, `Split the time ${a}:${b}. Only the work by hand is rated and gets the allowance.`, (o) => (((o.each ?? 0) * a) / (a + b)) * (rating / 100) * (1 + rest / 100) + ((o.each ?? 0) * b) / (a + b), 0.1),
      plainCheck('hours', 'Standard hours for the month', need, 'Articles × standard time, and 3,600 seconds an hour.', (o) => (month * (o.standard ?? 0)) / 3600, 1),
      plainCheck('workers', 'Workers on the list', workers, 'How many hours does one worker really come?', (o) => Math.ceil((o.hours ?? 0) / per - 1e-9)),
    ],
    answer: [
      { text: `**(a) Work in the period**\nWork was seen at ${num(looks - idle)} of ${num(looks)} moments: ${100 - share}%.\nMinutes worked: ${num(hours * 60)} × ${100 - share}% = **${num(x.working)}**.\nFor one article: ${num(x.working)} × 60 ÷ ${num(made)} = **${each} seconds**.` },
      {
        text: '**(b) Standard time of one article (seconds)**',
        tables: [table(['Step', 'By hand', 'By machine'], [
          [`Time split ${a}:${b}`, short(hand), short(machine)],
          ['Rating', `${rating}%`, 'none'],
          ['Normal time', short(normal), short(machine)],
          [`Allowance ${rest}%`, short(standard - machine - normal), 'none'],
          ['Standard time', short(standard - machine), short(machine)],
        ])],
      },
      { text: `Together ${short(standard - machine)} + ${short(machine)} = **${standard} seconds**.` },
      { text: `**(c) Hours of a month**\n${num(month)} × ${standard} ÷ 3,600 = **${num(need)} standard hours**` },
      { text: `**(d) Workers**\nOne worker comes for ${days} × 8 × ${100 - away}% = ${short(per)} hours. ${num(need)} ÷ ${short(per)} = ${toDecimals(exact, 2)}, so **${workers} workers** are needed.` },
      { text: `**(e) Exactness**\n2 × √(${share} × ${100 - share} ÷ ${num(looks)}) = ${short(error)} points. With about 95% confidence, nobody is at work for ${share}% ± ${short(error)} points of the time. For half this error, four times as many observations would be needed.` },
    ],
    guide: [
      step(1, `Minutes worked: ${num(x.working)}`),
      step(1, `Work in one article: ${each} seconds, split into ${short(hand)} by hand and ${short(machine)} by machine`),
      step(1, `Rating of the work by hand only: ${short(normal)} seconds`),
      step(1, `Allowance on the work by hand, and a standard time of ${standard} seconds`),
      step(1, `Standard hours of the month: ${num(need)}`),
      step(1, `Hours that a worker really comes, and ${workers} workers`),
      step(1, `Error of ${short(error)} points at about 95% confidence`),
    ],
    watch: [
      'The idle moments are taken off first. They are not part of the time of an article.',
      'Do not rate the machine, and give it no allowance.',
      'Absence makes the list of workers longer. Divide by the hours that a worker really comes.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [looks, idle, made, rating] = ['Observations', 'Of these, nobody at work', 'Articles made', 'Average rating of the work by hand'].map((l) => figure(s, l)) as [number, number, number, number];
  const [a, b] = (s.prompt.tables?.[0]?.rows[3]?.[1] ?? '').split(':').map(Number) as [number, number];
  const seconds = grab(s, /over (\d+) hours/) * 3600;
  const worked = seconds - (seconds / looks) * idle;
  const each = worked / made;
  const machine = (each / (a + b)) * b;
  const standard = Math.round((machine + (each - machine) * (rating / 100) * (1 + grab(s, /allowance is (\d+)%/) / 100)) * 1e6) / 1e6;
  const hours = (grab(s, /to make ([\d,]+)/) * standard) / 3600;
  const per = grab(s, /month has (\d+) days/) * 8 * (1 - grab(s, /absent for (\d+)%/) / 100);
  let workers = 1;
  while (workers * per < hours) workers += 1;
  return agrees(s, { worked: worked / 60, each, standard, hours, workers });
}

export const sampleUnit = unitsFor('T11')(3, 'Standard time from work sampling', 'Time of an article by hand and by machine, the hours of a month, the workers needed, and the error', { build, verify });
