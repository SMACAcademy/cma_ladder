/** V25 templates on returns of a holding (c4), reinvestment and bonus (c5), expenses (c6), and the two returns over several years (c7). */
import { expenseRatio, neededReturn, reinvested, rupeeWeighted, timeWeighted, unitReturn, withBonus, yearlySimple } from '@/engine/investment/navReturns';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  NO_TAX, PAISE, PERCENT, RUPEES, SIGNED_PERCENT, amounts, at, computedTextTemplate, dec, err, figures, grab, inRow, keyed, keyedWords, onEdge, p2, paise, patiently, percents, pickFund, pickFunds, pickHolder, rupees, signedFigures,
  signedPct, sumOf, twoMarks, unitsText, type OptionFormat,
} from './V25.shared';

const SIMPLE = 'The yearly return is simple, on 365 days.';
const DAYS: OptionFormat = { dp: 0, text: (n) => `${Math.round(n)} days`, roundingNote: 'Times are rounded to the nearest whole day.' };

// ---------------------------------------------------------------- c4

const yearly = figures({
  id: 'V25.yearly-return-from-some-days',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const start = rng.int(300, 900) / 10;
    const end = roundTo(start * (1 + rng.int(-8, 30) / 1000), 2);
    const [income, gain] = [rng.int(2, 7) / 10, rng.int(2, 6) / 10];
    const days = rng.pick([60, 73, 90, 100, 120, 146, 150]);
    const ret = unitReturn(start, end, income + gain);
    const answer = yearlySimple(ret, days, 365);
    if (ret < 1 || onEdge(ret, 2)) return null;
    return {
      text: `${pickHolder(rng)} buys units of ${pickFund(rng)} at a NAV of ${paise(start)}. After ${days} days the NAV is ${paise(end)}. Meanwhile the scheme has paid out ${paise(income)} of income and ${paise(gain)} of gains for each unit. What is the return for one year?`,
      conventions: [SIMPLE, NO_TAX],
      hints: ['First the return of the days: change of the NAV and both payouts, on the NAV at the start.'],
      working: [
        { title: `Return of ${days} days`, text: `(${dec(end)} − ${dec(start)} + ${dec(income)} + ${dec(gain)}) ÷ ${dec(start)} = ${dec(ret, 3)}%` },
        { title: 'For a year', text: `${dec(ret, 3)}% × 365 ÷ ${days} = ${p2(answer)}` },
      ],
      explanation: 'A payout lowers the NAV by the same sum. So both have to be counted together. A yearly rate from a few days is only a way to compare, and no forecast.',
      answer,
      errors: keyed(rng, [
        err(ret, 'Stopped at the return of the days.', `The question asks for a year, and only ${days} days have passed.`),
        err(yearlySimple(unitReturn(start, end, income), days, 365), 'Left out the gains that were paid out.', 'Every payout belongs to the return, whatever its name.'),
        err(yearlySimple(unitReturn(start, end, income + gain), 365 - days, 365), 'Took the days that are left in the year.', `The return was earned in ${days} days.`),
        err(yearlySimple(((end - start + income + gain) / end) * 100, days, 365), 'Divided by the NAV at the end.', 'The money put in is the NAV at the start.'),
        err(((1 + ret / 100) ** (365 / days) - 1) * 100, 'Compounded the return.', 'The question asks for a simple yearly rate.'),
        err(yearlySimple(unitReturn(start, end, 2 * (income + gain)), days, 365), 'Added the payouts twice.', 'The NAV of today is the one after the payouts, so they are added once.'),
        err(yearlySimple(((income + gain) / start) * 100, days, 365), 'Counted the payouts only.', 'The change of the NAV belongs to the return.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b, c, d] = amounts(q) as [number, number, number, number];
    return ((b + c + d) / a - 1) * 36_500 / grab(q, /After (\d+) days/);
  },
});

const daysHeld = figures({
  id: 'V25.days-held-from-a-yearly-yield',
  conceptId: 'c4',
  difficulty: 'complex',
  format: DAYS,
  tries: 80,
  build(rng) {
    const invested = rng.int(2, 12) * 50_000;
    const start = rng.pick([10, 12.5, 16, 20, 25]);
    const units = invested / start;
    const end = roundTo(start * (1 + rng.int(-30, 40) / 1000), 2);
    const payout = rng.pick([1, 2, 3, 4]) * invested * 0.005;
    const days = rng.int(25, 170);
    const gain = units * (end - start) + payout;
    const ret = (gain / invested) * 100;
    const rate = roundTo(yearlySimple(ret, days, 365), 2);
    const answer = days;
    if (Math.abs(ret) < 0.8 || Math.abs(rate) > 40 || Math.abs((ret * 365) / rate - days) > 0.2 || end === start || Math.abs(units * (end - start)) < 0.003 * invested || Math.abs(Math.abs(end / start - 1) * 100 - Math.abs(ret)) < 0.1 * Math.abs(ret) || Math.abs(days - 182.5) < 15) return null;
    const without = (units * (end - start)) / invested * 100;
    const twice = ret + (payout / invested) * 100;
    const size = Math.abs(rate);
    return {
      text: `${pickHolder(rng)} put ${rupees(invested)} into ${pickFund(rng)} at a NAV of ${paise(start)} and has lost the note with the date. ${rupees(payout)} have been paid out since. The NAV is now ${paise(end)}. A statement says that the effective yield so far is ${rate < 0 ? 'a loss of ' : ''}${p2(size)} a year. For how many days have the units been held?`,
      conventions: [SIMPLE, 'The yield counts payouts and the change in the worth of the units. Round to the nearest whole day.'],
      hints: ['How many units are there, and what is their worth now?', 'Return so far × 365 ÷ days = yearly yield.'],
      working: [
        { title: 'Units', text: `${rupees(invested)} ÷ ${dec(start)} = ${unitsText(units)}` },
        { title: 'Result so far', text: `${unitsText(units)} × ${dec(end)} + ${rupees(payout)} − ${rupees(invested)} = ${gain < 0 ? '−' : ''}${rupees(Math.abs(gain))}, or ${signedPct(ret, 3)}` },
        { title: 'Days', text: `${dec(Math.abs(ret), 3)}% × 365 ÷ ${p2(size)} = ${Math.round(answer)}` },
      ],
      explanation: 'The yearly yield is the result so far, stretched to a year. So the time follows from the two rates.',
      answer,
      errors: keyed(rng, [
        ...(without * ret > 0 ? [err((Math.abs(without) * 365) / size, 'Left the payout out.', 'The yield counts what was paid out as well.')] : []),
        err(365 - days, 'Gave the days that are missing in the year.', 'The question asks for the time that has passed.'),
        err((Math.abs(ret) * 360) / size, 'Took a year of 360 days.', 'The statement is based on 365 days.'),
        err((((Math.abs(gain) / (units * end)) * 100) * 365) / size, 'Took the result on the worth of today.', 'A return is reckoned on the money put in.'),
        ...(twice * ret > 0 ? [err((Math.abs(twice) * 365) / size, 'Counted the payout twice.', 'It is received once.')] : []),
        err((size * 365) / 100, 'Took the yearly yield as a part of the year.', 'The time is the result so far divided by the yearly yield.'),
      ], 2),
    };
  },
  check(q) {
    const sums = amounts(q);
    const paidOut = sums[2] as number;
    const now = sums[sums.length - 1] as number;
    const value = ((sums[0] as number) / (sums[1] as number)) * now + paidOut;
    return Math.abs(value / (sums[0] as number) - 1) * 36_500 / (percents(q)[0] as number);
  },
});

const navBehind = figures({
  id: 'V25.nav-behind-a-yearly-return',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const start = rng.int(300, 900) / 10;
    const months = rng.pick([1, 2, 3, 4, 5, 7, 8]);
    const r = rng.pick([12, 15, 18, 21, 24]);
    const [income, gain] = [rng.int(2, 9) / 10, rng.int(2, 9) / 10];
    const full = start * (1 + (r * months) / 1200);
    const answer = full - income - gain;
    return {
      text: `The NAV of ${pickFund(rng)} was ${paise(start)} on the first day of a month. In the next ${months === 1 ? 'month' : `${months} months`} the scheme paid out ${paise(income)} of income and ${paise(gain)} of gains for each unit. For this time a holder had a return of ${r}% a year. What was the NAV at the end?`,
      conventions: [`The yearly return is simple: ${months === 1 ? 'one month brings' : `${months} months bring`} ${months}/12 of it.`],
      hints: ['How much has one unit brought in these months, in rupees?', 'A part of it has already been paid out.'],
      working: [
        { title: 'Unit and payouts together', text: `${dec(start)} × (1 + ${r}% × ${months}/12) = ${paise(full)}` },
        { title: 'NAV', text: `${dec(full)} − ${dec(income)} − ${dec(gain)} = ${paise(answer)}` },
      ],
      explanation: 'Money that has been paid out is a part of the return, but it is no longer in the scheme.',
      answer,
      errors: keyed(rng, [
        err(full, 'Left the payouts in the NAV.', 'They have gone to the holders.'),
        err(full + income + gain, 'Added the payouts.', 'They are part of the return, so they lower what the NAV has to show.'),
        err(full - income, 'Took off the income only.', 'Gains that are paid out leave the scheme too.'),
        err(start * (1 + r / 100) - income - gain, 'Took the return of a full year.', `Only ${months}/12 of a year have passed.`),
        err(start - income - gain, 'Left the return out.', 'The assets have grown meanwhile.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b, c] = amounts(q) as [number, number, number];
    const months = q.prompt.text.includes('In the next month') ? 1 : grab(q, /In the next (\d+) months/);
    return a + (a * (percents(q)[0] as number) * months) / 1200 - (b + c);
  },
});

const gapReturn = signedFigures({
  id: 'V25.return-on-a-fund-with-a-changing-gap',
  conceptId: 'c4',
  difficulty: 'medium',
  format: SIGNED_PERCENT,
  build(rng) {
    const n0 = rng.int(200, 700) / 10;
    const end = roundTo(n0 * (1 + rng.int(-6, 18) / 100), 2);
    const [g0, g1] = [rng.pick([-12, -10, -8, -6, 2, 3, 4]), rng.pick([-10, -7, -5, -3, 2, 3, 5])];
    if (g0 === g1) return null;
    const pay = rng.int(5, 20) / 10;
    const [p0, p1] = [roundTo(n0 * (1 + g0 / 100), 2), roundTo(end * (1 + g1 / 100), 2)];
    const answer = unitReturn(p0, p1, pay);
    const own = unitReturn(n0, end, pay);
    const say = (g: number) => `${Math.abs(g)}% ${g < 0 ? 'below' : 'above'} its NAV`;
    if (Math.abs(answer) < 1.2 || Math.abs(own) < 0.3) return null;
    return {
      text: `Units of a close-ended scheme trade on the exchange. A year ago the NAV was ${paise(n0)}, and a unit traded ${say(g0)}. Now the NAV is ${paise(end)}, and a unit trades ${say(g1)}. At the end of the year ${paise(pay)} was paid out for each unit. What return did ${pickHolder(rng)} earn, who bought on the exchange a year ago and sells there now?`,
      conventions: ['The NAV of today is the one after the payout. Round prices to paise.', NO_TAX],
      hints: ['Which two prices did this investor pay and get?'],
      working: [
        { title: 'Prices', text: `${dec(n0)} × ${dec(1 + g0 / 100)} = ${paise(p0)}; ${dec(end)} × ${dec(1 + g1 / 100)} = ${paise(p1)}` },
        { title: 'Return', text: `(${dec(p1)} − ${dec(p0)} + ${dec(pay)}) ÷ ${dec(p0)} = ${signedPct(answer)}` },
      ],
      explanation: `The portfolio itself brought ${signedPct(own)}. The rest comes from the gap between price and NAV, which has ${g1 > g0 ? 'moved in favour of' : 'moved against'} the investor.`,
      answer,
      errors: keyed(rng, [
        err(own, 'Used the two NAVs.', 'This is the return of the portfolio. On the exchange other prices are paid.'),
        err(unitReturn(p0, p1), 'Left the payout out.', 'The money has been received.'),
        err(unitReturn(n0, p1, pay), 'Took the NAV for the price of the purchase.', `The unit cost ${paise(p0)}.`),
        err(unitReturn(p0, end, pay), 'Took the NAV for the price of the sale.', `The unit brings ${paise(p1)}.`),
        err(own + g1 - g0, 'Added the change of the gap to the return of the portfolio.', 'The gaps are parts of two different NAVs. Work with prices.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b, d] = amounts(q) as [number, number, number];
    const [x, y] = [...q.prompt.text.matchAll(/(\d+)% (below|above) its NAV/g)].map((m) => (m[2] === 'below' ? -1 : 1) * Number(m[1])) as [number, number];
    const [p, r] = [roundTo((a * (100 + x)) / 100, 2), roundTo((b * (100 + y)) / 100, 2)];
    return ((r + d) / p) * 100 - 100;
  },
});

const best = computedTextTemplate({
  id: 'V25.scheme-with-the-best-yearly-yield',
  conceptId: 'c4',
  difficulty: 'medium',
  build: patiently((rng) => {
    const names = pickFunds(rng, 4);
    const rows = names.map(() => {
      const start = rng.int(50, 160) / 2;
      const end = roundTo(start * (1 + rng.int(0, 45) / 1000), 2);
      return { start, end, pay: rng.int(0, 5) / 10, days: rng.pick([31, 45, 60, 92, 122, 151, 182, 213]) };
    });
    const total = rows.map((r) => unitReturn(r.start, r.end, r.pay));
    const year = rows.map((r, i) => yearlySimple(at(total, i), r.days, 365));
    const top = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
    const [win, bySum, byRupees, byPay] = [top(year), top(total), top(rows.map((r) => r.end - r.start + r.pay)), top(rows.map((r) => r.pay))];
    if (new Set(rows.map((r) => r.days)).size < 4 || win === bySum || [...year].sort((a, b) => b - a).slice(0, 2).reduce((a, b) => a - b) < 0.8) return null;
    const why = (i: number) => `It earned ${p2(at(year, i))} a year. ${at(names, win)} earned ${p2(at(year, win))}.`;
    const wrong = [bySum, byRupees, byPay, 0, 1, 2, 3].filter((i, k, xs) => i !== win && xs.indexOf(i) === k).slice(0, 3);
    const slip = (i: number) => (i === bySum ? 'Took the highest return without a look at the days.' : i === byRupees ? 'Took the highest gain in rupees.' : i === byPay ? 'Took the highest payout.' : 'Did not bring the returns to one year.');
    return {
      text: 'Units of four schemes were bought on different days. Which scheme has given the highest yield for one year so far?',
      tables: [{ head: ['Scheme', 'NAV at purchase (₹)', 'Paid out (₹)', 'NAV now (₹)', 'Days held'], rows: rows.map((r, i) => [at(names, i), dec(r.start), dec(r.pay), dec(r.end), String(r.days)]) }],
      conventions: [SIMPLE],
      hints: ['Return so far for each scheme, then × 365 ÷ days.'],
      working: rows.map((r, i) => ({ title: at(names, i), text: `(${dec(r.end)} − ${dec(r.start)} + ${dec(r.pay)}) ÷ ${dec(r.start)} = ${p2(at(total, i))}; × 365 ÷ ${r.days} = ${p2(at(year, i))}` })),
      explanation: 'Returns over different times cannot be compared before they are brought to the same time. Very short times make the yearly figure jumpy.',
      correct: at(names, win),
      errors: keyedWords(rng, wrong.map((i) => err(at(names, i), slip(i), why(i))), 1),
    };
  }, 60),
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0] ?? '', y: ((Number(r[3]) + Number(r[2])) / Number(r[1]) - 1) / Number(r[4]) }));
    return rows.reduce((a, b) => (b.y > a.y ? b : a)).name;
  },
});

// ---------------------------------------------------------------- c5

const put = figures({
  id: 'V25.return-when-payouts-buy-units',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const units = rng.int(2, 9) * 100;
    const start = rng.int(200, 500) / 10;
    const end = roundTo(start * (1 + rng.int(4, 16) / 100), 2);
    const middle = roundTo(start * (1 + rng.int(-10, 3) / 100), 1);
    const pay = rng.int(12, 36) / 10;
    const more = roundTo((units * pay) / middle, 3);
    const answer = ((units + more) * end) / (units * start) * 100 - 100;
    return {
      text: `${pickHolder(rng)} held ${units} units of ${pickFund(rng)} at the start of the year, when the NAV was ${paise(start)}. During the year ${paise(pay)} was paid out for each unit and went at once into new units at ${paise(middle)}. At the end of the year the NAV is ${paise(end)}. What is the return of the year?`,
      conventions: ['Round units to three decimal places.', NO_TAX],
      hints: ['How many units are there in the end, and what are they worth?'],
      working: [
        { title: 'New units', text: `${units} × ${dec(pay)} ÷ ${dec(middle)} = ${unitsText(more)}` },
        { title: 'Worth at the end', text: `${unitsText(units + more)} × ${dec(end)} = ${rupees((units + more) * end)}` },
        { title: 'Return', text: `${rupees((units + more) * end)} ÷ ${rupees(units * start)} − 1 = ${p2(answer)}` },
      ],
      explanation: `With the payout in hand the return is ${p2(unitReturn(start, end, pay))}. New units bought below the final NAV add the rise that came after.`,
      answer,
      errors: keyed(rng, [
        err(unitReturn(start, end, pay), 'Treated the payout as cash in hand.', 'It has bought units, and these have changed in worth since.'),
        err(unitReturn(start, end), 'Left the payout out.', 'It has brought new units.'),
        err((reinvested(1, pay, start) * end) / start * 100 - 100, 'Bought the new units at the NAV of the start.', `They cost ${paise(middle)} each.`),
        err(((units + more) * middle) / (units * start) * 100 - 100, 'Valued the units at the NAV of the payout.', 'At the end of the year the NAV of that day counts.'),
        err(unitReturn(start, end, 2 * pay), 'Counted the payout twice.', 'It is in the new units already.'),
      ], 2),
    };
  },
  check(q) {
    const units = grab(q, /held (\d+) units/);
    const [a, p, m, b] = amounts(q) as [number, number, number, number];
    return ((units + roundTo((units * p) / m, 3)) * b * 100) / (units * a) - 100;
  },
});

const bonus = figures({
  id: 'V25.worth-of-a-holding-after-two-bonus-issues',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const units = rng.int(2, 20) * 1200;
    const [a, b] = rng.pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [5, 4], [3, 2]] as const);
    const [c, d] = rng.pick([[1, 2], [1, 3], [1, 4], [1, 5], [2, 5]] as const);
    const nav = rng.int(120, 480) / 10;
    const one = withBonus(units, a, b);
    const two = withBonus(one, c, d);
    if (!Number.isInteger(one) || !Number.isInteger(two) || !Number.isInteger(roundTo(two * nav, 6)) || (a === c && b === d)) return null;
    return {
      text: `${pickHolder(rng)} bought ${unitsText(units)} units in the bonus option of ${pickFund(rng)}. After some years the scheme gave bonus units in the ratio ${a}:${b}, and later again in the ratio ${c}:${d}. The NAV of this option is now ${paise(nav)}. What is the holding worth?`,
      conventions: [`A bonus of ${a}:${b} means ${a} new for every ${b} held.`],
      hints: ['The second bonus is given on all units held by then.'],
      working: [
        { title: 'After the first bonus', text: `${unitsText(units)} + ${unitsText(units)} × ${a}/${b} = ${unitsText(one)}` },
        { title: 'After the second', text: `${unitsText(one)} + ${unitsText(one)} × ${c}/${d} = ${unitsText(two)}` },
        { title: 'Worth', text: `${unitsText(two)} × ${dec(nav)} = ${rupees(two * nav)}` },
      ],
      explanation: 'On the day of a bonus nobody gets richer: there are more units, and the NAV falls in the same measure. What counts is number × NAV.',
      answer: roundTo(two * nav, 0),
      errors: keyed(rng, [
        err(units * (1 + a / b + c / d) * nav, 'Took both bonuses on the units of the first day.', 'The second bonus is also given on the units of the first one.'),
        err(units * (1 + a / b) * (1 + c / (c + d)) * nav, 'Read the second ratio as parts of a whole.', `For every ${d} units held, ${c} ${c === 1 ? 'comes' : 'come'} on top.`),
        err(one * nav, 'Left out the second bonus.', 'The number of units has grown twice.'),
        err(units * nav, 'Counted the units of the first day only.', 'Bonus units belong to the holding.'),
        err(((one * (a + b)) / b) * nav, 'Used the first ratio for both bonuses.', `The second one is ${c}:${d}.`),
        err(one * (1 + d / c) * nav, 'Turned the second ratio round.', `It gives ${c} new for every ${d} held.`),
      ], 2),
    };
  },
  check(q) {
    const [a, b, c, d] = [...q.prompt.text.matchAll(/ratio (\d):(\d)/g)].flatMap((m) => [Number(m[1]), Number(m[2])]) as [number, number, number, number];
    return (grab(q, /bought ([\d,]+) units/) * (a + b) * (c + d) * (amounts(q)[0] as number)) / (b * d);
  },
});

const invested = figures({
  id: 'V25.money-invested-when-the-records-are-lost',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  tries: 200,
  build(rng) {
    const start = rng.int(20, 80) / 2;
    const g = rng.pick([5, 10, 12, 15, 20, 25]);
    const end = roundTo(start * (1 + g / 100), 4);
    const pay = rng.int(4, 24) / 4;
    const units = rng.int(4, 60) * 500;
    const last = units * (1 + pay / end);
    if (Math.abs(last - Math.round(last)) > 1e-9 || end * 100 !== Math.round(end * 100) || pay > 0.2 * end) return null;
    return {
      text: `At the end of a year ${pickHolder(rng)} has ${unitsText(last)} units of ${pickFund(rng)}. On this day the scheme paid out ${paise(pay)} for each unit, and the money went into new units at the NAV after the payout, ${paise(end)}. This NAV is ${g}% higher than the NAV a year ago, when all other units were bought. How much money was invested a year ago?`,
      conventions: [NO_TAX],
      hints: ['How many new units did each old unit bring?', 'The rise is a part of the old NAV, not of the new one.'],
      working: [
        { title: 'Old units', text: `each brought ${dec(pay)} ÷ ${dec(end)} new ones. ${unitsText(last)} × ${dec(end)} ÷ (${dec(end)} + ${dec(pay)}) = ${unitsText(units)}` },
        { title: 'Old NAV', text: `${dec(end)} ÷ ${dec(1 + g / 100)} = ${paise(start)}` },
        { title: 'Money invested', text: `${unitsText(units)} × ${dec(start)} = ${rupees(units * start)}` },
      ],
      explanation: 'Work back in the order in which things happened: first take the new units away, then the rise of the NAV.',
      answer: units * start,
      errors: keyed(rng, [
        err(last * start, 'Counted the new units as bought a year ago.', `${unitsText(last - units)} of them came from the payout.`),
        err(units * end * (1 - g / 100), 'Took the rise off the NAV of today.', `The rise of ${g}% was on the old NAV. So divide.`),
        err(last * (1 - pay / end) * start, 'Took the new units as a part of all units.', 'They are a part of the old units. So divide by 1 + this part.'),
        err(units * end, 'Took the NAV of today for the price paid.', 'A year ago the NAV was lower.'),
        err(last * end, 'Gave the worth of today.', 'The question asks for the money put in a year ago.'),
      ], 2),
    };
  },
  check(q) {
    const [pay, end] = amounts(q) as [number, number];
    // The worth of today, brought back by the rise of the NAV and by the growth in units.
    return (grab(q, /has ([\d,]+) units/) * end) / ((1 + (percents(q)[0] as number) / 100) * (1 + pay / end));
  },
});

const lastNav = figures({
  id: 'V25.final-nav-from-units-and-yields',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const units = rng.int(2, 12) * 1000;
    const pct = rng.pick([10, 15, 20, 25]);
    const mid = rng.int(24, 60) / 2;
    const years = rng.pick([2, 2.5, 3]);
    const y = rng.int(12, 40);
    const pay = pct / 10;
    const all = roundTo(reinvested(units, pay, mid), 3);
    const worth = units * 10 * (1 + (y * years) / 100);
    const answer = worth / all;
    if (answer < mid * 0.95 || answer > mid * 2.2) return null;
    return {
      text: `${pickHolder(rng)} got ${unitsText(units)} units of a new scheme at the face value of ₹ 10 each. Later the scheme paid out ${pct}% when the NAV after the payout was ${paise(mid)}, and the money went into new units at this NAV. After ${years} years in all, every unit was redeemed. The annualised yield over the whole time was ${y}%. At which NAV were the units redeemed?`,
      conventions: ['A payout in per cent is reckoned on the face value. The annualised yield is simple, on the money first invested. Round units to three decimal places.'],
      hints: ['How many units are there in the end?', 'What did the first money grow to?'],
      working: [
        { title: 'Units', text: `${unitsText(units)} + ${unitsText(units)} × ${dec(pay)} ÷ ${dec(mid)} = ${unitsText(all)}` },
        { title: 'Money received', text: `${rupees(units * 10)} × (1 + ${y}% × ${years}) = ${rupees(worth)}` },
        { title: 'NAV', text: `${rupees(worth)} ÷ ${unitsText(all)} = ${paise(answer)}` },
      ],
      explanation: 'The yield speaks of the whole holding, new units included. So divide the final sum by all units.',
      answer,
      errors: keyed(rng, [
        err(worth / units, 'Forgot the new units.', `There are ${unitsText(all)} units in the end.`),
        err((units * 10 * (1 + y / 100)) / all, 'Took the yield of one year only.', `It ran for ${years} years.`),
        err((units * 10 * ((1 + y / 100) ** years)) / all, 'Compounded the yield.', 'The question says that it is simple.'),
        err(worth / reinvested(units, (pct / 100) * mid, mid), 'Took the payout on the NAV.', 'A payout in per cent is reckoned on the face value.'),
        err((units * 10 * (y / 100) * years) / all, 'Left out the money first invested.', 'On redemption the holder gets money back as well as gains.'),
      ], 2),
    };
  },
  check(q) {
    const units = grab(q, /got ([\d,]+) units/);
    const [pct, y] = percents(q) as [number, number];
    const all = roundTo(units + (units * pct) / 10 / (amounts(q)[1] as number), 3);
    return (units * (10 + (y * grab(q, /After ([\d.]+) years/)) / 10)) / all;
  },
});

// ---------------------------------------------------------------- c6

const ratio = figures({
  id: 'V25.expense-ratio-on-average-assets',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [open, close] = [rng.int(80, 400), rng.int(90, 480)];
    const parts = [rng.int(60, 260), rng.int(20, 120), rng.int(10, 60)];
    const all = sumOf(parts) / 100;
    const answer = expenseRatio(all, open, close);
    if (Math.abs(open - close) < 0.12 * open || answer < 0.5 || answer > 2.3) return null;
    return {
      text: `${pickFund(rng)} had net assets of ₹ ${open} crore at the start of the year and of ₹ ${close} crore at its end. The table shows what was charged to the scheme. What is its expense ratio?`,
      tables: [{ head: ['Expense', '₹ lakh'], rows: [['Management fee', String(at(parts, 0))], ['Registrar, custodian and audit', String(at(parts, 1))], ['Distribution', String(at(parts, 2))]] }],
      conventions: ['Take the average of opening and closing net assets as the base. ₹ 1 crore is ₹ 100 lakh.'],
      hints: ['Add up the expenses, and bring both figures to crore.'],
      working: [
        { title: 'Expenses', text: `${parts.join(' + ')} = ₹ ${sumOf(parts)} lakh = ₹ ${dec(all)} crore` },
        { title: 'Average assets', text: `(${open} + ${close}) ÷ 2 = ₹ ${dec((open + close) / 2, 1)} crore` },
        { title: 'Ratio', text: `${dec(all)} ÷ ${dec((open + close) / 2, 1)} = ${p2(answer)}` },
      ],
      explanation: 'The expenses came up all through the year, so they are set against an average. A real scheme uses the average of its daily net assets.',
      answer,
      errors: keyed(rng, [
        err((all / close) * 100, 'Took the closing assets as the base.', 'The question asks for the average.'),
        err((all / open) * 100, 'Took the opening assets as the base.', 'The question asks for the average.'),
        err((all / (open + close)) * 100, 'Forgot to halve the sum of both figures.', 'An average of two figures is half of their sum.'),
        err(((all + at(parts, 0) / 100) / (open + close)) * 200, 'Added the management fee on top of the total.', 'It is a part of the total already.'),
        err((at(parts, 0) / (open + close)) * 2, 'Took the management fee only.', 'All that is charged to the scheme counts.'),
      ], 2),
    };
  },
  check(q) {
    const cost = inRow(q, 'Management fee') + inRow(q, /^Registrar/) + inRow(q, 'Distribution');
    return (2 * cost) / (grab(q, /assets of ₹ (\d+) crore/) + grab(q, /of ₹ (\d+) crore at its end/));
  },
});

const needed = figures({
  id: 'V25.return-the-pool-must-earn',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [wish, initial, running] = [rng.int(12, 20), rng.int(4, 14) / 2, rng.int(10, 26) / 10];
    const answer = neededReturn(wish, initial, running);
    return {
      text: `${pickHolder(rng)} can earn ${wish}% a year with shares of the same risk. An investment pool offers to do the work. Of each ₹ 100 paid in, it keeps ${dec(initial, 1)}% for initial expenses and invests the rest. Every year it also spends ${dec(running, 1)}% of the money at work. What must the pool earn a year on the money at work, so that the income comes to ${wish}% of all that was paid in?`,
      conventions: ['The initial expenses are not made good; only the yearly income is compared.', 'Mutual funds in India may not charge initial expenses to investors.'],
      hints: [`Of ₹ 100 only ₹ ${dec(100 - initial, 1)} are at work. They have to bring ₹ ${wish} after expenses.`],
      working: [
        { title: 'After yearly expenses', text: `${wish} ÷ ${dec(100 - initial, 1)} = ${dec(wish / (1 - initial / 100), 3)}% of the money at work` },
        { title: 'Before them', text: `${dec(wish / (1 - initial / 100), 3)}% + ${dec(running, 1)}% = ${p2(answer)}` },
      ],
      explanation: `The pool has to beat the investor’s own hand by ${dec(answer - wish)} points a year only to be as good.`,
      answer,
      errors: keyed(rng, [
        err(wish + initial + running, 'Added up all rates.', 'The initial expenses lower the money at work. So divide by what is left.'),
        err((wish + running) / (1 - initial / 100), 'Divided the running expenses as well.', 'They are a part of the money at work already.'),
        err(wish / (1 - initial / 100), 'Left out the running expenses.', 'They are spent every year before the holder gets anything.'),
        err(wish * (1 - initial / 100) + running, 'Multiplied by the money at work.', 'Less money has to earn the same sum, so the rate must be higher.'),
        err(wish + running, 'Left out the initial expenses.', 'They never earn anything.'),
      ], 2),
    };
  },
  check(q) {
    const [wish, initial, running] = percents(q) as [number, number, number];
    const work = 100 - initial;
    return ((wish + (work * running) / 100) / work) * 100;
  },
});

const gross = figures({
  id: 'V25.earned-before-expenses',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const start = rng.int(20, 90);
    const end = roundTo(start * (1 + rng.int(6, 34) / 100), 2);
    const pay = rng.int(0, 12) / 4;
    const e = rng.pick([1.2, 1.5, 1.6, 1.8, 2, 2.1]);
    const spent = ((start + end) / 2) * (e / 100);
    const answer = ((end - start + pay + spent) / start) * 100;
    const net = unitReturn(start, end, pay);
    if (pay === 0) return null;
    return {
      text: `In one year the NAV of ${pickFund(rng)} rose from ${paise(start)} to ${paise(end)}. At the end of the year ${paise(pay)} had been paid out for each unit. The expense ratio is ${dec(e, 1)}% of average net assets. What did the portfolio earn in this year **before** expenses, on the NAV at the start?`,
      conventions: ['Take the average of opening and closing NAV for the average net assets of a unit. The number of units did not change.'],
      hints: ['The NAV already bears the expenses. Add them back.', 'Expenses of one unit = expense ratio × average NAV.'],
      working: [
        { title: 'Expenses of a unit', text: `(${dec(start)} + ${dec(end)}) ÷ 2 × ${dec(e, 1)}% = ${paise(spent)}` },
        { title: 'Before expenses', text: `(${dec(end)} − ${dec(start)} + ${dec(pay)} + ${dec(spent)}) ÷ ${dec(start)} = ${p2(answer)}` },
      ],
      explanation: `The holder saw ${p2(net)}. The gap is what the scheme cost.`,
      answer,
      errors: keyed(rng, [
        err(net, 'Gave the return after expenses.', 'The NAV is published after all expenses.'),
        err(net - (spent / start) * 100, 'Took the expenses off once more.', 'They are in the NAV already, so they have to be added back.'),
        err(((end - start + spent) / start) * 100, 'Left the payout out.', 'The portfolio has earned this money as well.'),
        err(((end - start + pay + spent) / end) * 100, 'Divided by the closing NAV.', 'The question asks for the return on the NAV at the start.'),
        err(((end - start + pay + spent * 2) / start) * 100, 'Forgot to halve the sum of both NAVs.', 'An average of two figures is half of their sum.'),
      ], 3),
    };
  },
  check(q) {
    const [a, b, d] = amounts(q) as [number, number, number];
    return ((b + d) / a - 1) * 100 + ((percents(q)[0] as number) * (1 + b / a)) / 2;
  },
});

// ---------------------------------------------------------------- c7

const byTime = figures({
  id: 'V25.time-weighted-return-of-a-holding',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const n = rng.pick([2, 3]);
    let now = rng.int(5, 20) * 10_000;
    const first = now;
    const stages: { start: number; end: number }[] = [];
    const flows: number[] = [];
    for (let i = 0; i < n; i++) {
      const end = Math.round((now * rng.int(-10, 35)) / 100 / 1000) * 1000 + now;
      stages.push({ start: now, end });
      const flow = i === n - 1 ? 0 : rng.pick([-3, -2, 2, 3, 4, 6]) * 10_000;
      flows.push(flow);
      now = end + flow;
      if (now < 20_000) return null;
    }
    const answer = timeWeighted(stages);
    const last = at(stages, n - 1).end;
    const f = stages.map((s) => s.end / s.start);
    if (answer < 3) return null;
    return {
      text: `The table shows the worth of a holding in ${pickFund(rng)} at the end of each year and the money that ${pickHolder(rng)} put in or took out just after that. At the start ${rupees(first)} was invested. What is the time weighted return for one year?`,
      tables: [{ head: ['End of year', 'Worth before the money moved (₹)', 'Put in (+) or taken out (−)'], rows: stages.map((s, i) => [String(i + 1), s.end.toLocaleString('en-IN'), at(flows, i) === 0 ? 'none' : `${at(flows, i) > 0 ? '+' : '−'}${Math.abs(at(flows, i)).toLocaleString('en-IN')}`]) }],
      conventions: ['Link the growth of the years as a compound (geometric) average.'],
      hints: ['For each year: worth at its end ÷ worth at its start, after the money has moved.', `Multiply the factors and take the ${n === 2 ? 'square' : 'cube'} root.`],
      working: [
        { title: 'Growth factors', text: stages.map((s) => `${s.end.toLocaleString('en-IN')} ÷ ${s.start.toLocaleString('en-IN')} = ${dec(s.end / s.start, 4)}`).join('; ') },
        { title: 'Per year', text: `(${f.map((x) => dec(x, 4)).join(' × ')})^(1/${n}) − 1 = ${p2(answer)}` },
      ],
      explanation: 'This is what one rupee earned that stayed all the time. Money that came or went does not count, so it shows the work of the fund and not the luck of the holder.',
      answer,
      errors: keyed(rng, [
        err((Math.pow(last / first, 1 / n) - 1) * 100, 'Compared the first and the last worth only.', 'Money put in or taken out has changed the worth as well.'),
        err((sumOf(f) / n - 1) * 100, 'Took the plain average of the yearly returns.', 'Growth builds on growth, so the factors have to be multiplied.'),
        err(((last - first - sumOf(flows)) / first / n) * 100, 'Spread the gain in rupees over the years.', 'This gain also comes from money that was put in later.'),
        err((f.reduce((a, b) => a * b, 1) - 1) * 100, 'Gave the return of all years together.', `The question asks for one year. Take the ${n === 2 ? 'square' : 'cube'} root.`),
        err(rupeeWeighted([-first, ...flows.map((x, i) => (i === n - 1 ? last : -x))]), 'Gave the rupee weighted return.', 'It depends on when the money was put in or taken out.'),
      ], 2),
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const num = (s: string | undefined) => (s === 'none' ? 0 : Number((s ?? '').replace(/[,+]/g, '').replace('−', '-')));
    let [start, logs] = [amounts(q)[0] as number, 0];
    for (const r of rows) { logs += Math.log(num(r[1]) / start); start = num(r[1]) + num(r[2]); }
    return (Math.exp(logs / rows.length) - 1) * 100;
  },
});

const byMoney = figures({
  id: 'V25.rupee-weighted-return-of-two-years',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  tries: 120,
  build(rng) {
    const r = rng.pick([5, 8, 10, 12, 15, 20, 25]);
    const first = rng.int(4, 20) * 10_000;
    const later = rng.pick([1, 2, 3, -0.5, -0.4]) * first;
    const end = first * (1 + r / 100) ** 2 + later * (1 + r / 100);
    const g1 = r + rng.pick([-14, -10, -6, 6, 10, 15, 20]);
    const mid = first * (1 + g1 / 100);
    const time = timeWeighted([{ start: first, end: mid }, { start: mid + later, end }]);
    if (!Number.isInteger(roundTo(end, 6)) || g1 === 0 || Math.abs(time - r) < 0.3) return null;
    const simple = ((end - first - later) / (first + Math.max(later, 0)) / 2) * 100;
    return {
      text: `${pickHolder(rng)} put ${rupees(first)} into ${pickFund(rng)}. After one year the units were worth ${rupees(mid)}, and just then ${rupees(Math.abs(later))} ${later > 0 ? 'more was put in' : 'was taken out'}. After two years all units were redeemed for ${rupees(end)}. What is the rupee weighted return for one year?`,
      hints: ['Which rate makes the money that went in grow to the money that came out?', `Solve ${rupees(first)} × (1 + r)² ${later > 0 ? '+' : '−'} ${rupees(Math.abs(later))} × (1 + r) = ${rupees(end)}, or try the options.`],
      working: [
        { title: 'Equation', text: `${rupees(first)} × (1 + r)² ${later > 0 ? '+' : '−'} ${rupees(Math.abs(later))} × (1 + r) = ${rupees(end)}` },
        { title: 'Test r', text: `${rupees(first)} × ${dec((1 + r / 100) ** 2, 4)} ${later > 0 ? '+' : '−'} ${rupees(Math.abs(later))} × ${dec(1 + r / 100)} = ${rupees(end)}, so r = ${p2(r)}` },
      ],
      explanation: `The worth after one year is not needed here. It is needed for the time weighted return, which is ${signedPct(time)}. The two differ because the money at work was not the same in both years.`,
      answer: r,
      errors: keyed(rng, [
        err(time, 'Gave the time weighted return.', 'It treats both years alike. Here each rupee counts for the time it was invested.'),
        err(simple, 'Divided the gain by all the money and by two years.', later > 0 ? 'The money of the second payment was at work for one year only.' : 'The money that was taken out had been at work for one year.'),
        err((Math.sqrt(end / (first + later)) - 1) * 100, later > 0 ? 'Treated all the money as paid in on the first day.' : 'Took the withdrawal off the money of the first day.', later > 0 ? 'The second payment came a year later.' : 'This money left after a year. Until then it was at work.'),
        err((end / (mid + later) - 1) * 100, 'Gave the return of the second year.', 'Both years count.'),
        err(g1, 'Gave the return of the first year.', 'Both years count.'),
      ], 2),
    };
  },
  check(q) {
    const [a, , b, c] = amounts(q) as [number, number, number, number];
    const x = q.prompt.text.includes('more was put in') ? b : -b;
    return ((-x + Math.sqrt(x * x + 4 * a * c)) / (2 * a) - 1) * 100;
  },
});

export const returnTemplates: Template[] = [yearly, daysHeld, navBehind, gapReturn, best, put, bonus, invested, lastNav, ratio, needed, gross, byTime, byMoney].map((t) => twoMarks(t as Template));
