/**
 * N12 figure templates: cost slopes, days that shorten the project and days that do not, cuts through several critical
 * paths, the cheapest and the shortest length, days given back, budgets and lump sums. Each `check` reads the printed
 * table again and tries all plans, or all paths, where the build goes step by step.
 */
import { table } from '@/content/rich';
import { cutSets, floatsWith, giveBack, leastCosts } from '@/engine/operations/crashPlans';
import { jobPaths } from '@/engine/operations/network';
import type { Template } from '../api';
import { RUPEES, computedTextTemplate, err, figureTemplate, grab, readNumber, rupees, sum } from '../C/costing.shared';
import {
  FINISH_START, NETS, SAME_EACH_DAY, THREE, TIMES, again, at, clearWay, crashTable, days, distinct, drawNet, jobPath, listed, pathsOf, pickPlan, readCrash, twoMarks, type CrashJob,
} from './N12.shared';

const CHEAP = [SAME_EACH_DAY, FINISH_START];
const slopeOf = (jobs: readonly CrashJob[], id: string) => (jobs.find((j) => j.id === id) as CrashJob).slope;
const slopeTable = (rows: readonly (readonly [string, number])[]) => table(['Activity', 'Extra cost for each day saved'], rows.map(([id, s]) => [id, rupees(s)]));
const readSlopes = (q: { prompt: { tables?: { rows: string[][] }[] } }) => Object.fromEntries((q.prompt.tables?.[0]?.rows ?? []).map((r) => [at(r, 0), readNumber(r[1])]));

// ---------------------------------------------------------------- c1: what a day costs, and its limits

const costAtTime = figureTemplate({
  id: 'N12.cost-at-a-given-time',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [first, second] = [rng.int(2, 4), rng.int(2, 4)];
    const more = rng.int(1, second);
    const cut = first + more;
    const time = first + second + rng.int(4, 10);
    const cheap = rng.step(2000, 7000, 500);
    const dear = cheap + rng.step(1500, 6000, 500);
    const cost = rng.step(40000, 150000, 5000);
    const plan = pickPlan(rng);
    const answer = cost + first * cheap + more * dear;
    const turned = Math.min(second, cut);
    return {
      text: `${plan.who} plans to ${plan.job}. One activity takes ${days(time)} at normal speed and costs ${rupees(cost)}. Overtime saves up to ${days(first)}, for ${rupees(cheap)} each. If this is not enough, a second team can save up to ${second} more, for ${rupees(dear)} each. What does the activity cost at the least if it is done in **${days(time - cut)}**?`,
      conventions: ['Any whole number of days up to the limits can be saved. Overtime and the second team do not get in each other’s way.'],
      hints: ['How many days must be saved? Which of them are the cheap ones?'],
      working: [
        { title: 'Days to be saved', text: `${time} − ${time - cut} = ${cut}` },
        { title: 'By overtime', text: `${first} × ${rupees(cheap)} = ${rupees(first * cheap)}` },
        { title: 'By the second team', text: `${more} × ${rupees(dear)} = ${rupees(more * dear)}` },
        { title: `Cost at ${days(time - cut)}`, text: `${rupees(cost)} + ${rupees(first * cheap)} + ${rupees(more * dear)} = ${rupees(answer)}` },
      ],
      explanation: `Overtime is cheaper, so it comes first. It covers ${first} of the ${cut} days. The rest needs the second team, at a higher price for each day.`,
      answer,
      errors: [
        err(cost + cut * cheap, 'Let overtime save all the days.', `Overtime can save only ${first} of the ${cut} days.`, true),
        err(cost + cut * dear, 'Paid the second team for all the days.', `The first ${first} days are cheaper by overtime.`),
        err(cost + turned * dear + (cut - turned) * cheap, 'Began with the second team.', 'The cheaper way comes first, up to its limit.'),
        err(answer - cost, 'Gave the extra cost only.', 'The normal cost has to be paid as well.'),
        err(cost + (cut * (cheap + dear)) / 2, 'Took the average of the two prices.', `${first} days have the one price, and ${more} the other.`),
      ],
    };
  },
  check: (q) => {
    const [time, cost, limit, cheap, dear, want] = [
      grab(q, /takes (\d+) days at normal/), grab(q, /speed and costs ₹ ([\d,]+)/), grab(q, /Overtime saves up to (\d+)/), grab(q, /up to \d+ days, for ₹ ([\d,]+)/), grab(q, /more, for ₹ ([\d,]+)/), grab(q, /done in \*\*(\d+)/),
    ] as [number, number, number, number, number, number];
    let total = cost;
    for (let d = 1; d <= time - want; d += 1) total += d <= limit ? cheap : dear;
    return total;
  },
});

const overtime = figureTemplate({
  id: 'N12.day-saved-by-overtime',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const extra = rng.pick([2, 4]);
    const time = extra === 2 ? rng.pick([10, 15, 20]) : rng.pick([9, 12, 15, 18]);
    const short = (time * 8) / (8 + extra);
    const [men, rate, times] = [rng.int(4, 12), rng.step(60, 150, 10), rng.pick([1.5, 2])];
    const plan = pickPlan(rng);
    const normal = men * 8 * time * rate;
    const crash = men * short * (8 * rate + extra * rate * times);
    const answer = (crash - normal) / (time - short);
    return {
      text: `${plan.who} plans to ${plan.job}. One activity takes ${days(time)} with ${men} workers, who work 8 hours a day for ${rupees(rate)} an hour. With ${extra} hours of overtime each day, the same workers would do the same hours of work in fewer days. Overtime is paid at ${times === 2 ? 'twice' : 'one and a half times'} the usual rate. What does each day saved cost?`,
      conventions: ['An hour of overtime brings as much work as any other hour. Nothing but wages changes.'],
      hints: ['How many hours of work are there in all, and how many days do they fill with overtime?'],
      working: [
        { title: 'Normal speed', text: `${men} × 8 × ${time} = ${men * 8 * time} hours, at ${rupees(rate)}: ${rupees(normal)}` },
        { title: 'Days with overtime', text: `${time} × 8 ÷ ${8 + extra} = ${short}` },
        { title: 'Wages with overtime', text: `${men} × ${short} × (8 × ${rupees(rate)} + ${extra} × ${rupees(rate * times)}) = ${rupees(crash)}` },
        { title: 'Cost of one day saved', text: `(${rupees(crash)} − ${rupees(normal)}) ÷ (${time} − ${short}) = ${rupees(answer)}` },
      ],
      explanation: 'The hours of work stay the same. Only the higher rate for overtime makes the activity dearer, and this extra is spread over the days saved.',
      answer,
      errors: [
        err((men * short * extra * rate * times) / (time - short), 'Took the whole overtime pay as extra.', 'These hours would have been paid at normal speed too. Only the higher rate is extra.', true),
        err(men * extra * rate * times, 'Gave the overtime pay of one day.', 'Set the extra cost of the whole activity against the days saved.'),
        err(crash / short, 'Gave the wages of one day with overtime.', 'The cost slope compares the two total costs.'),
        err((crash - normal) / short, 'Divided by the days that are left.', `Divide by the ${days(time - short)} saved.`),
        err(crash - normal, 'Gave the extra cost of all days saved.', `It has to be divided by ${time - short}.`),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const [time, men, rate, extra] = [grab(q, /takes (\d+) days/), grab(q, /with (\d+) workers/), grab(q, /for ₹ ([\d,]+) an hour/), grab(q, /With (\d+) hours/)];
    const hours = men * 8 * time;
    let short = 0;
    while (men * short * (8 + extra) < hours) short += 1;
    const over = men * short * extra;
    return (over * rate * (/twice/.test(t) ? 1 : 0.5)) / (time - short);
  },
});

// ---------------------------------------------------------------- c2: several critical paths

const countedDays = figureTemplate({
  id: 'N12.days-that-really-count',
  conceptId: 'c2',
  difficulty: 'easy',
  format: TIMES,
  build(rng) {
    const found = again(rng, (r) => {
      const jobs = drawNet(r, THREE, 6, 14);
      const [first, second] = pathsOf(jobs) as [ReturnType<typeof pathsOf>[number], ReturnType<typeof pathsOf>[number]];
      const x = r.pick(jobs.filter((j) => first.ids.includes(j.id)));
      const most = r.int(3, Math.max(3, Math.floor(x.time / 2)));
      const end = Math.max(...pathsOf(jobs.map((j) => (j.id === x.id ? { ...j, time: j.time - most } : j))).map((p) => p.t));
      const won = first.t - end;
      const gap = first.t - second.t;
      if (gap < 1 || won < 1 || (won === most && r.bool(0.7)) || (won === most && most === gap)) return null;
      return { jobs, x, most, won, first, second, gap, end };
    });
    if (!found) return null;
    const { jobs, x, most, won, first, second, gap, end } = found;
    const plan = pickPlan(rng);
    const list = rng.shuffle(pathsOf(jobs));
    const other = pathsOf(jobs).find((p) => !p.ids.includes(x.id) && p.t === end);
    return {
      text: `${plan.who} plans to ${plan.job}. The table shows all paths through the network and their lengths. Activity **${x.id}** takes ${days(x.time)} and could be done in ${x.time - most}. By how many days does the whole project get shorter, if only ${x.id} is done at full speed?`,
      tables: [table(['Path', 'Length (days)'], list.map((p) => [jobPath(p.ids), String(p.t)]))],
      hints: [`How long is each path once ${x.id} is done at full speed?`],
      working: [
        { title: `Paths with ${x.id} in ${days(x.time - most)}`, text: list.map((p) => `${jobPath(p.ids)}: ${p.ids.includes(x.id) ? `${p.t} − ${most} = ${p.t - most}` : `${p.t}, as ${x.id} is not on it`}`).join('\n') },
        { title: 'Days won', text: `${first.t} − ${end} = ${won}` },
      ],
      explanation: other && won < most ? `${jobPath(other.ids)} does not hold ${x.id} and still takes ${days(end)}. ${won === 1 ? 'Only one of the days bought counts.' : `Only ${won} of the ${most} days bought count.`}` : `All ${days(most)} count, as no path without ${x.id} is longer than ${end} days.`,
      answer: won,
      errors: [
        err(most, 'Counted every day saved on the activity.', `Another path becomes the longest before all ${days(most)} have an effect.`, won < most ? true : undefined),
        err(gap, 'Took the distance to the next path.', second.ids.includes(x.id) ? `${jobPath(second.ids)} holds ${x.id} as well and gets shorter with it.` : `${x.id} can lose only ${days(most)}.`, won === most ? true : undefined),
        err(x.time - most, 'Gave the time of the activity at full speed.', 'The question asks for the days that the project gets shorter.'),
        err(end - Math.min(...list.map((p) => p.t)) + won, 'Went down to the shortest path.', 'The project is as long as its longest path.'),
        err(most + won, 'Added two figures that overlap.', `The project cannot win more than the ${days(most)} saved on ${x.id}.`),
        err(won + 1, 'Went one day too far.', won < most ? `At ${days(end)}, a path without ${x.id} is the longest.` : `${x.id} can lose only ${days(most)}, and the project no more than that.`),
      ],
    };
  },
  check: (q) => {
    const id = /Activity \*\*([A-F])\*\*/.exec(q.prompt.text)?.[1] as string;
    const cut = grab(q, /takes (\d+) days/) - grab(q, /done in (\d+)/);
    const ps = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ has: at(r, 0).split(' – ').includes(id), t: Number(r[1]) }));
    return Math.max(...ps.map((p) => p.t)) - Math.max(...ps.map((p) => p.t - (p.has ? cut : 0)));
  },
});

const setText = (ids: readonly string[]) => (ids.length === 1 ? `Only ${ids[0]}` : listed(ids));
const throughPaths = computedTextTemplate({
  id: 'N12.cheapest-cut-through-all-paths',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const found = again(rng, (r) => {
      const jobs = drawNet(r, [...THREE, NETS[0] as (typeof NETS)[number]]);
      const paths = jobPaths(jobs);
      // A shared step tends to be dear, or the answer would nearly always be a single one.
      const slopes = Object.fromEntries(jobs.map((j) => [j.id, j.slope + (paths.every((p) => p.includes(j.id)) ? 500 * r.int(4, 24) : 0)]));
      const sets = cutSets(paths, slopes);
      const [best, next, third] = sets;
      if (!best || !next || !third || best.cost === next.cost || !distinct(Object.values(slopes))) return null;
      if (best.ids.length === 1 && r.bool(0.6)) return null;
      return { jobs, paths, slopes, sets, best };
    });
    if (!found) return null;
    const { paths, slopes, sets, best } = found;
    const money = (id: string) => slopes[id] as number;
    // The cheapest on each path, taken by itself: often more than is needed.
    const own = [...new Set(paths.map((p) => [...p].sort((a, b) => money(a) - money(b))[0] as string))].sort();
    const lone = Object.keys(slopes).sort((a, b) => money(a) - money(b))[0] as string;
    const missed = (ids: readonly string[]) => paths.find((p) => !p.some((x) => ids.includes(x)));
    const plan = pickPlan(rng);
    const cost = (ids: readonly string[]) => sum(ids.map(money));
    const wrong = [
      { ids: own, label: 'Took the cheapest activity of each path by itself.', why: missed(own) ? '' : `This costs ${rupees(cost(own))}. An activity that lies on several paths cuts them all at once.` },
      { ids: [lone], label: 'Took the cheapest activity of all.', why: missed([lone]) ? `Path ${jobPath(missed([lone]) as string[])} would stay as long as it is, and so would the project.` : '' },
      ...sets.slice(1, 4).map((s) => ({ ids: s.ids, label: 'Chose a cut that works, but is not the cheapest.', why: `It costs ${rupees(s.cost)}, and ${setText(best.ids)} ${best.ids.length === 1 ? '' : 'together '}only ${rupees(best.cost)}.` })),
    ].filter((w, i, xs) => w.why !== '' && w.ids.join() !== best.ids.join() && xs.findIndex((x) => x.ids.join() === w.ids.join()) === i).slice(0, 3);
    if (wrong.length < 3) return null;
    const every = Object.keys(slopes).filter((id) => paths.every((p) => p.includes(id)));
    return {
      text: `${plan.who} plans to ${plan.job}. All paths through the network are equally long at present: ${paths.map((p) => jobPath(p)).join('; ')}. No activity has been shortened yet, and each can be cut by a day. What should be cut by one day each, so that the project ends a day sooner at the least cost?`,
      tables: [slopeTable(Object.entries(slopes))],
      conventions: [FINISH_START],
      hints: ['Which activities lie on more than one path? Each path needs at least one cut.'],
      working: [
        { title: 'On every path', text: every.length === 0 ? 'No activity lies on every path.' : every.map((id) => `${id}: ${rupees(money(id))}`).join('\n') },
        { title: 'Cuts that shorten all paths', text: sets.slice(0, 4).map((s) => `${setText(s.ids)}: ${s.ids.length > 1 ? `${s.ids.map((id) => rupees(money(id))).join(' + ')} = ` : ''}${rupees(s.cost)}`).join('\n') },
      ],
      explanation: `${setText(best.ids)}, for ${rupees(best.cost)}. Every path then loses a day, and no other cut does this for less.`,
      correct: setText(best.ids),
      errors: wrong.map((w, i) => err(setText(w.ids), w.label, w.why, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const slopes = readSlopes(q);
    const paths = (/at present: (.+?)\. No activity/.exec(q.prompt.text)?.[1] ?? '').split('; ').map((p) => p.split(' – '));
    const ids = Object.keys(slopes);
    let best = { cost: Infinity, set: [] as string[] };
    for (let m = 1; m < 1 << ids.length; m += 1) {
      const set = ids.filter((_, i) => m & (1 << i));
      const cost = sum(set.map((id) => slopes[id] as number));
      if (cost < best.cost && paths.every((p) => p.some((x) => set.includes(x)))) best = { cost, set };
    }
    return setText(best.set);
  },
});

// ---------------------------------------------------------------- c3: the cheapest length

const gainOfADay = figureTemplate({
  id: 'N12.gain-from-one-day-less',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a, b] = [rng.step(3000, 9000, 500), rng.step(2000, 8000, 500)];
    const [indirect, fine] = [rng.step(6000, 14000, 500), rng.step(4000, 12000, 500)];
    const [x, y] = rng.pick([['B', 'C'], ['D', 'E'], ['B', 'E'], ['C', 'D']] as const);
    const late = rng.int(3, 8);
    const plan = pickPlan(rng);
    const answer = indirect + fine - a - b;
    if (answer < 1000 || a === b) return null;
    return {
      text: `${plan.who} plans to ${plan.job}. As planned now, the project will end ${days(late)} after the agreed date. Two paths are critical. The cheapest way to save the next day is to cut both ${x}, for ${rupees(a)}, and ${y}, for ${rupees(b)}. Indirect costs are ${rupees(indirect)} for each day of the project. Each day after the agreed date costs a penalty of ${rupees(fine)}. How much does the firm gain if it saves this day?`,
      hints: ['Which costs fall away with this day, and which are added?'],
      working: [
        { title: 'Saved', text: `Indirect cost ${rupees(indirect)} + penalty ${rupees(fine)} = ${rupees(indirect + fine)}` },
        { title: 'Extra cost', text: `${rupees(a)} + ${rupees(b)} = ${rupees(a + b)}` },
        { title: 'Gain', text: `${rupees(indirect + fine)} − ${rupees(a + b)} = ${rupees(answer)}` },
      ],
      explanation: `A day less saves the indirect cost, and also the penalty while the project is late. Both cuts have to be paid.`,
      answer,
      errors: [
        err(indirect + fine - Math.min(a, b), 'Paid for one cut only.', 'With two critical paths, both must get shorter.', true),
        err(Math.abs(indirect - a - b), 'Left out the penalty.', `The project is still ${days(late)} late, so a day less also saves a day of penalty.`),
        err(indirect + fine, 'Left out the cost of the cuts.', 'The day has to be bought.'),
        err(Math.abs(fine - a - b), 'Left out the indirect cost.', 'It falls away with each day.'),
        err(indirect + fine - Math.max(a, b), 'Paid for the dearer cut only.', 'Both paths have to be cut.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, i, f] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => readNumber(m[1])) as [number, number, number, number];
    return i + f - (a + b);
  },
});

const bestLength = figureTemplate({
  id: 'N12.best-length-with-a-date',
  conceptId: 'c3',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const n = rng.int(5, 6);
    const costs = Array.from({ length: n }, () => rng.step(2000, 24000, 1000)).sort((a, b) => a - b);
    if (!distinct(costs)) return null;
    const normal = rng.int(24, 45);
    const agreed = normal - rng.int(2, 3);
    const [indirect, rate] = [rng.step(3500, 14500, 1000), rng.step(3000, 12000, 1000)];
    const bonus = rng.bool();
    // What the next day brings when `k` days are saved: a bonus only below the agreed date, no penalty once it is met.
    const worth = (k: number) => indirect + (bonus ? (normal - k <= agreed ? rate : 0) : normal - k > agreed ? rate : 0);
    const extra = (k: number) => sum(costs.slice(0, k));
    // `total` leaves out the direct cost at normal speed, which is the same for all.
    const side = (d: number) => (bonus ? -rate * Math.max(0, agreed - d) : rate * Math.max(0, d - agreed));
    const total = (k: number, i = indirect, s = 1) => extra(k) + i * (normal - k) + s * side(normal - k);
    const lengths = Array.from({ length: n + 1 }, (_, k) => k);
    const lowest = (f: (k: number) => number) => lengths.reduce((b, k) => (f(k) < f(b) ? k : b), 0);
    const best = lowest((k) => total(k));
    if (lengths.filter((k) => total(k) === total(best)).length > 1 || best === 0) return null;
    const plain = lowest((k) => total(k, indirect, 0));
    if (plain === best && rng.bool(0.8)) return null;
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} plans to ${plan.job}. At normal speed, this takes ${days(normal)}. The table shows the least extra direct cost for each shorter length. Indirect costs are ${rupees(indirect)} for each day of the project. ${bonus ? `The client pays a bonus of ${rupees(rate)} for each day by which the project ends before day ${agreed}.` : `For each day after day ${agreed}, the firm pays a penalty of ${rupees(rate)}.`} At how many days is the project cheapest for the firm?`,
      tables: [table(['Length (days)', 'Extra direct cost'], lengths.map((k) => [String(normal - k), k === 0 ? 'Nil' : rupees(extra(k))]))],
      hints: ['What does each further day cost, and what does it bring? The value of a day changes at the agreed date.'],
      working: [
        { title: 'Value of a day saved', text: bonus ? `Down to day ${agreed}: ${rupees(indirect)}\nBefore day ${agreed}: ${rupees(indirect)} + ${rupees(rate)} = ${rupees(indirect + rate)}` : `Down to day ${agreed}: ${rupees(indirect)} + ${rupees(rate)} = ${rupees(indirect + rate)}\nBefore day ${agreed}: ${rupees(indirect)}` },
        { title: 'Indirect cost, extra cost and penalty or bonus together', text: lengths.map((k) => `${normal - k} days: ${rupees(total(k))}`).join('\n') },
      ],
      explanation: `${normal - best} days have the lowest total. ${best < n ? `The next day would cost ${rupees(at(costs, best))} and bring only ${rupees(worth(best))}.` : 'Together, the days down to the shortest length bring more than they cost.'}`,
      answer: normal - best,
      errors: [
        err(normal - plain, bonus ? 'Left out the bonus.' : 'Left out the penalty.', bonus ? `Before day ${agreed}, a day saved brings ${rupees(rate)} more.` : `Down to day ${agreed}, a day saved also saves ${rupees(rate)} of penalty.`, plain === best ? undefined : true),
        err(agreed, 'Stopped at the agreed date.', best > normal - agreed ? 'Even beyond it, a day saved brings more than it costs.' : 'The last days before it cost more than they bring.', plain === best ? true : undefined),
        err(normal - n, 'Went down to the shortest length.', 'The last days cost more than they bring.'),
        err(normal, 'Left the project at normal speed.', `Down to ${normal - best} days, the days saved bring more than they cost.`),
        err(normal - best - 1, 'Went one day too far.', 'This day costs more than it brings.'),
        err(normal - best + 1, 'Stopped a day too early.', 'The next day still brings more than it costs.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const [indirect, rate] = [grab(q, /Indirect costs are ₹ ([\d,]+)/), grab(q, /(?:bonus|penalty) of ₹ ([\d,]+)/)];
    const agreed = grab(q, /(?:before|after) day (\d+)/);
    const costs = (q.prompt.tables?.[0]?.rows ?? []).map(([d, c]) => {
      const n = Number(d);
      return { n, t: (c === 'Nil' ? 0 : readNumber(c)) + indirect * n + (/bonus/.test(t) ? rate * Math.min(0, n - agreed) : rate * Math.max(0, n - agreed)) };
    });
    return at(costs.sort((a, b) => a.t - b.t), 0).n;
  },
});

const rangeText = (a: number, b: number) => `${rupees(a)} and ${rupees(b)}`;
const indirectRange = computedTextTemplate({
  id: 'N12.indirect-cost-behind-a-length',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const n = 5;
    const costs = Array.from({ length: n }, () => rng.step(2000, 20000, 500)).sort((a, b) => a - b);
    if (!distinct(costs)) return null;
    const normal = rng.int(20, 45);
    const best = rng.int(1, n - 1);
    const extra = (k: number) => sum(costs.slice(0, k));
    const plan = pickPlan(rng);
    const [low, high] = [at(costs, best - 1), at(costs, best)];
    const pairs = [best - 1, best + 1, best - 2, best + 2].filter((k) => k >= 1 && k <= n - 1).map((k) => ({ k, text: rangeText(at(costs, k - 1), at(costs, k)) }));
    const own = { text: rangeText(extra(best), extra(best + 1)) };
    const wrong = [
      err(own.text, 'Took the costs of all days saved.', 'What counts is the cost of the last day that is worth saving, and of the first that is not.', true),
      ...pairs.map(({ k, text }) => err(text, k < best ? 'Stopped at a longer project.' : 'Went on to a shorter project.', `With such an indirect cost, the project would be cheapest at ${normal - k} days.`)),
    ].slice(0, 3);
    if (!distinct([rangeText(low, high), ...wrong.map((w) => w.value)])) return null;
    return {
      text: `${plan.who} plans to ${plan.job}. The table shows the least extra direct cost for each length of the project. The planner says: “With our indirect cost for each day, the total cost is lowest at **${days(normal - best)}**.” Between which two amounts does the indirect cost of a day lie?`,
      tables: [table(['Length (days)', 'Extra direct cost'], Array.from({ length: n + 1 }, (_, k) => [String(normal - k), k === 0 ? 'Nil' : rupees(extra(k))]))],
      hints: [`Why was the step to ${normal - best} days worth its cost, and why was the next step not?`],
      working: [
        { title: `Step from ${normal - best + 1} to ${normal - best} days`, text: `${rupees(extra(best))} − ${best === 1 ? '₹ 0' : rupees(extra(best - 1))} = ${rupees(low)}` },
        { title: `Step from ${normal - best} to ${normal - best - 1} days`, text: `${rupees(extra(best + 1))} − ${rupees(extra(best))} = ${rupees(high)}` },
      ],
      explanation: `A day is worth saving if it costs less than the indirect cost of a day. So this lies above ${rupees(low)} and below ${rupees(high)}.`,
      correct: rangeText(low, high),
      errors: wrong,
    };
  },
  check: (q) => {
    const best = grab(q, /lowest at \*\*(\d+)/);
    const xs = (q.prompt.tables?.[0]?.rows ?? []).map(([d, c]) => ({ d: Number(d), c: c === 'Nil' ? 0 : readNumber(c) }));
    // Amounts of indirect cost in steps of ₹ 50, for which this length is the cheapest.
    const fit: number[] = [];
    for (let i = 50; i < 25000; i += 50) if (at([...xs].sort((a, b) => a.c + i * a.d - b.c - i * b.d || (a.d === best ? 1 : -1)), 0).d === best) fit.push(i);
    return rangeText(at(fit, 0) - 50, at(fit, fit.length - 1) + 50);
  },
});

const mostSaved = figureTemplate({
  id: 'N12.most-saved-by-crashing',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const found = again(rng, (r) => {
      const jobs = drawNet(r);
      const way = clearWay(jobs);
      if (!way || !way.steps.some((s) => s.critical.length > 1) || way.steps.length < 4) return null;
      const normal = at(way.plans, 0).duration;
      const agreed = normal - r.int(2, 3);
      const [indirect, fine] = [r.step(3000, 14000, 500) + 250, r.step(2000, 10000, 1000)];
      const totals = way.plans.map((p) => p.extra + indirect * p.duration + fine * Math.max(0, p.duration - agreed));
      const best = totals.indexOf(Math.min(...totals));
      if (best < 2 || best === totals.length - 1 || totals.filter((x) => x === at(totals, best)).length > 1) return null;
      return { jobs, way, normal, agreed, indirect, fine, totals, best };
    });
    if (!found) return null;
    const { jobs, way, normal, agreed, indirect, fine, totals, best } = found;
    const saved = (k: number) => at(totals, 0) - at(totals, k);
    const answer = saved(best);
    const plan = pickPlan(rng);
    const stop = normal - agreed;
    return {
      text: `${plan.who} plans to ${plan.job}. The table shows how far each activity can be shortened, and at what cost. Indirect costs are ${rupees(indirect)} for each day of the project. For each day after day ${agreed}, the firm pays a penalty of ${rupees(fine)}. By how much can the total cost fall at the most, compared with normal speed?`,
      tables: [crashTable(jobs)],
      conventions: CHEAP,
      hints: ['Go a day at a time. How much is a day worth before the agreed date, and how much after it?'],
      working: [
        { title: 'Normal speed', text: `${jobPath(at(pathsOf(jobs), 0).ids)} is critical, with ${days(normal)}. The penalty is due for ${days(normal - agreed)}.` },
        ...way.steps.slice(0, best + 1).map((s, k) => {
          const worth = indirect + (normal - k > agreed ? fine : 0);
          return { title: `To ${s.duration} days`, text: `Cut ${listed(s.ids)}: ${s.ids.length > 1 ? `${s.ids.map((id) => rupees(slopeOf(jobs, id))).join(' + ')} = ` : ''}${rupees(s.cost)}, worth ${rupees(worth)}${k === best ? '. Stop here.' : ''}` };
        }),
        { title: 'Fall in the total cost', text: `${way.steps.slice(0, best).map((s, k) => rupees(indirect + (normal - k > agreed ? fine : 0) - s.cost)).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `The project is cheapest at ${normal - best} days. ${best > stop ? 'Even after the agreed date is met, a day can be worth more than it costs.' : best === stop ? 'Once the agreed date is met, the next day costs more than the indirect cost it saves.' : 'The last days of penalty are cheaper to pay than to avoid.'}`,
      answer,
      errors: [
        err(answer + way.steps.slice(0, best).reduce((a, s) => a + s.cost, 0), 'Left out the cost of the days saved.', 'Take the extra direct cost off what the days bring.'),
        err(best === stop ? saved(best - 1) : saved(Math.min(stop, totals.length - 1)), best === stop ? 'Stopped a day too early.' : 'Stopped at the agreed date.', best < stop ? 'The last day before it costs more than it brings.' : 'The next day still brings more than it costs.', true),
        err(saved(best + 1), 'Went one day too far.', `This day costs ${rupees(at(way.steps, best).cost)}, and that is more than it brings.`),
        err(saved(totals.length - 1), 'Went down to the shortest length.', 'The last days cost more than they bring.'),
        err(answer - fine * Math.min(best, stop), 'Left out the penalty.', `Down to day ${agreed}, each day saved also saves ${rupees(fine)}.`),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [agreed, indirect, fine] = [grab(q, /after day (\d+)/), grab(q, /Indirect costs are ₹ ([\d,]+)/), grab(q, /penalty of ₹ ([\d,]+)/)];
    const t = leastCosts(readCrash(q)).map((p) => p.extra + indirect * p.duration + fine * Math.max(0, p.duration - agreed));
    return at(t, 0) - Math.min(...t);
  },
});

// ---------------------------------------------------------------- c4: the shortest length

const wasted = figureTemplate({
  id: 'N12.waste-of-crashing-everything',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const found = again(rng, (r) => {
      const jobs = drawNet(r);
      const back = giveBack(jobs);
      const least = at(leastCosts(jobs).slice(-1), 0);
      if (back.steps.length < 1 || back.steps.length > 3 || back.extra !== least.extra) return null;
      return { jobs, back, least };
    });
    if (!found) return null;
    const { jobs, back, least } = found;
    const all = sum(jobs.map((j) => j.slope * j.most));
    const answer = all - least.extra;
    const full = jobs.map((j) => ({ ...j, time: j.time - j.most }));
    const paths = pathsOf(full);
    const floats = floatsWith(jobs, full.map((j) => j.time));
    const loose = jobs.filter((j, i) => at(floats, i) > 0 && j.most > 0);
    const plan = pickPlan(rng);
    return {
      text: `${plan.who} plans to ${plan.job}. In a hurry, the site office has ordered full speed for **every** activity of the table. How much of the extra cost brings nothing, because the same length of the project could be had without it?`,
      tables: [crashTable(jobs)],
      conventions: CHEAP,
      hints: ['How long is each path at full speed? Which paths then have days to spare?'],
      working: [
        { title: 'Paths at full speed', text: paths.map((p) => `${jobPath(p.ids)}: ${days(p.t)}`).join('\n') },
        ...back.steps.map((s) => ({ title: `Slow down ${s.id}`, text: `It has ${days(s.float)} of float. ${days(s.days)} × ${rupees(slopeOf(jobs, s.id))} = ${rupees(s.saved)}` })),
        { title: 'Cost without any effect', text: back.steps.length > 1 ? `${back.steps.map((s) => rupees(s.saved)).join(' + ')} = ${rupees(answer)}` : rupees(answer) },
      ],
      explanation: `Full speed for everything costs ${rupees(all)} extra. The same ${days(least.duration)} can be had for ${rupees(least.extra)}. Days bought on paths with float are lost.`,
      answer,
      errors: [
        err(sum(loose.map((j) => j.slope * j.most)), 'Took back all days bought on activities with float.', 'With all of them at normal speed, the project would be longer. Only as many days as the float allows can go back.', true),
        err(least.extra, 'Gave the cost that is needed.', 'The question asks for the part that brings nothing.'),
        err(all, 'Gave the whole extra cost.', 'A part of it does make the project shorter.'),
        err(at(back.steps, 0).saved, 'Slowed down one activity only.', 'After this step, another activity still has float.'),
        err(sum(jobs.filter((j) => !at(pathsOf(jobs), 0).ids.includes(j.id)).map((j) => j.slope * j.most)), 'Counted everything off the first critical path.', 'At full speed, other paths can be critical too. Look at the paths again.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const jobs = readCrash(q);
    return sum(jobs.map((j) => j.slope * j.most)) - at(leastCosts(jobs).slice(-1), 0).extra;
  },
});

// ---------------------------------------------------------------- c5: working backwards

const BACK_HEAD = ['Activity', 'Cost of each day saved', 'Days saved so far', 'Total float now (days)'];
const backRows = (rng: Parameters<typeof drawNet>[0]) => {
  const ids = ['A', 'B', 'C', 'D', 'E', 'F'];
  const slopes = rng.shuffle(Array.from({ length: 16 }, (_, i) => (i + 4) * 1000)).slice(0, 6);
  return ids.map((id, i) => ({ id, slope: at(slopes, i), cut: rng.next() < 0.2 ? 0 : rng.int(1, 5), float: rng.next() < 0.4 ? 0 : rng.int(1, 6) }));
};
const backTable = (rows: ReturnType<typeof backRows>) => table(BACK_HEAD, rows.map((r) => [r.id, rupees(r.slope), String(r.cut), String(r.float)]));
const readBack = (q: { prompt: { tables?: { rows: string[][] }[] } }) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ id: at(r, 0), slope: readNumber(r[1]), cut: Number(r[2]), float: Number(r[3]) }));

const firstBack = computedTextTemplate({
  id: 'N12.day-to-give-back-first',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const rows = backRows(rng);
    const free = rows.filter((r) => r.cut > 0 && r.float > 0).sort((a, b) => b.slope - a.slope);
    const [best, next] = free;
    if (!best || !next) return null;
    const dearest = [...rows].sort((a, b) => b.slope - a.slope)[0] as (typeof rows)[number];
    const cheapest = at(free, free.length - 1);
    const widest = [...free].sort((a, b) => b.float - a.float)[0] as (typeof rows)[number];
    const plan = pickPlan(rng);
    const pool = [
      ...rows.filter((r) => r.slope > best.slope).sort((a, b) => b.slope - a.slope).map((r) => err(r.id, r.cut === 0 ? 'Chose an activity that runs at normal speed.' : 'Chose an activity without float.', r.cut === 0 ? `No day was bought for ${r.id}, so nothing can be given back.` : `${r.id} has no float. A day more would make the project longer.`)),
      err(widest.id, 'Went by the longest float.', `A day back on ${widest.id} saves ${rupees(widest.slope)}, and on ${best.id} ${rupees(best.slope)}.`),
      err(cheapest.id, 'Turned the rule for cutting around only halfway.', `For cuts, the cheapest comes first. For days given back, it is the dearest: ${best.id} saves ${rupees(best.slope)}.`),
      err(next.id, 'Did not take the dearest one.', `A day back on ${next.id} saves ${rupees(next.slope)}, and on ${best.id} ${rupees(best.slope)}.`),
    ].filter((e, i, xs) => e.value !== best.id && xs.findIndex((x) => x.value === e.value) === i).slice(0, 3);
    if (pool.length < 3 || (dearest.id === best.id && rng.bool(0.7))) return null;
    return {
      text: `${plan.who} plans to ${plan.job}. To find the cheapest plan for the shortest length, the planner starts with every activity at full speed and gives days back. The project must not get longer. Which activity should be given a day back **first**, so that this day saves the most?`,
      tables: [backTable(rows)],
      conventions: ['A day given back saves what this day has cost.'],
      hints: ['Which activities have float, and have been shortened at all?'],
      working: [{ title: 'With float, and shortened', text: free.map((r) => `${r.id}: ${rupees(r.slope)} a day`).join('\n') }],
      explanation: `${best.id} is the dearest activity that has float and has been shortened. Afterwards, the floats must be worked out again.`,
      correct: best.id,
      errors: pool.map((e, i) => (i === 0 ? { ...e, key: true } : e)),
    };
  },
  check: (q) => readBack(q).reduce((b, r) => (Math.min(r.cut, r.float) > 0 && r.slope > b.slope ? r : b), { id: '', slope: 0, cut: 0, float: 0 }).id,
});

const mostBack = figureTemplate({
  id: 'N12.most-saved-on-one-activity',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rows = backRows(rng);
    const value = (r: (typeof rows)[number]) => r.slope * Math.min(r.cut, r.float);
    const order = [...rows].sort((a, b) => value(b) - value(a));
    const [best, next] = order as [(typeof rows)[number], (typeof rows)[number]];
    if (value(best) === value(next) || value(next) === 0 || best.cut === best.float) return null;
    const dearest = rows.filter((r) => value(r) > 0).sort((a, b) => b.slope - a.slope)[0] as (typeof rows)[number];
    if (dearest.id === best.id && rng.bool(0.5)) return null;
    const plan = pickPlan(rng);
    const big = (f: (r: (typeof rows)[number]) => number) => Math.max(...rows.map(f));
    return {
      text: `${plan.who} plans to ${plan.job}. All activities run at full speed, and some of this speed is not needed. The foreman can slow down **one** activity only. The project must not get longer. How much can be saved at the most?`,
      tables: [backTable(rows)],
      conventions: ['A day given back saves what this day has cost.'],
      hints: ['How many days can go back to an activity? Two columns set a limit.'],
      working: [{ title: 'Days that can go back, times the cost of a day', text: rows.map((r) => `${r.id}: ${Math.min(r.cut, r.float)} × ${rupees(r.slope)} = ${value(r) === 0 ? '₹ 0' : rupees(value(r))}`).join('\n') }],
      explanation: `${best.id} saves the most: ${days(Math.min(best.cut, best.float))} at ${rupees(best.slope)}. ${dearest.id === best.id ? 'Neither more than its float nor more than the days bought can go back.' : `${dearest.id} saves more for each day, but fewer days can go back.`}`,
      answer: value(best),
      errors: [
        err(big((r) => r.slope * r.cut), 'Gave back every day that was bought.', 'An activity cannot get more days back than it has float.', true),
        err(big((r) => r.slope * r.float), 'Gave back as many days as the float allows.', 'Not more days can go back than have been bought.'),
        err(value(dearest), 'Went by the dearest day.', `${dearest.id} can take back only ${days(Math.min(dearest.cut, dearest.float))}.`),
        err(best.slope, 'Counted one day only.', `${best.id} can take back ${days(Math.min(best.cut, best.float))}.`),
        err(value(next), 'Did not try all activities.', `${best.id} saves more than ${next.id}.`),
      ],
    };
  },
  check: (q) => Math.max(...readBack(q).map((r) => (r.float < r.cut ? r.float : r.cut) * r.slope)),
});

// ---------------------------------------------------------------- c6: deadlines, budgets, lump sums

const forDeadline = figureTemplate({
  id: 'N12.least-cost-for-a-deadline',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const found = again(rng, (r) => {
      // Three paths: two are asked for at Intermediate level.
      const jobs = drawNet(r, THREE);
      const way = clearWay(jobs);
      if (!way) return null;
      const start = way.steps.findIndex((s) => s.critical.length > 1);
      if (start < 0 || start > way.steps.length - 1) return null;
      const k = Math.min(way.steps.length, Math.max(3, start + r.int(1, 2)));
      return { jobs, way, k };
    });
    if (!found) return null;
    const { jobs, way, k } = found;
    const target = at(way.plans, k);
    const answer = target.extra;
    // Watching the first critical path only.
    const first = at(pathsOf(jobs), 0);
    const line = jobs.filter((j) => first.ids.includes(j.id)).flatMap((j) => Array.from({ length: j.most }, () => j.slope)).sort((a, b) => a - b);
    if (line.length < k) return null;
    const blind = sum(line.slice(0, k));
    const any = sum(jobs.flatMap((j) => Array.from({ length: j.most }, () => j.slope)).sort((a, b) => a - b).slice(0, k));
    if (blind === answer) return null;
    const plan = pickPlan(rng);
    const normal = at(way.plans, 0).duration;
    return {
      text: `${plan.who} plans to ${plan.job}. The client insists on an end within **${days(target.duration)}**. The table shows how far each activity can be shortened, and at what cost. What does it cost **at least** to meet this date?`,
      tables: [crashTable(jobs)],
      conventions: CHEAP,
      hints: ['After each day saved, look for all paths that are critical now.'],
      working: [
        { title: 'Normal speed', text: pathsOf(jobs).map((p) => `${jobPath(p.ids)}: ${days(p.t)}`).join('\n') },
        ...way.steps.slice(0, k).map((s) => ({ title: `To ${s.duration} days`, text: `Critical: ${s.critical.map(jobPath).join('; ')}\nCut ${listed(s.ids)}: ${s.ids.length > 1 ? `${s.ids.map((id) => rupees(slopeOf(jobs, id))).join(' + ')} = ` : ''}${rupees(s.cost)}` })),
        { title: 'Extra cost', text: `${way.steps.slice(0, k).map((s) => rupees(s.cost)).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `${days(normal - target.duration)} must be saved. On the way, a second path becomes critical. From then on, every critical path has to lose a day each time.`,
      answer,
      errors: [
        err(blind, 'Watched the first critical path only.', 'Another path would then be longer than the date allows.', true),
        err(any, 'Bought the cheapest days of the whole table.', 'A day saved on an activity that is not critical does not shorten the project.'),
        err(at(way.plans, k - 1).extra, 'Stopped a day too early.', `The project would still take ${days(target.duration + 1)}.`),
        err(sum(jobs.map((j) => j.slope * j.most)), 'Put every activity on full speed.', 'Most of these days are not needed for this date.'),
        err(at(way.steps, k - 1).cost * k, 'Took the cost of the last day for all days.', 'The first days are cheaper.'),
      ],
    };
  },
  check: (q) => {
    const d = grab(q, /within \*\*(\d+) days/);
    return Math.min(...leastCosts(readCrash(q)).filter((p) => p.duration <= d).map((p) => p.extra));
  },
});

const forBudget = figureTemplate({
  id: 'N12.shortest-length-for-a-budget',
  conceptId: 'c6',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const [c1, c2, c3] = [rng.step(3000, 7000, 500), rng.step(8000, 13000, 500), rng.step(14000, 24000, 500)];
    const [d1, d2, d3] = [rng.int(2, 4), rng.int(2, 4), rng.int(2, 3)];
    const normal = rng.int(28, 60);
    const into = rng.pick([2, 3]);
    const got = rng.int(1, (into === 2 ? d2 : d3) - 1);
    const spent = d1 * c1 + (into === 2 ? got * c2 : d2 * c2 + got * c3);
    const budget = spent + Math.round((rng.int(20, 80) * (into === 2 ? c2 : c3)) / 100 / 500) * 500;
    const saved = d1 + (into === 2 ? got : d2 + got);
    const answer = normal - saved;
    const plan = pickPlan(rng);
    const costs = [...Array<number>(d1).fill(c1), ...Array<number>(d2).fill(c2), ...Array<number>(d3).fill(c3)];
    const count = (limit: number) => { let [k, s] = [0, 0]; while (k < costs.length && s + at(costs, k) <= limit) { s += at(costs, k); k += 1; } return k; };
    return {
      text: `${plan.who} plans to ${plan.job}. At normal speed, this takes ${days(normal)}. The table shows the cheapest way to shorten the project, step by step. The firm has ${rupees(budget)} for extra direct cost. How short can the project get with this money, in whole days?`,
      tables: [table(['Step', 'Cut by a day each', 'Days', 'Extra cost for each day'], [['1', 'B', String(d1), rupees(c1)], ['2', 'B and C', String(d2), rupees(c2)], ['3', 'E', String(d3), rupees(c3)]])],
      conventions: ['The steps must be taken in this order. Only whole days can be bought.'],
      hints: ['How much is left after the first step, and how many days does it buy in the next?'],
      working: [
        { title: 'Step 1', text: `${d1} × ${rupees(c1)} = ${rupees(d1 * c1)}. Left: ${rupees(budget - d1 * c1)}` },
        ...(into === 2 ? [] : [{ title: 'Step 2', text: `${d2} × ${rupees(c2)} = ${rupees(d2 * c2)}. Left: ${rupees(budget - d1 * c1 - d2 * c2)}` }]),
        { title: `Step ${into}`, text: `${got} × ${rupees(into === 2 ? c2 : c3)} = ${rupees(got * (into === 2 ? c2 : c3))}. ${rupees(budget - spent)} left, too little for another day` },
        { title: 'Length', text: `${normal} − ${saved} = ${answer}` },
      ],
      explanation: `The money buys ${days(saved)}. The first days are cheap, and each step makes the next day dearer.`,
      answer,
      errors: [
        err(answer - 1, 'Rounded up to one more day.', `Only ${rupees(budget - spent)} is left, and the next day costs ${rupees(into === 2 ? c2 : c3)}.`, true),
        err(normal - Math.floor(budget / c1), 'Paid the price of the first step for all days.', `Only ${days(d1)} can be had at ${rupees(c1)}.`),
        err(normal - Math.floor(budget / ((c1 + c2 + c3) / 3)), 'Used the average of the three prices.', 'The steps have different numbers of days, and the cheap ones come first.'),
        err(normal - d1 - (into === 3 ? d2 : 0), `Stopped after step ${into - 1}.`, `What is left buys ${days(got)} of the next step.`),
        err(saved, 'Gave the days saved.', `The project is ${days(saved)} shorter than ${normal}.`),
        err(normal - costs.length, 'Took all steps.', `They cost ${rupees(sum(costs))} together, and there is not so much money.`),
      ].filter((e) => e.value > 0 && e.value !== answer && count(budget) === saved),
    };
  },
  check: (q) => {
    let left = grab(q, /has ₹ ([\d,]+)/);
    let length = grab(q, /takes (\d+) days/);
    for (const c of (q.prompt.tables?.[0]?.rows ?? []).flatMap((r) => Array.from({ length: Number(r[2]) }, () => readNumber(r[3])))) {
      if (left < c) break;
      left -= c;
      length -= 1;
    }
    return length;
  },
});

const change = (n: number) => `It ${n < 0 ? 'falls' : 'rises'} by ${rupees(Math.abs(n))}`;
const lumpSum = computedTextTemplate({
  id: 'N12.machine-for-a-lump-sum',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const cut = rng.int(4, 9);
    const gap = rng.int(2, cut - 1);
    const time = cut + rng.int(4, 10);
    const long = rng.int(30, 60);
    const day = rng.step(5000, 15000, 500);
    const price = rng.step(10000, 110000, 1000);
    const answer = price - gap * day;
    if (Math.abs(answer) < 3000 || price > 1.7 * gap * day || price < 0.4 * gap * day) return null;
    const plan = pickPlan(rng);
    const x = rng.pick(['B', 'C', 'D'] as const);
    return {
      text: `${plan.who} plans to ${plan.job}. The critical path takes ${days(long)}. The longest path without activity ${x} takes ${days(long - gap)}. With a special machine, ${x} would take ${days(time - cut)} instead of ${time}. The machine is hired for the whole job, for ${rupees(price)}. Each day of the project costs ${rupees(day)} of indirect cost. How does the machine change the total cost?`,
      conventions: ['No other cost changes. Every path that is longer than the second figure holds this activity.'],
      hints: ['By how many days does the project get shorter, and not just the activity?'],
      working: [
        { title: 'Days won', text: `${x} gets ${days(cut)} shorter, but the path without it still takes ${days(long - gap)}. The project wins ${long} − ${long - gap} = ${days(gap)}.` },
        { title: 'Indirect cost saved', text: `${gap} × ${rupees(day)} = ${rupees(gap * day)}` },
        { title: 'Total cost', text: `Hire ${rupees(price)} − ${rupees(gap * day)} = ${answer < 0 ? '−' : ''}${rupees(Math.abs(answer))}` },
      ],
      explanation: `${change(answer)}. A lump sum does not depend on the days that count. Here only ${gap} of ${cut} do.`,
      correct: change(answer),
      errors: [
        err(change(price - cut * day === 0 ? -day : price - cut * day), 'Counted every day saved on the activity.', `After ${days(gap)}, another path is the longest.`, true),
        err(change(-gap * day), 'Left out the hire of the machine.', `${rupees(price)} has to be paid.`),
        err(change(-answer), 'Mixed up saving and extra cost.', `The hire of ${rupees(price)} is ${answer > 0 ? 'more' : 'less'} than the ${rupees(gap * day)} saved.`),
        err(change(price), 'Left out the days that are won.', `They save ${rupees(gap * day)} of indirect cost.`),
      ].slice(0, 3),
    };
  },
  check: (q) => {
    const [long, other] = [grab(q, /critical path takes (\d+)/), grab(q, /without activity \w takes (\d+)/)];
    const [fast, slow] = [grab(q, /would take (\d+) days?/), grab(q, /instead of (\d+)/)];
    const end = Math.max(other, long - (slow - fast));
    return change(grab(q, /whole job, for ₹ ([\d,]+)/) - (long - end) * grab(q, /project costs ₹ ([\d,]+)/));
  },
});

export const figureTemplates: readonly Template[] = [
  costAtTime, countedDays, gainOfADay, overtime, bestLength, indirectRange, firstBack, mostBack, forBudget, lumpSum, throughPaths, mostSaved, wasted, forDeadline,
].map((t) => twoMarks(t as Template));
