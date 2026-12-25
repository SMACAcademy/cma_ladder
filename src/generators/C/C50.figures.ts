/**
 * C50 figure and choice templates: decisions under certainty (c1), building payoffs (c2), maximin, maximax and their
 * mirror for costs (c3), Laplace and Hurwicz (c4), regret (c5) and rules side by side (c6). Each `check` works the
 * answer again from the printed table.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { CommonError } from '@/content/types';
import { averages, best, costs, greatestRegret, hurwicz, lowest, regrets, stockPayoff, winner, worst } from '@/engine/costing/decisions';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COST_SETTINGS, SETTINGS, drawCosts, drawPayoffs, grid, payoffTable, show, thousand } from './C50.shared';
import { RUPEES, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, rupees, val, type OptionFormat } from './costing.shared';
import { twoMarks } from './C22.shared';

const PROFITS = 'Expected yearly profit (₹ thousand)';
const COSTS = 'Yearly cost (₹ thousand)';
const LOSS_NOTE = 'A minus sign means a loss.';
const NO_CHANCES = 'Nobody can say how likely each event is.';
const WEIGHT: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Weights are rounded to two decimal places.' };

const listed = (xs: readonly number[]) => xs.map(show).join(', ');
const signed = (x: number) => (x < 0 ? `−${rupees(-x)}` : rupees(x));
const r2 = (x: number) => Math.round(x * 100) / 100;
type Slip = CommonError<string>;
/** Wrong acts with the reason why each looks right; the first rule that fits an act names its mistake. */
const slips = (acts: readonly string[], right: number, reasons: readonly { at: number; mistake: string; why: string; key?: true }[], plain: (i: number) => { mistake: string; why: string }): Slip[] =>
  acts.flatMap((name, i): Slip[] => {
    if (i === right) return [];
    const x = reasons.find((r) => r.at === i);
    const p = x ?? plain(i);
    return [err(name, p.mistake, p.why, x?.key)];
  });

// ---------------------------------------------------------------- c1: certainty

const certainty = computedTextTemplate({
  id: 'C50.cheapest-way-at-a-known-output',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const units = rng.step(4000, 12_000, 1000);
    const ways = [
      { name: 'Hand tools', f: rng.step(20_000, 60_000, 10_000), v: rng.int(34, 40) },
      { name: 'Semi-automatic machine', f: rng.step(80_000, 1_40_000, 10_000), v: rng.int(22, 28) },
      { name: 'Automatic machine', f: rng.step(1_80_000, 2_60_000, 10_000), v: rng.int(10, 15) },
      { name: 'Outside supplier', f: 0, v: rng.int(38, 46) },
    ].map((w) => ({ ...w, total: w.f + w.v * units }));
    const right = lowest(ways.map((w) => w.total));
    if (right === -1 || right === 3) return null;
    const totals = ways.map((w) => w.total);
    const second = Math.min(...totals.filter((_, i) => i !== right));
    if (second < (totals[right] as number) * 1.03) return null;
    const leastFixed = 3;
    const leastVariable = lowest(ways.map((w) => w.v));
    const firm = pickFirm(rng);
    return {
      text: `${firm} has a firm order for exactly ${count(units)} brackets, so the outcome of each way of making them is known. Which way costs least?`,
      tables: [table(['Way', 'Fixed cost of the order', 'Variable cost for each bracket'], ways.map((w) => [w.name, w.f === 0 ? 'Nil' : rupees(w.f), rupees(w.v)]))],
      hints: ['With certainty there is one outcome for each choice. Work out all four.'],
      working: ways.map((w) => ({ title: w.name, text: `${w.f === 0 ? '' : `${rupees(w.f)} + `}${count(units)} × ${rupees(w.v)} = ${rupees(w.total)}` })),
      explanation: `The output is known, so no rule for uncertainty is needed. The lowest total, ${rupees(totals[right] as number)}, decides.`,
      correct: ways[right]!.name,
      errors: slips(ways.map((w) => w.name), right, [
        { at: leastFixed, mistake: 'Chose the way without fixed cost.', why: `At ${count(units)} brackets its variable cost adds up to ${rupees(ways[3]!.total)}.`, key: true },
        { at: leastVariable, mistake: 'Chose the lowest variable cost.', why: `Its fixed cost is too high for ${count(units)} brackets. The total is ${rupees(totals[leastVariable] as number)}.` },
      ], (i) => ({ mistake: 'Did not work out every total.', why: `It costs ${rupees(totals[i] as number)}.` })),
    };
  },
  check(q) {
    const units = grab(q, /exactly ([\d,]+) brackets/);
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [r[0] as string, (r[1] === 'Nil' ? 0 : val(q, r[0] as string, 1)) + units * val(q, r[0] as string, 2)] as const);
    return rows.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
  },
});

// ---------------------------------------------------------------- c2: payoffs

const GOODS = [['cakes', 'cake'], ['garlands', 'garland'], ['fish boxes', 'fish box'], ['newspapers', 'newspaper'], ['bunches of herbs', 'bunch'], ['sandwiches', 'sandwich']] as const;

const cell = figureTemplate({
  id: 'C50.profit-when-stock-meets-demand',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [many, one] = rng.pick(GOODS);
    const cost = rng.step(20, 80, 5);
    const price = cost + rng.step(15, 60, 5);
    const salvage = rng.pick([5, 10, 15]);
    const [demand, extra] = [rng.step(40, 150, 10), rng.step(10, 40, 10)];
    const stock = demand + extra;
    const answer = stockPayoff({ price, cost, salvage, stock, demand });
    if (salvage >= cost || answer < 200) return null;
    return {
      text: `A shop buys ${many} each morning at ${rupees(cost)} and sells them at ${rupees(price)}. Whatever is left in the evening goes for ${rupees(salvage)} each. What is the profit of a day on which ${stock} were bought and ${demand} were asked for?`,
      hints: ['How many can be sold at the full price?', 'All that were bought have to be paid for.'],
      working: [
        { title: 'Sold', text: `${demand} × ${rupees(price)} = ${rupees(demand * price)}` },
        { title: 'Left over', text: `${extra} × ${rupees(salvage)} = ${rupees(extra * salvage)}` },
        { title: 'Bought', text: `${stock} × ${rupees(cost)} = ${rupees(stock * cost)}` },
        { title: 'Profit', text: `${rupees(demand * price)} + ${rupees(extra * salvage)} − ${rupees(stock * cost)} = ${rupees(answer)}` },
      ],
      explanation: `Each ${one} sold earns ${rupees(price - cost)}, and each one left over loses ${rupees(cost - salvage)}. That gives ${rupees(answer)}.`,
      answer,
      errors: [
        err(demand * (price - cost), 'Forgot the loss on what was left.', `Each of the ${extra} left over costs ${rupees(cost)} and brings only ${rupees(salvage)}.`, true),
        err(stock * (price - cost), 'Counted all that were bought as sold.', `Only ${demand} were asked for.`),
        err(demand * price - stock * cost, 'Left out the evening price.', `The ${extra} left over still bring ${rupees(salvage)} each.`),
        err(demand * (price - cost) + extra * salvage, 'Counted the evening price as pure gain.', 'What was left over had to be bought as well.'),
        err(demand * (price - cost) + extra * (cost - salvage), 'Added the loss on what was left.', 'It lowers the profit.'),
      ],
    };
  },
  check(q) {
    const [c, p, s] = [grab(q, /at ₹ (\d+) and/), grab(q, /them at ₹ (\d+)\./), grab(q, /for ₹ (\d+) each/)];
    const [bought, asked] = [grab(q, /which (\d+) were bought/), grab(q, /and (\d+) were asked/)];
    return asked * (p - c) - (bought - asked) * (c - s);
  },
});

const stockRule = computedTextTemplate({
  id: 'C50.stock-to-buy-by-a-cautious-rule',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const [many] = rng.pick(GOODS);
    const levels = rng.pick([[20, 30, 40, 50], [40, 60, 80, 100], [50, 75, 100, 125], [100, 120, 140, 160]] as const);
    const cost = rng.step(20, 60, 5);
    const price = cost + rng.step(10, 80, 5);
    const t = levels.map((stock) => levels.map((demand) => stockPayoff({ price, cost, stock, demand })));
    const rule = rng.pick(['regret', 'maximin'] as const);
    const g = greatestRegret(t);
    const right = rule === 'regret' ? lowest(g) : winner(worst(t));
    const other = rule === 'regret' ? winner(worst(t)) : lowest(g);
    if (right === -1 || other === -1 || right === other) return null;
    const names = levels.map((x) => `${x} ${many}`);
    const [gain, loss] = [price - cost, cost];
    return {
      text: `A stall buys ${many} at ${rupees(cost)} before the market opens and sells them at ${rupees(price)}. What is not sold is worthless. Demand may be ${levels[0]}, ${levels[1]}, ${levels[2]} or ${levels[3]}, and nobody knows how likely each is. How many should be bought ${rule === 'regret' ? 'to keep the greatest possible regret as small as possible' : 'by the maximin rule'}?`,
      conventions: ['Regret is the profit missed against the best stock for the demand that came. A customer who finds nothing causes no further loss.'],
      hints: [`One missed sale costs a profit of ${rupees(gain)}. One left over costs ${rupees(loss)}.`, rule === 'regret' ? 'For each stock, compare the regret at the highest demand with the regret at the lowest.' : 'For each stock, the worst case is the lowest demand.'],
      working: levels.map((x, i) => ({
        title: `Buy ${x}`,
        text: rule === 'regret'
          ? `Too little by up to ${levels[3] - x}: ${rupees((levels[3] - x) * gain)}; too much by up to ${x - levels[0]}: ${rupees((x - levels[0]) * loss)}; greatest regret ${rupees(g[i] as number)}`
          : `At a demand of ${levels[0]}: ${levels[0]} × ${rupees(price)} − ${x} × ${rupees(cost)} = ${signed(t[i]![0] as number)}`,
      })),
      explanation: rule === 'regret'
        ? `${names[right]} give the smallest greatest regret, ${rupees(g[right] as number)}.`
        : `The worst day has a demand of ${levels[0]}. Every one bought beyond that is lost on such a day, so maximin always buys the lowest number.`,
      correct: names[right]!,
      errors: slips(names, right, [
        { at: other, mistake: rule === 'regret' ? 'Used the maximin rule.' : 'Used the regret rule.', why: rule === 'regret' ? `With so few, a day of high demand leaves a regret of ${rupees(g[other] as number)}.` : `On a day of demand ${levels[0]} this stock brings less than ${names[right]} would.`, key: true },
        { at: 3, mistake: 'Stocked for the highest demand.', why: `If only ${levels[0]} are asked for, ${levels[3] - levels[0]} are thrown away.` },
      ], (i) => ({ mistake: rule === 'regret' ? 'Did not compare all greatest regrets.' : 'Looked for a middle way.', why: rule === 'regret' ? `Its greatest regret is ${rupees(g[i] as number)}.` : 'Maximin looks only at the worst case of each stock.' })),
    };
  },
  check(q) {
    const [c, p] = [grab(q, /at ₹ (\d+) before/), grab(q, /them at ₹ (\d+)\./)];
    const m = /may be (\d+), (\d+), (\d+) or (\d+)/.exec(q.prompt.text) ?? [];
    const d = m.slice(1).map(Number);
    const many = /buys (.+?) at ₹/.exec(q.prompt.text)?.[1];
    if (/maximin/.test(q.prompt.text)) return `${d[0]} ${many}`;
    const g = d.map((x) => Math.max(((d[3] as number) - x) * (p - c), (x - (d[0] as number)) * c));
    return `${d[g.indexOf(Math.min(...g))]} ${many}`;
  },
});

// ---------------------------------------------------------------- c3

const byWorst = computedTextTemplate({
  id: 'C50.choice-of-a-careful-or-a-bold-person',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const s = rng.pick(SETTINGS);
    const t = drawPayoffs(rng, s.rising);
    const [lo, hi] = [winner(worst(t)), winner(best(t))];
    const careful = rng.next() < 0.5;
    const right = careful ? lo : hi;
    const avg = winner(averages(t));
    if (lo === -1 || hi === -1 || lo === hi || avg === -1) return null;
    const scores = careful ? worst(t) : best(t);
    return {
      text: `${s.who} ${s.must}. ${NO_CHANCES} Which choice does the **${careful ? 'maximin' : 'maximax'}** rule give?`,
      tables: [payoffTable(s, t, PROFITS)],
      conventions: [LOSS_NOTE],
      hints: [careful ? 'Write down the worst payoff of each row.' : 'Write down the best payoff of each row.', 'Then take the highest of these four.'],
      working: [{ title: careful ? 'Worst of each row' : 'Best of each row', text: s.acts.map((a, i) => `${a} ${show(scores[i] as number)}`).join('; ') }, { title: 'Highest of these', text: `${show(scores[right] as number)}: ${s.acts[right]}` }],
      explanation: careful ? `The worst payoffs are compared, and the highest of them is ${thousand(scores[right] as number)}, in the row of ${s.acts[right]}. No other choice promises as much.` : `The best payoff in the whole table, ${thousand(scores[right] as number)}, stands in the row of ${s.acts[right]}.`,
      correct: s.acts[right] as string,
      errors: slips(s.acts, right, [
        { at: careful ? hi : lo, mistake: careful ? 'Used the maximax rule.' : 'Used the maximin rule.', why: careful ? 'It has the best payoff of all, but a careful person looks at the worst.' : 'It has the best of the worst payoffs, but a bold person looks at the best.', key: true },
        { at: avg, mistake: 'Compared the averages.', why: 'That is the Laplace rule.' },
      ], (i) => ({ mistake: `Took a wrong figure from the row of ${s.acts[i]}.`, why: `Its ${careful ? 'worst' : 'best'} payoff is ${show(scores[i] as number)}.` })),
    };
  },
  check(q) {
    const { acts, t } = grid(q);
    const f = /\*\*maximin\*\*/.test(q.prompt.text) ? Math.min : Math.max;
    const v = t.map((r) => f(...r));
    return acts[v.indexOf(Math.max(...v))] as string;
  },
});

const costRule = computedTextTemplate({
  id: 'C50.careful-choice-from-a-table-of-costs',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const s = rng.pick(COST_SETTINGS);
    const t = drawCosts(rng, s.rising);
    const p = costs(t);
    const right = winner(worst(p));
    const wrongWay = winner(worst(t));
    const low = winner(best(p));
    if ([right, wrongWay, low].includes(-1) || new Set([right, wrongWay, low]).size < 3) return null;
    const high = t.map((r) => Math.max(...r));
    return {
      text: `${s.who} ${s.must}. The table shows what each choice would **cost**. Income is the same in all cases. ${NO_CHANCES} Which choice will a careful person make, who wants to be safe against the worst?`,
      tables: [payoffTable(s, t, COSTS)],
      hints: ['With costs, which figure in a row is the worst?', 'Choose the row whose worst cost is lowest.'],
      working: [{ title: 'Highest cost of each row', text: s.acts.map((a, i) => `${a} ${high[i]}`).join('; ') }, { title: 'Lowest of these', text: `${high[right]}: ${s.acts[right]}` }],
      explanation: `For costs the careful rule turns round and is called minimax: take the smallest of the greatest costs. With ${s.acts[right]}, the cost is never above ₹ ${high[right]} thousand.`,
      correct: s.acts[right] as string,
      errors: slips(s.acts, right, [
        { at: wrongWay, mistake: 'Used maximin on costs.', why: 'The largest of the smallest figures is a good sign for profits only. Here it picks a dear choice.', key: true },
        { at: low, mistake: 'Chose the lowest cost in the table.', why: `That is what a bold person does. In another case it costs ₹ ${high[low]} thousand.` },
      ], (i) => ({ mistake: 'Did not compare the greatest costs.', why: `It may cost ₹ ${high[i]} thousand.` })),
    };
  },
  check(q) {
    const { acts, t } = grid(q);
    const v = t.map((r) => [...r].sort((a, b) => b - a)[0] as number);
    return acts[v.indexOf(Math.min(...v))] as string;
  },
});

// ---------------------------------------------------------------- c4

const laplace = computedTextTemplate({
  id: 'C50.choice-when-all-events-count-alike',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const s = rng.pick(SETTINGS);
    const t = drawPayoffs(rng, s.rising);
    const avg = averages(t);
    const [right, hi, lo] = [winner(avg), winner(best(t)), winner(worst(t))];
    if ([right, hi, lo].includes(-1) || right === hi || right === lo || hi === lo) return null;
    const totals = t.map((r) => r.reduce((a, b) => a + b, 0));
    const second = Math.max(...totals.filter((_, i) => i !== right));
    if ((totals[right] as number) - second < 10) return null;
    return {
      text: `${s.who} ${s.must}. There is no reason to think one event more likely than another. Which choice does the **Laplace** rule give?`,
      tables: [payoffTable(s, t, PROFITS)],
      conventions: [LOSS_NOTE],
      hints: ['Laplace treats all events as equally likely.', 'Compare the plain averages of the rows. Comparing the totals gives the same choice.'],
      working: s.acts.map((a, i) => ({ title: a, text: `(${(t[i] as number[]).map((x, j) => (j === 0 ? show(x) : x < 0 ? `− ${-x}` : `+ ${x}`)).join(' ')}) ÷ 3 = ${show(r2(avg[i] as number))}` })),
      explanation: `The highest average, ${thousand(r2(avg[right] as number))}, is that of ${s.acts[right]}.`,
      correct: s.acts[right] as string,
      errors: slips(s.acts, right, [
        { at: hi, mistake: 'Chose the best single payoff.', why: 'That is the maximax rule. Laplace gives every event the same weight.', key: true },
        { at: lo, mistake: 'Chose the best of the worst payoffs.', why: 'That is the maximin rule. Laplace looks at all the payoffs.' },
      ], (i) => ({ mistake: 'Made a slip in the averages.', why: `The average is ${show(r2(avg[i] as number))}.` })),
    };
  },
  check(q) {
    const { acts, t } = grid(q);
    const v = t.map((r) => r.reduce((a, b) => a + b, 0));
    return acts[v.indexOf(Math.max(...v))] as string;
  },
});

const hurwiczPick = computedTextTemplate({
  id: 'C50.choice-with-a-weight-for-hope',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const s = rng.pick(SETTINGS);
    // Laplace always leads to another choice, and in half of the cases maximin and maximax do so too.
    const own = rng.bool();
    const drawn = Array.from({ length: 40 }, () => {
      const t = drawPayoffs(rng, s.rising);
      const a = rng.pick([0.3, 0.4, 0.6, 0.7]);
      const score = hurwicz(t, a).map(r2);
      return { t, a, score, right: winner(score), wrong: winner(hurwicz(t, 1 - a).map(r2)), avg: winner(averages(t)) };
    }).find(({ t, score, right, wrong, avg }) => ![right, wrong, avg].includes(-1) && wrong !== right && avg !== right
      && (score[right] as number) - Math.max(...score.filter((_, i) => i !== right)) >= 1.9
      && !(own && [winner(worst(t)), winner(best(t))].includes(right)));
    if (!drawn) return null;
    const { t, a, score, right, wrong, avg } = drawn;
    return {
      text: `${s.who} ${s.must}. ${NO_CHANCES} Use the **Hurwicz** rule with a coefficient of optimism of ${a}. Which choice does it give?`,
      tables: [payoffTable(s, t, PROFITS)],
      conventions: ['The coefficient of optimism is the weight of the best payoff of a choice. The rest is the weight of its worst.', LOSS_NOTE],
      hints: ['Only two payoffs of each row count.', `Weight ${a} for the best, ${r2(1 - a)} for the worst.`],
      working: s.acts.map((x, i) => ({ title: x, text: `${a} × ${show(best(t)[i] as number)} + ${r2(1 - a)} × ${worst(t)[i]! < 0 ? `(${show(worst(t)[i] as number)})` : show(worst(t)[i] as number)} = ${show(score[i] as number)}` })),
      explanation: `The highest weighed payoff, ${thousand(score[right] as number)}, is that of ${s.acts[right]}. The payoff in the middle of each row plays no part.`,
      correct: s.acts[right] as string,
      errors: slips(s.acts, right, [
        { at: wrong, mistake: `Gave the worst payoff the weight of ${a}.`, why: 'The coefficient of optimism belongs to the best payoff.', key: true },
        { at: avg, mistake: 'Compared the plain averages.', why: 'That is the Laplace rule. Hurwicz looks at best and worst only.' },
      ], (i) => ({ mistake: 'Made a slip in the weighing.', why: `Its weighed payoff is ${show(score[i] as number)}.` })),
    };
  },
  check(q) {
    const { acts, t } = grid(q);
    const a = grab(q, /optimism of ([\d.]+)\. /);
    const v = t.map((r) => a * Math.max(...r) + (1 - a) * Math.min(...r));
    return acts[v.indexOf(Math.max(...v))] as string;
  },
});

const balance = figureTemplate({
  id: 'C50.optimism-at-which-two-choices-are-equal',
  conceptId: 'c4',
  difficulty: 'complex',
  format: WEIGHT,
  build(rng) {
    const s = rng.pick(SETTINGS);
    const [x, y] = rng.shuffle([0, 1, 2, 3]).slice(0, 2).map((i) => s.acts[i] as string) as [string, string];
    const [h1, l1] = [rng.step(90, 160, 10), -rng.step(10, 60, 10)];
    const [h2, l2] = [rng.step(40, 80, 10), rng.step(5, 30, 5)];
    const a = (l2 - l1) / (h1 - l1 - h2 + l2);
    if (!(a > 0.15 && a < 0.85) || !isWhole(a * 100) || Math.abs(a - 0.5) < 0.01) return null;
    const [m1, m2] = [rng.step(20, 60, 10), rng.step(l2 + 5, h2 - 5, 5)];
    const both = Math.abs(l1);
    return {
      text: `${s.who} compares two choices by the Hurwicz rule. At which coefficient of optimism are both equally good?`,
      tables: [{ ...table(['Choice', ...s.events], [[x, show(l1), show(m1), show(h1)], [y, show(l2), show(m2), show(h2)]]), caption: PROFITS }],
      conventions: ['The coefficient of optimism is the weight of the best payoff of a choice.', LOSS_NOTE, 'Weights are rounded to two decimal places.'],
      hints: ['Call the coefficient a and write the weighed payoff of each choice.', 'Set the two equal and solve for a.'],
      working: [
        { title: x, text: `a × ${h1} − (1 − a) × ${both} = ${h1 - l1}a − ${both}` },
        { title: y, text: `a × ${h2} + (1 − a) × ${l2} = ${h2 - l2}a + ${l2}` },
        { title: 'Equal when', text: `${h1 - l1 - h2 + l2}a = ${l2 - l1}, so a = ${toDecimals(a, 2)}` },
      ],
      explanation: `Above ${toDecimals(a, 2)} the bold choice (${x}) is better, and below it the safe one (${y}). The rule depends wholly on a weight that somebody has to choose.`,
      answer: a,
      errors: [
        err(1 - a, 'Gave the weight of the worst payoff.', 'The coefficient of optimism belongs to the best payoff.', true),
        err((h1 - h2) / (h1 + h2), 'Compared the best payoffs only.', 'The worst payoffs count too.'),
        err((l2 - l1) / (h1 - l1), 'Left the best payoff of the second choice out.', 'Both choices have a best and a worst payoff.'),
        err((l2 - l1) / (h1 - h2), 'Divided the gap of the worst payoffs by the gap of the best ones.', 'Both gaps together stand below the line.'),
        err(0.5, 'Took equal weights.', 'At 0.50 the weighed payoffs of the two choices differ.'),
      ],
    };
  },
  check(q) {
    const { t } = grid(q);
    const [a, b] = t as [number[], number[]];
    const [gapBest, gapWorst] = [Math.max(...a) - Math.max(...b), Math.min(...b) - Math.min(...a)];
    return gapWorst / (gapBest + gapWorst);
  },
});

// ---------------------------------------------------------------- c5

const oneRegret = figureTemplate({
  id: 'C50.regret-of-one-choice-in-one-event',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(SETTINGS);
    const t = drawPayoffs(rng, s.rising).map((r) => r.map((x) => x * 1000));
    const [i, j] = [rng.int(0, 3), rng.int(0, 2)];
    const col = t.map((r) => r[j] as number);
    const own = col[i] as number;
    const top = Math.max(...col);
    const answer = top - own;
    if (answer < 10_000 || own === 0) return null;
    const row = t[i] as number[];
    return {
      text: `${s.who} chose **${s.acts[i]}**, and then the event “${s.events[j]}” came. How large is the regret?`,
      tables: [{ ...table(['Choice', ...s.events], t.map((r, k) => [s.acts[k] as string, ...r.map(signed)])), caption: 'Yearly profit' }],
      conventions: ['A minus sign means a loss.'],
      hints: ['Regret compares with the best choice for the event that came.', 'Stay in one column.'],
      working: [{ title: 'Best payoff of the event', text: signed(top) }, { title: 'Regret', text: `${signed(top)} − ${own < 0 ? `(${signed(own)})` : signed(own)} = ${rupees(answer)}` }],
      explanation: `Had the event been known, the choice would have been the one that pays ${signed(top)}. ${rupees(answer)} has been missed.`,
      answer,
      errors: [
        err(Math.max(...row) - own, 'Compared along the row.', 'The event has come and cannot be changed. Only another choice would have helped.', true),
        err(Math.max(...t.flat()) - own, 'Compared with the best payoff of the whole table.', 'Only the column of the event that came matters.'),
        err(top, 'Gave the best payoff of the event.', 'Take off what the choice brings by itself.'),
        err(own < 0 ? top + own : top - Math.min(...col.filter((_, k) => k !== i)), own < 0 ? 'Took the loss off the best payoff.' : 'Took the wrong row.', own < 0 ? 'Going from a loss to a profit is the sum of the two.' : `The row to look at is that of ${s.acts[i]}.`),
        err(Math.abs(own), 'Gave the payoff itself.', 'Regret is the difference from the best that was possible.'),
        err(own - Math.min(...col), 'Compared with the worst choice for this event.', 'Regret looks at what more could have been earned.'),
      ],
    };
  },
  check(q) {
    const { acts, events, t } = grid(q);
    const m = /chose \*\*(.+?)\*\*, and then the event “(.+?)”/.exec(q.prompt.text) ?? [];
    const j = events.indexOf(m[2] ?? '');
    return Math.max(...t.map((r) => r[j] as number)) - (t[acts.indexOf(m[1] ?? '')]?.[j] as number);
  },
});

const regretCase = (rng: Rng, s = rng.pick(SETTINGS)) => {
  const t = drawPayoffs(rng, s.rising);
  const g = greatestRegret(t);
  return { s, t, g, right: lowest(g), top: (t[0] as number[]).map((_, j) => Math.max(...t.map((r) => r[j] as number))) };
};

const regretPick = computedTextTemplate({
  id: 'C50.choice-with-the-least-regret',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    // Neither maximin nor the plain average may lead to the same choice.
    const s = rng.pick(SETTINGS);
    const drawn = Array.from({ length: 30 }, () => regretCase(rng, s)).map((c) => ({ ...c, lo: winner(worst(c.t)), hi: winner(best(c.t)), avg: winner(averages(c.t)) }))
      .find((c) => ![c.right, c.lo, c.hi, c.avg].includes(-1) && c.right !== c.lo && c.right !== c.avg);
    if (!drawn) return null;
    const { t, g, right, top, lo, hi, avg } = drawn;
    const rg = regrets(t);
    return {
      text: `${s.who} ${s.must}. ${NO_CHANCES} Which choice does the **minimax regret** rule give?`,
      tables: [payoffTable(s, t, PROFITS)],
      conventions: [LOSS_NOTE],
      hints: ['First find the best payoff of every column.', 'Regret = this best payoff − the payoff. Then take the greatest regret of each row.'],
      working: [
        { title: 'Best of each column', text: listed(top) },
        ...s.acts.map((a, i) => ({ title: a, text: `Regrets ${listed(rg[i] as number[])}; greatest ${g[i]}` })),
      ],
      explanation: `With ${s.acts[right]} at most ${thousand(g[right] as number)} can be missed. Every other choice may leave a greater regret.`,
      correct: s.acts[right] as string,
      errors: slips(s.acts, right, [
        { at: lo, mistake: 'Used the maximin rule.', why: `It is safe against losses, but up to ${thousand(g[lo] as number)} may be missed.`, key: true },
        { at: winner(g), mistake: 'Took the greatest of the greatest regrets.', why: 'The rule looks for the smallest of them.' },
        { at: hi, mistake: 'Used the maximax rule.', why: `If things turn out badly, ${thousand(g[hi] as number)} are missed.` },
        { at: avg, mistake: 'Compared the averages.', why: 'That is the Laplace rule.' },
      ], (i) => ({ mistake: 'Did not compare all greatest regrets.', why: `Its greatest regret is ${g[i]}.` })),
    };
  },
  check(q) {
    const { acts, t } = grid(q);
    const g = t.map((r) => Math.max(...r.map((x, j) => Math.max(...t.map((o) => (o[j] as number) - x)))));
    return acts[g.indexOf(Math.min(...g))] as string;
  },
});

const regretSize = figureTemplate({
  id: 'C50.most-that-can-be-missed',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { s, t, top } = regretCase(rng);
    const i = rng.int(0, 3);
    const row = t[i] as number[];
    const rg = row.map((x, j) => (top[j] as number) - x);
    const answer = Math.max(...rg) * 1000;
    if (answer < 20_000) return null;
    const all = regrets(t);
    const table1 = Math.max(...t.flat());
    return {
      text: `${s.who} ${s.must}, and thinks of **${s.acts[i]}**. ${NO_CHANCES} How much profit might be missed at most, compared with the best choice for the event that comes?`,
      tables: [payoffTable(s, t, PROFITS)],
      conventions: [LOSS_NOTE],
      hints: ['Work out the regret of this choice in each of the three events.', 'Take the greatest of them, and mind that the table is in ₹ thousand.'],
      working: [
        { title: 'Best of each event', text: listed(top) },
        { title: `Regrets of ${s.acts[i]}`, text: row.map((x, j) => `${top[j]} − ${x < 0 ? `(${show(x)})` : x} = ${rg[j]}`).join('; ') },
        { title: 'Greatest', text: rupees(answer) },
      ],
      explanation: `The greatest regret of ${s.acts[i]} is ${rupees(answer)}. The minimax regret rule compares this figure for all choices.`,
      answer,
      errors: [
        err((Math.max(...row) - Math.min(...row)) * 1000, 'Took the distance between the best and the worst payoff of the row.', 'Regret is measured down each column, against the other choices.', true),
        err(rg.reduce((a, b) => a + b, 0) * 1000, 'Added the regrets of all three events.', 'Only one event will come.'),
        err(Math.min(...rg) * 1000, 'Took the smallest regret.', 'The question asks how much might be missed at most.'),
        err((table1 - Math.min(...row)) * 1000, 'Compared the worst payoff of the row with the best one of the table.', 'The two may belong to different events.'),
        err(Math.min(...all.map((r) => Math.max(...r))) * 1000, 'Gave the greatest regret of the best choice by this rule.', `The question is about ${s.acts[i]}.`),
        err([...rg].sort((a, b) => b - a)[1]! * 1000, 'Overlooked the event with the greatest regret.', 'Work out all three.'),
      ],
    };
  },
  check(q) {
    const { acts, t } = grid(q);
    const row = t[acts.indexOf(/thinks of \*\*(.+?)\*\*/.exec(q.prompt.text)?.[1] ?? '')] ?? [];
    return 1000 * Math.max(...row.flatMap((x, j) => t.map((o) => (o[j] as number) - x)));
  },
});

// ---------------------------------------------------------------- c6

const RULES = ['Maximin', 'Maximax', 'Laplace', 'Minimax regret'] as const;
const whichRule = computedTextTemplate({
  id: 'C50.rule-behind-a-choice',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const s = rng.pick(SETTINGS);
    // The rule asked for is drawn first, so that all four come up often. It must stand alone in its choice.
    const k = rng.int(0, 3);
    const drawn = Array.from({ length: 60 }, () => drawPayoffs(rng, s.rising))
      .map((t) => ({ t, picks: [winner(worst(t)), winner(best(t)), winner(averages(t)), lowest(greatestRegret(t))] }))
      .find(({ picks }) => !picks.includes(-1) && picks.filter((x) => x === picks[k]).length === 1);
    if (!drawn) return null;
    const { t, picks } = drawn;
    const act = s.acts[picks[k] as number] as string;
    const near = rng.pick([0, 1, 2, 3].filter((i) => i !== k));
    return {
      text: `${s.who} ${s.must}. ${NO_CHANCES} The choice falls on **${act}**. Which of these rules leads to it?`,
      tables: [payoffTable(s, t, PROFITS)],
      conventions: [LOSS_NOTE],
      hints: ['Work out what each rule would choose.', 'Worst of each row, best of each row, average of each row, greatest regret of each row.'],
      working: RULES.map((r, i) => ({ title: r, text: `${[listed(worst(t)), listed(best(t)), listed(averages(t).map(r2)), listed(greatestRegret(t))][i]}: ${s.acts[picks[i] as number]}` })),
      explanation: `Only ${RULES[k]!.toLowerCase() === 'laplace' ? 'the Laplace rule' : RULES[k]!.toLowerCase()} gives ${act}. The same table leads to different choices, because each rule stands for another attitude.`,
      correct: RULES[k] as string,
      errors: RULES.flatMap((r, i) => (i === k ? [] : [err(r as string, `Did not check what ${r === 'Laplace' ? 'the Laplace rule' : r.toLowerCase()} gives.`, `It would choose ${s.acts[picks[i] as number]}.`, i === near ? true : undefined)])),
    };
  },
  check(q) {
    const { acts, t } = grid(q);
    const at = acts.indexOf(/falls on \*\*(.+?)\*\*/.exec(q.prompt.text)?.[1] ?? '');
    const g = t.map((r) => -Math.max(...r.flatMap((x, j) => t.map((o) => (o[j] as number) - x))));
    const scores = [t.map((r) => Math.min(...r)), t.map((r) => Math.max(...r)), t.map((r) => r.reduce((a, b) => a + b, 0)), g];
    const hits = scores.flatMap((v, i) => (v[at] === Math.max(...v) ? [RULES[i] as string] : []));
    return hits.length === 1 ? (hits[0] as string) : 'none';
  },
});

export const figureTemplates: Template[] = [
  certainty, cell, stockRule, byWorst, costRule, laplace, hurwiczPick, balance, oneRegret, regretPick, regretSize, whichRule,
].map((t) => twoMarks(t as Template));
