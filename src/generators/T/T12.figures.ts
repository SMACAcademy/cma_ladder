/**
 * T12 figure templates: limits written as inequalities, lines and their ends, corners, the best plan under
 * three limits, least cost, slack and surplus, idle limits, special cases, and the slope of the profit line.
 * Each `check` works the answer again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { bestPlan, corners, feasible, keeps, redundant, spare, type Limit, type Point } from '@/engine/operations/linear';
import type { Template } from '../api';
import { Fraction } from '@/engine/math/fraction';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, rupees, val } from '../C/costing.shared';
import { again, at, drawMix, drawNeeds, falseCorners, ge, le, limitText, limitsIn, modelText, pickGoods, pointText, samePoint, sumText, twoMarks, whole, wholeOnly, worthAt, worthText, worthsIn, type Goods } from './T12.shared';

const pointsIn = (s: string): Point[] => [...s.matchAll(/\(([\d,]+), ([\d,]+)\)/g)].map((m) => [Number((m[1] as string).replace(/,/g, '')), Number((m[2] as string).replace(/,/g, ''))]);
const MODEL = 'The model is linear, and any quantity from nil upwards is allowed.';
const tenth = (n: number) => (whole(n) ? count(n) : `about ${toDecimals(n, 1)}`);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const hoursText = (n: number) => `${count(n)} ${n === 1 ? 'hour' : 'hours'}`;

// ---------------------------------------------------------------- c2: writing the model

interface Wording {
  goods: Goods;
  text: string;
  right: string;
  wrong: [text: string, mistake: string, why: string][];
  hint: string;
  how: string;
}
function sentence(rng: Rng, kind: number): Wording | null {
  const g = pickGoods(rng);
  const [a, b] = rng.shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, 2) as [number, number];
  if (kind === 0) {
    const H = rng.step(120, 900, 20);
    const r = at(g.resources, rng.int(0, 2));
    return {
      goods: g,
      text: `${cap(g.oneX)} takes ${a} ${r} and ${g.oneY} takes ${b}. There are ${count(H)} ${r} in the week.`,
      right: limitText(le(a, b, H)),
      wrong: [
        [limitText(ge(a, b, H)), 'Turned the sign round.', `The plan may use up to ${count(H)} hours, not more.`],
        [limitText(le(b, a, H)), 'Exchanged the hours of the two products.', `${cap(g.oneX)} takes ${a} hours, so ${a} stands before x.`],
        [`${limitText(le(1, 1, H))}`, 'Counted pieces and not hours.', 'Each piece must be multiplied by the hours it takes.'],
      ],
      hint: 'Write the hours used by x pieces and by y pieces. May the sum be more or less than what there is?',
      how: `x ${g.x} use ${a}x hours and y ${g.y} use ${b}y hours. Together they may not exceed ${count(H)}.`,
    };
  }
  if (kind === 1) {
    const n = rng.step(40, 300, 10);
    return {
      goods: g,
      text: `A dealer has been promised at least ${count(n)} pieces in all, of whichever kind.`,
      right: limitText(ge(1, 1, n)),
      wrong: [
        [limitText(le(1, 1, n)), 'Read “at least” as “at most”.', `The dealer may get more than ${count(n)} pieces, but not fewer.`],
        [`x ≥ ${count(n)} and y ≥ ${count(n)}`, 'Asked for the number of each kind.', `The promise is ${count(n)} pieces in all.`],
        [`x + y = ${count(n)}`, 'Fixed the number of pieces.', 'More than the promise is allowed.'],
      ],
      hint: 'What does “at least” say about the total?',
      how: `The pieces of both kinds are x + y, and this must be ${count(n)} or more.`,
    };
  }
  const k = rng.int(2, 5);
  if (kind === 2) {
    return {
      goods: g,
      text: `For every ${g.oneY.replace(/^an? /, '')} that is made, at least ${k} ${g.x} must be made to go with it.`,
      right: `x ≥ ${k}y`,
      wrong: [
        [`${k}x ≥ y`, 'Put the multiplier on the wrong side.', `With 10 ${g.y}, at least ${10 * k} ${g.x} are needed. Test your line with these numbers.`],
        [`x ≤ ${k}y`, 'Turned the sign round.', `The number of ${g.x} may be higher, not lower.`],
        [`x ≥ y + ${k}`, 'Added the multiplier.', `Each of the ${g.y} needs ${k} ${g.x}, so multiply.`],
      ],
      hint: `Take 10 ${g.y}. How many ${g.x} are needed?`,
      how: `y ${g.y} need at least ${k} × y ${g.x}.`,
    };
  }
  if (kind === 3) {
    return {
      goods: g,
      text: `The shop will not take more than ${k} ${g.y} for each ${g.oneX.replace(/^an? /, '')} it takes.`,
      right: `y ≤ ${k}x`,
      wrong: [
        [`x ≤ ${k}y`, 'Put the multiplier on the wrong side.', `With 10 ${g.x}, up to ${10 * k} ${g.y} are taken. Test your line with these numbers.`],
        [`y ≥ ${k}x`, 'Turned the sign round.', `The number of ${g.y} may be lower, not higher.`],
        [`y ≤ x + ${k}`, 'Added the multiplier.', `Each of the ${g.x} brings room for ${k} ${g.y}, so multiply.`],
      ],
      hint: `Take 10 ${g.x}. How many ${g.y} will the shop take?`,
      how: `With x ${g.x}, the shop takes up to ${k} × x ${g.y}.`,
    };
  }
  const pct = rng.pick([20, 25, 30, 40, 60]);
  const s = pct / 100;
  return {
    goods: g,
    text: `${cap(g.x)} must make up at least ${pct}% of all the pieces made.`,
    right: `x ≥ ${s}(x + y)`,
    wrong: [
      [`x ≥ ${s}y`, 'Took the share of the other product only.', `The ${pct}% is of all pieces, and all pieces are x + y.`],
      [`x ≤ ${s}(x + y)`, 'Turned the sign round.', `The share may be higher than ${pct}%, not lower.`],
      [`${s}x ≥ x + y`, 'Put the share on the wrong side.', `It is the total that has to be multiplied by ${pct}%.`],
    ],
    hint: 'How many pieces are made in all?',
    how: `All pieces are x + y, and ${pct}% of them is ${s}(x + y).`,
  };
}
const KINDS = [0, 0, 1, 2, 3, 4];
const fromWords = computedTextTemplate({
  id: 'T12.limit-from-words',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const w = sentence(rng, rng.pick(KINDS));
    if (!w) return null;
    return {
      text: `${pickFirm(rng)} plans to make x ${w.goods.x} and y ${w.goods.y}. ${w.text}\n\nWhich line says this?`,
      hints: [w.hint],
      working: [{ title: 'From words to symbols', text: w.how }],
      explanation: `${w.how} So ${w.right}.`,
      correct: w.right,
      errors: w.wrong.map(([v, m, y], i) => err(v, m, y, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const hours = /takes (\d+) .*? takes (\d+)\. There are ([\d,]+)/.exec(t);
    if (hours) return limitText(le(Number(hours[1]), Number(hours[2]), Number((hours[3] as string).replace(/,/g, ''))));
    const least = grab(q, /at least ([\d,]+) pieces in all/);
    if (least > 0) return limitText(ge(1, 1, least));
    const each = grab(q, /at least (\d+) \w+ must be made to go/);
    if (each > 0) return `x ≥ ${each}y`;
    const most = grab(q, /not take more than (\d+)/);
    return most > 0 ? `y ≤ ${most}x` : `x ≥ ${grab(q, /at least (\d+)%/) / 100}(x + y)`;
  },
});

const objective = computedTextTemplate({
  id: 'T12.objective-from-costs',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const g = pickGoods(rng);
    const each = [0, 1].map(() => {
      const [m, w, v, f] = [rng.step(20, 90, 5), rng.step(15, 60, 5), rng.step(5, 25, 5), rng.step(10, 30, 5)];
      const c = f + rng.step(10, 50, 5);
      return { m, w, v, f, c, p: m + w + v + c };
    }) as [{ m: number; w: number; v: number; f: number; c: number; p: number }, { m: number; w: number; v: number; f: number; c: number; p: number }];
    const [X, Y] = each;
    const z = (pick: (e: (typeof each)[0]) => number) => `Z = ${sumText([pick(X), pick(Y)])}`;
    if (X.c === Y.c) return null;
    return {
      text: `${pickFirm(rng)} wants the plan with the highest profit for the month. It makes x ${g.x} and y ${g.y}. Which objective should it maximise?`,
      tables: [table(['Per unit', cap(g.x), cap(g.y)], [
        ['Selling price', rupees(X.p), rupees(Y.p)],
        ['Material', rupees(X.m), rupees(Y.m)],
        ['Wages (paid by the piece)', rupees(X.w), rupees(Y.w)],
        ['Other variable cost', rupees(X.v), rupees(Y.v)],
        ['Share of the fixed cost', rupees(X.f), rupees(Y.f)],
      ])],
      conventions: ['The fixed cost of the month is the same whatever is made.'],
      hints: ['Which of these costs rise when one more unit is made?'],
      working: [
        { title: cap(g.x), text: `${X.p} − ${X.m} − ${X.w} − ${X.v} = ${rupees(X.c)}` },
        { title: cap(g.y), text: `${Y.p} − ${Y.m} − ${Y.w} − ${Y.v} = ${rupees(Y.c)}` },
      ],
      explanation: `${z((e) => e.c)}. The objective is built from contribution. The fixed cost is the same in every plan, so the plan with the highest contribution also has the highest profit.`,
      correct: z((e) => e.c),
      errors: [
        err(z((e) => e.c - e.f), 'Took off the share of the fixed cost.', 'The fixed cost of the month does not grow with x and y, so it has no place in the objective.', true),
        err(z((e) => e.c + e.v), 'Left out the other variable cost.', 'It rises with every unit made.'),
        err(z((e) => e.c + e.w), 'Left out the wages.', 'They are paid by the piece, so they rise with every unit made.'),
        err(z((e) => e.p), 'Maximised the sales.', 'Variable costs have to come off the price first.'),
      ],
    };
  },
  check: (q) => {
    const c = (k: number) => val(q, 'Selling price', k) - val(q, 'Material', k) - val(q, 'Wages (paid by the piece)', k) - val(q, 'Other variable cost', k);
    return `Z = ${sumText([c(1), c(2)])}`;
  },
});

const FEEDS = [
  { what: 'cattle feed', kinds: ['bran', 'oilcake'], parts: ['protein', 'minerals'], unit: 'units' },
  { what: 'garden manure', kinds: ['compost', 'neem mix'], parts: ['nitrogen', 'potash'], unit: 'units' },
  { what: 'a school meal', kinds: ['millet', 'lentils'], parts: ['iron', 'protein'], unit: 'units' },
  { what: 'an alloy', kinds: ['ore', 'scrap'], parts: ['copper', 'zinc'], unit: 'units' },
] as const;
const blend = computedTextTemplate({
  id: 'T12.model-of-a-blend',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const f = rng.pick(FEEDS);
    const [a, b, c, d] = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4) as [number, number, number, number];
    const [H, K] = [rng.step(60, 240, 10), rng.step(60, 240, 10)];
    const [p, q] = [rng.step(12, 40, 2), rng.step(12, 40, 2)];
    if (H === K || p === q) return null;
    const say = (aim: string, one: Limit, two: Limit) => `${aim} ${sumText([p, q])}, with ${limitText(one)} and ${limitText(two)}`;
    return {
      text: `${pickFirm(rng)} mixes ${f.what} from x kg of ${f.kinds[0]} and y kg of ${f.kinds[1]}. The table shows what one kg holds and costs, and what a batch must hold at least. Which model finds the cheapest batch?`,
      tables: [table(['Kind', `${cap(f.parts[0])} per kg`, `${cap(f.parts[1])} per kg`, 'Cost per kg'], [
        [cap(f.kinds[0]), String(a), String(b), rupees(p)],
        [cap(f.kinds[1]), String(c), String(d), rupees(q)],
        ['Needed in a batch', String(H), String(K), '—'],
      ])],
      conventions: ['x and y are nil or more in every model.'],
      hints: [`How much ${f.parts[0]} do x kg and y kg bring together?`],
      working: [
        { title: 'Objective', text: `Cost ${sumText([p, q])}, to be as low as possible` },
        { title: cap(f.parts[0]), text: `x kg and y kg together bring ${sumText([a, c])}, so ${limitText(ge(a, c, H))}` },
        { title: cap(f.parts[1]), text: limitText(ge(b, d, K)) },
      ],
      explanation: `Each limit is about one content, so it takes a **column** of this table: ${a} and ${c} for ${f.parts[0]}. The needs are minimums, so the sign is ≥.`,
      correct: say('Minimise', ge(a, c, H), ge(b, d, K)),
      errors: [
        err(say('Minimise', ge(a, b, H), ge(c, d, K)), 'Read the table across and not down.', `${a} and ${b} are two contents of ${f.kinds[0]}. A limit adds up one content over both kinds.`, true),
        err(say('Minimise', le(a, c, H), le(b, d, K)), 'Used ≤ for a need.', 'A batch must hold at least these quantities. With ≤, the cheapest batch would be empty.'),
        err(say('Maximise', ge(a, c, H), ge(b, d, K)), 'Maximised a cost.', 'The firm wants the lowest cost.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows.map((r) => r.slice(1).map((x) => Number(x.replace(/[₹ ,]/g, '')))) as number[][];
    const v = (r: number, c: number) => at(at(rows, r), c);
    return `Minimise ${sumText([v(0, 2), v(1, 2)])}, with ${limitText(ge(v(0, 0), v(1, 0), v(2, 0)))} and ${limitText(ge(v(0, 1), v(1, 1), v(2, 1)))}`;
  },
});

// ---------------------------------------------------------------- c3: lines and the region

const intercept = figureTemplate({
  id: 'T12.end-of-a-line',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [a, b] = rng.shuffle([2, 3, 4, 5, 6, 8]).slice(0, 2) as [number, number];
    const H = 2 * a * b * rng.step(5, 30, 5);
    const onX = rng.bool();
    const [own, other] = onX ? [a, b] : [b, a];
    const axis = onX ? 'X' : 'Y';
    const g = pickGoods(rng);
    return {
      text: `To draw the limit ${limitText(le(a, b, H))} (${g.resources[0]}) on a graph, you join its two ends on the axes. At what figure does the line meet the ${axis} axis?`,
      conventions: ['x is measured along the X axis and y along the Y axis.'],
      hints: [`On the ${axis} axis the other variable is nil.`],
      working: [
        { title: 'Put the other variable at nil', text: `${own}${onX ? 'x' : 'y'} = ${count(H)}` },
        { title: 'Divide', text: `${count(H)} ÷ ${own} = ${count(H / own)}` },
      ],
      explanation: `At ${pointText(onX ? [H / a, 0] : [0, H / b])} all the hours go to one product. The other end is ${pointText(onX ? [0, H / b] : [H / a, 0])}.`,
      answer: H / own,
      errors: wholeOnly([
        err(H / other, 'Gave the end on the other axis.', `On the ${axis} axis it is ${onX ? 'y' : 'x'} that is nil.`, true),
        ...(whole(H / (a + b)) ? [err(H / (a + b), 'Divided by both coefficients together.', 'Only one of the products is made at the end of the line.')] : []),
        err(H, 'Gave the hours themselves.', 'The hours must be divided by what one unit takes.'),
        err((H / a + H / b) / 2, 'Took the middle of the two ends.', 'Each end has its own figure.'),
        err(H / (a * b), 'Divided by both coefficients in turn.', 'Divide only by the coefficient of the variable that is left.'),
      ]),
    };
  },
  check: (q) => {
    const l = at(limitsIn(q.prompt.text), 0);
    return /meet the X/.test(q.prompt.text) ? l.rhs / l.a : l.rhs / l.b;
  },
});

const limitsBroken = computedTextTemplate({
  id: 'T12.limit-that-a-plan-breaks',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const g = pickGoods(rng);
    const [a1, b1, a2, b2] = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
    const p: Point = [rng.step(20, 90, 5), rng.step(20, 90, 5)];
    const broken = rng.int(0, 3);
    const takes = (a: number, b: number) => a * p[0] + b * p[1];
    const room = () => rng.step(5, 40, 5);
    const limits = [
      le(a1, b1, takes(a1, b1) + (broken === 0 ? -1 : 1) * room()),
      le(a2, b2, takes(a2, b2) + (broken === 1 ? -1 : 1) * room()),
      ge(1, 1, takes(1, 1) + (broken === 2 ? 1 : -1) * room()),
    ];
    if (a1 / b1 === a2 / b2 || limits.some((l) => l.rhs <= 0) || corners(limits).length < 3) return null;
    const names = [g.resources[0], g.resources[1], 'the least order'];
    const options = [`Only the limit on ${names[0]}`, `Only the limit on ${names[1]}`, 'Only the limit on the least order', 'None of them; the plan is feasible'];
    const tests = limits.map((l, i) => ({ title: cap(at(names, i)), text: `${sumText([l.a, l.b])} = ${count(takes(l.a, l.b))}, which is ${takes(l.a, l.b) < l.rhs ? 'less than' : takes(l.a, l.b) > l.rhs ? 'more than' : 'just'} ${count(l.rhs)}, so the limit is ${keeps(l, p) ? 'kept' : 'broken'}` }));
    const why = (i: number) => `${at(tests, i === 3 ? broken : i).text}.`;
    const key = broken === 3 ? 2 : 3;
    const slip = ['Took the use of these hours as too high.', 'Took the use of these hours as too high.', 'Read ≥ as if it were ≤.', 'Did not test every limit.'];
    return {
      text: `${pickFirm(rng)} makes x ${g.x} and y ${g.y} under these limits:\n${limitText(at(limits, 0))} (${names[0]})\n${limitText(at(limits, 1))} (${names[1]})\n${limitText(at(limits, 2))} (least order, in pieces)\n\nWhich of them does the plan ${pointText(p)} break?`,
      conventions: ['A plan is written (x, y).'],
      hints: ['Put the plan into each line and compare both sides.'],
      working: tests,
      explanation: broken === 3 ? 'The plan keeps every limit, so its point lies in the feasible region.' : `The plan breaks one limit, and that is enough to put its point outside the feasible region.`,
      correct: at(options, broken),
      errors: options.flatMap((o, i) => (i === broken ? [] : [err(o, at(slip, i), why(i), i === key ? true : undefined)])),
    };
  },
  check: (q) => {
    const limits = limitsIn(q.prompt.text);
    const p = at(pointsIn(q.prompt.text), 0);
    const bad = limits.filter((l) => (l.sense === '<=' ? l.a * p[0] + l.b * p[1] > l.rhs : l.a * p[0] + l.b * p[1] < l.rhs));
    if (bad.length === 0) return 'None of them; the plan is feasible';
    const i = limits.indexOf(at(bad, 0));
    const names = [...q.prompt.text.matchAll(/\d \((\w+ hours)\)/g)].map((m) => m[1]);
    return bad.length > 1 ? 'several' : i === 2 ? 'Only the limit on the least order' : `Only the limit on ${names[i]}`;
  },
});

// ---------------------------------------------------------------- c4: corners and the best plan

const trueCorner = computedTextTemplate({
  id: 'T12.corner-of-the-region',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const m = drawMix(rng);
    if (!m) return null;
    const g = pickGoods(rng);
    const outside = rng.shuffle(falseCorners(m.limits, m.points));
    const cross = outside.find((q) => q[0] > 0 && q[1] > 0);
    const ends = outside.filter((q) => q !== cross).slice(0, 2);
    const right = rng.pick(m.points.filter((q) => q[0] + q[1] > 0 && (rng.bool(0.3) || (q[0] > 0 && q[1] > 0))));
    if (!cross || ends.length < 2 || !right) return null;
    const why = (q: Point) => {
      const i = m.limits.findIndex((l) => !keeps(l, q));
      const l = at(m.limits, i);
      return `At ${pointText(q)}, ${sumText([l.a, l.b])} comes to ${count(l.a * q[0] + l.b * q[1])}, more than ${count(l.rhs)}.`;
    };
    return {
      text: `x ${g.x} and y ${g.y} are made under these limits:\n${m.limits.map((l, i) => `${limitText(l)} (${g.resources[i]})`).join('\n')}\nx, y ≥ 0\n\nWhich of these points is a corner of the feasible region?`,
      conventions: ['A point is written (x, y).'],
      hints: ['Every one of these points lies on two lines. That is not enough: which one keeps all the limits?'],
      working: [right, cross, ...ends].map((q) => ({ title: pointText(q), text: m.limits.every((l) => keeps(l, q)) ? `${m.limits.map((l) => `${sumText([l.a, l.b])} = ${count(l.a * q[0] + l.b * q[1])}`).join(', ')}: all limits are kept` : why(q) })),
      explanation: `${pointText(right)} lies where two lines meet and keeps every limit. The other points lie where lines meet too, but outside the region.`,
      correct: pointText(right),
      errors: [
        err(pointText(cross), 'Took a crossing of two lines without testing the third limit.', why(cross), true),
        ...ends.map((q) => err(pointText(q), q[0] > 0 && q[1] > 0 ? 'Took any crossing of two lines as a corner.' : 'Took the end of one line without testing the others.', why(q))),
      ],
    };
  },
  check: (q) => {
    const limits = limitsIn(q.prompt.text);
    const fits = q.options.filter((o) => feasible(limits, at(pointsIn(o.text), 0)));
    const own = fits[0];
    return fits.length === 1 && own && corners(limits).some((c) => pointText(c) === own.text) ? own.text : 'not one corner';
  },
});

const fromCorners = figureTemplate({
  id: 'T12.best-of-the-corners',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const m = drawMix(rng);
    if (!m) return null;
    const g = pickGoods(rng);
    const z: Point = [rng.step(10, 90, 5), rng.step(10, 90, 5)];
    const worths = m.points.map((p) => worthAt(z, p));
    const best = Math.max(...worths);
    const second = [...worths].sort((a, b) => b - a)[1] as number;
    if (worths.filter((w) => w === best).length > 1) return null;
    const most = Math.max(...m.points.map((p) => p[0] + p[1]));
    const [X, Y] = [Math.max(...m.points.map((p) => p[0])), Math.max(...m.points.map((p) => p[1]))];
    const units = ((p: Point) => p[0] + p[1])(m.points[worths.indexOf(best)] as Point);
    const byUnits = worthAt(z, m.points.find((p) => p[0] + p[1] === most) as Point);
    return {
      text: `A graph for x ${g.x} and y ${g.y} has a feasible region with the corners ${m.points.map(pointText).join(', ')}. ${cap(g.oneX)} contributes ${rupees(z[0])} and ${g.oneY} ${rupees(z[1])}. What is the highest contribution that a plan can earn?`,
      conventions: ['A corner is written (x, y).'],
      hints: ['Work out the contribution at each corner.'],
      working: m.points.map((p) => ({ title: pointText(p), text: worthText(z, p) })),
      explanation: `The best plan is found at a corner. The highest of the five figures is ${rupees(best)}.`,
      answer: best,
      errors: wholeOnly([
        err(worthAt(z, [X, Y]), 'Took the highest x and the highest y from different corners.', `The plan ${pointText([X, Y])} is not in the region. Both figures must come from one corner.`, true),
        err(units * Math.max(...z), 'Used the higher contribution for every unit of the plan.', 'Each product has a contribution of its own.'),
        err(byUnits, 'Chose the corner with the most units.', 'Units do not count alike. Multiply each by its contribution.'),
        err(second, 'Stopped before testing every corner.', 'Another corner earns more.'),
        err(X * z[0], 'Made only the first product.', 'Test the corners where both are made as well.'),
        err(Y * z[1], 'Made only the second product.', 'Test the corners where both are made as well.'),
      ]),
    };
  },
  check: (q) => {
    const [c = NaN, d = NaN] = amounts(q);
    return Math.max(...pointsIn(q.prompt.text).map((p) => c * p[0] + d * p[1]));
  },
});

const bestOfThree = figureTemplate({
  id: 'T12.best-plan-under-three-limits',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = drawMix(rng);
    if (!m) return null;
    const g = pickGoods(rng);
    const z: Point = [rng.step(10, 90, 5), rng.step(10, 90, 5)];
    const b = bestPlan(m.limits, z, 'max');
    if (b.status !== 'one' || at(b.at, 0)[0] === 0 || at(b.at, 0)[1] === 0) return null;
    const outside = falseCorners(m.limits, m.points).filter((q) => q[0] > 0 && q[1] > 0).map((q) => worthAt(z, q));
    const above = outside.filter((w) => w > b.value).sort((p, q) => p - q)[0];
    const rest = m.points.filter((p) => !samePoint(p, at(b.at, 0))).map((p) => ({ p, w: worthAt(z, p) })).sort((p, q) => q.w - p.w);
    const alone = Math.max(...m.points.filter((p) => p[0] === 0 || p[1] === 0).map((p) => worthAt(z, p)));
    if (above === undefined) return null;
    return {
      text: `Find the highest contribution, in rupees, for x ${g.x} and y ${g.y}:\n${modelText('Maximise', z, m.limits.map((limit, i) => ({ limit, name: at(g.resources, i) })))}`,
      conventions: [MODEL],
      hints: ['Find where the lines cross, two at a time.', 'Leave out every crossing that breaks the third limit.'],
      working: [
        { title: 'Corners of the region', text: m.points.map(pointText).join(', ') },
        ...m.points.filter((p) => p[0] + p[1] > 0).map((p) => ({ title: pointText(p), text: worthText(z, p) })),
      ],
      explanation: `The best corner is ${pointText(at(b.at, 0))}, with ${rupees(b.value)}.`,
      answer: b.value,
      errors: wholeOnly([
        err(above, 'Used a crossing of two lines that breaks the third limit.', 'A corner must keep every limit, so test the crossing in the third line as well.', true),
        err(at(rest, 0).w, `Stopped at the corner ${pointText(at(rest, 0).p)}.`, 'Another corner earns more.'),
        err(at(rest, 1).w, `Stopped at the corner ${pointText(at(rest, 1).p)}.`, 'Other corners earn more.'),
        err(alone, 'Made only one of the products.', 'The two together use the hours better.'),
        err(m.points.filter((p) => p[0] === 0 || p[1] === 0).reduce((t, p) => t + worthAt(z, p), 0), 'Added the results of making x only and y only.', 'The same hours cannot be used twice.'),
        err((at(b.at, 0)[0] + at(b.at, 0)[1]) * Math.max(...z), 'Used the higher contribution for every unit of the plan.', 'Each product has a contribution of its own.'),
        ...outside.filter((w) => w !== above).map((w) => err(w, 'Used a crossing that lies outside the region.', 'A corner must keep every limit.')),
      ]),
    };
  },
  check: (q) => bestPlan(limitsIn(q.prompt.text), worthsIn(q.prompt.text), 'max').value,
});

// ---------------------------------------------------------------- c5: least cost

const KINDS_OF_MIX = [
  ['kg of bran', 'kg of oilcake', 'protein', 'minerals'],
  ['bags of compost', 'bags of neem mix', 'nitrogen', 'potash'],
  ['hours of mill A', 'hours of mill B', 'coarse flour, in tonnes', 'fine flour, in tonnes'],
  ['press notices', 'radio spots', 'city homes', 'village homes'],
] as const;

const cheapestCorner = figureTemplate({
  id: 'T12.cheapest-of-the-corners',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = drawNeeds(rng);
    if (!m) return null;
    const [u, v] = rng.pick(KINDS_OF_MIX);
    // Least purchases of each kind move every corner away from the axes.
    const shift: Point = [rng.step(5, 20, 5), rng.step(5, 20, 5)];
    const points = m.points.map(([x, y]): Point => [x + shift[0], y + shift[1]]);
    const z: Point = [rng.step(10, 60, 5), rng.step(10, 60, 5)];
    const costs = points.map((p) => worthAt(z, p));
    const least = Math.min(...costs);
    if (costs.filter((c) => c === least).length > 1) return null;
    const fewest = Math.min(...points.map((p) => p[0] + p[1]));
    const sorted = [...costs].sort((a, b) => a - b);
    return {
      text: `x ${u} and y ${v} are bought to meet several needs at the lowest cost. The feasible region is open: it goes on without end, away from the axes. Its corners are ${points.map(pointText).join(', ')}. One of x costs ${rupees(z[0])} and one of y ${rupees(z[1])}. What is the lowest cost?`,
      conventions: ['A corner is written (x, y).', 'No corner is left out of the list.'],
      hints: ['Work out the cost at each corner.'],
      working: points.map((p) => ({ title: pointText(p), text: worthText(z, p) })),
      explanation: `Costs rise as we go out into the open region, so the cheapest plan is at a corner. The lowest of the three figures is ${rupees(least)}.`,
      answer: least,
      errors: wholeOnly([
        err(worthAt(z, [Math.min(...points.map((p) => p[0])), Math.min(...points.map((p) => p[1]))]), 'Took the lowest x and the lowest y from different corners.', 'That plan lies outside the region and does not meet the needs.', true),
        err(at(sorted, 1), 'Stopped before testing every corner.', 'Another corner costs less.'),
        err(at(sorted, 2), 'Chose the corner with the highest cost.', 'This is a problem of least cost.'),
        err(worthAt(z, points.find((p) => p[0] + p[1] === fewest) as Point), 'Chose the corner with the fewest units.', 'The two kinds differ in cost.'),
        err(at(points, 0)[0] * z[0] + at(points, 1)[1] * z[1], 'Mixed the figures of two corners.', 'Both figures must come from one corner.'),
      ]),
    };
  },
  check: (q) => {
    const [c = NaN, d = NaN] = amounts(q);
    return Math.min(...pointsIn(q.prompt.text).map((p) => c * p[0] + d * p[1]));
  },
});

const leastCost = figureTemplate({
  id: 'T12.least-cost-with-two-needs',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = drawNeeds(rng);
    if (!m) return null;
    const [u, v, one, two] = rng.pick(KINDS_OF_MIX);
    const z: Point = [rng.step(10, 80, 5), rng.step(10, 80, 5)];
    const b = bestPlan(m.limits, z, 'min');
    if (b.status !== 'one') return null;
    const [L, K] = m.limits;
    const ends: Point[] = [[L.rhs / L.a, 0], [K.rhs / K.a, 0], [0, L.rhs / L.b], [0, K.rhs / K.b]];
    const outside = ends.filter((p) => !feasible(m.limits, p));
    const low = Math.min(...outside.map((p) => worthAt(z, p)));
    const costs = m.points.map((p) => worthAt(z, p)).sort((p, q) => p - q);
    const middle = at(b.at, 0)[0] > 0 && at(b.at, 0)[1] > 0;
    if (!middle && rng.bool(0.6)) return null;
    return {
      text: `Find the lowest cost, in rupees, for x ${u} and y ${v}:\n${modelText('Minimise', z, [{ limit: L, name: `need of ${one}` }, { limit: K, name: `need of ${two}` }])}`,
      conventions: [MODEL],
      hints: ['On each axis, both needs must be met. Which end of the two lines does that?', 'The third corner is where the lines cross.'],
      working: m.points.map((p) => ({ title: pointText(p), text: worthText(z, p) })),
      explanation: `The region lies above both lines. Its corners are ${m.points.map(pointText).join(', ')}, and the cheapest is ${pointText(at(b.at, 0))}, at ${rupees(b.value)}.`,
      answer: b.value,
      errors: wholeOnly([
        err(low, 'Used the end of a line that meets one need only.', 'For a plan with one kind only, take the **higher** of the two figures, so that both needs are met.', true),
        err(at(costs, 1), 'Stopped before testing every corner.', 'Another corner costs less.'),
        err(at(costs, 2), 'Took the dearest corner.', 'The aim is the lowest cost.'),
        err((at(b.at, 0)[0] + at(b.at, 0)[1]) * Math.min(...z), 'Used the lower price for every unit of the plan.', 'Each kind has a price of its own.'),
        ...outside.map((p) => err(worthAt(z, p), 'Met one need and left the other unmet.', 'Every need has to be met.')),
      ]),
    };
  },
  check: (q) => bestPlan(limitsIn(q.prompt.text), worthsIn(q.prompt.text), 'min').value,
});

// ---------------------------------------------------------------- c6: slack and surplus

const surplus = computedTextTemplate({
  id: 'T12.slack-or-surplus-of-a-plan',
  conceptId: 'c6',
  difficulty: 'easy',
  build(rng) {
    const g = pickGoods(rng);
    const need = rng.bool();
    const [a, b] = [rng.int(2, 7), rng.int(2, 7)];
    const p: Point = [rng.step(10, 60, 5), rng.step(10, 60, 5)];
    const used = a * p[0] + b * p[1];
    const gap = rng.step(10, 60, 5);
    const l = need ? ge(a, b, used - gap) : le(a, b, used + gap);
    if (l.rhs <= 0 || l.rhs === gap || a === b) return null;
    const what = need ? 'hours of paid work promised to the staff' : g.resources[rng.int(0, 2)];
    const [own, other] = need ? ['surplus', 'slack'] : ['slack', 'surplus'];
    return {
      text: `The limit ${limitText(l)} stands for ${need ? `the ${what}, which must be reached` : what}. Here x is the number of ${g.x} and y the number of ${g.y}. The plan is ${count(p[0])} ${g.x} and ${count(p[1])} ${g.y}. What can be said of this limit?`,
      hints: ['Put the plan into the left side and compare.'],
      working: [
        { title: 'Left side', text: `${a} × ${p[0]} + ${b} × ${p[1]} = ${count(used)}` },
        { title: 'Compare', text: need ? `${count(used)} − ${count(l.rhs)} = ${count(gap)} above the least figure` : `${count(l.rhs)} − ${count(used)} = ${count(gap)} not used` },
      ],
      explanation: `A ${own} of ${count(gap)} hours. What a plan leaves unused of a “≤” limit is slack. What it gives above a “≥” limit is surplus.`,
      correct: `It has a ${own} of ${count(gap)} hours`,
      errors: [
        err(`It has a ${other} of ${count(gap)} hours`, 'Used the wrong name.', need ? 'Slack belongs to a “≤” limit. Above a “≥” limit there is surplus.' : 'Surplus belongs to a “≥” limit. Under a “≤” limit there is slack.', true),
        err(`It has a ${own} of ${count(used)} hours`, 'Gave the hours of the plan.', 'Compare them with the right side of the limit.'),
        err('It is binding, with nothing to spare', 'Took the limit as just met.', `The plan takes ${count(used)} hours, and the limit stands at ${count(l.rhs)}.`),
      ],
    };
  },
  check: (q) => {
    const l = at(limitsIn(q.prompt.text), 0);
    const [x, y] = [grab(q, /plan is ([\d,]+)/), grab(q, /plan is [\d,]+ \w+ and ([\d,]+)/)];
    return `It has a ${l.sense === '>=' ? 'surplus' : 'slack'} of ${count(spare(l, [x, y]))} hours`;
  },
});

const slackAtBest = computedTextTemplate({
  id: 'T12.unused-hours-in-the-best-plan',
  conceptId: 'c6',
  difficulty: 'complex',
  build: again(30, (rng) => {
    const m = drawMix(rng);
    if (!m) return null;
    const g = pickGoods(rng);
    const z: Point = [rng.step(10, 90, 5), rng.step(10, 90, 5)];
    const b = bestPlan(m.limits, z, 'max');
    if (b.status !== 'one') return null;
    const p = at(b.at, 0);
    const loose = m.limits.map((l, i) => ({ l, i, s: spare(l, p) })).filter((x) => x.s > 0);
    if (loose.length !== 1 || p[0] === 0 || p[1] === 0) return null;
    const { l, i, s } = at(loose, 0);
    if (l.a === 0 || l.b === 0) return null;
    const names = m.limits.map((_, k) => at(g.resources, k));
    const others = m.points.filter((q) => !samePoint(q, p) && q[0] + q[1] > 0 && spare(l, q) > 0 && spare(l, q) !== s);
    const used = l.rhs - s;
    const slips = [
      ...others.map((q) => err(spare(l, q), `Took the corner ${pointText(q)} as the best plan.`, 'Another corner has a higher contribution.')),
      err(l.rhs - l.a * p[1] - l.b * p[0], 'Exchanged the quantities of the two products.', `${pointText(p)} means ${p[0]} ${g.x} and ${p[1]} ${g.y}.`),
      err(used, 'Gave the hours that are used.', 'Take them from the hours there are.'),
      err(l.rhs - l.a * p[0], 'Left out the hours of the second product.', 'Both products take these hours.'),
      err(l.rhs - l.b * p[1], 'Left out the hours of the first product.', 'Both products take these hours.'),
      err(l.rhs - p[0] - p[1], 'Took off units in place of hours.', 'Multiply the units by the hours each takes.'),
    ].filter((e, k, all) => e.value > 0 && Math.abs(e.value - s) >= 2 && all.findIndex((x) => x.value === e.value) === k);
    if (others.length === 0) return null;
    const nil = rng.bool();
    const none = err(0, 'Took every limit as used up in the best plan.', 'Two lines cross at the best corner. The third passes elsewhere, so its hours are not all used.');
    const chosen = nil ? [none, ...rng.shuffle(slips).slice(0, 2)] : [slips[0] as (typeof slips)[0], ...rng.shuffle(slips.slice(1)).slice(0, 2)];
    if (chosen.length < 3) return null;
    return {
      text: `x ${g.x} and y ${g.y} are planned with this model, where Z is the contribution in rupees:\n${modelText('Maximise', z, m.limits.map((limit, k) => ({ limit, name: at(names, k) })))}\n\nHow many ${names[i]} are left unused by the best plan?`,
      conventions: [MODEL],
      hints: ['Find the best corner first.', `Then see what it takes of the ${names[i]}.`],
      working: [
        { title: 'Corners', text: m.points.map((q) => `${pointText(q)}: ${rupees(worthAt(z, q))}`).join('; ') },
        { title: `${cap(at(names, i))} in the best plan`, text: `${l.a} × ${p[0]} + ${l.b} × ${p[1]} = ${count(used)}` },
        { title: 'Slack', text: `${count(l.rhs)} − ${count(used)} = ${count(s)}` },
      ],
      explanation: `The best plan is ${pointText(p)}. It uses up the other two limits and leaves ${count(s)} ${s === 1 ? at(names, i).slice(0, -1) : names[i]}.`,
      correct: hoursText(s),
      errors: chosen.map((e, k) => err(hoursText(e.value), e.mistake, e.why, k === 0 ? true : undefined)),
    };
  }),
  check: (q) => {
    const limits = limitsIn(q.prompt.text);
    const p = at(bestPlan(limits, worthsIn(q.prompt.text), 'max').at, 0);
    const name = /How many (\w+ hours)/.exec(q.prompt.text)?.[1];
    const names = [...q.prompt.text.matchAll(/\d \((\w+ hours)\)/g)].map((m) => m[1]);
    return hoursText(spare(at(limits, names.indexOf(name)), p));
  },
});

// ---------------------------------------------------------------- c7: idle limits and special cases

const idleLimit = computedTextTemplate({
  id: 'T12.limit-that-never-bites',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const m = drawMix(rng);
    if (!m) return null;
    const g = pickGoods(rng);
    const none = rng.bool(0.25);
    const limits = [...m.limits];
    if (!none) {
      // Push the third line outwards until it touches the region of the other two nowhere.
      const [one, two, three] = m.limits;
      const most = Math.max(...corners([one, two]).map((p) => three.a * p[0] + three.b * p[1]));
      limits[2] = le(three.a, three.b, Math.ceil(most / 5) * 5 + 5 * rng.int(1, 5));
    }
    const order = rng.shuffle([0, 1, 2]);
    const shown = order.map((i) => at(limits, i));
    const idle = shown.findIndex((_, i) => redundant(shown, i));
    if ((idle === -1) !== none) return null;
    const names = shown.map((_, i) => at(g.resources, i));
    const options = [...names.map((n) => `The limit on ${n}`), 'None of them; each limit cuts the region'];
    const ends = shown.map((l) => [l.a === 0 ? null : l.rhs / l.a, l.b === 0 ? null : l.rhs / l.b] as const);
    const rest = shown.filter((_, i) => i !== idle);
    const l = none ? null : at(shown, idle);
    const far = l ? corners(rest).reduce((p, q) => (l.a * q[0] + l.b * q[1] > l.a * p[0] + l.b * p[1] ? q : p)) : null;
    const why = l && far
      ? `With the other two limits alone, ${sumText([l.a, l.b])} can never pass ${count(l.a * far[0] + l.b * far[1])}, so a limit of ${count(l.rhs)} never bites.`
      : 'Each line passes through the region that the other two would leave, so each cuts a piece off.';
    if (far && !whole(l!.a * far[0] + l!.b * far[1])) return null;
    const highest = shown.reduce((k, x, i) => (i !== idle && x.rhs > at(shown, k).rhs ? i : k), idle === 0 ? 1 : 0);
    const right = none ? 3 : idle;
    return {
      text: `x ${g.x} and y ${g.y} are made under these limits:\n${shown.map((x, i) => `${limitText(x)} (${names[i]})`).join('\n')}\nx, y ≥ 0\n\nOne of the limits may be redundant: leaving it out would not change the feasible region. Which one is it?`,
      hints: ['Find the ends of each line on the axes, and where the lines cross.', 'A line that lies wholly outside the others is redundant.'],
      working: [
        { title: 'Ends of the lines', text: shown.map((_, i) => `${names[i]}: ${[at(ends, i)[0] === null ? '' : `x = ${tenth(at(ends, i)[0] as number)}`, at(ends, i)[1] === null ? '' : `y = ${tenth(at(ends, i)[1] as number)}`].filter(Boolean).join(', ')}`).join('; ') },
        { title: 'Test', text: why },
      ],
      explanation: why,
      correct: at(options, right),
      errors: options.flatMap((o, i) => (i === right ? [] : [err(
        o,
        i === 3 ? 'Took it that every limit matters.' : i === highest ? 'Went by the highest figure on the right side.' : 'Took a line that does cut the region.',
        why,
        i === (right === highest ? 3 : highest) ? true : undefined,
      )])),
    };
  },
  check: (q) => {
    const limits = limitsIn(q.prompt.text);
    const names = [...q.prompt.text.matchAll(/\d \((\w+ hours)\)/g)].map((m) => m[1]);
    // The region without a limit has the same corners as with it.
    const list = (ls: readonly Limit[]) => corners(ls).map((p) => p.map((v) => toDecimals(v, 6)).join()).sort().join('|');
    const same = limits.map((_, i) => list(limits) === list(limits.filter((_l, k) => k !== i)) && bestPlan(limits.filter((_l, k) => k !== i), [1, 1], 'max').status !== 'endless');
    return same.filter(Boolean).length > 1 ? 'several' : same.includes(true) ? `The limit on ${names[same.indexOf(true)]}` : 'None of them; each limit cuts the region';
  },
});

const OUTCOMES = {
  one: 'Exactly one plan is the best',
  many: 'Many plans are equally good and the best',
  none: 'No plan can keep all of the limits',
  endless: 'Z can be raised without any end',
} as const;
type Outcome = keyof typeof OUTCOMES;
const WHY: Record<Outcome, string> = {
  one: 'One corner earns more than every other plan.',
  many: 'The profit line runs along an edge of the region, so both ends of that edge and all plans between them earn the same.',
  none: 'The limits contradict each other, so there is no feasible region.',
  endless: 'The region is open in a direction in which Z rises.',
};
const specialCase = computedTextTemplate({
  id: 'T12.what-the-graph-will-show',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const kind = rng.pick(['one', 'many', 'none', 'endless'] as const);
    let limits: Limit[];
    let z: Point = [rng.step(5, 60, 5), rng.step(5, 60, 5)];
    if (kind === 'endless') {
      const [a, b] = [rng.int(1, 3), rng.int(1, 3)];
      limits = [{ a, b: -b, sense: '<=', rhs: rng.step(10, 60, 5) }, ge(rng.int(1, 3), rng.int(1, 3), rng.step(20, 80, 5))];
      if (rng.bool()) limits.push(ge(1, 0, rng.step(5, 20, 5)));
    } else {
      const m = drawMix(rng);
      if (!m) return null;
      const [one, two] = m.limits;
      if (kind === 'none') {
        const most = Math.max(...m.points.map((p) => p[0] + p[1]));
        limits = [one, two, ge(1, 1, Math.ceil(most / 5) * 5 + 5 * rng.int(1, 4))];
      } else {
        const least = ge(1, 1, 5 * rng.int(2, 5));
        limits = [one, two, least];
        const k = rng.pick([5, 10, 15]);
        if (kind === 'many') z = rng.bool() ? [one.a * k, one.b * k] : [two.a * k, two.b * k];
      }
    }
    const b = bestPlan(limits, z, 'max');
    if (b.status !== kind) return null;
    const points = corners(limits);
    const more = {
      one: () => `Corners: ${points.map((p) => `${pointText(p)} ${rupees(worthAt(z, p))}`).join('; ')}`,
      many: () => `The corners ${b.at.map(pointText).join(' and ')} both earn ${rupees(b.value)}`,
      none: () => `Under the first two limits, x + y can reach ${tenth(bestPlan(limits.slice(0, 2), [1, 1], 'max').value)} at most, but ${count(at(limits, 2).rhs)} is asked for`,
      endless: () => 'Let y grow. The left side of the first limit falls, and the other limits ask for no less of y. So nothing stops y, and Z grows with it',
    }[kind]();
    if (!points.every((p) => whole(...p)) && kind !== 'none' && kind !== 'endless') return null;
    const key: Outcome = kind === 'one' ? 'many' : kind === 'many' ? 'one' : kind === 'none' ? 'endless' : 'none';
    return {
      text: `${modelText('Maximise', z, limits.map((limit, i) => ({ limit, name: `limit ${i + 1}` })))}\n\nWhat will the graph of this model show?`,
      conventions: ['Z is a contribution in rupees.'],
      hints: ['Is there any point that keeps all the limits?', 'Compare the slope of the profit line with the slopes of the limits.'],
      working: [{ title: 'Test', text: more }],
      explanation: `${OUTCOMES[kind]}. ${WHY[kind]}`,
      correct: OUTCOMES[kind],
      errors: (Object.keys(OUTCOMES) as Outcome[]).filter((o) => o !== kind).map((o) =>
        err(OUTCOMES[o], { one: 'Did not look for a special case.', many: 'Saw an edge of equal plans where there is none.', none: 'Missed the plans that keep every limit.', endless: 'Overlooked a limit that holds Z back.' }[o], `${more}. ${WHY[kind]}`, o === key ? true : undefined)),
    };
  },
  check: (q) => OUTCOMES[bestPlan(limitsIn(q.prompt.text), worthsIn(q.prompt.text), 'max').status],
});

// ---------------------------------------------------------------- c8: the profit line

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const ratio = (a: number, b: number) => (b / gcd(a, b) === 1 ? String(a / gcd(a, b)) : `${a / gcd(a, b)}/${b / gcd(a, b)}`);
const slope = computedTextTemplate({
  id: 'T12.slope-of-the-profit-line',
  conceptId: 'c8',
  difficulty: 'medium',
  build(rng) {
    const g = pickGoods(rng);
    const [c, d] = [rng.step(10, 90, 5), rng.step(10, 90, 5)];
    if (c === d) return null;
    const s = ratio(c, d);
    return {
      text: `${cap(g.oneX)} contributes ${rupees(c)} and ${g.oneY} ${rupees(d)}. On the graph, x (${g.x}) runs along the horizontal axis and y (${g.y}) along the vertical axis. What is the slope of a line that joins plans of equal contribution?`,
      hints: ['Write Z = cx + dy with y alone on one side.', `If one more unit of x is made, by how much must y fall to keep Z the same?`],
      working: [
        { title: 'Solve for y', text: `${rupees(d)} × y = Z − ${rupees(c)} × x, so y = Z/${d} − (${c}/${d})x` },
        { title: 'Slope', text: `−${c}/${d} = −${s}` },
      ],
      explanation: `The slope is −${s}. One more of the ${g.x} earns ${rupees(c)}, and the same sum is lost by making ${s} fewer ${g.y}.`,
      correct: `−${s}`,
      errors: [
        err(`−${ratio(d, c)}`, 'Turned the fraction upside down.', `The contribution of x goes on top: y changes by ${c}/${d} for each unit of x.`, true),
        err(s, 'Lost the minus sign.', 'More of x means less of y, so the line falls.'),
        err(ratio(d, c), 'Turned the fraction upside down and lost the minus sign.', `More of x means less of y, by ${s} for each unit of x.`),
      ],
    };
  },
  check: (q) => {
    const [c = NaN, d = NaN] = amounts(q);
    return `−${ratio(c, d)}`;
  },
});

const equalEdge = figureTemplate({
  id: 'T12.contribution-that-makes-an-edge-best',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = drawMix(rng);
    if (!m) return null;
    const g = pickGoods(rng);
    const l = rng.pick(m.limits);
    if (l.a === 0 || l.b === 0 || l.a === l.b) return null;
    const ends = m.points.filter((p) => spare(l, p) === 0);
    const d = l.a * l.b * rng.pick([2, 3, 4, 5, 10]);
    const c = (d * l.a) / l.b;
    if (ends.length !== 2 || d < 20 || d > 200 || c > 300) return null;
    const [p, r] = ends as [Point, Point];
    return {
      text: `An edge of a feasible region for x ${g.x} and y ${g.y} lies on the line ${sumText([l.a, l.b])} = ${count(l.rhs)}. It runs from ${pointText(p)} to ${pointText(r)}. ${cap(g.oneY)} contributes ${rupees(d)}. At what contribution of ${g.oneX} would every plan on this edge earn the same?`,
      conventions: ['Points are written (x, y).'],
      hints: ['The profit line must have the same slope as the edge.', 'Or set the contributions of the two ends equal.'],
      working: [
        { title: 'Slope of the edge', text: `−${l.a}/${l.b}` },
        { title: 'Slope of the profit line', text: `−c/${d}, where c is the contribution wanted` },
        { title: 'Equal', text: `c = ${d} × ${l.a} ÷ ${l.b} = ${rupees(c)}` },
      ],
      explanation: `At ${rupees(c)} the profit line runs along the edge. Check: ${worthText([c, d], p)}, and ${worthText([c, d], r)}.`,
      answer: c,
      errors: wholeOnly([
        err((d * l.b) / l.a, 'Turned the ratio of the coefficients round.', `${cap(g.oneX)} takes ${l.a} for every ${l.b} of ${g.oneY}, so its contribution must be ${l.a}/${l.b} of the other.`, true),
        err(d, 'Asked for equal contributions.', 'The two products do not use the limit equally.'),
        err(l.a * d, 'Multiplied and did not divide.', `Divide by ${l.b} as well.`),
        err(d + l.a - l.b, 'Added the difference of the coefficients.', 'The contributions must be in the same ratio as the coefficients.'),
        err((d * p[1]) / Math.max(r[0], 1), 'Set the y of one end against the x of the other.', 'Each end has both products in it, so use the whole plan.'),
      ]),
    };
  },
  check: (q) => {
    const [p, r] = pointsIn(q.prompt.text) as [Point, Point];
    // c·x1 + d·y1 = c·x2 + d·y2
    return (at(amounts(q), 0) * (p[1] - r[1])) / (r[0] - p[0]);
  },
});

const range = figureTemplate({
  id: 'T12.how-far-a-contribution-may-rise',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a1, b1, a2, b2] = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
    if (a1 * b2 <= a2 * b1) return null;
    const p: Point = [rng.step(10, 80, 5), rng.step(10, 80, 5)];
    const limits = [le(a1, b1, a1 * p[0] + b1 * p[1]), le(a2, b2, a2 * p[0] + b2 * p[1])];
    const d = b1 * b2 * rng.step(5, 20, 5);
    const [low, high] = [(d * a2) / b2, (d * a1) / b1];
    const c = Math.round((low + high) / 2 / 5) * 5;
    if (c <= low || c >= high || d > 300 || high - low < 6 || high > 600) return null;
    const g = pickGoods(rng);
    const up = rng.bool(0.6);
    return {
      text: `x ${g.x} and y ${g.y} are planned with this model, where Z is the contribution in rupees:\n${modelText('Maximise', [c, d], limits.map((limit, i) => ({ limit, name: at(g.resources, i) })))}\n\nThe best plan is ${pointText(p)}. ${up ? 'How high may the contribution of x rise' : 'How low may the contribution of x fall'} before this plan stops being a best one?`,
      conventions: [`The contribution of y stays at ${rupees(d)}, and the limits do not change.`, 'At the figure asked for, another corner earns just as much.'],
      hints: ['The plan stays the best while the profit line is flatter than one limit and steeper than the other.', 'Find the contribution at which the profit line runs along a limit.'],
      working: [
        { title: 'Slopes', text: `First limit −${new Fraction(a1, b1).toString()}, second limit −${new Fraction(a2, b2).toString()}, profit line −c/${d}` },
        { title: 'Along the first limit', text: `c = ${d} × ${a1} ÷ ${b1} = ${rupees(high)}` },
        { title: 'Along the second limit', text: `c = ${d} × ${a2} ÷ ${b2} = ${rupees(low)}` },
      ],
      explanation: `The plan is the best for any contribution of x from ${rupees(low)} to ${rupees(high)}. ${up ? `Above ${rupees(high)} it pays to make x only.` : `Below ${rupees(low)} it pays to make y only.`}`,
      answer: up ? high : low,
      errors: wholeOnly([
        err(up ? low : high, 'Gave the other end of the range.', up ? 'That is how low the contribution may fall.' : 'That is how high the contribution may rise.', true),
        err(up ? (d * b1) / a1 : (d * b2) / a2, 'Turned the ratio of the coefficients round.', 'The contribution of x changes with the coefficient of x, so that one goes on top.'),
        err(d, 'Compared the two contributions with each other.', 'They must be compared by what each product takes of the limits.'),
        err(up ? (d * b2) / a2 : (d * b1) / a1, 'Took the other limit, and turned its ratio round.', 'Find the slope of both limits first.'),
        err(up ? high - c : c - low, 'Gave the change and not the figure reached.', `The contribution now is ${rupees(c)}. The question asks how far it may go, not by how much it changes.`),
        err(up ? 2 * c - low : 2 * c - high, 'Took the room on both sides as equal.', 'Each side is set by a limit of its own.'),
      ]),
    };
  },
  check: (q) => {
    const limits = limitsIn(q.prompt.text);
    const [, d] = worthsIn(q.prompt.text);
    const cs = limits.map((l) => (d * l.a) / l.b);
    return /How high/.test(q.prompt.text) ? Math.max(...cs) : Math.min(...cs);
  },
});

export const figureTemplates: Template[] = [
  fromWords, objective, blend, intercept, limitsBroken, trueCorner, fromCorners, bestOfThree, cheapestCorner, leastCost,
  surplus, slackAtBest, idleLimit, specialCase, slope, equalEdge, range,
].map((t) => twoMarks(t));
