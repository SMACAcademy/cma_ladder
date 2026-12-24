/** T15 figure templates: points and pay of jobs, and the steps and results of the Hungarian method. */
import { table } from '@/content/rich';
import { allPlans, allRounds, best, cover, hungarian, improve, reduceCols, reduceRows, roundsOf, square, totalOf, type Costs } from '@/engine/operations/assignment';
import type { CommonError } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, readNumber, rupees, sum } from '../C/costing.shared';
import {
  NAMES, again, at, colDream, costTable, drawCosts, hasty, heads, inTurn, intro, linesText, lowest, many, nearestRound, pair, pickSetting, planText, readCosts, readLines, rowDream, sumOf, townLegs, townRound, townTable, readTowns, twoMarks, word, worth,
} from './T15.shared';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
type E = CommonError<number>;
/** Slips with a real, different and positive figure, in the order given. */
const fit = <T extends { value: number }>(right: number, xs: T[]): T[] => xs.filter((x) => Number.isInteger(x.value) && x.value > 0 && x.value !== right);

// ---------------------------------------------------------------- c2 and c3: points and pay

const FACTORS = ['Skill', 'Effort', 'Responsibility', 'Working conditions'] as const;
const WEIGHTS = [[40, 20, 30, 10], [45, 15, 25, 15], [35, 20, 30, 15], [50, 15, 25, 10], [40, 25, 20, 15]] as const;
const JOBS = ['welder', 'storekeeper', 'crane driver', 'machine setter', 'packer', 'electrician', 'pattern maker', 'boiler attendant'] as const;

const points = figureTemplate({
  id: 'T15.points-of-a-job',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const w = rng.pick(WEIGHTS);
    const d = w.map(() => rng.int(1, 5));
    if (new Set(d).size < 3) return null;
    const each = w.map((x, i) => x * at(d, i));
    const total = sum(each);
    const job = rng.pick(JOBS);
    return {
      text: `${pickFirm(rng)} rates its jobs by weighted points. The points for a factor are its weight × the degree from 1 to 5. The table shows the rating of a ${job}. How many points is the job worth?`.replace('a electrician', 'an electrician'),
      tables: [table(['Factor', 'Weight', 'Degree'], FACTORS.map((f, i) => [f, String(at(w, i)), String(at(d, i))]))],
      hints: ['Work out the points of each factor first.'],
      working: [
        { title: 'Factors', text: FACTORS.map((f, i) => `${f} ${at(w, i)} × ${at(d, i)} = ${at(each, i)}`).join('; ') },
        { title: 'Total', text: `${each.join(' + ')} = ${total}` },
      ],
      explanation: `The job is worth ${total} points of the 500 that are possible.`,
      answer: total,
      errors: [
        err(25 * sum(d), 'Gave all four factors the same weight.', 'That is the straight point method. Here the weights differ.', true),
        ...rng.shuffle([
          err(total - at(each, 3), 'Left out the working conditions.', 'All four factors count.'),
          err(100 + sum(d), 'Added weights and degrees.', 'The degree says how often the weight counts.'),
          err(100 * Math.max(...d), 'Used the highest degree for all factors.', 'Each factor has its own degree.'),
          err(100 * at(d, 0), 'Used the degree of the first factor for all.', 'Each factor has its own degree.'),
        ]),
      ],
    };
  },
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]) * Number(r[2]))),
});

const compare = computedTextTemplate({
  id: 'T15.which-job-is-worth-more',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const w = rng.pick(WEIGHTS);
    const [j, k] = rng.shuffle([...JOBS]) as [string, string];
    const [a, b] = [w.map(() => rng.int(1, 5)), w.map(() => rng.int(1, 5))];
    const p = (d: number[]) => sum(w.map((x, i) => x * at(d, i)));
    const gap = p(a) - p(b);
    const flat = 25 * (sum(a) - sum(b));
    // The equal weights must mislead: another winner, or another gap.
    if (gap === 0 || flat === 0 || Math.abs(gap) === Math.abs(flat)) return null;
    const say = (g: number) => `The ${g > 0 ? j : k}, by ${count(Math.abs(g))} points`;
    const parts = (d: number[]) => w.map((x, i) => `${x} × ${at(d, i)}`).join(' + ');
    return {
      text: `${pickFirm(rng)} rates two jobs by weighted points. The points for a factor are its weight × the degree. Which job is worth more, and by how much?`,
      tables: [table(['Factor', 'Weight', `Degree: ${j}`, `Degree: ${k}`], FACTORS.map((f, i) => [f, String(at(w, i)), String(at(a, i)), String(at(b, i))]))],
      hints: ['Find the points of each job.', 'You can also take the difference of the degrees, factor by factor.'],
      working: [
        { title: cap(j), text: `${parts(a)} = ${p(a)}` },
        { title: cap(k), text: `${parts(b)} = ${p(b)}` },
      ],
      explanation: `${say(gap)}: ${Math.max(p(a), p(b))} against ${Math.min(p(a), p(b))}.`,
      correct: say(gap),
      errors: [
        err(say(flat), 'Gave all factors the same weight of 25.', 'A degree more in a heavy factor counts for more.', true),
        err(say(-gap), 'Mixed up the two columns.', `The ${gap > 0 ? j : k} has the higher total.`),
        err(say(-flat), 'Used equal weights and mixed up the columns.', 'The weights in the table differ.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.tables?.[0];
    const g = sum((t?.rows ?? []).map((r) => Number(r[1]) * (Number(r[2]) - Number(r[3]))));
    return `The ${(t?.head[g > 0 ? 2 : 3] ?? '').replace('Degree: ', '')}, by ${count(Math.abs(g))} points`;
  },
});

const payLine = figureTemplate({
  id: 'T15.pay-from-two-key-jobs',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [j, k, x] = rng.shuffle([...JOBS]) as [string, string, string];
    const p1 = rng.step(150, 240, 10);
    const p2 = p1 + rng.step(80, 180, 10);
    const p = rng.step(p1 + 20, p2 - 20, 10);
    const rate = rng.step(20, 90, 5);
    const w1 = rng.step(14_000, 22_000, 500);
    const w2 = w1 + rate * (p2 - p1);
    const pay = w1 + rate * (p - p1);
    if (p - p1 === p2 - p) return null;
    return {
      text: `${pickFirm(rng)} trusts the pay of two key jobs. The ${j} has ${p1} points and gets ${rupees(w1)} a month. The ${k} has ${p2} points and gets ${rupees(w2)}. Pay rises evenly with the points. What should the ${x} get, with ${p} points?`,
      hints: ['What does one more point bring?', 'Start from the pay of one of the key jobs.'],
      working: [
        { title: 'Pay for a point more', text: `(${count(w2)} − ${count(w1)}) ÷ (${p2} − ${p1}) = ${rupees(rate)}` },
        { title: cap(x), text: `${count(w1)} + (${p} − ${p1}) × ${rate} = ${rupees(pay)}` },
      ],
      explanation: `The ${x} has ${p - p1} points more than the ${j}, and each is worth ${rupees(rate)}. So the pay is ${rupees(pay)}.`,
      answer: pay,
      errors: [
        err((w1 + w2) / 2, 'Took the middle of the two rates.', `${p} points do not lie in the middle of ${p1} and ${p2}.`, true),
        ...rng.shuffle([
          err(w1 + rate * p, 'Paid all points on top of the first key job.', `Its pay covers ${p1} points already.`),
          err(w2 - rate * (p - p1), 'Counted down from the upper job with the wrong gap.', `The gap to the upper job is ${p2 - p} points.`),
          err(w2 + rate * (p - p1), 'Added to the pay of the upper job.', `The ${x} has fewer points than the ${k}.`),
          err(rate * p, 'Multiplied all points by the pay for one point.', 'The line of pay does not start at nil.'),
        ]),
      ],
    };
  },
  check(q) {
    const [p1, p2] = [...q.prompt.text.matchAll(/has (\d+) points/g)].map((m) => Number(m[1])) as [number, number];
    const [w1, w2] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => readNumber(m[1] as string)) as [number, number];
    return w1 + ((w2 - w1) / (p2 - p1)) * (grab(q, /with (\d+) points\?/) - p1);
  },
});

const grade = computedTextTemplate({
  id: 'T15.grade-of-a-job',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const start = rng.step(150, 200, 10);
    const width = rng.step(50, 80, 10);
    const base = rng.step(14_000, 18_000, 500);
    const rise = rng.step(1500, 3000, 500);
    const pay = [0, 1, 2, 3].map((i) => base + i * rise);
    const lows = [0, 1, 2, 3].map((i) => start + i * width);
    const parts = [rng.step(60, 150, 5), rng.step(30, 80, 5), rng.step(40, 120, 5), rng.step(10, 50, 5)];
    const total = sum(parts);
    const of = (n: number) => (n < start || n >= start + 4 * width ? -1 : Math.floor((n - start) / width));
    const g = of(total);
    if (g < 0) return null;
    const say = (i: number) => `Grade ${i + 1}, at ${rupees(at(pay, i))}`;
    const short = of(total - at(parts, 3));
    const others = rng.shuffle([0, 1, 2, 3].filter((i) => i !== g && i !== short));
    const slips = [
      ...(short >= 0 && short !== g ? [err(say(short), 'Left out the points for working conditions.', `With them the total is ${total}.`)] : []),
      ...others.map((i) => err(say(i), 'Read the wrong line of the table.', `${total} points lie between ${at(lows, g)} and ${at(lows, g) + width - 1}.`)),
    ];
    const job = rng.pick(JOBS);
    return {
      text: `${pickFirm(rng)} puts its jobs into pay grades by their points. The ${job} got ${parts[0]} points for skill, ${parts[1]} for effort, ${parts[2]} for responsibility and ${parts[3]} for working conditions. Which grade and which monthly pay belong to the job?`,
      tables: [table(['Grade', 'Points', 'Monthly pay'], lows.map((l, i) => [String(i + 1), `${l} to ${l + width - 1}`, rupees(at(pay, i))]))],
      hints: ['Add up the points of the four factors.'],
      working: [{ title: 'Total', text: `${parts.join(' + ')} = ${total}` }],
      explanation: `${total} points lie between ${at(lows, g)} and ${at(lows, g) + width - 1}. That is ${say(g)}.`,
      correct: say(g),
      errors: slips.slice(0, 3).map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  },
  check(q) {
    const total = sum([...(/got (.*?) for working/.exec(q.prompt.text)?.[1] ?? '').matchAll(/\d+/g)].map((m) => Number(m[0])));
    const r = (q.prompt.tables?.[0]?.rows ?? []).find((x) => { const [a, b] = (x[1] ?? '').split(' to ').map(Number); return total >= (a as number) && total <= (b as number); });
    return r ? `Grade ${r[0]}, at ${r[2]}` : '';
  },
});

const factorPay = figureTemplate({
  id: 'T15.pay-by-factor-comparison',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b, c, x] = rng.shuffle([...JOBS]) as [string, string, string, string];
    const parts = [0, 1, 2].map(() => [rng.step(60, 140, 5), rng.step(40, 90, 5), rng.step(50, 130, 5), rng.step(20, 60, 5)]);
    const pick = rng.shuffle([0, 1, 2, rng.int(0, 2)]);
    const names = [a, b, c];
    const pay = sum(pick.map((j, f) => at(at(parts, j), f)));
    const totals = parts.map(sum);
    if (new Set([...totals, pay]).size < 4) return null;
    const mean = sum(totals) / 3;
    return {
      text: `${pickFirm(rng)} uses factor comparison. The table shows how the daily pay of three key jobs is spread over four factors. The ${x} was found equal to the ${at(names, at(pick, 0))} in skill, to the ${at(names, at(pick, 1))} in effort, to the ${at(names, at(pick, 2))} in responsibility and to the ${at(names, at(pick, 3))} in working conditions. What daily pay follows for the ${x}?`,
      tables: [table(['Factor', ...names.map(cap)], FACTORS.map((f, i) => [f, ...parts.map((p) => rupees(at(p, i)))]), 'Daily pay by factor')],
      hints: ['Take one amount from each line of the table.'],
      working: [
        { title: 'By factor', text: FACTORS.map((f, i) => `${f} ${at(at(parts, at(pick, i)), i)}`).join(', ') },
        { title: 'Total', text: `${pick.map((j, f) => at(at(parts, j), f)).join(' + ')} = ${rupees(pay)}` },
      ],
      explanation: `The ${x} gets, for each factor, what the equal key job gets: ${rupees(pay)} a day in all.`,
      answer: pay,
      errors: [
        err(at(totals, at(pick, 0)), 'Gave the pay of the key job that is equal in skill.', 'The other three factors have their own key jobs.', true),
        ...rng.shuffle([
          err(at(totals, (at(pick, 0) + 1) % 3), 'Gave the full pay of another key job.', 'No key job is equal in all four factors.'),
          err(at(totals, (at(pick, 0) + 2) % 3), 'Gave the full pay of a key job that is equal in part only.', 'No key job is equal in all four factors.'),
          ...(Number.isInteger(mean) ? [err(mean, 'Took the average of the key jobs.', 'The job is compared factor by factor.')] : []),
          err(pay - at(at(parts, at(pick, 3)), 3), 'Left out the working conditions.', 'All four factors are paid.'),
        ]),
      ],
    };
  },
  check(q) {
    const t = q.prompt.tables?.[0];
    const jobs = [...q.prompt.text.matchAll(/to the ([a-z ]+?) in (skill|effort|responsibility|working)/g)].map((m) => cap(m[1] as string));
    return sum((t?.rows ?? []).map((r, i) => readNumber(r[(t?.head ?? []).indexOf(at(jobs, i))])));
  },
});

// ---------------------------------------------------------------- c4: rows and columns

const FACT = (n: number): number => (n < 2 ? 1 : n * FACT(n - 1));
const howMany = figureTemplate({
  id: 'T15.number-of-plans',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const n = rng.int(4, 7);
    const s = pickSetting(rng);
    const words = ['four', 'five', 'six', 'seven'];
    return {
      text: `${pickFirm(rng)} has ${at(words, n - 4)} ${many(s.who)} and ${at(words, n - 4)} ${many(s.what)}. Each ${s.who} takes one ${s.what}. How many different plans are there?`,
      hints: [`How many choices has the first ${s.who}? How many are left for the second?`],
      working: [{ title: 'Choices', text: `${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${count(FACT(n))}` }],
      explanation: `${count(FACT(n))}. The number grows so fast that trying every plan by hand soon takes too long. The Hungarian method needs only a few tables.`,
      answer: FACT(n),
      errors: [
        err(n * n, 'Counted the pairs of the table.', 'A plan is a set of pairs, one for each row and column.', true),
        ...rng.shuffle([
          err(FACT(n - 1), 'Left out the choices of the first row.', `The first ${s.who} has ${n} choices.`),
          err(n ** (n - 1), `Let several ${many(s.who)} share a ${s.what}.`, `A ${s.what} that is taken is gone for the others.`),
          err(n ** n, `Let every ${s.who} choose from all ${many(s.what)}.`, `A ${s.what} that is taken is gone for the others.`),
          err(2 ** n, 'Took two choices for each row.', 'The number of choices falls by one from row to row.'),
          err(FACT(n + 1), 'Began one too high.', `The first ${s.who} has ${n} choices.`),
        ]),
      ],
    };
  },
  check(q) {
    const n = 4 + ['four', 'five', 'six', 'seven'].findIndex((w) => q.prompt.text.includes(` has ${w} `));
    return allPlans(Math.min(n, 5)).length * (n > 5 ? 6 : 1) * (n > 6 ? 7 : 1);
  },
});

const readPair = (text: string): [number, number] => {
  const m = /([A-E]) on \w+ (\d)/.exec(text);
  return [NAMES.indexOf(m?.[1] ?? ''), Number(m?.[2]) - 1];
};
const rowStep = figureTemplate({
  id: 'T15.after-the-row-operation',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const s = pickSetting(rng);
    const t = drawCosts(rng, 4, 4, 5, 40);
    const [r, c] = [rng.int(0, 3), rng.int(0, 3)];
    const x = at(at(t, r), c);
    const low = Math.min(...at(t, r));
    const colLow = Math.min(...t.map((y) => at(y, c)));
    const all = Math.min(...t.flat());
    const top = Math.max(...at(t, r));
    if (x === low || low === colLow) return null;
    return {
      text: `${intro(pickFirm(rng), s, 4, 4)}\n\nThe Hungarian method starts with the rows. What figure stands for ${pair(s, r, c)} after the row operation?`,
      tables: [costTable(s, t)],
      hints: ['Which figure is taken off in this row?'],
      working: [
        { title: `Lowest figure of row ${at(NAMES, r)}`, text: String(low) },
        { title: 'After the row operation', text: `${x} − ${low} = ${x - low}` },
      ],
      explanation: `${x - low}. It shows how many hours more this pair needs than the best ${s.what} of ${s.who} ${at(NAMES, r)}.`,
      answer: x - low,
      errors: [
        ...fit(x - low, [err(x - colLow, 'Took off the lowest figure of the column.', 'The columns come after the rows.', true)]),
        ...rng.shuffle(fit(x - low, [
          err(x - all, 'Took off the lowest figure of the whole table.', 'Each row has its own lowest figure.'),
          err(low, 'Gave the figure that is taken off.', 'It has to come off the hours of the pair.'),
          err(top - x, 'Took the hours from the highest figure of the row.', 'That is a step for tables of profit.'),
          err(x + low, 'Added the lowest figure.', 'It is taken off.'),
        ])),
      ],
    };
  },
  check(q) {
    const [r, c] = readPair(q.prompt.text.split('stands for ')[1] ?? '');
    return at(at(reduceRows(readCosts(q)).table, r), c) as number;
  },
});

const bothSteps = figureTemplate({
  id: 'T15.after-both-operations',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build: again(20, (rng) => {
    const s = pickSetting(rng);
    const t = drawCosts(rng, 4, 4, 5, 40);
    const rows = reduceRows(t);
    const cols = reduceCols(rows.table);
    const wide = cols.off.flatMap((o, c) => (o > 0 ? [c] : []));
    if (wide.length === 0) return null;
    const c = rng.pick(wide);
    const r = rng.int(0, 3);
    const x = at(at(t, r), c);
    const mid = at(at(rows.table, r), c) as number;
    const right = at(at(cols.table, r), c) as number;
    const colFirst = at(at(reduceRows(reduceCols(t).table).table, r), c) as number;
    const colLow = Math.min(...t.map((y) => at(y, c)));
    if (right === 0) return null;
    return {
      text: `${intro(pickFirm(rng), s, 4, 4)}\n\nThe Hungarian method takes off the lowest figure of each row, and after that the lowest figure of each column. What then stands for ${pair(s, r, c)}?`,
      tables: [costTable(s, t)],
      hints: ['Work out the whole column after the row operation.', 'What is its lowest figure then?'],
      working: [
        { title: `Row ${at(NAMES, r)}`, text: `${x} − ${at(rows.off, r)} = ${mid}` },
        { title: `Column ${c + 1} after the row operation`, text: rows.table.map((y) => String(at(y, c))).join(', ') },
        { title: 'After the column operation', text: `${mid} − ${at(cols.off, c)} = ${right}` },
      ],
      explanation: `${right}. The lowest figure of the column is looked for in the new table, not in the first one.`,
      answer: right,
      errors: [
        ...fit(right, [err(mid, 'Stopped after the row operation.', `The column still has ${at(cols.off, c)} as its lowest figure.`, true)]),
        ...rng.shuffle(fit(right, [
          err(x - colLow, 'Took off the lowest figure of the column only.', 'The rows come first.'),
          err(colFirst, 'Began with the columns.', 'The question asks for the rows first. The order changes the table, though not the best plan.'),
          err(at(cols.off, c), 'Gave the figure that comes off the column.', 'It has to be taken from the figure of the pair.'),
          err(mid + at(cols.off, c), 'Added the lowest figure of the column.', 'It is taken off.'),
          err(x - at(cols.off, c), 'Forgot the row operation.', `The lowest figure of row ${at(NAMES, r)} comes off first.`),
          err(right + 1, 'Slipped by one in the subtraction.', `${mid} − ${at(cols.off, c)} = ${right}.`),
        ])),
      ],
    };
  }),
  check(q) {
    const [r, c] = readPair(q.prompt.text.split('stands for ')[1] ?? '');
    return at(at(reduceCols(reduceRows(readCosts(q)).table).table, r), c) as number;
  },
});

const takenOff = figureTemplate({
  id: 'T15.hours-taken-off',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build: again(20, (rng) => {
    const s = pickSetting(rng);
    const t = drawCosts(rng, 3, 3, 5, 30);
    const rows = reduceRows(t);
    const cols = reduceCols(rows.table);
    const [a, b] = [sum(rows.off), sum(cols.off)];
    if (b === 0) return null;
    const z = lowest(t);
    const all = a + b;
    return {
      text: `${intro(pickFirm(rng), s, 3, 3)}\n\nThe lowest figure is taken off each row, and then the lowest figure off each column. How many hours are taken off in all? (No plan can need less than this.)`,
      tables: [costTable(s, t)],
      hints: ['Add up the lowest figures of the rows.', 'Which columns still have no zero after that?'],
      working: [
        { title: 'Rows', text: `${rows.off.join(' + ')} = ${a}` },
        { title: 'Columns after that', text: `${cols.off.join(' + ')} = ${b}` },
        { title: 'In all', text: `${a} + ${b} = ${all}` },
      ],
      explanation: `${all} hours. Every plan has one figure in each row and column, so every plan falls by the same ${all} hours. That is why the best plan stays the best.`,
      answer: all,
      errors: [
        err(a, 'Added up the rows only.', 'A column without a zero is reduced as well.', true),
        ...rng.shuffle([
          err(a + colDream(t), 'Used the lowest figures of the columns in the first table.', 'The columns are read after the row operation.'),
          err(colDream(t), 'Added up the lowest figures of the columns of the first table.', 'The rows come first.'),
          err(z, 'Gave the hours of the best plan.', 'The best plan can need more than what is taken off in these two steps.'),
          err(worth(t, [0, 1, 2]), 'Added up the diagonal of the table.', 'The lowest figure of each line is taken off.'),
          err(b, 'Added up the columns only.', 'The lowest figures of the rows count as well.'),
        ]),
      ],
    };
  }),
  check(q) {
    const rows = reduceRows(readCosts(q));
    return sum(rows.off) + sum(reduceCols(rows.table).off);
  },
});

// ---------------------------------------------------------------- c5: lines, improvement, reading the plan

const say = (n: number, ok: boolean) => `${n} lines, so ${ok ? 'a best plan can be read' : 'the table must be improved'}`;
const linesNeeded = computedTextTemplate({
  id: 'T15.lines-that-are-needed',
  conceptId: 'c5',
  difficulty: 'medium',
  build: again(40, (rng) => {
    const s = pickSetting(rng);
    const t = drawCosts(rng, 4, 4, 3, 14);
    const first = at(hungarian(t).covered, 0);
    const k = first.lines.rows.length + first.lines.cols.length;
    const zeros = first.table.flat().filter((x) => x === 0).length;
    if (k < 3 || zeros < 5 || (k === 4 && rng.bool(0.4))) return null;
    const right = say(k, k === 4);
    return {
      text: `${pickFirm(rng)} assigns four ${many(s.who)} to four ${many(s.what)}. After the row and column operations of the Hungarian method, the table looks as below. How many lines through rows or columns are needed at least to cover all zeros, and what follows?`,
      tables: [costTable(s, first.table, 'After the row and column operations')],
      hints: ['Begin with the row or column that has the most zeros.', 'Compare the number of lines with the number of rows.'],
      working: [
        { title: 'Lines', text: `Through ${linesText(first.lines)}: ${k}` },
        { title: 'Rows of the table', text: '4' },
      ],
      explanation: k === 4 ? 'Four lines are needed, as many as there are rows. So four zeros can be found with no two in one row or column.' : 'Three lines cover all zeros, one fewer than the rows. So four zeros with no two in one line cannot be found yet.',
      correct: right,
      errors: k === 4
        ? [err(say(3, false), 'Overlooked a zero.', 'With three lines, one zero stays without a line.', true), err(say(4, false), 'Turned the rule round.', 'With as many lines as rows, the plan can be read.'), err(say(2, false), 'Overlooked several zeros.', 'With two lines, some zeros stay without a line.')]
        : [err(say(4, true), 'Drew a line too many.', `Three are enough: through ${linesText(first.lines)}.`, true), err(say(3, true), 'Took three lines for enough.', 'As many lines as rows are needed, here four.'), err(say(2, false), 'Overlooked a zero.', 'With two lines, some zeros stay without a line.')],
    };
  }),
  check(q) {
    const l = cover(readCosts(q));
    const k = l.rows.length + l.cols.length;
    return say(k, k === 4);
  },
});

const improved = figureTemplate({
  id: 'T15.figure-after-improvement',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build: again(40, (rng) => {
    const s = pickSetting(rng);
    const t = drawCosts(rng, 4, 4, 3, 24);
    const first = at(hungarian(t).covered, 0);
    const { rows, cols } = first.lines;
    if (rows.length + cols.length !== 3 || rows.length === 0 || cols.length === 0) return null;
    const next = improve(first.table, first.lines);
    const kind = (r: number, c: number) => Number(rows.includes(r)) + Number(cols.includes(c));
    const want = rng.pick([0, 0, 2, 2, 1]);
    const cells = first.table.flatMap((y, r) => y.flatMap((x, c) => (kind(r, c) === want && (x ?? 0) + (want === 2 ? 1 : 0) > next.by * (want === 0 ? 1 : 0) ? [[r, c] as const] : [])));
    if (cells.length === 0) return null;
    const [r, c] = rng.pick(cells);
    const x = at(at(first.table, r), c) as number;
    const right = at(at(next.table, r), c) as number;
    const m = next.by;
    if (right <= 0) return null;
    const rule = want === 0 ? 'The pair has no line, so the figure is taken off.' : want === 2 ? 'Two lines cross at the pair, so the figure is added.' : 'One line runs through the pair, so nothing changes.';
    return {
      text: `${pickFirm(rng)} assigns four ${many(s.who)} to four ${many(s.what)}. The table shows a step of the Hungarian method. All zeros are covered by lines through ${linesText(first.lines)}. The table is improved now. What figure stands for ${pair(s, r, c)} after that?`,
      tables: [costTable(s, first.table, 'Before the improvement')],
      hints: ['Find the lowest figure without a line.', 'How many lines run through the pair that is asked for?'],
      working: [
        { title: 'Lowest figure without a line', text: String(m) },
        { title: 'Pair', text: `${rule} ${want === 0 ? `${x} − ${m}` : want === 2 ? `${x} + ${m}` : `${x}`} = ${right}` },
      ],
      explanation: `${rule} The result is ${right}.`,
      answer: right,
      errors: fit(right, rng.shuffle([
        err(x, 'Left the figure as it was.', 'Only figures with one line stay the same.'),
        err(x + m, 'Added the lowest figure.', 'It is added only where two lines cross.'),
        err(x - m, 'Took off the lowest figure.', 'It is taken off only where no line runs.'),
        err(x + 2 * m, 'Added the lowest figure twice.', 'Two lines cross at some pairs, but the figure is added once.'),
        err(m, 'Gave the lowest figure without a line.', 'This is the figure that is taken off or added.'),
        err(x + 1, 'Used 1 in every case.', `The lowest figure without a line is ${m}.`),
      ])).slice(0, 5).map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  }),
  check(q) {
    const [r, c] = readPair(q.prompt.text.split('stands for ')[1] ?? '');
    return at(at(improve(readCosts(q), readLines(/through (.*?)\. The table/.exec(q.prompt.text)?.[1] ?? '')).table, r), c) as number;
  },
});

const readPlan = computedTextTemplate({
  id: 'T15.who-gets-the-job',
  conceptId: 'c5',
  difficulty: 'medium',
  build: again(60, (rng) => {
    const s = pickSetting(rng);
    const t = drawCosts(rng, 4, 4, 3, 16);
    if (best(t).plans.length !== 1) return null;
    const h = hungarian(t);
    const last = at(h.covered, h.covered.length - 1).table;
    const cols = [0, 1, 2, 3].filter((c) => last.filter((r) => at(r, c) === 0).length > 1);
    if (cols.length === 0) return null;
    const c = rng.pick(cols);
    const r = h.plan.indexOf(c);
    const name = (i: number) => `${cap(s.who)} ${at(NAMES, i)}`;
    const zero = [0, 1, 2, 3].filter((i) => i !== r && at(at(last, i), c) === 0);
    const rest = [0, 1, 2, 3].filter((i) => i !== r && !zero.includes(i));
    const single = [0, 1, 2, 3].find((i) => at(last, i).filter((x) => x === 0).length === 1);
    return {
      text: `${pickFirm(rng)} assigns four ${many(s.who)} to four ${many(s.what)}, so that the hours are lowest. This is the last table of the Hungarian method. Who gets ${s.what} ${c + 1}?`,
      tables: [costTable(s, last, 'Last table')],
      hints: ['Look for a row or a column with a single zero.', 'Strike out the other zeros of its column or row, and go on.'],
      working: [
        ...(single === undefined ? [] : [{ title: 'Row with a single zero', text: `${name(single)} must take ${s.what} ${at(h.plan, single) + 1}` }]),
        { title: 'Whole plan', text: planText(h.plan, 4, 4) },
      ],
      explanation: `Only one plan uses a zero in every row and column: ${planText(h.plan, 4, 4)}.`,
      correct: name(r),
      errors: [
        ...zero.map((i, k) => err(name(i), `Took a zero of column ${c + 1} without a look at the other rows.`, `Then another ${s.who} would be left without a zero of a free ${s.what}.`, k === 0 ? true : undefined)),
        ...rest.map((i) => err(name(i), 'Chose a pair without a zero.', 'Only pairs with a zero belong to a best plan.')),
      ],
    };
  }),
  check(q) {
    const c = grab(q, /Who gets \w+ (\d)/) - 1;
    const t = readCosts(q);
    const plan = allPlans(4).find((p) => totalOf(t, p) === 0) ?? [];
    const who = q.prompt.tables?.[0]?.head[0] ?? '';
    return `${who} ${at(NAMES, plan.indexOf(c))}`;
  },
});

/** Wrong totals below and above the right one, mixed so that the size gives nothing away. */
function totals(rng: Rng, z: number, low: E[], high: E[], few: number): E[] | null {
  const pool = (xs: E[]) => rng.shuffle(xs.filter((e, i) => e.value !== z && Number.isFinite(e.value) && e.value > 0 && xs.findIndex((y) => y.value === e.value) === i));
  const [down, up] = [pool(low.filter((e) => e.value < z)), pool([...low, ...high].filter((e) => e.value > z))];
  if (up.length < few || down.length < 3 - few) return null;
  return [...up.slice(0, few), ...down.slice(0, 3 - few)].map((e, i) => (i === 0 ? { ...e, key: true as const } : e));
}
const haste = (t: Costs, off?: Costs): E[] => {
  const v = off ?? t;
  return [
    err(worth(v, hasty(t)), 'Gave out the lowest pair of the whole table each time.', 'The last ones then get what is left, and that can be dear.'),
    err(worth(v, inTurn(t)), 'Let the rows choose one after the other.', 'An early choice can take away what another row needs most.'),
    err(worth(v, t.map((_, i) => i)), 'Went down the diagonal of the table.', 'The order of the table says nothing about a good plan.'),
    err(worth(v, t.map((_, i) => t.length - 1 - i)), 'Went up the other diagonal of the table.', 'The order of the table says nothing about a good plan.'),
  ];
};
const dreams = (t: Costs, s: { who: string; what: string }): E[] => [
  err(rowDream(t), 'Added up the lowest figure of each row.', `Then two ${many(s.who)} would take the same ${s.what}.`),
  err(colDream(t), 'Added up the lowest figure of each column.', `Then one ${s.who} would take more than one ${s.what}.`),
];

const lowestTotal = figureTemplate({
  id: 'T15.lowest-total',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build: again(60, (rng) => {
    const s = pickSetting(rng);
    const t = drawCosts(rng, 4, 4);
    const few = rng.int(1, 2);
    const h = hungarian(t);
    const z = totalOf(t, h.plan);
    const errors = totals(rng, z, dreams(t, s), haste(t), few);
    if (!errors) return null;
    return {
      text: `${intro(pickFirm(rng), s, 4, 4)}\n\nWhat is the lowest total of hours?`,
      tables: [costTable(s, t)],
      hints: ['Take off the lowest figure of each row, then of each column.', 'Are four lines needed to cover the zeros? If not, improve the table.'],
      working: [
        { title: 'Taken off the rows', text: h.rows.off.join(', ') },
        { title: 'Taken off the columns', text: h.cols.off.join(', ') },
        ...(h.covered.length > 1 ? [{ title: 'Improvements', text: `${h.covered.length - 1}, until four lines are needed` }] : []),
        { title: 'Best plan', text: `${planText(h.plan, 4, 4)}: ${sumOf(t, h.plan, 4, 4)} = ${z}` },
      ],
      explanation: `${best(t).plans.length > 1 ? 'More than one plan is best. One of them is' : 'The best plan is'} ${planText(h.plan, 4, 4)}, with ${z} hours. Use the hours of the first table for the total.`,
      answer: z,
      errors,
    };
  }),
  check: (q) => lowest(readCosts(q)),
});

// ---------------------------------------------------------------- c6: unbalanced, barred and forced

const uneven = figureTemplate({
  id: 'T15.lowest-total-with-a-dummy',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build: again(60, (rng) => {
    const s = pickSetting(rng);
    const [m, n] = rng.bool() ? [4, 3] : [3, 4];
    const t = drawCosts(rng, m, n);
    const q = square(t);
    const few = rng.int(1, 2);
    const h = hungarian(q);
    const z = totalOf(q, h.plan);
    const real = m > n ? colDream(t) : rowDream(t);
    // Without a dummy: the first three rows or columns only.
    const cut = t.slice(0, 3).map((r) => r.slice(0, 3));
    // The hasty plan gives the real pairs first.
    const far = q.map((r, i) => r.map((x, j) => (i >= m || j >= n ? 999 : (x as number))));
    const greedy = worth(q, hasty(far));
    const errors = totals(rng, z, [
      err(real, `Took the lowest figure for each ${m > n ? s.what : s.who}, though two share a ${m > n ? s.who : s.what}.`, 'Each row and each column is used once.'),
      err(m > n ? rowDream(cut) : colDream(cut), 'Added up lowest figures along the wrong side of a part of the table.', 'Each row and each column is used once.'),
      err(z - Math.max(...h.plan.map((c, r) => at(at(q, r), c) as number)), 'Left one of the three pairs out of the total.', 'The plan has three real pairs, and all of them count.'),
    ], [
      err(greedy, 'Gave out the lowest pair of the whole table each time.', 'The last ones then get what is left, and that can be dear.'),
      err(lowest(cut), `Left out the last ${m > n ? s.who : s.what} of the table from the start.`, 'The dummy decides who or what is left out.'),
      err(m > n ? worth(cut, inTurn(cut)) : worth(t.map((r) => [...r]), inTurn(t)), 'Let the rows choose one after the other.', 'An early choice can take away what another row needs most.'),
      err(m > n ? rowDream(t) : colDream(t), `Counted all four ${m > n ? many(s.who) : many(s.what)}.`, 'Only three pairs do real work.'),
    ], few);
    if (!errors) return null;
    const out = m > n ? `${s.who} ${at(NAMES, h.plan.indexOf(3))} gets no ${s.what}` : `${s.what} ${at(h.plan, 3) + 1} is left undone`;
    return {
      text: `${intro(pickFirm(rng), s, m, n)}\n\nWhat is the lowest total of hours${m > n ? `, if all ${many(s.what)} are done` : `, if every ${s.who} gets a ${s.what}`}?`,
      tables: [costTable(s, t)],
      hints: [`The table needs as many rows as columns. Add a dummy ${m > n ? s.what : s.who} with figures of nil.`],
      working: [
        { title: 'Dummy', text: `One ${m > n ? 'column' : 'row'} of zeros` },
        { title: 'Best plan', text: `${planText(h.plan, m, n)}: ${sumOf(q, h.plan, m, n)} = ${z}` },
      ],
      explanation: `The lowest total is ${z} hours. In this plan, ${out}.`,
      answer: z,
      errors,
    };
  }),
  check: (q) => lowest(square(readCosts(q))),
});

const idle = computedTextTemplate({
  id: 'T15.who-stays-free',
  conceptId: 'c6',
  difficulty: 'medium',
  build: again(60, (rng) => {
    const s = pickSetting(rng);
    const t = drawCosts(rng, 4, 3, 3, 20);
    const q = square(t);
    const b = best(q);
    const free = new Set(b.plans.map((p) => p.indexOf(3)));
    if (free.size !== 1) return null;
    const r = [...free][0] as number;
    const rows = t.map(sum);
    const slow = rows.indexOf(Math.max(...rows));
    const far = q.map((x) => x.map((y, j) => (j === 3 ? 999 : (y as number))));
    const greedy = hasty(far).indexOf(3);
    const name = (i: number) => `${cap(s.who)} ${at(NAMES, i)}`;
    if (slow === r && greedy === r && rng.bool(0.8)) return null;
    const plan = at(b.plans, 0);
    const wrong = [0, 1, 2, 3].filter((i) => i !== r).map((i) =>
      i === greedy ? err(name(i), 'Gave out the lowest pairs first.', `The best plan is ${planText(plan, 4, 3)}, with ${b.total} hours.`)
        : i === slow ? err(name(i), 'Left out the one with the highest total of the row.', 'What counts is the total of the plan, not the total of a row.')
          : err(name(i), 'Chose by a single figure.', `The best plan is ${planText(plan, 4, 3)}, with ${b.total} hours.`));
    const key = wrong.findIndex((e) => e.value === name(greedy) || e.value === name(slow));
    return {
      text: `${intro(pickFirm(rng), s, 4, 3)}\n\nAll ${many(s.what)} are to be done in the lowest total of hours. Who stays free?`,
      tables: [costTable(s, t)],
      hints: [`Add a dummy ${s.what} with figures of nil.`, 'Solve the table with four rows and four columns.'],
      working: [{ title: 'Best plan', text: `${planText(plan, 4, 3)}: ${sumOf(q, plan, 4, 3)} = ${b.total} hours` }],
      explanation: `${name(r)} gets the dummy ${s.what} and stays free. All other choices need more hours.`,
      correct: name(r),
      errors: wrong.map((e, i) => (i === Math.max(key, 0) ? { ...e, key: true as const } : e)),
    };
  }),
  check(q) {
    const b = best(square(readCosts(q)));
    return `${q.prompt.tables?.[0]?.head[0] ?? ''} ${at(NAMES, at(b.plans, 0).indexOf(3))}`;
  },
});

const barredPair = figureTemplate({
  id: 'T15.lowest-total-with-a-barred-pair',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build: again(60, (rng) => {
    const s = pickSetting(rng);
    const t = drawCosts(rng, 4, 4);
    const free = best(t);
    const r = rng.int(0, 3);
    const c = at(at(free.plans, 0), r);
    const shut: Costs = t.map((row, i) => row.map((x, j) => (i === r && j === c ? null : x)));
    const h = hungarian(shut);
    const z = totalOf(shut, h.plan);
    if (z === free.total) return null;
    const few = rng.int(1, 2);
    const errors = totals(rng, z, [err(free.total, 'Used the pair that is barred.', 'This is the lowest total with all pairs allowed.'), ...dreams(shut, s)], haste(shut), few);
    if (!errors) return null;
    return {
      text: `${intro(pickFirm(rng), s, 4, 4)} The pair ${at(NAMES, r)}–${c + 1} is not allowed.\n\nWhat is the lowest total of hours?`,
      tables: [costTable(s, shut)],
      hints: ['Give the barred pair a figure so high that no plan would use it.', 'Then go on as usual.'],
      working: [{ title: 'Best plan', text: `${planText(h.plan, 4, 4)}: ${sumOf(shut, h.plan, 4, 4)} = ${z}` }],
      explanation: `The lowest total without the pair ${at(NAMES, r)}–${c + 1} is ${z} hours.`,
      answer: z,
      errors,
    };
  }),
  check: (q) => lowest(readCosts(q)),
});

const forced = figureTemplate({
  id: 'T15.price-of-a-wish',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build: again(60, (rng) => {
    const s = pickSetting(rng);
    const t = drawCosts(rng, 4, 4);
    const b = best(t);
    const plan = at(b.plans, 0);
    const [r, c] = [rng.int(0, 3), rng.int(0, 3)];
    if (b.plans.some((p) => p[r] === c)) return null;
    const left = t.filter((_, i) => i !== r).map((x) => x.filter((_, j) => j !== c));
    const x = at(at(t, r), c);
    const own = at(at(t, r), at(plan, r));
    const rest = best(left);
    const z = x + rest.total;
    const more = z - b.total;
    const lowRow = Math.min(...at(t, r));
    // The simple exchange: the two who are touched change places.
    const other = plan.indexOf(c);
    const swap = x + at(at(t, other), at(plan, r)) - own - at(at(t, other), c);
    const errors = rng.shuffle(fit(more, [
      err(Math.abs(x - own), 'Compared the hours of this one row only.', 'The others have to move as well, and their hours change too.'),
      err(swap, 'Let two of them change places and left the rest as it was.', 'The other pairs can be planned again, at a lower total.'),
      err(x - lowRow, 'Compared with the lowest figure of the row.', 'What counts is the change of the whole plan.'),
      err(x, 'Gave the hours of the pair.', 'The question asks for the rise of the total.'),
      err(rest.total, 'Gave the hours of the other three.', 'The question asks for the rise of the total.'),
      err(z, 'Gave the new total.', 'The question asks for the rise.'),
    ]));
    if (new Set(errors.map((e) => e.value)).size < 3) return null;
    const names = (p: number[]) => planText(p, 4, 4);
    const next = allPlans(4).find((p) => p[r] === c && totalOf(t, p) === z) as number[];
    return {
      text: `${intro(pickFirm(rng), s, 4, 4)}\n\nThe manager insists on ${pair(s, r, c)}. The others are planned as well as possible around this. By how many hours is the total higher than without this wish?`,
      tables: [costTable(s, t)],
      hints: ['Find the lowest total without the wish.', 'Then strike out the row and the column of the pair, and solve the table that is left.'],
      working: [
        { title: 'Without the wish', text: `${names(plan)}: ${sumOf(t, plan, 4, 4)} = ${b.total}` },
        { title: 'With the wish', text: `${names(next)}: ${sumOf(t, next, 4, 4)} = ${z}` },
        { title: 'Rise', text: `${z} − ${b.total} = ${more}` },
      ],
      explanation: `The wish costs ${more} hour${more === 1 ? '' : 's'}.`,
      answer: more,
      errors: errors.map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  }),
  check(q) {
    const t = readCosts(q);
    const [r, c] = readPair(q.prompt.text.split('insists on ')[1] ?? '');
    return Math.min(...allPlans(4).filter((p) => p[r] === c).map((p) => totalOf(t, p))) - lowest(t);
  },
});

const roundTrip = figureTemplate({
  id: 'T15.shortest-round-trip',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build: again(60, (rng) => {
    const t: Costs = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => (i === j ? null : rng.step(10, 60, 5))));
    const all = allRounds(t).sort((a, b) => a.total - b.total);
    const [first, second] = [at(all, 0), at(all, 1)];
    if (first.total === second.total) return null;
    const z = first.total;
    const legs = best(t);
    const plan = at(legs.plans, 0);
    const split = roundsOf(plan).length > 1;
    if (legs.plans.length > 1 || (!split && rng.bool(0.5))) return null;
    const near = nearestRound(t);
    const lengthOf = (o: number[]) => at(all.filter((x) => x.order.join() === o.join()), 0).total;
    const home = at(at(t, at(first.order, 3)), 0) as number;
    const errors = totals(rng, z, [
      ...(split ? [err(legs.total, 'Took the best plan of “next towns” for a round trip.', `${townLegs(plan)} falls into two separate rounds.`)] : [err(rowDream(t), 'Added up the lowest figure of each row.', 'Then two towns would lead to the same next town.')]),
      err(z - home, 'Left out the way back to town A.', `The van has to come home, which takes ${home} minutes more.`),
      err(colDream(t), 'Added up the lowest figure of each column.', 'Then one town would lead to two next towns.'),
    ], [
      err(lengthOf(near), 'Always drove to the nearest town that was left.', 'The last legs can then be long.'),
      err(lengthOf([0, 1, 2, 3]), 'Took the towns in the order of the table.', 'The order of the names says nothing about the length.'),
      err(lengthOf([0, ...first.order.slice(1).reverse()]), 'Drove the shortest round the other way about.', 'The times differ with the direction, so the total does too.'),
      err(second.total, 'Overlooked one of the six rounds.', `${townRound(first.order)} takes less.`),
    ], rng.int(1, 2));
    if (!errors) return null;
    return {
      text: `A van of ${pickFirm(rng)} starts in town A, visits the towns B, C and D once each, and returns to town A. The table shows the driving time in minutes. It can differ with the direction.\n\nHow many minutes does the shortest round trip take?`,
      tables: [townTable(t)],
      hints: ['After town A, there are 3 × 2 × 1 = 6 orders in which the others can be visited.', 'Add four legs for each order. The last one leads home.'],
      working: [
        { title: 'Best plan of next towns', text: `${townLegs(plan)}: ${legs.total}. ${split ? 'It falls into two rounds and cannot be driven' : 'It is a single round'}` },
        { title: 'All six rounds', text: all.map((x) => `${townRound(x.order)} ${x.total}`).join('; ') },
      ],
      explanation: `The shortest round is ${townRound(first.order)}, with ${z} minutes. No round can be shorter than the best plan of next towns, which has ${legs.total}.`,
      answer: z,
      errors,
    };
  }),
  check: (q) => Math.min(...allRounds(readTowns(q)).map((x) => x.total)),
});

// ---------------------------------------------------------------- c7: highest total

const AGENTS = [
  { who: 'salesperson', whos: 'salespersons', what: 'district', head: 'District' },
  { who: 'trainer', whos: 'trainers', what: 'town', head: 'Town' },
  { who: 'agent', whos: 'agents', what: 'market', head: 'Market' },
] as const;
const profitTable = (a: (typeof AGENTS)[number], t: Costs, caption: string) => table([cap(a.who), ...heads({ who: a.who, what: a.what, head: a.head }, at(t, 0).length)], t.map((r, i) => [at(NAMES, i), ...r.map((x) => count(x as number))]), caption);
const profits = (firm: string, a: (typeof AGENTS)[number], n: number) => `${firm} sends ${word(n)} ${a.whos} to ${word(n)} ${many(a.what)}, one to each. The table shows the monthly profit expected from each pair, in thousands of rupees.`;

const loss = figureTemplate({
  id: 'T15.profit-table-turned-round',
  conceptId: 'c7',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const a = rng.pick(AGENTS);
    const t = drawCosts(rng, 4, 4, 20, 90);
    const top = Math.max(...t.flat());
    const [r, c] = [rng.int(0, 3), rng.int(0, 3)];
    const x = at(at(t, r), c);
    const [inRow, inCol, low] = [Math.max(...at(t, r)), Math.max(...t.map((y) => at(y, c))), Math.min(...t.flat())];
    if (x === top || inRow === top || x === low) return null;
    return {
      text: `${profits(pickFirm(rng), a, 4)} The highest total of profit is wanted. Before the Hungarian method starts, every figure is taken from the highest one of the table. What then stands for ${a.who} ${at(NAMES, r)} in ${a.what} ${c + 1}?`,
      tables: [profitTable(a, t, 'Profit (₹ thousand)')],
      hints: ['Which is the highest figure of all sixteen?'],
      working: [{ title: 'Missed profit', text: `${top} − ${x} = ${top - x}` }],
      explanation: `${top - x}. The new table shows the profit that is missed. The plan that misses least earns most.`,
      answer: top - x,
      errors: [
        err(inRow - x, 'Used the highest figure of the row.', 'The question uses the highest figure of the whole table for every pair.', true),
        ...rng.shuffle([
          err(inCol - x, 'Used the highest figure of the column.', 'The question uses the highest figure of the whole table for every pair.'),
          err(x - low, 'Took off the lowest figure.', 'Then the best pair would still have the highest figure.'),
          err(x, 'Left the profit as it was.', 'A method for the lowest total would then look for the lowest profit.'),
          err(top + x, 'Added the highest figure.', 'The best pair must come out with the lowest figure.'),
        ]),
      ],
    };
  },
  check(q) {
    const t = readCosts(q) as number[][];
    const m = /for \w+ ([A-E]) in \w+ (\d)\?/.exec(q.prompt.text);
    return Math.max(...t.flat()) - at(at(t, NAMES.indexOf(m?.[1] ?? '')), Number(m?.[2]) - 1);
  },
});

const highest = figureTemplate({
  id: 'T15.highest-profit',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build: again(60, (rng) => {
    const a = rng.pick(AGENTS);
    const t = drawCosts(rng, 4, 4, 20, 60);
    const top = Math.max(...t.flat());
    const turned = t.map((r) => r.map((x) => top - x));
    const h = hungarian(turned);
    const z = totalOf(t, h.plan);
    const few = rng.int(1, 2);
    const up = [
      err(sum(t.map((r) => Math.max(...r))), 'Added up the highest figure of each row.', `Then two ${a.whos} would go to the same ${a.what}.`),
      err(sum(at(t, 0).map((_, c) => Math.max(...t.map((r) => at(r, c))))), 'Added up the highest figure of each column.', `Then one ${a.who} would go to more than one ${a.what}.`),
    ];
    const down = [
      ...haste(turned, t),
      err(lowest(t), 'Solved for the lowest total of the profits.', 'The table has to be turned round first.'),
      err(totalOf(turned, h.plan), 'Added up the figures of the turned table.', 'They show the missed profit. The plan is valued with the first table.'),
    ];
    const errors = totals(rng, z, down, up, few);
    if (!errors) return null;
    return {
      text: `${profits(pickFirm(rng), a, 4)} What is the highest total of profit, in thousands of rupees?`,
      tables: [profitTable(a, t, 'Profit (₹ thousand)')],
      hints: ['Take every figure from the highest one, and look for the lowest total.', 'Value the plan with the first table.'],
      working: [
        { title: 'Turned round', text: `${top} less each profit` },
        { title: 'Best plan', text: `${planText(h.plan, 4, 4)}: ${sumOf(t, h.plan, 4, 4)} = ${z}` },
      ],
      explanation: `${best(turned).plans.length > 1 ? 'More than one plan is best. One of them is' : 'The best plan is'} ${planText(h.plan, 4, 4)}. It brings ${z} thousand rupees a month.`,
      answer: z,
      errors,
    };
  }),
  check: (q) => {
    const t = readCosts(q);
    return Math.max(...allPlans(4).map((p) => totalOf(t, p)));
  },
});

export const figureTemplates: Template[] = [
  points, compare, payLine, grade, factorPay, howMany, rowStep, bothSteps, takenOff, linesNeeded, improved, readPlan, lowestTotal, uneven, idle, barredPair, forced, roundTrip, loss, highest,
].map((t) => twoMarks(t));
