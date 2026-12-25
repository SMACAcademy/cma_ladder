/**
 * T16 figure templates: orders by priority rules, delays and averages on one machine, Johnson's rule on two and three
 * machines, elapsed and idle time, and what an order costs. Each `check` reads the printed table again and works by a
 * second way: all orders, or the rule taken one place at a time.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { criticalRatio, johnson, leastElapsed, orderBy, runOne, runShop, slackOf, twoFromThree, type DueJob, type ShopJob } from '@/engine/operations/sequencing';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, computedTextTemplate, err, figureTemplate, grab, rupees, sum } from '../C/costing.shared';
import { IDLE_MEANING, NUMBER, ONE_AT_A_TIME, TIMES_FULL, TWO_PLACES, WHOLE, byHand, cap, drawDue, drawThree, drawTwo, dueTable, letters, low, orderText, pickShop, pickText, readDue, readOrder, readShop, shopTable, twoMarks, type Shop } from './T16.shared';

const at = <T>(xs: readonly T[], i: number): T => xs.at(i) as T;
const col = (jobs: readonly ShopJob[], m: number) => jobs.map((j) => j.times[m] as number);
const intro = (s: Shop, n: number, machines: 2 | 3) =>
  `At ${s.firm}, ${NUMBER[n]} ${s.jobs} wait. Each goes ${machines === 2 ? `first to ${low(s.steps[0])} and then to ${low(s.steps[1])}` : `through ${low(s.steps[0])}, ${low(s.steps[1])} and ${low(s.steps[2])}, in this order`}.`;
const daysOf = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
const RIGHT_AWAY = 'All jobs are in the shop at the start. One machine does one job at a time, without a break.';
const EARLY_IS_NIL = 'A job that is finished early or on the day counts with a delay of nil.';

// ---------------------------------------------------------------- c1: forward and backward

const PLACES = ['Sundari Pumps', 'Kohinoor Castings', 'Palash Furniture', 'Ujjwal Lamps', 'Trishul Tools', 'Megha Coolers'] as const;
const OPS = [['Casting', 'Machining', 'Painting'], ['Cutting', 'Welding', 'Testing'], ['Moulding', 'Trimming', 'Packing'], ['Sawing', 'Gluing', 'Varnishing']] as const;
const startOrEnd = figureTemplate({
  id: 'T16.schedule-forward-or-backward',
  conceptId: 'c1',
  difficulty: 'medium',
  format: WHOLE,
  build(rng) {
    const ops = rng.pick(OPS);
    const times = [rng.int(5, 18), rng.int(5, 18), rng.int(5, 18)] as const;
    const move = rng.int(2, 5);
    const back = rng.bool();
    const work = sum(times);
    const all = work + 2 * move;
    const point = back ? all + rng.int(12, 40) : rng.int(6, 30);
    const answer = back ? point - all : point + all;
    const sign = back ? -1 : 1;
    const longest = Math.max(...times);
    return {
      text: back
        ? `${rng.pick(PLACES)} has promised an order for hour ${point}, counted from now. It passes three operations. At which hour must the first one start at the latest?`
        : `${rng.pick(PLACES)} can begin an order at hour ${point}, counted from now. It passes three operations. At which hour is it ready at the earliest?`,
      tables: [table(['Operation', 'Hours'], ops.map((o, i) => [o, String(times[i])]))],
      conventions: [`After an operation, moving the goods to the next one takes ${move} hours. After the last operation the order is ready.`, 'The works run day and night. Machines are free when they are needed.'],
      hints: [back ? 'Work back from the promise. What must be taken off besides the three operations?' : 'Go forward from the start. What comes between two operations?'],
      working: [
        { title: 'Operations', text: `${times.join(' + ')} = ${work} hours` },
        { title: 'Moving', text: `twice, between the operations: 2 × ${move} = ${2 * move} hours` },
        { title: back ? 'Latest start' : 'Earliest end', text: `${point} ${back ? '−' : '+'} ${work} ${back ? '−' : '+'} ${2 * move} = ${answer}` },
      ],
      explanation: back
        ? `This is backward scheduling: from the promise, take off all that has to happen. The order needs ${all} hours, so it must start at hour ${answer}.`
        : `This is forward scheduling: from the start, add all that has to happen. The order needs ${all} hours, so it is ready at hour ${answer}.`,
      answer,
      errors: [
        err(point + sign * work, 'Left out the time for moving.', `The goods are moved twice, and that takes ${2 * move} hours.`, true),
        err(point + sign * (work + 3 * move), 'Counted a move after the last operation.', 'After the last operation the order is ready. There are two moves, not three.'),
        err(point + sign * (work + move), 'Counted only one move.', 'Three operations have two gaps between them.'),
        err(point + sign * (longest + 2 * move), 'Took only the longest operation.', 'The operations follow one another, so all three times count.'),
      ],
    };
  },
  check: (q) => {
    const work = sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1])));
    const move = Number(/takes (\d+) hours/.exec(q.conventions[0] ?? '')?.[1]);
    const point = grab(q, /hour (\d+)/);
    return q.prompt.text.includes('promised') ? point - work - 2 * move : point + work + 2 * move;
  },
});

// ---------------------------------------------------------------- c2: priority rules

const RULE = {
  arrival: { say: 'in the order in which the jobs came in', name: 'by arrival', key: () => 0 },
  short: { say: 'by the shortest processing time', name: 'by the shortest work', key: (j: DueJob) => j.time },
  due: { say: 'by the earliest due date', name: 'by the promised date', key: (j: DueJob) => j.due },
  slack: { say: 'by the least slack', name: 'by the days to spare', key: slackOf },
  ratio: { say: 'by the critical ratio', name: 'by time left ÷ work left', key: criticalRatio },
} as const;
type RuleName = keyof typeof RULE;
const RULE_WHY: Record<RuleName, string> = {
  arrival: 'The letters show the order of arrival, and nothing else counts under this rule.',
  short: 'Put the days of work in rising order.',
  due: 'Put the promised days in rising order.',
  slack: 'Take the work off the days that are left. The job with the smallest result goes first.',
  ratio: 'Divide the days that are left by the days of work. The job with the smallest result goes first.',
};
const ruleValue = (r: RuleName, j: DueJob) =>
  r === 'slack' ? `${j.id}: ${j.due} − ${j.time} = ${j.due - j.time}` : r === 'ratio' ? `${j.id}: ${j.due} ÷ ${j.time} = ${toDecimals(j.due / j.time, 2)}` : `${j.id}: ${r === 'short' ? j.time : j.due}`;
const WORKSHOPS = ['Shalini Alterations', 'Prabhat Bookbinders', 'Gomti Motor Works', 'Himgiri Moulds', 'Indradhanush Dyers', 'Swastik Pattern Makers', 'Vindhya Repairs', 'Lotus Engravers'] as const;

const orderByRule = computedTextTemplate({
  id: 'T16.order-under-a-rule',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const jobs = drawDue(rng, 5);
    if (!jobs) return null;
    const rule = rng.pick(['short', 'due', 'slack', 'ratio'] as const);
    const of = (r: RuleName) => orderText(orderBy(jobs, RULE[r].key));
    if (new Set((Object.keys(RULE) as RuleName[]).map(of)).size < 5 || new Set(jobs.map((j) => toDecimals(criticalRatio(j), 2))).size < 5) return null;
    const near: Record<Exclude<RuleName, 'arrival'>, RuleName> = { short: 'due', due: 'slack', slack: 'due', ratio: 'slack' };
    const others = (Object.keys(RULE) as RuleName[]).filter((r) => r !== rule);
    return {
      text: `Five jobs wait at one machine at ${rng.pick(WORKSHOPS)}. The letters show the order in which they came in. In which order are they done if the shop works **${RULE[rule].say}**?`,
      tables: [dueTable(jobs)],
      hints: [rule === 'slack' ? 'How many days could each job wait and still be ready in time?' : rule === 'ratio' ? 'Divide the time that is left by the work that is left.' : 'Which column does this rule look at?'],
      working: [{ title: 'Figure for each job', text: jobs.map((j) => ruleValue(rule, j)).join('; ') }, { title: 'In rising order', text: of(rule) }],
      explanation: `${RULE_WHY[rule]} This gives ${of(rule)}.`,
      correct: of(rule),
      errors: others.map((r) => err(of(r), `Put the jobs in order ${RULE[r].name}.`, RULE_WHY[rule], r === near[rule] ? true : undefined)),
    };
  },
  check: (q) => {
    const jobs = readDue(q);
    const say = /works \*\*(.+?)\*\*/.exec(q.prompt.text)?.[1];
    const rule = (Object.keys(RULE) as RuleName[]).find((r) => RULE[r].say === say) as RuleName;
    let left = [...jobs];
    const out: string[] = [];
    while (left.length > 0) {
      const next = left.reduce((a, b) => (RULE[rule].key(b) < RULE[rule].key(a) ? b : a));
      out.push(next.id);
      left = left.filter((j) => j !== next);
    }
    return orderText(out);
  },
});

const DATES = [['3 August 2026', 3, 'August'], ['6 October 2026', 6, 'October'], ['4 January 2027', 4, 'January'], ['2 December 2026', 2, 'December'], ['5 May 2026', 5, 'May']] as const;
const ratioText = (x: number, ahead: boolean) => `${toDecimals(x, 2)}, and the job is ${ahead ? 'ahead of' : 'behind'} its plan`;
const ratioOfJob = computedTextTemplate({
  id: 'T16.critical-ratio-of-a-job',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const [today, d, month] = rng.pick(DATES);
    const left = rng.int(8, 24);
    const work = rng.int(5, 24);
    const ratio = left / work;
    if (Math.abs(ratio - 1) < 0.08 || ratio > 3 || ratio < 0.4) return null;
    const ahead = ratio > 1;
    return {
      text: `Today is ${today}. An order at ${rng.pick(WORKSHOPS)} is due on ${d + left} ${month} and needs ${work} more days of work. What is its critical ratio, and what does it say?`,
      conventions: ['Every day is a working day. The days left are the due date less today’s date.', 'The ratio is rounded to two decimal places.'],
      hints: ['How many days are left, and how many are needed? The ratio should be high when there is plenty of time.'],
      working: [{ title: 'Days left', text: `${d + left} − ${d} = ${left}` }, { title: 'Critical ratio', text: `${left} ÷ ${work} = ${toDecimals(ratio, 2)}` }, { title: 'Reading', text: `${left} days for ${work} days of work: ${ahead ? 'more than enough' : 'not enough'}` }],
      explanation: `The critical ratio is the time left divided by the work left. Above 1 the job is ahead of its plan, below 1 it is behind.`,
      correct: ratioText(ratio, ahead),
      errors: [
        err(ratioText(1 / ratio, !ahead), 'Divided the work by the time.', 'The time left stands on top, and the work left below it.', true),
        err(ratioText(ratio, !ahead), 'Read the ratio the wrong way round.', `With ${left} days left for ${work} days of work, the job is ${ahead ? 'ahead' : 'behind'}.`),
        err(ratioText(1 / ratio, ahead), 'Divided the work by the time.', 'The reading is right, but the ratio is the time left divided by the work left.'),
      ],
    };
  },
  check: (q) => {
    const m = /is (\d+) .* due on (\d+) .* needs (\d+) more/.exec(q.prompt.text) as RegExpExecArray;
    const [left, work] = [Number(m[2]) - Number(m[1]), Number(m[3])];
    return ratioText(left / work, left >= work);
  },
});

const delaySaved = figureTemplate({
  id: 'T16.delay-saved-by-a-rule',
  conceptId: 'c2',
  difficulty: 'complex',
  format: WHOLE,
  build(rng) {
    const jobs = drawDue(rng, 5, 2, 9);
    if (!jobs) return null;
    const rule = rng.pick(['due', 'short'] as const);
    const old = runOne(jobs, letters(5));
    const now = runOne(jobs, orderBy(jobs, RULE[rule].key));
    const answer = old.late - now.late;
    if (answer < 3 || now.late === 0) return null;
    return {
      text: `${rng.pick(WORKSHOPS)} does its jobs in the order in which they come in, A to E. By how many days in all would the delays fall if it worked ${RULE[rule].say}?`,
      tables: [dueTable(jobs)],
      conventions: [RIGHT_AWAY, EARLY_IS_NIL],
      hints: ['For each of the two orders, find the day on which every job ends, and compare it with its promise.'],
      working: [
        { title: 'As they came in', text: `ends ${old.rows.map((r) => `${r.id} ${r.finish}`).join(', ')}; delays ${old.rows.map((r) => r.late).join(' + ')} = ${old.late}` },
        { title: cap(RULE[rule].say.replace('by the', 'the')), text: `ends ${now.rows.map((r) => `${r.id} ${r.finish}`).join(', ')}; delays ${now.rows.map((r) => r.late).join(' + ')} = ${now.late}` },
        { title: 'Fall', text: `${old.late} − ${now.late} = ${daysOf(answer)}` },
      ],
      explanation: `The delays add up to ${daysOf(old.late)} in the old order and to ${daysOf(now.late)} in the new one. The machine is busy for ${now.elapsed} days either way.`,
      answer,
      errors: [
        err(old.flow - now.flow, 'Compared the finishing days and not the delays.', 'A job that ends later but before its promise is not delayed.', true),
        err(now.late, 'Gave the delays that are left.', `They fall from ${old.late} to ${now.late}.`),
        err(old.late, 'Gave the delays of the old order.', `In the new order ${daysOf(now.late)} of delay ${now.late === 1 ? 'is' : 'are'} left.`),
        err(Math.max(...old.rows.map((r) => r.late)) - Math.max(...now.rows.map((r) => r.late)), 'Compared only the longest delay.', 'The delays of all jobs are added up.'),
        err(old.late + now.late, 'Added the two totals.', 'The fall is the difference.'),
      ],
    };
  },
  check: (q) => {
    const jobs = readDue(q);
    const late = (ids: readonly string[]) => sum(ids.map((id, i) => Math.max(0, sum(ids.slice(0, i + 1).map((x) => jobs.find((j) => j.id === x)?.time ?? NaN)) - (jobs.find((j) => j.id === id)?.due ?? NaN))));
    const key = q.prompt.text.includes('earliest due date') ? 'due' : 'time';
    return late(jobs.map((j) => j.id)) - late([...jobs].sort((a, b) => a[key] - b[key]).map((j) => j.id));
  },
});

// ---------------------------------------------------------------- c3: averages on one machine

const listTimes = (jobs: readonly { id: string; time: number }[]) => table(['Job', 'Work (days)'], jobs.map((j) => [j.id, String(j.time)]));
const averageFinish = figureTemplate({
  id: 'T16.average-finishing-time',
  conceptId: 'c3',
  difficulty: 'easy',
  format: TWO_PLACES,
  build(rng) {
    const n = rng.int(4, 5);
    const jobs = letters(n).map((id) => ({ id, time: rng.int(2, 12), due: 0 }));
    const order = rng.shuffle(letters(n));
    const r = runOne(jobs, order);
    const starts = r.flow - r.elapsed;
    const answer = r.flow / n;
    return {
      text: `One machine at ${rng.pick(WORKSHOPS)} does ${NUMBER[n]} jobs in the order **${orderText(order)}**. All of them are in the shop at the start. How many days, on average, is a job in the shop until it is finished?`,
      tables: [listTimes(jobs)],
      conventions: ['The machine does one job at a time, without a break.', TWO_PLACES.roundingNote],
      hints: ['On which day is each job finished? A job waits for all jobs before it.'],
      working: [{ title: 'Finishing days', text: r.rows.map((x) => `${x.id} ${x.finish}`).join(', ') }, { title: 'Average', text: `(${r.rows.map((x) => x.finish).join(' + ')}) ÷ ${n} = ${r.flow} ÷ ${n} = ${toDecimals(answer, 2)}` }],
      explanation: `The time from the start to the end of a job, waiting included, is its flow time. The average flow time is ${toDecimals(answer, 2)} days.`,
      answer,
      errors: [
        err(r.elapsed / n, 'Took the average of the working times.', 'That leaves out the days in which a job waits for those before it.', true),
        err(starts / n, 'Took the days on which the jobs start.', 'A job leaves the shop when it is finished, not when it is begun.'),
        err(r.flow / (n - 1), `Divided by ${n - 1}.`, `There are ${n} jobs. The first one counts too, though it does not wait.`),
        err((r.flow - r.elapsed) / (n - 1), 'Left out the last job.', 'The last job is in the shop longest, and it belongs to the average.'),
      ],
    };
  },
  check: (q) => {
    const order = readOrder(q);
    const time = new Map((q.prompt.tables?.[0]?.rows ?? []).map((r) => [r[0] as string, Number(r[1])]));
    // The job in place i is waited for by itself and by all behind it.
    return sum(order.map((id, i) => (time.get(id) as number) * (order.length - i))) / order.length;
  },
});

/** The rules for which a delay is asked. The last two occur more by habit than by plan. */
const DELAY_RULE = {
  due: { say: RULE.due.say, key: RULE.due.key, figure: null },
  short: { say: RULE.short.say, key: RULE.short.key, figure: null },
  slack: { say: RULE.slack.say, key: slackOf, figure: 'Slack' },
  ratio: { say: RULE.ratio.say, key: criticalRatio, figure: 'Critical ratio' },
  last: { say: 'by the rule “last come, first served”', key: (j: DueJob) => -j.id.charCodeAt(0), figure: null },
  long: { say: 'by the longest processing time', key: (j: DueJob) => -j.time, figure: null },
} as const;
type DelayRule = keyof typeof DELAY_RULE;
const averageDelay = figureTemplate({
  id: 'T16.average-delay-under-a-rule',
  conceptId: 'c3',
  difficulty: 'medium',
  format: TWO_PLACES,
  build(rng) {
    const jobs = drawDue(rng, 5, 2, 9);
    if (!jobs) return null;
    const rule = rng.pick(['due', 'due', 'short', 'short', 'slack', 'ratio', 'last', 'long'] as const);
    const { say, key, figure } = DELAY_RULE[rule];
    if (new Set(jobs.map((j) => toDecimals(key(j), 2))).size < 5) return null;
    const order = orderBy(jobs, key);
    const r = runOne(jobs, order);
    if (r.lateJobs < 2 || r.lateJobs === 5) return null;
    const answer = r.late / 5;
    return {
      text: `${rng.pick(WORKSHOPS)} has five jobs for one machine and does them ${say}. The letters show the order in which they came in. What is the average delay of a job, in days?`,
      tables: [dueTable(jobs)],
      conventions: [RIGHT_AWAY, `${EARLY_IS_NIL} The average is taken over all five jobs.`, TWO_PLACES.roundingNote],
      hints: ['Put the jobs in order, find the day on which each ends, and compare it with the promise.'],
      working: [
        ...(figure && (rule === 'slack' || rule === 'ratio') ? [{ title: figure, text: jobs.map((j) => ruleValue(rule, j)).join('; ') }] : []),
        { title: 'Order', text: orderText(order) },
        { title: 'End and promise', text: r.rows.map((x) => `${x.id} ${x.finish} against ${x.due}`).join(', ') },
        { title: 'Delays', text: `${r.rows.map((x) => x.late).join(' + ')} = ${r.late}; ${r.late} ÷ 5 = ${toDecimals(answer, 2)}` },
      ],
      explanation: `${cap(NUMBER[r.lateJobs] ?? '')} jobs are late, by ${r.late} days together. Over five jobs that is ${toDecimals(answer, 2)} days each.`,
      answer,
      errors: [
        err(r.late / r.lateJobs, 'Divided by the late jobs only.', 'The question asks for the average over all five jobs.', true),
        err(sum(r.rows.map((x) => x.finish - x.due)) / 5, 'Let early jobs make up for late ones.', 'A job that is early has a delay of nil, not a negative one.'),
        err(runOne(jobs, letters(5)).late / 5, 'Took the jobs in the order of the table.', `The shop works ${say}.`),
        err(r.flow / 5, 'Took the average finishing time.', 'The delay is only the time after the promised day.'),
        err(Math.max(...r.rows.map((x) => x.late)), 'Gave the longest delay.', 'The average of all delays is asked for.'),
      ],
    };
  },
  check: (q) => {
    const jobs = readDue(q);
    const key = DELAY_RULE[(Object.keys(DELAY_RULE) as DelayRule[]).find((k) => q.prompt.text.includes(DELAY_RULE[k].say)) as DelayRule].key;
    return sum(jobs.map((j) => Math.max(0, sum(jobs.filter((x) => key(x) <= key(j)).map((x) => x.time)) - j.due))) / 5;
  },
});

const jobsInShop = figureTemplate({
  id: 'T16.average-number-of-jobs-in-the-shop',
  conceptId: 'c3',
  difficulty: 'complex',
  format: TWO_PLACES,
  build(rng) {
    const n = rng.int(4, 5);
    const jobs = letters(n).map((id) => ({ id, time: rng.int(2, 14), due: 0 }));
    if (new Set(jobs.map((j) => j.time)).size < n) return null;
    const order = orderBy(jobs, (j) => j.time);
    const r = runOne(jobs, order);
    const listed = runOne(jobs, letters(n));
    const answer = r.flow / r.elapsed;
    return {
      text: `${rng.pick(WORKSHOPS)} has ${NUMBER[n]} jobs for one machine. It takes the shortest job first. How many jobs are in the shop on average, from the start until the last one is finished?`,
      tables: [listTimes(jobs)],
      conventions: ['All jobs are in the shop at the start, and each leaves when it is finished.', TWO_PLACES.roundingNote],
      hints: ['Add up the days that each job spends in the shop. Over how many days are they spread?'],
      working: [
        { title: 'Order and ends', text: r.rows.map((x) => `${x.id} ${x.finish}`).join(', ') },
        { title: 'Days in the shop, all jobs', text: `${r.rows.map((x) => x.finish).join(' + ')} = ${r.flow}` },
        { title: 'Average number', text: `${r.flow} ÷ ${r.elapsed} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `Total flow time ÷ total elapsed time gives the average number of jobs in the shop: ${r.flow} ÷ ${r.elapsed} = ${toDecimals(answer, 2)}. No other order gives a lower figure.`,
      answer,
      errors: [
        err(listed.flow / listed.elapsed, 'Took the jobs in the order of the table.', 'The shop takes the shortest job first.', true),
        err(r.flow / n, 'Divided by the number of jobs.', 'That gives the average days of a job, not the average number of jobs.'),
        err((r.flow - r.elapsed) / r.elapsed, 'Left out the job on the machine.', 'A job that is being worked on is in the shop too.'),
        err(n / 2, 'Halved the number of jobs.', 'The number falls step by step, but the steps are not equally long.'),
        err(r.elapsed / n, 'Took the average working time.', 'That is a number of days, not of jobs.'),
      ],
    };
  },
  check: (q) => {
    const times = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1])).sort((a, b) => a - b);
    // While the i-th job is on the machine, it and all behind it are in the shop.
    return sum(times.map((t, i) => t * (times.length - i))) / sum(times);
  },
});

interface Weighed { id: string; time: number; weight: number }
const readWeighed = (rows: readonly string[][]): Weighed[] => rows.map((r) => ({ id: r[0] as string, time: Number(r[1]), weight: Number(r[2]) }));
const weightedOrder = computedTextTemplate({
  id: 'T16.order-with-weights',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const jobs: Weighed[] = letters(5).map((id) => ({ id, time: rng.int(4, 30), weight: rng.int(1, 5) }));
    const ratios = jobs.map((j) => j.time / j.weight).sort((a, b) => a - b);
    if (new Set(jobs.map((j) => j.time)).size < 5 || ratios.some((x, i) => i > 0 && x - at(ratios, i - 1) < 0.15) || new Set(jobs.map((j) => j.time * j.weight)).size < 5) return null;
    const by = (key: (j: Weighed) => number) => orderText(orderBy(jobs, key));
    const right = by((j) => j.time / j.weight);
    const heavy = by((j) => -j.weight * 100 + j.time);
    return {
      text: `Five jobs wait at one machine at ${rng.pick(WORKSHOPS)}. A weight from 1 to 5 shows how much each matters. Which order gives the lowest weighted average finishing time?`,
      tables: [table(['Job', 'Work (hours)', 'Weight'], jobs.map((j) => [j.id, String(j.time), String(j.weight)]))],
      conventions: ['Weighted average: each finishing time is multiplied by the weight of its job. The sum is divided by the sum of the weights.'],
      hints: ['A job should come early if it is short, and also if it weighs much. Which one figure joins the two?'],
      working: [{ title: 'Hours for each point of weight', text: jobs.map((j) => `${j.id} ${j.time} ÷ ${j.weight} = ${toDecimals(j.time / j.weight, 2)}`).join('; ') }, { title: 'In rising order', text: right }],
      explanation: `Divide the time by the weight, and start with the lowest result: ${right}. If all weights were the same, this would be the rule of the shortest job first.`,
      correct: right,
      errors: [
        err(by((j) => j.time), 'Looked only at the times.', 'The weights count as well. A longer job may go first if it weighs much.', true),
        err(heavy, 'Looked at the weights first and at the times only for equal weights.', 'A heavy job that is very long would hold up all the others.'),
        err(by((j) => j.time * j.weight), 'Multiplied time and weight.', 'A high weight should bring a job forward, so the time is divided by it.'),
        err(by((j) => -j.time / j.weight), 'Started with the highest ratio.', 'The lowest ratio of time to weight goes first.'),
      ],
    };
  },
  check: (q) => {
    const jobs = readWeighed(q.prompt.tables?.[0]?.rows ?? []);
    const cost = (ids: readonly string[]) => { let t = 0; return sum(ids.map((id) => { const j = jobs.find((x) => x.id === id) as Weighed; t += j.time; return t * j.weight; })); };
    // No exchange of neighbours lowers the weighted sum of the answer, and each of the other options has a higher one.
    const best = [...q.options].sort((a, b) => cost(a.text.split(' – ')) - cost(b.text.split(' – ')))[0]?.text ?? '';
    const ids = best.split(' – ');
    const settled = ids.every((_, i) => i === 0 || cost(ids) < cost(ids.map((x, k) => (k === i ? at(ids, i - 1) : k === i - 1 ? at(ids, i) : x))));
    return settled ? best : '';
  },
});

const weightedMean = figureTemplate({
  id: 'T16.weighted-average-finishing-time',
  conceptId: 'c3',
  difficulty: 'complex',
  format: TWO_PLACES,
  build(rng) {
    const jobs: Weighed[] = letters(4).map((id) => ({ id, time: rng.int(3, 24), weight: rng.int(1, 5) }));
    const ratio = (j: Weighed) => j.time / j.weight;
    const ratios = jobs.map(ratio).sort((a, b) => a - b);
    if (ratios.some((x, i) => i > 0 && x - at(ratios, i - 1) < 0.15) || new Set(jobs.map((j) => j.weight)).size < 3 || new Set(jobs.map((j) => j.time)).size < 4) return null;
    const ends = (ids: readonly string[]) => { let t = 0; return ids.map((id) => { const j = jobs.find((x) => x.id === id) as Weighed; t += j.time; return { ...j, end: t }; }); };
    const points = sum(jobs.map((j) => j.weight));
    const mean = (ids: readonly string[]) => sum(ends(ids).map((j) => j.end * j.weight)) / points;
    const order = orderBy(jobs, ratio);
    const rows = ends(order);
    const total = sum(rows.map((j) => j.end * j.weight));
    const shortest = orderBy(jobs, (j) => j.time);
    if (order.join('') === letters(4).join('') || order.join('') === shortest.join('')) return null;
    const answer = total / points;
    return {
      text: `Four jobs wait at one machine at ${rng.pick(WORKSHOPS)}. The weights show how much each matters. The shop chooses the order with the lowest weighted average finishing time. How many hours is this average?`,
      tables: [table(['Job', 'Work (hours)', 'Weight'], jobs.map((j) => [j.id, String(j.time), String(j.weight)]))],
      conventions: [RIGHT_AWAY, 'Weighted average: each finishing time is multiplied by the weight of its job. The sum is divided by the sum of the weights.', TWO_PLACES.roundingNote],
      hints: ['Divide the hours of each job by its weight, and begin with the lowest result. Then find the hour at which each job ends.'],
      working: [
        { title: 'Hours ÷ weight', text: jobs.map((j) => `${j.id} ${j.time} ÷ ${j.weight} = ${toDecimals(ratio(j), 2)}`).join('; ') },
        { title: 'Order and ends', text: rows.map((j) => `${j.id} ${j.end}`).join(', ') },
        { title: 'Ends × weights', text: `${rows.map((j) => `${j.end} × ${j.weight}`).join(' + ')} = ${total}` },
        { title: 'Average', text: `${total} ÷ ${points} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The lowest ratio of time to weight goes first: ${orderText(order)}. The weighted finishing times add up to ${total}, and the weights to ${points}.`,
      answer,
      errors: [
        err(mean(shortest), 'Put the shortest job first and left the weights out of the order.', `The order follows time ÷ weight: ${orderText(order)}.`, true),
        err(sum(rows.map((j) => j.end)) / 4, 'Took the plain average.', 'Each finishing time counts as often as the weight of its job says.'),
        err(total / 4, 'Divided by the number of jobs.', `The sum is divided by the weights, ${points} in all.`),
        err(mean(letters(4)), 'Kept the order of the table.', `The best order is ${orderText(order)}.`),
        err(sum(jobs.map((j) => j.time * j.weight)) / points, 'Weighed the working times.', 'The finishing times are weighed. They contain the wait for the jobs before.'),
      ],
    };
  },
  check: (q) => {
    const jobs = readWeighed(q.prompt.tables?.[0]?.rows ?? []);
    // Each pair of jobs: the later one waits for the earlier one. The cheaper way round is taken for every pair.
    const pairs = jobs.flatMap((a, i) => jobs.slice(i + 1).map((b) => Math.min(a.time * b.weight, b.time * a.weight)));
    return (sum(jobs.map((j) => j.time * j.weight)) + sum(pairs)) / sum(jobs.map((j) => j.weight));
  },
});

// ---------------------------------------------------------------- c4: Johnson's rule on two machines

const firstOrLast = computedTextTemplate({
  id: 'T16.first-or-last-place',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const shop = pickShop(rng);
    const jobs = drawTwo(rng, 5);
    if (!jobs) return null;
    const first = rng.bool();
    const order = johnson(jobs);
    const right = at(order, first ? 0 : -1);
    const least = (f: (j: ShopJob) => number) => at(orderBy(jobs, f), 0);
    const [own, other] = first ? [0, 1] : [1, 0];
    const names = [low(shop.steps[0]), low(shop.steps[1])] as const;
    const time = jobs.find((j) => j.id === right)?.times[own] as number;
    const slips: [string, string, string][] = [
      [least((j) => j.times[other] as number), `Took the smallest time for ${names[other]}.`, `A small time for ${names[other]} sends a job to the ${first ? 'end' : 'front'}.`],
      [at(order, first ? -1 : 0), 'Exchanged the front and the end.', `Small times for ${names[0]} go to the front, and small times for ${names[1]} to the end.`],
      [least((j) => -(j.times[own] as number)), `Took the longest time for ${names[own]}.`, 'The rule looks for the smallest time.'],
      [least((j) => sum(j.times)), 'Added up the two times of each job.', 'The rule compares single times and does not add them.'],
      [least((j) => -sum(j.times)), 'Took the job with the most work.', 'The rule looks for the smallest single time.'],
      ...order.map((id): [string, string, string] => [id, 'Passed over a smaller time.', `The time that settles it is ${time}, for job ${right}.`]),
    ];
    const seen = new Set([right]);
    const wrong = slips.filter(([id]) => !seen.has(id) && seen.add(id));
    return {
      text: `${intro(shop, 5, 2)} Which job does Johnson’s rule put in the **${first ? 'first' : 'last'}** place?`,
      tables: [shopTable(shop, jobs)],
      conventions: [ONE_AT_A_TIME],
      hints: ['Which machine must get work quickly at the start, and which is still busy at the end?'],
      working: [{ title: 'Places in turn', text: pickText(byHand(jobs).picks, names) }, { title: 'Order', text: orderText(order) }],
      explanation: `Job ${right}. ${first ? `It is the one that is over soonest at ${names[0]} among the jobs that take longer at ${names[1]}, so ${names[1]} can start early.` : `It has the smallest time at ${names[1]} among the jobs that take longer at ${names[0]}, so little is left to do when ${names[0]} has finished.`}`,
      correct: `Job ${right}`,
      errors: wrong.map(([id, m, w], i) => err(`Job ${id}`, m, w, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const { order } = byHand(readShop(q));
    return `Job ${at(order, q.prompt.text.includes('**first**') ? 0 : -1)}`;
  },
});

const johnsonOrder = computedTextTemplate({
  id: 'T16.order-by-johnsons-rule',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const shop = pickShop(rng);
    const jobs = drawTwo(rng, rng.int(5, 6));
    if (!jobs) return null;
    const order = johnson(jobs);
    const names = [low(shop.steps[0]), low(shop.steps[1])] as const;
    const front = byHand(jobs).picks.filter((p) => p.machine === 0).map((p) => p.id);
    const back = order.filter((id) => !front.includes(id));
    return {
      text: `${intro(shop, jobs.length, 2)} In which order does Johnson’s rule place the jobs?`,
      tables: [shopTable(shop, jobs)],
      conventions: [ONE_AT_A_TIME],
      hints: [`Look for the smallest time in the whole table. Does it stand under ${names[0]} or under ${names[1]}?`],
      working: [{ title: 'Smallest time left, in turn', text: pickText(byHand(jobs).picks, names) }, { title: 'Order', text: orderText(order) }],
      explanation: `Small times for ${names[0]} go to the front, and small times for ${names[1]} go to the back: ${orderText(order)}.`,
      correct: orderText(order),
      errors: [
        err(orderText([...front, ...[...back].reverse()]), 'Filled the places at the back from the front.', `The smallest time for ${names[1]} goes to the very end, the next one before it.`, true),
        err(orderText([...order].reverse()), 'Exchanged the front and the back.', `A small time for ${names[0]} brings a job to the front.`),
        err(orderText(orderBy(jobs, (j) => j.times[0] as number)), `Looked only at ${names[0]}.`, `Jobs that are shorter for ${names[1]} belong at the back.`),
        err(orderText(orderBy(jobs, (j) => sum(j.times))), 'Added up the two times of each job.', 'The rule compares single times and does not add them.'),
        err(orderText(orderBy(jobs, (j) => -(j.times[1] as number))), `Looked only at ${names[1]}.`, `Jobs that are shorter for ${names[0]} belong at the front, the shortest first.`),
      ],
    };
  },
  check: (q) => orderText(byHand(readShop(q)).order),
});

// ---------------------------------------------------------------- c5: elapsed and idle time

const elapsedInOrder = figureTemplate({
  id: 'T16.elapsed-time-of-an-order',
  conceptId: 'c5',
  difficulty: 'medium',
  format: WHOLE,
  build(rng) {
    const shop = pickShop(rng);
    const jobs = drawTwo(rng, 4, 2, 11);
    if (!jobs) return null;
    const order = rng.shuffle(letters(4));
    const run = runShop(jobs, order);
    const [one, two] = [low(shop.steps[0]), low(shop.steps[1])];
    const lastB = jobs.find((j) => j.id === at(order, -1))?.times[1] as number;
    const firstA = jobs.find((j) => j.id === at(order, 0))?.times[0] as number;
    const rows = run.rows.map((r) => `${r.id} ${r.in[1]} to ${r.out[1]}`).join(', ');
    return {
      text: `${intro(shop, 4, 2)} They are done in the order **${orderText(order)}**. How many ${shop.unit} pass from the start until the last job is finished?`,
      tables: [shopTable(shop, jobs)],
      conventions: [ONE_AT_A_TIME, TIMES_FULL],
      hints: ['A job starts on the second machine when it has left the first and the job before it has left the second. Take the later of the two.'],
      working: [{ title: cap(one), text: run.rows.map((r) => `${r.id} ${r.in[0]} to ${r.out[0]}`).join(', ') }, { title: cap(two), text: rows }],
      explanation: `The last job, ${at(order, -1)}, leaves ${two} at ${run.elapsed}. So the four jobs take ${run.elapsed} ${shop.unit}.`,
      answer: run.elapsed,
      errors: [
        err(sum(col(jobs, 0)) + lastB, `Let the last job go to ${two} at once.`, `When it arrives, ${two} is still busy with the job before it.`, true),
        err(firstA + sum(col(jobs, 1)), `Took ${two} to be busy without a break.`, `Between two jobs, ${two} must wait for the next one to arrive.`),
        err(sum(col(jobs, 0)) + sum(col(jobs, 1)), 'Added up all the times.', 'The two machines work at the same time on different jobs.'),
        err(runShop(jobs, letters(4)).elapsed, 'Took the jobs in the order of the table.', `They are done in the order ${orderText(order)}.`),
        err(run.elapsed + (run.idle[1] as number), 'Added the idle time once more.', 'The waits are already contained in the times of the clock.'),
      ],
    };
  },
  check: (q) => {
    const jobs = readShop(q);
    const order = readOrder(q).map((id) => jobs.find((j) => j.id === id) as ShopJob);
    // Longest chain: some first times, then from one job on the second times.
    return Math.max(...order.map((_, i) => sum(col(order.slice(0, i + 1), 0)) + sum(col(order.slice(i), 1))));
  },
});

const idleSecond = figureTemplate({
  id: 'T16.idle-time-of-the-second-machine',
  conceptId: 'c5',
  difficulty: 'medium',
  format: WHOLE,
  build(rng) {
    const shop = pickShop(rng);
    const jobs = drawTwo(rng, 4, 2, 11);
    if (!jobs) return null;
    const order = rng.shuffle(letters(4));
    const run = runShop(jobs, order);
    const two = low(shop.steps[1]);
    const idle = run.idle[1] as number;
    const wait = run.rows[0]?.in[1] as number;
    if (idle === wait) return null;
    const jobsWait = sum(run.rows.map((r) => (r.in[1] as number) - (r.out[0] as number)));
    const gaps = run.rows.map((r, i) => (r.in[1] as number) - (i === 0 ? 0 : (run.rows[i - 1]?.out[1] as number)));
    return {
      text: `${intro(shop, 4, 2)} They are done in the order **${orderText(order)}**. For how many ${shop.unit} in all is the machine for ${two} idle?`,
      tables: [shopTable(shop, jobs)],
      conventions: [ONE_AT_A_TIME, TIMES_FULL, IDLE_MEANING],
      hints: [`When does each job reach ${two}, and when is the machine free for it?`],
      working: [
        { title: `Start and end at ${two}`, text: run.rows.map((r) => `${r.id} ${r.in[1]} to ${r.out[1]}`).join(', ') },
        { title: 'Waits before each job', text: `${gaps.join(' + ')} = ${idle}` },
        { title: 'Check', text: `${run.elapsed} in all − ${sum(col(jobs, 1))} at work = ${idle}` },
      ],
      explanation: `The machine waits ${wait} ${shop.unit} for the first job and ${idle - wait} more between the jobs. Total time less working time gives the same ${idle}.`,
      answer: idle,
      errors: [
        err(idle - wait, 'Left out the wait before the first job.', `The machine stands still from the start until job ${order[0]} arrives.`, true),
        err(wait, 'Counted only the wait before the first job.', 'It waits again when a job has not yet arrived.'),
        err(run.idle[0] as number, 'Took the other machine.', `That is how long ${low(shop.steps[0])} has nothing more to do at the end.`),
        err(jobsWait, 'Took the time for which the jobs wait.', 'A job that waits does not make the machine idle. The machine is then busy with another job.'),
        err(idle + (run.idle[0] as number), 'Added the idle time of both machines.', `Only the machine for ${two} is asked for.`),
      ],
    };
  },
  check: (q) => {
    const jobs = readShop(q);
    const order = readOrder(q).map((id) => jobs.find((j) => j.id === id) as ShopJob);
    return Math.max(...order.map((_, i) => sum(col(order.slice(0, i + 1), 0)) - sum(col(order.slice(0, i), 1))));
  },
});

const leastTwo = figureTemplate({
  id: 'T16.least-elapsed-time',
  conceptId: 'c5',
  difficulty: 'complex',
  format: WHOLE,
  build(rng) {
    const shop = pickShop(rng);
    const jobs = drawTwo(rng, 5, 2, 11);
    if (!jobs) return null;
    const order = johnson(jobs);
    const run = runShop(jobs, order);
    const time = (o: readonly string[]) => runShop(jobs, o).elapsed;
    return {
      text: `${intro(shop, 5, 2)} What is the shortest total time, in ${shop.unit}, in which all five can be finished?`,
      tables: [shopTable(shop, jobs)],
      conventions: [ONE_AT_A_TIME, TIMES_FULL],
      hints: ['First find the best order with Johnson’s rule. Then write down the times on both machines.'],
      working: [
        { title: 'Order', text: orderText(order) },
        { title: shop.steps[0], text: run.rows.map((r) => `${r.id} ${r.in[0]} to ${r.out[0]}`).join(', ') },
        { title: shop.steps[1], text: run.rows.map((r) => `${r.id} ${r.in[1]} to ${r.out[1]}`).join(', ') },
      ],
      explanation: `In the order ${orderText(order)} the last job ends at ${run.elapsed}. No other order ends sooner.`,
      answer: run.elapsed,
      errors: [
        err(time(letters(5)), 'Kept the order of the table.', `The order ${orderText(order)} ends ${time(letters(5)) - run.elapsed} ${time(letters(5)) - run.elapsed === 1 ? shop.unit.slice(0, -1) : shop.unit} sooner.`, true),
        err(time(orderBy(jobs, (j) => sum(j.times))), 'Put the job with the least work first.', 'Johnson’s rule compares single times and does not add them.'),
        err(time([...order].reverse()), 'Exchanged the front and the back.', 'A small time on the first machine brings a job to the front.'),
        err(Math.max(sum(col(jobs, 0)), sum(col(jobs, 1))), 'Took the longer of the two columns.', 'One machine must always wait: the second at the start, the first at the end.'),
        err(sum(col(jobs, 0)) + Math.min(...col(jobs, 1)), 'Added the last job to the first column.', `The last job must wait for the job before it at ${low(shop.steps[1])}.`),
      ],
    };
  },
  check: (q) => leastElapsed(readShop(q)).elapsed,
});

// ---------------------------------------------------------------- c6: three machines

interface Range { lo: number; hi: number }
const fits = ([a, b, c]: readonly [Range, Range, Range]) => a.lo >= b.hi || c.lo >= b.hi;
const conditionMet = computedTextTemplate({
  id: 'T16.when-three-become-two',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const shop = pickShop(rng);
    const range = (lo: number, hi: number): Range => ({ lo, hi });
    const mid = () => range(rng.int(1, 4), rng.int(6, 8));
    type Set3 = [Range, Range, Range];
    const good = (): Set3 => {
      const b = mid();
      const [slow, any] = [range(b.hi + rng.int(0, 2), rng.int(12, 16)), range(rng.int(1, b.hi - 2), rng.int(9, 15))];
      return rng.bool() ? [slow, b, any] : [any, b, slow];
    };
    // Both outer machines have a shortest time below the longest on the second, however long their longest times are.
    const bad = (kind: 0 | 1 | 2): Set3 => {
      const b = mid();
      if (kind === 0) return [range(b.hi - rng.int(1, 2), rng.int(13, 17)), b, range(b.hi - rng.int(1, 3), rng.int(12, 17))];
      if (kind === 1) return [range(b.lo + 1, b.hi + rng.int(1, 3)), b, range(b.lo + 1, b.hi + rng.int(1, 3))];
      return [range(rng.int(1, 2), b.hi - 1), range(b.lo + 2, b.hi), range(rng.int(1, 3), b.hi + rng.int(2, 6))];
    };
    const sets = rng.shuffle([good(), bad(0), bad(1), bad(2)]);
    if (sets.filter(fits).length !== 1 || sets.some((s) => s.some((r) => r.lo >= r.hi))) return null;
    const right = sets.findIndex(fits);
    const s = sets[right] as Set3;
    const why = (x: Set3) => `The longest time on the second machine is ${x[1].hi}. The shortest are ${x[0].lo} on the first and ${x[2].lo} on the third, both below it.`;
    const side = s[0].lo >= s[1].hi ? 0 : 2;
    const show = (r: Range) => `${r.lo} to ${r.hi}`;
    return {
      text: `Four lists of jobs, P, Q, R and S, must each go through ${low(shop.steps[0])}, ${low(shop.steps[1])} and ${low(shop.steps[2])}, in this order. The table shows the shortest and the longest time on each machine. For which list is the condition met for using Johnson’s rule on two made-up machines?`,
      tables: [table(['List', ...shop.steps.map((x) => `${x} (${shop.unit})`)], sets.map((x, i) => ['PQRS'.charAt(i), ...x.map(show)]))],
      conventions: [ONE_AT_A_TIME],
      hints: ['The second machine must never be the narrow point. Which two figures show that?'],
      working: [{ title: 'Condition', text: 'The shortest time on the first or on the third machine is at least the longest time on the second.' }, ...sets.map((x, i) => ({ title: `List ${'PQRS'.charAt(i)}`, text: `second machine at most ${x[1].hi}; first at least ${x[0].lo}, third at least ${x[2].lo}: ${fits(x) ? 'met' : 'not met'}` }))],
      explanation: `List ${'PQRS'.charAt(right)}. No job takes longer than ${s[1].hi} on the second machine, and every job takes ${s[side].lo} or more on the ${side === 0 ? 'first' : 'third'}. One of the two conditions is enough.`,
      correct: `List ${'PQRS'.charAt(right)}`,
      errors: sets.flatMap((x, i) => (i === right ? [] : [err(`List ${'PQRS'.charAt(i)}`, x[0].hi > x[1].hi && x[2].hi > x[1].hi ? 'Compared the longest times with each other.' : 'Did not compare the shortest time with the longest one.', why(x), x === sets.find((y) => y !== s && y[0].hi > 12 && y[2].hi > 11) ? true : undefined)])),
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => {
      const [a, b, c] = r.slice(1).map((x) => x.split(' to ').map(Number)) as [number[], number[], number[]];
      return (a[0] as number) >= (b[1] as number) || (c[0] as number) >= (b[1] as number);
    });
    return rows.length === 1 ? `List ${rows[0]?.[0]}` : '';
  },
});

const madeUp = (jobs: readonly ShopJob[]) => twoFromThree(jobs).map((j) => `${j.id} ${j.times[0]} and ${j.times[1]}`).join('; ');
const conditionText = (jobs: readonly ShopJob[]) => {
  const [a, b, c] = [Math.min(...col(jobs, 0)), Math.max(...col(jobs, 1)), Math.min(...col(jobs, 2))];
  return a >= b ? `the shortest time on the first machine, ${a}, is not below the longest on the second, ${b}` : `the shortest time on the third machine, ${c}, is not below the longest on the second, ${b}`;
};
const pairOf = (jobs: readonly ShopJob[], a: number, b: number): ShopJob[] => jobs.map((j) => ({ id: j.id, times: [j.times[a] as number, j.times[b] as number] }));

const threeOrder = computedTextTemplate({
  id: 'T16.order-on-three-machines',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const shop = pickShop(rng);
    const jobs = drawThree(rng, 5);
    if (!jobs) return null;
    const two = twoFromThree(jobs);
    const order = johnson(two);
    return {
      text: `${intro(shop, 5, 3)} In which order does Johnson’s rule, applied to two made-up machines, place the jobs?`,
      tables: [shopTable(shop, jobs)],
      conventions: [ONE_AT_A_TIME],
      hints: ['Add the second time to the first, and the second time to the third. Then go on as with two machines.'],
      working: [
        { title: 'May the rule be used?', text: `Yes: ${conditionText(jobs)}.` },
        { title: 'Made-up times, first + second and second + third', text: madeUp(jobs) },
        { title: 'Places in turn', text: pickText(byHand(two).picks, ['the first sum', 'the second sum']) },
      ],
      explanation: `With the sums as times of two machines, the rule gives ${orderText(order)}.`,
      correct: orderText(order),
      errors: [
        err(orderText(johnson(pairOf(jobs, 0, 2))), 'Left out the second machine.', 'Its times belong to both sums.', true),
        err(orderText(johnson(pairOf(jobs, 0, 1))), 'Left out the third machine.', 'The second sum is the time on the second and the third machine together.'),
        err(orderText(orderBy(two, (j) => j.times[0] as number)), 'Looked only at the first sum.', 'Jobs with a smaller second sum belong at the back.'),
        err(orderText([...order].reverse()), 'Exchanged the front and the back.', 'A small first sum brings a job to the front.'),
        err(orderText(orderBy(jobs, (j) => sum(j.times))), 'Put the job with the least work first.', 'The rule compares the two sums and not the total of three times.'),
        err(orderText(johnson(pairOf(jobs, 1, 2))), 'Left out the first machine.', 'The first sum is the time on the first and the second machine together.'),
      ],
    };
  },
  check: (q) => orderText(byHand(readShop(q).map(({ id, times: [a = NaN, b = NaN, c = NaN] }) => ({ id, times: [a + b, b + c] }))).order),
});

const leastThree = figureTemplate({
  id: 'T16.least-elapsed-time-on-three-machines',
  conceptId: 'c6',
  difficulty: 'complex',
  format: WHOLE,
  build(rng) {
    const shop = pickShop(rng);
    const jobs = drawThree(rng, 4);
    if (!jobs) return null;
    const two = twoFromThree(jobs);
    const order = johnson(two);
    const run = runShop(jobs, order);
    const time = (o: readonly string[]) => runShop(jobs, o).elapsed;
    return {
      text: `${intro(shop, 4, 3)} What is the shortest total time, in ${shop.unit}, in which all four can be finished?`,
      tables: [shopTable(shop, jobs)],
      conventions: [ONE_AT_A_TIME, TIMES_FULL],
      hints: ['Find the order with the two sums. Then go back to the real times of the three machines.'],
      working: [
        { title: 'Order', text: `The sums are ${madeUp(jobs)}. This gives ${orderText(order)}.` },
        ...shop.steps.map((s, m) => ({ title: s, text: run.rows.map((r) => `${r.id} ${r.in[m]} to ${r.out[m]}`).join(', ') })),
      ],
      explanation: `In the order ${orderText(order)} the last job ends at ${run.elapsed}. The rule may be used, as ${conditionText(jobs)}.`,
      answer: run.elapsed,
      errors: [
        err(runShop(two, order).elapsed, 'Worked out the time with the made-up machines.', 'The sums count the second machine twice. They serve only to find the order.', true),
        err(time(letters(4)), 'Kept the order of the table.', `The order ${orderText(order)} is quicker.`),
        err(time([...order].reverse()), 'Exchanged the front and the back.', 'A small first sum brings a job to the front.'),
        err(Math.max(sum(col(jobs, 0)), sum(col(jobs, 2))) + Math.min(...col(jobs, 1)), 'Added the shortest middle time to the longest column.', 'A job must pass all three machines, before or after that column.'),
        err(Math.max(sum(col(jobs, 0)), sum(col(jobs, 2))), 'Took the longest column.', 'The other two machines need time before it starts or after it ends.'),
      ],
    };
  },
  check: (q) => leastElapsed(readShop(q)).elapsed,
});

// ---------------------------------------------------------------- c7: what an order costs

const wages = (rng: Rng) => rng.step(120, 260, 10);
const wagesSaved = figureTemplate({
  id: 'T16.wages-saved-by-the-best-order',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const shop = { ...pickShop(rng), unit: 'hours' as const };
    const jobs = drawTwo(rng, 4, 2, 11);
    if (!jobs) return null;
    const [w1, w2] = [wages(rng), wages(rng)];
    const order = johnson(jobs);
    const [was, now] = [runShop(jobs, letters(4)), runShop(jobs, order)];
    const saved = was.elapsed - now.elapsed;
    if (saved < 2 || w1 === w2) return null;
    const both = w1 + w2;
    return {
      text: `${intro(shop, 4, 2)} So far the jobs were done in the order A to D. The worker for ${low(shop.steps[0])} gets ${rupees(w1)} an hour and the worker for ${low(shop.steps[1])} gets ${rupees(w2)}. Both are paid from the start until the last job is finished. How much is saved by the best order?`,
      tables: [shopTable(shop, jobs)],
      conventions: [ONE_AT_A_TIME, TIMES_FULL],
      hints: ['Find the total time in both orders. Who is paid for the hours in between?'],
      working: [
        { title: 'Order A to D', text: `last job ends at hour ${was.elapsed}` },
        { title: `Order ${orderText(order)}`, text: `last job ends at hour ${now.elapsed}` },
        { title: 'Saving', text: `${saved} hours × (${w1} + ${w2}) = ${rupees(saved * both)}` },
      ],
      explanation: `The best order is ${saved} hours shorter, and both workers are paid for every hour. The hours of work on the jobs stay the same; only idle time falls.`,
      answer: saved * both,
      errors: [
        err(saved * w2, 'Counted only the second worker.', 'The first worker is paid until the last job is finished too.', true),
        err(saved * w1, 'Counted only the first worker.', 'The second worker is paid for these hours as well.'),
        err(((now.idle[0] as number) * w1 + (now.idle[1] as number) * w2), 'Took the cost of the idle time that is left.', 'The saving is the difference between the two orders.'),
        err((was.idle[0] as number) * w1 + (was.idle[1] as number) * w2, 'Took the whole idle time of the old order.', 'Some idle time is left in the best order as well.'),
        err(now.elapsed * both, 'Gave the wages for the best order.', 'The saving is the difference between the two orders.'),
      ],
    };
  },
  check: (q) => {
    const jobs = readShop(q);
    const [w1, w2] = [grab(q, /gets ₹ ([\d,]+) an hour/), grab(q, /an hour and .* gets ₹ ([\d,]+)\./)];
    return (runShop(jobs, jobs.map((j) => j.id)).elapsed - leastElapsed(jobs).elapsed) * (w1 + w2);
  },
});

const idleCost = figureTemplate({
  id: 'T16.cost-of-idle-machines',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const shop = { ...pickShop(rng), unit: 'hours' as const };
    const jobs = drawTwo(rng, 5, 2, 10);
    if (!jobs) return null;
    const [c1, c2] = [rng.step(150, 600, 25), rng.step(150, 600, 25)];
    const order = johnson(jobs);
    const run = runShop(jobs, order);
    const [i1, i2] = run.idle as [number, number];
    const wait = run.rows[0]?.in[1] as number;
    if (c1 === c2 || i1 === i2) return null;
    return {
      text: `${intro(shop, 5, 2)} They are done in the order **${orderText(order)}**, which Johnson’s rule gives. An idle hour costs ${rupees(c1)} on the machine for ${low(shop.steps[0])} and ${rupees(c2)} on the machine for ${low(shop.steps[1])}. What does the idle time cost in all?`,
      tables: [shopTable(shop, jobs)],
      conventions: [ONE_AT_A_TIME, TIMES_FULL, IDLE_MEANING],
      hints: ['Find the total time first. Each machine is idle for that time less its own hours of work.'],
      working: [
        { title: 'Total time', text: `the last job ends at hour ${run.elapsed}` },
        { title: shop.steps[0], text: `${run.elapsed} − ${sum(col(jobs, 0))} = ${i1} idle hours × ${c1} = ${rupees(i1 * c1)}` },
        { title: shop.steps[1], text: `${run.elapsed} − ${sum(col(jobs, 1))} = ${i2} idle hours × ${c2} = ${rupees(i2 * c2)}` },
      ],
      explanation: `${rupees(i1 * c1)} + ${rupees(i2 * c2)} = ${rupees(i1 * c1 + i2 * c2)}. Even in the best order the second machine waits at the start, and the first has nothing more to do at the end.`,
      answer: i1 * c1 + i2 * c2,
      errors: [
        err(i2 * c2, 'Left out the first machine.', `It is idle too, for the last ${i1} hours.`, true),
        err(i1 * c2 + i2 * c1, 'Exchanged the two costs.', `The machine for ${low(shop.steps[0])} is idle for ${i1} hours at ${rupees(c1)}.`),
        err(i1 * c1 + (i2 - wait) * c2, 'Left out the wait before the first job.', `The second machine stands still until hour ${wait}.`),
        err(i1 * c1 + wait * c2, 'Counted only the first wait of the second machine.', 'It waits again when the next job has not yet arrived.'),
        err(i1 * c1, 'Left out the second machine.', `It is idle for ${i2} hours.`),
      ],
    };
  },
  check: (q) => {
    const jobs = readShop(q);
    const all = leastElapsed(jobs).elapsed;
    const [c1, c2] = [grab(q, /costs ₹ ([\d,]+) on/), grab(q, /costs ₹ [\d,]+ on .*? and ₹ ([\d,]+) on/)];
    return (all - sum(col(jobs, 0))) * c1 + (all - sum(col(jobs, 1))) * c2;
  },
});

export const figureTemplates: Template[] = [
  startOrEnd, orderByRule, ratioOfJob, delaySaved, averageFinish, averageDelay, jobsInShop, weightedOrder, weightedMean,
  firstOrLast, johnsonOrder, elapsedInOrder, idleSecond, leastTwo, conditionMet, threeOrder, leastThree, wagesSaved, idleCost,
].map((t) => twoMarks(t as Template));
