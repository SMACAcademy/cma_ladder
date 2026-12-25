/** R04 figure templates on first uses: a put beside shares, a call written on shares, and a call beside a short sale. */
import type { Template } from '../api';
import { PER_SHARE, RUPEE, err, figureTemplate, grab, keyed, nos, pickLot, pickPerson, pickShare, pickSpot, resultTemplate, rs, sums, twoMarks, way } from './R04.shared';

const FROM_COST = 'Measure gains and losses from the price paid for the shares.';

const floor = figureTemplate({
  id: 'R04.largest-loss-with-a-protective-put',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEE,
  build(rng) {
    const [who, lot, n] = [pickPerson(rng), pickLot(rng), rng.int(2, 6)];
    const cost = pickSpot(rng, 300, 900);
    const s = cost + rng.pick([-20, -10, 10, 20, 30]);
    const k = Math.min(cost, s) - rng.pick([10, 20, 30, 40]);
    const p = rng.int(5, 24);
    const each = cost + p - k;
    const total = n * lot;
    if (each === 2 * p) return null;
    return {
      text: `${who} bought ${nos(total)} shares of ${pickShare(rng)} at ${rs(cost)}. The share now costs ${rs(s)}. ${who} fears a fall and buys ${n} contracts of puts, each for ${lot} shares, with an exercise price of ${rs(k)} at a premium of ${rs(p)}. What is the largest loss that ${who} can still suffer by the end of the puts?`,
      conventions: [PER_SHARE, FROM_COST],
      hints: ['At which lowest price can the shares be sold? What has been spent on each of them, with the put?'],
      working: [
        { title: 'Spent per share', text: `${cost} + ${p} = ${rs(cost + p)}` },
        { title: 'Lowest sale price', text: rs(k) },
        { title: 'Largest loss', text: `(${cost + p} − ${k}) × ${nos(total)} = ${rs(each * total)}` },
      ],
      explanation: `${rs(each * total)}. However far the share falls, it can be sold for ${rs(k)}.`,
      answer: each * total,
      errors: keyed(rng, [
        err(p * total, 'Took the premium for the whole loss.', `The share may also fall from ${rs(cost)} to ${rs(k)} before the put helps.`),
        err((cost - k) * total, 'Left out the premium.', 'It is paid in every case.'),
        err((s + p - k) * total, 'Measured from the price of today.', `The shares cost ${rs(cost)}.`),
        err((cost - k - p) * total, 'Took the premium off the loss.', 'The buyer of a put pays the premium.'),
        err(each * lot, 'Counted one contract only.', `There are ${nos(total)} shares.`),
        err((each + Math.abs(s - cost)) * total, s > cost ? 'Measured from the price of today and added the premium.' : 'Added the loss so far once more.', `The shares cost ${rs(cost)}.`),
        err((each + p) * total, 'Counted the premium twice.', 'It is paid once.'),
      ].filter((e) => e.value > 0), 4),
    };
  },
  check(q) {
    const [cost, , k, p] = sums(q) as [number, number, number, number];
    return (cost - k + p) * grab(q, /bought ([\d,]+) shares/);
  },
});

const covered = resultTemplate({
  id: 'R04.covered-call-at-expiry',
  conceptId: 'c8',
  difficulty: 'medium',
  build(rng) {
    const [who, lot, n] = [pickPerson(rng), pickLot(rng), rng.int(2, 5)];
    const cost = pickSpot(rng, 300, 900);
    const k = cost + rng.step(10, 50, 10);
    const c = rng.int(6, 28);
    const above = rng.bool(0.6);
    const end = above ? k + rng.int(8, 70) : cost - rng.int(5, 70);
    const total = n * lot;
    const each = Math.min(end, k) - cost + c;
    if (Math.abs(each) < 3) return null;
    return {
      text: `${who} buys ${nos(total)} shares of ${pickShare(rng)} at ${rs(cost)} and at once writes ${n} contracts of calls on them, each for ${lot} shares, with an exercise price of ${rs(k)} at a premium of ${rs(c)}. At expiry the share costs ${rs(end)}. What is the result of shares and calls together?`,
      conventions: [PER_SHARE],
      hints: ['What does the holder of the calls do at this price? At which price do the shares then leave?'],
      working: [
        { title: 'Shares', text: above ? `The calls are used, so the shares go for ${rs(k)}: ${k} − ${cost} = ${rs(k - cost)}` : `The calls lapse. ${end} − ${cost} = ${rs(end - cost)}` },
        { title: 'Per share, with the premium', text: `${rs(Math.min(end, k) - cost)} + ${c} = ${rs(each)}` },
        { title: 'All shares', text: `${rs(each)} × ${nos(total)} = ${rs(each * total)}` },
      ],
      explanation: `Together ${way(each * total)}. ${above ? `The gain is capped at ${rs(k - cost + c)} a share, however high the share goes.` : 'The premium softens the fall, but there is no floor.'}`,
      answer: each * total,
      errors: keyed(rng, above
        ? [
          err((end - cost + c) * total, 'Kept the whole rise.', `Above ${rs(k)} the shares are called away.`),
          err((k - cost) * total, 'Left out the premium.', 'The writer keeps it in every case.'),
          err((c - (end - k)) * total, 'Looked at the calls alone.', 'The shares have gained as well.'),
          err((end - cost) * total, 'Looked at the shares alone.', 'The calls were used, and a premium was received.'),
          err((k - cost - c) * total, 'Took the premium off.', 'The writer receives it.'),
        ]
        : [
          err((end - cost) * total, 'Left out the premium.', 'The writer keeps it in every case.'),
          err(c * total, 'Looked at the calls alone.', 'The shares have lost some of their worth.'),
          err((end - cost - c) * total, 'Took the premium off.', 'The writer receives it.'),
          err((end - k + c) * total, 'Measured the shares from the exercise price.', `They cost ${rs(cost)}.`),
        ], 2),
    };
  },
  check(q) {
    const [cost, k, c, end] = sums(q) as [number, number, number, number];
    const total = grab(q, /buys ([\d,]+) shares/);
    return total * (end - cost) + total * c - total * Math.max(0, end - k);
  },
});

const regret = figureTemplate({
  id: 'R04.price-from-which-a-covered-call-costs',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEE,
  build(rng) {
    const [who, lot, n] = [pickPerson(rng), pickLot(rng), rng.int(2, 5)];
    const cost = pickSpot(rng, 300, 900);
    const s = cost + rng.pick([20, 30, 40, 60]);
    const k = s + rng.step(10, 40, 10);
    const c = rng.int(7, 28);
    return {
      text: `${who} holds ${nos(n * lot)} shares of ${pickShare(rng)} that were bought at ${rs(cost)}. The share now costs ${rs(s)}. ${who} writes ${n} contracts of calls on them, each for ${lot} shares, with an exercise price of ${rs(k)} and receives ${rs(c * n * lot)} in premiums. From which share price at expiry on would ${who} have done better without the calls?`,
      conventions: ['Ignore interest on the premium, tax and dealing costs.'],
      hints: ['With the calls, the most that a share can bring is the exercise price and the premium.'],
      working: [
        { title: 'Premium per share', text: `${rs(c * n * lot)} ÷ (${n} × ${lot}) = ${rs(c)}` },
        { title: 'Most that a share brings with the calls', text: `${k} + ${c} = ${rs(k + c)}` },
        { title: 'Without the calls', text: `The share brings its price, so above ${rs(k + c)} this is more` },
      ],
      explanation: `Above ${rs(k + c)}. Between ${rs(k)} and ${rs(k + c)} the shares are called away, but the premium still more than makes up for it. What the shares once cost plays no part.`,
      answer: k + c,
      errors: keyed(rng, [
        err(k, 'Took the exercise price.', `There the shares go for ${rs(k)}, and the premium comes on top.`),
        err(s + c, 'Counted from the price of today.', `The gain is capped at the exercise price of ${rs(k)}.`),
        err(cost + c, 'Counted from the price once paid.', 'It is the same with and without the calls.'),
        err(k - c, 'Took the premium off.', 'The premium makes the price at which the calls begin to cost higher, not lower.'),
        err(k + c * n, 'Divided by one contract only.', `The premiums were received for ${n} contracts.`),
        err(k + c + s - cost, 'Added the gain made so far.', 'It is there with and without the calls.'),
      ], 6),
    };
  },
  check(q) {
    const [, , k, all] = sums(q) as [number, number, number, number];
    return k + all / grab(q, /holds ([\d,]+) shares/);
  },
});

const shortCall = figureTemplate({
  id: 'R04.largest-loss-of-a-short-seller-with-a-call',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEE,
  build(rng) {
    const [who, lot, n] = [pickPerson(rng), pickLot(rng), rng.int(2, 6)];
    const sold = pickSpot(rng, 300, 900);
    const k = sold + rng.step(10, 60, 10);
    const c = rng.int(8, 26);
    // The put is in the money: it costs its inner value and a little less time value than the call.
    const other = k - sold + c - rng.int(2, 6);
    const total = n * lot;
    const each = k - sold + c;
    if (each === 2 * c) return null;
    return {
      text: `${who} borrows ${nos(total)} shares of ${pickShare(rng)}, sells them at ${rs(sold)} and hopes for a fall. Against a rise, ${who} takes one of two options with an exercise price of ${rs(k)}, on all the shares: a call with a premium of ${rs(c)} or a put with a premium of ${rs(other)}. ${who} buys the right one. What is the largest loss that is then possible?`,
      conventions: [PER_SHARE, 'The shares have to be bought back and returned on the day on which the options end.'],
      hints: ['Which option fixes a highest price for buying the shares back?'],
      working: [
        { title: 'Right option', text: 'The call: it gives the right to buy the shares back at a fixed price' },
        { title: 'Loss per share', text: `${k} − ${sold} + ${c} = ${rs(each)}` },
        { title: 'All shares', text: `${rs(each)} × ${nos(total)} = ${rs(each * total)}` },
      ],
      explanation: `${rs(each * total)}. The shares cost ${rs(k)} at most when they are bought back. A put would pay only after a fall.`,
      answer: each * total,
      errors: keyed(rng, [
        err(c * total, 'Took the premium for the whole loss.', `The share may rise from ${rs(sold)} to ${rs(k)} before the call helps.`),
        err((k - sold) * total, 'Left out the premium.', 'It is paid in every case.'),
        err((k - sold + other) * total, 'Paid for the put.', 'A put gives a right to sell. The shares have to be bought back.'),
        err((k - sold - c) * total, 'Took the premium off the loss.', 'The buyer of a call pays the premium.'),
        err((each + other) * total, 'Paid for both options.', 'Only the right one of the two is bought.'),
        err((k - sold + 2 * c) * total, 'Counted the premium twice.', 'It is paid once.'),
      ].filter((e) => e.value > 0), 6),
    };
  },
  check(q) {
    const [sold, k, c] = sums(q) as [number, number, number];
    return grab(q, /borrows ([\d,]+) shares/) * (k + c - sold);
  },
});

export const useTemplates: Template[] = [floor, covered, regret, shortCall].map((t) => twoMarks(t as Template));
