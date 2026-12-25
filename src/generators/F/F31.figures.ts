/**
 * F31 figure templates: yield, the share price by Walter, Gordon and Modigliani–Miller, new shares to issue, Lintner,
 * the residual dividend, bonus issues and splits, and the limits on a dividend out of free reserves.
 */
import { toDecimals } from '@/engine/math/round';
import { gordonPrice, lintnerDividend, mmClosingPrice, mmNewMoney, walterPrice } from '@/engine/finance/capital';
import type { Rng } from '../rng';
import type { Template } from '../api';
import {
  RUPEES, TWO_PLACES, computedTextTemplate, err, figureTemplate, grab, many, paise, pct, percents, pickCompany, rupees, signedErrors, twoMarks, type OptionFormat,
} from './F16.shared';

const PERCENT_2: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Percentages in the options are rounded to two decimal places.' };
const PAISE: OptionFormat = { dp: 2, text: (n) => `₹ ${toDecimals(n, 2).replace(/^\d+/, (d) => many(Number(d)))}`, roundingNote: 'Amounts in the options are rounded to the nearest paisa.' };
const SHARES: OptionFormat = { dp: 0, text: (n) => `${many(n)} shares`, roundingNote: 'The options are rounded to whole shares.' };
const WHOLE_PERCENT: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Percentages in the options are rounded to one decimal place.' };
const L = 100_000;
const FACE = 10;
/** True for an amount that ends in half a paisa, which two ways of working may round differently. */
const half = (n: number) => Math.abs(((n * 100) % 1) - 0.5) < 1e-4;
const tidy = (n: number) => Math.round(n * 1e6) / 1e6;
const isWhole = (n: number) => Math.abs(n - Math.round(n)) < 1e-7;
const LEVEL = 'Earnings, return and cost of equity stay the same for ever, and there is no outside finance.';

// ---------------------------------------------------------------- c1: yield

const dividendYield = figureTemplate({
  id: 'F31.dividend-yield',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT_2,
  build(rng) {
    const rate = rng.step(20, 120, 10);
    const d = (FACE * rate) / 100;
    const eps = tidy(d * rng.pick([1.25, 1.5, 2, 2.5, 3, 4]));
    const price = rng.step(80, 400, 10);
    const answer = (100 * d) / price;
    if (answer < 1.5 || answer > 9 || half(answer)) return null;
    return {
      text: `${pickCompany(rng)} declares a dividend of ${rate}% on its shares of ₹ ${FACE} each. Earnings per share are ${paise(eps)}, and the share sells at ${paise(price)}. What is the dividend yield?`,
      conventions: [TWO_PLACES],
      hints: ['A dividend rate is always a part of the face value. A yield is a part of the price.'],
      working: [
        { title: 'Dividend per share', text: `${rate}% of ₹ ${FACE} = ${paise(d)}` },
        { title: 'Yield', text: `${paise(d)} ÷ ${paise(price)} = ${pct(answer)}` },
      ],
      explanation: `The dividend is ${paise(d)} a share, and a buyer pays ${paise(price)} for it. That is a yield of ${pct(answer)}.`,
      answer,
      errors: [
        err((100 * eps) / price, 'Set the earnings against the price.', 'That is the earnings yield. Shareholders receive only the dividend.', true),
        err((100 * (eps - d)) / price, 'Set the kept profit against the price.', 'The yield counts what is paid out.'),
        err((100 * d) / eps, 'Gave the payout ratio.', 'The payout ratio sets the dividend against earnings, and the yield sets it against the price.'),
        err((100 * (eps + d)) / price, 'Added the dividend to the earnings.', 'The dividend is paid out of the earnings, and the yield counts the dividend alone.'),
      ],
    };
  },
  check: (q) => (percents(q)[0]! * FACE) / grab(q, /sells at ₹ ([\d,.]+\d)/),
});

// ---------------------------------------------------------------- c3: Walter

interface Dividend {
  e: number;
  d: number;
  r: number;
  k: number;
}
function pays(rng: Rng): Dividend | null {
  const [k, r] = [rng.int(8, 16), rng.int(6, 24)];
  if (Math.abs(r - k) < 2) return null;
  const e = rng.step(5, 24, 1);
  const d = tidy(e * rng.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8]));
  return { e, d, r, k };
}

const walter = figureTemplate({
  id: 'F31.price-by-walter',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const x = pays(rng);
    if (x === null) return null;
    const { e, d, r, k } = x;
    const answer = walterPrice(e, d, r, k);
    if (half(answer)) return null;
    const p = (a: number) => (a * 100) / k;
    return {
      text: `${pickCompany(rng)} earns ${paise(e)} a share and pays a dividend of ${paise(d)} a share. It earns ${r}% on what it keeps, and its cost of equity is ${k}%. What is the share worth by Walter’s model?`,
      conventions: [LEVEL, TWO_PLACES],
      hints: ['Kept profit counts for more than a dividend if the company earns more on it than shareholders ask, and for less if it earns less.'],
      working: [
        { title: 'Kept per share', text: `${paise(e)} − ${paise(d)} = ${paise(tidy(e - d))}` },
        { title: 'What the kept part counts for', text: `${paise(tidy(e - d))} × ${r} ÷ ${k} = ${paise((r / k) * (e - d))}` },
        { title: 'Price', text: `(${paise(d)} + ${paise((r / k) * (e - d))}) ÷ ${k}% = ${paise(answer)}` },
      ],
      explanation: `The share is worth ${paise(answer)}. Each kept rupee counts for ${r} ÷ ${k} of a rupee, because the company earns ${r}% on it where shareholders ask ${k}%.`,
      answer,
      errors: [
        err(p(d + (k / r) * (e - d)), 'Turned the ratio of the two rates round.', 'The return of the company goes on top, and the cost of equity below.', true),
        err(p(d + (r / k) * e), 'Counted the whole earnings as kept.', 'The dividend has been paid out. Only the rest is kept.'),
        err(p(e - d + (r / k) * d), 'Exchanged the dividend and the kept part.', 'It is the kept part that earns the return of the company.'),
        err(p(e), 'Left out the return on kept profit.', 'Earnings ÷ cost of equity is right only if both rates are the same.'),
        err(p((r / k) * (e - d)), 'Left out the dividend.', 'Shareholders receive the dividend as well as the fruits of what is kept.'),
      ],
    };
  },
  check: (q) => {
    const [e, d] = [grab(q, /earns ₹ ([\d.]+\d|\d) a share/), grab(q, /dividend of ₹ ([\d.]+\d|\d) a share/)];
    const [r, k] = percents(q) as [number, number];
    return (100 * d) / k + ((e - d) * r * 100) / (k * k);
  },
});

const bestPayout = computedTextTemplate({
  id: 'F31.best-payout-by-walter',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const [k, r] = [rng.pick([8, 10, 12.5, 16]), rng.int(5, 20)];
    const e = rng.step(4, 30, 1);
    if (Math.abs(r - k) < 1.5) return null;
    const [keep, pay] = [walterPrice(e, 0, r, k), walterPrice(e, e, r, k)];
    if (!isWhole(keep * 100) || !isWhole(pay * 100)) return null;
    const say = (nil: boolean, price: number) => `${nil ? 'Pay out nothing' : 'Pay out everything'}: ${paise(tidy(price))}`;
    const nil = r > k;
    const [best, other] = nil ? [keep, pay] : [pay, keep];
    return {
      text: `${pickCompany(rng)} earns ${paise(e)} a share. It can earn ${r}% on any profit that it keeps, and its cost of equity is ${k}%. Which payout gives the highest price by Walter’s model, and what is that price?`,
      conventions: [LEVEL],
      hints: ['Who can do more with a rupee of profit, the company or its shareholders?'],
      working: [
        { title: 'Compare the rates', text: `The company earns ${r}% and shareholders ask ${k}%, so each kept rupee counts for ${nil ? 'more' : 'less'} than a rupee.` },
        { title: 'Price if nothing is paid out', text: `(${paise(e)} × ${r} ÷ ${k}) ÷ ${k}% = ${paise(tidy(keep))}` },
        { title: 'Price if everything is paid out', text: `${paise(e)} ÷ ${k}% = ${paise(tidy(pay))}` },
      ],
      explanation: `The highest price is ${paise(tidy(best))}, when the company ${nil ? 'keeps all its profit' : 'pays out all its profit'}. In this model the best payout is nil or full, unless both rates are the same.`,
      correct: say(nil, best),
      errors: [
        err(say(!nil, other), 'Turned the rule round.', 'Keep profit if the company earns more than shareholders ask, and pay it out if it earns less.', true),
        err(say(nil, other), 'Chose the right payout with the price of the other one.', 'Put the payout into the model and work out its own price.'),
        err(say(!nil, best), 'Found the highest price, but gave the wrong payout for it.', 'Check which payout leads to this price.'),
      ],
    };
  },
  check(q) {
    const e = grab(q, /earns ₹ (\d+) a share/);
    const [r, k] = percents(q) as [number, number];
    const price = Math.max(e / k, (e * r) / (k * k)) * 100;
    return `${r > k ? 'Pay out nothing' : 'Pay out everything'}: ${paise(tidy(price))}`;
  },
});

const returnFromPrice = figureTemplate({
  id: 'F31.return-from-a-price-by-walter',
  conceptId: 'c3',
  difficulty: 'complex',
  format: WHOLE_PERCENT,
  build(rng) {
    const x = pays(rng);
    if (x === null) return null;
    const { e, d, r, k } = x;
    const price = walterPrice(e, d, r, k);
    if (!isWhole(price * 10)) return null;
    const need = tidy((price * k) / 100);
    const kept = tidy(e - d);
    return {
      text: `The shares of ${pickCompany(rng)} are worth ${paise(tidy(price))} each by Walter’s model. Earnings are ${paise(e)} a share, the dividend is ${paise(d)} a share, and the cost of equity is ${k}%. What does the company earn on the profit that it keeps?`,
      conventions: [LEVEL],
      hints: ['Work back from the price: price × cost of equity is what the dividend and the kept part count for together.'],
      working: [
        { title: 'Total that the price stands for', text: `${paise(tidy(price))} × ${k}% = ${paise(need)}` },
        { title: 'Part that comes from kept profit', text: `${paise(need)} − ${paise(d)} = ${paise(tidy(need - d))}` },
        { title: 'Return', text: `${paise(tidy(need - d))} ÷ ${paise(kept)} × ${k}% = ${r}%` },
      ],
      explanation: `The company earns ${r}%. As this is ${r > k ? 'above' : 'below'} the ${k}% that shareholders ask, a ${r > k ? 'lower' : 'higher'} dividend would raise the price in this model.`,
      answer: r,
      errors: [
        err((k * kept) / tidy(need - d), 'Turned the last fraction round.', 'The part that comes from kept profit goes on top, over the kept profit itself.', true),
        err((need / e) * k, 'Set the total against the whole earnings.', 'The dividend counts at its own value. Take it off first, and compare the rest with kept profit.'),
        err((need / kept) * k, 'Did not take off the dividend.', 'A part of the price rests on the dividend.'),
        err(((need - d) / e) * k, 'Divided by the whole earnings.', 'Only the kept part earns this return.'),
        err((100 * e) / price, 'Gave the earnings yield.', 'Earnings ÷ price equals the return only by chance.'),
      ],
    };
  },
  check: (q) => {
    const [p, e, d, k] = [grab(q, /worth ₹ ([\d,.]+\d|\d) each/), grab(q, /Earnings are ₹ ([\d.]+\d|\d) a/), grab(q, /dividend is ₹ ([\d.]+\d|\d) a/), percents(q)[0]!];
    // p = (100 ÷ k)·d + (100·r ÷ k²)·(e − d)
    return ((p - (100 * d) / k) * k * k) / (100 * (e - d));
  },
});

// ---------------------------------------------------------------- c4: Gordon

const gordon = figureTemplate({
  id: 'F31.price-by-gordon',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const [k, r, b] = [rng.int(10, 16), rng.int(6, 20), rng.pick([20, 25, 30, 40, 60, 70, 75])];
    const e = rng.step(5, 24, 1);
    const g = (b * r) / 100;
    if (Math.abs(r - k) < 2 || k - g < 3 || k - ((100 - b) * r) / 100 < 1) return null;
    const answer = gordonPrice(e, b, r, k);
    if (half(answer)) return null;
    const d = tidy((e * (100 - b)) / 100);
    return {
      text: `${pickCompany(rng)} earns ${paise(e)} a share and keeps ${b}% of it for growth. It earns ${r}% on its investments, and its cost of equity is ${k}%. What is the share worth by Gordon’s model?`,
      conventions: [LEVEL, TWO_PLACES],
      hints: ['Growth is the part kept × the return on it. Then value a dividend that grows at this rate.'],
      working: [
        { title: 'Dividend per share', text: `${paise(e)} × ${100 - b}% = ${paise(d)}` },
        { title: 'Growth', text: `${b}% × ${r}% = ${pct(g)}` },
        { title: 'Price', text: `${paise(d)} ÷ (${k}% − ${pct(g)}) = ${paise(answer)}` },
      ],
      explanation: `The share is worth ${paise(answer)}: a dividend of ${paise(d)} that grows at ${pct(g)} a year, for a shareholder who asks ${k}%.`,
      answer,
      errors: [
        err((100 * d) / k, 'Left out growth.', 'Kept profit is invested, so later dividends will be higher. Take growth off the cost of equity.', true),
        err((e * b) / (k - g), 'Valued the part that is kept.', 'Shareholders receive the part that is paid out.'),
        err((100 * d) / (k - ((100 - b) * r) / 100), 'Worked out growth from the part paid out.', 'Only what is kept can grow.'),
        err((100 * d) / (k + g), 'Added growth to the cost of equity.', 'Growth makes the share worth more, so it is taken off.'),
        err((100 * e) / (k - g), 'Valued the whole earnings, and growth on top.', 'Profit cannot be paid out and kept at the same time.'),
      ],
    };
  },
  check: (q) => {
    const e = grab(q, /earns ₹ (\d+) a share/);
    const [b, r, k] = percents(q) as [number, number, number];
    return (e * (1 - b / 100)) / (k / 100 - (b / 100) * (r / 100));
  },
});

interface Shift {
  e: number;
  k: number;
  r: number;
  b: [number, number];
  p: [number, number];
}
/** Every change of payout that moves the price between two whole amounts of rupees. */
const SHIFTS: Shift[] = [];
for (const k of [10, 12, 15, 16]) {
  for (let r = 6; r <= 20; r++) {
    for (const [b1, b2] of [[60, 40], [50, 25], [50, 20], [40, 20], [75, 50], [20, 40], [25, 50], [40, 60], [20, 50], [50, 75]] as const) {
      for (let e = 6; e <= 30; e += 2) {
        if (Math.abs(r - k) < 2 || k - (Math.max(b1, b2) * r) / 100 < 2) continue;
        const p: [number, number] = [gordonPrice(e, b1, r, k), gordonPrice(e, b2, r, k)];
        if (p.every(isWhole) && Math.abs(p[0] - p[1]) >= 4) SHIFTS.push({ e, k, r, b: [b1, b2], p });
      }
    }
  }
}
const [UPS, DOWNS] = [SHIFTS.filter((s) => s.p[1] > s.p[0]), SHIFTS.filter((s) => s.p[1] < s.p[0])];
const moved = (n: number) => `${n > 0 ? 'Up' : 'Down'} by ${rupees(Math.abs(n))}`;

const gordonShift = computedTextTemplate({
  id: 'F31.price-change-by-gordon',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const { e, k, r, b, p } = rng.pick(rng.bool() ? UPS : DOWNS);
    const [q1, q2] = [100 - b[0], 100 - b[1]];
    const [d1, d2] = [tidy((e * q1) / 100), tidy((e * q2) / 100)];
    const [g1, g2] = [(b[0] * r) / 100, (b[1] * r) / 100];
    const change = Math.round(p[1] - p[0]);
    const errors = signedErrors(rng, change, [
      err(Math.round((100 * (d2 - d1)) / k), 'Left out growth.', 'With another payout the growth of the dividend changes too.', true),
      err(Math.round((100 * (d2 - d1)) / (k - g1)), 'Kept the old rate of growth.', 'Growth = part kept × return, so it moves with the payout.'),
      err(Math.round(walterPrice(e, d2, r, k) - walterPrice(e, d1, r, k)), 'Used Walter’s model.', 'Gordon’s model values a dividend that grows.'),
    ], moved, { mistake: 'Turned the direction round.', why: `Compare the return of ${r}% with the ${k}% that shareholders ask.` });
    if (errors === null) return null;
    return {
      text: `${pickCompany(rng)} earns ${paise(e)} a share, earns ${r}% on its investments, and has a cost of equity of ${k}%. It has paid out ${q1}% of its profit and will now pay out ${q2}%. By Gordon’s model, how does the value of a share change?`,
      conventions: [LEVEL],
      hints: ['Work out the price twice. With a new payout both the dividend and its growth are new.'],
      working: [
        { title: `Price at ${q1}% payout`, text: `${paise(d1)} ÷ (${k}% − ${pct(g1)}) = ${rupees(Math.round(p[0]))}` },
        { title: `Price at ${q2}% payout`, text: `${paise(d2)} ÷ (${k}% − ${pct(g2)}) = ${rupees(Math.round(p[1]))}` },
        { title: 'Change', text: `${rupees(Math.round(p[1]))} − ${rupees(Math.round(p[0]))} = ${paise(change)}` },
      ],
      explanation: `The price goes from ${rupees(Math.round(p[0]))} to ${rupees(Math.round(p[1]))}. The company earns ${r > k ? 'more' : 'less'} than shareholders ask, so a ${q2 > q1 ? 'higher' : 'lower'} payout ${change > 0 ? 'adds to' : 'takes away from'} the value.`,
      correct: moved(change),
      errors,
    };
  },
  check(q) {
    const e = grab(q, /earns ₹ (\d+) a share/);
    const [r, k, q1, q2] = percents(q) as [number, number, number, number];
    const price = (payout: number) => (e * payout) / (k - r + (payout * r) / 100);
    return moved(Math.round(price(q2) - price(q1)));
  },
});

// ---------------------------------------------------------------- c5: Modigliani and Miller

const MM_NOTE = 'There are no taxes and no issue costs, as Modigliani and Miller assume.';

const closing = figureTemplate({
  id: 'F31.price-at-the-end-of-the-year',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const [p0, k] = [rng.step(80, 400, 10), rng.int(8, 18)];
    const d = rng.step(4, 30, 1);
    const grown = p0 * (1 + k / 100);
    const answer = mmClosingPrice(p0, k, d);
    if (Math.abs(answer - p0) < 1 || d > 0.15 * p0) return null;
    return {
      text: `A share of ${pickCompany(rng)} sells at ${paise(p0)}. Shareholders ask a return of ${k}% a year. The company will pay a dividend of ${paise(d)} a share at the end of the year. By the model of Modigliani and Miller, what will the share sell at just after that?`,
      conventions: [MM_NOTE],
      hints: ['In one year a shareholder must have the price of today and the return on it. A part comes as dividend.'],
      working: [
        { title: 'What a shareholder must have at the end', text: `${paise(p0)} × ${toDecimals(1 + k / 100, 2)} = ${paise(tidy(grown))}` },
        { title: 'Price after the dividend', text: `${paise(tidy(grown))} − ${paise(d)} = ${paise(tidy(answer))}` },
      ],
      explanation: `The share will sell at ${paise(tidy(answer))}. With the dividend of ${paise(d)} the holder has ${paise(tidy(grown))}. Without a dividend the price itself would be ${paise(tidy(grown))}.`,
      answer: tidy(answer),
      errors: [
        err(grown, 'Did not take off the dividend.', 'That is the price if no dividend is paid. Money that has left the company is no longer in the price.', true),
        err(grown + d, 'Added the dividend.', 'The dividend is a part of what the holder gets, so it is taken off.'),
        err(p0 - d, 'Left out the return for the year.', 'The price of today grows by the return that shareholders ask.'),
        err((p0 - d) * (1 + k / 100), 'Took off the dividend at the start of the year.', 'It is paid at the end, so it is taken off after the growth.'),
        err((p0 + d) / (1 + k / 100), 'Used the formula for the price of today.', 'Here the price of today is known, and that of next year is wanted.'),
      ],
    };
  },
  check: (q) => {
    const [p0, d] = [grab(q, /sells at ₹ (\d+)/), grab(q, /dividend of ₹ (\d+)/)];
    return p0 + (p0 * percents(q)[0]!) / 100 - d;
  },
});

interface Issue {
  shares: number;
  p0: number;
  k: number;
  d: number;
  p1: number;
  profit: number;
  invest: number;
  money: number;
  issued: number;
}
function issue(rng: Rng): Issue | null {
  const [p0, k] = [rng.pick([50, 80, 100, 120, 150, 200]), rng.pick([10, 12, 15, 20])];
  const d = rng.int(3, 12);
  const p1 = tidy(mmClosingPrice(p0, k, d));
  const shares = rng.step(20_000, 100_000, 10_000);
  if (!isWhole(p1) || d > 0.12 * p0) return null;
  const issued = rng.step(1_000, 20_000, 1_000);
  const profit = shares * (d + rng.int(2, 12));
  const invest = issued * p1 + profit - shares * d;
  if (issued > shares / 2 || invest <= profit * 1.05 || invest > 4 * profit) return null;
  return { shares, p0, k, d, p1, profit, invest, money: mmNewMoney(invest, profit, d, shares), issued };
}

const newMoney = figureTemplate({
  id: 'F31.money-to-raise-by-new-shares',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const x = issue(rng);
    if (x === null) return null;
    const { shares, d, profit, invest, money } = x;
    const paid = shares * d;
    return {
      text: `${pickCompany(rng)} has ${many(shares)} shares. This year’s profit is ${rupees(profit)}, and a dividend of ${paise(d)} a share will be paid out of it. New projects need ${rupees(invest)} at the end of the year. The company has no other money and takes no loans. How much must it raise by new shares?`,
      conventions: [MM_NOTE],
      hints: ['How much of the profit is still there after the dividend?'],
      working: [
        { title: 'Dividend', text: `${many(shares)} × ${paise(d)} = ${rupees(paid)}` },
        { title: 'Profit kept', text: `${rupees(profit)} − ${rupees(paid)} = ${rupees(profit - paid)}` },
        { title: 'Money to raise', text: `${rupees(invest)} − ${rupees(profit - paid)} = ${rupees(money)}` },
      ],
      explanation: `It must raise ${rupees(money)}. Each rupee paid out as dividend has to come back through new shares, because the projects are carried out in any case.`,
      answer: money,
      errors: [
        err(invest - profit, 'Forgot that the dividend uses up a part of the profit.', 'Only the kept profit can go into the projects.', true),
        err(invest, 'Left out the profit of the year.', 'Kept profit pays for a part of the projects.'),
        err(Math.abs(invest - profit - paid), 'Took off the dividend as well.', 'A dividend adds to the money that is needed.'),
        err(invest + paid, 'Added the dividend, but left out the profit.', 'The profit is there to meet a part of both.'),
        err(invest - paid, 'Took the dividend for a source of money.', 'It leaves the company.'),
      ],
    };
  },
  check: (q) => grab(q, /projects need ₹ ([\d,]+)/) + grab(q, /has ([\d,]+) shares/) * grab(q, /dividend of ₹ (\d+)/) - grab(q, /profit is ₹ ([\d,]+)/),
});

const newShares = figureTemplate({
  id: 'F31.new-shares-to-issue',
  conceptId: 'c5',
  difficulty: 'complex',
  format: SHARES,
  build(rng) {
    const x = issue(rng);
    if (x === null) return null;
    const { shares, p0, k, d, p1, profit, invest, money, issued } = x;
    const bare = p0 * (1 + k / 100);
    return {
      text: `${pickCompany(rng)} has ${many(shares)} shares, which sell at ${paise(p0)} each. Shareholders ask ${k}% a year. At the end of the year the company expects a profit of ${rupees(profit)}, will pay a dividend of ${paise(d)} a share, and needs ${rupees(invest)} for new projects. By the model of Modigliani and Miller, how many new shares must it issue then?`,
      conventions: [MM_NOTE, 'The new shares are sold at the price that rules just after the dividend.', 'No loans are taken.'],
      hints: ['You need two things: the price at the end of the year, and the money that is short.'],
      working: [
        { title: 'Price at the end of the year', text: `${paise(p0)} × ${toDecimals(1 + k / 100, 2)} − ${paise(d)} = ${paise(p1)}` },
        { title: 'Money to raise', text: `${rupees(invest)} − (${rupees(profit)} − ${many(shares)} × ${paise(d)}) = ${rupees(money)}` },
        { title: 'New shares', text: `${rupees(money)} ÷ ${paise(p1)} = ${many(issued)}` },
      ],
      explanation: `It must issue ${many(issued)} shares at ${paise(p1)}. Without a dividend it would issue fewer, at ${paise(tidy(bare))} each. The old shareholders are as well off either way.`,
      answer: issued,
      errors: [
        err(money / p0, 'Sold the new shares at the price of today.', 'They are issued at the end of the year, after the dividend.', true),
        err((invest - profit) / p1, 'Forgot that the dividend uses up a part of the profit.', 'Only what is kept can go into the projects.'),
        err(money / bare, 'Used the price before the dividend.', 'Buyers of new shares do not get this dividend, so they pay less.'),
        err(invest / p1, 'Left out the profit of the year.', 'Kept profit pays for a part of the projects.'),
        err(money / Math.max(p0 - d, 1), 'Left out the growth of the price in the year.', 'The price grows by the return that shareholders ask.'),
      ],
    };
  },
  check: (q) => {
    const [n, p0, e, d, i] = [grab(q, /has ([\d,]+) shares/), grab(q, /sell at ₹ (\d+)/), grab(q, /profit of ₹ ([\d,]+)/), grab(q, /dividend of ₹ (\d+)/), grab(q, /needs ₹ ([\d,]+)/)];
    return (i - e + n * d) / (p0 + (p0 * percents(q)[0]!) / 100 - d);
  },
});

// ---------------------------------------------------------------- c6: Lintner and the residual dividend

const lintner = figureTemplate({
  id: 'F31.dividend-by-lintner',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const [target, speed] = [rng.pick([30, 40, 50, 60]), rng.pick([0.2, 0.25, 0.3, 0.4, 0.6, 0.7])];
    const e = rng.step(10, 40, 1);
    const goal = (e * target) / 100;
    const last = rng.step(3, 16, 0.5);
    const answer = tidy(lintnerDividend(last, e, target, speed));
    if (Math.abs(goal - last) < 1.5 || last > 2 * goal || goal > 3 * last || half(answer)) return null;
    return {
      text: `${pickCompany(rng)} paid a dividend of ${paise(last)} a share last year. This year it earns ${paise(e)} a share. Its target payout is ${target}%, and it moves towards the target at a speed of ${speed}. What dividend does Lintner’s model give for this year?`,
      conventions: [TWO_PLACES],
      hints: ['How far is last year’s dividend from the target? The company goes only a part of this way.'],
      working: [
        { title: 'Target dividend', text: `${target}% × ${paise(e)} = ${paise(tidy(goal))}` },
        { title: 'Gap', text: `${paise(tidy(goal))} − ${paise(last)} = ${paise(tidy(goal - last))}` },
        { title: 'Dividend', text: `${paise(last)} + ${speed} × (${paise(tidy(goal - last))}) = ${paise(answer)}` },
      ],
      explanation: `The dividend is ${paise(answer)}. It moves ${speed} of the way from ${paise(last)} to the target of ${paise(tidy(goal))}, because managers do not like sudden changes that they may have to take back.`,
      answer,
      errors: [
        err(goal, 'Moved to the target at once.', 'The model lets the dividend go only a part of the way each year.', true),
        err(speed * last + (1 - speed) * goal, 'Exchanged the two weights.', 'The speed goes with the target, and the rest with last year’s dividend.'),
        err(last + speed * goal, 'Added a part of the target, and not of the gap.', 'Take last year’s dividend off the target first.'),
        err(last - speed * (goal - last), 'Moved away from the target.', 'The dividend moves towards the target.'),
        err(speed * goal, 'Left out last year’s dividend.', 'The new dividend starts from the old one.'),
      ],
    };
  },
  check: (q) => {
    const [last, e, c] = [grab(q, /paid a dividend of ₹ ([\d.]+\d|\d) a/), grab(q, /earns ₹ (\d+)/), grab(q, /speed of (0\.\d+)/)];
    return (c * e * percents(q)[0]!) / 100 + (1 - c) * last;
  },
});

const residual = figureTemplate({
  id: 'F31.residual-dividend',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [d, e] = rng.pick([[1, 2], [1, 3], [2, 3], [1, 4], [1, 1.5]] as const);
    const parts = d + e;
    const invest = rng.step(20, 120, 5) * L;
    const equity = (invest * e) / parts;
    const profit = rng.step(20, 150, 5) * L;
    const answer = profit - equity;
    if (!isWhole(equity) || equity % 10_000 !== 0 || answer < 0.12 * profit) return null;
    const debt = invest - equity;
    return {
      text: `${pickCompany(rng)} has a profit after tax of ${rupees(profit)} and new projects that need ${rupees(invest)}. It wants to keep its ratio of debt to equity at ${d} : ${e}, and will not issue new shares. If it treats the dividend as what is left over, how much will it pay?`,
      conventions: ['All projects are worth doing.', 'New debt is taken in the ratio given.'],
      hints: ['Not the whole of the projects has to come from profit. Which part does?'],
      working: [
        { title: 'Equity part of the projects', text: `${rupees(invest)} × ${e} ÷ ${parts} = ${rupees(equity)}` },
        { title: 'Dividend', text: `${rupees(profit)} − ${rupees(equity)} = ${rupees(answer)}` },
      ],
      explanation: `The projects take ${rupees(debt)} of new debt and ${rupees(equity)} of profit. What is left, ${rupees(answer)}, goes to the shareholders.`,
      answer,
      errors: [
        err(profit - invest, 'Paid for the projects wholly out of profit.', 'A part of the money comes from new debt, so that the ratio stays the same.', true),
        err(profit - debt, 'Took the debt part of the projects out of profit.', 'Profit provides the equity part.'),
        err(equity, 'Gave the profit that is kept.', 'The dividend is what is left after it.'),
        err(profit - (invest * d) / e, 'Read the ratio as a part of the whole.', `Debt to equity of ${d} : ${e} makes ${parts} parts in all.`),
      ],
    };
  },
  check: (q) => {
    const [d, e] = [grab(q, /at (\d) :/), grab(q, /at \d : ([\d.]+\d|\d)/)];
    return grab(q, /tax of ₹ ([\d,]+)/) - grab(q, /need ₹ ([\d,]+)/) / (1 + d / e);
  },
});

// ---------------------------------------------------------------- c7: bonus shares and splits

const RATIOS = [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 5], [3, 5], [3, 2], [2, 1]] as const;

const afterBonus = figureTemplate({
  id: 'F31.price-after-a-bonus-issue',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const [n, o] = rng.pick(RATIOS);
    const price = rng.step(90, 900, 10);
    const answer = (price * o) / (n + o);
    if (half(answer) || n === o) return null;
    return {
      text: `${pickCompany(rng)} issues bonus shares: ${n} new for every ${o} held. The share sold at ${paise(price)} before. If nothing else changes, what is the price of a share after the issue?`,
      conventions: [TWO_PLACES],
      hints: [`Think of a holder of ${o} share${o === 1 ? '' : 's'}. What is the holding worth before, and how many shares are there after?`],
      working: [
        { title: `Worth of ${o} share${o === 1 ? '' : 's'} before`, text: `${o} × ${paise(price)} = ${paise(price * o)}` },
        { title: 'Shares after', text: `${o} + ${n} = ${n + o}` },
        { title: 'Price after', text: `${paise(price * o)} ÷ ${n + o} = ${paise(answer)}` },
      ],
      explanation: `The price falls to ${paise(answer)}. The company is worth no more than before, and ${n + o} shares now stand for what ${o} did.`,
      answer,
      errors: [
        err((price * n) / (n + o), 'Exchanged old and new shares.', 'The worth before is that of the shares held then.', true),
        err(price, 'Left the price as it was.', 'With the old price, holders would be richer without any new value.'),
        err((price * (n + o)) / o, 'Raised the price.', 'More shares stand for the same company, so each is worth less.'),
        err((price * Math.abs(o - n)) / o, 'Took off the bonus part from the price.', 'Divide the worth before by the number of shares after.'),
        err((price * o) / (2 * n + o), 'Counted the new shares twice.', `A holder of ${o} gets ${n} more, which makes ${n + o}.`),
      ],
    };
  },
  check: (q) => {
    const [n, o] = [grab(q, /shares: (\d) new/), grab(q, /every (\d) held/)];
    return grab(q, /sold at ₹ (\d+)/) / (1 + n / o);
  },
});

const reservesLeft = figureTemplate({
  id: 'F31.reserves-after-a-bonus-issue',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [n, o] = rng.pick(RATIOS);
    const shares = rng.step(60_000, 600_000, 60_000);
    const issued = (shares * n) / o;
    const [reserves, price] = [rng.step(10, 120, 2) * L, rng.pick([15, 18, 20, 25])];
    const used = issued * FACE;
    if (!isWhole(issued) || used > 0.8 * reserves || used < 0.15 * reserves) return null;
    return {
      text: `${pickCompany(rng)} has ${many(shares)} fully paid shares of ₹ ${FACE} each and free reserves of ${rupees(reserves)}. It issues bonus shares, ${n} new for every ${o} held, out of these reserves. The share sells at ${paise(price)}. How much is left in free reserves?`,
      conventions: ['The bonus shares are issued at face value.'],
      hints: ['Which value of a share moves from reserves to share capital?'],
      working: [
        { title: 'Bonus shares', text: `${many(shares)} × ${n} ÷ ${o} = ${many(issued)}` },
        { title: 'Moved to share capital', text: `${many(issued)} × ₹ ${FACE} = ${rupees(used)}` },
        { title: 'Free reserves left', text: `${rupees(reserves)} − ${rupees(used)} = ${rupees(reserves - used)}` },
      ],
      explanation: `${rupees(used)} moves from free reserves to share capital, and ${rupees(reserves - used)} is left. No cash leaves the company, and the funds of the shareholders are the same in total.`,
      answer: reserves - used,
      errors: [
        err(reserves - issued * price, 'Took the bonus shares at the market price.', 'They are issued at face value, so only that amount moves.', true),
        err(reserves - ((shares * n) / (n + o)) * FACE, 'Worked out the bonus on the shares after the issue.', `${n} for every ${o} held refers to the shares before the issue.`),
        err(reserves + used, 'Added the amount to the reserves.', 'It leaves the reserves and becomes share capital.'),
        err(used, 'Gave the amount that is moved.', 'The question asks what stays behind.'),
        err(reserves, 'Left the reserves unchanged.', 'No cash is paid, but the amount is booked over to share capital.'),
      ],
    };
  },
  check: (q) => {
    const [n, o] = [grab(q, /shares, (\d) new/), grab(q, /every (\d) held/)];
    return grab(q, /free reserves of ₹ ([\d,]+)/) - ((grab(q, /has ([\d,]+) fully/) * FACE) / o) * n;
  },
});

const bonusAndSplit = figureTemplate({
  id: 'F31.price-after-a-bonus-issue-and-a-split',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const [n, o] = rng.pick(RATIOS);
    const to = rng.pick([1, 2, 5]);
    const price = rng.step(600, 4000, 50);
    const answer = ((price * o) / (n + o)) * (to / FACE);
    if (half(answer) || n === o) return null;
    const mid = (price * o) / (n + o);
    const times = FACE / to;
    return {
      text: `The share of ${pickCompany(rng)}, face value ₹ ${FACE}, sells at ${paise(price)}. The company first issues bonus shares, ${n} new for every ${o} held. Then it splits each share of ₹ ${FACE} into shares of ₹ ${to}. If nothing else changes, what is the price of a share after both steps?`,
      conventions: [TWO_PLACES],
      hints: [`How many shares of ₹ ${to} does a holder of ${o} old share${o === 1 ? '' : 's'} have in the end?`],
      working: [
        { title: 'Shares in the end', text: `(${o} + ${n}) × ${times} = ${(o + n) * times}` },
        { title: 'Worth of the holding', text: `${o} × ${paise(price)} = ${paise(price * o)}` },
        { title: 'Price', text: `${paise(price * o)} ÷ ${(o + n) * times} = ${paise(answer)}` },
      ],
      explanation: `The price is ${paise(answer)}. ${o} old share${o === 1 ? '' : 's'} became ${(o + n) * times}, and the holding is worth the same as before. A bonus issue moves reserves to capital, while a split only changes the face value.`,
      answer,
      errors: [
        err((price / times) * (n / (n + o)), 'Exchanged old and new shares in the bonus issue.', `A holder of ${o} has ${n + o} after the bonus.`, true),
        err(price / times, 'Left out the bonus issue.', 'It makes more shares of the same company too.'),
        err(price / times / (1 + n / o) / (1 + n / o), 'Counted the bonus issue twice.', 'Each step is done once.'),
        err(mid, 'Left out the split.', `Each share of ₹ ${FACE} becomes ${times} shares.`),
        err((price * (n + o)) / o / times, 'Raised the price for the bonus issue.', 'More shares stand for the same company, so each is worth less.'),
      ],
    };
  },
  check: (q) => {
    const [n, o, to] = [grab(q, /shares, (\d) new/), grab(q, /every (\d) held/), grab(q, /into shares of ₹ (\d)/)];
    return grab(q, /sells at ₹ ([\d,]+)/) / ((1 + n / o) * (FACE / to));
  },
});

// ---------------------------------------------------------------- c2: a dividend out of free reserves

const RULE = 'Position in December 2026, for a year without enough profit: the rate may not be above the average rate of the last three years; not more than one-tenth of paid-up capital and free reserves together may be drawn; and the reserves left may not be below 15% of paid-up capital.';
interface Limits {
  capital: number;
  reserves: number;
  rates: number[];
}
const limitsOf = ({ capital, reserves, rates }: Limits) => {
  const mean = rates.reduce((s, r) => s + r, 0) / 3;
  return { mean, byRate: (capital * mean) / 100, byTenth: (capital + reserves) / 10, byRest: reserves - (15 * capital) / 100 };
};

const fromReserves = figureTemplate({
  id: 'F31.dividend-out-of-free-reserves',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const capital = rng.step(100, 500, 20) * L;
    const which = rng.int(0, 2);
    const reserves = Math.round((capital * (which === 2 ? rng.pick([20, 22, 24]) : rng.pick([40, 60, 80, 100]))) / 100);
    const mean = which === 0 ? rng.int(6, 11) : rng.int(13, 21);
    const [a, b] = [rng.int(1, 3), rng.int(1, 3)];
    const rates = rng.shuffle([mean + a, mean - b, mean - a + b]);
    const l = limitsOf({ capital, reserves, rates });
    const all = [l.byRate, l.byTenth, l.byRest];
    const answer = Math.min(...all);
    const key = which === 1 ? l.byRate : l.byTenth;
    if (new Set(rates).size < 3 || all[which] !== answer || !all.every(isWhole)) return null;
    const low = Math.min(...rates);
    const reason = ['the average rate', 'the one-tenth of capital and free reserves', 'the rule on what must stay in reserves'][which] as string;
    return {
      text: `${pickCompany(rng)} has made neither profit nor loss this year, but it has funds and wishes to pay a dividend out of its free reserves. Its paid-up equity capital is ${rupees(capital)} and its free reserves are ${rupees(reserves)}. Dividend rates in the last three years were ${rates[0]}%, ${rates[1]}% and ${rates[2]}%. What is the highest dividend that it may pay in all?`,
      conventions: [RULE, 'There are no preference shares.'],
      hints: ['Work out the limit under each of the three conditions. All of them have to be met.'],
      working: [
        { title: 'By the average rate', text: `(${rates.join(' + ')}) ÷ 3 = ${mean}%, and ${mean}% of ${rupees(capital)} = ${rupees(l.byRate)}` },
        { title: 'By one-tenth', text: `(${rupees(capital)} + ${rupees(reserves)}) ÷ 10 = ${rupees(l.byTenth)}` },
        { title: 'By the reserves left', text: `${rupees(reserves)} − 15% of ${rupees(capital)} = ${rupees(l.byRest)}` },
        { title: 'Lowest of the three', text: rupees(answer) },
      ],
      explanation: `The highest dividend is ${rupees(answer)}. Here ${reason} sets the limit. Each condition must be met, so the lowest figure decides.`,
      answer,
      errors: [
        err(key, which === 1 ? 'Looked at the average rate only.' : 'Looked at the one-tenth limit only.', 'There are three conditions, and each of them must be met.', true),
        err(which === 2 ? l.byRate : l.byRest, which === 2 ? 'Looked at the average rate only.' : 'Looked only at the reserves that must be left.', 'There are three conditions, and the lowest limit decides.'),
        err((low * capital) / 100, 'Took the lowest rate of the three years.', 'The rule speaks of the average rate, and the other limits have to be checked too.'),
        err(which === 1 ? capital / 10 : reserves / 10, `Took one-tenth of the ${which === 1 ? 'capital' : 'reserves'} alone.`, 'One-tenth is taken of paid-up capital and free reserves together.'),
        err(reserves - (15 * (capital + reserves)) / 100, 'Took 15% of capital and reserves together as the part that must stay.', 'The part that must stay is 15% of paid-up capital. The other two limits have to be checked as well.'),
      ],
    };
  },
  check: (q) => {
    const [c, r] = [grab(q, /capital is ₹ ([\d,]+)/), grab(q, /reserves are ₹ ([\d,]+)/)];
    const three = percents(q).slice(0, 3).reduce((s, x) => s + x, 0);
    return Math.min((c * three) / 300, 0.1 * (c + r), r - 0.15 * c);
  },
});

export const figureTemplates: Template[] = [
  dividendYield, walter, afterBonus,
  gordon, bestPayout, closing, newMoney, lintner, residual, reservesLeft,
  returnFromPrice, gordonShift, newShares, bonusAndSplit, fromReserves,
].map((t) => twoMarks(t));

