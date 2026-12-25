/** R18 figure templates on cover from outside: forward contract, money market and option, and their comparison on the due date (c6 to c8). */
import { coverOfPayment, coverOfReceipt, grown, withOption } from '@/engine/markets/exposure';
import { table } from '@/content/rich';
import { roundTo } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  EUR, GBP, RATE4, an, RUPEE, RUPEES, SAYS, SIMPLE, USD, WORDS, computedTextTemplate, dec, drawQuote, err, evenly, fc, fineTemplate, grab, inr, keyed, monthsText, moved, near, neat, patiently, percents, pickCcy, pickHouse, placeOf, plain, r4, rateIn, rateTable, rowsOf,
  rs4, stepOf, tied, twoMarks, type Ccy, type Quote,
} from './R18.shared';

const money = '(?:US \\$|A \\$|S \\$|€|£|CHF)';
const fcAfter = (q: McqQuestion, words: string): number => grab(q, new RegExp(`${words} ${money} ([\\d,]*\\d)`));
const monthsOf = (q: McqQuestion, re: RegExp): number => WORDS.indexOf(re.exec(q.prompt.text)?.[1] as (typeof WORDS)[number]);
const later = (m: number): string => `${m} months forward`;

interface Money {
  /** Yearly rates in per cent: deposit and loan. */
  home: readonly [number, number];
  abroad: readonly [number, number];
}
const interestTable = (c: Ccy, r: Money): Table => table(['Interest a year', 'Deposit', 'Loan'], [['Rupees', `${r.home[0]}%`, `${r.home[1]}%`], [c.many.charAt(0).toUpperCase() + c.many.slice(1), `${r.abroad[0]}%`, `${r.abroad[1]}%`]]);
/** Rates for which the interest of the time in question is a quarter of a per cent or a multiple of it. */
function drawMoney(rng: Rng, m: number): Money | null {
  const [hd, fd] = [rng.pick([6, 7]), rng.pick([2, 3, 4])];
  const [hb, fb] = [hd + rng.int(2, 5), fd + rng.int(1, 3)];
  return [hd, fd, hb, fb].every((x) => (x * m) % 3 === 0) ? { home: [hd, hb], abroad: [fd, fb] } : null;
}
const readMoney = (q: McqQuestion, t = 1): Money => {
  const [a, b] = rowsOf(q, t).map((r) => [Number.parseFloat(r[1] as string), Number.parseFloat(r[2] as string)] as const) as [readonly [number, number], readonly [number, number]];
  return { home: a, abroad: b };
};
/** Forward rates that differ from spot by about the gap in interest, give or take. */
function drawForward(rng: Rng, spot: Quote, r: Money, m: number, off: number): Quote {
  const gap = ((r.home[0] + r.home[1] - r.abroad[0] - r.abroad[1]) / 2 / 12) * m;
  return moved(spot, stepOf(spot.bid, gap + off), 0.0025 * rng.int(2, 8));
}

// ---------------------------------------------------------------- c6

const forwardSum = fineTemplate({
  id: 'R18.rupees-fixed-by-a-forward-contract',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const [h, c, sells] = [pickHouse(rng), pickCcy(rng), rng.bool()];
    const m = rng.pick([2, 3, 6]);
    const spot = drawQuote(rng, c);
    const by = stepOf(spot.bid, (rng.pick([1, 1, -1]) * rng.int(10, 40) * m) / 120);
    const [f1, f2] = [moved(spot, by / m, 0.005), moved(spot, by, 0.0125)];
    const near1 = { bid: roundTo(Math.round(f1.bid / 0.0025) * 0.0025, 4), ask: roundTo(Math.round(f1.ask / 0.0025) * 0.0025, 4) };
    const n = rng.int(20, 90) * 4000;
    const [right, wrong] = sells ? [f2.bid, f2.ask] : [f2.ask, f2.bid];
    const [s, first] = sells ? [spot.bid, near1.bid] : [spot.ask, near1.ask];
    return {
      text: `${h.firm} ${sells ? `will get ${fc(c, n)} for ${h.sells}` : `must pay ${fc(c, n)} for ${h.buys}`} in ${monthsText(m)} and covers the sum today with a forward contract. How many rupees will it ${sells ? 'get' : 'pay'} on the due date?`,
      tables: [rateTable(c, [['Spot', spot], ['1 month forward', near1], [later(m), f2]])],
      conventions: [SAYS(c), 'There are no other charges.'],
      hints: ['Which row, and which side of the bank?'],
      working: [
        { title: 'Rate', text: `The bank ${sells ? 'buys' : 'sells'} ${c.many} in ${monthsText(m)}: ${sells ? 'bid' : 'ask'} of ${rs4(right)}` },
        { title: 'Rupees', text: `${plain(n)} × ${r4(right)} = ${inr(n * right)}` },
      ],
      explanation: `The sum is fixed today, whatever the spot rate will be. The firm can no longer lose by the rate, and it can no longer gain by it either.`,
      answer: n * right,
      errors: keyed(rng, [
        err(n * wrong, `Took the ${sells ? 'ask' : 'bid'}.`, `This is the rate at which the bank ${sells ? 'sells' : 'buys'} ${c.many}.`),
        err(n * s, 'Took the spot rate.', `The ${c.many} change hands in ${monthsText(m)}.`),
        err(n * first, 'Took the rate for one month.', `The sum is due in ${monthsText(m)}.`),
        err(n * (sells ? spot.ask : spot.bid), 'Took the wrong side of the spot rate.', `The bank ${sells ? 'buys' : 'sells'}, and it does so in ${monthsText(m)}.`),
      ], 2),
    };
  }),
  check(q) {
    const sells = q.prompt.text.includes('will get');
    const f = rateIn(q, later(monthsOf(q, /in (\w+) months/)));
    return near(fcAfter(q, sells ? 'will get' : 'must pay') * (sells ? f.bid : f.ask));
  },
});

const hindsight = computedTextTemplate({
  id: 'R18.forward-contract-in-hindsight',
  conceptId: 'c6',
  difficulty: 'easy',
  build: patiently((rng) => {
    const [h, c, sells] = [pickHouse(rng), pickCcy(rng), rng.bool()];
    const m = rng.pick([2, 3, 4, 6]);
    const spot = drawQuote(rng, c);
    const fwd = moved(spot, stepOf(spot.bid, (rng.int(10, 40) * m) / 120), 0.0125);
    const end = moved(spot, stepOf(spot.bid, rng.pick([-1, 1]) * rng.int(5, 45) / 10), 0.01);
    const n = rng.int(20, 90) * 4000;
    const side = sells ? 'bid' : 'ask';
    const other = sells ? 'ask' : 'bid';
    const good = (a: number, b: number) => (sells ? a - b : b - a) * n;
    const x = good(fwd[side], end[side]);
    const say = (v: number) => `It was ${inr(Math.abs(v))} ${v > 0 ? 'better' : 'worse'} off with the contract`;
    const set = [x, -x, good(fwd[side], spot[side]), good(fwd[side], end[other])].map((v) => say(near(v)));
    if (Math.abs(x) < 5000 || new Set(set).size < 4) return null;
    return {
      text: `${monthsText(m).replace(/^./, (s) => s.toUpperCase())} ago, ${h.firm} ${sells ? `sold ${fc(c, n)} forward, the price of ${h.sells}` : `bought ${fc(c, n)} forward, to pay for ${h.buys}`}. Today is the due date, and the contract is fulfilled. How does the firm stand today, compared with no cover at all?`,
      tables: [rateTable(c, [[`Spot, ${m} months ago`, spot], [`${m} months forward, at that time`, fwd], ['Spot, today', end]])],
      conventions: [SAYS(c)],
      hints: ['What rate would the firm have got today without the contract?'],
      working: [
        { title: 'With the contract', text: `${sells ? 'Bid' : 'Ask'} for ${monthsText(m)}: ${rs4(fwd[side])}` },
        { title: 'Without it', text: `${sells ? 'Bid' : 'Ask'} of today: ${rs4(end[side])}` },
        { title: 'Difference', text: `${plain(n)} × ${r4(Math.abs(fwd[side] - end[side]))} = ${inr(Math.abs(x))}` },
      ],
      explanation: `This is known only today. The contract was made to take the doubt away, and it did so ${x > 0 ? 'here with a gain' : 'even though waiting would have paid'}. It should be judged by what was known at the start.`,
      correct: say(near(x)),
      errors: [
        err(set[1] as string, 'Turned the comparison round.', `The firm ${sells ? 'sells' : 'buys'} ${c.many}, so the ${sells ? 'higher' : 'lower'} rate is the better one.`, true),
        err(set[2] as string, 'Compared with the spot rate of the first day.', 'Without cover, the firm would have dealt at the rate of today.'),
        err(set[3] as string, `Took the ${other} of today.`, `Without cover, the firm would have ${sells ? 'sold at the bid' : 'bought at the ask'}.`),
      ],
    };
  }),
  check(q) {
    const sells = q.prompt.text.includes(' sold ');
    const m = WORDS.indexOf(/^(\w+) months/.exec(q.prompt.text)?.[1]?.toLowerCase() as (typeof WORDS)[number]);
    const [f, e] = [rateIn(q, `${m} months forward, at that time`), rateIn(q, 'Spot, today')];
    const x = near(fcAfter(q, sells ? 'sold' : 'bought') * (sells ? f.bid - e.bid : e.ask - f.ask));
    return `It was ${inr(Math.abs(x))} ${x > 0 ? 'better' : 'worse'} off with the contract`;
  },
});

// ---------------------------------------------------------------- c7

const TERMS = [3, 4, 6] as const;
const payable = fineTemplate({
  id: 'R18.money-market-cover-of-a-payment',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  apart: 1500,
  build: patiently((rng) => {
    const [h, c, m] = [pickHouse(rng), pickCcy(rng), rng.pick(TERMS)];
    const r = drawMoney(rng, m);
    if (r === null) return null;
    const spot = drawQuote(rng, c);
    const n = rng.int(10, 60) * 8000 * grown(r.abroad[0], m);
    const x = coverOfPayment({ amount: n, ask: spot.ask, placeAt: r.abroad[0], borrowAt: r.home[1], months: m });
    const q = (at: number, place: number, borrow: number) => near(coverOfPayment({ amount: n, ask: at, placeAt: place, borrowAt: borrow, months: m }).cost);
    return {
      text: `${h.firm} must pay ${fc(c, near(n))} for ${h.buys} in ${monthsText(m)}. It covers the sum in the money market: it borrows rupees, buys ${c.many} today and keeps them on deposit until the day of payment. What does the bill cost in rupees of that day?`,
      tables: [rateTable(c, [['Spot', spot]]), interestTable(c, r)],
      conventions: [SAYS(c), SIMPLE, RUPEE],
      hints: [`How many ${c.many} grow to ${fc(c, near(n))} by then?`, 'What do these cost today, and what does the loan cost?'],
      working: [
        { title: `Place ${c.many} today`, text: `${plain(near(n))} ÷ ${dec(grown(r.abroad[0], m), 4)} = ${fc(c, near(x.place))}` },
        { title: 'Buy them at the ask', text: `${plain(near(x.place))} × ${r4(spot.ask)} = ${inr(near(x.rupees))}` },
        { title: 'Pay the loan back', text: `${inr(near(x.rupees))} × ${dec(grown(r.home[1], m), 4)} = ${inr(near(x.cost))}` },
      ],
      explanation: `Buy now, place abroad, owe rupees at home: every rate is known today, so the cost is as certain as with a forward contract.`,
      answer: near(x.cost),
      errors: keyed(rng, [
        err(near(n * spot.ask * grown(r.home[1], m)), 'Bought the full sum today.', `Less is enough, as the ${c.many} earn ${r.abroad[0]}% a year until the payment.`),
        err(q(spot.ask, r.abroad[1], r.home[1]), `Took the loan rate for the ${c.many}.`, 'The firm places this money, so it gets the deposit rate.'),
        err(q(spot.ask, r.abroad[0], r.home[0]), 'Took the deposit rate for the rupees.', 'The firm borrows the rupees.'),
        err(q(spot.bid, r.abroad[0], r.home[1]), 'Took the bid.', `The bank sells ${c.many} at its ask.`),
        err(near(x.rupees), 'Left the interest on the loan out.', 'The sum has to be stated for the day of payment.'),
        err(near(x.place * spot.ask * (1 + r.home[1] / 100)), 'Took the interest of a whole year on the loan.', `The rupees are borrowed for ${monthsText(m)}.`),
        err(near(n * grown(r.abroad[0], m) * spot.ask * grown(r.home[1], m)), `Multiplied by the interest on the ${c.many}.`, `The sum placed grows to the bill, so the bill has to be divided.`),
      ], 2),
    };
  }),
  check(q) {
    const [m, r, n] = [monthsOf(q, /in (\w+) months\. It covers/), readMoney(q), fcAfter(q, 'must pay')];
    return near(((n * 1200) / (1200 + r.abroad[0] * m)) * rateIn(q, 'Spot').ask * (1 + (r.home[1] * m) / 1200));
  },
});

const receivable = fineTemplate({
  id: 'R18.money-market-cover-of-a-receipt',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  apart: 1500,
  build: patiently((rng) => {
    const [h, c, m] = [pickHouse(rng), pickCcy(rng), rng.pick(TERMS)];
    const r = drawMoney(rng, m);
    if (r === null) return null;
    const spot = drawQuote(rng, c);
    const n = rng.int(10, 60) * 8000 * grown(r.abroad[1], m);
    const x = coverOfReceipt({ amount: n, bid: spot.bid, borrowAt: r.abroad[1], placeAt: r.home[0], months: m });
    const q = (at: number, borrow: number, place: number) => near(coverOfReceipt({ amount: n, bid: at, borrowAt: borrow, placeAt: place, months: m }).proceeds);
    return {
      text: `${h.firm} will get ${fc(c, near(n))} for ${h.sells} from a buyer in ${placeOf(rng, c)} in ${monthsText(m)}. It covers the sum in the money market and places the rupees on deposit. How many rupees will it have on the day on which the buyer pays?`,
      tables: [rateTable(c, [['Spot', spot]]), interestTable(c, r)],
      conventions: [SAYS(c), SIMPLE, RUPEE],
      hints: [`The firm wants to owe exactly ${fc(c, near(n))} on that day.`, 'What does it do with the loan today?'],
      working: [
        { title: `Borrow ${c.many} today`, text: `${plain(near(n))} ÷ ${dec(grown(r.abroad[1], m), 4)} = ${fc(c, near(x.loan))}` },
        { title: 'Sell them at the bid', text: `${plain(near(x.loan))} × ${r4(spot.bid)} = ${inr(near(x.rupees))}` },
        { title: 'Place the rupees', text: `${inr(near(x.rupees))} × ${dec(grown(r.home[0], m), 4)} = ${inr(near(x.proceeds))}` },
      ],
      explanation: `The money of the buyer pays the loan back, so no rate of that day matters. The firm has turned a receipt of later into rupees of today.`,
      answer: near(x.proceeds),
      errors: keyed(rng, [
        err(near(n * spot.bid * grown(r.home[0], m)), 'Borrowed the full sum.', `Then the firm would owe more than the buyer pays, as the loan costs ${r.abroad[1]}% a year.`),
        err(q(spot.bid, r.abroad[0], r.home[0]), `Took the deposit rate for the ${c.many}.`, 'The firm borrows this money.'),
        err(q(spot.bid, r.abroad[1], r.home[1]), 'Took the loan rate for the rupees.', 'The firm places the rupees on deposit.'),
        err(q(spot.ask, r.abroad[1], r.home[0]), 'Took the ask.', `The bank buys ${c.many} at its bid.`),
        err(near(x.rupees), 'Left the interest on the rupees out.', 'They lie on deposit until the buyer pays.'),
      ], 2),
    };
  }),
  check(q) {
    const [m, r, n] = [monthsOf(q, /in (\w+) months\. It covers/), readMoney(q), fcAfter(q, 'will get')];
    return near(((n * 1200) / (1200 + r.abroad[1] * m)) * rateIn(q, 'Spot').bid * (1 + (r.home[0] * m) / 1200));
  },
});

const whichCover = computedTextTemplate({
  id: 'R18.forward-or-money-market',
  conceptId: 'c7',
  difficulty: 'complex',
  build: evenly((rng, first: boolean) => {
    const [h, c, m, sells] = [pickHouse(rng), rng.pick([USD, EUR, GBP]), rng.pick(TERMS), rng.bool()];
    const r = drawMoney(rng, m);
    if (r === null) return null;
    const spot = drawQuote(rng, c, [0.1, 0.2]);
    const fwd = drawForward(rng, spot, r, m, rng.int(-12, 12) / 10);
    const factor = grown(sells ? r.abroad[1] : r.abroad[0], m);
    const n = rng.int(10, 60) * 8000 * factor;
    const mm = near(sells ? coverOfReceipt({ amount: n, bid: spot.bid, borrowAt: r.abroad[1], placeAt: r.home[0], months: m }).proceeds : coverOfPayment({ amount: n, ask: spot.ask, placeAt: r.abroad[0], borrowAt: r.home[1], months: m }).cost);
    const wrongRates = near(sells ? coverOfReceipt({ amount: n, bid: spot.bid, borrowAt: r.abroad[0], placeAt: r.home[1], months: m }).proceeds : coverOfPayment({ amount: n, ask: spot.ask, placeAt: r.abroad[1], borrowAt: r.home[0], months: m }).cost);
    const today = near(sells ? (n / factor) * spot.bid : (n / factor) * spot.ask);
    const f = near(n * (sells ? fwd.bid : fwd.ask));
    const better = (a: number, b: number) => (sells ? a > b : a < b);
    const say = (fw: boolean, x: number) => `${fw ? 'The forward contract' : 'The money market'}, by ${inr(near(Math.abs(x)))}`;
    if (better(f, mm) !== first || Math.abs(f - mm) < f * 0.001) return null;
    const set = [say(first, f - mm), say(!first, f - mm), say(better(f, wrongRates), f - wrongRates), say(better(f, today), f - today)];
    if (new Set(set).size < 4) return null;
    return {
      text: `${h.firm} ${sells ? `will get ${fc(c, near(n))} for ${h.sells}` : `must pay ${fc(c, near(n))} for ${h.buys}`} in ${monthsText(m)}. It can cover the sum with a forward contract or in the money market. Which way is better on the due date, and by how much?`,
      tables: [rateTable(c, [['Spot', spot], [later(m), fwd]]), interestTable(c, r)],
      conventions: [SAYS(c), SIMPLE, 'Round each sum of rupees to the nearest rupee.'],
      hints: [sells ? `Borrow ${c.many}, sell them, place the rupees.` : `Borrow rupees, buy ${c.many}, place these.`, 'Compare both ways in rupees of the due date.'],
      working: [
        { title: 'Forward contract', text: `${plain(near(n))} × ${r4(sells ? fwd.bid : fwd.ask)} = ${inr(f)}` },
        { title: 'Money market', text: `${plain(near(n))} ÷ ${dec(factor, 4)} × ${r4(sells ? spot.bid : spot.ask)} × ${dec(grown(sells ? r.home[0] : r.home[1], m), 4)} = ${inr(mm)}` },
        { title: 'Difference', text: inr(Math.abs(f - mm)) },
      ],
      explanation: `Both ways leave no risk of the rate, so the firm takes the one that ${sells ? 'brings more' : 'costs less'}. In the money market it needs room for a loan, which a forward contract hardly touches.`,
      correct: set[0] as string,
      errors: [
        err(set[1] as string, 'Turned the comparison round.', `The firm ${sells ? 'receives rupees, so more is better' : 'pays rupees, so less is better'}.`, true),
        err(set[2] as string, 'Exchanged deposit and loan rates.', sells ? `The ${c.many} are borrowed, and the rupees are placed.` : `The rupees are borrowed, and the ${c.many} are placed.`),
        err(set[3] as string, 'Compared rupees of today with rupees of the due date.', 'Add the interest on the rupees until the due date.'),
      ],
    };
  }),
  check(q) {
    const sells = q.prompt.text.includes('will get');
    const [m, r, n, s] = [monthsOf(q, /in (\w+) months\. It can/), readMoney(q), fcAfter(q, sells ? 'will get' : 'must pay'), rateIn(q, 'Spot')];
    const f = rateIn(q, later(m));
    const a = near(n * (sells ? f.bid : f.ask));
    const b = near(sells ? (n * s.bid * (1200 + r.home[0] * m)) / (1200 + r.abroad[1] * m) : (n * s.ask * (1200 + r.home[1] * m)) / (1200 + r.abroad[0] * m));
    return `${a > b === sells ? 'The forward contract' : 'The money market'}, by ${inr(Math.abs(a - b))}`;
  },
});

// ---------------------------------------------------------------- c8

const premiumText = (p: number): string => `₹ ${dec(p)}`;
const optionSum = fineTemplate({
  id: 'R18.rupees-with-an-option',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: evenly((rng, used: boolean) => {
    const [h, c, sells, m] = [pickHouse(rng), rng.pick([USD, EUR, GBP]), rng.bool(), rng.pick([3, 4, 6])];
    const strike = rng.int(c.mid[0], c.mid[1]);
    const n = rng.int(5, 40) * 20_000;
    const premium = rng.int(16, 40) * 0.05;
    const r = rng.pick([9, 10, 12]);
    const spot = roundTo(strike + rng.pick([-1, 1]) * rng.int(8, 30) * 0.25, 2);
    const kind = sells ? 'put' : 'call';
    const x = withOption({ kind, amount: n, strike, premium, rate: r, months: m, spot });
    if (x.used !== used || !neat(r, m) || tied(x.premium, 0)) return null;
    const wrongDeal = n * (used ? spot : strike);
    const sign = sells ? -1 : 1;
    return {
      text: `${h.firm} ${sells ? `will get ${fc(c, n)} for ${h.sells}` : `must pay ${fc(c, n)} for ${h.buys}`} in ${monthsText(m)}. It has bought ${sells ? 'a put option, the right to sell' : 'a call option, the right to buy'} the ${c.many} on that day at ${inr(strike)} each. The premium of ${premiumText(premium)} for each ${c.one} was paid at the start with rupees borrowed at ${r}% a year. On the day of payment ${an(c)} is worth ₹ ${dec(spot)}. How many rupees ${sells ? 'does the firm keep' : 'does the bill cost'} in all, in rupees of that day?`,
      conventions: [SIMPLE, 'Buying and selling rates are taken as equal here. ' + RUPEE],
      hints: [`Is it better to ${sells ? 'sell' : 'buy'} at ${inr(strike)} or in the market?`, 'What has the premium cost by then?'],
      working: [
        { title: 'Use the option?', text: `The market ${sells ? 'pays' : 'asks for'} ₹ ${dec(spot)}, the option ${sells ? 'brings' : 'costs'} ${inr(strike)}. The option is ${used ? 'used' : 'left to lapse'}: ${plain(n)} × ${dec(used ? strike : spot)} = ${inr(n * (used ? strike : spot))}` },
        { title: 'Premium with interest', text: `${plain(n)} × ${dec(premium)} × ${dec(grown(r, m), 4)} = ${inr(near(x.premium))}` },
        { title: 'Together', text: `${inr(n * (used ? strike : spot))} ${sells ? '−' : '+'} ${inr(near(x.premium))} = ${inr(near(x.total))}` },
      ],
      explanation: used
        ? `The option has set the limit: whatever the ${c.one} does, the firm ${sells ? 'keeps at least' : 'pays at most'} this sum.`
        : `The option was not needed. The firm gains from the better rate and has paid the premium for a safety that it had all the time.`,
      answer: near(x.total),
      errors: keyed(rng, [
        err(wrongDeal + sign * x.premium, used ? 'Dealt in the market.' : 'Used the option.', used ? `The option gives the better rate of ${inr(strike)}.` : `The market gives the better rate of ₹ ${dec(spot)}. An option need not be used.`),
        err(n * (used ? strike : spot), 'Left the premium out.', 'It has been paid in any case.'),
        err(n * (used ? strike : spot) - sign * x.premium, sells ? 'Added the premium.' : 'Took the premium off.', 'The firm has paid the premium. It never comes back.'),
        err(n * (used ? strike : spot) + sign * n * premium * (1 + r / 100), 'Took the interest of a whole year.', `The premium was borrowed for ${monthsText(m)}.`),
      ], 2),
    };
  }),
  check(q) {
    const sells = q.prompt.text.includes('put option');
    const [n, k, p, s, m, r] = [fcAfter(q, sells ? 'will get' : 'must pay'), grab(q, /on that day at ₹ ([\d,]+) each/), grab(q, /premium of ₹ ([\d.]+\d) for/), grab(q, /is worth ₹ ([\d.]+\d)\./), monthsOf(q, /in (\w+) months\. It has/), percents(q)[0] as number];
    const cost = n * p + (n * p * r * m) / 1200;
    return near(sells ? n * Math.max(k, s) - cost : n * Math.min(k, s) + cost);
  },
});

const beats = fineTemplate({
  id: 'R18.rate-from-which-the-option-beats-the-forward',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RATE4('US $'),
  apart: 0.02,
  build: patiently((rng) => {
    const [h, sells, m] = [pickHouse(rng), rng.bool(), rng.pick([3, 4, 6])];
    const spot = drawQuote(rng, USD, [0.1, 0.2]);
    const fwd = moved(spot, stepOf(spot.bid, (rng.int(15, 40) * m) / 120), 0.01);
    const strike = Math.round(sells ? fwd.bid : fwd.ask);
    const premium = rng.int(16, 40) * 0.05;
    const r = rng.pick([9, 10, 12]);
    const p = premium * grown(r, m);
    if (!neat(r, m) || tied(p, 4)) return null;
    const f = sells ? fwd.bid : fwd.ask;
    const answer = sells ? f + p : f - p;
    // Beyond the even point the option must be left to lapse, or the sum would be another one.
    if (sells ? answer <= strike + 0.05 : answer >= strike - 0.05) return null;
    const s = sells ? 1 : -1;
    return {
      text: `${h.firm} ${sells ? `will get ${fc(USD, rng.int(5, 40) * 20_000)} for ${h.sells}` : `must pay ${fc(USD, rng.int(5, 40) * 20_000)} for ${h.buys}`} in ${monthsText(m)}. It can ${sells ? 'sell' : 'buy'} the dollars forward, or buy ${sells ? 'a put' : 'a call'} option at ${inr(strike)} per US $ for a premium of ${premiumText(premium)} per US $. The premium is paid today with rupees borrowed at ${r}% a year. ${sells ? 'Above' : 'Below'} which spot rate on the due date would the option turn out better than the forward contract?`,
      tables: [rateTable(USD, [['Spot today', spot], [later(m), fwd]])],
      conventions: [SAYS(USD), SIMPLE, 'On the due date, buying and selling rates are taken as equal. Round to four decimal places.'],
      hints: ['At such a rate the option is left to lapse.', `What does one dollar ${sells ? 'bring' : 'cost'} then, with the premium?`],
      working: [
        { title: 'Premium with interest', text: `${dec(premium)} × ${dec(grown(r, m), 4)} = ₹ ${dec(p, 4)}` },
        { title: 'Even point', text: `Spot ${sells ? '−' : '+'} ${dec(p, 4)} = ${r4(f)}, so spot = ${rs4(answer)}` },
      ],
      explanation: `${sells ? 'The dollar must rise' : 'The dollar must fall'} by enough to pay for the premium as well. Between this rate and the exercise price, and also beyond the exercise price, the forward contract does better here.`,
      answer,
      errors: keyed(rng, [
        err(strike + s * p, 'Started from the exercise price.', `The rival is the forward contract at ${r4(f)}. At such a rate the option is not used at all.`),
        err(f, 'Left the premium out.', 'It has been paid even if the option lapses.'),
        err(f + s * premium, 'Left the interest on the premium out.', 'The premium was borrowed until the due date.'),
        err(f - s * p, 'Moved to the wrong side.', `The firm ${sells ? 'sells' : 'buys'} dollars, so letting the option lapse pays only if the dollar is ${sells ? 'dear' : 'cheap'}.`),
        err((sells ? spot.bid : spot.ask) + s * p, 'Started from the spot rate of today.', 'The rival is the forward contract.'),
      ], 3),
    };
  }),
  check(q) {
    const sells = q.prompt.text.includes('put option');
    const m = monthsOf(q, /in (\w+) months\. It can/);
    const p = grab(q, /premium of ₹ ([\d.]+\d) per/) * (1 + ((percents(q)[0] as number) * m) / 1200);
    const f = rateIn(q, later(m));
    return sells ? f.bid + p : f.ask - p;
  },
});

const threeWays = computedTextTemplate({
  id: 'R18.best-cover-at-a-given-rate',
  conceptId: 'c8',
  difficulty: 'complex',
  build: patiently((rng) => {
    const want = rng.pick(['Forward contract', 'Money market', 'Option'] as const);
    const [h, sells, m] = [pickHouse(rng), rng.bool(), rng.pick([3, 4, 6])];
    const n = rng.int(5, 40) * 20_000;
    const strike = rng.int(89, 96);
    const fwd = roundTo(strike + rng.int(-3, 3) * 0.25, 2);
    const premium = rng.int(16, 36) * 0.05;
    const r = rng.pick([9, 10, 12]);
    if (!neat(r, m)) return null;
    const end = roundTo(strike + (sells ? 1 : -1) * rng.int(-8, 24) * 0.25, 2);
    const f = n * fwd;
    const mm = near(f * (1 + rng.pick([-1, 1]) * rng.int(3, 9) / 1000));
    const x = withOption({ kind: sells ? 'put' : 'call', amount: n, strike, premium, rate: r, months: m, spot: end });
    const o = near(x.total);
    const ways = [['Forward contract', f], ['Money market', mm], ['Option', o]] as [string, number][];
    const sorted = [...ways].sort((a, b) => (sells ? b[1] - a[1] : a[1] - b[1]));
    const [first, second] = sorted as [[string, number], [string, number]];
    if (first[0] !== want || Math.abs(first[1] - second[1]) < f * 0.001) return null;
    const bare = n * (x.used ? strike : end);
    const say = ([a, b]: readonly [string, number]) => `${a}: ${inr(b)}`;
    const naive = say(['Option', bare]);
    const rest = sorted.slice(1);
    return {
      text: `${h.firm} ${sells ? `will get ${fc(USD, n)} for ${h.sells}` : `must pay ${fc(USD, n)} for ${h.buys}`} in ${monthsText(m)}. The forward contract would fix ₹ ${dec(fwd)} per US $. The money market would fix ${inr(mm)} on the due date, all interest included. ${sells ? 'A put' : 'A call'} option at ${inr(strike)} per US $ costs a premium of ${premiumText(premium)} per US $, paid today with rupees borrowed at ${r}% a year. Suppose the dollar is worth ₹ ${dec(end)} on the due date. Which cover would then have been best, and with which sum?`,
      conventions: [SIMPLE, 'Compare the rupees of the due date. On that day buying and selling rates are taken as equal. Round to the nearest rupee.'],
      hints: ['Would the option be used at this rate?', 'Do not forget the premium and its interest.'],
      working: [
        { title: 'Forward contract', text: `${plain(n)} × ${dec(fwd)} = ${inr(f)}` },
        { title: 'Option', text: `${x.used ? 'Used' : 'Not used'}: ${plain(n)} × ${dec(x.used ? strike : end)} ${sells ? '−' : '+'} ${plain(n)} × ${dec(premium)} × ${dec(grown(r, m), 4)} = ${inr(o)}` },
        { title: 'Money market', text: inr(mm) },
      ],
      explanation: `The firm ${sells ? 'receives' : 'pays'}, so the ${sells ? 'largest' : 'smallest'} sum is best. Today nobody knows the rate of that day. Only the first two ways bring a known sum, while the option brings a limit and a chance.`,
      correct: say(first),
      errors: [
        err(want === 'Option' ? say(second) : naive === say(first) ? say(second) : naive, want === 'Option' ? 'Did not work the option out for this rate.' : 'Left the premium out.', want === 'Option' ? 'At this rate the option does better, even with its premium.' : `The premium with interest comes to ${inr(near(x.premium))}.`, true),
        ...rest.map((w) => err(say(w), 'Chose a cover that is not the best one.', `The best one comes to ${inr(first[1])}.`)),
        err(naive, 'Left the premium out.', `The premium with interest comes to ${inr(near(x.premium))}.`),
      ],
    };
  }, 60),
  check(q) {
    const t = q.prompt.text;
    const sells = t.includes('put option') || t.includes('A put');
    const [n, f, mm, k, p, s, r] = [fcAfter(q, sells ? 'will get' : 'must pay'), grab(q, /would fix ₹ ([\d.]+\d) per/), grab(q, /market would fix ₹ ([\d,]+\d)/), grab(q, /option at ₹ ([\d,]+) per/), grab(q, /premium of ₹ ([\d.]+\d)/), grab(q, /dollar is worth ₹ ([\d.]+\d) on/), percents(q)[0] as number];
    const m = monthsOf(q, /in (\w+) months\. The forward/);
    const cost = (n * p * (1200 + r * m)) / 1200;
    const all: [string, number][] = [['Forward contract', near(n * f)], ['Money market', mm], ['Option', near(sells ? n * Math.max(k, s) - cost : n * Math.min(k, s) + cost)]];
    const best = all.reduce((a, b) => ((sells ? b[1] > a[1] : b[1] < a[1]) ? b : a));
    return `${best[0]}: ${inr(best[1])}`;
  },
});

export const coverTemplates: Template[] = [forwardSum, hindsight, payable, receivable, whichCover, optionSum, beats, threeWays].map((t) => twoMarks(t as Template));
