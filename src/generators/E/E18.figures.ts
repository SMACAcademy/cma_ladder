/**
 * E18 figure templates: the rate passed on to borrowers (c11), the effective interest on a bond (c12), and the
 * funds that a cash reserve ratio leaves for lending (c13). Every wrong option is the exact result of a named
 * slip, and each verify works the answer out again from the printed question. Rates are examples only.
 */
import { toDecimals } from '@/engine/math/round';
import type { Difficulty, McqQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, answerText, err, near, numericMcq, readNumber, withRetries, type McqBody, type OptionFormat } from '../shared/objective';

const meta = (name: string, conceptId: string, difficulty: Difficulty) => ({ id: `E18.${name}`, topicId: 'E18', conceptId, kind: 'mcq' as const, difficulty, version: 1, marks: 1 });

const crore = (n: number) => `${formatRupees(n)} crore`;
const CRORE: OptionFormat = { dp: 0, text: (n) => crore(Math.round(n)), roundingNote: 'Amounts in the options are rounded to the nearest whole number of crores.' };
const RATE: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Rates in the options are rounded to two decimal places.' };
const EXAMPLE = 'The rates are examples and not the rates in force.';
const CRR = 'The cash reserve ratio is the share of deposits that a bank must keep as cash.';
const NO_SPARE = 'Banks keep only the required cash and lend out the rest.';
const PLACES = ['Avantika', 'Suvarna Desh', 'Saptagiri', 'Indravati', 'Tamraparni', 'Charumati', 'Sonbhadra'] as const;
const TRADERS = ['A cloth trader', 'A rice mill', 'A printing press', 'A toy maker', 'A furniture workshop', 'A bakery'] as const;

/** Every number in the prompt, in order. */
const figures = (q: McqQuestion) => [...q.prompt.text.matchAll(/\d[\d,]*(\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
const pct = (n: number) => `${Number(toDecimals(n, 2))}%`;

// ---------------------------------------------------------------- c11: the rate reaches the borrower

export const extraInterestTemplate: Template<McqQuestion> = {
  ...meta('extra-interest', 'c11', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const loan = rng.step(200000, 1500000, 50000);
    const old = rng.pick([8, 8.5, 9, 9.5, 10]);
    const now = old + rng.pick([1, 1.25, 1.5, 2]);
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(TRADERS)} needs a bank loan of ${formatRupees(loan)} for one year. After the central bank raises the bank rate, the bank’s lending rate goes from ${pct(old)} to ${pct(now)}. How much more interest does the loan now cost?`),
      conventions: ['Simple interest for one year.', EXAMPLE],
      hints: ['Only the rise in the rate matters for the extra cost.'],
      working: [
        { title: 'Rise in the rate', text: `${pct(now)} − ${pct(old)} = ${pct(now - old)}` },
        { title: 'Extra interest', text: `${pct(now - old)} of ${formatRupees(loan)} = ${formatRupees((loan * (now - old)) / 100)}` },
      ],
      explanation: `The loan costs ${formatRupees((loan * (now - old)) / 100)} more a year. Dearer loans lower the demand for credit.`,
      answer: (loan * (now - old)) / 100,
      errors: [
        err((loan * now) / 100, 'Gave the whole interest at the new rate.', 'The question asks for the extra interest only.', true),
        err((loan * old) / 100, 'Gave the interest at the old rate.', 'That was payable even before the change.'),
        err((loan * (now - old)) / 200, 'Counted the higher rate for half the year.', 'The loan runs for the whole year at the new rate.'),
      ],
      format: RUPEES,
    });
  }, 40),
  verify(q) {
    const [loan = NaN] = figures(q);
    const m = /from ([\d.]+)% to ([\d.]+)%/.exec(q.prompt.text);
    return near(readNumber(answerText(q)), (loan / 100) * Number(m?.[2]) - (loan / 100) * Number(m?.[1]), 0.51);
  },
};

export const lendingRateTemplate: Template<McqQuestion> = {
  ...meta('new-lending-rate', 'c11', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const bank = rng.pick([5, 5.5, 6, 6.25, 6.5, 7]);
    const margin = rng.pick([2, 2.5, 3, 3.5]);
    const move = rng.pick([0.25, 0.5, 0.75, 1, 1.25]);
    const up = rng.bool(0.6);
    const next = up ? bank + move : bank - move;
    const market = bank + margin;
    return numericMcq(rng, {
      prompt: rich(`Banks in ${rng.pick(PLACES)} pay a bank rate of ${pct(bank)} and lend to the public at ${pct(market)}. The central bank ${up ? 'raises' : 'lowers'} the bank rate to ${pct(next)}. Banks keep the same profit margin. What is the new lending rate?`),
      conventions: ['The margin of a bank is its lending rate less the bank rate.', EXAMPLE],
      hints: ['Find the margin first. Then add it to the new bank rate.'],
      working: [
        { title: 'Margin', text: `${pct(market)} − ${pct(bank)} = ${pct(margin)}` },
        { title: 'New lending rate', text: `${pct(next)} + ${pct(margin)} = ${pct(next + margin)}` },
      ],
      explanation: `The lending rate moves with the bank rate. It ${up ? 'rises' : 'falls'} to ${pct(next + margin)}, so credit becomes ${up ? 'dearer' : 'cheaper'}.`,
      answer: next + margin,
      errors: [
        err(up ? market - move : market + move, 'Moved the lending rate the other way.', 'The lending rate moves in the same direction as the bank rate.', true),
        err(next, 'Left out the margin.', 'A bank lends at more than it pays.'),
        err(margin + move, 'Added the change to the margin alone.', 'The bank rate itself must be added as well.'),
        err(next + 2 * margin, 'Added the margin twice.', 'The margin is added once to the new bank rate.'),
      ],
      format: RATE,
    });
  }, 40),
  verify(q) {
    const [bank = NaN, market = NaN, next = NaN] = figures(q);
    return near(readNumber(answerText(q)), market + (next - bank), 0.0051);
  },
};

// ---------------------------------------------------------------- c12: the effective interest on a bond

export const bondYieldTemplate: Template<McqQuestion> = {
  ...meta('effective-rate-on-a-bond', 'c12', 'medium'),
  version: 2,
  generate: withRetries((rng): McqBody | null => {
    const face = rng.pick([1000, 2000, 5000]);
    const rate = rng.pick([6, 7, 8, 9, 10, 12]);
    const price = (face * rng.pick([75, 80, 120, 125, 150, 160, 200])) / 100;
    const interest = (face * rate) / 100;
    const answer = (interest / price) * 100;
    return numericMcq(rng, {
      prompt: rich(`A Government bond of face value ${formatRupees(face)} pays interest of ${rate}% a year on its face value. Open market operations move its price to ${formatRupees(price)}. What effective rate of interest does a buyer now earn?`),
      conventions: ['The effective rate is the yearly interest as a percentage of the price paid. Any gain or loss when the bond is repaid is ignored.'],
      hints: ['The yearly interest in rupees does not change. Compare it with the price paid.'],
      working: [
        { title: 'Yearly interest', text: `${rate}% of ${formatRupees(face)} = ${formatRupees(interest)}` },
        { title: 'Effective rate', text: `${formatRupees(interest)} ÷ ${formatRupees(price)} × 100 = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `The interest of ${formatRupees(interest)} is fixed, so a ${price > face ? 'dearer' : 'cheaper'} bond gives a ${price > face ? 'lower' : 'higher'} effective rate: ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err((rate * price) / face, 'Moved the rate in the same direction as the price.', 'With fixed interest, the effective rate moves against the price.', true),
        err(rate, 'Gave the rate printed on the bond.', 'That rate is on the face value and not on the price paid.'),
        err((interest / (price + face)) * 200, 'Used the average of the face value and the price.', 'The buyer pays the price, so only the price counts.'),
        err((Math.abs(price - face) / face) * 100, 'Gave the change in price as a rate.', 'The rate compares the interest with the price.'),
      ],
      format: RATE,
    });
  }, 40),
  verify(q) {
    const [face = NaN, rate = NaN, price = NaN] = figures(q);
    return near((readNumber(answerText(q)) * price) / 100, (face * rate) / 100, (0.0051 * price) / 100);
  },
};

export const bondPriceTemplate: Template<McqQuestion> = {
  ...meta('bond-price-for-a-rate', 'c12', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const face = rng.pick([1000, 2000, 5000]);
    const rate = rng.pick([6, 8, 9, 10, 12]);
    const target = rng.pick([4, 5, 6, 7.5, 8, 10, 12, 15]);
    const price = (face * rate) / target;
    if (target === rate || !Number.isInteger(price) || price > 2.5 * face) return null;
    const interest = (face * rate) / 100;
    return numericMcq(rng, {
      prompt: rich(`A Government bond of face value ${formatRupees(face)} pays interest of ${rate}% a year on its face value. After heavy ${price > face ? 'buying' : 'selling'} by the central bank, a buyer earns an effective rate of ${pct(target)}. What is the price of the bond now?`),
      conventions: ['The effective rate is the yearly interest as a percentage of the price paid. Any gain or loss when the bond is repaid is ignored.'],
      hints: ['Find the yearly interest in rupees. At what price is it the stated percentage?'],
      working: [
        { title: 'Yearly interest', text: `${rate}% of ${formatRupees(face)} = ${formatRupees(interest)}` },
        { title: 'Price', text: `${formatRupees(interest)} ÷ ${pct(target)} = ${formatRupees(price)}` },
      ],
      explanation: `At ${formatRupees(price)}, the fixed interest of ${formatRupees(interest)} is ${pct(target)} of the price. ${price > face ? 'Buying raised the price and lowered the rate.' : 'Selling lowered the price and raised the rate.'}`,
      answer: price,
      errors: [
        err((face * target) / rate, 'Moved the price in the same direction as the rate.', 'With fixed interest, the price moves against the effective rate.', true),
        err(face, 'Gave the face value.', 'The face value stays the same, but the market price does not.'),
        err(face * (1 + (rate - target) / 100), 'Changed the price by the gap between the two rates.', 'The price must make the interest equal to the effective rate.'),
      ],
      format: RUPEES,
    });
  }, 60),
  verify(q) {
    const [face = NaN, rate = NaN, target = NaN] = figures(q);
    return near(readNumber(answerText(q)) * target, face * rate, 0.51 * target);
  },
};

// ---------------------------------------------------------------- c13: the cash reserve ratio

export const lendableFundsTemplate: Template<McqQuestion> = {
  ...meta('funds-left-to-lend', 'c13', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const deposits = rng.step(2000, 20000, 500);
    const ratio = rng.pick([5, 8, 10, 12, 15]);
    const cash = (deposits * ratio) / 100;
    if (!Number.isInteger(cash)) return null;
    return numericMcq(rng, {
      prompt: rich(`Banks in ${rng.pick(PLACES)} hold deposits of ${crore(deposits)}. The cash reserve ratio is ${ratio}%. How much can they lend out of these deposits?`),
      conventions: [CRR, NO_SPARE, EXAMPLE],
      hints: ['Set aside the required cash first.'],
      working: [
        { title: 'Cash to be kept', text: `${ratio}% of ${crore(deposits)} = ${crore(cash)}` },
        { title: 'Left to lend', text: `${crore(deposits)} − ${crore(cash)} = ${crore(deposits - cash)}` },
      ],
      explanation: `${crore(cash)} must stay as cash, so ${crore(deposits - cash)} can be lent.`,
      answer: deposits - cash,
      errors: [
        err(deposits, 'Lent out every rupee.', 'Part of the deposits must be kept as cash.', true),
        err(cash, 'Gave the cash that must be kept.', 'The question asks for the rest, which can be lent.'),
        err(deposits + cash, 'Added the reserve to the deposits.', 'The reserve is taken out of the deposits.'),
        err(deposits - 2 * cash, 'Took the reserve away twice.', 'The required cash is set aside only once.'),
      ],
      format: CRORE,
    });
  }, 40),
  verify(q) {
    const [deposits = NaN, ratio = NaN] = figures(q);
    return near(readNumber(answerText(q)), deposits * (1 - ratio / 100), 0.51);
  },
};

export const fundsAfterChangeTemplate: Template<McqQuestion> = {
  ...meta('funds-after-a-ratio-change', 'c13', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const deposits = rng.step(4000, 40000, 1000);
    const old = rng.pick([3, 4, 5, 6, 8]);
    const next = old + rng.pick([-1.5, -1, -0.5, 0.5, 1, 1.5, 2]);
    const change = (deposits * Math.abs(next - old)) / 100;
    if (!Number.isInteger(change)) return null;
    const up = next > old;
    return numericMcq(rng, {
      prompt: rich(`Banks in ${rng.pick(PLACES)} hold deposits of ${crore(deposits)}. The central bank ${up ? 'raises' : 'lowers'} the cash reserve ratio from ${pct(old)} to ${pct(next)}. By how much ${up ? 'do the funds that banks can lend fall' : 'do the funds that banks can lend rise'} at once?`),
      conventions: [CRR, NO_SPARE, EXAMPLE],
      hints: ['Compare the cash that banks must keep before and after the change.'],
      working: [
        { title: 'Change in the ratio', text: `${pct(Math.max(old, next))} − ${pct(Math.min(old, next))} = ${pct(Math.abs(next - old))}` },
        { title: 'Change in funds to lend', text: `${pct(Math.abs(next - old))} of ${crore(deposits)} = ${crore(change)}` },
      ],
      explanation: `Banks must keep ${crore(change)} ${up ? 'more' : 'less'} as cash, so they can lend that much ${up ? 'less' : 'more'} at once.`,
      answer: change,
      errors: [
        err((deposits * next) / 100, 'Gave the whole cash reserve at the new ratio.', 'Only the change in the reserve frees or locks up funds.', true),
        err((deposits * old) / 100, 'Gave the cash reserve at the old ratio.', 'That amount was already being kept.'),
        err((deposits * (old + next)) / 100, 'Added the two ratios.', 'The new ratio replaces the old one.'),
        err(change / 2, 'Took only half of the change.', 'The full change applies to all the deposits.'),
      ],
      format: CRORE,
    });
  }, 60),
  verify(q) {
    const [deposits = NaN, old = NaN, next = NaN] = figures(q);
    return near(readNumber(answerText(q)), Math.abs((deposits * next) / 100 - (deposits * old) / 100), 0.51);
  },
};

export const newRatioTemplate: Template<McqQuestion> = {
  ...meta('ratio-for-a-target', 'c13', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const deposits = rng.step(4000, 40000, 1000);
    const old = rng.pick([3, 4, 5, 6, 8]);
    const move = rng.pick([0.5, 0.75, 1, 1.25, 1.5, 2]);
    const up = rng.bool();
    const next = up ? old + move : old - move;
    const change = (deposits * move) / 100;
    if (!Number.isInteger(change)) return null;
    return numericMcq(rng, {
      prompt: rich(`Banks in ${rng.pick(PLACES)} hold deposits of ${crore(deposits)}, and the cash reserve ratio is ${pct(old)}. The central bank wants the funds that banks can lend to ${up ? 'fall' : 'rise'} at once by ${crore(change)}. What should the new ratio be?`),
      conventions: [CRR, NO_SPARE, EXAMPLE],
      hints: ['What percentage of deposits is the amount to be ' + (up ? 'locked up' : 'released') + '?'],
      working: [
        { title: 'Change needed', text: `${crore(change)} ÷ ${crore(deposits)} × 100 = ${pct(move)}` },
        { title: 'New ratio', text: `${pct(old)} ${up ? '+' : '−'} ${pct(move)} = ${pct(next)}` },
      ],
      explanation: `The ratio must ${up ? 'rise' : 'fall'} by ${pct(move)} of deposits, to ${pct(next)}.`,
      answer: next,
      errors: [
        err(up ? old - move : old + move, 'Moved the ratio the wrong way.', up ? 'A lower ratio would leave banks with more to lend.' : 'A higher ratio would leave banks with less to lend.', true),
        err(move, 'Gave the change and not the new ratio.', 'The change must be applied to the present ratio.'),
        err(up ? old + 2 * move : old - 2 * move, 'Applied the change twice.', 'The change is applied once.'),
        err(old, 'Gave the present ratio.', 'At the present ratio the funds that banks can lend would not change.'),
      ],
      format: RATE,
    });
  }, 60),
  verify(q) {
    const [deposits = NaN, old = NaN, change = NaN] = figures(q);
    const sign = /to fall at once/.test(q.prompt.text) ? 1 : -1;
    return near((readNumber(answerText(q)) * deposits) / 100, (old * deposits) / 100 + sign * change, (0.0051 * deposits) / 100);
  },
};

export const ratioAndSaleTemplate: Template<McqQuestion> = {
  ...meta('ratio-and-securities', 'c13', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const deposits = rng.step(4000, 40000, 1000);
    const old = rng.pick([3, 4, 5, 6]);
    const move = rng.pick([0.5, 1, 1.5, 2]);
    const locked = (deposits * move) / 100;
    const bonds = rng.step(40, 600, 20);
    if (!Number.isInteger(locked) || locked === bonds) return null;
    const sells = rng.bool();
    if (!sells && bonds >= locked) return null;
    const answer = sells ? locked + bonds : locked - bonds;
    return numericMcq(rng, {
      prompt: rich(`Banks in ${rng.pick(PLACES)} hold deposits of ${crore(deposits)}. On one day the central bank raises the cash reserve ratio from ${pct(old)} to ${pct(old + move)} and ${sells ? 'sells securities worth' : 'buys securities worth'} ${crore(bonds)} ${sells ? 'to' : 'from'} the banks. By how much do the funds that banks can lend fall?`),
      conventions: [CRR, NO_SPARE, 'Deposits do not change on that day.', EXAMPLE],
      hints: ['Work out the two effects one by one. Then ask whether they pull the same way.'],
      working: [
        { title: 'Higher ratio', text: `${pct(move)} of ${crore(deposits)} = ${crore(locked)} locked up` },
        { title: sells ? 'Sale of securities' : 'Purchase of securities', text: sells ? `Banks pay ${crore(bonds)} to the central bank` : `Banks receive ${crore(bonds)} from the central bank` },
        { title: 'Together', text: `${crore(locked)} ${sells ? '+' : '−'} ${crore(bonds)} = ${crore(answer)}` },
      ],
      explanation: sells ? `Both moves take funds from banks, so they can lend ${crore(answer)} less.` : `The purchase gives back part of what the higher ratio locks up, so banks can lend ${crore(answer)} less.`,
      answer,
      errors: [
        err(sells ? Math.abs(locked - bonds) : locked + bonds, sells ? 'Set the sale against the higher ratio.' : 'Added the purchase to the higher ratio.', sells ? 'A sale of securities also takes money out of banks.' : 'A purchase of securities puts money into banks.', true),
        err(locked, 'Counted the higher ratio alone.', 'The securities change the funds of banks as well.'),
        err(bonds, 'Counted the securities alone.', 'The higher ratio changes the funds of banks as well.'),
        err((deposits * (old + move)) / 100, 'Gave the whole reserve at the new ratio.', 'Only the change in the reserve matters, and the securities have to be counted.'),
      ],
      format: CRORE,
    });
  }, 80),
  verify(q) {
    const [deposits = NaN, old = NaN, next = NaN, bonds = NaN] = figures(q);
    const locked = (deposits * next) / 100 - (deposits * old) / 100;
    return near(readNumber(answerText(q)), /sells securities/.test(q.prompt.text) ? locked + bonds : locked - bonds, 0.51);
  },
};
