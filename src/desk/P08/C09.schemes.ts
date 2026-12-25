/** C09.d2: three workers under three task schemes: Taylor, Merrick and Gantt. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C09');
const PIECES = ['brackets', 'hinges', 'gear covers', 'bush rings', 'switch plates', 'pump seals'] as const;
const TEAMS = [['Anil', 'Bhavna', 'Charu'], ['Deepak', 'Esha', 'Farida'], ['Girish', 'Harpreet', 'Irfan'], ['Jaya', 'Kiran', 'Latha'], ['Manoj', 'Neelam', 'Omkar']] as const;
const HOURS = 40;

function build(rng: Rng): DeskSheet | null {
  const [firm, piece, team] = [pickFirm(rng), rng.pick(PIECES), rng.pick(TEAMS)];
  const perHour = rng.pick([5, 10, 15, 20]);
  const rate = rng.pick([4, 5, 6, 8, 10, 12]);
  const wage = perHour * rate;
  if (wage < 60 || wage > 180) return null;
  const standard = HOURS * perHour;
  // One worker well below 83 1/3%, one between that and the standard, one above it.
  const outputs = [rng.int(68, 80), rng.int(86, 97), rng.int(104, 125)].map((p) => Math.round((standard * p) / 1000) * 10) as [number, number, number];
  const level = outputs.map((o) => (100 * o) / standard) as [number, number, number];
  if (level[0] > 82 || level[1] < 85 || level[1] >= 99 || level[2] <= 101) return null;
  const order = rng.shuffle([0, 1, 2]);
  const people = order.map((k, i) => ({ name: team[i] as string, output: outputs[k] as number, level: level[k] as number }));
  const pay = (f: (p: { output: number; level: number }) => number) => people.map((p) => Math.round(f(p)));
  const taylor = pay((p) => (p.output * rate * (p.level < 100 ? 80 : 120)) / 100);
  const merrick = pay((p) => (p.output * rate * (p.level > 100 ? 120 : p.level > 250 / 3 ? 110 : 100)) / 100);
  const gantt = pay((p) => (p.level < 100 ? HOURS * wage : (p.output * rate * 120) / 100));
  const sum = (xs: readonly number[]) => xs.reduce((x, y) => x + y, 0);
  const totals = [sum(taylor), sum(merrick), sum(gantt)] as [number, number, number];
  const names = ['Taylor', 'Merrick', 'Gantt'] as const;
  const [low, high] = [Math.min(...totals), Math.max(...totals)];
  if (!clean(...totals, high - low) || high - low < 100 || new Set(totals).size < 3) return null;
  const [cheap, dear] = [names[totals.indexOf(low)], names[totals.indexOf(high)]];
  const slow = people.find((p) => p.level < 250 / 3) as (typeof people)[number];
  const at = people.indexOf(slow);
  const made = sum(outputs);
  const [fast] = people.filter((p) => p.level > 100) as [(typeof people)[number]];

  return {
    prompt: {
      text: `${firm} pays a time wage at present and wants to link pay to output. In a trial week of ${HOURS} hours three workers made these numbers of ${piece}.\n\nPrepare a statement that shows:\n(a) the normal piece rate and the efficiency of each worker,\n(b) the earnings of each worker under the schemes of Taylor, Merrick and Gantt, and\n(c) by how much the dearest scheme costs the firm more than the cheapest. State which scheme is hardest on the slowest worker.`,
      tables: [
        { head: ['Worker', 'Output in the week (pieces)'], rows: people.map((p) => [p.name, num(p.output)]) },
        { head: ['Particulars', 'Details'], rows: [['Standard output an hour (pieces)', num(perHour)], ['Time wage an hour', inr(wage)]] },
      ],
    },
    conventions: [
      'Normal piece rate = time wage an hour ÷ standard output an hour.',
      'Taylor: 80% of the normal piece rate below the standard, 120% at or above it.',
      'Merrick: the normal piece rate up to 83⅓% of the standard, 110% of it up to 100%, and 120% above.',
      'Gantt: the time wage below the standard, and 120% of the normal piece rate on the whole output at or above it.',
    ],
    checkpoints: [
      { id: 'piece', label: 'Normal piece rate', unit: 'rupees', value: rate, tolerance: 0, look: 'Divide the time wage of an hour by the standard output of an hour.' },
      {
        id: 'taylor', label: 'Total pay of the three under Taylor', unit: 'rupees', value: totals[0], tolerance: 1,
        look: 'Two workers are below the standard and get 80%. One is above it and gets 120%.',
        fromOwn: (own) => (own.piece ?? 0) * sum(people.map((p) => p.output * (p.level < 100 ? 0.8 : 1.2))),
      },
      {
        id: 'merrick', label: 'Total pay of the three under Merrick', unit: 'rupees', value: totals[1], tolerance: 1,
        look: 'Each worker falls in another step: 100%, 110% and 120%.',
        fromOwn: (own) => (own.piece ?? 0) * sum(people.map((p) => p.output * (p.level > 100 ? 1.2 : p.level > 250 / 3 ? 1.1 : 1))),
      },
      {
        id: 'gantt', label: 'Total pay of the three under Gantt', unit: 'rupees', value: totals[2], tolerance: 1,
        look: `Two workers get the time wage for ${HOURS} hours. Only one is paid by the piece.`,
        fromOwn: (own) => 2 * HOURS * wage + (own.piece ?? 0) * 1.2 * fast.output,
      },
      {
        id: 'gap', label: 'Extra cost of the dearest scheme over the cheapest', unit: 'rupees', value: high - low, tolerance: 1,
        look: 'Compare the three totals.',
        fromOwn: (own) => Math.max(own.taylor ?? 0, own.merrick ?? 0, own.gantt ?? 0) - Math.min(own.taylor ?? 0, own.merrick ?? 0, own.gantt ?? 0),
      },
    ],
    answer: [
      {
        text: `**(a) Piece rate and efficiency**\nNormal piece rate = ${inr(wage)} ÷ ${perHour} = ${inr(rate)}. Standard for the week = ${HOURS} × ${perHour} = ${num(standard)} pieces.`,
        tables: [{ head: ['Worker', 'Output ÷ standard', 'Efficiency'], rows: people.map((p) => [p.name, `${num(p.output)} ÷ ${num(standard)}`, `${toDecimals(p.level, 1)}%`]) }],
      },
      {
        text: '**(b) Earnings for the week**',
        tables: [
          {
            head: ['Worker', 'Taylor (₹)', 'Merrick (₹)', 'Gantt (₹)'],
            rows: [
              ...people.map((p, i) => [
                p.name,
                `${p.level < 100 ? '80' : '120'}%: ${num(taylor[i] as number)}`,
                `${p.level > 100 ? '120' : p.level > 250 / 3 ? '110' : '100'}%: ${num(merrick[i] as number)}`,
                `${p.level < 100 ? 'Time wage' : '120%'}: ${num(gantt[i] as number)}`,
              ]),
              ['**Total**', ...totals.map((t) => `**${num(t)}**`)],
            ],
          },
        ],
      },
      {
        text: `**(c) Comparison**\n${dear} costs ${inr(high)} and ${cheap} ${inr(low)}, a difference of **${inr(high - low)}** for the same ${num(made)} pieces.\nTaylor is hardest on the slowest worker, ${slow.name}, who gets only ${inr(taylor[at] as number)}. Merrick pays the normal piece rate, ${inr(merrick[at] as number)}, and Gantt the full time wage of ${inr(HOURS * wage)}.`,
      },
    ],
    guide: [
      step(0.5, `Normal piece rate of ${inr(rate)}`),
      step(1, `Efficiency of each worker against a standard of ${num(standard)} pieces`),
      step(1, `Taylor: ${inr(totals[0])} in all, with 80% and 120% rates`),
      step(1, 'Merrick: the right one of three steps chosen for each worker'),
      step(0.5, `Merrick: ${inr(totals[1])} in all`),
      step(1, `Gantt: time wage of ${inr(HOURS * wage)} for the two below the standard`),
      step(0.5, `Gantt: ${inr(totals[2])} in all`),
      step(0.5, `Difference of ${inr(high - low)} between ${dear} and ${cheap}`),
      step(1, `Taylor named as hardest on ${slow.name}, with the reason`),
    ],
    watch: [
      'Work out the efficiency first. Every scheme starts from it.',
      'The rate that applies is paid on the **whole** output, not only on the pieces above the standard.',
      'Under Gantt a worker below the standard gets the time wage. Do not pay by the piece there.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const perHour = figure(s, 'Standard output an hour (pieces)');
  const wage = figure(s, 'Time wage an hour');
  const [std, rate] = [perHour * 40, wage / perHour];
  const out = (s.prompt.tables?.[0]?.rows ?? []).map((r) => figure(s, r[0] ?? ''));
  const slowest = Math.min(...out);
  const fastest = Math.max(...out);
  const middle = out.reduce((x, y) => x + y, 0) - slowest - fastest;
  // The question promises one worker in each band.
  if (!(slowest * 6 < std * 5 && middle * 6 > std * 5 && middle < std && fastest > std)) return false;
  const totals = { taylor: (rate * (4 * (slowest + middle) + 6 * fastest)) / 5, merrick: (rate * (10 * slowest + 11 * middle + 12 * fastest)) / 10, gantt: 80 * wage + (6 * rate * fastest) / 5 };
  const all = Object.values(totals);
  return agrees(s, { piece: rate, ...totals, gap: Math.max(...all) - Math.min(...all) });
}

export const schemesUnit = unitOf(2, 'Three workers under Taylor, Merrick and Gantt', 'A comparative statement of earnings under three task schemes', { build, verify });
