/**
 * N14 figure templates: slopes of business functions, the best output with a curved cost, highest sales value, lowest cost,
 * duties and commissions, limits and whole numbers. Each `check` finds the best point again by a search, without a derivative.
 */
import type { Template } from '../api';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, rupees } from '../C/costing.shared';
import { DEAREST, IN_RUPEES, IN_THOUSANDS, dip, expr, fig, peak, pickBulk, pickMade, quadratic, readFn, slope, twoMarks, working } from './N14.shared';

const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-9);
const BEST = 'The firm wants the highest profit.';

// ---------------------------------------------------------------- c1: the rules that come back

interface Family {
  name: string;
  what: string;
  letter: string;
  text: string;
  right: string;
  wrong: [string, string, string, true?][];
  rule: string;
  why: string;
}
const FAMILIES: ((rng: Rng) => Family)[] = [
  (rng) => {
    const [F, c, d] = [100 * rng.int(12, 60), rng.int(20, 90), rng.int(2, 9)];
    return {
      name: 'A', what: 'the average cost of a unit', letter: 'x', text: `${fig(F)}/x + ${c} + ${d}x`,
      right: `−${fig(F)}/x² + ${d}`,
      wrong: [[`${fig(F)}/x² + ${d}`, 'Lost the minus sign of 1/x.', '1/x is x to the power −1. The power comes down with its sign, so the slope is −1/x².', true], [`−${fig(F)}/x² + ${c + d}`, `Kept the ${c}.`, `${c} is the same at every output, so its slope is nil.`], [`−${fig(F)}/x + ${d}`, 'Did not lower the power of x.', 'From x to the power −1, the power falls to −2.']],
      rule: `${fig(F)}/x has the slope −${fig(F)}/x². The constant ${c} has none. ${d}x has the slope ${d}.`,
      why: 'Fixed cost per unit falls as output grows, and the minus sign says so.',
    };
  },
  (rng) => {
    const [A, b] = [100 * rng.int(6, 24), rng.int(2, 7)];
    return {
      name: 'R', what: 'the sales value of a month', letter: 'x', text: `${fig(A)}x − ${b}x³`,
      right: `${fig(A)} − ${3 * b}x²`,
      wrong: [[`${fig(A)} − ${b}x²`, 'Lowered the power but did not multiply by it.', 'The 3 comes down in front before the power falls to 2.', true], [`${fig(A)}x − ${3 * b}x²`, `Kept the x beside ${fig(A)}.`, `${fig(A)}x rises by ${fig(A)} for each unit, so its slope is ${fig(A)}.`], [`${fig(A)} − ${3 * b}x³`, 'Multiplied by the power but did not lower it.', 'The power of x falls by one.']],
      rule: `${fig(A)}x has the slope ${fig(A)}. ${b}x³ has the slope 3 × ${b}x² = ${3 * b}x².`,
      why: 'The slope of sales value is marginal revenue.',
    };
  },
  (rng) => {
    const [S, k, c] = [100 * rng.int(20, 90), 100 * rng.int(6, 45), rng.int(3, 15)];
    return {
      name: 'P', what: 'the profit from x sales calls', letter: 'x', text: `${fig(k)} ln x − ${c}x − ${fig(S)}`,
      right: `${fig(k)}/x − ${c}`,
      wrong: [[`${fig(k)} ln x − ${c}`, 'Kept ln x as it is.', 'Only the function e to the power x keeps its form. The slope of ln x is 1/x.', true], [`1/x − ${c}`, `Dropped the factor ${fig(k)}.`, 'A number in front of a function stays in front of its slope.'], [`${fig(k)}/x − ${c}x`, `Kept the x beside ${c}.`, `Each further call costs ${c}, whatever x is.`]],
      rule: `ln x has the slope 1/x, so ${fig(k)} ln x has ${fig(k)}/x. ${c}x has ${c}, and the constant has none.`,
      why: `Each further call brings less than the one before, but always costs ${c}.`,
    };
  },
  (rng) => {
    const [A, m] = [100 * rng.int(4, 15), rng.pick([0.01, 0.02, 0.04, 0.05])];
    return {
      name: 'R', what: 'the sales value of a month', letter: 'x', text: `${fig(A)}xe^(−${m}x)`,
      right: `${fig(A)}e^(−${m}x)(1 − ${m}x)`,
      wrong: [[`−${fig(A * m)}e^(−${m}x)`, 'Multiplied the slopes of the two factors.', 'In a product each factor changes while the other stays, and the two results are added.', true], [`${fig(A)}e^(−${m}x)(1 + ${m}x)`, 'Lost the minus sign of the power.', `The slope of e^(−${m}x) is −${m}e^(−${m}x).`], [`${fig(A)}e^(−${m}x)(1 − x)`, `Dropped the factor ${m}.`, `The power −${m}x changes by −${m} for each unit, and this factor comes down.`]],
      rule: `Product rule: ${fig(A)} × e^(−${m}x) + ${fig(A)}x × (−${m})e^(−${m}x). Take ${fig(A)}e^(−${m}x) out of both parts.`,
      why: `The first part is the price of one more unit, the second the loss on all others through the lower price.`,
    };
  },
  (rng) => {
    const [F, a] = [10 * rng.int(4, 40), rng.int(4, 12)];
    // Marginal cost is (x − a)² + c − a², so c must lie above a², or a further unit would cost less than nothing.
    const c = a * a + rng.int(8, 90);
    return {
      name: 'C', what: 'the total cost of a day', letter: 'x', text: `x³/3 − ${a}x² + ${c}x + ${F}`,
      right: `x² − ${2 * a}x + ${c}`,
      wrong: [[`x²/3 − ${2 * a}x + ${c}`, 'Forgot to bring the 3 down.', 'The 3 comes down in front of x² and cancels the 3 below the line.', true], [`x² − ${2 * a}x + ${c + F}`, `Kept the ${F}.`, 'Fixed cost is the same at every output, so it has no slope.'], [`x² − ${a}x + ${c}`, `Did not multiply ${a} by the power 2.`, `The slope of ${a}x² is ${2 * a}x.`]],
      rule: `x³/3 has the slope 3x²/3 = x². ${a}x² has ${2 * a}x, ${c}x has ${c}, and ${F} has none.`,
      why: 'The slope of total cost is marginal cost. Fixed cost has no part in it.',
    };
  },
];
const derivative = computedTextTemplate({
  id: 'N14.slope-of-a-business-function',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const f = rng.pick(FAMILIES)(rng);
    return {
      text: `${pickMade(rng).firm} describes ${f.what} by the function **${f.name} = ${f.text}**. What is its slope, d${f.name}/dx?`,
      conventions: ['x is above nil. ln is the logarithm to the base e.'],
      hints: ['Take the function term by term. Which terms do not change with x?'],
      working: [{ title: 'Term by term', text: f.rule }],
      explanation: f.why,
      correct: f.right,
      errors: f.wrong.map(([v, m, w, k]) => err(v, m, w, k)),
    };
  },
  check: (q) => {
    const name = /function \*\*(\w) =/.exec(q.prompt.text)?.[1] as string;
    const f = readFn(q, name);
    const fits = q.options.filter((o) => [3, 7, 12].every((x) => Math.abs(slope(f, x) - working(o.text)({ x })) < 1e-3 * Math.max(1, Math.abs(slope(f, x)))));
    return fits.length === 1 ? (fits[0]?.text as string) : '';
  },
});

const rootCost = figureTemplate({
  id: 'N14.cost-of-about-one-more',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const g = pickMade(rng);
    const [r, j, c] = [rng.int(6, 20), rng.int(6, 40), rng.int(20, 90)];
    const [x, k] = [r * r, 2 * r * j];
    const F = 500 * rng.int(4, 30);
    const C = F + c * x + k * r;
    return {
      text: `The monthly cost of ${g.firm} for x ${g.many} is **C = ${expr([F, ''], [c, 'x'], [k, '√x'])}**. The root stands for handling cost, which grows more slowly than output. At present the firm makes ${x} ${g.many}. About how much does one more ${g.one} add to total cost, by the slope of C?`,
      conventions: ['C is in rupees.'],
      hints: ['√x is x to the power ½. Bring the power down and lower it by one.'],
      working: [{ title: 'Slope', text: `dC/dx = ${c} + ${fig(k)} ÷ (2√x) = ${c} + ${fig(k / 2)}/√x` }, { title: `At x = ${x}`, text: `${c} + ${fig(k / 2)} ÷ ${r} = ${c} + ${j} = ${c + j}` }],
      explanation: `Marginal cost is ${rupees(c + j)}. Average cost is ${rupees(Math.round(C / x))}, for it also carries the fixed cost and the dearer first units.`,
      answer: c + j,
      errors: [
        err(c + 2 * j, 'Forgot the ½.', `The slope of √x is 1/(2√x), so ${fig(k)} is halved.`, true),
        err(C / x, 'Took the average cost.', 'Total cost ÷ output tells what all units cost on average, and not what the next one adds.'),
        err(c + k / 2, 'Left √x out of the slope.', `The slope is ${fig(k / 2)} divided by √x, which is ${r}.`),
        err(c, 'Left out the handling cost.', 'It grows with output as well, only more and more slowly.'),
      ],
    };
  },
  check: (q) => slope(readFn(q, 'C'), grab(q, /At present the firm makes ([\d,]+)/)),
});

// ---------------------------------------------------------------- c2: top or bottom

const topOrBottom = computedTextTemplate({
  id: 'N14.top-or-bottom',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const [r1, r2] = [rng.int(2, 20), rng.int(26, 60)].map((v) => 2 * v) as [number, number];
    const k = rng.pick([1, 2, 3]);
    const [profit, top] = [rng.bool(), rng.bool()];
    const mid = (r1 + r2) / 2;
    const second = profit ? expr([2 * k * mid, ''], [-2 * k, 'x']) : expr([2 * k, 'x'], [-2 * k * mid, '']);
    const right = profit === top ? r2 : r1;
    const other = right === r1 ? r2 : r1;
    const L = profit ? 'P' : 'M';
    const t = (x: number) => `${x} units`;
    const v = 2 * k * Math.abs(right - mid);
    return {
      text: `${profit ? 'The monthly profit P' : 'The marginal cost M'} of ${pickMade(rng).firm} changes with the output x. Its slope is nil at two outputs, ${r1} and ${r2} units. The second derivative is **S = ${second}**. At which output does ${profit ? 'profit' : 'marginal cost'} have a **${top ? 'high point' : 'low point'}**?`,
      conventions: [`S stands for d²${L}/dx².`],
      hints: ['Put each of the two outputs into the second derivative and look at the sign.'],
      working: [{ title: `At ${r1} units`, text: `S = ${fig((profit ? -1 : 1) * 2 * k * (r1 - mid))}` }, { title: `At ${r2} units`, text: `S = ${fig((profit ? -1 : 1) * 2 * k * (r2 - mid))}` }],
      explanation: `At ${right} units the second derivative is ${top ? '−' : '+'}${v}. A ${top ? 'minus' : 'plus'} means that the slope is ${top ? 'falling, from plus to minus: a high point' : 'rising, from minus to plus: a low point'}.`,
      correct: t(right),
      errors: [
        err(t(other), 'Turned the sign round.', `At ${other} units S is ${top ? 'positive, which shows a low point' : 'negative, which shows a high point'}.`, true),
        err(t(mid), 'Took the output at which the second derivative is nil.', `At ${mid} units the slope itself is not nil. It is there that the curve is steepest between the two points.`),
        err(rng.bool() ? 'Both outputs' : 'Neither of the two', 'Did not test the points one by one.', `The second derivative has different signs at ${r1} and ${r2} units, so one is a high point and the other a low point.`),
      ],
    };
  },
  check: (q) => {
    const [, a, b] = /two outputs, (\d+) and (\d+) units/.exec(q.prompt.text) as unknown as [string, string, string];
    const s = readFn(q, 'S');
    const wantsHigh = q.prompt.text.includes('**high point**');
    return `${[a, b].find((x) => s(Number(x)) < 0 === wantsHigh)} units`;
  },
});

// ---------------------------------------------------------------- c3: the best output

const oneMore = computedTextTemplate({
  id: 'N14.make-more-or-less',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const g = pickMade(rng);
    const [B, d, c] = [rng.int(1, 4), rng.int(1, 4), rng.step(20, 90, 5)];
    const best = rng.step(20, 70, 5);
    const x = best + rng.pick([-10, -8, -5, 5, 8, 10]);
    const A = c + 2 * (B + d) * best;
    const F = 100 * rng.int(5, 25);
    const [MR, MC, p] = [A - 2 * B * x, c + 2 * d * x, A - B * x];
    const say = (gap: number) => (gap > 0 ? `More: the next one adds about ${rupees(gap)}` : `Less: the last one took away about ${rupees(-gap)}`);
    const gap = MR - MC;
    const others = [
      err(MR - c - d * x, 'Took the average variable cost for marginal cost.', `The slope of ${expr([d, 'x²'])} is ${2 * d}x.`),
      err(p - c - d * x, 'Compared two averages.', 'Price and average variable cost say what a unit leaves on average, and not what the next one adds.'),
      err(-gap, 'Took MR from MC.', 'Profit is sales value less cost, so its slope is MR − MC.'),
      err(gap - F / x, 'Took off fixed cost per unit as well.', 'One unit more or less does not change the fixed cost.'),
      err(MR - (F / x + c + d * x), 'Took the average cost for marginal cost.', 'Average cost also holds a share of the fixed cost, which one more unit does not raise.'),
    ].filter((e) => whole(e.value) && e.value !== 0);
    const values = [gap, p - MC, ...others.map((e) => e.value)];
    if (new Set(values).size < values.length || others.length < 4 || p === MC || MR <= 0) return null;
    return {
      text: `${g.firm} sells ${g.many} at a price of **p = ${expr([A, ''], [-B, 'x'])}** and has a total cost of **C = ${expr([F, ''], [c, 'x'], [d, 'x²'])}**. It now makes ${x} ${g.many} a month. By the slopes at this output, should it make more or less, and what does one ${g.one} more or less mean for profit?`,
      conventions: [IN_RUPEES],
      hints: ['Write sales value as p × x before you look for its slope. Then compare the slopes of sales value and cost.'],
      working: [{ title: 'Marginal revenue', text: `R = ${expr([A, 'x'], [-B, 'x²'])}, so MR = ${expr([A, ''], [-2 * B, 'x'])} = ${fig(MR)}` }, { title: 'Marginal cost', text: `MC = ${expr([c, ''], [2 * d, 'x'])} = ${fig(MC)}` }, { title: 'Marginal profit', text: `${fig(MR)} − ${fig(MC)} = ${fig(gap)}` }],
      explanation: `Marginal profit is ${gap < 0 ? 'negative' : 'positive'}, so profit rises if output ${gap < 0 ? 'falls' : 'rises'}, until MR and MC are equal at ${best} ${g.many}.`,
      correct: say(gap),
      errors: [
        err(say(p - MC), 'Took the price for marginal revenue.', `A further ${g.one} also lowers the price of all others, so it adds only ${rupees(MR)} to sales value.`, true),
        ...others.map((e) => ({ ...e, value: say(e.value) })),
      ],
    };
  },
  check: (q) => {
    const [p, C] = [readFn(q, 'p'), readFn(q, 'C')];
    const x = grab(q, /now makes ([\d,]+)/);
    const g = Math.round(slope((v) => v * p(v) - C(v), x) * 100) / 100;
    return g > 0 ? `More: the next one adds about ${rupees(g)}` : `Less: the last one took away about ${rupees(-g)}`;
  },
});

/** Profit with a low point at r1 and a top at r2; marginal cost is a x² − … and never below nil. */
function cubic(rng: Rng, share: [number, number] = [20, 70]) {
  const a = rng.pick([1, 1, 3]);
  const [B, r1] = [rng.int(1, 4), rng.int(1, 5)];
  const r2 = rng.int(3 * r1 + 2, 3 * r1 + 12);
  const A = 10 * rng.int(8, 40);
  const lin = a * (r1 + r2) + 2 * B;
  const c = A + a * r1 * r2;
  if (lin % 2 !== 0 || r2 > 24 || c - (lin * lin) / (4 * a) < 10 || A - B * r2 < 10) return null;
  /** Profit before fixed cost. */
  const G = (x: number) => x * ((-a * x * x) / 3 + (a * (r1 + r2) * x) / 2 - a * r1 * r2);
  const F = Math.round((G(r2) * rng.int(...share)) / 100);
  if (F < 5) return null;
  const x3 = a === 1 ? 'x³/3' : 'x³';
  return {
    a, B, r1, r2, A, lin, c, F, G,
    price: expr([A, ''], [-B, 'x']),
    cost: expr([1, x3], [-lin / 2, 'x²'], [c, 'x'], [F, '']),
    profit: expr([-1, x3], [lin / 2 - B, 'x²'], [A - c, 'x'], [-F, '']),
    slope: expr([-a, 'x²'], [a * (r1 + r2), 'x'], [-a * r1 * r2, '']),
  };
}

const cubicOutput = figureTemplate({
  id: 'N14.best-output-with-a-curved-cost',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [b, k] = [pickBulk(rng), cubic(rng)];
    if (!k) return null;
    const { a, r1, r2, lin, A, B } = k;
    return {
      text: `${b.firm} makes ${b.goods}. The price that buyers pay is **p = ${k.price}** a tonne, and the total cost of a day is **C = ${k.cost}**. How many tonnes a day bring the highest profit?`,
      conventions: [IN_THOUSANDS],
      hints: ['Set the slope of profit to nil. It gives two outputs. Which one passes the second test?'],
      working: [
        { title: 'Profit', text: `P = px − C = ${k.profit}` },
        { title: 'Slope', text: `dP/dx = ${k.slope}${a === 1 ? '' : ` = −${a}(x² − ${r1 + r2}x + ${r1 * r2})`} = 0, so x = ${r1} or x = ${r2}` },
        { title: 'Second test', text: `d²P/dx² = ${expr([-2 * a, 'x'], [a * (r1 + r2), ''])}. At ${r1}: ${fig(a * (r2 - r1))}, a low point. At ${r2}: ${fig(-a * (r2 - r1))}, a top.` },
        { title: 'Nil output', text: `P(${r2}) = ${fig(Math.round((k.G(r2) - k.F) * 100) / 100)}, more than the ${fig(-k.F)} of standing still` },
      ],
      explanation: `Profit is highest at ${r2} tonnes. At ${r1} ${r1 === 1 ? 'tonne' : 'tonnes'} the slope is nil too, but there profit is at a low point.`,
      answer: r2,
      errors: [
        err(r1, 'Took the first of the two outputs.', `At ${r1} the second derivative is positive, so this is a low point of profit.`, true),
        ...(whole(A / (2 * B)) ? [err(A / (2 * B), 'Looked for the highest sales value.', `There marginal revenue is nil, but a further tonne still costs something to make.`)] : []),
        err((r1 + r2) / 2, 'Set the second derivative to nil.', 'There the slope of profit is at its highest, and profit is still rising.'),
        err(r1 + r2, 'Left the constant out of the slope.', `The term ${fig(-a * r1 * r2)} belongs to dP/dx as well.`),
        err(lin / (2 * a), 'Took the output with the lowest marginal cost.', 'Profit is highest where marginal cost equals marginal revenue, and not where it is lowest.'),
      ],
    };
  },
  check: (q) => {
    const [p, C] = [readFn(q, 'p'), readFn(q, 'C')];
    return peak((x) => x * p(x) - C(x), 0, 40);
  },
});

const advertising = figureTemplate({
  id: 'N14.best-spending-on-advertising',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickMade(rng);
    const root = rng.pick([6, 8, 9, 10, 12, 14, 15, 16, 18, 20]);
    const m = rng.step(80, 400, 40);
    const k = (2000 * root) / m;
    const base = 100 * rng.int(8, 40);
    const p = m * rng.pick([1.25, 1.5]);
    if (!whole(k, p) || k < 20) return null;
    return {
      text: `${g.firm} sells ${g.many} at ${rupees(p)}. Each brings a contribution of ${rupees(m)}. If it spends y thousand rupees a month on advertising, it sells **S = ${expr([base, ''], [k, '√y'])}** ${g.many}. How much should it spend a month?`,
      conventions: ['Price and cost of a unit stay the same, and the firm can make all that is sold. The firm wants the highest contribution after advertising.'],
      hints: ['Write the contribution less advertising as a function of y. The slope of √y is 1/(2√y).'],
      working: [
        { title: 'Function', text: `${fig(m)} × (${expr([base, ''], [k, '√y'])}) − 1,000y` },
        { title: 'Slope', text: `${fig(m * k)} ÷ (2√y) − 1,000 = 0, so √y = ${fig(m * k)} ÷ 2,000 = ${root} and y = ${root * root}` },
        { title: 'Second test', text: `The second derivative is −${fig(m * k)} ÷ (4y√y), negative for every y: a top` },
      ],
      explanation: `At ${rupees(1000 * root * root)}, the last ₹ 1,000 of advertising brings just ₹ 1,000 of contribution. More advertising would still sell more ${g.many}, but would cost more than it brings.`,
      answer: 1000 * root * root,
      errors: [
        err(4000 * root * root, 'Forgot the ½ in the slope of the root.', 'The slope of √y is 1/(2√y). Without the 2 the answer is four times too high.', true),
        err((1000 * (p * k) ** 2) / 4e6, 'Took the price for the contribution.', 'Each further unit also has to be made. Only its contribution can pay for advertising.'),
        err(500 * root * root, 'Divided the answer by two at the end.', 'The 2 stands beside √y, so it has to be used before you square.'),
        err(2000 * root * root, 'Doubled the answer at the end.', `√y = ${root} holds the 2 already. It only has to be squared.`),
      ],
    };
  },
  check: (q) => {
    const [, m = 0] = amounts(q);
    const S = readFn(q, 'S', 'y');
    return Math.round(peak((a) => m * S(a) - 1000 * a, 0, 3000) * 1000);
  },
});

const fromAverage = figureTemplate({
  id: 'N14.price-from-an-average-cost-function',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickMade(rng);
    const [B, d] = [rng.int(1, 5), rng.int(1, 4)];
    const x = (2 * B + d) * rng.int(1, 5);
    const c = rng.step(30, 150, 5);
    const A = c + 2 * (B + d) * x;
    /** The output with the lowest average cost: a natural trap, on either side of the best one. */
    const low = x + rng.pick([-12, -10, -8, -6, -4, 3, 5]);
    const F = d * low * low;
    const [slip, even] = [(A - c) / (2 * B + d), (A - c) / (B + d)];
    if (x < 12 || low < 6 || F < 200 || F > 0.9 * (B + d) * x * x || A - B * x > DEAREST) return null;
    return {
      text: `${g.firm} sells x ${g.many} a month at a price of **p = ${expr([A, ''], [-B, 'x'])}**. Its books show the **average** cost of a ${g.one}: **A = ${fig(F)}/x + ${c} + ${expr([d, 'x'])}**. Which price brings the highest profit?`,
      conventions: ['p and A are in rupees. A holds fixed cost and variable cost.'],
      hints: ['Marginal cost is the slope of total cost. How do you get from average cost to total cost?'],
      working: [
        { title: 'Total cost', text: `C = A × x = ${expr([F, ''], [c, 'x'], [d, 'x²'])}, so MC = ${expr([c, ''], [2 * d, 'x'])}` },
        { title: 'MR = MC', text: `${expr([A, ''], [-2 * B, 'x'])} = ${expr([c, ''], [2 * d, 'x'])}, so x = ${fig(A - c)} ÷ ${2 * (B + d)} = ${x}` },
        { title: 'Second test', text: `The slope of MR, ${fig(-2 * B)}, is below the slope of MC, ${2 * d}: a top` },
        { title: 'Price', text: `p = ${fig(A)} − ${B} × ${x} = ${fig(A - B * x)}` },
      ],
      explanation: `The best output is ${x} ${g.many}, at a price of ${rupees(A - B * x)}. An average has to be multiplied by x before its slope says anything about the next unit.`,
      answer: A - B * x,
      errors: [
        err(A - B * slip, 'Took the variable part of average cost for marginal cost.', `Total cost holds ${expr([d, 'x²'])}, with a slope of ${2 * d}x and not ${expr([d, 'x'])}.`, true),
        err(A - B * low, 'Took the output with the lowest average cost.', `Average cost is lowest at ${low} ${g.many}, but it takes no notice of what buyers pay.`),
        err(A - 2 * B * x, 'Gave marginal revenue.', `At ${x} ${g.many}, one more adds this sum to sales value. The price comes from the function p.`),
        err(A - B * even, 'Looked for the output at which the price just covers average variable cost.', 'There nothing is left for fixed cost or profit.'),
        err(A - (B * (A - c)) / (2 * B), 'Left out the part of cost that rises with x².', 'Then marginal cost would be the same at all outputs.'),
      ],
    };
  },
  check: (q) => {
    const [p, A] = [readFn(q, 'p'), readFn(q, 'A')];
    return p(peak((x) => x * (p(x) - A(x)), 0.5, 400));
  },
});

const hiddenFixed = figureTemplate({
  id: 'N14.fixed-cost-behind-the-best-output',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickMade(rng);
    const [B, d] = [rng.int(2, 7), rng.int(2, 7)];
    const x = rng.step(20, 60, 5);
    const c = rng.step(30, 150, 5);
    const A = c + 2 * (B + d) * x;
    const P = 100 * Math.round((Math.min(B, d) * x * x * rng.int(20, 70)) / 10000);
    if (B === d || P < 200 || A - B * x > DEAREST) return null;
    const F = (B + d) * x * x - P;
    return {
      text: `${g.firm} sells x ${g.many} a month at **p = ${expr([A, ''], [-B, 'x'])}**. Its cost has the form C = F + cx + ${expr([d, 'x²'])}, but the pages that show F and c are lost. The firm is known to make ${x} ${g.many} a month, its best output, with a profit of ${rupees(P)}. What is the fixed cost F?`,
      conventions: ['p, C and F are in rupees. Best means the highest profit.'],
      hints: ['At the best output MR = MC. This gives c first.'],
      working: [
        { title: 'Marginal revenue', text: `${fig(A)} − ${2 * B} × ${x} = ${fig(A - 2 * B * x)}` },
        { title: 'c from MR = MC', text: `c + ${2 * d} × ${x} = ${fig(A - 2 * B * x)}, so c = ${fig(c)}` },
        { title: 'Before fixed cost', text: `${x} × ${fig(A - B * x)} − ${fig(c)} × ${x} − ${d} × ${fig(x * x)} = ${fig((B + d) * x * x)}` },
        { title: 'Fixed cost', text: `${fig((B + d) * x * x)} − ${fig(P)} = ${fig(F)}` },
      ],
      explanation: `The best output tells what the next unit costs, and so c = ${rupees(c)}. What is left before fixed cost, less the profit, must be the fixed cost.`,
      answer: F,
      errors: [
        err(d * x * x - P, 'Set the price equal to marginal cost.', `That gives a c that is ${rupees(B * x)} too high. At the best output, marginal cost equals marginal revenue, which lies below the price.`, true),
        err(B * x * x - P, `Took off ${expr([d, 'x²'])} twice.`, `${expr([d, 'x²'])} is part of cost once only.`),
        err((B + d) * x * x + P, 'Added the profit.', 'Fixed cost and profit share what is left, so the profit is taken off.'),
        err((B + d) * x * x, 'Forgot the profit.', 'This is what is left for fixed cost and profit together.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const p = readFn(q, 'p');
    const x = grab(q, /known to make (\d+)/);
    const d = Number(/cx \+ (\d+)x²/.exec(t)?.[1]);
    const c = slope((v) => v * p(v) - d * v * v, x);
    return Math.round(x * p(x) - c * x - d * x * x - (amounts(q)[0] as number));
  },
});

// ---------------------------------------------------------------- c4: highest sales value and elasticity

const TRIPS = [
  { ask: 'Nauka Tours lets a boat for a day trip', n: 'people', fee: 'fare', base: [20, 40], step: [5, 10, 20] },
  { ask: 'Parvat Trails runs a weekend trek', n: 'people', fee: 'fee', base: [10, 20], step: [50, 100] },
  { ask: 'Swad Cooking School plans a one-day course', n: 'guests', fee: 'fee', base: [12, 24], step: [20, 25, 50] },
  { ask: 'Rangoli Workshops offers a class for one evening', n: 'pupils', fee: 'fee', base: [15, 30], step: [10, 20] },
  { ask: 'Sarathi Coaches lets a coach for a temple tour', n: 'passengers', fee: 'fare', base: [20, 30], step: [10, 20, 25] },
] as const;
const groupSize = figureTemplate({
  id: 'N14.group-with-a-falling-fare',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const s = rng.pick(TRIPS);
    const n0 = rng.step(s.base[0], s.base[1], 2);
    const r = rng.pick(s.step);
    const y = rng.int(4, 16);
    const f = r * (n0 + 2 * y);
    if (Math.abs(n0 - y) < 2) return null;
    const cap = 5 * Math.ceil((n0 + y + 5) / 5);
    return {
      text: `${s.ask}. For ${n0} ${s.n} the ${s.fee} is ${rupees(f)} each. For every one of the ${s.n} beyond ${n0}, the ${s.fee} falls by ${rupees(r)} for **all**. There is room for ${cap}. How many ${s.n} bring the highest receipts?`,
      hints: [`Let y be the number beyond ${n0}. Then ${n0} + y pay ${f} − ${r}y each.`],
      working: [{ title: 'Receipts', text: `(${n0} + y)(${fig(f)} − ${r}y) = ${fig(n0 * f)} + ${fig(f - n0 * r)}y − ${expr([r, 'y²'])}` }, { title: 'Slope', text: `${fig(f - n0 * r)} − ${2 * r}y = 0, so y = ${y}. The second derivative is −${2 * r}: a top.` }, { title: 'Group', text: `${n0} + ${y} = ${n0 + y}` }],
      explanation: `With ${n0 + y} ${s.n} at ${rupees(f - r * y)} each, receipts are ${rupees((n0 + y) * (f - r * y))}. One more or one less brings ${rupees(r)} less.`,
      answer: n0 + y,
      errors: [
        err(y, `Gave only those beyond ${n0}.`, `y is the number above ${n0}. The group is ${n0} + ${y}.`, true),
        err(cap, 'Filled all places.', `Beyond ${n0 + y}, the lower ${s.fee} for all takes away more than the next one pays.`),
        err(n0 + 2 * y, 'Forgot the 2 in the slope of y².', `The slope of ${expr([r, 'y²'])} is ${2 * r}y.`),
        err(n0, 'Kept the group as it is.', `One more would still add ${rupees(f - n0 * r - r)} to receipts.`),
      ],
    };
  },
  check: (q) => {
    const [f = 0, r = 0] = amounts(q);
    const [n0, cap] = [grab(q, /For (\d+) /), grab(q, /room for (\d+)/)];
    let best = n0;
    const got = (n: number) => n * (f - r * Math.max(0, n - n0));
    for (let n = 1; n <= cap; n++) if (got(n) > got(best)) best = n;
    return best;
  },
});

const curvedDemand = figureTemplate({
  id: 'N14.highest-sales-value-on-a-curve',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickMade(rng);
    const [b, x] = [rng.int(1, 5), rng.int(8, 24)];
    const A = 3 * b * x * x;
    if (A % 2 !== 0 || A > 1.5 * DEAREST) return null;
    return {
      text: `Demand for the ${g.many} of ${g.firm} does not follow a straight line. To sell x hundred a month, the firm must charge **p = ${expr([A, ''], [-b, 'x²'])}** rupees each. At which **price** is the sales value highest?`,
      conventions: ['x is the number sold in hundreds.'],
      hints: ['Sales value is p × x. Find the best x first, and then its price.'],
      working: [{ title: 'Sales value', text: `px = ${expr([A, 'x'], [-b, 'x³'])}, in hundreds of rupees` }, { title: 'Slope', text: `${fig(A)} − ${expr([3 * b, 'x²'])} = 0, so x² = ${x * x} and x = ${x}` }, { title: 'Second test', text: `−${6 * b}x is negative: a top` }, { title: 'Price', text: `${fig(A)} − ${b} × ${x * x} = ${fig((2 * A) / 3)}` }],
      explanation: `The price is two thirds of ${rupees(A)}, the price at which nobody buys. The rule of one half holds only for a straight line.`,
      answer: (2 * A) / 3,
      errors: [
        err(A / 2, 'Took half of the price at which nobody buys.', 'That is right for a straight demand line. This one is curved.', true),
        err(A / 3, 'Gave the fall in price.', `${rupees(A / 3)} is what comes off ${rupees(A)}.`),
        err(A - b * x, 'Forgot to square x.', `The price falls by ${expr([b, 'x²'])}, which is ${fig(b * x * x)}.`),
        err((3 * A) / 4, 'Took half of the units at which the price falls to nil.', 'This works for a straight line only. Set the slope of the sales value to nil instead.'),
      ],
    };
  },
  check: (q) => {
    const p = readFn(q, 'p');
    return Math.round(p(peak((x) => x * p(x), 0, 60)) * 1e4) / 1e4;
  },
});

const markUp = figureTemplate({
  id: 'N14.price-from-elasticity-and-cost',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickMade(rng);
    const E = rng.pick([1.5, 1.6, 2.5, 3, 4, 5, 6]);
    const m = rng.step(60, 900, 30);
    const p = (m * E) / (E - 1);
    if (!whole(p, m * (1 + 1 / E)) || p > DEAREST) return null;
    return {
      text: `A further ${g.one} costs ${g.firm} ${rupees(m)} at any output. Market research finds that the price elasticity of demand is ${E} at every price. Which price brings the highest profit?`,
      conventions: ['Elasticity is given as a positive number. At a price p, marginal revenue is p × (1 − 1 ÷ elasticity).'],
      hints: ['At the best price, marginal revenue equals marginal cost. Solve this for p.'],
      working: [{ title: 'MR = MC', text: `p × (1 − 1 ÷ ${E}) = ${fig(m)}` }, { title: 'Price', text: `p = ${fig(m)} × ${E} ÷ (${E} − 1) = ${fig(p)}` }],
      explanation: `At ${rupees(p)}, a further ${g.one} adds just ${rupees(m)} to sales value. The less buyers react to the price, the further it lies above marginal cost.`,
      answer: p,
      errors: [
        err(m * (1 + 1 / E), 'Added one part of the elasticity to cost.', `The share 1 ÷ ${E} is taken from the price and not from cost.`, true),
        err(m * E, 'Multiplied cost by the elasticity.', `This leaves out the division by ${E} − 1.`),
        err(m / (1 - 1 / E) - m, 'Gave the gap between price and cost.', 'The question asks for the whole price.'),
        err((m * (E + 1)) / (E - 1), 'Mixed up the terms of the formula.', `Above the line stands ${E}.`),
        err(m, 'Set the price equal to marginal cost.', 'That holds only where one firm cannot move the price.'),
      ],
    };
  },
  check: (q) => {
    const [m = 0] = amounts(q);
    const E = grab(q, /elasticity of demand is ([\d.]+) at/);
    // Any demand of this kind will do: units = 1,000 ÷ p^E.
    return Math.round(peak((p) => ((p - m) * 1e6) / (p / m) ** E, m, 6 * m) * 100) / 100;
  },
});

// ---------------------------------------------------------------- c5: lowest cost

const RIDES = [
  { who: 'A lorry of Pawan Roadways', wages: 'the driver and the hire of the lorry', k: [0.3, 0.4, 0.5], v: [40, 70] },
  { who: 'A goods boat of Meghna Ferries', wages: 'the crew and the hire of the boat', k: [3, 4, 5], v: [12, 24] },
  { who: 'A delivery van of Shefali Dairy', wages: 'the driver and the hire of the van', k: [0.15, 0.2, 0.25], v: [30, 60] },
  { who: 'A mobile crane of Balraj Lifting', wages: 'the crew and the hire of the crane', k: [0.8, 1, 1.2], v: [20, 40] },
] as const;
const speed = figureTemplate({
  id: 'N14.cheapest-speed',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const s = rng.pick(RIDES);
    const v = rng.int(s.v[0], s.v[1]);
    const k = rng.pick(s.k);
    const w = k * v * v;
    if (!whole(w)) return null;
    return {
      text: `${s.who} needs fuel that costs **f = ${expr([k, 'v²'])}** rupees an hour at a speed of v km an hour. For each hour under way, ${s.wages} cost ${rupees(w)}. At which speed, in km an hour, is the cost of a **kilometre** lowest?`,
      conventions: ['The speed stays the same on the whole way.'],
      hints: ['One kilometre takes 1/v of an hour. Write the cost of a kilometre as a function of v.'],
      working: [{ title: 'Cost of a kilometre', text: `(${fig(w)} + ${expr([k, 'v²'])}) ÷ v = ${fig(w)}/v + ${expr([k, 'v'])}` }, { title: 'Slope', text: `−${fig(w)}/v² + ${k} = 0, so v² = ${fig(w)} ÷ ${k} = ${fig(v * v)} and v = ${v}` }, { title: 'Second test', text: `${fig(2 * w)}/v³ is positive: a lowest point` }],
      explanation: `At ${v} km an hour, fuel costs ${rupees(w)} an hour, just as much as ${s.wages}. Slower, the hours cost too much. Faster, the fuel does.`,
      answer: v,
      errors: [
        err(v * Math.SQRT2, 'Used the formula of the order size, with its 2.', `There the 2 comes from the average stock. Here the slope of ${expr([k, 'v'])} is ${k}.`, true),
        err(v / Math.SQRT2, `Kept ${expr([k, 'v²'])} for a kilometre.`, 'Fuel for an hour must be divided by the kilometres of that hour.'),
        err(v / 2, 'Halved the speed at the end.', 'The square root is the answer already.'),
        err(2 * v, 'Doubled the speed at the end.', `At twice the speed, fuel for a kilometre costs twice as much.`),
      ],
    };
  },
  check: (q) => {
    const f = readFn(q, 'f', 'v');
    const [w = 0] = amounts(q);
    return dip((v) => (w + f(v)) / v, 1, 200);
  },
});

const STORES = [
  { who: 'Kasturi Dairy', what: 'sugar', unit: 'kg' }, { who: 'Uttara Bakery', what: 'flour', unit: 'kg' }, { who: 'Neelam Paints', what: 'solvent', unit: 'litres' }, { who: 'Shabnam Laundry', what: 'detergent', unit: 'kg' }, { who: 'Anand Canteens', what: 'cooking oil', unit: 'litres' }, { who: 'Rohini Farms', what: 'seed', unit: 'kg' },
] as const;
const one = (unit: string) => (unit === 'litres' ? 'litre' : unit);
const orderSize = figureTemplate({
  id: 'N14.order-size-with-carriage',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const s = rng.pick(STORES);
    const [q, n, h] = [rng.step(200, 2000, 100), rng.pick([4, 5, 6, 8, 10, 12]), rng.int(2, 12)];
    const [D, O] = [q * n, (h * q) / (2 * n)];
    const u = rng.int(1, 4);
    if (!whole(O) || O < 60 || O > 1500) return null;
    return {
      text: `${s.who} uses ${fig(D)} ${s.unit} of ${s.what} a year, at an even rate. Each order costs ${rupees(O)}, plus carriage of ${rupees(u)} for every ${one(s.unit)} in it. To keep one ${one(s.unit)} in store for a year costs ${rupees(h)}. Which order size gives the lowest yearly cost?`,
      conventions: [`A new lot comes in when the old one is used up, so on average half a lot is in store. The price of ${s.what} does not depend on the lot.`],
      hints: ['Write the yearly cost T as a function of the lot q. Which of its terms change with q?'],
      working: [
        { title: 'Yearly cost', text: `T = ${fig(D)}/q × (${fig(O)} + ${expr([u, 'q'])}) + ${h}q/2 = ${fig(D * O)}/q + ${fig(D * u)} + ${fig(h / 2)}q` },
        { title: 'Slope', text: `−${fig(D * O)}/q² + ${fig(h / 2)} = 0, so q² = ${fig(q * q)} and q = ${fig(q)}` },
        { title: 'Second test', text: `${fig(2 * D * O)}/q³ is positive: a lowest point` },
      ],
      explanation: `The best lot is ${fig(q)} ${s.unit}. Carriage is ${rupees(D * u)} a year for every order size, so it has no slope and drops out.`,
      answer: q,
      errors: [
        err(q / Math.SQRT2, 'Took the whole lot for the stock on hand.', 'On average only half a lot is in store.', true),
        err(Math.sqrt((2 * D * (O + u)) / h), 'Added the carriage of one unit to the cost of an order.', 'Carriage is paid for each unit, so its yearly sum is the same for all lots.'),
        err(Math.sqrt((2 * D * O) / (h + u)), 'Added carriage to the cost of keeping stock.', 'Carriage is paid once for a unit, however long it lies in store.'),
        err(q * Math.SQRT2, 'Halved the cost of keeping stock twice.', `The slope of ${h}q/2 is ${fig(h / 2)}. The ½ is in it already.`),
        err(D / 12, 'Ordered once a month.', 'The calendar does not know the costs. The slope of T decides.'),
      ],
    };
  },
  check: (q) => {
    const [O = 0, u = 0, h = 0] = amounts(q);
    const D = grab(q, /uses ([\d,]+)/);
    return dip((x) => (D / x) * (O + u * x) + (h * x) / 2, 1, 6000);
  },
});

const averageTrap = figureTemplate({
  id: 'N14.profit-missed-at-the-lowest-average-cost',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickMade(rng);
    const [B, d] = [rng.int(1, 5), rng.int(1, 5)];
    const [low, best] = [rng.step(20, 60, 5), rng.step(20, 60, 5)];
    const gap = best - low;
    const c = rng.step(20, 120, 5);
    const A = c + 2 * (B + d) * best;
    const F = d * low * low;
    const R = (x: number) => (A - B * x) * x;
    const P = (x: number) => R(x) - F - c * x - d * x * x;
    if (Math.abs(gap) < 10 || Math.abs(gap) > 20 || B === d || P(low) < 300) return null;
    return {
      text: `${g.firm} sells x ${g.many} a month at **p = ${expr([A, ''], [-B, 'x'])}** and has a total cost of **C = ${expr([F, ''], [c, 'x'], [d, 'x²'])}**. The works manager always makes the number at which **average** cost is lowest. How much profit does this habit cost the firm each month?`,
      conventions: [IN_RUPEES],
      hints: ['Find two outputs: one from the slope of C ÷ x, the other from the slope of profit.'],
      working: [
        { title: 'Lowest average cost', text: `${fig(F)}/x + ${c} + ${expr([d, 'x'])} has the slope −${fig(F)}/x² + ${d} = 0, so x = ${low}` },
        { title: 'Highest profit', text: `${expr([A, ''], [-2 * B, 'x'])} = ${expr([c, ''], [2 * d, 'x'])}, so x = ${best}` },
        { title: 'Profits', text: `P(${low}) = ${fig(P(low))} and P(${best}) = ${fig(P(best))}` },
        { title: 'Gap', text: `${fig(P(best))} − ${fig(P(low))} = ${fig(P(best) - P(low))}` },
      ],
      explanation: `The manager makes ${low} ${g.many}, but ${best} would bring ${rupees(P(best) - P(low))} more. ${gap > 0 ? `Beyond ${low}, average cost rises, but a further ${g.one} still adds more to sales value than to cost.` : `The last ${-gap} lower the average cost, but they press the price down by more than that.`}`,
      answer: P(best) - P(low),
      errors: [
        err(d * gap * gap, 'Compared average cost at the two outputs.', `This looks at cost alone. The price also moves when output changes.`, true),
        err(B * gap * gap, 'Multiplied the change in price by the change in output.', 'The new price holds for all units that are sold, and cost changes with output as well.'),
        err(2 * (B + d) * gap * gap, `Used the slope of profit at ${low} for the whole way.`, `The slope shrinks to nil on the way to ${best}, so on average only half of it counts.`),
        err(P(low), 'Gave the profit that the manager earns.', 'The question asks for what is missing.'),
        err(Math.abs(R(best) - R(low)), 'Looked at sales value alone.', 'Cost changes with output as well.'),
      ],
    };
  },
  check: (q) => {
    const [p, C] = [readFn(q, 'p'), readFn(q, 'C')];
    const P = (x: number) => x * p(x) - C(x);
    return Math.round((P(peak(P, 0, 200)) - P(dip((x) => C(x) / x, 1, 200))) * 100) / 100;
  },
});

const wrongLot = figureTemplate({
  id: 'N14.cost-of-a-wrong-order-size',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(STORES);
    const [q, n, h] = [rng.step(240, 2400, 120), rng.pick([4, 5, 6, 8, 10, 12]), rng.int(2, 12)];
    const [D, O] = [q * n, (h * q) / (2 * n)];
    /** The lot moves with the root of the cost of an order, so a cost of r² times the true one gives r times the best lot. */
    const r = rng.pick([0.5, 0.75, 1.25, 1.5, 2]);
    const [now, guess] = [q * r, O * r * r];
    const extra = (h * q * (r + 1 / r - 2)) / 2;
    const T = (x: number, order = O) => (D * order) / x + (h * x) / 2;
    if (!whole(O, guess, now, D / now, extra, T(now)) || O < 60 || O > 2000 || extra < 60) return null;
    return {
      text: `${s.who} uses ${fig(D)} ${s.unit} of ${s.what} a year, at an even rate. An order costs ${rupees(O)}, and it costs ${rupees(h)} to keep one ${one(s.unit)} in store for a year. By a slip, the buyer has put the cost of an order at ${rupees(guess)}, and always orders the lot that would be best for this figure. How much does the slip add to the yearly cost of ordering and storing?`,
      conventions: ['A new lot comes in when the old one is used up, so on average half a lot is in store.'],
      hints: ['Work out two lots from the slope: the one that the buyer orders and the best one. What does each really cost?'],
      working: [
        { title: 'Lot of the buyer', text: `−${fig(D * guess)}/q² + ${fig(h / 2)} = 0, so q = ${fig(now)}` },
        { title: 'Best lot', text: `−${fig(D * O)}/q² + ${fig(h / 2)} = 0, so q = ${fig(q)}` },
        { title: 'True cost now', text: `${fig(D / now)} orders × ${fig(O)} + ${fig(now / 2)} × ${h} = ${fig(T(now))}` },
        { title: 'Lowest cost', text: `${fig(D / q)} orders × ${fig(O)} + ${fig(q / 2)} × ${h} = ${fig(T(q))}` },
      ],
      explanation: `The slip costs ${rupees(extra)} a year. The cost of an order was put ${fig(Math.abs(r * r - 1) * 100)}% too ${r > 1 ? 'high' : 'low'}, but the yearly cost is only about ${fig(Math.round((extra / T(q)) * 1000) / 10)}% above the lowest. The lot moves with the root of the cost, and near its lowest point the curve is flat.`,
      answer: extra,
      errors: [
        err(T(q, guess) - T(now, guess), 'Priced the orders at the wrong figure.', `The firm really pays ${rupees(O)} for an order. The figure of the buyer only decides the lot.`, true),
        err(Math.abs((h * now) / 2 - (h * q) / 2), 'Compared the cost of storing only.', `The number of orders changes as well, from ${fig(D / now)} to ${fig(D / q)}.`),
        err(Math.abs((D * O) / now - (D * O) / q), 'Compared the cost of ordering only.', 'The average stock changes as well.'),
        err(Math.abs(guess - O) * (D / now), 'Counted the slip once for each order.', 'The firm does not pay the wrong figure. It only orders a lot that is not the best one.'),
        err(T(q), 'Gave the lowest yearly cost.', 'The question asks for the difference between two costs.'),
        err(T(now), 'Gave the present yearly cost.', 'Even with the best lot, ordering and storing cost something.'),
      ],
    };
  },
  check: (q) => {
    const [O = 0, h = 0, guess = 0] = amounts(q);
    const D = grab(q, /uses ([\d,]+)/);
    const T = (order: number) => (x: number) => (D * order) / x + (h * x) / 2;
    return Math.round((T(O)(dip(T(guess), 1, 9000)) - T(O)(dip(T(O), 1, 9000))) * 100) / 100;
  },
});

// ---------------------------------------------------------------- c6: duties and commissions

const dutyRise = figureTemplate({
  id: 'N14.price-rise-after-a-duty',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickMade(rng);
    const [B, d] = [rng.int(1, 5), rng.int(1, 5)];
    const j = rng.int(3, 9);
    const t = 2 * (B + d) * j;
    const x = j + rng.step(20, 60, 5);
    const c = rng.step(20, 120, 5);
    const A = c + 2 * (B + d) * x;
    const after = x - j;
    // Even after the duty, what is left before fixed cost covers it, so the firm has a reason to go on.
    const F = 100 * rng.int(5, Math.min(30, Math.floor(((B + d) * after * after) / 110)));
    if (t > c || t < 12 || F < 500 || A - B * after > DEAREST) return null;
    return {
      text: `${g.firm} sells x ${g.many} a month at **p = ${expr([A, ''], [-B, 'x'])}** and has a total cost of **C = ${expr([F, ''], [c, 'x'], [d, 'x²'])}**. A new duty of ${rupees(t)} must be paid on every ${g.one}. By how much does the best price rise?`,
      conventions: [IN_RUPEES, BEST],
      hints: ['The duty adds to marginal cost. Work out the best price before and after it.'],
      working: [
        { title: 'Before', text: `${expr([A, ''], [-2 * B, 'x'])} = ${expr([c, ''], [2 * d, 'x'])}: x = ${x}, p = ${fig(A - B * x)}` },
        { title: 'After', text: `${expr([A, ''], [-2 * B, 'x'])} = ${expr([c + t, ''], [2 * d, 'x'])}: x = ${after}, p = ${fig(A - B * after)}` },
        { title: 'Rise', text: `${fig(A - B * after)} − ${fig(A - B * x)} = ${B * j}` },
      ],
      explanation: `The price rises by ${rupees(B * j)}, less than half of the duty. With a smaller output, a further ${g.one} costs less to make, and this takes up a part of the duty.`,
      answer: B * j,
      errors: [
        err(t / 2, 'Passed on half of the duty.', 'Half is right if marginal cost is the same at all outputs. Here it rises with x.', true),
        err(t, 'Passed on the whole duty.', 'At so high a price too many buyers would leave.'),
        err(2 * B * j, 'Forgot the 2 in the slopes of the squares.', `The slopes of ${expr([B, 'x²'])} and ${expr([d, 'x²'])} together are ${2 * (B + d)}x.`),
        err(j, 'Gave the fall in output.', `Output falls by ${j}. The price rises by ${B} for each of them.`),
        err(t - B * j, 'Gave the part that the firm bears.', 'This is what the price does not cover.'),
      ],
    };
  },
  check: (q) => {
    const [p, C] = [readFn(q, 'p'), readFn(q, 'C')];
    const [t = 0] = amounts(q);
    const price = (duty: number) => p(peak((x) => x * p(x) - C(x) - duty * x, 0, 300));
    return Math.round((price(t) - price(0)) * 1e4) / 1e4;
  },
});

const mostDuty = figureTemplate({
  id: 'N14.duty-that-brings-most',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickMade(rng);
    const [B, d] = [rng.int(1, 4), rng.int(1, 4)];
    const x = rng.step(20, 60, 2);
    const c = rng.step(40, 200, 10);
    const A = c + 2 * (B + d) * x;
    const F = 100 * rng.int(2, Math.max(3, Math.floor(((B + d) * x * x) / 500)));
    const t = (A - c) / 2;
    return {
      text: `${g.firm} is the only maker of a kind of ${g.one}. It sells x a month at **p = ${expr([A, ''], [-B, 'x'])}** and has a total cost of **C = ${expr([F, ''], [c, 'x'], [d, 'x²'])}**. The state plans a duty of ₹ t on each unit. After each change of the duty, the firm chooses its best output anew. Which duty brings the state the **most** money?`,
      conventions: [IN_RUPEES, 'The firm goes on working as long as it sells anything. Numbers are averages over many months, so parts of a unit count.'],
      hints: ['Write the firm’s best output as a function of t. Then multiply it by t.'],
      working: [
        { title: 'Output with a duty', text: `${expr([A, ''], [-2 * B, 'x'])} = ${expr([c, ''], [2 * d, 'x'])} + t, so x = (${fig(A - c)} − t) ÷ ${2 * (B + d)}` },
        { title: 'Money for the state', text: `t × x = (${fig(A - c)}t − t²) ÷ ${2 * (B + d)}` },
        { title: 'Slope', text: `${fig(A - c)} − 2t = 0, so t = ${fig(t)}. The second derivative is negative: a top.` },
      ],
      explanation: `At ${rupees(t)} the firm still makes ${x / 2} units, half as many as without a duty. A higher duty brings more from each unit, but too few units are left.`,
      answer: t,
      errors: [
        err(A - c, 'Took the duty that stops all sales.', `At ${rupees(A - c)} the firm makes nothing, and the state gets nothing.`, true),
        err(A / 2, 'Left out the cost of making the goods.', `Only what lies between ${rupees(A)} and the first cost of ${rupees(c)} can be shared.`),
        err(t / 2, 'Halved twice.', `The slope is ${fig(A - c)} − 2t, so one division by 2 is enough.`),
        err(A - B * (x / 2), 'Gave the price that buyers pay with this duty.', 'The question asks for the duty.'),
      ],
    };
  },
  check: (q) => {
    const [p, C] = [readFn(q, 'p'), readFn(q, 'C')].map(quadratic) as [(x: number) => number, (x: number) => number];
    // The firm's own search inside that of the state.
    const units = (t: number) => peak((x) => x * p(x) - C(x) - t * x, 0, 150);
    return Math.round(peak((t) => t * units(t), 0, p(0)) * 100) / 100;
  },
});

const commission = figureTemplate({
  id: 'N14.price-with-a-commission-on-sales',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickMade(rng);
    const s = rng.pick([10, 20, 25]);
    const up = 10 * rng.int(8, 40);
    const c = (up * (100 - s)) / 100;
    const k = rng.pick([2, 4, 5, 10]);
    const A = up + 20 * rng.int(8, 30);
    const p = (A + up) / 2;
    if (!whole(c, p) || c % 2 !== 0 || A < 1.5 * up) return null;
    const x = (k * (A - up)) / 2;
    return {
      text: `${g.firm} has so far sold only in its own shop. From now on it sells all its ${g.many} through a website. The site keeps ${s}% of the price of each sale. If the price is p, buyers take **x = ${fig(k * A)} − ${k}p** ${g.many} a month. Each one costs ${rupees(c)} to make and send. Which price brings the firm the highest profit?`,
      conventions: ['p is the price that buyers pay, in rupees. Fixed cost does not change.'],
      hints: [`The firm gets ${100 - s}% of the price. Write its contribution as a function of p.`],
      working: [
        { title: 'Contribution', text: `(${(100 - s) / 100}p − ${fig(c)}) × (${fig(k * A)} − ${k}p)` },
        { title: 'Slope', text: `${(100 - s) / 100} × (${fig(k * A)} − ${k}p) − ${k} × (${(100 - s) / 100}p − ${fig(c)}) = 0` },
        { title: 'Price', text: `Divide by ${fig((k * (100 - s)) / 100)}: ${fig(A)} + ${fig(c)} ÷ ${(100 - s) / 100} = 2p, so p = (${fig(A)} + ${fig(up)}) ÷ 2 = ${fig(p)}` },
        { title: 'Second test', text: `−${fig((2 * k * (100 - s)) / 100)} is negative: a top` },
      ],
      explanation: `The commission acts like a rise in cost from ${rupees(c)} to ${rupees(c)} ÷ ${(100 - s) / 100} = ${rupees(up)}. So the best price lies halfway between ${rupees(up)} and ${rupees(A)}. ${fig(x)} ${g.many} are sold.`,
      answer: p,
      errors: [
        err((A + c) / 2, 'Kept the price of the time without commission.', `The share of the site comes out of sales value, but the cost of ${rupees(c)} stays whole. So fewer, dearer sales pay better.`, true),
        err((A + c) / 2 / (1 - s / 100), `Raised the old price until ${100 - s}% of it is as much as before.`, 'This passes the whole commission on to buyers, and too many of them leave.'),
        err((A + c * (1 + s / 100)) / 2, `Raised the cost by ${s}%.`, `The firm gets ${100 - s}% of the price, so the cost must be divided by ${(100 - s) / 100}.`),
        err((A * (1 - s / 100) + c) / 2, 'Gave what the firm gets for a unit.', 'p is the price that buyers pay.'),
      ],
    };
  },
  check: (q) => {
    const units = readFn(q, 'x', 'p');
    const s = grab(q, /keeps (\d+)%/);
    const [c = 0] = amounts(q);
    return Math.round(peak((p) => ((p * (100 - s)) / 100 - c) * units(p), 0, 2000) * 1e4) / 1e4;
  },
});

// ---------------------------------------------------------------- c7: limits and whole numbers

const PLACES = [
  { who: 'Himkanya Ice Cream', one: 'cold store', many: 'cold stores', other: 'carrying ice cream to the shops' },
  { who: 'Dakshina Couriers', one: 'depot', many: 'depots', other: 'driving to the customers' },
  { who: 'Gramin Milk Union', one: 'collection point', many: 'collection points', other: 'fetching milk from the farms' },
  { who: 'Safai Services', one: 'tipping station', many: 'tipping stations', other: 'driving waste to them' },
  { who: 'Arogya Clinics', one: 'laboratory', many: 'laboratories', other: 'carrying samples to them' },
] as const;
const depots = computedTextTemplate({
  id: 'N14.whole-number-of-depots',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const s = rng.pick(PLACES);
    // Every third case lies where the nearer whole number is not the cheaper one.
    const ratio = rng.int(1, 3) === 1 ? rng.pick([6.1, 6.2, 12.1, 12.2, 20.1, 20.2]) : rng.int(5, 60) / 2;
    const a = 10 * rng.int(4, 40);
    const K = Math.round(ratio * a);
    const x = Math.sqrt(K / a);
    const T = (n: number) => a * n + K / n;
    const [lo, hi] = [Math.floor(x), Math.ceil(x)];
    if (lo === hi || !whole(K / lo, K / hi) || Math.abs(T(lo) - T(hi)) < 1) return null;
    const best = T(lo) < T(hi) ? lo : hi;
    const other = best === lo ? hi : lo;
    const near = Math.round(x) === other;
    const say = (n: number) => `${n} ${n === 1 ? s.one : s.many}`;
    const more = [
      err(say(Math.round(Math.sqrt((2 * K) / a))), 'Used the formula of the order size, with its 2.', `The slope of the running cost is ${a} for each ${s.one}, with no half in it.`),
      err(say(Math.round(Math.sqrt(K / (2 * a)))), 'Put a 2 below the line of the root.', `Neither of the two terms of the cost has a 2 in its slope.`),
      err(say(lo - 1), `Looked for low running cost alone.`, `With so few, ${s.other} costs too much.`),
      err(say(hi + 1), `Looked for short ways alone.`, `The ways get shorter, but each further ${s.one} costs ${a}.`),
    ].filter((e, i, all) => ![say(best), say(other), say(0)].includes(e.value) && all.findIndex((y) => y.value === e.value) === i);
    if (more.length < 2) return null;
    return {
      text: `${s.who} wants to know how many ${s.many} to run. Each costs ₹ ${a} thousand a year. With n of them, ${s.other} costs **K = ${fig(K)}/n** in thousands of rupees a year. How many ${s.many} give the lowest total cost?`,
      conventions: [`Only whole ${s.many} are possible.`],
      hints: ['Find the best n from the slope. Then work out the total cost at the whole numbers on both sides of it.'],
      working: [
        { title: 'Slope', text: `T = ${a}n + ${fig(K)}/n. ${a} − ${fig(K)}/n² = 0, so n = √${fig(Math.round((K / a) * 100) / 100)}, or about ${toDecimals(x, 2)}. Try ${lo} and ${hi}.` },
        { title: `${lo}`, text: `${fig(a * lo)} + ${fig(K / lo)} = ${fig(T(lo))}` },
        { title: `${hi}`, text: `${fig(a * hi)} + ${fig(K / hi)} = ${fig(T(hi))}` },
      ],
      explanation: `${say(best)} cost ₹ ${fig(T(best))} thousand a year, ₹ ${fig(Math.abs(T(lo) - T(hi)))} thousand less than ${other}.${near ? ` The root lies nearer to ${other}, but the cost climbs faster on the side of few ${s.many}.` : ''}`.replace(/^1 (.+?) cost/, '1 $1 costs'),
      correct: say(best),
      errors: [
        err(say(other), near ? 'Rounded the root to the nearest whole number.' : 'Rounded the root to the wrong side.', `At ${other} the total is ₹ ${fig(T(other))} thousand. Both neighbours have to be worked out.`, true),
        ...rng.shuffle(more).slice(0, 2),
      ],
    };
  },
  check: (q) => {
    const K = readFn(q, 'K', 'n');
    const a = amounts(q)[0] as number;
    const totals = Array.from({ length: 30 }, (_, i) => a * (i + 1) + K(i + 1));
    const n = totals.indexOf(Math.min(...totals)) + 1;
    const s = PLACES.find((v) => q.prompt.text.startsWith(v.who));
    return `${n} ${n === 1 ? s?.one : s?.many}`;
  },
});

const plantLimit = computedTextTemplate({
  id: 'N14.best-output-with-a-small-plant',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const [b, k] = [pickBulk(rng), cubic(rng, [30, 90])];
    if (!k) return null;
    const { r1, r2, G, F } = k;
    const want = rng.pick(['top', 'limit', 'limit', 'none', 'none']);
    const cap = want === 'top' ? r2 + rng.int(2, 5) : rng.int(r1 + 1, r2 - 1);
    const gain = G(cap);
    if ((want === 'limit' && gain < 3) || (want === 'none' && gain > -3)) return null;
    const say = (x: number) => (x === 0 ? 'Make nothing' : `Make ${x} ${x === 1 ? 'tonne' : 'tonnes'} a day`);
    const right = want === 'top' ? r2 : want === 'limit' ? cap : 0;
    const P = (x: number) => fig(Math.round((G(x) - F) * 100) / 100);
    const slips: Record<number, ReturnType<typeof err<string>>> = {
      [r1]: err(say(r1), 'Took an output with a slope of nil without the second test.', `At ${r1} profit is at its low point.`),
      [r2]: err(say(r2), 'Forgot the limit of the plant.', `The plant cannot make more than ${cap} tonnes a day.`),
      [cap]: err(say(cap), 'Filled the plant.', want === 'top' ? `Beyond ${r2} tonnes a further tonne costs more than it brings.` : `At ${cap} tonnes, sales value does not even cover the variable cost. The firm would lose more than its fixed cost.`),
      0: err(say(0), 'Gave up too early.', `At nil output the firm still loses its fixed cost of ${F}. ${want === 'top' ? `${r2} tonnes` : `${cap} tonnes`} are better than that.`),
    };
    const key = want === 'limit' ? r2 : cap;
    return {
      text: `${b.firm} makes ${b.goods}. By its functions of price and cost, the profit of a day is **P = ${k.profit}**. Its slope is nil at an output of ${r1} and of ${r2} tonnes. The plant can make at most ${cap} tonnes a day. What should the firm do?`,
      conventions: [IN_THOUSANDS, `The fixed cost of ${F} goes on even if nothing is made. ${BEST}`],
      hints: [`Which of the two outputs is the top? Can the plant reach it? If not, compare the ends of the range, nil and ${cap}.`],
      working: [
        { title: 'Second test', text: `The coefficient of x³ is negative, so ${r1} is the low point and ${r2} the top` },
        { title: 'Limit', text: want === 'top' ? `${r2} lies within ${cap}: P(${r2}) = ${P(r2)}` : `${r2} is out of reach. Between ${r1} and ${cap} profit rises, so ${cap} is the best output above ${r1}` },
        { title: 'Compare', text: `P(0) = ${P(0)}${want === 'top' ? '' : ` and P(${cap}) = ${P(cap)}`}` },
      ],
      explanation: want === 'top' ? `The top at ${r2} tonnes can be reached. More would lower profit again.` : want === 'limit' ? `The firm fills its plant. The result of ${P(cap)} is better than the ${P(0)} of standing still.` : `${cap} tonnes would bring ${P(cap)}, but standing still loses only ${fig(F)}. The plant is too small to come out of the low part of the curve.`,
      correct: say(right),
      errors: [r1, r2, cap, 0].filter((x) => x !== right).map((x) => ({ ...(slips[x] as ReturnType<typeof err<string>>), ...(x === key ? { key: true as const } : {}) })),
    };
  },
  check: (q) => {
    const P = readFn(q, 'P');
    const cap = grab(q, /at most (\d+)/);
    let best = 0;
    for (let x = 0; x <= cap; x++) if (P(x) > P(best)) best = x;
    return best === 0 ? 'Make nothing' : `Make ${best} ${best === 1 ? 'tonne' : 'tonnes'} a day`;
  },
});

export const figureTemplates: Template[] = [
  derivative, rootCost, topOrBottom, oneMore, cubicOutput, advertising, fromAverage, hiddenFixed, groupSize, curvedDemand, markUp, speed, orderSize, averageTrap, wrongLot, dutyRise, mostDuty, commission, depots, plantLimit,
].map((t) => twoMarks(t as Template));
