/** R04 figure templates on results at expiry: break-even prices, results of buyers and writers, and figures worked back. */
import { toDecimals } from '@/engine/math/round';
import { innerValue } from '@/engine/markets/optionPayoff';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PER_SHARE, RUPEE, err, figureTemplate, grab, keyed, patiently, pickLot, pickPerson, pickShare, pickSpot, premiumFor, resultTemplate, rs, sums, twoMarks, twoPeople, way } from './R04.shared';

const breakEven = figureTemplate({
  id: 'R04.break-even-of-one-option',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEE,
  build(rng) {
    const [who, s] = [pickPerson(rng), pickSpot(rng, 240, 900)];
    const kind = rng.pick(['call', 'put'] as const);
    const verb = rng.pick(['bought', 'wrote'] as const);
    const k = s + rng.pick([-30, -20, 20, 30]);
    const p = premiumFor(rng, s, innerValue(kind, s, k), innerValue(kind, k, s));
    const sign = kind === 'call' ? 1 : -1;
    const answer = k + sign * p;
    if (Math.abs(s - answer) < 5) return null;
    return {
      text: `The share of ${pickShare(rng)} costs ${rs(s)}. ${who} ${verb} a ${kind} on it with an exercise price of ${rs(k)} for ${rs(p)}. At which share price at expiry does ${who} neither gain nor lose?`,
      conventions: [PER_SHARE],
      hints: ['The pay-off has to be as large as the premium.'],
      working: [{ title: 'Break-even price', text: `${k} ${sign > 0 ? '+' : '−'} ${p} = ${rs(answer)}` }],
      explanation: `${rs(answer)}. ${kind === 'call' ? 'For a call it is the exercise price plus the premium' : 'For a put it is the exercise price less the premium'}, for the buyer and the writer alike.`,
      answer,
      errors: keyed(rng, [
        err(k - sign * p, kind === 'call' ? 'Took the premium off.' : 'Added the premium.', kind === 'call' ? 'A call pays when the share is above the exercise price.' : 'A put pays when the share is below the exercise price.'),
        err(s + sign * p, 'Started from the share price of today.', 'The pay-off is counted from the exercise price.'),
        err(k, 'Left out the premium.', `At ${rs(k)} the option pays nothing, and ${rs(p)} has changed hands.`),
        err(s - sign * p, 'Started from the share price of today and went the wrong way.', 'The pay-off is counted from the exercise price.'),
      ]),
    };
  },
  check(q) {
    const [, k, p] = sums(q) as [number, number, number];
    return / a call on it/.test(q.prompt.text) ? k + p : k - p;
  },
});

/** Draws an option and a price at expiry in one of three zones: lapses, used at a loss, used at a gain. */
function pickEnd(rng: Rng) {
  const s = pickSpot(rng, 240, 900);
  const kind = rng.pick(['call', 'put'] as const);
  const k = s + rng.pick([-20, -10, 0, 10, 20]);
  const p = premiumFor(rng, s, innerValue(kind, s, k), innerValue(kind, k, s));
  const zone = rng.pick(['lapse', 'part', 'gain', 'gain'] as const);
  const move = zone === 'lapse' ? -rng.int(5, 60) : zone === 'part' ? rng.int(2, Math.max(2, p - 3)) : p + rng.int(4, 60);
  return { s, kind, k, p, zone, end: k + (kind === 'call' ? move : -move), move };
}

const buyer = resultTemplate({
  id: 'R04.buyers-result-at-expiry',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const { s, kind, k, p, end, move } = pickEnd(rng);
    const [who, lot] = [pickPerson(rng), pickLot(rng)];
    if (p < 7 || move === p) return null;
    const pay = Math.max(0, move);
    const answer = (pay - p) * lot;
    return {
      text: `The share of ${pickShare(rng)} costs ${rs(s)}. ${who} buys one contract of ${kind}s for ${lot} shares with an exercise price of ${rs(k)} at a premium of ${rs(p)}. At expiry the share costs ${rs(end)}. What is the result for ${who}?`,
      conventions: [PER_SHARE],
      hints: ['Is it worth using the right at expiry? The premium does not matter for this step.', 'Then take the premium off.'],
      working: [
        { title: 'Pay-off per share', text: pay > 0 ? `${kind === 'call' ? `${end} − ${k}` : `${k} − ${end}`} = ${rs(pay)}` : `The ${kind} lapses: nil` },
        { title: 'Result per share', text: `${pay} − ${p} = ${rs(pay - p)}` },
        { title: 'One contract', text: `${rs(pay - p)} × ${lot} = ${rs(answer)}` },
      ],
      explanation: `${who} makes ${way(answer)}. ${pay === 0 ? 'The option is not used, so the premium is the whole loss.' : pay < p ? 'Using the option brings back a part of the premium.' : 'The pay-off is larger than the premium.'}`,
      answer,
      errors: keyed(rng, pay > 0
        ? [
          err(pay * lot, 'Left out the premium.', `${rs(p)} a share was paid for the right.`),
          err(pay < p ? -p * lot : (pay + p) * lot, pay < p ? 'Let the option lapse.' : 'Added the premium.', pay < p ? `Its use brings ${rs(pay)} a share.` : 'The buyer pays the premium.'),
          err(-answer, 'Gave the result of the writer.', `${who} is the buyer.`),
          err(pay < p ? -(pay + p) * lot : -p * lot, pay < p ? 'Counted the pay-off as a loss.' : 'Let the option lapse.', `Its use brings ${rs(pay)} a share.`),
        ]
        : [
          err((move - p) * lot, 'Used the option at a loss.', 'The holder may let it lapse.'),
          err(move * lot, 'Used the option at a loss and left out the premium.', 'The holder lets it lapse and loses the premium.'),
          err(p * lot, 'Gave the result of the writer.', `${who} is the buyer.`),
          err((-move - p) * lot, 'Worked out the other kind of option.', `${who} holds a ${kind}.`),
        ], 2),
    };
  },
  check(q) {
    const [, k, p, end] = sums(q) as [number, number, number, number];
    const up = / contract of calls /.test(q.prompt.text);
    return (Math.max(0, up ? end - k : k - end) - p) * grab(q, /for (\d+) shares/);
  },
});

const writer = resultTemplate({
  id: 'R04.writers-result-on-several-contracts',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const { s, kind, k, p, end, move, zone } = pickEnd(rng);
    const [who, lot, n] = [pickPerson(rng), pickLot(rng), rng.int(2, 6)];
    if (p < 7 || move === p || (zone === 'lapse' && rng.bool(0.5))) return null;
    const pay = Math.max(0, move);
    const total = n * lot;
    const answer = (p - pay) * total;
    return {
      text: `${who} writes ${n} contracts of ${kind}s on the share of ${pickShare(rng)}, each for ${lot} shares, and holds no shares. The share costs ${rs(s)}, the exercise price is ${rs(k)} and the premium ${rs(p)}. At expiry the share costs ${rs(end)}. What is the result for ${who}?`,
      conventions: [PER_SHARE],
      hints: ['What does the holder do at expiry, and what does this cost the writer?'],
      working: [
        { title: 'What the holder does', text: pay > 0 ? `Uses the ${kind}: this costs the writer ${kind === 'call' ? `${end} − ${k}` : `${k} − ${end}`} = ${rs(pay)} a share` : `Lets the ${kind} lapse` },
        { title: 'Result per share', text: `${p} − ${pay} = ${rs(p - pay)}` },
        { title: 'All contracts', text: `${rs(p - pay)} × ${n} × ${lot} = ${rs(answer)}` },
      ],
      explanation: `${who} makes ${way(answer)}. The writer keeps the premium and bears the pay-off of the holder.`,
      answer,
      errors: keyed(rng, pay > 0
        ? [
          err(p * total, 'Stopped at the premium.', `The holder uses the ${kind}, and the writer pays for it.`),
          err(-pay * total, 'Left out the premium.', `${rs(p)} a share was received.`),
          err(-answer, 'Gave the result of the buyers.', `${who} is the writer.`),
          err(-(pay + p) * total, 'Took the premium off.', 'The writer receives it.'),
          err((p - pay) * lot, 'Counted one contract only.', `There are ${n} contracts.`),
        ]
        : [
          err((p + move) * total, 'Let the holder use the option at a loss.', `The holder lets the ${kind} lapse.`),
          err(-p * total, 'Gave the result of the buyers.', `${who} is the writer.`),
          err(p * lot, 'Counted one contract only.', `There are ${n} contracts.`),
          err((p - move) * total, 'Added a gain from the move of the share.', 'The writer gets the premium and nothing else.'),
        ], 2),
    };
  },
  check(q) {
    const [, k, p, end] = sums(q) as [number, number, number, number];
    const up = / contracts of calls /.test(q.prompt.text);
    const spent = up ? (end > k ? end - k : 0) : end < k ? k - end : 0;
    return (p - spent) * grab(q, /writes (\d+) contracts/) * grab(q, /each for (\d+) shares/);
  },
});

const strikeBack = figureTemplate({
  id: 'R04.exercise-price-behind-a-break-even',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEE,
  build(rng) {
    const [who, lot, n] = [pickPerson(rng), pickLot(rng), rng.int(2, 6)];
    const kind = rng.pick(['call', 'put'] as const);
    const [k, p] = [rng.step(240, 900, 10), rng.int(9, 45)];
    const be = kind === 'call' ? k + p : k - p;
    const sign = kind === 'call' ? -1 : 1;
    const paid = p * n * lot;
    const buys = rng.bool();
    return {
      text: `${who} ${buys ? 'paid' : 'received'} ${rs(paid)} in premiums for ${n} contracts of ${kind}s, each for ${lot} shares of ${pickShare(rng)}. ${who} will neither gain nor lose if the share costs ${rs(be)} at expiry. What is the exercise price?`,
      conventions: [PER_SHARE],
      hints: ['Bring the premium down to one share first.', `On which side of the exercise price does a ${kind} break even?`],
      working: [
        { title: 'Premium per share', text: `${rs(paid)} ÷ (${n} × ${lot}) = ${rs(p)}` },
        { title: 'Exercise price', text: `${be} ${sign < 0 ? '−' : '+'} ${p} = ${rs(k)}` },
      ],
      explanation: `${rs(k)}. A ${kind} breaks even ${kind === 'call' ? 'above' : 'below'} its exercise price, by the premium per share.`,
      answer: k,
      errors: keyed(rng, [
        err(be - sign * p, `Went the wrong way from the break-even price.`, `A ${kind} breaks even ${kind === 'call' ? 'above' : 'below'} its exercise price.`),
        err(be, 'Took the break-even price for the exercise price.', 'Between the two lies the premium.'),
        err(be + sign * p * n, 'Divided by one contract only.', `The sum was for ${n} contracts.`),
        err(be - sign * p * n, 'Divided by one contract only and went the wrong way.', `The sum was for ${n} contracts.`),
      ], 2),
    };
  },
  check(q) {
    const [paid, be] = sums(q) as [number, number];
    const each = paid / (grab(q, /for (\d+) contracts/) * grab(q, /each for (\d+) shares/));
    return / contracts of calls/.test(q.prompt.text) ? be - each : be + each;
  },
});

const RATE = { dp: 1, signed: true, text: (n: number) => `${n < 0 ? 'Loss' : 'Gain'} of ${toDecimals(Math.abs(n), 1)}%`, roundingNote: 'Rates in the options are rounded to one decimal place.' };
const onMoney = resultTemplate({
  id: 'R04.return-on-the-money-put-in',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RATE,
  build(rng) {
    const { s, kind, k, p, end, move, zone } = pickEnd(rng);
    if (zone === 'lapse' || p < 10 || move === p) return null;
    const answer = ((move - p) / p) * 100;
    // The rate must not sit on the edge of a rounding.
    if (Math.abs(((Math.abs(answer) * 10) % 1) - 0.5) < 0.02 || Math.abs(answer) < 8 || Math.abs(answer) > 350) return null;
    const who = pickPerson(rng);
    const shareRate = ((end - s) / s) * 100;
    return {
      text: `The share of ${pickShare(rng)} costs ${rs(s)}. ${who} invests a sum in ${kind}s with an exercise price of ${rs(k)} at a premium of ${rs(p)}. At expiry the share costs ${rs(end)}. What has ${who} gained or lost, in per cent of this sum?`,
      conventions: [PER_SHARE, 'Give the rate for the whole time, not for a year, with one decimal place.'],
      hints: ['The sum invested is the premium, not the exercise price.'],
      working: [
        { title: 'Pay-off', text: `${kind === 'call' ? `${end} − ${k}` : `${k} − ${end}`} = ${rs(move)}` },
        { title: 'Result', text: `${move} − ${p} = ${rs(move - p)}` },
        { title: 'Rate', text: `${rs(move - p)} ÷ ${rs(p)} = ${answer < 0 ? '−' : ''}${toDecimals(Math.abs(answer), 1)}%` },
      ],
      explanation: `${answer < 0 ? 'A loss' : 'A gain'} of ${toDecimals(Math.abs(answer), 1)}%, while the share itself has moved by ${toDecimals(Math.abs(shareRate), 1)}%. Options magnify a move in both directions.`,
      answer,
      errors: keyed(rng, [
        err((move / p) * 100, 'Left out the premium.', 'The pay-off first has to bring back what was paid.'),
        err(shareRate, 'Gave the move of the share.', 'The money was invested in options.'),
        err(((move - p) / k) * 100, 'Divided by the exercise price.', `Only ${rs(p)} a share was invested.`),
        err(-100, 'Took the premium for lost.', `Use of the option brings ${rs(move)} a share.`),
        err(-answer, 'Gave the rate of the writer.', `${who} is the buyer.`),
      ], 2),
    };
  },
  check(q) {
    const [, k, p, end] = sums(q) as [number, number, number, number];
    return 100 * (Math.abs(end - k) / p - 1);
  },
});

const sameResult = figureTemplate({
  id: 'R04.price-at-which-two-buyers-do-equally-well',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEE,
  build(rng) {
    const [a, b] = twoPeople(rng);
    const s = pickSpot(rng, 300, 900);
    const kind = rng.pick(['call', 'put'] as const);
    const gap = rng.step(20, 60, 10);
    const near = s - (kind === 'call' ? 1 : -1) * rng.pick([0, 10]);
    const far = near + (kind === 'call' ? 1 : -1) * gap;
    const pFar = rng.int(5, 20);
    const more = rng.int(Math.round(gap * 0.25), Math.round(gap * 0.8));
    const pNear = pFar + more;
    const sign = kind === 'call' ? 1 : -1;
    const answer = near + sign * more;
    if (pNear < Math.abs(s - near) + 4) return null;
    return {
      text: `The share of ${pickShare(rng)} costs ${rs(s)}. ${a} buys a ${kind} on it with an exercise price of ${rs(near)} for ${rs(pNear)}. ${b} buys a ${kind} for the same date with an exercise price of ${rs(far)} for ${rs(pFar)}. At which share price at expiry do both have the same result?`,
      conventions: [PER_SHARE],
      hints: [`${b} paid less. How far does the dearer ${kind} have to be in the money to make up for this?`],
      working: [
        { title: 'Where it must lie', text: `Between the two exercise prices only the ${kind} of ${a} pays. ${b} loses ${rs(pFar)} there` },
        { title: `Result of ${a}`, text: `Pay-off − ${pNear} = −${pFar}, so the pay-off must be ${pNear} − ${pFar} = ${rs(more)}` },
        { title: 'Share price', text: `${near} ${sign > 0 ? '+' : '−'} ${more} = ${rs(answer)}` },
      ],
      explanation: `${rs(answer)}. There both lose ${rs(pFar)}. ${kind === 'call' ? 'Above' : 'Below'} this price, ${a} does better.`,
      answer,
      errors: keyed(rng, [
        err(near + sign * pNear, `Gave the break-even price of ${a}.`, `There ${a} has nil, but ${b} still has another result.`),
        err(far + sign * pFar, `Gave the break-even price of ${b}.`, `There ${b} has nil, and ${a} has gained.`),
        err(near + (sign * gap) / 2, 'Took the middle of the two exercise prices.', 'The difference of the premiums decides, not the middle.'),
        err(near + sign * (pNear + pFar), 'Added the two premiums.', 'Their difference has to be made up.'),
        err(far + sign * more, `Counted from the exercise price of ${b}.`, `The ${kind} of ${a} begins to pay first.`),
      ], 2),
    };
  },
  check(q) {
    const [, k1, p1, k2, p2] = sums(q) as [number, number, number, number, number];
    const up = / buys a call on it/.test(q.prompt.text);
    const res = (k: number, p: number, x: number) => Math.max(0, up ? x - k : k - x) - p;
    for (let x = Math.min(k1, k2); x <= Math.max(k1, k2); x++) if (Math.abs(res(k1, p1, x) - res(k2, p2, x)) < 1e-9) return x;
    return NaN;
  },
});

const behindLoss = figureTemplate({
  id: 'R04.share-price-behind-a-writers-loss',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEE,
  build: patiently((rng: Rng) => {
    const [who, lot, n] = [pickPerson(rng), pickLot(rng), rng.int(2, 6)];
    const s = pickSpot(rng, 300, 900);
    const kind = rng.pick(['call', 'put'] as const);
    const sign = kind === 'call' ? 1 : -1;
    const k = s + sign * rng.pick([0, 10, 20, 30]);
    const p = rng.int(9, 30);
    const lost = rng.int(8, 60);
    const answer = k + sign * (p + lost);
    if (lost === p) return null;
    return {
      text: `${who} wrote ${n} contracts of ${kind}s on the share of ${pickShare(rng)}, each for ${lot} shares, at an exercise price of ${rs(k)} and a premium of ${rs(p)}. At expiry ${who} was left with a loss of ${rs(lost * n * lot)} in all. What did the share cost then?`,
      conventions: [PER_SHARE],
      hints: ['Loss per share first. The premium has already softened it.'],
      working: [
        { title: 'Loss per share', text: `${rs(lost * n * lot)} ÷ (${n} × ${lot}) = ${rs(lost)}` },
        { title: 'Pay-off to the holders', text: `${lost} + ${p} = ${rs(lost + p)}` },
        { title: 'Share price', text: `${k} ${sign > 0 ? '+' : '−'} ${lost + p} = ${rs(answer)}` },
      ],
      explanation: `${rs(answer)}. The holders received ${rs(lost + p)} a share, of which the premium covered ${rs(p)}.`,
      answer,
      errors: keyed(rng, [
        err(k + sign * lost, 'Forgot that the premium softened the loss.', `The pay-off was ${rs(p)} larger than the loss.`),
        err(k + sign * (lost - p), 'Took the premium off the loss.', 'The writer kept the premium, so the pay-off was larger than the loss.'),
        err(k - sign * (lost + p), 'Went the wrong way from the exercise price.', `The writer of a ${kind} loses when the share ${kind === 'call' ? 'rises' : 'falls'}.`),
        err(k + sign * p, 'Gave the break-even price.', 'There the writer has neither gain nor loss.'),
        err(k + sign * (p + lost * n), 'Divided by one contract only.', `The loss was made on ${n} contracts.`),
      ].filter((e) => e.value > 0), 2),
    };
  }, 20),
  check(q) {
    const [k, p, loss] = sums(q) as [number, number, number];
    const pay = loss / (grab(q, /wrote (\d+) contracts/) * grab(q, /each for (\d+) shares/)) + p;
    return / contracts of calls/.test(q.prompt.text) ? k + pay : k - pay;
  },
});

export const resultTemplates: Template[] = [breakEven, buyer, writer, strikeBack, onMoney, sameResult, behindLoss].map((t) => twoMarks(t as Template));
