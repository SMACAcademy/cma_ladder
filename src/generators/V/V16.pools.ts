/** V16 templates on the cost of a deal (c1), prepayment and stripped certificates (c7), and the part that the lender keeps (c8). */
import { poolFlows, retentionPct, smallestPool } from '@/engine/investment/securitisation';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import { CRORE, LENDERS, RBI_BANKS, PERCENT_2, at, cr, croresIn, dec, err, f4, factors4, figureTemplate, grab, keyed, onEdge, percents, pickLender, sum, table, twoMarks } from './V16.shared';

const r2 = (x: number) => roundTo(x, 2);

const keep = figureTemplate({
  id: 'V16.part-that-the-lender-keeps',
  conceptId: 'c8',
  difficulty: 'medium',
  format: CRORE,
  build(rng) {
    const [kind, months, home] = rng.pick([
      ['home loans', 240, true], ['home loans', 180, true], ['personal loans', 18, false], ['two-wheeler loans', 24, false], ['car loans', 60, false], ['truck loans', 48, false], ['tractor loans', 84, false], ['loans on machines', 36, false],
    ] as const);
    const lender = rng.pick(LENDERS).lender.split(' ')[0] ?? '';
    const pool = rng.step(80, 600, 10);
    const pct = retentionPct(months, home);
    const answer = r2((pool * pct) / 100);
    const price = r2(pool * rng.pick([1.02, 1.03, 1.04]));
    const other = pct === 5 ? 10 : 5;
    return {
      text: `${lender} Bank securitises ${kind} with a book value of ${cr(pool)}. Each loan was given for ${months} months and is repaid in monthly instalments. Investors pay ${cr(price)} for the whole pool. How much of the credit risk must the bank keep itself at least, in rupees?`,
      conventions: [RBI_BANKS],
      hints: ['The share depends on how long the loans run, and on whether they are home loans.'],
      working: [
        { title: 'Share to be kept', text: home ? 'Loans on homes: 5%, however long they run' : months <= 24 ? 'Original term of up to 24 months: 5%' : 'Original term above 24 months: 10%' },
        { title: 'Amount', text: `${cr(pool)} × ${pct}% = ${cr(answer)}` },
      ],
      explanation: 'The lender has to keep some of the risk, so that it goes on choosing its borrowers with care. It must not pass this part on, nor cover it with a contract.',
      answer,
      errors: keyed(rng, [
        err(r2((pool * other) / 100), `Took ${other}%.`, home ? 'For home loans, 5% is enough, even if they run for many years.' : months <= 24 ? '10% is the share for loans of more than 24 months.' : '5% is the share for loans of up to 24 months and for home loans.'),
        err(r2((price * pct) / 100), 'Took the share of the price.', 'It is a share of the book value of the loans.'),
        err(r2((pool * 20) / 100), 'Took 20%.', 'This is an upper limit for all that the lender may hold in the deal, not the least it must keep.'),
        err(r2(pool - (pool * pct) / 100), 'Gave the part that may be sold.', 'Asked is the part that stays with the bank.'),
      ], 2),
    };
  },
  check(q) {
    const t = q.prompt.text;
    return r2(((croresIn(t)[0] ?? NaN) * (t.includes('home loans') || grab(q, /given for (\d+) months/) <= 24 ? 5 : 10)) / 100);
  },
});

const interestOnly = figureTemplate({
  id: 'V16.interest-only-after-prepayment',
  conceptId: 'c6',
  difficulty: 'medium',
  format: CRORE,
  build(rng) {
    const u = pickLender(rng);
    const n = rng.pick([4, 5]);
    const [rate, early] = [rng.pick([8, 9, 10, 12]), rng.pick([20, 25, 40, 50])];
    const pool = rng.step(100, 500, 20) * (n === 4 ? 2 : 1);
    const plain = poolFlows(pool, rate, n);
    const flows = poolFlows(pool, rate, n, [early / 100]);
    const total = (f: typeof flows) => r2(sum(f.map((y) => y.interest)));
    const answer = total(flows);
    const [first, second] = [at(flows.map((y) => y.interest), 0), at(plain.map((y) => y.interest), 1)];
    return {
      text: `A trust splits the payments of a pool of ${u.loans}: all interest goes to interest-only certificates, all principal to principal-only certificates. The pool of ${cr(pool)} carries ${rate}% a year and is repaid in ${n} equal parts at the ends of years 1 to ${n}. After the instalment of year 1, borrowers pay back ${early}% of what is still owed ahead of time. The rest is repaid in equal parts at the ends of years 2 to ${n}. How much do the holders of the interest-only certificates get in all?`,
      conventions: ['Interest is paid at the end of each year on what was owed at its start. No loan fails.'],
      hints: ['How much is owed at the start of each year?', 'Early repayment lowers all later interest by the same share.'],
      working: [
        { title: 'Owed at the start of each year', text: flows.map((y) => cr(y.opening)).join('; ') },
        { title: 'Interest', text: `${flows.map((y) => cr(y.interest)).join(' + ')} = ${cr(answer)}` },
      ],
      explanation: `Without early repayment it would have been ${cr(total(plain))}. The principal-only certificates still get their full ${cr(pool)}, and sooner. So the two kinds move in opposite ways.`,
      answer,
      errors: keyed(rng, [
        err(total(plain), 'Left out the early repayment.', 'Loans that are paid back bear no more interest.'),
        err(r2(total(plain) * (1 - early / 100)), 'Cut the interest of year 1 as well.', 'In year 1, the full pool was still owed.'),
        err(r2(first + (n - 1) * second * (1 - early / 100)), 'Kept the debt at the level of year 2.', 'Borrowers also pay instalments, so interest falls each year.'),
        err(r2((pool * rate * n) / 100), 'Took interest on the full pool for all years.', 'The debt falls by instalments and by early repayment.'),
        err(r2(first + (total(plain) - first) * (early / 100)), 'Kept the part that was paid back.', `${early}% are gone, so ${100 - early}% go on bearing interest.`),
      ], 2),
    };
  },
  check(q) {
    const pool = croresIn(q.prompt.text)[0] ?? NaN;
    const [r, e] = percents(q) as [number, number];
    const n = grab(q, /in (\d) equal parts/);
    // Openings of years 2 to n are (n − 1)/n, …, 1/n of the pool, less the share repaid early.
    return r2((pool * r * (1 + ((n - 1) / 2) * (1 - e / 100))) / 100);
  },
});

const principalOnly = figureTemplate({
  id: 'V16.principal-only-when-rates-move',
  conceptId: 'c7',
  difficulty: 'complex',
  format: CRORE,
  build(rng) {
    const u = pickLender(rng);
    const down = rng.bool(0.5);
    const y = rng.pick([8, 9, 10]);
    const n = rng.pick([5, 6]);
    const [y2, n2] = down ? [y - 2, n - rng.pick([1, 2])] : [y + 2, n + rng.pick([1, 2])];
    const face = rng.step(50, 400, 10);
    const f = (r: number, t: number) => at(factors4(r, t), t - 1);
    const price = (r: number, t: number) => r2(face * f(r, t));
    const price0 = (r: number, t: number) => face * f(r, t) * 100;
    const change = r2(Math.abs(price(y2, n2) - price(y, n)));
    if (onEdge(price0(y, n), price0(y2, n2))) return null;
    const years = [...new Set([n, n2])].sort((a, b) => a - b);
    return {
      text: `Principal-only certificates on a pool of ${u.loans} promise ${cr(face)} of principal, expected in one sum at the end of year ${n}. Investors ask ${y}% a year. Then market rates ${down ? 'fall' : 'rise'}, and investors ask ${y2}%. Borrowers now repay ${down ? 'sooner' : 'later'}, and the principal is expected at the end of year ${n2}. By how much does the value of the certificates ${down ? 'rise' : 'fall'}?`,
      tables: [table(['End of year', `Factor at ${Math.min(y, y2)}%`, `Factor at ${Math.max(y, y2)}%`], years.map((t) => [String(t), f4(f(Math.min(y, y2), t)), f4(f(Math.max(y, y2), t))]))],
      conventions: ['Both views are taken today. No loan fails. Round each value to two decimal places of a crore.'],
      hints: ['Two things change: the rate and the year.', 'Find the value before and after.'],
      working: [
        { title: 'Before', text: `${cr(face)} × ${f4(f(y, n))} = ${cr(price(y, n))}` },
        { title: 'After', text: `${cr(face)} × ${f4(f(y2, n2))} = ${cr(price(y2, n2))}` },
        { title: 'Change', text: down ? `${cr(price(y2, n2))} - ${cr(price(y, n))} = ${cr(change)}` : `${cr(price(y, n))} - ${cr(price(y2, n2))} = ${cr(change)}` },
      ],
      explanation: down ? 'Falling rates help twice: the sum is discounted at a lower rate, and it comes sooner. Interest-only certificates lose at the same time, since loans that are paid back bear no interest.' : 'Rising rates hurt twice: the sum is discounted at a higher rate, and it comes later. Interest-only certificates often gain then, since the loans bear interest for longer.',
      answer: change,
      errors: keyed(rng, [
        err(r2(Math.abs(price(y2, n) - price(y, n))), 'Changed the rate only.', `The principal is now expected in year ${n2}.`),
        err(r2(Math.abs(price(y, n2) - price(y, n))), 'Changed the year only.', `Investors now ask ${y2}%.`),
        err(price(y2, n2), 'Gave the new value.', 'Asked is the change.'),
        err(r2(Math.abs(price(y2, n) - price(y, n2))), 'Mixed old and new.', 'Before: old rate and old year. After: new rate and new year.'),
        err(r2(face - price(y2, n2)), 'Compared with the sum at the end.', 'The change is measured from the value before.'),
      ], 2),
    };
  },
  check(q) {
    const face = croresIn(q.prompt.text)[0] ?? NaN;
    const [a, b] = percents(q) as [number, number];
    const years = [...q.prompt.text.matchAll(/end of year (\d)/g)].map((m) => m[1]);
    const t = q.prompt.tables?.[0];
    const f = (r: number, y?: string) => Number(t?.rows.find((x) => x[0] === y)?.[t.head.indexOf(`Factor at ${r}%`)]);
    return r2(Math.abs(r2(face * f(b, years[1])) - r2(face * f(a, years[0]))));
  },
});

const smallest = figureTemplate({
  id: 'V16.smallest-pool-that-pays',
  conceptId: 'c1',
  difficulty: 'complex',
  format: CRORE,
  build(rng) {
    const u = pickLender(rng);
    const [own, a, junior, fees] = [rng.pick([9.5, 10, 10.5, 11]), rng.pick([7.5, 8, 8.5]), rng.pick([12, 14, 16]), rng.pick([0.4, 0.5, 0.6])];
    const share = rng.pick([85, 90, 95]);
    const [n, once] = [rng.pick([3, 4, 5]), rng.pick([1.2, 1.5, 1.8, 2.4, 3, 3.6])];
    const mix = roundTo((a * share + junior * (100 - share)) / 100, 4);
    const gain = roundTo(own - mix - fees, 4);
    if (gain < 0.2 || Math.abs(mix - r2(mix)) > 1e-9 || Math.abs(once / n - r2(once / n)) > 1e-9) return null;
    const answer = r2(smallestPool(once, n, gain));
    const size = (s: number, cost = once, years = n) => r2(smallestPool(cost, years, s));
    return {
      text: `${u.lender} can borrow at ${dec(own, 1)}% a year. Or it can securitise a pool of ${u.loans} that stays at the same size for ${n} years. Then ${share}% of the money comes from class A at ${dec(a, 1)}% and the rest from class B at ${junior}%. Servicing, rating and trustee cost ${dec(fees, 1)}% of the pool a year. Setting up the deal costs ${cr(once)} once. From which size of the pool on is it the cheaper way?`,
      conventions: [`Spread the cost of setting up evenly over the ${n} years, without interest. Leave tax out.`],
      hints: ['What does the money of the two classes cost on average?', 'The yearly saving has to cover a part of the set-up cost.'],
      working: [
        { title: 'Average rate of the classes', text: `${dec(a, 1)}% × ${dec(share / 100, 2)} + ${junior}% × ${dec(1 - share / 100, 2)} = ${dec(mix, 2)}%` },
        { title: 'Yearly saving', text: `${dec(own, 1)}% - ${dec(mix, 2)}% - ${dec(fees, 1)}% = ${dec(gain, 2)}% of the pool` },
        { title: 'Smallest pool', text: `${cr(once / n)} ÷ ${dec(gain, 2)}% = ${cr(answer)}` },
      ],
      explanation: 'A trust, a rating and contracts cost much the same for a small pool as for a large one. This is why small lenders often sell their pools together with others, or do not securitise at all.',
      answer,
      errors: keyed(rng, [
        err(size(own - mix), 'Left out the yearly costs.', 'Servicer, rating agency and trustee are paid each year.'),
        ...(own - a - fees > 0 ? [err(size(roundTo(own - a - fees, 4)), 'Took the rate of class A for all money.', `${100 - share}% come from class B, which asks ${junior}%.`)] : []),
        err(size(gain, once, 1), 'Charged the whole set-up cost to one year.', `The deal runs for ${n} years.`),
        ...(own - (a + junior) / 2 - fees > 0.1 ? [err(size(roundTo(own - (a + junior) / 2 - fees, 4)), 'Took the plain average of both rates.', 'The classes differ in size.')] : []),
        err(size(own), 'Compared the set-up cost with the full interest.', 'Only the saving can pay for it.'),
      ].filter((e, i, xs) => xs.findIndex((x) => x.value === e.value) === i), 2),
    };
  },
  check(q) {
    const [own, share, a, junior, fees] = percents(q) as [number, number, number, number, number];
    const n = grab(q, /same size for (\d) years/);
    return r2((((croresIn(q.prompt.text)[0] ?? NaN) / n) * 10_000) / (own * 100 - a * share - junior * (100 - share) - fees * 100));
  },
});

const premium = figureTemplate({
  id: 'V16.return-after-early-repayment',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT_2,
  build(rng) {
    const u = pickLender(rng);
    const above = rng.bool(0.5);
    const coupon = rng.pick([8, 9, 10, 11, 12]);
    const price = above ? 100 + rng.pick([2, 3, 4]) : 100 - rng.pick([2, 3, 4, 5]);
    const answer = r2(((100 + coupon) / price - 1) * 100);
    return {
      text: `An investor pays ₹ ${price} for a pass-through certificate with a face value of ₹ 100 and a coupon of ${coupon}%, paid at the end of each year. The ${u.loans} behind it were expected to run for five more years. But all borrowers repay at the end of the first year, and the certificate is paid back at face value. What has the investor earned in this year?`,
      conventions: ['Give the return on the price paid. No loan fails.'],
      hints: ['What does the investor get back at the end of the year?'],
      working: [
        { title: 'Received', text: `₹ 100 + ₹ ${coupon} = ₹ ${100 + coupon}` },
        { title: 'Return', text: `₹ ${100 + coupon} ÷ ₹ ${price} - 1 = ${dec(answer, 2)}%` },
      ],
      explanation: above ? 'Whoever pays more than the face value loses by early repayment: the extra price should have been earned back over five years by a high coupon, and now it is lost at once.' : 'Whoever pays less than the face value gains by early repayment: the difference comes back after one year instead of five.',
      answer,
      errors: keyed(rng, [
        err(coupon, 'Took the coupon.', `The price was ₹ ${price}, but ₹ 100 come back.`),
        err(r2((coupon / price) * 100), 'Divided the coupon by the price.', 'The gap between price and face value belongs to the return as well.'),
        err(r2(((coupon + (100 - price) / 5) / price) * 100), 'Spread the gap over five years.', 'All money comes back after one year, so the whole gap falls into it.'),
        err(r2(((coupon + (price - 100)) / price) * 100), 'Turned the difference round.', above ? 'More was paid than comes back, which is a loss.' : 'Less was paid than comes back, which is a gain.'),
      ], 2),
    };
  },
  check(q) {
    const p = grab(q, /pays ₹ (\d+)/);
    return r2(((100 + (percents(q)[0] ?? NaN) - p) / p) * 100);
  },
});

export const poolTemplates: Template[] = ([keep, interestOnly, premium, principalOnly, smallest] as Template[]).map(twoMarks);
