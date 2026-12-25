/** V02 templates on reinvestment (c5), the modified IRR (c6), size against rate (c1 and c6) and modified NPV (c7). */
import { finalSum, grown, modifiedRate, outlayToday, ratesOfReturn, yearlyRate } from '@/engine/investment/rates';
import { pvFactor } from '@/engine/finance/investment';
import type { Template } from '../api';
import {
  NEAREST, PAY, PERCENT_1, RATES, RUPEES, TODAY, amounts, at, computedTextTemplate, dec, err, factorText, factorsOf, figureTemplate, flowsIn, flowsTable, grab,
  keyed, near, percents, pickLaunch, pickPlant, pickRivals, rupees, share, sumIn, twoMarks, yearsTable, yearColumn, dot,
} from './V02.shared';

const p1 = (x: number): string => `${dec(x, 1)}%`;
const ROOT: Record<number, string> = { 2: 'square root', 3: 'third root', 4: 'fourth root' };

// ---------------------------------------------------------------- c5

const owner = figureTemplate({
  id: 'V02.what-the-owner-really-earns',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const p = pickPlant(rng);
    const n = rng.pick([2, 3, 4]);
    const cost = rng.step(10, 60, 2) * 1_00_000;
    const flow = share(cost, (100 / n) * rng.pick([1.35, 1.45, 1.55, 1.65]), 10_000);
    const irr = at(ratesOfReturn([-cost, ...Array.from({ length: n }, () => flow)]), 0);
    const lend = rng.pick([5, 6, 7, 8]);
    const all = finalSum([0, ...Array.from({ length: n }, () => flow)], lend);
    const answer = yearlyRate(cost, all, n);
    if (irr - answer < 2) return null;
    return {
      text: `${p.firm} buys a ${p.one} for ${rupees(cost)}. It brings ${rupees(flow)} at the end of each of ${n} years, so its IRR is ${p1(irr)}. The firm has no use of its own for the cash and can only lend it to a bank at ${lend}% a year until the end of year ${n}. What does the firm really earn a year on its ${rupees(cost)}, taken over the whole ${n} years?`,
      hints: ['How much does the firm hold at the very end?'],
      working: [
        { title: `Held at the end of year ${n}`, text: `${rupees(flow)} × (${Array.from({ length: n }, (_, i) => dec((1 + lend / 100) ** (n - 1 - i), i === n - 1 ? 0 : 4)).join(' + ')}) = ${rupees(near(all))}` },
        { title: 'Growth', text: `${rupees(near(all))} ÷ ${rupees(cost)} = ${dec(all / cost, 4)}` },
        { title: 'A year', text: `The ${ROOT[n]} is ${dec(1 + answer / 100, 4)}: ${p1(answer)}` },
      ],
      explanation: `The IRR of ${p1(irr)} is earned on the money while it is in the ${p.one}. For the owner to have ${p1(irr)} over all ${n} years, each rupee that comes back early would have to earn ${p1(irr)} elsewhere too. At ${lend}% it does not.`,
      answer,
      errors: keyed(rng, [
        err(irr, 'Gave the IRR.', `It would need new uses at the same rate. The bank pays ${lend}%.`),
        err((irr + lend) / 2, 'Took the middle of both rates.', 'The two rates belong to different sums and times.'),
        err(yearlyRate(cost, flow * n, n), 'Added up the cash without the interest from the bank.', `The early cash earns ${lend}% until the end.`),
        err((all / cost - 1) * (100 / n), `Divided the growth by ${n} years.`, 'Interest earns interest, so a root is needed.'),
        err(lend, 'Gave the rate of the bank.', 'Only the cash that has come back earns this.'),
      ], 3),
    };
  },
  check(q) {
    const [cost = NaN, flow = NaN] = amounts(q);
    const n = grab(q, /each of (\d) years/);
    return modifiedRate([-cost, ...Array.from({ length: n }, () => flow)], 0, grab(q, /bank at (\d+)%/));
  },
});

const needed = figureTemplate({
  id: 'V02.rate-that-early-cash-must-earn',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const c = pickLaunch(rng);
    const cost = rng.step(20, 60, 2) * 1_00_000;
    const [a, b] = [share(cost, rng.pick([60, 65, 70, 75, 80]), 10_000), share(cost, rng.pick([50, 55, 60, 65]), 10_000)];
    const irr = at(ratesOfReturn([-cost, a, b]), 0);
    const goal = rng.pick([14, 15, 16, 18, 20]);
    const end = grown(cost, goal, 2);
    const answer = ((end - b) / a - 1) * 100;
    if (answer < 3 || answer > 30 || Math.abs(answer - goal) < 1 || irr - goal < 1) return null;
    return {
      text: `${c.firm} puts ${rupees(cost)} into ${c.make}. The project brings ${rupees(a)} at the end of year 1 and ${rupees(b)} at the end of year 2, and then it ends. The IRR is ${p1(irr)}. The owners have been promised that their ${rupees(cost)} will have grown by ${goal}% a year when year 2 ends. Which rate must the cash of year 1 earn during year 2 to keep this promise?`,
      hints: ['How large must the final sum be?', 'The cash of year 2 is there already. How much must the rest grow to?'],
      working: [
        { title: 'Final sum promised', text: `${rupees(cost)} × ${dec((1 + goal / 100) ** 2, 4)} = ${rupees(near(end))}` },
        { title: 'Needed from the cash of year 1', text: `${rupees(near(end))} − ${rupees(b)} = ${rupees(near(end - b))}` },
        { title: 'Rate', text: `${rupees(near(end - b))} ÷ ${rupees(a)} − 1 = ${p1(answer)}` },
      ],
      explanation: `${answer < goal ? `The project earns more than ${goal}% by itself, so its early cash may earn less.` : `The early cash is large, so it must earn more than ${goal}% itself.`} If it earned the IRR of ${p1(irr)}, the owners would get ${p1(irr)} in all.`,
      answer,
      errors: keyed(rng, [
        err(irr, 'Gave the IRR.', `That is needed only if the owners are to have ${p1(irr)} over both years.`),
        err(goal, 'Took the promised rate for the cash of year 1 too.', `The project itself earns more than ${goal}%, so the rest can earn a different rate.`),
        err(((grown(cost, goal, 1) - b) / a - 1) * 100, 'Let the outlay grow for one year only.', 'The promise runs over two years.'),
        err((end / (a + b) - 1) * 100, 'Spread what is missing over the cash of both years.', 'The cash of year 2 comes on the last day and earns nothing.'),
        err(2 * goal - irr, 'Went as far below the goal as the IRR is above it.', 'The two rates act on different sums, so they do not balance like this.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [cost = NaN, a = NaN, b = NaN] = amounts(q);
    const goal = grab(q, /grown by (\d+)%/);
    return ((cost * (1 + goal / 100) ** 2 - b - a) / a) * 100;
  },
});

// ---------------------------------------------------------------- c6

const sumAtEnd = figureTemplate({
  id: 'V02.final-sum-behind-a-modified-rate',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const n = rng.pick([2, 3]);
    const cost = rng.step(10, 60, 5) * 1_00_000;
    const m = rng.pick([12, 14, 15, 16, 18, 20]);
    const answer = near(grown(cost, m, n));
    return {
      text: `A ${p.one} costs ${p.firm} ${rupees(cost)} today and runs for ${n} years. All its cash is put to work until the end of year ${n}. The modified IRR is ${m}%. Which sum does the firm hold at the end of year ${n}?`,
      conventions: [NEAREST],
      hints: ['The modified IRR joins two sums only: the outlay today and one sum at the end.'],
      working: [{ title: 'Growth of the outlay', text: `${rupees(cost)} × ${dec(1 + m / 100, 2)}${n === 2 ? '²' : '³'} = ${rupees(cost)} × ${dec((1 + m / 100) ** n, 6)} = ${rupees(answer)}` }],
      explanation: `The modified IRR is the yearly rate at which the outlay grows into the final sum. Here ${rupees(cost)} grows at ${m}% for ${n} years.`,
      answer,
      errors: keyed(rng, [
        err(near(cost * (1 + (n * m) / 100)), 'Used simple interest.', 'The rate works on the interest of earlier years too.'),
        err(near(grown(cost, m, n) - cost), 'Gave the growth without the outlay.', 'The final sum holds both.'),
        err(near(grown(cost, m, n - 1)), `Let the outlay grow for ${n - 1} ${n === 2 ? 'year' : 'years'}.`, `It is paid today, so it grows for all ${n} years.`),
        err(near(grown(cost, m, n + 1)), `Let the outlay grow for ${n + 1} years.`, `From today to the end of year ${n} there are ${n} years.`),
      ], 3),
    };
  },
  check(q) {
    let x = at(amounts(q), 0);
    for (let i = 0; i < grab(q, /runs for (\d) years/); i++) x *= 1 + at(percents(q), 0) / 100;
    return near(x);
  },
});

const npvFromRate = figureTemplate({
  id: 'V02.npv-from-a-modified-rate',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const n = rng.pick([3, 4]);
    const k = rng.pick([10, 12]);
    const m = k + rng.pick([2, 3, 4, 5]);
    const cost = rng.step(10, 60, 5) * 1_00_000;
    const f = pvFactor(k, n, 3);
    const end = near(grown(cost, m, n));
    const answer = near(end * f - cost);
    return {
      text: `The modified IRR of a ${p.one} for ${p.firm} is ${m}%. It rests on the cost of capital of ${k}% as the rate at which the cash is put to work. The ${p.one} costs ${rupees(cost)} today and runs for ${n} years. At ${k}%, the factor for year ${n} is ${factorText(f)}. What is its net present value?`,
      conventions: ['Round the final sum and the answer to the nearest rupee.'],
      hints: ['Which sum does the firm hold at the end?', 'What is that sum worth today?'],
      working: [
        { title: 'Final sum', text: `${rupees(cost)} × ${dec((1 + m / 100) ** n, 6)} = ${rupees(end)}` },
        { title: 'In money of today', text: `${rupees(end)} × ${factorText(f)} = ${rupees(near(end * f))}` },
        { title: 'Net present value', text: `${rupees(near(end * f))} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `If the cash is put to work at the cost of capital, the modified IRR and the NPV hold the same facts. The NPV is above nil exactly when the modified IRR is above ${k}%.`,
      answer,
      errors: keyed(rng, [
        err(near(end - cost), 'Did not discount the final sum.', `It is there only in year ${n}.`),
        err(near((cost * (m - k) * n) / 100), `Took the difference of ${m - k}% for each year, without discounting.`, 'Interest earns interest, and the gain comes at the end.'),
        err(near((cost * (m - k)) / 100), 'Took the difference between the rates for one year.', `The project runs for ${n} years.`),
        err(near((end - cost) * f), 'Discounted the gain only.', 'The outlay is paid today. It takes no factor, but the whole final sum does.'),
      ], 3),
    };
  },
  check(q) {
    const m = grab(q, /is (\d+)%\. It rests/);
    const n = grab(q, /runs for (\d) years/);
    const cost = at(amounts(q), 0);
    return near(near(cost * (1 + m / 100) ** n) * grab(q, /year \d is (\d\.\d+)/) - cost);
  },
});

const twoRates = figureTemplate({
  id: 'V02.modified-rate-with-two-rates',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const firm = pickRivals(rng).firm;
    const raise = rng.pick([12, 14, 15]);
    const lend = raise - rng.pick([4, 5, 6]);
    const cost = rng.step(20, 60, 2) * 1_00_000;
    const flows = [-cost, -share(cost, rng.pick([20, 30, 40]), 10_000), share(cost, rng.pick([90, 100, 110]), 10_000), share(cost, rng.pick([90, 100, 110]), 10_000), -share(cost, rng.pick([10, 15, 20]), 10_000)];
    const [end, now] = [finalSum(flows, lend), outlayToday(flows, raise)];
    const answer = modifiedRate(flows, raise, lend);
    const last = -at(flows, 4);
    const root = (e: number, s: number) => yearlyRate(s, e, 4);
    if (answer < 5) return null;
    return {
      text: `${firm} pays for a mine in two parts, earns in two years, and at the end has to fill the pit. It raises money at ${raise}% a year and can put free cash to work at ${lend}%. What is the modified IRR, with every payment brought to today and every receipt taken to the end of year 4?`,
      tables: [flowsTable([['Cash flow', flows]])],
      conventions: [TODAY],
      hints: ['Payments: at which rate are they brought to today?', 'Receipts: how long is each at work until the end of year 4?'],
      working: [
        { title: `Payments today, at ${raise}%`, text: `${rupees(cost)} + ${rupees(-at(flows, 1))} ÷ ${dec(1 + raise / 100, 2)} + ${rupees(last)} ÷ ${dec((1 + raise / 100) ** 4, 4)} = ${rupees(near(now))}` },
        { title: `Receipts at the end, at ${lend}%`, text: `${rupees(at(flows, 2))} × ${dec((1 + lend / 100) ** 2, 4)} + ${rupees(at(flows, 3))} × ${dec(1 + lend / 100, 2)} = ${rupees(near(end))}` },
        { title: 'Growth over 4 years', text: `${rupees(near(end))} ÷ ${rupees(near(now))} = ${dec(end / now, 4)}, and the fourth root is ${dec(1 + answer / 100, 4)}: ${p1(answer)}` },
      ],
      explanation: `The flows change sign twice, so they could have two IRRs. The modified IRR is always a single figure. It also uses rates that the firm really pays and earns.`,
      answer,
      errors: keyed(rng, [
        err(modifiedRate(flows, lend, raise), 'Exchanged the two rates.', `Payments cost ${raise}%, and free cash earns ${lend}%.`),
        err(root(end, now - last / (1 + raise / 100) ** 4), 'Left out the cost of filling the pit.', 'It is a payment of the project like the others.'),
        err(root(end, cost - at(flows, 1) + last), 'Added up the payments without discounting.', 'Two of them fall due later.'),
        err(yearlyRate(now, end, 3), 'Took the third root.', 'From today to the end of year 4 there are four years.'),
        err(root(at(flows, 2) + at(flows, 3), now), 'Let the receipts lie idle.', `They earn ${lend}% until the end of year 4.`),
      ], 3),
    };
  },
  check(q) {
    const [c0 = NaN, c1 = NaN, r2 = NaN, r3 = NaN, c4 = NaN] = flowsIn(q, 'Cash flow');
    const [i, j] = [1 + grab(q, /money at (\d+)%/) / 100, 1 + grab(q, /work at (\d+)%/) / 100];
    return ((((r2 * j + r3) * j) / -(c0 + c1 / i + c4 / i ** 4)) ** 0.25 - 1) * 100;
  },
});

const size = computedTextTemplate({
  id: 'V02.higher-modified-rate-or-higher-npv',
  conceptId: 'c1',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const n = rng.pick([3, 4]);
    const k = rng.pick([10, 12]);
    const f = pvFactor(k, n, 3);
    const small = rng.step(5, 20, 1) * 1_00_000;
    const big = Math.round((small * rng.pick([1.6, 2, 2.5, 3])) / 1_00_000) * 1_00_000;
    const m2 = k + rng.pick([2, 3, 4]);
    const m1 = m2 + rng.pick([1, 2, 4, 6]);
    const end = [near(grown(small, m1, n)), near(grown(big, m2, n))];
    const npv = [near(at(end, 0) * f - small), near(at(end, 1) * f - big)];
    const gap = at(npv, 1) - at(npv, 0);
    if (Math.abs(gap) < 0.05 * at(npv, 0)) return null;
    const win = gap > 0 ? r.b : r.a;
    const lose = gap > 0 ? r.a : r.b;
    const raw = near(at(end, 1) - big - (at(end, 0) - small));
    const say = (who: string, x: number) => `${who}, as its NPV is higher by ${rupees(Math.abs(x))}`;
    if (Math.abs(Math.abs(raw) - Math.abs(gap)) < 0.03 * Math.abs(gap) || raw === 0) return null;
    return {
      text: `${r.firm} can carry out one of two plans for ${r.aim}. Both run for ${n} years, and all cash is put to work at the cost of capital of ${k}%. Which plan makes the owners richer?`,
      tables: [{ head: ['Plan', 'Outlay today', 'Modified IRR'], rows: [[r.a, rupees(small), `${m1}%`], [r.b, rupees(big), `${m2}%`]] }],
      conventions: [`At ${k}%, the factor for year ${n} is ${factorText(f)}.`, 'Round every sum to the nearest rupee.'],
      hints: ['Turn each rate into the sum that the firm holds at the end.', 'Then bring both sums to today and take the outlay off.'],
      working: [
        { title: r.a, text: `${rupees(small)} × ${dec((1 + m1 / 100) ** n, 6)} = ${rupees(at(end, 0))}, × ${factorText(f)} − ${rupees(small)} = ${rupees(at(npv, 0))}` },
        { title: r.b, text: `${rupees(big)} × ${dec((1 + m2 / 100) ** n, 6)} = ${rupees(at(end, 1))}, × ${factorText(f)} − ${rupees(big)} = ${rupees(at(npv, 1))}` },
      ],
      explanation: `The modified IRR cures the reinvestment problem and the problem of several rates. It does not cure the problem of size: it is still a rate. ${gap > 0 ? `${m2}% on a large sum is worth more than ${m1}% on a small one.` : `Here the lead of ${m1 - m2}% is large enough to make up for the smaller sum.`}`,
      correct: say(win, gap),
      errors: [
        gap > 0
          ? err(`${r.a}, as its modified IRR is higher by ${m1 - m2}%`, 'Ranked plans of different size by a rate.', 'A rate does not say on how much money it is earned.', true)
          : err(`${r.b}, as its outlay is larger at a rate above ${k}%`, 'Took size alone for value.', `A larger sum at a lower rate can be worth less, as it is here.`, true),
        err(say(win, raw), 'Compared the gains at the end.', `They come only in year ${n} and have to be discounted.`),
        err(say(lose, gap), 'Took the difference the wrong way round.', `The NPV of ${win} is the higher one.`),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const n = grab(q, /run for (\d) years/);
    const k = at(percents(q), 0);
    const [a, b] = rows.map((r) => {
      const [c, m] = [sumIn(r[1]), Number((r[2] ?? '').replace('%', ''))];
      return near(near(c * (1 + m / 100) ** n) * pvFactor(k, n, 3) - c);
    }) as [number, number];
    return `${rows[b > a ? 1 : 0]?.[0]}, as its NPV is higher by ${rupees(Math.abs(a - b))}`;
  },
});

// ---------------------------------------------------------------- c7

const ownRates = figureTemplate({
  id: 'V02.modified-npv-with-a-rate-for-each-year',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick(RATES);
    const f = factorsOf(k, 3);
    const cost = rng.step(10, 50, 2) * 1_00_000;
    const flows = [rng.pick([40, 45, 50]), rng.pick([45, 50, 55]), rng.pick([45, 55, 60])].map((x) => share(cost, x, 10_000));
    const r2 = k - rng.pick([3, 4, 5]);
    const r3 = r2 + rng.pick([-2, 2, 3]);
    const [g2, g3] = [1 + r2 / 100, 1 + r3 / 100];
    const [a, b, c] = flows as [number, number, number];
    const end = (x: number, y: number) => a * x * y + b * y + c;
    const mnpv = (e: number) => near(e * at(f, 2) - cost);
    const answer = mnpv(end(g2, g3));
    if (answer < 0.02 * cost) return null;
    return {
      text: `${p.firm} buys a ${p.one} for ${rupees(cost)}. It runs for 3 years, and the cost of capital is ${k}%. The firm expects that free cash will earn ${r2}% during year 2 and ${r3}% during year 3. What is the modified net present value?`,
      tables: [yearsTable([['Cash flow', flows], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
      conventions: [PAY, NEAREST],
      hints: ['Take each cash flow to the end of year 3 first.', 'Through which years does the cash of year 1 go?'],
      working: [
        { title: 'Cash of year 1 at the end', text: `${rupees(a)} × ${dec(g2, 2)} × ${dec(g3, 2)} = ${rupees(near(a * g2 * g3))}` },
        { title: 'Final sum', text: `${rupees(near(a * g2 * g3))} + ${rupees(b)} × ${dec(g3, 2)} + ${rupees(c)} = ${rupees(near(end(g2, g3)))}` },
        { title: 'Modified NPV', text: `${rupees(near(end(g2, g3)))} × ${factorText(at(f, 2))} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The plain NPV is ${rupees(near(dot(flows, f) - cost))}. It counts free cash as if it earned ${k}%. As it earns less here, the modified NPV is lower.`,
      answer,
      errors: keyed(rng, [
        err(near(dot(flows, f) - cost), 'Gave the plain NPV.', `It assumes that free cash earns ${k}%.`),
        err(mnpv(end(g2, 1)), 'Left out what the cash of year 2 earns, and year 3 for the cash of year 1.', 'All free cash is at work during year 3.'),
        err(mnpv(end(g3, g2)), 'Exchanged the rates of the two years.', `During year 3 the rate is ${r3}%, and this is when the cash of year 2 is at work.`),
        err(mnpv(a + b + c), 'Let the free cash lie idle.', 'It earns interest until the end of year 3.'),
        err(mnpv(end(1 + k / 100, g3)), `Put the cash of year 1 to work at ${k}%.`, `During year 2 free cash earns ${r2}%.`),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [a = NaN, b = NaN, c = NaN] = yearColumn(q, 'Cash flow');
    const [i, j] = [grab(q, /earn (\d+)% during/), grab(q, /and (\d+)% during/)];
    return near((((a * (100 + i)) / 100 + b) * (100 + j) * at(yearColumn(q, 'Factor'), 2)) / 100 + c * at(yearColumn(q, 'Factor'), 2) - at(amounts(q), 0));
  },
});

const early = computedTextTemplate({
  id: 'V02.early-cash-with-a-better-use',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const r = pickRivals(rng);
    const k = rng.pick([10, 12]);
    const use = k + rng.pick([-6, -5, 5, 6, 8]);
    const f = factorsOf(k, 3);
    const cost = rng.step(10, 40, 2) * 1_00_000;
    const a = [rng.pick([80, 85, 90]), rng.pick([35, 40]), rng.pick([10, 15])].map((x) => share(cost, x, 10_000));
    const b = [rng.pick([15, 20, 25]), rng.pick([35, 40]), rng.pick([85, 90, 95])].map((x) => share(cost, x, 10_000));
    const g = 1 + use / 100;
    const sumEnd = (x: readonly number[]) => at(x, 0) * g * g + at(x, 1) * g + at(x, 2);
    const plain = near(dot(b, f) - dot(a, f));
    const mod = near((sumEnd(b) - sumEnd(a)) * at(f, 2));
    const raw = near(sumEnd(b) - sumEnd(a));
    if (Math.abs(plain) < 0.01 * cost || Math.abs(mod) < 0.01 * cost || Math.abs(Math.abs(plain) - Math.abs(mod)) < 0.005 * cost || Math.abs(Math.abs(raw) - Math.abs(mod)) < 0.002 * cost) return null;
    const name = (x: number) => (x > 0 ? r.b : r.a);
    const say = (x: number) => `${name(x)} is worth more by ${rupees(Math.abs(x))}`;
    return {
      text: `${r.firm} can carry out one of two plans for ${r.aim}. Both cost ${rupees(cost)}. The cost of capital is ${k}%. ${use > k ? `For the next three years the firm can put free cash into a dealer network that earns ${use}% a year.` : `For the next three years the firm has no good use for free cash. It can only lend it at ${use}% a year.`} Compare the plans by their modified net present value.`,
      tables: [yearsTable([[r.a, a], [r.b, b], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
      conventions: [PAY, 'Round the answer only, to the nearest rupee.'],
      hints: ['Which rate takes the cash to the end of year 3, and which one brings the final sum back to today?'],
      working: [
        { title: `Final sum, ${r.a}`, text: `${rupees(at(a, 0))} × ${dec(g * g, 4)} + ${rupees(at(a, 1))} × ${dec(g, 2)} + ${rupees(at(a, 2))} = ${rupees(near(sumEnd(a)))}` },
        { title: `Final sum, ${r.b}`, text: `${rupees(at(b, 0))} × ${dec(g * g, 4)} + ${rupees(at(b, 1))} × ${dec(g, 2)} + ${rupees(at(b, 2))} = ${rupees(near(sumEnd(b)))}` },
        { title: 'Difference in money of today', text: `${rupees(Math.abs(raw))} × ${factorText(at(f, 2))} = ${rupees(Math.abs(mod))} for ${name(mod)}` },
      ],
      explanation: `By plain NPV, ${name(plain)} would lead by ${rupees(Math.abs(plain))}. ${use > k ? `As free cash earns ${use}%, the early cash of ${r.a} gains in value.` : `As free cash earns only ${use}%, the early cash of ${r.a} loses value, and the late cash of ${r.b} does not.`}${name(plain) === name(mod) ? ' The order stays the same.' : ' This turns the order round.'}`,
      correct: say(mod),
      errors: [
        err(say(plain), 'Compared the plain NPVs.', `These assume that free cash earns ${k}%, but it earns ${use}%.`, true),
        err(say(raw), 'Compared the final sums.', 'They have to be brought back to today.'),
        err(say(name(plain) === name(mod) ? -mod : -plain), 'Named the wrong plan.', `Check which plan holds the larger final sum.`),
      ],
    };
  },
  check(q) {
    const heads = q.prompt.tables?.[0]?.head ?? [];
    const [a, b, f] = [yearColumn(q, heads[1] ?? ''), yearColumn(q, heads[2] ?? ''), yearColumn(q, 'Factor')];
    const use = grab(q, /(\d+)% a year/);
    const x = near(b.reduce((s, v, i) => s + (v - at(a, i)) * (1 + use / 100) ** (2 - i), 0) * at(f, 2));
    return `${heads[x > 0 ? 2 : 1]} is worth more by ${rupees(Math.abs(x))}`;
  },
});

export const modifiedTemplates: Template[] = [owner, needed, sumAtEnd, npvFromRate, twoRates, size, ownRates, early].map((t) => twoMarks(t as Template));
