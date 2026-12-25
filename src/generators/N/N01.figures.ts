/**
 * N01 figure templates: shares and ratios as limits, equations that take a variable out (stock over months, freight
 * from two depots), mixed limits, plans that tie, limits that idle or clash, and plans in whole units.
 * Each `check` works the answer again from the printed question.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { bestPlan, corners, type Limit, type Point } from '@/engine/operations/linear';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, count, err, grab, percents, pickFirm, rupees } from '../C/costing.shared';
import {
  at, cap, cellAt, drawPromise, figure, gcd, ge, le, limitText, limitsIn, modelText, pairLimit, pickPair, pointText, sumText, term, twoMarks, whole, wholeOnly,
  wholePlans, worded, worthAt, worthText, worthsIn,
} from './N01.shared';

const PLAN = 'A plan is written (x, y).';
const ANY = 'Quantities may take any value from nil upwards.';

// ---------------------------------------------------------------- c2: shares and ratios

const MELTS = [
  { act: 'melts', of: 'scrap', what: 'melt', good: 'copper', bad: 'tin' },
  { act: 'blends', of: 'tea', what: 'blend', good: 'young leaf', bad: 'stalk' },
  { act: 'blends', of: 'coal', what: 'blend', good: 'carbon', bad: 'ash' },
  { act: 'blends', of: 'cotton', what: 'blend', good: 'long fibre', bad: 'waste' },
  { act: 'mixes', of: 'ore', what: 'mix', good: 'iron', bad: 'silica' },
] as const;

/** '1 point', '3 points' */
const many = (n: number, one: string): string => `${count(n)} ${one}${n === 1 ? '' : 's'}`;
/** 'x', '4x', '(300 − x)', '4(300 − x)' */
const times = (k: number, bracket: string): string => `${k === 1 ? '' : k}${bracket}`;

const blendShare = worded({
  id: 'N01.blend-share-as-a-limit',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const s = rng.pick(MELTS);
    const least = rng.bool();
    const unit = rng.pick([1, 5]);
    const p = unit * rng.int(4, 8);
    const [far, near] = [unit * rng.int(1, 6), unit * rng.int(1, 3)];
    const [a, b] = [p + far, p - near];
    if (far === near || b <= 0) return null;
    const sign = least ? '≥' : '≤';
    const other = least ? '≤' : '≥';
    const right = pairLimit(far, sign, near);
    const part = least ? s.good : s.bad;
    return {
      text: `${pickFirm(rng)} ${s.act} x kg of ${s.of} of grade P with y kg of grade Q. Grade P holds ${a}% ${part} and grade Q ${b}%. The ${s.what} must hold ${least ? 'at least' : 'at most'} ${p}% ${part}. Its total weight is not fixed.\n\nWhich line says this?`,
      hints: [`How far does each grade lie from ${p}%?`, `The ${part} in x and y must be ${least ? 'at least' : 'at most'} ${p}% of (x + y).`],
      working: [
        { title: 'As it is said', text: `${a}x + ${term(b, 'y')} ${sign} ${p}(x + y)` },
        { title: 'Bring together', text: `(${a} − ${p})x ${sign} (${p} − ${b})y, so ${term(far, 'x')} ${sign} ${term(near, 'y')}` },
        ...(gcd(far, near) === 1 ? [] : [{ title: 'Shorten', text: right }]),
      ],
      explanation: `${right}. Grade P lies ${many(far, 'point')} above the limit, and grade Q lies ${near} below it. ${least ? 'P must make up for Q.' : 'Q must make up for P.'}`,
      correct: right,
      errors: [
        err(pairLimit(near, sign, far), 'Put the distances on the wrong sides.', `Grade P lies ${many(far, 'point')} above ${p}%, so ${far} belongs to x and ${near} to y.`, true),
        err(pairLimit(far, other, near), 'Turned the sign round.', `More of grade ${least ? 'P helps' : 'P hurts'}, so x ${least ? 'needs a floor' : 'needs a ceiling'}.`),
        err(pairLimit(a, sign, b), 'Compared the contents and left the limit out.', `The ${p}% must appear. What counts is the distance of each grade from it.`),
        err(`${a}x + ${term(b, 'y')} ${sign} ${p}`, 'Took one kg for the whole weight.', `The ${s.what} weighs x + y kg, so the right side is ${p}(x + y).`),
      ],
    };
  },
  check(q) {
    const [a = NaN, b = NaN, p = NaN] = percents(q);
    return pairLimit(a - p, /at least/.test(q.prompt.text) ? '≥' : '≤', p - b);
  },
});

/** `least`: at least p of x for every q of y. Otherwise: at most q of y for every p of x. Both say q·x ≥ p·y. */
const RATIOS = [
  { x: 'trained nurses', y: 'helpers' },
  { x: 'tonnes of clay', y: 'tonnes of sand' },
  { x: 'local buses', y: 'express buses' },
  { x: 'lakh rupees of deposits', y: 'lakh rupees of shares' },
  { x: 'senior auditors', y: 'trainees' },
  { x: 'hectares of pulses', y: 'hectares of wheat' },
  { x: 'packets of tea', y: 'packets of coffee' },
] as const;
const ratio = worded({
  id: 'N01.ratio-as-a-limit',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const s = rng.pick(RATIOS);
    const [p, q] = rng.pick([[2, 3], [2, 5], [3, 2], [3, 4], [3, 5], [4, 3], [5, 2], [5, 3], [4, 5], [5, 4]] as const);
    const least = rng.bool();
    const rule = least ? `There must be at least ${p} ${s.x} for every ${q} ${s.y}.` : `There may be at most ${q} ${s.y} for every ${p} ${s.x}.`;
    const right = `${q}x ≥ ${p}y`;
    return {
      text: `A plan has x ${s.x} and y ${s.y}. ${rule}\n\nWhich line says this?`,
      hints: [`Try the plan with exactly ${p} ${s.x} and ${q} ${s.y}. Both sides must then be equal.`],
      working: [
        { title: 'As a share', text: `x ÷ y must be ${p}/${q} or more` },
        { title: 'Multiply crosswise', text: right },
        { title: 'Test', text: `x = ${p}, y = ${q}: ${p * q} on both sides. With one more of x the line still holds.` },
      ],
      explanation: `${right}. The figures change places: ${q} goes to x and ${p} to y.`,
      correct: right,
      errors: [
        err(`${p}x ≥ ${q}y`, 'Left each figure with its own variable.', `With x = ${p} and y = ${q} this gives ${p * p} and ${q * q}, which are not equal.`, true),
        err(`${q}x ≤ ${p}y`, 'Turned the sign round.', `More of x is always allowed. x stands on the larger side.`),
        err(`x + y ≥ ${p + q}`, 'Added the two figures up.', 'A ratio says nothing about the total.'),
        err(`x ≥ ${p} and y ≤ ${q}`, 'Took the ratio for two fixed numbers.', 'The rule must hold for a plan of any size.'),
      ],
    };
  },
  check(q) {
    const [, a, b] = /at (?:least|most) (\d+) .+? for every (\d+) /.exec(q.prompt.text) ?? [];
    return /at least/.test(q.prompt.text) ? `${b}x ≥ ${a}y` : `${a}x ≥ ${b}y`;
  },
});

const cheapGrade = figure({
  id: 'N01.most-of-the-cheap-grade',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const s = rng.pick(MELTS);
    const [a, b] = [rng.step(30, 80, 5), rng.step(5, 40, 5)];
    const p = rng.step(15, 70, 5);
    const T = rng.step(200, 2000, 100);
    if (!(a > p && p > b)) return null;
    const most = (T * (a - p)) / (a - b);
    if (!whole(most) || most === T / 2) return null;
    return {
      text: `${pickFirm(rng)} needs exactly ${count(T)} kg of a ${s.what} with at least ${p}% ${s.good}. Grade P holds ${a}% ${s.good} and grade Q ${b}%. Grade Q is cheaper. How many kg of grade Q can the ${s.what} hold at most?`,
      hints: ['Let y be the kg of Q. Then the kg of P are the rest.', `Write the ${s.good} in both grades, and set it against ${p}% of the whole.`],
      working: [
        { title: 'Equation', text: `x + y = ${count(T)}, so x = ${count(T)} − y` },
        { title: `${cap(s.good)}`, text: `${a}(${count(T)} − y) + ${b}y ≥ ${p} × ${count(T)}` },
        { title: 'Solve', text: `${a - b}y ≤ ${a - p} × ${count(T)}, so y ≤ ${count(most)}` },
      ],
      explanation: `${count(most)} kg of Q with ${count(T - most)} kg of P. The equation has taken one variable out, and one limit is left for y.`,
      answer: most,
      errors: [
        err(T - most, 'Gave the kg of the dear grade.', `That is the least of grade P. The question asks for grade Q.`, true),
        ...wholeOnly([
          err((T * p) / 100, `Gave the ${s.good} that is needed.`, `${p}% of the weight is ${s.good}, not grade Q.`),
          err((T * (100 - p)) / 100, `Took all that is not ${s.good} for grade Q.`, 'Both grades hold other matter too.'),
          err((T * (a - p)) / a, 'Treated grade Q as if it held nothing of value.', `Grade Q holds ${b}%, so more of it can go in.`),
          err((T * b) / a, 'Set the two contents against each other.', `The limit of ${p}% must appear in the working.`),
          err((T * b) / (a + b), 'Shared the weight by content.', `The limit of ${p}% must appear in the working.`),
        ]),
      ],
    };
  },
  check(q) {
    const [p = NaN, a = NaN, b = NaN] = percents(q);
    const T = grab(q, /exactly ([\d,]+) kg/);
    // The line of the total meets the line of the content.
    return (p * T - a * T) / (b - a);
  },
});

// ---------------------------------------------------------------- c3: equations that take a variable out

const stock = worded({
  id: 'N01.stock-at-the-end',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const [s0, d1, d2, s2] = [rng.step(20, 90, 10), rng.step(150, 400, 10), rng.step(150, 400, 10), rng.step(20, 90, 10)];
    const right = d1 + d2 + s2 - s0;
    const [first, second] = rng.pick([['April', 'May'], ['July', 'August'], ['October', 'November'], ['January', 'February']] as const);
    if (s0 === s2) return null;
    const goods = pickPair(rng).x;
    return {
      text: `${pickFirm(rng)} makes x ${goods} in ${first} and y in ${second}. It holds ${s0} at the start of ${first}. It must sell ${count(d1)} in ${first} and ${count(d2)} in ${second}. At the end of ${second}, at least ${s2} must be left.\n\nWhich line states the need at the end of ${second}?`,
      conventions: ['Goods made in a month can be sold in the same month or later.'],
      hints: ['Stock at the end = stock at the start + everything made − everything sold.'],
      working: [
        { title: `Stock at the end of ${second}`, text: `${s0} + x + y − ${count(d1)} − ${count(d2)}` },
        { title: 'Must be at least', text: `${s0} + x + y − ${count(d1 + d2)} ≥ ${s2}` },
        { title: 'Bring together', text: `x + y ≥ ${count(right)}` },
      ],
      explanation: `x + y ≥ ${count(right)}. A limit on stock adds up all months so far, because what is left of ${first} serves ${second} too.`,
      correct: `x + y ≥ ${count(right)}`,
      errors: [
        err(`y ≥ ${count(d2 + s2)}`, `Looked at ${second} alone.`, `What is left from ${first} can be sold in ${second}. So x belongs into the line.`, true),
        err(`x + y ≥ ${count(right - s2)}`, 'Left out the stock that must remain.', `After all sales, ${s2} must still be there.`),
        err(`x + y ≥ ${count(right + 2 * s0)}`, 'Added the stock at the start to the need.', `These ${s0} are there already, so fewer must be made.`),
        err(`x + y ≥ ${count(right + s0)}`, 'Forgot the stock at the start.', `${s0} are there already, so fewer must be made.`),
      ],
    };
  },
  check(q) {
    const n = (re: RegExp) => grab(q, re);
    return `x + y ≥ ${count(n(/sell ([\d,]+) in/) + n(/and ([\d,]+) in \w+\. At/) + n(/at least (\d+) must/) - n(/It holds (\d+) at/))}`;
  },
});

const twoMonths = figure({
  id: 'N01.two-month-plan',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const K = rng.step(300, 600, 50);
    const d1 = rng.step(150, 400, 10);
    const d2 = rng.step(250, 700, 10);
    const c1 = rng.step(40, 90, 5);
    const c2 = c1 + rng.step(-5, 20, 5);
    const h = rng.int(2, 12);
    const D = d1 + d2;
    if (d1 >= K || D > 2 * K - 20 || c1 + h === c2) return null;
    const [low, high] = [Math.max(d1, D - K), Math.min(K, D)];
    const cost = (x: number) => c1 * x + c2 * (D - x) + h * (x - d1);
    const early = c1 + h < c2;
    const x = early ? high : low;
    const other = early ? low : high;
    // The later month must be beyond its ceiling, or the early month cheaper: otherwise nothing has to be planned.
    if (low === high || (!early && d2 <= K)) return null;
    const goods = pickPair(rng).x;
    const rows = [['Units to be sold', count(d1), count(d2)], ['Most that can be made', count(K), count(K)], ['Cost of making a unit', rupees(c1), rupees(c2)]];
    return {
      text: `${pickFirm(rng)} plans two months for ${goods}. The table shows the figures. A unit that is made in month 1 and sold in month 2 costs ${rupees(h)} more, for storage. What is the lowest total cost, in rupees, of making and storing?`,
      tables: [table(['Item', 'Month 1', 'Month 2'], rows)],
      conventions: ['There is no stock at the start, and none is to be left at the end.', 'All demand must be met in its own month.'],
      hints: ['Let x be the units made in month 1. How many must be made in month 2?', 'Which values may x take? Then ask at which end the cost is lowest.'],
      working: [
        { title: 'Take a variable out', text: `Month 2 makes ${count(D)} − x` },
        { title: 'Range of x', text: `x ≥ ${count(d1)}, x ≤ ${count(K)}, and ${count(D)} − x ≤ ${count(K)}, so x lies from ${count(low)} to ${count(high)}` },
        { title: 'Direction', text: `A unit made early costs ${c1} + ${h} = ${rupees(c1 + h)}, a unit made late ${rupees(c2)}, so x should be as ${early ? 'high' : 'low'} as possible: ${count(x)}` },
        { title: 'Cost', text: `${count(x)} × ${c1} + ${count(D - x)} × ${c2} + ${count(x - d1)} × ${h} = ${rupees(cost(x))}` },
      ],
      explanation: `Make ${count(x)} in month 1 and ${count(D - x)} in month 2, at ${rupees(cost(x))}. With one variable the feasible region is a stretch of a line, and the best plan lies at one of its ends.`,
      answer: cost(x),
      errors: [
        err(cost(other), 'Went to the wrong end of the range.', `Compare ${rupees(c1 + h)} for a unit made early with ${rupees(c2)} for one made late.`, true),
        err(cost(x) - h * (x - d1), 'Left out the storage.', `${count(x - d1)} units wait for month 2, at ${rupees(h)} each.`),
        err(c1 * d1 + c2 * d2, d2 > K ? 'Made in each month what it sells.' : 'Did not think of making units early.', d2 > K ? `Month 2 can make only ${count(K)}, and it sells ${count(d2)}.` : `A unit made early costs ${rupees(c1 + h)} with storage, against ${rupees(c2)}.`),
        err(cost(x) - h * (x - d1) + h * x, 'Charged storage on every unit of month 1.', `${count(d1)} of them are sold at once.`),
        err(Math.min(c1, c2) * D, 'Made everything in the cheaper month.', 'Neither month can make all the units.'),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const v = (r: number, c: number) => cellAt(rows, r, c);
    const h = amounts(q)[0] ?? NaN;
    let best = Infinity;
    for (let x = v(0, 0); x <= v(1, 0); x++) {
      const y = v(0, 0) + v(0, 1) - x;
      if (y >= 0 && y <= v(1, 1)) best = Math.min(best, v(2, 0) * x + v(2, 1) * y + h * (x - v(0, 0)));
    }
    return best;
  },
});

interface Freight {
  S: [number, number];
  need: [number, number, number];
  /** Freight per load: depots down, buyers across. */
  c: number[][];
}
function drawFreight(rng: Rng): Freight | null {
  const need: Freight['need'] = [rng.int(6, 25), rng.int(6, 25), rng.int(6, 25)];
  const all = need[0] + need[1] + need[2];
  const S0 = rng.int(need[2] + 3, all - 8);
  return S0 > all - 5 ? null : { S: [S0, all - S0], need, c: [0, 1].map(() => [0, 1, 2].map(() => 10 * rng.int(2, 12))) };
}
const freightTable = (f: Freight, costs: boolean) =>
  table(['From', 'Buyer A', 'Buyer B', 'Buyer C', 'Loads there'], [
    ...['Depot P', 'Depot Q'].map((d, i) => [d, ...at(f.c, i).map((v) => (costs ? rupees(v) : 'open')), String(at(f.S, i))]),
    ['Loads wanted', ...f.need.map(String), String(f.S[0] + f.S[1])],
  ], costs ? 'Freight per load' : undefined);
/** 'x + y − 7' or 'x + y + 7' */
const plus = (head: string, k: number) => (k === 0 ? head : `${head} ${k < 0 ? '−' : '+'} ${count(Math.abs(k))}`);

const lastRoad = worded({
  id: 'N01.load-on-the-last-road',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const f = drawFreight(rng);
    if (!f) return null;
    const k = f.S[0] - f.need[2];
    const right = plus('x + y', -k);
    return {
      text: `Two depots serve three buyers. All loads are to be sent, and each buyer gets just what it wants:\nDepot P has ${f.S[0]} loads and depot Q has ${f.S[1]}.\nBuyer A wants ${f.need[0]}, buyer B ${f.need[1]} and buyer C ${f.need[2]}.\n\nP sends x loads to A and y loads to B. How many loads does Q send to C?`,
      hints: ['What is left at P for C?', 'What does C still need after that?'],
      working: [
        { title: 'From P to C', text: `${f.S[0]} − x − y` },
        { title: 'From Q to C', text: `${f.need[2]} − (${f.S[0]} − x − y) = ${right}` },
      ],
      explanation: `${right}. Two unknowns fix all six roads. As no load can be below nil, this also gives the limit x + y ≥ ${k}.`,
      correct: right,
      errors: [
        err(`${f.S[0]} − x − y`, 'Gave what P sends to C.', `C wants ${f.need[2]} in all. Q sends the rest of that.`, true),
        err(`${f.need[2]} − x − y`, 'Took the loads for A and B off the need of C.', 'x and y go to other buyers. Work out first what P has left for C.'),
        err(plus('x + y', k), 'Made a slip with the brackets.', `The minus sign turns all signs in the brackets: ${f.need[2]} − ${f.S[0]} + x + y.`),
        err(`${f.S[1]} − x − y`, 'Took x and y off the stock of Q.', 'x and y leave from P, not from Q.'),
      ],
    };
  },
  check: (q) => plus('x + y', grab(q, /buyer C (\d+)/) - grab(q, /Depot P has (\d+)/)),
});

/** Cost of the six roads as a + b·x + c·y, found from three plans. */
function freightLine(f: Freight): [x: number, y: number, k: number] {
  const cost = (x: number, y: number) => {
    const p = [x, y, f.S[0] - x - y];
    return p.reduce((s, v, j) => s + v * at(at(f.c, 0), j) + (at(f.need, j) - v) * at(at(f.c, 1), j), 0);
  };
  return [cost(1, 0) - cost(0, 0), cost(0, 1) - cost(0, 0), cost(0, 0)];
}
const zText = (x: number, y: number, k: number) => plus(`Z = ${sumText([x, y])}`, k);
const freightCost = worded({
  id: 'N01.freight-in-two-unknowns',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const f = drawFreight(rng);
    if (!f) return null;
    const [x, y, k] = freightLine(f);
    const [p, q] = f.c as [[number, number, number], [number, number, number]];
    if (x === 0 || y === 0 || x === y) return null;
    const S0 = f.S[0];
    const kP = p[2] * S0;
    return {
      text: `${pickFirm(rng)} sends all its loads from two depots to three buyers, and each buyer gets just what it wants. P sends x loads to A and y loads to B. What is the total freight Z, in rupees?`,
      tables: [freightTable(f, true)],
      hints: ['Write all six roads with x and y first.', 'When P sends one more load to A, four roads change.'],
      working: [
        { title: 'Loads from P', text: `A: x, B: y, C: ${S0} − x − y` },
        { title: 'Loads from Q', text: `A: ${f.need[0]} − x, B: ${f.need[1]} − y, C: ${plus('x + y', f.need[2] - S0)}` },
        { title: 'Figure of x', text: `${p[0]} − ${p[2]} − ${q[0]} + ${q[2]} = ${x < 0 ? '−' : ''}${Math.abs(x)}` },
        { title: 'Figure of y', text: `${p[1]} − ${p[2]} − ${q[1]} + ${q[2]} = ${y < 0 ? '−' : ''}${Math.abs(y)}` },
        { title: 'Fixed part', text: `${p[2]} × ${S0} + ${q[0]} × ${f.need[0]} + ${q[1]} × ${f.need[1]} + ${q[2]} × (${f.need[2]} − ${S0}) = ${count(k)}` },
      ],
      explanation: `${zText(x, y, k)}. The fixed part does not change the best plan, but it belongs to the cost.`,
      correct: zText(x, y, k),
      errors: [
        ...(p[0] !== p[2] && p[1] !== p[2] ? [err(zText(p[0] - p[2], p[1] - p[2], kP), 'Counted the roads from P only.', 'Each load that P sends is one that Q need not send. The roads from Q change as well.')] : []),
        err(zText(p[0], p[1], 0), 'Counted the roads of x and y only.', 'Four more roads carry loads, and their loads depend on x and y.', true),
        ...(p[0] !== q[0] && p[1] !== q[1] ? [err(zText(p[0] - q[0], p[1] - q[1], q[0] * f.need[0] + q[1] * f.need[1]), 'Left out both roads to C.', 'What P does not send to A or B goes to C, and Q sends the rest of C.')] : []),
        err(zText(-x, -y, k), 'Turned the signs of x and y round.', 'Take the change of each road when x rises by one, and add the four changes up.'),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const v = (r: number, c: number) => cellAt(rows, r, c);
    return zText(v(0, 0) - v(0, 2) - v(1, 0) + v(1, 2), v(0, 1) - v(0, 2) - v(1, 1) + v(1, 2), v(0, 2) * v(0, 3) + v(1, 0) * v(2, 0) + v(1, 1) * v(2, 1) + v(1, 2) * (v(2, 2) - v(0, 3)));
  },
});

// ---------------------------------------------------------------- c4: equations and mixed limits

const highestX = figure({
  id: 'N01.most-of-x-in-a-fixed-order',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const g = pickPair(rng);
    const [b, a] = [rng.int(1, 5), rng.int(3, 9)];
    if (a <= b) return null;
    const T = rng.step(40, 200, 10);
    const x = rng.step(10, T - 10, 5);
    const H = a * x + b * (T - x);
    if (2 * x === T) return null;
    return {
      text: `A buyer wants exactly ${count(T)} pieces from ${pickFirm(rng)}, in any mix of ${g.x} (x) and ${g.y} (y). ${cap(g.oneX)} takes ${a} ${g.hours[0]} and ${g.oneY} takes ${b}. There are ${count(H)} ${g.hours[0]}. What is the highest number of ${g.x} in a feasible plan?`,
      conventions: ['No other limit applies.'],
      hints: ['The equation says y = total − x. Put this into the hours.'],
      working: [
        { title: 'Take y out', text: `y = ${count(T)} − x` },
        { title: 'Hours', text: `${a}x + ${times(b, `(${count(T)} − x)`)} ≤ ${count(H)}, so ${term(a - b, 'x')} ≤ ${count(H - b * T)}` },
        ...(a - b === 1 ? [] : [{ title: 'Result', text: `x ≤ ${count(x)}` }]),
      ],
      explanation: `${count(x)}. With an equation the feasible region is only a stretch of the line x + y = ${count(T)}. The hours cut it off at (${count(x)}, ${count(T - x)}).`,
      answer: x,
      errors: [
        ...wholeOnly([
          err(H / a, `Gave all hours to the ${g.x}.`, `The rest of the ${count(T)} pieces are ${g.y}, and they take hours too.`),
          err(H / (a + b), 'Divided by the hours of both products together.', `Only ${a - b} more ${a - b === 1 ? 'hour is' : 'hours are'} used when ${g.oneY} is replaced by ${g.oneX}.`),
          err((H - b * T) / a, `Divided the free hours by the hours of ${g.oneX}.`, `${cap(g.oneX)} takes the place of ${g.oneY}, so only the difference counts.`),
          err((H - T) / a, `Took off one hour for each piece.`, `${cap(g.oneY)} takes ${many(b, 'hour')}.`),
        ]),
        err(T - x, `Gave the number of ${g.y}.`, `The question asks for ${g.x}.`, true),
        err(T, 'Forgot the hours.', `${count(T)} ${g.x} would take ${count(a * T)} hours.`),
      ],
    };
  },
  check(q) {
    const [T, a, b, H] = [/exactly ([\d,]+) pieces/, /takes (\d+) [a-z]+ hours and/, /and an? [a-z ]+? takes (\d+)\./, /There are ([\d,]+)/].map((re) => grab(q, re)) as [number, number, number, number];
    let most = NaN;
    for (let x = 0; x <= T; x++) if (a * x + b * (T - x) <= H) most = x;
    return most;
  },
});

const batchCost = figure({
  id: 'N01.cheapest-fixed-batch',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(MELTS);
    const T = rng.step(100, 800, 100);
    const [a, b] = [rng.step(30, 70, 5), rng.step(10, 40, 5)];
    const [d, e] = [rng.int(4, 12), rng.int(1, 5)];
    const p = rng.step(15, 60, 5);
    const w = rng.int(2, 11);
    // P is rich in the good part and also in the bad one; Q is poor in both.
    if (!(a > p && p > b && d > w && w > e)) return null;
    const low = (T * (p - b)) / (a - b);
    const high = (T * (w - e)) / (d - e);
    const [c1, c2] = [rng.step(20, 90, 5), rng.step(20, 90, 5)];
    if (!whole(low, high) || high - low < T / 20 || c1 === c2) return null;
    const cost = (x: number) => c1 * x + c2 * (T - x);
    const [x, other] = c1 > c2 ? [low, high] : [high, low];
    return {
      text: `${pickFirm(rng)} needs a ${s.what} of exactly ${count(T)} kg from two grades of ${s.of}. It must hold at least ${p}% ${s.good} and at most ${w}% ${s.bad}. What does the cheapest ${s.what} cost, in rupees?`,
      tables: [table(['Grade', cap(s.good), cap(s.bad), 'Price per kg'], [['P', `${a}%`, `${d}%`, rupees(c1)], ['Q', `${b}%`, `${e}%`, rupees(c2)]])],
      hints: [`Let x be the kg of P. Then Q has ${count(T)} − x.`, `The ${s.good} gives a floor for x, the ${s.bad} a ceiling.`],
      working: [
        { title: cap(s.good), text: `${a}x + ${b}(${count(T)} − x) ≥ ${p} × ${count(T)}, so x ≥ ${count(low)}` },
        { title: cap(s.bad), text: `${d}x + ${times(e, `(${count(T)} − x)`)} ≤ ${w} × ${count(T)}, so x ≤ ${count(high)}` },
        { title: 'Cheaper end', text: `Grade ${c1 > c2 ? 'P is dearer, so take as little of it' : 'P is cheaper, so take as much of it'} as possible: x = ${count(x)}` },
        { title: 'Cost', text: `${count(x)} × ${c1} + ${count(T - x)} × ${c2} = ${rupees(cost(x))}` },
      ],
      explanation: `${count(x)} kg of P and ${count(T - x)} kg of Q cost ${rupees(cost(x))}. The region is the stretch from x = ${count(low)} to x = ${count(high)}, and only its two ends must be tested.`,
      answer: cost(x),
      errors: [
        err(cost(other), 'Went to the dearer end of the stretch.', `At x = ${count(other)} all rules are kept too, but the dearer grade is used more than it must be.`, true),
        err(T * Math.min(c1, c2), 'Used the cheaper grade alone.', `This breaks the rule for ${c1 > c2 ? s.good : s.bad}.`),
        err(cost(T - x), 'Exchanged the kg of the two grades.', `x belongs to grade P.`),
        err((cost(low) + cost(high)) / 2, 'Took the middle of the stretch.', 'The cost changes evenly along the stretch, so an end is always the cheapest point.'),
        err((T * (c1 + c2)) / 2, 'Took equal parts of both grades.', 'The rules and the prices decide the parts.'),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const v = (r: number, c: number) => cellAt(rows, r, c);
    const [T, p, w] = [grab(q, /exactly ([\d,]+) kg/), grab(q, /at least (\d+)%/), grab(q, /at most (\d+)%/)];
    let best = Infinity;
    for (let x = 0; x <= T; x++) if (v(0, 0) * x + v(1, 0) * (T - x) >= p * T && v(0, 1) * x + v(1, 1) * (T - x) <= w * T) best = Math.min(best, v(0, 2) * x + v(1, 2) * (T - x));
    return best;
  },
});

const mixedBest = figure({
  id: 'N01.best-plan-with-a-promise',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = drawPromise(rng);
    if (!d) return null;
    const g = pickPair(rng);
    const z: Point = [rng.step(20, 90, 5), rng.step(20, 90, 5)];
    const best = bestPlan(d.limits, z, 'max');
    const free = bestPlan(d.limits.slice(0, 2), z, 'max');
    if (best.status !== 'one' || free.status !== 'one' || at(free.at, 0)[0] !== d.cut[0]) return null;
    const p = at(best.at, 0);
    const rest = d.points.filter((r) => r !== p && !(r[0] === p[0] && r[1] === p[1]));
    const names = [...g.hours, 'promise to a buyer'];
    return {
      text: `Find the highest contribution, in rupees, for x ${g.x} and y ${g.y}:\n${modelText('Maximise', z, d.limits.map((limit, i) => ({ limit, name: at(names, i) })))}`,
      conventions: [ANY],
      hints: ['The promise is a floor: the region lies on its far side, away from the origin.', 'Test the point where the two hour lines cross. Does it keep the promise?'],
      working: [
        { title: 'Where the hours cross', text: `${pointText(d.cut)}: this breaks the promise ${limitText(d.limits[2])}` },
        { title: 'Corners left', text: d.points.map(pointText).join(', ') },
        ...d.points.map((r) => ({ title: pointText(r), text: worthText(z, r) })),
      ],
      explanation: `${pointText(p)} earns ${rupees(best.value)}. Without the promise the firm would earn ${rupees(free.value)}, so the promise costs ${rupees(free.value - best.value)}.`,
      answer: best.value,
      errors: wholeOnly([
        err(free.value, 'Left the promise out.', `${pointText(d.cut)} breaks ${limitText(d.limits[2])}.`, true),
        ...rest.map((r) => err(worthAt(z, r), 'Stopped at a corner that is not the best.', `${pointText(p)} earns more.`)),
        err(worthAt(z, [p[0], d.cut[1]]), 'Took x and y from two different corners.', 'Both figures must come from one corner.'),
        err(worthAt(z, [d.cut[0], p[1]]), 'Took x and y from two different corners.', 'Both figures must come from one corner.'),
      ].filter((e) => e.value !== best.value)),
    };
  },
  check: (q) => bestByCrossing(limitsIn(q.prompt.text), worthsIn(q.prompt.text), 'max'),
});
/** The best value over all crossings of two lines that keep every limit, worked without the solver. */
function bestByCrossing(limits: readonly Limit[], [c, d]: Point, aim: 'max' | 'min'): number {
  const lines = [...limits, ge(1, 0, 0), ge(0, 1, 0)];
  const values: number[] = [];
  lines.forEach((p, i) => lines.slice(i + 1).forEach((q) => {
    const det = p.a * q.b - q.a * p.b;
    if (det === 0) return;
    const [x, y] = [(p.rhs * q.b - q.rhs * p.b) / det, (p.a * q.rhs - q.a * p.rhs) / det];
    const kept = lines.every((l) => (l.sense === '<=' ? l.a * x + l.b * y <= l.rhs + 1e-7 : l.sense === '>=' ? l.a * x + l.b * y >= l.rhs - 1e-7 : Math.abs(l.a * x + l.b * y - l.rhs) < 1e-7));
    if (kept) values.push(c * x + d * y);
  }));
  return aim === 'max' ? Math.max(...values) : Math.min(...values);
}

// ---------------------------------------------------------------- c5: plans that tie

/** 'mp = nq' in lowest terms */
const tieText = (m: number, n: number) => { const g = gcd(m, n); return `${term(m / g, 'p')} = ${term(n / g, 'q')}`; };
const pointsIn = (s: string): Point[] => [...s.matchAll(/\(([\d,]+), ([\d,]+)\)/g)].map((m) => [Number((m[1] as string).replace(/,/g, '')), Number((m[2] as string).replace(/,/g, ''))]);
const tie = worded({
  id: 'N01.contributions-that-tie',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    // Edges of a region that bends outwards: each is steeper than the one before.
    const slopes = rng.shuffle([[4, 1], [3, 1], [2, 1], [3, 2], [1, 1], [2, 3], [1, 2], [1, 3], [1, 4]] as const).slice(0, 3).sort((a, b) => b[0] / b[1] - a[0] / a[1]);
    const lengths = slopes.map(() => 5 * rng.int(1, 4));
    const drop = slopes.reduce((s, e, i) => s + e[1] * at(lengths, i), 0);
    const points: Point[] = [[0, drop]];
    slopes.forEach((e, i) => { const [x, y] = at(points, i); points.push([x + e[0] * at(lengths, i), y - e[1] * at(lengths, i)]); });
    const i = rng.int(0, 2);
    const [P, Q] = [at(points, i), at(points, i + 1)];
    const [dx, dy] = at(slopes, i);
    const other = at(slopes, (i + 1) % 3);
    if (dx === dy) return null;
    const right = tieText(dx, dy);
    return {
      text: `A feasible region has the corners ${[...points, [0, 0] as const].map((r) => pointText(r)).join(', ')}. The firm maximises Z = px + qy, and both p and q are above nil.\n\nWhen are the corners ${pointText(P)} and ${pointText(Q)} both best?`,
      conventions: [PLAN],
      hints: ['At both corners Z must be the same.'],
      working: [
        { title: 'Equal Z', text: `${P[0] === 0 ? '' : `${P[0]}p + `}${P[1]}q = ${Q[0]}p${Q[1] === 0 ? '' : ` + ${Q[1]}q`}` },
        { title: 'Bring together', text: `${P[1] - Q[1]}q = ${Q[0] - P[0]}p, so ${right}` },
      ],
      explanation: `${right}. From one corner to the other, x rises by ${Q[0] - P[0]} and y falls by ${P[1] - Q[1]}. What is won on x must equal what is lost on y. Then every plan on this edge is as good.`,
      correct: right,
      errors: [
        err(tieText(dy, dx), 'Set the figures at the wrong letters.', `x changes by ${Q[0] - P[0]}, and p belongs to x.`, true),
        err('p = q', 'Took equal contributions for equal plans.', `x rises by ${Q[0] - P[0]}, but y falls by ${P[1] - Q[1]}.`),
        err(tieText(other[0], other[1]), 'Compared another pair of corners.', `Use ${pointText(P)} and ${pointText(Q)}.`),
        err(tieText(P[0] + Q[0], P[1] + Q[1]), 'Added the figures of the two corners.', 'Z must be equal at both, so the figures are taken off each other.'),
      ],
    };
  },
  check(q) {
    const [P, Q] = pointsIn(q.prompt.text.split('When are')[1] ?? '') as [Point, Point];
    return tieText(Math.abs(P[0] - Q[0]), Math.abs(P[1] - Q[1]));
  },
});

const wholeTies = figure({
  id: 'N01.whole-plans-on-the-best-edge',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const g = pickPair(rng);
    const [dx, dy] = rng.pick([[2, 3], [3, 2], [5, 2], [2, 5], [5, 3], [3, 5], [4, 3], [3, 4], [1, 2], [2, 1], [1, 3], [3, 1]] as const);
    const n = rng.int(3, 12);
    const P: Point = [rng.int(2, 20), rng.int(2, 20) + n * dy];
    const Q: Point = [P[0] + n * dx, P[1] - n * dy];
    const k = 10 * rng.int(1, 5);
    const z: Point = [dy * k, dx * k];
    if (n + 1 === 2) return null;
    return {
      text: `${pickFirm(rng)} earns ${rupees(z[0])} on each of its ${g.x} (x) and ${rupees(z[1])} on each of its ${g.y} (y). A graph shows two best corners, ${pointText(P)} and ${pointText(Q)}, with the same contribution. Only whole pieces can be made. How many best plans has the firm in all?`,
      conventions: [PLAN, 'The two corners are counted too.'],
      hints: ['All plans on the edge between the corners are equally good.', `How far must you go along the edge to meet whole pieces again? A rise of 1 in x costs ${rupees(z[0])} ÷ ${rupees(z[1])} of y.`],
      working: [
        { title: 'Whole edge', text: `x rises by ${n * dx} and y falls by ${n * dy}` },
        { title: 'Smallest whole step', text: `x + ${dx}, y − ${dy}: ${dx} × ${z[0]} = ${dy} × ${z[1]}, so Z stays the same` },
        { title: 'Count', text: `${n * dx} ÷ ${dx} = ${n} steps, so ${n} + 1 = ${n + 1} plans` },
      ],
      explanation: `${n + 1} plans. The firm is free to choose among them by something that is not in the model, such as noise, risk or the wish of a buyer.`,
      answer: n + 1,
      errors: [
        err(2, 'Counted the corners only.', 'Each plan on the edge between them earns the same.', true),
        err(n, 'Counted the steps and not the plans.', `${n} steps join ${n + 1} plans.`),
        err(n - 1, 'Left both corners out.', 'The corners are best plans too.'),
        err(n * dx + 1, `Counted every whole number of ${g.x}.`, `Between two steps the ${g.y} would not be whole.`),
        err(n * dy + 1, `Counted every whole number of ${g.y}.`, `Between two steps the ${g.x} would not be whole.`),
      ],
    };
  },
  check(q) {
    const [c = NaN, d = NaN] = amounts(q);
    const [P, Q] = pointsIn(q.prompt.text) as [Point, Point];
    const z = c * P[0] + d * P[1];
    let n = 0;
    for (let x = Math.min(P[0], Q[0]); x <= Math.max(P[0], Q[0]); x++) if (whole((z - c * x) / d)) n += 1;
    return n;
  },
});

// ---------------------------------------------------------------- c6: idle limits, no plan, no end

const shortHours = figure({
  id: 'N01.hours-short-for-the-promises',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const g = pickPair(rng);
    const [a, b] = [rng.int(1, 4), rng.int(3, 8)];
    const N = rng.step(60, 200, 10);
    const m = rng.step(10, 60, 10);
    const M = rng.step(20, 120, 10);
    if (b <= a || M + m >= N) return null;
    const least = a * M + b * (N - M);
    const short = rng.step(20, Math.min(200, least - 40), 10);
    const H = least - short;
    if (H <= 0) return null;
    return {
      text: `${pickFirm(rng)} wants a plan of x ${g.x} and y ${g.y} that keeps all these limits:\nx + y ≥ ${count(N)} (pieces promised in all)\ny ≥ ${count(m)} (${g.y} promised)\nx ≤ ${count(M)} (market for ${g.x})\n${sumText([a, b])} ≤ ${count(H)} (${g.hours[0]})\n\nNo plan does. How many more ${g.hours[0]} does it need at least, so that a plan exists?`,
      hints: ['Which plan keeps the first three limits with the fewest hours?', `${cap(g.oneX)} takes fewer hours. How many of them may be made?`],
      working: [
        { title: 'Plan with the fewest hours', text: `As many ${g.x} as the market takes, ${count(M)}, and the rest of the ${count(N)} pieces: ${count(N - M)} ${g.y}` },
        { title: 'Its hours', text: `${a} × ${count(M)} + ${b} × ${count(N - M)} = ${count(least)}` },
        { title: 'Shortage', text: `${count(least)} − ${count(H)} = ${count(short)}` },
      ],
      explanation: `${count(short)} hours. The two promises and the market leave a region of their own, and the line of the hours lies wholly below it. It must move out until it touches the corner ${pointText([M, N - M])}.`,
      answer: short,
      errors: [
        err(b * N - H, `Filled the whole order with ${g.y}.`, `${cap(g.oneX)} takes fewer hours, and the market takes ${count(M)} of them.`, true),
        err(least, 'Gave all the hours of the plan.', `${count(H)} of them are there.`),
        ...(a * (N - m) + b * m <= H ? [] : [err(a * (N - m) + b * m - H, `Made only the ${count(m)} ${g.y} that are promised.`, `Then ${count(N - m)} ${g.x} would be needed, and the market takes ${count(M)}.`)]),
        ...(a * M + b * m <= H ? [] : [err(a * M + b * m - H, 'Met the single limits but not the total.', `${count(M)} and ${count(m)} make ${count(M + m)} pieces, and ${count(N)} are promised.`)]),
        ...((a + b) * N <= 2 * H || 2 * M === N ? [] : [err(((a + b) * N) / 2 - H, 'Took the average hours of the two products for every piece.', `That fits only equal numbers. Here, ${count(M)} ${g.x} and ${count(N - M)} ${g.y} are made.`)]),
        err(N - M - m, 'Counted pieces and not hours.', `The question asks for ${g.hours[0]}.`),
      ],
    };
  },
  check(q) {
    const [n, m, M, h] = limitsIn(q.prompt.text) as [Limit, Limit, Limit, Limit];
    return -bestByCrossing([n, m, M], [-h.a, -h.b], 'max') - h.rhs;
  },
});

const idleFrom = figure({
  id: 'N01.hours-from-which-a-limit-idles',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const g = pickPair(rng);
    const [a, b] = [rng.int(1, 5), rng.int(1, 5)];
    const p: Point = [rng.step(20, 80, 10), rng.step(20, 80, 10)];
    const H = a * p[0] + b * p[1];
    const M = p[0];
    const [c, d] = [rng.int(1, 6), rng.int(1, 6)];
    const limits = [le(a, b, H), le(1, 0, M)];
    const points = corners(limits);
    if (!points.every(([x, y]) => whole(x, y)) || points.length !== 4) return null;
    const uses = points.map((r) => ({ r, h: c * r[0] + d * r[1] }));
    const best = uses.reduce((m, u) => (u.h > m.h ? u : m));
    if (uses.filter((u) => u.h === best.h).length > 1) return null;
    const second = uses.filter((u) => u !== best && u.h > 0).sort((u, v) => v.h - u.h)[0] as { r: Point; h: number };
    const Y = H / b;
    return {
      text: `${pickFirm(rng)} makes x ${g.x} and y ${g.y} under these limits:\n${limitText(at(limits, 0))} (${g.hours[0]})\nx ≤ ${count(M)} (market)\n${cap(g.oneX)} also takes ${c} ${c === 1 ? g.hours[1].slice(0, -1) : g.hours[1]} and ${g.oneY} ${d}.\n\nHow many ${g.hours[1]} are enough for every plan that keeps the first two limits, so that more could never be used?`,
      conventions: ['x and y are nil or more.'],
      hints: [`Work out the ${g.hours[1]} at each corner of the region.`],
      working: points.filter((r) => r[0] + r[1] > 0).map((r) => ({ title: pointText(r), text: `${c} × ${count(r[0])} + ${d} × ${count(r[1])} = ${count(c * r[0] + d * r[1])}` })),
      explanation: `${count(best.h)} hours, the most that any corner needs. From there on the limit is **redundant**: its line lies outside the region and changes nothing.`,
      answer: best.h,
      errors: [
        err(second.h, 'Stopped at another corner.', `The plan ${pointText(best.r)} is possible too, and it needs more.`, true),
        err(c * M + d * Y, 'Took the highest x and the highest y together.', `The plan ${pointText([M, Y])} breaks the first limit.`),
        err(H, `Copied the ${g.hours[0]}.`, 'The two kinds of work take different hours for each piece.'),
        ...wholeOnly([err((c + d) * Math.min(M, Y), 'Made equal numbers of both products.', 'Nothing asks for equal numbers. Test each corner.')]),
        err(uses.reduce((s, u) => s + u.h, 0) - best.h, 'Added up the other corners.', 'Only one plan is carried out at a time.'),
      ],
    };
  },
  check(q) {
    const c = grab(q, /also takes (\d+)/);
    const d = grab(q, /also takes .*? hours? and an? .*?(\d+)\./);
    return bestByCrossing(limitsIn(q.prompt.text), [c, d], 'max');
  },
});

const openRegion = worded({
  id: 'N01.best-plan-in-an-open-region',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const k = rng.int(2, 4);
    const [m, n] = [rng.int(2, 8), rng.int(3, 9)];
    // y ≤ kx, x − y ≤ m, x + y ≥ n: open between the directions (1, k) and (1, 1).
    const limits = [le(-k, 1, 0), le(1, -1, m), ge(1, 1, n)];
    const has = (c: number, d: number) => bestPlan(limits, [c, d], 'max').status !== 'endless';
    const all = Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9) - 4, (i % 9) - 4] as Point).filter(([c, d]) => c !== 0 && d !== 0 && gcd(c, d) === 1);
    const good = all.filter(([c, d]) => has(c, d) && c > 0);
    const bad = rng.shuffle(all.filter(([c, d]) => !has(c, d)));
    const lure = bad.find(([c, d]) => c > 0 && d < 0);
    const plain = bad.find(([c, d]) => c > 0 && d > 0);
    const back = bad.find(([c, d]) => c < 0 && d > 0);
    if (good.length === 0 || !lure || !plain || !back) return null;
    const right = rng.pick(good);
    const say = ([c, d]: Point) => `Maximise Z = ${sumText([c, d])}`;
    const drift = ([c, d]: Point) => (c + d > 0 ? `x and y may both rise by 1 again and again. Each time Z rises by ${c + d}.` : `y may rise by ${k} for each 1 of x, again and again. Each time Z rises by ${c + k * d}.`);
    return {
      text: `A region is given by\ny ≤ ${k}x\nx ≤ y + ${m}\nx + y ≥ ${n}\nx, y ≥ 0\nIt is open on the outside. Which objective still has a best plan?`,
      hints: ['In which directions can one go for ever and stay in the region?', `Try steps of (1, 1) and of (1, ${k}). Does Z rise?`],
      working: [
        { title: 'Open directions', text: `From (1, 1), along x = y + ${m}, to (1, ${k}), along y = ${k}x` },
        { title: 'Right objective', text: `For ${sumText(right)}, a step of (1, 1) changes Z by ${right[0] + right[1] < 0 ? '−' : ''}${Math.abs(right[0] + right[1])} and a step of (1, ${k}) by ${right[0] + k * right[1] < 0 ? '−' : ''}${Math.abs(right[0] + k * right[1])}` },
      ],
      explanation: `${say(right)}. In no open direction does its Z rise, so a corner is the best plan. An open region alone does not mean “no best plan”: the direction of the objective decides.`,
      correct: say(right),
      errors: [err(say(lure), 'Thought that a minus sign is enough.', drift(lure), true), err(say(plain), 'Overlooked that the region is open.', drift(plain)), err(say(back), 'Looked at x only.', drift(back))],
    };
  },
  check(q: McqQuestion) {
    const [k, m, n] = [/y ≤ (\d+)x/, /x ≤ y \+ (\d+)/, /x \+ y ≥ (\d+)/].map((re) => grab(q, re)) as [number, number, number];
    // On a large grid, a best plan stays where it is when the grid grows.
    const best = (z: Point, size: number) => {
      let top = -Infinity;
      for (let x = 0; x <= size; x++) for (let y = 0; y <= size; y++) if (y <= k * x && x <= y + m && x + y >= n) top = Math.max(top, z[0] * x + z[1] * y);
      return top;
    };
    const fits = q.options.filter((o) => { const z = signedWorths(o.text); return best(z, 60) === best(z, 90); });
    return fits.length === 1 ? (fits[0]?.text ?? '') : 'not one';
  },
});
/** 'Z = −2x + 3y' or 'Z = 3x − 4y' */
function signedWorths(s: string): Point {
  const m = /Z = (−?)(\d*)x ([+−]) (\d*)y/.exec(s);
  return m ? [(m[1] ? -1 : 1) * Number(m[2] || 1), (m[3] === '−' ? -1 : 1) * Number(m[4] || 1)] : [NaN, NaN];
}

// ---------------------------------------------------------------- c7: from the answer to advice

const wholePlan = figure({
  id: 'N01.best-plan-in-whole-units',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickPair(rng);
    const [a1, b1, a2, b2] = [rng.int(2, 7), rng.int(1, 5), rng.int(1, 5), rng.int(2, 7)];
    const limits: [Limit, Limit] = [le(a1, b1, rng.int(20, 45)), le(a2, b2, rng.int(20, 45))];
    const z: Point = [rng.step(200, 900, 50), rng.step(200, 900, 50)];
    const top = bestPlan(limits, z, 'max');
    if (top.status !== 'one') return null;
    const [x, y] = at(top.at, 0);
    if (x === 0 || y === 0 || whole(x) || whole(y)) return null;
    const worths = wholePlans(limits, 50).map((p) => ({ p, w: worthAt(z, p) })).sort((p, q) => q.w - p.w);
    const [best, next] = [at(worths, 0), at(worths, 1)];
    const down: Point = [Math.floor(x), Math.floor(y)];
    const up: Point = [Math.ceil(x), Math.ceil(y)];
    const cut = worthAt(z, down);
    if (best.w === next.w || cut === best.w || Math.abs(best.p[0] - x) > 1.5 || Math.abs(best.p[1] - y) > 1.5) return null;
    const near = [down, [up[0], down[1]] as const, [down[0], up[1]] as const, up];
    const keeps = (p: Point) => limits.every((l) => l.a * p[0] + l.b * p[1] <= l.rhs);
    const broken = near.filter((p) => !keeps(p) && worthAt(z, p) !== best.w);
    if (broken.length < 2) return null;
    const dec = (n: number) => (Math.round(n * 100) / 100).toString();
    return {
      text: `${pickFirm(rng)} makes large ${g.x} (x) and ${g.y} (y) to order:\n${modelText('Maximise', z, limits.map((limit, i) => ({ limit, name: at(g.hours, i) })))}\nThe best corner of the graph is near (${dec(x)}, ${dec(y)}), but only whole pieces can be sold.\n\nWhat is the highest contribution with whole pieces, in rupees?`,
      conventions: [PLAN, 'The corner is rounded to two decimals.'],
      hints: ['Rounding down keeps the limits, but it may waste hours. Test the other whole plans near the corner as well.', 'For each x near the corner, find the highest whole y.'],
      working: [
        { title: 'Rounded down', text: `${pointText(down)}: ${worthText(z, down)}` },
        ...[best.p[0] - 1, best.p[0], best.p[0] + 1].filter((k) => k >= 0).flatMap((k) => {
          const most = Math.floor(Math.min(...limits.map((l) => (l.rhs - l.a * k) / l.b)));
          return most < 0 ? [] : [{ title: `x = ${k}`, text: `Highest whole y is ${most}: ${worthText(z, [k, most])}` }];
        }),
      ],
      explanation: `${pointText(best.p)} earns ${rupees(best.w)}. Rounding down would earn only ${rupees(cut)}. For whole units, test the plans around the corner, or use integer programming.`,
      answer: best.w,
      errors: [
        err(cut, 'Rounded both figures down.', `${pointText(best.p)} keeps both limits too and earns more.`, true),
        ...(next.w === cut ? [] : [err(next.w, 'Stopped at a whole plan that is not the best.', `${pointText(next.p)} keeps both limits, but ${pointText(best.p)} earns more.`)]),
        ...broken.map((p) => err(worthAt(z, p), 'Rounded up without testing the hours.', `${pointText(p)} breaks ${limits.filter((l) => l.a * p[0] + l.b * p[1] > l.rhs).map(limitText).join(' and ')}.`)),
      ],
    };
  },
  check(q) {
    const [c, d] = worthsIn(q.prompt.text);
    return Math.max(...wholePlans(limitsIn(q.prompt.text), 60).map((p) => c * p[0] + d * p[1]));
  },
});

const promiseCost = figure({
  id: 'N01.what-a-promise-costs',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickPair(rng);
    const [a, b] = [rng.int(1, 6), rng.int(1, 6)];
    const [c, d] = [rng.step(30, 180, 10), rng.step(20, 180, 10)];
    const k = rng.step(10, 60, 10);
    const X = rng.step(40, 160, 10);
    const lost = (k * b * c) / a - k * d;
    const H = a * X + b * k;
    if (a === b || lost <= 0 || !whole((k * b) / a, H / a, lost)) return null;
    const [r1, r2] = [c / a, d / b];
    if (!whole(r1, r2)) return null;
    const free = (H / a) * c;
    return {
      text: `${pickFirm(rng)} has only one scarce resource, ${count(H)} ${g.hours[0]}. It makes ${g.x} and ${g.y} as the table shows and can sell all it makes. It has promised at least ${count(k)} ${g.y} to an old customer. By how much does this promise lower the highest contribution?`,
      tables: [table(['Per piece', cap(g.x), cap(g.y)], [[cap(g.hours[0]), String(a), String(b)], ['Contribution', rupees(c), rupees(d)]])],
      hints: ['What would the firm make without the promise?', `What do the hours of ${count(k)} ${g.y} earn in each use?`],
      working: [
        { title: 'Per hour', text: `${cap(g.x)} ${rupees(r1)}, ${g.y} ${rupees(r2)}: without the promise the firm makes ${g.x} only` },
        { title: 'Hours for the promise', text: `${count(k)} × ${b} = ${count(k * b)}` },
        { title: 'Lost', text: `${count(k * b)} × (${r1} − ${r2}) = ${rupees(lost)}` },
      ],
      explanation: `${rupees(lost)}: from ${rupees(free)} down to ${rupees(free - lost)}. The firm should know this figure when it talks to the customer about the price.`,
      answer: lost,
      errors: [
        err((k * b * c) / a, `Left out what the ${g.y} earn.`, `The ${count(k)} ${g.y} bring ${rupees(k * d)} themselves.`, true),
        err(k * d, `Gave the contribution of the ${g.y}.`, `They do bring this in, but they take hours from ${g.x}.`),
        err(k * Math.abs(c - d), 'Exchanged piece for piece.', `${cap(g.oneX)} takes ${many(a, 'hour')} and ${g.oneY} ${b}, so the exchange is not one for one.`),
        err(free - lost, 'Gave the contribution that is left.', 'The question asks for the fall.'),
        err(k * (r1 - r2), 'Counted one hour for each piece.', `Each of the ${g.y} takes ${many(b, 'hour')}.`),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const v = (r: number, c: number) => cellAt(rows, r, c);
    const [H, k] = [grab(q, /resource, ([\d,]+)/), grab(q, /at least ([\d,]+)/)];
    const hours = le(v(0, 0), v(0, 1), H);
    const z: Point = [v(1, 0), v(1, 1)];
    return bestByCrossing([hours], z, 'max') - bestByCrossing([hours, ge(0, 1, k)], z, 'max');
  },
});

export const figureTemplates: Template[] = [
  blendShare, ratio, cheapGrade, stock, twoMonths, lastRoad, freightCost, highestX, batchCost, mixedBest, tie, wholeTies, shortHours, idleFrom, openRegion, wholePlan, promiseCost,
].map(twoMarks);
