/** D06 templates, second half: reading a plan of tasks (c4), a cloud of points and bubbles (c3), stacked parts (c2), crosstabs (c5), and honest scales (c6). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  COUNT, PERCENT_1, PLAIN_1, PLAIN_2, computedTextTemplate, count, err, exact, fact, figureTemplate, sceneTemplate, statementsTemplate, sum, tidy, twoMarks, val,
  type Fact, type Scene,
} from './D01.shared';

const cellsOf = (q: { prompt: { tables?: { rows: string[][] }[] } }) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/[^\d.]/g, ''))));

// ---------------------------------------------------------------- c4

const JOBS = [['Order the machine', 'Prepare the floor', 'Install the machine', 'Train the staff'], ['Choose the program', 'Clean the old data', 'Load the data', 'Test the system'], ['Draw the plan', 'Clear the site', 'Build the shed', 'Fit the cables']] as const;
const gantt = figureTemplate({
  id: 'D06.last-day-of-a-plan',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [a, b, c, d] = rng.pick(JOBS);
    const [da, db, dc, dd] = [rng.int(4, 12), rng.int(4, 12), rng.int(5, 14), rng.int(3, 9)];
    if (Math.abs(da - db) < 2) return null;
    const ready = Math.max(da, db);
    const all = rng.int(0, 1) === 1;
    const end = ready + dc + dd;
    return {
      text: 'A Gantt chart is to be drawn from this list. Tasks start as early as they can, and the first tasks start on day 1. On which day will the last task end?',
      tables: [table(['Task', 'Days needed', 'Can start when'], [[a, String(da), 'at once'], [b, String(db), 'at once'], [c, String(dc), `“${a}” and “${b}” are done`], [d, String(dd), `“${c}” is done`]])],
      hints: ['The first two tasks run side by side.', 'The third task waits for the longer of the two.'],
      working: [
        { title: 'First two tasks', text: `both begin on day 1; the longer one ends on day ${ready}` },
        { title: c, text: `day ${ready + 1} to day ${ready + dc}` },
        { title: d, text: `day ${ready + dc + 1} to day ${end}` },
      ],
      explanation: `The first two tasks overlap, so only the longer one counts: ${ready} + ${dc} + ${dd} = ${end}.`,
      answer: end,
      errors: [
        err(da + db + dc + dd, 'Put all tasks one after the other.', 'The first two run side by side.', all ? true : undefined),
        err(Math.min(da, db) + dc + dd, 'Took the shorter of the first two tasks.', 'The third task has to wait for both.', all ? undefined : true),
        err(da + db + Math.max(dc, dd), 'Let the wrong pair of tasks overlap.', 'The first two overlap, and the last two follow one after the other.'),
        err(ready + Math.max(dc, dd), 'Let the last two tasks run side by side.', 'The last one can start only when the third is done.'),
        err(ready + dc, 'Stopped after the third task.', 'One more task follows.'),
      ],
    };
  },
  check: (q) => { const [a, b, c, d] = cellsOf(q).map((r) => r[0]) as [number, number, number, number]; return Math.max(a, b) + c + d; },
});

// ---------------------------------------------------------------- c3

type Shape = 'up' | 'down' | 'none' | 'bend';
const SHAPES: Record<Shape, { label: string; why: string }> = {
  up: { label: 'The dots rise to the right', why: 'as the first figure grows, the second one grows too' },
  down: { label: 'The dots fall to the right', why: 'as the first figure grows, the second one gets smaller' },
  none: { label: 'The dots lie scattered, without a direction', why: 'high and low values of the second figure come up at every value of the first' },
  bend: { label: 'The dots rise at first and fall afterwards', why: 'the second figure is highest in the middle' },
};
const PAIRS = [['Price (₹)', 'Units sold'], ['Age of machine (years)', 'Repair hours'], ['Hours of training', 'Errors in a week'], ['Distance (km)', 'Days of delivery']] as const;
const cloud = computedTextTemplate({
  id: 'D06.what-a-scatter-plot-shows',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const s = rng.pick<Shape>(['up', 'down', 'none', 'bend']);
    const heads = rng.pick(PAIRS);
    const x0 = rng.int(2, 6);
    const gap = rng.int(2, 4);
    const xs = [0, 1, 2, 3, 4, 5, 6].map((i) => x0 + i * gap);
    const base = rng.int(20, 40);
    const k = rng.int(4, 7);
    const noise = () => rng.int(-2, 2);
    const flat = rng.pick([[3, -8, 9, -2, -9, 8, -1], [-7, 8, -3, 9, -8, 2, -2], [8, -9, 2, 7, -7, -3, 4]]);
    const ys = xs.map((_, i) => (s === 'up' ? base + k * i + noise() : s === 'down' ? base + k * (6 - i) + noise() : s === 'bend' ? base + k * (3 - Math.abs(i - 3)) * 2 + noise() : base + (flat[i] as number)));
    const order = rng.shuffle([0, 1, 2, 3, 4, 5, 6]);
    const near: Record<Shape, Shape> = { up: 'bend', down: 'up', none: 'up', bend: 'up' };
    const others = (Object.keys(SHAPES) as Shape[]).filter((t) => t !== s);
    return {
      text: 'Seven cases are drawn as dots in a scatter plot, with the first figure across and the second one up. What will the plot show?',
      tables: [table(['Case', ...heads], order.map((i, j) => [String.fromCharCode(65 + j), String(xs[i]), String(ys[i])]))],
      hints: ['Put the cases in order of the first figure, then follow the second.'],
      working: [{ title: 'In order of the first figure', text: xs.map((x, i) => `${x}: ${ys[i]}`).join('; ') }, { title: 'Reading', text: SHAPES[s].why }],
      explanation: `${SHAPES[s].label}: ${SHAPES[s].why}.`,
      correct: SHAPES[s].label,
      errors: others.map((t) => err(SHAPES[t].label, t === 'none' ? 'Overlooked the direction.' : 'Saw a direction that the dots do not have.', `In order of the first figure, the second one runs ${ys.join(', ')}.`, t === near[s] ? true : undefined)),
    };
  },
  check: (q) => {
    const pts = cellsOf(q).sort((a, b) => (a[0] as number) - (b[0] as number)).map((r) => r[1] as number);
    const ranks = (ys: number[]) => { const mean = sum(ys) / ys.length; const mid = (ys.length - 1) / 2; const top = sum(ys.map((y, i) => (i - mid) * (y - mean))); const down = Math.sqrt(sum(ys.map((_, i) => (i - mid) ** 2)) * sum(ys.map((y) => (y - mean) ** 2))); return top / down; };
    const r = ranks(pts);
    if (r > 0.85) return SHAPES.up.label;
    if (r < -0.85) return SHAPES.down.label;
    return ranks(pts.slice(0, 4)) > 0.85 && ranks(pts.slice(3)) < -0.85 ? SHAPES.bend.label : SHAPES.none.label;
  },
});

const bubble = figureTemplate({
  id: 'D06.radius-of-a-fair-bubble',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PLAIN_1,
  build(rng) {
    const r1 = rng.pick([4, 5, 6, 8, 10]);
    const k = rng.pick([1.5, 2, 2.5, 3, 4]);
    const small = rng.step(20, 80, 10);
    const big = small * (k * k);
    const r2 = r1 * k;
    if (!Number.isInteger(big)) return null;
    return {
      text: `In a bubble chart the area of each circle stands for profit. A profit of ₹ ${small} lakh is drawn with a radius of ${r1} mm. What must the radius be for a profit of ₹ ${count(big)} lakh?`,
      hints: ['How many times as large is the profit?', 'The area of a circle grows with the square of its radius.'],
      working: [
        { title: 'Profit', text: `${count(big)} ÷ ${small} = ${k * k} times` },
        { title: 'Radius', text: `√${k * k} = ${k} times` },
        { title: 'New radius', text: `${r1} × ${k} = ${toDecimals(r2, 1)} mm` },
      ],
      explanation: `The area has to be ${k * k} times as large, so the radius is only ${k} times as large: ${toDecimals(r2, 1)} mm.`,
      answer: r2,
      errors: [
        err(r1 * k * k, 'Made the radius as many times larger as the profit.', `The circle would then have ${tidy(k ** 4)} times the area.`, true),
        err((r1 * k * k) / 2, 'Halved the ratio in place of taking its root.', 'The root is needed, since the area goes with the square of the radius.'),
        err(r1 + k * k, 'Added the ratio to the radius.', 'The radius is multiplied by the root of the ratio.'),
        err(r1 + k, 'Added the root to the radius.', 'The radius is multiplied by it.'),
        err(r1 * k * 2, 'Mixed up radius and diameter.', 'The question gives a radius and asks for one.'),
        err(r1, 'Kept the radius.', 'A larger profit needs a larger circle.'),
      ],
    };
  },
  check: (q) => {
    const [a, r, b] = [...q.prompt.text.matchAll(/₹ ([\d,]+) lakh|radius of (\d+)/g)].map((m) => Number((m[1] ?? m[2] ?? '').replace(/,/g, ''))) as [number, number, number];
    return Math.sqrt((b / a) * r * r);
  },
});

// ---------------------------------------------------------------- c2

const PARTS = [['Home', 'Exports', 'Services'], ['Shops', 'Web', 'Dealers'], ['Cars', 'Trucks', 'Spares']] as const;
const stacked = figureTemplate({
  id: 'D06.part-of-a-stacked-bar',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const names = rng.pick(PARTS);
    const total = rng.pick([400, 500, 800, 1000]);
    const p = rng.shuffle([rng.step(20, 34, 2), rng.step(36, 48, 2)]);
    const parts = [(p[0] as number), (p[1] as number), 100 - (p[0] as number) - (p[1] as number)].map((x) => (x * total) / 100);
    if (!parts.every((x) => exact(x)) || new Set(parts).size < 3) return null;
    const i = rng.int(0, 2);
    const me = parts[i] as number;
    const [o1, o2] = [0, 1, 2].filter((j) => j !== i) as [number, number];
    const share = (me / total) * 100;
    return {
      text: `Sales of one year are shown as a bar with three parts. In a second chart all bars have the same length, 100%. How long is the part “${names[i]}” in the second chart?`,
      tables: [table(['Part', 'Sales (₹ lakh)'], names.map((n, j) => [n, count(parts[j] as number)]))],
      hints: ['What is the whole bar in ₹ lakh?'],
      working: [{ title: 'Whole bar', text: `${parts.map((x) => count(x)).join(' + ')} = ${count(total)}` }, { title: names[i] as string, text: `${count(me)} ÷ ${count(total)} = ${toDecimals(share, 1)}%` }],
      explanation: `“${names[i]}” makes up ${toDecimals(share, 1)}% of the sales. Bars of 100% show shares, and no longer show which year sold more.`,
      answer: share,
      errors: [
        err((me / (total - me)) * 100, 'Compared the part with the other two parts.', 'The whole bar includes the part itself.', true),
        err((me / (parts[o1] as number + me)) * 100, `Left “${names[o2]}” out of the whole.`, 'All three parts make up the bar.'),
        err((me / (parts[o2] as number + me)) * 100, `Left “${names[o1]}” out of the whole.`, 'All three parts make up the bar.'),
        err(100 / 3, 'Took the three parts for equal.', 'Each part has a length of its own.'),
        err(100 - share, 'Gave the length of the other two parts.', `The question asks for “${names[i]}”.`),
        err(((parts[o1] as number) / total) * 100, `Gave the part “${names[o1]}”.`, `The question asks for “${names[i]}”.`),
      ],
    };
  },
  check: (q) => { const n = /the part “(.+?)”/.exec(q.prompt.text)?.[1] as string; return (val(q, n) / sum(cellsOf(q).map((r) => r[0] as number))) * 100; },
});

// ---------------------------------------------------------------- c5

const share = figureTemplate({
  id: 'D06.share-read-from-a-crosstab',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const rows = ['North', 'South', 'West'] as const;
    const cols = ['Cash', 'Card', 'Credit'] as const;
    const [i, j] = [rng.int(0, 2), rng.int(0, 2)];
    // The row asked for gets a round share, so that few tables have to be thrown away.
    const whole = rng.step(200, 400, 20);
    const part = (whole * rng.step(20, 60, 5)) / 100;
    const first = Math.round(((whole - part) * rng.step(30, 70, 5)) / 100);
    const row = [first, whole - part - first];
    row.splice(j, 0, part);
    const g = rows.map((_, x) => (x === i ? row : cols.map(() => rng.int(20, 180))));
    const at = (r: number, c: number) => (g[r] as number[])[c] as number;
    const rowTotal = sum(g[i] as number[]);
    const colTotal = sum(g.map((r) => r[j] as number));
    const all = sum(g.map((r) => sum(r)));
    const ans = (at(i, j) / rowTotal) * 100;
    if (!exact(ans, 1) || rowTotal === colTotal) return null;
    return {
      text: `A crosstab shows the number of bills by region and by way of payment. What percentage of the bills of ${rows[i]} was paid by ${(cols[j] as string).toLowerCase()}?`.replace('by cash', 'in cash').replace('by credit', 'on credit'),
      tables: [table(['Region', ...cols, 'Total'], [...rows.map((r, x) => [r, ...(g[x] as number[]).map((n) => count(n)), count(sum(g[x] as number[]))]), ['Total', ...cols.map((_, y) => count(sum(g.map((r) => r[y] as number)))), count(all)]])],
      hints: [`Which figure stands for all bills of ${rows[i]}?`],
      working: [{ title: 'From the table', text: `${rows[i]}, ${cols[j]}: ${count(at(i, j))}. All bills of ${rows[i]}: ${count(rowTotal)}` }, { title: 'Share', text: `${count(at(i, j))} ÷ ${count(rowTotal)} = ${toDecimals(ans, 1)}%` }],
      explanation: `The question is about the bills of ${rows[i]}, so the total of that row is the whole: ${toDecimals(ans, 1)}%.`,
      answer: ans,
      errors: [
        err((at(i, j) / colTotal) * 100, 'Divided by the total of the column.', `That tells which part of all such bills came from ${rows[i]}.`, true),
        err((at(i, j) / all) * 100, 'Divided by all bills of the firm.', `The question is about the bills of ${rows[i]} only.`),
        err((colTotal / all) * 100, 'Gave the share for the whole firm.', `The question is about ${rows[i]}.`),
        err((rowTotal / all) * 100, `Gave the share of ${rows[i]} in all bills.`, 'It says nothing about the way of payment.'),
        err(100 - ans, 'Gave the share paid in other ways.', 'The question asks for one way of payment.'),
      ],
    };
  },
  check: (q) => {
    const m = /bills of (\w+) was paid (?:in|by|on) (\w+)\?/.exec(q.prompt.text);
    const c = ['cash', 'card', 'credit'].indexOf(m?.[2] ?? '') + 1;
    return (val(q, m?.[1] ?? '', c) * 100) / sum([1, 2, 3].map((k) => val(q, m?.[1] ?? '', k)));
  },
});

const HOUSES = [['Shop A', 'Shop B', 'Shop C'], ['Plant 1', 'Plant 2', 'Plant 3'], ['Team P', 'Team Q', 'Team R']] as const;
const WHAT = [['bills', 'bills with an error'], ['parts made', 'parts refused'], ['calls taken', 'complaints']] as const;
const rate = computedTextTemplate({
  id: 'D06.which-row-has-the-highest-rate',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const names = rng.pick(HOUSES);
    const [all, bad] = rng.pick(WHAT);
    const big = rng.step(1600, 2800, 200);
    const mid = rng.step(800, 1400, 200);
    const low = rng.step(200, 600, 100);
    const [p1, p2, p3] = [rng.pick([2, 3]), rng.pick([1, 1.5]), rng.pick([5, 6, 7])];
    const [pm, pl] = rng.shuffle([p2, p3]) as [number, number];
    const rows = rng.shuffle([{ n: big, p: p1 }, { n: mid, p: pm }, { n: low, p: pl }]).map((r, i) => ({ ...r, name: names[i] as string, b: (r.n * r.p) / 100 }));
    const top = rows.reduce((a, r) => (r.p > a.p ? r : a));
    const most = rows.reduce((a, r) => (r.b > a.b ? r : a));
    const last = rows.find((r) => r !== top && r !== most);
    if (top === most || top.b >= most.b * 0.9 || last === undefined || rows.some((r) => !exact(r.b))) return null;
    return {
      text: `A table shows ${all} and ${bad}. Where is the rate of ${bad} the highest?`,
      tables: [table(['Unit', `Number of ${all}`, `Number of ${bad}`], rows.map((r) => [r.name, count(r.n), count(r.b)]))],
      hints: ['Compare rates, not numbers.'],
      working: rows.map((r) => ({ title: r.name, text: `${count(r.b)} ÷ ${count(r.n)} = ${r.p}%` })),
      explanation: `${top.name} has the highest rate, ${top.p}%, although ${most.name} has the largest number. A chart of the numbers alone would point to the wrong place.`,
      correct: top.name,
      errors: [
        err(most.name, 'Went by the largest number.', `${most.name} also has the most ${all}. Its rate is ${most.p}%.`, true),
        err(last.name, 'Did not work out the rates.', `The rate of ${last.name} is ${last.p}%.`),
        err('All three have the same rate', 'Took similar numbers for equal rates.', `The rates are ${rows.map((r) => `${r.p}%`).join(', ')}.`),
      ],
    };
  },
  check: (q) => { const rs = (q.prompt.tables?.[0]?.rows ?? []).map((r, i) => ({ n: r[0] as string, x: (cellsOf(q)[i]?.[1] ?? 0) / (cellsOf(q)[i]?.[0] ?? 1) })); return rs.reduce((a, r) => (r.x > a.x ? r : a)).n; },
});

// ---------------------------------------------------------------- c6

const axis = figureTemplate({
  id: 'D06.how-many-times-as-long',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PLAIN_2,
  build(rng) {
    const start = rng.step(40, 180, 10);
    const a = start + rng.pick([4, 5, 8, 10]);
    const b = a + rng.int(5, 24);
    const seen = (b - start) / (a - start);
    if (!exact(seen, 2) || seen < 1.5 || seen > 5) return null;
    return {
      text: `Sales were ₹ ${a} lakh last year and ₹ ${b} lakh this year. A bar chart shows both, but its axis begins at ₹ ${start} lakh and not at zero. How many times as long as the bar of last year is the bar of this year?`,
      hints: ['How much of each bar can be seen above the start of the axis?'],
      working: [
        { title: 'Bar of last year', text: `${a} - ${start} = ${a - start}` },
        { title: 'Bar of this year', text: `${b} - ${start} = ${b - start}` },
        { title: 'Lengths compared', text: `${b - start} ÷ ${a - start} = ${toDecimals(seen, 2)}` },
      ],
      explanation: `The bar is ${toDecimals(seen, 2)} times as long, while sales are only ${toDecimals(b / a, 2)} times as high. Bars should begin at zero, since the eye compares their lengths.`,
      answer: seen,
      errors: [
        err(b / a, 'Compared the sales and not the bars.', 'This would be the length only if the axis began at zero.', true),
        err((b - start) / (a - start) - 1, 'Gave the part by which the bar is longer.', 'The question asks how many times as long it is.'),
        err((b - a) / (a - start), 'Set the growth against the short bar.', 'The whole visible bar of this year counts.'),
        err((b + start) / (a + start), 'Added the start of the axis.', 'The part below the start is cut off, so it is taken away.'),
        err((b - start) / (a - start) + 1, 'Counted the first bar once more.', 'The ratio of the two lengths is the answer.'),
      ],
    };
  },
  check: (q) => { const [a, b, s] = [...q.prompt.text.matchAll(/₹ (\d+) lakh/g)].map((m) => Number(m[1])) as [number, number, number]; return 1 + (b - a) / (a - s); },
});

const index = figureTemplate({
  id: 'D06.lines-that-start-at-100',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PLAIN_1,
  build(rng) {
    const [a0, b0] = [rng.step(200, 900, 50), rng.step(20, 90, 5)];
    const [ia, ib] = [rng.step(104, 130, 2), rng.step(136, 190, 2)];
    const [a1, b1] = [(a0 * ia) / 100, (b0 * ib) / 100];
    if (!exact(a1) || !exact(b1, 1)) return null;
    const who = rng.pick(['large', 'small'] as const);
    const [x0, x1, y0, y1, ans, other] = who === 'small' ? [b0, b1, a0, a1, ib, ia] : [a0, a1, b0, b1, ia, ib];
    return {
      text: `Sales of a large and a small division are to be shown in one line chart. So that growth can be compared, both lines start at 100 in 2023. Where does the line of the ${who} division stand in 2026?`,
      tables: [table(['Division', '2023 (₹ lakh)', '2026 (₹ lakh)'], [['Large', count(a0), count(a1)], ['Small', String(b0), String(tidy(b1))]])],
      hints: ['100 stands for the sales of that division in 2023.'],
      working: [{ title: 'Index for 2026', text: `${tidy(x1)} ÷ ${x0} × 100 = ${toDecimals(ans, 1)}` }],
      explanation: `The ${who} division stands at ${toDecimals(ans, 1)}, and the other one at ${toDecimals(other, 1)}. The lines show growth, and no longer show which division is larger.`,
      answer: ans,
      errors: [
        err(ans - 100, 'Gave the growth and not the level.', 'The line starts at 100, so the growth is added to it.', true),
        err(other, 'Took the other division.', `The question asks for the ${who} one.`),
        err((x1 / (x0 + y0)) * 100, 'Divided by the sales of both divisions.', 'Each line is measured on its own first year.'),
        err(100 + (x1 - x0), 'Added the rise in ₹ lakh to 100.', 'The index grows by the rise in per cent.'),
        err((x0 / x1) * 100, 'Turned the fraction round.', 'The later year goes above, and the first year below.'),
        err(100 + ans, 'Added the whole index to 100.', 'The index already contains the 100 of the first year.'),
        err((x1 / (x1 + y1)) * 100, 'Gave the share in the sales of 2026.', 'A share is not an index of growth.'),
      ],
    };
  },
  check: (q) => { const w = /line of the (large|small)/.exec(q.prompt.text)?.[1] === 'large' ? 'Large' : 'Small'; return (val(q, w, 2) * 100) / val(q, w, 1); },
});

const TRICK: Scene[] = [
  {
    stem: 'A bar chart shows the market shares 49% and 51%. The axis runs from 48% to 52%. What impression does it give?',
    correct: 'That one firm is three times as large as the other',
    wrong: [
      err('That the two firms are of nearly the same size', 'Read the figures and not the bars.', 'The figures say so, but the bars are 1 and 3 units long.', true),
      err('That both firms hold less than half of the market', 'Misread the axis.', '51% is more than half.'),
      err('That the two firms are shrinking from year to year', 'Saw a course over time.', 'There is only one point of time.'),
    ],
    why: 'Above 48 the bars are 1 and 3 units long. The eye compares lengths, so a gap of 2 points looks huge.',
  },
  {
    stem: 'To show that sales have doubled, an artist draws a money bag twice as high and twice as wide. What is wrong?',
    correct: 'The bag has four times the area, so the growth looks too large',
    wrong: [
      err('Nothing, since twice as high means twice as much', 'Looked at the height alone.', 'The eye sees the whole area.', true),
      err('The bag has the same area, so the growth looks too small', 'Miscalculated the area.', '2 × 2 = 4 times.'),
      err('Pictures of money are not allowed in any report', 'Made up a rule.', 'The trouble is the size, not the subject.'),
    ],
    why: 'Doubling both height and width makes the area four times as large.',
  },
  {
    stem: 'A line chart of costs has two axes: costs on the left from 0 to 100, and profit on the right from 40 to 44. The two lines run side by side. What should the reader do?',
    correct: 'Read each line on its own axis before comparing them',
    wrong: [
      err('Conclude that costs and profit are equally large', 'Compared the heights of two scales.', 'The same height means 50 on one axis and 42 on the other.', true),
      err('Conclude that profit moves as much as costs do', 'Took equal slopes for equal changes.', 'A step on the right axis is worth 25 times less.'),
      err('Ignore the profit, since it stands on the right', 'Threw away a line.', 'Its place does not make it less true.'),
    ],
    why: 'With two axes the maker can lay the lines wherever wanted. Their heights and slopes cannot be compared.',
  },
  {
    stem: 'A chart shows the total number of customers ever won, which rises every month. The number won in each month has been falling for a year. Why does the chart mislead?',
    correct: 'A running total can never fall, so it hides the decline',
    wrong: [
      err('A running total is a sum that is always calculated wrongly', 'Doubted the sum.', 'The sum can be right and still hide what matters.', true),
      err('Customers should be shown in rupees', 'Changed the unit.', 'The unit is not the trouble.'),
      err('It does not mislead, since the line is rising', 'Let the rising line persuade.', 'The line rises more and more slowly, which few readers notice.'),
    ],
    why: 'New customers add to the total even when fewer come each month. A chart of each month’s number shows the decline.',
  },
  {
    stem: 'A bar chart compares sales of 2023, 2024, 2025 and “2026”. The last bar covers January to September only, which is said nowhere. What is the reader likely to believe?',
    correct: 'That sales fell in 2026, which nobody can know yet',
    wrong: [
      err('That 2026 was the best year of the four', 'Expected the bar to be taller.', 'Nine months make a shorter bar.', true),
      err('That each of the four bars covers the same nine months', 'Assumed the best.', 'Nothing on the chart says so.'),
      err('That sales were not recorded after September', 'Guessed at a reason.', 'The reader does not even learn that months are missing.'),
    ],
    why: 'A bar for nine months beside bars for twelve looks like a fall. The label should say it, or all bars should cover nine months.',
  },
  {
    stem: 'A line chart of a share price begins at ₹ 900 and not at zero. The price moved between ₹ 940 and ₹ 1,020. Is this wrong?',
    correct: 'Not in itself: a line shows movement, if the axis is marked clearly',
    wrong: [
      err('Yes, since the axis of every chart has to begin at zero, without exception', 'Took the rule for bars as a rule for all.', 'Bars are compared by their length. A line is read by its movement.', true),
      err('Yes, since share prices may be shown in tables only, and not in charts', 'Made up a rule.', 'Lines are the usual way to show them.'),
      err('No, and the axis need not be marked, since readers know the price', 'Went too far.', 'Without marks nobody can tell a large movement from a small one.'),
    ],
    why: 'From zero, the movement would be a flat line. The start of the axis has to be seen, so that nobody takes 8% for a jump.',
  },
  {
    stem: 'A three-dimensional pie is tilted. The slice in front stands for 20%, the one at the back for 22%. Which looks larger, and why?',
    correct: 'The front one, since the tilt makes it look larger',
    wrong: [
      err('The back one, since 22% is more than 20%', 'Went by the figures.', 'In a tilted picture the front slice covers more of the paper.', true),
      err('Both alike, since a tilt changes nothing', 'Overlooked the drawing.', 'The back is pressed together, and the front shows its rim as well.'),
      err('Neither can be seen, since a tilted pie has no slices', 'Misread the drawing.', 'Both slices can be seen, but not compared.'),
    ],
    why: 'Depth adds nothing to the data and bends the areas. A flat pie, or better bars, would show 22 against 20.',
  },
  {
    stem: 'Two maps of late payments use different colours: on the first, dark means many; on the second, dark means few. They stand side by side in one report. What is the main fault?',
    correct: 'One style is broken, so readers will take good for bad',
    wrong: [
      err('Maps may not be used for payments', 'Doubted the kind of chart.', 'If regions matter, a map is a fair choice.', true),
      err('Dark colours are harder to print', 'Thought of the printer.', 'The print is not what misleads.'),
      err('Two maps are one too many for a report of this kind', 'Counted the maps.', 'Two maps can be compared well, if they speak the same language.'),
    ],
    why: 'A reader learns the meaning of a colour once. If it changes on the same page, the reading goes wrong.',
  },
];
const trick = sceneTemplate({ id: 'D06.how-does-the-chart-mislead', conceptId: 'c6', difficulty: 'complex', scenes: TRICK, hints: ['Compare what the eye sees with what the figures say.'] });

const SCALES: Fact[] = [
  fact('The axis of a bar chart should begin at zero.', 'The axis of a bar chart may begin anywhere, since the figures are printed beside it.', 'The eye compares the lengths of the bars, and a cut axis changes them.'),
  fact('A picture that is twice as high and twice as wide has four times the area.', 'A picture that is twice as high and twice as wide has twice the area.', 'Area is height times width.'),
  fact('Lines that both start at 100 compare growth, not size.', 'Lines that both start at 100 show which firm is larger.', 'Both start at 100, whatever their size in rupees.'),
  fact('Bars of 100% compare shares and hide the totals.', 'Bars of 100% show which year had the larger total.', 'All of them have the same length.'),
  fact('Prices of 2016 and 2026 should be made comparable before sales in rupees are compared.', 'Sales in rupees of 2016 and 2026 can be compared as they stand, whatever happened to prices.', 'A part of the rise may come from prices alone.'),
  fact('The start and the end of the period shown can change the message of a chart.', 'The period shown has no effect on the message of a chart.', 'Begin in a bad year, and nearly any later year looks good.'),
];
const scaleMix = statementsTemplate({ id: 'D06.statements-on-honest-scales', conceptId: 'c6', difficulty: 'complex', about: 'the scales of charts', facts: SCALES, hints: ['Lengths, areas, growth, shares: what does the eye compare?'] });

export const readTemplates: Template[] = [gantt, cloud, bubble, stacked, share, rate, axis, index, trick, scaleMix].map((t) => twoMarks(t as Template) as Template);
