/** R05 figure templates on straddle, strangle, strip and strap: results, break-even prices, ranges, chances. */
import { roundTo, toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { OptionFormat } from '../shared/objective';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEE, cellValue, computedTextTemplate, err, evenly, figureTemplate, grab, keyed, nos, patiently, pickLot, pickPerson, pickShare, resultTemplate, rs, rowsOf, tidy, twoMarks, way } from './R04.shared';
import { BOARD_NOTE, NAME, STRIP, legsOf, netPremium, payOff, pickBoard, profile, quotes, readBoard, resultAt, turned, type Board, type Mix } from './R05.shared';

const low = (m: Mix) => NAME[m].toLowerCase();
/** 'a straddle at ₹ 500' or 'a strangle with the put at ₹ 480 and the call at ₹ 520' */
const built = (m: Mix, b: Board) => (m === 'strangle' ? `a strangle with the put at ${rs(b.strikes[0])} and the call at ${rs(b.strikes[2])}` : `a ${low(m)} at ${rs(b.strikes[1])}`);
const cost = (m: Mix, b: Board) => netPremium(legsOf(m, b));
/** The sum in words of figures: '24 + 2 × 17 = ₹ 58' */
const costText = (m: Mix, b: Board) => {
  const [c, p] = m === 'strangle' ? [b.calls[2], b.puts[0]] : [b.calls[1], b.puts[1]];
  return `${m === 'strap' ? '2 × ' : ''}${c} + ${m === 'strip' ? '2 × ' : ''}${p} = ${rs(cost(m, b))}`;
};
const intro = (firm: string, b: Board) => `One share of ${firm} costs ${rs(b.spot)} today. The table shows the premiums of options on it.`;
const asked = (q: { prompt: { text: string } }): Mix => /\ba (straddle|strangle|strip|strap)\b/.exec(q.prompt.text)?.[1] as Mix;

const result = resultTemplate({
  id: 'R05.result-of-a-straddle-or-strangle',
  conceptId: 'c2',
  difficulty: 'easy',
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(['straddle', 'strangle'] as const);
    const [who, lot] = [pickPerson(rng), pickLot(rng)];
    const total = cost(m, b);
    const e = b.spot + rng.pick([-1, 1]) * rng.int(2, Math.round(total * 1.9));
    const pay = payOff(legsOf(m, b), e);
    const answer = (pay - total) * lot;
    const one = b.calls[m === 'straddle' ? 1 : 2];
    const other = b.puts[m === 'straddle' ? 1 : 0];
    if (answer === 0 || (m === 'straddle' && pay === 0)) return null;
    const up = e > b.spot;
    return {
      text: `${intro(pickShare(rng), b)} ${who} buys ${built(m, b)}, with one contract of ${lot} shares of each option. At expiry the share costs ${rs(e)}. What is the result for ${who}?`,
      tables: [quotes(b)],
      conventions: [BOARD_NOTE],
      hints: ['At most one of the two options is used. But both have been paid for.'],
      working: [
        { title: 'Paid per share', text: costText(m, b) },
        { title: 'Pay-off per share', text: pay === 0 ? 'Neither option is worth using: nil' : up ? `Call: ${e} − ${b.strikes[m === 'straddle' ? 1 : 2]} = ${rs(pay)}` : `Put: ${b.strikes[m === 'straddle' ? 1 : 0]} − ${e} = ${rs(pay)}` },
        { title: 'Result', text: `(${pay} − ${total}) × ${lot} = ${rs(answer)}` },
      ],
      explanation: `${who} makes ${way(answer)}. The share has moved by ${rs(Math.abs(e - b.spot))}, ${answer > 0 ? 'enough' : 'not enough'} to bring back both premiums.`,
      answer,
      errors: keyed(rng, [
        err((pay - (up ? one : other)) * lot, 'Took off the premium of one option only.', 'Both options were bought, whichever is used.'),
        err(pay === 0 ? total * lot : pay * lot, pay === 0 ? 'Gave the result of the writer.' : 'Left out the premiums.', pay === 0 ? `${who} is the buyer.` : `${rs(total)} a share was paid.`),
        err(-answer, 'Gave the result of the writer.', `${who} is the buyer.`),
        err(-total * lot, 'Let both options lapse.', 'One of them brings something at this price.'),
        err((pay - Math.abs(one - other)) * lot, 'Took off the difference of the premiums.', 'Both are paid, so they are added.'),
      ].filter((x) => x.value !== answer), 2),
    };
  }, 60),
  check(q) {
    const b = readBoard(q);
    const e = Number((/At expiry the share costs ₹ ([\d,]+)/.exec(q.prompt.text)?.[1] ?? 'NaN').replace(/,/g, ''));
    const [kp, kc, p] = asked(q) === 'straddle' ? [b.strikes[1], b.strikes[1], b.calls[1] + b.puts[1]] : [b.strikes[0], b.strikes[2], b.calls[2] + b.puts[0]];
    return (Math.max(0, kp - e, e - kc) - p) * grab(q, /contract of (\d+) shares/);
  },
});

const swingEven = figureTemplate({
  id: 'R05.break-even-of-a-straddle-or-strangle',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEE,
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(['straddle', 'strangle'] as const);
    const upper = rng.bool();
    const total = cost(m, b);
    const [kp, kc] = m === 'straddle' ? [b.strikes[1], b.strikes[1]] : [b.strikes[0], b.strikes[2]];
    const [c, p] = m === 'straddle' ? [b.calls[1], b.puts[1]] : [b.calls[2], b.puts[0]];
    const sign = upper ? 1 : -1;
    const k = upper ? kc : kp;
    const who = pickPerson(rng);
    const writes = rng.bool(0.35);
    return {
      text: `${intro(pickShare(rng), b)} ${who} ${writes ? 'writes' : 'buys'} ${built(m, b)}. What is the ${upper ? 'higher' : 'lower'} of the two break-even prices?`,
      tables: [quotes(b)],
      conventions: [BOARD_NOTE],
      hints: ['One option has to bring back both premiums.'],
      working: [
        { title: 'Both premiums', text: costText(m, b) },
        { title: `${upper ? 'Higher' : 'Lower'} break-even price`, text: `${k} ${upper ? '+' : '−'} ${total} = ${rs(k + sign * total)}` },
      ],
      explanation: `${rs(k + sign * total)}. There the ${upper ? 'call' : 'put'} brings ${rs(total)}, just what both options cost. It is the same price for buyer and writer.`,
      answer: k + sign * total,
      errors: keyed(rng, [
        err(k + sign * (upper ? c : p), `Used the premium of the ${upper ? 'call' : 'put'} only.`, 'The premium of the option that lapses has to come back too.'),
        err(k - sign * total, 'Gave a price on the wrong side.', `The ${upper ? 'call pays above' : 'put pays below'} its exercise price.`),
        err(m === 'straddle' ? k + sign * Math.abs(c - p) : b.spot + sign * total, m === 'straddle' ? 'Used the difference of the premiums.' : 'Started from the share price of today.', m === 'straddle' ? 'Both are paid or both received, so they are added.' : 'Pay-offs are counted from the exercise prices.'),
        err(m === 'straddle' ? b.strikes[upper ? 2 : 0] + sign * total : k + sign * (upper ? p : c), m === 'straddle' ? 'Started from an outer exercise price.' : `Used the premium of the ${upper ? 'put' : 'call'} only.`, m === 'straddle' ? 'Both options of a straddle have the middle exercise price.' : 'Both premiums have to come back.'),
      ], 2),
    };
  }, 60),
  check(q) {
    const e = profile(legsOf(asked(q), readBoard(q))).even;
    return (/the higher of/.test(q.prompt.text) ? e[1] : e[0]) ?? NaN;
  },
});

const HALF: OptionFormat = { dp: 2, text: (n) => rs(roundTo(n, 2)), roundingNote: 'Prices are exact.' };
const stripEven = figureTemplate({
  id: 'R05.break-even-of-a-strip-or-strap',
  conceptId: 'c3',
  difficulty: 'medium',
  format: HALF,
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(['strip', 'strap'] as const);
    const upper = rng.bool();
    const total = cost(m, b);
    const doubled = (m === 'strap') === upper;
    if (total % 2 !== 0) return null;
    const [k, sign] = [b.strikes[1], upper ? 1 : -1];
    const need = doubled ? total / 2 : total;
    const one = b.calls[1] + b.puts[1];
    return {
      text: `${intro(pickShare(rng), b)} ${pickPerson(rng)} buys ${built(m, b)}. What is the ${upper ? 'higher' : 'lower'} of the two break-even prices?`,
      tables: [quotes(b)],
      conventions: [STRIP, BOARD_NOTE],
      hints: ['How many options work on this side of the exercise price?'],
      working: [
        { title: 'Paid for all three options', text: costText(m, b) },
        { title: `Pay-off ${upper ? 'above' : 'below'} ${rs(k)}`, text: `${doubled ? 'Two options work' : 'One option works'}: ${doubled ? '₹ 2' : '₹ 1'} for each rupee of the share` },
        { title: 'Break-even price', text: `${k} ${upper ? '+' : '−'} ${total}${doubled ? ' ÷ 2' : ''} = ${rs(k + sign * need)}` },
      ],
      explanation: `${rs(k + sign * need)}. ${doubled ? 'On this side two options share the task of bringing back the whole cost.' : 'On this side one option has to bring back the cost of all three.'}`,
      answer: k + sign * need,
      errors: keyed(rng, [
        err(k + sign * (doubled ? total : total / 2), doubled ? 'Let one option bring back the whole cost.' : 'Let two options bring back the cost.', `${upper ? 'Above' : 'Below'} the exercise price ${doubled ? 'two options work' : 'only one option works'}.`),
        err(k + sign * one, 'Used the cost of a straddle.', `A ${low(m)} has three options.`),
        err(k - sign * need, 'Gave a price on the wrong side.', `The question asks for the ${upper ? 'higher' : 'lower'} price.`),
        err(k + sign * tidy(total / 3), 'Shared the cost among three options.', 'Not all three can be used at one price.'),
      ].filter((x) => Number.isInteger(tidy(x.value * 100))), 2),
    };
  }, 80),
  check(q) {
    const b = readBoard(q);
    const [nc, np] = asked(q) === 'strip' ? [1, 2] : [2, 1];
    const paid = nc * b.calls[1] + np * b.puts[1];
    return /the higher of/.test(q.prompt.text) ? b.strikes[1] + paid / nc : b.strikes[1] - paid / np;
  },
});

const stripResult = resultTemplate({
  id: 'R05.result-of-a-strip-or-strap',
  conceptId: 'c3',
  difficulty: 'medium',
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(['strip', 'strap'] as const);
    const legs = legsOf(m, b);
    const [who, lot] = [pickPerson(rng), pickLot(rng)];
    const total = cost(m, b);
    const up = rng.bool();
    const e = b.spot + (up ? 1 : -1) * rng.int(6, Math.round(total * 1.5));
    const twice = (m === 'strap') === up;
    const pay = payOff(legs, e);
    const answer = (pay - total) * lot;
    if (answer === 0) return null;
    const d = Math.abs(e - b.spot);
    return {
      text: `${intro(pickShare(rng), b)} ${who} buys ${built(m, b)}, with one contract of ${lot} shares of the single option and two of the other. At expiry the share costs ${rs(e)}. What is the result for ${who}?`,
      tables: [quotes(b)],
      conventions: [STRIP, BOARD_NOTE],
      hints: ['Which options are used at this price, and how many of them does the mixture hold?'],
      working: [
        { title: 'Paid per share', text: costText(m, b) },
        { title: 'Pay-off per share', text: `${twice ? '2 × ' : ''}(${up ? `${e} − ${b.strikes[1]}` : `${b.strikes[1]} − ${e}`}) = ${rs(pay)}` },
        { title: 'Result', text: `(${pay} − ${total}) × ${lot} = ${rs(answer)}` },
      ],
      explanation: `${who} makes ${way(answer)}. ${twice ? 'The share moved to the side on which two options work.' : 'The share moved to the side on which one option works.'}`,
      answer,
      errors: keyed(rng, [
        err(((twice ? d : 2 * d) - total) * lot, twice ? 'Used one option instead of two.' : 'Used two options instead of one.', `A ${low(m)} has ${m === 'strip' ? 'two puts and one call' : 'two calls and one put'}.`),
        err((pay - b.calls[1] - b.puts[1]) * lot, 'Paid for two options only.', 'Three were bought.'),
        err(((twice ? d : 2 * d) - (m === 'strip' ? 2 * b.calls[1] + b.puts[1] : b.calls[1] + 2 * b.puts[1])) * lot, 'Exchanged strip and strap.', STRIP),
        err(pay * lot, 'Left out the premiums.', `${rs(total)} a share was paid.`),
        err(-answer, 'Gave the result of the writer.', `${who} is the buyer.`),
      ], 3),
    };
  }, 60),
  check(q) {
    const b = readBoard(q);
    const e = Number((/At expiry the share costs ₹ ([\d,]+)/.exec(q.prompt.text)?.[1] ?? 'NaN').replace(/,/g, ''));
    const [nc, np] = asked(q) === 'strip' ? [1, 2] : [2, 1];
    return (nc * (Math.max(0, e - b.strikes[1]) - b.calls[1]) + np * (Math.max(0, b.strikes[1] - e) - b.puts[1])) * grab(q, /contract of (\d+) shares/);
  },
});

const PC: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Rates in the options are rounded to one decimal place.' };
const moveNeeded = figureTemplate({
  id: 'R05.move-that-a-strangle-needs',
  conceptId: 'c2',
  difficulty: 'complex',
  format: PC,
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const total = cost('strangle', b);
    const [down, up] = [b.strikes[0] - total, b.strikes[2] + total];
    const rise = rng.bool();
    const pc = (x: number) => (100 * x) / b.spot;
    const answer = pc(rise ? up - b.spot : b.spot - down);
    if (Math.abs(((answer * 10) % 1) - 0.5) < 0.02) return null;
    const part = rise ? b.calls[2] : b.puts[0];
    return {
      text: `${intro(pickShare(rng), b)} ${pickPerson(rng)} buys ${built('strangle', b)}. By how many per cent does the share have to ${rise ? 'rise' : 'fall'} from its price of today before the strangle begins to gain at expiry?`,
      tables: [quotes(b)],
      conventions: [BOARD_NOTE],
      hints: ['Find the break-even price on this side first.'],
      working: [
        { title: 'Both premiums', text: costText('strangle', b) },
        { title: 'Break-even price', text: rise ? `${b.strikes[2]} + ${total} = ${rs(up)}` : `${b.strikes[0]} − ${total} = ${rs(down)}` },
        { title: 'Move from today', text: `${rs(Math.abs((rise ? up : down) - b.spot))} ÷ ${rs(b.spot)} = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `${toDecimals(answer, 1)}%. The share first has to reach the exercise price of the ${rise ? 'call' : 'put'} and then to earn back both premiums.`,
      answer,
      errors: keyed(rng, [
        err(pc(total), 'Left out the way to the exercise price.', `Between ${rs(b.strikes[0])} and ${rs(b.strikes[2])} neither option brings anything.`),
        err(pc(b.gap), 'Stopped at the exercise price.', 'There the premiums are still lost.'),
        err(pc(b.gap + part), 'Used one premium only.', 'Both options were paid for.'),
        err(pc(b.calls[1] + b.puts[1] + b.gap), 'Took the premiums at the middle exercise price.', 'A strangle uses the outer ones.'),
        err((100 * (b.gap + total)) / (rise ? b.strikes[2] : b.strikes[0]), 'Divided by the exercise price.', 'The move is measured from the price of today.'),
      ], 5),
    };
  }, 60),
  check(q) {
    const b = readBoard(q);
    const e = profile(legsOf('strangle', b)).even as [number, number];
    return 100 * Math.abs((/ to rise from /.test(q.prompt.text) ? e[1] : e[0]) / b.spot - 1);
  },
});

const between = (a: number, b: number) => `Between ${rs(a)} and ${rs(b)}`;
const writerRange = computedTextTemplate({
  id: 'R05.prices-at-which-the-writer-gains',
  conceptId: 'c2',
  difficulty: 'complex',
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(['straddle', 'strangle'] as const);
    const total = cost(m, b);
    const [kp, kc] = m === 'straddle' ? [b.strikes[1], b.strikes[1]] : [b.strikes[0], b.strikes[2]];
    const [c, p] = m === 'straddle' ? [b.calls[1], b.puts[1]] : [b.calls[2], b.puts[0]];
    const who = pickPerson(rng);
    const key = rng.int(0, 1);
    const wrong = [
      err(between(kp - p, kc + c), 'Used one premium on each side.', 'Only one option can be used against the writer, and both premiums were received.', key === 0 ? true : undefined),
      m === 'straddle'
        ? err(between(b.strikes[0] - b.calls[2] - b.puts[0], b.strikes[2] + b.calls[2] + b.puts[0]), 'Took the options of a strangle.', 'Both options of a straddle have the same exercise price.', key === 1 ? true : undefined)
        : err(between(kp, kc), 'Took the prices at which neither option is used.', 'Outside this range the premiums still make up for some of the loss.', key === 1 ? true : undefined),
      m === 'straddle' ? err(between(b.strikes[0], b.strikes[2]), 'Took the outer exercise prices of the table.', 'They play no part in a straddle at the middle price.') : err(between(b.spot - total, b.spot + total), 'Counted from the share price of today.', 'Pay-offs are counted from the exercise prices.'),
    ];
    const correct = between(kp - total, kc + total);
    if (new Set([correct, ...wrong.map((w) => w.value)]).size < 4) return null;
    return {
      text: `${intro(pickShare(rng), b)} ${who} owns no share and writes ${built(m, b)}. At which share prices at expiry does ${who} gain?`,
      tables: [quotes(b)],
      conventions: [BOARD_NOTE],
      hints: ['The writer has received both premiums. How far may the share run before they are used up?'],
      working: [
        { title: 'Received', text: costText(m, b) },
        { title: 'Lower end', text: `${kp} − ${total} = ${rs(kp - total)}` },
        { title: 'Higher end', text: `${kc} + ${total} = ${rs(kc + total)}` },
      ],
      explanation: `${correct}. Above this range the loss has no limit, below it the loss can grow until the share is worth nothing.`,
      correct,
      errors: wrong,
    };
  }, 60),
  check(q) {
    const e = profile(turned(legsOf(asked(q), readBoard(q)))).even as [number, number];
    return between(e[0], e[1]);
  },
});

const chances = resultTemplate({
  id: 'R05.average-result-with-given-chances',
  conceptId: 'c2',
  difficulty: 'complex',
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(['straddle', 'straddle', 'strangle'] as const);
    const total = cost(m, b);
    const far = Math.round((total * rng.pick([1.2, 1.4, 1.6, 2])) / 10) * 10;
    const ends = [b.spot - far, b.spot, b.spot + far];
    const mid = rng.pick([20, 30, 40, 50, 60]);
    const low3 = rng.step(10, 90 - mid, 10);
    const ps = [low3, mid, 100 - mid - low3];
    const lot = 100 * rng.int(1, 4);
    const legs = legsOf(m, b);
    const pays = ends.map((e) => payOff(legs, e));
    const mean = pays.reduce((s, x, i) => s + (x * (ps[i] as number)) / 100, 0);
    const answer = tidy((mean - total) * lot);
    if (!Number.isInteger(answer) || answer === 0 || Math.abs(mean - total) < 1) return null;
    const who = pickPerson(rng);
    const one = m === 'straddle' ? b.calls[1] : b.calls[2];
    const plain = pays.reduce((s, x) => s + x, 0) / 3;
    return {
      text: `${intro(pickShare(rng), b)} ${who} buys ${built(m, b)}, with one contract of ${lot} shares of each option, and expects these prices at expiry:\n${ends.map((e, i) => `- ${rs(e)} with a chance of ${ps[i] as number}%`).join('\n')}\n\nWhat result does ${who} expect on average?`,
      tables: [quotes(b)],
      conventions: [BOARD_NOTE],
      hints: ['Find the pay-off in each case, weigh it with its chance, and take the premiums off once.'],
      working: [
        { title: 'Pay-offs per share', text: ends.map((e, i) => `${rs(e)}: ${rs(pays[i] as number)}`).join(', ') },
        { title: 'Average pay-off', text: `${pays.map((x, i) => `${x} × ${(ps[i] as number) / 100}`).join(' + ')} = ${rs(mean)}` },
        { title: 'Result', text: `(${tidy(mean)} − ${total}) × ${lot} = ${rs(answer)}` },
      ],
      explanation: `On average ${who} expects ${way(answer)}. ${answer > 0 ? 'The view differs from that of the market, or the premiums would be higher.' : 'The large moves are too rare, or too small, to earn back both premiums.'}`,
      answer,
      errors: keyed(rng, [
        err(mean * lot, 'Left out the premiums.', `${rs(total)} a share was paid.`),
        err(Math.round((mean - one) * lot), 'Took off the premium of the call only.', 'Both options were bought.'),
        err(Math.round((plain - total) * lot), 'Took the plain average of the three cases.', 'The chances differ.'),
        err(-answer, 'Gave the result of the writer.', `${who} is the buyer.`),
        err(-total * lot, 'Took the middle price for certain.', 'The other two prices bring a pay-off.'),
      ].filter((x) => x.value !== 0), 3),
    };
  }, 200),
  check(q) {
    const [b, m] = [readBoard(q), asked(q)];
    const legs = legsOf(m, b);
    const cases = [...q.prompt.text.matchAll(/- ₹ ([\d,]+) with a chance of (\d+)%/g)].map((x) => [Number((x[1] as string).replace(/,/g, '')), Number(x[2]) / 100] as const);
    return cases.reduce((s, [e, p]) => s + p * resultAt(legs, e), 0) * grab(q, /contract of (\d+) shares/);
  },
});

const extra = figureTemplate({
  id: 'R05.from-where-a-second-option-pays',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEE,
  build: evenly((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(['strip', 'strap'] as const);
    const [k, c, p] = [b.strikes[1], b.calls[1], b.puts[1]];
    const sign = m === 'strap' ? 1 : -1;
    const add = m === 'strap' ? c : p;
    const [x, y] = [pickPerson(rng), pickPerson(rng)];
    if (x === y) return null;
    return {
      text: `${intro(pickShare(rng), b)} ${x} buys a straddle at ${rs(k)}. ${y} buys ${built(m, b)}. ${m === 'strap' ? 'Above' : 'Below'} which share price at expiry does ${y} do better than ${x}?`,
      tables: [table(['Exercise price', 'Call', 'Put'], [[rs(k), rs(c), rs(p)]])],
      conventions: [STRIP, 'Each option is for the same number of shares. Ignore interest on the premiums, tax and dealing costs.'],
      hints: [`What does ${y} hold that ${x} does not?`],
      working: [
        { title: 'Difference', text: `${y} holds one more ${m === 'strap' ? 'call' : 'put'}, which cost ${rs(add)}` },
        { title: 'It pays for itself at', text: `${k} ${sign > 0 ? '+' : '−'} ${add} = ${rs(k + sign * add)}` },
      ],
      explanation: `${m === 'strap' ? 'Above' : 'Below'} ${rs(k + sign * add)}. All else is the same in both mixtures. So only the second ${m === 'strap' ? 'call' : 'put'} has to earn back its premium.`,
      answer: k + sign * add,
      errors: keyed(rng, [
        err(k + sign * (c + p), 'Gave the break-even price of the straddle.', `There ${x} has nil. The question compares both.`),
        err(k + sign * (m === 'strap' ? (2 * c + p) / 2 : (c + 2 * p) / 2), `Gave the break-even price of the ${m}.`, `There ${y} has nil. The question compares both.`),
        err(k - sign * add, 'Went to the wrong side.', `A ${m === 'strap' ? 'call pays above' : 'put pays below'} its exercise price.`),
        err(k, 'Left out the price of the second option.', `It cost ${rs(add)}.`),
        err(k + sign * (m === 'strap' ? p : c), `Used the premium of the ${m === 'strap' ? 'put' : 'call'}.`, `The second ${m === 'strap' ? 'call' : 'put'} makes the difference.`),
      ].filter((e) => Number.isInteger(e.value)), 5),
    };
  }),
  check(q) {
    const [k, c, p] = (rowsOf(q)[0] as string[]).map(cellValue) as [number, number, number];
    return / buys a strap /.test(q.prompt.text) ? k + c : k - p;
  },
});

export const swingTemplates: Template[] = [result, swingEven, stripEven, stripResult, moveNeeded, writerRange, chances, extra].map((t) => twoMarks(t as Template));
export { built, intro, between, nos };
