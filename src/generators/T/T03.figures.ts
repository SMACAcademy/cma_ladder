/**
 * T03 figure templates: use of capacity, lines with a bottleneck, scrap along a line, the number of machines, cushions,
 * shortages while capacity lags, and expansion with steps in fixed cost. Each `check` takes another route than the build.
 */
import { table } from '@/content/rich';
import { inputFor, lineCapacity, machinesNeeded, shortages, steppedBreakEven, type Stage } from '@/engine/operations/capacity';
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, readNumber, rupees, sum } from '../C/costing.shared';
import { UNITS, column, dec, distinct, drawUntil, machines, pickDearWorks, pickWorks, plus, roundUp, twoMarks, whole, type Works } from './T03.shared';

const at = <T>(xs: readonly T[], i: number): T => xs.at(i) as T;

// ---------------------------------------------------------------- c1, c2: how much, and how well used

const effectiveWeek = figureTemplate({
  id: 'T03.effective-capacity-of-a-week',
  conceptId: 'c1',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const w = pickWorks(rng);
    const [m, shifts, days, lost, repair, rate] = [rng.int(3, 8), rng.int(2, 3), rng.int(5, 6), rng.int(1, 2), rng.int(2, 6), 5 * rng.int(2, 9)];
    const per = days * shifts * (8 - lost) - repair;
    return {
      text: `${w.firm} makes ${w.goods} on ${m} like machines. It works ${days} days a week in ${shifts} shifts of 8 hours. In each shift, a machine stands for ${lost === 1 ? '1 hour' : `${lost} hours`} for cleaning and changing tools. Each machine also needs ${repair} hours of maintenance a week in working time. A running machine makes ${rate} units an hour. What is the **effective capacity** of the works in a week?`,
      hints: ['Work out the running hours of one machine in a week first.'],
      working: [
        { title: 'Running hours of a machine', text: `${days} × ${shifts} × (8 − ${lost}) − ${repair} = ${per}` },
        { title: 'All machines', text: `${m} × ${per} = ${count(m * per)} hours` },
        { title: 'Output', text: `${count(m * per)} × ${rate} = ${count(m * per * rate)} units` },
      ],
      explanation: `Effective capacity allows for the time that is lost as a matter of course. ${count(m * per)} machine hours remain, enough for ${count(m * per * rate)} units.`,
      answer: m * per * rate,
      errors: [
        err((m * (per + repair) - repair) * rate, 'Took off the maintenance of one machine only.', `Each of the ${m} machines needs these hours.`, true),
        err(m * days * shifts * 8 * rate, 'Made no allowance for lost time.', 'That is the design capacity.'),
        err(m * (days * (shifts * 8 - lost) - repair) * rate, 'Took off the cleaning time once a day.', `It is lost in each of the ${shifts} shifts.`),
        err(m * (days * (shifts * (8 - lost) - repair)) * rate, 'Took off the maintenance every day.', 'These hours are needed once a week.'),
        err(m * (per - repair) * rate, 'Took off the maintenance twice.', 'It is needed once a week for each machine.'),
      ],
    };
  },
  check: (q) => {
    const g = (re: RegExp) => grab(q, re);
    const running = g(/works (\d) days/) * g(/in (\d) shifts/) * (8 - g(/stands for (\d) hour/));
    return g(/on (\d) like/) * (running - g(/needs (\d) hours/)) * g(/makes (\d+) units/);
  },
});

interface Use { firm: Works; design: number; effective: number; actual: number }
const pickUse = (rng: Rng): Use | null => {
  const design = 100 * rng.int(8, 40);
  const effective = (design * 5 * rng.int(14, 18)) / 100;
  const actual = (design * rng.int(52, 80)) / 100;
  return whole(effective, actual) && actual < effective * 0.96 ? { firm: pickWorks(rng), design, effective, actual } : null;
};
const dayTable = (u: Use) => table(['Capacity and output in a day', 'Units'], [['Design capacity', count(u.design)], ['Effective capacity', count(u.effective)], ['Actual output', count(u.actual)]]);

const utilisation = figureTemplate({
  id: 'T03.utilisation',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const u = drawUntil(() => pickUse(rng));
    if (!u) return null;
    const answer = (100 * u.actual) / u.design;
    return {
      text: `The table shows a day at the works of ${u.firm.firm}, which make ${u.firm.goods}. What is the **utilisation** of capacity?`,
      tables: [dayTable(u)],
      conventions: ['Utilisation compares the output with the design capacity.'],
      hints: ['Which of the three figures is the works as designed, without any allowance?'],
      working: [{ title: 'Utilisation', text: `${count(u.actual)} ÷ ${count(u.design)} = ${dec(answer)}%` }],
      explanation: `Utilisation = actual output ÷ design capacity = ${dec(answer)}%.`,
      answer,
      errors: [
        err((100 * u.actual) / u.effective, 'Divided by the effective capacity.', 'That is the efficiency.', true),
        err((100 * u.effective) / u.design, 'Left the actual output out.', 'That shows what part of the design capacity is left after the usual losses.'),
        err(100 - answer, 'Gave the part that was not used.', 'Utilisation is the part that was used.'),
        err((100 * (u.effective - u.actual)) / u.design, 'Compared the gap with the design capacity.', 'Utilisation compares the output itself with it.'),
      ],
    };
  },
  check: (q) => 100 / (at(column(q), 0) / at(column(q), 2)),
});

const efficiency = figureTemplate({
  id: 'T03.efficiency',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const u = drawUntil(() => pickUse(rng));
    if (!u) return null;
    const answer = (100 * u.actual) / u.effective;
    return {
      text: `The table shows a day at the works of ${u.firm.firm}, which make ${u.firm.goods}. What is the **efficiency** of the works?`,
      tables: [dayTable(u)],
      conventions: ['Efficiency compares the output with the effective capacity.'],
      hints: ['Usual losses of time are not held against the works here.'],
      working: [{ title: 'Efficiency', text: `${count(u.actual)} ÷ ${count(u.effective)} = ${dec(answer)}%` }],
      explanation: `Efficiency = actual output ÷ effective capacity = ${dec(answer)}%.`,
      answer,
      errors: [
        err((100 * u.actual) / u.design, 'Divided by the design capacity.', 'That is the utilisation.', true),
        err((100 * u.effective) / u.design, 'Left the actual output out.', 'That compares the two capacities with each other.'),
        err(100 - answer, 'Gave the part that was missed.', 'Efficiency is the part that was reached.'),
        err(100 - (100 * (u.effective - u.actual)) / u.design, 'Measured the shortfall against the design capacity.', 'Shortfall and output must both be compared with the effective capacity.'),
      ],
    };
  },
  check: (q) => 100 * (1 - (at(column(q), 1) - at(column(q), 2)) / at(column(q), 1)),
});

const outputOrDesign = figureTemplate({
  id: 'T03.output-from-two-rates',
  conceptId: 'c2',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const w = pickWorks(rng);
    const [a, b] = [rng.pick([75, 80, 90]), rng.pick([75, 80, 85, 90, 95])];
    if (a === b) return null;
    const forward = rng.bool();
    const design = 200 * rng.int(6, 30);
    const output = (design * a * b) / 10_000;
    if (!whole(output)) return null;
    const sayRates = `In works of this kind, effective capacity is ${a}% of design capacity, and efficiency is ${b}%.`;
    return forward
      ? {
          text: `${w.firm} plans a line for ${w.goods} with a design capacity of ${count(design)} units a week. ${sayRates} What **output** a week can be expected?`,
          hints: ['Each rate belongs to a base of its own. Which base has the efficiency?'],
          working: [{ title: 'Effective capacity', text: `${count(design)} × ${a}% = ${count((design * a) / 100)}` }, { title: 'Output', text: `${count((design * a) / 100)} × ${b}% = ${count(output)}` }],
          explanation: `Efficiency applies to the effective capacity, so both rates are multiplied: ${count(output)} units.`,
          answer: output,
          errors: [
            err((design * b) / 100, 'Applied the efficiency to the design capacity.', 'Efficiency compares output with effective capacity.', true),
            err((design * a) / 100, 'Stopped at the effective capacity.', 'Output falls short of it, as efficiency is below 100%.'),
            err((design * (a + b - 100)) / 100, 'Took both losses off the design capacity.', `The second loss of ${100 - b}% is reckoned on the effective capacity, not on the design capacity.`),
            err((design * a * a) / 10_000, `Applied the ${a}% twice.`, `The second rate is ${b}%.`),
          ],
        }
      : {
          text: `${w.firm} wants to make ${count(output)} units of its ${w.goods} a week on a new line. ${sayRates} What **design capacity** a week must the line have?`,
          hints: ['Go back from output to effective capacity, and from there to design capacity.'],
          working: [{ title: 'Effective capacity', text: `${count(output)} ÷ ${b}% = ${count((design * a) / 100)}` }, { title: 'Design capacity', text: `${count((design * a) / 100)} ÷ ${a}% = ${count(design)}` }],
          explanation: `Both losses must be covered: ${count(design)} units.`,
          answer: design,
          errors: [
            err(output / (b / 100), 'Stopped at the effective capacity.', `It is only ${a}% of the design capacity.`, true),
            err(output / (a / 100), 'Left the efficiency out.', 'Output falls short of effective capacity as well.'),
            err(output * (1 + (200 - a - b) / 100), 'Added the losses to the output.', 'The losses are parts of the larger figures, not of the output.'),
            err(output / ((a + b - 100) / 100), 'Added the two losses up.', 'The second loss is reckoned on what the first one leaves.'),
          ],
        };
  },
  check: (q) => {
    const [a, b] = percents(q) as [number, number];
    return q.prompt.text.includes('What **output**') ? grab(q, /capacity of ([\d,]+) units/) * (a / 100) * (b / 100) : grab(q, /to make ([\d,]+) units/) / ((a / 100) * (b / 100));
  },
});

// ---------------------------------------------------------------- c3: lines and bottlenecks

interface Line { works: Works; stages: Stage[]; each: number[]; at: number; capacity: number; next: number }
/** A line in which the slowest machine does not stand in the slowest stage, and in which no two stages are alike. */
const pickLine = (rng: Rng): Line | null => {
  const stages = [0, 1, 2, 3].map((): Stage => ({ rate: rng.int(10, 40), machines: rng.int(1, 5) }));
  const { each, at: k, capacity } = lineCapacity(stages);
  const slow = stages.map((s) => s.rate);
  const next = Math.min(...each.filter((_, i) => i !== k));
  if (!distinct(each) || !distinct(slow) || slow.indexOf(Math.min(...slow)) === k || Math.max(...each) > 2.2 * capacity || next < capacity + 4 || capacity < 30) return null;
  return { works: pickWorks(rng), stages, each, at: k, capacity, next };
};
const lineTable = (l: Line) => table(['Stage', 'Machines', 'Units an hour of one machine'], l.stages.map((s, i) => [l.works.stages[i] as string, String(s.machines), String(s.rate)]));
const eachText = (l: Line) => l.stages.map((s, i) => `${l.works.stages[i]} ${s.machines} × ${s.rate} = ${l.each[i]}`).join('; ');
const readLine = (q: McqQuestion): Stage[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ machines: readNumber(r[1]), rate: readNumber(r[2]) }));

const lineOutput = figureTemplate({
  id: 'T03.capacity-of-a-line',
  conceptId: 'c3',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const l = drawUntil(() => pickLine(rng));
    if (!l) return null;
    const slow = l.stages.map((s) => s.rate);
    const i = slow.indexOf(Math.min(...slow));
    const b = at(l.stages, l.at);
    return {
      text: `At ${l.works.firm}, each of the ${l.works.goods} passes through four stages, one after the other. How many units an hour can the **whole line** finish?`,
      tables: [lineTable(l)],
      hints: ['What can each stage do with all its machines?'],
      working: [{ title: 'Stages', text: eachText(l) }, { title: 'Slowest stage', text: `${l.works.stages[l.at]}, with ${l.capacity} units an hour` }],
      explanation: `The slowest stage is the bottleneck. Nothing can leave the line faster than ${l.capacity} units an hour pass through it.`,
      answer: l.capacity,
      errors: [
        err(at(l.each, i), 'Took the stage with the slowest machine for the bottleneck.', `${l.works.stages[i]} has ${machines(at(l.stages, i).machines)}, so the whole stage is faster.`, true),
        err(b.rate, 'Counted only one machine of the slowest stage.', `The stage has ${machines(b.machines)}.`),
        err(Math.max(...l.each), 'Took the fastest stage.', 'Its output piles up in front of a slower stage.'),
        err(sum(l.each) / 4, 'Took the average of the stages.', 'A fast stage cannot make up for a slow one, as each unit needs both.'),
      ],
    };
  },
  check: (q) => readLine(q).map((s) => s.rate * s.machines).sort((a, b) => a - b)[0] as number,
});

const shiftOutput = figureTemplate({
  id: 'T03.output-at-system-efficiency',
  conceptId: 'c3',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const l = drawUntil(() => pickLine(rng));
    if (!l) return null;
    const [h, e] = [rng.pick([8, 10, 16, 20]), rng.pick([75, 80, 85, 90])];
    const answer = (l.capacity * h * e) / 100;
    if (!whole(answer)) return null;
    const slow = l.stages.map((s) => s.rate);
    const i = slow.indexOf(Math.min(...slow));
    return {
      text: `The four stages in the table follow each other in the works of ${l.works.firm}. The **system efficiency** of the line is ${e}%. How many ${l.works.goods} does the line finish in ${h} hours?`,
      tables: [lineTable(l)],
      conventions: ['System efficiency = actual output ÷ capacity of the whole line.'],
      hints: ['First find the stage that sets the pace of the line.'],
      working: [{ title: 'Stages', text: eachText(l) }, { title: 'Capacity of the line', text: `${l.capacity} × ${h} = ${count(l.capacity * h)} units in ${h} hours` }, { title: 'Actual output', text: `${count(l.capacity * h)} × ${e}% = ${count(answer)}` }],
      explanation: `The line could finish ${count(l.capacity * h)} units, and it reaches ${e}% of that: ${count(answer)} units.`,
      answer,
      errors: [
        err((at(l.each, i) * h * e) / 100, 'Took the stage with the slowest machine for the bottleneck.', 'The number of machines in a stage counts as well.', true),
        err(l.capacity * h, 'Stopped at the capacity of the line.', `Only ${e}% of it is reached.`),
        err(l.capacity * h * (e / 100) ** 4, 'Applied the rate at each of the four stages.', 'System efficiency is one rate for the whole line.'),
        err((at(l.each, 3) * h * e) / 100, 'Started from the last stage.', 'The last stage gets no more than the slowest stage lets through.'),
        err((at(l.stages, l.at).rate * h * e) / 100, 'Counted only one machine of the slowest stage.', 'All machines of the stage work at the same time.'),
      ],
    };
  },
  check: (q) => {
    let least = Infinity;
    for (const s of readLine(q)) least = Math.min(least, s.rate * s.machines);
    return grab(q, /in (\d+) hours/) * least * ((percents(q)[0] as number) / 100);
  },
});

const relief = figureTemplate({
  id: 'T03.relief-of-a-bottleneck',
  conceptId: 'c3',
  difficulty: 'complex',
  format: UNITS,
  build(rng) {
    const l = drawUntil(() => {
      const x = pickLine(rng);
      return x && x.capacity + at(x.stages, x.at).rate > x.next + 3 ? x : null;
    });
    if (!l) return null;
    const b = at(l.stages, l.at);
    const more = l.capacity + b.rate;
    const second = l.each.indexOf(l.next);
    return {
      text: `The four stages in the table follow each other in the works of ${l.works.firm}. The firm buys **one more machine** for the stage that is the bottleneck. How many ${l.works.goods} an hour can the line finish then?`,
      tables: [lineTable(l)],
      hints: ['After the purchase, look at all four stages again.'],
      working: [
        { title: 'Stages today', text: eachText(l) },
        { title: 'After the purchase', text: `${l.works.stages[l.at]}: ${b.machines + 1} × ${b.rate} = ${more}` },
        { title: 'New bottleneck', text: `${l.works.stages[second]}, with ${l.next} units an hour` },
      ],
      explanation: `The bottleneck moves on. ${l.works.stages[l.at]} can now do ${more}, but ${l.works.stages[second]} holds the line at ${l.next} units an hour.`,
      answer: l.next,
      errors: [
        err(more, 'Took the new capacity of the enlarged stage for that of the line.', `${l.works.stages[second]} can do only ${l.next}, and it is now the slowest stage.`, true),
        err(l.capacity, 'Left the capacity of the line as it was.', `${l.works.stages[l.at]} no longer holds the line back.`),
        err(l.next - l.capacity, 'Gave the gain.', 'The question asks for the new output of the whole line.'),
        err((sum(l.each) + b.rate) / 4, 'Took the average of the stages.', 'The slowest stage alone sets the pace.'),
        err(Math.max(...l.each.filter((_, i) => i !== l.at)), 'Took the fastest of the other stages.', 'The slowest stage alone sets the pace.'),
      ],
    };
  },
  check: (q) => {
    const s = readLine(q).map((x) => ({ ...x, all: x.rate * x.machines })).sort((a, b) => a.all - b.all);
    return Math.min((s[0] as { all: number; rate: number }).all + (s[0] as { rate: number }).rate, (s[1] as { all: number }).all);
  },
});

const throughScrap = figureTemplate({
  id: 'T03.input-through-scrap',
  conceptId: 'c3',
  difficulty: 'complex',
  format: UNITS,
  build(rng) {
    const w = pickWorks(rng);
    const got = drawUntil(() => {
      const loss = [rng.pick([5, 10, 15, 20, 25]), rng.pick([5, 10, 15, 20, 25]), rng.pick([5, 10, 15, 20])];
      const y = loss.map((x) => 1 - x / 100);
      const input = 100 * rng.int(10, 60);
      const good = Math.round(input * at(y, 0) * at(y, 1) * at(y, 2) * 1e6) / 1e6;
      const back = [good, inputFor(good, [at(y, 2)]), inputFor(good, y.slice(1)), inputFor(good, y)];
      return whole(...back) && sum(loss) <= 45 ? { loss, y, input, good, back } : null;
    });
    if (!got) return null;
    const { loss, y, input, good, back } = got;
    const [s1, s2, s3] = w.stages;
    return {
      text: `In the works of ${w.firm}, units pass through ${s1.toLowerCase()}, ${s2.toLowerCase()} and ${s3.toLowerCase()}. The share of units spoilt at each stage is in the table, and spoilt units are taken out at once. For how many units must the first stage have capacity, so that **${count(good)} good units** leave the last stage?`,
      tables: [table(['Stage', 'Spoilt, in % of the units that enter the stage'], [[s1, `${loss[0]}%`], [s2, `${loss[1]}%`], [s3, `${loss[2]}%`]])],
      hints: ['Start from the last stage: how many units must enter it?'],
      working: [
        { title: `Into ${s3.toLowerCase()}`, text: `${count(good)} ÷ ${dec(at(y, 2))} = ${count(at(back, 1))}` },
        { title: `Into ${s2.toLowerCase()}`, text: `${count(at(back, 1))} ÷ ${dec(at(y, 1))} = ${count(at(back, 2))}` },
        { title: `Into ${s1.toLowerCase()}`, text: `${count(at(back, 2))} ÷ ${dec(at(y, 0))} = ${count(at(back, 3))}` },
      ],
      explanation: `Going back stage by stage, ${count(input)} units must enter the line.`,
      answer: input,
      errors: [
        err(good * (1 + sum(loss) / 100), 'Added the rates of spoilage to the good units.', 'The rates refer to the units that enter a stage, not to the good units at the end.', true),
        err(good / (1 - sum(loss) / 100), 'Added the three rates up.', 'Later stages get fewer units, so their loss is reckoned on fewer.'),
        err(good / at(y, 0), 'Allowed for the first stage only.', 'Units are also spoilt at the two later stages.'),
        err(good / (1 - Math.max(...loss) / 100) ** 3, 'Used the worst rate at every stage.', 'Each stage has a rate of its own.'),
        err(good / (1 - Math.max(...loss) / 100), 'Allowed for the worst stage only.', 'Units are spoilt at all three stages.'),
      ],
    };
  },
  check: (q) => {
    let x = grab(q, /\*\*([\d,]+) good units/);
    for (const r of [...(q.prompt.tables?.[0]?.rows ?? [])].reverse()) x /= 1 - readNumber(r[1]) / 100;
    return Math.round(x * 1e6) / 1e6;
  },
});

// ---------------------------------------------------------------- c4: how many machines

const machinesOne = computedTextTemplate({
  id: 'T03.machines-for-a-product',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const w = pickWorks(rng);
    const got = drawUntil(() => {
      const [demand, minutes, hours, c] = [1000 * rng.int(20, 150), rng.pick([4, 5, 6, 9, 10, 12, 15]), 200 * rng.int(9, 20), rng.pick([10, 15, 20, 25])];
      const need = machinesNeeded([{ demand, hours: minutes / 60 }], hours, c / 100);
      const plain = roundUp(need.hours / hours);
      const frac = need.exact - Math.floor(need.exact);
      return whole(need.hours) && need.machines >= 5 && need.machines <= 15 && need.machines - plain >= 2 && frac > 0.08 && frac < 0.92 ? { demand, minutes, hours, c, need, plain } : null;
    });
    if (!got) return null;
    const { demand, minutes, hours, c, need, plain } = got;
    const n = need.machines;
    return {
      text: `${w.firm} expects to sell ${count(demand)} units of its ${w.goods} next year. One unit takes ${minutes} minutes on a machine. A machine can work ${count(hours)} hours a year. The firm wants to keep a **capacity cushion** of ${c}%. How many machines does it need?`,
      conventions: ['The cushion is the share of the hours that is kept free. Machines are bought whole.'],
      hints: ['How many hours of each machine may be planned?'],
      working: [
        { title: 'Hours needed', text: `${count(demand)} × ${minutes} ÷ 60 = ${count(need.hours)}` },
        { title: 'Hours to plan on a machine', text: `${count(hours)} × ${100 - c}% = ${count(need.perMachine)}` },
        { title: 'Machines', text: `${count(need.hours)} ÷ ${count(need.perMachine)} = ${dec(need.exact)}, rounded up to ${n}` },
      ],
      explanation: `${n} machines. With ${n - 1}, the cushion could not be kept.`,
      correct: machines(n),
      errors: [
        err(machines(plain), 'Left the cushion out.', `Only ${100 - c}% of the hours of each machine may be planned.`, true),
        err(machines(n - 1), 'Rounded down.', `${dec(need.exact)} machines are needed, so ${n - 1} are not enough.`),
        err(machines(n + 1), 'Added a machine for safety.', 'The cushion is there for that already.'),
      ],
    };
  },
  check: (q) => {
    const g = (re: RegExp) => grab(q, re);
    const load = (g(/sell ([\d,]+) units/) * g(/takes (\d+) minutes/)) / 60;
    let m = 1;
    while (load > m * g(/work ([\d,]+) hours/) * (1 - (percents(q)[0] as number) / 100) + 1e-6) m++;
    return machines(m);
  },
});

const machinesTwo = computedTextTemplate({
  id: 'T03.machines-with-set-ups',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const w = pickWorks(rng);
    const got = drawUntil(() => {
      const [hours, c] = [200 * rng.int(9, 20), rng.pick([10, 15, 20])];
      const jobs = [0, 1].map(() => {
        const batch = 50 * rng.int(2, 8);
        return { batch, demand: batch * 5 * rng.int(8, 40), minutes: rng.pick([6, 12, 15, 18, 24, 30]), setUp: rng.int(3, 9) };
      });
      const list = jobs.map((j) => ({ ...j, hours: j.minutes / 60 }));
      const need = machinesNeeded(list, hours, c / 100);
      const work = sum(list.map((j) => j.demand * j.hours));
      const noSetUp = roundUp(work / need.perMachine);
      const noCushion = roundUp(need.hours / hours);
      const frac = need.exact - Math.floor(need.exact);
      const n = need.machines;
      return whole(need.hours, work, need.perMachine) && n >= 4 && n <= 14 && noSetUp < n && noCushion < n && noSetUp !== noCushion && frac > 0.08 && frac < 0.92 && jobs[0]?.minutes !== jobs[1]?.minutes ? { hours, c, jobs, list, need, noSetUp, noCushion, work } : null;
    });
    if (!got) return null;
    const { hours, c, jobs, need, noSetUp, noCushion, work } = got;
    const n = need.machines;
    const setUps = jobs.map((j) => (j.demand / j.batch) * j.setUp);
    return {
      text: `${w.firm} makes two products on machines of one kind. A machine can work ${count(hours)} hours a year, and a capacity cushion of ${c}% is to be kept. How many machines are needed?`,
      tables: [table(['Figures', 'Product P', 'Product R'], [['Demand a year (units)', ...jobs.map((j) => count(j.demand))], ['Machine time for a unit (minutes)', ...jobs.map((j) => String(j.minutes))], ['Units in a batch', ...jobs.map((j) => count(j.batch))], ['Set-up of a batch (hours)', ...jobs.map((j) => String(j.setUp))]])],
      conventions: ['The cushion is the share of the hours that is kept free. Machines are bought whole.'],
      hints: ['Each batch needs one set-up. How many batches are there?', 'Which part of a machine’s hours may be planned?'],
      working: [
        { title: 'Machining', text: `${jobs.map((j) => `${count(j.demand)} × ${j.minutes} ÷ 60`).join(' + ')} = ${count(work)} hours` },
        { title: 'Set-ups', text: `${jobs.map((j) => `${count(j.demand / j.batch)} × ${j.setUp}`).join(' + ')} = ${count(sum(setUps))} hours` },
        { title: 'Machines', text: `${count(need.hours)} ÷ (${count(hours)} × ${100 - c}%) = ${dec(need.exact)}, rounded up to ${n}` },
      ],
      explanation: `${count(need.hours)} hours are needed, and ${count(need.perMachine)} may be planned on each machine: ${n} machines.`,
      correct: machines(n),
      errors: [
        err(machines(noSetUp), 'Left the set-ups out.', `They take ${count(sum(setUps))} hours, in which nothing is made.`, true),
        err(machines(noCushion), 'Left the cushion out.', `Only ${100 - c}% of the hours of each machine may be planned.`),
        err(machines(n + 1), 'Added a machine for safety.', 'The cushion is there for that already.'),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(readNumber));
    const v = (r: number, c: number) => (rows[r] as number[])[c] as number;
    let left = 0;
    for (const c of [0, 1]) left += v(0, c) * (v(1, c) / 60 + v(3, c) / v(2, c));
    let m = 0;
    while (left > 1e-6) {
      left -= grab(q, /work ([\d,]+) hours/) * (1 - (percents(q)[0] as number) / 100);
      m++;
    }
    return machines(m);
  },
});

// ---------------------------------------------------------------- c5: cushions and timing

const cushion = figureTemplate({
  id: 'T03.capacity-cushion',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const w = pickWorks(rng);
    const cap = 100 * rng.int(8, 40);
    const [mean, peak] = [(cap * rng.int(62, 88)) / 100, (cap * rng.int(80, 97)) / 100];
    if (!whole(mean, peak) || peak < mean * 1.06) return null;
    const answer = 100 - (100 * mean) / cap;
    return {
      text: `The works of ${w.firm} can make ${count(cap)} units a week of its ${w.goods}. On average, ${count(mean)} units a week are called for, and ${count(peak)} in the busiest week. How large is the **capacity cushion**?`,
      conventions: ['Capacity cushion = 100% − average utilisation.'],
      hints: ['Work out the average utilisation first.'],
      working: [{ title: 'Average utilisation', text: `${count(mean)} ÷ ${count(cap)} = ${dec((100 * mean) / cap)}%` }, { title: 'Cushion', text: `100% − ${dec((100 * mean) / cap)}% = ${dec(answer)}%` }],
      explanation: `On average, ${dec(answer)}% of the capacity stands free and can take up a surprise.`,
      answer,
      errors: [
        err((100 * (cap - mean)) / mean, 'Compared the free capacity with demand.', 'The cushion is a share of the capacity.', true),
        err(100 - (100 * peak) / cap, 'Took the busiest week.', 'The cushion is measured from the average week.'),
        err((100 * mean) / cap, 'Gave the average utilisation.', 'The cushion is what is left of 100%.'),
        err((100 * (peak - mean)) / cap, 'Compared the two weeks with each other.', 'The cushion lies between average demand and capacity.'),
      ],
    };
  },
  check: (q) => {
    const cap = grab(q, /can make ([\d,]+) units/);
    return (100 * (cap - grab(q, /On average, ([\d,]+) units/))) / cap;
  },
});

const lagging = figureTemplate({
  id: 'T03.shortage-while-capacity-lags',
  conceptId: 'c5',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const w = pickWorks(rng);
    const cap = 1000 * rng.int(12, 40);
    const chunk = 1000 * rng.int(8, 14);
    const from = rng.int(3, 4);
    let d = cap - 500 * rng.int(2, 6);
    const demand = [d];
    for (let i = 1; i < 5; i++) demand.push((d += 500 * rng.int(4, 10)));
    const caps = demand.map((_, i) => (i + 1 >= from ? cap + chunk : cap));
    const short = shortages(demand, caps);
    const total = sum(short);
    if (short.filter((x) => x > 0).length < 2 || sum(short.slice(0, from - 1)) !== total) return null;
    const spare = sum(caps) - sum(demand);
    const alone = shortages(demand, demand.map(() => cap));
    const YEARS = ['2027', '2028', '2029', '2030', '2031'];
    const working = demand.map((x, i) => (short[i] ? `${YEARS[i]}: ${count(x)} − ${count(at(caps, i))} = ${count(short[i] as number)}` : '')).filter(Boolean).join('; ');
    return {
      text: `${w.firm} lets capacity **lag** behind demand. It can make ${count(cap)} units of its ${w.goods} a year. A new line for ${count(chunk)} units more a year starts work on 1 January ${YEARS[from - 1]}. How many units of demand cannot be served in the five years together?`,
      tables: [table(['Year', 'Demand (units)'], demand.map((x, i) => [YEARS[i] as string, count(x)]))],
      conventions: ['Demand that is not served in its year is lost. Nothing is made for stock.'],
      hints: ['Compare demand and capacity year by year.'],
      working: [{ title: 'Years with too little capacity', text: working }, { title: 'Together', text: `${plus(short.filter((x) => x > 0))} = ${count(total)}` }],
      explanation: `Until the new line starts, ${count(total)} units are lost. That is the price of waiting until demand is certain.`,
      answer: total,
      errors: [
        err(at(short, from - 2), 'Counted only the last year before the new line.', 'Demand was above capacity in more than one year.', true),
        err(sum(alone), 'Left the new line out.', `From ${YEARS[from - 1]} on, capacity is ${count(cap + chunk)}.`),
        err(total + at(alone, from - 1), 'Started the new line one year late.', `It works for the whole of ${YEARS[from - 1]}.`),
        err(Math.abs(spare), 'Set spare capacity of some years against the shortage of others.', 'Lost demand does not wait for a year with free machines.'),
        err(total - at(short, from - 2), 'Left out the last year before the new line.', 'Capacity is still the old one in that year.'),
      ],
    };
  },
  check: (q) => {
    const start = grab(q, /1 January (\d{4})/);
    const [cap, chunk] = [grab(q, /can make ([\d,]+) units/), grab(q, /line for ([\d,]+) units/)];
    return (q.prompt.tables?.[0]?.rows ?? []).reduce((t, r) => t + Math.max(0, readNumber(r[1]) - cap - (Number(r[0]) >= start ? chunk : 0)), 0);
  },
});

// ---------------------------------------------------------------- c6: scale

const bestSize = computedTextTemplate({
  id: 'T03.best-operating-level',
  conceptId: 'c6',
  difficulty: 'easy',
  build(rng) {
    const w = pickWorks(rng);
    const best = rng.int(1, 2);
    const base = rng.int(30, 90);
    const size = 100 * rng.int(2, 5);
    const sizes = [1, 2, 3, 4].map((k) => k * size);
    const per = [0, 1, 2, 3].map((i) => base + (i < best ? (best - i) * rng.int(4, 9) : (i - best) * rng.int(2, 6)));
    if (!distinct(per)) return null;
    const cost = sizes.map((s, i) => s * (per[i] as number));
    if (cost.some((x, i) => i > 0 && x <= (cost[i - 1] as number))) return null;
    const show = (i: number) => `${count(at(sizes, i))} units, at ${rupees(at(per, i))} a unit`;
    const rest = [0, 1, 2].filter((i) => i !== best);
    return {
      text: `${w.firm} studies four sizes of works for ${w.goods}. The table gives the total cost of a day when each works is fully used. Which size has the **best operating level**, and what does a unit cost there?`,
      tables: [table(['Output a day (units)', 'Total cost a day'], sizes.map((s, i) => [count(s), rupees(at(cost, i))]))],
      conventions: ['The best operating level is the output with the lowest cost of a unit.'],
      hints: ['Divide each total by its output.'],
      working: [{ title: 'Cost of a unit', text: sizes.map((s, i) => `${rupees(at(cost, i))} ÷ ${count(s)} = ${rupees(at(per, i))}`).join('; ') }],
      explanation: `Up to ${count(at(sizes, best))} units a day, a larger works makes each unit cheaper. Beyond that, a unit costs more again: diseconomies of scale.`,
      correct: show(best),
      errors: [
        err(show(3), 'Took the largest works for the cheapest.', 'Beyond a certain size, a unit costs more again.', true),
        ...rest.map((i) => err(show(i), i === 0 ? 'Took the lowest total cost.' : 'Did not compare all four sizes.', i === 0 ? 'A small works costs less in all, but it also makes less. The cost of a unit counts.' : `A unit costs ${rupees(at(per, i))} here and ${rupees(at(per, best))} at the best size.`)),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [readNumber(r[0]), readNumber(r[1])] as [number, number]);
    // x is better than y when a unit costs less: cost of x × output of y against cost of y × output of x.
    const [s, c] = rows.reduce((x, y) => (y[1] * x[0] < x[1] * y[0] ? y : x));
    return `${count(s)} units, at ${rupees(c / s)} a unit`;
  },
});

// ---------------------------------------------------------------- c7: is the larger plant worth it?

interface Steps { contribution: number; price: number; upTo: number[]; fixed: number[] }
const pickSteps = (rng: Rng, n: number): Steps => {
  const contribution = 10 * rng.int(3, 12);
  const unit = 100 * rng.int(4, 9);
  const first = contribution * 20 * rng.int(10, 40);
  const fixed = [first];
  for (let i = 1; i < n; i++) fixed.push((fixed[i - 1] as number) + contribution * 20 * rng.int(8, 25));
  return { contribution, price: contribution + 10 * rng.int(4, 15), upTo: Array.from({ length: n }, (_, i) => unit * (i + 1)), fixed };
};
const stepsTable = (s: Steps) => table(['Machines', 'Largest output a month (units)', 'Fixed cost a month'], s.fixed.map((f, i) => [String(i + 1), count(at(s.upTo, i)), rupees(f)]));

const breakEvenSteps = figureTemplate({
  id: 'T03.first-output-without-loss',
  conceptId: 'c7',
  difficulty: 'complex',
  format: UNITS,
  build(rng) {
    const w = pickDearWorks(rng);
    const got = drawUntil(() => {
      const s = pickSteps(rng, 3);
      const be = steppedBreakEven(s.contribution, s.fixed.map((fixed, i) => ({ fixed, upTo: at(s.upTo, i) })));
      return be[0] === null && be[1] !== null ? { s, be: be[1] as number } : null;
    });
    if (!got) return null;
    const { s, be } = got;
    const c = s.contribution;
    const alone = at(s.fixed, 0) / c;
    return {
      text: `${w.firm} sells each of its ${w.goods} for ${rupees(s.price)}, at a variable cost of ${rupees(s.price - c)}. Fixed cost grows with the number of machines, as the table shows. What is the **smallest monthly output** at which the firm makes no loss?`,
      tables: [stepsTable(s)],
      hints: ['Find the break-even output of each number of machines. Can these machines make it?'],
      working: [
        { title: 'Contribution', text: `${rupees(s.price)} − ${rupees(s.price - c)} = ${rupees(c)} a unit` },
        { title: '1 machine', text: `${rupees(at(s.fixed, 0))} ÷ ${rupees(c)} = ${count(alone)} units. It can make only ${count(at(s.upTo, 0))}.` },
        { title: '2 machines', text: `${rupees(at(s.fixed, 1))} ÷ ${rupees(c)} = ${count(be)} units, within ${count(at(s.upTo, 1))}` },
      ],
      explanation: `One machine never covers its cost, as it stops at ${count(at(s.upTo, 0))} units. With two, the firm breaks even at ${count(be)} units.`,
      answer: be,
      errors: [
        err(alone, 'Did not check what one machine can make.', `At most ${count(at(s.upTo, 0))} units come from one machine.`, true),
        err(at(s.fixed, 2) / c, 'Took the fixed cost of three machines.', 'Two machines are enough for a smaller break-even output.'),
        err((at(s.fixed, 1) - at(s.fixed, 0)) / c, 'Covered only the extra fixed cost of the second machine.', 'The whole fixed cost of two machines must be earned.'),
        err(at(s.fixed, 1) / s.price, 'Divided by the price.', 'Each unit leaves only its contribution for the fixed cost.'),
        err(at(s.upTo, 1), 'Took the largest output of two machines.', 'The firm breaks even before that.'),
      ],
    };
  },
  check: (q) => {
    const [price, variable] = amounts(q) as [number, number];
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [readNumber(r[1]), readNumber(r[2])] as [number, number]);
    for (let u = 1; u <= at(rows, -1)[0]; u++) {
      const fixed = (rows.find((r) => u <= r[0]) as [number, number])[1];
      if (u * (price - variable) >= fixed) return u;
    }
    return NaN;
  },
});

const secondMachine = figureTemplate({
  id: 'T03.when-the-next-machine-pays',
  conceptId: 'c7',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const w = pickDearWorks(rng);
    const got = drawUntil(() => {
      const s = pickSteps(rng, 2);
      const c = s.contribution;
      const answer = at(s.upTo, 0) + (at(s.fixed, 1) - at(s.fixed, 0)) / c;
      return at(s.fixed, 0) / c < at(s.upTo, 0) && answer < at(s.upTo, 1) ? { s, answer } : null;
    });
    if (!got) return null;
    const { s, answer } = got;
    const c = s.contribution;
    const [f1, f2, u1] = [at(s.fixed, 0), at(s.fixed, 1), at(s.upTo, 0)];
    return {
      text: `One machine at ${w.firm} is fully used and earns a profit. Each of the ${w.goods} gives a contribution of ${rupees(c)}. With a second machine, the firm could make and sell more. **Above which monthly output** is the profit larger than with one fully used machine?`,
      tables: [stepsTable(s)],
      hints: ['How many extra units pay for the extra fixed cost?'],
      working: [
        { title: 'Extra fixed cost', text: `${rupees(f2)} − ${rupees(f1)} = ${rupees(f2 - f1)}` },
        { title: 'Extra units to cover it', text: `${rupees(f2 - f1)} ÷ ${rupees(c)} = ${count((f2 - f1) / c)}` },
        { title: 'Output', text: `${count(u1)} + ${count((f2 - f1) / c)} = ${count(answer)}` },
      ],
      explanation: `The second machine has to earn its own fixed cost first. Only above ${count(answer)} units is the firm better off than with one machine.`,
      answer,
      errors: [
        err(f2 / c, 'Gave the break-even output of two machines.', 'There, the profit is nil. With one machine, the firm already earns a profit.', true),
        err((f2 - f1) / c, 'Gave the extra units only.', `They come on top of the ${count(u1)} units of the first machine.`),
        err(f1 / c, 'Gave the break-even output of one machine.', 'The question compares one machine with two.'),
        err(u1 + f2 / c, 'Charged the whole fixed cost to the extra units.', `${rupees(f1)} of it is paid already by the first ${count(u1)} units.`),
        err(at(s.upTo, 1), 'Took the largest output of two machines.', 'The second machine pays before it is fully used.'),
      ],
    };
  },
  check: (q) => {
    const c = amounts(q)[0] as number;
    const [u, f] = [column(q, 1), column(q, 2)];
    const best = at(u, 0) * c - at(f, 0);
    return (best + at(f, 1)) / c;
  },
});

const extraCash = figureTemplate({
  id: 'T03.extra-cash-from-expansion',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const w = pickDearWorks(rng);
    const [now, plusCap] = [1000 * rng.int(10, 30), 1000 * rng.int(8, 15)];
    const demand = now + 1000 * rng.int(3, 7);
    const c = 10 * rng.int(4, 15);
    const [more, dep] = [10_000 * rng.int(5, 15), 10_000 * rng.int(4, 12)];
    const answer = (demand - now) * c - more;
    if (answer < 40_000 || answer === dep) return null;
    return {
      text: `${w.firm} can make ${count(now)} units of its ${w.goods} a year and sells all of them. An extension would add capacity for ${count(plusCap)} units. Demand next year will be ${count(demand)} units. A unit gives a contribution of ${rupees(c)}. The extension costs ${rupees(more)} a year in wages and rent, and ${rupees(dep)} a year in depreciation. By how much does the extension raise the **cash flow** of next year?`,
      conventions: ['Leave taxes and the price of the extension itself out of account.'],
      hints: ['Compare next year with the extension and next year without it.'],
      working: [
        { title: 'Extra units sold', text: `${count(demand)} − ${count(now)} = ${count(demand - now)}` },
        { title: 'Extra contribution', text: `${count(demand - now)} × ${rupees(c)} = ${rupees((demand - now) * c)}` },
        { title: 'Less extra cash cost', text: `${rupees((demand - now) * c)} − ${rupees(more)} = ${rupees(answer)}` },
      ],
      explanation: `Only what changes counts: ${count(demand - now)} more units, less ${rupees(more)} in cash. Depreciation is not a cash flow. The result is ${rupees(answer)}.`,
      answer,
      errors: [
        err(plusCap * c - more, 'Took the extension as fully used.', `Demand rises above the old capacity by only ${count(demand - now)} units.`, true),
        err(demand * c - more, 'Counted the units that are sold anyway.', `Without the extension, ${count(now)} units are sold as well.`),
        err(answer - dep, 'Took off depreciation.', 'Depreciation is a cost, but no money leaves the firm for it.'),
        err((demand - now) * c, 'Left out the wages and rent of the extension.', 'They are paid in cash each year.'),
        err(answer + dep, 'Added depreciation back.', 'It had not been taken off, so there is nothing to add back.'),
      ],
    };
  },
  check: (q) => {
    const [c, more] = amounts(q) as [number, number];
    const [now, d, add] = [grab(q, /can make ([\d,]+) units/), grab(q, /will be ([\d,]+) units/), grab(q, /capacity for ([\d,]+) units/)];
    return Math.min(d, now + add) * c - more - Math.min(d, now) * c;
  },
});

export const figureTemplates: Template[] = [
  effectiveWeek, utilisation, efficiency, outputOrDesign, lineOutput, shiftOutput, relief, throughScrap, machinesOne, machinesTwo, cushion, lagging, bestSize,
  secondMachine, breakEvenSteps, extraCash,
].map(twoMarks);
