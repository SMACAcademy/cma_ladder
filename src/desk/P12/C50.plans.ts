/** C50.d2 and C50.d3: four plans with a weight for hope, and three ways of making whose costs depend on an unknown output. */
import { best, costs, greatestRegret, hurwicz, regrets, winner, worst } from '@/engine/costing/decisions';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, percentCheck as percentBox, rupeeCheck } from '../P08/C22.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C50');
const percentCheck = (...args: Parameters<typeof percentBox>) => ({ ...percentBox(...args), tolerance: args[4] ? 0.05 : 0 });
const read = (x: string | undefined) => { const t = x ?? ''; return t.startsWith('(') ? -Number(t.replace(/[(),]/g, '')) : t === 'Nil' ? 0 : Number(t.replace(/,/g, '')); };
const show = (x: number) => (x < 0 ? `(${num(-x)})` : x === 0 ? 'Nil' : num(x));
const term = (x: number) => (x < 0 ? `(−${num(-x)})` : x === 0 ? '0' : num(x));

// ---------------------------------------------------------------- d2: four plans

interface Scene { who: string; what: string; plans: readonly [string, string, string, string]; events: readonly [string, string, string, string] }
const SCENES: readonly Scene[] = [
  { who: 'A boat operator on the backwaters', what: 'can buy only one kind of boat for the coming season', plans: ['Houseboat', 'Rowing fleet', 'Motor launch', 'Glass boat'], events: ['Very few guests', 'Few guests', 'Usual guests', 'Many guests'] },
  { who: 'A maker of school furniture', what: 'must choose one way to enter a neighbouring country', plans: ['Own factory', 'Local agent', 'Joint venture', 'Direct export'], events: ['Very weak demand', 'Weak demand', 'Fair demand', 'Strong demand'] },
  { who: 'A film society', what: 'has one weekend in the town hall and must fix the programme now', plans: ['Film festival', 'Quiz contest', 'Music evening', 'Book fair'], events: ['Hall a quarter full', 'Hall half full', 'Hall mostly full', 'Hall sold out'] },
  { who: 'A software house', what: 'has staff for only one new product', plans: ['Clinic system', 'Library system', 'Farm system', 'Hotel system'], events: ['Poor market', 'Modest market', 'Good market', 'Very good market'] },
  { who: 'A nursery garden near Pune', what: 'must fill its only glass house before the season begins', plans: ['Orchid growing', 'Herb growing', 'Rose growing', 'Tomato growing'], events: ['Very low prices', 'Low prices', 'Fair prices', 'High prices'] },
];

/** Worst and best payoffs (₹ thousand) of the bold and of the safe plan, for which both are equal at a whole percentage. */
const span = (a: number, b: number) => Array.from({ length: (b - a) / 5 + 1 }, (_, i) => a + 5 * i);
const ENDS = span(-50, -20).flatMap((bl) => span(130, 180).flatMap((bh) => span(20, 35).flatMap((sl) => span(50, 65).map((sh) => ({ bl, bh, sl, sh, equal: (100 * (sl - bl)) / (sl - bl + bh - sh) })))))
  .filter((e) => Number.isInteger(e.equal) && e.equal !== 50);

function buildPlans(rng: Rng): DeskSheet | null {
  const x = rng.pick(SCENES);
  const k = (a: number, b: number) => rng.step(a, b, 5) * 1000;
  const e = rng.pick(ENDS);
  const bold = [e.bl * 1000, k(0, 25), k(50, 80), e.bh * 1000];
  const safe = [e.sl * 1000, k(35, 45), k(45, 50), e.sh * 1000];
  const middle = [k(-10, 15), k(30, 50), k(55, 75), k(80, 110)];
  const weak = middle.map((v) => v - rng.pick([0, 5, 10, 15]) * 1000);
  if (weak.every((v, i) => v === middle[i]) || weak.filter((v, i) => v === middle[i]).length > 2) return null;
  const order = rng.shuffle([0, 1, 2, 3]);
  const kinds = [bold, safe, middle, weak];
  const t = order.map((i) => kinds[i]!);
  const name = (i: number) => x.plans[order.indexOf(i)]!;
  // Only the middle plan may beat the weak one, so that one plan alone can be struck out.
  const beaten = (a: readonly number[], b: readonly number[]) => a.every((v, i) => v <= b[i]!) && a.some((v, i) => v < b[i]!);
  const pairs = kinds.flatMap((a, i) => kinds.flatMap((b, j) => (i !== j && beaten(a, b) ? [[i, j]] : [])));
  if (pairs.length !== 1) return null;
  const hope = rng.pick([30, 40, 50, 60].filter((h) => Math.abs(h - e.equal) >= 5));
  const scores = hurwicz(kinds, hope / 100).map((v) => Math.round(v * 100) / 100);
  const pick = winner(scores);
  if (pick < 0 || pick === 3 || !clean(scores[pick]!)) return null;
  const low = safe[0]! - bold[0]!;
  const high = bold[3]! - safe[3]!;
  const equal = (100 * low) / (low + high);
  if (!clean(equal)) return null;
  return {
    prompt: {
      text: `${x.who} ${x.what}. The table shows the yearly profit or (loss) of each plan. Nobody can say how likely the four events are.\n\n(a) One plan can be struck out before any rule is used. Which one, and why?\n(b) Which of the other plans is chosen by the maximin rule, by the maximax rule, and by the Hurwicz rule with a coefficient of optimism of ${hope}%?\n(c) At which coefficient of optimism are ${name(0)} and ${name(1)} equally good? What does the answer mean?\n(d) A loss would close the business. Which rule fits, and why?`,
      tables: [{ caption: 'Yearly profit or (loss) (₹)', head: ['Plan', ...x.events], rows: t.map((r, i) => [x.plans[i]!, ...r.map(show)]) }],
    },
    conventions: ['The coefficient of optimism is the weight of the best payoff of a plan. The rest is the weight of its worst.'],
    checkpoints: [
      rupeeCheck('floor', 'Highest of the worst payoffs', safe[0]!, 'Find the lowest payoff of each plan first.'),
      rupeeCheck('hope', 'Highest weighed result (Hurwicz)', scores[pick]!, `${hope}% of the best payoff and ${100 - hope}% of the worst.`),
      rupeeCheck('low', `Worst case: ${name(1)} better than ${name(0)} by`, low, 'Compare the two lowest payoffs. A loss lies below nil.', (own) => (own.floor ?? 0) - bold[0]!),
      rupeeCheck('high', `Best case: ${name(0)} better than ${name(1)} by`, high, 'Compare the two highest payoffs.'),
      percentCheck('equal', 'Coefficient at which both are equal', equal, 'Worst-case gap ÷ the sum of both gaps.', (own) => (100 * (own.low ?? 0)) / ((own.low ?? 0) + (own.high ?? 0))),
    ],
    answer: [
      { text: `**(a) Plan to strike out**\n**${name(3)}**. In no event does it bring more than ${name(2)}, and in at least one it brings less. Whatever happens, ${name(2)} is as good or better, so ${name(3)} is dominated.` },
      {
        text: `**(b) Three rules**\n- **Maximin:** highest of the worst payoffs, ${num(safe[0]!)}: **${name(1)}**.\n- **Maximax:** highest of the best payoffs, ${num(bold[3]!)}: **${name(0)}**.\n- **Hurwicz:** highest weighed result, ${num(scores[pick]!)}: **${name(pick)}**.`,
        tables: [{ caption: 'Worst, best and weighed payoffs (₹)', head: ['Plan', 'Worst', 'Best', `${hope}% of best + ${100 - hope}% of worst`], rows: [0, 1, 2].map((i) => [name(i), show(kinds[i]![0]!), show(kinds[i]![3]!), show(scores[i]!)]) }],
      },
      {
        text: [
          '**(c) Coefficient at which both plans are equal**',
          `- In the worst case ${name(1)} is better by ${num(safe[0]!)} − ${term(bold[0]!)} = ${num(low)}.`,
          `- In the best case ${name(0)} is better by ${num(bold[3]!)} − ${num(safe[3]!)} = ${num(high)}.`,
          `- Both are equal when a × ${num(high)} = (1 − a) × ${num(low)}, so a = ${num(low)} ÷ ${num(low + high)} = **${equal}%**.`,
          `Someone who gives the best case more weight than ${equal}% prefers ${name(0)}. With less, ${name(1)} is preferred.`,
        ].join('\n'),
      },
      { text: `**(d) If a loss would close the business**\nThe maximin rule fits, as it compares the worst cases. ${name(1)} never brings less than ${inr(safe[0]!)}, while ${name(0)} may lose ${inr(-bold[0]!)}.` },
    ],
    guide: [
      step(1, `Strikes out ${name(3)}, as ${name(2)} is never worse and at least once better`),
      step(1, `Maximin: ${name(1)}, with ${inr(safe[0]!)}`),
      step(1, `Maximax: ${name(0)}, with ${inr(bold[3]!)}`),
      step(1, `Hurwicz: ${name(pick)}, with ${inr(scores[pick]!)}`),
      step(1, `Coefficient of ${equal}%`),
      step(1, 'Says which plan is better above this coefficient and which below it'),
      step(1, `Maximin for a firm that cannot bear a loss, with the worst payoffs as the reason`),
    ],
    watch: [
      'Figures in brackets are losses. Subtracting a loss adds it.',
      'Hurwicz uses only the best and the worst payoff of a plan, not the two between.',
      'A plan is dominated only if **one** other plan is at least as good in every event. Two others that share the work do not count.',
    ],
  };
}

function verifyPlans(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0]!, v: r.slice(1).map(read).sort((a, b) => a - b) }));
  const [, one, two] = /optimism are (.+?) and (.+?) equally good/.exec(s.prompt.text) ?? [];
  const [a, b] = [one, two].map((n) => rows.find((r) => r.name === n)?.v);
  if (!a || !b) return false;
  const w = grab(s, /optimism of (\d+)%/);
  const [low, high] = [b[0]! - a[0]!, a[3]! - b[3]!];
  return agrees(s, {
    floor: Math.max(...rows.map((r) => r.v[0]!)), hope: Math.max(...rows.map((r) => (w * r.v[3]! + (100 - w) * r.v[0]!) / 100)), low, high, equal: 100 / (1 + high / low),
  });
}

export const plansUnit = unitOf(2, 'Four plans and a weight for hope', 'Strike out a plan, use three rules, and find where the choice turns', { build: buildPlans, verify: verifyPlans });

// ---------------------------------------------------------------- d3: three ways of making

const THINGS = [['ceiling fans', 'fan'], ['water filters', 'filter'], ['bicycle lamps', 'lamp'], ['steel lockers', 'locker'], ['desk clocks', 'clock'], ['garden pumps', 'pump']] as const;
const WAYS = ['Hand assembly', 'Semi-automatic line', 'Automatic line'] as const;

function buildWays(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [many, one] = rng.pick(THINGS);
  const unit = rng.pick([1000, 2000]);
  const [x1, x2, x3] = rng.pick([[2, 6, 10], [4, 8, 14], [3, 7, 12], [4, 10, 16]] as const).map((v) => v * unit) as [number, number, number];
  const v3 = rng.step(60, 120, 10);
  const v2 = v3 + rng.pick([20, 30, 40]);
  const v1 = v2 + rng.pick([30, 40, 50]);
  // Each pair of ways costs the same half way between two outputs, moved a little.
  const [c12, c23] = [(x1 + x2) / 2 + rng.pick([-500, 0, 500]), (x2 + x3) / 2 + rng.pick([-500, 0, 500])];
  const f1 = rng.step(40_000, 1_20_000, 20_000);
  const f2 = f1 + (v1 - v2) * c12;
  const f3 = f2 + (v2 - v3) * c23;
  const [F, V, X] = [[f1, f2, f3], [v1, v2, v3], [x1, x2, x3]];
  const c = F.map((f, i) => X.map((x) => f + V[i]! * x));
  const p = costs(c);
  const miss = greatestRegret(p);
  const r = regrets(p);
  if (winner(worst(p)) !== 2 || winner(best(p)) !== 0 || winner(miss.map((m) => -m)) !== 1 || !clean(...F, ...c.flat())) return null;
  const extra = c[2]![1]! - c[1]![1]!;
  if (c[1]![1]! >= c[0]![1]! || extra < 5000) return null;
  const heads = X.map((x) => `${num(x)} ${many}`);
  return {
    prompt: {
      text: `${firm} will make ${many} for a new customer. The customer will take ${num(x1)}, ${num(x2)} or ${num(x3)} ${many} next year, but cannot yet say which. The price is fixed, so only the cost of making them is open. The way of making them has to be chosen now.\n\n(a) Draw up the table of total costs.\n(b) Which way will a careful person choose, and which a person who always hopes for the best?\n(c) Which way does the minimax regret rule give?\n(d) The customer now signs for exactly ${num(x2)} ${many}. Which way should be used, and how much more would the careful choice of (b) have cost?`,
      tables: [{ head: ['Way of making', 'Fixed cost of the year (₹)', `Variable cost for each ${one} (₹)`], rows: WAYS.map((w, i) => [w, num(F[i]!), num(V[i]!)]) }],
    },
    conventions: ['No probabilities can be given for the three quantities. Only the number ordered is made.'],
    checkpoints: [
      rupeeCheck('least', 'Lowest cost of the whole table', c[0]![0]!, `Look at the smallest quantity. Fixed cost + quantity × variable cost.`),
      rupeeCheck('cap', 'Smallest of the highest costs', c[2]![2]!, 'The highest cost of each way comes with the largest quantity.'),
      rupeeCheck('miss', 'Smallest of the greatest regrets', miss[1]!, 'With costs, regret = cost − lowest cost of the column.', (own) => Math.max(c[1]![0]! - (own.least ?? 0), c[1]![2]! - (own.cap ?? 0)), 2),
      rupeeCheck('sure', `Lowest cost for ${num(x2)} ${many}`, c[1]![1]!, 'Compare the three costs in the middle column.'),
      rupeeCheck('extra', 'Extra cost of the careful choice', extra, `Its cost for ${num(x2)} ${many} less the lowest cost.`, (own) => c[2]![1]! - (own.sure ?? 0), 2),
    ],
    answer: [
      {
        text: `**(a) Total costs**\nExample: ${WAYS[0]}, ${num(x1)} ${many}: ${num(f1)} + ${num(x1)} × ${num(v1)} = ${num(c[0]![0]!)}.`,
        tables: [{ caption: 'Total cost of the year (₹)', head: ['Way of making', ...heads], rows: WAYS.map((w, i) => [w, ...c[i]!.map(num)]) }],
      },
      {
        text: [
          '**(b) The careful and the hopeful choice**',
          `- **Careful (minimax):** the highest costs are ${c.map((row) => num(row[2]!)).join(', ')}. The smallest of them is ${num(c[2]![2]!)}: **${WAYS[2]}**.`,
          `- **Hopeful (minimin):** the lowest costs are ${c.map((row) => num(row[0]!)).join(', ')}. The smallest of them is ${num(c[0]![0]!)}: **${WAYS[0]}**.`,
        ].join('\n'),
      },
      {
        text: `**(c) Minimax regret**\nRegret is the cost less the lowest cost of the same column. The smallest of the greatest regrets is ${num(miss[1]!)}: **${WAYS[1]}**.`,
        tables: [{ caption: 'Regrets (₹)', head: ['Way of making', ...heads, 'Greatest regret'], rows: WAYS.map((w, i) => [w, ...r[i]!.map(show), num(miss[i]!)]) }],
      },
      { text: `**(d) A signed order**\nNow the decision is made under certainty, and only the middle column counts. The **${WAYS[1]}** costs least, ${inr(c[1]![1]!)}. The ${WAYS[2]!.toLowerCase()} would cost ${num(c[2]![1]!)} − ${num(c[1]![1]!)} = ${inr(extra)} more.` },
    ],
    guide: [
      step(1, 'Method: fixed cost + quantity × variable cost'),
      step(1, 'All nine total costs'),
      step(1, `Careful choice: ${WAYS[2]}, never more than ${inr(c[2]![2]!)}`),
      step(1, `Hopeful choice: ${WAYS[0]}, with ${inr(c[0]![0]!)} at best`),
      step(1, 'Table of regrets, each cost against the lowest of its column'),
      step(1, `Minimax regret: ${WAYS[1]}, with ${inr(miss[1]!)}`),
      step(1, `Under certainty: ${WAYS[1]}, ${inr(extra)} cheaper than the careful choice`),
    ],
    watch: [
      'These are **costs**. The worst case is the highest figure, and the best choice of a column is the lowest.',
      'Do not divide the fixed cost by the quantity. Compare totals.',
      'A signed order ends the uncertainty. No rule for uncertainty is needed any more.',
    ],
  };
}

function verifyWays(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(read));
  const X = (/will take ([\d,]+), ([\d,]+) or ([\d,]+) /.exec(s.prompt.text) ?? []).slice(1).map(read);
  const c = rows.map(([f, v]) => X.map((x) => f! + x * v!));
  const low = X.map((_, j) => Math.min(...c.map((r) => r[j]!)));
  const careful = [...c].sort((a, b) => Math.max(...a) - Math.max(...b))[0]!;
  return agrees(s, {
    least: Math.min(...c.flat()), cap: Math.max(...careful), miss: Math.min(...c.map((r) => Math.max(...r.map((v, j) => v - low[j]!)))), sure: low[1]!, extra: careful[1]! - low[1]!,
  });
}

export const waysUnit = unitOf(3, 'Three ways of making, output unknown', 'A table of costs, the careful and the hopeful choice, regret, and what a signed order changes', { build: buildWays, verify: verifyWays });
