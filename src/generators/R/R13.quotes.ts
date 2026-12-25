/** R13 figure templates on quotations: turning a quotation round, the side of the customer, margins, spreads, premium and discount (c3 to c6). */
import { getsFor, paysFor, premiumOfQuoted, premiumPct, spreadPct, turned, withMargin, type Quote } from '@/engine/markets/quotations';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { OptionFormat } from '../shared/objective';
import {
  EUR, GBP, JPY, PERCENT, RATE4, RUPEES, SAYS, SGD, USD, at, banks, computedTextTemplate, drawQuote, err, evenly, fc, figureTemplate, fineTemplate, grab, inRupees, inr, keyed, p2, patiently, percents, pickAmount, pickBank, pickCcy, pickTrader, plain,
  quoteOf, quoteText, r2, r4, rs4, twoMarks, whole, type Ccy,
} from './R13.shared';

const near = (x: number) => roundTo(x, 0);
const PCT3: OptionFormat = { dp: 3, text: (n) => `${toDecimals(n, 3)}%`, roundingNote: 'Rates in the options are rounded to three decimal places.' };
/** 'bid 1.0823, ask 1.0870' */
const pairText = (q: Quote): string => `bid ${r4(q.bid)}, ask ${r4(q.ask)}`;

// ---------------------------------------------------------------- c3

const HOMES = [
  { city: 'Mumbai', cur: '₹' }, { city: 'New York', cur: 'US $' }, { city: 'Singapore', cur: 'S $' }, { city: 'London', cur: '£' }, { city: 'Paris', cur: '€' },
] as const;
const kind = computedTextTemplate({
  id: 'R13.direct-or-indirect',
  conceptId: 'c3',
  difficulty: 'easy',
  build: patiently((rng) => {
    const [a, b] = rng.shuffle(HOMES).slice(0, 2) as [(typeof HOMES)[number], (typeof HOMES)[number]];
    const seen = rng.pick([a, b]);
    const rate = { '₹': 1, 'US $': 92, 'S $': 71, '£': 121, '€': 105 };
    const mid = rate[b.cur] / rate[a.cur];
    if (mid < 0.2) return null;
    const x = roundTo(mid * (rng.int(970, 1030) / 1000), 4);
    const direct = seen.cur === a.cur;
    const text = (d: boolean, right: boolean) => `${d ? 'A direct' : 'An indirect'} quotation: ${right === d ? 'home' : 'foreign'} currency for one unit of ${right === d ? 'foreign' : 'home'} money`;
    return {
      text: `A screen shows ${a.cur} per ${b.cur}: ${r4(x)}. What kind of quotation is this for a dealer in ${seen.city}, where the home currency is ${seen.cur}?`,
      conventions: [`The quotation gives units of ${a.cur} for one unit of ${b.cur}.`],
      hints: ['Of which currency is one unit priced?'],
      working: [{ title: 'What is priced', text: `One unit of ${b.cur}. This is ${direct ? 'foreign' : 'home'} money in ${seen.city}.` }],
      explanation: `In ${seen.city} the quotation is ${direct ? 'direct' : 'indirect'}. In ${(seen === a ? b : a).city} the same quotation is ${direct ? 'indirect' : 'direct'}.`,
      correct: text(direct, true),
      errors: [
        err(text(!direct, true), 'Took the two kinds for each other.', `${b.cur} is ${direct ? 'foreign' : 'home'} money in ${seen.city}.`, true),
        err(text(direct, false), 'Turned the meaning of the word round.', 'Direct means home currency for a unit of foreign money.'),
        err(text(!direct, false), 'Read the quotation the wrong way round.', `It gives ${a.cur} for one unit of ${b.cur}.`),
      ],
    };
  }),
  check(q) {
    const m = /shows (.+) per (.+): [\d.]+\..*home currency is (.+)\?/.exec(q.prompt.text) as RegExpExecArray;
    return m[3] === m[1] ? 'A direct quotation: home currency for one unit of foreign money' : 'An indirect quotation: foreign currency for one unit of home money';
  },
});

const turning = computedTextTemplate({
  id: 'R13.quotation-turned-round',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const c = rng.pick([USD, EUR, GBP, SGD]);
    const q = drawQuote(rng, c, [0.2, 0.5]);
    const t = turned(q, 100);
    const [bid, ask] = [roundTo(t.bid, 4), roundTo(t.ask, 4)];
    const width = q.ask - q.bid;
    return {
      text: `A bank quotes ${inRupees(c, q)}. What is its quotation in ${c.sign} per ₹ 100?`,
      conventions: [SAYS(c), 'Round both rates to four decimal places.'],
      hints: ['Divide 100 by each of the two rates.', 'The bid must be the smaller figure.'],
      working: [
        { title: 'Bid for ₹ 100', text: `The bank takes rupees and gives ${c.many}. It sells them at its ask: 100 ÷ ${r4(q.ask)} = ${r4(bid)}` },
        { title: 'Ask for ₹ 100', text: `The bank gives rupees and takes ${c.many}. It buys them at its bid: 100 ÷ ${r4(q.bid)} = ${r4(ask)}` },
      ],
      explanation: `${c.sign} per ₹ 100: ${pairText({ bid, ask })}. The old ask gives the new bid, so the bank keeps its spread.`,
      correct: pairText({ bid, ask }),
      errors: [
        err(pairText({ bid: ask, ask: bid }), 'Left each rate on its old side.', 'A bid above the ask would let everybody earn from the bank.', true),
        err(pairText({ bid, ask: bid + width }), 'Turned one rate round and added the old spread.', 'The spread in rupees is no spread in the other currency.'),
        err(pairText({ bid: q.bid / 100, ask: q.ask / 100 }), 'Divided the rates by 100.', 'This gives hundreds of rupees, and not foreign money.'),
      ],
    };
  },
  check: (q) => { const x = quoteOf(q); return `bid ${r4(100 / x.ask)}, ask ${r4(100 / x.bid)}`; },
});

// ---------------------------------------------------------------- c4

const oneDeal = fineTemplate({
  id: 'R13.rupees-of-one-deal',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  apart: 100,
  build(rng) {
    const [t, c, sells] = [pickTrader(rng), pickCcy(rng), rng.bool()];
    const [q, n] = [drawQuote(rng, c), pickAmount(rng)];
    const [right, wrong] = sells ? [q.bid, q.ask] : [q.ask, q.bid];
    return {
      text: sells
        ? `${t.firm} has sold ${t.sells} abroad and receives ${fc(c, n)}. Its bank quotes ${inRupees(c, q)}. How many rupees does the firm get?`
        : `${t.firm} has bought ${t.buys} abroad and must pay ${fc(c, n)}. Its bank quotes ${inRupees(c, q)}. How many rupees does the firm need?`,
      conventions: [SAYS(c), 'There are no other charges.'],
      hints: ['The bank buys low and sells high. What does the bank do here?'],
      working: [
        { title: 'Side of the bank', text: sells ? `The bank buys ${c.many}, so its bid counts: ${rs4(right)}` : `The bank sells ${c.many}, so its ask counts: ${rs4(right)}` },
        { title: 'Rupees', text: `${plain(n)} × ${r4(right)} = ${inr(n * right)}` },
      ],
      explanation: `${sells ? 'Whoever sells foreign money gets the lower rate' : 'Whoever buys foreign money pays the higher rate'}. The gap to the other side, ${inr(n * (q.ask - q.bid))}, is what the bank would earn if another customer dealt the other way round.`,
      answer: n * right,
      errors: keyed(rng, [
        err(n * wrong, `Took the ${sells ? 'ask' : 'bid'}.`, `This is the rate for customers who ${sells ? 'buy' : 'sell'} ${c.many}.`),
        err((n * (q.bid + q.ask)) / 2, 'Took the average of both rates.', 'No customer deals at the middle rate.'),
        err(n * (right + (sells ? -1 : 1) * (q.ask - q.bid)), 'Added a second spread to the disadvantage of the firm.', 'The spread is already in the two rates.'),
        err(n * (wrong + (sells ? 1 : -1) * (q.ask - q.bid)), 'Moved the wrong rate by one more spread.', 'The spread is already in the two rates.'),
      ], 1),
    };
  },
  check(q) {
    const [x, n] = [quoteOf(q), grab(q, /(?:receives|must pay) (?:US \$|A \$|S \$|€|£|CHF) ([\d,]+\d)/)];
    return near(n * (q.prompt.text.includes('receives') ? x.bid : x.ask));
  },
});

const net = fineTemplate({
  id: 'R13.receipt-and-payment-in-two-currencies',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  apart: 400,
  build: patiently((rng) => {
    const t = pickTrader(rng);
    const [a, b] = rng.shuffle([USD, EUR, GBP, SGD]).slice(0, 2) as [Ccy, Ccy];
    const [qa, qb] = [drawQuote(rng, a), drawQuote(rng, b)];
    const [n, m] = [pickAmount(rng, 150, 480), pickAmount(rng, 40, 240)];
    const [gets, pays] = [getsFor(n, qa), paysFor(m, qb)];
    if (gets < pays * 1.25 || gets > pays * 5 || !whole(gets, pays)) return null;
    return {
      text: `${t.firm} receives ${fc(a, n)} for ${t.sells} and must pay ${fc(b, m)} for ${t.buys} on the same day. Its bank quotes ${inRupees(a, qa)}, and ${inRupees(b, qb)}. How many rupees are left?`,
      conventions: [`The quotations give the rupees for one ${a.one} and for one ${b.one}. Bid and ask are the rates of the bank.`, 'There are no other charges.'],
      hints: ['One currency is sold to the bank, the other is bought from it.'],
      working: [
        { title: `${a.sign} sold at the bid`, text: `${plain(n)} × ${r4(qa.bid)} = ${inr(gets)}` },
        { title: `${b.sign} bought at the ask`, text: `${plain(m)} × ${r4(qb.ask)} = ${inr(pays)}` },
        { title: 'Left', text: `${inr(gets)} − ${inr(pays)} = ${inr(gets - pays)}` },
      ],
      explanation: 'In both deals the customer has the less favourable side: the low rate when selling, the high rate when buying.',
      answer: gets - pays,
      errors: keyed(rng, [
        err(n * qa.ask - m * qb.bid, 'Exchanged the sides in both deals.', 'The firm sells one currency and buys the other. The bank gives its bid and takes its ask.'),
        err(n * qa.bid - m * qb.bid, 'Took the bid for the payment too.', `The bank sells ${b.many}, so its ask counts.`),
        err(n * qa.ask - m * qb.ask, 'Took the ask for the receipt too.', `The bank buys ${a.many}, so its bid counts.`),
        err(n * (2 * qa.bid - qa.ask) - pays, 'Took one more spread off the receipt.', 'The bid is the lower rate already.'),
        err(gets - m * (2 * qb.ask - qb.bid), 'Added one more spread to the payment.', 'The ask is the higher rate already.'),
      ], 3),
    };
  }),
  check(q) {
    const [a, b] = [quoteOf(q), quoteOf(q, 1)];
    return near(grab(q, /receives \D+([\d,]+\d) for/) * a.bid) - near(grab(q, /must pay \D+([\d,]+\d) for/) * b.ask);
  },
});

const best = computedTextTemplate({
  id: 'R13.best-of-three-banks',
  conceptId: 'c4',
  difficulty: 'medium',
  build: patiently((rng) => {
    const [t, c, sells] = [pickTrader(rng), pickCcy(rng), rng.bool()];
    const names = banks(rng, 3);
    const first = drawQuote(rng, c, [0.2, 0.3]);
    const qs = names.map(() => { const s = rng.int(-60, 60) / 400; return { bid: roundTo(first.bid + s, 4), ask: roundTo(first.ask + s + rng.int(0, 60) / 400, 4) }; });
    const n = pickAmount(rng);
    const fees = [0, rng.int(5, 25) * 100, rng.int(5, 25) * 100];
    const nets = qs.map((q, i) => (sells ? n * q.bid - at(fees, i) : n * q.ask + at(fees, i)));
    const order = [0, 1, 2].sort((x, y) => (sells ? at(nets, y) - at(nets, x) : at(nets, x) - at(nets, y)));
    const other = [0, 1, 2].sort((x, y) => (sells ? at(qs, y).ask - at(qs, x).ask : at(qs, x).bid - at(qs, y).bid));
    if (Math.abs(at(nets, at(order, 0)) - at(nets, at(order, 1))) < 400 || at(order, 0) === at(other, 0)) return null;
    const say = (i: number) => `${at(names, i)}: ${inr(at(nets, i))} in all`;
    const w = at(order, 0);
    return {
      text: `${t.firm} ${sells ? `sells ${fc(c, n)}, received for ${t.sells}` : `buys ${fc(c, n)} to pay for ${t.buys}`}. Three banks quote:\n${names.map((b, i) => `- ${b}: ${inRupees(c, at(qs, i))}; charge ${at(fees, i) === 0 ? 'nil' : inr(at(fees, i))}`).join('\n')}\nWhich bank is the best one, and what does the firm ${sells ? 'receive' : 'pay'} there?`,
      conventions: [SAYS(c), 'The charge is in rupees for the whole deal.'],
      hints: [`Which side of the quotation counts for a customer who ${sells ? 'sells' : 'buys'}?`],
      working: names.map((b, i) => ({ title: b, text: `${plain(n)} × ${r4(sells ? at(qs, i).bid : at(qs, i).ask)} ${sells ? '−' : '+'} ${plain(at(fees, i))} = ${inr(at(nets, i))}` })),
      explanation: `${at(names, w)} is best. Only the ${sells ? 'bid' : 'ask'} and the charge count here. A good rate on the other side is of no use to this firm.`,
      correct: say(w),
      errors: [
        err(say(at(other, 0)), `Chose the bank with the best ${sells ? 'ask' : 'bid'}.`, `The firm ${sells ? 'sells' : 'buys'}, so the ${sells ? 'bid' : 'ask'} counts.`, true),
        err(say([0, 1, 2].find((i) => i !== w && i !== at(other, 0)) as number), 'Did not work out all three.', `${at(names, w)} leaves the firm better off.`),
        err(`${at(names, at(other, 0))}: ${inr(sells ? n * at(qs, at(other, 0)).ask - at(fees, at(other, 0)) : n * at(qs, at(other, 0)).bid + at(fees, at(other, 0)))} in all`, `Reckoned with the ${sells ? 'ask' : 'bid'}.`, `This rate is for customers who ${sells ? 'buy' : 'sell'} ${c.many}.`),
      ],
    };
  }, 60),
  check(q) {
    const sells = / sells /.test(q.prompt.text);
    const n = grab(q, /(?:sells|buys) \D+([\d,]+\d)/);
    const rows = [...q.prompt.text.matchAll(/- (.+?): .*bid ([\d.]+), ask ([\d.]+); charge (nil|₹ [\d,]+)/g)].map((m) => {
      const fee = m[4] === 'nil' ? 0 : Number((m[4] as string).replace(/[₹,\s]/g, ''));
      return { b: m[1] as string, v: near(sells ? n * Number(m[2]) - fee : n * Number(m[3]) + fee) };
    });
    const w = rows.reduce((x, y) => ((sells ? y.v > x.v : y.v < x.v) ? y : x));
    return `${w.b}: ${inr(w.v)} in all`;
  },
});

const margin = fineTemplate({
  id: 'R13.rate-with-the-margin-of-the-bank',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RATE4('unit'),
  apart: 0.004,
  build(rng) {
    const [t, c, sells] = [pickTrader(rng), pickCcy(rng), rng.bool()];
    const q = drawQuote(rng, c, [0.02, 0.06]);
    const m = rng.pick([0.1, 0.12, 0.15, 0.2, 0.25, 0.3]);
    const w = withMargin(q, m);
    const answer = sells ? w.bid : w.ask;
    return {
      format: RATE4(c.sign),
      text: `In the market among banks stands ${inRupees(c, q)}. ${pickBank(rng)} takes a margin of ${m}% on the market rate when it deals with customers. ${t.firm} wants to ${sells ? `sell ${c.many} that it has earned with ${t.sells}` : `buy ${c.many} to pay for ${t.buys}`}. Which rate does the bank quote to the firm?`,
      conventions: [`The market quotation gives the rupees for one ${c.one}. Bid and ask are the rates at which banks buy and sell among themselves.`, 'The bank can deal in the market at these rates. Round to four decimal places.'],
      hints: ['At which rate can the bank pass the currency on, or get it?', 'The margin works in favour of the bank.'],
      working: [
        { title: 'Market rate for the bank', text: sells ? `The bank will sell on at the market bid: ${rs4(q.bid)}` : `The bank must buy at the market ask: ${rs4(q.ask)}` },
        { title: 'Margin', text: `${r4(sells ? q.bid : q.ask)} × (1 ${sells ? '−' : '+'} ${roundTo(m / 100, 4)}) = ${r4(answer)}` },
      ],
      explanation: `The bank itself is a customer of the market: it gets the low rate when it passes ${c.many} on and pays the high one when it needs them. Its margin comes on top of this.`,
      answer,
      errors: keyed(rng, [
        err(sells ? w.ask : w.bid, `Quoted the rate for customers who ${sells ? 'buy' : 'sell'}.`, `This firm ${sells ? 'sells' : 'buys'} ${c.many}.`),
        err(sells ? q.bid * (1 + m / 100) : q.ask * (1 - m / 100), 'Put the margin on the wrong side.', 'The bank would lose the margin instead of earning it.'),
        err(sells ? q.ask * (1 - m / 100) : q.bid * (1 + m / 100), `Started from the market ${sells ? 'ask' : 'bid'}.`, `The bank ${sells ? 'passes the currency on at the market bid' : 'has to pay the market ask'}.`),
        err(sells ? q.bid : q.ask, 'Left the margin out.', 'This is the rate among banks.'),
      ], 2),
    };
  },
  check(q) {
    const [x, m] = [quoteOf(q), at(percents(q), 0) / 100];
    return / wants to sell /.test(q.prompt.text) ? x.bid - x.bid * m : x.ask + x.ask * m;
  },
});

// ---------------------------------------------------------------- c5

const spread = figureTemplate({
  id: 'R13.spread-in-per-cent',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PCT3,
  build(rng) {
    const c = rng.pick([USD, EUR, GBP, SGD, JPY]);
    const q = drawQuote(rng, c, [0.15, 0.6]);
    const width = q.ask - q.bid;
    const answer = spreadPct(q);
    return {
      text: `${pickBank(rng)} quotes ${inRupees(c, q)}. How wide is the spread in per cent of the ask?`,
      conventions: [SAYS(c), 'Round to three decimal places.'],
      hints: ['Spread in rupees first. Then relate it to the rate at which the bank sells.'],
      working: [
        { title: 'Spread', text: `${r4(q.ask)} − ${r4(q.bid)} = ₹ ${r4(width)}` },
        { title: 'In per cent', text: `${r4(width)} ÷ ${r4(q.ask)} = ${PCT3.text(answer)}` },
      ],
      explanation: `Whoever buys ${c.many} and sells them back at once at this quotation loses ${PCT3.text(answer)} of the money.`,
      answer,
      errors: keyed(rng, [
        err(width, 'Took the rupees of the spread for per cent.', `₹ ${r4(width)} belongs to ${c.per === 1 ? `one ${c.one}` : `${c.per} ${c.many}`}, which cost ${rs4(q.ask)}.`),
        err(answer / 2, 'Took half of the spread.', 'Half of it is the way from the middle rate to one side.'),
        err(answer * 2, 'Counted the spread twice.', 'There is one gap between the two rates.'),
        err(answer / 10, 'Slipped by one decimal place.', 'Multiply by 100 to get per cent.'),
      ], 3),
    };
  },
  check: (q) => { const x = quoteOf(q); return 100 - (x.bid / x.ask) * 100; },
});

const lost = fineTemplate({
  id: 'R13.money-changed-there-and-back',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  apart: 60,
  build: patiently((rng) => {
    const [who, c] = [rng.pick(['Anvita', 'Farhan', 'Gurleen', 'Lobsang', 'Meher', 'Nikhil', 'Rehan', 'Sanjana']), pickCcy(rng)];
    const q = drawQuote(rng, c, [1.5, 3]);
    const n = rng.int(12, 40) * 100;
    const back = (n * rng.pick([20, 25, 30, 40])) / 100;
    const fee = rng.pick([100, 150, 200, 250]);
    const shift = rng.pick([-1, 1]) * rng.int(2, 9) * 0.25;
    const later = { bid: q.bid + shift, ask: q.ask + shift };
    const got = back * later.bid - fee;
    const cost = n * q.ask + fee;
    const answer = cost - got;
    if (!whole(cost, got)) return null;
    return {
      text: `Before a journey, ${who} buys ${fc(c, n)} in notes. The bank’s quotation for notes is ${inRupees(c, q)}. After the journey, ${fc(c, back)} is left and is sold back when the quotation is ${inRupees(c, later)}. The bank charges ${inr(fee)} for each deal. How many rupees did the journey cost, as far as foreign money is concerned?`,
      conventions: [SAYS(c)],
      hints: ['Two deals, two sides, two charges.'],
      working: [
        { title: 'Notes bought', text: `${plain(n)} × ${r4(q.ask)} + ${inr(fee)} = ${inr(cost)}` },
        { title: 'Notes sold back', text: `${plain(back)} × ${r4(later.bid)} − ${inr(fee)} = ${inr(got)}` },
        { title: 'Cost', text: `${inr(cost)} − ${inr(got)} = ${inr(answer)}` },
      ],
      explanation: `The notes were bought at the ask and sold at the bid. For notes the spread is wide, as the bank has to store them, and those that lie in its safe earn nothing.`,
      answer,
      errors: keyed(rng, [
        err(n * q.ask - back * later.ask + 2 * fee, 'Sold the rest at the ask.', 'The bank buys the notes back at its bid.'),
        err(cost, 'Left out the notes that were sold back.', `They brought ${inr(got)}.`),
        err(cost - back * q.bid + fee, 'Sold the rest at the bid of the first day.', 'The quotation has moved since.'),
        err((n - back) * q.ask + 2 * fee, 'Valued the rest at the first ask.', 'They were sold on another day and on the other side.'),
        err(cost - back * later.bid, 'Left out the second charge.', 'Each deal costs the charge.'),
        err(n * q.bid - back * later.bid + 2 * fee, 'Bought at the bid.', 'The bank sells at its ask.'),
        err(n * q.ask - back * later.bid, 'Left out the charges.', 'Two deals mean two charges.'),
      ], 3),
    };
  }),
  check(q) {
    const [x, y, fee] = [quoteOf(q), quoteOf(q, 1), grab(q, /charges ₹ ([\d,]+\d)/)];
    return near(grab(q, /buys \D+([\d,]+\d) in notes/) * x.ask) - near(grab(q, /journey, \D+([\d,]+\d) is left/) * y.bid) + 2 * fee;
  },
});

// ---------------------------------------------------------------- c6

const premium = figureTemplate({
  id: 'R13.premium-in-per-cent-a-year',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const c = pickCcy(rng);
    const months = rng.pick([1, 2, 3, 4, 6, 9]);
    const spot = rng.int(c.mid[0] * 20, c.mid[1] * 20) / 20;
    const gap = Math.round((spot * rng.int(12, 62) * months) / 12 / 1000 / 0.05) * 0.05;
    const up = rng.bool(0.6);
    const forward = roundTo(spot + (up ? gap : -gap), 2);
    const answer = Math.abs(premiumPct(spot, forward, months));
    if (gap < 0.1) return null;
    const flat = (gap / spot) * 100;
    return {
      text: `One ${c.one} costs ₹ ${r2(spot)} for spot delivery and ₹ ${r2(forward)} for delivery in ${months === 1 ? 'one month' : `${months} months`}. At which ${up ? 'premium' : 'discount'} does the ${c.one} stand, in per cent **a year**?`,
      conventions: ['Relate the gap to the spot rate. Take a month as 1/12 of a year, without compounding.'],
      hints: ['First per cent for the period, then for a year.'],
      working: [
        { title: 'Gap', text: `${r2(Math.max(spot, forward))} − ${r2(Math.min(spot, forward))} = ₹ ${r2(gap)}` },
        { title: 'For the period', text: `${r2(gap)} ÷ ${r2(spot)} = ${p2(flat)}` },
        { title: 'For a year', text: `${r2(gap)} ÷ ${r2(spot)} × 12 ÷ ${months} = ${p2(answer)}` },
      ],
      explanation: `A later ${c.one} costs ${up ? 'more' : 'less'} than one for spot delivery, so the ${c.one} is at a ${up ? 'premium' : 'discount'} and the rupee at a ${up ? 'discount' : 'premium'}.`,
      answer,
      errors: keyed(rng, [
        err(flat, 'Gave the figure for the period.', `The gap belongs to ${months === 1 ? 'one month' : `${months} months`}, and not to a year.`),
        err(gap * (12 / months), 'Read rupees as per cent.', `Divide the gap by the spot rate of ₹ ${r2(spot)}.`),
        err((flat * months) / 12, 'Turned the fraction of the year round.', `A year holds ${Number(r2(12 / months))} periods of this length.`),
        err(flat * months, `Multiplied by ${months}.`, 'Multiply by 12 and divide by the months.'),
        err(flat * 12, 'Multiplied by 12 only.', `The gap is for ${months} months, and not for one.`),
      ], 3),
    };
  }),
  check(q) {
    const m = /costs ₹ ([\d.]+) for spot delivery and ₹ ([\d.]+) for delivery in (one|\d+) month/.exec(q.prompt.text) as RegExpExecArray;
    const n = m[3] === 'one' ? 1 : Number(m[3]);
    return (Math.abs(Number(m[2]) / Number(m[1]) - 1) * 1200) / n;
  },
});

const WHICH: OptionFormat = PERCENT;
const quoted = figureTemplate({
  id: 'R13.discount-of-the-rupee',
  conceptId: 'c6',
  difficulty: 'complex',
  format: WHICH,
  build: patiently((rng) => {
    const c = pickCcy(rng);
    const months = rng.pick([1, 2, 3, 4]);
    const spot = rng.int(c.mid[0] * 20, c.mid[1] * 20) / 20;
    const forward = roundTo(spot * (1 + (rng.int(90, 200) / 1000) * (months / 12)), 2);
    const answer = Math.abs(premiumOfQuoted(spot, forward, months));
    const other = premiumPct(spot, forward, months);
    const flat = (1 - spot / forward) * 100;
    if (other - answer < 0.06) return null;
    return {
      text: `In a year of very high interest in India, one ${c.one} costs ₹ ${r2(spot)} spot and ₹ ${r2(forward)} for delivery in ${months === 1 ? 'one month' : `${months} months`}. An investor abroad thinks in ${c.many} per rupee. At which discount does **the rupee** stand for this investor, in per cent a year?`,
      conventions: [`Both rates give the rupees for one ${c.one}. The discount is related to the spot price of a rupee in ${c.many}. Take a month as 1/12 of a year, without compounding.`, 'Round to two decimal places.'],
      hints: ['What does a rupee cost in the other currency, spot and forward?', '1 ÷ forward, compared with 1 ÷ spot.'],
      working: [
        { title: 'Price of a rupee', text: `1 ÷ ${r2(spot)} spot, and 1 ÷ ${r2(forward)} forward` },
        { title: 'Change', text: `${r2(spot)} ÷ ${r2(forward)} − 1 = −${p2(flat)} in ${months === 1 ? 'one month' : `${months} months`}` },
        { title: 'For a year', text: `(${r2(forward)} − ${r2(spot)}) ÷ ${r2(forward)} × 12 ÷ ${months} = ${p2(answer)}` },
      ],
      explanation: `Seen from the rupee, the gap is divided by the **forward** rate. The premium of the ${c.one}, ${p2(other)}, is a little larger, as it is divided by the spot rate.`,
      answer,
      errors: keyed(rng, [
        err(other, `Gave the premium of the ${c.one}.`, 'The question asks for the rupee. Its price is the turned rate.'),
        err(flat, 'Gave the figure for the period.', 'The question asks for per cent a year.'),
        err((flat * months) / 12, 'Turned the fraction of the year round.', `Multiply by 12 ÷ ${months}.`),
        err((forward - spot) * (12 / months), 'Read rupees as per cent.', 'Divide the gap by a rate.'),
      ], 2),
    };
  }, 40),
  check(q) {
    const m = /costs ₹ ([\d.]+) spot and ₹ ([\d.]+) for delivery in (one|\d+) month/.exec(q.prompt.text) as RegExpExecArray;
    return ((1 - Number(m[1]) / Number(m[2])) * 1200) / (m[3] === 'one' ? 1 : Number(m[3]));
  },
});

const cheapest = computedTextTemplate({
  id: 'R13.highest-premium-of-three-dates',
  conceptId: 'c6',
  difficulty: 'medium',
  build: evenly((rng, last) => {
    const c = pickCcy(rng);
    const spot = rng.int(c.mid[0] * 20, c.mid[1] * 20) / 20;
    const months = rng.pick([[1, 3, 6], [2, 3, 6], [1, 2, 4], [2, 4, 9], [3, 6, 9]] as const);
    const f = months.map((m) => roundTo(spot * (1 + (rng.int(8, 60) / 1000) * (m / 12)), 2));
    const rates = f.map((x, i) => premiumPct(spot, x, at(months, i)));
    const w = [0, 1, 2].sort((x, y) => at(rates, y) - at(rates, x));
    if (at(rates, at(w, 0)) - at(rates, at(w, 1)) < 0.25 || at(f, 2) <= at(f, 1) || at(f, 1) <= at(f, 0) || (at(w, 0) === 2) !== last) return null;
    const flat = f.map((x) => (x / spot - 1) * 100);
    const say = (i: number, v: number) => `${at(months, i) === 1 ? '1 month' : `${at(months, i)} months`}: ${p2(v)} a year`;
    const [top, second] = [at(w, 0), last ? at(w, 1) : 2];
    const third = 3 - top - second;
    return {
      text: `One ${c.one} costs ₹ ${r2(spot)} spot. Forward rates are ${months.map((m, i) => `₹ ${r2(at(f, i))} for ${m === 1 ? '1 month' : `${m} months`}`).join(', ')}. For which period is the forward premium highest, reckoned for a year?`,
      conventions: ['Relate the premium to the spot rate. Take a month as 1/12 of a year, without compounding. Round to two decimal places.'],
      hints: ['Points for different periods can only be compared after they are turned into a yearly rate.'],
      working: months.map((m, i) => ({ title: m === 1 ? '1 month' : `${m} months`, text: `${r2(at(f, i) - spot)} ÷ ${r2(spot)} × 12 ÷ ${m} = ${p2(at(rates, i))}` })),
      explanation: `The premium for ${at(months, top) === 1 ? '1 month' : `${at(months, top)} months`} is the highest. ${last ? 'Here the longest period has the highest yearly rate as well as the most points.' : `The longest period has the most points, ${p2(at(flat, 2))} of the spot rate, but it also takes the longest.`}`,
      correct: say(top, at(rates, top)),
      errors: [
        err(say(second, at(rates, second)), last ? 'Did not compare all three periods.' : 'Went by the number of points.', `A year of the best period brings ${p2(at(rates, top))}.`, true),
        err(say(third, at(rates, third)), 'Did not compare all three periods.', `A year of the best period brings ${p2(at(rates, top))}.`),
        err(say(top, at(flat, top)), 'Did not turn the premium into a yearly rate.', `${p2(at(flat, top))} is earned in ${at(months, top) === 1 ? '1 month' : `${at(months, top)} months`}.`),
      ],
    };
  }),
  check(q) {
    const spot = grab(q, /costs ₹ ([\d.]+) spot/);
    const xs = [...q.prompt.text.matchAll(/₹ ([\d.]+) for (\d+) (months?)/g)].map((m) => ({ t: `${m[2]} ${m[3]}`, v: ((Number(m[1]) - spot) / spot) * (1200 / Number(m[2])) }));
    const w = xs.reduce((a, b) => (b.v > a.v ? b : a));
    return `${w.t}: ${p2(w.v)} a year`;
  },
});

/** What a sum in a third currency costs when each bank quotes its own way. */
const mixed = computedTextTemplate({
  id: 'R13.two-banks-two-ways-to-quote',
  conceptId: 'c3',
  difficulty: 'complex',
  build: evenly((rng, first) => {
    const [t, c, sells] = [pickTrader(rng), rng.pick([USD, EUR, GBP]), rng.bool()];
    const [a, b] = banks(rng, 2) as [string, string];
    const qa = drawQuote(rng, c, [0.2, 0.35]);
    const shift = rng.int(-90, 90) / 400;
    const t4 = turned({ bid: qa.bid + shift, ask: qa.ask + shift }, 100);
    const qb = { bid: roundTo(t4.bid, 4), ask: roundTo(t4.ask, 4) };
    const n = pickAmount(rng, 100, 480);
    const [va, vb] = sells ? [n * qa.bid, (n / qb.ask) * 100] : [n * qa.ask, (n / qb.bid) * 100];
    const slip = sells ? (n / qb.bid) * 100 : (n / qb.ask) * 100;
    const wins = sells ? va > vb : va < vb;
    if (Math.abs(va - vb) < 2500 || wins !== first) return null;
    const say = (name: string, d: number) => `${name}, by about ₹ ${plain(roundTo(Math.abs(d), -2))}`;
    const [w, l] = wins ? [a, b] : [b, a];
    // The difference of the printed rupees must lead to the same hundred as the exact one.
    if (roundTo(Math.abs(roundTo(va, 0) - roundTo(vb, 0)), -2) !== roundTo(Math.abs(va - vb), -2)) return null;
    if (roundTo(Math.abs(va - vb), -2) === roundTo(Math.abs(va - slip), -2)) return null;
    return {
      text: `${t.firm} wants to ${sells ? 'sell' : 'buy'} ${fc(c, n)}. ${a} quotes ${inRupees(c, qa)}. ${b} quotes the other way round: ${quoteText(c.sign, '₹ 100', qb)}. Which bank is better for the firm, and by how much?`,
      conventions: [`The first quotation gives rupees for one ${c.one}, the second gives ${c.many} for 100 rupees. Bid and ask are the rates of the bank that quotes.`, 'Amounts in the options are rounded to the nearest hundred rupees.'],
      hints: [`For ${b}, the rupee is the base currency. Does ${b} buy or sell rupees here?`],
      working: [
        { title: a, text: `${plain(n)} × ${r4(sells ? qa.bid : qa.ask)} = ${inr(va)}` },
        { title: b, text: `The firm ${sells ? 'gets rupees, so the bank sells them at its ask' : 'gives rupees, so the bank buys them at its bid'}: ${plain(n)} ÷ ${r4(sells ? qb.ask : qb.bid)} × 100 = ${inr(vb)}` },
        { title: 'Difference', text: `${inr(Math.max(va, vb))} − ${inr(Math.min(va, vb))} = ${inr(Math.abs(roundTo(va, 0) - roundTo(vb, 0)))}` },
      ],
      explanation: `${w} is better. When the rupee is the base currency, the side changes: a customer who ${sells ? 'sells' : 'buys'} ${c.many} ${sells ? 'buys' : 'sells'} rupees.`,
      correct: say(w, va - vb),
      errors: [
        err(say(l, va - vb), 'Compared the right figures, but drew the wrong conclusion.', `The firm ${sells ? 'wants many rupees for its money' : 'wants to pay few rupees'}.`, true),
        err(say((sells ? va > slip : va < slip) ? a : b, va - slip), `Took the wrong side of the quotation of ${b}.`, `${b} ${sells ? 'sells' : 'buys'} rupees here, and this happens at its ${sells ? 'ask' : 'bid'}.`),
        err(say((sells ? va > slip : va < slip) ? b : a, va - slip), `Took the wrong side of the quotation of ${b} and drew the wrong conclusion.`, `${b} ${sells ? 'sells' : 'buys'} rupees here, and this happens at its ${sells ? 'ask' : 'bid'}.`),
      ],
    };
  }),
  check(q) {
    const m = /to (sell|buy) \D+([\d,]+\d)\. (.+?) quotes .*?bid ([\d.]+), ask ([\d.]+)\. (.+?) quotes the other way round: .*?bid ([\d.]+), ask ([\d.]+)\./.exec(q.prompt.text) as RegExpExecArray;
    const n = Number((m[2] as string).replace(/,/g, ''));
    const sells = m[1] === 'sell';
    const [va, vb] = sells ? [n * Number(m[4]), (100 * n) / Number(m[8])] : [n * Number(m[5]), (100 * n) / Number(m[7])];
    return `${(sells ? va > vb : va < vb) ? m[3] : m[6]}, by about ₹ ${plain(roundTo(Math.abs(va - vb), -2))}`;
  },
});

export const quoteTemplates: Template[] = [kind, turning, mixed, oneDeal, net, best, margin, spread, lost, premium, cheapest, quoted].map(twoMarks);
