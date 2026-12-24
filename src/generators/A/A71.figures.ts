/** A71 figure templates: reserve and deposit, redemption, purchase in the market, own debentures, conversion and the sinking fund. Each `check` works from the printed question. */
import type { McqQuestion } from '@/content/types';
import { debentureInterest, marketPurchase, redemptionDeposit, redemptionReserve, sinkingFund } from '@/engine/accounting/debentures';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, count, err, figureTemplate, grab, percents, rupees } from '../C/costing.shared';
import { HALF_YEARS, NO_TAX, RULES, TO_CAPITAL_RESERVE, monthsAt, pickBuy, pickCompany, pickRate, twoMarks, whole } from './A71.shared';

const L = 1_00_000;
const a = (q: McqQuestion, i: number) => amounts(q)[i] ?? NaN;
const p = (q: McqQuestion, i: number) => percents(q)[i] ?? NaN;
const UNLISTED = ['an unlisted company that makes tiles', 'an unlisted company that runs hotels', 'an unlisted company that makes glass', 'an unlisted company that runs cold stores'] as const;

// ---------------------------------------------------------------- c1: Debenture Redemption Reserve

const reserve = figureTemplate({
  id: 'A71.reserve-that-must-be-held',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const nominal = L * rng.int(10, 60);
    const back = rng.pick([4, 5, 8, 10]);
    const answer = redemptionReserve(nominal);
    return {
      text: `${pickCompany(rng)}, ${rng.pick(UNLISTED)}, has debentures of ${rupees(nominal)} outstanding. They are redeemable at a premium of ${back}%. What Debenture Redemption Reserve must it hold for them?`,
      conventions: [RULES],
      hints: ['The Rules give a percentage of the value of outstanding debentures.'],
      working: [{ title: 'Reserve', text: `${rupees(nominal)} × 10% = ${rupees(answer)}` }],
      explanation: 'An unlisted company of this kind sets aside profits of 10% of its outstanding debentures. The premium on redemption is not a part of this value.',
      answer,
      errors: [
        err(redemptionDeposit(nominal), 'Used the percentage of the deposit.', 'The 15% is for the deposit or investment, and only on debentures that mature soon.', true),
        err(nominal / 4, 'Used 25%, a rate from before August 2019.', 'The Rules now ask for 10%.'),
        err((nominal * (100 + back)) / 1000, 'Worked on the money payable on redemption.', 'The percentage is taken of the outstanding debentures.'),
        err(nominal / 20, 'Used 5%.', 'The Rules ask for 10%.'),
        err((nominal * back) / 100, 'Took the premium on redemption for the reserve.', 'The premium is a sum owed to the holders. The reserve is kept out of profits.'),
      ].filter((e) => e.value !== answer),
    };
  },
  check: (q) => a(q, 0) / 10,
});

const transfer = figureTemplate({
  id: 'A71.transfer-still-needed-to-the-reserve',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const nominal = L * rng.int(20, 80);
    const need = redemptionReserve(nominal);
    const has = 10_000 * Math.round((need * (0.15 + 0.5 * rng.next())) / 10_000);
    const answer = need - has;
    const general = 10_000 * rng.int(20, 90);
    if (answer <= 0 || answer === has) return null;
    return {
      text: `${pickCompany(rng)}, ${rng.pick(UNLISTED)}, has debentures of ${rupees(nominal)} outstanding. Its Debenture Redemption Reserve stands at ${rupees(has)}, and its General Reserve at ${rupees(general)}. How much must still be transferred out of profits to Debenture Redemption Reserve before the debentures are redeemed?`,
      conventions: [RULES],
      hints: ['Compare what is needed with what is there.'],
      working: [
        { title: 'Needed', text: `${rupees(nominal)} × 10% = ${rupees(need)}` },
        { title: 'Transfer', text: `${rupees(need)} − ${rupees(has)} = ${rupees(answer)}` },
      ],
      explanation: 'The reserve must reach 10% of the outstanding debentures. A General Reserve does not take its place.',
      answer,
      errors: [
        err(need, 'Forgot the reserve that exists.', 'Only the part that is missing is transferred.', true),
        err(redemptionDeposit(nominal) - has, 'Used 15%.', 'That percentage is for the deposit or investment.'),
        err(nominal / 4 - has, 'Used 25%, a rate from before August 2019.', 'The Rules now ask for 10%.'),
        err(has, 'Gave the reserve that exists.', 'The question asks for what is missing.'),
        err(need / 2 - has, 'Used 5%.', 'The Rules ask for 10%.'),
        err((nominal - has) / 10, 'Took 10% of the debentures less the reserve.', 'The 10% is worked on the outstanding debentures. The reserve is then deducted.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => a(q, 0) * 0.1 - a(q, 1),
});

// ---------------------------------------------------------------- c2: deposit or investment

const deposit = figureTemplate({
  id: 'A71.least-deposit-before-30-april',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const parts = rng.pick([4, 5]);
    const each = L * rng.int(4, 20);
    const nominal = parts * each;
    const answer = redemptionDeposit(each);
    return {
      text: `${pickCompany(rng)}, ${rng.pick(UNLISTED)}, has debentures of ${rupees(nominal)}. Of these, ${rupees(each)} fall due for redemption on 31 December 2026. What sum, at the least, must it have deposited or invested by 30 April 2026?`,
      conventions: [RULES],
      hints: ['Which debentures mature in the year to 31 March 2027?'],
      working: [{ title: 'Deposit', text: `${rupees(each)} × 15% = ${rupees(answer)}` }],
      explanation: 'The deposit makes sure that some money is at hand. It is at least 15% of the debentures that mature in the year up to the next 31 March.',
      answer,
      errors: [
        err(redemptionReserve(each), 'Used the percentage of the reserve.', 'The 10% is for Debenture Redemption Reserve. The deposit is 15%.', true),
        err(redemptionDeposit(nominal), 'Took all the debentures.', 'Only those that mature in the year to 31 March 2027 count.'),
        err(redemptionReserve(nominal), 'Gave the Debenture Redemption Reserve.', 'The question is about the deposit or investment.'),
        err(redemptionDeposit(nominal - each), 'Took the debentures that mature later.', 'The deposit is for those that mature first.'),
        err((answer * 9) / 12, 'Lowered the sum for the months up to 31 December.', 'The whole sum is due by 30 April, whatever the month of redemption.'),
        err(redemptionDeposit(redemptionReserve(nominal)), 'Took 15% of the reserve.', 'The 15% is worked on the debentures that mature.'),
      ].filter((e) => whole(e.value) && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => a(q, 1) * 0.15,
});

const otherFunds = figureTemplate({
  id: 'A71.money-needed-beside-the-deposit',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const nominal = L * rng.int(10, 40);
    const back = rng.pick([2, 4, 5, 10]);
    const i = rng.pick([6, 8]);
    const m = rng.pick([3, 6, 9]);
    const day = { 3: '31 July', 6: '31 October', 9: '31 January' }[m];
    const put = redemptionDeposit(nominal);
    const got = debentureInterest(put, i, m);
    const pay = (nominal * (100 + back)) / 100;
    const answer = pay - put - got;
    if (!whole(got)) return null;
    return {
      text: `${pickCompany(rng)}, ${rng.pick(UNLISTED)}, must redeem all its debentures of ${rupees(nominal)} on ${day} at a premium of ${back}%. On 30 April before that day it put the least sum that the Rules allow into a fixed deposit at ${i}% a year. On the day of redemption it closes the deposit and receives the interest with it. How much more money does the redemption need?`,
      conventions: [RULES, 'Ignore tax. Interest on the deposit is simple interest for whole months.'],
      hints: ['Three steps: what is payable, what was deposited, and what the deposit has earned.'],
      working: [
        { title: 'Payable', text: `${rupees(nominal)} + ${back}% = ${rupees(pay)}` },
        { title: 'Deposit', text: `${rupees(nominal)} × 15% = ${rupees(put)}, with interest for ${m} months of ${rupees(got)}` },
        { title: 'Still needed', text: `${rupees(pay)} − ${rupees(put + got)} = ${rupees(answer)}` },
      ],
      explanation: 'The deposit covers only a small part. The rest must come from the bank balance, new money or the sale of investments.',
      answer,
      errors: [
        err(nominal - put - got, 'Left out the premium on redemption.', 'The holders receive it with the face value.', true),
        err(pay - put, 'Left out the interest on the deposit.', 'It is received when the deposit is closed.'),
        err(pay - redemptionReserve(nominal), 'Took the reserve for money in the bank.', 'Debenture Redemption Reserve is a part of profits kept back. The money lies in the deposit, which is 15%.'),
        err(pay - put - (put * i) / 100, 'Took a full year’s interest.', `The deposit ran for ${m} months.`),
        err(pay - put + got, 'Added the interest to the need.', 'It is money received, so it lowers the need.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const m = { July: 3, October: 6, January: 9 }[/on 31 (\w+) at/.exec(q.prompt.text)?.[1] ?? ''] ?? NaN;
    const n = a(q, 0);
    return n * (1 + p(q, 0) / 100) - 0.15 * n * (1 + (p(q, 1) * m) / 1200);
  },
});

// ---------------------------------------------------------------- c3: lump sum and drawings

const lump = figureTemplate({
  id: 'A71.paid-to-holders-on-redemption',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.step(3000, 20_000, 500);
    const back = rng.pick([3, 4, 5, 6, 8, 10]);
    const now = rng.pick([-5, -4, 10, 12]);
    const face = n * 100;
    const answer = (face * (100 + back)) / 100;
    return {
      text: `${pickCompany(rng)} issued ${count(n)} ${pickRate(rng)}% Debentures of ₹ 100 each at a ${now < 0 ? 'discount' : 'premium'} of ${Math.abs(now)}%. All are now redeemed in one sum at a premium of ${back}%. Interest has been paid already. How much do the holders receive?`,
      hints: ['Which price matters today: the one of the issue or the one of the redemption?'],
      working: [
        { title: 'Face value', text: `${count(n)} × ₹ 100 = ${rupees(face)}` },
        { title: 'Premium', text: `${rupees(face)} × ${back}% = ${rupees(answer - face)}` },
        { title: 'Paid', text: rupees(answer) },
      ],
      explanation: 'The holders get the face value and the premium that the terms of issue promise. What they paid long ago no longer matters.',
      answer,
      errors: [
        err(face, 'Left out the premium on redemption.', 'It was promised in the terms of issue.', true),
        err((face * (100 + now)) / 100, 'Gave the money received on the issue.', 'The terms of redemption are different.'),
        err((face * (100 + now + back)) / 100, 'Added the premium on redemption to the issue price.', 'It is added to the face value.'),
        err((face * (100 - back)) / 100, 'Deducted the premium.', 'A premium on redemption is paid on top of the face value.'),
      ],
    };
  },
  check: (q) => grab(q, /issued ([\d,]+) /) * (100 + grab(q, /one sum at a premium of (\d+)%/)),
});

const drawing = figureTemplate({
  id: 'A71.money-paid-on-the-day-of-a-drawing',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const parts = rng.pick([4, 5, 6]);
    const each = L * rng.int(2, 10);
    const nominal = parts * each;
    const back = rng.pick([2, 4, 5]);
    const rate = pickRate(rng);
    const which = rng.pick([2, 3]);
    const left = nominal - (which - 1) * each;
    const interest = debentureInterest(left, rate, 6);
    const drawn = (each * (100 + back)) / 100;
    if (!whole(interest)) return null;
    return {
      text: `${pickCompany(rng)} issued ${rate}% Debentures of ${rupees(nominal)}, redeemable by ${parts} equal yearly drawings at a premium of ${back}%. Drawings take place each year on 31 March, when interest for six months is due as well. How much does the company pay to the holders on the day of the ${which === 2 ? 'second' : 'third'} drawing?`,
      conventions: [NO_TAX],
      hints: ['Interest is due on all debentures that were outstanding up to that day.'],
      working: [
        { title: 'Outstanding before the drawing', text: `${rupees(nominal)} − ${rupees((which - 1) * each)} = ${rupees(left)}` },
        { title: 'Interest', text: `${rupees(left)} × ${rate}% × 6/12 = ${rupees(interest)}` },
        { title: 'Drawn', text: `${rupees(each)} + ${back}% = ${rupees(drawn)}` },
        { title: 'Paid', text: rupees(interest + drawn) },
      ],
      explanation: 'The debentures drawn today have earned interest up to today. They drop out only for the next half-year.',
      answer: interest + drawn,
      errors: [
        err(drawn + debentureInterest(left - each, rate, 6), 'Took interest only on the debentures that remain.', 'Those drawn today were outstanding for the whole half-year.', true),
        err(drawn + debentureInterest(nominal, rate, 6), 'Took interest on the whole issue.', 'Earlier drawings have reduced the debt.'),
        err(drawn + 2 * interest, 'Took interest for a full year.', 'Six months are due on that day.'),
        err(each + interest, 'Left out the premium.', 'The drawn debentures are repaid at a premium.'),
        err(drawn, 'Left out the interest.', 'It falls due on the same day.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const parts = grab(q, /by (\d) equal/);
    const gone = q.prompt.text.includes('second drawing') ? 1 : 2;
    const n = a(q, 0);
    return (n / parts) * (1 + grab(q, /premium of (\d+)%/) / 100) + (n * (1 - gone / parts) * p(q, 0)) / 200;
  },
});

// ---------------------------------------------------------------- c4: purchase in the open market

const paidEx = figureTemplate({
  id: 'A71.money-paid-at-an-ex-interest-price',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.step(500, 6000, 100);
    const rate = pickRate(rng);
    const price = rng.pick([92, 94, 95, 96, 97, 98]);
    const [day, m] = pickBuy(rng);
    const x = marketPurchase({ nominal: n * 100, price, quoted: 'ex-interest', rate, months: m });
    if (!whole(x.interest)) return null;
    return {
      text: `On ${day}, ${pickCompany(rng)} buys ${count(n)} of its own ${rate}% Debentures of ₹ 100 each in the market at ₹ ${price} ex-interest. How much does it pay in all?`,
      conventions: [HALF_YEARS, 'Ignore brokerage and tax.'],
      hints: ['Does an ex-interest price contain the interest since the last interest date?'],
      working: [
        { title: 'Price', text: `${count(n)} × ₹ ${price} = ${rupees(x.cost)}` },
        { title: `Interest for ${m} months`, text: `${rupees(n * 100)} × ${rate}% × ${m}/12 = ${rupees(x.interest)}` },
        { title: 'Paid', text: rupees(x.paid) },
      ],
      explanation: 'The seller has earned the interest of the months since the last interest date. An ex-interest price leaves it out, so it is paid on top.',
      answer: x.paid,
      errors: [
        err(x.cost, 'Took the price for all that is paid.', 'The price is ex-interest, so the interest earned by the seller comes on top.', true),
        err(x.cost - x.interest, 'Deducted the interest.', 'It would be contained in a cum-interest price. Here it is added.'),
        err(x.cost + debentureInterest(n * 100, rate, 6), 'Added a full half-year of interest.', `Only ${m} months have passed since the last interest date.`),
        err(n * 100 + x.interest, 'Used the face value.', `The price is ₹ ${price}.`),
      ],
    };
  },
  check: (q) => grab(q, /buys ([\d,]+) /) * (a(q, 1) + (p(q, 0) * monthsAt(q.prompt.text)) / 12),
});

const costCum = figureTemplate({
  id: 'A71.cost-of-debentures-at-a-cum-interest-price',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.step(500, 6000, 100);
    const rate = pickRate(rng);
    const price = rng.pick([95, 96, 97, 98, 99, 101]);
    const [day, m] = pickBuy(rng);
    const x = marketPurchase({ nominal: n * 100, price, quoted: 'cum-interest', rate, months: m });
    if (!whole(x.interest, x.cost)) return null;
    return {
      text: `On ${day}, ${pickCompany(rng)} buys ${count(n)} of its own ${rate}% Debentures of ₹ 100 each in the market at ₹ ${price} cum-interest, to keep them as an investment. With what amount is Own Debentures Account debited?`,
      conventions: [HALF_YEARS, 'Ignore brokerage and tax.'],
      hints: ['A part of the price is interest that the seller has earned.'],
      working: [
        { title: 'Paid', text: `${count(n)} × ₹ ${price} = ${rupees(x.paid)}` },
        { title: `Interest for ${m} months`, text: `${rupees(n * 100)} × ${rate}% × ${m}/12 = ${rupees(x.interest)}` },
        { title: 'Cost', text: `${rupees(x.paid)} − ${rupees(x.interest)} = ${rupees(x.cost)}` },
      ],
      explanation: 'The price contains interest of the past months. That part is a cost of borrowing. Only the rest is the cost of the debentures.',
      answer: x.cost,
      errors: [
        err(x.paid, 'Left the interest in the cost.', 'It is debited to Debenture Interest.', true),
        err(x.paid + x.interest, 'Added the interest.', 'A cum-interest price contains it already.'),
        err(n * 100, 'Debited the face value.', 'An investment is recorded at its cost.'),
        err(n * 100 - x.interest, 'Deducted the interest from the face value.', `Start from the price of ₹ ${price}.`),
        err(x.paid - debentureInterest(n * 100, rate, 6), 'Deducted a full half-year of interest.', `Only ${m} months have passed since the last interest date.`),
      ].filter((e) => Math.abs(e.value - x.cost) > 1),
    };
  },
  check: (q) => grab(q, /buys ([\d,]+) /) * (a(q, 1) - (p(q, 0) * monthsAt(q.prompt.text)) / 12),
});

const cancel = figureTemplate({
  id: 'A71.profit-on-cancellation',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.step(500, 6000, 100);
    const rate = pickRate(rng);
    const cum = rng.bool();
    const price = cum ? rng.pick([95, 96, 97, 98]) : rng.pick([90, 92, 93, 94]);
    const [day, m] = pickBuy(rng);
    const x = marketPurchase({ nominal: n * 100, price, quoted: cum ? 'cum-interest' : 'ex-interest', rate, months: m });
    if (!whole(x.interest, x.profit)) return null;
    const face = n * 100;
    return {
      text: `On ${day}, ${pickCompany(rng)} buys ${count(n)} of its own ${rate}% Debentures of ₹ 100 each at ₹ ${price} ${cum ? 'cum-interest' : 'ex-interest'} and cancels them at once. What is the profit on cancellation?`,
      conventions: [HALF_YEARS, 'Ignore brokerage and tax. The debentures were redeemable at par.', TO_CAPITAL_RESERVE],
      hints: ['Compare the face value with the cost of the debentures without interest.'],
      working: [
        { title: 'Cost', text: cum ? `${count(n)} × ₹ ${price} = ${rupees(n * price)}, less interest of ${rupees(x.interest)} = ${rupees(x.cost)}` : `${count(n)} × ₹ ${price} = ${rupees(x.cost)}. The interest of ${rupees(x.interest)} is paid on top.` },
        { title: 'Profit', text: `${rupees(face)} − ${rupees(x.cost)} = ${rupees(x.profit)}` },
      ],
      explanation: 'A debt of the face value ends for less than that. The interest of the past months is a cost of borrowing in either case, and does not touch this profit.',
      answer: x.profit,
      errors: [
        cum
          ? err(face - n * price, 'Took the interest for a part of the cost.', 'A cum-interest price contains the interest earned by the seller. It is charged to Debenture Interest.', true)
          : err(face - n * price - x.interest, 'Added the interest to the cost.', 'It is paid on top of an ex-interest price, but it is charged to Debenture Interest.', true),
        cum
          ? err(face - n * price - x.interest, 'Deducted the interest from the profit.', 'The price already contains it, so the cost is lower and the profit higher.')
          : err(face - n * price + x.interest, 'Deducted the interest from an ex-interest price.', 'An ex-interest price does not contain it.'),
        err(x.interest, 'Gave the interest.', 'That is a cost of borrowing and no profit.'),
        err(cum ? face - n * price + debentureInterest(face, rate, 6) : face - n * price + debentureInterest(face, rate, 6), 'Took a full half-year of interest off the price.', cum ? `Only ${m} months have passed since the last interest date.` : 'The price is ex-interest, so nothing is taken off.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - x.profit) > 1),
    };
  },
  check: (q) => grab(q, /buys ([\d,]+) /) * (100 - a(q, 1) + (q.prompt.text.includes('cum-interest') ? (p(q, 0) * monthsAt(q.prompt.text)) / 12 : 0)),
});

// ---------------------------------------------------------------- c5: own debentures as an investment

const outsiders = figureTemplate({
  id: 'A71.interest-cost-while-own-debentures-are-held',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const nominal = L * rng.int(10, 40);
    const own = 20_000 * rng.int(5, 20);
    const rate = pickRate(rng);
    const [day, m] = pickBuy(rng);
    const year = debentureInterest(nominal, rate, 12);
    // Months from the day of purchase to 31 March.
    const rest = { '31 May': 10, '30 June': 9, '31 July': 8, '30 November': 4, '31 December': 3, '31 January': 2 }[day] ?? NaN;
    const saved = debentureInterest(own, rate, rest);
    if (!whole(saved, year / 100) || own > nominal / 2) return null;
    return {
      text: `${pickCompany(rng)} had ${rate}% Debentures of ${rupees(nominal)} on 1 April. On ${day} it bought ${rupees(own)} of them (face value) in the market, and it still held them as an investment on 31 March. What is the interest cost of the year, after setting off Interest on Own Debentures?`,
      conventions: [HALF_YEARS, NO_TAX],
      hints: ['For how many months did the company owe interest to itself?'],
      working: [
        { title: 'Interest on all debentures', text: `${rupees(nominal)} × ${rate}% = ${rupees(year)}` },
        { title: 'Interest on own debentures', text: `${rupees(own)} × ${rate}% × ${rest}/12 = ${rupees(saved)}` },
        { title: 'Cost', text: `${rupees(year)} − ${rupees(saved)} = ${rupees(year - saved)}` },
      ],
      explanation: 'Up to the day of purchase the interest belonged to the sellers, who were paid for it. After that day the company owes it to itself.',
      answer: year - saved,
      errors: [
        err(year - debentureInterest(own, rate, 12), 'Set off a full year on the own debentures.', `The company has held them only since ${day}.`, true),
        err(year, 'Set nothing off.', 'Interest on debentures that the company itself holds is no cost.'),
        err(year - debentureInterest(own, rate, rest + m), 'Set off the interest since the last interest date.', 'The months before the purchase were paid to the sellers with the price.'),
        err(year - debentureInterest(own, rate, 12 - rest), 'Set off the months before the purchase.', 'In those months other people held the debentures.'),
        err(year + saved, 'Added the interest on own debentures.', 'It is an income that lowers the cost.'),
      ].filter((e) => whole(e.value) && Math.abs(e.value - (year - saved)) > 1),
    };
  },
  check: (q) => {
    const rest = { May: 10, June: 9, July: 8, November: 4, December: 3, January: 2 }[/On \d+ (\w+) it/.exec(q.prompt.text)?.[1] ?? ''] ?? NaN;
    return ((a(q, 0) * 12 - a(q, 1) * rest) * p(q, 0)) / 1200;
  },
});

const resale = figureTemplate({
  id: 'A71.profit-on-the-sale-of-own-debentures',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = rng.step(500, 5000, 100);
    const rate = pickRate(rng);
    const [day, m] = rng.pick([['31 May', 2], ['30 June', 3], ['31 July', 4]] as const);
    const buy = rng.pick([94, 95, 96, 97]);
    const sell = rng.pick([98, 99, 101, 102, 103]);
    const x = marketPurchase({ nominal: n * 100, price: buy, quoted: 'cum-interest', rate, months: m });
    const later = debentureInterest(n * 100, rate, 3);
    if (!whole(x.interest, x.cost, later)) return null;
    const answer = n * sell - x.cost;
    return {
      text: `On ${day}, ${pickCompany(rng)} bought ${count(n)} of its own ${rate}% Debentures of ₹ 100 each at ₹ ${buy} cum-interest, as an investment. On 31 December of the same year it sold them at ₹ ${sell} ex-interest. What is the profit on the sale?`,
      conventions: [HALF_YEARS, 'Ignore brokerage and tax.'],
      hints: ['Bring both prices to the same footing: without interest.'],
      working: [
        { title: 'Cost', text: `${count(n)} × ₹ ${buy} = ${rupees(x.paid)}, less interest for ${m} months of ${rupees(x.interest)} = ${rupees(x.cost)}` },
        { title: 'Sale', text: `${count(n)} × ₹ ${sell} = ${rupees(n * sell)}` },
        { title: 'Profit', text: rupees(answer) },
      ],
      explanation: 'The first price contains interest and the second does not. The interest of each period is recorded apart.',
      answer,
      errors: [
        err(n * (sell - buy), 'Compared the two prices as they stand.', 'The price paid contains interest, so it is not the cost of the debentures.', true),
        err(answer + later, 'Added the interest received on the sale.', 'It is paid on top of an ex-interest price and goes to interest.'),
        err(answer - later, 'Took interest out of the selling price.', 'An ex-interest price contains none.'),
        err(n * (sell - buy) - x.interest, 'Added the interest to the cost.', 'It is contained in the price paid, so it is taken out.'),
        err(n * 100 - x.cost, 'Took the profit that a cancellation would give.', 'The debentures were sold, so the selling price counts.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => grab(q, /bought ([\d,]+) /) * (a(q, 2) - a(q, 1) + (p(q, 0) * monthsAt(q.prompt.text)) / 12),
});

// ---------------------------------------------------------------- c6: conversion

const PRICES = [[10, 15], [10, 20], [10, 25], [10, 40], [100, 125], [100, 120]] as const;
const convert = figureTemplate({
  id: 'A71.shares-given-on-conversion',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const nominal = L * rng.int(3, 24);
    const back = rng.pick([5, 8, 10, 20]);
    const [face, premium] = rng.pick(PRICES.map(([f, x]) => [f, x - f] as const));
    const price = face + premium;
    const value = (nominal * (100 + back)) / 100;
    const answer = value / price;
    if (!whole(answer)) return null;
    return {
      text: `Debentures of ${rupees(nominal)} are redeemable at a premium of ${back}%. The holders accept equity shares of ₹ ${face} each at a premium of ₹ ${premium} for the whole sum due to them. How many shares does ${pickCompany(rng)} issue?`,
      hints: ['What is due to the holders, and what is one share worth to them?'],
      working: [
        { title: 'Due to the holders', text: `${rupees(nominal)} + ${back}% = ${rupees(value)}` },
        { title: 'Issue price', text: `₹ ${face} + ₹ ${premium} = ₹ ${price}` },
        { title: 'Shares', text: `${rupees(value)} ÷ ₹ ${price} = ${count(answer)}` },
      ],
      explanation: 'Conversion is a redemption in which shares take the place of money. The sum due is divided by the issue price.',
      answer,
      errors: [
        err(nominal / price, 'Left out the premium on redemption.', 'It is due to the holders like the face value.', true),
        err(value / face, 'Divided by the face value of a share.', 'Each share is issued with a premium and settles more.'),
        err(value / premium, 'Divided by the premium on a share.', 'A share settles its full issue price.'),
        err((nominal * (100 - back)) / 100 / price, 'Deducted the premium on redemption.', 'It is paid on top of the face value.'),
        err(nominal / face, 'Used the two face values.', 'Both prices have a premium.'),
      ].filter((e) => whole(e.value) && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => (a(q, 0) * (100 + p(q, 0))) / 100 / (a(q, 1) + a(q, 2)),
});

const mixed = figureTemplate({
  id: 'A71.money-needed-when-some-holders-convert',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const nominal = L * rng.int(8, 40);
    const back = rng.pick([4, 5, 10]);
    const x = rng.pick([30, 40, 50, 60]);
    const y = rng.pick([10, 20, 25].filter((k) => k !== 100 - x - k));
    const rest = 100 - x - y;
    const due = (nominal * (100 + back)) / 100;
    const answer = (due * rest) / 100;
    if (rest <= 0 || !whole(answer / 100)) return null;
    return {
      text: `${pickCompany(rng)} redeems its debentures of ${rupees(nominal)} at a premium of ${back}%. Holders of ${x}% of them choose equity shares, and holders of ${y}% choose new debentures. Both are issued for the full sum due to these holders. The others want money. How much money is needed?`,
      hints: ['Who is paid in money, and at which price?'],
      working: [
        { title: 'Paid in money', text: `100% − ${x}% − ${y}% = ${rest}%, or ${rupees((nominal * rest) / 100)}` },
        { title: 'With the premium', text: `${rupees((nominal * rest) / 100)} + ${back}% = ${rupees(answer)}` },
      ],
      explanation: 'Holders who convert are paid with new papers, for the premium as well. Money is needed only for the others.',
      answer,
      errors: [
        err((nominal * rest) / 100, 'Left out the premium.', 'Holders who take money get it as well.', true),
        err((due * (100 - x)) / 100, 'Took the new debentures for a payment in money.', 'They are issued in place of money.'),
        err((due * (100 - y)) / 100, 'Took the shares for a payment in money.', 'They are issued in place of money.'),
        err((nominal * rest) / 100 + (nominal * back) / 100, 'Paid the premium to all holders in money.', 'The others get it in shares or new debentures.'),
        err((due * x) / 100, 'Gave the value of the shares issued.', 'No money leaves the company for them.'),
        err((due * y) / 100, 'Gave the value of the new debentures.', 'No money leaves the company for them.'),
        err((nominal * rest * (100 - back)) / 10_000, 'Deducted the premium.', 'It is paid on top of the face value.'),
      ].filter((e) => whole(e.value) && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => (a(q, 0) * (100 + p(q, 0)) * (100 - p(q, 1) - p(q, 2))) / 10_000,
});

// ---------------------------------------------------------------- c7: sinking fund

const fund = figureTemplate({
  id: 'A71.sinking-fund-after-some-years',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = 10_000 * rng.int(8, 50);
    const rate = rng.pick([5, 6, 8, 10]);
    const years = rng.pick([2, 3, 3]);
    const rows = sinkingFund(c, rate, years);
    const answer = rows[years - 1]!.closing;
    return {
      text: `${pickCompany(rng)} sets aside ${rupees(c)} out of profits at the end of each year for a sinking fund. The sum is invested at once at ${rate}% a year, and so is the interest received at each year end. What is the balance of the fund at the end of the ${years === 2 ? 'second' : 'third'} year, after the transfer for that year?`,
      conventions: ['Interest is received once a year, on the last day.'],
      hints: ['The first sum is set aside at the end of the first year. When does it earn interest for the first time?'],
      working: rows.map((x, i) => ({ title: `Year ${i + 1}`, text: `${i === 0 ? '' : `${rupees(x.opening)} + interest of ${rupees(x.interest)} + `}${rupees(c)} = ${rupees(x.closing)}` })),
      explanation: 'The fund grows by the yearly sum and by interest on all that was invested at the beginning of the year.',
      answer,
      errors: [
        err(c * years, 'Left out the interest.', 'The interest is added to the fund and invested again.', true),
        err((answer * (100 + rate)) / 100, 'Gave interest to each sum from the start of its year.', 'Each sum is set aside at the end of a year and earns interest only from the next one.'),
        err(c * years + (c * rate * years) / 100, 'Took interest for each year on one sum only.', 'The investments grow, and interest is earned on all of them.'),
        err(rows[years - 2]!.closing, 'Gave the balance of the year before.', 'The transfer and the interest of the last year are missing.'),
        err(sinkingFund(c, rate, years + 1)[years]!.closing, 'Went one year too far.', `Only ${years} transfers have been made.`),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const k = 1 + p(q, 0) / 100;
    return a(q, 0) * (q.prompt.text.includes('second year') ? 1 + k : 1 + k + k * k);
  },
});

/** What ₹ 1 set aside at the end of each year grows to, as tables print it. */
const TABLE = [
  [3, 5, 3.1525],
  [3, 6, 3.1836],
  [3, 8, 3.2464],
  [3, 10, 3.31],
  [4, 5, 4.310125],
  [4, 10, 4.641],
] as const;

const yearlySum = figureTemplate({
  id: 'A71.yearly-sum-for-the-sinking-fund',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [years, rate, grows] = rng.pick(TABLE);
    const nominal = L * rng.int(4, 40);
    const [back, off] = [rng.pick([2, 4, 5, 10]), rng.pick([3, 6, 8])];
    const need = (nominal * (100 + back)) / 100;
    const answer = Math.round(need / grows);
    return {
      text: `${pickCompany(rng)} issues debentures of ${rupees(nominal)} at a discount of ${off}%. They are redeemable after ${years} years at a premium of ${back}%. A sinking fund is to provide the whole sum due to the holders, by equal amounts set aside at the end of each year and invested at ${rate}%. How much must be set aside each year?`,
      conventions: [`₹ 1 set aside at the end of each year grows to ₹ ${grows} in ${years} years at ${rate}%.`, 'Amounts in the options are rounded to the nearest rupee.'],
      hints: ['Find what the holders will be paid. The table figure tells you what each rupee a year will have become by then.'],
      working: [
        { title: 'Sum needed', text: `${rupees(nominal)} + ${back}% = ${rupees(need)}` },
        { title: 'Yearly sum', text: `${rupees(need)} ÷ ${grows} = ${rupees(answer)}` },
      ],
      explanation: 'The fund must reach the face value and the premium. Interest supplies a part of this, so the yearly sum is less than an equal part of the total.',
      answer,
      errors: [
        err(Math.round(nominal / grows), 'Left out the premium on redemption.', 'The holders are paid the premium too, and the fund is to provide the whole sum.', true),
        err(Math.round(need / years), 'Divided by the number of years.', 'The investments earn interest, so less has to be set aside.'),
        err(Math.round((nominal * (100 - off)) / 100 / grows), 'Worked on the money received on issue.', 'The fund is for what is paid at the end, not for what came in.'),
        err(Math.round((nominal * (100 + back + off)) / 100 / grows), 'Added the discount on issue to the sum needed.', 'The discount is a cost, but nobody is paid for it at the end.'),
      ],
    };
  },
  check: (q) => {
    const said = q.prompt.text;
    const n = (re: RegExp) => Number(re.exec(said)?.[1]);
    const k = 1 + n(/invested at (\d+)%/) / 100;
    const grown = n(/after (\d) years/) === 3 ? 1 + k + k * k : 1 + k + k * k + k ** 3;
    return (a(q, 0) * (100 + n(/premium of (\d+)%/))) / 100 / grown;
  },
});

const leftOver = figureTemplate({
  id: 'A71.sinking-fund-left-for-general-reserve',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const nominal = L * rng.int(6, 30);
    const back = rng.pick([4, 5, 10]);
    const premium = (nominal * back) / 100;
    const cost = 10_000 * Math.round((nominal * (0.72 + 0.1 * rng.next())) / 10_000);
    const rate = rng.pick([5, 6, 8]);
    const interest = (cost * rate) / 100;
    const c = 10_000 * Math.round((nominal * (0.16 + 0.1 * rng.next())) / 10_000);
    const gain = 2000 * rng.int(3, 20) * (rng.bool() ? 1 : -1);
    const answer = cost + interest + c + gain - premium;
    if (!whole(answer / 100) || answer < 50_000) return null;
    return {
      text: `${pickCompany(rng)} redeems debentures of ${rupees(nominal)} at a premium of ${back}% on the last day of the year. Its Sinking Fund stood at ${rupees(cost)} at the beginning of the year, all of it invested at ${rate}%. On the last day the interest is received and ${rupees(c)} is transferred from profits. The investments are sold for ${rupees(cost + gain)}. The premium is charged to the fund. What balance goes from the Sinking Fund to General Reserve?`,
      conventions: ['The premium payable on redemption was not recorded at the time of issue.', 'A profit or loss on the sale of the investments is transferred to the fund.'],
      hints: ['The fund is a reserve. Does repaying the face value reduce it?'],
      working: [
        { title: 'Fund with interest and transfer', text: `${rupees(cost)} + ${rupees(interest)} + ${rupees(c)} = ${rupees(cost + interest + c)}` },
        { title: gain > 0 ? 'Profit on sale' : 'Loss on sale', text: rupees(Math.abs(gain)) },
        { title: 'Premium on redemption', text: rupees(premium) },
        { title: 'To General Reserve', text: rupees(answer) },
      ],
      explanation: 'The repayment lowers the money in the bank and the debt. The fund stands for profits that were kept back, and these are free again once the debentures are gone.',
      answer,
      errors: [
        err(answer + premium, 'Forgot the premium.', 'It is a cost of the redemption and is charged to the fund here.', true),
        err(answer - 2 * gain, gain > 0 ? 'Deducted the profit on the sale.' : 'Added the loss on the sale.', gain > 0 ? 'A profit increases the fund.' : 'A loss reduces the fund.'),
        err(answer - interest, 'Left out the interest of the last year.', 'It is received before the redemption and belongs to the fund.'),
        err(nominal, 'Transferred the face value of the debentures.', 'The whole balance of the fund goes to General Reserve.'),
        err(answer - c, 'Left out the transfer of the last year.', 'It is made before the redemption.'),
        err(answer + 2 * premium, 'Added the premium to the fund.', 'It is paid to the holders, so it is a charge.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => {
    const [n, open, c, sold] = [a(q, 0), a(q, 1), a(q, 2), a(q, 3)];
    return sold + (open * grab(q, /invested at (\d+)%/)) / 100 + c - (n * p(q, 0)) / 100;
  },
});

export const figureTemplates: Template[] = [
  reserve, deposit, lump, paidEx,
  transfer, costCum, cancel, convert, fund, yearlySum,
  otherFunds, drawing, outsiders, resale, mixed, leftOver,
].map(twoMarks);
