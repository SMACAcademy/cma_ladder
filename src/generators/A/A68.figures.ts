/**
 * A68 figure templates: the three limits on a buy-back, the price and the debt that they allow, premium, Capital Redemption Reserve,
 * and what is left afterwards. Each `check` works the figure again from the printed question.
 */
import { buyBackLimits, redemptionReserveNeeded } from '@/engine/accounting/shareCapital';
import type { Template } from '../api';
import type { Rng } from '../rng';
import type { McqQuestion } from '@/content/types';
import { COUNT, RUPEES, amounts, err, figureTemplate, grab, money, rupees, val, valOr0 } from '../C/costing.shared';
import { nos, pickCompany, sharesIn, twoMarks, whole } from './company.shared';

const L = {
  capital: 'Equity Share Capital in fully paid shares of ₹ 10',
  sp: 'Securities Premium',
  gr: 'General Reserve',
  pl: 'Surplus in the Statement of Profit and Loss',
  crr: 'Capital Redemption Reserve',
  rr: 'Revaluation Reserve',
  debt: 'Debts, secured and unsecured',
} as const;
const DOWN = 'Numbers of shares are rounded down to a whole share.';
const TO_CRR = 'The face value of the shares bought back moves from free reserves to Capital Redemption Reserve, which is not a free reserve. No fresh shares are issued.';

interface Funds { shares: number; sp: number; gr: number; pl: number; rr: number; funds: number }
/** Capital in shares of ₹ 10, free reserves of about 1 to 3 times the capital, and a revaluation reserve that does not count. */
function pickFunds(rng: Rng): Funds {
  const shares = 20_000 * rng.int(4, 25);
  const part = () => 20_000 * Math.max(2, Math.round((shares * 10 * (0.25 + 0.75 * rng.next())) / 20_000));
  const [sp, gr, pl, rr] = [part(), part(), part(), 20_000 * rng.int(3, 15)] as const;
  return { shares, sp, gr, pl, rr, funds: shares * 10 + sp + gr + pl };
}
const fundRows = (f: Funds) => [[L.capital, f.shares * 10], [L.sp, f.sp], [L.gr, f.gr], [L.pl, f.pl], [L.rr, f.rr]] as const;
const fundsIn = (q: McqQuestion) => val(q, L.capital) + val(q, L.sp) + val(q, L.gr) + val(q, L.pl);

// ---------------------------------------------------------------- c1: sources

const SOURCES = [
  { label: 'General Reserve, held in cash', ok: true },
  { label: 'Securities Premium, held in cash', ok: true },
  { label: 'New issue of 9% preference shares for this purpose', ok: true },
  { label: 'New issue of 8% debentures for this purpose', ok: true },
  { label: 'Loan from a bank for this purpose', ok: false },
  { label: 'New issue of equity shares for this purpose', ok: false },
] as const;
const fromSources = figureTemplate({
  id: 'A68.money-from-allowed-sources',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const good = rng.shuffle(SOURCES.filter((s) => s.ok)).slice(0, 3);
    const chosen = rng.shuffle([...good, ...SOURCES.filter((s) => !s.ok)]).map((s) => ({ ...s, x: 50_000 * rng.int(4, 30) }));
    const sum = (f: (s: (typeof chosen)[0]) => boolean) => chosen.filter(f).reduce((a, s) => a + s.x, 0);
    const answer = sum((s) => s.ok);
    const [loan, equity] = [chosen.find((s) => s.label.startsWith('Loan'))!, chosen.find((s) => s.label.includes('equity'))!];
    const less = rng.pick(chosen.filter((s) => s.ok));
    if (loan.x === equity.x) return null;
    return {
      text: `The finance team of ${pickCompany(rng)} lists the money that it could use to buy back equity shares. How much of it may be used under section 68 and the rules made under it?`,
      tables: [money(chosen.map((s) => [s.label, s.x] as const), ['Source', 'Amount'])],
      hints: ['An issue may pay for the buy-back if it is of another kind than the shares bought back.', 'Is borrowed money allowed from everyone?'],
      working: chosen.map((s) => ({ title: s.label, text: `${rupees(s.x)}: ${s.ok ? 'allowed' : 'barred'}` })),
      explanation: 'Free reserves, securities premium and an issue of securities of another kind are allowed. Equity shares are of the same kind, and money borrowed from a bank is barred.',
      answer,
      errors: [
        err(answer + loan.x, 'Counted the bank loan.', 'The rules bar money borrowed from banks and financial institutions.', true),
        err(answer + equity.x, 'Counted the new equity shares.', 'They are of the same kind as the shares bought back.'),
        err(answer - less.x, `Left out this source: ${less.label.charAt(0).toLowerCase()}${less.label.slice(1)}.`, 'The law allows it.'),
        err(answer - less.x + loan.x, `Used the bank loan in place of this source: ${less.label.charAt(0).toLowerCase()}${less.label.slice(1)}.`, 'The loan is barred, and the other source is allowed.'),
        err(answer - less.x + equity.x, `Used the equity shares in place of this source: ${less.label.charAt(0).toLowerCase()}${less.label.slice(1)}.`, 'The equity shares are barred, and the other source is allowed.'),
      ],
    };
  },
  check: (q) => SOURCES.filter((s) => s.ok).reduce((x, s) => x + valOr0(q, s.label), 0),
});

// ---------------------------------------------------------------- c3: 25% limits

const byNumber = figureTemplate({
  id: 'A68.limit-on-the-number-of-shares',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const face = rng.pick([10, 100]);
    const n = 4 * (face === 10 ? 5000 : 500) * rng.int(4, 30);
    const reserves = 50_000 * Math.round((n * face * (0.8 + 1.4 * rng.next())) / 50_000);
    const price = (face * rng.pick([16, 20, 25])) / 10;
    return {
      text: `${pickCompany(rng)} has an equity capital of ${rupees(n * face)} in fully paid shares of ${rupees(face)} each, and free reserves of ${rupees(reserves)}. It passes a special resolution to buy back shares at ${rupees(price)} each. Look only at the limit on the equity shares that can be bought back in one financial year. How many shares does this limit allow?`,
      hints: ['This limit compares capital with capital. Neither the price nor the reserves matter.'],
      working: [
        { title: 'Shares now', text: `${rupees(n * face)} ÷ ${rupees(face)} = ${nos(n)}` },
        { title: '25%', text: `${nos(n)} × 25% = ${nos(n / 4)}` },
      ],
      explanation: 'In one financial year a company may buy back at most 25% of its paid-up equity capital.',
      answer: n / 4,
      errors: [
        err((n * face + reserves) / 4 / price, 'Worked the limit on money and divided it by the price.', 'That is another limit: 25% of paid-up capital and free reserves together.', true),
        err(n / 10, 'Used 10%.', 'That rate belongs to a buy-back on the word of the Board alone, and it is a rate on money.'),
        err((n * face) / 4 / price, 'Divided 25% of the capital by the price.', 'The limit is on the face value of the shares bought back.'),
        err(n / 2, 'Used 50%.', 'The limit is 25%.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] as number) / (amounts(q)[1] as number)) * 0.25,
});

const moneyLimit = figureTemplate({
  id: 'A68.limit-on-the-money',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickFunds(rng);
    const crr = 20_000 * rng.int(4, 20);
    if (crr === f.rr) return null;
    return {
      text: `What is the largest sum that ${pickCompany(rng)} can spend on a buy-back of its equity shares in one year with a special resolution? Look only at the limit that is based on capital and free reserves.`,
      tables: [money([...fundRows(f), [L.crr, crr]], ['Particulars', 'Amount'])],
      hints: ['Two of the reserves are not free.', 'For this purpose the law counts securities premium as a free reserve.'],
      working: [
        { title: 'Capital and free reserves', text: `${rupees(f.shares * 10)} + ${rupees(f.sp)} + ${rupees(f.gr)} + ${rupees(f.pl)} = ${rupees(f.funds)}` },
        { title: '25%', text: rupees(f.funds / 4) },
      ],
      explanation: 'Section 68 allows 25% of paid-up capital and free reserves. It counts securities premium among the free reserves. A revaluation gain has not been realised, and Capital Redemption Reserve cannot be paid out, so both stay out.',
      answer: f.funds / 4,
      errors: [
        err((f.funds + f.rr) / 4, 'Counted the Revaluation Reserve.', 'It is not a free reserve.', true),
        err((f.funds + crr) / 4, 'Counted Capital Redemption Reserve.', 'It may be used for fully paid bonus shares only, so it is not free.'),
        err((f.funds + f.rr + crr) / 4, 'Counted every reserve.', 'Revaluation Reserve and Capital Redemption Reserve are not free.'),
        err((f.funds - f.sp) / 4, 'Left out Securities Premium.', 'For a buy-back the law counts it among the free reserves.'),
        err((f.shares * 10) / 4, 'Used the share capital only.', 'This limit is on capital and free reserves together.'),
        err((f.funds - f.shares * 10) / 4, 'Used the free reserves only.', 'Paid-up capital counts as well.'),
        err(f.funds / 10, 'Used 10%.', 'That is the limit when only the Board has decided.'),
      ],
    };
  },
  check: (q) => fundsIn(q) * 0.25,
});

const byMoney = figureTemplate({
  id: 'A68.shares-allowed-by-the-money-limit',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFunds(rng);
    const board = rng.bool();
    const rate = board ? 0.1 : 0.25;
    const price = rng.pick([16, 20, 25, 32, 40, 50]);
    const n = (x: number, r = rate) => Math.floor((x * r) / price + 1e-9);
    const company = pickCompany(rng);
    return {
      text: `${company} wants to buy back equity shares at ${rupees(price)} each. ${board ? 'Only the Board has passed a resolution, and the members have not been asked.' : 'The members have passed a special resolution.'} Look only at the limit that is based on capital and free reserves. How many shares can be bought back?`,
      tables: [money(fundRows(f), ['Particulars', 'Amount'])],
      conventions: [DOWN],
      hints: ['Which rate goes with the kind of resolution passed?'],
      working: [
        { title: 'Capital and free reserves', text: `${rupees(f.shares * 10)} + ${rupees(f.sp)} + ${rupees(f.gr)} + ${rupees(f.pl)} = ${rupees(f.funds)}` },
        { title: board ? '10%' : '25%', text: rupees(f.funds * rate) },
        { title: 'Shares', text: `${rupees(f.funds * rate)} ÷ ${rupees(price)} = ${nos(n(f.funds))}` },
      ],
      explanation: board ? 'On the word of the Board alone a company may spend up to 10% of its paid-up equity capital and free reserves.' : 'With a special resolution a company may spend up to 25% of its paid-up capital and free reserves.',
      answer: n(f.funds),
      errors: [
        board ? err(n(f.funds, 0.25), 'Used 25%.', 'That needs a special resolution of the members.', true) : err(n(f.funds, 0.1), 'Used 10%.', 'That is the limit for a resolution of the Board alone.', true),
        err(n(f.funds + f.rr), 'Counted the Revaluation Reserve.', 'It is not a free reserve.'),
        err(n(f.funds - f.sp), 'Left out Securities Premium.', 'For a buy-back the law counts it among the free reserves.'),
        err(f.shares * rate, 'Took the rate on the number of shares.', 'This limit is on money, so the price decides the number.'),
        err(n(f.funds) * (price / 10), 'Divided by the face value.', 'Each share costs the company the full price.'),
      ],
    };
  },
  check: (q) => Math.floor((fundsIn(q) * (/Only the Board/.test(q.prompt.text) ? 10 : 25)) / 100 / (amounts(q)[0] as number) + 1e-9),
});

// ---------------------------------------------------------------- c4: debts

const debtAllowed = figureTemplate({
  id: 'A68.largest-debt-after-a-buy-back',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFunds(rng);
    const price = rng.pick([16, 20, 25, 30, 40]);
    const n = 1000 * Math.round((f.shares * (0.1 + 0.14 * rng.next())) / 1000);
    const left = f.funds - n * price - n * 10;
    const free = f.funds - f.shares * 10;
    if (n * price > f.funds / 4 || left < f.funds * 0.4 || n * 40 === 2 * f.rr) return null;
    return {
      text: `${pickCompany(rng)} has a paid-up equity capital of ${rupees(f.shares * 10)} in shares of ${rupees(10)} each, and free reserves of ${rupees(free)}, securities premium included. It buys back ${nos(n)} equity shares at ${rupees(price)} each. What is the most that its debts may come to after the buy-back?`,
      conventions: [TO_CRR, 'The company has no other class of shares, and no higher ratio has been notified for it.'],
      hints: ['Debts may be twice what is left of capital and free reserves.', 'Two sums leave capital and free reserves: the price paid, and the transfer to Capital Redemption Reserve.'],
      working: [
        { title: 'Paid out', text: `${nos(n)} × ${rupees(price)} = ${rupees(n * price)}` },
        { title: 'To Capital Redemption Reserve', text: `${nos(n)} × ${rupees(10)} = ${rupees(n * 10)}` },
        { title: 'Capital and free reserves left', text: `${rupees(f.funds)} − ${rupees(n * price)} − ${rupees(n * 10)} = ${rupees(left)}` },
        { title: 'Debts', text: `2 × ${rupees(left)} = ${rupees(2 * left)}` },
      ],
      explanation: 'The ratio of debts to paid-up capital and free reserves may be at most 2 : 1 after the buy-back.',
      answer: 2 * left,
      errors: [
        err(2 * (left + n * 10), 'Left out the transfer to Capital Redemption Reserve.', 'That reserve is not free, so it no longer counts.', true),
        err(2 * f.funds, 'Used capital and free reserves before the buy-back.', 'The ratio has to hold afterwards.'),
        err(left, 'Allowed debts equal to capital and free reserves.', 'They may be twice as high.'),
        err(2 * (left - n * 10), 'Deducted the face value twice.', 'It is a part of the price paid, and moves once more to Capital Redemption Reserve.'),
        err(2 * (f.funds - n * 10), 'Deducted the face value only.', 'The premium paid leaves the free reserves as well.'),
      ],
    };
  },
  check: (q) => {
    const [capital = NaN, face = NaN, free = NaN, price = NaN] = amounts(q);
    return 2 * (capital + free - (sharesIn(q)[0] as number) * (price + face));
  },
});

const byDebt = figureTemplate({
  id: 'A68.shares-allowed-by-the-debt-limit',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const f = pickFunds(rng);
    const price = rng.pick([15, 20, 22, 25, 30, 40]);
    const n = 500 * Math.round((f.shares * (0.08 + 0.3 * rng.next())) / 500);
    const debt = 2 * (f.funds - n * (price + 10));
    const free = f.funds - f.shares * 10;
    if (debt <= 0 || n <= 0) return null;
    const room = f.funds - debt / 2;
    const down = (x: number) => Math.floor(x + 1e-9);
    return {
      text: `${pickCompany(rng)} has a paid-up equity capital of ${rupees(f.shares * 10)} in shares of ${rupees(10)} each, free reserves of ${rupees(free)}, securities premium included, and debts of ${rupees(debt)}. The debts will not change. It plans to buy back shares at ${rupees(price)} each. Look only at the limit on debts. How many shares can it buy back?`,
      conventions: [TO_CRR, DOWN],
      hints: ['What must capital and free reserves come to, at the least, for these debts?', 'How much does each share bought back take away from them?'],
      working: [
        { title: 'Least capital and free reserves', text: `${rupees(debt)} ÷ 2 = ${rupees(debt / 2)}` },
        { title: 'Room', text: `${rupees(f.funds)} − ${rupees(debt / 2)} = ${rupees(room)}` },
        { title: 'Used by each share', text: `${rupees(price)} paid + ${rupees(10)} to Capital Redemption Reserve = ${rupees(price + 10)}` },
        { title: 'Shares', text: `${rupees(room)} ÷ ${rupees(price + 10)} = ${nos(n)}` },
      ],
      explanation: 'After the buy-back, debts may be at most twice paid-up capital and free reserves. The money paid and the transfer to Capital Redemption Reserve both lower that base.',
      answer: n,
      errors: [
        err(down(room / price), 'Left out the transfer to Capital Redemption Reserve.', 'It takes the face value of each share out of the free reserves.', true),
        err(down(room / 10), 'Divided by the face value.', 'Each share takes away its price as well.'),
        err(down(room / (price - 10)), 'Divided by the premium.', 'The whole price leaves the company.'),
        err(down(f.funds / 4 / price), 'Used the limit on money.', 'The question asks for the limit on debts.'),
        err(f.shares / 4, 'Took 25% of the shares.', 'That is the limit on the number of shares.'),
      ],
    };
  },
  check: (q) => {
    const [capital = NaN, face = NaN, free = NaN, debt = NaN, price = NaN] = amounts(q);
    return Math.floor((capital + free - debt / 2) / (price + face) + 1e-9);
  },
});

const allThree = figureTemplate({
  id: 'A68.most-shares-under-all-limits',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const f = pickFunds(rng);
    const price = rng.pick([20, 25, 30, 40, 50, 60, 75]);
    const n = 500 * Math.round((f.shares * (0.1 + 0.28 * rng.next())) / 500);
    const debt = 2 * (f.funds - n * (price + 10));
    if (debt <= 0) return null;
    const b = buyBackLimits({ shares: f.shares, face: 10, freeReserves: f.sp + f.gr + f.pl, debt, price });
    const three = [b.byShares, b.byResources, b.byDebt];
    if (new Set(three).size < 3) return null;
    const [low, mid, high] = [...three].sort((x, y) => x - y) as [number, number, number];
    if (mid - low < 0.05 * low || high - mid < 0.03 * mid || low < 1000) return null;
    const names = [['the number of shares', b.byShares], ['money', b.byResources], ['debts', b.byDebt]] as const;
    const nameOf = (x: number) => (names.find((y) => y[1] === x) ?? names[0])[0];
    const noCrr = Math.min(b.byShares, b.byResources, Math.floor((f.funds - debt / 2) / price + 1e-9));
    return {
      text: `${pickCompany(rng)} wants to buy back as many equity shares as it can this year, at ${rupees(price)} each, with a special resolution. How many can it buy back under section 68?`,
      tables: [money([...fundRows(f), [L.debt, debt]], ['Particulars', 'Amount'])],
      conventions: [TO_CRR, 'The debts stay the same.', DOWN],
      hints: ['There are three limits. The lowest one counts.'],
      working: [
        { title: 'Number of shares', text: `25% of ${nos(f.shares)} = ${nos(b.byShares)}` },
        { title: 'Money', text: `25% of ${rupees(f.funds)} ÷ ${rupees(price)} = ${nos(b.byResources)}` },
        { title: 'Debts', text: `(${rupees(f.funds)} − ${rupees(debt)} ÷ 2) ÷ ${rupees(price + 10)} = ${nos(b.byDebt)}` },
        { title: 'Lowest', text: nos(low) },
      ],
      explanation: 'A buy-back has to be within all three limits, so the lowest one decides.',
      answer: low,
      errors: [
        err(mid, `Stopped at the limit on ${nameOf(mid)}.`, `The limit on ${nameOf(low)} is lower.`, true),
        err(high, `Took the limit on ${nameOf(high)}.`, 'It is the highest of the three, and the lowest one counts.'),
        ...(noCrr > low ? [err(noCrr, 'Left out the transfer to Capital Redemption Reserve in the limit on debts.', 'It lowers the free reserves by the face value of each share.')] : []),
        err(Math.floor(((f.funds - debt / 2) / 2) / (price + 10)), 'Halved the room under the debt limit.', 'The room is what capital and free reserves can lose.'),
        err(Math.floor(0.1 * f.shares), 'Used 10% of the shares.', 'That is the rate for a resolution of the Board alone.'),
        err(Math.floor((f.funds + f.rr) / 4 / price), 'Counted the Revaluation Reserve in the limit on money.', 'It is not a free reserve, and the other limits have to be checked too.'),
      ],
    };
  },
  check: (q) => {
    const funds = fundsIn(q);
    const price = amounts(q)[0] as number;
    return Math.floor(Math.min(val(q, L.capital) / 40, funds / 4 / price, (funds - val(q, L.debt) / 2) / (price + 10)) + 1e-9);
  },
});

const highestPrice = figureTemplate({
  id: 'A68.highest-price-allowed',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const shares = 40_000 * rng.int(3, 15);
    const n = shares / 4;
    const byMoneyPrice = rng.int(16, 60);
    const byDebtPrice = rng.int(16, 60);
    const funds = 4 * n * byMoneyPrice;
    const debt = 2 * (funds - n * (byDebtPrice + 10));
    const free = funds - shares * 10;
    const answer = Math.min(byMoneyPrice, byDebtPrice);
    const other = Math.max(byMoneyPrice, byDebtPrice);
    if (other - answer < 3 || debt <= 0) return null;
    return {
      text: `${pickCompany(rng)} has ${nos(shares)} fully paid equity shares of ${rupees(10)} each, free reserves of ${rupees(free)}, securities premium included, and debts of ${rupees(debt)}, which will not change. It has a special resolution to buy back ${nos(n)} shares, 25% of the total. What is the highest price a share that section 68 lets it pay?`,
      conventions: [TO_CRR],
      hints: ['The number of shares is within its limit. Two other limits are left.'],
      working: [
        { title: 'Limit on money', text: `25% of ${rupees(funds)} ÷ ${nos(n)} = ${rupees(byMoneyPrice)}` },
        { title: 'Limit on debts', text: `(${rupees(funds)} − ${rupees(debt)} ÷ 2) ÷ ${nos(n)} − ${rupees(10)} = ${rupees(byDebtPrice)}` },
        { title: 'Lower of the two', text: rupees(answer) },
      ],
      explanation: 'The price has to respect both limits. In the limit on debts each share uses up its price and, through Capital Redemption Reserve, its face value.',
      answer,
      errors: [
        err(other, byMoneyPrice < byDebtPrice ? 'Took the limit on debts.' : 'Took the limit on money.', 'The other limit gives a lower price.', true),
        err(byDebtPrice + 10, 'Left out the transfer to Capital Redemption Reserve in the limit on debts.', `It takes ₹ 10 a share out of the free reserves${byMoneyPrice < byDebtPrice ? ', and the limit on money is lower still' : ''}.`),
        err(free / 4 / n, 'Used the free reserves only in the limit on money.', 'Paid-up capital counts as well.'),
        err(funds / 10 / n, 'Used 10% in the limit on money.', 'That is the rate for a resolution of the Board alone.'),
        ...(byDebtPrice < byMoneyPrice ? [err(answer - 10, 'Deducted the face value twice in the limit on debts.', 'It moves to Capital Redemption Reserve once.')] : []),
      ],
    };
  },
  check: (q) => {
    const [all = NaN, n = NaN] = sharesIn(q);
    const [face = NaN, free = NaN, debt = NaN] = amounts(q);
    const funds = all * face + free;
    return Math.min(funds / 4 / n, (funds - debt / 2) / n - face);
  },
});

// ---------------------------------------------------------------- c5 and c6: entries

const premiumPaid = figureTemplate({
  id: 'A68.premium-on-a-buy-back',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const face = rng.pick([10, 100]);
    const n = (face === 10 ? 1000 : 100) * rng.int(6, 50);
    const first = (face / 10) * rng.int(11, 14);
    const price = (face / 10) * rng.pick([16, 18, 22, 25, 28, 32]);
    return {
      text: `${pickCompany(rng)} once issued equity shares of ${rupees(face)} each at ${rupees(first)}. It now buys back ${nos(n)} of these fully paid shares at ${rupees(price)} each. How much is debited to Premium on Buy-back?`,
      hints: ['The share capital account loses what it had been credited with.'],
      working: [
        { title: 'On one share', text: `${rupees(price)} − ${rupees(face)} = ${rupees(price - face)}` },
        { title: 'Premium', text: `${nos(n)} × ${rupees(price - face)} = ${rupees(n * (price - face))}` },
      ],
      explanation: 'Equity Share Capital is debited with the face value, and everything paid beyond it is premium. The price at the first issue does not matter.',
      answer: n * (price - face),
      errors: [
        err(n * (price - first), 'Deducted the first issue price.', 'Share capital holds only the face value of these shares.', true),
        err(n * price, 'Took the whole price.', 'The face value is debited to Equity Share Capital.'),
        err(n * face, 'Took the face value.', 'That is the debit to Equity Share Capital.'),
        err(n * (first - face), 'Took the premium on the first issue.', 'It was received long ago. The question is about the sum now paid.'),
      ],
    };
  },
  check: (q) => {
    const [face = NaN, , price = NaN] = amounts(q);
    return grab(q, /buys back ([\d,]+) of/) * (price - face);
  },
});

const FRESH = ['8% preference shares', '9% preference shares', '10% preference shares'] as const;
const crrNeeded = figureTemplate({
  id: 'A68.capital-redemption-reserve-needed',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = 1000 * rng.int(12, 60);
    const price = rng.pick([16, 18, 24, 25, 28, 30]);
    const fresh = rng.bool() ? 0 : 10_000 * Math.round((n * 10 * (0.3 + 0.4 * rng.next())) / 10_000);
    const extra = fresh ? fresh / 10 : 0;
    const answer = redemptionReserveNeeded(n * 10, fresh);
    if (answer === fresh) return null;
    return {
      text: `${pickCompany(rng)} buys back ${nos(n)} equity shares of ${rupees(10)} each at ${rupees(price)} each. ${fresh ? `For this it issues ${rng.pick(FRESH)} with a face value of ${rupees(fresh)}, at a premium of ${rupees(extra)} in all, and takes the rest from free reserves.` : 'All of the money comes from free reserves.'} How much goes to Capital Redemption Reserve?`,
      hints: [fresh ? 'How much of the face value is replaced by new share capital?' : 'The reserve stands in for the share capital that has gone.'],
      working: [
        { title: 'Face value bought back', text: `${nos(n)} × ${rupees(10)} = ${rupees(n * 10)}` },
        ...(fresh ? [{ title: 'Less face value of the new shares', text: `${rupees(n * 10)} − ${rupees(fresh)} = ${rupees(answer)}` }] : []),
      ],
      explanation: fresh ? 'New share capital replaces a part of the old. The reserve has to cover only the rest.' : 'A sum equal to the face value of the shares bought back is moved from free reserves, so that capital and this reserve together stay whole.',
      answer,
      errors: [
        fresh ? err(n * 10, 'Left out the new shares.', 'Their face value takes the place of a part of the old capital.', true) : err(n * price, 'Took the whole price.', 'The reserve is for the face value only.', true),
        err(n * (price - 10), 'Took the premium paid.', 'The premium is charged to reserves. It does not go to this one.'),
        ...(fresh ? [err(n * 10 - fresh - extra, 'Deducted the premium on the new shares as well.', 'Only the face value of new shares replaces capital.'), err(n * price - fresh, 'Started from the whole price.', 'The reserve is for the face value only.')] : [err(n * 10 * 0.5, 'Took half of the face value.', 'The law asks for the full face value.'), err(n * (price + 10), 'Added the face value to the price.', 'The price already contains it.')]),
      ],
    };
  },
  check: (q) => {
    const fresh = /face value of ₹ ([\d,]+)/.exec(q.prompt.text)?.[1];
    return (sharesIn(q)[0] as number) * 10 - Number((fresh ?? '0').replace(/,/g, ''));
  },
});

const generalLeft = figureTemplate({
  id: 'A68.general-reserve-after-a-buy-back',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = 1000 * rng.int(8, 40);
    const price = rng.pick([18, 20, 24, 25, 30, 35]);
    const premium = n * (price - 10);
    const sp = 5000 * Math.round((premium * (0.3 + 0.5 * rng.next())) / 5000);
    const gr = 10_000 * Math.round((n * price * (1.2 + 1.2 * rng.next())) / 10_000);
    const rest = premium - sp;
    const answer = gr - rest - n * 10;
    if (rest <= 0 || rest === sp || gr <= n * price) return null;
    return {
      text: `${pickCompany(rng)} buys back ${nos(n)} equity shares of ${rupees(10)} each at ${rupees(price)} each, out of its own funds. What is the balance of General Reserve after the buy-back?`,
      tables: [money([[L.sp, sp], [L.gr, gr]], ['Before the buy-back', 'Amount'])],
      conventions: ['The premium on the buy-back is charged to Securities Premium as far as it goes, and then to General Reserve. The transfer to Capital Redemption Reserve is made from General Reserve.'],
      hints: ['General Reserve loses two sums.'],
      working: [
        { title: 'Premium', text: `${nos(n)} × ${rupees(price - 10)} = ${rupees(premium)}` },
        { title: 'From General Reserve for the premium', text: `${rupees(premium)} − ${rupees(sp)} = ${rupees(rest)}` },
        { title: 'To Capital Redemption Reserve', text: `${nos(n)} × ${rupees(10)} = ${rupees(n * 10)}` },
        { title: 'Balance', text: `${rupees(gr)} − ${rupees(rest)} − ${rupees(n * 10)} = ${rupees(answer)}` },
      ],
      explanation: 'The premium is a true cost of the buy-back. The transfer only gives a part of the reserve a new name, and keeps it from being paid out as dividend.',
      answer,
      errors: [
        err(gr - rest, 'Left out the transfer to Capital Redemption Reserve.', 'The face value of the shares moves out of General Reserve.', true),
        err(gr - n * 10, 'Left out the premium.', 'Securities Premium is not enough for it.'),
        err(gr - premium - n * 10, 'Charged the whole premium to General Reserve.', 'Securities Premium bears it first.'),
        err(gr - rest - n * price, 'Moved the whole price to Capital Redemption Reserve.', 'Only the face value goes there.'),
        err(gr - sp - n * 10, 'Charged General Reserve with the part that Securities Premium bore.', 'General Reserve bears the rest.'),
        err(gr, 'Left General Reserve as it was.', 'Two sums are taken from it.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [face = NaN, price = NaN] = amounts(q);
    return val(q, L.gr) + val(q, L.sp) - (sharesIn(q)[0] as number) * (price - face) - (sharesIn(q)[0] as number) * face;
  },
});

// ---------------------------------------------------------------- c7: afterwards

const freeAfter = figureTemplate({
  id: 'A68.free-reserves-after-a-buy-back',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = 1000 * rng.int(10, 40);
    const price = rng.pick([18, 20, 24, 25, 30]);
    const [sp, gr, pl] = [0, 0, 0].map(() => 10_000 * Math.round((n * price * (0.35 + 0.6 * rng.next())) / 10_000)) as [number, number, number];
    const cost = 10_000 * rng.int(20, 60);
    const profit = 5000 * rng.pick([-8, -6, -4, -3, 3, 4, 6, 8, 10]);
    const free = sp + gr + pl;
    const answer = free + profit - n * price;
    if (answer < 0.15 * free) return null;
    return {
      text: `To pay for a buy-back, ${pickCompany(rng)} sells investments that stand in its books at ${rupees(cost)} for ${rupees(cost + profit)}. It then buys back ${nos(n)} equity shares of ${rupees(10)} each at ${rupees(price)} each. No new shares are issued. How much do its free reserves come to afterwards, securities premium included?`,
      tables: [money([[L.sp, sp], [L.gr, gr], [L.pl, pl]], ['Before the sale and the buy-back', 'Amount'])],
      conventions: ['The premium on the buy-back and the transfer to Capital Redemption Reserve are both taken from these reserves. Leave out tax.'],
      hints: ['The sale changes the free reserves too.', 'Is Capital Redemption Reserve a free reserve?'],
      working: [
        { title: 'After the sale', text: `${rupees(free)} ${profit > 0 ? '+' : '−'} ${rupees(Math.abs(profit))} = ${rupees(free + profit)}` },
        { title: 'Premium', text: `${nos(n)} × ${rupees(price - 10)} = ${rupees(n * (price - 10))}` },
        { title: 'To Capital Redemption Reserve', text: `${nos(n)} × ${rupees(10)} = ${rupees(n * 10)}` },
        { title: 'Afterwards', text: `${rupees(free + profit)} − ${rupees(n * (price - 10))} − ${rupees(n * 10)} = ${rupees(answer)}` },
      ],
      explanation: 'Premium and transfer together equal the price paid. So the free reserves fall by the whole price, although share capital falls as well.',
      answer,
      errors: [
        err(answer + n * 10, 'Left out the transfer to Capital Redemption Reserve.', 'That reserve cannot be paid out as dividend, so it is not free.', true),
        err(answer - profit, `Left out the ${profit > 0 ? 'profit' : 'loss'} on the investments.`, 'It is part of the surplus of the year.'),
        err(answer - 2 * profit, profit > 0 ? 'Deducted the profit on the investments.' : 'Added the loss on the investments.', profit > 0 ? 'A profit adds to free reserves.' : 'A loss lowers free reserves.'),
        err(answer + n * (price - 10), 'Left out the premium.', 'It is charged to these reserves.'),
        err(answer - n * 10, 'Deducted the face value twice.', 'Equity Share Capital bears it once, and it moves once to Capital Redemption Reserve.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, sold = NaN, , price = NaN] = amounts(q);
    return valOr0(q, L.sp) + valOr0(q, L.gr) + valOr0(q, L.pl) + sold - cost - (sharesIn(q)[0] as number) * price;
  },
});

const epsAfter = figureTemplate({
  id: 'A68.earnings-per-share-afterwards',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const left = 10_000 * rng.int(6, 30);
    const n = 5000 * Math.round((left * (0.12 + 0.18 * rng.next())) / 5000);
    const before = left + n;
    const eps = rng.int(6, 20);
    const price = rng.pick([80, 100, 120, 150]);
    const r = rng.pick([5, 6, 8]);
    const lost = (n * price * r) / 100;
    const profit = left * eps + lost;
    if (n / before > 0.25 || !whole(lost, profit) || profit / before < 4) return null;
    return {
      text: `${pickCompany(rng)} has ${nos(before)} equity shares and earns ${rupees(profit)} a year for them after tax. It buys back ${nos(n)} shares at ${rupees(price)} each. The money had been in deposits that earned ${r}% a year after tax. All else stays the same. What are the earnings per share in a full year after the buy-back?`,
      hints: ['Both the profit and the number of shares change.'],
      conventions: ['Give the figure to the nearest rupee.'],
      working: [
        { title: 'Income lost', text: `${nos(n)} × ${rupees(price)} × ${r}% = ${rupees(lost)}` },
        { title: 'Profit', text: `${rupees(profit)} − ${rupees(lost)} = ${rupees(profit - lost)}` },
        { title: 'Earnings per share', text: `${rupees(profit - lost)} ÷ ${nos(left)} = ${rupees(eps)}` },
      ],
      explanation: `Before the buy-back it was about ${rupees(Math.round((profit / before) * 100) / 100)}. A buy-back changes it through fewer shares and through the income that the money no longer earns.`,
      answer: eps,
      errors: [
        err(profit / left, 'Left out the income lost on the deposits.', 'The money has gone to the holders and earns nothing for the company.', true),
        err(profit / before, 'Used the shares and profit before the buy-back.', 'There are fewer shares now, and the profit has changed.'),
        err((profit - lost) / before, 'Kept the old number of shares.', 'The shares bought back no longer exist.'),
        err((profit + lost) / left, 'Added the income lost.', 'It is no longer earned.'),
        err((profit - lost) / n, 'Divided by the shares bought back.', 'Earnings belong to the shares that are left.'),
      ],
    };
  },
  check: (q) => {
    const [before = NaN, n = NaN] = sharesIn(q);
    const [profit = NaN, price = NaN] = amounts(q);
    return (profit - (n * price * grab(q, /earned (\d+)% a year/)) / 100) / (before - n);
  },
});

export const figureTemplates: Template[] = [
  byNumber, moneyLimit, premiumPaid, crrNeeded,
  fromSources, byMoney, debtAllowed, generalLeft, epsAfter,
  byDebt, allThree, highestPrice, freeAfter,
].map(twoMarks);
