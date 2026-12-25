/** R21 figure templates: cost of a payment, fees with a cap, earlier money, late reversals, frauds, wallets, short loans, loss guarantees and lending between persons. */
import { table } from '@/content/rich';
import { FRAUD, GUARANTEE_PCT, LATE, SMALL_WALLET } from '@/content/R/R21.rules';
import { cappedFee, floatValue, lossAfterGuarantee, lossCompensation, poolReturn, shortLoanRate } from '@/engine/markets/digitalPayments';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { FROM_2027, NOW, PERCENT, RUPEES, clear, err, figureTemplate, grab, keyed, patiently, percents, r, rowsOf, rupeesOf, tidy, twoMarks } from './R21.shared';
import type { OptionFormat } from '../C/costing.shared';

const read = (s: string | undefined): number => Number((s ?? '').replace(/[₹,\s]/g, ''));
const PAYMENTS: OptionFormat = { dp: 0, text: (n) => `${r(n).slice(2)} payments`, roundingNote: 'Numbers in the options are rounded to whole payments.' };
const BANKS = ['Aarohi Bank', 'Sanchay Bank', 'Navodaya Bank', 'Vistara Cooperative Bank', 'Kalyani Bank'] as const;
const SHOPS = ['a furniture shop', 'a chain of opticians', 'a dealer in bicycles', 'a shop for kitchen machines', 'a travel agency'] as const;

// ---------------------------------------------------------------- c1 and c3: cost, fees and float

const breakEven = figureTemplate({
  id: 'R21.payments-at-which-the-app-pays',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PAYMENTS,
  build: patiently((rng) => {
    const counter = rng.step(30, 60, 5);
    const digital = rng.int(2, 8);
    const fixed = rng.step(18, 90, 3) * 100_000;
    const share = rng.pick([50, 60, 70, 80]);
    const saved = tidy((counter * share) / 100 - digital);
    const answer = fixed / saved;
    if (!Number.isInteger(answer)) return null;
    return {
      text: `At ${rng.pick(BANKS)} a payment at the counter costs ₹ ${counter} in time and paper, and one through its app ₹ ${digital}. Running the app costs ${r(fixed)} a year more, whatever its use. ${share}% of the payments through the app would otherwise be made at the counter. The others are new and bring no income. How many payments a year through the app cover all its costs?`,
      hints: ['What does one payment through the app save, on average, after its own cost?'],
      working: [
        { title: 'Saved at the counter, on average', text: `₹ ${counter} × ${share}% = ₹ ${tidy((counter * share) / 100)}` },
        { title: 'Less the cost of the app payment', text: `${tidy((counter * share) / 100)} − ${digital} = ₹ ${saved}` },
        { title: 'Payments needed', text: `${r(fixed)} ÷ ${saved} = ${r(answer).slice(2)}` },
      ],
      explanation: `${r(answer).slice(2)} payments. Digital finance has high fixed costs and tiny costs for one more payment. So it pays with large numbers, and only as far as the old way is really used less.`,
      answer,
      errors: keyed(rng, [
        err(fixed / (counter - digital), 'Took every payment through the app as one less at the counter.', `Only ${share}% of them would have been made there.`),
        err(fixed / ((counter * share) / 100), 'Left out the cost of a payment through the app.', `Each one costs ₹ ${digital}.`),
        err((fixed * 100) / ((counter - digital) * share), 'Charged the app cost only on payments that left the counter.', `The new payments cost ₹ ${digital} each as well.`),
        err((fixed * 100) / (counter * (100 - share)), 'Used the share of the new payments.', 'These save nothing.'),
        err(fixed / ((counter * share) / 100 - 2 * digital), 'Took off the cost of the app payment twice.', 'It is paid once.'),
      ], 3),
    };
  }, 300),
  check: (q) => {
    const [counter = NaN, digital = NaN, fixed = NaN] = rupeesOf(q);
    return (fixed * 100) / (counter * (percents(q)[0] as number) - 100 * digital);
  },
});

const fees = figureTemplate({
  id: 'R21.fee-with-a-highest-sum',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const f = { from: rng.pick([1000, 2000, 2500]), pct: rng.pick([0.4, 0.5, 0.6, 0.8]), cap: rng.pick([150, 200, 250, 300]) };
    const edge = (f.cap * 100) / f.pct;
    const small = rng.step(Math.round(f.from * 0.4), f.from, 100);
    const mid = rng.step(f.from + 1500, Math.floor((edge * 0.7) / 500) * 500, 500);
    const large = rng.step(Math.ceil((edge * 1.2) / 5000) * 5000, Math.ceil((edge * 2.5) / 5000) * 5000, 5000);
    const [a, b, c] = [rng.int(20, 80), rng.int(6, 25), rng.int(2, 8)];
    const [fm, fl] = [cappedFee(mid, f), cappedFee(large, f)];
    if (!Number.isInteger(tidy(fm)) || mid <= f.from) return null;
    const answer = tidy(b * fm + c * fl);
    const flat = (x: number) => (x * f.pct) / 100;
    return {
      text: `A payment service takes a fee from ${rng.pick(SHOPS)}: nothing on payments of up to ${r(f.from)}, and ${f.pct}% of the full payment above that, but never more than ₹ ${f.cap} for one payment. What does it pay for the payments in the table?`,
      tables: [table(['Size of a payment', 'Number'], [[r(small), String(a)], [r(mid), String(b)], [r(large), String(c)]])],
      hints: ['Work out the fee for one payment of each size.'],
      working: [
        { title: r(small), text: `Not above ${r(f.from)}, so nothing` },
        { title: r(mid), text: `${r(mid)} × ${f.pct}% = ${r(fm)}, times ${b} = ${r(b * fm)}` },
        { title: r(large), text: `${f.pct}% would be ${r(tidy(flat(large)))}, so the highest sum of ₹ ${f.cap} holds, times ${c} = ${r(c * fl)}` },
        { title: 'Together', text: `${r(b * fm)} + ${r(c * fl)} = ${r(answer)}` },
      ],
      explanation: `${r(answer)}. A free band helps small shops, and a highest sum keeps large payments on the system. The fee belongs to the cost of selling, like the time for counting cash.`,
      answer,
      errors: keyed(rng, [
        err(b * fm + c * flat(large), 'Overlooked the highest sum.', `For one payment never more than ₹ ${f.cap} is due.`),
        err(answer + a * flat(small), 'Charged the small payments as well.', `They are not above ${r(f.from)}.`),
        err(b * flat(mid - f.from) + c * fl, `Charged only the part above ${r(f.from)}.`, 'The fee is counted on the full payment.'),
        err(fm + fl, 'Took one payment of each size.', 'Multiply by the numbers.'),
        err(b * fm + f.cap, 'Used the highest sum once for all large payments.', 'It holds for each payment.'),
      ], 3),
    };
  }, 100),
  check: (q) => {
    const [from = NaN, cap = NaN] = rupeesOf(q);
    const pct = percents(q)[0] as number;
    return rowsOf(q).reduce((s, row) => { const x = read(row[0]); return s + (x > from ? Math.min(cap, (x / 100) * pct) : 0) * read(row[1]); }, 0);
  },
});

const float = figureTemplate({
  id: 'R21.worth-of-earlier-money',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const daily = rng.step(4, 60, 2) * 100_000;
    const before = rng.int(3, 5);
    const after = rng.pick([0, 0, 1]);
    const rate = rng.pick([8, 9, 10, 12]);
    const cost = rng.step(20_000, 90_000, 10_000);
    const gain = floatValue(daily, before - after, rate);
    const answer = gain - cost;
    if (answer < 15_000) return null;
    return {
      text: `A distributor collects ${r(daily)} a day by cheque. The money is in its account ${before} days later. With digital payments it is there ${after === 0 ? 'at once' : 'after one day'}. The distributor pays ${rate}% a year on its overdraft, and the new system costs ${r(cost)} a year. What does it gain in a year?`,
      hints: ['By how much does the overdraft fall for good?'],
      working: [
        { title: 'Money set free', text: `${r(daily)} × ${before - after} days = ${r(daily * (before - after))}` },
        { title: 'Interest saved', text: `${r(daily * (before - after))} × ${rate}% = ${r(gain)}` },
        { title: 'Less the cost', text: `${r(gain)} − ${r(cost)} = ${r(answer)}` },
      ],
      explanation: `${r(answer)}. Money on the way is called float. Fast payment sets it free once, and the interest is saved every year. The customers lose this float, as their money leaves them sooner.`,
      answer,
      errors: keyed(rng, [
        err(gain, 'Left out the cost of the system.', 'It has to be paid each year.'),
        err((daily * rate) / 100 - cost, 'Counted one day only.', `The money comes ${before - after} days earlier.`),
        err(gain + cost, 'Added the cost of the system.', 'It lowers the gain.'),
        err(floatValue(daily, before - after + 1, rate) - cost, 'Counted one day too many.', `The money comes ${before - after} days earlier.`),
        err(floatValue(daily, before - after - 1, rate) - cost, 'Counted one day too few.', `The money comes ${before - after} days earlier.`),
        err(gain - 2 * cost, 'Took off the cost twice.', 'It is paid once a year.'),
      ], 5),
    };
  }, 100),
  check: (q) => {
    const [daily = NaN, cost = NaN] = rupeesOf(q);
    const days = grab(q, /account (\d) days later/) - (q.prompt.text.includes('at once') ? 0 : 1);
    return (daily * (percents(q)[0] as number) * days) / 100 - cost;
  },
});

// ---------------------------------------------------------------- c4: wallets

const wallet = figureTemplate({
  id: 'R21.how-much-more-may-be-loaded',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const [inside, month, year] = [rng.step(500, 9_000, 100), rng.step(0, 9_000, 100), rng.step(80_000, 119_500, 500)];
    const rooms = [SMALL_WALLET.balance - inside, SMALL_WALLET.month - month, SMALL_WALLET.year - year];
    const answer = Math.min(...rooms);
    const [x, y, z] = rooms as [number, number, number];
    if (new Set(rooms).size < 3 || answer < 300 || month > year || [...rooms].sort((p, q) => p - q)[1] as number - answer < 200 || rooms.indexOf(answer) !== rng.int(0, 2)) return null;
    return {
      text: `A wallet with few identity checks may hold at most ${r(SMALL_WALLET.balance)}. At most ${r(SMALL_WALLET.month)} may be loaded in a month and ${r(SMALL_WALLET.year)} in a financial year. Meera’s wallet holds ${r(inside)}. ${month === 0 ? 'Nothing was loaded this month so far' : `${r(month)} was loaded this month so far`}, and ${r(year)} this year, this month included. How much more can be loaded today?`,
      hints: ['Three limits, three rooms. Which one is the narrowest?'],
      working: [
        { title: 'Balance', text: `${r(SMALL_WALLET.balance)} − ${r(inside)} = ${r(x)}` },
        { title: 'Month', text: `${r(SMALL_WALLET.month)} − ${r(month)} = ${r(y)}` },
        { title: 'Year', text: `${r(SMALL_WALLET.year)} − ${r(year)} = ${r(z)}` },
        { title: 'Narrowest', text: r(answer) },
      ],
      explanation: `${r(answer)}. All three limits hold at once. With a full check of identity the wallet may hold up to ₹ 2,00,000, and money can be sent on from it.`,
      answer,
      errors: keyed(rng, [
        ...rooms.filter((v) => v !== answer).map((v) => err(v, 'Looked at one limit only.', `Another limit leaves ${r(answer)} only.`)),
        err(SMALL_WALLET.balance, 'Took the limit for the room.', 'What is in the wallet or was loaded before counts.'),
        err(answer / 2, 'Halved the room.', 'The narrowest room can be used in full.'),
      ]),
    };
  }, 400),
  check: (q) => {
    const t = q.prompt.text;
    const x = rupeesOf(q);
    const none = t.includes('Nothing was loaded this month');
    const [B = NaN, M = NaN, Y = NaN, b = NaN] = x;
    const [m, y] = none ? [0, x[4] as number] : [x[4] as number, x[5] as number];
    return Math.min(B - b, M - m, Y - y);
  },
});

// ---------------------------------------------------------------- c6: digital loans

const dearLoan = figureTemplate({
  id: 'R21.yearly-rate-of-a-small-app-loan',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const loan = rng.step(8, 40, 2) * 1000;
    const days = rng.pick([30, 45, 60, 73, 90]);
    const monthly = rng.pick([1.5, 2, 2.5, 3]);
    const feePct = rng.pick([2, 3, 4, 5]);
    const interest = tidy((loan * monthly * 12 * days) / 36500);
    const fee = (loan * feePct) / 100;
    const whole = Math.round(interest);
    const answer = shortLoanRate(loan - fee, loan + whole, days);
    if (!clear(answer) || Math.abs(whole - interest) > 0.5) return null;
    return {
      text: `A lending app offers ${r(loan)} for ${days} days “at only ${monthly}% a month”. A processing fee of ${r(fee)} is taken off when the loan is paid out. After ${days} days the borrower pays back ${r(loan + whole)}. What is the yearly rate on the money received, with the fee in it?`,
      conventions: ['Count a year of 365 days, and do not compound.'],
      hints: ['What came in, what went out, and for how many days?'],
      working: [
        { title: 'Received', text: `${r(loan)} − ${r(fee)} = ${r(loan - fee)}` },
        { title: 'Cost', text: `${r(loan + whole)} − ${r(loan - fee)} = ${r(whole + fee)}` },
        { title: 'For a year', text: `${r(whole + fee)} ÷ ${r(loan - fee)} × 365 ÷ ${days} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `${toDecimals(answer, 2)}% a year. A fee on a short loan weighs heavily, because it is spread over few days. This is why a lender must show the annual percentage rate in the key fact statement.`,
      answer,
      errors: keyed(rng, [
        err(monthly * 12, 'Took the advertised rate times twelve.', 'The fee is a cost of the loan as well.'),
        err((((whole + fee) / loan) * 36500) / days, 'Counted on the full loan.', `The borrower could use ${r(loan - fee)} only.`),
        err(((whole + fee) / (loan - fee)) * 100, 'Stopped at the cost for the term.', `The loan runs for ${days} days, and a yearly rate is asked for.`),
        err(monthly * 12 + feePct, 'Added the fee as if it were for a year.', `It is paid for ${days} days only.`),
        err((((whole + 2 * fee) / (loan - fee)) * 36500) / days, 'Counted the fee twice.', 'It is in the gap between the two sums already.'),
      ], 3),
    };
  }, 60),
  check: (q) => {
    const [loan = NaN, fee = NaN, back = NaN] = rupeesOf(q);
    return ((back / (loan - fee) - 1) * 365 * 100) / grab(q, /for (\d+) days/);
  },
});

const guarantee = figureTemplate({
  id: 'R21.loss-that-stays-with-the-lender',
  conceptId: 'c6',
  difficulty: 'easy',
  format: { dp: 2, text: (n) => `${toDecimals(n, 2)}`.replace(/^/, '₹ ') + ' crore', roundingNote: 'Amounts in the options are rounded to two decimal places.' },
  build: patiently((rng) => {
    const lent = rng.step(40, 400, 10);
    const badPct = rng.pick([6, 7, 8, 9, 10, 12]);
    const back = rng.pick([10, 20, 25]);
    const bad = tidy((lent * badPct * (100 - back)) / 10_000);
    const cover = tidy((lent * GUARANTEE_PCT) / 100);
    const answer = tidy(lossAfterGuarantee(lent, bad, GUARANTEE_PCT));
    if (answer < 0.2 || !clear(answer)) return null;
    const c = (x: number) => `₹ ${toDecimals(x, 2)} crore`;
    return {
      text: `A finance company has given digital loans of ₹ ${lent} crore through an app. The firm behind the app guarantees losses up to ${GUARANTEE_PCT}% of the loans given, which is the most that the rules allow. ${badPct}% of the loans fail, and ${back}% of these can still be recovered. What loss stays with the finance company?`,
      hints: ['Find the loss first, then what the guarantee pays.'],
      working: [
        { title: 'Loss', text: `${lent} × ${badPct}% × ${100 - back}% = ${c(bad)}` },
        { title: 'Guarantee', text: `${lent} × ${GUARANTEE_PCT}% = ${c(cover)}` },
        { title: 'Rest', text: `${c(bad)} − ${c(cover)} = ${c(answer)}` },
      ],
      explanation: `${c(answer)}. The guarantee is kept small on purpose. The lender should examine its borrowers itself and not leave this to a firm that earns with each new loan.`,
      answer,
      errors: keyed(rng, [
        err((lent * badPct) / 100 - cover, 'Left out the money recovered.', `${back}% of the bad loans come back.`),
        err(bad, 'Left out the guarantee.', 'The firm behind the app pays the first part.'),
        err(bad * (1 - GUARANTEE_PCT / 100), `Took ${GUARANTEE_PCT}% off the loss.`, 'The guarantee is counted on the loans given and not on the loss.'),
        err(cover, 'Took what the guarantee pays.', 'The question asks for the rest.'),
        err(tidy(answer / 2), 'Shared the rest between both firms.', 'Beyond the guarantee the lender bears all.'),
      ], 4),
    };
  }, 100),
  check: (q) => {
    const lent = grab(q, /loans of ₹ (\d+) crore/);
    const [g = NaN, bad = NaN, back = NaN] = percents(q);
    return (lent / 100) * (bad - (bad * back) / 100 - g);
  },
});

const peers = figureTemplate({
  id: 'R21.return-of-lending-to-many',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const each = rng.pick([5_000, 10_000, 20_000]);
    const n = rng.pick([20, 25, 40, 50]);
    const lost = rng.int(1, Math.floor(n / 10));
    const rate = rng.pick([14, 15, 16, 18, 20]);
    const fee = rng.pick([1, 1.5, 2]);
    const lostPct = (lost / n) * 100;
    const answer = poolReturn(rate, lostPct, fee);
    if (answer < 1 || !clear(answer)) return null;
    const total = each * n;
    const back = (n - lost) * each * (1 + rate / 100);
    return {
      text: `Through a registered platform Farhan lends ${r(each)} each to ${n} persons for one year at ${rate}%. The platform takes a fee of ${fee}% of the money lent. ${lost === 1 ? 'One borrower pays' : `${lost} borrowers pay`} back nothing at all, and the others pay loan and interest after a year. What does Farhan earn, in percent of the money lent?`,
      conventions: ['The fee is paid at the end of the year. Tax is left out.'],
      hints: ['How many pay, and what does each of them pay?'],
      working: [
        { title: 'Lent', text: `${n} × ${r(each)} = ${r(total)}` },
        { title: 'Paid back', text: `${n - lost} × ${r(each)} × ${tidy(1 + rate / 100)} = ${r(Math.round(back))}` },
        { title: 'Fee', text: `${r(total)} × ${fee}% = ${r((total * fee) / 100)}` },
        { title: 'Earned', text: `(${r(Math.round(back))} − ${r((total * fee) / 100)} − ${r(total)}) ÷ ${r(total)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `${toDecimals(answer, 2)}%. A borrower who fails takes loan and interest away. The platform may not promise a return or make good a loss. The high rate is the price of just this risk.`,
      answer,
      errors: keyed(rng, [
        err(rate - fee - lostPct, 'Took off the lost loans, but not their interest.', 'Who pays back nothing pays no interest either.'),
        err(((100 - lostPct) * rate) / 100 - fee, 'Took off the interest of the lost loans, but not the loans.', 'The money itself is gone as well.'),
        err(rate - fee, 'Left out the borrowers who fail.', `${lost} of ${n} pay nothing.`),
        err(poolReturn(rate, lostPct, 0), 'Left out the fee.', 'It is taken on all money lent.'),
        err(poolReturn(rate, lostPct, 2 * fee), 'Took the fee twice.', 'It is due once for the year.'),
      ], 5),
    };
  }, 100),
  check: (q) => {
    const n = grab(q, /each to (\d+) persons/);
    const lost = q.prompt.text.includes('One borrower') ? 1 : grab(q, /(\d+) borrowers pay/);
    const [rate = NaN, fee = NaN] = percents(q);
    return ((n - lost) * (100 + rate)) / n - fee - 100;
  },
});

// ---------------------------------------------------------------- c8: late money and frauds

const late = figureTemplate({
  id: 'R21.compensation-for-a-late-reversal',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const shop = rng.bool();
    const free = shop ? LATE.merchantDays : LATE.transferDays;
    const day = rng.int(2, 9);
    const back = day + free + rng.int(3, 12);
    const days = back - day - free;
    const sum = rng.step(800, 9_800, 100);
    const answer = days * LATE.perDay;
    return {
      text: `On ${day} March ${shop ? `a customer pays ${r(sum)} by UPI to a shop. The account is debited, but the shop gets no confirmation` : `a customer sends ${r(sum)} by UPI to a friend. The account is debited, but the friend’s account is not credited`}. The money must be back ${free === 1 ? 'one day' : `${free} days`} after the day of the payment at the latest. It comes back on ${back} March. Which compensation is due for the delay?`,
      conventions: [NOW, `Compensation is ₹ ${LATE.perDay} for each day of delay.`],
      hints: ['What was the last day in time?'],
      working: [
        { title: 'Last day in time', text: `${day} March + ${free} = ${day + free} March` },
        { title: 'Delay', text: `${back} − ${day + free} = ${days} ${days === 1 ? 'day' : 'days'}` },
        { title: 'Compensation', text: `${days} × ₹ ${LATE.perDay} = ${r(answer)}` },
      ],
      explanation: `${r(answer)}, besides the payment of ${r(sum)} itself. The customer need not ask for it. A transfer has to be put right after one day, and a payment to a shop after five, as the shop may still confirm it.`,
      answer,
      errors: keyed(rng, [
        err((back - day) * LATE.perDay, 'Counted from the day of the payment.', `${free === 1 ? 'One day' : `${free} days`} are allowed.`),
        err((days + 1) * LATE.perDay, 'Counted the last day in time as a day of delay.', 'On that day the money would still be in time.'),
        err(Math.max(1, days - 1) * LATE.perDay, 'Left out the day on which the money came back.', 'It came after the last day in time, so this day counts.'),
        err(Math.max(1, days - 2) * LATE.perDay, 'Left out the first and the last day of the delay.', `Each day after ${day + free} March counts.`),
        err((back - day - (shop ? LATE.transferDays : LATE.merchantDays)) * LATE.perDay, 'Mixed up transfers and payments to shops.', `Here ${free === 1 ? 'one day is' : `${free} days are`} allowed.`),
      ].filter((e) => e.value > 0), 5),
    };
  }, 30),
  check: (q) => {
    const t = q.prompt.text;
    const [from, back] = [grab(q, /On (\d+) March/), grab(q, /back on (\d+) March/)];
    return Math.max(0, back - from - (/sends .* friend/.test(t) ? 1 : 5)) * 100;
  },
});

const small = figureTemplate({
  id: 'R21.compensation-for-a-small-fraud',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const lost = rng.step(6_000, 49_000, 1_000);
    const saved = rng.bool(0.6) ? rng.step(1_000, Math.max(1_000, Math.floor(lost / 3000) * 1000), 1_000) : 0;
    const net = lost - saved;
    const answer = lossCompensation(net, FRAUD.sharePct, FRAUD.most);
    if (Math.abs((net * FRAUD.sharePct) / 100 - FRAUD.most) < 600) return null;
    const capped = answer === FRAUD.most;
    return {
      text: `A swindler talks a customer into giving away a one-time password and takes ${r(lost)} from the account. The customer reports it to the bank and to the cyber crime helpline on the same day. ${saved === 0 ? 'Nothing can be brought back.' : `${r(saved)} can still be stopped and is returned.`} For such small frauds, a person gets ${FRAUD.sharePct}% of the net loss once in a lifetime, but not more than ${r(FRAUD.most)}. How much is this here?`,
      conventions: [FROM_2027],
      hints: ['Net loss first, then the share, then the highest sum.'],
      working: [
        { title: 'Net loss', text: `${r(lost)} − ${r(saved)} = ${r(net)}` },
        { title: `${FRAUD.sharePct}%`, text: r((net * FRAUD.sharePct) / 100) },
        { title: 'Highest sum', text: capped ? `More than ${r(FRAUD.most)}, so ${r(FRAUD.most)}` : `Below ${r(FRAUD.most)}, so it is paid in full` },
      ],
      explanation: `${r(answer)}. The customer was careless and bears the rest of ${r(net - answer)}. The scheme is for losses of up to ${r(FRAUD.grossLimit)} from frauds of the year 2027 that are reported within ${FRAUD.reportDays} days.`,
      answer,
      errors: keyed(rng, [
        capped ? err((net * FRAUD.sharePct) / 100, 'Overlooked the highest sum.', `Never more than ${r(FRAUD.most)} is paid.`) : err(FRAUD.most, 'Took the highest sum for the usual one.', `${FRAUD.sharePct}% of the net loss is less.`),
        err(net, 'Took the full net loss.', 'The customer gave the password away and bears a part.'),
        saved === 0 ? err((net * (100 - FRAUD.sharePct)) / 100, 'Took the part that the customer bears.', `${FRAUD.sharePct}% is paid, and the rest is not.`) : err(Math.min(FRAUD.most, (lost * FRAUD.sharePct) / 100), 'Left out the money that came back.', 'The scheme pays on the net loss.'),
        err(Math.max(0, answer - 0.15 * answer), `Took ${FRAUD.sharePct}% twice.`, 'The share is counted once.'),
        err(answer / 2, 'Shared the sum between bank and customer.', 'The customer gets the full compensation. The banks and the Reserve Bank share it among themselves.'),
      ], 2),
    };
  }, 60),
  check: (q) => {
    const x = rupeesOf(q);
    const back = q.prompt.text.includes('Nothing can be') ? 0 : (x[1] as number);
    return Math.min(25_000, ((x[0] as number) - back) * 0.85);
  },
});

const control = figureTemplate({
  id: 'R21.does-a-stronger-check-pay',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const n = rng.step(200, 900, 50) * 1000;
    const avg = rng.step(800, 2400, 200);
    const perLakh = rng.int(6, 20);
    const cut = rng.pick([40, 50, 60, 70, 75]);
    const lostPay = rng.pick([0.2, 0.3, 0.4, 0.5]);
    const margin = rng.pick([1, 1.5, 2]);
    const cost = rng.step(20, 90, 5) * 1000;
    const frauds = (n * perLakh) / 100_000;
    const saved = tidy((frauds * avg * 10 * cut) / 100);
    const gone = tidy((((n * lostPay) / 100) * avg * margin) / 100);
    const answer = tidy(saved - gone - cost);
    if (![frauds, saved, gone, answer].every(Number.isInteger) || answer < 20_000 || gone < 10_000) return null;
    return {
      text: `An online shop has ${r(n).slice(2)} payments a year of ${r(avg)} on average. ${perLakh} of every 1,00,000 are frauds, and a fraud is ten times as large as an average payment. The shop bears these losses. A stronger check would stop ${cut}% of the frauds and cost ${r(cost)} a year. But ${lostPay}% of the payments would be given up by honest customers, on which the shop earns ${margin}%. What would the check bring in a year?`,
      hints: ['One gain and two costs. Which are they?'],
      working: [
        { title: 'Losses now', text: `${tidy(frauds)} frauds × ${r(avg * 10)} = ${r(frauds * avg * 10)}` },
        { title: 'Losses avoided', text: `${r(frauds * avg * 10)} × ${cut}% = ${r(saved)}` },
        { title: 'Earnings given up', text: `${r((n * lostPay) / 100).slice(2)} payments × ${r(avg)} × ${margin}% = ${r(gone)}` },
        { title: 'Net gain', text: `${r(saved)} − ${r(gone)} − ${r(cost)} = ${r(answer)}` },
      ],
      explanation: `${r(answer)}. The best check is not the hardest one. Each hurdle also turns honest buyers away. Checks that look at the risk ask more only where a payment looks odd.`,
      answer,
      errors: keyed(rng, [
        err(saved - cost, 'Left out the honest customers who give up.', 'Their payments bring no margin any more.'),
        err(saved - gone, 'Left out the cost of the check.', 'It has to be paid each year.'),
        err(frauds * avg * 10 - gone - cost, 'Took all frauds as stopped.', `The check stops ${cut}% of them.`),
        err((frauds * avg * cut) / 10 - gone / 2 - cost, 'Counted half of the lost margin.', 'All given-up payments cost their margin.'),
        err(saved - 2 * cost - gone, 'Took the cost of the check twice.', 'It is due once a year.'),
      ], 3),
    };
  }, 400),
  check: (q) => {
    const t = q.prompt.text;
    const n = Number((/has ([\d,]+) payments/.exec(t)?.[1] ?? '').replace(/,/g, ''));
    const [avg = NaN, cost = NaN] = rupeesOf(q);
    const [cut = NaN, up = NaN, margin = NaN] = percents(q);
    const per = grab(q, /average\. (\d+) of every/);
    return n * avg * ((per / 1e5) * 10 * (cut / 100) - (up / 100) * (margin / 100)) - cost;
  },
});

export const figureTemplates: Template[] = [breakEven, fees, float, wallet, dearLoan, guarantee, peers, late, small, control].map((t) => twoMarks(t as Template));
