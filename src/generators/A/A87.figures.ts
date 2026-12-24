/**
 * A87 figure templates: earnings for equity holders, weighted average shares, bonus and split, rights issues, options, convertible
 * debentures and preference shares, and the order of testing. Each `check` works from the printed question.
 */
import { dilution, exRightsPrice } from '@/engine/accounting/earningsPerShare';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, money, percents, rupees, val } from '../C/costing.shared';
import { PAISE, nos, pickCompany, sharesIn, twoMarks, whole } from './A84.shared';

/** Exact to the paisa. */
const paise = (...xs: number[]) => xs.every((x) => x > 0 && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6);
const p2 = (x: number) => PAISE.text(x);

/** First days of months of 2026-27, with the months of the year that are left. */
const DAYS = [['1 July 2026', 9], ['1 August 2026', 8], ['1 October 2026', 6], ['1 December 2026', 4], ['1 January 2027', 3], ['1 February 2027', 2]] as const;
const monthsFrom = (text: string): number => DAYS.find(([d]) => text.includes(d))![1];

// ---------------------------------------------------------------- c2: earnings for equity holders

const basic = figureTemplate({
  id: 'A87.basic-earnings-per-share',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const n = 10_000 * rng.int(10, 40);
    const eps = rng.int(60, 300) / 10;
    const pref = 100_000 * rng.int(5, 40);
    const r = rng.pick([8, 9, 10, 12]);
    const d = (pref * r) / 100;
    const eq = n * rng.pick([1, 1.5, 2, 2.5]);
    const profit = eps * n + d;
    if (!whole(profit, d, eq) || d === eq) return null;
    return {
      text: `${pickCompany(rng)} has ${nos(n)} equity shares all through the year, and ${r}% cumulative preference shares of ${rupees(pref)} in total, which are classified as equity. Profit after tax is ${rupees(profit)}. The preference dividend of the year will be declared only after the year-end. An equity dividend of ${rupees(eq)} for last year was paid. What is basic earnings per share?`,
      hints: ['What part of the profit belongs to equity holders?', 'Is what they were paid a cost of earning it?'],
      working: [
        { title: 'Preference dividend', text: `${rupees(pref)} × ${r}% = ${rupees(d)}` },
        { title: 'For equity holders', text: `${rupees(profit)} − ${rupees(d)} = ${rupees(eps * n)}` },
        { title: 'For each share', text: `${rupees(eps * n)} ÷ ${nos(n)} = ${p2(eps)}` },
      ],
      explanation: 'The year’s dividend on cumulative preference shares is deducted even if it has not been declared, as it has to be paid before any equity dividend. The equity dividend is a use of the earnings, so it is not deducted.',
      answer: eps,
      errors: [
        err(profit / n, 'Did not deduct the preference dividend.', 'The shares are cumulative, so this year’s dividend is owed though it was not declared.', true),
        err((profit - d - eq) / n, 'Deducted the equity dividend as well.', 'It is paid out of the earnings of the equity holders.'),
        err((profit - eq) / n, 'Deducted the equity dividend in place of the preference dividend.', 'Earnings per share shows what was earned for each equity share, paid out or not.'),
        err((profit + d) / n, 'Added the preference dividend.', 'It belongs to the preference shareholders.'),
      ],
    };
  },
  check(q) {
    const [pref, profit] = amounts(q) as [number, number];
    return (profit - (pref * percents(q)[0]!) / 100) / sharesIn(q)[0]!;
  },
});

const E = { pbt: 'Profit before tax', tax: 'Tax expense', now: 'Dividend of this year on cumulative preference shares, not yet declared', old: 'Arrears of last year on the same shares, paid this year', non: 'Dividend of this year on non-cumulative preference shares, not declared', eq: 'Equity dividend for last year, paid this year' } as const;
const earnings = figureTemplate({
  id: 'A87.earnings-for-equity-holders',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pbt = 10_000 * rng.int(200, 600);
    const tax = pbt / 4;
    const now = 10_000 * rng.int(20, 50);
    const old = 10_000 * rng.int(20, 50);
    const non = 10_000 * rng.int(15, 45);
    const eq = 10_000 * rng.int(20, 60);
    if (new Set([now, old, non, eq]).size < 4 || new Set([now + old, now + non, old + non]).size < 3) return null;
    const answer = pbt - tax - now;
    return {
      text: `${pickCompany(rng)} has two kinds of preference shares, both classified as equity. What earnings does it use for basic earnings per share?`,
      tables: [money([[E.pbt, pbt], [E.tax, tax], [E.now, now], [E.old, old], [E.non, non], [E.eq, eq]], ['Particulars', 'This year'])],
      hints: ['Which dividend is owed for this year, whether declared or not?', 'The arrears lowered the earnings of last year.'],
      working: [
        { title: 'Profit after tax', text: `${rupees(pbt)} − ${rupees(tax)} = ${rupees(pbt - tax)}` },
        { title: 'For equity holders', text: `${rupees(pbt - tax)} − ${rupees(now)} = ${rupees(answer)}` },
      ],
      explanation: 'Each year bears its own cumulative dividend, declared or not. Arrears were deducted in the year to which they belong. A non-cumulative dividend counts only if it was declared for the year.',
      answer,
      errors: [
        err(answer - old, 'Deducted the arrears of last year as well.', 'They were taken off the earnings of last year, though they had not been paid.', true),
        err(answer + now - old, 'Deducted the dividend that was paid.', 'What counts is the dividend for this year and not the payment.'),
        err(answer - non, 'Deducted the non-cumulative dividend as well.', 'Nothing is owed on such shares unless a dividend is declared.'),
        err(answer + now, 'Deducted no preference dividend.', 'A cumulative dividend is owed even if it is not declared.'),
        err(answer - eq, 'Deducted the equity dividend as well.', 'It is a use of these earnings.'),
        err(answer + tax, 'Started from profit before tax.', 'Tax expense is deducted first.'),
      ],
    };
  },
  check: (q) => val(q, E.pbt) - val(q, E.tax) - val(q, E.now),
});

// ---------------------------------------------------------------- c3: weighted average number of shares

const issue = figureTemplate({
  id: 'A87.average-shares-after-an-issue',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const n = 12_000 * rng.int(10, 40);
    const m = 12_000 * rng.int(3, 15);
    const [day, left] = rng.pick(DAYS);
    const answer = n + (m * left) / 12;
    if (left === 6 || m >= n) return null;
    return {
      text: `${pickCompany(rng)} had ${nos(n)} equity shares on 1 April 2026. On ${day} it issued ${nos(m)} equity shares for cash at the market price. What is the weighted average number of shares for the year ended 31 March 2027?`,
      conventions: ['Work in months.'],
      hints: [`For how many months of the year were the new shares there?`],
      working: [
        { title: 'New shares', text: `${nos(m)} × ${left}/12 = ${nos((m * left) / 12)}` },
        { title: 'Average', text: `${nos(n)} + ${nos((m * left) / 12)} = ${nos(answer)}` },
      ],
      explanation: 'Shares issued for cash bring in money that earns profit only from the date of issue. So they count for the part of the year that is left.',
      answer,
      errors: [
        err(n + (m * (12 - left)) / 12, 'Counted the months before the issue.', `The new shares were there for the last ${left} months.`, true),
        err(n + m, 'Took the number at the end of the year.', 'The new money worked for a part of the year only.'),
        err(n + m / 2, 'Took the average of the opening and closing numbers.', 'The date of issue decides the weight.'),
        err(n, 'Left out the new shares.', `They count for ${left} months.`),
        err(((n + m) * left) / 12, 'Left out the months before the issue.', 'The old shares were there all through the year.'),
      ],
    };
  },
  check(q) {
    const [n, m] = sharesIn(q) as [number, number];
    const k = monthsFrom(q.prompt.text);
    return (n * (12 - k) + (n + m) * k) / 12;
  },
});

const buyback = figureTemplate({
  id: 'A87.average-shares-after-a-buy-back',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const n = 12_000 * rng.int(15, 40);
    const m = 12_000 * rng.int(3, 10);
    const b = 12_000 * rng.int(2, 6);
    const i = rng.int(0, 2);
    const [d1, k1] = DAYS[i]!;
    const [d2, k2] = DAYS[rng.int(i + 1, 5)]!;
    const answer = n + (m * k1) / 12 - (b * k2) / 12;
    if (m === b) return null;
    return {
      text: `${pickCompany(rng)} had ${nos(n)} equity shares on 1 April 2026. It issued ${nos(m)} new shares for cash at the market price on ${d1}, and bought back ${nos(b)} shares at the market price on ${d2}. What number of shares is used for basic earnings per share for the year ended 31 March 2027?`,
      conventions: ['Work in months.'],
      hints: ['Weigh each change by the months left in the year.'],
      working: [
        { title: 'Issue', text: `${nos(m)} × ${k1}/12 = ${nos((m * k1) / 12)}` },
        { title: 'Buy-back', text: `${nos(b)} × ${k2}/12 = ${nos((b * k2) / 12)}` },
        { title: 'Average', text: `${nos(n)} + ${nos((m * k1) / 12)} − ${nos((b * k2) / 12)} = ${nos(answer)}` },
      ],
      explanation: 'Both changes moved money in or out of the company. So each counts from its own date to the end of the year.',
      answer,
      errors: [
        err(n + (m * k1) / 12 - b, 'Took the shares bought back off for the whole year.', `They were there until ${d2}.`, true),
        err(n + (m * k1) / 12, 'Left the buy-back out.', `After ${d2} fewer shares took part in the profit.`),
        err(n + (m * k1) / 12 + (b * k2) / 12, 'Added the shares bought back.', 'A buy-back lowers the number of shares.'),
        err(n + m - b, 'Took the number at the end of the year.', 'The number changed twice in the year.'),
        err(n + (m * (12 - k1)) / 12 - (b * (12 - k2)) / 12, 'Used the months before each change.', 'A change counts from its date to the end of the year.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [n, m, b] = [sharesIn(q)[0]!, sharesIn(q)[1]!, sharesIn(q)[2]!];
    const cut = t.indexOf('bought back');
    const [k1, k2] = [monthsFrom(t.slice(0, cut)), monthsFrom(t.slice(cut))];
    return (n * (12 - k1) + (n + m) * (k1 - k2) + (n + m - b) * k2) / 12;
  },
});

const partly = figureTemplate({
  id: 'A87.partly-paid-shares',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const n = 12_000 * rng.int(10, 30);
    const m = 30_000 * rng.int(2, 8);
    const paid = rng.pick([2, 3, 4, 6, 7, 8]);
    const [day, left] = rng.pick(DAYS);
    const eq = (m * paid) / 10;
    const answer = n + (eq * left) / 12;
    if (!whole(answer)) return null;
    return {
      text: `${pickCompany(rng)} had ${nos(n)} fully paid equity shares of ₹ 10 on 1 April 2026. On ${day} it issued ${nos(m)} equity shares of ₹ 10, with ₹ ${paid} paid up on each. Nothing more was called in the year. What is the weighted average number of shares for the year ended 31 March 2027?`,
      conventions: ['Partly paid shares take part in dividends in proportion to the amount paid up.', 'Work in months.'],
      hints: ['To how many fully paid shares do the new ones come?', 'Then weigh them by time.'],
      working: [
        { title: 'As fully paid shares', text: `${nos(m)} × ${paid}/10 = ${nos(eq)}` },
        { title: 'For the time', text: `${nos(eq)} × ${left}/12 = ${nos((eq * left) / 12)}` },
        { title: 'Average', text: `${nos(n)} + ${nos((eq * left) / 12)} = ${nos(answer)}` },
      ],
      explanation: 'A partly paid share counts as a fraction of a share, as far as it takes part in dividends. Then it is weighed by time like any other share.',
      answer,
      errors: [
        err(n + (m * left) / 12, 'Counted each partly paid share as a full one.', `It takes only ${paid}/10 of the dividend of a fully paid share.`, true),
        err(n + eq, 'Left out the time.', `The new shares were there for ${left} months.`),
        err(n + (m * (10 - paid) * left) / 120, 'Used the part that is not paid.', 'The share in dividends follows the amount paid up.'),
        err(n, 'Left out the partly paid shares.', 'They take part in dividends, so a fraction of each counts.'),
        err(n + (eq * (12 - left)) / 12, 'Counted the months before the issue.', 'The shares count from the date of issue.'),
        err(n + m, 'Counted all new shares in full.', 'Both the amount paid and the time lower their weight.'),
      ],
    };
  },
  check(q) {
    const [n, m] = sharesIn(q) as [number, number];
    return n + ((m * amounts(q)[2]!) / amounts(q)[1]!) * (monthsFrom(q.prompt.text) / 12);
  },
});

// ---------------------------------------------------------------- c4: bonus and split

const BONUS = [[1, 1], [1, 2], [1, 4], [1, 5], [2, 1], [3, 5], [1, 3], [3, 2]] as const;
const bonusText = ([a, b]: readonly [number, number]) => `${a} bonus ${a === 1 ? 'share' : 'shares'} for every ${b === 1 ? 'share' : `${b} shares`} held`;
const bonusOf = (t: string): [number, number] => {
  const m = t.match(/(\d+) bonus shares? for every (?:(\d+) shares|share) held/)!;
  return [Number(m[1]), Number(m[2] ?? 1)];
};

const bonusNow = figureTemplate({
  id: 'A87.earnings-per-share-after-a-bonus',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const [a, b] = rng.pick(BONUS);
    const n = 60_000 * rng.int(2, 10);
    const extra = (n * a) / b;
    const [day, left] = rng.pick(DAYS);
    const eps = rng.int(30, 200) / 10;
    const profit = eps * (n + extra);
    if (!whole(extra, profit) || !paise(eps)) return null;
    return {
      text: `${pickCompany(rng)} had ${nos(n)} equity shares on 1 April 2026. On ${day} it gave ${bonusText([a, b])}. Earnings for equity holders in the year ended 31 March 2027 are ${rupees(profit)}. What is basic earnings per share?`,
      hints: ['Did the bonus shares bring in any money?'],
      working: [
        { title: 'Shares after the bonus', text: `${nos(n)} + ${nos(extra)} = ${nos(n + extra)}` },
        { title: 'For each share', text: `${rupees(profit)} ÷ ${nos(n + extra)} = ${p2(eps)}` },
      ],
      explanation: 'Bonus shares bring in no money, so nothing in the company changes on that day. They are treated as if they had always been there, and are not weighed by time.',
      answer: eps,
      errors: [
        err(profit / (n + (extra * left) / 12), 'Weighed the bonus shares by time.', 'Time matters only when money came in with the shares.', true),
        err(profit / n, 'Used the old number of shares.', 'The same profit now belongs to more shares.'),
        err((profit / (n + extra)) * (b / (a + b)), 'Raised the number of shares by the bonus twice.', 'The bonus is given once, on the old shares.'),
        ...(a < b ? [err(profit / (n * (1 + b / a)), 'Turned the ratio of the bonus round.', `It is ${a} for ${b}, and not ${b} for ${a}.`)] : [err(profit / extra, 'Divided by the bonus shares alone.', 'Old and new shares take part alike.')]),
        err(profit / (n + extra / 2), 'Took the average of the opening and closing numbers.', 'The bonus counts for the whole year.'),
      ],
    };
  },
  check(q) {
    const [a, b] = bonusOf(q.prompt.text);
    return amounts(q)[0]! / ((sharesIn(q)[0]! * (a + b)) / b);
  },
});

const restated = figureTemplate({
  id: 'A87.last-year-after-a-bonus-or-a-split',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const split = rng.next() < 0.4;
    const [a, b] = rng.pick(BONUS);
    const k = split ? rng.pick([2, 5]) : (a + b) / b;
    const old = rng.int(80, 480) / 10;
    const n = 60_000 * rng.int(2, 10);
    const [day, left] = rng.pick(DAYS);
    const answer = old / k;
    const now = 1000 * rng.int(400, 4000);
    if (!paise(answer) || !whole(old * n, n * k)) return null;
    const what = split ? `split each equity share of ₹ 10 into ${k} shares of ₹ ${10 / k}` : `gave ${bonusText([a, b])}`;
    return {
      text: `${pickCompany(rng)} reported basic earnings per share of ${p2(old)} for 2025-26, on ${nos(n)} equity shares. On ${day} it ${what}. Earnings for 2026-27 are ${rupees(now)}. What figure is shown for 2025-26 beside that of 2026-27?`,
      hints: ['How many shares of today stand for one old share?'],
      working: [
        { title: 'New shares for an old one', text: split ? `${k} new for 1 old` : `${a + b} for ${b} old` },
        { title: 'Restated', text: split ? `${p2(old)} ÷ ${k} = ${p2(answer)}` : `${p2(old)} × ${b}/${a + b} = ${p2(answer)}` },
      ],
      explanation: 'A bonus or a split changes the number of shares and brings in no money. All years shown are put on the new number, or the figures could not be compared.',
      answer,
      errors: [
        err(old, 'Left last year’s figure as it was reported.', 'The two years would then rest on different kinds of shares.', true),
        err(old / (1 + ((k - 1) * left) / 12), 'Weighed the new shares by time.', 'No money came in, so the change is carried back in full.'),
        err(now / (n * k), 'Worked the figure of 2026-27.', 'Last year has earnings of its own.'),
        err(old * k, 'Multiplied where division is needed.', 'More shares mean a lower figure for each.'),
        err(split ? old / (k + 1) : old / (a / b), split ? 'Added the new shares to the old one.' : 'Divided by the bonus shares alone.', split ? 'The new shares take the place of the old one.' : 'The old share is still there.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const old = amounts(q)[0]!;
    if (t.includes('split')) return old / grab(q, /into (\d+) shares/);
    const [a, b] = bonusOf(t);
    const n = sharesIn(q)[0]!;
    return (old * n) / (n + (n * a) / b);
  },
});

const issueThenBonus = figureTemplate({
  id: 'A87.an-issue-and-then-a-bonus',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const [a, b] = rng.pick([[1, 1], [1, 2], [1, 4], [1, 5], [2, 1]] as const);
    const n = 60_000 * rng.int(3, 10);
    const m = 60_000 * rng.int(1, 5);
    const i = rng.int(0, 2);
    const [d1, k1] = DAYS[i]!;
    const [d2, k2] = DAYS[rng.int(i + 1, 5)]!;
    const base = n + (m * k1) / 12;
    const w = (base * (a + b)) / b;
    const eps = rng.int(30, 160) / 10;
    const profit = eps * w;
    if (!whole(w, profit)) return null;
    return {
      text: `${pickCompany(rng)} had ${nos(n)} equity shares on 1 April 2026. On ${d1} it issued ${nos(m)} equity shares for cash at the market price. On ${d2} it gave ${bonusText([a, b])}, on old and new shares alike. Earnings for equity holders in the year ended 31 March 2027 are ${rupees(profit)}. What is basic earnings per share?`,
      conventions: ['Work in months.'],
      hints: ['Which of the two changes brought in money?', 'Work the average before the bonus. Then raise all of it.'],
      working: [
        { title: 'Average before the bonus', text: `${nos(n)} + ${nos(m)} × ${k1}/12 = ${nos(base)}` },
        { title: 'With the bonus', text: `${nos(base)} × ${a + b}/${b} = ${nos(w)}` },
        { title: 'For each share', text: `${rupees(profit)} ÷ ${nos(w)} = ${p2(eps)}` },
      ],
      explanation: 'The cash issue counts from its date. The bonus is carried back over the whole year, so it raises the time-weighted number of the shares before it.',
      answer: eps,
      errors: [
        err(profit / (base + ((((n + m) * a) / b) * k2) / 12), 'Weighed the bonus shares by time.', 'They brought in no money, so they are carried back over the whole year.', true),
        err(profit / (((n + m) * (a + b)) / b), 'Took the number of shares at the end of the year.', 'The cash issue counts only from its date.'),
        err(profit / (base + ((n + m) * a) / b), 'Added every bonus share in full.', 'Bonus shares on the new issue go back only as far as that issue does.'),
        err(profit / base, 'Left out the bonus.', 'The profit now belongs to more shares.'),
        err(profit / ((n * (a + b)) / b + (m * k1) / 12), 'Gave the bonus on the old shares alone.', 'The new shares got it too.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [n, m] = sharesIn(q) as [number, number];
    const [a, b] = bonusOf(t);
    const f = 1 + a / b;
    const k = monthsFrom(t.slice(0, t.indexOf('issued')));
    return amounts(q)[0]! / ((n * f * (12 - k) + (n + m) * f * k) / 12);
  },
});

// ---------------------------------------------------------------- c5: rights issues

/** Terms whose theoretical price is a whole number of rupees. */
function rightsTerms(rng: Rng) {
  const [offered, held] = rng.pick([[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 5]] as const);
  const ex = rng.int(20, 180);
  const off = rng.int(2, Math.floor(ex / 10) + 2) * offered;
  // Each holder of `held` shares gains `off` on each of them, and pays for it on the new ones.
  const market = ex + off;
  const price = ex - (off * held) / offered;
  return price < 10 || price >= market ? null : { offered, held, market, price, ex };
}
const termsText = (t: { offered: number; held: number }) => `${t.offered} new ${t.offered === 1 ? 'share' : 'shares'} for every ${t.held} held`;
const termsOf = (t: string): [number, number] => {
  const m = t.match(/(\d+) new shares? for every (\d+) held/)!;
  return [Number(m[1]), Number(m[2])];
};
const exFrom = (t: string, market: number, price: number): number => {
  const [o, h] = termsOf(t);
  // The market price falls by the gain on the new shares, spread over all.
  return market - ((market - price) * o) / (h + o);
};

const exRights = figureTemplate({
  id: 'A87.price-after-a-rights-issue',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const t = rightsTerms(rng);
    if (!t) return null;
    const { offered: o, held: h, market, price, ex } = t;
    return {
      text: `${pickCompany(rng)} offers its shareholders ${termsText(t)}, at ${rupees(price)} each. Just before the rights are used, a share is quoted at ${rupees(market)}. What is the theoretical price of a share after the rights issue?`,
      hints: [`Take a holder of ${h} shares. What is the holding worth afterwards, and how many shares are in it?`],
      working: [
        { title: 'Value of the holding', text: `${h} × ${rupees(market)} + ${o} × ${rupees(price)} = ${rupees(h * market + o * price)}` },
        { title: 'For each share', text: `${rupees(h * market + o * price)} ÷ ${h + o} = ${p2(ex)}` },
      ],
      explanation: 'The old shares at the market price and the new ones at the issue price are put together, and shared over all shares.',
      answer: exRightsPrice(t),
      errors: [
        err((market + price) / 2, 'Took the middle of the two prices.', 'There are more old shares than new ones, so the old price weighs more.', true),
        err((h * market + o * price) / h, 'Divided by the old shares only.', 'The new shares take part in the value too.'),
        err((o * market + h * price) / (h + o), 'Used the weights the wrong way round.', `There are ${h} old shares to ${o} new.`),
        err((h * market) / (h + o), 'Left out the money that comes in.', 'The company receives the issue price for the new shares.'),
        err(market - ((market - price) * o) / h, 'Spread the gain over the old shares only.', 'It is spread over all shares after the issue.'),
      ],
    };
  },
  check: (q) => exFrom(q.prompt.text, amounts(q)[1]!, amounts(q)[0]!),
});

const rightsLast = figureTemplate({
  id: 'A87.last-year-after-a-rights-issue',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const t = rightsTerms(rng);
    if (!t) return null;
    const { offered: o, held: h, market, price, ex } = t;
    const j = rng.int(5, 40);
    const [old, answer] = [(market * j) / 100, (ex * j) / 100];
    const [day, left] = rng.pick(DAYS);
    if (answer < 2 || answer > 60) return null;
    return {
      text: `${pickCompany(rng)} reported basic earnings per share of ${p2(old)} for 2025-26. On ${day} it made a rights issue of ${termsText(t)}, at ${rupees(price)} each. The market price just before was ${rupees(market)}. What figure is shown for 2025-26 beside that of 2026-27?`,
      hints: ['Find the theoretical price after the issue first.', 'What does last year’s number of shares have to be multiplied by?'],
      working: [
        { title: 'Theoretical price', text: `(${h} × ${rupees(market)} + ${o} × ${rupees(price)}) ÷ ${h + o} = ${rupees(ex)}` },
        { title: 'Factor for the number of shares', text: `${market}/${ex}` },
        { title: 'Restated', text: `${p2(old)} × ${ex}/${market} = ${p2(answer)}` },
      ],
      explanation: 'A rights issue below the market price is partly a cash issue and partly a bonus. The bonus part is carried back, so last year’s shares are raised by the factor and its earnings per share fall.',
      answer,
      errors: [
        err(old, 'Left last year’s figure as it was.', 'The low price holds a bonus, and a bonus is carried back.', true),
        err((old * market) / ex, 'Multiplied the figure by the factor.', 'The factor raises the number of shares, so it lowers the figure for each.'),
        err((old * h) / (h + o), 'Treated the whole issue as a bonus.', 'The new shares were paid for in part.'),
        err((old * price) / market, 'Used the issue price in place of the theoretical price.', 'Only the fall from the market price to the theoretical price is the bonus.'),
        err(old / (1 + ((o / h) * left) / 12), 'Counted the new shares for a part of the year.', 'Last year had none of these shares. Only the bonus part goes back.'),
      ],
    };
  },
  check(q) {
    const [old, price, market] = amounts(q) as [number, number, number];
    return (old * exFrom(q.prompt.text, market, price)) / market;
  },
});

const rightsNow = figureTemplate({
  id: 'A87.this-year-with-a-rights-issue',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const t = rightsTerms(rng);
    if (!t) return null;
    const { offered: o, held: h, market, price, ex } = t;
    const n = 1200 * ex * h * rng.int(1, 6);
    const [day, left] = rng.pick(DAYS);
    const m = (n * o) / h;
    if (n < 60_000 || n > 3_000_000) return null;
    const before = ((n * market) / ex) * ((12 - left) / 12);
    const after = ((n + m) * left) / 12;
    const w = before + after;
    const eps = rng.int(20, 200) / 10;
    const profit = eps * w;
    if (!whole(before, after, profit)) return null;
    return {
      text: `${pickCompany(rng)} had ${nos(n)} equity shares on 1 April 2026. On ${day} its rights issue of ${termsText(t)} was fully taken up, at ${rupees(price)} a share. The market price just before was ${rupees(market)}. Earnings for equity holders in the year ended 31 March 2027 are ${rupees(profit)}. What is basic earnings per share?`,
      conventions: ['Work in months.'],
      hints: ['Raise the number of shares before the issue by the factor.', 'Then weigh the two parts of the year.'],
      working: [
        { title: 'Theoretical price', text: `(${h} × ${rupees(market)} + ${o} × ${rupees(price)}) ÷ ${h + o} = ${rupees(ex)}` },
        { title: 'Before the issue', text: `${nos(n)} × ${market}/${ex} × ${12 - left}/12 = ${nos(before)}` },
        { title: 'After it', text: `${nos(n + m)} × ${left}/12 = ${nos(after)}` },
        { title: 'For each share', text: `${rupees(profit)} ÷ ${nos(w)} = ${p2(eps)}` },
      ],
      explanation: 'The bonus part of the issue is carried back by the factor. The part that was paid for counts from the date of the issue.',
      answer: eps,
      errors: [
        err(profit / ((n * (12 - left) + (n + m) * left) / 12), 'Left out the factor.', 'The issue price is below the market price, so a bonus is hidden in the issue.', true),
        err(profit / (n + m), 'Took the number at the end of the year.', 'A part of the shares was paid for, and that part counts from its date.'),
        err(profit / ((n * market) / ex + (m * left) / 12), 'Applied the factor to the old shares all through the year.', 'After the issue all shares are there in fact, and no factor is needed.'),
        err(profit / (((n * market) / ex) * (12 - left) / 12 + ((n + m) * (market / ex) * left) / 12), 'Applied the factor to the number after the issue as well.', 'That number holds the bonus already.'),
        err(profit / n, 'Used the opening number of shares.', 'New shares came in during the year.'),
      ],
    };
  },
  check(q) {
    const [n] = sharesIn(q) as [number];
    const [price, market, profit] = amounts(q) as [number, number, number];
    const [o, h] = termsOf(q.prompt.text);
    const k = monthsFrom(q.prompt.text) / 12;
    return profit / (n * (market / exFrom(q.prompt.text, market, price)) * (1 - k) + n * (1 + o / h) * k);
  },
});

// ---------------------------------------------------------------- c6: options

function optionTerms(rng: Rng) {
  const market = 10 * rng.int(8, 40);
  const [a, b] = rng.pick([[1, 4], [1, 5], [2, 5], [3, 10], [1, 10], [3, 20], [3, 5]] as const);
  const exercise = (market * (b - a)) / b;
  const n = 2000 * rng.int(10, 60);
  return { market, exercise, n, free: (n * a) / b, close: market + 5 * rng.pick([-3, -2, 2, 3, 4]) };
}

const free = figureTemplate({
  id: 'A87.shares-for-no-consideration',
  conceptId: 'c6',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const { market, exercise, n, free: f, close } = optionTerms(rng);
    if (!whole(exercise, f) || close <= exercise) return null;
    return {
      text: `${pickCompany(rng)} has given options on ${nos(n)} equity shares at ${rupees(exercise)} each. They were outstanding all through the year. The average market price of a share in the year is ${rupees(market)}, and the price on the last day is ${rupees(close)}. How many shares do the options add for diluted earnings per share?`,
      hints: ['How many shares would the money from the options buy at the average price?'],
      working: [
        { title: 'Money from the options', text: `${nos(n)} × ${rupees(exercise)} = ${rupees(n * exercise)}` },
        { title: 'Shares at the market price', text: `${rupees(n * exercise)} ÷ ${rupees(market)} = ${nos(n - f)}` },
        { title: 'For no consideration', text: `${nos(n)} − ${nos(n - f)} = ${nos(f)}` },
      ],
      explanation: 'Shares issued at the market price take nothing from the old holders. Only the shares given for nothing dilute.',
      answer: f,
      errors: [
        err(n, 'Added all shares under option.', 'The holders pay for a part of them. Only the rest dilutes.', true),
        err(n - f, 'Added the shares that are paid for.', 'These are issued at a fair price and do not dilute.'),
        err((n * (close - exercise)) / close, 'Used the price on the last day.', 'The average price of the period is used.'),
        err((n * (market - exercise)) / exercise, 'Divided by the option price.', 'The money is taken to buy shares at the market price.'),
        err(n + f, 'Added the free shares to all shares under option.', 'The free shares are a part of them.'),
      ],
    };
  },
  check(q) {
    const [x, m] = amounts(q) as [number, number];
    const n = grab(q, /options on ([\d,]+)/);
    return (n * (m - x)) / m;
  },
});

const optionsDiluted = figureTemplate({
  id: 'A87.diluted-with-options',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const { market, exercise, n: k, free: f, close } = optionTerms(rng);
    const n = 5000 * rng.int(20, 80);
    const profit = 10_000 * rng.int(150, 900);
    if (!whole(exercise, f) || close <= exercise || k > n || profit / n > market / 3) return null;
    const answer = profit / (n + f);
    return {
      text: `${pickCompany(rng)} has ${nos(n)} equity shares all through the year, and earnings of ${rupees(profit)} for equity holders. Options on ${nos(k)} shares at ${rupees(exercise)} each were outstanding all through the year. The average market price is ${rupees(market)}, and the closing price ${rupees(close)}. What is diluted earnings per share?`,
      hints: ['Options change the number of shares and leave earnings as they are.', 'How many of the shares under option are free?'],
      working: [
        { title: 'Shares at the market price', text: `${nos(k)} × ${rupees(exercise)} ÷ ${rupees(market)} = ${nos(k - f)}` },
        { title: 'Free shares', text: `${nos(k)} − ${nos(k - f)} = ${nos(f)}` },
        { title: 'Diluted', text: `${rupees(profit)} ÷ ${nos(n + f)} = ${p2(answer)}` },
      ],
      explanation: 'The options are taken as used on the first day. The money is taken to buy shares at the average market price, and only the shares left over are added.',
      answer,
      errors: [
        err(profit / (n + k), 'Added all shares under option.', 'The holders pay for a part of them at the market price. That part does not dilute.', true),
        err(profit / (n + k - f), 'Added the shares that are paid for.', 'The free shares are the ones that dilute.'),
        err(profit / n, 'Worked basic earnings per share.', 'The options are below the market price, so they dilute.'),
        err((profit + k * exercise) / (n + k), 'Added the option money to earnings.', 'Money for shares is capital and not profit.'),
        err(profit / (n + (k * (close - exercise)) / close), 'Used the closing price.', 'The average price of the period is used.'),
      ],
    };
  },
  check(q) {
    const [profit, x, m] = amounts(q) as [number, number, number];
    const n = grab(q, /has ([\d,]+) equity/);
    const k = grab(q, /Options on ([\d,]+)/);
    return profit / (n + k * (1 - x / m));
  },
});

const service = figureTemplate({
  id: 'A87.employee-options-with-service-to-come',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const market = 10 * rng.int(10, 40);
    const [a, b] = rng.pick([[1, 10], [1, 5], [3, 20], [1, 4], [3, 10]] as const);
    const x = 10 * rng.int(4, Math.floor(market / 10) - 2);
    const s = (market * (b - a)) / b - x;
    const n = 2000 * rng.int(10, 60);
    const answer = (n * a) / b;
    const close = market + rng.pick([-10, -15, -20, 15]);
    if (close - x - s < 5 || s < 5 || s > market / 3 || !whole(s, answer)) return null;
    return {
      text: `${pickCompany(rng)} follows Ind AS. Its employees hold options on ${nos(n)} equity shares at ${rupees(x)} each. The options will vest with the passage of time. Services that the employees still have to give for them are worth ${rupees(s)} an option. The average market price of a share in the year is ${rupees(market)}, and the closing price ${rupees(close)}. How many shares are added for diluted earnings per share?`,
      conventions: ['Take the worth of the services as the average for the year. The options were outstanding all through the year.'],
      hints: ['What does the company get in all for one share?'],
      working: [
        { title: 'Received for a share', text: `${rupees(x)} + ${rupees(s)} = ${rupees(x + s)}` },
        { title: 'Shares at the market price', text: `${nos(n)} × ${rupees(x + s)} ÷ ${rupees(market)} = ${nos(n - answer)}` },
        { title: 'For no consideration', text: `${nos(n)} − ${nos(n - answer)} = ${nos(answer)}` },
      ],
      explanation: 'For employee options, Ind AS 33 adds the fair value of services still to come to the option price. The company is paid partly in cash and partly in work.',
      answer,
      errors: [
        err((n * (market - x)) / market, 'Counted the cash price only.', 'The services still to come are a part of what the company gets for the share.', true),
        err((n * (close - x - s)) / close, 'Used the closing price.', 'The average price of the period is used.'),
        err(n - answer, 'Added the shares that are paid for.', 'These are taken as issued at the market price.'),
        err((n * (market - s)) / market, 'Counted the services only.', 'The employees also pay the option price.'),
      ],
    };
  },
  check(q) {
    const [x, s, m] = amounts(q) as [number, number, number];
    const n = grab(q, /options on ([\d,]+)/);
    return n - (n * x + n * s) / m;
  },
});

// ---------------------------------------------------------------- c7: convertibles

const debentures = figureTemplate({
  id: 'A87.diluted-with-convertible-debentures',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const n = 50_000 * rng.int(4, 20);
    const profit = 50_000 * rng.int(40, 200);
    const count = 1000 * rng.int(10, 60);
    const [r, k] = [rng.pick([8, 9, 10, 12]), rng.pick([4, 5, 8, 10])];
    const tax = rng.pick([25, 30]);
    const interest = count * r;
    const net = interest * (1 - tax / 100);
    const more = count * k;
    const answer = (profit + net) / (n + more);
    if (!whole(net) || net / more > (0.7 * profit) / n || more > n) return null;
    return {
      text: `${pickCompany(rng)} has ${nos(n)} equity shares and ${nos(count)} convertible debentures of ₹ 100 each, all through the year. The interest charged to profit and loss is ${r}% of the face value. Each debenture can be turned into ${k} equity shares. Earnings for equity holders are ${rupees(profit)}, and the tax rate is ${tax}%. What is diluted earnings per share?`,
      hints: ['If the debentures were shares, which expense would not be there?', 'What would happen to the tax?'],
      working: [
        { title: 'Interest saved, after tax', text: `${nos(count)} × ₹ 100 × ${r}% × ${100 - tax}% = ${rupees(net)}` },
        { title: 'New shares', text: `${nos(count)} × ${k} = ${nos(more)}` },
        { title: 'Diluted', text: `(${rupees(profit)} + ${rupees(net)}) ÷ (${nos(n)} + ${nos(more)}) = ${p2(answer)}` },
      ],
      explanation: 'The debentures are taken as shares from the first day. Their interest would then not be charged, and the tax saved on it would be lost.',
      answer,
      errors: [
        err((profit + interest) / (n + more), 'Added back the interest before tax.', 'Without the interest the company would pay more tax.', true),
        err(profit / (n + more), 'Left the interest charged.', 'Debentures that have become shares carry no interest.'),
        err(profit / n, 'Worked basic earnings per share.', 'The debentures lower earnings per share, so they are taken in.'),
        err((profit + net) / n, 'Added back the interest without the new shares.', 'Both changes come with the conversion.'),
        err((profit - net) / (n + more), 'Deducted the interest a second time.', 'It is added back, as it would not arise.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const c = grab(q, /and ([\d,]+) convertible/);
    const profit = amounts(q).at(-1)!;
    const [r, tax] = percents(q) as [number, number];
    return (profit + ((100 - tax) * c * r) / 100) / (grab(q, /has ([\d,]+) equity/) + c * Number(t.match(/turned into (\d+)/)![1]));
  },
});

const preference = figureTemplate({
  id: 'A87.diluted-with-convertible-preference-shares',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const n = 50_000 * rng.int(4, 20);
    const count = 1000 * rng.int(20, 100);
    const [r, k] = [rng.pick([8, 9, 10, 12]), rng.pick([2, 3, 4, 5])];
    const d = count * r;
    const profit = 50_000 * rng.int(50, 250);
    const more = count * k;
    const basicEps = (profit - d) / n;
    const answer = profit / (n + more);
    if (r / k > 0.8 * basicEps || more > n) return null;
    return {
      text: `${pickCompany(rng)} has ${nos(n)} equity shares and ${nos(count)} preference shares of ₹ 100 each, all through the year. The preference shares carry a cumulative dividend of ${r}%, are classified as equity, and can each be turned into ${k} equity shares. Profit after tax is ${rupees(profit)}, and the tax rate is 25%. What is diluted earnings per share?`,
      hints: ['What are the earnings for equity holders if no preference shares are left?', 'Does a dividend lower the tax of the company?'],
      working: [
        { title: 'Earnings for basic', text: `${rupees(profit)} − ${rupees(d)} = ${rupees(profit - d)}` },
        { title: 'Add the dividend back', text: `${rupees(profit - d)} + ${rupees(d)} = ${rupees(profit)}` },
        { title: 'Shares', text: `${nos(n)} + ${nos(count)} × ${k} = ${nos(n + more)}` },
        { title: 'Diluted', text: `${rupees(profit)} ÷ ${nos(n + more)} = ${p2(answer)}` },
      ],
      explanation: 'After conversion there is no preference dividend, so all of the profit is for equity holders. The dividend is a use of profit after tax and saves no tax, so it is added back in full.',
      answer,
      errors: [
        err((profit - (d * 25) / 100) / (n + more), 'Added back the dividend less tax.', 'A dividend is not deducted for tax, so no tax changes.', true),
        err((profit - d) / (n + more), 'Left the preference dividend deducted.', 'After conversion no such dividend is owed.'),
        err(basicEps, 'Worked basic earnings per share.', 'The preference shares lower earnings per share, so they are taken in.'),
        err((profit + d) / (n + more), 'Added the dividend to profit after tax.', 'Profit after tax is the figure before any dividend. The dividend is not in it.'),
        err(profit / n, 'Left out the new shares.', 'The preference shares would become equity shares.'),
      ],
    };
  },
  check(q) {
    const n = grab(q, /has ([\d,]+) equity/);
    const c = grab(q, /and ([\d,]+) preference/);
    return amounts(q).at(-1)! / (n + c * grab(q, /turned into (\d+)/));
  },
});

const converted = figureTemplate({
  id: 'A87.debentures-converted-in-the-year',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const n = 60_000 * rng.int(4, 15);
    const count = 6000 * rng.int(4, 12);
    const [r, k] = [rng.pick([8, 10, 12]), rng.pick([4, 5, 6, 8])];
    const [day, left] = rng.pick(DAYS);
    const gone = 12 - left;
    const interest = (count * r * gone) / 12;
    const net = interest * 0.75;
    const more = count * k;
    const profit = 50_000 * rng.int(60, 250);
    const answer = (profit + net) / (n + more);
    if (!whole(net) || r * 0.75 / k > (0.7 * profit) / n || more > n) return null;
    const w = n + (more * left) / 12;
    return {
      text: `${pickCompany(rng)} had ${nos(n)} equity shares and ${nos(count)} convertible debentures of ₹ 100 each on 1 April 2026. On ${day} all debentures were turned into ${k} equity shares each. Interest of ${r}% a year was charged up to that day. Earnings for equity holders in the year ended 31 March 2027 are ${rupees(profit)}, and the tax rate is 25%. What is diluted earnings per share?`,
      conventions: ['Work in months.'],
      hints: ['From which date are the debentures taken as shares?', 'For how many months was interest charged?'],
      working: [
        { title: 'Interest saved, after tax', text: `${nos(count)} × ₹ 100 × ${r}% × ${gone}/12 × 75% = ${rupees(net)}` },
        { title: 'Shares', text: `${nos(n)} + ${nos(more)} for the whole year = ${nos(n + more)}` },
        { title: 'Diluted', text: `(${rupees(profit)} + ${rupees(net)}) ÷ ${nos(n + more)} = ${p2(answer)}` },
      ],
      explanation: `The new shares count in basic earnings per share from ${day}. For the diluted figure they are taken back to 1 April, and the interest of the first ${gone} months is added back after tax.`,
      answer,
      errors: [
        err((profit + count * r * 0.75) / (n + more), 'Added back the interest of a full year.', `Interest was charged for ${gone} months only.`, true),
        err(profit / w, 'Worked basic earnings per share.', 'Up to the conversion the debentures were potential shares, so the diluted figure differs.'),
        err(profit / (n + more), 'Left the interest charged.', 'If the debentures had been shares from 1 April, there would have been none.'),
        err((profit + net) / w, 'Added back the interest without the shares of the first months.', 'For those months the debentures are taken as shares.'),
        err((profit + interest) / (n + more), 'Added back the interest before tax.', 'Without interest the tax would be higher.'),
      ],
    };
  },
  check(q) {
    const c = grab(q, /and ([\d,]+) convertible/);
    const profit = amounts(q).at(-1)!;
    const months = 12 - monthsFrom(q.prompt.text);
    return (profit + ((c * 100 * percents(q)[0]!) / 100 / 12) * months * (1 - percents(q)[1]! / 100)) / (grab(q, /had ([\d,]+) equity/) + c * grab(q, /turned into (\d+)/));
  },
});

// ---------------------------------------------------------------- c8: the order of testing

const NAMES = ['Options', 'Convertible debentures', 'Convertible preference shares'] as const;

/** Options, debentures and preference shares; the last of them in the order is dilutive or not, as asked. */
function threeKinds(rng: Rng, all3: boolean) {
  const n = 100_000 * rng.int(8, 20);
  const e = rng.int(40, 120) / 10;
  const f = 10_000 * rng.int(2, 9);
  const debt = { shares: 50_000 * rng.int(4, 12), per: rng.int(15, 60) / 10 };
  const pref = { shares: 50_000 * rng.int(3, 10), per: rng.int(15, 118) / 10 };
  const profit = e * n;
  const rows = [{ id: 'options', earnings: 0, shares: f }, { id: 'debt', earnings: debt.per * debt.shares, shares: debt.shares }, { id: 'pref', earnings: pref.per * pref.shares, shares: pref.shares }];
  const d = dilution(profit, n, rows);
  const last = d.steps[2]!;
  if (last.dilutive !== all3) return null;
  // The last one is above the running figure but below the basic one, or clearly dilutive.
  if (last.dilutive ? d.steps[1]!.eps - last.eps < 0.1 : last.perShare >= e || last.perShare < d.diluted + 0.15) return null;
  if (d.steps[1]!.eps === d.steps[0]!.eps || !whole(...rows.slice(1).map((r) => r.earnings), profit)) return null;
  const all = rows.reduce((s, r) => ({ e: s.e + r.earnings, n: s.n + r.shares }), { e: profit, n });
  const second = d.steps[1]!;
  const nm = (id: string) => NAMES[['options', 'debt', 'pref'].indexOf(id)]!;
  return {
    text: `${pickCompany(rng)} has ${nos(n)} equity shares and earnings of ${rupees(profit)} for equity holders. Its potential equity shares were there all through the year. What is diluted earnings per share?`,
    tables: [{ head: ['Potential shares', 'Earnings after tax that conversion adds', 'Shares that conversion adds'], rows: rows.map((r, i) => [NAMES[i]!, rupees(r.earnings), nos(r.shares)]) }],
    conventions: ['Shares under option are shown net of those that the option money would buy at the average market price.'],
    hints: ['For each kind, divide the earnings added by the shares added.', 'Begin with the lowest, and stop when the figure would rise.'],
    working: [
      { title: 'Order', text: d.steps.map((s) => `${nm(s.id)} ${p2(s.perShare)}`).join(', ') },
      { title: 'After options', text: `${rupees(profit)} ÷ ${nos(n + f)} = ${p2(profit / (n + f))}` },
      { title: `After ${nm(second.id).toLowerCase()}`, text: `${rupees(second.totalEarnings)} ÷ ${nos(second.totalShares)} = ${p2(second.eps)}` },
      { title: nm(last.id), text: last.dilutive ? `${rupees(last.totalEarnings)} ÷ ${nos(last.totalShares)} = ${p2(last.eps)}, which is lower, so they are taken in` : `${p2(last.perShare)} is above ${p2(second.eps)}, so they are left out` },
    ],
    explanation: 'Each kind is compared with the figure that stands after the kinds before it. The one with the lowest earnings for an extra share comes first, so that the diluted figure is the lowest possible.',
    answer: d.diluted,
    errors: [
      last.dilutive
        ? err(second.eps, `Left out the ${nm(last.id).toLowerCase()}.`, `They add ${p2(last.perShare)} a share, which is less than ${p2(second.eps)}.`, true)
        : err(all.e / all.n, 'Took in all three kinds.', `The ${nm(last.id).toLowerCase()} raise the figure again, as ${p2(last.perShare)} is above ${p2(second.eps)}.`, true),
      err(d.steps[0]!.eps, 'Took in the options only.', 'Other kinds lower the figure further.'),
      err(d.basic, 'Worked basic earnings per share.', 'Potential shares that dilute are taken in.'),
      err(profit / d.shares, 'Left earnings unchanged.', 'Conversion saves interest or a preference dividend.'),
      err((profit + last.earnings) / (n + f + last.shares), `Took in the options and the ${nm(last.id).toLowerCase()} only.`, `The ${nm(second.id).toLowerCase()} add less for each share, so they come before.`),
      err(profit / all.n, 'Added every share and no earnings.', 'Conversion saves interest or a preference dividend as well.'),
    ],
  };
}

const order = figureTemplate({
  id: 'A87.diluted-with-three-kinds',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const all3 = rng.bool();
    for (let i = 0; i < 80; i++) {
      const p = threeKinds(rng, all3);
      if (p) return p;
    }
    return null;
  },
  check(q) {
    const profit = amounts(q)[0]!;
    const n = sharesIn(q)[0]!;
    // The lowest figure that any set of kinds can give.
    const kinds = NAMES.map((l) => [val(q, l), val(q, l, 2)] as const);
    let best = Infinity;
    for (let set = 0; set < 8; set++) {
      const on = kinds.filter((_, i) => (set >> i) & 1);
      best = Math.min(best, on.reduce((s, k) => s + k[0], profit) / on.reduce((s, k) => s + k[1], n));
    }
    return best;
  },
});

const WHICH = { both: 'Both of the two kinds', debt: 'The debentures only', pref: 'The preference shares only', none: 'Neither of the two kinds' } as const;
type Which = keyof typeof WHICH;
const sayWhich = (n: number, e: number, debt: [number, number], pref: [number, number]): Which => {
  const d = dilution(e * n, n, [{ id: 'debt', earnings: debt[0] * debt[1], shares: debt[1] }, { id: 'pref', earnings: pref[0] * pref[1], shares: pref[1] }]);
  const on = d.steps.filter((s) => s.dilutive).map((s) => s.id);
  return on.length === 2 ? 'both' : on.length === 0 ? 'none' : (on[0] as Which);
};
const which = computedTextTemplate({
  id: 'A87.which-kinds-are-taken-in',
  conceptId: 'c8',
  difficulty: 'complex',
  build(rng) {
    // The outcome is drawn first, so that each is asked equally often.
    const aim = rng.pick(['both', 'debt', 'pref', 'none'] as const);
    for (let i = 0; i < 80; i++) {
      const p = twoKinds(rng, aim);
      if (p) return p;
    }
    return null;
  },
  check: whichCheck,
});

function twoKinds(rng: Rng, aim: Which) {
  const n = 100_000 * rng.int(5, 12);
  const e = rng.int(30, 90) / 10;
  const [dc, dk, dr] = [1000 * rng.int(20, 60), rng.pick([1, 2, 4, 5]), rng.pick([8, 10, 12, 14])];
  const [pc, pk, pr] = [1000 * rng.int(20, 60), rng.pick([1, 2, 4, 5]), rng.pick([8, 9, 10, 12])];
  const [dPer, pPer] = [(dr * 0.75) / dk, pr / pk];
  const debt: [number, number] = [dPer, dc * dk];
  const pref: [number, number] = [pPer, pc * pk];
  const is = sayWhich(n, e, debt, pref);
  if (is !== aim) return null;
  // No case that is too close to call.
  const one = (e * n + dPer * debt[1]) / (n + debt[1]);
  const other = (e * n + pPer * pref[1]) / (n + pref[1]);
  if ([dPer - e, pPer - e, pPer - one, dPer - other, dPer - pPer].some((x) => Math.abs(x) < 0.1)) return null;
  const why: Record<Which, string> = {
    both: `The lower of the two is below ${p2(e)}. It brings the figure to ${p2(Math.min(one, other))}, and the other one is below that too.`,
    debt: `The debentures at ${p2(dPer)} are below ${p2(e)} and bring the figure to ${p2(one)}. The preference shares at ${p2(pPer)} would raise it.`,
    pref: `The preference shares at ${p2(pPer)} are below ${p2(e)} and bring the figure to ${p2(other)}. The debentures at ${p2(dPer)} would raise it.`,
    none: `Both add more than ${p2(e)} for each extra share, so each would raise the figure.`,
  };
  return {
    text: `${pickCompany(rng)} has ${nos(n)} equity shares and basic earnings per share of ${p2(e)}. It also has ${nos(dc)} debentures of ₹ 100 at ${dr}%, each convertible into ${dk} equity ${dk === 1 ? 'share' : 'shares'}, and ${nos(pc)} cumulative preference shares of ₹ 100 at ${pr}%, each convertible into ${pk} equity ${pk === 1 ? 'share' : 'shares'}. The tax rate is 25%. Which of them are taken into diluted earnings per share?`,
    conventions: ['Interest is charged at the rate stated. The preference shares are classified as equity. Both were there all through the year.'],
    hints: ['What does each kind add to earnings for one extra share?', 'Test the lower one first, and the other one against the new figure.'],
    working: [
      { title: 'Debentures', text: `₹ ${dr} × 75% ÷ ${dk} = ${p2(dPer)} for an extra share` },
      { title: 'Preference shares', text: `₹ ${pr} ÷ ${pk} = ${p2(pPer)} for an extra share` },
      { title: 'Test', text: why[is] },
    ],
    explanation: 'A kind of potential share is taken in only if it lowers earnings per share below the figure reached so far.',
    correct: WHICH[is],
    errors: (['both', 'debt', 'pref', 'none'] as const).filter((k) => k !== is).map((k) => err(WHICH[k], `Chose “${WHICH[k]}”.`, why[is], k === (is === 'both' ? (dPer < pPer ? 'debt' : 'pref') : 'both') ? true : undefined)),
  };
}

function whichCheck(q: McqQuestion): string {
  const t = q.prompt.text;
  const g = (re: RegExp) => Number(t.match(re)![1]!.replace(/,/g, ''));
  const [dc, dr, dk] = [g(/has ([\d,]+) debentures/), g(/debentures of ₹ 100 at (\d+)%/), g(/%, each convertible into (\d+) equity shares?, and/)];
  const [pc, pr, pk] = [g(/and ([\d,]+) cumulative/), g(/preference shares of ₹ 100 at (\d+)%/), g(/convertible into (\d+) equity shares?\. The tax/)];
  return WHICH[sayWhich(g(/has ([\d,]+) equity/), g(/per share of ₹ ([\d,.]+\d)/), [(dr * 0.75) / dk, dc * dk], [pr / pk, pc * pk])];
}

export const figureTemplates: Template[] = [
  basic, issue, bonusNow, exRights, free,
  earnings, buyback, partly, restated, rightsLast, optionsDiluted, debentures, preference,
  issueThenBonus, rightsNow, service, converted, order, which,
].map(twoMarks);
