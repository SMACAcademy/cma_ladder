/** R05 figure templates on bull and bear spreads, the butterfly, the collar and the box. */
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import type { FigureFormat } from '../shared/objective';
import { formatRupees } from '@/engine/math/money';
import { PAISE, RUPEE, computedTextTemplate, dec, err, f4, figureTemplate, grab, keyed, patiently, pickLot, pickPerson, pickShare, resultTemplate, rs, sums, tidy, twoMarks, way } from './R04.shared';
import { BOARD_NOTE, legsOf, netPremium, payOff, pickBoard, profile, quotes, readBoard, resultAt, type Board, type Mix } from './R05.shared';
import { between, intro } from './R05.swings';

type Spread = 'bullCalls' | 'bullPuts' | 'bearCalls' | 'bearPuts';
const FOUR: readonly Spread[] = ['bullCalls', 'bullPuts', 'bearCalls', 'bearPuts'];
const kindOf = (m: Spread) => (m.endsWith('Calls') ? 'call' : 'put');
const viewOf = (m: Spread) => (m.startsWith('bull') ? 'bull' : 'bear');
/** 'a bull spread with calls at ₹ 480 and ₹ 520' */
const named = (m: Spread, b: Board) => `a ${viewOf(m)} spread with ${kindOf(m)}s at ${rs(b.strikes[0])} and ${rs(b.strikes[2])}`;
const premiums = (m: Spread, b: Board): [number, number] => (kindOf(m) === 'call' ? [b.calls[0], b.calls[2]] : [b.puts[0], b.puts[2]]);
/** Which one is bought: a bull always buys the lower price, a bear the higher one. */
const legsText = (m: Spread, b: Board) => {
  const [lo, hi] = premiums(m, b);
  const [x, y] = viewOf(m) === 'bull' ? [0, 2] : [2, 0];
  const p = (i: number) => (i === 0 ? lo : hi);
  return `Buy the ${kindOf(m)} at ${rs(b.strikes[x as 0])} for ${p(x)}, write the ${kindOf(m)} at ${rs(b.strikes[y as 0])} for ${p(y)}`;
};
const readSpread = (q: { prompt: { text: string } }): Spread => {
  const m = /a (bull|bear) spread with (call|put)s/.exec(q.prompt.text);
  return `${m?.[1] as 'bull'}${m?.[2] === 'call' ? 'Calls' : 'Puts'}` as Spread;
};
const readEnd = (q: { prompt: { text: string } }) => Number((/At expiry the share costs ₹ ([\d,]+)/.exec(q.prompt.text)?.[1] ?? 'NaN').replace(/,/g, ''));

const START: FigureFormat = { dp: 0, signed: true, text: (n) => `${n < 0 ? 'Pays' : 'Gets'} ${formatRupees(Math.abs(n))}`, roundingNote: 'Amounts in the options are in whole rupees.' };
const atStart = resultTemplate({
  id: 'R05.paid-or-received-at-the-start',
  conceptId: 'c1',
  difficulty: 'easy',
  format: START,
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(FOUR);
    const [who, lot] = [pickPerson(rng), pickLot(rng)];
    const [lo, hi] = premiums(m, b);
    const net = -netPremium(legsOf(m, b)) * lot;
    const [buy, sell] = viewOf(m) === 'bull' ? [lo, hi] : [hi, lo];
    const [kb, kw] = viewOf(m) === 'bull' ? [b.strikes[0], b.strikes[2]] : [b.strikes[2], b.strikes[0]];
    return {
      text: `${intro(pickShare(rng), b)} ${who} buys one contract of ${kindOf(m)}s with an exercise price of ${rs(kb)} and writes one contract of ${kindOf(m)}s with an exercise price of ${rs(kw)}. Each contract is for ${lot} shares. What does ${who} pay or get today, in all?`,
      tables: [quotes(b)],
      conventions: ['Premiums are per share. Leave the margin for the written option and dealing costs out.'],
      hints: ['A bought option costs its premium, a written one brings it in.'],
      working: [
        { title: 'Bought', text: `−${buy}` },
        { title: 'Written', text: `+${sell}` },
        { title: 'One contract each', text: `(${sell} − ${buy}) × ${lot} = ${rs(net)}` },
      ],
      explanation: `${START.text(net)}. This is a ${viewOf(m)} spread with ${kindOf(m)}s. ${net > 0 ? 'It brings in money today, but may cost more than that at expiry.' : 'The option that is written pays for a part of the one that is bought.'}`,
      answer: net,
      errors: keyed(rng, [
        err(-net, 'Mixed up the bought and the written option.', 'The premium of a written option is received.'),
        err(-(buy + sell) * lot, 'Added the two premiums.', 'One is paid, the other is received.'),
        err(-buy * lot, 'Left out the written option.', `It brings in ${rs(sell)} a share.`),
        err(net / lot, 'Gave the sum for one share.', `The contracts are for ${lot} shares.`),
      ], 2),
    };
  }, 60),
  check(q) {
    const b = readBoard(q);
    const row = kindOf(/contract of calls/.test(q.prompt.text) ? 'bullCalls' : 'bullPuts') === 'call' ? b.calls : b.puts;
    const [, bought, wrote] = sums(q) as [number, number, number];
    const p = (k: number) => row[b.strikes.indexOf(k) as 0];
    return (p(wrote) - p(bought)) * grab(q, /for (\d+) shares/);
  },
});

/** Result of a spread at expiry, bull or bear. */
const spreadResult = (id: string, conceptId: string, difficulty: 'easy' | 'medium', pickFrom: readonly Spread[]) => resultTemplate({
  id, conceptId, difficulty,
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(pickFrom);
    const legs = legsOf(m, b);
    const [who, lot] = [pickPerson(rng), pickLot(rng)];
    const [lo, hi] = [b.strikes[0], b.strikes[2]];
    const zone = rng.pick(['below', 'between', 'between', 'above'] as const);
    const e = zone === 'below' ? lo - rng.int(5, 50) : zone === 'above' ? hi + rng.int(5, 50) : rng.int(lo + 4, hi - 4);
    const net = netPremium(legs);
    const pay = payOff(legs, e);
    const answer = (pay - net) * lot;
    if (answer === 0) return null;
    const call = kindOf(m) === 'call';
    const leg = (k: number) => Math.max(0, call ? e - k : k - e);
    const s = viewOf(m) === 'bull' ? 1 : -1;
    const sign = (x: number) => (x < 0 ? `−${-x}` : String(x));
    const oneOnly = (s > 0 ? leg(lo) : leg(hi)) - net;
    return {
      text: `${intro(pickShare(rng), b)} ${who} sets up ${named(m, b)}, with one contract of ${lot} shares of each option. At expiry the share costs ${rs(e)}. What is the result for ${who}?`,
      tables: [quotes(b)],
      conventions: [BOARD_NOTE],
      hints: [`A ${viewOf(m)} spread buys the ${viewOf(m) === 'bull' ? 'lower' : 'higher'} exercise price and writes the ${viewOf(m) === 'bull' ? 'higher' : 'lower'} one.`, 'Take both pay-offs with their signs.'],
      working: [
        { title: 'Set-up', text: `${legsText(m, b)}: ${net > 0 ? `${rs(net)} paid` : `${rs(-net)} received`}` },
        { title: 'Pay-offs per share', text: `Option at ${rs(lo)}: ${sign(s * leg(lo))}. Option at ${rs(hi)}: ${sign(-s * leg(hi))}. Together ${sign(pay)}` },
        { title: 'Result', text: `(${sign(pay)} ${net > 0 ? '−' : '+'} ${Math.abs(net)}) × ${lot} = ${rs(answer)}` },
      ],
      explanation: `${who} makes ${way(answer)}. ${zone === 'between' ? 'Between the two exercise prices only one option is used.' : `${zone === 'below' ? 'Below' : 'Above'} both exercise prices the result no longer changes with the share price.`}`,
      answer,
      errors: keyed(rng, [
        err((oneOnly) * lot, 'Left out the pay-off of the written option.', 'Its holder uses it at this price.'),
        err((pay + net) * lot, 'Gave the net premium the wrong sign.', net > 0 ? 'More was paid than received.' : 'More was received than paid.'),
        err(pay * lot, 'Left out the premiums.', `The net premium is ${rs(Math.abs(net))} a share.`),
        err(-answer, `Built a ${viewOf(m) === 'bull' ? 'bear' : 'bull'} spread.`, `A ${viewOf(m)} spread buys the ${viewOf(m) === 'bull' ? 'lower' : 'higher'} exercise price.`),
        err((pay - premiums(m, b)[0] - premiums(m, b)[1]) * lot, 'Added the two premiums.', 'One is paid, the other is received.'),
      ].filter((x) => x.value !== 0 && x.value !== answer), 3),
    };
  }, 60),
  check(q) {
    return resultAt(legsOf(readSpread(q), readBoard(q)), readEnd(q)) * grab(q, /contract of (\d+) shares/);
  },
});
const bullResult = spreadResult('R05.result-of-a-bull-spread', 'c4', 'easy', ['bullCalls', 'bullPuts']);
const bearResult = spreadResult('R05.result-of-a-bear-spread', 'c5', 'medium', ['bearCalls', 'bearPuts']);

const edge = figureTemplate({
  id: 'R05.largest-gain-or-loss-of-a-spread',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEE,
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(FOUR);
    const [who, lot] = [pickPerson(rng), pickLot(rng)];
    const asksGain = rng.bool();
    const [lo, hi] = premiums(m, b);
    const net = netPremium(legsOf(m, b));
    const width = b.strikes[2] - b.strikes[0];
    const each = asksGain ? (net > 0 ? width - net : -net) : net > 0 ? net : width + net;
    const other = width - each;
    if (each === other || each <= 0) return null;
    return {
      text: `${intro(pickShare(rng), b)} ${who} sets up ${named(m, b)}, with one contract of ${lot} shares of each option. What is the largest possible ${asksGain ? 'gain' : 'loss'}?`,
      tables: [quotes(b)],
      conventions: [BOARD_NOTE],
      hints: ['Look at a price below both exercise prices and at one above both.'],
      working: [
        { title: 'Set-up', text: `${legsText(m, b)}: net ${net > 0 ? `${rs(net)} paid` : `${rs(-net)} received`}` },
        { title: 'Outer results per share', text: net > 0 ? `Both options lapse: −${net}. Both are used: ${width} − ${net} = ${width - net}` : `Both options lapse: +${-net}. Both are used: −${width} + ${-net} = −${width + net}` },
        { title: `Largest ${asksGain ? 'gain' : 'loss'}`, text: `${each} × ${lot} = ${rs(each * lot)}` },
      ],
      explanation: `${rs(each * lot)}, or ${rs(each)} a share. Largest gain and largest loss add up to the difference of the exercise prices, ${rs(width)} a share.`,
      answer: each * lot,
      errors: keyed(rng, [
        err(other * lot, `Gave the largest ${asksGain ? 'loss' : 'gain'}.`, `It is ${rs(other)} a share. The question asks for the other end.`),
        err(width * lot, 'Left out the premiums.', `The net premium of ${rs(Math.abs(net))} shifts both ends.`),
        err((width + Math.abs(net)) * lot, 'Added the net premium to the difference of the prices.', 'It has to be taken off.'),
        err(Math.abs(width - lo - hi) * lot, 'Took both premiums off the difference of the prices.', 'One is paid, the other is received.'),
        err((lo + hi) * lot, 'Added the two premiums.', 'One is paid, the other is received.'),
      ].filter((x) => x.value > 0), 5),
    };
  }, 60),
  check(q) {
    const e = profile(legsOf(readSpread(q), readBoard(q)));
    return (/largest possible gain/.test(q.prompt.text) ? e.most : -e.least) * grab(q, /contract of (\d+) shares/);
  },
});

const spreadEven = figureTemplate({
  id: 'R05.break-even-of-a-spread',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEE,
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const m = rng.pick(FOUR);
    const call = kindOf(m) === 'call';
    const [lo, hi] = premiums(m, b);
    const net = Math.abs(lo - hi);
    const [k, far] = call ? [b.strikes[0], b.strikes[2]] : [b.strikes[2], b.strikes[0]];
    const sign = call ? 1 : -1;
    const answer = k + sign * net;
    if (answer === b.spot) return null;
    return {
      text: `${intro(pickShare(rng), b)} ${pickPerson(rng)} sets up ${named(m, b)}. At which share price at expiry is the result nil?`,
      tables: [quotes(b)],
      conventions: [BOARD_NOTE],
      hints: ['Between the two exercise prices only one of the options pays. Which one?'],
      working: [
        { title: 'Net premium', text: `${Math.max(lo, hi)} − ${Math.min(lo, hi)} = ${rs(net)}` },
        { title: 'Option that pays in between', text: `The ${kindOf(m)} at ${rs(k)}` },
        { title: 'Break-even price', text: `${k} ${sign > 0 ? '+' : '−'} ${net} = ${rs(answer)}` },
      ],
      explanation: `${rs(answer)}. With calls the break-even price is the lower exercise price plus the net premium, with puts the higher one less the net premium. This holds for bull and bear spreads.`,
      answer,
      errors: keyed(rng, [
        err(far - sign * net, 'Started from the other exercise price.', `Between the two prices only the ${kindOf(m)} at ${rs(k)} pays.`),
        err(k + sign * (call ? lo : hi), 'Used the premium of one option only.', 'The other premium has to be set against it.'),
        err(k - sign * net, 'Went the wrong way.', `The ${kindOf(m)} pays ${call ? 'above' : 'below'} its exercise price.`),
        err(b.spot + sign * net, 'Started from the share price of today.', 'Pay-offs are counted from the exercise price.'),
      ], 3),
    };
  }, 60),
  check(q) {
    return profile(legsOf(readSpread(q), readBoard(q))).even[0] ?? NaN;
  },
});

const hidden = figureTemplate({
  id: 'R05.premium-behind-a-spread',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEE,
  build: patiently((rng: Rng) => {
    const k = rng.step(300, 900, 20);
    const lot = pickLot(rng);
    const [loss, gain] = [rng.int(8, 30), rng.int(10, 45)];
    const width = loss + gain;
    if (width % 5 !== 0 || loss === gain) return null;
    const calls = rng.bool();
    const other = rng.int(4, 20);
    // With calls the investor paid the loss, with puts the investor received the gain.
    const answer = calls ? other + loss : other + gain;
    const [who, firm] = [pickPerson(rng), pickShare(rng)];
    return {
      text: `${who} holds a bull spread with ${calls ? 'calls' : 'puts'} on the share of ${firm}, one contract of ${lot} shares of each option. The lower exercise price is ${rs(k)}. The largest gain is ${rs(gain * lot)} and the largest loss ${rs(loss * lot)}. The ${calls ? 'call that was written' : 'put that was bought'} had a premium of ${rs(other)} a share. What was the premium of the other option per share?`,
      conventions: [BOARD_NOTE],
      hints: [calls ? 'When is the largest loss made, and what is it made of?' : 'When is the largest gain made, and what is it made of?'],
      working: [
        { title: 'Per share', text: `Largest gain ${gain}, largest loss ${loss}` },
        { title: calls ? 'Net premium paid' : 'Net premium received', text: calls ? `If both calls lapse, the net premium is lost: ${rs(loss)}` : `If both puts lapse, the net premium is kept: ${rs(gain)}` },
        { title: 'Other premium', text: `${other} + ${calls ? loss : gain} = ${rs(answer)}` },
      ],
      explanation: `${rs(answer)}. A bull spread with ${calls ? 'calls costs money at the start: that is its largest loss' : 'puts brings in money at the start: that is its largest gain'}. The higher exercise price is ${k} + ${loss} + ${gain} = ${rs(k + width)}.`,
      answer,
      errors: keyed(rng, [
        err(calls ? other + gain : other + loss, `Used the largest ${calls ? 'gain' : 'loss'}.`, `The net premium of a bull spread with ${calls ? 'calls is its largest loss' : 'puts is its largest gain'}.`),
        err(Math.abs(answer - 2 * other), 'Took the known premium off.', `The option that is ${calls ? 'bought' : 'written'} is the dearer one.`),
        err(calls ? loss : gain, 'Gave the net premium.', 'It is the difference of the two premiums.'),
        err(other + width, 'Used the difference of the exercise prices.', 'Largest gain and loss together show the width, not the net premium.'),
      ].filter((x) => x.value > 0), 3),
    };
  }, 80),
  check(q) {
    const [, gain, loss, p] = sums(q) as [number, number, number, number];
    const lot = grab(q, /contract of (\d+) shares/);
    return p + (/with calls/.test(q.prompt.text) ? loss : gain) / lot;
  },
});

const butterflyText = (b: Board) => `a butterfly with calls at ${rs(b.strikes[0])}, ${rs(b.strikes[1])} and ${rs(b.strikes[2])}`;
const butterflyCost = (b: Board) => `${b.calls[0]} − 2 × ${b.calls[1]} + ${b.calls[2]} = ${rs(netPremium(legsOf('butterfly', b)))}`;
const FLY_NOTE = 'The butterfly is bought: one call each at the two outer prices is bought, two calls at the middle price are written.';
const butterfly = resultTemplate({
  id: 'R05.result-of-a-butterfly',
  conceptId: 'c6',
  difficulty: 'medium',
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const legs = legsOf('butterfly', b);
    const net = netPremium(legs);
    const [who, lot] = [pickPerson(rng), pickLot(rng)];
    const zone = rng.pick(['left', 'right', 'right', 'out'] as const);
    const e = zone === 'left' ? b.strikes[0] + rng.int(3, b.gap - 2) : zone === 'right' ? b.strikes[1] + rng.int(2, b.gap - 3) : b.strikes[2] + rng.int(8, 40);
    const pay = payOff(legs, e);
    const answer = (pay - net) * lot;
    if (answer === 0) return null;
    const c = b.strikes.map((k) => Math.max(0, e - k)) as [number, number, number];
    return {
      text: `${intro(pickShare(rng), b)} ${who} buys ${butterflyText(b)}, with contracts of ${lot} shares. At expiry the share costs ${rs(e)}. What is the result for ${who}?`,
      tables: [quotes(b)],
      conventions: [FLY_NOTE, BOARD_NOTE],
      hints: ['Four calls: find what each brings or costs at this price.'],
      working: [
        { title: 'Net premium per share', text: butterflyCost(b) },
        { title: 'Pay-off per share', text: `${c[0]} − 2 × ${c[1]} + ${c[2]} = ${rs(pay)}` },
        { title: 'Result', text: `(${pay} − ${net}) × ${lot} = ${rs(answer)}` },
      ],
      explanation: `${who} makes ${way(answer)}. ${zone === 'out' ? 'Above the highest exercise price the four calls cancel out, and the net premium is lost.' : `The largest gain, ${rs(b.gap - net)} a share, would come at ${rs(b.strikes[1])}.`}`,
      answer,
      errors: keyed(rng, [
        err((c[0] - c[1] + c[2] - net) * lot, 'Counted one written call at the middle price.', 'Two were written.'),
        err(pay === 0 ? (c[0] - 2 * c[1] - net) * lot : pay * lot, pay === 0 ? 'Left out the call at the highest price.' : 'Left out the net premium.', pay === 0 ? 'It is used at this price as well.' : `${rs(net)} a share was paid.`),
        err((c[0] - net) * lot, 'Looked at the lowest call only.', 'Each of the four calls counts, with its premium.'),
        err((b.gap - net) * lot, 'Gave the largest gain.', `It comes only at ${rs(b.strikes[1])}.`),
        err(-answer, 'Gave the result of someone who sells the butterfly.', `${who} buys it.`),
      ].filter((x) => x.value !== answer && x.value !== 0), 5),
    };
  }, 60),
  check(q) {
    return resultAt(legsOf('butterfly', readBoard(q)), readEnd(q)) * grab(q, /contracts of (\d+) shares/);
  },
});

const butterflyRange = computedTextTemplate({
  id: 'R05.prices-at-which-a-butterfly-gains',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const net = netPremium(legsOf('butterfly', b));
    const [lo, mid, hi] = b.strikes;
    const key = rng.int(0, 1);
    const options = [
      err(between(lo, hi), 'Took the outer exercise prices.', 'Close to them the pay-off does not yet cover the net premium.', key === 0 ? true : undefined),
      err(between(mid - net, mid + net), 'Counted from the middle exercise price.', 'The pay-off begins at the outer prices and is highest in the middle.', key === 1 ? true : undefined),
      err(between(lo - net, hi + net), 'Went outwards from the outer prices.', 'Out there all four calls lapse or cancel, and the net premium is lost.'),
    ];
    const correct = between(lo + net, hi - net);
    if (new Set([correct, ...options.map((x) => x.value)]).size < 4) return null;
    const who = pickPerson(rng);
    return {
      text: `${intro(pickShare(rng), b)} ${who} buys ${butterflyText(b)}. At which share prices at expiry does ${who} gain?`,
      tables: [quotes(b)],
      conventions: [FLY_NOTE, BOARD_NOTE],
      hints: ['From the lowest exercise price on, the pay-off grows by ₹ 1 for each rupee. When has it covered the net premium?'],
      working: [
        { title: 'Net premium', text: butterflyCost(b) },
        { title: 'Lower end', text: `${lo} + ${net} = ${rs(lo + net)}` },
        { title: 'Higher end', text: `${hi} − ${net} = ${rs(hi - net)}` },
      ],
      explanation: `${correct}. The largest gain is ${b.gap} − ${net} = ${rs(b.gap - net)} a share at ${rs(mid)}, the largest loss ${rs(net)} a share outside ${rs(lo)} and ${rs(hi)}.`,
      correct,
      errors: options,
    };
  }, 60),
  check(q) {
    const e = profile(legsOf('butterfly', readBoard(q))).even as [number, number];
    return between(e[0], e[1]);
  },
});

const collarText = (b: Board) => `a put at ${rs(b.strikes[0])} and writes a call at ${rs(b.strikes[2])}`;
const collar = resultTemplate({
  id: 'R05.result-with-a-collar',
  conceptId: 'c7',
  difficulty: 'medium',
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const [who, lot] = [pickPerson(rng), pickLot(rng)];
    const net = b.puts[0] - b.calls[2];
    const zone = rng.pick(['below', 'above', 'between'] as const);
    const e = zone === 'below' ? b.strikes[0] - rng.int(10, 70) : zone === 'above' ? b.strikes[2] + rng.int(10, 70) : b.spot + rng.pick([-1, 1]) * rng.int(3, b.gap - 4);
    const end = Math.min(Math.max(e, b.strikes[0]), b.strikes[2]);
    const each = end - b.spot - net;
    if (each === 0 || net === 0) return null;
    return {
      text: `${intro(pickShare(rng), b)} ${who} holds ${lot} shares. On all of them ${who} buys ${collarText(b)}. At expiry the share costs ${rs(e)}. What is the result of shares and options together, measured from today?`,
      tables: [quotes(b)],
      conventions: [BOARD_NOTE],
      hints: ['At which price do the shares leave: in the market, through the put, or through the call?'],
      working: [
        { title: 'Net premium per share', text: `Put −${b.puts[0]}, call +${b.calls[2]}: ${rs(-net)}` },
        { title: 'Shares go for', text: `${rs(end)}${zone === 'below' ? ', through the put' : zone === 'above' ? ', through the call' : ', as neither option is used'}` },
        { title: 'Result', text: `(${end} − ${b.spot} ${net > 0 ? '−' : '+'} ${Math.abs(net)}) × ${lot} = ${rs(each * lot)}` },
      ],
      explanation: `Together ${way(each * lot)}. With this collar the result always lies between ${rs((b.strikes[0] - b.spot - net) * lot)} and ${rs((b.strikes[2] - b.spot - net) * lot)}.`,
      answer: each * lot,
      errors: keyed(rng, [
        err((e - b.spot - net) * lot, 'Left out the pay-off of the option that is used.', `The shares go for ${rs(end)}.`),
        err((end - b.spot + net) * lot, 'Gave the net premium the wrong sign.', 'The put is paid for, the call brings money.'),
        err((end - b.spot) * lot, 'Left out the premiums.', `Net they are ${rs(-net)} a share.`),
        err((end - b.spot - b.puts[0]) * lot, 'Left out the premium of the call.', 'The writer receives it.'),
        err((e - b.spot) * lot, 'Looked at the bare shares.', 'Two options go with them.'),
      ].filter((x) => x.value !== 0 && x.value !== each * lot), 5),
    };
  }, 60),
  check(q) {
    return resultAt(legsOf('collar', readBoard(q)), readEnd(q)) * grab(q, /holds (\d+) shares/);
  },
});

const bounds = computedTextTemplate({
  id: 'R05.lowest-and-highest-worth-with-a-collar',
  conceptId: 'c7',
  difficulty: 'medium',
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const net = b.puts[0] - b.calls[2];
    if (net === 0) return null;
    const [lo, , hi] = b.strikes;
    const say = (x: number, y: number) => `${rs(x)} at least, ${rs(y)} at most`;
    const who = pickPerson(rng);
    const key = rng.int(0, 2);
    return {
      text: `${intro(pickShare(rng), b)} ${who} holds shares and, on each of them, buys ${collarText(b)}. What does ${who} have per share at expiry, after the premiums?`,
      tables: [quotes(b)],
      conventions: [BOARD_NOTE],
      hints: ['Lowest and highest sale price first, then the net premium on both.'],
      working: [
        { title: 'Net premium', text: `−${b.puts[0]} + ${b.calls[2]} = ${rs(-net)}` },
        { title: 'Lowest', text: `${lo} ${net > 0 ? '−' : '+'} ${Math.abs(net)} = ${rs(lo - net)}` },
        { title: 'Highest', text: `${hi} ${net > 0 ? '−' : '+'} ${Math.abs(net)} = ${rs(hi - net)}` },
      ],
      explanation: `${say(lo - net, hi - net)}. The put sets the floor, the call sets the cap, and the net premium shifts both.`,
      correct: say(lo - net, hi - net),
      errors: [
        err(say(lo, hi), 'Left out the premiums.', `Net they are ${rs(-net)} a share.`, key === 0 ? true : undefined),
        err(say(lo + net, hi + net), 'Gave the net premium the wrong sign.', 'The put is paid for, the call brings money.', key === 1 ? true : undefined),
        err(say(lo - b.puts[0], hi + b.calls[2]), 'Put each premium on one end only.', 'Both premiums change hands at every share price.', key === 2 ? true : undefined),
      ],
    };
  }, 60),
  check(q) {
    const e = profile(legsOf('collar', readBoard(q)));
    const s = readBoard(q).spot;
    return `${rs(s + e.least)} at least, ${rs(s + e.most)} at most`;
  },
});

const box = figureTemplate({
  id: 'R05.sure-gain-from-a-box-spread',
  conceptId: 'c1',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const [r, m] = [rng.pick([6, 8, 9, 10]), rng.pick([3, 4, 6])];
    const f = roundTo(Math.exp((-r / 100) * (m / 12)), 4);
    const width = b.strikes[2] - b.strikes[0];
    const p = b.puts[2] - b.puts[0];
    const cheap = rng.bool();
    // One quote is moved, so that both spreads together cost a few rupees too little or too much.
    const cost = Math.round(width * f) + (cheap ? -1 : 1) * rng.int(2, 6);
    const callLow = cost - p + b.calls[2];
    const answer = tidy(Math.abs(width * f - cost));
    if (callLow <= b.calls[1] || answer < 1.5 || callLow - b.calls[2] >= width || cost === width) return null;
    const board: Board = { ...b, calls: [callLow, b.calls[1], b.calls[2]] };
    return {
      text: `${intro(pickShare(rng), b)} All of them are European and end in ${m} months. A dealer looks at a bull spread with calls and a bear spread with puts, both at ${rs(b.strikes[0])} and ${rs(b.strikes[2])}, and buys or sells both together. ₹ 1 due in ${m} months is worth ₹ ${f4(f)} today. What sure gain can the dealer make, in money of today per share?`,
      tables: [quotes(board)],
      conventions: ['Premiums are per share. Ignore tax and dealing costs.'],
      hints: ['Add the pay-offs of both spreads for a low, a middle and a high share price.'],
      working: [
        { title: 'Cost of both spreads', text: `(${callLow} − ${b.calls[2]}) + (${b.puts[2]} − ${b.puts[0]}) = ${rs(cost)}` },
        { title: 'Pay-off of both at expiry, at any price', text: `${b.strikes[2]} − ${b.strikes[0]} = ${rs(width)}` },
        { title: 'Worth today', text: `${width} × ${f4(f)} = ${rs(roundTo(width * f, 2))}` },
        { title: 'Sure gain', text: cheap ? `They cost too little, so buy both: ${dec(width * f)} − ${cost} = ${rs(roundTo(answer, 2))}` : `They cost too much, so sell both: ${cost} − ${dec(width * f)} = ${rs(roundTo(answer, 2))}` },
      ],
      explanation: `${rs(roundTo(answer, 2))} a share, by ${cheap ? 'buying' : 'selling'} both. The two spreads together, a box spread, bring ${rs(width)} whatever the share does. So they must cost the present value of this sum.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(width - cost), 'Left out the discounting.', `The ${rs(width)} is due only in ${m} months.`),
        err(Math.abs(width - cost) * f, 'Discounted the cost as well.', 'The premiums change hands today.'),
        err(Math.abs((width / 2) * f - cost), 'Took the distance to the middle exercise price.', `The spreads run from ${rs(b.strikes[0])} to ${rs(b.strikes[2])}.`),
        err(Math.abs(width * f - (callLow - b.calls[2])), 'Left out the bear spread.', 'Only both spreads together have a fixed pay-off.'),
        err(Math.abs(width / f - cost), 'Divided by the factor.', 'A later sum is worth less today.'),
      ].filter((x) => x.value > 0), 2),
    };
  }, 160),
  check(q) {
    const b = readBoard(q);
    const f = Number(/is worth ₹ (0\.\d+) today/.exec(q.prompt.text)?.[1]);
    return Math.abs((b.strikes[2] - b.strikes[0]) * f - (b.calls[0] - b.calls[2] + b.puts[2] - b.puts[0]));
  },
});

export const spreadTemplates: Template[] = [atStart, bullResult, bearResult, edge, spreadEven, hidden, butterfly, butterflyRange, collar, bounds, box].map((t) => twoMarks(t as Template));
export type { Mix };
