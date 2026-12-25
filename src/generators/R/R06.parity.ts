/** R06 figure templates on put-call parity: two baskets, one price from the other three, a dividend, and arbitrage. */
import type { OptionFormat } from '../shared/objective';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PAISE, RUPEE, computedTextTemplate, dec, err, evenly, f4, figureTemplate, keyed, p2, patiently, pickLot, pickPerson, pickShare, pickSpot, rs, sums, twoMarks } from './R04.shared';
import { NO_COSTS, other, pickPrices, round2, round4 } from './R06.shared';

const EXACT = 'Use the factors as given and round only the last figure.';

const basket = figureTemplate({
  id: 'R06.worth-of-a-basket-at-expiry',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEE,
  build(rng) {
    const s = pickSpot(rng);
    const k = s + rng.pick([-20, -10, 10, 20]);
    const e = k + rng.pick([-1, 1]) * 2 * rng.int(6, 45);
    const first = rng.bool();
    const answer = Math.max(e, k);
    return {
      text: `${pickPerson(rng)} holds a basket until the last day of the options in it: ${first ? `one European call on the share of ${pickShare(rng)} with an exercise price of ${rs(k)}, and a deposit that will have grown to ${rs(k)} on that day` : `one share of ${pickShare(rng)} and one European put on it with an exercise price of ${rs(k)}`}. On the last day the share costs ${rs(e)}. What is the basket worth then?`,
      conventions: ['The premiums were paid earlier and do not count here.'],
      hints: ['Find what each of the two parts brings on this day and add them.'],
      working: first
        ? [{ title: 'Call', text: e > k ? `${e} − ${k} = ${rs(e - k)}` : 'Lapses: nil' }, { title: 'Deposit', text: rs(k) }, { title: 'Together', text: rs(answer) }]
        : [{ title: 'Share', text: rs(e) }, { title: 'Put', text: e < k ? `${k} − ${e} = ${rs(k - e)}` : 'Lapses: nil' }, { title: 'Together', text: rs(answer) }],
      explanation: `${rs(answer)}. Both baskets, call with deposit and share with put, are worth the higher of share price and exercise price. That is the heart of put-call parity.`,
      answer,
      errors: keyed(rng, rng.shuffle([
        err(Math.min(e, k), 'Took the lower of the two prices.', first ? 'The deposit is always there, and the call can only add to it.' : 'The put makes good what the share lacks to the exercise price.'),
        err((e + k) / 2, 'Took the average of the two prices.', 'One of the two is reached in full. Which one depends on the share price.'),
        err(Math.abs(e - k), 'Counted the option only.', `The ${first ? 'deposit' : 'share'} belongs to the basket too.`),
        err(e + k, 'Added both prices.', first ? 'Whoever uses the call pays with the deposit.' : 'Whoever uses the put gives the share away.'),
        err(answer + Math.abs(e - k), 'Added the difference of the prices once more.', 'The option closes the gap to the higher price and does no more.'),
      ]), 3),
    };
  },
  check(q) {
    const nums = sums(q);
    return Math.max(nums[0] as number, nums[nums.length - 1] as number);
  },
});

/** Text and reader for one missing price. */
const missing = (id: string, conceptId: string, difficulty: 'easy' | 'medium', yearly: boolean) => figureTemplate({
  id, conceptId, difficulty, format: PAISE,
  build: patiently((rng: Rng) => {
    const p = pickPrices(rng, yearly ? [12] : undefined);
    if (p === null) return null;
    const find = rng.pick(['call', 'put'] as const);
    const given = other(find);
    const { spot: s, strike: k, ratePct: r, months: m } = p;
    const f = yearly ? 1 / (1 + r / 100) : p.factor;
    // The printed premium is whole; the other one follows.
    const known = Math.round(p[given]);
    const pv = k * f;
    const answer = find === 'call' ? known + s - pv : known + pv - s;
    if (answer < 5 || Math.abs(answer - known) < 2) return null;
    const time = yearly ? 'one year' : `${m} months`;
    const sign = find === 'call' ? 1 : -1;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)}. A European ${given} on it with an exercise price of ${rs(k)} ends in ${time} and costs ${rs(known)}. The risk-free rate is ${r}% a year, ${yearly ? 'compounded yearly' : `compounded continuously, so ₹ 1 due in ${m} months is worth ₹ ${f4(f)} today`}. What should a European ${find} with the same exercise price and date cost?`,
      conventions: [NO_COSTS, yearly ? 'Round only the last figure.' : EXACT],
      hints: ['Call + present value of the exercise price = put + share.'],
      working: [
        { title: 'Exercise price today', text: yearly ? `${k} ÷ ${1 + r / 100} = ${rs(round2(pv))}` : `${k} × ${f4(f)} = ${rs(round2(pv))}` },
        { title: find === 'call' ? 'Call' : 'Put', text: find === 'call' ? `${known} + ${s} − ${dec(pv)} = ${p2(answer)}` : `${known} + ${dec(pv)} − ${s} = ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. At any other price, one of the two baskets would be too dear, and dealers could earn a sure gain.`,
      answer,
      errors: keyed(rng, [
        err(known + sign * (s - k), 'Left the exercise price undiscounted.', `It is paid only in ${time}.`),
        err(Math.abs(known - sign * (s - pv)), 'Exchanged call and put.', `The ${given} stands on the other side of the equation.`),
        err(Math.abs(known + sign * (s * f - k)), 'Discounted the share price.', 'The share costs this sum today. Only the exercise price lies in the future.'),
        err(Math.abs(known + sign * (s - k / f)), yearly ? 'Multiplied by the growth instead of dividing.' : 'Divided by the factor.', 'A sum of later is worth less today, not more.'),
        err(known * f + sign * (s - pv), 'Discounted the premium too.', 'It is a price of today.'),
      ].filter((e) => e.value > 0), 5),
    };
  }, 40),
  check(q) {
    const nums = sums(q);
    const [s, k, known] = nums as [number, number, number];
    const f = yearly ? 1 / (1 + Number(/rate is (\d+)% a year/.exec(q.prompt.text)?.[1]) / 100) : (nums[4] as number);
    return /should a European call/.test(q.prompt.text) ? known + s - k * f : known - s + k * f;
  },
});
const yearly = missing('R06.other-option-by-yearly-parity', 'c2', 'easy', true);
const continuous = missing('R06.other-option-by-continuous-parity', 'c2', 'medium', false);

const withDividend = figureTemplate({
  id: 'R06.parity-with-a-dividend',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng: Rng) => {
    const p = pickPrices(rng, [6, 9]);
    if (p === null) return null;
    const find = rng.pick(['call', 'put'] as const);
    const given = other(find);
    const { spot: s, strike: k, ratePct: r, months: m, factor: f } = p;
    const early = rng.pick([2, 3, 4]);
    const fd = round4(Math.exp((-r / 100) * (early / 12)));
    const d = rng.int(5, 16);
    const known = Math.round(p[given]) + (given === 'put' ? Math.round(d * 0.5) : 0);
    const net = s - d * fd;
    const pv = k * f;
    const answer = find === 'call' ? known + net - pv : known + pv - net;
    if (answer < 5) return null;
    const sign = find === 'call' ? 1 : -1;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)} and will pay a dividend of ${rs(d)} in ${early} months. A European ${given} with an exercise price of ${rs(k)} ends in ${m} months and costs ${rs(known)}. ₹ 1 due in ${early} months is worth ₹ ${f4(fd)} today, ₹ 1 due in ${m} months ₹ ${f4(f)}. What should a European ${find} with the same exercise price and date cost?`,
      conventions: ['Holders of options do not receive the dividend. Ignore tax and dealing costs.', EXACT],
      hints: ['The owner of the share gets the dividend, the owner of the call does not. Take its present value off the share price.'],
      working: [
        { title: 'Share without the dividend', text: `${s} − ${d} × ${f4(fd)} = ${rs(round2(net))}` },
        { title: 'Exercise price today', text: `${k} × ${f4(f)} = ${rs(round2(pv))}` },
        { title: find === 'call' ? 'Call' : 'Put', text: find === 'call' ? `${known} + ${dec(net)} − ${dec(pv)} = ${p2(answer)}` : `${known} + ${dec(pv)} − ${dec(net)} = ${p2(answer)}` },
      ],
      explanation: `${p2(answer)}. Call + present value of the exercise price = put + share − present value of the dividend.`,
      answer,
      errors: keyed(rng, [
        err(answer + sign * d * fd, 'Left out the dividend.', 'The share is worth less to someone who does not receive it.'),
        err(answer + sign * 2 * d * fd, 'Added the dividend to the share price.', 'It leaves the firm before the options end, so it is taken off.'),
        err(answer - sign * d * (1 - fd), 'Took the dividend off undiscounted.', `It is paid in ${early} months.`),
        err(Math.abs(known + sign * (net - k)), 'Left the exercise price undiscounted.', `It is paid only in ${m} months.`),
        err(answer - sign * d * (f - fd), `Discounted the dividend for ${m} months.`, `It is paid in ${early} months.`),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 0.02), 2),
    };
  }, 40),
  check(q) {
    const [s, d, k, known, , fd, , f] = sums(q) as number[] as [number, number, number, number, number, number, number, number];
    const gap = s - d * fd - k * f;
    return /should a European call/.test(q.prompt.text) ? known + gap : known - gap;
  },
});

const PC: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Rates in the options are rounded to one decimal place.' };
const hiddenRate = figureTemplate({
  id: 'R06.rate-hidden-in-four-prices',
  conceptId: 'c2',
  difficulty: 'complex',
  format: PC,
  build: patiently((rng: Rng) => {
    const s = pickSpot(rng, 300, 900);
    const k = s + rng.pick([-20, 0, 20, 40]);
    const r = rng.int(5, 13);
    const put = rng.int(Math.round(s * 0.05), Math.round(s * 0.1));
    const call = Math.round(put + s - k / (1 + r / 100));
    const outlay = s + put - call;
    const answer = (100 * (k - outlay)) / outlay;
    if (call < 8 || answer < 4 || Math.abs(((answer * 10) % 1) - 0.5) < 0.03) return null;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(s)}. European options on it with an exercise price of ${rs(k)} end in one year. The call costs ${rs(call)}, the put ${rs(put)}. ${pickPerson(rng)} buys the share and the put and writes the call. Which yearly rate of return is certain?`,
      conventions: ['No dividend is due. Ignore tax, margin and dealing costs. The rate is compounded yearly.'],
      hints: ['What is paid today for the three together, and what comes in on the last day at any share price?'],
      working: [
        { title: 'Paid today', text: `${s} + ${put} − ${call} = ${rs(outlay)}` },
        { title: 'Received in a year', text: `${rs(k)}, through the put or through the call` },
        { title: 'Rate', text: `${k} ÷ ${outlay} − 1 = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `${toDecimals(answer, 1)}%. Share, put and written call together are a loan without risk. If this rate is higher or lower than the market’s risk-free rate, parity is broken.`,
      answer,
      errors: keyed(rng, [
        err((100 * (k - outlay)) / k, 'Divided by the final sum.', 'A return is measured on what was paid today.'),
        err(Math.abs((100 * (k - s)) / s), 'Compared share price and exercise price only.', 'The premiums change the sum that is paid.'),
        err(Math.abs((100 * (k - (s + call - put))) / (s + call - put)), 'Exchanged the two premiums.', 'The put is paid for, the call brings money.'),
        err((100 * (k - outlay)) / s, 'Divided by the share price.', `The sum paid is ${rs(outlay)}.`),
        err((100 * (put + call)) / s, 'Added the premiums and divided by the share price.', 'One is paid, the other is received.'),
      ].filter((e) => e.value > 0.5), 5),
    };
  }, 60),
  check(q) {
    const [s, k, c, p] = sums(q) as [number, number, number, number];
    return 100 * (k / (s + p - c) - 1);
  },
});

/** Quotes of both options with one of them off by a few rupees. */
const offParity = (rng: Rng, wanted: boolean) => {
  const p = pickPrices(rng);
  if (p === null) return null;
  const shift = (wanted ? 1 : -1) * rng.int(5, 14);
  const [call, put] = rng.bool() ? [Math.round(p.call) + shift, p.put] : [Math.round(p.call), p.put - shift];
  const gap = call + p.strike * p.factor - put - p.spot;
  return call < 5 || put < 5 || Math.sign(gap) !== Math.sign(shift) || Math.abs(gap) < 4 ? null : { ...p, call, put, gap };
};

const steps = computedTextTemplate({
  id: 'R06.trade-that-uses-a-broken-parity',
  conceptId: 'c3',
  difficulty: 'medium',
  build: evenly((rng: Rng, wanted) => {
    const x = offParity(rng, wanted);
    if (x === null) return null;
    const dear = x.gap > 0;
    const pv = x.strike * x.factor;
    const A = 'Buy the share and the put, write the call, borrow';
    const B = 'Sell the share short, write the put, buy the call, lend';
    const C = 'Buy the share and the call, write the put, borrow';
    const D = 'Sell the share short, buy the put, write the call, lend';
    const correct = dear ? A : B;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(x.spot)}. European options on it with an exercise price of ${rs(x.strike)} end in ${x.months} months. The call costs ${rs(x.call)}, the put ${rs(x.put)}. ₹ 1 due in ${x.months} months is worth ₹ ${f4(x.factor)} today. Which trade brings a gain without risk?`,
      conventions: [NO_COSTS],
      hints: ['Compare call + present value of the exercise price with put + share. Buy the cheaper basket, sell the dearer one.'],
      working: [
        { title: 'Basket 1: call and deposit', text: `${x.call} + ${x.strike} × ${f4(x.factor)} = ${rs(round2(x.call + pv))}` },
        { title: 'Basket 2: put and share', text: `${x.put} + ${x.spot} = ${rs(x.put + x.spot)}` },
        { title: 'Trade', text: dear ? 'Basket 1 is dearer: sell it (write the call, borrow) and buy basket 2' : 'Basket 2 is dearer: sell it (write the put, sell the share short) and buy basket 1' },
      ],
      explanation: `${correct}. The two baskets are worth the same on the last day, so today’s difference of ${rs(round2(Math.abs(x.gap)))} is kept.`,
      correct,
      errors: [
        err(dear ? B : A, 'Bought the dearer basket.', 'This turns the sure gain into a sure loss.', true),
        err(C, 'Joined two options that both gain from a rise.', 'With the share this is a bet on a rise, and no arbitrage.'),
        err(D, 'Joined two options that both gain from a fall.', 'With the short sale this is a bet on a fall, and no arbitrage.'),
      ],
    };
  }),
  check(q) {
    const [s, k, c, p, , f] = sums(q) as [number, number, number, number, number, number];
    return c + k * f > p + s ? 'Buy the share and the put, write the call, borrow' : 'Sell the share short, write the put, buy the call, lend';
  },
});

const gain = figureTemplate({
  id: 'R06.arbitrage-gain-on-the-last-day',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEE,
  build: evenly((rng: Rng, wanted) => {
    const x = offParity(rng, wanted);
    if (x === null) return null;
    const lot = pickLot(rng);
    const g = x.growth;
    const outlay = x.spot + x.put - x.call;
    const each = x.strike - outlay * g;
    if (Math.sign(each) !== Math.sign(x.gap) || Math.abs(each) < 3) return null;
    const answer = round4(Math.abs(each) * lot);
    if (!Number.isInteger(answer)) return null;
    const dear = each > 0;
    const no = Math.abs(x.strike - outlay) * lot;
    return {
      text: `One share of ${pickShare(rng)} costs ${rs(x.spot)}. European options on it with an exercise price of ${rs(x.strike)} end in ${x.months} months. The call costs ${rs(x.call)}, the put ${rs(x.put)}. ₹ 1 lent or borrowed at the risk-free rate becomes ₹ ${f4(g)} in ${x.months} months. A dealer trades on one contract of each option, for ${lot} shares, puts in no money, and is left with a sure gain on the last day. How large is it?`,
      conventions: ['No dividend is due. The share can also be sold short, and its price is received at once. Ignore tax and dealing costs.', EXACT],
      hints: ['Share + put − call is the sum that is borrowed or lent today. What does it become?', 'On the last day the exercise price is paid or received, at any share price.'],
      working: [
        { title: 'Today', text: dear ? `Buy share and put, write the call: ${x.spot} + ${x.put} − ${x.call} = ${rs(outlay)} a share is borrowed` : `Sell the share short, write the put, buy the call: ${x.spot} + ${x.put} − ${x.call} = ${rs(outlay)} a share is lent` },
        { title: 'Last day', text: `${dear ? 'Loan to repay' : 'Loan comes back'}: ${outlay} × ${f4(g)} = ${rs(round4(outlay * g))}. Exercise price ${dear ? 'received' : 'paid'}: ${x.strike}` },
        { title: 'Gain', text: `${rs(round4(Math.abs(each)))} × ${lot} = ${rs(Math.round(answer))}` },
      ],
      explanation: `${rs(Math.round(answer))}. ${dear ? 'The call was too dear beside the put' : 'The put was too dear beside the call'}, and the dealer sold the dear side.`,
      answer,
      errors: keyed(rng, [
        err(no, 'Left out the interest.', `The money is ${dear ? 'borrowed' : 'lent'} for ${x.months} months.`),
        err(answer / g, 'Gave the gain in money of today.', 'The question asks for the last day.'),
        err(Math.abs(x.strike - (x.spot + x.call - x.put) * g) * lot, 'Exchanged the two premiums.', dear ? 'The put is bought, the call is written.' : 'The put is written, the call is bought.'),
        err(Math.abs(x.strike - x.spot * g + x.call - x.put) * lot, 'Left out the interest on the premiums.', 'They change hands today and move the sum of the loan.'),
        err(Math.abs(x.strike - x.spot * g) * lot, 'Left out the premiums.', 'They are part of the trade.'),
      ].filter((e) => e.value > 1 && Math.abs(e.value - answer) > 1), 5),
    };
  }),
  check(q) {
    const [s, k, c, p, , g] = sums(q) as [number, number, number, number, number, number];
    return Math.abs(k - (s + p - c) * g) * Number(/for (\d+) shares, puts/.exec(q.prompt.text)?.[1]);
  },
});

export const parityTemplates: Template[] = [basket, yearly, continuous, withDividend, hiddenRate, steps, gain].map((t) => twoMarks(t as Template));
