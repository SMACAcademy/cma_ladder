/** K08.d2: four steps in a row. Units right the first time, the hidden factory in units and rupees, and the step to be improved. */
import { table } from '@/content/rich';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, answerText, at, patient, plain, rowsOf, total } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Yamini Garments', what: 'school uniforms', steps: ['Cutting', 'Sewing', 'Buttons', 'Pressing'] },
  { firm: 'Varuna Taps', what: 'water taps', steps: ['Casting', 'Turning', 'Plating', 'Assembly'] },
  { firm: 'Kasturi Notebooks', what: 'notebooks', steps: ['Printing', 'Folding', 'Binding', 'Trimming'] },
  { firm: 'Indrani Toys', what: 'wooden trains', steps: ['Sawing', 'Sanding', 'Painting', 'Assembly'] },
  { firm: 'Pinakini Tiles', what: 'roof tiles', steps: ['Mixing', 'Pressing', 'Drying', 'Firing'] },
  { firm: 'Hamsadhwani Speakers', what: 'speakers', steps: ['Winding', 'Gluing', 'Wiring', 'Closing'] },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const start = rng.pick([5_000, 8_000, 10_000, 12_000, 20_000]);
  let n = start;
  let soFar = 0;
  const rows = c.steps.map((name) => {
    const into = n;
    const again = Math.round((into * rng.pick([2, 3, 4, 5, 6, 8, 10])) / 1000) * 10;
    const lost = Math.round((into * rng.pick([0.5, 1, 1.5, 2, 3])) / 1000) * 10;
    n = into - lost;
    soFar += rng.step(20, 120, 10);
    const each = rng.step(10, 60, 5);
    const waste = again * each + lost * soFar;
    const help = Math.round((waste * rng.pick([0.1, 0.15, 0.2, 0.3, 0.4])) / 500) * 500;
    return { name, into, again, lost, each, soFar, waste, help, first: into - again - lost, gain: waste / 2 - help };
  });
  if (rows.some((r) => r.lost < 10 || r.again < 20 || r.help < 500 || !clean(r.gain)) || !clean(...rows.map((r) => r.waste))) return null;
  const product = rows.reduce((a, r) => a * (r.first / r.into), 1);
  const right = Math.round(start * product);
  const good = n;
  const hidden = good - right;
  const waste = total(rows.map((r) => r.waste));
  const byGain = [...rows].sort((a, b) => b.gain - a.gain);
  const [best, second] = [at(byGain, 0), at(byGain, 1)];
  const most = rows.reduce((a, r) => (r.again + r.lost > a.again + a.lost ? r : a));
  const tie = (f: (r: (typeof rows)[0]) => number) => new Set(rows.map(f)).size < rows.length;
  if (tie((r) => r.again + r.lost) || tie((r) => r.waste) || best.gain < 2_000 || best.gain - second.gain < 0.1 * best.gain) return null;
  const pc = (x: number) => `${(Math.round(x * 10_000) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}%`;
  const low = (x: string) => x.toLowerCase();
  return {
    prompt: {
      text: `${c.firm} makes ${c.what} in four steps. Last month, ${num(start)} units were started. Reworked units go on as good ones, scrapped units leave the line. The works manager reports: “${pc(good / start)} of our units were good at the end. There is little left to improve.”\n\nA green belt has found a better method for each step. It would halve both the reworked and the scrapped units of this step. As the green belt can look after one step only, the firm must choose **one** of the four.\n\n(a) How many of the ${num(start)} units can be expected to pass all four steps right the first time? Compare this with the good units at the end.\n(b) What do rework and scrap cost in a month, for each step and in all?\n(c) What would the better method gain in a month at each step?\n(d) Answer the works manager and advise the firm. What must be watched after the change?`,
      tables: [
        table(['Step', 'Units that came in', 'Reworked', 'Scrapped'], rows.map((r) => [r.name, num(r.into), num(r.again), num(r.lost)])),
        table(['Step', 'Rework of a unit', 'Cost of a unit up to and with this step', 'Better method, a month'], rows.map((r) => [r.name, inr(r.each), inr(r.soFar), inr(r.help)])),
      ],
    },
    conventions: [
      'A unit that was reworked in one step is as likely as any other to be right in the next. Round to whole units at the end only.',
      'A scrapped unit is lost with its cost up to and with this step. It has no scrap value. All costs of the table are money that would be saved.',
      'Ignore that a unit saved at one step may still fail at a later one.',
    ],
    checkpoints: [
      plain('right', 'Units expected to be right the first time in all four steps', right, 'Share right the first time for each step. Then multiply the four shares.', undefined, Math.max(1, Math.round(right * 0.001))),
      plain('good', 'Good units at the end', good, 'Take off what was scrapped in the last step, too.'),
      plain('hidden', 'Good units that needed rework on the way', hidden, 'Good at the end, but not right the first time.', (own) => (own.good ?? 0) - (own.right ?? 0), Math.max(1, Math.floor(Math.min(right * 0.001, hidden * 0.009)))),
      amount('waste', 'Rework and scrap of all steps in a month', waste, 'Scrapped units are lost with all their cost so far.'),
      amount('gain', 'Best step: gain in a month', best.gain, 'Half of the cost of this step, less the cost of the method.'),
      amount('left', 'Rework and scrap of all steps after the change', waste - best.waste / 2, 'Only one step changes, and only half of its cost goes.', (own) => (own.waste ?? 0) - ((own.gain ?? 0) + best.help)),
    ],
    answer: [
      {
        text: '**(a) Right the first time**',
        tables: [{ caption: 'Share right the first time', head: ['Step', 'Right the first time', 'Came in', 'Share'], rows: rows.map((r) => [r.name, num(r.first), num(r.into), pc(r.first / r.into)]) }],
      },
      { text: `${rows.map((r) => pc(r.first / r.into)).join(' × ')} = ${pc(product)} of ${num(start)}: about **${num(right)}** units.\nGood at the end: ${num(start)} − ${rows.map((r) => num(r.lost)).join(' − ')} = **${num(good)}**. So about ${num(hidden)} of the good units needed rework at least once.` },
      {
        text: '**(b) Cost of rework and scrap**',
        tables: [{ caption: 'Cost in a month (₹)', head: ['Step', 'Rework', 'Scrap', 'Sum'], rows: [...rows.map((r) => [r.name, num(r.again * r.each), num(r.lost * r.soFar), num(r.waste)]), ['All steps', num(total(rows.map((r) => r.again * r.each))), num(total(rows.map((r) => r.lost * r.soFar))), num(waste)]] }],
      },
      {
        text: '**(c) Gain from the better method**',
        tables: [{ caption: 'Gain in a month (₹)', head: ['Step', 'Half of the cost', 'Method', 'Gain'], rows: rows.map((r) => [r.name, num(r.waste / 2), num(r.help), r.gain < 0 ? `−${num(-r.gain)}` : r.gain === 0 ? 'Nil' : num(r.gain)]) }],
      },
      {
        text: [
          '**(d) Advice**',
          `**To the works manager:** the last count is right, but it hides the rework. About ${num(hidden)} good units were made with extra work, and rework and scrap cost ${inr(waste)} in the month. This is the hidden factory.`,
          `**Improve ${low(best.name)}.** The gain is ${inr(best.gain)} a month, ${inr(best.gain - second.gain)} more than at the next best step, ${low(second.name)}. Rework and scrap of all steps fall to ${inr(waste - best.waste / 2)}.`,
          most === best ? `${most.name} also has the most units reworked or scrapped. This alone would not settle the matter, as a unit costs more the later it is lost.` : `${most.name} has the most units reworked or scrapped. But the number does not decide: it matters what each unit costs and what the method costs.`,
          `**After the change:** a count of rework and scrap at each step, not only at the end; a written standard for the new method; somebody at the step who answers for it. The next steps must be watched, too, so that no defect is merely passed on.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Share right the first time for each of the four steps'),
      step(1, `Shares multiplied: about ${num(right)} units, against ${num(good)} good at the end`),
      step(1, 'Rework of each step at its own cost, scrap at the cost so far'),
      step(1, `Cost of all steps: ${inr(waste)} a month`),
      step(1, `Gains of the four steps, with ${inr(best.gain)} as the best`),
      step(1, `Advice for ${low(best.name)}, and an answer to the works manager`),
      step(1, 'The hidden factory explained, and what is watched after the change'),
    ],
    watch: [
      'Do not take the average of the four shares. A unit must pass all steps.',
      'A reworked unit counts as good at the end, but not as right the first time.',
      'The later a unit is scrapped, the more cost is lost with it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [counts, money] = [rowsOf(s, 0), rowsOf(s, 1)];
  const start = at(at(counts, 0), 0);
  let share = 1;
  const x = counts.map(([into, again, lost], i) => {
    const [each, soFar, help] = at(money, i) as [number, number, number];
    share *= 1 - ((again ?? 0) + (lost ?? 0)) / (into ?? 1);
    const waste = (again ?? 0) * each + (lost ?? 0) * soFar;
    return { waste, gain: 0.5 * waste - help, lost: lost ?? 0 };
  });
  const k = x.reduce((a, r, i) => (r.gain > at(x, a).gain ? i : a), 0);
  const [right, good, waste] = [Math.round(start * share), start - total(x.map((r) => r.lost)), total(x.map((r) => r.waste))];
  return answerText(s).includes(`**Improve ${String(s.prompt.tables?.[0]?.rows[k]?.[0]).toLowerCase()}.**`)
    && agrees(s, { right, good, hidden: good - right, waste, gain: at(x, k).gain, left: waste - at(x, k).waste / 2 });
}

export const stepsUnit = unitsFor('K08')(2, 'What the last count hides', 'Units right the first time through four steps, the cost of rework and scrap, and the step to be improved', { build: patient(build, 800), verify });
