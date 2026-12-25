/** R14 figure templates on cross rates: one rate through the dollar, by multiplying and by dividing, with both sides, and against a direct quotation (c1 to c3). */
import type { Quote } from '@/engine/markets/quotations';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  aOne, CHF, EUR, GBP, LEGS, RATE4, RUPEES, SGD, USD, computedTextTemplate, dollarsFor, drawQuote, err, evenly, fc, HALF_PER_CENT, fineTemplate, forADollar, grab, inRupees, inr, keyed, mid, pairText, patiently, perUnit, pickAmount, pickBank, pickTrader, plain,
  quoteOf, quoteText, r4, round4, rs4, throughDollar, twoMarks, whole,
} from './R14.shared';

const near = (x: number) => roundTo(x, 0);

// ---------------------------------------------------------------- c1

const single = fineTemplate({
  id: 'R14.one-rate-through-the-dollar',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RATE4('unit'),
  apart: HALF_PER_CENT,
  build(rng) {
    const times = rng.bool();
    const leg = times ? dollarsFor(rng) : { c: rng.pick([SGD, CHF]), q: { bid: 0, ask: 0 } };
    const a = rng.int(USD.mid[0] * 20, USD.mid[1] * 20) / 20;
    const b = times ? leg.q.bid : roundTo(leg.c === SGD ? rng.int(2540, 2660) / 2000 : rng.int(1580, 1760) / 2000, 4);
    const answer = times ? a * b : a / b;
    const other = times ? a / b : a * b;
    const shift = times ? a * (2 - b) : a * (2 - b);
    return {
      format: RATE4(leg.c.sign),
  apart: HALF_PER_CENT,
      text: times
        ? `One US dollar costs ${rs4(a)}, and one ${leg.c.one} costs US $ ${r4(b)}. What does one ${leg.c.one} cost in rupees?`
        : `One US dollar costs ${rs4(a)}. It also costs ${leg.c.sign} ${r4(b)}. What does one ${leg.c.one} cost in rupees?`,
      conventions: ['Take the rates as single rates, without bid and ask. Round to four decimal places.'],
      hints: [times ? `So many dollars for one ${leg.c.one}, and so many rupees for each of these dollars.` : `₹ ${r4(a)} and ${leg.c.sign} ${r4(b)} are worth the same: one US dollar.`],
      working: [{ title: 'Cross rate', text: `${r4(a)} ${times ? '×' : '÷'} ${r4(b)} = ${rs4(answer)}` }],
      explanation: times
        ? `The dollar is the base of one rate and the price in the other. It drops out by multiplying.`
        : `Both rates are prices of one US dollar. Rupees for a dollar, shared among the ${leg.c.many} for a dollar, give rupees for one ${leg.c.one}.`,
      answer,
      errors: keyed(rng, [
        err(other, times ? 'Divided the two rates.' : 'Multiplied the two rates.', times ? `One ${leg.c.one} is worth ${r4(b)} dollars, so its price is ${r4(b)} times the price of a dollar.` : `This would be right if the second rate gave US dollars for one ${leg.c.one}.`),
        err(shift, `Took ${r4(Math.abs(b - 1))} of the first rate ${b > 1 ? 'off' : 'on top'} instead of ${times ? 'multiplying' : 'dividing'}.`, times ? 'The second rate is a factor.' : 'Dividing by a rate is not the same as changing the price by its distance from one.'),
        err(a, 'Gave the price of the US dollar.', `The ${leg.c.one} is asked for.`),
        err(a / b / b, 'Used the second rate twice.', 'One step leads from the dollar to the other currency.'),
        err(times ? a * b * b : a * b * b, 'Used the second rate twice.', 'One step leads from the dollar to the other currency.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b] = [grab(q, /dollar costs ₹ ([\d.]+\d)/), grab(q, /costs (?:US \$|S \$|CHF) ([\d.]+\d)/)];
    return /also costs/.test(q.prompt.text) ? a / b : a * b;
  },
});

const chain = fineTemplate({
  id: 'R14.a-chain-of-three-rates',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RATE4('unit'),
  apart: HALF_PER_CENT,
  build(rng) {
    const a = rng.int(USD.mid[0] * 20, USD.mid[1] * 20) / 20;
    const over = rng.pick([GBP, EUR]);
    const last = rng.pick([SGD, CHF]);
    const b = over === GBP ? rng.int(2560, 2720) / 2000 : rng.int(2160, 2360) / 2000;
    const perUsd = last === SGD ? rng.int(1270, 1330) / 1000 : rng.int(790, 880) / 1000;
    const c = roundTo(b * perUsd, 3);
    const answer = (a * b) / c;
    return {
      format: RATE4(last.sign),
  apart: HALF_PER_CENT,
      text: `${pickBank(rng)} finds these rates: ₹ ${r4(a)} for one US dollar, US $ ${r4(b)} for one ${over.one}, and ${last.sign} ${r4(c)} for one ${over.one}. What does one ${last.one} cost in rupees?`,
      conventions: ['Take the rates as single rates, without bid and ask. Do not round between the steps. Round the result to four decimal places.'],
      hints: [`First find the rupees for one ${over.one}. Then ask how many ${last.many} are worth as much.`],
      working: [
        { title: `One ${over.one} in rupees`, text: `${r4(a)} × ${r4(b)} = ${rs4(a * b)}` },
        { title: `One ${last.one} in rupees`, text: `${r4(a * b)} ÷ ${r4(c)} = ${rs4(answer)}` },
      ],
      explanation: `The first two rates share the dollar, once as base and once as price: multiply. The result and the third rate both price the ${over.one}: divide.`,
      answer,
      errors: keyed(rng, [
        err((a * c) / b, `Mixed up the two prices of the ${over.one}.`, `Dollars for a ${over.one} multiply, ${last.many} for a ${over.one} divide.`),
        err(a / c, 'Left out the second rate.', `The third rate gives ${last.many} for one ${over.one}, and not for one dollar.`),
        err(a * b * c, 'Multiplied all three rates.', `One ${over.one} is worth ${r4(c)} ${last.many}. Its price has to be shared among them.`),
        err(a * b, 'Stopped after the first step.', `This is the price of one ${over.one}.`),
        err(a / b / c, 'Divided twice.', 'The dollar drops out by multiplying the first two rates.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b, c] = [grab(q, /₹ ([\d.]+\d) for one US/), grab(q, /, US \$ ([\d.]+\d) for/), grab(q, /and (?:S \$|CHF) ([\d.]+\d) for/)];
    return a / (c / b);
  },
});

const direct = computedTextTemplate({
  id: 'R14.direct-or-through-the-dollar',
  conceptId: 'c1',
  difficulty: 'medium',
  build: evenly((rng, viaDollar) => {
    const [t, rupees, leg, buys] = [pickTrader(rng), drawQuote(rng, USD, [0.05, 0.12]), dollarsFor(rng, [0.05, 0.12]), rng.bool()];
    const x = throughDollar(rupees, leg);
    const m = mid(x) * (1 + rng.int(-30, 30) / 10_000);
    const half = rng.int(3, 8) * 0.025;
    const d: Quote = { bid: roundTo(Math.round((m - half) * 80) / 80, 4), ask: roundTo(Math.round((m + half) * 80) / 80, 4) };
    const n = pickAmount(rng, 50, 400);
    const [one, two] = buys ? [d.ask, x.ask] : [d.bid, x.bid];
    const gain = buys ? n * (one - two) : n * (two - one);
    if (gain > 0 !== viaDollar || Math.abs(gain) < 5_000 || Math.abs((Math.abs(gain) % 1) - 0.5) < 0.02) return null;
    const [w, l] = viaDollar ? ['Through the dollar', 'Directly'] : ['Directly', 'Through the dollar'];
    const say = (way: string, v: number) => `${way}, better by ${inr(near(Math.abs(v)))}`;
    // The slip: the other side of the cross rate, or of the direct one.
    const slipped = buys ? n * (d.ask - x.bid) : n * (x.ask - d.bid);
    const second = buys ? n * (d.bid - x.bid) : n * (x.ask - d.ask);
    const opts = [slipped, second].map((v) => say(v > 0 ? 'Through the dollar' : 'Directly', v));
    if (new Set([say(w, gain), say(l, gain), ...opts]).size < 4 || [slipped, second].some((v) => Math.abs(Math.abs(v) - Math.abs(gain)) < 300)) return null;
    return {
      text: `${t.firm} ${buys ? `must pay ${fc(leg.c, n)} for ${t.buys}` : `has received ${fc(leg.c, n)} for ${t.sells}`}. Its bank quotes ${inRupees(leg.c, d)}. The firm can also go through the dollar: ${inRupees(USD, rupees)}, and ${quoteText('US $', leg.c.sign, leg.q)}. Which way is better, and by how much?`,
      conventions: [`The quotations give the rupees for one ${leg.c.one}, the rupees for one US dollar and ${LEGS(leg)}. Bid and ask are the rates of the bank.`, 'Do not round between the steps. Round the result to the nearest rupee.'],
      hints: [`The firm ${buys ? 'buys' : 'sells'} in every step. Which side of each quotation does it meet?`],
      working: [
        { title: 'Directly', text: `${plain(n)} × ${r4(one)} = ${inr(near(n * one))}` },
        { title: 'Through the dollar', text: `${plain(n)} × ${r4(buys ? leg.q.ask : leg.q.bid)} × ${r4(buys ? rupees.ask : rupees.bid)} = ${inr(near(n * two))}` },
      ],
      explanation: `${w} the firm ${buys ? 'pays less' : 'gets more'}. The way through the dollar costs two spreads, so it wins only if the direct rate is ${viaDollar ? 'out of line, as here' : 'out of line by more than that'}.`,
      correct: say(w, gain),
      errors: [
        err(say(l, gain), 'Turned the comparison round.', buys ? 'The firm pays, so the smaller sum is better.' : 'The firm receives, so the larger sum is better.'),
        err(opts[0] as string, `Took the ${buys ? 'bids' : 'asks'} for the way through the dollar.`, `The firm ${buys ? 'buys dollars and then' : 'sells its money for dollars and then sells these'}${buys ? ` ${leg.c.many} with them, each time at the ask` : ', each time at the bid'}.`, true),
        err(opts[1] as string, `Took the ${buys ? 'bids' : 'asks'} everywhere.`, `These are the rates for a firm that ${buys ? 'sells' : 'buys'} ${leg.c.many}.`),
      ],
    };
  }, 120),
  check(q) {
    const [d, r, l] = [quoteOf(q), quoteOf(q, 1), quoteOf(q, 2)];
    const buys = /must pay/.test(q.prompt.text);
    const n = grab(q, /(?:must pay|received) \D+([\d,]+\d) for/);
    const [one, two] = buys ? [n * d.ask, n * r.ask * l.ask] : [n * d.bid, n * r.bid * l.bid];
    const dollar = buys ? two < one : two > one;
    return `${dollar ? 'Through the dollar' : 'Directly'}, better by ${inr(near(Math.abs(one - two)))}`;
  },
});

// ---------------------------------------------------------------- c2

const paid = fineTemplate({
  id: 'R14.rupees-by-way-of-two-quotations',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  apart: 300,
  build: patiently((rng) => {
    const [t, buys, rupees, leg, n] = [pickTrader(rng), rng.bool(), drawQuote(rng, USD, [0.1, 0.3]), dollarsFor(rng, [0.15, 0.35]), pickAmount(rng, 60, 400)];
    const side = (k: boolean, l: boolean) => n * (k ? leg.q.ask : leg.q.bid) * (l ? rupees.ask : rupees.bid);
    const answer = side(buys, buys);
    const dollars = n * (buys ? leg.q.ask : leg.q.bid);
    if (!whole(answer, dollars)) return null;
    const [s, o] = buys ? ['ask', 'bid'] : ['bid', 'ask'];
    return {
      text: `${t.firm} ${buys ? `must pay ${fc(leg.c, n)} for ${t.buys}` : `has received ${fc(leg.c, n)} for ${t.sells}`}. Its bank deals through the dollar: ${inRupees(USD, rupees)}, and ${quoteText('US $', leg.c.sign, leg.q)}. How many rupees does the firm ${buys ? 'pay' : 'get'}?`,
      conventions: [`The quotations give the rupees for one US dollar and ${LEGS(leg)}. Bid and ask are the rates of the bank.`],
      hints: [buys ? `How many dollars are needed for the ${leg.c.many}? What do these dollars cost?` : `How many dollars does the firm get for its ${leg.c.many}? What are these dollars worth?`],
      working: [
        { title: 'Dollars', text: `${plain(n)} × ${r4(buys ? leg.q.ask : leg.q.bid)} = ${fc('US $', dollars)}` },
        { title: 'Rupees', text: `${plain(dollars)} × ${r4(buys ? rupees.ask : rupees.bid)} = ${inr(answer)}` },
      ],
      explanation: `The firm ${buys ? 'buys' : 'sells'} twice, so the ${s} counts both times. Like goes with like when two quotations are multiplied.`,
      answer,
      errors: keyed(rng, [
        err(side(!buys, !buys), `Took the ${o} both times.`, `This is the side for a firm that ${buys ? 'sells' : 'buys'} ${leg.c.many}.`),
        err(side(buys, !buys), `Took the ${o} for the dollar.`, `The firm ${buys ? 'buys' : 'sells'} dollars against rupees too.`),
        err(side(!buys, buys), `Took the ${o} for the ${leg.c.one}.`, `The firm ${buys ? 'buys' : 'sells'} ${leg.c.many}.`),
        err(n * mid(leg.q) * mid(rupees), 'Worked with the middle rates.', 'No customer deals at a middle rate.'),
        err(answer + (buys ? 1 : -1) * n * mid(leg.q) * (rupees.ask - rupees.bid), 'Counted one spread twice.', 'The spread is in the two rates already.'),
      ], 2),
    };
  }, 60),
  check(q) {
    const [r, l] = [quoteOf(q), quoteOf(q, 1)];
    const n = grab(q, /(?:must pay|received) \D+([\d,]+\d) for/);
    return /must pay/.test(q.prompt.text) ? n * l.ask * r.ask : n * l.bid * r.bid;
  },
});

const product = computedTextTemplate({
  id: 'R14.cross-quotation-by-multiplying',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const [rupees, leg] = [drawQuote(rng, USD, [0.15, 0.35]), dollarsFor(rng, [0.15, 0.4])];
    const x = round4(throughDollar(rupees, leg));
    const crossed = round4({ bid: rupees.bid * leg.q.ask, ask: rupees.ask * leg.q.bid });
    const divided = round4({ bid: rupees.bid / leg.q.ask, ask: rupees.ask / leg.q.bid });
    const width = rupees.ask - rupees.bid;
    return {
      text: `A bank quotes ${inRupees(USD, rupees)}, and ${quoteText('US $', leg.c.sign, leg.q)}. Which quotation in rupees for one ${leg.c.one} follows from the two?`,
      conventions: [`The quotations give the rupees for one US dollar and ${LEGS(leg)}. Bid and ask are the rates of the bank.`, 'Round to four decimal places.'],
      hints: [`Whoever sells ${aOne(leg.c)} first gets dollars and then rupees. Which sides does this customer meet?`],
      working: [
        { title: 'Bid', text: `${r4(rupees.bid)} × ${r4(leg.q.bid)} = ${r4(x.bid)}` },
        { title: 'Ask', text: `${r4(rupees.ask)} × ${r4(leg.q.ask)} = ${r4(x.ask)}` },
      ],
      explanation: `${perUnit(leg.c)}: ${pairText(x)}. Bid goes with bid and ask with ask. The new spread holds both old spreads.`,
      correct: pairText(x),
      errors: [
        err(pairText(crossed), 'Crossed bid and ask.', 'This is right when dividing. When multiplying, a seller meets two bids and a buyer two asks.', true),
        err(pairText(divided), 'Divided the two quotations.', `The dollar is the base in one and the price in the other, so the rates are multiplied.`),
        err(pairText({ bid: x.bid, ask: x.bid + width }), 'Added the spread of the dollar to the bid.', `The spread of the ${leg.c.one} against the dollar comes on top.`),
      ],
    };
  },
  check(q) { const [r, l] = [quoteOf(q), quoteOf(q, 1)]; return pairText({ bid: l.bid * r.bid, ask: l.ask * r.ask }); },
});

// ---------------------------------------------------------------- c3

const quotient = computedTextTemplate({
  id: 'R14.cross-quotation-by-dividing',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const [rupees, leg] = [drawQuote(rng, USD, [0.15, 0.35]), forADollar(rng, [0.15, 0.4])];
    const [per, unit] = [leg.c.per, leg.c.per === 1 ? `one ${leg.c.one}` : `100 ${leg.c.many}`];
    const x = round4(throughDollar(rupees, leg));
    const [like1, like2] = [(rupees.bid / leg.q.bid) * per, (rupees.ask / leg.q.ask) * per];
    const like = round4({ bid: Math.min(like1, like2), ask: Math.max(like1, like2) });
    const times = per === 1 ? round4({ bid: rupees.bid * leg.q.bid, ask: rupees.ask * leg.q.ask }) : round4({ bid: (leg.q.bid / rupees.ask) * per, ask: (leg.q.ask / rupees.bid) * per });
    if (like.ask - like.bid < 0.0005) return null;
    const by = per === 1 ? '' : ' × 100';
    return {
      text: `A bank quotes ${inRupees(USD, rupees)}, and ${quoteText(leg.c.sign, 'US $', leg.q)}. Which quotation in rupees for ${unit} follows from the two?`,
      conventions: [`The quotations give the rupees and ${LEGS(leg)}. Bid and ask are the rates of the bank.`, 'Round to four decimal places.'],
      hints: [`Whoever sells ${leg.c.many} must buy dollars with them first. At which rate?`, 'The bid has to be the smaller figure.'],
      working: [
        { title: 'Bid', text: `${r4(rupees.bid)} ÷ ${r4(leg.q.ask)}${by} = ${r4(x.bid)}` },
        { title: 'Ask', text: `${r4(rupees.ask)} ÷ ${r4(leg.q.bid)}${by} = ${r4(x.ask)}` },
      ],
      explanation: `${perUnit(leg.c)}: ${pairText(x)}. A seller of ${leg.c.many} buys dollars at the ask of the second quotation and sells them at the bid of the first. So the bid is divided by the ask.`,
      correct: pairText(x),
      errors: [
        err(pairText(like), 'Divided bid by bid and ask by ask.', 'Like goes with like only when multiplying. This spread would be too narrow, as the two spreads would work against each other.', true),
        per === 1 ? err(pairText(times), 'Multiplied the two quotations.', 'Both give a price of one US dollar. So one is divided by the other.') : err(pairText(times), 'Turned the price round.', `This gives ${leg.c.many} for ₹ 100.`),
        err(pairText({ bid: x.bid, ask: x.bid + (rupees.ask - rupees.bid) / 4 }), 'Worked out the bid only and added a part of the spread of the dollar.', 'The ask has to be worked out from the two other rates.'),
      ],
    };
  },
  check(q) {
    const [r, l] = [quoteOf(q), quoteOf(q, 1)];
    const per = /for 100 yen/.test(q.prompt.text) ? 100 : 1;
    return pairText({ bid: (per / l.ask) * r.bid, ask: (per / l.bid) * r.ask });
  },
});

const setOff = fineTemplate({
  id: 'R14.receipt-and-payment-through-the-dollar',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const [t, rupees, leg] = [pickTrader(rng), drawQuote(rng, USD, [0.2, 0.5]), forADollar(rng, [0.3, 0.6])];
    // An amount that brings whole dollars.
    const dollars = rng.int(60, 300) * 1000;
    const n = near(dollars * leg.q.ask);
    const owed = rng.int(20, 200) * 1000;
    const left = n / leg.q.ask - owed;
    if (!whole(dollars * leg.q.ask) || left < 25_000 || left > 1_50_000) return null;
    const answer = left * rupees.bid;
    return {
      text: `${t.firm} receives ${fc(leg.c, n)} for ${t.sells} and must pay ${fc(USD, owed)} for ${t.buys} on the same day. Its bank quotes ${quoteText(leg.c.sign, 'US $', leg.q)}, and ${inRupees(USD, rupees)}. The firm changes the whole receipt into dollars, pays its bill and sells the dollars that are left. How many rupees does it get?`,
      conventions: [`The quotations give ${LEGS(leg)} and the rupees for one US dollar. Bid and ask are the rates of the bank.`, 'There are no other charges.'],
      hints: ['The firm buys dollars first and sells dollars at the end.'],
      working: [
        { title: 'Dollars bought at the ask', text: `${plain(n)} ÷ ${r4(leg.q.ask)} = ${fc(USD, dollars)}` },
        { title: 'Left after the bill', text: `${plain(dollars)} − ${plain(owed)} = ${fc(USD, left)}` },
        { title: 'Dollars sold at the bid', text: `${plain(left)} × ${r4(rupees.bid)} = ${inr(answer)}` },
      ],
      explanation: `The bill is paid out of the receipt, so only the rest goes into rupees. The dollar is once bought, at the ask, and once sold, at the bid.`,
      answer,
      errors: keyed(rng, [
        err(dollars * rupees.bid - owed * rupees.ask, 'Sold all dollars and bought back those for the bill.', `The bill can be paid out of the dollars. Going through rupees costs the spread on ${fc(USD, owed)}.`),
        err(left * (2 * rupees.bid - rupees.ask), 'Took one more spread off the bid.', 'The bid is the lower rate already.'),
        err((n / leg.q.bid - owed) * rupees.bid, 'Bought the dollars at the bid.', `The bank sells dollars for ${leg.c.many} at its ask.`),
        err(left * rupees.ask, 'Sold the dollars at the ask.', 'The bank buys dollars at its bid.'),
        err((n / leg.q.bid - owed) * rupees.ask, 'Took the wrong side both times.', 'Dollars are first bought at the ask and then sold at the bid.'),
        err(left * rupees.bid + owed * rupees.bid, 'Left out the bill.', `${fc(USD, owed)} are paid before anything is changed into rupees.`),
        err((dollars + owed) * rupees.bid, 'Added the bill.', 'It is paid, and not received.'),
      ], 4),
    };
  }, 60),
  check(q) {
    const [l, r] = [quoteOf(q), quoteOf(q, 1)];
    return near((grab(q, /receives \D+([\d,]+\d) for/) / l.ask - grab(q, /must pay US \$ ([\d,]+\d)/)) * r.bid);
  },
});

export const crossTemplates: Template[] = [single, chain, direct, paid, product, quotient, setOff].map(twoMarks);
