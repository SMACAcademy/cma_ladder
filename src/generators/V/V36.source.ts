/** V36 templates: allocation (c1), selection and interaction (c2), market timing (c3), style (c4). */
import { activeShare, effects, effectsOf, forecastScore, timingGain, twoBetaReturn, wholeReturn, type Sector } from '@/engine/investment/attribution';
import { roundTo } from '@/engine/math/round';
import type { Table } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT_1, RUPEES, amounts, at, computedTextTemplate, dec, err, figures, grab, keyed, keyedWords, p2, patiently, percents, pickFund, readSigned, rupees, signedFigures, signedPct, sumOf, twoMarks } from './V25.shared';
import type { FigureFormat } from '../shared/objective';

const SIGNED_POINTS: FigureFormat = { dp: 2, signed: true, text: (n) => `${signedPct(n).replace('%', '')} points`, roundingNote: 'Points are rounded to two decimal places.' };
const CLASSES = [['Banks', 'Software', 'Power'], ['Food', 'Steel', 'Medicines'], ['Shares', 'Long bonds', 'Bills'], ['Large firms', 'Small firms', 'Bonds'], ['Cement', 'Cars', 'Telecom']] as const;
const HEAD = ['Class', 'Own weight', 'Own return', 'Benchmark weight', 'Benchmark return'];
const WAY = 'Allocation effect = (own weight − benchmark weight) × (benchmark return of the class − return of the whole benchmark).';
const w = (x: number) => dec(x / 100);
const neg = (x: number, dp = 1) => (x < 0 ? `(${signedPct(x, dp).replace('%', '')})` : dec(x, dp));

/** Three classes with weights that add up to 100 and returns that differ enough. */
function drawClasses(rng: Rng): { names: readonly string[]; xs: Sector[] } | null {
  const [n1, n2] = [rng.int(5, 11) * 5, rng.int(3, 7) * 5];
  const [o1, o2] = [n1 + rng.pick([-3, -2, 2, 3, 4]) * 5, n2 + rng.pick([-2, -1, 1, 2]) * 5];
  const [n3, o3] = [100 - n1 - n2, 100 - o1 - o2];
  if (n3 < 10 || o3 < 5 || o2 < 5 || o3 === n3) return null;
  const row = (own: number, norm: number): Sector => {
    const index = rng.int(-4, 20);
    return { own, norm, index, got: index + rng.pick([-3, -2, -1, 1, 2, 3, 4]) };
  };
  const xs = [row(o1, n1), row(o2, n2), row(o3, n3)];
  const r = xs.map((x) => x.index);
  return Math.max(...r) - Math.min(...r) < 6 || new Set(r).size < 3 ? null : { names: rng.shuffle([...rng.pick(CLASSES)]), xs };
}
const tableOf = (names: readonly string[], xs: readonly Sector[]): Table => ({ head: HEAD, rows: xs.map((x, i) => [at([...names], i), `${x.own}%`, signedPct(x.got, 0), `${x.norm}%`, signedPct(x.index, 0)]) });
const readClasses = (q: { prompt: { tables?: Table[] } }): (Sector & { name: string })[] =>
  (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0] ?? '', own: readSigned(r[1]), got: readSigned(r[2]), norm: readSigned(r[3]), index: readSigned(r[4]) }));

// ---------------------------------------------------------------- c1

const oneClass = signedFigures({
  id: 'V36.allocation-effect-of-one-class',
  conceptId: 'c1',
  difficulty: 'easy',
  format: SIGNED_POINTS,
  build(rng) {
    const name = rng.pick(['bank shares', 'software shares', 'power shares', 'shares of small firms', 'long bonds']);
    const norm = rng.int(3, 8) * 5;
    const own = norm + rng.pick([-3, -2, -1, 1, 2, 3]) * 5;
    const whole = rng.int(70, 140) / 10;
    const index = roundTo(whole + rng.pick([-1, 1]) * rng.int(20, 90) / 10, 1);
    if (own < 5) return null;
    const answer = ((own - norm) * (index - whole)) / 100;
    if (Math.abs(answer) < 0.12) return null;
    return {
      text: `A manager held ${own}% of a portfolio in ${name}. The benchmark holds ${norm}%. In the year ${name} made ${signedPct(index, 1)} in the benchmark, and the whole benchmark made ${dec(whole, 1)}%. What did this decision on the weight add to the lead over the benchmark?`,
      conventions: [WAY],
      hints: [`Did the manager hold too much or too little of them? And did ${name} do better or worse than the whole?`],
      working: [{ title: 'Allocation effect', text: `(${w(own)} − ${w(norm)}) × (${neg(index)} − ${dec(whole, 1)}) = ${signedPct(answer).replace('%', '')} points` }],
      explanation: answer > 0 ? `${own > norm ? 'More than usual in a class that beat' : 'Less than usual in a class that lagged'} the whole benchmark: a good decision.` : `${own > norm ? 'More than usual in a class that lagged' : 'Less than usual in a class that beat'} the whole benchmark: a costly decision.`,
      answer,
      errors: keyed(rng, [
        err(-answer, 'Took a wrong sign.', 'Own weight less benchmark weight, and class less whole benchmark: both in this order.'),
        err(((own - norm) * index) / 100, 'Used the whole return of the class.', 'The money had to come from the other classes, which bring the benchmark return on average.'),
        err((own * (index - whole)) / 100, 'Used the whole own weight.', 'Only what differs from the benchmark is a decision.'),
        err((norm * (index - whole)) / 100, 'Used the weight of the benchmark.', 'Only what differs from the benchmark is a decision.'),
        err(index - whole, 'Left the weights out.', 'Only a part of the money was moved.'),
      ], 2),
    };
  },
  check(q) {
    const [own, norm] = [grab(q, /held (\d+)% of/), grab(q, /holds (\d+)%/)];
    const whole = grab(q, /whole benchmark made ([\d.]+)%/);
    const index = readSigned(/made ([−\d.]+)% in the benchmark/.exec(q.prompt.text)?.[1]);
    return (own * index - norm * index - own * whole + norm * whole) / 100;
  },
});

const allClasses = signedFigures({
  id: 'V36.allocation-effect-of-the-whole-portfolio',
  conceptId: 'c1',
  difficulty: 'medium',
  format: SIGNED_POINTS,
  tries: 60,
  build(rng) {
    const d = drawClasses(rng);
    if (d === null) return null;
    const { names, xs } = d;
    const e = effects(xs);
    const all = wholeReturn(xs);
    if (Math.abs(e.allocation) < 0.15 || Math.abs(e.selection) < 0.1) return null;
    return {
      text: `The table shows the portfolio of ${pickFund(rng)} and its benchmark over one year. How many points of the lead or lag came from the weights alone (allocation effect of all three classes)?`,
      tables: [tableOf(names, xs)],
      conventions: [`${WAY} Added up over all classes, the same total comes out if the return of the whole benchmark is left away.`],
      hints: ['The own returns are not needed at all.'],
      working: [
        { title: 'Whole benchmark', text: `${xs.map((x) => `${w(x.norm)} × ${neg(x.index, 0)}`).join(' + ')} = ${p2(all.norm).replace('-', '−')}` },
        ...xs.map((x, i) => ({ title: at([...names], i), text: `(${w(x.own)} − ${w(x.norm)}) × (${neg(x.index, 0)} − ${neg(all.norm, 2)}) = ${signedPct(effectsOf(x, all.norm).allocation, 3).replace('%', '')}` })),
        { title: 'Together', text: `${signedPct(e.allocation).replace('%', '')} points` },
      ],
      explanation: `The whole difference to the benchmark is ${signedPct(all.own - all.norm).replace('%', '')} points. The rest comes from the choice of securities.`,
      answer: e.allocation,
      errors: keyed(rng, [
        err(all.own - all.norm, 'Gave the whole difference.', 'It also holds what the choice of securities has brought.'),
        err(e.selection, 'Gave the selection effect.', 'This uses the benchmark weights and the difference between own and benchmark returns.'),
        err(e.allocation + e.interaction, 'Used the own returns of the classes.', 'The weights alone are judged with the returns of the benchmark.'),
        err(-e.allocation, 'Took a wrong sign.', 'Own weight less benchmark weight.'),
        err(e.selection + e.interaction, 'Gave what the weights do not explain.', 'This is the part of the securities.'),
      ], 2),
    };
  },
  check: (q) => readClasses(q).reduce((s, x) => s + ((x.own - x.norm) * x.index) / 100, 0),
});

// ---------------------------------------------------------------- c2

const choice = signedFigures({
  id: 'V36.selection-effect-of-one-class',
  conceptId: 'c2',
  difficulty: 'easy',
  format: SIGNED_POINTS,
  build(rng) {
    const name = rng.pick(['bank shares', 'food shares', 'steel shares', 'shares of small firms', 'medicine shares']);
    const norm = rng.int(4, 12) * 5;
    const own = norm + rng.pick([-2, -1, 1, 2, 3]) * 5;
    const index = rng.int(30, 160) / 10;
    const got = roundTo(index + rng.pick([-1, 1]) * rng.int(12, 55) / 10, 1);
    const answer = (norm * (got - index)) / 100;
    return {
      text: `In ${name} the benchmark holds ${norm}% and made ${dec(index, 1)}%. ${pickFund(rng)} held ${own}% and made ${signedPct(got, 1)} on its own ${name}. What is the selection effect of this class, if the interaction effect is shown apart?`,
      hints: ['Which weight belongs to the selection effect when interaction is shown apart?'],
      working: [{ title: 'Selection effect', text: `${w(norm)} × (${neg(got)} − ${dec(index, 1)}) = ${signedPct(answer).replace('%', '')} points` }],
      explanation: `The benchmark weight shows the skill in picking alone. The ${own > norm ? 'larger' : 'smaller'} own weight enters through the interaction effect: (${w(own)} − ${w(norm)}) × (${neg(got)} − ${dec(index, 1)}).`,
      answer,
      errors: keyed(rng, [
        err((own * (got - index)) / 100, 'Used the own weight.', 'This folds the interaction effect into the selection effect.'),
        err(((own - norm) * (got - index)) / 100, 'Gave the interaction effect.', 'It joins the difference in weight with the difference in return.'),
        err(got - index, 'Left the weight out.', 'Only a part of the benchmark lies in this class.'),
        err(-answer, 'Subtracted the wrong way round.', 'Own return less benchmark return.'),
        err((own * got - norm * index) / 100, 'Took the difference of the two contributions.', 'It mixes the decision on the weight with the choice of shares.'),
      ], 2),
    };
  },
  check(q) {
    const norm = grab(q, /benchmark holds (\d+)%/);
    const index = grab(q, /and made ([\d.]+)%\. /);
    const got = readSigned(/and made ([−\d.]+)% on its own/.exec(q.prompt.text)?.[1]);
    return (got * norm) / 100 - (index * norm) / 100;
  },
});

const both = signedFigures({
  id: 'V36.interaction-left-over-from-a-lead',
  conceptId: 'c2',
  difficulty: 'medium',
  format: SIGNED_POINTS,
  tries: 60,
  build(rng) {
    const d = drawClasses(rng);
    if (d === null) return null;
    const { names, xs } = d;
    const e = effects(xs);
    const all = wholeReturn(xs);
    if (Math.abs(e.interaction) < 0.08 || Math.abs(all.own - all.norm) < 0.1) return null;
    const alloc = roundTo(e.allocation, 2);
    return {
      text: `A report says that the weights of ${pickFund(rng)} brought ${signedPct(alloc).replace('%', '')} points against the benchmark. The table shows the year. How large is the interaction effect of all three classes?`,
      tables: [tableOf(names, xs)],
      conventions: ['Allocation, selection (at benchmark weights) and interaction add up to the whole lead or lag.'],
      hints: ['For each class: difference in weight × difference in return.'],
      working: [
        ...xs.map((x, i) => ({ title: at([...names], i), text: `(${w(x.own)} − ${w(x.norm)}) × (${neg(x.got, 0)} − ${neg(x.index, 0)}) = ${signedPct(effectsOf(x, all.norm).interaction, 3).replace('%', '')}` })),
        { title: 'Together', text: `${signedPct(e.interaction).replace('%', '')} points` },
        { title: 'Test', text: `lead ${signedPct(all.own - all.norm).replace('%', '')} = allocation ${signedPct(alloc).replace('%', '')} + selection ${signedPct(e.selection).replace('%', '')} + interaction ${signedPct(e.interaction).replace('%', '')}` },
      ],
      explanation: 'It is above nil if the manager held more where the own choice was good, or less where it was poor. Many reports add it to the selection effect.',
      answer: e.interaction,
      errors: keyed(rng, [
        err(e.selection, 'Gave the selection effect.', 'This has the benchmark weights and not the differences in weight.'),
        err(e.selection + e.interaction, 'Took only the allocation effect off the lead.', 'What is left holds selection and interaction together.'),
        err(-e.interaction, 'Took a wrong sign.', 'Own less benchmark, in both brackets.'),
        err(all.own - all.norm, 'Gave the whole lead.', 'Interaction is only a part of it.'),
        err(all.own - all.norm - e.selection, 'Took only the selection effect off the lead.', 'The allocation effect has to be taken off as well.'),
      ], 2),
    };
  },
  check(q) {
    const xs = readClasses(q);
    const s = (f: (x: Sector) => number) => sumOf(xs.map(f)) / 100;
    return s((x) => x.own * x.got) - s((x) => x.own * x.index) - s((x) => x.norm * x.got) + s((x) => x.norm * x.index);
  },
});

const source = computedTextTemplate({
  id: 'V36.class-that-brought-most-of-the-lead',
  conceptId: 'c2',
  difficulty: 'complex',
  build: patiently((rng) => {
    const names = rng.shuffle(['Banks', 'Software', 'Power', 'Food', 'Medicines', 'Cars', 'Telecom']).slice(0, 4);
    const norm = rng.pick([[30, 25, 25, 20], [40, 20, 20, 20], [35, 25, 20, 20], [30, 30, 20, 20]] as const);
    const move = rng.shuffle([10, 5, -5, -10]);
    const xs: Sector[] = norm.map((n, i) => { const index = rng.int(-4, 22); return { norm: n, own: n + at(move, i), index, got: index + rng.int(-5, 6) }; });
    const all = wholeReturn(xs);
    const each = xs.map((x) => { const e = effectsOf(x, all.norm); return e.allocation + e.selection + e.interaction; });
    const order = [...each].sort((a, b) => b - a);
    const win = each.indexOf(at(order, 0));
    const pay = xs.map((x) => (x.own * x.got) / 100);
    const top = pay.indexOf(Math.max(...pay));
    const gap = xs.map((x) => x.got - x.index);
    const pick = gap.indexOf(Math.max(...gap));
    if (all.own - all.norm < 0.3 || at(order, 0) < at(order, 1) + 0.15 || at(order, 0) < 0.4 || top === win || at([...pay].sort((a, b) => b - a), 0) - at([...pay].sort((a, b) => b - a), 1) < 0.05) return null;
    const rest = [top, pick, 0, 1, 2, 3].filter((i, k, a) => i !== win && a.indexOf(i) === k);
    return {
      text: `${pickFund(rng)} beat its benchmark by ${dec(all.own - all.norm)} points in a year. Which class of shares brought the largest part of this lead, all effects of the class taken together?`,
      tables: [{ head: HEAD, rows: xs.map((x, i) => [at(names, i), `${x.own}%`, signedPct(x.got, 0), `${x.norm}%`, signedPct(x.index, 0)]) }],
      conventions: [WAY],
      hints: ['Judge each class against the whole benchmark: a class that lags it costs something if held.', 'All effects of a class = own weight × (own return − whole benchmark) − benchmark weight × (benchmark return of the class − whole benchmark).'],
      working: [{ title: 'Whole benchmark', text: `${signedPct(all.norm)}` }, ...xs.map((x, i) => ({ title: at(names, i), text: `${w(x.own)} × (${neg(x.got, 0)} − ${neg(all.norm, 2)}) − ${w(x.norm)} × (${neg(x.index, 0)} − ${neg(all.norm, 2)}) = ${signedPct(at(each, i)).replace('%', '')}` }))],
      explanation: 'A large contribution to the return is not yet a contribution to the lead. The benchmark has received most of it too.',
      correct: at(names, win),
      errors: keyedWords(rng, rest.map((i) => err(
        at(names, i),
        i === top ? 'Took the class with the largest own contribution.' : i === pick ? 'Took the class with the best choice of shares.' : 'Judged by one effect only.',
        i === top ? `It brought ${signedPct(at(pay, i)).replace('%', '')} points of return, but the benchmark earned much of this too. To the lead it added ${signedPct(at(each, i)).replace('%', '')} points.` : `With the weights counted, it added ${signedPct(at(each, i)).replace('%', '')} points to the lead.`,
      )), 1),
    };
  }, 2000),
  check(q) {
    const xs = readClasses(q);
    const bench = sumOf(xs.map((x) => (x.norm * x.index) / 100));
    const v = xs.map((x) => ({ n: x.name, e: x.own * x.got - x.norm * x.index - (x.own - x.norm) * bench }));
    return v.sort((a, b) => b.e - a.e)[0]?.n ?? '';
  },
});

// ---------------------------------------------------------------- c3

const moved = signedFigures({
  id: 'V36.gain-from-moving-beta',
  conceptId: 'c3',
  difficulty: 'easy',
  format: SIGNED_POINTS,
  build(rng) {
    const usual = rng.pick([0.9, 0.95, 1, 1.05]);
    const beta = roundTo(usual + rng.pick([-0.4, -0.3, -0.25, -0.2, 0.15, 0.2, 0.25, 0.3]), 2);
    const market = rng.pick([rng.int(-180, -30), rng.int(110, 260)]) / 10;
    const free = rng.int(10, 14) / 2;
    const answer = timingGain(beta, usual, market, free);
    return {
      text: `By its rules ${pickFund(rng)} has a beta of ${dec(usual)}. For this year its manager moved it to ${dec(beta)}. The market made ${signedPct(market, 1)} and Treasury bills ${dec(free, 1)}%. What did the move bring?`,
      conventions: ['Take the pricing model as given: return = risk-free rate + beta × (market − risk-free rate).'],
      hints: ['Only the difference between the two betas is a decision on the market.'],
      working: [{ title: 'Timing', text: `(${dec(beta)} − ${dec(usual)}) × (${neg(market)} − ${dec(free, 1)}) = ${signedPct(answer).replace('%', '')} points` }],
      explanation: `${beta > usual ? 'More' : 'Less'} market risk ${market > free ? 'in a rising market' : 'in a falling market'}: ${answer > 0 ? 'the forecast was right' : 'the forecast was wrong'}. One year does not tell skill from luck.`,
      answer,
      errors: keyed(rng, [
        err((beta - usual) * market, 'Used the whole return of the market.', 'Money that is moved out of the market earns the rate on bills.'),
        err(beta * (market - free), 'Used the whole beta.', `A beta of ${dec(usual)} would have been held anyway.`),
        err(-answer, 'Took a wrong sign.', 'The beta that was held, less the usual one.'),
        err(market - free, 'Gave the extra return of the market.', 'Beta was moved by a part of one only.'),
      ], 2),
    };
  },
  check(q) {
    const usual = grab(q, /has a beta of ([\d.]+\d)/);
    const beta = grab(q, /moved it to ([\d.]+\d)/);
    const market = readSigned(/market made ([−\d.]+)%/.exec(q.prompt.text)?.[1]);
    const free = grab(q, /bills ([\d.]+)%/);
    return beta * market + (1 - beta) * free - (usual * market + (1 - usual) * free);
  },
});

const twoBetas = signedFigures({
  id: 'V36.return-of-a-manager-with-two-betas',
  conceptId: 'c3',
  difficulty: 'medium',
  format: { ...SIGNED_POINTS, text: (n) => signedPct(n), roundingNote: 'Rates are rounded to two decimal places.' },
  build(rng) {
    const free = rng.int(10, 14) / 2;
    const alpha = rng.pick([-1, 1]) * rng.int(4, 20) / 10;
    const beta = rng.int(50, 85) / 100;
    const extra = rng.int(20, 55) / 100;
    const market = rng.pick([rng.int(-160, -40), rng.int(120, 240)]) / 10;
    const f = { free, alpha, beta, extra, market };
    const answer = twoBetaReturn(f);
    const x = market - free;
    const up = Math.max(0, x);
    return {
      text: `A test of ${pickFund(rng)} for market timing gave this line for its extra return over bills: ${signedPct(alpha, 1).replace('%', '')} + ${dec(beta)} × X + ${dec(extra)} × D, where X is the extra return of the market and D is X if X is above nil, else nil. In a year bills make ${dec(free, 1)}% and the market makes ${signedPct(market, 1)}. Which return does the line expect from the fund?`,
      hints: ['Find X first. Then decide whether D counts.', 'The line gives the extra return. Add what bills make.'],
      working: [
        { title: 'X and D', text: `X = ${neg(market)} − ${dec(free, 1)} = ${signedPct(x, 1).replace('%', '')}; D = ${dec(up, 1)}` },
        { title: 'Extra return', text: `${signedPct(alpha, 1).replace('%', '')} + ${dec(beta)} × ${neg(x)} + ${dec(extra)} × ${dec(up, 1)} = ${signedPct(answer - free).replace('%', '')}` },
        { title: 'Return', text: `${dec(free, 1)} + ${neg(answer - free, 2)} = ${signedPct(answer)}` },
      ],
      explanation: `In rising markets the fund has a beta of ${dec(beta + extra)}, in falling ones of ${dec(beta)}. A second beta clearly above nil speaks for timing.`,
      answer,
      errors: keyed(rng, [
        err(x > 0 ? answer - extra * x : answer + extra * x, x > 0 ? 'Left the second beta out.' : 'Let the second beta count in a falling market.', x > 0 ? 'The market beat bills, so D counts.' : 'X lies below nil, so D is nil.'),
        err(answer - free, 'Stopped at the extra return.', 'What bills make has to be added.'),
        err(free + alpha + beta * market + extra * Math.max(0, market), 'Put the whole return of the market into the line.', 'X is the return above bills.'),
        err(answer - 2 * alpha, 'Took a wrong sign for the constant.', 'It stands in the line with the sign that is printed.'),
        err(free + beta * x + extra * up, 'Left the constant out.', 'It shows what the choice of shares brings.'),
      ], 2),
    };
  },
  check(q) {
    const m = /bills: ([−\d.]+) \+ ([\d.]+) × X \+ ([\d.]+) × D/.exec(q.prompt.text);
    const [a, b, d] = [readSigned(m?.[1]), Number(m?.[2]), Number(m?.[3])];
    const free = grab(q, /bills make ([\d.]+)%/);
    const market = readSigned(/market makes ([−\d.]+)%/.exec(q.prompt.text)?.[1]);
    const slope = market > free ? b + d : b;
    return a + slope * market + (1 - slope) * free;
  },
});

const perfect = figures({
  id: 'V36.rupees-that-perfect-timing-would-add',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const free = rng.int(5, 7);
    const xs = rng.shuffle([rng.int(12, 28), rng.int(-22, -6), rng.int(9, 20), rng.pick([rng.int(-14, -4), rng.int(1, 3)])]);
    const sum = rng.int(2, 20) * 50_000;
    const grow = (rs: readonly number[]) => rs.reduce((s, r) => s * (1 + r / 100), sum);
    const best = grow(xs.map((x) => Math.max(x, free)));
    const hold = grow(xs);
    const answer = roundTo(best - hold, 0);
    if (Math.abs(((best - hold) % 1) - 0.5) < 0.05 || hold < sum * 0.85) return null;
    return {
      text: `Someone with ${rupees(sum)} would always know on 1 January whether shares or bills will do better in the year, and would hold only the better of the two. Bills make ${free}% each year. How many rupees more than a holder of shares would this person have after the four years in the table?`,
      tables: [{ head: ['Year', 'Return of shares'], rows: xs.map((x, i) => [String(i + 1), signedPct(x, 0)]) }],
      conventions: ['Leave tax and dealing costs out. All income stays invested. Round at the end only.'],
      hints: ['Replace each return below that of bills. Then multiply the growth factors.'],
      working: [
        { title: 'With foresight', text: `${rupees(sum)} × ${xs.map((x) => dec(1 + Math.max(x, free) / 100)).join(' × ')} = ${rupees(best)}` },
        { title: 'Holder of shares', text: `${rupees(sum)} × ${xs.map((x) => dec(1 + x / 100)).join(' × ')} = ${rupees(hold)}` },
        { title: 'More', text: `${rupees(roundTo(best - hold, 0))}` },
      ],
      explanation: 'This is the most that timing between shares and bills could bring. Real forecasts miss some of the bad years, and also some of the good ones.',
      answer,
      errors: keyed(rng, [
        err(best - sum, 'Gave the whole gain.', 'The holder of shares has earned something too.'),
        err((sum * sumOf(xs.map((x) => Math.max(0, free - x)))) / 100, 'Added the points saved in the bad years.', 'What is saved in one year grows on in the next.'),
        err(grow(xs.map((x) => Math.max(x, 0))) - hold, 'Let the money earn nothing in the bad years.', `It lies in bills and earns ${free}%.`),
        err(best - grow(xs.map(() => free)), 'Compared with bills.', 'The question asks for the lead over shares.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const sum = at(amounts(q), 0);
    const free = grab(q, /make (\d+)% each/);
    let [a, b] = [sum, sum];
    for (const r of q.prompt.tables?.[0]?.rows ?? []) { const x = readSigned(r[1]); a += (a * (x > free ? x : free)) / 100; b += (b * x) / 100; }
    return Math.round(a - b);
  },
});

const forecasts = signedFigures({
  id: 'V36.score-of-a-row-of-forecasts',
  conceptId: 'c3',
  difficulty: 'complex',
  format: { dp: 1, signed: true, text: (n) => signedPct(n, 1), roundingNote: 'The score is rounded to one decimal place.' },
  build(rng) {
    const [up, down] = [rng.int(22, 45), rng.int(9, 20)];
    const [a, b] = [rng.int(Math.ceil(up * 0.55), up - 2), rng.int(2, down - 1)];
    const answer = forecastScore(up, a, down, b);
    const plain = ((a + b) / (up + down)) * 100;
    if (Math.abs(answer) < 4 || Math.abs(plain - 50) < 1) return null;
    return {
      text: `An adviser has foretold each month whether shares would beat bills. They did so in ${up} months, and the adviser had foreseen ${a} of these. In ${down} months they did not, and the adviser had foreseen ${b} of these. How high is the score of the forecasts?`,
      conventions: ['Score = part of the good months foreseen + part of the bad months foreseen − 1. Nil means no skill, 100% means perfect foresight.'],
      hints: ['Why not count all hits together? Think of somebody who foretells good months only.'],
      working: [
        { title: 'Good months', text: `${a} ÷ ${up} = ${p2((a / up) * 100)}` },
        { title: 'Bad months', text: `${b} ÷ ${down} = ${p2((b / down) * 100)}` },
        { title: 'Score', text: `${dec((a / up) * 100)} + ${dec((b / down) * 100)} − 100 = ${signedPct(answer, 1)}` },
      ],
      explanation: `Counted together, ${dec(plain, 1)}% of the forecasts were right. Somebody who always says “good” would have been right in ${dec((up / (up + down)) * 100, 1)}% of the months, with a score of nil.`,
      answer,
      errors: keyed(rng, [
        err(plain, 'Counted all hits together.', 'Good months are more frequent, so even a blind “good” brings many hits.'),
        err((a / up + b / down) * 50, 'Took the average of the two parts.', 'Without any skill this gives 50% and not nil.'),
        err(2 * plain - 100, 'Took off the misses from all hits.', 'The two kinds of months have to be judged apart, as they are not equally frequent.'),
        err(-answer, 'Counted the misses instead of the hits.', 'The parts that were foreseen are added.'),
        err((a / up - b / down) * 100, 'Took one part from the other.', 'Both parts are hits, so they are added. Then 1 is taken off for blind luck.'),
        err((a / up) * 100, 'Looked at the good months only.', 'Foreseeing the bad months is the harder part.'),
        err((b / down) * 100, 'Looked at the bad months only.', 'The adviser also missed good months.'),
      ], 2),
    };
  },
  check(q) {
    const [up, a, down, b] = [/in (\d+) months, and/, /foreseen (\d+) of these\. In/, /In (\d+) months they/, /foreseen (\d+) of these\. How/].map((re) => grab(q, re)) as [number, number, number, number];
    return ((a * down + b * up - up * down) / (up * down)) * 100;
  },
});

// ---------------------------------------------------------------- c4

const style = signedFigures({
  id: 'V36.lead-that-is-left-after-the-style',
  conceptId: 'c4',
  difficulty: 'medium',
  format: SIGNED_POINTS,
  build(rng) {
    const parts = rng.shuffle([rng.int(4, 11) * 5, rng.int(3, 7) * 5]);
    const third = 100 - sumOf(parts);
    if (third < 5) return null;
    const ws = [...parts, third];
    const rs = [rng.int(6, 24), rng.int(4, 18), rng.int(5, 8)];
    const mix = sumOf(ws.map((x, i) => x * at(rs, i))) / 100;
    const index = roundTo(mix + rng.pick([-1, 1]) * rng.int(8, 40) / 10, 1);
    const r = roundTo(mix + rng.pick([-1, 1]) * rng.int(5, 30) / 10, 1);
    const answer = r - mix;
    if (Math.abs(r - index) < 0.4 || index < 4 || Math.abs(at(rs, 0) - at(rs, 1)) < 3 || Math.abs(at(rs, 1) - at(rs, 2)) < 2) return null;
    return {
      text: `Over five years the returns of ${pickFund(rng)} moved like a mix of ${at(ws, 0)}% small firms, ${at(ws, 1)}% large firms and ${at(ws, 2)}% bills. Last year small firms made ${at(rs, 0)}%, large firms ${at(rs, 1)}% and bills ${at(rs, 2)}%. The fund made ${dec(r, 1)}%, and the index of all shares ${dec(index, 1)}%. How much did the choice of shares bring, beyond the style?`,
      hints: ['What would the mix have made without any manager?'],
      working: [
        { title: 'Return of the style', text: `${ws.map((x, i) => `${w(x)} × ${at(rs, i)}`).join(' + ')} = ${p2(mix)}` },
        { title: 'Choice of shares', text: `${dec(r, 1)} − ${dec(mix)} = ${signedPct(answer).replace('%', '')} points` },
      ],
      explanation: `Against the index of all shares the fund stands at ${signedPct(r - index, 1).replace('%', '')} points. Of this, ${signedPct(mix - index).replace('%', '')} points belong to the style${mix > index ? '. Index funds bring them more cheaply' : ', whatever the manager picked'}.`,
      answer,
      errors: keyed(rng, [
        err(r - index, 'Compared with the index of all shares.', 'The fund has another style than this index.'),
        err(mix - index, 'Gave the part of the style.', 'This is what the mix brought against the index.'),
        err(-answer, 'Subtracted the wrong way round.', 'The fund less its style mix.'),
        err(r - sumOf(rs) / 3, 'Weighed the three returns equally.', 'The weights of the mix are given.'),
        err(r - at(rs, 0), 'Compared with small firms only.', 'They are only one part of the mix.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b, c, x, y, z, r] = percents(q) as [number, number, number, number, number, number, number];
    return (100 * r - a * x - b * y - c * z) / 100;
  },
});

const active = figures({
  id: 'V36.part-that-differs-from-the-index',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const names = rng.shuffle(['Banks', 'Software', 'Power', 'Food', 'Medicines', 'Cars', 'Telecom', 'Cement']).slice(0, 5);
    const norm = rng.pick([[30, 25, 20, 15, 10], [35, 20, 20, 15, 10], [28, 24, 20, 16, 12], [32, 22, 18, 16, 12]] as const);
    const moves = rng.shuffle([rng.int(3, 12), rng.int(2, 9), -rng.int(2, 8), -rng.int(2, 8)]);
    const last = -sumOf(moves);
    const own = [...moves, last].map((m, i) => at([...norm], i) + m);
    if (own.some((x) => x < 0) || last === 0) return null;
    const xs = own.map((x, i) => ({ own: x, norm: at([...norm], i) }));
    const answer = activeShare(xs);
    const gaps = xs.map((x) => x.own - x.norm);
    if (answer < 8) return null;
    return {
      text: `The table shows the weights of ${pickFund(rng)} and of its index. Which part of the portfolio differs from the index (active share, by these groups)?`,
      tables: [{ head: ['Group', 'Fund', 'Index'], rows: xs.map((x, i) => [at(names, i), `${x.own}%`, `${x.norm}%`]) }],
      hints: ['Whatever is held too much in one place is missing in another.'],
      working: [
        { title: 'Differences', text: gaps.map((g) => signedPct(g, 0).replace('%', '')).join(', ') },
        { title: 'Active share', text: `half of ${sumOf(gaps.map(Math.abs))} = ${dec(answer, 1)}%` },
      ],
      explanation: `${dec(100 - answer, 1)}% of the portfolio is a copy of the index. Reckoned share by share, the figure can only be as high or higher, since a group may hold other firms than the index.`,
      answer,
      errors: keyed(rng, [
        err(2 * answer, 'Did not halve the sum.', 'Each point is then counted twice, once as too much and once as too little.'),
        err(Math.max(...gaps.map(Math.abs)), 'Took the largest difference only.', 'All groups count.'),
        err((2 * answer) / 5, 'Took the average difference.', 'The parts have to be added up.'),
        err(Math.sqrt(sumOf(gaps.map((g) => g * g))), 'Squared the differences and took the root.', 'This is how risks are added, not parts of a portfolio.'),
        err(100 - answer, 'Gave the part that agrees with the index.', 'The question asks for the rest.'),
      ], 2),
    };
  },
  check: (q) => sumOf((q.prompt.tables?.[0]?.rows ?? []).map((r) => Math.max(0, readSigned(r[1]) - readSigned(r[2])))),
});

export const sourceTemplates: Template[] = [oneClass, allClasses, choice, both, source, moved, twoBetas, perfect, forecasts, style, active].map((t) => twoMarks(t as Template));
