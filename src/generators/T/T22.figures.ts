/** T22 figure templates: the causes that matter most, work that is right through all steps, and what prevention saves. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { amounts, count, err, figureTemplate, grab, percents, rupees, sum, type OptionFormat } from '../C/costing.shared';
import { PCT1 } from './T27.shared';
import { at, column, twoMarks } from './T28.shared';

const RUPEES: OptionFormat = { dp: 0, text: (n) => rupees(n), roundingNote: 'Amounts in the options are rounded to the nearest rupee.' };

const FAULTS = [
  { firm: 'Komal Shirts', thing: 'shirts that came back', kinds: ['Open seam', 'Wrong size', 'Stain', 'Missing button', 'Faded colour', 'Torn cloth'] },
  { firm: 'Dhwani Radios', thing: 'radios that came back', kinds: ['No sound', 'Broken switch', 'Loose cable', 'Weak battery', 'Scratched case', 'Bent aerial'] },
  { firm: 'Vega Couriers', thing: 'complaints of a month', kinds: ['Late', 'Wrong address', 'Wet parcel', 'Broken goods', 'Rude driver', 'Lost parcel'] },
  { firm: 'Annapurna Meals', thing: 'complaints of a month', kinds: ['Cold food', 'Late', 'Wrong dish', 'Too salty', 'Small portion', 'Wrong bill'] },
  { firm: 'Kaveri Tiles', thing: 'tiles that were rejected', kinds: ['Cracked', 'Uneven colour', 'Bent', 'Chipped corner', 'Rough face', 'Wrong thickness'] },
  { firm: 'Sneha Clinic', thing: 'complaints of a quarter', kinds: ['Long wait', 'File missing', 'Not told the result', 'No free seat', 'Wrong date', 'Phone not answered'] },
] as const;

const pareto = figureTemplate({
  id: 'T22.share-of-the-two-largest-causes',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PCT1,
  build(rng) {
    const f = rng.pick(FAULTS);
    const total = rng.step(120, 600, 10);
    const [a, b] = [Math.round(total * (0.36 + 0.1 * rng.next())), Math.round(total * (0.2 + 0.1 * rng.next()))];
    const rest = total - a - b;
    const [c, d, e] = [0.38, 0.27, 0.2].map((s) => Math.round(rest * s)) as [number, number, number];
    const small = rest - c - d - e;
    const sizes = rng.shuffle([a, b, c, d, e, small]);
    const answer = (100 * (a + b)) / total;
    // The first two rows must not be the two largest, or reading from the top would do.
    if (small < 3 || at(sizes, 0) + at(sizes, 1) === a + b) return null;
    return {
      text: `${f.firm} has counted the reasons for ${count(total)} ${f.thing}. It has time to work on two of them. Which share of all cases do the two most frequent reasons make up?`,
      tables: [table(['Reason', 'Number of cases'], f.kinds.map((k, i) => [k, count(at(sizes, i))]))],
      conventions: ['Each case has one reason.'],
      hints: ['Put the reasons in falling order first.'],
      working: [
        { title: 'The two largest', text: `${f.kinds[sizes.indexOf(a)] as string}: ${count(a)}; ${f.kinds[sizes.indexOf(b)] as string}: ${count(b)}` },
        { title: 'Share', text: `(${count(a)} + ${count(b)}) ÷ ${count(total)} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `Two of the six reasons stand for ${toDecimals(answer, 1)}% of all cases. A Pareto chart puts such reasons first, so that work begins where it helps most.`,
      answer,
      errors: [
        err((100 * a) / total, 'Took only the largest reason.', 'Two reasons are asked for.', true),
        err((100 * (at(sizes, 0) + at(sizes, 1))) / total, 'Took the first two rows of the table.', 'The table is not in falling order.'),
        err((100 * 2) / 6, 'Divided the number of reasons and not of cases.', 'The reasons differ widely in their number of cases.'),
        err((100 * (a + b + c)) / total, 'Added the third reason too.', 'Two reasons are asked for.'),
      ],
    };
  },
  check: (q) => {
    const xs = [...column(q, 1)].sort((x, y) => y - x);
    return (100 * (at(xs, 0) + at(xs, 1))) / sum(xs);
  },
});

const CHAINS = [
  { firm: 'Ruchi Jams', what: 'jars', steps: ['cooking', 'filling', 'labelling'] },
  { firm: 'Tarini Lamps', what: 'lamps', steps: ['casting', 'wiring', 'packing'] },
  { firm: 'Pallav Prints', what: 'books', steps: ['printing', 'binding', 'cutting'] },
  { firm: 'Ekam Orders', what: 'orders', steps: ['entry', 'picking', 'packing'] },
  { firm: 'Shubhra Laundry', what: 'orders', steps: ['washing', 'ironing', 'sorting'] },
  { firm: 'Mridul Shoes', what: 'pairs', steps: ['cutting', 'sewing', 'gluing'] },
] as const;

const chain = figureTemplate({
  id: 'T22.right-through-all-steps',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PCT1,
  build(rng) {
    const c = rng.pick(CHAINS);
    const p = [rng.int(82, 98), rng.int(82, 98), rng.int(82, 98)] as [number, number, number];
    if (new Set(p).size < 3) return null;
    const answer = (p[0] * p[1] * p[2]) / 10_000;
    const lost = 300 - sum(p);
    return {
      text: `At ${c.firm}, all ${c.what} pass through three steps. ${p[0]}% are right after ${c.steps[0]}. The step of ${c.steps[1]} does ${p[1]}% of its work right, and ${c.steps[2]} ${p[2]}%. Which share of the ${c.what} passes all three steps without any fault?`,
      conventions: ['Faults of one step have nothing to do with those of another.', 'No fault is repaired on the way.'],
      hints: [`Of those that are right after ${c.steps[0]}, which share is still right after ${c.steps[1]}?`],
      working: [
        { title: 'After two steps', text: `${p[0]}% × ${p[1]}% = ${toDecimals((p[0] * p[1]) / 100, 2)}%` },
        { title: 'After three steps', text: `× ${p[2]}% = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `Only ${toDecimals(answer, 1)}% are right all the way through. Small faults of single steps add up, so each step must treat the next one as its customer.`,
      answer,
      errors: [
        err(sum(p) / 3, 'Averaged the three shares.', 'A fault in any step spoils the result, so the shares are multiplied.', true),
        err(Math.min(...p), 'Took the weakest step alone.', 'The other two steps add faults of their own.'),
        err(100 - lost, 'Deducted the three shares of faults from 100%.', 'Some would then be counted twice, as one piece can have two faults.'),
        err((p[0] * p[1]) / 100, 'Stopped after two steps.', 'The third step also makes faults.'),
      ],
    };
  },
  check: (q) => percents(q).slice(0, 3).reduce((a, p) => a * (p / 100), 1) * 100,
});

const GOODS = [
  { firm: 'Nirmal Taps', many: 'taps', one: 'tap', cure: 'a better supplier of seals' },
  { firm: 'Vayu Fans', many: 'fans', one: 'fan', cure: 'training for its winders' },
  { firm: 'Amber Toys', many: 'toys', one: 'toy', cure: 'a simple stop on its drills' },
  { firm: 'Deepti Lamps', many: 'lamps', one: 'lamp', cure: 'a new way of soldering' },
  { firm: 'Saral Chairs', many: 'chairs', one: 'chair', cure: 'drier wood' },
  { firm: 'Urja Kettles', many: 'kettles', one: 'kettle', cure: 'training for its assemblers' },
] as const;

const saves = figureTemplate({
  id: 'T22.what-prevention-saves',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = rng.pick(GOODS);
    const pieces = 1000 * rng.int(4, 20);
    const [from, to] = [rng.int(5, 9), rng.int(1, 3)];
    const reach = 10 * rng.int(1, 4);
    const inside = 10 * rng.int(4, 15);
    const outside = inside * rng.int(5, 9);
    const fewer = (pieces * (from - to)) / 100;
    const out = (fewer * reach) / 100;
    const gain = out * outside + (fewer - out) * inside;
    const cost = 1000 * Math.round((gain * (0.12 + 0.3 * rng.next())) / 1000);
    const answer = gain - cost;
    if (answer < 3000 || !Number.isInteger(out)) return null;
    return {
      text: `${g.firm} makes ${count(pieces)} ${g.many} a month, of which ${from}% are faulty. ${g.cure.charAt(0).toUpperCase()}${g.cure.slice(1)} would bring this down to ${to}%. A faulty ${g.one} costs ${rupees(inside)} if it is found in the works and ${rupees(outside)} if it reaches a customer. Of the faulty ones, ${reach}% reach customers, now and later. The improvement costs ${rupees(cost)} a month. What does the firm gain by it in a month?`,
      conventions: ['The costs of testing stay the same.'],
      hints: ['How many faulty pieces fewer are there, and how many of these would have reached customers?'],
      working: [
        { title: 'Fewer faulty pieces', text: `${count(pieces)} × (${from}% − ${to}%) = ${count(fewer)}` },
        { title: 'Saved at customers', text: `${count(fewer)} × ${reach}% = ${count(out)}; ${count(out)} × ${rupees(outside)} = ${rupees(out * outside)}` },
        { title: 'Saved in the works', text: `${count(fewer - out)} × ${rupees(inside)} = ${rupees((fewer - out) * inside)}` },
        { title: 'Gain', text: `${rupees(gain)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The firm spends ${rupees(cost)} on prevention and saves ${rupees(gain)} of failure costs. It gains ${rupees(answer)} a month.`,
      answer,
      errors: [
        err(gain, 'Left out what the improvement costs.', `${rupees(cost)} a month must be deducted.`, true),
        err(fewer * inside - cost, 'Took all faults as found in the works.', `${reach}% of them reach customers and cost far more.`),
        err(fewer * outside - cost, 'Took all faults as found by customers.', `Only ${reach}% of them reach customers.`),
        err((gain * from) / (from - to) - cost, 'Took all faults as removed.', `${to}% of the ${g.many} would still be faulty.`),
        err(out * outside - cost, 'Left out what is saved in the works.', `${count(fewer - out)} faulty ${g.many} fewer are found there.`),
      ],
    };
  },
  check: (q) => {
    const [inside, outside, cost] = amounts(q) as [number, number, number];
    const [from, to, reach] = percents(q) as [number, number, number];
    const each = (reach * outside + (100 - reach) * inside) / 100;
    return (grab(q, /makes ([\d,]+) /) * (from - to) * each) / 100 - cost;
  },
});

export const figureTemplates: Template[] = [pareto, chain, saves].map((t) => twoMarks(t as Template));
