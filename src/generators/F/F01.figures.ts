/** F01 templates with figures: a holder's wealth, the value of a firm, and plans judged by profit and by wealth. */
import { table } from '@/content/rich';
import { presentWorth } from '@/engine/finance/timeValue';
import { toDecimals, roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, count, err, factorText, figureTemplate, grab, percents, pickCompany, readNumber, rupees, twoMarks, yearColumn, yearsTable } from './finance.shared';

const at = (xs: readonly number[], i: number): number => xs[i] as number;

const holderWealth = figureTemplate({
  id: 'F01.wealth-of-one-shareholder',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const held = rng.int(3, 40) * 100;
    const all = rng.int(4, 40) * 100_000;
    const price = rng.int(16, 90) * 5;
    const [face, book] = [10, Math.round((price * rng.pick([0.4, 0.5, 0.6, 1.2])) / 2) * 2];
    if (book === price || price < 60) return null;
    const answer = held * price;
    return {
      text: `Ishita holds ${count(held)} equity shares of ${pickCompany(rng)}. The company has ${count(all)} equity shares in all. What is Ishita’s wealth in this company?`,
      tables: [table(['For one share', 'Amount'], [['Face value', rupees(face)], ['Book value', rupees(book)], ['Market price', rupees(price)]])],
      hints: ['What would the holding bring if it were sold today?'],
      working: [{ title: 'Wealth', text: `${count(held)} × ${rupees(price)} = ${rupees(answer)}` }],
      explanation: `A shareholder’s wealth is the number of shares held × the market price: ${rupees(answer)}.`,
      answer,
      errors: [
        err(held * book, 'Used the book value.', 'Book value looks back at what was paid in and kept. Wealth is what the market would pay today.', true),
        err(held * (price - book > 0 ? price - book : book - price), 'Took the difference between price and book value.', 'The whole price counts, and not only its distance from book value.'),
        err(held * (price - face), 'Took the face value off the price.', 'The holder would receive the whole price.'),
        err(held * (price + face), 'Added the face value to the price.', 'The market price already covers all that a share is worth.'),
        err(held * (price + book), 'Added book value and price.', 'They are two measures of the same share.'),
      ],
    };
  },
  check: (q) => grab(q, /holds ([\d,]+) equity/) * readNumber(q.prompt.tables?.[0]?.rows[2]?.[1]),
});

const wealthChange = figureTemplate({
  id: 'F01.gain-in-wealth-over-a-year',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const held = rng.int(4, 40) * 50;
    const start = rng.int(20, 90) * 5;
    const end = start + rng.int(-6, 16) * 5;
    const dividend = rng.int(2, 12);
    const answer = held * (end - start + dividend);
    if (end === start || answer <= 0 || end - start === dividend) return null;
    const rise = end > start;
    return {
      text: `Balan held ${count(held)} shares of ${pickCompany(rng)} all year. The price was ₹ ${start} at the start and ₹ ${end} at the end. A dividend of ₹ ${dividend} a share was paid. By how much did Balan’s wealth grow over the year?`,
      conventions: ['Ignore tax, and interest on the dividend.'],
      hints: ['What does the holder have at the end that was not there at the start?'],
      working: [
        { title: 'For one share', text: `${rise ? `Rise of ₹ ${end - start} + dividend of ₹ ${dividend}` : `Dividend of ₹ ${dividend} less fall of ₹ ${start - end}`} = ₹ ${end - start + dividend}` },
        { title: 'For the holding', text: `${count(held)} × ₹ ${end - start + dividend} = ${rupees(answer)}` },
      ],
      explanation: `The change in price and the dividend together make up the gain: ${rupees(answer)}. ${rise ? 'Either of them alone would understate it.' : 'The dividend was larger than the fall in price.'}`,
      answer,
      errors: [
        err(held * Math.abs(end - start), rise ? 'Left out the dividend.' : 'Took the fall in price alone, as if it were a gain.', 'The holder has the dividend as well as the shares.', true),
        err(held * dividend, 'Counted the dividend alone.', 'The price has changed too.'),
        err(held * Math.abs(end - start - dividend), 'Combined price change and dividend with the wrong sign.', 'A dividend adds to wealth, and a fall in price takes away from it.'),
        err(held * (end + dividend), 'Gave the wealth at the end.', 'The question asks for the growth, so the value at the start has to come off.'),
        err(held * end, 'Gave the value of the shares at the end.', 'The question asks for the growth over the year.'),
      ],
    };
  },
  check: (q) => {
    const [start, end, d] = amounts(q) as [number, number, number];
    const held = grab(q, /held ([\d,]+) shares/);
    return held * end + held * d - held * start;
  },
});

const firmValue = figureTemplate({
  id: 'F01.market-value-of-a-firm',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const shares = rng.int(2, 20) * 100_000;
    const price = rng.int(6, 60) * 5;
    const bonds = rng.int(2, 30) * 1000;
    const quote = rng.pick([88, 90, 92, 95, 96, 104, 105, 108]) * 10;
    const reserves = rng.int(2, 30) * 1_000_000;
    const [equity, debt] = [shares * price, bonds * quote];
    const answer = equity + debt;
    return {
      text: `What is the market value of ${pickCompany(rng)} as a firm?`,
      tables: [table(['Item', 'Figure'], [
        ['Equity shares of ₹ 10 each', count(shares)], ['Reserves in the books', rupees(reserves)], ['Market price of a share', rupees(price)],
        ['Debentures of ₹ 1,000 each', count(bonds)], ['Market price of a debenture', rupees(quote)],
      ])],
      hints: ['Who has a claim on the firm, and what is each claim worth in the market?'],
      working: [
        { title: 'Equity', text: `${count(shares)} × ${rupees(price)} = ${rupees(equity)}` },
        { title: 'Debt', text: `${count(bonds)} × ${rupees(quote)} = ${rupees(debt)}` },
        { title: 'Firm', text: `${rupees(equity)} + ${rupees(debt)} = ${rupees(answer)}` },
      ],
      explanation: `The firm is worth what its equity and its debt are worth in the market: ${rupees(answer)}. Reserves are already in the price of the shares.`,
      answer,
      errors: [
        err(equity + bonds * 1000, 'Took the debentures at face value.', 'Debt also counts at its market price.', true),
        err(equity, 'Left out the debt.', 'That is the value of the equity. The firm also belongs to its lenders, in a sense.'),
        err(answer + reserves, 'Added the reserves.', 'Buyers of the shares already pay for the reserves.'),
        err(shares * 10 + reserves + bonds * 1000, 'Used the figures of the books.', 'The question asks for market values.'),
        err(equity - debt, 'Took the debt off.', 'The market price of the equity is what is left after the debt already.'),
      ],
    };
  },
  check: (q) => {
    const v = (i: number) => readNumber(q.prompt.tables?.[0]?.rows[i]?.[1]);
    return v(0) * v(2) + v(3) * v(4);
  },
});

const timing = computedTextTemplate({
  id: 'F01.same-profit-but-not-the-same-wealth',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const rate = rng.pick([10, 12, 15]);
    const f = [1, 2, 3].map((n) => roundTo((1 + rate / 100) ** -n, 3));
    const unit = rng.pick([10_000, 20_000, 50_000]);
    const [lo, mid, hi] = [rng.int(1, 4), rng.int(5, 8), rng.int(10, 15)];
    const early = [hi, mid, lo].map((x) => x * unit);
    const late = [lo, mid, hi].map((x) => x * unit);
    // The late plan brings a little more in all, yet is worth less today.
    const extra = rng.int(1, 2) * unit;
    late[2] = at(late, 2) + extra;
    const pv = (xs: readonly number[]) => Math.round(xs.reduce((s, x, i) => s + x * at(f, i), 0));
    const [pe, pl] = [pv(early), pv(late)];
    if (pe - pl < 0.4 * unit || Math.abs(presentWorth(early, rate) - pe) > unit) return null;
    const swap = rng.bool();
    const [x, y] = swap ? [late, early] : [early, late];
    const [e, l] = swap ? ['Y', 'X'] : ['X', 'Y'];
    const say = (name: string, sum: number) => `Plan ${name}, by ${rupees(sum)}`;
    return {
      text: `Two plans need the same outlay today and are equally risky. The table shows the net cash that each brings in. Money is worth ${rate}% a year. Which plan adds more to the wealth of the shareholders, and by how much?`,
      tables: [yearsTable([['Plan X', x], ['Plan Y', y], [`Present value factor at ${rate}%`, f.map((v) => factorText(v))]])],
      conventions: ['Cash comes at the end of each year. Use the factors given, and round to the nearest rupee.'],
      hints: ['Wealth is measured today. What is each plan worth today?'],
      working: [
        { title: `Plan ${e}`, text: `${early.map((v, i) => `${rupees(v)} × ${factorText(at(f, i))}`).join(' + ')} = ${rupees(pe)}` },
        { title: `Plan ${l}`, text: `${late.map((v, i) => `${rupees(v)} × ${factorText(at(f, i))}`).join(' + ')} = ${rupees(pl)}` },
      ],
      explanation: `Plan ${l} brings ${rupees(extra)} more in all, but later. In money of today Plan ${e} is ahead by ${rupees(pe - pl)}, and the outlay is the same.`,
      correct: say(e, pe - pl),
      errors: [
        err(say(l, extra), 'Compared the totals without regard to time.', 'That is how profit is compared. Wealth also asks when the cash comes.', true),
        err(say(l, pe - pl), 'Named the plan with the lower value today.', `At ${rate}% early cash is worth more than late cash.`),
        err(say(e, extra), 'Named the right plan, but gave the difference of the totals.', 'The gain in wealth is the difference between the values today.'),
      ],
    };
  },
  check: (q) => {
    const [x, y, f] = [yearColumn(q, 'Plan X'), yearColumn(q, 'Plan Y'), yearColumn(q, 'Present')];
    const gap = Math.round(x.reduce((s, v, i) => s + v * at(f, i), 0)) - Math.round(y.reduce((s, v, i) => s + v * at(f, i), 0));
    return `Plan ${gap > 0 ? 'X' : 'Y'}, by ${rupees(Math.abs(gap))}`;
  },
});

const moreProfit = computedTextTemplate({
  id: 'F01.more-profit-but-less-for-each-share',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const shares = rng.int(2, 10) * 100_000;
    const eps = rng.int(12, 40);
    const issue = rng.pick([110, 120, 125, 140, 150, 160, 200]);
    const fresh = (shares * rng.pick([20, 25, 50])) / 100;
    const need = eps / issue;
    const pct = rng.int(4, 18);
    const gain = (fresh * issue * pct) / 100;
    const after = (shares * eps + gain) / (shares + fresh);
    if (pct / 100 > need - 0.02 || Math.abs(after * 100 - Math.round(after * 100)) > 1e-6 || eps - after < 0.5) return null;
    const show = (v: number) => `₹ ${toDecimals(v, 2)}`;
    const wrongRise = eps + gain / shares;
    return {
      text: `${pickCompany(rng)} has ${count(shares)} equity shares and earns ₹ ${eps} a share after tax. It issues ${count(fresh)} new shares at ₹ ${issue} and puts the money into deposits that earn ${pct}% a year after tax. What happens to total profit and to earnings per share?`,
      conventions: ['The present profit goes on as before. Take a full year after the issue.'],
      hints: ['Profit has to be shared by more shares now.'],
      working: [
        { title: 'Profit', text: `${count(shares)} × ₹ ${eps} = ${rupees(shares * eps)}, and ${count(fresh)} × ₹ ${issue} × ${pct}% = ${rupees(gain)} more` },
        { title: 'Earnings per share', text: `${rupees(shares * eps + gain)} ÷ ${count(shares + fresh)} = ${show(after)}` },
      ],
      explanation: `Total profit goes up by ${rupees(gain)}, yet each share earns ${show(after)} in place of ₹ ${eps}.00. A company that watches only its total profit would call this a success.`,
      correct: `Profit rises, and earnings per share fall to ${show(after)}`,
      errors: [
        err(`Profit rises, and earnings per share rise to ${show(wrongRise)}`, 'Left the new shares out of the divisor.', 'The new holders share in the profit.', true),
        err(`Profit falls, and earnings per share fall to ${show(after)}`, 'Took the fall per share for a fall in profit.', 'The deposits earn something, so the total goes up.'),
        err(`Profit rises, and earnings per share stay at ₹ ${eps}.00`, 'Took the new money to earn as much for each share as the old.', `The new money earns ${pct}% of ₹ ${issue}, which is ${show((issue * pct) / 100)} for each new share.`),
      ],
    };
  },
  check: (q) => {
    const [eps, issue] = amounts(q) as [number, number];
    const [old, fresh] = [grab(q, /has ([\d,]+) equity/), grab(q, /issues ([\d,]+) new/)];
    // The new earnings per share is the average of what an old and a new share bring.
    const after = (old * eps + (fresh * issue * (percents(q)[0] as number)) / 100) / (old + fresh);
    return `Profit rises, and earnings per share fall to ₹ ${toDecimals(after, 2)}`;
  },
});

export const figureTemplates: Template[] = [holderWealth, wealthChange, firmValue, timing, moreProfit].map((t) => twoMarks(t as Template));
