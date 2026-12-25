/** R06 figure templates on one move with two given prices: value with a yearly rate, and the calls that cover a holding. */
import { copyOf, oneStep, type Step } from '@/engine/markets/optionModels';
import { innerValue } from '@/engine/markets/optionPayoff';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { PAISE, err, figureTemplate, grab, keyed, nos, p2, patiently, pickPerson, pickShare, rs, sums, tidy, twoMarks } from './R04.shared';
import { TREE_NOTE, kindIn, round4 } from './R06.shared';

const SPOTS = [200, 250, 300, 400, 450, 500, 600, 750, 800] as const;
const WORDS: Record<number, string> = { 3: 'three months', 6: 'six months' };
/** Two later prices in tens, on both sides of the price of today. */
const twoPrices = (rng: Rng): [number, number, number] => {
  const s = rng.pick(SPOTS);
  return [s, Math.round((s * rng.pick([1.1, 1.15, 1.2, 1.25])) / 10) * 10, Math.round((s * rng.pick([0.8, 0.85, 0.9, 0.95])) / 10) * 10];
};
const factors = (s: number, hi: number, lo: number, growth: number): Step => ({ up: hi / s, down: lo / s, growth });

const yearlyRate = figureTemplate({
  id: 'R06.option-from-two-prices-and-a-yearly-rate',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const [s, hi, lo] = twoPrices(rng);
    const kind = rng.pick(['call', 'put'] as const);
    const months = rng.pick([3, 6]);
    const rate = rng.pick([6, 8, 10, 12]);
    const continuous = rng.bool();
    const k = rng.step(lo + 10, hi - 10, 10);
    const view = rng.pick([60, 70, 75, 80]);
    const t = months / 12;
    const growthOf = (years: number) => (continuous ? round4(Math.exp((rate / 100) * years)) : tidy(1 + (rate / 100) * years));
    const g = growthOf(t);
    const m = factors(s, hi, lo, g);
    if (g >= m.up - 0.02 || g <= m.down + 0.02) return null;
    const p = (s * g - lo) / (hi - lo);
    const mine = kind === 'call' ? p : 1 - p;
    const pay = kind === 'call' ? hi - k : k - lo;
    const answer = (mine * pay) / g;
    if (answer < 5 || Math.abs(p - 0.5) < 0.03 || Math.abs(p - view / 100) < 0.05) return null;
    const real = kind === 'call' ? view / 100 : 1 - view / 100;
    const year = growthOf(1);
    const q = (s * year - lo) / (hi - lo);
    const wholeYear = ((kind === 'call' ? q : 1 - q) * pay) / year;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)}. In ${WORDS[months]} it will cost either ${rs(hi)} or ${rs(lo)}. ${pickPerson(rng)} gives the higher price a chance of ${view}%. A European ${kind} with an exercise price of ${rs(k)} ends on that day. The risk-free rate is ${rate}% a year, ${continuous ? `compounded continuously, so ₹ 1 grows to ₹ ${toDecimals(g, 4)} in ${WORDS[months]}` : `as simple interest for ${WORDS[months]}`}. What is the ${kind} worth today?`,
      conventions: [TREE_NOTE, 'Give the option to two decimal places. Round only the last figure.'],
      hints: ['How much does ₹ 1 grow to in this time?', 'With which chance of the higher price would the share itself grow just as much?'],
      working: [
        { title: 'Growth without risk', text: continuous ? `${toDecimals(g, 4)}, as given` : `1 + ${tidy(rate / 100)} × ${t} = ${g}` },
        { title: 'Chance of the higher price', text: `(${s} × ${g} − ${nos(lo)}) ÷ (${nos(hi)} − ${nos(lo)}) = ${toDecimals(p, 4)}${kind === 'put' ? `. Lower price: ${toDecimals(1 - p, 4)}` : ''}` },
        { title: 'Value', text: `${toDecimals(mine, 4)} × ${pay} ÷ ${g} = ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. The ${view}% is only a view of the share. It is not used, since shares and a loan copy the ${kind} at the same cost whatever anyone expects.`,
      answer,
      errors: keyed(rng, [
        err((real * pay) / g, 'Used the chance from the forecast.', 'A forecast does not go with the risk-free rate.'),
        err(wholeYear, 'Took the rate for a whole year.', `The ${kind} runs for ${WORDS[months]} only.`),
        err(mine * pay, 'Did not discount.', `The pay-off comes in ${WORDS[months]}.`),
        err(((1 - mine) * pay) / g, 'Used the chance of the other case.', `The ${kind} pays at the ${kind === 'call' ? 'higher' : 'lower'} price.`),
        err((0.5 * pay) / g, 'Took both cases as equally likely.', 'The risk-neutral chance follows from the two prices and the rate.'),
      ].filter((e) => e.value > 0.5 && Math.abs(e.value - answer) > 0.1), 3),
    };
  }, 200),
  check(q) {
    const [s, hi, lo, k] = sums(q) as [number, number, number, number];
    const years = /In six months/.test(q.prompt.text) ? 0.5 : 0.25;
    const g = /simple interest/.test(q.prompt.text) ? 1 + (grab(q, /risk-free rate is (\d+)% a year/) / 100) * years : grab(q, /grows to ₹ (1\.\d+) in/);
    return oneStep(kindIn(q), s, k, factors(s, hi, lo, g));
  },
});

const CALLS: OptionFormat = { dp: 0, text: (n) => `${nos(n)} calls`, roundingNote: 'Numbers of calls are rounded to whole calls.' };
const cover = figureTemplate({
  id: 'R06.calls-that-cover-a-holding-for-one-move',
  conceptId: 'c4',
  difficulty: 'medium',
  format: CALLS,
  build: patiently((rng: Rng) => {
    const [s, hi, lo] = twoPrices(rng);
    const delta = rng.pick([0.25, 0.4, 0.6, 0.75, 0.8]);
    const held = rng.step(300, 3000, 300);
    const k = tidy(hi - delta * (hi - lo));
    const n = tidy(held / delta);
    if (!Number.isInteger(k) || !Number.isInteger(n) || k % 5 !== 0) return null;
    const worth = held * lo;
    return {
      text: `${pickPerson(rng)} holds ${nos(held)} shares of ${pickShare(rng)}, which cost ${rs(s)} each today. In three months one share will cost either ${rs(hi)} or ${rs(lo)}. How many European calls with an exercise price of ${rs(k)} that end on that day have to be written, so that shares and calls together are worth the same in both cases?`,
      conventions: ['Each call is for one share. Ignore premiums, interest, tax and dealing costs.'],
      hints: ['By how much do share and call differ between the two cases?', 'One call makes up for only a part of one share.'],
      working: [
        { title: 'Call on the last day', text: `${rs(hi - k)} or ₹ 0` },
        { title: 'Delta', text: `${hi - k} ÷ (${nos(hi)} − ${nos(lo)}) = ${delta}` },
        { title: 'Calls', text: `${nos(held)} ÷ ${delta} = ${nos(n)}` },
        { title: 'Test', text: `${nos(held)} × ${nos(hi)} − ${nos(n)} × ${hi - k} = ${rs(held * hi - n * (hi - k))}, and ${nos(held)} × ${nos(lo)} = ${rs(worth)}` },
      ],
      explanation: `${nos(n)} calls. Shares and calls are then worth ${rs(worth)} in both cases, so the holding bears no risk over this one move.`,
      answer: n,
      errors: keyed(rng, [
        err(held * delta, 'Multiplied by the delta.', 'This gives shares for calls. Here calls are looked for, so divide.'),
        err(held, 'Wrote one call for each share.', `A call moves by only ${delta} of the move of the share.`),
        err(held / (1 - delta), 'Used the delta of the put.', `For the call the difference of ${rs(hi - k)} counts.`),
      ], 3),
    };
  }, 200),
  check(q) {
    const [s, hi, lo, k] = sums(q) as [number, number, number, number];
    return Number(/holds ([\d,]+) shares/.exec(q.prompt.text)?.[1]?.replace(/,/g, '')) / copyOf(s, factors(s, hi, lo, 1), innerValue('call', hi, k), innerValue('call', lo, k)).shares;
  },
});

export const priceTemplates: Template[] = [yearlyRate, cover].map((t) => twoMarks(t as Template));
