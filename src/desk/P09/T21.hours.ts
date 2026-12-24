/** T21.d2: the hours of a month: worked hours, performance, use of all hours, and what less idle time would bring. */
import type { Rng } from '@/generators/rng';
import { short, wholeNumber } from '@/generators/T/T28.shared';
import { pickMaker } from '@/generators/T/T21.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { grab, plainCheck, rupeeCheck } from './T16.kit';

interface Month {
  workers: number;
  days: number;
  absent: number;
  idle: number;
  each: number;
  made: number;
}
const hours = (m: Month) => {
  const all = m.workers * m.days * 8;
  const present = all - 8 * m.absent;
  return { all, present, worked: present - m.idle, standard: m.made * m.each };
};
/** A month in which the performance and the use of all hours are whole per cents. */
function month(rng: Rng): Month | null {
  for (let i = 0; i < 4000; i++) {
    const m: Month = { workers: rng.int(10, 40), days: 25, absent: rng.int(10, 60), idle: 20 * rng.int(5, 40), each: rng.pick([0.5, 1, 2, 2.5, 4]), made: 0 };
    const { all, worked } = hours(m);
    const perf = rng.int(82, 108);
    const made = (worked * perf) / 100 / m.each;
    if (perf === 100 || worked < 0.75 * all || worked > 0.93 * all || !wholeNumber(made) || !wholeNumber((made * m.each * 100) / all)) continue;
    // Half of the idle hours, worked at the same performance.
    if (!wholeNumber((m.idle * perf) / 200 / m.each)) continue;
    return { ...m, made: Math.round(made) };
  }
  return null;
}

function build(rng: Rng): DeskSheet | null {
  const x = pickMaker(rng);
  const m = month(rng);
  if (m === null) return null;
  const { all, present, worked, standard } = hours(m);
  const perf = Math.round((100 * standard) / worked);
  const use = Math.round((100 * standard) / all);
  const more = Math.round((m.idle * perf) / 200 / m.each);
  const gain = 10 * rng.int(Math.ceil(m.each * 6), Math.ceil(m.each * 6) + 12);
  const cost = 500 * Math.round((more * gain * (rng.bool() ? 0.4 + 0.4 * rng.next() : 1.15 + 0.3 * rng.next())) / 500);
  const net = more * gain - cost;
  if (cost < 1000 || Math.abs(net) < 0.05 * cost) return null;
  const pays = net > 0;
  const lost = [8 * m.absent, m.idle] as const;
  return {
    prompt: {
      text: `${x.firm} employs ${m.workers} workers for ${m.days} days of 8 hours in a month. In March, ${m.absent} working days were lost by absence, and the workers present stood idle for ${num(m.idle)} hours in all, mostly because material came late. They made ${num(m.made)} ${x.many}. The standard time for one ${x.one} is ${short(m.each)} ${m.each === 1 ? 'hour' : 'hours'}.\n\n(a) How many hours were employed, and how many were really worked?\n(b) Find the performance in the hours worked, and the standard hours of output as a percentage of all hours employed.\n(c) A second person in the store would cut the idle hours by half and cost ${inr(cost)} a month. Each further ${x.one} can be sold and brings a contribution of ${inr(gain)}. How many more ${x.many} could be made at the same performance, and does the plan pay?\n(d) The head of the firm wants to “make people work faster”. Use your figures to say where the larger loss lies.`,
    },
    conventions: ['Workers are paid for all hours employed, so wages do not change with the plan.', 'The contribution is given after the cost of material.'],
    checkpoints: [
      plainCheck('worked', 'Hours really worked', worked, 'All hours less absence and less idle time.'),
      plainCheck('perf', 'Performance in the hours worked (%)', perf, 'Standard hours of the output ÷ hours worked.', (o) => (100 * standard) / (o.worked ?? 1)),
      plainCheck('use', 'Output as a percentage of all hours employed (%)', use, 'Now all hours stand below the line.'),
      plainCheck('more', `Additional ${x.many} (number)`, more, `Hours gained × performance ÷ standard time.`, (o) => (m.idle * (o.perf ?? 0)) / 200 / m.each),
      rupeeCheck('net', 'Gain or loss from the plan in a month (amount)', Math.abs(net), 'Contribution of the additional output against the cost of the second person.', (o) => Math.abs((o.more ?? 0) * gain - cost), 1),
    ],
    answer: [
      { text: `**(a) Hours**\nEmployed: ${m.workers} × ${m.days} × 8 = **${num(all)}**.\nPresent: ${num(all)} − ${m.absent} × 8 = ${num(present)}.\nReally worked: ${num(present)} − ${num(m.idle)} = **${num(worked)}**.` },
      { text: `**(b) Two rates**\nStandard hours of the output: ${num(m.made)} × ${short(m.each)} = ${num(standard)}.\nPerformance: ${num(standard)} ÷ ${num(worked)} = **${perf}%**.\nOf all hours employed: ${num(standard)} ÷ ${num(all)} = **${use}%**.` },
      { text: `**(c) The second person in the store**\nHours gained: ${num(m.idle)} ÷ 2 = ${num(m.idle / 2)}.\nAdditional output: ${num(m.idle / 2)} × ${perf}% ÷ ${short(m.each)} = **${num(more)} ${x.many}**.\nContribution: ${num(more)} × ${inr(gain)} = ${inr(more * gain)}. Cost: ${inr(cost)}.\nThe plan **${pays ? `pays and brings ${inr(net)} a month` : `does not pay. It would lose ${inr(-net)} a month`}**.` },
      { text: `**(d) Where the loss lies**\nWhile they work, people reach ${perf}% of the standard. ${perf > 100 ? 'So they are already faster than the standard.' : `So ${num(worked - standard)} hours are lost by slow work.`} In addition, ${num(lost[0] + lost[1])} of ${num(all)} hours were not worked at all: ${num(lost[0])} by absence and ${num(lost[1])} by waiting. ${lost[0] + lost[1] > worked - standard ? 'This is the larger loss. Better supply and less absence bring more than a faster pace.' : 'Here the pace is the larger loss. The firm should ask for its reasons, such as tools, training or poor material, before it asks for speed. The lost hours deserve a look as well.'}` },
    ],
    guide: [
      step(1, `${num(all)} hours employed`),
      step(1, `${num(worked)} hours really worked`),
      step(1, `Performance of ${perf}%`),
      step(1, `${use}% of all hours employed`),
      step(1, `${num(more)} additional ${x.many}`),
      step(1, `${pays ? 'Gain' : 'Loss'} of ${inr(Math.abs(net))} from the plan`),
      step(1, 'Lost hours compared with the loss by pace'),
    ],
    watch: [
      'Absence is given in days. Turn it into hours first.',
      'Performance is judged on worked hours. The use of paid time is judged on all hours.',
      'The hours gained are worked at the present performance, not at 100%.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const all = grab(s, /employs (\d+)/) * grab(s, /for (\d+) days/) * 8;
  const idle = grab(s, /idle for ([\d,]+)/);
  const each = grab(s, /for one [a-z]+ is ([\d.]+)/);
  const worked = all - 8 * grab(s, /March, (\d+) working/) - idle;
  const std = grab(s, /They made ([\d,]+)/) * each;
  const [cost, gain] = [grab(s, /cost ₹ ([\d,]+) a month/), grab(s, /contribution of ₹ ([\d,]+)/)];
  const more = ((idle / 2) * (std / worked)) / each;
  const net = more * gain - cost;
  return (s.answer[2]?.text.includes(net > 0 ? '**pays and brings' : '**does not pay') ?? false)
    && agrees(s, { worked, perf: Math.round((100 * std) / worked), use: Math.round((100 * std) / all), more: Math.round(more), net: Math.round(Math.abs(net)) });
}

export const hoursUnit = unitsFor('T21')(2, 'Where the hours of a month go', 'Worked hours, performance, the use of all paid hours, and whether less waiting pays', { build, verify });
