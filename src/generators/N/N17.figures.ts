/**
 * N17 figure templates: residuals, two causes, the share that a fit explains, plans outside the data, the memory of
 * exponential smoothing, models compared by their errors, and an input–output model. Each `check` starts from the print.
 */
import { table } from '@/content/rich';
import { toDecimals } from '@/engine/math/round';
import { onPlane, slopesFrom, smoothingWeights, twoIndustries } from '@/engine/operations/multiRegression';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, computedTextTemplate, count, err, figureTemplate, grab, rupees } from '../C/costing.shared';
import { ONE_PLACE, TWO_PLACES } from '../T/T02.shared';
import { again, at, column, inSum, listTable, noise, pickFitted, plain, planeText, plus, readPlane, readSigned, sg, total, twoMarks } from './N17.shared';

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

// ---------------------------------------------------------------- c1: the line, its constant and its errors

type Span = readonly [number, number, number];
interface LineCase { firm: string; x: string; y: string; a: Span; b: Span; n: readonly [number, number] }
const LINES: readonly LineCase[] = [
  { firm: 'Rutuja Rentals', x: 'bookings', y: 'cost of cleaning in ₹', a: [2000, 6000, 100], b: [150, 400, 10], n: [20, 60] },
  { firm: 'Vihaan Bakers', x: 'loaves', y: 'flour in grams', a: [500, 1500, 50], b: [300, 450, 10], n: [20, 80] },
  { firm: 'Mokshada Dairy', x: 'cows', y: 'litres of milk in a day', a: [10, 40, 2], b: [7, 14, 1], n: [30, 90] },
  { firm: 'Harshita Prints', x: 'orders', y: 'sheets of waste paper', a: [100, 300, 10], b: [12, 40, 1], n: [20, 70] },
  { firm: 'Ishanya Lifts', x: 'lifts under contract', y: 'hours of service in a month', a: [40, 120, 5], b: [3, 9, 1], n: [30, 90] },
];

const residual = computedTextTemplate({
  id: 'N17.left-over-of-one-case',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const k = rng.pick(LINES);
    const [a, b, x] = [rng.step(...k.a), rng.step(...k.b), rng.int(...k.n)];
    const e = rng.pick([-1, 1]) * Math.max(4, Math.round((b * rng.int(1, 5)) / 2));
    const fitted = a + b * x;
    const y = fitted + e;
    return {
      text: `${k.firm} explains the ${k.y} (y) by the number of ${k.x} (x). The fitted line is y = ${count(a)} + ${count(b)}x. In one case there were ${x} ${k.x}, and y was ${count(y)}. How large is the residual of this case?`,
      hints: ['What does the line expect for this case?'],
      working: [{ title: 'By the line', text: `${count(a)} + ${count(b)} × ${x} = ${count(fitted)}` }, { title: 'Residual', text: `Actual − fitted = ${count(y)} − ${count(fitted)} = ${sg(e)}` }],
      explanation: `The line expects ${count(fitted)}. The case lies ${count(Math.abs(e))} ${e > 0 ? 'above' : 'below'} it, so the residual is ${sg(e)}.`,
      correct: sg(e),
      errors: [
        err(sg(-e), 'Took the actual figure off the fitted one.', 'The residual is the actual figure less the figure of the line.', true),
        err(sg(y - b * x), 'Left out the constant.', `The line gives ${count(a)} even before the first of the ${k.x}.`),
        err(sg(y - a), 'Compared with the constant only.', `The ${x} ${k.x} belong to the line as well.`),
        err(sg(y - fitted - b), 'Took one step too many.', `There were ${x} ${k.x}, not ${x + 1}.`),
      ],
    };
  },
  check: (q) => {
    const m = /y = ([\d,]+) \+ ([\d,]+)x\. In one case there were (\d+) .+ y was ([\d,]+)\./.exec(q.prompt.text) as RegExpExecArray;
    const [a, b, x, y] = m.slice(1).map((v) => Number(v.replace(/,/g, ''))) as [number, number, number, number];
    return sg(y - b * x - a);
  },
});

const fromMeans = figureTemplate({
  id: 'N17.constant-from-the-averages',
  conceptId: 'c1',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const k = rng.pick(LINES);
    const down = rng.bool();
    const [a, b, x] = [rng.step(...k.a), rng.step(...k.b), rng.int(...k.n)];
    const price = down ? { firm: rng.pick(['Kanaka Combs', 'Mihika Mats', 'Shailaja Shoes']), x: 'price in ₹', y: 'units sold in a month' } : { firm: k.firm, x: `number of ${k.x}`, y: k.y };
    const slope = down ? -rng.int(3, 12) : b;
    const [xm, c] = down ? [rng.step(60, 200, 5), rng.step(1800, 4000, 20)] : [x, a];
    const ym = c + slope * xm;
    if (ym < 100) return null;
    return {
      text: `${price.firm} explains the ${price.y} (y) by the ${price.x} (x). On average, x was ${xm} and y was ${count(ym)}. The slope of the least-squares line is ${slope < 0 ? `−${-slope}` : slope}. What is the constant of the line?`,
      hints: ['Through which point does every least-squares line run?'],
      working: [{ title: 'The line runs through both averages', text: `${count(ym)} = a + ${inSum(slope)} × ${xm}` }, { title: 'Constant', text: `a = ${count(ym)} ${slope < 0 ? '+' : '−'} ${count(Math.abs(slope) * xm)} = ${count(c)}` }],
      explanation: `The line runs through the point of the two averages. So the constant is ${count(ym)} ${slope < 0 ? '+' : '−'} ${Math.abs(slope)} × ${xm} = ${count(c)}.`,
      answer: c,
      errors: [
        err(ym + slope * xm, 'Used the slope with the wrong sign.', `a = average of y − slope × average of x, and the slope is ${slope < 0 ? 'negative' : 'positive'}.`, true),
        err(ym, 'Gave the average of y.', 'This is the height of the line at the average of x, and not at x = 0.'),
        err(Math.abs(slope) * xm, 'Gave only the part that depends on x.', 'The constant is what the average of y has besides this part.'),
        err(Math.abs(ym - xm), 'Forgot the slope.', `Each step of x moves y by ${Math.abs(slope)}.`),
        err(ym - slope, 'Went back one step only.', `From the average of x, it is ${xm} steps to x = 0.`),
      ],
    };
  },
  check: (q) => {
    const m = /x was (\d+) and y was ([\d,]+)\. .+ line is (−?)([\d,]+)\./.exec(q.prompt.text) as RegExpExecArray;
    let y = Number((m[2] as string).replace(/,/g, ''));
    for (let i = 0; i < Number(m[1]); i++) y -= (m[3] === '−' ? -1 : 1) * Number((m[4] as string).replace(/,/g, ''));
    return y;
  },
});

// ---------------------------------------------------------------- c2: two causes

const twoCauses = figureTemplate({
  id: 'N17.forecast-from-two-causes',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFitted(rng);
    const [c1, c2] = f.s.causes;
    const [x1, x2] = [rng.int(c1.low, c1.high), rng.int(Math.max(1, c2.low), c2.high)];
    const answer = onPlane(f, x1, x2);
    if (answer < 60 || x1 === x2) return null;
    return {
      text: `${f.s.firm} has fitted a regression with two causes to the ${f.s.result}: ${planeText(f)}. The table shows what is planned for the next ${f.s.each}. How many ${f.s.unit} are forecast?`,
      tables: [table(['Cause', 'Planned'], [[`x₁: ${c1.name}`, String(x1)], [`x₂: ${c2.name}`, String(x2)]])],
      conventions: ['Both plans lie within the figures from which the equation was made.'],
      hints: [f.b2 < 0 ? 'One of the two causes pulls the figure down.' : 'Each cause has its own effect. What is there without any of them?'],
      working: [{ title: 'Effects', text: `${count(Math.abs(f.b1))} × ${x1} = ${count(Math.abs(f.b1 * x1))}; ${inSum(f.b2)} × ${x2} = ${sg(f.b2 * x2)}` }, { title: 'Forecast', text: `${count(f.b0)} ${sg(f.b1 * x1)} ${sg(f.b2 * x2)} = ${count(answer)}` }],
      explanation: `The constant and the effects of both causes are added, each with its own sign: ${count(answer)} ${f.s.unit}.`,
      answer,
      errors: [
        f.b2 < 0
          ? err(f.b0 + f.b1 * x1 - f.b2 * x2, 'Added an effect that is negative.', `The sign of x₂ is minus: ${c2.more} lowers the figure by ${-f.b2}.`, true)
          : err(f.b1 * x1 + f.b2 * x2, 'Left out the constant.', `The equation begins with ${count(f.b0)}.`, true),
        err(onPlane(f, x2, x1), 'Exchanged the two causes.', `x₁ stands for ${c1.name}, and x₂ for ${c2.name}.`),
        err(f.b0 + f.b1 * x1, 'Used the first cause only.', `The ${c2.name} belong to the forecast as well.`.replace('The discount in per cent belong', 'The discount in per cent belongs')),
        err(f.b0 + (f.b1 + f.b2) * (x1 + x2), 'Added the causes before the effects were worked out.', 'Each cause is multiplied by its own number.'),
        err(f.b0 + f.b2 * x2, 'Used the second cause only.', `The effect of x₁, ${count(f.b1)} for each step, is missing.`),
      ],
    };
  },
  check: (q) => {
    const p = readPlane(q.prompt.text);
    const [x1, x2] = column(q) as [number, number];
    return p.b0 + p.b1 * x1 + p.b2 * x2;
  },
});

const reading = computedTextTemplate({
  id: 'N17.what-one-coefficient-says',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const f = pickFitted(rng);
    const second = rng.bool();
    const [c, other] = second ? [f.s.causes[1], f.s.causes[0]] : f.s.causes;
    const b = second ? f.b2 : f.b1;
    const [size, way] = [count(Math.abs(b)), b < 0 ? 'fewer' : 'more'];
    const less = f.s.unit === 'units of power' || f.s.unit === 'minutes' ? 'more' : way;
    const v = rng.int(0, 1);
    const unit = size === '1' ? f.s.unit.replace(/s\b/, '') : f.s.unit;
    const same = `${cap(c.more)} goes with ${size} ${less} ${unit}`;
    return {
      text: `${f.s.firm} has fitted this equation to the ${f.s.result}: ${planeText(f)}. Here x₁ stands for the ${f.s.causes[0].name} and x₂ for the ${f.s.causes[1].name}. How is the number ${b < 0 ? `−${-b}` : b} to be read?`,
      hints: ['What must not move while you look at one cause?'],
      working: [{ title: 'Two plans that differ in one cause only', text: `If ${second ? 'x₂' : 'x₁'} goes up by 1 and ${second ? 'x₁' : 'x₂'} stays, y changes by ${sg(b)}.` }],
      explanation: `Each coefficient shows the effect of its own cause while the other one stays the same. If ${c.the} move too, their own effect of ${sg(second ? f.b1 : f.b2)} a step comes on top.`.replace(/If (the discount|the temperature) move too, their/, 'If $1 moves too, its'),
      correct: `${same} if ${c.the} ${/discount|temperature/.test(c.the) ? 'stays' : 'stay'} the same`,
      errors: [
        err(`${same}, whatever happens to ${c.the}`, 'Forgot the other cause.', `If ${c.the} ${/discount|temperature/.test(c.the) ? 'changes' : 'change'}, y moves for a second reason.`, true),
        err(`${cap(c.more)} turns ${size}% of all ${f.s.unit} up or down`, 'Took an effect for a percentage.', `The coefficient is counted in ${f.s.unit}.`),
        v === 0
          ? err(`With ${c.name} at nil, there would be ${size} ${unit}`, 'Mixed up slope and constant.', `Where both causes are nil, y is ${count(f.b0)}.`)
          : err(`On average, y is ${size} times the ${c.name}`, 'Forgot the constant and the other cause.', `The equation also has ${count(f.b0)} and the effect of the ${other.name}.`),
      ],
    };
  },
  check: (q) => {
    const p = readPlane(q.prompt.text);
    const asked = /How is the number (−?)([\d,]+)/.exec(q.prompt.text) as RegExpExecArray;
    const n = (asked[1] === '−' ? -1 : 1) * Number((asked[2] as string).replace(/,/g, ''));
    const right = q.options.filter((o) => / if the .+ stays? the same$/.test(o.text));
    return (n === p.b1 || n === p.b2) && right.length === 1 && (right[0]?.text ?? '').includes(` ${count(Math.abs(n))} `) ? (right[0]?.text ?? '') : '';
  },
});

const slope = figureTemplate({
  id: 'N17.slope-with-a-second-cause',
  conceptId: 'c2',
  difficulty: 'complex',
  format: TWO_PLACES,
  build(rng) {
    const [s11, s22] = [rng.step(40, 160, 4), rng.step(30, 120, 3)];
    const s12 = Math.round(Math.sqrt(s11 * s22) * rng.pick([-0.6, -0.4, 0.3, 0.5, 0.6]));
    const [t1, t2] = [rng.int(15, 60) / 10, rng.int(10, 50) / 10];
    const [s1y, s2y] = [Math.round(t1 * s11 + t2 * s12) + rng.int(-3, 3), Math.round(t1 * s12 + t2 * s22) + rng.int(-3, 3)];
    if (s1y <= 0 || s2y <= 0) return null;
    const { b1, b2 } = slopesFrom({ s11, s22, s12, s1y, s2y });
    const below = s11 * s22 - s12 * s12;
    const firm = rng.pick(['Niharika Travels', 'Ojasvi Motors', 'Pushkaraj Jewels', 'Abhiruchi Meals']);
    if (b1 < 0.5 || b2 < 0.3) return null;
    return {
      text: `${firm} explains its weekly sales (y) by the money spent on advertising (x₁) and the number of its sales people on duty (x₂). The table gives the sums of squares and products of the deviations from the averages. What is the slope of x₁ in the regression with **both** causes?`,
      tables: [table(['Sum', 'Value'], [['Σx₁²', count(s11)], ['Σx₂²', count(s22)], ['Σx₁x₂', plain(s12)], ['Σx₁y', count(s1y)], ['Σx₂y', count(s2y)]])],
      conventions: ['Slope of x₁ = (Σx₂² × Σx₁y − Σx₁x₂ × Σx₂y) ÷ (Σx₁² × Σx₂² − (Σx₁x₂)²), all in deviations.'],
      hints: ['The two causes move together to some degree. Where does the formula take this out?'],
      working: [{ title: 'Above', text: `${count(s22)} × ${count(s1y)} − ${inSum(s12)} × ${count(s2y)} = ${plain(s22 * s1y - s12 * s2y)}` }, { title: 'Below', text: `${count(s11)} × ${count(s22)} − ${inSum(s12)}² = ${count(below)}` }, { title: 'Slope', text: `${plain(s22 * s1y - s12 * s2y)} ÷ ${count(below)} = ${toDecimals(b1, 2)}` }],
      explanation: `With both causes, the slope of x₁ is ${toDecimals(b1, 2)}. Alone, x₁ would get ${toDecimals(s1y / s11, 2)}, because it would also carry a part of the effect of x₂.`,
      answer: b1,
      errors: [
        err(s1y / s11, 'Fitted x₁ alone.', 'Then a part of the effect of x₂ is counted as an effect of x₁.', true),
        err(b2, 'Worked out the slope of x₂.', 'The sum of x₁ and y must be multiplied by the squares of x₂.'),
        err((s22 * s1y + s12 * s2y) / below, 'Added where the formula subtracts.', 'What the two causes share must be taken out above.'),
        err((s22 * s1y - s12 * s2y) / (s11 * s22), 'Left the shared part in below.', 'The square of Σx₁x₂ is taken off below.'),
        err((s11 * s1y - s12 * s2y) / below, 'Used the squares of the wrong cause.', 'For the slope of x₁, the sum Σx₂² stands above.'),
      ],
    };
  },
  check: (q) => {
    const [s11, s22, , s1y, s2y] = column(q) as number[] as [number, number, number, number, number];
    const s12 = readSigned(q.prompt.tables?.[0]?.rows[2]?.[1]);
    // Take x₂ out of x₁ first, then fit what is left.
    const k = s12 / s22;
    return (s1y - k * s2y) / (s11 - k * s12);
  },
});

// ---------------------------------------------------------------- c3 and c4: how good, and how far

/** Twelve cases each, with sums of squares that fit the size of the result. */
const SPREADS: readonly { firm: string; x: string; y: string; all: [number, number, number] }[] = [
  { firm: 'Tejal Couriers', x: 'parcels', y: 'minutes of a delivery tour', all: [600, 4000, 20] },
  { firm: 'Rutuja Rentals', x: 'bookings', y: 'hours of cleaning in a week', all: [200, 1500, 10] },
  { firm: 'Vihaan Bakers', x: 'trays of bread', y: 'kilograms of flour used in a day', all: [300, 2400, 20] },
  { firm: 'Mokshada Dairy', x: 'cows', y: 'litres of milk in a day', all: [800, 5000, 20] },
  { firm: 'Harshita Prints', x: 'colours', y: 'sheets of waste paper for an order', all: [400, 3000, 20] },
  { firm: 'Ishanya Lifts', x: 'stops', y: 'hours of a repair', all: [100, 900, 10] },
];

const share = figureTemplate({
  id: 'N17.share-that-is-explained',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const k = rng.pick(SPREADS);
    const all = rng.step(...k.all);
    const pc = rng.int(28, 94);
    const left = Math.round((all * (100 - pc)) / 100);
    const r2 = 100 * (1 - left / all);
    if (Math.abs(r2 - 50) < 3) return null;
    return {
      text: `${k.firm} explains the ${k.y} by the number of ${k.x}. The squared distances of its twelve cases from their average add up to ${count(all)}. The squared residuals of the fitted line add up to ${count(left)}. Which share of the variation does the line explain?`,
      hints: ['What do the residuals stand for: the part that is explained, or the part that is left?'],
      working: [{ title: 'Left over', text: `${count(left)} ÷ ${count(all)} = ${toDecimals((100 * left) / all, 2)}%` }, { title: 'Explained', text: `100% − ${toDecimals((100 * left) / all, 2)}% = ${toDecimals(r2, 2)}%` }],
      explanation: `The line leaves ${toDecimals((100 * left) / all, 2)}% of the variation unexplained, so it explains ${toDecimals(r2, 2)}%. This is r², the coefficient of determination.`,
      answer: r2,
      errors: [
        err((100 * left) / all, 'Gave the part that is not explained.', 'The residuals are what the line leaves over.', true),
        err(100 * Math.sqrt(r2 / 100), 'Gave the correlation coefficient.', 'r is the root of the share. The share itself is r².'),
        err((100 * (all - left)) / (all + left), 'Divided by the sum of both figures.', 'The residuals are a part of the total variation already.'),
        err(r2 * (r2 / 100), 'Squared the share once more.', 'The sums are made of squares already.'),
      ],
    };
  },
  check: (q) => { const [all, left] = [grab(q, /average add up to ([\d,]+)/), grab(q, /fitted line add up to ([\d,]+)/)]; return (100 * (all - left)) / all; },
});

const outside = computedTextTemplate({
  id: 'N17.which-plan-lies-outside-the-data',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const f = pickFitted(rng);
    const [c1, c2] = f.s.causes;
    const [w1, w2] = [c1.high - c1.low, c2.high - c2.low];
    const first = rng.bool();
    const pct = c2.name === 'discount in per cent';
    const over1 = c1.high + Math.max(1, Math.round(w1 * 0.15));
    // A week has only seven days.
    const over2 = Math.min(c2.high + Math.max(1, Math.round(w2 * 0.25)), c2.name === 'rainy days' ? 7 : 100);
    const mid1 = c1.low + Math.round(w1 * (rng.int(35, 65) / 100));
    const mid2 = c2.low + Math.round(w2 * (rng.int(35, 65) / 100));
    const show = (a: number, b: number) => `x₁ = ${a} and x₂ = ${b}`;
    const right = first ? show(over1, mid2) : show(mid1, over2);
    return {
      text: `${f.s.firm} has fitted this equation to the ${f.s.result}: ${planeText(f)}. The table shows which values the two causes had in the data. For which plan would the forecast certainly be an extrapolation?`,
      tables: [table(['Cause', 'Lowest', 'Highest'], [[`x₁: ${c1.name}`, String(c1.low), String(c1.high)], [`x₂: ${c2.name}`, String(c2.low), String(c2.high)]])],
      hints: ['Test each of the two causes on its own range.'],
      working: [{ title: 'Ranges', text: `x₁ from ${c1.low} to ${c1.high}, x₂ from ${c2.low} to ${c2.high}` }, { title: 'Outside', text: first ? `x₁ = ${over1} is above ${c1.high}` : `x₂ = ${over2} is above ${c2.high}` }],
      explanation: `In this plan, ${first ? 'x₁' : 'x₂'} is higher than in any case of the data. That the other cause has a usual value does not help: nobody knows whether the effect stays the same out there.`,
      correct: right,
      errors: [
        err(show(c1.high, c2.high), 'Took the highest values for values outside.', 'Both values have been seen in the data. The plan stands at the edge, but not beyond it.', true),
        err(show(c1.low, c2.high), 'Took an unusual mixture for one that is out of range.', 'Each value lies in its range. But if this mixture never came up, some care is wise.'),
        err(show(mid1, mid2), 'Chose a plan in the middle of the data.', 'Here the equation rests on the most cases.'),
        ...(pct ? [] : [err(show(c1.low, mid2), 'Took a low value for one below the range.', `The lowest value of x₁ in the data is ${c1.low}.`)]),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const inside = (v: number, r: number) => v >= Number(rows[r]?.[1]) && v <= Number(rows[r]?.[2]);
    const out = q.options.filter((o) => { const [a, b] = [...o.text.matchAll(/= (\d+)/g)].map((m) => Number(m[1])) as [number, number]; return !inside(a, 0) || !inside(b, 1); });
    return out.length === 1 ? (out[0]?.text ?? '') : '';
  },
});

const nil = figureTemplate({
  id: 'N17.where-the-line-gives-nothing',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const goods = rng.pick([['Kanaka Combs', 'sandalwood combs'], ['Mihika Mats', 'floor mats'], ['Shailaja Shoes', 'pairs of sandals'], ['Ratnadeep Torches', 'torches']] as const);
    const [b, zero] = [rng.int(4, 15), rng.step(240, 600, 10)];
    const a = b * zero;
    const [low, high] = [Math.round((zero * 0.4) / 10) * 10, Math.round((zero * 0.65) / 10) * 10];
    const seen = a - b * high;
    return {
      text: `${goods[0]} tested its ${goods[1]} at prices from ₹ ${low} to ₹ ${high}. The fitted line is y = ${count(a)} − ${b}x, with y as units a month and x as the price in rupees. A trainee wants to use the line for any price. From which price on would it promise no sales at all?`,
      hints: ['Set the line equal to nil.'],
      working: [{ title: 'Nil sales', text: `${count(a)} − ${b}x = 0, so x = ${count(a)} ÷ ${b} = ${rupees(zero)}` }, { title: 'In the data', text: `The highest price tested is ${rupees(high)}. There, the line gives ${count(seen)} units.` }],
      explanation: `At ${rupees(zero)}, the line reaches nil, and beyond that it gives less than nothing. No price above ${rupees(high)} was tested, so the line has no proof there: some buyers may still pay more, or sales may end much sooner.`,
      answer: zero,
      errors: [
        err(zero / 2, 'Worked out the price with the highest revenue.', 'Along this line, revenue is highest at half of the price where sales end. Here, the end is asked for.', true),
        err(high + (zero - high) / 2, 'Went only half of the way.', `At this price, the line still gives ${count(a - b * (high + (zero - high) / 2))} units.`),
        err(high, 'Gave the highest price in the test.', `At ${rupees(high)}, the line still gives ${count(seen)} units.`),
        err(a / (b + 1), 'Divided by one rupee too many.', `Each rupee takes ${b} units away.`),
        err(zero + high, 'Counted from the highest price tested.', 'The line is counted from a price of nil.'),
      ],
    };
  },
  check: (q) => { const m = /y = ([\d,]+) − (\d+)x/.exec(q.prompt.text) as RegExpExecArray; return Number((m[1] as string).replace(/,/g, '')) / Number(m[2]); },
});

// ---------------------------------------------------------------- c5: smoothing

const MEMORY = 'New forecast = old forecast + constant × (actual − old forecast).';
const weight = figureTemplate({
  id: 'N17.weight-of-an-old-month',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [a, k] = [rng.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6]), rng.int(2, 4)];
    const answer = 100 * at(smoothingWeights(a, 5).weights, k);
    const ago = ['', 'one month', 'two months', 'three months', 'four months'];
    const firm = rng.pick(['Shantala Stores', 'Tanmay Traders', 'Hrishita Handlooms', 'Jaimala Toys']);
    if (answer < 1.5) return null;
    return {
      text: `${firm} forecasts by exponential smoothing with the constant ${toDecimals(a, 1)}. The forecast for next month uses the sales of the latest month with a weight of ${toDecimals(100 * a, 0)}%. Which weight do the sales of ${at(ago, k)} before the latest month have?`,
      conventions: [MEMORY],
      hints: [`With each new month, every older weight shrinks to ${toDecimals(100 * (1 - a), 0)}% of what it was.`],
      working: [{ title: 'Weights, latest month first', text: smoothingWeights(a, k + 1).weights.map((w) => `${plain(100 * w, 3)}%`).join(', ') }, { title: 'This month', text: `${toDecimals(a, 1)} × ${toDecimals(1 - a, 1)}${['', '', '²', '³', '⁴'][k]} = ${plain(answer, 3)}%` }],
      explanation: `When it was new, the month had ${toDecimals(100 * a, 0)}%. Since then, ${k} newer months have each left ${toDecimals(100 * (1 - a), 0)}% of it. This gives ${plain(answer, 3)}%.`,
      answer,
      errors: [
        err(100 * (1 - a) ** k, 'Left out the weight with which the month began.', `It began with ${toDecimals(100 * a, 0)}% and not with 100%.`, true),
        err(100 * a * (1 - a) ** (k + 1), 'Counted one month too many.', `Only ${k} months are newer.`),
        err(100 * a * (1 - a) ** (k - 1), 'Counted one month too few.', `${k} months are newer, and each takes its part.`),
        err(100 * a ** (k + 1), 'Multiplied the constant by itself.', `Each month leaves ${toDecimals(100 * (1 - a), 0)}% of the older weights, not ${toDecimals(100 * a, 0)}%.`),
        err((100 * a) / (k + 1), 'Shared the weight out evenly.', 'The weights shrink by the same factor and not in equal parts.'),
      ],
    };
  },
  check: (q) => {
    const a = grab(q, /constant (0\.\d)/);
    const k = ['one', 'two', 'three', 'four'].findIndex((w) => q.prompt.text.includes(`sales of ${w} month`)) + 1;
    let w = 100 * a;
    for (let i = 0; i < k; i++) w -= w * a;
    return w;
  },
});

const start = figureTemplate({
  id: 'N17.two-clerks-two-starts',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [a, n] = [rng.pick([0.2, 0.3, 0.4, 0.5]), rng.int(2, 4)];
    const gap = rng.step(200, 1000, 100) * (a === 0.3 ? 10 : n === 4 ? 5 : 1);
    const answer = gap * (1 - a) ** n;
    // The two starts must be sizes that two people could both have in mind.
    const low = 1000 + Math.round((gap * rng.int(8, 25)) / 1000) * 100;
    if (Math.abs(answer - Math.round(answer)) > 1e-9 || answer < 10) return null;
    const months = ['', '', 'two', 'three', 'four'][n];
    return {
      text: `Two clerks smooth the same sales with the same constant of ${toDecimals(a, 1)}. For the first month, one began with a forecast of ${count(low)} units and the other with ${count(low + gap)}. By how many units do their forecasts differ after the sales of ${months} months have been worked in?`,
      conventions: [MEMORY],
      hints: ['What happens to the difference when both clerks use the same actual sales?'],
      working: [{ title: 'Difference at the start', text: `${count(gap)} units` }, { title: `After ${months} months`, text: `${count(gap)} × ${toDecimals(1 - a, 1)}${['', '', '²', '³', '⁴'][n]} = ${count(answer)}` }],
      explanation: `Each month leaves ${toDecimals(100 * (1 - a), 0)}% of the old forecast in the new one. The sales are the same for both, so only ${plain(100 * (1 - a) ** n, 2)}% of the first difference is left: ${count(answer)} units.`,
      answer,
      errors: [
        err(gap, 'Expected the difference to stay.', 'With each month, the forecasts take over more of the actual sales, which are the same for both.', true),
        err(gap * a ** n, 'Multiplied by the constant.', `The constant is the weight of the new sales. The old forecast keeps ${toDecimals(1 - a, 1)}.`),
        err(gap * (1 - a) ** (n + 1), 'Counted one month too many.', `Only ${months} months have been worked in.`),
        err(gap * (1 - a), 'Stopped after the first month.', `The same happens in each of the ${months} months.`),
        err(gap * a, 'Gave what is lost in the first month.', 'The question asks for what is left.'),
      ],
    };
  },
  check: (q) => {
    const a = grab(q, /constant of (0\.\d)/);
    const [f, g] = [grab(q, /forecast of ([\d,]+) units/), grab(q, /other with ([\d,]+)/)];
    const n = ['two', 'three', 'four'].findIndex((w) => q.prompt.text.includes(`sales of ${w} months`)) + 2;
    let [x, y] = [f, g];
    // Any sales will do: they are the same for both.
    for (let i = 0; i < n; i++) [x, y] = [x + a * (700 - x), y + a * (700 - y)];
    return y - x;
  },
});

const lag = figureTemplate({
  id: 'N17.behind-a-steady-rise',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const a = rng.pick([0.1, 0.2, 0.25, 0.4, 0.5]);
    const b = rng.step(6, 60, 2);
    const answer = b / a;
    if (!Number.isInteger(answer)) return null;
    const firm = rng.pick(['Shantala Stores', 'Tanmay Traders', 'Hrishita Handlooms', 'Jaimala Toys']);
    return {
      text: `For years, the monthly sales of ${firm} have risen by ${b} units each month, without season or chance. The firm uses simple exponential smoothing with the constant ${plain(a)} and does not correct for the trend. The errors have settled at a steady size. By how many units is each forecast too low?`,
      conventions: [MEMORY],
      hints: ['If the error stays the same, the forecast must rise by as much as sales do. How large must the error be for that?'],
      working: [{ title: 'Rise of the forecast', text: `${plain(a)} × error` }, { title: 'It must equal the rise of sales', text: `${plain(a)} × error = ${b}, so error = ${b} ÷ ${plain(a)} = ${count(answer)}` }],
      explanation: `The forecast moves by ${plain(100 * a)}% of its last error. To go up by ${b} units each month, it needs an error of ${count(answer)} units each month. A larger constant would shorten this lag, but only a correction for the trend removes it.`,
      answer,
      errors: [
        err(b, 'Took the forecast for last month’s sales.', 'Only with a constant of 1 is the forecast equal to the latest sales. Here it holds old months as well.', true),
        err(b / a - b, 'Compared with the latest month.', `The forecast is made for the next month, and sales go up by ${b} once more until then.`),
        err(b / (1 - a), 'Divided by the weight of the old forecast.', 'It is the constant that turns an error into a rise of the forecast.'),
        err(b / a + b, 'Added one more rise.', 'The forecast is compared with the month for which it is made. The rise until then is in the error already.'),
        err(b / (a * (1 - a)), 'Divided by the weight of the old forecast as well.', 'Only the constant decides how much of an error goes into the next forecast.'),
        err(b * (1 + a), 'Added the constant as a percentage.', 'The error settles only when the constant times the error equals the rise.'),
      ],
    };
  },
  check: (q) => {
    const [b, a] = [grab(q, /risen by (\d+) units/), grab(q, /constant ([\d.]+\d)/)];
    let [sales, f] = [0, 0];
    for (let i = 0; i < 400; i++) { f += a * (sales - f); sales += b; }
    return sales - f;
  },
});

// ---------------------------------------------------------------- c6: comparing models

const errorsRow = (es: readonly number[]) => es.map(sg);
const mse = figureTemplate({
  id: 'N17.mean-of-the-squared-errors',
  conceptId: 'c6',
  difficulty: 'medium',
  format: ONE_PLACE,
  build(rng) {
    const actual = Array.from({ length: 5 }, () => rng.int(60, 180));
    const es = Array.from({ length: 5 }, () => rng.pick([-1, 1]) * rng.pick([1, 2, 3, 4, 5, 6, 8, 10, 12, 14]));
    const squares = es.map((e) => e * e);
    if (new Set(es.map(Math.abs)).size < 4 || !es.some((e) => e > 0) || !es.some((e) => e < 0)) return null;
    const mean = total(squares) / 5;
    return {
      text: 'The table compares the forecasts of a model with the units sold. What is the mean squared error of the five weeks?',
      tables: [listTable('Week', ['1', '2', '3', '4', '5'], [['Forecast', actual.map((x, i) => x - at(es, i))], ['Sold', actual]])],
      hints: ['Square each error before you add.'],
      working: [{ title: 'Errors', text: errorsRow(es).join(', ') }, { title: 'Squares', text: `${plus(squares)} = ${count(total(squares))}` }, { title: 'Mean', text: `${count(total(squares))} ÷ 5 = ${toDecimals(mean, 1)}` }],
      explanation: `The squares average ${toDecimals(mean, 1)}. The largest error alone brings ${count(Math.max(...squares))} of the ${count(total(squares))}: squaring makes large misses count for more.`,
      answer: mean,
      errors: [
        err(total(es.map(Math.abs)) / 5, 'Worked out the mean absolute deviation.', 'Here each error is squared before it is added.', true),
        err(Math.sqrt(mean), 'Took the root of the result.', 'The root brings the measure back to units. It is the root mean squared error, another measure.'),
        err(total(squares) / 4, 'Divided by one week fewer.', 'The mean is taken over all five weeks.'),
        err((total(es) * total(es)) / 5, 'Added the errors first and squared the sum.', 'Then plus and minus cancel out.'),
      ],
    };
  },
  check: (q) => { const [f, a] = [column(q, 1), column(q, 2)]; return total(a.map((x, i) => (x - at(f, i)) * (x - at(f, i)))) / a.length; },
});

const pairOfModels = (rng: Parameters<typeof noise>[0], ok: (a: number[], b: number[]) => boolean) =>
  again(rng, (r) => {
    const mk = () => Array.from({ length: 5 }, () => r.pick([-1, 1]) * r.pick([0, 2, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30]));
    const [a, b] = [mk(), mk()];
    return ok(a, b) ? { a, b } : null;
  }, 400);
const modelsTable = (a: readonly number[], b: readonly number[]) => table(['Week', 'Error of model A', 'Error of model B'], a.map((x, i) => [String(i + 1), sg(x), sg(at(b, i))]));
const abs = (xs: readonly number[]) => total(xs.map(Math.abs));
const sq = (xs: readonly number[]) => total(xs.map((x) => x * x));
const VERDICTS = ['Model A by both measures', 'Model B by both measures', 'A by the absolute errors, B by the squared ones', 'B by the absolute errors, A by the squared ones'] as const;
const verdict = (a: readonly number[], b: readonly number[]) => (abs(a) < abs(b) ? (sq(a) < sq(b) ? 0 : 2) : sq(b) < sq(a) ? 1 : 3);

const measures = computedTextTemplate({
  id: 'N17.two-measures-two-models',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const want = rng.pick([0, 1, 2, 2, 3, 3]);
    // In a split, the model with the smaller sum has the worst single week. The explanation rests on this.
    const top = (e: readonly number[]) => Math.max(...e.map(Math.abs));
    const x = pairOfModels(rng, (a, b) => verdict(a, b) === want && (want < 2 || (want === 2 ? top(a) > top(b) : top(b) > top(a))) && Math.abs(abs(a) - abs(b)) >= 5 && Math.abs(sq(a) - sq(b)) >= 40);
    if (!x) return null;
    const { a, b } = x;
    const split = want >= 2;
    const [calm, wild] = want === 2 ? ['B', 'A'] : ['A', 'B'];
    const why = (v: number): [string, string] => v >= 2
      ? [split ? 'Exchanged the two models.' : 'Expected the measures to disagree.', split ? 'Work out both sums for each model again.' : 'Here the same model has the smaller sum both times.']
      : [split ? 'Used one of the measures only.' : 'Chose the model with the larger errors.', split ? 'The two measures favour different models here.' : 'The smaller sum shows the better model.'];
    return {
      text: 'Two models forecast the same five weeks. The table shows sales less forecast, in units. Which model is better by the mean absolute error, and which by the mean squared error?',
      tables: [modelsTable(a, b)],
      hints: ['As both have five weeks, it is enough to compare the sums.'],
      working: [{ title: 'Absolute errors', text: `A: ${abs(a)}, B: ${abs(b)}` }, { title: 'Squared errors', text: `A: ${count(sq(a))}, B: ${count(sq(b))}` }],
      explanation: split
        ? `Model ${wild} has the smaller errors on average, but its worst week weighs heavily once it is squared. Model ${calm} has no miss of that size. If one large miss does great harm, take ${calm}.`
        : `The sums are ${abs(a)} and ${abs(b)} for the absolute errors, and ${count(sq(a))} and ${count(sq(b))} for the squared ones. Model ${want === 0 ? 'A' : 'B'} has the smaller figure both times.`,
      correct: at(VERDICTS, want),
      // The key slip comes first: one measure only, or the same data read as a split.
      errors: (want === 0 ? [2, 1, 3] : want === 1 ? [3, 0, 2] : want === 2 ? [0, 1, 3] : [1, 0, 2]).map((v, i) => err(at(VERDICTS, v), ...why(v), i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [a, b] = [1, 2].map((c) => rows.map((r) => readSigned(r[c]))) as [number[], number[]];
    const less = (f: (x: number) => number) => (total(a.map(f)) < total(b.map(f)) ? 'A' : 'B');
    const [m, s] = [less(Math.abs), less((x) => x * x)];
    return m === s ? `Model ${m} by both measures` : `${m} by the absolute errors, ${s} by the squared ones`;
  },
});

const cost = computedTextTemplate({
  id: 'N17.cheapest-model-for-the-stock',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const goods = rng.pick([['Abhiruchi Meals', 'lunch boxes', 'box'], ['Vihaan Bakers', 'cream cakes', 'cake'], ['Niharika Flowers', 'bunches of roses', 'bunch'], ['Mokshada Dairy', 'cups of curd', 'cup']] as const);
    const over = rng.step(20, 60, 5);
    const short = over + rng.pick([-10, 25, 40, 60, 80, 100]);
    if (short < 10 || short === over) return null;
    const bill = (es: readonly number[], s = short, o = over) => total(es.map((e) => (e > 0 ? e * s : -e * o)));
    const x = pairOfModels(rng, (a, b) => {
      const [p, q] = [bill(a), bill(b)];
      return Math.abs(p - q) > 0.05 * p && Math.abs(abs(a) - abs(b)) >= 3 && bill(a, over, short) !== bill(b, over, short) && (abs(a) < abs(b)) !== (p < q);
    });
    if (!x) return null;
    const { a, b } = x;
    const best = bill(a) < bill(b) ? 0 : 1;
    const name = (i: number) => (i === 0 ? 'A' : 'B');
    const [mine, his] = best === 0 ? [a, b] : [b, a];
    const say = (i: number, n: number) => `Model ${name(i)}, with errors that cost ${rupees(n)}`;
    const up = (es: readonly number[]) => total(es.filter((e) => e > 0));
    const down = (es: readonly number[]) => -total(es.filter((e) => e < 0));
    return {
      text: `${goods[0]} makes as many ${goods[1]} each week as a model forecasts. Each ${goods[2]} that is missing costs a margin of ${rupees(short)}. Each one that is left over is thrown away and costs ${rupees(over)}. The table shows sales less forecast. Which model should the firm use, by the cost of these five weeks?`,
      tables: [modelsTable(a, b)],
      hints: ['Does a plus mean that something was missing, or that something was left over?'],
      working: [{ title: 'Model A', text: `${up(a)} missing × ${rupees(short)} + ${down(a)} left over × ${rupees(over)} = ${rupees(bill(a))}` }, { title: 'Model B', text: `${up(b)} missing × ${rupees(short)} + ${down(b)} left over × ${rupees(over)} = ${rupees(bill(b))}` }],
      explanation: `Model ${name(best)} is cheaper, although its errors add up to more units: ${abs(mine)} against ${abs(his)}. A larger part of its misses lies on the side that costs less.`,
      correct: say(best, bill(mine)),
      errors: [
        err(say(1 - best, bill(his)), 'Chose the model with the smaller errors in units.', `A missing ${goods[2]} and one that is left over do not cost the same.`, true),
        err(say(best, bill(mine, over, short)), 'Exchanged missing and left over.', 'A plus means that more could have been sold than were made.'),
        err(say(1 - best, bill(his, over, short)), 'Exchanged missing and left over.', 'A plus means that more could have been sold than were made.'),
        err(say(best, abs(mine) * short), 'Charged all errors at the margin.', `What is left over costs ${rupees(over)} and not ${rupees(short)}.`),
      ],
    };
  },
  check: (q) => {
    const [short, over] = [grab(q, /margin of ₹ ([\d,]+)/), grab(q, /away and costs ₹ ([\d,]+)/)];
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const bills = [1, 2].map((c) => rows.reduce((s, r) => { const e = readSigned(r[c]); return s + Math.max(e * short, -e * over); }, 0)) as [number, number];
    return `Model ${bills[0] < bills[1] ? 'A' : 'B'}, with errors that cost ${rupees(Math.min(...bills))}`;
  },
});

const UNKNOWN = ['Rain of the month itself', 'What the rival will sell in the month', 'Guests who come without a booking'];
const KNOWN = ['Sales of the month before last', 'Advertising that is planned', 'Holidays in the month', 'Number of shops', 'Orders on the books', 'Prices on the new list'];
const tested = computedTextTemplate({
  id: 'N17.which-model-to-keep',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [fitBest, right, blind, plainOne] = [rng.int(2, 4), rng.int(9, 13), rng.int(5, 7), rng.int(15, 21)];
    const known = rng.shuffle([...KNOWN]);
    const rows = rng.shuffle([
      { is: 'over', fit: fitBest, test: rng.int(22, 30), needs: at(known, 0) },
      { is: 'right', fit: rng.int(7, 9), test: right, needs: at(known, 1) },
      { is: 'blind', fit: rng.int(4, 6), test: blind, needs: rng.pick(UNKNOWN) },
      { is: 'plain', fit: rng.int(14, 18), test: plainOne, needs: at(known, 2) },
    ]);
    const say = (is: string) => `Model ${'PQRS'[rows.findIndex((r) => r.is === is)]}`;
    const by = (is: string) => rows.find((r) => r.is === is) as (typeof rows)[number];
    return {
      text: 'Four models forecast monthly sales. Each was fitted to the first 30 months and then tested on 6 months that it had not seen. The table shows the average error in units and the figure that each model must be fed with. The forecast must be ready before the month begins. Which model should be used?',
      tables: [table(['Model', 'Error in the 30 months', 'Error in the 6 new months', 'Must know'], rows.map((r, i) => ['PQRS'[i] as string, String(r.fit), String(r.test), r.needs]))],
      hints: ['Which column shows how a model does with months that it does not know? And what is known in time?'],
      working: [{ title: 'New months', text: rows.map((r, i) => `${'PQRS'[i]}: ${r.test}`).join(', ') }, { title: 'Known in time?', text: `${say('blind')} needs “${by('blind').needs}”. Nobody has this before the month begins.` }],
      explanation: `${say('right')}. In the new months, only ${say('blind').toLowerCase().replace(/ (.)$/, (m) => m.toUpperCase())} is better, but it needs a figure that comes too late. ${say('over')} looks best in the old months and fails in the new ones.`,
      correct: say('right'),
      errors: [
        err(say('over'), 'Chose by the months that the model already knew.', `Its error jumps from ${by('over').fit} to ${by('over').test} in new months. It has learnt the past by heart.`, true),
        err(say('blind'), 'Did not ask whether the figure is known in time.', `“${by('blind').needs}” is known only when the month is over.`),
        err(say('plain'), 'Chose the model with the most even errors.', `Its error is even, but larger: ${by('plain').test} against ${by('right').test} in the new months.`),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => !UNKNOWN.includes(r[3] ?? ''));
    return `Model ${[...rows].sort((a, b) => Number(a[2]) - Number(b[2]))[0]?.[0]}`;
  },
});

// ---------------------------------------------------------------- c7: input and output

const TAKES = 'Each figure in the table stays the same at any level of output.';
/** Goods, and industries that really use much of them. */
const NEEDED = [
  ['coal', ['Power', 'Steel', 'Cement', 'Paper']],
  ['power', ['Railways', 'Chemicals', 'Aluminium', 'Textiles']],
  ['steel', ['Ship building', 'Vehicles', 'House building', 'Machines']],
  ['cement', ['House building', 'Road building', 'Dams and canals', 'Concrete pipes']],
] as const;
const needs = figureTemplate({
  id: 'N17.output-that-others-need',
  conceptId: 'c7',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [good, takers] = rng.pick(NEEDED);
    const users = rng.shuffle([...takers]).slice(0, 3);
    const k = users.map(() => rng.step(5, 35, 5));
    const out = users.map(() => rng.step(200, 900, 20));
    const home = rng.step(40, 240, 10);
    const used = k.map((c, i) => (c * at(out, i)) / 100);
    const answer = total(used) + home;
    if (new Set(k).size < 3) return null;
    return {
      text: `An input–output model of a region shows how much ${good} three industries need for each ₹ 100 of their own output. Buyers outside these industries take ${good} for ₹ ${home} crore. How much ${good} must be produced in all, in ₹ crore?`,
      tables: [table(['Industry', `${cap(good)} for ₹ 100 of output (₹)`, 'Planned output (₹ crore)'], users.map((u, i) => [u, String(at(k, i)), count(at(out, i))]))],
      conventions: [TAKES, `Nobody else needs ${good}, and making it takes none of it.`],
      hints: ['How much does each industry take? Who else wants some?'],
      working: [{ title: 'Taken by the industries', text: used.map((u, i) => `${at(k, i)}% × ${count(at(out, i))} = ${plain(u)}`).join('; ') }, { title: 'In all', text: `${used.map((u) => plain(u)).join(' + ')} + ${home} = ${plain(answer)}` }],
      explanation: `The industries take ₹ ${plain(total(used))} crore as an input, and the other buyers want ₹ ${home} crore as final demand. Together, this is ₹ ${plain(answer)} crore.`,
      answer,
      errors: [
        err(total(used), 'Left out the other buyers.', 'Final demand comes on top of what other industries use up.', true),
        err(home, 'Counted the final demand only.', `Most of the ${good} goes into other goods.`),
        err((total(k) * total(out)) / 300 + home, 'Used average figures for all three industries.', 'Each industry has its own need. The larger ones count for more.'),
        err(total(out) + home, 'Added the outputs of the users.', `Only a part of each output is ${good}.`),
        err((total(k) * total(out)) / 100 + home, 'Added the needs before the outputs were used.', 'Each need belongs to one industry only.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + (Number(r[1]) * Number((r[2] ?? '').replace(/,/g, ''))) / 100, grab(q, /for ₹ ([\d,]+) crore/)),
});

const mutual = figureTemplate({
  id: 'N17.two-industries-that-feed-each-other',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [p, q] = rng.pick([['Coal', 'Steel'], ['Power', 'Machines'], ['Farming', 'Fertiliser']] as const);
    const own = [rng.step(0, 20, 10), rng.step(0, 20, 10)] as const;
    const [toQ, toP] = [rng.step(10, 50, 10), rng.step(10, 40, 10)];
    const [xp, xq] = [rng.step(200, 900, 50), rng.step(200, 900, 50)];
    const dp = xp - (own[0] * xp + toQ * xq) / 100;
    const dq = xq - (toP * xp + own[1] * xq) / 100;
    if (dp < 40 || dq < 40 || !Number.isInteger(dp) || !Number.isInteger(dq) || toQ === toP) return null;
    const [a, b, c, d] = [own[0] / 100, toQ / 100, toP / 100, own[1] / 100];
    const [solved] = twoIndustries([[a, b], [c, d]], [dp, dq]);
    const below = (1 - a) * (1 - d) - b * c;
    return {
      text: `${p} and ${q.toLowerCase()} use each other’s output. The table shows what each needs of both for ₹ 1 of its own output, and what buyers outside the two industries want. Which output of **${p.toLowerCase()}** is needed, in ₹ crore?`,
      tables: [table(['Output of', `For ₹ 1 of ${p.toLowerCase()} (₹)`, `For ₹ 1 of ${q.toLowerCase()} (₹)`, 'Final demand (₹ crore)'], [[p, toDecimals(a, 1), toDecimals(b, 1), count(dp)], [q, toDecimals(c, 1), toDecimals(d, 1), count(dq)]])],
      conventions: [TAKES],
      hints: ['Write one equation for each row: output = what both industries use + final demand.'],
      working: [
        { title: 'Equations', text: `P = ${toDecimals(a, 1)}P + ${toDecimals(b, 1)}Q + ${count(dp)} and Q = ${toDecimals(c, 1)}P + ${toDecimals(d, 1)}Q + ${count(dq)}` },
        { title: 'In order', text: `${toDecimals(1 - a, 1)}P − ${toDecimals(b, 1)}Q = ${count(dp)} and −${toDecimals(c, 1)}P + ${toDecimals(1 - d, 1)}Q = ${count(dq)}` },
        { title: 'Solved', text: `P = (${toDecimals(1 - d, 1)} × ${count(dp)} + ${toDecimals(b, 1)} × ${count(dq)}) ÷ (${toDecimals(1 - a, 1)} × ${toDecimals(1 - d, 1)} − ${toDecimals(b, 1)} × ${toDecimals(c, 1)}) = ${plain((1 - d) * dp + b * dq)} ÷ ${plain(below)} = ${count(solved)}` },
      ],
      explanation: `${p} must bring ₹ ${count(xp)} crore, although buyers outside want only ₹ ${count(dp)} crore. The rest goes into ${q.toLowerCase()}${own[0] > 0 ? ' and into its own production' : ''}, and more ${q.toLowerCase()} again needs more ${p.toLowerCase()}.`,
      answer: xp,
      errors: [
        err(dp + a * dp + b * dq, 'Stopped after the first round.', 'What is made for the first round needs inputs as well, and so on. The equations hold all rounds.', true),
        err(xq, `Gave the output of ${q.toLowerCase()}.`, `The question asks for ${p.toLowerCase()}, the first row.`),
        err(dp / (1 - a), 'Left out what the other industry takes.', `Each ₹ 1 of ${q.toLowerCase()} needs ₹ ${toDecimals(b, 1)} of ${p.toLowerCase()}.`),
        err(((1 - d) * dp + c * dq) / below, 'Read the table along the wrong side.', 'A row shows where the output goes. A column shows what an industry needs.'),
        err(dp + dq, 'Added the two final demands.', 'They are different goods.'),
      ],
    };
  },
  check: (q) => {
    const m = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/,/g, '')))) as [number, number, number][];
    // Round after round, until nothing is missing.
    let [x, y] = [0, 0];
    for (let i = 0; i < 4000; i++) [x, y] = [at(m, 0)[0] * x + at(m, 0)[1] * y + at(m, 0)[2], at(m, 1)[0] * x + at(m, 1)[1] * y + at(m, 1)[2]];
    return Math.round(x * 1e6) / 1e6;
  },
});

export const figureTemplates: Template[] = [
  residual, fromMeans, twoCauses, reading, slope, share, outside, nil, weight, start, lag, mse, measures, cost, tested, needs, mutual,
].map((t) => twoMarks(t as Template));
