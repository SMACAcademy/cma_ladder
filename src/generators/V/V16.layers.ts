/** V16 templates on classes and losses (c4) and on credit enhancement (c5). */
import { expectedLossPct, fill } from '@/engine/investment/securitisation';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { CRORE, FIRST, PERCENT_2, at, cr, crores, croresIn, dec, err, figureTemplate, grab, keyed, lineOf, percents, pickLender, sum, twoMarks } from './V16.shared';

const SPLITS = [[80, 12, 8], [75, 15, 10], [85, 10, 5], [70, 20, 10], [88, 8, 4]] as const;
const sizes = (pool: number, split: readonly number[]) => split.map((s) => (pool * s) / 100);
const r2 = (x: number) => roundTo(x, 2);

const loss = figureTemplate({
  id: 'V16.loss-of-one-class',
  conceptId: 'c4',
  difficulty: 'easy',
  format: CRORE,
  build(rng) {
    const u = pickLender(rng);
    const pool = rng.pick([200, 250, 300, 400, 500, 600]);
    const [a, b, c] = sizes(pool, rng.pick(SPLITS)) as [number, number, number];
    const senior = rng.bool(0.35);
    const l = r2(senior ? b + c + a * rng.pick([0.05, 0.1, 0.15]) : c + b * rng.pick([0.2, 0.3, 0.4, 0.6, 0.7]));
    const [, tb = 0, ta = 0] = fill(l, [c, b, a]);
    const [name, size, answer] = senior ? ['A', a, r2(ta)] : ['B', b, r2(tb)];
    return {
      text: `A trust has bought a pool of ${u.loans} from ${u.lender} and issued three classes of certificates. Borrowers fail, and in the end ${cr(l)} of the pool are lost for good. How much of this loss does class ${name} bear?`,
      tables: [crores([['Class A, senior', a], ['Class B, mezzanine', b], ['Class C, junior', c]])],
      conventions: [FIRST, 'There is no other protection.'],
      hints: ['Start with class C. What is left of the loss after it?'],
      working: [
        { title: 'Class C bears', text: cr(c) },
        ...(senior ? [{ title: 'Class B bears', text: cr(b) }] : []),
        { title: `Class ${name} bears`, text: senior ? `${cr(l)} - ${cr(c)} - ${cr(b)} = ${cr(answer)}` : `${cr(l)} - ${cr(c)} = ${cr(answer)}` },
      ],
      explanation: 'The junior classes stand in front of the senior one. Only what they cannot bear goes further up.',
      answer,
      errors: keyed(rng, [
        err(r2((l * size) / pool), 'Shared the loss by size.', 'The classes do not share a loss. It goes from the bottom to the top.'),
        senior ? err(r2(l - c), 'Left out class B.', 'Class B is used up before class A loses anything.') : err(r2(Math.min(l, b)), 'Let class B bear the loss first.', 'Class C stands before it.'),
        ...(senior ? [err(r2(l - b), 'Left out class C.', 'Class C is the first to lose its money.')] : [err(r2(b - tb), 'Gave what is left of class B.', 'Asked is what it loses.')]),
        err(l, 'Gave the full loss to one class.', 'The classes below bear their part first.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b, c] = ['Class A', 'Class B', 'Class C'].map((s) => lineOf(q, s)) as [number, number, number];
    const left = (croresIn(q.prompt.text)[0] ?? NaN) - c;
    return r2(q.prompt.text.includes('does class A bear') ? Math.min(a, left - b) : Math.min(b, left));
  },
});

const paid = figureTemplate({
  id: 'V16.still-owed-after-a-payment-in-order',
  conceptId: 'c4',
  difficulty: 'medium',
  format: CRORE,
  build(rng) {
    const u = pickLender(rng);
    const pool = rng.pick([200, 250, 300, 400, 500]);
    const [a, b, c] = sizes(pool, rng.pick(SPLITS)) as [number, number, number];
    const before = r2(a * rng.pick([0.6, 0.7, 0.8]));
    const come = r2(a - before + b * rng.pick([0.25, 0.4, 0.6, 0.75]));
    const total = r2(before + come);
    const [, pb = 0] = fill(total, [a, b, c]);
    const answer = r2(b - pb);
    return {
      text: `A trust holds ${u.loans} and has issued three classes. The principal that borrowers pay back goes to class A until it is paid in full, then to class B, and last to class C. So far, ${cr(before)} of principal have been passed on. This year, borrowers pay back another ${cr(come)}. How much is class B still owed at the end of the year?`,
      tables: [crores([['Class A, senior', a], ['Class B, mezzanine', b], ['Class C, junior', c]], ['Class', 'Size at issue (₹ crore)'])],
      conventions: ['No loan has failed.'],
      hints: ['How much principal has come in altogether?', 'What remains of it after class A?'],
      working: [
        { title: 'Principal so far', text: `${cr(before)} + ${cr(come)} = ${cr(total)}` },
        { title: 'For class B', text: `${cr(total)} - ${cr(a)} = ${cr(pb)}` },
        { title: 'Still owed', text: `${cr(b)} - ${cr(pb)} = ${cr(answer)}` },
      ],
      explanation: 'With payment in order of rank, class A gets shorter and safer, and class C waits longest. With payment in proportion, all classes would shrink together.',
      answer,
      errors: keyed(rng, [
        err(r2(b - (total * b) / pool), 'Paid all classes in proportion.', 'Here class B gets nothing before class A has been paid in full.'),
        err(r2(pb), 'Gave what class B has received.', 'Asked is what it is still owed.'),
        err(r2(Math.max(0, b - come)), 'Gave the whole payment of the year to class B.', `Class A was still owed ${cr(a - before)}.`),
        err(b, 'Left class B untouched.', 'Class A is paid in full during the year, and the rest goes to class B.'),
        err(r2(b + c - pb), 'Counted class C as well.', 'Asked is class B alone.'),
      ], 2),
    };
  },
  check(q) {
    const [x = NaN, y = NaN] = croresIn(q.prompt.text);
    return r2(lineOf(q, 'Class A') + lineOf(q, 'Class B') - x - y);
  },
});

const spread = figureTemplate({
  id: 'V16.excess-spread-of-a-year',
  conceptId: 'c5',
  difficulty: 'easy',
  format: CRORE,
  build(rng) {
    const u = pickLender(rng);
    const pool = rng.pick([200, 250, 300, 400, 500, 600]);
    const [rate, coupon, fee] = [rng.pick([11, 12, 13, 14]), rng.pick([7.5, 8, 8.5, 9]), rng.pick([0.5, 0.75, 1])];
    const lossPct = rng.pick([0.5, 1, 1.5]);
    const share = r2(rate - coupon - fee - lossPct);
    const answer = r2((pool * share) / 100);
    return {
      text: `Borrowers of a pool of ${u.loans} worth ${cr(pool)} pay ${rate}% interest a year. The certificates have the same total size as the pool and carry ${dec(coupon, 1)}%. The servicer gets ${dec(fee, 2)}% of the pool. Loans of ${dec(lossPct, 1)}% of the pool are lost in the year. How much excess spread is left after the losses of the first year?`,
      conventions: ['Take every rate on the size of the pool at the start of the year.'],
      hints: ['What comes in, and what has to be paid out before anything is left over?'],
      working: [
        { title: 'Left in per cent', text: `${rate}% - ${dec(coupon, 1)}% - ${dec(fee, 2)}% - ${dec(lossPct, 1)}% = ${dec(share, 2)}%` },
        { title: 'In rupees', text: `${cr(pool)} × ${dec(share, 2)}% = ${cr(answer)}` },
      ],
      explanation: 'The excess spread is the first cushion of a deal. As long as it covers the losses, no class loses anything.',
      answer,
      errors: keyed(rng, [
        err(r2((pool * (rate - coupon - lossPct)) / 100), 'Forgot the servicer.', 'Its fee is paid before anything is left over.'),
        err(r2((pool * (rate - coupon - fee)) / 100), 'Left out the losses.', 'Asked is what remains after them.'),
        err(r2((pool * (rate - coupon)) / 100), 'Took only the gap between both interest rates.', 'Fee and losses come out of this gap.'),
        err(r2((pool * (rate - coupon + fee - lossPct)) / 100), 'Added the fee.', 'The fee is a cost and not an income of the trust.'),
        err(r2((pool * (rate - coupon - fee - 2 * lossPct)) / 100), 'Took the losses off twice.', 'They are borne once.'),
      ], 3),
    };
  },
  check(q) {
    const [r, c, f, l] = percents(q) as [number, number, number, number];
    return r2(((croresIn(q.prompt.text)[0] ?? NaN) * r2(r - c - f - l)) / 100);
  },
});

const thick = figureTemplate({
  id: 'V16.protection-that-the-senior-class-needs',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT_2,
  build(rng) {
    const u = pickLender(rng);
    const [fail, lost, times, reserve] = [rng.pick([3, 4, 5, 6]), rng.pick([40, 50, 60, 70]), rng.pick([3, 4, 5]), rng.pick([1, 1.5, 2, 2.5])];
    const el = expectedLossPct(fail, lost);
    const answer = r2(el * times - reserve);
    if (answer < 3 || answer > 20) return null;
    return {
      text: `In a pool of ${u.loans}, ${fail}% of the loans are expected to fail, and ${lost}% of each failed loan is then lost. A rating agency gives the top grade only if class A withstands ${times} times the expected loss. A cash reserve of ${dec(reserve, 1)}% of the pool is ready to cover the first losses. How large must the lower classes be at least, together, as a share of the pool?`,
      conventions: ['Count no other protection, such as excess spread.'],
      hints: ['Find the expected loss as a share of the pool first.', 'The reserve takes over a part of the protection.'],
      working: [
        { title: 'Expected loss', text: `${fail}% × ${lost}% = ${dec(el, 2)}%` },
        { title: 'To be borne before class A', text: `${dec(el, 2)}% × ${times} = ${dec(el * times, 2)}%` },
        { title: 'Lower classes', text: `${dec(el * times, 2)}% - ${dec(reserve, 1)}% = ${dec(answer, 2)}%` },
      ],
      explanation: 'The size of the lower classes follows from the loans, not from taste. Riskier loans need thicker cushions, and this makes the deal dearer for the seller.',
      answer,
      errors: keyed(rng, [
        err(r2(el * times), 'Left out the reserve.', `It covers the first ${dec(reserve, 1)}% of the losses.`),
        err(r2(fail * times - reserve), 'Took each failed loan for a full loss.', `Only ${lost}% of a failed loan is lost.`),
        err(r2((el - reserve > 0 ? el - reserve : el) * times), el - reserve > 0 ? 'Took the reserve off before multiplying.' : 'Left out the reserve.', 'The reserve is a fixed part of the pool and works once.'),
        err(r2(el * times + reserve), 'Added the reserve.', 'It is a protection as well, so less is needed from the lower classes.'),
        err(r2(el), 'Stopped at the expected loss.', `The top grade asks for ${times} times this loss.`),
      ].filter((e, i, xs) => xs.findIndex((x) => x.value === e.value) === i), 2),
    };
  },
  check(q) {
    const [f, l, r] = percents(q) as [number, number, number];
    return r2((f * l * grab(q, /stands (\d) times/)) / 100 - r);
  },
});

const through = figureTemplate({
  id: 'V16.what-a-class-gets-back',
  conceptId: 'c5',
  difficulty: 'complex',
  format: CRORE,
  build(rng) {
    const u = pickLender(rng);
    const pool = rng.pick([200, 250, 300, 400, 500]);
    const [a, b, c] = sizes(pool, rng.pick(SPLITS)) as [number, number, number];
    const [extra, reserve] = [r2(pool * rng.pick([0.01, 0.015, 0.02])), r2(pool * rng.pick([0.01, 0.02, 0.025]))];
    const reach = r2(b * rng.pick([0.2, 0.3, 0.4, 0.6]));
    const gross = r2(extra + reserve + c + reach);
    const back = rng.pick([30, 40, 50]);
    const fail = r2((gross * 100) / (100 - back));
    const net = (fail * (100 - back)) / 100;
    if (Math.abs(net - gross) > 1e-9) return null;
    const answer = r2(b - reach);
    return {
      text: `Over the life of a pool of ${u.loans}, borrowers who owe ${cr(fail)} stop paying. The servicer recovers ${back}% of this from the goods pledged. How much of its money does class B get back in the end?`,
      tables: [crores([['Class A, senior', a], ['Class B, mezzanine', b], ['Class C, junior', c], ['Excess spread over the whole life', extra], ['Cash reserve', reserve]], ['Class or cushion', 'Size (₹ crore)'])],
      conventions: ['Losses are covered by the excess spread first, then by the reserve, then by class C, class B and class A, in this order.'],
      hints: ['What is lost after the recovery?', 'Take the cushions off one by one.'],
      working: [
        { title: 'Loss', text: `${cr(fail)} × ${100 - back}% = ${cr(gross)}` },
        { title: 'Beyond spread, reserve and class C', text: `${cr(gross)} - ${cr(extra)} - ${cr(reserve)} - ${cr(c)} = ${cr(reach)}` },
        { title: 'Class B gets back', text: `${cr(b)} - ${cr(reach)} = ${cr(answer)}` },
      ],
      explanation: `Class C has lost everything, class B a part, class A nothing. In all, ${cr(extra + reserve + c)} stood in front of class B.`,
      answer,
      errors: keyed(rng, [
        err(r2(Math.max(0, b - (gross - c))), 'Left out spread and reserve.', 'They take the first losses.'),
        err(r2(Math.max(0, b - (fail - extra - reserve - c))), 'Left out what the servicer recovers.', `Only ${100 - back}% of the failed loans is lost.`),
        err(reach, 'Gave the loss of class B.', 'Asked is what it gets back.'),
        err(r2(b - (gross * b) / pool), 'Shared the loss by size.', 'The lower classes and cushions go first.'),
        err(r2(b - Math.max(0, gross - extra - c)), 'Left out the reserve.', 'It is used before class C loses anything.'),
      ].filter((e) => e.value >= 0), 3),
    };
  },
  check(q) {
    const [f = NaN] = croresIn(q.prompt.text);
    const l = (f * (100 - (percents(q)[0] ?? NaN))) / 100;
    return r2(lineOf(q, 'Class B') - (l - sum(['Excess', 'Cash', 'Class C'].map((s) => lineOf(q, s)))));
  },
});

const quarter = figureTemplate({
  id: 'V16.left-for-the-junior-class',
  conceptId: 'c4',
  difficulty: 'complex',
  format: CRORE,
  build(rng) {
    const u = pickLender(rng);
    const pool = rng.pick([400, 600, 800, 1000]);
    const [a, b, c] = sizes(pool, rng.pick([[80, 10, 10], [75, 15, 10], [85, 10, 5]] as const)) as [number, number, number];
    const [rate, ra, rb, fee] = [rng.pick([11, 12, 12.4]), rng.pick([7, 7.5, 8]), rng.pick([9, 10, 11]), rng.pick([0.4, 0.6, 0.8])];
    const parts = [(pool * rate) / 400, (pool * fee) / 400, (a * ra) / 400, (b * rb) / 400].map(r2) as [number, number, number, number];
    const exact = [(pool * rate) / 400, (pool * fee) / 400, (a * ra) / 400, (b * rb) / 400];
    if (exact.some((x, i) => Math.abs(x - at(parts, i)) > 1e-9)) return null;
    const before = r2(parts[0] - parts[1] - parts[2] - parts[3]);
    const l = r2(before * rng.pick([0.4, 0.5, 0.6, 0.7]));
    const answer = r2(before - l);
    return {
      text: `A trust holds ${u.loans} worth ${cr(pool)} at the start of a quarter, on which borrowers pay ${rate}% interest a year. In the quarter, loans of ${cr(l)} are lost for good. The interest received is used in this order: fee of the servicer (${dec(fee, 1)}% a year of the pool), interest of class A, interest of class B, making good the losses of the quarter. What remains goes to class C. How much does class C receive?`,
      tables: [{ head: ['Class', 'Size (₹ crore)', 'Interest a year'], rows: [['Class A, senior', toDecimals(a, 2), `${dec(ra, 1)}%`], ['Class B, mezzanine', toDecimals(b, 2), `${dec(rb, 1)}%`], ['Class C, junior', toDecimals(c, 2), 'what remains']] }],
      conventions: ['Interest and fee for a quarter are a fourth of a year’s. All interest due for the quarter has come in, also on the loans that were lost.'],
      hints: ['Turn each yearly rate into a sum for one quarter.', 'Then go down the list and take off one line after the other.'],
      working: [
        { title: 'Interest received', text: `${cr(pool)} × ${rate}% ÷ 4 = ${cr(parts[0])}` },
        { title: 'Fee, class A, class B', text: `${cr(parts[1])}; ${cr(parts[2])}; ${cr(parts[3])}` },
        { title: 'Before losses', text: `${cr(parts[0])} - ${cr(parts[1])} - ${cr(parts[2])} - ${cr(parts[3])} = ${cr(before)}` },
        { title: 'For class C', text: `${cr(before)} - ${cr(l)} = ${cr(answer)}` },
      ],
      explanation: `This is a yearly return of ${dec((answer * 400) / c, 1)}% on class C in this quarter. It is high as long as few loans fail, and it is the first to vanish.`,
      answer,
      errors: keyed(rng, [
        err(before, 'Left out the losses.', 'They are made good before class C gets anything.'),
        err(r2(answer + parts[1]), 'Left out the servicer.', 'Its fee is paid first of all.'),
        err(r2(answer + parts[3]), 'Forgot class B.', 'Class B gets its interest before class C.'),
        err(r2(before * 4 - l), 'Took a whole year of interest.', 'The loss is that of a quarter, and so must be the interest.'),
        ...(r2(before - l / 4) !== answer ? [err(r2(before - l / 4), 'Took a fourth of the losses.', 'The losses given are those of this quarter.')] : []),
      ], 3),
    };
  },
  check(q) {
    const [pool = NaN, l = NaN] = croresIn(q.prompt.text);
    const [rate, fee] = percents(q) as [number, number];
    const cost = (s: string) => lineOf(q, s) * lineOf(q, s, 2);
    return r2((pool * (rate - fee) - cost('Class A') - cost('Class B')) / 400 - l);
  },
});

export const layerTemplates: Template[] = ([loss, paid, spread, thick, through, quarter] as Template[]).map(twoMarks);
