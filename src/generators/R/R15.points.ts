/** R15 figure templates on points and outright rates, broken dates, forward cross rates, and contracts with an open day (c1, c2, c7). */
import { crossProduct } from '@/engine/markets/crossRates';
import { atPremium, between, optionPeriodRate, outright } from '@/engine/markets/forwardRates';
import type { Quote } from '@/engine/markets/quotations';
import { roundTo } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  aOne, EUR, GBP, HALF_PER_CENT, JPY, POINT, RATE4, RUPEES, SAYS, SGD, USD, base, computedTextTemplate, drawPoints, drawQuote, err, evenly, fc, fineTemplate, grab, inRupees, inr, keyed, monthsText, pairText, patiently, pickAmount, pickBank, pickTrader, plain,
  pointsText, quoteOf, quoteText, r4, rs4, twoMarks, whole, type Ccy,
} from './R15.shared';

const near = (x: number) => roundTo(x, 0);
/** '6,200/6,900 points', in order. */
export const pointsIn = (q: Pick<McqQuestion, 'prompt'>): Quote[] => [...q.prompt.text.matchAll(/([\d,]+)\/([\d,]+)/g)].map((m) => ({ bid: Number((m[1] as string).replace(/,/g, '')), ask: Number((m[2] as string).replace(/,/g, '')) }));
const pointsOf = (q: Pick<McqQuestion, 'prompt'>, i = 0): Quote => pointsIn(q)[i] as Quote;

// ---------------------------------------------------------------- c1

const deal = fineTemplate({
  id: 'R15.rupees-of-a-forward-deal',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  apart: 150,
  build: patiently((rng) => {
    const [t, c, sells, m] = [pickTrader(rng), rng.pick([USD, EUR, GBP, SGD]), rng.bool(), rng.pick([1, 2, 3, 6])];
    const spot = drawQuote(rng, c, [0.06, 0.16]);
    const p = drawPoints(rng, spot.bid, m, true);
    const f = outright(spot, p);
    const n = pickAmount(rng, 40, 400);
    const [s, right, other] = sells ? [spot.bid, f.bid, f.ask] : [spot.ask, f.ask, f.bid];
    const pt = (sells ? p.bid : p.ask) / 10_000;
    if (!whole(n * right)) return null;
    return {
      text: `${t.firm} will ${sells ? `receive ${fc(c, n)} for ${t.sells}` : `have to pay ${fc(c, n)} for ${t.buys}`} in ${monthsText(m)} and ${sells ? 'sells' : 'buys'} the ${c.many} forward today. Its bank quotes ${inRupees(c, spot)} for spot delivery, and ${pointsText(p)} points for ${monthsText(m)}. How many rupees will the firm ${sells ? 'get' : 'pay'}?`,
      conventions: [SAYS(c), `${POINT} There are no other charges.`],
      hints: ['Do the points rise or fall from left to right?', `The firm ${sells ? 'sells, so the bids count' : 'buys, so the asks count'}.`],
      working: [
        { title: 'Points', text: `They rise, so the ${c.one} is at a premium: add` },
        { title: 'Forward rate', text: `${r4(s)} + ${r4(pt)} = ${rs4(right)}` },
        { title: 'Rupees', text: `${plain(n)} × ${r4(right)} = ${inr(n * right)}` },
      ],
      explanation: `The forward ${sells ? 'bid is the spot bid plus the first' : 'ask is the spot ask plus the second'} figure of the points. The sum is fixed today, whatever the spot rate will be in ${monthsText(m)}.`,
      answer: n * right,
      errors: keyed(rng, [
        err(n * (s - pt), 'Took the points off.', 'Points that rise from left to right are added.'),
        err(n * other, `Took the ${sells ? 'ask' : 'bid'}.`, `The firm ${sells ? 'sells, so the bank buys at its bid' : 'buys, so the bank sells at its ask'}.`),
        err(n * s, 'Left the points out.', 'This is the spot rate. Delivery is later.'),
        err(n * (s + (sells ? p.ask : p.bid) / 10_000), 'Took the points of the other side.', `The ${sells ? 'first' : 'second'} figure belongs to the ${sells ? 'bid' : 'ask'}.`),
      ], 3),
    };
  }),
  check(q) {
    const [s, p] = [quoteOf(q), pointsOf(q)];
    const n = grab(q, /(?:receive|pay) \D+([\d,]+\d) for/);
    return near(n * (/will receive/.test(q.prompt.text) ? s.bid + p.bid / 10_000 : s.ask + p.ask / 10_000));
  },
});

const broken = fineTemplate({
  id: 'R15.a-day-between-two-dates',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RATE4('unit'),
  apart: 0.004,
  build: patiently((rng) => {
    const [t, c, sells] = [pickTrader(rng), rng.pick([USD, EUR, GBP, SGD]), rng.bool()];
    const [m1, m2] = rng.pick([[1, 2], [2, 3], [3, 6]] as const);
    const [d1, d2] = [m1 * 30, m2 * 30];
    const spot = drawQuote(rng, c, [0.06, 0.16]);
    const y = rng.int(16, 38) / 1000;
    const [p1, p2] = [drawPoints(rng, spot.bid, m1, true, y), drawPoints(rng, spot.bid, m2, true, y)];
    const extra = rng.int(1, (d2 - d1) / 5 - 1) * 5;
    const [a, b, s] = sells ? [p1.bid, p2.bid, spot.bid] : [p1.ask, p2.ask, spot.ask];
    const pts = between(a, b, extra, d2 - d1);
    if (b - a < 300 || extra * 2 === d2 - d1) return null;
    const answer = s + pts / 10_000;
    return {
      format: RATE4(c.sign),
      text: `${t.firm} will ${sells ? 'receive' : 'pay'} ${c.many} in ${d1 + extra} days and ${sells ? 'sells' : 'buys'} them forward. Its bank quotes ${inRupees(c, spot)} for spot delivery, ${pointsText(p1)} points for ${monthsText(m1)} and ${pointsText(p2)} points for ${monthsText(m2)}. Which forward rate does the firm get?`,
      conventions: [SAYS(c), `${POINT} Each month has 30 days. The points between the two dates grow evenly from day to day. Round to four decimal places.`],
      hints: [`How many days after the ${d1} days? What part of the way to ${d2} days is this?`],
      working: [
        { title: 'Part of the way', text: `${extra} of ${d2 - d1} days` },
        { title: 'Points', text: `${plain(a)} + (${plain(b)} − ${plain(a)}) × ${extra} ÷ ${d2 - d1} = ${roundTo(pts, 2).toLocaleString('en-IN')}` },
        { title: 'Forward rate', text: `${r4(s)} + ${r4(pts / 10_000)} = ${rs4(answer)}` },
      ],
      explanation: `For a broken date, the bank goes in a straight line between the two dates that it quotes. The firm ${sells ? 'sells, so the bids and the first figures' : 'buys, so the asks and the second figures'} count.`,
      answer,
      errors: keyed(rng, [
        err(s + b / 10_000, `Took the points for ${monthsText(m2)}.`, `They belong to ${d2} days.`),
        err(s + a / 10_000, `Took the points for ${monthsText(m1)}.`, `They belong to ${d1} days.`),
        err(s + (a + b) / 20_000, 'Took the middle of both points.', `${d1 + extra} days are not half-way between ${d1} and ${d2}.`),
        err(s + (b - ((b - a) * extra) / (d2 - d1)) / 10_000, 'Counted the days from the later date.', `${extra} days have passed since the earlier one.`),
        err(s - pts / 10_000, 'Took the points off.', 'They rise from left to right, so they are added.'),
      ], 4),
    };
  }, 40),
  check(q) {
    const [s, p1, p2] = [quoteOf(q), pointsOf(q), pointsOf(q, 1)];
    const t = q.prompt.text;
    const months = [...t.matchAll(/points for (one|\d+) month/g)].map((m) => (m[1] === 'one' ? 1 : Number(m[1])));
    const [d, d1, d2] = [grab(q, /in (\d+) days/), (months[0] ?? 0) * 30, (months[1] ?? 0) * 30];
    const k = /will receive/.test(t) ? 'bid' : 'ask';
    return s[k] + (p1[k] * (d2 - d) + p2[k] * (d - d1)) / (d2 - d1) / 10_000;
  },
});

// ---------------------------------------------------------------- c2

const quotation = computedTextTemplate({
  id: 'R15.outright-quotation-from-points',
  conceptId: 'c2',
  difficulty: 'medium',
  build: evenly((rng, up) => {
    const m = rng.pick([1, 2, 3, 6]);
    const kind = rng.pick(['rupee', 'cross'] as const);
    const c = rng.pick([USD, EUR, GBP, SGD]);
    let [spot, title, says]: [Quote, (q: Quote) => string, string] = [drawQuote(rng, c, [0.08, 0.2]), (q) => inRupees(c, q), SAYS(c)];
    let p = drawPoints(rng, spot.bid, m, up);
    if (kind === 'cross') {
      const d = rng.pick([GBP, EUR]);
      const bid = d === GBP ? rng.int(2560, 2720) / 2000 : rng.int(2160, 2360) / 2000;
      spot = { bid, ask: roundTo(bid + rng.int(2, 5) * 0.0005, 4) };
      const small = rng.int(6, 22) * m;
      const large = small + rng.int(4, 14);
      p = up ? { bid: small, ask: large } : { bid: large, ask: small };
      title = (q) => quoteText('US $', d.sign, q);
      says = `The quotation gives the US dollars for one ${d.one}. Bid and ask are the rates of the bank.`;
    }
    const f = outright(spot, p);
    const shifted = (k: number, b: number, a: number): Quote => ({ bid: spot.bid + (k * b) / 10_000, ask: spot.ask + (k * a) / 10_000 });
    const other = shifted(up ? -1 : 1, p.bid, p.ask);
    const cross = shifted(up ? 1 : -1, p.ask, p.bid);
    const mixed = { bid: spot.bid - p.bid / 10_000, ask: spot.ask + p.ask / 10_000 };
    if ([other, cross, mixed].some((x) => x.bid <= 0)) return null;
    const opts = [f, other, cross, mixed].map((x) => pairText({ bid: roundTo(x.bid, 4), ask: roundTo(x.ask, 4) }));
    if (new Set(opts).size < 4) return null;
    return {
      text: `${pickBank(rng)} quotes ${title(spot)} for spot delivery. For ${monthsText(m)}, it quotes ${pointsText(p)} points. What is the full quotation for ${monthsText(m)}?`,
      conventions: [says, POINT],
      hints: ['Which figure of the points is the smaller one?', 'Compare the spreads of spot and forward at the end.'],
      working: [
        { title: 'Direction', text: `${plain(p.bid)} is ${up ? 'smaller' : 'larger'} than ${plain(p.ask)}: ${up ? 'add' : 'take off'}` },
        { title: 'Bid', text: `${r4(spot.bid)} ${up ? '+' : '−'} ${r4(p.bid / 10_000)} = ${r4(f.bid)}` },
        { title: 'Ask', text: `${r4(spot.ask)} ${up ? '+' : '−'} ${r4(p.ask / 10_000)} = ${r4(f.ask)}` },
      ],
      explanation: `The spread grows from ${r4(spot.ask - spot.bid)} to ${r4(f.ask - f.bid)}. The other sign would have made it narrower, and a forward spread is not narrower than the spot spread.`,
      correct: opts[0] as string,
      errors: [
        err(opts[1] as string, up ? 'Took the points off.' : 'Added the points.', up ? 'They rise from left to right, so the base currency is at a premium.' : 'They fall from left to right, so the base currency is at a discount.', true),
        err(opts[2] as string, 'Gave each side the points of the other.', 'The first figure belongs to the bid, the second to the ask.'),
        err(opts[3] as string, 'Took off from the bid and added to the ask.', 'Both sides move in the same direction.'),
      ],
    };
  }),
  check(q) {
    const [s, p] = [quoteOf(q), pointsOf(q)];
    const k = p.ask > p.bid ? 1 : -1;
    return pairText({ bid: roundTo(s.bid + (k * p.bid) / 10_000, 4), ask: roundTo(s.ask + (k * p.ask) / 10_000, 4) });
  },
});

const cross = fineTemplate({
  id: 'R15.forward-rate-through-the-dollar',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  apart: (a) => Math.max(400, a * 0.0001),
  build: patiently((rng) => {
    const [t, sells, d, m] = [pickTrader(rng), rng.bool(), rng.pick([GBP, EUR]), rng.pick([2, 3, 6])];
    const spot = drawQuote(rng, USD, [0.05, 0.12]);
    const p = drawPoints(rng, spot.bid, m, true);
    const bid = d === GBP ? rng.int(2560, 2720) / 2000 : rng.int(2160, 2360) / 2000;
    const leg: Quote = { bid, ask: roundTo(bid + rng.int(2, 4) * 0.0005, 4) };
    const up = rng.bool();
    const small = rng.int(8, 22) * m;
    const large = small + rng.int(4, 14);
    const lp: Quote = up ? { bid: small, ask: large } : { bid: large, ask: small };
    const [f1, f2] = [outright(spot, p), outright(leg, lp)];
    const x = crossProduct(f1, f2);
    const wrong = crossProduct(f1, { bid: leg.bid + ((up ? -1 : 1) * lp.bid) / 10_000, ask: leg.ask + ((up ? -1 : 1) * lp.ask) / 10_000 });
    const n = rng.int(30, 300) * 1000;
    const k = sells ? 'bid' : 'ask';
    const o = sells ? 'ask' : 'bid';
    const answer = n * x[k];
    if (Math.abs(answer - Math.floor(answer) - 0.5) < 0.01) return null;
    return {
      text: `${t.firm} will ${sells ? `receive ${fc(d, n)} for ${t.sells}` : `pay ${fc(d, n)} for ${t.buys}`} in ${monthsText(m)}. Its bank covers this through the dollar: ${inRupees(USD, spot)}, ${pointsText(p)} points for ${monthsText(m)}; ${quoteText('US $', d.sign, leg)}, ${pointsText(lp)} points for ${monthsText(m)}. How many rupees will the firm ${sells ? 'get' : 'pay'}?`,
      conventions: [`The quotations give the rupees for one US dollar and the US dollars for one ${d.one}, for spot delivery. Bid and ask are the rates of the bank.`, `${POINT} Do not round between the steps. Round the result to the nearest rupee.`],
      hints: ['Make both quotations outright first. Look at the points of each one separately.', 'Then multiply like with like.'],
      working: [
        { title: 'Rupees for a dollar', text: `${r4(spot[k])} + ${r4(p[k] / 10_000)} = ${r4(f1[k])}` },
        { title: `Dollars for ${aOne(d)}`, text: `${r4(leg[k])} ${up ? '+' : '−'} ${r4(lp[k] / 10_000)} = ${r4(f2[k])}` },
        { title: 'Rupees', text: `${plain(n)} × ${r4(f1[k])} × ${r4(f2[k])} = ${inr(near(answer))}` },
      ],
      explanation: `The points of the dollar rise, those of the ${d.one} ${up ? 'rise too' : 'fall'}. Each quotation is made outright by itself. Then the ${k}s are multiplied.`,
      answer,
      errors: keyed(rng, [
        err(n * wrong[k], `Used the points of the ${d.one} with the wrong sign.`, up ? 'They rise from left to right: add.' : 'They fall from left to right: take off.'),
        err(n * x[o], `Took the ${o}s.`, `The firm ${sells ? 'sells' : 'buys'} twice, so the ${k}s count.`),
        err(n * spot[k] * f2[k], 'Left out the points of the dollar.', 'Both parts are delivered later.'),
        err(n * f1[k] * leg[k], `Left out the points of the ${d.one}.`, 'Both parts are delivered later.'),
        err(n * spot[k] * leg[k], 'Worked with the spot rates.', `Delivery is in ${monthsText(m)}.`),
      ], 4),
    };
  }),
  check(q) {
    const [s, l, p, lp] = [quoteOf(q), quoteOf(q, 1), pointsOf(q), pointsOf(q, 1)];
    const n = grab(q, /(?:receive|pay) \D+([\d,]+\d) for/);
    const k = /will receive/.test(q.prompt.text) ? 'bid' : 'ask';
    const full = (a: Quote, b: Quote) => a[k] + (b.bid < b.ask ? 1 : -1) * b[k] * 0.0001;
    return n * full(s, p) * full(l, lp);
  },
});

// ---------------------------------------------------------------- c7: an open day

interface Period { c: Ccy; spot: Quote; m1: number; m2: number; p1: Quote; p2: Quote; f1: Quote; f2: Quote; up: boolean }
function drawPeriod(rng: Rng, up: boolean): Period {
  // At a discount against the rupee: a currency with higher interest. The question names it only by its quotation.
  const c = up ? rng.pick([USD, EUR, GBP, SGD, JPY]) : USD;
  const [m1, m2] = rng.pick([[1, 2], [2, 3], [3, 4], [1, 3], [5, 6]] as const);
  const spot = drawQuote(rng, c, [0.06, 0.16]);
  const y = rng.int(up ? 16 : 10, up ? 40 : 28) / 1000;
  const [p1, p2] = [drawPoints(rng, spot.bid, m1, up, y), drawPoints(rng, spot.bid, m2, up, y)];
  return { c, spot, m1, m2, p1, p2, f1: outright(spot, p1), f2: outright(spot, p2), up };
}
const span = (p: Period) => (p.m2 - p.m1 === 1 ? `on any day of month ${p.m2}` : `on any day from the end of month ${p.m1} to the end of month ${p.m2}`);
const PERIOD_RULE = 'The bank quotes the rate that is safe for it on each day of the period. The points change evenly between the two dates.';

const openDay = fineTemplate({
  id: 'R15.rate-with-an-open-day',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RATE4('unit'),
  apart: 0.02,
  build: evenly((rng, up) => {
    const p = drawPeriod(rng, up);
    const { c, spot, m1, m2, p1, p2, f1, f2 } = p;
    const [t, sells] = [pickTrader(rng), rng.bool()];
    const answer = optionPeriodRate(f1, f2, sells);
    const k = sells ? 'bid' : 'ask';
    const o = sells ? 'ask' : 'bid';
    const early = answer === f1[k];
    const [wrongDate, sign] = [early ? f2 : f1, up ? 1 : -1];
    return {
      format: RATE4(base(c)),
      text: `${t.firm} ${sells ? 'will receive' : 'must pay'} ${c.many} ${span(p)} and does not know the day. It ${sells ? 'sells' : 'buys'} them forward with an option on the day. The bank quotes ${inRupees(c, spot)} for spot delivery, ${pointsText(p1)} points for ${monthsText(m1)} and ${pointsText(p2)} points for ${monthsText(m2)}. Which rate does the firm get?`,
      conventions: [SAYS(c), `${POINT} ${PERIOD_RULE}`],
      hints: ['Premium or discount?', `On which day of the period is ${c.per === 1 ? `one ${c.one}` : `an amount of ${c.many}`} ${sells ? 'worth least to the bank, which buys' : 'most expensive for the bank, which sells'}?`],
      working: [
        { title: 'Points', text: `They ${up ? 'rise, so there is a premium: add' : 'fall, so there is a discount: take off'}` },
        { title: `${monthsText(m1)} and ${monthsText(m2)}`.replace(/^o/, 'O'), text: `${k === 'bid' ? 'Bids' : 'Asks'}: ${r4(f1[k])} and ${r4(f2[k])}` },
        { title: 'Safe for the bank', text: `The bank ${sells ? 'buys, so the lower one' : 'sells, so the higher one'}: ${rs4(answer)}` },
      ],
      explanation: `The firm may ${sells ? 'deliver' : 'call for the money'} on any day of the period. The bank ${sells ? 'buys' : 'sells'} at a ${up ? 'premium' : 'discount'}, so it ${up ? (sells ? 'gives the premium' : 'asks for the premium') : 'takes off the discount'} up to the ${early ? 'first' : 'last'} day.`,
      answer,
      errors: keyed(rng, [
        err(wrongDate[k], `Took the rate for the ${early ? 'last' : 'first'} day of the period.`, `The bank would ${sells ? 'pay too much' : 'ask too little'} if the firm came on the ${early ? 'first' : 'last'} day.`),
        err((f1[k] + f2[k]) / 2, 'Took the average of both dates.', 'The firm may choose the day that is worst for the bank. An average does not cover this.'),
        err((early ? f1 : f2)[o], `Took the ${o}.`, `The firm ${sells ? 'sells' : 'buys'} ${c.many}, so the ${k} counts.`),
        err(spot[k] - (sign * (early ? p1 : p2)[k]) / 10_000, up ? 'Took the points off.' : 'Added the points.', up ? 'They rise from left to right.' : 'They fall from left to right.'),
        err(spot[k], 'Left the points out.', 'Delivery is later than spot.'),
      ], 3),
    };
  }, 80),
  check(q) {
    const [s, p1, p2] = [quoteOf(q), pointsOf(q), pointsOf(q, 1)];
    const k = /will receive/.test(q.prompt.text) ? 'bid' : 'ask';
    const both = [p1, p2].map((p) => s[k] + (atPremium(p) ? 1 : -1) * p[k] * 0.0001);
    return k === 'bid' ? Math.min(...both) : Math.max(...both);
  },
});

const price = fineTemplate({
  id: 'R15.price-of-an-open-day',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const p = drawPeriod(rng, true);
    const { c, spot, m1, m2, p1, p2, f1, f2 } = p;
    if (c === JPY) return null;
    const [t, sells] = [pickTrader(rng), rng.bool()];
    const n = pickAmount(rng, 60, 400);
    const k = sells ? 'bid' : 'ask';
    // The day turns out to be the one on which a fixed contract would have been better.
    const [fixed, open] = sells ? [f2.bid, f1.bid] : [f1.ask, f2.ask];
    const gap = Math.abs(fixed - open);
    const [day, months] = sells ? ['last', m2] : ['first', m1];
    const answer = n * gap;
    if (!whole(answer)) return null;
    return {
      text: `${t.firm} ${sells ? `will receive ${fc(c, n)}` : `must pay ${fc(c, n)}`} ${span(p)} and ${sells ? 'sells' : 'buys'} the ${c.many} forward with an option on the day. The bank quotes ${inRupees(c, spot)} for spot delivery, ${pointsText(p1)} points for ${monthsText(m1)} and ${pointsText(p2)} points for ${monthsText(m2)}. In the end, the ${sells ? 'money comes' : 'bill is due'} on the ${day} day of the period. How many rupees better would a contract for this day have been?`,
      conventions: [SAYS(c), `${POINT} ${PERIOD_RULE}`],
      hints: ['Which rate does the contract with an open day have?', `Which rate had a contract for the ${day} day?`],
      working: [
        { title: 'Rate with an open day', text: `${r4(spot[k])} + ${r4((sells ? p1.bid : p2.ask) / 10_000)} = ${r4(open)}` },
        { title: `Rate for ${monthsText(months)}`, text: `${r4(spot[k])} + ${r4((sells ? p2.bid : p1.ask) / 10_000)} = ${r4(fixed)}` },
        { title: 'Difference', text: `${plain(n)} × ${r4(gap)} = ${inr(answer)}` },
      ],
      explanation: `This is the price of the open day. No premium is paid in cash, but the bank ${sells ? 'pays the rate of the first day' : 'asks the rate of the last day'}, whenever the firm comes.`,
      answer,
      errors: keyed(rng, [
        err(n * Math.abs(f2[k === 'bid' ? 'ask' : 'bid'] - f1[k === 'bid' ? 'ask' : 'bid']), 'Took the other side of the points.', `The firm ${sells ? 'sells, so the first' : 'buys, so the second'} figures count.`),
        err(n * (sells ? p2.bid : p1.ask) / 10_000, 'Compared the fixed contract with the spot rate.', 'The contract with an open day has a premium too.'),
        err(answer / 2, 'Took half of the difference, as for a day in the middle.', `The money moves on the ${day} day.`),
        err(n * (sells ? p1.bid : p2.ask) / 10_000, 'Compared the contract with the spot rate.', 'It has to be compared with a contract for the right day.'),
        err(n * Math.abs(f2.ask - f1.bid), 'Mixed bid and ask.', 'The firm meets the same side in both contracts.'),
      ], 3),
    };
  }, 40),
  check(q) {
    const [p1, p2] = [pointsOf(q), pointsOf(q, 1)];
    const k = /will receive/.test(q.prompt.text) ? 'bid' : 'ask';
    return near((grab(q, /(?:receive|pay) \D+([\d,]+\d) on/) * Math.abs(p2[k] - p1[k])) / 10_000);
  },
});

export const pointTemplates: Template[] = [deal, broken, quotation, cross, openDay, price].map(twoMarks);
