/**
 * C51 figure and choice templates: probabilities (c1), expected values (c2), expected regret (c3), perfect information
 * (c4), stock before demand is known (c5) and spread (c6). Each `check` works the answer again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { CommonError } from '@/content/types';
import { averages, best, evpi, expected, regrets, spread, winner, withPerfectInformation, worst } from '@/engine/costing/decisions';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { twoMarks } from './C22.shared';
import { COST_SETTINGS, SETTINGS, drawCosts, drawPayoffs, show, type Setting } from './C50.shared';
import { cash, demandTable, part, pickThree, prob, readCash, readStock, riskGrid, riskTable, stockCase, tidy } from './C51.shared';
import { COUNT, PERCENT, RUPEES, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, rupees, sum, type OptionFormat } from './costing.shared';

const PROFITS = 'Profit (₹ thousand)';
const COSTS = 'Yearly cost (₹ thousand)';
const LOSS_NOTE = 'A minus sign means a loss.';
const CHANCE: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Probabilities are given to two decimal places.' };
const terms = (xs: readonly number[], p: readonly number[]) => xs.map((x, j) => `${prob(p[j] as number)} × ${part(x)}`).join(' + ');
const at = <A>(xs: readonly A[], i: number): A => xs[i] as A;
const weigh = (xs: readonly number[], p: readonly number[]) => tidy(sum(xs.map((x, j) => x * at(p, j))));
const peak = (p: readonly number[]) => winner(p);
const whole = (xs: CommonError<number>[]) => xs.filter((e) => isWhole(e.value) && e.value > 0);

// ---------------------------------------------------------------- c1

const DAILY = [
  { who: 'A canteen', of: 'meals asked for' }, { who: 'A cycle shop', of: 'cycles hired out' }, { who: 'A clinic', of: 'patients who came' },
  { who: 'A courier office', of: 'parcels handed in' }, { who: 'A guest house', of: 'rooms taken' }, { who: 'A repair shop', of: 'phones brought in' },
] as const;
const records = figureTemplate({
  id: 'C51.probability-from-the-records',
  conceptId: 'c1',
  difficulty: 'easy',
  format: CHANCE,
  build(rng) {
    const x = rng.pick(DAILY);
    const days = rng.pick([100, 200, 300, 400]);
    const shares = rng.pick([[10, 25, 30, 20, 15], [15, 20, 35, 18, 12], [8, 22, 28, 27, 15], [12, 18, 24, 26, 20], [20, 30, 25, 15, 10], [5, 15, 35, 30, 15]] as const);
    const first = rng.step(20, 60, 10);
    const levels = shares.map((_, i) => first + 10 * i);
    const i = rng.int(1, 3);
    const upper = rng.bool();
    const p = (from: number, to: number) => sum(shares.slice(from, to)) / 100;
    const answer = upper ? p(i, 5) : p(0, i + 1);
    const within = shares.map((s) => (s * days) / 100);
    return {
      text: `${x.who} noted the number of ${x.of} on each of ${days} days. The future will be like the past. What is the probability that the number is **${upper ? 'at least' : 'at most'} ${levels[i]}** tomorrow?`,
      tables: [table(['Number', 'Days'], levels.map((n, j) => [String(n), String(within[j])]))],
      hints: [`“${upper ? 'At least' : 'At most'}” includes ${levels[i]} itself.`, 'Add the days that fit and divide by all days.'],
      working: [
        { title: 'Days that fit', text: (upper ? within.slice(i) : within.slice(0, i + 1)).join(' + ') + ` = ${tidy(answer * days)}` },
        { title: 'Probability', text: `${tidy(answer * days)} ÷ ${days} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `The share of past days serves as the probability: ${toDecimals(answer, 2)}.`,
      answer,
      errors: [
        err(upper ? p(i + 1, 5) : p(0, i), `Left out the days with exactly ${levels[i]}.`, `“${upper ? 'At least' : 'At most'} ${levels[i]}” includes them.`, true),
        err(p(i, i + 1), `Counted only the days with exactly ${levels[i]}.`, `All ${upper ? 'higher' : 'lower'} numbers fit as well.`),
        err(upper ? p(0, i + 1) : p(i, 5), 'Added from the wrong end of the table.', `The question asks for ${upper ? 'high' : 'low'} numbers.`),
        err(upper ? p(0, i) : p(i + 1, 5), 'Gave the probability of the opposite.', 'Take it from 1 to get the answer.'),
      ],
    };
  },
  check(q) {
    const [, word, n] = /\*\*at (least|most) (\d+)\*\*/.exec(q.prompt.text) ?? [];
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [Number(r[0]), Number(r[1])] as const);
    const fits = rows.filter(([v]) => (word === 'least' ? v >= Number(n) : v <= Number(n)));
    return sum(fits.map((r) => r[1])) / sum(rows.map((r) => r[1]));
  },
});

/** Two doubts that do not influence each other: how many are sold, and what each brings. */
interface Doubts { firm: string; units: number[]; pu: number[]; each: number[]; pe: number[] }
function doubts(rng: Rng): Doubts {
  const step = rng.pick([1000, 2000]);
  const low = step * rng.int(3, 6);
  const mid = rng.step(30, 60, 5);
  const gap = rng.pick([5, 10]);
  return { firm: pickFirm(rng), units: [low, low + 2 * step, low + 4 * step], pu: pickThree(rng), each: [mid - gap, mid, mid + gap], pe: pickThree(rng) };
}
const doubtTables = (d: Doubts) => [
  { ...table(['Units sold', 'Probability'], d.units.map((u, i) => [count(u), prob(at(d.pu, i))])), caption: 'Sales of the year' },
  { ...table(['Contribution for each unit', 'Probability'], d.each.map((u, i) => [rupees(u), prob(at(d.pe, i))])), caption: 'Contribution' },
];
const readDoubts = (q: { prompt: { tables?: { rows: string[][] }[] } }) => {
  const col = (i: number, j: number) => (q.prompt.tables?.[i]?.rows ?? []).map((r) => Number((r[j] ?? '').replace(/[₹,\s]/g, '')));
  return { units: col(0, 0), pu: col(0, 1), each: col(1, 0), pe: col(1, 1) };
};
const APART = 'The number sold and the contribution for each unit do not influence each other.';

const covered = figureTemplate({
  id: 'C51.chance-of-covering-the-fixed-cost',
  conceptId: 'c1',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const d = doubts(rng);
    const cells = d.units.flatMap((u, i) => d.each.map((e, j) => ({ u, e, c: u * e, p: tidy(100 * at(d.pu, i) * at(d.pe, j)) }))).sort((a, b) => b.c - a.c);
    const take = rng.int(3, 6);
    const fixed = Math.round((cells[take - 1]!.c + cells[take]!.c) / 2 / 5000) * 5000;
    if (fixed >= cells[take - 1]!.c || fixed <= cells[take]!.c) return null;
    const good = cells.slice(0, take);
    const answer = tidy(sum(good.map((c) => c.p)));
    const mean = weigh(d.each, d.pe);
    const byMean = tidy(100 * sum(d.units.map((u, i) => (u * mean > fixed ? at(d.pu, i) : 0))));
    const usual = at(d.each, peak(d.pe) < 0 ? 1 : peak(d.pe));
    const byUsual = tidy(100 * sum(d.units.map((u, i) => (u * usual > fixed ? at(d.pu, i) : 0))));
    return {
      text: `${d.firm} brings out a new product with a fixed cost of ${rupees(fixed)} a year. Sales and contribution are open. What is the probability that the product makes a profit?`,
      tables: doubtTables(d),
      conventions: [APART],
      hints: ['There are nine pairs. Which of them bring more than the fixed cost?', 'Multiply the two probabilities of each such pair, then add.'],
      working: [
        { title: 'Pairs that bring a profit', text: good.map((c) => `${count(c.u)} × ${rupees(c.e)} = ${rupees(c.c)}`).join('; ') },
        { title: 'Their probabilities', text: `${good.map((c) => `${c.p}%`).join(' + ')} = ${answer}%` },
      ],
      explanation: `${good.length} of the nine pairs bring more than ${rupees(fixed)}. Together they have a probability of ${answer}%.`,
      answer,
      errors: [
        err(tidy(100 - answer), 'Gave the probability of a loss.', 'The question asks for a profit.', true),
        err(byMean, 'Worked with the average contribution for each unit.', 'Each pair has its own result and its own probability.'),
        err(byUsual, 'Worked with the most likely contribution only.', 'The other two can come as well.'),
        err(tidy(answer - good.at(-1)!.p), 'Overlooked one of the pairs.', `${count(good.at(-1)!.u)} × ${rupees(good.at(-1)!.e)} also covers the fixed cost.`),
        err(tidy(answer + cells[take]!.p), 'Counted one pair too many.', `${count(cells[take]!.u)} × ${rupees(cells[take]!.e)} does not cover the fixed cost.`),
      ],
    };
  },
  check(q) {
    const { units, pu, each, pe } = readDoubts(q);
    const fixed = grab(q, /fixed cost of ₹ ([\d,]+)/);
    let p = 0;
    units.forEach((u, i) => each.forEach((e, j) => { if (u * e > fixed) p += at(pu, i) * at(pe, j) * 100; }));
    return p;
  },
});

/** Two events that may come together. `joint`: the chance of both is given, because the two hang together. */
const OVERLAPS = [
  { joint: true, text: (a: string, b: string, j: string) => `At a stall, a customer takes tea with a probability of ${a} and a cake with a probability of ${b}. The probability that a customer takes both is ${j}.`, ask: 'a customer takes tea, a cake or both', none: 'a customer takes neither' },
  { joint: true, text: (a: string, b: string, j: string) => `A car that comes to a garage needs new tyres with a probability of ${a} and a new battery with a probability of ${b}. It needs both with a probability of ${j}.`, ask: 'a car needs tyres, a battery or both', none: 'a car needs neither' },
  { joint: true, text: (a: string, b: string, j: string) => `A visitor to a museum buys a guidebook with a probability of ${a} and a poster with a probability of ${b}. The probability that a visitor buys both is ${j}.`, ask: 'a visitor buys a guidebook, a poster or both', none: 'a visitor buys neither' },
  { joint: false, text: (a: string, b: string) => `A builder waits for steel and for glass from two firms that have nothing to do with each other. The steel will be late with a probability of ${a}, the glass with a probability of ${b}.`, ask: 'at least one of the two deliveries is late', none: 'neither is late' },
  { joint: false, text: (a: string, b: string) => `A dairy has two filling lines that work independently. On any day the first stops with a probability of ${a}, the second with a probability of ${b}.`, ask: 'at least one of the two lines stops', none: 'neither stops' },
  { joint: false, text: (a: string, b: string) => `A road builder has made bids for two contracts that do not influence each other. The first will be won with a probability of ${a}, the second with a probability of ${b}.`, ask: 'at least one of the two contracts is won', none: 'neither is won' },
] as const;
const either = figureTemplate({
  id: 'C51.chance-of-one-event-or-the-other',
  conceptId: 'c1',
  difficulty: 'medium',
  format: CHANCE,
  build(rng) {
    const s = rng.pick(OVERLAPS);
    const [a, b] = [rng.int(2, 6) / 10, rng.int(2, 6) / 10];
    const product = tidy(a * b);
    const both = s.joint ? rng.step(5, 100 * Math.min(a, b) - 5, 5) / 100 : product;
    if (a === b || a + b > 0.95 || (s.joint && Math.abs(both - product) < 0.02)) return null;
    const answer = tidy(a + b - both);
    return {
      text: `${s.text(prob(a), prob(b), prob(both))} What is the probability that ${s.ask}?`,
      hints: ['Add the two probabilities. Which cases have you now counted twice?', s.joint ? 'Take the chance of both off once.' : 'The two are independent, so the chance of both is a product. Take it off once.'],
      working: [
        ...(s.joint ? [] : [{ title: 'Both', text: `${prob(a)} × ${prob(b)} = ${prob(both)}` }]),
        { title: 'One, the other or both', text: `${prob(a)} + ${prob(b)} − ${prob(both)} = ${toDecimals(answer, 2)}` },
        { title: 'Check', text: `Neither of them: 1 − ${toDecimals(answer, 2)} = ${toDecimals(tidy(1 - answer), 2)}` },
      ],
      explanation: `The two can come together, so the sum of ${prob(a)} and ${prob(b)} counts such cases twice. Taking ${prob(both)} off once gives ${toDecimals(answer, 2)}.`,
      answer,
      errors: [
        err(tidy(a + b), 'Added the two probabilities and stopped.', 'This is right only for events that cannot come together. Here the cases of both are counted twice.', true),
        err(tidy(1 - both), 'Took the chance of both from 1.', 'This is the chance that not both come. It also contains the cases of neither.'),
        err(both, 'Gave the probability of both together.', 'One of the two is enough here.'),
        err(tidy(a + b - 2 * both), 'Took the chance of both off twice.', 'This leaves the cases of exactly one. The cases of both fit the question as well.'),
        err(tidy(1 - answer), 'Gave the probability of the opposite.', `This is the chance that ${s.none}.`),
        ...(s.joint ? [err(tidy(a + b - product), 'Multiplied the two to find the chance of both.', `That holds only for independent events. Here the chance of both is given as ${prob(both)}.`)] : []),
      ],
    };
  },
  check(q) {
    const [a = NaN, b = NaN, j] = [...q.prompt.text.matchAll(/0\.\d+/g)].map((m) => Number(m[0]));
    return j === undefined ? 1 - (1 - a) * (1 - b) : a + (b - j);
  },
});

// ---------------------------------------------------------------- c2

const VENTURES = [
  { who: 'A boat club', act: 'wants to hold a regatta', events: ['Rain', 'Clouds', 'Sunshine'] },
  { who: 'A music society', act: 'plans a concert in the park', events: ['Few visitors', 'Usual visitors', 'Many visitors'] },
  { who: 'A mango exporter', act: 'may send a shipload abroad', events: ['Low price', 'Fair price', 'High price'] },
  { who: 'A film maker', act: 'may bring out a short film', events: ['Poor reviews', 'Mixed reviews', 'Good reviews'] },
  { who: 'A builder', act: 'may bid for a bridge', events: ['Hard rock', 'Mixed ground', 'Firm soil'] },
  { who: 'A seed company', act: 'may sell a new kind of rice', events: ['Weak harvest', 'Usual harvest', 'Rich harvest'] },
] as const;
const single = figureTemplate({
  id: 'C51.expected-profit-of-one-venture',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const v = rng.pick(VENTURES);
    const p = pickThree(rng);
    const xs = [-rng.step(10, 60, 10), rng.step(20, 60, 10), rng.step(80, 160, 10)].map((x) => x * 1000);
    const answer = weigh(xs, p);
    const top = peak(p);
    return {
      text: `${v.who} ${v.act}. What is the expected profit?`,
      tables: [table(['Event', 'Probability', 'Profit'], v.events.map((e, i) => [e, prob(at(p, i)), cash(at(xs, i))]))],
      conventions: [LOSS_NOTE],
      hints: ['Multiply each result by its probability and add. A loss is taken off.'],
      working: xs.map((x, i) => ({ title: v.events[i] as string, text: `${prob(at(p, i))} × ${x < 0 ? `(${cash(x)})` : cash(x)} = ${cash(tidy(x * at(p, i)))}` })),
      explanation: `The expected profit is ${rupees(answer)}. It is an average over many such ventures: this one will bring one of the three results.`,
      answer,
      errors: whole([
        err(tidy(sum(xs) / 3), 'Took the plain average of the three results.', 'The events are not equally likely, so weigh each result by its probability.', true),
        err(weigh(xs.map(Math.abs), p), 'Added the loss as if it were a profit.', 'The minus sign means that this part is taken off.'),
        err(top < 0 ? 0 : at(xs, top), 'Took the result of the most likely event.', 'The other events can come too, and count with their probabilities.'),
        err(weigh([0, at(xs, 1), at(xs, 2)], p), 'Left out the loss.', 'It has a probability as well, and lowers the average.'),
      ]).map((e, i, all) => (i === 0 && !all.some((o) => o.key) ? { ...e, key: true as const } : e)),
    };
  },
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]) * readCash(r[2]))),
});

/** A payoff table with probabilities whose best choice is clear. */
function riskCase(rng: Rng): { s: Setting; t: number[][]; p: number[]; ev: number[]; right: number } | null {
  const s = rng.pick(SETTINGS);
  const t = drawPayoffs(rng, s.rising);
  const p = pickThree(rng);
  const ev = expected(t, p).map(tidy);
  const right = winner(ev);
  if (right < 0 || ev.some((x, i) => i !== right && at(ev, right) - x < 2)) return null;
  return { s, t, p, ev, right };
}

const choice = computedTextTemplate({
  id: 'C51.choice-with-the-highest-expected-profit',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    // Whoever looks at the most likely event only must not reach the answer, and in half of the cases neither does a plain average.
    const strict = rng.bool();
    const drawn = Array.from({ length: 60 }, () => riskCase(rng)).flatMap((c) => (c ? [{ ...c, even: winner(averages(c.t)), top: peak(c.p) < 0 ? -1 : winner(c.t.map((r) => at(r, peak(c.p)))) }] : []))
      .find((c) => c.top >= 0 && c.top !== c.right && !(strict && (c.even < 0 || c.even === c.right)));
    if (!drawn) return null;
    const { s, t, p, ev, right, even, top } = drawn;
    const [hi, lo] = [winner(best(t)), winner(worst(t))];
    const reasons = [
      { i: even, m: 'Compared plain averages.', w: 'The events are not equally likely here.' },
      { i: top, m: 'Looked at the most likely event only.', w: 'The other events count too, each with its probability.' },
      { i: hi, m: 'Chose the highest profit of the table.', w: 'It counts only with the probability of its event.' },
      { i: lo, m: 'Chose the best of the worst profits.', w: 'That is a rule for cases without probabilities.' },
    ].filter((r) => r.i >= 0 && r.i !== right);
    if (reasons.length === 0) return null;
    const key = at(reasons, 0).i;
    return {
      text: `${s.who} ${s.must}. The probabilities of the events are known. Which choice has the highest expected profit?`,
      tables: [riskTable(s, t, p, PROFITS)],
      conventions: [LOSS_NOTE],
      hints: ['Work along each row: result × probability, then add.'],
      working: s.acts.map((a, i) => ({ title: a, text: `${terms(at(t, i), p)} = ${show(at(ev, i))}` })),
      explanation: `The highest expected profit, ₹ ${at(ev, right)} thousand, is that of ${s.acts[right]}.`,
      correct: at(s.acts, right),
      errors: s.acts.flatMap((a, i): CommonError<string>[] => {
        if (i === right) return [];
        const r = reasons.find((o) => o.i === i);
        return [err(a, r?.m ?? 'Made a slip in the products.', `${r ? `${r.w} ` : ''}The expected profit is ${show(at(ev, i))}.`, i === key ? true : undefined)];
      }),
    };
  },
  check(q) {
    const { acts, t, p } = riskGrid(q);
    const v = t.map((r) => sum(r.map((x, j) => x * at(p, j))));
    return at(acts, v.indexOf(Math.max(...v)));
  },
});

const leastCost = computedTextTemplate({
  id: 'C51.choice-with-the-lowest-expected-cost',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const s = rng.pick(COST_SETTINGS);
    const drawn = Array.from({ length: 60 }, () => {
      const [t, p] = [drawCosts(rng, s.rising), pickThree(rng)];
      const ev = expected(t, p).map(tidy);
      return { t, p, ev, right: winner(ev.map((x) => -x)), dear: winner(ev), top: peak(p) < 0 ? -1 : winner(t.map((r) => -at(r, peak(p)))), low: winner(t.map((r) => -Math.min(...r))), safe: winner(t.map((r) => -Math.max(...r))) };
    }).find((c) => ![c.right, c.dear, c.top].includes(-1) && c.top !== c.right && c.ev.every((x, i) => i === c.right || x - at(c.ev, c.right) >= 2));
    if (!drawn) return null;
    const { t, p, ev, right, dear, top, low, safe } = drawn;
    const reasons = [
      { i: top, m: 'Looked at the most likely event only.', w: 'The other events count too, each with its probability.' },
      { i: dear, m: 'Took the highest expected figure, as for profits.', w: 'With costs the lowest expected value is best.' },
      { i: low, m: 'Chose the lowest cost of the table.', w: 'It counts only with the probability of its event.' },
      { i: safe, m: 'Chose the smallest of the greatest costs.', w: 'That is the careful rule for cases without probabilities.' },
    ];
    return {
      text: `${s.who} ${s.must}. The table shows what each choice would **cost**, and the probabilities of the events. Income is the same in all cases. Which choice is best by expected value?`,
      tables: [riskTable(s, t, p, COSTS)],
      hints: ['Work along each row: cost × probability, then add.', 'The figures are costs. Is a high or a low expected value wanted?'],
      working: s.acts.map((a, i) => ({ title: a, text: `${terms(at(t, i), p)} = ${at(ev, i)}` })),
      explanation: `The lowest expected cost, ₹ ${at(ev, right)} thousand, is that of ${s.acts[right]}. As income is the same in all cases, the lowest cost also leaves the highest profit.`,
      correct: at(s.acts, right),
      errors: s.acts.flatMap((a, i): CommonError<string>[] => {
        if (i === right) return [];
        const r = reasons.find((o) => o.i === i);
        return [err(a, r?.m ?? 'Made a slip in the products.', `${r ? `${r.w} ` : ''}The expected cost is ${at(ev, i)}.`, i === top ? true : undefined)];
      }),
    };
  },
  check(q) {
    const { acts, t, p } = riskGrid(q);
    const v = t.map((r) => sum(r.map((x, j) => x * at(p, j))));
    return at(acts, v.indexOf(Math.min(...v)));
  },
});

const budget = figureTemplate({
  id: 'C51.expected-profit-with-two-doubts',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = doubts(rng);
    const [eu, ec] = [weigh(d.units, d.pu), weigh(d.each, d.pe)];
    const fixed = Math.round((eu * ec * rng.pick([0.4, 0.5, 0.6])) / 10_000) * 10_000;
    const [a, b] = [peak(d.pu), peak(d.pe)];
    if (a < 0 || b < 0) return null;
    const answer = tidy(eu * ec - fixed);
    return {
      text: `The sales and the contribution of a new product of ${d.firm} are both open. The fixed cost is ${rupees(fixed)} a year. What is the expected profit of the year?`,
      tables: doubtTables(d),
      conventions: [APART],
      hints: ['Find the expected number sold and the expected contribution for each unit.', 'As the two do not influence each other, their expected values may be multiplied.'],
      working: [
        { title: 'Expected sales', text: `${d.units.map((u, i) => `${prob(at(d.pu, i))} × ${count(u)}`).join(' + ')} = ${count(eu)} units` },
        { title: 'Expected contribution for each unit', text: `${d.each.map((u, i) => `${prob(at(d.pe, i))} × ${rupees(u)}`).join(' + ')} = ₹ ${ec}` },
        { title: 'Expected profit', text: `${count(eu)} × ₹ ${ec} − ${rupees(fixed)} = ${rupees(answer)}` },
      ],
      explanation: `${count(eu)} units at ₹ ${ec} bring ${rupees(tidy(eu * ec))} on average. Less the fixed cost, ${rupees(answer)} is left.`,
      answer,
      errors: whole([
        err(at(d.units, a) * at(d.each, b) - fixed, 'Combined the most likely sales with the most likely contribution.', 'That is the most likely single result, not the average of all.', true),
        err(at(d.units, 1) * at(d.each, 1) - fixed, 'Took the plain average of each column.', 'The probabilities differ, so they must be used.'),
        err(tidy(eu * at(d.each, b) - fixed), 'Weighed the sales but not the contribution.', 'Both are open, so both need an expected value.'),
        err(tidy(at(d.units, a) * ec - fixed), 'Weighed the contribution but not the sales.', 'Both are open, so both need an expected value.'),
        err(tidy(eu * ec), 'Left out the fixed cost.', 'It is due whatever is sold.'),
      ]).map((e, i, all) => (i === 0 && !all.some((o) => o.key) ? { ...e, key: true as const } : e)),
    };
  },
  check(q) {
    // Cell by cell over all nine pairs.
    const { units, pu, each, pe } = readDoubts(q);
    const fixed = grab(q, /fixed cost is ₹ ([\d,]+)/);
    return sum(units.flatMap((u, i) => each.map((e, j) => at(pu, i) * at(pe, j) * (u * e - fixed))));
  },
});

// ---------------------------------------------------------------- c3

const missed = figureTemplate({
  id: 'C51.expected-regret-of-one-choice',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = riskCase(rng);
    if (!c) return null;
    const { s, t, p, ev, right } = c;
    const i = rng.int(0, 3);
    const row = at(regrets(t), i);
    const answer = weigh(row, p) * 1000;
    const top = t[0]!.map((_, j) => Math.max(...t.map((r) => at(r, j))));
    return {
      text: `${s.who} ${s.must}. What is the expected regret (expected opportunity loss) of **${s.acts[i]}**?`,
      tables: [riskTable(s, t, p, PROFITS)],
      conventions: [LOSS_NOTE],
      hints: ['First the regret in each event: the best profit of the column less the profit of this choice.', 'Then weigh the three regrets by the probabilities.'],
      working: [
        { title: 'Regrets', text: at(t, i).map((x, j) => `${at(top, j)} − ${part(x)} = ${at(row, j)}`).join('; ') },
        { title: 'Weighed', text: `${terms(row, p)} = ${weigh(row, p)}` },
        { title: 'In rupees', text: rupees(answer) },
      ],
      explanation: `On average, the profit from ${s.acts[i]} is ${rupees(answer)} below what the best choice for each event would have brought.`,
      answer,
      errors: whole([
        err(tidy(sum(row) / 3) * 1000, 'Took the plain average of the regrets.', 'Each regret counts with the probability of its event.', true),
        err(Math.max(...row) * 1000, 'Gave the greatest regret.', 'That is what the minimax regret rule uses. Here the average is asked for.'),
        err(Math.abs(at(ev, i)) * 1000, 'Gave the expected profit of the choice.', 'The question asks for what is missed on average.'),
        err(weigh(at(t, i).map((x) => Math.max(...t.flat()) - x), p) * 1000, 'Compared every profit with the highest one of the table.', 'Compare only within the same event.'),
        err(tidy(at(ev, right) - at(ev, i)) * 1000, 'Compared its expected profit with the highest expected profit.', 'Even the choice with the highest expected profit misses something in some events.'),
      ]).map((e, k, all) => (k === 0 && !all.some((o) => o.key) ? { ...e, key: true as const } : e)),
    };
  },
  check(q) {
    const { acts, t, p } = riskGrid(q);
    const row = at(t, acts.indexOf(/of \*\*(.+?)\*\*\?/.exec(q.prompt.text)?.[1] ?? ''));
    // Average of the column tops less the average of the row.
    return 1000 * (sum(p.map((w, j) => w * Math.max(...t.map((r) => at(r, j))))) - sum(row.map((x, j) => x * at(p, j))));
  },
});

const back = figureTemplate({
  id: 'C51.expected-profit-from-a-regret-table',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = riskCase(rng);
    if (!c) return null;
    const { s, t, p, ev, right } = c;
    const r = regrets(t);
    const top = t[0]!.map((_, j) => Math.max(...t.map((o) => at(o, j))));
    const el = r.map((x) => weigh(x, p));
    const perfect = weigh(top, p);
    const answer = at(ev, right) * 1000;
    if (answer <= 0) return null;
    const shown = { ...s, acts: [...s.acts, 'Highest profit possible'] as unknown as Setting['acts'] };
    return {
      text: `${s.who} ${s.must}. The table shows the **regret** of each choice, and below it the highest profit that is possible in each event. What is the expected profit of the choice with the smallest expected regret?`,
      tables: [riskTable(shown, [...r, top], p, 'Regrets, and highest profit (₹ thousand)')],
      hints: ['Weigh the regrets of each row and find the smallest result.', 'Expected profit = average of the highest profits − expected regret.'],
      working: [
        { title: 'Expected regrets', text: s.acts.map((a, i) => `${a} ${at(el, i)}`).join('; ') },
        { title: 'Average of the highest profits', text: `${terms(top, p)} = ${perfect}` },
        { title: 'Expected profit', text: `${perfect} − ${at(el, right)} = ${at(ev, right)}, that is ${rupees(answer)}` },
      ],
      explanation: `With ${s.acts[right]}, least is missed on average. The smallest expected regret and the highest expected profit always belong to the same choice.`,
      answer,
      errors: whole([
        err(perfect * 1000, 'Stopped at the average of the highest profits.', 'That could be earned only if every event were known in advance.', true),
        err(at(el, right) * 1000, 'Gave the smallest expected regret itself.', 'That is what is missed on average, not what is earned.'),
        err(tidy(perfect + at(el, right)) * 1000, 'Added the regret.', 'Regret is what is missing from the highest profit.'),
        err(tidy(perfect - Math.max(...el)) * 1000, 'Used the greatest expected regret.', 'The question is about the choice with the smallest.'),
        err(tidy(sum(top) / 3 - at(el, right)) * 1000, 'Took the plain average of the highest profits.', 'They count with the probabilities too.'),
      ]),
    };
  },
  check(q) {
    const { t, p } = riskGrid(q);
    const [top, r] = [t.at(-1) as number[], t.slice(0, -1)];
    return 1000 * Math.max(...r.map((row) => sum(row.map((x, j) => at(p, j) * (at(top, j) - x)))));
  },
});

// ---------------------------------------------------------------- c4

const PAIRS = [[0.3, 0.7], [0.4, 0.6], [0.6, 0.4], [0.7, 0.3], [0.8, 0.2], [0.2, 0.8]] as const;
const TWO = [
  { who: 'A tent maker', acts: ['Rain covers', 'Sun shades'], events: ['Wet summer', 'Dry summer'] },
  { who: 'A tour guide', acts: ['Museum tours', 'Lake tours'], events: ['Rainy season', 'Fine season'] },
  { who: 'A dealer in fabrics', acts: ['Wool', 'Cotton'], events: ['Cold winter', 'Mild winter'] },
  { who: 'A farm shop', acts: ['Ginger', 'Melons'], events: ['Cool spring', 'Hot spring'] },
  { who: 'A sports club', acts: ['Table tennis week', 'Cricket week'], events: ['Rain', 'Sunshine'] },
] as const;
const perfect = figureTemplate({
  id: 'C51.average-profit-if-the-event-were-known',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(TWO);
    const p = [...rng.pick(PAIRS)];
    const t = [[rng.step(60, 120, 10), rng.step(10, 40, 10)], [rng.step(10, 40, 10), rng.step(60, 120, 10)]].map((r) => r.map((x) => x * 1000));
    const top = [at(t[0]!, 0), at(t[1]!, 1)];
    const answer = weigh(top, p);
    const ev = expected(t, p).map(tidy);
    return {
      text: `${s.who} must choose one of two lines. Suppose that a perfect forecast named the event **before** each choice. What would the profit be on average?`,
      tables: [table(['Choice', ...s.events.map((e, i) => `${e} (probability ${prob(at(p, i))})`)], s.acts.map((a, i) => [a, ...at(t, i).map(rupees)]))],
      hints: ['Which line would be chosen for each event?', 'Weigh these two profits by the probabilities.'],
      working: [
        { title: 'Best choice for each event', text: s.events.map((e, j) => `${e}: ${s.acts[j]}, ${rupees(at(top, j))}`).join('; ') },
        { title: 'Average', text: `${prob(p[0]!)} × ${rupees(top[0]!)} + ${prob(p[1]!)} × ${rupees(top[1]!)} = ${rupees(answer)}` },
      ],
      explanation: `With perfect information the average profit would be ${rupees(answer)}. The forecast does not change how often each event comes, only the choice.`,
      answer,
      errors: whole([
        err(Math.max(...ev), 'Gave the highest expected profit without a forecast.', 'With the forecast the choice can differ from event to event.', true),
        err(sum(top) / 2, 'Took the plain average of the two best profits.', 'The events keep their probabilities.'),
        err(tidy(answer - Math.max(...ev)), 'Gave the value of the forecast.', 'That is the gain over the best choice without it. The question asks for the average profit itself.'),
        err(Math.max(...top), 'Took the highest profit of the table.', 'It can be earned only when its event comes.'),
        err(Math.min(...ev), 'Gave the expected profit of the weaker line.', 'With a forecast nobody would keep to one line.'),
      ]),
    };
  },
  check(q) {
    const p = (q.prompt.tables?.[0]?.head ?? []).slice(1).map((h) => Number(/probability ([\d.]+)/.exec(h)?.[1]));
    const t = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(readCash));
    return sum(p.map((w, j) => w * Math.max(...t.map((r) => at(r, j)))));
  },
});

const value = figureTemplate({
  id: 'C51.value-of-perfect-information',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = riskCase(rng);
    if (!c) return null;
    const { s, t, p, ev, right } = c;
    const top = t[0]!.map((_, j) => Math.max(...t.map((r) => at(r, j))));
    const all = tidy(withPerfectInformation(t, p));
    const answer = tidy(evpi(t, p)) * 1000;
    if (answer < 4000) return null;
    const sorted = [...ev].sort((a, b) => b - a);
    return {
      text: `${s.who} ${s.must}. How much is a perfect forecast of the event worth at most?`,
      tables: [riskTable(s, t, p, PROFITS)],
      conventions: [LOSS_NOTE, 'Decisions are made by expected profit.'],
      hints: ['What would be earned on average if the event were always known first?', 'Compare this with the highest expected profit without a forecast.'],
      working: [
        { title: 'With a perfect forecast', text: `${terms(top, p)} = ${all}` },
        { title: 'Without it', text: `${s.acts.map((a, i) => `${a} ${show(at(ev, i))}`).join('; ')}. Highest: ${at(ev, right)}` },
        { title: 'Value', text: `${all} − ${at(ev, right)} = ${tidy(answer / 1000)}, that is ${rupees(answer)}` },
      ],
      explanation: `The forecast lifts the average profit from ₹ ${at(ev, right)} thousand to ₹ ${all} thousand. Nobody should pay more than ${rupees(answer)} for it.`,
      answer,
      errors: whole([
        err(all * 1000, 'Gave the average profit with the forecast.', 'A part of it can be earned without any forecast.', true),
        err(at(ev, right) * 1000, 'Gave the highest expected profit without a forecast.', 'The value is what the forecast adds to it.'),
        err(tidy(all - at(sorted, 1)) * 1000, 'Compared with the second best choice.', 'Without a forecast the best choice would be taken.'),
        err(tidy(Math.max(...t.flat()) - at(ev, right)) * 1000, 'Took the highest profit of the table as the result with a forecast.', 'A forecast tells which event comes. It does not make the best one come.'),
        err(tidy(at(sorted, 0) - at(sorted, 1)) * 1000, 'Took the gap between the two highest expected profits.', 'No forecast is needed to choose between those two.'),
      ]),
    };
  },
  check(q) {
    // The smallest expected regret.
    const { t, p } = riskGrid(q);
    const top = p.map((_, j) => Math.max(...t.map((r) => at(r, j))));
    return 1000 * Math.min(...t.map((r) => sum(r.map((x, j) => at(p, j) * (at(top, j) - x)))));
  },
});

// ---------------------------------------------------------------- c5

const story = (x: ReturnType<typeof stockCase>) =>
  `${x.goods.who} buys ${x.goods.many} at ${rupees(x.cost)} each every morning and sells them at ${rupees(x.price)}. What is left over in the evening goes for ${rupees(x.salvage)} each.`;

const knowing = figureTemplate({
  id: 'C51.worth-of-knowing-the-demand',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const x = stockCase(rng, 3);
    const ev = expected(x.t, x.p).map(tidy);
    const right = winner(ev);
    if (right < 0) return null;
    const mean = weigh(x.d, x.p);
    const all = tidy(mean * x.gain);
    const answer = tidy(all - at(ev, right));
    return {
      text: `${story(x)} The same number is bought every day. How much a day would it be worth to know each day’s demand before buying?`,
      tables: [demandTable(x, 'Demand of the day')],
      conventions: ['Only one of these numbers is asked for, and the seller chooses by expected profit. A sale that is lost costs nothing more than its profit.'],
      hints: ['If the demand were known, exactly that number would be bought.', 'Without it, compare the expected profits of the three orders.'],
      working: [
        { title: 'Demand known', text: `Expected demand ${mean} × ${rupees(x.gain)} = ${rupees(all)}` },
        ...x.d.map((n, i) => ({ title: `${n} bought`, text: `${x.d.map((_, j) => `${prob(at(x.p, j))} × ${part(at(at(x.t, i), j))}`).join(' + ')} = ${cash(at(ev, i))}` })),
        { title: 'Worth of knowing', text: `${rupees(all)} − ${rupees(at(ev, right))} = ${rupees(answer)}` },
      ],
      explanation: `Buying ${at(x.d, right)} is best without knowledge and brings ${rupees(at(ev, right))} a day on average. Knowing the demand adds ${rupees(answer)}.`,
      answer,
      errors: whole([
        err(all, 'Gave the whole average profit with known demand.', 'Most of it is earned without knowing the demand.', true),
        err(at(ev, right), 'Gave the highest expected profit without knowledge.', 'The question asks what the knowledge adds.'),
        ...[0, 1, 2].filter((i) => i !== right).map((i) => err(tidy(all - at(ev, i)), `Compared with an order of ${at(x.d, i)}.`, `Without knowledge ${at(x.d, right)} would be bought, as that is best.`)),
        err(tidy(weigh(x.d.map((n) => Math.max(0, n - at(x.d, right))), x.p) * x.gain), 'Counted only the sales that are lost.', 'Goods left over on slow days are saved as well.'),
      ]),
    };
  },
  check(q) {
    // Smallest average miss: too few costs the profit, too many costs the loss on what is left.
    const { c, p, s, d, w } = readStock(q);
    return Math.min(...d.map((b) => sum(d.map((n, j) => at(w, j) * (n > b ? (n - b) * (p - c) : (b - n) * (c - s))))));
  },
});

const order = computedTextTemplate({
  id: 'C51.daily-order-with-the-best-average',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const x = stockCase(rng, 4);
    const ev = expected(x.t, x.p).map(tidy);
    const right = winner(ev);
    const mode = peak(x.p);
    if (right < 0 || mode < 0 || mode === right) return null;
    const mean = weigh(x.d, x.p);
    const near = x.d.map((n) => Math.abs(n - mean));
    const closest = winner(near.map((v) => -v));
    const name = (i: number) => `${at(x.d, i)} ${x.goods.many}`;
    const need = tidy((100 * x.over) / (x.gain + x.over));
    return {
      text: `${story(x)} The same number is bought every day. Which number gives the highest expected profit?`,
      tables: [demandTable(x, 'Demand of the day')],
      conventions: ['Only one of the four numbers can be bought. A sale that is lost costs nothing more than its profit.'],
      hints: ['Work out the profit on each piece sold and the loss on each piece left over.', 'Then find the expected profit of each order, or ask for each step upwards whether it is likely enough to be sold.'],
      working: [
        { title: 'Each piece', text: `Sold: ${rupees(x.gain)} profit. Left over: ${rupees(x.over)} loss.` },
        ...x.d.map((_, i) => ({ title: name(i), text: `${x.d.map((__, j) => `${prob(at(x.p, j))} × ${part(at(at(x.t, i), j))}`).join(' + ')} = ${cash(at(ev, i))}` })),
      ],
      explanation: `${name(right)} give ${cash(at(ev, right))} on average. More are worth buying only while the chance of selling them is above ${rupees(x.over)} ÷ ${rupees(x.gain + x.over)} = ${Math.round(need * 10) / 10}%.`,
      correct: name(right),
      errors: x.d.flatMap((_, i): CommonError<string>[] => {
        if (i === right) return [];
        const tail = `The expected profit is ${cash(at(ev, i))}.`;
        if (i === mode) return [err(name(i), 'Took the demand that comes most often.', `Profit on a sale and loss on a piece left over differ, and that shifts the best order. ${tail}`, true)];
        if (i === closest) return [err(name(i), 'Took the number nearest to the expected demand.', `The best order need not be the average demand. ${tail}`)];
        return [i === 3 ? err(name(i), 'Wanted never to lose a sale.', `Too much is left over on most days. ${tail}`) : i === 0 ? err(name(i), 'Wanted never to have anything left.', `Too many sales are lost. ${tail}`) : err(name(i), 'Made a slip in the expected values.', tail)];
      }),
    };
  },
  check(q) {
    // Climb step by step while the chance of selling the next lot is high enough.
    const { c, p, s, d, w } = readStock(q);
    let i = 0;
    while (i < d.length - 1 && sum(w.slice(i + 1)) * (p - c) > sum(w.slice(0, i + 1)) * (c - s)) i += 1;
    return `${d[i]} ${/buys (.+?) at ₹/.exec(q.prompt.text)?.[1]}`;
  },
});

const enough = figureTemplate({
  id: 'C51.chance-that-justifies-one-more',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const goods = stockCase(rng, 3).goods;
    const answer = rng.pick([20, 25, 30, 35, 40, 45, 55, 60, 65, 70, 75]);
    const span = rng.pick([20, 40, 60, 80, 100]);
    const over = (answer * span) / 100;
    const gain = span - over;
    const salvage = rng.pick([5, 10, 15, 20]);
    const cost = over + salvage;
    const price = cost + gain;
    if (!isWhole(over)) return null;
    const r = (x: number) => Math.round(x * 100) / 100;
    return {
      text: `${goods.who} pays ${rupees(cost)} for each ${goods.one} and sells it at ${rupees(price)}. A ${goods.one} left over in the evening brings ${rupees(salvage)}. How likely must the sale of one more ${goods.one} be at least, so that buying it does not lower the expected profit?`,
      hints: ['What is gained if it is sold, and what is lost if it is not?', 'At the limit, chance of a sale × gain = chance of no sale × loss.'],
      working: [
        { title: 'If it is sold', text: `${rupees(price)} − ${rupees(cost)} = ${rupees(gain)} profit` },
        { title: 'If it is left', text: `${rupees(cost)} − ${rupees(salvage)} = ${rupees(over)} loss` },
        { title: 'Limit', text: `${rupees(over)} ÷ (${rupees(gain)} + ${rupees(over)}) = ${answer}%` },
      ],
      explanation: `At ${answer}% the expected gain and the expected loss are equal. Every ${goods.one} that is more likely to be sold is worth buying.`,
      answer,
      errors: [
        err(100 - answer, 'Divided the profit by the sum, not the loss.', `A high loss on pieces left over calls for a high chance of a sale. The loss belongs on top.`, true),
        err(r((100 * cost) / price), 'Divided the cost by the price.', `That would be right if a ${goods.one} left over brought nothing.`),
        err(r((100 * gain) / price), 'Used the profit margin on the price.', 'The margin does not tell what is lost when nobody buys.'),
        err(r((100 * salvage) / cost), 'Compared what is left with the cost.', 'The profit on a sale must come in as well.'),
        err(r((100 * over) / price), 'Divided the loss by the price.', 'Divide by the profit and the loss together.'),
      ].filter((e) => e.value < 100),
    };
  },
  check(q) {
    const [c, p, s] = [grab(q, /pays ₹ (\d+)/), grab(q, /it at ₹ (\d+)/), grab(q, /brings ₹ (\d+)/)];
    // Break even: x p + (1 − x) s = c.
    return (100 * (c - s)) / (p - s);
  },
});

const sales = figureTemplate({
  id: 'C51.average-sales-with-a-limited-stock',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const x = stockCase(rng, 4);
    const i = rng.int(1, 2);
    const stock = at(x.d, i);
    const sold = x.d.map((n) => Math.min(n, stock));
    const answer = weigh(sold, x.p);
    const mean = weigh(x.d, x.p);
    return {
      text: `${x.goods.who} puts ${stock} ${x.goods.many} on sale every day. How many are **sold** each day on average?`,
      tables: [demandTable(x, 'Demand of the day')],
      hints: [`On a day when ${x.d.at(-1)} are asked for, how many can be sold?`],
      working: [
        { title: 'Sold at each demand', text: x.d.map((n, j) => `demand ${n}: ${at(sold, j)}`).join('; ') },
        { title: 'Average', text: `${sold.map((n, j) => `${prob(at(x.p, j))} × ${n}`).join(' + ')} = ${answer}` },
      ],
      explanation: `On average ${answer} are sold and ${tidy(stock - answer)} ${tidy(stock - answer) === 1 ? 'is' : 'are'} left over. Demand above ${stock} finds nothing more to buy.`,
      answer,
      errors: whole([
        err(mean, 'Gave the expected demand.', `Nobody can buy more than the ${stock} on sale.`, true),
        err(stock, 'Took the whole stock as sold.', `On some days fewer than ${stock} are asked for.`),
        err(tidy(stock - answer), 'Gave the average number left over.', 'The question asks for the number sold.'),
        err(tidy(sum(sold) / 4), 'Took the plain average of the numbers sold.', 'The four demands are not equally likely.'),
        err(weigh(x.d.map((n) => (n <= stock ? n : 0)), x.p), `Counted no sale at all when more than ${stock} were asked for.`, `On such days all ${stock} are sold.`),
        err(at(x.d, 0), 'Took the lowest demand.', 'More are asked for on most days.'),
      ]),
    };
  },
  check(q) {
    const stock = grab(q, /puts (\d+) /);
    return sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => Math.min(Number(r[0]), stock) * Number(r[1])));
  },
});

// ---------------------------------------------------------------- c6

const SHAPES = [
  { p: [0.2, 0.8], z: [-4, 1] }, { p: [0.8, 0.2], z: [-1, 4] }, { p: [0.1, 0.9], z: [-9, 1] }, { p: [0.9, 0.1], z: [-1, 9] },
  { p: [0.18, 0.64, 0.18], z: [-1, 0, 1] }, { p: [0.08, 0.84, 0.08], z: [-1, 0, 1] }, { p: [0.32, 0.36, 0.32], z: [-1, 0, 1] },
] as const;
const deviation = figureTemplate({
  id: 'C51.standard-deviation-of-a-profit',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(SHAPES);
    const three = s.p.length === 3;
    const mean = rng.step(1_00_000, 2_00_000, 10_000);
    const unit = three ? rng.pick([20_000, 30_000, 40_000, 50_000, 60_000]) : rng.pick(s.p.includes(0.1 as never) ? [4000, 5000, 6000, 8000] : [10_000, 15_000, 20_000]);
    const xs = s.z.map((z) => mean + z * unit);
    if (Math.min(...xs) <= 0) return null;
    const p = [...s.p];
    const r = spread(xs, p);
    const answer = Math.round(r.deviation);
    const gaps = xs.map((x) => Math.abs(x - mean));
    const names = three ? ['Weak market', 'Usual market', 'Strong market'] : ['Weak market', 'Strong market'];
    return {
      text: `${pickFirm(rng)} plans a new line. Its expected profit is ${rupees(mean)}. What is the standard deviation of the profit?`,
      tables: [table(['Event', 'Probability', 'Profit'], names.map((n, i) => [n, prob(at(p, i)), rupees(at(xs, i))]))],
      conventions: ['Standard deviation = square root of the average squared distance from the expected profit, weighed by the probabilities.'],
      hints: ['Find how far each profit lies from the expected profit.', 'Square the distances, weigh them by the probabilities, add, and take the root.'],
      working: [
        { title: 'Distances (₹ thousand)', text: xs.map((x) => show((x - mean) / 1000)).join('; ') },
        { title: 'Weighed squares', text: `${gaps.map((g, i) => `${prob(at(p, i))} × ${count(tidy((g / 1000) ** 2))}`).join(' + ')} = ${count(tidy(r.variance / 1e6))}` },
        { title: 'Root', text: `${tidy(answer / 1000)}, that is ${rupees(answer)}` },
      ],
      explanation: `The profit lies ${rupees(answer)} from its expected value in this measure. The larger the figure, the wider the results are spread.`,
      answer,
      errors: whole([
        err(weigh(gaps, p), 'Averaged the distances without squaring them.', 'That is the mean deviation. The standard deviation squares first and takes the root last.', true),
        err(Math.max(...xs) - Math.min(...xs), 'Took the range from the lowest to the highest profit.', 'The range takes no notice of the probabilities.'),
        err((Math.max(...xs) - Math.min(...xs)) / 2, 'Took half of the range.', 'That fits only two events that are equally likely.'),
        err(Math.max(...gaps), 'Took the greatest distance from the expected profit.', 'All distances count, each with its probability.'),
        err(tidy(weigh(gaps, p) / 2), 'Averaged only the distances on one side of the expected profit.', 'Results below and above it both count, and the distances are squared first.'),
        err(Math.min(...gaps.filter((g) => g > 0)), 'Took the smallest distance from the expected profit.', 'All distances count, each with its probability.'),
      ].filter((e, i, all) => all.findIndex((o) => o.value === e.value) === i)),
    };
  },
  check(q) {
    // Mean of the squares less the square of the mean.
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [Number(r[1]), readCash(r[2])] as const);
    const m = sum(rows.map(([p, x]) => p * x));
    return Math.sqrt(sum(rows.map(([p, x]) => p * x * x)) - m * m);
  },
});

const LINES = [['Lamps', 'Fans', 'Heaters', 'Pumps'], ['Jams', 'Pickles', 'Syrups', 'Chutneys'], ['Shirts', 'Scarves', 'Shawls', 'Jackets'], ['Desks', 'Shelves', 'Stools', 'Cupboards'], ['Drums', 'Flutes', 'Sitars', 'Bells']] as const;
const relative = computedTextTemplate({
  id: 'C51.least-risk-for-each-rupee-of-profit',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const names = rng.pick(LINES);
    const cv = rng.shuffle([rng.int(10, 14), rng.int(18, 22), rng.int(25, 30), rng.int(32, 40)]);
    const mean = cv.map(() => rng.step(50, 400, 50) * 1000);
    const sd = mean.map((m, i) => (m * at(cv, i)) / 100);
    const right = winner(cv.map((c) => -c));
    const [low, high] = [winner(sd.map((x) => -x)), winner(mean)];
    if (low < 0 || low === right || new Set(mean).size < 4) return null;
    return {
      text: `${pickFirm(rng)} can add one of four lines and has worked out the figures below. Which line carries the least risk **in relation to its expected profit**?`,
      tables: [table(['Line', 'Expected profit', 'Standard deviation'], names.map((n, i) => [n, rupees(at(mean, i)), rupees(at(sd, i))]))],
      hints: ['The lines differ in size. Divide the standard deviation by the expected profit.'],
      working: names.map((n, i) => ({ title: n, text: `${rupees(at(sd, i))} ÷ ${rupees(at(mean, i))} = ${at(cv, i)}%` })),
      explanation: `${names[right]} have the lowest coefficient of variation, ${at(cv, right)}%. A plain comparison of standard deviations would favour ${names[low]}.`,
      correct: at(names, right),
      errors: names.flatMap((n, i): CommonError<string>[] => {
        if (i === right) return [];
        const tail = `The coefficient of variation is ${at(cv, i)}%.`;
        if (i === low) return [err(n, 'Took the lowest standard deviation.', `Measured against its expected profit, the risk is higher than that of ${names[right]}. ${tail}`, true)];
        if (i === high) return [err(n, 'Took the highest expected profit.', `The question is about risk in relation to profit. ${tail}`)];
        return [err(n, 'Made a slip in dividing.', tail)];
      }),
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [r[0] as string, readCash(r[1]) / readCash(r[2])] as const);
    return rows.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  },
});

export const figureTemplates: Template[] = [records, covered, either, single, choice, leastCost, budget, missed, back, perfect, value, knowing, order, enough, sales, deviation, relative].map((t) => twoMarks(t as Template));
