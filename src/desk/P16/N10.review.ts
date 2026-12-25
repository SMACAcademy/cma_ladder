/** N10.d2: a project at a review. What the work under way still needs, a critical path that has moved, negative float, and two offers to win days back. */
import { jobPaths, type Job } from '@/engine/operations/network';
import { whatIsLeft } from '@/engine/operations/projectPlan';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { FINISH_START, OVERLAPS, after, at, drawFrom, drawUntil, grab, jobPath, jobsOf, lengthOf, listed, longer, longestFirst, pickPlan, rowOf, rupeeCheck, schedule, span, timeCheck } from './N10.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const days = (n: number) => span(n, 'days');
interface State { id: string; spent: number; share: number; left: number }

function build(rng: Rng): DeskSheet | null {
  const jobs = jobsOf(drawFrom(rng, OVERLAPS, 4, 14));
  const s = schedule(jobs);
  const today = rng.int(Math.round(s.duration * 0.3), Math.round(s.duration * 0.55));
  const done = s.rows.filter((r) => r.ef <= today).map((r) => r.id);
  const going = s.rows.filter((r) => r.es < today && r.ef > today);
  if (done.length < 1 || going.length !== 2 || today % 5 === 0) return null;
  const states: State[] = going.map((r) => { const [spent, share] = [today - r.es, rng.pick([20, 25, 30, 40, 50, 60, 75])]; return { id: r.id, spent, share, left: (spent * (100 - share)) / share }; });
  if (states.some((k) => !Number.isInteger(k.left) || k.spent < 2 || k.spent + k.left > 2 * rowOf(s, k.id).time || 2 * (k.spent + k.left) < rowOf(s, k.id).time)) return null;
  const open = jobs.filter((j) => !done.includes(j.id) && !states.some((k) => k.id === j.id));
  if (open.length < 3 || open.some((j) => j.after.every((p) => done.includes(p)))) return null;
  const rest = whatIsLeft(jobs, done, Object.fromEntries(states.map((k) => [k.id, k.left])));
  const chains = longestFirst(rest);
  const [first, second] = [at(chains, 0), at(chains, 1)];
  if (chains.length < 3 || first.t === second.t) return null;
  const end = today + first.t;
  const date = s.duration + rng.int(0, 2);
  const late = end - date;
  const old = longestFirst(jobs);
  if (late < 3 || at(old, 0).t === at(old, 1).t) return null;
  const oldPath = at(old, 0).p;
  // The critical path has moved: what is left of the old one is not the longest chain any more.
  if (first.p.every((id) => oldPath.includes(id))) return null;
  const mine = first.p.filter((id) => open.some((j) => j.id === id) && (jobs.find((j) => j.id === id) as Job).time >= 6);
  if (mine.length === 0) return null;
  const chief = rng.pick(mine);
  const others = open.filter((j) => j.id !== chief && j.time >= 5).map((j) => j.id);
  if (others.length === 0) return null;
  // Work on the longest chain is named first in some cases and second in others.
  const [x, y] = (rng.bool() ? [chief, rng.pick(others)] : [rng.pick(others), chief]) as [string, string];
  const [cx, cy] = [rng.int(2, 4), rng.int(2, 4)];
  const p = rng.step(6000, 15000, 1000);
  const [ax, ay] = [cx * rng.step(3000, 14000, 1000), cy * rng.step(3000, 14000, 1000)];
  const choices = [{ name: 'Neither', cut: {}, paid: 0 }, { name: `Only ${x}`, cut: { [x]: -cx }, paid: ax }, { name: `Only ${y}`, cut: { [y]: -cy }, paid: ay }, { name: 'Both', cut: { [x]: -cx, [y]: -cy }, paid: ax + ay }]
    .map((c) => { const over = Math.max(0, today + lengthOf(longer(rest, c.cut)) - date); return { ...c, over, total: c.paid + over * p }; });
  const sorted = [...choices].sort((a, b) => a.total - b.total);
  const best = at(sorted, 0);
  if (at(sorted, 1).total - best.total < 2000 || (best.name === 'Neither' && !rng.bool(0.25))) return null;
  const plan = pickPlan(rng);
  const state = (id: string) => { const k = states.find((q) => q.id === id); return done.includes(id) ? 'Finished' : k ? `${k.share}% done in ${k.spent} days` : 'Not begun'; };
  const room = date - today;
  const oldRest = oldPath.filter((id) => !done.includes(id));
  const oldLong = Math.max(0, ...jobPaths(rest).filter((q) => q.every((id) => oldPath.includes(id))).map((q) => at(chains.filter((c) => c.p.join() === q.join()), 0).t));
  const z = oldRest.find((id) => !first.p.includes(id));
  if (!z) return null;
  const gapText = (t: number) => (t > room ? `**−${t - room}**` : String(room - t));
  const money = (n: number) => (n === 0 ? 'Nil' : num(n));
  const act = best.name === 'Neither' ? 'take neither offer' : best.name === 'Both' ? 'take both offers' : `take only the offer for ${best.name.slice(5)}`;
  const useless = choices.find((c) => c.name.startsWith('Only') && c.over === late);
  return {
    prompt: {
      text: `${plan.who} is to ${plan.job}. The plan was made for ${days(s.duration)}, and the client allows ${date}. Each day after that costs a penalty of ${inr(p)}. At the end of day ${today}, the site is reviewed. The table shows what was found.\n\n(a) How many more days does the work under way need?\n(b) On which day will the project be finished if nothing is changed? What does that cost?\n(c) List the chains of work that are left. How much time has each to spare until the client’s date? What does a figure below zero mean?\n(d) By the old plan, ${jobPath(oldPath)} was the critical path. The site head wants to give more people to **${z}** for that reason. Is this wise?\n(e) Two offers are on the table. A night shift would do **${x}** in ${days(cx)} less, for ${inr(ax)}. Hired machines would do **${y}** in ${days(cy)} less, for ${inr(ay)}. The firm can take one of them, both or neither. What do you advise?`,
      tables: [{ head: ['Activity', 'Comes right after', 'Planned days', `State after day ${today}`], rows: jobs.map((j) => [j.id, after(j), String(j.time), state(j.id)]) }],
    },
    conventions: [FINISH_START, 'Work under way goes on at the pace it has had so far. Work that has not begun takes its planned time.', 'Finishing before the client’s date brings nothing. Each offer can only be taken as a whole.'],
    checkpoints: [
      timeCheck('left', `Days that ${at(states, 0).id} still needs`, at(states, 0).left, 'Days spent, times the open share, divided by the finished share.'),
      timeCheck('end', 'Day on which the project ends without a change', end, 'Days gone, plus the longest chain of open work.'),
      timeCheck('late', 'Days after the client’s date', late, 'Compare with the date the client allows, not with the plan.', (own) => (own.end ?? 0) - date),
      rupeeCheck('pen', 'Penalty without a change', late * p, 'Days late times the penalty of a day.', (own) => (own.late ?? 0) * p),
      rupeeCheck('least', 'Least cost: price of the offers taken and penalty left', best.total, 'Work out all four choices, each with its own longest chain.'),
    ],
    answer: [
      { text: `**(a) Work under way**\n${states.map((k) => `- ${k.id}: ${k.share}% took ${k.spent} days. The other ${100 - k.share}% take ${k.spent} × ${100 - k.share} ÷ ${k.share} = **${days(k.left)}**. The plan would leave ${days(rowOf(s, k.id).ef - today)}.`).join('\n')}` },
      { text: `**(b) New end**\nThe longest chain of open work is ${jobPath(first.p)} with ${days(first.t)}. The project ends on day ${today} + ${first.t} = **${end}**. This is ${end} − ${date} = **${days(late)}** after the client’s date.\nPenalty: ${late} × ${inr(p)} = **${inr(late * p)}**` },
      { text: `**(c) Time to spare**\nUntil the client’s date, ${date} − ${today} = ${days(room)} are left.\nA figure below zero is negative float. The chain needs that much more time than there is, and at least that much must be won back on it.`, tables: [{ caption: 'Chains of open work (days)', head: ['Chain', 'Working', 'Needs', 'To spare'], rows: chains.map((c) => [jobPath(c.p), c.p.map((id) => (rest.find((j) => j.id === id) as Job).time).join(' + '), String(c.t), gapText(c.t)]) }] },
      { text: `**(d) More people for ${z}?**\nNo. The critical path has moved. What is left of the old path takes ${days(oldLong)}, and ${jobPath(first.p)} takes ${first.t}. ${z} does not lie on the longest chain, so faster work there does not bring the end forward by a day. After each review, the critical path must be looked for again.` },
      { text: `**(e) Advice**\nFor each choice, take the new times and look for the longest chain again.\nThe firm should **${act}**. That costs **${inr(best.total)}** in all, against ${inr(late * p)} without a change.${best.over > 0 && best.name !== 'Neither' ? ` The project is still ${days(best.over)} late, ${best.name === 'Both' ? 'and no more offers are on the table' : 'but winning back more would cost more than it saves'}.` : ''}${best.name === 'Neither' ? ' What the offers save in penalty is less than their price. The client should be told the new date now.' : ''}${useless && best.name !== 'Neither' ? ` The offer for ${useless.name.slice(5)} alone would save no penalty at all, as another chain stays just as long.` : ''}`, tables: [{ caption: 'The four choices (₹)', head: ['Offers taken', 'Price', 'Days late', 'Penalty', 'Total'], rows: choices.map((c) => [c.name, money(c.paid), String(c.over), money(c.over * p), c === best ? `**${num(c.total)}**` : num(c.total)]) }] },
    ],
    guide: [
      step(1, `Time still needed by ${listed(states.map((k) => k.id))}, from the pace so far`),
      step(0.5, `Longest chain of open work: ${jobPath(first.p)}`),
      step(0.5, `End on day ${end}, ${days(late)} late`),
      step(0.5, `Penalty of ${inr(late * p)}`),
      step(1, 'All open chains with their time to spare'),
      step(0.5, 'Negative float explained'),
      step(1, `More people for ${z} turned down, as the critical path has moved`),
      step(1, 'All four choices worked out, each with its own longest chain'),
      step(1, `Clear advice: ${act}`),
    ],
    watch: [
      'Finished work no longer counts. Do not add up the old path from its beginning.',
      'Days saved on one chain help only until another chain is the longest.',
      'Compare with the client’s date and not with the plan when you work out the penalty.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [today, date, p] = [grab(s, /end of day (\d+)/), grab(s, /client allows (\d+)/), grab(s, /penalty of ₹ ([\d,]+)/)];
  const lefts: number[] = [];
  const jobs: Job[] = (s.prompt.tables?.[0]?.rows ?? []).map(([id = '', list = '', t = '', state = '']) => {
    const m = /^(\d+)% done in (\d+) days/.exec(state);
    const left = m ? Math.round(((Number(m[2]) * 100) / Number(m[1]) - Number(m[2])) * 1e6) / 1e6 : Number(t);
    if (m) lefts.push(left);
    return { id, time: state === 'Finished' ? 0 : left, after: list === 'None' ? [] : list.split(', ') };
  });
  const offers = [...s.prompt.text.matchAll(/would do \*\*(\w)\*\* in (\d+) days? less, for ₹ ([\d,]+)\./g)].map((m) => ({ id: m[1] as string, cut: Number(m[2]), price: Number((m[3] as string).replace(/,/g, '')) }));
  const lateWith = (xs: typeof offers) => Math.max(0, today + lengthOf(longer(jobs, Object.fromEntries(xs.map((o) => [o.id, -o.cut])))) - date);
  const costs = [[], [at(offers, 0)], [at(offers, 1)], offers].map((xs) => xs.reduce((a, o) => a + o.price, 0) + lateWith(xs) * p);
  const late = lateWith([]);
  return offers.length === 2 && agrees(s, { left: at(lefts, 0), end: date + late, late, pen: late * p, least: Math.min(...costs) });
}
export const reviewUnit = unitsFor('N10')(2, 'A project half done, and late', 'Time still needed from the pace so far, a critical path that has moved, negative float, and two offers to win days back', { build: drawUntil(build, 400), verify });
