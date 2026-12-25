/** R17 figure templates on currency options and the comparison of ways: use of the right, premium with interest, later rates, even points, the best way in hindsight (c4, c5, c6). */
import { evenWith, isUsed, premiumLater, rateWithOption, type OptionTerms, type Side } from '@/engine/markets/currencyHedge';
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  DEALT, HALF_PER_CENT, PER_UNIT, PREMIUM_RULE, RATE4, RUPEES, aOne, computedTextTemplate, err, evenly, fc, fineTemplate, grab, inr, keyed, monthsText, onTick, patiently, pct, pickAmount, pickTrader, plain, r4, rs4, spotRate, twoMarks, whole, type Ccy,
} from './R17.shared';

interface Terms { c: Ccy; pay: boolean; side: Side; o: OptionTerms; m: number; s0: number; forward: number; n: number }
function terms(rng: Rng): Terms {
  const [c, pay, m] = [rng.pick(DEALT), rng.bool(), rng.pick([2, 3, 4, 6])];
  const s0 = spotRate(rng, c);
  const forward = onTick(s0 * (1 + (m * rng.int(20, 40)) / 12_000));
  const strike = Math.round(forward * (1 + rng.int(-10, 10) / 1000) * 2) / 2;
  const inside = Math.max(0, pay ? forward - strike : strike - forward);
  const premium = Math.round((inside + s0 * rng.int(8, 17) / 1000) * 20) / 20;
  return { c, pay, side: pay ? 'pay' : 'receive', o: { strike, premium, ratePct: rng.pick([6, 8, 9, 10, 12]), t: m / 12 }, m, s0, forward, n: pickAmount(rng, 40, 400) };
}
const kind = (pay: boolean) => (pay ? 'call' : 'put');
const optionText = (k: Terms) => `a ${kind(k.pay)} on ${k.c.many} with an exercise price of ₹ ${toDecimals(k.o.strike, 2)}, at a premium of ₹ ${toDecimals(k.o.premium, 2)}`;
const RATE = (k: Terms) => `Interest is ${pct(k.o.ratePct)} a year.`;
const read = (q: McqQuestion) => ({
  pay: / pay /.test(q.prompt.text.split('.')[0] as string), n: grab(q, /(?:pay|receive) \D+([\d,]+\d) in/), strike: grab(q, /exercise price of ₹ ([\d.]+\d)/), premium: grab(q, /premium of ₹ ([\d.]+\d)/),
  factor: 1 + (grab(q, /Interest is ([\d.]+)%/) * grab(q, / in (\d+) months/)) / 1200,
});
/** The factor that carries the premium to the day of payment, with the given figures only. */
const growth = (k: Terms) => `(1 + ${k.o.ratePct / 100} × ${k.m}/12)`;
const start = (k: Terms, t: { firm: string }) => `${t.firm} will ${k.pay ? 'pay' : 'receive'} ${fc(k.c, k.n)} in ${monthsText(k.m)}.`;

// ---------------------------------------------------------------- c4

const gross = fineTemplate({
  id: 'R17.rupees-on-the-last-day-of-an-option',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: evenly((rng, used) => {
    const k = terms(rng);
    const [t, { pay, o, n, c, side }] = [pickTrader(rng), k];
    const up = used === pay;
    const s1 = onTick(o.strike * (1 + ((up ? 1 : -1) * rng.int(10, 50)) / 1000));
    if (isUsed(side, o, s1) !== used) return null;
    const rate = used ? o.strike : s1;
    const answer = n * rate;
    if (!whole(answer) || !whole(n * s1)) return null;
    const p = n * o.premium;
    return {
      text: `${start(k, t)} It buys ${optionText(k)}. On the last day, spot is ${rs4(s1)}. How many rupees does the firm ${pay ? 'pay' : 'get'} on this day for the ${c.many}, if it acts in its own interest?`,
      conventions: [`${PER_UNIT(c)} The premium has been paid on the first day and is not asked for here.`],
      hints: ['A right is used only if it is better than the market.'],
      working: [
        { title: 'Compare', text: `Exercise price ${r4(o.strike)}, spot ${r4(s1)}: the ${pay ? 'lower' : 'higher'} one is better for ${pay ? 'a buyer' : 'a seller'}` },
        { title: used ? 'Use the right' : 'Let it lapse', text: `${plain(n)} × ${r4(rate)} = ${inr(answer)}` },
      ],
      explanation: `${used ? 'The option does what it was bought for.' : `The option lapses, and the firm deals in the market. The better rate is its gain.`} That the premium has been paid plays no part on this day.`,
      answer,
      errors: keyed(rng, [
        err(n * (used ? s1 : o.strike), used ? 'Let the right lapse.' : 'Used the right although the market was better.', used ? `The market is worse by ₹ ${r4(Math.abs(s1 - o.strike))} on ${aOne(c)}.` : 'A right need not be used.'),
        err(answer + p, 'Counted the premium in.', 'It was paid on the first day.'),
        err(answer - p, 'Took the premium off.', 'It was paid on the first day.'),
        err(n * ((s1 + o.strike) / 2), 'Took the middle of both rates.', 'The firm deals at one of them.'),
        err(p, 'Gave the premium.', `The question is about the rupees for the ${c.many}.`),
      ], 3),
    };
  }, 80),
  check(q) {
    const r = read({ ...q, prompt: { text: `${q.prompt.text} Interest is 0%` } });
    const s = grab(q, /spot is ₹ ([\d.]+\d)/);
    return Math.round(r.n * (r.pay ? Math.min(s, r.strike) : Math.max(s, r.strike)));
  },
});

// ---------------------------------------------------------------- c5

const premiumTotal = fineTemplate({
  id: 'R17.premium-with-its-interest',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const k = terms(rng);
    const [t, { o, n, c, m }] = [pickTrader(rng), k];
    const answer = n * premiumLater(o);
    const p = n * o.premium;
    if (!whole(answer) || !whole(p)) return null;
    return {
      text: `${start(k, t)} It buys ${optionText(k)}. ${RATE(k)} What does the premium cost the firm, reckoned at the day of payment?`,
      conventions: [`${PER_UNIT(c)} ${PREMIUM_RULE}`],
      hints: ['How much is paid today?', `Which interest does this sum cost in ${monthsText(m)}?`],
      working: [
        { title: 'Premium today', text: `${plain(n)} × ${toDecimals(o.premium, 2)} = ${inr(p)}` },
        { title: `Interest for ${monthsText(m)}`, text: `${plain(p)} × ${pct(o.ratePct)} × ${m}/12 = ${inr(answer - p)}` },
        { title: 'Together', text: inr(answer) },
      ],
      explanation: 'The premium is due today, the payment later. To add the two, the premium must be carried to the same day.',
      answer,
      errors: keyed(rng, [
        err(p, 'Left out the interest.', 'The money for the premium is missing from today on.'),
        err(p * (1 + o.ratePct / 100), 'Took interest for a whole year.', `The time is ${monthsText(m)}.`),
        err(p - (answer - p), 'Took the interest off.', 'Interest is a cost on top.'),
        err(p * (1 + (o.ratePct * m) / 1000), 'Counted ten months to a year.', 'A month is a twelfth of a year.'),
        err(n * Math.abs(k.s0 - o.strike) || p * 2, 'Took the gap between spot rate and exercise price.', `The premium is ₹ ${toDecimals(o.premium, 2)} for ${aOne(c)}.`),
      ], 3),
    };
  }, 60),
  check(q) { const r = read(q); return Math.round(r.n * r.premium * r.factor); },
});

const total = fineTemplate({
  id: 'R17.result-with-an-option-at-a-later-rate',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  apart: 800,
  build: evenly((rng, used) => {
    const k = terms(rng);
    const [t, { pay, o, n, c, side }] = [pickTrader(rng), k];
    const s1 = onTick(o.strike * (1 + ((used === pay ? 1 : -1) * rng.int(12, 55)) / 1000));
    if (isUsed(side, o, s1) !== used) return null;
    const answer = n * rateWithOption(side, o, s1);
    const [rate, p, later] = [used ? o.strike : s1, n * o.premium, n * premiumLater(o)];
    if (!whole(answer, p, later, n * rate)) return null;
    const z = pay ? 1 : -1;
    return {
      text: `${start(k, t)} It buys ${optionText(k)}. ${RATE(k)} On the last day, spot is ${rs4(s1)}. How many rupees does the firm ${pay ? 'pay in all, with the premium and its interest counted in' : 'keep, after the premium and its interest'}?`,
      conventions: [`${PER_UNIT(c)} ${PREMIUM_RULE}`],
      hints: ['Is the option used?', `The premium ${pay ? 'comes on top' : 'is taken off'} in both cases.`],
      working: [
        { title: used ? 'Used' : 'Lapses', text: `${plain(n)} × ${r4(rate)} = ${inr(n * rate)}` },
        { title: 'Premium with interest', text: `${plain(p)} × ${growth(k)} = ${inr(later)}` },
        { title: pay ? 'Paid in all' : 'Kept', text: `${plain(n * rate)} ${pay ? '+' : '−'} ${plain(later)} = ${inr(answer)}` },
      ],
      explanation: `This is ${rs4(answer / n)} for ${aOne(c)}. ${used ? `It cannot get worse than this, whatever the spot rate does.` : `The right was not needed, but its price has been paid. The ${pay ? 'highest cost' : 'lowest receipt'} would have been ${rs4(o.strike + z * premiumLater(o))}.`}`,
      answer,
      errors: keyed(rng, [
        err(n * (used ? s1 : o.strike) + z * later, used ? 'Let the option lapse.' : 'Used the option although the market was better.', 'A right is used only if it beats the market.'),
        err(n * rate - z * later, `${pay ? 'Took the premium off' : 'Added the premium'}.`, `The premium is a cost, so the firm ${pay ? 'pays more' : 'keeps less'}.`),
        err(n * rate, 'Left out the premium.', 'It has been paid, whether the option is used or not.'),
        err(n * rate + z * p, 'Left out interest on the premium.', 'The premium was paid at the start.'),
        err(n * s1, 'Reckoned as if there were no cover.', 'The firm has bought and paid for a right.'),
      ], 3),
    };
  }, 80),
  check(q) {
    const r = read(q);
    const s = grab(q, /spot is ₹ ([\d.]+\d)/);
    return Math.round(r.pay ? r.n * (Math.min(s, r.strike) + r.premium * r.factor) : r.n * (Math.max(s, r.strike) - r.premium * r.factor));
  },
});

const even = fineTemplate({
  id: 'R17.rate-from-which-the-option-wins',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RATE4('unit'),
  apart: 0.02,
  build: patiently((rng) => {
    const k = terms(rng);
    const [t, { pay, o, c, side, forward }] = [pickTrader(rng), k];
    const answer = evenWith(side, o, forward);
    const z = pay ? -1 : 1;
    const better = pay ? answer < o.strike : answer > o.strike;
    if (!better) return null;
    return {
      format: RATE4(c.sign),
      text: `${start(k, t)} It can deal forward at ${rs4(forward)}, or buy ${optionText(k)}. ${RATE(k)} ${pay ? 'Below' : 'Above'} which spot rate on the last day does the option do better than the forward contract?`,
      conventions: [`${PER_UNIT(c)} ${PREMIUM_RULE} Round to four decimal places.`],
      hints: ['At this rate, the option is not used.', `Spot rate and premium with interest together must ${pay ? 'cost' : 'bring'} just the forward rate.`],
      working: [
        { title: 'Premium with interest', text: `${toDecimals(o.premium, 2)} × ${growth(k)} = ₹ ${r4(premiumLater(o))}` },
        { title: 'Even point', text: `${r4(forward)} ${pay ? '−' : '+'} ${toDecimals(o.premium, 2)} × ${growth(k)} = ${rs4(answer)}` },
      ],
      explanation: `Only a clear ${pay ? 'fall' : 'rise'} of the ${c.one} makes the option the better way. The exercise price does not matter for this point. It fixes the ${pay ? 'highest cost' : 'lowest receipt'}.`,
      answer,
      errors: keyed(rng, [
        err(o.strike + z * premiumLater(o), 'Started from the exercise price.', 'At the even point the option lapses. It is compared with the forward contract.'),
        err(forward + z * o.premium, 'Left out interest on the premium.', 'The premium is paid today, the rest later.'),
        err(forward - z * premiumLater(o), 'Moved in the wrong direction.', `The option gains when the ${c.one} becomes ${pay ? 'cheaper' : 'dearer'}.`),
        err(forward, 'Took the forward rate.', 'At this rate, the option is worse by its premium.'),
        err(k.s0 + z * premiumLater(o), 'Started from the spot rate of today.', 'The choice is between option and forward contract.'),
      ], 4),
    };
  }, 80),
  check(q) { const r = read(q); return grab(q, /forward at ₹ ([\d.]+\d)/) + (r.pay ? -1 : 1) * r.premium * r.factor; },
});

// ---------------------------------------------------------------- c6

const difference = fineTemplate({
  id: 'R17.forward-contract-against-an-option',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: evenly((rng, wins) => {
    const k = terms(rng);
    const [t, { pay, o, n, c, side, forward }] = [pickTrader(rng), k];
    const s1 = onTick(forward * (1 + ((wins === pay ? -1 : 1) * rng.int(8, 60)) / 1000));
    const byOption = n * rateWithOption(side, o, s1);
    const byForward = n * forward;
    const plus = pay ? byForward - byOption : byOption - byForward;
    if (plus > 0 !== wins || !whole(byOption, byForward) || Math.abs(plus) < 8_000) return null;
    const used = isUsed(side, o, s1);
    const p = n * premiumLater(o);
    return {
      text: `${start(k, t)} It could deal forward at ${rs4(forward)}. Instead, it chooses ${optionText(k)}. ${RATE(k)} On the last day, spot is ${rs4(s1)}. By how many rupees is the firm ${wins ? 'better' : 'worse'} off than with the forward contract?`,
      conventions: [`${PER_UNIT(c)} ${PREMIUM_RULE}`],
      hints: ['Work out both ways in rupees and compare them. Do not round the rate for one unit on the way.'],
      working: [
        { title: 'Option', text: `${used ? 'Used' : 'Lapses'}: ${r4(used ? o.strike : s1)} ${pay ? '+' : '−'} ${toDecimals(o.premium, 2)} × ${growth(k)} = ${rs4(rateWithOption(side, o, s1))}` },
        { title: 'Forward contract', text: rs4(forward) },
        { title: `For ${fc(c, n)}`, text: `Option ${inr(byOption)}, forward contract ${inr(byForward)}` },
        { title: 'Difference', text: `${plain(n * Math.max(forward, byOption / n))} − ${plain(n * Math.min(forward, byOption / n))} = ${inr(Math.abs(plus))}` },
      ],
      explanation: `${wins ? `The ${c.one} has moved far enough in favour of the firm to earn back the premium.` : 'The premium is the price of a chance that has not come.'} On the first day, nobody could know which way would be better.`,
      answer: Math.abs(plus),
      errors: keyed(rng, [
        err(Math.abs(plus + p), 'Left out the premium.', 'It is a part of the way with the option.'),
        err(n * Math.abs(s1 - forward), 'Compared the spot rate with the forward rate.', 'The option has a premium, and it may have been used.'),
        err(Math.abs(plus + (p - n * o.premium)), 'Left out interest on the premium.', 'The premium was paid at the start.'),
        err(p, 'Gave the premium with interest.', 'Exercise price or spot rate differ from the forward rate as well.'),
        err(n * Math.abs(o.strike - forward) || p, 'Compared exercise price and forward rate.', 'The premium is missing.'),
        err(Math.abs(plus) + 2 * p, 'Counted the premium in the wrong direction and twice.', 'It is paid once.'),
      ], 4),
    };
  }, 120),
  check(q) {
    const r = read(q);
    const [f, s] = [grab(q, /forward at ₹ ([\d.]+\d)/), grab(q, /spot is ₹ ([\d.]+\d)/)];
    return Math.round(r.n * Math.abs((r.pay ? Math.min(s, r.strike) + r.premium * r.factor : Math.max(s, r.strike) - r.premium * r.factor) - f));
  },
});

const WAYS = ['No cover', 'The forward contract', 'The option'] as const;
const best = computedTextTemplate({
  id: 'R17.best-way-in-hindsight',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patiently((rng) => {
    const want = rng.pick(['open', 'fixed'] as const);
    const k = terms(rng);
    const [t, { pay, o, n, c, side, forward }] = [pickTrader(rng), k];
    const z = pay ? 1 : -1;
    const good = want === 'open';
    const s1 = onTick(forward * (1 - ((good ? 1 : -1) * z * rng.int(10, 60)) / 1000));
    const rates = [s1, forward, rateWithOption(side, o, s1)] as const;
    const rows = WAYS.map((w, i) => ({ w, rate: rates[i] as number })).sort((a, b) => z * (a.rate - b.rate));
    const [one, two, three] = rows as [typeof rows[0], typeof rows[0], typeof rows[0]];
    const gap = n * Math.abs(one.rate - two.rate);
    if (!whole(gap, ...rates.map((x) => n * x)) || gap < 6_000 || !whole(n * Math.abs(two.rate - three.rate)) || Math.abs(two.rate - three.rate) < 0.05) return null;
    const say = (w: string, x: number) => `${w}, by ${inr(x)}`;
    const other = n * Math.abs(one.rate - three.rate);
    if (new Set([gap, other]).size < 2) return null;
    return {
      text: `${start(k, t)} It could stay without cover, deal forward at ${rs4(forward)}, or buy ${optionText(k)}. ${RATE(k)} On the last day, spot is ${rs4(s1)}. Which way would have been the best one, and by how much against the second best?`,
      conventions: [`${PER_UNIT(c)} ${PREMIUM_RULE}`],
      hints: ['Write down the rate that each way gives, with the premium counted in.', `The ${pay ? 'lowest' : 'highest'} rate is the best one.`],
      working: [
        { title: 'No cover', text: rs4(s1) },
        { title: 'Forward contract', text: rs4(forward) },
        { title: 'Option', text: `${r4(isUsed(side, o, s1) ? o.strike : s1)} ${pay ? '+' : '−'} ${toDecimals(o.premium, 2)} × ${growth(k)} = ${rs4(rates[2])}` },
        { title: `For ${fc(c, n)}`, text: `${one.w} ${inr(n * one.rate)}, ${two.w.charAt(0).toLowerCase()}${two.w.slice(1)} ${inr(n * two.rate)}` },
        { title: 'Best against second', text: `${plain(n * Math.max(one.rate, two.rate))} − ${plain(n * Math.min(one.rate, two.rate))} = ${inr(gap)}` },
      ],
      explanation: `Seen from the last day, the option is not the best way: its premium makes it worse than the better of the other two. What it gives is a limit to the damage without giving up all chances.`,
      correct: say(one.w, gap),
      errors: [
        err(say(two.w, gap), 'Turned best and second best round.', `The firm ${pay ? 'pays' : 'receives'}, so the ${pay ? 'lower' : 'higher'} rate is better.`, true),
        err(say(one.w, other), 'Measured against the worst way.', `The second best is: ${two.w.toLowerCase()}.`),
        err(say(three.w, other), 'Took the worst way for the best.', `It gives ${rs4(three.rate)}.`),
      ],
    };
  }, 120),
  check(q) {
    const r = read(q);
    const [f, s] = [grab(q, /forward at ₹ ([\d.]+\d)/), grab(q, /spot is ₹ ([\d.]+\d)/)];
    const opt = r.pay ? Math.min(s, r.strike) + r.premium * r.factor : Math.max(s, r.strike) - r.premium * r.factor;
    const all = [[s, WAYS[0]], [f, WAYS[1]], [opt, WAYS[2]]] as [number, string][];
    all.sort((a, b) => (r.pay ? a[0] - b[0] : b[0] - a[0]));
    const [x, y] = all as [[number, string], [number, string], [number, string]];
    return `${x[1]}, by ${inr(Math.round(r.n * Math.abs(x[0] - y[0])))}`;
  },
});

export const optionTemplates: Template[] = [gross, premiumTotal, total, even, difference, best].map(twoMarks);
