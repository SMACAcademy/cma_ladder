/**
 * Q01 variation templates: direct and inverse variation (c9), and joint variation and totals that
 * are part fixed and part varying (c10). Every question names the kind of variation or gives a
 * scene that fixes it, and each verify works the answer again from the printed figures.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import {
  COUNT,
  PERCENT,
  RUPEES,
  answerText,
  count,
  err,
  lowest,
  mcqMeta,
  numericMcq,
  person,
  rupees,
  shows,
  textMcq,
  withRetries,
  type McqBody,
  type OptionFormat,
} from './Q01.shared';

const SAME_RATE = 'Everyone works at the same steady rate.';

/** Every figure in the prompt, in order, with Indian grouping removed. */
const figures = (q: McqQuestion) => [...q.prompt.text.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));

/** Whole figures with a unit after them, '18 days'. */
const unit = (word: string): OptionFormat => ({ dp: 0, text: (n) => `${count(n)} ${n === 1 && word !== 'km' ? word.slice(0, -1) : word}`, roundingNote: 'Figures in the options are rounded to the nearest whole number.' });

// ---------------------------------------------------------------- c9: which kind of variation

interface Kind {
  scene: string;
  of: string;
  answer: 'direct' | 'inverse' | 'square';
  by: string;
  why: string;
}

const KINDS: readonly Kind[] = [
  { scene: 'A car covers a fixed distance.', of: 'the time taken', by: 'its speed', answer: 'inverse', why: 'Speed × time is the fixed distance, so doubling the speed halves the time.' },
  { scene: 'A worker is paid the same wage for each day worked.', of: 'the total wage', by: 'the number of days worked', answer: 'direct', why: 'Total wage ÷ days is the fixed daily wage, so twice the days bring twice the wage.' },
  { scene: 'A prize of a fixed amount is shared equally.', of: 'the share of each winner', by: 'the number of winners', answer: 'inverse', why: 'Share × winners is the fixed prize, so twice the winners means half the share.' },
  { scene: 'Think of circles of different sizes.', of: 'the area of a circle', by: 'its radius', answer: 'square', why: 'The area is π × radius², so doubling the radius makes the area four times as large.' },
  { scene: 'Think of circles of different sizes.', of: 'the circumference of a circle', by: 'its radius', answer: 'direct', why: 'Circumference ÷ radius is always 2π, so doubling the radius doubles the circumference.' },
  { scene: 'Rectangular plots all have the same area.', of: 'the length of a plot', by: 'its breadth', answer: 'inverse', why: 'Length × breadth is the fixed area, so doubling the breadth halves the length.' },
  { scene: 'A shopper spends a fixed sum on rice.', of: 'the quantity bought', by: 'the price per kg', answer: 'inverse', why: 'Price × quantity is the fixed sum, so a price twice as high buys half as much.' },
  { scene: 'Square floor tiles are cut from one kind of sheet, and the cost depends only on the area.', of: 'the cost of a tile', by: 'the length of its side', answer: 'square', why: 'The area is side², so a side twice as long costs four times as much.' },
  { scene: 'A sum is lent at a fixed rate of simple interest.', of: 'the interest', by: 'the number of years', answer: 'direct', why: 'The interest is the same each year, so twice the years bring twice the interest.' },
  { scene: 'A job of fixed size is done by equally skilled workers.', of: 'the number of days needed', by: 'the number of workers', answer: 'inverse', why: 'Workers × days is the fixed size of the job, so twice the workers need half the days.' },
  { scene: 'Cloth is sold at one price per metre, with no discount.', of: 'the cost of a piece', by: 'its length', answer: 'direct', why: 'Cost ÷ length is the fixed price per metre, so twice the length costs twice as much.' },
  { scene: 'Cube-shaped boxes are painted on the outside.', of: 'the area to be painted', by: 'the length of an edge', answer: 'square', why: 'The area is 6 × edge², so an edge twice as long needs four times the paint.' },
];

const KIND_TEXT = { direct: 'Directly', inverse: 'Inversely', square: 'Directly as the square', invsquare: 'Inversely as the square' } as const;

function kindOption(k: keyof typeof KIND_TEXT, by: string): string {
  return k === 'direct' || k === 'inverse' ? `${KIND_TEXT[k]} as ${by}` : `${KIND_TEXT[k]} of ${by}`;
}

export const variationKindTemplate: Template<McqQuestion> = {
  ...mcqMeta('variation-kind', 'c9', 'easy'),
  generate(rng): McqBody | null {
    const k = rng.pick(KINDS);
    const ask = rng.pick([`How does ${k.of} vary with ${k.by}?`, `In what way does ${k.of} change with ${k.by}?`]);
    const opposite = k.answer === 'inverse' ? 'direct' : 'inverse';
    const others = (['direct', 'inverse', 'square', 'invsquare'] as const).filter((x) => x !== k.answer);
    const why: Record<keyof typeof KIND_TEXT, string> = {
      direct: `Under direct variation the quotient of the two stays fixed. ${k.why}`,
      inverse: `Under inverse variation the product of the two stays fixed. ${k.why}`,
      square: `Doubling one would then make the other four times as large. ${k.why}`,
      invsquare: `Doubling one would then make the other a quarter as large. ${k.why}`,
    };
    const slip: Record<keyof typeof KIND_TEXT, string> = {
      direct: 'Took the two to rise and fall in one fixed ratio.',
      inverse: 'Took one to fall in the ratio in which the other rises.',
      square: 'Brought in a square where it does not belong.',
      invsquare: 'Brought in both a square and a turned-over ratio.',
    };
    return textMcq(rng, {
      prompt: rich(`${k.scene} ${ask}`),
      conventions: [],
      hints: [`Ask what happens to ${k.of} when ${k.by} is doubled.`],
      working: [{ title: 'Double one and watch the other', text: k.why }],
      explanation: k.why,
      correct: kindOption(k.answer, k.by),
      errors: others.map((o) => err(kindOption(o, k.by), slip[o], why[o], o === (k.answer === 'square' ? 'direct' : opposite) ? true : undefined)),
    });
  },
  verify(q) {
    const k = KINDS.find((x) => q.prompt.text.includes(x.scene) && q.prompt.text.includes(`${x.of} `));
    return k !== undefined && answerText(q) === kindOption(k.answer, k.by);
  },
};

// ---------------------------------------------------------------- c9: direct variation

export const directVariationTemplate: Template<McqQuestion> = {
  ...mcqMeta('direct-variation', 'c9', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const g = rng.int(2, 6);
    const [x1, x2] = [g * rng.int(2, 9), g * rng.int(2, 9)];
    if (Math.abs(x1 - x2) < 2) return null;
    const s = rng.pick([
      { k: rng.int(3, 18) * 10, f: RUPEES, t: (y: number) => `The cost of cloth varies directly as its length. A piece of ${x1} metres costs ${rupees(y)}. What does a piece of ${x2} metres cost?` },
      { k: rng.int(12, 24), f: unit('km'), t: (y: number) => `The distance a scooter runs varies directly as the petrol it uses. On ${x1} litres it runs ${count(y)} km. How far does it run on ${x2} litres?` },
      { k: rng.int(9, 16) * 50, f: RUPEES, t: (y: number) => `A helper’s wage varies directly as the number of days worked. For ${x1} days ${person(rng)} earns ${rupees(y)}. What is the wage for ${x2} days?` },
      { k: rng.int(4, 15), f: COUNT, t: (y: number) => `y varies directly as x, and y = ${count(y)} when x = ${x1}. What is y when x = ${x2}?` },
      { k: rng.int(5, 25) * 4, f: unit('pages'), t: (y: number) => `The number of pages printed varies directly as the time a printer runs. In ${x1} minutes it prints ${count(y)} pages. How many pages does it print in ${x2} minutes?` },
    ]);
    const y1 = s.k * x1;
    const y2 = s.k * x2;
    return numericMcq(rng, {
      prompt: rich(s.t(y1)),
      conventions: [],
      hints: ['Direct variation: y = kx, so y ÷ x never changes.', `Find k from the first pair of figures.`],
      working: [
        { title: 'Constant', text: `k = ${count(y1)} ÷ ${x1} = ${count(s.k)}` },
        { title: 'New value', text: `${count(s.k)} × ${x2} = ${count(y2)}` },
      ],
      explanation: `The two change in the same ratio, ${x1}:${x2}, so the answer is ${count(y1)} × ${x2}/${x1} = ${s.f.text(y2)}.`,
      answer: y2,
      format: s.f,
      errors: [
        err((y1 * x1) / x2, 'Used inverse variation: multiplied by the ratio turned over.', `The figure must move the same way as ${x1} to ${x2}, so multiply by ${x2}/${x1}.`, true),
        err(y1 + (x2 - x1), 'Added the difference instead of using the ratio.', 'Direct variation keeps the quotient fixed, not the difference.'),
        err(Math.abs(y2 - y1), 'Gave only the change in the figure.', `The change is ${count(Math.abs(y2 - y1))}; the question asks for the whole new figure.`),
        err(y1 + y2, 'Added the new figure to the old one.', `${count(s.k)} × ${x2} is already the whole figure for ${x2}.`),
        err(y1 * 2, 'Doubled the old figure without comparing the two sizes.', `Going from ${x1} to ${x2} is not a doubling.`),
      ].filter((e) => !(x2 === 2 * x1 && /^Doubled/.test(e.mistake)) && !(s.k > 40 && /^Added the difference/.test(e.mistake))),
    });
  }, 30),
  verify(q) {
    const f = figures(q);
    const [a, b, c] = /varies directly as x/.test(q.prompt.text) ? [f[1], f[0], f[2]] : [f[0], f[1], f[2]];
    return shows(q, ((b ?? NaN) * (c ?? NaN)) / (a ?? NaN));
  },
};

// ---------------------------------------------------------------- c9: inverse variation

export const inverseVariationTemplate: Template<McqQuestion> = {
  ...mcqMeta('inverse-variation', 'c9', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const g = rng.int(2, 6);
    const [p, r] = [rng.int(2, 6), rng.int(2, 6)];
    if (p === r) return null;
    const m = rng.int(1, 5);
    const [x1, x2, y1, y2] = [g * p, g * r, m * r, m * p];
    if (y1 < 4 || y2 < 4 || x1 === y1) return null;
    const s = rng.pick([
      { f: unit('days'), c: [SAME_RATE], t: `A job takes ${x1} workers ${y1} days. How many days would ${x2} workers take for the same job?` },
      { f: unit('days'), c: [SAME_RATE], t: `${person(rng)} finishes an order in ${y1} days by working ${Math.min(x1, 12)} hours a day. In how many days is the same order finished by working ${x2} hours a day?`, hours: true },
      { f: unit('days'), c: ['Each student eats the same amount every day.'], t: `A hostel’s stock of rice lasts ${x1} students for ${y1} days. For how many days would the same stock last ${x2} students?` },
      { f: COUNT, c: [], t: `y varies inversely as x, and y = ${y1} when x = ${x1}. What is y when x = ${x2}?` },
      { f: unit('chocolates'), c: ['Nothing is left over.'], t: `A box of chocolates shared equally among ${x1} children gives ${y1} to each. How many would each get if ${x2} children shared the same box?` },
    ]);
    if (s.hours === true && (x1 > 12 || x2 > 12)) return null;
    return numericMcq(rng, {
      prompt: rich(s.t),
      conventions: [...s.c],
      hints: ['Inverse variation: the product of the two figures stays the same.', 'More of one means less of the other.'],
      working: [
        { title: 'Fixed product', text: `${x1} × ${y1} = ${x1 * y1}` },
        { title: 'New value', text: `${x1 * y1} ÷ ${x2} = ${y2}` },
      ],
      explanation: `The product ${x1 * y1} does not change, so the answer is ${x1 * y1} ÷ ${x2} = ${s.f.text(y2)}.`,
      answer: y2,
      format: s.f,
      errors: [
        err((y1 * x2) / x1, 'Used direct variation: moved both figures the same way.', `When ${x1} becomes ${x2} the other figure must ${x2 > x1 ? 'fall' : 'rise'}, so multiply by ${x1}/${x2}.`, true),
        err(y1 - (x2 - x1), 'Took the difference of the two sizes off the old figure.', 'Inverse variation keeps the product fixed, not the sum.'),
        err(Math.abs(y1 - y2), 'Gave only the change in the figure.', `The change is ${Math.abs(y1 - y2)}; the question asks for the new figure.`),
        err(y1 + y2, 'Added the new figure to the old one.', `${x1 * y1} ÷ ${x2} is already the whole new figure.`),
        err((x1 * y1) / (x1 + x2), 'Divided the fixed product by the two sizes together.', `Only ${x2} apply in the second case, so divide by ${x2}.`),
      ],
    });
  }, 60),
  verify(q) {
    const f = figures(q);
    const [x1, y1, x2] = /varies inversely as x|finishes an order/.test(q.prompt.text) ? [f[1], f[0], f[2]] : [f[0], f[1], f[2]];
    return shows(q, ((x1 ?? NaN) * (y1 ?? NaN)) / (x2 ?? NaN));
  },
};

// ---------------------------------------------------------------- c9: variation as a square

export const squareVariationTemplate: Template<McqQuestion> = {
  ...mcqMeta('variation-as-square', 'c9', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const g = rng.int(1, 5);
    const [p, r] = [rng.int(2, 6), rng.int(2, 6)];
    if (p === r) return null;
    const m = rng.int(1, 12);
    const [x1, x2, y1, y2] = [g * p, g * r, m * p * p, m * r * r];
    const [lo, ln] = lowest([p, r]) as [number, number];
    const s = rng.pick([
      { f: RUPEES, m: 5, t: (y: number) => `The cost of a square mirror varies as the square of its side. A mirror of side ${x1 * 10} cm costs ${rupees(y)}. What does a mirror of side ${x2 * 10} cm cost?` },
      { f: unit('metres'), m: 1, t: (y: number) => `The distance a dropped stone falls varies as the square of the time it has been falling. In ${x1} seconds it falls ${y} metres. How far does it fall in ${x2} seconds?` },
      { f: COUNT, m: 1, t: (y: number) => `y varies as the square of x, and y = ${y} when x = ${x1}. What is y when x = ${x2}?` },
      { f: unit('grams'), m: 2, t: (y: number) => `The weight of a round metal plate of fixed thickness varies as the square of its radius. A plate of radius ${x1} cm weighs ${count(y)} grams. What does a plate of radius ${x2} cm weigh?` },
    ]);
    if (/stone/.test(s.t(1)) && (x1 > 8 || x2 > 8 || y1 !== 5 * x1 * x1)) return null;
    const [a, b] = [y1 * s.m, y2 * s.m];
    return numericMcq(rng, {
      prompt: rich(s.t(a)),
      conventions: [],
      hints: ['Write y = kx².', 'The figure changes in the ratio of the squares.'],
      working: [
        { title: 'Ratio of the sizes', text: `new : old = ${ln}:${lo}` },
        { title: 'Ratio of the squares', text: `${ln * ln}:${lo * lo}` },
        { title: 'New value', text: `${count(a)} × ${ln * ln}/${lo * lo} = ${count(b)}` },
      ],
      explanation: `The figure moves as the square of the size: ${count(a)} × ${ln * ln}/${lo * lo} = ${s.f.text(b)}.`,
      answer: b,
      format: s.f,
      errors: [
        err((a * r) / p, 'Used the plain ratio of the sizes without squaring it.', `The figure varies as the square, so the ratio ${ln}:${lo} becomes ${ln * ln}:${lo * lo}.`, true),
        err((a * p * p) / (r * r), 'Turned the squared ratio over.', `${r > p ? 'A larger' : 'A smaller'} size must give ${r > p ? 'a larger' : 'a smaller'} figure here.`),
        err((2 * a * r) / p, 'Doubled the ratio instead of squaring it.', `The square of ${ln}/${lo} is ${ln * ln}/${lo * lo}, not twice ${ln}/${lo}.`),
        err((a * r ** 3) / p ** 3, 'Cubed the ratio of the sizes.', 'The question says the square, so the ratio is multiplied by itself once.'),
        err(Math.abs(b - a), 'Gave only the change in the figure.', 'The question asks for the whole new figure.'),
      ],
    });
  }, 60),
  verify(q) {
    const f = figures(q);
    const [x1, y1, x2] = /varies as the square of x,/.test(q.prompt.text) ? [f[1], f[0], f[2]] : [f[0], f[1], f[2]];
    return shows(q, (y1 ?? NaN) * ((x2 ?? NaN) / (x1 ?? NaN)) ** 2);
  },
};

// ---------------------------------------------------------------- c9: percentage change under inverse variation

export const inversePercentTemplate: Template<McqQuestion> = {
  ...mcqMeta('inverse-percent-change', 'c9', 'medium'),
  generate(rng): McqBody | null {
    const up = rng.bool();
    const p = up ? rng.pick([20, 25, 30, 40, 50, 60, 75, 80, 100, 120, 150]) : rng.pick([10, 15, 20, 25, 30, 35, 40, 45]);
    const s = rng.pick([
      { full: 'The time for a fixed journey', of: 'the time', by: 'the speed' },
      { full: 'The quantity that a fixed budget buys', of: 'the quantity', by: 'the price per kg' },
      { full: 'The number of days needed for a fixed job', of: 'the number of days', by: 'the number of workers' },
      { full: 'x', of: 'x', by: 'y' },
    ]);
    const factor = up ? 1 + p / 100 : 1 - p / 100;
    const ans = Math.abs(1 - 1 / factor) * 100;
    const word = up ? 'fall' : 'rise';
    return numericMcq(rng, {
      prompt: rich(`${s.full} varies inversely as ${s.by}. If ${s.by} ${up ? 'rises' : 'falls'} by ${p}%, by what percentage does ${s.of} ${word}?`),
      conventions: [PERCENT.roundingNote],
      hints: ['The product of the two stays fixed.', `Start from 100 and 100: ${s.by} becomes ${count(100 * factor)}.`],
      working: [
        { title: 'New figure', text: `100 × 100 ÷ ${count(100 * factor)} = ${toDecimals(100 / factor, 2)}` },
        { title: 'Change', text: up ? `100 − ${toDecimals(100 / factor, 2)} = ${toDecimals(ans, 2)}` : `${toDecimals(100 / factor, 2)} − 100 = ${toDecimals(ans, 2)}` },
      ],
      explanation: `The new figure is 100/${count(100 * factor)} of the old one, a ${word} of ${toDecimals(ans, 2)}%.`,
      answer: ans,
      format: PERCENT,
      errors: [
        err(p, 'Took the change to be the same percentage the other way.', `A change of ${p}% is measured on a different base; the product of the two must stay fixed.`, true),
        err(100 / factor, 'Gave the new figure instead of the change in it.', `${toDecimals(100 / factor, 2)} is what remains out of 100; the question asks how far it moved from 100.`),
        err(up ? (p / (100 - p)) * 100 : (p / (100 + p)) * 100, 'Used the base for a change in the other direction.', `${s.by === 'y' ? 'y' : 'The other figure'} becomes ${count(100 * factor)}, so divide by ${count(100 * factor)}.`),
        err(p / 2, 'Halved the given percentage.', 'Nothing in inverse variation halves a percentage; work from the fixed product.'),
        err(100 - p, 'Took the given percentage away from 100.', `The change is ${p}/${count(100 * factor)} of 100.`),
      ],
    });
  },
  verify(q) {
    const p = figures(q)[0] ?? NaN;
    const f = /rises by/.test(q.prompt.text) ? 100 + p : 100 - p;
    return shows(q, Math.abs(10000 / f - 100));
  },
};

// ---------------------------------------------------------------- c10: joint variation

export const jointVariationTemplate: Template<McqQuestion> = {
  ...mcqMeta('joint-variation', 'c10', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [a1, b1, a2, b2] = [rng.int(3, 12), rng.int(4, 15), rng.int(3, 12), rng.int(4, 15)];
    if (a1 === a2 || b1 === b2 || a1 * b1 === a2 * b2) return null;
    const s = rng.pick([
      { k: rng.int(9, 16) * 50, t: (z: number) => `The wage bill of a site varies jointly as the number of workers and the number of days. For ${a1} workers and ${b1} days it is ${rupees(z)}. What is it for ${a2} workers and ${b2} days?`, one: 'workers', two: 'days' },
      { k: rng.int(4, 12) * 100, t: (z: number) => `The hire charge for tents varies jointly as the number of tents and the number of days. For ${a1} tents and ${b1} days it is ${rupees(z)}. What is it for ${a2} tents and ${b2} days?`, one: 'tents', two: 'days' },
      { k: rng.int(6, 20) * 10, t: (z: number) => `The cost of a rectangular carpet varies jointly as its length and its breadth. A carpet ${b1} feet long and ${a1} feet broad costs ${rupees(z)}. What does one ${b2} feet long and ${a2} feet broad cost?`, one: 'breadth', two: 'length' },
    ]);
    const z1 = s.k * a1 * b1;
    const z2 = s.k * a2 * b2;
    return numericMcq(rng, {
      prompt: rich(s.t(z1)),
      conventions: [],
      hints: ['Joint variation: the total is k × one × the other.', 'Find k from the first set of figures.'],
      working: [
        { title: 'Constant', text: `k = ${rupees(z1)} ÷ (${a1} × ${b1}) = ${rupees(s.k)}` },
        { title: 'New value', text: `${rupees(s.k)} × ${a2} × ${b2} = ${rupees(z2)}` },
      ],
      explanation: `The amount changes in the ratio of the products, ${a1 * b1}:${a2 * b2}, giving ${rupees(z2)}.`,
      answer: z2,
      format: RUPEES,
      errors: [
        err((z1 * a2) / a1, `Allowed for the change in ${s.one} only.`, `The ${s.two} changed too, so multiply by ${b2}/${b1} as well.`, true),
        err((z1 * b2) / b1, `Allowed for the change in ${s.two} only.`, `The ${s.one} changed too, so multiply by ${a2}/${a1} as well.`),
        err((z1 * a2 * b1) / (a1 * b2), `Used inverse variation for ${s.two}.`, `More ${s.two === 'days' ? 'days' : 'length'} must cost more, so the ratio is ${b2}/${b1}.`),
        err((z1 * (a2 + b2)) / (a1 + b1), 'Added the two measures instead of multiplying them.', 'Joint variation is variation as the product, not as the sum.'),
        err((z1 * a1 * b1) / (a2 * b2), 'Turned the ratio of the products over.', `The new product ${a2 * b2} goes on top.`),
      ],
    });
  }, 40),
  verify(q) {
    const [p, r, z, s, t] = figures(q) as [number, number, number, number, number];
    return shows(q, (z * s * t) / (p * r));
  },
};

// ---------------------------------------------------------------- c10: directly as one, inversely as another

export const directAndInverseTemplate: Template<McqQuestion> = {
  ...mcqMeta('direct-and-inverse-together', 'c10', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const [p, r, u, v] = [rng.int(2, 6), rng.int(2, 6), rng.int(2, 6), rng.int(2, 6)];
    if (p === r || u === v || p * v === r * u) return null;
    const [L, W, m] = [rng.pick([10, 20, 30]), rng.int(2, 4), rng.int(1, 4)];
    const [L1, L2, W1, W2] = [L * p, L * r, W * u, W * v];
    const D1 = m * p * v;
    const D2 = m * r * u;
    if (D1 < 4 || D2 < 4 || D1 > 60 || D2 > 60) return null;
    const s = rng.pick([
      { q: `${W1} workers build a wall ${L1} metres long in ${D1} days. In how many days do ${W2} workers build a similar wall ${L2} metres long?` },
      { q: `${W1} painters paint a fence ${L1} metres long in ${D1} days. How many days do ${W2} painters need for a similar fence ${L2} metres long?` },
      { q: `${W1} typists take ${D1} days over a report of ${L1} pages. How many days do ${W2} typists take over a similar report of ${L2} pages?`, alt: true },
    ]);
    return numericMcq(rng, {
      prompt: rich(s.q),
      conventions: [SAME_RATE],
      hints: ['The days vary directly as the size of the job and inversely as the number of people.', 'Change one thing at a time.'],
      working: [
        { title: 'Size of the job', text: `${D1} × ${L2}/${L1} = ${(D1 * L2) / L1 === Math.round((D1 * L2) / L1) ? (D1 * L2) / L1 : `${D1 * r}/${p}`} days` },
        { title: 'Number of people', text: `× ${W1}/${W2} gives ${D2} days` },
      ],
      explanation: `Days = ${D1} × ${L2}/${L1} × ${W1}/${W2} = ${D2}. A bigger job takes longer; more people take less time.`,
      answer: D2,
      format: unit('days'),
      errors: [
        err((D1 * L2 * W2) / (L1 * W1), 'Took the days to vary directly as the number of people.', `More people need fewer days, so the ratio is ${W1}/${W2}.`, true),
        err((D1 * L2) / L1, 'Allowed for the size of the job only.', `The number of people changed too; multiply by ${W1}/${W2}.`),
        err((D1 * W1) / W2, 'Allowed for the number of people only.', `The size of the job changed too; multiply by ${L2}/${L1}.`),
        err((D1 * L1 * W2) / (L2 * W1), 'Turned both ratios over.', 'A bigger job must take more days and more people must take fewer.'),
      ],
    });
  }, 80),
  verify(q) {
    const f = figures(q) as [number, number, number, number, number];
    const [w1, l1, d1] = /report of/.test(q.prompt.text) ? [f[0], f[2], f[1]] : [f[0], f[1], f[2]];
    return shows(q, (d1 * f[4] * w1) / (l1 * f[3]));
  },
};

// ---------------------------------------------------------------- c10: part fixed, part varying

export const fixedPlusVaryingTemplate: Template<McqQuestion> = {
  ...mcqMeta('part-fixed-part-varying', 'c10', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const n1 = rng.int(2, 8) * 10;
    const n2 = n1 + rng.int(1, 5) * 10;
    const n3 = n2 + rng.int(1, 8) * 10;
    const s = rng.pick([
      { k: rng.int(8, 25) * 10, fix: rng.int(6, 30) * 500, t: (a: number, b: number) => `The cost of a wedding lunch is part fixed and part varying directly as the number of guests. It is ${rupees(a)} for ${n1} guests and ${rupees(b)} for ${n2} guests. What is it for ${n3} guests?` },
      { k: rng.int(4, 12) * 5, fix: rng.int(4, 20) * 100, t: (a: number, b: number) => `A printer’s bill is part fixed and part varying directly as the number of copies. It is ${rupees(a)} for ${n1} copies and ${rupees(b)} for ${n2} copies. What is it for ${n3} copies?` },
      { k: rng.int(12, 30), fix: rng.int(3, 12) * 100, t: (a: number, b: number) => `The charge for hiring a van is part fixed and part varying directly as the distance. It is ${rupees(a)} for ${n1} km and ${rupees(b)} for ${n2} km. What is it for ${n3} km?` },
    ]);
    const [e1, e2, e3] = [s.fix + s.k * n1, s.fix + s.k * n2, s.fix + s.k * n3];
    return numericMcq(rng, {
      prompt: rich(s.t(e1, e2)),
      conventions: [],
      hints: ['Write the total as F + kn.', 'Subtract the two totals: the fixed part drops out.'],
      working: [
        { title: 'Varying part', text: `k = (${rupees(e2)} − ${rupees(e1)}) ÷ ${n2 - n1} = ${rupees(s.k)}` },
        { title: 'Fixed part', text: `F = ${rupees(e1)} − ${n1} × ${rupees(s.k)} = ${rupees(s.fix)}` },
        { title: 'New total', text: `${rupees(s.fix)} + ${n3} × ${rupees(s.k)} = ${rupees(e3)}` },
      ],
      explanation: `The fixed part is ${rupees(s.fix)} and each extra one adds ${rupees(s.k)}, so the total is ${rupees(e3)}.`,
      answer: e3,
      format: RUPEES,
      errors: [
        err((e2 * n3) / n2, 'Treated the whole of the second total as varying directly.', `Only part of the total varies; ${rupees(s.fix)} stays fixed.`, true),
        err((e1 * n3) / n1, 'Treated the whole of the first total as varying directly.', `Only part of the total varies; ${rupees(s.fix)} stays fixed.`),
        err(s.k * n3, 'Left out the fixed part.', `Add the fixed ${rupees(s.fix)} to the varying part.`),
        err(e2 + (e2 - e1), 'Added the same step again, whatever its size.', `The step from ${n1} to ${n2} is ${n2 - n1}, but from ${n2} to ${n3} it is ${n3 - n2}.`),
        err(e2 + s.k * n3, 'Added the varying part for all of them to the second total.', `The second total already covers ${n2}; only ${n3 - n2} more are added.`),
      ].filter((e) => !(n3 - n2 === n2 - n1 && /same step/.test(e.mistake))),
    });
  }, 40),
  verify(q) {
    const [e1, n1, e2, n2, n3] = figures(q) as [number, number, number, number, number];
    return shows(q, e2 + ((e2 - e1) / (n2 - n1)) * (n3 - n2));
  },
};

export const fixedPerHeadTemplate: Template<McqQuestion> = {
  ...mcqMeta('part-fixed-per-head', 'c10', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const k = rng.int(4, 18) * 5;
    const fix = rng.pick([1200, 1800, 2400, 3600, 4800, 6000, 7200]);
    const n1 = rng.pick([10, 12, 15, 20, 24]);
    const n2 = rng.pick([20, 24, 25, 30, 40]);
    const n3 = rng.pick([40, 48, 50, 60, 75, 80, 100]);
    if (n2 <= n1 || n3 <= n2 || [n1, n2, n3].some((n) => fix % n !== 0)) return null;
    const [h1, h2, h3] = [k + fix / n1, k + fix / n2, k + fix / n3];
    const s = rng.pick([
      { what: 'a picnic', who: 'students' },
      { what: 'a hostel kitchen', who: 'boarders' },
      { what: 'a training day', who: 'trainees' },
    ]);
    return numericMcq(rng, {
      prompt: rich(`The total cost of ${s.what} is part fixed and part varying directly as the number of ${s.who}. The cost per head is ${rupees(h1)} with ${n1} ${s.who} and ${rupees(h2)} with ${n2} ${s.who}. What is the cost per head with ${n3} ${s.who}?`),
      conventions: ['Cost per head = total cost ÷ number of people.'],
      hints: ['Change both costs per head into totals first.', 'Then find the fixed part and the part for each person.'],
      working: [
        { title: 'Totals', text: `${n1} × ${rupees(h1)} = ${rupees(n1 * h1)}; ${n2} × ${rupees(h2)} = ${rupees(n2 * h2)}` },
        { title: 'Varying part', text: `(${rupees(n2 * h2)} − ${rupees(n1 * h1)}) ÷ ${n2 - n1} = ${rupees(k)} a person` },
        { title: 'Fixed part', text: `${rupees(n1 * h1)} − ${n1} × ${rupees(k)} = ${rupees(fix)}` },
        { title: 'Per head', text: `${rupees(k)} + ${rupees(fix)} ÷ ${n3} = ${rupees(h3)}` },
      ],
      explanation: `Each person costs ${rupees(k)} and shares the fixed ${rupees(fix)}; with ${n3} people that is ${rupees(h3)} a head.`,
      answer: h3,
      format: RUPEES,
      errors: [
        err(h2 - ((h1 - h2) * (n3 - n2)) / (n2 - n1), 'Let the cost per head fall by the same amount for each extra person.', 'The total has a fixed part and an even part per person; the cost per head does not fall evenly.'),
        err(k, 'Left out the fixed part.', `Each person also carries a share of the fixed ${rupees(fix)}.`, true),
        err((h2 * n2) / n3, 'Kept the total cost the same for more people.', `The total rises by ${rupees(k)} for each extra person.`),
        err(h2, 'Took the cost per head as unchanged from the second case.', `The fixed part is now shared among ${n3} people, not ${n2}.`),
        err((h1 * n1) / n2 , 'Divided the first total by the second number of people.', 'Work out the fixed part and the part per person before finding the new cost per head.'),
      ],
    });
  }, 80),
  verify(q) {
    const [h1, n1, h2, n2, n3] = figures(q) as [number, number, number, number, number];
    const k = (h2 * n2 - h1 * n1) / (n2 - n1);
    return shows(q, k + (h1 * n1 - k * n1) / n3);
  },
};
