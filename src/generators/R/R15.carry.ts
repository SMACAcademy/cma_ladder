/** R15 figure templates on fair forward rates, hidden interest rates and covered interest arbitrage (c3 to c6, c8). */
import { borrowAbroad, borrowHome, fairForward, fairForwardYears, forwardBand, grown, impliedForeign, impliedHome, type CarryMarket } from '@/engine/markets/forwardRates';
import type { Quote } from '@/engine/markets/quotations';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { OptionFormat } from '../shared/objective';
import {
  EUR, GBP, HALF_PER_CENT, lands, PAIRS, printed, PERCENT, RATE4, RUPEES, SGD, SIMPLE, USD, aOne, computedTextTemplate, drawQuote, err, evenly, f6, fc, fineTemplate, grab, inRupees, inr, keyed, monthsText, patiently, pct, plain, quoteOf, r4, rateFor, rs4,
  rupeeRate, spotOf, twoMarks, whole, type Ccy,
} from './R15.shared';

const near = (x: number) => roundTo(x, 0);
const p6 = (x: number) => printed(x, 6);
const monthsIn = (q: McqQuestion): number => { const m = /(one month|(\d+) months)/.exec(q.prompt.text) as RegExpExecArray; return m[2] === undefined ? 1 : Number(m[2]); };
const interest = (q: McqQuestion): [number, number] => [grab(q, /([\d.]+)% (?:a year )?on rupees/), grab(q, /([\d.]+)% (?:a year )?on (?!rupees)/)];
const gap = 0.02;
/** Too close to half a rupee: two correct ways of working could round differently. */
const unsure = (x: number) => Math.abs(x - Math.floor(x) - 0.5) < 0.01;

// ---------------------------------------------------------------- c3

const fair = fineTemplate({
  id: 'R15.fair-forward-rate-for-months',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RATE4('unit'),
  apart: gap,
  build: patiently((rng) => {
    const [c, m] = [rng.pick(PAIRS), rng.pick([3, 4, 6, 9, 12])];
    const [s, h, f] = [spotOf(rng, c), rupeeRate(rng), rateFor(rng, c)];
    const t = m / 12;
    const answer = fairForward(s, h, f, t);
    if (!lands((s * p6(grown(h, t))) / p6(grown(f, t)), answer, 4)) return null;
    return {
      format: RATE4(c.sign),
      text: `One ${c.one} costs ${rs4(s)} for spot delivery. Interest is ${pct(h)} on rupees and ${pct(f)} on ${c.many}. Which forward rate for ${m === 12 ? 'one year' : monthsText(m)} leaves no gain to anybody who borrows in one currency and lends in the other?`,
      conventions: [SIMPLE, 'Loans and deposits have the same rate, and there are no charges. Round to four decimal places.'],
      hints: [`What does one rupee grow to in ${m === 12 ? 'a year' : monthsText(m)}, and what does one ${c.one} grow to?`, 'The rate is a price in rupees, so the rupee factor goes on top.'],
      working: [
        { title: 'One rupee grows to', text: `1 + ${toDecimals(h / 100, 4)} × ${m}/12 = ${f6(grown(h, t))}` },
        { title: `One ${c.one} grows to`, text: `1 + ${toDecimals(f / 100, 4)} × ${m}/12 = ${f6(grown(f, t))}` },
        { title: 'Fair forward rate', text: `${r4(s)} × ${f6(grown(h, t))} ÷ ${f6(grown(f, t))} = ${rs4(answer)}` },
      ],
      explanation: `Rupees bring more interest, so ${aOne(c)} must cost more rupees later. Otherwise everybody would borrow ${c.many} and lend rupees.`,
      answer,
      errors: keyed(rng, [
        err((s * grown(f, t)) / grown(h, t), 'Turned the two factors round.', 'This makes the currency with less interest cheaper forward.'),
        err(s * grown(h, t), 'Left out the interest on the other currency.', `${c.many.charAt(0).toUpperCase() + c.many.slice(1)} earn interest as well.`),
        err(m === 12 ? s * grown(h + f, t) : (s * grown(h, 1)) / grown(f, 1), m === 12 ? 'Added the two rates.' : 'Took the interest of a whole year.', m === 12 ? 'The forward rate follows from the gap between them.' : `The money is lent for ${monthsText(m)} only.`),
        err(s / grown(f, t), 'Left out the interest on rupees.', 'The rupees bring interest too, and more of it.'),
        err(s * grown(h + f, t), 'Added the two rates.', 'The forward rate follows from the gap between them.'),
      ], 4),
    };
  }),
  check(q) {
    const [h, f] = interest(q);
    const m = /for one year/.test(q.prompt.text) ? 12 : monthsIn(q);
    return (grab(q, /costs ₹ ([\d.]+\d) for spot/) * (1200 + h * m)) / (1200 + f * m);
  },
});

const years = fineTemplate({
  id: 'R15.fair-forward-rate-for-years',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RATE4('unit'),
  apart: gap,
  build(rng) {
    const [c, n] = [rng.pick(PAIRS), rng.pick([2, 3, 4, 5])];
    const [s, h, f] = [spotOf(rng, c), rupeeRate(rng, 0.5), rateFor(rng, c)];
    const answer = fairForwardYears(s, h, f, n);
    if (!lands((s * p6((1 + h / 100) ** n)) / p6((1 + f / 100) ** n), answer, 4)) return null;
    return {
      format: RATE4(c.sign),
      text: `One ${c.one} costs ${rs4(s)} for spot delivery. Interest for ${n} years is ${pct(h)} a year on rupees and ${pct(f)} a year on ${c.many}. What is the fair forward rate for ${n} years?`,
      conventions: ['Interest is added to the capital once a year. Loans and deposits have the same rate, and there are no charges. Round to four decimal places.'],
      hints: ['Interest on interest counts in both currencies.'],
      working: [
        { title: 'One rupee grows to', text: `${toDecimals(1 + h / 100, 4)} to the power of ${n} = ${f6((1 + h / 100) ** n)}` },
        { title: `One ${c.one} grows to`, text: `${toDecimals(1 + f / 100, 4)} to the power of ${n} = ${f6((1 + f / 100) ** n)}` },
        { title: 'Fair forward rate', text: `${r4(s)} × ${f6((1 + h / 100) ** n)} ÷ ${f6((1 + f / 100) ** n)} = ${rs4(answer)}` },
      ],
      explanation: `Each year the rate goes up by the same factor, ${f6((1 + h / 100) / (1 + f / 100))}. After ${n} years, it has been used ${n} times.`,
      answer,
      errors: keyed(rng, [
        err((s * (1 + (h * n) / 100)) / (1 + (f * n) / 100), 'Reckoned with simple interest.', 'Interest is added to the capital each year.'),
        err((s * (1 + h / 100)) / (1 + f / 100), 'Used the factor of one year only.', `The money is lent for ${n} years.`),
        err(s * ((1 + f / 100) / (1 + h / 100)) ** n, 'Turned the two factors round.', 'The rate is a price in rupees, so the rupee factor goes on top.'),
        err(s * (1 + h / 100) ** n, 'Left out the interest on the other currency.', 'It grows too.'),
        err(s * (1 + (h - f) / 100) ** n, 'Let the rate grow by the difference of the rates.', 'This is close, but the difference must be divided by the growth of the other currency.'),
      ], 3),
    };
  },
  check(q) {
    const [h, f] = interest(q);
    const n = grab(q, /for (\d+) years\?/);
    let v = grab(q, /costs ₹ ([\d.]+\d) for spot/);
    for (let i = 0; i < n; i++) v = (v * (100 + h)) / (100 + f);
    return v;
  },
});

const days = fineTemplate({
  id: 'R15.fair-forward-rate-for-days',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RATE4('unit'),
  apart: 0.004,
  build(rng) {
    const c = rng.pick([USD, USD, EUR]);
    const d = rng.pick([73, 90, 120, 146, 180, 219, 270]);
    const [s, h, f] = [spotOf(rng, c), rupeeRate(rng), rateFor(rng, c)];
    const [t1, t2] = [d / 365, d / 360];
    const answer = (s * grown(h, t1)) / grown(f, t2);
    if (!lands((s * p6(grown(h, t1))) / p6(grown(f, t2)), answer, 4)) return null;
    return {
      format: RATE4(c.sign),
      text: `One ${c.one} costs ${rs4(s)} for spot delivery. Interest is ${pct(h)} a year on rupees, for which a year has 365 days, and ${pct(f)} a year on ${c.many}, for which a year has 360 days. What is the fair forward rate for ${d} days?`,
      conventions: ['Interest is simple and is paid for the exact days. Loans and deposits have the same rate, and there are no charges. Round to four decimal places.'],
      hints: ['Work out the two growth factors one by one, each with its own year.'],
      working: [
        { title: 'One rupee grows to', text: `1 + ${toDecimals(h / 100, 4)} × ${d}/365 = ${f6(grown(h, t1))}` },
        { title: `One ${c.one} grows to`, text: `1 + ${toDecimals(f / 100, 4)} × ${d}/360 = ${f6(grown(f, t2))}` },
        { title: 'Fair forward rate', text: `${r4(s)} × ${f6(grown(h, t1))} ÷ ${f6(grown(f, t2))} = ${rs4(answer)}` },
      ],
      explanation: `The customs of the two money markets differ. A year of 360 days makes the interest on ${c.many} a little higher, and the forward rate a little lower.`,
      answer,
      errors: keyed(rng, [
        err((s * grown(h, t1)) / grown(f, t1), 'Used 365 days for both currencies.', `The year has 360 days for ${c.many}.`),
        err((s * grown(h, t2)) / grown(f, t2), 'Used 360 days for both currencies.', 'The year has 365 days for rupees.'),
        err((s * grown(h, t2)) / grown(f, t1), 'Exchanged the two years.', `365 days belong to rupees, 360 to ${c.many}.`),
        err((s * grown(f, t2)) / grown(h, t1), 'Turned the two factors round.', 'The rate is a price in rupees, so the rupee factor goes on top.'),
        err(s * grown(h - f, t1), 'Let the rate grow by the difference of the rates.', 'The difference must still be divided by the growth of the other currency.'),
      ], 3),
    };
  },
  check(q) {
    const d = grab(q, /for (\d+) days\?/);
    const [h, f] = [grab(q, /is ([\d.]+)% a year on rupees/), grab(q, /and ([\d.]+)% a year on/)];
    return (grab(q, /costs ₹ ([\d.]+\d) for spot/) * (1 + (h * d) / 36_500)) / (1 + (f * d) / 36_000);
  },
});

// ---------------------------------------------------------------- c8: interest hidden in a forward rate

const hidden = fineTemplate({
  id: 'R15.interest-hidden-in-a-forward-rate',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT,
  apart: 0.05,
  build: patiently((rng) => {
    const [c, m, home] = [rng.pick(PAIRS), rng.pick([3, 6, 9, 12]), rng.bool()];
    const [s, h, f] = [spotOf(rng, c), rupeeRate(rng), rateFor(rng, c)];
    const t = m / 12;
    const fwd = roundTo(Math.round(fairForward(s, h, f, t) * 400) / 400, 4);
    const [known, answer] = home ? [f, impliedHome(s, fwd, f, t)] : [h, impliedForeign(s, fwd, h, t)];
    if (answer < 0.3) return null;
    // The printed figures: rupees to four decimals, factors to six.
    const factor = home ? p6(printed(grown(f, t) * fwd, 4) / s) : p6(printed(s * grown(h, t), 4) / fwd);
    if (!lands(((factor - 1) * 1200) / m, answer, 2)) return null;
    const prem = ((fwd / s - 1) / t) * 100;
    const term = m === 12 ? 'one year' : monthsText(m);
    const [k, u] = home ? [c.many, 'rupees'] : ['rupees', c.many];
    return {
      text: `One ${c.one} costs ${rs4(s)} for spot delivery and ${rs4(fwd)} for delivery in ${term}. Interest for this time is ${pct(known)} on ${k}. Which yearly rate on ${u} is hidden in these figures?`,
      conventions: [SIMPLE, 'The forward rate is taken to be fair. Round to two decimal places.'],
      hints: [`Lending ${u} must end like changing them, lending ${k} and changing back.`],
      working: home
        ? [
          { title: `₹ ${r4(s)} lent through ${c.many}`, text: `One ${c.one} grows to ${f6(grown(f, t))} and brings ${f6(grown(f, t))} × ${r4(fwd)} = ₹ ${r4(grown(f, t) * fwd)}` },
          { title: `Growth in ${term}`, text: `${r4(grown(f, t) * fwd)} ÷ ${r4(s)} = ${f6(factor)}` },
          { title: 'Yearly rate', text: `(${f6(factor)} − 1) × 12/${m} = ${PERCENT.text(answer)}` },
        ]
        : [
          { title: `One ${c.one} lent through rupees`, text: `${r4(s)} rupees grow by the factor ${f6(grown(h, t))} to ₹ ${r4(s * grown(h, t))}` },
          { title: 'Changed back', text: `${r4(s * grown(h, t))} ÷ ${r4(fwd)} = ${f6(factor)} ${c.many}` },
          { title: 'Yearly rate', text: `(${f6(factor)} − 1) × 12/${m} = ${PERCENT.text(answer)}` },
        ],
      explanation: `The premium of the ${c.one}, ${PERCENT.text(prem)} a year, shows by how much the two rates differ, but not quite exactly: the interest that is earned must be changed as well.`,
      answer,
      errors: keyed(rng, [
        err(home ? known + prem : known - prem, `${home ? 'Added the premium to' : 'Took the premium off'} the known rate.`, 'This is a good rule of thumb. The exact rate also counts the interest that is changed at the forward rate.'),
        err(home ? known - prem : known + prem, 'Set the premium against the wrong currency.', 'The currency with the premium has the lower interest.'),
        err(Math.abs(prem), 'Gave the premium itself.', 'It is the gap between two interest rates.'),
        err(answer * t, `Left the figure for ${term}.`, 'A yearly rate is asked for.'),
        err((home ? (fwd / s) * grown(f, 1) - 1 : (s / fwd) * grown(h, 1) - 1) * 100, 'Took the interest of a whole year.', `The known rate also works for ${term} only.`),
      ], 3),
    };
  }, 40),
  check(q) {
    const t = q.prompt.text;
    const [s, f] = [grab(q, /costs ₹ ([\d.]+\d) for spot/), grab(q, /and ₹ ([\d.]+\d) for delivery/)];
    const m = /in one year/.test(t) ? 12 : monthsIn(q);
    const k = grab(q, /time is ([\d.]+)% on/);
    return /% on rupees/.test(t) ? ((s * (1200 + k * m)) / f - 1200) / m : ((f * (1200 + k * m)) / s - 1200) / m;
  },
});

const premium = fineTemplate({
  id: 'R15.premium-that-fits-two-interest-rates',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT,
  apart: 0.05,
  build: patiently((rng) => {
    const [c, m] = [rng.pick(PAIRS), rng.pick([3, 6, 9, 12])];
    const [h, f] = [rupeeRate(rng), rateFor(rng, c)];
    const t = m / 12;
    const answer = (h - f) / grown(f, t);
    if (h - f < 2) return null;
    const forPart = printed((grown(h, t) / grown(f, t) - 1) * 100, 4);
    if (!lands((forPart * 12) / m, answer, 2)) return null;
    const part = m === 12 ? 'one year' : monthsText(m);
    return {
      text: `For ${part}, interest is ${pct(h)} on rupees and ${pct(f)} on ${c.many}. The forward rate for ${part} is fair. Which premium in per cent a year does ${aOne(c)} have against the spot rate?`,
      conventions: [SIMPLE, 'Loans and deposits have the same rate, and there are no charges. The premium is reckoned on the spot rate. Round to two decimal places.'],
      hints: [`Take a spot rate of ₹ 100 for ${aOne(c)}. What is the fair forward rate?`],
      working: [
        { title: 'Growth', text: `${f6(grown(h, t))} for a rupee, ${f6(grown(f, t))} for ${aOne(c)}` },
        { title: `Premium for ${part}`, text: `${f6(grown(h, t))} ÷ ${f6(grown(f, t))} − 1 = ${toDecimals((grown(h, t) / grown(f, t) - 1) * 100, 4)}%` },
        { title: 'A year', text: `${toDecimals(forPart, 4)}% × 12/${m} = ${PERCENT.text(answer)}` },
      ],
      explanation: `The premium is a little smaller than the gap of ${PERCENT.text(h - f)}, as the interest on ${c.many} is changed at the forward rate as well. The spot rate itself does not matter.`,
      answer,
      errors: keyed(rng, [
        err(h - f, 'Took the gap between the two rates.', `This is a good rule of thumb. Exactly, it is still divided by the growth of ${aOne(c)}.`),
        err(m === 12 ? (h - f) / 2 : (h - f) * t / grown(f, t), m === 12 ? 'Halved the gap.' : `Left the figure for ${part}.`, m === 12 ? 'The time is a whole year.' : 'A yearly rate is asked for.'),
        err((h - f) / grown(h, t), 'Divided by the growth of the rupee.', `The forward rate is spot × rupee growth ÷ growth of the ${c.one}.`),
        err(h + f, 'Added the two rates.', 'What counts is by how much they differ.'),
        err(h, 'Took the interest on rupees.', `The interest on ${c.many} works in the other direction.`),
      ], 3),
    };
  }, 40),
  check(q) {
    const t = q.prompt.text;
    const m = /^For one year/.test(t) ? 12 : monthsIn(q);
    const [h, f] = [grab(q, /interest is ([\d.]+)% on rupees/), grab(q, /and ([\d.]+)% on/)];
    return ((1200 + h * m) / (1200 + f * m) - 1) * (1200 / m);
  },
});

// ---------------------------------------------------------------- c4 and c5: single rates

interface Case { c: Ccy; m: number; s: number; fwd: number; h: number; f: number; fairRate: number }
/** The forward rate lies above (borrow rupees) or below (borrow abroad) the fair one. */
function drawCase(rng: Parameters<typeof spotOf>[0], above: boolean, wide: readonly [number, number] = [25, 90]): Case {
  const [c, m] = [rng.pick([USD, USD, EUR, GBP, SGD]), rng.pick([3, 6, 12])];
  const [s, h, f] = [spotOf(rng, c), rupeeRate(rng, 0.5), rateFor(rng, c, 0.4)];
  const fairRate = fairForward(s, h, f, m / 12);
  const fwd = roundTo(Math.round(fairRate * (1 + ((above ? 1 : -1) * rng.int(wide[0], wide[1])) / 10_000) * 20) / 20, 4);
  return { c, m, s, fwd, h, f, fairRate };
}
const term = (m: number) => (m === 12 ? 'one year' : monthsText(m));
const marketText = (k: Case) => `One ${k.c.one} costs ${rs4(k.s)} for spot delivery and ${rs4(k.fwd)} for delivery in ${term(k.m)}. Interest is ${pct(k.h)} on rupees and ${pct(k.f)} on ${k.c.many}`;
const readCase = (q: McqQuestion) => {
  const [h, f] = interest(q);
  const m = /in one year/.test(q.prompt.text) ? 12 : monthsIn(q);
  return { s: grab(q, /costs ₹ ([\d.]+\d) for spot/), fwd: grab(q, /and ₹ ([\d.]+\d) for delivery/), rup: 1 + (h * m) / 1200, oth: 1 + (f * m) / 1200 };
};
const FREE = 'Loans and deposits have the same rate, and there are no charges.';

const direction = computedTextTemplate({
  id: 'R15.borrow-here-or-there',
  conceptId: 'c4',
  difficulty: 'medium',
  build: patiently((rng) => {
    const want = rng.pick(['home', 'abroad', 'none'] as const);
    const k = drawCase(rng, want === 'home', want === 'none' ? [0, 0] : [25, 80]);
    const { c } = k;
    if (want === 'none') { k.fwd = roundTo(k.fairRate, 4); }
    const home = `Borrow rupees, lend ${c.many}, sell ${c.many} forward`;
    const abroad = `Borrow ${c.many}, lend rupees, buy ${c.many} forward`;
    const none = 'None: the forward rate is fair';
    const open = k.h > k.f ? `Borrow ${c.many}, lend rupees, sell ${c.many} forward` : `Borrow rupees, lend ${c.many}, buy ${c.many} forward`;
    const right = want === 'home' ? home : want === 'abroad' ? abroad : none;
    const prem = ((k.fwd / k.s - 1) * 1200) / k.m;
    const why = (w: string) => (w === none ? `The fair rate is ${rs4(k.fairRate)}, and the market pays ${rs4(k.fwd)}.` : w === home ? `Dear forward ${c.many} would be needed for this. ${rs4(k.fwd)} is ${want === 'none' ? 'just the fair rate' : 'less than the fair rate'}.` : `Cheap forward ${c.many} would be needed for this. ${rs4(k.fwd)} is ${want === 'none' ? 'just the fair rate' : 'more than the fair rate'}.`);
    const wrong = [home, abroad, none].filter((w) => w !== right) as [string, string];
    const keyW = right === none ? abroad : right === home ? abroad : home;
    return {
      text: `${marketText(k)}. What does a dealer do who wants a gain without risk?`,
      conventions: [SIMPLE, FREE],
      hints: ['Work out the fair forward rate first.', 'Whatever is dear in the market is sold there.'],
      working: [
        { title: 'Fair forward rate', text: `${r4(k.s)} × ${f6(grown(k.h, k.m / 12))} ÷ ${f6(grown(k.f, k.m / 12))} = ${rs4(k.fairRate)}` },
        { title: 'Market', text: `${rs4(k.fwd)}: ${want === 'none' ? 'the same' : want === 'home' ? `${c.many} are dear forward, so sell them` : `${c.many} are cheap forward, so buy them`}` },
        { title: 'Premium against interest', text: `${toDecimals(prem, 2).replace('-', '−')}% a year against a gap in interest of ${toDecimals(k.h - k.f, 2)}%` },
      ],
      explanation: want === 'none' ? 'Lending at home and lending abroad with cover bring the same. The higher interest on rupees alone is no reason to act.' : want === 'home' ? `The dealer needs ${c.many} for delivery later. So they are bought today with borrowed rupees and lent until then.` : `The dealer needs ${c.many} later to pay back a loan, and gets them cheaply through the forward deal.`,
      correct: right,
      errors: [
        ...wrong.map((w) => err(w, w === none ? 'Took the forward rate for fair.' : right === none ? 'Looked at the interest rates only.' : 'Turned the direction round.', why(w), w === keyW || undefined)),
        err(open, 'Mixed up the forward deal.', `Whoever has borrowed ${k.h > k.f ? c.many : 'rupees'} needs ${k.h > k.f ? c.many : 'rupees'} at the end. This deal delivers the other currency.`),
      ],
    };
  }, 60),
  check(q) {
    const k = readCase(q);
    const many = (/on (?!rupees)([A-Za-z ]+)\. What/.exec(q.prompt.text) as RegExpExecArray)[1] as string;
    const x = (k.oth * k.fwd) / k.s / k.rup;
    return Math.abs(x - 1) < 2e-6 ? 'None: the forward rate is fair' : x > 1 ? `Borrow rupees, lend ${many}, sell ${many} forward` : `Borrow ${many}, lend rupees, buy ${many} forward`;
  },
});

const gainHome = fineTemplate({
  id: 'R15.gain-from-a-loan-in-rupees',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const k = drawCase(rng, true);
    const { c, m, s, fwd, h, f } = k;
    const t = m / 12;
    const n = rng.int(2, 12) * 50_000;
    const sum = n * s;
    const [back, owed] = [n * grown(f, t) * fwd, sum * grown(h, t)];
    const answer = back - owed;
    if (answer < 10_000 || unsure(answer) || near(back) - near(owed) !== near(answer)) return null;
    return {
      text: `${marketText(k)}. A dealer borrows ${inr(sum)}, buys ${c.many}, lends them for ${term(m)} and sells capital and interest forward on the first day. What is left at the end after the loan is paid back?`,
      conventions: [SIMPLE, `${FREE} Round the result to the nearest rupee.`],
      hints: [`How many ${c.many} come back with interest?`, 'What do they bring at the forward rate, and what is owed?'],
      working: [
        { title: `Lent in ${c.many}`, text: `${inr(sum)} ÷ ${r4(s)} = ${fc(c, n)}` },
        { title: 'With interest', text: `${plain(n)} × ${f6(grown(f, t))} = ${c.sign} ${toDecimals(n * grown(f, t), 2).replace(/^(\d+)/, (x) => plain(Number(x)))}` },
        { title: 'At the forward rate', text: `${plain(n)} × ${f6(grown(f, t))} × ${r4(fwd)} = ${inr(near(back))}` },
        { title: 'Loan with interest', text: `${plain(sum)} × ${f6(grown(h, t))} = ${inr(near(owed))}` },
        { title: 'Left', text: `${plain(near(back))} − ${plain(near(owed))} = ${inr(near(answer))}` },
      ],
      explanation: `The fair forward rate would be ${rs4(k.fairRate)}. The market pays more, so ${c.many} for later delivery are sold. All four rates were fixed on the first day.`,
      answer,
      errors: keyed(rng, [
        err(n * fwd - owed + n * (grown(f, t) - 1) * s, 'Changed the interest at the spot rate.', 'Capital and interest were both sold forward.'),
        err(m === 12 ? n * fwd - sum * grown(h, t) : n * grown(f, 1) * fwd - sum * grown(h, 1), m === 12 ? 'Left out the interest abroad.' : 'Took the interest of a whole year.', m === 12 ? `${c.many.charAt(0).toUpperCase() + c.many.slice(1)} were lent and grow too.` : `Both loans run for ${term(m)}.`),
        err(back - sum, 'Forgot the interest on the loan.', 'The rupees were borrowed and cost interest.'),
        err(n * (fwd - s), 'Counted the premium only.', 'Interest is earned abroad and paid at home.'),
        err(answer / fwd, 'Gave the gain in the other currency.', 'The loan and the gain are in rupees.'),
        err(n * (fwd - k.fairRate), 'Took the gap to the fair rate for the capital only.', 'The interest is sold at the good rate too.'),
      ], 3),
    };
  }, 40),
  check(q) {
    const k = readCase(q);
    const sum = grab(q, /borrows ₹ ([\d,]+\d),/);
    return near(((sum * k.oth) / k.s) * k.fwd - sum * k.rup);
  },
});

const gainAbroad = fineTemplate({
  id: 'R15.gain-from-a-loan-abroad',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const k = drawCase(rng, false);
    const { c, m, s, fwd, h, f } = k;
    const t = m / 12;
    const n = rng.int(2, 12) * 50_000;
    const [grownRs, owed] = [n * s * grown(h, t), n * grown(f, t) * fwd];
    const answer = grownRs - owed;
    if (answer < 10_000 || unsure(answer) || near(grownRs) - near(owed) !== near(answer)) return null;
    return {
      text: `${marketText(k)}. A dealer borrows ${fc(c, n)}, changes them into rupees, lends these for ${term(m)} and buys forward on the first day the ${c.many} that will be owed. How many rupees are left at the end?`,
      conventions: [SIMPLE, `${FREE} Round the result to the nearest rupee.`],
      hints: ['How many rupees come back with interest?', `How many ${c.many} are owed, and what do they cost at the forward rate?`],
      working: [
        { title: 'Lent in rupees', text: `${plain(n)} × ${r4(s)} = ${inr(n * s)}` },
        { title: 'With interest', text: `${plain(n * s)} × ${f6(grown(h, t))} = ${inr(near(grownRs))}` },
        { title: 'Loan with interest', text: `${plain(n)} × ${f6(grown(f, t))} = ${c.sign} ${toDecimals(n * grown(f, t), 2).replace(/^(\d+)/, (x) => plain(Number(x)))}` },
        { title: 'Bought forward', text: `${plain(n)} × ${f6(grown(f, t))} × ${r4(fwd)} = ${inr(near(owed))}` },
        { title: 'Left', text: `${plain(near(grownRs))} − ${plain(near(owed))} = ${inr(near(answer))}` },
      ],
      explanation: `The fair forward rate would be ${rs4(k.fairRate)}. The market asks less, so it pays to owe ${c.many} later. The higher interest on rupees is only partly eaten up by the premium.`,
      answer,
      errors: keyed(rng, [
        err(grownRs - n * fwd - n * (grown(f, t) - 1) * s, 'Bought the interest at the spot rate.', 'Capital and interest were both bought forward.'),
        err(n * s * grown(h, m === 12 ? 0.5 : 1) - n * grown(f, m === 12 ? 0.5 : 1) * fwd, `Took the interest of ${m === 12 ? 'half a year' : 'a whole year'}.`, `Both loans run for ${term(m)}.`),
        err(grownRs - n * fwd, 'Forgot the interest on the loan.', `${c.many.charAt(0).toUpperCase() + c.many.slice(1)} were borrowed and cost interest.`),
        err(n * s * grown(h - f, t) - n * s, 'Counted the gap in interest only.', `The ${c.many} are dearer on the way back.`),
        err(grownRs - n * s, 'Counted the interest on rupees only.', 'The loan has to be paid back with interest, at the forward rate.'),
        err(n * (k.fairRate - fwd), 'Took the gap to the fair rate for the capital only.', 'The interest is bought at the good rate too.'),
      ], 3),
    };
  }, 40),
  check(q) {
    const k = readCase(q);
    const n = grab(q, /borrows \D+([\d,]+\d),/);
    return near(n * k.s * k.rup - n * k.oth * k.fwd);
  },
});

const units = (c: Ccy): OptionFormat => ({ dp: 0, text: (n) => fc(c, n), roundingNote: 'Sums in the options are rounded to whole units.' });
const toSell = fineTemplate({
  id: 'R15.sum-of-the-forward-deal',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  apart: (a) => a * 0.002,
  build: patiently((rng) => {
    const above = rng.bool();
    const k = drawCase(rng, above);
    const { c, m, s, h, f } = k;
    const t = m / 12;
    const n = rng.int(2, 16) * 50_000;
    const answer = n * grown(f, t);
    if (!whole(answer)) return null;
    return {
      format: units(c),
      text: `${marketText(k)}. A dealer ${above ? `borrows ${inr(n * s)}, buys ${c.many} with them and lends these for ${term(m)}` : `borrows ${fc(c, n)} for ${term(m)}, changes them into rupees and lends these`}. For which sum in ${c.many} must the dealer make the forward deal on the first day, so that nothing is left to chance?`,
      conventions: [SIMPLE, FREE],
      hints: [above ? `How many ${c.many} will come in on the last day?` : `How many ${c.many} will be owed on the last day?`],
      working: [
        ...(above ? [{ title: `Lent in ${c.many}`, text: `${inr(n * s)} ÷ ${r4(s)} = ${fc(c, n)}` }] : [{ title: 'Loan', text: fc(c, n) }]),
        { title: 'With interest', text: `${plain(n)} × ${f6(grown(f, t))} = ${fc(c, answer)}` },
        { title: 'Forward deal', text: `${above ? 'Sell' : 'Buy'} ${fc(c, answer)}` },
      ],
      explanation: `The interest is certain on the first day, so it can be covered together with the capital. The interest on ${c.many} counts, and not the interest on rupees.`,
      answer,
      errors: keyed(rng, [
        err(n, 'Left out the interest.', `${fc(c, answer - n)} of interest would bear the risk of the rate.`),
        err(n * grown(h, t), 'Took the interest on rupees.', `The forward deal is about ${c.many}, which bear ${pct(f)}.`),
        err(m === 12 ? n * grown(f, 0.5) : n * grown(f, 1), `Took the interest of ${m === 12 ? 'half a year' : 'a whole year'}.`, `The money is lent for ${term(m)}.`),
        err(n * grown(h - f, t), 'Took the gap between the two rates.', 'The gap says something about the forward rate, but not about this sum.'),
        err((n * grown(h, t)) / grown(f, t), 'Used the factor of the forward rate.', 'The sum grows with its own interest.'),
      ], 4),
    };
  }, 60),
  check(q) {
    const k = readCase(q);
    const t = q.prompt.text;
    const n = /borrows ₹/.test(t) ? grab(q, /borrows ₹ ([\d,]+\d),/) / k.s : grab(q, /borrows \D+([\d,]+\d) for/);
    return near(n * k.oth);
  },
});

// ---------------------------------------------------------------- c6: with both sides of every rate

const moneyText = (h: { loan: number; deposit: number }, f: { loan: number; deposit: number }, c: Ccy) => `For loans, banks ask ${pct(h.loan)} on rupees and ${pct(f.loan)} on ${c.many}. For deposits, they pay ${pct(h.deposit)} on rupees and ${pct(f.deposit)} on ${c.many}`;
const TWO = (c: Ccy) => `The quotations give the rupees for one ${c.one}. Bid and ask are the rates of the banks.`;
function drawMarket(rng: Parameters<typeof spotOf>[0]): Omit<CarryMarket, 'forward'> & { c: Ccy; m: number } {
  const [c, m] = [rng.pick([USD, USD, EUR, GBP]), rng.pick([3, 6, 12])];
  const [h, f] = [rupeeRate(rng, 0.5), rateFor(rng, c, 0.2)];
  return { c, m, t: m / 12, spot: drawQuote(rng, c, [0.03, 0.08]), home: { loan: roundTo(h + rng.pick([0.2, 0.3, 0.4]), 2), deposit: h }, foreign: { loan: roundTo(f + rng.pick([0.2, 0.3, 0.4]), 2), deposit: f } };
}
const readMarket = (q: McqQuestion) => {
  const t = q.prompt.text;
  const l = /ask ([\d.]+)% on rupees and ([\d.]+)% on/.exec(t) as RegExpExecArray;
  const d = /pay ([\d.]+)% on rupees and ([\d.]+)% on/.exec(t) as RegExpExecArray;
  const m = /one year/.test(t) ? 12 : monthsIn(q);
  const g = (x: string | undefined) => 1 + (Number(x) * m) / 1200;
  return { homeLoan: g(l[1]), foreignLoan: g(l[2]), homeDep: g(d[1]), foreignDep: g(d[2]) };
};

const twoSided = fineTemplate({
  id: 'R15.covered-arbitrage-with-both-sides',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: evenly((rng, atHome) => {
    const k = drawMarket(rng);
    const { c, m, t, spot, home, foreign } = k;
    const band = forwardBand(k);
    const g = rng.int(8, 30) * 0.0125;
    const w = rng.int(4, 10) * 0.0125;
    const edge = atHome ? Math.ceil(band.high * 80) / 80 + g : Math.floor(band.low * 80) / 80 - g;
    const forward: Quote = atHome ? { bid: roundTo(edge, 4), ask: roundTo(edge + w, 4) } : { bid: roundTo(edge - w, 4), ask: roundTo(edge, 4) };
    const full: CarryMarket = { spot, forward, home, foreign, t };
    const sum = rng.int(2, 12) * 50_00_000;
    const n = rng.int(2, 12) * 50_000;
    const answer = atHome ? borrowHome(sum, full) : borrowAbroad(n, full) * forward.ask;
    if (answer < 10_000 || unsure(answer)) return null;
    const flip: CarryMarket = { ...full, spot: { bid: spot.ask, ask: spot.bid }, forward: { bid: forward.ask, ask: forward.bid } };
    const rates: CarryMarket = { ...full, home: { loan: home.deposit, deposit: home.loan }, foreign: { loan: foreign.deposit, deposit: foreign.loan } };
    const run = (x: CarryMarket) => (atHome ? borrowHome(sum, x) : borrowAbroad(n, x) * x.forward.ask);
    const v = atHome ? sum / spot.ask : n * spot.bid;
    const [comes, goes] = atHome ? [v * grown(foreign.deposit, t) * forward.bid, sum * grown(home.loan, t)] : [v * grown(home.deposit, t), n * grown(foreign.loan, t) * forward.ask];
    if (near(comes) - near(goes) !== near(answer)) return null;
    return {
      text: `Banks quote ${inRupees(c, spot)} for spot delivery, and ${inRupees(c, forward)} for ${term(m)}. ${moneyText(home, foreign, c)}. A dealer ${atHome ? `borrows ${inr(sum)}, lends ${c.many} and sells capital and interest forward` : `borrows ${fc(c, n)}, lends rupees and buys forward the ${c.many} that will be owed`}. How many rupees are left at the end?`,
      conventions: [TWO(c), `${SIMPLE} There are no charges. Do not round between the steps. Round the result to the nearest rupee.`],
      hints: ['The dealer is the customer in all four deals: which side of each rate counts?'],
      working: atHome
        ? [
          { title: `${c.many.charAt(0).toUpperCase() + c.many.slice(1)} bought at the spot ask`, text: `${inr(sum)} at ${r4(spot.ask)}: about ${fc(c, near(v))}` },
          { title: 'Lent at the deposit rate, sold at the forward bid', text: `${plain(sum)} ÷ ${r4(spot.ask)} × ${f6(grown(foreign.deposit, t))} × ${r4(forward.bid)} = ${inr(near(v * grown(foreign.deposit, t) * forward.bid))}` },
          { title: 'Loan at the loan rate', text: `${plain(sum)} × ${f6(grown(home.loan, t))} = ${inr(near(sum * grown(home.loan, t)))}` },
          { title: 'Left', text: `${plain(near(comes))} − ${plain(near(goes))} = ${inr(near(answer))}` },
        ]
        : [
          { title: `${c.many.charAt(0).toUpperCase() + c.many.slice(1)} sold at the spot bid`, text: `${plain(n)} × ${r4(spot.bid)} = ${inr(near(v))}` },
          { title: 'Lent at the deposit rate', text: `${plain(n)} × ${r4(spot.bid)} × ${f6(grown(home.deposit, t))} = ${inr(near(v * grown(home.deposit, t)))}` },
          { title: 'Loan at the loan rate, bought at the forward ask', text: `${plain(n)} × ${f6(grown(foreign.loan, t))} × ${r4(forward.ask)} = ${inr(near(n * grown(foreign.loan, t) * forward.ask))}` },
          { title: 'Left', text: `${plain(near(comes))} − ${plain(near(goes))} = ${inr(near(answer))}` },
        ],
      explanation: `The dealer buys at an ask, sells at a bid, borrows at the higher and lends at the lower rate. A gain is left all the same, as the forward ${atHome ? 'bid' : 'ask'} lies ${atHome ? `above ${r4(band.high)}` : `below ${r4(band.low)}`}.`,
      answer,
      errors: keyed(rng, [
        err(run(rates), 'Exchanged the rates for loans and deposits.', 'A customer pays the higher rate on a loan and gets the lower one on a deposit.'),
        err(run(flip), 'Took the wrong side of both quotations.', 'A customer buys at the ask and sells at the bid.'),
        err(run({ ...rates, spot: flip.spot, forward: flip.forward }), 'Took the side of the bank everywhere.', 'The dealer is the customer in all four deals.'),
        err(run({ ...full, spot: flip.spot }), 'Took the wrong side of the spot quotation.', `The dealer ${atHome ? 'buys at the ask' : 'sells at the bid'}.`),
        err(run({ ...full, home: { loan: home.deposit, deposit: home.loan } }), 'Took the wrong rate for rupees.', atHome ? 'The rupees are borrowed.' : 'The rupees are lent to a bank.'),
        err(answer / 2, 'Halved the gain.', 'The whole gap belongs to the dealer.'),
      ], 2),
    };
  }, 120),
  check(q) {
    const [s, f] = [quoteOf(q), quoteOf(q, 1)];
    const r = readMarket(q);
    if (/borrows ₹/.test(q.prompt.text)) { const sum = grab(q, /borrows ₹ ([\d,]+\d),/); return near(((sum * r.foreignDep) / s.ask) * f.bid - sum * r.homeLoan); }
    const n = grab(q, /borrows \D+([\d,]+\d),/);
    return near(n * s.bid * r.homeDep - n * r.foreignLoan * f.ask);
  },
});

const limit = fineTemplate({
  id: 'R15.forward-rate-at-which-a-gain-begins',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RATE4('unit'),
  apart: 0.004,
  build: evenly((rng, high) => {
    const k = drawMarket(rng);
    const { c, m, t, spot, home, foreign } = k;
    const band = forwardBand(k);
    const answer = high ? band.high : band.low;
    const f = (s: number, a: number, b: number) => (s * grown(a, t)) / grown(b, t);
    return {
      format: RATE4(c.sign),
      text: `Banks quote ${inRupees(c, spot)} for spot delivery. ${moneyText(home, foreign, c)}. The terms hold for ${term(m)}. ${high ? `Above which forward bid does it pay to borrow rupees and lend ${c.many} with cover?` : `Below which forward ask does it pay to borrow ${c.many} and lend rupees with cover?`}`,
      conventions: [TWO(c), `${SIMPLE} There are no charges. Round to four decimal places.`],
      hints: [high ? `What do ${c.many} cost today? What is paid for the rupees, and what do the ${c.many} earn?` : `What do ${c.many} bring today? What do the rupees earn, and what is paid for the ${c.many}?`],
      working: [
        { title: 'Rates that count', text: high ? `Spot ask ${r4(spot.ask)}, rupee loan ${pct(home.loan)}, deposit in ${c.many} ${pct(foreign.deposit)}` : `Spot bid ${r4(spot.bid)}, rupee deposit ${pct(home.deposit)}, loan in ${c.many} ${pct(foreign.loan)}` },
        { title: 'Limit', text: `${r4(high ? spot.ask : spot.bid)} × ${f6(grown(high ? home.loan : home.deposit, t))} ÷ ${f6(grown(high ? foreign.deposit : foreign.loan, t))} = ${rs4(answer)}` },
      ],
      explanation: `Between ${r4(band.low)} and ${r4(band.high)}, nobody gains in either direction. Spreads and the gap between loan and deposit rates open this range.`,
      answer,
      errors: keyed(rng, [
        err(high ? band.low : band.high, 'Worked out the limit of the other direction.', high ? `This is the ask below which ${c.many} are borrowed.` : 'This is the bid above which rupees are borrowed.'),
        err(high ? f(spot.ask, home.deposit, foreign.loan) : f(spot.bid, home.loan, foreign.deposit), 'Exchanged the rates for loans and deposits.', 'A customer borrows at the higher and lends at the lower rate.'),
        err(high ? f(spot.bid, home.loan, foreign.deposit) : f(spot.ask, home.deposit, foreign.loan), `Took the spot ${high ? 'bid' : 'ask'}.`, high ? `The dealer buys ${c.many} at the ask.` : `The dealer sells ${c.many} at the bid.`),
        err(f((spot.bid + spot.ask) / 2, (home.loan + home.deposit) / 2, (foreign.loan + foreign.deposit) / 2), 'Worked with averages.', 'No customer deals at an average.'),
        err(high ? f(spot.ask, home.loan, foreign.loan) : f(spot.bid, home.deposit, foreign.deposit), `Took the wrong rate for ${c.many}.`, high ? 'They are lent, so the deposit rate counts.' : 'They are borrowed, so the loan rate counts.'),
      ], 4),
    };
  }),
  check(q) {
    const s = quoteOf(q);
    const r = readMarket(q);
    return /Above which/.test(q.prompt.text) ? (s.ask * r.homeLoan) / r.foreignDep : (s.bid * r.homeDep) / r.foreignLoan;
  },
});

export const carryTemplates: Template[] = [fair, years, days, hidden, premium, direction, gainHome, gainAbroad, toSell, twoSided, limit].map(twoMarks);
