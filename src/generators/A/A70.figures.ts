/** A70 figure templates: issue of debentures, loss on issue, purchase of assets, collateral, interest and writing off. Each `check` works from the printed question. */
import { debentureInterest, debentureIssue, lessTax, outstandingEachYear, writeOff } from '@/engine/accounting/debentures';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { signedErrors } from '../C/C22.shared';
import { LOSS_TOGETHER, NO_TAX, PREMIUM_KEPT, USES_AS, at, debentures, pickCompany, pickRate, twoMarks, whole } from './A70.shared';

/** '… at a discount of 5%' as −5, '… at a premium of 10%' as 10, 'at par' as 0. */
const terms = (text: string, before: RegExp): number => {
  const m = new RegExp(`${before.source} (?:par|a (discount|premium) of (\\d+)%)`).exec(text);
  return m === null ? NaN : m[2] === undefined ? 0 : (m[1] === 'discount' ? -1 : 1) * Number(m[2]);
};

// ---------------------------------------------------------------- c2: issue for cash

const cash = figureTemplate({
  id: 'A70.cash-received-on-issue',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.step(2000, 12_000, 500);
    const rate = pickRate(rng);
    const issue = rng.pick([-4, -5, -6, -10, 5, 10, 15, 20]);
    const back = rng.pick([3, 4, 5, 8, 10]);
    if (back === Math.abs(issue)) return null;
    const nominal = n * 100;
    const i = debentureIssue({ nominal, discount: Math.max(0, -issue), premium: Math.max(0, issue), onRedemption: back });
    return {
      text: `${pickCompany(rng)} issues ${debentures(n, rate)} at ${at(issue)}. They will be redeemed after five years at a premium of ${back}%. All are applied for and paid in full. How much money does the company receive on the issue?`,
      hints: ['Which of the two percentages concerns money that comes in now?'],
      working: [
        { title: 'Face value', text: `${count(n)} × ₹ 100 = ${rupees(nominal)}` },
        { title: 'Money received', text: `${rupees(nominal)} ${issue < 0 ? '−' : '+'} ${Math.abs(issue)}% = ${rupees(i.cash)}` },
      ],
      explanation: 'The issue price settles what comes in now. The premium on redemption is paid at the end.',
      answer: i.cash,
      errors: [
        err(nominal, 'Gave the face value.', `The debentures are issued at ${at(issue)}.`, true),
        err(i.cash - i.onRedemption, 'Deducted the premium on redemption.', 'That premium is paid only when the debentures are redeemed.'),
        err(i.cash + i.onRedemption, 'Added the premium on redemption.', 'That premium is paid out later. It is not received now.'),
        err(nominal + i.onRedemption, 'Gave the money payable on redemption.', 'The question is about the issue.'),
        err(2 * nominal - i.cash, issue < 0 ? 'Added the discount.' : 'Deducted the premium on issue.', issue < 0 ? 'A discount makes the issue price lower than the face value.' : 'A premium makes the issue price higher than the face value.'),
      ],
    };
  },
  check: (q) => (grab(q, /issues ([\d,]+) /) * 100 * (100 + terms(q.prompt.text, /each at/))) / 100,
});

const allotment = figureTemplate({
  id: 'A70.debentures-credited-on-allotment',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.step(2000, 12_000, 500);
    const disc = rng.bool();
    const p = rng.pick([5, 8, 10]);
    const app = rng.pick([20, 25, 30]);
    const allot = rng.pick([35, 40, 45]);
    const call = 100 + (disc ? -p : p) - app - allot;
    const credit = disc ? allot + p : allot - p;
    if (call < 15) return null;
    return {
      text: `${pickCompany(rng)} issues ${debentures(n, pickRate(rng))} at ${at(disc ? -p : p)}. ₹ ${app} is payable on application, ₹ ${allot} on allotment${disc ? '' : ' (with the premium)'} and the rest on a call. What amount does the entry for the allotment money due credit to the Debentures Account?`,
      conventions: [disc ? 'The discount is recorded with the allotment money.' : PREMIUM_KEPT],
      hints: [disc ? 'The debit side has two accounts: the money due and the discount.' : 'How much of the allotment money belongs to the face value?'],
      working: [
        { title: 'For each debenture', text: `₹ ${allot} ${disc ? '+' : '−'} ₹ ${p} = ₹ ${credit}` },
        { title: 'Credit to Debentures', text: `${count(n)} × ₹ ${credit} = ${rupees(n * credit)}` },
      ],
      explanation: disc ? 'The Debentures Account must reach the face value, so the discount is credited to it as well.' : 'Only the face value goes to the Debentures Account. The premium has an account of its own.',
      answer: n * credit,
      errors: [
        err(n * allot, disc ? 'Left out the discount.' : 'Left the premium in the Debentures Account.', disc ? 'The debentures are a debt at their face value, so the discount is credited here as well.' : 'The premium goes to Securities Premium.', true),
        err(n * (disc ? allot - p : allot + p), disc ? 'Deducted the discount.' : 'Added the premium to the allotment money.', disc ? 'The holders pay less, but the debt is for the full face value.' : 'The allotment money already contains it.'),
        err(n * app, 'Gave the application money.', 'That has an entry of its own.'),
        err(n * call, 'Gave the call money.', 'It falls due later.'),
        err(n * (app + credit), 'Added the application money.', 'The question is about the entry for the allotment money only.'),
      ],
    };
  },
  check: (q) => grab(q, /issues ([\d,]+) /) * (grab(q, /₹ (\d+) on allotment/) - terms(q.prompt.text, /each at/)),
});

// ---------------------------------------------------------------- c3: loss on issue

const loss = figureTemplate({
  id: 'A70.loss-on-issue-of-debentures',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.step(2000, 12_000, 500);
    const issue = rng.pick([-4, -5, -6, -8, 5, 10, 12]);
    const back = rng.pick([3, 4, 5, 6, 8, 10]);
    if (back === Math.abs(issue)) return null;
    const nominal = n * 100;
    const i = debentureIssue({ nominal, discount: Math.max(0, -issue), premium: Math.max(0, issue), onRedemption: back });
    const other = (nominal * Math.abs(issue)) / 100;
    const disc = issue < 0;
    return {
      text: `${pickCompany(rng)} issues ${debentures(n, pickRate(rng))} at ${at(issue)}, redeemable at a premium of ${back}%. With what amount is Loss on Issue of Debentures Account debited at the time of issue?`,
      conventions: [LOSS_TOGETHER, PREMIUM_KEPT],
      hints: ['How much more will the company pay back than the face value? Does it also receive less now?'],
      working: [
        ...(disc ? [{ title: 'Discount on issue', text: `${rupees(nominal)} × ${-issue}% = ${rupees(i.discount)}` }] : []),
        { title: 'Premium on redemption', text: `${rupees(nominal)} × ${back}% = ${rupees(i.onRedemption)}` },
        { title: 'Debit', text: disc ? `${rupees(i.discount)} + ${rupees(i.onRedemption)} = ${rupees(i.loss)}` : `${rupees(i.loss)}: the premium received is credited to Securities Premium and is not set off` },
      ],
      explanation: disc ? 'The company receives less than the face value and will pay back more. Both are the cost of the loan.' : 'The premium on redemption is a cost that is known from the first day. The premium received on issue is a separate item.',
      answer: i.loss,
      errors: disc
        ? [
            err(i.discount, 'Recorded only the discount.', 'The premium on redemption is recorded at the time of issue too.', true),
            err(i.onRedemption, 'Recorded only the premium on redemption.', 'The discount is a part of the loss as well.'),
            err(Math.abs(other - i.onRedemption), 'Set one against the other.', 'Both are costs, so they are added.'),
            err(2 * i.loss, 'Counted both sides of the entry.', 'The account is debited once with the sum of the two.'),
            err(i.discount + (i.cash * back) / 100, 'Worked the premium on redemption on the issue price.', 'It is a percentage of the face value.'),
          ]
        : [
            err(Math.abs(other - i.onRedemption), 'Set the premium received against the premium payable.', 'The premium received is credited to Securities Premium in full.', true),
            err(i.onRedemption + other, 'Added the premium received on issue.', 'That is money which came in, and no loss.'),
            err(other, 'Gave the premium received on issue.', 'It is credited to Securities Premium.'),
            err((i.cash * back) / 100, 'Worked the premium on redemption on the issue price.', 'It is a percentage of the face value.'),
          ],
    };
  },
  check: (q) => (grab(q, /issues ([\d,]+) /) * (Math.max(0, -terms(q.prompt.text, /each at/)) + terms(q.prompt.text, /redeemable at/))),
});

// ---------------------------------------------------------------- c4: other than cash

const forAsset = figureTemplate({
  id: 'A70.debentures-issued-for-an-asset',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const p = rng.pick([-20, -10, -4, 20, 25, 10]);
    const n = rng.step(1800, 9000, 100);
    const rest = n * (100 + p);
    const down = rest * rng.pick([0.2, 0.25, 0.5]);
    const cost = rest + down;
    if (cost % 1000 !== 0 || down % 500 !== 0) return null;
    return {
      text: `${pickCompany(rng)} buys a building for ${rupees(cost)}. It pays ${rupees(down)} by cheque, and issues ${pickRate(rng)}% Debentures of ₹ 100 each at ${at(p)} for the rest. How many debentures are issued?`,
      hints: ['What is one debenture worth to the seller of the building?'],
      working: [
        { title: 'Paid in debentures', text: `${rupees(cost)} − ${rupees(down)} = ${rupees(rest)}` },
        { title: 'Issue price', text: `₹ 100 ${p < 0 ? '−' : '+'} ₹ ${Math.abs(p)} = ₹ ${100 + p}` },
        { title: 'Number', text: `${rupees(rest)} ÷ ₹ ${100 + p} = ${count(n)}` },
      ],
      explanation: 'The debt to the seller is divided by the issue price, because each debenture settles that much of it.',
      answer: n,
      errors: [
        err(rest / 100, 'Divided by the face value.', `Each debenture is issued at ₹ ${100 + p} and settles that much of the price.`, true),
        err(cost / (100 + p), 'Forgot the cheque.', 'Only the rest of the price is settled in debentures.'),
        err(cost / 100, 'Divided the whole price by the face value.', 'Take off the cheque, and divide by the issue price.'),
        err(rest / (100 - p), `Took the ${p < 0 ? 'discount for a premium' : 'premium for a discount'}.`, `At ${at(p)} the issue price is ₹ ${100 + p}.`),
        err(down / (100 + p), 'Divided the cheque.', 'The cheque is paid in money. The rest is settled in debentures.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN)) / (100 + terms(q.prompt.text, /each at/)),
});

const sayBalance = (x: number) => `${rupees(Math.abs(x))} to ${x > 0 ? 'Goodwill' : 'Capital Reserve'}`;
const forBusiness = computedTextTemplate({
  id: 'A70.goodwill-or-capital-reserve',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const n = rng.step(4000, 9000, 500);
    const p = rng.pick([-10, -5, 5, 10, 20]);
    const assets = 10_000 * rng.int(40, 130);
    const debts = 10_000 * rng.int(5, 25);
    const paid = n * (100 + p);
    const answer = paid - (assets - debts);
    if (Math.abs(answer) < 20_000 || Math.abs(answer) > 2_50_000) return null;
    const errors = signedErrors(rng, answer, [
      err(n * 100 - (assets - debts), 'Took the debentures at their face value.', `They are issued at ${at(p)}, and the seller takes them at that price.`, true),
      err(paid - assets, 'Left out the creditors taken over.', 'The buyer has to pay them, so they lower what the business is worth.'),
      err(n * (100 - p) - (assets - debts), `Took the ${p < 0 ? 'discount for a premium' : 'premium for a discount'}.`, `The issue price is ₹ ${100 + p}.`),
      err(paid - assets - debts, 'Deducted the creditors twice.', 'Take them off the assets once.'),
    ], sayBalance, { mistake: 'Turned the direction round.', why: 'If the price is more than the net assets, the difference is Goodwill. If it is less, the difference is Capital Reserve.' });
    if (errors === null) return null;
    return {
      text: `${pickCompany(rng)} takes over a business with assets of ${rupees(assets)} and creditors of ${rupees(debts)}, at these values. It pays the seller with ${debentures(n, pickRate(rng))}, issued at ${at(p)}. What is the difference, and where does it go?`,
      hints: ['Compare the issue price of all the debentures with the net assets.'],
      working: [
        { title: 'Price paid', text: `${count(n)} × ₹ ${100 + p} = ${rupees(paid)}` },
        { title: 'Net assets', text: `${rupees(assets)} − ${rupees(debts)} = ${rupees(assets - debts)}` },
        { title: 'Difference', text: sayBalance(answer) },
      ],
      explanation: answer > 0 ? 'More is paid than the net assets are worth, so the difference is Goodwill.' : 'Less is paid than the net assets are worth, so the difference is Capital Reserve.',
      correct: sayBalance(answer),
      errors,
    };
  },
  check: (q) => sayBalance(grab(q, /with ([\d,]+) \d+% Deb/) * (100 + terms(q.prompt.text, /issued at/)) - (amounts(q)[0] ?? NaN) + (amounts(q)[1] ?? NaN)),
});

const discountToSeller = figureTemplate({
  id: 'A70.discount-on-debentures-given-to-a-seller',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = rng.pick([4, 5, 10, 20]);
    const n = rng.step(2000, 9000, 100);
    const rest = n * (100 - d);
    const down = 10_000 * rng.int(6, 30);
    const net = 10_000 * Math.round((rest + down) / 10_000 - rng.int(2, 9));
    const goodwill = rest + down - net;
    if (goodwill <= 0 || goodwill % 1000 !== 0) return null;
    const answer = n * d;
    return {
      text: `${pickCompany(rng)} takes over a business. Its net assets are worth ${rupees(net)}, and goodwill is agreed at ${rupees(goodwill)}. The seller gets a cheque for ${rupees(down)}, and for the rest ${pickRate(rng)}% Debentures of ₹ 100 each at a discount of ${d}%, redeemable at par. With what amount is Discount on Issue of Debentures debited?`,
      hints: ['Find the number of debentures first.'],
      working: [
        { title: 'Price of the business', text: `${rupees(net)} + ${rupees(goodwill)} = ${rupees(net + goodwill)}` },
        { title: 'Paid in debentures', text: `${rupees(net + goodwill)} − ${rupees(down)} = ${rupees(rest)}` },
        { title: 'Number', text: `${rupees(rest)} ÷ ₹ ${100 - d} = ${count(n)}` },
        { title: 'Discount', text: `${count(n)} × ₹ ${d} = ${rupees(answer)}` },
      ],
      explanation: `The discount is ${d}% of the face value. The sum settled is the issue price, so it is not ${d}% of that sum.`,
      answer,
      errors: [
        err((rest * d) / 100, 'Took the percentage of the sum settled.', 'That sum is the issue price. The discount is a percentage of the face value.', true),
        err(((net + goodwill) * d) / (100 - d), 'Forgot the cheque.', 'Only the rest of the price is settled in debentures.'),
        err(((net - down) * d) / (100 - d), 'Left out the goodwill.', 'The buyer pays for it as well.'),
        err((down * d) / (100 - d), 'Worked on the cheque.', 'The discount arises on the debentures.'),
        err((net * d) / 100, 'Took the percentage of the net assets.', 'The discount depends on the debentures issued.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [net = NaN, goodwill = NaN, cheque = NaN] = amounts(q);
    const d = grab(q, /discount of (\d+)%/);
    return ((net + goodwill - cheque) / (100 - d)) * d;
  },
});

// ---------------------------------------------------------------- c5: collateral

const collateral = figureTemplate({
  id: 'A70.finance-cost-with-collateral-debentures',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const open = 1_00_000 * rng.int(10, 40);
    const pledged = 1_00_000 * rng.int(6, 20);
    const loan = pledged * rng.pick([0.6, 0.7, 0.75, 0.8]);
    const [r, b] = [rng.pick([8, 9, 10]), rng.pick([11, 12, 13])];
    if (!whole(loan / 10_000)) return null;
    const own = debentureInterest(open, r, 12);
    const bank = debentureInterest(loan, b, 12);
    return {
      text: `Throughout the year, ${pickCompany(rng)} had ${r}% Debentures of ${rupees(open)} held by the public. It also had a bank loan of ${rupees(loan)} at ${b}%, for which it had issued ${r}% Debentures of ${rupees(pledged)} to the bank as collateral security. The loan was not in default. What interest is charged for the year?`,
      conventions: [NO_TAX],
      hints: ['For which of these has the company borrowed money?'],
      working: [
        { title: 'Public', text: `${rupees(open)} × ${r}% = ${rupees(own)}` },
        { title: 'Bank loan', text: `${rupees(loan)} × ${b}% = ${rupees(bank)}` },
        { title: 'Interest', text: rupees(own + bank) },
      ],
      explanation: 'Debentures given as collateral security are only a cover for the loan. The company pays interest on the loan, and none on them.',
      answer: own + bank,
      errors: [
        err(own + bank + debentureInterest(pledged, r, 12), 'Added interest on the debentures given to the bank.', 'No money was borrowed on them, so they carry no interest while the loan is in order.', true),
        err(own + debentureInterest(pledged, r, 12), 'Took the interest on the pledged debentures in place of the loan.', 'The bank has lent the sum of the loan at its own rate.'),
        err(own, 'Left out the bank loan.', 'It is a debt of the company with interest of its own.'),
        err(own + debentureInterest(pledged, b, 12), 'Charged the bank’s rate on the pledged debentures.', 'The rate applies to the money lent.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, l = NaN] = amounts(q);
    const [r = NaN, b = NaN] = percents(q);
    return (a * r + l * b) / 100;
  },
});

// ---------------------------------------------------------------- c6: interest

const halfYear = figureTemplate({
  id: 'A70.interest-for-a-half-year',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.step(2000, 12_000, 500);
    const rate = pickRate(rng);
    const p = rng.pick([-10, -5, 10, 20]);
    const back = rng.pick([5, 10]);
    const answer = debentureInterest(n * 100, rate, 6);
    return {
      text: `${pickCompany(rng)} has issued ${debentures(n, rate)} at ${at(p)}, redeemable at a premium of ${back}%. Interest is paid every six months. What is the interest for one half-year, before tax is deducted?`,
      hints: ['On which value does a debenture carry interest?'],
      working: [{ title: 'Interest', text: `${rupees(n * 100)} × ${rate}% × 6/12 = ${rupees(answer)}` }],
      explanation: 'The rate in the name of a debenture is a rate for a year on its face value.',
      answer,
      errors: [
        err((answer * (100 + p)) / 100, 'Worked on the issue price.', 'Interest is a percentage of the face value, whatever the price of issue.', true),
        err(2 * answer, 'Took a full year.', 'The rate is for a year, and half of it is due.'),
        err((answer * (100 + back)) / 100, 'Worked on the money payable on redemption.', 'The premium on redemption carries no interest.'),
        err(answer / 2, 'Took three months.', 'A half-year has six.'),
      ],
    };
  },
  check: (q) => (grab(q, /issued ([\d,]+) /) * (percents(q)[0] ?? NaN)) / 2,
});

const netInterest = figureTemplate({
  id: 'A70.interest-paid-after-tax',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const nominal = 1_00_000 * rng.int(4, 30);
    const rate = pickRate(rng);
    const t = rng.pick([10, 10, 20]);
    const gross = debentureInterest(nominal, rate, 6);
    const { tax, net } = lessTax(gross, t);
    return {
      text: `${pickCompany(rng)} has ${rate}% Debentures of ${rupees(nominal)}. It pays the interest for six months and deducts tax at ${t}% from it. How much do the holders receive?`,
      hints: ['Find the interest first. The tax is a part of it.'],
      working: [
        { title: 'Interest', text: `${rupees(nominal)} × ${rate}% × 6/12 = ${rupees(gross)}` },
        { title: 'Tax', text: `${rupees(gross)} × ${t}% = ${rupees(tax)}` },
        { title: 'Paid to holders', text: rupees(net) },
      ],
      explanation: 'The company pays the tax to the government for the holders. Its own cost is the full interest.',
      answer: net,
      errors: [
        err(gross, 'Forgot the tax.', 'It is held back and paid to the government.', true),
        err(tax, 'Gave the tax.', 'That is what the holders do not receive.'),
        err(2 * net, 'Took a full year.', 'The interest is for six months.'),
        err(debentureInterest(nominal, rate, 6) - (nominal * rate * t) / 10_000, 'Took the tax on a full year’s interest.', 'Tax is deducted from the interest that is paid, which is for six months.'),
        err(net / 2, 'Took three months.', 'A half-year has six.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) * (percents(q)[0] ?? NaN) * (100 - (percents(q)[1] ?? NaN))) / 20_000,
});

const DATES = [['31 October', '30 April', 5], ['30 November', '31 May', 4], ['31 December', '30 June', 3], ['31 January', '31 July', 2], ['28 February', '31 August', 1]] as const;
const accrued = figureTemplate({
  id: 'A70.interest-accrued-at-the-year-end',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const nominal = 60_000 * rng.int(5, 40);
    const rate = pickRate(rng);
    const [a, b, m] = rng.pick(DATES);
    const answer = debentureInterest(nominal, rate, m);
    if (!whole(answer / 10)) return null;
    return {
      text: `${pickCompany(rng)} has had ${rate}% Debentures of ${rupees(nominal)} for some years. Interest is paid each year on ${b} and ${a}, for the six months that end on that day. How much interest has accrued and is not yet due on 31 March?`,
      conventions: [NO_TAX, 'Count whole months.'],
      hints: ['Count the months from the last interest date to 31 March.'],
      working: [
        { title: 'Months', text: `From ${a} to 31 March: ${m} ${m === 1 ? 'month' : 'months'}` },
        { title: 'Accrued', text: `${rupees(nominal)} × ${rate}% × ${m}/12 = ${rupees(answer)}` },
      ],
      explanation: 'The year bears the interest of all its months, though the last of them are paid for in the next year. The sum is shown as a current liability.',
      answer,
      errors: [
        err(debentureInterest(nominal, rate, 6 - m), 'Counted the months still to run to the next interest date.', 'Those months belong to the next year.', true),
        err(debentureInterest(nominal, rate, 6), 'Took a half-year.', 'Only the months up to 31 March have passed.'),
        err(debentureInterest(nominal, rate, 12 - m), 'Counted the other months of the year.', 'The interest for those has been paid.'),
        err(debentureInterest(nominal, rate, m + 1), 'Counted one month too many.', `Interest is paid up to ${a}.`),
        err(debentureInterest(nominal, rate, Math.max(1, m - 1)), 'Counted one month too few.', `The first month begins after ${a}.`),
      ].filter((e) => e.value !== answer),
    };
  },
  check: (q) => {
    const row = DATES.find((d) => q.prompt.text.includes(`and ${d[0]},`));
    return ((amounts(q)[0] ?? NaN) * (percents(q)[0] ?? NaN) * (row?.[2] ?? NaN)) / 1200;
  },
});

const MONTHS_LEFT = [['1 July', 9], ['1 August', 8], ['1 October', 6], ['1 December', 4], ['1 January', 3]] as const;
const twoSeries = figureTemplate({
  id: 'A70.interest-of-a-year-with-a-new-issue',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const old = 1_00_000 * rng.int(5, 25);
    const fresh = 1_00_000 * rng.int(5, 25);
    const [r1, r2] = rng.shuffle([8, 9, 10, 11, 12]) as [number, number];
    const [day, m] = rng.pick(MONTHS_LEFT);
    const d = rng.pick([4, 5, 10]);
    const [a, b] = [debentureInterest(old, r1, 12), debentureInterest(fresh, r2, m)];
    if (!whole(b, a) || old === fresh) return null;
    return {
      text: `${pickCompany(rng)} began the year on 1 April with ${r1}% Debentures of ${rupees(old)}. On ${day} it issued ${r2}% Debentures with a face value of ${rupees(fresh)} at a discount of ${d}%. What interest does the year ended 31 March bear on both?`,
      conventions: [NO_TAX, 'The discount is not a part of the interest asked for.'],
      hints: ['Count the months of the new debentures up to 31 March.'],
      working: [
        { title: 'Old debentures', text: `${rupees(old)} × ${r1}% = ${rupees(a)}` },
        { title: 'New debentures', text: `${rupees(fresh)} × ${r2}% × ${m}/12 = ${rupees(b)}` },
        { title: 'Together', text: rupees(a + b) },
      ],
      explanation: 'Interest runs on the face value from the day of issue.',
      answer: a + b,
      errors: [
        err(a + debentureInterest(fresh, r2, 12), 'Took a full year on the new debentures.', `They have been outstanding only since ${day}.`, true),
        err(a + (b * (100 - d)) / 100, 'Worked the new interest on the issue price.', 'It is due on the face value.'),
        err(a + debentureInterest(fresh, r2, 12 - m), 'Counted the months before the issue.', 'Interest runs from the day of issue to 31 March.'),
        err(debentureInterest(old, r2, 12) + debentureInterest(fresh, r1, m), 'Exchanged the two rates.', 'Each series carries its own rate.'),
        err(a, 'Left out the new debentures.', 'They bear interest from the day of issue.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const m = MONTHS_LEFT.find(([d]) => q.prompt.text.includes(`On ${d} it`))?.[1] ?? NaN;
    const [a = NaN, b = NaN] = amounts(q);
    const [x = NaN, y = NaN] = percents(q);
    return (a * x) / 100 + (b * y * m) / 1200;
  },
});

const backToFace = figureTemplate({
  id: 'A70.face-value-from-the-interest-paid',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const nominal = 1_00_000 * rng.int(4, 30);
    const rate = rng.pick([8, 9, 10, 12]);
    const t = rng.pick([10, 20]);
    const p = rng.pick([-10, -20, 25]);
    const { net } = lessTax(debentureInterest(nominal, rate, 6), t);
    const half = net / (rate / 200);
    return {
      text: `${pickCompany(rng)} issued ${rate}% Debentures at ${at(p)}. For six months’ interest it sent cheques of ${rupees(net)} to the holders, after deducting tax at ${t}%. What is the face value of the debentures?`,
      hints: ['Go back in two steps: from the cheques to the interest, and from the interest to the face value.'],
      working: [
        { title: 'Interest before tax', text: `${rupees(net)} ÷ ${100 - t}% = ${rupees(net / (1 - t / 100))}` },
        { title: 'Interest for a year', text: rupees((2 * net) / (1 - t / 100)) },
        { title: 'Face value', text: `${rupees((2 * net) / (1 - t / 100))} ÷ ${rate}% = ${rupees(nominal)}` },
      ],
      explanation: 'The cheques are what is left after tax. The price of issue plays no part, because interest is worked on the face value.',
      answer: nominal,
      errors: [
        err(half, 'Took the cheques for the full interest.', `They are only ${100 - t}% of it. The rest was deducted as tax.`, true),
        err(nominal / 2, 'Used the rate of a full year for six months.', 'The cheques are for half a year, so double the interest before using the yearly rate.'),
        err((nominal * 100) / (100 + p), 'Divided by the price of issue as well.', 'Interest is worked on the face value, so the price does not enter.'),
        err((half * (100 + t)) / 100, `Added ${t}% to the cheques.`, `The tax is ${t}% of the full interest and not of the cheques. Divide by ${100 - t}%.`),
        err(2 * nominal, 'Doubled the interest twice.', 'Six months become a year in one step.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) * 20_000) / ((percents(q)[0] ?? NaN) * (100 - grab(q, /tax at (\d+)%/))),
});

// ---------------------------------------------------------------- c7: writing off

const START = [['1 July', 9], ['1 October', 6], ['1 January', 3]] as const;
const equal = figureTemplate({
  id: 'A70.loss-written-off-by-equal-amounts',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const nominal = 1_00_000 * rng.int(6, 40);
    const [d, back] = [rng.pick([2, 3, 4, 5, 6]), rng.pick([2, 3, 4, 5, 6])];
    const years = rng.pick([4, 5, 6, 8, 10]);
    const [day, m] = rng.pick(START);
    const i = debentureIssue({ nominal, discount: d, onRedemption: back });
    const answer = (i.loss * m) / (12 * years);
    if (!whole(answer / 10)) return null;
    return {
      text: `On ${day}, ${pickCompany(rng)} issued ${pickRate(rng)}% Debentures of ${rupees(nominal)} at a discount of ${d}%. All of them will be redeemed together after ${years} years at a premium of ${back}%. How much of the loss on issue is written off in the first year, which ends on 31 March?`,
      conventions: [USES_AS, LOSS_TOGETHER, 'The loss is written off to the Statement of Profit and Loss by equal amounts over the life of the debentures, month by month.'],
      hints: ['What is the whole loss, over how many months does it run, and how many of these fall in the first year?'],
      working: [
        { title: 'Loss on issue', text: `${rupees(nominal)} × (${d}% + ${back}%) = ${rupees(i.loss)}` },
        { title: 'For a full year', text: `${rupees(i.loss)} ÷ ${years} = ${rupees(i.loss / years)}` },
        { title: 'First year', text: `${m} months: ${rupees(answer)}` },
      ],
      explanation: 'The whole debt serves the company until the last day, so each month bears the same part of the loss.',
      answer,
      errors: [
        err(i.loss / years, 'Took a full year.', `The debentures were issued on ${day}, so the first year has only ${m} months of them.`, true),
        err((i.discount * m) / (12 * years), 'Left out the premium on redemption.', 'It is a part of the loss and is spread in the same way.'),
        err((i.onRedemption * m) / (12 * years), 'Left out the discount.', 'It is a part of the loss as well.'),
        err((i.loss * (12 - m)) / (12 * years), 'Counted the months before the issue.', `Only the ${m} months after ${day} count.`),
        err((i.loss * m) / (12 * (years - 1)), 'Spread the loss over one year too few.', `The debentures run for ${years} years.`),
      ].filter((e) => whole(e.value) && e.value !== answer),
    };
  },
  check: (q) => {
    const m = START.find(([d]) => q.prompt.text.startsWith(`On ${d},`))?.[1] ?? NaN;
    return (((amounts(q)[0] ?? NaN) * (grab(q, /discount of (\d+)%/) + grab(q, /premium of (\d+)%/))) / 100 / (grab(q, /after (\d+) years/) * 12)) * m;
  },
});

/** Debentures repaid by equal drawings in the last years of their life. */
const PLANS = [[4, 1], [4, 2], [5, 1], [5, 2], [5, 3], [6, 3], [6, 4]] as const;
const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'] as const;
const plan = (nominal: number, years: number, from: number) => {
  const n = years - from + 1;
  return outstandingEachYear(nominal, Array.from({ length: years }, (_, i) => (i + 1 >= from ? nominal / n : 0)));
};
const repaid = (years: number, from: number) => `They are redeemed at par by ${years - from + 1} equal drawings, at the end of the ${ORDINAL[from]} year and of each year after it up to the ${ORDINAL[years]}.`;
const BY_OUTSTANDING = 'The discount is written off in the ratio of the debentures outstanding during each year.';
const readPlan = (text: string): [number, number] => [ORDINAL.findIndex((w) => w && text.includes(`up to the ${w}.`)), ORDINAL.findIndex((w) => w && text.includes(`at the end of the ${w} year and`))];

const byOutstanding = figureTemplate({
  id: 'A70.discount-written-off-by-debentures-outstanding',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [years, from] = rng.pick(PLANS);
    const part = years - from + 1;
    const nominal = part * 1_00_000 * rng.int(2, 9);
    const d = rng.pick([3, 4, 5, 6, 8, 10]);
    const during = plan(nominal, years, from);
    const off = writeOff((nominal * d) / 100, during);
    const y = rng.int(1, years);
    const answer = off[y - 1] as number;
    const units = during.map((x) => (x * part) / nominal);
    const all = sum(units);
    if (!off.every((x) => whole(x)) || !whole(((nominal * d) / 100) / years)) return null;
    const discount = (nominal * d) / 100;
    return {
      text: `${pickCompany(rng)} issues ${pickRate(rng)}% Debentures of ${rupees(nominal)} on the first day of a year at a discount of ${d}%. ${repaid(years, from)} How much of the discount is written off in the ${ORDINAL[y]} year?`,
      conventions: [USES_AS, BY_OUTSTANDING],
      hints: ['Write down the debentures outstanding during each year. A drawing at the end of a year changes only the next one.'],
      working: [
        { title: 'Discount', text: `${rupees(nominal)} × ${d}% = ${rupees(discount)}` },
        { title: 'Ratio of the years', text: `${units.join(' : ')}, in all ${all}` },
        { title: `The ${ORDINAL[y]} year`, text: `${rupees(discount)} × ${units[y - 1]}/${all} = ${rupees(answer)}` },
      ],
      explanation: 'A year that has the use of more borrowed money bears more of its cost.',
      answer,
      errors: [
        err(discount / years, 'Divided the discount equally.', 'The debt becomes smaller with each drawing, and the note asks for the ratio of the sums outstanding.', true),
        ...(y < years ? [err(off[y] as number, 'Used the debentures left after the drawing at the end of the year.', 'The drawing comes at the end, so it does not lower the debt during this year.')] : []),
        ...(y > 1 ? [err(off[y - 2] as number, 'Used the debentures of the year before.', 'Take off the drawing made at the end of that year.')] : []),
        err((discount * (years - y + 1)) / ((years * (years + 1)) / 2), 'Let the debt fall from the first year.', `The first drawing comes at the end of the ${ORDINAL[from]} year.`),
        err(discount / part, 'Divided the discount by the number of drawings.', 'Every year in which the debt exists bears a part.'),
        err((discount * (units[y - 1] as number)) / (all + part), 'Added one year too many to the ratio.', 'Count each year once.'),
      ].filter((e) => whole(e.value) && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => {
    const [years, from] = readPlan(q.prompt.text);
    const y = ORDINAL.findIndex((w) => w && q.prompt.text.includes(`written off in the ${w} year`));
    const w = Array.from({ length: years }, (_, i) => Math.min(years - from + 1, years - i));
    return ((amounts(q)[0] ?? NaN) * grab(q, /discount of (\d+)%/) * (w[y - 1] ?? NaN)) / 100 / sum(w);
  },
});

const balance = figureTemplate({
  id: 'A70.discount-still-to-be-written-off',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [years, from] = rng.pick(PLANS);
    const part = years - from + 1;
    const nominal = part * 1_00_000 * rng.int(2, 9);
    const d = rng.pick([3, 4, 5, 6, 8, 10]);
    const discount = (nominal * d) / 100;
    const during = plan(nominal, years, from);
    const off = writeOff(discount, during);
    const y = rng.int(1, years - 2);
    const gone = sum(off.slice(0, y));
    const answer = discount - gone;
    const units = during.map((x) => (x * part) / nominal);
    if (!off.every((x) => whole(x)) || Math.abs(gone - answer) < 1) return null;
    return {
      text: `${pickCompany(rng)} issues ${pickRate(rng)}% Debentures of ${rupees(nominal)} on the first day of a year at a discount of ${d}%. ${repaid(years, from)} What balance does Discount on Issue of Debentures Account show at the end of the ${ORDINAL[y]} year?`,
      conventions: [USES_AS, BY_OUTSTANDING],
      hints: ['Which years still have to bear a part of the discount?'],
      working: [
        { title: 'Discount', text: `${rupees(nominal)} × ${d}% = ${rupees(discount)}` },
        { title: 'Ratio of the years', text: `${units.join(' : ')}, in all ${sum(units)}` },
        { title: 'Balance', text: `The ${years - y} years still to come: ${rupees(discount)} × ${sum(units.slice(y))}/${sum(units)} = ${rupees(answer)}` },
      ],
      explanation: 'The balance is the part of the years to come. It is shown among the other assets: the sum for the next twelve months as current, and the rest as non-current.',
      answer,
      errors: [
        err((discount * (years - y)) / years, 'Wrote the discount off equally.', 'The note asks for the ratio of the debentures outstanding.', true),
        err(gone, 'Gave what has been written off.', 'The question asks for what is left.'),
        err(discount - sum(off.slice(0, y - 1)), 'Gave the balance at the beginning of the year.', `The ${ORDINAL[y]} year has to bear its own part first.`),
        err(discount - sum(off.slice(0, y + 1)), 'Wrote off one year too many.', `Only ${y === 1 ? 'one year has' : `${y} years have`} passed.`),
        err(discount - (off[y - 1] as number), 'Wrote off only the last year.', 'All years up to that date have borne a part.'),
      ].filter((e) => whole(e.value) && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => {
    const [years, from] = readPlan(q.prompt.text);
    const y = ORDINAL.findIndex((w) => w && q.prompt.text.includes(`at the end of the ${w} year?`));
    const w = Array.from({ length: years }, (_, i) => Math.min(years - from + 1, years - i));
    return ((amounts(q)[0] ?? NaN) * grab(q, /discount of (\d+)%/) * sum(w.slice(y))) / 100 / sum(w);
  },
});

export const figureTemplates: Template[] = [
  cash, allotment, forAsset, halfYear, netInterest,
  loss, forBusiness, accrued, twoSeries, equal,
  discountToSeller, collateral, backToFace, byOutstanding, balance,
].map(twoMarks);
