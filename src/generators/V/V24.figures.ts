/** V24 figure templates: capital of the manager, limits on what a scheme may hold and borrow, expenses in slabs and in total, late payment, liquid assets, the right NAV, and a wrong valuation. */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { RULES, SLABS } from '@/content/V/V24.rules';
import { slabCharge, slabParts } from '@/engine/investment/fundExpenses';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT, RUPEES, computedTextTemplate, err, figureTemplate, grab, percents, rupees, val } from '../C/costing.shared';
import { PAISE } from './V23.shared';
import { CRORE, CRORE2, NOW, crore, g, keyed, listOf, patiently, pickFund, rowsOf, tidy, two, twoMarks, unitsText, whole } from './V24.shared';

const near = (x: number) => Math.round(tidy(x));
const COMPANIES = ['Arka Cables', 'Bodhi Paints', 'Chitra Tyres', 'Dhruva Pharma', 'Ekta Cement', 'Falgu Foods', 'Garima Motors', 'Hansa Textiles', 'Ira Software', 'Jaldhara Pumps'] as const;
const some = (rng: Rng, k: number) => rng.shuffle(COMPANIES).slice(0, k);

// ---------------------------------------------------------------- c1: capital of the manager

const topUp = figureTemplate({
  id: 'V24.capital-the-manager-has-to-add',
  conceptId: 'c1',
  difficulty: 'medium',
  format: CRORE,
  build: patiently((rng) => {
    const start = rng.int(56, 90);
    const loss = rng.int(8, 40);
    const dividend = rng.int(2, 9);
    const least = RULES.netWorth;
    const answer = least - (start - loss - dividend);
    if (answer < 3 || start - dividend <= least || dividend === answer) return null;
    return {
      text: `An asset management company began the year with a net worth of ${crore(start)}. It paid a dividend of ${crore(dividend)} to its owners and then made a loss of ${crore(loss)}. Its sponsor holds 45% of its capital. The rules ask for a net worth of at least ${crore(least)} at all times. How much new capital does the company need at least?`,
      conventions: [NOW],
      hints: ['What is left of the net worth after dividend and loss?'],
      working: [
        { title: 'Net worth now', text: `${start} - ${dividend} - ${loss} = ${crore(start - dividend - loss)}` },
        { title: 'Missing', text: `${least} - ${start - dividend - loss} = ${crore(answer)}` },
      ],
      explanation: `${crore(answer)}. It does not matter which owner pays, as long as the sponsor still has contributed at least ${RULES.sponsorShare}% of the net worth. The rule protects unit holders from a manager without means. It has nothing to do with the size of the schemes.`,
      answer,
      errors: keyed(rng, [
        err(least - (start - loss), 'Forgot the dividend.', 'The dividend has left the company too.'),
        err(loss + dividend, 'Made good all that was lost and paid out.', `Only the least net worth of ${crore(least)} has to be reached.`),
        err(loss, 'Made good the whole loss.', 'The company had more than the least net worth at the start.'),
        err(least - (start - dividend) + loss + dividend, 'Took the dividend off twice.', 'It is already missing in the net worth.'),
        err(near(answer * 0.45), 'Took only the sponsor’s part.', 'The company needs the whole sum, whoever pays it.'),
      ]),
    };
  }, 40),
  check: (q) => {
    const [start = NaN, dividend = NaN, loss = NaN, least = NaN] = listOf(q.prompt.text);
    return least + loss + dividend - start;
  },
});

// ---------------------------------------------------------------- c3: limits

const oneCompany = figureTemplate({
  id: 'V24.room-left-for-one-share',
  conceptId: 'c3',
  difficulty: 'easy',
  format: CRORE,
  build: patiently((rng) => {
    const net = rng.step(800, 9000, 100);
    const cash = Math.round((net * rng.pick([0.05, 0.06, 0.07, 0.08])) / 10) * 10;
    const shares = net - cash;
    const [name = ''] = some(rng, 1);
    const cap = (net * RULES.oneCompany) / 100;
    const held = rng.int(Math.ceil(cap * 0.3), Math.floor(cap * 0.8));
    const answer = cap - held;
    // The cash has to be enough for the purchase.
    if (answer > cash * 0.95) return null;
    const fund = pickFund(rng);
    return {
      text: `A flexi cap scheme of ${fund} has net assets of ${crore(net)}: ${crore(shares)} in shares and the rest in cash. Shares of ${name} make up ${crore(held)} of it. An open-ended scheme of this kind may hold at most ${RULES.oneCompany}% of its NAV in shares of one company. For how much money may it buy more shares of ${name} out of its cash?`,
      conventions: [NOW, 'The purchase changes cash into shares. The net assets stay the same.'],
      hints: ['What is the limit a percentage of?'],
      working: [
        { title: 'Limit', text: `${crore(net)} × ${RULES.oneCompany}% = ${crore(cap)}` },
        { title: 'Room', text: `${cap} - ${held} = ${crore(answer)}` },
      ],
      explanation: `${crore(answer)}. The limit is taken on all net assets, cash included. It keeps the scheme from hanging on the fate of one company.`,
      answer,
      errors: keyed(rng, [
        err(cap, 'Forgot what the scheme holds already.', 'The limit counts old and new shares together.'),
        err((shares * RULES.oneCompany) / 100 - held, 'Took the limit on the shares only.', 'It is a percentage of the whole NAV.'),
        err(((net - held) * RULES.oneCompany) / 100, 'Took a tenth of the other assets.', 'The limit is a percentage of all net assets, and the shares held count towards it.'),
        err(held, 'Took what is held for what may be bought.', 'Subtract it from the limit.'),
        err((net * RULES.oneCompany) / 100 + held, 'Added the holding to the limit.', 'The holding uses up a part of the limit.'),
      ]),
    };
  }, 30),
  check: (q) => (grab(q, /net assets of ₹ ([\d,]+) crore/) * (percents(q)[0] as number)) / 100 - grab(q, /make up ₹ ([\d,]+) crore/),
});

const lakhShares = (n: number) => `${unitsText(n, 0)} lakh shares`;
const twoLimits = figureTemplate({
  id: 'V24.shares-that-may-still-be-bought',
  conceptId: 'c3',
  difficulty: 'complex',
  format: { dp: 0, text: lakhShares, roundingNote: 'Numbers in the options are rounded to whole lakhs of shares.' },
  build: patiently((rng) => {
    const price = rng.pick([50, 80, 100, 125, 160, 200, 250, 400, 500]);
    const net = rng.step(1000, 8000, 200);
    const votes = rng.step(1000, 9000, 200);
    const own = rng.int(10, 160);
    const others = rng.int(20, 400);
    const [capMoney, capVotes] = [(net * RULES.oneCompany * 100) / 100 / price, (votes * RULES.votes) / 100];
    const [a, b] = [capMoney - own, capVotes - own - others];
    if (!whole(capMoney, capVotes) || a < 15 || b < 15 || Math.abs(a - b) < 6 || own * price * 1 > net * 100) return null;
    const byVotes = b < a;
    if (byVotes !== rng.bool()) return null;
    const [name = ''] = some(rng, 1);
    const answer = Math.min(a, b);
    return {
      text: `An actively managed equity scheme has net assets of ${crore(net)}. It holds ${own} lakh shares of ${name}, and the other schemes of the same mutual fund hold ${others} lakh. ${name} has ${unitsText(votes, 0)} lakh shares with votes, at a price of ₹ ${price} each. A scheme may put at most ${RULES.oneCompany}% of its NAV into shares of one company. All schemes of a mutual fund together may hold at most ${RULES.votes}% of the shares with votes of a company. The scheme has more than enough cash. How many more shares may it buy?`,
      conventions: [NOW, 'One crore is 100 lakh. Prices do not change through the purchase.'],
      hints: ['Work out the room under each limit apart. Which one ends first?'],
      working: [
        { title: 'Limit for the scheme', text: `${RULES.oneCompany}% × ${crore(net)} = ${crore(net / 10)}, at ₹ ${price} = ${lakhShares(capMoney)}. Less ${own}: ${a}` },
        { title: 'Limit for the whole fund', text: `${RULES.votes}% × ${unitsText(votes, 0)} = ${lakhShares(capVotes)}. Less ${own} and ${others}: ${b}` },
        { title: 'Smaller of the two', text: lakhShares(answer) },
      ],
      explanation: `${lakhShares(answer)}. Both limits have to be kept, so the tighter one counts. The first protects the scheme from depending on one company. The second keeps a mutual fund from gaining control of a company.`,
      answer,
      errors: keyed(rng, [
        err(Math.max(a, b), byVotes ? 'Looked at the limit for the scheme only.' : 'Looked at the limit for the whole fund only.', 'Both limits have to be kept. The tighter one counts.'),
        err(byVotes ? capVotes - own : capMoney, byVotes ? 'Left out the shares in the other schemes.' : 'Forgot the shares that the scheme holds.', byVotes ? 'The limit on votes counts all schemes of the fund together.' : 'The limit counts old and new shares.'),
        err(byVotes ? capVotes : a - others, byVotes ? 'Forgot the shares that are held already.' : 'Counted the other schemes under the limit of this scheme.', byVotes ? 'They use up a part of the limit.' : 'Each scheme has a limit of its own on its NAV.'),
        err(a + b, 'Added the room under both limits.', 'The same share counts under both limits.'),
      ]),
    };
  }, 200),
  check: (q) => {
    const [own, others, votes, price] = [grab(q, /holds (\d+) lakh shares/), grab(q, /hold (\d+) lakh\./), grab(q, /has ([\d,]+) lakh shares/), grab(q, /price of ₹ (\d+) each/)];
    // Money in lakhs of rupees: the worth of a tenth of the net assets, less what is held.
    const byMoney = (grab(q, /net assets of ₹ ([\d,]+) crore/) * 100 * 0.1 - own * price) / price;
    return near(Math.min(byMoney, votes * 0.1 - own - others));
  },
});

const LIMITS = RULES.debt;
type Grade = keyof typeof LIMITS;
const debtLimits = computedTextTemplate({
  id: 'V24.which-borrower-is-over-the-limit',
  conceptId: 'c3',
  difficulty: 'medium',
  build: patiently((rng) => {
    const net = rng.step(1000, 6000, 500);
    const names = some(rng, 4);
    const culprit = rng.pick(['AA', 'AA', 'A', 'AAA'] as const);
    const others = rng.shuffle((['AAA', 'AAA', 'AA', 'A'] as Grade[]));
    const at = others.indexOf(culprit);
    const share = others.map((r, i) => (i === at ? LIMITS[r] + rng.pick([0.4, 0.6, 0.8, 1.2]) : LIMITS[r] - rng.pick([0.2, 0.4, 0.6, 1])));
    if (culprit === 'AAA' && rng.bool(0.4)) return null;
    const money = share.map((x) => tidy((net * x) / 100));
    if (!whole(...money)) return null;
    const right = names[at] as string;
    const largest = share.map((x, i) => ({ x, i })).filter((s) => s.i !== at).sort((p, q) => q.x - p.x)[0]!.i;
    return {
      text: `A debt scheme with net assets of ${crore(net)} holds bonds and commercial paper of four borrowers. An actively managed debt scheme may lend to one borrower at most ${LIMITS.AAA}% of its NAV if the paper is rated AAA, ${LIMITS.AA}% if it is rated AA, and ${LIMITS.A}% if it is rated A or below. Trustees and board have not allowed anything beyond this. Which holding breaks a limit?`,
      tables: [table(['Borrower', 'Rating', 'Holding'], names.map((n, i) => [n, others[i] as string, crore(money[i] as number)]))],
      conventions: [NOW, 'The scheme is no credit risk fund.'],
      hints: ['Turn each holding into a percentage of the net assets.', 'Compare it with the limit for its own rating.'],
      working: names.map((n, i) => ({ title: n, text: `${g(money[i] as number)} ÷ ${g(net)} = ${tidy(share[i] as number)}%, limit ${LIMITS[others[i] as Grade]}%` })),
      explanation: `${right}: ${tidy(share[at] as number)}% against a limit of ${LIMITS[culprit]}%. The weaker the rating, the less may lie with one borrower.`,
      correct: right,
      errors: names.flatMap((n, i) => (i === at ? [] : [err(n, i === largest ? 'Chose the largest of the other holdings.' : 'Did not compare the holding with the limit for its rating.', `It makes up ${tidy(share[i] as number)}% of the net assets. For ${others[i]} paper, ${LIMITS[others[i] as Grade]}% is allowed.`, i === largest ? true : undefined)])),
    };
  }, 40),
  check: (q) => {
    const [aaa = NaN, aa = NaN, a = NaN] = percents(q);
    const net = grab(q, /net assets of ₹ ([\d,]+) crore/);
    const cap: Record<string, number> = { AAA: aaa, AA: aa, A: a };
    return rowsOf(q).filter((r) => (listOf(r[2] ?? '')[0] as number) > ((cap[r[1] ?? ''] as number) * net) / 100 + 1e-9).map((r) => r[0]).join(' and ');
  },
});

const borrowing = figureTemplate({
  id: 'V24.securities-that-must-be-sold',
  conceptId: 'c3',
  difficulty: 'medium',
  format: CRORE,
  build: patiently((rng) => {
    const net = rng.step(500, 4000, 50);
    const cash = rng.int(10, Math.floor(net * 0.06));
    const cap = (net * RULES.borrow) / 100;
    const out = rng.int(Math.ceil(cap + cash + net * 0.03), Math.floor(cap + cash + net * 0.2));
    const answer = out - cash - cap;
    return {
      text: `On one day, holders of a debt scheme ask for ${crore(out)}. The scheme has net assets of ${crore(net)} before these requests, of which ${crore(cash)} is cash. It may borrow for such a need, but at most ${RULES.borrow}% of its net assets and for not more than ${RULES.borrowMonths} months. What is the least worth of securities that it has to sell now?`,
      conventions: [NOW, `Take the ${RULES.borrow}% on the net assets before the requests. The scheme has no loan yet.`],
      hints: ['Cash first, then the loan. What is still missing?'],
      working: [
        { title: 'Highest loan', text: `${crore(net)} × ${RULES.borrow}% = ${crore(cap)}` },
        { title: 'Still missing', text: `${g(out)} - ${g(cash)} - ${g(cap)} = ${crore(answer)}` },
      ],
      explanation: `${crore(answer)}. The loan only wins time. It has to be paid back, and its interest is a cost of those who stay. So it is allowed for redemptions, for interest and for payouts to holders, and not to buy more securities.`,
      answer,
      errors: keyed(rng, [
        err(out - cash, 'Forgot that the scheme may borrow.', 'A loan for redemptions is allowed up to the limit.'),
        err(out - cap, 'Forgot the cash.', 'The cash of the scheme is used first.'),
        err(out - cash - (out * RULES.borrow) / 100, 'Took the limit on the money asked for.', 'It is a percentage of the net assets.'),
        err(cap, 'Took the loan for the sale.', 'The loan covers only a part of the need.'),
        err(near(out - cash - ((net + cash) * RULES.borrow) / 100), 'Counted the cash twice in the limit.', 'The net assets contain the cash.'),
      ]),
    };
  }, 30),
  check: (q) => {
    const [out = NaN, net = NaN, cash = NaN] = listOf(q.prompt.text);
    return near(out - cash - (net * (percents(q)[0] as number)) / 100);
  },
});

// ---------------------------------------------------------------- c4: expenses

const slabTable = (kind: 'equity' | 'other') =>
  table(['Part of the daily net assets', 'Highest base expense ratio'], SLABS[kind].slice(0, 4).map((s, i) => [`${i === 0 ? 'First' : 'Next'} ${crore(s.width)}`, `${toDecimals(s.rate, 2)}%`]));
const slabCost = figureTemplate({
  id: 'V24.highest-expenses-in-slabs',
  conceptId: 'c4',
  difficulty: 'complex',
  format: CRORE2,
  build: patiently((rng) => {
    const kind = rng.pick(['equity', 'other'] as const);
    const assets = rng.step(800, 4800, 100);
    const slabs = SLABS[kind];
    const parts = slabParts(assets, slabs);
    const answer = slabCharge(assets, slabs);
    const top = parts[parts.length - 1]!;
    const mean = parts.reduce((t, p) => t + p.rate, 0) / parts.length;
    return {
      text: `An open-ended, actively managed ${kind === 'equity' ? 'equity' : 'debt'} scheme had daily net assets of ${crore(assets)} throughout the year. The table shows the limits for its base expense ratio. What is the highest sum of base expenses that it may charge for the year?`,
      tables: [slabTable(kind)],
      conventions: [NOW, 'Brokerage, transaction costs and statutory levies come on top. They are not asked for.'],
      hints: ['Each rate holds only for its own part of the assets.'],
      working: [
        ...parts.map((p, i) => ({ title: `Part ${i + 1}`, text: `${crore(p.part)} × ${toDecimals(p.rate, 2)}% = ₹ ${toDecimals(p.charge, 2)} crore` })),
        { title: 'Together', text: `₹ ${toDecimals(answer, 2)} crore` },
      ],
      explanation: `₹ ${toDecimals(answer, 2)} crore, or ${toDecimals((100 * answer) / assets, 2)}% of the assets. A larger scheme works more cheaply for each rupee, and the falling rates pass a part of this on to the unit holders.`,
      answer,
      errors: keyed(rng, [
        err((assets * top.rate) / 100, 'Used the rate of the last slab for all assets.', 'A lower rate holds only for the part above the limit of its slab.'),
        err((assets * slabs[0]!.rate) / 100, 'Used the first rate for all assets.', `It holds only for the first ${crore(500)}.`),
        err((assets * mean) / 100, 'Used the plain average of the rates.', 'The slabs are not of the same size.'),
        err(answer - top.charge, 'Left out the last part.', 'All assets bear expenses.'),
      ]),
    };
  }, 20),
  check: (q) => {
    let left = grab(q, /net assets of ₹ ([\d,]+) crore/);
    let cost = 0;
    for (const [part = '', rate = ''] of rowsOf(q)) {
      const width = Math.min(left, listOf(part)[0] as number);
      cost += (width * parseFloat(rate)) / 100;
      left -= width;
    }
    return cost;
  },
});

const R = { base: 'Base expenses (management, distribution, records and others)', broker: 'Brokerage within its own limit', trade: 'Charges of exchanges and clearing houses', levies: 'Statutory levies (GST, stamp duty and others)', load: 'Exit loads collected', year: 'Net assets on 31 March 2027', mean: 'Average daily net assets of the year' } as const;
const totalRatio = figureTemplate({
  id: 'V24.total-expense-ratio-of-a-scheme',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const mean = rng.step(400, 2000, 50);
    const end = tidy(mean * rng.pick([0.8, 0.85, 1.15, 1.2, 1.25]));
    const base = tidy((mean * rng.int(130, 190)) / 10_000);
    const broker = tidy((mean * rng.int(6, 14)) / 10_000);
    const trade = tidy((mean * rng.int(3, 8)) / 10_000);
    const levies = tidy((mean * rng.int(22, 36)) / 10_000);
    const load = tidy((mean * rng.int(4, 12)) / 10_000);
    const sum = base + broker + trade + levies;
    const lakh = (x: number) => tidy(x * 100);
    if (!whole(...[base, broker, trade, levies, load].map(lakh), end)) return null;
    const m = (x: number) => `${rupees(lakh(x))} lakh`;
    const pc = (x: number) => (100 * x) / mean;
    return {
      text: 'From the books of an equity scheme for the year to 31 March 2027. What is its total expense ratio?',
      tables: [table(['Particulars', 'Amount'], [[R.base, m(base)], [R.broker, m(broker)], [R.trade, m(trade)], [R.levies, m(levies)], [R.load, m(load)], [R.mean, crore(mean)], [R.year, crore(end)]])],
      conventions: [NOW, 'One crore is 100 lakh. The ratio is worked out on the average daily net assets.'],
      hints: ['The base expense ratio is only a part of the total.', 'To whom do exit loads belong?'],
      working: [
        { title: 'All expenses', text: `${[base, broker, trade, levies].map((x) => rupees(lakh(x)).replace('₹ ', '')).join(' + ')} = ${m(sum)}` },
        { title: 'Ratio', text: `₹ ${toDecimals(sum, 2)} crore ÷ ${crore(mean)} = ${toDecimals(pc(sum), 2)}%` },
      ],
      explanation: `${toDecimals(pc(sum), 2)}%. The total expense ratio adds brokerage, transaction costs and statutory levies to the base expense ratio, which is ${toDecimals(pc(base), 2)}% here. Exit loads are credited to the scheme. They are neither an expense nor income of the manager.`,
      answer: pc(sum),
      errors: keyed(rng, [
        err(pc(base), 'Took the base expense ratio for the total.', 'Brokerage, transaction costs and levies come on top of it.'),
        err((100 * sum) / end, 'Divided by the net assets on the last day.', 'Expenses arise day by day, so the average of the year counts.'),
        err(pc(sum - load), 'Set the exit loads off against the expenses.', 'They belong to the scheme, but the ratio shows the expenses in full.'),
        err(pc(sum + load), 'Counted the exit loads as an expense.', 'Leaving investors pay them, and the scheme receives them.'),
        err(pc(base + levies), 'Left out the cost of trading.', 'Brokerage and charges of the exchanges are borne by the holders too.'),
      ]),
    };
  }, 60),
  check: (q) => {
    // From crores to lakhs, then to a percentage.
    const cost = [R.base, R.broker, R.trade, R.levies].reduce((t, r) => t + val(q, r), 0);
    return cost / val(q, R.mean);
  },
});

// ---------------------------------------------------------------- c6: late payment

const MONTHS = [['June', 30], ['July', 31], ['August', 31]] as const;
/** Is this day of a month of 2026 a Saturday or a Sunday? */
const weekend = (month: number, day: number) => [0, 6].includes(new Date(Date.UTC(2026, month, day)).getUTCDay());
const lateMoney = figureTemplate({
  id: 'V24.interest-for-a-late-payment',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const a = rng.step(1_00_000, 9_00_000, 10_000);
    const at = rng.int(0, 2);
    const [month, last] = MONTHS[at as 0];
    const asked = rng.int(2, 10);
    let due = asked;
    for (let days = 0; days < RULES.payWithin; ) if (!weekend(5 + at, ++due)) days++;
    const paid = rng.int(due + 7, last);
    if (weekend(5 + at, asked) || weekend(5 + at, paid)) return null;
    const days = paid - due;
    const exact = (a * RULES.lateInterest * days) / 36_500;
    if (Math.abs(exact - Math.floor(exact) - 0.5) < 0.05) return null;
    return {
      text: `An investor asked for the redemption of units on ${asked} ${month} 2026. The money, ${rupees(a)}, should have been paid by ${due} ${month}, the third working day after it. It was paid on ${paid} ${month}. The rules give the investor interest of ${RULES.lateInterest}% a year for the delay. How much interest is due?`,
      conventions: [NOW, 'Saturdays and Sundays are no working days. For the interest, count each day after the due date up to and including the day of payment. Take 365 days for a year. The answer is in the nearest rupee.'],
      hints: ['When does the delay begin?'],
      working: [
        { title: 'Days of delay', text: `${paid} - ${due} = ${days}` },
        { title: 'Interest', text: `${rupees(a)} × ${RULES.lateInterest}% × ${days} ÷ 365 = ${rupees(near(exact))}` },
      ],
      explanation: `${rupees(near(exact))}. The asset management company bears it, and not the scheme. Otherwise the other holders would pay for the manager’s fault.`,
      answer: near(exact),
      errors: keyed(rng, [
        err((a * RULES.lateInterest * (paid - asked)) / 36_500, 'Counted from the day of the request.', 'The fund had three working days for the payment. Only the time after them is a delay.'),
        err((a * RULES.lateInterest) / 1200, 'Took interest for a full month.', `The delay is ${days} days.`),
        err((a * RULES.lateInterest * (days + 1)) / 36_500, 'Counted the due date as a day of delay.', 'A payment on the due date would have been in time.'),
        err((a * RULES.lateInterest * paid) / 36_500, 'Counted from the first of the month.', 'The delay begins after the due date.'),
        err((a * RULES.lateInterest * (days - 3)) / 36_500, 'Took three days off once more.', 'The due date already allows for them.'),
      ]),
    };
  }, 30),
  check: (q) => (grab(q, /money, ₹ ([\d,]+),/) * 0.15 * (grab(q, /paid on (\d+) /) - grab(q, /paid by (\d+) /))) / 365,
});

// ---------------------------------------------------------------- c7: liquid schemes

const liquidPart = figureTemplate({
  id: 'V24.liquid-assets-to-be-restored',
  conceptId: 'c7',
  difficulty: 'medium',
  format: CRORE,
  build: patiently((rng) => {
    const net = rng.step(2000, 12_000, 250);
    const liquid = near(net * rng.pick([0.21, 0.22, 0.24, 0.25]));
    const out = rng.step(100, 1500, 50);
    const cap = RULES.liquid / 100;
    const answer = cap * (net - out) - (liquid - out);
    if (answer < 0.02 * net || out > 0.8 * liquid || !whole(answer)) return null;
    return {
      text: `A liquid scheme has net assets of ${crore(net)}. Of this, ${crore(liquid)} is in cash, Treasury bills and other liquid assets. The rules ask for at least ${RULES.liquid}% of the net assets in this form. In one day, holders redeem units for ${crore(out)}, all paid out of the liquid assets. For how much must other paper be turned into liquid assets to meet the rule again?`,
      conventions: [NOW, 'Nothing else changes on this day.'],
      hints: ['The redemption changes both the net assets and the liquid assets.'],
      working: [
        { title: 'After the redemptions', text: `Net assets ${crore(net - out)}, liquid assets ${crore(liquid - out)}` },
        { title: 'Needed', text: `${crore(net - out)} × ${RULES.liquid}% = ${crore(cap * (net - out))}` },
        { title: 'Missing', text: `${g(cap * (net - out))} - ${g(liquid - out)} = ${crore(answer)}` },
      ],
      explanation: `${crore(answer)}. Until the shortfall is made good, the scheme may not make other investments. The buffer is there so that leaving investors can be paid without a forced sale.`,
      answer,
      errors: keyed(rng, [
        err(cap * net - (liquid - out), 'Took the net assets before the redemptions.', 'The scheme is smaller now, and so is the sum that it needs.'),
        err(out, 'Put back all that was paid out.', 'The scheme had a little more than it needed, and it is smaller now.'),
        err(cap * (net - out), 'Took the whole sum needed.', `${crore(liquid - out)} is still there.`),
        err(cap * out, 'Took a fifth of the money paid out.', 'All of it came from the liquid assets.'),
      ]),
    };
  }, 60),
  check: (q) => {
    const [net = NaN, liquid = NaN, out = NaN] = listOf(q.prompt.text);
    return near(((net - out) * (percents(q)[0] as number)) / 100 - liquid + out);
  },
});

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday'] as const;
const rightNav = computedTextTemplate({
  id: 'V24.which-nav-does-the-buyer-get',
  conceptId: 'c7',
  difficulty: 'medium',
  build: patiently((rng) => {
    const liquid = rng.bool();
    const step = liquid ? 0.2 : 0.6;
    const start = liquid ? rng.int(1200, 2900) : rng.int(24, 88);
    const nav = [0, 1, 2, 3].map((i) => tidy(start + (liquid ? step * i + rng.int(0, 2) / 100 : rng.int(-9, 9) / 10 + i * 0.05)));
    if (new Set(nav.map((x) => toDecimals(x, 2))).size < 4) return null;
    const day = rng.int(1, 2);
    const early = rng.bool();
    const time = liquid ? (early ? '12:40 pm' : '2:10 pm') : early ? '1:50 pm' : '3:40 pm';
    // The first day on which the scheme can use the money.
    const use = early ? day : day + 1;
    const right = liquid ? use - 1 : use;
    if (right > 3) return null;
    const price = (i: number) => `₹ ${two(nav[i] as number)}`;
    const show = (i: number) => `${price(i)}, of ${DAYS[i as 0]}`;
    const reason = liquid
      ? `The money can be used on ${DAYS[use as 0]}. A liquid scheme earns interest from that day on, so the buyer pays the NAV of the evening before.`
      : `The money can be used on ${DAYS[use as 0]}. The buyer pays the closing NAV of that day, which nobody knows when the order is given.`;
    const others = [0, 1, 2, 3].filter((i) => i !== right);
    const usual = liquid ? use : day === right ? day - 1 : day;
    return {
      text: `An investor applies for units of ${liquid ? 'a liquid scheme' : 'an equity scheme'} on ${DAYS[day as 0]} at 11 am. The money reaches the bank account of the scheme on the same day at ${time}. All four days are business days. At which NAV does the investor get the units?`,
      tables: [table(['Day', 'Closing NAV of the scheme'], DAYS.map((d, i) => [d, price(i)]))],
      conventions: [NOW, 'Money that arrives after the cut-off time counts as available on the next business day. Cut-off: 1:30 pm for liquid schemes and 3:00 pm for equity schemes. Liquid schemes use the closing NAV of the day before the money is available, other schemes that of the day on which it is available.'],
      hints: ['On which day can the scheme use the money?', 'Is the NAV of this day used, or that of the day before?'],
      working: [
        { title: 'Money available', text: `${time} is ${early ? 'before' : 'after'} the cut-off: ${DAYS[use as 0]}` },
        { title: 'NAV', text: `Closing NAV of ${DAYS[right as 0]}: ${price(right)}` },
      ],
      explanation: `${show(right)}. ${reason}`,
      correct: show(right),
      errors: others.map((i) => err(show(i), i === day ? 'Took the NAV of the day of the application.' : `Took the NAV of ${DAYS[i as 0]}.`, reason, i === usual ? true : undefined)),
    };
  }, 40),
  check: (q) => {
    const t = q.prompt.text;
    const liquid = t.includes('a liquid scheme');
    const [, h = '', m = ''] = /same day at (\d+):(\d+) pm/.exec(t) ?? [];
    const minute = (Number(h) % 12) * 60 + Number(m);
    const late = minute > (liquid ? 90 : 180) ? 1 : 0;
    const day = DAYS.findIndex((d) => t.includes(`on ${d} at`));
    const [on = '', nav = ''] = rowsOf(q)[day + late - (liquid ? 1 : 0)] ?? [];
    return `${nav}, of ${on}`;
  },
});

// ---------------------------------------------------------------- c5: true to label

const PARTS = ['Large companies', 'Mid-sized companies', 'Small companies', 'Cash and Treasury bills'] as const;
const multiCap = figureTemplate({
  id: 'V24.bringing-a-multi-cap-fund-into-line',
  conceptId: 'c5',
  difficulty: 'complex',
  format: CRORE,
  build: patiently((rng) => {
    const net = rng.step(800, 6000, 200);
    const cap = (net * RULES.multiCapEach) / 100;
    const mid = near(cap * rng.pick([0.8, 0.86, 0.9, 1.08, 1.12]));
    const small = near(cap * rng.pick([0.7, 0.76, 0.84, 0.9]));
    const cash = near(net * rng.pick([0.05, 0.06, 0.08]));
    const large = net - mid - small - cash;
    const [m, s] = [cap - mid, cap - small];
    const answer = Math.max(0, m) + Math.max(0, s);
    if (large < cap || Math.abs(m - s) < 3) return null;
    const equityCap = ((net - cash) * RULES.multiCapEach) / 100;
    return {
      text: `A multi cap fund has to keep at least ${RULES.multiCapEach}% of its total assets in each of three groups: large, mid-sized and small companies. After months of moving prices its portfolio looks like this. For how much must it buy shares, at the least, to be in line again?`,
      tables: [table(['Holding', 'Worth'], [large, mid, small, cash].map((x, i) => [PARTS[i as 0], crore(x)]))],
      conventions: [NOW, 'Purchases are paid out of cash or out of sales of large companies, so that the total assets stay the same.'],
      hints: ['Find the least sum for one group.', 'Which groups lie below it?'],
      working: [
        { title: 'Total assets', text: crore(net) },
        { title: 'Least for each group', text: `${crore(net)} × ${RULES.multiCapEach}% = ${crore(cap)}` },
        { title: 'Missing', text: m > 0 ? `Mid-sized ${g(m)}, small ${g(s)}: together ${crore(answer)}` : `Mid-sized: nothing. Small: ${crore(s)}` },
      ],
      explanation: `${crore(answer)}. The rule keeps a scheme true to its name. ${m > 0 ? 'Both groups that fell behind have to be filled up.' : 'What one group has too much cannot stand in for another.'}`,
      answer,
      errors: keyed(rng, [
        m > 0 ? err(Math.max(m, s), 'Filled up only the group with the larger gap.', 'Each of the three groups has a least sum of its own.') : err(Math.max(1, s + m), 'Set the surplus of mid-sized companies off against the small ones.', 'Each of the three groups has a least sum of its own.'),
        err(Math.max(0, equityCap - mid) + Math.max(0, equityCap - small), 'Took the percentage on the shares only.', 'It is a part of the total assets, cash included.'),
        err(Math.max(0, m) + Math.max(0, s) + cash, 'Added the cash.', 'Cash is no part of the gap. It can help to pay for the purchase.'),
        err(cap, 'Took the whole least sum for one group.', 'The group holds a part of it already.'),
        err(large - cap, 'Took what large companies have above the least sum.', 'This shows what may be sold, and not what has to be bought.'),
      ]),
    };
  }, 80),
  check: (q) => {
    const [large, mid, small, cash] = PARTS.map((p) => val(q, p)) as [number, number, number, number];
    const least = (large + mid + small + cash) / 4;
    return [large, mid, small].reduce((t, x) => t + Math.max(0, least - x), 0);
  },
});

// ---------------------------------------------------------------- c8: a wrong value

const wrongValue = figureTemplate({
  id: 'V24.who-pays-for-a-wrong-value',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng) => {
    const units = rng.step(10, 60, 5);
    const nav = rng.int(20, 60);
    const gone = rng.pick([10, 20, 25, 30, 40]);
    const over = rng.pick([1, 1.5, 2, 2.5, 3]);
    const stay = (units * (100 - gone)) / 100;
    const assets = units * nav;
    const d = tidy(units * over);
    const answer = nav - d / stay;
    if (!whole(stay * 10) || Math.abs(answer * 100 - Math.floor(answer * 100) - 0.5) < 0.05) return null;
    return {
      text: `A debt scheme shows net assets of ${crore(assets)} and has ${units} crore units. Holders of ${gone}% of the units redeem at the NAV that follows from this. The next day it turns out that a bond had been worth ${crore(d)} less for weeks. The money paid out is not asked back. What is the right NAV for those who stayed, once the bond is written down?`,
      conventions: ['The asset management company has not yet made good any loss. There is no exit load.'],
      hints: ['How much was paid out, and at which NAV?', 'Over how many units does the whole loss spread now?'],
      working: [
        { title: 'NAV shown', text: `${crore(assets)} ÷ ${units} crore = ₹ ${nav}` },
        { title: 'Left after the redemptions', text: `${tidy(stay)} crore units and ${crore(tidy(stay * nav))}` },
        { title: 'After the write-down', text: `${crore(tidy(stay * nav - d))} ÷ ${tidy(stay)} crore = ₹ ${toDecimals(answer, 2)}` },
      ],
      explanation: `₹ ${toDecimals(answer, 2)}. With the right value from the start, every holder would have had ₹ ${toDecimals(nav - over, 2)}. Those who left were paid too much, and those who stayed bear the whole loss. That is why the rules ask for a fair value on every day, and make the asset management company answer for it.`,
      answer,
      errors: keyed(rng, [
        err(nav - over, 'Spread the loss over all units that there had been.', 'Those who left were paid as if there were no loss. Only the units that stayed can bear it.'),
        err(nav - (d * (100 - gone)) / 100 / units, 'Let the scheme bear only a part of the loss.', 'The bond is still in the scheme, so its whole loss falls on the units left.'),
        err(nav, 'Left the NAV as it was.', 'The bond is worth less now.'),
        err(nav - over / (gone / 100), 'Spread the loss over the units that were redeemed.', 'These units no longer exist.'),
        err((stay * nav - d) / units, 'Divided by the number of units before the redemptions.', 'The money of those who left is gone, and so are their units.'),
      ]),
    };
  }, 40),
  check: (q) => {
    const [assets = NaN, d = NaN] = listOf(q.prompt.text);
    const units = grab(q, /has (\d+) crore units/);
    const left = 1 - (percents(q)[0] as number) / 100;
    return (assets * left - d) / (units * left);
  },
});

export const figureTemplates: Template<McqQuestion>[] = [oneCompany, lateMoney, topUp, debtLimits, borrowing, totalRatio, liquidPart, rightNav, slabCost, twoLimits, multiCap, wrongValue].map(twoMarks);
