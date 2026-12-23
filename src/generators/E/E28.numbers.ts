/**
 * E28 figure templates: the maximax and minimax rules for a choice under uncertainty, and the opening stock that cushions
 * volatile demand. The rule is stated in each question. Every wrong option is the result of a named slip;
 * each verify reworks the answer from the printed table by another route.
 */
import type { Difficulty, McqQuestion } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { answerText, cellsOf, COUNT, err, numericMcq, readNumber, shows, textMcq, withRetries, type McqBody } from '../shared/objective';
import { builders } from './E24.builders';

const { meta } = builders('E28');
const lakh = (n: number) => `${formatRupees(n)} lakh`;

const figure = (name: string, conceptId: string, difficulty: Difficulty, build: (rng: Rng) => McqBody | null, verify: (q: McqQuestion) => boolean): Template<McqQuestion> => ({
  ...meta(name, conceptId, difficulty),
  generate: withRetries(build, 400),
  verify,
});

const PLANS = [
  ['Tea stall', 'Juice bar', 'Ice-cream cart', 'Snack van'],
  ['Hire a hall', 'Rent a tent', 'Use the garden', 'Book a hotel'],
  ['Cotton shirts', 'Woollen caps', 'Raincoats', 'School bags'],
  ['Small shop', 'Large shop', 'Online shop', 'Market stall'],
] as const;

/** The place of the single greatest value, or -1 when two are level. */
const top = (v: readonly number[]) => {
  const best = Math.max(...v);
  return v.filter((x) => x === best).length === 1 ? v.indexOf(best) : -1;
};
const count = (n: number) => n.toLocaleString('en-IN');
const sum = (v: readonly number[]) => v.reduce((a, b) => a + b, 0);

export const maximaxTemplate = figure(
  'maximax',
  'c3',
  'medium',
  (rng) => {
    const names = rng.pick(PLANS);
    // One plan of each kind: high at best, steady, good on the whole, best in a fair market.
    const rows = rng.shuffle([
      [rng.int(50, 58), rng.int(9, 17), rng.int(2, 6)],
      [rng.int(22, 30), rng.int(18, 20), rng.int(14, 17)],
      [rng.int(42, 48), rng.int(22, 26), rng.int(8, 12)],
      [rng.int(32, 38), rng.int(28, 32), rng.int(3, 7)],
    ]);
    const best = top(rows.map((r) => Math.max(...r)));
    const safe = top(rows.map((r) => Math.min(...r)));
    const total = top(rows.map(sum));
    const middle = top(rows.map((r) => r[1] as number));
    if ([best, safe, total, middle].includes(-1) || new Set([best, safe, total, middle]).size < 4) return null;
    const at = (i: number) => names[i] as string;
    const highest = (i: number) => Math.max(...(rows[i] as number[]));
    return textMcq(rng, {
      prompt: rich('A firm cannot say how strong demand will be. Its yearly profit under each plan, in ₹ lakh, would be as shown. Which plan does the **maximax** rule choose?', [
        table(['Plan', 'Strong demand', 'Fair demand', 'Weak demand'], names.map((x, i) => [x, ...(rows[i] as number[]).map(String)])),
      ]),
      conventions: ['The maximax rule takes the best result of each plan and chooses the plan whose best result is highest.'],
      hints: ['Write down the highest figure in each row. Then compare those four.'],
      working: names.map((x, i) => ({ title: x, text: `Best result ${lakh(highest(i))}` })),
      explanation: `The best results are ${names.map((x, i) => `${x} ${highest(i)}`).join(', ')}. The highest is ${highest(best)}, so the rule chooses ${at(best)}. It is a rule for the hopeful: it does not look at what happens if demand is weak.`,
      correct: at(best),
      errors: [
        err(at(safe), 'Chose the plan whose worst result is highest.', 'That is the cautious rule. Maximax looks at the best results.', true),
        err(at(total), 'Chose the plan with the highest total of the three results.', 'Maximax looks only at the best result of each plan.'),
        err(at(middle), 'Chose the plan that does best with fair demand.', 'Maximax compares the best result of each plan, not one column.'),
      ],
    });
  },
  (q) => {
    // Another route: find the largest figure anywhere in the table; its row is the answer.
    let largest = -1;
    let row = '';
    for (let r = 0; r < 4; r++) {
      const [label = '', ...values] = cellsOf(q, r);
      for (const v of values) if (Number(v) > largest) [largest, row] = [Number(v), label];
    }
    return answerText(q) === row;
  },
);

export const minimaxTemplate = figure(
  'minimax-loss',
  'c3',
  'complex',
  (rng) => {
    const names = rng.pick(PLANS);
    const rows = names.map(() => {
      const cost = rng.int(20, 70);
      return { cost, strong: cost + rng.int(5, 60), weak: cost - rng.int(4, 18) };
    });
    const loss = rows.map((r) => r.cost - r.weak);
    const right = top(loss.map((x) => -x));
    const cheap = top(rows.map((r) => -r.cost));
    const weak = top(rows.map((r) => r.weak));
    const gain = top(rows.map((r) => r.strong - r.cost));
    if ([right, cheap, weak, gain].includes(-1) || new Set([right, cheap, weak, gain]).size < 4) return null;
    const at = (i: number) => names[i] as string;
    return textMcq(rng, {
      prompt: rich('A firm cannot say whether demand will be strong or weak. The table shows the cost of each plan and what it would bring in, in ₹ lakh. Which plan does the **minimax** rule choose?', [
        table(['Plan', 'Cost', 'Receipts, strong demand', 'Receipts, weak demand'], names.map((x, i) => [x, String(rows[i]?.cost), String(rows[i]?.strong), String(rows[i]?.weak)])),
      ]),
      conventions: ['The minimax rule finds the greatest loss that each plan could bring and chooses the plan for which it is smallest.'],
      hints: ['Loss = cost − receipts. In which column does a loss arise?'],
      working: names.map((x, i) => ({ title: x, text: `Greatest loss = ${rows[i]?.cost} − ${rows[i]?.weak} = ${lakh(loss[i] as number)}` })),
      explanation: `The greatest losses are ${names.map((x, i) => `${x} ${loss[i]}`).join(', ')}. The smallest is ${loss[right]}, so the rule chooses ${at(right)}. It is a rule for the cautious: it limits the harm if things go wrong.`,
      correct: at(right),
      errors: [
        err(at(gain), 'Chose the plan with the highest profit if demand is strong.', 'That is the maximax rule. Minimax looks at the greatest loss.', true),
        err(at(cheap), 'Chose the plan with the lowest cost.', 'A cheap plan can still lose more than another; the loss is cost less receipts.'),
        err(at(weak), 'Chose the plan with the highest receipts if demand is weak.', 'Those receipts have to be set against the cost of the plan.'),
      ],
    });
  },
  (q) => {
    // Another route: the chosen plan must lose less than each of the other three.
    const losses = new Map([0, 1, 2, 3].map((r) => {
      const [label = '', cost, , weak] = cellsOf(q, r);
      return [label, Number(cost) - Number(weak)] as const;
    }));
    const mine = losses.get(answerText(q)) ?? Infinity;
    return [...losses].every(([label, x]) => label === answerText(q) || x > mine);
  },
);

export const bufferTemplate = figure(
  'buffer-stock',
  'c2',
  'complex',
  (rng) => {
    const make = rng.step(200, 600, 50);
    const change = [0, 0, 0, 0].map(() => rng.int(-12, 14) * 10);
    const demand = change.map((c) => make + c);
    const running: number[] = [];
    change.reduce((acc, c) => (running.push(acc + c), acc + c), 0);
    const need = Math.max(...running);
    const single = Math.max(...change);
    const week = running.indexOf(need) + 1;
    if (change.some((c) => c === 0) || need <= 0 || single === need || change.filter((c) => c > 0).length < 2) return null;
    const [who, what] = rng.pick([['A lamp maker', 'lamps'], ['A chair factory', 'chairs'], ['A pump maker', 'pumps'], ['A stove maker', 'stoves']] as const);
    const total = (v: number[]) => v.map(String).join(' + ');
    return numericMcq(rng, {
      prompt: rich(`${who} makes ${make} ${what} every week, but demand is volatile. What is the smallest opening stock with which it can meet all the orders on time?`, [
        table(['Week', 'Orders'], demand.map((d, i) => [String(i + 1), String(d)])),
      ]),
      conventions: [`The ${what} made in a week can be sold in that week. What is left over is carried forward.`],
      hints: ['Add up orders and output from week 1 to the end of each week. Where is the gap widest?'],
      working: running.map((x, i) => ({ title: `End of week ${i + 1}`, text: `Orders ${count(sum(demand.slice(0, i + 1)))} − made ${count(make * (i + 1))} = ${x < 0 ? `−${-x}` : x}` })),
      explanation: `By the end of week ${week}, orders come to ${week > 1 ? `${total(demand.slice(0, week))} = ` : ''}${count(sum(demand.slice(0, week)))} and output to ${count(make * week)}. The gap of ${need} is the widest of the four, so ${need} ${what} must be in stock at the start.`,
      answer: need,
      errors: [
        err(single, 'Took the greatest gap of a single week.', 'Gaps and surpluses add up from week to week, so the running total matters.', true),
        err(sum(change.filter((c) => c > 0)), 'Added all the weekly gaps and ignored the weeks with a surplus.', 'Goods left over in one week can be used in the next.'),
        err(Math.max(...demand) - Math.min(...demand), 'Took the difference between the highest and the lowest orders.', 'Stock has to cover orders above output, not the whole range of orders.'),
        err(Math.abs(running[3] as number), 'Looked only at the end of the four weeks.', 'Stock could run out before the end, even if the total is covered later.'),
        err(Math.max(...demand), 'Stocked a full week of the highest orders.', 'Each week’s output covers most of its orders.'),
      ],
      format: COUNT,
    });
  },
  (q) => {
    // Another route: start with the answer in stock and play the weeks through. It must touch zero and never go below.
    const make = Number(/makes (\d+) /.exec(q.prompt.text)?.[1]);
    let stock = readNumber(answerText(q));
    let lowest = Infinity;
    for (let r = 0; r < 4; r++) {
      stock += make - Number(cellsOf(q, r)[1]);
      lowest = Math.min(lowest, stock);
    }
    return lowest === 0 && shows(q, readNumber(answerText(q)));
  },
);
