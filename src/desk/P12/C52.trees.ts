/** C52.d1 to C52.d3: test, launch or sell; two uncertain things in a row; build large now or small and extend later. */
import { branchValues, chanceOfLoss, choiceAt, circle, evenProbability, square, valueOf } from '@/engine/costing/decisionTree';
import { VENTURES, cash, prob, tidy } from '@/generators/C/C52.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, percentCheck, rupeeCheck } from '../P08/C22.kit';
import { agrees, clean, figure, inr, num, pickFirm, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('C52');
const LAKH = 1_00_000;
const lakh = (rng: Rng, a: number, b: number, s = 1) => rng.step(a * LAKH, b * LAKH, s * LAKH);
const TIME = 'Ignore the time value of money. The firm goes by expected value.';
/** A figure in a money column: a loss stands in brackets. */
const col = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));

// ---------------------------------------------------------------- d1: test, launch or sell

function buildTest(rng: Rng): DeskSheet | null {
  const v = rng.pick(VENTURES);
  const want = rng.pick(['Test', 'Test', 'Launch at once'] as const);
  const draw = () => {
    const [q, g, b] = [rng.pick([0.4, 0.5, 0.6]), rng.pick([0.7, 0.8, 0.9]), rng.pick([0.1, 0.2, 0.3])];
    const [win, lose, fee, sale] = [lakh(rng, 12, 30), lakh(rng, 6, 18), lakh(rng, 0.5, 2.5, 0.5), lakh(rng, 1, 3, 0.5)];
    const prior = tidy(q * g + (1 - q) * b);
    const chance = (p: number) => circle([p, win], [1 - p, -lose]);
    const later = (p: number) => square(['Launch', chance(p)], ['Sell', sale]);
    const tested = circle([q, later(g)], [1 - q, later(b)]);
    const tree = square(['Launch at once', chance(prior)], ['Test', tested, fee], ['Sell', sale]);
    const [now, test] = branchValues(tree).map((x) => x.value) as [number, number];
    return { q, g, b, win, lose, fee, sale, prior, now, test, good: valueOf(chance(g)), bad: valueOf(chance(b)), tested: valueOf(tested), tree, choices: [choiceAt(later(g)), choiceAt(later(b))] };
  };
  const d = Array.from({ length: 60 }, draw).find((x) => choiceAt(x.tree) === want && x.choices.join() === 'Launch,Sell' && x.now > x.sale && Math.abs(x.now - x.test) >= 20_000 && Math.abs(x.now - x.fee) >= 20_000 && x.bad !== 0 && clean(x.now, x.good, x.tested, x.test, x.tested - x.now) && x.tested > x.now);
  if (!d) return null;
  const { q, g, b, win, lose, fee, sale, prior, now, test, good, bad, tested } = d;
  const most = tidy(tested - now);
  const testing = want === 'Test';
  return {
    prompt: {
      text: `${v.who} has developed ${v.thing}. It can launch the product at once, sell the idea at once for ${inr(sale)}, or first test it in one town at a cost of ${inr(fee)} and then decide again between launching and selling at the same price. A success brings a profit of ${inr(win)}, a failure a loss of ${inr(lose)}, both before the cost of the test.\n\nThe test will be good with a probability of ${prob(q)}, and otherwise bad. The table shows what may follow.\n\n(a) Draw the decision tree with its probabilities, costs and payoffs.\n(b) Work back through the tree and state the full plan that ${v.who} should follow.\n(c) What is the most that the firm should pay for the test?`,
      tables: [{ head: ['Probability of', 'After a good test', 'After a bad test'], rows: [['Success', prob(g), prob(b)], ['Failure', prob(1 - g), prob(1 - b)]] }],
    },
    conventions: [TIME, 'Without a test, the overall probability of success follows from the figures given.'],
    checkpoints: [
      rupeeCheck('now', 'Expected value of launching at once', now, `Overall probability of success: ${prob(q)} × ${prob(g)} + ${prob(1 - q)} × ${prob(b)}.`),
      rupeeCheck('good', 'Expected value of a launch after a good test', good, 'Weigh profit and loss with the probabilities after a good test.'),
      rupeeCheck('circle', 'Value at the circle “Test”, before its cost', tested, 'After each result take the better branch, then weigh the two.', (own) => q * Math.max(own.good ?? 0, sale) + (1 - q) * sale),
      rupeeCheck('test', 'Expected value of the branch “Test”', test, 'Pay for the test once.', (own) => (own.circle ?? 0) - fee),
      rupeeCheck('most', 'Most to pay for the test', most, 'Compare the circle with the best that the firm can do without a test.', (own) => (own.circle ?? 0) - Math.max(own.now ?? 0, sale)),
    ],
    answer: [
      {
        text: '**(a) Decision tree**\nSquares are decisions, circles are chance. Read from left to right. On paper, draw the points and join them by named branches.',
        tables: [{
          caption: 'The tree, branch by branch (₹)',
          head: ['From', 'Branch', 'Probability', 'Leads to'],
          rows: [
            ['Square 1', 'Launch at once', '—', 'Circle A'],
            ['Square 1', `Test, cost ${num(fee)}`, '—', 'Circle B'],
            ['Square 1', 'Sell the idea', '—', num(sale)],
            ['Circle A', 'Success', prob(prior), num(win)],
            ['Circle A', 'Failure', prob(1 - prior), col(-lose)],
            ['Circle B', 'Good test', prob(q), 'Square 2'],
            ['Circle B', 'Bad test', prob(1 - q), 'Square 3'],
            ['Square 2', 'Launch', '—', 'Circle C'],
            ['Square 2', 'Sell the idea', '—', num(sale)],
            ['Square 3', 'Launch', '—', 'Circle D'],
            ['Square 3', 'Sell the idea', '—', num(sale)],
            ['Circle C', 'Success', prob(g), num(win)],
            ['Circle C', 'Failure', prob(1 - g), col(-lose)],
            ['Circle D', 'Success', prob(b), num(win)],
            ['Circle D', 'Failure', prob(1 - b), col(-lose)],
          ],
        }],
      },
      {
        text: `**(b) Working back from the right**\nOverall probability of success: ${prob(q)} × ${prob(g)} + ${prob(1 - q)} × ${prob(b)} = ${prob(prior)}.`,
        tables: [{
          caption: 'Values on the tree (₹)',
          head: ['Point', 'Working', 'Value'],
          rows: [
            ['Circle C', `${prob(g)} × ${num(win)} − ${prob(1 - g)} × ${num(lose)}`, col(good)],
            ['Circle D', `${prob(b)} × ${num(win)} − ${prob(1 - b)} × ${num(lose)}`, col(bad)],
            ['Square 2', 'Launch, the better branch', col(good)],
            ['Square 3', 'Sell, the better branch', num(sale)],
            ['Circle B', `${prob(q)} × ${num(good)} + ${prob(1 - q)} × ${num(sale)}`, num(tested)],
            ['Branch “Test”', `${num(tested)} − ${num(fee)}`, num(test)],
            ['Circle A', `${prob(prior)} × ${num(win)} − ${prob(1 - prior)} × ${num(lose)}`, num(now)],
            ['Square 1', `Best of ${num(now)}, ${num(test)} and ${num(sale)}`, `**${num(Math.max(now, test))}**`],
          ],
        }],
      },
      {
        text: testing
          ? `**Plan:** test the product first. If the test is good, launch it. If it is bad, sell the idea for ${inr(sale)}. The expected value of this plan is **${inr(test)}**.`
          : `**Plan:** launch at once, without a test. The expected value is **${inr(now)}**. With the test it would be ${inr(test)}: the test helps, but it costs more than the help is worth.`,
      },
      {
        text: `**(c) Most to pay for the test**\nWith a free test the firm expects ${inr(tested)}. Without one its best branch is a launch at once, with ${inr(now)}. So it should pay at most ${inr(tested)} − ${inr(now)} = **${inr(most)}**. ${testing ? `The price of ${inr(fee)} is below this.` : `The price of ${inr(fee)} is above this, which confirms the plan.`}`,
      },
    ],
    guide: [
      step(1, 'Tree in the order of time, with squares for decisions and circles for chance'),
      step(1, 'Second decision after each result of the test, with all probabilities and payoffs on the branches'),
      step(1, `Launch at once: ${inr(now)}, with ${prob(prior)} as the overall probability of success`),
      step(1, `After the test: launch if good (${inr(good)}), sell if bad (${inr(sale)})`),
      step(1, `Circle “Test” ${inr(tested)}, and ${inr(test)} after its cost`),
      step(1, testing ? 'Plan stated in full: test, then launch or sell according to the result' : 'Plan stated in full: launch at once, because the test costs more than it adds'),
      step(1, `Most to pay for the test: ${inr(most)}`),
    ],
    watch: [
      'After a bad test the firm is free to sell. Do not carry the expected loss of a launch back to the left.',
      'The test is paid for whatever its result, so take its cost off once, on the branch.',
      'The most to pay is a difference. The whole value of the branch “Test” is not the value of the test.',
    ],
  };
}

function verifyTest(s: DeskSheet): boolean {
  const [sale, fee, win, lose, q] = [grab(s, /idea at once for ₹ ([\d,]+)/), grab(s, /at a cost of ₹ ([\d,]+)/), grab(s, /profit of ₹ ([\d,]+)/), grab(s, /loss of ₹ ([\d,]+)/), grab(s, /good with a probability of (0\.\d+)/)];
  const [g, b] = [figure(s, 'Success', 1), figure(s, 'Success', 2)];
  const ev = (p: number) => p * (win + lose) - lose;
  const [good, bad] = [ev(g), ev(b)];
  const now = q * good + (1 - q) * bad;
  const tested = now + (1 - q) * (sale - bad);
  const plan = s.answer[2]?.text ?? '';
  return good > sale && bad < sale && now > sale && plan.includes('test the product first') === tested - fee > now && agrees(s, { now, good, circle: tested, test: tested - fee, most: tested - now });
}

export const testUnit = unitOf(1, 'Test, launch or sell the idea', 'A tree with a second decision, the full plan, and the most to pay for the test', { build: buildTest, verify: verifyTest });

// ---------------------------------------------------------------- d2: two uncertain things

const GOODS = [['picnic tables', 'table'], ['wall fans', 'fan'], ['office chairs', 'chair'], ['steel trunks', 'trunk'], ['garden swings', 'swing'], ['bread toasters', 'toaster']] as const;
const SPLITS = [[0.3, 0.5, 0.2], [0.2, 0.5, 0.3], [0.3, 0.4, 0.3], [0.2, 0.6, 0.2], [0.4, 0.4, 0.2]] as const;

function buildTwo(rng: Rng): DeskSheet | null {
  const [many, one] = rng.pick(GOODS);
  const ps = rng.pick(SPLITS);
  const low = rng.pick([0.6, 0.7, 0.8]);
  const pc = [low, tidy(1 - low)] as const;
  const base = rng.pick([3000, 4000, 5000]);
  const units = [base, base + rng.pick([2000, 3000]), base + rng.pick([4000, 5000, 6000])] as const;
  const price = rng.pick([600, 700, 800, 900]);
  const cost = [price - rng.pick([200, 220, 240, 250]), price - rng.pick([90, 100, 120, 140])] as const;
  const fixed = lakh(rng, 6, 12, 0.5);
  const rent = lakh(rng, 0.5, 2.5, 0.5);
  const paths = units.flatMap((u, i) => cost.map((c, j) => ({ u, c, p: tidy(ps[i as 0] * pc[j as 0]), x: u * (price - c) - fixed })));
  const node = circle(...paths.map((x) => [x.p, x.x] as const));
  const ev = valueOf(node);
  const loss = tidy(chanceOfLoss(node) * 100);
  const [worst, best] = [paths[1]!.x, paths[4]!.x];
  const make = ev > rent;
  if (paths.some((x) => x.x === 0) || !clean(ev, loss, -worst, best, Math.abs(ev - rent)) || Math.abs(ev - rent) < 20_000 || loss < 15 || loss > 75) return null;
  const firm = pickFirm(rng);
  return {
    prompt: {
      text: `${firm} has an empty hall. It can let the hall for the year at ${inr(rent)}, or use it to make ${many} and sell them at ${inr(price)} each. Fixed cost of making them is ${inr(fixed)} a year. Sales and variable cost are both uncertain and do not depend on each other.\n\n(a) Show all paths of the decision tree for making the ${many}, with the probability and the profit or loss of each.\n(b) Find the expected profit, and advise the firm by expected value.\n(c) Find the probability of a loss, and say what it means for the decision.`,
      tables: [
        { head: ['Sales in the year (units)', 'Probability'], rows: units.map((u, i) => [num(u), prob(ps[i as 0])]) },
        { head: [`Variable cost of a ${one}`, 'Probability'], rows: cost.map((c, j) => [inr(c), prob(pc[j as 0])]) },
      ],
    },
    conventions: ['The rent of the hall is certain and brings no cost.', 'The firm makes only as many units as it can sell.'],
    checkpoints: [
      rupeeCheck('best', 'Profit on the best path', best, 'Most units at the lower variable cost, less fixed cost.'),
      rupeeCheck('worst', 'Loss on the worst path', -worst, 'Fewest units at the higher variable cost, less fixed cost.'),
      rupeeCheck('ev', 'Expected profit', ev, 'Multiply each result by the probability of its path, and add. Losses count as minus.', (own) => ev + paths[4]!.p * ((own.best ?? 0) - best) - paths[1]!.p * ((own.worst ?? 0) + worst)),
      rupeeCheck('gap', make ? 'Expected gain over letting the hall' : 'Expected shortfall against letting the hall', Math.abs(ev - rent), 'Compare with the certain rent.', (own) => (make ? 1 : -1) * ((own.ev ?? 0) - rent)),
      percentCheck('loss', 'Probability of a loss', loss, 'Add the probabilities of all paths that end with a loss.'),
    ],
    answer: [
      {
        text: `**(a) Paths of the tree**\nThe first circle is for sales, and each of its three branches leads to a circle for the variable cost. That makes 3 × 2 = 6 ends. Profit is the contribution less fixed cost of ${inr(fixed)}.`,
        tables: [{
          caption: 'Six paths (₹)',
          head: ['Units', 'Variable cost', 'Probability of the path', 'Contribution', 'Profit or (loss)', 'Weighted'],
          rows: [
            ...paths.map((x, i) => [num(x.u), num(x.c), `${prob(ps[Math.floor(i / 2) as 0])} × ${prob(pc[(i % 2) as 0])} = ${prob(x.p)}`, num(x.u * (price - x.c)), col(x.x), col(x.p * x.x)]),
            ['**Total**', '', '**1**', '', '', `**${num(ev)}**`],
          ],
        }],
      },
      {
        text: [
          '**(b) Expected profit and advice**',
          `The expected profit of making the ${many} is **${inr(ev)}**. Letting the hall brings ${inr(rent)} for certain.`,
          make
            ? `By expected value the firm should **make the ${many}**. This is better by ${inr(ev - rent)}.`
            : `By expected value the firm should **let the hall**. Making the ${many} would fall short by ${inr(rent - ev)}.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) Probability of a loss**',
          `Paths with a loss: ${paths.filter((x) => x.x < 0).map((x) => prob(x.p)).join(' + ')} = ${prob(loss / 100)}, or **${loss}%**.`,
          make
            ? `The better average comes with a real risk: the loss may be as high as ${inr(-worst)}. A firm that cannot bear this may still prefer the certain rent.`
            : `So the choice is easy: the rent is higher than the expected profit and carries no risk, while making the ${many} could lose up to ${inr(-worst)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Six paths, each with its probability as a product of two'),
      step(1, 'Contribution of each path: units × (price − variable cost)'),
      step(1, `Profit or loss of each path after fixed cost of ${inr(fixed)}, from a loss of ${inr(-worst)} to a profit of ${inr(best)}`),
      step(1, `Expected profit: ${inr(ev)}`),
      step(1, make ? `Advice to make the ${many}, better by ${inr(ev - rent)}` : `Advice to let the hall, better by ${inr(rent - ev)}`),
      step(1, `Probability of a loss: ${loss}%`),
      step(1, 'Says what the risk means: an average does not show it, and the firm must ask whether it can bear the worst path'),
    ],
    watch: [
      'The six probabilities must add up to 1. If they do not, look for a path that is missing.',
      'Keep the minus sign of the losses when you add the weighted results.',
      'Do not count paths to find the probability of a loss. Add their probabilities.',
    ],
  };
}

function verifyTwo(s: DeskSheet): boolean {
  const [rent, price, fixed] = [grab(s, /the year at ₹ ([\d,]+)/), grab(s, /them at ₹ ([\d,]+)/), grab(s, /them is ₹ ([\d,]+)/)];
  const read = (t: number) => (s.prompt.tables?.[t]?.rows ?? []).map((r) => [Number((r[0] ?? '').replace(/[₹,\s]/g, '')), Number(r[1])] as const);
  const [u, c] = [read(0), read(1)];
  const mean = (xs: readonly (readonly [number, number])[]) => xs.reduce((a, [x, p]) => a + x * p, 0);
  // Independent, so the averages may be multiplied.
  const ev = Math.round(mean(u) * (price - mean(c)) - fixed);
  const loss = u.reduce((a, [x, p]) => a + c.reduce((b, [y, r]) => b + (x * (price - y) < fixed ? p * r : 0), 0), 0);
  const [most, least] = [u.at(-1)?.[0] ?? NaN, u[0]?.[0] ?? NaN];
  const box = s.checkpoints.find((k) => k.id === 'gap');
  return box?.label.startsWith(ev > rent ? 'Expected gain' : 'Expected shortfall') === true && agrees(s, { best: most * (price - (c[0]?.[0] ?? NaN)) - fixed, worst: fixed - least * (price - (c[1]?.[0] ?? NaN)), ev, gap: Math.abs(ev - rent), loss: 100 * loss });
}

export const twoUnit = unitOf(2, 'Sales and cost both uncertain', 'All paths with their probabilities, expected profit, chance of a loss, and advice', { build: buildTwo, verify: verifyTwo });

// ---------------------------------------------------------------- d3: large now, or small and extend later

const BUILD = [
  { who: 'Nandini Cold Stores', thing: 'cold store', unit: 'a new market town' },
  { who: 'Revathi Diagnostics', thing: 'laboratory', unit: 'a growing suburb' },
  { who: 'Bharani Logistics', thing: 'warehouse', unit: 'a new port road' },
  { who: 'Chitra Convention Halls', thing: 'marriage hall', unit: 'a temple town' },
  { who: 'Sugam Bus Services', thing: 'bus depot', unit: 'a new district' },
  { who: 'Ashwini Hostels', thing: 'hostel', unit: 'a college town' },
] as const;

function buildLater(rng: Rng): DeskSheet | null {
  const s = rng.pick(BUILD);
  const draw = () => {
    const p = rng.pick([0.4, 0.5, 0.6, 0.7]);
    const [cl, cs, ce] = [lakh(rng, 40, 70, 5), lakh(rng, 16, 30, 2), lakh(rng, 14, 30, 2)];
    const large = [cl + lakh(rng, 25, 60, 5), cl - lakh(rng, 5, 25, 5)] as const;
    const small = { extended: cs + ce + lakh(rng, 10, 40, 2), high: cs + lakh(rng, 6, 20, 2), low: cs + lakh(rng, 2, 6, 1) };
    const later = Math.max(small.extended - ce, small.high);
    const [vl, vs] = [tidy(p * large[0] + (1 - p) * large[1] - cl), tidy(p * later + (1 - p) * small.low - cs)];
    return { p, cl, cs, ce, large, small, later, vl, vs };
  };
  const ok = (d: ReturnType<typeof draw>) => {
    const { small, ce, later, vl, vs, cl, cs, large } = d;
    if (small.extended - ce < small.high + 2 * LAKH || large[0] - cl <= later - cs || small.low - cs <= large[1] - cl || !clean(vl, vs, Math.abs(vl - vs)) || Math.abs(vl - vs) < LAKH / 2) return false;
    const t = 100 * evenProbability([large[0] - cl, large[1] - cl], [later - cs, small.low - cs]);
    return Math.abs(t - Math.round(t)) < 1e-6 && t > 10 && t < 95;
  };
  const wantLarge = rng.bool();
  const d = Array.from({ length: 400 }, draw).find((x) => x.vl > x.vs === wantLarge && ok(x));
  if (!d) return null;
  const { p, cl, cs, ce, large, small, later, vl, vs } = d;
  const [up, down] = [large[0] - cl - (later - cs), small.low - cs - (large[1] - cl)];
  const turn = Math.round((100 * down) / (up + down));
  return {
    prompt: {
      text: `${s.who} wants to build a ${s.thing} in ${s.unit}. It can build a large one now for ${inr(cl)}, or a small one for ${inr(cs)}. After the first year it will be known whether demand is high or low, and it stays so. If demand is high, the small ${s.thing} can then be extended for ${inr(ce)} or left as it is. High demand has a probability of ${prob(p)}.\n\n(a) Sketch the decision tree, and find what the firm should do at the later decision point.\n(b) Find the expected value of both ways of building, and advise the firm.\n(c) At what probability of high demand would both ways be equally good? What does this tell the firm?`,
      tables: [{ head: ['Total receipts over the years', 'High demand', 'Low demand'], rows: [[`Large ${s.thing}`, inr(large[0]), inr(large[1])], ['Small, extended after a year', inr(small.extended), '—'], ['Small, not extended', inr(small.high), inr(small.low)]] }],
    },
    conventions: [TIME, 'Receipts are before the cost of building and extending.', 'After low demand the small building is not extended.'],
    checkpoints: [
      rupeeCheck('later', 'Value at the later decision point', later, 'Pay for the extension before you compare it with leaving the building as it is.'),
      rupeeCheck('small', 'Expected value of building small', vs, 'Weigh the later value and low demand, then take off the cost of the small building.', (own) => p * (own.later ?? 0) + (1 - p) * small.low - cs),
      rupeeCheck('large', 'Expected value of building large', vl, 'Weigh the two receipts, then take off the cost.'),
      rupeeCheck('gap', `Advantage of building ${wantLarge ? 'large' : 'small'}`, Math.abs(vl - vs), 'The difference of the two expected values.', (own) => (wantLarge ? 1 : -1) * ((own.large ?? 0) - (own.small ?? 0))),
      percentCheck('turn', 'Probability at which both are equal', turn, 'How much better is the large building in the good case, and how much worse in the bad one?'),
    ],
    answer: [
      {
        text: '**(a) Decision tree and later decision**',
        tables: [{
          caption: 'The tree, branch by branch (₹)',
          head: ['From', 'Branch', 'Probability', 'Leads to'],
          rows: [
            ['Square 1', `Large, cost ${num(cl)}`, '—', 'Circle A'],
            ['Square 1', `Small, cost ${num(cs)}`, '—', 'Circle B'],
            ['Circle A', 'High demand', prob(p), num(large[0])],
            ['Circle A', 'Low demand', prob(1 - p), num(large[1])],
            ['Circle B', 'High demand', prob(p), 'Square 2'],
            ['Circle B', 'Low demand', prob(1 - p), num(small.low)],
            ['Square 2', `Extend, cost ${num(ce)}`, '—', num(small.extended)],
            ['Square 2', 'Leave as it is', '—', num(small.high)],
          ],
        }],
      },
      { text: `**Square 2:** extending leaves ${num(small.extended)} − ${num(ce)} = ${inr(later)}, against ${inr(small.high)} if nothing is done. So the firm should **extend** when demand is high. The square is worth ${inr(later)}.` },
      {
        text: '**(b) Expected values and advice**',
        tables: [{
          caption: 'Expected values (₹)',
          head: ['Way of building', 'Receipts, weighed', 'Less cost', 'Expected value'],
          rows: [
            ['Large now', `${prob(p)} × ${num(large[0])} + ${prob(1 - p)} × ${num(large[1])} = ${num(vl + cl)}`, num(cl), `**${num(vl)}**`],
            ['Small first', `${prob(p)} × ${num(later)} + ${prob(1 - p)} × ${num(small.low)} = ${num(vs + cs)}`, num(cs), `**${num(vs)}**`],
          ],
        }],
      },
      {
        text: wantLarge
          ? `**Advice:** build the **large** ${s.thing} now. Its expected value is higher by ${inr(vl - vs)}.`
          : `**Advice:** build the **small** ${s.thing}, and extend it after a year if demand is high. This plan is better by ${inr(vs - vl)}.`,
      },
      {
        text: [
          '**(c) Where the choice turns**',
          `- High demand: large leaves ${cash(large[0] - cl)}, small ${cash(later - cs)}. Large is better by ${inr(up)}.`,
          `- Low demand: large leaves ${cash(large[1] - cl)}, small ${cash(small.low - cs)}. Large is worse by ${inr(down)}.`,
          `- Equal when p × ${num(up)} = (1 − p) × ${num(down)}, so p = ${num(down)} ÷ ${num(up + down)} = **${turn}%**.`,
          `Above ${turn}% the large building is better, below it the small one. The estimate is ${tidy(p * 100)}%, which is ${Math.abs(tidy(p * 100) - turn)} points away. ${Math.abs(p * 100 - turn) <= 8 ? 'That is close, so the firm should check its estimate before it builds.' : 'A small error in the estimate would not change the advice.'}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Tree with the second decision point after high demand only, and all figures on the branches'),
      step(1, `Later decision: extend, worth ${inr(later)}`),
      step(1, `Building large: ${inr(vl)}`),
      step(1, `Building small: ${inr(vs)}`),
      step(1, `Advice: build ${wantLarge ? 'large now' : 'small and extend if demand is high'}, better by ${inr(Math.abs(vl - vs))}`),
      step(1, `Equal at a probability of ${turn}%`),
      step(1, 'Compares this with the estimate and says how safe the advice is'),
    ],
    watch: [
      'Settle the later decision first. Only its better branch goes into the expected value of building small.',
      'The extension is paid for only when demand is high. Do not take its cost off for low demand.',
      'For part (c), use what is left after all costs, not the receipts.',
    ],
  };
}

function verifyLater(s: DeskSheet): boolean {
  const [cl, cs, ce, p] = [grab(s, /now for ₹ ([\d,]+)/), grab(s, /small one for ₹ ([\d,]+)/), grab(s, /extended for ₹ ([\d,]+)/), grab(s, /probability of (0\.\d+)/)];
  const big = s.prompt.tables?.[0]?.rows[0]?.[0] ?? '';
  const [h1, l1, h2, h3, l3] = [figure(s, big), figure(s, big, 2), figure(s, 'Small, extended after a year'), figure(s, 'Small, not extended'), figure(s, 'Small, not extended', 2)];
  const later = Math.max(h2 - ce, h3);
  // Path by path, each after its own costs.
  const large = p * (h1 - cl) + (1 - p) * (l1 - cl);
  const small = p * (later - cs) + (1 - p) * (l3 - cs);
  // The lead of the large building is a straight line in p.
  const lead = (x: number) => x * (h1 - cl - later + cs) + (1 - x) * (l1 - cl - l3 + cs);
  const turn = (100 * -lead(0)) / (lead(1) - lead(0));
  const advice = s.answer.find((a) => a.text.startsWith('**Advice'))?.text ?? '';
  return printed(s, 'Small, extended after a year', 2).length === 0 && h2 - ce > h3 && advice.includes('**large**') === large > small && agrees(s, { later, small, large, gap: Math.abs(large - small), turn });
}

export const laterUnit = unitOf(3, 'Build large now, or small and extend later', 'A later decision, two expected values, and the probability at which the choice turns', { build: buildLater, verify: verifyLater });
