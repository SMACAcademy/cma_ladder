/**
 * K10 figure templates: cost that stops when a part is bought, several parts with hours short, two short resources,
 * extra equipment, services handed over, orders beyond the spare room, and the point at which the answer turns.
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, rupees, sum, val } from '../C/costing.shared';
import { signedErrors, twoMarks } from '../C/C22.shared';
import { PROFIT_FLIP, WHOLE_PERCENT, mix, pickFirm, profitMoves, word } from './K09.shared';

const digits = (s: string) => Number(s.replace(/[^\d]/g, ''));

// ---------------------------------------------------------------- c1

const stops = figureTemplate({
  id: 'K10.cost-that-stops-if-bought',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, part] = [pickFirm(rng), rng.pick(['brake shoe', 'gear cover', 'pump seal', 'switch box', 'hinge plate', 'fan blade'])];
    const units = rng.step(2000, 6000, 500);
    const v = rng.int(18, 60);
    const all = rng.int(3, 5);
    const go = rng.int(1, all - 1);
    const pay = 1000 * rng.int(36, 90);
    const [hire, rent] = [1000 * rng.int(40, 110), 1000 * rng.int(60, 180)];
    const answer = units * v + go * pay + hire;
    const errors = mix(rng, answer, [
      err(units * v, 'Counted the variable cost alone.', 'Some of the fixed cost ends as well when the part is bought.'),
      err(units * v + all * pay + hire, 'Took the pay of all the supervisors as saved.', 'Only those who leave are no longer paid.'),
      err(answer + rent, 'Counted the rent as saved.', 'The rent of the factory is paid with or without the part.'),
      err(units * v + go * pay, 'Left out the hire of the press, as a fixed cost.', 'The press is hired for this part and goes back.'),
      err(units * v + all * pay + hire + rent, 'Took the whole cost as saved.', 'A part of the fixed cost goes on.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} makes ${count(units)} units of a ${part} a year at a variable cost of ${rupees(v)} each. The work also bears these yearly costs:\n\n- ${word(all)} supervisors at ${rupees(pay)} each. If the part is bought, ${word(go)} of them would leave, and the ${all - go === 1 ? 'other would stay' : 'others would stay'} on for other work;\n- hire of a press used for this part alone, ${rupees(hire)};\n- a share of factory rent, ${rupees(rent)}.\n\nWhat yearly cost stops if the part is bought?`,
      hints: ['Go line by line. Who is no longer paid?'],
      working: [
        { title: 'Variable cost', text: `${count(units)} × ${rupees(v)} = ${rupees(units * v)}` },
        { title: 'Supervisors who leave', text: `${go} × ${rupees(pay)} = ${rupees(go * pay)}` },
        { title: 'Cost that stops', text: `${rupees(units * v)} + ${rupees(go * pay)} + ${rupees(hire)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} stops. The rent and the pay of those who stay go on.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [v, pay, hire] = amounts(q) as [number, number, number];
    const go = ['', 'one', 'two', 'three', 'four'].indexOf(/bought, (\w+) of them/.exec(q.prompt.text)?.[1] ?? '');
    return grab(q, /makes ([\d,]+) units/) * v + go * pay + hire;
  },
});

const CHOICE = (x: number) => (x > 0 ? `Make it: cheaper by ${rupees(x)}` : `Buy it: cheaper by ${rupees(-x)}`);
const CHOICE_FLIP = { mistake: 'Worked out the right difference but picked the dearer way.', why: 'The way with the lower total cost is cheaper.' };
const further = computedTextTemplate({
  id: 'K10.make-or-buy-with-one-more-machine',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const f = pickFirm(rng);
    const run = rng.step(2000, 4000, 500);
    const need = run + rng.step(500, 1500, 250);
    const [v, gap] = [rng.int(30, 80), rng.int(10, 40)];
    const p = v + gap;
    const hire = 1000 * rng.int(18, 60);
    const [stop, stay] = [1000 * rng.int(15, 60), 1000 * rng.int(15, 60)];
    const answer = need * gap - 2 * hire - stop;
    if (Math.abs(answer) < 4000 || Math.abs(answer) > 90_000 || stop === stay) return null;
    const errors = signedErrors(rng, answer, [
      err(answer + hire, 'Took the hire of one machine only.', 'One machine cannot make all the units, so two are needed.', true),
      err(answer - stay, 'Counted fixed cost that goes on.', 'It is paid whether the part is made or bought.'),
      err(answer + stop, 'Left out the fixed cost that ends with buying.', 'It is a cost of making the part.'),
      err(need * gap - Math.round((need / run) * hire) - stop, 'Charged a part of the second machine.', 'A whole machine has to be hired.'),
      err(answer + hire - stay, 'Took one machine and the wrong part of the fixed cost.', 'Two machines are needed, and only the cost that ends counts.'),
    ], CHOICE, CHOICE_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} needs ${count(need)} units of a part next year. A supplier would deliver all of them at ${rupees(p)} each. To make them costs ${rupees(v)} each in variable cost, on machines hired at ${rupees(hire)} a year each. A machine can make ${count(run)} units a year. The part also bears fixed cost of ${rupees(stop + stay)}, of which ${rupees(stop)} ends if the part is bought. The firm will either make all the units or buy all of them. Which is cheaper, and by how much?`,
      hints: ['How many machines are needed? Which fixed cost ends with buying?'],
      working: [
        { title: 'Machines', text: `${count(need)} units need 2 machines: 2 × ${rupees(hire)} = ${rupees(2 * hire)}` },
        { title: 'Make', text: `${count(need)} × ${rupees(v)} + ${rupees(2 * hire)} + ${rupees(stop)} = ${rupees(need * v + 2 * hire + stop)}` },
        { title: 'Buy', text: `${count(need)} × ${rupees(p)} = ${rupees(need * p)}` },
      ],
      explanation: `${CHOICE(answer)} a year. The second machine is hired whole, and only the fixed cost that ends is counted.`,
      correct: CHOICE(answer),
      errors,
    };
  },
  check(q) {
    const [p, v, hire, , stop] = amounts(q) as [number, number, number, number, number];
    const need = grab(q, /needs ([\d,]+) units/);
    return CHOICE(need * p - need * v - Math.ceil(need / grab(q, /can make ([\d,]+) units/)) * hire - stop);
  },
});

// ---------------------------------------------------------------- c2

const sets = figureTemplate({
  id: 'K10.sets-when-one-part-is-bought',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, thing] = [pickFirm(rng), rng.pick(['pump', 'mixer', 'loom', 'press', 'trolley', 'winch'])];
    const names = ['Body', 'Rotor', 'Cover'];
    const per = [1, rng.int(2, 4), rng.int(2, 3)];
    const hrs = [rng.int(3, 8), rng.int(1, 4), rng.int(1, 3)];
    const line = per.map((n, i) => n * (hrs[i] as number)) as [number, number, number];
    const whole = sum(line);
    const out = rng.int(1, 2);
    const left = whole - (line[out] as number);
    const answer = rng.step(60, 240, 10);
    const hours = answer * left;
    const errors = mix(rng, answer, [
      err(hours / whole, 'Took the hours of all three parts.', 'The part that is bought no longer needs machine time.'),
      err(hours / (whole - (hrs[out] as number)), 'Took off the hours of one unit of the part.', `Each ${thing} needs ${per[out]} of them.`),
      err(hours / (line[out] as number), 'Divided by the hours of the part that is bought.', 'The hours are now used for the other two parts.'),
      err(hours / (sum(hrs) - (hrs[out] as number)), 'Took one unit of each part.', `A ${thing} needs several units of some parts.`),
      err(hours / Math.max(...line.filter((_, i) => i !== out)), 'Took the hours of one of the two parts still made.', 'Both of them need the machines.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} assembles a ${thing} from three parts, all made on the same machines. The machines give ${count(hours)} hours a month, and this is what holds the output back. The firm now decides to buy the ${lower(names[out] as string)}s outside. How many ${thing === 'press' ? 'presses' : `${thing}s`} a month can it complete?`,
      tables: [table(['Part', `Units in one ${thing}`, 'Machine hours for one unit'], names.map((n, i) => [n, String(per[i]), String(hrs[i])]))],
      conventions: ['Assembly has enough time, and all the output can be sold.'],
      hints: ['How many machine hours does each one still need?'],
      working: [
        { title: 'Hours still needed for one', text: `${line.map((x, i) => (i === out ? null : `${per[i]} × ${hrs[i]}`)).filter((x) => x !== null).join(' + ')} = ${left}` },
        { title: 'Output', text: `${count(hours)} ÷ ${left} = ${count(answer)}` },
      ],
      explanation: `${count(answer)} can be completed. The machines now serve only the two parts still made.`,
      answer,
      errors,
    };
  },
  check(q) {
    const bought = /buy the (\w+)s outside/.exec(q.prompt.text)?.[1] ?? '';
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return grab(q, /give ([\d,]+) hours/) / sum(rows.filter((r) => (r[0] as string).toLowerCase() !== bought).map((r) => Number(r[1]) * Number(r[2])));
  },
});
function lower(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

interface PartLine { name: string; hours: number; extra: number }
/** Least extra cost of freeing `need` hours, when at most `sets` units of each part can be bought. */
export function leastToFree(parts: readonly PartLine[], setsWanted: number, need: number): { cost: number; bought: number[] } {
  const bought = parts.map(() => 0);
  let [left, cost] = [need, 0];
  for (const i of parts.map((_, k) => k).sort((a, b) => (parts[a] as PartLine).extra / (parts[a] as PartLine).hours - (parts[b] as PartLine).extra / (parts[b] as PartLine).hours)) {
    const p = parts[i] as PartLine;
    const take = Math.min(setsWanted, Math.ceil(left / p.hours));
    if (take <= 0) continue;
    bought[i] = take;
    left -= take * p.hours;
    cost += take * p.extra;
  }
  return { cost, bought };
}

const moreSets = figureTemplate({
  id: 'K10.profit-from-more-sets',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const parts: PartLine[] = ['P', 'Q', 'R'].map((name) => ({ name, hours: rng.int(2, 6), extra: 0 }));
    const rates = rng.shuffle([rng.int(4, 9), rng.int(11, 17), rng.int(20, 30)]);
    parts.forEach((p, i) => { p.extra = p.hours * (rates[i] as number); });
    const make = parts.map(() => 10 * rng.int(4, 15));
    const h = sum(parts.map((p) => p.hours));
    const [now, plus] = [rng.step(200, 500, 50), rng.step(50, 250, 50)];
    const wanted = now + plus;
    const need = plus * h;
    const { cost, bought } = leastToFree(parts, wanted, need);
    const used = bought.filter((x) => x > 0).length;
    const c = rng.int(9, 20) * 10 + Math.ceil(cost / plus / 10) * 10;
    const answer = plus * c - cost;
    if (used !== 2 || sum(bought.map((b, i) => b * (parts[i] as PartLine).hours)) !== need || answer < plus * 40) return null;
    const order = parts.map((_, i) => i).sort((a, b) => (rates[a] as number) - (rates[b] as number)) as [number, number, number];
    const byUnit = [...parts].sort((a, b) => a.extra - b.extra);
    const [first, second] = [parts[order[0]] as PartLine, parts[order[1]] as PartLine];
    const wrongRank = leastToFree(byUnit.map((p, k) => ({ ...p, extra: p.hours * (k + 1) })), wanted, need).bought;
    const wrongCost = sum(wrongRank.map((b, i) => b * (byUnit[i] as PartLine).extra));
    const errors = mix(rng, answer, [
      err(plus * c, 'Left out the extra cost of buying parts.', 'The hours are full, so more sets are possible only if parts are bought.'),
      err(plus * c - wrongCost, 'Ranked the parts by extra cost per unit.', 'Hours are short, so rank by extra cost for each hour freed.'),
      err(plus * c - plus * sum(parts.map((p) => p.extra)), 'Bought all three parts for the extra sets.', 'It is cheaper to buy one part for all the sets and make the others.'),
      err(plus * c - wanted * (first.extra + second.extra), 'Bought both parts for all the sets.', 'Only so many of the second part are bought as the missing hours call for.'),
      err(answer + (bought[order[1]] as number) * second.extra, 'Forgot the second part.', 'The first part alone does not free enough hours.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} sells a machine built from one unit each of parts P, Q and R. All three are made on lathes, which are fully used at ${count(now)} machines a month. The machine earns a contribution of ${rupees(c)} when all its parts are made. Demand has gone up to ${count(wanted)} machines a month. Parts can be bought in any number at the prices shown. If the firm meets the demand at least cost, by how much does its monthly profit rise?`,
      tables: [table(['Part', 'Lathe hours a unit', 'Variable cost to make', 'Price to buy'], parts.map((p, i) => [p.name, String(p.hours), rupees(make[i] as number), rupees((make[i] as number) + p.extra)]))],
      conventions: ['Only lathe hours are short. Fixed cost does not change.'],
      hints: ['How many hours are missing? Which part frees an hour at the least extra cost?'],
      working: [
        { title: 'Hours missing', text: `${count(plus)} × ${h} = ${count(need)}` },
        { title: 'Extra cost for an hour freed', text: parts.map((p, i) => `${p.name}: ${rupees(p.extra)} ÷ ${p.hours} = ${rupees(rates[i] as number)}`).join('. ') },
        { title: 'Parts to buy', text: `${first.name}: ${count(bought[order[0]] as number)} units, ${count((bought[order[0]] as number) * first.hours)} hours. ${second.name}: ${count(bought[order[1]] as number)} units, ${count((bought[order[1]] as number) * second.hours)} hours` },
        { title: 'Rise in profit', text: `${count(plus)} × ${rupees(c)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `Profit rises by ${rupees(answer)}. Part ${first.name} is bought for all ${count(wanted)} machines, and part ${second.name} for ${count(bought[order[1]] as number)} of them.`,
      answer,
      errors,
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const parts = rows.map((r) => ({ name: r[0] as string, hours: Number(r[1]), extra: digits(r[3] as string) - digits(r[2] as string) }));
    const [now, wanted] = [grab(q, /fully used at ([\d,]+)/), grab(q, /gone up to ([\d,]+)/)];
    return (wanted - now) * (amounts(q)[0] as number) - leastToFree(parts, wanted, (wanted - now) * sum(parts.map((p) => p.hours))).cost;
  },
});

// ---------------------------------------------------------------- c3

const both = figureTemplate({
  id: 'K10.one-part-that-frees-both',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [mach, lab] = [rng.step(240, 720, 120), rng.step(240, 720, 120)];
    const parts = ['K', 'L', 'M'].map((name) => ({ name, m: rng.pick([1, 2, 3, 4]), l: rng.pick([1, 2, 3, 4]), extra: rng.int(6, 40) }));
    const qty = parts.map((p) => Math.max(mach / p.m, lab / p.l));
    const cost = qty.map((n, i) => n * (parts[i] as { extra: number }).extra);
    const answer = Math.min(...cost);
    const best = cost.indexOf(answer);
    const sorted = [...cost].sort((a, b) => a - b) as [number, number, number];
    const b = parts[best] as (typeof parts)[number];
    if (sorted[1] - answer < 0.06 * answer || mach / b.m === lab / b.l || parts.some((p, i) => parts.some((x, k) => k > i && x.m === p.m && x.l === p.l))) return null;
    const less = Math.min(mach / b.m, lab / b.l) * b.extra;
    const byOne = parts.map((p) => (mach / p.m) * p.extra);
    const errors = mix(rng, answer, [
      err(less, 'Bought enough to free one of the two resources.', 'The other one would still be short.'),
      err((mach / b.m + lab / b.l) * b.extra, 'Bought a separate lot for each resource.', 'A unit that is bought frees machine time and labour together.'),
      err(sorted[1], 'Took the second-best part.', 'Another part frees both at a lower extra cost.'),
      err(Math.min(...byOne), 'Looked at machine hours alone.', 'Labour is short as well.'),
      err(sorted[2], 'Took the dearest of the three.', 'Work out the extra cost for each part and compare.'),
    ]);
    if (errors === null) return null;
    return {
      text: `For next month’s plan ${f} is short of ${count(mach)} machine hours and ${count(lab)} labour hours. It makes three parts, K, L and M, and needs 1,000 units of each. A supplier will take over **one** of them, for as many units as the firm likes. What is the least extra cost at which both shortages can be met?`,
      tables: [table(['Part', 'Machine hours a unit', 'Labour hours a unit', 'Extra cost to buy a unit'], parts.map((p) => [p.name, String(p.m), String(p.l), rupees(p.extra)]))],
      conventions: ['Units of the chosen part that are not bought are still made.'],
      hints: ['For each part: how many units must be bought before neither resource is short?'],
      working: parts.map((p, i) => ({ title: `Part ${p.name}`, text: `The larger of ${count(mach)} ÷ ${p.m} and ${count(lab)} ÷ ${p.l} is ${count(qty[i] as number)} units. ${count(qty[i] as number)} × ${rupees(p.extra)} = ${rupees(cost[i] as number)}` })),
      explanation: `The least extra cost is ${rupees(answer)}, by buying ${count(qty[best] as number)} units of part ${b.name}. The resource that needs more units sets the number.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [mach, lab] = [grab(q, /short of ([\d,]+) machine/), grab(q, /and ([\d,]+) labour/)];
    return Math.min(...(q.prompt.tables?.[0]?.rows ?? []).map((r) => Math.max(mach / Number(r[1]), lab / Number(r[2])) * digits(r[3] as string)));
  },
});

interface Two { need: [number, number]; m: [number, number]; l: [number, number]; e: [number, number]; mach: number; lab: number }
/** The least extra cost of buying two parts under two limits, by trying every number of the first part that is made. */
function twoLimits(d: Two): { cost: number; made: [number, number] } {
  let best = { cost: Infinity, made: [0, 0] as [number, number] };
  for (let x = 0; x <= d.need[0]; x++) {
    const y = Math.min(d.need[1], Math.floor((d.mach - x * d.m[0]) / d.m[1]), Math.floor((d.lab - x * d.l[0]) / d.l[1]));
    if (y < 0) break;
    const cost = (d.need[0] - x) * d.e[0] + (d.need[1] - y) * d.e[1];
    if (cost < best.cost) best = { cost, made: [x, y] };
  }
  return best;
}
const oneOnly = (d: Two, first: 0 | 1): number => {
  const other = first === 0 ? 1 : 0;
  const a = Math.min(d.need[first], Math.floor(d.mach / d.m[first]), Math.floor(d.lab / d.l[first]));
  const b = Math.min(d.need[other], Math.floor((d.mach - a * d.m[first]) / d.m[other]), Math.floor((d.lab - a * d.l[first]) / d.l[other]));
  return (d.need[first] - a) * d.e[first] + (d.need[other] - Math.max(0, b)) * d.e[other];
};
const corner = figureTemplate({
  id: 'K10.two-parts-under-two-limits',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [m1, m2] = [rng.int(2, 5), rng.int(1, 3)];
    const [l1, l2] = [rng.int(1, 3), rng.int(2, 5)];
    const [x, y] = [rng.step(100, 300, 20), rng.step(100, 300, 20)];
    const need: [number, number] = [x + rng.step(60, 200, 20), y + rng.step(60, 200, 20)];
    const e: [number, number] = [rng.int(8, 40), rng.int(8, 40)];
    const d: Two = { need, m: [m1, m2], l: [l1, l2], e, mach: x * m1 + y * m2, lab: x * l1 + y * l2 };
    // The best plan is the point at which both resources are used up.
    if (m1 * l2 <= m2 * l1 || e[0] * m2 >= e[1] * m1 || e[0] * l2 <= e[1] * l1) return null;
    const answer = (need[0] - x) * e[0] + (need[1] - y) * e[1];
    const [a, b] = [oneOnly(d, 0), oneOnly(d, 1)];
    if (Math.min(a, b) < answer * 1.04) return null;
    const errors = mix(rng, answer, [
      err(a, 'Made as many of part S as possible first.', 'That uses up one resource and leaves some of the other idle.'),
      err(b, 'Made as many of part T as possible first.', 'That uses up one resource and leaves some of the other idle.'),
      err(x * e[0] + y * e[1], 'Took the units that are made for the units that are bought.', 'The extra cost falls on the units bought.'),
      err(need[0] * e[0] + need[1] * e[1], 'Bought all the units of both parts.', 'The firm’s own hours can make many of them.'),
      err((need[0] - x) * e[1] + (need[1] - y) * e[0], 'Put the extra cost of each part on the other one.', 'Match each part with its own extra cost.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} needs ${count(need[0])} units of part S and ${count(need[1])} of part T next month. It has only ${count(d.mach)} machine hours and ${count(d.lab)} labour hours for them. Units that it cannot make are bought. What is the least extra cost of buying, over making all the units?`,
      tables: [table(['One unit', 'Part S', 'Part T'], [
        ['Machine hours', String(m1), String(m2)],
        ['Labour hours', String(l1), String(l2)],
        ['Extra cost to buy', rupees(e[0]), rupees(e[1])],
      ])],
      hints: ['The two resources give different rankings. Find the plan that uses up both.'],
      working: [
        { title: 'Rankings', text: `An hour of machine time saves ${m1 === 1 ? rupees(e[0]) : `${rupees(e[0])} ÷ ${m1}`} on S and ${m2 === 1 ? rupees(e[1]) : `${rupees(e[1])} ÷ ${m2}`} on T, so T leads. An hour of labour saves ${l1 === 1 ? rupees(e[0]) : `${rupees(e[0])} ÷ ${l1}`} on S and ${rupees(e[1])} ÷ ${l2} on T, so S leads` },
        { title: 'Use up both', text: `${m1}S + ${m2}T = ${count(d.mach)} and ${l1}S + ${l2}T = ${count(d.lab)} give S = ${count(x)} and T = ${count(y)}` },
        { title: 'Bought', text: `S: ${count(need[0])} − ${count(x)} = ${count(need[0] - x)}. T: ${count(need[1])} − ${count(y)} = ${count(need[1] - y)}` },
        { title: 'Extra cost', text: `${count(need[0] - x)} × ${rupees(e[0])} + ${count(need[1] - y)} × ${rupees(e[1])} = ${rupees(answer)}` },
      ],
      explanation: `The least extra cost is ${rupees(answer)}. Making as many as possible of one part first would cost ${rupees(Math.min(a, b))} at best.`,
      answer,
      errors,
    };
  },
  check(q) {
    const pair = (row: string): [number, number] => [val(q, row, 1), val(q, row, 2)];
    return twoLimits({
      need: [grab(q, /needs ([\d,]+) units/), grab(q, /and ([\d,]+) of part T/)], m: pair('Machine hours'), l: pair('Labour hours'), e: pair('Extra cost to buy'),
      mach: grab(q, /only ([\d,]+) machine/), lab: grab(q, /and ([\d,]+) labour/),
    }).cost;
  },
});

// ---------------------------------------------------------------- c4

const equipment = figureTemplate({
  id: 'K10.demand-at-which-more-equipment-pays',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, thing] = [pickFirm(rng), rng.pick(['bottle caps', 'cartons', 'valves', 'handles', 'filters', 'jar lids'])];
    const have = rng.step(2000, 9000, 500);
    const [gap, share] = [rng.int(8, 24), rng.int(2, 7)];
    const more = (gap - share) * rng.step(100, 400, 20);
    const [v, fixed] = [rng.int(12, 50), more * gap];
    const answer = have + more;
    if (fixed % 100 !== 0 || more < 1000 || more > 6000) return null;
    const errors = mix(rng, answer, [
      err(more, 'Gave the units above the present capacity.', `The present machines already make ${count(have)}. Add them.`),
      err(fixed / (v + gap), 'Divided the yearly cost by the price of the supplier.', 'Each unit made in place of one bought saves the difference between price and variable cost.'),
      err(fixed / v, 'Divided the yearly cost by the variable cost.', 'Divide by what a unit saves.'),
      err(have + fixed / (v + gap), 'Divided the yearly cost by the full price.', 'A unit made still has its variable cost.'),
      err(have + fixed / (gap - share), 'Added the share of rent to the cost of making.', 'The rent is the same with one machine or two.'),
      err(have + (fixed + have * share) / gap, 'Added the rent now charged to the first machine’s output.', 'The rent does not change with the second machine.'),
      err(2 * have + more, 'Counted the present capacity twice.', 'The second machine is only for the units that the first cannot make.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} makes ${thing} for its own packing at a variable cost of ${rupees(v)} each and a share of factory rent of ${rupees(share)} each. Its machine can make ${count(have)} a year. Any more are bought at ${rupees(v + gap)} each. A second machine of the same kind would add ${rupees(fixed)} to fixed cost a year. From what yearly need for ${thing}, in total, does the second machine pay?`,
      conventions: ['The present machine is kept in every case.', 'The second machine is large enough for all the further units.'],
      hints: ['How many units must the second machine make to cover its fixed cost? What does the first one make?'],
      working: [
        { title: 'Saved on each further unit made', text: `${rupees(v + gap)} − ${rupees(v)} = ${rupees(gap)}` },
        { title: 'Units for the second machine', text: `${rupees(fixed)} ÷ ${rupees(gap)} = ${count(more)}` },
        { title: 'Total need', text: `${count(have)} + ${count(more)} = ${count(answer)}` },
      ],
      explanation: `At a need of ${count(answer)} a year the two ways cost the same, and above it the second machine pays. It has to earn its fixed cost on the ${count(more)} units that the first machine cannot make.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [v, , p, fixed] = amounts(q) as [number, number, number, number];
    return grab(q, /can make ([\d,]+) a year/) + fixed / (p - v);
  },
});

const gapWays = figureTemplate({
  id: 'K10.cheapest-way-to-fill-a-gap',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const small = rng.step(1000, 2500, 250);
    const gap = small + rng.step(250, 1250, 250);
    const [v, e] = [rng.int(20, 50), rng.int(8, 25)];
    const p = v + e;
    const [f1, f2] = [500 * rng.int(8, 60), 500 * rng.int(20, 110)];
    const ways = [gap * p, f1 + small * v + (gap - small) * p, f2 + gap * v];
    const answer = Math.min(...ways);
    const best = ways.indexOf(answer);
    const next = Math.min(...ways.filter((_, i) => i !== best));
    if (next - answer < 0.012 * answer || f2 <= f1 || best === 0) return null;
    const errors = mix(rng, answer, [
      err(ways[0] as number, 'Bought all the units.', 'One of the machines saves more than its hire.'),
      err(ways[best === 1 ? 2 : 1] as number, 'Took the machine that is second best.', 'Compare all three totals.'),
      err(f1 + gap * v, 'Let the small machine make all the units.', `It can make only ${count(small)}.`),
      err(f1 + small * v, 'Left out the units that the small machine cannot make.', 'They have to be bought.'),
      err(gap * v, 'Left out the hire.', 'A machine must be hired before any unit is made.'),
    ]);
    if (errors === null) return null;
    return {
      text: `Next year ${f} needs ${count(gap)} units of a part more than its machines can make. There are three ways to get them:\n\n- buy them at ${rupees(p)} each;\n- hire a small machine at ${rupees(f1)} a year. It makes up to ${count(small)} units at a variable cost of ${rupees(v)} each. The rest are bought;\n- hire a large machine at ${rupees(f2)} a year. It can make all the units at the same variable cost.\n\nWhat is the lowest total cost of these units?`,
      conventions: ['Only one machine can be hired.'],
      hints: ['Work out all three totals. Mind the units that the small machine cannot make.'],
      working: [
        { title: 'Buy', text: `${count(gap)} × ${rupees(p)} = ${rupees(ways[0] as number)}` },
        { title: 'Small machine', text: `${rupees(f1)} + ${count(small)} × ${rupees(v)} + ${count(gap - small)} × ${rupees(p)} = ${rupees(ways[1] as number)}` },
        { title: 'Large machine', text: `${rupees(f2)} + ${count(gap)} × ${rupees(v)} = ${rupees(ways[2] as number)}` },
      ],
      explanation: `The lowest cost is ${rupees(answer)}, with the ${best === 1 ? 'small machine and some units bought' : 'large machine'}.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [p, f1, v, f2] = amounts(q) as [number, number, number, number];
    const [gap, small] = [grab(q, /needs ([\d,]+) units/), grab(q, /up to ([\d,]+) units/)];
    return gap * p - Math.max(0, small * (p - v) - f1, gap * (p - v) - f2);
  },
});

// ---------------------------------------------------------------- c5

const SERVICES = [
  { name: 'staff canteen', kit: 'kitchen equipment' },
  { name: 'laundry', kit: 'washing machines' },
  { name: 'printing room', kit: 'printing machines' },
  { name: 'repair shop', kit: 'tools and lathes' },
] as const;
const firstYear = figureTemplate({
  id: 'K10.first-year-after-handing-over',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, s] = [pickFirm(rng), rng.pick(SERVICES)];
    const [wages, supplies, share] = [1000 * rng.int(400, 800), 1000 * rng.int(150, 400), 1000 * rng.int(60, 200)];
    const [leave, sale] = [1000 * rng.int(60, 180), 1000 * rng.int(30, 140)];
    const answer = 1000 * rng.int(60, 260);
    const fee = wages + supplies - leave + sale - answer;
    if (fee < 300_000 || leave === sale) return null;
    const errors = mix(rng, answer, [
      err(answer + share, 'Counted the share of rent as saved.', 'The rent of the building goes on.'),
      err(answer + leave, 'Left out the pay on leaving.', 'It is a cost of handing the service over.'),
      err(answer - sale, 'Left out the sale of the equipment.', 'The money comes in because the service is handed over.'),
      err(answer + leave - sale, 'Left out both sums that come only once.', 'The question asks about the first year, in which both fall.'),
      err(answer + 2 * leave - 2 * sale, 'Turned the two single sums round.', 'Pay on leaving goes out, and the sale of equipment brings money in.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} runs its own ${s.name}. A contractor offers to take the service over for ${rupees(fee)} a year. The staff would leave and be paid ${rupees(leave)} once, and the ${s.kit} would be sold for ${rupees(sale)}. How much better off is the firm in the first year if it accepts?`,
      tables: [table([`Yearly cost of the ${s.name}`, 'Amount'], [['Wages', rupees(wages)], ['Supplies', rupees(supplies)], ['Share of the rent of the building', rupees(share)]])],
      conventions: ['The building stays in use, and its rent does not change.'],
      hints: ['Which yearly costs stop? Which sums come only once?'],
      working: [
        { title: 'Costs that stop', text: `${rupees(wages)} + ${rupees(supplies)} = ${rupees(wages + supplies)}` },
        { title: 'Each year', text: `${rupees(wages + supplies)} − ${rupees(fee)} = ${wages + supplies >= fee ? rupees(wages + supplies - fee) : `−${rupees(fee - wages - supplies)}`}` },
        { title: 'First year', text: `${wages + supplies >= fee ? rupees(wages + supplies - fee) : `−${rupees(fee - wages - supplies)}`} − ${rupees(leave)} + ${rupees(sale)} = ${rupees(answer)}` },
      ],
      explanation: `The firm is ${rupees(answer)} better off in the first year. The pay on leaving and the sale come once only, so later years look different.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [fee, leave, sale] = amounts(q) as [number, number, number];
    return val(q, 'Wages') + val(q, 'Supplies') + sale - fee - leave;
  },
});

const KEEP = (x: number) => (x > 0 ? `Hand it over: better by ${rupees(x)}` : `Keep it: better by ${rupees(-x)}`);
const contract = computedTextTemplate({
  id: 'K10.outsourcing-over-the-contract',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const [f, s] = [pickFirm(rng), rng.pick(SERVICES)];
    const years = 3;
    const own = 10_000 * rng.int(50, 90);
    const [upOwn, upFee] = [5000 * rng.int(2, 6), 5000 * rng.int(5, 16)];
    const fee = own - 5000 * rng.int(8, 24);
    const [leave, sale] = [5000 * rng.int(12, 40), 5000 * rng.int(4, 20)];
    const share = 5000 * rng.int(8, 20);
    const saving = [0, 1, 2].map((y) => own + y * upOwn - fee - y * upFee) as [number, number, number];
    const answer = sum(saving) - leave + sale;
    if (upFee <= upOwn || Math.abs(answer) < 15_000 || Math.abs(answer) > 260_000 || saving[0] <= 0) return null;
    const errors = signedErrors(rng, answer, [
      err(years * saving[0] - leave + sale, 'Took the first year’s saving for all three years.', 'The fee rises faster than the firm’s own cost, so the saving shrinks.', true),
      err(answer + leave, 'Left out the pay on leaving.', 'It has to be paid if the service is handed over.'),
      err(answer - sale, 'Left out the sale of the equipment.', 'That money comes only if the service is handed over.'),
      err(answer + 3 * share, 'Counted the share of rent as saved.', 'The rent goes on.'),
      err(sum(saving) - 3 * leave + 3 * sale, 'Counted the single sums in every year.', 'They fall in the first year only.'),
    ], KEEP, { mistake: 'Worked out the right difference but picked the dearer way.', why: 'The way that leaves the firm with more money is better.' });
    if (errors === null) return null;
    return {
      text: `${f} may hand its ${s.name} to a contractor for ${years} years. The fee is ${rupees(fee)} in the first year and goes up by ${rupees(upFee)} each year after that. The service now costs the firm ${rupees(own + share)} a year, of which ${rupees(share)} is a share of rent that goes on. The rest would stop. If the firm keeps the service, that rest will be the same in the first year and then go up by ${rupees(upOwn)} each year. On handing over, the staff are paid ${rupees(leave)} once, and the sale of the ${s.kit} brings ${rupees(sale)}. Over the ${years} years, what is better?`,
      conventions: ['Interest is left out.'],
      hints: ['Work out the saving of each year by itself.'],
      working: [
        { title: 'Own cost that would stop', text: `${[0, 1, 2].map((y) => rupees(own + y * upOwn)).join(' + ')} = ${rupees(3 * own + 3 * upOwn)}` },
        { title: 'Fees', text: `${[0, 1, 2].map((y) => rupees(fee + y * upFee)).join(' + ')} = ${rupees(3 * fee + 3 * upFee)}` },
        { title: 'Single sums', text: `Pay on leaving ${rupees(leave)}, less the sale at ${rupees(sale)}` },
        { title: 'Result', text: KEEP(answer) },
      ],
      explanation: `${KEEP(answer)} over the ${years} years. The first year alone would give a wrong picture, because the fee rises faster than the firm’s own cost.`,
      correct: KEEP(answer),
      errors,
    };
  },
  check(q) {
    const [fee, upFee, all, share, upOwn, leave, sale] = amounts(q) as [number, number, number, number, number, number, number];
    let x = sale - leave;
    for (let y = 0; y < 3; y++) x += all - share + y * upOwn - (fee + y * upFee);
    return KEEP(x);
  },
});

const minimum = figureTemplate({
  id: 'K10.jobs-at-which-own-service-is-as-cheap',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [kind, one] = rng.pick([['tests', 'test'], ['deliveries', 'delivery'], ['repairs', 'repair'], ['claims', 'claim']] as const);
    const base = rng.step(200, 600, 50);
    const [v, r] = [10 * rng.int(8, 25), 10 * rng.int(30, 60)];
    const answer = base + rng.step(100, 700, 20);
    const fee = 1000 * rng.int(60, 200);
    const fixed = fee + r * (answer - base) - v * answer;
    if (fixed < 40_000 || fixed <= fee - v * base + 3000) return null;
    const errors = mix(rng, answer, [
      err((fixed - fee) / (r - v), `Charged the further rate on every ${one}.`, `The yearly fee covers the first ${count(base)}.`),
      err(answer - base, `Gave the ${kind} above those in the yearly fee.`, `Add the first ${count(base)}.`),
      err((fixed + r * base) / (r - v), 'Left out the yearly fee.', 'The fee is paid in any case under the contract.'),
      err(answer + base, `Counted the first ${count(base)} twice.`, 'The number found from the two costs is the total already.'),
      err(base + fixed / r, 'Left out the firm’s own variable cost.', `Each own ${one} costs ${rupees(v)}.`),
      err(base + (fixed - fee) / (r - v), `Left out the variable cost of the first ${count(base)}.`, 'The firm’s own service bears it on all of them.'),
    ]);
    if (errors === null) return null;
    return {
      text: `An outside service offers ${f} a contract for ${kind}: a yearly fee of ${rupees(fee)}, which covers up to ${count(base)} ${kind}, and ${rupees(r)} for each one after that. The firm’s own service has fixed cost of ${rupees(fixed)} a year, which would stop, and variable cost of ${rupees(v)} for each ${one}. At what yearly number of ${kind} do both cost the same?`,
      conventions: [`The number lies above ${count(base)}.`],
      hints: [`Write the yearly cost of each way for a number above ${count(base)}, and set them equal.`],
      working: [
        { title: 'Contract', text: `${rupees(fee)} + ${rupees(r)} × (number − ${count(base)})` },
        { title: 'Own service', text: `${rupees(fixed)} + ${rupees(v)} × number` },
        { title: 'Equal cost', text: `(${rupees(fixed)} − ${rupees(fee)} + ${rupees(r * base)}) ÷ (${rupees(r)} − ${rupees(v)}) = ${count(answer)}` },
      ],
      explanation: `At ${count(answer)} ${kind} a year both cost ${rupees(fixed + v * answer)}. Above that number the firm’s own service is cheaper.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [fee, r, fixed, v] = amounts(q) as [number, number, number, number];
    const base = grab(q, /up to ([\d,]+)/);
    return (fixed - fee + r * base) / (r - v);
  },
});

// ---------------------------------------------------------------- c6

const full = figureTemplate({
  id: 'K10.lowest-price-through-a-full-department',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [a, b] = rng.pick([['Cutting', 'Polishing'], ['Moulding', 'Painting'], ['Weaving', 'Dyeing'], ['Casting', 'Grinding']] as const);
    const [v, x, y] = [10 * rng.int(20, 70), rng.int(2, 5), rng.int(1, 4)];
    const [earn, fixed] = [10 * rng.int(4, 16), 10 * rng.int(3, 9)];
    const answer = v + y * earn;
    const errors = mix(rng, answer, [
      err(v, 'Took the variable cost alone.', `The hours in ${b} are taken from work that earns a contribution.`),
      err(v + (x + y) * earn, `Charged the hours in ${a} with a lost contribution.`, `${a} has time to spare, so nothing is lost there.`),
      err(v + (x + y) * fixed, 'Took the full cost.', 'Fixed cost does not change with the order.'),
      err(v + x * earn, 'Charged the hours of the department that has time to spare.', 'The loss arises in the full one.'),
      err(v + y * earn + (x + y) * fixed, 'Added fixed cost to the lowest price.', 'It is paid with or without the order.'),
    ]);
    if (errors === null) return null;
    return {
      text: `A buyer asks ${f} for a special order. Each unit has a variable cost of ${rupees(v)} and passes through two departments: ${x} hours in ${a} and ${y} ${y === 1 ? 'hour' : 'hours'} in ${b}. ${a} has more than enough spare hours. ${b} is full, and an hour there now earns a contribution of ${rupees(earn)}. Fixed cost is charged at ${rupees(fixed)} an hour in both. What is the lowest price for a unit that leaves the firm no worse off?`,
      hints: ['In which department does the order push out other work?'],
      working: [
        { title: `Lost in ${b}`, text: `${y} × ${rupees(earn)} = ${rupees(y * earn)}` },
        { title: 'Lowest price', text: `${rupees(v)} + ${rupees(y * earn)} = ${rupees(answer)}` },
      ],
      explanation: `The lowest price is ${rupees(answer)}. Spare hours cost nothing, and hours of the full department cost what they now earn.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [v, earn] = amounts(q) as [number, number];
    return v + grab(q, /and (\d+) hours? in/) * earn;
  },
});

const push = computedTextTemplate({
  id: 'K10.order-that-pushes-out-usual-work',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const f = pickFirm(rng);
    const [lo, hi] = [rng.int(12, 30), rng.int(34, 60)];
    const [t1, t2] = [rng.int(2, 5), rng.int(2, 5)];
    const [n1, n2] = [rng.step(60, 160, 20), rng.step(200, 400, 20)];
    const flip = rng.bool();
    const spare = rng.step(100, 400, 50);
    const beyond = n1 * t1 + t2 * rng.step(20, 100, 10);
    const order = spare + beyond;
    const lost = n1 * t1 * lo + (beyond - n1 * t1) * hi;
    const answer = 500 * rng.pick([-1, 1]) * rng.int(5, 26);
    const gives = lost + answer;
    if (gives < 4000 || order % 10 !== 0 || beyond > 0.8 * n2 * t2) return null;
    const errors = signedErrors(rng, answer, [
      err(gives - beyond * lo, 'Took all the hours from the product that earns less.', 'It does not use that many hours.', true),
      err(gives - beyond * hi, 'Took the hours from the product that earns more.', 'The firm gives up the hours that earn least first.'),
      err(gives - order * lo, 'Took no notice of the spare hours.', 'Nothing is lost on hours that are idle.'),
      err(gives, 'Left out the work that is pushed out.', 'The order needs more than the spare hours.'),
      err(gives - n1 * t1 * lo, 'Stopped when the first product was pushed out.', 'The order needs further hours, taken from the other product.'),
    ], profitMoves, PROFIT_FLIP);
    if (errors === null) return null;
    const rows = [['Desk', count(n1), String(t1), rupees(lo * t1)], ['Shelf', count(n2), String(t2), rupees(hi * t2)]];
    if (flip) rows.reverse();
    return {
      text: `A special order would bring ${f} a contribution of ${rupees(gives)} and needs ${count(order)} machine hours. Only ${count(spare)} hours are spare. The rest must be taken from the usual products shown below. The order cannot be split. What does it do to the month’s profit?`,
      tables: [table(['Usual product', 'Units a month', 'Hours a unit', 'Contribution a unit'], rows)],
      conventions: ['The usual products can be cut by any number of units, with no effect on later sales.'],
      hints: ['Which product earns less for an hour? Does it use enough hours?'],
      working: [
        { title: 'Hours to be taken', text: `${count(order)} − ${count(spare)} = ${count(beyond)}` },
        { title: 'Earned by an hour', text: `Desk: ${rupees(lo)}. Shelf: ${rupees(hi)}` },
        { title: 'Given up', text: `Desk: ${count(n1 * t1)} hours × ${rupees(lo)} = ${rupees(n1 * t1 * lo)}. Shelf: ${count(beyond - n1 * t1)} hours × ${rupees(hi)} = ${rupees((beyond - n1 * t1) * hi)}` },
        { title: 'Effect on profit', text: `${rupees(gives)} − ${rupees(lost)}: ${profitMoves(answer)}` },
      ],
      explanation: `${profitMoves(answer)}. The desks go first, as their hours earn least, and shelves give the remaining hours.`,
      correct: profitMoves(answer),
      errors,
    };
  },
  check(q) {
    let left = grab(q, /needs ([\d,]+) machine/) - grab(q, /Only ([\d,]+) hours/);
    let x = amounts(q)[0] as number;
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ hours: digits(r[1] as string) * Number(r[2]), rate: digits(r[3] as string) / Number(r[2]) })).sort((a, b) => a.rate - b.rate);
    for (const r of rows) {
      const take = Math.min(left, r.hours);
      x -= take * r.rate;
      left -= take;
    }
    return profitMoves(x);
  },
});

// ---------------------------------------------------------------- c7

const waits = figureTemplate({
  id: 'K10.most-to-pay-when-an-order-waits',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, part] = [pickFirm(rng), rng.pick(['an axle', 'a bearing', 'a motor case', 'a spindle', 'a coupling'])];
    const [t, v] = [rng.int(2, 5), rng.int(40, 140)];
    const [units, per] = [rng.step(100, 400, 20), rng.int(20, 90)];
    const fixed = rng.int(8, 30);
    const hours = units * t;
    const gain = units * per;
    const answer = v + per;
    if (gain % hours === 0 && gain / hours === fixed) return null;
    const year = units + rng.step(100, 500, 20);
    const errors = mix(rng, answer, [
      err(per, 'Gave the contribution of the order for each part.', 'Buying also saves the variable cost of the part.'),
      err(v + fixed, 'Took the full cost of the part.', 'Fixed cost goes on, and the order that waits is left out.'),
      err(answer + fixed, 'Added fixed cost.', 'Fixed cost does not stop when parts are bought.'),
      err(v + gain / hours, 'Added the contribution of one hour.', `A part takes ${t} hours, so buying one frees ${t} hours.`),
      err(v + gain / year, 'Spread the order over all the parts of the month.', `Only ${count(units)} parts have to be bought to free the hours.`),
      err(v, 'Took the variable cost alone.', 'The hours freed can earn the contribution of the order.'),
    ]);
    if (errors === null) return null;
    return {
      text: `The machines of ${f} are full. An order that would earn a contribution of ${rupees(gain)} needs ${count(hours)} machine hours and must be taken whole. The firm makes ${count(year)} units a month of ${part}, each with ${t} machine hours, a variable cost of ${rupees(v)} and fixed cost of ${rupees(fixed)}. It could buy just enough of them to make room for the order. What is the highest price it can pay for each one bought without being worse off?`,
      hints: ['How many must be bought to free the hours? What does buying them make possible?'],
      working: [
        { title: 'Units to buy', text: `${count(hours)} ÷ ${t} = ${count(units)}` },
        { title: 'Contribution of the order for each', text: `${rupees(gain)} ÷ ${count(units)} = ${rupees(per)}` },
        { title: 'Highest price', text: `${rupees(v)} + ${rupees(per)} = ${rupees(answer)}` },
      ],
      explanation: `It can pay up to ${rupees(answer)} each. A bought unit saves ${rupees(v)} and helps to win an order worth ${rupees(per)} for each unit bought.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [gain, v] = amounts(q) as [number, number];
    return v + gain / (grab(q, /needs ([\d,]+) machine/) / grab(q, /with (\d+) machine hours/));
  },
});

const room = computedTextTemplate({
  id: 'K10.order-with-parts-bought-in',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const [t, rate, k] = [rng.int(2, 5), rng.int(8, 24), rng.int(26, 45)];
    const extra = t * rate;
    const limit = rng.step(60, 160, 20);
    const usual = rng.int(2, 4);
    const more = usual * rng.step(20, 80, 10);
    const hours = limit * t + more;
    const [make] = [10 * rng.int(5, 15)];
    const answer = 500 * rng.pick([-1, 1]) * rng.int(4, 24);
    const cost = limit * extra + more * k;
    const gives = cost + answer;
    if (gives < 5000 || hours % 10 !== 0) return null;
    const errors = signedErrors(rng, answer, [
      err(gives - hours * k, 'Took all the hours from the usual product.', 'Buying parts frees hours at a lower cost.', true),
      err(gives - hours * rate, 'Bought parts for all the hours.', `The supplier can send only ${count(limit)}.`),
      err(gives - limit * (make + extra) - more * k, 'Charged the whole price of the parts.', 'Their variable cost is saved, so only the difference is extra.'),
      err(gives - limit * extra, 'Left out the hours taken from the usual product.', 'The parts do not free enough hours.'),
      err(gives, 'Took the hours as free.', 'The machines are full, so room has to be made.'),
    ], profitMoves, PROFIT_FLIP);
    if (errors === null) return null;
    return {
      text: `The machines of ${f} are full. A special order offers a contribution of ${rupees(gives)} and needs ${count(hours)} machine hours. Room can be made in two ways, alone or together:\n\n- Buy a part that the firm now makes. It takes ${t} hours, costs ${rupees(make)} in variable cost and ${rupees(make + extra)} to buy. The supplier can send up to ${count(limit)} units.\n- Make less of the usual product. It takes ${usual} hours a unit and earns ${rupees(usual * k)} a unit.\n\nIf the firm makes room in the cheapest way, what does the order do to profit?`,
      hints: ['What does an hour cost in each of the two ways? How many hours can the parts free?'],
      working: [
        { title: 'Cost of an hour', text: `Parts: ${rupees(extra)} ÷ ${t} = ${rupees(rate)}. Usual product: ${rupees(usual * k)} ÷ ${usual} = ${rupees(k)}` },
        { title: 'Parts first', text: `${count(limit)} × ${t} = ${count(limit * t)} hours, for ${count(limit)} × ${rupees(extra)} = ${rupees(limit * extra)}` },
        { title: 'Rest from the usual product', text: `${count(more)} hours × ${rupees(k)} = ${rupees(more * k)}` },
        { title: 'Effect on profit', text: `${rupees(gives)} − ${rupees(cost)}: ${profitMoves(answer)}` },
      ],
      explanation: `${profitMoves(answer)}. Parts free the first ${count(limit * t)} hours at ${rupees(rate)} each, and the usual product gives up the rest.`,
      correct: profitMoves(answer),
      errors,
    };
  },
  check(q) {
    const [gives, make, buy, earn] = amounts(q) as [number, number, number, number];
    const [hours, t, limit, usual] = [grab(q, /needs ([\d,]+) machine/), grab(q, /It takes (\d+) hours, costs/), grab(q, /up to ([\d,]+) units/), grab(q, /It takes (\d+) hours a unit/)];
    let best = -Infinity;
    for (let n = 0; n <= Math.min(limit, hours / t); n++) best = Math.max(best, gives - n * (buy - make) - ((hours - n * t) / usual) * earn);
    return profitMoves(best);
  },
});

// ---------------------------------------------------------------- c8

const turnPrice = figureTemplate({
  id: 'K10.price-at-which-buying-is-as-good',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const units = rng.step(1000, 5000, 500);
    const [v, a, b, c] = [rng.int(30, 90), rng.int(4, 15), rng.int(2, 9), rng.int(1, 6)];
    const freight = rng.int(1, 5);
    const goes = rng.int(3, 12);
    const answer = v + a + b - c - freight;
    const errors = mix(rng, answer, [
      err(v + a + b - c, 'Left out the freight.', 'The firm pays it on top of the price.'),
      err(v + a - c - freight, 'Left out the rent that the freed space would bring.', 'Making the part gives up this rent.'),
      err(answer + 2 * c, 'Added the cost of checking.', 'It arises only if the part is bought, so it lowers the price that can be paid.'),
      err(answer + goes, 'Counted fixed cost that goes on.', 'It is paid whether the part is made or bought.'),
      err(v - freight, 'Took the variable cost alone.', 'Fixed cost that ends and rent from the space also count.'),
      err(v + a + b, 'Left out what buying adds: checking and freight.', 'Both are costs of buying.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} makes ${count(units)} units of a part a year at a variable cost of ${rupees(v)} each. Fixed cost of ${rupees(units * (a + goes))} is charged to the part, and ${rupees(units * a)} of it would end if the part were bought. The space could then be let for ${rupees(units * b)} a year. Buying would add ${rupees(units * c)} a year for checking the goods, and ${rupees(freight)} a unit for freight. At what price from the supplier is buying just as good as making?`,
      hints: ['What does the firm save or gain by not making the part? What does buying add besides the price?'],
      working: [
        { title: 'Saved and gained', text: `${count(units)} × ${rupees(v)} + ${rupees(units * a)} + ${rupees(units * b)} = ${rupees(units * (v + a + b))}` },
        { title: 'Less the checking', text: `${rupees(units * (v + a + b))} − ${rupees(units * c)} = ${rupees(units * (v + a + b - c))}, or ${rupees(v + a + b - c)} a unit` },
        { title: 'Less the freight', text: `${rupees(v + a + b - c)} − ${rupees(freight)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} a unit both ways cost the same. Below that price, buying is cheaper.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [v, , ends, rent, checks, freight] = amounts(q) as [number, number, number, number, number, number];
    const units = grab(q, /makes ([\d,]+) units/);
    return (units * v + ends + rent - checks - units * freight) / units;
  },
});

const share = figureTemplate({
  id: 'K10.usual-customers-who-ask-for-less',
  conceptId: 'c8',
  difficulty: 'complex',
  format: WHOLE_PERCENT,
  build(rng) {
    const f = pickFirm(rng);
    const answer = rng.int(5, 40);
    const usual = rng.step(2000, 9000, 1000);
    const [normal, less] = [10 * rng.int(20, 50), 10 * rng.int(3, 9)];
    const order = rng.step(200, 1500, 100);
    const v = normal - less - 5 * rng.int(1, 14);
    const tool = order * (normal - less - v) - (usual * answer * less) / 100;
    const [spare, fixed] = [order + rng.step(100, 600, 100), 5 * rng.int(2, 8)];
    if (tool < 1000 || tool % 100 !== 0 || tool > 0.6 * order * (normal - less - v)) return null;
    const gain = (usual * answer * less) / 100;
    const errors = mix(rng, answer, [
      err(Math.round((order * (normal - less - v) * 100) / (usual * less)), 'Left out the cost of the tool.', 'The tool lowers what the order adds.'),
      err(Math.round((gain * 100) / (usual * (normal - v))), 'Took the whole contribution of a unit as lost.', 'The customers still buy. They only pay less.'),
      err(Math.round((gain * 100) / (usual * (normal - less - v))), 'Divided by the contribution at the lower price.', 'Each unit loses the cut in its price.'),
      err(Math.round(((order * (normal - less - v - fixed) - tool) * 100) / (usual * less)), 'Charged the order with fixed cost.', 'It does not change with the order.'),
      err(Math.round((order * 100) / usual), 'Compared the units of the order with the usual sales.', 'Compare the gain of the order with the loss on usual sales.'),
    ].filter((e) => e.value < 100));
    if (errors === null) return null;
    return {
      text: `${f} sells ${count(usual)} units a year at ${rupees(normal)}. The variable cost is ${rupees(v)}, and fixed cost comes to ${rupees(fixed)} a unit. A new buyer offers ${rupees(normal - less)} a unit for ${count(order)} units, once. A tool for ${rupees(tool)} would be needed. There are ${count(spare)} units of spare capacity. The risk is that usual customers hear of the price and ask for it too. What share of the usual sales could go over to the lower price before the order stops paying?`,
      conventions: [WHOLE_PERCENT.roundingNote],
      hints: ['What does the order add by itself? What does each usual unit lose if its price is cut?'],
      working: [
        { title: 'The order by itself', text: `${count(order)} × (${rupees(normal - less)} − ${rupees(v)}) − ${rupees(tool)} = ${rupees(gain)}` },
        { title: 'Loss on a usual unit', text: `${rupees(normal)} − ${rupees(normal - less)} = ${rupees(less)}` },
        { title: 'Units that would eat up the gain', text: `${rupees(gain)} ÷ ${rupees(less)} = ${count(gain / less)}, which is ${answer}% of ${count(usual)}` },
      ],
      explanation: `If ${answer}% of the usual sales go over to the lower price, the gain on the order is gone.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [normal, v, , price, tool] = amounts(q) as [number, number, number, number, number];
    return ((grab(q, /for ([\d,]+) units, once/) * (price - v) - tool) / (normal - price) / grab(q, /sells ([\d,]+) units/)) * 100;
  },
});

export const figureTemplates: Template[] = [
  stops, sets, firstYear, full, further, both, equipment, gapWays, minimum, push, waits, turnPrice, moreSets, corner, contract, room, share,
].map((t) => twoMarks(t));
