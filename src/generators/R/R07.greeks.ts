/** R07 figure templates on the Greeks: covering written or held options, small moves, time, and several Greeks together. */
import { greeks } from '@/engine/markets/optionModels';
import type { OptionKind } from '@/engine/markets/optionPayoff';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { PAISE, RUPEE, cellValue, computedTextTemplate, err, evenly, figureTemplate, grab, keyed, nos, p2, patiently, pickPerson, pickShare, pickSpot, resultTemplate, rs, sums, tidy, twoMarks } from './R04.shared';
import { r2, r4, s2 } from './R07.shared';
import { table } from '@/content/rich';

const market = (rng: Rng) => {
  const spot = pickSpot(rng, 300, 900);
  return { spot, strike: spot + rng.pick([-30, -20, -10, 0, 10, 20, 30]), years: rng.pick([0.25, 0.5]), ratePct: rng.pick([6, 7, 8]), volatilityPct: rng.pick([25, 30, 35]) };
};
const LOTS = [100, 200, 250, 400, 500] as const;
const OPTIONS: OptionFormat = { dp: 0, text: (n) => `${nos(n)} ${n === 1 ? 'contract' : 'contracts'}`, roundingNote: 'Numbers of contracts are rounded to whole contracts.' };
const signedDelta = (x: number) => s2(x);

const cover = computedTextTemplate({
  id: 'R07.shares-that-cover-options',
  conceptId: 'c6',
  difficulty: 'easy',
  build: evenly((rng: Rng, wanted) => {
    const kind: OptionKind = rng.pick(['call', 'put']);
    const written = (kind === 'call') === wanted;
    const d = r2(greeks(kind, market(rng)).delta);
    const [lot, n] = [rng.pick(LOTS), rng.pick([5, 8, 10, 12, 20])];
    const size = Math.abs(d);
    const all = lot * n;
    // Half a share would leave two answers open.
    if (Math.abs(size - 0.5) < 0.03 || size < 0.15 || size > 0.9 || Math.abs(((size * all) % 1) - 0.5) < 1e-6) return null;
    const buy = wanted;
    const say = (b: boolean, x: number) => `${b ? 'Buy' : 'Sell short'} ${nos(Math.round(x))} shares`;
    const correct = say(buy, size * all);
    return {
      text: `${pickPerson(rng)} has ${written ? 'written' : 'bought'} ${n} contracts of ${kind}s on the share of ${pickShare(rng)}, each for ${lot} shares. The delta of one ${kind} is ${signedDelta(d)}. ${rng.bool() ? 'The position is to be made safe against small moves of the share.' : 'Small moves of the share shall not change the worth of the whole position.'} What has to be done?`,
      conventions: ['Delta is given for a bought option on one share.'],
      hints: ['How much does the position lose or gain if the share rises by one rupee? The shares must do the opposite.'],
      working: [
        { title: 'Options', text: `${n} × ${lot} = ${nos(all)}` },
        { title: 'Delta of the position', text: `${written ? '−' : ''}${nos(all)} × ${d < 0 ? `(${signedDelta(d)})` : signedDelta(d)} = ${buy ? '−' : '+'}${nos(size * all)}` },
        { title: 'Shares', text: `${buy ? '+' : '−'}${nos(size * all)}, so that the sum is nil` },
      ],
      explanation: `${correct}. ${buy ? 'The options lose from a rise' : 'The options gain from a rise'}, by ${rs(tidy(size * all))} for each rupee. The shares do the opposite.`,
      correct,
      errors: [
        err(say(!buy, size * all), 'Took the wrong direction.', 'This would double the risk instead of removing it.', true),
        err(say(buy, all), 'Covered each option with a whole share.', `One option moves by only ${s2(size)} rupees for one rupee of the share.`),
        err(say(buy, (1 - size) * all), `Used the delta of the ${kind === 'call' ? 'put' : 'call'}.`, `For the ${kind} it is ${signedDelta(d)}.`),
        err(say(buy, size * lot), 'Counted one contract only.', `There are ${n} contracts.`),
      ],
    };
  }),
  check(q) {
    const t = q.prompt.text;
    const m = /delta of one (call|put) is (−?)(0\.\d+)/.exec(t);
    const d = (m?.[2] === '−' ? -1 : 1) * Number(m?.[3]);
    const x = -(/has written/.test(t) ? -1 : 1) * d * grab(q, /(\d+) contracts of/) * grab(q, /each for (\d+) shares/);
    return `${x > 0 ? 'Buy' : 'Sell short'} ${nos(Math.round(Math.abs(x)))} shares`;
  },
});

const contracts = figureTemplate({
  id: 'R07.contracts-that-cover-a-holding',
  conceptId: 'c6',
  difficulty: 'medium',
  format: OPTIONS,
  build: patiently((rng: Rng) => {
    const kind: OptionKind = rng.pick(['call', 'put']);
    const lot = rng.pick(LOTS);
    const size = rng.pick([0.25, 0.32, 0.4, 0.5, 0.6, 0.64, 0.625, 0.75, 0.8]);
    const n = rng.int(6, 40);
    const held = tidy(n * lot * size);
    if (held % 50 !== 0 || size === 0.5) return null;
    const act = kind === 'call' ? 'write' : 'buy';
    return {
      text: `${pickPerson(rng)} holds ${nos(held)} shares of ${pickShare(rng)} and wants to ${act} ${kind}s, so that small moves of the share do not change the worth of the whole position. The delta of one ${kind} is ${kind === 'put' ? '−' : ''}${size}. One contract is for ${lot} shares. How many contracts are needed?`,
      conventions: ['Delta is given for a bought option on one share.'],
      hints: [`One ${kind} makes up for only a part of one share. Are more or fewer options than shares needed?`],
      working: [
        { title: `${kind === 'call' ? 'Calls' : 'Puts'}`, text: `${nos(held)} ÷ ${size} = ${nos(n * lot)}` },
        { title: 'Contracts', text: `${nos(n * lot)} ÷ ${lot} = ${n}` },
      ],
      explanation: `${n} contracts. For each rupee that the share falls, the holding loses ${rs(held)} and the ${kind}s bring ${nos(n * lot)} × ${size} = ${rs(held)}.`,
      answer: n,
      errors: keyed(rng, [
        err(held / lot, 'Took one option for each share.', `An option makes up for only ${size} of a share.`),
        err((held * size) / lot, 'Multiplied by the delta.', 'This gives shares for options. Here options are looked for, so divide.'),
        err(held / (1 - size) / lot, `Used the delta of the ${kind === 'call' ? 'put' : 'call'}.`, `The delta of the ${kind} is ${kind === 'put' ? '−' : ''}${size}.`),
        err((held * (1 + size)) / lot, 'Added the delta to one.', 'Divide the number of shares by the delta.'),
        err((held * (2 - size)) / lot, 'Added what is missing to one share.', 'Divide the number of shares by the delta.'),
      ].map((e) => ({ ...e, value: Math.round(e.value) })).filter((e) => e.value !== n), 3),
    };
  }, 400),
  check: (q) => Number(/holds ([\d,]+) shares/.exec(q.prompt.text)?.[1]?.replace(/,/g, '')) / grab(q, /is −?(0\.\d+)\. One/) / grab(q, /contract is for (\d+) shares/),
});

const hedged = resultTemplate({
  id: 'R07.result-of-a-delta-hedge',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patiently((rng: Rng) => {
    const kind = 'call' as const;
    const m = market(rng);
    const g = greeks(kind, m);
    const [delta, c0] = [r2(g.delta), r2(g.value)];
    const move = rng.pick([-1, 1]) * rng.pick([0.08, 0.1, 0.12]) * m.spot;
    const step = Math.round(move);
    const c1 = r2(greeks(kind, { ...m, spot: m.spot + step }).value);
    const all = rng.pick([1000, 2000, 3000, 4000, 5000]);
    const written = rng.bool();
    const s = written ? 1 : -1;
    const [shares, options] = [s * delta * step * all, -s * (c1 - c0) * all];
    const answer = tidy(shares + options);
    if (Math.abs(answer) < 150 || !Number.isInteger(answer)) return null;
    const n = tidy(delta * all);
    return {
      text: `${pickPerson(rng)} has ${written ? 'written' : 'bought'} ${nos(all)} calls on the share of ${pickShare(rng)}, each for one share, and has covered them by ${written ? 'buying shares' : 'selling shares short'} according to the delta of ${s2(delta)}. The share costs ${rs(m.spot)} and the call ${p2(c0)}. Overnight the firm publishes its results. The next morning the share costs ${rs(m.spot + step)} and the call ${p2(c1)}. What is the result of the whole position?`,
      conventions: ['Ignore interest and dealing costs. The shares have not been adjusted in between.'],
      hints: ['Work out the shares and the calls one after the other, each with its sign.'],
      working: [
        { title: 'Shares', text: `${nos(n)} ${written ? 'held' : 'sold short'}, move of ${step < 0 ? '−' : '+'}${Math.abs(step)}: ${rs(tidy(shares))}` },
        { title: 'Calls', text: `${nos(all)} ${written ? 'written' : 'bought'}, move of ${c1 < c0 ? '−' : '+'}${toDecimals(Math.abs(c1 - c0), 2)}: ${rs(tidy(options))}` },
        { title: 'Together', text: rs(answer) },
      ],
      explanation: `${answer < 0 ? 'A loss' : 'A gain'} of ${rs(Math.abs(answer))}. The cover works for very small moves only. After a large move in either direction the writer of options loses and the buyer gains. This is the effect of gamma.`,
      answer,
      errors: keyed(rng, [
        err(-answer, 'Took the other side.', `${written ? 'The calls were written, the shares bought' : 'The calls were bought, the shares sold short'}.`),
        err(tidy(shares - options), 'Added two moves that work against each other.', `When the share ${step > 0 ? 'rises' : 'falls'}, one part gains and the other loses.`),
        err(tidy(s * step * all + options), 'Counted a whole share for each call.', `Only ${s2(delta)} shares were taken for each call.`),
        err(tidy(shares), 'Left out the calls.', 'Their price has changed too.'),
        err(tidy(options), 'Left out the shares.', 'They were taken to make up for the calls.'),
      ].filter((e) => Number.isInteger(e.value)), 3),
    };
  }, 200),
  check(q) {
    const [s0, c0, s1, c1] = sums(q) as [number, number, number, number];
    const t = q.prompt.text;
    const all = Number(/(?:written|bought) ([\d,]+) calls/.exec(t)?.[1]?.replace(/,/g, ''));
    return tidy((/has written/.test(t) ? 1 : -1) * all * (grab(q, /delta of (0\.\d+)/) * (s1 - s0) - (c1 - c0)));
  },
});

const adjust = figureTemplate({
  id: 'R07.shares-to-trade-after-a-move',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEE,
  build: patiently((rng: Rng) => {
    const m = market(rng);
    const g = greeks('call', m);
    const [delta, gamma] = [r2(g.delta), r4(g.gamma)];
    const all = rng.pick([1000, 2000, 5000, 10000]);
    const up = rng.bool();
    const step = rng.pick([5, 8, 10, 12, 15]);
    const next = tidy(delta + (up ? 1 : -1) * gamma * step);
    const price = m.spot + (up ? step : -step);
    const trade = tidy(gamma * step * all);
    if (!Number.isInteger(trade) || next > 0.95 || next < 0.1 || trade < 20) return null;
    const answer = trade * price;
    return {
      text: `A bank has written ${nos(all)} calls on the share of ${pickShare(rng)}, each for one share, and holds shares to be safe against small moves. The share costs ${rs(m.spot)}, the delta of a call is ${s2(delta)} and its gamma ${gamma}. Then the share ${up ? 'rises' : 'falls'} by ${rs(step)}. For how much money does the bank have to ${up ? 'buy more shares' : 'sell shares'} so that it is safe again?`,
      conventions: ['The new delta is found with delta and gamma. The bank trades at the new share price. Ignore dealing costs.'],
      hints: ['New delta = delta + gamma × move.', 'Shares to trade = change in delta × number of calls.'],
      working: [
        { title: 'New delta', text: `${s2(delta)} ${up ? '+' : '−'} ${gamma} × ${step} = ${next}` },
        { title: 'Shares to trade', text: `${tidy(gamma * step)} × ${nos(all)} = ${nos(trade)}` },
        { title: 'Money', text: `${nos(trade)} × ${price} = ${rs(answer)}` },
      ],
      explanation: `${rs(answer)}. The bank ${up ? 'buys after a rise' : 'sells after a fall'}. Whoever covers written options always trades in this unlucky direction, and this costs money over time.`,
      answer,
      errors: keyed(rng, [
        err(trade * m.spot, 'Used the old share price.', `The bank trades at ${rs(price)}.`),
        err(next * all * price, 'Traded the whole new number of shares.', 'It holds most of them already. Only the change is traded.'),
        err(gamma * all * price, 'Left out the size of the move.', `Gamma is the change in delta for one rupee. The share has moved by ${rs(step)}.`),
        err((trade / 2) * price, 'Took half of the gamma.', 'The half belongs to the change in the value of the option, not to the change in delta.'),
        err(trade * step, 'Multiplied by the move instead of the price.', 'Each share costs its full price.'),
      ].filter((e) => Number.isInteger(tidy(e.value))).map((e) => ({ ...e, value: tidy(e.value) })), 2),
    };
  }, 200),
  check(q) {
    const t = q.prompt.text;
    const all = Number(/written ([\d,]+) calls/.exec(t)?.[1]?.replace(/,/g, ''));
    const [s, step] = sums(q) as [number, number];
    return tidy(grab(q, /its gamma (0\.\d+)/) * step * all * (s + (/share rises by/.test(t) ? step : -step)));
  },
});

const curve = figureTemplate({
  id: 'R07.new-value-with-delta-and-gamma',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const kind: OptionKind = rng.pick(['call', 'put']);
    const m = market(rng);
    const g = greeks(kind, m);
    const [value, delta, gamma] = [r2(g.value), r2(g.delta), r4(g.gamma)];
    const up = rng.bool();
    const step = rng.pick([6, 8, 10, 12, 15, 20]);
    const move = up ? step : -step;
    const [first, second] = [delta * move, 0.5 * gamma * move * move];
    const answer = value + first + second;
    if (answer < 3 || second < 0.1) return null;
    return {
      text: `A ${kind} on the share of ${pickShare(rng)} is worth ${p2(value)}. Its delta is ${s2(delta)} and its gamma ${gamma}. The share ${up ? 'rises' : 'falls'} by ${rs(step)} at once. What is the ${kind} worth now, if delta and gamma are used?`,
      conventions: ['Volatility, rate and time stay the same. Round only the last figure.'],
      hints: ['Change ≈ delta × move + ½ × gamma × move²'],
      working: [
        { title: 'Delta part', text: `${delta < 0 ? `(${s2(delta)})` : s2(delta)} × ${up ? step : `(−${step})`} = ${p2(first)}` },
        { title: 'Gamma part', text: `0.5 × ${gamma} × ${step}² = ${p2(second)}` },
        { title: 'New value', text: `Old value and both parts: ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. The gamma part is above nil for a rise and for a fall. That is why the holder of an option does better than delta alone says.`,
      answer,
      errors: keyed(rng, [
        err(value + first, 'Left out gamma.', 'Delta itself changes as the share moves.'),
        err(value + first + 2 * second, 'Left out the one half.', 'Delta grows step by step, so on average half of the change counts.'),
        err(value + first - second, 'Took the gamma part off.', 'It is added for a bought option, in both directions.'),
        err(value - first + second, 'Took the wrong sign for the delta part.', `The ${kind} ${(first > 0) ? 'gains' : 'loses'} when the share ${up ? 'rises' : 'falls'}.`),
        err(value + first + 0.5 * gamma * step, 'Did not square the move.', 'The move counts twice: for the change in delta and for the share.'),
      ].filter((e) => e.value > 0.5 && Math.abs(e.value - answer) > 0.05), 5),
    };
  }, 80),
  check(q) {
    const m = /delta is (−?)(0\.\d+) and its gamma (0\.\d+)/.exec(q.prompt.text);
    const [v, step] = sums(q) as [number, number];
    const move = (/share rises/.test(q.prompt.text) ? 1 : -1) * step;
    return v + (m?.[1] === '−' ? -1 : 1) * Number(m?.[2]) * move + 0.5 * Number(m?.[3]) * move * move;
  },
});

const decay = figureTemplate({
  id: 'R07.value-lost-with-the-days',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEE,
  build: patiently((rng: Rng) => {
    const theta = Math.round(greeks('call', market(rng)).theta / 3.65) * 3.65;
    const day = tidy(-theta / 365);
    const days = rng.pick([5, 7, 10, 14, 20]);
    const [lot, n] = [rng.pick(LOTS), rng.pick([2, 3, 4, 5, 10])];
    const answer = tidy(day * days * lot * n);
    if (day < 0.05 || !Number.isInteger(answer)) return null;
    return {
      text: `${pickPerson(rng)} holds ${n} contracts of calls on the share of ${pickShare(rng)}, each for ${lot} shares. The theta of one call is ${p2(theta)} a year. Share price, volatility and rate do not change. About how much do the calls lose in ${days} days?`,
      conventions: ['A year has 365 days here. Theta is taken as steady over these days.'],
      hints: ['Theta for one day first, then the days, then all options.'],
      working: [
        { title: 'One call, one day', text: `${toDecimals(-theta, 2)} ÷ 365 = ${rs(day)}` },
        { title: 'All calls', text: `${toDecimals(day, 2)} × ${days} × ${n} × ${lot} = ${rs(answer)}` },
      ],
      explanation: `${rs(answer)}. Time works against the holder of an option and for its writer. Near the last day the loss of an option at the money gets faster.`,
      answer,
      errors: keyed(rng, [
        err((-theta / 250) * days * lot * n, 'Divided by 250 trading days.', 'The question counts 365 days in a year.'),
        err((answer / n), 'Counted one contract only.', `There are ${n} contracts.`),
        err((-theta / 12) * lot * n, 'Took a whole month.', `The question asks for ${days} days.`),
        err((-theta / 360) * days * lot * n, 'Divided by 360 days.', 'The question counts 365 days in a year.'),
        err(answer * 2, 'Counted the loss twice.', 'Theta holds the whole effect of the time.'),
      ], 4),
    };
  }, 100),
  check: (q) => tidy(((sums(q).find((x) => x < 0) as number) * -1 / 365) * grab(q, /lose in (\d+) days/) * grab(q, /holds (\d+) contracts/) * grab(q, /each for (\d+) shares/)),
});

const together = figureTemplate({
  id: 'R07.new-value-with-four-greeks',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const kind: OptionKind = rng.pick(['call', 'put']);
    const m = market(rng);
    const g = greeks(kind, m);
    const [value, delta, theta, vega, rho] = [r2(g.value), r2(g.delta), r2(g.theta / 365), r2(g.vega / 100), r2(g.rho / 100)];
    const up = rng.bool();
    const [step, days] = [rng.int(2, 6), rng.pick([2, 3, 5])];
    const dv = rng.pick([-3, -2, -1, 1, 2, 3]);
    const dr = rng.pick([-1, -0.5, 0.5, 1]);
    const parts = [delta * (up ? step : -step), theta * days, vega * dv, rho * dr] as [number, number, number, number];
    const answer = tidy(value + parts.reduce((a, b) => a + b, 0));
    if (theta === 0 || rho === 0 || answer < 3 || Math.abs(answer - value) < 0.3) return null;
    const t = (x: number) => (x < 0 ? `−${toDecimals(-x, 2)}` : toDecimals(x, 2));
    return {
      text: `A ${kind} on the share of ${pickShare(rng)} is worth ${p2(value)}. The table shows its Greeks. In the next ${days} days the share ${up ? 'rises' : 'falls'} by ${rs(step)}, the volatility ${dv > 0 ? 'goes up' : 'goes down'} by ${Math.abs(dv)} ${Math.abs(dv) === 1 ? 'point' : 'points'} and the risk-free rate ${dr > 0 ? 'goes up' : 'goes down'} by ${Math.abs(dr)} ${Math.abs(dr) === 1 ? 'point' : 'points'}. What will the ${kind} be worth, as estimated with these four figures?`,
      tables: [table(['Greek', 'For a change of', 'Value'], [['Delta', '₹ 1 in the share', t(delta)], ['Theta', 'one day less', t(theta)], ['Vega', 'one point more volatility', t(vega)], ['Rho', 'one point more in the rate', t(rho)]], 'Change in the value of one option, in ₹')],
      conventions: ['One point is one percentage point. Gamma is left out. Round only the last figure.'],
      hints: ['Four small changes, each with its sign. Add them to the old value.'],
      working: [
        { title: 'Share', text: `${t(delta)} × ${up ? step : `(−${step})`} = ${t(parts[0])}` },
        { title: 'Time', text: `${t(theta)} × ${days} = ${t(parts[1])}` },
        { title: 'Volatility', text: `${t(vega)} × ${dv < 0 ? `(−${-dv})` : dv} = ${t(parts[2])}` },
        { title: 'Rate', text: `${t(rho)} × ${dr < 0 ? `(−${-dr})` : dr} = ${toDecimals(Math.abs(parts[3]), 3) === '0.000' ? '0.00' : `${parts[3] < 0 ? '−' : ''}${tidy(Math.abs(parts[3]))}`}` },
        { title: 'New value', text: `${t(value)} and the four changes: ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. Each Greek answers one “what if”. For small changes the answers can be added up.`,
      answer,
      errors: keyed(rng, [
        err(answer - 2 * parts[0], 'Took the wrong sign for the share.', `The delta is ${t(delta)}, and the share ${up ? 'rises' : 'falls'}.`),
        err(answer - 2 * parts[1], 'Added the loss of time value.', 'Theta has a minus sign here: each day costs value.'),
        err(answer - 2 * parts[2], 'Took the wrong sign for the volatility.', `More volatility raises the value, and it ${dv > 0 ? 'goes up' : 'goes down'} here.`),
        err(answer - 2 * parts[3], 'Took the wrong sign for the rate.', `Rho is ${t(rho)}, and the rate ${dr > 0 ? 'goes up' : 'goes down'}.`),
        err(answer - parts[1] * (days - 1) / days, 'Counted one day only.', `${days} days pass.`),
      ].filter((e) => e.value > 0.5 && Math.abs(e.value - answer) > 0.04), 4),
    };
  }, 100),
  check(q) {
    const t = q.prompt.text;
    const [delta, theta, vega, rho] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => cellValue(r[2])) as [number, number, number, number];
    const [v, step] = sums(q) as [number, number];
    const points = (re: RegExp) => { const m = re.exec(t); return (m?.[1] === 'up' ? 1 : -1) * Number(m?.[2]); };
    return tidy(v + delta * (/share rises/.test(t) ? step : -step) + theta * grab(q, /next (\d+) days/) + vega * points(/volatility goes (up|down) by ([\d.]+)/) + rho * points(/rate goes (up|down) by ([\d.]+)/));
  },
});

const portfolio = resultTemplate({
  id: 'R07.small-move-on-a-mixed-position',
  conceptId: 'c7',
  difficulty: 'medium',
  build: patiently((rng: Rng) => {
    const m = market(rng);
    const [dc, dp] = [r2(greeks('call', { ...m, strike: m.strike + 20 }).delta), r2(greeks('put', { ...m, strike: m.strike - 20 }).delta)];
    const held = rng.step(200, 2000, 100);
    const [nc, np] = [rng.step(500, 3000, 500), rng.step(500, 3000, 500)];
    const [sc, sp] = [rng.pick([-1, 1]), rng.pick([-1, 1])];
    const step = rng.pick([-3, -2, 2, 3]);
    const parts = [held, sc * nc * dc, sp * np * dp] as [number, number, number];
    const total = tidy(parts[0] + parts[1] + parts[2]);
    const answer = tidy(total * step);
    if (!Number.isInteger(answer) || Math.abs(answer) < 200 || nc === np) return null;
    const s = (x: number) => `${x < 0 ? '−' : '+'}${nos(Math.abs(tidy(x)))}`;
    const did = (x: number) => (x > 0 ? 'has bought' : 'has written');
    return {
      text: `${pickPerson(rng)} holds ${nos(held)} shares of ${pickShare(rng)}, ${did(sc)} ${nos(nc)} calls with a delta of ${s2(dc)} each, and ${did(sp)} ${nos(np)} puts with a delta of ${s2(dp)} each. Each option is for one share. The share ${step > 0 ? 'rises' : 'falls'} by ${rs(Math.abs(step))}. What is the result of the whole position, by delta?`,
      conventions: ['Delta is given for a bought option. Gamma and time are left out.'],
      hints: ['Turn everything into shares: number × delta, with a minus sign for written options.'],
      working: [
        { title: 'Calls as shares', text: `${sc < 0 ? '−' : ''}${nos(nc)} × ${s2(dc)} = ${s(parts[1])}` },
        { title: 'Puts as shares', text: `${sp < 0 ? '−' : ''}${nos(np)} × (${s2(dp)}) = ${s(parts[2])}` },
        { title: 'Together', text: `+${nos(held)} ${parts[1] < 0 ? '−' : '+'} ${nos(Math.abs(tidy(parts[1])))} ${parts[2] < 0 ? '−' : '+'} ${nos(Math.abs(tidy(parts[2])))} = ${s(total)} shares` },
        { title: 'Result', text: `${s(total)} × ${step < 0 ? `(−${-step})` : step} = ${rs(answer)}` },
      ],
      explanation: `${answer < 0 ? 'A loss' : 'A gain'} of ${rs(Math.abs(answer))}. For small moves the position behaves like ${nos(Math.abs(total))} shares ${total > 0 ? 'held' : 'sold short'}.`,
      answer,
      errors: keyed(rng, [
        err(tidy((parts[0] + parts[1] - parts[2]) * step), 'Took the wrong sign for the puts.', `Bought puts lose from a rise, written puts gain from it. ${sp > 0 ? 'These were bought' : 'These were written'}.`),
        err(tidy((parts[0] - parts[1] + parts[2]) * step), 'Took the wrong sign for the calls.', `Bought calls gain from a rise, written calls lose from it. ${sc > 0 ? 'These were bought' : 'These were written'}.`),
        err(tidy((parts[1] + parts[2]) * step), 'Left out the shares.', 'Each share has a delta of one.'),
        err(-answer, 'Turned the direction of the move round.', `The share ${step > 0 ? 'rises' : 'falls'}.`),
        err(tidy(parts[0] * step), 'Counted the shares only.', 'The options move as well.'),
      ].filter((e) => Number.isInteger(e.value) && e.value !== 0), 4),
    };
  }, 200),
  check(q) {
    const t = q.prompt.text;
    const n = (x: string | undefined) => Number((x ?? 'NaN').replace(/,/g, ''));
    const o = [...t.matchAll(/has (bought|written) ([\d,]+) (?:calls|puts) with a delta of (−?)(0\.\d+)/g)];
    const total = n(/holds ([\d,]+) shares/.exec(t)?.[1]) + o.reduce((a, m) => a + (m[1] === 'bought' ? 1 : -1) * n(m[2]) * (m[3] === '−' ? -1 : 1) * Number(m[4]), 0);
    return tidy(total * (sums(q)[0] as number) * (/The share rises/.test(t) ? 1 : -1));
  },
});

export const greekTemplates: Template[] = [cover, contracts, adjust, hedged, curve, decay, portfolio, together].map((t) => twoMarks(t as Template));
