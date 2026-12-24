/**
 * A57 figure templates: interest in an instalment, the cash price worked back, interest when no rate is given, and the figures
 * in the books of the buyer and the seller. Each `check` works the figure again from the printed question.
 */
import { interestByOutstanding } from '@/engine/accounting/hirePurchase';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { PERCENT, RUPEES, amounts, err, figureTemplate, money, percents, rupees, val } from '../C/costing.shared';
import { NTH, cashPriceOf, pct, pickBuyer, pickEqualPlan, pickGoods, pickPlan, pickSeller, the, twoMarks, whole } from './A57.shared';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const row = (i: number) => `Instalment ${i + 1}, at the end of year ${i + 1}`;
const DOWN = 'Paid on delivery';
/** The instalments printed in a question, in order. */
const paid = (q: McqQuestion): number[] => (q.prompt.tables?.[0]?.rows ?? []).filter((r) => r[0]?.startsWith('Instalment')).map((r) => Number((r[1] ?? '').replace(/[₹, ]/g, '')));
const EVERY_YEAR = 'Interest is charged at the end of each year on the cash price still owed.';

// ---------------------------------------------------------------- c2: interest and cash price

const totalInterest = figureTemplate({
  id: 'A57.total-interest',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const hp = p.down + sum(p.pay);
    return {
      text: `${pickBuyer(rng)} takes ${pickGoods(rng)} on hire purchase. The cash price is ${rupees(p.cash)}. What is the total interest in the agreement?`,
      tables: [money([[DOWN, p.down], ...p.pay.map((x, i) => [row(i), x] as [string, number])])],
      hints: ['Compare all that is paid with the cash price.'],
      working: [
        { title: 'Hire purchase price', text: `${[p.down, ...p.pay].map((x) => rupees(x)).join(' + ')} = ${rupees(hp)}` },
        { title: 'Total interest', text: `${rupees(hp)} − ${rupees(p.cash)} = ${rupees(p.interest)}` },
      ],
      explanation: 'What the buyer pays above the cash price is the charge for time.',
      answer: p.interest,
      errors: [
        err(hp - p.cash + p.down, 'Counted the down payment twice.', 'It is part of the cash price and part of the hire purchase price, once in each.', true),
        err(p.interest / 3, 'Gave the interest of an average year.', 'The question asks for the whole agreement.'),
        err(Math.abs(sum(p.pay) - p.cash), 'Left out the down payment.', 'The hire purchase price is all that the buyer pays, from first to last.'),
        err(hp, 'Gave the hire purchase price.', 'Interest is the part of it above the cash price.'),
      ],
    };
  },
  check: (q) => val(q, DOWN) + sum(paid(q)) - (amounts(q)[0] as number),
});

const firstInterest = figureTemplate({
  id: 'A57.interest-in-the-first-instalment',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const [x] = p.pay as [number, number, number];
    const { interest } = p.lines[0]!;
    return {
      text: `${pickSeller(rng)} delivers ${pickGoods(rng)} on hire purchase on 1 April 2026. The cash price is ${rupees(p.cash)}. The buyer pays ${rupees(p.down)} on delivery and ${rupees(x)} on 31 March 2027, with two more instalments to follow. Interest is ${p.rate}% a year. How much interest does the instalment of 31 March 2027 contain?`,
      conventions: [EVERY_YEAR],
      hints: ['How much of the cash price was owed during the first year?'],
      working: [
        { title: 'Owed after delivery', text: `${rupees(p.cash)} − ${rupees(p.down)} = ${rupees(p.cash - p.down)}` },
        { title: 'Interest', text: `${rupees(p.cash - p.down)} × ${p.rate}% = ${rupees(interest)}` },
      ],
      explanation: 'The down payment contains no interest, as no time has passed. Interest runs on the rest of the cash price.',
      answer: interest,
      errors: [
        err((p.cash * p.rate) / 100, 'Charged interest on the full cash price.', 'The down payment was made at once, so it bears no interest.', true),
        err((x * p.rate) / 100, 'Charged interest on the instalment.', 'Interest runs on what is owed, not on what is paid.'),
        err(((p.cash - p.down - x) * p.rate) / 100, 'Deducted the instalment before working the interest.', 'The instalment is paid at the end of the year, so the whole balance was owed all year.'),
        err(((p.cash - p.down) * p.rate) / (100 + p.rate), 'Took the balance as if it included interest.', 'The cash price has no interest in it.'),
        err(((sum(p.pay)) * p.rate) / 100, 'Charged interest on all the instalments.', 'They already contain interest. Use the cash price owed.'),
      ],
    };
  },
  check: (q) => (((amounts(q)[0] as number) - (amounts(q)[1] as number)) * (percents(q)[0] as number)) / 100,
});

const secondInterest = figureTemplate({
  id: 'A57.interest-in-the-second-instalment',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const [a, b] = p.lines as [typeof p.lines[0], typeof p.lines[0], typeof p.lines[0]];
    const x = p.pay[0]!;
    return {
      text: `${pickBuyer(rng)} buys ${pickGoods(rng)} on hire purchase. The cash price is ${rupees(p.cash)}, of which ${rupees(p.down)} is paid on delivery. The first yearly instalment is ${rupees(x)}, and interest is ${p.rate}% a year. How much interest does the second instalment contain?`,
      conventions: [EVERY_YEAR],
      hints: ['Split the first instalment into interest and cash price.'],
      working: [
        { title: 'Interest in the first instalment', text: `${rupees(a.open)} × ${p.rate}% = ${rupees(a.interest)}` },
        { title: 'Cash price paid by it', text: `${rupees(x)} − ${rupees(a.interest)} = ${rupees(a.principal)}` },
        { title: 'Interest in the second', text: `(${rupees(a.open)} − ${rupees(a.principal)}) × ${p.rate}% = ${rupees(b.interest)}` },
      ],
      explanation: `Only ${rupees(a.principal)} of the first instalment reduced the debt. The rest was interest.`,
      answer: b.interest,
      errors: [
        err(((a.open - x) * p.rate) / 100, 'Deducted the whole first instalment from the cash price.', 'A part of it was interest and did not reduce the debt.', true),
        err(a.interest, 'Gave the interest of the first instalment.', 'The debt has fallen since then.'),
        err(((p.cash - a.principal) * p.rate) / 100, 'Forgot the down payment.', 'It reduced the cash price owed from the first day.'),
        err(((a.open + a.interest) * p.rate) / 100, 'Forgot that the first instalment was paid.', 'It reduces what is owed in the second year.'),
        err(((p.cash - a.interest - x) * p.rate) / 100 > 0 ? ((a.open - x - a.interest) * p.rate) / 100 : a.principal, 'Deducted the interest as well as the instalment.', 'Interest adds to the debt before the instalment is paid.'),
      ].filter((e) => typeof e.value !== 'number' || e.value > 0),
    };
  },
  check: (q) => {
    const [cash = NaN, down = NaN, x = NaN] = amounts(q);
    const r = (percents(q)[0] as number) / 100;
    return ((cash - down) * (1 + r) - x) * r;
  },
});

const lastInstalment = figureTemplate({
  id: 'A57.last-instalment',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const c = p.lines[2]!;
    const [x, y, z] = p.pay as [number, number, number];
    return {
      text: `${pickBuyer(rng)} buys ${pickGoods(rng)} with a cash price of ${rupees(p.cash)} on hire purchase. ${rupees(p.down)} is paid on delivery, ${rupees(x)} at the end of the first year and ${rupees(y)} at the end of the second. Interest is ${p.rate}% a year. What must be paid at the end of the third year to clear the debt?`,
      conventions: [EVERY_YEAR],
      hints: ['Follow what is owed from year to year.'],
      working: [
        { title: 'Owed after the first year', text: `${rupees(p.lines[0]!.open)} + ${rupees(p.lines[0]!.interest)} − ${rupees(x)} = ${rupees(p.lines[0]!.close)}` },
        { title: 'Owed after the second year', text: `${rupees(p.lines[1]!.open)} + ${rupees(p.lines[1]!.interest)} − ${rupees(y)} = ${rupees(p.lines[1]!.close)}` },
        { title: 'Last instalment', text: `${rupees(c.open)} + ${p.rate}% = ${rupees(z)}` },
      ],
      explanation: `The last instalment is the cash price still owed, ${rupees(c.open)}, with interest of ${rupees(c.interest)} for the third year.`,
      answer: z,
      errors: [
        err(c.open, 'Left out the interest of the third year.', 'The balance was owed for one more year.', true),
        err(c.open + p.lines[1]!.interest, 'Added the interest of the second year.', 'Interest of the third year runs on the smaller balance.'),
        err((c.open * (100 + 2 * p.rate)) / 100, 'Added interest for two years.', 'The interest of the second year was paid with the second instalment.'),
        err(Math.max(p.cash - p.down - x - y, 0) > 0 ? p.cash - p.down - x - y : c.principal - c.interest, 'Left interest out of account.', 'A part of each instalment is interest.'),
        err((x + y) / 2, 'Took the average of the first two.', 'The last instalment is whatever clears the debt.'),
      ],
    };
  },
  check: (q) => {
    const [cash = NaN, down = NaN, x = NaN, y = NaN] = amounts(q);
    const k = 1 + (percents(q)[0] as number) / 100;
    return (((cash - down) * k - x) * k - y) * k;
  },
});

// ---------------------------------------------------------------- c3: the cash price worked back

const FACTORS = [[5, 3, 2.7232], [8, 3, 2.5771], [8, 4, 3.3121], [10, 3, 2.4869], [10, 4, 3.1699], [10, 5, 3.7908], [12, 3, 2.4018], [12, 4, 3.0373], [15, 3, 2.2832]] as const;
const WORDS = ['', 'one', 'two', 'three', 'four', 'five'] as const;

const fromFactor = figureTemplate({
  id: 'A57.cash-price-from-the-annuity-factor',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [rate, n, f] = rng.pick(FACTORS);
    const each = rng.step(20_000, 90_000, 10_000);
    const down = rng.step(20_000, 80_000, 5000);
    const pv = Math.round(each * f);
    if (each === down) return null;
    return {
      text: `${pickBuyer(rng)} buys ${pickGoods(rng)} on hire purchase: ${rupees(down)} on delivery and ${WORDS[n]} yearly instalments of ${rupees(each)}. Interest is ${rate}% a year. The present value of ₹ 1 a year for ${WORDS[n]} years at ${rate}% is ₹ ${f}. What is the cash price?`,
      hints: ['The factor turns a row of equal instalments into one sum today.'],
      working: [
        { title: 'Value of the instalments', text: `${rupees(each)} × ${f} = ${rupees(pv)}` },
        { title: 'Cash price', text: `${rupees(pv)} + ${rupees(down)} = ${rupees(pv + down)}` },
      ],
      explanation: 'The down payment is already money of today, so it is added as it stands.',
      answer: pv + down,
      errors: [
        err(pv, 'Left out the down payment.', 'It pays a part of the cash price on the first day.', true),
        err(each * n + down, 'Added the instalments as they stand.', 'That is the hire purchase price, interest included.'),
        err(Math.round((each + down) * f), 'Applied the factor to the down payment too.', 'The down payment is made once and today.'),
        err(Math.round((each * n * 100) / (100 + rate)) + down, 'Took one year of interest off the total.', 'Each instalment has waited for a different time.'),
        err(pv - down, 'Deducted the down payment.', 'It is a part of the cash price.'),
      ],
    };
  },
  check: (q) => {
    const [down = NaN, each = NaN] = amounts(q);
    return down + each * Number(/is ₹ (\d\.\d+)\./.exec(q.prompt.text)?.[1]);
  },
});

const workedBack = figureTemplate({
  id: 'A57.cash-price-worked-back',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const [x, y, z] = p.pay as [number, number, number];
    const [a, b, c] = p.lines as [typeof p.lines[0], typeof p.lines[0], typeof p.lines[0]];
    const k = 100 / (100 + p.rate);
    if (x === z || a.open === p.cash) return null;
    return {
      text: `${pickSeller(rng)} supplies ${pickGoods(rng)} on hire purchase. Interest is ${p.rate}% a year on the cash price still owed. What is the cash price?`,
      tables: [money([[DOWN, p.down], ...p.pay.map((v, i) => [row(i), v] as [string, number])])],
      hints: ['Start from the last instalment. It is the last balance with one year of interest.'],
      working: [
        { title: 'Owed before the third instalment', text: `${rupees(z)} × 100 ÷ ${100 + p.rate} = ${rupees(c.open)}` },
        { title: 'Owed before the second', text: `(${rupees(y)} + ${rupees(c.open)}) × 100 ÷ ${100 + p.rate} = ${rupees(b.open)}` },
        { title: 'Owed before the first', text: `(${rupees(x)} + ${rupees(b.open)}) × 100 ÷ ${100 + p.rate} = ${rupees(a.open)}` },
        { title: 'Cash price', text: `${rupees(a.open)} + ${rupees(p.down)} = ${rupees(p.cash)}` },
      ],
      explanation: 'Each step back takes off one year of interest. The down payment is added at the end.',
      answer: p.cash,
      errors: [
        err(a.open, 'Left out the down payment.', 'It pays a part of the cash price.', true),
        err((x + y + z) * k + p.down, 'Took one year of interest off each instalment.', 'The second instalment has waited two years, and the third has waited three.'),
        err(p.down + x + y + z, 'Gave the hire purchase price.', 'It includes the interest.'),
        err(cashPriceOf([z, y, x], p.rate) + p.down, 'Worked back in the wrong order.', 'Start from the last instalment, as it has waited longest.'),
        err(((x + y + z) * (100 - p.rate)) / 100 - ((y + z) * p.rate) / 100 - (z * p.rate) / 100 + p.down, `Took ${p.rate}% off each instalment for each year.`, `An instalment with interest is ${100 + p.rate}% of the sum behind it, so divide.`),
      ],
    };
  },
  check: (q) => {
    const k = 1 + (percents(q)[0] as number) / 100;
    return paid(q).reduce((s, x, i) => s + x / k ** (i + 1), val(q, DOWN));
  },
});

const hiddenInterest = figureTemplate({
  id: 'A57.interest-when-the-cash-price-is-not-given',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const [x, y, z] = p.pay as [number, number, number];
    const [a, b, c] = p.lines as [typeof p.lines[0], typeof p.lines[0], typeof p.lines[0]];
    const r = p.rate;
    return {
      text: `The cash price of ${pickGoods(rng)} on hire purchase is not stated. The agreement gives the payments below and interest at ${r}% a year on the cash price still owed. How much interest does the second instalment contain?`,
      tables: [money([[DOWN, p.down], ...p.pay.map((v, i) => [row(i), v] as [string, number])])],
      hints: ['What was owed just before the third instalment, and before the second?'],
      working: [
        { title: 'Owed before the third instalment', text: `${rupees(z)} × 100 ÷ ${100 + r} = ${rupees(c.open)}` },
        { title: 'Owed after the second year, with interest', text: `${rupees(y)} + ${rupees(c.open)} = ${rupees(y + c.open)}` },
        { title: 'Interest', text: `${rupees(y + c.open)} × ${r} ÷ ${100 + r} = ${rupees(b.interest)}` },
      ],
      explanation: `${rupees(y + c.open)} is ${100 + r}% of the cash price owed in the second year, so interest is ${r} parts in ${100 + r}.`,
      answer: b.interest,
      errors: [
        err((y * r) / (100 + r), 'Looked at the second instalment alone.', 'In the second year the cash price behind the third instalment was owed as well.', true),
        err(((y + c.open) * r) / 100, `Took ${r}% of a sum that includes the interest.`, `The sum is ${100 + r}% of the balance.`),
        err(((y + z) * r) / (100 + r), 'Added the third instalment with its own interest.', 'Take the interest of the third year out first.'),
        err(a.interest, 'Gave the interest of the first instalment.', 'The debt had fallen by the second year.'),
        err(c.interest, 'Gave the interest of the third instalment.', 'More was owed in the second year.'),
        err((x * r) / (100 + r), 'Used the first instalment.', 'It had been paid before the second year began.'),
      ],
    };
  },
  check: (q) => {
    const r = (percents(q)[0] as number) / 100;
    const [, y = NaN, z = NaN] = paid(q);
    return r * (y / (1 + r) + z / (1 + r) ** 2);
  },
});

const depositShare = figureTemplate({
  id: 'A57.cash-price-with-a-deposit-in-per-cent',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = rng.pick([10, 20, 25, 30, 40]);
    const p = rng.bool() ? pickEqualPlan(rng, 2) : pickPlan(rng, 2);
    const owed = p.cash - p.down;
    const cash = (owed * 100) / (100 - d);
    const [x, y] = p.pay as [number, number];
    if (!whole(cash, x, y)) return null;
    return {
      text: `${pickBuyer(rng)} takes ${pickGoods(rng)} on hire purchase. ${d}% of the cash price is paid on delivery, ${rupees(x)} at the end of the first year and ${rupees(y)} at the end of the second. Interest is ${p.rate}% a year on the cash price still owed. What is the cash price?`,
      hints: ['Work back to the balance after delivery. What share of the cash price is it?'],
      working: [
        { title: 'Owed before the second instalment', text: `${rupees(y)} × 100 ÷ ${100 + p.rate} = ${rupees(p.lines[1]!.open)}` },
        { title: 'Owed after delivery', text: `(${rupees(x)} + ${rupees(p.lines[1]!.open)}) × 100 ÷ ${100 + p.rate} = ${rupees(owed)}` },
        { title: 'Cash price', text: `${rupees(owed)} ÷ ${100 - d}% = ${rupees(cash)}` },
      ],
      explanation: `The instalments pay off ${100 - d}% of the cash price, which is ${rupees(owed)}.`,
      answer: cash,
      errors: [
        err((owed * (100 + d)) / 100, `Added ${d}% of the balance.`, `The deposit is ${d}% of the cash price, not of the balance.`, true),
        err(owed, 'Stopped at the balance after delivery.', 'The deposit is part of the cash price.'),
        err(((x + y) * 100) / (100 - d), 'Left the interest in the instalments.', 'The cash price has no interest in it.'),
        err((((x + y) * 100) / (100 + p.rate)) * (100 / (100 - d)), 'Took one year of interest off both instalments.', 'The second instalment has waited two years.'),
        err(((x + y) * (100 + d)) / 100, 'Added the deposit to the instalments as they stand.', 'Take out the interest, then divide by the share that was still owed.'),
      ],
    };
  },
  check: (q) => {
    const [d = NaN, r = NaN] = percents(q);
    const [x = NaN, y = NaN] = amounts(q);
    const k = 1 + r / 100;
    return (x / k + y / k ** 2) / (1 - d / 100);
  },
});

// ---------------------------------------------------------------- c4: no rate of interest

const byOutstanding = figureTemplate({
  id: 'A57.interest-in-the-ratio-of-what-is-outstanding',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pay = [rng.step(40_000, 90_000, 10_000), rng.step(30_000, 80_000, 10_000), rng.step(20_000, 60_000, 10_000)];
    const left = pay.map((_, i) => sum(pay.slice(i)));
    const total = (sum(left) * rng.int(6, 11)) / 100;
    const down = rng.step(20_000, 60_000, 10_000);
    const cash = down + sum(pay) - total;
    const at = rng.int(0, 2);
    const parts = interestByOutstanding(total, pay);
    const answer = parts[at]!;
    if (new Set(pay).size < 3) return null;
    const other = parts[at === 1 ? 0 : 1]!;
    return {
      text: `The cash price of ${pickGoods(rng)} on hire purchase is ${rupees(cash)}. The rate of interest is not given. How much interest does the ${NTH[at]} instalment contain?`,
      tables: [money([[DOWN, down], ...pay.map((v, i) => [row(i), v] as [string, number])])],
      conventions: ['Total interest is shared in the ratio of the hire purchase price outstanding before each instalment.'],
      hints: ['How much is still to be paid just before each instalment?'],
      working: [
        { title: 'Total interest', text: `${rupees(down + sum(pay))} − ${rupees(cash)} = ${rupees(total)}` },
        { title: 'Outstanding before each instalment', text: `${left.map((x) => rupees(x)).join(', ')}: together ${rupees(sum(left))}` },
        { title: `Interest in the ${NTH[at]}`, text: `${rupees(total)} × ${rupees(left[at]!)} ÷ ${rupees(sum(left))} = ${rupees(answer)}` },
      ],
      explanation: 'The more is still to be paid, the more interest an instalment carries. So the shares fall from the first to the last.',
      answer,
      errors: [
        err((total * pay[at]!) / sum(pay), 'Shared the interest in the ratio of the instalments.', 'The ratio is that of the price still outstanding.', true),
        err(total / 3, 'Shared the interest equally.', 'Less is owed as time goes on, so the interest falls.'),
        err(other, `Gave the interest of the ${NTH[at === 1 ? 0 : 1]} instalment.`, 'Each instalment has its own share.'),
        err((total * (left[at + 1] ?? pay[0]!)) / sum(left), at === 2 ? 'Used the amount of the first instalment.' : 'Used the price outstanding after the instalment.', 'Take what is outstanding just before the instalment is paid.'),
      ],
    };
  },
  check: (q) => {
    const pay = paid(q);
    const at = NTH.indexOf(/does the (\w+) instalment/.exec(q.prompt.text)?.[1] as 'first');
    const total = val(q, DOWN) + sum(pay) - (amounts(q)[0] as number);
    const all = pay.reduce((s, x, i) => s + x * (i + 1), 0);
    return (total * sum(pay.slice(at))) / all;
  },
});

const byDigits = figureTemplate({
  id: 'A57.interest-by-the-sum-of-the-digits',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([3, 4, 5] as const);
    const digits = (n * (n + 1)) / 2;
    const total = digits * rng.step(1000, 4000, 100);
    const each = rng.step(30_000, 80_000, 5000);
    const down = rng.step(20_000, 60_000, 5000);
    const at = rng.int(0, n - 1);
    const answer = (total * (n - at)) / digits;
    const cash = down + n * each - total;
    if (total > 0.35 * n * each || n - at === at + 1) return null;
    return {
      text: `A buyer pays ${rupees(down)} on delivery and ${WORDS[n]} equal yearly instalments of ${rupees(each)} for ${pickGoods(rng)}. The cash price is ${rupees(cash)}, and no rate of interest is given. How much interest does the ${NTH[at]} instalment contain?`,
      conventions: ['Interest is shared by the sum of the digits of the years.'],
      hints: ['The first instalment gets the largest digit.'],
      working: [
        { title: 'Total interest', text: `${rupees(down)} + ${n} × ${rupees(each)} − ${rupees(cash)} = ${rupees(total)}` },
        { title: 'Sum of the digits', text: `${Array.from({ length: n }, (_, i) => n - i).join(' + ')} = ${digits}` },
        { title: `Interest in the ${NTH[at]}`, text: `${rupees(total)} × ${n - at} ÷ ${digits} = ${rupees(answer)}` },
      ],
      explanation: `Before the ${NTH[at]} instalment, ${n - at === 1 ? 'one instalment was' : `${WORDS[n - at]} instalments were`} still to be paid.`,
      answer,
      errors: [
        err((total * (at + 1)) / digits, 'Took the digits in rising order.', 'Most is owed at the start, so the first year has the largest digit.', true),
        err(total / n, 'Shared the interest equally.', 'Less is owed as time goes on, so the interest falls.'),
        err(at === n - 1 ? (total * 2) / digits : (total * (n - at - 1)) / digits, at === n - 1 ? 'Gave the interest of the instalment before.' : 'Gave the interest of the next instalment.', 'Count the instalments still to be paid, the present one among them.'),
        err(((total + down) * (n - at)) / digits, 'Counted the down payment twice.', 'It is part of the cash price as well as of the total paid.'),
      ],
    };
  },
  check: (q) => {
    const [down = NaN, each = NaN, cash = NaN] = amounts(q);
    const n = WORDS.indexOf(/and (\w+) equal yearly/.exec(q.prompt.text)?.[1] as 'one');
    const at = NTH.indexOf(/does the (\w+) instalment/.exec(q.prompt.text)?.[1] as 'first');
    return ((down + n * each - cash) * 2 * (n - at)) / (n * (n + 1));
  },
});

const fallingCash = figureTemplate({
  id: 'A57.cash-price-from-falling-instalments',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([3, 4] as const);
    const part = rng.step(30_000, 80_000, 5000);
    const fall = rng.step(2000, 9000, 500);
    const down = rng.step(20_000, 80_000, 5000);
    const pay = Array.from({ length: n }, (_, i) => part + fall * (n - i));
    const cash = down + n * part;
    return {
      text: `${pickBuyer(rng)} buys ${pickGoods(rng)} on hire purchase. Neither the cash price nor the rate of interest is known, but each instalment pays off an equal part of the cash price. What is the cash price?`,
      tables: [money([[DOWN, down], ...pay.map((v, i) => [row(i), v] as [string, number])])],
      hints: ['Why does each instalment fall by the same sum?'],
      working: [
        { title: 'Fall from one instalment to the next', text: `${rupees(pay[0]!)} − ${rupees(pay[1]!)} = ${rupees(fall)}, the interest for one year on one part` },
        { title: 'Cash price in each instalment', text: `${rupees(pay[n - 1]!)} − ${rupees(fall)} = ${rupees(part)}` },
        { title: 'Cash price', text: `${rupees(down)} + ${n} × ${rupees(part)} = ${rupees(cash)}` },
      ],
      explanation: `When the last instalment is due, only one part is owed, so it contains ${rupees(fall)} of interest.`,
      answer: cash,
      errors: [
        err(down + n * pay[n - 1]!, 'Took the last instalment as free of interest.', 'The last part was owed for a year too, so it bears one year of interest.', true),
        err(n * part, 'Left out the down payment.', 'It pays a part of the cash price.'),
        err(down + sum(pay) - n * fall, 'Took off the same interest from each instalment.', `The first instalment contains ${n} times the interest of the last.`),
        err(down + n * (part - fall), 'Took the fall off twice.', 'The last instalment contains the fall once.'),
        err(down + sum(pay), 'Gave the hire purchase price.', 'It includes the interest.'),
      ],
    };
  },
  check: (q) => {
    const pay = paid(q);
    const last = pay.at(-1)!;
    return val(q, DOWN) + pay.length * (last - (pay[0]! - pay[1]!));
  },
});

const rateFound = figureTemplate({
  id: 'A57.rate-from-falling-instalments',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const n = rng.pick([3, 4] as const);
    const rate = rng.pick([6, 8, 10, 12, 12.5, 14, 15, 16, 18]);
    const part = rng.step(40_000, 1_00_000, 5000);
    const fall = (part * rate) / 100;
    const pay = Array.from({ length: n }, (_, i) => part + fall * (n - i));
    if (!whole(...pay)) return null;
    return {
      text: `Each yearly instalment for ${pickGoods(rng)} pays off an equal part of the cash price, together with interest on the cash price still owed. What yearly rate of interest is charged?`,
      tables: [money(pay.map((v, i) => [row(i), v] as [string, number]))],
      hints: ['Find the interest and the cash price in the last instalment.'],
      working: [
        { title: 'Interest in the last instalment', text: `${rupees(pay[0]!)} − ${rupees(pay[1]!)} = ${rupees(fall)}` },
        { title: 'Cash price in it', text: `${rupees(pay[n - 1]!)} − ${rupees(fall)} = ${rupees(part)}` },
        { title: 'Rate', text: `${rupees(fall)} ÷ ${rupees(part)} = ${pct(rate)}` },
      ],
      explanation: 'In the last year only the last part was owed. Its interest for one year is the fall between two instalments.',
      answer: rate,
      errors: [
        err((fall / pay[n - 1]!) * 100, 'Divided by the last instalment.', 'It includes the interest. Divide by the cash price in it.', true),
        err((fall / (n * part)) * 100, 'Divided by the cash price owed at the start.', 'The fall is the interest on one part only.'),
        err(((pay[0]! - part) / part) * 100, 'Compared the interest of the first year with one part.', `In the first year ${WORDS[n]} parts were owed.`),
        err((sum(pay) / (n * part) - 1) * 100, 'Compared total interest with the cash price owed at the start.', 'The interest is for several years on a falling balance.'),
        err((fall / pay[0]!) * 100, 'Divided by the first instalment.', 'Neither the interest nor all of the instalment belongs to one part.'),
      ],
    };
  },
  check: (q) => {
    const pay = paid(q);
    const fall = pay[1]! - pay[2]!;
    return (100 * fall) / (pay.at(-1)! - fall);
  },
});

// ---------------------------------------------------------------- c5: the buyer's books

const assetValue = figureTemplate({
  id: 'A57.asset-in-the-balance-sheet',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const d = rng.pick([10, 15, 20, 25]);
    const hp = p.cash + p.interest;
    const paidSoFar = p.down + p.parts[0]!;
    const less = (x: number) => (x * (100 - d)) / 100;
    const goods = pickGoods(rng);
    return {
      text: `On 1 April 2026 ${pickBuyer(rng)} takes ${goods} on hire purchase. The hire purchase price is ${rupees(hp)} and the cash price ${rupees(p.cash)}. ${rupees(p.down)} is paid on delivery and ${rupees(p.pay[0]!)} on 31 March 2027. Interest is ${p.rate}% a year. Depreciation is ${d}% a year. The asset is recorded at its full cash price. At what value does ${the(goods)} stand in the Balance Sheet on 31 March 2027?`,
      hints: ['Which price is the cost of the asset?'],
      working: [{ title: 'Value', text: `${rupees(p.cash)} − ${d}% = ${rupees(less(p.cash))}` }],
      explanation: 'The cost of the asset is its cash price. Interest is the cost of borrowing and goes to Profit and Loss.',
      answer: less(p.cash),
      errors: [
        err(less(hp), 'Took the hire purchase price as cost.', 'It contains interest, which is not part of the cost of the asset.', true),
        err(p.cash, 'Left out the depreciation.', 'The asset has been in use for a year.'),
        err(less(p.down + p.pay[0]!), 'Took the money paid so far as cost.', 'The full cash price is recorded, and what is owed is shown as a liability.'),
        err(less(paidSoFar), 'Took only the cash price paid so far.', 'That is the asset accrual method. Here the full cash price is recorded.'),
        err(p.cash - (hp * d) / 100, 'Worked depreciation on the hire purchase price.', 'Depreciation spreads the cost, and the cost is the cash price.'),
      ],
    };
  },
  check: (q) => (amounts(q)[1] as number) * (1 - (percents(q)[1] as number) / 100),
});

const owedToSeller = figureTemplate({
  id: 'A57.owed-to-the-seller',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const a = p.lines[0]!;
    const x = p.pay[0]!;
    const later = sum(p.pay.slice(1));
    return {
      text: `${pickBuyer(rng)} takes ${pickGoods(rng)} on hire purchase on 1 April 2026. The cash price is ${rupees(p.cash)}. ${rupees(p.down)} is paid on delivery and the first instalment of ${rupees(x)} on 31 March 2027. Two instalments, together ${rupees(later)}, are still to come. Interest is ${p.rate}% a year. The seller’s account is credited with the cash price at the start, and with interest at the end of each year. What is its balance after the first instalment?`,
      hints: ['Write the account: cash price, down payment, interest, instalment.'],
      working: [
        { title: 'After delivery', text: `${rupees(p.cash)} − ${rupees(p.down)} = ${rupees(a.open)}` },
        { title: 'Interest', text: `${rupees(a.open)} × ${p.rate}% = ${rupees(a.interest)}` },
        { title: 'Balance', text: `${rupees(a.open)} + ${rupees(a.interest)} − ${rupees(x)} = ${rupees(a.close)}` },
      ],
      explanation: 'The balance is cash price only. Interest of later years is not owed yet.',
      answer: a.close,
      errors: [
        err(later, 'Took the instalments still to come.', 'They contain interest for years that have not begun.', true),
        err(a.open - x, 'Left out the interest of the first year.', 'It was credited to the seller before the instalment was paid.'),
        err(a.open + (p.cash * p.rate) / 100 - x, 'Charged interest on the full cash price.', 'The down payment was made before any interest could run.'),
        err(p.cash + a.interest - x, 'Forgot the down payment.', 'It was debited to the seller’s account on delivery.'),
        err(a.open, 'Stopped after the down payment.', 'A year of interest and an instalment followed.'),
      ].filter((e) => typeof e.value !== 'number' || e.value > 0),
    };
  },
  check: (q) => {
    const [cash = NaN, down = NaN, x = NaN] = amounts(q);
    return (cash - down) * (1 + (percents(q)[0] as number) / 100) - x;
  },
});

const yearCharge = figureTemplate({
  id: 'A57.charge-to-profit-and-loss',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const d = rng.pick([10, 15, 20]);
    const wdv = (p.cash * (100 - d)) / 100;
    const dep = (wdv * d) / 100;
    const [a, b] = p.lines as [typeof p.lines[0], typeof p.lines[0], typeof p.lines[0]];
    const answer = dep + b.interest;
    if (!whole(dep, answer)) return null;
    return {
      text: `On 1 April 2025 ${pickBuyer(rng)} takes ${pickGoods(rng)} with a cash price of ${rupees(p.cash)} on hire purchase. ${rupees(p.down)} is paid on delivery and ${rupees(p.pay[0]!)} on 31 March 2026. Interest is ${p.rate}% a year, and the second instalment is paid on 31 March 2027. Depreciation is ${d}% a year on the reducing balance. What is the total charge to Profit and Loss for the year ended 31 March 2027?`,
      conventions: [EVERY_YEAR, 'The asset is recorded at its full cash price.'],
      hints: ['Two charges arise in the second year. Neither is the instalment.'],
      working: [
        { title: 'Owed on 1 April 2026', text: `${rupees(a.open)} + ${rupees(a.interest)} − ${rupees(p.pay[0]!)} = ${rupees(a.close)}` },
        { title: 'Interest', text: `${rupees(a.close)} × ${p.rate}% = ${rupees(b.interest)}` },
        { title: 'Depreciation', text: `(${rupees(p.cash)} − ${d}%) × ${d}% = ${rupees(dep)}` },
        { title: 'Charge', text: `${rupees(b.interest)} + ${rupees(dep)} = ${rupees(answer)}` },
      ],
      explanation: 'The cash price reaches Profit and Loss through depreciation. The rest of the instalment only pays a debt.',
      answer,
      errors: [
        err(a.interest + dep, 'Used the interest of the first year.', 'Less was owed in the second year.', true),
        err(b.interest + (p.cash * d) / 100, 'Worked depreciation on the first cost.', 'On the reducing balance, the charge falls each year.'),
        err(p.pay[1]! + dep, 'Charged the whole instalment.', 'Only the interest in it is an expense.'),
        err(dep, 'Left out the interest.', 'Interest on the debt is an expense of the year.'),
        err(((a.open - p.pay[0]!) * p.rate) / 100 + dep, 'Deducted the whole first instalment from the debt.', 'A part of it was interest.'),
      ],
    };
  },
  check: (q) => {
    const [cash = NaN, down = NaN, x = NaN] = amounts(q);
    const [r = NaN, d = NaN] = percents(q).map((v) => v / 100);
    return ((cash - down) * (1 + r) - x) * r + cash * (1 - d) * d;
  },
});

const suspense = figureTemplate({
  id: 'A57.interest-suspense-balance',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const [a, b, c] = p.lines as [typeof p.lines[0], typeof p.lines[0], typeof p.lines[0]];
    const hp = p.cash + p.interest;
    const second = rng.bool();
    const answer = second ? c.interest : b.interest + c.interest;
    return {
      text: `A buyer uses the interest suspense method for ${pickGoods(rng)}. The hire purchase price is ${rupees(hp)} and the cash price ${rupees(p.cash)}. ${rupees(p.down)} is paid on delivery${second ? `, ${rupees(p.pay[0]!)} at the end of the first year and ${rupees(p.pay[1]!)} at the end of the second` : ` and ${rupees(p.pay[0]!)} at the end of the first year`}. Interest is ${p.rate}% a year. What balance is left in the Interest Suspense Account at the end of the ${second ? 'second' : 'first'} year?`,
      conventions: [EVERY_YEAR],
      hints: ['The account starts with all the interest and gives up a part each year.'],
      working: [
        { title: 'Total interest', text: `${rupees(hp)} − ${rupees(p.cash)} = ${rupees(p.interest)}` },
        { title: 'First year', text: `${rupees(a.open)} × ${p.rate}% = ${rupees(a.interest)}` },
        ...(second ? [{ title: 'Second year', text: `${rupees(b.open)} × ${p.rate}% = ${rupees(b.interest)}` }] : []),
        { title: 'Balance', text: `${rupees(p.interest)} − ${second ? `${rupees(a.interest)} − ${rupees(b.interest)}` : rupees(a.interest)} = ${rupees(answer)}` },
      ],
      explanation: 'The balance is interest of later years. In the Balance Sheet it is deducted from what is owed to the seller.',
      answer,
      errors: [
        err((p.interest * (second ? 1 : 2)) / 3, 'Moved an equal part to interest each year.', 'Interest follows the balance owed, so more of it falls in the early years.', true),
        err(second ? a.interest + b.interest : a.interest, 'Gave the interest charged so far.', 'The question asks for what is left in the account.'),
        err(p.interest, 'Gave the interest of the whole agreement.', 'The part for the years that have passed has been moved to the Interest Account.'),
        err(second ? p.interest - 2 * a.interest : p.interest - (p.cash * p.rate) / 100, second ? 'Charged the first year’s interest twice.' : 'Worked the interest on the full cash price.', second ? 'Less was owed in the second year.' : 'The down payment bears no interest.'),
        err(p.interest - b.interest, 'Took out the interest of the second year only.', second ? 'Both years have passed.' : 'Only the first year has passed.'),
      ].filter((e) => typeof e.value !== 'number' || e.value > 0),
    };
  },
  check: (q) => {
    const [hp = NaN, cash = NaN, down = NaN, x = NaN, y] = amounts(q);
    const r = (percents(q)[0] as number) / 100;
    const one = (cash - down) * r;
    const left = hp - cash - one;
    return y === undefined ? left : left - (cash - down + one - x) * r;
  },
});

// ---------------------------------------------------------------- c6: the asset accrual method

const accrualAsset = figureTemplate({
  id: 'A57.asset-account-under-the-accrual-method',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const [a, b] = p.lines as [typeof p.lines[0], typeof p.lines[0], typeof p.lines[0]];
    const answer = p.down + a.principal + b.principal;
    return {
      text: `A buyer uses the asset accrual method for ${pickGoods(rng)} taken on hire purchase. The cash price is ${rupees(p.cash)}. ${rupees(p.down)} is paid on delivery, ${rupees(p.pay[0]!)} after one year and ${rupees(p.pay[1]!)} after two years. Interest is ${p.rate}% a year. Before depreciation, how much has been debited to the Asset Account by the end of the second year?`,
      conventions: [EVERY_YEAR],
      hints: ['Under this method the asset grows as its cash price is paid.'],
      working: [
        { title: 'First instalment', text: `${rupees(p.pay[0]!)} − interest ${rupees(a.interest)} = ${rupees(a.principal)}` },
        { title: 'Second instalment', text: `${rupees(p.pay[1]!)} − interest ${rupees(b.interest)} = ${rupees(b.principal)}` },
        { title: 'Asset Account', text: `${rupees(p.down)} + ${rupees(a.principal)} + ${rupees(b.principal)} = ${rupees(answer)}` },
      ],
      explanation: 'Only the cash price that has been paid is recorded as an asset. The rest is recorded when it is paid.',
      answer,
      errors: [
        err(p.cash, 'Recorded the full cash price.', 'That is the credit purchase method.', true),
        err(p.down + p.pay[0]! + p.pay[1]!, 'Added the instalments with their interest.', 'The interest goes to the Interest Account.'),
        err(a.principal + b.principal, 'Left out the down payment.', 'It is all cash price and is the first entry in the account.'),
        err(p.down + p.pay[0]! + p.pay[1]! - 2 * a.interest, 'Took off the first year’s interest twice.', 'Interest is lower in the second year, as less is owed.'),
        err(p.down + a.principal, 'Stopped after the first instalment.', 'The second instalment has been paid as well.'),
      ],
    };
  },
  check: (q) => {
    const [cash = NaN, down = NaN, x = NaN, y = NaN] = amounts(q);
    const k = 1 + (percents(q)[0] as number) / 100;
    return cash - (((cash - down) * k - x) * k - y);
  },
});

const accrualNet = figureTemplate({
  id: 'A57.net-asset-under-the-accrual-method',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const d = rng.pick([10, 15, 20]);
    const [a] = p.lines as [typeof p.lines[0], typeof p.lines[0], typeof p.lines[0]];
    const got = p.down + a.principal;
    const dep = (p.cash * d) / 100;
    const answer = got - dep;
    if (answer < 0.25 * p.cash || !whole(answer)) return null;
    const goods = pickGoods(rng);
    return {
      text: `On 1 April 2026 ${pickBuyer(rng)} takes ${goods} on hire purchase. The cash price is ${rupees(p.cash)}. ${rupees(p.down)} is paid on delivery and ${rupees(p.pay[0]!)} on 31 March 2027. Interest is ${p.rate}% a year, and depreciation is ${d}% of the full cash price. Under the asset accrual method, at what value does ${the(goods)} stand in the Balance Sheet on 31 March 2027?`,
      conventions: [EVERY_YEAR],
      hints: ['The whole asset is in use, though only a part of it is recorded.'],
      working: [
        { title: 'Cash price in the instalment', text: `${rupees(p.pay[0]!)} − ${rupees(a.interest)} = ${rupees(a.principal)}` },
        { title: 'Recorded', text: `${rupees(p.down)} + ${rupees(a.principal)} = ${rupees(got)}` },
        { title: 'Less depreciation', text: `${rupees(got)} − ${rupees(dep)} = ${rupees(answer)}` },
      ],
      explanation: 'The account shows only the cash price paid, but the whole asset wears out. So depreciation is worked on the full cash price.',
      answer,
      errors: [
        err(p.cash - dep, 'Used the credit purchase method.', 'There the full cash price is recorded, with a liability for the rest.', true),
        err((got * (100 - d)) / 100, 'Worked depreciation on the part that has been paid.', 'The question states that it is worked on the full cash price, as the whole asset is in use.'),
        err(p.down + p.pay[0]! - dep, 'Left the interest in the asset.', 'Interest goes to Profit and Loss.'),
        err(got, 'Left out the depreciation.', 'The asset has been in use for a year.'),
        err(a.principal - dep > 0 ? a.principal - dep : p.down, a.principal - dep > 0 ? 'Left out the down payment.' : 'Took the down payment only.', 'The down payment and the cash price in the instalment have both been paid.'),
      ],
    };
  },
  check: (q) => {
    const [cash = NaN, down = NaN, x = NaN] = amounts(q);
    const [r = NaN, d = NaN] = percents(q).map((v) => v / 100);
    return down + x - (cash - down) * r - cash * d;
  },
});

// ---------------------------------------------------------------- c7: the seller's books

const sellerProfit = figureTemplate({
  id: 'A57.seller-profit-of-the-first-year',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const cost = 5000 * Math.round((p.cash * (0.68 + 0.14 * rng.next())) / 5000);
    const [a] = p.lines as [typeof p.lines[0], typeof p.lines[0], typeof p.lines[0]];
    const hp = p.cash + p.interest;
    const answer = p.cash - cost + a.interest;
    return {
      text: `On 1 April 2026 ${pickSeller(rng)} sells ${pickGoods(rng)} on hire purchase. It cost the seller ${rupees(cost)}. The cash price is ${rupees(p.cash)} and the hire purchase price ${rupees(hp)}. ${rupees(p.down)} is received on delivery. Interest is ${p.rate}% a year, and the first instalment is received on 31 March 2027. How much does this sale add to the seller’s profit for the year ended 31 March 2027?`,
      conventions: ['The seller records the sale at cash price on delivery, and interest as it is earned.', EVERY_YEAR],
      hints: ['There are two kinds of income: from the sale and from the credit given.'],
      working: [
        { title: 'Profit on the sale', text: `${rupees(p.cash)} − ${rupees(cost)} = ${rupees(p.cash - cost)}` },
        { title: 'Interest earned', text: `(${rupees(p.cash)} − ${rupees(p.down)}) × ${p.rate}% = ${rupees(a.interest)}` },
        { title: 'Together', text: `${rupees(p.cash - cost)} + ${rupees(a.interest)} = ${rupees(answer)}` },
      ],
      explanation: 'The profit on the goods is earned on the sale. Interest is earned with time, so only one year of it belongs to this year.',
      answer,
      errors: [
        err(hp - cost, 'Counted all the interest in the first year.', 'Interest of later years has not been earned yet.', true),
        err(p.cash - cost, 'Left out the interest.', 'A year of credit has been given.'),
        err(p.cash - cost + (p.cash * p.rate) / 100, 'Worked the interest on the full cash price.', 'The down payment was received at once.'),
        err(p.cash - cost + p.interest / 3, 'Spread the interest equally over the years.', 'It is earned on the balance owed, which is largest in the first year.'),
        err(a.interest, 'Counted the interest only.', 'The goods were sold above cost.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, cash = NaN, , down = NaN] = amounts(q);
    return cash - cost + ((cash - down) * (percents(q)[0] as number)) / 100;
  },
});

const splitYear = figureTemplate({
  id: 'A57.interest-when-years-do-not-match',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const [day, months] = rng.pick([['1 July 2025', 9], ['1 October 2025', 6], ['1 January 2026', 3]] as const);
    const paidOn = { 9: '30 June 2026', 6: '30 September 2026', 3: '31 December 2026' }[months];
    const [a, b] = p.lines as [typeof p.lines[0], typeof p.lines[0], typeof p.lines[0]];
    // Months of the first year of the agreement that fall after 31 March 2026, and of the second before 31 March 2027.
    const late = 12 - months;
    const answer = (a.interest * late + b.interest * months) / 12;
    if (!whole(answer) || Math.abs(a.interest - b.interest) < 1000) return null;
    return {
      text: `${pickSeller(rng)} closes its books on 31 March. On ${day} it sells ${pickGoods(rng)} on hire purchase for a cash price of ${rupees(p.cash)}. ${rupees(p.down)} is received on delivery and the first yearly instalment of ${rupees(p.pay[0]!)} on ${paidOn}. Interest is ${p.rate}% a year. How much interest does the seller earn in the year ended 31 March 2027?`,
      conventions: ['Interest is worked for each year of the agreement on the cash price owed, and is taken to accrue evenly over its twelve months.'],
      hints: ['Two years of the agreement touch this accounting year. How many months of each?'],
      working: [
        { title: 'First year of the agreement', text: `${rupees(a.open)} × ${p.rate}% = ${rupees(a.interest)}, of which ${late} months: ${rupees((a.interest * late) / 12)}` },
        { title: 'Second year of the agreement', text: `${rupees(b.open)} × ${p.rate}% = ${rupees(b.interest)}, of which ${months} months: ${rupees((b.interest * months) / 12)}` },
        { title: 'Interest earned', text: `${rupees((a.interest * late) / 12)} + ${rupees((b.interest * months) / 12)} = ${rupees(answer)}` },
      ],
      explanation: 'Interest is earned from day to day. It does not wait for the date of the instalment.',
      answer,
      errors: [
        err(a.interest, 'Took the interest in the instalment received during the year.', `A part of it was earned before 31 March 2026, and nothing is counted after ${paidOn}.`, true),
        err((a.interest * late) / 12, `Stopped at ${paidOn}.`, `Interest runs on the new balance for ${months} more months.`),
        err((a.interest * months + b.interest * late) / 12, 'Exchanged the months of the two years.', `The first year of the agreement has ${late} months in this accounting year.`),
        err(a.interest + (b.interest * months) / 12, 'Counted the whole interest of the first year.', `${months} months of it belong to the year ended 31 March 2026.`),
        err(b.interest, 'Took the interest of the second year of the agreement.', 'That year ends after 31 March 2027.'),
      ],
    };
  },
  check: (q) => {
    const [cash = NaN, down = NaN, x = NaN] = amounts(q);
    const r = (percents(q)[0] as number) / 100;
    const m = { July: 9, October: 6, January: 3 }[/On 1 (\w+) 202[56] it sells/.exec(q.prompt.text)?.[1] as 'July'];
    const second = (cash - down) * (1 + r) - x;
    return (r * ((cash - down) * (12 - m) + second * m)) / 12;
  },
});

export const figureTemplates: Template[] = [
  totalInterest, firstInterest, fromFactor, assetValue, owedToSeller,
  secondInterest, lastInstalment, workedBack, byOutstanding, byDigits, fallingCash, yearCharge, suspense, accrualAsset, sellerProfit,
  hiddenInterest, depositShare, rateFound, accrualNet, splitYear,
].map(twoMarks);
