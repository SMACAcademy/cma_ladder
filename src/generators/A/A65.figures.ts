/**
 * A65 figure templates: shares for an asset, over-subscription and pro-rata allotment, interest on calls, forfeiture with and
 * without a premium, and reissue. Each `check` works the figure again from the printed question.
 */
import { interestOnCalls, reissueEntry, sharesAppliedFor, splitApplicationMoney, type AllotmentCategory } from '@/engine/accounting/shareCapital';
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, err, figureTemplate, grab, money, percents, rupees, val } from '../C/costing.shared';
import { nos, pickCompany, pickPerson, pickTwoPeople, sharesIn, twoMarks, whole } from './company.shared';

export const EXCESS_TO_ALLOTMENT = 'Excess application money is kept and used on allotment.';
const EXCESS_IS_CAPITAL = 'Excess application money is taken as paid towards share capital, not towards the premium.';

// ---------------------------------------------------------------- terms of an issue

interface Terms {
  face: number;
  premium: number;
  application: number;
  /** Capital in the allotment money. */
  allotCapital: number;
  allotment: number;
  call: number;
}
/** An issue at a premium that is payable with allotment, and one call. */
export function pickTerms(rng: Rng): Terms {
  const k = rng.pick([1, 1, 10]);
  const [a, b] = [rng.int(2, 4), rng.int(2, 4)];
  const premium = rng.int(1, 5);
  return { face: 10 * k, premium: premium * k, application: a * k, allotCapital: b * k, allotment: (b + premium) * k, call: (10 - a - b) * k };
}
const ROWS = { application: 'On application', allotment: 'On allotment, premium included', call: 'On first and final call' } as const;
const termsTable = (t: Terms): Table => money([[ROWS.application, t.application], [ROWS.allotment, t.allotment], [ROWS.call, t.call]], ['Payable', 'For each share']);
const termsOf = (q: McqQuestion) => ({ a: val(q, ROWS.application), b: val(q, ROWS.allotment), c: val(q, ROWS.call) });
const issueText = (company: string, t: Terms, shares: number) => `${company} offers ${nos(shares)} equity shares of ${rupees(t.face)} each at a premium of ${rupees(t.premium)}, payable as shown.`;

/** Applied to allotted, in lowest terms. */
const RATIOS = [[5, 4], [6, 5], [4, 3], [3, 2], [7, 5], [8, 5]] as const;
/** An over-subscribed issue: some applications are refused and the rest share the issue pro rata. */
function pickCrowd(rng: Rng) {
  const [p, q] = rng.pick(RATIOS);
  const shares = 1000 * q * rng.int(2, 12);
  const kept = (shares / q) * p;
  const refused = 1000 * rng.int(2, 9);
  return { p, q, shares, kept, refused, all: kept + refused, group: { applied: kept, allotted: shares } as AllotmentCategory };
}

// ---------------------------------------------------------------- c7: shares for assets

const ASSETS = ['a machine', 'a warehouse', 'a plot of land', 'office furniture', 'a fleet of vans', 'a patent'] as const;
const forAsset = figureTemplate({
  id: 'A65.shares-issued-for-an-asset',
  conceptId: 'c7',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const p = rng.pick([20, 25, 50, 60]);
    const face = rng.pick([10, 100]);
    const n = (face === 10 ? 3000 : 300) * rng.int(4, 20);
    const price = (face * (100 + p)) / 100;
    const cost = n * price;
    return {
      text: `${pickCompany(rng)} buys ${rng.pick(ASSETS)} for ${rupees(cost)} and pays in fully paid equity shares of ${rupees(face)} each, issued at a premium of ${p}%. How many shares does the seller receive?`,
      hints: ['What is one share worth in this deal?'],
      working: [
        { title: 'Issue price', text: `${rupees(face)} + ${p}% = ${rupees(price)}` },
        { title: 'Shares', text: `${rupees(cost)} ÷ ${rupees(price)} = ${nos(n)}` },
      ],
      explanation: 'The asset is paid for at the issue price of the shares, so the price is divided by face value and premium together.',
      answer: n,
      errors: [
        err(cost / face, 'Divided by the face value.', 'Each share pays for its premium as well.', true),
        err(cost / ((face * (100 - p)) / 100), 'Took the premium off the face value.', 'A premium is added to it.'),
        err((cost * (100 - p)) / 100 / face, 'Took the premium off the cost of the asset.', 'The percentage is on the face value of a share.'),
        err((cost * (100 + p)) / 100 / face, 'Added the premium to the cost of the asset.', 'The seller is paid the agreed price and no more.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [cost = NaN, face = NaN] = amounts(q);
    return cost / (face * (1 + (percents(q)[0] as number) / 100));
  },
});

const vendorPremium = figureTemplate({
  id: 'A65.premium-in-shares-issued-to-a-seller',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const face = rng.pick([10, 100]);
    const k = face / 10;
    const premium = rng.pick([2, 3, 4, 5, 6]) * k;
    const n = (1000 * rng.int(10, 40)) / k;
    const cash = 10_000 * rng.int(4, 16);
    const inShares = n * (face + premium);
    const price = inShares + cash;
    const debts = 10_000 * rng.int(3, 12);
    const assets = price + debts;
    const [company, seller] = [pickCompany(rng), pickPerson(rng)];
    return {
      text: `${company} takes over the business of ${seller}: assets agreed at ${rupees(assets)} and creditors of ${rupees(debts)}. It pays their net value: ${rupees(cash)} in cash and the rest in equity shares of ${rupees(face)} each, issued at ${rupees(face + premium)}. How much is credited to Securities Premium?`,
      hints: ['First find what the shares have to pay for.'],
      working: [
        { title: 'Price', text: `${rupees(assets)} − ${rupees(debts)} = ${rupees(price)}` },
        { title: 'Paid in shares', text: `${rupees(price)} − ${rupees(cash)} = ${rupees(inShares)}, or ${nos(n)} shares` },
        { title: 'Premium', text: `${nos(n)} × ${rupees(premium)} = ${rupees(n * premium)}` },
      ],
      explanation: 'The shares are recorded at their issue price: the face value as capital, and the rest as securities premium.',
      answer: n * premium,
      errors: [
        err((inShares / face) * premium, 'Divided by the face value to find the number of shares.', 'The shares are issued at the higher price, so fewer are needed.', true),
        ...rng.shuffle([
          err((price / (face + premium)) * premium, 'Left out the cash.', 'A part of the price is paid in cash.'),
          err(((assets - cash) / (face + premium)) * premium, 'Left out the creditors that were taken over.', 'The price is the net value.'),
          err(n * face, 'Gave the share capital.', 'Capital takes the face value, and the premium is credited apart.'),
        ]).slice(0, 1),
        ...(inShares > debts ? [err(((inShares - debts) / (face + premium)) * premium, 'Deducted the creditors twice.', 'The net value is already after them.')] : []),
        ...(inShares > cash ? [err(((inShares - cash) / (face + premium)) * premium, 'Deducted the cash twice.', 'It is paid once.')] : []),
        err((assets / (face + premium)) * premium, 'Worked on the assets alone.', 'Creditors and cash meet a part of them.'),
      ],
    };
  },
  check: (q) => {
    const [assets = NaN, debts = NaN, cash = NaN, face = NaN, issue = NaN] = amounts(q);
    return ((assets - debts - cash) * (issue - face)) / issue;
  },
});

// ---------------------------------------------------------------- c3: pro-rata allotment

const appliedFor = figureTemplate({
  id: 'A65.shares-applied-for',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const c = pickCrowd(rng);
    const s = c.q * 20 * rng.int(2, 15);
    const answer = sharesAppliedFor(s, c.group);
    const who = pickPerson(rng);
    return {
      text: `${pickCompany(rng)} offers ${nos(c.shares)} shares and receives applications for ${nos(c.all)} shares. Applications for ${nos(c.refused)} shares are refused, and the other applicants are allotted shares pro rata. ${who} is allotted ${nos(s)} shares. For how many shares had ${who} applied?`,
      hints: ['Compare the shares allotted with the applications that shared in them.'],
      working: [
        { title: 'Applications that shared in the issue', text: `${nos(c.all)} − ${nos(c.refused)} = ${nos(c.kept)}` },
        { title: 'Applied for', text: `${nos(s)} × ${nos(c.kept)} ÷ ${nos(c.shares)} = ${nos(answer)}` },
      ],
      explanation: `For every ${c.p} shares applied for, ${c.q} were allotted.`,
      answer,
      errors: [
        err((s * c.all) / c.shares, 'Counted the applications that were refused.', 'Those applicants have no part in the pro-rata allotment.', true),
        err((s * c.shares) / c.kept, 'Turned the ratio round.', 'In a pro-rata allotment a person gets fewer shares than the number applied for.'),
        err((s * c.kept) / c.all, 'Compared the applications kept with all the applications.', 'The ratio is between applications and shares allotted.'),
        err(s + (s * c.refused) / c.shares, 'Added a part for the applications refused.', 'They were turned away in full.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [shares = NaN, all = NaN, refused = NaN, s = NaN] = sharesIn(q);
    return (s * (all - refused)) / shares;
  },
});

const cashOnAllotment = figureTemplate({
  id: 'A65.cash-on-allotment',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [c, t] = [pickCrowd(rng), pickTerms(rng)];
    const u = splitApplicationMoney(c.group, { application: t.application, allotment: t.allotment, calls: [t.call] }, false);
    if (u.refund > 0) return null;
    return {
      text: `${issueText(pickCompany(rng), t, c.shares)} Applications come in for ${nos(c.all)} shares. Applications for ${nos(c.refused)} shares are refused and their money is returned. The rest are allotted shares pro rata. All shareholders pay on time. How much cash is received on allotment?`,
      tables: [termsTable(t)],
      conventions: [EXCESS_TO_ALLOTMENT],
      hints: ['Some of the allotment money is already with the company.'],
      working: [
        { title: 'Allotment money due', text: `${nos(c.shares)} × ${rupees(t.allotment)} = ${rupees(u.allotmentDue)}` },
        { title: 'Excess application money', text: `(${nos(c.kept)} − ${nos(c.shares)}) × ${rupees(t.application)} = ${rupees(u.excess)}` },
        { title: 'Cash', text: `${rupees(u.allotmentDue)} − ${rupees(u.excess)} = ${rupees(u.allotmentLeft)}` },
      ],
      explanation: 'The applicants who shared in the issue paid for more shares than they got. That money meets a part of the allotment.',
      answer: u.allotmentLeft,
      errors: [
        err(u.allotmentDue, 'Left out the excess application money.', 'It was kept to be used on allotment.', true),
        err(u.allotmentDue - (c.all - c.shares) * t.application, 'Used the money of the refused applicants as well.', 'Their money was returned.'),
        err(c.shares * t.allotCapital - u.excess, 'Left out the premium.', 'It is payable with the allotment money.'),
        err(u.allotmentDue + u.excess, 'Added the excess to the money due.', 'It has already been paid, so it lowers what is still to come.'),
        err(u.allotmentDue - (c.kept - c.shares) * t.allotment, 'Worked the excess at the allotment rate.', 'It was paid at the application rate.'),
      ],
    };
  },
  check: (q) => {
    const [shares = NaN, all = NaN, refused = NaN] = sharesIn(q);
    const { a, b } = termsOf(q);
    return shares * b - (all - refused - shares) * a;
  },
});

const cashWithDefault = figureTemplate({
  id: 'A65.cash-on-allotment-when-one-holder-fails',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [c, t] = [pickCrowd(rng), pickTerms(rng)];
    const s = c.shares / (c.q === 3 || c.q === 2 ? 20 : 25);
    const u = splitApplicationMoney(c.group, { application: t.application, allotment: t.allotment, calls: [t.call] }, false);
    const his = s * t.allotment - (sharesAppliedFor(s, c.group) - s) * t.application;
    if (u.refund > 0 || !whole(his, s, sharesAppliedFor(s, c.group))) return null;
    const answer = u.allotmentLeft - his;
    const who = pickPerson(rng);
    return {
      text: `${issueText(pickCompany(rng), t, c.shares)} Applicants for ${nos(c.kept)} shares are allotted these shares pro rata, and all other applications are refused. ${who}, who is allotted ${nos(s)} shares, does not pay the allotment money. All others pay. How much cash is received on allotment?`,
      tables: [termsTable(t)],
      conventions: [EXCESS_TO_ALLOTMENT],
      hints: [`${who} has paid a part of the allotment money already. How large is it?`],
      working: [
        { title: 'Due from all, after the excess', text: `${rupees(u.allotmentDue)} − ${rupees(u.excess)} = ${rupees(u.allotmentLeft)}` },
        { title: `Due from ${who}`, text: `${nos(s)} × ${rupees(t.allotment)} − ${nos(sharesAppliedFor(s, c.group) - s)} × ${rupees(t.application)} = ${rupees(his)}` },
        { title: 'Cash', text: `${rupees(u.allotmentLeft)} − ${rupees(his)} = ${rupees(answer)}` },
      ],
      explanation: `What is missing is the sum that ${who} still had to pay, after the excess application money on the same shares.`,
      answer,
      errors: [
        err(u.allotmentLeft - s * t.allotment, `Deducted the full allotment money of ${who}.`, 'The excess application money on these shares had met a part of it.', true),
        err(u.allotmentLeft, `Left out the sum that ${who} did not pay.`, 'It is in arrears and has not come in.'),
        err((c.shares - s) * t.allotment, 'Left out the excess application money.', 'It was kept, so less has to be paid on allotment.'),
        err((c.shares - s) * t.allotCapital - ((c.shares - s) / c.shares) * u.excess, 'Left out the premium.', 'It is part of the allotment money.'),
        err(u.allotmentLeft - s * t.allotment - (sharesAppliedFor(s, c.group) - s) * t.application, 'Added the excess on these shares to the arrears.', 'It lowers the arrears.'),
      ],
    };
  },
  check: (q) => {
    const [shares = NaN, kept = NaN, s = NaN] = sharesIn(q);
    const { a, b } = termsOf(q);
    return ((shares * b - (kept - shares) * a) * (shares - s)) / shares;
  },
});

const refund = figureTemplate({
  id: 'A65.refund-with-several-groups',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const keep = rng.bool();
    const unit = 1000 * rng.int(1, 4);
    const first = { applied: 2 * unit * rng.int(2, 5), allotted: 0 };
    first.allotted = first.applied;
    const second = { applied: 6 * unit * rng.int(2, 4), allotted: 0 };
    second.allotted = second.applied / 2;
    const third = { applied: 40 * unit, allotted: (40 * unit) / rng.pick([5, 8, 10]) };
    const groups = [first, second, third];
    const terms = { application: t.application, allotment: t.allotment, calls: [t.call] };
    const splits = (k: boolean) => groups.map((g) => splitApplicationMoney(g, terms, k));
    const refundOf = (k: boolean) => splits(k).reduce((x, u) => x + u.refund, 0);
    const answer = refundOf(keep);
    const u = splits(keep);
    const surplus = u.reduce((x, y) => x + y.excess, 0);
    const [own, other] = [u[2]!, u[1]!];
    if (answer <= 0 || refundOf(!keep) <= 0 || other.refund > 0) return null;
    const pooled = surplus - u.reduce((x, y) => x + y.allotmentDue, 0);
    return {
      text: `${issueText(pickCompany(rng), t, groups.reduce((x, g) => x + g.allotted, 0))} The applications are dealt with in three groups. How much application money is returned?`,
      tables: [termsTable(t), table(['Group', 'Shares applied for', 'Shares allotted'], groups.map((g, i) => [['First', 'Second', 'Third'][i] as string, nos(g.applied), nos(g.allotted)]))],
      conventions: [keep ? 'Excess application money is kept for allotment and for the call. What is left after both is returned.' : 'Excess application money is kept for allotment only. What is left after that is returned.'],
      hints: ['Work group by group. Only one of them has more than it can use.'],
      working: [
        { title: 'Third group: excess', text: `(${nos(third.applied)} − ${nos(third.allotted)}) × ${rupees(t.application)} = ${rupees(own.excess)}` },
        { title: keep ? 'Used on allotment and the call' : 'Used on allotment', text: `${nos(third.allotted)} × ${rupees(t.allotment + (keep ? t.call : 0))} = ${rupees(own.toAllotment + own.toCalls)}` },
        { title: 'Returned', text: `${rupees(own.excess)} − ${rupees(own.toAllotment + own.toCalls)} = ${rupees(answer)}` },
      ],
      explanation: 'The second group’s excess is all used on its own allotment. The excess of one group cannot pay the dues of another.',
      answer,
      errors: [
        err(refundOf(!keep), keep ? 'Returned the money that was kept for the call.' : 'Kept money for the call as well.', keep ? 'The terms let the company keep it for allotment and for the call.' : 'The terms let the company keep it for allotment only.', true),
        err(own.excess, 'Returned all the excess of the third group.', 'A part of it is kept for later dues on the shares allotted.'),
        err(surplus, 'Returned the excess of every group.', 'It is kept so far as money is still due on the shares allotted.'),
        err(pooled, 'Set all the excess against the allotment money of all the groups.', 'Each group’s excess belongs to its own applicants.'),
        err(own.received - own.toAllotment - own.toCalls, 'Did not deduct the application money on the shares allotted.', 'That comes first.'),
      ],
    };
  },
  check: (q) => {
    const { a, b, c } = termsOf(q);
    const dues = b + (/for the call/.test(q.conventions[0] ?? '') ? c : 0);
    return ['First', 'Second', 'Third'].reduce((x, g) => x + Math.max(0, (val(q, g, 1) - val(q, g, 2)) * a - val(q, g, 2) * dues), 0);
  },
});

// ---------------------------------------------------------------- c4: interest on calls

const DUE = ['1 May 2026', '1 June 2026', '1 July 2026', '1 August 2026', '1 September 2026', '1 October 2026', '1 November 2026', '1 December 2026'] as const;
const monthOf = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/1 (May|June|July|August|September|October|November|December) 2026/g)].map((m) => ['May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(m[1] ?? ''));

const lateCall = figureTemplate({
  id: 'A65.interest-on-a-late-call',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const silent = rng.bool();
    const own = rng.pick([6, 8, 9]);
    const r = silent ? 10 : own;
    const months = rng.int(2, 5);
    const from = rng.int(0, 7 - months);
    const s = 100 * rng.int(6, 40);
    const c = rng.pick([20, 25, 30, 40]);
    const sum = s * c;
    const answer = interestOnCalls(sum, r, months);
    const who = pickPerson(rng);
    if (!whole(answer)) return null;
    return {
      text: `A call of ${rupees(c)} on shares of ${rupees(100)} each falls due on ${DUE[from]}. ${who} holds ${nos(s)} shares and pays the call on ${DUE[from + months]}. ${silent ? 'The company has adopted Table F without change. What is the most interest that it can charge?' : `The articles fix interest at ${own}% a year on calls in arrears. How much interest is due?`}`,
      conventions: ['Interest is simple and is worked by the month.'],
      hints: [silent ? 'Table F names one upper rate for late calls and another for calls paid early.' : 'Whose rate counts, that of the articles or that of Table F?'],
      working: [
        { title: 'Call in arrears', text: `${nos(s)} × ${rupees(c)} = ${rupees(sum)}` },
        { title: 'Interest', text: `${rupees(sum)} × ${r}% × ${months} ÷ 12 = ${rupees(answer)}` },
      ],
      explanation: silent ? 'Under Table F the rate on calls in arrears may not be more than 10% a year. The Board may fix a lower one or waive the interest.' : 'The articles have a rate of their own, so Table F is not needed.',
      answer,
      errors: [
        silent ? err(interestOnCalls(sum, 12, months), 'Used 12%.', 'That is the upper rate of Table F for calls paid in advance.', true) : err(interestOnCalls(sum, 10, months), 'Used the 10% of Table F.', 'The articles fix a rate, and it comes first.', true),
        err(interestOnCalls(sum, r, 12), 'Charged a full year.', 'Interest runs only from the due date to the day of payment.'),
        err(interestOnCalls(sum, r, months + 1), 'Counted one month too many.', 'From the first of one month to the first of another, count the months between.'),
        err(interestOnCalls(s * 100, r, months), 'Worked on the face value.', 'Only the call is in arrears.'),
        err(interestOnCalls(sum, r, months - 1), 'Counted one month too few.', 'From the first of one month to the first of another, count the months between.'),
      ],
    };
  },
  check: (q) => {
    const [from = NaN, to = NaN] = monthOf(q);
    const r = percents(q)[0] ?? 10;
    return ((sharesIn(q)[0] as number) * (amounts(q)[0] as number) * r * (to - from)) / 1200;
  },
});

const CALL_TABLE = { first: 'First call', last: 'Second and final call' } as const;
const earlyCalls = figureTemplate({
  id: 'A65.interest-on-calls-paid-early',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const start = rng.int(0, 2);
    const m1 = rng.int(1, 2);
    const m2 = m1 + rng.int(1, 3);
    const r = rng.pick([6, 8, 9, 12]);
    const s = 100 * rng.int(6, 30);
    const [c1, c2] = [rng.pick([20, 25, 30]), rng.pick([15, 20, 25, 30])];
    const i = (sum: number, m: number) => interestOnCalls(sum * s, r, m);
    const answer = i(c1, m1) + i(c2, m2);
    if (!whole(i(c1, m1), i(c2, m2))) return null;
    const who = pickPerson(rng);
    return {
      text: `${who} holds ${nos(s)} shares in ${pickCompany(rng)}. On ${DUE[start]} ${who} pays the allotment money and, with it, both the calls that have yet to be made. The articles allow this and fix interest at ${r}% a year on calls paid in advance. How much interest does the company owe ${who}?`,
      tables: [table(['Call', 'For each share', 'Due on'], [[CALL_TABLE.first, rupees(c1), DUE[start + m1] as string], [CALL_TABLE.last, rupees(c2), DUE[start + m2] as string]])],
      conventions: ['Interest is simple and is worked by the month, up to the day on which each call falls due.'],
      hints: ['The two calls were early by different times.'],
      working: [
        { title: CALL_TABLE.first, text: `${nos(s)} × ${rupees(c1)} × ${r}% × ${m1} ÷ 12 = ${rupees(i(c1, m1))}` },
        { title: CALL_TABLE.last, text: `${nos(s)} × ${rupees(c2)} × ${r}% × ${m2} ÷ 12 = ${rupees(i(c2, m2))}` },
        { title: 'Interest', text: `${rupees(i(c1, m1))} + ${rupees(i(c2, m2))} = ${rupees(answer)}` },
      ],
      explanation: 'Each sum earns interest from the day it was received to the day it would have been due.',
      answer,
      errors: [
        err(i(c1 + c2, m2), 'Let both calls earn interest up to the last due date.', 'The first call is no longer in advance once it falls due.', true),
        err(i(c1 + c2, m1), 'Stopped the interest on both calls at the first due date.', 'The last call is still in advance after that.'),
        err(i(c2, m2), 'Left out the first call.', 'It too was paid before it was due.'),
        err(i(c1, m1) + i(c2, m2 - m1), 'Started the interest on the last call only when the first fell due.', 'It was with the company from the day of payment.'),
        err(interestOnCalls((c1 + c2) * s, r, m1 + m2), 'Added the months together.', 'Each call has its own time.'),
      ],
    };
  },
  check: (q) => {
    const at = (d: string) => (DUE as readonly string[]).indexOf(d);
    const from = at(/On (1 \w+ 2026)/.exec(q.prompt.text)?.[1] ?? '');
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.reduce((x, r) => x + Number(r[1]?.replace(/\D/g, '')) * (at(r[2] ?? '') - from), 0) * (sharesIn(q)[0] as number) * ((percents(q)[0] as number) / 1200);
  },
});

const lateAllotment = figureTemplate({
  id: 'A65.interest-when-excess-money-was-held',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [c, t] = [pickCrowd(rng), pickTerms(rng)];
    const s = c.q * 100 * rng.int(1, 6);
    const applied = sharesAppliedFor(s, c.group);
    const late = s * t.allotment - (applied - s) * t.application;
    const [m2, gap] = [rng.int(1, 3), rng.int(1, 3)];
    const start = rng.int(0, 1);
    const r = rng.pick([5, 6, 8, 9, 10]);
    const i1 = interestOnCalls(late, r, gap + m2);
    const i2 = interestOnCalls(s * t.call, r, m2);
    if (late <= 0 || !whole(i1, i2)) return null;
    const who = pickPerson(rng);
    return {
      text: `${issueText(pickCompany(rng), t, c.shares)} Applicants for ${nos(c.kept)} shares are allotted these shares pro rata. ${who}, who is allotted ${nos(s)} shares, pays neither the allotment money, due on ${DUE[start]}, nor the call, due on ${DUE[start + gap]}. ${who} pays both on ${DUE[start + gap + m2]}, with interest at ${r}% a year under the articles. How much is the interest?`,
      tables: [termsTable(t)],
      conventions: [EXCESS_TO_ALLOTMENT, 'Interest is simple and is worked by the month.'],
      hints: ['How much allotment money was truly unpaid?', 'The two sums were late for different times.'],
      working: [
        { title: 'Allotment money unpaid', text: `${nos(s)} × ${rupees(t.allotment)} − ${nos(applied - s)} × ${rupees(t.application)} = ${rupees(late)}` },
        { title: 'Interest on it', text: `${rupees(late)} × ${r}% × ${gap + m2} ÷ 12 = ${rupees(i1)}` },
        { title: 'Interest on the call', text: `${rupees(s * t.call)} × ${r}% × ${m2} ÷ 12 = ${rupees(i2)}` },
        { title: 'Interest', text: `${rupees(i1)} + ${rupees(i2)} = ${rupees(i1 + i2)}` },
      ],
      explanation: 'Interest is due only on what was unpaid. The excess application money had met a part of the allotment.',
      answer: i1 + i2,
      errors: [
        err(interestOnCalls(s * t.allotment, r, gap + m2) + i2, 'Charged interest on the full allotment money.', 'A part of it was covered by the excess application money.', true),
        err(interestOnCalls(late + s * t.call, r, gap + m2), 'Charged both sums from the date of allotment.', 'The call fell due later.'),
        err(interestOnCalls(late + s * t.call, r, m2), 'Charged both sums from the date of the call.', 'The allotment money was late for longer.'),
        err(i1, 'Left out the call.', 'It was paid late as well.'),
        err(i2, 'Left out the allotment money.', 'It was late for the longer time.'),
      ],
    };
  },
  check: (q) => {
    const [shares = NaN, kept = NaN, s = NaN] = sharesIn(q);
    const { a, b, c } = termsOf(q);
    const [d1 = NaN, d2 = NaN, d3 = NaN] = monthOf(q);
    const r = grab(q, /interest at (\d+)% a year/);
    const late = s * b - ((s * kept) / shares - s) * a;
    return (late * (d3 - d1) + s * c * (d3 - d2)) * (r / 1200);
  },
});

// ---------------------------------------------------------------- c5: forfeiture

const atPar = figureTemplate({
  id: 'A65.sum-forfeited-at-par',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([1, 10]);
    const calledUp = rng.pick([7, 8, 9]);
    const paid = rng.int(2, calledUp - 2);
    const s = 50 * rng.int(4, 40);
    if (2 * paid === calledUp || calledUp - paid === 10 - calledUp) return null;
    return {
      text: `${pickCompany(rng)} has called up ${rupees(calledUp * k)} on its equity shares of ${rupees(10 * k)} each, issued at par. It forfeits ${nos(s)} shares on which only ${rupees(paid * k)} a share has been paid. How much is credited to Forfeited Shares?`,
      hints: ['What has the company received on these shares and will keep?'],
      working: [{ title: 'Received and kept', text: `${nos(s)} × ${rupees(paid * k)} = ${rupees(s * paid * k)}` }],
      explanation: `Share Capital is debited with the ${rupees(calledUp * k)} called up. ${rupees((calledUp - paid) * k)} a share is unpaid and clears the arrears, and the money received goes to Forfeited Shares.`,
      answer: s * paid * k,
      errors: [
        err(s * (calledUp - paid) * k, 'Credited the sum that is unpaid.', 'That is credited to Calls in Arrears.', true),
        err(s * calledUp * k, 'Took all that was called up.', 'That is the debit to Share Capital. Only the part received is kept.'),
        err(s * (10 - paid) * k, 'Took the face value less the money received.', 'That is what is missing, and a part of it was never called.'),
        err(s * 10 * k, 'Took the face value.', 'The holder had not paid it.'),
      ],
    };
  },
  check: (q) => (sharesIn(q)[0] as number) * (amounts(q)[2] as number),
});

const withPremium = figureTemplate({
  id: 'A65.sum-forfeited-when-the-premium-was-paid',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const s = 50 * rng.int(4, 40);
    const capital = t.application + t.allotCapital;
    if (capital === t.call || t.premium === t.call) return null;
    const who = pickPerson(rng);
    return {
      text: `${pickCompany(rng)} issued equity shares of ${rupees(t.face)} each at a premium of ${rupees(t.premium)}, payable as shown. ${who} paid the application and allotment money on ${nos(s)} shares but not the call. The shares are forfeited. How much is credited to Forfeited Shares?`,
      tables: [termsTable(t)],
      hints: ['Which part of the money received was capital?'],
      working: [
        { title: 'Received for each share', text: `${rupees(t.application)} + ${rupees(t.allotment)} = ${rupees(t.application + t.allotment)}, of which ${rupees(t.premium)} is premium` },
        { title: 'Capital received', text: `${nos(s)} × ${rupees(capital)} = ${rupees(s * capital)}` },
      ],
      explanation: 'The premium has been received, so it stays in Securities Premium. Only the capital received moves to Forfeited Shares.',
      answer: s * capital,
      errors: [
        err(s * (t.application + t.allotment), 'Counted the premium as well.', 'It has been received and stays in Securities Premium.', true),
        err(s * t.call, 'Took the call that was not paid.', 'That is credited to the arrears.'),
        err(s * t.application, 'Counted the application money only.', 'The allotment money was paid too.'),
        err(s * t.face, 'Took the face value.', 'The call was never received.'),
      ],
    };
  },
  check: (q) => {
    const { a, b } = termsOf(q);
    return (sharesIn(q)[0] as number) * (a + b - (amounts(q)[1] as number));
  },
});

const afterProRata = figureTemplate({
  id: 'A65.sum-forfeited-after-a-pro-rata-allotment',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [c, t] = [pickCrowd(rng), pickTerms(rng)];
    const s = c.q * 20 * rng.int(2, 12);
    const applied = sharesAppliedFor(s, c.group);
    const paid = applied * t.application;
    if (paid >= s * (t.application + t.allotCapital)) return null;
    const unpaid = s * (t.face + t.premium) - paid;
    const who = pickPerson(rng);
    return {
      text: `${issueText(pickCompany(rng), t, c.shares)} Of the applications for ${nos(c.all)} shares, those for ${nos(c.refused)} shares are refused, and the rest are allotted the issue pro rata. ${who}, who is allotted ${nos(s)} shares, pays nothing after the application. After the call the shares are forfeited. How much is credited to Forfeited Shares?`,
      tables: [termsTable(t)],
      conventions: [EXCESS_TO_ALLOTMENT, EXCESS_IS_CAPITAL],
      hints: [`How much money did ${who} send with the application?`],
      working: [
        { title: 'Shares applied for', text: `${nos(s)} × ${nos(c.kept)} ÷ ${nos(c.shares)} = ${nos(applied)}` },
        { title: 'Received', text: `${nos(applied)} × ${rupees(t.application)} = ${rupees(paid)}` },
      ],
      explanation: `All of it counts as capital, so all of it is forfeited. The premium of ${rupees(s * t.premium)} was never received, and Securities Premium is debited to cancel it.`,
      answer: paid,
      errors: [
        err(s * t.application, 'Counted application money on the shares allotted only.', 'More was sent, and the excess was kept.', true),
        err(((s * c.all) / c.shares) * t.application, 'Used all the applications to find the ratio.', 'Those that were refused had no part in the allotment.'),
        err(unpaid, 'Took the sum that was not paid.', 'It is credited to the arrears.'),
        err(paid + s * t.premium, 'Added the premium.', 'It was never received.'),
        err((applied - s) * t.application, 'Counted only the excess application money.', 'The application money on the shares allotted was received too.'),
      ],
    };
  },
  check: (q) => {
    const [shares = NaN, all = NaN, refused = NaN, s = NaN] = sharesIn(q);
    return ((s * (all - refused)) / shares) * termsOf(q).a;
  },
});

// ---------------------------------------------------------------- c6: reissue

const lowest = figureTemplate({
  id: 'A65.lowest-reissue-price',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([1, 10]);
    const [paid, premium] = [rng.pick([2, 3, 4, 6, 7, 8]), rng.int(1, 4)];
    const s = 50 * rng.int(4, 40);
    return {
      text: `${pickCompany(rng)} forfeits ${nos(s)} fully called equity shares of ${rupees(10 * k)} each, first issued at a premium of ${rupees(premium * k)}. ${rupees(paid * k)} a share of capital has been received on them, and the premium as well. For what sum in all, at the least, must they be reissued if they are to be fully paid?`,
      hints: ['How much of the capital has the company already received?'],
      working: [
        { title: 'Still to be found', text: `${rupees(10 * k)} − ${rupees(paid * k)} = ${rupees((10 - paid) * k)} a share` },
        { title: 'In all', text: `${nos(s)} × ${rupees((10 - paid) * k)} = ${rupees(s * (10 - paid) * k)}` },
      ],
      explanation: 'The capital received before and the reissue price must together make up the face value. The premium need not be collected again.',
      answer: s * (10 - paid) * k,
      errors: [
        err(s * paid * k, 'Took the money already received.', 'That is the most that can be allowed as discount.', true),
        err(s * 10 * k, 'Took the face value.', 'The capital received before counts towards it.'),
        err(s * (10 + premium - paid) * k, 'Asked for the premium again.', 'It was received at the first issue.'),
        err(s * (10 - paid - premium) * k, 'Counted the premium as capital received.', 'It is not a part of the paid-up value.'),
      ],
    };
  },
  check: (q) => {
    const [face = NaN, , paid = NaN] = amounts(q);
    return (sharesIn(q)[0] as number) * (face - paid);
  },
});

const partReissued = figureTemplate({
  id: 'A65.capital-reserve-when-a-part-is-reissued',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([1, 10]);
    const paid = rng.int(3, 7);
    const discount = rng.int(1, paid - 1);
    const all = 100 * rng.int(4, 20);
    const some = 50 * rng.int(3, all / 50 - 2);
    const e = reissueEntry({ shares: some, price: (10 - discount) * k, paidUp: 10 * k, forfeitedPerShare: paid * k });
    return {
      text: `${pickCompany(rng)} forfeits ${nos(all)} equity shares of ${rupees(10 * k)} each, fully called, on which ${rupees(paid * k)} a share of capital has been received. It reissues ${nos(some)} shares of these as fully paid at ${rupees((10 - discount) * k)} each. How much is transferred to Capital Reserve?`,
      hints: ['Work on the shares that were reissued.'],
      working: [
        { title: 'Forfeited on these shares', text: `${nos(some)} × ${rupees(paid * k)} = ${rupees(some * paid * k)}` },
        { title: 'Less discount on reissue', text: `${nos(some)} × ${rupees(discount * k)} = ${rupees(e.discount)}` },
        { title: 'Capital Reserve', text: `${rupees(some * paid * k)} − ${rupees(e.discount)} = ${rupees(e.capitalReserve)}` },
      ],
      explanation: `The money received on the other ${nos(all - some)} shares stays in Forfeited Shares until they are reissued too.`,
      answer: e.capitalReserve,
      errors: [
        err(all * paid * k - e.discount, 'Used the money received on all the shares forfeited.', 'The rest are not yet sold, and their part must wait.', true),
        err(some * paid * k, 'Left out the discount on reissue.', 'It is met from the sum forfeited.'),
        err(all * (paid - discount) * k, 'Worked on all the shares forfeited.', 'Only some of them were reissued.'),
        err(some * discount * k, 'Gave the discount.', 'The reserve gets what is left after it.'),
        err((all - some) * paid * k, 'Gave the balance that stays in Forfeited Shares.', 'That belongs to the shares not yet reissued.'),
      ],
    };
  },
  check: (q) => {
    const [face = NaN, paid = NaN, price = NaN] = amounts(q);
    return (sharesIn(q)[1] as number) * (paid + price - face);
  },
});

const HOLDER = 'Shares forfeited';
const twoHolders = figureTemplate({
  id: 'A65.capital-reserve-from-two-lots',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([1, 10]);
    const [p1, p2] = rng.pick([[3, 5], [4, 7], [3, 6], [4, 8], [3, 8], [5, 8]] as const);
    const discount = rng.int(1, p1 - 1);
    const [n1, n2] = [100 * rng.int(2, 8), 100 * rng.int(3, 10)];
    const more = 50 * rng.int(1, n2 / 50 - 1);
    const [a, b] = pickTwoPeople(rng);
    const some = n1 + more;
    const answer = (n1 * (p1 - discount) + more * (p2 - discount)) * k;
    const pot = (n1 * p1 + n2 * p2) * k;
    const mean = (some * pot) / (n1 + n2) - some * discount * k;
    if (n1 === n2 || n1 === more) return null;
    return {
      text: `${pickCompany(rng)} forfeits the shares of two holders. All are equity shares of ${rupees(10 * k)} each, fully called. It then reissues ${nos(some)} shares of these as fully paid at ${rupees((10 - discount) * k)} each. They include all the shares of ${a}. How much is transferred to Capital Reserve?`,
      tables: [table(['Holder', HOLDER, 'Capital received on each'], [[a, nos(n1), rupees(p1 * k)], [b, nos(n2), rupees(p2 * k)]])],
      hints: [`How many of ${b}’s shares were reissued?`, 'The two lots brought in different sums.'],
      working: [
        { title: `Shares of ${a}`, text: `${nos(n1)} × (${rupees(p1 * k)} − ${rupees(discount * k)}) = ${rupees(n1 * (p1 - discount) * k)}` },
        { title: `Shares of ${b}`, text: `${nos(more)} × (${rupees(p2 * k)} − ${rupees(discount * k)}) = ${rupees(more * (p2 - discount) * k)}` },
        { title: 'Capital Reserve', text: rupees(answer) },
      ],
      explanation: `Each share carries the sum received on it. ${rupees((n2 - more) * p2 * k)} stays in Forfeited Shares for the ${nos(n2 - more)} shares of ${b} that are not reissued.`,
      answer,
      errors: [
        ...(whole(mean) ? [err(mean, 'Used the average sum received on all the forfeited shares.', 'It is known whose shares were reissued, so each lot takes its own sum.')] : []),
        err(pot - some * discount * k, 'Used all the money received on both lots.', 'Some of the shares are not yet reissued.', true),
        err(some * (p1 - discount) * k, `Took the sum received from ${a} for every share.`, `The shares of ${b} had brought in more.`),
        err((n1 * p1 + more * p2) * k, 'Left out the discount on reissue.', 'It is met from the sums forfeited.'),
        err(some * (p2 - discount) * k, `Took the sum received from ${b} for every share.`, `The shares of ${a} had brought in less.`),
      ],
    };
  },
  check: (q) => {
    const [[, n1 = '', p1 = ''] = [], [, , p2 = ''] = []] = q.prompt.tables?.[0]?.rows ?? [];
    const x = (s: string) => Number(s.replace(/\D/g, ''));
    const [face = NaN, price = NaN] = amounts(q);
    const some = sharesIn(q)[0] as number;
    return x(n1) * x(p1) + (some - x(n1)) * x(p2) - some * (face - price);
  },
});

// ---------------------------------------------------------------- c1 and c2: the capital and the premium in the accounts

const inTheNotes = figureTemplate({
  id: 'A65.share-capital-in-the-balance-sheet',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([1, 10]);
    const n = (1000 * rng.int(20, 60)) / k;
    const calledUp = rng.pick([7, 8, 9]);
    const paid = rng.int(3, calledUp - 2);
    const lost = (100 * rng.int(4, 15)) / (k === 10 ? 2 : 1);
    const late = (100 * rng.int(5, 25)) / (k === 10 ? 2 : 1);
    const call = rng.int(2, 3);
    const answer = ((n - lost) * calledUp - late * call + lost * paid) * k;
    return {
      text: `${pickCompany(rng)} issued ${nos(n)} equity shares of ${rupees(10 * k)} each at par and has called up ${rupees(calledUp * k)} a share. It has forfeited ${nos(lost)} shares on which ${rupees(paid * k)} a share had been received, and has not reissued them. On another ${nos(late)} shares the last call of ${rupees(call * k)} is unpaid. At what amount does Share Capital stand in the Balance Sheet?`,
      hints: ['Start from the shares that still have a holder.', 'Money received on forfeited shares is shown under Share Capital until they are reissued.'],
      working: [
        { title: 'Called up', text: `${nos(n - lost)} × ${rupees(calledUp * k)} = ${rupees((n - lost) * calledUp * k)}` },
        { title: 'Less calls unpaid', text: `${nos(late)} × ${rupees(call * k)} = ${rupees(late * call * k)}` },
        { title: 'Add forfeited shares', text: `${nos(lost)} × ${rupees(paid * k)} = ${rupees(lost * paid * k)}` },
        { title: 'Share Capital', text: rupees(answer) },
      ],
      explanation: 'Calls unpaid are deducted, and the balance of Forfeited Shares is added.',
      answer,
      errors: [
        err(answer - lost * paid * k, 'Left out the forfeited shares.', 'Their balance is shown under Share Capital until they are reissued.', true),
        err(answer + late * call * k, 'Did not deduct the calls unpaid.', 'Only money received is paid-up capital.'),
        err(answer + lost * (calledUp - paid) * k, 'Kept the forfeited shares at the sum called up.', 'Only the money received on them is there.'),
        err(((n - lost) * 10 - late * call + lost * paid) * k, 'Used the face value.', 'A part of it has not been called.'),
        err(answer - 2 * lost * paid * k, 'Deducted the forfeited shares.', 'The money received on them is added.'),
      ],
    };
  },
  check: (q) => {
    const [n = NaN, lost = NaN, late = NaN] = sharesIn(q);
    const [, called = NaN, paid = NaN, call = NaN] = amounts(q);
    return (n - lost) * called + lost * paid - late * call;
  },
});

/** What may be met from Securities Premium: by a company bound by the narrower list, by any other, or by none. */
const USES = [
  { label: 'Fully paid bonus shares to be issued', by: 'every' },
  { label: 'Commission paid on an issue of equity shares', by: 'every' },
  { label: 'Premium payable on a buy-back of equity shares', by: 'every' },
  { label: 'Preliminary expenses', by: 'wide' },
  { label: 'Discount allowed on an issue of debentures', by: 'wide' },
  { label: 'Expenses of an issue of debentures', by: 'wide' },
  { label: 'Premium payable on the redemption of debentures', by: 'wide' },
  { label: 'Dividend proposed for the year', by: 'none' },
  { label: 'Loss on the sale of a machine', by: 'none' },
  { label: 'Final call to be paid up for holders of partly paid shares', by: 'none' },
] as const;
const NARROW = 'It belongs to the class of companies bound by the narrower list of uses in section 52(3).';
const WIDE = 'It does not belong to the class of companies bound by the narrower list of uses in section 52(3).';
const chargeable = figureTemplate({
  id: 'A65.charges-that-the-premium-can-bear',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pick = (by: string, n: number) => rng.shuffle(USES.filter((u) => u.by === by)).slice(0, n);
    const chosen = rng.shuffle([...pick('every', 2), ...pick('wide', 2), ...pick('none', 1)]);
    const sums = chosen.map((u) => ({ ...u, x: u.label.startsWith('Fully') ? 10_000 * rng.int(8, 20) : 1000 * rng.int(8, 60) }));
    const of = (...by: string[]) => sums.filter((u) => by.includes(u.by)).reduce((a, u) => a + u.x, 0);
    const narrow = rng.bool();
    const answer = narrow ? of('every') : of('every', 'wide');
    const all = of('every', 'wide', 'none');
    const small = sums.find((u) => u.by === 'every' && !u.label.startsWith('Fully'))!;
    return {
      text: `${pickCompany(rng)} has ample money in Securities Premium. ${narrow ? NARROW : WIDE} Its directors would like to meet as many of these items as the law allows from that account. How much can they charge to it?`,
      tables: [money(sums.map((u) => [u.label, u.x] as const), ['Item', 'Amount'])],
      hints: ['Three uses are open to every company: fully paid bonus shares, the cost of an issue of equity shares, and a buy-back.'],
      working: sums.map((u) => ({ title: u.label, text: `${rupees(u.x)}: ${u.by === 'every' ? 'allowed' : u.by === 'none' ? 'not on either list' : narrow ? 'not on the narrower list' : 'allowed'}` })),
      explanation: `The items allowed add up to ${rupees(answer)}. Any other use of the premium would count as a reduction of capital.`,
      answer,
      errors: [
        narrow
          ? err(of('every', 'wide'), 'Used the wider list.', 'This company may not charge preliminary expenses, or the costs and premium of debentures.', true)
          : err(of('every'), 'Used the narrower list.', 'This company may also charge preliminary expenses, and the costs and premium of debentures.', true),
        err(all, 'Charged every item.', 'Dividends, losses and calls on partly paid shares are not on either list.'),
        err(of('every', 'none'), narrow ? 'Allowed an item that is on neither list.' : 'Used the narrower list, and allowed an item that is on neither list.', 'Dividends, losses and calls on partly paid shares may not be met from it.'),
        err(of('wide'), 'Left out the uses open to every company.', 'Both lists have them.'),
        err(answer - small.x, `Left out this item: ${small.label.charAt(0).toLowerCase()}${small.label.slice(1)}.`, 'It is on both lists.'),
      ],
    };
  },
  check: (q) => {
    const wide = q.prompt.text.includes(WIDE);
    return USES.filter((u) => u.by === 'every' || (wide && u.by === 'wide')).reduce((x, u) => x + (Number.isNaN(val(q, u.label)) ? 0 : val(q, u.label)), 0);
  },
});

export const figureTemplates: Template[] = [
  forAsset, appliedFor, lateCall, atPar, lowest,
  vendorPremium, cashOnAllotment, earlyCalls, withPremium, partReissued, inTheNotes,
  cashWithDefault, refund, lateAllotment, afterProRata, twoHolders, chargeable,
].map(twoMarks);
