/** R04 figure templates on value before expiry: in, at and out of the money, inner and time value, early use, and limits. */
import { table } from '@/content/rich';
import { europeanLimits, innerValue, timeValue, type OptionKind } from '@/engine/markets/optionPayoff';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PAISE, RUPEE, cellValue, computedTextTemplate, dec, err, f4, figureTemplate, grab, keyed, patiently, pickLot, pickPerson, pickShare, pickSpot, rowsOf, rs, sums, tidy, twoMarks } from './R04.shared';

const NAMES = ['P', 'Q', 'R', 'S'] as const;
interface Quote { kind: OptionKind; strike: number; premium: number }
const capital = (k: OptionKind) => (k === 'call' ? 'Call' : 'Put');
const quoteTable = (qs: readonly Quote[], premiums: boolean) =>
  table(['Option', 'Kind', 'Exercise price', ...(premiums ? ['Premium'] : [])], qs.map((q, i) => [NAMES[i as 0], capital(q.kind), rs(q.strike), ...(premiums ? [rs(q.premium)] : [])]));
const readQuotes = (rows: readonly string[][]): Quote[] => rows.map((r) => ({ kind: r[1] === 'Call' ? 'call' : 'put', strike: cellValue(r[2]), premium: cellValue(r[3]) }));
const spotOf = (q: { prompt: { text: string } }) => cellValue(/costs (₹ [\d,]+) today/.exec(q.prompt.text)?.[1]);

const inTheMoney = computedTextTemplate({
  id: 'R04.which-option-is-in-the-money',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const s = pickSpot(rng);
    const wanted = rng.pick(['in', 'out'] as const);
    const side = rng.pick([1, -1]);
    const gaps = rng.shuffle([1, 2, 3, 4, 5]).map((x) => x * (s >= 500 ? 20 : 10));
    // One option on the wanted side of the money, three on the other side.
    const make = (kind: OptionKind, itm: boolean, gap: number): Quote => ({ kind, strike: s + (kind === 'call' ? -1 : 1) * (itm ? 1 : -1) * gap, premium: 0 });
    const kinds: OptionKind[] = side > 0 ? ['call', 'call', 'put', 'put'] : ['put', 'put', 'call', 'call'];
    const qs = rng.shuffle(kinds.map((k, i) => ({ q: make(k, (i === 0) === (wanted === 'in'), gaps[i] as number), right: i === 0 })));
    if (new Set(qs.map((x) => x.q.strike)).size < 4) return null;
    const right = qs.findIndex((x) => x.right);
    const say = (x: Quote) => `The ${x.kind} lets its holder ${x.kind === 'call' ? 'buy' : 'sell'} at ${rs(x.strike)}, and the share costs ${rs(s)}: ${innerValue(x.kind, s, x.strike) > 0 ? 'in' : 'out of'} the money.`;
    const near = qs.findIndex((x, i) => i !== right && x.q.kind !== (qs[right] as { q: Quote }).q.kind);
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)} today. Which one of these options is ${wanted} ${wanted === 'in' ? '' : 'of '}the money?`,
      tables: [quoteTable(qs.map((x) => x.q), false)],
      hints: ['Would the holder gain by using the right at once? The premium is not looked at.'],
      working: qs.map((x, i) => ({ title: `Option ${NAMES[i as 0]}`, text: say(x.q) })),
      explanation: `Option ${NAMES[right as 0]}. A call is in the money if the share costs more than the exercise price, a put if it costs less.`,
      correct: `Option ${NAMES[right as 0]}`,
      errors: qs.flatMap((x, i) => (i === right ? [] : [err(`Option ${NAMES[i as 0]}`, x.q.kind === 'call' ? 'Looked at the call as if it were a put.' : 'Looked at the put as if it were a call.', say(x.q), i === near ? true : undefined)])),
    };
  },
  check(q) {
    const [s, rows] = [spotOf(q), rowsOf(q)];
    const wantIn = /is in the money/.test(q.prompt.text);
    const hits = readQuotes(rows).map((x) => (x.kind === 'call' ? s > x.strike : s < x.strike)).flatMap((itm, i) => (itm === wantIn ? [i] : []));
    return hits.length === 1 ? `Option ${NAMES[hits[0] as 0]}` : '';
  },
});

const pairInTheMoney = computedTextTemplate({
  id: 'R04.pair-of-options-in-the-money',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const s = pickSpot(rng);
    const unit = s >= 500 ? 20 : 10;
    const gap = () => unit * rng.int(1, 4);
    const state = rng.pick(['in', 'out of'] as const);
    // One option of each sort: call and put, in and out of the money.
    const qs = rng.shuffle<Quote>([
      { kind: 'call', strike: s - gap(), premium: 0 }, { kind: 'put', strike: s + gap(), premium: 0 },
      { kind: 'call', strike: s + gap(), premium: 0 }, { kind: 'put', strike: s - gap(), premium: 0 },
    ]);
    if (new Set(qs.map((x) => x.strike)).size < 4) return null;
    const pair = (test: (x: Quote) => boolean) => `Only ${qs.flatMap((x, i) => (test(x) ? [NAMES[i as 0]] : [])).join(' and ')}`;
    const itm = (x: Quote) => innerValue(x.kind, s, x.strike) > 0;
    const low = (x: Quote) => x.strike < s;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)} today. Which of these options are ${state} the money?`,
      tables: [quoteTable(qs, false)],
      hints: ['Go line by line: would the holder gain by using the right at once?'],
      working: qs.map((x, i) => ({ title: `Option ${NAMES[i as 0]}`, text: `${x.kind === 'call' ? 'Buy' : 'Sell'} at ${rs(x.strike)} while the share costs ${rs(s)}: ${itm(x) ? 'in' : 'out of'} the money.` })),
      explanation: 'Calls are in the money below the share price, puts above it. For options out of the money it is the other way round.',
      correct: pair((x) => itm(x) === (state === 'in')),
      errors: [
        err(pair(state === 'in' ? low : (x) => !low(x)), 'Used the rule for calls on the puts too.', 'A right to sell gains from a high exercise price.', state === 'in' ? true : undefined),
        err(pair(state === 'in' ? (x) => !low(x) : low), 'Used the rule for puts on the calls too.', 'A right to buy gains from a low exercise price.', state === 'in' ? undefined : true),
        err(pair((x) => itm(x) !== (state === 'in')), `Named the options ${state === 'in' ? 'out of' : 'in'} the money.`, 'Both rules were turned round.'),
      ],
    };
  },
  check(q) {
    const s = spotOf(q);
    const wantIn = /are in the money/.test(q.prompt.text);
    const hits = readQuotes(rowsOf(q)).flatMap((x, i) => ((s - x.strike) * (x.kind === 'call' ? 1 : -1) > 0) === wantIn ? [NAMES[i as 0]] : []);
    return `Only ${hits.join(' and ')}`;
  },
});

const partOfPremium = figureTemplate({
  id: 'R04.time-value-of-a-quote',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEE,
  build(rng) {
    const s = pickSpot(rng, 300, 900);
    const kind = rng.pick(['call', 'put'] as const);
    const inner = rng.int(8, 45);
    const time = rng.int(6, 40);
    const k = kind === 'call' ? s - inner : s + inner;
    if (Math.abs(inner - time) < 4) return null;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)}. A ${kind} on it with an exercise price of ${rs(k)} has a premium of ${rs(inner + time)}. How much of this premium is time value?`,
      hints: ['Inner value first: what would the holder gain by using the right at once?'],
      working: [
        { title: 'Inner value', text: kind === 'call' ? `${s} − ${k} = ${rs(inner)}` : `${k} − ${s} = ${rs(inner)}` },
        { title: 'Time value', text: `${inner + time} − ${inner} = ${rs(time)}` },
      ],
      explanation: `${rs(time)}. The holder would gain ${rs(inner)} by using the ${kind} at once. The rest of the premium is paid for the time that is left.`,
      answer: time,
      errors: keyed(rng, [
        err(inner, 'Gave the inner value.', 'This is the part that immediate use would bring. The rest is time value.'),
        err(inner + time, 'Took the whole premium for time value.', 'This holds only for an option at or out of the money.'),
        err(2 * inner + time, 'Added the inner value to the premium.', 'The premium already holds both parts.'),
      ]),
    };
  },
  check(q) {
    const [s, k, p] = sums(q) as [number, number, number];
    return p - Math.max(0, /A call/.test(q.prompt.text) ? s - k : k - s);
  },
});

const mostTime = computedTextTemplate({
  id: 'R04.quote-with-the-most-time-value',
  conceptId: 'c3',
  difficulty: 'medium',
  build: patiently((rng: Rng) => {
    const s = pickSpot(rng, 300, 900);
    const qs: Quote[] = [];
    for (let i = 0; i < 4; i++) {
      const kind = rng.pick(['call', 'put'] as const);
      const strike = s + rng.pick([-40, -30, -20, -10, 10, 20, 30, 40]);
      const inner = innerValue(kind, s, strike);
      qs.push({ kind, strike, premium: inner + rng.int(6, 32) });
    }
    const tv = qs.map((x) => timeValue(x.kind, s, x.strike, x.premium));
    const order = [...tv].sort((a, b) => b - a);
    const right = tv.indexOf(order[0] as number);
    const dear = qs.reduce((m, x, i) => (x.premium > (qs[m] as Quote).premium ? i : m), 0);
    const itm = qs.filter((x) => innerValue(x.kind, s, x.strike) > 0).length;
    if ((order[0] as number) - (order[1] as number) < 3 || dear === right || itm < 2 || itm > 3 || new Set(qs.map((x) => x.strike)).size < 4) return null;
    if (qs.filter((x) => x.premium === (qs[dear] as Quote).premium).length > 1) return null;
    const part = (i: number) => { const x = qs[i] as Quote; return `Premium ${x.premium}, inner value ${innerValue(x.kind, s, x.strike)}, time value ${tv[i] as number}.`; };
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)} today. The options in the table end on different days. Which of them has the most time value?`,
      tables: [quoteTable(qs, true)],
      hints: ['Take the inner value off each premium. It is nil for an option out of the money.'],
      working: qs.map((_, i) => ({ title: `Option ${NAMES[i as 0]}`, text: part(i) })),
      explanation: `Option ${NAMES[right as 0]}: ${rs(tv[right] as number)} of its premium is for time.`,
      correct: `Option ${NAMES[right as 0]}`,
      errors: qs.flatMap((_, i) => (i === right ? [] : [err(`Option ${NAMES[i as 0]}`, i === dear ? 'Took the highest premium for the most time value.' : 'Did not take the inner value off correctly.', part(i), i === dear ? true : undefined)])),
    };
  }, 60),
  check(q) {
    const s = spotOf(q);
    const tv = readQuotes(rowsOf(q)).map((x) => x.premium - Math.max(0, x.kind === 'call' ? s - x.strike : x.strike - s));
    return `Option ${NAMES[tv.indexOf(Math.max(...tv)) as 0]}`;
  },
});

const earlyUse = figureTemplate({
  id: 'R04.what-early-use-throws-away',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEE,
  build(rng) {
    const [who, s] = [pickPerson(rng), pickSpot(rng, 300, 900)];
    const kind = rng.pick(['call', 'put'] as const);
    const [inner, time] = [rng.int(12, 60), rng.int(5, 24)];
    const [n, lot, paid] = [rng.int(2, 6), pickLot(rng), rng.int(8, 40)];
    const k = kind === 'call' ? s - inner : s + inner;
    const answer = time * n * lot;
    if (Math.abs(paid - inner - time) < 3 || inner === time) return null;
    return {
      text: `${who} holds ${n} contracts of American ${kind}s on the share of ${pickShare(rng)}, each for ${lot} shares, with an exercise price of ${rs(k)}. They were bought for ${rs(paid)} a share. Today the share costs ${rs(s)}, and the ${kind} is traded at ${rs(inner + time)}. ${who} needs cash and wants to use all the options at once. How much more would a sale of the options bring?`,
      conventions: ['Shares can be bought and sold at the price of today. Ignore dealing costs and tax.'],
      hints: ['Compare per share: what does use bring, and what does the market pay?', 'The price paid long ago is gone in both cases.'],
      working: [
        { title: 'Use now', text: `${kind === 'call' ? `${s} − ${k}` : `${k} − ${s}`} = ${rs(inner)} a share` },
        { title: 'Sale', text: `${rs(inner + time)} a share` },
        { title: 'Difference', text: `${rs(time)} × ${n} × ${lot} = ${rs(answer)}` },
      ],
      explanation: `${rs(answer)}. This is the time value of all the options. Early use throws it away.`,
      answer,
      errors: keyed(rng, [
        err(inner * n * lot, 'Gave what use brings.', 'The question asks how much more a sale brings.'),
        err((inner + time) * n * lot, 'Gave the whole proceeds of a sale.', 'Use at once would bring a part of this too.'),
        err(time * lot, 'Counted one contract only.', `There are ${n} contracts.`),
        err(Math.abs(inner + time - paid) * n * lot, 'Compared the sale with the price once paid.', 'That sum is spent, whichever way is chosen.'),
        err((2 * inner + time) * n * lot, 'Added use and sale.', 'An option can be used or sold, but not both.'),
      ], 3),
    };
  },
  check(q) {
    const [n, lot] = [grab(q, /holds (\d+) contracts/), grab(q, /each for (\d+) shares/)];
    const [k, , s, p] = sums(q) as [number, number, number, number];
    return (p - Math.abs(s - k)) * n * lot;
  },
});

/** Present value of ₹ 1 to four decimals, for a continuous rate and months. */
const factorFor = (ratePct: number, months: number) => roundTo(Math.exp((-ratePct / 100) * (months / 12)), 4);

const lowest = figureTemplate({
  id: 'R04.lower-limit-of-a-european-option',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const kind = rng.pick(['call', 'put'] as const);
    const [r, m] = [rng.pick([6, 8, 9, 10, 12]), rng.pick([3, 4, 6, 9])];
    const f = factorFor(r, m);
    const s = pickSpot(rng, 200, 900);
    const k = s + (kind === 'call' ? -1 : 1) * rng.step(20, 90, 10);
    const { low } = europeanLimits(kind, s, k, f);
    if (low < 4) return null;
    const answer = tidy(low);
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)}. A European ${kind} on it has an exercise price of ${rs(k)} and ends in ${m} months. ₹ 1 due in ${m} months is worth ₹ ${f4(f)} today. No dividend is due before then. Below which premium would the ${kind} be too cheap, so that a sure gain could be made?`,
      hints: ['The exercise price is paid on the last day only. What is it worth today?'],
      working: [
        { title: 'Exercise price today', text: `${k} × ${f4(f)} = ${rs(roundTo(k * f, 2))}` },
        { title: 'Lower limit', text: kind === 'call' ? `${s} − ${dec(k * f)} = ${rs(roundTo(answer, 2))}` : `${dec(k * f)} − ${s} = ${rs(roundTo(answer, 2))}` },
      ],
      explanation: kind === 'call'
        ? `${rs(roundTo(answer, 2))}. The call is worth at least the share less the present value of the exercise price.`
        : `${rs(roundTo(answer, 2))}. The put is worth at least the present value of the exercise price less the share. This is below its inner value of ${rs(k - s)}, since a European put cannot be used today.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(s - k), 'Took the inner value.', 'The exercise price is due later, so its present value counts.'),
        err(Math.abs(s - k) * f, 'Discounted the difference of both prices.', 'The share price is a sum of today already.'),
        err(kind === 'call' ? s - k / f : k / f - s, 'Divided by the factor.', 'A sum of later is worth less today, not more.'),
        err(Math.abs(s * f - k), 'Discounted the share price.', 'The share costs this sum today. The exercise price is the later sum.'),
        err(k * f, 'Gave the present value of the exercise price.', kind === 'call' ? 'It has to be taken off the share price.' : 'This is the upper limit of the put. The share is still to be taken off.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [s, k, , f] = sums(q) as [number, number, number, number];
    return /European call/.test(q.prompt.text) ? s - k * f : k * f - s;
  },
});

const belowLimit = figureTemplate({
  id: 'R04.sure-gain-from-a-premium-below-its-limit',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const kind = rng.pick(['call', 'put'] as const);
    const [r, m] = [rng.pick([6, 8, 9, 10, 12]), rng.pick([3, 4, 6, 9])];
    const g = roundTo(Math.exp((r / 100) * (m / 12)), 4);
    const s = pickSpot(rng, 200, 900);
    const k = s + (kind === 'call' ? -1 : 1) * rng.step(20, 90, 10);
    const low = europeanLimits(kind, s, k, 1 / g).low;
    const p = Math.floor(low - rng.int(3, 10));
    if (p < 4) return null;
    const answer = tidy(kind === 'call' ? (s - p) * g - k : k - (s + p) * g);
    if (answer < 2) return null;
    const today = answer / g;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)}. A European ${kind} on it with an exercise price of ${rs(k)} ends in ${m} months and costs only ${rs(p)}. ₹ 1 borrowed or lent at the risk-free rate becomes ₹ ${f4(g)} in ${m} months. No dividend is due. A dealer uses the low premium for a trade without risk. What is the least gain per share in ${m} months?`,
      conventions: [kind === 'call' ? 'A share can be borrowed and sold at once, free of charge, and its price is received at once. Ignore dealing costs and tax.' : 'Ignore dealing costs and tax.'],
      hints: [kind === 'call' ? 'Buy the call and sell a borrowed share. What happens to the money in between?' : 'Borrow for the share and the put. What can the dealer be sure to receive on the last day?'],
      working: kind === 'call'
        ? [
          { title: 'Today', text: `Sell a borrowed share: +${s}. Buy the call: −${p}. Lend ${rs(s - p)}` },
          { title: 'Last day: from the loan', text: `${s - p} × ${f4(g)} = ${rs(roundTo((s - p) * g, 2))}` },
          { title: 'Last day: the share', text: `It is bought back for ${rs(k)} at most, thanks to the call` },
          { title: 'Least gain', text: `${dec((s - p) * g)} − ${k} = ${rs(roundTo(answer, 2))}` },
        ]
        : [
          { title: 'Today', text: `Buy the share and the put: ${s} + ${p} = ${rs(s + p)}, all borrowed` },
          { title: 'Last day: the loan', text: `${s + p} × ${f4(g)} = ${rs(roundTo((s + p) * g, 2))}` },
          { title: 'Last day: the share', text: `It is sold for ${rs(k)} at least, thanks to the put` },
          { title: 'Least gain', text: `${k} − ${dec((s + p) * g)} = ${rs(roundTo(answer, 2))}` },
        ],
      explanation: `At least ${rs(roundTo(answer, 2))} a share. If the share ends ${kind === 'call' ? 'below' : 'above'} ${rs(k)}, the ${kind} lapses and the gain is larger still.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(kind === 'call' ? s - p - k : k - s - p), 'Left out the interest.', `The money is ${kind === 'call' ? 'lent' : 'borrowed'} for ${m} months.`),
        err(today, 'Gave the gain in money of today.', 'The question asks for the sum on the last day.'),
        err(Math.abs(kind === 'call' ? s * g - k : k - s * g), 'Left out the premium.', `The ${kind} has to be paid for.`),
        err(Math.abs(kind === 'call' ? s * g - p - k : k - s * g - p), 'Left out the interest on the premium.', 'The premium is paid today and moves the sum that is borrowed or lent.'),
        err(Math.abs(kind === 'call' ? (s + p) * g - k : k - (s - p) * g), 'Gave the premium the wrong sign.', 'The dealer buys the option, so the premium is paid.'),
      ], 5),
    };
  }, 60),
  check(q) {
    const [s, k, p, , g] = sums(q) as [number, number, number, number, number];
    return /European call/.test(q.prompt.text) ? (s - p) * g - k : k - (s + p) * g;
  },
});

export const valueTemplates: Template[] = [inTheMoney, pairInTheMoney, partOfPremium, mostTime, earlyUse, lowest, belowLimit].map((t) => twoMarks(t as Template));
