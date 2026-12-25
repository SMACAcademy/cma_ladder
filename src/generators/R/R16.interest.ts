/** R16 figure templates on interest: Fisher effect in one country and between two, expected spot rate, open loans and deposits, inflation to forward rate (c4, c5, c6). */
import { changePct, openReturn, paceRate, sameRealAbroad } from '@/engine/markets/parity';
import { realRate } from '@/engine/finance/timeValue';
import { moneyRate } from '@/engine/investment/inflation';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  FOUR, GIVES, PERCENT, RATE4, TWO, YEARLY, aOne, err, evenly, fineTemplate, grab, growthText, inflAbroad, inflIndia, keyed, p2, patiently, pct, pickTrader, placeOf, r4, rateFor, rs4, rupeeRate, spotOf, twoMarks, PAIRS,
} from './R16.shared';

const spotIn = (q: Parameters<typeof grab>[0]) => grab(q, /costs ₹ ([\d.]+\d)/);

// ---------------------------------------------------------------- c5

const nominal = fineTemplate({
  id: 'R16.interest-that-pays-for-inflation',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  apart: 0.03,
  build: patiently((rng) => {
    const back = rng.bool(0.4);
    const [a, i] = [rng.int(4, 16) / 4, rng.int(8, 18) / 2];
    if (Math.abs(a - i) < 0.6) return null;
    const n = moneyRate(a, i);
    if (back) {
      const m = roundTo(n, 1);
      const real = realRate(m, i);
      if (real < 0.5 || Math.abs(m - i - real) < 0.05) return null;
      return {
        text: `Bonds of a government bring ${pct(m)} a year. Lenders expect prices to rise by ${pct(i)} a year. Which real rate do they expect, according to the exact form of the Fisher effect?`,
        conventions: [TWO],
        hints: ['What does ₹ 100 become, and what do goods for ₹ 100 cost then?'],
        working: [{ title: 'Real rate', text: `${growthText(m)} ÷ ${growthText(i)} − 1 = ${p2(real)}` }],
        explanation: `₹ 100 grows to ₹ ${roundTo(100 + m, 2)}, but goods for ₹ 100 then cost ₹ ${roundTo(100 + i, 2)}. The rest is the gain in goods, a little less than ${pct(roundTo(m - i, 2))}.`,
        answer: real,
        errors: keyed(rng, [
          err(m - i, 'Took one rate off the other.', 'This is the rule of thumb. The gain of the lender loses worth too.'),
          err(moneyRate(m, i), 'Multiplied the growth factors.', 'This would add inflation a second time.'),
          err((m - i) / (1 + m / 100), 'Divided by the growth of the money.', 'Divide by the growth of prices.'),
          err(i, 'Gave inflation.', 'The real rate is what is left after it.'),
          err((m - i) / 2, 'Halved the difference.', 'The whole of it belongs to the lender.'),
        ], 3),
      };
    }
    return {
      text: `Lenders in a country want a real gain of ${pct(a)} a year. They expect prices to rise by ${pct(i)} a year. Which nominal rate follows from the exact form of the Fisher effect?`,
      conventions: [TWO],
      hints: ['The lender must be able to buy more goods at the end, at higher prices.'],
      working: [{ title: 'Nominal rate', text: `${growthText(a)} × ${growthText(i)} − 1 = ${p2(n)}` }],
      explanation: `The rule of thumb gives ${pct(roundTo(a + i, 2))}. The small rest pays for the loss in worth of the real gain itself.`,
      answer: n,
      errors: keyed(rng, [
        err(a + i, 'Added both rates.', 'This is the rule of thumb. The exact form multiplies the growth factors.'),
        err(((1 + i / 100) / (1 + a / 100) - 1) * 100, 'Divided the growth factors.', 'This would find a real rate.'),
        err(i, 'Gave inflation only.', 'Lenders would gain nothing in goods.'),
        err(moneyRate(a, i) + a, 'Counted the real gain twice.', 'It is contained in the first factor already.'),
        err(moneyRate(moneyRate(a, i), 1), 'Added one per cent for safety.', 'The rule knows no such addition.'),
      ], 4),
    };
  }, 60),
  check(q) {
    const t = q.prompt.text;
    const i = grab(q, /rise by ([\d.]+)%/);
    return /real gain of/.test(t) ? ((100 + grab(q, /gain of ([\d.]+)%/)) * (100 + i)) / 100 - 100 : ((100 + grab(q, /bring ([\d.]+)%/)) * 100) / (100 + i) - 100;
  },
});

const abroad = fineTemplate({
  id: 'R16.interest-abroad-with-the-same-real-rate',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  apart: 0.03,
  build: patiently((rng) => {
    const c = rng.pick(PAIRS);
    const [h, f] = [inflIndia(rng), inflAbroad(rng)];
    const m = roundTo(h + rng.int(6, 16) / 4, 2);
    if (h - f < 1.5) return null;
    const real = realRate(m, h);
    const answer = sameRealAbroad(m, h, f);
    return {
      text: `Interest in India is ${pct(m)} a year, and expected inflation is ${pct(h)}. In ${placeOf(c)}, inflation of ${pct(f)} is expected. Lenders want the same real rate in both countries. Which nominal rate should be paid in ${placeOf(c)}?`,
      conventions: [`Use the exact form of the Fisher effect. ${TWO}`],
      hints: ['Find the real rate in India first.'],
      working: [
        { title: 'Real rate', text: `${growthText(m)} ÷ ${growthText(h)} = ${growthText(real)}, so ${p2(real)}` },
        { title: `Nominal rate in ${placeOf(c)}`, text: `${growthText(m)} ÷ ${growthText(h)} × ${growthText(f)} − 1 = ${p2(answer)}` },
      ],
      explanation: `The real rate is the same. The gap of ${p2(m - answer)} between the nominal rates mirrors the gap in inflation of ${pct(h - f)}.`,
      answer,
      errors: keyed(rng, [
        err(m - (h - f), 'Took the gap in inflation off.', 'This is a good rule of thumb. The exact form uses growth factors.'),
        err(moneyRate(m, h - f), 'Added the gap in inflation.', `Prices rise more slowly in ${placeOf(c)}, so lenders ask for less.`),
        err(real, 'Stopped at the real rate.', 'Lenders want to be paid for inflation too.'),
        err(moneyRate(real, h), 'Went back to Indian inflation.', `In ${placeOf(c)}, inflation is ${pct(f)}.`),
        err(moneyRate(m, f), 'Put inflation abroad on top of the Indian rate.', 'The Indian rate already pays for Indian inflation.'),
      ], 4),
    };
  }, 40),
  check(q) {
    const [m, h, f] = [grab(q, /India is ([\d.]+)%/), grab(q, /inflation is ([\d.]+)%/), grab(q, /inflation of ([\d.]+)%/)];
    return ((100 + m) * (100 + f)) / (100 + h) - 100;
  },
});

// ---------------------------------------------------------------- c6

const expected = fineTemplate({
  id: 'R16.spot-rate-that-interest-lets-expect',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RATE4('unit'),
  apart: 0.02,
  build: patiently((rng) => {
    const [c, n] = [rng.pick(PAIRS), rng.pick([1, 2, 3])];
    const [s, h, f] = [spotOf(rng, c), rupeeRate(rng, 0.5), rateFor(rng, c)];
    const answer = paceRate(s, h, f, n);
    return {
      format: RATE4(c.sign),
      text: `One ${c.one} costs ${rs4(s)}. Interest for ${n === 1 ? 'one year' : `${n} years`} is ${pct(h)} a year on rupees and ${pct(f)} a year on ${c.many}. Which spot rate does the international Fisher effect let you expect in ${n === 1 ? 'one year' : `${n} years`}?`,
      conventions: [GIVES(c), `${YEARLY} ${FOUR}`],
      hints: ['A lender who does not cover should on average earn the same in both currencies.'],
      working: [{ title: 'Expected spot rate', text: `${r4(s)} × ${n === 1 ? `${growthText(h)} ÷ ${growthText(f)}` : `(${growthText(h)} ÷ ${growthText(f)}) to the power of ${n}`} = ${rs4(answer)}` }],
      explanation: `The rupee has more interest and is expected to lose. The ${c.one} would rise by ${p2(changePct(s, answer))}. The rate is an expectation, and nobody can deal at it today.`,
      answer,
      errors: keyed(rng, [
        err(paceRate(s, f, h, n), 'Turned the two rates round.', 'The currency with more interest is expected to fall, and not to rise.'),
        err(s * (1 + h / 100) ** n, 'Left out interest abroad.', `${c.many.charAt(0).toUpperCase() + c.many.slice(1)} grow too.`),
        err(n === 1 ? s * (1 + (h + f) / 100) : paceRate(s, h, f), n === 1 ? 'Added both rates.' : 'Stopped after one year.', n === 1 ? 'What counts is the gap between them.' : `The gap works in each of ${n} years.`),
        err(s / (1 + f / 100) ** n, 'Left out interest on rupees.', 'Rupees grow too, and by more.'),
        err(s, 'Expected no change.', 'Then lending in rupees would always bring more, and nobody would lend abroad.'),
      ], 4),
    };
  }),
  check(q) {
    const n = /in one year\?/.test(q.prompt.text) ? 1 : grab(q, /expect in (\d) years/);
    return spotIn(q) * ((100 + grab(q, /([\d.]+)% a year on rupees/)) / (100 + grab(q, /([\d.]+)% a year on (?!rupees)/))) ** n;
  },
});

const open = fineTemplate({
  id: 'R16.cost-of-an-open-loan-abroad',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  apart: 0.05,
  build: evenly((rng, up) => {
    const [t, c, loan] = [pickTrader(rng), rng.pick(PAIRS), rng.bool()];
    const [s, h, f] = [spotOf(rng, c), rupeeRate(rng, 0.5), rateFor(rng, c)];
    // A fall stays smaller than the interest, so that the rate in rupees is above nil.
    if (!up && f < 2.4) return null;
    const later = roundTo(s * (1 + (up ? rng.int(12, 90) : -rng.int(9, Math.round(f * 10) - 9)) / 1000), 1);
    const answer = openReturn(f, s, later);
    const move = changePct(s, later);
    if (Math.abs(answer) < 0.6 || Math.abs(move) < 0.8) return null;
    return {
      text: `${t.firm} ${loan ? 'borrowed' : 'lent'} ${c.many} for one year at ${pct(f)}, when one ${c.one} cost ${rs4(s)}. It did not cover. At the end, one ${c.one} costs ${rs4(later)}. ${loan ? 'Which rate has the firm paid, reckoned in rupees' : 'Which rate has the firm earned, reckoned in rupees'}?`,
      conventions: [GIVES(c), `Interest is paid at the end, together with the capital. ${TWO}`],
      hints: [`Follow ₹ ${r4(s)}: one ${c.one} at the start.`],
      working: [
        { title: `One ${c.one} grows to`, text: growthText(f) },
        { title: 'In rupees', text: `${growthText(f)} × ${r4(later)} = ₹ ${r4((1 + f / 100) * later)}` },
        { title: 'Rate', text: `${r4((1 + f / 100) * later)} ÷ ${r4(s)} − 1 = ${p2(answer)}` },
      ],
      explanation: `The ${c.one} has ${up ? 'risen' : 'fallen'} by ${p2(Math.abs(move))}, and this works on capital and interest. A rupee ${loan ? 'loan' : 'deposit'} at ${pct(h)} would have ${loan ? 'cost' : 'brought'} ${answer < h ? 'more' : 'less'}.`,
      answer,
      errors: keyed(rng, [
        err(f + move, 'Added interest and change of the rate.', 'This is close, but the interest is changed at the new rate as well.'),
        err(openReturn(f, later, s), 'Turned the change of the rate round.', `The ${c.one} has ${up ? 'risen' : 'fallen'}, so the ${loan ? 'loan costs' : 'deposit brings'} ${up ? 'more' : 'less'}.`),
        err(((1 + f / 100) ** 2 * (later / s) - 1) * 100, 'Counted the interest twice.', 'It runs for one year and is changed once, together with the capital.'),
        err(f, 'Took the rate in the other currency.', 'The capital has changed its worth in rupees.'),
        err(move, 'Took the change of the rate only.', 'Interest comes on top.'),
        err(f - move, 'Took the change of the rate off.', `${up ? 'A dearer' : 'A cheaper'} ${c.one} makes the rate in rupees ${up ? 'higher' : 'lower'}.`),
      ], 3),
    };
  }, 60),
  check(q) {
    const [f, a, b] = [grab(q, /for one year at ([\d.]+)%/), grab(q, /cost ₹ ([\d.]+\d)/), grab(q, /costs ₹ ([\d.]+\d)/)];
    return (b * (100 + f)) / a - 100;
  },
});

const balance = fineTemplate({
  id: 'R16.rate-at-which-an-open-loan-costs-the-same',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RATE4('unit'),
  apart: 0.02,
  build: patiently((rng) => {
    const [t, c, n] = [pickTrader(rng), rng.pick(PAIRS), rng.pick([1, 2, 3])];
    const [s, h, f] = [spotOf(rng, c), rupeeRate(rng, 0.5), rateFor(rng, c)];
    const fee = rng.pick([1, 1.5, 2]);
    // The fee is a part of the loan that is kept back when it is paid out.
    const got = 1 - fee / 100;
    const answer = (s * got * (1 + h / 100) ** n) / (1 + f / 100) ** n;
    if (answer <= s) return null;
    return {
      format: RATE4(c.sign),
      text: `${t.firm} needs rupees for ${n === 1 ? 'one year' : `${n} years`}. A loan in rupees costs ${pct(h)} a year. A loan in ${c.many} costs ${pct(f)} a year, but the bank keeps back ${pct(fee)} of the sum as a fee when it pays it out. One ${c.one} costs ${rs4(s)} now. The loan would not be covered. Up to which rate at the end is the loan in ${c.many} the cheaper one?`,
      conventions: [GIVES(c), `Interest and capital are paid at the end. Interest is due on the full sum. ${YEARLY} ${FOUR}`],
      hints: [`How many rupees does the firm get today for a debt of one ${c.one}?`, 'What would a rupee loan for this sum cost at the end?'],
      working: [
        { title: `Received for a debt of one ${c.one}`, text: `${r4(s)} × ${(got).toLocaleString('en-IN', { minimumFractionDigits: 3 })} = ₹ ${r4(s * got)}` },
        { title: 'A rupee loan for this would grow to', text: `${r4(s)} × ${1 - fee / 100} × ${growthText(h)}${n === 1 ? '' : ` to the power of ${n}`} = ₹ ${r4(s * got * (1 + h / 100) ** n)}` },
        { title: `The debt of one ${c.one} grows to`, text: `${growthText(f)}${n === 1 ? '' : ` to the power of ${n} = ${growthText(((1 + f / 100) ** n - 1) * 100)}`}` },
        { title: 'Rate of balance', text: `${r4(s)} × ${1 - fee / 100} × ${n === 1 ? `${growthText(h)} ÷ ${growthText(f)}` : `(${growthText(h)} ÷ ${growthText(f)}) to the power of ${n}`} = ${rs4(answer)}` },
      ],
      explanation: `The ${c.one} may rise by ${p2(changePct(s, answer))}. Without the fee, it could reach ${rs4(paceRate(s, h, f, n))}, which is just the rate that the international Fisher effect expects. So on average the cheap loan is no gift.`,
      answer,
      errors: keyed(rng, [
        err(paceRate(s, h, f, n), 'Left out the fee.', `The firm gets only ${pct(100 - fee)} of its debt.`),
        err(paceRate(s, h, f, n) * (2 - got), 'Took the fee for an advantage.', 'It makes the foreign loan dearer, so the rate may rise by less.'),
        err(n === 1 ? s * got * (1 + (h - f) / 100) : paceRate(s, h, f) * got, n === 1 ? 'Used the difference of the rates.' : 'Counted one year only.', n === 1 ? 'The growth factors must be divided.' : `Interest runs for ${n} years.`),
        err(s * got, 'Left out the interest.', 'The gap in interest leaves room for a dearer currency.'),
        err(s, 'Took the rate of today.', 'The gap in interest leaves room for a dearer currency.'),
      ], 3),
    };
  }, 60),
  check(q) {
    const n = /rupees for one year/.test(q.prompt.text) ? 1 : grab(q, /rupees for (\d) years/);
    return grab(q, /costs ₹ ([\d.]+\d) now/) * (1 - grab(q, /keeps back ([\d.]+)%/) / 100) * ((100 + grab(q, /in rupees costs ([\d.]+)%/)) / (100 + grab(q, /A loan in (?!rupees)[A-Za-z ]+ costs ([\d.]+)%/))) ** n;
  },
});

// ---------------------------------------------------------------- c4

const chain = fineTemplate({
  id: 'R16.from-inflation-to-the-forward-rate',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RATE4('unit'),
  apart: 0.015,
  build: patiently((rng) => {
    const c = rng.pick(PAIRS);
    const s = spotOf(rng, c);
    const [h, f] = [inflIndia(rng), inflAbroad(rng)];
    const [a, b] = [rng.int(4, 12) / 4, rng.int(2, 10) / 4];
    if (h - f < 1 || Math.abs(a - b) < 0.5) return null;
    const [nh, nf] = [moneyRate(a, h), moneyRate(b, f)];
    const answer = paceRate(s, nh, nf);
    return {
      format: RATE4(c.sign),
      text: `One ${c.one} costs ${rs4(s)}. Lenders want a real gain of ${pct(a)} in India and ${pct(b)} in ${placeOf(c)}. They expect inflation of ${pct(h)} in India and ${pct(f)} in ${placeOf(c)}. The Fisher effect and interest rate parity hold. What is the forward rate for one year?`,
      conventions: [GIVES(c), `Do not round between the steps. ${FOUR}`],
      hints: ['Find both nominal rates first.', 'Then use interest rate parity.'],
      working: [
        { title: 'Interest in India', text: `${growthText(a)} × ${growthText(h)} = ${growthText(nh)}` },
        { title: `Interest in ${placeOf(c)}`, text: `${growthText(b)} × ${growthText(f)} = ${growthText(nf)}` },
        { title: 'Forward rate', text: `${r4(s)} × ${growthText(a)} × ${growthText(h)} ÷ (${growthText(b)} × ${growthText(f)}) = ${rs4(answer)}` },
      ],
      explanation: `Inflation alone would give ${rs4(paceRate(s, h, f))}. The real rates differ too, and so forward rate and purchasing power parity do not agree here.`,
      answer,
      errors: keyed(rng, [
        err(paceRate(s, h, f), 'Used inflation only.', 'The forward rate follows from nominal interest, and the real rates differ.'),
        err(paceRate(s, a, b), 'Used the real rates only.', 'Lenders are paid for inflation as well.'),
        err(paceRate(s, nf, nh), 'Turned the two rates round.', 'The currency with less interest has the forward premium.'),
        err(paceRate(s, moneyRate(b, h), moneyRate(a, f)), 'Exchanged the real rates.', `${pct(a)} belongs to India and ${pct(b)} to ${placeOf(c)}.`),
        err(s * (1 + nh / 100), 'Left out interest abroad.', `${c.many.charAt(0).toUpperCase() + c.many.slice(1)} grow too.`),
      ], 3),
    };
  }, 60),
  check(q) {
    const [a, b, h, f] = [grab(q, /gain of ([\d.]+)% in India/), grab(q, /gain of [\d.]+% in India and ([\d.]+)%/), grab(q, /inflation of ([\d.]+)% in India/), grab(q, /inflation of [\d.]+% in India and ([\d.]+)%/)];
    return (spotIn(q) * (100 + a) * (100 + h)) / ((100 + b) * (100 + f));
  },
});

const interestFromForward = fineTemplate({
  id: 'R16.interest-at-home-from-the-parity',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  apart: 0.05,
  build: patiently((rng) => {
    const c = rng.pick(PAIRS);
    const [s, prem, f] = [spotOf(rng, c), rng.int(20, 60) / 10, rateFor(rng, c)];
    const answer = moneyRate(prem, f);
    return {
      text: `The forward rate for one year lies ${pct(prem)} above the spot rate of ${rs4(s)} for one ${c.one}. ${c.many.charAt(0).toUpperCase() + c.many.slice(1)} bring ${pct(f)} a year. Interest rate parity holds. What do rupees bring?`,
      conventions: [GIVES(c), TWO],
      hints: [`Lend by way of ${aOne(c)}, with cover. What becomes of 100 rupees?`],
      working: [{ title: 'Growth of a rupee', text: `${growthText(f)} × ${growthText(prem)} = ${growthText(answer)}, so ${p2(answer)}` }],
      explanation: `Lending in rupees must bring as much as lending in ${c.many} with a forward sale. The spot rate itself is not needed.`,
      answer,
      errors: keyed(rng, [
        err(prem + f, 'Added both figures.', 'This is a rule of thumb. The interest is sold at the forward rate too.'),
        err(Math.abs(f - prem), 'Took one figure off the other.', `A premium of the ${c.one} means that rupees bring more.`),
        err(moneyRate(prem, answer), 'Counted the premium twice.', 'It is earned once, on the last day.'),
        err(prem, 'Gave the premium only.', `The interest on ${c.many} comes on top.`),
      ], 2),
    };
  }, 40),
  check(q) { return ((100 + grab(q, /lies ([\d.]+)%/)) * (100 + grab(q, /bring ([\d.]+)% a year/))) / 100 - 100; },
});

export const interestTemplates: Template[] = [nominal, abroad, expected, open, balance, chain, interestFromForward].map(twoMarks);
