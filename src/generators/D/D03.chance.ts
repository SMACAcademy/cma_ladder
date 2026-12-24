/** D03 templates, second half: distributions of counts (c6) and of measured values (c7), with their figures. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  PLAIN_1, PLAIN_3, classifyTemplate, err, fact, figureTemplate, item, statementsTemplate, tidy, twoMarks,
  type Fact,
} from './D01.shared';

const choose = (n: number, k: number): number => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return Math.round(c); };
const three = (x: number) => toDecimals(x, 3);
const num = (x: number) => x.toLocaleString('en-IN');
const PCT2 = { dp: 2, text: (n: number) => `${toDecimals(n, 2)}%`, roundingNote: 'Shares in the options are given to two decimal places.' };

// ---------------------------------------------------------------- c6 in words

const count = classifyTemplate({
  id: 'D03.which-distribution-of-counts',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    bin: { label: 'Binomial', means: 'The binomial counts successes in a fixed number of independent trials with the same chance each time.' },
    poi: { label: 'Poisson', means: 'The Poisson counts events in a stretch of time or space, when they come independently at a steady average rate.' },
    hyp: { label: 'Hypergeometric', means: 'The hypergeometric counts successes in a sample drawn from a small group without putting items back, so the chance changes with each draw.' },
    geo: { label: 'Geometric', means: 'The geometric counts the trials needed until the first success.' },
  },
  ask: 'Which distribution fits this count best?',
  hints: ['Is the number of trials fixed? Are items put back? Are you waiting for the first success? Or are events counted over time?'],
  items: [
    item('The number of heads in 10 tosses of a coin', 'bin', 'geo', 'There are 10 independent tosses, each with the same chance.'),
    item('How many of 8 unrelated borrowers fail to pay, if each fails with a chance of 5%', 'bin', 'hyp', 'The number of borrowers is fixed, and the chance is the same for each.'),
    item('The number of customers who say yes in 20 separate calls, each with a chance of 15%', 'bin', 'poi', 'There are 20 trials, and each can only succeed or fail.'),
    item('How many of 12 machines stop in a day, if each stops with a chance of 2%, whatever the others do', 'bin', 'geo', 'The number of machines is fixed, and they do not affect one another.'),
    item('The number of calls that reach a help desk in an hour, at a steady average of 6', 'poi', 'bin', 'Events are counted over time, and there is no fixed number of trials.'),
    item('The number of flaws in a roll of cloth, with 2 for each 100 metres on average', 'poi', 'hyp', 'Events are counted over a length at a steady average rate.'),
    item('Accidents at a crossing in a month, at a steady average of 1.5', 'poi', 'geo', 'Events are counted over a stretch of time.'),
    item('The number of wrong bills among 5 drawn, without putting back, from a file of 20 in which 4 are wrong', 'hyp', 'bin', 'Each bill drawn changes the chance for the next.'),
    item('How many of 3 members picked from a committee of 9 are accountants, if 4 of the 9 are', 'hyp', 'bin', 'Nobody can be picked twice, so the chance changes.'),
    item('The number of aces among 5 cards dealt from a pack', 'hyp', 'poi', 'Cards are not put back, so each deal changes the chance.'),
    item('The number of calls made until the first sale, if each call succeeds with a chance of 10%', 'geo', 'bin', 'The count goes on until the first success.'),
    item('The day on which a machine first fails, if it fails with the same chance every day', 'geo', 'poi', 'Days are counted until the first failure.'),
    item('How often one must draw a card, putting it back each time, until the first ace', 'geo', 'hyp', 'The number of draws is open. It ends with the first success.'),
  ],
});

// ---------------------------------------------------------------- c6 in figures

const BIN = [
  ['borrowers, who do not know one another, has', 'failing to repay', 'borrowers fail to repay'], ['parcels has', 'arriving late, whatever happens to the others,', 'parcels arrive late'], ['customers called has', 'placing an order, whatever the others do,', 'customers place an order'],
] as const;
const binomial = figureTemplate({
  id: 'D03.binomial-chance',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PLAIN_3,
  build(rng) {
    const n = rng.int(4, 6);
    const p10 = rng.pick([1, 2, 3, 4]);
    const p = p10 / 10;
    const k = rng.pick([1, 2]);
    const [who, what, end] = rng.pick(BIN);
    const q = tidy(1 - p);
    const f = (i: number) => choose(n, i) * p ** i * q ** (n - i);
    const upTo = Array.from({ length: k + 1 }, (_, i) => f(i)).reduce((a, b) => a + b, 0);
    return {
      text: `Each of ${n} ${who} a chance of ${p} of ${what.replace(/,$/, '')}. What is the chance that exactly ${k} of the ${n} ${end}?`.replace(/exactly 1 of the (\d) (borrowers fail|parcels arrive|customers place)/, (_, a: string, w: string) => `exactly 1 of the ${a} ${{ 'borrowers fail': 'borrowers fails', 'parcels arrive': 'parcels arrives', 'customers place': 'customers places' }[w] as string}`),
      conventions: ['The binomial distribution applies.'],
      hints: [`In how many ways can ${k} be picked out of ${n}?`, 'Multiply by the chance of each such case: some succeed and all others do not.'],
      working: [
        { title: 'Number of ways', text: `${n}C${k} = ${choose(n, k)}` },
        { title: 'Chance of one such way', text: `${p}^${k} × ${q}^${n - k} = ${toDecimals(p ** k * q ** (n - k), 5)}` },
        { title: 'Chance', text: `${choose(n, k)} × ${toDecimals(p ** k * q ** (n - k), 5)} = ${three(f(k))}` },
      ],
      explanation: `There are ${choose(n, k)} ways to have exactly ${k}, and each has the same small chance. Together they give ${three(f(k))}.`,
      answer: f(k),
      errors: [
        err(p ** k * q ** (n - k), 'Left out the number of ways.', `It need not be the first ${k === 1 ? 'one' : 'two'}: any ${k} of the ${n} will do.`, true),
        err(upTo, `Worked out the chance of ${k} or fewer.`, `The question says exactly ${k}.`),
        ...(choose(n, k) * p ** k < 0.95 ? [err(choose(n, k) * p ** k, 'Forgot the others.', `The other ${n - k} must not do it, and that has a chance too.`)] : []),
        err(k / n, `Divided ${k} by ${n}.`, 'That is a share of the group, and it takes no notice of the chance of each case.'),
        err(choose(n, k) * q ** k * p ** (n - k), 'Exchanged the two chances.', `The chance of ${p} goes with the ${k}, and ${q} with the rest.`),
        err(1 - upTo + f(k), `Worked out the chance of ${k} or more.`, `The question says exactly ${k}.`),
      ],
    };
  },
  check: (q) => {
    const n = Number(/^Each of (\d)/.exec(q.prompt.text)?.[1]);
    const p = Number(/chance of (0\.\d)/.exec(q.prompt.text)?.[1]);
    const k = Number(/exactly (\d)/.exec(q.prompt.text)?.[1]);
    // Go through all 2^n outcomes.
    let sum = 0;
    for (let m = 0; m < 2 ** n; m++) { const ones = m.toString(2).replace(/0/g, '').length; if (ones === k) sum += p ** ones * (1 - p) ** (n - ones); }
    return sum;
  },
});

const SD = [[100, 10], [400, 10], [100, 20], [225, 20], [900, 10], [400, 20], [625, 20], [1600, 10], [100, 50], [400, 50], [2500, 2], [625, 36], [100, 36], [300, 25], [900, 20], [1200, 25]] as const;
const spread = figureTemplate({
  id: 'D03.spread-of-a-count',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PLAIN_1,
  build(rng) {
    const [n, pc] = rng.pick(SD);
    const what = rng.pick(['small loans, each with a chance of default of', 'bills, each with a chance of being paid late of', 'letters, each with a chance of an answer of']);
    const p = pc / 100;
    const mean = tidy(n * p);
    const v = tidy(mean * (1 - p));
    const sd = Math.sqrt(v);
    return {
      text: `A firm has ${n.toLocaleString('en-IN')} ${what} ${pc}%. One case does not affect another. What is the standard deviation of the number of ${what.split(',')[0] === 'small loans' ? 'defaults' : what.split(',')[0] === 'bills' ? 'late payments' : 'answers'}?`,
      conventions: ['The binomial distribution applies.'],
      hints: ['Find the expected number first.', 'The variance of a binomial count is n × p × (1 − p).'],
      working: [
        { title: 'Expected number', text: `${n} × ${p} = ${mean}` },
        { title: 'Variance', text: `${mean} × ${tidy(1 - p)} = ${v}` },
        { title: 'Standard deviation', text: `√${v} = ${toDecimals(sd, 1)}` },
      ],
      explanation: `About ${mean} cases are expected, and the number usually differs from that by about ${toDecimals(sd, 1)}.`,
      answer: sd,
      errors: [
        err(v, 'Stopped at the variance.', 'The standard deviation is its square root.', true),
        err(Math.sqrt(mean), 'Took the root of the expected number.', 'Multiply by the chance of the other result first.'),
        err(mean, 'Gave the expected number.', 'That is the centre and not the spread.'),
        err(Math.sqrt(n * (1 - p)), 'Took the root of n × (1 − p).', 'The chance p has to be in the product as well.'),
        err(Math.sqrt(n) * p, 'Multiplied the root of n by the chance.', 'The root is taken of the whole product.'),
        err(sd / 2, 'Halved the result.', 'The root of the variance is already the standard deviation.'),
      ],
    };
  },
  check: (q) => {
    const n = Number((/has ([\d,]+) /.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''));
    const p = Number(/of (\d+)%/.exec(q.prompt.text)?.[1]) / 100;
    return Math.sqrt(n * (p - p * p));
  },
});

const geometric = figureTemplate({
  id: 'D03.first-success-at-the-kth-trial',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PLAIN_3,
  build(rng) {
    const p = rng.pick([0.1, 0.2, 0.3, 0.4]);
    const k = rng.int(3, 5);
    const [who, what] = rng.pick([['A salesperson makes calls one after another. Each call leads to a sale', 'the first sale comes with call number'], ['A clerk checks bills one by one. Each bill is wrong', 'the first wrong bill is bill number'], ['A machine starts work every morning. It breaks down', 'the first breakdown comes on day number']] as const);
    const q = tidy(1 - p);
    const ans = q ** (k - 1) * p;
    return {
      text: `${who} with a chance of ${p}, whatever happened before. What is the chance that ${what} ${k}?`,
      conventions: ['The geometric distribution applies.'],
      hints: [`What must happen in the ${k - 1} trials before?`],
      working: [
        { title: `First ${k - 1} trials without it`, text: `${q}^${k - 1} = ${toDecimals(q ** (k - 1), 4)}` },
        { title: `It happens in trial ${k}`, text: `${toDecimals(q ** (k - 1), 4)} × ${p} = ${three(ans)}` },
      ],
      explanation: `It must fail to happen ${k - 1} times and then happen once: ${three(ans)}.`,
      answer: ans,
      errors: [
        err(q ** k * p, `Took ${k} trials without it.`, `Only ${k - 1} trials come before number ${k}.`, true),
        err(k * q ** (k - 1) * p, 'Multiplied by the number of places.', 'The place is fixed: it must be the last one.'),
        err(1 - q ** k, `Worked out the chance that it happens at some time in ${k} trials.`, `The first time has to be trial ${k}.`),
        err(q ** (k - 1), 'Stopped after the trials without it.', `It must also happen in trial ${k}.`),
        err(p ** (k - 1) * q, 'Exchanged the two chances.', 'The earlier trials are those in which it does not happen.'),
        err(p / k, 'Divided the chance by the number of trials.', 'Chances of trials that follow each other are multiplied.'),
      ],
    };
  },
  check: (q) => {
    const p = Number(/chance of (0\.\d)/.exec(q.prompt.text)?.[1]);
    const k = Number(/number (\d)/.exec(q.prompt.text)?.[1]);
    // Not in k-1 trials, less not in k trials.
    return (1 - p) ** (k - 1) - (1 - p) ** k;
  },
});

const E: Record<string, number> = { '1': 0.3679, '1.5': 0.2231, '2': 0.1353, '2.5': 0.0821, '3': 0.0498 };
const POI = [['Calls reach a help desk independently of one another, at a steady average of', 'an hour', 'calls in the next hour'], ['Machines in a mill stop independently of one another, at a steady average of', 'a day', 'stoppages tomorrow'], ['Claims reach an insurer’s branch independently of one another, at a steady average of', 'a day', 'claims tomorrow']] as const;
const poisson = figureTemplate({
  id: 'D03.poisson-chance',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PLAIN_3,
  build(rng) {
    const m = rng.pick([1, 1.5, 2, 2.5, 3]);
    const e = E[String(m)] as number;
    const [who, per, what] = rng.pick(POI);
    const more = m === 2 ? 1 : rng.pick([1, 2]);
    const [p0, p1, p2] = [e, e * m, (e * m * m) / 2];
    const none = more === 1 ? p0 + p1 : p0 + p1 + p2;
    const ans = tidy(1 - none);
    const parts = [p0, p1, ...(more === 2 ? [p2] : [])].map((x) => toDecimals(x, 4)).join(' + ');
    return {
      text: `${who} ${m} ${per}. What is the chance of more than ${more} ${more === 1 ? what.replace(/^(call|stoppage|claim)s/, '$1') : what}?`,
      conventions: [`The Poisson distribution applies. Take e^(−${m}) as ${e}.`],
      hints: [`It is easier to find the chance of ${more} or fewer first.`, 'P(x) = e^(−m) × m^x ÷ x!'],
      working: [
        { title: 'None', text: `${e} × ${m}^0 ÷ 0! = ${p0}` },
        { title: 'One', text: `${e} × ${m} = ${toDecimals(p1, 4)}` },
        ...(more === 2 ? [{ title: 'Two', text: `${e} × ${m}^2 ÷ 2 = ${toDecimals(p2, 4)}` }] : []),
        { title: `More than ${more}`, text: `1 - (${parts}) = ${three(ans)}` },
      ],
      explanation: `The chance of ${more} or fewer is ${three(none)}, so that of more than ${more} is ${three(ans)}.`,
      answer: ans,
      errors: [
        err(none, `Stopped at the chance of ${more} or fewer.`, 'Take it away from 1.', true),
        err(1 - (none - (more === 1 ? p1 : p2)), `Worked out ${more} or more.`, `“More than ${more}” leaves out ${more} itself.`),
        err(more === 1 ? p2 : (e * m ** 3) / 6, `Worked out the chance of exactly ${more + 1}.`, `More than ${more} also means ${more + 2}, ${more + 3} and so on.`),
        err(1 - (none - p0), 'Left out the case of none.', `None is also ${more} or fewer.`),
        err(more === 1 ? p1 : p2, `Worked out the chance of exactly ${more}.`, `The question asks for more than ${more}.`),
      ],
    };
  },
  check: (q) => {
    const m = Number(/average of ([\d.]+) a/.exec(q.prompt.text)?.[1]);
    const more = Number(/more than (\d)/.exec(q.prompt.text)?.[1]);
    const e = Number(/as (0\.\d+)\./.exec(q.conventions.join(' '))?.[1]);
    let [term, left] = [e, 1];
    for (let x = 0; x <= more; x++) { left -= term; term *= m / (x + 1); }
    return left;
  },
});

const hyper = figureTemplate({
  id: 'D03.sample-without-putting-back',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PLAIN_3,
  build(rng) {
    const N = rng.pick([10, 12, 15, 20]);
    const D = rng.int(2, 5);
    const n = rng.pick([3, 4]);
    const k = rng.pick([0, 1, 1]);
    const h = (i: number) => (choose(D, i) * choose(N - D, n - i)) / choose(N, n);
    const p = D / N;
    const b = (i: number) => choose(n, i) * p ** i * (1 - p) ** (n - i);
    const ans = h(k);
    if (Math.abs(ans - b(k)) < 0.012) return null;
    return {
      text: `A file holds ${N} vouchers, and ${D} of them are wrong. An auditor draws ${n} at random, without putting any back. What is the chance that ${k === 0 ? 'none of them is wrong' : 'exactly 1 of them is wrong'}?`,
      hints: ['The chance changes with every voucher drawn.', `Count the ways to draw ${n} vouchers, and those that fit the question.`],
      working: [
        { title: 'All ways', text: `${N}C${n} = ${num(choose(N, n))}` },
        { title: 'Ways that fit', text: k === 0 ? `${N - D}C${n} = ${num(choose(N - D, n))}` : `${D}C1 × ${N - D}C${n - 1} = ${D} × ${num(choose(N - D, n - 1))} = ${num(D * choose(N - D, n - 1))}` },
        { title: 'Chance', text: `${num(choose(D, k) * choose(N - D, n - k))} ÷ ${num(choose(N, n))} = ${three(ans)}` },
      ],
      explanation: 'The vouchers are not put back, so the hypergeometric distribution applies. It compares the ways that fit with all ways.',
      answer: ans,
      errors: [
        err(b(k), 'Used the binomial distribution.', 'That needs the same chance at each draw. Here the file gets smaller.', true),
        err(k === 0 ? 1 - ans : h(0), k === 0 ? 'Worked out the chance of at least one wrong voucher.' : 'Worked out the chance that none is wrong.', k === 0 ? 'The question asks for none.' : 'The question asks for exactly 1.'),
        err(k === 0 ? h(1) : 1 - h(0), k === 0 ? 'Worked out the chance of exactly 1 wrong voucher.' : 'Worked out the chance of 1 or more.', k === 0 ? 'The question asks for none.' : 'The question asks for exactly 1.'),
        err(k === 0 ? 1 - p : ans / n, k === 0 ? 'Took one draw only.' : 'Let the wrong voucher come at one place only.', k === 0 ? `All ${n} draws have to give a right voucher.` : `It may be any of the ${n} draws.`),
        err(p, 'Gave the share of wrong vouchers in the file.', 'That is the chance for one draw.'),
      ],
    };
  },
  check: (q) => {
    const [N, D, n] = [/holds (\d+)/, /and (\d+) of them/, /draws (\d+)/].map((re) => Number(re.exec(q.prompt.text)?.[1])) as [number, number, number];
    const k = /none of them/.test(q.prompt.text) ? 0 : 1;
    // Draw by draw: k wrong first, then the rest, times the number of orders.
    let p = 1;
    for (let i = 0; i < n; i++) p *= (i < k ? D - i : N - D - (i - k)) / (N - i);
    return p * (k === 0 ? 1 : n);
  },
});

// ---------------------------------------------------------------- c7

const measure = classifyTemplate({
  id: 'D03.which-distribution-of-measures',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    norm: { label: 'Normal', means: 'The normal is a symmetrical bell around the mean, and it runs both ways without end.' },
    log: { label: 'Lognormal', means: 'With the lognormal, values stay above zero, have a long tail to the right, and their logarithms are normal.' },
    exp: { label: 'Exponential', means: 'The exponential gives the waiting time until the next event, when events come at a steady average rate.' },
    chi: { label: 'Chi-square', means: 'The chi-square is a sum of squares, so it is never below zero. It is used to compare counts observed with counts expected.' },
    f: { label: 'F', means: 'The F is used for the ratio of two variances.' },
    t: { label: 'Student’s t', means: 'The t is a bell with thicker tails than the normal. It is used for the mean of a small sample when the standard deviation has to be estimated.' },
  },
  ask: 'Which distribution fits best?',
  hints: ['Is it a symmetrical measure, a price that cannot fall below zero, a wait, a comparison of counts, a ratio of variances, or a small sample?'],
  items: [
    item('Weights of packs filled by one machine: most lie close to 500 g, with as many above as below', 'norm', 'log', 'The values lie evenly on both sides of the mean, in a bell.'),
    item('Small errors of measurement that are as often positive as negative, and seldom large', 'norm', 't', 'They form a symmetrical bell around zero.'),
    item('Share prices in a model in which the logarithm of the price is normal', 'log', 'norm', 'If the logarithm is normal, the price itself is lognormal, and it cannot fall below zero.'),
    item('Incomes in a city: none below zero, most modest and a few very high, with logarithms that form a bell', 'log', 'exp', 'There is a long tail to the right, and the logarithms are normal.'),
    item('Minutes until the next customer, when customers come independently at a steady rate', 'exp', 'log', 'It is a wait for the next event.'),
    item('Hours until a lamp fails, if an old lamp is no more likely to fail in the next hour than a new one', 'exp', 'norm', 'A steady rate of failure gives this kind of wait.'),
    item('A test whether customers of three regions choose four products in the same proportions', 'chi', 'f', 'Counts observed are compared with counts expected.'),
    item('A test whether a die is fair, from the number of times each face came up in 600 throws', 'chi', 't', 'The counts are set against 100 expected for each face.'),
    item('A test whether the returns of one share vary more than those of another, by the ratio of the two variances', 'f', 'chi', 'It is a ratio of two variances.'),
    item('An analysis of variance that compares the mean output of four plants', 'f', 't', 'The variance between plants is set over the variance within them.'),
    item('The mean of 9 bills, when the standard deviation of all bills has to be estimated from the same 9', 't', 'norm', 'The sample is small, and its standard deviation is only an estimate.'),
    item('A test on the mean life of 6 batteries, with the spread known only from those 6', 't', 'norm', 'With so few values the estimate of the spread is uncertain, so the tails are thicker.'),
  ],
});

const AREA: readonly (readonly [number, number])[] = [[0.5, 19.15], [0.75, 27.34], [1, 34.13], [1.25, 39.44], [1.5, 43.32], [1.75, 45.99], [2, 47.72], [2.5, 49.38]];
const NORMAL = [['The daily cash paid out by a branch', 'days', '₹ ', ' lakh', [30, 60], [2, 4, 8]], ['The time taken to close the monthly books', 'months', '', ' hours', [40, 80], [4, 8]], ['The weight of a filled bag', 'bags', '', ' g', [490, 520], [4, 8]]] as const;
const normal = figureTemplate({
  id: 'D03.share-beyond-a-value',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PCT2,
  build(rng) {
    const [what, many, pre, unit, [lo, hi], sds] = rng.pick(NORMAL);
    const mean = rng.step(lo, hi, 2);
    const sd = rng.pick(sds as readonly number[]);
    const i = rng.int(1, AREA.length - 2);
    const [z, a] = AREA[i] as readonly [number, number];
    const x = tidy(mean + z * sd);
    const [lower, upper] = [AREA[i - 1], AREA[i + 1]] as [readonly [number, number], readonly [number, number]];
    const show = rng.pick(['above', 'between'] as const);
    const ans = tidy(show === 'above' ? 50 - a : 2 * a, 4);
    const low = tidy(mean - z * sd);
    const s = (v: number) => `${pre}${v}${unit}`;
    return {
      text: `${what} is normally distributed, with a mean of ${s(mean)} and a standard deviation of ${s(sd)}. On what percentage of ${many} is it ${show === 'above' ? `more than ${s(x)}` : `between ${s(low)} and ${s(x)}`}?`.replace('On what percentage of bags', 'In what percentage of bags').replace('On what percentage of months', 'In what percentage of months'),
      tables: [table(['z', 'Area from the mean to z'], [lower, [z, a] as const, upper].map(([zz, aa]) => [toDecimals(zz, 2), `${toDecimals(aa, 2)}%`]))],
      hints: ['How many standard deviations does the value lie away from the mean?', 'Draw the bell and shade the part that is asked for.'],
      working: [
        { title: 'z', text: `(${x} - ${mean}) ÷ ${sd} = ${z}` },
        { title: 'Area from the mean to z', text: `${toDecimals(a, 2)}%` },
        { title: show === 'above' ? 'Area beyond z' : 'Area on both sides', text: show === 'above' ? `50% - ${toDecimals(a, 2)}% = ${toDecimals(ans, 2)}%` : `2 × ${toDecimals(a, 2)}% = ${toDecimals(ans, 2)}%` },
      ],
      explanation: show === 'above' ? `Half of all values lie above the mean, and ${toDecimals(a, 2)}% of all lie between the mean and this value. The rest of that half is ${toDecimals(ans, 2)}%.` : `The bell is symmetrical, so the area on one side of the mean is taken twice: ${toDecimals(ans, 2)}%.`,
      answer: ans,
      errors: show === 'above'
        ? [
            err(a, 'Gave the area between the mean and the value.', 'The question asks for the part beyond the value.', true),
            err(50 + a, 'Worked out the share below the value.', 'The question asks for the share above it.'),
            err(100 - 2 * a, 'Took both tails.', 'Only values above are asked for.'),
            err(50 - lower[1], 'Read the wrong line of the table.', `z is ${z}.`),
            err(50 - upper[1], 'Read the wrong line of the table.', `z is ${z}.`),
          ]
        : [
            err(a, 'Took one side of the mean only.', 'The range runs to both sides.', true),
            err(100 - 2 * a, 'Worked out the share outside the range.', 'The question asks for the share inside.'),
            err(50 + a, 'Worked out the share below the upper value.', 'Values below the lower value do not count.'),
            err(2 * upper[1], 'Read the wrong line of the table.', `z is ${z}.`),
            err(2 * lower[1], 'Read the wrong line of the table.', `z is ${z}.`),
          ],
    };
  },
  check: (q) => {
    const xs = [...q.prompt.text.matchAll(/(?<![\w-])\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
    const [mean, sd] = xs as [number, number];
    const z = Math.abs((xs.at(-1) as number) - mean) / sd;
    const a = Number((q.prompt.tables?.[0]?.rows.find((r) => Number(r[0]) === z)?.[1] ?? '').replace('%', ''));
    return /more than/.test(q.prompt.text) ? 50 - a : 2 * a;
  },
});

const DIST: Fact[] = [
  fact('In a normal distribution, about 68% of the values lie within one standard deviation of the mean.', 'In a normal distribution, all values lie within one standard deviation of the mean.', 'About 95% lie within two, and about 99.7% within three.'),
  fact('The normal distribution is symmetrical, so its mean and median are equal.', 'In the normal distribution the mean lies above the median.', 'Half of the area lies on each side of the centre.'),
  fact('The chi-square distribution takes no value below zero and has its long tail on the right.', 'The chi-square distribution is symmetrical around zero.', 'It is a sum of squares, and squares are not negative.'),
  fact('The binomial distribution needs the same chance in every trial.', 'In the binomial distribution the chance changes from trial to trial.', 'If items are not put back into a small group, the chance changes, and the hypergeometric fits instead.'),
  fact('In the hypergeometric distribution the chance changes, since items are not put back.', 'In the hypergeometric distribution the chance is the same at every draw.', 'Each item drawn leaves a smaller group behind.'),
  fact('In a Poisson distribution the mean and the variance are equal.', 'In a Poisson distribution the variance is always zero.', 'One figure, the average rate, settles the whole distribution.'),
  fact('Poisson events come independently, at a steady average rate.', 'Poisson events come one after another at fixed intervals.', 'The average is steady, but single events come at random.'),
  fact('If the number of calls in an hour is Poisson, the wait for the next call is exponential.', 'If the number of calls in an hour is Poisson, the wait for the next call is normal.', 'Short waits are frequent and long ones rare, so the wait is not a symmetrical bell.'),
  fact('The t distribution has thicker tails than the normal and comes close to it for large samples.', 'The t distribution has thinner tails than the normal.', 'With few values the spread is uncertain, so extreme results are more likely.'),
  fact('A share price that follows the lognormal distribution cannot fall below zero.', 'A lognormal variable can take any value below zero.', 'Only positive numbers have a logarithm.'),
  fact('Before a distribution is used, the data should be compared with it.', 'Financial data are normal, so there is no need to look at them first.', 'Returns on shares, for example, often have more extreme values than the normal bell allows.'),
];
const dist = statementsTemplate({ id: 'D03.statements-on-distributions', conceptId: 'c7', difficulty: 'complex', about: 'distributions', facts: DIST, hints: ['Symmetrical or with a long tail? Same chance or changing? Below zero or not?'] });

export const chanceTemplates: Template[] = [count, binomial, spread, geometric, poisson, hyper, measure, normal, dist].map((t) => twoMarks(t as Template) as Template);
