/**
 * N09 figure templates: numbers by the residue method, two events that work together, policies on the same numbers with
 * work carried over, projects, late receipts with a loan, and the number of runs. Each `check` replays the printed run.
 */
import { table } from '@/content/rich';
import { carried, cashAtFloor, collections, cycleLength, projectTime, residues, runsForSmallerError } from '@/engine/operations/trials';
import { expectedValue } from '@/engine/operations/simulation';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, rupees, sum } from '../C/costing.shared';
import { lookUp, readChances, readNumbers } from '../T/T18.shared';
import { INDEPENDENT, PATHS, SHARING, at, drawEvent, drawsTable, eventTables, jobText, pickJob, rangesText, readRun, steps, twoMarks, two } from './N09.shared';

const uniq = <T>(xs: readonly T[]) => [...new Set(xs)];
const plus = (xs: readonly (number | string)[]) => xs.join(' + ');
const three = (n: number) => String(n).padStart(3, '0');
/** Whole events, tried again until a run shows what the question needs. */
const again = <T>(rng: Rng, make: (rng: Rng) => T | null, tries = 60): T | null => {
  for (let i = 0; i < tries; i++) {
    const x = make(rng);
    if (x !== null) return x;
  }
  return null;
};

// ---------------------------------------------------------------- c2: making random numbers

const RULE = 'Each new number is the remainder of a division. The string begins with the first number after the seed.';
const ruleText = (a: number, b: number, m: number) => `(${a === 1 ? 'last number' : `${a} × last number`}${b > 0 ? ` + ${b}` : ''}) ÷ ${m}`;
const typeOf = (a: number, b: number) => (a === 1 ? 'additive' : b === 0 ? 'multiplicative' : 'mixed');
const readRule = (text: string) => {
  const [, first, plusB, m] = /\((?:(\d+) × )?last number(?: \+ (\d+))?\) ÷ (\d+)/.exec(text) as unknown as [string, string | undefined, string | undefined, string];
  return { a: Number(first ?? 1), b: Number(plusB ?? 0), m: Number(m), seed: Number(/seed (?:is )?(\d+)/.exec(text)?.[1]) };
};

const nextNumber = computedTextTemplate({
  id: 'N09.number-by-the-rule',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const [a, b, m] = [rng.int(2, 9), rng.int(1, 15), rng.int(11, 40)];
    const seed = rng.int(1, m - 1);
    const [x, y] = residues({ a, b, m }, seed, 2) as [number, number];
    const quotient = Math.floor((a * x + b) / m);
    const plain = (a * x) % m;
    if (new Set([x, y, quotient, plain]).size < 4 || y === 0) return null;
    return {
      text: `A computer makes random numbers by the residue method. The next number is the **remainder** of ${ruleText(a, b, m)}, and the seed is ${seed}. What is the **second** number of the string?`,
      conventions: [RULE],
      hints: ['Find the first number from the seed. Then put this number into the rule.'],
      working: [{ title: 'First number', text: `(${a} × ${seed} + ${b}) ÷ ${m}: ${a * seed + b} = ${Math.floor((a * seed + b) / m)} × ${m} + ${x}` }, { title: 'Second number', text: `(${a} × ${x} + ${b}) ÷ ${m}: ${a * x + b} = ${quotient} × ${m} + ${y}` }],
      explanation: `The first number is ${x}. It takes the place of the seed, and the remainder is then ${y}.`,
      correct: String(y),
      errors: [
        err(String(x), 'Stopped after one step.', `${x} is the first number of the string. It must go through the rule once more.`, true),
        err(String(quotient), 'Took the result of the division.', 'The random number is what is left over after the division.'),
        err(String(plain), 'Forgot the constant that is added.', `${b} is added before the division.`),
      ],
    };
  },
  check: (q) => {
    const { a, b, m, seed } = readRule(q.prompt.text);
    let r = seed;
    for (let i = 0; i < 2; i++) { r = a * r + b; while (r >= m) r -= m; }
    return String(r);
  },
});

const cycle = computedTextTemplate({
  id: 'N09.string-that-repeats',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const [a, b, m] = [rng.pick([1, 2, 3, 4, 5, 6, 7]), rng.int(0, 9), rng.int(9, 24)];
    if (a === 1 && b < 2) return null;
    const seed = rng.int(1, m - 1);
    const n = cycleLength({ a, b, m }, seed);
    const xs = residues({ a, b, m }, seed, m + 1);
    // The seed itself comes back, so the string has no odd beginning.
    if (n < 3 || n > 8 || n >= m - 1 || at(xs, n - 1) !== seed) return null;
    const top = Math.max(...xs.slice(0, n));
    const slips = rng.shuffle([
      err(String(n + 1), 'Counted the first repeated number too.', `The number after the ${n} different ones is an old one.`),
      err(String(n - 1), 'Stopped too early.', `The number ${at(xs, n - 1)} is still a new one in the string.`),
      err(String(m - n), 'Counted the numbers that never come.', `${m - n} of the ${m} possible remainders are missing. The question asks for those that do come.`),
      err(String(top), 'Took the largest number of the string.', `${top} is a number in the string and does not say how many there are.`),
    ].filter((e, k, all) => e.value !== String(n) && e.value !== String(m) && all.findIndex((y) => y.value === e.value) === k));
    if (slips.length < 2) return null;
    return {
      text: `Random numbers are made by the residue method of the ${typeOf(a, b)} type. The next number is the **remainder** of ${ruleText(a, b, m)}, and the seed is ${seed}. How many different numbers does the string give before it repeats itself?`,
      conventions: [RULE],
      hints: ['Write down the numbers until one comes that you have already had.'],
      working: [{ title: 'String', text: `${xs.slice(0, n + 1).join(', ')}, …` }, { title: 'Repeat', text: `The number after the ${n}th is ${at(xs, n)} again.`.replace('3th', '3rd') }],
      explanation: `The string is ${xs.slice(0, n).join(', ')}, and then it begins again with ${at(xs, 0)}. So there are only ${n} different numbers out of ${m} that the rule could give. A good rule has a long cycle.`,
      correct: String(n),
      errors: [
        err(String(m), 'Took the modulus for the length of the string.', `${m} is the most that is possible. This rule comes back to its first number after ${n}.`, true),
        ...slips.slice(0, 2),
      ],
    };
  },
  check: (q) => {
    const { a, b, m, seed } = readRule(q.prompt.text);
    const had = new Set<number>();
    for (let r = (a * seed + b) % m; !had.has(r); r = (a * r + b) % m) had.add(r);
    return String(had.size);
  },
});

const EVENTS = [
  ['Late days of a ship', 'ship', [0, 1, 2, 3]], ['Machines that stop in a week', 'workshop', [0, 1, 2, 3]], ['Claims in a day', 'insurer', [2, 3, 4, 5]], ['Cancelled rooms in a night', 'hotel', [0, 2, 4, 6]], ['Rainy days in a week', 'tea garden', [1, 2, 3, 4]], ['Broken panes in a load', 'glass works', [0, 5, 10, 15]],
] as const;
const threeDigits = computedTextTemplate({
  id: 'N09.range-with-three-digits',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const [name, who, values] = rng.pick(EVENTS);
    const parts = [rng.int(10, 60), rng.int(20, 70), rng.int(20, 70)].map((x) => x * 5);
    const chances = [...parts, 1000 - sum(parts)];
    if (at(chances, 3) < 50 || chances.every((c) => c % 10 === 0)) return null;
    const i = rng.int(1, 2);
    const from = sum(chances.slice(0, i));
    const c = at(chances, i);
    const range = (x: number, y: number) => `${three(x)} – ${three(y)}`;
    const show = (x: number) => `${x / 10}%`;
    return {
      text: `The records of ${/^[aeio]/.test(who) ? 'an' : 'a'} ${who} give the table below. As some chances are not whole per cents, numbers with **three** digits are used, 000 to 999. Which numbers belong to the value ${at(values, i)}?`,
      tables: [table([name, 'Chance'], values.map((v, k) => [String(v), show(at(chances, k))]))],
      conventions: ['The numbers are given to the values in the order of the table, beginning with 000.'],
      hints: ['With 1,000 numbers, 1% is worth 10 numbers.'],
      working: [{ title: 'Used up before', text: `${i === 1 ? '' : `${plus(chances.slice(0, i).map(show))} = `}${show(from)}, so 000 to ${three(from - 1)}` }, { title: 'Own numbers', text: `${show(c)} of 1,000 = ${c} numbers, from ${three(from)} to ${three(from + c - 1)}` }],
      explanation: `${from} numbers are used up by the ${i === 1 ? 'value' : 'values'} before. The next ${c} numbers belong to ${at(values, i)}: ${range(from, from + c - 1)}.`,
      correct: range(from, from + c - 1),
      errors: [
        err(range(from + 1, from + c), 'Began one number too late.', `The first ${from} numbers end with ${three(from - 1)}, as 000 counts as well.`, true),
        err(range(0, c - 1), 'Began again at 000.', `000 to ${three(from - 1)} belong to the ${i === 1 ? 'value' : 'values'} before.`),
        err(range(from, from + c), 'Took one number too many.', `This would be ${c + 1} numbers and not ${c}.`),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const v = /to the value (\d+)\?/.exec(q.prompt.text)?.[1];
    // Hand out the numbers one by one.
    const pile = rows.flatMap((r) => Array.from({ length: Math.round(Number.parseFloat(at(r, 1)) * 10) }, () => at(r, 0)));
    return `${three(pile.indexOf(v as string))} – ${three(pile.lastIndexOf(v as string))}`;
  },
});

// ---------------------------------------------------------------- c3: two events that work together

const MAKERS = [
  { firm: 'Chandan Incense', goods: 'boxes of incense', base: [200, 50], cost: [30, 4], extra: [24, 40] },
  { firm: 'Kaveri Pickles', goods: 'jars of pickle', base: [300, 50], cost: [60, 5], extra: [30, 50] },
  { firm: 'Mithila Toys', goods: 'wooden toys', base: [100, 50], cost: [80, 10], extra: [50, 90] },
  { firm: 'Aravali Honey', goods: 'jars of honey', base: [150, 50], cost: [90, 10], extra: [50, 80] },
  { firm: 'Bandhani Prints', goods: 'scarves', base: [100, 20], cost: [120, 10], extra: [70, 120] },
  { firm: 'Surya Candles', goods: 'packs of candles', base: [250, 50], cost: [40, 5], extra: [30, 50] },
] as const;
function venture(rng: Rng, n: number) {
  const k = rng.pick(MAKERS);
  const units = drawEvent(rng, 'Units sold in a week', steps(k.base[0], k.base[1], 4), n, 'units');
  const cost = drawEvent(rng, 'Unit cost', steps(k.cost[0], k.cost[1], 3), n);
  if (!units || !cost) return null;
  const price = k.cost[0] + rng.int(k.extra[0], k.extra[1]);
  const fixed = Math.round((k.base[0] * (price - k.cost[0])) / 100 * rng.int(40, 80) / 100) * 100;
  return { ...k, units, unitCost: cost, price, fixed };
}
type Venture = NonNullable<ReturnType<typeof venture>>;
const ventureText = (v: Venture) => `${v.firm} sells ${v.goods} at ${rupees(v.price)} each. The units sold in a week and the unit cost both depend on chance. Fixed costs are ${rupees(v.fixed)} a week.`;
const ventureTables = (v: Venture) => {
  const [a, b] = eventTables([v.units, v.unitCost]);
  return [a, { ...b, rows: (b?.rows ?? []).map((r) => [rupees(Number(r[0])), at(r, 1)]) }] as ReturnType<typeof eventTables>;
};
const VENTURE = [SHARING, INDEPENDENT];
const profitOf = (v: Venture, u: number, c: number) => u * (v.price - c) - v.fixed;

const oneTrial = figureTemplate({
  id: 'N09.profit-of-one-week',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const v = again(rng, (r) => venture(r, 1));
    if (!v) return null;
    const [u, c] = [at(v.units.run, 0), at(v.unitCost.run, 0)];
    const [n1, n2] = [at(v.units.numbers, 0), at(v.unitCost.numbers, 0)];
    const [su, sc] = [lookUp(v.units, n2), lookUp(v.unitCost, n1)];
    const answer = profitOf(v, u, c);
    return {
      text: `${ventureText(v)} For the first week of a simulation, the random number for the units is **${two(n1)}** and the one for the unit cost **${two(n2)}**. What is the simulated profit of this week?`,
      tables: ventureTables(v),
      conventions: VENTURE,
      hints: ['Look up each number in its own table.'],
      working: [{ title: 'Units', text: `${rangesText(v.units.values, v.units.chances)}. ${two(n1)} gives ${u}.` }, { title: 'Unit cost', text: `${rangesText(v.unitCost.values, v.unitCost.chances)}. ${two(n2)} gives ${rupees(c)}.` }, { title: 'Profit', text: `${u} × (${rupees(v.price)} − ${rupees(c)}) − ${rupees(v.fixed)} = ${rupees(answer)}` }],
      explanation: `The week has ${u} units at a unit cost of ${rupees(c)}. After fixed costs, ${rupees(answer)} are left.`,
      answer,
      errors: [
        err(answer + v.fixed, 'Forgot the fixed costs.', `${rupees(v.fixed)} must be paid each week.`, true),
        err(profitOf(v, su, sc), 'Exchanged the two random numbers.', `${two(n1)} belongs to the units and ${two(n2)} to the unit cost.`),
        err(profitOf(v, u, at(v.unitCost.values, 0)), 'Took the first unit cost of the table.', `${two(n2)} stands for ${rupees(c)}.`),
        err(profitOf(v, at(v.units.values, 3), c), 'Took the highest number of units.', `${two(n1)} stands for ${u} units.`),
        err(profitOf(v, u, at(v.unitCost.values, 2)), 'Took the last unit cost of the table.', `${two(n2)} stands for ${rupees(c)}.`),
        err(profitOf(v, at(v.units.values, 1), c), 'Took the second line of the units.', `${two(n1)} stands for ${u} units.`),
      ],
    };
  },
  check: (q) => {
    const [price, fixed] = amounts(q) as [number, number];
    const [n1, n2] = [...q.prompt.text.matchAll(/\*\*(\d\d)\*\*/g)].map((x) => Number(x[1])) as [number, number];
    return lookUp(readChances(q, 0), n1) * (price - lookUp(readChances(q, 1), n2)) - fixed;
  },
});

const averageProfit = figureTemplate({
  id: 'N09.average-profit-of-five-weeks',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const x = again(rng, (r) => {
      const v = venture(r, 5);
      if (!v) return null;
      const weeks = v.units.run.map((u, i) => profitOf(v, u, at(v.unitCost.run, i)));
      return sum(weeks) > 0 && sum(weeks) % 5 === 0 && uniq(v.unitCost.run).length > 1 && uniq(v.units.run).length > 1 ? { v, weeks } : null;
    });
    if (!x) return null;
    const { v, weeks } = x;
    const [U, C] = [sum(v.units.run), sum(v.unitCost.run)];
    const answer = sum(weeks) / 5;
    const long = expectedValue(v.units.values, v.units.chances) * (v.price - expectedValue(v.unitCost.values, v.unitCost.chances)) - v.fixed;
    return {
      text: `${ventureText(v)} Simulate five weeks. What is the average weekly profit of the run?`,
      tables: [...ventureTables(v), drawsTable('Week', [v.units, v.unitCost])],
      conventions: VENTURE,
      hints: ['Find units and unit cost of each week, then its profit. Take the average last.'],
      working: [{ title: 'Units', text: v.units.run.join(', ') }, { title: 'Unit cost', text: v.unitCost.run.map(rupees).join(', ') }, { title: 'Profit of each week', text: weeks.map((w) => (w < 0 ? `a loss of ${rupees(-w)}` : rupees(w))).join(', ') }, { title: 'Average', text: `Total ${rupees(sum(weeks))} ÷ 5 = ${rupees(answer)}` }],
      explanation: `The five weeks bring ${rupees(sum(weeks))} in all, or ${rupees(answer)} a week. The true long-run figure may differ, as five weeks are few.`,
      answer,
      errors: [
        err(answer + v.fixed, 'Forgot the fixed costs.', `${rupees(v.fixed)} are paid in each week.`, true),
        err(Math.round((U / 5) * (v.price - C / 5) - v.fixed), 'Multiplied average units by the average margin.', 'In each week, its own units meet its own unit cost. The profits must be worked out week by week.'),
        err(Math.round(long), 'Used the chances and not the random numbers.', 'This is the expected profit. The question asks for the average of the run.'),
        err(answer + (v.fixed * 4) / 5, 'Took off the fixed costs once for all five weeks.', 'They come up in each week.'),
        err(profitOf(v, at(v.units.values, 1), at(v.unitCost.values, 1)), 'Took the second line of both tables.', 'The random numbers decide which line counts.'),
      ],
    };
  },
  check: (q) => {
    const [price, fixed] = amounts(q) as [number, number];
    const cost = readRun(q, 1);
    return sum(readRun(q, 0).map((u, i) => u * price - u * at(cost, i) - fixed)) / 5;
  },
});

const longRun = figureTemplate({
  id: 'N09.profit-in-the-long-run',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const x = again(rng, (r) => {
      const v = venture(r, 1);
      if (!v) return null;
      const [u, c] = [expectedValue(v.units.values, v.units.chances), expectedValue(v.unitCost.values, v.unitCost.chances)];
      const answer = u * (v.price - c) - v.fixed;
      return Number.isInteger(u) && Number.isInteger(Math.round(answer * 1e6) / 1e6) && Number.isInteger(c * 10) && answer > 500 ? { v, u, c, answer: Math.round(answer) } : null;
    });
    if (!x) return null;
    const { v, u, c, answer } = x;
    const likely = (e: Venture['units']) => at(e.values, e.chances.indexOf(Math.max(...e.chances)));
    const flat = (e: Venture['units']) => sum(e.values) / e.values.length;
    const cost = Number.isInteger(c) ? rupees(c) : `₹ ${toDecimals(c, 2)}`;
    return {
      text: `${ventureText(v)} A simulation is run for more and more weeks. Which average weekly profit does it come near to?`,
      tables: ventureTables(v),
      conventions: [INDEPENDENT],
      hints: ['In a long run, each value comes up as often as its chance says.'],
      working: [{ title: 'Expected units', text: `${plus(v.units.values.map((w, i) => `${w} × ${v.units.chances[i]}%`))} = ${u}` }, { title: 'Expected unit cost', text: `${plus(v.unitCost.values.map((w, i) => `${w} × ${v.unitCost.chances[i]}%`))} = ${cost}` }, { title: 'Expected profit', text: `${u} × (${rupees(v.price)} − ${cost}) − ${rupees(v.fixed)} = ${rupees(answer)}` }],
      explanation: `As units and unit cost do not depend on each other, their expected values may be multiplied. The average comes near to ${rupees(answer)}. The simulation is still useful: it also shows how often a week ends in a loss.`,
      answer,
      errors: [
        err(profitOf(v, likely(v.units), likely(v.unitCost)), 'Took the most likely value of each table.', 'The other values come up too, and the average counts them with their chances.', true),
        err(Math.round(profitOf(v, flat(v.units), flat(v.unitCost))), 'Gave all values of a table the same weight.', 'The chances are not equal.'),
        err(answer + v.fixed, 'Forgot the fixed costs.', `${rupees(v.fixed)} come up in each week.`),
        err(profitOf(v, at(v.units.values, 3), at(v.unitCost.values, 0)), 'Took the best case.', 'The best case is rare. The average lies well below it.'),
      ],
    };
  },
  check: (q) => {
    const [price, fixed] = amounts(q) as [number, number];
    const [a, b] = [readChances(q, 0), readChances(q, 1)];
    // Every pair of values with its joint chance.
    return Math.round(sum(a.values.flatMap((u, i) => b.values.map((c, j) => ((u * (price - c) - fixed) * at(a.chances, i) * at(b.chances, j)) / 10000))));
  },
});

const lossShare = computedTextTemplate({
  id: 'N09.chance-from-many-runs',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const total = rng.pick([200, 400, 500]);
    const parts = again(rng, (r) => {
      const xs = Array.from({ length: 4 }, () => (r.int(3, 30) * total) / 100);
      const rest = total - sum(xs);
      return rest >= total * 0.05 && rest <= total * 0.4 ? [...xs, rest] : null;
    });
    if (!parts) return null;
    const by = rng.pick([1, 2, 5]);
    const labels = [`Loss of more than ₹ ${by} lakh`, `Loss of up to ₹ ${by} lakh`, `Profit of up to ₹ ${2 * by} lakh`, `Profit of ₹ ${2 * by} to ${4 * by} lakh`, `Profit of more than ₹ ${4 * by} lakh`];
    const who = rng.pick(['a road tender', 'a new bottling line', 'a film project', 'a solar plant', 'a hospital wing', 'a seed farm'] as const);
    const loss = rng.bool();
    const rows = loss ? [0, 1] : [3, 4];
    const hits = sum(rows.map((i) => at(parts, i)));
    const pc = (n: number) => `${Math.round((n / total) * 1000) / 10}%`;
    const slips = loss
      ? [err(pc(at(parts, 1)), 'Left out the larger losses.', `A loss of more than ₹ ${by} lakh is a loss too.`, true), err(pc(total - hits), 'Gave the chance of a profit.', 'The question asks for the runs that end in a loss.'), err('40%', 'Counted lines and not runs.', 'Two of five lines show a loss, but the lines do not hold the same number of runs.')]
      : [err(pc(at(parts, 3)), 'Left out the highest profits.', `More than ₹ ${4 * by} lakh is also more than ₹ ${2 * by} lakh.`, true), err(pc(hits + at(parts, 2)), 'Counted all runs with a profit.', `Profits of up to ₹ ${2 * by} lakh do not reach the mark.`), err('40%', 'Counted lines and not runs.', 'Two of five lines lie above the mark, but the lines do not hold the same number of runs.')];
    if (uniq([pc(hits), ...slips.map((e) => e.value)]).length < 4) return null;
    return {
      text: `${who.charAt(0).toUpperCase()}${who.slice(1)} is simulated ${total} times. The table sorts the results. With which chance does the project ${loss ? 'end in a **loss**' : `earn **more than ₹ ${2 * by} lakh**`}?`,
      tables: [table(['Result', 'Runs'], labels.map((l, i) => [l, String(at(parts, i))]))],
      conventions: ['The share of the runs is taken for the chance.'],
      hints: ['Which lines of the table count here? What part of all runs are they?'],
      working: [{ title: 'Runs that count', text: `${plus(rows.map((i) => at(parts, i)))} = ${hits}` }, { title: 'Share', text: `${hits} ÷ ${total} = ${pc(hits)}` }],
      explanation: `${hits} of ${total} runs ${loss ? 'end in a loss' : 'earn more than this mark'}, or ${pc(hits)}. An average profit alone would not show this.`,
      correct: pc(hits),
      errors: slips,
    };
  },
  check: (q) => {
    const runs = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
    const count = q.prompt.text.includes('**loss**') ? at(runs, 0) + at(runs, 1) : at(runs, 3) + at(runs, 4);
    return `${Math.round((count / sum(runs)) * 1000) / 10}%`;
  },
});

// ---------------------------------------------------------------- c4: policies on the same numbers

const PLANTS = [
  { who: 'Shivalik Cold Store', does: 'cools crates of apples', what: 'crates', limit: 'crates that can be cooled', inn: 'crates that come in' },
  { who: 'Rekha Dye House', does: 'dyes rolls of cloth', what: 'rolls', limit: 'rolls that can be dyed', inn: 'rolls that come in' },
  { who: 'Vayu Service Station', does: 'services buses', what: 'buses', limit: 'buses that can be serviced', inn: 'buses that come in' },
  { who: 'Lipika Press', does: 'binds school books', what: 'bundles', limit: 'bundles that can be bound', inn: 'bundles that come in' },
  { who: 'Gomukh Water Lab', does: 'tests water samples', what: 'samples', limit: 'samples that can be tested', inn: 'samples that come in' },
] as const;
function plant(rng: Rng, days: number) {
  const k = rng.pick(PLANTS);
  const base = rng.pick([10, 12, 16, 20, 30]);
  const by = rng.pick([2, 3, 4]);
  const limit = drawEvent(rng, cap(k.limit), steps(base, by, 3), days, 'capacity');
  const inn = drawEvent(rng, cap(k.inn), steps(base - by, by, 4), days, 'arrivals');
  if (!limit || !inn) return null;
  return { ...k, limit, inn, days: carried(limit.run, inn.run) };
}
function cap(s: string): string { return s.charAt(0).toUpperCase() + s.slice(1); }
const plantText = (p: ReturnType<typeof plant> & object, n: number) => `${p.who} ${p.does}. Both the ${p.limit.name.charAt(0).toLowerCase()}${p.limit.name.slice(1)} in a day and the ${p.inn.name.charAt(0).toLowerCase()}${p.inn.name.slice(1)} depend on chance. What cannot be done waits and comes first the next day. Nothing waits at the start. Simulate ${n} days.`;
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const waiting = figureTemplate({
  id: 'N09.left-over-with-carry',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const p = again(rng, (r) => { const x = plant(r, 5); return x && x.days.some((d, i) => i < 4 && d.left > 0 && at(x.days, i + 1).left < at(x.days, i).left) && (x.days[4]?.left ?? 0) > 1 ? x : null; });
    if (!p) return null;
    const answer = at(p.days, 4).left;
    const alone = p.inn.run.map((a, i) => Math.max(0, a - at(p.limit.run, i)));
    return {
      text: `${plantText(p, 5)} How many ${p.what} are waiting in the evening of day 5?`,
      tables: [...eventTables([p.limit, p.inn]), drawsTable('Day', [p.limit, p.inn])],
      conventions: VENTURE,
      hints: ['Work of a day = what waits from the day before + what comes in.'],
      working: [{ title: p.limit.name, text: p.limit.run.join(', ') }, { title: p.inn.name, text: p.inn.run.join(', ') }, { title: 'Waiting in the evening', text: p.days.map((d) => d.left).join(', ') }],
      explanation: `Day by day, ${p.days.map((d) => d.left).join(', ')} ${p.what} are left. What waits uses up capacity of the next day, so the days cannot be looked at one by one.`,
      answer,
      errors: [
        err(sum(alone), 'Added up what each day alone could not do.', 'On days with spare capacity, part of the waiting work is done. This was left out.', true),
        err(at(alone, 4), 'Looked at day 5 only.', `${at(p.days, 3).left} ${p.what} were still waiting from day 4.`),
        err(sum(p.days.map((d) => d.left)), 'Added up the evenings.', `The same ${p.what} would be counted on several evenings.`),
        err(answer + at(p.days, 3).left, 'Counted what waited on day 4 twice.', 'It is part of the work of day 5 already.'),
        err(at(p.days, 3).left, 'Stopped after day 4.', 'Day 5 must be worked out as well.'),
      ],
    };
  },
  check: (q) => {
    const [limit, inn] = [readRun(q, 0), readRun(q, 1)];
    let left = 0;
    inn.forEach((a, i) => { left = Math.max(0, left + a - at(limit, i)); });
    return left;
  },
});

const spare = figureTemplate({
  id: 'N09.spare-capacity-with-carry',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const p = again(rng, (r) => {
      const x = plant(r, 6);
      if (!x) return null;
      const alone = sum(x.limit.run.map((c, i) => Math.max(0, c - at(x.inn.run, i))));
      const used = sum(x.days.map((d) => d.spare));
      return used > 1 && alone - used > 1 ? { x, alone, used } : null;
    });
    if (!p) return null;
    const { x, alone, used } = p;
    const [C, I, left] = [sum(x.limit.run), sum(x.inn.run), at(x.days, 5).left];
    return {
      text: `${plantText(x, 6)} How much capacity stays unused in the six days, in ${x.what}?`,
      tables: [...eventTables([x.limit, x.inn]), drawsTable('Day', [x.limit, x.inn])],
      conventions: VENTURE,
      hints: ['Before capacity is unused, the waiting work must be done.'],
      working: [{ title: x.limit.name, text: x.limit.run.join(', ') }, { title: x.inn.name, text: x.inn.run.join(', ') }, { title: 'Waiting in the evening', text: x.days.map((d) => d.left).join(', ') }, { title: 'Unused', text: `${plus(x.days.map((d) => d.spare))} = ${used}` }, { title: 'Check', text: `Capacity ${C} − done (${I} − ${left}) = ${used}` }],
      explanation: `In all, ${used} are unused. The total proves it: a capacity of ${C}, less ${I - left} ${x.what} done, leaves ${used}.`,
      answer: used,
      errors: [
        err(alone, 'Compared capacity and arrivals of each day alone.', 'On some days, the free capacity is used for work that waits from the day before.', true),
        err(alone - left, 'Took only the last evening off.', 'All the work that waited and was done later used free capacity.'),
        err(Math.abs(C - I), 'Compared the totals only.', `At the end, ${left} ${x.what} are still waiting. They were not done.`),
        err(used + left, 'Added what is still waiting.', 'Waiting work is no unused capacity.'),
        err(sum(x.days.map((d) => d.left)), 'Added up what waits in the evenings.', 'The question asks for the free capacity.'),
      ],
    };
  },
  check: (q) => {
    const [limit, inn] = [readRun(q, 0), readRun(q, 1)];
    let [left, free] = [0, 0];
    inn.forEach((a, i) => { const rest = left + a - at(limit, i); left = Math.max(0, rest); free += Math.max(0, -rest); });
    return free;
  },
});

const HIRES = [
  { who: 'Shyamal Event Tents', need: 'Tents needed', one: 'tent', many: 'tents' }, { who: 'Prerna Call Centre', need: 'Extra clerks needed', one: 'clerk', many: 'clerks' },
  { who: 'Himani Transport', need: 'Trucks needed', one: 'truck', many: 'trucks' }, { who: 'Kalash Wedding Halls', need: 'Cooks needed', one: 'cook', many: 'cooks' },
  { who: 'Navrang Studios', need: 'Cameras needed', one: 'camera', many: 'cameras' }, { who: 'Bhumi Builders', need: 'Mixers needed', one: 'mixer', many: 'mixers' },
] as const;
const booking = computedTextTemplate({
  id: 'N09.cheapest-booking',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const k = rng.pick(HIRES);
    const x = again(rng, (r) => {
      const e = drawEvent(r, k.need, steps(r.pick([2, 3, 4]), 1, 4), 6);
      if (!e) return null;
      const [day, short] = [r.step(400, 900, 50), 0];
      const high = day + r.step(250, 1400, 50) + short;
      const cost = e.values.map((b) => sum(e.run.map((n) => b * day + Math.max(0, n - b) * high)));
      const low = Math.min(...cost);
      return cost.filter((c) => c === low).length === 1 && [...cost].sort((a, b) => a - b)[1]! - low >= 100 ? { e, day, high, cost, i: cost.indexOf(low) } : null;
    });
    if (!x) return null;
    const { e, day, high, cost, i } = x;
    const name = (j: number) => `${at(e.values, j)} ${k.many} a day`;
    const usual = e.chances.indexOf(Math.max(...e.chances));
    const others = [0, 1, 2, 3].filter((j) => j !== i);
    const key = others.includes(3) ? 3 : usual !== i ? usual : at(others, 0);
    return {
      text: `${k.who} can book a fixed number of ${k.many} for each day of a season at ${rupees(day)} a day for each ${k.one}, used or not. Whatever is needed beyond the booking is hired on the day at ${rupees(high)} each. Compare the four bookings over the same six days. Which one costs least?`,
      tables: [...eventTables([e]), drawsTable('Day', [e])],
      conventions: [SHARING, `The bookings to compare are ${e.values.join(', ')} ${k.many} a day.`],
      hints: ['Find the need of each day once. Then use the same six figures for each booking.'],
      working: [{ title: 'Need', text: e.run.join(', ') }, ...e.values.map((b, j) => ({ title: `Booking ${b}`, text: `6 × ${b} × ${rupees(day)} + ${sum(e.run.map((n) => Math.max(0, n - b)))} × ${rupees(high)} = ${rupees(at(cost, j))}` }))],
      explanation: `With ${name(i)}, the six days cost ${rupees(at(cost, i))}, less than with any other booking. All four met the same days, so the gap does not come from luck between runs. Six days are still few for a decision.`,
      correct: name(i),
      errors: [
        ...others.map((j) => {
          const why = `The six days would cost ${rupees(at(cost, j))}, against ${rupees(at(cost, i))}.`;
          const slip = j === 3 ? 'Wanted to be safe on every day.' : j < i ? 'Booked too few and overlooked the dear hire on the day.' : 'Overlooked what unused days cost.';
          return j === key ? err(name(j), slip, why, true) : err(name(j), slip, why);
        }),
      ],
    };
  },
  check: (q) => {
    const [day, high] = amounts(q) as [number, number];
    const need = readRun(q, 0);
    const bookings = readChances(q, 0).values;
    const cost = bookings.map((b) => { let c = 0; for (const n of need) c += n > b ? b * day + (n - b) * high : b * day; return c; });
    const many = /The bookings to compare are [\d, ]+ (\w+) a day/.exec(q.conventions.join(' '))?.[1];
    return `${bookings[cost.indexOf(Math.min(...cost))]} ${many} a day`;
  },
});

// ---------------------------------------------------------------- c5: a project

function project(rng: Rng, n: number) {
  const j = pickJob(rng);
  const [a, d] = [rng.int(3, 8), rng.int(2, 6)];
  const base = rng.int(6, 12);
  const by = rng.pick([2, 3]);
  const b = drawEvent(rng, `Days for B: ${lower(at(j.names, 1))}`, steps(base, by, 3), n, 'B');
  const c = drawEvent(rng, `Days for C: ${lower(at(j.names, 2))}`, steps(base + rng.pick([-1, 1]), by, 3), n, 'C');
  if (!b || !c) return null;
  const runs = b.run.map((x, i) => projectTime([a, x, at(c.run, i), d], PATHS).time);
  return { j, a, d, b, c, runs };
}
const fixedText = (p: NonNullable<ReturnType<typeof project>>) => `${p.j.who} is to deliver ${p.j.job}. ${jobText(p.j)} A always takes ${p.a} days and D ${p.d} days. B and C depend on chance.`;
const readProject = (q: Parameters<typeof amounts>[0]) => ({ a: grab(q, /A always takes (\d+) days/), d: grab(q, /days and D (\d+) days/) });

const oneRun = figureTemplate({
  id: 'N09.days-of-one-project-run',
  conceptId: 'c5',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const p = again(rng, (r) => { const x = project(r, 1); return x && at(x.b.run, 0) !== at(x.c.run, 0) ? x : null; });
    if (!p) return null;
    const [b, c] = [at(p.b.run, 0), at(p.c.run, 0)];
    const [n1, n2] = [at(p.b.numbers, 0), at(p.c.numbers, 0)];
    const answer = at(p.runs, 0);
    return {
      text: `${fixedText(p)} In one run, the random number for B is **${two(n1)}** and the one for C **${two(n2)}**. How many days does the whole job take in this run?`,
      tables: eventTables([p.b, p.c]),
      conventions: VENTURE,
      hints: ['B and C run side by side. Which one holds up D?'],
      working: [{ title: 'B', text: `${rangesText(p.b.values, p.b.chances)}. ${two(n1)} gives ${b} days.` }, { title: 'C', text: `${rangesText(p.c.values, p.c.chances)}. ${two(n2)} gives ${c} days.` }, { title: 'Job', text: `${p.a} + ${Math.max(b, c)} + ${p.d} = ${answer} days` }],
      explanation: `D waits for the longer of B and C, which is ${b > c ? 'B' : 'C'} with ${Math.max(b, c)} days. The job takes ${answer} days.`,
      answer,
      errors: [
        err(p.a + b + c + p.d, 'Added up all four activities.', 'B and C run at the same time, so only the longer one counts.', true),
        ...rng.shuffle([
          err(p.a + Math.min(b, c) + p.d, 'Took the shorter of the two activities.', 'D can begin only when both are done.'),
          err(p.a + Math.max(b, c), 'Left out the last activity.', `D takes another ${p.d} days.`),
          err(Math.max(b, c) + p.d, 'Left out the first activity.', `A takes ${p.a} days before B and C begin.`),
          err(p.a + Math.max(...p.b.values, ...p.c.values) + p.d, 'Took the longest time that is possible.', 'The random numbers decide which times count.'),
          err(p.a + Math.max(lookUp(p.b, n2), lookUp(p.c, n1)) + p.d, 'Exchanged the two random numbers.', `${two(n1)} belongs to B and ${two(n2)} to C.`),
        ]),
      ],
    };
  },
  check: (q) => {
    const { a, d } = readProject(q);
    const [n1, n2] = [...q.prompt.text.matchAll(/\*\*(\d\d)\*\*/g)].map((x) => Number(x[1])) as [number, number];
    const [b, c] = [lookUp(readChances(q, 0), n1), lookUp(readChances(q, 1), n2)];
    return a + (b > c ? b : c) + d;
  },
});

const lateShare = computedTextTemplate({
  id: 'N09.chance-of-being-late',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const x = again(rng, (r) => {
      const p = project(r, 5);
      if (!p) return null;
      const limit = p.a + p.d + r.int(7, 15);
      const late = p.runs.filter((t) => t > limit).length;
      const kept = p.runs.filter((t) => t === limit).length;
      const byB = p.b.run.filter((t) => p.a + t + p.d > limit).length;
      const both = p.b.run.filter((t, i) => p.a + Math.min(t, at(p.c.run, i)) + p.d > limit).length;
      return late > 0 && late < 5 && uniq([late, late + kept, 5 - late, byB, both].filter((v) => v !== late)).length >= 3 ? { p, limit, late, kept, byB, both } : null;
    });
    if (!x) return null;
    const { p, limit, late, kept, byB, both } = x;
    const pc = (n: number) => `${n * 20}%`;
    const errors = [
      err(pc(byB), 'Followed activity B only.', 'In some runs, C takes longer and holds up the end.', true),
      err(pc(late + kept), 'Counted a run that ends on the last day as late.', `A job of exactly ${limit} days is in time.`),
      err(pc(5 - late), 'Gave the share of the runs that are in time.', 'The question asks for the late ones.'),
      err(pc(both), 'Counted a run as late only if B and C are both too long.', 'One of them is enough to hold up the end.'),
    ].filter((e, i, all) => e.value !== pc(late) && all.findIndex((y) => y.value === e.value) === i);
    if (errors.length < 3) return null;
    const [first, ...rest] = errors;
    return {
      text: `${fixedText(p)} The contract allows ${limit} days. Simulate the job five times. In which share of the runs is it late?`,
      tables: [...eventTables([p.b, p.c]), drawsTable('Run', [p.b, p.c])],
      conventions: VENTURE,
      hints: ['In each run, take the longer of B and C.'],
      working: [{ title: 'B', text: p.b.run.join(', ') }, { title: 'C', text: p.c.run.join(', ') }, { title: 'Job', text: p.runs.map((t) => `${t}${t > limit ? ' (late)' : ''}`).join(', ') }, { title: 'Share', text: `${late} ÷ 5 = ${pc(late)}` }],
      explanation: `The runs take ${p.runs.join(', ')} days. ${late} of 5 ${late === 1 ? 'is' : 'are'} longer than ${limit} days, or ${pc(late)}. For a chance to rely on, hundreds of runs are needed.`,
      correct: pc(late),
      errors: [err((first as { value: string }).value, (first as { mistake: string }).mistake, (first as { why: string }).why, true), ...rest.slice(0, 2).map((e) => err(e.value, e.mistake, e.why))],
    };
  },
  check: (q) => {
    const { a, d } = readProject(q);
    const limit = grab(q, /contract allows (\d+) days/);
    const c = readRun(q, 1);
    return `${readRun(q, 0).filter((b, i) => a + b + d > limit || a + at(c, i) + d > limit).length * 20}%`;
  },
});

const penalty = figureTemplate({
  id: 'N09.average-penalty-of-a-project',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.step(2000, 9000, 500);
    const x = again(rng, (r) => {
      const p = project(r, 5);
      if (!p) return null;
      const limit = Math.round(sum(p.runs) / 5) + r.int(-1, 1);
      const late = p.runs.map((t) => Math.max(0, t - limit));
      return sum(late) > 1 && late.filter((l) => l === 0).length >= 2 ? { p, limit, late } : null;
    });
    if (!x) return null;
    const { p, limit, late } = x;
    const mean = sum(p.runs) / 5;
    const onlyB = p.b.run.map((t) => Math.max(0, p.a + t + p.d - limit));
    const onlyC = p.c.run.map((t) => Math.max(0, p.a + t + p.d - limit));
    const answer = (sum(late) * rate) / 5;
    const some = late.filter((l) => l > 0).length;
    return {
      text: `${fixedText(p)} The contract allows ${limit} days. For each day beyond that, a penalty of ${rupees(rate)} is due. Simulate the job five times. What is the **average** penalty of a run?`,
      tables: [...eventTables([p.b, p.c]), drawsTable('Run', [p.b, p.c])],
      conventions: [...VENTURE, 'There is no reward for an early end.'],
      hints: ['Find the late days of each run first. A run that ends early has none.'],
      working: [{ title: 'B', text: p.b.run.join(', ') }, { title: 'C', text: p.c.run.join(', ') }, { title: 'Job', text: p.runs.join(', ') }, { title: 'Late days', text: `${plus(late)} = ${sum(late)}` }, { title: 'Average penalty', text: `${sum(late)} × ${rupees(rate)} ÷ 5 = ${rupees(answer)}` }],
      explanation: `The five runs have ${sum(late)} late days in all. The average penalty is ${rupees(answer)}. An early run does not make up for a late one, so the average duration of ${mean} days hides most of the penalty.`,
      answer,
      errors: [
        err(Math.max(0, mean - limit) * rate, 'Worked out the penalty from the average duration.', 'Early runs earn nothing. Each run must be judged by itself.', true),
        err(sum(late) * rate, 'Gave the total of the five runs.', 'The question asks for the average of a run.'),
        err((sum(late) * rate) / some, 'Divided by the late runs only.', 'The runs in time count too, with a penalty of nil.'),
        err((sum(onlyB) * rate) / 5, 'Followed activity B only.', 'In some runs, C takes longer.'),
        err((sum(onlyC) * rate) / 5, 'Followed activity C only.', 'In some runs, B takes longer.'),
        err((some * rate) / 5, 'Counted one day for each late run.', 'Some runs are late by more than one day.'),
        err(((sum(late) + some) * rate) / 5, 'Counted the last allowed day as late.', `Day ${limit} is still in time.`),
      ],
    };
  },
  check: (q) => {
    const { a, d } = readProject(q);
    const limit = grab(q, /contract allows (\d+) days/);
    const [rate] = amounts(q) as [number];
    const c = readRun(q, 1);
    return sum(readRun(q, 0).map((b, i) => { const t = a + d + (b > at(c, i) ? b : at(c, i)); return t > limit ? (t - limit) * rate : 0; })) / 5;
  },
});

// ---------------------------------------------------------------- c6: a cash budget

const FIRMS = ['Kanchan Utensils', 'Ganga Garments', 'Vindhya Tools', 'Lotus Lamps', 'Safal Sweets', 'Rohini Toys', 'Madhur Radios', 'Tulsi Soaps'] as const;
const collected = figureTemplate({
  id: 'N09.late-receipts-in-a-run',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const firm = rng.pick(FIRMS);
    const values = steps(rng.step(100, 300, 50), rng.pick([20, 40, 50]), 4).map((v) => v * 1000);
    const e = drawEvent(rng, 'Sales of a month', values, 3);
    const parts = rng.pick([[50, 30, 20], [60, 30, 10], [40, 40, 20], [30, 50, 20], [20, 50, 30]] as const);
    if (!e || uniq(e.run).length < 2) return null;
    const got = collections(e.run, parts, [0, 0]);
    const answer = at(got, 2);
    const [s1, s2, s3] = e.run as [number, number, number];
    const [p0, p1, p2] = parts;
    const names = ['April', 'May', 'June'];
    return {
      text: `${firm} plans its cash with a simulation. Of the sales of a month, ${p0}% are paid in the same month, ${p1}% in the next one and ${p2}% in the month after that. The sales of April, May and June are drawn with the numbers below. How much cash comes in from customers in **June**?`,
      tables: [table(['Sales of a month', 'Chance'], values.map((v, i) => [rupees(v), `${e.chances[i]}%`])), drawsTable('Draw', [e])],
      conventions: [SHARING, 'Draw 1 is for April, draw 2 for May and draw 3 for June.'],
      hints: ['June brings money from three months.'],
      working: [{ title: 'Sales', text: e.run.map((v, i) => `${at(names, i)} ${rupees(v)}`).join(', ') }, { title: 'From June', text: `${p0}% × ${rupees(s3)} = ${rupees((s3 * p0) / 100)}` }, { title: 'From May', text: `${p1}% × ${rupees(s2)} = ${rupees((s2 * p1) / 100)}` }, { title: 'From April', text: `${p2}% × ${rupees(s1)} = ${rupees((s1 * p2) / 100)}` }],
      explanation: `The three parts add up to ${rupees(answer)}. Sales of June are ${rupees(s3)}, but the cash of June depends on all three draws.`,
      answer,
      errors: [
        err((s1 * p0 + s2 * p1 + s3 * p2) / 100, 'Gave April and June each other’s share.', `June has just begun to pay: ${p0}% of its sales come in at once.`, true),
        err(s3, 'Took the sales of June for the cash of June.', `Only ${p0}% of them are paid in June.`),
        err((s3 * p0) / 100, 'Forgot the late payers of April and May.', 'Their money comes in June as well.'),
        err((s3 * p0 + s2 * p1) / 100, 'Forgot the last part of April.', `${p2}% of the sales of April are paid in June.`),
        err(at(got, 1), 'Worked out the cash of May.', 'The question asks for June.'),
      ],
    };
  },
  check: (q) => {
    const [p0, p1, p2] = [...q.prompt.text.matchAll(/(\d+)%/g)].map((x) => Number(x[1])) as [number, number, number];
    const e = readChances(q, 0);
    const [s1, s2, s3] = readNumbers(q, 1).map((n) => lookUp(e, n)) as [number, number, number];
    return (s3 * p0 + s2 * p1 + s1 * p2) / 100;
  },
});

const loan = figureTemplate({
  id: 'N09.loan-after-three-months',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const firm = rng.pick(FIRMS);
    const floor = rng.pick([20, 30, 40, 50]) * 1000;
    const rate = rng.pick([1, 2]);
    const x = again(rng, (r) => {
      const base = r.step(100, 200, 20);
      const inn = drawEvent(r, 'Receipts', steps(base, 20, 4).map((v) => v * 1000), 3);
      const out = drawEvent(r, 'Payments', steps(base + 20, 20, 4).map((v) => v * 1000), 3);
      if (!inn || !out) return null;
      const open = floor + r.int(0, 3) * 10000;
      const net = inn.run.map((v, i) => v - at(out.run, i));
      const m = cashAtFloor(open, net, floor, rate);
      return at(m, 0).loan > 0 && at(m, 2).loan > 5000 && at(m, 1).loan !== at(m, 0).loan ? { inn, out, open, net, m } : null;
    }, 120);
    if (!x) return null;
    const { inn, out, open, net, m } = x;
    const answer = at(m, 2).loan;
    if (!Number.isInteger(answer)) return null;
    const free = cashAtFloor(open, net, floor, 0);
    const none = cashAtFloor(open, net, 0, rate);
    const cum = open + sum(net);
    return {
      text: `${firm} starts with ${rupees(open)} in the bank and wants at least ${rupees(floor)} there at the end of each month. If less is left, it takes a loan up to this amount. If more is left, it pays the loan back as far as possible. Interest of ${rate}% a month on the loan at the **start** of a month is paid in that month. Simulate three months. How large is the loan at the end of month 3?`,
      tables: [...[inn, out].map((e) => table([e.name, 'Chance'], e.values.map((v, i) => [rupees(v), `${e.chances[i]}%`]))), drawsTable('Month', [inn, out])],
      conventions: VENTURE,
      hints: ['Go month by month: opening cash, receipts, payments, interest, then the loan.'],
      working: m.map((k, i) => ({ title: `Month ${i + 1}`, text: `${rupees(k.opening)} + ${rupees(at(inn.run, i))} − ${rupees(at(out.run, i))}${k.interest > 0 ? ` − interest ${rupees(k.interest)}` : ''}: ${k.borrowed > 0 ? `borrow ${rupees(k.borrowed)}` : k.repaid > 0 ? `pay back ${rupees(k.repaid)}` : 'no change'}. Loan ${rupees(k.loan)}, cash ${rupees(k.closing)}.` })),
      explanation: `After three months the loan stands at ${rupees(answer)}. The interest left less cash in the bank, so the loan is larger by it.`,
      answer,
      errors: [
        err(at(free, 2).loan, 'Left out the interest.', `Interest takes cash out of the bank: ${rupees(at(m, 1).interest + at(m, 2).interest)} in months 2 and 3.`, true),
        ...rng.shuffle([
          err(at(cashAtFloor(floor, net, floor, rate), 2).loan, 'Overlooked the cash above the lowest amount at the start.', `The first ${rupees(open - floor)} that are missing come out of the bank and not from a loan.`),
          err(answer + at(m, 1).loan, 'Added the loans of two months.', 'The loan of month 2 is part of the loan of month 3 already.'),
          err(at(none, 2).loan, 'Let the cash fall to nil.', `At least ${rupees(floor)} must stay in the bank.`),
          err(sum(m.map((k) => k.borrowed)), 'Added up the loans and forgot what was paid back.', 'A repayment lowers the loan.'),
          err(at(m, 1).loan, 'Stopped after month 2.', 'Month 3 changes the loan again.'),
          err(at(m, 0).loan, 'Stopped after month 1.', 'Months 2 and 3 change the loan again.'),
          err(Math.abs(cum), 'Took the plain balance of the three months.', 'The loan also covers the amount that must stay in the bank, and the interest.'),
        ]),
      ],
    };
  },
  check: (q) => {
    const [open, floor] = amounts(q) as [number, number];
    const rate = grab(q, /Interest of (\d+)% a month/);
    const last = 2;
    const run = (t: number) => { const e = readChances(q, t); return readNumbers(q, last, t).map((n) => lookUp(e, n)); };
    const out = run(1);
    // Cash less loan falls by the interest each month; the loan is what is missing to the floor.
    let [pure, owed] = [open, 0];
    run(0).forEach((v, i) => { pure += v - at(out, i) - (owed * rate) / 100; owed = Math.max(0, floor - pure); });
    return owed;
  },
});

// ---------------------------------------------------------------- c7: how many runs?

const moreRuns = figureTemplate({
  id: 'N09.runs-for-a-smaller-error',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const runs = rng.pick([50, 80, 100, 150, 200, 250, 400]);
    const times = rng.pick([2, 3, 4, 5]);
    const small = rng.step(10, 60, 5);
    const what = rng.pick(['the average cost of a stock rule', 'the average profit of a tender', 'the average penalty of a contract', 'the average cash gap of a budget', 'the average cost of repairs'] as const);
    const answer = runsForSmallerError(runs, times);
    return {
      text: `After ${runs} runs of a simulation, ${what} is known with an error of about ${rupees(small * times)}. How many runs are needed **in all** to bring the error down to about ${rupees(small)}?`,
      conventions: ['The error of an average falls with the square root of the number of runs.'],
      hints: [`The error is to be ${times} times as small. By what must the runs be multiplied?`],
      working: [{ title: 'Error', text: `${rupees(small * times)} ÷ ${rupees(small)} = ${times} times as small` }, { title: 'Runs', text: `${times} × ${times} = ${times * times} times as many: ${runs} × ${times * times} = ${count(answer)}` }],
      explanation: `For an error ${times} times as small, ${times * times} times as many runs are needed: ${count(answer)}.`,
      answer,
      errors: [
        err(runs * times, 'Took error and runs for a simple proportion.', `With ${count(runs * times)} runs, the error falls only by the square root of ${times}.`, true),
        ...rng.shuffle([
          err(answer - runs, 'Gave the runs that must be added.', `The question asks for all runs, with the first ${runs}.`),
          err(runs * 2 * times, 'Doubled the factor instead of multiplying it by itself.', `The square of ${times} is ${times * times}.`),
          err(runs * (times + 1), 'Added the factor to the first run.', `The runs must be multiplied by ${times * times}.`),
          err(answer + runs, 'Counted the first runs twice.', `The ${count(answer)} runs contain the first ${runs} already.`),
          err(answer * times, 'Multiplied by the factor once too often.', `${times} × ${times} = ${times * times} is enough.`),
        ]),
      ],
    };
  },
  check: (q) => {
    const [before, after] = amounts(q) as [number, number];
    // Error × √runs stays the same.
    return Math.round(((before * Math.sqrt(grab(q, /After (\d+) runs/))) / after) ** 2);
  },
});

const errorOf = computedTextTemplate({
  id: 'N09.error-of-an-average',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const root = rng.pick([10, 20, 30, 40, 50]);
    const n = root * root;
    const shown = n.toLocaleString('en-IN');
    const e = rng.step(20, 90, 5);
    const s = e * root;
    const mean = s * rng.int(2, 4) + rng.step(0, 900, 50);
    const what = rng.pick(['weekly profit', 'monthly cost of repairs', 'daily cost of waiting', 'yearly cash gap', 'cost of a late project'] as const);
    if (new Set([e, s / n, s, mean / root, mean / n]).size < 5 || !Number.isInteger(mean / root)) return null;
    const show = (x: number) => (Number.isInteger(x) ? rupees(x) : `₹ ${toDecimals(x, 2)}`);
    return {
      text: `A simulation of ${shown} runs gives an average ${what} of ${rupees(mean)}. The single runs spread around it with a standard deviation of ${rupees(s)}. How large is the usual error (standard error) of the **average**?`,
      conventions: ['The standard error of an average is the standard deviation divided by the square root of the number of runs.'],
      hints: ['What is the square root of the number of runs?'],
      working: [{ title: 'Square root', text: `√${shown} = ${root}` }, { title: 'Standard error', text: `${rupees(s)} ÷ ${root} = ${rupees(e)}` }],
      explanation: `The average is known to within about ${rupees(e)}. A single run still differs from it by about ${rupees(s)}. More runs make the first figure smaller and not the second.`,
      correct: rupees(e),
      errors: [
        err(show(s / n), 'Divided by the number of runs.', `The square root of ${shown} is needed, and this is ${root}.`, true),
        ...rng.shuffle([
          err(rupees(s), 'Took the spread of the single runs.', 'The average of many runs is much more certain than a single run.'),
          err(rupees(mean / root), 'Divided the average itself.', 'The error comes from the spread of the runs and not from the size of the average.'),
          err(show(mean / n), 'Divided the average by the number of runs.', 'The error comes from the spread of the runs, and it needs the square root of their number.'),
        ]).slice(0, 2),
      ],
    };
  },
  check: (q) => rupees((amounts(q)[1] as number) / Math.sqrt(grab(q, /simulation of ([\d,]+) runs/))),
});

export const figureTemplates: Template[] = [
  nextNumber, cycle, threeDigits, oneTrial, averageProfit, longRun, lossShare, waiting, spare, booking, oneRun, lateShare, penalty, collected, loan, moreRuns, errorOf,
].map((t) => twoMarks(t as Template));
