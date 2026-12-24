/** T10 figure templates: the load of a work centre, like jobs together, progress against the plan, catching up, and the Z chart. */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { gaps, loadOf, progressOf, zChart } from '@/engine/operations/planning';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, count, err, figureTemplate, grab, pickFirm, rupees, sum } from '../C/costing.shared';
import { TENTHS, plain, twoMarks, whole } from './T11.shared';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const num = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));
export const GOODS = ['fans', 'gates', 'lamps', 'pumps', 'chairs', 'trunks', 'mixers', 'stoves', 'ladders', 'clocks'] as const;

const load = figureTemplate({
  id: 'T10.load-of-a-work-centre',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const hours = rng.pick([40, 48, 50, 80]);
    // The third order is chosen so that the three make up a whole number of hours.
    const goal = Math.round((hours * rng.pick([80, 85, 90, 95, 105, 110, 115, 120, 125])) / 100) * 60;
    const orders = [0, 1].map(() => ({ units: rng.step(60, 160, 20), minutes: rng.int(3, 6), setup: rng.step(20, 90, 5) }));
    const left = goal - loadOf(orders);
    const minutes3 = rng.int(3, 6);
    const units3 = Math.floor((left - 20) / minutes3 / 20) * 20;
    if (units3 < 40) return null;
    orders.push({ units: units3, minutes: minutes3, setup: left - units3 * minutes3 });
    const minutes = loadOf(orders);
    const share = (100 * minutes) / (hours * 60);
    const set = sum(orders.map((o) => o.setup));
    return {
      text: `The table shows the orders that a work centre of ${pickFirm(rng)} has for next week. The centre works ${hours} hours a week. How large is the **load**, as a percentage of the capacity?`,
      tables: [table(['Order', 'Units', 'Minutes a unit', 'Set-up (minutes)'], orders.map((o, i) => [`Order ${i + 1}`, String(o.units), String(o.minutes), String(o.setup)]))],
      hints: ['How many minutes do the orders take, with their set-ups?'],
      working: [
        { title: 'Running time', text: `${orders.map((o) => `${o.units} × ${o.minutes}`).join(' + ')} = ${count(minutes - set)} minutes` },
        { title: 'With set-ups', text: `${count(minutes - set)} + ${count(set)} = ${count(minutes)} minutes = ${plain(minutes / 60)} hours` },
        { title: 'Load', text: `${plain(minutes / 60)} ÷ ${hours} = ${plain(share)}%` },
      ],
      explanation: `The orders need ${plain(minutes / 60)} of ${hours} hours: ${plain(share)}%. ${share > 100 ? 'More than 100% cannot be done in the week. Work has to be moved or put off.' : 'There is still room for other work.'}`,
      answer: share,
      errors: [
        err((100 * (minutes - set)) / (hours * 60), 'Left out the set-ups.', `The machine is busy with setting up too, for ${set} minutes in all.`, true),
        err((100 * hours * 60) / minutes, 'Divided the capacity by the work.', 'The load is the work as a share of the capacity.'),
        err((100 * (minutes + 2 * set)) / (hours * 60), 'Counted the set-ups more than once.', 'Each order is set up once.'),
        err((100 * (minutes - (orders[2]?.units ?? 0) * (orders[2]?.minutes ?? 0))) / (hours * 60), 'Left out the running time of the last order.', 'All three orders have to be made in this week.'),
      ],
    };
  },
  check: (q) => {
    const r = rows(q).map((x) => x.slice(1).map(num));
    return (100 * r.reduce((a, [u = 0, m = 0, s = 0]) => a + u * m + s, 0)) / (60 * grab(q, /works (\d+) hours/));
  },
});

const TOOLS = ['blue ink', 'the 10 mm drill', 'the wide die', 'white paint', 'the round mould'] as const;
const OTHERS = ['red ink', 'the 6 mm drill', 'the narrow die', 'black paint', 'the square mould'] as const;
const grouping = figureTemplate({
  id: 'T10.like-jobs-together',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const which = rng.int(0, 4);
    const [a, b] = [TOOLS[which] as string, OTHERS[which] as string];
    const jobs = rng.pick([['a', 'b', 'a', 'b', 'a'], ['b', 'a', 'b', 'a', 'b', 'a'], ['a', 'b', 'b', 'a', 'b'], ['a', 'b', 'a', 'a', 'b']] as const).map((t) => ({ t, minutes: rng.step(30, 120, 10) }));
    const setup = rng.step(20, 60, 5);
    const run = sum(jobs.map((j) => j.minutes));
    const changes = jobs.filter((j, i) => j.t !== jobs[i - 1]?.t).length;
    const best = run + 2 * setup;
    return {
      text: `A machine at ${pickFirm(rng)} has the jobs of the table for today. Each change between ${a} and ${b} takes a set-up of ${setup} minutes, and so does the first job of the day. In the order of the table, it is set up ${changes} times. How many minutes does the day’s work take if like jobs are put **together**?`,
      tables: [table(['Job', 'Needs', 'Running time (minutes)'], jobs.map((j, i) => [String(i + 1), j.t === 'a' ? a : b, String(j.minutes)]))],
      hints: ['How many set-ups are left?'],
      working: [
        { title: 'Running time', text: `${jobs.map((j) => j.minutes).join(' + ')} = ${count(run)} minutes` },
        { title: 'Set-ups', text: `One for ${a} and one for ${b}: 2 × ${setup} = ${2 * setup}` },
        { title: 'Together', text: `${count(run)} + ${2 * setup} = ${count(best)} minutes` },
      ],
      explanation: `Two set-ups are enough, so the work takes ${count(best)} minutes instead of ${count(run + changes * setup)}. The running time stays the same: only set-ups are saved.`,
      answer: best,
      errors: [
        err(run + changes * setup, 'Kept the order of the table.', `That needs ${changes} set-ups. Like jobs one after the other need only 2.`, true),
        err(run + setup, 'Counted one set-up only.', `The machine starts with one of the two and has to be changed once: 2 set-ups.`),
        err(run, 'Left out the set-ups.', 'The first job and the change still take time.'),
        err(run + 3 * setup, 'Counted three set-ups.', 'There are only two kinds of work, so one start and one change are enough.'),
      ],
    };
  },
  check: (q) => rows(q).reduce((a, r) => a + num(r[2]), 0) + new Set(rows(q).map((r) => r[1])).size * grab(q, /set-up of (\d+) minutes/),
});

const behind = figureTemplate({
  id: 'T10.days-behind-the-plan',
  conceptId: 'c7',
  difficulty: 'easy',
  format: TENTHS,
  build(rng) {
    const daily = rng.step(20, 80, 5);
    const days = rng.pick([20, 24, 25, 30]);
    const gone = rng.int(8, days - 6);
    const made = daily * gone - rng.int(1, 5) * (daily / 5) - daily * rng.int(0, 3);
    const p = progressOf(daily * days, days, gone, made);
    if (!whole(made) || p.daysBehind <= 0.5) return null;
    return {
      text: `${pickFirm(rng)} has to make ${count(daily * days)} ${rng.pick(GOODS)} in ${days} working days, with the same number planned for each day. After ${gone} days, ${count(made)} are ready. By how many **days** is the order behind the plan?`,
      hints: ['How many should be ready by now?'],
      working: [
        { title: 'Plan', text: `${count(daily * days)} ÷ ${days} = ${daily} a day. After ${gone} days: ${count(p.due)}` },
        { title: 'Gap', text: `${count(p.due)} − ${count(made)} = ${count(p.behind)} units` },
        { title: 'In days', text: `${count(p.behind)} ÷ ${daily} = ${plain(p.daysBehind)} days` },
      ],
      explanation: `${count(p.behind)} units are missing. At ${daily} a day, that is the work of ${plain(p.daysBehind)} days.`,
      answer: p.daysBehind,
      errors: [
        err((daily * days - made) / daily, 'Compared with the whole order.', `Only ${count(p.due)} units are due after ${gone} days.`, true),
        err(p.behind / p.rate, 'Divided by the rate that is needed from now on.', `The plan has ${daily} units a day, and the question is about days of the plan.`),
        err(p.daysBehind - 1, 'Counted one day too few as over.', `${gone} days are over, so ${count(p.due)} units are due.`),
        err(p.behind / (made / gone), 'Divided by the output reached so far.', `The plan has ${daily} units a day, and the question is about days of the plan.`),
        err(days - gone, 'Took the days that are left.', 'They say nothing about the units that are ready.'),
        err(made / daily, 'Found the days’ work that is done.', 'This has to be compared with the days that are over.'),
      ],
    };
  },
  check: (q) => {
    const [all, days, gone, made] = [grab(q, /make ([\d,]+)/), grab(q, /in (\d+) working/), grab(q, /After (\d+) days/), grab(q, /days, ([\d,]+) are ready/)];
    // The days over, less the days' work that has been done.
    return gone - (made * days) / all;
  },
});

const catchUp = figureTemplate({
  id: 'T10.rate-to-catch-up',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const daily = rng.step(20, 90, 5);
    const days = rng.pick([20, 24, 25, 30]);
    const gone = rng.int(6, days - 5);
    const total = daily * days;
    const left = days - gone;
    // The gap is a multiple of the days left, and between 8% and 40% of what is due.
    const more = rng.int(Math.ceil((daily * gone * 0.08) / left), Math.max(2, Math.floor((daily * gone * 0.4) / left)));
    const made = daily * gone - more * left;
    const p = progressOf(total, days, gone, made);
    if (more < 2 || p.rate > daily * 1.6) return null;
    return {
      text: `An order for ${count(total)} ${rng.pick(GOODS)} was planned evenly over ${days} working days at ${pickFirm(rng)}. After ${gone} days, only ${count(made)} are ready. How many have to be made **each day** from now on, so that the order is ready in time?`,
      hints: ['How many are still missing for the whole order? How many days are left?'],
      working: [
        { title: 'Still to be made', text: `${count(total)} − ${count(made)} = ${count(total - made)}` },
        { title: 'Days left', text: `${days} − ${gone} = ${days - gone}` },
        { title: 'Each day', text: `${count(total - made)} ÷ ${days - gone} = ${count(p.rate)}` },
      ],
      explanation: `${count(p.rate)} a day instead of ${daily}. The units missing so far, ${count(p.behind)}, are spread over the ${days - gone} days left.`,
      answer: p.rate,
      errors: [
        err((total - made) / days, 'Divided by all days of the plan.', `${gone} of them are over. Only ${days - gone} are left.`),
        err(daily, 'Kept to the rate of the plan.', `At ${daily} a day, ${count(p.behind)} units would still be missing at the end.`, true),
        err(daily + p.behind / days, 'Spread the gap over all days of the plan.', `It can only be made up in the ${days - gone} days left.`),
        err(daily + p.behind / gone, 'Spread the gap over the days that are over.', `It has to be made up in the ${days - gone} days still to come.`),
        err(daily + p.behind, 'Added the whole gap to each day.', 'The gap has to be made up once, and not each day.'),
      ],
    };
  },
  check: (q) => (grab(q, /for ([\d,]+) /) - grab(q, /only ([\d,]+) are/)) / (grab(q, /over (\d+) working/) - grab(q, /After (\d+) days/)),
});

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September'] as const;
const moving = figureTemplate({
  id: 'T10.total-of-twelve-months',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const at = rng.int(0, 5);
    const total = rng.step(4800, 9600, 60);
    const base = total / 12;
    const last = [0, 1, 2].map(() => Math.round((base * rng.int(80, 120)) / 100));
    const now = last.map((x) => Math.round(x * (1 + rng.pick([-12, -8, -5, 6, 9, 14]) / 100)));
    const z = zChart([...last, total - sum(last)], now);
    const end = z[2]?.moving ?? 0;
    const names = [0, 1, 2].map((i) => MONTHS[at + i] as string);
    return {
      text: `${pickFirm(rng)} keeps a Z chart of its output of ${rng.pick(GOODS)}. At the end of ${at === 0 ? 'December' : MONTHS[at - 1]}, the total of the last twelve months was ${count(total)}. The table shows the next three months. What is the total of the last twelve months at the end of **${names[2]}**?`,
      tables: [table(['Month', 'Last year', 'This year'], names.map((m, i) => [m, count(last[i] as number), count(now[i] as number)]))],
      hints: ['Each new month goes in. Which month goes out?'],
      working: [
        { title: 'Going in', text: `${now.map(count).join(' + ')} = ${count(sum(now))}` },
        { title: 'Going out', text: `${last.map(count).join(' + ')} = ${count(sum(last))}` },
        { title: 'New total', text: `${count(total)} + ${count(sum(now))} − ${count(sum(last))} = ${count(end)}` },
      ],
      explanation: `The three months of this year go in, and the same months of last year go out: ${count(end)}. The line ${end > total ? 'rises, as these months together were better than a year ago' : 'falls, as these months together were weaker than a year ago'}.`,
      answer: end,
      errors: [
        err(total + sum(now), 'Added the new months without taking the old ones out.', 'The total would then cover fifteen months.', true),
        err(total + sum(last) - sum(now), 'Exchanged the two years.', 'This year’s months go in, and last year’s go out.'),
        err(total + (now[2] as number) - (last[2] as number), 'Moved on by one month only.', `Three months have passed since the total of ${count(total)}.`),
        err(total - sum(last), 'Took the old months out and forgot the new ones.', 'The total would then cover nine months.'),
      ],
    };
  },
  check: (q) => rows(q).reduce((a, r) => a + num(r[2]) - num(r[1]), grab(q, /months was ([\d,]+)/)),
});

const deepest = figureTemplate({
  id: 'T10.largest-gap',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const plan = [0, 1, 2, 3, 4].map(() => rng.step(200, 320, 20));
    const made = plan.map((p) => p + rng.step(-60, 45, 5));
    const g = gaps(plan, made);
    const low = Math.min(...g);
    const week = g.indexOf(low);
    const single = Math.max(...plan.map((p, i) => p - (made[i] as number)));
    const last = -(g[4] as number);
    if (low > -40 || week === 0 || week === 4 || last <= 0 || -low - last < 10 || Math.abs(single + low) < 10) return null;
    const missed = sum(plan.map((p, i) => Math.max(0, p - (made[i] as number))));
    return {
      text: `Plan and output of ${rng.pick(GOODS)} at ${pickFirm(rng)} are followed over five weeks. What was the **largest shortfall** behind the plan at the end of any week, counted from the start?`,
      tables: [table(['Week', 'Planned', 'Made'], plan.map((p, i) => [String(i + 1), String(p), String(made[i])]))],
      hints: ['Add up both columns week by week, and compare the totals.'],
      working: [
        { title: 'Totals planned', text: plan.map((_, i) => count(sum(plan.slice(0, i + 1)))).join(', ') },
        { title: 'Totals made', text: made.map((_, i) => count(sum(made.slice(0, i + 1)))).join(', ') },
        { title: 'Shortfall', text: g.map((x, i) => `week ${i + 1}: ${x < 0 ? count(-x) : x === 0 ? 'none' : `none, ${count(x)} ahead`}`).join('; ') },
      ],
      explanation: `At the end of week ${week + 1}, ${count(-low)} units were missing in all. After week 5 the gap is ${count(last)}. A customer who wants the goods in week ${week + 1} feels the total gap, not that of a single week.`,
      answer: -low,
      errors: [
        err(single, 'Took the largest gap of a single week.', 'Gaps of earlier weeks have to be made up too, so they add up.', true),
        err(last, 'Took the gap at the end of week 5.', `The shortfall was larger at the end of week ${week + 1}.`),
        err(missed, 'Added only the weeks below plan.', 'Weeks above plan close a part of the gap.'),
        err(-low - (made[week + 1] as number) + (plan[week + 1] as number), 'Went one week too far.', `In week ${week + 2}, a part of the gap was closed.`),
      ],
    };
  },
  check: (q) => {
    const r = rows(q).map((x) => x.slice(1).map(num) as [number, number]);
    return Math.max(...r.map((_, i) => r.slice(0, i + 1).reduce((a, [p, m]) => a + p - m, 0)));
  },
});

const overtime = figureTemplate({
  id: 'T10.cost-of-catching-up',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const hourly = rng.int(5, 12);
    const days = rng.pick([20, 24, 25]);
    const gone = rng.int(8, days - 5);
    const daily = hourly * 8;
    const total = daily * days;
    const hours = rng.int(6, 24);
    const made = daily * gone - hours * hourly;
    const [crew, extra] = [rng.step(400, 1200, 50), rng.pick([50, 100])];
    const cost = (hours * crew * (100 + extra)) / 100;
    if (hours > 4 * (days - gone)) return null;
    return {
      text: `${pickFirm(rng)} makes ${hourly} ${rng.pick(GOODS)} an hour with one crew. An order of ${count(total)} is planned over ${days} days of 8 hours. After ${gone} days, a breakdown has left only ${count(made)} ready. The crew will now work at its normal pace for 8 hours a day and make up the gap in overtime. A normal hour of the crew costs ${rupees(crew)}, and an hour of overtime costs ${extra}% more. What will the **overtime** cost?`,
      hints: ['How many units are missing after these days?', 'How many hours do they take?'],
      working: [
        { title: 'Due', text: `${gone} × 8 × ${hourly} = ${count(daily * gone)}` },
        { title: 'Gap', text: `${count(daily * gone)} − ${count(made)} = ${count(hours * hourly)} units ÷ ${hourly} = ${hours} hours` },
        { title: 'Cost', text: `${hours} × ${rupees((crew * (100 + extra)) / 100)} = ${rupees(cost)}` },
      ],
      explanation: `${count(hours * hourly)} units are missing, which take ${hours} hours. At ${rupees((crew * (100 + extra)) / 100)} an hour, overtime costs ${rupees(cost)}.`,
      answer: cost,
      errors: [
        err(hours * crew, 'Paid overtime like normal hours.', `An hour of overtime costs ${extra}% more.`, true),
        err((hours * crew * extra) / 100, 'Took only the extra pay.', 'In overtime, the normal rate is paid as well.'),
        err((((total - made) / hourly) * crew * (100 + extra)) / 100, 'Put all the units still to be made into overtime.', 'Most of them are made in the normal hours of the days left.'),
        err(((hours + 8) * crew * (100 + extra)) / 100, 'Counted one day too many as over.', `${gone} days are over, so ${count(daily * gone)} units are due.`),
        err(((daily * gone - made) / 8) * crew, 'Divided the units by the hours of a day.', `The crew makes ${hourly} an hour, and overtime has its own rate.`),
      ],
    };
  },
  check: (q) => {
    const made = grab(q, /left only ([\d,]+) ready/);
    const hours = grab(q, /After (\d+) days/) * 8 - made / grab(q, /makes (\d+) /);
    const rate = grab(q, /crew costs ₹ ([\d,]+)/);
    return hours * rate + (hours * rate * grab(q, /costs (\d+)% more/)) / 100;
  },
});

export const figureTemplates: Template[] = [load, grouping, behind, catchUp, moving, deepest, overtime].map((t) => twoMarks(t));
