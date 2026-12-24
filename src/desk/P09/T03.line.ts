/** T03.d1: a line of four stages: capacity on paper and in practice, its use, and one more machine at the bottleneck. */
import { lineCapacity, type Stage } from '@/engine/operations/capacity';
import type { Rng } from '@/generators/rng';
import { pickWorks } from '@/generators/T/T03.shared';
import type { DeskSheet } from '../types';
import { count, drawUntil, grab, percentCheck, plainCheck, printedColumn, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const w = pickWorks(rng);
  const got = drawUntil(() => {
    const stages = [0, 1, 2, 3].map((): Stage => ({ rate: 5 * rng.int(3, 12), machines: rng.int(1, 5) }));
    const { each, at, capacity } = lineCapacity(stages);
    const b = stages[at] as Stage;
    const more = capacity + b.rate;
    const next = Math.min(...each.filter((_, i) => i !== at));
    const slow = stages.map((s) => s.rate);
    if (new Set(each).size < 4 || Math.max(...each) > 2.5 * capacity || capacity < 40 || more <= next || next - capacity < 10 || slow.indexOf(Math.min(...slow)) === at) return null;
    const [hours, lost] = [rng.pick([16, 20, 24]), rng.pick([2, 4])];
    const [design, effective] = [capacity * hours, capacity * (hours - lost)];
    const output = (effective * rng.pick([75, 80, 85, 90, 95])) / 100;
    const c = rng.int(4, 25);
    const cost = 100 * rng.int(10, 90);
    const gain = (next - capacity) * (hours - lost) * c - cost;
    const [u, e] = [(100 * output) / design, (100 * output) / effective];
    return clean(output, u, e) && gain > 500 ? { stages, each, at, capacity, b, more, next, hours, lost, design, effective, output, c, cost, gain, u, e } : null;
  });
  if (!got) return null;
  const { stages, each, at, capacity, b, more, next, hours, lost, design, effective, output, c, cost, gain, u, e } = got;
  const name = (i: number) => w.stages[i] as string;
  const second = each.indexOf(next);
  const run = hours - lost;
  return {
    prompt: {
      text: `${w.firm} makes ${w.goods} on a line of four stages, one after the other. The table shows the machines of each stage. The works is open ${hours} hours a day. In ${lost} of these hours, the line stands still for set-ups, cleaning and maintenance. Yesterday it finished ${count(output)} units.\n\n(a) Find the bottleneck. State the design capacity and the effective capacity of the line for a day.\n(b) Work out utilisation and efficiency for yesterday.\n(c) The firm can hire one more machine of any stage for ${inr(cost)} a day. For which stage should it be, and how many units an hour can the line do then?\n(d) A unit gives a contribution of ${inr(c)}, and all units can be sold. By how much does the hired machine raise the profit of a day, if the line works at its effective capacity with and without it?`,
      tables: [{ head: ['Stage', 'Machines', 'Units an hour of one machine'], rows: stages.map((s, i) => [name(i), String(s.machines), String(s.rate)]) }],
    },
    conventions: ['Utilisation = output ÷ design capacity. Efficiency = output ÷ effective capacity.', 'All stages stand still in the same hours.'],
    checkpoints: [
      plainCheck('line', 'Units an hour of the whole line today', capacity, 'Machines × units an hour for each stage. Which stage does least?'),
      unitCheck('effective', 'Effective capacity of the line in a day', effective, 'Only the hours count in which the line can run.', (o) => (o.line ?? 0) * run),
      percentCheck('use', 'Utilisation yesterday', u, 'Compare with all hours in which the works is open.', (o) => (100 * output) / ((o.line ?? 0) * hours)),
      percentCheck('eff', 'Efficiency yesterday', e, 'Compare with the effective capacity.', (o) => (100 * output) / (o.effective ?? 1)),
      plainCheck('wider', 'Units an hour of the line with the hired machine', next, 'Look at all four stages again.'),
      rupeeCheck('gain', 'Extra profit a day', gain, 'Extra units of a day × contribution, less the hire.', (o) => ((o.wider ?? 0) - (o.line ?? 0)) * run * c - cost),
    ],
    answer: [
      {
        text: '**(a) Bottleneck and capacity**',
        tables: [{ caption: 'Capacity of the stages (units an hour)', head: ['Stage', 'Today', 'With one more machine at the bottleneck'], rows: stages.map((s, i) => [i === at ? `**${name(i)}**` : name(i), `${s.machines} × ${s.rate} = ${each[i]}`, i === at ? `${s.machines + 1} × ${s.rate} = ${more}` : String(each[i])]) }],
      },
      { text: `${name(at)} is the bottleneck, so the line does **${capacity} units an hour**.\nDesign capacity: ${capacity} × ${hours} = **${count(design)} units** a day.\nEffective capacity: ${capacity} × (${hours} − ${lost}) = **${count(effective)} units** a day.` },
      { text: `**(b) Use of capacity**\nUtilisation: ${count(output)} ÷ ${count(design)} = **${plain(u)}%**.\nEfficiency: ${count(output)} ÷ ${count(effective)} = **${plain(e)}%**.` },
      { text: `**(c) One more machine**\nOnly a machine for ${name(at).toLowerCase()} helps, as every other stage can already do more than the line needs. ${name(at)} rises to ${more} units an hour. Now ${name(second).toLowerCase()} is the slowest stage, and the line does **${next} units an hour**.` },
      { text: `**(d) Profit**\nExtra units: (${next} − ${capacity}) × ${run} hours = ${count((next - capacity) * run)} a day.\nExtra contribution: ${count((next - capacity) * run)} × ${inr(c)} = ${inr((next - capacity) * run * c)}.\nLess hire: ${inr(cost)}. **Extra profit: ${inr(gain)} a day.**` },
    ],
    guide: [
      step(1, 'Capacity of all four stages, machines counted'),
      step(1, `Bottleneck named, with design capacity of ${count(design)} and effective capacity of ${count(effective)} units a day`),
      step(1, `Utilisation of ${plain(u)}%, on design capacity`),
      step(1, `Efficiency of ${plain(e)}%, on effective capacity`),
      step(1, 'The machine goes to the bottleneck, with a reason'),
      step(1, `New bottleneck found: ${next} units an hour, and not ${more}`),
      step(1, `Extra contribution less hire: ${inr(gain)} a day`),
    ],
    watch: [
      'The stage with the slowest single machine need not be the bottleneck. Count the machines.',
      'After the bottleneck is widened, look for the new slowest stage before you count extra units.',
      `The hired machine adds ${b.rate} units an hour to its stage, but only ${next - capacity} to the line.`,
    ],
  };
}
const plain = (x: number) => String(Math.round(x * 100) / 100);

function verify(s: DeskSheet): boolean {
  const [m, r] = [printedColumn(s, 1), printedColumn(s, 2)];
  const each = m.map((x, i) => x * (r[i] as number));
  /** Output of the line in an hour with a given extra machine. */
  const line = (extra: number) => Math.min(...each.map((x, i) => x + (i === extra ? (r[i] as number) : 0)));
  const [open, lost, output, hire, c] = [grab(s, /open (\d+) hours/), grab(s, /In (\d) of these/), grab(s, /finished ([\d,]+) units/), grab(s, /for ₹ ([\d,]+) a day/), grab(s, /contribution of ₹ ([\d,]+)/)];
  const today = line(-1);
  const wider = Math.max(...each.map((_, i) => line(i)));
  return agrees(s, { line: today, effective: today * (open - lost), use: (100 * output) / (today * open), eff: (100 * output) / (today * (open - lost)), wider, gain: (wider - today) * (open - lost) * c - hire });
}

export const lineUnit = unitsFor('T03')(1, 'A line and its bottleneck', 'Design and effective capacity, utilisation, efficiency, and one hired machine at the right stage', { build, verify });
