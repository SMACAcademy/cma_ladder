/** V31 figure templates on the policy mix: the part in shares that a goal calls for, tactical shifts, drift, and trades back to the target. */
import { table } from '@/content/rich';
import { grown, moveToLimit, partOfFirst, tradeTo } from '@/engine/investment/allocation';
import type { Template } from '../api';
import {
  LAKH, NO_COSTS, PERCENT_1, RUPEES, SIGNED_1, at, columnOf, err, figureTemplate, grab, keyed, patiently, percents, pickPerson, plain, rate, rupees, signedTemplate, twoMarks, within,
} from './V28.shared';

const near = (x: number) => Math.round(x);
const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-6);

const forGoal = figureTemplate({
  id: 'V31.part-in-shares-for-the-goal',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT_1,
  build: patiently((rng) => {
    const [spend, rise, cost] = [rng.int(5, 10) / 2, rng.int(6, 12) / 2, rng.int(1, 5) / 5];
    const bonds = rng.int(12, 16) / 2;
    const shares = rng.int(11, 15);
    const need = spend + rise + cost;
    const part = (need - bonds) / (shares - bonds);
    const answer = part * 100;
    if (answer < 15 || answer > 90) return null;
    return {
      text: `A trust pays out ${rate(spend)} of its money each year. Prices rise by ${rate(rise)} a year, and running the trust costs ${rate(cost)}. The money is to keep its buying power. Bonds are expected to return ${rate(bonds)} and shares ${shares}%. Which part belongs in shares?`,
      conventions: ['Add the yearly rates. Leave interest on interest out.'],
      hints: ['Which return covers payments, rising prices and costs?', 'Part in shares = (needed return − bonds) ÷ (shares − bonds).'],
      working: [
        { title: 'Needed return', text: `${plain(spend)} + ${plain(rise)} + ${plain(cost)} = ${rate(need)}` },
        { title: 'Part in shares', text: `(${plain(need)} − ${plain(bonds)}) ÷ (${shares} − ${plain(bonds)}) = ${rate(answer, 1)}` },
      ],
      explanation: `${rate(answer, 1)} in shares bring an expected ${rate(need)}. The next question is whether the trust can bear the swings of so many shares. If not, it has to pay out less.`,
      answer,
      errors: keyed(rng, within([
        err(((need - cost - bonds) / (shares - bonds)) * 100, 'Left the running costs out.', 'They leave the trust each year, just like the payments.'),
        err(((shares - need) / (shares - bonds)) * 100, 'Gave the part in bonds.', 'The question asks for shares.'),
        err((need / shares) * 100, 'Divided by the return of shares alone.', 'The bonds earn something as well.'),
        err(((need - bonds) / bonds) * 100, 'Divided by the return of the bonds.', 'Each point moved to shares adds return of shares − return of bonds.'),
        err(((need - bonds) / (shares - need)) * 100, 'Divided one gap by the other.', 'Divide by the whole way from bonds to shares.'),
      ], 1, 100), 2),
    };
  }),
  check: (q) => {
    const [spend, rise, cost, bonds, shares] = percents(q) as [number, number, number, number, number];
    return (100 * (spend + rise + cost - bonds)) / (shares - bonds);
  },
});

const tactical = figureTemplate({
  id: 'V31.gain-of-a-tactical-shift',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const policy = rng.pick([40, 50, 55, 60, 65]);
    const shift = rng.pick([5, 8, 10, 12, 15]);
    const [s, b] = [rng.int(10, 24), rng.int(4, 9)];
    const money = rng.pick([20, 25, 40, 50, 60, 75, 80, 90]) * LAKH;
    const answer = (money * shift * (s - b)) / 10_000;
    if (!whole(answer) || s - b < 3) return null;
    return {
      text: `The policy of a fund with ${rupees(money)} is ${policy}% shares and ${100 - policy}% bonds. At the start of the year the manager expects a good year for shares and goes to ${policy + shift}% shares. Shares then return ${s}% and bonds ${b}%. How many rupees did this shift add?`,
      conventions: [NO_COSTS],
      hints: ['Compare the result with that of the policy mix.', 'Only the money that was moved earned something else.'],
      working: [
        { title: 'Money moved', text: `${shift}% of ${rupees(money)} = ${rupees((money * shift) / 100)}` },
        { title: 'Extra return on it', text: `${s}% − ${b}% = ${s - b}%` },
        { title: 'Gain of the shift', text: rupees(answer) },
      ],
      explanation: `The shift added ${rupees(answer)}. In a year in which shares fall behind bonds, the same shift would have cost money. One good year does not prove skill.`,
      answer,
      errors: keyed(rng, [
        err((money * shift * s) / 10_000, 'Took the whole return of the shares.', `The moved money would have earned ${b}% in bonds.`),
        err((money * ((policy + shift) * s + (100 - policy - shift) * b)) / 10_000, 'Gave the whole gain of the year.', 'Most of it would have come with the policy mix too.'),
        err((money * (s - b)) / 100, 'Applied the extra return to all the money.', `Only ${shift}% of the money was moved.`),
        err((money * (policy + shift) * (s - b)) / 10_000, 'Applied the extra return to all the shares.', `The policy held ${policy}% in shares in any case.`),
        err((money * shift * b) / 10_000, 'Took the return of the bonds on the moved money.', 'This is what the moved money gave up.'),
      ], 3),
    };
  }),
  check: (q) => {
    const money = grab(q, /₹ ([\d,]+)/);
    const [p, , now, s, b] = percents(q) as [number, number, number, number, number];
    const end = (x: number) => (money * (x * s + (100 - x) * b)) / 10_000;
    return near(end(now) - end(p));
  },
});

const drift = figureTemplate({
  id: 'V31.weight-of-shares-after-a-year',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT_1,
  build: patiently((rng) => {
    const w = rng.pick([30, 40, 50, 60, 70, 75]);
    const up = rng.bool();
    const [s, b] = [up ? rng.int(18, 40) : -rng.int(12, 35), rng.int(4, 9)];
    const parts = grown([w, 100 - w], [s, b]);
    const answer = partOfFirst(parts) * 100;
    const told = s < 0 ? `lose ${-s}%` : `return ${s}%`;
    return {
      text: `A portfolio starts the year with ${w}% in shares and ${100 - w}% in bonds. During the year shares ${told} and bonds return ${b}%. Nothing is bought or sold, and all income stays in its class. Which weight have the shares at the end?`,
      hints: ['Let both parts of ₹ 100 grow.', 'Then divide the shares by the new total.'],
      working: [
        { title: 'Shares out of ₹ 100', text: `${w} × ${plain(1 + s / 100)} = ${plain(at(parts, 0), 2)}` },
        { title: 'Bonds out of ₹ 100', text: `${100 - w} × ${plain(1 + b / 100)} = ${plain(at(parts, 1), 2)}` },
        { title: 'Weight', text: `${plain(at(parts, 0), 2)} ÷ ${plain(at(parts, 0) + at(parts, 1), 2)} = ${rate(answer, 1)}` },
      ],
      explanation: `The weight went from ${w}% to ${rate(answer, 1)} without any trade. ${up ? 'After a good year for shares, the portfolio has more risk than was planned.' : 'After a bad year for shares, the portfolio has less risk, and also less hope, than was planned.'}`,
      answer,
      errors: keyed(rng, within([
        err(at(parts, 0), 'Did not divide by the new total.', `The whole is now worth ${plain(at(parts, 0) + at(parts, 1), 2)}, and not 100.`),
        err((at(parts, 0) / (at(parts, 0) + 100 - w)) * 100, 'Left the bonds at their old value.', `The bonds have earned ${b}%.`),
        err(w, 'Took the weight to stay as it was.', 'Without trades, the weight follows the prices.'),
        err(w + s - b, 'Added the gap between the two returns.', 'The returns work on the money, and not on the weights.'),
        err(100 - answer, 'Gave the weight of the bonds.', 'The question asks for shares.'),
      ], 1, 99), 3),
    };
  }),
  check: (q) => {
    const [w, rest, s, b] = percents(q) as [number, number, number, number];
    const x = w * (100 + (/shares lose/.test(q.prompt.text) ? -s : s));
    return (100 * x) / (x + rest * (100 + b));
  },
});

const backToTarget = figureTemplate({
  id: 'V31.trade-back-to-the-target',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const w = rng.pick([0.4, 0.5, 0.6, 0.7]);
    const [shares, bonds, gold] = [rng.int(20, 90), rng.int(15, 60), rng.int(3, 15)].map((x) => x * LAKH) as [number, number, number];
    const total = shares + bonds + gold;
    const trade = tradeTo(w, shares, bonds + gold);
    const answer = Math.abs(trade);
    if (answer < 0.03 * total || answer > 0.25 * total) return null;
    return {
      text: `The policy of ${pickPerson(rng)} is ${plain(w * 100)}% in shares. Today the holdings are worth the sums in the table. For how much must shares be **${trade > 0 ? 'bought' : 'sold'}** to come back to the policy?`,
      tables: [table(['Class', 'Value today (₹)'], [['Shares', rupees(shares).slice(2)], ['Bonds', rupees(bonds).slice(2)], ['Gold', rupees(gold).slice(2)]])],
      conventions: [NO_COSTS, `The money ${trade > 0 ? 'comes from' : 'goes into'} bonds and gold. Nothing is added or taken out.`],
      hints: ['How much should be in shares, measured by the total of today?', 'A trade between classes leaves the total as it is.'],
      working: [
        { title: 'Total', text: rupees(total) },
        { title: 'Target for shares', text: `${plain(w * 100)}% of ${rupees(total)} = ${rupees(near(w * total))}` },
        { title: trade > 0 ? 'To buy' : 'To sell', text: `${rupees(Math.max(near(w * total), shares))} − ${rupees(Math.min(near(w * total), shares))} = ${rupees(near(answer))}` },
      ],
      explanation: `${rupees(near(answer))} of shares are ${trade > 0 ? 'bought' : 'sold'}. Coming back to the target means buying what has fallen behind and selling what has run ahead.`,
      answer: near(answer),
      errors: keyed(rng, [
        err(near(Math.abs(w * (shares + bonds) - shares)), 'Left the gold out of the total.', 'The policy counts all the money.'),
        err(near(Math.abs((w * (bonds + gold)) / (1 - w) - shares)), 'Kept bonds and gold as they are.', 'The money for the trade has to come from there or go there.'),
        err(near(w * total), 'Gave the target itself.', `Shares worth ${rupees(shares)} are held already.`),
        err(near(w * answer), 'Took only the policy part of the gap.', 'The whole gap has to be closed.'),
        err(near(Math.abs(shares - total / 2)), 'Went to half of the total.', `The policy is ${plain(w * 100)}%.`),
      ].filter((x) => w !== 0.5 || !x.mistake.startsWith('Went')), 2),
    };
  }),
  check: (q) => {
    const xs = columnOf(q, 1);
    return near(Math.abs((percents(q)[0] as number) / 100 * xs.reduce((a, b) => a + b, 0) - at(xs, 0)));
  },
});

const band = signedTemplate({
  id: 'V31.move-of-prices-that-reaches-the-band',
  conceptId: 'c3',
  difficulty: 'complex',
  format: { ...SIGNED_1, text: (n) => `${n < 0 ? '−' : '+'}${SIGNED_1.text(Math.abs(n))}%` },
  build: patiently((rng) => {
    const w = rng.pick([40, 50, 60, 70]);
    const half = rng.pick([3, 4, 5, 6, 8, 10]);
    const up = rng.bool();
    const limit = up ? w + half : w - half;
    const answer = moveToLimit(w / 100, limit / 100);
    const wrongSign = up ? 1 : -1;
    return {
      text: `A fund holds ${w}% in shares and the rest in treasury bills. It trades only when the weight of the shares leaves a band from ${w - half}% to ${w + half}%. By how much must share prices ${up ? 'rise' : 'fall'} from here until the ${up ? 'upper' : 'lower'} edge is reached?`,
      conventions: ['The treasury bills keep their value during this time.', NO_COSTS],
      hints: [`Take ₹ ${w} in shares and ₹ ${100 - w} in bills. The bills stay.`, `When the bills are ${100 - limit}% of the whole, what are the shares worth?`],
      working: [
        { title: 'Total at the edge', text: `${100 - w} ÷ ${plain((100 - limit) / 100)} = ${plain((100 - w) / ((100 - limit) / 100), 2)}` },
        { title: 'Shares at the edge', text: `${plain((100 - w) / ((100 - limit) / 100), 2)} − ${100 - w} = ${plain((100 - w) / ((100 - limit) / 100) - (100 - w), 2)}` },
        { title: 'Move of prices', text: `${plain((100 - w) / ((100 - limit) / 100) - (100 - w), 2)} ÷ ${w} − 1 = ${SIGNED_1.text(answer)}%` },
      ],
      explanation: `Share prices must ${up ? 'rise' : 'fall'} by ${SIGNED_1.text(Math.abs(answer))}%. This is far more than ${half} points, as the total moves along with the shares.`,
      answer,
      errors: keyed(rng, [
        err((wrongSign * half * 100) / w, 'Let the total stay at 100.', 'If share prices move, the total moves too, and this slows the change of the weight.'),
        err(wrongSign * half, 'Took points of weight for percent of price.', `A weight that goes from ${w}% to ${limit}% needs a larger move of prices.`),
        err(wrongSign * ((half * 100) / (100 - w)), 'Divided by the part in treasury bills.', 'The move is measured on the shares.'),
        err(wrongSign * Math.abs(moveToLimit(w / 100, (up ? w - half : w + half) / 100)), 'Worked out the other edge and changed the sign.', 'The way up and the way down are not equally long.'),
        err(wrongSign * 2 * Math.abs(answer), 'Took the whole width of the band.', 'The weight starts in the middle of the band.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [w, lo, hi] = percents(q) as [number, number, number];
    const edge = /prices rise/.test(q.prompt.text) ? hi : lo;
    // Halve the interval of possible moves until the weight fits.
    let [a, b] = [-100, 400];
    for (let i = 0; i < 80; i++) { const x = (a + b) / 2; const s = w * (1 + x / 100); if ((100 * s) / (s + 100 - w) < edge) a = x; else b = x; }
    return a;
  },
});

export const mixTemplates: Template[] = [forGoal, tactical, drift, backToTarget, band].map((t) => twoMarks(t as Template));
