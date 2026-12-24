/**
 * A37 figure templates: shares by contribution, a building contract and an underwriting venture with separate books (c2),
 * own dealings with debtors and bills (c4), interest and commission (c5), unsold goods at a year end (c6), agents,
 * and a consignment that becomes a joint venture (c7). Each `check` works the answer again from the printed question.
 */
import type { McqQuestion } from '@/content/types';
import { divide, settle } from '@/engine/accounting/jointVenture';
import type { Template } from '../api';
import { RUPEES, count, err, figureTemplate, grab, rupees, val } from '../C/costing.shared';
import type { Rng } from '../rng';
import { LOOSE, agents, listOf, plus, twoMarks, whole } from './A36.shared';

const RATIOS = [[3, 2], [2, 1], [5, 3], [3, 1], [4, 3], [1, 1]] as const;
const ratioText = (r: readonly number[]) => (r[0] === r[1] ? 'equally' : `in the ratio ${r.join(':')}`);
/** The ratio printed in a question; equal shares when the text says so. */
export const printedRatio = (q: Pick<McqQuestion, 'prompt' | 'conventions'>): [number, number] => {
  const t = [q.prompt.text, ...q.conventions].join('\n');
  const m = /(\d+):(\d+)/.exec(t);
  return m ? [Number(m[1]), Number(m[2])] : /equally/.test(t) ? [1, 1] : [NaN, NaN];
};
/** The share of the first (0) or second (1) co-venturer. */
const part = (q: McqQuestion, i: 0 | 1) => {
  const r = printedRatio(q);
  return r[i] / (r[0] + r[1]);
};
const two = (rng: Rng) => agents(rng, 2) as [string, string];
const conv = (q: McqQuestion, re: RegExp) => Number((re.exec(q.conventions.join('\n'))?.[1] ?? 'NaN').replace(/,/g, ''));

// ---------------------------------------------------------------- c2: separate books

const byContribution = figureTemplate({
  id: 'A37.share-by-contribution',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const [x, y] = rng.pick([[3, 2], [4, 3], [5, 3], [5, 4], [2, 1], [2, 3], [3, 4], [3, 5]] as const);
    const unit = rng.step(20_000, 40_000, 5000);
    const goods = Math.round((x * unit * rng.pick([0.3, 0.4, 0.5])) / 1000) * 1000;
    const spent = Math.round((y * unit * rng.pick([0.1, 0.2])) / 1000) * 1000;
    const [cashA, cashB] = [x * unit - goods, y * unit - spent];
    const profit = (x + y) * rng.step(3000, 9000, 500);
    const [right, other] = divide(profit, [x, y]) as [number, number];
    return {
      text: `${A} and ${B} keep a separate set of books for a joint venture. They share profit in the ratio of what each has contributed, in whatever form. ${A} paid ${rupees(cashA)} into the Joint Bank Account and supplied goods of ${rupees(goods)}. ${B} paid in ${rupees(cashB)} and met expenses of ${rupees(spent)} privately. The profit is ${rupees(profit)}. What is the share of ${A}?`,
      hints: ['Goods and expenses paid privately are contributions too.'],
      working: [
        { title: 'Contributions', text: `${A}: ${plus(cashA, goods)} = ${rupees(x * unit)}. ${B}: ${plus(cashB, spent)} = ${rupees(y * unit)}. Ratio ${x}:${y}` },
        { title: `Share of ${A}`, text: `${rupees(profit)} × ${x} ÷ ${x + y} = ${rupees(right)}` },
      ],
      explanation: `${A} gets ${rupees(right)}. Both the goods and the expenses are credited to the person who provided them, like money.`,
      answer: right,
      errors: [
        err((profit * cashA) / (cashA + cashB), 'Took the money paid in alone.', 'The goods supplied and the expenses met privately were contributed too.', true),
        err(profit / 2, 'Shared the profit equally.', 'Equal shares apply only when nothing else is agreed.'),
        err(other, `Gave the share of ${B}.`, `The question asks for the share of ${A}.`),
        err((profit * x * unit) / (x * unit + cashB), `Left out the expenses paid by ${B}.`, 'They were met for the venture out of private money, so they count.'),
        err((profit * cashA) / (cashA + y * unit), `Left out the goods supplied by ${A}.`, 'Goods from own stock are a contribution at their agreed value.'),
      ],
    };
  },
  check(q) {
    const [a = NaN, g = NaN, b = NaN, e = NaN, p = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    return (p * (a + g)) / (a + g + b + e);
  },
});

const contract = figureTemplate({
  id: 'A37.paid-from-the-joint-bank-account',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const ratio = rng.pick(RATIOS);
    const s = (a: number, b: number) => rng.step(a, b, 5000);
    const p = { cashA: s(80_000, 1_60_000), cashB: s(60_000, 1_20_000), supplied: s(20_000, 60_000), fees: s(10_000, 25_000), material: s(1_20_000, 2_00_000), wages: s(80_000, 1_40_000), plant: s(15_000, 40_000), owing: s(10_000, 30_000), price: 0 };
    const cost = p.supplied + p.fees + p.material + p.wages + p.owing;
    const profit = (ratio[0] + ratio[1]) * rng.step(8000, 20_000, 1000);
    p.price = cost + profit - p.plant;
    const [shareA] = divide(profit, ratio) as [number];
    const right = p.cashA + p.supplied + shareA - p.plant;
    const of = ratio[0] / (ratio[0] + ratio[1]);
    if (p.price % 1000 !== 0 || right < 60_000) return null;
    return {
      text: `${A} and ${B} built a school hall as a joint venture, with a separate set of books, sharing profit ${ratioText(ratio)}. How much is paid to ${A} from the Joint Bank Account when the venture is closed?`,
      tables: [{ head: ['Particulars', 'Amount'], rows: [
        [`Paid into the joint account by ${A}`, rupees(p.cashA)], [`Paid into the joint account by ${B}`, rupees(p.cashB)], [`Material supplied by ${A}`, rupees(p.supplied)], [`Architect’s fees paid privately by ${B}`, rupees(p.fees)],
        ['Material and wages paid from the joint account', rupees(p.material + p.wages)], ['Contract price received in the joint account', rupees(p.price)], [`Mixer and tools taken over by ${A}`, rupees(p.plant)], [`Supplier’s bill unpaid, taken over by ${B}`, rupees(p.owing)],
      ] }],
      hints: ['Find the profit first. The unpaid bill is a cost all the same.', `Then list what the venture owes to ${A} and what ${A} has had from it.`],
      working: [
        { title: 'Costs', text: `${plus(p.supplied, p.fees, p.material + p.wages, p.owing)} = ${rupees(cost)}` },
        { title: 'Profit', text: `${plus(p.price, p.plant)} − ${rupees(cost)} = ${rupees(profit)}; share of ${A} ${rupees(shareA)}` },
        { title: `Due to ${A}`, text: `${plus(p.cashA, p.supplied, shareA)} − ${rupees(p.plant)} = ${rupees(right)}` },
      ],
      explanation: `${A} receives ${rupees(right)}. ${B} will pay the supplier privately, so ${B} is credited with that bill and the venture is debited.`,
      answer: right,
      errors: [
        err(right + p.owing * of, 'Left the unpaid bill out of the costs.', `The material was used for the hall. ${B} pays the bill later, for the venture.`, true),
        err(right + p.plant, `Did not charge ${A} with the mixer and tools.`, `They belonged to the venture, and ${A} has kept them.`),
        err(right - p.supplied, `Left out the material supplied by ${A}.`, `The venture owes ${A} for it as for money.`),
        err(right - p.plant * of, 'Left the mixer and tools out of the income of the venture.', 'Taking them over is like a sale at the agreed value, so it raises the profit.'),
        err(right - shareA, 'Left out the share of profit.', 'The profit is owed to the co-venturers.'),
      ],
    };
  },
  check(q) {
    const [cashA = NaN, , supplied = NaN, fees = NaN, spent = NaN, price = NaN, plant = NaN, owing = NaN] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/[₹ ,]/g, '')));
    return cashA + supplied - plant + (price + plant - supplied - fees - spent - owing) * part(q, 0);
  },
});

const V = { issue: 'Shares offered to the public', taken: 'Shares applied for by the public', free: 'Fully paid shares given to the venturers as a part of the fee', spent: 'Expenses paid by the venturers' } as const;

const underwriting = figureTemplate({
  id: 'A37.venture-to-guarantee-an-issue-of-shares',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const issue = rng.pick([1_00_000, 1_50_000, 2_00_000]);
    const short = rng.step(4000, 12_000, 1000);
    const free = rng.step(1000, 3000, 500);
    const pct = rng.pick([2, 2.5, 3]);
    const price = rng.pick([8, 9, 11, 12]);
    const spent = rng.step(6000, 18_000, 1000);
    const fee = (issue * 10 * pct) / 100;
    const got = (short + free) * price;
    const right = fee + got - short * 10 - spent;
    if (right < 15_000 || !whole(fee, got)) return null;
    return {
      text: `${A} and ${B}, as a joint venture, guarantee that all shares of ₹ 10 offered by a new company will be taken up at par. They buy whatever the public does not apply for. The company pays them a commission of ${pct}% on the whole issue in cash, and gives them some shares. Later they sell all their shares at ${rupees(price)} each. What is the profit of the venture?`,
      tables: [{ head: ['Particulars', 'Figure'], rows: [[V.issue, count(issue)], [V.taken, count(issue - short)], [V.free, count(free)], [V.spent, rupees(spent)]] }],
      hints: ['How many shares did they buy, and how many did they get without paying?'],
      working: [
        { title: 'Shares bought', text: `${count(issue)} − ${count(issue - short)} = ${count(short)}, at ₹ 10 = ${rupees(short * 10)}` },
        { title: 'Income', text: `Commission ${rupees(fee)}; sale of ${count(short + free)} shares at ${rupees(price)} = ${rupees(got)}` },
        { title: 'Profit', text: `${plus(fee, got)} − ${rupees(short * 10)} − ${rupees(spent)} = ${rupees(right)}` },
      ],
      explanation: `The profit is ${rupees(right)}. The shares given as a fee cost nothing, so all that they fetch is income.`,
      answer: right,
      errors: [
        err(right - free * 10, 'Charged the venture with ₹ 10 for each share received as a fee.', 'They were given for the guarantee. Nothing was paid for them.', true),
        err(right - free * price, 'Left out the shares received as a fee.', 'They were sold too, and the money belongs to the venture.'),
        err(right - fee + (short * 10 * pct) / 100, 'Took the commission on the shares left over.', 'It is on the whole issue.'),
        err(right + free * 10, 'Counted the shares received as a fee twice, at par and at the sale.', 'They bring in money once, when they are sold.'),
        err(right + spent, 'Left out the expenses.', 'They were paid for the venture.'),
        err(right - (got - (short + free) * 10), 'Took the shares at par in place of the price obtained.', 'The venture gets what the buyers paid.'),
      ],
    };
  },
  check(q) {
    const short = val(q, V.issue) - val(q, V.taken);
    const pct = grab(q, /commission of ([\d.]+)%/);
    const price = grab(q, /shares at ₹ ([\d.]+) each/);
    return (val(q, V.issue) * 10 * pct) / 100 + val(q, V.free) * price + short * (price - 10) - val(q, V.spent);
  },
});

// ---------------------------------------------------------------- c4: own dealings only

const ownCredits = figureTemplate({
  id: 'A37.credit-from-own-sales-and-debtors',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const p = { cash: rng.step(40_000, 90_000, 1000), credit: rng.step(60_000, 1_20_000, 1000), bad: rng.step(2000, 6000, 500), off: rng.step(800, 2400, 100), due: rng.step(6000, 18_000, 1000), other: rng.step(20_000, 50_000, 1000) };
    const right = p.cash + p.credit - p.bad - p.off;
    return {
      text: `${A} and ${B} each record only their own dealings for a joint venture. ${A} keeps an account called “Joint Venture with ${B}”, and a separate account for customers. What net amount do these dealings leave on the credit side of “Joint Venture with ${B}”?`,
      tables: [{ head: ['Particulars', 'Amount'], rows: [[`Cash sales by ${A}`, rupees(p.cash)], [`Credit sales by ${A}`, rupees(p.credit)], ['Bad debts among these customers', rupees(p.bad)], ['Discount allowed to these customers', rupees(p.off)], ['Still owed by good customers', rupees(p.due)], [`Sales by ${B}`, rupees(p.other)]] }],
      conventions: ['Credit sales are credited when made. Bad debts and discounts are losses of the venture. The good customers will pay in full.'],
      hints: ['Sales count when they are made, not when the money comes.', `Does ${A} record what ${B} does?`],
      working: [
        { title: 'Credits', text: `${plus(p.cash, p.credit)} = ${rupees(p.cash + p.credit)}` },
        { title: 'Debits', text: `${plus(p.bad, p.off)} = ${rupees(p.bad + p.off)}` },
        { title: 'Net credit', text: `${rupees(p.cash + p.credit)} − ${rupees(p.bad + p.off)} = ${rupees(right)}` },
      ],
      explanation: `The net credit is ${rupees(right)}. What good customers still owe is an asset of the venture in the books of ${A}.`,
      answer: right,
      errors: [
        err(right - p.due, 'Counted only the money received.', 'A sale is recorded when it is made. The good customers will pay.', true),
        err(right + p.other, `Added the sales made by ${B}.`, `Under this method ${B} records them, and they meet only in the Memorandum Account.`),
        err(right + p.bad + p.off, 'Left out the bad debts and the discount.', 'They are losses of the venture and are debited to this account.'),
        err(right + p.bad, 'Left out the bad debts.', 'The venture bears them.'),
        err(p.credit - p.bad - p.off, 'Left out the cash sales.', 'They are own dealings too, and are credited when made.'),
        err(p.cash, 'Took the cash sales alone.', 'Credit sales are credited to the venture when they are made.'),
      ],
    };
  },
  check: (q) => {
    const [cash = NaN, credit = NaN, bad = NaN, off = NaN] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/[₹ ,]/g, '')));
    return cash + credit - bad - off;
  },
});

const billBetween = figureTemplate({
  id: 'A37.balance-after-a-bill-is-discounted',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const ratio = rng.pick(RATIOS);
    const p = { goods: rng.step(1_00_000, 2_00_000, 5000), freight: rng.step(3000, 9000, 500), bill: 0, off: rng.step(1200, 3000, 200), spent: rng.step(4000, 12_000, 500), sales: 0 };
    p.bill = Math.round((p.goods * rng.pick([0.4, 0.5, 0.6])) / 5000) * 5000;
    const cost = p.goods + p.freight + p.off + p.spent;
    const profit = (ratio[0] + ratio[1]) * rng.step(5000, 14_000, 500);
    p.sales = cost + profit;
    const { shares, balances } = settle([{ paid: p.goods + p.freight + p.off, received: p.bill }, { paid: p.spent + p.bill, received: p.sales }], ratio);
    const [shareA = 0, right = 0] = [shares[0], balances[0]];
    const of = ratio[0] / (ratio[0] + ratio[1]);
    if (right < 40_000 || p.sales % 100 !== 0) return null;
    return {
      text: `${A} and ${B} share a joint venture ${ratioText(ratio)}, and each records only their own dealings. ${A} bought goods for ${rupees(p.goods)} and paid freight of ${rupees(p.freight)}. ${A} drew a bill for ${rupees(p.bill)} on ${B}, who accepted it, and discounted it for ${rupees(p.bill - p.off)}. ${B} paid expenses of ${rupees(p.spent)}, sold all the goods for ${rupees(p.sales)} and will meet the bill. How much more must ${B} pay to ${A} to settle?`,
      conventions: ['The discount on the bill is a cost of the venture.'],
      hints: ['The profit is after the discount.', `The bill counts at its full amount, because ${B} will pay all of it.`],
      working: [
        { title: 'Profit', text: `${rupees(p.sales)} − (${plus(p.goods, p.freight, p.off, p.spent)}) = ${rupees(profit)}; share of ${A} ${rupees(shareA)}` },
        { title: `Debits of “Joint Venture with ${B}”`, text: `${plus(p.goods, p.freight, p.off, shareA)} = ${rupees(right + p.bill)}` },
        { title: 'Balance', text: `${rupees(right + p.bill)} − ${rupees(p.bill)} = ${rupees(right)}` },
      ],
      explanation: `${B} still has to pay ${rupees(right)}. The discount is a cost of the venture, so ${A} gets it back like the freight.`,
      answer: right,
      errors: [
        err(right - p.off, `Let ${A} bear the whole discount.`, `The venture bears it. So ${A} is repaid the discount, and both share it through the profit.`, true),
        err(right + p.off * of, 'Left the discount out of the profit.', 'It is a cost of the venture, so the profit to be shared is smaller.'),
        err(right + p.bill, 'Forgot the bill.', `${B} has already promised this much by accepting it.`),
        err(right - shareA, 'Left out the share of profit.', `${B} holds all the sale money, with the profit of ${A} in it.`),
        err(right - p.freight, 'Left out the freight.', `${A} paid it for the venture.`),
        err(right + p.off, 'Set off only the money received for the bill, and still claimed the discount.', 'The discount would then be recovered twice.'),
      ],
    };
  },
  check(q) {
    const [goods = NaN, freight = NaN, bill = NaN, got = NaN, spent = NaN, sales = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    const off = bill - got;
    return goods + freight + off - bill + (sales - goods - freight - off - spent) * part(q, 0);
  },
});

// ---------------------------------------------------------------- c5: interest and commission

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
const LAST = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;
/** Months from the first day of month `from` to the last day of month `to`, both named. */
const between = (from: string, to: string) => MONTHS.indexOf(to as 'May') - MONTHS.indexOf(from as 'May') + 1;

const interestOwed = figureTemplate({
  id: 'A37.interest-on-money-put-in',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const [m1, end] = [rng.int(0, 3), rng.int(8, 11)];
    const m2 = m1 + rng.int(2, 4);
    const [x, y] = [rng.step(40_000, 1_20_000, 5000), rng.step(20_000, 80_000, 5000)];
    const pct = rng.pick([6, 9, 12]);
    const [t1, t2] = [end - m1 + 1, end - m2 + 1];
    const right = ((x * t1 + y * t2) * pct) / 1200;
    if (!whole((x * t1 * pct) / 1200, (y * t2 * pct) / 1200)) return null;
    return {
      text: `In a joint venture with ${B}, ${A} put in ${rupees(x)} on 1 ${MONTHS[m1]} 2026 and ${rupees(y)} on 1 ${MONTHS[m2]} 2026. The venture allows interest at ${pct}% a year on money put in, up to its close on ${LAST[end]} ${MONTHS[end]} 2026. How much interest is credited to ${A}?`,
      conventions: ['Interest is simple and is worked by months.'],
      hints: ['Each sum earns interest from its own date.'],
      working: [
        { title: 'First sum', text: `${rupees(x)} × ${pct}% × ${t1} ÷ 12 = ${rupees((x * t1 * pct) / 1200)}` },
        { title: 'Second sum', text: `${rupees(y)} × ${pct}% × ${t2} ÷ 12 = ${rupees((y * t2 * pct) / 1200)}` },
      ],
      explanation: `The interest is ${rupees(right)}. The Joint Venture Account is debited, so the profit to be shared is smaller by that much.`,
      answer: right,
      errors: [
        err(((x + y) * t1 * pct) / 1200, 'Gave both sums interest from the first date.', 'The second sum was not in the venture until later.', true),
        err(((x + y) * pct) / 100, 'Took a full year.', 'The venture closed before a year had passed.'),
        err((x * t1 * pct) / 1200, 'Left out the second sum.', 'It earned interest too, for a shorter time.'),
        err(((x + y) * t2 * pct) / 1200, 'Gave both sums interest from the second date.', 'The first sum had been in the venture since the earlier date.'),
        err(((x * (t1 - 1) + y * (t2 - 1)) * pct) / 1200, 'Counted one month too few.', 'The month in which the money came, and the last month, both count in full.'),
      ],
    };
  },
  check(q) {
    const m = [...q.prompt.text.matchAll(/₹ ([\d,]+) on 1 (\w+)/g)];
    const end = /close on \d+ (\w+)/.exec(q.prompt.text)?.[1] ?? '';
    return m.reduce((s, x) => s + (Number((x[1] ?? '').replace(/,/g, '')) * between(x[2] ?? '', end) * grab(q, /interest at (\d+)%/)) / 1200, 0);
  },
});

const afterCharges = figureTemplate({
  id: 'A37.credited-for-interest-commission-and-profit',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const ratio = rng.pick(RATIOS);
    const sales = rng.step(1_50_000, 3_00_000, 10_000);
    const pct = rng.pick([2, 3, 4, 5]);
    const p = { ia: rng.step(2000, 6000, 100), ib: rng.step(1000, 4000, 100), fee: (sales * pct) / 100 };
    const profit = (ratio[0] + ratio[1]) * rng.step(4000, 12_000, 500);
    const gross = profit + p.ia + p.ib + p.fee;
    const [, share = 0] = divide(profit, ratio);
    const right = p.fee + p.ib + share;
    const of = ratio[1] / (ratio[0] + ratio[1]);
    return {
      text: `${A} and ${B} share a joint venture ${ratioText(ratio)}. Before interest and commission the Joint Venture Account shows a surplus of ${rupees(gross)}. The venture allows interest of ${rupees(p.ia)} to ${A} and ${rupees(p.ib)} to ${B}. ${B}, who did the selling, gets ${pct}% commission on sales of ${rupees(sales)}. What total does the venture credit to ${B} for interest, commission and profit?`,
      hints: ['Interest and commission go out before the profit is shared.'],
      working: [
        { title: 'Commission', text: `${rupees(sales)} × ${pct}% = ${rupees(p.fee)}` },
        { title: 'Profit to share', text: `${rupees(gross)} − ${rupees(p.ia)} − ${rupees(p.ib)} − ${rupees(p.fee)} = ${rupees(profit)}` },
        { title: `Credit to ${B}`, text: `${plus(p.ib, p.fee, share)} = ${rupees(right)}` },
      ],
      explanation: `${B} is credited with ${rupees(right)}, of which ${rupees(share)} is the share of profit.`,
      answer: right,
      errors: [
        err(p.fee + p.ib + gross * of, 'Shared the surplus before interest and commission.', 'These are charges of the venture. Only what is left is profit.', true),
        err(share, 'Gave the share of profit alone.', 'Interest and commission are credited as well.'),
        err(p.fee + share, 'Left out the interest.', 'The venture allows it to both.'),
        err(p.ib + share, 'Left out the commission.', 'It is earned for selling, apart from the share of profit.'),
        err(p.fee + p.ib + (profit + p.ia) * of, `Left the interest of ${A} out of the charges.`, 'It is a cost of the venture like the rest.'),
      ],
    };
  },
  check(q) {
    const [gross = NaN, ia = NaN, ib = NaN, sales = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    const fee = (sales * grab(q, /gets (\d+)%/)) / 100;
    return fee + ib + (gross - ia - ib - fee) * part(q, 1);
  },
});

const interestBothWays = figureTemplate({
  id: 'A37.settlement-with-interest-both-ways',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const ratio = rng.pick(RATIOS);
    const [from, end] = [rng.int(0, 3), rng.int(8, 11)];
    const sold = from + rng.int(3, 5);
    const pct = rng.pick([6, 9, 12]);
    const goods = rng.step(1_00_000, 2_40_000, 10_000);
    const sales = Math.round((goods * (1.2 + 0.2 * rng.next())) / 4000) * 4000;
    const [ia, ib] = [(goods * (end - from + 1) * pct) / 1200, (sales * (end - sold + 1) * pct) / 1200];
    const profit = sales - goods - ia + ib;
    const [share = 0] = divide(profit, ratio);
    const right = goods + ia + share;
    const of = ratio[0] / (ratio[0] + ratio[1]);
    if (!whole(ia, ib, share) || end - sold < 1) return null;
    return {
      text: `On 1 ${MONTHS[from]} 2026 ${A} bought goods for ${rupees(goods)} for a joint venture with ${B}. On 1 ${MONTHS[sold]} 2026 ${B} sold them all for ${rupees(sales)} and kept the money. They settle on ${LAST[end]} ${MONTHS[end]} 2026 and share profit ${ratioText(ratio)}. How much does ${B} pay to ${A}?`,
      conventions: [`The venture allows interest at ${pct}% a year on money put in, and charges the same rate on venture money held. Interest is worked by months and enters the profit.`],
      hints: ['Interest allowed is a cost of the venture; interest charged is an income.'],
      working: [
        { title: `Interest allowed to ${A}`, text: `${rupees(goods)} × ${pct}% × ${end - from + 1} ÷ 12 = ${rupees(ia)}` },
        { title: `Interest charged to ${B}`, text: `${rupees(sales)} × ${pct}% × ${end - sold + 1} ÷ 12 = ${rupees(ib)}` },
        { title: 'Profit', text: `${plus(sales, ib)} − ${rupees(goods)} − ${rupees(ia)} = ${rupees(profit)}; share of ${A} ${rupees(share)}` },
        { title: 'Payment', text: `${plus(goods, ia, share)} = ${rupees(right)}` },
      ],
      explanation: `${B} pays ${rupees(right)}: the money put in by ${A}, the interest on it, and ${A}’s share of a profit that includes the interest charged to ${B}.`,
      answer: right,
      errors: [
        err(goods + (sales - goods) * of, 'Left out both interests.', `The venture agreed to interest, and ${A}’s money was in it for longer.`, true),
        err(goods + ia + (sales - goods - ia) * of, `Did not charge ${B} for holding the money.`, 'The terms charge interest on venture money held.'),
        err(goods + ia + (sales - goods) * of, 'Allowed the interest but left it out of the profit.', 'Interest passes through the Joint Venture Account.'),
        err(goods + share, `Left the interest out of what is due to ${A}.`, 'It lowers the profit, and it must then also be paid.'),
        err(goods + ia - ib + share, `Took the interest charged to ${B} off the payment.`, `${B} owes it to the venture, so it does not reduce what ${A} gets.`),
        err(goods + ia + ib + share, `Gave ${A} the whole of the interest charged to ${B}.`, `It belongs to the venture, so ${A} gets only a share of it.`),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [goods = NaN, sales = NaN] = [...t.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    const [from = '', sold = ''] = [...t.matchAll(/On 1 (\w+)/g)].map((m) => m[1] ?? '');
    const end = /settle on \d+ (\w+)/.exec(t)?.[1] ?? '';
    const pct = conv(q, /interest at (\d+)%/);
    const ia = (goods * between(from, end) * pct) / 1200;
    return goods + ia + (sales - goods - ia + (sales * between(sold, end) * pct) / 1200) * part(q, 0);
  },
});

// ---------------------------------------------------------------- c6: unsold goods and the end of a year

const yearEndStock = figureTemplate({
  id: 'A37.unsold-goods-at-the-year-end',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const g = rng.pick(LOOSE);
    const units = rng.pick([1000, 1200, 1500, 2000]);
    const cost = rng.step(g.low, g.high, 5);
    const [each, extra] = [rng.pick([4, 5, 6, 8]), rng.pick([5, 6, 8, 10])];
    const left = rng.step(200, 500, 50);
    const right = left * (cost + each);
    const spread = (units * extra) / 1;
    return {
      text: `A joint venture of ${A} and ${B} is not complete on 31 March 2026. It had bought ${count(units)} ${g.unit} of ${g.name} at ${rupees(cost)} a ${g.one}, and paid ${rupees(units * each)} to bring them to its godown. Advertising and rent came to ${rupees(spread)}. ${left} ${g.unit} are unsold. At what value are they carried into the next year?`,
      conventions: ['The goods are valued at cost, which is below what they will fetch.'],
      hints: ['Which expenses were paid once, to bring the goods in?'],
      working: [
        { title: 'Carriage for one', text: `${rupees(units * each)} ÷ ${count(units)} = ${rupees(each)}` },
        { title: 'Unsold goods', text: `${left} × (${rupees(cost)} + ${rupees(each)}) = ${rupees(right)}` },
      ],
      explanation: `They are carried at ${rupees(right)}: credited in the Memorandum Joint Venture Account of this year, and debited in that of the next.`,
      answer: right,
      errors: [
        err(left * (cost + each + extra), 'Added a share of advertising and rent.', 'They recur and do not bring the goods in, so they are costs of the year.', true),
        err(left * cost, 'Left out the carriage.', 'It was paid once to bring in all the goods, so each bears a share.'),
        err(left * cost + units * each, 'Put all the carriage on the unsold goods.', 'The goods sold have to bear their share.'),
        err((units - left) * (cost + each), 'Valued the goods sold.', 'They are gone. Only what is left is carried forward.'),
        err(left * (cost - each), 'Deducted the carriage.', 'It adds to the cost of the goods.'),
      ],
    };
  },
  check(q) {
    const units = grab(q, /bought ([\d,]+) /);
    return grab(q, /₹ [\d,]+\. (\d+) [a-z]+ are unsold/) * (grab(q, /at ₹ ([\d,]+) a /) + grab(q, /paid ₹ ([\d,]+) to bring/) / units);
  },
});

const interim = figureTemplate({
  id: 'A37.interim-settlement-with-unsold-goods',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const ratio = rng.pick(RATIOS);
    const parts = ratio[0] + ratio[1];
    const goods = rng.step(1_20_000, 2_40_000, 5000);
    const [ea, eb] = [rng.step(4000, 12_000, 500), rng.step(3000, 9000, 500)];
    const stock = parts * rng.step(5000, 12_000, 500);
    const profit = parts * rng.step(5000, 14_000, 500);
    const sales = profit + goods + ea + eb - stock;
    const [sa, ka] = [divide(profit, ratio)[0] ?? 0, divide(stock, ratio)[0] ?? 0];
    const right = goods + ea + sa - ka;
    if (stock > 0.4 * goods || sales < 60_000 || Math.abs(sa - ka) < 1500) return null;
    return {
      text: `${A} and ${B}, who share ${ratioText(ratio)}, each record only their own dealings. In the first year of their venture ${A} bought goods for ${rupees(goods)} and paid expenses of ${rupees(ea)}. ${B} paid expenses of ${rupees(eb)} and sold a part of the goods for ${rupees(sales)}. The goods unsold on 31 March are worth ${rupees(stock)} at cost. How much must ${B} pay to ${A} in an interim settlement?`,
      conventions: ['For the interim settlement each takes credit for the profit of the year and is charged with a share of the unsold goods, both in the profit ratio.'],
      hints: ['Find the profit with the unsold goods on the credit side.', `${A} has put in money and is still owed a profit, but now holds a share in the goods.`],
      working: [
        { title: 'Profit of the year', text: `${plus(sales, stock)} − (${plus(goods, ea, eb)}) = ${rupees(profit)}; share of ${A} ${rupees(sa)}` },
        { title: `Unsold goods charged to ${A}`, text: `${rupees(stock)} × ${ratio[0]} ÷ ${parts} = ${rupees(ka)}` },
        { title: 'Payment', text: `${plus(goods, ea, sa)} − ${rupees(ka)} = ${rupees(right)}` },
      ],
      explanation: `${B} pays ${rupees(right)}. ${A} carries ${rupees(ka)} forward as a debit in “Joint Venture with ${B}” for the next year.`,
      answer: right,
      errors: [
        err(right + ka, 'Did not charge a share of the unsold goods.', `Then ${B} would be paying ${A} for goods that are still there.`, true),
        err(right + ka - stock, 'Charged all the unsold goods to one party.', 'They belong to both, in the profit ratio.'),
        err(right + 2 * ka, `Added a share of the unsold goods to what ${A} gets.`, `${A} already holds that share in goods, so it is taken off.`),
        err(right + profit - sa, `Gave ${A} the whole profit of the year.`, `A part of it belongs to ${B}.`),
        err(right - sa, 'Left out the share of profit.', `${B} holds all the sale money, with the profit in it.`),
        err(right - ea, `Left out the expenses paid by ${A}.`, 'They were paid for the venture.'),
      ],
    };
  },
  check(q) {
    const [goods = NaN, ea = NaN, eb = NaN, sales = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    return goods + ea + (sales - goods - ea - eb) * part(q, 0);
  },
});

// ---------------------------------------------------------------- c7: agents, and a consignment that changes

const AG = { sales: 'Sales by the agent', spent: 'Expenses paid by the agent', first: 'Cheque sent by the agent to the first co-venturer', advance: 'Advance paid by the first co-venturer to the second' } as const;

const agentBill = figureTemplate({
  id: 'A37.bill-from-the-selling-agent',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [A, B, C] = agents(rng, 3) as [string, string, string];
    const pct = rng.pick([4, 5, 6]);
    const p = { sales: rng.step(2_00_000, 5_00_000, 10_000), spent: rng.step(5000, 15_000, 500), first: 0, advance: rng.step(20_000, 50_000, 5000) };
    p.first = Math.round((p.sales * rng.pick([0.4, 0.5, 0.6])) / 10_000) * 10_000;
    const fee = (p.sales * pct) / 100;
    const right = p.sales - p.spent - fee - p.first;
    if (right < 50_000) return null;
    return {
      text: `${A} and ${B} are co-venturers. ${C} sells their goods as an agent for ${pct}% commission on sales. ${C} takes out expenses and commission, sends a cheque to ${A}, and accepts a bill in favour of ${B} for all the rest. What is the amount of the bill?`,
      tables: [listOf(AG, p)],
      hints: ['Draw up the account of the agent. What stands on its two sides?'],
      working: [
        { title: 'Commission', text: `${rupees(p.sales)} × ${pct}% = ${rupees(fee)}` },
        { title: 'Bill', text: `${rupees(p.sales)} − ${rupees(p.spent)} − ${rupees(fee)} − ${rupees(p.first)} = ${rupees(right)}` },
      ],
      explanation: `The bill is for ${rupees(right)}. The advance between ${A} and ${B} is a matter between those two.`,
      answer: right,
      errors: [
        err((p.sales - p.spent - fee) / 2, 'Split the money equally between the two.', `The bill is for whatever is left after the cheque to ${A}.`, true),
        err(right - p.advance, 'Deducted the advance.', `${C} neither paid nor received it.`),
        err(right + fee, 'Left out the commission.', 'The agent keeps it out of the sale money.'),
        err(right + p.spent, 'Left out the expenses.', 'The agent paid them for the venture and takes them back.'),
        err(right + p.advance, 'Added the advance.', `It passed between ${A} and ${B} only.`),
        err(right + fee + p.spent, 'Took the sales less the cheque alone.', 'Expenses and commission are kept back as well.'),
      ],
    };
  },
  check: (q) => val(q, AG.sales) * (1 - grab(q, /for (\d+)% commission/) / 100) - val(q, AG.spent) - val(q, AG.first),
});

const CN = { goods: 'Cost of goods sent on consignment', sender: 'Packing and freight paid by the consignor', agent: 'Unloading and carriage to the godown, paid by the consignee', selling: 'Selling expenses and commission of the consignee' } as const;
type Lot = Record<keyof typeof CN, number>;
const FRACTIONS = [['one-fourth', 4], ['one-fifth', 5], ['one-third', 3]] as const;
const partLeft = (q: McqQuestion) => 1 / (FRACTIONS.find(([w]) => q.prompt.text.includes(w))?.[1] ?? NaN);
/** Goods and expenses that a quarter, a fifth and a third of each divide without remainder. */
const lotOf = (rng: Rng): Lot => ({ goods: rng.step(60_000, 1_80_000, 6000), sender: rng.step(1800, 7200, 600), agent: rng.step(600, 3000, 600), selling: rng.step(3000, 9000, 600) });

const toVenture = figureTemplate({
  id: 'A37.stock-when-a-consignment-becomes-a-venture',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const [word, k] = rng.pick(FRACTIONS);
    const p = lotOf(rng);
    const right = (p.goods + p.sender + p.agent) / k;
    if (!whole(right, p.goods / k)) return null;
    return {
      text: `${A} sent goods to ${B} on consignment. When ${word} of them was still unsold, the two agreed to go on as co-venturers. At what value do the unsold goods pass from the Consignment Account to the joint venture?`,
      tables: [listOf(CN, p)],
      conventions: ['The goods pass at cost.'],
      hints: ['The value is that of unsold stock on consignment on that day.'],
      working: [
        { title: 'Cost up to the godown', text: `${plus(p.goods, p.sender, p.agent)} = ${rupees(right * k)}` },
        { title: 'Unsold part', text: `${rupees(right * k)} ÷ ${k} = ${rupees(right)}` },
      ],
      explanation: `The Joint Venture Account is debited with ${rupees(right)} and the Consignment Account is credited. The consignment is then closed as usual.`,
      answer: right,
      errors: [
        err((p.goods + p.sender + p.agent + p.selling) / k, 'Included selling expenses and commission.', 'They were met to sell the other goods, not to bring these in.', true),
        err(p.goods / k, 'Took the bare cost.', 'Freight, unloading and carriage are a part of the cost of the unsold goods.'),
        err((p.goods + p.sender) / k, 'Left out what the consignee paid to bring in the goods.', 'It belongs to the cost, whoever paid it.'),
        err(p.goods / k + p.sender + p.agent, 'Put all the expenses on the unsold goods.', 'The goods sold have borne their share.'),
        err((p.goods + p.agent) / k, 'Left out packing and freight.', 'They were paid on all the goods sent.'),
      ],
    };
  },
  check: (q) => (val(q, CN.goods) + val(q, CN.sender) + val(q, CN.agent)) * partLeft(q),
});

const afterChange = figureTemplate({
  id: 'A37.profit-after-a-consignment-becomes-a-venture',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [A, B] = two(rng);
    const [word, k] = rng.pick(FRACTIONS);
    const ratio = rng.pick(RATIOS);
    const parts = ratio[0] + ratio[1];
    const p = lotOf(rng);
    const open = (p.goods + p.sender + p.agent) / k;
    const more = rng.step(30_000, 70_000, 5000);
    const [ea, eb] = [rng.step(1500, 5000, 500), rng.step(1500, 5000, 500)];
    const profit = parts * rng.step(4000, 10_000, 500);
    const sales = open + more + ea + eb + profit;
    const right = divide(profit, ratio)[1] ?? 0;
    if (!whole(open, sales, p.goods / k)) return null;
    const share = ratio[1] / parts;
    return {
      text: `${A} sent goods to ${B} on consignment. With ${word} of them unsold, the two became co-venturers, sharing ${ratioText(ratio)}. ${A} then added goods of ${rupees(more)}. For the venture ${A} paid expenses of ${rupees(ea)} and ${B} of ${rupees(eb)}. ${B} sold everything for ${rupees(sales)}. What is the share of ${B} in the profit of the venture?`,
      tables: [listOf(CN, p, 'The consignment')],
      conventions: ['The unsold goods pass to the venture at cost. No commission is paid by the venture.'],
      hints: ['First value the goods that pass to the venture.'],
      working: [
        { title: 'Goods passed to the venture', text: `(${plus(p.goods, p.sender, p.agent)}) ÷ ${k} = ${rupees(open)}` },
        { title: 'Profit of the venture', text: `${rupees(sales)} − (${plus(open, more, ea, eb)}) = ${rupees(profit)}` },
        { title: `Share of ${B}`, text: `${rupees(profit)} × ${ratio[1]} ÷ ${parts} = ${rupees(right)}` },
      ],
      explanation: `${B} gets ${rupees(right)} from the venture. The profit on the goods sold earlier belongs to ${A} alone, as consignor.`,
      answer: right,
      errors: [
        err((sales - p.goods / k - more - ea - eb) * share, 'Took the goods over at bare cost.', 'Freight, unloading and carriage are a part of their cost.', true),
        err((sales - more - ea - eb) * share, 'Left out the goods that came from the consignment.', 'They were sold by the venture, so the venture must bear their cost.'),
        err((sales - open - p.selling / k - more - ea - eb) * share, 'Took a part of the old selling expenses into the venture.', 'They belong to the goods sold on consignment.'),
        err(profit * (1 - share), `Gave the share of ${A}.`, `The question asks for the share of ${B}.`),
        err((sales - open - more - ea) * share, `Left out the expenses paid by ${B}.`, 'They were paid for the venture, whoever paid them.'),
      ],
    };
  },
  check(q) {
    const [more = NaN, ea = NaN, eb = NaN, sales = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    return (sales - more - ea - eb - (val(q, CN.goods) + val(q, CN.sender) + val(q, CN.agent)) * partLeft(q)) * part(q, 1);
  },
});

export const figureTemplates: Template[] = [
  byContribution, interestOwed, yearEndStock, agentBill, ownCredits, afterCharges, toVenture, contract, underwriting, billBetween, interestBothWays, interim, afterChange,
].map(twoMarks);
