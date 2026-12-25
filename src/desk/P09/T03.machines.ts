/** T03.d2: machine hours for three products with set-ups, the number of machines with a cushion, and what shorter set-ups save. */
import { machinesNeeded } from '@/engine/operations/capacity';
import type { Rng } from '@/generators/rng';
import { machines, pickWorks } from '@/generators/T/T03.shared';
import type { DeskSheet } from '../types';
import { add, count, dec, drawUntil, grab, plainCheck, rupeeCheck } from './T02.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const NAMES = ['P', 'Q', 'R'];
const up = (x: number) => Math.ceil(x - 1e-9);

function build(rng: Rng): DeskSheet | null {
  const w = pickWorks(rng);
  const got = drawUntil(() => {
    const [hours, c] = [200 * rng.int(10, 20), rng.pick([10, 15, 20, 25])];
    const jobs = NAMES.map(() => {
      const batch = 100 * rng.int(1, 5);
      return { batch, demand: batch * 10 * rng.int(6, 24), minutes: rng.pick([6, 9, 12, 15, 18, 24]), setUp: 2 * rng.int(2, 7) };
    });
    const list = jobs.map((j) => ({ ...j, hours: j.minutes / 60 }));
    const now = machinesNeeded(list, hours, c / 100);
    const then = machinesNeeded(list.map((j) => ({ ...j, setUp: j.setUp / 2 })), hours, c / 100);
    const work = jobs.map((j) => (j.demand * j.minutes) / 60);
    const setUps = jobs.map((j) => (j.demand / j.batch) * j.setUp);
    // Clear of a whole number, and far enough up that an error of a tenth in the hours changes the number of machines.
    const off = (x: number) => { const f = x - Math.floor(x); return f > 0.06 && f < 0.94 && up(x * 1.1) > up(x); };
    const own = now.machines - rng.int(2, 3);
    if (!clean(...work, ...setUps, now.perMachine) || !off(now.exact) || !off(then.exact) || now.machines - then.machines < 1 || own < 3 || now.machines > 16 || own >= then.machines || new Set(jobs.map((j) => j.minutes)).size < 3) return null;
    return { hours, c, jobs, now, then, work, setUps, own };
  });
  if (!got) return null;
  const { hours, c, jobs, now, then, work, setUps, own } = got;
  const price = 10_000 * rng.int(18, 45);
  const fewer = now.machines - then.machines;
  const programme = 5000 * Math.round((price * fewer * rng.pick([0.4, 0.55, 0.7])) / 5000);
  const saving = price * fewer - programme;
  const total = add(work) + add(setUps);
  const after = add(work) + add(setUps) / 2;
  return {
    prompt: {
      text: `${w.firm} makes three products on machines of one kind. The table gives next year’s plan. A machine can work ${count(hours)} hours a year. The firm wants a capacity cushion of ${c}% and owns ${own} machines today. Another machine costs ${inr(price)} a year, with rent, care and interest.\n\n(a) How many machine hours does the plan need?\n(b) How many machines are needed, and how large is the capacity gap?\n(c) A training programme for ${inr(programme)} a year would cut the time of each set-up to half. How many machines are needed then?\n(d) What does the firm save in a year by the programme, compared with buying machines for the gap in (b)?`,
      tables: [
        {
          head: ['Plan for next year', ...NAMES.map((n) => `Product ${n}`)],
          rows: [
            ['Demand (units)', ...jobs.map((j) => count(j.demand))],
            ['Machine time for a unit (minutes)', ...jobs.map((j) => String(j.minutes))],
            ['Units in a batch', ...jobs.map((j) => count(j.batch))],
            ['Set-up of a batch (hours)', ...jobs.map((j) => String(j.setUp))],
          ],
        },
      ],
    },
    conventions: ['The cushion is the share of the hours of a machine that is kept free.', 'Machines are bought whole.'],
    checkpoints: [
      plainCheck('hours', 'Machine hours needed for the plan', total, 'Time for the units and time for the set-ups. How many batches does each product have?'),
      plainCheck('need', 'Number of machines needed', now.machines, 'Divide by the hours that may be planned on a machine, and round up.', (o) => up((o.hours ?? 0) / now.perMachine)),
      plainCheck('gap', 'Capacity gap, in machines', now.machines - own, 'Machines needed less machines owned.', (o) => (o.need ?? 0) - own),
      plainCheck('after', 'Machine hours needed after the programme', after, 'Only the set-ups get shorter. The time for the units stays.', (o) => (o.hours ?? 0) - add(setUps) / 2),
      plainCheck('then', 'Number of machines needed after the programme', then.machines, 'The same division as before, with the new hours.', (o) => up((o.after ?? 0) / now.perMachine)),
      rupeeCheck('save', 'Saving in a year by the programme', saving, 'Machines that need not be bought × cost of a machine, less the programme.', (o) => ((o.need ?? 0) - (o.then ?? 0)) * price - programme),
    ],
    answer: [
      {
        text: '**(a) Machine hours**',
        tables: [
          {
            caption: 'Hours for units and for set-ups',
            head: ['Product', 'Units: demand × minutes ÷ 60', 'Batches', 'Set-ups: batches × hours', 'Together'],
            rows: [...jobs.map((j, i) => [NAMES[i] as string, `${count(j.demand)} × ${j.minutes} ÷ 60 = ${count(work[i] as number)}`, count(j.demand / j.batch), `${count(j.demand / j.batch)} × ${j.setUp} = ${count(setUps[i] as number)}`, count((work[i] as number) + (setUps[i] as number))]), ['**Total**', `**${count(add(work))}**`, '', `**${count(add(setUps))}**`, `**${count(total)}**`]],
          },
        ],
      },
      { text: `**(b) Machines and gap**\nHours that may be planned on a machine: ${count(hours)} × ${100 - c}% = ${count(now.perMachine)}.\n${count(total)} ÷ ${count(now.perMachine)} = ${dec(now.exact)}, rounded up to **${machines(now.machines)}**.\nCapacity gap: ${now.machines} − ${own} = **${machines(now.machines - own)}**.` },
      { text: `**(c) With shorter set-ups**\nSet-ups: ${count(add(setUps))} ÷ 2 = ${count(add(setUps) / 2)} hours. Hours needed: ${count(add(work))} + ${count(add(setUps) / 2)} = **${count(after)}**.\n${count(after)} ÷ ${count(now.perMachine)} = ${dec(then.exact)}, rounded up to **${machines(then.machines)}**.` },
      { text: `**(d) Saving**\nMachines that need not be bought: ${now.machines} − ${then.machines} = ${fewer}. They would cost ${fewer} × ${inr(price)} = ${inr(fewer * price)} a year.\nLess programme: ${inr(programme)}. **Saving: ${inr(saving)} a year.** The firm still has to buy ${machines(then.machines - own)}.` },
    ],
    guide: [
      step(1, `Hours for the units: ${count(add(work))}`),
      step(1, `Set-ups from the number of batches: ${count(add(setUps))} hours`),
      step(1, `Hours that may be planned on a machine: ${count(now.perMachine)}`),
      step(1, `${machines(now.machines)} needed, rounded up`),
      step(1, `Capacity gap of ${now.machines - own}`),
      step(1, `New hours of ${count(after)}, and ${machines(then.machines)}`),
      step(1, `Saving of ${inr(saving)}, after the cost of the programme`),
    ],
    watch: [
      'The number of set-ups is the number of batches, not the number of units.',
      `Dividing by ${count(hours)} leaves the cushion out.`,
      'Halving the set-ups does not halve the work. The time for the units stays as it is.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/,/g, ''))));
  const [d, t, b, u] = rows as [number[], number[], number[], number[]];
  const per = (grab(s, /can work ([\d,]+) hours/) * (100 - grab(s, /cushion of (\d+)%/))) / 100;
  const hours = (share: number) => [0, 1, 2].reduce((x, i) => x + (d[i] as number) * ((t[i] as number) / 60 + (share * (u[i] as number)) / (b[i] as number)), 0);
  const count2 = (h: number) => { let m = 0; while (m * per < h - 1e-6) m++; return m; };
  const [need, then] = [count2(hours(1)), count2(hours(0.5))];
  return agrees(s, { hours: hours(1), need, gap: need - grab(s, /owns (\d+) machines/), after: hours(0.5), then, save: (need - then) * grab(s, /costs ₹ ([\d,]+) a year/) - grab(s, /programme for ₹ ([\d,]+) a year/) });
}

export const machinesUnit = unitsFor('T03')(2, 'How many machines, with set-ups and a cushion', 'Machine hours of three products, machines needed, the capacity gap, and what shorter set-ups save', { build, verify });
