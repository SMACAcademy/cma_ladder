/** R06 figure templates on trees: copying an option with shares and a loan, risk-neutral chances, two periods, early use. */
import { chanceUp, copyOf, onTree, oneStep } from '@/engine/markets/optionModels';
import { innerValue, type OptionKind } from '@/engine/markets/optionPayoff';
import { toDecimals } from '@/engine/math/round';
import type { OptionFormat } from '../shared/objective';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PAISE, RUPEE, computedTextTemplate, dec, err, evenly, figureTemplate, keyed, nos, p2, patiently, pickPerson, pickShare, rs, sums, tidy, twoMarks } from './R04.shared';
import { TREE_NOTE, amounts, kindIn, movesText, pickStep, q as chance, ratePct, readStep, round4 } from './R06.shared';

const SPOTS = [100, 200, 300, 400, 500, 600, 800] as const;
const intro = (rng: Rng, s: number, m: ReturnType<typeof pickStep>, what = 'In each period of three months it can only') => `One share of ${pickShare(rng)} costs ${rs(s)}. ${what} ${movesText(m)}. The risk-free rate is ${ratePct(m)}% a period.`;
const ONE = 'In the next three months it can only';
const CHAIN = 'Give the option to two decimal places. Round only the last figure.';
const show = (x: number) => String(tidy(round4(x)));

const copyShares: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)} shares`, roundingNote: 'Numbers of shares are rounded to two decimal places.' };
const shares = figureTemplate({
  id: 'R06.shares-that-copy-an-option',
  conceptId: 'c4',
  difficulty: 'easy',
  format: copyShares,
  build: patiently((rng: Rng) => {
    const s = rng.pick(SPOTS);
    const m = pickStep(rng);
    const [hi, lo] = [tidy(s * m.up), tidy(s * m.down)];
    const kind = rng.pick(['call', 'put'] as const);
    const k = rng.step(lo + 5, hi - 5, 5);
    const [a, b] = [innerValue(kind, hi, k), innerValue(kind, lo, k)];
    const answer = (a - b) / (hi - lo);
    const size = Math.abs(answer);
    if (size < 0.15 || size > 0.9 || Math.abs(((size * 100) % 1) - 0.5) < 0.05 || Math.abs(size - 0.5) < 0.04) return null;
    const pay = Math.max(a, b);
    return {
      text: `${intro(rng, s, m, ONE)} A European ${kind} with an exercise price of ${rs(k)} ends in three months. It is to be copied with shares and a loan. How many shares ${kind === 'call' ? 'have to be bought' : 'have to be sold short'} for each ${kind}?`,
      conventions: [TREE_NOTE],
      hints: ['Difference of the two values of the option ÷ difference of the two share prices.'],
      working: [
        { title: 'Share after three months', text: `${rs(hi)} or ${rs(lo)}` },
        { title: `${kind === 'call' ? 'Call' : 'Put'} then`, text: `${rs(a)} or ${rs(b)}` },
        { title: 'Shares', text: `${pay} ÷ (${nos(hi)} − ${nos(lo)}) = ${toDecimals(size, 2)}` },
      ],
      explanation: `${toDecimals(size, 2)} shares. This number is called the delta or hedge ratio${kind === 'put' ? '. For a put it has a minus sign: the shares are sold' : ''}.`,
      answer: size,
      errors: keyed(rng, [
        err(1 - size, `Gave the number for the ${kind === 'call' ? 'put' : 'call'}.`, 'The two numbers add up to one share.'),
        err(chance(m), 'Gave the risk-neutral chance.', 'The chance does not depend on the option. The number of shares does.'),
        err(pay / s, 'Divided by the share price of today.', 'Divide by the difference of the two later prices.'),
        err(pay / k, 'Divided by the exercise price.', 'Divide by the difference of the two later prices.'),
        err(pay / hi, 'Divided by the higher price.', 'Divide by the difference of the two later prices.'),
      ].filter((e) => e.value > 0.02 && e.value < 1.2), 4),
    };
  }, 60),
  check(q) {
    const [s, k] = amounts(q) as [number, number];
    const m = readStep(q);
    return Math.abs(copyOf(s, m, innerValue(kindIn(q), s * m.up, k), innerValue(kindIn(q), s * m.down, k)).shares);
  },
});

const chanceUpOnly: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Chances in the options have two decimal places.' };
const riskNeutral = figureTemplate({
  id: 'R06.risk-neutral-chance-of-a-rise',
  conceptId: 'c5',
  difficulty: 'easy',
  format: chanceUpOnly,
  build: patiently((rng: Rng) => {
    const m = pickStep(rng);
    const s = rng.pick(SPOTS);
    const view = rng.pick([0.6, 0.65, 0.7, 0.75]);
    const answer = chance(m);
    if (Math.abs(view - answer) < 0.04) return null;
    const [up, down, r] = [m.up - 1, 1 - m.down, m.growth - 1].map(round4) as [number, number, number];
    return {
      text: `${intro(rng, s, m, ONE)} An analyst thinks that a rise has a chance of ${view * 100}%. Which chance of a rise is used to value options on this share?`,
      conventions: ['The value is found with risk-neutral chances and the risk-free rate.'],
      hints: ['With which chance would the share earn just the risk-free rate on average?'],
      working: [
        { title: 'Factors', text: `Up ${m.up}, down ${m.down}, without risk ${m.growth}` },
        { title: 'Chance', text: `(${m.growth} − ${m.down}) ÷ (${m.up} − ${m.down}) = ${toDecimals(answer, 2)}` },
      ],
      explanation: `${toDecimals(answer, 2)}. The view of the analyst is not used: what people think of the share is already in its price of today.`,
      answer,
      errors: keyed(rng, rng.shuffle([
        err(view, 'Took the forecast.', 'A forecast does not go with the risk-free rate.'),
        err(1 - answer, 'Gave the chance of a fall.', 'The two chances add up to one.'),
        err(down / (up + down), 'Left out the risk-free rate.', 'The share has to earn the risk-free rate, not nil.'),
        err(up / (up + down), 'Put the rise on top of the fraction.', 'The size of the fall, with the rate added, belongs there. A large fall needs a high chance of a rise to make up for it.'),
        err((m.growth - m.down) / (m.up - m.growth), 'Divided by the distance from the growth without risk to the up factor.', 'Divide by the whole distance between the two factors.'),
        err((down - r) / (up + down), 'Took the rate off.', 'The growth without risk is above one, so the rate is added to the fall.'),
        err(0.5, 'Took both cases as equally likely.', 'The size of the moves and the rate decide.'),
      ].filter((e) => e.value < 0.95)), 3),
    };
  }, 40),
  check(q) {
    return chanceUp(readStep(q));
  },
});

const once = figureTemplate({
  id: 'R06.option-over-one-period',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const s = rng.pick(SPOTS);
    const m = pickStep(rng);
    const [hi, lo] = [tidy(s * m.up), tidy(s * m.down)];
    const kind = rng.pick(['call', 'put'] as const);
    const k = rng.step(lo + 5, hi - 5, 5);
    const pay = kind === 'call' ? hi - k : k - lo;
    const p = kind === 'call' ? chance(m) : 1 - chance(m);
    const answer = (p * pay) / m.growth;
    if (answer < 2 || Math.abs(p - 0.5) < 0.01) return null;
    return {
      text: `${intro(rng, s, m, ONE)} What is a European ${kind} with an exercise price of ${rs(k)} worth today if it ends in three months?`,
      conventions: [TREE_NOTE, CHAIN],
      hints: ['Risk-neutral chance first. Then weigh the two pay-offs and discount once.'],
      working: [
        { title: 'Chance of a rise', text: `(${m.growth} − ${m.down}) ÷ (${m.up} − ${m.down}) = ${show(chance(m))}` },
        { title: 'Pay-offs', text: `${rs(hi)}: ${rs(innerValue(kind, hi, k))}. ${rs(lo)}: ${rs(innerValue(kind, lo, k))}` },
        { title: 'Value', text: `${show(p)} × ${pay} ÷ ${m.growth} = ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. The ${kind} pays only after a ${kind === 'call' ? 'rise' : 'fall'}, whose risk-neutral chance is ${show(p)}.`,
      answer,
      errors: keyed(rng, [
        err(((1 - p) * pay) / m.growth, 'Used the chance of the other case.', `The ${kind} pays after a ${kind === 'call' ? 'rise' : 'fall'}.`),
        err(p * pay, 'Did not discount.', 'The pay-off comes in three months.'),
        err(pay / m.growth, 'Left out the chance.', 'The option pays in one of the two cases only.'),
        err((0.5 * pay) / m.growth, 'Took both cases as equally likely.', 'The risk-neutral chance follows from the moves and the rate.'),
        err(Math.abs(s - k), 'Gave the difference of today’s price and the exercise price.', 'The value also holds the chance of a move.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 60),
  check(q) {
    const [s, k] = amounts(q) as [number, number];
    return oneStep(kindIn(q), s, k, readStep(q));
  },
});

const loan = figureTemplate({
  id: 'R06.loan-in-the-copy-of-a-call',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const s = rng.pick(SPOTS);
    const m = pickStep(rng);
    const [hi, lo] = [tidy(s * m.up), tidy(s * m.down)];
    const n = rng.pick([0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8]);
    const pay = tidy(n * (hi - lo));
    const k = tidy(hi - pay);
    if (!Number.isInteger(k) || !Number.isInteger(lo) || !Number.isInteger(hi)) return null;
    const answer = (n * lo) / m.growth;
    return {
      text: `${intro(rng, s, m, ONE)} A European call with an exercise price of ${rs(k)} ends in three months. ${pickPerson(rng)} copies it by buying ${n} shares for each call and borrowing a part of the price. How much has to be borrowed today for each call?`,
      conventions: [TREE_NOTE, 'Round only the last figure.'],
      hints: ['After a fall the call is worth nothing. So the shares must bring just enough to repay the loan.'],
      working: [
        { title: 'Shares after a fall', text: `${n} × ${lo} = ${rs(tidy(n * lo))}` },
        { title: 'Loan today', text: `${tidy(n * lo)} ÷ ${m.growth} = ${p2(answer)}` },
        { title: 'Test after a rise', text: `${n} × ${nos(hi)} − ${tidy(n * lo)} = ${rs(pay)}, as much as the call pays` },
      ],
      explanation: `${p2(answer)}. The call is therefore worth ${n} × ${s} − ${dec(answer)} = ${p2(n * s - answer)}.`,
      answer,
      errors: keyed(rng, [
        err(n * lo, 'Did not discount.', 'This sum is due in three months. The loan of today is smaller.'),
        err(n * s - answer, 'Gave the value of the call.', 'It is what remains to be paid after the loan.'),
        err((n * hi) / m.growth, 'Used the price after a rise.', 'After a rise the shares have to bring the pay-off of the call as well.'),
        err((n * s) / m.growth, 'Discounted the price of the shares of today.', 'The loan is repaid out of the shares after a fall.'),
        err(k / m.growth, 'Discounted the exercise price.', 'The loan belongs to the copy, not to the call.'),
      ], 4),
    };
  }, 200),
  check(q) {
    const [s, k] = amounts(q) as [number, number];
    const m = readStep(q);
    return -copyOf(s, m, innerValue('call', s * m.up, k), innerValue('call', s * m.down, k)).lent;
  },
});

const ends = figureTemplate({
  id: 'R06.share-price-after-two-periods',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEE,
  build: patiently((rng: Rng) => {
    const s = rng.pick(SPOTS);
    const m = pickStep(rng);
    const way = rng.pick(['two rises', 'one rise and one fall', 'two falls'] as const);
    const [u, d] = [m.up - 1, 1 - m.down];
    const [x, plain] = way === 'two rises' ? [m.up ** 2, 1 + 2 * u] : way === 'two falls' ? [m.down ** 2, 1 - 2 * d] : [m.up * m.down, 1 + u - d];
    const answer = tidy(s * x);
    if (!Number.isInteger(answer)) return null;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)}. In each of the next two periods it can only ${movesText(m)}, counted from its price at the start of that period. What does it cost after ${way}?`,
      hints: ['The second move is counted from the price after the first one.'],
      working: [{ title: 'Price', text: `${s} × ${way === 'two falls' ? m.down : m.up} × ${way === 'two rises' ? m.up : m.down} = ${rs(answer)}` }],
      explanation: `${rs(answer)}. The factors are multiplied.${way === 'one rise and one fall' ? ' The order does not matter, so the tree has only three ends after two periods.' : ''}`,
      answer,
      errors: keyed(rng, [
        err(s * plain, 'Added the percentages.', 'The second move is counted from the new price.'),
        err(s * (way === 'two falls' ? m.down : m.up), 'Stopped after one period.', 'There are two moves.'),
        err(way === 'one rise and one fall' ? s : s * m.up * m.down, way === 'one rise and one fall' ? 'Let the two moves cancel out.' : 'Took one rise and one fall.', way === 'one rise and one fall' ? 'They are of different size, or start from different prices.' : `The question asks for ${way}.`),
        err(way === 'two rises' ? s * m.down ** 2 : s * m.up ** 2, way === 'two rises' ? 'Took two falls.' : 'Took two rises.', `The question asks for ${way}.`),
      ].filter((e) => Number.isInteger(tidy(e.value))).map((e) => ({ ...e, value: tidy(e.value) })), 3),
    };
  }, 80),
  check(q) {
    const s = sums(q)[0] as number;
    const g = (re: RegExp) => Number(re.exec(q.prompt.text)?.[1]) / 100;
    const [u, d] = [1 + g(/rise by (\d+(?:\.\d+)?)%/), 1 - g(/fall by (\d+(?:\.\d+)?)%/)];
    return s * (/after two rises/.test(q.prompt.text) ? u * u : /after two falls/.test(q.prompt.text) ? d * d : u * d);
  },
});

const twice = figureTemplate({
  id: 'R06.option-over-two-periods',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const s = rng.pick(SPOTS);
    const m = pickStep(rng);
    const kind = rng.pick(['call', 'put'] as const);
    const q = chance(m);
    const e = [m.up ** 2, m.up * m.down, m.down ** 2].map((x) => tidy(s * x)) as [number, number, number];
    const k = Math.round((s * rng.pick([0.95, 1, 1.05, 1.1])) / 10) * 10;
    const pays = e.map((x) => tidy(innerValue(kind, x, k))) as [number, number, number];
    const w = [q * q, 2 * q * (1 - q), (1 - q) ** 2] as [number, number, number];
    const mean = pays.reduce((t, x, i) => t + x * (w[i] as number), 0);
    const answer = mean / m.growth ** 2;
    if (pays[1] === 0 && rng.bool(0.6)) return null;
    if (answer < 3 || !e.every((x) => Number.isInteger(tidy(x * 100)))) return null;
    const outer = kind === 'call' ? 0 : 2;
    return {
      text: `${intro(rng, s, m)} What is a European ${kind} with an exercise price of ${rs(k)} worth today if it ends after two periods?`,
      conventions: [TREE_NOTE, CHAIN],
      hints: ['Three ends. The middle one can be reached in two ways.'],
      working: [
        { title: 'Chance of a rise', text: `(${m.growth} − ${m.down}) ÷ (${m.up} − ${m.down}) = ${show(q)}` },
        { title: 'Ends and pay-offs', text: e.map((x, i) => `${rs(x)}: ${rs(pays[i] as number)}`).join('. ') },
        { title: 'Average pay-off', text: `${show(w[0])} × ${pays[0]} + ${show(w[1])} × ${pays[1]} + ${show(w[2])} × ${pays[2]} = ${rs(round4(mean))}` },
        { title: 'Value', text: `÷ ${m.growth}² = ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. A European option on a tree can be valued in one go: the average pay-off with risk-neutral chances, discounted for both periods.`,
      answer,
      errors: keyed(rng, [
        err((pays[0] * w[0] + (pays[1] * w[1]) / 2 + pays[2] * w[2]) / m.growth ** 2, 'Counted one way to the middle.', 'Rise and fall, or fall and rise: two ways lead there.'),
        err(mean / m.growth, 'Discounted for one period only.', 'The option ends after two periods.'),
        err(mean, 'Did not discount.', 'The pay-off comes after two periods.'),
        err((pays[outer] * (w[outer] as number)) / m.growth ** 2, 'Left out the middle end.', 'The option pays there too.'),
        err((pays[2] * w[0] + pays[1] * w[1] + pays[0] * w[2]) / m.growth ** 2, 'Exchanged the chances of rise and fall.', `The chance of a rise is ${show(q)}.`),
      ].filter((x) => x.value > 0 && Math.abs(x.value - answer) > 0.02), 5),
    };
  }, 200),
  check(q) {
    const [s, k] = amounts(q) as [number, number];
    return onTree(kindIn(q), s, k, readStep(q), 2);
  },
});

/** An American put that is used after a fall, on two periods. */
const earlyPut = (rng: Rng) => {
  const s = rng.pick(SPOTS);
  const m = pickStep(rng);
  const k = Math.round((s * rng.pick([1, 1.05, 1.1])) / 10) * 10;
  const q = chance(m);
  const e = [m.up ** 2, m.up * m.down, m.down ** 2].map((x) => tidy(s * x)) as [number, number, number];
  const pays = e.map((x) => tidy(innerValue('put', x, k))) as [number, number, number];
  const [hi, lo] = [tidy(s * m.up), tidy(s * m.down)];
  const keepHi = oneStep('put', hi, k, m);
  const keepLo = oneStep('put', lo, k, m);
  const useLo = tidy(k - lo);
  const american = onTree('put', s, k, m, 2, true);
  const european = onTree('put', s, k, m, 2);
  const kept = (q * keepHi + (1 - q) * useLo) / m.growth;
  // Used after a fall, not after a rise, and not at once.
  if (useLo - keepLo < 0.5 || innerValue('put', hi, k) >= keepHi || k - s >= kept || !e.every((x) => Number.isInteger(tidy(x * 100))) || Math.abs(american - kept) > 1e-9) return null;
  return { s, m, k, q, e, pays, hi, lo, keepHi, keepLo, useLo, american, european };
};

const americanPut = figureTemplate({
  id: 'R06.american-put-over-two-periods',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const x = earlyPut(rng);
    if (x === null) return null;
    const { s, m, k, q, e, pays, hi, lo, keepHi, keepLo, useLo, american, european } = x;
    return {
      text: `${intro(rng, s, m)} What is an American put with an exercise price of ${rs(k)} worth today if it ends after two periods?`,
      conventions: [TREE_NOTE, 'The put may be used today, after one period or after two. Give it to two decimal places.'],
      hints: ['Work back. After one period compare using the put at once with keeping it.'],
      working: [
        { title: 'Chance of a rise', text: show(q) },
        { title: 'After two periods', text: e.map((v, i) => `${rs(v)}: ${rs(pays[i] as number)}`).join('. ') },
        { title: `After a fall, share at ${rs(lo)}`, text: `Keep: (${show(q)} × ${pays[1]} + ${show(1 - q)} × ${pays[2]}) ÷ ${m.growth} = ${p2(keepLo)}. Use: ${k} − ${lo} = ${rs(useLo)}. Better: use` },
        { title: `After a rise, share at ${rs(hi)}`, text: `Keep: ${show(1 - q)} × ${pays[1]} ÷ ${m.growth} = ${p2(keepHi)}. Use: ${rs(innerValue('put', hi, k))}. Better: keep` },
        { title: 'Today', text: `(${show(q)} × ${dec(keepHi)} + ${show(1 - q)} × ${useLo}) ÷ ${m.growth} = ${p2(american)}. Use at once: ${rs(Math.max(0, k - s))}` },
      ],
      explanation: `${p2(american)}. A European put is worth ${p2(european)}. The rest is the worth of the right to use the put early.`,
      answer: american,
      errors: keyed(rng, [
        err(european, 'Valued a European put.', `After a fall it is better to use the put at once: ${rs(useLo)} against ${p2(keepLo)}.`),
        err((q * keepHi + (1 - q) * useLo) / 1, 'Did not discount the last step.', 'The values after one period have to be brought back to today.'),
        err(((1 - q) * useLo) / m.growth, 'Left out the case of a rise.', `After a rise the put is still worth ${p2(keepHi)}.`),
        err((q * useLo + (1 - q) * keepHi) / m.growth, 'Exchanged the two chances.', `The chance of a rise is ${show(q)}.`),
        err(american + european, 'Added the European and the American value.', 'The put is used once, early or late.'),
      ].filter((v) => v.value > 0 && Math.abs(v.value - american) > 0.02), 4),
    };
  }, 400),
  check(q) {
    const [s, k] = amounts(q) as [number, number];
    return onTree('put', s, k, readStep(q), 2, true);
  },
});

const useOrKeep = computedTextTemplate({
  id: 'R06.use-the-put-now-or-keep-it',
  conceptId: 'c7',
  difficulty: 'medium',
  build: evenly((rng: Rng, wanted) => {
    const s = rng.pick([180, 240, 270, 320, 360, 400, 450, 480, 540, 640, 720]);
    const m = pickStep(rng);
    const k = Math.round((s * rng.pick([1.02, 1.05, 1.08, 1.12, 1.2])) / 5) * 5;
    const [hi, lo] = [tidy(s * m.up), tidy(s * m.down)];
    const now = k - s;
    const keep = oneStep('put', s, k, m);
    if (now <= 0 || (now > keep) !== wanted || Math.abs(now - keep) < 1 || keep < 2) return null;
    const q = chance(m);
    const [a, b] = [innerValue('put', hi, k), innerValue('put', lo, k)].map(tidy) as [number, number];
    const slip = (q * a + (1 - q) * b);
    const other = Math.abs(slip - keep) < 0.5 ? keep * 1.1 : slip;
    const say = (use: boolean, v: number) => (use ? `Use it now, as keeping it is worth only ${p2(v)}` : `Keep it, as this is worth ${p2(v)}`);
    const swapped = (q * b + (1 - q) * a) / m.growth;
    const third = (swapped > now) ? say(false, swapped) : say(true, swapped);
    const correct = say(now > keep, keep);
    const opts = [say(now <= keep, keep), say(other < now, other), third];
    if (new Set([correct, ...opts]).size < 4 || Math.abs(other - now) < 0.5) return null;
    return {
      text: `${intro(rng, s, m, ONE)} ${pickPerson(rng)} holds an American put with an exercise price of ${rs(k)} that ends in three months. It may be used now or on the last day. What is best?`,
      conventions: [TREE_NOTE],
      hints: ['Compare what use brings now with the value of a put that runs for one more period.'],
      working: [
        { title: 'Use now', text: `${k} − ${s} = ${rs(now)}` },
        { title: 'Pay-offs in three months', text: `${rs(hi)}: ${rs(a)}. ${rs(lo)}: ${rs(b)}` },
        { title: 'Keep', text: `(${show(q)} × ${a} + ${show(1 - q)} × ${b}) ÷ ${m.growth} = ${p2(keep)}` },
      ],
      explanation: `${correct}. Use at once brings ${rs(now)}. ${now > keep ? 'The interest on the exercise price is worth more here than the chance of a further fall.' : 'The chance of a further fall is worth more here than the interest on the exercise price.'}`,
      correct,
      errors: [
        err(opts[0] as string, 'Compared the two sums the wrong way round.', `Use now brings ${rs(now)}, keeping is worth ${p2(keep)}.`, true),
        err(opts[1] as string, Math.abs(slip - keep) < 0.5 ? 'Made a slip in the value of keeping it.' : 'Did not discount.', 'The pay-offs of the last day come in three months.'),
        err(opts[2] as string, 'Exchanged the two chances.', `The chance of a rise is ${show(q)}.`),
      ],
    };
  }, 200),
  check(q) {
    const [s, k] = amounts(q) as [number, number];
    const keep = oneStep('put', s, k, readStep(q));
    return k - s > keep ? `Use it now, as keeping it is worth only ${p2(keep)}` : `Keep it, as this is worth ${p2(keep)}`;
  },
});

const wrongQuote = figureTemplate({
  id: 'R06.gain-from-a-call-off-its-tree',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEE,
  build: evenly((rng: Rng, wanted) => {
    const s = rng.pick(SPOTS);
    const m = pickStep(rng);
    const [hi, lo] = [tidy(s * m.up), tidy(s * m.down)];
    const kind: OptionKind = 'call';
    const n = rng.pick([0.25, 0.4, 0.5, 0.6, 0.75]);
    const k = tidy(hi - n * (hi - lo));
    if (![k, lo, hi].every(Number.isInteger)) return null;
    const c = copyOf(s, m, hi - k, 0);
    const quote = Math.round(c.value + (wanted ? 1 : -1) * rng.int(3, 9));
    const lot = rng.pick([200, 400, 500]);
    const each = Math.abs(quote - c.value) * m.growth;
    if (quote < 3 || Math.abs(quote - c.value) < 2) return null;
    const dear = quote > c.value;
    const inner = Math.max(0, s - k);
    return {
      text: `${intro(rng, s, m, ONE)} A European ${kind} with an exercise price of ${rs(k)} ends in three months and is quoted at ${rs(quote)}. A dealer trades one contract for ${lot} shares, covers it exactly with shares and a loan or deposit, and puts in no money. What sure gain is left after three months?`,
      conventions: [TREE_NOTE, 'Round only the last figure.'],
      hints: ['Find the value of the call first. What happens to the difference until the last day?'],
      working: [
        { title: 'Shares for each call', text: `${tidy(hi - k)} ÷ (${nos(hi)} − ${nos(lo)}) = ${n}` },
        { title: 'Value of the call', text: `${n} × ${s} − ${n} × ${lo} ÷ ${m.growth} = ${p2(c.value)}` },
        { title: 'Quote against value', text: `${rs(quote)} is too ${dear ? 'dear: write the call and buy the copy' : 'cheap: buy the call and sell the copy'}` },
        { title: 'Gain', text: `${dec(Math.abs(quote - c.value), 4)} × ${m.growth} × ${lot} = ${rs(Math.round(each * lot))}` },
      ],
      explanation: `${rs(Math.round(each * lot))}. Call and copy cancel out on the last day, whichever way the share goes. The difference of today is kept and earns the risk-free rate.`,
      answer: each * lot,
      errors: keyed(rng, [
        err(Math.abs(quote - c.value) * lot, 'Gave the gain in money of today.', 'The question asks for the sum after three months.'),
        err(Math.abs(quote - (n * (s - lo))) * lot, 'Did not discount the loan.', 'The copy costs less, as the loan of today is smaller than the sum repaid.'),
        err(Math.abs(quote - inner) * lot, 'Compared the quote with the inner value.', 'The value of the call also holds the chance of a rise.'),
        err(Math.abs(quote - (0.5 * (hi - k)) / m.growth) * m.growth * lot, 'Took both cases as equally likely.', 'The risk-neutral chance follows from the moves and the rate.'),
        err(each * n * lot, 'Counted the shares of the copy.', `The gain is made on each of the ${lot} calls.`),
      ].filter((e) => e.value > 1 && Math.abs(e.value - each * lot) > 1), 5),
    };
  }, 300),
  check(q) {
    const [s, k, quote] = amounts(q) as [number, number, number];
    const m = readStep(q);
    return Math.abs(quote - oneStep('call', s, k, m)) * m.growth * Number(/for (\d+) shares, covers/.exec(q.prompt.text)?.[1]);
  },
});

const reach: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Chances in the options are rounded to one decimal place.' };
const inMoney = figureTemplate({
  id: 'R06.risk-neutral-chance-of-use',
  conceptId: 'c6',
  difficulty: 'medium',
  format: reach,
  build: patiently((rng: Rng) => {
    const s = rng.pick(SPOTS);
    const m = pickStep(rng);
    const kind = rng.pick(['call', 'put'] as const);
    const q = chance(m);
    const e = [m.up ** 2, m.up * m.down, m.down ** 2].map((x) => tidy(s * x)) as [number, number, number];
    const k = Math.round((s * rng.pick([0.95, 1, 1.05])) / 5) * 5;
    if (e.includes(k)) return null;
    const used = e.map((x) => innerValue(kind, x, k) > 0);
    const [a, b] = kind === 'call' ? [q, 1 - q] : [1 - q, q];
    const middle = used[1] === true;
    const p = middle ? 1 - b * b : a * a;
    const round = (x: number) => Math.abs(((x * 1000) % 1) - 0.5);
    if (round(p) < 0.03 || Math.abs(q - 0.5) < 0.01) return null;
    return {
      text: `${intro(rng, s, m)} A European ${kind} with an exercise price of ${rs(k)} ends after two periods. With which risk-neutral probability will it be used?`,
      hints: ['At which of the three ends is the option in the money? How many ways lead to each?'],
      working: [
        { title: 'Chance of a rise', text: `(${m.growth} − ${m.down}) ÷ (${m.up} − ${m.down}) = ${show(q)}` },
        { title: 'Ends', text: e.map((x, i) => `${rs(x)}: ${used[i] ? 'used' : 'lapses'}`).join('. ') },
        { title: 'Probability', text: middle ? `1 − ${show(b)}² = ${toDecimals(p * 100, 1)}%` : `${show(a)}² = ${toDecimals(p * 100, 1)}%` },
      ],
      explanation: `${toDecimals(p * 100, 1)}%. This is a figure for valuing the option. It is no forecast of how often such an option is used in real life.`,
      answer: p * 100,
      errors: keyed(rng, [
        err((middle ? a * a : 1 - b * b) * 100, middle ? 'Left out the middle end.' : 'Counted the middle end too.', `At ${rs(e[1])} the ${kind} ${middle ? 'is used as well' : 'lapses'}.`),
        err((middle ? a * a + a * b : 2 * a * b) * 100, middle ? 'Counted one way to the middle.' : 'Gave the chance of the middle end.', middle ? 'Two ways lead there.' : `At ${rs(e[1])} the ${kind} lapses.`),
        err(a * 100, 'Gave the chance for one period.', 'There are two moves.'),
        err((middle ? 1 - a * a : b * b) * 100, 'Exchanged the chances of rise and fall.', `The chance of a rise is ${show(q)}.`),
        err((1 - p) * 100, 'Gave the probability that the option lapses.', 'The question asks for the opposite.'),
      ], 5),
    };
  }, 100),
  check(q) {
    const [s, k] = amounts(q) as [number, number];
    const m = readStep(q);
    const p = chanceUp(m);
    const sign = kindIn(q) === 'call' ? 1 : -1;
    let t = 0;
    for (const a of [0, 1]) for (const b of [0, 1]) if (sign * (s * (a ? m.up : m.down) * (b ? m.up : m.down) - k) > 0) t += (a ? p : 1 - p) * (b ? p : 1 - p);
    return 100 * t;
  },
});

const ownSteps = figureTemplate({
  id: 'R06.what-the-right-to-early-use-is-worth',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const x = earlyPut(rng);
    if (x === null) return null;
    const { s, m, k, q, keepLo, lo, useLo, american, european } = x;
    const answer = american - european;
    if (answer < 0.4) return null;
    return {
      text: `${intro(rng, s, m)} Two puts have an exercise price of ${rs(k)} and end after two periods. One is European, the other American. By how much is the American put worth more today?`,
      conventions: [TREE_NOTE, 'The American put may be used today, after one period or after two. Round only the last figure.'],
      hints: ['The two puts differ only where early use is better. Find this point of the tree.', 'Then bring the gain at this point back to today.'],
      working: [
        { title: 'Chance of a rise', text: show(q) },
        { title: `After a fall, share at ${rs(lo)}`, text: `Use: ${rs(useLo)}. Keep: ${p2(keepLo)}. Early use gains ${p2(useLo - keepLo)}` },
        { title: 'At the other points', text: 'After a rise, and today, keeping the put is better' },
        { title: 'Worth today', text: `${show(1 - q)} × ${dec(useLo - keepLo, 4)} ÷ ${m.growth} = ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. Valued in full and rounded, the American put is worth ${p2(american)} and the European one ${p2(european)}. After a fall the holder would rather have the exercise price at once.`,
      answer,
      errors: keyed(rng, rng.shuffle([
        err(useLo - keepLo, 'Gave the gain at the point of early use.', 'It arises only after a fall, and one period later.'),
        err((useLo - keepLo) / m.growth, 'Left out the chance of a fall.', `It is ${show(1 - q)}.`),
        err((1 - q) * (useLo - keepLo), 'Did not discount.', 'The gain arises after one period.'),
        err((q * (useLo - keepLo)) / m.growth, 'Used the chance of a rise.', 'Early use pays after a fall.'),
        err(((1 - q) ** 2 * (useLo - keepLo)) / m.growth, 'Multiplied by the chance of two falls.', 'One fall is enough to reach the point of early use.'),
        err(((1 - q) * (useLo - keepLo)) / m.growth ** 2, 'Discounted for two periods.', 'The gain arises after one period.'),
        err(Math.max(0, k - s), 'Gave the inner value of today.', 'Both puts have the same one.'),
      ].filter((v) => v.value > 0.05 && Math.abs(v.value - answer) > 0.02)), 3),
    };
  }, 400),
  check(q) {
    const [s, k] = amounts(q) as [number, number];
    return onTree('put', s, k, readStep(q), 2, true) - onTree('put', s, k, readStep(q), 2);
  },
});

export const treeTemplates: Template[] = [shares, loan, wrongQuote, riskNeutral, once, ends, inMoney, twice, americanPut, useOrKeep, ownSteps].map((t) => twoMarks(t as Template));
