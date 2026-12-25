/** K08 figure templates: defects per million, the sigma level read from a table, spread and limits, yield through all steps, and the worth of a project. */
import type { Rng } from '../rng';
import { rich, table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, answerText, computedTextTemplate, count, err, figureTemplate, grab, meta, percents, rupees } from '../C/costing.shared';
import { readNumber, textMcq, withRetries, type McqBody, type OptionFormat } from '../shared/objective';
import { at, changeErrors, keyed, patient, pickFirm, riseFall, tidy, twoMarks, whole } from './K06.shared';

type Q = Parameters<typeof amounts>[0];
const rowsOf = (q: Q, t = 0): string[][] => (q.prompt.tables?.[t]?.rows ?? []) as string[][];
const pc2 = (x: number) => `${toDecimals(x, 2)}%`;
const MILLION = 1_000_000;

/** Most defects in a million opportunities at each level, with the usual drift of 1.5 standard deviations. */
export const LEVELS = [[2, 308_538], [3, 66_807], [4, 6_210], [5, 233]] as const;
const levelSheet = () => table(['Level', 'Defects per million, at most'], LEVELS.map(([l, d]) => [`Level ${l}`, count(d)]));
const levelOf = (dpmo: number): number => LEVELS.reduce((a, [l, d]) => (dpmo <= d ? l : a), 0);

const WORK = [
  { unit: 'orders', one: 'order', point: 'points at which it can go wrong', points: [4, 5, 8, 10] },
  { unit: 'claims', one: 'claim', point: 'fields that must be right', points: [5, 8, 10, 20] },
  { unit: 'lamps', one: 'lamp', point: 'joints that can fail', points: [4, 5, 8, 20] },
  { unit: 'parcels', one: 'parcel', point: 'things that can go wrong', points: [4, 5, 8] },
  { unit: 'bills', one: 'bill', point: 'entries that must be right', points: [8, 10, 16, 20] },
  { unit: 'meters', one: 'meter', point: 'parts that can fail', points: [10, 20, 25, 40] },
] as const;

// ---------------------------------------------------------------- c1

const dpmo = figureTemplate({
  id: 'K08.defects-per-million-opportunities',
  conceptId: 'c1',
  difficulty: 'easy',
  format: COUNT,
  build: patient((rng: Rng) => {
    const w = rng.pick(WORK);
    const units = rng.pick([2_000, 2_500, 4_000, 5_000, 8_000, 12_500]);
    const points = rng.pick(w.points);
    const bad = rng.int(12, 60) * rng.pick([5, 10]);
    const faulty = Math.round(bad * rng.pick([0.6, 0.7, 0.8]));
    const answer = (bad * MILLION) / (units * points);
    if (!whole(answer) || answer > 40_000 || (faulty * MILLION) % (units * points) !== 0) return null;
    return {
      text: `In a month, ${pickFirm(rng)} handled ${count(units)} ${w.unit}. Each ${w.one} has ${points} ${w.point}. A check found ${count(bad)} defects on ${count(faulty)} ${w.unit}. How many **defects per million opportunities** is this?`,
      hints: ['First: how many opportunities were there in the month?'],
      working: [
        { title: 'Opportunities', text: `${count(units)} × ${points} = ${count(units * points)}` },
        { title: 'Per million', text: `${count(bad)} ÷ ${count(units * points)} × 10,00,000 = ${count(answer)}` },
      ],
      explanation: `${count(answer)}. Defects are counted, not defective ${w.unit}, and they are set against all points at which something could go wrong.`,
      answer,
      errors: keyed(rng, [
        err((bad * MILLION) / units, `Divided by the ${w.unit} alone.`, `Each ${w.one} has ${points} opportunities.`),
        err((faulty * MILLION) / (units * points), `Counted defective ${w.unit} instead of defects.`, `Some ${w.unit} have more than one defect.`),
        err(answer / 10, 'Took one lakh for a million.', 'A million is ten lakh: 10,00,000.'),
        err((bad * MILLION) / (faulty * points), `Divided by the defective ${w.unit} only.`, `The good ${w.unit} had the same opportunities.`),
        err((faulty * MILLION) / units, `Took the share of defective ${w.unit}.`, 'The measure asks for defects against opportunities.'),
      ], 3),
    };
  }, 60),
  check(q) {
    const [units, bad] = [grab(q, /handled ([\d,]+)/), grab(q, /found ([\d,]+) defects/)];
    return bad / ((units * grab(q, /has (\d+) /)) / MILLION);
  },
});

const fewer = figureTemplate({
  id: 'K08.defects-to-lose-for-a-level',
  conceptId: 'c1',
  difficulty: 'medium',
  format: COUNT,
  build: patient((rng: Rng) => {
    const w = rng.pick(WORK);
    const units = rng.pick([5_000, 8_000, 10_000, 20_000, 25_000, 40_000]);
    const points = rng.pick(w.points);
    const opps = units * points;
    const goal = rng.int(1, 3);
    const allow = Math.floor((opps * at(LEVELS, goal)[1]) / MILLION);
    const now = Math.round(allow * rng.pick([1.4, 1.8, 2.5, 3, 4])) + rng.int(1, 9);
    const answer = now - allow;
    if (allow < 5 || levelOf((now * MILLION) / opps) !== at(LEVELS, goal - 1)[0]) return null;
    const perUnit = now - Math.floor((units * at(LEVELS, goal)[1]) / MILLION);
    const wrongLevel = Math.floor((opps * at(LEVELS, goal - 1)[1]) / MILLION);
    return {
      text: `${pickFirm(rng)} handles ${count(units)} ${w.unit} a month. Each ${w.one} has ${points} ${w.point}. Now there are ${count(now)} defects a month. How many defects a month must disappear at least, so that **level ${at(LEVELS, goal)[0]}** of the table is reached?`,
      tables: [levelSheet()],
      hints: ['How many defects does this level allow for the opportunities of a month?'],
      working: [
        { title: 'Opportunities', text: `${count(units)} × ${points} = ${count(opps)}` },
        { title: 'Defects allowed', text: `${count(opps)} × ${count(at(LEVELS, goal)[1])} ÷ 10,00,000 gives room for ${count(allow)} whole defects` },
        { title: 'Must disappear', text: `${count(now)} − ${count(allow)} = ${count(answer)}` },
      ],
      explanation: `${count(answer)}. Now there are ${count(Math.round((now * MILLION) / opps))} defects per million. Each further level leaves only a small part of the defects of the level before.`,
      answer,
      errors: keyed(rng, [
        err(allow, 'Gave the defects that may remain.', 'The question asks how many must go.'),
        err(perUnit, 'Left out that a unit has several opportunities.', `Each ${w.one} has ${points} of them, so more defects are allowed.`),
        err(Math.abs(wrongLevel - now) , `Used the limit of level ${at(LEVELS, goal - 1)[0]}.`, 'This level has been reached already.'),
        err(wrongLevel - allow, 'Compared the limits of the two levels.', 'Start from the defects of today.'),
        err(now, 'Took all defects of today.', 'The level allows a few defects.'),
      ], 3),
    };
  }, 40),
  check(q) {
    const opps = grab(q, /handles ([\d,]+)/) * grab(q, /has (\d+) /);
    const goal = `Level ${grab(q, /level (\d)/)}`;
    const cap = readNumber(rowsOf(q).find((r) => r[0] === goal)?.[1]);
    let left = grab(q, /there are ([\d,]+) defects/);
    let gone = 0;
    while (left * MILLION > cap * opps) { left -= 1; gone += 1; }
    return gone;
  },
});

const OFFICES = ['Orders', 'Claims', 'Bills', 'Letters'] as const;
const compare = computedTextTemplate({
  id: 'K08.which-process-is-best',
  conceptId: 'c1',
  difficulty: 'complex',
  build: patient((rng: Rng) => {
    const names = rng.shuffle(OFFICES);
    const units = names.map(() => rng.pick([2_000, 4_000, 5_000, 8_000, 10_000]));
    const points = names.map(() => rng.pick([4, 5, 8, 10, 20, 25]));
    const bad = names.map(() => rng.int(8, 90) * 5);
    const per = names.map((_, i) => at(bad, i) / at(units, i));
    const rate = names.map((_, i) => tidy((at(per, i) * MILLION) / at(points, i)));
    const low = (xs: readonly number[]) => xs.indexOf(Math.min(...xs));
    const best = low(rate);
    const slips = [low(bad), low(per), low(points)];
    const sorted = [...rate].sort((a, b) => a - b);
    if (slips[0] === best || slips[1] === best || at(sorted, 1) < 1.1 * at(sorted, 0) || !whole(...rate) || new Set(points).size < 4 || new Set(bad).size < 4) return null;
    const why = (i: number) => i === slips[1] ? 'Compared defects for each unit.' : i === slips[0] ? 'Went for the fewest defects.' : i === slips[2] ? 'Went for the simplest work.' : 'Did not compare the rates.';
    const wrong = [slips[1] as number, slips[0], 0, 1, 2, 3].filter((i, k, xs): i is number => i !== undefined && i !== best && xs.indexOf(i) === k).slice(0, 3);
    return {
      text: `Four offices of ${pickFirm(rng)} count their defects. The work differs: a unit in one office has more points at which it can go wrong than a unit in another. Which office works best, if **defects per million opportunities** decide?`,
      tables: [table(['Office', 'Units', 'Points for each unit', 'Defects'], names.map((x, i) => [x, count(at(units, i)), String(at(points, i)), count(at(bad, i))]))],
      hints: ['Opportunities = units × points for each unit.'],
      working: names.map((x, i) => ({ title: x, text: `${count(at(bad, i))} ÷ (${count(at(units, i))} × ${at(points, i)}) × 10,00,000 = ${count(at(rate, i))}` })),
      explanation: `${at(names, best)}, with ${count(at(rate, best))} defects per million opportunities. For each unit it has ${toDecimals(at(per, best), 3)} defects, more than ${at(names, slips[1] as number)}, but each of its units has more points at which something can go wrong.`,
      correct: at(names, best),
      errors: wrong.map((i, k) => err(at(names, i), why(i), `It has ${count(at(rate, i))} defects per million opportunities.`, k === 0 ? true : undefined)),
    };
  }, 200),
  check(q) {
    return rowsOf(q).map((r) => [r[0] as string, readNumber(r[3]) / (readNumber(r[1]) * readNumber(r[2]))] as const).reduce((a, b) => (b[1] < a[1] ? b : a))[0];
  },
});

// ---------------------------------------------------------------- c2

const level = computedTextTemplate({
  id: 'K08.level-read-from-the-table',
  conceptId: 'c2',
  difficulty: 'medium',
  build: patient((rng: Rng) => {
    const w = rng.pick(WORK);
    const aim = rng.int(2, 5);
    const units = rng.pick([5_000, 10_000, 20_000, 25_000, 50_000]);
    const points = rng.pick(w.points);
    const [lo, hi] = [aim === 5 ? 60 : at(LEVELS, aim - 1)[1], at(LEVELS, aim - 2)[1]];
    const bad = Math.round((units * points * (lo + (hi - lo) * rng.pick([0.15, 0.3, 0.5, 0.75, 0.9]))) / MILLION);
    const rate = (bad * MILLION) / (units * points);
    if (bad < 4 || bad >= units * 1.5 || levelOf(rate) !== aim || !whole(rate)) return null;
    const perUnit = (bad * MILLION) / units;
    const naive = levelOf(perUnit);
    const near = LEVELS.reduce((a, [l, d]) => (Math.abs(d - rate) < Math.abs(a[1] - rate) ? [l, d] as [number, number] : a), [2, 308_538] as [number, number])[0];
    const key = naive >= 2 && naive !== aim ? naive : near !== aim ? near : aim === 5 ? 4 : aim + 1;
    const why = (l: number): [string, string] =>
      l === naive ? [`Divided by the ${w.unit} alone.`, `Each ${w.one} has ${points} opportunities.`]
        : l === near ? ['Took the level with the closest figure.', `The rate of ${count(rate)} is above its limit, so this level is not reached.`]
          : l > aim ? ['Read the table too favourably.', `This level allows only ${count(at(LEVELS, l - 2)[1])} per million.`]
            : ['Stopped too early in the table.', `The rate also keeps the limit of level ${aim}.`];
    return {
      text: `${pickFirm(rng)} handled ${count(units)} ${w.unit} in a month. Each ${w.one} has ${points} ${w.point}. There were ${count(bad)} defects. Which is the **highest level** of the table that the process reaches?`,
      tables: [levelSheet()],
      hints: ['Defects per million opportunities first. Then look for the last limit that is kept.'],
      working: [
        { title: 'Rate', text: `${count(bad)} ÷ (${count(units)} × ${points}) × 10,00,000 = ${count(rate)}` },
        { title: 'Table', text: `${count(rate)} is not above ${count(at(LEVELS, aim - 2)[1])}${aim < 5 ? `, but above ${count(at(LEVELS, aim - 1)[1])}` : ''}` },
      ],
      explanation: `Level ${aim}: ${count(rate)} defects per million opportunities. A level is reached only when its limit is kept.`,
      correct: `Level ${aim}`,
      errors: [2, 3, 4, 5].filter((l) => l !== aim).map((l) => err(`Level ${l}`, ...why(l), l === key ? true : undefined)),
    };
  }, 200),
  check(q) {
    const rate = (grab(q, /were ([\d,]+) defects/) * MILLION) / (grab(q, /handled ([\d,]+)/) * grab(q, /has (\d+) /));
    return rowsOf(q).filter((r) => rate <= readNumber(r[1])).at(-1)?.[0] ?? '';
  },
});

const PARTS = [
  { part: 'pins', what: 'length' }, { part: 'rings', what: 'inner width' }, { part: 'tubes', what: 'outer width' },
  { part: 'plates', what: 'thickness' }, { part: 'rods', what: 'length' }, { part: 'discs', what: 'thickness' },
] as const;
const MM: OptionFormat = { dp: 4, text: (n) => `${toDecimals(n, 4)} mm`, roundingNote: 'Figures in the options are rounded to four decimal places.' };
const spread = figureTemplate({
  id: 'K08.spread-that-the-limits-allow',
  conceptId: 'c2',
  difficulty: 'complex',
  format: MM,
  build: patient((rng: Rng) => {
    const p = rng.pick(PARTS);
    const target = rng.pick([20, 25, 30, 40, 50, 60]);
    const tol = rng.pick([0.12, 0.18, 0.24, 0.3, 0.36, 0.48]);
    const off = tidy(tol * rng.pick([0.15, 0.2, 0.25, 0.3, 0.4]) * rng.pick([1, -1]));
    const k = rng.pick([4, 5, 6]);
    const near = tidy(tol - Math.abs(off));
    const [lo, hi, mean] = [target - tol, target + tol, tidy(target + off)];
    const mm = (x: number) => toDecimals(x, 3);
    const answer = near / k;
    return {
      text: `The ${p.what} of ${p.part} must lie between ${mm(lo)} mm and ${mm(hi)} mm. The machine works at a mean of ${mm(mean)} mm, and its mean cannot be changed. The firm wants ${k} standard deviations to fit between the mean and the **nearest** limit. How large may the standard deviation be at most?`,
      hints: ['Which limit is nearer to the mean, and how far away is it?'],
      working: [
        { title: 'To the upper limit', text: `${mm(hi)} − ${mm(mean)} = ${mm(hi - mean)} mm` },
        { title: 'To the lower limit', text: `${mm(mean)} − ${mm(lo)} = ${mm(mean - lo)} mm` },
        { title: 'Largest standard deviation', text: `${mm(near)} ÷ ${k} = ${toDecimals(answer, 4)} mm` },
      ],
      explanation: `${toDecimals(answer, 4)} mm. If the mean stood in the middle, ${toDecimals(tol / k, 4)} mm would do. A mean that lies off centre must be paid for with less spread.`,
      answer,
      errors: keyed(rng, [
        err(tol / k, 'Acted as if the mean stood in the middle.', `It is ${mm(Math.abs(off))} mm away from it.`),
        err((tol + Math.abs(off)) / k, 'Measured to the far limit.', 'Defects arise first at the nearer one.'),
        err((2 * tol) / k, 'Spread the standard deviations over the whole width.', `They must fit on one side of the mean.`),
        err(near / (2 * k), 'Halved the distance once more.', `All ${k} standard deviations lie on this one side.`),
      ]),
    };
  }),
  check(q) {
    const [lo, hi, mean] = [...q.prompt.text.matchAll(/([\d.]+) mm/g)].map((m) => Number(m[1])) as [number, number, number];
    return Math.min(hi - mean, mean - lo) / grab(q, /wants (\d) standard/);
  },
});

// ---------------------------------------------------------------- c3

const LINES = [['Cutting', 'Bending', 'Welding', 'Painting'], ['Mixing', 'Filling', 'Sealing', 'Labelling'], ['Rolling', 'Pressing', 'Coating', 'Boxing'], ['Casting', 'Turning', 'Grinding', 'Packing'], ['Printing', 'Folding', 'Binding', 'Trimming']] as const;
const rolled = figureTemplate({
  id: 'K08.right-first-time-through-all-steps',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build: patient((rng: Rng) => {
    const names = rng.pick(LINES);
    const start = rng.pick([1_000, 2_000, 4_000]);
    let n = start;
    const rows = names.map((name) => {
      const into = n;
      const again = Math.round(into * rng.pick([0.02, 0.03, 0.04, 0.05, 0.06, 0.08]));
      const lost = Math.round(into * rng.pick([0, 0.01, 0.02, 0.03]));
      n = into - lost;
      return { name, into, first: into - again - lost, again, lost };
    });
    const y = rows.map((r) => r.first / r.into);
    const through = (xs: readonly number[]) => 100 * xs.reduce((a, b) => a * b, 1);
    const answer = through(y);
    const lost = rows.reduce((a, r) => a + r.lost, 0);
    if (lost === 0) return null;
    return {
      text: `The table shows how ${count(start)} units went through four steps. Units that were reworked went on as good ones. Scrapped units left the line. What share of units can be expected to pass **all four steps right the first time**?`,
      tables: [table(['Step', 'Came in', 'Right first time', 'Reworked', 'Scrapped'], rows.map((r) => [r.name, count(r.into), count(r.first), count(r.again), count(r.lost)]))],
      conventions: ['A unit that was reworked in one step is as likely as any other to be right in the next. Do not round before the last step.'],
      hints: ['For each step: right first time ÷ came in. What then for four steps in a row?'],
      working: [
        ...rows.map((r, i) => ({ title: r.name, text: `${count(r.first)} ÷ ${count(r.into)} = ${pc2(100 * at(y, i))}` })),
        { title: 'All four', text: `${y.map((v) => pc2(100 * v)).join(' × ')} = ${pc2(answer)}` },
      ],
      explanation: `${pc2(answer)}. The line reports ${count(n)} good units of ${count(start)}, that is ${pc2((100 * n) / start)}. The gap is the work of the “hidden factory”: rework that no final count shows.`,
      answer,
      errors: keyed(rng, [
        err((100 * n) / start, 'Set the final output against the units started.', 'This counts reworked units as if they had been right at once.'),
        err((100 * y.reduce((a, b) => a + b, 0)) / 4, 'Took the average of the steps.', 'A unit must pass all four, so the shares are multiplied.'),
        err(100 * Math.min(...y), 'Took the weakest step.', 'The other steps add defects of their own.'),
        err(100 * at(y, 3), 'Took the last step alone.', 'The three steps before it count as well.'),
        err(through(rows.map((r) => 1 - r.lost / r.into - (2 * r.again) / r.into)), 'Counted the reworked units twice.', 'They are missing among the units right first time already.'),
        err(100 - rows.reduce((a, r) => a + (100 * (r.again + 2 * r.lost)) / r.into, 0), 'Took off scrap twice.', 'Scrapped units are missing among the units right first time already.'),
      ], 3),
    };
  }),
  check: (q) => 100 * rowsOf(q).reduce((a, r) => (a * (readNumber(r[1]) - readNumber(r[3]) - readNumber(r[4]))) / readNumber(r[1]), 1),
});

const joined = figureTemplate({
  id: 'K08.saving-from-fewer-steps',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: patient((rng: Rng) => {
    const units = rng.pick([20_000, 30_000, 40_000, 50_000, 60_000, 80_000]);
    const [n, m] = [rng.int(4, 6), rng.int(2, 3)];
    const [p, q] = [rng.int(92, 97), rng.int(93, 98)];
    const r = rng.pick([50, 60, 80, 100, 120, 150]);
    const R = (x: number) => Math.round(x * 100) / 100;
    const [old, now] = [R(100 * (p / 100) ** n), R(100 * (q / 100) ** m)];
    const cost = rng.step(50_000, 4_00_000, 25_000);
    const save = (d: number) => tidy((units * d * r) / 100);
    const answer = save(now - old) - cost;
    if (answer < 40_000 || !whole(answer)) return null;
    return {
      text: `${pickFirm(rng)} makes ${count(units)} units a year in ${n} steps. In each step, ${p}% are right the first time. Units with a defect in any step are put right at the end of the line, for ${rupees(r)} each on average. A new layout with ${m} steps would have ${q}% right in each step and cost ${rupees(cost)} a year. How much would the firm save in a year?`,
      conventions: ['A defect in one step does not change the chance of a defect in the next. Round the share of units right in all steps to two decimals of a percent.'],
      hints: ['Share right in all steps = share of one step, multiplied by itself for each further step.'],
      working: [
        { title: 'Right in all steps, now', text: `${p}% to the power ${n} = ${pc2(old)}` },
        { title: 'Right in all steps, new layout', text: `${q}% to the power ${m} = ${pc2(now)}` },
        { title: 'Fewer units to be put right', text: `${count(units)} × (${pc2(now)} − ${pc2(old)}) = ${count(tidy((units * (now - old)) / 100))}` },
        { title: 'Saving', text: `${count(tidy((units * (now - old)) / 100))} × ${rupees(r)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. Fewer steps leave fewer chances for a defect. A unit must be right in each of them.`,
      answer,
      errors: keyed(rng, [
        err(save(now - old), 'Left out the yearly cost of the new layout.', `${rupees(cost)} must be paid each year.`),
        err(save(n * (100 - p) - m * (100 - q)) - cost, 'Added up the defects of the steps.', 'Units with two defects are counted twice in this way.'),
        err(save(now - p) - cost, 'Used a single step for the present line.', `A unit passes ${n} steps now.`),
        err(save(R(100 * (q / 100) ** n) - old) - cost, `Kept ${n} steps in the new layout.`, `It has only ${m}.`),
        err(save(now - R(100 * (p / 100) ** m)) - cost, `Took ${m} steps for the present line as well.`, `It has ${n}.`),
      ].filter((e) => e.value > 0 && whole(e.value)), 2),
    };
  }, 60),
  check(q) {
    const [r, cost] = amounts(q) as [number, number];
    const [p, s] = percents(q) as [number, number];
    const power = (x: number, k: number) => { let v = 1; for (let i = 0; i < k; i++) v *= x / 100; return Math.round(v * 10_000) / 10_000; };
    return tidy(grab(q, /makes ([\d,]+)/) * (power(s, grab(q, /layout with (\d) steps/)) - power(p, grab(q, /year in (\d) steps/))) * r - cost);
  },
});

// ---------------------------------------------------------------- c7

const JOBS = ['late deliveries', 'wrong bills', 'leaking seals', 'lost parcels', 'cracked glasses', 'crooked labels'] as const;
const worth: Template<McqQuestion> = {
  ...meta({ id: 'K08.first-year-of-a-project', conceptId: 'c7', difficulty: 'complex' }, 'mcq', 1),
  generate: withRetries(patient((rng: Rng): McqBody | null => {
    const job = rng.pick(JOBS);
    const opps = rng.pick([2, 3, 4, 5, 6, 8]) * MILLION;
    const [from, to] = [rng.step(3_000, 9_000, 500), rng.step(300, 1_500, 100)];
    const each = rng.pick([80, 100, 120, 150, 200, 250]);
    const real = rng.pick([50, 60, 70, 75, 80]);
    const months = rng.pick([6, 8, 9]);
    const [lead, other] = [rng.step(4, 12, 1) * 1_00_000, rng.step(1, 6, 1) * 50_000];
    const gone = (opps / MILLION) * (from - to);
    const year = gone * each;
    const answer = (year * real * months) / 1200 - lead - other;
    if (!whole(answer) || Math.abs(answer) < 50_000 || Math.abs(answer) > 3 * (lead + other)) return null;
    const errors = changeErrors(rng, answer, [
      err((year * months) / 12 - lead - other, 'Counted free hours as money.', `Only ${real}% of the cost of a defect is money that is no longer paid.`),
      err((year * real) / 100 - lead - other, 'Took a full year of savings.', `In the first year the gain lasts for ${months} months.`),
      err((year * real * months) / 1200 - other, 'Left out the substitute for the project leader.', 'Without the project, this pay would not fall due.'),
      err((year * real * months) / 1200 - lead, 'Left out tests and training.', 'They are paid for the project as well.'),
    ]);
    if (!errors) return null;
    return textMcq(rng, {
      prompt: rich(`${pickFirm(rng)} has ${count(opps)} opportunities a year for ${job}. A project is to cut them from ${count(from)} to ${count(to)} per million opportunities. Each costs ${rupees(each)}, of which ${real}% is money paid to others. The rest is time of people on fixed pay, who would have no other work.\n\nThe black belt’s old post is filled by a substitute, who is paid ${rupees(lead)} for the year. Tests and training cost ${rupees(other)}. The new way works in the last ${months} months of the year. How does the project change the **profit of this first year**?`),
      conventions: ['Opportunities are spread evenly over the year. Without the project, nothing would change.'],
      hints: ['Fewer defects in a year, then the months that count, then the part that is money.'],
      working: [
        { title: 'Fewer defects in a full year', text: `${count(opps)} × (${count(from)} − ${count(to)}) ÷ 10,00,000 = ${count(gone)}` },
        { title: 'Money saved in the first year', text: `${count(gone)} × ${rupees(each)} × ${real}% × ${months} ÷ 12 = ${rupees((year * real * months) / 1200)}` },
        { title: 'Less the cost of the project', text: `${rupees((year * real * months) / 1200)} − ${rupees(lead)} − ${rupees(other)}: ${riseFall(answer).toLowerCase()}` },
      ],
      explanation: `Profit ${riseFall(answer).toLowerCase()}. ${answer > 0 ? 'The project earns its cost in its first year.' : `If the gain is kept, a full year later would save ${rupees((year * real) / 100)} in money.`}`,
      correct: riseFall(answer),
      errors,
    });
  }, 40)),
  verify(q) {
    const [each, lead, other] = amounts(q) as [number, number, number];
    const saved = (grab(q, /has ([\d,]+) opp/) / MILLION) * (grab(q, /from ([\d,]+) to/) - grab(q, /from [\d,]+ to ([\d,]+)/)) * each * (at(percents(q), 0) / 100) * (grab(q, /last (\d+) months/) / 12);
    return q.options.length === 4 && q.errors.filter((e) => e.key === true).length === 1 && q.errors.every((e) => e.value !== q.answer) && answerText(q) === riseFall(tidy(saved - lead - other));
  },
};

export const figureTemplates: Template[] = [dpmo, fewer, compare, level, spread, rolled, joined, worth].map((t) => twoMarks(t as Template));
