/** V33 figure templates on several factors: returns from factor prices, prices behind two funds, surprises, copies and arbitrage, three factors. */
import type { Template } from '../api';
import { table } from '@/content/rich';
import { factorPrices, factorReturn, returnAfterSurprises } from '@/engine/investment/factorModels';
import {
  PERCENT, POINTS, RUPEES, at, bare, err, figureTemplate, gap, grab, keyed, neat, percents, pickListed, points, rate, readRate, rupees, sign, term,
  tidy, twoMarks,
} from './V33.shared';

const FACTORS = [
  ['growth of industrial output', 'inflation'],
  ['the oil price', 'interest rates'],
  ['the rupee’s value in dollars', 'consumer demand'],
  ['growth of the economy', 'long-term interest rates'],
] as const;
const PRICED = 'The factor price is the extra return for a sensitivity of 1. All portfolios are widely spread, so own risk is nil.';

const twoFactors = figureTemplate({
  id: 'V33.return-from-two-factor-prices',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [u, v] = rng.pick(FACTORS);
    const f = rng.pick([5, 6, 7]);
    const [p1, p2] = [rng.pick([3, 4, 5, 6]), rng.pick([1.5, 2, 2.5, 3, 4])];
    const [b1, b2] = [rng.pick([0.6, 0.8, 1.2, 1.4, 1.5]), rng.pick([0.4, 0.5, 0.7, 0.9, 1.1])];
    if (p1 === p2) return null;
    const answer = factorReturn(f, [b1, b2], [p1, p2]);
    return {
      text: `Under arbitrage pricing theory, returns depend on two factors: ${u} and ${v}. The factor prices are ${p1}% and ${p2}%. A portfolio has sensitivities of ${b1} and ${b2} to them, in this order. The risk-free rate is ${f}%. What return should the portfolio be expected to give?`,
      conventions: [PRICED],
      hints: ['Each sensitivity earns the price of its own factor.'],
      working: [
        { title: 'First factor', text: `${b1} × ${p1}% = ${rate(b1 * p1)}` },
        { title: 'Second factor', text: `${b2} × ${p2}% = ${rate(b2 * p2)}` },
        { title: 'Expected return', text: `${f}% + ${rate(b1 * p1)} + ${rate(b2 * p2)} = ${rate(answer)}` },
      ],
      explanation: 'The rule looks like the capital asset pricing model with one term for each factor. The factors stand in place of the market portfolio.',
      answer,
      errors: keyed(rng, [
        err(answer - f, 'Left out the risk-free rate.', 'The two terms are only the reward for risk.'),
        err(f + b1 * p1, 'Used the first factor only.', 'The second factor is a risk that is paid for too.'),
        err(factorReturn(f, [b2, b1], [p1, p2]), 'Exchanged the two sensitivities.', 'Each sensitivity belongs to its own factor.'),
        err(b1 * (f + p1) + b2 * (f + p2), 'Added the risk-free rate to each factor price.', 'The risk-free rate is earned once, and it has no sensitivity.'),
        err(f + (b1 + b2) * (p1 + p2), 'Multiplied the sums.', 'Each sensitivity goes with the price of its own factor.'),
      ]),
    };
  },
  check(q) {
    const [p1, p2, f] = percents(q) as [number, number, number];
    return f + p1 * grab(q, /sensitivities of ([\d.]+) and/) + p2 * grab(q, /sensitivities of [\d.]+ and ([\d.]+) to/);
  },
});

const behindPrices = figureTemplate({
  id: 'V33.factor-price-behind-two-funds',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [u, v] = rng.pick(FACTORS);
    const f = rng.pick([5, 6, 7]);
    const [p1, p2] = [rng.pick([2, 3, 4, 5, 6]), rng.pick([1.5, 2, 2.5, 3, 4, 5])];
    const pick = () => [rng.pick([0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5]), rng.pick([0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5])] as const;
    const [a, b] = [pick(), pick()];
    const det = a[0] * b[1] - a[1] * b[0];
    const [ra, rb] = [factorReturn(f, a, [p1, p2]), factorReturn(f, b, [p1, p2])];
    if (Math.abs(det) < 0.3 || !neat(ra, rb) || p1 === p2 || ra === rb) return null;
    const first = rng.bool();
    const [answer, other] = first ? [p1, p2] : [p2, p1];
    const [i, j] = first ? [0, 1] : [1, 0];
    // Eliminate the other factor.
    const [ka, kb] = [at(b, j), at(a, j)];
    const top = tidy((ra - f) * ka - (rb - f) * kb);
    const low = tidy(at(a, i) * ka - at(b, i) * kb);
    return {
      text: `Two funds are fairly priced under arbitrage pricing theory with two factors: ${u} (first) and ${v} (second). The risk-free rate is ${f}%. What is the factor price of **${first ? u : v}**?`,
      tables: [table(['Fund', 'Expected return', 'Sensitivity to first', 'Sensitivity to second'], [['Fund A', rate(ra), String(a[0]), String(a[1])], ['Fund B', rate(rb), String(b[0]), String(b[1])]])],
      conventions: [PRICED.replace('All portfolios', 'Both funds')],
      hints: ['Write one line for each fund: excess return = sensitivity × price + sensitivity × price.', `Multiply the lines so that ${first ? v : u} drops out.`],
      working: [
        { title: 'Fund A', text: `${bare(ra - f)} = ${a[0]} × first + ${a[1]} × second` },
        { title: 'Fund B', text: `${bare(rb - f)} = ${b[0]} × first + ${b[1]} × second` },
        { title: low > 0 ? `A × ${ka} less B × ${kb}` : `B × ${kb} less A × ${ka}`, text: `${bare(Math.abs(top))} = ${bare(Math.abs(low))} × price` },
        { title: 'Factor price', text: `${bare(Math.abs(top))} ÷ ${bare(Math.abs(low))} = ${rate(answer)}` },
      ],
      explanation: `The other price is ${rate(other)}. Test with Fund A: ${f}% + ${a[0]} × ${rate(p1)} + ${a[1]} × ${rate(p2)} = ${rate(ra)}.`,
      answer,
      errors: keyed(rng, [
        err(other, 'Gave the price of the other factor.', `The question asks for ${first ? u : v}.`),
        err((ra - f) / at(a, i), 'Put the whole extra return of Fund A down to one factor.', 'Fund A is paid for the other factor too.'),
        err((rb - f) / at(b, i), 'Put the whole extra return of Fund B down to one factor.', 'Fund B is paid for the other factor too.'),
        err(Math.abs((ra * ka - rb * kb) / low), 'Worked with whole returns.', 'Take the risk-free rate off both returns first.'),
        err((ra - f) / (a[0] + a[1]), 'Took both prices to be the same.', 'Then Fund B would not give its return.'),
      ]),
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(readRate)) as [number[], number[]];
    const [a, b] = rows.map((r) => ({ ret: at(r, 0), sensitivities: [at(r, 1), at(r, 2)] as const })) as [Parameters<typeof factorPrices>[1], Parameters<typeof factorPrices>[2]];
    const m = /factors: (.+?) \(first\)[\s\S]*factor price of \*\*(.+?)\*\*/.exec(q.prompt.text);
    return factorPrices(percents(q)[0] as number, a, b)[m?.[1] === m?.[2] ? 0 : 1];
  },
});

// ---------------------------------------------------------------- c6: surprises, copies and arbitrage

const surprised = figureTemplate({
  id: 'V33.return-after-two-surprises',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const mean = rng.int(10, 16);
    const [g, i] = [rng.pick([5, 6, 7]), rng.pick([4, 5, 6])];
    const [dg, di] = [rng.pick([-2, -1.5, -1, 1, 1.5, 2]), rng.pick([-1.5, -1, 1, 1.5, 2])];
    const [bg, bi] = [rng.pick([0.8, 1.2, 1.5, 1.8]), rng.pick([-1.6, -1.2, -0.8, -0.6])];
    const news = rng.pick([-2, -1, 1, 2]);
    const answer = returnAfterSurprises(mean, [bg, bi], [dg, di], news);
    if (answer < 3 || Math.abs(answer - mean) < 0.7) return null;
    return {
      text: `At the start of the year, a share of ${pickListed(rng)} was expected to return ${mean}%. Its sensitivity to the growth of the economy is ${sign(bg)}, and to inflation ${sign(bi)}. Growth was expected at ${g}% and came out at ${rate(g + dg)}. Inflation was expected at ${i}% and came out at ${rate(i + di)}. ${news > 0 ? 'A patent of the firm added' : 'A strike in the firm took away'} ${points(news)}. What did the share return?`,
      hints: ['What was known at the start is in the expected return already.', 'Surprise = what came out less what was expected.'],
      working: [
        { title: 'Surprises', text: `Growth ${gap(dg)}, inflation ${gap(di)}` },
        { title: 'Return', text: `${mean}${term(bg, bare(dg))}${term(bi, bare(di))} ${news > 0 ? '+' : '−'} ${Math.abs(news)} = ${rate(answer)}` },
      ],
      explanation: `Only the unexpected part of each factor moves the return. The news of the firm itself is own risk, and in a wide portfolio it would hardly count.`,
      answer,
      errors: keyed(rng, [
        err(mean + bg * dg - bi * di + news, 'Turned the sign of the effect of inflation round.', `The sensitivity is ${sign(bi)}: higher inflation than expected lowers the return, and lower inflation raises it.`),
        err(mean + bg * dg + bi * di, 'Left out the news of the firm.', 'It moves the share too, although it is no common factor.'),
        err(mean + dg + di + news, 'Left out the sensitivities.', 'Each surprise is multiplied by the sensitivity of the share.'),
        err(mean + bg * (g + dg) + bi * (i + di) + news, 'Used the full rates of growth and inflation.', 'The expected part is in the expected return already.'),
        err(mean + bg * dg + news, 'Left out inflation.', 'It is a common factor as well.'),
      ]),
    };
  },
  check(q) {
    const [mean, g0, g1, i0, i1] = percents(q) as [number, number, number, number, number];
    const m = /economy is ([+−][\d.]+), and to inflation ([+−][\d.]+\d)/.exec(q.prompt.text);
    const own = /(added|took away) (\d)/.exec(q.prompt.text);
    return mean + readRate(m?.[1]) * (g1 - g0) + readRate(m?.[2]) * (i1 - i0) + (own?.[1] === 'added' ? 1 : -1) * Number(own?.[2]);
  },
});

const copied = figureTemplate({
  id: 'V33.loan-in-a-copy-of-a-fund',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [u, v] = rng.pick(FACTORS);
    const value = rng.step(20, 90, 10) * 100_000;
    const [b1, b2] = [rng.pick([0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2]), rng.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8])];
    const rest = tidy(1 - b1 - b2);
    if (Math.abs(rest) < 0.05) return null;
    const answer = tidy(value * Math.abs(rest));
    return {
      text: `Fund X has a sensitivity of 1 to ${u} and of 0 to ${v}. Fund Y has 0 and 1. A dealer wants to copy Fund Z, which has sensitivities of ${b1} and ${b2}, with ${rupees(value)} of own money. The copy is made of X, Y and the risk-free security. How much has to be ${rest > 0 ? 'lent' : 'borrowed'} at the risk-free rate?`,
      conventions: ['All funds are widely spread, so own risk is nil.'],
      hints: ['How much of X gives the wanted sensitivity to the first factor?', 'All parts together must be equal to the own money.'],
      working: [
        { title: 'Fund X', text: `${b1} × ${rupees(value)} = ${rupees(tidy(b1 * value))}` },
        { title: 'Fund Y', text: `${b2} × ${rupees(value)} = ${rupees(tidy(b2 * value))}` },
        { title: rest > 0 ? 'Left to be lent' : 'To be borrowed', text: `${rest > 0 ? `${rupees(value)} − ${rupees(tidy((b1 + b2) * value))}` : `${rupees(tidy((b1 + b2) * value))} − ${rupees(value)}`} = ${rupees(answer)}` },
      ],
      explanation: 'The copy moves with both factors just as Fund Z does. If its expected return differs from that of Z, there is a gain without risk.',
      answer,
      errors: keyed(rng, [
        err(tidy(b1 * b2 * value), 'Multiplied the two sensitivities.', 'Each sensitivity is reached by a fund of its own. The two amounts are added.'),
        err(tidy(Math.abs(b1 - b2) * value), 'Took the difference of the two sensitivities.', 'Both amounts are bought, so they are added.'),
        err(tidy((b1 + b2) * value), 'Gave the money in X and Y.', 'The question asks for the risk-free part.'),
        err(tidy(Math.abs(1 - b1) * value), 'Forgot Fund Y.', 'Its money has to be found as well.'),
        err(tidy(Math.abs(1 - (b1 + b2) / 2) * value), 'Took the average of the sensitivities.', 'Each sensitivity is reached by a fund of its own.'),
      ]),
    };
  },
  check(q) {
    const m = /sensitivities of ([\d.]+) and ([\d.]+), with/.exec(q.prompt.text);
    return Math.round(Math.abs(1 - Number(m?.[1]) - Number(m?.[2])) * grab(q, /with ₹ ([\d,]+) of own/));
  },
});

const free = figureTemplate({
  id: 'V33.gain-from-an-arbitrage',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = rng.pick([5, 6, 7]);
    const p = rng.pick([5, 6, 7, 8]);
    const [ba, bz] = [rng.pick([0.8, 1, 1.2, 1.25, 1.5]), rng.pick([0.4, 0.5, 0.6, 0.9, 1.1, 1.3, 1.6])];
    const off = rng.pick([-2, -1.5, -1, 1, 1.5, 2]);
    const [ra, need] = [tidy(f + ba * p), tidy(f + bz * p)];
    const rz = tidy(need + off);
    const value = rng.step(20, 90, 10) * 100_000;
    if (ba === bz || !neat(ra, rz) || rz <= f) return null;
    const answer = tidy((Math.abs(off) / 100) * value);
    const w = bz / ba;
    return {
      text: `Returns depend on one common factor. Fund A is fairly priced, with an expected return of ${rate(ra)} and a sensitivity of ${ba}. Fund Z has an expected return of ${rate(rz)} and a sensitivity of ${bz}. The risk-free rate is ${f}%, for lending and borrowing. A dealer ${off > 0 ? 'buys' : 'sells'} ${rupees(value)} of Fund Z and ${off > 0 ? 'sells' : 'buys'} the mix of A and the risk-free security that moves just like Z. What gain is expected in a year, without own money and without risk?`,
      conventions: ['Both funds are widely spread, so own risk is nil. Funds can be sold short. Ignore dealing costs.'],
      hints: ['Which return does a mix with the sensitivity of Z give?', 'The gain is the difference of the two returns.'],
      working: [
        { title: 'Part of A in the mix', text: `${bz} ÷ ${ba} = ${bare(w)}` },
        { title: 'Return of the mix', text: `${f}% + ${bz} ÷ ${ba} × (${rate(ra)} − ${f}%) = ${rate(need)}` },
        { title: 'Difference', text: `${rate(Math.max(rz, need))} − ${rate(Math.min(rz, need))} = ${points(off)}` },
        { title: 'Gain', text: `${rupees(value)} × ${rate(Math.abs(off))} = ${rupees(answer)}` },
      ],
      explanation: `Both sides move alike, so the factor cancels out. Fund Z offers ${points(off)} ${off > 0 ? 'more' : 'less'} than its copy. Such trades move the prices until the gap is closed.`,
      answer,
      errors: keyed(rng, [
        err(tidy((Math.abs(rz - ra) / 100) * value), 'Compared Fund Z with Fund A as it stands.', 'The two have different sensitivities. That difference would be paid for by risk.'),
        err(tidy((Math.abs(rz - ra * w) / 100) * value), 'Forgot the risk-free part of the mix.', 'What is not in A is lent or borrowed at the risk-free rate.'),
        err(tidy(((rz - f) / 100) * value), 'Compared Fund Z with the risk-free rate.', 'This gain would come with the risk of the factor.'),
        err(tidy((Math.abs(off) / 100) * value * w), 'Multiplied by the part of A.', 'The gap in return belongs to the full sum in Fund Z.'),
      ]),
    };
  },
  check(q) {
    const [ra, rz, f] = percents(q) as [number, number, number];
    const [ba, bz] = [grab(q, /% and a sensitivity of ([\d.]+\d|\d)\. Fund Z/), grab(q, /Fund Z has [^.]*(?:\.\d)?% and a sensitivity of ([\d.]+\d|\d)\./)];
    return Math.round((Math.abs(rz - f - (bz / ba) * (ra - f)) / 100) * grab(q, /(?:buys|sells) ₹ ([\d,]+) of/));
  },
});

// ---------------------------------------------------------------- c7: three factors

const threeFactors = figureTemplate({
  id: 'V33.extra-return-with-three-factors',
  conceptId: 'c7',
  difficulty: 'medium',
  format: POINTS,
  build(rng) {
    const [m, s, h] = [rng.pick([5, 6, 7, 8]), rng.pick([1.5, 2, 2.5, 3]), rng.pick([2, 3, 4, 5])];
    const [bm, bs, bh] = [rng.pick([0.8, 0.9, 1.1, 1.2]), rng.pick([-0.4, -0.2, 0.3, 0.5, 0.6, 0.8]), rng.pick([-0.5, -0.3, 0.2, 0.4, 0.6])];
    const answer = factorReturn(0, [bm, bs, bh], [m, s, h]);
    const extra = tidy(bs * s + bh * h);
    if (answer < 3 || Math.abs(extra) < 0.5) return null;
    return {
      text: `A fund is judged with a three-factor model. How many points above the risk-free rate should it be expected to return?`,
      tables: [table(['Factor', 'Premium', 'Sensitivity of the fund'], [['Market less risk-free rate', rate(m), sign(bm)], ['Small firms less large firms', rate(s), sign(bs)], ['High less low book-to-price', rate(h), sign(bh)]])],
      hints: ['Each sensitivity earns the premium of its own factor.', 'Mind the signs.'],
      working: [{ title: 'Extra return', text: `${bm} × ${m}${term(bs, String(s))}${term(bh, String(h))} = ${bare(answer)} points` }],
      explanation: `${points(answer)}. A sensitivity of ${sign(bs)} to the second factor means that the fund moves like shares of ${bs > 0 ? 'small' : 'large'} firms, and ${sign(bh)} to the third that it moves like ${bh > 0 ? 'value' : 'growth'} shares.`,
      answer,
      errors: keyed(rng, [
        err(bm * m, 'Used the market factor only.', 'That is the capital asset pricing model. The two other factors are paid for as well.'),
        err(bm * m + Math.abs(bs) * s + Math.abs(bh) * h, 'Left out a minus sign.', 'A sensitivity below nil lowers the return that is called for.'),
        err(bm * m + bs * s, 'Forgot the third factor.', 'High book-to-price is a factor of its own.'),
        err(bm * m + bh * h, 'Forgot the second factor.', 'The size of firms is a factor of its own.'),
        err(m + s + h, 'Added the premiums as they stand.', 'Each premium is multiplied by the sensitivity of the fund.'),
      ]),
    };
  },
  check(q) {
    const r = ['Market less risk-free rate', 'Small firms less large firms', 'High less low book-to-price'].map((l) => {
      const row = q.prompt.tables?.[0]?.rows.find((x) => x[0] === l);
      return readRate(row?.[1]) * readRate(row?.[2]);
    });
    return r.reduce((a, b) => a + b, 0);
  },
});

export const factorTemplates: Template[] = [twoFactors, behindPrices, surprised, copied, free, threeFactors].map((t) => twoMarks(t));
