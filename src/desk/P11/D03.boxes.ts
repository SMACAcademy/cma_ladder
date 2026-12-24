/** D03.d2: boxes with none, one, or more faulty pieces by the binomial, the cost of refunds, and three other distributions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { dashed } from './D01.kit';
import { grab, plainCheck, rupeeCheck, tidy } from './finance.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const MAKERS = [['Rohini Lamps', 'bulbs', 'bulb'], ['Chitra Glass', 'tumblers', 'tumbler'], ['Hasta Batteries', 'batteries', 'battery'], ['Swati Ceramics', 'cups', 'cup'], ['Revathi Filters', 'filters', 'filter']] as const;
const CASES = [
  ['the number of telephone orders in an hour, which come independently at a steady average of 7', 'Poisson', 'Events are counted over time at a steady average rate, and there is no fixed number of trials.'],
  ['the number of faulty pieces among 5 drawn, without putting back, from a carton of 20 in which 3 are faulty', 'Hypergeometric', 'Nothing is put back into a small group, so the chance changes with each draw.'],
  ['the number of pieces tested until the first faulty one is found', 'Geometric', 'Trials are counted until the first success.'],
  ['the minutes that pass until the next order, when orders come independently at a steady rate', 'Exponential', 'It is the wait until the next event.'],
] as const;

function build(rng: Rng): DeskSheet | null {
  const [firm, many, single] = rng.pick(MAKERS);
  const size = rng.pick([3, 4]);
  const p10 = rng.pick([1, 2]);
  const boxes = rng.pick([10_000, 20_000, 30_000, 50_000]);
  const [r1, r2] = [rng.step(20, 60, 10), rng.step(100, 200, 10)];
  const test = rng.int(1, 6);
  const p = p10 / 10;
  const q = tidy(1 - p);
  const [c0, c1] = [tidy(q ** size), tidy(size * p * q ** (size - 1))];
  const c2 = tidy(1 - c0 - c1);
  const [n0, n1, n2] = [c0, c1, c2].map((c) => tidy(c * boxes)) as [number, number, number];
  const cost = n1 * r1 + n2 * r2;
  const check = boxes * size * test;
  if (!clean(n0, n1, n2, cost) || Math.abs(cost - check) < 5000) return null;
  const three = rng.shuffle(CASES).slice(0, 2);
  const better = check < cost;
  return {
    prompt: {
      text: `${firm} packs ${many} in boxes of ${size}. Each ${single} is faulty with a chance of ${p}, whatever the others are. In a year ${num(boxes)} boxes are sold. For a box with exactly 1 faulty ${single} the firm refunds ${inr(r1)}, and for a box with 2 or more it refunds ${inr(r2)}.\n\n(a) State which distribution fits the number of faulty ${many} in a box, and why. Work out the chance of none, of exactly 1, and of 2 or more.\n(b) How many boxes of each kind are expected in a year, and what will the refunds cost?\n(c) A machine could test every ${single} before packing, at ${inr(test)} each, and replace the faulty ones. Is it worth using?\n(d) Which distribution fits each of these, and why: (i) ${three[0]?.[0]}; (ii) ${three[1]?.[0]}?`,
    },
    conventions: ['Do not round the chances. Take the machine as finding every faulty piece, and leave the cost of the replacements out.'],
    checkpoints: [
      plainCheck('none', 'Boxes expected with no faulty piece', n0, 'Every piece in the box has to be good.'),
      plainCheck('one', 'Boxes expected with exactly 1 faulty piece', n1, `The faulty piece may be any of the ${size}.`),
      plainCheck('more', 'Boxes expected with 2 or more faulty pieces', n2, 'All boxes, less those with none and those with one.', (x) => boxes - (x.none ?? 0) - (x.one ?? 0)),
      rupeeCheck('cost', 'Cost of refunds in a year', cost, 'Two rates of refund, each on its own number of boxes.', (x) => (x.one ?? 0) * r1 + (x.more ?? 0) * r2),
      rupeeCheck('test', 'Cost of testing in a year', check, 'Every piece is tested, not every box.'),
    ],
    answer: [
      {
        text: `**(a) Chances**\nThe **binomial** distribution fits: a box is a fixed number of ${size} trials, each piece is faulty with the same chance, and one does not affect another.\nNone: ${q}^${size} = ${c0}\nExactly 1: ${size} × ${p} × ${q}^${size - 1} = ${c1}\n2 or more: 1 − ${c0} − ${c1} = ${c2}`,
      },
      {
        text: '**(b) Boxes and refunds**',
        tables: [{ caption: `Refunds expected on ${num(boxes)} boxes`, head: ['Faulty pieces', 'Chance', 'Boxes', 'Refund for each', 'Cost (₹)'], rows: [
          ['None', String(c0), num(n0), 'Nil', 'Nil'], ['Exactly 1', String(c1), num(n1), inr(r1), num(n1 * r1)], ['2 or more', String(c2), num(n2), inr(r2), num(n2 * r2)], ['**Total**', '**1**', `**${num(boxes)}**`, '', `**${num(cost)}**`],
        ] }],
      },
      {
        text: `**(c) Testing**\nTesting: ${num(boxes)} × ${size} × ${inr(test)} = ${inr(check)}. Refunds saved: ${inr(cost)}.\n${better ? 'The machine is worth using' : 'The machine is not worth using'} on these figures, by ${inr(Math.abs(cost - check))} a year.${better ? '' : ' Fewer unhappy customers may still speak for it, but the refunds alone do not.'}`,
      },
      { text: `**(d) Other distributions**\n${dashed(three.map(([, d, why], i) => `(${'i'.repeat(i + 1)}) **${d}**. ${why}`))}` },
    ],
    guide: [
      step(1, 'The binomial named, with its reasons: fixed number, same chance, no influence on one another'),
      step(1, `Chance of none, ${c0}, and of exactly 1, ${c1}`),
      step(0.5, `Chance of 2 or more, ${c2}, as the rest`),
      step(0.5, `Boxes expected: ${num(n0)}, ${num(n1)} and ${num(n2)}`),
      step(1, `Refunds of ${inr(cost)}, with each rate on its own boxes`),
      step(1, `Testing costs ${inr(check)}, compared with the refunds, and the machine ${better ? 'accepted' : 'turned down'}`),
      ...three.map(([, d], i) => step(1, `Part (d)(${'i'.repeat(i + 1)}): ${d}, with the reason`)),
    ],
    watch: [`Exactly 1 faulty piece can happen in ${size} ways, as any of them may be the faulty one.`, 'The number of boxes is an expected number. The real one will differ a little from year to year.', 'The cost of testing falls on every piece and not on every box.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [size, p, boxes, r1, r2, t] = [/boxes of (\d)/, /chance of (0\.\d)/, /year ([\d,]+) boxes/, /refunds ₹ ([\d,]+), and/, /it refunds ₹ ([\d,]+)/, /at ₹ (\d+) each/].map((re) => grab(s, re)) as [number, number, number, number, number, number];
  // Go through every way in which the pieces of a box can turn out.
  const by = [0, 0, 0];
  for (let m = 0; m < 2 ** size; m++) {
    const bad = [...m.toString(2)].filter((c) => c === '1').length;
    by[Math.min(bad, 2)] = (by[Math.min(bad, 2)] ?? 0) + p ** bad * (1 - p) ** (size - bad);
  }
  const [none, one, more] = by.map((c) => tidy(c * boxes)) as [number, number, number];
  const cost = one * r1 + more * r2;
  const named = CASES.filter((c) => s.prompt.text.includes(c[0])).every((c) => (s.answer[3]?.text ?? '').includes(`**${c[1]}**`));
  const said = (s.answer[2]?.text ?? '').includes('is worth using');
  return named && said === boxes * size * t < cost && agrees(s, { none, one, more, cost, test: boxes * size * t });
}

export const boxesUnit = unitsFor('D03')(2, 'Faulty pieces in a box: chances and refunds', 'Binomial chances, boxes expected, the cost of refunds against testing, and two other distributions', { build, verify });
