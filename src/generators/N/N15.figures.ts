/**
 * N15 figure templates: slopes with two unknowns, linked goods, two plants, a limit put into the function, the Lagrange
 * method and its multiplier. Each `check` tries whole numbers or searches along the limit, without a derivative.
 */
import type { Template } from '../api';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, rupees } from '../C/costing.shared';
import {
  MEDIA, WEEK, WORKS, bestWhole, dip, drawShop, expr, fairHours, fig, hoursEach, limitText, peak, pickHeavy, pickPair, printQuad, printedAs, quadAt, quadFrom, quadOf, readFn, readQuad, same, testFigure, twoMarks, until, working,
  type Pair, type Point, type Quad,
} from './N15.shared';

/** A shop, drawn again until all its plans are whole. */
const shopDrawn = (rng: Rng, sign: 1 | -1) => until(() => drawShop(rng, sign));
const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-9);
const plan = (g: Pair, p: Point) => `${fig(p.x)} ${p.x === 1 ? g.oneX : g.x} and ${fig(p.y)} ${p.y === 1 ? g.oneY : g.y}`;
const LINK_X = 'The other number is held still, so it counts like a fixed number.';

/** A profit function with a top, for questions that need no whole best point. */
function drawQuad(rng: Rng): { a: number; b: number; e: number; g: number; h: number; F: number; f: Quad } | null {
  const [a, b, e] = [rng.int(1, 6), rng.int(1, 6), rng.pick([-5, -4, -3, -2, 2, 3, 4, 5])];
  if (4 * a * b - e * e < 3) return null;
  const [g, h, F] = [10 * rng.int(20, 60), 10 * rng.int(20, 60), 100 * rng.int(4, 30)];
  return { a, b, e, g, h, F, f: quadOf(g, h, a, e, b, F) };
}

// ---------------------------------------------------------------- c1: slopes with two goods

const partial = computedTextTemplate({
  id: 'N15.slope-for-one-good',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const [g, d] = [pickPair(rng), drawQuad(rng)];
    if (!d) return null;
    const forX = rng.bool();
    const [v, o] = forX ? ['x', 'y'] : ['y', 'x'];
    const [lin, own, other, far] = forX ? [d.g, d.a, d.h, d.b] : [d.h, d.b, d.g, d.a];
    return {
      text: `The weekly profit of ${g.firm} from two goods is **P = ${printQuad(d.f)}**. What is the partial derivative ∂P/∂${v}, the slope of profit if only ${v} changes?`,
      conventions: [WEEK(g)],
      hints: [`Treat ${o} like a fixed number. Which terms hold ${v} at all?`],
      working: [{ title: `Terms with ${v}`, text: `${fig(lin)}${v} gives ${fig(lin)}. ${fig(own)}${v}² gives ${fig(2 * own)}${v}. ${fig(Math.abs(d.e))}xy gives ${fig(Math.abs(d.e))}${o}, as ${o} stands beside ${v} like a number.` }, { title: `Terms without ${v}`, text: `${fig(other)}${o}, ${far === 1 ? '' : fig(far)}${o}² and ${fig(d.F)} do not change, so they have no slope here.` }],
      explanation: `${LINK_X} The ${o} in the slope shows the link: what one more ${forX ? g.oneX : g.oneY} brings depends on the number of ${forX ? g.y : g.x}.`,
      correct: expr([lin, ''], [-2 * own, v], [-d.e, o]),
      errors: [
        err(expr([lin - d.e, ''], [-2 * own, v]), `Dropped the ${o} beside ${v}.`, `${fig(Math.abs(d.e))}xy is ${fig(Math.abs(d.e))}${o} times ${v}, so its slope is ${fig(Math.abs(d.e))}${o}.`, true),
        err(expr([lin + other, ''], [-2 * own - d.e, v], [-2 * far - d.e, o]), 'Took the slopes for both goods at once.', `Only ${v} changes. The terms with ${o} alone stand still.`),
        err(expr([lin, ''], [-own, v], [-d.e, o]), 'Forgot to bring the 2 down.', `The slope of ${own === 1 ? '' : own}${v}² is ${2 * own}${v}.`),
        err(expr([lin, ''], [-2 * own, v]), 'Left the link out.', 'The term with xy changes as well.'),
      ],
    };
  },
  check: (q) => {
    const f = quadFrom(q);
    const v = /∂P\/∂(\w)/.exec(q.prompt.text)?.[1];
    const at = (x: number, y: number) => (v === 'x' ? quadAt(f, { x: x + 0.5, y }) - quadAt(f, { x: x - 0.5, y }) : quadAt(f, { x, y: y + 0.5 }) - quadAt(f, { x, y: y - 0.5 }));
    const fits = q.options.filter((o) => [[3, 5], [8, 2], [6, 11]].every(([x, y]) => Math.abs(working(o.text)({ x: x as number, y: y as number }) - at(x as number, y as number)) < 1e-6));
    return fits.length === 1 ? (fits[0]?.text as string) : '';
  },
});

const oneMore = figureTemplate({
  id: 'N15.one-more-of-one-good',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [g, d] = [pickPair(rng), drawQuad(rng)];
    if (!d) return null;
    const [x, y] = [rng.int(5, 30), rng.int(5, 30)];
    const forX = rng.bool();
    const [lin, own, n, other] = forX ? [d.g, d.a, x, y] : [d.h, d.b, y, x];
    const right = lin - 2 * own * n - d.e * other;
    const [no, half, cross] = [lin - 2 * own * n, lin - own * n - d.e * other, forX ? d.h - 2 * d.b * y - d.e * x : d.g - 2 * d.a * x - d.e * y];
    if ([right, no, half, cross].some((v) => v < 12) || new Set([right, no, half, cross]).size < 4) return null;
    return {
      text: `The weekly profit of ${g.firm} is **P = ${printQuad(d.f)}**. The firm now makes ${x} ${g.x} and ${y} ${g.y} a week. About how much would one more **${forX ? g.oneX : g.oneY}** add to profit, by the slope at this plan?`,
      conventions: [WEEK(g), 'The number of the other good stays as it is.'],
      hints: [`Find ∂P/∂${forX ? 'x' : 'y'} first. Then put in both numbers.`],
      working: [{ title: 'Slope', text: `∂P/∂${forX ? 'x' : 'y'} = ${forX ? expr([lin, ''], [-2 * own, 'x'], [-d.e, 'y']) : expr([lin, ''], [-2 * own, 'y'], [-d.e, 'x'])}` }, { title: 'At this plan', text: `${fig(lin)} − ${fig(2 * own)} × ${n} ${d.e > 0 ? '−' : '+'} ${fig(Math.abs(d.e))} × ${other} = ${fig(right)}` }],
      explanation: `About ${rupees(right)}. The ${other} ${forX ? g.y : g.x} ${d.e > 0 ? 'take away' : 'add'} ${rupees(Math.abs(d.e) * other)} of it, for the two goods ${d.e > 0 ? 'press on each other' : 'help each other'}.`,
      answer: right,
      errors: [
        err(no, 'Left the link out.', `The term with xy ${d.e > 0 ? 'lowers' : 'raises'} the slope by ${fig(Math.abs(d.e))} for each unit of the other good.`, true),
        err(half, 'Forgot to bring the 2 down.', `The slope of the square is ${2 * own} times the number of units.`),
        err(cross, 'Took the slope for the other good.', `The question asks for one more ${forX ? g.oneX : g.oneY}.`),
      ],
    };
  },
  check: (q) => {
    const f = quadFrom(q);
    const [x, y] = [grab(q, /now makes (\d+)/), grab(q, /now makes \d+ .+? and (\d+)/)];
    const bigX = /one more \*\*(.+?)\*\*/.exec(q.prompt.text)?.[1] as string;
    const first = /now makes \d+ (.+?) and/.exec(q.prompt.text)?.[1] as string;
    const [dx, dy] = first === `${bigX}s` ? [0.5, 0] : [0, 0.5];
    return quadAt(f, { x: x + dx, y: y + dy }) - quadAt(f, { x: x - dx, y: y - dy });
  },
});

// ---------------------------------------------------------------- c2: linked goods without a limit

/** Two demand functions with a link, unit costs, and a whole best plan. The plans "each good alone" are whole too. */
function drawDemand(rng: Rng, help: 1 | -1) {
  const [a, b] = [rng.int(1, 4), rng.int(1, 4)];
  const [e1, e2] = [rng.int(1, 3), rng.int(1, 3)];
  const e = help * (e1 + e2);
  const best = { x: rng.int(6, 30), y: rng.int(6, 30) };
  const [c, d] = [10 * rng.int(8, 30), 10 * rng.int(8, 30)];
  const [A, B] = [c + 2 * a * best.x + e * best.y, d + 2 * b * best.y + e * best.x];
  const alone = { x: (A - c) / (2 * a), y: (B - d) / (2 * b) };
  if (4 * a * b - e * e < 3 || best.x === best.y || !whole(alone.x, alone.y) || alone.x < 2 || alone.y < 2) return null;
  const [p, q] = [A - a * best.x - help * e1 * best.y, B - help * e2 * best.x - b * best.y];
  if (p < c || q < d) return null;
  const [one, two] = [expr([A, ''], [-a, 'x'], [-help * e1, 'y']), expr([B, ''], [-help * e2, 'x'], [-b, 'y'])];
  return { a, b, e, help, best, alone, c, d, A, B, p, q, one, two, f: quadOf(A - c, B - d, a, e, b) };
}
const demandDrawn = (rng: Rng) => {
  const help = rng.pick([1, -1] as const);
  return until(() => drawDemand(rng, help));
};
const demandText = (g: Pair, d: NonNullable<ReturnType<typeof drawDemand>>) =>
  `${g.firm} sells x ${g.x} at a price of **p = ${d.one}** and y ${g.y} at **q = ${d.two}**. A ${g.oneX} costs ${rupees(d.c)} to make, a ${g.oneY} ${rupees(d.d)}, at any output.`;
const LINKED = (help: number) => (help > 0 ? 'More of one good presses on the price of the other.' : 'More of one good lifts the price of the other.');
const readDemand = (q: { prompt: { text: string } }) => {
  const [c = 0, d = 0] = amounts(q as never);
  const [P, R] = [readQuad(printedAs(q.prompt.text, 'p')), readQuad(printedAs(q.prompt.text, 'q'))];
  return ({ x, y }: Point) => x * (quadAt(P, { x, y }) - c) + y * (quadAt(R, { x, y }) - d);
};

const bestPair = computedTextTemplate({
  id: 'N15.best-plan-for-linked-goods',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const [g, d] = [pickPair(rng), demandDrawn(rng)];
    if (!d) return null;
    const { best, alone, a, b, e, f } = d;
    return {
      text: `${demandText(g, d)} Which weekly plan brings the highest contribution?`,
      conventions: ['Prices are in rupees. x and y are numbers a week. There is no limit on capacity.'],
      hints: ['Write the contribution as one function of x and y. Set both partial derivatives to nil.'],
      working: [
        { title: 'Contribution', text: `(p − ${fig(d.c)})x + (q − ${fig(d.d)})y = ${printQuad(f)}` },
        { title: 'Two slopes', text: `${expr([f.x, ''], [-2 * a, 'x'], [-e, 'y'])} = 0 and ${expr([f.y, ''], [-e, 'x'], [-2 * b, 'y'])} = 0` },
        { title: 'Solution', text: `x = ${best.x}, y = ${best.y}` },
        { title: 'Second test', text: `(−${2 * a}) × (−${2 * b}) − ${Math.abs(e)}² = ${4 * a * b - e * e}, above nil, and −${2 * a} is negative: a top` },
      ],
      explanation: `${plan(g, best)}. ${LINKED(d.help)} So the best plan has ${d.help > 0 ? 'fewer' : 'more'} of both than if each good is planned alone.`,
      correct: plan(g, best),
      errors: [
        err(plan(g, alone), 'Planned each good alone.', `The terms with y in p and with x in q were left out. ${LINKED(d.help)}`, true),
        err(plan(g, { x: alone.x, y: best.y }), `Left the link out for the ${g.x}.`, 'Both partial derivatives hold the link.'),
        err(plan(g, { x: best.x, y: alone.y }), `Left the link out for the ${g.y}.`, 'Both partial derivatives hold the link.'),
        err(plan(g, { x: best.y, y: best.x }), 'Exchanged the two numbers.', `x stands for the ${g.x} and y for the ${g.y}.`),
      ],
    };
  },
  check: (q) => {
    const best = bestWhole(readDemand(q));
    const name = /sells x (.+?) at a price of .+ and y (.+?) at \*\*q/.exec(q.prompt.text) as unknown as string[];
    return `${best.x} ${name[1]} and ${best.y} ${name[2]}`;
  },
});

const pairProfit = figureTemplate({
  id: 'N15.profit-of-two-linked-goods',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [g, d] = [pickPair(rng), demandDrawn(rng)];
    if (!d) return null;
    const { best, alone, f, a, b, e } = d;
    const top = quadAt(f, best);
    const F = 100 * Math.round((top * rng.int(20, 60)) / 10000);
    const apart = quadAt(f, alone);
    if (F < 200 || top - F < 200) return null;
    return {
      text: `${demandText(g, d)} Fixed costs are ${rupees(F)} a week. What is the highest weekly profit?`,
      conventions: ['Prices are in rupees. x and y are numbers a week. There is no limit on capacity.'],
      hints: ['Find the plan at which both partial derivatives are nil. Then work out both prices.'],
      working: [
        { title: 'Two slopes', text: `${expr([f.x, ''], [-2 * a, 'x'], [-e, 'y'])} = 0 and ${expr([f.y, ''], [-e, 'x'], [-2 * b, 'y'])} = 0, so x = ${best.x} and y = ${best.y}` },
        { title: 'Second test', text: `${2 * a} × ${2 * b} − ${Math.abs(e)}² = ${4 * a * b - e * e}, above nil: a top` },
        { title: 'Prices', text: `p = ${fig(d.p)}, q = ${fig(d.q)}` },
        { title: 'Profit', text: `${best.x} × ${fig(d.p - d.c)} + ${best.y} × ${fig(d.q - d.d)} − ${fig(F)} = ${fig(top - F)}` },
      ],
      explanation: `With ${plan(g, best)}, the firm earns ${rupees(top - F)}. ${LINKED(d.help)}`,
      answer: top - F,
      errors: [
        err((f.x * f.x) / (4 * a) + (f.y * f.y) / (4 * b) - F, 'Added up the best results of each good alone.', 'In this way the link between the two goods is lost.', true),
        err(apart - F, 'Took the plan that is best for each good alone.', `${plan(g, alone)} would be made. ${LINKED(d.help)} This was not counted in the plan.`),
        err(top, 'Forgot the fixed costs.', 'They do not move the best plan, but they lower the profit.'),
        err(top - 2 * F, 'Took off the fixed costs once for each good.', 'They come up once for the whole firm.'),
      ],
    };
  },
  check: (q) => {
    const value = readDemand(q);
    return value(bestWhole(value)) - grab(q, /Fixed costs are ₹ ([\d,]+)/);
  },
});

// ---------------------------------------------------------------- c3: the second test

const KINDS = { top: 'A top', bottom: 'A bottom', saddle: 'A saddle point', open: 'The test gives no answer' } as const;
const kind = computedTextTemplate({
  id: 'N15.kind-of-level-point',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const want = rng.pick(['top', 'top', 'bottom', 'bottom', 'saddle', 'saddle', 'saddle', 'open'] as const);
    const s = want === 'top' ? -1 : want === 'bottom' ? 1 : rng.pick([-1, 1]);
    const [A, C] = want === 'open' ? rng.pick([[2, 8], [4, 9], [3, 12], [2, 18], [4, 16], [9, 16]] as const) : [rng.int(2, 12), rng.int(2, 12)];
    const root = Math.sqrt(A * C);
    const size = want === 'open' ? root : want === 'saddle' ? rng.int(Math.floor(root) + 1, Math.floor(root) + 5) : rng.int(1, Math.ceil(root) - 1);
    const B = size * rng.pick([-1, 1]);
    const D = A * C - B * B;
    if ((want === 'saddle' && D >= 0) || ((want === 'top' || want === 'bottom') && D <= 0)) return null;
    const what = s < 0 ? 'the profit P' : 'the cost P';
    const slips = {
      top: err(KINDS.top, 'Looked at the two signs only.', want === 'bottom' ? 'Both second derivatives are positive, so the slopes rise.' : `The mixed derivative is ${want === 'open' ? 'just large enough to leave D at nil' : 'so strong that D is negative'}.`),
      bottom: err(KINDS.bottom, 'Read the signs the wrong way.', want === 'top' ? 'Both second derivatives are negative, so the slopes fall.' : `D is ${want === 'open' ? 'nil' : 'negative'}, so the signs of the other two do not decide.`),
      saddle: err(KINDS.saddle, 'Took D for negative.', want === 'open' ? 'D is exactly nil here.' : `D = ${fig(D)} is above nil.`),
      open: err(KINDS.open, 'Gave up too early.', `Only D = 0 leaves the question open. Here D is ${fig(D)}.`),
    };
    const key = want === 'top' ? 'bottom' : want === 'bottom' ? 'top' : s < 0 ? 'top' : 'bottom';
    const others = (['top', 'bottom', 'saddle', 'open'] as const).filter((k) => k !== want);
    return {
      text: `At a certain plan, both partial derivatives of ${what} are nil. The second derivatives there are ∂²P/∂x² = ${fig(s * A)}, ∂²P/∂y² = ${fig(s * C)} and ∂²P/∂x∂y = ${fig(B)}. What kind of point is this?`,
      conventions: ['D = ∂²P/∂x² × ∂²P/∂y² − (∂²P/∂x∂y)²'],
      hints: ['Work out D first. Only if it is above nil do the signs of the other two decide.'],
      working: [{ title: 'D', text: `(${fig(s * A)}) × (${fig(s * C)}) − (${fig(B)})² = ${A * C} − ${B * B} = ${fig(D)}` }],
      explanation: want === 'open' ? 'D is nil. The point may be of any kind, so the values around it have to be looked at.'
        : want === 'saddle' ? `D is negative. From here, ${s < 0 ? 'profit rises' : 'cost falls'} in some directions and ${s < 0 ? 'falls' : 'rises'} in others, although for x alone and for y alone it looks like a ${s < 0 ? 'top' : 'bottom'}.`
          : `D is above nil, and both second derivatives are ${s < 0 ? 'negative: the slope falls' : 'positive: the slope rises'} in every direction.`,
      correct: KINDS[want],
      errors: others.map((k) => ({ ...slips[k], ...(k === key ? { key: true as const } : {}) })),
    };
  },
  check: (q) => {
    const [A = 0, C = 0, B = 0] = [...q.prompt.text.matchAll(/= (−?\d+)/g)].map((m) => Number((m[1] as string).replace('−', '-')));
    // The bend in many directions, one by one.
    const bends = Array.from({ length: 3600 }, (_, i) => (i * Math.PI) / 3600).map((t) => A * Math.cos(t) ** 2 + 2 * B * Math.cos(t) * Math.sin(t) + C * Math.sin(t) ** 2);
    const [low, high] = [Math.min(...bends), Math.max(...bends)];
    if (low < -1e-3 && high > 1e-3) return KINDS.saddle;
    if (Math.abs(low) < 1e-3 || Math.abs(high) < 1e-3) return KINDS.open;
    return high < 0 ? KINDS.top : KINDS.bottom;
  },
});

const strongLink = computedTextTemplate({
  id: 'N15.how-strong-may-the-link-be',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const g = pickPair(rng);
    const [a, b] = rng.pick([[1, 4], [1, 9], [4, 1], [9, 1], [2, 8], [8, 2], [4, 9], [9, 4], [1, 16], [3, 12], [12, 3], [2, 18], [4, 4], [3, 3], [5, 5], [6, 6], [16, 1], [4, 16]] as const);
    const root = Math.sqrt(a * b);
    const [A, C] = [10 * rng.int(20, 80), 10 * rng.int(20, 80)];
    const between = (t: number) => `For k between −${t} and ${t}`;
    return {
      text: `${g.firm} fits a function to its weekly profit from x ${g.x} and y ${g.y}: P = ${expr([A, 'x'], [C, 'y'], [-a, 'x²'])} − kxy − ${expr([b, 'y²'])}. The number k shows how strongly the two goods are linked, and it is still being measured. For which values of k can the point with two nil slopes be trusted to be a **top**?`,
      conventions: ['The answer comes from D = ∂²P/∂x² × ∂²P/∂y² − (∂²P/∂x∂y)².'],
      hints: ['Write D with k in it. For a top, D must be above nil.'],
      working: [{ title: 'Second derivatives', text: `−${2 * a}, −${2 * b} and −k` }, { title: 'D', text: `${2 * a} × ${2 * b} − k² = ${4 * a * b} − k², above nil if k lies between −${2 * root} and ${2 * root}` }],
      explanation: `If the link is stronger than ${2 * root}, the point is a saddle: with both goods changed at once, profit can still rise. The two minus signs before x² and y² alone do not prove a top.`,
      correct: between(2 * root),
      errors: [
        err('For every k, as x² and y² have minus signs', 'Tested each good alone.', 'A strong link can lift profit when both numbers change together.', true),
        err(between(root), 'Took the numbers before the squares for the second derivatives.', `The second derivative of ${expr([a, 'x²'])} is ${2 * a}. The 2 comes down.`),
        err(between(4 * a * b), 'Forgot the root.', `k² must stay below ${4 * a * b}, so k itself must stay between −${2 * root} and ${2 * root}.`),
        err('Only for k above nil', 'Looked at the sign of the link.', 'k enters D as a square, so its sign does not matter.'),
      ],
    };
  },
  check: (q) => {
    const [, tail] = /− (\d*)x² − kxy/.exec(q.prompt.text) as unknown as [string, string];
    const [, end] = /kxy − (\d*)y²/.exec(q.prompt.text) as unknown as [string, string];
    const [a, b] = [Number(tail || 1), Number(end || 1)];
    // The largest k for which −ax² − kxy − by² stays below nil in every direction.
    const holds = (k: number) => Array.from({ length: 1440 }, (_, i) => (i * Math.PI) / 1440).every((t) => -a * Math.cos(t) ** 2 - k * Math.cos(t) * Math.sin(t) - b * Math.sin(t) ** 2 < -1e-3);
    let k = 0;
    while (holds(k + 0.5)) k += 0.5;
    const t = Math.round(k + 0.5);
    return `For k between −${t} and ${t}`;
  },
});

// ---------------------------------------------------------------- c4: two plants

const twoPlants = figureTemplate({
  id: 'N15.share-of-the-first-plant',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const k = pickHeavy(rng);
    const [d1, d2] = [rng.int(1, 6), rng.int(1, 6)];
    const [x, y] = [rng.int(8, 60), rng.int(8, 60)];
    const c1 = rng.step(100, 400, 10);
    const c2 = c1 + 2 * d1 * x - 2 * d2 * y;
    const Q = x + y;
    const even = (c2 - c1 + d2 * Q) / (d1 + d2);
    if (c2 < 100 || d1 === d2 || Math.abs(x - y) < 4 || Q % 2 !== 0 || even < 1 || even > Q - 1) return null;
    return {
      text: `${k.firm} makes ${k.goods} in two plants. For x tonnes a day in the first plant, the variable cost is **C = ${expr([c1, 'x'], [d1, 'x²'])}**. For y tonnes in the second, it is **K = ${expr([c2, 'y'], [d2, 'y²'])}**. Together they must make ${Q} tonnes a day. How many tonnes should the **first** plant make, so that the total cost is lowest?`,
      conventions: ['C and K are in rupees. Both plants stay open.'],
      hints: ['If a tonne costs less in one plant than in the other at the margin, move it there. When does this stop?'],
      working: [
        { title: 'Marginal costs', text: `${expr([c1, ''], [2 * d1, 'x'])} = ${expr([c2, ''], [2 * d2, 'y'])}` },
        { title: 'Limit', text: `y = ${Q} − x, so ${expr([c1, ''], [2 * d1, 'x'])} = ${fig(c2 + 2 * d2 * Q)} − ${2 * d2}x and x = ${x}` },
        { title: 'Proof', text: `The first plant has a marginal cost of ${fig(c1 + 2 * d1 * x)} at ${x} tonnes, the second the same at ${y}` },
      ],
      explanation: `With ${x} and ${y} tonnes, the last tonne costs ${rupees(c1 + 2 * d1 * x)} in both plants. No tonne can be moved to save money.`,
      answer: x,
      errors: [
        err(even, 'Made the average costs of the two plants equal.', 'What counts is the cost of the last tonne and not that of the average one.', true),
        err(Q / 2, 'Split the work in half.', `At ${fig(Q / 2)} tonnes each, the last tonne does not cost the same in both plants.`),
        err(y, 'Gave the output of the second plant.', 'The question asks for the first one.'),
        err((d2 * Q) / (d1 + d2), 'Looked only at the terms with squares.', `The first tonne costs about ${rupees(c1)} in one plant and ${rupees(c2)} in the other. This matters too.`),
      ],
    };
  },
  check: (q) => {
    const [C, K, Q] = [readFn(q, 'C'), readFn(q, 'K', 'y'), grab(q, /must make (\d+)/)];
    let best = 0;
    for (let x = 0; x <= Q; x += 1) if (C(x) + K(Q - x) < C(best) + K(Q - best)) best = x;
    return best;
  },
});

const plantsAndPrice = figureTemplate({
  id: 'N15.price-with-two-plants',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = pickHeavy(rng);
    const [B, d1, d2] = [rng.int(1, 4), rng.int(1, 6), rng.int(1, 6)];
    const [x, y] = [rng.int(5, 30), rng.int(5, 30)];
    const m = rng.step(250, 700, 10);
    const [c1, c2] = [m - 2 * d1 * x, m - 2 * d2 * y];
    const Q = x + y;
    const A = m + 2 * B * Q;
    if (c1 < 100 || c2 < 100 || c1 === c2 || A - B * Q > 1000) return null;
    const apart = [(A - c1) / (2 * (B + d1)), (A - c2) / (2 * (B + d2))] as const;
    const low = A - B * (apart[0] + apart[1]);
    const alone = A - B * (c1 < c2 ? apart[0] : apart[1]);
    if (low < 20) return null;
    return {
      text: `${k.firm} makes ${k.goods} in two plants and sells all of it in one market. If it sells s tonnes a day, the price of a tonne is **p = ${expr([A, ''], [-B, 's'])}**. The variable cost is **C = ${expr([c1, 'x'], [d1, 'x²'])}** for x tonnes in the first plant and **K = ${expr([c2, 'y'], [d2, 'y²'])}** for y tonnes in the second. Which price brings the highest profit?`,
      conventions: ['p, C and K are in rupees. s = x + y. Fixed cost does not change.'],
      hints: ['Marginal revenue depends on the sum of both outputs. It must equal the marginal cost of each plant.'],
      working: [
        { title: 'Three equal slopes', text: `${fig(A)} − ${2 * B}(x + y) = ${expr([c1, ''], [2 * d1, 'x'])} = ${expr([c2, ''], [2 * d2, 'y'])}` },
        { title: 'Solution', text: `x = ${x}, y = ${y}. All three are ${fig(m)}.` },
        { title: 'Price', text: `${fig(A)} − ${B} × ${Q} = ${fig(A - B * Q)}` },
      ],
      explanation: `The plants make ${x} and ${y} tonnes. The last tonne costs ${rupees(m)} in each of them and adds just as much to sales value. The price is ${rupees(A - B * Q)}.`,
      answer: A - B * Q,
      errors: [
        err(low, 'Planned each plant as if the other one did not sell.', `Both sell in one market. Each tonne of one plant also lowers the price of the other.`, true),
        err(m, 'Gave marginal revenue.', 'This is what a further tonne adds to sales value. The price comes from the function p.'),
        err(alone, 'Used only the plant with the cheaper first tonne.', `Its cost rises with output. From some point on, the other plant makes a tonne for less.`),
        err(A - 2 * B * Q + (B * Q) / 2, 'Took half of the fall in price only.', `At ${Q} tonnes the price is ${rupees(B * Q)} below ${rupees(A)}.`),
      ],
    };
  },
  check: (q) => {
    const [p, C, K] = [readFn(q, 'p', 's'), readFn(q, 'C'), readFn(q, 'K', 'y')];
    // The market, then the cheapest split for each output, all in whole tonnes.
    const [ps, cs, ks] = [Array.from({ length: 81 }, (_, i) => p(i)), Array.from({ length: 41 }, (_, i) => C(i)), Array.from({ length: 41 }, (_, i) => K(i))] as [number[], number[], number[]];
    let [best, at] = [-Infinity, 0];
    for (let x = 0; x <= 40; x += 1) for (let y = 0; y <= 40; y += 1) {
      const v = (x + y) * (ps[x + y] as number) - (cs[x] as number) - (ks[y] as number);
      if (v > best) [best, at] = [v, x + y];
    }
    return ps[at] as number;
  },
});

// ---------------------------------------------------------------- c5: the limit put into the function

const substitute = computedTextTemplate({
  id: 'N15.limit-put-into-the-function',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const g = pickPair(rng);
    const [a, b] = [rng.int(1, 5), rng.int(1, 5)];
    const m = rng.step(20, 60, 5);
    const [gx, hy] = [10 * rng.int(10, 50), 10 * rng.int(10, 50)];
    const K = hy * m - b * m * m;
    const line = (k: number, l: number, s: number) => expr([k, ''], [l, 'x'], [s, 'x²']);
    if (K <= 0) return null;
    return {
      text: `${g.firm} earns a weekly profit of **P = ${expr([gx, 'x'], [hy, 'y'], [-a, 'x²'], [-b, 'y²'])}**. Its workshop finishes exactly ${m} pieces a week, so **x + y = ${m}**. Put the limit into the function. Which function of x alone is left?`,
      conventions: [WEEK(g)],
      hints: [`y = ${m} − x. Take care with the square of a bracket.`],
      working: [{ title: 'Put in', text: `${fig(gx)}x + ${fig(hy)}(${m} − x) − ${expr([a, 'x²'])} − ${b === 1 ? '' : b}(${m} − x)²` }, { title: 'The square', text: `(${m} − x)² = ${fig(m * m)} − ${2 * m}x + x²` }, { title: 'Collect', text: line(K, gx - hy + 2 * b * m, -a - b) }],
      explanation: 'With the limit inside, only one unknown is left. Its slope and its second derivative can be used as with a single good.',
      correct: line(K, gx - hy + 2 * b * m, -a - b),
      errors: [
        err(line(K, gx - hy, -a - b), 'Left out the middle term of the square.', `(${m} − x)² is not ${fig(m * m)} + x². The term −${2 * m}x belongs to it.`, true),
        err(line(K, gx + hy + 2 * b * m, -a - b), 'Lost a minus sign.', `${fig(hy)} × (${m} − x) takes ${fig(hy)}x away.`),
        err(line(K, gx - hy + 2 * b * m, b - a), 'Turned the sign of the last square round.', `The square of −x is +x², and the ${b === 1 ? 'minus' : `−${b}`} before the bracket makes it negative.`),
        err(line(hy * m, gx - hy, -a), 'Forgot the square of y.', `The term with y² must be replaced as well.`),
      ].filter((e, i, all) => all.findIndex((v) => v.value === e.value) === i),
    };
  },
  check: (q) => {
    const f = quadFrom(q);
    const m = grab(q, /exactly (\d+) pieces/);
    const fits = q.options.filter((o) => [0, 3, 11].every((x) => Math.abs(working(o.text)({ x }) - quadAt(f, { x, y: m - x })) < 1e-6));
    return fits.length === 1 ? (fits[0]?.text as string) : '';
  },
});

const budget = figureTemplate({
  id: 'N15.budget-for-two-media',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(MEDIA);
    const [u, v] = rng.pick([[2, 1], [1, 2], [3, 1], [1, 3], [3, 2], [2, 3], [4, 3], [3, 4], [4, 1], [1, 4], [5, 3], [3, 5]] as const);
    const t = rng.int(2, 12);
    const k = rng.int(2, 24);
    const M = (u * u + v * v) * t;
    /** What the last rupee brings back at the best split: a believable sum, below or above the rupee itself. */
    const back = k / (2 * Math.sqrt(t));
    if (M < 20 || M > 300 || back < 0.7 || back > 4) return null;
    const share = (M * u) / (u + v);
    return {
      text: `${s.firm} has a monthly budget of ₹ ${M} thousand for advertising. If it spends x thousand rupees on ${s.x} and y thousand on ${s.y}, the extra contribution in thousands of rupees is **E = ${expr([k * u, '√x'], [k * v, '√y'])}**. How much should it spend on ${s.x}, if the whole budget is used?`,
      conventions: ['The extra contribution is meant before the cost of advertising.'],
      hints: ['The last rupee should bring the same in both media. The slope of √x is 1/(2√x).'],
      working: [
        { title: 'Equal slopes', text: `${fig(k * u)} ÷ (2√x) = ${fig(k * v)} ÷ (2√y), so √x : √y = ${u} : ${v} and x : y = ${u * u} : ${v * v}` },
        { title: 'Budget', text: `x = ${M} × ${u * u} ÷ ${u * u + v * v} = ${u * u * t}, or ${rupees(u * u * t * 1000)}` },
      ],
      explanation: `${rupees(u * u * t * 1000)} go to ${s.x} and ${rupees(v * v * t * 1000)} to ${s.y}. The slopes of both roots fall all the way, so this level point is a top.`,
      answer: u * u * t * 1000,
      errors: [
        err(share * 1000, 'Split the budget like the numbers before the roots.', `The roots stand as ${u} to ${v}, so the sums stand as their squares, ${u * u} to ${v * v}.`, true),
        err((M / 2) * 1000, 'Split the budget in half.', 'Then the last rupee would bring more in one medium than in the other.'),
        err(v * v * t * 1000, `Gave the sum for ${s.y}.`, `The question asks for ${s.x}.`),
        err(M * 1000, 'Spent all of it on one medium.', 'The first rupees in the other medium bring much more than the last ones here.'),
      ],
    };
  },
  check: (q) => {
    const E = working(printedAs(q.prompt.text, 'E'));
    const M = amounts(q)[0] as number;
    return Math.round(peak((x) => E({ x, y: M - x }), 0, M) * 1000);
  },
});

const withinLimit = computedTextTemplate({
  id: 'N15.best-plan-under-a-limit',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const g = pickPair(rng);
    const s = shopDrawn(rng, rng.pick([1, 1, -1]));
    if (!s) return null;
    const { f, hx, hy, m, free, held, worth } = s;
    const need = hx * free.x + hy * free.y;
    const binds = worth > 0;
    const t = rng.pick([2, 3, -2, -3]);
    const shift = { x: held.x + t * hy, y: held.y - t * hx };
    if (shift.x < 1 || shift.y < 1 || same(shift, free)) return null;
    const right = binds ? held : free;
    const e = -f.xy;
    const other = binds
      ? { x: Math.floor((free.x * m) / need), y: Math.floor((free.y * m) / need) }
      : { x: Math.round((free.x + held.x) / 2), y: Math.round((free.y + held.y) / 2) };
    if ([right, shift].some((p) => same(p, other)) || same(other, binds ? free : held)) return null;
    return {
      text: `The weekly contribution of ${g.firm} is **P = ${printQuad(f)}**. ${hoursEach(g, s)} There are ${m} hours a week. Which plan brings the highest contribution?`,
      conventions: [WEEK(g), 'Hours may stay unused. They cost the same in any case.'],
      hints: ['First find the best plan without the limit. How many hours would it need?'],
      working: [
        { title: 'Without the limit', text: `${expr([f.x, ''], [2 * f.xx, 'x'], [-e, 'y'])} = 0 and ${expr([f.y, ''], [-e, 'x'], [2 * f.yy, 'y'])} = 0: x = ${free.x}, y = ${free.y}` },
        { title: 'Hours', text: `${hx} × ${free.x} + ${hy} × ${free.y} = ${need}, ${binds ? 'more' : 'less'} than ${m}` },
        binds
          ? { title: 'On the limit', text: `With ${limitText(s)}, equal slopes for each hour give x = ${held.x}, y = ${held.y}. Each last hour brings ${rupees(worth)} in both goods.` }
          : { title: 'Result', text: `The limit does not hold the firm back. ${m - need} ${m - need === 1 ? 'hour stays' : 'hours stay'} unused.` },
        { title: 'Second test', text: `${-2 * f.xx} × ${-2 * f.yy} − ${Math.abs(e)}² = ${testFigure(f)}, above nil: a top` },
      ],
      explanation: binds ? `${plan(g, held)} use all ${m} hours and bring ${rupees(quadAt(f, held))}. The plan without a limit would need ${need} hours.` : `${plan(g, free)} need only ${need} hours. To fill the other ${m - need}, the firm would have to make units that lower the contribution.`,
      correct: plan(g, right),
      errors: [
        binds
          ? err(plan(g, free), 'Forgot the limit.', `This plan needs ${need} hours, and there are only ${m}.`, true)
          : err(plan(g, held), 'Used up all hours.', `This is the best plan for exactly ${m} hours, but a plan with fewer hours brings more.`, true),
        err(plan(g, shift), 'Used all hours, but did not compare the slopes.', `Here the last hour does not bring the same in both goods${binds ? ', so a change of the mix pays' : ', and hours should stay unused'}.`),
        binds
          ? err(plan(g, other), 'Cut both goods by the same share.', 'The goods differ in hours and in slope, so the best cut is not the same for both.')
          : err(plan(g, other), 'Went half of the way to the limit.', `Beyond ${plan(g, free)}, contribution falls.`),
      ],
    };
  },
  check: (q) => {
    const f = quadFrom(q);
    const [hx, hy, m] = [grab(q, /takes (\d+) hour/), grab(q, /hours? in .+?, an? .+? (\d+)\./), grab(q, /are (\d+) hours a week/)];
    const best = bestWhole((p) => quadAt(f, p), (p) => hx * p.x + hy * p.y <= m, 120);
    return (q.options.find((o) => o.text.startsWith(`${best.x} `) && o.text.includes(` and ${best.y} `))?.text ?? '');
  },
});

// ---------------------------------------------------------------- c6: the Lagrange method

const setUp = computedTextTemplate({
  id: 'N15.setting-up-the-function-l',
  conceptId: 'c6',
  difficulty: 'easy',
  build(rng) {
    const g = pickPair(rng);
    const [a, b, hx, hy] = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 4), rng.int(1, 4)];
    const m = rng.step(40, 120, 5);
    const P = expr([10 * rng.int(10, 50), 'x'], [10 * rng.int(10, 50), 'y'], [-a, 'x²'], [-b, 'y²']);
    const use = expr([hx, 'x'], [hy, 'y']);
    const back = expr([-hx, 'x'], [-hy, 'y']).replace('−', '− ');
    return {
      text: `${g.firm} wants the highest weekly profit **P = ${P}**. A ${g.oneX} takes ${hx} ${hx === 1 ? 'hour' : 'hours'} of work and a ${g.oneY} ${hy}. All ${m} hours of the week are to be used. Which function L does the Lagrange method begin with?`,
      conventions: [WEEK(g), 'λ is the multiplier. It is to come out as the worth of one more hour, and not as that worth with a minus.'],
      hints: ['What is added to P must be nil whenever the limit is kept.'],
      working: [{ title: 'Limit', text: `${use} = ${m}, so ${m} ${back} = 0` }, { title: 'Function L', text: `P + λ × nil: L = ${P} + λ(${m} ${back})` }],
      explanation: 'As long as the limit is kept, the bracket is nil and L equals P. The slope of L for λ gives the limit back. Some books write P − λ(hours used − hours there are). This is the same function.',
      correct: `${P} + λ(${m} ${back})`,
      errors: [
        err(`${P} + λ(${use})`, `Left out the ${m} hours.`, 'Then the bracket is not nil when the limit is kept, and L is no longer the profit.', true),
        err(`${P} + ${m} ${back}`, 'Left out the multiplier.', 'Without λ there is no unknown that sees to the limit.'),
        err(`λ(${P}) + ${m} ${back}`, 'Put λ before the profit.', 'λ belongs to the limit. The profit stays as it is.'),
      ],
    };
  },
  check: (q) => {
    const P = working(printedAs(q.prompt.text, 'P'));
    const [hx, hy, m] = [grab(q, /takes (\d+) hour/), grab(q, /of work and an? .+? (\d+)\. All/), grab(q, /All (\d+) hours/)];
    const fits = q.options.filter((o) => {
      const L = working(o.text);
      const onLimit = [2, 5].every((x) => { const y = (m - hx * x) / hy; return [1, 7].every((λ) => Math.abs(L({ x, y, λ }) - P({ x, y })) < 1e-6); });
      return onLimit && Math.abs(L({ x: 1, y: 1, λ: 3 }) - L({ x: 1, y: 1, λ: 1 })) > 1e-6;
    });
    return fits.length === 1 ? (fits[0]?.text as string) : '';
  },
});

/** Best hours x and y with Q = k√(xy) and prices w and r: the money for both is the same. */
function drawMix(rng: Rng) {
  const [u, v] = rng.pick([[2, 1], [1, 2], [3, 1], [1, 3], [3, 2], [2, 3], [4, 3], [3, 4]] as const);
  const [t, s, k] = [rng.pick([10, 15, 20, 25, 30, 40, 50, 60, 75, 90]), rng.int(2, 12), rng.int(1, 6)];
  const [w, r] = [t * v * v, t * u * u];
  if (!fairHours(w, r)) return null;
  return { u, v, k, w, r, x: s * u * u, y: s * v * v, Q: k * s * u * v, m: 2 * t * s * u * u * v * v };
}
const mostOutput = figureTemplate({
  id: 'N15.most-output-for-the-money',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [s, d] = [rng.pick(WORKS), drawMix(rng)];
    if (!d) return null;
    const { w, r, k, x, y, Q, m } = d;
    return {
      text: `${s.firm} can make **Q = ${expr([k, '√(xy)'])}** ${s.what} a week with x machine hours and y hours of handwork. A machine hour costs ${rupees(w)}, an hour of handwork ${rupees(r)}. The firm may spend ${rupees(m)} a week on both. What is the highest output?`,
      conventions: ['Both kinds of hours can be bought in any number.'],
      hints: ['At the best mix, the last rupee brings the same output in machine hours as in handwork.'],
      working: [
        { title: 'Equal slopes for each rupee', text: `The slopes of Q are in the ratio y : x, so y ÷ ${fig(w)} = x ÷ ${fig(r)}, or ${fig(w)}x = ${fig(r)}y. The money is split in half.` },
        { title: 'Hours', text: `x = ${fig(m / 2)} ÷ ${fig(w)} = ${x}, y = ${fig(m / 2)} ÷ ${fig(r)} = ${y}` },
        { title: 'Output', text: `${k === 1 ? '' : `${k} × `}√(${x} × ${y}) = ${Q}` },
      ],
      explanation: `${x} machine hours and ${y} hours of handwork make ${Q} ${s.what}. With this function, both kinds of work get the same money and not the same hours.`,
      answer: Q,
      errors: [
        err((k * m) / (w + r), 'Bought the same number of hours of both.', 'The dearer hour then takes more of the money than it brings back in output.', true),
        err((k * m) / 2 / Math.max(w, r), 'Used the hours of the dearer kind for both.', `The hours differ: ${x} and ${y}.`),
        err(k * ((x + y) / 2), 'Took the average of the hours in place of the root.', `Q holds the root of the product, √(${x} × ${y}).`),
        err(k * Math.max(x, y), 'Used the hours of the cheaper kind for both.', `The hours differ: ${x} and ${y}.`),
      ],
    };
  },
  check: (q) => {
    const Q = working(printedAs(q.prompt.text, 'Q'));
    const [w = 1, r = 1, m = 0] = amounts(q);
    const out = (x: number) => Q({ x, y: Math.max(0, (m - w * x) / r) });
    return Math.round(out(peak(out, 0, m / w)) * 1e4) / 1e4;
  },
});

const cheaperMix = figureTemplate({
  id: 'N15.saving-from-a-better-mix',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [s, d] = [rng.pick(WORKS), drawMix(rng)];
    if (!d) return null;
    const { w, r, k, x, y, Q, m } = d;
    const c = rng.pick([1 / 4, 1 / 3, 1 / 2, 2, 3, 4]);
    const [x0, y0] = [x * c, y / c];
    const now = w * x0 + r * y0;
    const even = (w + r) * (Q / k);
    /** What the better mix saves on one kind of work, and what it adds on the other. */
    const [less, extra] = [Math.max(w * (x0 - x), r * (y0 - y)), -Math.min(w * (x0 - x), r * (y0 - y))];
    if (!whole(x0, y0, now, even) || now - m < 500 || Math.abs(now - even) < 100) return null;
    return {
      text: `${s.firm} makes **Q = ${expr([k, '√(xy)'])}** ${s.what} a week with x machine hours at ${rupees(w)} each and y hours of handwork at ${rupees(r)} each. It uses ${x0} machine ${x0 === 1 ? 'hour' : 'hours'} and ${y0} ${y0 === 1 ? 'hour' : 'hours'} of handwork. The output is to stay the same. How much could a better mix save each week?`,
      conventions: ['Both kinds of hours can be bought in any number.'],
      hints: ['Work out the present output. Then look for the cheapest hours that give the same output.'],
      working: [
        { title: 'Now', text: `Q = ${k === 1 ? '' : `${k} × `}√(${x0} × ${y0}) = ${Q}. Cost: ${fig(w * x0)} + ${fig(r * y0)} = ${fig(now)}` },
        { title: 'Best mix', text: `${fig(w)}x = ${fig(r)}y and xy = ${fig(x * y)}: x = ${x}, y = ${y}` },
        { title: 'Lowest cost', text: `${fig(w * x)} + ${fig(r * y)} = ${fig(m)}` },
        { title: 'Saving', text: `${fig(now)} − ${fig(m)} = ${fig(now - m)}` },
      ],
      explanation: `The firm uses too ${c > 1 ? 'many machine hours and too little handwork' : 'much handwork and too few machine hours'}. With ${x} and ${y} hours, the same output costs ${rupees(m)}.`,
      answer: now - m,
      errors: [
        err(Math.abs(now - even), 'Compared with a mix of equal hours.', `Equal hours are best only at equal prices. Here an hour costs ${rupees(w)} or ${rupees(r)}.`, true),
        err(m, 'Gave the lowest cost.', 'The question asks for the difference to the present cost.'),
        ...(extra === now - m ? [] : [err(extra, 'Gave what the new mix adds on one kind of work.', `It spends ${rupees(extra)} more there, but ${rupees(less)} less on the other kind.`)]),
        err(less, 'Counted the saving on one kind of work only.', `The new mix needs more of the other kind, for ${rupees(extra)}.`),
        err(Math.abs(w * x0 - r * y0), 'Compared the two parts of the present cost.', 'Their gap shows that the mix is not the best one. It is not the saving.'),
      ],
    };
  },
  check: (q) => {
    const Q = working(printedAs(q.prompt.text, 'Q'));
    const [w = 1, r = 1] = amounts(q);
    const [x, y] = [grab(q, /It uses (\d+)/), grab(q, /machine hours? and (\d+) hours?/)];
    const make = Q({ x, y });
    const unit = Q({ x: 1, y: 1 });
    const cost = (v: number) => w * v + (r * (make / unit) ** 2) / v;
    return Math.round((cost(x) - cost(dip(cost, 1, 2000))) * 100) / 100;
  },
});

const shift = computedTextTemplate({
  id: 'N15.which-way-to-move-hours',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const g = pickPair(rng);
    const [hx, hy] = rng.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [4, 1], [1, 4], [2, 5], [5, 2], [3, 4], [4, 3]] as const);
    const want = rng.pick(['x', 'y', 'none'] as const);
    const base = rng.step(20, 90, 5);
    const [ux, uy] = want === 'none' ? [base, base] : want === 'x' ? [base + rng.step(5, 25, 5), base] : [base, base + rng.step(5, 25, 5)];
    const [px, py] = [ux * hx, uy * hy];
    if (px === py) return null;
    const say = { x: `Fewer ${g.y} and more ${g.x}`, y: `Fewer ${g.x} and more ${g.y}`, none: 'No change, as the mix is the best one', less: 'Less of both goods' };
    const bySlope = px > py ? 'x' : 'y';
    const wrong = {
      x: err(say.x, `Moved hours to the ${g.x}.`, `An hour brings ${rupees(ux)} there and ${rupees(uy)} in ${g.y}.`),
      y: err(say.y, `Moved hours to the ${g.y}.`, `An hour brings ${rupees(uy)} there and ${rupees(ux)} in ${g.x}.`),
      none: err(say.none, 'Took a plan that uses all hours for the best plan.', `An hour brings ${rupees(ux)} in ${g.x} and ${rupees(uy)} in ${g.y}. As long as these differ, a move pays.`),
      less: err(say.less, 'Took a smaller output for a better one.', 'Both slopes are above nil, so each unit that is given up costs profit.'),
    };
    const key = want === 'none' ? bySlope : bySlope === want ? 'none' : bySlope;
    return {
      text: `${g.firm} uses all its hours in ${g.place}. At the present plan, one more ${g.oneX} would add ${rupees(px)} to profit and takes ${hx} ${hx === 1 ? 'hour' : 'hours'}. One more ${g.oneY} would add ${rupees(py)} and takes ${hy} ${hy === 1 ? 'hour' : 'hours'}. Which small change raises profit without more hours?`,
      conventions: ['The slopes hold for a small change in either direction. Each further unit of a good adds a little less.'],
      hints: ['Hours are what is scarce. What does an hour bring in each good?'],
      working: [{ title: 'Profit for an hour', text: `${g.x}: ${fig(px)} ÷ ${hx} = ${fig(ux)}; ${g.y}: ${fig(py)} ÷ ${hy} = ${fig(uy)}` }],
      explanation: want === 'none' ? `An hour brings ${rupees(ux)} in both goods. This is the rule of the best mix, and ${rupees(ux)} is the multiplier.` : `An hour brings more in ${want === 'x' ? g.x : g.y}. As hours move there, its slope falls and the other one rises, until both are equal.`,
      correct: say[want],
      errors: (['x', 'y', 'none', 'less'] as const).filter((k) => k !== want).map((k) => ({ ...wrong[k], ...(k === key ? { key: true as const } : {}) })),
    };
  },
  check: (q) => {
    const [px = 0, py = 0] = amounts(q);
    const [hx, hy] = [grab(q, /to profit and takes (\d+)/), grab(q, /₹ [\d,]+ and takes (\d+)/)];
    const [, one, two] = /one more (.+?) would add .+ One more (.+?) would add/.exec(q.prompt.text) as unknown as [string, string, string];
    // Give up a hundredth of an hour of one good and use it for the other.
    const move = (0.01 * px) / hx - (0.01 * py) / hy;
    if (Math.abs(move) < 1e-9) return 'No change, as the mix is the best one';
    const up = move > 0 ? one : two;
    return q.options.find((o) => o.text.endsWith(` and more ${up}s`))?.text ?? '';
  },
});

// ---------------------------------------------------------------- c7: what the multiplier says

const fewHours = figureTemplate({
  id: 'N15.profit-after-a-small-change',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const g = pickPair(rng);
    const [λ, m, n] = [rng.step(40, 400, 10), rng.step(120, 600, 20), rng.int(2, 6)];
    const more = rng.bool();
    const P = 500 * rng.int(40, 200);
    const s = more ? 1 : -1;
    const ratio = Math.round((P * (m + s * n)) / m);
    if (new Set([P + s * λ * n, P + s * λ, P - s * λ * n, ratio]).size < 4) return null;
    return {
      text: `${g.firm} has found its best weekly plan for ${m} hours in ${g.place}. It earns ${rupees(P)}, and the multiplier of the hours is ${rupees(λ)}. Next week there will be ${n} hours ${more ? 'more' : 'fewer'}. About what profit can the firm expect if it plans anew?`,
      conventions: ['Use the multiplier as an estimate. The hours cost the same in any case.'],
      hints: ['The multiplier tells what one hour more or less means for the best profit.'],
      working: [{ title: 'Change', text: `${n} × ${fig(λ)} = ${fig(n * λ)}` }, { title: 'Profit', text: `${fig(P)} ${more ? '+' : '−'} ${fig(n * λ)} = ${fig(P + s * n * λ)}` }],
      explanation: `About ${rupees(P + s * n * λ)}. For so small a change the estimate is good. It would not be for a hundred hours.`,
      answer: P + s * λ * n,
      errors: [
        err(ratio, 'Changed the profit in proportion to the hours.', 'What the average hour brings says nothing about the next one. The multiplier does.', true),
        err(P + s * λ, 'Counted one hour only.', `There are ${n} hours ${more ? 'more' : 'fewer'}.`),
        err(P - s * λ * n, 'Went in the wrong direction.', `With ${more ? 'more' : 'fewer'} hours, the best profit ${more ? 'rises' : 'falls'}.`),
        err(P, 'Took the profit for fixed.', 'The hours hold the firm back, so each of them counts.'),
      ],
    };
  },
  check: (q) => {
    const [P = 0, λ = 0] = amounts(q);
    const n = grab(q, /will be (\d+) hours/);
    return Array.from({ length: n }).reduce<number>((sum) => sum + (q.prompt.text.includes('hours more') ? λ : -λ), P);
  },
});

const rentHours = computedTextTemplate({
  id: 'N15.are-more-hours-worth-their-price',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const g = pickPair(rng);
    const [hx, hy] = [rng.int(2, 5), rng.int(1, 4)];
    const λ = rng.step(40, 200, 10);
    const cost = λ + rng.pick([-30, -20, -15, -10, 10, 15, 20, 30]);
    const [px, py] = [λ * hx, λ * hy];
    const say = (n: number) => (n > 0 ? `Yes, the next hour leaves about ${rupees(n)}` : `No, the next hour would lose about ${rupees(-n)}`);
    const right = λ - cost;
    const pool = [say(px - cost), say(px + py - cost), say(-right), say(py - cost), say(λ)];
    if (cost < 20 || hx === hy || new Set([say(right), ...pool.slice(0, 3)]).size < 4 || px === cost || py === cost) return null;
    const last = pool[3] as string;
    return {
      text: `${g.firm} has the best plan for its hours in ${g.place}. At this plan, one more ${g.oneX} would add ${rupees(px)} to contribution and needs ${hx} hours. One more ${g.oneY} would add ${rupees(py)} and needs ${hy} ${hy === 1 ? 'hour' : 'hours'}. A neighbour offers further hours at ${rupees(cost)} each. Should the firm take some?`,
      conventions: ['The contribution is meant before the price of further hours.'],
      hints: ['How much does one hour bring at the best plan? It is the same in both goods.'],
      working: [{ title: 'Multiplier', text: `${fig(px)} ÷ ${hx} = ${fig(py)} ÷ ${hy} = ${fig(λ)} an hour` }, { title: 'Against the price', text: `${fig(λ)} − ${fig(cost)} = ${fig(right)}` }],
      explanation: right > 0 ? `The next hour brings ${rupees(λ)} and costs ${rupees(cost)}. Take a few hours, and work the multiplier out again: it falls with each further hour.` : `The next hour brings ${rupees(λ)} and costs ${rupees(cost)}. Below ${rupees(λ)} the offer would be of interest.`,
      correct: say(right),
      errors: [
        err(say(px - cost), `Took the worth of a ${g.oneX} for that of an hour.`, `A ${g.oneX} needs ${hx} hours, so ${rupees(px)} must be divided by ${hx}.`, true),
        err(say(-right), 'Took the difference the wrong way round.', `What the hour brings, ${rupees(λ)}, comes first. Its price is taken off.`),
        err(say(px + py - cost), 'Used the same hour for both goods.', 'An hour can be used once only.'),
        ...(new Set([say(right), ...pool.slice(0, 3)]).has(last) ? [] : [err(last, `Took the worth of a ${g.oneY} for that of an hour.`, `A ${g.oneY} needs ${hy} hours.`)]),
      ],
    };
  },
  check: (q) => {
    const [px = 0, , cost = 0] = amounts(q);
    const n = px / grab(q, /needs (\d+) hours/) - cost;
    return n > 0 ? `Yes, the next hour leaves about ${rupees(n)}` : `No, the next hour would lose about ${rupees(-n)}`;
  },
});

const multiplier = figureTemplate({
  id: 'N15.worth-of-one-more-hour',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [g, s] = [pickPair(rng), shopDrawn(rng, 1)];
    if (!s) return null;
    const { f, hx, hy, m, held, worth } = s;
    const e = -f.xy;
    const top = quadAt(f, held);
    const [mean, noLink] = [top / m, (f.x + 2 * f.xx * held.x) / hx];
    if (mean > 9 * worth || mean < worth / 9 || noLink < worth / 9 || noLink > 9 * worth || hx + hy < 3) return null;
    return {
      text: `The weekly contribution of ${g.firm} is **P = ${printQuad(f)}**. ${hoursEach(g, s)} The ${m} hours a week are too few for the plan that would be best without a limit. How much is one more hour worth, by the multiplier at the best plan?`,
      conventions: [WEEK(g)],
      hints: ['At the best plan, the slope for each good divided by its hours gives the same figure.'],
      working: [
        { title: 'Three conditions', text: `${expr([f.x, ''], [2 * f.xx, 'x'], [-e, 'y'])} = ${hx === 1 ? '' : hx}λ; ${expr([f.y, ''], [-e, 'x'], [2 * f.yy, 'y'])} = ${hy === 1 ? '' : hy}λ; ${limitText(s)}` },
        { title: 'Solution', text: `x = ${held.x}, y = ${held.y}` },
        { title: 'Multiplier', text: `(${fig(f.x)} − ${fig(-2 * f.xx * held.x)} ${e > 0 ? '−' : '+'} ${fig(Math.abs(e * held.y))}) ÷ ${hx} = ${fig(worth)}` },
      ],
      explanation: `One more hour adds about ${rupees(worth)}, in whichever of the two goods it is used. The average hour brings more or less than that and is no guide.`,
      answer: worth,
      errors: [
        err(mean, 'Took the average contribution of an hour.', `${rupees(Math.round(top))} ÷ ${m} tells about all hours together, and not about the next one.`, true),
        err(noLink, 'Left the link out of the slope.', 'The term with xy belongs to both slopes.'),
        ...(hx > 1 ? [err(worth * hx, `Gave the slope for a ${g.oneX}.`, `A ${g.oneX} takes ${hx} hours, so its slope is shared by ${hx} hours.`)] : []),
        ...(hy > 1 ? [err(worth * hy, `Gave the slope for a ${g.oneY}.`, `A ${g.oneY} takes ${hy} hours, so its slope is shared by ${hy} hours.`)] : []),
        err(worth / 2, 'Halved the multiplier.', 'The conditions give λ as it is.'),
      ],
    };
  },
  check: (q) => {
    const f = quadFrom(q);
    const [hx, hy, m] = [grab(q, /takes (\d+) hour/), grab(q, /hours? in .+?, an? .+? (\d+)\./), grab(q, /The (\d+) hours a week/)];
    // The best contribution with an hour more and an hour less, each by a search along the limit.
    const best = (hours: number) => { const v = (x: number) => quadAt(f, { x, y: (hours - hx * x) / hy }); return v(peak(v, 0, hours / hx)); };
    return Math.round(((best(m + 1) - best(m - 1)) / 2) * 1e4) / 1e4;
  },
});

const overstated = figureTemplate({
  id: 'N15.how-far-the-multiplier-overstates',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickPair(rng);
    const [s, H] = [rng.pick([0.5, 1, 1.5, 2, 2.5, 3]), rng.step(40, 160, 10)];
    const n = rng.pick([10, 12, 14, 16, 20, 24, 30]);
    const λ = 2 * s * (n + rng.step(2, 40, 2));
    const lin = λ + 2 * s * H;
    const K = -100 * rng.int(5, 40);
    const real = λ * n - s * n * n;
    if (!whole(s * n * n, lin) || real <= 0) return null;
    return {
      text: `For each number of hours in ${g.place}, ${g.firm} has worked out the best plan. With h hours a week, its best profit is **Z = ${expr([lin, 'h'], [-s, 'h²'], [K, ''])}** rupees. Today it has ${H} hours. For ${n} further hours, the manager multiplies ${n} by the multiplier of today. By how much is the true gain **overstated**?`,
      conventions: ['The multiplier of today is the slope of Z at the hours of today.'],
      hints: ['Work out the gain in both ways: with the slope, and with Z itself.'],
      working: [
        { title: 'Multiplier', text: `${fig(lin)} − ${fig(2 * s)} × ${H} = ${fig(λ)}` },
        { title: 'Estimate', text: `${n} × ${fig(λ)} = ${fig(n * λ)}` },
        { title: 'True gain', text: `Z(${H + n}) − Z(${H}) = ${fig(real)}` },
        { title: 'Gap', text: `${fig(n * λ)} − ${fig(real)} = ${fig(s * n * n)}` },
      ],
      explanation: `The multiplier falls by ${fig(2 * s)} with every further hour. After ${n} hours it is only ${fig(λ - 2 * s * n)}. So the estimate is too high by ${rupees(s * n * n)}. For a single hour, the gap would be only ${whole(s) ? rupees(s) : `₹ ${toDecimals(s, 2)}`}.`,
      answer: s * n * n,
      errors: [
        err(2 * s * n * n, 'Let the multiplier fall at once by its whole change.', `It falls step by step, so on average only half of the ${fig(2 * s * n)} is missing.`, true),
        err(real, 'Gave the true gain.', 'The question asks for the gap between the estimate and the true gain.'),
        err(λ * n, 'Gave the estimate.', 'The question asks how far it is off.'),
        err(2 * s * n, 'Gave the fall of the multiplier.', `This is the change for one hour. It has to be seen over all ${n} hours.`),
      ],
    };
  },
  check: (q) => {
    const Z = readFn(q, 'Z', 'h');
    const [H, n] = [grab(q, /has (\d+) hours/), grab(q, /For (\d+) further/)];
    const slope = (Z(H + 1) - Z(H - 1)) / 2;
    return Math.round((slope * n - (Z(H + n) - Z(H))) * 100) / 100;
  },
});

export const figureTemplates: Template[] = [
  partial, oneMore, bestPair, pairProfit, kind, strongLink, twoPlants, plantsAndPrice, substitute, budget, withinLimit, setUp, mostOutput, cheaperMix, shift, fewHours, rentHours, multiplier, overstated,
].map((t) => twoMarks(t as Template));
