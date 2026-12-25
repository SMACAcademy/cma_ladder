/** R14 figure templates on arbitrage: two places, a quotation the other way round, three currencies, direction, charges, and the range without a gain (c4 to c7). */
import { bestWay, crossProduct, overlaps, viaDirect, viaThird, type Triangle } from '@/engine/markets/crossRates';
import type { Quote } from '@/engine/markets/quotations';
import { roundTo } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { OptionFormat } from '../shared/objective';
import {
  aOne, EUR, GBP, GIVES, RUPEES, SAYS, SGD, USD, banks, computedTextTemplate, drawQuote, drawTriangle, err, evenly, fc, HALF_PER_CENT, fineTemplate, grab, inRupees, inr, keyed, pairText, patiently, pickBank, plain, quoteOf, quoteText, r2, r4, rs4, twoMarks, wayText, whole, type Ccy,
} from './R14.shared';

const near = (x: number) => roundTo(x, 0);
const triangleOf = (q: McqQuestion): Triangle => ({ qPerV: quoteOf(q), vPerB: quoteOf(q, 1), qPerB: quoteOf(q, 2) });
const threeQuotes = (t: Triangle, c: Ccy): string => `${inRupees(USD, t.qPerV)}; ${quoteText('US $', c.sign, t.vPerB)}; ${inRupees(c, t.qPerB)}`;

// ---------------------------------------------------------------- c4: two places

const simple = fineTemplate({
  id: 'R14.gain-between-two-places',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build(rng) {
    const c = rng.pick([USD, GBP, EUR]);
    const low = rng.int(c.mid[0] * 20, c.mid[1] * 20) / 20;
    const gap = rng.int(3, 16) / 40;
    const n = rng.int(10, 60) * 10_000;
    const fee = rng.int(4, 30) * 500;
    const answer = n * gap - 2 * fee;
    const first = rng.bool();
    const city = c === USD ? 'New York' : c === GBP ? 'London' : 'Paris';
    const [mumbai, abroad] = first ? [low, low + gap] : [low + gap, low];
    if (answer < 4 * fee || !whole(answer)) return null;
    return {
      text: `One ${c.one} costs ${rs4(mumbai)} in Mumbai and ${rs4(abroad)} in ${city} at the same moment. A dealer moves ${fc(c, n)}. Each of the two deals costs a charge of ${inr(fee)}. How much does the dealer gain?`,
      conventions: ['Take the rates as single rates, without bid and ask.'],
      hints: ['Buy where it is cheap, sell where it is dear.', 'How many charges are due?'],
      working: [
        { title: 'Gap', text: `${r4(low + gap)} − ${r4(low)} = ₹ ${r4(gap)} for one ${c.one}` },
        { title: 'Before charges', text: `${plain(n)} × ${r4(gap)} = ${inr(n * gap)}` },
        { title: 'After two charges', text: `${plain(n * gap)} − ${plain(2 * fee)} = ${inr(answer)}` },
      ],
      explanation: `The dealer buys in ${first ? 'Mumbai' : city} and sells in ${first ? city : 'Mumbai'}. As others do the same, the two rates move towards each other.`,
      answer,
      errors: keyed(rng, [
        err(n * gap, 'Left out the charges.', `Two deals cost ${inr(2 * fee)}.`),
        err(n * gap - fee, 'Took off one charge only.', 'Buying and selling are two deals.'),
        err(n * gap + 2 * fee, 'Added the charges.', 'The dealer pays them.'),
        err(2 * n * gap - 2 * fee, 'Counted the gap twice.', 'The gap is earned once, by buying low and selling high.'),
        err((n * gap) / 2 - 2 * fee, 'Took half of the gap.', 'Here the rates are single rates, and the whole gap is earned.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b] = [grab(q, /costs ₹ ([\d.]+\d) in Mumbai/), grab(q, /and ₹ ([\d.]+\d) in (?:London|Paris|New)/)];
    return near(grab(q, /dealer moves \D+([\d,]+\d)/) * Math.abs(b - a)) - 2 * grab(q, /charge of ₹ ([\d,]+\d)/);
  },
});

const twoSided = fineTemplate({
  id: 'R14.gain-between-two-banks',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const c = rng.pick([USD, GBP, EUR, SGD]);
    const [a, b] = banks(rng, 2) as [string, string];
    const low = drawQuote(rng, c, [0.05, 0.12]);
    const g = rng.int(2, 14) * 0.0125;
    const high: Quote = { bid: roundTo(low.ask + g, 4), ask: roundTo(low.ask + g + rng.int(4, 9) * 0.0125, 4) };
    const n = rng.int(20, 90) * 10_000;
    const swap = rng.bool();
    const [x, y] = swap ? [high, low] : [low, high];
    if (!whole(n * g)) return null;
    return {
      text: `At the same moment, ${a} quotes ${inRupees(c, x)}, and ${b} quotes ${inRupees(c, y)}. A dealer deals ${fc(c, n)} with each of them. What is the gain?`,
      conventions: [SAYS(c), 'There are no other charges.'],
      hints: ['Where is the lower ask, and where the higher bid?'],
      working: [
        { title: 'Buy', text: `At ${swap ? b : a}, at its ask of ${rs4(low.ask)}` },
        { title: 'Sell', text: `At ${swap ? a : b}, at its bid of ${rs4(high.bid)}` },
        { title: 'Gain', text: `${plain(n)} × (${r4(high.bid)} − ${r4(low.ask)}) = ${inr(n * g)}` },
      ],
      explanation: `The gain is the part of the gap that is left between the ask of the cheap bank and the bid of the dear one. ₹ ${r4(g)} for one ${c.one} looks small, but the sum is large.`,
      answer: n * g,
      errors: keyed(rng, [
        err(n * (high.bid - low.bid), 'Compared bid with bid.', 'The dealer buys at an ask and not at a bid.'),
        err(n * (high.ask - low.ask), 'Compared ask with ask.', 'The dealer sells at a bid and not at an ask.'),
        err(n * (high.ask - low.bid), 'Bought at a bid and sold at an ask.', 'These are the rates of the banks and not of their customer.'),
        err((n * (high.bid + high.ask - low.bid - low.ask)) / 2, 'Compared the middle rates.', 'Nobody deals at a middle rate.'),
        err((n * g) / 2, 'Halved the gain.', 'Both deals together bring the whole gap.'),
      ], 3),
    };
  }),
  check(q) {
    const [x, y] = [quoteOf(q), quoteOf(q, 1)];
    return near(grab(q, /dealer deals \D+([\d,]+\d) with/) * Math.max(x.bid - y.ask, y.bid - x.ask));
  },
});

const turnedPlace = fineTemplate({
  id: 'R14.gain-when-one-place-quotes-the-other-way',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: evenly((rng, buyHere) => {
    const c = rng.pick([USD, GBP, EUR]);
    const city = c === USD ? 'New York' : c === GBP ? 'London' : 'Paris';
    const here = drawQuote(rng, c, [0.04, 0.1]);
    const m = (here.bid + here.ask) / 2;
    const other = m * (1 + ((buyHere ? 1 : -1) * rng.int(25, 60)) / 10_000);
    const [b, k] = [roundTo(100 / other - rng.int(2, 6) / 10_000, 4), roundTo(100 / other + rng.int(2, 6) / 10_000, 4)];
    const n = rng.int(10, 60) * 10_000;
    const gain = buyHere ? n * (100 / k - here.ask) : n * (here.bid - 100 / b);
    if (gain < 20_000) return null;
    const there = { bid: b, ask: k };
    return {
      text: `At the same moment, a bank in Mumbai quotes ${inRupees(c, here)}, and a bank in ${city} quotes ${quoteText(c.sign, '₹ 100', there)}. A dealer buys ${fc(c, n)} at the cheaper place and sells the whole sum at the other one. What is the gain in rupees?`,
      conventions: [`The first quotation gives the rupees for one ${c.one}, the second the ${c.many} for ₹ 100. Bid and ask are the rates of the banks for the currency of which the price is given.`, 'Do not round between the steps. There are no other charges.'],
      hints: [`In ${city}, the price of rupees is quoted. Whoever sells ${c.many} there buys rupees.`, `Turn the second quotation into rupees for one ${c.one} first.`],
      working: [
        { title: `${city}, ${c.many} turned into rupees`, text: `${plain(100)} ÷ ${r4(k)} = ${rs4(100 / k)} for one ${c.one} sold there, 100 ÷ ${r4(b)} = ${rs4(100 / b)} for one bought there` },
        { title: 'Buy cheap', text: buyHere ? `In Mumbai at ${rs4(here.ask)}` : `In ${city} at ${rs4(100 / b)}` },
        { title: 'Sell dear', text: buyHere ? `In ${city} at ${rs4(100 / k)}` : `In Mumbai at ${rs4(here.bid)}` },
        { title: 'Gain', text: `${plain(n)} × ${buyHere ? `(100 ÷ ${r4(k)} − ${r4(here.ask)})` : `(${r4(here.bid)} − 100 ÷ ${r4(b)})`} = ${inr(near(gain))}` },
      ],
      explanation: `In rupees for one ${c.one}, ${city} quotes bid ${r4(100 / k)}, ask ${r4(100 / b)}. The ask of the turned quotation leads to the bid, and the bid to the ask.`,
      answer: gain,
      errors: keyed(rng, [
        err(buyHere ? n * (100 / b - here.ask) : n * (here.bid - 100 / k), `Took the wrong side in ${city}.`, `The quotation there prices rupees. ${buyHere ? 'The dealer buys rupees, at the ask' : 'The dealer sells rupees, at the bid'}.`),
        err(buyHere ? n * (100 / k - here.bid) : n * (here.ask - 100 / b), 'Took the wrong side in Mumbai.', `The bank in Mumbai ${buyHere ? 'sells at its ask' : 'buys at its bid'}.`),
        err(buyHere ? n * (100 / b - here.bid) : n * (here.ask - 100 / k), 'Took the wrong side at both places.', 'A customer buys at an ask and sells at a bid.'),
        err(n * Math.abs(200 / (b + k) - m), 'Compared the middle rates.', 'Nobody deals at a middle rate.'),
        err(gain / 2, 'Halved the gain.', 'Both deals together bring the whole gap.'),
      ], 2),
    };
  }, 80),
  check(q) {
    const [h, t] = [quoteOf(q), quoteOf(q, 1)];
    const n = grab(q, /dealer buys \D+([\d,]+\d) at/);
    return near(Math.max(n * (100 / t.ask) - n * h.ask, n * h.bid - n * (100 / t.bid)));
  },
});

// ---------------------------------------------------------------- c5: three currencies

const singleRound = fineTemplate({
  id: 'R14.round-of-three-single-rates',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: evenly((rng, third) => {
    const c = rng.pick([GBP, EUR]);
    const a = rng.int(USD.mid[0] * 20, USD.mid[1] * 20) / 20;
    const b = c === GBP ? rng.int(128, 136) / 100 : rng.int(108, 118) / 100;
    const cross = roundTo(a * b, 4);
    const d = Math.round(cross * (1 + ((third ? 1 : -1) * rng.int(6, 22)) / 1000) * 20) / 20;
    const s = rng.pick([20, 25, 30, 40, 50, 60, 80]) * 1_00_000;
    const factor = third ? d / cross : cross / d;
    const gain = s * (factor - 1);
    const gapRs = Math.abs(d - cross);
    const [low, high] = third ? [cross, d] : [d, cross];
    return {
      text: `Rates at one moment: one US dollar costs ${rs4(a)}, one ${c.one} costs US $ ${r4(b)}, and one ${c.one} costs ${rs4(d)} directly. A dealer sends ${inr(s)} on a round through the three currencies, in the direction that gains. How many rupees are gained?`,
      conventions: ['Take the rates as single rates, without bid and ask, and leave out all charges.', 'Do not round between the steps. Round the result to the nearest rupee.'],
      hints: [`What does one ${c.one} cost by way of the dollar?`, 'Buy it the cheap way and sell it the dear way.'],
      working: [
        { title: `One ${c.one} by way of the dollar`, text: `${r4(a)} × ${r4(b)} = ${rs4(cross)}` },
        { title: 'Direction', text: `${third ? 'Buy through the dollar, sell directly' : 'Buy directly, sell through the dollar'}: ${wayText(third ? 'third' : 'direct', c)}` },
        { title: 'At the end', text: `${inr(s)} ÷ ${r4(low)} × ${r4(high)} = ${inr(near(s * factor))}` },
        { title: 'Gain', text: inr(near(gain)) },
      ],
      explanation: `The gap is ₹ ${r4(gapRs)} on a price of ${rs4(low)}, which is ${r2((factor - 1) * 100)}% of the money used.`,
      answer: gain,
      errors: keyed(rng, [
        err((s * gapRs) / 100, 'Took the gap in rupees for a percentage.', `₹ ${r4(gapRs)} has to be related to ${rs4(low)}.`),
        err((s * gapRs) / a, 'Related the gap to the price of the dollar.', `It is a gap in the price of the ${c.one}.`),
        err(2 * gain, 'Counted the gain for both directions.', 'The other direction loses.'),
        err((s * gapRs) / (low * b), 'Divided the gain by the dollar rate once more.', 'The round ends in rupees.'),
        err(gain / 2, 'Halved the gain.', 'The whole gap is earned in one round.'),
      ], 2),
    };
  }),
  check(q) {
    const [a, b, d] = [grab(q, /dollar costs ₹ ([\d.]+\d)/), grab(q, /costs US \$ ([\d.]+\d)/), grab(q, /costs ₹ ([\d.]+\d) directly/)];
    const s = grab(q, /sends ₹ ([\d,]+\d) on/);
    return near(Math.max((s / a / b) * d, (s / d) * b * a) - s);
  },
});

const NONE = 'Neither: each round ends with fewer rupees';
const whichWay = computedTextTemplate({
  id: 'R14.which-way-round',
  conceptId: 'c5',
  difficulty: 'medium',
  build: patiently((rng) => {
    const want = rng.pick(['third', 'direct', 'none'] as const);
    const gap = want === 'none' ? rng.int(-8, 8) / 100 : ((want === 'third' ? 1 : -1) * rng.int(30, 75)) / 100;
    const t = drawTriangle(rng, gap, [0.08, 0.16]);
    const [x, y] = [viaThird(t), viaDirect(t)];
    if (bestWay(t) !== want || [x, y].some((v) => Math.abs(v - 1) < 0.0003)) return null;
    const c = t.c;
    const lakh = (f: number) => inr(near(f * 1_00_000));
    const [one, two] = [wayText('third', c), wayText('direct', c)];
    const right = want === 'third' ? one : want === 'direct' ? two : NONE;
    const BOTH = 'Both: each round ends with more rupees';
    const wrong = [one, two, NONE].filter((w) => w !== right) as [string, string];
    const reason = (w: string) => (w === NONE ? `${lakh(Math.max(x, y))} comes back from ₹ 1,00,000 in one direction.` : `₹ 1,00,000 comes back as ${lakh(w === one ? x : y)}.`);
    const keyW = right === NONE ? (gap > 0 ? one : two) : right === one ? two : one;
    return {
      text: `Three banks quote at the same moment: ${threeQuotes(t, c)}. A dealer in Mumbai starts and ends with rupees. Which round brings a gain?`,
      conventions: [GIVES(c), 'There are no other charges.'],
      hints: [`Work out bid and ask of the ${c.one} by way of the dollar, and compare them with the direct quotation.`],
      working: [
        { title: 'Cross quotation', text: pairText(crossProduct(t.qPerV, t.vPerB)) },
        { title: 'Through the dollar first', text: `Buy at ${r4(t.qPerV.ask * t.vPerB.ask)}, sell at ${r4(t.qPerB.bid)}: ₹ 1,00,000 becomes ${lakh(x)}` },
        { title: 'Directly first', text: `Buy at ${r4(t.qPerB.ask)}, sell at ${r4(t.qPerV.bid * t.vPerB.bid)}: ₹ 1,00,000 becomes ${lakh(y)}` },
      ],
      explanation: want === 'none' ? 'The direct quotation and the cross quotation overlap. So the spreads cost more than the gap brings.' : `The two quotations do not overlap. The ${c.one} is cheaper ${want === 'third' ? 'through the dollar' : 'directly'}, so it is bought there and sold the other way.`,
      correct: right,
      errors: [
        ...wrong.map((w) => err(w, w === NONE ? 'Expected the spreads to swallow the gap.' : right === NONE ? 'Looked at the gap and forgot the spreads.' : 'Turned the direction round.', reason(w), w === keyW || undefined)),
        err(BOTH, 'Expected a gain in both directions.', 'If a currency is cheap the one way, selling it that way is no good. At most one direction can gain.'),
      ],
    };
  }, 200),
  check(q) {
    const t = triangleOf(q);
    const c = /₹ per £/.test(q.prompt.text) ? 'pounds' : /₹ per €/.test(q.prompt.text) ? 'euros' : 'Australian dollars';
    if (100 / t.qPerV.ask / t.vPerB.ask * t.qPerB.bid > 100) return `Rupees into US dollars, these into ${c}, these into rupees`;
    if (100 / t.qPerB.ask * t.vPerB.bid * t.qPerV.bid > 100) return `Rupees into ${c}, these into US dollars, these into rupees`;
    return NONE;
  },
});

const twoSidedRound = fineTemplate({
  id: 'R14.round-of-three-with-bid-and-ask',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: evenly((rng, third) => {
    const t = drawTriangle(rng, ((third ? 1 : -1) * rng.int(30, 90)) / 100, [0.06, 0.14]);
    const c = t.c;
    const s = rng.pick([25, 40, 50, 60, 75, 80, 100]) * 1_00_000;
    const f = third ? viaThird(t) : viaDirect(t);
    if (f < 1.001) return null;
    const flipped = third ? t.qPerB.ask / (t.qPerV.bid * t.vPerB.bid) : (t.vPerB.ask * t.qPerV.ask) / t.qPerB.bid;
    const lastOnly = third ? t.qPerB.ask / (t.qPerV.ask * t.vPerB.ask) : (t.vPerB.bid * t.qPerV.ask) / t.qPerB.ask;
    const firstOnly = third ? t.qPerB.bid / (t.qPerV.bid * t.vPerB.ask) : (t.vPerB.bid * t.qPerV.bid) / t.qPerB.bid;
    const gapRs = third ? t.qPerB.bid - t.qPerV.ask * t.vPerB.ask : t.qPerV.bid * t.vPerB.bid - t.qPerB.ask;
    const v1 = s / (third ? t.qPerV.ask : t.qPerB.ask);
    const v2 = third ? v1 / t.vPerB.ask : v1 * t.vPerB.bid;
    const [n1, n2] = third ? [USD, c] : [c, USD];
    const money = (x: Ccy, v: number) => `about ${fc(x, near(v))}`;
    return {
      text: `Three banks quote at the same moment: ${threeQuotes(t, c)}. A dealer sends ${inr(s)} on a round through the three currencies, in the direction that gains. How many rupees are gained?`,
      conventions: [GIVES(c), 'Do not round between the steps. Round the result to the nearest rupee. There are no other charges.'],
      hints: [`Buying ${aOne(c)} through the dollar costs ask times ask. Is this below the direct bid?`, 'If not, try to buy directly and to sell through the dollar.'],
      working: [
        { title: 'Direction', text: `${wayText(third ? 'third' : 'direct', c)}, as ${third ? `${r4(t.qPerV.ask * t.vPerB.ask)} lies below the direct bid of ${r4(t.qPerB.bid)}` : `the direct ask of ${r4(t.qPerB.ask)} lies below ${r4(t.qPerV.bid * t.vPerB.bid)}`}` },
        { title: 'Round', text: `${inr(s)} ÷ ${r4(third ? t.qPerV.ask : t.qPerB.ask)} ${third ? '÷' : '×'} ${r4(third ? t.vPerB.ask : t.vPerB.bid)} × ${r4(third ? t.qPerB.bid : t.qPerV.bid)} = ${inr(near(s * f))}` },
        { title: 'On the way', text: `The sum is ${money(n1, v1)} after the first step and ${money(n2, v2)} after the second` },
        { title: 'Gain', text: `${plain(near(s * f))} − ${plain(s)} = ${inr(near(s * f) - s)}` },
      ],
      explanation: `In each step the dealer meets the worse side of the bank: buying at an ask, selling at a bid. A gain of ${r2((f - 1) * 100)}% is left after three half spreads.`,
      answer: s * (f - 1),
      errors: keyed(rng, [
        err(s * (flipped - 1), 'Took the wrong side in all three steps.', 'The dealer is a customer of all three banks.'),
        err(s * (lastOnly - 1), 'Sold at the ask in the last step.', 'The bank buys at its bid.'),
        err(s * (firstOnly - 1), 'Bought at the bid in the first step.', 'The bank sells at its ask.'),
        err(s * (f * (third ? 2 - t.qPerB.ask / t.qPerB.bid : 2 - t.qPerV.ask / t.qPerV.bid) - 1), 'Counted the spread of the last bank twice.', 'The bid is the lower rate already.'),
        err((s * gapRs) / 100, 'Took the gap in rupees for a percentage.', `It must be related to the price at which the ${c.one} is bought.`),
        err(s * (f - 1) * 2, 'Counted the gain twice.', 'One round brings it once.'),
      ], 4),
    };
  }, 100),
  check(q) {
    const t = triangleOf(q);
    const s = grab(q, /sends ₹ ([\d,]+\d) on/);
    return near(Math.max((s / t.qPerV.ask / t.vPerB.ask) * t.qPerB.bid, (s / t.qPerB.ask) * t.vPerB.bid * t.qPerV.bid) - s);
  },
});

// ---------------------------------------------------------------- c6: charges

const say = (x: number): string => `A ${x > 0 ? 'gain' : 'loss'} of ${inr(Math.abs(near(x)))}`;
const afterCharges = computedTextTemplate({
  id: 'R14.round-after-charges',
  conceptId: 'c6',
  difficulty: 'complex',
  build: evenly((rng, gains) => {
    const t = drawTriangle(rng, (rng.pick([1, -1]) * rng.int(22, 60)) / 100, [0.05, 0.12]);
    const c = t.c;
    const s = rng.pick([20, 25, 30, 40, 50, 60]) * 1_00_000;
    const way = bestWay(t);
    if (way === 'none') return null;
    const raw = s * ((way === 'third' ? viaThird(t) : viaDirect(t)) - 1);
    const fee = rng.int(6, 60) * 250;
    const net = raw - 3 * fee;
    if (net > 0 !== gains || Math.abs(net) < 1_500 || Math.abs(raw - fee) < 1_500 || raw < 3_000) return null;
    const opts = [raw, raw - fee, -net].map(say);
    if (new Set([say(net), ...opts]).size < 4) return null;
    return {
      text: `Three banks quote at the same moment: ${threeQuotes(t, c)}. A dealer has ${inr(s)} for a round in the better direction. Each bank charges ${inr(fee)} for its deal. What is the result?`,
      conventions: [GIVES(c), 'All charges are paid in rupees out of another account at the end. Do not round between the steps. Round the result to the nearest rupee.'],
      hints: ['First the round at the quotations, then the charges.'],
      working: [
        { title: 'Better direction', text: wayText(way, c) },
        { title: 'Round at the quotations', text: `${inr(s)} becomes ${inr(near(s + raw))}: ${say(raw).toLowerCase().replace('₹', '₹')}` },
        { title: 'Charges', text: `3 × ${inr(fee)} = ${inr(3 * fee)}` },
        { title: 'Result', text: `${plain(near(raw))} − ${plain(3 * fee)}: ${say(net).toLowerCase()}` },
      ],
      explanation: net > 0 ? `The gap is wide enough for three spreads and three charges. With a sum of less than about ${inr(Math.ceil((s * 3 * fee) / raw / 10_000) * 10_000)}, the charges would swallow the gain.` : `The gap covers the spreads, but not the charges. As they are fixed, a round with a larger sum, from about ${inr(Math.ceil((s * 3 * fee) / raw / 1_00_000) * 1_00_000)}, would gain.`,
      correct: say(net),
      errors: [
        err(opts[0] as string, 'Left out the charges.', `Three deals cost ${inr(3 * fee)}.`, true),
        err(opts[1] as string, 'Took off one charge only.', 'Each of the three banks charges for its deal.'),
        err(opts[2] as string, net > 0 ? 'Took the charges for larger than the gain.' : 'Overlooked that the charges are larger than the gain.', `The round brings ${inr(near(raw))}, the charges take ${inr(3 * fee)}.`),
      ],
    };
  }, 200),
  check(q) {
    const t = triangleOf(q);
    const s = grab(q, /dealer has ₹ ([\d,]+\d) for/);
    const raw = Math.max((s / t.qPerV.ask / t.vPerB.ask) * t.qPerB.bid, (s / t.qPerB.ask) * t.vPerB.bid * t.qPerV.bid) - s;
    return say(raw - 3 * grab(q, /charges ₹ ([\d,]+\d) for/));
  },
});

const FOREIGN: OptionFormat = { dp: 0, text: (n) => plain(n), roundingNote: 'Sums in the options are rounded to whole units.' };
const smallest = fineTemplate({
  id: 'R14.smallest-sum-that-pays',
  conceptId: 'c6',
  difficulty: 'medium',
  format: FOREIGN,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const c = rng.pick([USD, GBP, EUR, SGD]);
    const [a, b] = banks(rng, 2) as [string, string];
    const low = drawQuote(rng, c, [0.05, 0.14]);
    const g = rng.pick([0.02, 0.025, 0.04, 0.05, 0.0625, 0.08, 0.1, 0.125]);
    const high: Quote = { bid: roundTo(low.ask + g, 4), ask: roundTo(low.ask + g + rng.int(3, 9) * 0.0125, 4) };
    const fee = rng.int(4, 40) * 250;
    const answer = (2 * fee) / g;
    if (!whole(answer) || answer < 20_000 || answer > 9_00_000) return null;
    return {
      format: { ...FOREIGN, text: (n) => fc(c, n) },
      text: `${a} quotes ${inRupees(c, low)}. At the same moment, ${b} quotes ${inRupees(c, high)}. Each bank also charges ${inr(fee)} for a deal, whatever its size. From which sum on does it pay to buy at one bank and sell at the other?`,
      conventions: [SAYS(c), 'Give the sum at which gain and charges are equal.'],
      hints: [`How many rupees does one ${c.one} bring? How often must this be earned to cover the charges?`],
      working: [
        { title: `Gain on one ${c.one}`, text: `${r4(high.bid)} − ${r4(low.ask)} = ₹ ${r4(g)}` },
        { title: 'Charges', text: `2 × ${inr(fee)} = ${inr(2 * fee)}` },
        { title: 'Sum', text: `${plain(2 * fee)} ÷ ${r4(g)} = ${fc(c, answer)}` },
      ],
      explanation: `Below ${fc(c, answer)} the two charges are larger than the gain. This is why small gaps are used only by those who move large sums.`,
      answer,
      errors: keyed(rng, [
        err(fee / g, 'Counted one charge.', 'Buying and selling are two deals.'),
        err((2 * fee) / (high.bid - low.bid), 'Compared bid with bid.', 'The dealer buys at the ask.'),
        err((2 * fee) / (high.ask - low.bid), 'Bought at a bid and sold at an ask.', 'A customer meets the other sides.'),
        err((3 * fee) / g, 'Counted three charges.', 'Only two banks take part.'),
        err((4 * fee) / g, 'Counted the charges twice.', 'Each bank charges once.'),
      ], 2),
    };
  }, 60),
  check(q) {
    const [x, y] = [quoteOf(q), quoteOf(q, 1)];
    return near((2 * grab(q, /charges ₹ ([\d,]+\d) for/)) / (y.bid - x.ask));
  },
});

// ---------------------------------------------------------------- c7: the range without a gain

const range = computedTextTemplate({
  id: 'R14.direct-quotation-that-leaves-no-gain',
  conceptId: 'c7',
  difficulty: 'complex',
  build: patiently((rng) => {
    const t = drawTriangle(rng, 0, [0.08, 0.18]);
    const c = t.c;
    const x = crossProduct(t.qPerV, t.vPerB);
    const w = rng.int(4, 9) * 0.025;
    const step = (v: number) => roundTo(Math.round(v * 80) / 80, 4);
    const made = (bid: number): Quote => ({ bid: step(bid), ask: roundTo(step(bid) + w, 4) });
    // The right one overlaps, but its middle lies away from the middle of the cross quotation.
    const up = rng.bool();
    const right = up ? made(x.ask - rng.int(2, 5) * 0.0125) : made(x.bid - w + rng.int(2, 5) * 0.0125);
    const high = made(x.ask + rng.int(2, 5) * 0.0125);
    const low = made(x.bid - w - rng.int(2, 5) * 0.0125);
    const far = up ? made(x.ask + rng.int(8, 14) * 0.0125) : made(x.bid - w - rng.int(8, 14) * 0.0125);
    const all = [right, high, low, far].map((q) => pairText(q));
    if (!overlaps(right, x) || [high, low, far].some((q) => overlaps(q, x)) || new Set(all).size < 4) return null;
    const out = (q: Quote) => (q.bid > x.ask ? `Buying through the dollar costs ${r4(x.ask)}, and this bank would pay ${r4(q.bid)}.` : `Selling through the dollar brings ${r4(x.bid)}, and this bank would ask only ${r4(q.ask)}.`);
    const keyHigh = rng.bool();
    return {
      text: `${pickBank(rng)} sees these quotations of others: ${inRupees(USD, t.qPerV)}, and ${quoteText('US $', c.sign, t.vPerB)}. It wants to quote rupees for one ${c.one} directly, so that no dealer can earn at its expense by a round through the dollar. Which quotation is safe?`,
      conventions: [`The quotations give the rupees for one US dollar and the US dollars for one ${c.one}. Bid and ask are the rates of the banks.`, 'There are no other charges.'],
      hints: [`What does ${aOne(c)} cost through the dollar, and what does it bring?`, 'Its bid must not lie above the one figure, and its ask not below the other.'],
      working: [
        { title: 'Through the dollar', text: `${aOne(c).replace('a', 'A')} brings ${r4(x.bid)} and costs ${r4(x.ask)}` },
        { title: 'Safe', text: `Bid at most ${r4(x.ask)}, and ask at least ${r4(x.bid)}` },
        { title: 'Check', text: `${pairText(right)} meets both` },
      ],
      explanation: `The quotation of the bank must overlap the cross quotation, ${pairText({ bid: roundTo(x.bid, 4), ask: roundTo(x.ask, 4) })}. It need not be equal to it.`,
      correct: pairText(right),
      errors: [
        err(pairText(high), 'Set the bid too high.', out(high), keyHigh || undefined),
        err(pairText(low), 'Set the ask too low.', out(low), !keyHigh || undefined),
        err(pairText(far), up ? 'Set both rates far too high.' : 'Set both rates far too low.', out(far)),
      ],
    };
  }, 60),
  check(q) {
    const [r, l] = [quoteOf(q), quoteOf(q, 1)];
    const ok = q.options.filter((o) => { const [b, a] = (o.text.match(/[\d.]+\d/g) as string[]).map(Number) as [number, number]; return b <= r.ask * l.ask && a >= r.bid * l.bid; });
    return ok.length === 1 ? (ok[0]?.text ?? '') : '';
  },
});

const roundAbroad = fineTemplate({
  id: 'R14.round-that-starts-with-foreign-money',
  conceptId: 'c5',
  difficulty: 'complex',
  format: FOREIGN,
  apart: HALF_PER_CENT,
  build: evenly((rng, sellFirst) => {
    const t = drawTriangle(rng, ((sellFirst ? 1 : -1) * rng.int(30, 90)) / 100, [0.06, 0.14]);
    const c = t.c;
    const n = rng.pick([2, 3, 4, 5, 6, 8, 10]) * 1_00_000;
    const f = sellFirst ? viaThird(t) : viaDirect(t);
    if (f < 1.001) return null;
    const [r, u, d] = [t.qPerV, t.vPerB, t.qPerB];
    const [flipped, first, last] = sellFirst
      ? [d.ask / r.bid / u.bid, d.ask / r.ask / u.ask, d.bid / r.ask / u.bid]
      : [(u.ask * r.ask) / d.bid, (u.ask * r.bid) / d.ask, (u.bid * r.bid) / d.bid];
    const end = near(n * f);
    const way = sellFirst ? `${c.many} into rupees, these into US dollars, these into ${c.many}` : `${c.many} into US dollars, these into rupees, these into ${c.many}`;
    return {
      format: { ...FOREIGN, text: (x) => fc(c, x) },
      text: `Three banks quote at the same moment: ${threeQuotes(t, c)}. A dealer abroad has ${fc(c, n)}, sends the whole sum on a round through the three currencies, in the direction that gains, and wants ${c.many} back at the end. How many ${c.many} are gained?`,
      conventions: [GIVES(c), `Do not round between the steps. Round the result to whole ${c.many}. There are no other charges.`],
      hints: [`What does ${aOne(c)} bring directly, and what by way of the dollar? What does it cost on both ways?`, `The start is in ${c.many}, so the gain is in ${c.many} too.`],
      working: [
        { title: 'Direction', text: `${way.charAt(0).toUpperCase()}${way.slice(1)}, as ${sellFirst ? `the direct bid of ${r4(d.bid)} lies above ${r4(r.ask * u.ask)}, the price by way of the dollar` : `${r4(r.bid * u.bid)}, the receipt by way of the dollar, lies above the direct ask of ${r4(d.ask)}`}` },
        { title: 'Round', text: `${plain(n)} ${sellFirst ? `× ${r4(d.bid)} ÷ ${r4(r.ask)} ÷ ${r4(u.ask)}` : `× ${r4(u.bid)} × ${r4(r.bid)} ÷ ${r4(d.ask)}`} = ${fc(c, end)}` },
        { title: 'Gain', text: `${plain(end)} − ${plain(n)} = ${fc(c, end - n)}` },
      ],
      explanation: `The dealer sells at a bid and buys at an ask, wherever the round starts. It ends in the currency of the start, so no step into rupees is needed for the gain.`,
      answer: n * (f - 1),
      errors: keyed(rng, [
        err(n * (flipped - 1), 'Took the wrong side in all three steps.', 'The dealer is a customer of all three banks.'),
        err(n * (first - 1), 'Sold at the ask in the first step.', 'The bank buys at its bid.'),
        err(n * (last - 1), 'Bought at the bid in the last step.', 'The bank sells at its ask.'),
        err(2 * n * (f - 1), 'Counted the gain twice.', 'One round brings it once.'),
        err((n * (f - 1)) / 2, 'Halved the gain.', 'The whole gap is earned in one round.'),
      ], 3),
    };
  }, 100),
  check(q) {
    const t = triangleOf(q);
    const n = grab(q, /dealer abroad has \D+([\d,]+\d), sends/);
    return near(Math.max((n * t.qPerB.bid) / t.qPerV.ask / t.vPerB.ask, (n * t.vPerB.bid * t.qPerV.bid) / t.qPerB.ask)) - n;
  },
});

export const arbitrageTemplates: Template[] = [simple, twoSided, turnedPlace, singleRound, whichWay, twoSidedRound, roundAbroad, afterCharges, smallest, range].map(twoMarks);
